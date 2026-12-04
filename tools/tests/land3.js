const { chromium } = require('playwright');
const root = process.argv[2];
const tag = process.argv[3] || 'a';
(async () => {
  const b = await chromium.launch();
  for (const [name, vp] of [['land', { width: 844, height: 390 }], ['port', { width: 390, height: 844 }]]) {
    const c = await b.newContext({ viewport: vp, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
    const p = await c.newPage();
    p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto('file://' + root + '/site3/index.html?lang=ko');
    await p.waitForTimeout(2000);
    const diy = await p.$('[data-start="diy"]');
    if (diy) { await diy.click({ force: true }); await p.waitForTimeout(1000); }
    await p.evaluate(() => document.getElementById('btnFullTank').click());
    await p.waitForTimeout(1200);
    await p.screenshot({ path: `${root}/land/${tag}_${name}_full.png` });
    const btns = await p.$$('.fs-dock button');
    console.log(name, 'dock buttons', btns.length);
    for (let i = 0; i < Math.min(btns.length, 6); i++) {
      await btns[i].click({ force: true }).catch(() => {});
      await p.waitForTimeout(700);
      await p.screenshot({ path: `${root}/land/${tag}_${name}_dock${i}.png` });
      console.log(name, i, await p.evaluate(() => JSON.stringify({ pad: __S._fsPad, body: document.body.className })));
      await btns[i].click({ force: true }).catch(() => {});
      await p.waitForTimeout(300);
    }
    await c.close();
  }
  await b.close();
})();
