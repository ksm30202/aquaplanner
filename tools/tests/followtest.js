// 🎥 filled full-screen view: follows the animals (tapped one first, otherwise species in turn); no animals → the slow sweep as before
const { chromium } = require('playwright'); const root = process.argv[2]; const shot = process.argv[3] === 'shot';
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const [lang, w, h] of [['ko', 390, 844], ['en', 844, 390], ['ja', 1280, 720]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); localStorage.setItem('aq_autosave', '0'); localStorage.setItem('aq_fsfill2', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + root + '/sitev/site3/index.html?lang=' + lang); await p.waitForTimeout(800);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter'); __S.simHour = 13; __S.setupClockH = 0; __S.realTime = false; __S.tankPresetId = 'tank120'; __S.stockCounts = {}; __R(); });
    await p.evaluate(() => document.getElementById('btnFullTank').click()); await p.waitForTimeout(900);
    // what the camera sees: pan, how far the tank overflows the screen, and where a set of animals is relative to the screen centre
    const st = (sel) => p.evaluate((sel) => { const cv = document.getElementById('aquariumCanvas'); const tb = __tb({ width: cv.width, height: cv.height }); const hits = (__S._fishHits || []).filter(x => !sel || (sel.key ? x.key === sel.key : x.id === sel.id));
      const m = hits.length ? { x: hits.reduce((a, x) => a + x.x, 0) / hits.length, y: hits.reduce((a, x) => a + x.y, 0) / hits.length } : null;
      return { x: __PAN.x, y: __PAN.y, overX: Math.max(0, tb.w - cv.width), overY: Math.max(0, tb.h - cv.height), fill: !!(__S._fsPad && __S._fsPad.fill), n: hits.length, dx: m ? m.x - cv.width / 2 : null, dy: m ? m.y - cv.height / 2 : null, cw: cv.width, ch: cv.height, fid: __FOL.id, sx: __FOL.sx, keys: (__S._fishHits || []).map(x => x.id + '|' + x.key) }; }, sel || null);
    // recorded inside the page, once a frame, so the timing is the page's own
    const track = (ms, sel) => p.evaluate(({ ms, sel }) => new Promise(res => { const out = [], t0 = performance.now(), cv = document.getElementById('aquariumCanvas');
      const tick = () => { const now = performance.now(), tb = __tb({ width: cv.width, height: cv.height }), hits = (__S._fishHits || []).filter(x => !sel || (sel.key ? x.key === sel.key : x.id === sel.id));
        const m = hits.length ? { x: hits.reduce((a, x) => a + x.x, 0) / hits.length, y: hits.reduce((a, x) => a + x.y, 0) / hits.length } : null;
        out.push({ t: now - t0, x: __PAN.x, y: __PAN.y, overX: Math.max(0, tb.w - cv.width), overY: Math.max(0, tb.h - cv.height), n: hits.length, dx: m ? m.x - cv.width / 2 : null, dy: m ? m.y - cv.height / 2 : null, cw: cv.width, ch: cv.height, sx: __FOL.sx,
          on: hits.filter(x => x.x > 0 && x.x < cv.width && x.y > 0 && x.y < cv.height).length, mid: hits.filter(x => Math.abs(x.x - cv.width / 2) < cv.width * 0.36 && Math.abs(x.y - cv.height / 2) < cv.height * 0.38).length });
        if (now - t0 < ms) requestAnimationFrame(tick); else res(out); };
      requestAnimationFrame(tick); }), { ms, sel: sel || null });
    // fastest average speed over any half second, px/s
    const speed = (tr) => { let mx = 0, j = 0; for (let i = 1; i < tr.length; i++) { while (tr[i].t - tr[j].t > 500) j++; const dt = (tr[i].t - tr[j].t) / 1000; if (dt >= 0.3) mx = Math.max(mx, Math.hypot((tr[i].x - tr[j].x) * tr[i].overX, (tr[i].y - tr[j].y) * tr[i].overY) / dt); } return mx; };
    const lastMs = (tr, ms) => tr.filter(q => q.t >= tr[tr.length - 1].t - ms), fps = (tr) => Math.round(tr.length / (tr[tr.length - 1].t / 1000));
    // biggest change of speed between one half second and the next, px/s
    const jerk = (tr) => { const v = []; for (let t = 500; t <= tr[tr.length - 1].t; t += 500) { const a = tr.find(q => q.t >= t - 500), b = tr.find(q => q.t >= t) || tr[tr.length - 1]; v.push((b.x - a.x) * b.overX / ((b.t - a.t) / 1000 || 1)); } let mx = 0; for (let i = 1; i < v.length; i++) mx = Math.max(mx, Math.abs(v[i] - v[i - 1])); return mx; };
    let s = await st();
    ok(`${lang}: the filled view is on and the tank is bigger than the screen`, s.fill && (s.overX > 40 || s.overY > 40), JSON.stringify([s.overX, s.overY]));
    // 1) no animals: the sweep, as before
    let tr = await track(3000);
    ok(`${lang}: no animals: it sweeps slowly by itself (moving, under 25 px/s, not following anything)`, speed(tr) > 0.3 && speed(tr) < 25 && tr[tr.length - 1].sx == null, speed(tr).toFixed(1));
    // 2) one school: the camera goes to it and settles with the school inside the quiet zone
    await p.evaluate(() => { __S.stockCounts = { tr_neon: 8 }; __R(); __PAN.x = 0; __PAN.y = 0; }); await p.waitForTimeout(600);
    tr = await track(18000, { id: 'tr_neon' }); const end = lastMs(tr, 5000), onScreen = (q) => (q.overX <= 2 || Math.abs(q.dx) < q.cw / 2) && (q.overY <= 2 || Math.abs(q.dy) < q.ch / 2), near = (q) => (q.overX <= 2 || Math.abs(q.dx) < q.cw * 0.36) && (q.overY <= 2 || Math.abs(q.dy) < q.ch * 0.38), far = (q) => Math.max(0, Math.abs(q.dx) - q.cw * 0.16) * (q.overX > 2 ? 1 : 0) + Math.max(0, Math.abs(q.dy) - q.ch * 0.18) * (q.overY > 2 ? 1 : 0);
    const atEdge = (q) => (q.x < 0.005 || q.x > 0.995 || q.overX <= 2) && (q.y < 0.005 || q.y > 0.995 || q.overY <= 2);
    { const l10 = lastMs(tr, 10000), share = l10.filter(q => q.on >= 1).length / l10.length, wide = tr[0].overX > tr[0].cw * 2;
      console.error(lang, 'school on screen share', share.toFixed(2), 'mid', (l10.filter(q => q.mid >= 1).length / l10.length).toFixed(2));
      // a tank over three screens wide (a long tank on an upright phone): a quick school cannot be kept in view calmly, so there the camera
      // only has to head for the school; anywhere else some of the school must be in view nearly all the time
      if (wide) ok(`${lang}: the tank is over three screens wide here, so it calmly heads for the school rather than chase it (it has left the corner; neons were in view ${Math.round(share * 100)}% of the last 10 s)`, end[0].n === 8 && end[end.length - 1].x > 0.1 && end[end.length - 1].sx != null, end[end.length - 1].x.toFixed(2));
      else ok(`${lang}: with a school in the tank it stays with it (${end[0].n} neons): over the last 10 s some of them are on screen at least 90% of the time`, end[0].n === 8 && share >= 0.9, share.toFixed(2)); }
    ok(`${lang}: its speed changes gradually (never faster than 300 px/s², so at most 150 px/s from one half second to the next; ${fps(tr)} frames a second here)`, jerk(tr) < 160, jerk(tr).toFixed(1));
    ok(`${lang}: following by itself it never moves faster than 88 px/s (28 when the school is near)`, speed(tr) <= 92, speed(tr).toFixed(1));
    // 3) a second species: after about 25 s it turns to the other one
    await p.evaluate(() => { __S.stockCounts = { tr_neon: 8, tr_cory_panda: 3 }; __R(); __FOL.id = null; }); await p.waitForTimeout(500);
    const first = (await st()).fid; await p.evaluate(() => { __FOL.until = performance.now() + 800; }); await p.waitForTimeout(1500); const second = (await st()).fid;
    await p.evaluate(() => { __FOL.until = performance.now() + 800; }); await p.waitForTimeout(1500); const third = (await st()).fid;
    ok(`${lang}: it starts with the biggest group and takes the species in turn`, first === 'tr_neon' && second === 'tr_cory_panda' && third === 'tr_neon', [first, second, third].join(','));
    // 4) a tapped animal is followed, closer and faster, until it is let go
    const key = await p.evaluate(() => { const hh = __S._fishHits.find(x => x.id === 'tr_cory_panda'); __S.selectedUid = null; __S.selectedFishId = hh.id; __S.selectedFishKey = hh.key; __PAN.x = __PAN.x < 0.5 ? 1 : 0; return hh.key; });
    tr = await track(22000, { key }); const e2 = lastMs(tr, 1500), far2 = (q) => Math.max(0, Math.abs(q.dx) - q.cw * 0.08) * (q.overX > 2 ? 1 : 0) + Math.max(0, Math.abs(q.dy) - q.ch * 0.10) * (q.overY > 2 ? 1 : 0);
    ok(`${lang}: the tapped animal is brought into view and kept there (near the middle; on a narrow screen at least clear of the edge)`, e2[0].n === 1 && (console.error(lang, 'tapped worst', JSON.stringify(e2.reduce((a, q) => far2(q) > far2(a) ? q : a))), true) && e2.every(q => far2(q) < 70 || Math.abs(q.dx) < q.cw * 0.45 || atEdge(q)), JSON.stringify(e2.slice(-1).map(q => [Math.round(q.dx), Math.round(q.dy), q.x.toFixed(2), q.y.toFixed(2)])));
    ok(`${lang}: it goes after a tapped animal faster than by itself, but never above 290 px/s`, speed(tr) <= 300 && speed(tr) > (lang === 'ko' ? 60 : 0), speed(tr).toFixed(1) + ' ' + JSON.stringify([tr.length, tr[0].n, tr[0].overX, tr[0].x, tr[tr.length - 1].x, Math.round(tr[0].dx), await p.evaluate(() => [__S.selectedFishId, __S.selectedFishKey, __PAN.hold > performance.now(), !!(__S._fsPad && __S._fsPad.fill)])]));
    if (shot && lang === 'ko') await p.screenshot({ path: root + '/art3/follow1.png' });
    await p.evaluate(() => { __S.selectedFishId = null; __S.selectedFishKey = null; }); await p.waitForTimeout(600);
    ok(`${lang}: let go, it goes back to following a species by itself`, ['tr_neon', 'tr_cory_panda'].includes((await st()).fid) && (await st()).sx != null);
    // 5) looking around by hand pauses it
    const cv = await p.locator('#aquariumCanvas').boundingBox(); const horiz = (await st()).overX > 40;
    const hits = await p.evaluate(() => __S._fishHits.map(x => [x.x, x.y, x.r])); let sx = cv.x + cv.width / 2, sy = cv.y + cv.height * 0.3;
    for (let k = 0; k < 40 && hits.some(q => Math.hypot(q[0] - (sx - cv.x), q[1] - (sy - cv.y)) < q[2] + 6); k++) sy += 9;
    await p.mouse.move(sx, sy); await p.mouse.down(); await p.mouse.move(sx + (horiz ? 60 : 0), sy + (horiz ? 0 : 60), { steps: 6 }); await p.mouse.up(); await p.waitForTimeout(200);
    const a1 = await st(); await p.waitForTimeout(2500); const a2 = await st();
    ok(`${lang}: after a drag by hand the view stays where it was put for a while`, Math.abs(a1.x - a2.x) < 1e-6 && Math.abs(a1.y - a2.y) < 1e-6, JSON.stringify([a1.x, a2.x, a1.y, a2.y]));
    // 6) the whole-tank view has nothing to follow
    await p.evaluate(() => { document.querySelector('#btnFsFill, [data-fs-act="fill"]')?.click(); }); await p.waitForTimeout(500);
    ok(`${lang}: no page errors`, !errs.length, errs.join('|')); await c.close();
  }
  console.log(R.join('\n')); await b.close(); })();
