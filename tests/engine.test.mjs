import test from 'node:test';
import assert from 'node:assert/strict';
import { bootAppInVm } from './helpers/runtime-harness.mjs';

test('Tank dimensions & real water volume calculation', () => {
  const { SJ } = bootAppInVm();
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.substrateDepthCm = 5;
  SJ.state.waterLevel = 1;
  SJ.calculateEcosystem();

  const dims = SJ.getTankDims();
  assert.equal(dims.w, 60);
  assert.equal(dims.d, 30);
  assert.equal(dims.h, 36);
  // Gross volume is 64.8 L; after rim margin + 5 cm substrate netL must be smaller and positive
  assert.ok(SJ.state.computed.grossL > 60 && SJ.state.computed.grossL <= 65, `Unexpected grossL: ${SJ.state.computed.grossL}`);
  assert.ok(SJ.state.computed.netL > 40 && SJ.state.computed.netL < SJ.state.computed.grossL, `Unexpected netL: ${SJ.state.computed.netL}`);

  // Custom dimensions clamp properly
  SJ.state.tankPresetId = 'custom';
  SJ.state.customW = 500;
  SJ.state.customD = 5;
  SJ.state.customH = 200;
  const clamped = SJ.getTankDims();
  assert.equal(clamped.w, 200);
  assert.equal(clamped.d, 15);
  assert.equal(clamped.h, 100);
});

test('Heat balance calculation reflects heater wattage and room temperature', () => {
  const { SJ } = bootAppInVm();
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.roomTemp = 18;
  SJ.state.heaterId = 'heater_25';
  SJ.state.heaterWatts = 100;
  const warm = SJ.heatCalc();
  assert.equal(warm.room, 18);
  assert.ok(warm.temp >= 24 && warm.temp <= 26, `100W heater in 60cm tank at 18C room should reach ~25C, got ${warm.temp}`);
  assert.ok(warm.duty > 0 && warm.duty <= 1, `Expected positive duty cycle, got ${warm.duty}`);

  // Turning off heater leaves tank at room temperature
  SJ.state.heaterId = 'none';
  const unheated = SJ.heatCalc();
  assert.ok(unheated.temp <= 19, `Unheated tank at 18C room should stay near 18C, got ${unheated.temp}`);
  assert.equal(unheated.duty, 0);
});

test('Species compatibility detects compatible pairs vs temperature/predation/size conflicts', () => {
  const { SJ } = bootAppInVm();
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.heaterId = 'heater_25';
  SJ.state.heaterWatts = 100;
  SJ.state.selectedFilterIds = ['canister_2213'];
  SJ.state.substrateId = 'aquasoil';
  SJ.state.stockCounts = { tr_neon: 8 };
  SJ.calculateEcosystem();

  const pandaCory = SJ.SPECIES.find(s => s.id === 'tr_cory_panda');
  const okCompat = SJ.checkSpeciesCompat(pandaCory);
  assert.equal(okCompat.level, 'ok', `Neon + Panda Cory in 60cm/25C tank should be ok, got ${okCompat.level}: ${JSON.stringify(okCompat.issues)}`);

  // Cold-water Korean native (kr_shiri, max 21C) in a 25C tropical tank should trigger warning/danger
  const shiri = SJ.SPECIES.find(s => s.id === 'kr_shiri');
  const coldCompat = SJ.checkSpeciesCompat(shiri);
  assert.notEqual(coldCompat.level, 'ok', 'Cold-water shiri in 25C heated tank should warn or be bad');

  // Large predator (Oscar) in a 60cm tank with Neon Tetras must be bad
  const oscar = SJ.SPECIES.find(s => s.id === 'tr_oscar');
  const predCompat = SJ.checkSpeciesCompat(oscar);
  assert.equal(predCompat.level, 'bad', 'Oscar with Neon Tetras in 60cm tank must be bad');
});

test('Stocking calculation grows with fish count and distinguishes current vs adult size', () => {
  const { SJ } = bootAppInVm();
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank45';
  SJ.state.selectedFilterIds = ['sponge_twin'];
  SJ.state.stockCounts = { tr_neon: 5 };
  SJ.calculateEcosystem();
  const smallStock = SJ.state.computed.stockingPct;

  SJ.state.stockCounts = { tr_neon: 25 };
  SJ.calculateEcosystem();
  const largeStock = SJ.state.computed.stockingPct;
  assert.ok(largeStock > smallStock * 3, `Expected stocking to scale with fish count (${smallStock}% -> ${largeStock}%)`);
  assert.ok(SJ.state.computed.stockingPctAdult >= SJ.state.computed.stockingPct);
});

test('Nitrogen cycle progresses from fresh tank through ammonia/nitrite to cycled state and responds to 50% water change', () => {
  const { SJ } = bootAppInVm();
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['canister_2213'];
  SJ.state.heaterId = 'heater_25';
  SJ.state.heaterWatts = 100;
  SJ.state.stockCounts = { tr_neon: 8 };
  SJ.state.cycleMaturity = 0;
  SJ.state.cycleNo2 = 0;
  SJ.state.ammonia = 0;
  SJ.state.nitrite = 0;
  SJ.state.nitrate = 0;
  SJ.calculateEcosystem();

  // Simulate 3 days with feeding → ammonia accumulates
  for (let d = 0; d < 3; d++) {
    SJ.feedFish();
    SJ.advanceSimulationHours(24);
  }
  const earlyNh3 = SJ.state.ammonia;
  assert.ok(earlyNh3 > 0, `Expected ammonia buildup in uncycled tank, got ${earlyNh3}`);

  // 50% water change should roughly halve nitrogen compounds
  const beforeWcNh3 = SJ.state.ammonia;
  SJ.doWaterChange50();
  assert.ok(SJ.state.ammonia < beforeWcNh3 * 0.65, `Expected 50% water change to cut NH3 (${beforeWcNh3} -> ${SJ.state.ammonia})`);

  // Simulate 30 more days with periodic feeding & weekly water changes → maturity increases significantly
  for (let d = 0; d < 30; d++) {
    if (d % 2 === 0) SJ.feedFish();
    SJ.advanceSimulationHours(24);
    if (d % 7 === 6) SJ.doWaterChange50();
  }
  assert.ok(SJ.state.cycleMaturity > 50, `Expected cycle maturity > 50% after 33 days, got ${SJ.state.cycleMaturity}`);
});

test('Share link encode/decode round-trip and backup validation', async () => {
  const { SJ } = bootAppInVm();
  SJ.applySetupPreset('starter', true);

  const payload = SJ.buildSharePayload();
  const encoded = await SJ.encodeShare(payload);
  assert.ok(typeof encoded === 'string' && encoded.length > 20);
  const decoded = await SJ.decodeShare(encoded);
  assert.equal(decoded.tankPresetId, 'tank45');
  assert.equal(decoded.substrateId, 'black_sand');
  assert.deepEqual(decoded.stockCounts, { wn_jp_medaka_youkihi: 6, tr_white_cloud: 8, sh_nerite: 1 });

  // Backup validation accepts valid state snapshot and rejects corrupted/foreign inputs
  assert.equal(SJ.backupDataOk({ tankPresetId: 'tank60', substrateId: 'aquasoil', stockCounts: { tr_neon: 6 }, hardscapeItems: [], plantItems: [] }), true);
  assert.equal(SJ.backupDataOk(null), false);
  assert.equal(SJ.backupDataOk({}), false);
  assert.equal(SJ.backupDataOk({ tankPresetId: 'nonexistent_tank_xyz' }), false);
});

test('Korean shopping list routes individual Coupang item links, category fallbacks, includes DIY CO2/fert/supplies, and keeps livestock on plain Naver search', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  SJ.applySetupPreset('starter', true);
  SJ.state.co2Mode = 'diy';
  SJ.state.liquidFert = true;

  // Tank row must carry actual tankPresetId (not generic "tank") for individual Coupang product links
  const groups = SJ.buyListGroups();
  const tankRow = groups.find(g => g.k === 'tank').rows[0];
  assert.equal(tankRow.id, 'tank45');
  assert.equal(tankRow.ck, 'tank');

  // DIY CO2 appears in gear; liquidFert + 4 care essentials appear in supplies
  const gearRows = groups.find(g => g.k === 'gear').rows;
  assert.ok(gearRows.some(r => r.id === 'co2_diy'), 'Expected DIY CO2 in gear list');
  const supRows = groups.find(g => g.k === 'supplies').rows;
  for (const reqId of ['liquid_fert', 'sup_dechlor', 'sup_thermometer', 'sup_testkit', 'sup_siphon']) {
    assert.ok(supRows.some(r => r.id === reqId), `Expected ${reqId} in supplies list`);
  }

  // Use isolated koLinks to verify exact precedence & labels
  SJ.AFFILIATE.koLinks.cat = { tank: 'https://link.coupang.com/a/CatTank123', substrate: 'https://link.coupang.com/a/CatSub456' };
  SJ.AFFILIATE.koLinks.item = { tank45: 'https://link.coupang.com/a/ItemTank45' };

  // Item link overrides category link (button stays unified "검색 ›" while official disclosure is displayed)
  assert.equal(SJ.buyIsAffiliate('tank', tankRow), true);
  assert.equal(SJ.buySearchUrl(tankRow.q, 'tank', tankRow), 'https://link.coupang.com/a/ItemTank45');
  assert.equal(SJ.buyLinkLabel('tank', tankRow), '검색 ›');

  // Category link used when item link is absent
  const subRow = groups.find(g => g.k === 'substrate').rows[0];
  assert.equal(SJ.buyIsAffiliate('substrate', subRow), true);
  assert.equal(SJ.buySearchUrl(subRow.q, 'substrate', subRow), 'https://link.coupang.com/a/CatSub456');
  assert.equal(SJ.buyLinkLabel('substrate', subRow), '검색 ›');

  // Unlinked item stays plain Naver search
  const plantRow = groups.find(g => g.k === 'plant').rows[0];
  assert.equal(SJ.buyIsAffiliate('plant', plantRow), false);
  assert.match(SJ.buySearchUrl(plantRow.q, 'plant', plantRow), /^https:\/\/search\.shopping\.naver\.com\//);
  assert.equal(SJ.buyLinkLabel('plant', plantRow), '검색 ›');

  // Livestock NEVER becomes a Coupang affiliate link
  const stockRow = groups.find(g => g.k === 'stock').rows[0];
  assert.equal(SJ.buyIsAffiliate('stock', stockRow), false);
  assert.match(SJ.buySearchUrl(stockRow.q, 'stock', stockRow), /^https:\/\/search\.shopping\.naver\.com\//);

  // Disclosure includes official Coupang Partners notice when links are configured
  assert.match(SJ.buyDisclosure(), /쿠팡 파트너스/);
});

test('JSON backup export and restore preserves real-tank care notebook (aq_care) and validates malformed care data', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  SJ.applySetupPreset('starter', true);
  const sampleCare = { log: [{ d: '2026-12-18', k: 'wc' }, { d: '2026-12-17', k: 'note', v: 'pH 6.8, NO3 10' }], every: { wc: 7, filter: 30 } };
  SJ.careSave(sampleCare);

  const payload = SJ.buildBackupPayload();
  assert.deepEqual(JSON.parse(JSON.stringify(payload.care)), sampleCare);
  assert.equal(SJ.careDataOk(sampleCare), true);
  assert.equal(SJ.careDataOk({ log: [{ d: '2026-12-18', k: 'note', v: '<script>x</script>' }], every: {} }), false);
  assert.equal(SJ.careDataOk({ log: [], every: { wc: 9999 } }), false);

  // Clear local care & tank, then restore from backup JSON
  SJ.careSave({ log: [], every: {} });
  SJ.setEmptyTank();
  assert.equal(SJ.importBackupText(JSON.stringify(payload)), true);
  assert.equal(SJ.state.tankPresetId, 'tank45');
  assert.deepEqual(JSON.parse(JSON.stringify(SJ.careLoad())), sampleCare);
});

test('Plant S/M/L sizing preserves clump width on S stems and caps L foreground height', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  const valS = SJ.getItemCm('pl_vallisneria', 'S');
  const valM = SJ.getItemCm('pl_vallisneria', 'M');
  assert.equal(valS.w, 5.2, 'S tall plant should retain 0.65x clump width instead of shrinking to 0.42x');
  assert.ok(valS.h < valM.h * 0.5, 'S tall plant height should still be trimmed like a young shoot');

  const hgL = SJ.getItemCm('pl_hairgrass', 'L');
  const hgM = SJ.getItemCm('pl_hairgrass', 'M');
  assert.equal(hgL.w, 11.6, 'L foreground plant width spreads to 1.45x');
  assert.ok(hgL.h <= hgM.h * 1.2, `L foreground height should stay compact (${hgL.h}cm vs M ${hgM.h}cm)`);
});

test('Multi-tank slots save, auto-preserve on switch, duplicate, delete, and round-trip via JSON backup', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  SJ.applySetupPreset('starter', true);
  const s1 = SJ.saveToSlot('45cm 입문항');
  assert.ok(s1 && s1.id);
  SJ.applySetupPreset('beginner', true);
  const s2 = SJ.saveToSlot('60cm 수초항');
  assert.ok(s2 && s2.id);
  assert.equal(SJ.slotsLoad().slots.length, 2);

  // Modify active s2 (60cm) then switch to s1 (45cm) -> s2 edits must be preserved
  SJ.state.lightBrightness = 88;
  assert.equal(SJ.switchToSlot(s1.id), true);
  assert.equal(SJ.state.tankPresetId, 'tank45');
  assert.equal(SJ.slotsLoad().slots.find(x => x.id === s2.id).data.lightBrightness, 88);

  // Duplicate & backup round-trip
  const dup = SJ.duplicateSlot(s1.id);
  assert.ok(dup);
  assert.equal(SJ.slotsLoad().slots.length, 3);
  const payload = SJ.buildBackupPayload();
  assert.equal(SJ.slotsDataOk(payload.slots), true);
  assert.equal(payload.slots.slots.length, 3);

  // Clear slots and restore from backup
  SJ.deleteSlot(dup.id);
  SJ.deleteSlot(s2.id);
  assert.equal(SJ.slotsLoad().slots.length, 1);
  assert.equal(SJ.importBackupText(JSON.stringify(payload)), true);
  assert.equal(SJ.slotsLoad().slots.length, 3);
});

test('Enhanced care notebook validates numeric water tests, generates RFC 5545 .ics calendar, and builds spec card', () => {
  const { SJ } = bootAppInVm({ lang: 'ko' });
  const care = {
    log: [
      { d: '2026-12-18', k: 'wc' },
      { d: '2026-12-17', k: 'fert' },
      { d: '2026-12-16', k: 'note', ph: 6.8, no3: 10, tds: 180, temp: 25.0, v: '수질 양호' }
    ],
    every: { wc: 7, filter: 30, fert: 3, trim: 14 }
  };
  assert.equal(SJ.careDataOk(care), true);
  const ics = SJ.buildCareIcs(care);
  assert.match(ics, /BEGIN:VCALENDAR/);
  assert.match(ics, /BEGIN:VEVENT/);
  assert.match(ics, /RRULE:FREQ=DAILY;INTERVAL=7/);
  assert.match(ics, /RRULE:FREQ=DAILY;INTERVAL=30/);
  assert.match(ics, /END:VCALENDAR/);

  SJ.applySetupPreset('beginner', true);
  const card = SJ.buildShareImage();
  assert.ok(card && card.width === 1080 && card.height > 700, 'Spec card should render 1080px tall summary card');
});

test('Catalog quick filters (plant No-CO2/light fit and fish quick tags) narrow lists cleanly', () => {
  const { window: win, SJ } = bootAppInVm({ lang: 'ko' });
  SJ.state.mainTab = 'layout';
  SJ.state.layoutCat = 'all';
  SJ.state.plantNoCo2Only = true;
  SJ.renderControlTab();
  const listHtml = win.document.getElementById('catalogList').innerHTML;
  assert.match(listHtml, /data-detail-kind="plant"/);
  assert.doesNotMatch(listHtml, /data-detail-kind="hardscape"/);

  SJ.state.mainTab = 'fish';
  SJ.state.fishCat = 'all';
  SJ.state.fishTag = 'algae';
  SJ.renderControlTab();
  const fishHtml = win.document.getElementById('catalogList').innerHTML;
  assert.match(fishHtml, /tr_otocinclus|sh_amano|sh_nerite/);
});

test('r427: share links are short enough for a post, exact, and stay readable in later releases', async () => {
  const { SJ } = bootAppInVm();
  for (const P of SJ.SETUP_PRESETS) {
    SJ.applySetupPreset(P.id, true);
    const o = SJ.buildSharePayload(), e = await SJ.encodeShare(o), back = await SJ.decodeShare(e);
    assert.equal(e[0], 'b', P.id + ' has a short link'); assert.ok(e.length < 300, P.id + ' ' + e.length);
    assert.deepEqual(JSON.parse(JSON.stringify(back.p)), JSON.parse(JSON.stringify(o.p)), P.id); assert.deepEqual({ ...back.stockCounts }, { ...o.stockCounts });
  }
  // a link that has already been sent: must open the same way for ever
  const sent = 'bWUFFz07-VS7StqjJDBJQl5owTppyJb4SeH9TDniozN_t69Cin7ebH8mAkYzl2GcGDYdliTQjWcyNuRjICMg4CE6b8tbZthwSZTubmTWZOyx8W5VOaxPnbzrcNZnIwvFprsKEVCcdHVzlHKkURpnkuPBM4ku5IBK7wcBbT9lQiK1_0ESfjnFz0_QSn6aGliP6PVizLgyioILRzRQSWtwyQ6gZY51s3zQHvO34ig';
  const o = await SJ.decodeShare(sent);
  assert.deepEqual({ ...o.stockCounts }, { tr_neon: 10, tr_cardinal: 6, tr_cory_bronze: 3, tr_cory_albino: 3, sh_nerite: 1 });
  assert.equal(o.tankPresetId, 'tank60'); assert.equal(o.substrateId, 'black_sand'); assert.equal(o.age.tr_neon, 40); assert.equal(o.fishSex.tr_neon_1, 'f');
  assert.deepEqual([...o.p[0]], ['pl_crypto', 'M', 0.21, 0.88, 0, 0, 0, null, 0.1, 1.28]); assert.deepEqual([...o.h[1]], ['st_river', 'S', 0.27, 0.85, 0, 0, 0, null, 0.63]);
  await assert.rejects(() => SJ.decodeShare(sent.slice(0, -9)), /cut short/);
  // no two names of one kind share a number
  const N = SJ.shareNames(), uniq = (l) => new Set(l.map(x => x.id)).size;
  assert.equal(N.fish.size, uniq(SJ.SPECIES)); assert.equal(N.p.size, uniq(SJ.PLANTS)); assert.equal(N.h.size, uniq(SJ.HARDSCAPES)); assert.equal(N.filter.size, uniq(SJ.FILTERS)); assert.equal(N.lightId.size, uniq(SJ.LIGHTS));
});
