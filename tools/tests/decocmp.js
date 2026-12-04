// before / after: turtle presets (topper), then a turtle tank with dock, cork, hide, arch and moss balls
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch();
  for (const [tag, dir] of [['before', 'siteold'], ['after', 'site3']]) {
    const c = await b.newContext({ viewport: { width: 1300, height: 800 }, deviceScaleFactor: 1 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_view', 'natural'); }); const p = await c.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + root + '/' + dir + '/index.html?lang=ko'); await p.waitForTimeout(700);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('t_beginner'); __S.lightForceOn = true; __S.simHour = 13; __R(); document.getElementById('btnFullTank').click(); });
    await p.waitForTimeout(900); await p.evaluate(() => document.body.classList.add('fs-quiet')); await p.waitForTimeout(6000); await p.screenshot({ path: `${root}/art3/topper_${tag}.png` });
    await p.evaluate(() => { let u = 100;
      __S.hardscapeItems = [['tt_float_dock', 'M', 0.1, 0.15], ['tt_cork', 'M', 0.62, 0.15], ['tt_hide', 'M', 0.3, 0.85], ['dc_ruin_arch', 'M', 0.52, 0.85], ['dc_moss_ball', 'M', 0.7, 0.85], ['dc_moss_ball', 'S', 0.77, 0.85], ['st_river', 'M', 0.88, 0.85]].map(([id, size, nx, ny]) => ({ uid: 'h' + (u++), id, size, nx, ny }));
      __R(); });
    await p.waitForTimeout(8000); await p.screenshot({ path: `${root}/art3/dock_${tag}.png` });
    console.log(tag, errs.join('|') || 'no errors'); await c.close(); }
  await b.close(); })();
