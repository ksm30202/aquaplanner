// r172: four more tropical fish (three Malawi mbuna, an Amazon pencilfish): load, draw, list in the shop and guide, in three languages
const { chromium } = require('playwright'); const fs = require('fs');
const R = process.argv[2], S = process.argv[3];
const IDS = ['tr_acei', 'tr_demasoni', 'tr_red_zebra', 'tr_pencilfish'];
(async () => { const b = await chromium.launch(); const Rs = []; const ok = (n, c, i = '') => Rs.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const lang of ['ko', 'en', 'ja']) { const c = await b.newContext({ viewport: { width: 1280, height: 860 } });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + S + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(1500);
    const d = await p.evaluate((IDS) => IDS.map(id => { const s = __SP.find(x => x.id === id); return s ? { id, n: s.name, cat: s.cat, shape: s.shape, t: s.temp, ph: s.ph, size: s.sizeCm, load: s.bioLoad } : { id, none: 1 }; }), IDS);
    ok(`${lang}: the four species exist with names in three languages and sane ranges`, d.every(x => !x.none && x.cat === 'tropical' && ['ko', 'en', 'ja'].every(l => x.n[l] && x.n[l].length > 2) && x.t[0] < x.t[1] && x.ph[0] < x.ph[1] && x.size > 2 && x.load > 0), JSON.stringify(d.filter(x => x.none)));
    // in a tank: a Malawi tank with all three mbuna; an Amazon tank with the pencilfish
    const mal = await p.evaluate(() => { __apply('b_malawi', true); __S.stockCounts = { tr_electric_yellow: 3, tr_acei: 3, tr_red_zebra: 2, tr_demasoni: 2 }; __R(); const c = __S.computed; return { ph: c.ph, bad: (c.diagnostics || []).filter(x => x.level === 'bad').map(x => String(x.text).slice(0, 90)), pct: c.stockingPctAdult }; }); await p.waitForTimeout(1500);
    ok(`${lang}: the three mbuna live in the Malawi tank's alkaline water without an alarm`, mal.ph >= 7.6 && mal.ph <= 8.6 && mal.bad.length === 0 && errs.length === 0, JSON.stringify(mal));
    const soft = await p.evaluate(() => { __apply('b_amazon', true); __S.stockCounts = { tr_cardinal: 8, tr_acei: 2 }; __R(); const c = __S.computed; return (c.diagnostics || []).filter(x => x.level === 'bad' || x.level === 'warn').map(x => String(x.text).slice(0, 90)); });
    ok(`${lang}: a mbuna put into the soft blackwater tank is flagged`, soft.length > 0, JSON.stringify(soft));
    const am = await p.evaluate(() => { __apply('b_amazon', true); __R(); const c = __S.computed; return { stock: __S.stockCounts, d: (c.diagnostics || []).filter(x => x.level === 'bad' || x.level === 'warn').map(x => String(x.text).slice(0, 90)), adult: c.stockingPctAdult }; }); await p.waitForTimeout(1200);
    ok(`${lang}: the Amazon setup now has pencilfish and still raises no warning`, am.stock.tr_pencilfish === 6 && am.d.length === 0 && am.adult <= 90, JSON.stringify(am));
    // shop list
    await p.evaluate(() => { document.getElementById('btnOpenFishShop').click(); }); await p.waitForTimeout(500);
    for (const x of d) { const nm = x.n[lang]; const inp = p.locator('#tabContent input').first(); await inp.fill(nm.slice(0, 6)); await p.waitForTimeout(350);
      const hit = await p.evaluate((id) => { const cv = document.querySelector(`#tabContent canvas[data-thumb-id="${id}"]`); if (!cv) return null; cv.scrollIntoView(); const d2 = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < d2.length; i += 4) if (d2[i] > 40) n++; return n; }, x.id);
      ok(`${lang} ${x.id}: found in the animal list by name, with a drawn thumbnail`, hit !== null, String(hit)); }
    ok(`${lang}: no page errors`, errs.length === 0, errs.join('|').slice(0, 300)); await c.close(); }
  // guide pages and images
  for (const [lang, file] of [['ko', 'guide.html'], ['en', 'en/guide.html'], ['ja', 'ja/guide.html']]) { const g = fs.readFileSync(R + '/' + file, 'utf8');
    for (const id of IDS) { const a = g.indexOf(`<article class="card g" id="${id}"`); const card = a < 0 ? '' : g.slice(a, g.indexOf('</article>', a)); ok(`${lang} guide: ${id} has a card with care notes`, a > 0 && /data-cat="tropical"/.test(card) && (card.match(/<li>/g) || []).length >= 3 && !/undefined|None/.test(card)); }
    ok(`${lang} guide: 110 tropical, 313 in all, 200 animals stated`, /data-cat="tropical">[^<]*<small>110</.test(g) && /data-cat="all">[^<]*<small>313</.test(g) && /200(종|種| animals)/.test(g) && !/196(종|種| animals)/.test(g) && (g.match(/class="card g"/g) || []).length === 313); }
  for (const id of IDS) { const f = R + '/img/' + id + '.jpg'; ok(`${id}: guide picture exists`, fs.existsSync(f) && fs.statSync(f).size > 4000); }
  console.log(Rs.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`newfishtest pass=${Rs.filter(x => x.startsWith('PASS')).length} fail=${Rs.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
