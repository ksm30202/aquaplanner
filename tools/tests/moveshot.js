const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 860 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  for (const [name, filters] of [['flow', ['eheim_2217']], ['still', []]]) {
    await p.evaluate((filters) => { __apply('intermediate', true); __S.tankPresetId = 'tank90'; __S.selectedFilterIds = filters; __S.filterPositions.eheim_2217 = { intake: 'left_back', outflow: 'left_to_right' }; __S.wavePumpId = 'none'; const tpl = __S.plantItems.find(x => /^pl_/.test(x.id)); __S.plantItems = [];
      ['pl_vallisneria', 'pl_hairgrass', 'pl_rotala', 'pl_anubias', 'pl_sword', 'pl_hornwort', 'pl_crypto', 'pl_eleocharis_vivipara', 'pl_cuba', 'pl_ludwigia', 'pl_crinum', 'pl_javafern'].forEach((id, k) => __S.plantItems.push(Object.assign({}, tpl, { uid: 'm' + k, id, nx: 0.07 + 0.078 * k, ny: 0.88, size: 'M', flip: false, rot: 0, gr: 1 })));
      ['pl_frogbit', 'pl_waterlettuce'].forEach((id, k) => __S.plantItems.push(Object.assign({}, tpl, { uid: 'f' + k, id, nx: 0.3 + 0.3 * k, ny: 0.12, size: 'M', flip: false, rot: 0, gr: 1 }))); __R(); }, filters);
    await p.waitForTimeout(2500); const q = await p.evaluate(() => { const x = document.getElementById('aquariumCanvas').getBoundingClientRect(); return { x: x.left, y: x.top, w: x.width, h: x.height }; });
    await p.screenshot({ path: `${S}/plants/move_${name}.png`, clip: { x: Math.max(0, q.x), y: Math.max(0, q.y) + 80, width: Math.min(1280, q.w), height: Math.min(840, q.h) - 150 } }); }
  console.log(errs.join('|') || 'no errors'); await b.close(); })();
