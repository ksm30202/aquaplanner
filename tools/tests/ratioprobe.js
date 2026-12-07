const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html'); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => __SP.filter(s => /^kr_/.test(s.id)).map(sp => { const c = document.createElement('canvas'); c.width = 300; c.height = 190; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 300, 190); x.save(); x.translate(150, 95); __dfi(x, sp, 250, 150, 0); x.restore(); const a = __fa(c); return sp.id.replace('kr_', '') + ':' + (a.ok ? a.ratio.toFixed(1) + (a.pat || '-') : 'X'); }));
  console.log(r.join(' ')); await b.close(); })();
