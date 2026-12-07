// r193: floating plants drift with the surface current.  node floattest.js $S
const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const c = await b.newContext({ viewport: { width: 1280, height: 860 } });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + S + '/sitec/site3/index.html'); await p.waitForTimeout(1500);
  const run = (cfg, wait) => p.evaluate(async ([cfg, wait]) => { __apply('intermediate', true); __S.tankPresetId = 'tank60'; __S.selectedFilterIds = cfg.filters; __S.filterPositions = Object.assign({}, __S.filterPositions, cfg.pos || {}); __S.wavePumpId = 'none';
    __S.plantItems = __S.plantItems.filter(x => (__PL.find(d => d.id === x.id) || {}).zone !== 'fl').concat([0.2, 0.5, 0.8].map((nx, i) => ({ uid: 'fl' + i, id: 'pl_salvinia', size: 'M', nx, ny: 0.12 })));
    window.__flDbg = {}; __R(); await new Promise(r => setTimeout(r, 400)); const early = JSON.parse(JSON.stringify(window.__flDbg)); await new Promise(r => setTimeout(r, wait)); const late = JSON.parse(JSON.stringify(window.__flDbg));
    const b0 = (__S._itemBounds || []).filter(x => /^fl\d/.test(x.uid)).map(x => [x.uid, x.x, x.w]); return { early, late, saved: __S.plantItems.filter(x => /^fl\d/.test(x.uid)).map(x => x.nx), b0, vx: __flow(0.5, 0.15).vx }; }, [cfg, wait]);
  const L2R = { canister_in_pos: 'left_rear', canister_out_pos: 'left_rear' };
  const flt = await p.evaluate(() => ({ pos: JSON.stringify(__S.filterPositions), ids: __FL.map(f => f.id).slice(0, 12) })); console.log(JSON.stringify(flt));
  const a = await run({ filters: ['eheim_2213'] }, 9000); const ks = ['fl0', 'fl1', 'fl2'];
  const dir = Math.sign(a.late.fl1.vx);
  ok('with a filter running there is a surface current', dir !== 0, JSON.stringify(a.late));
  ok('each floating plant is carried the way the surface water moves', ks.every(k => a.late[k].vx === 0 || Math.sign(a.late[k].d) === Math.sign(a.late[k].vx)) && Math.abs(a.late.fl1.d) > 0.01, JSON.stringify(ks.map(k => [a.late[k].vx, a.late[k].d])));
  ok('it moves slowly: barely at first, further later, never past what the current asks for', ks.every(k => Math.abs(a.early[k].d) < Math.abs(a.late[k].d) + 1e-9 && Math.abs(a.early[k].d) < 0.2 * Math.abs(a.late[k].want) + 1e-4 && Math.abs(a.late[k].d) <= Math.abs(a.late[k].want) + 1e-6), JSON.stringify(ks.map(k => [a.early[k].d, a.late[k].d, a.late[k].want])));
  ok('the plants keep their order and stay inside the glass', a.late.fl0.px < a.late.fl1.px && a.late.fl1.px < a.late.fl2.px && ks.every(k => a.late[k].px > 0.02 && a.late[k].px < 0.98), JSON.stringify(ks.map(k => a.late[k].px)));
  ok('the saved place does not change', a.saved.join() === '0.2,0.5,0.8', a.saved.join());
  const n = await run({ filters: [] }, 24000);
  ok('without a filter the water stands and the plants settle back where they were put', ks.every(k => n.late[k].vx === 0 && Math.abs(n.late[k].d) < 0.012 && Math.abs(n.late[k].px - n.late[k].nx) < 0.02), JSON.stringify(ks.map(k => [n.late[k].vx, n.late[k].d, n.late[k].px])));
  // a plant being dragged is not carried
  const d = await p.evaluate(async () => { __S.selectedFilterIds = ['eheim_2213']; __R(); await new Promise(r => setTimeout(r, 6000)); const before = window.__flDbg.fl1.d; __S.draggingUid = 'fl1'; await new Promise(r => setTimeout(r, 300)); const during = JSON.parse(JSON.stringify(window.__flDbg.fl1)); __S.draggingUid = null; return { before, during }; });
  ok('a floating plant held by the pointer sits exactly under it', Math.abs(d.before) > 0.01 && d.during.d === 0 && Math.abs(d.during.px - d.during.nx) < 1e-6, JSON.stringify(d));
  // picking up a carried plant starts from where it is shown (no jump), and it stays where it is let go
  await p.evaluate(async () => { __S.draggingUid = null; document.getElementById('aquariumCanvas').scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 7000)); });
  const g = await p.evaluate(() => { const cv = document.getElementById('aquariumCanvas'), r = cv.getBoundingClientRect(), bd = __S._itemBounds.find(x => x.uid === 'fl1'); return { x: r.x + bd.x + bd.w / 2, y: r.y + bd.y + bd.h / 2, shown: window.__flDbg.fl1.px, nx: __S.plantItems.find(x => x.uid === 'fl1').nx, drifted: bd.drifted }; });
  await p.mouse.move(g.x, g.y); await p.mouse.down(); await p.waitForTimeout(200);
  const h = await p.evaluate(() => ({ drag: __S.draggingUid, nx: __S.plantItems.find(x => x.uid === 'fl1').nx, px: window.__flDbg.fl1.px })); await p.mouse.up();
  ok('picking up a carried plant starts from where it is shown, without a jump', g.drifted && Math.abs(g.shown - g.nx) > 0.01 && h.drag === 'fl1' && Math.abs(h.nx - g.shown) < 0.004 && Math.abs(h.px - g.shown) < 0.004, JSON.stringify([g, h]));
  ok('no page errors', errs.length === 0, errs.join('|').slice(0, 300));
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`floattest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
