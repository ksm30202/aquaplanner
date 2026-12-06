// r167: eight style templates — each one lays out floor, hardscape and plants in every tank size without errors, keeps fish and gear, and can be undone
const { chromium } = require('playwright'); const S = process.argv[2]; const shot = process.argv[3] === 'shot';
const IDS = ['iwagumi', 'nature', 'dutch', 'triangle', 'concave', 'bonsai', 'jungle', 'stream', 'pond', 'riffle'];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const lang of ['ko', 'en', 'ja']) { const c = await b.newContext({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: shot ? 1.5 : 1 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); localStorage.setItem('aq_theme', 'dark'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + S + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(1500);
    await p.evaluate(() => { __apply('beginner', true); __S.mainTab = 'layout'; __R(); __rct(); }); await p.waitForTimeout(300);
    await p.evaluate(() => { const f = document.querySelector('.comp-fold'); if (f && !f.open) f.querySelector('summary').click(); }); await p.waitForTimeout(200);
    const cards = await p.evaluate(() => [...document.querySelectorAll('[data-scape-tpl]')].map(x => ({ id: x.dataset.scapeTpl, t: x.querySelector('.choice-title').textContent.trim(), d: x.querySelector('.choice-meta').textContent.trim(), vis: x.offsetParent !== null })));
    ok(`${lang}: the ten templates are offered, each with a name and a description`, cards.length === 10 && IDS.every((id, i) => cards[i] && cards[i].id === id) && cards.every(x => x.t.length > 3 && x.d.length > 30 && !/undefined/.test(x.t + x.d)), JSON.stringify(cards.map(x => x.id)));
    for (const tank of (lang === 'ko' ? ['nano30', 'tank45', 'tank60', 'tank60w', 'tank90', 'tank120'] : ['tank60'])) for (const id of IDS) {
      const r = await p.evaluate(([tank, id]) => { __S.tankPresetId = tank; __S.stockCounts = { tr_neon: 8 }; __R(); window.__lay0 = JSON.stringify([__S.plantItems.map(i => [i.id, i.nx]), __S.hardscapeItems.map(i => [i.id, i.nx]), __S.substrateShape]); const before = { fish: JSON.stringify(__S.stockCounts), filt: JSON.stringify(__S.selectedFilterIds), heat: __S.heaterId };
        const bt = document.querySelector(`[data-scape-tpl="${id}"]`); if (!bt) { __S.mainTab = 'layout'; __rct(); const f = document.querySelector('.comp-fold'); if (f && !f.open) f.querySelector('summary').click(); }
        document.querySelector(`[data-scape-tpl="${id}"]`).click();
        return { hs: __S.hardscapeItems.map(i => [i.id, i.size, +i.nx.toFixed(3)]), pl: __S.plantItems.map(i => [i.id, +i.nx.toFixed(3)]), shape: __S.substrateShape, same: before.fish === JSON.stringify(__S.stockCounts) && before.filt === JSON.stringify(__S.selectedFilterIds) && before.heat === __S.heaterId, sub: __S.substrateId }; }, [tank, id]).catch(e => ({ err: e.message }));
      const t = `${lang} ${tank} ${id}`;
      ok(`${t}: stones, wood and plants are placed inside the tank`, !r.err && r.pl.length >= 2 && (id === 'dutch' || r.hs.length >= 2) && r.hs.concat(r.pl).every(i => { const nx = i[i.length - 1]; return nx >= 0.01 && nx <= 0.99; }), JSON.stringify(r.err || [r.hs.length, r.pl.length]));
      ok(`${t}: fish and gear stay as they were`, r.same && r.sub !== 'bare');
      if (tank === 'tank60' || tank === 'nano30' || tank === 'tank120') { await p.waitForTimeout(shot && tank === 'tank60' && lang === 'ko' ? 2500 : 250);
        const drawn = await p.evaluate(() => { const cv = document.querySelector('canvas'); return cv.width > 100 && cv.height > 100; }); ok(`${t}: the tank is drawn after applying it`, drawn && errs.length === 0, errs.join('|').slice(0, 200));
        if (shot && lang === 'ko') { const q = await p.evaluate(() => { const cv = document.querySelector('#tankCanvas, canvas'); const x = (cv.closest('.stage, .tank-stage, .canvas-wrap') || cv).getBoundingClientRect(); return { x: x.left, y: x.top, w: x.width, h: x.height }; });
          await p.screenshot({ path: `${S}/art3/tpl_${tank}_${id}.png`, clip: { x: Math.max(0, q.x), y: Math.max(0, q.y), width: Math.min(1100, q.w), height: Math.min(880, q.h) } }); } }
      const u = await p.evaluate(() => { document.getElementById('btnUndo').click(); return window.__lay0 === JSON.stringify([__S.plantItems.map(i => [i.id, i.nx]), __S.hardscapeItems.map(i => [i.id, i.nx]), __S.substrateShape]); });
      if (tank === 'tank60') ok(`${t}: undo brings the earlier layout back`, u); }
    ok(`${lang}: no page errors`, errs.length === 0, errs.join('|').slice(0, 300)); await c.close(); }
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`tpltest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
