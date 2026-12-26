process.env.SJ_HOME = 'simple';
// a long stretch of simulated time: with weekly care and with none. node r519y.js <preset> <weeks> <care 0|1>
const [, , PR = 'beginner', WEEKS = 52, CARE = 1] = process.argv;
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 115000).unref();
  const c = await b.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' }); await attach(c);
  const p = await c.newPage(); let bad = 0; p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 200)); });
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  await p.evaluate((PR) => { __SJ.applySetupPreset(PR, true); __SJ.ownTank?.(); document.querySelector('[data-view="sim"]')?.click(); __SJ.openCarePanel('timeBar'); }, PR); await p.waitForTimeout(500);
  const snap = () => p.evaluate(() => { const S = __SJ, s = S.state, c = s.computed; const num = {}; for (const k of ['ammonia', 'nitrite', 'nitrate', 'algaeLevel', 'detritus', 'cycleMaturity', 'simDay', 'simHour', 'filterClog']) num[k] = typeof s[k] === 'number' ? Math.round(s[k] * 100) / 100 : s[k]; const nonfin = [...Object.entries(s), ...Object.entries(c)].filter(([, v]) => typeof v === 'number' && !Number.isFinite(v)).map(([k]) => k); const stock = Object.entries(s.stockCounts).filter(([, n]) => n > 0); const txt = (document.getElementById('simpleCard')?.innerText || '') + (document.getElementById('careCard')?.innerText || '') + (document.getElementById('diagList')?.innerText || ''); return { num, nonfin, kinds: stock.length, animals: stock.reduce((a, [, n]) => a + n, 0), oddCount: stock.filter(([, n]) => !Number.isInteger(n)).map(([k, n]) => k + '=' + n).join(','), plants: s.plantItems.length, pct: c.stockingPct, ph: c.ph, temp: c.temp, sick: Object.keys(s.fishSick || {}).length, age: Object.keys(s.fishAge || {}).length, born: Object.keys(s.fishBorn || {}).length, hist: (s.chemHistory || []).length, ev: (s.events || s.eventLog || []).length, junk: (txt.match(/NaN|undefined|Infinity|\[object/g) || []).join(','), saveLen: JSON.stringify(s).length }; });
  const s0 = await snap(); console.log('start', JSON.stringify(s0).slice(0, 420));
  const t0 = Date.now(); let slow = 0, last = s0;
  for (let w = 1; w <= +WEEKS; w++) {
    const t = Date.now();
    await p.evaluate((care) => { if (care) { for (const id of ['btnWaterChange', 'btnFeed', 'btnScrapeAlgae']) document.getElementById(id)?.click(); if (__SJ.state.simDay % 28 < 7) for (const id of ['btnFilterClean', 'btnTrim']) document.getElementById(id)?.click(); if (Object.keys(__SJ.state.fishSick || {}).length) document.getElementById('btnTreat')?.click(); } document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')); __SJ.openCarePanel('timeBar'); document.getElementById('btnStep168').click(); }, +CARE);
    await p.waitForFunction((d) => __SJ.state.simDay >= d, last.num.simDay + 7, { timeout: 20000 }).catch(() => {});
    const dt = Date.now() - t; if (dt > 4000) slow++;
    const s = await snap();
    if (s.num.simDay < last.num.simDay + 7) { bad++; console.log(`BAD week ${w}: time did not advance a week (day ${last.num.simDay} → ${s.num.simDay}, ${dt}ms)`); break; }
    const m = [];
    if (s.nonfin.length) m.push('non-finite: ' + s.nonfin.join(','));
    if (s.junk) m.push('text ' + s.junk);
    if (s.oddCount) m.push('counts ' + s.oddCount);
    for (const k of ['ammonia', 'nitrite', 'nitrate', 'algaeLevel', 'detritus']) if (s.num[k] < 0) m.push(k + ' negative ' + s.num[k]);
    if (s.num.nitrate > 2000 || s.num.ammonia > 200) m.push('runaway chemistry ' + JSON.stringify(s.num));
    if (s.animals > 2000) m.push('animals ' + s.animals);
    if (s.saveLen > 400000) m.push('state size ' + s.saveLen);
    if (m.length) { bad++; console.log(`BAD week ${w}:`, m.join(' ; ').slice(0, 400)); if (bad > 4) break; }
    if (w === 4 || w === 13 || w === 26 || w === +WEEKS) console.log(`week ${w} (${dt}ms):`, JSON.stringify({ ...s.num, animals: s.animals, kinds: s.kinds, plants: s.plants, pct: s.pct, ph: s.ph, sick: s.sick, hist: s.hist, ev: s.ev, age: s.age, born: s.born, size: s.saveLen }).slice(0, 430));
    last = s;
  }
  const saved = await p.evaluate(async () => { await new Promise(r => setTimeout(r, 4500)); const raw = localStorage.getItem('aquarium_sim_save_v2') || ''; return raw.length; });
  console.log('save size after', saved, 'bytes; slow weeks', slow, '; total', Math.round((Date.now() - t0) / 1000), 's');
  await p.reload(); await p.waitForTimeout(1500);
  const back = await snap(); if (back.num.simDay !== last.num.simDay || back.animals !== last.animals) { bad++; console.log('BAD after reload', JSON.stringify(back.num), back.animals, 'vs', last.num.simDay, last.animals); }
  await p.screenshot({ path: `../t451/y_${PR}_${CARE}.png` });
  console.log('r519y', PR, WEEKS, CARE, bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
