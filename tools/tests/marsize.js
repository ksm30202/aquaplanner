// marimo next to cherry shrimp in the starter tank, zoomed: node marsize.js S site out
const { chromium } = require('playwright'); const [S, site, out] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 2 });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); localStorage.setItem('aq_theme', 'dark'); });
  const p = await c.newPage(); await p.goto('file://' + site + '/index.html?lang=ko'); await p.waitForTimeout(800);
  const info = await p.evaluate(() => { __apply('beginner_shrimp'); __S.hardscapeItems.push({ uid: 'mm1', id: 'dc_moss_ball', size: 'S', nx: 0.6, ny: 0.85 }, { uid: 'mm2', id: 'dc_moss_ball', size: 'M', nx: 0.7, ny: 0.85 }, { uid: 'mm3', id: 'dc_moss_ball', size: 'L', nx: 0.82, ny: 0.85 });
    __R(); document.getElementById('aquariumCanvas').scrollIntoView(); return JSON.stringify(__S.hardscapeItems.map(h => [h.id, h.size, h.x, h.y])); });
  await p.waitForTimeout(2500);
  const r = await (await p.$('#aquariumCanvas')).boundingBox();
  await p.screenshot({ path: out, clip: { x: r.x + r.width * 0.45, y: r.y + r.height * 0.55, width: r.width * 0.4, height: r.height * 0.45 } }); console.log(info); await b.close(); })();
