# Light theme tools

The light theme is generated from the dark CSS, so it has to be regenerated when colours change.

- `python3 tools/theme/regen_app.py` – rewrites the LIGHT THEME block at the end of `app/styles.css`
  (shared by `index.html`, `en/index.html`, and `ja/index.html`; generated rules + `manual_app.css`).
- `python3 tools/theme/regen_pages.py` – rewrites the LIGHT THEME block in `app/page.css` (shared by all
  192 content pages: guide, articles, fish pages, about, devlog…) and standalone `404.html`.
- `node tools/theme/contrast.js light|dark` – opens the app and the content pages with Playwright and lists
  text whose contrast with its background is below WCAG (4.5:1, or 3:1 for large text).
