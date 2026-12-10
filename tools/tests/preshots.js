const { chromium } = require('playwright'); const [S, site] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1000, height: 700 }, deviceScaleFactor: 1 });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); localStorage.setItem('aq_theme', 'dark'); });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + site + '/index.html?lang=ko'); await p.waitForTimeout(800);
  const ids = await p.evaluate(() => (typeof SETUP_PRESETS !== 'undefined' ? SETUP_PRESETS : []).map(x => x.id));
  const list = ids.length ? ids : ['starter','starter_live','beginner','beginner_betta','beginner_shrimp','intermediate','intermediate_angel','intermediate_guppy','advanced','advanced_apisto','advanced_wildbetta','advanced_monster','n_pond','n_bitterling','n_stream','n_mandarin','b_amazon','b_peat','b_wafrica','b_malawi','b_rapids','t_starter','t_beginner','t_intermediate','t_advanced'];
  for (const id of list) { await p.evaluate(id => { __apply(id); __R(); }, id); await p.waitForTimeout(1500);
    const info = await p.evaluate(() => { const cv = document.getElementById('aquariumCanvas'); cv.scrollIntoView(); return [__S.plantItems.length, __S.hardscapeItems.length, Object.values(__S.stockCounts).reduce((a, b) => a + b, 0)].join('/'); });
    await (await p.$('#aquariumCanvas')).screenshot({ path: `${S}/preshots/${id}.png` }); console.log(id, info); }
  console.log('errs', errs.join(' | ')); await b.close(); })();
