// r258/r259 (spotline loach, the two darters): thirteen natives that shared a look now differ: shiner gudgeons, gobies, torrent catfish, pond loaches, Chinese/Amur minnows
const { chromium } = require('playwright'); const S = process.argv[2]; const fs = require('fs');
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n + ' ' + (x || '')); } };
const GROUPS = [['kr_squalidus', 'kr_true_squalidus', 'kr_slender_gudgeon', 'kr_false_dace', 'kr_dwarf_minnow'], ['kr_goby', 'kr_goby_rhinogobius'], ['kr_torrent_catfish', 'kr_south_torrent_catfish'], ['kr_loach', 'kr_muddy_loach'], ['kr_dace', 'kr_amur_minnow'], ['kr_oil_shiner', 'kr_spotline_loach'], ['wn_us_orangethroat_darter', 'wn_us_rainbow_darter']];
const IDS = GROUPS.flat();
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1200);
  const r = await p.evaluate((ids) => Object.fromEntries(ids.map(id => { const sp = SPECIES.find(s => s.id === id); const c = document.createElement('canvas'); c.width = 400; c.height = 220; const x = c.getContext('2d'); x.fillStyle = '#1b4f78'; x.fillRect(0, 0, 400, 220); x.save(); x.translate(200, 110); window.__dfi(x, sp, 320, 180, 0); x.restore();
    const d = x.getImageData(0, 0, 400, 220).data; const g = []; for (let gy = 0; gy < 22; gy++) for (let gx = 0; gx < 40; gx++) { let s = [0, 0, 0]; for (let yy = 0; yy < 10; yy++) for (let xx = 0; xx < 10; xx++) { const i = ((gy * 10 + yy) * 400 + gx * 10 + xx) * 4; s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; } g.push(s.map(v => v / 100)); }
    return [id, g]; })), IDS);
  const dist = (a, b) => a.reduce((t, v, i) => t + Math.hypot(v[0] - b[i][0], v[1] - b[i][1], v[2] - b[i][2]), 0) / a.length;
  GROUPS.forEach(gr => { for (let i = 0; i < gr.length; i++) for (let j = i + 1; j < gr.length; j++) { const d = dist(r[gr[i]], r[gr[j]]); ok(`${gr[i]} / ${gr[j]} drawn differently (${d.toFixed(1)})`, d > 4.5, d.toFixed(2)); } });
  const src = fs.readFileSync(S + '/sitec/site3/index.html', 'utf8');
  const pats = { kr_squalidus: 'sqband', kr_true_squalidus: 'tsq', kr_slender_gudgeon: 'sgnet', kr_false_dace: 'pseudo', kr_dwarf_minnow: 'dwarfm', kr_goby: 'rhinob', kr_goby_rhinogobius: 'rgiur', kr_muddy_loach: 'mizo', kr_dace: 'dacespk', kr_amur_minnow: 'amur', kr_spotline_loach: 'spotline', wn_us_orangethroat_darter: 'othroat' };
  ok('each has its own pattern', Object.entries(pats).every(([id, k]) => src.includes(`case '${k}'`) && src.includes(`${id}: { pat: '${k}'`)));
  ok('static images exist for all of them', IDS.every(id => fs.existsSync('/home/user/aquaplanner/img/' + id + '.jpg')));
  ok('no page errors', !errs.length, errs.join('|')); await b.close(); console.log(`native13test pass=${pass} fail=${fail}`); })();
