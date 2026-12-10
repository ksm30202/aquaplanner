// guide image for a decor piece: node gendc.js $S '<ids json>' outdir
const { chromium } = require('playwright'); const fs = require('fs'); const S = process.argv[2], ids = JSON.parse(process.argv[3]), out = process.argv[4];
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1200);
  for (const id of ids) { const url = await p.evaluate((id) => { const c = document.createElement('canvas'); c.width = 480; c.height = 300; const x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, 'rgb(17,57,92)'); g.addColorStop(0.5, 'rgb(11,42,70)'); g.addColorStop(1, 'rgb(5,26,45)'); x.fillStyle = g; x.fillRect(0, 0, 480, 300);
      x.fillStyle = 'rgb(59,43,30)'; x.fillRect(0, 270, 480, 30); const w = 236, h = 236; x.save(); x.translate(240, 270 - 0.45 * h); __dhi(x, id, w, h, id); x.restore(); return c.toDataURL('image/jpeg', 0.86); }, id);
    fs.writeFileSync(out + '/' + id + '.jpg', Buffer.from(url.split(',')[1], 'base64')); }
  await b.close(); })();
