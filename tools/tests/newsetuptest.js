// r235: cherry-shrimp setup (cholla wood) and the 'forest' scape template (red moor, manzanita, petrified wood)
const { chromium, devices } = require('playwright'); const path = require('path');
const S = process.argv[2];
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
(async () => { const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 1280, height: 900 } }); await c.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  for (const lang of ['ko', 'en', 'ja']) {
    await p.goto('file://' + path.join(S, 'site3', 'index.html') + '?lang=' + lang); await p.waitForTimeout(1000);
    // the shrimp setup
    await p.evaluate(() => window.__apply('beginner_shrimp')); await p.waitForTimeout(500);
    const s = await p.evaluate(() => { const S = window.__S, C = S.computed; return { tank: S.tankPresetId, sub: S.substrateId, filt: S.selectedFilterIds, heater: S.heaterId, stock: S.stockCounts, hs: S.hardscapeItems.map(i => i.id), pl: S.plantItems.length, pct: C.stockingPctAdult, ph: C.ph, temp: C.temp, diag: (C.diagnostics || []).filter(d => d.level !== 'info').map(d => d.text || d.msg) }; });
    ok(s.tank === 'tank45' && s.sub === 'akadama' && s.filt.join() === 'sponge_twin' && s.heater === 'none', `${lang} shrimp: 45cm, akadama, sponge filter, no heater ${JSON.stringify([s.tank, s.sub, s.filt, s.heater])}`);
    ok(s.hs.filter(x => x === 'dw_cholla').length === 2 && s.pl >= 5, `${lang} shrimp: two cholla woods and plants`);
    ok(JSON.stringify(s.stock) === '{"sh_cherry":20}', `${lang} shrimp: 20 cherry shrimp only ` + JSON.stringify(s.stock));
    ok(s.pct > 20 && s.pct <= 60, `${lang} shrimp: grown-size stocking leaves room (${s.pct}%)`);
    ok(s.ph >= 6.4 && s.ph <= 7.6 && s.temp >= 18 && s.temp <= 27, `${lang} shrimp: water suits cherry shrimp (pH ${s.ph}, ${s.temp}°C)`);
    ok(s.diag.length === 0, `${lang} shrimp: no warnings ` + JSON.stringify(s.diag));
    // the forest template, in three tank sizes
    for (const t of ['tank30', 'tank45', 'tank60', 'tank90']) {
      const r = await p.evaluate((t) => { window.__apply('beginner'); window.__S.tankPresetId = t; window.__R(); window.__tpl('forest'); window.__R();
        const S = window.__S; return { hs: S.hardscapeItems.map(i => i.id), pl: S.plantItems.length}; }, t);
      await p.waitForTimeout(150);
      ok(r.hs.filter(x => x === 'dw_redmoor').length === 2 && r.hs.includes('dw_manzanita') && r.hs.filter(x => x === 'st_petrified').length === 3 && r.pl >= 6, `${lang} ${t} forest: red moor ×2, manzanita, petrified wood ×3, plants ` + r.hs.join(','));
      const fit = await p.evaluate(() => { const S = window.__S; const T = window.__TP.find(x => x.id === S.tankPresetId);
        return S.hardscapeItems.map(i => { const bd = (S._itemBounds || []).find(x => x.uid === i.uid); return bd ? [i.id, bd.x, bd.y, bd.w, bd.h] : null; }).filter(Boolean); });
      const tb = await p.evaluate(() => { const cv = document.getElementById('aquariumCanvas'); return [cv.offsetWidth, cv.offsetHeight]; });
      ok(fit.length === 6 && fit.every(([id, x, y, w, h]) => x > -2 && x + w < tb[0] + 2), `${lang} ${t} forest: every piece drawn inside the view`);
    }
  }
  // (page errors across all of the above)
  await p.goto('file://' + path.join(S, 'site3', 'index.html') + '?lang=ko'); await p.waitForTimeout(1000);
  ok(errs.length === 0, 'no page errors ' + errs.join(';'));
  // phone: the card in the setups list, applied by its button
  const c2 = await b.newContext({ ...devices['Pixel 5'] }); await c2.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  const q = await c2.newPage(); const e2 = []; q.on('pageerror', e => e2.push(e.message)); await q.goto('file://' + path.join(S, 'sitec', 'site3', 'index.html') + '?lang=ko'); await q.waitForTimeout(1500);
  await q.click('[data-ex="presets"]'); await q.waitForTimeout(600);
  const btn = q.locator('[data-preset-apply="beginner_shrimp"]'); ok(await btn.count() === 1, 'phone: the shrimp setup is in the list');
  const txt = await q.evaluate(() => { const e = document.querySelector('[data-preset-apply="beginner_shrimp"]'); let k = e; for (let i = 0; i < 6 && k && k.getBoundingClientRect().height < 150; i++) k = k.parentElement; return [k.textContent, k.scrollWidth <= k.clientWidth + 1, [...k.querySelectorAll('canvas')].length]; });
  ok(/체리새우/.test(txt[0]) && /물잡이/.test(txt[0]) && txt[1] && txt[2] >= 7, 'phone: card shows the title, tips and item pictures, nothing cut off ' + JSON.stringify([txt[1], txt[2]]));
  await btn.scrollIntoViewIfNeeded(); await btn.click(); await q.waitForTimeout(700);
  ok(await q.evaluate(() => window.__S.stockCounts.sh_cherry === 20 && !document.getElementById('presetModal').classList.contains('open')), 'phone: applying it fills the tank and closes the list');
  ok(e2.length === 0, 'phone: no page errors ' + e2.join(';'));
  console.log(`newsetuptest pass=${pass} fail=${fail}`); await b.close(); process.exit(fail ? 1 : 0);
})();
