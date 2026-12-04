// before (last release) / after tank shots with the wood and stem plants in view
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch();
  for (const [tag, dir] of [['before', 'siteold'], ['after', 'site3']]) {
    const c = await b.newContext({ viewport: { width: 1500, height: 800 }, deviceScaleFactor: 1 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_view', 'natural'); }); const p = await c.newPage();
    await p.goto('file://' + root + '/' + dir + '/index.html?lang=ko'); await p.waitForTimeout(700);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('intermediate'); __S.tankPresetId = 'tank120'; __S.lightForceOn = true; __S.stockCounts = {}; let u = 1;
      __S.hardscapeItems = [['dw_branch', 0.1], ['dw_root', 0.27], ['dw_log', 0.44], ['dw_arch', 0.6], ['dw_bonsai', 0.76], ['dw_mangrove', 0.92]].map(([id, nx, sc]) => ({ uid: 'h' + (u++), id, nx, ny: 0.5, scale: 1 }));
      __S.plantItems = [['pl_rotala_rotundifolia', 0.03], ['pl_ludwigia_repens', 0.19], ['pl_cabomba', 0.36], ['pl_alternanthera', 0.68], ['pl_bacopa', 0.99]].map(([id, nx]) => ({ uid: 'p' + (u++), id, nx, ny: 0.3, size: 'M' }));
      __R(); document.getElementById('btnFullTank').click(); });
    await p.waitForTimeout(900);
    await p.evaluate(() => document.body.classList.add('fs-quiet')); await p.waitForTimeout(900); await p.screenshot({ path: `${root}/art2/tank_${tag}.png` }); await c.close(); }
  await b.close(); })();
