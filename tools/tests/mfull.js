// phone full-screen view (held sideways and upright): whole tank / filled, info open, a sheet open
const { chromium } = require('playwright');
const root = process.argv[2];
const tag = process.argv[3] || 'm';
(async () => {
  const b = await chromium.launch();
  for (const [vn, vp] of [['land', { width: 844, height: 390 }], ['port', { width: 390, height: 844 }]]) {
    const c = await b.newContext({ viewport: vp, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_view', 'natural'); });
    const p = await c.newPage();
    p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto('file://' + root + '/site3/index.html?lang=ko');
    await p.waitForTimeout(800);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); document.getElementById('btnFullTank').click(); });
    await p.waitForTimeout(600);
    await p.evaluate(() => { __apply('intermediate'); __S.lightForceOn = true; __R(); });
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${root}/land/${tag}_${vn}_fit.png` });
    console.log(vn, 'fit', await p.evaluate(() => JSON.stringify({ t: __tb(), pad: __S._fsPad, body: document.body.className })));
    await p.evaluate(() => document.getElementById('btnFsFill').click());
    await p.waitForTimeout(1200);
    await p.screenshot({ path: `${root}/land/${tag}_${vn}_fill.png` });
    console.log(vn, 'fill', await p.evaluate(() => JSON.stringify({ t: __tb(), pad: __S._fsPad })));
    await p.evaluate(() => document.querySelector('[data-fs-act="info"]').click());
    await p.waitForTimeout(500);
    await p.screenshot({ path: `${root}/land/${tag}_${vn}_info.png` });
    const btns = await p.$$('.fs-dock button');
    await btns[1].click({ force: true });
    await p.waitForTimeout(900);
    await p.screenshot({ path: `${root}/land/${tag}_${vn}_sheet.png` });
    await c.close();
  }
  await b.close();
})();
