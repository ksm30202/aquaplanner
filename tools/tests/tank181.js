const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 860 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  await p.evaluate(() => { __apply('intermediate', true); __S.tankPresetId = 'tank90'; const key = 'plantItems'; const tpl = __S[key].find(x => /^pl_/.test(x.id)); __S[key] = __S[key].filter(x => !/^pl_/.test(x.id));
    const NEW = ['pl_javafern_narrow','pl_javafern_trident','pl_buce_red','pl_anubias_coffeefolia','pl_weeping_moss','pl_subwassertang','pl_rotala_hra','pl_rotala_macrandra','pl_ludwigia_arcuata','pl_alternanthera_mini','pl_proserpinaca','pl_pogostemon_stellatus','pl_eriocaulon','pl_crypto_balansae','pl_potamogeton','pl_eleocharis_vivipara','pl_azolla','pl_water_hyacinth','pl_mosaic','pl_trapa'];
    let a = 0, f = 0; NEW.forEach((id, k) => { const fl = __PL.find(x => x.id === id).zone === 'fl'; __S[key].push(Object.assign({}, tpl, { uid: 'nw_' + k, id, nx: fl ? 0.15 + 0.22 * f++ : 0.05 + 0.058 * a++, ny: fl ? 0.12 : 0.88, size: 'M' })); }); __R(); });
  await p.waitForTimeout(2500); const q = await p.evaluate(() => { const x = document.getElementById('aquariumCanvas').getBoundingClientRect(); return { x: x.left, y: x.top, w: x.width, h: x.height }; });
  await p.screenshot({ path: S + '/plants/tank181.png', clip: { x: Math.max(0, q.x), y: Math.max(0, q.y), width: Math.min(1280, q.w), height: Math.min(840, q.h) } }); console.log(errs.join('|') || 'no errors'); await b.close(); })();
