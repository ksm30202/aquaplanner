// about, privacy and terms in three languages: contact link and layout on a phone
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 500 }, serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); let n = 0;
 for (const d of ['', 'en/', 'ja/']) for (const f of ['about', 'privacy', 'terms']) { await p.goto(`http://sj.test/${d}${f}.html`); const a = p.locator('a[href*="threads.com"]'); await a.scrollIntoViewIfNeeded(); const r = await a.evaluate(e => [e.textContent, e.href, e.target, document.documentElement.scrollWidth <= innerWidth, e.getBoundingClientRect().right <= innerWidth]); console.log(d + f, r.join(' | ')); if (f === 'about') await p.screenshot({ path: `th_${n++}.png` }); }
 await b.close(); })();
