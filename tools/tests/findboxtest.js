// r200: touching the photo puts a frame with corner handles on it; only the frame is measured.  node findboxtest.js $S
const { chromium } = require('playwright'); const S = process.argv[2]; const fs = require('fs');
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const dir = S + '/photos197'; fs.mkdirSync(dir, { recursive: true });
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
  const before = reqs.length;
  const read = () => p.evaluate(() => { const m = document.getElementById('findModal'), a = document.getElementById('findAuto'), cards = [...m.querySelectorAll('.find-card')], bx = document.getElementById('findBox'), im = document.getElementById('findImg'), h = document.getElementById('findCropHint');
      const ir = im ? im.getBoundingClientRect() : null, br = bx ? bx.getBoundingClientRect() : null;
      return { auto: a ? a.textContent : null, fail: a ? a.classList.contains('fail') : null, ratio: a ? +((a.textContent.match(/약 ([\d.]+)배/) || [])[1] || 0) : 0, on: [...m.querySelectorAll('.find-chip.on')].map(x => x.dataset.findQ + '=' + x.dataset.findV),
        ids: cards.map(x => x.dataset.findId.replace('kr_', '')), hint: h ? h.textContent : null, clearBox: !!m.querySelector('[data-find-clear-box]'), handles: bx ? bx.querySelectorAll('i').length : 0, dashed: bx ? getComputedStyle(bx).borderTopStyle : '',
        box: br && ir ? [(br.left - ir.left) / ir.width, (br.top - ir.top) / ir.height, (br.right - ir.left) / ir.width, (br.bottom - ir.top) / ir.height].map(v => +v.toFixed(3)) : null,
        imgW: ir ? Math.round(ir.width) : 0, ta: im ? getComputedStyle(im.parentElement).touchAction : '', sw: document.documentElement.scrollWidth <= innerWidth }; });
  const up = async (f) => { await p.evaluate(() => { const a = document.getElementById('findAuto'); if (a) a.id = 'findAutoOld'; }); await p.setInputFiles('#findFile', f); await p.waitForFunction(() => !!document.getElementById('findAuto'), null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(250); return read(); };
  // one pointer gesture on the photo, in photo fractions (a tap when the two points are the same)
  const gest = async (x0, y0, x1, y1) => { await p.evaluate(() => { document.getElementById('findImg').scrollIntoView({ block: 'center' }); const a = document.getElementById('findAuto'); if (a) a.id = 'findAutoOld'; }); await p.waitForTimeout(120);
    const r = await p.evaluate(() => { const r = document.getElementById('findImg').getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
    await p.mouse.move(r.l + x0 * r.w, r.t + y0 * r.h); await p.mouse.down(); if (x1 !== x0 || y1 !== y0) { await p.mouse.move(r.l + (x0 + x1) / 2 * r.w, r.t + (y0 + y1) / 2 * r.h, { steps: 3 }); await p.mouse.move(r.l + x1 * r.w, r.t + y1 * r.h, { steps: 3 }); } await p.mouse.up();
    await p.waitForFunction(() => !!document.getElementById('findAuto'), null, { timeout: 2500 }).catch(() => {}); await p.waitForTimeout(200); return read(); };
  // fit the frame to [x0,y0,x1,y1]: touch to make it if there is none, then pull the corners
  const fit = async (x0, y0, x1, y1) => { let a = await read(); if (!a.box) a = await gest((x0 + x1) / 2, (y0 + y1) / 2, (x0 + x1) / 2, (y0 + y1) / 2);
    for (let k = 0; k < 2; k++) { a = await read(); if (Math.abs(a.box[0] - x0) > 0.004 || Math.abs(a.box[1] - y0) > 0.004) a = await gest(a.box[0], a.box[1], x0, y0); a = await read(); if (Math.abs(a.box[2] - x1) > 0.004 || Math.abs(a.box[3] - y1) > 0.004) a = await gest(a.box[2], a.box[3], x1, y1); }
    return read(); };
  const fr = (f, pad = 0) => { const D = f.L / f.ratio; return [(f.cx - f.L / 2 - pad) / 640, (f.cy - D / 2 - pad) / 480, (f.cx + f.L / 2 + pad) / 640, (f.cy + D / 2 + pad) / 480]; };
  const near = (a, b, t = 0.02) => a && b.every((v, i) => Math.abs(v - a[i]) < t);
  const G = { loach: ['loach', 'muddy_loach', 'eight_barbel_loach', 'mud_minnow', 'oil_shiner', 'spotline_loach', 'spined_loach', 'south_loach', 'longbody_loach', 'koreocobitis', 'niwaella'] };

  // A: a busy background — unreadable as a whole
  const fa = { cx: 330, cy: 250, L: 300, ratio: 7.5, pat: 'b' };
  let a = await up(await make('clutter', { clutter: true, fish: [fa] }));
  ok('a fish over pebbles and leaves cannot be picked out as a whole; the message suggests touching it, and a hint under the photo says how', a.fail === true && /노란 틀로 직접 지정/.test(a.auto) && /배경이 단순한/.test(a.auto) && /터치하면 노란 틀/.test(a.hint) && !a.clearBox && a.box === null && a.on.length === 0, JSON.stringify([a.auto, a.hint]));
  ok('the photo does not scroll the page under the finger (touch-action none)', a.ta === 'none' && a.imgW > 100, JSON.stringify([a.ta, a.imgW]));
  // touching the photo makes a frame there, with four corner handles
  a = await gest(0.5, 0.52, 0.5, 0.52);
  ok('a touch on the photo puts a dashed frame with four corner handles and a turn handle around that point, wholly inside the photo', a.box && a.handles === 5 && a.dashed === 'dashed' && Math.abs((a.box[0] + a.box[2]) / 2 - 0.5) < 0.02 && Math.abs((a.box[1] + a.box[3]) / 2 - 0.52) < 0.02 && a.box[0] >= 0 && a.box[2] <= 1.001 && a.box[2] - a.box[0] > 0.5 && a.clearBox && /모서리를 끌어/.test(a.hint), JSON.stringify([a.box, a.handles, a.dashed, a.hint]));
  const b1 = a.box;
  // a corner resizes, the opposite corner stays
  a = await gest(b1[2], b1[3], b1[2] - 0.1, b1[3] - 0.03);
  ok('dragging the lower-right corner moves only that corner', a.box && near(a.box, [b1[0], b1[1], b1[2] - 0.1, b1[3] - 0.03], 0.012), JSON.stringify([b1, a.box]));
  // the inside moves the whole frame, keeping its size
  const b2 = a.box; a = await gest((b2[0] + b2[2]) / 2, (b2[1] + b2[3]) / 2, (b2[0] + b2[2]) / 2 + 0.05, (b2[1] + b2[3]) / 2 - 0.1);
  ok('dragging inside the frame moves it without changing its size', a.box && near(a.box, [b2[0] + 0.05, b2[1] - 0.1, b2[2] + 0.05, b2[3] - 0.1], 0.012), JSON.stringify([b2, a.box]));
  // it cannot be dragged out of the photo or turned inside out
  a = await gest((a.box[0] + a.box[2]) / 2, (a.box[1] + a.box[3]) / 2, 0.99, 0.01); const b3 = a.box;
  a = await gest(b3[0], b3[1], b3[2] + 0.2, b3[3] + 0.2);
  ok('the frame stays inside the photo, and a corner dragged past the opposite one stops at a small minimum size', b3[2] <= 1.001 && b3[1] >= -0.001 && a.box[2] - a.box[0] > 0.04 && a.box[3] - a.box[1] > 0.03 && a.box[0] < a.box[2] && a.box[1] < a.box[3], JSON.stringify([b3, a.box]));
  // fitted to the fish
  a = await fit(...fr(fa));
  ok('fitting the frame snout-to-tail gives a reading within 15% of the true proportion', a.auto && a.fail === false && Math.abs(a.ratio - 7.5) < 1.13 && /노란 틀/.test(a.auto) && near(a.box, fr(fa)), JSON.stringify([a.auto, a.box, fr(fa).map(v => +v.toFixed(3))]));
  ok('…loaches lead the candidates and bars are read from inside the frame', a.ids.length === 12 && G.loach.includes(a.ids[0]) && a.on.includes('pat=b'), JSON.stringify([a.ids.slice(0, 4), a.on]));
  a = await fit(...fr(fa, 4));
  ok('a slightly loose frame (4 px of slack on a 40 px deep fish) still gives a long fish (5.5 to 8)', a.fail === false && a.ratio > 5.5 && a.ratio < 8, JSON.stringify(a.auto));
  // a touch that moves nothing changes nothing
  const b0 = a.box; let t = await gest(0.5, 0.52, 0.5, 0.52); const t2 = await gest(0.05, 0.05, 0.05, 0.05);
  ok('a plain touch, inside or outside the frame, leaves the frame as it was', JSON.stringify(t.box) === JSON.stringify(b0) && JSON.stringify(t2.box) === JSON.stringify(b0), JSON.stringify([b0, t.box, t2.box]));
  // removing the frame goes back to reading the whole photo
  await p.evaluate(() => document.querySelector('#findModal [data-find-clear-box]').click()); await p.waitForFunction(() => { const a = document.getElementById('findAuto'); return a && a.classList.contains('fail'); }, null, { timeout: 4000 }).catch(() => {}); a = await read();
  ok('"remove frame" removes it and the whole photo is read again', a.box === null && !a.clearBox && a.fail === true && a.on.length === 0, JSON.stringify([a.auto, a.box]));
  a = await fit(0.3, 0.2, 0.6, 0.6);
  ok('a squarish frame on a busy photo says the frame is not fish-shaped and fills in nothing', a.fail === true && /틀이 물고기 모양/.test(a.auto) && a.on.length === 0 && a.clearBox, JSON.stringify(a.auto));
  // two fish on a plain tray
  const big = { cx: 220, cy: 150, L: 330, ratio: 2.8, pat: 'n', back: '#8d968a', belly: '#c9cfc6' }, small = { cx: 420, cy: 380, L: 260, ratio: 8, pat: 's' };
  a = await up(await make('two', { fish: [big, small] }));
  ok('a new photo starts without a frame; with two fish the whole-photo reading takes the larger, deeper one', a.box === null && a.fail === false && Math.abs(a.ratio - 2.8) < 0.5, JSON.stringify(a.auto));
  a = await gest(big.cx / 640, big.cy / 480, big.cx / 640, big.cy / 480);
  ok('touching the fish that was found starts the frame snugly around that fish', near(a.box, fr(big), 0.035) && a.fail === false && Math.abs(a.ratio - 2.8) < 0.5, JSON.stringify([a.box, fr(big).map(v => +v.toFixed(3)), a.auto]));
  await p.evaluate(() => document.querySelector('#findModal [data-find-clear-box]').click()); await p.waitForTimeout(400);
  a = await gest(small.cx / 640, small.cy / 480, small.cx / 640, small.cy / 480); a = await fit(...fr(small, 6));
  ok('touching the other fish and fitting the frame reads that one: long, with a stripe', a.fail === false && Math.abs(a.ratio - 8) < 1.2 && a.on.includes('pat=s'), JSON.stringify([a.auto, a.on]));
  // a tilted fish inside a roomy frame: the outline is measured, not the frame
  const tl = { cx: 320, cy: 240, L: 360, ratio: 6, pat: 'n', rot: 30 };
  a = await up(await make('tilt', { fish: [tl], bg: '#dfe6e2' })); a = await gest(0.5, 0.5, 0.5, 0.5);
  ok('a tilted fish: the touch puts a turned frame on it and the fish outline is measured (about 6), not the frame', a.fail === false && Math.abs(a.ratio - 6) < 0.9 && !/가로세로 비율로/.test(a.auto), JSON.stringify(a.auto));
  await p.evaluate(() => document.querySelector('#findModal [data-find-q="pat"][data-find-v="d"]').click()); await p.waitForTimeout(150);
  a = await gest(0.5, 0.5, 0.52, 0.51);
  ok('an answer the visitor chose is kept when the frame changes', a.on.includes('pat=d') && a.fail === false, JSON.stringify(a.on));
  // finger: touch pointer events on a corner
  a = await up(await make('clutter', { clutter: true, fish: [fa] })); a = await gest(0.5, 0.52, 0.5, 0.52);
  const bf = a.box; await p.evaluate(() => { document.getElementById('findImg').scrollIntoView({ block: 'center' }); const a = document.getElementById('findAuto'); if (a) a.id = 'findAutoOld'; }); await p.waitForTimeout(150);
  await p.evaluate((bf) => { const w = document.getElementById('findCrop'), r = w.getBoundingClientRect(); const ev = (t, fx, fy) => w.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 5, pointerType: 'touch', isPrimary: true, clientX: r.left + fx * r.width, clientY: r.top + fy * r.height, button: t === 'pointermove' ? -1 : 0 }));
    ev('pointerdown', bf[2] - 0.01, bf[3] - 0.01); ev('pointermove', bf[2] - 0.06, bf[3] - 0.06); ev('pointermove', bf[2] - 0.11, bf[3] - 0.11); ev('pointerup', bf[2] - 0.11, bf[3] - 0.11); }, bf);
  await p.waitForFunction(() => !!document.getElementById('findAuto'), null, { timeout: 4000 }).catch(() => {}); await p.waitForTimeout(250); a = await read();
  ok('a finger on a corner (grabbed a little inside it) resizes the frame too', near(a.box, [bf[0], bf[1], bf[2] - 0.1, bf[3] - 0.1], 0.012), JSON.stringify([bf, a.box]));
  ok('nothing is sent anywhere, the layout holds, no page errors', reqs.length === before && a.sw && errs.length === 0, JSON.stringify([reqs.slice(before), errs]).slice(0, 300));
  a = await up(`${dir}/clutter.png`); await fit(...fr(fa)); await p.evaluate(() => document.getElementById('findBody').scrollTop = 0); await p.waitForTimeout(200); await p.screenshot({ path: S + '/plants/findbox.png' });
  for (const lang of ['en', 'ja']) { const q = await c.newPage(); await q.goto('file://' + S + '/sitec/site3/index.html?lang=' + lang); await q.waitForTimeout(1200); await q.click('#btnHomeFind'); await q.setInputFiles('#findFile', `${dir}/clutter.png`); await q.waitForFunction(() => !!document.getElementById('findAuto'), null, { timeout: 8000 }).catch(() => {}); await q.waitForTimeout(250);
    const t0 = await q.evaluate(() => [document.getElementById('findAuto').textContent, document.getElementById('findCropHint').textContent]);
    const r = await q.evaluate(() => { document.getElementById('findImg').scrollIntoView({ block: 'center' }); document.getElementById('findAuto').id = 'x'; const r = document.getElementById('findImg').getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
    await q.mouse.click(r.l + 0.5 * r.w, r.t + 0.52 * r.h); await q.waitForFunction(() => !!document.getElementById('findAuto'), null, { timeout: 4000 }).catch(() => {}); await q.waitForTimeout(250);
    const t1 = await q.evaluate(() => [document.getElementById('findAuto').textContent, document.getElementById('findCropHint').textContent]);
    ok(`${lang}: hint, failure and frame lines are worded in that language`, { en: /Touch the fish/.test(t0[1]) && /yellow frame/.test(t0[0]) && /yellow frame/.test(t1[0]) && /Remove frame/.test(t1[1]), ja: /タッチ/.test(t0[1]) && /黄色い枠/.test(t0[0]) && /黄色い枠/.test(t1[0]) && /枠を消す/.test(t1[1]) }[lang] && !/undefined|NaN/.test(t0.join() + t1.join()), JSON.stringify([t0, t1]).slice(0, 500)); await q.close(); }
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`findboxtest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
