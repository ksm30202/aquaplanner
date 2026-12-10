const { chromium, devices } = require('playwright'); const [site, out] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const c = await b.newContext({ ...devices['iPhone 13'] }); await c.route(u => !u.href.startsWith('file:'), r => r.abort()); const p = await c.newPage();
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + site + '/index.html?lang=ko'); await p.waitForFunction(() => window.__FC && __FC.drawn > 5);
  await p.evaluate(() => { const ids = ['pl_frogbit', 'pl_salvinia', 'pl_duckweed', 'pl_redroot', 'pl_waterlettuce', 'pl_water_hyacinth'];
    ids.forEach((id, i) => __S.plantItems.push({ uid: 'fl' + i, id, nx: 0.1 + i * 0.16, ny: 0.1 })); __R(); });
  await p.waitForTimeout(1200); const cv = p.locator('#aquariumCanvas'); await cv.screenshot({ path: out }); await b.close(); })();
