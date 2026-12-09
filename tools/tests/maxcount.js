const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
  await p.goto('file://' + S + '/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => {
    const ids = ['tr_guppy', 'tr_platy', 'tr_zebra_danio', 'tr_neon', 'tr_black_neon', 'tr_harlequin', 'tr_cory_panda', 'tr_honey_gourami', 'tr_betta', 'sh_cherry'];
    const setups = { t30: ['tank30', ['sponge_twin']], t45: ['tank45', ['sponge_twin']], t60: ['tank60', ['hob_filter']] };
    const out = {};
    for (const [k, [tank, filt]] of Object.entries(setups)) {
      __apply('starter'); __S.tankPresetId = tank; __S.selectedFilterIds = filt.slice();
      for (const id of ids) {
        let n = 0, pct = 0;
        for (let c = 1; c <= 300; c++) { __S.stockCounts = { [id]: c }; __S.fishAge = {}; __R(); pct = __S.computed.stockingPctAdult; if (pct > 100) break; n = c; }
        (out[id] = out[id] || {})[k] = n;
      }
    }
    return out; });
  console.log(JSON.stringify(r, null, 0)); await b.close(); })();
