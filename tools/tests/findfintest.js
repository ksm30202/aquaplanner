// r224: orange or red fins are read from a photo on a plain cool background only, and used one way.  node findfintest.js $S
const { chromium } = require('playwright'); const S = process.argv[2]; const fs = require('fs');
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const dir = S + '/photos224'; fs.mkdirSync(dir, { recursive: true });
  const c = await b.newContext({ viewport: { width: 390, height: 820 } });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  // a deep silvery fish (bitterling-like, 2.6 times as long as deep) with a dorsal, an anal fin and a tail; fin colour, body colour and background vary
  const make = async (name, o) => { const url = await p.evaluate((o) => { const cv = document.createElement('canvas'); cv.width = 640; cv.height = 480; const x = cv.getContext('2d');
      x.fillStyle = o.bg; x.fillRect(0, 0, 640, 480);
      if (o.fingers) { x.fillStyle = '#b8907a'; for (let k = 0; k < 6; k++) x.fillRect(10 + k * 110, 0, 70, 480); }
      const L = 360, D = L / 2.6; x.save(); x.translate(320, 240);
      const fin = (pts, col, edge) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(q => x.lineTo(q[0], q[1])); x.closePath(); x.fillStyle = col; x.fill(); if (edge) { x.lineWidth = D * 0.09; x.strokeStyle = edge; x.stroke(); } };
      const fc = o.finCol || '#cfcbbf';
      fin([[-L * 0.08, -D * 0.42], [L * 0.2, -D * 0.38], [L * 0.12, -D * 0.82], [-L * 0.04, -D * 0.8]], fc, o.edge);                 // dorsal
      fin([[-L * 0.02, D * 0.42], [L * 0.24, D * 0.36], [L * 0.16, D * 0.78], [0, D * 0.76]], fc, o.edge);                         // anal
      fin([[L * 0.44, 0], [L * 0.62, -D * 0.42], [L * 0.58, 0], [L * 0.62, D * 0.42]], o.tailCol || fc, o.tailEdge);               // tail
      x.beginPath(); x.ellipse(0, 0, L / 2, D / 2, 0, 0, Math.PI * 2); const g = x.createLinearGradient(0, -D / 2, 0, D / 2); g.addColorStop(0, o.back || '#7d8a90'); g.addColorStop(1, o.belly || '#d8dcdc'); x.fillStyle = g; x.fill();
      x.fillStyle = '#1b1b1b'; x.beginPath(); x.arc(-L * 0.38, -D * 0.06, D * 0.07, 0, Math.PI * 2); x.fill();
      x.restore();
      let sd = 5; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const im = x.getImageData(0, 0, 640, 480); for (let i = 0; i < im.data.length; i += 4) { const n = (rnd() - 0.5) * 12; im.data[i] += n; im.data[i + 1] += n; im.data[i + 2] += n; } x.putImageData(im, 0, 0);
      return cv.toDataURL('image/png'); }, o);
    const f = `${dir}/${name}.png`; fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); return f; };
  const an = (f, box) => p.evaluate(async ([u, box]) => { const im = new Image(); im.src = u; await im.decode(); const a = __fa(im, box || null, false); return { ok: a.ok, fin: a.fin, ratio: a.ratio, seg: !!a.bySeg }; }, ['data:image/png;base64,' + fs.readFileSync(f).toString('base64'), box]);
  const red = { finCol: '#d8cfc0', edge: '#e2582a', tailEdge: '#e2582a' };
  let a = await an(await make('white_red', { bg: '#f2f2ee', ...red }));
  ok('orange-red fin edges on a white tray: read as warm fins', a.ok && a.fin === true, JSON.stringify(a));
  a = await an(await make('blue_red', { bg: '#a9c8de', ...red }));
  ok('…on a light blue tray too', a.ok && a.fin === true, JSON.stringify(a));
  a = await an(await make('white_plain', { bg: '#f2f2ee' }));
  ok('plain pale fins on a white tray: read, and not warm', a.ok && a.fin === false, JSON.stringify(a));
  a = await an(await make('white_gold', { bg: '#f2f2ee', finCol: '#b98a3a', edge: '#9a6f2a', tailEdge: '#9a6f2a' }));
  ok('golden-brown fins (loach, catfish) on a white tray: not warm', a.ok && a.fin === false, JSON.stringify(a));
  a = await an(await make('palm_red', { bg: '#c9a08a', fingers: true, ...red }), { x0: 0.18, y0: 0.18, x1: 0.82, y1: 0.82 });
  ok('the same red-finned fish held on a palm: fin colour not read (skin is warm)', a.fin == null, JSON.stringify(a));
  a = await an(await make('wood_red', { bg: '#b07a48', ...red }));
  ok('…on a wooden board: not read', a.fin == null, JSON.stringify(a));
  a = await an(await make('white_orangebody', { bg: '#f2f2ee', back: '#e0702a', belly: '#f0a050', ...red }));
  ok('an orange body (goldfish-like) on a white tray: fin colour not read', a.fin == null, JSON.stringify(a));
  // in the finder: the reading is listed, ranks the warm-finned species first and goes away with the analysis
  await p.click('#btnHomeFind'); await p.waitForTimeout(300);
  const up = async (f) => { await p.setInputFiles('#findFile', f); await p.waitForFunction(() => !!document.getElementById('findAuto'), null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(250);
    return p.evaluate(() => { const m = document.getElementById('findModal'), au = document.getElementById('findAuto'), cards = [...m.querySelectorAll('.find-card')];
      return { auto: au ? au.textContent : '', ids: cards.map(x => x.dataset.findId), why: cards.map(x => [...x.querySelectorAll('[data-why="fin"]')].map(s => s.className).join()) }; }); };
  let u = await up(`${dir}/white_red.png`);
  ok('the analysis line says the fins are orange or red', /지느러미: 주황·빨강/.test(u.auto), u.auto.slice(0, 200));
  const warm = await p.evaluate(() => __fsc('kr_bitterling', { fin: 'w' }).n === 1 && __fsc('kr_squalidus', { fin: 'w' }).n === 0 && __fsc('kr_south_loach', { fin: 'w' }).n === 0);
  ok('score: a bitterling fits warm fins, a gudgeon and a loach do not', warm);
  const top = u.ids.slice(0, 6), inSet = await p.evaluate((ids) => ids.map(id => __fsc(id, { fin: 'w' }).n), top);
  ok('the first candidates are species that can show orange or red fins', inSet.slice(0, 3).every(n => n === 1), JSON.stringify(top));
  ok('each card shows the fin-colour check', u.why.length > 0 && u.why.every(s => /ok|no/.test(s)), JSON.stringify(u.why.slice(0, 4)));
  u = await up(`${dir}/white_plain.png`);
  ok('a fish with plain fins: no fin-colour check (females and young are plain)', !/지느러미: 주황/.test(u.auto) && u.why.every(s => !s), JSON.stringify(u.why.slice(0, 3)));
  u = await up(`${dir}/white_red.png`); await p.click('[data-find-clear-photo]'); await p.waitForTimeout(200);
  const left = await p.evaluate(() => document.querySelectorAll('#findModal [data-why="fin"]').length);
  ok('"clear analysis" also clears the fin-colour reading', left === 0, String(left));
  ok('no page errors', !errs.length, errs.join(' | '));
  R.forEach(x => console.log(x)); console.log(`findfintest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
