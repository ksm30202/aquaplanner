const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch();
  for (const [n, w, h, mob] of [['land', 844, 390, true], ['pc', 1600, 900, false]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: mob, isMobile: mob });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_view', 'natural'); }); const p = await c.newPage();
    await p.goto('file://' + root + '/sitev/site3/index.html?lang=ko'); await p.waitForTimeout(600);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('advanced_monster'); __S.lightForceOn = true; __R(); document.getElementById('btnFullTank').click(); });
    await p.waitForTimeout(1000); console.log(n, JSON.stringify(await p.evaluate(() => { const t = __tb(); return { fw: (t.w / t.cw).toFixed(2), fh: (t.h / t.ch).toFixed(2), dims: __dims() }; })));
    await p.screenshot({ path: `${root}/land/wide_${n}.png` }); await c.close(); }
  await b.close(); })();
