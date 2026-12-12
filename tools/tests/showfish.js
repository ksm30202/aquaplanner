// draw a list of species side by side (3 per row) for a visual check
const { chromium } = require('playwright'); const S = process.argv[2], out = process.argv[3], ids = process.argv[4].split(',');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1000, height: 400 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1200);
  const r = await p.evaluate(ids => ids.map(id => { const sp = SPECIES.find(s => s.id === id); const c = document.createElement('canvas'); c.width = 400; c.height = 220; const x = c.getContext('2d'); x.fillStyle = '#1b4f78'; x.fillRect(0, 0, 400, 220); x.save(); x.translate(200, 110); window.__dfi(x, sp, 320, 180, 0); x.restore(); return { ko: sp.name.ko, url: c.toDataURL() }; }), ids);
  await p.setContent('<body style="margin:0;background:#0b2033;font:14px sans-serif;color:#fff;display:flex;flex-wrap:wrap;width:1200px">' + r.map(a => `<div style="width:400px"><div>${a.ko}</div><img src="${a.url}" width="400"></div>`).join('') + '</body>');
  await p.screenshot({ path: out, fullPage: true }); console.log('errors', errs.length, errs.slice(0, 3)); await b.close(); })();
