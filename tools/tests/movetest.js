// r183: plants move with the water.  node movetest.js $S
const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const p = await b.newPage({ viewport: { width: 1280, height: 860 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  const field = (cfg) => p.evaluate(async (cfg) => { __apply('intermediate', true); __S.tankPresetId = cfg.tank || 'tank60'; __S.selectedFilterIds = cfg.filters; __S.filterPositions = Object.assign({}, __S.filterPositions, cfg.pos || {}); __S.wavePumpId = 'none'; __R(); await new Promise(r => setTimeout(r, 1200));
    const g = (x, y) => { const f = __pf(x, y); return [Number(f.vx.toFixed(3)), Number(f.s.toFixed(3))]; }; return { top: g(0.4, 0.16), mid: g(0.4, 0.36), floorL: g(0.2, 0.82), floorM: g(0.5, 0.82), floorR: g(0.85, 0.82), near: g(0.16, 0.82), far: g(0.9, 0.82) }; }, cfg);
  const L2R = { intake: 'left_back', outflow: 'left_to_right' }, R2L = { intake: 'right_back', outflow: 'right_to_left' };
  const a = await field({ filters: ['eheim_2213'], pos: { eheim_2213: L2R } });
  ok('under a left-to-right surface stream the water at the floor comes back right-to-left', a.top[0] > 0.05 && a.floorM[0] < -0.05 && a.floorL[0] < 0 && a.floorR[0] <= 0 && Math.abs(a.mid[0]) < Math.abs(a.floorM[0]), JSON.stringify(a));
  const a2 = await field({ filters: ['eheim_2213'], pos: { eheim_2213: R2L } });
  ok('turn the outlet round and the floor current turns too', a2.top[0] < -0.05 && a2.floorM[0] > 0.05, JSON.stringify(a2));
  const sp = await field({ tank: 'tank120', filters: ['sponge_twin'], pos: { sponge_pos: 'left_rear' } });
  ok('a sponge filter draws the floor water gently toward itself; beyond its reach the water stands', sp.near[0] < -0.003 && Math.abs(sp.near[0]) < Math.abs(a.floorM[0]) && sp.far[1] === 0 && sp.top[1] === 0, JSON.stringify(sp));
  const hob = await field({ filters: ['hob_filter'], pos: { hob_pos: 'rear_center' } });
  ok('a hang-on filter\'s waterfall spreads out along the floor to both sides', hob.floorL[0] < -0.005 && hob.floorR[0] > 0.005, JSON.stringify(hob));
  const none = await field({ filters: [] });
  ok('no filter: no current at all', Object.values(none).every(v => v[0] === 0 && v[1] === 0), JSON.stringify(none));
  // stiffness
  const fx = await p.evaluate(() => Object.fromEntries(__PL.map(d => [d.id, __flex(d.id)])));
  ok('every plant has a stiffness; ribbons and hair grass give way most, anubias and bucephalandra least', Object.values(fx).every(v => v > 0.1 && v <= 1.6) && fx.pl_vallisneria >= 1.5 && fx.pl_eleocharis_vivipara >= 1.5 && fx.pl_crinum >= 1.3 && fx.pl_rotala > fx.pl_sword && fx.pl_sword > fx.pl_anubias && fx.pl_anubias <= 0.2 && fx.pl_anubias_coffeefolia <= 0.2 && fx.pl_christmas_moss === 0.5, JSON.stringify(fx).slice(0, 300));
  // in the tank: what each planted plant gets
  const tk = await p.evaluate(async () => { __apply('intermediate', true); __S.tankPresetId = 'tank60'; __S.selectedFilterIds = ['eheim_2213']; __S.filterPositions.eheim_2213 = { intake: 'left_back', outflow: 'left_to_right' }; __S.wavePumpId = 'none';
    const tpl = __S.plantItems.find(x => /^pl_/.test(x.id)); __S.plantItems = [];
    [['pl_vallisneria', 0.5, false], ['pl_anubias', 0.52, false], ['pl_rotala', 0.48, false], ['pl_rotala', 0.46, true], ['pl_frogbit', 0.4, false], ['pl_hairgrass', 0.55, false]].forEach(([id, nx, flip], k) => __S.plantItems.push(Object.assign({}, tpl, { uid: 't' + k, id, nx, ny: id === 'pl_frogbit' ? 0.12 : 0.88, size: 'M', flip, rot: 0, gr: 1 })));
    __R(); window.__pfDbg = {}; await new Promise(r => setTimeout(r, 1500)); const one = JSON.parse(JSON.stringify(window.__pfDbg));
    const seen = { t0: [], t1: [] }; for (let i = 0; i < 12; i++) { await new Promise(r => setTimeout(r, 300)); seen.t0.push(window.__pfDbg.t0.bias); seen.t1.push(window.__pfDbg.t1.bias); } return { one, seen }; });
  const o = tk.one;
  ok('hair grass in the return current leans back hard, the anubias beside it hardly; tall vallisneria reaches the surface stream and goes with it', o.t5 && o.t5.bias < -0.12 && o.t1.bias <= 0 && Math.abs(o.t1.bias) < Math.abs(o.t5.bias) * 0.25 && o.t5.s > o.t1.s * 3 && o.t0.bias > 0.1, JSON.stringify(o));
  ok('a mirrored plant leans the same way on screen (its own bias is reversed)', o.t2.bias * o.t3.bias < 0 && Math.sign(o.t2.vx) === Math.sign(o.t3.vx) && Math.abs(Math.abs(o.t2.bias) - Math.abs(o.t3.bias)) < Math.abs(o.t2.bias) * 0.6, JSON.stringify([o.t2, o.t3]));
  ok('a floating plant\'s roots trail with the surface stream, the other way from the plants on the floor', o.t4.bias > 0.03 && o.t5.bias < 0, JSON.stringify(o.t4));
  const rng = (v) => Math.max(...v) - Math.min(...v);
  ok('the pull comes in gusts: it keeps changing, but never changes side', rng(tk.seen.t0) > 0.01 && tk.seen.t0.every(v => v > 0), JSON.stringify(tk.seen.t0.map(v => Number(v.toFixed(3)))));
  // the drawing itself: with a pull to the right the top of the plant moves right, by its kind
  const shift = await p.evaluate(() => { const top = (id, pf) => { __setPF(pf); const c = document.createElement('canvas'); c.width = c.height = 400; const x = c.getContext('2d'); x.translate(200, 200); __dpi(x, id, 200, 260, id, 0.7); __setPF({ s: 0, bias: 0 });
      const d = x.getImageData(0, 0, 400, 400).data; let sx = 0, n = 0, ymin = 400; for (let y = 0; y < 400 && ymin === 400; y++) for (let xx = 0; xx < 400; xx++) if (d[(y * 400 + xx) * 4 + 3] > 100) { ymin = y; break; }
      for (let y = ymin; y < ymin + 40; y++) for (let xx = 0; xx < 400; xx++) if (d[(y * 400 + xx) * 4 + 3] > 100) { sx += xx; n++; } let ax = 0, an = 0; for (let y = 0; y < 400; y++) for (let xx = 0; xx < 400; xx++) if (d[(y * 400 + xx) * 4 + 3] > 100) { ax += xx; an++; } return [sx / Math.max(1, n), ymin, ax / Math.max(1, an)]; };
    const o = {}; for (const id of ['pl_vallisneria', 'pl_rotala', 'pl_hairgrass', 'pl_eleocharis_vivipara', 'pl_crinum', 'pl_sword', 'pl_anubias', 'pl_hornwort', 'pl_christmas_moss']) { const fxv = __flex(id), a = top(id, { s: 0, bias: 0, flex: fxv }), b2 = top(id, { s: Math.min(1, 0.25 * fxv), bias: Math.min(0.55, 0.3 * fxv), flex: fxv }); o[id] = [Number((b2[0] - a[0]).toFixed(1)), b2[1] - a[1], Number((b2[2] - a[2]).toFixed(1))]; } return o; });
  ok('drawn with a pull to the right: ribbons, hair grass and stems bend well over to the right', ['pl_vallisneria', 'pl_rotala', 'pl_hairgrass', 'pl_eleocharis_vivipara', 'pl_crinum', 'pl_hornwort'].every(i => shift[i][0] > 12), JSON.stringify(shift));
  ok('the sword plant leans a little, the anubias next to nothing', shift.pl_sword[2] > 1 && shift.pl_sword[2] < shift.pl_vallisneria[2] && shift.pl_anubias[2] >= 0 && shift.pl_anubias[2] < shift.pl_sword[2] && shift.pl_anubias[2] < shift.pl_rotala[2] * 0.3, JSON.stringify([shift.pl_sword, shift.pl_anubias]));
  // still water: a plant barely stirs; in a current it shakes more
  const stir = await p.evaluate(() => { const tipx = (id, pf, t) => { __setPF(pf); const c = document.createElement('canvas'); c.width = c.height = 400; const x = c.getContext('2d'); x.translate(200, 200); __dpi(x, id, 200, 260, id, t); __setPF({ s: 0, bias: 0 });
      const d = x.getImageData(0, 0, 400, 400).data; let sx = 0, n = 0; for (let y = 60; y < 130; y++) for (let xx = 0; xx < 400; xx++) if (d[(y * 400 + xx) * 4 + 3] > 100) { sx += xx; n++; } return sx / Math.max(1, n); };
    const range = (id, pf) => { const v = []; for (let t = 0; t < 6; t += 0.4) v.push(tipx(id, pf, t)); return Math.max(...v) - Math.min(...v); };
    return { still: range('pl_rotala', { s: 0, bias: 0, flex: 1.1 }), flow: range('pl_rotala', { s: 0.6, bias: 0, flex: 1.1 }), stiff: range('pl_anubias', { s: 0, bias: 0, flex: 0.18 }) }; });
  ok('in still water a stem plant only stirs a little; in a current it shakes much more; an anubias stays put', stir.still > 0.3 && stir.still < 11 && stir.flow > stir.still * 2 && stir.stiff < stir.still, JSON.stringify(stir));
  ok('no page errors', errs.length === 0, errs.join('|').slice(0, 300));
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`movetest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
