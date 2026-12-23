// how plants look at the surface and at the root in the app's own presets: node aud95.js day preset...
const { chromium } = require('playwright'); const attach = require('./serve.js'); const [,, day, ...ids] = process.argv;
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'ko-KR', serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); await p.goto('http://sj.test/'); await p.waitForTimeout(2300);
 for (const id of ids) { await p.evaluate(([id, d]) => { const J = window.__SJ, s = J.state; J.applySetupPreset(id, true); s.realTime = false; if (d) J.advanceSimulationHours(24 * d, true); J.recalcAndRenderAll(true); window.scrollTo(0, 0); }, [id, +day]); await p.waitForTimeout(1500); const e = await p.$('#aquariumCanvas'); await e.screenshot({ path: `../aud11/a95_${id}_${day}.png` }); }
 await b.close(); })();
