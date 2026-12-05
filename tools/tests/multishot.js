const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, hasTouch: false });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); localStorage.setItem('aq_hint_overlap', '1'); }); const p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + root + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(800);
  await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter'); __S.simHour = 13; __S.setupClockH = 0; __S.stockCounts = {};
    __S.hardscapeItems = [{ uid: 'st', id: 'st_river', size: 'M', nx: 0.25, ny: 0.9 }]; __S.plantItems = [{ uid: 'a', id: 'pl_crypto', size: 'M', nx: 0.4, ny: 0.88 }, { uid: 'b', id: 'pl_crypto', size: 'M', nx: 0.55, ny: 0.88 }, { uid: 'c', id: 'pl_hairgrass', size: 'M', nx: 0.8, ny: 0.88 }]; __S.plantCounts = { pl_crypto: 2, pl_hairgrass: 1 }; __S.selectedUid = 'a'; __R(); }); await p.waitForTimeout(1500);
  const pt = (uid) => p.evaluate((uid) => { __scene(); const cv = document.getElementById('aquariumCanvas').getBoundingClientRect(); const bd = __S._itemBounds.find(x => x.uid === uid); return { x: cv.left + bd.x + bd.w / 2, y: cv.top + bd.y + bd.h * 0.6 }; }, uid);
  await p.locator('[data-sel-act="multi"]').click(); await p.waitForTimeout(300);
  for (const u of ['b', 'st']) { const q = await pt(u); await p.mouse.click(q.x, q.y); await p.waitForTimeout(250); }
  await p.waitForTimeout(2600); await p.screenshot({ path: root + '/art3/multi1.png' });
  const q = await pt('a'); await p.mouse.move(q.x, q.y); await p.mouse.down(); await p.mouse.move(q.x + 110, q.y - 4, { steps: 8 }); await p.mouse.up(); await p.waitForTimeout(400);
  await p.screenshot({ path: root + '/art3/multi2.png' });
  console.log(await p.evaluate(() => JSON.stringify([__S.groupUids, __S.plantItems.map(x => [x.uid, x.nx]), __S.hardscapeItems.map(x => [x.uid, x.nx])])));
  await b.close(); })();
