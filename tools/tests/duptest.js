// "+1": one more of the selected item beside it (same size, rotation, mirror); counts stay right after +1 and after a swap; phone bar is two comfortable lines
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const [lang, w, h, site] of [['ko', 390, 844, '/sitec/site3'], ['en', 1200, 800, '/site3'], ['ja', 360, 740, '/sitec/site3']]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); localStorage.setItem('aq_hint_overlap', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + root + site + '/index.html?lang=' + lang); await p.waitForTimeout(800);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter'); __S.simHour = 13; __S.setupClockH = 0; __S.stockCounts = {};
      __S.hardscapeItems = [{ uid: 'st', id: 'st_river', size: 'S', nx: 0.9, ny: 0.9, rot: 15 }];
      __S.plantItems = [{ uid: 'a', id: 'pl_crypto', size: 'L', nx: 0.3, ny: 0.88, rot: 30, flip: true, z: 5000, gr: 1.6 }, { uid: 'f', id: 'pl_frogbit', size: 'M', nx: 0.5, ny: 0.12 }];
      __S.plantCounts = { pl_crypto: 1, pl_frogbit: 1 }; __S.selectedUid = 'a'; __R(); });
    await p.waitForTimeout(500);
    const st = () => p.evaluate(() => JSON.parse(JSON.stringify({ P: __S.plantItems, H: __S.hardscapeItems, C: __S.plantCounts, sel: __S.selectedUid })));
    const bar = await p.evaluate(() => { const bs = [...document.querySelectorAll('#selBar > .sel-btn')].filter(x => innerWidth > 480 || x.dataset.selAct !== 'close').map(x => x.getBoundingClientRect()); const cl = document.querySelector('#selBar > [data-sel-act="close"]').getBoundingClientRect(), nm = document.querySelector('#selBar .sel-name').getBoundingClientRect(); const rows = new Set(bs.map(r => Math.round(r.top))); return { n: bs.length, rows: rows.size, minW: Math.round(Math.min(...bs.map(r => r.width))), minH: Math.round(Math.min(...bs.map(r => r.height))), wide: document.documentElement.scrollWidth > innerWidth + 1, closeOnNameLine: cl.top < nm.bottom && cl.bottom > nm.top && cl.left >= nm.right - 1 && cl.width >= 38, right: Math.round(Math.max(...bs.map(r => r.right))) }; });
    if (w < 481) ok(`${lang} phone: the bar's buttons are on two lines and comfortably sized, ✕ at the end of the name line`, bar.rows === 2 && bar.closeOnNameLine && bar.minW >= 40 && bar.minH >= 30 && !bar.wide && bar.right <= w, JSON.stringify(bar));
    else ok(`${lang} desktop: the bar stays on one line`, bar.rows === 1 && !bar.wide, JSON.stringify(bar));
    await p.locator('[data-sel-act="dup"]').click(); await p.waitForTimeout(400); let s = await st();
    const cp = s.P.find(x => x.uid === s.sel), a = s.P.find(x => x.uid === 'a');
    ok(`${lang}: +1 adds one more of the same plant and selects it`, s.P.length === 3 && cp && cp.uid !== 'a' && cp.id === 'pl_crypto', JSON.stringify(cp));
    ok(`${lang}: the copy has the same size, rotation, mirror and height; starts at planting size in the usual order`, cp.size === 'L' && cp.rot === 30 && cp.flip === true && cp.ny === 0.88 && cp.gr === undefined && cp.z === undefined, JSON.stringify(cp));
    ok(`${lang}: it sits beside the original, to the right, inside the tank`, cp.nx > a.nx + 0.03 && cp.nx <= 0.96, cp.nx);
    ok(`${lang}: the original is untouched`, a.nx === 0.3 && a.gr === 1.6 && a.z === 5000);
    ok(`${lang}: the plant count follows`, s.C.pl_crypto === 2 && s.C.pl_frogbit === 1, JSON.stringify(s.C));
    for (let i = 0; i < 6; i++) { await p.locator('[data-sel-act="dup"]').click(); await p.waitForTimeout(200); } s = await st();
    const xs = s.P.filter(x => x.id === 'pl_crypto').map(x => x.nx).sort((x, y) => x - y);
    ok(`${lang}: repeated +1 keeps every copy inside the tank and off the others`, xs.length === 8 && xs[0] >= 0.04 && xs[xs.length - 1] <= 0.96 && xs.every((x, i) => !i || x - xs[i - 1] > 0.02) && s.C.pl_crypto === 8, JSON.stringify(xs));
    await p.evaluate(() => document.getElementById('btnUndo').click()); await p.waitForTimeout(400); s = await st();
    ok(`${lang}: undo takes one copy back, with its count`, s.P.filter(x => x.id === 'pl_crypto').length === 7 && s.C.pl_crypto === 7, JSON.stringify(s.C));
    // floating plant and hardscape
    await p.evaluate(() => { __S.selectedUid = 'f'; __R(); }); await p.waitForTimeout(250); await p.locator('[data-sel-act="dup"]').click(); await p.waitForTimeout(300); s = await st();
    ok(`${lang}: a floating plant's copy stays at the surface`, s.P.filter(x => x.id === 'pl_frogbit').length === 2 && s.P.find(x => x.uid === s.sel).ny === 0.12);
    await p.evaluate(() => { __S.selectedUid = 'st'; __R(); }); await p.waitForTimeout(250); await p.locator('[data-sel-act="dup"]').click(); await p.waitForTimeout(300); s = await st();
    const sc = s.H.find(x => x.uid === s.sel);
    ok(`${lang}: a stone at the right edge gets its copy on the left, same rotation`, s.H.length === 2 && sc.id === 'st_river' && sc.nx < 0.9 && sc.nx >= 0.04 && sc.rot === 15 && sc.size === 'S', JSON.stringify(sc));
    // swap keeps the catalog counts right (fix for r148)
    await p.evaluate(() => { __S.selectedUid = 'a'; __S._selSwap = 'a'; __R(); __rsb(); }); await p.waitForTimeout(300);
    const before = (await st()).C;
    await p.locator('.sel-swap-btn[data-sel-swap="pl_anubias"]').click(); await p.waitForTimeout(400); s = await st();
    const real = {}; s.P.forEach(x => { real[x.id] = (real[x.id] || 0) + 1; });
    ok(`${lang}: after a swap the per-kind counts match what is in the tank`, s.C.pl_crypto === before.pl_crypto - 1 && s.C.pl_anubias === 1 && Object.keys(real).every(k => s.C[k] === real[k]), JSON.stringify([s.C, real]));
    await p.evaluate(() => document.getElementById('btnUndo').click()); await p.waitForTimeout(400); s = await st();
    ok(`${lang}: and undoing the swap restores them`, s.C.pl_crypto === before.pl_crypto && !s.C.pl_anubias, JSON.stringify(s.C));
    ok(`${lang}: no page errors`, !errs.length, errs.join('|')); await c.close();
  }
  console.log(R.join('\n')); await b.close(); })();
