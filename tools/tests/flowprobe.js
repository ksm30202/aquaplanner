const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 860 } });
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  for (const id of ['starter', 'beginner', 'intermediate', 'advanced']) { const r = await p.evaluate(async (id) => { __apply(id, true); __R(); await new Promise(r => setTimeout(r, 1200)); const o = []; for (const ny of [0.15, 0.4, 0.6, 0.8]) o.push(ny + ': ' + [0.1, 0.3, 0.5, 0.7, 0.9].map(nx => { const f = __flow(nx, ny); return (f.vx || 0).toFixed(2) + '/' + (f.s || 0).toFixed(2); }).join(' ')); return [__S.selectedFilterIds.join(','), __S.wavePumpId, (__S._fj || []).map(j => [j.nx.toFixed(2), j.ny.toFixed(2), j.dx, j.S.toFixed(2), j.reach.toFixed(2)].join(' ')).join(' | ')].concat(o); }, id); console.log(id, '\n ' + r.join('\n ')); }
  await b.close(); })();
