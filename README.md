# Swantee Esports

A responsive, static esports and gaming website built with plain HTML, CSS and JavaScript. The project is designed to be portable between static hosting providers and does not require a framework, build step, database or vendor-specific runtime.

## Run locally

Use a local static server to test the complete website, including the Markdown article loaded with `fetch`:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

Opening `index.html` directly can display the homepage, but the article page requires a local HTTP server because browsers restrict local-file `fetch` requests.

## Deploy

Upload the complete project folder to any static web host, including GitHub Pages, Codeberg Pages, Cloudflare Pages or a conventional web server. Keep the relative directory structure intact. No build step or server-side component is required.

## Project structure

- `index.html` — homepage structure and content
- `article.html` — Swantee's Take article page
- `css/style.css` — brand colors, layout, responsive styling and focus states
- `js/main.js` — mobile navigation and analytics initialization
- `js/article.js` — safe rendering of the supported Markdown subset
- `js/analytics-config.js` — centralized analytics configuration; disabled by default
- `js/analytics.js` — provider-neutral analytics interface
- `assets/swantee-esports-logo.webp` — supplied Swantee Esports logo
- `assets/favicon.ico` — multi-resolution browser favicon
- `assets/favicon-32.png` — 32-pixel PNG favicon
- `assets/favicon-180.png` — 180-pixel touch icon
- `content/worlds-finals.md` — example Markdown article source

## Content before publication

1. Replace the example Swantee's Take article with original, reviewed editorial content.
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
