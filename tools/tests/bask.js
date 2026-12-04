// do turtles end up sitting on the land in the right place? map turtles (baskers), midday, several shots
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch();
    const c = await b.newContext({ viewport: { width: 1300, height: 800 }, deviceScaleFactor: 1 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_view', 'natural'); }); const p = await c.newPage();
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + root + '/site3/index.html?lang=ko'); await p.waitForTimeout(700);
    for (const [name, hard] of [['topper', [['tt_topper', 'M', 0.8, 0.15], ['tt_hide', 'M', 0.3, 0.85]]], ['dock', [['tt_float_dock', 'M', 0.1, 0.15], ['tt_cork', 'M', 0.62, 0.15]]], ['dockR', [['tt_float_dock', 'L', 0.9, 0.15], ['tt_topper', 'L', 0.1, 0.15]]]]) {
      await p.evaluate((hard) => { document.querySelector('[data-start="close"]')?.click(); __apply('t_beginner'); __S.lightForceOn = true; __S.simHour = 12; let u = 100;
        __S.hardscapeItems = hard.map(([id, size, nx, ny]) => ({ uid: 'h' + (u++), id, size, nx, ny })); __S.stockCounts = { tt_map_turtle: 3 }; __R();
        if (!document.body.classList.contains('tank-full')) document.getElementById('btnFullTank').click(); document.body.classList.add('fs-quiet'); }, hard);
      for (let i = 0; i < 3; i++) { await p.waitForTimeout(15000); await p.screenshot({ path: `${root}/art3/bask_${name}_${i}.png` }); }
    }
    console.log(errs.join('|') || 'no errors'); await b.close(); })();
