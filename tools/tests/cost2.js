const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch();
  const open = async (dir) => { const p = await b.newPage(); await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); }); await p.goto('file://' + dir + '/index.html?lang=ko'); await p.waitForTimeout(1500); return p; };
  const cost = (p) => p.evaluate(() => { const c = document.createElement('canvas'); c.width = 120; c.height = 70; const x = c.getContext('2d'); const run = () => { const t0 = performance.now(); for (let k = 0; k < 20; k++) for (const sp of __SP) { x.save(); x.translate(60, 35); __dfi(x, sp, 90, 50, k); x.restore(); } return performance.now() - t0; }; run(); return Math.min(run(), run(), run()); });
  const po = await open(S + '/site_old'), pn = await open(S + '/sitec/site3');
  for (let i = 0; i < 3; i++) { const o = await cost(po), n = await cost(pn); console.log('old', o.toFixed(0), 'new', n.toFixed(0), '+' + ((n / o - 1) * 100).toFixed(0) + '%'); }
  await b.close(); })();
