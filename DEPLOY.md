# TradMod · Publishing guide

This export includes the source and site files from the approved version 16 of TradMod. The site uses plain HTML, CSS and JavaScript. A small Node.js script assembles the pages. No package install, database or environment variables are required.

## Current site

The live site uses GitHub and Cloudflare Workers Static Assets. Run `node generate.mjs` followed by `node check.mjs` from the repository root. Commit the source and regenerated `dist/` files together. The production branch deploys `dist/` automatically. The Pages instructions below apply to a fresh installation.

The generator creates the canonical HTML, metadata, XML sitemap, RSS feed, robots rules, HTTP headers and Markdown alternatives from the same page list. Use `discovery.mjs` for metadata and `markdown.mjs` for the plain-text templates. Give articles a plain-text description, a date such as `23 May 2025` and, optionally, an image path and imageAlt for a 1200 × 630 sharing card. Remove those image fields when copying an entry without its own card.

All public content can be read without JavaScript. Agents can follow the alternate Markdown links or read `/llms.txt`, `/llms-full.txt` or `/content.json`. The API catalog and OpenAPI document describe this read-only collection. On browsers supporting WebMCP, `search_tradmod` filters this collection locally, fetching it only when called.

The site inlines its CSS and small scripts at build time. The preloaded font subset and resized logos under `dist/assets/v1/` are cached for a year. Give changed assets a new versioned URL and update the preload, CSS, logo references and cache rules together. The original font files and license are kept under `dist/fonts/`. The full-size article images are kept for zooming.

## 1. Put the files on GitHub

1. Open [New repository](https://github.com/new) under your account. Name it `thetradmod`, set visibility to **Private**, enable **Add README** and create the repository.
2. Extract the ZIP. Open the folder that contains `generate.mjs`.
3. On GitHub, choose **Add file**, then **Upload files**. Drag in everything inside the extracted folder, including the entire `dist` directory. Keep the directory structure intact.
4. Commit to the default branch. Check that `generate.mjs`, `profile.mjs` and `dist/` are visible together at the top level of the repository.

## 2. Deploy through Cloudflare Pages

Sign in to the [Cloudflare dashboard](https://dash.cloudflare.com/) using the account that manages thetradmod.com. Open **Workers & Pages**, choose **Create application**, and follow the **Pages** link near the bottom. Import an existing Git repository, connect GitHub and select only the website repository.

| Field | Value |
| --- | --- |
| Project name | `thetradmod` or another available name |
| Production branch | `main` or the default branch where you committed the files |
| Framework preset | None |
| Build command | `node generate.mjs` |
| Build output directory | `dist` |
| Root directory | Leave blank |
| Environment variables | Leave blank |

Select **Save and Deploy**. Open the generated `pages.dev` URL. Check the homepage, the AOA explanation, the article and its images, and the Connect dialog.

## 3. Connect the domain

Open the Pages project and choose **Custom domains**, then **Set up a custom domain**. Enter `thetradmod.com`. Review the proposed DNS change and confirm it. If the dashboard shows an existing website record, check what it serves before replacing it. Leave your mail records alone.

Wait for the domain to become active. Check [thetradmod.com](https://thetradmod.com/) and [the article](https://thetradmod.com/writing/mev-bot-scam/) over HTTPS. If you want `www.thetradmod.com` to work too, use the [Cloudflare www redirect guide](https://developers.cloudflare.com/pages/how-to/www-redirect/).

## Edit and publish

The website follows the GitHub production branch once connected. Changes to the earlier ChatGPT site are separate. Use a branch for previewing changes before merging into production.

| What to change | File |
| --- | --- |
| Homepage letter and greeting | `bio.html` |
| Social links, jobs, projects and the list of posts | `profile.mjs` |
| Portfolio introduction | `portfolio.html` |
| Featured project | `podship.html` |
| Existing article | `mev-bot-scam.html` |
| Page templates and navigation | `generate.mjs` |
| Styles, JavaScript, fonts, images and icons | `dist/` |

Keep `dist/` in Git. It contains original assets as well as generated pages. Editing generated `index.html` files directly will lose those changes on the next build.

### Publish a blog post

1. Create a branch for the article. Copy the format of `mev-bot-scam.html` into a new file at the repository root, for example `my-story.html`. Replace the content with your article. Keep the article body markup and omit the site header and footer.
2. Put any images in `dist/writing/my-story/` and use paths like `/writing/my-story/image.webp` in the article.
3. Add an entry at the start of the `writing` array in `profile.mjs`. Copy the current entry, set `slug` to `my-story` and update the title, date, minutes, topic and excerpt. The slug must match the HTML filename without the extension.
4. Commit all files on the same branch, check the Cloudflare preview, then merge into the production branch. The post will appear at `/writing/my-story/`.

For a local preview, open a terminal in the repository root with Node.js and Python 3 installed. Run these commands and open [localhost](http://127.0.0.1:8000/).

```sh
node generate.mjs
python3 -m http.server 8000 --bind 127.0.0.1 --directory dist
```

## Reference

- [GitHub file uploads](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository)
- [Connect Git to Cloudflare Pages](https://developers.cloudflare.com/pages/get-started/git-integration/)
- [Cloudflare Pages custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/)
