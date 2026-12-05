const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch();
  for (const [name, w, h, site, dpr] of [['pc', 1280, 800, '/sitev/site3', 1], ['ph', 390, 844, '/sitec/site3', 1.5]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); }); const p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto('file://' + root + site + '/index.html?lang=ko'); await p.waitForTimeout(900);
    await p.locator('[data-start="close"]').click(); await p.waitForTimeout(500); await p.screenshot({ path: root + `/art3/quiet_${name}_empty.png` });
    await p.evaluate(() => { __apply('starter'); __S.simHour = 13; __S.setupClockH = 0; __R(); }); await p.waitForTimeout(600);
    console.log(name, await p.evaluate(() => JSON.stringify([document.body.classList.contains('tank-empty'), document.querySelector('.tank-status').getBoundingClientRect().height > 0])));
    await p.locator('#btnOpenLayoutShop').click(); await p.waitForTimeout(500); await p.locator('[data-shop-tab="layout"]').click(); await p.waitForTimeout(900);
    await p.evaluate(() => document.getElementById('catalogList').scrollIntoView({ block: 'start', behavior: 'instant' })); await p.waitForTimeout(400);
    await p.screenshot({ path: root + `/art3/quiet_${name}_list.png` });
    console.log(name, await p.evaluate(() => JSON.stringify({ cards: document.querySelectorAll('#catalogList .catalog-item').length, ok: document.querySelectorAll('#catalogList .compat-badge.ok').length, warn: document.querySelectorAll('#catalogList .compat-badge.warn').length, bad: document.querySelectorAll('#catalogList .compat-badge.bad').length })));
    await c.close(); }
  await b.close(); })();
