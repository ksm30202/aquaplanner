// simulator pictures used inside the r166 guides (the tank and the row under it)
const { chromium } = require('playwright'); const S = process.argv[2], R = process.argv[3];
(async () => { const b = await chromium.launch();
  const shot = async (name, fn) => { const c = await b.newContext({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 1.5 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); localStorage.setItem('aq_theme', 'dark'); });
    const p = await c.newPage(); await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
    const info = await p.evaluate(fn); await p.waitForTimeout(3000);
    const r = await p.evaluate(() => { const cv = document.querySelector('#tankCanvas, canvas'); const x = (cv.closest('.stage, .tank-stage, .canvas-wrap') || cv).getBoundingClientRect(); return { x: x.left, y: x.top, w: x.width, h: x.height }; });
    await p.screenshot({ path: `${S}/art3/${name}.png`, clip: { x: Math.max(0, r.x), y: Math.max(0, r.y), width: Math.min(1100, r.w), height: Math.min(880, r.h) } });
    console.log(name, JSON.stringify(info), JSON.stringify(r)); await c.close(); };
  const st = () => ({ tank: __S.tankPresetId, pct: __S.computed.stockingPct, adult: __S.computed.stockingPctAdult, stock: __S.stockCounts });
  await shot('sim-start', () => { __apply('beginner', true); __R(); return { tank: __S.tankPresetId, pct: __S.computed.stockingPct, adult: __S.computed.stockingPctAdult, stock: __S.stockCounts }; });
  await shot('sim-size-60', () => { __apply('beginner', true); __S.stockCounts = { tr_neon: 15, tr_cory_panda: 4, tr_otocinclus: 2 }; __R(); return { tank: __S.tankPresetId, pct: __S.computed.stockingPct, adult: __S.computed.stockingPctAdult, stock: __S.stockCounts }; });
  await shot('sim-size-30cube', () => { __apply('beginner', true); __S.tankPresetId = 'nano30'; __S.stockCounts = { tr_neon: 8, sh_cherry: 5 }; __R(); return { tank: __S.tankPresetId, pct: __S.computed.stockingPct, adult: __S.computed.stockingPctAdult, stock: __S.stockCounts }; });
  await b.close(); })();
