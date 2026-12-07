const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 900, height: 700 } });
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1200);
  const ids = await p.evaluate(() => __SP.filter(s => s.id.startsWith('tr_')).map(s => s.id));
  for (const id of ids) { const url = await p.evaluate((id) => { const sp = __SP.find(s => s.id === id); const cv = document.createElement('canvas'); cv.width = 330; cv.height = 220; const c = cv.getContext('2d'); c.fillStyle = '#1d5a86'; c.fillRect(0, 0, 330, 220); c.translate(165, 110); __dfi(c, sp, 280, 190, 0.6); return cv.toDataURL('image/jpeg', 0.9); }, id);
    require('fs').writeFileSync(`${S}/fishref/art/${id}.jpg`, Buffer.from(url.split(',')[1], 'base64')); }
  console.log(ids.length); await b.close(); })();
