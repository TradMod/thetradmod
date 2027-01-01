"""Verify a deployment against its generated files. Requires Python 3 and curl."""
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from email.parser import BytesParser
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlsplit
from xml.etree import ElementTree
import json
import re
import subprocess
import sys

root = Path(__file__).parent / "dist"
origin = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8787").rstrip("/")
pages = json.loads((root / "content.json").read_bytes())
routes = {urlsplit(page["url"]).path: page for page in pages}
ns = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
sitemap = ElementTree.parse(root / "sitemap.xml").getroot()
assert sitemap.tag == ns + "urlset"
assert [item.findtext(ns + "loc") for item in sitemap] == [p["url"] for p in pages]
for item in sitemap:
    date.fromisoformat(item.findtext(ns + "lastmod"))
assert ElementTree.parse(root / "feed.xml").getroot().tag == "rss"

# Cloudflare may append its Web Analytics module just before </body>.
# Only allow a single instance in that position. Check every other byte.
analytics = re.compile(
    rb'<script type="module" src="https://static\.cloudflareinsights\.com/beacon\.min\.js/v[a-z0-9]+" '
    rb'integrity="sha512-[a-zA-Z0-9+/=]+" data-cf-beacon=\'\{[^<>\n\']+\}\' '
    rb'crossorigin="anonymous"></script>\n(?=</body></html>\s*\Z)'
)


def get(path, accept, head=False):
    with TemporaryDirectory() as folder:
        headers, body = (Path(folder) / f for f in ("headers", "body"))
        args = ["curl", "-sS", "-L", "--compressed", "--max-time", "30",
                "--max-redirs", "3", "--retry", "1", "-H", "Accept: " + accept,
                "-D", str(headers), "-o", str(body), "-w", "%{http_code} %{url_effective}"]
        if head:
            args.append("-I")
        output = subprocess.check_output(args + [origin + path], text=True)
        status, url = output.split(" ", 1)
        assert url == origin + path, (path, url)
        last = headers.read_bytes().strip().split(b"\r\n\r\n")[-1]
        h = BytesParser().parsebytes(last.split(b"\n", 1)[1])
        return int(status), h, b"" if head else body.read_bytes()


removed = {"/"+name+suffix for name in ("about","privacy","contact") for suffix in ("","/",".html",".md")}


def check_page(path, accept, expected, head=False):
    status, headers, body = get(path, accept, head)
    assert "accept" in {s.strip().lower() for s in headers.get("Vary", "").split(",")}, (path, "Vary")
    assert headers.get_content_type() == expected, (path, accept, headers.get("Content-Type"))
    if expected == "text/markdown":
        assert headers.get_content_charset() == "utf-8"
    if path in removed or path.startswith("/__ora-404"):
        assert status == 404, (path, status)
        if not head:
            assert len(body) > 20 and b"404" in body
            if expected == "text/html":
                assert b'>404</a></h1>' in body and b'<title>404' in body
            else:
                assert b"not found" in body.lower()
            if expected == "text/markdown":
                assert re.search(rb"\[.+?\]\(https://thetradmod.com/(llms.txt|sitemap.xml)\)", body)
        return
    if expected == "text/plain":
        assert status == 406, (path, accept, status)
        return
    assert status == 200 and "noindex" not in headers.get("X-Robots-Tag", ""), (path, status)
    page = routes[urlsplit(path).path]
    if expected == "text/html":
        assert page["markdown"] in headers.get("Link", ""), (path, "Link")
        if not head:
            filename = urlsplit(path).path.lstrip("/")
            filename += "index.html" if path.split("?")[0].endswith("/") else ".html"
            assert analytics.sub(b"", body, count=1) == (root / filename).read_bytes(), (path, "HTML mismatch")
    elif not head:
        assert body.strip() and body.decode().strip() == page["content"].strip(), (path, "Markdown mismatch")


def check_file(file):
    path = "/" + file.relative_to(root).as_posix()
    status, headers, body = get(path, "*/*")
    assert status == 200, (path, status)
    assert body == file.read_bytes(), (path, "asset mismatch")
    mime = {".md": "text/markdown", ".json": "application/json", ".xml": "application/xml",
            ".txt": "text/plain", ".woff2": "font/woff2", ".webp": "image/webp"}.get(file.suffix)
    if path == "/feed.xml":
        mime = "application/rss+xml"
    if path == "/.well-known/api-catalog":
        mime = "application/linkset+json"
    if mime:
        assert headers.get_content_type() == mime, (path, headers.get("Content-Type"))
    if file.suffix == ".md":
        assert headers.get_content_charset() == "utf-8" and 'rel="canonical"' in headers.get("Link", "")
    if path.startswith("/assets/v1/"):
        assert "immutable" in headers.get("Cache-Control", ""), path


jobs = []
for path in routes:
    for kind in ("text/html", "text/markdown"):
        jobs.append((check_page, path, kind, kind))
for kind in ("text/html", "text/markdown"):
    jobs.append((check_page, "/", kind, kind, True))
    for path in sorted(removed):
        jobs.append((check_page, path, kind, kind))
    jobs.append((check_page, "/__ora-404-probe-rjr4xhy1", kind, kind))
    jobs.append((check_page, "/__ora-404-missing/child", kind, kind))
for accept, expected in [("*/*", "text/html"), ("application/json", "text/plain"),
                         ("text/html, text/markdown", "text/markdown"),
                         ("text/html;q=0.2, text/markdown;q=0.8", "text/markdown"),
                         ("text/markdown;q=0, */*", "text/html"),
                         ("text/markdown;q=0.6, text/html", "text/html")]:
    jobs.append((check_page, "/", accept, expected))
jobs.append((check_page, "/?ref=smoke", "text/markdown", "text/markdown"))
for file in sorted(root.rglob("*")):
    if file.is_file() and file.name != "_headers" and file.suffix != ".html":
        jobs.append((check_file, file))

failed = 0
with ThreadPoolExecutor(max_workers=8) as pool:
    tasks = [(job, pool.submit(job[0], *job[1:])) for job in jobs]
    for job, task in tasks:
        try:
            task.result()
        except Exception as error:
            print("Failed", job[1:], repr(error), flush=True)
            failed += 1
print(f"{len(jobs)-failed}/{len(jobs)} HTTP checks passed at {origin} across {len(routes)} pages.")
sys.exit(1 if failed else 0)
