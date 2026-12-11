// r160: the 12 new natives load, draw, list in the shop and guide, in three languages
const { chromium } = require('playwright'); const fs = require('fs');
const R = process.argv[2], S = process.argv[3];
const ids = ["kr_longnose_barbel","kr_barbel_steed","kr_jeoni_gudgeon","kr_rainbow_gudgeon","kr_spiny_bitterling","kr_abbottina","kr_floating_goby","kr_longfin_gudgeon","kr_kumgang_minnow","kr_spotline_loach","kr_korean_bullhead","kr_south_torrent_catfish"];
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [lang, file] of [['ko', 'index.html'], ['en', 'en/index.html'], ['ja', 'ja/index.html']]) {
    const c = await b.newContext({ viewport: { width: 390, height: 900 } });
    await c.addInitScript((st) => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aquarium_sim_save_v2', JSON.stringify({ tankPresetId: 'tank120', stockCounts: st, hardscapeItems: [], plantItems: [], plantCounts: {} })); }, Object.fromEntries(ids.map(i => [i, 1])));
    const p = await c.newPage(); p.on('pageerror', e => errs.push(lang + ': ' + e.message));
    await p.goto('file://' + S + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(3000);
    const info = await p.evaluate((ids) => ids.map(id => { const s = __SP.find(x => x.id === id); return s ? { id, shape: s.shape, n: s.name, cat: s.cat } : null; }), ids);
    ok(info.every(x => x && x.cat === 'native' && x.n.ko && x.n.en && x.n.ja), lang + ' all 12 in SPECIES');
    ok(info.filter(x => x.shape === 'cory').length === 0, lang + ' no native left on the cory silhouette');
    const dup = await p.evaluate(() => { const m = {}; __SP.forEach(s => { m[s.id] = (m[s.id] || 0) + 1; }); const n = {}; __SP.forEach(s => { n[s.name.ko] = (n[s.name.ko] || 0) + 1; }); return [Object.keys(m).filter(k => m[k] > 1), Object.keys(n).filter(k => n[k] > 1), __SP.filter(s => s.cat === 'native').length]; });
    ok(dup[0].length === 0 && dup[1].length === 0, lang + ' no duplicate ids or names ' + JSON.stringify(dup));
    ok(dup[2] === 64, lang + ' 64 natives, got ' + dup[2]);
    const stock = await p.evaluate(() => Object.keys(__S.stockCounts || {}).length);
    ok(stock === 12, lang + ' saved stock of 12 loaded, got ' + stock);
    if (lang === 'ko') await p.locator('#aquariumCanvas').screenshot({ path: S + '/art3/native6_tank.png' });
    await p.evaluate(() => document.getElementById('btnOpenFishShop').click()); await p.waitForTimeout(600);
    const txt = await p.evaluate(() => document.body.textContent);
    ok(info.every(x => txt.includes(x.n[lang])), lang + ' shop lists all 12 names');
    await c.close();
  }
  for (const [lang, file] of [['ko', 'guide.html'], ['en', 'en/guide.html'], ['ja', 'ja/guide.html']]) {
    const p = await b.newPage({ viewport: { width: 390, height: 900 } }); p.on('pageerror', e => errs.push('guide ' + lang + ': ' + e.message));
    await p.goto('file://' + R + '/' + file); await p.waitForTimeout(800);
    const r = await p.evaluate((ids) => ({ cards: document.querySelectorAll('article.card.g').length, nat: document.querySelectorAll('article.card.g[data-cat="native"]').length, has: ids.every(i => document.getElementById(i)), tabAll: document.querySelector('[data-cat="all"] small').textContent, tabNat: document.querySelector('[data-cat="native"] small').textContent, tips: ids.every(i => document.querySelectorAll('#' + i + ' .tips li').length >= 3), imgs: ids.map(i => document.querySelector('#' + i + ' img').getAttribute('src')) }), ids);
    ok(r.cards >= 316 && r.tabAll === String(r.cards), lang + ' guide: all-tab count matches the ' + r.cards + ' cards (' + r.tabAll + ')');
    ok(r.nat === 64 && r.tabNat === '64', lang + ' guide 64 natives ' + r.nat + '/' + r.tabNat);
    ok(r.has && r.tips, lang + ' guide cards with tips');
    ok(r.imgs.every(s => fs.existsSync(require('path').resolve(R, lang === 'ko' ? '.' : lang, s))), lang + ' guide images exist');
    const txt = fs.readFileSync(R + '/' + file, 'utf8');
    { const G = require('./guidecount.js')(txt); ok(G.ok && G.an >= 213, lang + ' guide states the animal count of its cards (' + G.an + ')'); }
    if (lang === 'ko') { await p.evaluate(() => { const t = document.querySelector('[data-cat="native"]'); if (t) t.click(); }); await p.waitForTimeout(300); await p.evaluate(() => { const a = document.getElementById('kr_longfin_gudgeon'); a.querySelector('details').open = true; a.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(500); await p.screenshot({ path: S + '/art3/native6_guide.png' }); }
    await p.close();
  }
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  console.log('native6test pass=' + pass + ' fail=' + fail); await b.close();
})();
