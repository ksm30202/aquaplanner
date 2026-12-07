// one crop per plant as the app draws it: node plantsheet.js $S [siteDir]
const { chromium } = require('playwright'); const S = process.argv[2]; const dir = process.argv[3] || (S + '/sitec/site3');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1400, height: 800 }, deviceScaleFactor: 2 });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + dir + '/index.html?lang=ko'); await p.waitForTimeout(1500);
  const ids = await p.evaluate(() => __PL.map(x => x.id)); const N = 5;
  for (let i = 0; i < ids.length; i += N) { const grp = ids.slice(i, i + N);
    await p.evaluate((grp) => { __apply('intermediate', true); __S.tankPresetId = 'tank90'; __S.lightForceOn = true; __S.stockCounts = {}; __S.hardscapeItems = []; __S.selectedFilterIds = ['sponge_twin']; __S.wavePumpId = 'none';
      __S.plantItems = grp.map((id, k) => ({ uid: 'p' + k, id, size: 'L', nx: 0.12 + k * 0.19, ny: 0.9 })); __R(); }, grp);
    await p.waitForTimeout(1600);
    const q = await p.evaluate(() => { const x = document.getElementById('aquariumCanvas').getBoundingClientRect(); return { x: x.left, y: x.top, w: x.width, h: x.height }; });
    for (let k = 0; k < grp.length; k++) { const cx = q.x + q.w * (0.12 + k * 0.19), w = q.w * 0.19; await p.screenshot({ path: `${S}/plants/app/${grp[k]}.png`, clip: { x: Math.max(0, cx - w / 2), y: Math.max(0, q.y), width: w, height: Math.min(q.h, 800 - q.y) } }); } }
  console.log(ids.length, errs.join('|') || 'no errors'); await b.close(); })();
