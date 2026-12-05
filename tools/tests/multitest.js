// ☑ select several placed things: tap adds / removes, dragging one moves all by the same amount, walls stop the whole group, delete all, undo, done
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const [lang, w, h, site, touch] of [['ko', 390, 844, '/sitec/site3', false], ['en', 1200, 800, '/site3', false], ['ja', 390, 844, '/sitec/site3', true]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: touch });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); localStorage.setItem('aq_hint_overlap', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + root + site + '/index.html?lang=' + lang); await p.waitForTimeout(800);
    const reset = () => p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter'); __S.simHour = 13; __S.setupClockH = 0; __S.stockCounts = {}; __S._multi = false; __S.groupUids = [];
      __S.hardscapeItems = [{ uid: 'st', id: 'st_river', size: 'L', nx: 0.22, ny: 0.9 }];
      __S.plantItems = [{ uid: 'a', id: 'pl_crypto', size: 'M', nx: 0.42, ny: 0.88 }, { uid: 'b', id: 'pl_crypto', size: 'M', nx: 0.56, ny: 0.88 }, { uid: 'c', id: 'pl_hairgrass', size: 'M', nx: 0.82, ny: 0.88 }];
      __S.plantCounts = { pl_crypto: 2, pl_hairgrass: 1 }; __S.selectedUid = 'a'; __R(); });
    await reset(); await p.waitForTimeout(600);
    await p.evaluate(() => document.getElementById('aquariumCanvas').scrollIntoView({ block: 'center', behavior: 'instant' })); await p.waitForTimeout(300);
    const pt = (uid) => p.evaluate((uid) => { __scene(); const cv = document.getElementById('aquariumCanvas').getBoundingClientRect(); const bd = __S._itemBounds.find(x => x.uid === uid); return { x: cv.left + bd.x + bd.w / 2, y: cv.top + bd.y + bd.h * 0.65 }; }, uid);
    const st = () => p.evaluate(() => JSON.parse(JSON.stringify({ G: __S.groupUids || [], multi: !!__S._multi, sel: __S.selectedUid, pos: Object.fromEntries([...__S.plantItems, ...__S.hardscapeItems].map(x => [x.uid, [x.nx, x.ny]])), C: __S.plantCounts, n: __S.plantItems.length + __S.hardscapeItems.length, fish: __S.selectedFishId || null })));
    const tap = async (uid) => { const q = await pt(uid); if (touch) await p.touchscreen.tap(q.x, q.y); else await p.mouse.click(q.x, q.y); await p.waitForTimeout(250); };
    const drag = async (uid, dx, dy) => { const q = await pt(uid);
      if (touch) { const cdp = await c.newCDPSession(p); const T = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
        await T('touchStart', q.x, q.y); for (let i = 1; i <= 8; i++) await T('touchMove', q.x + dx * i / 8, q.y + dy * i / 8); await T('touchEnd'); }
      else { await p.mouse.move(q.x, q.y); await p.mouse.down(); await p.mouse.move(q.x + dx, q.y + dy, { steps: 8 }); await p.mouse.up(); }
      await p.waitForTimeout(350); };
    await p.locator('[data-sel-act="multi"]').click(); await p.waitForTimeout(300); let s = await st();
    ok(`${lang}: ☑ starts a group with the selected plant`, s.multi && s.G.join() === 'a');
    ok(`${lang}: the bar shows the count, delete-all, done and the four ✥ arrows, nothing else`, await p.evaluate(() => /1/.test(document.querySelector('.sel-multi .sel-l1').textContent) && document.querySelectorAll('#selBar .sel-btn:not([data-sel-nudge])').length === 2 && document.querySelectorAll('#selBar [data-sel-nudge]').length === 4 && !!document.querySelector('[data-sel-act="mdone"]')));
    await tap('b'); await tap('st'); s = await st();
    ok(`${lang}: tapping other things adds them`, s.G.join() === 'a,b,st' && s.multi, s.G.join());
    ok(`${lang}: the count follows and the bar does not overflow`, await p.evaluate(() => /3/.test(document.querySelector('.sel-multi .sel-l1').textContent) && document.documentElement.scrollWidth <= innerWidth + 1));
    await tap('b'); s = await st();
    ok(`${lang}: tapping a member takes it out again`, s.G.join() === 'a,st' && s.multi, s.G.join());
    await tap('b'); const p0 = (await st()).pos;
    await drag('a', 60, 0); s = await st();
    const d = (u) => s.pos[u][0] - p0[u][0];
    const d1 = d('a');
    ok(`${lang}: dragging one member moves all by the same amount`, d('a') > 0.05 && Math.abs(d('a') - d('b')) < 0.002 && Math.abs(d('a') - d('st')) < 0.002, JSON.stringify([d('a'), d('b'), d('st')]));
    ok(`${lang}: what is not in the group stays put, and the group is kept after the drag`, d('c') === 0 && s.G.length === 3 && s.multi, d('c'));
    await drag('a', w, 0); s = await st();
    const maxX = Math.max(s.pos.a[0], s.pos.b[0], s.pos.st[0]);
    ok(`${lang}: at the wall the whole group stops together, spacing kept`, maxX <= 0.941 && maxX >= 0.93 && Math.abs((s.pos.b[0] - s.pos.a[0]) - (p0.b[0] - p0.a[0])) < 0.002 && Math.abs((s.pos.a[0] - s.pos.st[0]) - (p0.a[0] - p0.st[0])) < 0.002, JSON.stringify(s.pos));
    await p.evaluate(() => document.getElementById('btnUndo').click()); await p.waitForTimeout(400); const u1 = await st();
    ok(`${lang}: undo takes the last group move back`, Math.abs(u1.pos.a[0] - (p0.a[0] + d1)) < 0.01 && Math.abs(u1.pos.st[0] - (p0.st[0] + d1)) < 0.01, JSON.stringify(u1.pos.a));
    // fish are not picked while a group is being built
    await p.evaluate(() => { __S.stockCounts = { zebra_danio: 6 }; __R(); }); await p.waitForTimeout(600);
    await tap('c'); s = await st();
    ok(`${lang}: with fish around, a tap still adds the plant and never selects a fish`, s.G.includes('c') && s.fish === null && s.multi, JSON.stringify([s.G, s.fish]));
    await p.evaluate(() => { __S.stockCounts = {}; __R(); });
    // delete all
    const before = await st();
    await p.locator('[data-sel-act="mdel"]').click(); await p.waitForTimeout(400); s = await st();
    ok(`${lang}: delete removes every member and ends the group`, s.n === before.n - before.G.length && !s.multi && s.sel === null && !(s.C.pl_crypto > 0), JSON.stringify([s.n, s.C]));
    await p.evaluate(() => document.getElementById('btnUndo').click()); await p.waitForTimeout(400); s = await st();
    ok(`${lang}: undo brings them all back with their counts`, s.n === before.n && s.C.pl_crypto === 2 && s.C.pl_hairgrass === 1, JSON.stringify([s.n, s.C]));
    // done
    await reset(); await p.waitForTimeout(400); await p.locator('[data-sel-act="multi"]').click(); await p.waitForTimeout(200); await tap('b');
    await p.locator('[data-sel-act="mdone"]').click(); await p.waitForTimeout(300); s = await st();
    ok(`${lang}: done returns to the ordinary bar with one thing selected`, !s.multi && s.G.length === 0 && s.sel === 'b' && await p.evaluate(() => !!document.querySelector('[data-sel-act="swap"]')), JSON.stringify([s.multi, s.sel]));
    const q0 = (await st()).pos; await drag('b', 40, 0); s = await st();
    ok(`${lang}: afterwards a drag moves only that one thing again`, s.pos.b[0] > q0.b[0] + 0.02 && s.pos.a[0] === q0.a[0], JSON.stringify([s.pos.a, s.pos.b]));
    // a plant tied on a stone travels with the stone
    await p.evaluate(() => { __S._multi = false; __S.groupUids = []; __S.hardscapeItems = [{ uid: 'st', id: 'st_river', size: 'L', nx: 0.3, ny: 0.9 }]; __S.plantItems = [{ uid: 'an', id: 'pl_anubias', size: 'M', nx: 0.3, ny: 0.8 }]; __S.plantCounts = { pl_anubias: 1 }; __S.selectedUid = 'st'; __R(); }); await p.waitForTimeout(500);
    const tied = () => p.evaluate(() => { window.__dbgAttach = []; __scene(); const n = window.__dbgAttach.filter(r => r.id === 'pl_anubias').length; window.__dbgAttach = null; return n; });
    const t0 = await tied();
    await p.locator('[data-sel-act="multi"]').click(); await p.waitForTimeout(200);
    await p.evaluate(() => { __S.groupUids = ['st', 'an']; __S.selectedUid = 'st'; __rsb(); }); await p.waitForTimeout(200);
    const r0 = (await st()).pos; await drag('st', 70, 0); s = await st();
    ok(`${lang}: a plant tied on a stone moves with it and is still tied on`, t0 === 1 && (await tied()) === 1 && s.pos.st[0] > r0.st[0] + 0.04 && Math.abs((s.pos.an[0] - r0.an[0]) - (s.pos.st[0] - r0.st[0])) < 0.002, JSON.stringify([t0, s.pos, r0]));
    ok(`${lang}: no page errors`, !errs.length, errs.join('|')); await c.close();
  }
  console.log(R.join('\n')); await b.close(); })();
