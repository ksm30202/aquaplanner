// before (last release) / after: the ten stones and clay hides in one tank, then a tank with repeated stones in sizes
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch();
  for (const [tag, dir] of [['before', 'siteold'], ['after', 'site3']]) {
    const c = await b.newContext({ viewport: { width: 1500, height: 800 }, deviceScaleFactor: 1 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_view', 'natural'); }); const p = await c.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + root + '/' + dir + '/index.html?lang=ko'); await p.waitForTimeout(700);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('intermediate'); __S.tankPresetId = 'tank120'; __S.lightForceOn = true; __S.stockCounts = {}; let u = 1;
      __S.hardscapeItems = ['st_seiryu', 'st_ohko', 'st_lava', 'st_unam', 'st_mountain', 'st_river', 'st_white', 'st_slate', 'dc_shrimp_tube', 'dc_pleco_cave'].map((id, i) => ({ uid: 'h' + (u++), id, nx: 0.06 + i * 0.098, ny: 0.5, scale: 1 }));
      __S.plantItems = []; __R(); document.getElementById('btnFullTank').click(); });
    await p.waitForTimeout(900); await p.evaluate(() => document.body.classList.add('fs-quiet')); await p.waitForTimeout(900); await p.screenshot({ path: `${root}/art3/all_${tag}.png` });
    await p.evaluate(() => { let u = 100; __S.tankPresetId = 'tank60';
      __S.hardscapeItems = [['st_seiryu', 'L', 0.3], ['st_seiryu', 'M', 0.46], ['st_seiryu', 'S', 0.18], ['st_seiryu', 'S', 0.58], ['st_ohko', 'L', 0.78], ['st_ohko', 'S', 0.9], ['st_ohko', 'S', 0.68], ['dw_branch', 'M', 0.4]].map(([id, size, nx]) => ({ uid: 'h' + (u++), id, size, nx, ny: 0.5 }));
      __S.plantItems = [['pl_hairgrass', 0.1], ['pl_hairgrass', 0.5], ['pl_rotala', 0.95]].map(([id, nx]) => ({ uid: 'p' + (u++), id, nx, ny: 0.3, size: 'M' })); __R(); });
    await p.waitForTimeout(1200); await p.screenshot({ path: `${root}/art3/group_${tag}.png` });
    console.log(tag, errs.join('|') || 'no errors'); await c.close(); }
  await b.close(); })();
