// r171: biotope setups (fourth group of the recommended setups) and two more materials (rock pile, bamboo)
const { chromium } = require('playwright'); const S = process.argv[2]; const shot = process.argv[3] === 'shot';
const IDS = ['b_amazon', 'b_peat', 'b_wafrica', 'b_malawi', 'b_rapids'];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const lang of ['ko', 'en', 'ja']) for (const w of [360, 1280]) { const c = await b.newContext({ viewport: { width: w, height: 860 }, deviceScaleFactor: shot ? 1.5 : 1 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); localStorage.setItem('aq_theme', 'dark'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + S + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(1500);
    const t = `${lang} ${w}`;
    await p.evaluate(() => document.querySelector('#exampleBar [data-ex="presets"]').click()); await p.waitForTimeout(400);
    const g = await p.evaluate(() => { const bs = [...document.querySelectorAll('.ps-groups [data-preset-group]')]; const cb = document.querySelector('[data-ps-combo]'); const r = cb.getBoundingClientRect();
      return { ids: bs.map(x => x.dataset.presetGroup), fit: cb.scrollWidth <= cb.clientWidth + 1 && r.right <= innerWidth && r.height <= 64, closed: !document.querySelector('.ps-groups').classList.contains('open') && bs.every(x => !x.offsetParent), txt: cb.textContent.trim() }; });
    ok(`${t}: the setup categories are one dropdown (tropical, Korean natives, world natives, biotope, turtles), label uncut, list closed at first`, g.ids.join() === 'fish,native,world,biotope,turtle' && g.fit && g.closed, JSON.stringify(g));
    await p.evaluate(() => document.querySelector('[data-preset-group="biotope"]').click()); await p.waitForTimeout(500);
    const cards = await p.evaluate(() => ({ ids: [...document.querySelectorAll('[data-preset-apply]')].map(x => x.dataset.presetApply), note: (document.querySelector('.ps-legal') || {}).textContent || '', levels: !!document.querySelector('.ps-levels'), undef: /undefined|NaN/.test(document.getElementById('presetBody').textContent), thumbs: document.querySelectorAll('.ps-thumbs canvas').length, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, titles: [...document.querySelectorAll('.ps-title')].map(x => x.textContent.length) }));
    ok(`${t}: the biotope group lists its five setups with an explanation, no level filter`, cards.ids.join() === IDS.join() && cards.note.length > 30 && !cards.levels && !cards.undef && cards.thumbs >= 30 && cards.sw <= cards.cw && cards.titles.every(x => x > 4), JSON.stringify([cards.ids, cards.thumbs, cards.sw, cards.cw]));
    if (shot && lang === 'ko') await p.screenshot({ path: `${S}/art3/biotope_modal_${w}.png` });
    if (w === 1280) for (const id of IDS) {
      await p.evaluate((id) => { const bt = document.querySelector(`[data-preset-apply="${id}"]`); if (bt) bt.click(); else __apply(id, true); }, id); await p.waitForTimeout(shot && lang === 'ko' ? 3000 : 500);
      const r = await p.evaluate(() => { const c = __S.computed; const d = (c.diagnostics || []).filter(x => x.level === 'bad' || x.level === 'warn').map(x => x.level + ': ' + String(x.text).slice(0, 110)); const sp = (id) => __SP.find(x => x.id === id);
        const ids = Object.keys(__S.stockCounts), temps = ids.map(id => sp(id).temp), phs = ids.map(id => sp(id).ph);
        return { open: document.getElementById('presetModal').classList.contains('open'), stock: __S.stockCounts, pct: c.stockingPct, adult: c.stockingPctAdult, d, tlo: Math.max(...temps.map(x => x[0])), thi: Math.min(...temps.map(x => x[1])), plo: Math.max(...phs.map(x => x[0])), phi: Math.min(...phs.map(x => x[1])), ph: c.ph, temp: c.temp ?? c.waterTemp ?? c.tempC, known: ids.every(id => !!sp(id)), hs: __S.hardscapeItems.length, bio: __S.hardscapeItems.filter(i => i.id.startsWith('bio_')).length, pl: __S.plantItems.length, wave: __S.wavePumpId, fp: __fp(), tan: __tan(), inside: __S.hardscapeItems.concat(__S.plantItems).every(i => i.nx > 0.01 && i.nx < 0.99) }; });
      ok(`${lang} ${id}: applies with its animals and materials inside the tank, and closes the list`, !r.open && r.known && r.hs >= 5 && r.bio >= 3 && r.pl >= 1 && r.inside, JSON.stringify([r.stock, r.hs, r.bio, r.pl]));
      ok(`${lang} ${id}: not overstocked even when the fish are grown (≤ 90%), floor not crowded`, r.adult > 0 && r.adult <= 90 && r.fp <= 75, `${r.pct}% now, ${r.adult}% grown, floor ${r.fp}%`);
      ok(`${lang} ${id}: water temperature and pH suit every animal`, r.tlo <= r.thi && r.temp >= r.tlo && r.temp <= r.thi && r.ph >= r.plo && r.ph <= r.phi, `temp ${r.temp} in ${r.tlo}–${r.thi}, pH ${r.ph} in ${r.plo}–${r.phi}`);
      ok(`${lang} ${id}: the health check raises no warning`, r.d.length === 0, JSON.stringify(r.d));
      if (id === 'b_amazon' || id === 'b_peat') ok(`${lang} ${id}: the water is tea-stained`, r.tan > 0.15, r.tan);
      if (id === 'b_malawi' || id === 'b_rapids') ok(`${lang} ${id}: the water stays clear`, r.tan === 0, r.tan);
      if (id === 'b_rapids') ok(`${lang} ${id}: a wavemaker makes the current`, r.wave === 'koralia_nano_240', r.wave);
      if (shot && lang === 'ko') { const q = await p.evaluate(() => { const x = document.getElementById('aquariumCanvas').getBoundingClientRect(); return { x: x.left, y: x.top, w: x.width, h: x.height }; });
        await p.screenshot({ path: `${S}/art3/biotope_${id}.png`, clip: { x: Math.max(0, q.x), y: Math.max(0, q.y), width: Math.min(1280, q.w), height: Math.min(840, q.h) } }); }
      await p.evaluate(() => { __apply('starter', true); __R(); const e = document.querySelector('#exampleBar [data-ex="presets"]'); if (e && !document.getElementById('exampleBar').hidden) e.click(); }); await p.waitForTimeout(300);
      await p.evaluate(() => { const m = document.getElementById('presetModal'); if (!m.classList.contains('open')) return; const n = document.querySelector('[data-preset-group="biotope"]'); if (n) n.click(); }); await p.waitForTimeout(300); }
    if (w === 1280) { const after = await p.evaluate(() => { __apply('b_rapids', true); __apply('starter', true); __R(); return __S.wavePumpId; }); ok(`${lang}: another setup afterwards has no wavemaker left over`, after === 'none', after); }
    // the two new materials
    const mats = await p.evaluate(() => ['bio_rock_pile', 'bio_bamboo'].map(id => { const d = __HS.find(x => x.id === id); return d ? [d.cat, Object.values(d.name).every(x => x.length > 2), Object.values(d.desc).every(x => x.length > 10), __icm(id, 'M').h] : null; }));
    ok(`${t}: the rock pile and bamboo are in the biotope materials`, mats.every(m => m && m[0] === 'bio' && m[1] && m[2] && m[3] > 0), JSON.stringify(mats));
    ok(`${t}: no page errors`, errs.length === 0, errs.join('|').slice(0, 300)); await c.close(); }
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`biotopetest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
