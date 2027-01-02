import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, bootAppInVm } from './helpers/runtime-harness.mjs';

test('Tank total weight & load safety calculator scales realistically by tank size', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'nano30';
  SJ.state.substrateId = 'aquasoil';
  SJ.state.substrateDepthCm = 4;
  SJ.calculateEcosystem();
  const w30 = SJ.calcTankWeight();
  assert.ok(w30.totalKg > 20 && w30.totalKg < 45, `30 cube totalKg should be ~25-35kg, got ${w30.totalKg}`);

  SJ.state.tankPresetId = 'tank90';
  SJ.state.substrateDepthCm = 5;
  SJ.calculateEcosystem();
  const w90 = SJ.calcTankWeight();
  assert.ok(w90.totalKg > 150, `90cm tank totalKg should exceed 150kg, got ${w90.totalKg}`);
  assert.equal(w90.level, 'bad', '90cm filled tank should require weight-rated stand');
});

test('Reverse tankmate recommender returns compatible non-duplicate picks grouped by zone', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.substrateId = 'aquasoil';
  SJ.state.selectedFilterIds = ['canister_2213'];
  SJ.state.heaterId = 'heater_25';
  SJ.state.heaterWatts = 100;
  SJ.state.stockCounts = { tr_neon: 6 };
  SJ.calculateEcosystem();

  const res = SJ.recommendTankmates(4);
  assert.equal(res.full, false);
  const all = [...res.groups.swim, ...res.groups.bottom, ...res.groups.algae];
  assert.ok(all.length >= 6, `Expected diverse recommendations across zones, got ${all.length}`);
  assert.ok(res.groups.swim.length > 0 && res.groups.bottom.length > 0 && res.groups.algae.length > 0);
  for (const { sp, recCount } of all) {
    assert.notEqual(sp.id, 'tr_neon', 'Should not recommend species already in tank');
    assert.equal(SJ.checkSpeciesCompat(sp).level, 'ok', `Recommended ${sp.id} must be ok-compatible`);
    assert.ok(recCount >= 1);
  }
});

test('A full tank still gets suggestions: what could take the place of a species already in it (r380)', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  SJ.applySetupPreset('starter', true); SJ.calculateEcosystem();
  const before = JSON.stringify(SJ.state.stockCounts), cap = SJ.state.computed.effectiveCapacity;
  assert.equal(SJ.recommendTankmates(4).full, true);
  const res = SJ.recommendTankmates(4, 'all', 'tr_white_cloud'), all = [...res.groups.swim, ...res.groups.bottom, ...res.groups.algae];
  assert.equal(JSON.stringify(SJ.state.stockCounts), before, 'imagining a species away must not change the tank');
  assert.ok(!res.full && all.length > 0);
  for (const { sp, recCount } of all) {
    assert.ok(!['tr_white_cloud', 'wn_jp_medaka_youkihi'].includes(sp.id));
    const stock = { ...SJ.state.stockCounts, tr_white_cloud: 0, [sp.id]: recCount };
    const load = Object.entries(stock).reduce((s, [id, n]) => s + SJ.stockLoad(SJ.SPECIES.find(q => q.id === id)) * n, 0);
    assert.ok(load / cap <= 0.905, `${sp.id} x${recCount} must fit`);
  }
});

test('Salt bath, liquid dosing, water-change temperature drop, and TDS dilution math are accurate', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  SJ.applySetupPreset('starter', true);

  // 50L at 0.3% = 150g (30 tsp / 10 tbsp)
  const salt = SJ.calcSaltDose(50, 0.3);
  assert.equal(salt.grams, 150);
  assert.equal(salt.tsp, 30);
  assert.equal(salt.tbsp, 10);
  assert.ok(salt.warnings.length >= 1, 'Planted starter tank at 0.3% salt should warn about plants');

  // 60L at 5mL per 20L = 15mL (300 drops)
  const dose = SJ.calcLiquidDose(60, 5, 20);
  assert.equal(dose.ml, 15);
  assert.equal(dose.drops, 300);

  // 25C tank, 15C winter tap water, 30% change -> 22.0C (-3.0C, warn)
  const wcWarn = SJ.calcWaterChangeTemp(25, 15, 30);
  assert.equal(wcWarn.afterC, 22);
  assert.equal(wcWarn.deltaC, -3);
  assert.equal(wcWarn.level, 'warn');

  // 25C tank, 10C water, 40% change -> 19.0C (-6.0C, bad)
  const wcBad = SJ.calcWaterChangeTemp(25, 10, 40);
  assert.equal(wcBad.afterC, 19);
  assert.equal(wcBad.level, 'bad');

  // TDS 250 -> 175 with 0 TDS RO water on 100L -> exact 30% (30L), 1 safe step
  const tds = SJ.calcTdsMix(250, 175, 0, 100);
  assert.equal(tds.ok, true);
  assert.equal(tds.pct, 30);
  assert.equal(tds.changeL, 30);
  assert.equal(tds.safeSteps, 1);

  // TDS 300 -> 120 with 0 TDS RO water -> 60% single change, requires 3 safe 30% steps
  const tdsDeep = SJ.calcTdsMix(300, 120, 0, 100);
  assert.equal(tdsDeep.ok, true);
  assert.equal(tdsDeep.pct, 60);
  assert.equal(tdsDeep.safeSteps, 3);
});

test('Emergency troubleshooter links only to existing localized articles and renders cleanly', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  assert.equal(SJ.SYMPTOMS.length, 13);
  for (const sym of SJ.SYMPTOMS) {
    assert.ok(fs.existsSync(path.join(ROOT, sym.article)), `Missing ko article: ${sym.article}`);
    assert.ok(fs.existsSync(path.join(ROOT, 'en', sym.article)), `Missing en article: en/${sym.article}`);
    assert.ok(fs.existsSync(path.join(ROOT, 'ja', sym.article)), `Missing ja article: ja/${sym.article}`);
  }
  for (const tab of ['recommend', 'weight', 'calc', 'symptom']) {
    SJ.openToolsModal(tab);
  }
  SJ.renderTankWeightBox();
  assert.deepEqual(errors, [], `Uncaught errors while rendering toolkit tabs: ${JSON.stringify(errors)}`);
});

test('Young born in an unattended tank never fill it past what it can carry full-grown', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  for (const id of ['starter_live', 'intermediate_guppy']) {
    SJ.applySetupPreset(id, true);
    const n0 = SJ.state.computed.totalAnimals;
    for (let d = 0; d < 42; d++) SJ.advanceSimulationHours(24);
    assert.ok(SJ.state.computed.totalAnimals >= n0, `${id}: nobody lost`);
    assert.ok(SJ.state.computed.stockingPctAdult <= 105, `${id}: ${SJ.state.computed.stockingPctAdult}% full-grown`);
  }
  assert.deepEqual(errors, []);
});

test('Stocking is worded the same way everywhere: now, and full-grown where that differs', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  assert.equal(SJ.stockingText({ stockingPct: 32, stockingPctAdult: 89 }), '지금 32% · 다 자라면 89%');
  assert.equal(SJ.stockingText({ stockingPct: 60, stockingPctAdult: 62 }), '60%');
});

test('Search puts fitting names first, and a half-built tank knows its next step', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  assert.equal(SJ.searchRank(['베타 (하프문 수컷)', 'Betta'], '베타'), 0);
  assert.equal(SJ.searchRank(['토종 생이새우'], '생이새우'), 1);
  assert.equal(SJ.searchRank(['체리새우'], '달팽이'), 2);
  // first letters: the whole name, its start, a later word, inside it, not in the name
  assert.deepEqual([['쉬리'], ['살린'], ['토종 쉬리떼'], ['가시리'], ['베타']].map(n => SJ.searchRank(n, 'ㅅㄹ')), [-1, -1, 0.5, 1, 2]);
  assert.equal(SJ.searchRank(['붕어 (토종)'], 'ㅂㅇ'), -1);
  assert.equal(SJ.searchRank(['네온 테트라'], '네온ㅌ'), 0);
  Object.assign(SJ.state, { hardscapeItems: [], plantItems: [], plantCounts: {}, stockCounts: {}, substrateId: 'bare', selectedFilterIds: [], lightId: 'off' });
  assert.equal(SJ.guideResumeStep(), 1);
  SJ.state.selectedFilterIds = ['eheim_ac60'];
  SJ.recalcAndRenderAll(true);
  assert.equal(SJ.guideResumeStep(), 3);
  assert.equal(SJ.state.computed.isLightActuallyOn, false, 'the numbers still count the tank as unlit');
  assert.equal(SJ.tankShownLit(), true, 'but it is drawn bright while being set up');
  assert.deepEqual(errors, []);
});

test('A mussel stays in open bed, all but still, and never passes over a stone', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  SJ.state.stockCounts = { sh_kr_mussel: 6 };
  SJ.syncEntitiesWithStock();
  const f = SJ.state._floorNy = 0.87, W = SJ.getTankDims().w;
  const box = (x0, x1, top) => ({ cx: (x0 + x1) / 2, half: (x1 - x0) / 3, top, poly: [[x0, f], [x0, top], [x1, top], [x1, f]] });
  SJ.state._hardNorm = [box(0.3, 0.6, 0.6), box(0.7, 0.8, 0.85)];   // a boulder, and pebbles that are part of the bed
  SJ.updateEntities(1);
  const M = SJ.state.entities, x0 = M.map(e => e.nx), half = 3.5 / W;
  let crawled = 0;
  for (let i = 0; i < 36000; i++) {   // ten minutes
    SJ.updateEntities(1);
    if (i % 60 === 0) M.forEach(e => { assert.ok(e.nx <= 0.3 - half + 1e-6 || e.nx >= 0.6 + half - 1e-6, `on the stone at ${e.nx}`); assert.equal(e.surface, 'floor'); if (e.mode === 'crawl') crawled++; });
  }
  M.forEach((e, i) => assert.ok(Math.abs(e.nx - x0[i]) * W < 5.1, `${(Math.abs(e.nx - x0[i]) * W).toFixed(2)} cm in ten minutes`));
  assert.ok(crawled > 0, 'but it does move now and then');
  assert.deepEqual(errors, []);
});

test('Recommended layouts keep their own algae eaters: four weeks without care stay under 60%', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  for (const id of ['starter', 'beginner', 'w_japan', 'w_pygmy', 'w_creek', 'w_europe', 'w_australia', 'b_amazon', 'b_peat', 'b_wafrica', 'b_malawi']) {
    SJ.applySetupPreset(id, true); SJ.state.autoCare = false;
    for (const [sid, n] of Object.entries(SJ.state.stockCounts)) if (n > 0) assert.notEqual(SJ.checkSpeciesCompat(SJ.SPECIES.find(s => s.id === sid), { forAdd: false }).level, 'bad', `${id}: ${sid}`);
    assert.equal(SJ.stockDangers().length, 0, id);
    for (let d = 0; d < 28; d++) SJ.advanceSimulationHours(24);
    assert.ok(SJ.state.algaeLevel < 60, `${id}: ${Math.round(SJ.state.algaeLevel)}%`);
  }
});

test('Animals that must not share a tank are named until one is taken out, and the layers are not called balanced', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  SJ.applySetupPreset('starter', true);
  assert.deepEqual(Array.from(SJ.stockDangers(), d => d.sp.id), []);
  SJ.state.stockCounts.tr_oscar = 1; SJ.recalcAndRenderAll(true);
  assert.deepEqual(Array.from(SJ.stockDangers(), d => d.sp.id), ['tr_oscar'], 'the hunter is named once, not every fish it would eat');
  assert.match(SJ.calcZoneBalance().tip, /⛔/);
  SJ.state.stockCounts.tr_oscar = 0; SJ.recalcAndRenderAll(true);
  assert.equal(SJ.stockDangers().length, 0);
});

test('A tank kept in a slot is saved as it is when another replaces it, and undo brings its slot back', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  SJ.applySetupPreset('beginner', true);
  const slot = SJ.saveToSlot('거실');
  const neon = () => SJ.slotsLoad().slots.find(s => s.id === slot.id).data.stockCounts.tr_neon;
  SJ.state.stockCounts.tr_neon = 11; SJ.recalcAndRenderAll(true); SJ.historyCheckpoint();
  SJ.applySetupPreset('starter', true);
  assert.equal(neon(), 11);
  assert.equal(SJ.slotsLoad().activeId, null);
  SJ.historyStep(-1);
  assert.equal(SJ.slotsLoad().activeId, slot.id);
  assert.equal(SJ.state.stockCounts.tr_neon, 11);
  SJ.historyStep(1);
  assert.equal(SJ.slotsLoad().activeId, null, 'redo: the new tank is not the one of the slot');
  assert.equal(neon(), 11);
  // an emptied screen never wipes the slot
  SJ.historyStep(-1); SJ.setEmptyTank(); SJ.detachActiveSlot();
  assert.equal(neon(), 11);
});

test('A third meal in one day warns; a full tank is told to swap, not to add', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  SJ.applySetupPreset('beginner', true);
  for (let i = 0; i < 3; i++) { SJ.state.pellets = []; SJ.feedFish(); }
  assert.equal(SJ.state._fed.n, 3);
  SJ.advanceSimulationHours(24); SJ.state.pellets = []; SJ.feedFish();
  assert.equal(SJ.state._fed.n, 1);
  SJ.applySetupPreset('starter', true);
  assert.match(SJ.calcZoneBalance().tip, /자리가 거의 없어요/);
});

test('Turtles and axolotls are kept alone: nothing is suggested, and snails and larger fish carry a warning', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  const sp = (id) => SJ.SPECIES.find(s => s.id === id);
  SJ.applySetupPreset('t_starter', true);
  const r = SJ.recommendTankmates(6);
  assert.equal(r.solo.id, 'tt_common_musk');
  assert.equal(r.groups.swim.length + r.groups.bottom.length + r.groups.algae.length, 0);
  for (const id of ['sh_nerite', 'sh_horn_snail', 'tr_kribensis', 'tr_ancistrus']) assert.notEqual(SJ.checkSpeciesCompat(sp(id)).level, 'ok', id);
  SJ.state.stockCounts.sh_nerite = 5; SJ.recalcAndRenderAll(true);
  assert.match(SJ.calcZoneBalance().tip, /단독/);
  assert.match(SJ.checkSpeciesCompat(sp('tt_common_musk'), { forAdd: false }).reasons.map(x => x.text).join(), /네라이트/);
  SJ.applySetupPreset('beginner', true);
  assert.equal(SJ.recommendTankmates(6).solo, undefined);
});

test('Fixing all gear while building a tank adds a plain light, and only then', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  const bare = () => { SJ.applySetupPreset('beginner', true); Object.assign(SJ.state, { plantItems: [], plantCounts: {}, selectedFilterIds: [], lightId: 'off' }); SJ.recalcAndRenderAll(true); };
  bare(); SJ.state.guided = true; SJ.autoFixAllGearGaps();
  assert.equal(SJ.state.lightId, 'basic_led'); assert.ok(SJ.state.selectedFilterIds.length);
  bare(); SJ.state.guided = false; SJ.autoFixAllGearGaps();
  assert.equal(SJ.state.lightId, 'off', 'a light left off on purpose stays off');
});

test('Tetras that need a tank of their own to spawn do not breed in a community tank; easier ones still do', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  const rule = (id) => SJ.breedRule(SJ.SPECIES.find(s => s.id === id));
  for (const id of ['tr_cardinal', 'tr_neon', 'tr_green_neon', 'tr_rummynose', 'tr_bleeding_heart']) { assert.equal(rule(id).mode, 'none', id); assert.match(rule(id).why, /산성/); }
  for (const id of ['tr_ember', 'tr_zebra_danio', 'tr_white_cloud']) assert.equal(rule(id).mode, 'scatter', id);
  SJ.applySetupPreset('beginner', true); SJ.state.autoCare = false;
  const n = SJ.state.stockCounts.tr_cardinal;
  for (let d = 0; d < 112; d++) SJ.advanceSimulationHours(24);
  assert.ok(SJ.state.stockCounts.tr_cardinal <= n);
});

test('Korean particles follow the sound before them; other languages are left alone', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  const L = (s) => SJ.L(s, 'x(y)', 'z');
  assert.equal(L('네온 테트라을(를) 봐요'), '네온 테트라를 봐요');
  assert.equal(L('구피 외 2종을(를)'), '구피 외 2종을');
  assert.equal(L('베타 (수컷)와(과) 새우은(는)'), '베타 (수컷)과 새우는');
  assert.equal(L('작은 생물(구피)을(를)'), '작은 생물(구피)를');
  assert.equal(L('샴 알지이터 (SAE)을(를)'), '샴 알지이터 (SAE)를');
  assert.equal(L('"거실"은(는)'), '"거실"은');
  assert.equal(L('<b>오토싱</b>이(가)'), '<b>오토싱</b>이');
  assert.equal(L('소일(으)로, 모래(으)로, 흑사 블랙(으)로'), '소일로, 모래로, 흑사 블랙으로');
  assert.equal(L('"Tank"은(는)'), '"Tank"은(는)');
  SJ.state.lang = 'en'; assert.equal(L('가을(를)'), 'x(y)'); SJ.state.lang = 'ko';
});

test('Fast-forward gives the live clock back when it stops, only if it was on', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  const s = SJ.state;
  s.realTime = true; SJ.setFast(true); assert.equal(s.realTime, false); SJ.setFast(true); SJ.setFast(false);
  assert.equal(s.autoSim, false); assert.equal(s.realTime, true);
  s.realTime = false; SJ.setFast(true); SJ.setFast(false); assert.equal(s.realTime, false);
  assert.ok(Array.isArray(Array.from(SJ.advanceSimulationHours(24, true))));
});

test('What the guide warns about is warned about in the check, both ways round, and in the diagnosis', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  const s = SJ.state, sp = (id) => SJ.SPECIES.find(x => x.id === id);
  const put = (stock) => { SJ.setEmptyTank(); Object.assign(s, { tankPresetId: 'custom', customW: 120, customD: 50, customH: 50 }); s.stockCounts = stock; SJ.recalcAndRenderAll(true); };
  const says = (id, rx, opts) => Array.from(SJ.checkSpeciesCompat(sp(id), opts).reasons).some(r => r.level === 'warn' && rx.test(r.text));
  const diag = (rx) => Array.from(s.computed.diagnostics).some(d => d.level === 'warn' && rx.test(d.text));
  for (const [a, b, rx, dx] of [
    ['sh_kr_river_prawn', 'tr_neon', /잡아먹/, /징거미새우 사냥/], ['sh_kr_palaemon', 'sh_cherry', /잡아먹/, /줄새우 사냥/],
    ['kr_false_dace', 'tr_guppy_fancy', /지느러미/, /지느러미 뜯기/], ['tr_rosy_barb', 'tr_guppy_fancy', /지느러미/, /지느러미 뜯기/],
    ['tr_redeye_puffer', 'tr_neon', /물어뜯/, /복어 단독/], ['tr_pea_puffer', 'tr_neon', /물어뜯/, /복어 단독/], ['tr_dwarf_chain_loach', 'sh_cherry', /잡아먹/, /새우 포식/]]) {
    put({ [b]: 6 }); assert.ok(says(a, rx), `${a} added to ${b}`);
    put({ [a]: 1 }); assert.ok(says(b, rx), `${b} added to ${a}`);
    put({ [a]: 1, [b]: 6 }); assert.ok(diag(dx), `${a} with ${b}`);
  }
  put({ tr_neon: 6 }); assert.ok(!says('tr_amazon_puffer', /물어뜯/), 'the calm puffer is let be');
  put({ tr_blue_gourami: 2 }); s.fishSex = { tr_blue_gourami_0: 'm', tr_blue_gourami_1: 'f' }; SJ.recalcAndRenderAll(true); assert.ok(!diag(/구라미 수컷/)); assert.ok(says('tr_blue_gourami', /수컷/));
  s.fishSex.tr_blue_gourami_1 = 'm'; SJ.recalcAndRenderAll(true); assert.ok(diag(/구라미 수컷/));
});

test('Layers are called balanced only when they are, and the TDS mix says why a target is out of reach', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  SJ.applySetupPreset('beginner', true);
  const z = SJ.calcZoneBalance(); assert.equal(z.top, 0); assert.match(z.tip, /상층에서 지내는 생물은 없어요/);
  assert.match(SJ.calcTdsMix(100, 200, 50, 40).reason, /올리려면 새 물이 200보다 높아야/);
  assert.match(SJ.calcTdsMix(100, 200, 150, 40).reason, /200보다 높아야/);
  assert.match(SJ.calcTdsMix(300, 100, 150, 40).reason, /낮추려면 새 물이 100보다 낮아야/);
});

test('The guide and the simulator give the same temperature and pH', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  const h = fs.readFileSync(new URL('../guide.html', import.meta.url), 'utf8'); let n = 0;
  for (const [card, id] of h.matchAll(/<article class="card g" id="([^"]+)"[\s\S]*?<\/article>/g)) {
    const sp = SJ.SPECIES.find(x => x.id === id), num = (label) => (card.match(new RegExp(`<dt>${label}</dt><dd>([^<]*)`))?.[1].match(/[\d.]+/g) || []).slice(0, 2).map(Number);
    if (!sp || !num('pH').length) continue;
    n++; assert.deepEqual(num('pH'), Array.from(sp.ph), `${id} pH`); assert.deepEqual(num('수온'), Array.from(sp.temp), `${id} temperature`);
  }
  assert.ok(n > 150, String(n));
});

test('Photo finder: likeness leads, a trait read by itself weighs little, and an answer the visitor chose weighs more', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  const r = (sim, ...why) => ({ n: why.filter(w => w[1]).length, sim, why });
  const own = r(97, ['ratio', true], ['pat', false]), other = r(70, ['ratio', true], ['pat', true]);
  assert.ok(SJ.findRank(own, { pat: true }) > SJ.findRank(other, { pat: true }), 'a misread pattern does not bury the look-alike');
  assert.ok(SJ.findRank(r(75, ['pat', true])) > SJ.findRank(r(97, ['pat', false])), 'a pattern the visitor picked counts');
  assert.equal(SJ.findRank(r(null, ['pat', true], ['size', true], ['hab', false])), 2, 'without a photo each answer counts once');
});

test('A save that fails names the real reason: blocked by the browser, or no room left', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  assert.equal(typeof SJ.saveFailText, 'function');
  assert.equal(SJ.storageBlocked(), false);
  assert.equal(SJ.saveFailText('full', 'ko'), 'full');
  assert.deepEqual(errors, []);
});

test('Undo reaches back through every ready-made setup and redo returns, canister filters included', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  const ids = SJ.SETUP_PRESETS.map(p => p.id);
  const now = () => JSON.stringify([SJ.state.stockCounts, SJ.state.selectedFilterIds, SJ.state.filterPositions, SJ.state.tankPresetId]);
  SJ.setEmptyTank(); SJ.historyReset();
  const seen = [now()];
  ids.forEach(id => { SJ.applySetupPreset(id, true); SJ.recalcAndRenderAll(true); SJ.historyCheckpoint(); seen.push(now()); });
  // what drawing does to a canister filter
  const draw = () => SJ.state.selectedFilterIds.forEach(id => { if (SJ.FILTERS.find(f => f.id === id).type === 'canister') SJ.ensureCanisterPosKey(id); });
  for (let i = seen.length - 2; i >= 0; i--) { SJ.historyStep(-1); draw(); assert.equal(now(), seen[i], `undo to ${ids[i - 1] || 'empty'}`); }
  for (let i = 1; i < seen.length; i++) { SJ.historyStep(1); draw(); assert.equal(now(), seen[i], `redo to ${ids[i - 1]}`); }
});

test('Undo to another tank brings back its day, water and record; time passing is no step, and undo takes back only what was done by hand', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  const s = SJ.state;
  SJ.applySetupPreset('starter_live', true); SJ.historyReset();
  SJ.advanceSimulationHours(24 * 40); SJ.historyCheckpoint();
  const live = () => JSON.stringify([s.simDay, s.nitrate, s.filterClog, s.chemHistory, s.events, s.stockCounts, s.fishAge]);
  const mine = live(), day = s.simDay;
  assert.ok(day > 40 && s.nitrate > 10);
  SJ.applySetupPreset('advanced', true);
  assert.equal(s.simDay, 1);
  const other = live();
  SJ.historyStep(-1);
  assert.equal(live(), mine, 'the tank comes back as it was left');
  SJ.historyStep(1);
  assert.equal(live(), other);
  SJ.historyStep(-1);
  // an edit, then time: undo takes back the edit and leaves what time did
  const hs = s.hardscapeItems.length, molly = s.stockCounts.tr_black_molly;
  s.hardscapeItems.pop(); s.stockCounts.tr_black_molly = molly - 1; SJ.recalcAndRenderAll(true); SJ.historyCheckpoint();
  const age0 = s.fishAge.tr_platy_0;
  SJ.advanceSimulationHours(24 * 5); SJ.historyCheckpoint();
  const platy = s.stockCounts.tr_platy, mollyNow = s.stockCounts.tr_black_molly;
  SJ.historyStep(-1);
  assert.equal(s.hardscapeItems.length, hs);
  assert.equal(s.stockCounts.tr_black_molly, mollyNow + 1);
  assert.equal(s.stockCounts.tr_platy, platy);
  assert.equal(s.simDay, day + 5);
  assert.ok(s.fishAge.tr_platy_0 > age0 + 4.9, 'the fish stay as old as they are');
});

test('the card before adding and the diagnosis after it agree on plant eaters and shrimp hunters', async () => {
  const { SJ } = await bootAppInVm({ lang: 'ko' });
  const sp = (id) => SJ.SPECIES.find(s => s.id === id);
  SJ.applySetupPreset('b_wafrica', true);   // kribensis, soft and tough plants
  SJ.calculateEcosystem();
  assert.equal(SJ.checkSpeciesCompat(sp('sh_amano')).level, 'warn', 'kribensis take Amano shrimp');
  assert.ok(SJ.checkSpeciesCompat(sp('kr_crucian')).reasons.some(r => r.level === 'warn' && /연한 수초/.test(r.text)), 'a crucian carp eats soft plants');
  SJ.state.plantItems = SJ.state.plantItems.filter(i => !SJ.isSoftPlant(i.id));
  assert.ok(!SJ.checkSpeciesCompat(sp('kr_crucian')).reasons.some(r => /연한 수초/.test(r.text)), 'tough plants are fine');
  SJ.applySetupPreset('beginner', true);
  SJ.calculateEcosystem();
  assert.ok(!Object.values(SJ.recommendTankmates(9, 'all').groups).flat().some(q => q.sp.id === 'sh_kr_palaemon'), 'no lake prawn suggested beside neon tetras');
});

test('a gear button and a stone card say which residents the change would not suit, and looking changes nothing', async () => {
  const { SJ } = await bootAppInVm({ lang: 'ko' });
  const sp = (id) => SJ.SPECIES.find(s => s.id === id), s = SJ.state;
  SJ.applySetupPreset('n_bitterling', true); s.realTime = false; SJ.calculateEcosystem();
  const heater = s.heaterId, temp = s.computed.temp;
  assert.match(SJ.renderCompatDetailHTML(sp('tr_neon')), /적용하면 각시붕어[^<]*맞지 않아요/);
  assert.equal(s.heaterId, heater); assert.equal(s.computed.temp, temp);
  SJ.applySetupPreset('beginner', true); SJ.calculateEcosystem();
  const n = s.hardscapeItems.length, ph = s.computed.ph;
  assert.ok(SJ.checkItemFit('hardscape', 'st_seiryu', 'M').reasons.some(r => r.level === 'warn' && /카디널 테트라/.test(r.text)));
  assert.equal(SJ.checkItemFit('hardscape', 'st_ohko', 'M').level, 'ok');
  assert.equal(s.hardscapeItems.length, n); assert.equal(s.computed.ph, ph);
  // new sand takes room from the water: the forecast has to count it
  SJ.applySetupPreset('advanced', true); s.realTime = false; SJ.calculateEcosystem();
  const html = SJ.renderCompatDetailHTML(sp('tr_guppy'));
  if (/경고가 모두 사라져요/.test(html) && /data-fix-mode="all"/.test(html)) {
    SJ.applySpeciesFix('tr_guppy', 'all'); SJ.calculateEcosystem();
    assert.equal(SJ.checkSpeciesCompat(sp('tr_guppy')).level, 'ok');
  }
});

test('pump cards and CO2 notes agree with the diagnosis', async () => {
  const { SJ } = await bootAppInVm({ lang: 'ko' });
  const s = SJ.state, strong = () => s.computed.diagnostics.some(d => /수류가 너무 강합니다/.test(d.text));
  SJ.applySetupPreset('advanced', true); s.realTime = false;   // discus
  for (const power of [20, 70, 100]) for (const p of SJ.WAVE_PUMPS.filter(p => p.id !== 'none')) {
    s.wavePumpId = p.id; s.wavePump.power = power; SJ.calculateEcosystem();
    const [level, text] = SJ.waveFit(p);
    assert.equal(level === 'warn' && /너무 강함|이하로/.test(text), strong(), `${p.id} ${power}% ${text}`);
  }
  SJ.applySetupPreset('beginner', true); SJ.calculateEcosystem();   // a nerite wants pH 6.8 or more
  assert.match(SJ.co2NotesHTML(), /고압 이탄[^<]*네라이트[^<]*맞지 않아요/);
  assert.equal(s.co2Mode, 'none');
});

test('trim notes, tank size cards and the heatwave message', async () => {
  const { SJ } = await bootAppInVm({ lang: 'ko' });
  const s = SJ.state, trim = () => Array.from(s.computed.diagnostics).filter(d => /✂️/.test(d.text)).map(d => d.level);
  SJ.applySetupPreset('beginner', true); s.realTime = false;
  const tall = s.plantItems.filter(it => it.id === 'pl_hygrophila');
  assert.ok(tall.length > 0);
  tall[0].gr = 2.4; SJ.calculateEcosystem(); assert.deepEqual(trim(), ['info'], 'one tall plant is a mention');
  s.plantItems.forEach(it => { it.gr = 2.4; }); SJ.calculateEcosystem(); assert.deepEqual(trim(), ['warn'], 'all grown: trim');
  SJ.applySetupPreset('advanced', true); s.realTime = false; SJ.calculateEcosystem();   // discus in 120 cm
  const fit = (id) => SJ.tankSizeFit(SJ.TANK_PRESETS.find(t => t.id === id)).map(x => x[1]).join(' ');
  assert.match(fit('tank60'), /디스커스.*작음.*과밀/); assert.equal(fit('tank120'), ''); assert.equal(s.tankPresetId, 'tank120');
  // 35 °C room: 18 °C water would suit fewer of them than what the compressor chiller reaches
  SJ.applySetupPreset('w_australia', true); s.realTime = false; s.roomTemp = 35; SJ.recalcAndRenderAll(true); SJ.autoFixAllGearGaps(); SJ.calculateEcosystem();
  assert.notEqual(s.heaterId, 'chiller_18');
  // a cold room no listed heater suits: not 'nothing is missing'
  SJ.applySetupPreset('starter', true); s.realTime = false; s.roomTemp = 15; SJ.recalcAndRenderAll(true); SJ.autoFixAllGearGaps();
  assert.match(SJ.tempLeftText(), /낮아요 → 온도 조절형 히터로 22°C/);
});

test('fish pages keep and avoid the same company as the compatibility check', async () => {
  const { SJ } = await bootAppInVm({ lang: 'ko' });
  const { readFileSync, readdirSync } = await import('node:fs');
  const root = new URL('../', import.meta.url), s = SJ.state, sp = (id) => SJ.SPECIES.find(q => q.id === id);
  const page = (f) => readFileSync(new URL(f, root), 'utf8'), files = readdirSync(root).filter(f => /^fish-.*\.html$/.test(f));
  const idOf = Object.fromEntries(files.map(f => [f, page(f).match(/\?fish=([a-z0-9_]+)/)[1]]));
  // both ways round, in a big tank, leaving out what depends on the tank itself
  const clash = (a, b) => {
    const A = sp(a), B = sp(b), one = (x, y) => { SJ.setEmptyTank(); Object.assign(s, { tankPresetId: 'custom', customW: 150, customD: 60, customH: 60 }); s.stockCounts = { [x]: 6 }; SJ.recalcAndRenderAll(true); return Array.from(SJ.checkSpeciesCompat(sp(y)).reasons).some(r => r.level !== 'info' && (r.pair || /잡아먹|잡히|뜯|공격/.test(r.text))); };
    return A.temp[0] > B.temp[1] || B.temp[0] > A.temp[1] || one(a, b) || one(b, a);
  };
  const list = (h, from) => { const i = h.indexOf(from); if (i < 0) return []; const end = h.indexOf('<h2', i + 5); return [...h.slice(i, end).matchAll(/href="(fish-[a-z-]+\.html)"/g)].map(m => m[1]); };
  const wrong = []; let n = 0;
  for (const f of files) {
    for (const g of list(page(f), '<h2>함께 기르기 좋은 종')) { n++; if (clash(idOf[f], idOf[g])) wrong.push(`${f} recommends ${g}`); }
    for (const g of list(page(f), '<h2>함께 두면 안 되는 종')) { n++; if (!clash(idOf[f], idOf[g])) wrong.push(`${f} warns about ${g}`); }
    for (const l of ['en/', 'ja/']) { const same = (h) => [...h.matchAll(/<li><b><a href="(fish-[a-z-]+\.html)"/g)].map(m => m[1]).join(); if (same(page(l + f)) !== same(page(f))) wrong.push(`${l}${f} lists other animals`); }
  }
  assert.ok(n > 200, String(n)); assert.deepEqual(wrong, []);
});

test('the beginner fish guide asks for tanks the simulator does not call too small', async () => {
  const { SJ } = await bootAppInVm({ lang: 'ko' });
  const { readFileSync } = await import('node:fs');
  const s = SJ.state, read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  const small = (dim, id, n) => { SJ.setEmptyTank(); Object.assign(s, { realTime: false, tankPresetId: 'custom', customW: dim[0], customD: dim[1], customH: dim[2] }); s.stockCounts = { [id]: n };
    SJ.recalcAndRenderAll(true); SJ.calculateEcosystem(); return Array.from(s.computed.diagnostics).some(d => /warn|bad/.test(d.level) && /작습니다/.test(d.text)); };
  const T = { cube30: [30, 30, 30], 45: [45, 30, 30], 60: [60, 30, 36] };
  for (const l of ['', 'en/', 'ja/']) {
    const rows = read(l + 'article-beginner-fish.html').match(/<table.*?<\/table>/s)[0].match(/<tr><td>.*?<\/tr>/gs); let seen = 0;
    for (const r of rows) {
      const c = [...r.matchAll(/<td>(.*?)<\/td>/gs)].map(m => m[1]), f = c[0].match(/fish-[a-z-]+\.html/)?.[0]; if (!f) continue;
      const id = read(l + f).match(/\?fish=([a-z0-9_]+)/)[1], min = /^30/.test(c[4]) ? 'cube30' : c[4].match(/^(45|60)/)?.[1], max = c[3].match(/(\d+|—) \/ (\d+)/);
      if (!min || !max) continue; seen++;
      assert.ok(!small(T[min], id, 6), `${l}${f}: ${c[4]} is too small in the simulator`);
      assert.equal(max[1] === '—', small(T[45], id, 6), `${l}${f}: 45 cm`);
    }
    assert.ok(seen >= 8, l + ' rows ' + seen);
  }
});

test('algae and nitrate advice only names what the tank can take', async () => {
  const { SJ } = await bootAppInVm({ lang: 'ko' });
  const s = SJ.state, sp = (id) => SJ.SPECIES.find(q => q.id === id), names = { 오토싱: 'tr_otocinclus', 야마토새우: 'sh_amano', '네라이트 달팽이': 'sh_nerite' };
  let some = 0, none = 0;
  for (const p of SJ.SETUP_PRESETS) {
    SJ.applySetupPreset(p.id, true); Object.assign(s, { realTime: false, algaeLevel: 90, nitrate: 90, ammonia: 0, nitrite: 0 });
    SJ.recalcAndRenderAll(true); SJ.calculateEcosystem();
    const D = Array.from(s.computed.diagnostics).map(x => x.text), al = D.find(t => t.startsWith('유리벽 이끼')), no = D.find(t => t.startsWith('질산염')), turtle = Object.keys(s.stockCounts).some(id => s.stockCounts[id] > 0 && sp(id).cat === 'turtle');
    assert.ok(al && no, p.id);
    if (turtle) { assert.match(al, /거북이항/); assert.doesNotMatch(no, /수초/, p.id); continue; }
    for (const [ko, id] of Object.entries(names)) {
      const bad = Array.from(SJ.checkSpeciesCompat(sp(id)).reasons).some(r => r.level === 'bad' || r.level === 'warn');
      assert.equal(al.includes(ko), !bad, `${p.id}: ${ko} — ${al}`);
      if (bad) none++; else some++;
    }
    if (p.id === 'advanced_monster') assert.doesNotMatch(no, /수초/);
  }
  assert.ok(some > 10 && none > 10, `${some} ${none}`);
});

test('a share link opens the tank as it is: grown animals, grown plants, same stocking; links without ages still open', async () => {
  const { SJ } = await bootAppInVm({ lang: 'ko' });
  const s = SJ.state, look = () => { SJ.recalcAndRenderAll(true); const c = s.computed; return JSON.stringify([c.stockingPct, c.stockingPctAdult, c.netL, c.temp, s.stockCounts, s.plantItems.map(p => [p.id, p.size, Math.round((p.gr || 1) * 100), p.z ?? null, p.nz ?? null])]); };
  for (const p of SJ.SETUP_PRESETS) for (const days of [0, 60]) {
    SJ.applySetupPreset(p.id, true); s.realTime = false; if (days) { s.breeding = false; SJ.advanceSimulationHours(24 * days, true); }
    s.plantItems.forEach(i => { if (i.gr) i.gr = Math.round(i.gr * 100) / 100; if (typeof i.nz === 'number') i.nz = Math.round(i.nz * 1000) / 1000; });
    for (const k of Object.keys(s.fishAge)) s.fishAge[k] = Math.round(s.fishAge[k]);
    const was = look(), sent = JSON.parse(JSON.stringify(SJ.buildSharePayload()));
    SJ.applySetupPreset('starter', true); SJ.applySharePayload(sent); assert.equal(look(), was, `${p.id} day ${days}`);
  }
  SJ.applySetupPreset('starter_live', true); const old = SJ.buildSharePayload(); delete old.age; SJ.applySharePayload(old); SJ.recalcAndRenderAll(true);
  assert.ok(Object.values(s.fishAge).every(a => a === 0));
  SJ.applySharePayload({ ...old, age: { tr_platy: ['x', 1e9, null], nope: 5 }, p: [[SJ.PLANTS[0].id, 'M', 0.5, 0.8, 0, 0, 0, null, null, 1e9]] }); SJ.recalcAndRenderAll(true);
  assert.ok(Object.values(s.fishAge).every(a => a >= 0 && a <= 5000) && s.plantItems.length === 1 && s.plantItems[0].gr <= 2.4 && Number.isFinite(s.computed.stockingPct));
});

test('guides name the time button as it is on screen', () => {
  const files = ['', 'en/', 'ja/'].flatMap(d => fs.readdirSync(path.join(ROOT, d)).filter(f => /^article-.*\.html$/.test(f)).map(f => d + f));
  assert.ok(files.length > 30);
  for (const f of files) assert.doesNotMatch(fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/<[^>]*>/g, ''), /\+24 ?(시간|h\b|時間)/, f);
});

test('r412: the installed app opens on white, so a phone that puts the icon on a white plate shows no frame round it', () => {
  for (const f of ['manifest.webmanifest', 'en/manifest.webmanifest', 'ja/manifest.webmanifest']) {
    const m = JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
    assert.equal(m.background_color, '#ffffff', f);
    assert.ok(m.icons.some(i => i.purpose === 'maskable') && m.icons.some(i => i.purpose === 'any'), f + ' keeps both icon kinds');
    for (const i of m.icons) assert.ok(fs.existsSync(path.join(ROOT, i.src)), f + ' ' + i.src);
  }
});

test('r414: a browser without rounded boxes still draws them, and one that has them keeps its own', () => {
  const run = (P) => { const w = { CanvasRenderingContext2D: P }; new Function('window', 'module', fs.readFileSync(path.join(ROOT, 'app/namespace.js'), 'utf8'))(w, undefined); return P; };
  function Old() { this.pts = []; } for (const k of ['moveTo', 'lineTo', 'quadraticCurveTo']) Old.prototype[k] = function (...a) { this.pts.push(...a); }; Old.prototype.closePath = function () { this.closed = true; };
  const o = new (run(Old))(); o.roundRect(10, 20, 100, 40, 99); assert.ok(o.closed && o.pts.every(Number.isFinite));
  const xs = o.pts.filter((_, i) => i % 2 === 0), ys = o.pts.filter((_, i) => i % 2); assert.deepEqual([Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], [10, 110, 20, 60]);
  o.roundRect(0, 0, 10, 10, [1, 2, 3, 4]); o.roundRect(0, 0, 10, 10); assert.ok(o.pts.every(Number.isFinite));
  function New() {} const own = New.prototype.roundRect = () => 1; assert.equal(run(New).prototype.roundRect, own);
});

test('r415: every stone and wood of a setup or template has a front-to-back place, and the flat view and the layer buttons use it', () => {
  const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const f of ['app/data/presets.js', 'app/engine/ecosystem.js']) {
    const rows = [...rd(f).matchAll(/hard: (\[\[.*?\]\])/g)].flatMap(m => JSON.parse(m[1].replace(/'/g, '"')));
    assert.ok(rows.length > 20);
    for (const r of rows) { if (r[0] === 'tt_topper') continue; const nz = r[r.length - 1]; assert.ok(r.length >= 4 && nz >= 0.1 && nz <= 0.9, JSON.stringify(r)); }
  }
  assert.match(rd('app/render/tank.js'), /const footDrop = /);
  assert.match(rd('app/engine/ecosystem.js'), /depthFollow\(it, dir > 0/);
  assert.match(rd('app/features/view3d.js'), /place\.partSolids\(moveCards\), movedOut = place\.clearSolids/);
});

test('r416: a layer button on a tank without depths tells a plant where to stand, and going back to the usual order takes it away', () => {
  const src = fs.readFileSync(path.join(ROOT, 'app/engine/ecosystem.js'), 'utf8'), a = src.indexOf('  function depthFollow('), b = src.indexOf('  function reorderPlaced(');
  const none = { has: () => false }, make = (state) => new Function('state', 'TOP_IDS', 'FLOAT_IDS', 'SIDE_IDS', 'ATTACHED_PLANTS', 'PLANTS', src.slice(a, b) + 'return { depthFollow, depthReset };')(state, none, none, none, { has: (i) => i === 'tied' }, [{ id: 'pl', zone: 'mg' }, { id: 'fl', zone: 'fl' }]);
  const st = { id: 'st' }, wd = { id: 'dw' }, pl = { id: 'pl' }, fl = { id: 'fl' }, m = make({ hardscapeItems: [st, wd], plantItems: [pl, fl] });
  m.depthFollow(st, true); assert.equal(st.nz, undefined);   // stones follow the drawing order by themselves
  m.depthFollow(fl, true); assert.equal(fl.nz, undefined);
  m.depthFollow(pl, false); assert.ok(pl.nz < 0.3); m.depthReset(pl); assert.ok(!('nz' in pl) && !('nz0' in pl));
  st.nz = 0.4; wd.nz = 0.6; m.depthFollow(st, true, wd); assert.ok(st.nz > 0.6); m.depthReset(st); assert.equal(st.nz, 0.4);
});

test('r417: a piece just added, with no depth yet, is drawn in front of those before it', () => {
  const src = fs.readFileSync(path.join(ROOT, 'app/render/tank.js'), 'utf8'), a = src.indexOf('const zs = new Map(); let far') >= 0 ? src.indexOf('const zs = new Map(); let far') : src.indexOf('zs = new Map(); let far'), b = src.indexOf('forEach(([e], i) => { e.key = 2000 + i; });', a);
  assert.ok(a > 0 && b > a);
  const run = (nzs) => { const hs = nzs.map((nz, i) => ({ it: { nz }, key: 2000 + i })); new Function('hs', 'deep', 'let ' + src.slice(a, b) + 'forEach(([e], i) => { e.key = 2000 + i; });')(hs, (it) => (typeof it.nz === 'number' ? it.nz : null)); return hs.map((e, i) => [e.key, i]).sort((x, y) => x[0] - y[0]).map(x => x[1]); };
  assert.deepEqual(run([0.62, 0.4, undefined]), [1, 0, 2]); assert.deepEqual(run([0.62, undefined, undefined, 0.3]), [3, 0, 1, 2]); assert.deepEqual(run([0.3, undefined]), [0, 1]);
});

test('r418: the notebook, home cards and template cards keep to the width of the screen', () => {
  const css = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  assert.match(css, /\.care-body, \.care-plan-body, \.home-stock \{ grid-template-columns: minmax\(0, 1fr\); \}/);
  assert.match(css, /@media \(max-width: 560px\) \{ \.comp-tpls \{ grid-template-columns: minmax\(0, 1fr\); \} \}/);
  assert.ok(css.lastIndexOf('.comp-tpls {') > css.indexOf('.comp-tpls { display: grid'), 'the one-column rule comes after the general one');
});

test('r419: older browsers get findLast and findLastIndex, which the minus buttons use', () => {
  const src = fs.readFileSync(path.join(ROOT, 'app/namespace.js'), 'utf8'), a = src.indexOf("for (const [name, val] of [['findLastIndex'"), b = src.indexOf('// rounded boxes', a); assert.ok(a > 0 && b > a);
  const keep = ['findLastIndex', 'findLast'].map(k => [k, Object.getOwnPropertyDescriptor(Array.prototype, k)]);
  try {
    for (const [k] of keep) delete Array.prototype[k];
    new Function(src.slice(a, b))();
    assert.equal([1, 2, 1, 3].findLastIndex(x => x === 1), 2); assert.equal([].findLastIndex(() => true), -1); assert.equal([1, 2].findLastIndex(x => x > 5), -1);
    assert.equal([1, 2, 3].findLast(x => x < 3), 2); assert.equal([1].findLast(x => x > 5), undefined); assert.deepEqual(Object.keys([7]), ['0']);
  } finally { for (const [k, d] of keep) if (d) Object.defineProperty(Array.prototype, k, d); }
});

test('r420: weak flow from a clogged filter is answered with rinsing, not with another filter', () => {
  const src = fs.readFileSync(path.join(ROOT, 'app/engine/ecosystem.js'), 'utf8');
  const a = src.indexOf('function getTankGearGaps()'), g = src.slice(a, src.indexOf('stockingPct > 100', a)), rinse = g.indexOf('c.rinseForStream'), buy = g.indexOf('flowNeed(6);');
  assert.ok(rinse > 0 && buy > rinse, 'rinsing is considered before a stronger filter');
  assert.match(src, /targetTurnover - \(c\.ratedFlowLph \|\| c\.totalFlowLph\)/);
});

test('r426: the fish view is there for everyone, without an address of its own', () => {
  const src = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.doesNotMatch(src, /TRY_RIDE|fishview/);
  for (const c of ['v3-ride', 'v3-eye', 'v3-next']) assert.match(src, new RegExp(`<button type="button" class="${c}"`));
});

test('r422: on a phone the 3D view does not draw as often as the screen allows', () => {
  const src = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.match(src, /const gapNow = .*handheld.*1000 \/ 60 : 1000 \/ 30/);
  assert.match(src, /now - last < gapNow\(now\)/);
  assert.match(src, /t - shadowAt >= \(handheld \? 0\.095 : 0\.03\)/);
});

test('r423: in 3D two bodies do not share the same water, whatever their kinds', () => {
  const src = fs.readFileSync(path.join(ROOT, 'app/features/view3d-fish.js'), 'utf8'), v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.match(src, /all = \[\.\.\.list\][^\n]*giveWay\(dt\)/);
  assert.match(src, /for \(const g of all\) \{ if \(g === f \|\| \(sp\.schooling && g\.ent\.sp\.id === sp\.id\)\) continue;/);
  assert.match(v, /raw3 = crawl \? f\.gx : gx0;/, 'the lighter movement of slow phones makes room as well');
});

test('r424: seen through the eyes of a fish, the camera is put back as it was afterwards', () => {
  const src = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.match(src, /const rideOff = [^\n]*camera\.fov = 38; camera\.near = 1;/);
  assert.match(src, /if \(ride\.eye\) \{ eyeStep\(f, dt\); return; \}/);
});

test('every script of the app can be parsed', async () => {
  const vm = await import('node:vm'), walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.name === 'vendor' ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []);
  for (const f of walk(path.join(ROOT, 'app'))) assert.doesNotThrow(() => new vm.Script(fs.readFileSync(f, 'utf8'), { filename: f, importModuleDynamically: () => {} }), f);
});

test('r425: a closed 3D view is let go of whole', () => {
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8'), w = fs.readFileSync(path.join(ROOT, 'app/features/view3d-wood.js'), 'utf8');
  assert.match(v, /SJ\.View3dWood\.release\(\);[\s\S]{0,40}renderer\.dispose\(\)/, 'before the renderer goes');
  assert.match(v, /live = null; SJ\._view3d = null; ov\.remove\(\)/);
  const kept = [...w.matchAll(/^  let ([a-zA-Z]+Tex) = null(?:, ([a-zA-Z]+) = null)?;/gm)].flatMap(m => [m[1], m[2]]).filter(Boolean), rel = w.match(/const release = [^\n]*/)[0];
  assert.ok(kept.length >= 4); for (const k of [...kept, 'procTex']) assert.ok(rel.includes(k), k + ' outlives the view and must be released');
});

test('r427: the picture on the spec card is trimmed to the tank', () => {
  const src = fs.readFileSync(path.join(ROOT, 'app/features/share-buy.js'), 'utf8');
  assert.match(src, /return trimToTank\(snap\);/); assert.match(src, /catch \(_\) \{ return cv; \}/, 'the whole canvas if it cannot be read');
});

test('r428: the side fins of a 3D fish are round, rayed membranes, one picture for all and let go with the view', () => {
  const m = fs.readFileSync(path.join(ROOT, 'app/features/view3d-fishmodel.js'), 'utf8'), v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.match(m, /finPicture\(\)/); assert.ok(+m.match(/const N = (\d+), R = \d+, pv/)[1] >= 12, 'round enough close up'); assert.match(m, /setAttribute\('uv'/);
  assert.match(v, /finTex = keep\(texOf\(SJ\.View3dFishModel\.finPicture\(\)\)\)/, 'disposed with the renderer');
});

test('r429: Korean pages meant for search have descriptions of 80 characters or fewer (Naver)', () => {
  for (const f of fs.readdirSync(ROOT).filter(f => f.endsWith('.html'))) {
    const t = fs.readFileSync(path.join(ROOT, f), 'utf8'); if (/<meta name="robots"[^>]*noindex/.test(t)) continue;
    const g = (re) => t.match(re)?.[1] || '', d = g(/<meta name="description" content="([^"]*)"/), o = g(/<meta property="og:description" content="([^"]*)"/);
    assert.ok(d.length <= 80, `${f} ${d.length}`); assert.equal(o, d, f);
  }
});

test('r430: Naver\'s robot (Yeti) is known wherever search robots skip the opening, and people in the Naver app are not', () => {
  for (const f of ['index.html', 'en/index.html', 'ja/index.html', 'app/page.js', 'app/engine/ecosystem.js', 'stats.js']) {
    const all = [...fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/\/(bot\|[a-z|-]+)\/i\.test\(navigator\.userAgent/g)]; assert.ok(all.length, f);
    for (const [, src] of all) { const re = new RegExp(src, 'i');
      assert.ok(re.test('Mozilla/5.0 (compatible; Yeti/1.1; +https://naver.me/spd)'), f); assert.ok(re.test('Mozilla/5.0 (compatible; Daum/4.1; +http://cs.daum.net/ Daumoa/4.0)'), f);
      assert.ok(!re.test('Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 NAVER(inapp; search; 2000; 12.9.1; 17)'), f); }
  }
});

test('r430: leaves around the followed fish fade instead of being cut straight across', () => {
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.match(v, /max\(smoothstep\(sL - uSee\.w \* 0\.35, sL \+ uSee\.w \* 0\.5, sA\)/); assert.doesNotMatch(v, /sA > sL - uSee\.w \* 0\.35 \? 1\.0/);
});

test('r431: the two halves of every animal\'s body are closed along the outline', () => {
  const m = fs.readFileSync(path.join(ROOT, 'app/features/view3d-fishmodel.js'), 'utf8'), v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.match(m, /this\.seal\(canvas, pos, nx, ny, cell\);\s+front\.setAttribute/); assert.match(v, /View3dFishModel\?\.seal\(canvas, pos, nx, ny, cell\)/);
  // a disc 8 cells wide, bulging 2 cells: just outside its edge the near half has gone past the middle, so that both halves cross on the outline
  const n = 13, M = 8, w = (n - 1) * M, ctx = { drawImage() {}, getImageData: () => { const d = new Uint8Array(w * w * 4); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) if (Math.hypot(x - w / 2, y - w / 2) < 4.3 * M) d[(y * w + x) * 4 + 3] = 255; return { data: d }; } };
  const SJ = {}; new Function('window', 'document', m)({ __SJ: SJ }, { createElement: () => ({ getContext: () => ctx }) });
  const z = new Float32Array(n * n), at = (i, j) => Math.hypot(i - 6, j - 6); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) z[j * n + i] = at(i, j) < 4.3 ? 2 : 0;
  SJ.View3dFishModel.seal({}, { getZ: i => z[i], setZ: (i, q) => { z[i] = q; } }, n, n, 1);
  assert.equal(z[6 * n + 6], 2, 'the middle keeps its thickness'); const zi = z[6 * n + 10], zo = z[6 * n + 11]; assert.ok(zi > 0 && zo < 0, `${zi} ${zo}`);
  const cross = 4 + zi / (zi - zo); assert.ok(cross > 3.95 && cross <= 4.3, 'they meet on the outline: ' + cross); assert.equal(Math.abs(z[0]), 0);
});

test('r433: the installed app goes straight in, from the saved copy, and still finds a new release', () => {
  for (const f of ['index.html', 'en/index.html', 'ja/index.html']) { const t = fs.readFileSync(path.join(ROOT, f), 'utf8'); assert.match(t, /!force && \(navigator\.standalone === true \|\| .*display-mode: standalone.*return;/, f); assert.match(t, /version\.json\?t=/, f); }
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), h = {}, store = new Map([['/', 'saved']]); let net = 0;
  const cache = { match: async k => store.get(k), put: async (k, v) => { store.set(k, v); } };
  new Function('self', 'caches', 'fetch', 'Response', sw)({ location: { origin: 'https://x' }, addEventListener: (n, f) => { h[n] = f; } }, { open: async () => cache, match: async r => store.get(typeof r === 'string' ? r : new URL(r.url).pathname) }, async () => { net++; return { ok: true, redirected: false, type: 'basic', clone: () => 'fresh' }; }, class {});
  const go = async (url, cacheMode) => { let out; const w = []; h.fetch({ request: { method: 'GET', url, mode: 'navigate', cache: cacheMode }, respondWith: p => { out = p; }, waitUntil: p => w.push(p) }); const r = await out; await Promise.all(w); return r; };
  return (async () => { assert.equal(await go('https://x/', 'default'), 'saved'); assert.equal(net, 1); assert.equal(store.get('/'), 'fresh', 'the next opening has the new page');
    assert.equal((await go('https://x/', 'no-cache')).ok, true, 'a reload goes to the network'); store.set('/articles.html', 'old'); assert.equal((await go('https://x/articles.html', 'default')).ok, true, 'other pages: network first'); })();
});

test('r433: only fish move by wagging the tail, and every body keeps its own thickness', () => {
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8'), m = fs.readFileSync(path.join(ROOT, 'app/features/view3d-fishmodel.js'), 'utf8');
  assert.match(v, /shrimp: 'legs', crayfish: 'legs', turtle: 'row', snail: 'still', stingray: 'ray'/); assert.ok(!/sp\.category/.test(v), 'animals have cat, not category');
  assert.match(v, /shrimp\|crayfish.*View3dFishModel\?\.crust\?\.\(THREE, out/, 'shrimp and crayfish have a body of their own'); assert.match(m, /crust\(THREE, canvas, cray\)/);
  assert.match(v, /legs: `[^`]*`/); assert.ok(!/transformed\.z/.test(/legs: `([^`]*)`/.exec(v)[1]) && !/transformed\.z/.test(/row: `([^`]*)`/.exec(v)[1]), 'no sideways bend');
  const n = 25, M = 8, w = (n - 1) * M, ctx = { drawImage() {}, getImageData: () => { const d = new Uint8Array(w * w * 4); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) if (Math.hypot(x - w / 2, y - w / 2) < 10.3 * M) d[(y * w + x) * 4 + 3] = 255; return { data: d }; } };
  const SJ = {}; new Function('window', 'document', m)({ __SJ: SJ }, { createElement: () => ({ getContext: () => ctx }) });
  const z = new Float32Array(n * n).fill(8); SJ.View3dFishModel.seal({}, { getZ: i => z[i], setZ: (i, q) => { z[i] = q; } }, n, n, 1); assert.equal(z[12 * n + 12], 8, 'a thick body is not pressed flat'); assert.equal(z[12 * n + 18], 8);
});

test('r434: a fish is broadest ahead of its middle, and a turtle has a body of its own', () => {
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8'), m = fs.readFileSync(path.join(ROOT, 'app/features/view3d-fishmodel.js'), 'utf8');
  assert.match(m, /const tmpl = .*Math\.min\(0\.78, clamp\(/);   // no flat beak at the snout
  assert.match(v, /sp\.shape === 'turtle' && SJ\.View3dFishModel\?\.shell\?\.\(THREE, out(, sp\.id)?\)/); assert.match(m, /shell\(THREE, canvas(, id = '')?\)/);
  for (const k of [/const tmpl = .*Math\.PI \* \(1 - Math\.pow\(1 - u, ([\d.]+)\)\)/, /const wide = \(x\) => \{ if \(x < xp\).*Math\.PI \* \(1 - Math\.pow\(1 - u, ([\d.]+)\)\)/]) { const e = +k.exec(m)[1]; let best = 0, at = 0; for (let u = 0; u <= 1; u += 0.01) { const y = Math.sin(Math.PI * (1 - Math.pow(1 - u, e))); if (y > best) { best = y; at = u; } } assert.ok(at > 0.55 && at < 0.8, 'broadest at ' + at); }
});

test('r435: the wave runs from head to tail, resting animals keep still, a turtle shell stays rigid', () => {
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8'), m = fs.readFileSync(path.join(ROOT, 'app/features/view3d-fishmodel.js'), 'utf8'), css = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  const bend = v.slice(v.indexOf('const MOVES = {'), v.indexOf('const texFor = (sp)')); assert.doesNotMatch(bend, /uT( \* [\d.]+)? - position\.x/);
  assert.match(v, /long: \/\^\(eel\|weatherloach\)\$\//); assert.match(v, /\* f\.afl;/); assert.match(v, /0\.005 \+ Math\.max\(0\.04 \* f\.afl/);
  assert.match(v, /\(u\.long \? 'L' : ''\) \+ \(u\.paws \? 'W' : ''\) \+ \(u\.legs \? 'G' : ''\)/); assert.match(m, /setAttribute\('aLeg'/);
  assert.match(css, /body\.v3-open:not\(\.v3-turned\) \.toast\.note \{ top:/);
});

test('r436: plants in 3D take the photo colours, lighter towards the top, no two stems alike', () => {
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.match(v, /mix\(0\.84, 1\.12, sjH\) \* \(1\.0 \+ 0\.16 \* sjLv\)/); assert.match(v, /wallichii\|tuft_hairgrass/); assert.match(v, /tuft_hairgrass\/\.test\(LEAF3D\[id\]\?\.u \|\| ''\)\) for \(let k = 0; k < 3; k\+\+\) hi\[k\] = lo\[k\] \* 1\.3/);
  assert.match(v, /PHOTO \? '' : 'outgoingLight \+= diffuseColor\.rgb \* diffuseColor\.rgb/);
});

test('r437: the camera leaves the water with a basking turtle; plants do not glow with the lamp off', () => {
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.match(v, /ride\.dry = f\.m\.position\.y > surfY \+ \(was \? -0\.6 : 0\.6\)/); assert.match(v, /const dry = dryStep\(f\); if \(ride\.eye\)/); assert.match(v, /if \(ride\.dry\) rideP\.y = Math\.max\(/);
  assert.match(v, /\(lit \? Math\.min\(1, bright\) : 0\.1\)\.toFixed\(3\)/); assert.match(v, /'pal\|' \+ \(lit \? bright : 0\) \+ base/); assert.match(v, /\.rgb : uWater \* \(0\.3/);
});

test('r438: the lamp switched in the fish view keeps the fish that was followed', () => {
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8'), css = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  assert.match(v, /who = live\.riding\(\)\?\.id; live\.dispose\(\)/); assert.match(v, /v\.ride\(false, who\)/); assert.match(v, /if \(live !== was\) return;/);
  assert.match(css, /@media \(min-width: 350px\) \{ \.lang-compact \{ max-width: 108px; \} \}/);
});

test('r439: a page left open for days follows today; an old acclimation timer is let go', () => {
  const c = fs.readFileSync(path.join(ROOT, 'app/features/care.js'), 'utf8'), f = fs.readFileSync(path.join(ROOT, 'app/features/find.js'), 'utf8'), t = fs.readFileSync(path.join(ROOT, 'app/features/tools.js'), 'utf8');
  assert.match(c, /visibilitychange', \(\) => \{ if \(!document\.hidden\) careNewDay\(\); \}/); assert.match(c, /_careEditIdx < 0 && d\.value === was\) d\.value = now/); assert.match(c, /SJ\.findNewDay\?\.\(was, now\)/);
  assert.match(f, /function findNewDay\(was, now\)/); assert.match(f, /d\.date === was && !draftHasText\(d\)/);
  assert.match(t, /at: Date\.now\(\)/); assert.match(t, /Date\.now\(\) - since > 12 \* 3600e3/);
});

test('r440: another window\'s records move the one being corrected; a clock put right does not stop the tank', () => {
  const c = fs.readFileSync(path.join(ROOT, 'app/features/care.js'), 'utf8'), f = fs.readFileSync(path.join(ROOT, 'app/features/find.js'), 'utf8'), s = fs.readFileSync(path.join(ROOT, 'app/engine/simulation.js'), 'utf8');
  assert.match(c, /addEventListener\('storage', careOtherWindow\)/); assert.match(c, /JSON\.parse\(e\.oldValue\)\.log\[_careEditIdx\]/);
  assert.match(f, /e\.key === TAMEO_KEY && findState\.tab === 'log'/); assert.match(s, /if \(dh < 0\) \{ state\.lastRealTs = now; return; \}/);
});

test('r441: a < in a note is kept as a wide sign, never dropped; the notebook follows the tank opened in another window', () => {
  const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
  assert.match(rd('app/namespace.js'), /replace\(\/<\/g, '＜'\)\.replace\(\/>\/g, '＞'\)/);
  for (const f of ['care', 'find', 'slots']) assert.ok(!rd(`app/features/${f}.js`).includes("replace(/[<>]/g, '')"), f);
  assert.match(rd('app/features/care.js'), /JSON\.parse\(e\.oldValue\)\.activeId/);
});

test('r442: the photo tool reads the floor inside the marked tank, suggests one floor, and its message leaves the buttons free', () => {
  const s = fs.readFileSync(path.join(ROOT, 'app/features/photo.js'), 'utf8');
  assert.equal((s.match(/floorFromCrop\(\);/g) || []).length, 2); assert.match(s, /photo\.analysis\.subGuess = pr\.subGuess/);
  assert.match(s, /state\.substrateId !== a\.subGuess && !photo\.proposal/); assert.match(s, /classList\.add\('at-top'\)/);
});

test('r443: a long gap with the page open is told like one before opening it; slot dates follow the local clock', () => {
  const s = fs.readFileSync(path.join(ROOT, 'app/engine/simulation.js'), 'utf8'), l = fs.readFileSync(path.join(ROOT, 'app/features/slots.js'), 'utf8');
  assert.match(s, /if \(dh >= 0\.5\) \{ catchUpRealTime\(\);/); assert.match(s, /classList\.contains\('has-action'\)\) \{ setTimeout\(say, 500\)/);
  assert.match(l, /esc\(savedDay\(s\.savedAt\)\)/); assert.ok(!/savedAt \|\| ''\)\.slice/.test(l));
});

test('r444: a shared link pasted into an open tab is taken up', () => {
  const s = fs.readFileSync(path.join(ROOT, 'app/features/share-buy.js'), 'utf8'), u = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  assert.match(s, /addEventListener\('hashchange'/); assert.match(s, /if \(empty \|\| SJ\.isExampleTank\?\.\(\)\)/); assert.match(u, /SJ\.bindSharedLinks\(\);/);
});

test('r445: shortcuts go by the key\'s place under a Korean/Japanese keyboard and stay off behind the 3D view', () => {
  const u = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  const src = /SJ\.shortcutKey = (\(e\) => \{[\s\S]*?\n    \});/.exec(u)[1], f = new Function('return ' + src)();
  assert.equal(f({ key: 'ㄹ', code: 'KeyF' }), 'f'); assert.equal(f({ key: 'Process', code: 'KeyZ' }), 'z'); assert.equal(f({ key: 'A', code: 'KeyQ' }), 'a');
  assert.equal(f({ key: 'Delete', code: 'Delete' }), 'delete'); assert.equal(f({ key: 'Process', code: 'Slash', shiftKey: true }), '?'); assert.equal(f({}), '');
  assert.equal(u.split("document.querySelector('#view3d, #replaceConfirm, .modal-backdrop.open").length, 3);
});

test('r446: a message\'s undo button takes back its own step, not whatever came last', () => {
  const rd = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
  assert.match(rd('app/render/tank.js'), /function historyUndoer\(\)/);
  assert.equal(rd('app/features/photo.js').split('fn: SJ.historyUndoer()').length, 3);
  assert.match(rd('app/features/tools.js'), /const takeBack = SJ\.historyUndoer\(\);/);
  for (const f of ['photo', 'tools']) assert.ok(!rd(`app/features/${f}.js`).includes('historyStep?.(-1)'));
});

test('r447: opening a saved tank over one kept in no slot can be undone', () => {
  const s = fs.readFileSync(path.join(ROOT, 'app/features/slots.js'), 'utf8');
  assert.match(s, /if \(loose\) \{ try \{ SJ\.historyNewTank\?\.\(null\); \}/); assert.match(s, /loose \? historyCheckpoint : \(SJ\.historyReset/); assert.match(s, /앞의 어항은 ↶로/);
});

test('r448: the zoom follows how far the wheel or trackpad was turned', () => {
  const s = fs.readFileSync(path.join(ROOT, 'app/namespace.js'), 'utf8');
  const f = new Function('return ' + /const wheelTurn = (\(e\) => \{[\s\S]*?\n  \});/.exec(s)[1])();
  assert.equal(f({ deltaY: 100 }), 1); assert.equal(f({ deltaY: -120 }), -1); assert.equal(f({ deltaY: 4 }), 0.04); assert.equal(f({ deltaY: 3, deltaMode: 1 }), 1);
  assert.equal(f({ deltaX: 30, deltaY: 0 }), 0); assert.equal(f({ deltaX: 30, deltaY: 5 }), 0); assert.equal(f({ deltaY: -6, ctrlKey: true }), -0.5);
  for (const n of ['ui', 'view3d']) assert.match(fs.readFileSync(path.join(ROOT, `app/features/${n}.js`), 'utf8'), /SJ\.wheelTurn\(e\)/);
});

test('r449: a choice from a list box is a step of undo by itself', () => {
  const s = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  assert.match(s, /addEventListener\('input', \(e\) => \{ if \(e\.target\.tagName === 'SELECT'\) setTimeout\(historyCheckpoint, 0\); \}, true\)/);
});

test('r450: picking a place for a top filter or sump is not thrown away', () => {
  const s = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  assert.match(s, /if \(e\.target\.dataset\.filterPos\.includes\('_pos_'\)\) delete state\.filterPositions\[/);
  assert.doesNotMatch(s, /\n\s+delete state\.filterPositions\[e\.target\.dataset\.filterPos\.replace/);
});

test('r451: turtles keep one leg per corner, the wave pump turns, plants before a followed fish only thin', () => {
  const m = fs.readFileSync(path.join(ROOT, 'app/features/view3d-fishmodel.js'), 'utf8');
  assert.match(m, /if \(drop\[p\] \|\| drop\[q\] \|\| drop\[s\]\) continue;/);
  assert.match(fs.readFileSync(path.join(ROOT, 'app/features/view3d-gear.js'), 'utf8'), /out\.spins\.push\(\{ o: prop, d \}\)/);
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.match(v, /for \(const s of gearOut\.spins \|\| \[\]\) s\.o\.rotation\.x \+= dt \*/);
  assert.match(v, /sK = max\(sK, 0\.45\); sK = min\(sK, smoothstep\(2\.5, 6\.0, length\(sP\)\)\);/);
});

test('r452: a ray lies flat in 3D', () => {
  assert.match(fs.readFileSync(path.join(ROOT, 'app/features/view3d-fishmodel.js'), 'utf8'), /ray\(THREE, canvas\) \{[\s\S]*?top\.rotateX\(-Math\.PI \/ 2\)[\s\S]*?lie: 0\.065/);
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.match(v, /sp\.shape === 'stingray' && SJ\.View3dFishModel\?\.ray\?\.\(THREE, out\)/);
  assert.match(v, /tx\.lie \? 'rayFlat' : gaitOf\(sp\)/); assert.match(v, /rayFlat: `/); assert.match(v, /tx\.lie \|\| tx\.asp/);
});

test('r453: in 3D a top filter pours where its outflow is set', () => {
  assert.match(fs.readFileSync(path.join(ROOT, 'app/render/tank.js'), 'utf8'), /t: 'overhead', x: px, bot: ohBot, out: \(state\.filterPositions\.overhead_outflow === 'left'/);
  const g = fs.readFileSync(path.join(ROOT, 'app/features/view3d-gear.js'), 'utf8');
  assert.match(g, /const fx = g\.out != null \?/); assert.match(g, /out\.falls\.push\(\{ x: fx,/); assert.doesNotMatch(g, /falls\.push\(\{ x: -x \* 0\.6, z: -D \/ 2 \+ td \* 0\.7/);
});

test('r454: in 3D the wave pump is tipped the way it is aimed', () => {
  assert.match(fs.readFileSync(path.join(ROOT, 'app/render/tank.js'), 'utf8'), /t: 'wave', x: wg\.x, y: wg\.y, dir: wg\.dir, dy: wg\.dy \}/);
  const g = fs.readFileSync(path.join(ROOT, 'app/features/view3d-gear.js'), 'utf8');
  assert.match(g, /head\.rotation\.z = -d \* Math\.asin\(tip\)/); assert.match(g, /dy: g\.dy == null \? 0\.04 : -tip/);
});

test('r455: 3D sump return, a ray pale underneath with a thin tail, turtle legs with thickness', () => {
  assert.match(fs.readFileSync(path.join(ROOT, 'app/render/tank.js'), 'utf8'), /t: 'sump', x: bx, w: bw, comb, bot, outR, ry \}/);
  assert.match(fs.readFileSync(path.join(ROOT, 'app/features/view3d-gear.js'), 'utf8'), /if \(g\.ry != null\) \{/);
  const m = fs.readFileSync(path.join(ROOT, 'app/features/view3d-fishmodel.js'), 'utf8');
  assert.match(m, /setAttribute\('aPale'/); assert.match(m, /only the disc is widened/); assert.match(m, /const inV = \(v\) =>/);
  assert.match(fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8'), /mix\(diffuseColor\.rgb, diffuse \* vPale\.rgb, vPale\.a\)/);
});

test('r456: a turtle is closed underneath and behind', () => {
  const m = fs.readFileSync(path.join(ROOT, 'app/features/view3d-fishmodel.js'), 'utf8');
  assert.match(m, /const B = new Float32Array\(nx\)/); assert.match(m, /const T = new Float32Array\(nx\)/); assert.match(m, /a thin tail stays where it is/);
  assert.doesNotMatch(m, /_dbg/);
});

test('r457: turtles give way to each other in 3D', () => {
  assert.match(fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8'), /f\.turt = \/\^tt_\/\.test\(sp\.id\) \|\| sp\.cat === 'turtle';/);
  assert.match(fs.readFileSync(path.join(ROOT, 'app/features/view3d-fish.js'), 'utf8'), /a\.floor \|\| a\.turt \? 1 : 0, rb = b\.sw \? 2 : b\.floor \|\| b\.turt \? 1 : 0/);
});

test('r458: turtle shell: pattern spread over the dome, a rounded back, the plate tucked up in front', () => {
  const m = fs.readFileSync(path.join(ROOT, 'app/features/view3d-fishmodel.js'), 'utf8');
  assert.match(m, /across = Math\.pow\(1 - Math\.pow\(e, 1\.7\), 1 \/ 1\.7\)/); assert.match(m, /uvs\.setY\(v, 1 - \(tp \+ st \* \(bel - tp\)\) \/ \(ny - 1\)\)/); assert.match(m, /under the chin it tucks up into the shell/);
});

test('r459: a turtle has a belly plate with its plates and its own pale tone', () => {
  const m = fs.readFileSync(path.join(ROOT, 'app/features/view3d-fishmodel.js'), 'utf8');
  assert.match(m, /pale\.push\(tone\[0\] \* k, tone\[1\] \* k, tone\[2\] \* k, 1\)/); assert.match(m, /back\.setAttribute\('aPale'/); assert.match(m, /out\.setAttribute\('aPale'/);
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.match(v, /if \(u\.gait === 'rayFlat' \|\| u\.pale\)/); assert.match(v, /\(u\.pale \? 'P' : ''\)/);
});

test('r460: undo kept over a reload, narrow header, flat ray on weak phones, turtle seam and belly by kind', () => {
  const t = fs.readFileSync(path.join(ROOT, 'app/render/tank.js'), 'utf8');
  assert.match(t, /function historyStash\(\)/); assert.match(t, /function historyRestore\(\)/); assert.match(t, /o\.tank !== histTankKey\(\)/); assert.match(t, /window\.addEventListener\('pagehide', historyStash\)/);
  assert.match(fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8'), /@media \(max-width: 349\.98px\) \{ \.brand-meaning \{ display: none; \}/);
  assert.match(fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8'), /if \(!lowEnd \|\| sp\.shape === 'stingray'\) return true;/);
  const m = fs.readFileSync(path.join(ROOT, 'app/features/view3d-fishmodel.js'), 'utf8');
  assert.match(m, /shell\(THREE, canvas, id = ''\)/); assert.match(m, /soft = \/softshell\/\.test\(id\)/); assert.match(m, /0\.07 \* wide\(i\) \/ Wm/);
});

test('r461: fullscreen light panel in view and its chip, brighter 3D plants, sump return, undo over a language switch', () => {
  const e = fs.readFileSync(path.join(ROOT, 'app/engine/ecosystem.js'), 'utf8'), u = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  assert.match(e, /closest\?\.\('\.fs-sheet-body'\); if \(sb\) sb\.scrollTop = /);
  assert.match(u, /recalcAndRenderAll\(false\);\s*renderFsHud\(\);/); assert.match(u, /updateAllDisplays\(\); renderFsHud\(\);/);
  assert.match(fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8'), /const LIKE = 0\.96;/);
  assert.match(fs.readFileSync(path.join(ROOT, 'app/features/view3d-gear.js'), 'utf8'), /0\.8, grey, 1\.9\); tube\(/);
  assert.match(fs.readFileSync(path.join(ROOT, 'app/render/tank.js'), 'utf8'), /histPage = \(\) => location\.pathname\.replace\(\/\^\\\/\(en\|ja\)\\\/\/, '\/'\)/);
});

test('r462: fullscreen on small phones keeps the sheet beside the tank', () => {
  const e = fs.readFileSync(path.join(ROOT, 'app/engine/ecosystem.js'), 'utf8');
  assert.match(e, /const side = W >= 540 && W >= H \* 1\.25;/); assert.match(e, /Math\.max\(Math\.min\(300, W \* 0\.52\), W \* 0\.44\)/);
});

test('r463: the photo and details buttons do not pop up when a care panel opens', () => {
  const c = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  assert.match(c, /@media \(max-width: 1099px\) \{ body:not\(\.in-shop\) #btnTankInfo, body:not\(\.in-shop\) #btnPhoto \{ display: none; \} \}/);
  assert.doesNotMatch(c, /:not\(\.care-panel\) #btnTankInfo/);
});

test('r464: a picked item and a care panel do not cover each other', () => {
  const e = fs.readFileSync(path.join(ROOT, 'app/engine/ecosystem.js'), 'utf8'), ph = fs.readFileSync(path.join(ROOT, 'app/features/photo.js'), 'utf8');
  assert.match(e, /if \(id && !fsOn\(\) && \(state\.selectedUid \|\| state\.selectedFishId \|\| state\._multi\)\)/);
  assert.match(ph, /classList\.contains\('care-panel'\) && !document\.body\.classList\.contains\('tank-full'\)/); assert.match(ph, /SJ\.openCarePanel\?\.\(null\)/);
});

test('r465: a slot name cut at 32 does not end in half an emoji', () => {
  const s = fs.readFileSync(path.join(ROOT, 'app/features/slots.js'), 'utf8');
  assert.equal((s.match(/\.slice\(0, 32\)\.replace\(\/\[\\uD800-\\uDBFF\]\$\/, ''\)/g) || []).length, 2);
});

test('r466: a share link is limited, and its card shows what will be opened', () => {
  const s = fs.readFileSync(path.join(ROOT, 'app/features/share-buy.js'), 'utf8');
  assert.match(s, /const SHARE_MAX_PLANTS = 400, SHARE_MAX_DECOR = 200;/);
  assert.match(s, /\.slice\(0, SHARE_MAX_PLANTS\)\.map\(unpack\('pl'\)\)/); assert.match(s, /\.slice\(0, SHARE_MAX_DECOR\)\.map\(unpack\('hs'\)\)/);
  const sum = s.slice(s.indexOf('function shareSummary'), s.indexOf('function applySharePayload'));
  assert.match(sum, /Math\.min\(200, Math\.max\(1, Math\.round\(Number\(n\)\)\)\)/);
});

test('r467: damaged saved numbers are pulled back in before a tank is opened', () => {
  const u = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8'), s = fs.readFileSync(path.join(ROOT, 'app/features/slots.js'), 'utf8');
  assert.match(u, /const SAVED_RANGE = \{/); assert.match(u, /data = cleanSavedData\(data\);/);
  for (const k of ['substrateDepthCm', 'substrateShapeCm', 'algaeLevel', 'simHour', 'simDay', 'waterLevel']) assert.match(u.slice(u.indexOf('const SAVED_RANGE'), u.indexOf('function cleanSavedData')), new RegExp(k + ': \\['));
  assert.match(u, /out\[id\] = Math\.min\(500, v\)/);
  assert.match(s, /const nPl = Array\.isArray\(data\.plantItems\) \? data\.plantItems\.length : 0;/);
});

test('r468: damaged lists inside a saved tank are cleaned; fry ages below zero are kept', () => {
  const u = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8'); const c = u.slice(u.indexOf('function cleanSavedData'), u.indexOf('function applySavedData'));
  assert.match(c, /const ITEM_RANGE = \{ nx: \[0, 1\], ny: \[0, 1\.1\], nz: \[0, 1\], gr: \[0\.2, 3\], rot: \[-180, 180\] \};/);
  assert.match(c, /d\.plantItems = items\(d\.plantItems, PLANTS, 'pl'\)/); assert.match(c, /d\.hardscapeItems = items\(d\.hardscapeItems, HARDSCAPES, 'hs'\)/);
  assert.match(c, /word\(e\.type\) && \(e\.id == null \|\| word\(e\.id\)\) && \(e\.t == null \|\| word\(e\.t\)\)/);
  assert.match(c, /numMap\('fishAge', -1e4, 1e5\)/);
});

test('r469: simple home — one card, the rest put away until "all features"', () => {
  const u = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8'), c = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8'), h = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.match(h, /<div id="simpleCard" class="simple-card" hidden><\/div>/); assert.match(h, /<button id="btnSimpleHome" type="button" class="sh-back"><\/button>/);
  assert.match(u, /if \(hm === 'new'\) \{ localStorage\.setItem\('aq_home', 'simple'\);/); assert.match(u, /return v === 'simple' \|\| \(v !== 'full' && SIMPLE_DEFAULT\);/);
  for (const k of ['lv1', 'lv2', 'presets', 'keep', 'resume', 'layout', 'view', 'go', 'full']) assert.match(u, new RegExp(`data-sh="${k}"`));
  assert.match(u, /isTankEmpty\(\) && !simpleOn\(\)/);
  assert.match(u, /function startTour\(key, steps\) \{\n    if \(tour \|\| !simpleOn\(\) \|\| tourSeen\(key\)/); assert.match(u, /startTour\('done', TOURS\.done\(\)\)/); assert.match(c, /\.tour-hand \{/);
  assert.match(c, /body\.sh-start:not\(\.in-shop\) \.top-pinned-shell \{ display: none; \}/);
  assert.match(c, /body\.sh-on:not\(\.in-shop\):not\(\.tank-full\) :is\(#btnUndo:disabled/);
  assert.doesNotMatch(c.slice(c.indexOf('body.sh-on:not(.in-shop):not(.tank-full) :is('), c.indexOf('@media (min-width: 560px) { .sh-grid')), /#homeIntro/);   // the page's own text stays for readers and search engines
});

test('r470: simple home — the rest is entered by kind; the simulation tools show only inside their category', () => {
  const u = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8'), c = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  for (const id of ['sim', 'prep', 'find', 'save']) assert.match(u, new RegExp(`\\{ id: '${id}', ico:`));
  assert.match(u, /document\.body\.classList\.toggle\('sh-sim', shView === 'sim'\);/);
  assert.match(u, /state\.hardscapeItems\.length, example, shView[,\]]/);
  assert.match(c, /body\.sh-on:not\(\.sh-sim\):not\(\.in-shop\):not\(\.tank-full\) :is\(\.tank-status, \.tank-actions, #careCard\) \{ display: none !important; \}/);
});

test('r471: simple home — two ways to start, then the tank with three buttons (edit, simulation, more)', () => {
  const u = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  assert.doesNotMatch(u, /data-sh="lv3"|data-sh="big"|data-sh="fish"/);
  assert.match(u, /data-sh="view" data-view="sim"><b>🧪/); assert.match(u, /data-sh="view" data-view="more"><b>☰/);
  assert.match(u, /SH_CATS\(\)\.filter\(c => c\.id !== 'sim'\)/);
});

test('r472: the simple home is the default; every screen of it has a first-time tour', () => {
  const u = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  assert.match(u, /const SIMPLE_DEFAULT = true;/); assert.match(u, /else if \(hm === 'old'\) localStorage\.setItem\('aq_home', 'full'\);/);
  for (const k of ['done', 'sim', 'shop', 'more', 'prep', 'find', 'save']) assert.match(u, new RegExp(`\\n    ${k}: \\(\\) => \\[`));
  assert.match(u, /data-sh="replay"/);
});

test('r473: tours for pop-ups, full screen and 3D; a tour runs only while its screen is in front', () => {
  const u = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  for (const k of ['preset', 'list', 'tools', 'findm', 'slots', 'share', 'full', 'v3']) { assert.match(u, new RegExp(`\\n    ${k}: \\(\\) => \\[`)); assert.match(u, new RegExp(`const TOUR_KEYS = \\[[^\\]]*'${k}'`)); }
  assert.match(u, /const tourBusy = \(key\) => tourContext\(\) !== key;/);
  assert.match(u, /const tourFind = \(sel\) => \[\.\.\.document\.querySelectorAll\(sel\)\]\.find\(t => t\.getClientRects\(\)\.length/);
  assert.match(u, /if \(!tour\.shown\) tour\.key = '';/); assert.match(u, /el\.style\.transform = 'rotate\(90deg\)';/);
  assert.match(u, /document\.addEventListener\('click', tourAuto\);/);
});

test('r474: a tour ends only by Next / Skip / Esc — taps elsewhere are held by a see-through sheet', () => {
  const u = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8'), c = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  assert.doesNotMatch(u, /tourOutside/); assert.match(u, /veil\.className = 'tour-veil';/); assert.match(u, /tour\.veil\.remove\(\);/);
  assert.match(c, /\.tour-veil \{ position: fixed; inset: 0; z-index: 3999;/);
});

test('r475: simple home — the back button walks up its levels; a tour leaves with its screen', () => {
  const u = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  assert.match(u, /\+ \(cl\.contains\('sh-view'\) \? 1 : 0\) \+ \(cl\.contains\('sh-view2'\) \? 1 : 0\);/);
  assert.match(u, /else if \(cl\.contains\('sh-view'\)\) SJ\.shViewBack\(\);/);
  assert.match(u, /if \(tourContext\(\) !== tour\.ctx\) \{ tour\.key = ''; tourEnd\(\); \} else tourShow\(tour\.i\);/);
  assert.match(u, /tour\.watch = setInterval\(/); assert.match(u, /clearInterval\(tour\.watch\);/);
  assert.match(u, /if \(shView !== 'sim' && document\.body\.classList\.contains\('care-panel'\)\) SJ\.openCarePanel\?\.\(null\);/);
});

test('r476: every setup tab (tank, substrate, gear, plants & rocks, livestock) has its own first-time tour', () => {
  const u = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  for (const k of ['tab_tank', 'tab_substrate', 'tab_gear', 'tab_layout', 'tab_fish']) { assert.match(u, new RegExp(`\\n    ${k}: \\(\\) => \\[`)); assert.match(u, new RegExp(`const TOUR_KEYS = \\[[^\\]]*'${k}'`)); }
  assert.match(u, /const t = 'tab_' \+ state\.mainTab; return !tourSeen\('shop'\) \|\| !TOURS\[t\] \? 'shop' : t;/);
});

test('r477: the simple-home card uses the theme surface (readable in the dark theme)', () => {
  const c = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8'), e = fs.readFileSync(path.join(ROOT, 'app/engine/ecosystem.js'), 'utf8');
  assert.match(c, /\.simple-card \{[^}]*background: var\(--panel\); color: var\(--text\); \}/); assert.doesNotMatch(c, /var\(--card,/);
  assert.match(e, /document\.body\.classList\.contains\('sh-on'\) \? `<button type="button" data-guide-done="1">/);
});

test('r478: 3D — a bottom fish going up for air keeps one path; the pitch does not depend on which way it faces', () => {
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.match(v, /const air = e\.mode === 'gulp';/); assert.match(v, /const crawl = !!\(f\.pf && e\.habit && \(air \|\| Math\.abs\(e\.tilt \|\| 0\) < 0\.5\)\);/);
  assert.match(v, /if \(crawl\) f\.m\.rotation\.set\(0, yawOut \+ blY, f\.pit\); else f\.m\.rotation\.set\(f\.lean \* 0\.25 \* turning, yawOut \+ blY, f\.pit\);/);
  assert.doesNotMatch(v, /e\.tilt \|\| 0\) \* 0\.6 \* (f\.face|Math\.cos\(yaw\))/);
});

test('r479: 3D — a bottom fish goes round a tall thing or swims up it; it never appears on top in one frame', () => {
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.match(v, /if \(top != null && foot != null && e\.surface !== 'rock' && !air && top - foot > stepUp\)/);
  assert.match(v, /const tall = f\.y3 != null && tgt - f\.y3 > Math\.max\(len \* 0\.8, 2\.5\);/);
  assert.match(v, /tall \? f\.y3 \+ Math\.min\(tgt - f\.y3, len \* 6 \* dt\)/);
});

test('r480: simple home — My tank says when the filter or light is still missing, with a button to choose it', () => {
  const u = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8'), e = fs.readFileSync(path.join(ROOT, 'app/engine/ecosystem.js'), 'utf8');
  assert.match(e, /guideResumeStep, guideMissing, openGearFor,/);
  assert.match(u, /const miss = mode === 'done' \? \(SJ\.guideMissing\?\.\(\) \|\| \[\]\) : \[\];/); assert.match(u, /class="sh-opt sh-miss"/);
  assert.match(u, /if \(act === 'gear'\) \{ SJ\.openGearFor\?\.\(b\.dataset\.step\);/);
});

test('r481: 3D — a bottom fish changing between floor and water/glass placement carries on from where it is drawn', () => {
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.match(v, /kind = crawl \? 2 : [^;]*, swap = f\.wasKind != null && f\.wasKind !== kind && !!e\.habit; f\.wasKind = kind;/);
  assert.match(v, /if \(swap && crawl\) \{ f\.gx = f\.m\.position\.x; f\.yaw3 = f\.m\.rotation\.y; f\.y3 = f\.m\.position\.y; \}/);
  assert.match(v, /f\.bl = \{ x: f\.m\.position\.x - xx, y: f\.m\.position\.y - yb, yaw: dyw, k: 1, d: 0 \};/);
});

test('r482: Japanese search reads hiragana as katakana (app and content pages); Tab stays inside a tour tip', () => {
  const n = fs.readFileSync(path.join(ROOT, 'app/namespace.js'), 'utf8'), pg = fs.readFileSync(path.join(ROOT, 'app/page.js'), 'utf8'), u = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  assert.match(n, /toLowerCase\(\)\.replace\(\/\[\\u3041-\\u3096\]\/g, ch => String\.fromCharCode\(ch\.charCodeAt\(0\) \+ 0x60\)\)/);
  assert.match(pg, /window\.__kata = function \(s\)/); assert.ok((pg.match(/window\.__kata\(/g) || []).length >= 6);
  for (const f of ['guide.html', 'en/guide.html', 'ja/guide.html']) assert.match(fs.readFileSync(path.join(ROOT, f), 'utf8'), /if\(window\.__kata\) q=window\.__kata\(q\);/);
  assert.match(u, /else if \(e\.key === 'Tab'\) \{/);
  const kata = s => s.replace(/[\u3041-\u3096]/g, ch => String.fromCharCode(ch.charCodeAt(0) + 0x60));
  assert.equal(kata('こりどらす'), 'コリドラス'); assert.equal(kata('ぐっぴー'), 'グッピー'); assert.equal(kata('네온 neon 流木'), '네온 neon 流木');
});

test('r483: diagnosis report — with an alert or a notice, the list comes ahead of the trend chart', () => {
  const u = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  assert.match(u, /if \(badCount > 0 \|\| warnCount > 0\) chart\.before\(listEl\); else chart\.after\(listEl\);/);
});

test('r484: a long toast stays in proportion to its length; a short one keeps its time', () => {
  const e = fs.readFileSync(path.join(ROOT, 'app/engine/ecosystem.js'), 'utf8');
  assert.match(e, /const dur = len > 36 \? Math\.max\(base, Math\.min\(9000, 1400 \+ len \* 50\)\) : base;/);
  const dur = (len, base) => len > 36 ? Math.max(base, Math.min(9000, 1400 + len * 50)) : base;
  assert.equal(dur(20, 2200), 2200); assert.ok(dur(60, 2200) >= 4000); assert.equal(dur(400, 2200), 9000); assert.equal(dur(40, 5000), 5000);
});

test('r485: narrowest phones — my-tank buttons are never narrower than their word, simulation buttons sit three across', () => {
  const c = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  assert.match(c, /\.sh-grid\.three \{ grid-template-columns: repeat\(3, minmax\(min-content, 1fr\)\); \}/);
  assert.match(c, /@media \(max-width: 350px\) \{[^\n]*\n  \.tank-actions \{ grid-template-columns: repeat\(3, minmax\(0, 1fr\)\); \}/);
});

test('r486: undo all the way back to the untouched example is the start again, not a "my tank" nobody chose', () => {
  const u = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  assert.match(u, /if \(!exampleSig && exampleSig0 && exampleSig0 === exampleSigNow\(\)\) exampleSig = exampleSig0;/);
  assert.match(u, /exampleSig = exampleSig0 = exampleSigNow\(\);/);
  assert.match(u, /const ownExample = \(\) => \{ exampleSig = null; if \(exampleSig0 && exampleSig0 === exampleSigNow\(\)\) \{ exampleSig0 = null;/);
  assert.match(u, /applySetupPreset\(pid\); ownExample\(\);/);   // the example itself, chosen by hand, is theirs for good
});

test('r487: the message after adding an animal tells how the tank stands now, not with one more', () => {
  const e = fs.readFileSync(path.join(ROOT, 'app/engine/ecosystem.js'), 'utf8');
  const fn = e.slice(e.indexOf('function notifyFishChange'), e.indexOf('function calculateEcosystem'));
  assert.match(fn, /checkSpeciesCompat\(sp, \{ forAdd: false \}\)/);
  assert.match(fn, /else if \(adult > 100\) cc\.reasons\.push\(/);
  assert.doesNotMatch(fn, /stockLoad\(sp\)/);   // nothing is added on top of what is in the tank
});

test('r488: the card forecast for one more animal counts it at the size it goes in; its grown size goes to the full-grown figure', () => {
  const e = fs.readFileSync(path.join(ROOT, 'app/engine/ecosystem.js'), 'utf8');
  assert.match(e, /const f0 = fishSizeFrac\(sp, 0\);\n\s+const after = Math\.round\(\(\(\(c\.stockLoad \?\? c\.totalBioLoad\) \+ stockLoad\(sp\) \* Math\.max\(0\.03, f0 \* f0\)\) \/ cap\) \* 100\);/);
  assert.match(e, /const afterAdult = Math\.round\(\(\(\(c\.stockAdult \?\? c\.stockLoad \?\? c\.totalBioLoad\) \+ stockLoad\(sp\)\) \/ cap\) \* 100\);/);
});

test('r489: a link that speaks of "this tank" brings the hidden example on screen first (simple home, first visit)', () => {
  const s = fs.readFileSync(path.join(ROOT, 'app/features/share-buy.js'), 'utf8');
  assert.match(s, /function showHiddenExample\(\) \{\n\s+if \(!document\.body\.classList\.contains\('sh-start'\) \|\| !SJ\.isExampleTank\?\.\(\)\) return false;/);
  assert.match(s, /const shown = showHiddenExample\(\);\n\s+SJ\.openDetailModal\('fish', id\);/);
  assert.match(s, /\(tool === 'recommend' \|\| tool === 'weight'\) && showHiddenExample\(\)/);
});

test('r490: a damaged journal entry does not stop the journal; the weight tool names both substrate volumes', () => {
  const f = fs.readFileSync(path.join(ROOT, 'app/features/find.js'), 'utf8');
  assert.match(f, /const trips = o\.trips\.filter\(tr => tr && typeof tr === 'object' && !Array\.isArray\(tr\)\)/);
  assert.match(f, /return \{ trips: trips\.slice\(0, KEEP_TRIPS\)/);
  const t = fs.readFileSync(path.join(ROOT, 'app/features/tools.js'), 'utf8');
  assert.match(t, /기준 부피 약 \$\{r1\(sc\.volL\)\}L · 여유 10% 포함 \$\{r1\(sc\.needL\)\}L/);
  assert.doesNotMatch(t, /기준 필요 부피/);
});

test('r491: a backup opened where there is only the unowned example tank is restored without the overwrite question', () => {
  const u = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  assert.match(u, /const hasExisting = \(!isTankEmpty\(\) && !isExampleTank\(\)\) \|\| \(SJ\.slotsLoad\?\.\(\)\.slots\?\.length \|\| 0\) > 0;/);
  const p = fs.readFileSync(path.join(ROOT, 'app/features/presets.js'), 'utf8');
  assert.match(p, /\? \(\(!SJ\.isTankEmpty\(\) && !SJ\.isExampleTank\?\.\(\)\) \|\| \(SJ\.slotsLoad\?\.\(\)\.slots\?\.length \|\| 0\) > 0\)/);
});

test('r492: the 3D water is the 2D tank\'s green-teal (green not below blue), branch driftwood no brighter than the other woods', () => {
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  const m = v.match(/const waterCol = new THREE\.Color\(\)\.setRGB\(([\d.]+) \* bright, ([\d.]+) \* bright, ([\d.]+) \* bright\)/);
  assert.ok(m, 'water colour line'); assert.ok(+m[2] >= +m[3], 'green at least as strong as blue');
  const w = fs.readFileSync(path.join(ROOT, 'app/features/view3d-wood.js'), 'utf8');
  const t = w.match(/dw_branch: \{ sat: 1, tint: \[([\d.]+), ([\d.]+), ([\d.]+)\]/);
  assert.ok(t && +t[1] <= 0.8, 'branch tint');
});

test('r493: English pages give inches for every number of a "front / avg / back" list, and leave the other cm forms as they were', async () => {
  const vm = await import('node:vm');
  const win = {}, ctx = vm.createContext({ window: win, document: { documentElement: { lang: 'en' }, addEventListener() {}, readyState: 'loading' }, MutationObserver: function () { this.observe = () => {}; } });
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'units.js'), 'utf8'), ctx);
  const cv = win.sjUnits.convert;
  assert.equal(cv('Depth 3.5 / 4 / 4.5 cm'), 'Depth 3.5 / 4 / 4.5 cm (1.4 / 1.6 / 1.8 in)');
  assert.equal(cv('60 × 30 × 36 cm'), '60 × 30 × 36 cm (24 × 12 × 14 in)');
  assert.equal(cv('5–7 cm long'), '5–7 cm (2–2.8 in) long');
  assert.equal(cv('about 8 cm'), 'about 8 cm (3.1 in)');
  assert.equal(cv(cv('Depth 3.5 / 4 / 4.5 cm')), cv('Depth 3.5 / 4 / 4.5 cm'), 'converting twice adds nothing');
});

test('r494: the fish finder scores several candidate patches, lays a fish-shaped frame along a stroke and draws the outline it cut out', () => {
  const js = fs.readFileSync(path.join(ROOT, 'app/features/find.js'), 'utf8'), css = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  assert.match(js, /rareMask\(/, 'rare-colour candidates');
  assert.match(js, /worthOf\(pick\) < 0\.3/, 'a pick that is not fish-like is refused');
  assert.match(js, /function outlineOf\(fp\)/); assert.match(js, /ol: outlineOf\(fp\)/);
  assert.match(js, /const FIND_SIL = '<svg class="find-sil"/); assert.match(js, /hd, gd: 1 \}/, 'a stroke gives the head end and a guessed depth');
  assert.match(js, /if \(guess\) delete findState\.q\.ratio/, 'a guessed depth is not used as the body shape');
  for (const c of ['.find-ol .edge', '.find-box.fishy .find-sil', '.find-box.has-ol']) assert.ok(css.includes(c), c);
  assert.doesNotMatch(js, /wide\.x0 \+ 0\.004 \|/);
});

test('r495: the photo analysis shrinks a large photo once and reuses its pixels between readings', () => {
  const js = fs.readFileSync(path.join(ROOT, 'app/features/find.js'), 'utf8');
  assert.match(js, /k = 960 \/ Math\.max\(w0, h0\)/, 'a large photo is shrunk once');
  assert.match(js, /findReadMemo\.src === src && findReadMemo\.key === mk/, 'pixels and Lab values reused');
  assert.match(js, /findAnalyze0\(src, box, loose\); \} finally \{ findReadMemo = \{\}/, 'nothing is kept once the analysis is done');
  assert.doesNotMatch(js, /const labDist = \(i, c\) => Math\.hypot/);
});

test('r496: photo to layout looks for the best-scoring tank block, cuts a wide stand of plants, and reads no fish', () => {
  const js = fs.readFileSync(path.join(ROOT, 'app/features/photo.js'), 'utf8');
  assert.match(js, /sc\[y \* cw \+ x\] = leafy \? 1 : \(cl === 'dark' \? -0\.12 : -0\.55\)/, 'cells vote for or against being tank');
  assert.match(js, /const cut = \[\];/); assert.match(js, /h: pt\.hs \/ pt\.area/, 'each part of a stand has its own hue');
  assert.match(js, /pr\.fish = \[\];/); assert.doesNotMatch(js, /function detectFishInPhoto/);
  assert.match(js, /h >= 42 && h < 65 && s >= 0\.35 && v >= 0\.3\) plant\+\+/, 'yellow-green leaves count as plants');
});

test('r497: the tank area suggested for a photo is cut to the photo', () => {
  const js = fs.readFileSync(path.join(ROOT, 'app/features/photo.js'), 'utf8');
  assert.match(js, /function suggestTankRect\(img\) \{\n    const q = suggestTankRect0\(img\)/);
  assert.match(js, /w: Math\.max\(8, Math\.min\(img\.width - x, q\.w\)\), h: Math\.max\(8, Math\.min\(img\.height - y, q\.h\)\)/);
});

test('r498: the fish finder turns away a picture of a few pixels and always drops its reading cache', () => {
  const js = fs.readFileSync(path.join(ROOT, 'app/features/find.js'), 'utf8');
  assert.match(js, /if \(im\.naturalWidth < 48 \|\| im\.naturalHeight < 48\) \{ onErr\(L\(/);
  assert.match(js, /showToast\(typeof why === 'string' \? why : L\(/);
  assert.match(js, /try \{ return findAnalyze0\(src, box, loose\); \} finally \{ findReadMemo = \{\}; \}/);
});

test('r499: shadows on the 3D floor follow its slope, and the small stones are round and speckled', () => {
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8'), w = fs.readFileSync(path.join(ROOT, 'app/features/view3d-wood.js'), 'utf8');
  assert.match(v, /drape\(m\); root\.add\(m\); return m; \};/, 'patches under the pieces are laid over the floor');
  assert.equal((v.match(/layShadow\(f\.blob, /g) || []).length, 3, 'every place that moves a fish shadow lays it along the slope');
  assert.doesNotMatch(v, /f\.blob\.position\.set\([^;]*0\.06/);
  assert.match(v, /View3dWood\.stoneBall\(lowEnd \? 1 : 3/); assert.match(w, /MAKERS\._smooth\(g\); return g; \}/);
});

test('r500: the limbs of 3D wood are drawn from the outside', () => {
  const w = fs.readFileSync(path.join(ROOT, 'app/features/view3d-wood.js'), 'utf8');
  const m = w.match(/const a = i \* \(radial \+ 1\) \+ j, b = a \+ radial \+ 1; idx\.push\(([^)]*)\)/); assert.ok(m);
  // a straight tube along x, as taperTube builds it (rim = cos·N + sin·B, B = T × N): the first face must look away from the axis
  const R = 7, at = (k) => { const i = Math.floor(k / (R + 1)), j = k % (R + 1), t = j / R * Math.PI * 2; return [i, Math.cos(t), Math.sin(t)]; };
  const [p, q, r] = new Function('a', 'b', `return [${m[1]}]`)(0, R + 1).slice(0, 3).map(at), u = q.map((v, i) => v - p[i]), v = r.map((x, i) => x - p[i]);
  assert.ok((u[2] * v[0] - u[0] * v[2]) * p[1] + (u[0] * v[1] - u[1] * v[0]) * p[2] > 0, 'outward');
});

test('r501: the camera following a fish looks for equipment in its way', () => {
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.match(v, /const gearHides = \(p, x, y, z, len\) => \{ const gap = clamp\(len \* 0\.4, 0\.4, 1\.6\); const inWay = /);
  assert.match(v, /gearHides\(p, cx, [^;]*< Infinity\) cost \+= 5;/, 'a side behind equipment costs more');
  assert.match(v, /let k = clamp\(ride\.room \/ d, 0\.4, 1\);/, 'and it comes nearer when none is free');
});

test('r502: on a weak phone, floor animals get a real body within a budget, and flat ones never show their edge', () => {
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.match(v, /let bodyRoom = 40000;/); assert.match(v, /if \(!n \|\| cost > bodyRoom\) return false; bodyRoom -= cost; return true;/);
  assert.match(v, /if \(r && !r\.front && REAL && solidOne\)/);
  assert.match(v, /if \(e\.habit && f\.flat\) \{ const c0 = Math\.atan2\(camera\.position\.x - xx, camera\.position\.z - f\.z\)/);
});

test('r502: the contact on the about, privacy and terms pages is Threads, with no email left', () => {
  for (const d of ['', 'en/', 'ja/']) for (const f of ['about', 'privacy', 'terms']) { const h = fs.readFileSync(path.join(ROOT, d + f + '.html'), 'utf8');
    assert.equal(h.split('href="https://www.threads.com/@enjoy_chodong"').length, 2, d + f); assert.doesNotMatch(h, /mailto:|@naver\.com/, d + f); }
});

test('r503: snails and shrimps go over or round stones in 3D, and the follow camera minds stones and wood', () => {
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.match(v, /const small = !crawl && !!e\.habit && !f\.turt/);
  assert.match(v, /if \(small\) \{[^]{0,900}?f\.sup = place\.topAt\(xx, f\.z\)/, 'the height of what lies under it is looked up');
  assert.match(v, /inWay = moveCards\.filter\(c => c\.solid && !c\.top\)/);
  assert.match(v, /ride\.side = bs; ride\.lift = bl;/);
});

test('patch notes: only the key changes per version, same versions in three languages, the full record in the repository', () => {
  const build = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')); const r = JSON.stringify(build).match(/r\d+/)[0]; let first;
  for (const d of ['', 'en/', 'ja/']) { const h = fs.readFileSync(path.join(ROOT, d + 'devlog.html'), 'utf8'); const vs = [...h.matchAll(/<h2 id="v([\d.]+)">/g)].map(m => m[1]);
    first ??= vs.join(); assert.equal(vs.join(), first, d); assert.ok(vs.length >= 8); assert.ok(h.length < 30000, 'stays short'); assert.match(h, new RegExp('(빌드|build|ビルド) ' + r + '\\b')); assert.doesNotMatch(h, /<tr><td>r\d+/);
    for (const m of h.matchAll(/href="#(v[\d.]+)"/g)) assert.ok(h.includes(`id="${m[1]}"`), m[1]); }
  assert.match(fs.readFileSync(path.join(ROOT, 'docs/CHANGELOG.md'), 'utf8'), new RegExp('^- \\*\\*' + r + '\\*\\*', 'm'), 'this build is recorded');
});

test('r504: the whole body of a bottom animal stays out of stones and inside the glass in 3D', () => {
  const v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.match(v, /const xx = f\.turt \|\| !\(wall > 0\) \? raw3 : clamp\(raw3, -wall, wall\);/);
  assert.equal(v.split('backOff(f, xx,').length, 3, 'both for bottom fish and for rays');
  assert.match(v, /f\.easX = \(f\.easX \|\| 0\) \+/, 'the push is eased, so nothing dithers');
});

test('r505: in-app browsers (Threads and unknown ones too) are told from ordinary browsers and the installed app', () => {
  const src = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8'), from = src.indexOf('const inApp = () => {') + 21, body = src.slice(from, src.indexOf('standalone !== true); };', from) + 21);
  const f = new Function('navigator', body), I = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ';
  for (const ua of [I + 'Mobile/22F76 Barcelona 385.0', I + 'Mobile/22F76 musical_ly_38', I + 'Mobile/15E148 KAKAOTALK 25', 'Mozilla/5.0 (Linux; Android 14; SM-S921N; wv) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36']) assert.equal(!!f({ userAgent: ua }), true, ua);
  for (const ua of [I + 'Version/18.5 Mobile/15E148 Safari/604.1', I + 'CriOS/131.0 Mobile/15E148 Safari/604.1', 'Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.5 Safari/605.1.15']) assert.equal(!!f({ userAgent: ua }), false, ua);
  assert.equal(!!f({ userAgent: I + 'Mobile/15E148', standalone: true }), false, 'the installed web app');
});

test('r506: a first-time tour points at things in sight', () => {
  const src = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  assert.match(src, /const tourFind = [^\n]*details:not\(\[open\]\)/, 'nothing inside a closed fold');
  assert.match(src, /'#tabContent \.comp-fold > summary'/); assert.doesNotMatch(src, /'#tabContent \.comp-tpl'/);
  assert.match(src, /\.top-pinned-shell, \.canvas-shell, \.view-tools/);
});

test('r507: with a large system text the simulation buttons wrap instead of being cut', () => {
  const css = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  const ta = css.match(/^\.ta-btn \{[^}]*\}/m)[0]; assert.doesNotMatch(ta, /nowrap|ellipsis/); assert.match(ta, /word-break: keep-all/);
  assert.match(css, /\.ta-wc-pct \{ width: auto; min-width: 48px;/); assert.match(css, /#btnMoreTools \{ white-space: nowrap; flex: 0 1 auto; min-width: 0;/);
});

test('r508: a page file that did not arrive never costs the visitor their tank', () => {
  const ui = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  assert.match(ui, /const mayKeep = \(\) => bootDone && !window\.__sjMiss;/);
  assert.match(ui, /function autoSaveTick\(\) \{\s*if \(!mayKeep\(\)\) return;/); assert.match(ui, /function saveSetupNow\(\) \{\s*if \(!mayKeep\(\)\) return false;/);
  assert.match(ui, /if \(_booted \|\| window\.__sjMiss\) return;/);
  for (const f of ['index.html', 'en/index.html', 'ja/index.html']) { const h = fs.readFileSync(path.join(ROOT, f), 'utf8'); assert.ok(h.indexOf('__sjMiss = u') > 0 && h.indexOf('__sjMiss = u') < h.indexOf('app/styles.css?'), f + ': listens before the first file is asked for'); }
});

test('r509: the waiting screen speaks on a slow line and never opens onto dead buttons', () => {
  for (const f of ['index.html', 'en/index.html', 'ja/index.html']) { const h = fs.readFileSync(path.join(ROOT, f), 'utf8'); assert.match(h, /note\.id = 'bootNote'/, f); assert.match(h, /location\.reload\(\); \}; note\.appendChild\(go\); \}, 15000\)/, f); assert.doesNotMatch(h, /setTimeout\(show, 20000\)/, f); }
});

test('r510: a file fetched at a press that hangs is given up on, and asked for anew at another address', () => {
  const ui = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8'), v3 = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  assert.match(ui, /setTimeout\(lost, 30000\)/); assert.match(ui, /'&again=' \+ n/); assert.match(ui, /lateNote\('findFetch'/); assert.match(ui, /lateNote\('v3Fetch'/);
  assert.match(v3, /if \(!THREE\) THREE = await getThree\(\)/); assert.match(v3, /'\?again=' \+ n/);
});

test('r511: with the phone keyboard up the tank lets go of the top, so the field typed in is seen', () => {
  const ui = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8'), css = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  assert.match(ui, /initScrollHelpers\(\); initTyping\(\);/); assert.match(ui, /cl\.add\('typing'\)/); assert.match(ui, /cl\.remove\('typing'\)/); assert.match(ui, /\(pointer: coarse\)/);
  assert.match(css, /body\.typing:not\(\.tank-full\) \.top-pinned-shell \{ position: relative; \}/); assert.match(css, /body\.typing \.toast\.note \{ top: auto;/);
});

test('r512: while typing, a small change of height does not pull the page back to the field', () => {
  const ui = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  assert.match(ui, /smaller = h < least - 40/); assert.match(ui, /if \(cl\.contains\('typing'\) && !smaller\) return;/); assert.match(ui, /if \(!smaller && Date\.now\(\) - since > 1000\) return;/);
});

test('r513: turning the phone with the keyboard up does not leave the tank unpinned', () => {
  const ui = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  assert.match(ui, /h > least \+ 80 && \(h > full - 60 \|\| window\.innerWidth !== wide\)/);
});

test('r514: the number of guides written in the list page is the real one', () => {
  const n = fs.readdirSync(ROOT).filter(f => /^article-.*\.html$/.test(f)).length;
  const said = [...fs.readFileSync(path.join(ROOT, 'articles.html'), 'utf8').matchAll(/가이드 (\d+)편/g)].map(m => +m[1]);
  assert.ok(said.length >= 2); said.forEach(x => assert.equal(x, n));
});

test('r515: the native fish article keeps to the temperatures of the catalogue', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), life = read('app/data/life.js');
  const top = id => +life.match(new RegExp(`id: '${id}'[^\\n]*?temp: \\[\\d+, (\\d+)\\]`))[1];
  ['kr_koreocobitis', 'kr_niwaella', 'kr_torrent_catfish'].forEach(id => assert.equal(top(id), 22)); assert.equal(top('kr_amur_minnow'), 20);
  for (const d of ['', 'en/', 'ja/']) assert.equal((read(d + 'article-native.html').match(/20°C/g) || []).length >= 2, true, d);
});

test('r516: the tank size article does not put shrimp in with a betta', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  assert.doesNotMatch(read('article-tank-size.html'), /베타 1마리 \+ 체리새우/); assert.doesNotMatch(read('en/article-tank-size.html'), /betta \+ \d+ cherry shrimp/); assert.doesNotMatch(read('ja/article-tank-size.html'), /ベタ1匹＋/);
});

test('r517: painted pictures are kept up to an amount of memory; what is on screen stays', () => {
  const art = fs.readFileSync(path.join(ROOT, 'app/render/artwork.js'), 'utf8');
  const src = art.match(/const PAINT_KEEP_PX = [\s\S]*?\n  }\r?\n/)[0], { trimPaint, PAINT_KEEP_PX } = new Function('performance', src + '; return { trimPaint, PAINT_KEEP_PX };')({ now: () => 100000 });
  const m = new Map(); for (let i = 0; i < 40; i++) m.set('k' + i, { width: 1000, height: 1000, _at: i < 30 ? i : 99000 });
  trimPaint(m, PAINT_KEEP_PX); assert.equal(m.size, 16); assert.ok(m.has('k39') && m.has('k29') && !m.has('k0'));
  trimPaint(m, 1e6); assert.equal(m.size, 10);   // all ten were drawn just now: over the limit, but kept
  assert.equal((art.match(/trimPaint\(HARDSCAPE_CACHE/g) || []).length, 2); assert.match(art, /trimPaint\(_swimCache/);
});

test('r518: pictures emptied by the phone are painted anew on the way back', () => {
  const art = fs.readFileSync(path.join(ROOT, 'app/render/artwork.js'), 'utf8'), tank = fs.readFileSync(path.join(ROOT, 'app/render/tank.js'), 'utf8');
  assert.match(art, /if \(paintEmptied\(\)\) dropPaint\(\);/); assert.match(art, /addEventListener\('contextrestored', dropPaint, true\)/); assert.match(art, /addEventListener\('visibilitychange', back\)/);
  for (const c of ['HARDSCAPE_CACHE', '_swimCache', '_softArt', '_standIns', '_livePlants']) assert.ok(art.match(/function dropPaint\(\) \{[^\n]*/)[0].includes(c + '.clear()'), c);
  assert.match(tank, /SJ\.dropLight = /);
});

test('r519: a fish\'s fins are one see-through sheet, its body one closed piece', () => {
  const m = fs.readFileSync(path.join(ROOT, 'app/features/view3d-fishmodel.js'), 'utf8'), v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8'), SJ = {};
  new Function('window', m)({ __SJ: SJ });
  class Attr { constructor(array, itemSize) { this.array = array; this.itemSize = itemSize; this.count = array.length / itemSize; } getX(i) { return this.array[i * this.itemSize]; } getZ(i) { return this.array[i * 3 + 2]; } setZ(i, z) { this.array[i * 3 + 2] = z; } }
  class Geo { constructor() { this.attributes = {}; } setAttribute(n, a) { this.attributes[n] = a; } setIndex(i) { this.index = { array: i }; } dispose() { this.gone = true; } }
  // a strip of four points on two rows: 0 1 body, 2 at the fin's foot, 3 out on the fin
  const half = (s) => { const g = new Geo(), P = []; for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) P.push(i, j, s * (i < 2 ? 0.1 : 0.004)); g.setAttribute('position', new Attr(new Float32Array(P), 3)); g.setAttribute('normal', new Attr(new Float32Array(24), 3)); g.setAttribute('uv', new Attr(new Float32Array(16), 2)); g.setAttribute('aFin', new Attr(new Float32Array([0, 0, 0.15, 0.9, 0, 0, 0.15, 0.9]), 1));
    const I = []; for (let i = 0; i < 3; i++) I.push(i, i + 1, i + 4, i + 1, i + 5, i + 4); g.setIndex(I); return g; };
  // the edge of the body runs a quarter past point 1 on the lower row and half way on the upper one
  const md = { front: half(1), back: half(-1), edge: new Float32Array([1, 0.25, -0.75, -2, 1, 0.5, -0.5, -2]) }, sheet = SJ.View3dFishModel.partFins({ BufferGeometry: Geo, BufferAttribute: Attr }, md);
  assert.ok(md.front.gone && md.back.gone);
  const xs = (g) => g.index.array.map(q => g.attributes.position.getX(q)), P = md.body.attributes.position, area = (g) => { const p = g.attributes.position.array, I = g.index.array; let a = 0; for (let k = 0; k < I.length; k += 3) { const [q, w, e] = [I[k] * 3, I[k + 1] * 3, I[k + 2] * 3]; a += Math.abs((p[w] - p[q]) * (p[e + 1] - p[q + 1]) - (p[e] - p[q]) * (p[w + 1] - p[q + 1])) / 2; } return a; };
  assert.ok(Math.max(...xs(md.body)) <= 1.51, 'r520: the body ends at its own edge, not at the next whole cell'); assert.ok(Math.min(...xs(sheet)) >= 1.24, 'and the fin begins there');
  assert.ok(Math.abs(area(md.body) / 2 + area(sheet) - 3) < 1e-5, 'nothing left out, nothing twice');
  for (const q of md.body.index.array) if (P.getX(q) > 1.01) assert.equal(Math.abs(P.getZ(q)), 0, 'the halves meet where the fin stands');
  assert.match(v, /f\.finMat\?\.dispose\(\)/); assert.match(v, /forceSinglePass: true/);
});

test('r521: animals face the way they go, legs move one by one, and nothing jumps in one frame', () => {
  const eng = fs.readFileSync(path.join(ROOT, 'app/engine/simulation.js'), 'utf8'), v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8'), m = fs.readFileSync(path.join(ROOT, 'app/features/view3d-fishmodel.js'), 'utf8');
  // run the walking step itself
  const src = eng.slice(eng.indexOf('  function stepToward('), eng.indexOf("  // a snail's pace is centimetres"));
  const step = new Function('clampN', src + '\nreturn stepToward;')((x, a, b) => Math.max(a, Math.min(b, x)));
  const snail = { nx: 0.8, ny: 0.9, tx: 0.3, ty: 0.9, facing: 1, habit: 'snail', surface: 'floor', mode: 'crawl' }; step(snail, 0.00008, 1);
  assert.equal(snail.facing, -1, 'however slow, a snail crawls head first');
  const turtle = { nx: 0.5, ny: 0.1, tx: 0.501, ty: 0.9, facing: 1, habit: 'turtle', surface: 'swim', mode: 'swim', phase: 0 }; let turns = 0;
  for (let i = 0; i < 500; i++) { const f = turtle.facing; turtle.phase += 0.1; if (step(turtle, 0.0015, 1)) break; if (turtle.facing !== f) turns++; }
  assert.ok(turns <= 1, `a turtle going straight down does not spin (${turns} turns)`);
  const shrimp = { nx: 0.5, ny: 0.9, tx: 0.2, ty: 0.9, facing: 1, habit: 'shrimp', surface: 'floor', mode: 'walk' }; step(shrimp, 0.001, 1);
  assert.ok(shrimp.facing === -1 && 0.5 - shrimp.nx < 0.0002, 'a shrimp comes round before it walks off'); for (let i = 0; i < 60; i++) step(shrimp, 0.001, 1); assert.ok(shrimp.nx < 0.48, 'and then it does walk');
  // the current's specks are given their colour (a comment had swallowed it since r360)
  assert.match(v, /^[^\n]*pa\.setXYZ\(i, x, y, z\);(?:(?!\/\/)[^\n])*ca\.setXYZ\(i, /m);
  assert.match(v, /legsBody: `/); assert.match(m, /setAttribute\('aLeg', new THREE\.Float32BufferAttribute\(A, 2\)\)/); assert.match(v, /'vec2' : 'float'\) \+ ' aLeg;'/);
  assert.match(v, /kind = crawl \? 2 : e\.habit && !f\.turt/);
});

test('r522: the washed-out rim of a cut-out picture takes the colour next to it, so no grey line runs down the back', () => {
  const m = fs.readFileSync(path.join(ROOT, 'app/features/view3d-fishmodel.js'), 'utf8'), v = fs.readFileSync(path.join(ROOT, 'app/features/view3d.js'), 'utf8');
  const a = m.indexOf('    rim(canvas, edge, nx, ny) {'), b = m.indexOf('    // canvas: the picture cropped', a); assert.ok(a > 0 && b > a);
  const rim = new Function(`return ({${m.slice(a, b)}}).rim;`)();
  const W = 60, H = 40, pic = () => { const data = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 4, inn = y >= 10 && y < 30, edge = y === 9 || y === 30, fin = y >= 2 && y < 9 && x > 10 && x < 20;
      data.set(inn ? [200, 40, 0, 255] : edge ? [150, 150, 150, 110] : fin ? [250, 250, 250, 90] : [0, 0, 0, 0], k); } return { data }; };
  const run = (edge, nx, ny) => { const im = pic(); rim({ width: W, height: H, getContext: () => ({ getImageData: () => im, putImageData() {} }) }, edge, nx, ny); return (x, y) => [...im.data.slice((y * W + x) * 4, (y * W + x) * 4 + 4)]; };
  const nx = 7, ny = 41, edge = Float32Array.from({ length: nx * ny }, (_, i) => { const y = (i / nx | 0) / (ny - 1) * (H - 1); return Math.min(y - 8.5, 30.5 - y) / 3; });
  const fish = run(edge, nx, ny);
  assert.deepEqual(fish(30, 9), [200, 40, 0, 255], 'inside the body the grey rim is painted over, solid'); assert.deepEqual(fish(15, 5), [250, 250, 250, 90], 'a fin is left alone'); assert.deepEqual(fish(30, 3), [0, 0, 0, 0], 'nothing grows outside');
  assert.equal(fish(30, 8)[3], 0, 'not one dot past the edge: that is the fin sheet, and it showed as a dotted line');
  assert.equal(fish(59, 9)[3], 110, 'the mouth keeps its own outline');
  // r523: where the body's edge runs far outside the picture (a tetra's tail stalk), the fill stops a few dots past the outline
  const wide = run(Float32Array.from({ length: nx * ny }, () => 9), nx, ny); assert.equal(wide(30, 8)[3], 255); assert.equal(wide(30, 4)[3], 0, 'the back does not grow thick');
  const snail = run(null); assert.deepEqual(snail(30, 9).slice(0, 3), [200, 40, 0], 'without a body edge the colour is renewed'); assert.ok(snail(30, 7)[3] < 10, 'but the outline stays');
  assert.match(m, /this\.rim\(canvas, edge, nx, ny\); this\.seal\(/); assert.match(v, /rim\(out, null\)/); assert.match(v, /sp\.shape === 'axolotl' \? THREE\.DoubleSide/);
});

test('r524: labels in narrow boxes are short enough, and a cooler card tells the whole of which tank it suits', () => {
  const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), eco = read('app/engine/ecosystem.js'), css = read('app/styles.css'), ui = read('app/features/ui.js');
  assert.match(css, /\.choice-card \.item-spec \{ white-space: normal;/); assert.ok(css.indexOf('.choice-card .item-spec {') > 0);
  const shape = eco.match(/left: \(\) => L\('([^']+)', '([^']+)', '([^']+)'\)/); assert.ok(shape[1].length <= 18 && shape[2].length <= 24, shape.slice(1).join(' | '));
  const hard = ui.match(/id: 'hard', label: `🪨 \$\{L\('([^']+)', '([^']+)'/); assert.ok(hard[1].length <= 8 && hard[2].length <= 12);
});

test('the home text is the same for people and search robots; guide pictures exist; worked-out tables say they are calculated', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), ui = read('app/features/ui.js');
  const i = ui.indexOf("introMore.open ="); assert.ok(i > 0); assert.doesNotMatch(ui.slice(i - 300, i + 100), /userAgent/);
  for (const f of ['', 'en/', 'ja/'].flatMap(d => [d + 'index.html', d + 'articles.html'])) { const th = [...read(f).matchAll(/img\/real\/th\/[a-z-]+\.jpg/g)].map(m => m[0]); assert.ok(th.length >= 6, f); for (const t of th) assert.ok(fs.existsSync(path.join(ROOT, t)), t); }
  for (const [d, re] of [['', /시뮬레이터 계산값이며 실측이 아닙니다/], ['en/', /Calculated by the simulator[^<]*not measured/], ['ja/', /シミュレーターの計算値で、実測ではありません/]]) for (const f of ['tank-size', 'cycle', 'electricity']) { const h = read(`${d}article-${f}.html`), i = h.indexOf('class="simfig"'); assert.ok(i > 0, d + f); assert.match(h.slice(i), re, d + f); }
});

test('guide search reads the title from the heading link (the picture link has no text) and looks inside the guides', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const s = read('app/page.js');
  assert.match(s, /querySelector\('h3 a\[href\]'\)/);
  assert.match(s, /addEventListener\('focus', loadBodies\)/);
  for (const d of ['', 'en/', 'ja/']) for (const m of read(d + 'articles.html').matchAll(/<article class="card">([\s\S]*?)<\/article>/g)) assert.match(m[1], /<h3><a href="[^"]+">[^<]+<\/a><\/h3>/);
});

test('coming back to the guide lists searches again for the word the browser kept in the box', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), s = read('app/page.js');
  assert.match(s, /addEventListener\('pageshow'[\s\S]{0,300}'gSearch', 'artSearch'/);
  assert.match(s, /if \(lost\) setTimeout\(function \(\) \{ bodies = 0; \}/);
  for (const d of ['', 'en/', 'ja/']) assert.match(read(d + 'guide.html'), /getElementById\('gSearch'\)\.addEventListener\('input'[^\n]*page=\+e\.detail\|\|1/);
});

test('pressing － at nothing is no undo step: the layout undo compares with leaves out what there is none of', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), s = read('app/render/tank.js');
  assert.match(s, /k === 'stockCounts' \|\| k === 'plantCounts' \? someOnly\(state\[k\]\) : state\[k\]/);
  assert.match(s, /c\.stockCounts = someOnly\(c\.stockCounts\);/);
  const f = new Function('o', 'return (' + s.match(/const someOnly = \(o\) => (.*);/)[1] + ');');
  assert.deepEqual(f({ a: 2, b: 0, c: 1 }), { a: 2, c: 1 }); assert.deepEqual(f(undefined), {});
});

test('a time, light or preview panel leaves a way back to the tank in sight', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), ui = read('app/features/ui.js'), css = read('app/styles.css');
  for (const f of ['index.html', 'en/index.html', 'ja/index.html']) assert.equal(read(f).split('id="btnCareHome"').length, 2, f);
  assert.match(ui, /getElementById\('btnCareHome'\)\?\.addEventListener\('click', \(\) => \{ setShView\(''\)/);
  assert.match(css, /\.view-tools > #btnCareHome \{ display: none; \}/);
  assert.match(css, /@media \(max-width: 1099px\) \{ body\.sh-sim\.care-panel:not\(\.in-shop\):not\(\.tank-full\) \.view-tools > #btnCareHome \{ display: inline-flex/);
});

test('the screen stays on while the tank is watched in fullscreen or 3D or the acclimation timer counts, and only then', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8'), ui = read('app/features/ui.js');
  const fn = ui.slice(ui.indexOf('function keepScreenOn()'), ui.indexOf('function handleSimpleCardClick'));
  assert.match(fn, /if \(!wl\?\.request\) return;/);
  assert.match(fn, /!document\.hidden && \(document\.body\.classList\.contains\('tank-full'\) \|\| document\.body\.classList\.contains\('v3-open'\) \|\| document\.body\.classList\.contains\('acclim-on'\)\)/);
  assert.match(fn, /if \(!wanted\(\)\) \{ const l = lock; lock = null; l\?\.release\(\)/);
  assert.match(fn, /else l\.release\(\)/);
  assert.match(ui, /\n    keepScreenOn\(\);/);
});

test('the first-tank guide tells the owner\'s own first failure, and keeps bent fish (round glass) apart from the green tint (iron)', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const [d, h, w] of [['', '어항을 시작하며 직접 겪은 실패', '올디아망'], ['en/', 'What went wrong when I started out', 'low-iron'], ['ja/', '水槽を始めたころに実際に経験した失敗', '高透過ガラス']]) {
    const s = read(d + 'article-start.html'); assert.ok(s.includes('<h2>' + h + '</h2>'), d); assert.ok(s.includes(w), d); assert.match(s, /December 28, 2026|2026년 12월 28일|2026年12月28日/);
  }
  assert.equal((read('sitemap.xml').match(/article-start\.html<\/loc><lastmod>2026-12-28/g) || []).length, 3);
});

test('the filter guide tells how a stopped side filter cost the owner 18 fish', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const [d, h] of [['', '여과기 고장으로 18마리를 잃은 경험'], ['en/', 'How a failed filter cost me 18 fish'], ['ja/', 'ろ過器の故障で18匹を失った経験']]) assert.ok(read(d + 'article-filter.html').includes('<h2>' + h + '</h2>'), d);
  assert.equal((read('sitemap.xml').match(/article-filter\.html<\/loc><lastmod>2026-12-28/g) || []).length, 3);
});

test('the owner\'s own tank photos are in the filter and native guides, stripped of metadata', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const d of ['', 'en/', 'ja/']) {
    for (const n of ['tank-gasping', 'tank-native-2025']) assert.ok(read(d + 'article-filter.html').includes(`img/real/${n}.jpg`), d + n);
    for (const n of ['tank-baegasari', 'tank-spined-loach', 'tank-shiri']) assert.ok(read(d + 'article-native.html').includes(`img/real/${n}.jpg`), d + n);
    assert.ok(read(d + 'article-start.html').includes('2024'), d);
  }
  for (const n of ['tank-gasping', 'tank-native-2025', 'tank-baegasari', 'tank-spined-loach', 'tank-shiri']) {
    const b = fs.readFileSync(path.join(ROOT, 'img/real', n + '.jpg'));
    assert.ok(b.length < 260000 && !b.includes('Exif\0'), n);
  }
});

test('the water change guide shows the owner\'s hose setup with its safety notes', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const [d, v] of [['', '급수 밸브를 잠급니다'], ['en/', 'close the supply valve'], ['ja/', '給水バルブを閉めます']]) {
    const s = read(d + 'article-water-change.html');
    assert.ok(s.includes(v), d);
    for (const n of ['gear-siphon-hose', 'gear-water-filters']) assert.ok(s.includes(`img/real/${n}.jpg`), d + n);
  }
  for (const n of ['gear-siphon-hose', 'gear-water-filters']) assert.ok(!fs.readFileSync(path.join(ROOT, 'img/real', n + '.jpg')).includes('Exif\0'), n);
});

test('the native guide calls fish by the names the species guide uses', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const en = read('en/article-native.html'), ja = read('ja/article-native.html');
  assert.ok(!/Korean stone loach|pond loach/i.test(en) && en.includes('Korean spined loach'));
  assert.ok(!/ボドゥルゲ|ススミクリ|コッチ|タカハヤ|シュリ(?!ン)/.test(ja));
  for (const n of ['ヤチウグイ', 'コウライハナドジョウ', 'コウライアジメドジョウ', 'コウライオヤニラミ', 'アブラハヤ']) assert.ok(ja.includes(n) && read('app/data/life.js').includes(n), n);
});

test('the guides name buttons that are on the visitor home today', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const d of ['', 'en/', 'ja/']) for (const f of fs.readdirSync(path.join(ROOT, d || '.')).filter(f => /^article-/.test(f)))
    assert.ok(!/레이아웃 변경 →|궁합 맞는 생물만|Change Layout →|🧪 Simulate →|レイアウト変更 →|🧪 シミュ →|相性の良い生体のみ/.test(read(d + f)), d + f);
  for (const f of ['app/engine/ecosystem.js', 'app/features/tools.js']) assert.ok(!/레이아웃 변경 →|Change Layout →|レイアウト変更 →|Simulate →|シミュ →/.test(read(f)), f);
});

test('in-app hints point at controls that exist: turtle category, light sign, ammonia dose, auto-save', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const eco = read('app/engine/ecosystem.js'), ui = read('app/features/ui.js'), sim = read('app/engine/simulation.js');
  assert.ok(!/레이아웃 🐢 거북 탭|Layout 🐢 Turtle tab|レイアウト🐢タブ/.test(eco));
  assert.ok(!/수조 아래 💡 버튼|💡 button under the tank/.test(ui));
  assert.ok(!/암모니아 투입 이용|Dose NH₃/.test(sim) && ui.includes('암모니아 2ppm 넣기'));
  assert.ok(ui.includes("if (FIRST_LOOK || document.body.classList.contains('sh-on')) showToast(L('⟳ 자동 저장돼요"));
});

test('the native guide gives the summer limits the simulator uses for the fish that need cool water', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const life = read('app/data/life.js');
  const max = ko => +life.match(new RegExp(`ko: '${ko}'.{0,260}?temp: \\[[\\d.]+, ([\\d.]+)\\]`))[1];
  assert.equal(max('버들개'), 20); assert.equal(max('쉬리'), 21); assert.equal(max('버들치'), 22); assert.equal(max('갈겨니'), 22);
  for (const [d, a, b] of [['', '버들개는 20°C, 쉬리는 21°C', '<td>쉬리, 버들개'], ['en/', 'shiri minnow below 21°C', '<td>Shiri minnow, Amur'], ['ja/', 'シリは21°C、アブラハヤ', '<td>シリ、ヤチウグイ']]) {
    const s = read(d + 'article-native.html'); assert.ok(s.includes(a) && s.includes(b), d);
  }
});

test('the shiri is described from the owner\'s experience: it jumps, and heat is hard on it', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const [d, jump, lid] of [['', '점프사', '뚜껑을 빈틈없이'], ['en/', 'jumping out', 'with no gaps'], ['ja/', '飛び出して死ぬ', 'すき間なくふた']]) {
    const a = read(d + 'article-native.html'); assert.ok(a.includes(jump) && a.includes('29°C'), d);
    const g = read(d + 'guide.html');
    for (const id of ['kr_shiri', 'kr_true_shiri', 'kr_pale_chub', 'kr_dark_chub']) { const i = g.indexOf(`id="${id}"`); assert.ok(g.slice(i, g.indexOf('</details>', i)).includes(lid), d + id); }
    const i = g.indexOf('id="kr_true_shiri"'); assert.ok(g.slice(i, g.indexOf('</details>', i)).includes('21°C'), d);
  }
  assert.ok(!/(?<!チャム)シュリ(?!ン)/.test(read('ja/guide.html') + read('app/features/find.js')));
});

test('summer limits in species cards and ready-made tanks match the fish they describe', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const d of ['', 'en/', 'ja/']) {
    const g = read(d + 'guide.html');
    for (const id of ['kr_amur_minnow', 'kr_kumgang_minnow', 'wn_eu_stone_loach']) { const i = g.indexOf(`id="${id}"`), c = g.slice(i, g.indexOf('</details>', i)); assert.ok(c.includes('20°C') && !c.includes('22°C'), d + id); }
  }
  const p = read('app/data/presets.js');
  const body = id => { const i = p.indexOf(`id: '${id}'`), m = p.slice(i + 5).search(/\n\s*\{\s*(?:\n\s*)?id: '/); return p.slice(i, m < 0 ? p.length : i + 5 + m); };
  for (const [id, want] of [['n_pond', 26], ['w_japan', 24], ['w_europe', 20], ['b_rapids', 24]]) assert.equal((body(id).match(new RegExp(want + '°C', 'g')) || []).length, 3, id);
  assert.match(body('starter'), /20~24°C/);
});

test('ready-made tank texts do not claim what the tank does not have', () => {
  const p = fs.readFileSync(path.join(ROOT, 'app/data/presets.js'), 'utf8');
  for (const t of ['토종 수초만', 'only native plants', '在来の水草だけ', '탈출 걱정 없음', 'topper prevents escapes', '脱走なし', '강돌과 통나무만', '부부가 지키는', 'ペアで守る', '좋아해 강모래']) assert.ok(!p.includes(t), t);
});

test('every card in the guides carries the name the simulator uses (ko/en/ja)', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const life = read('app/data/life.js'), un = t => t.replace(/&#x27;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"');
  const g = { ko: read('guide.html'), en: read('en/guide.html'), ja: read('ja/guide.html') };
  let n = 0;
  for (const m of life.matchAll(/\{\s*id: '([a-z0-9_]+)'[^\n]*?name: \{ ko: ('[^']*'|"[^"]*"), en: ('(?:[^'\\]|\\.)*'|"[^"]*"), ja: ('[^']*'|"[^"]*") \}/g)) {
    const want = { ko: m[2], en: m[3], ja: m[4] };
    for (const l in g) {
      const i = g[l].indexOf(`id="${m[1]}"`); if (i < 0) continue;
      const h = un(g[l].slice(i).match(/<h2[^>]*>(.*?)<\/h2>/)[1].replace(/<[^>]+>/g, '')).trim();
      assert.equal(h, want[l].slice(1, -1).replace(/\\'/g, "'"), l + ' ' + m[1]); n++;
    }
  }
  assert.ok(n > 850, 'cards checked: ' + n);
});

test('fishing rules on the protected-species screen: grades, closed seasons by region, sizes', () => {
  const s = fs.readFileSync(path.join(ROOT, 'app/features/find.js'), 'utf8');
  assert.match(s, /id: 'prot_imsil_nap', grade: 'I',/);
  assert.ok(!/임실납자루\(II급\)|좀수수치\(II급\)/.test(s), 'both are class I');
  assert.ok(s.includes('전라·경상 4월 20일 ~ 5월 30일') && s.includes('그 밖의 지역 5월 1일 ~ 6월 10일'), 'the mandarin fish closes earlier in the south');
  assert.ok(s.includes('강원·경북 4월 20일 ~ 5월 20일, 9월 1일 ~ 10월 31일') && !s.includes('5월 1일 ~ 5월 31일'));
  assert.ok(s.includes('산천어 20cm 이하') && !s.includes('산천어 18cm'));
  assert.ok(s.includes('id="tmGuideMore"'), 'says that the list is not complete');
});

test('sending from a phone hands over the picture and copies the link (a chat app kept only a long bare address)', () => {
  const s = fs.readFileSync(path.join(ROOT, 'app/features/share-buy.js'), 'utf8');
  const i = s.indexOf("act === 'native' && document.getElementById('shareImg') && canSendPicture()"); assert.ok(i > 0);
  const b = s.slice(i, i + 1600);
  assert.ok(b.indexOf('clipboard.writeText(m._url)') < b.indexOf('await '), 'the link is copied before any wait, while the tap still counts');
  assert.ok(b.includes('navigator.share({ files:') && b.includes('url: m._url'), 'picture first, words and link when that is refused');
});

test('first aid: fuzz is never warmed like white spot, and heat is only told to species that stand it', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const s = read('app/features/tools.js'), i = s.indexOf("id: 'ich'"), b = s.slice(i, s.indexOf("article: 'article-disease.html'", i));
  for (const w of ['수온을 올리지 마세요', 'do not raise the heat', '加温しないでください']) assert.ok(b.includes(w), w);
  assert.ok(!s.includes('AquaSafe 5mL/2.6gal'), 'US bottles have another strength');
  assert.ok(read('app/features/ui.js').includes('?.temp?.[1] ?? 30) < 28);'), '28–30°C only when every species in the tank reaches 28');
});

test('animals the beginner guide warns about are not offered to beginners, and white-spot heat has one limit everywhere', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const tools = read('app/features/tools.js'), ui = read('app/features/ui.js'), eco = read('app/engine/ecosystem.js');
  const set = (s, n) => s.match(new RegExp(n + ' = new Set\\(\\[(.*?)\\]', 's'))[1];
  for (const id of ['tr_otocinclus', 'tr_angel', 'tr_discus', 'tr_ramirezi', 'tr_tiger_barb', 'tr_oranda']) for (const s of [set(tools, 'BEGINNER_REC_IDS'), set(ui, 'BEGINNER_SPECIES')]) assert.ok(!s.includes(`'${id}`), id);
  for (const s of [ui, eco]) assert.ok(s.includes('?.temp?.[1] ?? 30) < 28);'));
  assert.ok(eco.includes('오토싱은 새 수조에서 굶기 쉬우니'));
});

test('no big hunter is listed as a good tank mate on a species page', () => {
  const HEAD = /<h2[^>]*>(함께 기르기 좋은 종|Good tank mates|混泳に向く種類)<\/h2>[^]*?<\/ul>/;
  let seen = 0;
  for (const dir of ['', 'en/', 'ja/']) for (const f of fs.readdirSync(path.join(ROOT, dir)).filter(x => /^fish-.*\.html$/.test(x))) {
    const m = fs.readFileSync(path.join(ROOT, dir + f), 'utf8').match(HEAD); if (!m) continue;
    seen++; assert.ok(!/#(tr_oscar|tr_flowerhorn|tr_silver_arowana|kr_snakehead|kr_catfish|kr_ssogari|kr_mandarin)"/.test(m[0]), dir + f);
  }
  assert.ok(seen >= 90, String(seen));
});

test('the tap-water guide does not send livebearers to soil, which turns the water too acid for them', () => {
  const s = fs.readFileSync(path.join(ROOT, 'article-tap-water.html'), 'utf8'), row = s.match(/<tr><td>구피 · 플래티 · 몰리[^]*?<\/tr>/)[0];
  assert.ok(!row.includes('흑사·소일') && row.includes('소일은 pH를 낮춰 맞지 않음'), row);
});

test('every picture falls back to long-press saving when a share is refused inside another app', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const s = read('app/features/find.js'), i = s.indexOf("await navigator.share({ files: [file], title: fname })"), rest = s.slice(i, i + 600);
  assert.ok(i > 0 && rest.indexOf('SJ.showToKeep?.(blob)') > 0 && rest.indexOf('SJ.showToKeep?.(blob)') < rest.indexOf('dlUrl(URL'), rest);
});

test('the "most fish" table says how deep the substrate was, since depth changes the numbers', () => {
  for (const [f, w] of [['article-beginner-fish.html', '바닥재 3cm'], ['en/article-beginner-fish.html', '3 cm of substrate'], ['ja/article-beginner-fish.html', '底床3cm']]) assert.ok(fs.readFileSync(path.join(ROOT, f), 'utf8').includes(w), f);
});

test('the guides agree with the simulator on small tanks: no betta under 10 L, and the weight of a 90 cm tank', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const l of ['', 'en/', 'ja/']) {
    assert.ok(read(l + 'article-start.html').includes('30×20×25'), l + 'start');
    assert.ok(!/250 ?kg/.test(read(l + 'article-tank-size.html')) && /200 ?kg/.test(read(l + 'article-tank-size.html')), l + 'size');
  }
});

test('the about page tells the same first-tank story as the starting guide: a round bowl first, then the 90 cm tank', () => {
  for (const [l, w] of [['', '둥근 어항'], ['en/', 'round bowl'], ['ja/', '丸い水槽']]) for (const f of ['about.html', 'article-start.html']) assert.ok(fs.readFileSync(path.join(ROOT, l + f), 'utf8').includes(w), l + f);
});

test('Japanese pages say which animals and plants may not be kept in Japan, and only they do', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const g = read('ja/guide.html'), card = id => g.slice(g.indexOf(`id="${id}"`), g.indexOf('</article>', g.indexOf(`id="${id}"`)));
  for (const id of ['sh_cpo', 'sh_blue_cray', 'kr_mandarin', 'kr_ssogari', 'kr_yellowhead_catfish', 'kr_big_bitterling', 'pl_waterlettuce']) { assert.ok(card(id).includes('特定外来生物'), id); assert.ok(read('app/engine/ecosystem.js').includes(`'${id}'`), id); }
  assert.ok(!card('sh_cherry').includes('特定外来生物') && read('ja/fish-cpo-crayfish.html').includes('日本では飼育できません'));
  assert.ok(read('app/engine/ecosystem.js').includes("state.lang === 'ja' && JP_BANNED.has(id)") && !read('fish-cpo-crayfish.html').includes('jp-law'));
  assert.ok(read('ja/article-native.html').includes('この3点は韓国の決まりです') && !read('article-native.html').includes('jp-law'));
  assert.ok(/SJ\.jpBanned\?\.\(r\.id\)\) \{ r\.banned = true/.test(read('app/features/share-buy.js')) && read('app/features/share-buy.js').includes("${r.banned ? '' : `<a href="), 'no shop link for them in Japan');
  for (const f of ['en/guide.html', 'en/fish-cpo-crayfish.html']) assert.ok(read(f).includes('Check your local rules') && read(f).includes('England and Wales'), f);
  assert.ok(read('en/article-native.html').includes('They describe the rules in Korea'));
});

test('the biotope group does not claim that everything in it comes from the region', () => {
  const s = fs.readFileSync(path.join(ROOT, 'app/features/presets.js'), 'utf8');
  assert.ok(!s.includes('바닥 재료만 골라') && !s.includes('only fish, plants and floor materials') && s.includes('Some plants and algae eaters come from elsewhere'));
});

test('the suggested filter takes gentle-flow fish into account', () => {
  const s = fs.readFileSync(path.join(ROOT, 'app/engine/ecosystem.js'), 'utf8');
  assert.ok(s.includes('function suggestFilter(minLph, minBio, sp)') && s.includes('(tooStrong(a) - tooStrong(b)) ||') && s.includes('suggestFilter(needLph, 0, sp)') && s.includes('suggestFilter(0, needBio, sp)'));
});

test('guides tell search engines who wrote them and when, each with its own picture; home links use the address that is meant', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const d of ['', 'en/', 'ja/']) {
    const lead = [], og = [];
    for (const f of fs.readdirSync(path.join(ROOT, d)).filter(x => /^article-.*\.html$/.test(x))) {
      const h = read(d + f), o = JSON.parse(h.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
      assert.equal(o['@type'], 'Article', f); assert.equal(o.mainEntityOfPage, `https://sujoda.kr/${d}${f}`);
      const by = h.match(/<p class="muted">[^<]{2,14}Seongmin Kim[^<]*/)[0]; assert.ok(o.dateModified >= o.datePublished, f);
      for (const day of [o.datePublished, o.dateModified]) assert.ok(new RegExp(`(^|\\D)${+day.slice(8)}(\\D|$)`).test(by), f + day);
      const g = h.match(/og:image" content="https:\/\/sujoda\.kr\/([^"]+)/)[1]; assert.ok(fs.existsSync(path.join(ROOT, g)), g); og.push(g);
      lead.push(h.match(/<figure class="ph"><img [^>]*src="([^"]+)/)[1]);
    }
    assert.equal(new Set(og).size, og.length); assert.equal(og.length, 23); assert.ok(lead.length - new Set(lead).size <= 1, d + ' lead pictures repeated');
    for (const f of fs.readdirSync(path.join(ROOT, d)).filter(x => x.endsWith('.html') && x !== 'index.html')) assert.doesNotMatch(read(d + f), /href="index\.html/, d + f);
  }
  for (const d of ['en/', 'ja/']) assert.doesNotMatch(read(d + 'index.html').match(/<h1[\s\S]*?<\/h1>/)[0], /[가-힣]/);
});

test('a heater or cooler button never suits one fish by chilling the others, and no chiller is sold for a cool room', () => {
  const e = fs.readFileSync(path.join(ROOT, 'app/engine/ecosystem.js'), 'utf8');
  const i = e.indexOf('function heaterNeed('), b = e.slice(i, e.indexOf('function heaterNeedRaw(', i));
  assert.ok(i > 0 && b.length > 200); assert.match(b, /!needless && !ranges\.some\(r => off\(then, r\) && !off\(now, r\)\) && miss\(then\) < miss\(now\)/);
  assert.match(b, /kind === 'cooler' && unheated <= hi/); assert.match(e, /function tempWith\(action, ranges\)/);
  for (const d of ['', 'en/', 'ja/']) { const g = fs.readFileSync(path.join(ROOT, d + 'guide.html'), 'utf8'), k = g.indexOf("getElementById('guideTools').hidden=false"); assert.ok(k > 0 && k < g.indexOf('id="guideList"'), d); }
});

test('fix all leaves the substrate alone when the swap would hurt another animal, and says so', () => {
  const e = fs.readFileSync(path.join(ROOT, 'app/engine/ecosystem.js'), 'utf8');
  const i = e.indexOf('function fixableGearGaps('), j = e.indexOf('function autoFixAllGearGaps(');
  assert.match(e.slice(i, j), /&& !substrateHarm\(g\)/); assert.match(e.slice(j, j + 9000), /바닥재는 그대로 뒀어요/);
  assert.match(e, /function substrateHarm\(g\) \{\s+if \(g\.action\?\.kind !== 'substrate' \|\| g\.level === 'bad'\) return '';/);
});

test('a layout template picks a floor that suits the residents and names what no longer fits', () => {
  const e = fs.readFileSync(path.join(ROOT, 'app/engine/ecosystem.js'), 'utf8');
  const i = e.indexOf('function applyScapeTemplate('), b = e.slice(i, e.indexOf('function renderCompHTML(', i));
  assert.match(b, /hurt\('aqua_soil'\) > hurt\('river_sand'\)/); assert.match(b, /harmText\(newIssues\(before, residentIssues\(\)\), true\)/); assert.match(b, /harm \? 'warn' : 'ok'/);
  assert.ok(b.indexOf("hurt('aqua_soil')") > b.indexOf('state.plantItems.push'), 'judged with the stones in place');
});

test('the care plan of a saved tank counts its slope, stones and wood like the tank on screen', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const e = read('app/engine/ecosystem.js'), i = e.indexOf('function buildTankCarePlan('), b = e.slice(i, e.indexOf('const planSps', i));
  assert.match(b, /terrainProfile\(slotData\.substrateShape/); assert.match(b, /slotData\.hardscapeItems/); assert.match(b, /stockRoomWater\(exactL\)/);
  assert.match(read('app/features/care.js'), /p = plan\.stockPct;/);
});

test('the growth record follows every row and an undo takes its own rows back', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  assert.match(read('app/engine/simulation.js'), /const sig = JSON\.stringify\(\[state\.lang, show\.length, E\]\)/);
  for (const f of ['app/features/photo.js', 'app/features/ui.js']) assert.doesNotMatch(read(f), /stockCounts\[id\] = before;(?! SJ\.undoStockEvents\(\))/, f);
  assert.match(read('app/features/ui.js'), /SJ\.undoEvent\('treat'\)/);
});

test('nothing is called saved or restored when the browser could not keep it', () => {
  const read = f => fs.readFileSync(path.join(ROOT, 'app/features/' + f), 'utf8');
  assert.match(read('slots.js'), /if \(!slotsSave\(st\)\) return;/); assert.match(read('care.js'), /if \(!kept\) return;/); assert.match(read('care.js'), /if \(!careSave\(c\)\) \{ renderCare\(\); return; \}/);
  assert.match(read('find.js'), /if \(!tameoSave\(cur\)\) return;/); assert.match(read('share-buy.js'), /if \(!buyOwnedSave\(prevOwned, slotId\)\) return;/);
  const ui = read('ui.js'); assert.match(ui, /return favSave\(o\) \? idx < 0 : null/); assert.match(ui, /put\(favSave\(cleanFavs\)/); assert.match(ui, /put\(SJ\.buyOwnedImportAll/);
});

test('taking back a restored backup says what the browser had no room to put back', () => {
  const ui = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8'), i = ui.indexOf('const goBack = () => {'), b = ui.slice(i, ui.indexOf('fn: goBack\n', i));
  assert.ok(i > 0); for (const k of ['slotsSave(prevSlots)', "careSave(prevCare, 'default')", 'tameoSave(prevTameo)', 'buyOwnedImportAll(prevBuyOwned)']) assert.ok(b.includes('put(SJ.' + k), k);
  assert.ok(b.includes('put(favSave(prevFavs)')); assert.match(b, /if \(full\.length\) \{[\s\S]*fn: goBack \}\);\s*return;/);
});

test('opening a saved tank forgets the clock of the one that was fast-forwarding', () => {
  const ui = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8'), i = ui.indexOf('function applySavedData(');
  assert.match(ui.slice(i, ui.indexOf('}, data);', i)), /autoSim: false, _rtBack: false/);
});

test('undo to another tank brings back how that tank was run (clock, auto care, real mode, breeding)', () => {
  const r = fs.readFileSync(path.join(ROOT, 'app/render/tank.js'), 'utf8'), i = r.indexOf('const LIVE_KEYS = '), keys = r.slice(i, r.indexOf('];', i));
  for (const k of ['realTime', 'autoCare', 'realMode', 'breeding']) assert.ok(keys.includes(`'${k}'`), k);
  assert.match(r, /k === 'realTime' \? !!\(state\.realTime \|\| state\._rtBack\)/);
});

test('back to Day 1 takes back only the days lived in the tank, not the age animals came with', () => {
  const ui = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8'), i = ui.indexOf("getElementById('btnResetDay').addEventListener"), fn = ui.slice(i, ui.indexOf('markSetup();', i));
  assert.doesNotMatch(fn, /state\.fishAge\[k\] = 0;/);
  assert.match(fn, /if \(a < 99999\) state\.fishAge\[k\] = Math\.max\(0, /);
});

test('breeding, illness and treatment go on while the growth preview is open', () => {
  const sim = fs.readFileSync(path.join(ROOT, 'app/engine/simulation.js'), 'utf8');
  for (const fn of ['function breedDay()', 'function diseaseDay()']) { const i = sim.indexOf(fn); assert.ok(i > 0); assert.doesNotMatch(sim.slice(i, i + 220), /state\.previewDays/); }
});

test('the screen is kept on while the acclimation timer counts, so its chime can ring', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  assert.match(read('app/features/tools.js'), /classList\.toggle\('acclim-on', acclimRun\)/);
  const ui = read('app/features/ui.js'), i = ui.indexOf('function keepScreenOn()');
  assert.match(ui.slice(i, i + 500), /contains\('acclim-on'\)/);
});

test('the share card says in one line how the tank stands, from the app\'s own checks, and it can be switched off', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const s = read('app/features/share-buy.js'), i = s.indexOf('function tankVerdict()'), v = s.slice(i, s.indexOf('function buildShareImage', i));
  assert.ok(i > 0);
  assert.match(v, /checkSpeciesCompat\(sp, \{ forAdd: false \}\)/);
  assert.match(v, /stockingPctAdult/);
  assert.match(s, /id="shareVerdict" checked/);
  assert.match(s, /verdict: !vChk \|\| vChk\.checked/);
  assert.match(s, /opts\.verdict === false \? null : tankVerdict\(\)/);
});

test('the English site says "1 animal" and "1 plant", not "1 animals"', () => {
  for (const f of ['features/presets', 'features/ui', 'features/slots', 'features/photo', 'features/share-buy', 'engine/ecosystem']) {
    const s = fs.readFileSync(path.join(ROOT, 'app', `${f}.js`), 'utf8');
    assert.doesNotMatch(s, /\$\{[^}]{1,40}\} (animals|plants|stones|items)\b(?! are much)/, f);
  }
});

test('/en/ and /ja/ open in their own language even when another one was chosen before', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const s = read('app/engine/ecosystem.js');
  const src = s.slice(s.indexOf('    lang: (() => { try {') + '    lang: '.length, s.indexOf('    tankCollapsed: false,')).trim().replace(/,$/, '');
  const lang = ({ page = null, saved = null, nav = ['ko-KR'], search = '', installed = false }) => new Function('location', 'localStorage', 'document', 'navigator', 'window', `return ${src}`)(
    { search }, { getItem: () => saved }, { documentElement: { getAttribute: () => page } }, { languages: nav, userAgent: 'Mozilla/5.0 Chrome/130' }, { matchMedia: () => ({ matches: installed }) });
  assert.equal(lang({ page: 'ja', saved: 'ko' }), 'ja');
  assert.equal(lang({ page: 'en', saved: 'ko' }), 'en');
  assert.equal(lang({ page: 'ja', saved: 'ko', installed: true }), 'ko');   // an installed app always starts at one address
  assert.equal(lang({ saved: 'ja' }), 'ja');
  assert.equal(lang({ nav: ['ja-JP'] }), 'ja');
  assert.equal(lang({ nav: ['fr-FR'] }), 'en');
  assert.equal(lang({ page: 'ja', search: '?lang=en' }), 'en');
  const i = read('index.html');
  assert.ok(i.indexOf("lang = document.documentElement.getAttribute('data-page-lang')") < i.indexOf("lang = localStorage.getItem('aq_lang')"));
  assert.match(read('app/features/ui.js'), /setItem\('aq_lang', state\.lang\); \} catch \(_\) \{\}\n\s+langToAddress\(\);/);
  assert.match(read('app/features/ui.js'), /addEventListener\('popstate', langToAddress\)/);   // closing a window steps back to the old address
});

test('a filter far too big for a small tank is pointed out, and the one-tap plan takes it into account', () => {
  const s = fs.readFileSync(path.join(ROOT, 'app/engine/ecosystem.js'), 'utf8');
  const body = s.match(/function isFierce\(turnover, kept\) \{ (return [^}]*;) \}/)[1];
  const fierce = (n, ...prefs) => new Function('turnover', 'kept', 'FIERCE_TURNOVER', body)(n, prefs.map(flowPref => ({ flowPref })), 30);
  assert.equal(+s.match(/FIERCE_TURNOVER = (\d+)/)[1], 30);
  assert.equal(fierce(188, undefined), true);
  assert.equal(fierce(12, undefined), false);
  assert.equal(fierce(188), false);                       // an empty tank bothers nobody
  assert.equal(fierce(188, 'low', undefined), false);     // they have their own warning
  assert.equal(fierce(40, 'high'), false);
  assert.match(s, /if \(!spongeOnly && isFierce\(turnover, kept\)\)/);
  assert.match(s, /if \(!onlySp && isFierce\(tv, /);
  assert.match(s, /const tooStrong = [^\n]*FIERCE_TURNOVER/);   // and such a filter is not what the app suggests
});

test('tanks of 20-30 cm have filters of their own size, and shrimp are offered a sponge', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const eq = read('app/data/equipment.js'), lph = id => +eq.match(new RegExp(`id: '${id}'[^\\n]*?lph: (\\d+)`))[1];
  assert.ok(lph('sponge_mini') <= 60 && lph('hob_nano') <= 60 && lph('hob_small') <= 120);
  const e = read('app/engine/ecosystem.js');
  assert.match(e, /function spongeFor\(netL, haveLph = 0\)/);
  assert.equal((e.match(/spongeFor\(c\.netL/g) || []).length, 2);
  assert.match(e, /\|\| c\.bioCapacity \* 0\.45 >= stockRoomFilterMax\(c\.netL\)\) return/);   // filters at their limit: fewer animals, not one more filter
  assert.match(e, /spongeFirst && \(a\.type !== 'sponge'\) - \(b\.type !== 'sponge'\)/);
  const t = read('app/render/tank.js');
  assert.match(t, /floorBotSp = groundUnder\(/);   // a sponge filter is not buried by sloping sand
  assert.match(t, /f\.single \? \[-6\] : \[-16, 4\]/);
  assert.match(read('app/features/view3d-gear.js'), /g\.single \? \[0\] : \[-1\.9, 1\.9\]/);
});

test('gear advice can be followed to its end: the wrong chiller is swapped, and filters are not piled up', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  const s = SJ.state, follow = () => {
    const path = [];
    for (let i = 0; i < 6; i++) {
      SJ.recalcAndRenderAll(true);
      const g = SJ.getTankGearGaps().find(x => x.action);
      if (!g) return path;
      path.push(g.action.id); SJ.applyGearAction(g.action.kind, g.action.id);
    }
    return [...path, 'endless'];
  };
  Object.assign(s, { hardscapeItems: [], plantItems: [], plantCounts: {}, fishAge: {}, co2Mode: 'none', airPumpId: 'none', wavePumpId: 'none', filterClog: 0, substrateId: 'black_sand', waterLevel: 1 });
  Object.assign(s, { tankPresetId: 'tank60', stockCounts: { tr_neon: 6 }, selectedFilterIds: ['eheim_2213'], heaterId: 'chiller_18', coolerId: 'none', roomTemp: 31 });
  follow();
  assert.ok(s.computed.temp >= 22 && s.computed.temp <= 27, `neon tetras left at ${s.computed.temp}`);
  Object.assign(s, { tankPresetId: 'cube20', substrateId: 'bare', stockCounts: { tr_cardinal: 4 }, selectedFilterIds: ['hob_nano', 'sponge_twin'], heaterId: 'heater_25', roomTemp: 21 });
  assert.deepEqual(follow(), []);                                        // full: another filter would not help
  Object.assign(s, { stockCounts: { sh_cherry: 5 }, selectedFilterIds: [] });
  assert.deepEqual(follow().slice(0, 1), ['sponge_mini']);
  assert.deepEqual(errors, []);
});

test('a species that suits the cooler in place needs no heater change; lamp advice fits the tank', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  const s = SJ.state;
  SJ.applySetupPreset('beginner', true);
  Object.assign(s, { plantItems: [], plantCounts: {}, stockCounts: {}, tankPresetId: 'tank60w', heaterId: 'none', coolerId: 'chiller_comp', roomTemp: 26 });
  SJ.calculateEcosystem();
  const shiri = SJ.SPECIES.find(x => x.id === 'kr_true_shiri');
  assert.ok(s.computed.temp > shiri.temp[1], 'empty tank is kept warmer than the fish likes');
  assert.ok(!SJ.renderCompatDetailHTML(shiri).includes('data-apply-kind="heater"'), 'the chiller follows the fish: nothing to change');
  const plant = (id, tank, light, pct) => {
    Object.assign(s, { tankPresetId: tank, lightId: light, lightBrightness: pct, stockCounts: {}, plantItems: [{ uid: 'p0', id, size: 'M', nx: 0.5, ny: 0.85 }], plantCounts: { [id]: 1 } });
    SJ.calculateEcosystem();
    return SJ.getTankGearGaps().filter(g => /조명/.test(g.text));
  };
  assert.equal(plant('pl_christmas_moss', 'tank30', 'off', 80)[0].action.id, 'basic_led');
  assert.equal(plant('pl_cuba', 'tank90w', 'twinstar_s600', 50)[0].action.kind, 'light', 'full brightness would not be enough');
  const top = plant('pl_cuba', 'tank150', 'track_spot5', 100)[0];
  assert.ok(!top.action && /하나 더/.test(top.text), 'the strongest lamp is already on');
  assert.deepEqual(errors, []);
});

test('light card: medium plants under low light grow slowly, high-light plants still get the warning', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  const s = SJ.state, L = SJ.LIGHTS.find(l => l.id === 'basic_led');
  const hint = (id) => {
    Object.assign(s, { tankPresetId: 'tank60w', lightId: 'basic_led', lightBrightness: 60, plantItems: [{ uid: 'p0', id, size: 'M', nx: 0.5, ny: 0.85 }], plantCounts: { [id]: 1 } });
    SJ.calculateEcosystem();
    return SJ.lightHintHTML(L);
  };
  assert.match(hint('pl_sagittaria'), /자라지만 느려요/);
  assert.match(hint('pl_cuba'), /수초에 .*필요/);
  assert.match(hint('pl_christmas_moss'), /충분/);
  assert.deepEqual(errors, []);
});

test('every page with a footer shows one copyright line', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const d of ['', 'en/', 'ja/']) {
    const line = `© 2026–2027 ${d ? 'Sujoda' : '수조다'}`;
    for (const f of fs.readdirSync(path.join(ROOT, d || '.')).filter(x => x.endsWith('.html'))) {
      const s = read(d + f);
      if (s.includes('<footer')) assert.equal(s.split(line).length, 2, d + f);
    }
  }
});

test('care notebook: an entry from another year shows its year', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  const y = new Date().getFullYear();
  const d = SJ.careLoad();
  d.log = [{ d: `${y}-01-01`, k: 'wc' }, { d: `${y - 1}-12-28`, k: 'filter' }];
  SJ.careSave(d); SJ.renderCare();
  const src = fs.readFileSync(path.join(ROOT, 'app/features/care.js'), 'utf8');
  const md = new Function('careToday', src.match(/const careMd = [^\n]+/)[0] + '\nreturn careMd;')(() => `${y}-01-02`);
  assert.equal(md(`${y}-01-01`), '01/01');
  assert.equal(md(`${y - 1}-12-28`), `${y - 1}/12/28`);
  assert.ok(!/\.slice\(5\)\.replace\('-', '\/'\)/.test(src), 'no date without its year left');
  assert.deepEqual(errors, []);
});

test('one-tap fix swaps heater and cooler together when a tank mate is the one that cannot take the heat', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  const s = SJ.state;
  SJ.applySetupPreset('beginner', true);
  Object.assign(s, { plantItems: [], plantCounts: {}, hardscapeItems: [], stockCounts: { sh_yellow: 2 }, tankPresetId: 'cube30h', heaterId: 'chiller_18', coolerId: 'none', roomTemp: 28 });
  SJ.calculateEcosystem();
  const sp = SJ.SPECIES.find(x => x.id === 'sh_nerite');
  Object.assign(s, JSON.parse(JSON.stringify(SJ.planSpeciesFix(sp).cur)));
  SJ.calculateEcosystem();
  assert.ok(s.computed.temp >= sp.temp[0] && s.computed.temp <= 28, `water ${s.computed.temp}`);
  assert.deepEqual(errors, []);
});

test('ceiling lights hung with fewer lamps: card tells the real light, a new lamp comes with its own count', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  const s = SJ.state;
  SJ.applySetupPreset('beginner', true);
  Object.assign(s, { tankPresetId: 'cube45h', lightId: 'ceiling_pendant2', lightSpots: 1, lightBrightness: 100, stockCounts: {}, co2Mode: 'pressurized', plantItems: [{ uid: 'p0', id: 'pl_cuba', size: 'M', nx: 0.5, ny: 0.85 }], plantCounts: { pl_cuba: 1 } });
  SJ.calculateEcosystem();
  assert.match(SJ.lightHintHTML(SJ.LIGHTS.find(l => l.id === 'ceiling_pendant2')), /필요/);
  for (let i = 0; i < 4; i++) { const g = SJ.getTankGearGaps().find(x => x.action && /light|bright/.test(x.action.kind)); if (!g) break; SJ.applyGearAction(g.action.kind, g.action.id); SJ.calculateEcosystem(); }
  assert.ok(!SJ.getTankGearGaps().some(g => /조명/.test(g.text)), 'the advice, once followed, is gone');
  assert.deepEqual(errors, []);
});

test('shopping budget: a costly lamp, blower or pump is not priced like the cheapest of its kind', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  const s = SJ.state;
  SJ.applySetupPreset('beginner', true);
  const row = (set, id) => { Object.assign(s, set); SJ.calculateEcosystem(); const g = SJ.buyListGroups().find(x => x.k === 'gear'); const r = g.rows.find(x => x.id === id); assert.ok(r, id); return SJ.buyRowBudgetKrw('gear', r, SJ.getTankDims()); };
  const plain = row({ lightId: 'basic_led' }, 'basic_led');
  assert.ok(row({ lightId: 'ada_solar_rgb' }, 'ada_solar_rgb')[0] > plain[1] * 5);
  assert.ok(row({ airPumpId: 'hiblow_hp60' }, 'hiblow_hp60')[0] > row({ airPumpId: 'suisaku_sspp7s' }, 'suisaku_sspp7s')[1]);
  const spots = n => row({ lightId: 'track_spot3', lightSpots: n }, 'track_spot3');
  assert.ok(spots(5)[1] > spots(1)[1] * 4);
  spots(5); const live = SJ.buyBudgetRange(SJ.buyListGroups()).text, saved = SJ.setupData(); spots(1);
  assert.equal(SJ.estimateSetupBudget(saved), live, 'a saved tank keeps its lamp count');
  const src = fs.readFileSync(path.join(ROOT, 'app/features/share-buy.js'), 'utf8').match(/const GEAR_KRW = \{([\s\S]*?)\n  \};/)[1];
  const known = new Set([...SJ.LIGHTS, ...SJ.AIR_PUMPS, ...SJ.WAVE_PUMPS].map(x => x.id));
  for (const m of src.matchAll(/(\w+): \[(\d+), (\d+)\]/g)) { assert.ok(known.has(m[1]), m[1]); assert.ok(+m[2] < +m[3], m[1]); }
  assert.deepEqual(errors, []);
});

test('budget-friendly setups: their own group, cheaper than the usual ones, and every card shows the price its shopping list will show', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  const low = {};
  for (const p of SJ.SETUP_PRESETS) {
    SJ.applySetupPreset(p.id, true);
    const live = SJ.buyBudgetRange(SJ.buyListGroups());
    low[p.id] = live.krwHi;
    SJ.presetQuery = ''; SJ.presetLevel = 0; SJ.presetSize = 'all'; SJ.presetGroup = p.group || 'fish';
    const before = SJ.tankSig(), card = SJ.renderPresetResultsHTML().split('<div class="ps-card"').find(c => c.includes(`data-preset-apply="${p.id}"`));
    assert.ok(card.includes(`💰 ${live.text}`), `${p.id}: ${live.text}`);
    assert.equal(SJ.tankSig(), before, 'showing prices must not touch the tank');
  }
  const value = SJ.SETUP_PRESETS.filter(p => p.group === 'value');
  assert.equal(value.length, 4);
  assert.ok(low.v_neon < low.beginner && low.v_betta < low.beginner_betta && low.v_shrimp < low.beginner_shrimp && low.v_guppy < low.intermediate_guppy, JSON.stringify(low));
  assert.deepEqual(errors, []);
});

test('budget-friendly setups are found by the words people use for cheap', () => {
  for (const [lang, words] of [['ko', ['저렴', '싼', '가성비', '절약']], ['en', ['cheap', 'budget']], ['ja', ['安い', 'コスパ']]]) {
    const { SJ } = bootAppInVm({ lang });
    const ids = SJ.SETUP_PRESETS.filter(p => p.group === 'value').map(p => p.id);
    for (const w of words) { SJ.presetQuery = w; const h = SJ.renderPresetResultsHTML(); for (const id of ids) assert.ok(h.includes(`data-preset-apply="${id}"`), `${lang} ${w} ${id}`); }
  }
});

test('the number of ceiling lamps survives a reload and opening a slot; a damaged one falls back to the set\'s own', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  const s = SJ.state, back = (v) => { const d = JSON.parse(JSON.stringify(SJ.setupData())); d.lightSpots = v; SJ.applySavedData(d); return s.lightSpots; };
  SJ.applySetupPreset('beginner', true);
  s.lightId = 'track_spot3';
  for (const n of [1, 2, 5, null]) assert.equal(back(n), n);
  for (const bad of ['5', {}, 0, -1, 1e9, 2.5]) assert.equal(back(bad), null, JSON.stringify(bad));
  s.lightSpots = 5; SJ.recalcAndRenderAll(true);
  const a = SJ.saveToSlot('A'), watts = SJ.getLight().watts;
  SJ.applySetupPreset('v_guppy', true); SJ.saveToSlot('B');
  SJ.switchToSlot(a.id);
  assert.equal(s.lightSpots, 5); assert.equal(SJ.getLight().watts, watts);
  assert.deepEqual(errors, []);
});

test('notes kept for a tank before it was saved can be brought into its own notebook', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  SJ.applySetupPreset('beginner', true); SJ.saveToSlot('A');
  SJ.applySetupPreset('v_guppy', true);
  SJ.careSave({ log: [{ d: '2027-01-02', k: 'wc' }], every: { wc: 10 } }, 'default');
  SJ.saveToSlot('B');
  const card = win.document.getElementById('careCard');
  assert.ok(card.innerHTML.includes('data-care-move') && card.innerHTML.includes('기록 1건'), 'an empty notebook says where the notes are');
  SJ.setCareSlot('default');
  assert.ok(!card.innerHTML.includes('data-care-move'));
  assert.deepEqual(errors, []);
});

test('a backup of a tank with thousands of animals is read back; damaged ones are still refused', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  const s = SJ.state;
  SJ.applySetupPreset('beginner', true);
  for (const x of SJ.SPECIES.slice(0, 10)) s.stockCounts[x.id] = 200;
  SJ.recalcAndRenderAll(true); SJ.saveToSlot('큰 어항');
  const text = JSON.stringify(SJ.buildBackupPayload()), o = JSON.parse(text);
  assert.ok(Object.keys(o.data.fishAge).length > 1500, 'every animal has an entry of its own');
  SJ.applySetupPreset('v_betta', true);
  assert.equal(SJ.importBackupText(text), true);
  for (const x of SJ.SPECIES.slice(0, 10)) assert.equal(s.stockCounts[x.id], 200);
  const many = { ...o.data, fishAge: Object.fromEntries(Array.from({ length: 20001 }, (_, i) => ['a_' + i, 1])) };
  assert.equal(SJ.backupDataOk(many), false);
  assert.equal(SJ.backupDataOk({ ...o.data, heaterId: '<b>' }), false);
  assert.deepEqual(errors, []);
});

test('r594: a stocked betta is judged as it is, and the home card offers a new tank, power and cycling', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  const betta = SJ.SPECIES.find(s => s.id === 'tr_betta');
  const fights = o => SJ.checkSpeciesCompat(betta, o).reasons.some(r => r.level === 'bad' && /수컷 베타/.test(r.text));
  SJ.state.stockCounts = { tr_betta: 1 };
  assert.equal(fights({ forAdd: false }), false, 'one betta is fine as it is');
  assert.equal(fights(), true, 'one more is not');
  SJ.state.stockCounts = { tr_betta: 2 };
  assert.equal(fights({ forAdd: false }), true);
  const ui = read('app/features/ui.js');
  assert.match(ui, /forAdd: !\(state\.stockCounts\[sp\.id\] > 0\)/);
  for (const a of ['data-view="new"', 'data-sh="power"', 'data-sh="cycle"']) assert.ok(ui.includes(a), a);
  const ids = ui.match(/EASY_LAYOUT = new Set\(\[([^\]]+)/)[1].match(/[a-z]+_[a-z_]+/g);
  for (const id of ids) {
    const it = SJ.PLANTS.find(p => p.id === id) || SJ.HARDSCAPES.find(h => h.id === id);
    assert.ok(it, id);
    if (it.co2Need) assert.equal(it.co2Need.ko, '불필요', id);
  }
  assert.deepEqual(errors, []);
});

test('r595: beginner picks never hide what is in the tank, and a finished tank shows full lists again', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  const ui = read('app/features/ui.js');
  assert.match(ui, /!BEGINNER_SPECIES\.has\(sp\.id\) && !\(state\.stockCounts\[sp\.id\] > 0\)/);
  assert.match(ui, /!EASY_LAYOUT\.has\(item\.id\) && !\(/);
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  SJ.state.fishTag = 'beginner'; SJ.state.layoutEasyOnly = true; SJ.state._autoEasy = true;
  SJ.applySetupPreset('starter', true);
  assert.equal(SJ.state.fishTag, '');
  assert.equal(SJ.state.layoutEasyOnly, false);
  SJ.state.fishTag = 'beginner';   // chosen by the visitor: stays
  SJ.applySetupPreset('starter', true);
  assert.equal(SJ.state.fishTag, 'beginner');
  assert.deepEqual(errors, []);
});

test('r595: plant balance: dimming against algae stops before the plants go dark', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  SJ.applySetupPreset('beginner', true);
  Object.assign(SJ.state, { lightId: 'wrgb_plant', lightBrightness: 60, co2Mode: 'off', liquidFert: false, algaeLevel: 50 });
  let taps = 0;
  for (; taps < 12; taps++) {
    SJ.calculateEcosystem();
    const f = SJ.calcPlantBalance().fixes[0];
    if (!f) break;
    const [k, v] = f.act.split(':');
    if (k === 'dim') SJ.state.lightBrightness = +v; else if (k === 'fert') SJ.state.liquidFert = v === '1'; else break;
  }
  const end = SJ.calcPlantBalance();
  assert.equal(end.fixes.length, 0);
  assert.ok(end.lightScore >= 35, 'light ' + end.lightScore);
  assert.match(end.tip, /이미 세지 않아요/);
  assert.deepEqual(errors, []);
});

test('r596: one stocking scale, judged full-grown; words explained where they stand', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  const lv = (stockingPct, stockingPctAdult) => SJ.stockLevel({ stockingPct, stockingPctAdult }).lv;
  assert.deepEqual([lv(20, 80), lv(37, 81), lv(37, 100), lv(37, 103), lv(101, 120)], ['ok', 'full', 'full', 'warn', 'bad']);
  assert.equal(SJ.stockLevel({ stockingPct: 37, stockingPctAdult: 103 }).label, '다 자라면 과밀');
  const h = SJ.renderTermHelp();
  for (const w of ['수용률', 'pH', 'GH', 'NH₃', '80%까지 여유']) assert.ok(h.includes(w), w);
  assert.deepEqual(errors, []);
});

test('r597: whenever the chip says overcrowded, the report says why', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  SJ.applySetupPreset('beginner', true);
  const seen = { over: 0, little: 0 };
  for (let n = 10; n <= 60; n++) {
    SJ.state.stockCounts = { tr_neon: n }; SJ.state.fishAge = {};
    SJ.calculateEcosystem();
    const c = SJ.state.computed, told = c.diagnostics.filter(d => d.level !== 'info' && /수용률|과밀/.test(d.text)).length;
    if (/^(warn|bad)$/.test(SJ.stockLevel(c).lv)) { seen.over++; if (c.stockingPct <= 110) seen.little++; assert.ok(told >= 1, n + ' fish, ' + c.stockingPct + '%'); }
    else assert.equal(told, 0, n + ' fish');
  }
  assert.ok(seen.over > 5 && seen.little > 0);
  assert.deepEqual(errors, []);
});

test('r598: a room temperature being tested is said in the report, with the way back', () => {
  const { SJ, errors, window: win } = bootAppInVm({ lang: 'ko' });
  SJ.applySetupPreset('starter', true);
  const line = () => { SJ.calculateEcosystem(); return SJ.state.computed.diagnostics.find(d => /data-diag-room="back"/.test(d.more || '')); };
  assert.equal(line(), undefined);
  win.localStorage.setItem('aq_room_test', JSON.stringify({ was: 22, test: 29 }));
  SJ.state.roomTemp = 29;
  assert.match(line().more, /원래 22°C로/);
  SJ.state.roomTemp = 24;   // changed by hand: no longer a test
  assert.equal(line(), undefined);
  win.localStorage.setItem('aq_room_test', '{broken');
  assert.equal(line(), undefined);
  assert.deepEqual(errors, []);
});

test('r599: a tank unchanged since it was saved to its slot is not offered a second, identical backup', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  SJ.applySetupPreset('beginner', true);
  assert.ok(!SJ.activeSlotKept());
  SJ.saveToSlot('거실');
  assert.equal(SJ.activeSlotKept().name, '거실');
  assert.equal(SJ.isActiveSlotDirty(), false);
  SJ.state.stockCounts = { tr_neon: 3 };
  assert.equal(SJ.isActiveSlotDirty(), true);   // changed: keeping the slot as it was needs the backup button
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  assert.match(read('app/features/presets.js'), /!\(inSlot && !SJ\.isActiveSlotDirty\(\)\)/);
  assert.match(read('app/features/share-buy.js'), /\$\{offerBackup \?/);
  assert.deepEqual(errors, []);
});

test('r600: the tank is called by the setup it came from, and every way out of it takes the name away', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  SJ.applySetupPreset('v_guppy', true);
  assert.equal(SJ.state.setupId, '');   // the example of a first visit is not theirs
  SJ.applySetupPreset('intermediate_guppy');
  assert.equal(SJ.state.setupId, 'intermediate_guppy');
  assert.equal(SJ.setupData().setupId, 'intermediate_guppy');
  const o = SJ.buildSharePayload(); SJ.applySharePayload(o);
  assert.equal(SJ.state.setupId, '');
  assert.deepEqual(errors, []);
});

test('r600: what the pages say about the first visit and about contact is what a visitor finds', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const d of ['', 'en/', 'ja/']) {
    assert.doesNotMatch(read(d + 'index.html'), /의 이메일로|by email from|のメールで/);
    assert.doesNotMatch(read(d + 'article-start.html'), /예시 어항이 열리|example tank opens|見本の水槽が表示/);
  }
  assert.match(read('app/features/view3d.js'), /const lowEnd = softGL \|\|/);
});

test('r601: a tank keeps its setup name only while the setup\'s main animal lives in it', () => {
  const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  assert.match(read('app/features/ui.js'), /state\.stockCounts\[main\[0\]\] > 0/);
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  for (const p of SJ.SETUP_PRESETS) assert.ok(Object.values(p.fish || {}).some(n => n > 0), p.id + ' has an animal to be known by');
  assert.equal(typeof SJ.refreshHomeCard, 'function');
  assert.match(read('app/features/ui.js'), /if \(!exKept \|\| state\.setupId\) return false;/);
  assert.deepEqual(errors, []);
});
