// close-up of large fish mid-swing and mid-turn, to check the body still bends smoothly
const { chromium } = require('playwright');
const [root, site, tag] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1400, height: 800 }, deviceScaleFactor: 2 });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_fsfill', '0'); });
  const p = await c.newPage();
  await p.goto('file://' + site + '/index.html?lang=ko');
  await p.waitForTimeout(700);
  await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('intermediate_angel'); __S.lightForceOn = true; __R(); document.getElementById('btnFullTank').click(); });
  await p.waitForTimeout(1200);
  await p.evaluate(() => { __S.entities.forEach((e, i) => { e.nx = 0.15 + (i % 6) * 0.14; e.ny = 0.25 + Math.floor(i / 6) * 0.22; e.speed = 0; e.angle = 0; e.phase = i * 0.9; e._sn = 1.2; e._bend = (i % 3 - 1) * 0.8; e.turnRate = 0; }); performance.now = () => 5000; __scene(); });
  await p.screenshot({ path: `${root}/land/swim_${tag}.png`, clip: { x: 100, y: 120, width: 1200, height: 520 } });
  await b.close();
})();
