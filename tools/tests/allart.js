const { chromium } = require('playwright'); const [S, out] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1 });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  const p = await c.newPage(); await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  const ex = await p.evaluate(() => { __apply('advanced_wildbetta'); __S.plantItems = []; const t = __S.hardscapeItems[0]; const ids = ['dw_branch', 'dw_mangrove', 'dw_log', 'dw_bonsai', 'dw_root', 'dw_arch', 'st_seiryu', 'st_ohko', 'st_lava', 'st_unam', 'st_mountain', 'st_river', 'st_white', 'st_slate', 'dc_ruin_arch', 'bio_catappa', 'dc_pleco_cave'];
    __S.hardscapeItems = ids.map((id, i) => ({ ...t, uid: 'hs_t' + i, id, nx: 0.08 + (i % 6) * 0.17, ny: [0.42, 0.68, 0.93][Math.floor(i / 6)], rot: 0 })); __R(); document.getElementById('aquariumCanvas').scrollIntoView({ block: 'center' }); return JSON.stringify(t); });
  await p.waitForTimeout(1500); await p.evaluate(() => __R()); await p.waitForTimeout(800);
  await (await p.$('#aquariumCanvas')).screenshot({ path: out }); console.log(ex); await b.close(); })();
