// r180: plant art — every plant draws at several sizes, the photo-checked shapes and colours hold.  node planttest.js $S
const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { const out = {}; for (const pl of __PL) { const o = { err: '', n: [] }; let avg = null;
      for (const sz of [40, 120, 260]) { const c = document.createElement('canvas'); c.width = c.height = 300; const x = c.getContext('2d'); x.save(); x.translate(150, 150); try { __dpi(x, pl.id, sz, sz, pl.id, 1.3); } catch (e) { o.err = String(e); } x.restore();
        const d = x.getImageData(0, 0, 300, 300).data; let n = 0, s = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 120) { n++; s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; } o.n.push(n); if (sz === 260) { avg = s.map(v => Math.round(v / Math.max(1, n))); o.sig = n + ':' + s.join(','); } }
      o.avg = avg; out[pl.id] = o; } return out; });
  const ids = Object.keys(r);
  ok(`all ${ids.length} plants draw without errors at small, medium and large size`, ids.length >= 81 && ids.every(i => !r[i].err && r[i].n.every(n => n > 8)) && errs.length === 0, JSON.stringify(ids.filter(i => r[i].err || !r[i].n.every(n => n > 8)).map(i => [i, r[i]])).slice(0, 300) + errs.join('|'));
  const a = (i) => r[i].avg, sat = ([R2, G, B]) => Math.max(R2, G, B) - Math.min(R2, G, B);
  ok('red root floater leaves are red-brown to green, not black and not pure crimson', a('pl_redroot')[0] > 110 && a('pl_redroot')[1] > 60, JSON.stringify(a('pl_redroot')));
  ok('wendtii brown is bronze/olive rather than orange', a('pl_crypto')[0] < 150 && a('pl_crypto')[0] > a('pl_crypto')[2] + 30 && sat(a('pl_crypto')) < 95, JSON.stringify(a('pl_crypto')));
  ok('anubias and bucephalandra are dark greens', a('pl_anubias')[1] < 140 && a('pl_anubias')[1] > a('pl_anubias')[0] && a('pl_buce')[1] < 120 && a('pl_buce')[1] > a('pl_buce')[0], JSON.stringify([a('pl_anubias'), a('pl_buce')]));
  ok('bolbitis is a dark green fern', a('pl_bolbitis')[1] < 135 && a('pl_bolbitis')[1] > a('pl_bolbitis')[0] + 40, JSON.stringify(a('pl_bolbitis')));
  ok('Windeløv java fern is drawn differently from the plain java fern', r.pl_javafern_windelov.sig !== r.pl_javafern.sig);
  ok('lobed-leaf plants differ from each other', new Set(['pl_water_wisteria', 'pl_water_sprite', 'pl_hygro_pinnatifida', 'pl_pogostemon', 'pl_aponogeton'].map(i => r[i].sig)).size === 5);
  // r181: the new plants
  const NEW = ['pl_javafern_narrow','pl_javafern_trident','pl_buce_red','pl_anubias_coffeefolia','pl_weeping_moss','pl_subwassertang','pl_azolla','pl_water_hyacinth','pl_mosaic','pl_rotala_hra','pl_rotala_macrandra','pl_ludwigia_arcuata','pl_alternanthera_mini','pl_proserpinaca','pl_pogostemon_stellatus','pl_eriocaulon','pl_crypto_balansae','pl_potamogeton','pl_eleocharis_vivipara'];
  ok('the 19 new plants exist, each with its own picture', NEW.every(i => r[i]) && new Set(NEW.map(i => r[i].sig)).size === 19 && NEW.every(i => r[i].n[2] > 300), JSON.stringify(NEW.filter(i => !r[i] || r[i].n[2] <= 300)));
  ok('none of them falls back to the placeholder leaf or copies an older plant', NEW.every(i => !ids.filter(j => !NEW.includes(j)).some(j => r[j].sig === r[i].sig)));
  ok('red stem plants are red, the new java ferns green', ['pl_rotala_hra', 'pl_rotala_macrandra', 'pl_ludwigia_arcuata', 'pl_alternanthera_mini'].every(i => a(i)[0] > a(i)[1] + 30) && ['pl_javafern_narrow', 'pl_javafern_trident'].every(i => a(i)[1] > a(i)[0] + 30), JSON.stringify(NEW.slice(9, 13).map(a)));
  const meta = await p.evaluate((NEW) => NEW.map(i => { const d = __PL.find(x => x.id === i); return [i, d.zone, ['ko', 'en', 'ja'].every(l => d.name[l] && d.desc[l] && d.co2Need[l] && d.lightNeed[l]), d.w > 0 && d.h > 0]; }), NEW);
  ok('each has names, notes, CO2 and light needs in three languages', meta.every(m => m[2] && m[3] && ['fg', 'mg', 'bg', 'fl'].includes(m[1])), JSON.stringify(meta.filter(m => !m[2])));
  // placed in a tank, every new plant is drawn and grows without errors
  const placed = await p.evaluate(async (NEW) => { __apply('intermediate', true); const key = Array.isArray(__S.placedItems) ? 'placedItems' : Object.keys(__S).find(k => Array.isArray(__S[k]) && __S[k].some(x => x && /^pl_/.test(x.id || ''))); const tpl = __S[key].find(x => /^pl_/.test(x.id));
    NEW.forEach((id, k) => { const fl = __PL.find(x => x.id === id).zone === 'fl'; __S[key].push(Object.assign({}, tpl, { uid: 'nw_' + k, id, nx: 0.06 + 0.046 * k, ny: fl ? 0.12 : 0.88, size: 'M' })); }); __R(); await new Promise(r2 => setTimeout(r2, 2500)); return [key, __S[key].filter(x => /^nw_/.test(x.uid)).length, (__S._itemBounds || []).filter(b => /^nw_/.test(b.uid)).length]; }, NEW);
  ok('all 19 can be placed and are drawn in the tank', placed[1] === 19 && placed[2] === 19 && errs.length === 0, JSON.stringify(placed) + errs.join('|').slice(0, 200));
  // r182: a small plant of a tall kind is a young plant
  const sz = await p.evaluate(() => { return ['pl_crinum', 'pl_vallisneria', 'pl_sword', 'pl_rotala', 'pl_anubias', 'pl_hairgrass', 'pl_tiger_lotus'].map(id => [id, __cm(id, 'S'), __cm(id, 'M'), __cm(id, 'L'), __cm('st_dragon', 'S'), __cm('st_dragon', 'M')]); });
  const by = Object.fromEntries(sz.map(x => [x[0], x]));
  ok('small tall plants are cut back: crinum ≤ 24 cm, vallisneria ≤ 21, sword ≤ 18 and narrower, stems ≤ 16', by.pl_crinum[1].h <= 24 && by.pl_vallisneria[1].h <= 21 && by.pl_sword[1].h <= 18 && by.pl_sword[1].w <= 9.5 && by.pl_rotala[1].h <= 16 && by.pl_rotala[1].h >= 12, JSON.stringify(sz.map(x => [x[0], x[1].h, x[1].w])));
  ok('low plants keep their small size, and medium / large are unchanged', by.pl_anubias[1].h === 4.6 && by.pl_hairgrass[1].h === 3.9 && by.pl_crinum[2].h === 60 && by.pl_crinum[3].h === 87 && by.pl_sword[2].w === 20, JSON.stringify([by.pl_anubias[1], by.pl_hairgrass[1], by.pl_crinum[2], by.pl_crinum[3]]));
  ok('stones and wood are not affected', Math.abs(sz[0][4].h / sz[0][5].h - 0.65) < 0.02, JSON.stringify([sz[0][4], sz[0][5]]));
  // in the tank: a set-up with these plants renders and animates without errors
  const t = await p.evaluate(async () => { __apply('intermediate', true); __R(); await new Promise(r2 => setTimeout(r2, 1500)); return (__S.placedPlants || __S.plants || []).length; });
  ok('a planted set-up keeps animating without page errors', errs.length === 0, errs.join('|').slice(0, 200));
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`planttest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
