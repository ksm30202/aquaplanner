const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html'); await p.waitForTimeout(1500);
  const out = await p.evaluate(() => { const res = []; for (const g of __FG) for (const id of g.ids) { const sp = __SP.find(x => x.id === id), c = document.createElement('canvas'); c.width = 300; c.height = 190; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 300, 190);
      x.save(); x.translate(150, 95); __dfi(x, sp, 250, 150, 0); x.restore(); const a = __fa(c); const pr = Object.assign({}, sp.prof || {}); res.push([id, a.ok ? +a.ratio.toFixed(2) : null, sp.shape]); } return res; });
  const by = {}; out.forEach(r => { (by[r[2]] = by[r[2]] || []).push(r[1]); });
  for (const k in by) console.log(k.padEnd(14), by[k].join(' '));
  await b.close(); })();
