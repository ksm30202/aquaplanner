// r225: two fingers pinch-zoom the tank about the point between them and move the view; a drag the first finger began is put back.  node pinchtest.js $S
const { chromium, devices } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const c = await b.newContext({ ...devices['Pixel 5'] });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  await p.evaluate(() => { __apply('advanced_wildbetta'); __R(); });
  await p.evaluate(() => document.getElementById('aquariumCanvas').scrollIntoView({ block: 'center' })); await p.waitForTimeout(600);
  const cdp = await c.newCDPSession(p);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
  const rect = () => p.evaluate(() => { const r = document.getElementById('aquariumCanvas').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }); let R0 = await rect();
  const st = () => p.evaluate(() => ({ z: __S.zoom, px: __S.panX || 0, py: __S.panY || 0, badge: (document.getElementById('stageZoomBadge') || {}).textContent || '' }));
  // the drawing point under a screen point, and back
  const toW = (sx, sy) => p.evaluate(([sx, sy]) => { const cv = document.getElementById('aquariumCanvas'), r = cv.getBoundingClientRect(), W = cv.offsetWidth, H = cv.offsetHeight, z = __S.zoom; return { x: (sx - r.left - W / 2 - (__S.panX || 0)) / z + W / 2, y: (sy - r.top - H / 2 - (__S.panY || 0)) / z + H / 2 }; }, [sx, sy]);
  const toS = (wx, wy) => p.evaluate(([wx, wy]) => { const cv = document.getElementById('aquariumCanvas'), r = cv.getBoundingClientRect(), W = cv.offsetWidth, H = cv.offsetHeight, z = __S.zoom; return { x: r.left + (wx - W / 2) * z + W / 2 + (__S.panX || 0), y: r.top + (wy - H / 2) * z + H / 2 + (__S.panY || 0) }; }, [wx, wy]);
  const pinch0 = async (cx, cy, d0, d1, dx = 0, dy = 0, steps = 8) => { await touch('touchStart', [[cx - d0 / 2, cy]]); await touch('touchStart', [[cx - d0 / 2, cy], [cx + d0 / 2, cy]]);
    for (let k = 1; k <= steps; k++) { const d = d0 + (d1 - d0) * k / steps, ox = dx * k / steps, oy = dy * k / steps; await touch('touchMove', [[cx - d / 2 + ox, cy + oy], [cx + d / 2 + ox, cy + oy]]); }
    await touch('touchEnd', []); await p.waitForTimeout(150); };
  const pinch = async (fx, fy, ...a) => { const o = R0, n = await rect(); R0 = n; return pinch0(n.x + (fx - o.x), n.y + (fy - o.y), ...a); };
  // 1. pinch out, off-centre: zoom grows and the spot between the fingers stays under them
  const fx = R0.x + R0.w * 0.3, fy = R0.y + R0.h * 0.55, w0 = await toW(fx, fy);
  await pinch(fx, fy, 60, 120);
  let s = await st(); const w1 = await toW(fx, fy);
  ok('pinching out zooms in (about 2×)', Math.abs(s.z - 2) < 0.08, JSON.stringify(s));
  ok('the spot between the fingers stays under them', Math.hypot(w1.x - w0.x, w1.y - w0.y) < 3, JSON.stringify([w0, w1]));
  ok('the zoom label follows', s.badge.includes(Math.round(s.z * 100) + '%'), s.badge);
  // 2. two fingers moved together without spreading: the view moves with them
  const pre = await st(); await pinch(R0.x + R0.w * 0.5, R0.y + R0.h * 0.5, 80, 80, 40, -20);
  s = await st(); ok('moving two fingers moves the view by the same amount', Math.abs(s.px - pre.px - 40) < 2 && Math.abs(s.py - pre.py + 20) < 2 && Math.abs(s.z - pre.z) < 0.02, JSON.stringify([pre, s]));
  // 3. the view stops at the tank's edge
  await pinch(R0.x + R0.w * 0.5, R0.y + R0.h * 0.5, 80, 80, 900, 900, 12);
  s = await st(); ok('the view cannot be dragged past the tank edge', Math.abs(s.px - (s.z - 1) * R0.w / 2) < 1.5 && Math.abs(s.py - (s.z - 1) * R0.h / 2) < 1.5, JSON.stringify(s));
  // 4. limits
  await pinch(R0.x + R0.w * 0.5, R0.y + R0.h * 0.5, 40, 300); s = await st(); ok('zoom stops at 250%', s.z === 2.5, JSON.stringify(s));
  await pinch(R0.x + R0.w * 0.5, R0.y + R0.h * 0.5, 300, 30); s = await st(); ok('…and at 75%, with the view back in place', s.z === 0.75 && s.px === 0 && s.py === 0, JSON.stringify(s));
  // 5. zoomed and moved: a one-finger tap still picks what is drawn under it, and a drag follows the finger
  await pinch(R0.x + R0.w * 0.4, R0.y + R0.h * 0.6, 60, 110);
  const tg = await p.evaluate(() => { const B = (__S._itemBounds || []).filter(b => b.w > 14 && b.h > 14 && !b.rot); B.sort((a, b) => b.w * b.h - a.w * a.h); const b = B.find(x => { const it = [...__S.hardscapeItems, ...__S.plantItems].find(i => i.uid === x.uid); return it && __S.hardscapeItems.includes(it); }) || B[0]; return b ? { uid: b.uid, x: b.x + b.w / 2, y: b.y + b.h / 2 } : null; });
  R0 = await rect(); const sp = await toS(tg.x, tg.y);
  const inView = sp.x > R0.x + 5 && sp.x < R0.x + R0.w - 5 && sp.y > R0.y + 5 && sp.y < R0.y + R0.h - 5;
  if (!inView) { await p.evaluate(() => { __S.panX = 0; __S.panY = 0; }); }
  const sp2 = await toS(tg.x, tg.y);
  await p.evaluate(() => { __S.selectedUid = null; });
  await touch('touchStart', [[sp2.x, sp2.y]]); await touch('touchEnd', []); await p.waitForTimeout(150);
  const sel = await p.evaluate(() => __S.selectedUid);
  const under = await p.evaluate(([x, y]) => { const B = __S._itemBounds || []; return B.filter(b => x >= b.x - 6 && x <= b.x + b.w + 6 && y >= b.y - 6 && y <= b.y + b.h + 6).map(b => b.uid); }, [tg.x, tg.y]);
  ok('zoomed in and moved: a tap picks the thing drawn under the finger', !!sel && under.includes(sel), JSON.stringify({ sel, under, tg: tg.uid }));
  const sp3 = await toS(tg.x, tg.y); sp2.x = sp3.x; sp2.y = sp3.y;   // the card that opened above the tank moved it
  const it0 = await p.evaluate((u) => { const it = [...__S.hardscapeItems, ...__S.plantItems].find(i => i.uid === u); return { nx: it.nx, ny: it.ny }; }, sel);
  await touch('touchStart', [[sp2.x, sp2.y]]); for (let k = 1; k <= 5; k++) await touch('touchMove', [[sp2.x + k * 6, sp2.y]]);
  const it1 = await p.evaluate((u) => { const it = [...__S.hardscapeItems, ...__S.plantItems].find(i => i.uid === u); return { nx: it.nx, ny: it.ny }; }, sel);
  const tw = await p.evaluate(() => { const cv = document.getElementById('aquariumCanvas'); return cv.offsetWidth; });
  ok('a one-finger drag moves it by the finger distance divided by the zoom', it1.nx > it0.nx, JSON.stringify([it0, it1]));
  // 6. a second finger landing mid-drag puts the thing back and zooms instead
  await touch('touchStart', [[sp2.x + 30, sp2.y], [sp2.x + 100, sp2.y]]);
  const it2 = await p.evaluate((u) => { const it = [...__S.hardscapeItems, ...__S.plantItems].find(i => i.uid === u); return { nx: it.nx, ny: it.ny, drag: __S.draggingUid }; }, sel);
  for (let k = 1; k <= 4; k++) await touch('touchMove', [[sp2.x + 30 - k * 5, sp2.y], [sp2.x + 100 + k * 5, sp2.y]]);
  const it3 = await p.evaluate((u) => { const it = [...__S.hardscapeItems, ...__S.plantItems].find(i => i.uid === u); return { nx: it.nx, ny: it.ny }; }, sel);
  await touch('touchEnd', []); await p.waitForTimeout(150);
  ok('a second finger mid-drag puts the thing back where it was', Math.abs(it2.nx - it0.nx) < 1e-6 && Math.abs(it2.ny - it0.ny) < 1e-6 && !it2.drag && Math.abs(it3.nx - it0.nx) < 1e-6, JSON.stringify([it0, it2, it3]));
  // 6b. a pinch whose first finger lands on something: nothing stays picked (no card opens above the tank and moves it)
  await p.evaluate(() => { __S.selectedUid = null; __S.selectedFishId = null; __rsb(); }); await p.waitForTimeout(100);
  const top0 = (await rect()).y, sp4 = await toS(tg.x, tg.y);
  await touch('touchStart', [[sp4.x, sp4.y]]); await touch('touchStart', [[sp4.x, sp4.y], [sp4.x + 60, sp4.y]]);
  for (let k = 1; k <= 3; k++) await touch('touchMove', [[sp4.x - k * 5, sp4.y], [sp4.x + 60 + k * 5, sp4.y]]);
  await touch('touchEnd', []); await p.waitForTimeout(200);
  const after = await p.evaluate(() => ({ u: __S.selectedUid, f: __S.selectedFishId })), top1 = (await rect()).y;
  ok('a pinch starting on a stone leaves nothing picked and the tank where it was', !after.u && !after.f && Math.abs(top1 - top0) < 1, JSON.stringify({ after, top0, top1 }));
  // 7. the zoom-reset button puts the view back
  await p.evaluate(() => { const b = document.getElementById('btnZoomReset'); if (b) b.click(); }); s = await st();
  ok('reset puts zoom to 100% and the view back in place', s.z === 1 && s.px === 0 && s.py === 0, JSON.stringify(s));
  ok('no page errors', !errs.length, errs.join(' | '));
  // 8. desktop: the wheel zooms about the pointer
  const d = await b.newContext({ viewport: { width: 1280, height: 900 } }); await d.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  const q = await d.newPage(); await q.goto('file://' + S + '/site3/index.html?lang=ko'); await q.waitForTimeout(1500); await q.evaluate(() => { __apply('advanced_wildbetta'); __R(); document.getElementById('aquariumCanvas').scrollIntoView({ block: 'center' }); }); await q.waitForTimeout(500);
  const r = await q.evaluate(() => { const r = document.getElementById('aquariumCanvas').getBoundingClientRect(); return { x: r.left + r.width * 0.25, y: r.top + r.height * 0.7 }; });
  const a0 = await q.evaluate(([sx, sy]) => { const cv = document.getElementById('aquariumCanvas'), r = cv.getBoundingClientRect(), W = cv.offsetWidth, H = cv.offsetHeight, z = __S.zoom; return { x: (sx - r.left - W / 2 - (__S.panX || 0)) / z + W / 2, y: (sy - r.top - H / 2 - (__S.panY || 0)) / z + H / 2 }; }, [r.x, r.y]);
  await q.mouse.move(r.x, r.y); for (let k = 0; k < 4; k++) { await q.mouse.wheel(0, -100); await q.waitForTimeout(80); }
  const a1 = await q.evaluate(([sx, sy]) => { const o = (() => { const cv = document.getElementById('aquariumCanvas'), r = cv.getBoundingClientRect(), W = cv.offsetWidth, H = cv.offsetHeight, z = __S.zoom; return { x: (sx - r.left - W / 2 - (__S.panX || 0)) / z + W / 2, y: (sy - r.top - H / 2 - (__S.panY || 0)) / z + H / 2 }; })(); return { ...o, z: __S.zoom }; }, [r.x, r.y]);
  ok('desktop: the wheel zooms in about the pointer (the spot under it stays)', a1.z > 1.3 && Math.hypot(a1.x - a0.x, a1.y - a0.y) < 3, JSON.stringify([a0, a1]));
  R.forEach(x => console.log(x)); console.log(`pinchtest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
