// PC full-screen view: tank width and the info panel, closed / open / with a sheet
const { chromium } = require('playwright');
const root = process.argv[2];
const tag = process.argv[3] || 'a';
(async () => {
  const b = await chromium.launch();
  for (const [vn, vp] of [['fhd', { width: 1920, height: 1080 }], ['lap', { width: 1366, height: 768 }]]) {
    const c = await b.newContext({ viewport: vp, deviceScaleFactor: 1 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_view', 'natural'); });
    const p = await c.newPage();
    p.on('pageerror', e => console.log('ERR', e.message));
    await p.goto('file://' + root + '/site3/index.html?lang=ko');
    await p.waitForTimeout(800);
    await p.evaluate(() => { document.getElementById('btnFullTank').click(); document.getElementById('btnFsFill').click(); });
    await p.waitForTimeout(600);
    for (const id of ['intermediate', 'starter']) {
      await p.evaluate((id) => { __apply(id); __S.lightForceOn = true; __S._fsInfo = false; __R(); }, id);
      await p.waitForTimeout(1500);
      await p.screenshot({ path: `${root}/land/${tag}_${vn}_${id}.png` });
      const r = await p.evaluate(() => { const t = __tb ? __tb() : null; const cv = document.getElementById('aquariumCanvas'); return JSON.stringify({ t, cw: cv.width, ch: cv.height, pad: __S._fsPad }); });
      console.log(vn, id, r);
    }
    await p.evaluate(() => { __S._fsInfo = true; __R(); document.querySelector('[data-fs-act="info"]').click(); });
    await p.waitForTimeout(300);
    await p.evaluate(() => { if (!document.getElementById('fsInfo').classList.contains('open')) document.querySelector('[data-fs-act="info"]').click(); });
    await p.waitForTimeout(500);
    await p.screenshot({ path: `${root}/land/${tag}_${vn}_info.png` });
    const btns = await p.$$('.fs-dock button');
    if (btns[1]) { await btns[1].click(); await p.waitForTimeout(900); await p.screenshot({ path: `${root}/land/${tag}_${vn}_sheet.png` }); }
    await c.close();
  }
  await b.close();
})();
