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
  ok(`all ${ids.length} plants draw without errors at small, medium and large size`, ids.length >= 62 && ids.every(i => !r[i].err && r[i].n.every(n => n > 8)) && errs.length === 0, JSON.stringify(ids.filter(i => r[i].err || !r[i].n.every(n => n > 8)).map(i => [i, r[i]])).slice(0, 300) + errs.join('|'));
  const a = (i) => r[i].avg, sat = ([R2, G, B]) => Math.max(R2, G, B) - Math.min(R2, G, B);
  ok('red root floater leaves are red-brown to green, not black and not pure crimson', a('pl_redroot')[0] > 110 && a('pl_redroot')[1] > 60, JSON.stringify(a('pl_redroot')));
  ok('wendtii brown is bronze/olive rather than orange', a('pl_crypto')[0] < 150 && a('pl_crypto')[0] > a('pl_crypto')[2] + 30 && sat(a('pl_crypto')) < 95, JSON.stringify(a('pl_crypto')));
  ok('anubias and bucephalandra are dark greens', a('pl_anubias')[1] < 140 && a('pl_anubias')[1] > a('pl_anubias')[0] && a('pl_buce')[1] < 120 && a('pl_buce')[1] > a('pl_buce')[0], JSON.stringify([a('pl_anubias'), a('pl_buce')]));
  ok('bolbitis is a dark green fern', a('pl_bolbitis')[1] < 135 && a('pl_bolbitis')[1] > a('pl_bolbitis')[0] + 40, JSON.stringify(a('pl_bolbitis')));
  ok('Windeløv java fern is drawn differently from the plain java fern', r.pl_javafern_windelov.sig !== r.pl_javafern.sig);
  ok('lobed-leaf plants differ from each other', new Set(['pl_water_wisteria', 'pl_water_sprite', 'pl_hygro_pinnatifida', 'pl_pogostemon', 'pl_aponogeton'].map(i => r[i].sig)).size === 5);
  // in the tank: a set-up with these plants renders and animates without errors
  const t = await p.evaluate(async () => { __apply('intermediate', true); __R(); await new Promise(r2 => setTimeout(r2, 1500)); return (__S.placedPlants || __S.plants || []).length; });
  ok('a planted set-up keeps animating without page errors', errs.length === 0, errs.join('|').slice(0, 200));
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`planttest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
