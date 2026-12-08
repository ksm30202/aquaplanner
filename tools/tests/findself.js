const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html'); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const ids = __FG.flatMap(g => g.ids); const out = []; let passAll = 0, n = 0;
    ids.forEach(id => { const sp = __SP.find(x => x.id === id), pf = Object.assign({}, __FP[sp.shape], sp.prof || {}); const real = 1.2 / pf.depth; const s = __fsc(id, { ratio: real }); n++; if (s.n) passAll++; else out.push(id + ':' + real.toFixed(1)); });
    const cnt = ids.map(id => { const sp = __SP.find(x => x.id === id), pf = Object.assign({}, __FP[sp.shape], sp.prof || {}); const real = 1.2 / pf.depth; return ids.filter(o => __fsc(o, { ratio: real }).n).length; });
    return { n, passAll, out, avgCandidates: cnt.reduce((a, c) => a + c, 0) / cnt.length }; });
  console.log(JSON.stringify(r)); await b.close(); })();
