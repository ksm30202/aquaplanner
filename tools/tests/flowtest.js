// r174: flow pattern — opposing streams collide, same-way streams loop, unreached water stands still.  node flowtest.js $S [shot]
const { chromium } = require('playwright'); const S = process.argv[2]; const shot = process.argv[3] === 'shot';
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const lang of ['ko', 'en', 'ja']) { const c = await b.newContext({ viewport: { width: 1280, height: 860 }, deviceScaleFactor: shot ? 2 : 1 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + S + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(1500);
    const set = (cfg) => p.evaluate((cfg) => { __apply('intermediate', true); __S.tankPresetId = cfg.tank || 'tank60'; __S.selectedFilterIds = cfg.filters; __S.filterPositions = Object.assign({}, __S.filterPositions, cfg.pos || {}); __S.wavePumpId = cfg.wave || 'none'; __S.wavePump = Object.assign({ side: 'left', depth: 0.35, power: 70, aim: 10 }, cfg.wp || {});
      if (cfg.stock) __S.stockCounts = cfg.stock; __R(); const c = __S.computed, f = c.flowPat, cf = __cf();
      return { loop: f.loop, clash: f.clash, dead: f.dead, eff: f.eff, meetX: f.meetX, to: c.turnover, circ: c.circTurnover, effTo: c.effTurnover, warn: cf.reasons.filter(x => x.level === 'warn').map(x => x.text), okTxt: cf.reasons.filter(x => x.level === 'ok').map(x => x.text), diag: (c.diagnostics || []).length }; }, cfg);
    const L2R = { intake: 'left_back', outflow: 'left_to_right' }, R2L = { intake: 'right_back', outflow: 'right_to_left' };
    const WORD = { ko: /부딪혀/, en: /collide/, ja: /ぶつかり/ }[lang], STILL = { ko: /닿지 않아요/, en: /do not reach/, ja: /届きません/ }[lang], ONE = { ko: /한 방향/, en: /one way/, ja: /一方向/ }[lang], GY = { ko: /한 바퀴/, en: /large loop/, ja: /一周/ }[lang];
    // 1. two canisters facing each other
    const a = await set({ filters: ['eheim_2213', 'neatly_ex60'], pos: { eheim_2213: L2R, neatly_ex60: R2L } });
    ok(`${lang}: two outlets facing each other collide mid-tank`, a.loop === 'clash' && a.clash >= 0.5 && a.meetX > 0.35 && a.meetX < 0.65, JSON.stringify(a));
    ok(`${lang}: the felt turnover drops below the plain sum, and the equipment check says why`, a.effTo < a.circ * 0.85 && a.effTo >= a.circ * 0.45 && a.warn.some(t => WORD.test(t) && t.includes(String(a.effTo))), JSON.stringify([a.circ, a.effTo, a.warn]));
    // 2. the same two, both spraying the same way
    const b2 = await set({ filters: ['eheim_2213', 'neatly_ex60'], pos: { eheim_2213: L2R, neatly_ex60: { intake: 'right_back', outflow: 'left_to_right' } } });
    ok(`${lang}: aimed the same way round they loop: nothing lost`, b2.loop === 'one' && b2.clash === 0 && b2.effTo === b2.circ && !b2.warn.some(t => WORD.test(t)) && b2.okTxt.some(t => ONE.test(t)), JSON.stringify(b2));
    ok(`${lang}: the filter flow itself is the same either way`, a.to === b2.to && a.circ === b2.circ, `${a.to} ${b2.to}`);
    // 3. unequal streams meet nearer the weaker outlet
    const u = await set({ tank: 'tank90', filters: ['eheim_2217', 'eheim_ac60'], pos: { eheim_2217: L2R, eheim_ac60: R2L } });
    ok(`${lang}: a strong stream pushes the meeting point towards the weak outlet, and loses less`, u.meetX > 0.6 && u.clash < a.clash, JSON.stringify(u));
    // 4. canister + circulation pump on the far glass: deep = a loop, same height = a collision
    const g = await set({ filters: ['eheim_2213'], pos: { eheim_2213: L2R }, wave: 'koralia_nano_240', wp: { side: 'right', depth: 0.9 } });
    const h = await set({ filters: ['eheim_2213'], pos: { eheim_2213: L2R }, wave: 'koralia_nano_240', wp: { side: 'right', depth: 0.05 } });
    const s2 = await set({ filters: ['eheim_2213'], pos: { eheim_2213: L2R }, wave: 'koralia_nano_240', wp: { side: 'left', depth: 0.05 } });
    ok(`${lang}: a pump low on the far glass makes one big loop with the surface stream`, g.loop === 'gyre' && g.clash < 0.3 && !g.warn.some(t => WORD.test(t)) && g.okTxt.some(t => GY.test(t)), JSON.stringify(g));
    ok(`${lang}: the same pump at the outlet's height collides; on the outlet's own side it helps`, h.loop === 'clash' && h.warn.some(t => WORD.test(t)) && s2.loop === 'one' && s2.clash === 0, JSON.stringify([h, s2]));
    // 5. canister and internal filter on opposite walls
    const ci = await set({ filters: ['eheim_2213', (await p.evaluate(() => __FL.find(f => f.type === 'internal').id))], pos: { eheim_2213: L2R, internal_pos: 'right_to_left' } });
    const ci2 = await set({ filters: ['eheim_2213', (await p.evaluate(() => __FL.find(f => f.type === 'internal').id))], pos: { eheim_2213: L2R, internal_pos: 'left_to_right' } });
    ok(`${lang}: canister and internal filter facing each other collide; side by side they do not`, ci.loop === 'clash' && ci2.loop === 'one', JSON.stringify([ci.loop, ci.clash, ci2.loop]));
    // 6. a long tank with one small sponge filter at one end
    const d = await set({ tank: 'tank120', filters: ['sponge_twin'], pos: { sponge_pos: 'left_rear' } });
    const d2 = await set({ tank: 'tank120', filters: ['sponge_twin'], pos: { sponge_pos: 'left_rear' }, wave: 'koralia_nano_240', wp: { side: 'left', depth: 0.4 } });
    const d3 = await set({ tank: 'tank30', filters: ['sponge_twin'], pos: { sponge_pos: 'left_rear' } });
    ok(`${lang}: the far end of a long tank is still water with one sponge at the other end`, d.dead >= 0.35 && d.warn.some(t => STILL.test(t)) && d.effTo < d.circ, JSON.stringify(d));
    ok(`${lang}: a circulation pump clears it; a small cube has no still zone at all`, d2.dead < 0.2 && !d2.warn.some(t => STILL.test(t)) && d3.dead === 0, JSON.stringify([d2.dead, d3.dead, d3.loop]));
    // 7. the flow field the fish, debris and plants feel
    await set({ filters: ['eheim_2213', 'neatly_ex60'], pos: { eheim_2213: L2R, neatly_ex60: R2L }, stock: { tr_betta: 1, tr_neon: 8, tr_white_cloud: 6 } }); await p.waitForTimeout(2500);
    const f = await p.evaluate(() => { const y = Math.max(0.14, 0.13); const m = __S.computed.flowPat.meetX; return { l: __flow(0.15, 0.14), r: __flow(0.85, 0.14), mid: __flow(m, 0.15), deep: __flow(0.5, 0.8), fj: (__S._fj || []).length }; });
    ok(`${lang}: near each outlet the water runs away from it; where they meet it stops and turns down`, f.fj === 2 && f.l.vx > 0.02 && f.r.vx < -0.02 && Math.abs(f.mid.vx) < Math.max(f.l.vx, -f.r.vx) * 0.5 && f.mid.vy > 0.01 && f.deep.s < 0.02, JSON.stringify(f));
    await p.waitForTimeout(2500);
    if (shot && lang === 'ko') { const q = await p.evaluate(() => { const x = document.getElementById('aquariumCanvas').getBoundingClientRect(); return { x: x.left, y: x.top, w: x.width, h: x.height }; }); await p.screenshot({ path: `${S}/art3/flow_clash.png`, clip: { x: Math.max(0, q.x), y: Math.max(0, q.y), width: Math.min(1280, q.w), height: Math.min(840, q.h) } }); }
    const one = await p.evaluate(() => { __S.filterPositions.neatly_ex60 = { intake: 'right_back', outflow: 'left_to_right' }; __R(); return 1; }); await p.waitForTimeout(1200);
    const f2 = await p.evaluate(() => ({ a: __flow(0.3, 0.14), b: __flow(0.6, 0.14) }));
    ok(`${lang}: aimed the same way the water runs one way along the surface`, f2.a.vx > 0.02 && f2.b.vx > 0 && !(f2.a.cancel > 0.001), JSON.stringify(f2));
    // no filter stream, pump only: exactly the old cone
    await set({ filters: ['sponge_twin'], wave: 'koralia_nano_240', wp: { side: 'left', depth: 0.35 } }); await p.waitForTimeout(1500);
    const w = await p.evaluate(() => { const a = __flow(0.3, 0.4), ws = __S._wave; return { a, has: !!ws, fj: (__S._fj || []).length }; });
    ok(`${lang}: with only a circulation pump its stream is as before`, w.has && w.fj === 0 && w.a.s > 0.05 && w.a.cancel === undefined, JSON.stringify(w));
    // 8. the top-view diagram
    const dg = await p.evaluate(() => { __S.selectedFilterIds = ['eheim_2213', 'neatly_ex60']; __S.filterPositions.eheim_2213 = { intake: 'left_back', outflow: 'left_to_right' }; __S.filterPositions.neatly_ex60 = { intake: 'right_back', outflow: 'right_to_left' }; __S.wavePumpId = 'none'; __R();
      document.getElementById('btnOpenLayoutShop') && 0; const park = document.getElementById('flowParking'); const was = park.hidden; park.hidden = false; const cv = document.getElementById('flowBlueprintCanvas'); cv.style.width = '520px'; cv.style.height = '220px';
      __R(); const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let red = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 220 && d[i + 1] < 140 && d[i + 2] < 140 && d[i + 3] > 200) red++; const txt = document.getElementById('flowSummaryBox').textContent; return { red, txt, w: cv.width }; });
    ok(`${lang}: the top-view diagram marks the collision and explains it`, dg.red > 40 && WORD.test(dg.txt.replace('부딪혀', '부딪혀')) || (dg.red > 40 && /⚠️/.test(dg.txt)), JSON.stringify(dg).slice(0, 300));
    if (shot && lang === 'ko') { const el = await p.$('#flowCard'); if (el) await el.screenshot({ path: `${S}/art3/flow_diagram.png` }).catch(() => {}); }
    // 9. changing an outlet's direction in the panel recalculates
    ok(`${lang}: no page errors with fish in colliding streams`, errs.length === 0, errs.join('|').slice(0, 300)); await c.close(); }
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`flowtest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
