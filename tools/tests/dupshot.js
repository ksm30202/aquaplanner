const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5 });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); localStorage.setItem('aq_hint_overlap', '1'); }); const p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('file://' + root + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(800);
  await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter'); __S.simHour = 13; __S.setupClockH = 0; __S.stockCounts = {};
    __S.hardscapeItems = []; __S.plantItems = [{ uid: 'a', id: 'pl_crypto', size: 'M', nx: 0.3, ny: 0.88, rot: 15 }]; __S.plantCounts = { pl_crypto: 1 }; __S.selectedUid = 'a'; __R(); }); await p.waitForTimeout(1500);
  await p.screenshot({ path: root + '/art3/dup1.png' });
  for (let i = 0; i < 3; i++) { await p.locator('[data-sel-act="dup"]').click(); await p.waitForTimeout(300); }
  await p.waitForTimeout(1300); await p.screenshot({ path: root + '/art3/dup2.png' });
  console.log(await p.evaluate(() => JSON.stringify([__S.plantItems.map(x => [x.uid, x.nx, x.rot]), __S.plantCounts])));
  await b.close(); })();
