const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); localStorage.setItem('aq_theme', 'dark'); });
  const p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  await p.evaluate(() => { __apply('beginner', true); const proto = { ...__S.hardscapeItems[0] }; __S.plantItems = []; __S.stockCounts = {}; __S.substrateId = 'river_sand'; __S.hardscapeItems = [['bio_roots', 'L', 0.2], ['bio_roots', 'M', 0.48], ['bio_roots', 'S', 0.66], ['bio_twigs', 'L', 0.84], ['bio_twigs', 'M', 0.6]].map(([id, size, nx], i) => ({ ...proto, uid: 'r' + i, id, size, nx, rot: 0, flip: false })); __R(); }); await p.waitForTimeout(1800);
  const q = await p.evaluate(() => { const x = document.getElementById('aquariumCanvas').getBoundingClientRect(); return { x: x.left, y: x.top, w: x.width, h: x.height }; });
  await p.screenshot({ path: `${S}/art3/bio_roots2.png`, clip: { x: q.x, y: q.y + q.h * 0.25, width: q.w, height: q.h * 0.65 } }); await b.close(); })();
