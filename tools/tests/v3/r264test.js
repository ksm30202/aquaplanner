const { chromium } = require('playwright'); const S = process.argv[2];
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 430, height: 900 } }); await require('./shim.js')(ctx); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
  await p.goto('http://sj.test/index.html?lang=ko'); await p.waitForTimeout(1600);
  const diag = () => p.evaluate(() => (window.__S.computed.diagnostics || []).map(d => d.level + ':' + d.text));
  const set = (o) => p.evaluate((o) => { window.__apply('intermediate'); Object.assign(window.__S, o); document.getElementById('btnStep1').click(); }, o);
  // cycle stage guide
  await set({ cycleMaturity: 100 }); ok(!(await diag()).some(t => t.includes('🧫')), 'no cycle guide when cycled');
  await set({ cycleMaturity: 10 }); let d = await diag(); ok(d.some(t => t.startsWith('info:🧫') && t.includes('1단계') && t.includes('물고기가 있는 물잡이')), 'stage 1 fish-in');
  await set({ cycleMaturity: 50 }); ok((await diag()).some(t => t.includes('2단계')), 'stage 2');
  await set({ cycleMaturity: 85 }); ok((await diag()).some(t => t.includes('3단계')), 'stage 3');
  await set({ cycleMaturity: 20, stockCounts: {} }); ok((await diag()).some(t => t.includes('물고기 없는 물잡이')), 'fishless advice');
  // fishless dosing button
  ok(await p.evaluate(() => !document.getElementById('btnDoseNH3').hidden), 'dose button shown (no fish, cycling)');
  await p.evaluate(() => { window.__S.ammonia = 0; document.getElementById('btnDoseNH3').click(); });
  ok(await p.evaluate(() => window.__S.ammonia === 2), 'dose sets 2 ppm');
  await set({ cycleMaturity: 20, stockCounts: { tr_neon: 6 } }); ok(await p.evaluate(() => document.getElementById('btnDoseNH3').hidden), 'dose hidden with fish');
  await set({ cycleMaturity: 100, stockCounts: {} }); ok(await p.evaluate(() => document.getElementById('btnDoseNH3').hidden), 'dose hidden when cycled');
  // fishless cycle with auto care
  await p.evaluate(() => { window.__apply('intermediate'); Object.assign(window.__S, { stockCounts: {}, cycleMaturity: 0, ammonia: 0, nitrite: 0, simDay: 1, simHour: 0, autoCare: true }); document.getElementById('btnStep1').click(); });
  for (let i = 0; i < 4; i++) await p.evaluate(() => document.getElementById('btnStep168').click());
  const f = await p.evaluate(() => [window.__S.cycleMaturity, window.__S.ammonia, window.__S.nitrite]); console.log('fishless 4wk', f.join(' '));
  ok(f[0] >= 75, 'fishless cycle progresses with dosing');
  await p.evaluate(() => { Object.assign(window.__S, { autoCare: false, cycleMaturity: 100, ammonia: 2, nitrite: 0 }); document.getElementById('btnStep24').click(); });
  const g = await p.evaluate(() => [window.__S.ammonia, window.__S.nitrite]); console.log('cycled +1d', g.join(' '));
  ok(g[0] < 0.1 && g[1] < 0.1, 'cycled tank clears 2 ppm in a day');
  await p.evaluate(() => { Object.assign(window.__S, { cycleMaturity: 0, ammonia: 0, nitrite: 0, detritus: 0, pellets: [], autoCare: false }); });
  for (let i = 0; i < 2; i++) await p.evaluate(() => document.getElementById('btnStep168').click());
  ok(await p.evaluate(() => window.__S.cycleMaturity < 15), 'no fish, no dosing: barely grows');
  // temperature
  await set({ stockCounts: { kr_dace: 6 }, heaterId: 'none', roomTemp: 21 }); d = await diag();
  ok(d.some(t => t.startsWith('info:☀️ 여름 대비') && t.includes('버들치')), 'summer warning for cold-water native');
  await set({ stockCounts: { kr_dace: 6 }, heaterId: 'chiller_18', roomTemp: 21 }); ok(!(await diag()).some(t => t.includes('여름 대비')), 'no summer warning with chiller');
  await set({ stockCounts: { kr_dace: 6 }, heaterId: 'none', roomTemp: 30 }); d = await diag();
  ok(d.some(t => t.startsWith('bad:버들치') && t.includes('냉각팬')), 'hot room: bad + cooling tip');
  ok(!d.some(t => t.includes('여름 대비')), 'no duplicate summer line when already hot');
  await set({ stockCounts: { kr_dace: 6 }, roomTemp: 21 }); d = await diag(); const hid = await p.evaluate(() => window.__S.heaterId);
  if (await p.evaluate(() => window.__S.computed.temp > 22)) ok(d.some(t => t.includes('버들치') && t.includes('히터')), 'heater tip (' + hid + ')');
  await set({ stockCounts: { tr_neon: 6 }, roomTemp: 21 }); ok(!(await diag()).some(t => t.includes('여름 대비')), 'tropical fish: no summer line');
  // en / ja
  for (const lg of ['en', 'ja']) { await p.goto(`http://sj.test/index.html?lang=${lg}`); await p.waitForTimeout(1500);
    await set({ stockCounts: { kr_dace: 6 }, heaterId: 'none', roomTemp: 21, cycleMaturity: 50 }); d = await diag();
    ok(d.filter(t => t.includes('☀️') || t.includes('🧫')).length === 2 && !d.some(t => /[가-힣]/.test(t)), lg + ' texts'); }
  ok(errs.length === 0, 'no errors ' + errs.slice(0, 2));
  console.log(`r264 pass=${pass} fail=${fail}`); await b.close(); })();
