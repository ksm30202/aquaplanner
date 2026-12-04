const { chromium } = require('playwright'); const root = process.argv[2]; const only = process.argv[3];
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 1 });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); }); const p = await c.newPage();
  await p.goto('file://' + root + '/site3/index.html?lang=ko'); await p.waitForTimeout(800);
  await p.evaluate(() => document.querySelector('[data-start="close"]')?.click());
  const ids = await p.evaluate(() => (Array.isArray(__PRE) ? __PRE : Object.values(__PRE)).map(x => x.id));
  console.log(ids.join(' '));
  for (const id of ids) { if (only && !only.split(',').includes(id)) continue;
    await p.evaluate(id => { __apply(id); __S.stockCounts = {}; __S.selectedUid = null; __R(); }, id); await p.waitForTimeout(900); await p.evaluate(() => __R()); await p.waitForTimeout(700);
    const cv = await p.locator('#aquariumCanvas').boundingBox();
    await p.screenshot({ path: `${root}/art3/pre_${id}.png`, clip: { x: cv.x + cv.width * 0.2, y: cv.y, width: cv.width * 0.6, height: cv.height } });
    console.log(id, await p.evaluate(() => JSON.stringify({ h: __S.hardscapeItems.map(i => [i.id, i.size, i.nx, i.ny]), p: __S.plantItems.map(i => [i.id, i.size, i.nx, i.ny]) })));
  }
  await b.close(); })();
