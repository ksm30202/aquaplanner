// frame cost with the canvas really painted each frame (1-pixel read-back forces the queued drawing to be rasterised)
const { chromium } = require('playwright');
const out = process.argv[2];
(async () => {
  const b = await chromium.launch();
  for (const root of [out, out + '/nvroot']) {
    const c = await b.newContext({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 1 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); });
    const p = await c.newPage();
    await p.goto('file://' + root + '/site3/index.html?lang=ko');
    await p.waitForTimeout(800);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('intermediate'); });
    const r = await p.evaluate(async () => {
      const ids = SPECIES.filter(s => s.shape).map(s => s.id).slice(0, 60); __S.stockCounts = {}; ids.forEach(id => __S.stockCounts[id] = 1); __S.fishAge = {}; __R();
      await new Promise(r => setTimeout(r, 1500));
      const g = document.getElementById('aquariumCanvas').getContext('2d');
      const time = (flush) => { for (let i = 0; i < 5; i++) __scene(); const t0 = performance.now(); for (let i = 0; i < 40; i++) { __scene(); if (flush) g.getImageData(0, 0, 1, 1); } return +((performance.now() - t0) / 40).toFixed(2); };
      return { queued: time(false), painted: time(true) };
    });
    console.log(root.endsWith('nvroot') ? 'natural' : 'classic', JSON.stringify(r));
    await c.close();
  }
  await b.close();
})();
