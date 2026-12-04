// before / after: the five carpet plants and moss in a tank, sizes S M L, plus moss tied on wood (a preset)
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch();
  for (const [tag, dir] of [['before', 'siteold'], ['after', 'site3']]) {
    const c = await b.newContext({ viewport: { width: 1300, height: 760 }, deviceScaleFactor: 1 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_view', 'natural'); }); const p = await c.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + root + '/' + dir + '/index.html?lang=ko'); await p.waitForTimeout(700);
    await p.evaluate((ids) => { window.__IDS = ids; document.querySelector('[data-start="close"]')?.click(); __apply('intermediate'); __S.tankPresetId = 'tank60'; __S.lightForceOn = true; __S.stockCounts = {}; let u = 1;
      __S.hardscapeItems = [['st_seiryu', 'M', 0.9]].map(([id, size, nx]) => ({ uid: 'h' + (u++), id, size, nx, ny: 0.85 }));
      const P = []; (window.__IDS || ['pl_hairgrass', 'pl_cuba', 'pl_monte', 'pl_glosso', 'pl_moss']).forEach((id, i) => ['S', 'M', 'L'].forEach((size, k) => P.push({ uid: 'p' + (u++), id, size, nx: 0.05 + i * 0.165 + k * 0.05, ny: 0.9 })));
      __S.plantItems = P; __R(); document.getElementById('btnFullTank').click(); }, process.argv[3] ? process.argv[3].split(',') : null);
    await p.waitForTimeout(900); await p.evaluate(() => document.body.classList.add('fs-quiet')); await p.waitForTimeout(1500); await p.screenshot({ path: `${root}/art3/plants${process.argv[3] ? 2 : ''}_${tag}.png` });
    for (const pre of ['starter', 'advanced', 'advanced_wildbetta', 'beginner_betta']) { await p.evaluate((pre) => { __apply(pre); __S.lightForceOn = true; __R(); }, pre); await p.waitForTimeout(1800); await p.screenshot({ path: `${root}/art3/pl_${pre}_${tag}.png` }); }
    console.log(tag, errs.join('|') || 'no errors'); await c.close(); }
  await b.close(); })();
