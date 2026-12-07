// r186: free swimmers wander in curves and change pace; they turn before the glass.  node curvtest.js $S
const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const p = await b.newPage({ viewport: { width: 1100, height: 800 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  const run = (stock, secs) => p.evaluate(async ([stock, secs]) => { __apply('intermediate', true); __S.tankPresetId = 'tank90'; __S.stockCounts = stock; __S.wavePumpId = 'none'; __R(); await new Promise(r => setTimeout(r, 500));
    const tr = new Map(); const t0 = performance.now(); let last = t0;
    await new Promise(res => { const f = () => { const t = performance.now(); if (t - last >= 100) { last = t; for (const e of __S.entities) { if (!tr.has(e)) tr.set(e, []); tr.get(e).push([e.nx, e.ny]); } } if (t - t0 > secs * 1000) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
    const out = []; for (const [e, q] of tr) { let turn = 0, straight = 0, run = 0, maxRun = 0, hit = 0; const sp = []; let ph = null;
      for (let i = 1; i < q.length; i++) { const dx = (q[i][0] - q[i - 1][0]) * 2.5, dy = q[i][1] - q[i - 1][1]; const v = Math.hypot(dx, dy); sp.push(v); if (v < 1e-5) continue; const h = Math.atan2(dy, dx);
        if (ph != null) { let d = Math.abs(h - ph); if (d > Math.PI) d = 2 * Math.PI - d; turn += d; if (d < 0.02) { run++; maxRun = Math.max(maxRun, run); } else run = 0; if (d > 1.2) hit++; } ph = h; }
      const m = sp.reduce((a, x) => a + x, 0) / sp.length, sd = Math.sqrt(sp.reduce((a, x) => a + (x - m) ** 2, 0) / sp.length);
      out.push({ id: e.sp.id, turn: turn / (q.length / 10), cv: sd / (m || 1), maxRun: maxRun / 10, hit, minx: Math.min(...q.map(z => z[0])), maxx: Math.max(...q.map(z => z[0])), miny: Math.min(...q.map(z => z[1])), maxy: Math.max(...q.map(z => z[1])) }); }
    return out; }, [stock, secs]);
  const avg = (a, k) => a.reduce((s, x) => s + x[k], 0) / a.length;
  const r = await run({ tr_neon: 8, tr_betta: 1, tr_white_cloud: 6, tr_angelfish: 2 }, 40);
  const info = JSON.stringify({ turn: avg(r, 'turn').toFixed(3), cv: avg(r, 'cv').toFixed(2), maxRun: Math.max(...r.map(x => x.maxRun)), hit: avg(r, 'hit').toFixed(1) });
  ok('the heading keeps changing: fish swim in curves, not straight lines', avg(r, 'turn') > 0.3 && Math.max(...r.map(x => x.maxRun)) < 6, info);
  ok('the pace varies: cruising, hanging about, short darts', avg(r, 'cv') > 0.3, info);
  ok('sharp about-turns are rare: they curve away before the glass', avg(r, 'hit') < 6, info);
  ok('everyone stays inside the water', r.every(x => x.minx >= 0.069 && x.maxx <= 0.931 && x.miny >= 0.159 && x.maxy < 0.95), JSON.stringify(r.filter(x => !(x.minx >= 0.069 && x.maxx <= 0.931 && x.miny >= 0.159))).slice(0, 300));
  ok('fish still range over most of the tank', Math.min(...r.map(x => x.minx)) < 0.25 && Math.max(...r.map(x => x.maxx)) > 0.75, info);
  ok('no page errors', errs.length === 0, errs.join('|').slice(0, 300));
  console.log(R.join('\n')); console.log(`curvtest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
