// what skipping time really does, by the page's own buttons: clock, cycle, food and water changes of auto care, reload
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const lang = process.argv[2] || 'ko'; const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, locale: { ko: 'ko-KR', en: 'en-US', ja: 'ja-JP' }[lang] }); await attach(ctx);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept()); let pass = 0; const bad = []; const ok = (c, n, x = '') => { if (c) pass++; else bad.push(n + ' ' + x); };
  await p.goto('http://sj.test/' + (lang === 'ko' ? '' : lang + '/')); await p.waitForTimeout(2200);
  const st = () => p.evaluate(() => { const s = window.__SJ.state; return { d: s.simDay, h: s.simHour, nh: s.ammonia, no2: s.nitrite, no3: s.nitrate, m: s.cycleMaturity, a: s.algaeLevel, det: s.detritus, fish: Object.values(s.stockCounts).reduce((x, y) => x + y, 0), auto: s.autoCare, plants: Object.values(s.plantCounts).reduce((x, y) => x + y, 0), txt: document.getElementById('simClock')?.textContent.trim().slice(0, 60) }; });
  const hrs = (x) => (x.d - 1) * 24 + x.h, press = async (id) => { await p.evaluate((id) => document.getElementById(id).click(), id); await p.waitForTimeout(500); }, fin = (x) => Object.values(x).every(v => typeof v !== 'number' || (Number.isFinite(v) && v >= 0));
  await p.evaluate(() => window.__SJ.applySetupPreset('beginner', true)); await p.waitForTimeout(600);
  await p.locator('#btnTimeOpen').click().catch(() => press('btnTimeOpen')); await p.waitForTimeout(400); ok(await p.evaluate(() => !document.getElementById('timeBar').hidden), 'time bar opens');
  let a = await st(); const log = [['start', a]];
  for (const [id, h] of [['btnStep1', 1], ['btnStep6', 6], ['btnStep24', 24], ['btnStep168', 168]]) { await press(id); const c = await st(); ok(Math.abs(hrs(c) - hrs(a) - h) < 0.2, id + ' hours', hrs(c) - hrs(a)); ok(fin(c), id + ' numbers', JSON.stringify(c)); ok(!/NaN|undefined/.test(c.txt), id + ' clock', c.txt); log.push([id, c]); a = c; }
  // left alone for four weeks against cared for
  const care = async (on) => { await p.evaluate(() => window.__SJ.applySetupPreset('beginner', true)); await p.waitForTimeout(500); if ((await st()).auto !== on) await press('btnAutoCare'); ok((await st()).auto === on, 'auto care ' + on); for (let i = 0; i < 4; i++) await press('btnStep168'); const r = await st(); ok(fin(r), 'numbers after 4 weeks'); return r; };
  const off = await care(false), on = await care(true); log.push(['4 weeks alone', off], ['4 weeks cared', on]); ok(on.no3 < off.no3 || on.no3 < 40, 'care keeps nitrate down', on.no3 + ' vs ' + off.no3); ok(on.fish > 0, 'fish still there');
  // a brand-new tank: ammonia first, then nitrite, then nitrate
  await press('btnNewCycle'); let n = await st(); log.push(['new', n]); ok(n.m < 5, 'new cycle starts at 0', n.m); let pkA = [0, 0], pkN = [0, 0];
  for (let i = 1; i <= 42; i++) { await p.evaluate(() => document.getElementById('btnStep24').click()); if (i % 7 === 0) await p.waitForTimeout(250); const s = await st(); if (s.nh > pkA[0]) pkA = [s.nh, i]; if (s.no2 > pkN[0]) pkN = [s.no2, i]; n = s; }
  log.push(['cycled 42d', n]); ok(pkA[1] <= pkN[1], 'ammonia peaks first', pkA + ' / ' + pkN); ok(n.m > 95 && n.nh < 0.1 && n.no2 < 0.1, 'cycle completes', JSON.stringify(n));
  await p.waitForTimeout(2500); await p.reload(); await p.waitForTimeout(2200); const r = await st(); ok(Math.abs(hrs(r) - hrs(n)) < 1, 'day kept after reload', hrs(r) + ' vs ' + hrs(n));
  await press('btnTimeOpen'); await press('btnResetDay'); const z = await st(); ok(z.d === 1, 'back to day 1', z.d);
  for (const [k, v] of log) console.log(k, JSON.stringify(v, (q, w) => typeof w === 'number' ? Math.round(w * 1000) / 1000 : w)); console.log('peaks', pkA, pkN); console.log(lang, 'pass', pass, 'bad', bad, 'errs', errs); await b.close(); })();
