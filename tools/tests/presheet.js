// every recommended setup that has driftwood, as drawn now
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 760, height: 900 } });
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_view', 'natural'); }); await p.goto('file://' + root + '/site3/index.html?lang=ko'); await p.waitForTimeout(900);
  const ids = await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); return __PRE.filter(x => (x.hard || []).some(h => h[0].startsWith('dw_'))).map(x => x.id); });
  let i = 0; for (const id of ids) { await p.evaluate(id => { __apply(id); __S.lightForceOn = true; __R(); }, id); await p.waitForTimeout(700); await (await p.$('#aquariumCanvas')).screenshot({ path: `${root}/art2/pre_${i++}.png` }); }
  console.log(ids.join(' ')); await b.close(); })();
