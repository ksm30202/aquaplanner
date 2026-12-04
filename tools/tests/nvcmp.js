// natural live view, before (last release) / after: a planted tank with stones, wood and fish, at midday and in the morning
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch();
  for (const [tag, dir] of [['before', 'siteold'], ['after', 'site3']]) {
    const c = await b.newContext({ viewport: { width: 1200, height: 760 }, deviceScaleFactor: 1 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_view', 'natural'); }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + root + '/' + dir + '/index.html?lang=ko'); await p.waitForTimeout(700);
    for (const [name, pre] of [['mid', 'intermediate'], ['adv', 'advanced']]) {
      await p.evaluate((pre) => { document.querySelector('[data-start="close"]')?.click(); __apply(pre); __S.lightForceOn = true; __R(); if (!document.body.classList.contains('tank-full')) document.getElementById('btnFullTank').click(); }, pre);
      await p.waitForTimeout(900); await p.evaluate(() => document.body.classList.add('fs-quiet')); await p.waitForTimeout(2500); await p.screenshot({ path: `${root}/art3/nv_${name}_${tag}.png` }); }
    console.log(tag, errs.join('|') || 'no errors'); await c.close(); }
  await b.close(); })();
