// on a touch screen: a tap on overlapping things steps to the next one exactly once
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_hint_overlap', '1'); }); const p = await c.newPage();
  await p.goto('file://' + root + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(800);
  await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter'); __S.simHour = 13; __S.setupClockH = 0; __S.stockCounts = {};
    __S.hardscapeItems = [{ uid: 'st', id: 'st_river', size: 'L', nx: 0.5, ny: 0.9 }]; __S.plantItems = [{ uid: 'a', id: 'pl_crypto', size: 'S', nx: 0.5, ny: 0.9 }]; __S.selectedUid = null; __R(); }); await p.waitForTimeout(600);
  const pt = () => p.evaluate(() => { __scene(); const cv = document.getElementById('aquariumCanvas').getBoundingClientRect(); const bd = __S._itemBounds.find(x => x.uid === 'a'); return { x: cv.left + bd.x + bd.w / 2, y: cv.top + bd.y + bd.h * 0.8 }; });
  const seq = []; for (let i = 0; i < 4; i++) { const q = await pt(); await p.touchscreen.tap(q.x, q.y); await p.waitForTimeout(500); seq.push(await p.evaluate(() => __S.selectedUid)); }
  const good = seq[0] && seq[1] && seq[0] !== seq[1] && seq[2] === seq[0] && seq[3] === seq[1];
  console.log((good ? 'PASS' : 'FAIL') + ' touch: each tap on overlapping things steps on exactly once ' + seq.join(',')); await b.close(); })();
