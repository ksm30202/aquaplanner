// r195: stocking advice weighs big animals properly.  node stocktest.js $S
const { chromium } = require('playwright'); const S = process.argv[2]; const ids = require('fs').readFileSync(S + '/presetids.txt', 'utf8').trim().split(/\s+/);
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html'); await p.waitForTimeout(1500);
  const pre = await p.evaluate((ids) => ids.map(id => { __apply(id, true); __R(); const c = __S.computed; return [id, c.stockingPct, c.stockingPctAdult]; }), ids);
  ok('all 24 recommended setups stay within 100% even when every animal is full-grown', pre.length === 24 && pre.every(x => x[2] <= 100 && x[1] > 0), JSON.stringify(pre.filter(x => !(x[2] <= 100))));
  const run = (stock) => p.evaluate((stock) => { __apply('beginner', true); __S.stockCounts = stock; __S.fishAge = {}; __R(); const c = __S.computed; return { pct: c.stockingPct, adult: c.stockingPctAdult, netL: c.netL, cap: c.effectiveCapacity, raw: c.totalBioLoad, stock: c.stockLoad, sim: c.simLoadPct }; }, stock);
  const f = (z) => Math.max(1, Math.min(7.5, Math.pow(z / 8, 1.9)));
  const neon = await run({ tr_neon: 20 });
  ok('small fish count exactly as before (20 neons: advice scale = water-model scale)', Math.abs(neon.stock - neon.raw) < 0.02 && neon.adult === Math.round(20 * 0.9 / neon.cap * 100), JSON.stringify(neon));
  const g2 = await run({ tr_goldfish: 1 }), g4 = await run({ tr_goldfish: 2 });
  ok('goldfish weigh about 4.6 times their old share: one fits this ~50 L tank, two full-grown overstock it', g2.adult <= 100 && g4.adult > 105 && Math.abs(g4.adult - Math.round(2 * 5.5 * f(14) * 1.6 / g4.cap * 100)) <= 1, JSON.stringify([g2, g4]));
  ok('the water-quality model keeps its own scale (same raw load as before)', Math.abs(g4.stock / g4.raw - f(14) * 1.6) < 0.05 && g4.sim < g4.pct, JSON.stringify(g4));
  const osc = await run({ tr_oscar: 1 }), dsc = await run({ tr_discus: 6 });
  ok('one oscar or six discus are far too much for a 50 L tank', osc.adult > 200 && dsc.adult > 200, JSON.stringify([osc.adult, dsc.adult]));
  // the species picker warns before the fish is added
  const warn = await p.evaluate(() => { __apply('beginner', true); __S.stockCounts = { tr_neon: 10 }; __R(); const sp = __SP.find(x => x.id === 'tr_oscar'); const r = __compat(sp); return JSON.stringify(r).slice(0, 600); });
  ok('adding an oscar to a ~50 L community tank is flagged as overstocking', /과밀|Stocking \d+% after|過密/.test(warn), warn.slice(0, 200));
  ok('no page errors', errs.length === 0, errs.join('|').slice(0, 300));
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`stockloadtest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
