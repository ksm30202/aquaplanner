// how often does the well-kept tank of sick.js H1 get a sick fish? new build vs last release
const { chromium } = require('playwright'); const out = process.argv[2]; const N = +process.argv[3] || 12;
(async () => { const b = await chromium.launch();
  for (const site of ['site3', 'siteold']) {
    const c = await b.newContext({ viewport: { width: 390, height: 844 } });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_autosave', '0'); });
    const p = await c.newPage(); await p.goto('file://' + out + '/' + site + '/index.html?lang=ko'); await p.waitForTimeout(800);
    await p.locator('[data-start="fish"]').click(); await p.locator('#presetModal button:visible').filter({ hasText: /적용/ }).nth(2).click(); await p.waitForTimeout(600);
    const r = await p.evaluate((N) => { const res = []; let pct = 0, why = [];
      for (let t = 0; t < N; t++) {
        __S.stockCounts = {}; __R(); __S.fishSex = {}; __S.fishBorn = {}; __S.fishSick = {}; __S.treatUntil = 0; __S.stockCounts = { tr_neon: 12, tr_guppy: 6, tr_cory_panda: 4 }; __S.fishAge = {}; __R();
        Object.keys(__S.fishAge).forEach(k => __S.fishAge[k] = 200); Object.assign(__S, { breeding: false, realMode: false, ammonia: 0, nitrite: 0, nitrate: 5, detritus: 0, filterClog: 0, cycleMaturity: 100 }); __R();
        pct = __S.computed.stockingPct; let mx = 0;
        for (let w = 0; w < 9; w++) { __run(24 * 7); document.getElementById('btnWaterChange').click(); if (w % 4 == 3) document.getElementById('btnFilterClean').click(); const ks = Object.values(__S.fishSick); if (ks.length) why.push(ks.map(x => x.t).join(',') + '@w' + w); mx = Math.max(mx, ks.length); }
        res.push(mx);
      } return { pct, netL: __S.computed.netL, res, why: why.slice(0, 6) }; }, N);
    console.log(site, JSON.stringify(r)); await c.close(); }
  await b.close(); })();
