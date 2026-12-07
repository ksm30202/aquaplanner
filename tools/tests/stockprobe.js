const { chromium } = require('playwright'); const S = process.argv[2]; const ids = require('fs').readFileSync(S + '/presetids.txt', 'utf8').trim().split(/\s+/);
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html'); await p.waitForTimeout(1500);
  const r = await p.evaluate((ids) => ids.map(id => { try { __apply(id, true); __R(); const c = __S.computed; return [id, c.stockingPct, c.stockingPctAdult, Math.round(c.netL), Math.round(c.totalBioLoad / c.effectiveCapacity * 100), JSON.stringify(__S.stockCounts)]; } catch (e) { return [id, 'ERR ' + e.message]; } }), ids);
  for (const x of r) console.log(x.join(' | ')); await b.close(); })();
