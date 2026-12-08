const { chromium } = require('playwright'); const [S, ...ids] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1000);
  console.log(JSON.stringify(await p.evaluate((ids) => ids.map(id => { const sp = __SP.find(s => s.id === id); return [id, sp.shape, sp.prof]; }), ids)).slice(0, 1500)); await b.close(); })();
