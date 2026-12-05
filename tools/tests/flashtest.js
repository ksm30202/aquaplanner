// ✨ a newly placed or swapped plant / hardscape pulses once; a whole setup, loading, dragging and removing do not
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const [lang, w, h, site, calm] of [['ko', 390, 844, '/sitec/site3', false], ['en', 1200, 800, '/site3', false], ['ja', 390, 844, '/sitec/site3', true]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, reducedMotion: calm ? 'reduce' : 'no-preference' });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); localStorage.setItem('aq_hint_overlap', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + root + site + '/index.html?lang=' + lang); await p.waitForTimeout(800);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter'); __S.simHour = 13; __S.setupClockH = 0; __S.stockCounts = {}; __S.selectedUid = null; __R(); }); await p.waitForTimeout(1500);
    const fl = () => p.evaluate(() => __S._flash ? __S._flash.uid : null);
    // teal ring pixels just outside the item's box (the selection box is amber, so teal means the pulse)
    const teal = (uid) => p.evaluate((uid) => { __scene(); const cv = document.getElementById('aquariumCanvas'), g = cv.getContext('2d'), s = cv.width / cv.getBoundingClientRect().width, bd = __S._itemBounds.find(x => x.uid === uid); if (!bd) return -1;
      const x0 = Math.max(0, Math.floor((bd.x - 30) * s)), y0 = Math.max(0, Math.floor((bd.y - 30) * s)), x1 = Math.min(cv.width, Math.ceil((bd.x + bd.w + 30) * s)), y1 = Math.min(cv.height, Math.ceil((bd.y + bd.h + 30) * s));
      const d = g.getImageData(x0, y0, x1 - x0, y1 - y0).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 150 && d[i + 1] > 190 && d[i + 2] > 170 && d[i + 1] - d[i] > 70) n++; return n; }, uid);
    ok(`${lang}: applying a whole setup does not pulse`, (await fl()) === null, await fl());
    const base = await p.evaluate(() => { __S.plantItems.push({ uid: 'new1', id: 'pl_crypto', size: 'M', nx: 0.55, ny: 0.88 }); return 0; });
    const before = await teal('new1');   // first frame with the item: starts the pulse
    await p.waitForTimeout(150); const mid = await teal('new1');
    ok(`${lang}: a newly placed plant pulses`, (await fl()) === 'new1' && mid > 40, JSON.stringify([before, mid]));
    await p.waitForTimeout(1300); const after = await teal('new1');
    ok(`${lang}: the pulse is gone after about a second`, (await fl()) === null && after < mid / 4, JSON.stringify([mid, after]));
    await p.evaluate(() => { __S.hardscapeItems.push({ uid: 'new2', id: 'st_river', size: 'S', nx: 0.2, ny: 0.9 }); __scene(); });
    ok(`${lang}: a newly placed stone pulses too`, (await fl()) === 'new2');
    await p.waitForTimeout(1300);
    await p.evaluate(() => { __S.selectedUid = 'new1'; __S._selSwap = 'new1'; __R(); __rsb(); }); await p.waitForTimeout(300);
    await p.locator('.sel-swap-btn').nth(1).click(); await p.waitForTimeout(120);
    ok(`${lang}: swapping pulses the swapped plant`, (await fl()) === 'new1' && (await teal('new1')) > 40);
    await p.waitForTimeout(1300);
    await p.evaluate(() => { __S.plantItems = __S.plantItems.filter(x => x.uid !== 'new1'); __S.selectedUid = null; __R(); __scene(); }); await p.waitForTimeout(200);
    ok(`${lang}: removing an item does not pulse anything`, (await fl()) === null);
    await p.evaluate(() => { const it = __S.plantItems[0]; it.nx = Math.min(0.9, it.nx + 0.1); __R(); __scene(); }); await p.waitForTimeout(200);
    ok(`${lang}: moving an item does not pulse`, (await fl()) === null);
    await p.evaluate(() => { for (let i = 0; i < 5; i++) __S.plantItems.push({ uid: 'many' + i, id: 'pl_hairgrass', size: 'S', nx: 0.1 + i * 0.15, ny: 0.88 }); __R(); __scene(); }); await p.waitForTimeout(200);
    ok(`${lang}: several items arriving at once do not pulse`, (await fl()) === null);
    await p.evaluate(() => document.getElementById('btnUndo'));
    ok(`${lang}: no page errors`, !errs.length, errs.join('|')); await c.close();
  }
  console.log(R.join('\n')); await b.close(); })();
