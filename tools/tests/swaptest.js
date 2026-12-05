// 🔁 swap a placed plant / hardscape for another: same spot, size, rotation, mirror and order; undo restores; floaters move between surface and floor
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const [lang, w, h, site] of [['ko', 390, 844, '/sitec/site3'], ['en', 1200, 800, '/site3'], ['ja', 390, 844, '/sitec/site3']]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); localStorage.setItem('aq_hint_overlap', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + root + site + '/index.html?lang=' + lang); await p.waitForTimeout(800);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter'); __S.simHour = 13; __S.setupClockH = 0; __S.stockCounts = {};
      __S.hardscapeItems = [{ uid: 'st', id: 'st_river', size: 'L', nx: 0.7, ny: 0.9, rot: 15 }];
      __S.plantItems = [{ uid: 'a', id: 'pl_crypto', size: 'L', nx: 0.3, ny: 0.88, rot: 30, flip: true, z: 5000, gr: 1.6 }, { uid: 'b', id: 'pl_hairgrass', size: 'S', nx: 0.5, ny: 0.88 }]; __S.selectedUid = 'a'; __R(); });
    await p.waitForTimeout(500);
    const item = (uid) => p.evaluate((uid) => { const it = [...__S.plantItems, ...__S.hardscapeItems].find(x => x.uid === uid); return JSON.parse(JSON.stringify(it)); }, uid);
    ok(`${lang}: no swap row until 🔁 is pressed`, (await p.locator('.sel-swap').count()) === 0);
    await p.locator('[data-sel-act="swap"]').click(); await p.waitForTimeout(400);
    const row = await p.evaluate(() => { const bs = [...document.querySelectorAll('.sel-swap-btn')], zone = (id) => __PL.find(d => d.id === id)?.zone; const ids = bs.map(x => x.dataset.selSwap); const my = zone('pl_crypto'); const firstOther = ids.findIndex(id => zone(id) !== my);
      const sw = document.querySelector('.sel-swap'), r = sw.getBoundingClientRect(); return { n: ids.length, total: __PL.length, self: ids.includes('pl_crypto'), grouped: firstOther > 0 && ids.slice(firstOther).every(id => zone(id) !== my), scroll: sw.scrollWidth > sw.clientWidth, inside: r.right <= innerWidth + 1, wide: document.documentElement.scrollWidth > innerWidth + 1,
        thumbs: bs.slice(0, 4).every(x => { const cv = x.querySelector('canvas'); const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++; return n > 50; }), names: bs.slice(0, 3).map(x => x.textContent.trim()) }; });
    ok(`${lang}: the row offers every other plant, not itself`, row.n === row.total - 1 && !row.self, JSON.stringify([row.n, row.total]));
    ok(`${lang}: plants of the same zone come first`, row.grouped);
    ok(`${lang}: the row scrolls sideways inside the bar; the page does not`, row.scroll && row.inside && !row.wide, JSON.stringify(row));
    ok(`${lang}: choices have a picture and a name`, row.thumbs && row.names.every(n => n.length > 1), row.names.join('|'));
    const target = await p.evaluate(() => [...document.querySelectorAll('.sel-swap-btn')][3].dataset.selSwap);
    await p.locator('.sel-swap-btn').nth(3).click(); await p.waitForTimeout(500);
    let it = await item('a');
    ok(`${lang}: the plant becomes the chosen one`, it.id === target, it.id);
    ok(`${lang}: spot, size, rotation, mirror and order are kept; growth starts over`, it.nx === 0.3 && it.size === 'L' && it.rot === 30 && it.flip === true && it.z === 5000 && it.gr === undefined && Math.abs(it.ny - 0.88) < 0.2, JSON.stringify(it));
    ok(`${lang}: it stays selected with the row still open, and the bar shows the new name`, await p.evaluate((t) => __S.selectedUid === 'a' && !!document.querySelector('.sel-swap') && document.querySelector('.sel-l1').textContent === ({ ko: 'ko', en: 'en', ja: 'ja' }[__S.lang] && (__PL.find(d => d.id === t).name[__S.lang])), target));
    ok(`${lang}: the other plant and the stone are untouched`, (await item('b')).id === 'pl_hairgrass' && (await item('st')).id === 'st_river');
    await p.evaluate(() => document.getElementById('btnUndo').click()); await p.waitForTimeout(500); it = await item('a');
    ok(`${lang}: undo brings the old plant back with its growth`, it.id === 'pl_crypto' && it.gr === 1.6, JSON.stringify(it));
    // floor plant -> floating plant goes to the surface, and back
    await p.evaluate(() => { __S.selectedUid = 'b'; __S._selSwap = 'b'; __R(); __rsb(); }); await p.waitForTimeout(300);
    await p.locator('.sel-swap-btn[data-sel-swap="pl_frogbit"]').click(); await p.waitForTimeout(400); it = await item('b');
    ok(`${lang}: swapping to a floating plant moves it to the surface`, it.id === 'pl_frogbit' && it.ny < 0.3, it.ny);
    await p.locator('.sel-swap-btn[data-sel-swap="pl_hairgrass"]').click(); await p.waitForTimeout(400); it = await item('b');
    ok(`${lang}: and back to a rooted plant returns it to the floor`, it.id === 'pl_hairgrass' && it.ny > 0.7, it.ny);
    // hardscape: same material first, swap keeps rotation
    await p.evaluate(() => { __S.selectedUid = 'st'; __R(); }); await p.waitForTimeout(300);
    ok(`${lang}: the row closes when another item is selected`, (await p.locator('.sel-swap').count()) === 0);
    await p.locator('[data-sel-act="swap"]').click(); await p.waitForTimeout(400);
    const hs = await p.evaluate(() => { const ids = [...document.querySelectorAll('.sel-swap-btn')].map(x => x.dataset.selSwap), cat = (id) => __HS.find(d => d.id === id)?.cat; return { n: ids.length, total: __HS.length, first: cat(ids[0]), my: cat('st_river'), plants: ids.some(id => id.startsWith('pl_')) }; });
    ok(`${lang}: a stone is offered hardscape only, stones first`, hs.n === hs.total - 1 && hs.first === hs.my && !hs.plants, JSON.stringify(hs));
    await p.locator('.sel-swap-btn').first().click(); await p.waitForTimeout(400); it = await item('st');
    ok(`${lang}: the stone is swapped in place`, it.id !== 'st_river' && it.nx === 0.7 && it.rot === 15 && it.size === 'L', JSON.stringify(it));
    await p.locator('[data-sel-act="layer"]').click(); await p.waitForTimeout(300);
    ok(`${lang}: opening the order row closes the swap row`, (await p.locator('.sel-swap').count()) === 0 && (await p.locator('.sel-layer').count()) === 1);
    if (lang === 'ko') { // the swapped setup survives a share link
      const same = await p.evaluate(() => { const pay = __bsp(); return typeof pay === 'string' ? pay.length > 10 : !!pay; }); ok('ko: the tank can still be shared after swapping', same); }
    ok(`${lang}: no page errors`, !errs.length, errs.join('|')); await c.close();
  }
  console.log(R.join('\n')); await b.close(); })();
