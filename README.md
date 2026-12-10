# Swantee Esports

A responsive, static esports and gaming website built with plain HTML, CSS and JavaScript. The project is designed to be portable between static hosting providers and does not require a framework, build step, database or vendor-specific runtime.

## Run locally

Use a local static server to test the complete website, including the Markdown posts loaded with `fetch`:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

Opening `index.html` directly can display the homepage, but the Swantee's Take pages require a local HTTP server because browsers restrict local-file `fetch` requests.

## Deploy

Upload the complete project folder to any static web host, including GitHub Pages, Codeberg Pages, Cloudflare Pages or a conventional web server. Keep the relative directory structure intact. No build step or server-side component is required.

The empty `.nojekyll` file in the project root must stay in place. It stops GitHub Pages from processing the site with Jekyll, which would otherwise convert the Markdown posts (they start with a front matter block) into HTML files and make them impossible to load. Other hosts ignore this file.

## Project structure

- `index.html` — homepage structure and content
- `take.html` — Swantee's Take overview page (list of posts)
- `article.html` — shows one post, chosen with `article.html?a=<post-name>`
- `css/style.css` — brand colors, layout, responsive styling and focus states
- `js/main.js` — mobile navigation and analytics initialization
- `js/take.js` — renders the post cards on the overview page
- `js/article.js` — reads a post's front matter and safely renders the supported Markdown subset
- `js/analytics-config.js` — centralized analytics configuration; disabled by default
- `js/analytics.js` — provider-neutral analytics interface
- `content/take/*.md` — one Markdown file per Swantee's Take post
- `content/takes.json` — generated post list (do not edit by hand)
- `assets/take/` — images for posts
- `tools/build_index.py` — generates `content/takes.json` from the posts
- `assets/swantee-esports-logo.webp` — supplied Swantee Esports logo
- `assets/favicon.ico`, `assets/favicon-32.png`, `assets/favicon-180.png` — favicons
- `assets/fonts/` — self-hosted Inter and Barlow Condensed fonts (SIL Open Font License), with license texts

## Publish a Swantee's Take post

1. Add a Markdown file to `content/take/`. The file name becomes the post address and may use only lowercase letters, digits and hyphens, for example `my-first-post.md`.
2. Add the image to `assets/take/` (WebP, PNG, JPEG, AVIF or SVG).
3. Start the Markdown file with a front matter block:

   ```
   ---
   title: My first post
   date: 2026-12-10
   game: League of Legends
   summary: One or two sentences shown on the post card.
   image: my-first-post.webp
   alt: Short description of the image
   ---
   ```

   Only `title` is required. `date` (YYYY-MM-DD), `game`, `summary`, `image`, `alt` and `label` are optional. `image` is a file name inside `assets/take/`, without a folder.
4. Write the post text below the block using Markdown (headings, links, lists, blockquotes, bold, italics and images).
5. Run `python tools/build_index.py` from the project root. It validates the posts and updates `content/takes.json`. It stops with a clear message if a file name, date or image is wrong, and then writes nothing.
6. Commit and upload everything. The post appears on `take.html` and at `article.html?a=<post-name>`.

Python 3 is needed only for step 5, and only on the computer where the content is prepared. The website itself stays fully static.

## Content before publication

1. Replace the example Swantee's Take post (`content/take/worlds-finals.md`) with original, reviewed editorial content.
2. Replace social profile placeholders only when the official profile URLs are available.
3. Publish match results only after they have been independently verified.
4. Review the organization description and contact information before launch.

The current homepage intentionally displays a message when no verified results have been published. Social profile symbols are placeholders and are not links.

## Accessibility

The pages include a skip link, a main-content landmark, keyboard-visible focus styling, descriptive navigation labels, synchronized mobile-menu state, and image alternatives. The tagline is ordinary paragraph text rather than a section heading. The mobile menu can be closed with Escape.

All page copy and accessible labels use English, matching the document language declaration (`lang="en"`). Decorative logo instances use empty alternative text. The organization-card logo is decorative because the adjacent text already identifies the organization.

## Brand colors

The approved brand palette is defined as CSS custom properties at the top of `css/style.css`.

## Analytics architecture and privacy

The website includes a provider-neutral analytics interface. Analytics is disabled by default, and the current configuration sends no analytics data.

To add a provider later:

1. Create a separate provider adapter JavaScript file.
2. Register it with `window.SwanteeAnalytics.registerProvider("provider-name", adapter)`.
3. Load the adapter in `index.html` after `js/analytics.js` and before `js/main.js`.
4. Set `enabled` to `true` and `provider` to the registered provider name in `js/analytics-config.js`.

An adapter should implement `initialize(options)` and may implement `trackPageView()` and `trackEvent(name, properties)`. The initial page-view call is made after analytics initialization. Analytics errors are isolated from normal website functionality. Any future provider integration must be reviewed before activation and must meet the project's privacy requirements; do not introduce tracking, cookies, fingerprinting or external requests without explicit approval.
