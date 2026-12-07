const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 820 } });
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1200); await p.click('#btnHomeFind'); await p.click('[data-find-group="chub"]'); await p.waitForTimeout(400);
  await p.evaluate(() => document.querySelector('.find-warn').scrollIntoView({ block: 'start' })); await p.waitForTimeout(500); await p.screenshot({ path: S + '/plants/find.png' }); await b.close(); })();
