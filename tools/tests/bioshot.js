const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); localStorage.setItem('aq_theme', 'dark'); });
  const p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  console.log(JSON.stringify(await p.evaluate(() => { __apply('beginner', true); __R(); return [__S.hardscapeItems[0], Object.keys(__S.stockCounts)]; })));
  const scene = async (name, items, extra) => {
    await p.evaluate(([items, extra]) => { const proto = __S.hardscapeItems[0] || {}; __S.plantItems = []; __S.hardscapeItems = items.map(([id, size, nx], i) => ({ ...proto, uid: 'b' + i, id, size, nx, rot: 0, flip: false })); if (extra) Object.assign(__S, extra); __R(); }, [items, extra || null]);
    await p.waitForTimeout(1800);
    const q = await p.evaluate(() => { const cv = document.querySelector('#aquariumCanvas'); const x = cv.getBoundingClientRect(); return { x: x.left, y: x.top, w: x.width, h: x.height }; });
    await p.screenshot({ path: `${S}/art3/bio_${name}.png`, clip: { x: q.x, y: q.y, width: q.w, height: q.h } }); };
  await scene('all1', [['bio_catappa', 'M', 0.1], ['bio_leaf_litter', 'M', 0.28], ['bio_twigs', 'M', 0.5], ['bio_roots', 'M', 0.72], ['bio_alder_cones', 'M', 0.86], ['bio_seed_pods', 'M', 0.95]], { substrateId: 'river_sand', substrateShape: 'flat' });
  await scene('all2', [['bio_gravel_pile', 'M', 0.14], ['bio_cobble', 'M', 0.36], ['bio_pebbles', 'M', 0.58], ['bio_coconut', 'M', 0.78], ['bio_reed', 'M', 0.93]], { substrateId: 'river_sand', substrateShape: 'flat' });
  await scene('black', [['dw_root', 'L', 0.36], ['bio_roots', 'L', 0.82], ['bio_leaf_litter', 'L', 0.3], ['bio_leaf_litter', 'M', 0.62], ['bio_catappa', 'M', 0.5], ['bio_twigs', 'M', 0.72], ['bio_seed_pods', 'M', 0.14], ['bio_alder_cones', 'S', 0.9], ['bio_coconut', 'M', 0.56]], { substrateId: 'river_sand', substrateShape: 'flat' });
  await scene('stream', [['bio_cobble', 'L', 0.3], ['bio_cobble', 'M', 0.68], ['bio_gravel_pile', 'L', 0.48], ['bio_pebbles', 'M', 0.84], ['bio_pebbles', 'M', 0.12], ['bio_twigs', 'S', 0.6], ['bio_reed', 'L', 0.94]], { substrateId: 'river_sand', substrateShape: 'flat' });
  // catalog list
  await p.evaluate(() => { document.getElementById('btnOpenLayoutShop').click(); __S.mainTab = 'layout'; __S.layoutCat = 'bio'; __rct(); }); await p.waitForTimeout(900);
  const el = await p.$('#tabContent'); await el.screenshot({ path: `${S}/art3/bio_list.png` });
  console.log(JSON.stringify(await p.evaluate(() => ({ ph: __S.computed.ph, n: document.querySelectorAll('#tabContent canvas[data-thumb-id^="bio_"]').length }))));
  await b.close(); })();
