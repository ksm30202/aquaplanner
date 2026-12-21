const { chromium } = require('playwright'); const S = process.argv[2];
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 430, height: 900 } }); await require('./shim.js')(ctx); const p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
  const U = 'http://sj.test/index.html';
  // deep links
  await p.goto(U + '?lang=ko&go=native'); await p.waitForTimeout(1800);
  ok(await p.evaluate(() => document.getElementById('presetModal').classList.contains('open')), 'go=native opens presets');
  ok(await p.evaluate(() => !!document.querySelector('#presetBody .ps-legal') && /멸종위기/.test(document.querySelector('#presetBody .ps-legal').textContent)), 'native group shown');
  ok(await p.evaluate(() => !/[?&]go=/.test(location.search)), 'go param removed');
  await p.goto(U + '?lang=ko&go=find'); await p.waitForTimeout(1800);
  ok(await p.evaluate(() => document.getElementById('findModal').classList.contains('open')), 'go=find opens finder');
  await p.goto(U + '?lang=ko&go=bogus'); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => !document.getElementById('presetModal').classList.contains('open') && !document.getElementById('findModal').classList.contains('open')), 'bad go ignored');
  // cycle
  await p.evaluate(() => { window.__apply('intermediate'); }); await p.waitForTimeout(300);
  ok(await p.evaluate(() => window.__S.cycleMaturity === 100), 'preset starts cycled');
  ok(await p.evaluate(() => /0%에서 시작/.test(document.getElementById('btnNewCycle').textContent)), 'new-cycle label');
  await p.evaluate(() => { document.getElementById('btnNewCycle').click(); Object.assign(window.__S, { simDay: 1, fishSick: {} }); });
  ok(await p.evaluate(() => window.__S.cycleMaturity === 0 && window.__S.ammonia === 0), 'new cycle resets');
  const rows = [];
  for (let d = 1; d <= 35; d++) { await p.evaluate(() => { document.getElementById('btnFeed').click(); document.getElementById('btnStep24').click(); }); rows.push(await p.evaluate(() => [window.__S.cycleMaturity, window.__S.ammonia, window.__S.nitrite])); }
  const pk = (i) => rows.reduce((a, r, d) => r[i] > rows[a][i] ? d : a, 0);
  console.log('peaks NH3 day', pk(1) + 1, rows[pk(1)][1], 'NO2 day', pk(2) + 1, rows[pk(2)][2], 'mat d7', rows[6][0], 'd35', rows[34][0], 'end', rows[34].join(' '));
  ok(rows[6][0] >= 10 && rows[6][0] <= 30, 'about 1/5 cycled after a week');
  ok(rows[13][0] < 60, 'not cycled in 2 weeks');
  ok(rows[34][0] >= 95, 'cycled by 5 weeks');
  ok(pk(1) < pk(2), 'ammonia peaks before nitrite');
  ok(rows[pk(2)][2] >= 0.25, 'nitrite peak is visible');
  ok(rows[34][1] < 0.15 && rows[34][2] < 0.15, 'settled tank near zero');
  ok(await p.evaluate(() => /물잡이 중|0%에서/.test(document.getElementById('btnNewCycle').textContent)), 'label tracks');
  // undo-able back to cycled
  await p.evaluate(() => { window.__S.cycleMaturity = 40; window.__rrd && 0; document.getElementById('btnStep1').click(); });
  ok(await p.evaluate(() => /물잡이 중 · 박테리아 4\d%/.test(document.getElementById('btnNewCycle').textContent)), 'cycling label shows %');
  await p.evaluate(() => document.getElementById('btnNewCycle').click());
  ok(await p.evaluate(() => window.__S.cycleMaturity === 100), 'tap again = cycled');
  // auto care
  await p.evaluate(() => { Object.assign(window.__S, { simDay: 1, simHour: 0, nitrate: 40, _autoWc: 0, pellets: [] }); document.getElementById('btnAutoCare').click(); });
  ok(await p.evaluate(() => window.__S.autoCare === true && /자동 관리 켜짐/.test(document.getElementById('btnAutoCare').textContent)), 'auto care on');
  await p.evaluate(() => document.getElementById('btnStep168').click());
  ok(await p.evaluate(() => window.__S.simDay === 8), '+7 days');
  ok(await p.evaluate(() => window.__S._autoWc === 1), 'one auto water change in a week', await p.evaluate(() => window.__S._autoWc));
  ok(await p.evaluate(() => window.__S.nitrate < 30), 'nitrate lowered', 0);
  await p.evaluate(() => document.getElementById('btnAutoCare').click());
  ok(await p.evaluate(() => window.__S.autoCare === false), 'auto care off');
  await p.evaluate(() => { window.__S._autoWc = 0; document.getElementById('btnStep168').click(); });
  ok(await p.evaluate(() => window.__S._autoWc === 0), 'off = no auto water change');
  // en / ja labels
  for (const [lg, re] of [['en', /Auto care|cycle/], ['ja', /自動管理|立ち上げ/]]) { await p.goto(U + `?lang=${lg}`); await p.waitForTimeout(1500); ok(await p.evaluate((src) => new RegExp(src).test(document.getElementById('btnAutoCare').textContent + document.getElementById('btnNewCycle').textContent), re.source), lg + ' labels'); }
  ok(errs.length === 0, 'no errors ' + errs.slice(0, 2));
  console.log(`r263 pass=${pass} fail=${fail}`); await b.close(); })();
