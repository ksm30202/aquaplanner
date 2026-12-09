const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
  await p.goto('file://' + S + '/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  console.log(await p.evaluate(() => { const C = [['tank30c', ['sponge_twin'], { tr_neon: 8, sh_cherry: 5 }], ['tank45', ['sponge_twin'], { tr_guppy: 6, tr_cory_panda: 3 }], ['tank60', ['hob_filter'], { tr_harlequin: 10, tr_cory_panda: 4, tr_honey_gourami: 2 }], ['tank60', ['hob_filter'], { tr_zebra_danio: 8, sh_cherry: 10 }]];
    const ids = (window.__TP || []).map(t => t.id).filter(i => /30/.test(i));
    return JSON.stringify({ ids, r: C.map(([t, f, st]) => { __apply('starter'); __S.tankPresetId = (window.__TP || []).some(x => x.id === t) ? t : ids.find(i => /c/.test(i)) || t; __S.selectedFilterIds = f; __S.stockCounts = st; __S.fishAge = {}; __R(); return __S.tankPresetId + ' ' + __S.computed.stockingPctAdult + '%'; }) }); }));
  await b.close(); })();
