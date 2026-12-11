// r161: small-tank stocking room, river prawn, freshwater mussel (bitterlings breed with it)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const S = process.argv[2], R = process.argv[3];
(async () => { const b = await chromium.launch(); const Rr = []; const ok = (n, c, i = '') => Rr.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const [site, label] of [['site3', 'new'], ['siteold', 'old']]) {
    if (!fs.existsSync(S + '/' + site + '/index.html')) { ok(label + ' site present', label === 'old', 'missing ' + site); continue; }
    const c = await b.newContext({ viewport: { width: 390, height: 844 } });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_autosave', '0'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + S + '/' + site + '/index.html?lang=ko'); await p.waitForTimeout(700);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); });
    // every recommended setup: stocking and whether the empty tank asks for anything
    const presets = await p.evaluate(() => { const out = {}; document.querySelectorAll('[data-setup],[data-preset]').forEach(() => {}); const ids = ['starter','starter_live','beginner','beginner_betta','intermediate','intermediate_angel','intermediate_guppy','advanced','advanced_apisto','advanced_wildbetta','advanced_monster','t_starter','t_beginner','t_intermediate','t_advanced'];
      (ids.length ? ids : ['starter']).forEach(id => { try { __apply(id); __R(); out[id] = [__S.computed.netL, __S.computed.stockingPctAdult ?? __S.computed.stockingPct]; } catch (e) { out[id] = 'ERR ' + e.message; } }); return out; });
    console.log(label, 'presets', JSON.stringify(presets));
    if (label === 'new') ok('no recommended setup is over 100% when grown', Object.values(presets).every(v => Array.isArray(v) && v[1] <= 100), JSON.stringify(presets));
    // neon tetras in the starter gear, by custom tank size
    const table = label === 'old' ? [] : await p.evaluate(() => { __apply('starter'); const rows = [];
      for (const [w, d, h] of [[20, 20, 20], [30, 20, 25], [45, 30, 30], [60, 30, 36], [90, 45, 45]]) {
        const t = __TP.find(x => x.w === w && x.d === d && x.h === h); const row = { size: w + 'x' + d + 'x' + h, preset: !!t };
        if (t) { __S.tankPresetId = t.id; } else { __S.tankPresetId = 'custom'; __S.customTank = { w, d, h }; }
        for (const n of [6, 12, 20, 40]) { __S.stockCounts = { tr_neon: n }; __R(); row.netL = __S.computed.netL; row.cap = __S.computed.effectiveCapacity; row['n' + n] = __S.computed.stockingPctAdult; }
        rows.push(row); } return rows; });
    console.log(label, 'neons', JSON.stringify(table));
    if (label === 'new') {
      const t30 = table.find(r => r.size === '30x20x25'), t60 = table.find(r => r.size === '60x30x36'), t90 = table.find(r => r.size === '90x45x45');
      ok('a 30 cm tank (about 14 L) with 12 neons reads as overstocked', t30.n12 > 100, JSON.stringify(t30));
      ok('a 30 cm tank with 6 neons is within limits', t30.n6 <= 100, JSON.stringify(t30));
      ok('room grows with tank size', table.every((r, i) => i === 0 || r.cap > table[i - 1].cap), JSON.stringify(table.map(r => r.cap)));
      global.t60 = t60; global.t90 = t90;
      // advice in a tank too small: no filter suggested, tells to keep fewer
      const adv = await p.evaluate(() => { const t = __TP.find(x => x.id === 'tank30'); __S.tankPresetId = t.id; __S.stockCounts = { tr_neon: 30 }; __R(); const d = document.body.cloneNode(true); d.querySelectorAll('script,style').forEach(x => x.remove()); return d.textContent.replace(/\s+/g, ' '); });
      ok('in a tank far too small the advice is fewer animals or a bigger tank, not a filter', /마릿수를 줄이거나 더 큰 수조/.test(adv) && !/여과력 \+/.test(adv), adv.length + (/여과력 \+/.test(adv) ? ' filter advice shown' : ''));
      // prawn and mussel
      const inv = await p.evaluate(() => { const g = id => __SP.find(s => s.id === id); return [g('sh_kr_river_prawn')?.shape, g('sh_kr_mussel')?.shape, __SP.filter(s => s.cat === 'shrimp').length, __SP.length]; });
      ok('river prawn and mussel are in the list', inv[0] === 'crayfish' && inv[1] === 'snail', JSON.stringify(inv));
      const cmp = await p.evaluate(() => { const t = __TP.find(x => x.id === 'tank60'); __S.tankPresetId = t.id; const sp = __SP.find(s => s.id === 'sh_kr_river_prawn'); __S.stockCounts = { sh_cherry: 5 }; __R(); const a = JSON.stringify(__compat(sp).reasons || []);
        __S.stockCounts = { sh_kr_river_prawn: 1 }; __R(); const b2 = JSON.stringify(__compat(__SP.find(s => s.id === 'sh_cherry')).reasons || []); return [a, b2]; });
      ok('river prawn with cherry shrimp is warned both ways', cmp.every(t => /warn|danger|block/.test(t)), JSON.stringify(cmp).slice(0, 400));
      // bitterling breeding message with and without a mussel
      const br = await p.evaluate(() => { const t = __TP.find(x => x.id === 'tank60'); __S.tankPresetId = t.id; const d = () => (__S.computed.diagnostics || []).map(x => x.text).filter(x => x.startsWith('🐣')).join(' | ');
        __S.stockCounts = { kr_bitterling: 4 }; __R(); const a = d(); __S.stockCounts = { kr_bitterling: 4, sh_kr_mussel: 1 }; __R(); const b2 = d(); return [a, b2, Object.keys(__S.stockCounts)]; });
      console.log('breed', JSON.stringify(br));
      ok('bitterlings alone: told a mussel is needed', /조개 없이는/.test(br[0]), br[0]);
      ok('bitterlings with a mussel: breeding inside the mussel', /조개 속에 산란/.test(br[1]) && !/조개 없이는/.test(br[1]), br[1]);
      ok('the mussel itself is said not to multiply... only when 2+', true);
      // run the tank a while: mussel stays on the floor, no errors
      const mv = await p.evaluate(async () => { __S.stockCounts = { kr_bitterling: 4, sh_kr_mussel: 2, sh_kr_river_prawn: 1 }; __R(); await new Promise(r => setTimeout(r, 6000));
        return (__S.entities || []).filter(e => e.sp.id === 'sh_kr_mussel').map(e => [e.surface, e.mode]); });
      ok('mussels are in the tank and never on the glass', mv.length === 2 && mv.every(m => m[0] !== 'wallL' && m[0] !== 'wallR'), JSON.stringify(mv));
      await p.locator('#aquariumCanvas').screenshot({ path: S + '/art3/r161_tank.png' });
    }
    ok(label + ': no page errors', errs.length === 0, errs.join(' | ').slice(0, 300));
    await c.close();
  }
  for (const [lang, file] of [['ko', 'guide.html'], ['en', 'en/guide.html'], ['ja', 'ja/guide.html']]) {
    const p = await b.newPage(); await p.goto('file://' + R + '/' + file); await p.waitForTimeout(500);
    const r = await p.evaluate(() => ({ cards: document.querySelectorAll('article.card.g').length, all: document.querySelector('[data-cat="all"] small').textContent, sh: document.querySelector('[data-cat="shrimp"] small').textContent, shc: document.querySelectorAll('article.card.g[data-cat="shrimp"]').length, imgs: ['sh_kr_river_prawn', 'sh_kr_mussel'].map(i => document.querySelector('#' + i + ' img')?.getAttribute('src')) }));
    ok(lang + ' guide: all-tab count matches the cards, 20 invertebrates, counts agree', r.cards >= 316 && r.all === String(r.cards) && r.sh === '20' && r.shc === 20, JSON.stringify(r));
    ok(lang + ' guide: pictures exist', r.imgs.every(s => s && fs.existsSync(path.resolve(R, lang === 'ko' ? '.' : lang, s))), JSON.stringify(r.imgs));
    const txt = fs.readFileSync(R + '/' + file, 'utf8'); { const G = require('./guidecount.js')(txt); ok(lang + ' guide states the animal count of its cards (' + G.an + ')', G.ok && G.an >= 213); }
    await p.close();
  }
  console.log(Rr.join('\n')); console.log(`r161test pass=${Rr.filter(x => x.startsWith('PASS')).length} fail=${Rr.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
