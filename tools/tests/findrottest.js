// r205: slanted fish (frame fitted and turned by itself, round handle), photo first with the choices folded.  node findrottest.js <scratch>
const { chromium } = require('playwright'); const S = process.argv[2]; const fs = require('fs');
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const dir = S + '/photos205'; fs.mkdirSync(dir, { recursive: true });
  const c = await b.newContext({ viewport: { width: 390, height: 820 } });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); const reqs = []; p.on('request', r => { if (!/^file:|^data:|^blob:/.test(r.url())) reqs.push(r.url()); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  const make = async (name, o) => { const url = await p.evaluate((o) => { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 480; const x = cv.getContext('2d');
      x.fillStyle = o.bg || '#e9e4d8'; x.fillRect(0, 0, 640, 480);
      let sd = o.seed || 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      if (o.clutter) { const cols = ['#3d4a2a', '#8a7a5a', '#c9b98a', '#2a2f2a', '#6f8f4a', '#b0a090', '#54463a', '#9fb07a'];
        for (let i = 0; i < 420; i++) { x.fillStyle = cols[(rnd() * cols.length) | 0]; x.beginPath(); x.ellipse(rnd() * 640, rnd() * 480, 8 + rnd() * 30, 6 + rnd() * 18, rnd() * 3, 0, 7); x.fill(); } }
      const im = x.getImageData(0, 0, 640, 480); for (let i = 0; i < im.data.length; i += 4) { const n = (rnd() - 0.5) * 14; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n; } x.putImageData(im, 0, 0);
      for (const f of o.fish || []) { const L = f.L, D = L / f.ratio; x.save(); x.translate(f.cx, f.cy); x.rotate((f.rot || 0) * Math.PI / 180);
        x.beginPath(); x.ellipse(0, 0, L / 2, D / 2, 0, 0, Math.PI * 2); x.clip();
        const g = x.createLinearGradient(0, -D / 2, 0, D / 2); g.addColorStop(0, f.back || '#6b6a4a'); g.addColorStop(1, f.belly || '#a9a98a'); x.fillStyle = g; x.fillRect(-L, -L, 2 * L, 2 * L);
        x.fillStyle = 'rgba(20, 18, 12, 0.85)';
        if (f.pat === 'b') for (let i = -5; i <= 5; i++) x.fillRect(i * L * 0.085 - L * 0.018, -D, L * 0.036, 2 * D);
        if (f.pat === 's') x.fillRect(-L, -D * 0.09, 2 * L, D * 0.18);
        x.restore(); }
      return cv.toDataURL('image/png'); }, o);
    const f = `${dir}/${name}.png`; fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); return f; };
  await p.click('#btnHomeFind'); await p.waitForTimeout(300);
  const st = () => p.evaluate(() => { const m = document.getElementById('findModal'), d = document.getElementById('findMore'), a = document.getElementById('findAuto'), bx = document.getElementById('findBox'), im = document.getElementById('findImg');
    const vis = (e) => !!e && (e.checkVisibility ? e.checkVisibility({ contentVisibilityAuto: true, visibilityProperty: true }) : e.getClientRects().length > 0) && !(e.closest('details:not([open])') && !e.closest('summary')); const ir = im ? im.getBoundingClientRect() : null;
    const tr = bx ? bx.style.transform : '', ang = +((tr.match(/rotate\(([-\d.e]+)rad\)/) || [])[1] || 0);
    return { more: !!d, open: d ? d.open : null, groupsVisible: vis(m.querySelector('.find-group')), qVisible: vis(m.querySelector('.find-chip[data-find-q]')), file: vis(m.querySelector('label.btn')), fileText: (m.querySelector('label.btn') || {}).textContent || '', cards: m.querySelectorAll('.find-card').length,
      auto: a ? a.textContent : null, fail: a ? a.classList.contains('fail') : null, ratio: a ? +((a.textContent.match(/약 ([\d.]+)배/) || [])[1] || 0) : 0, byBox: a ? /가로세로 비율/.test(a.textContent) : null,
      box: bx ? { w: parseFloat(bx.style.width) / 100, h: parseFloat(bx.style.height) / 100, l: parseFloat(bx.style.left) / 100, t: parseFloat(bx.style.top) / 100, deg: ang * 180 / Math.PI, handles: bx.querySelectorAll('i').length, rot: !!bx.querySelector('i.rot') } : null, img: ir ? { x: ir.left, y: ir.top, w: ir.width, h: ir.height } : null }; });
  // ---- photo first: the choices are folded until asked for
  const before = reqs.length;
  let s = await st();
  ok('with no photo the shape and trait choices are folded away and the photo button leads', s.more && s.open === false && !s.groupsVisible && !s.qVisible && s.file && /사진 올려서 찾기/.test(s.fileText) && s.cards === 0, JSON.stringify(s).slice(0, 200));
  await p.click('#findMore > summary'); await p.waitForTimeout(200); s = await st();
  ok('opening "no photo?" shows the shape groups and questions', s.open === true && s.groupsVisible && s.qVisible);
  await p.click('.find-group'); await p.waitForTimeout(300); s = await st();
  ok('choosing a shape keeps the choices open and lists candidates', s.open === true && s.cards > 0, 'cards ' + s.cards);
  const load = async (f) => { await p.setInputFiles('#findFile', f); await p.waitForTimeout(900); await p.evaluate(() => document.getElementById('findCrop')?.scrollIntoView({ block: 'center' })); await p.waitForTimeout(150); return st(); };
  const tap = async (fx, fy) => { const q = await st(); await p.mouse.move(q.img.x + fx * q.img.w, q.img.y + fy * q.img.h); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(700); return st(); };
  const drag = async (x0, y0, x1, y1) => { await p.mouse.move(x0, y0); await p.mouse.down(); await p.mouse.move((x0 + x1) / 2, (y0 + y1) / 2, { steps: 4 }); await p.mouse.move(x1, y1, { steps: 4 }); await p.mouse.up(); await p.waitForTimeout(700); return st(); };
  // ---- a slanted fish on a plain background
  const f1 = await make('slant', { fish: [{ cx: 320, cy: 240, L: 300, ratio: 4, rot: 35, pat: 's' }] });
  s = await load(f1);
  ok('slanted fish, no frame: read along its own axis (about 4)', s.fail === false && Math.abs(s.ratio - 4) < 0.5, 'ratio ' + s.ratio);
  s = await tap(0.5, 0.5);
  ok('touching it puts a frame turned to the fish (about 35 degrees) with a round turn handle', s.box && Math.abs(Math.abs(s.box.deg) - 35) < 5 && s.box.rot && s.box.handles === 5, JSON.stringify(s.box));
  ok('the turned frame is as long and deep as the fish', s.box && Math.abs(s.box.w * 640 - 300) < 30 && Math.abs(s.box.h * 480 - 75) < 16, JSON.stringify(s.box));
  ok('and the reading inside it is still about 4', s.fail === false && Math.abs(s.ratio - 4) < 0.5, 'ratio ' + s.ratio);
  // ---- a level fish keeps a level frame
  const f0 = await make('level', { fish: [{ cx: 320, cy: 240, L: 300, ratio: 4, rot: 0 }] });
  s = await load(f0); s = await tap(0.5, 0.5);
  ok('a level fish gets a level frame', s.box && Math.abs(s.box.deg) < 0.5 && Math.abs(s.box.w * 640 - 300) < 30, JSON.stringify(s.box));
  // ---- two fish: touching the smaller one drops a loose frame that tightens onto it
  const f2 = await make('twofish', { fish: [{ cx: 400, cy: 130, L: 330, ratio: 3.2, rot: 0 }, { cx: 190, cy: 370, L: 170, ratio: 5, rot: -25, back: '#4a5a6a', belly: '#8a9aa8' }] });
  s = await load(f2); const whole = s.ratio;
  s = await tap(190 / 640, 370 / 480);
  ok('touching the smaller fish tightens the frame onto it, turned to match', s.box && Math.abs(s.box.w * 640 - 170) < 26 && Math.abs(Math.abs(s.box.deg) - 25) < 6, JSON.stringify(s.box) + ' whole ' + whole);
  ok('and reads that fish (about 5), not the bigger one', s.fail === false && !s.byBox && Math.abs(s.ratio - 5) < 0.7, 'ratio ' + s.ratio);
  // ---- cluttered background: the frame is fitted by hand, turned with the round handle
  const f3 = await make('clutterslant', { clutter: true, fish: [{ cx: 320, cy: 240, L: 280, ratio: 4, rot: 30 }] });
  s = await load(f3); s = await tap(0.5, 0.5);
  const turnTo = async (deg) => { const q = await st(); if (!q.box) return q; const b = q.box, I = q.img, cx = I.x + (b.l + b.w / 2) * I.w, cy = I.y + (b.t + b.h / 2) * I.h, hw = b.w * I.w / 2, a0 = b.deg * Math.PI / 180, a1 = deg * Math.PI / 180, r = hw + 21;
    return drag(cx + r * Math.cos(a0), cy + r * Math.sin(a0), cx + r * Math.cos(a1), cy + r * Math.sin(a1)); };
  const corner = async (sx, sy, tx, ty) => { const q = await st(); if (!q.box) return q; const b = q.box, I = q.img, cx = I.x + (b.l + b.w / 2) * I.w, cy = I.y + (b.t + b.h / 2) * I.h, hw = b.w * I.w / 2, hh = b.h * I.h / 2, a = b.deg * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
    return drag(cx + sx * hw * c - sy * hh * sn, cy + sx * hw * sn + sy * hh * c, I.x + tx * I.w, I.y + ty * I.h); };
  const auto3 = JSON.stringify(s.box);
  if (s.box && Math.abs(s.box.deg - 30) > 4) s = await turnTo(30);
  ok('the round handle turns the frame (about 30 degrees)', s.box && Math.abs(s.box.deg - 30) < 4, JSON.stringify(s.box) + ' after touch ' + auto3);
  // fish corners in the photo: centre (320,240), half length 140, half depth 35, turned 30 degrees
  const P = (u, v) => { const a = 30 * Math.PI / 180; return [(320 + u * Math.cos(a) - v * Math.sin(a)) / 640, (240 + u * Math.sin(a) + v * Math.cos(a)) / 480]; };
  s = await corner(1, 1, ...P(140, 35)); s = await corner(-1, -1, ...P(-140, -35));
  ok('dragging the corners of the turned frame fits it to the fish', s.box && Math.abs(s.box.w * 640 - 280) < 24 && Math.abs(s.box.h * 480 - 70) < 16 && Math.abs(s.box.deg - 30) < 4, JSON.stringify(s.box));
  ok('the turned, fitted frame reads about 4', s.fail === false && Math.abs(s.ratio - 4) < 0.6, 'ratio ' + s.ratio + ' byBox ' + s.byBox);
  const q0 = await st(); s = await drag(q0.img.x + q0.img.w * 0.5, q0.img.y + q0.img.h * 0.5, q0.img.x + q0.img.w * 0.5 + 20, q0.img.y + q0.img.h * 0.5 + 10);
  ok('dragging inside a turned frame moves it without changing its size or angle', s.box && Math.abs(s.box.w - q0.box.w) < 0.005 && Math.abs(s.box.deg - q0.box.deg) < 0.1 && Math.abs((s.box.l - q0.box.l) * q0.img.w - 20) < 3, JSON.stringify([q0.box, s.box]));
  await p.click('[data-find-clear-box]', { timeout: 2000 }).catch(() => {}); await p.waitForTimeout(500); s = await st();
  ok('"remove frame" clears it', !s.box);
  ok('nothing is sent off the device and no page errors', reqs.length === before && !errs.length, errs.join(' | ') + reqs.slice(before).join(' '));
  console.log(R.join('\n')); console.log(`findrottest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
