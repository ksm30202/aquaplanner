// r197: the visitor marks the fish on the photo; only that range is measured.  node findboxtest.js $S
const { chromium } = require('playwright'); const S = process.argv[2]; const fs = require('fs');
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const dir = S + '/photos197'; fs.mkdirSync(dir, { recursive: true });
  const c = await b.newContext({ viewport: { width: 390, height: 820 } });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); const reqs = []; p.on('request', r => { if (!/^file:|^data:|^blob:/.test(r.url())) reqs.push(r.url()); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  // made-up photos, 640x480. o.fish = [{cx, cy, L, ratio, rot, pat}], o.clutter = busy background of pebbles and leaves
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
        ids: cards.map(x => x.dataset.findId.replace('kr_', '')), hint: h ? h.textContent : null, clearBox: !!m.querySelector('[data-find-clear-box]'),
        box: br && ir ? [(br.left - ir.left) / ir.width, (br.top - ir.top) / ir.height, (br.right - ir.left) / ir.width, (br.bottom - ir.top) / ir.height].map(v => +v.toFixed(3)) : null,
        imgW: ir ? Math.round(ir.width) : 0, ta: im ? getComputedStyle(im.parentElement).touchAction : '', sw: document.documentElement.scrollWidth <= innerWidth }; });
  const up = async (f) => { await p.evaluate(() => { const a = document.getElementById('findAuto'); if (a) a.id = 'findAutoOld'; }); await p.setInputFiles('#findFile', f); await p.waitForFunction(() => !!document.getElementById('findAuto'), null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(250); return read(); };
  // drag a range given in photo fractions
  const drag = async (x0, y0, x1, y1) => { await p.evaluate(() => { document.getElementById('findBody').scrollTop = 0; document.getElementById('findImg').scrollIntoView({ block: 'center' }); const a = document.getElementById('findAuto'); if (a) a.id = 'findAutoOld'; }); await p.waitForTimeout(150);
    const r = await p.evaluate(() => { const r = document.getElementById('findImg').getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
    await p.mouse.move(r.l + x0 * r.w, r.t + y0 * r.h); await p.mouse.down(); await p.mouse.move(r.l + (x0 + x1) / 2 * r.w, r.t + (y0 + y1) / 2 * r.h, { steps: 4 }); await p.mouse.move(r.l + x1 * r.w, r.t + y1 * r.h, { steps: 4 }); await p.mouse.up();
    await p.waitForFunction(() => !!document.getElementById('findAuto'), null, { timeout: 4000 }).catch(() => {}); await p.waitForTimeout(250); return read(); };
  const fr = (f, pad = 0) => { const D = f.L / f.ratio; return [(f.cx - f.L / 2 - pad) / 640, (f.cy - D / 2 - pad) / 480, (f.cx + f.L / 2 + pad) / 640, (f.cy + D / 2 + pad) / 480]; };
  const G = { loach: ['loach', 'muddy_loach', 'eight_barbel_loach', 'mud_minnow', 'oil_shiner', 'spotline_loach', 'spined_loach', 'south_loach', 'longbody_loach', 'koreocobitis', 'niwaella'] };

  // A: a busy background — unreadable as a whole, readable once the fish is marked
  const fa = { cx: 330, cy: 250, L: 300, ratio: 7.5, pat: 'b' };
  let a = await up(await make('clutter', { clutter: true, fish: [fa] }));
  ok('a fish over pebbles and leaves cannot be picked out as a whole; the message suggests marking it, and a hint under the photo says how', a.fail === true && /범위를 직접 지정/.test(a.auto) && /배경이 단순한/.test(a.auto) && /끌어/.test(a.hint) && !a.clearBox && a.box === null && a.on.length === 0, JSON.stringify([a.auto, a.hint]));
  ok('the photo does not scroll the page under the finger while a range is being dragged (touch-action none)', a.ta === 'none' && a.imgW > 100, JSON.stringify([a.ta, a.imgW]));
  a = await drag(...fr(fa));
  ok('marking the fish snout-to-tail gives a reading within 15% of its true proportion', a.auto && a.fail === false && Math.abs(a.ratio - 7.5) < 1.13 && a.clearBox && /지정한 범위/.test(a.auto), JSON.stringify([a.auto, a.on]));
  ok('…the marked range is drawn where it was dragged, and loaches lead the candidates', a.box && fr(fa).every((v, i) => Math.abs(v - a.box[i]) < 0.02) && a.ids.length === 12 && G.loach.includes(a.ids[0]), JSON.stringify([a.box, fr(fa).map(v => +v.toFixed(3)), a.ids.slice(0, 4)]));
  ok('…and bars are read from inside the range', a.on.includes('pat=b'), JSON.stringify(a.on));
  // a loose range (a fifth larger each way) on the same photo must not be wildly off
  a = await drag(...fr(fa, 4));
  ok('a slightly loose range (4 px of slack on a 40 px deep fish) still gives a long fish (5.5 to 8 times as long as deep)', a.fail === false && a.ratio > 5.5 && a.ratio < 8, JSON.stringify(a.auto));
  // B: a tap or a tiny drag keeps the earlier range
  const b0 = a.box; let t = await drag(0.5, 0.5, 0.51, 0.505);
  ok('a tap on the photo is not a range: the earlier one stays', JSON.stringify(t.box) === JSON.stringify(b0), JSON.stringify([b0, t.box]));
  // C: clearing the range goes back to reading the whole photo
  await p.evaluate(() => document.querySelector('#findModal [data-find-clear-box]').click()); await p.waitForFunction(() => { const a = document.getElementById('findAuto'); return a && a.classList.contains('fail'); }, null, { timeout: 4000 }).catch(() => {}); a = await read();
  ok('"clear range" removes it and the whole photo is read again', a.box === null && !a.clearBox && a.fail === true && a.on.length === 0, JSON.stringify([a.auto, a.box]));
  // D: a range that is not fish-shaped
  a = await drag(0.3, 0.2, 0.6, 0.6);
  ok('a squarish range on a busy photo says the range is not fish-shaped and fills in nothing', a.fail === true && /범위가 물고기 모양/.test(a.auto) && a.on.length === 0 && a.clearBox, JSON.stringify(a.auto));
  // E: two fish on a plain tray — the whole photo reads the big one, the range reads the one marked
  const big = { cx: 220, cy: 150, L: 330, ratio: 2.8, pat: 'n', back: '#8d968a', belly: '#c9cfc6' }, small = { cx: 420, cy: 380, L: 260, ratio: 8, pat: 's' };
  a = await up(await make('two', { fish: [big, small] }));
  ok('a new photo starts without a range; with two fish the whole-photo reading takes the larger, deeper one', a.box === null && a.fail === false && Math.abs(a.ratio - 2.8) < 0.5, JSON.stringify(a.auto));
  a = await drag(...fr(small, 6));
  ok('marking the smaller fish reads that one: long, with a stripe', a.fail === false && Math.abs(a.ratio - 8) < 1.2 && a.on.includes('pat=s'), JSON.stringify([a.auto, a.on]));
  // F: a tilted fish inside a range on a plain tray: the outline is measured, not the range
  const tl = { cx: 320, cy: 240, L: 360, ratio: 6, pat: 'n', rot: 30 };
  a = await up(await make('tilt', { fish: [tl], bg: '#dfe6e2' })); a = await drag(0.2, 0.22, 0.8, 0.78);
  ok('a tilted fish inside a roomy range: the fish outline is measured (about 6), not the range (about 1.4)', a.fail === false && Math.abs(a.ratio - 6) < 0.9 && !/가로세로 비율로/.test(a.auto), JSON.stringify(a.auto));
  // G: the visitor's own pattern answer survives a new range
  await p.evaluate(() => document.querySelector('#findModal [data-find-q="pat"][data-find-v="d"]').click()); await p.waitForTimeout(150);
  a = await drag(0.18, 0.2, 0.82, 0.8);
  ok('an answer the visitor chose is kept when the range changes', a.on.includes('pat=d') && a.fail === false, JSON.stringify(a.on));
  // H: finger drag (touch pointer events)
  await p.evaluate(() => { document.getElementById('findImg').scrollIntoView({ block: 'center' }); const a = document.getElementById('findAuto'); if (a) a.id = 'findAutoOld'; }); await p.waitForTimeout(150);
  await p.evaluate(() => { const w = document.getElementById('findCrop'), r = w.getBoundingClientRect(); const ev = (t, fx, fy) => w.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 5, pointerType: 'touch', isPrimary: true, clientX: r.left + fx * r.width, clientY: r.top + fy * r.height, button: t === 'pointermove' ? -1 : 0 }));
    ev('pointerdown', 0.25, 0.3); ev('pointermove', 0.5, 0.5); ev('pointermove', 0.75, 0.7); ev('pointerup', 0.75, 0.7); });
  await p.waitForFunction(() => !!document.getElementById('findAuto'), null, { timeout: 4000 }).catch(() => {}); await p.waitForTimeout(250); a = await read();
  ok('a finger drag marks a range too', a.box && Math.abs(a.box[0] - 0.25) < 0.02 && Math.abs(a.box[2] - 0.75) < 0.02 && Math.abs(a.box[1] - 0.3) < 0.02 && Math.abs(a.box[3] - 0.7) < 0.02, JSON.stringify(a.box));
  ok('nothing is sent anywhere, the layout holds, no page errors', reqs.length === before && a.sw && errs.length === 0, JSON.stringify([reqs.slice(before), errs]).slice(0, 300));
  a = await up(`${dir}/clutter.png`); await drag(...fr(fa)); await p.evaluate(() => document.getElementById('findBody').scrollTop = 0); await p.waitForTimeout(200); await p.screenshot({ path: S + '/plants/findbox.png' });
  // en / ja wording
  for (const lang of ['en', 'ja']) { const q = await c.newPage(); await q.goto('file://' + S + '/sitec/site3/index.html?lang=' + lang); await q.waitForTimeout(1200); await q.click('#btnHomeFind'); await q.setInputFiles('#findFile', `${dir}/clutter.png`); await q.waitForFunction(() => !!document.getElementById('findAuto'), null, { timeout: 8000 }).catch(() => {}); await q.waitForTimeout(250);
    const t0 = await q.evaluate(() => [document.getElementById('findAuto').textContent, document.getElementById('findCropHint').textContent]);
    const r = await q.evaluate(() => { document.getElementById('findImg').scrollIntoView({ block: 'center' }); document.getElementById('findAuto').id = 'x'; const r = document.getElementById('findImg').getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; });
    const f = fr(fa); await q.mouse.move(r.l + f[0] * r.w, r.t + f[1] * r.h); await q.mouse.down(); await q.mouse.move(r.l + f[2] * r.w, r.t + f[3] * r.h, { steps: 5 }); await q.mouse.up(); await q.waitForFunction(() => !!document.getElementById('findAuto'), null, { timeout: 4000 }).catch(() => {}); await q.waitForTimeout(250);
    const t1 = await q.evaluate(() => [document.getElementById('findAuto').textContent, document.getElementById('findCropHint').textContent]);
    ok(`${lang}: hint, failure and marked-range lines are worded in that language`, { en: /Drag on the photo/.test(t0[1]) && /mark the fish yourself/.test(t0[0]) && /marked range/.test(t1[0]) && /Clear range/.test(t1[1]), ja: /ドラッグ/.test(t0[1]) && /範囲を指定してみて/.test(t0[0]) && /指定した範囲/.test(t1[0]) && /範囲を消す/.test(t1[1]) }[lang] && !/undefined|NaN/.test(t0.join() + t1.join()), JSON.stringify([t0, t1]).slice(0, 400)); await q.close(); }
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`findboxtest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
