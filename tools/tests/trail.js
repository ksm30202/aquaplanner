const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 900, height: 700 } });
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  const url = await p.evaluate(async () => { __apply('intermediate', true); __S.tankPresetId = 'tank90'; __S.stockCounts = { tr_neon: 3, tr_betta: 1, tr_white_cloud: 2, tr_angelfish: 1 }; __S.wavePumpId = 'none'; __R(); await new Promise(r => setTimeout(r, 500));
    const cv = document.createElement('canvas'); cv.width = 900; cv.height = 450; const c = cv.getContext('2d'); c.fillStyle = '#0b2540'; c.fillRect(0, 0, 900, 450); const cols = ['#f87171', '#fbbf24', '#34d399', '#60a5fa', '#c084fc', '#f472b6', '#fff']; const t0 = performance.now();
    await new Promise(res => { const f = () => { __S.entities.forEach((e, i) => { c.fillStyle = cols[i % 7]; c.fillRect(e.nx * 900, e.ny * 450, 2, 2); }); if (performance.now() - t0 > 30000) res(); else requestAnimationFrame(f); }; requestAnimationFrame(f); });
    return cv.toDataURL('image/png'); });
  require('fs').writeFileSync(S + '/plants/trail.png', Buffer.from(url.split(',')[1], 'base64')); await b.close(); })();
