# TradMod · Publishing guide

[thetradmod.com](https://thetradmod.com/) runs on Cloudflare Workers with Static Assets. GitHub pushes to `main` trigger the production build. The HTML, CSS, fonts and images are static. A small Worker handles HTTP content negotiation and missing pages. No database or application secrets are needed.

## Build and test

Use Node.js 24 and run the following from the repository root.

```sh
node generate.mjs
node check.mjs
npx wrangler dev --local
```

While the preview is running, use Python 3 and curl in another terminal.

```sh
python3 verify_http.py http://127.0.0.1:8787
```

Check the homepage greeting, the header’s Connect dialog on each page, footer links, article images and mobile layout. Instagram appears only in the dialog. After deployment, verify the live site against the same checkout.

```sh
python3 verify_http.py https://thetradmod.com
```

## Deployment

The production build runs `node generate.mjs` at the repository root. Keep the generated `wrangler.json`, `worker.mjs`, `paths.mjs` and `dist/` together. The deploy command is `npx wrangler deploy` with the repository configuration. Uploading only the static directory would omit Markdown negotiation and custom 404 responses.

The generator writes the list of canonical routes to `assets.run_worker_first`. On those URLs, clients can request `Accept: text/markdown` or `Accept: text/html`. Both responses vary on Accept. Existing static assets bypass the Worker. Cloudflare sends requests for missing files to the Worker for a 404 in the requested format.

## Search and agent resources

Use `discovery.mjs` for metadata, the sitemap, RSS, robots rules and HTTP headers. Keep the `updated` map and each article’s optional `modified` date in YYYY-MM-DD format. Change a date when the corresponding page changes substantially. Articles default to their original publication date. A social sharing image should be 1200 × 630 pixels with an `imageAlt` description.

The public pages work without JavaScript. `markdown.mjs` supplies the plain-text templates. Agents can read `/llms.txt`, `/llms-full.txt` or `/content.json`. The API catalog and OpenAPI description document this read-only collection. In browsers with WebMCP, `search_tradmod` fetches the index only when called and filters it locally.

CSS and small scripts are inlined during the build. The preloaded font subset and resized logos under `dist/assets/v1/` are cached for a year. Give changed assets a new versioned URL and update preload, CSS, logo references and cache rules together. The original font files and license are in `dist/fonts/`. Full-size article images remain available for zooming.

## Edit and publish

The website follows the GitHub production branch once connected. Changes to the earlier ChatGPT site are separate. Use a branch for previewing changes before merging into production.

| What to change | File |
| --- | --- |
| Homepage letter and greeting | `bio.html` |
| Social links, jobs, projects and the list of posts | `profile.mjs` |
| Portfolio introduction | `portfolio.html` |
| LinkedIn recommendations in display order | `voices.mjs` |
| Portfolio navigation and recommendation styles | `dist/portfolio.css` |
| Featured project | `podship.html` |
| Existing article | `mev-bot-scam.html` |
| Page templates and navigation | `generate.mjs` |
| Styles, JavaScript, fonts, images and icons | `dist/` |

Keep `dist/` in Git. It contains original assets as well as generated pages. Editing generated `index.html` files directly will lose those changes on the next build.

### Publish a blog post

1. Create a branch for the article. Copy the format of `mev-bot-scam.html` into a new file at the repository root, for example `my-story.html`. Replace the content with your article. Keep the article body markup and omit the site header and footer.
2. Put any images in `dist/writing/my-story/` and use paths like `/writing/my-story/image.webp` in the article.
3. Add an entry at the start of the `writing` array in `profile.mjs`. Copy the current entry, set `slug` to `my-story` and update the title, date, minutes, topic, description and excerpt. Remove the previous post’s `modified`, `image` and `imageAlt` fields unless you supply new values. The slug must match the HTML filename without the extension.
4. Update the Writing page date, rebuild, test and commit the source and generated files together. Check the preview before merging into production. The post will appear at `/writing/my-story/`.
