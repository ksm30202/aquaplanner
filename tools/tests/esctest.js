// r185: nothing but a basking turtle leaves the water — clingers and crawlers stay under the water line.  node esctest.js $S [secs]
const { chromium } = require('playwright'); const S = process.argv[2]; const secs = Number(process.argv[3]) || 30;
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const p = await b.newPage({ viewport: { width: 420, height: 900 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  const run = (cfg) => p.evaluate(async ([cfg, secs]) => { __apply('intermediate', true); __S.tankPresetId = cfg.tank; __S.waterLevel = cfg.level; __S.plantItems = [];
      __S.hardscapeItems = cfg.hard.map(([id, size, nx], i) => ({ uid: 'h' + i, id, size, nx, ny: 0, flip: false, rot: 0 }));
      __S.stockCounts = cfg.stock; __R(); await new Promise(r => setTimeout(r, 600));
      const surf = 1 - 0.92 * Math.max(0.4, Math.min(1, __S.waterLevel ?? 1)); const worst = {}; const tops = (__S._hardNorm || []).map(h => Number(h.top.toFixed(3)));
      // hurry the animals along: many behaviour decisions in a short time
      const t0 = performance.now(); await new Promise(res => { const f = () => { for (const e of (__S.entities || [])) { if (e.timer > 40) e.timer = 40; const k = e.sp.id; const v = e.ny - surf; if (!(k in worst) || v < worst[k]) worst[k] = v; }
        if (performance.now() - t0 > secs * 1000) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
      return { surf, tops, n: (__S.entities || []).length, worst }; }, [cfg, secs]);
  const stock = { tr_hillstream: 6, tr_otocinclus: 5, tr_white_cloud: 6 };
  const extra = await p.evaluate(() => __SP.filter(s => ['snail', 'shrimp', 'pleco', 'crab', 'crayfish'].includes(s.shape)).slice(0, 8).map(s => s.id));
  extra.forEach(id => stock[id] = 3);
  for (const [name, cfg] of [
    ['tall wood, full tank', { tank: 'tank30', level: 1, hard: [['dw_branch', 'L', 0.3], ['dw_bonsai', 'L', 0.7], ['st_seiryu', 'L', 0.5]], stock }],
    ['tall wood, water lowered to 60%', { tank: 'tank60', level: 0.6, hard: [['dw_branch', 'L', 0.3], ['dw_mangrove', 'L', 0.7], ['st_seiryu', 'L', 0.5]], stock }],
    ['bare tank, water lowered to 45%', { tank: 'tank60', level: 0.45, hard: [], stock }]]) {
    const r = await run(cfg); const bad = Object.entries(r.worst).filter(([k, v]) => v < 0.01);
    ok(`${name}: all ${r.n} animals stay under the water line`, r.n >= 20 && bad.length === 0, JSON.stringify({ surf: r.surf, tops: r.tops, bad: bad.map(([k, v]) => k + ' ' + v.toFixed(3)) })); }
  ok('no page errors', errs.length === 0, errs.join('|').slice(0, 300));
  console.log(R.join('\n')); console.log(`esctest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
