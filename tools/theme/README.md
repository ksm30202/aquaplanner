# Light theme tools

The light theme is generated from the dark CSS, so it has to be regenerated when colours change.

- `python3 tools/theme/regen_app.py` – rewrites the LIGHT THEME block at the end of `index.html`'s `<style>`
  (generated rules + `manual_app.css` hand-written rules).
- `python3 tools/theme/regen_pages.py` – the same for every content page (guide, articles, about, devlog…),
  and adds the ☀️/🌙 button and early theme script where missing.
- `node tools/theme/contrast.js light|dark` – opens the app and the content pages with Playwright and lists
  text whose contrast with its background is below WCAG (4.5:1, or 3:1 for large text).
