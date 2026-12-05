const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5 });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); }); const p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + root + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(800);
  await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter'); __S.simHour = 13; __S.setupClockH = 0; __R(); }); await p.waitForTimeout(3500);
  await p.screenshot({ path: root + '/art3/stock1.png' });
  await p.locator('[data-hs-toggle]').click(); await p.waitForTimeout(400); await p.screenshot({ path: root + '/art3/stock2.png' });
  await b.close(); })();
