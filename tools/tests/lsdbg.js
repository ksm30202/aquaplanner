const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const c = await b.newContext(); await c.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1')); const p = await c.newPage();
  await p.goto('file://' + root + '/site3/index.html?lang=ko'); await p.waitForTimeout(800);
  const r = await p.evaluate(() => { let e = null, v; try { v = __save(); } catch (x) { e = String(x); } return { v, e, keys: Object.keys(localStorage).map(k => k + ':' + localStorage.getItem(k).length) }; });
  console.log(JSON.stringify(r));
  const q = await c.newPage(); await q.goto('file://' + root + '/blank.html'); console.log('blank sees', await q.evaluate(() => Object.keys(localStorage).join(',')));
  const q2 = await c.newPage(); await q2.goto('file://' + root + '/site3/index.html?lang=ko'); await q2.waitForTimeout(500); console.log('same file sees', await q2.evaluate(() => Object.keys(localStorage).join(',')));
  await b.close(); })();
