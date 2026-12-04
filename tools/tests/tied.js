// which plants end up tied onto wood / stone in each recommended setup: last release vs now
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const res = {};
  for (const dir of ['siteold', 'site3']) { const p = await b.newPage({ viewport: { width: 1000, height: 470 } });
    await p.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1')); await p.goto('file://' + root + '/' + dir + '/index.html?lang=ko'); await p.waitForTimeout(1200);
    res[dir] = await p.evaluate(() => __PRE.map(x => { __apply(x.id); __R(); window.__dbgAttach = []; __scene(); const r = window.__dbgAttach.map(q => q.id).sort().join(','); window.__dbgAttach = null; return [x.id, r, __S.hardscapeItems.filter(h => h.id.startsWith('dw_')).map(h => h.id).join(',')]; }));
    await p.close(); }
  res.siteold.forEach(([id, r, wood], i) => { const n = res.site3[i][1]; console.log((r === n ? 'same ' : 'DIFF ') + id.padEnd(22), '| wood:', wood, '| old:', r, r === n ? '' : '| new: ' + n); });
  await b.close(); })();
