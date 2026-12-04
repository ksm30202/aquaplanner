// the preset banner sits above the layout tabs on every layout tab, not in the livestock shop or the guide; the toolbar has no preset button
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + root + '/sitev/site3/index.html?lang=ko'); await p.waitForTimeout(700);
  await p.evaluate(() => document.querySelector('[data-start="close"]')?.click());
  const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  ok('toolbar has no preset button', await p.locator('#btnPreset').count() === 0, await p.locator('.head-tools button').allTextContents());
  await p.locator('#btnOpenLayoutShop').click(); await p.waitForTimeout(400);
  const st = async () => p.evaluate(() => { const b = document.getElementById('btnShopPreset'), t = document.getElementById('shopTabs'); return { vis: !b.hidden && b.offsetHeight > 0, above: b.getBoundingClientRect().bottom <= t.getBoundingClientRect().top + 1, inTab: document.querySelectorAll('#tabContent .ps-banner').length, txt: b.textContent.slice(0, 14) }; });
  for (const tab of await p.locator('#shopTabs [data-shop-tab]').evaluateAll(els => els.map(e => e.dataset.shopTab))) {
    await p.locator(`#shopTabs [data-shop-tab="${tab}"]`).click(); await p.waitForTimeout(250); const s = await st();
    ok('banner above the tabs on layout tab ' + tab, s.vis && s.above && s.inTab === 0, JSON.stringify(s)); }
  await p.screenshot({ path: root + '/art3/banner_after.png' });
  await p.locator('#btnShopPreset').click(); await p.waitForTimeout(300);
  ok('banner opens the preset list', await p.evaluate(() => document.getElementById('presetModal').classList.contains('open')));
  await p.keyboard.press('Escape'); await p.evaluate(() => document.getElementById('presetModal').classList.remove('open'));
  await p.evaluate(() => { document.querySelector('#presetModal .modal-close, #presetModal [data-close]')?.click(); });
  await p.locator('#btnShopBack').click({ force: true }).catch(() => {}); await p.waitForTimeout(300);
  await p.evaluate(() => document.getElementById('btnOpenFishShop').click()); await p.waitForTimeout(300);
  ok('no banner in the livestock shop', !(await st()).vis);
  await p.goto('file://' + root + '/sitev/site3/index.html?lang=en'); await p.waitForTimeout(600);
  await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); document.getElementById('btnOpenLayoutShop').click(); }); await p.waitForTimeout(300);
  ok('banner in English', /Not sure/.test((await st()).txt), (await st()).txt);
  await p.goto('file://' + root + '/sitev/site3/index.html?lang=ko'); await p.waitForTimeout(600);
  await p.evaluate(() => document.querySelector('[data-start="diy"]')?.click()); await p.waitForTimeout(400);
  ok('no banner while the guide runs', !(await st()).vis, JSON.stringify(await p.evaluate(() => __S.guided)));
  await p.evaluate(() => document.querySelector('[data-guide-off]')?.click()); await p.waitForTimeout(300);
  ok('banner back after leaving the guide', (await st()).vis);
  ok('no page errors', !errs.length, errs.join('|'));
  console.log(R.join('\n')); await b.close(); })();
