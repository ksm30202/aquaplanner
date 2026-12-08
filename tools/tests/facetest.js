// r173: fish faces and marks. node facetest.js $S   (compares the new build with $S/site_old, the build before the change)
const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const open = async (dir, lang = 'ko') => { const c = await b.newContext({ viewport: { width: 1280, height: 860 } }); await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
    const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.goto('file://' + dir + '/index.html?lang=' + lang); await p.waitForTimeout(1500); return p; };
  const draw = (p) => p.evaluate(() => { const out = {}; for (const sp of __SP) { const o = {};
      for (const [W, H, fw, fh, k] of [[240, 140, 200, 110, 'big'], [60, 36, 44, 24, 'small']]) { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.save(); x.translate(W / 2, H / 2);
        try { __dfi(x, sp, fw, fh, 0.4); } catch (e) { o.err = String(e); } x.restore(); const d = x.getImageData(0, 0, W, H).data; let h = 0, n = 0, edge = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] > 30) { n++; const px = (i / 4) % W, py = Math.floor(i / 4 / W); if (px === 0 || py === 0 || px === W - 1 || py === H - 1) edge++; } h = (h * 31 + d[i] + d[i + 1] * 3 + d[i + 2] * 7 + d[i + 3] * 11) | 0; }
        o[k] = h; o[k + 'n'] = n; o[k + 'edge'] = edge; }
      o.tr = !!sp.tr; o.shape = sp.shape; out[sp.id] = o; } return out; });
  const pn = await open(S + '/sitec/site3'), po = await open(S + '/site_old');
  const raw = async (dir) => { const p = await b.newPage(); await p.goto('file://' + dir + '/index.html?lang=ko'); await p.waitForTimeout(1500); const r = await draw(p); await p.close(); return r; };   // a fresh page: breeding colours follow the running tank's clock
  const N = await raw(S + '/sitec/site3'), O = await raw(S + '/site_old'); const ids = Object.keys(N);
  ok('every species still draws without an error, at shop size and at tank size', ids.every(id => !N[id].err && N[id].bign > 300 && N[id].smalln > 20), ids.filter(id => N[id].err || N[id].bign <= 300).join());
  const tr = ids.filter(id => N[id].tr), plain = ids.filter(id => !N[id].tr);
  ok('about a hundred species carry their own face or marks', tr.length >= 90, String(tr.length));
  const same = tr.filter(id => O[id] && N[id].big === O[id].big);
  ok('each of them now looks different from before', same.length === 0, same.join());
  const sameSmall = tr.filter(id => O[id] && N[id].small === O[id].small);
  ok('nearly all are told apart at tank size too', sameSmall.length <= 6, sameSmall.join());
  // r210: bodies follow measured depth, so a slender fish (pencilfish 0.34 → 0.20) covers fewer pixels on purpose
  // since r178/r179 colours and head outlines changed for many plain species too: they must still fill a sensible part of the frame
  const odd = plain.filter(id => O[id] && (N[id].bign < O[id].bign * 0.5 || N[id].bign > O[id].bign * 1.5));
  ok('species without traits keep about the same drawn size as before', odd.length === 0, odd.slice(0, 12).join());
  const cut = tr.filter(id => N[id].bigedge > (O[id] ? O[id].bigedge : 0) + 6);
  ok('no drawing runs off its frame', cut.length === 0, cut.map(id => id + ':' + N[id].bigedge).join());
  // traits table sanity
  const t = await pn.evaluate(() => { const bad = []; const LOOK = ['fierce', 'stern', 'gentle']; for (const sp of __SP) { const x = sp.tr; if (!x) continue;
      if (x.eye && !LOOK.includes(x.eye)) bad.push(sp.id + ' eye'); for (const k of ['iris', 'upperIris', 'dorsalEdge', 'tailEdge', 'analEdge', 'dorsalTip', 'gillSpot', 'ocellus', 'snout', 'cheek', 'tailSpots']) if (x[k] && !/^#[0-9a-f]{6}$/.test(x[k])) bad.push(sp.id + ' ' + k);
      if (x.fins) for (const [k, v] of Object.entries(x.fins)) if (!['dorsal', 'tail', 'anal', 'pelvic', 'pec'].includes(k) || !/^#[0-9a-f]{6}$/.test(v)) bad.push(sp.id + ' fin ' + k);
      if (!['bony'].includes('bony')) bad.push('x'); }
    const fierce = __SP.filter(s => s.tr && s.tr.eye === 'fierce'); return { bad, fierce: fierce.map(s => s.id), fierceDiet: fierce.every(s => s.diet === 'carnivore'), gentleBig: __SP.filter(s => s.tr && s.tr.eye === 'gentle' && s.sizeCm > 16).map(s => s.id) }; });
  ok('trait values are well-formed', t.bad.length === 0, t.bad.join());
  ok('only hunters get the fierce glare, and no large fish gets the soft eye', t.fierce.length >= 6 && t.fierceDiet && t.gentleBig.length === 0, JSON.stringify(t));
  // sexes and young keep the marks; albino keeps its red eye
  const v = await pn.evaluate(() => { const sp = __SP.find(s => s.id === 'tr_acei'); const mk = (o) => { const c = document.createElement('canvas'); c.width = 240; c.height = 140; const x = c.getContext('2d'); x.translate(120, 70); __dfi(x, o, 200, 110, 0); const d = x.getImageData(0, 0, 240, 140).data; let y = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 235 && d[i + 1] > 200 && d[i + 2] < 110 && d[i + 3] > 200) y++; return y; };
    return { m: mk(sp), f: mk(Object.assign({}, sp, { _sex: 'f' })) }; });
  ok('egg spots are on males only', v.m > v.f, JSON.stringify(v));
  // in the tank and in the shop, in three languages
  for (const lang of ['ko', 'en', 'ja']) { const p = lang === 'ko' ? pn : await open(S + '/sitec/site3', lang);
    const r = await p.evaluate(() => { __apply('b_malawi', true); __S.stockCounts = { tr_electric_yellow: 3, tr_acei: 3, tr_demasoni: 3, tr_red_zebra: 2 }; __R(); return 1; }); await p.waitForTimeout(2500);
    const r2 = await p.evaluate(() => { __apply('starter', true); __S.stockCounts = { tr_neon: 8, tr_cory_panda: 4, tr_ramirezi: 2, tr_tiger_barb: 5, kr_ssogari: 1 }; __R(); return 1; }); await p.waitForTimeout(2500);
    await p.evaluate(() => document.getElementById('btnOpenFishShop').click()); await p.waitForTimeout(1200);
    const th = await p.evaluate(() => { const cv = [...document.querySelectorAll('#tabContent canvas[data-thumb-id]')].slice(0, 12); return cv.map(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++; return n; }); });
    ok(`${lang}: tanks with the changed fish run and the shop thumbnails draw, no page errors`, p.errs.length === 0 && th.length >= 6 && th.filter(n => n > 50).length >= 6, p.errs.join('|').slice(0, 200) + ' ' + th.join()); }
  // cost: drawing every species 20 times must not be noticeably slower than before
  const cost = async (p) => p.evaluate(() => { const c = document.createElement('canvas'); c.width = 120; c.height = 70; const x = c.getContext('2d'); const run = () => { const t0 = performance.now(); for (let k = 0; k < 20; k++) for (const sp of __SP) { x.save(); x.translate(60, 35); __dfi(x, sp, 90, 50, k); x.restore(); } return performance.now() - t0; }; run(); return Math.min(run(), run(), run()); });
  // r222: both builds on fresh idle pages (the new one above has a tank running), measured in turn three times; the best of each is compared
  for (const c of b.contexts()) await c.close();   // the pages above keep their tanks animating and would steal time from the measurement
  const qo = await open(S + '/site_old', 'ko'), qn = await open(S + '/sitec/site3', 'ko'); let cn = 1e9, co = 1e9;
  for (let i = 0; i < 3; i++) { co = Math.min(co, await cost(qo)); cn = Math.min(cn, await cost(qn)); }
  ok('drawing cost stays close to before (≤ +25%)', cn <= co * 1.25 + 5, `${co.toFixed(0)}ms → ${cn.toFixed(0)}ms`);
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`facetest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
