# Swantee Esports — homepage

A responsive, static homepage built with plain HTML, CSS and JavaScript.

## Run locally

Open `index.html` in a browser. For local testing with a simple static server, run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploy

Upload the complete folder to any static web host, including GitHub Pages, Codeberg Pages, Cloudflare Pages or a regular web server. No build step, database or framework is required.

## Files

- `index.html` — homepage structure and content
- `css/style.css` — layout, colors and responsive styling
- `js/main.js` — mobile navigation and analytics initialization\n- `js/analytics-config.js` — centralized analytics configuration (disabled by default)\n- `js/analytics.js` — provider-neutral analytics interface
- `assets/swantee-esports-logo.webp` — original logo used in the header and organization panel
- `assets/swantee-esports-framed.webp` — framed logo used in the homepage hero
- `content/worlds-finals.md` — example Markdown article

## Before publishing

1. Replace the demo match results in `index.html` with verified results.
2. Replace the example article and add its image.
3. Add the real social profile URLs to the social links.
4. Update the organization description if needed.

## Brand colors

The supplied palette is defined as CSS variables at the top of `css/style.css`.


## Analytics architecture

The website includes a provider-neutral analytics interface. Analytics is disabled
by default and no analytics data is collected in the current configuration.

To add a provider later:

1. Create a provider adapter as a separate JavaScript file.
2. Register it with `window.SwanteeAnalytics.registerProvider("provider-name", adapter)`.
3. Load that adapter in `index.html` after `js/analytics.js` and before `js/main.js`.
4. Set `enabled` to `true` and `provider` to the registered provider name in
   `js/analytics-config.js`.

A provider adapter should implement `initialize(options)` and may implement
`trackPageView()` and `trackEvent(name, properties)`. Website features must not
depend on analytics being available. Provider integrations must follow the site's
privacy requirements and must not introduce tracking, cookies, fingerprinting,
or external requests unless explicitly approved and configured.


## Local fonts

The site uses locally hosted font files only; it does not request fonts from Google Fonts
or another external font CDN.

- **Orbitron** — display headlines and section titles.
- **Rajdhani** — navigation and compact interface headings.
- **Inter** — body copy and general interface text.

Font files are stored in `assets/fonts/` in WOFF2 format. The corresponding
`Orbitron-OFL.txt`, `Rajdhani-OFL.txt`, and `Inter-OFL.txt` files contain the
SIL Open Font License 1.1 terms for each family. Keep these license files when
redistributing the website.

The CSS declarations are in `css/style.css`. All font URLs are relative to that
stylesheet, so the site remains portable across static hosting providers.
