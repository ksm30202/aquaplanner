// how the tank size settles around full screen on a sideways phone (cube30h), sampled over time
const { chromium } = require('playwright');
const out = process.argv[2];
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, userAgent: 'Mozilla/5.0 (Linux; Android 14) Chrome/131 Mobile' });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); Element.prototype.requestFullscreen = undefined; });
  const p = await c.newPage();
  await p.goto('file://' + out + '/site3/index.html?lang=ko');
  await p.waitForTimeout(800);
  await p.locator('[data-start="fish"]').click();
  await p.locator('#presetModal button:visible').filter({ hasText: /적용/ }).nth(2).click();
  await p.waitForTimeout(600);
  const m = () => p.evaluate(() => { const t = __tb(), cv = document.getElementById('aquariumCanvas'), r = cv.getBoundingClientRect(); return [Math.round(t.w), Math.round(t.h), t.cw, t.ch, Math.round(r.width), Math.round(r.height), document.body.className, scrollY].join(' '); });
  const watch = async (label) => { for (const t of [0, 100, 200, 400, 800, 1500]) { await p.waitForTimeout(t ? t - (watch.last || 0) : 0); watch.last = t; console.log(label, t, await m()); } watch.last = 0; };
  for (const tid of ['cube45', 'cube30h']) {
    await p.evaluate((tid) => { __S.tankPresetId = tid; __R(); }, tid);
    await watch(tid + ' normal');
    await p.evaluate(() => document.getElementById('btnFullTank').click());
    await watch(tid + ' full');
    await p.evaluate(() => document.getElementById('btnFullExit').click());
    await watch(tid + ' exit');
  }
  await b.close();
})();
