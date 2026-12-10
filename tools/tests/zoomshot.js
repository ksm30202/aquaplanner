// zoomed crops of the tank for given presets: node zoomshot.js S site out preset fx fy fw fh
const { chromium } = require('playwright'); const [S, site, out, id, fx, fy, fw, fh] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 2 });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); localStorage.setItem('aq_theme', 'dark'); });
  const p = await c.newPage(); await p.goto('file://' + site + '/index.html?lang=ko'); await p.waitForTimeout(800);
  await p.evaluate(id => { __apply(id); __R(); document.getElementById('aquariumCanvas').scrollIntoView(); }, id); await p.waitForTimeout(1500);
  const r = await (await p.$('#aquariumCanvas')).boundingBox();
  await p.screenshot({ path: out, clip: { x: r.x + r.width * +fx, y: r.y + r.height * +fy, width: r.width * +fw, height: r.height * +fh } }); await b.close(); })();
