// the turn takes the same time at 30 fps as at 60 fps
const { chromium } = require('playwright'); const path = require('path'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + path.join(S, 'sitec/site3/index.html')); await p.waitForFunction(() => window.__FC && __FC.drawn > 5);
  const run = (cap) => p.evaluate(async (cap) => { __FC.flips = 9; __FC.cap = cap; __S.stockCounts = { tr_neon: 1 }; __S.fishAge = {}; __R(); const e = __S.entities[0]; e.nx = 0.5; e.ny = 0.4; await new Promise(r => setTimeout(r, 300));
    e._fv = 1; e.facing = -1; e.angle = Math.PI; e.hT = Math.PI; e.wT = 1e6; const t0 = performance.now();
    while (e._fv > -0.9 && performance.now() - t0 < 3000) { await new Promise(r => requestAnimationFrame(r)); e.facing = -1; }
    return Math.round(performance.now() - t0); }, cap);
  const a = await run(false), c = await run(true); console.log((c < a * 1.6 ? 'PASS' : 'FAIL') + ' turn time 60fps=' + a + 'ms 30fps=' + c + 'ms'); await b.close(); })();
