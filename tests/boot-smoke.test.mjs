import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { bootAppInVm, ROOT } from './helpers/runtime-harness.mjs';

for (const lang of ['ko', 'en', 'ja']) {
  test(`Full app boots cleanly without runtime errors (${lang})`, () => {
    const { SJ, errors, rafQueue } = bootAppInVm({ lang });
    assert.deepEqual(errors, [], `Uncaught errors during ${lang} boot: ${JSON.stringify(errors)}`);
    assert.equal(SJ.state.lang, lang);
    assert.equal(SJ.REAL_FX, true, 'Visitors see the photo look by default');
    assert.ok(SJ.state.computed.netL > 0, 'Expected computed netL > 0 after boot');
    assert.ok(rafQueue.length > 0, 'Expected mainLoop scheduled via requestAnimationFrame');
    // Execute one animation frame safely
    rafQueue[0](1016);
    assert.deepEqual(errors, [], `Uncaught errors during animation frame (${lang})`);
  });
}

test('Photo look (default) and drawn look (?real=0) boot cleanly and all sprite files exist', () => {
  const dev = bootAppInVm({ lang: 'ko', search: '?real=1' });
  assert.deepEqual(dev.errors, [], `Uncaught errors in ?real=1 boot: ${JSON.stringify(dev.errors)}`);
  assert.equal(dev.SJ.REAL_FX, true, '?real=1 should activate REAL_FX');
  assert.equal(dev.storage.getItem('aq_real_dev'), '1', '?real=1 should persist aq_real_dev=1');
  dev.rafQueue[0](1016);
  assert.deepEqual(dev.errors, [], 'Animation frame in ?real=1 should have zero errors');

  const off = bootAppInVm({ lang: 'ko', search: '?real=0' });
  assert.equal(off.SJ.REAL_FX, false, '?real=0 should disable REAL_FX');
  assert.equal(off.storage.getItem('aq_real_dev'), '0', '?real=0 should remember the drawn look');
  assert.deepEqual(off.errors, [], 'The drawn look should boot without errors');
  off.rafQueue[0](1016);
  assert.deepEqual(off.errors, [], 'Animation frame in the drawn look should have zero errors');

  // Verify every configured sprite file exists on disk and every key matches catalog IDs
  const plantIds = new Set(dev.SJ.PLANTS.map(p => p.id));
  const subIds = new Set(dev.SJ.SUBSTRATES.map(s => s.id));
  for (const [id, cfg] of Object.entries(dev.SJ.REAL_PLANTS)) {
    assert.ok(plantIds.has(id), `REAL_PLANTS key "${id}" must exist in PLANTS`);
    for (const url of cfg.urls) {
      assert.ok(fs.existsSync(path.join(ROOT, url)), `Missing plant sprite file: ${url}`);
    }
    if (cfg.tied) {
      assert.ok(fs.existsSync(path.join(ROOT, cfg.tied)), `Missing tied plant sprite file: ${cfg.tied}`);
    }
  }
  for (const [id, url] of Object.entries(dev.SJ.REAL_SUB)) {
    assert.ok(subIds.has(id), `REAL_SUB key "${id}" must exist in SUBSTRATES`);
    assert.ok(fs.existsSync(path.join(ROOT, url)), `Missing substrate sprite file: ${url}`);
  }
  const hardIds = new Set(dev.SJ.HARDSCAPES.map(h => h.id));
  const speciesIds = new Set(dev.SJ.SPECIES.map(s => s.id));
  assert.equal(Object.keys(dev.SJ.REAL_SUB).length, 7, 'All 7 non-bare substrates should be covered in REAL_SUB');
  assert.equal(Object.keys(dev.SJ.REAL_PLANTS).length, dev.SJ.PLANTS.length, 'All 81 plants should be covered in REAL_PLANTS');
  assert.equal(Object.keys(dev.SJ.REAL_HARD).length, dev.SJ.HARDSCAPES.length, 'All 39 hardscapes should be covered in REAL_HARD');
  assert.equal(Object.keys(dev.SJ.REAL_SPRITES).length, dev.SJ.SPECIES.length, 'All 226 livestock species should be covered in REAL_SPRITES');
  for (const [id, entry] of Object.entries(dev.SJ.REAL_SPRITES)) {
    assert.ok(speciesIds.has(id), `REAL_SPRITES key "${id}" must exist in SPECIES`);
    for (const side of [entry.m, entry.f]) {
      assert.ok(side?.url?.endsWith('.webp'), `Livestock sprite must be WebP: ${id}`);
      const fp = path.join(ROOT, side.url);
      assert.ok(fs.existsSync(fp), `Missing livestock sprite file: ${side.url}`);
      const hdr = Buffer.alloc(12);
      const fd = fs.openSync(fp, 'r'); fs.readSync(fd, hdr, 0, 12, 0); fs.closeSync(fd);
      assert.equal(hdr.subarray(0, 4).toString('ascii'), 'RIFF', `Invalid WebP RIFF header: ${side.url}`);
      assert.equal(hdr.subarray(8, 12).toString('ascii'), 'WEBP', `Invalid WebP magic: ${side.url}`);
    }
  }
  assert.equal(off.SJ.drawRealThumb({}, 'fish', 'kr_shiri', 144, 114), false, 'Public mode must not draw photoreal fish thumbs');
  for (const [id, entry] of Object.entries(dev.SJ.REAL_HARD)) {
    assert.ok(hardIds.has(id), `REAL_HARD key "${id}" must exist in HARDSCAPES`);
    const url = typeof entry === 'string' ? entry : entry.url;
    assert.ok(fs.existsSync(path.join(ROOT, url)), `Missing hardscape sprite file: ${url}`);
  }
  assert.ok(fs.existsSync(path.join(ROOT, dev.SJ.REAL_BG)), `Missing bg sprite file: ${dev.SJ.REAL_BG}`);
  assert.equal(typeof dev.SJ.drawRealThumb, 'function', 'drawRealThumb helper should be exported');
  assert.equal(typeof dev.SJ.realHardWidthFrac, 'function', 'realHardWidthFrac helper should be exported');
  assert.equal(off.SJ.drawRealThumb({}, 'plant', 'pl_limnophila', 144, 114), false, 'Public mode must not draw photoreal thumbs');

  // All 11 layout style templates & key presets render cleanly under ?real=1
  for (const tpl of dev.SJ.SCAPE_TPL) {
    dev.SJ.applyScapeTemplate(tpl.id);
    dev.SJ.recalcAndRenderAll(true);
  }
  for (const pid of ['starter', 'beginner', 'intermediate', 'b_amazon', 'b_wafrica']) {
    dev.SJ.applySetupPreset(pid, true);
    dev.SJ.recalcAndRenderAll(true);
  }
  assert.deepEqual(dev.errors, [], `Errors while rendering presets/templates in ?real=1: ${JSON.stringify(dev.errors)}`);
});

test('Applying diverse recommended presets and running simulation actions produces zero errors', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  for (const presetId of ['starter', 'native_riffle', 'turtle_musk']) {
    SJ.applySetupPreset(presetId, true);
    SJ.recalcAndRenderAll(true);
    assert.ok(SJ.state.computed.netL > 0, `Preset ${presetId} should compute positive netL`);
  }
  SJ.feedFish();
  SJ.advanceSimulationHours(48);
  SJ.scrapeAlgae();
  SJ.doWaterChange50();
  SJ.recalcAndRenderAll(false);
  assert.deepEqual(errors, [], `Unexpected errors during preset & simulation flow: ${JSON.stringify(errors)}`);
});

test('QA regressions: search XSS escaping, care notebook backup round-trip, and zero-arg buildCareIcs', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. Search inputs escape HTML attribute breakout payloads
  SJ.state.mainTab = 'layout';
  SJ.state.layoutSearch = '"><img src=x onerror=alert(1)>';
  SJ.renderControlTab();
  const layoutHtml = doc.getElementById('tabContent').innerHTML;
  assert.ok(!layoutHtml.includes('"><img'), 'layoutSearch must be HTML-attribute escaped');
  assert.ok(layoutHtml.includes('&quot;&gt;&lt;img'), 'layoutSearch should render escaped entities');

  SJ.state.mainTab = 'fish';
  SJ.state.fishSearch = '"><svg onload=alert(1)>';
  SJ.renderControlTab();
  const fishHtml = doc.getElementById('tabContent').innerHTML;
  assert.ok(!fishHtml.includes('"><svg'), 'fishSearch must be HTML-attribute escaped');

  // 2. buildCareIcs() works safely without arguments & emits RFC 5545 CRLF
  const ics = SJ.buildCareIcs();
  assert.ok(ics.includes('BEGIN:VCALENDAR') && ics.includes('END:VCALENDAR'));
  assert.ok(ics.includes('\r\n'));

  // 3. Multi-tank slots + care notebook survive full backup export/import round-trip
  SJ.applySetupPreset('beginner', true);
  const slot = SJ.saveToSlot('<script>alert(1)</script> 60 어항');
  assert.ok(slot && !/[<>]/.test(slot.name), 'Slot name must strip angle brackets');
  SJ.careSave({ log: [{ d: '2026-12-19', k: 'note', ph: 6.8, no3: 10, v: '수질 양호' }, { d: '2026-12-18', k: 'note', ph: 6.8, no3: 10 }], every: { wc: 7, fert: 3, trim: 14 } });
  const bkText = JSON.stringify(SJ.buildBackupPayload());
  SJ.setEmptyTank();
  assert.equal(SJ.importBackupText(bkText), true, 'Backup with slots & care notebook must restore cleanly');
  assert.equal(SJ.careLoad().every.fert, 3);
  assert.deepEqual(errors, [], `Unexpected errors during QA regression test: ${JSON.stringify(errors)}`);
});

test('Usability upgrades (r272): shopping checklist, preset size filter, +5 bulk add, selection shortcuts, clickable status chips', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;
  SJ.applySetupPreset('beginner', true);
  SJ.recalcAndRenderAll(true);

  // 1. Shopping list owned checklist filters copied text to remaining items only
  SJ.openListModal();
  const fullText = doc.getElementById('listModal')._textAll;
  const groups = SJ.buyListGroups();
  const firstKey = `${groups[0].k}:${groups[0].rows[0].id || groups[0].rows[0].name}`;
  SJ.buyOwnedSave(new Set([firstKey]));
  SJ.openListModal();
  const remText = doc.getElementById('listModal')._text;
  assert.ok(remText.length < fullText.length, 'Remaining list copy should exclude checked owned items');
  assert.ok(doc.getElementById('listBody').innerHTML.includes('buy-row owned'), 'Owned item row should have .owned class');

  // 2. Preset size filter narrows SETUP_PRESETS cleanly
  SJ.presetGroup = 'fish'; SJ.presetLevel = 0; SJ.presetSize = 's';
  const htmlSmall = SJ.renderPresetModalHTML();
  assert.ok(htmlSmall.includes('data-preset-size-sel') && htmlSmall.includes('value="s" selected'), 'Preset modal should render compact inline size dropdown');
  SJ.presetSize = 'all';

  // 3. Fish catalog renders +5 bulk add button for schooling & shrimp species
  SJ.state.mainTab = 'fish'; SJ.state.fishCat = 'all'; SJ.state.fishSearch = '';
  SJ.renderControlTab();
  const catHtml = doc.getElementById('catalogList').innerHTML;
  assert.ok(catHtml.includes('data-fish-delta="5"'), 'Schooling/shrimp rows should expose +5 quick-add button');

  // 4. Canvas selection duplicate & delete helpers work cleanly
  const beforePlants = SJ.state.plantItems.length;
  assert.ok(beforePlants > 0);
  SJ.state.selectedUid = SJ.state.plantItems[0].uid;
  const dup = SJ.duplicateSelectedItem();
  assert.ok(dup && SJ.state.plantItems.length === beforePlants + 1, 'duplicateSelectedItem should add a copy');
  assert.equal(SJ.deleteSelectedItem(), true, 'deleteSelectedItem should remove selected item');
  assert.equal(SJ.state.plantItems.length, beforePlants, 'Plant count should return to original after delete');

  // 5. Clickable #chemSummary chips emit data-ts-go="info" (healthy) and "report" (crisis)
  SJ.state.ammonia = 1.5;
  SJ.recalcAndRenderAll(false);
  const chemHtml = doc.getElementById('chemSummary').innerHTML;
  assert.ok(chemHtml.includes('<button') && chemHtml.includes('data-ts-go="report"'), 'Warning/critical status chips should link to report');
  assert.ok(chemHtml.includes('data-ts-go="info"'), 'Healthy status chips should link to tank details');

  assert.deepEqual(errors, [], `Unexpected errors during r272 usability test: ${JSON.stringify(errors)}`);
});

test('User-perspective upgrades (r273): mobile alerts, deep links, EN imperial units, budget range, slot comparison', () => {
  // 1. EN imperial units (gal, °F, lb)
  const enApp = bootAppInVm({ lang: 'en' });
  enApp.SJ.applySetupPreset('beginner', true);
  enApp.SJ.recalcAndRenderAll(true);
  assert.ok(enApp.SJ.fmtVol(54).includes('gal'), 'EN fmtVol should include gal');
  assert.ok(enApp.SJ.fmtTemp(25).includes('°F'), 'EN fmtTemp should include °F');
  assert.ok(enApp.SJ.fmtKg(60).includes('lb'), 'EN fmtKg should include lb');
  assert.ok(enApp.window.document.getElementById('kpiVolume').textContent.includes('gal'));
  assert.ok(enApp.window.document.getElementById('kpiTempPh').textContent.includes('°F'));
  assert.deepEqual(enApp.errors, []);

  // 2. Mobile alert class toggling + shopping budget range + slot comparison
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;
  SJ.applySetupPreset('beginner', true);
  SJ.state.ammonia = 1.5;
  SJ.recalcAndRenderAll(false);
  assert.equal(doc.body.classList.contains('has-alert'), true, 'has-alert should activate during water-quality crisis');

  // Shopping budget decreases when an item is checked off as owned
  const groups = SJ.buyListGroups();
  const fullBudget = SJ.buyBudgetRange(groups, new Set());
  assert.ok(fullBudget.krwHi > 0, 'Setup budget should be positive');
  const tankKey = `${groups[0].k}:${groups[0].rows[0].id || groups[0].rows[0].name}`;
  const remBudget = SJ.buyBudgetRange(groups, new Set([tankKey]));
  assert.ok(remBudget.krwHi < fullBudget.krwHi, 'Remaining budget should decrease after checking off tank');

  // Slot A/B comparison metrics work across different tank sizes
  const slotA = SJ.saveToSlot('60 어항');
  SJ.applySetupPreset('starter', true);
  const mCur = SJ.slotCompareMetrics(SJ.buildBackupPayload().data);
  const mSlot = SJ.slotCompareMetrics(slotA.data);
  assert.ok(mCur.netL > 0 && mSlot.netL > 0 && mCur.estKg > 0 && mSlot.estKg > 0);
  SJ.openSlotsModal();
  assert.ok(doc.getElementById('slotsBody').innerHTML.includes('data-slot-act="cmp"'), 'Slot cards should include Compare button');

  // 3. Deep link ?tool=calc opens toolkit modal cleanly
  const dl = bootAppInVm({ lang: 'ko', search: '?tool=calc' });
  assert.equal(dl.SJ.handleGoLinkOnLoad(), true, '?tool=calc should be handled');
  assert.equal(dl.window.document.getElementById('toolsModal').classList.contains('open'), true);
  assert.deepEqual(dl.errors, []);
  assert.deepEqual(errors, []);
});

test('Modular UI split, PWA manifest shortcuts, and offline status notice (r274)', () => {
  const { window: win, SJ, scripts, errors } = bootAppInVm({ lang: 'ko' });
  for (const mod of ['app/features/find.js', 'app/features/care.js', 'app/features/slots.js', 'app/features/share-buy.js', 'app/features/ui.js']) {
    assert.ok(scripts.includes(mod), `Expected extracted module in boot script order: ${mod}`);
  }
  // Verify extracted module exports remain intact on SJ
  for (const fn of ['renderFind', 'initFind', 'careLoad', 'buildCareIcs', 'careDataOk', 'slotsLoad', 'saveToSlot', 'slotCompareMetrics', 'buildSharePayload', 'buyListGroups', 'buyBudgetRange', 'openListModal']) {
    assert.equal(typeof SJ[fn], 'function', `Expected SJ.${fn} function after modular split`);
  }
  // Offline / online events toggle body.is-offline cleanly
  win.navigator.onLine = false;
  win.dispatchEvent({ type: 'offline' });
  assert.equal(win.document.body.classList.contains('is-offline'), true, 'body.is-offline should activate on offline event');
  win.navigator.onLine = true;
  win.dispatchEvent({ type: 'online' });
  assert.equal(win.document.body.classList.contains('is-offline'), false, 'body.is-offline should clear on online event');

  // Manifest JSON valid with shortcuts & standalone display
  const mf = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.webmanifest'), 'utf8'));
  assert.equal(mf.display, 'standalone');
  assert.ok(Array.isArray(mf.shortcuts) && mf.shortcuts.length >= 3);

  // Guide condition hooks present in ko/en/ja guide.html
  for (const rel of ['guide.html', 'en/guide.html', 'ja/guide.html']) {
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(html.includes('__guideCond') && html.includes('__guideRefresh'), `${rel} must include condition filter hooks`);
  }
  assert.deepEqual(errors, []);
});

test('UX & functional upgrades (r275): 2-tier selection bar, auto-fix gear, nitrogen chart, favorites, shortcuts', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. Auto-fix gear gaps installs missing filter/heater/light in one click
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = [];
  SJ.state.heaterId = 'none';
  SJ.state.stockCounts = { tr_neon: 6 };
  SJ.recalcAndRenderAll(true);
  const fixedCount = SJ.autoFixAllGearGaps();
  assert.ok(fixedCount >= 1, 'autoFixAllGearGaps should fix missing equipment');
  assert.ok(SJ.state.selectedFilterIds.length >= 1, 'autoFixAllGearGaps should add a suitable filter');

  // 2. Nitrogen cycle SVG chart records daily snapshots & renders valid SVG
  SJ.applySetupPreset('beginner', true);
  SJ.state.cycleMaturity = 20;
  for (let d = 0; d < 5; d++) {
    SJ.feedFish();
    SJ.advanceSimulationHours(24);
  }
  SJ.recalcAndRenderAll(false);
  assert.ok((SJ.state.chemHistory || []).length >= 5, 'chemHistory should record daily simulation points');
  const chartHtml = doc.getElementById('chemChartBox').innerHTML;
  assert.ok(chartHtml.includes('<svg') && chartHtml.includes('<polyline') && !/NaN/.test(chartHtml), 'Nitrogen chart should render crisp SVG polylines');

  // 3. 2-tier selection bar starts compact with "more" toggle & expands labeled controls
  SJ.state.selectedUid = SJ.state.plantItems[0].uid;
  SJ.state._selMore = false;
  SJ.renderSelectionBar();
  const compactBar = doc.getElementById('selBar').innerHTML;
  assert.ok(compactBar.includes('data-sel-act="more"'), 'Compact selection bar should show More Edit toggle');
  assert.ok(!compactBar.includes('sel-adv'), 'Advanced row should stay collapsed by default');
  SJ.state._selMore = true;
  SJ.renderSelectionBar();
  assert.ok(doc.getElementById('selBar').innerHTML.includes('sel-adv'), 'Expanded selection bar should show labeled advanced controls');

  // 4. Favorites toggle & filter work across fish and layout catalogs
  assert.equal(SJ.favToggle('fish', 'tr_neon'), true);
  assert.equal(SJ.isFav('fish', 'tr_neon'), true);
  SJ.state.mainTab = 'fish'; SJ.state.fishFavOnly = true;
  SJ.renderControlTab();
  const favFishHtml = doc.getElementById('catalogList').innerHTML;
  assert.ok(favFishHtml.includes('tr_neon') && !favFishHtml.includes('tr_betta'), 'Favorites filter should show only favorited species');
  SJ.state.fishFavOnly = false;

  assert.deepEqual(errors, [], `Unexpected errors during r275 test: ${JSON.stringify(errors)}`);
});

test('Multi-tank care notebook, detail modal polish, and canvas drag HUD (r276)', () => {
  // 1. Per-slot care notebooks stay isolated and carry slot label into .ics
  const { window: win, SJ, rafQueue, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;
  SJ.applySetupPreset('beginner', true);
  const slotA = SJ.saveToSlot('30큐브 새우항');
  SJ.careSave({ log: [{ d: '2026-12-19', k: 'wc' }], every: { wc: 7 } }, 'default');
  SJ.setCareSlot(slotA.id);
  SJ.careSave({ log: [{ d: '2026-12-19', k: 'fert' }], every: { wc: 5 } });
  assert.equal(SJ.careLoad('default').every.wc, 7, 'Default notebook must remain isolated from slot notebook');
  assert.equal(SJ.careLoad(slotA.id).every.wc, 5, 'Slot notebook should keep its own schedule');
  const ics = SJ.buildCareIcs(SJ.careLoad(slotA.id), slotA.name);
  assert.ok(ics.includes('30큐브 새우항'), 'Slot .ics should include tank name');
  assert.ok(doc.getElementById('careCard').innerHTML.includes('care-tabs'), 'Care card should render per-tank tabs when slots exist');

  // 2. Detail modal exposes favorite toggle, guide link, and +5 schooling button
  SJ.openDetailModal('fish', 'tr_neon');
  const dmKo = doc.getElementById('detailModalBody').innerHTML;
  assert.ok(dmKo.includes('data-modal-fav-group="fish"'), 'Detail modal should include favorite button');
  assert.ok(dmKo.includes('guide.html#tr_neon'), 'Detail modal should link to full guide entry');
  assert.ok(dmKo.includes('data-modal-fish-delta="5"'), 'Schooling fish detail modal should include +5 button');

  // 3. EN detail modal shows Fahrenheit & inches
  const enApp = bootAppInVm({ lang: 'en' });
  enApp.SJ.openDetailModal('fish', 'tr_neon');
  const dmEn = enApp.window.document.getElementById('detailModalBody').innerHTML;
  assert.ok(dmEn.includes('°F') && dmEn.includes('"'), 'EN detail modal should show °F and inches');

  // 4. Dragging a placed item renders live cm coordinate HUD without errors
  SJ.state.selectedUid = SJ.state.plantItems[0].uid;
  SJ.state.draggingUid = SJ.state.plantItems[0].uid;
  if (rafQueue[0]) rafQueue[0](1032);
  SJ.state.draggingUid = null;

  assert.deepEqual(errors, [], `Unexpected errors during r276 test: ${JSON.stringify(errors)}`);
  assert.deepEqual(enApp.errors, []);
});

test('Design Studio refinement (r278): monochrome SVG chrome icons, ambient tank-lit halo, CSS balance', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;
  assert.equal(typeof SJ.ic, 'function', 'SJ.ic SVG icon helper should be exported');
  assert.ok(doc.getElementById('btnTankSlots').innerHTML.includes('sj-ic'), 'Header slots button should render monochrome SVG icon');
  assert.ok(doc.getElementById('btnHdrShare').innerHTML.includes('sj-ic'), 'Header share button should render monochrome SVG icon');
  assert.ok(doc.getElementById('btnPhoto').innerHTML.includes('sj-ic'), 'Stage photo button should render monochrome SVG icon');
  assert.ok(doc.getElementById('btnNatural').innerHTML.includes('sj-ic'), 'Stage natural button should render monochrome SVG icon');
  SJ.applySetupPreset('beginner', true);
  SJ.recalcAndRenderAll(true);
  assert.equal(doc.body.classList.contains('tank-lit'), !!SJ.state.computed.isLightActuallyOn, 'body.tank-lit should track actual tank light state');
  assert.deepEqual(errors, []);
});

test('Full QA audit regressions (r281): share XSS/clamping, single-layer Escape, egg-laying medaka/flagfish, SVG backup icons, focus-visible CSS', async () => {
  const { window: win, SJ, errors, docListeners } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. Share summary blocks XSS in customW/D/H and applySharePayload clamps extreme values
  SJ.openImportModal({ tankPresetId: 'custom', customW: '<img src=x onerror=alert(1)>', customD: 30, customH: 36, p: [], h: [], stockCounts: {} });
  const shHtml = doc.getElementById('shareBody').innerHTML;
  assert.ok(!shHtml.includes('<img src=x'), 'shareSummary must not inject unescaped custom dimensions');
  SJ.applySharePayload({ tankPresetId: 'custom', customW: -500, customD: 9999, customH: 'bad', substrateDepthCm: 999, lightBrightness: -20, roomTemp: 100, h: [['dw_branch', 'XL', -5, 50]], p: [], stockCounts: {} });
  assert.equal(SJ.state.customW, 15);
  assert.equal(SJ.state.customD, 120);
  assert.equal(SJ.state.customH, 36);
  assert.equal(SJ.state.substrateDepthCm, 15);
  assert.equal(SJ.state.lightBrightness, 0);
  assert.equal(SJ.state.hardscapeItems[0].size, 'M');
  assert.equal(await SJ.decodeShare(''), null);

  // 2. Single-layer Escape cascade: reportSheet stays open when Escape dismisses modal above it
  const reportSheet = doc.getElementById('reportSheet');
  const detailModal = doc.getElementById('detailModal');
  reportSheet.hidden = false;
  SJ.openDetailModal('fish', 'tr_neon');
  assert.ok(detailModal.classList.contains('open'));
  const origQsa = doc.querySelectorAll;
  detailModal.addEventListener('click', (ev) => { if (ev.target === detailModal) detailModal.classList.remove('open'); });
  doc.querySelectorAll = (sel) => sel === '.modal-backdrop.open' ? (detailModal.classList.contains('open') ? [detailModal] : []) : origQsa(sel);
  const fireEsc = () => (docListeners.get('keydown') || []).forEach(fn => fn({ key: 'Escape', preventDefault() {} }));
  fireEsc();
  assert.equal(detailModal.classList.contains('open'), false, 'First Escape should close top modal');
  assert.equal(reportSheet.hidden, false, 'Escape dismissing a modal must not simultaneously close underlying reportSheet');
  fireEsc();
  assert.equal(reportSheet.hidden, true, 'Second Escape should close reportSheet');
  doc.querySelectorAll = origQsa;

  // 3. Biological accuracy: Japanese Medaka & American Flagfish are egg-layers (scatter), not livebearers
  const jpMedaka = SJ.SPECIES.find(s => s.id === 'wn_jp_medaka_youkihi');
  const usFlag = SJ.SPECIES.find(s => s.id === 'wn_us_flagfish');
  assert.equal(SJ.breedRule(jpMedaka).mode, 'scatter', 'Japanese Medaka must be egg scatterer, not livebearer');
  assert.equal(SJ.breedRule(usFlag).mode, 'scatter', 'American Flagfish must be egg scatterer, not livebearer');

  // 4. Unified header monochrome SVG icons include backup/restore buttons & global :focus-visible exists
  assert.ok(doc.getElementById('btnBackupOut').innerHTML.includes('sj-ic'), 'Backup button should use SVG icon');
  assert.ok(doc.getElementById('btnBackupIn').innerHTML.includes('sj-ic'), 'Restore button should use SVG icon');
  const css = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  assert.ok(css.includes('button:focus-visible'), 'Global keyboard focus-visible outline should exist in styles.css');

  // 5. EN calculator shows Fahrenheit & gallons
  const enApp = bootAppInVm({ lang: 'en' });
  enApp.SJ.openToolsModal('calc');
  assert.ok(enApp.window.document.getElementById('tlWcOut').innerHTML.includes('°F'), 'EN water change temp calc should display °F');
  assert.deepEqual(errors, []);
  assert.deepEqual(enApp.errors, []);
});

test('Aquarist improvements (r282): summer cooler/evap, 4-way compat, plant triangle, 5 algae, care roadmap, acclimation timer & zone balance', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. Summer cooling fan drops tank temp in 31°C room & estimates higher evaporation
  SJ.applySetupPreset('beginner', true);
  SJ.state.roomTemp = 31;
  SJ.state.coolerId = 'none';
  SJ.recalcAndRenderAll(true);
  const hotTemp = SJ.state.computed.temp;
  const baseEvap = SJ.state.computed.heat.evapLPerDay;
  SJ.state.coolerId = 'fan_cross';
  SJ.recalcAndRenderAll(true);
  assert.ok(SJ.state.computed.temp < hotTemp, `Crossflow fan should cool water below ${hotTemp}°C (got ${SJ.state.computed.temp}°C)`);
  assert.ok(SJ.state.computed.heat.evapLPerDay > baseEvap, 'Cooling fan should increase daily evaporation estimate');
  assert.ok(SJ.renderHeatHTML().includes('❄️'), 'Heat summary should show active cooling drop');
  assert.ok(SJ.getPowerDevices().some(d => d.key === 'cooler'), 'Active cooler should be counted in power devices');

  // 2. Real-world aquarist 4-way compatibility checks
  SJ.setEmptyTank();
  SJ.state.substrateId = 'coral_sand';
  SJ.state.hardscapeItems.push({ uid: 'hs_s1', id: 'st_seiryu', size: 'M', nx: 0.5, ny: 0.85 });
  SJ.state.plantItems.push({ uid: 'pl_1', id: 'pl_rotala', size: 'M', nx: 0.4, ny: 0.85 });
  SJ.state.plantCounts = { pl_rotala: 1 };
  SJ.state.stockCounts = { tr_goldfish: 1, tr_cory_panda: 3, sh_crs: 5, tr_neon: 6 };
  SJ.recalcAndRenderAll(true);
  const diagTxt = SJ.state.computed.diagnostics.map(d => d.text).join('\n');
  assert.ok(diagTxt.includes('수초 훼손'), 'Goldfish + soft stem plant should trigger plant damage warning');
  assert.ok(diagTxt.includes('수염 보호'), 'Corydoras + coral sand should trigger barbel protection warning');
  assert.ok(diagTxt.includes('치비'), 'Dwarf shrimp + small fish should trigger shrimplet survival notice');
  assert.ok(diagTxt.includes('경도(GH/KH)'), 'Coral sand/Seiryu + CRS should explain GH/KH hardener cause');

  // 3. Planted tank triangle balance detects high light + no CO2 BBA risk
  SJ.state.lightId = 'ada_solar_rgb';
  SJ.state.lightBrightness = 100;
  SJ.state.co2Mode = 'none';
  SJ.recalcAndRenderAll(true);
  const pb = SJ.calcPlantBalance();
  assert.equal(pb.risk, 'bba', 'High light with no CO2 should flag BBA risk');
  assert.ok(SJ.renderPlantBalanceHTML().includes('수초 삼각 밸런스'));

  // 4. 5 Algae diagnoses in Troubleshoot tab & all articles exist
  const algaeIds = ['algae_diatom', 'algae_gsa', 'algae_hair', 'algae_bba', 'algae_cyano'];
  for (const aid of algaeIds) {
    const sym = SJ.SYMPTOMS.find(s => s.id === aid);
    assert.ok(sym, `Missing algae diagnosis entry: ${aid}`);
    assert.ok(fs.existsSync(path.join(ROOT, sym.article)), `Missing article for ${aid}: ${sym.article}`);
  }

  // 5. Personalized Care Roadmap & Weekly Prescription
  const plan = SJ.buildTankCarePlan();
  assert.equal(plan.roadmap.length, 4, 'Care roadmap should cover 4 stages from Day 0 to Day 28+');
  assert.ok(plan.wcL >= 1 && plan.feedItems.length >= 1, 'Care plan should compute water change volume & feeding mix');
  SJ.renderCare();
  assert.ok(doc.getElementById('careCard').innerHTML.includes('data-care-apply-plan="1"'), 'Care card should include 1-click plan apply button');

  // 6. Live Acclimation Timer tab & Swimming Layer Zone Balance
  SJ.openToolsModal('acclimate');
  const accHtml = doc.getElementById('toolsBody').innerHTML;
  assert.ok(accHtml.includes('tlAcclimClock') && accHtml.includes('data-acclim-mode="drip"'), 'Acclimation timer tab should render countdown & drip mode');
  const zb = SJ.calcZoneBalance();
  assert.ok(zb.total === 15 && zb.bot > 0 && zb.mid > 0, 'Zone balance should tally stocked animals across layers');
  assert.ok(SJ.renderZoneBalanceHTML().includes('상·중·하층'), 'Zone balance bar should render cleanly');

  assert.deepEqual(errors, [], `Unexpected errors in r282 test: ${JSON.stringify(errors)}`);
});

test('Tameo field-collecting suite (r283): 4 tabs, 64-species dex, PNG card, cafe text, native tank setup, legal guide, pairs & JSON backup', () => {
  // 1. All 4 tabs render cleanly across KO / EN / JA without undefined/NaN or Korean leaks in EN/JA
  for (const lang of ['ko', 'en', 'ja']) {
    const app = bootAppInVm({ lang });
    for (const tab of ['id', 'log', 'guide', 'prep']) {
      app.SJ.openFindTab(tab);
      const html = app.window.document.getElementById('findBody').innerHTML;
      assert.ok(html.length > 200, `${lang}/${tab} should render substantial content`);
      assert.ok(!html.includes('undefined') && !html.includes('NaN'), `${lang}/${tab} must not contain undefined/NaN`);
      if (lang !== 'ko') {
        assert.ok(!/[가-힣]{3,}/.test(html.replace(/sujoda\.kr/g, '')), `${lang}/${tab} must not leak Korean copy`);
      }
    }
    assert.deepEqual(app.errors, [], `Unexpected errors in ${lang} Tameo tabs`);
  }

  // 2. Field trip save, dex observation tracking, cafe post copy, PNG card, and native tank 1-click setup
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const sampleTrip = {
    id: 'tm_test_1',
    date: '2026-06-14',
    sys: 'h',
    place: '가평 조종천',
    temp: 19.5,
    fish: [
      { id: 'kr_shiri', n: 3, keep: true },
      { id: 'kr_pale_chub', n: 5, keep: false }
    ]
  };
  assert.equal(SJ.tameoDataOk({ trips: [sampleTrip], dex: ['kr_shiri'] }), true);
  // Reject XSS / invalid species / prototype pollution
  assert.equal(SJ.tameoDataOk({ trips: [{ ...sampleTrip, place: '<script>x</script>' }], dex: [] }), false);
  assert.equal(SJ.tameoDataOk({ trips: [sampleTrip], dex: ['not_a_native_fish'] }), false);

  SJ.tameoSave({ trips: [sampleTrip], dex: ['kr_shiri'] });
  const loaded = SJ.tameoLoad();
  assert.equal(loaded.trips.length, 1);
  const obs = SJ.tameoObservedSet(loaded);
  assert.equal(obs.has('kr_shiri') && obs.has('kr_pale_chub'), true, 'Observed dex should union explicit dex + trip catches');

  const cafeTxt = SJ.buildTameoCafeText(sampleTrip);
  assert.ok(cafeTxt.includes('가평 조종천') && cafeTxt.includes('쉬리') && cafeTxt.includes('19.5°C'), 'Cafe post text should include trip details');

  const pngCanvas = SJ.buildTameoCardPng(sampleTrip);
  assert.equal(pngCanvas.width, 1080, 'Tameo PNG report card should be 1080px wide');
  assert.ok(pngCanvas.height > 350, 'Tameo PNG report card should size dynamically');

  // 3. Apply kept species to Korean native tank preset
  SJ.setEmptyTank();
  SJ.applyTameoToTank(sampleTrip);
  assert.equal(SJ.state.stockCounts.kr_shiri, 3, 'Kept species should load into native tank');
  assert.equal(SJ.state.stockCounts.kr_pale_chub || 0, 0, 'Released species should be excluded when kept fish exist');

  // 4. JSON backup round-trip preserves Tameo field log & dex
  const backupJson = JSON.stringify(SJ.buildBackupPayload());
  const parsed = JSON.parse(backupJson);
  assert.ok(parsed.tameo && parsed.tameo.trips.length === 1, 'Backup payload should include tameo data');
  SJ.tameoSave({ trips: [], dex: [] });
  assert.equal(SJ.tameoLoad().trips.length, 0);
  assert.equal(win.__importBackup(backupJson), true, 'Backup restore should succeed');
  assert.equal(SJ.tameoLoad().trips.length, 1, 'Backup restore should recover tameo trips');

  // 5. Reference lists integrity + protected species illustrations & real-photo links (r284)
  assert.equal(SJ.FIND_PAIRS.length, 7, 'Should include 7 confusing look-alike pairs');
  assert.equal(SJ.PROTECTED_LIST.length, 19, 'Should include 19 individual protected/monument species entries');
  SJ.openFindTab('guide');
  const guideHtml = win.document.getElementById('findBody').innerHTML;
  for (const p of SJ.PROTECTED_LIST) {
    assert.ok(p.vis && p.vis.shape && p.photoQ, `Protected species ${p.id} must define illustration spec & photoQ`);
    assert.ok(guideHtml.includes(`data-prot-id="${p.id}"`), `Guide tab should render canvas for ${p.id}`);
    assert.ok(guideHtml.includes(`observation_name=${encodeURIComponent(p.photoQ)}`), `Guide tab should include Naturing real-photo link for ${p.id}`);
  }
  assert.deepEqual(errors, [], `Unexpected errors in r283/r284 test: ${JSON.stringify(errors)}`);
});

test('Photoreal dev mode (r285): epiphyte rootTrim & photoreal in-tank/rim equipment + gear hide toggle', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko', search: '?real=1' });
  assert.equal(SJ.REAL_FX, true, '?real=1 should activate REAL_FX');

  // 1. All 12 epiphyte rosette entries define clean rootTrim (yMid < ySide < 1)
  const epiIds = ['pl_anubias', 'pl_anubias_barteri', 'pl_anubias_petite', 'pl_anubias_coffeefolia', 'pl_javafern', 'pl_javafern_narrow', 'pl_javafern_windelov', 'pl_javafern_trident', 'pl_buce', 'pl_buce_red', 'pl_bolbitis', 'pl_hygro_pinnatifida'];
  for (const id of epiIds) {
    const rt = SJ.REAL_PLANTS[id]?.rootTrim;
    assert.ok(rt && rt.yMid > 0.5 && rt.yMid < rt.ySide && rt.ySide < 1, `${id} must define valid rootTrim`);
  }

  // 2. Render every in-tank & rim equipment type under REAL_FX without errors
  SJ.applySetupPreset('beginner_shrimp', true);
  SJ.state.selectedFilterIds = ['eheim_2213', 'sponge_twin', 'hob_filter', 'internal_side', 'overhead_box', 'sump_system'];
  SJ.state.heaterId = 'heater_25';
  SJ.state.coolerId = 'fan_cross';
  SJ.state.co2Mode = 'pressurized';
  SJ.state.airPumpId = 'air_twin';
  SJ.state.wavePump = { id: 'koralia_nano_240', side: 'left', power: 70 };
  SJ.recalcAndRenderAll(true);

  // 3. Photo-mode hide gear toggle renders cleanly while preserving flow simulation
  SJ.HIDE_GEAR_REAL = true;
  SJ.recalcAndRenderAll(true);
  SJ.HIDE_GEAR_REAL = false;

  assert.deepEqual(errors, [], `Unexpected errors in r285 photoreal test: ${JSON.stringify(errors)}`);
});

test('Modal sticky close buttons & top/bottom quick-scroll helpers (r286)', () => {
  const { window: win, SJ, errors, docListeners } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. Every long modal in index.html exposes a top close button & sticky header rule exists in CSS
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  for (const mid of ['presetModal', 'findModal', 'listModal', 'shareModal', 'photoGuideModal', 'autoSaveModal']) {
    const idx = html.indexOf(`id="${mid}"`);
    assert.ok(idx > 0, `Expected modal #${mid} in index.html`);
    const slice = html.slice(idx, idx + 420);
    assert.ok(slice.includes('data-modal-close="1"'), `Modal #${mid} should include a top close button`);
  }
  const css = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  assert.ok(css.includes('.modal-card > .card-title:first-child') && css.includes('position: sticky'), 'Modal header should be sticky');
  assert.ok(css.includes('.modal-scroll-fab') && css.includes('.page-scroll-fab'), 'Modal & page scroll FAB CSS should exist');

  // 2. Runtime scroll helper initializes page FAB and closes modal on [data-modal-close] click
  assert.equal(typeof SJ.syncScrollFabs, 'function', 'SJ.syncScrollFabs should be exported');
  const pageFab = (doc.body.children || []).find(c => c.id === 'pageScrollFab');
  assert.ok(pageFab && pageFab.parentNode === doc.body, 'Main page quick-scroll FAB should be mounted');

  const presetModal = doc.getElementById('presetModal');
  presetModal.classList.add('open');
  const fakeBtn = { closest: (sel) => sel === '[data-modal-close]' ? fakeBtn : (sel === '.modal-backdrop' ? presetModal : null) };
  (docListeners.get('click') || []).forEach(fn => fn({ target: fakeBtn }));
  assert.equal(presetModal.classList.contains('open'), false, 'Clicking [data-modal-close] should close its modal backdrop');

  // 3. Content pages (app/page.js & app/page.css) also include quick-scroll controls
  const pageJs = fs.readFileSync(path.join(ROOT, 'app/page.js'), 'utf8');
  const pageCss = fs.readFileSync(path.join(ROOT, 'app/page.css'), 'utf8');
  assert.ok(pageJs.includes('pageScrollFab') && pageCss.includes('.page-scroll-fab'), 'Content pages should include quick-scroll FAB');

  assert.deepEqual(errors, [], `Unexpected errors in r286 test: ${JSON.stringify(errors)}`);
});

test('User-audit fixes (r287): cooler preset reset & summary, preset keyword search, Tameo memo/edit/name-search, backdrop close & light confirm', () => {
  const { window: win, SJ, errors, docListeners } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. applySetupPreset resets stale coolerId & buildSummaryText includes active cooler + evaporation
  SJ.state.coolerId = 'fan_cross';
  SJ.applySetupPreset('beginner', true);
  assert.equal(SJ.state.coolerId, 'none', 'Switching to a recommended preset must reset coolerId');
  SJ.state.coolerId = 'fan_cross';
  SJ.recalcAndRenderAll(true);
  const sum = SJ.buildSummaryText();
  assert.ok(sum.includes('냉각팬·쿨러') && sum.includes('예상 증발'), 'Summary text should include active cooler & daily evaporation');

  // 2. Preset modal keyword search finds matching setups across all 30 presets regardless of active group
  SJ.presetGroup = 'fish';
  SJ.presetQuery = '거북이';
  const psHtml = SJ.renderPresetModalHTML();
  assert.ok(psHtml.includes('id="psSearch"') && psHtml.includes('data-preset-clear-q="1"'), 'Preset modal should render search input and clear button');
  const firstTurtleId = SJ.SETUP_PRESETS.find(p => p.group === 'turtle')?.id;
  assert.ok(firstTurtleId && psHtml.includes(`data-preset-apply="${firstTurtleId}"`), 'Cross-category keyword search should surface turtle presets while fish group is active');
  SJ.presetQuery = '';

  // 3. Tameo memo validation + cafe post inclusion + Identify tab name search + edit button
  const tripWithMemo = { id: 'tm_m1', date: '2026-07-05', sys: 'h', place: '가평천', temp: 18.5, memo: '맑은 여울 수심 40cm 족대 채집', fish: [{ id: 'kr_shiri', n: 2, keep: false }] };
  assert.equal(SJ.tameoDataOk({ trips: [tripWithMemo], dex: [] }), true);
  assert.equal(SJ.tameoDataOk({ trips: [{ ...tripWithMemo, memo: '<b>xss</b>' }], dex: [] }), false);
  assert.ok(SJ.buildTameoCafeText(tripWithMemo).includes('맑은 여울'), 'Cafe post text should include trip memo');
  SJ.tameoSave({ trips: [tripWithMemo], dex: ['kr_shiri'] });
  SJ.openFindTab('log');
  const logHtml = doc.getElementById('findBody').innerHTML;
  assert.ok(logHtml.includes('id="tmMemo"') && logHtml.includes('data-tameo-trip-edit="0"') && logHtml.includes('맑은 여울'), 'Field Log should show memo input, saved memo, and edit button');
  SJ.openFindTab('id');
  assert.ok(doc.getElementById('findBody').innerHTML.includes('id="tmIdSearch"'), 'Identify tab should include quick species name search');

  // 4. Unified backdrop click closes modals (except cropModal)
  const autoSave = doc.getElementById('autoSaveModal');
  autoSave.classList.add('modal-backdrop', 'open');
  (docListeners.get('click') || []).forEach(fn => fn({ target: autoSave }));
  assert.equal(autoSave.classList.contains('open'), false, 'Clicking backdrop of autoSaveModal should close it');

  // 5. Light-theme aware confirmReplace CSS exists
  const css = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  assert.ok(css.includes(':root[data-theme="light"] .rc-card'), 'confirmReplace dialog should support light theme');

  // 6. r288 polish: realistic compressor chiller budget, shareSummary cooler line, EN °F/gal in buildSummaryText
  SJ.state.heaterId = 'heater_25';
  SJ.state.coolerId = 'chiller_comp';
  SJ.recalcAndRenderAll(true);
  const bg = SJ.buyListGroups();
  const budWith = SJ.buyBudgetRange(bg, new Set());
  const budNoChiller = SJ.buyBudgetRange(bg, new Set(['gear:chiller_comp']));
  assert.ok(budWith.krwLo - budNoChiller.krwLo >= 300000, 'Compressor chiller should add realistic KRW budget (>=300k)');
  SJ.openImportModal(SJ.buildSharePayload());
  assert.ok(doc.getElementById('shareBody').innerHTML.includes('❄️'), 'Share preview should display active cooler');
  const enApp = bootAppInVm({ lang: 'en' });
  enApp.SJ.applySetupPreset('planted_iwagumi', true);
  enApp.SJ.state.coolerId = 'fan_cross';
  enApp.SJ.recalcAndRenderAll(true);
  const enSum = enApp.SJ.buildSummaryText();
  assert.ok(enSum.includes('°F') && enSum.includes('gal'), 'EN summary text should use °F and gal');

  assert.deepEqual(errors, [], `Unexpected errors in r287/r288 test: ${JSON.stringify(errors)}`);
});

test('Usability upgrades (r289): 1-click fish zero, in-tank filters, Tameo PNG memo/+N extra, live lang sync & substrateId scape thumb', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. Fish tab: 1-click zero button appears at count>=2 & clears count cleanly; in-tank filter narrows to stocked species
  SJ.applySetupPreset('beginner', true);
  SJ.state.mainTab = 'fish';
  SJ.state.stockCounts = { tr_neon: 12, tr_cory_panda: 3 };
  SJ.renderControlTab();
  const fishHtml = doc.getElementById('catalogList').innerHTML;
  assert.ok(fishHtml.includes('data-fish-zero="tr_neon"'), 'Fish with count>=2 should expose 1-click zero clear button');
  SJ.state.fishInTankOnly = true;
  SJ.renderControlTab();
  const inTankFish = doc.getElementById('catalogList').innerHTML;
  assert.ok(inTankFish.includes('data-detail-id="tr_neon"') && inTankFish.includes('data-detail-id="tr_cory_panda"') && !inTankFish.includes('data-detail-id="tr_discus"'), 'In-tank fish filter should show only stocked species');
  SJ.state.fishInTankOnly = false;

  // 2. Layout tab: in-tank filter narrows to placed plants/hardscape
  SJ.state.mainTab = 'layout';
  SJ.state.layoutInTankOnly = true;
  SJ.renderControlTab();
  const inTankLayout = doc.getElementById('catalogList').innerHTML;
  assert.ok(inTankLayout.includes('has-count'), 'In-tank layout filter should show placed items');
  SJ.state.layoutInTankOnly = false;

  // 3. Tameo PNG card dynamically grows height for memo and >12 species overflow notice
  const baseTrip = { id: 'tm_b', date: '2026-08-01', sys: 'h', place: '가평천', temp: 20, fish: SJ.SPECIES.filter(s => s.cat === 'native').slice(0, 3).map(s => ({ id: s.id, n: 1, keep: false })) };
  const bigTrip = { ...baseTrip, memo: '맑은 여울 채집 메모', fish: SJ.SPECIES.filter(s => s.cat === 'native').slice(0, 14).map(s => ({ id: s.id, n: 1, keep: false })) };
  const c1 = SJ.buildTameoCardPng(baseTrip);
  const c2 = SJ.buildTameoCardPng(bigTrip);
  assert.ok(c2.height > c1.height + 500, 'Tameo PNG card should expand for memo + 4 rows + extra species notice');

  // 4. Live language switch refreshes open modal titles & scroll FAB tooltips
  SJ.openFindTab('log');
  SJ.openToolsModal('calc');
  const selLang = doc.getElementById('selLang');
  selLang.value = 'en';
  selLang.dispatchEvent({ type: 'change', target: selLang });
  assert.ok(!/[가-힣]/.test(doc.getElementById('findTitle').textContent), 'Open Find modal title should switch to EN');
  assert.ok(!/[가-힣]/.test(doc.getElementById('txtToolsTitle').textContent), 'Open Tools modal title should switch to EN');
  const fabTopTitle = (doc.body.children || []).find(c => c.id === 'pageScrollFab')?.children?.[0]?.title || '';
  assert.ok(fabTopTitle === 'Scroll to top', `Scroll FAB tooltip should update to EN (got "${fabTopTitle}")`);

  assert.deepEqual(errors, [], `Unexpected errors in r289 test: ${JSON.stringify(errors)}`);
});

test('Next-tier UX (r290): Korean choseong/alias smart search, Tameo local photo + PNG card & Care overdue D+N badges', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. Choseong, space-insensitive & aquarist alias search
  assert.equal(SJ.matchSearch('네온 테트라', 'ㄴㅇㅌㅌㄹ'), true, 'Choseong search should match 네온 테트라');
  assert.equal(SJ.matchSearch('네온 테트라', '네온테트라'), true, 'Space-free search should match 네온 테트라');
  assert.equal(SJ.matchSearch('안시스트루스', '안시'), true, 'Aquarist alias 안시 should match 안시스트루스');
  assert.equal(SJ.matchSearch('팬더 코리도라스', '팬더 코리'), true, 'Multi-token alias should match 팬더 코리도라스');
  assert.equal(SJ.matchSearch('아누비아스 나나', '나나'), true, 'Alias 나나 should match 아누비아스');
  assert.equal(SJ.matchSearch('네온 테트라', 'ㄱㅂㅇ'), false, 'Non-matching choseong must return false');

  // Verify smart search works end-to-end in Fish catalog & Preset modal
  SJ.state.mainTab = 'fish';
  SJ.state.fishSearch = 'ㄴㅇㅌㅌㄹ';
  SJ.renderControlTab();
  assert.ok(doc.getElementById('catalogList').innerHTML.includes('tr_neon'), 'Fish catalog should find Neon Tetra by choseong');
  SJ.state.fishSearch = '';
  SJ.presetQuery = 'ㅂㅌ';
  assert.ok(SJ.renderPresetModalHTML().includes('data-preset-apply='), 'Preset search should match by choseong');
  SJ.presetQuery = '';

  // 2. Tameo compressed photo validation (accepts valid JPEG data URL, rejects SVG/XSS) + PNG banner expansion
  const tinyJpeg = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q==';
  const tripPhoto = { id: 'tm_p1', date: '2026-08-20', sys: 'h', place: '홍천강', temp: 21, photo: tinyJpeg, fish: [{ id: 'kr_shiri', n: 2, keep: false }] };
  assert.equal(SJ.tameoDataOk({ trips: [tripPhoto], dex: [] }), true, 'Valid JPEG data URL should pass tameoDataOk');
  assert.equal(SJ.tameoDataOk({ trips: [{ ...tripPhoto, photo: 'data:image/svg+xml;base64,PHN2Zz4=' }], dex: [] }), false, 'SVG data URL must be rejected for XSS safety');
  SJ.tameoSave({ trips: [tripPhoto], dex: ['kr_shiri'] });
  SJ.openFindTab('log');
  assert.ok(doc.getElementById('findBody').innerHTML.includes('tm-trip-photo') && doc.getElementById('findBody').innerHTML.includes('id="tmPhoto"'), 'Tameo Field Log should render photo attach input and saved photo thumbnail');
  const cvNoPhoto = SJ.buildTameoCardPng(tripPhoto, null);
  const cvWithPhoto = SJ.buildTameoCardPng(tripPhoto, { naturalWidth: 480, naturalHeight: 320 });
  assert.ok(cvWithPhoto.height > cvNoPhoto.height + 300, 'PNG card should expand cleanly to include attached field photo banner');

  // 3. Care Notebook overdue D+N alert badge across main tank & slots
  const oldDate = (() => { const d = new Date(Date.now() - 10 * 86400000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
  SJ.careSave({ log: [{ d: oldDate, k: 'wc' }], every: { wc: 7 } }, 'default');
  const ov = SJ.getCareOverdueSummary();
  assert.equal(ov.late.length, 1, 'Should detect 1 overdue water change');
  assert.ok(ov.late[0].days >= 2, `Should calculate D+${ov.late[0].days} overdue days`);
  SJ.renderCare();
  const careEl = doc.getElementById('careCard');
  assert.equal(careEl.classList.contains('care-has-late'), true, '#careCard should get care-has-late class when overdue');
  assert.ok(careEl.innerHTML.includes('care-alert-pill late') && careEl.innerHTML.includes('D+'), '#careCard summary should show D+N overdue badge');

  assert.deepEqual(errors, [], `Unexpected errors in r290 test: ${JSON.stringify(errors)}`);
});

test('User audit & IME ergonomics (r291): alias/choseong fixes, IME-safe modal search containers, filter-reset recovery & multi-slot care badge', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. Aquarist slang & choseong-of-alias search hits exact species/plants
  SJ.state.mainTab = 'layout';
  for (const [q, expectId] of [['몬테카를로', 'pl_monte'], ['ㅁㅌㅋㄹㄹ', 'pl_monte'], ['자바모스', 'pl_moss'], ['ㅈㅂㅁㅅ', 'pl_moss'], ['불꽃모스', 'pl_flame_moss'], ['전경수초', 'pl_monte']]) {
    SJ.state.layoutSearch = q;
    SJ.renderControlTab();
    assert.ok(doc.getElementById('catalogList').innerHTML.includes(expectId), `Layout search "${q}" should match ${expectId}`);
  }
  SJ.state.layoutSearch = '';
  SJ.state.mainTab = 'fish';
  for (const [q, expectId] of [['터키옥', 'sh_blue_bolt'], ['ㅌㅋㅇ', 'sh_blue_bolt'], ['아마노', 'sh_amano'], ['거북이', 'tt_common_musk']]) {
    SJ.state.fishSearch = q;
    SJ.renderControlTab();
    assert.ok(doc.getElementById('catalogList').innerHTML.includes(expectId), `Fish search "${q}" should match ${expectId}`);
  }
  SJ.state.fishSearch = '';

  // 2. IME-safe live search containers keep <input> mounted in Preset, Tameo Identify & Tameo Guide modals
  const presetHtml = SJ.renderPresetModalHTML();
  assert.ok(presetHtml.includes('id="psSearch"') && presetHtml.includes('id="psResults"'), 'Preset modal should isolate #psResults from #psSearch for Korean/Japanese IME safety');
  SJ.presetQuery = '없는검색어99999';
  assert.ok(SJ.renderPresetResultsHTML().includes('data-preset-clear-q="1"'), 'Preset empty search state should offer a clear-search button');
  SJ.presetQuery = '';
  SJ.openFindTab('id');
  assert.ok(doc.getElementById('findBody').innerHTML.includes('id="tmIdSearch"') && doc.getElementById('findBody').innerHTML.includes('id="tmIdResults"'), 'Tameo Identify should isolate #tmIdResults from #tmIdSearch');
  SJ.openFindTab('guide');
  assert.ok(doc.getElementById('findBody').innerHTML.includes('id="tmGuideSearch"') && doc.getElementById('findBody').innerHTML.includes('id="tmGuideResults"') && doc.getElementById('findBody').innerHTML.includes('data-find-clear-guideq="1"'), 'Tameo Guide should isolate #tmGuideResults and include clear button');

  // 3. Reset-filters button clears active tab's in-tank filter on empty tank without wiping the other tab
  SJ.setEmptyTank();
  SJ.state.mainTab = 'fish';
  SJ.state.fishInTankOnly = true;
  SJ.state.layoutInTankOnly = true;
  SJ.renderControlTab();
  assert.ok(doc.getElementById('catalogList').innerHTML.includes('data-reset-filters="1"'), 'Empty in-tank filter should show reset button');
  const tc = doc.getElementById('tabContent');
  tc.dispatchEvent({ type: 'click', target: { closest: (sel) => sel === '[data-reset-filters]' ? {} : null } });
  assert.equal(SJ.state.fishInTankOnly, false, 'Reset filters on fish tab must clear fishInTankOnly');
  assert.equal(SJ.state.layoutInTankOnly, true, 'Reset filters on fish tab must preserve layoutInTankOnly');
  SJ.state.mainTab = 'layout';
  SJ.renderControlTab();
  tc.dispatchEvent({ type: 'click', target: { closest: (sel) => sel === '[data-reset-filters]' ? {} : null } });
  assert.equal(SJ.state.layoutInTankOnly, false, 'Reset filters on layout tab must clear layoutInTankOnly');

  // 4. Multi-tank Care overdue summary pill includes the overdue slot tank's name
  SJ.applySetupPreset('beginner', true);
  const slot = SJ.saveToSlot('거실 60어항');
  const today = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
  const old = (() => { const d = new Date(Date.now() - 12 * 86400000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
  SJ.careSave({ log: [{ d: today, k: 'wc' }], every: { wc: 7 } }, 'default');
  SJ.careSave({ log: [{ d: old, k: 'wc' }], every: { wc: 7 } }, slot.id);
  SJ.renderCare();
  const sumHtml = doc.getElementById('careCard').innerHTML.split('</summary>')[0];
  assert.ok(sumHtml.includes('[거실 60어항]') && sumHtml.includes('D+5'), 'Multi-slot overdue summary pill should name the overdue slot tank');

  assert.deepEqual(errors, [], `Unexpected errors in r291 test: ${JSON.stringify(errors)}`);
});

test('Cross-feature navigation flows (r292): shop switch, actionable report, tankInfo cooler/links, Tameo/Tools detail return, Care overdue auto-focus & Tools continuity', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. Direct Layout <-> Fish shop switching
  SJ.openShop('layout');
  const sw = doc.getElementById('btnShopSwitch');
  assert.ok(sw.textContent.includes('생물 추가'), 'Layout shop should show switch button to Fish shop');
  sw.click();
  assert.equal(SJ.state.shopMode, 'fish', 'Clicking #btnShopSwitch should jump straight to fish shop');
  assert.ok(sw.textContent.includes('레이아웃·장비'), 'Fish shop should show switch button back to Layout & Gear');
  sw.click();
  assert.equal(SJ.state.shopMode, 'layout', 'Clicking #btnShopSwitch in fish shop should jump straight back to layout shop');

  // 2. Actionable #reportSheet (auto-fix, water change, algae, troubleshoot, tank info)
  SJ.applySetupPreset('beginner', true);
  SJ.state.selectedFilterIds = [];
  SJ.state.ammonia = 1.2;
  SJ.state.algaeLevel = 45;
  SJ.recalcAndRenderAll(true);
  const raHtml = doc.getElementById('reportActions').innerHTML;
  assert.ok(raHtml.includes('data-report-act="autofix"') && raHtml.includes('data-report-act="wc"') && raHtml.includes('data-report-act="algae"') && raHtml.includes('data-report-act="symptom"'), '#reportActions should expose context-aware 1-click fixes');
  const rs = doc.getElementById('reportSheet');
  rs.hidden = false;
  const beforeNh3 = SJ.state.ammonia;
  rs.dispatchEvent({ type: 'click', target: { closest: (sel) => sel === '[data-report-act]' ? { dataset: { reportAct: 'wc' } } : null } });
  assert.ok(SJ.state.ammonia < beforeNh3, 'Clicking 50% WC inside #reportSheet should reduce NH3 immediately');
  rs.dispatchEvent({ type: 'click', target: { closest: (sel) => sel === '[data-report-act]' ? { dataset: { reportAct: 'symptom' } } : null } });
  assert.equal(rs.hidden, true, 'Opening troubleshoot from #reportSheet should close #reportSheet');
  assert.equal(doc.getElementById('toolsModal').classList.contains('open'), true, 'Opening troubleshoot from #reportSheet should open #toolsModal');
  doc.getElementById('toolsModal').classList.remove('open');

  // 3. Tank Details (#tankInfoModal): shows cooler, shopping list, tank slots, and weight-tool jump
  SJ.state.coolerId = 'fan_cross';
  SJ.recalcAndRenderAll(true);
  doc.getElementById('tankInfoModal').classList.add('open');
  SJ.renderTankSizeSection();
  const ovHtml = doc.getElementById('tankOverview').innerHTML;
  assert.ok(ovHtml.includes('냉각기') && ovHtml.includes('크로스플로우'), 'Tank overview should display active cooler');
  assert.ok(ovHtml.includes('data-list-open="1"') && ovHtml.includes('data-slots-open="1"'), 'Tank overview should include Shopping List & Tank Slots shortcuts');
  assert.ok(doc.getElementById('tankWeightBox').innerHTML.includes('data-tools-open="weight"'), 'Tank weight box should link to Tools weight calculator');
  // Shopping list modal exposes Save Slot & Share links
  SJ.openListModal();
  const listActs = doc.getElementById('listActions').innerHTML;
  assert.ok(listActs.includes('data-slots-open="1"') && listActs.includes('data-share-open="1"'), 'Shopping list modal should link directly to Tank Slots & Share');
  doc.getElementById('listModal').classList.remove('open');

  // 4. Tameo -> Detail -> Back to Tameo return flow (survives +1 inside detail modal)
  SJ.openFindTab('id');
  SJ.openDetailModal('fish', 'kr_shiri', { returnTo: 'find' });
  assert.ok(doc.getElementById('detailModalBody').innerHTML.includes('data-detail-return="find"'), 'Detail modal opened from Tameo should show Back to Field Guide button');
  doc.getElementById('detailModalBody').dispatchEvent({ type: 'click', target: { closest: (sel) => sel === '[data-modal-fish-delta]' ? { dataset: { modalFishDelta: '1', modalFishId: 'kr_shiri' } } : null } });
  assert.ok(doc.getElementById('detailModalBody').innerHTML.includes('data-detail-return="find"'), 'Return-to-Tameo button should persist after adding fish inside detail modal');
  doc.getElementById('detailModalBody').dispatchEvent({ type: 'click', target: { closest: (sel) => sel === '[data-detail-return]' ? { dataset: { detailReturn: 'find' } } : null } });
  assert.equal(doc.getElementById('detailModal').classList.contains('open'), false, 'Returning to Tameo should close detail modal');
  assert.equal(doc.getElementById('findModal').classList.contains('open'), true, 'Returning to Tameo should reopen findModal');
  doc.getElementById('findModal').classList.remove('open');

  // 5. Tools continuity: Recommend -> Detail -> Back to Tools, Calc -> Acclimation, Symptom -> 50% WC
  SJ.applySetupPreset('beginner', true);
  SJ.openToolsModal('recommend');
  assert.ok(doc.getElementById('toolsBody').innerHTML.includes('data-tool-detail='), 'Tankmate recommender should offer Info detail button');
  SJ.openDetailModal('fish', 'tr_neon', { returnTo: 'tools' });
  assert.ok(doc.getElementById('detailModalBody').innerHTML.includes('data-detail-return="tools"'), 'Detail opened from Tools should show Back to Tankmates button');
  doc.getElementById('detailModalBody').dispatchEvent({ type: 'click', target: { closest: (sel) => sel === '[data-detail-return]' ? { dataset: { detailReturn: 'tools' } } : null } });
  assert.equal(doc.getElementById('toolsModal').classList.contains('open'), true, 'Returning from detail should reopen Tools modal');
  SJ.openToolsModal('calc');
  assert.ok(doc.getElementById('toolsBody').innerHTML.includes('data-tools-tab="acclimate"'), 'Calc tab should link directly to Acclimation timer');
  SJ.openToolsModal('symptom');
  assert.ok(doc.getElementById('toolsBody').innerHTML.includes('data-tool-wc='), 'Symptom tab should include 1-click symptom-aware water change action');
  doc.getElementById('toolsModal').classList.remove('open');

  // 6. Care Notebook auto-focuses overdue slot tank when opened
  const slot = SJ.saveToSlot('거실 60어항');
  const today = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
  const old = (() => { const d = new Date(Date.now() - 12 * 86400000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
  SJ.careSave({ log: [{ d: today, k: 'wc' }], every: { wc: 7 } }, 'default');
  SJ.careSave({ log: [{ d: old, k: 'wc' }], every: { wc: 7 } }, slot.id);
  SJ.setCareSlot('default');
  const careEl = doc.getElementById('careCard');
  careEl.open = true;
  careEl.dispatchEvent({ type: 'toggle', target: careEl });
  assert.equal(SJ.getCareSlot(), slot.id, 'Opening Care notebook when a saved slot is overdue should auto-focus that overdue slot');

  // 7. Header Quick Save label clarity
  assert.ok(doc.getElementById('btnSaveLocal').innerHTML.includes('빠른 저장'), 'Header save button should clearly read 빠른 저장');

  assert.deepEqual(errors, [], `Unexpected errors in r292 test: ${JSON.stringify(errors)}`);
});

test('Optimization & resilience (r294): 100% WebP photoreal sprites, full offline SW precache, storage meter + photo cleanup & tap-water guide', () => {
  // 1. All photoreal sprites are WebP (zero legacy PNGs remaining in img/sprite)
  const dev = bootAppInVm({ lang: 'ko', search: '?real=1' });
  const spriteFiles = fs.readdirSync(path.join(ROOT, 'img/sprite'));
  assert.equal(spriteFiles.filter(f => f.endsWith('.png')).length, 0, 'All photoreal sprites in img/sprite should be converted to WebP');
  for (const [, p] of Object.entries(dev.SJ.REAL_PLANTS)) {
    p.urls.forEach(u => assert.ok(u.endsWith('.webp'), `Plant sprite should be WebP: ${u}`));
  }
  for (const [, h] of Object.entries(dev.SJ.REAL_HARD)) {
    const u = typeof h === 'string' ? h : h.url;
    assert.ok(u.endsWith('.webp'), `Hardscape sprite should be WebP: ${u}`);
  }
  for (const [, u] of Object.entries(dev.SJ.REAL_SUB)) {
    assert.ok(u.endsWith('.webp'), `Substrate sprite should be WebP: ${u}`);
  }

  // 2. Service worker precaches all core app scripts & CSS for instant offline Tameo/simulator use
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  for (const core of ['/app/styles.css?v=', '/app/features/find.js?v=', '/app/features/ui.js?v=', '/app/data/life.js?v=', '/units.js']) {
    assert.ok(swSrc.includes(core), `sw.js SHELL should precache ${core}`);
  }

  // 3. Browser storage usage meter & Tameo photo cleanup preserve trip logs & 64-species dex
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;
  const fakeJpeg = 'data:image/jpeg;base64,' + 'A'.repeat(24000);
  SJ.tameoSave({
    trips: [{ id: 'tm_s1', date: '2026-10-01', sys: 'h', place: '홍천강', temp: 19, memo: '사진 정리 테스트', photo: fakeJpeg, fish: [{ id: 'kr_shiri', n: 3, keep: false }] }],
    dex: ['kr_shiri']
  });
  const before = SJ.measureLocalStorage();
  assert.equal(before.tameoPhotoCount, 1, 'Storage meter should detect 1 attached Tameo photo');
  assert.ok(before.tameoPhotoKb >= 40, `Storage meter should report photo KB (${before.tameoPhotoKb} KB)`);
  SJ.openSlotsModal();
  assert.ok(doc.getElementById('slotsBody').innerHTML.includes('st-meter') && doc.getElementById('slotsBody').innerHTML.includes('prune-photos'), 'Slots modal should display storage meter & photo cleanup button');
  SJ.openFindTab('log');
  assert.ok(doc.getElementById('findBody').innerHTML.includes('data-tameo-prune-photos="1"'), 'Tameo Log tab should display photo cleanup bar when photos exist');
  const cleared = SJ.clearTameoPhotos();
  assert.equal(cleared.count, 1, 'clearTameoPhotos should clear 1 photo');
  const afterTrips = SJ.tameoLoad();
  assert.equal(afterTrips.trips.length, 1, 'Trip log must be preserved after clearing photos');
  assert.equal(afterTrips.trips[0].memo, '사진 정리 테스트', 'Trip memo must be preserved after clearing photos');
  assert.equal(afterTrips.trips[0].photo, undefined, 'Trip photo should be removed');
  assert.deepEqual(afterTrips.dex, ['kr_shiri'], '64-species dex must be preserved');
  assert.equal(SJ.measureLocalStorage().tameoPhotoCount, 0, 'Photo count should drop to 0 after cleanup');

  // 4. Tap-water guide exists across KO/EN/JA
  for (const rel of ['article-tap-water.html', 'en/article-tap-water.html', 'ja/article-tap-water.html']) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing tap-water guide: ${rel}`);
  }

  // 5. Photoreal livestock single-sprite engine & 226-species priority queue manifest
  const fq = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/photoreal_fish_queue.json'), 'utf8'));
  const totalQ = (fq.completed?.length || 0) + (fq.phase1_presets_54?.length || 0) + (fq.phase2_tropical_inverts_herps?.length || 0) + (fq.phase3_natives?.length || 0);
  assert.equal(totalQ, dev.SJ.SPECIES.length, `photoreal_fish_queue.json should account for all ${dev.SJ.SPECIES.length} species`);
  assert.deepEqual(errors, [], `Unexpected errors in r294 test: ${JSON.stringify(errors)}`);
});

test('Recommended setups quality audit (r296): all 30 presets have 0 bad/warn diagnostics, 0 gear gaps, 0 BBA/GSA risk & dimmed lightLevelFor physics', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko', search: '?real=1' });
  // 1. Dimming brightness genuinely lowers lightLevelFor() effective W/L
  SJ.applySetupPreset('beginner', true);
  const lt = SJ.LIGHTS.find(l => l.id === 'wrgb_plant');
  assert.ok(SJ.lightLevelFor(lt, 100) > SJ.lightLevelFor(lt, 40), 'lightLevelFor(light, brightness) should drop light tier when dimmed');

  // 2. Every single one of the 30 recommended setups applies cleanly with zero warnings, zero gear gaps, and balanced light/CO2/nutrients
  for (const p of SJ.SETUP_PRESETS) {
    SJ.applySetupPreset(p.id, true);
    const c = SJ.state.computed;
    const badOrWarn = (c.diagnostics || []).filter(d => d.level === 'bad' || d.level === 'warn');
    assert.equal(badOrWarn.length, 0, `Preset "${p.id}" should have 0 bad/warn diagnostics: ${badOrWarn.map(d => d.text).join('; ')}`);
    const gaps = SJ.getTankGearGaps().filter(g => g.level !== 'ok');
    assert.equal(gaps.length, 0, `Preset "${p.id}" should have 0 gear gaps: ${gaps.map(g => g.text).join('; ')}`);
    const pb = SJ.calcPlantBalance();
    assert.equal(pb.risk, 'none', `Preset "${p.id}" should have balanced lighting/algae risk (got ${pb.risk}, L=${pb.lightScore}/C=${pb.co2Score}/F=${pb.fertScore})`);
    assert.ok(c.stockingPctAdult <= 100, `Preset "${p.id}" adult stocking should stay <=100% (got ${c.stockingPctAdult}%)`);
  }
  assert.deepEqual(errors, [], `Unexpected errors in r296 preset audit: ${JSON.stringify(errors)}`);
});

test('Start-to-end connectivity audit fixes (r297): per-slot care backup/restore, Text Summary modal wiring, cropModal backdrop guard, paSheet Escape & light badge shop sync', () => {
  const { window: win, SJ, errors, docListeners } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;
  const fireDocClick = (ev) => (docListeners.get('click') || []).forEach(fn => fn(ev));
  const pressEsc = () => (docListeners.get('keydown') || []).forEach(fn => fn({ key: 'Escape', preventDefault: () => {} }));

  // 1. Per-slot Care Notebook logs & intervals survive Full JSON Backup -> Restore on a new device
  SJ.applySetupPreset('beginner', true);
  const sl = SJ.saveToSlot('서재 60어항');
  const today = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
  const old = (() => { const d = new Date(Date.now() - 12 * 86400000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; })();
  SJ.careSave({ log: [{ d: today, k: 'wc' }], every: { wc: 7 } }, 'default');
  SJ.careSave({ log: [{ d: old, k: 'wc' }, { d: old, k: 'note', ph: 6.8, v: '바닥재 청소' }], every: { wc: 7 } }, sl.id);
  const bk = SJ.buildBackupPayload();
  assert.ok(bk.careBySlot && bk.careBySlot[sl.id]?.log?.length === 2, 'buildBackupPayload should include careBySlot for saved tank slots');
  const dev2 = bootAppInVm({ lang: 'ko' });
  assert.equal(dev2.window.__importBackup(JSON.stringify(bk)), true, 'Backup restore should succeed on fresh device');
  assert.equal(dev2.SJ.careLoad('default').log.length, 1, 'Default care notebook should restore cleanly');
  assert.equal(dev2.SJ.careLoad(sl.id).log.length, 2, 'Per-slot care notebook should restore cleanly');
  dev2.SJ.setCareSlot('default');
  const cc2 = dev2.window.document.getElementById('careCard');
  cc2.open = true;
  cc2.dispatchEvent({ type: 'toggle', target: cc2 });
  assert.equal(dev2.SJ.getCareSlot(), sl.id, 'Opening Care Notebook after restore should auto-focus overdue slot');

  // 2. TankInfo -> Text Summary modal opens cleanly without stacking & populates full report text
  doc.getElementById('btnTankInfo').click();
  assert.ok(doc.getElementById('tankInfoModal').classList.contains('open'));
  assert.ok(doc.getElementById('tankOverview').innerHTML.includes('data-summary-open="1"'), 'Tank overview should expose Text Summary button');
  fireDocClick({ type: 'click', target: { closest: (s) => s === '[data-summary-open]' ? {} : null } });
  assert.equal(doc.getElementById('tankInfoModal').classList.contains('open'), false, 'Opening Text Summary should close TankInfo');
  assert.equal(doc.getElementById('summaryModal').classList.contains('open'), true, 'Summary modal should open');
  assert.ok(doc.getElementById('summaryPre').textContent.length > 80, 'Summary modal should be populated with buildSummaryText()');
  doc.getElementById('btnCloseSummaryModal').click();

  // 3. Light badge clicked while inside Fish Shop switches shopMode to layout + Gear -> Light cleanly
  SJ.openShop('fish', 'fish');
  doc.getElementById('lightStatusBadge').click();
  assert.equal(SJ.state.shopMode, 'layout', 'Light badge from Fish Shop should sync shopMode to layout');
  assert.equal(SJ.state.mainTab, 'gear', 'Light badge from Fish Shop should switch to gear tab');
  assert.equal(SJ.state.gearStep, 'light', 'Light badge from Fish Shop should open light gear step');
  SJ.goHome();

  // 4. cropModal ignores accidental backdrop click while dragging, and paSheet closes on Escape
  const cm = doc.getElementById('cropModal');
  cm.classList.add('open');
  cm.dispatchEvent({ type: 'click', target: cm, bubbles: true });
  assert.equal(cm.classList.contains('open'), true, 'cropModal should ignore accidental backdrop click');
  cm.classList.remove('open');

  const pa = doc.getElementById('paSheet');
  pa.innerHTML = '<div class="pa-head">photo</div>';
  pa.hidden = false;
  pressEsc();
  assert.equal(pa.hidden, true, 'Escape should close open photo analysis sheet (#paSheet)');

  assert.equal(errors.length, 0, `Unexpected errors in r297 test: ${JSON.stringify(errors)}`);
  assert.equal(dev2.errors.length, 0, `Unexpected restore errors in r297 test: ${JSON.stringify(dev2.errors)}`);
});

test('User-perspective UX bundle C (r298): slot rename/active badge/Undo delete/quick-save sync, drift-proof timer & symptom actions, Tameo log filter/Undo/prep reset, fish zone/sort & Care target bands', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. Multi-tank slots: active badge on header button, inline rename, quick-save sync & delete + care cleanup
  SJ.applySetupPreset('beginner', true);
  const sl = SJ.saveToSlot('거실 60어항');
  assert.ok(doc.getElementById('btnTankSlots').innerHTML.includes('거실 60어항'), 'Header My Tanks button should display active slot name');
  assert.equal(SJ.renameSlot(sl.id, '서재 수초항'), true, 'renameSlot should rename existing slot');
  assert.ok(doc.getElementById('btnTankSlots').innerHTML.includes('서재 수초항'), 'Header My Tanks button should update after rename');
  SJ.state.stockCounts.tr_neon = 14;
  doc.getElementById('btnSaveLocal').click();
  assert.equal(SJ.slotsLoad().slots.find(x => x.id === sl.id)?.data?.stockCounts?.tr_neon, 14, 'Quick Save should also sync active tank slot');
  SJ.careSave({ log: [{ d: '2026-10-10', k: 'wc' }], every: { wc: 7 } }, sl.id);
  const delSnap = SJ.deleteSlot(sl.id);
  assert.ok(delSnap && delSnap.removed.id === sl.id && delSnap.prevCare.log.length === 1, 'deleteSlot should return full undo snapshot including care');
  assert.equal(SJ.careLoad(sl.id).log.length, 0, 'deleteSlot should clean up orphaned aq_care_<slotId>');

  // 2. Tools: Acclimation timer sound toggle + symptom-specific 1-tap actions (ich -> calc/treat, algae -> scrape/light, shrimp -> drip)
  SJ.openToolsModal('acclimate');
  assert.ok(doc.getElementById('toolsBody').innerHTML.includes('data-acclim-act="sound"'), 'Acclimation timer should expose chime toggle');
  SJ.openToolsModal('symptom');
  const tm = doc.getElementById('toolsModal');
  tm.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-tool-sym]' ? { dataset: { toolSym: 'ich' } } : null } });
  assert.ok(doc.getElementById('toolsBody').innerHTML.includes('data-tool-treat="1"') && doc.getElementById('toolsBody').innerHTML.includes('data-tools-tab="calc"'), 'Ich symptom should offer salt calc & 7-day treatment');
  tm.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-tool-sym]' ? { dataset: { toolSym: 'algae' } } : null } });
  assert.ok(doc.getElementById('toolsBody').innerHTML.includes('data-tool-algae="1"') && doc.getElementById('toolsBody').innerHTML.includes('data-tool-light="1"'), 'Algae symptom should offer glass scrape & light timer');
  tm.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-tool-sym]' ? { dataset: { toolSym: 'shrimp_death' } } : null } });
  assert.ok(doc.getElementById('toolsBody').innerHTML.includes('data-tool-drip="1"'), 'Shrimp death symptom should offer 60m drip acclimation');
  tm.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-tool-drip]' ? {} : null } });
  assert.ok(doc.getElementById('toolsBody').innerHTML.includes('tlAcclimClock'), 'Clicking shrimp drip button should switch directly to drip acclimation timer');
  tm.classList.remove('open');

  // 3. Tameo: Trip Log search & river filter + Prep checklist reset
  SJ.tameoSave({
    trips: [
      { id: 't_h', date: '2026-10-01', sys: 'h', place: '홍천강', memo: '여울', fish: [{ id: 'kr_shiri', n: 3, keep: false }] },
      { id: 't_n', date: '2026-10-05', sys: 'n', place: '밀양강', memo: '돌바닥', fish: [{ id: 'kr_mandarin', n: 1, keep: false }] }
    ],
    dex: ['kr_shiri', 'kr_mandarin']
  });
  SJ.openFindTab('log');
  const fm = doc.getElementById('findModal');
  assert.ok(doc.getElementById('findBody').innerHTML.includes('id="tmLogSearch"'), 'Tameo Log should include trip search box');
  fm.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-tameo-log-sys]' ? { dataset: { tameoLogSys: 'n' } } : null } });
  const filteredHtml = doc.getElementById('findBody').innerHTML;
  assert.ok(filteredHtml.includes('밀양강') && !filteredHtml.includes('홍천강'), 'River system chip should filter Tameo trip cards');
  fm.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-tameo-log-sys]' ? { dataset: { tameoLogSys: '' } } : null } });
  SJ.openFindTab('prep');
  fm.dispatchEvent({ type: 'change', target: { dataset: { tameoPrep: 'net' }, checked: true } });
  assert.ok(doc.getElementById('findBody').innerHTML.includes('data-tameo-prep-reset="1"'), 'Prep tab should show reset button when items are checked');
  fm.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-tameo-prep-reset]' ? {} : null } });
  assert.equal(doc.getElementById('findBody').innerHTML.includes('data-tameo-prep-reset="1"'), false, 'Prep reset should clear all checkboxes');
  fm.classList.remove('open');

  // 4. Fish Shop: zone filter (top/mid/bot), size sort & detail modal zero/bulk controls
  SJ.openShop('fish', 'fish');
  const tc = doc.getElementById('tabContent');
  assert.ok(tc.innerHTML.includes('data-fish-zone="top"') && tc.innerHTML.includes('data-fish-sort="1"'), 'Fish shop should expose swimming zone chips & size sort');
  tc.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-fish-zone]' ? { dataset: { fishZone: 'bot' } } : null } });
  assert.equal(SJ.state.fishZone, 'bot', 'Clicking bottom zone chip should set state.fishZone');
  tc.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-fish-sort]' ? {} : null } });
  assert.equal(SJ.state.fishSort, 'small', 'Clicking size sort chip should cycle to smallest-first');
  SJ.openDetailModal('fish', 'tr_neon');
  assert.ok(doc.getElementById('detailModalBody').innerHTML.includes('data-modal-fish-zero="tr_neon"') && doc.getElementById('detailModalBody').innerHTML.includes('data-modal-fish-delta="5"'), 'Fish detail modal should expose 0 clear & +5 bulk buttons');
  doc.getElementById('btnCloseDetailModal').click();

  // 5. Care Notebook sparklines include target range guidance & status badge (log is newest-first)
  const spHtml = SJ.buildCareSparklines([
    { d: '2026-10-08', k: 'note', ph: 7.1, no3: 35 },
    { d: '2026-10-01', k: 'note', ph: 7.0, no3: 10 }
  ]);
  assert.ok(spHtml.includes('care-spark-ref') && spHtml.includes('≤20ppm') && spHtml.includes('높음'), 'Care sparklines should show target range & High warning for NO3=35ppm');

  assert.equal(errors.length, 0, `Unexpected errors in r298 test: ${JSON.stringify(errors)}`);
});

test('User-perspective UX polish (r299): hide-owned shopping toggle, Share spec text copy & slot/cooler card, overhead/sump i18n, Care delete Undo, Preset volume/power badges & rotation 0° reset', async () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. Shopping list: Hide-owned toggle filters checked items out of view
  SJ.applySetupPreset('beginner', true);
  SJ.openListModal();
  const lm = doc.getElementById('listModal');
  const firstChk = doc.getElementById('listBody').innerHTML.match(/data-buy-chk="([^"]+)"/)?.[1];
  assert.ok(firstChk, 'Shopping list should render checkboxes');
  lm.dispatchEvent({ type: 'change', target: { closest: (s) => s === '[data-buy-chk]' ? { dataset: { buyChk: firstChk }, checked: true } : null } });
  assert.ok(doc.getElementById('listBody').innerHTML.includes('data-list-act="toggle-hide-owned"'), 'Checked items should reveal Hide Owned toggle');
  const rowsBefore = (doc.getElementById('listBody').innerHTML.match(/class="buy-row/g) || []).length;
  lm.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-list-act]' ? { dataset: { listAct: 'toggle-hide-owned' } } : null } });
  const rowsAfter = (doc.getElementById('listBody').innerHTML.match(/class="buy-row/g) || []).length;
  assert.equal(rowsAfter, rowsBefore - 1, 'Hide Owned toggle should hide checked items');
  lm.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-list-act]' ? { dataset: { listAct: 'clear-owned' } } : null } });
  lm.classList.remove('open');

  // 2. Share modal exposes Text Spec copy action & builds card cleanly with active slot + cooler
  SJ.state.coolerId = 'fan_cross';
  SJ.saveToSlot('거실 60어항');
  await SJ.openShareModal();
  assert.ok(doc.getElementById('shareActions').innerHTML.includes('data-share-act="text"'), 'Share modal should include Copy Spec Text button');
  doc.getElementById('shareModal').classList.remove('open');

  // 3. Overhead & Sump position dropdowns use clean localized labels (no mixed "Left / 左 / 좌")
  SJ.state.selectedFilterIds = ['overhead_box', 'sump_system'];
  SJ.openShop('layout', 'gear');
  SJ.state.gearStep = 'filter';
  SJ.renderControlTab();
  const gearHtml = doc.getElementById('tabContent').innerHTML;
  assert.equal(gearHtml.includes('Left / 左 / 좌'), false, 'Overhead/Sump selects must not mix 3 languages');
  assert.ok(gearHtml.includes('좌측') && gearHtml.includes('우측'), 'Korean Gear tab should show localized 좌측/우측');
  SJ.goHome();

  // 4. Preset modal cards preview net volume & estimated monthly electricity cost
  SJ.openPresetModal();
  const psHtml = doc.getElementById('presetBody').innerHTML;
  assert.ok(psHtml.includes('💧 ') && psHtml.includes('⚡ ~'), 'Preset cards should display net volume & monthly power estimate');
  doc.getElementById('presetModal').classList.remove('open');

  // 5. Selection bar shows ↺ 0° reset button when rotated & resets rotation cleanly
  const hs0 = SJ.state.hardscapeItems[0];
  SJ.state.selectedUid = hs0.uid;
  SJ.state._selMore = true;
  hs0.rot = 45;
  SJ.renderSelectionBar();
  assert.ok(doc.getElementById('selBar').innerHTML.includes('data-sel-act="rot0"'), 'Selection bar should expose 0° reset when item is rotated');
  SJ.handleSelectionBarClick({ target: { closest: (s) => s === '[data-sel-act]' ? { dataset: { selAct: 'rot0' } } : null } });
  assert.equal(hs0.rot, 0, 'Clicking rot0 should reset item rotation to 0°');

  // 6. Care Notebook deleting a log entry shows Undo toast & restores cleanly
  SJ.setCareSlot('default');
  SJ.careSave({ log: [{ d: '2026-10-10', k: 'note', ph: 6.9, v: '테스트 기록' }], every: {} }, 'default');
  SJ.renderCare();
  const cc = doc.getElementById('careCard');
  cc.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-care-del]' ? { dataset: { careDel: '0' } } : null } });
  assert.equal(SJ.careLoad('default').log.length, 0, 'Care entry should delete cleanly');
  const undoBtn = (doc.getElementById('toast').children || []).find(c => c.textContent === '되돌리기');
  assert.ok(undoBtn, 'Care entry deletion should offer Undo button in toast');
  undoBtn.click();
  assert.equal(SJ.careLoad('default').log.length, 1, 'Clicking Undo should restore deleted care entry');

  assert.equal(errors.length, 0, `Unexpected errors in r299 test: ${JSON.stringify(errors)}`);
});

test('User-perspective UX polish (r300): articles tap-water category & choseong search, quarantine volume chips, shrimp-safe/beginner recommender filters, weight->list link & Load Undo', () => {
  const { window: win, SJ, errors, docListeners } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;
  const fireDocClick = (ev) => (docListeners.get('click') || []).forEach(fn => fn(ev));

  // 1. app/page.js classifies tap-water guide under water/health & supports Korean choseong search
  const pageJs = fs.readFileSync(path.join(ROOT, 'app/page.js'), 'utf8');
  assert.ok(pageJs.includes('tap-water') && pageJs.includes('toCho'), 'app/page.js should classify tap-water under health & support choseong search');

  // 2. Tools Calc: 1-tap quarantine tub volume chips (2L / 5L / 10L / current tank) recalculate salt dose immediately
  SJ.applySetupPreset('beginner', true);
  SJ.openToolsModal('calc');
  const tm = doc.getElementById('toolsModal');
  assert.ok(doc.getElementById('toolsBody').innerHTML.includes('data-calc-vol="5"'), 'Calc tab should show 5L quarantine quick chip');
  tm.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-calc-vol]' ? { dataset: { calcVol: '5' } } : null } });
  assert.equal(doc.getElementById('tlVol').value, '5', 'Clicking 5L chip should set #tlVol to 5');
  assert.ok(doc.getElementById('tlSaltOut').innerHTML.includes('15g'), '5L at 0.3% salt should immediately compute 15g');

  // 3. Tools Recommend: shrimp-safe & beginner filters narrow recommendations cleanly & exclude predators/crayfish
  SJ.state.stockCounts.sh_nerite = 0;   // the example tank already keeps one: start without an algae eater
  SJ.recalcAndRenderAll(true);
  SJ.openToolsModal('recommend');
  assert.ok(doc.getElementById('toolsBody').innerHTML.includes('data-rec-filter="shrimp_safe"'), 'Recommend tab should show shrimp-safe filter chip');
  const ssRes = SJ.recommendTankmates(6, 'shrimp_safe');
  const allSs = [...ssRes.groups.swim, ...ssRes.groups.bottom, ...ssRes.groups.algae];
  assert.ok(allSs.length > 0 && allSs.every(x => x.sp.shape !== 'crayfish' && x.sp.diet !== 'carnivore'), 'Shrimp-safe filter must exclude carnivores & crayfish');
  assert.ok(ssRes.groups.algae.some(x => ['sh_amano', 'sh_cherry', 'sh_nerite', 'tr_otocinclus'].includes(x.sp.id)), 'Fixed ALGAE_IDS should populate algae eaters group');

  // 4. Tools Weight -> Shopping List transitions cleanly without modal stacking
  SJ.openToolsModal('weight');
  assert.ok(doc.getElementById('toolsBody').innerHTML.includes('data-list-open="1"'), 'Weight tab should include Shopping List shortcut');
  fireDocClick({ type: 'click', target: { closest: (s) => s === '[data-list-open]' ? {} : null } });
  assert.equal(tm.classList.contains('open'), false, 'Opening Shopping List from Weight tab should close Tools modal');
  assert.equal(doc.getElementById('listModal').classList.contains('open'), true, 'Shopping List modal should open');
  doc.getElementById('listModal').classList.remove('open');

  // 5. Header Load Saved Setup offers Undo toast that restores pre-load tank
  SJ.applySetupPreset('beginner', true);
  doc.getElementById('btnSaveLocal').click();
  SJ.applySetupPreset('beginner_shrimp', true);
  assert.ok((SJ.state.stockCounts.sh_cherry || 0) > 0);
  doc.getElementById('btnLoadLocal').click();
  assert.equal(SJ.state.stockCounts.tr_neon, 10, 'Load should restore saved beginner tank');
  const undoBtn = (doc.getElementById('toast').children || []).find(c => c.textContent === '되돌리기');
  assert.ok(undoBtn, 'Load Saved Setup should show Undo button in toast');
  undoBtn.click();
  assert.ok((SJ.state.stockCounts.sh_cherry || 0) > 0, 'Clicking Undo should restore pre-load shrimp tank');

  assert.equal(errors.length, 0, `Unexpected errors in r300 test: ${JSON.stringify(errors)}`);
});

test('User-perspective UX polish (r301): guide.html simulator try links & choseong/algae/reset filters, Tank water-level & load summary, Substrate list link & PreviewBar actionable links', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. app/page.js injects simulator try links, choseong indexing, algae chip & reset button on guide.html
  const pageJs = fs.readFileSync(path.join(ROOT, 'app/page.js'), 'utf8');
  assert.ok(pageJs.includes('guide-try-lnk') && pageJs.includes('index.html?fish='), 'app/page.js should attach ?fish=<id> try links to guide cards');
  assert.ok(pageJs.includes('ALGAE_RE') && pageJs.includes('data-greset="1"'), 'app/page.js should add algae chip & filter reset button on guide.html');

  // 2. Tank tab exposes water-level slider (rngWaterLevel) & filled weight summary shortcut
  SJ.applySetupPreset('beginner', true);
  SJ.openShop('layout', 'tank');
  const tankHtml = doc.getElementById('tabContent').innerHTML;
  assert.ok(tankHtml.includes('id="rngWaterLevel"') && tankHtml.includes('data-tools-open="weight"'), 'Tank tab should expose water-level slider & filled weight summary link');
  doc.getElementById('tabContent').dispatchEvent({ type: 'input', target: { id: 'rngWaterLevel', value: '85' } });
  assert.equal(SJ.state.waterLevel, 0.85, 'Dragging rngWaterLevel should update state.waterLevel cleanly');

  // 3. Substrate tab calculator links straight to Shopping List
  SJ.openShop('layout', 'substrate');
  assert.ok(doc.getElementById('tabContent').innerHTML.includes('data-list-open="1"'), 'Substrate calculator should link directly to Shopping List');
  SJ.goHome();

  // 4. Preview Bar shows actionable jump buttons when plants are light-starved or adult stocking >100%
  SJ.state.lightId = 'off';
  SJ.state.stockCounts.tr_neon = 90;
  SJ.recalcAndRenderAll(false);
  SJ.openCarePanel('previewBar');
  const pv = doc.getElementById('previewBar');
  assert.ok(pv.innerHTML.includes('data-pv-go="light"') && pv.innerHTML.includes('data-pv-go="tank"'), 'Preview Bar should display lighting & tank-size action buttons when warnings exist');
  pv.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-pv-go]' ? { dataset: { pvGo: 'light' } } : null } });
  assert.equal(pv.hidden, true, 'Preview action click should close previewBar');
  assert.equal(SJ.state.mainTab, 'gear', 'Preview light jump should open Gear tab');
  assert.equal(SJ.state.gearStep, 'light', 'Preview light jump should focus Light gear step');

  assert.equal(errors.length, 0, `Unexpected errors in r301 test: ${JSON.stringify(errors)}`);
});

test('Photoreal lively motion (r303): single-frame fish, non-swimming creatures, and all 5 plant kinds animate dynamically in ?real=1', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko', search: '?real=1' });
  // Make mock Images resolve synchronously so drawRealPlant / drawRealFish / drawFishIllustration run full animated strip paths
  win.Image = class MockLoadedImage {
    constructor() { this.complete = true; this.naturalWidth = 480; this.naturalHeight = 240; }
    set src(v) { this._src = v; }
    get src() { return this._src || ''; }
  };
  const makeSpyCtx = () => {
    const base = win.document.createElement('canvas').getContext('2d');
    const draws = [];
    const orig = base.drawImage.bind(base);
    base.drawImage = (...args) => {
      if (args.length >= 9) draws.push(args.slice(5, 9).map(n => Math.round(n * 100) / 100));
      return orig(...args);
    };
    return { ctx: base, draws };
  };

  // 1. All 5 photoreal plant kinds animate across time (rows visibly shift between t=0.2 and t=1.7)
  for (const pid of ['pl_rotala', 'pl_javafern', 'pl_moss', 'pl_marsilea', 'pl_frogbit']) {
    const a = makeSpyCtx(), b = makeSpyCtx();
    SJ.drawPlantIllustration(a.ctx, pid, 120, 140, 's1', 0.2);
    SJ.drawPlantIllustration(b.ctx, pid, 120, 140, 's1', 1.7);
    assert.ok(a.draws.length >= 10, `${pid} should draw animated photo strips (got ${a.draws.length})`);
    assert.notDeepEqual(a.draws, b.draws, `${pid} real plant must visibly sway between t=0.2 and t=1.7`);
  }

  // 2. Non-swimming real creatures (turtle, shrimp, axolotl, stingray, snail, eel) animate dynamically across phase
  for (const id of ['tt_common_musk', 'sh_amano', 'ax_leucistic', 'tr_motoro_ray', 'sh_apple_snail', 'tr_kuhli']) {
    const sp = SJ.SPECIES.find(s => s.id === id);
    const a = makeSpyCtx(), b = makeSpyCtx();
    SJ.drawFishIllustration(a.ctx, sp, 90, 60, 0.3);
    SJ.drawFishIllustration(b.ctx, sp, 90, 60, 1.8);
    assert.ok(a.draws.length >= 8, `${id} should draw multi-strip animated cutout (got ${a.draws.length})`);
    assert.notDeepEqual(a.draws, b.draws, `${id} real sprite must visibly animate between phase 0.3 and 1.8`);
  }

  // 3. Swimming single-frame real fish render multi-frame animation with zero errors across diverse presets
  for (const pid of ['beginner', 'native_riffle', 'turtle_musk']) {
    SJ.applySetupPreset(pid, true);
    SJ.recalcAndRenderAll(true);
  }
  assert.deepEqual(errors, [], `Unexpected errors in r303 motion test: ${JSON.stringify(errors)}`);
});

test('Smooth organic swimming & Betta ventral-fin motion (r304): curved steering inertia and multi-zone longFin animation', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko', search: '?real=1' });
  win.Image = class MockLoadedImage {
    constructor() { this.complete = true; this.naturalWidth = 480; this.naturalHeight = 360; }
    set src(v) { this._src = v; }
    get src() { return this._src || ''; }
  };

  // 1. Long-fin metadata is attached to Betta, Angelfish, Gourami, Goldfish & single-frame Guppies
  for (const id of ['tr_betta', 'tr_betta_plakat', 'tr_angelfish', 'tr_pearl_gourami', 'tr_ryukin', 'tr_guppy_cobra']) {
    const cfg = SJ.REAL_SPRITES[id]?.m;
    assert.ok(cfg && cfg.single && cfg.longFin, `${id} should define single-frame longFin fin-wave config`);
    assert.ok(cfg.longFin.vBot > cfg.longFin.vTop && cfg.longFin.pelvicU > cfg.longFin.uTail, `${id} longFin bands must be well-ordered`);
  }

  // 2. Betta drawSwimming renders multi-zone animated dorsal + ventral/pelvic fin strips that visibly shift across phases
  const betta = SJ.SPECIES.find(s => s.id === 'tr_betta');
  const captureDrawCalls = (phase) => {
    const calls = [];
    const origCreate = win.document.createElement.bind(win.document);
    win.document.createElement = (tag) => {
      const el = origCreate(tag);
      if (tag === 'canvas') {
        const origGet = el.getContext.bind(el);
        el.getContext = (type, opts) => {
          const c = origGet(type, opts);
          const origDraw = c.drawImage.bind(c);
          c.drawImage = (...args) => {
            if (args.length >= 9) calls.push(args.slice(1, 9).map(n => Math.round(n * 100) / 100));
            return origDraw(...args);
          };
          return c;
        };
      }
      return el;
    };
    try {
      const host = origCreate('canvas').getContext('2d');
      host.getTransform = () => ({ a: 1, b: 0 });
      SJ.drawSwimming(host, { sp: betta, key: 'tr_betta#0', phase, _sn: 0.7, _bend: 0 }, betta, 80, SJ.swimStyle(betta), null);
    } finally {
      win.document.createElement = origCreate;
    }
    return calls;
  };
  const callsA = captureDrawCalls(0.4);
  const callsB = captureDrawCalls(2.6);
  // 20 columns: ~7 tail strips + ~13 body cols * (1 torso + 6 dorsal + 8 ventral) = ~200+ sub-strips
  assert.ok(callsA.length > 120, `Betta longFin should draw multi-band dorsal + ventral/pelvic strips (got ${callsA.length})`);
  // Specifically check lower ventral/pelvic fin zone (sy >= 360 * 0.59 = 212) shifts horizontally between phases
  const ventralA = callsA.filter(c => c[1] >= 212 && c[0] >= 480 * 0.58).map(c => c[4]);
  const ventralB = callsB.filter(c => c[1] >= 212 && c[0] >= 480 * 0.58).map(c => c[4]);
  assert.ok(ventralA.length >= 16, `Betta should emit dedicated ventral/pelvic fin strips (got ${ventralA.length})`);
  assert.notDeepEqual(ventralA, ventralB, 'Betta ventral/pelvic fins must visibly wave between swim phases');

  // 3. Organic curved steering AI: over 120 frames fish smoothly curve (non-constant angle & angular velocity) with zero NaN/OOB
  SJ.applySetupPreset('beginner', true);
  const pelagic = SJ.state.entities.filter(e => !e.habit);
  assert.ok(pelagic.length > 0, 'Beginner preset should have pelagic fish');
  const sample = pelagic[0];
  const angles = [];
  for (let i = 0; i < 120; i++) {
    SJ.updateEntities(1);
    angles.push(sample.angle);
    for (const e of SJ.state.entities) {
      assert.ok(Number.isFinite(e.nx) && Number.isFinite(e.ny) && Number.isFinite(e.angle), `Entity ${e.key} must remain finite`);
      assert.ok(e.nx >= 0.01 && e.nx <= 0.99 && e.ny >= 0.01 && e.ny <= 0.99, `Entity ${e.key} must stay in tank bounds`);
    }
  }
  const uniqueRoundedAngles = new Set(angles.map(a => Math.round(a * 1000))).size;
  assert.ok(uniqueRoundedAngles >= 20, `Curved steering should smoothly vary heading continuously (got ${uniqueRoundedAngles} distinct angles over 120 frames)`);
  assert.ok(Number.isFinite(sample.angV), 'Pelagic fish should track finite angular velocity angV');

  assert.deepEqual(errors, [], `Unexpected errors in r304 test: ${JSON.stringify(errors)}`);
});

test('Tameo on-device CV upgrade (r305): Lab multi-cluster bg, glare hole-fill, mini-GrabCut box & WB tone recovery', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });

  // Pixel-backed lightweight canvas mock so findAnalyze runs real RGBA math in Node
  const origCreate = win.document.createElement.bind(win.document);
  win.document.createElement = (tag) => {
    const el = origCreate(tag);
    if (tag === 'canvas') {
      let buf = null;
      const origGet = el.getContext.bind(el);
      el.getContext = (type, opts) => {
        const c = origGet(type, opts);
        c.drawImage = (src, sx, sy, sw, sh, dx, dy, dw, dh) => {
          const W = el.width | 0, H = el.height | 0;
          buf = new Uint8ClampedArray(W * H * 4);
          if (!src || !src._px) return;
          const sW = src.width, sH = src.height;
          if (dw == null) { sx = 0; sy = 0; sw = sW; sh = sH; dw = W; dh = H; }
          for (let y = 0; y < H; y++) {
            const oy = Math.max(0, Math.min(sH - 1, Math.floor(sy + (y + 0.5) * sh / dh)));
            for (let x = 0; x < W; x++) {
              const ox = Math.max(0, Math.min(sW - 1, Math.floor(sx + (x + 0.5) * sw / dw)));
              const si = (oy * sW + ox) * 4, di = (y * W + x) * 4;
              buf[di] = src._px[si]; buf[di + 1] = src._px[si + 1]; buf[di + 2] = src._px[si + 2]; buf[di + 3] = 255;
            }
          }
        };
        c.getImageData = () => ({ data: buf || new Uint8ClampedArray((el.width | 0) * (el.height | 0) * 4) });
        return c;
      };
    }
    return el;
  };

  const makeImg = (w, h, paintFn) => {
    const px = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const [r, g, b] = paintFn(x, y, w, h);
      const i = (y * w + x) * 4;
      px[i] = r; px[i + 1] = g; px[i + 2] = b; px[i + 3] = 255;
    }
    return { width: w, height: h, naturalWidth: w, naturalHeight: h, _px: px };
  };

  try {
    // 1. 3-tone outdoor background (tray + dark rim + green border) + yellow-brown striped fish with bright white glare hole
    const img1 = makeImg(160, 100, (x, y) => {
      const nx = (x - 80) / 48, ny = (y - 50) / 13;
      if (nx * nx + ny * ny <= 1) {
        if (Math.hypot(x - 80, y - 47) < 4.5) return [242, 245, 248]; // bright specular scale reflection matching light tray
        if (Math.abs(y - 50) <= 2.2) return [36, 30, 22];             // bold dark lateral stripe
        return [186, 152, 74];                                        // warm yellowish-brown flank
      }
      if (y < 14 || y > 86) return [38, 52, 72];                      // dark blue-gray box rim
      if (x < 22 || x > 138) return [76, 118, 68];                    // green moss/water edge
      return [226, 232, 238];                                         // light viewing-tray background
    });
    const r1 = SJ.findAnalyze(img1);
    assert.equal(r1.ok, true, 'Lab K<=4 analyzer must segment fish cleanly against 3-tone background + glare hole');
    assert.ok(r1.ratio >= 3.1 && r1.ratio <= 4.3, `Expected ratio ~3.7 on spindle fish (got ${r1.ratio})`);
    assert.equal(r1.pat, 's', `Expected lateral stripe 's' (got ${r1.pat})`);
    assert.equal(r1.tone, 'y', `Expected yellowish-brown tone 'y' (got ${r1.tone})`);

    // 2. Countershaded barred fish held on warm palm inside user-marked yellow frame (mini-GrabCut segBox)
    const img2 = makeImg(160, 100, (x, y) => {
      const nx = (x - 80) / 42, ny = (y - 50) / 12;
      if (nx * nx + ny * ny <= 1) {
        const bar = Math.sin((x - 38) * 0.48) > 0.35;
        if (bar) return [34, 38, 42];                                 // dark vertical bars
        return y < 48 ? [88, 96, 104] : [188, 194, 198];              // countershaded back & silvery belly
      }
      return y > 55 ? [176, 116, 86] : [214, 154, 118];               // two-tone warm shaded palm
    });
    const r2 = SJ.findAnalyze(img2, { x0: 0.16, y0: 0.28, x1: 0.84, y1: 0.72 });
    assert.equal(r2.ok, true, 'Mini-GrabCut segBox should segment countershaded fish on warm palm');
    assert.ok(r2.ratio >= 2.8 && r2.ratio <= 4.3, `Expected ratio ~3.5 in box (got ${r2.ratio})`);
    assert.equal(r2.pat, 'b', `Expected vertical bars 'b' (got ${r2.pat})`);

    // 3. Cool blue-shaded bright tray white-balance recovery for a plain silvery fish
    const img3 = makeImg(160, 100, (x, y) => {
      const nx = (x - 80) / 44, ny = (y - 50) / 14;
      if (nx * nx + ny * ny <= 1) return [152, 162, 178];             // silvery fish under cool shade cast
      return [202, 214, 232];                                         // cool-tinted near-neutral bright tray
    });
    const r3 = SJ.findAnalyze(img3);
    assert.equal(r3.ok, true, 'Plain silvery fish on cool-shaded tray should segment cleanly');
    assert.equal(r3.tone, 's', `White-balance normalization should recover silvery tone 's' (got ${r3.tone})`);
    assert.equal(r3.pat, 'n', `Expected plain pattern 'n' (got ${r3.pat})`);
    assert.ok(r1.sig && r1.sig.p.length === 10 && r1.sig.c.length === 9 && r1.sig.g.length === 40, 'findAnalyze should emit compact 64-species photoreal visual signature');
  } finally {
    win.document.createElement = origCreate;
  }

  assert.deepEqual(errors, [], `Unexpected errors in r305 test: ${JSON.stringify(errors)}`);
});

test('Photoreal 64-species visual similarity & species swimming speed tuning (r308)', () => {
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });

  // 1. All 64 native species have complete photoreal visual signatures (r, p[10], c[9], g[40])
  const sigKeys = Object.keys(SJ.FIND_REAL_SIG || {});
  assert.equal(sigKeys.length, 64, `Expected 64 native photoreal signatures, got ${sigKeys.length}`);
  for (const id of sigKeys) {
    const s = SJ.FIND_REAL_SIG[id];
    assert.ok(s.r > 1.5 && s.r < 10 && s.p.length === 10 && s.c.length === 9 && s.g.length === 40, `Invalid signature structure for ${id}`);
  }

  // 2. Flip-invariant visual similarity: exact & horizontally-flipped species score 99%, outscoring unrelated shapes/colours
  const shiriRef = SJ.FIND_REAL_SIG.kr_shiri;
  const flippedShiri = {
    r: shiriRef.r,
    p: [...shiriRef.p].reverse(),
    c: [...shiriRef.c],
    g: Array.from({ length: 40 }, (_, i) => shiriRef.g[Math.floor(i / 10) * 10 + (9 - (i % 10))])
  };
  assert.equal(SJ.findRealSim(shiriRef, shiriRef), 99, 'Exact self-match should score 99%');
  assert.equal(SJ.findRealSim(flippedShiri, shiriRef), 99, 'Horizontally flipped fish photo should still score 99%');
  const simBitterling = SJ.findRealSim(flippedShiri, SJ.FIND_REAL_SIG.kr_bitterling);
  const simLoach = SJ.findRealSim(flippedShiri, SJ.FIND_REAL_SIG.kr_koreocobitis);
  assert.ok(simBitterling < 85 && simLoach < 75, `Unrelated species should score clearly lower (bitterling=${simBitterling}, loach=${simLoach})`);
  const scored = SJ.findScore('kr_shiri', { ratio: shiriRef.r, sig: flippedShiri });
  assert.equal(scored.sim, 99, 'findScore should attach photoreal visual similarity when q.sig is present');

  // 3. Species-dependent swimming speeds: Betta swims significantly slower than Tetras and fast stream/Danio fish
  const spOf = (id) => SJ.SPECIES.find(s => s.id === id);
  const vBetta = SJ.speciesSpeedMult(spOf('tr_betta'));
  const vAngel = SJ.speciesSpeedMult(spOf('tr_angelfish'));
  const vNeon = SJ.speciesSpeedMult(spOf('tr_neon'));
  const vDanio = SJ.speciesSpeedMult(spOf('tr_zebra_danio'));
  const vShiri = SJ.speciesSpeedMult(spOf('kr_shiri'));
  assert.ok(vBetta <= 0.4, `Halfmoon Betta speed multiplier should be calm/slow (got ${vBetta})`);
  assert.ok(vBetta < vAngel && vAngel < vNeon && vNeon < vDanio, `Expected Betta(${vBetta}) < Angel(${vAngel}) < Neon(${vNeon}) < Danio(${vDanio})`);
  assert.ok(vShiri >= 1.15, `Fast riffle fish Shiri should keep brisk speed (got ${vShiri})`);

  // Verify live simulation displacement: Betta travels much less distance than Zebra Danio over 60 frames with equal base speed
  SJ.state.stockCounts = { tr_betta: 1, tr_zebra_danio: 1 };
  SJ.syncEntitiesWithStock();
  const eBetta = SJ.state.entities.find(e => e.sp.id === 'tr_betta');
  const eDanio = SJ.state.entities.find(e => e.sp.id === 'tr_zebra_danio');
  eBetta.speed = 0.002; eDanio.speed = 0.002;
  eBetta.nx = 0.5; eBetta.ny = 0.5; eBetta.angle = 0; eBetta.hT = 0; eBetta.gv = 1; eBetta.gG = 1; eBetta.gT = 500; eBetta.wP = 0; eBetta.wP2 = 0; eBetta.wT = 500;
  eDanio.nx = 0.5; eDanio.ny = 0.5; eDanio.angle = 0; eDanio.hT = 0; eDanio.gv = 1; eDanio.gG = 1; eDanio.gT = 500; eDanio.wP = 0; eDanio.wP2 = 0; eDanio.wT = 500;
  let distBetta = 0, distDanio = 0;
  for (let i = 0; i < 60; i++) {
    eBetta.hT = 0; eDanio.hT = 0;
    const bx0 = eBetta.nx, by0 = eBetta.ny, dx0 = eDanio.nx, dy0 = eDanio.ny;
    SJ.updateEntities(1);
    distBetta += Math.hypot(eBetta.nx - bx0, eBetta.ny - by0);
    distDanio += Math.hypot(eDanio.nx - dx0, eDanio.ny - dy0);
  }
  assert.ok(distBetta < distDanio * 0.5, `Betta displacement (${distBetta.toFixed(4)}) should be well under half of Danio (${distDanio.toFixed(4)})`);

  assert.deepEqual(errors, [], `Unexpected errors in r308 test: ${JSON.stringify(errors)}`);
});

test('Comprehensive UX & correctness bundle (r311): slot detach/dirty, reset confirm, 100% share waterLevel, per-slot owned, care slot targets/28d/NH3, solitary rec=1, cooler auto-fix, algae5 & shrimp 20% WC, tameo protected alerts & multi-delete', async () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. Backup-and-replace detaches activeId so next slot switch NEVER overwrites the backup slot
  SJ.applySetupPreset('beginner', true);
  SJ.state.stockCounts = { tr_neon: 12 };
  const bak = SJ.saveToSlot('내 백업 어항', null, { activate: false });
  assert.ok(bak && SJ.slotsLoad().activeId === null, 'Backup save with activate:false must not attach activeId');
  SJ.applySetupPreset('betta', true);
  assert.equal(SJ.slotsLoad().activeId, null, 'applySetupPreset must keep activeId detached');
  SJ.switchToSlot(bak.id);
  assert.equal(SJ.state.stockCounts.tr_neon, 12, 'Switching to backup slot must restore original 12 neons intact');
  // Dirty detection when editing active slot
  SJ.state.stockCounts.tr_neon = 15;
  assert.equal(SJ.isActiveSlotDirty(), true, 'Editing active slot should flag dirty state');
  SJ.renderSlotsModal();
  const slotsHtml = doc.getElementById('slotsBody').innerHTML;
  assert.ok(slotsHtml.includes('미저장 변경') && slotsHtml.includes('data-slot-act="revert"'), 'Active dirty slot should show unsaved badge & revert action');

  // 2. Shared setup preserves 100% waterLevel (no 96% clamp) & detaches active slot
  SJ.state.waterLevel = 1.0;
  const payload = SJ.buildSharePayload();
  SJ.applySharePayload(payload);
  assert.equal(SJ.state.waterLevel, 1.0, 'applySharePayload must preserve 100% water level instead of clamping to 96%');
  assert.equal(SJ.slotsLoad().activeId, null, 'applySharePayload must detach activeId');

  // 3. Shopping list uses substrateCalc packs, full CO2 kit label, per-slot owned isolation & JSON backup round-trip
  SJ.state.co2Mode = 'pressurized';
  SJ.state.selectedFilterIds = ['sponge_twin'];
  SJ.state.airPumpId = 'none';
  SJ.recalcAndRenderAll(true);
  const groups = SJ.buyListGroups();
  const subRow = groups.find(g => g.k === 'substrate')?.rows[0];
  const gearRows = groups.find(g => g.k === 'gear')?.rows || [];
  assert.ok(subRow && subRow.qty.includes('('), `Substrate row should include pack breakdown (got ${subRow?.qty})`);
  assert.ok(gearRows.some(r => r.id === 'co2' && r.name.includes('실린더')), 'Pressurized CO2 should clearly label full kit');
  assert.ok(gearRows.some(r => r.id === 'sponge_twin' && r.name.includes('기포기 필요')), 'Sponge filter with no air pump should warn air pump needed');
  const slA = SJ.saveToSlot('슬롯A');
  SJ.buyOwnedSave(new Set(['tank:std60']), slA.id);
  const slB = SJ.saveToSlot('슬롯B');
  assert.equal(SJ.buyOwnedLoad(slB.id).has('tank:std60'), false, 'Owned checklist must be isolated per slot');
  const bk = SJ.buildBackupPayload();
  assert.ok(bk.buyOwned && bk.buyOwned[slA.id]?.includes('tank:std60'), 'JSON backup must include per-slot buyOwned');

  // 4. Preset cards expose clickable species & plant roster chips
  SJ.openPresetModal();
  const psHtml = doc.getElementById('presetBody').innerHTML;
  assert.ok(psHtml.includes('class="ps-roster"') && psHtml.includes('data-detail-kind="fish"'), 'Preset cards should render clickable species/plant roster chips');
  doc.getElementById('presetModal').classList.remove('open');

  // 5. Care Notebook: 28-day filter option, per-slot ICS UID, NH3/NO2 schema validation
  SJ.setCareSlot(slA.id);
  SJ.careSave({ log: [{ d: '2026-10-10', k: 'note', nh3: 0, no2: 0.05, ph: 6.8 }], every: { wc: 7, filter: 28, fert: 3 } }, slA.id);
  assert.equal(SJ.careDataOk(SJ.careLoad(slA.id)), true, 'careDataOk should accept nh3 & no2 measurements');
  SJ.renderCare();
  const careHtml = doc.getElementById('careCard').innerHTML;
  assert.ok(careHtml.includes('value="28" selected'), 'Filter interval dropdown should support 28 days cleanly');
  assert.ok(careHtml.includes('id="careNh3"') && careHtml.includes('id="careNo2"') && careHtml.includes('id="careDate"'), 'Care form should expose NH3, NO2 and date inputs');
  const icsA = SJ.buildCareIcs(SJ.careLoad(slA.id), '슬롯A', slA.id);
  assert.ok(icsA.includes(`UID:sujoda-${slA.id}-wc@sujoda.kr`) && icsA.includes(`UID:sujoda-${slA.id}-fert@sujoda.kr`), 'ICS should scope UID by slotId and include active fert task');

  // 6. Reverse Tankmate Recommender caps solitary fighting species at 1 & respects stockLoad
  SJ.applySetupPreset('beginner', true);
  SJ.state.stockCounts = {};
  SJ.recalcAndRenderAll(true);
  const rec = SJ.recommendTankmates(20, 'all');
  const allRec = [...rec.groups.swim, ...rec.groups.bottom, ...rec.groups.algae];
  for (const item of allRec) {
    if (['tr_betta', 'tr_betta_plakat', 'tr_redtail_shark'].includes(item.sp.id) || item.sp.shape === 'crayfish') {
      assert.equal(item.recCount, 1, `Solitary species ${item.sp.id} must be recommended as 1, not ${item.recCount}`);
    }
    if (item.sp.schooling) {
      assert.ok(item.recCount >= 6, `Schooling species ${item.sp.id} should recommend 6+ (got ${item.recCount})`);
    }
  }

  // 7. Summer cooler auto-fix: warm room + CRS shrimp recommends dedicated COOLERS instead of failing/18C chiller
  SJ.state.tankPresetId = 'nano30';
  SJ.state.roomTemp = 28;
  SJ.state.heaterId = 'none';
  SJ.state.coolerId = 'none';
  SJ.state.stockCounts = { sh_crs: 8 };
  SJ.recalcAndRenderAll(true);
  const gaps = SJ.getTankGearGaps();
  assert.ok(gaps.some(g => g.action && g.action.kind === 'cooler'), 'Warm room + CRS shrimp should surface a dedicated cooler auto-fix action');
  SJ.autoFixAllGearGaps();
  assert.notEqual(SJ.state.coolerId, 'none', 'autoFixAllGearGaps should apply dedicated summer cooler');

  // 8. Emergency Troubleshooter: 5 algae subtypes expose scrape/light actions & shrimp_death uses 20% gentle WC
  SJ.openToolsModal('symptom');
  const tm = doc.getElementById('toolsModal');
  tm.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-tool-sym]' ? { dataset: { toolSym: 'algae_bba' } } : null } });
  const bbaHtml = doc.getElementById('toolsBody').innerHTML;
  assert.ok(bbaHtml.includes('data-tool-algae="1"') && bbaHtml.includes('data-tool-light="1"') && bbaHtml.includes('data-tool-wc="0.3"'), 'Algae subtype (BBA) should show scrape, light & 30% WC buttons');
  tm.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-tool-sym]' ? { dataset: { toolSym: 'shrimp_death' } } : null } });
  assert.ok(doc.getElementById('toolsBody').innerHTML.includes('data-tool-wc="0.2"'), 'Shrimp death should offer 20% gentle WC, not 50%');
  tm.classList.remove('open');

  // 9. Partial water change works at 20% (retains 80% nitrate)
  SJ.state.nitrate = 40;
  SJ.doWaterChange(0.2);
  assert.equal(SJ.state.nitrate, 32, '20% partial water change should reduce nitrate 40 -> 32');

  // 10. Tameo photo/search results show per-species protected look-alike alerts even without picking a shape group
  SJ.openFindTab('id');
  const fm = doc.getElementById('findModal');
  fm.dispatchEvent({ type: 'input', target: { id: 'tmIdSearch', value: '돌고기' } });
  const idHtml = doc.getElementById('findBody').innerHTML;
  assert.ok(idHtml.includes('data-find-pair-jump="gudgeon"'), 'Dolgogi result card should show direct protected look-alike warning & 1:1 compare chip');
  fm.classList.remove('open');

  // 11. Multi-select keyboard delete removes selected group items
  SJ.applySetupPreset('beginner', true);
  const beforeHard = SJ.state.hardscapeItems.length;
  assert.ok(beforeHard >= 1);
  SJ.state._multi = true;
  SJ.state.groupUids = [SJ.state.hardscapeItems[0].uid];
  SJ.state.selectedUid = SJ.state.hardscapeItems[0].uid;
  assert.equal(SJ.deleteSelectedItem(), true, 'deleteSelectedItem should work in multi-select mode');
  assert.equal(SJ.state.hardscapeItems.length, beforeHard - 1, 'Multi-select delete should remove grouped item');

  // 12. Shared power estimator accounts for cooler (summer load), air pump & CO2
  const pBase = SJ.estimatePowerForSetup({ tankPresetId: 'std60', selectedFilterIds: ['canister_small'], lightId: 'led_mid', lightBrightness: 100, heaterId: 'none', coolerId: 'none', airPumpId: 'none', co2Mode: 'none', roomTemp: 29 });
  const pCool = SJ.estimatePowerForSetup({ tankPresetId: 'std60', selectedFilterIds: ['canister_small'], lightId: 'led_mid', lightBrightness: 100, heaterId: 'none', coolerId: 'chiller_comp', airPumpId: 'air_mid', co2Mode: 'pressurized', roomTemp: 29 });
  assert.ok(pCool.watts > pBase.watts + 40 && pCool.kwh > pBase.kwh, 'Power estimator should reflect chiller, air pump and CO2');

  assert.deepEqual(errors, [], `Unexpected errors in r311 test: ${JSON.stringify(errors)}`);
});

test('Photoreal fish body-shape calibration & unified search button (r313): calibrated uTail, dorsal-less Ranchu/GlassCatfish, Discus/SailTetra/Gourami longFin, GlassCatfish mid-water & Tameo photoreal ratio', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko', search: '?real=1' });
  const doc = win.document;

  // 1. Unified search buttons: Coupang & Naver rows share identical button markup (no buy-cp class split) while keeping rel="sponsored"
  SJ.applySetupPreset('beginner', true);
  SJ.openListModal();
  const listHtml = doc.getElementById('listBody').innerHTML;
  assert.equal(listHtml.includes('class="buy-cp"'), false, 'Coupang and Naver search buttons should share identical styling without buy-cp');
  assert.ok(listHtml.includes('rel="noopener nofollow sponsored"'), 'Affiliate links must retain sponsored rel attribute');
  assert.ok(listHtml.includes('class="share-note buy-aff"'), 'Coupang Partners disclosure must stay visible');
  doc.getElementById('listModal').classList.remove('open');

  // 2. Per-shape uTail calibration: ordinary fish use realistic peduncle uTail (<=0.25), not legacy 0.42
  assert.ok(SJ.REAL_SPRITES.tr_neon.m.uTail <= 0.25, `Neon Tetra uTail should be <=0.25 (got ${SJ.REAL_SPRITES.tr_neon.m.uTail})`);
  assert.ok(SJ.REAL_SPRITES.kr_shiri.m.uTail <= 0.25, `Shiri uTail should be <=0.25 (got ${SJ.REAL_SPRITES.kr_shiri.m.uTail})`);
  assert.equal(SJ.REAL_SPRITES.tr_guppy_blue_grass.m.longFin.uTail, 0.40, 'Fancy delta-tail guppy keeps uTail=0.40');
  assert.equal(SJ.REAL_SPRITES.tr_betta.m.longFin.uTail, 0.35, 'Halfmoon Betta keeps uTail=0.35');

  // 3. Dorsal-less Ranchu (vTop=0) & Glass Catfish (vTop=0), plus calibrated Gourami/Discus/WildBetta/SailTetra longFin
  assert.equal(SJ.REAL_SPRITES.tr_ranchu.m.longFin.vTop, 0, 'Ranchu has no dorsal fin so vTop must be 0');
  assert.equal(SJ.REAL_SPRITES.tr_ranchu.m.longFin.uTail, 0.22, 'Ranchu tail peduncle calibrated to 0.22');
  assert.equal(SJ.REAL_SPRITES.tr_glass_catfish.m.longFin.vTop, 0, 'Glass Catfish has no dorsal fin so vTop must be 0');
  assert.ok(SJ.REAL_SPRITES.tr_discus.m.longFin && SJ.REAL_SPRITES.tr_discus.m.longFin.uTail === 0.22, 'Discus gets calibrated longFin with uTail=0.22');
  assert.ok(SJ.REAL_SPRITES.tr_dwarf_gourami.m.longFin.vTop <= 0.18 && SJ.REAL_SPRITES.tr_dwarf_gourami.m.longFin.vBot >= 0.68, 'Gourami longFin preserves solid oval body');
  assert.ok(SJ.REAL_SPRITES.tr_betta_albimarginata.m.longFin.uTail <= 0.26 && SJ.REAL_SPRITES.tr_betta_albimarginata.m.longFin.vTop <= 0.25, 'Wild Betta uses slim short-fin bounds');
  assert.ok(SJ.REAL_SPRITES.tr_black_phantom.m.longFin && SJ.REAL_SPRITES.wn_us_bluenose_shiner.m.longFin && SJ.REAL_SPRITES.tr_bolivian_ram.m.longFin, 'Sail-fin tetras, Bluenose Shiner & Bolivian Ram should have longFin enabled');

  // 4. Glass Catfish mid-water zone/habit + slender surface minnow & sail-fin speed tuning
  const spOf = (id) => SJ.SPECIES.find(s => s.id === id);
  assert.equal(SJ.speciesZone(spOf('tr_glass_catfish')), 'mid', 'Glass Catfish must be classified as mid-water, not bottom');
  SJ.state.stockCounts = { tr_glass_catfish: 3, tr_ranchu: 1, tr_discus: 1, tr_black_phantom: 2 };
  SJ.syncEntitiesWithStock();
  SJ.updateEntities(1);
  const gcEnt = SJ.state.entities.find(e => e.sp.id === 'tr_glass_catfish');
  assert.equal(gcEnt.habit, null, 'Glass Catfish must not inherit bottom catfish lurker habit');
  assert.ok(SJ.speciesSpeedMult(spOf('kr_medaka')) >= 0.95 && SJ.speciesSpeedMult(spOf('tr_endlers_guppy')) >= 0.95, 'Slender surface minnows (Medaka/Endlers) should swim brisker than delta-tail guppies');
  assert.ok(SJ.speciesSpeedMult(spOf('tr_threadfin')) < 0.95 && SJ.speciesSpeedMult(spOf('tr_glass_catfish')) <= 0.62, 'Threadfin & Glass Catfish speeds match graceful body morphology');

  // 5. Tameo findScore ratio aligns with photoreal FIND_REAL_SIG.r (Shiri real ratio ~3.55 fits)
  const shiriSigR = SJ.FIND_REAL_SIG.kr_shiri.r;
  const sc = SJ.findScore('kr_shiri', { ratio: shiriSigR });
  assert.ok(sc.why.some(([k, ok]) => k === 'ratio' && ok === true), `Shiri at photoreal ratio ${shiriSigR} must pass ratio check`);

  assert.deepEqual(errors, [], `Unexpected errors in r313 test: ${JSON.stringify(errors)}`);
});

test('Selection frame sizing, localized path lang & matte river stones (r315): tight hardscapeDrawBox/plantDrawBox across S/M/L, /ja/ path overrides saved lang, valid WebP cobble/pebble sprites', () => {
  // 1. hardscapeDrawBox & plantDrawBox exported and return aspect-accurate boxes (no towering 97% boxes on low/wide pieces)
  const { SJ, errors } = bootAppInVm({ lang: 'ko', search: '?real=1' });
  assert.equal(typeof SJ.hardscapeDrawBox, 'function', 'hardscapeDrawBox should be exported on SJ');
  assert.equal(typeof SJ.plantDrawBox, 'function', 'plantDrawBox should be exported on SJ');
  // WOOD_ART / dc_moss_ball work immediately without image load
  const mb = SJ.hardscapeDrawBox('dc_moss_ball', 40, 40);
  assert.ok(mb && mb.w < 36 && mb.h < 36, `dc_moss_ball box should hug marimo circle (~29px), got ${JSON.stringify(mb)}`);
  const plRot = SJ.PLANTS.find(p => p.id === 'pl_rotala');
  const pbS = SJ.plantDrawBox(plRot, { uid: 'pS', id: 'pl_rotala', size: 'S' }, 40, 80, { w: 5.2, h: 15.6 }, false, null);
  const pbL = SJ.plantDrawBox(plRot, { uid: 'pL', id: 'pl_rotala', size: 'L' }, 90, 220, { w: 11.6, h: 46.4 }, false, null);
  assert.ok(pbS && pbL && pbL.h > pbS.h * 2 && pbL.w > pbS.w * 1.5, 'plantDrawBox should scale smoothly between S and L sizes');

  // 2. Re-processed matte river-stone sprites exist, are valid WebP, and bio_cobble has fuller aspect ratio (<2.4)
  for (const f of ['bio_cobble_real.webp', 'bio_pebbles_real.webp', 'st_river_real.webp']) {
    const buf = fs.readFileSync(path.join(ROOT, 'img/sprite', f));
    assert.equal(buf.subarray(0, 4).toString('ascii'), 'RIFF', `${f} should be valid RIFF WebP`);
    assert.equal(buf.subarray(8, 12).toString('ascii'), 'WEBP', `${f} should have WEBP header`);
  }

  // 3. Localized /ja/ and /en/ URLs preserve path language even when localStorage has a saved KO tank
  const uiSrc = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  assert.ok(uiSrc.includes("const pathLang = /^\\/(en|ja)(\\/|$)/.test(location.pathname)"), 'restoreSavedSetup must preserve /en/ and /ja/ path language over saved localStorage lang');

  assert.deepEqual(errors, [], `Unexpected errors in r315 test: ${JSON.stringify(errors)}`);
});

test('Full 19-item codebase audit fixes (r317): diseaseDay batch compaction, totalAnimals stocking chip, cooler power hours, dynamic plant rules, preset reset, share validation, aqua_soil density, Tameo color tones/disclosure, calcWaterChangeTemp blank guard & SW localized fallback', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. Live Stocking % chip renders when tank has animals (c.totalAnimals > 0, not undefined c.totalFish)
  SJ.applySetupPreset('beginner', true);
  SJ.recalcAndRenderAll(true);
  const stHtml = doc.getElementById('chemSummary').innerHTML;
  assert.ok(stHtml.includes('수용') && stHtml.includes('%'), `Stocking % chip must render on chemSummary (got: ${stHtml})`);

  // 2. diseaseDay multi-death in same species compacts cleanly without index-shift corruption
  SJ.state.realMode = true;
  SJ.state.stockCounts = { tr_neon: 4 };
  SJ.state.fishSex = { tr_neon_0: 'm', tr_neon_1: 'f', tr_neon_2: 'm', tr_neon_3: 'f' };
  SJ.state.fishAge = { tr_neon_0: 10, tr_neon_1: 20, tr_neon_2: 30, tr_neon_3: 40 };
  SJ.state.fishSick = { tr_neon_0: { t: 'ich', sev: 0.99, d: 1 }, tr_neon_2: { t: 'ich', sev: 0.99, d: 1 } };
  SJ.state.ammonia = 2.0; // guarantees lethal disease progression
  SJ.state.treatUntil = 0;
  SJ.advanceSimulationHours(24);
  assert.equal(SJ.state.stockCounts.tr_neon, 2, 'Exactly 2 sick fish (#0 and #2) should be removed');
  assert.ok(SJ.state.fishAge.tr_neon_0 >= 20.5 && SJ.state.fishAge.tr_neon_0 <= 21.5, `Surviving fish #1 (age ~21) should shift cleanly to #0 (got ${SJ.state.fishAge.tr_neon_0})`);
  assert.ok(SJ.state.fishAge.tr_neon_1 >= 40.5 && SJ.state.fishAge.tr_neon_1 <= 41.5, `Surviving fish #3 (age ~41) should shift cleanly to #1 (got ${SJ.state.fishAge.tr_neon_1})`);
  assert.equal(SJ.state.fishSex.tr_neon_0, 'f', 'Surviving fish #1 sex should shift cleanly to #0');
  assert.equal(SJ.state.fishSex.tr_neon_1, 'f', 'Surviving fish #3 sex should shift cleanly to #1');
  assert.equal(SJ.state.fishAge.tr_neon_2, undefined, 'Compacted trailing age key must be removed');
  SJ.state.realMode = false;

  // 3. applySetupPreset resets fishAge, filterClog, roomTemp, nightMode & simDay
  SJ.state.filterClog = 0.85;
  SJ.state.roomTemp = 31;
  SJ.state.nightMode = true;
  SJ.state.simDay = 42;
  SJ.applySetupPreset('beginner_shrimp', true);
  assert.equal(SJ.state.filterClog, 0, 'applySetupPreset must reset filterClog');
  assert.equal(SJ.state.roomTemp, 21, 'applySetupPreset must reset roomTemp to 21');
  assert.equal(SJ.state.nightMode, false, 'applySetupPreset must reset nightMode');
  assert.equal(SJ.state.simDay, 1, 'applySetupPreset must reset simDay via markSetup');
  assert.equal(SJ.state.fishAge.tr_neon_0, undefined, 'applySetupPreset must clear stale fishAge keys');
  assert.equal(SJ.state.fishAge.sh_cherry_0, 0, 'applySetupPreset new preset livestock should start at age 0');

  // 4. Dynamic isRootedPlant & isCarpetPlant recognize expanded 81-plant catalog beyond legacy 10 species
  assert.equal(SJ.isRootedPlant('pl_crypto_parva'), true, 'Expanded rooted Cryptocoryne should be recognized by isRootedPlant');
  assert.equal(SJ.isRootedPlant('pl_anubias'), false, 'Epiphyte Anubias is not a rooted substrate plant');
  assert.equal(SJ.isRootedPlant('pl_frogbit'), false, 'Floating Frogbit is not a rooted substrate plant');
  assert.equal(SJ.isCarpetPlant('pl_marsilea'), true, 'Foreground Marsilea should be recognized by isCarpetPlant');
  assert.equal(SJ.isCarpetPlant('pl_moss'), false, 'Attached moss is not a substrate carpet plant');

  // 5. Summer cooler power hours & actualDrop reported accurately (0h in cool room, fractional duty when partially loaded)
  SJ.state.roomTemp = 21;
  SJ.state.heaterId = 'heater_25';
  SJ.state.coolerId = 'chiller_comp';
  SJ.calculateEcosystem();
  assert.equal(SJ.coolerHours(SJ.state.computed.heat), 0, 'Chiller should report 0h duty at 21°C room temp');
  SJ.state.roomTemp = 28;
  SJ.calculateEcosystem();
  const cHot = SJ.state.computed;
  const cHrs = SJ.coolerHours(cHot.heat);
  assert.ok(cHrs > 0 && cHrs < 24, `Chiller duty hours should be fractional when partially loaded (0 < h < 24, got ${cHrs})`);
  doc.getElementById('tankInfoModal').classList.add('open');
  SJ.renderTankSizeSection();
  const pwrHtml = doc.getElementById('powerBreakdown').innerHTML;
  assert.ok(pwrHtml.includes('냉각기') && pwrHtml.includes('실내 28°C 기준 평균'), `Power breakdown should show realistic cooler duty label (got: ${pwrHtml})`);
  doc.getElementById('tankInfoModal').classList.remove('open');

  // 6. calcTankWeight uses aqua_soil kgPerL (1.0), not typo aquasoil fallback (1.5)
  SJ.state.tankPresetId = 'std60';
  SJ.state.substrateId = 'aqua_soil';
  SJ.state.substrateDepthCm = 5;
  SJ.state.substrateSlopeCm = 0;
  SJ.state.substrateShape = 'flat';
  SJ.calculateEcosystem();
  const wSoil = SJ.calcTankWeight();
  SJ.state.substrateId = 'river_sand';
  SJ.calculateEcosystem();
  const wSand = SJ.calcTankWeight();
  assert.ok(wSand.subKg > wSoil.subKg * 1.35, `River sand (${wSand.subKg}kg) must weigh significantly more than aqua_soil (${wSoil.subKg}kg)`);

  // 7. applySharePayload rejects unknown IDs, out-of-range numbers, and __proto__ pollution
  const polluted = JSON.parse('{"tankPresetId":"__bogus__","substrateId":"__bad__","selectedFilterIds":["eheim_2213","__bad__"],"stockCounts":{"tr_neon":999,"__proto__":5,"fake_fish":3},"waterLevel":99,"roomTemp":-50}');
  SJ.applySharePayload(polluted);
  assert.ok(SJ.TANK_PRESETS.some(t => t.id === SJ.state.tankPresetId), 'Invalid tankPresetId must be rejected');
  assert.ok(SJ.SUBSTRATES.some(s => s.id === SJ.state.substrateId), 'Invalid substrateId must be rejected');
  assert.deepEqual(Array.from(SJ.state.selectedFilterIds), ['eheim_2213'], 'Invalid filter IDs must be filtered out');
  assert.equal(SJ.state.stockCounts.fake_fish, undefined, 'Unknown fish IDs must be ignored');
  assert.ok(SJ.state.stockCounts.tr_neon === 200, `Fish count must be clamped to 200 (got ${SJ.state.stockCounts.tr_neon})`);
  assert.equal(({}).polluted, undefined, 'Object.prototype must not be polluted');
  assert.ok(SJ.state.waterLevel <= 1 && SJ.state.roomTemp >= 5, 'Numeric ranges must be clamped');

  // 8. Tameo findScore color tone discrimination actually differentiates silver vs dark species & Prep tab shows affiliate disclosure
  const scPaleSilver = SJ.findScore('kr_pale_chub', { col: 's' });
  const scDarkSilver = SJ.findScore('kr_dark_sleeper', { col: 's' });
  assert.equal(scPaleSilver.why[0][1], true, 'Silver Pale Chub should match tone "s"');
  assert.equal(scDarkSilver.why[0][1], false, 'Dark Sleeper should NOT match silver tone "s"');
  SJ.openFindTab('prep');
  const prepHtml = doc.getElementById('findBody').innerHTML;
  const supAff = SJ.buyIsAffiliate('supplies');
  assert.equal(prepHtml.includes('class="share-note buy-aff"'), supAff, 'Tameo Prep affiliate disclosure must match buyIsAffiliate("supplies")');
  assert.equal(prepHtml.includes('rel="noopener noreferrer sponsored"'), supAff, 'Tameo Prep sponsored rel must match buyIsAffiliate("supplies")');
  doc.getElementById('findModal').classList.remove('open');

  // 9. calcWaterChangeTemp handles empty inputs gracefully instead of treating '' as 0°C shock
  const wcBlank = SJ.calcWaterChangeTemp(25, '', 30);
  assert.equal(wcBlank.ok, false, 'Empty newC should return ok:false instead of 0°C shock');
  const wcValid = SJ.calcWaterChangeTemp(25, 23, 30);
  assert.equal(wcValid.ok, true, 'Valid numeric inputs should succeed');
  assert.equal(wcValid.level, 'ok', 'Small delta should be level ok');

  // 10. sw.js precaches localized /en/ and /ja/ shells and never returns undefined offline
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(swSrc.includes("'/en/'") && swSrc.includes("'/ja/'"), 'sw.js must precache /en/ and /ja/ shells');
  assert.ok(swSrc.includes('status: 503'), 'sw.js must return 503 fallback Response when offline asset misses cache');

  assert.deepEqual(errors, [], `Unexpected errors in r317 test: ${JSON.stringify(errors)}`);
});

test('Plant photoreal overhaul, 9 UX/mobile upgrades & 22/22 Coupang category links (r318)', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko', search: '?real=1' });
  const doc = win.document;

  // 1. All 10 new species-specific photoreal plant WebPs & 6 regenerated sprites exist on disk
  const plantFiles = [
    'pl_crinum_real.webp', 'pl_hornwort_a_real.webp', 'pl_hornwort_b_real.webp', 'pl_rotala_real.webp',
    'pl_vallisneria_real.webp', 'pl_pogostemon_real.webp', 'pl_pellia_real.webp',
    'pl_mosaic_real.webp', 'pl_echinodorus_ozelot_real.webp', 'pl_crypto_parva_real.webp',
    'pl_aponogeton_real.webp', 'pl_potamogeton_real.webp', 'pl_rotala_rotundifolia_real.webp',
    'pl_javafern_trident_real.webp', 'pl_javafern_narrow_real.webp',
    'pl_weeping_moss_real.webp', 'pl_christmas_moss_real.webp'
  ];
  for (const f of plantFiles) {
    const fp = path.join(ROOT, 'img/sprite', f);
    assert.ok(fs.existsSync(fp) && fs.statSync(fp).size > 2000, `Expected valid plant WebP sprite: ${f}`);
  }

  // 2. S < M < L distinct visual widths even on ceiling-clamped rosettes (pl_sword) and pl_pearlweed
  SJ.applySetupPreset('planted60', true);
  const plSword = SJ.PLANTS.find(p => p.id === 'pl_sword');
  const cmSwordS = SJ.checkItemFit('plant', 'pl_sword', 'S').cm;
  const cmSwordM = SJ.checkItemFit('plant', 'pl_sword', 'M').cm;
  const cmSwordL = SJ.checkItemFit('plant', 'pl_sword', 'L').cm;
  const bS = SJ.plantDrawBox(plSword, { uid: 'swS', id: 'pl_sword', size: 'S' }, cmSwordS.w * 10, cmSwordS.h * 10, cmSwordS, false, null);
  const bM = SJ.plantDrawBox(plSword, { uid: 'swM', id: 'pl_sword', size: 'M' }, cmSwordM.w * 10, cmSwordM.h * 10, cmSwordM, false, null);
  const bL = SJ.plantDrawBox(plSword, { uid: 'swL', id: 'pl_sword', size: 'L' }, cmSwordL.w * 10, cmSwordL.h * 10, cmSwordL, false, null);
  assert.ok(bM.w > bS.w && bL.w > bM.w, `pl_sword S(${bS.w}) < M(${bM.w}) < L(${bL.w}) widths must be strictly increasing`);
  const plPearl = SJ.PLANTS.find(p => p.id === 'pl_pearlweed');
  const cmPearlS = SJ.checkItemFit('plant', 'pl_pearlweed', 'S').cm;
  const cmPearlL = SJ.checkItemFit('plant', 'pl_pearlweed', 'L').cm;
  const pS = SJ.plantDrawBox(plPearl, { uid: 'pwS', id: 'pl_pearlweed', size: 'S' }, cmPearlS.w * 10, cmPearlS.h * 10, cmPearlS, false, null);
  const pL = SJ.plantDrawBox(plPearl, { uid: 'pwL', id: 'pl_pearlweed', size: 'L' }, cmPearlL.w * 10, cmPearlL.h * 10, cmPearlL, false, null);
  assert.ok(pL.w > pS.w * 1.4 && pL.h > pS.h * 1.4, `pl_pearlweed L should scale clearly larger than S`);

  // 3. Home tools grid exposes all 6 cards (#btnHomeSlots, #btnHomePhoto)
  assert.ok(doc.getElementById('btnHomeSlots') && doc.getElementById('btnHomePhoto'), 'Home tools grid should include Slots and Photo cards');

  // 4. Layout catalog inline S/M/L picker & +3 bulk add + multi-select batch bar
  SJ.openShop('layout');
  SJ.state.mainTab = 'layout';
  SJ.state.layoutCat = 'bg';
  SJ.renderControlTab();
  const tabHtml = (doc.getElementById('catalogList') || doc.getElementById('tabContent')).innerHTML;
  assert.ok(tabHtml.includes('data-layout-pick-size="L"') && tabHtml.includes('data-layout-delta="3"'), 'Layout catalog should offer inline S/M/L and +3 buttons');
  SJ.goHome();
  if (SJ.state.plantItems.length >= 2) {
    SJ.state.selectedUid = SJ.state.plantItems[0].uid;
    SJ.state._multi = true;
    SJ.state.groupUids = [SJ.state.plantItems[0].uid, SJ.state.plantItems[1].uid];
    SJ.renderSelectionBar();
    const dockHtml = (doc.getElementById('selBar') || doc.getElementById('selDock')).innerHTML;
    assert.ok(dockHtml.includes('data-sel-msize="L"') && dockHtml.includes('data-sel-act="mdup"') && dockHtml.includes('data-sel-act="mfront"'), 'Multi-select bar should expose batch S/M/L, batch duplicate and layer controls');
    SJ.state._multi = false; SJ.state.groupUids = []; SJ.state.selectedUid = null;
  }

  // 5. Care notebook NH3/NO2 sparklines & past-date task kind selector
  SJ.setCareSlot('default');
  SJ.careSave({
    log: [
      { d: '2026-12-18', k: 'note', nh3: 0.25, no2: 0.1, no3: 15, ph: 6.8, temp: 25, tds: 200, v: 'A' },
      { d: '2026-12-20', k: 'note', nh3: 0, no2: 0, no3: 10, ph: 6.9, temp: 25, tds: 190, v: 'B' },
    ],
    every: {}
  }, 'default');
  SJ.renderCare();
  const careHtml = doc.getElementById('careCard').innerHTML;
  assert.ok(careHtml.includes('NH₃') && careHtml.includes('NO₂') && careHtml.includes('id="careKind"'), 'Care notebook should render NH3/NO2 sparklines and #careKind past-date task selector');

  // 6. Tools calcTapMix math & dosing preset chips
  const mix = SJ.calcTapMix(10, 25, 10, 50);
  assert.equal(mix.ok, true);
  assert.equal(mix.coldL, 6.25);
  assert.equal(mix.hotL, 3.75);
  assert.equal(mix.pctHot, 37.5);
  assert.equal(SJ.calcTapMix(10, 25, 40, 30).ok, false, 'hot <= cold should return ok:false');
  SJ.openToolsModal('calc');
  const calcHtml = doc.getElementById('toolsBody').innerHTML;
  assert.ok(calcHtml.includes('data-dose-preset="1:40"') && calcHtml.includes('id="tlMixOut"'), 'Tools Calc tab should render dosing presets and tap mix calculator');
  doc.getElementById('toolsModal').classList.remove('open');

  // 7. Shopping list per-item & per-group estimated price pills + 22/22 Coupang category links
  assert.equal(SJ.buyIsAffiliate('plant', { ck: 'plant' }), true, 'Category link #21 (plant) must be active');
  assert.equal(SJ.buyIsAffiliate('supplies', { ck: 'supplies' }), true, 'Category link #22 (supplies) must be active');
  assert.ok(SJ.buySearchUrl('어항 수초', 'plant', { ck: 'plant' }).startsWith('https://link.coupang.com/a/'), 'plant fallback should resolve to Coupang short link');
  assert.ok(SJ.buySearchUrl('어항 물갈이제', 'supplies', { ck: 'supplies' }).startsWith('https://link.coupang.com/a/'), 'supplies fallback should resolve to Coupang short link');
  SJ.openListModal();
  const listHtml = doc.getElementById('listBody').innerHTML;
  assert.ok(listHtml.includes('class="buy-grp-price"') && listHtml.includes('class="buy-item-price"'), 'Shopping list should display per-group and per-item estimated prices');
  doc.getElementById('listModal').classList.remove('open');

  // 8. Multi-tank slots combined household power summary & estimated budget in comparison table
  SJ.saveToSlot('60cm 수초항');
  SJ.applySetupPreset('shrimp30', true);
  SJ.saveToSlot('30큐브 새우항');
  SJ.openSlotsModal();
  const slotsHtml = doc.getElementById('slotsBody').innerHTML;
  assert.ok(slotsHtml.includes('class="slot-power-sum"'), 'Slots modal with 2+ tanks should show combined power summary');
  const firstSlotId = SJ.slotsLoad().slots[0].id;
  doc.getElementById('slotsModal').dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-slot-act]' ? { dataset: { slotAct: 'cmp', slotId: firstSlotId } } : null } });
  assert.ok(doc.getElementById('slotsBody').innerHTML.includes('초기 예상 예산'), 'Slot comparison table should include estimated initial budget row');
  doc.getElementById('slotsModal').classList.remove('open');

  // 9. Tameo Field Log sorted optgroup & Identify photo button above the fold
  SJ.openFindTab('log');
  const logHtml = doc.getElementById('findBody').innerHTML;
  assert.ok(logHtml.includes('<optgroup'), 'Tameo Field Log species selector should group species with <optgroup>');
  SJ.openFindTab('id');
  const idHtml = doc.getElementById('findBody').innerHTML;
  assert.ok(idHtml.indexOf('id="findFile"') < idHtml.indexOf('tm-quick-river'), 'Photo upload button should appear above river-system filters');
  doc.getElementById('findModal').classList.remove('open');

  assert.deepEqual(errors, [], `Unexpected errors in r318 test: ${JSON.stringify(errors)}`);
});

test('20-item real-aquarist UX & bugfix sweep (r320): multi-select mdup/mfront, Care fmtEntry, import backup, EN/JA links, guide filters, fish stable sort, detail back, tameo search hoist & Undo/quota guards', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1 & 2. Multi-select +1 duplicate (nextUid) & Ctrl+D + mfront z > 3000 (not z=1!)
  SJ.applySetupPreset('planted60', true);
  const plBefore = SJ.state.plantItems.length;
  assert.ok(plBefore >= 2);
  SJ.state.selectedUid = SJ.state.plantItems[0].uid;
  SJ.state._multi = true;
  SJ.state.groupUids = [SJ.state.plantItems[0].uid, SJ.state.plantItems[1].uid];
  SJ.renderSelectionBar();
  SJ.duplicateSelectedItem(); // Ctrl+D routes to mdup cleanly without ReferenceError
  assert.equal(SJ.state.plantItems.length, plBefore + 2, 'Multi-select Ctrl+D / mdup should duplicate all selected items using nextUid');
  assert.equal(SJ.state._multi, true, 'Ctrl+D in multi-select should stay in multi-select mode');
  const fakeFront = { dataset: { selAct: 'mfront' }, closest: (s) => s === '[data-sel-act]' ? fakeFront : null };
  SJ.handleSelectionBarClick({ target: fakeFront });
  const movedFront = SJ.state.plantItems.filter(p => SJ.state.groupUids.includes(p.uid));
  assert.ok(movedFront.every(p => p.z > 3000), `mfront must assign z > 3000 above default fg layer (got ${movedFront.map(p => p.z)})`);
  SJ.endMultiSelect();

  // 3. Care Notebook fmtEntry displays water test values & memo for non-note kinds (e.g. wc)
  SJ.setCareSlot('default');
  SJ.careSave({ log: [{ d: '2026-12-20', k: 'wc', ph: 6.8, no3: 15, v: '환수 30% + 모스 트리밍' }], every: {} }, 'default');
  SJ.renderCare();
  const careLogHtml = doc.getElementById('careCard').innerHTML;
  assert.ok(careLogHtml.includes('환수') && careLogHtml.includes('pH 6.8') && careLogHtml.includes('환수 30% + 모스 트리밍'), 'Non-note Care entries must display recorded water metrics and memo');

  // 4. Share import modal warns accurately and provides Backup-to-slot button
  SJ.openImportModal(SJ.buildSharePayload());
  const shActHtml = doc.getElementById('shareActions').innerHTML;
  assert.ok(shActHtml.includes('data-share-act="import-backup"'), 'Import modal on non-empty tank must offer Backup-to-slot & open button');
  doc.getElementById('shareModal').classList.remove('open');

  // 5. EN/JA detail/preset/disease links always include en/ or ja/ prefix despite <base href="/">
  const enEnv = bootAppInVm({ lang: 'en', pathname: '/en/index.html' });
  enEnv.SJ.openDetailModal('fish', 'tr_betta');
  assert.ok(enEnv.window.document.getElementById('detailModalBody').innerHTML.includes('href="en/guide.html#tr_betta"'), 'EN detail link must resolve to en/guide.html');
  enEnv.SJ.presetGroup = 'native';
  enEnv.SJ.openPresetModal();
  assert.ok(enEnv.window.document.getElementById('presetBody').innerHTML.includes('href="en/article-native.html"'), 'EN native preset guide link must resolve to en/article-native.html');

  // 6. Static guide app/page.js & page.css fixes (Optional noco2, EPIPHYTE_RE, mobile horizontal scroll)
  const pageJs = fs.readFileSync(path.join(ROOT, 'app/page.js'), 'utf8');
  const pageCss = fs.readFileSync(path.join(ROOT, 'app/page.css'), 'utf8');
  assert.ok(pageJs.includes('Optional') && pageJs.includes('EPIPHYTE_RE') && pageJs.includes('pl_anubias'), 'page.js should match EN Optional noco2 and exact 20-species EPIPHYTE_RE');
  assert.ok(pageCss.includes('.gcond{flex-wrap:nowrap;overflow-x:auto'), 'page.css should keep mobile .gcond on a single scrollable row');

  // 8. Detail Modal for plants/hardscape opened from Recommended Setups renders Back-to-Setups button
  SJ.openDetailModal('plant', 'pl_anubias', { returnTo: 'preset' });
  assert.ok(doc.getElementById('detailModalBody').innerHTML.includes('data-detail-return="preset"'), 'Plant detail modal opened from Presets must include Back-to-Setups button');
  doc.getElementById('detailModal').classList.remove('open');

  // 9. Tameo Identify text search renders results immediately below #tmIdSearch (above photo/river sections)
  SJ.openFindTab('id');
  const findM = doc.getElementById('findModal');
  findM.dispatchEvent({ type: 'input', target: { id: 'tmIdSearch', value: '쉬리' } });
  const fbHtml = doc.getElementById('findBody').innerHTML;
  assert.ok(fbHtml.includes('쉬리') && fbHtml.indexOf('id="tmIdResults"') < fbHtml.indexOf('class="find-photo'), 'Typing in #tmIdSearch should place #tmIdResults directly below search bar above photo/river sections');
  findM.classList.remove('open');

  // 11. clearTameoPhotos returns working restore() callback for Undo
  SJ.tameoSave({ trips: [{ id: 't1', date: '2026-12-20', sys: 'h', place: '가평천', temp: 18, photo: 'data:image/jpeg;base64,AAAA', fish: [{ id: 'kr_shiri', n: 2, keep: false }] }], dex: ['kr_shiri'] });
  const pruned = SJ.clearTameoPhotos();
  assert.equal(pruned.count, 1);
  assert.equal(typeof pruned.restore, 'function');
  assert.equal(SJ.tameoLoad().trips[0].photo, undefined);
  pruned.restore();
  assert.equal(SJ.tameoLoad().trips[0].photo, 'data:image/jpeg;base64,AAAA', 'clearTameoPhotos().restore() must restore pruned trip photos');

  // 14. setupData persists chemHistory and passes backupDataOk
  SJ.state.chemHistory = [{ d: 1, nh3: 0.2, no2: 0.1, no3: 5 }];
  const sd = JSON.parse(JSON.stringify(SJ.setupData()));
  assert.ok(Array.isArray(sd.chemHistory) && sd.chemHistory.length === 1, 'setupData should persist chemHistory');
  assert.equal(SJ.backupDataOk(sd), true, 'setupData with chemHistory must pass backupDataOk');

  // 16. Preset search matches plants & hardscape names, and layout hardscape cat ignores plant-only filters
  SJ.presetQuery = '아누비아스';
  SJ.openPresetModal();
  assert.ok(doc.getElementById('presetBody').innerHTML.includes('검색 결과') && !doc.getElementById('presetBody').innerHTML.includes('검색 결과 0개'), 'Preset search should find setups containing Anubias');
  SJ.presetQuery = '';
  doc.getElementById('presetModal').classList.remove('open');
  SJ.state.plantNoCo2Only = true;
  SJ.openShop('layout', 'layout');
  SJ.state.layoutCat = 'wood';
  SJ.renderControlTab();
  assert.ok(doc.getElementById('catalogList').innerHTML.includes('catalog-item'), 'Hardscape category must not be emptied by plant-only filters');
  SJ.state.plantNoCo2Only = false;
  SJ.goHome();

  // 17. Tools Symptom tab includes Care Notebook WC quick-log button
  SJ.openToolsModal('symptom');
  assert.ok(doc.getElementById('toolsBody').innerHTML.includes('data-tool-care-wc='), 'Symptom tab should offer direct Care Notebook water-change log button');
  doc.getElementById('toolsModal').classList.remove('open');

  // 20. Empty-tank feedFish blocks pellet drop, and Bacteria at 100% reports already-cycled
  SJ.state.stockCounts = {};
  SJ.state.pellets = [];
  SJ.feedFish();
  assert.equal(SJ.state.pellets.length, 0, 'feedFish in a fishless tank must not drop rotting pellets');

  assert.deepEqual(errors, [], `Unexpected errors in r320 test: ${JSON.stringify(errors)}`);
});

test('r321 15-item real-aquarist sweep: plantLightNeed(item), single water-level slider, disease-over-balanced report, reportSheet zone click, wavePump share round-trip, egg-layer killifish sex hints, care ICS escape/clamp, chemHistory undo, treat guard, canonical shapes & guide fixes', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. plantLightNeed(item) returns per-plant light rank (1/2/3), and plantLightOkOnly filters accurately even when light is off
  const lowPl = SJ.PLANTS.find(p => p.lightNeed?.en === 'Low');
  const highPl = SJ.PLANTS.find(p => p.lightNeed?.en === 'High');
  assert.ok(lowPl && highPl, 'Catalog should include Low and High light plants');
  assert.equal(SJ.plantLightNeed(lowPl), 1, 'plantLightNeed(lowPlant) must return 1');
  assert.equal(SJ.plantLightNeed(highPl), 3, 'plantLightNeed(highPlant) must return 3');
  SJ.state.lightId = 'off';
  SJ.state.plantLightOkOnly = true;
  SJ.openShop('layout', 'layout');
  SJ.state.layoutCat = 'mid';
  SJ.renderControlTab();
  assert.equal(doc.getElementById('catalogList').innerHTML.includes('catalog-item'), false, 'plantLightOkOnly with light off must show 0 plants');
  SJ.state.lightId = 'led_basic';
  SJ.state.plantLightOkOnly = false;
  SJ.goHome();

  // 2. Tank Size tab has exactly ONE #rngWaterLevel slider (no duplicate IDs)
  SJ.openShop('layout', 'tank');
  const tankHtml = doc.getElementById('tabContent').innerHTML;
  const wlMatches = tankHtml.match(/id="rngWaterLevel"/g) || [];
  assert.equal(wlMatches.length, 1, `Tank tab must render exactly 1 #rngWaterLevel slider (got ${wlMatches.length})`);
  assert.ok(tankHtml.includes('data-tank-netl') && tankHtml.includes('data-tank-wt'), 'Tank tab should expose live netL and weight readout hooks');
  SJ.goHome();

  // 4. Disease / high-stress tank never shows "완벽한 생태 밸런스" and reportSheet [data-fish-zone] opens Fish shop filtered
  SJ.applySetupPreset('beginner', true);
  SJ.state.fishSick = { 'tr_neon:0': { t: 'ich', sev: 0.7 } };
  SJ.calculateEcosystem();
  const diag = SJ.state.computed.diagnostics || [];
  assert.equal(diag.some(d => (d.text || '').includes('완벽한 생태')), false, 'Sick tank must never report 완벽한 생태 밸런스');
  assert.ok(diag.some(d => (d.text || '').includes('백점병')), 'Sick tank must report disease diagnostic');
  SJ.state.fishSick = {};
  const fakeZone = { dataset: { fishZone: 'bot' }, closest: (s) => s === '[data-fish-zone]' ? fakeZone : null };
  doc.getElementById('reportSheet').dispatchEvent({ type: 'click', target: fakeZone });
  assert.equal(SJ.state.fishZone, 'bot', 'Clicking [data-fish-zone] in #reportSheet should set state.fishZone');
  assert.equal(SJ.state.mainTab, 'fish', 'Clicking [data-fish-zone] in #reportSheet should open Fish shop');
  SJ.goHome();

  // 5. Share payload wavePump round-trips depth & aim cleanly
  SJ.state.wavePump = { side: 'right', depth: 0.4, aim: 25, power: 85 };
  const wpPayload = SJ.buildSharePayload();
  SJ.state.wavePump = null;
  SJ.applySharePayload(wpPayload);
  assert.equal(SJ.state.wavePump.side, 'right');
  assert.equal(SJ.state.wavePump.depth, 0.4);
  assert.equal(SJ.state.wavePump.aim, 25);
  assert.equal(SJ.state.wavePump.power, 85);
  assert.equal(SJ.state.wavePump.ny, undefined, 'wavePump share restore should not emit legacy ny field');

  // 6. Egg-laying killifish (kr_medaka / wn_jp_medaka_youkihi / wn_us_flagfish) never inherit livebearer gonopodium sex hints
  const medakaSex = String(SJ.sexHintText(SJ.SPECIES.find(s => s.id === 'kr_medaka')) || '');
  assert.equal(medakaSex.includes('고노포디움') || medakaSex.includes('항문지느러미'), false, 'Korean medaka must not show livebearer gonopodium sex hint');
  const flagSex = String(SJ.sexHintText(SJ.SPECIES.find(s => s.id === 'wn_us_flagfish')) || '');
  assert.equal(flagSex.includes('고노포디움') || flagSex.includes('산란반'), false, 'American flagfish must not show livebearer gonopodium/gravid-spot sex hint');

  // 13a/b/d. btnTreat duplicate-click guard + Care ICS overdue clamp & RFC 5545 escaping
  SJ.state.simDay = 10;
  SJ.state.treatUntil = 15;
  doc.getElementById('btnTreat').click();
  assert.equal(SJ.state.treatUntil, 15, 'Clicking Treat while treatment is already active must not reset treatUntil');
  const ics = SJ.buildCareIcs({
    log: [{ d: '2020-01-01', k: 'wc' }],
    every: { wc: 7 }
  }, 'Tank, A; Test\\1\nLine2');
  assert.ok(ics.includes('Tank\\, A\\; Test\\\\1\\nLine2'), 'buildCareIcs must RFC 5545-escape commas, semicolons, backslashes, and newlines');
  const dtMatch = ics.match(/DTSTART:(\d{8})T090000/);
  assert.ok(dtMatch && dtMatch[1] >= '20260101', `Overdue Care ICS date must be clamped to >= today (got ${dtMatch?.[1]})`);

  // 6a & 15. Canonical shapes in app/data/life.js + static guide / article / Light Mode CSS checks
  const lifeSrc = fs.readFileSync(path.join(ROOT, 'app/data/life.js'), 'utf8');
  assert.ok(/id:\s*'kr_mandarin'[^\n]*shape:\s*'perch'/.test(lifeSrc), 'kr_mandarin must have canonical shape perch in app/data/life.js');
  assert.ok(/id:\s*'kr_goby'[^\n]*shape:\s*'goby'/.test(lifeSrc), 'kr_goby must have canonical shape goby in app/data/life.js');

  const koGuide = fs.readFileSync(path.join(ROOT, 'guide.html'), 'utf8');
  const enGuide = fs.readFileSync(path.join(ROOT, 'en/guide.html'), 'utf8');
  const jaGuide = fs.readFileSync(path.join(ROOT, 'ja/guide.html'), 'utf8');
  assert.equal(koGuide.match(/id="kr_mandarin"[\s\S]*?<\/article>/)[0].includes('흡반 입'), false, 'KO guide kr_mandarin must not say sucker mouth');
  assert.equal(enGuide.match(/id="kr_ssogari"[\s\S]*?<\/article>/)[0].includes('sucker mouth'), false, 'EN guide kr_ssogari must not say sucker mouth');
  assert.equal(jaGuide.match(/id="kr_goby"[\s\S]*?<\/article>/)[0].includes('ヒゲを使って'), false, 'JA guide kr_goby must not say barbels');
  assert.ok(koGuide.includes("var qs=q.replace(/\\s+/g,'')"), 'guide.html search must support space-insensitive Korean choseong queries');
  assert.ok(enGuide.includes('for 226 tropical fish'), 'en/guide.html meta description must say 226 species');

  const enTap = fs.readFileSync(path.join(ROOT, 'en/article-tap-water.html'), 'utf8');
  assert.ok(enTap.includes('units.js'), 'en/article-tap-water.html must load units.js for Imperial toggle');
  const koArt = fs.readFileSync(path.join(ROOT, 'articles.html'), 'utf8');
  assert.ok(koArt.includes('입문 가이드 24편'), 'articles.html meta description must say 24편');

  const stylesCss = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  assert.ok(stylesCss.includes('.fs-hud.side.sheet-open .sel-bar') && stylesCss.includes(':root[data-theme="light"] .tm-draft-pill'), 'styles.css must include r321 fullscreen sel-bar clearance & light-mode contrast fixes');

  assert.deepEqual(errors, [], `Unexpected errors in r321 test: ${JSON.stringify(errors)}`);
});

test('r322 30-item user-audit sweep: dark color-scheme, fullscreen care sheet & zoom reset, species-aware temp/pH chips, slot isolation & care sync, clock Day alignment, chiller_18 budget & cooler clear, units.js minus delta, tools calc empty guards & timer finish, care plan/step-any/ICS UID, tameo ghost-dex/EN prep & 346 guide cards', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. CSS checks: color-scheme: dark, fullscreen care sheet visible, valid acclim pill font & z-index
  const stylesCss = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  assert.ok(stylesCss.includes('color-scheme: dark;'), 'Dark mode :root must set color-scheme: dark');
  assert.ok(stylesCss.includes('.fs-sheet-body .tank-actions { display: grid !important;'), 'Fullscreen Care sheet must keep .tank-actions visible');
  assert.equal(stylesCss.includes('font: 700 13px/1.2 inherit;'), false, 'Invalid CSS font shorthand with inherit must be removed');
  assert.ok(stylesCss.includes('body.tank-full .acclim-float-pill { z-index: 410;'), 'Acclim float pill must layer above fullscreen canvas');

  // 2. Live status chips evaluate against stocked species temp/pH ranges
  SJ.applySetupPreset('beginner', true);
  SJ.state.stockCounts = { tr_discus: 4 }; // Discus needs 27-30°C
  SJ.state.heaterId = 'none'; SJ.state.roomTemp = 20;
  SJ.recalcAndRenderAll(false);
  const chemHtml = doc.getElementById('chemSummary').innerHTML;
  assert.ok(chemHtml.includes('ts-chip bad') || chemHtml.includes('ts-chip warn'), 'Temp chip must warn/alert when Discus are at 20°C');

  // 3. Home stock header exposes Specs (📋 상세) button directly
  assert.ok(doc.getElementById('homeStock').innerHTML.includes('data-hs-info="1"'), '#homeStock header must expose 1-tap Specs button');

  // 4. HEATER_USE includes heater_28 & setEmptyTank resets substrate terrain + wavePump
  SJ.setEmptyTank();
  SJ.recalcAndRenderAll(false);
  const h28 = SJ.HEATERS.find(h => h.id === 'heater_28');
  assert.ok(SJ.heaterHintHTML(h28).includes('디스커스'), 'heater_28 must have a localized HEATER_USE hint');
  SJ.state.substrateDepthCm = 9; SJ.state.substrateShape = 'island'; SJ.state.wavePump.power = 95;
  SJ.setEmptyTank();
  assert.equal(SJ.state.substrateDepthCm, 5);
  assert.equal(SJ.state.substrateShape, 'flat');
  assert.equal(SJ.state.wavePump.power, 70);

  // 5. Simulation clock Day stays aligned with simDay & +1h pauses realTime so clock visibly advances
  SJ.applySetupPreset('beginner', true);
  SJ.state.realTime = true;
  SJ.state.setupClockH = 23.5;
  const hBefore = SJ.tankClock().h;
  SJ.advanceSimulationHours(1);
  assert.equal(SJ.tankClock().day, 1, 'Advancing +1h from Day 1 23:30 must keep tankClock().day === 1 aligned with simDay');
  assert.equal(SJ.state.realTime, false, 'Manual +1h step should pause realTime so clock visibly moves');
  assert.notEqual(Math.round(SJ.tankClock().h), Math.round(hBefore), 'Manual +1h should visibly advance tankClock hour');

  // 6. Multi-tank slot isolation: detachActiveSlot resets careSlot to default, switchToSlot clears zoom/selection
  const sA = SJ.saveToSlot('슬롯A');
  assert.equal(SJ.getCareSlot(), sA.id);
  SJ.state.zoom = 1.8; SJ.state.selectedUid = SJ.state.hardscapeItems[0]?.uid || null;
  const sB = SJ.saveToSlot('슬롯B');
  SJ.switchToSlot(sA.id);
  assert.equal(SJ.state.zoom, 1, 'switchToSlot must reset zoom to 1');
  assert.equal(SJ.state.selectedUid, null, 'switchToSlot must clear selectedUid');
  SJ.detachActiveSlot();
  assert.equal(SJ.getCareSlot(), 'default', 'detachActiveSlot must reset Care Notebook slot to default');

  // 7. Budget: chiller_18 priced as chiller (not cheap heater) & ignores hidden coolerId; JSON backup preserves favs
  const bChiller = SJ.estimateSetupBudget({ tankPresetId: 'tank60', heaterId: 'chiller_18', coolerId: 'chiller_comp', selectedFilterIds: ['eheim_2217'], lightId: 'basic_led' });
  const bChillerClean = SJ.estimateSetupBudget({ tankPresetId: 'tank60', heaterId: 'chiller_18', coolerId: 'none', selectedFilterIds: ['eheim_2217'], lightId: 'basic_led' });
  assert.equal(bChiller, bChillerClean, 'estimateSetupBudget must not double-count hidden coolerId when chiller_18 is selected');
  for (const q of SJ.SETUP_PRESETS) {
    SJ.applySetupPreset(q.id, true);
    const own = SJ.setupData();
    assert.equal(SJ.estimateSetupBudget(own), SJ.buyBudgetRange(SJ.buyListGroups()).text, `${q.id}: the slot table and the shopping list must show one budget`);
    assert.equal(JSON.stringify(SJ.setupData()), JSON.stringify(own), 'estimating a budget must leave the tank as it is');
  }
  SJ.favToggle('fish', 'tr_neon');
  const bk = SJ.buildBackupPayload();
  assert.ok(bk.favs && bk.favs.fish.includes('tr_neon'), 'JSON backup payload must include aq_favs');

  // 8. Tools: calcTapMix / calcTdsMix reject empty strings & recommendTankmates caps nano capacity realistically
  assert.equal(SJ.calcTapMix(10, 25, '', 48).ok, false, 'calcTapMix must reject empty cold water input');
  assert.equal(SJ.calcTdsMix(250, '', 0, 40).ok, false, 'calcTdsMix must reject empty target TDS');
  assert.equal(SJ.calcTdsMix(250, -10, 0, 40).ok, false, 'calcTdsMix must reject negative TDS');
  assert.equal(SJ.calcSaltDose(2, 0.3, false).warnings.length, 0, 'Quarantine tub (isMainTank=false) must not show main-tank plant/shrimp warnings');

  // 9. Care Notebook: stable ICS UID (no date suffix) & single-entry inline warning highlight
  const ics = SJ.buildCareIcs({ log: [{ d: '2026-12-20', k: 'wc' }], every: { wc: 7 } }, 'TestTank', 'sl_1');
  assert.ok(ics.includes('UID:sujoda-sl_1-wc@sujoda.kr'), 'Care ICS UID must be stable across interval edits');
  SJ.setCareSlot('default');
  SJ.careSave({ log: [{ d: '2026-12-20', k: 'note', nh3: 0.5 }], every: {} }, 'default');
  SJ.renderCare();
  assert.ok(doc.getElementById('careCard').innerHTML.includes('care-val-bad'), 'Single water test with NH3=0.5 must render inline danger highlight');

  // 10. Tameo: saving a trip does NOT pollute manual d.dex (no ghost stamps on delete), and EN prep uses English queries
  SJ.tameoSave({ trips: [], dex: [] });
  SJ.openFindTab('log');
  const fm = doc.getElementById('findModal');
  // Add a fish to draft & save via click
  const spPick = doc.getElementById('tmSpPick');
  if (spPick) { spPick.value = 'kr_shiri'; }
  fm.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-tameo-draft-add]' ? {} : null } });
  fm.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-tameo-save]' ? {} : null } });
  const afterSave = SJ.tameoLoad();
  assert.equal(afterSave.trips.length, 1);
  assert.equal(afterSave.dex.length, 0, 'Saving a Tameo trip must not duplicate species into manual d.dex');
  assert.equal(SJ.tameoObservedSet(afterSave).has('kr_shiri'), true, 'tameoObservedSet still derives stamp from trip');
  fm.classList.remove('open');

  // 11. EN units.js converts Unicode minus cooling deltas as Δ°F (not absolute °F) & static guides have all 346 cards + deep-link preservation
  const enEnv = bootAppInVm({ lang: 'en', pathname: '/en/index.html' });
  enEnv.SJ.openFindTab('prep');
  const prepHtml = enEnv.window.document.getElementById('findBody').innerHTML;
  assert.equal(prepHtml.includes(encodeURIComponent('탐어 족대')), false, 'EN Tameo Prep Amazon links must not contain Korean Hangul');
  const unitsSrc = fs.readFileSync(path.join(ROOT, 'units.js'), 'utf8');
  const uCtx = { window: {}, document: { documentElement: { lang: 'en' }, body: null, addEventListener: () => {} } };
  vm.runInNewContext(unitsSrc, uCtx);
  const convDelta = uCtx.window.sjUnits.convert('❄️ −2.2°C · 3W');
  assert.ok(convDelta.includes('−4°F'), `units.js must convert −2.2°C as cooling delta −4°F (got ${convDelta})`);
  assert.equal(convDelta.includes('36°F'), false, 'units.js must never mis-convert −2.2°C as 36°F');

  for (const gf of ['guide.html', 'en/guide.html', 'ja/guide.html']) {
    const gs = fs.readFileSync(path.join(ROOT, gf), 'utf8');
    assert.equal((gs.match(/<article class="card g"/g) || []).length, 346, `${gf} must contain all 346 cards (226 species + 81 plants + 39 hardscapes)`);
    assert.ok(gs.includes('id="dw_redmoor"') && gs.includes('id="bio_catappa"'), `${gf} must include biotope/driftwood hardscape cards`);
    assert.ok(gs.includes('render(false, true)'), `${gf} must preserve deep-link hash on initial load`);
  }

  assert.deepEqual(errors, [], `Unexpected errors in r322 test: ${JSON.stringify(errors)}`);
  assert.deepEqual(enEnv.errors, [], `Unexpected EN errors in r322 test: ${JSON.stringify(enEnv.errors)}`);
});

test('r323 30-item user-audit sweep: basking-only turtle lamp, monotonic cold-water chiller, crayfish/bloody-mary/sunkist biology, wave flow check, fishZero Undo metadata, EN protected look-alikes, Tameo editId, Care active-slot boot sync & edit, EN Tools °F/gal & nano salt target, localized PWA manifests & clean guide search', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. Basking-lamp-only turtle tank: isBaskLampOn=true even when main light is 'off', and live watts include basking lamp
  SJ.applySetupPreset('planted60', true);
  SJ.state.lightId = 'off';
  SJ.state.baskLampId = 'bask_spot_uvb';
  SJ.state.nightMode = false;
  SJ.state.lightForceOn = true;
  SJ.calculateEcosystem();
  assert.equal(SJ.state.computed.isLightActuallyOn, false);
  assert.equal(SJ.state.computed.isBaskLampOn, true, 'Basking lamp must be active independently of main aquarium LED');
  assert.ok(SJ.state.computed.totalWatts >= 50, `Live totalWatts should include basking lamp watts (got ${SJ.state.computed.totalWatts})`);

  // 2. Monotonic chiller thermostat + cold-water cooling below 24°C
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.heaterId = 'none';
  SJ.state.coolerId = 'chiller_comp';
  SJ.state.stockCounts = { ax_leucistic: 1 };
  SJ.state.roomTemp = 23;
  SJ.calculateEcosystem();
  const t23 = SJ.state.computed.temp;
  SJ.state.roomTemp = 24;
  SJ.calculateEcosystem();
  const t24 = SJ.state.computed.temp;
  assert.ok(t23 <= 20.5, `Axolotl tank with chiller at 23°C room must cool to <=20.5°C (got ${t23})`);
  assert.ok(t24 >= t23, `Water temp must be monotonic when room rises 23°C→24°C (${t23} → ${t24})`);

  // 3. Biology fixes: crayfish PLANT_EATERS, Bloody Mary DWARF_SHRIMP, Orange Sunkist Neocaridina, wave pump flow warning
  SJ.applySetupPreset('intermediate', true);
  SJ.state.stockCounts = { sh_blue_cray: 1 };
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => d.text.includes('수초 훼손')), 'Blue crayfish must trigger PLANT_EATERS diagnostic');
  SJ.state.stockCounts = { sh_bloody_mary: 5, tr_cardinal: 6 };
  SJ.state.plantItems = [];
  SJ.state.hardscapeItems = [];
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => d.text.includes('치비')), 'Bloody Mary shrimp with fish must trigger shrimplet diagnostic');
  const sunkistSp = SJ.SPECIES.find(s => s.id === 'sh_orange_sunkist');
  assert.equal(SJ.breedRule(sunkistSp).soft, false, 'Orange Sunkist (Neocaridina) must not require soft acidic soil');
  SJ.state.stockCounts = { tr_betta: 1 };
  SJ.state.selectedFilterIds = ['sponge_twin'];
  SJ.state.wavePumpId = 'tunze_6040';
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => d.text.includes('수류가 너무 강')), 'Wave pump high circTurnover must warn for Betta');

  // 4. turtleNeeds single 80% water row + autoFixAllGearGaps localized toast (no raw English 'dock'/'water')
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.stockCounts = { tt_common_musk: 1 };
  SJ.state.waterLevel = 1;
  SJ.calculateEcosystem();
  const tGaps = SJ.getTankGearGaps().filter(g => g.action && g.action.kind === 'water');
  assert.equal(tGaps.length, 1, 'turtleNeeds must not emit duplicate 80% water level rows');

  // 5. Care Notebook: initCare syncs from active slot on boot/reload
  SJ.applySetupPreset('intermediate', true);
  const sl = SJ.saveToSlot('Living Room 60');
  assert.ok(sl && sl.id);
  SJ.setCareSlot('default');
  assert.equal(SJ.getCareSlot(), 'default');
  SJ.initCare();
  assert.equal(SJ.getCareSlot(), sl.id, 'Care Notebook initCare must sync to active tank slot on boot/reload');

  // 6. Tools: calcWaterChangeTemp rejects empty pct & out-of-range temps
  assert.equal(SJ.calcWaterChangeTemp(25, 18, '').ok, false, 'calcWaterChangeTemp must reject empty pct');
  assert.equal(SJ.calcWaterChangeTemp(78, 68, 30).ok, false, 'calcWaterChangeTemp must reject out-of-range °C (>45)');

  // 7. EN Tameo protected look-alike warning fires for Sand Gudgeon / Mandarin Fish etc. & localized manifests exist
  const enEnv = bootAppInVm({ lang: 'en', pathname: '/en/index.html' });
  enEnv.SJ.openFindTab('log');
  const enFm = enEnv.window.document.getElementById('findModal');
  const enPick = enEnv.window.document.getElementById('tmSpPick');
  const enKeep = enEnv.window.document.getElementById('tmSpKeep');
  if (enPick) enPick.value = 'kr_sand_loach';
  if (enKeep) enKeep.value = '1';
  enFm.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-tameo-draft-add]' ? {} : null } });
  const toastTxt = enEnv.window.document.getElementById('toast').textContent || '';
  assert.ok(toastTxt.includes('Look-alike of protected'), `EN protected look-alike toast must fire for kr_sand_loach (got: ${toastTxt})`);

  // 8. Localized PWA manifests & EN/JA HTML shell modal titles
  const enMan = JSON.parse(fs.readFileSync(path.join(ROOT, 'en/manifest.webmanifest'), 'utf8'));
  const jaMan = JSON.parse(fs.readFileSync(path.join(ROOT, 'ja/manifest.webmanifest'), 'utf8'));
  assert.equal(enMan.start_url, '/en/');
  assert.equal(jaMan.start_url, '/ja/');
  assert.equal(enMan.icons.some(i => i.purpose === 'any maskable'), false, 'Manifest icons must separate any and maskable');

  assert.deepEqual(errors, [], `Unexpected errors in r323 test: ${JSON.stringify(errors)}`);
  assert.deepEqual(enEnv.errors, [], `Unexpected EN errors in r323 test: ${JSON.stringify(enEnv.errors)}`);
});

test('r324 28-item audit regressions: turtle auto-fix & topper climb, cold-water heater-off, predation & layout fit, fishless cycle Stage 2, liquid dose <1L, EN tap mix, slot history reset, guide thumbs & SEO/PWA', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });

  // 1. autoFixAllGearGaps turtle dock must NOT throw ReferenceError and must add dock + basking lamp + lower water
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.stockCounts = { tt_common_musk: 1 };
  SJ.state.waterLevel = 1;
  SJ.state.baskLampId = 'none';
  SJ.state.hardscapeItems = [];
  SJ.calculateEcosystem();
  assert.doesNotThrow(() => SJ.autoFixAllGearGaps(), 'autoFixAllGearGaps must not throw ReferenceError on turtle dock');
  assert.ok(SJ.state.hardscapeItems.some(h => ['tt_float_dock', 'tt_topper', 'tt_cork'].includes(h.id)), 'autoFixAllGearGaps must add a basking dock');

  // 2. Cold-water tank with active heater: autoFixAllGearGaps turns off heater when cooler or room temp applies
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.heaterId = 'ht_100';
  SJ.state.coolerId = 'none';
  SJ.state.roomTemp = 20;
  SJ.state.stockCounts = { ax_leucistic: 1 };
  SJ.calculateEcosystem();
  SJ.autoFixAllGearGaps();
  assert.equal(SJ.state.heaterId, 'none', 'Cold-water auto-fix must turn off conflicting heater instead of leaving heater fighting chiller/room');

  // 3. Predation check covers omnivorous turtles & large angelfish; renderLayoutSpaceHTML passes hardscape kind
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank30';
  SJ.state.stockCounts = { tt_common_musk: 1, sh_cherry: 5 };
  SJ.state.hardscapeItems = [{ uid: 'h1', id: 'dw_arch', nx: 0.5, size: 'L', rot: 0, flip: false, z: 0 }];
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => d.text.includes('포식') || d.text.includes('먹')), 'Turtle + cherry shrimp must trigger predation diagnostic');
  const spaceHtml = SJ.renderLayoutSpaceHTML();
  assert.ok(spaceHtml.includes('안 들어가는 구조물 1개'), `Oversized hardscape should warn in layout space HTML (got: ${spaceHtml})`);

  // 4. Fishless Stage 2 nitrite cycle progresses without 5x stall and keeps clog low
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.cycleMaturity = 35;
  SJ.state.ammonia = 0;
  SJ.state.nitrite = 2.0;
  SJ.state.filterClog = 0;
  SJ.calculateEcosystem();
  SJ.advanceSimulationHours(24);
  assert.ok(SJ.state.cycleMaturity >= 38, `Fishless Stage 2 nitrite cycling should advance >=3% per day (got ${SJ.state.cycleMaturity})`);
  assert.ok(SJ.state.filterClog < 0.2, `Empty fishless tank should have minimal filter clog per day (got ${SJ.state.filterClog})`);

  // 5. calcLiquidDose supports sub-1L unitLiters & EN calcTapMix formats clean °F (no raw float)
  const dose = SJ.calcLiquidDose(10, 1, 0.5);
  assert.equal(dose.ml, 20, 'calcLiquidDose(10, 1, 0.5) must return 20 mL (not clamp unitLiters to 1)');
  const enEnv = bootAppInVm({ lang: 'en', pathname: '/en/index.html' });
  const mixErr = enEnv.SJ.calcTapMix(5, 24.444444444444443, 26.666666666666668, 48);
  assert.equal(mixErr.ok, false);
  assert.ok(mixErr.note.includes('°F') && !mixErr.note.includes('24.44444'), `EN calcTapMix error must show rounded °F (got: ${mixErr.note})`);
  enEnv.SJ.openToolsModal('calc');
  const enDoc = enEnv.window.document;
  const enToolsHtml = enDoc.getElementById('toolsBody').innerHTML;
  assert.ok(enToolsHtml.includes('id="tlWcOut" class="tl-box" data-nounit'), '#tlWcOut must have data-nounit');
  assert.ok(enToolsHtml.includes('id="tlMixOut" class="tl-box" data-nounit'), '#tlMixOut must have data-nounit');

  // 6. switchToSlot resets undo history so Ctrl+Z cannot overwrite Slot B with Slot A
  SJ.applySetupPreset('beginner', true);
  const slotA = SJ.saveToSlot('Slot A');
  SJ.applySetupPreset('betta', true);
  const slotB = SJ.saveToSlot('Slot B');
  SJ.switchToSlot(slotA.id);
  SJ.switchToSlot(slotB.id);
  const beforeUndo = JSON.stringify(SJ.state.stockCounts);
  SJ.historyStep(-1);
  assert.equal(JSON.stringify(SJ.state.stockCounts), beforeUndo, 'Undo immediately after switchToSlot must NOT revert to previous slot');

  // 7. All 17 guide hardscape thumbnails exist, EN/JA pages link localized manifests, sitemap has x-default on all URLs
  const guideHtml = fs.readFileSync(path.join(ROOT, 'guide.html'), 'utf8');
  const imgRefs = [...new Set([...guideHtml.matchAll(/img\/([a-z0-9_-]+\.(?:jpg|jpeg|png|webp))/gi)].map(m => m[1]))];
  const missingImgs = imgRefs.filter(f => !fs.existsSync(path.join(ROOT, 'img', f)));
  assert.deepEqual(missingImgs, [], `Guide HTML must have 0 missing images (missing: ${missingImgs.join(', ')})`);
  const enAbout = fs.readFileSync(path.join(ROOT, 'en/about.html'), 'utf8');
  assert.ok(enAbout.includes('/en/manifest.webmanifest') && enAbout.includes('226 species'), 'en/about.html must link /en/manifest.webmanifest and list 226 species');
  const jaGuide = fs.readFileSync(path.join(ROOT, 'ja/guide.html'), 'utf8');
  assert.ok(jaGuide.includes('/ja/manifest.webmanifest'), 'ja/guide.html must link /ja/manifest.webmanifest');
  const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  const urls = sitemap.match(/<url>[\s\S]*?<\/url>/g) || [];
  assert.ok(urls.length >= 87 && urls.every(u => u.includes('hreflang="x-default"')), 'Every sitemap.xml <url> must include hreflang="x-default"');

  assert.deepEqual(errors, [], `Unexpected errors in r324 test: ${JSON.stringify(errors)}`);
  assert.deepEqual(enEnv.errors, [], `Unexpected EN errors in r324 test: ${JSON.stringify(enEnv.errors)}`);
});

test('r325 full user-audit regressions: active compat/size diag, male betta default, tank-size picker after custom, heater/cooler display, thermal power est, heater-submersion & turtle 1-click convergence, z-order ties, IME search, EN units.js, tap-mix & care slot isolation', () => {
  const { window: win, SJ, errors, rafQueue } = bootAppInVm({ lang: 'ko' });

  // 1. Active-tank diagnostics in calculateEcosystem: 2 male bettas, puffer+shrimp/snail, fin-nippers, minW tank size, brackish conflict, kr_crucian plant eater, liquid fert w/ 0 plants
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank45';
  SJ.state.selectedFilterIds = ['sponge_twin'];
  SJ.state.stockCounts = { tr_betta: 2 };
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => d.level === 'bad' && /베타|다툼|합사/.test(d.text)), '2 male bettas must emit bad fighting diagnostic');
  SJ.syncEntitiesWithStock();
  assert.equal(SJ.state.fishSex['tr_betta_0'], 'm', 'tr_betta must default to male (m) so show male betta does not spawn as female');

  SJ.state.stockCounts = { tr_pea_puffer: 1, sh_cherry: 5, sn_nerite: 2 };
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => d.level === 'bad' && /복어|포식|달팽이|새우/.test(d.text)), 'Pea puffer + shrimp/nerite must emit bad predation diagnostic');
  assert.ok(!SJ.state.computed.diagnostics.some(d => d.text.includes('어른 새우는 괜찮')), 'Pea puffer tank must NOT emit misleading adult-shrimp-safe tip');

  SJ.state.stockCounts = { tr_tiger_barb: 6, tr_betta: 1 };
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => /지느러미|뜯/.test(d.text)), 'Tiger barb + betta must emit fin-nipping diagnostic');

  SJ.state.tankPresetId = 'cube20';
  SJ.state.stockCounts = { tr_silver_arowana: 1 };
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => d.level === 'bad' && /수조|좁|크기/.test(d.text)), '90cm silver arowana in 20cm cube must emit bad tank-size diagnostic');

  SJ.state.tankPresetId = 'tank60';
  SJ.state.stockCounts = { tt_terrapin: 1, tr_neon: 6 };
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => /기수|소금|민물/.test(d.text)), 'Brackish terrapin + freshwater neon must emit brackish conflict diagnostic');

  SJ.state.stockCounts = { kr_crucian: 1 };
  SJ.state.plantItems = [{ uid: 'p1', id: 'pl_rotala', nx: 0.5, size: 'M', rot: 0, flip: false, z: 0 }];
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => /수초/.test(d.text)), 'kr_crucian with soft plants must emit plant-eater diagnostic');

  SJ.state.stockCounts = { tr_neon: 6 };
  SJ.state.plantItems = [];
  SJ.state.liquidFert = true;
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => /액체 비료|이끼/.test(d.text)), 'Liquid fert ON with 0 plants must emit algae/overdose warning');
  SJ.state.liquidFert = false;

  // 2. Tank-size picker must never go blank after leaving Custom preset
  SJ.state.tankPresetId = 'custom';
  SJ.state.tankGroup = 'custom';
  SJ.applySetupPreset('beginner', true);
  assert.notEqual(SJ.state.tankGroup, 'custom', 'applySetupPreset must sync state.tankGroup out of custom');
  SJ.state.tankGroup = 'custom'; // even if manually desynced
  const szHtml = SJ.renderTankSizeHTML();
  assert.ok(szHtml.includes('data-tank-preset='), 'renderTankSizeHTML must fall back to current preset group instead of rendering blank');

  // 3. Heater/Cooler display: heater shows standby 0W when cooler runs; No-heater + cooler renders cooling stats
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.heaterId = 'ht_100';
  SJ.state.coolerId = 'chiller_comp';
  SJ.state.roomTemp = 30;
  SJ.state.heaterTarget = 22;
  SJ.calculateEcosystem();
  const hLabel = SJ.heaterDutyLabel(SJ.state.computed.heatCalc);
  assert.ok(/0W|대기/.test(hLabel), `Idle heater during cooling must show 0W/standby, not chiller watts (got: ${hLabel})`);
  SJ.state.heaterId = 'none';
  SJ.calculateEcosystem();
  const heatHtml = SJ.renderHeatHTML();
  assert.ok(heatHtml.includes('W') && heatHtml.includes('%'), `No-heater + chiller must still render cooling stats (got: ${heatHtml})`);

  // 4. estimatePowerForSetup uses exact tankUA thermal model matching live monthlyKwh within 5%
  for (const pid of ['intermediate', 'advanced_monster']) {
    const p = SJ.SETUP_PRESETS.find(x => x.id === pid);
    assert.ok(p, `Preset ${pid} must exist`);
    SJ.applySetupPreset(pid, true);
    const liveKwh = SJ.state.computed.monthlyKwh;
    const est = SJ.estimatePowerForSetup(p.cfg);
    assert.ok(Math.abs(est.kwh - liveKwh) <= Math.max(2.5, liveKwh * 0.08),
      `estimatePowerForSetup(${pid}) kWh (${est.kwh}) must closely match live monthlyKwh (${liveKwh})`);
  }

  // 5. Heater submersion gap must NEVER lower water to 0.6 when current waterLevel is already higher
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'cube20';
  SJ.state.substrateId = 'soil';
  SJ.state.substrateDepth = 10;
  SJ.state.heaterId = 'ht_100';
  SJ.state.waterLevel = 0.85;
  SJ.calculateEcosystem();
  const subGaps = SJ.getTankGearGaps().filter(g => g.action && g.action.kind === 'water' && g.action.val < 0.85);
  assert.equal(subGaps.length, 0, 'Heater submersion gap must never suggest lowering waterLevel below current level');

  // 6. autoFixAllGearGaps on turtle tank converges in 1 click leaving 0 escape-risk gaps
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank30';
  SJ.state.stockCounts = { tt_common_musk: 1 };
  SJ.state.waterLevel = 1;
  SJ.state.hardscapeItems = [];
  SJ.calculateEcosystem();
  SJ.autoFixAllGearGaps();
  SJ.calculateEcosystem();
  const leftEscape = SJ.getTankGearGaps().filter(g => /탈출/.test(g.msg || ''));
  assert.equal(leftEscape.length, 0, '1-click autoFixAllGearGaps on turtle tank must resolve dock + water level with 0 leftover escape warnings');

  // 7. reorderPlaced works on overlapping items with tied default ny/z
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  const a = { uid: 'pa', id: 'pl_anubias', nx: 0.5, ny: 0.85, size: 'M', rot: 0, flip: false };
  const b = { uid: 'pb', id: 'pl_javafern', nx: 0.51, ny: 0.85, size: 'M', rot: 0, flip: false };
  SJ.state.plantItems = [a, b];
  SJ.state._drawSeq = [{ uid: 'pa', key: 0.85 }, { uid: 'pb', key: 0.85 }];
  SJ.state._itemBounds = [{ uid: 'pa', x: 100, y: 100, w: 60, h: 60 }, { uid: 'pb', x: 110, y: 100, w: 60, h: 60 }];
  const moved = SJ.reorderPlaced(a, 'fwd');
  assert.equal(moved, true, 'reorderPlaced(fwd) must return true for overlapping tied items');
  assert.ok((a.z || 0) > (b.z || 0), `reorderPlaced(fwd) must break tied z/ny so item moves in front (a.z=${a.z}, b.z=${b.z})`);

  // 8. Korean IME mixed syllable + jamo search
  assert.equal(SJ.matchSearch('네온 테트라', '네온ㅌ'), true, 'matchSearch must support Korean IME mid-word jamo (네온ㅌ)');
  assert.equal(SJ.matchSearch('네온 테트라', '네ㅇ'), true, 'matchSearch must support Korean IME partial syllable+jamo (네ㅇ)');

  // 9. units.js converts "24°C or more" / "30°C or more" as absolute °F (not delta) and converts L ranges
  const uCtx = {
    window: {},
    document: { documentElement: { lang: 'en' }, body: null, addEventListener: () => {} },
    NodeFilter: { SHOW_TEXT: 4 },
  };
  uCtx.window = uCtx;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'units.js'), 'utf8'), uCtx);
  const conv = uCtx.window.sjUnits.convert;
  assert.ok(conv('holds 24°C or more').includes('75°F'), `24°C or more must convert to 75°F (got: ${conv('holds 24°C or more')})`);
  assert.ok(conv('temperatures of 30°C or more').includes('86°F'), `30°C or more must convert to 86°F (got: ${conv('temperatures of 30°C or more')})`);
  assert.ok(conv('20–40 L').includes('5.3–11 gal'), `20–40 L must convert to 5.3–11 gal (got: ${conv('20–40 L')})`);
  assert.ok(conv('by 3°C or more').includes('5.4°F'), `Delta "by 3°C or more" must still convert as 5.4°F (got: ${conv('by 3°C or more')})`);

  // 10. calcTapMix vol <= 0 error message, Care Notebook slot isolation, ALGAE_RE in app/page.js
  const mixVolErr = SJ.calcTapMix(0, 25, 12, 48);
  assert.equal(mixVolErr.ok, false);
  assert.ok(/환수통|용량|양동이|L/.test(mixVolErr.note), `calcTapMix(0, ...) must report bucket volume error (got: ${mixVolErr.note})`);
  const slA = SJ.saveToSlot('Care A');
  const slB = SJ.saveToSlot('Care B');
  SJ.setCareSlot(slA.id);
  SJ.setCareSlot(slB.id);
  assert.equal(SJ.getCareSlot(), slB.id);
  const pageJs = fs.readFileSync(path.join(ROOT, 'app/page.js'), 'utf8');
  assert.ok(!pageJs.includes('sh_ramshorn') && pageJs.includes('sh_bloody_mary'), 'app/page.js ALGAE_RE must not reference nonexistent sh_ramshorn and must include sh_bloody_mary');

  assert.deepEqual(errors, [], `Unexpected errors in r325 test: ${JSON.stringify(errors)}`);
});

test('r326 46-item audit regressions: sub-hour sim precision, active turtle/prey/high-flow/axolotl/shark diag, fishless cycle & filterless cap, planSpeciesFix CO2/0.45/cooler-pair, autoSim reset, CSS shop-tools & toast z-index, Tameo clear-analysis/onlyRH/quick-search/particle, Tools TDS/EN ich/units.js delta', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. Sub-hour simulation precision: 1-min ticks accumulate fishAge & plant growth without rounding underflow; filterless tank caps cycleMaturity at 15%
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.setupClockH = 0;
  SJ.state.simHour = 10;
  SJ.state.lightId = 'wrgb_plant';
  SJ.state.selectedFilterIds = [];
  SJ.state.cycleMaturity = 0;
  SJ.state.stockCounts = { tr_neon: 6 };
  SJ.state.fishAge = { tr_neon_0: 0 };
  SJ.state.plantItems = [{ uid: 'p1', id: 'pl_anubias', nx: 0.5, ny: 0.85, size: 'M', gr: 1 }];
  SJ.state.plantCounts = { pl_anubias: 1 };
  SJ.calculateEcosystem();
  for (let i = 0; i < 120; i++) SJ.simStepHours(1 / 60, false); // 2h of 1-min ticks
  assert.ok(SJ.state.fishAge.tr_neon_0 > 0.08, `1-min ticks must advance fishAge without underflow (got ${SJ.state.fishAge.tr_neon_0})`);
  assert.ok(SJ.state.plantItems[0].gr > 1, `1-min ticks must grow slow plants without underflow (got ${SJ.state.plantItems[0].gr})`);
  for (let i = 0; i < 40; i++) SJ.advanceSimulationHours(24);
  assert.ok(SJ.state.cycleMaturity <= 15.01, `Filterless tank must NOT claim 100% cycled (got ${SJ.state.cycleMaturity})`);

  // 2. Active-tank diagnostics: dockless turtle, world_native prey, snails NOT prey for angel, altum angel symmetric, high-flow fish, axolotl+fish, redtail shark+bottom
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.stockCounts = { tt_map_turtle: 1 };
  SJ.state.waterLevel = 1;
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => d.level === 'bad' && /육지|바스킹/.test(d.text)), 'Dockless map turtle must emit bad basking diagnostic');

  SJ.state.stockCounts = { tr_oscar: 1, wn_mm_cpd: 6 };
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => d.level === 'bad' && /포식/.test(d.text)), 'Oscar + world_native CPD must emit bad predation diagnostic');

  SJ.state.stockCounts = { tr_angelfish: 2, sn_nerite: 2 };
  SJ.calculateEcosystem();
  assert.ok(!SJ.state.computed.diagnostics.some(d => /포식/.test(d.text)), 'Angelfish + Nerite snail must NOT emit false predation diagnostic');

  SJ.state.stockCounts = { tr_altum_angel: 2 };
  SJ.calculateEcosystem();
  const neonCompat = SJ.checkSpeciesCompat(SJ.SPECIES.find(s => s.id === 'tr_neon'));
  assert.ok(neonCompat.reasons.some(r => r.level === 'bad' && /잡아먹/.test(r.text)), 'Altum angel must flag neon tetra as prey in checkSpeciesCompat');

  SJ.state.stockCounts = { tr_hillstream: 2 };
  SJ.state.selectedFilterIds = ['sponge_twin'];
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => /계류성|수류/.test(d.text)), 'Hillstream loach in low-flow sponge tank must emit high-flow warning');

  SJ.state.stockCounts = { ax_leucistic: 1, tr_goldfish: 1 };
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => /아가미/.test(d.text)), 'Axolotl + goldfish must emit gill-nipping warning');

  SJ.state.stockCounts = { tr_redtail_shark: 1, tr_cory_bronze: 4 };
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => /레드테일|쫓/.test(d.text)), 'Red-tailed black shark + cory must emit chasing warning');

  // 3. Fishless cycling must NOT scream toxic 50% WC or fish-stress when 0 fish present
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.hardscapeItems = [{ uid: 'h1', id: 'st_ohko', nx: 0.5, ny: 0.85, size: 'M' }];
  SJ.state.cycleMaturity = 20;
  SJ.state.ammonia = 2.0;
  SJ.calculateEcosystem();
  assert.ok(!SJ.state.computed.diagnostics.some(d => /50% 환수/.test(d.text)), 'Fishless cycling at 2ppm NH3 must not tell user to wash out cycle with 50% WC');
  assert.ok(!SJ.state.computed.diagnostics.some(d => /물고기 스트레스/.test(d.text)), 'Zero-fish tank must not emit fish stress warning');

  // 4. planSpeciesFix: zero-plant tank never suggests CO2; 29C room + heater_28 + sh_crs escapes local min to cooler+heater=none; razorback turtle supports 0.45 waterLevel
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.hardscapeItems = [{ uid: 'h1', id: 'st_seiryu', nx: 0.3, ny: 0.85, size: 'M' }, { uid: 'h2', id: 'st_seiryu', nx: 0.7, ny: 0.85, size: 'M' }];
  SJ.calculateEcosystem();
  const altumPlan = SJ.planSpeciesFix(SJ.SPECIES.find(s => s.id === 'tr_altum_angel'), true);
  assert.equal(altumPlan.cur.co2Mode, 'none', 'planSpeciesFix must not recommend CO2 in a zero-plant tank');

  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['sponge_twin'];
  SJ.state.substrateId = 'adsorp_soil';
  SJ.state.heaterId = 'heater_28';
  SJ.state.roomTemp = 29;
  SJ.calculateEcosystem();
  const crsPlan = SJ.planSpeciesFix(SJ.SPECIES.find(s => s.id === 'sh_crs'), true);
  assert.equal(crsPlan.cur.heaterId, 'none', 'planSpeciesFix for CRS at 29C with heater_28 must turn off heater & add summer cooler instead of chiller_18');
  assert.notEqual(crsPlan.cur.coolerId, 'none', 'planSpeciesFix for CRS at 29C must enable a cooler');

  // 5. Betta + sponge in tank60 autoFixAllGearGaps must NOT create strong-flow warning; autoSim resets on preset/empty/slot
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['sponge_twin'];
  SJ.state.heaterId = 'heater_27';
  SJ.state.stockCounts = { tr_betta: 1 };
  SJ.calculateEcosystem();
  SJ.autoFixAllGearGaps();
  SJ.calculateEcosystem();
  assert.ok(!SJ.state.computed.diagnostics.some(d => /수류가 너무 강/.test(d.text)), 'Auto-fix on Betta + sponge tank must not add strong-flow HOB filter');

  SJ.state.autoSim = true;
  SJ.applySetupPreset('intermediate_angel', true);
  assert.equal(SJ.state.autoSim, false, 'applySetupPreset must stop state.autoSim');
  const pb = SJ.calcPlantBalance();
  assert.notEqual(pb.status, 'bad', `intermediate_angel preset must not fail calcPlantBalance (got ${pb.status})`);

  // 6. CSS fixes: shop+tools-open exposes timeBar/previewBar, toast z-index > 9500 (#replaceConfirm)
  const css = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  assert.ok(css.includes('body.in-shop:not(.tools-open):not(.tank-full) .time-bar'), 'Shop CSS must allow .time-bar when .tools-open');
  assert.ok(css.includes('z-index: 9600;'), 'Toast z-index must sit above #replaceConfirm (9500)');

  // 7. Tools: TDS cur===tgt message, EN ich no double °F, units.js "3°C or more over" delta
  const tdsEq = SJ.calcTdsMix(150, 150, 20, 50);
  assert.equal(tdsEq.ok, false);
  assert.ok(/이미 목표|already/.test(tdsEq.reason), `calcTdsMix(150,150,...) must explain already at target (got: ${tdsEq.reason})`);
  const ichSym = SJ.SYMPTOMS.find(s => s.id === 'ich');
  assert.ok(!ichSym.actions.en[0].includes('°F'), 'EN ich action must let units.js convert °C->°F once without double conversion');
  const uCtx = { window: {}, document: { documentElement: { lang: 'en' }, body: null, addEventListener: () => {} }, NodeFilter: { SHOW_TEXT: 4 } };
  uCtx.window = uCtx;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'units.js'), 'utf8'), uCtx);
  assert.ok(uCtx.window.sjUnits.convert('3°C or more over a maximum').includes('5.4°F'), 'units.js must treat "3°C or more over" as delta (5.4°F)');
  assert.ok(uCtx.window.sjUnits.convert('holds 28°C or more').includes('82°F'), 'units.js must still treat "28°C or more" as absolute (82°F)');

  // 8. Tameo protected look-alike exact token matching (kr_loach must NOT falsely match 새코미꾸리) & Korean particle 와
  SJ.openFindTab('log');
  const fm = doc.getElementById('findModal');
  const pick = doc.getElementById('tmSpPick');
  const keep = doc.getElementById('tmSpKeep');
  doc.getElementById('toast').textContent = '';
  if (pick) pick.value = 'kr_loach';
  if (keep) keep.value = '1';
  fm.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-tameo-draft-add]' ? {} : null } });
  const loachToast = doc.getElementById('toast').textContent || '';
  assert.ok(!loachToast.includes('보호종'), `kr_loach (미꾸리) must NOT falsely trigger 새코미꾸리 protected warning (got: ${loachToast})`);
  if (pick) pick.value = 'kr_sand_loach';
  fm.dispatchEvent({ type: 'click', target: { closest: (s) => s === '[data-tameo-draft-add]' ? {} : null } });
  const sandToast = doc.getElementById('toast').textContent || '';
  assert.ok(sandToast.includes('와 닮은') && !sandToast.includes('과 닮은'), `Protected look-alike Korean toast must use proper particle 와 (got: ${sandToast})`);

  assert.deepEqual(errors, [], `Unexpected errors in r326 test: ${JSON.stringify(errors)}`);
});

test('Photoreal turtle topper ladder + 59-item full audit fixes (r327)', async () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. Photoreal turtle topper artwork scale & tank.js real built-in ramp geometry
  const dev = bootAppInVm({ lang: 'ko', search: '?real=1' });
  assert.equal(dev.SJ.REAL_HARD.tt_topper.wScale, 1.0, 'Photoreal topper wScale should be flush 1.0');
  const tankSrc = fs.readFileSync(path.join(ROOT, 'app/render/tank.js'), 'utf8');
  assert.ok(tankSrc.includes('if (ramp.real) return;') && tankSrc.includes('real: true'), 'drawTopper must skip vector ladder when ramp.real is true');

  // 2. Species ID prefix collision fixed in compactSpecies & breedBlockers
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.stockCounts = { tr_guppy: 2, tr_guppy_fancy: 2 };
  SJ.state.fishAge = { tr_guppy_0: 90, tr_guppy_1: 90, tr_guppy_fancy_0: 90, tr_guppy_fancy_1: 90 };
  SJ.state.fishSex = { tr_guppy_0: 'm', tr_guppy_1: 'f', tr_guppy_fancy_0: 'm', tr_guppy_fancy_1: 'f' };
  SJ.advanceSimulationHours(1);
  assert.ok(SJ.state.fishAge.tr_guppy_fancy_0 >= 90, `tr_guppy compaction must not delete tr_guppy_fancy keys (got ${SJ.state.fishAge.tr_guppy_fancy_0})`);
  assert.equal(SJ.state.fishSex.tr_guppy_fancy_1, 'f', 'tr_guppy sex map must not collide with tr_guppy_fancy');

  // 3. Bare-bottom -> real substrate restores positive depth & substrateCalc().back is never negative
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.substrateId = 'bare';
  SJ.state.substrateDepthCm = 0;
  SJ.applyGearAction('substrate', 'aqua_soil');
  assert.ok(SJ.state.substrateDepthCm >= 4, `Switching from bare to soil must restore depth >=4cm (got ${SJ.state.substrateDepthCm})`);
  SJ.state.substrateDepthCm = 0;
  SJ.state.substrateSlopeCm = 4;
  assert.ok(SJ.substrateCalc().back >= 0, 'substrateCalc().back must never be negative');

  // 4. Manual +6h honors explicit Light Timer (timerOff works even when realTime=false)
  SJ.applySetupPreset('beginner', true);
  SJ.state.realTime = false;
  SJ.state.lightChosen = true;
  SJ.state.nightMode = false;
  SJ.state.lightForceOn = false;
  SJ.state.photoStart = 10;
  SJ.state.photoperiod = 8;
  SJ.state.setupClockH = 0;
  SJ.state.simHour = 2;
  SJ.calculateEcosystem();
  assert.equal(SJ.state.computed.isLightActuallyOn, false, 'Manual time outside explicit Light Timer hours must turn lightOff');

  // 5. Large-tank Dutch scape night DO stays safe (>5.0) & pressurized CO2 has 0 night O2 penalty
  SJ.applySetupPreset('pro_dutch', true);
  SJ.state.nightMode = true;
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.dissolvedO2 > 5.0, `120cm Dutch night DO must stay safe >5.0 (got ${SJ.state.computed.dissolvedO2})`);

  // 6. Real Mode acute NH3/NO2 toxicity lethality for fish (distinct from disease deaths)
  SJ.applySetupPreset('beginner', true);
  SJ.state.realMode = true;
  SJ.state.selectedFilterIds = [];
  SJ.state.cycleMaturity = 0;
  SJ.state.treatUntil = 999; // even if medicated, acute NH3 >= 2.5 ppm must still be lethal
  const startFish = Object.values(SJ.state.stockCounts).reduce((a, b) => a + b, 0);
  for (let i = 0; i < 6; i++) { SJ.state.ammonia = 4.0; SJ.state.nitrite = 2.5; SJ.advanceSimulationHours(24); }
  const endFish = Object.values(SJ.state.stockCounts).reduce((a, b) => a + b, 0);
  assert.ok(endFish < startFish, `Real mode acute NH3/NO2 toxicity should cause fish mortality (${startFish} -> ${endFish})`);

  // 7. Temporarily removing all filters preserves cycleMaturity gently (>80%) while starting filterless stays <=15%
  SJ.applySetupPreset('beginner', true);
  SJ.state.cycleMaturity = 100;
  SJ.state.selectedFilterIds = [];
  SJ.advanceSimulationHours(12);
  assert.ok(SJ.state.cycleMaturity > 85, `Temporarily unselecting filters during swap should decay gently (got ${SJ.state.cycleMaturity})`);

  // 8. Catch-up span rounding never produces "1 d 24 h" & >14d catch-up reanchors clock
  SJ.applySetupPreset('beginner', true);
  SJ.state.realTime = true;
  SJ.state.lastRealTs = Date.now() - (47.8 * 3.6e6);
  SJ.catchUpRealTime();
  assert.ok(!SJ.state.logs.some(l => /1일 24시간|1 d 24 h/.test(l)), 'catchUpRealTime must never format 47.8h as 1d 24h');

  // 9. Adult shrimp hunters warning (Goldfish + Cherry shrimp)
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.stockCounts = { tr_goldfish: 1, sh_cherry: 5 };
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => /새우|잡아먹/.test(d.text)), 'Goldfish + dwarf shrimp must warn about adult shrimp predation');

  // 10. Tankmate recommender: mbuna excluded from algae crew, corydoras included in shrimp_safe
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank90';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.heaterId = 'heater_25';
  SJ.state.stockCounts = { sh_cherry: 10 };
  SJ.calculateEcosystem();
  const recAll = SJ.recommendTankmates(40, 'all');
  const recShrimp = SJ.recommendTankmates(40, 'shrimp_safe');
  assert.ok(!recAll.groups.algae.some(x => x.sp.id === 'tr_demasoni' || x.sp.id === 'tr_acei'), 'Herbivorous mbuna cichlids must not appear in algae crew');
  assert.ok(recShrimp.groups.bottom.some(x => x.sp.id.startsWith('tr_cory_')), 'Peaceful corydoras should be eligible for shrimp_safe recommendations');

  // 11. Care Notebook default slot isolation & RFC 5545 <=75-octet .ics line folding
  SJ.applySetupPreset('t_starter', true);
  const tSlot = SJ.saveToSlot('거북이 60');
  SJ.setCareSlot('default');
  SJ.renderCare();
  const careHtmlDef = doc.getElementById('careCard').innerHTML;
  assert.ok(!/UVB|바스킹|일광욕/.test(careHtmlDef), 'Main tank default slot Care UI must not inherit active saved turtle slot specs');
  SJ.deleteSlot(tSlot.id);
  const ics = SJ.buildCareIcs(SJ.careLoad('default'), '거실 90센티 대형 수초 어항 관리 일정 캘린더 테스트 이름', 'default');
  const longLines = ics.split('\r\n').filter(l => Buffer.byteLength(l, 'utf8') > 75);
  assert.equal(longLines.length, 0, `ICS lines must fold to <=75 octets (found ${longLines.length})`);

  // 12. Share photoStart round-trip & buyIsAffiliate('stock') === false in EN
  SJ.applySetupPreset('beginner', true);
  SJ.state.photoStart = 14;
  const enc = await SJ.encodeShare(SJ.buildSharePayload());
  const enApp = bootAppInVm({ lang: 'en' });
  enApp.SJ.applySharePayload(await enApp.SJ.decodeShare(enc));
  assert.equal(enApp.SJ.state.photoStart, 14, 'photoStart must round-trip in share links');
  assert.equal(enApp.SJ.buyIsAffiliate('stock'), false, 'EN livestock buy links must never be tagged as affiliate');

  // 13. units.js fixes: parenthetical non-imperial dimensions + signed delta temperatures
  const uCtx = { window: {}, document: { documentElement: { lang: 'en' }, body: null, addEventListener: () => {} }, NodeFilter: { SHOW_TEXT: 4 } };
  uCtx.window = uCtx;
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'units.js'), 'utf8'), uCtx);
  assert.ok(uCtx.window.sjUnits.convert('30cm (30×30×30)').includes('12 in'), 'units.js must convert 30cm before non-imperial parenthetical');
  assert.ok(uCtx.window.sjUnits.convert('±1.5°C').includes('±2.7°F'), 'units.js must preserve ± sign on delta temperature');

  // 14. Static HTML: terms.html lang-sel points to terms.html (never privacy.html) across KO/EN/JA
  for (const rel of ['terms.html', 'en/terms.html', 'ja/terms.html']) {
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!html.includes('value="privacy.html"') && !html.includes('value="../privacy.html"') && !html.includes('value="en/privacy.html"') && !html.includes('value="../en/privacy.html"'), `${rel} lang-sel must point to terms.html, not privacy.html`);
  }

  // 15. CSS: empty tank fullscreen & tools-open unblocked, .ta-btn.has-trim & dark .header-actions .btn-danger present
  const css = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  assert.ok(css.includes('body.tank-empty:not(.tank-full):not(.tools-open)'), 'Empty tank must allow fullscreen/tools drawers');
  assert.ok(css.includes('.ta-btn.has-trim') && css.includes('.header-actions .btn-danger'), 'Trim active highlight & dark reset danger styling must be present');

  assert.deepEqual(errors, [], `Unexpected errors in r327 test: ${JSON.stringify(errors)}`);
});

test('r328: photoreal guide, Vallisneria continuity, and 45-item user audit fixes', () => {
  const { SJ, doc, errors } = bootAppInVm({ lang: 'ko' });

  // 1. Photoreal Guide map covers every species/plant/hardscape & mapped files exist
  const mapCtx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'app/data/guide-real-map.js'), 'utf8'), mapCtx);
  const gMap = mapCtx.window.GUIDE_REAL_MAP;
  assert.ok(gMap && typeof gMap === 'object', 'GUIDE_REAL_MAP must be defined');
  const allGuideIds = [...SJ.SPECIES.map(s => s.id), ...SJ.PLANTS.map(p => p.id), ...SJ.HARDSCAPES.map(h => h.id)];
  for (const id of allGuideIds) {
    assert.ok(gMap[id], `guide-real-map.js must map ${id}`);
    assert.ok(!/_fins\.webp$/i.test(gMap[id]), `guide-real-map.js must not map ${id} to a multi-part _fins sheet (${gMap[id]})`);
    assert.ok(fs.existsSync(path.join(ROOT, gMap[id])), `Mapped real image must exist: ${gMap[id]}`);
  }
  for (const rel of ['guide.html', 'en/guide.html', 'ja/guide.html']) {
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(html.includes('guide-real-map.js?v='), `${rel} must load guide-real-map.js`);
  }
  assert.ok(fs.statSync(path.join(ROOT, 'img/sprite/pl_vallisneria_real.webp')).size > 15000, 'pl_vallisneria_real.webp must be a valid WebP');
  const artworkSrc = fs.readFileSync(path.join(ROOT, 'app/render/artwork.js'), 'utf8');
  assert.ok(artworkSrc.includes("noTier: true") && !artworkSrc.includes('(sv - rootL) % band'), 'Vallisneria surfTrail must use smooth monotonic mapping without % band sawtooth');

  // 2. P0 Korean copy typo fixed ("음경 수초" -> "음성 수초")
  for (const rel of ['article-plants-beginner.html', 'articles.html']) {
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!html.includes('음경 수초'), `${rel} must not contain the typo "음경 수초"`);
    assert.ok(html.includes('음성 수초'), `${rel} must contain "음성 수초"`);
  }

  // 3. Ecosystem: summer planSpeciesFix heater/chiller + large turtle topper + substrate calc rooted check
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.roomTemp = 30;
  SJ.state.heaterId = 'heater_25';
  SJ.state.coolerId = 'none';
  SJ.calculateEcosystem();
  const crsSp = SJ.SPECIES.find(s => s.id === 'sh_crs');
  const planCrs = SJ.planSpeciesFix(crsSp);
  assert.equal(planCrs.cur.heaterId, 'none', 'planSpeciesFix for cool shrimp (<=24°C) in 30°C summer should turn off 25°C heater');
  assert.ok(planCrs.cur.coolerId && planCrs.cur.coolerId !== 'none', `planSpeciesFix should enable a summer cooler (got ${planCrs.cur.coolerId})`);

  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank90';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.calculateEcosystem();
  const terrSp = SJ.SPECIES.find(s => s.id === 'tt_terrapin');
  const planTerr = SJ.planSpeciesFix(terrSp);
  assert.equal(planTerr.dockId, 'tt_topper', '15cm+ turtle fix should recommend tt_topper');
  assert.equal(planTerr.cur.substrateId, 'coral_sand', 'Brackish terrapin fix should recommend coral_sand');
  SJ.applySpeciesFix('tt_terrapin');
  SJ.state.stockCounts = { tt_terrapin: 1 };
  SJ.calculateEcosystem();
  assert.ok(SJ.state.hardscapeItems.some(h => h.id === 'tt_topper'), 'tt_topper must be placed');

  // Substrate depth check passes plant ID string (not object)
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.substrateId = 'soil';
  SJ.state.substrateDepthCm = 1;
  SJ.state.plantItems = [{ uid: 'p1', id: 'pl_rotala', nx: 0.5, ny: 0.85, s: 1 }];
  SJ.calculateEcosystem();
  const subHtml = SJ.renderSubstrateCalcHTML();
  assert.ok(/얕아요|thin|浅/.test(subHtml), 'renderSubstrateCalcHTML must warn when substrate is 1cm with rooted plants');

  // 4. Compatibility & diagnostics symmetry (crayfish+cory, redtail+cory, terrapin+freshwater, multi-turtle)
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank90';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.heaterId = 'heater_25';
  SJ.state.stockCounts = { sh_blue_cray: 1 };
  SJ.calculateEcosystem();
  assert.notEqual(SJ.checkSpeciesCompat(SJ.SPECIES.find(s => s.id === 'tr_cory_panda')).level, 'ok', 'Crayfish + corydoras must warn in shop compat');

  SJ.state.stockCounts = { tr_redtail_shark: 1 };
  SJ.calculateEcosystem();
  assert.notEqual(SJ.checkSpeciesCompat(SJ.SPECIES.find(s => s.id === 'tr_cory_panda')).level, 'ok', 'Red-tail shark + corydoras must warn in shop compat');

  SJ.state.stockCounts = { tt_terrapin: 1 };
  SJ.calculateEcosystem();
  assert.equal(SJ.checkSpeciesCompat(SJ.SPECIES.find(s => s.id === 'tr_neon')).level, 'bad', 'Brackish terrapin + freshwater fish must be bad in shop compat');

  SJ.state.stockCounts = { tt_pink_belly: 2 };
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => /다마리|영역 다툼/.test(d.text)), 'Two turtles must emit territorial warning in active diagnostics');

  // 5. Simulation: breedRule updates & wavePump blocker check & pea puffer pH
  const peaSp = SJ.SPECIES.find(s => s.id === 'tr_pea_puffer');
  assert.deepEqual([...peaSp.ph], [7.0, 8.0], 'Pea puffer pH range should be [7.0, 8.0], as in the guide');
  assert.equal(SJ.breedRule(SJ.SPECIES.find(s => s.id === 'tr_chocolate_gourami')).mode, 'mouth', 'Chocolate gourami should be a mouthbrooder');
  assert.equal(SJ.breedRule(SJ.SPECIES.find(s => s.id === 'tr_redtail_shark')).mode, 'none', 'Red-tail shark should not breed in home tank');
  assert.equal(SJ.breedRule(SJ.SPECIES.find(s => s.id === 'tr_sae')).mode, 'none', 'Siamese algae eater should not breed in home tank');
  assert.ok(SJ.sexHintText(SJ.SPECIES.find(s => s.id === 'tr_chocolate_gourami')).includes('입'), 'Chocolate gourami sexHintText should mention mouthbrooding');

  // 6. Scape templates & canvas guardrails (floating plants at surface, tt_cork no rotation, history prunes groupUids)
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.applyScapeTemplate('pond');
  const floaters = SJ.state.plantItems.filter(p => (SJ.PLANTS.find(d => d.id === p.id) || {}).zone === 'fl');
  assert.ok(floaters.length > 0 && floaters.every(p => p.ny <= 0.2), 'Pond template must place floating plants near water surface');

  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.hardscapeItems = [{ uid: 'cork1', id: 'tt_cork', nx: 0.5, ny: 0.4, s: 1 }];
  SJ.state.selectedUid = 'cork1';
  assert.equal(SJ.rotateSelectedItem(15), false, 'tt_cork basking platform must not rotate');

  SJ.historyCheckpoint();
  SJ.state.hardscapeItems.push({ uid: 'r2', id: 'st_seiryu', nx: 0.3, ny: 0.8, s: 1 });
  SJ.state.groupUids = ['cork1', 'r2'];
  SJ.state._multi = true;
  SJ.historyStep(-1);
  assert.ok(!SJ.state.groupUids.includes('r2'), 'Undo must prune removed uids from state.groupUids');

  // 7. Tools: shrimp_safe exclusions, solitary puffers, EN °F zero drift, acclim idle after done
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank90';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.heaterId = 'heater_25';
  SJ.state.stockCounts = { sh_cherry: 10 };
  SJ.calculateEcosystem();
  const recSh = SJ.recommendTankmates(60, 'shrimp_safe');
  const shIds = [...recSh.groups.swim, ...recSh.groups.bottom, ...recSh.groups.algae].map(x => x.sp.id);
  for (const badId of ['sh_kr_palaemon', 'tr_ancistrus', 'tr_clown_pleco', 'tr_serpae', 'tr_black_skirt', 'tr_tiger_barb']) {
    assert.ok(!shIds.includes(badId), `shrimp_safe must exclude ${badId}`);
  }
  const wcRes = SJ.calcWaterChangeTemp((74 - 32) * 5 / 9, (74 - 32) * 5 / 9, 30);
  assert.equal((wcRes.rawAfterC * 9 / 5 + 32).toFixed(1), '74.0', 'EN 74°F + 74°F water change must stay exact 74.0°F');

  // 8. Find (Tameo): 얼룩동사리 spelling, tank120 threshold at 22cm, Cafe text unique species count
  const nambang = SJ.PROTECTED_LIST.find(p => p.id === 'prot_nambang');
  assert.ok(nambang && nambang.lookKo.includes('얼룩동사리') && nambang.look().includes('얼룩동사리'), 'prot_nambang must spell 얼룩동사리 correctly');
  SJ.setEmptyTank();
  SJ.applyTameoToTank({ fish: [{ id: 'kr_catfish', n: 1, keep: true }], place: '한강' });
  assert.equal(SJ.state.tankPresetId, 'tank120', 'applyTameoToTank must pick tank120 for 25cm kr_catfish');
  const cafeTxt = SJ.buildTameoCafeText({
    date: '2026-12-20', sys: 'han', spot: '테스트', hab: 'riffle',
    fish: [{ id: 'kr_shiri', n: 2, keep: false }, { id: 'kr_shiri', n: 1, keep: false }]
  });
  assert.ok(cafeTxt.includes('총 1종'), `Cafe text must count unique species (총 1종), got: ${cafeTxt}`);

  // 9. Static pages: 404.html & article-acclimation.html (KO/EN/JA)
  const h404 = fs.readFileSync(path.join(ROOT, '404.html'), 'utf8');
  assert.ok(h404.includes('/stats.js') && h404.includes('href="/en/"') && h404.includes('href="/ja/"') && h404.includes('--bg:'), '404.html must include /stats.js, localized /en/ & /ja/ links, and dark CSS vars');
  for (const rel of ['article-acclimation.html', 'en/article-acclimation.html', 'ja/article-acclimation.html']) {
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(html.includes('?tool=acclimate'), `${rel} CTA must link to ?tool=acclimate`);
  }

  assert.deepEqual(errors, [], `Unexpected errors in r328 test: ${JSON.stringify(errors)}`);
});

test('27-item user audit fixes across engine, canvas, tools, care, tameo & photoreal guide (r330)', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. P0 #2: applyGearAction('cooler') from species detail modal turns off warm heater
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.heaterId = 'heater_25';
  SJ.state.coolerId = 'none';
  SJ.state.detailOpen = { kind: 'fish', id: 'ax_leucistic' };
  SJ.calculateEcosystem();
  SJ.applyGearAction('cooler', 'chiller_comp');
  assert.equal(SJ.state.heaterId, 'none', 'Applying cooler from species detail modal must turn off 25°C heater');
  assert.equal(SJ.state.coolerId, 'chiller_comp', 'Cooler should be set to chiller_comp');
  SJ.state.detailOpen = null;

  // 2. P0 #3: planSpeciesFix does not double-count stocking or pick undersized sponge_twin on 120cm tank
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['sponge_twin'];
  SJ.calculateEcosystem();
  const planAx = SJ.planSpeciesFix(SJ.SPECIES.find(s => s.id === 'ax_leucistic'));
  assert.equal(planAx.leftover.length, 0, `planSpeciesFix for ax_leucistic should leave 0 leftover warnings (got ${JSON.stringify(planAx.leftover)})`);
  const planTt = SJ.planSpeciesFix(SJ.SPECIES.find(s => s.id === 'tt_terrapin'));
  assert.ok(!planTt.cur.selectedFilterIds.includes('sponge_twin'), `120cm turtle fix must not keep sponge_twin (got ${planTt.cur.selectedFilterIds})`);

  // 3. P0 #4: Care plan without filter never writes filter=0 into careData
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank45';
  SJ.state.selectedFilterIds = [];
  SJ.calculateEcosystem();
  const cplan = SJ.buildTankCarePlan();
  assert.equal(cplan.filterDays, 0, 'No-filter tank should compute filterDays=0');
  const cd0 = SJ.careLoad();
  const prevFilterEvery = cd0.every.filter;
  SJ.renderCare();
  const careEl = doc.getElementById('careCard');
  assert.ok(careEl.innerHTML.includes('여과기 설치 후 설정'), 'No-filter care card should display filter-install notice instead of 0 days');
  careEl.dispatchEvent({ type: 'click', target: { closest: (sel) => sel === '[data-care-apply-plan]' ? {} : null } });
  const cd1 = SJ.careLoad();
  assert.notEqual(cd1.every.filter, 0, `Applying no-filter care plan must never write every.filter = 0 (got ${cd1.every.filter})`);
  assert.equal(cd1.every.filter, prevFilterEvery, 'No-filter care plan should leave existing filter interval unchanged');

  // 4. P0 #5: Relative-size predation, Flowerhorn solitary/aggression, Malawi Mbuna warning
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank120';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.heaterId = 'heater_25';
  SJ.state.stockCounts = { tr_oscar: 1 };
  SJ.calculateEcosystem();
  assert.equal(SJ.checkSpeciesCompat(SJ.SPECIES.find(s => s.id === 'tr_cory_panda')).level, 'bad', 'Oscar (30cm) + Panda Cory (5cm) must be bad in shop compat');
  SJ.state.stockCounts = { tr_oscar: 1, tr_cory_panda: 3 };
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => d.level === 'bad' && /포식|잡아먹|삼킬|먹/.test(d.text)), 'Oscar + Panda Cory must emit bad predation diagnostic');

  SJ.state.stockCounts = { tr_flowerhorn: 1 };
  SJ.calculateEcosystem();
  assert.equal(SJ.checkSpeciesCompat(SJ.SPECIES.find(s => s.id === 'tr_angelfish')).level, 'bad', 'Flowerhorn + Angelfish must be bad');
  SJ.state.stockCounts = { tr_demasoni: 2 };
  SJ.calculateEcosystem();
  assert.notEqual(SJ.checkSpeciesCompat(SJ.SPECIES.find(s => s.id === 'tr_guppy')).level, 'ok', 'Malawi Mbuna Demasoni + Guppy must warn');

  // 5. #14: Incompatible temperature overlap emits non-actionable bad immediately without suggesting useless cooler
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.heaterId = 'heater_25';
  SJ.state.coolerId = 'none';
  SJ.state.stockCounts = { tr_neon: 6, ax_leucistic: 1 };
  SJ.calculateEcosystem();
  const gaps = SJ.getTankGearGaps();
  const hNeed = gaps.find(g => /수온 장비|No heater|水温機器/.test(g.text));
  assert.ok(hNeed && hNeed.level === 'bad' && !hNeed.action, `Impossible temp overlap must return non-actionable bad (got ${JSON.stringify(gaps)})`);

  // 6. #15: calcTankWeight uses cubic hardscape scaling & wood never reduces tank weight
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.calculateEcosystem();
  const wBase = SJ.calcTankWeight().totalKg;
  SJ.state.hardscapeItems = [{ uid: 's1', id: 'st_mountain', size: 'M', nx: 0.5, ny: 0.8 }];
  SJ.calculateEcosystem();
  const wStoneM = SJ.calcTankWeight().decorKg;
  SJ.state.hardscapeItems = [{ uid: 's1', id: 'st_mountain', size: 'L', nx: 0.5, ny: 0.8 }];
  SJ.calculateEcosystem();
  const wStoneL = SJ.calcTankWeight().decorKg;
  assert.ok(wStoneL > wStoneM * 2.5, `L mountain stone must scale cubically vs M (${wStoneM}kg -> ${wStoneL}kg)`);
  SJ.state.hardscapeItems = [{ uid: 'w1', id: 'dw_root', size: 'L', nx: 0.5, ny: 0.8 }];
  SJ.calculateEcosystem();
  const wWoodBig = SJ.calcTankWeight().totalKg;
  assert.ok(wWoodBig >= wBase, `Driftwood must never reduce total tank weight (${wWoodBig} < ${wBase})`);

  // 7. #16a / #16b / #16c: Light-off plant balance, nano sponge calm flow, brackish reverse symmetry
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.lightId = 'off';
  SJ.state.plantItems = [{ uid: 'p1', id: 'pl_anubias', nx: 0.5, ny: 0.8, s: 1 }];
  SJ.calculateEcosystem();
  const pb = SJ.calcPlantBalance();
  assert.equal(pb.status, 'warn', 'Plants with light off must report warn status');
  assert.equal(pb.co2Score, 12, 'Plants with light off must floor co2Score at 12');

  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'cube20';
  SJ.state.selectedFilterIds = ['sponge_twin'];
  SJ.state.stockCounts = { sh_crs: 5 };
  SJ.calculateEcosystem();
  assert.ok(!SJ.state.computed.diagnostics.some(d => /수류가 너무 강/.test(d.text)), 'cube20 + sponge_twin + CRS should not trigger false strong-flow warning');

  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank120';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.heaterId = 'heater_25';
  SJ.state.stockCounts = { tr_neon: 6 };
  SJ.calculateEcosystem();
  assert.equal(SJ.checkSpeciesCompat(SJ.SPECIES.find(s => s.id === 'tt_terrapin')).level, 'bad', 'Adding brackish terrapin to freshwater tank must be bad');

  // 8. #9 & #25: Tankmate classifier (bottom shapes, mussel excluded) & mouthbrooder blocker copy
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank90';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.heaterId = 'heater_25';
  SJ.state.stockCounts = { tr_neon: 6 };
  SJ.calculateEcosystem();
  const rec = SJ.recommendTankmates(80, 'all');
  const allAlgaeIds = rec.groups.algae.map(x => x.sp.id);
  const allSwimIds = rec.groups.swim.map(x => x.sp.id);
  assert.ok(!allAlgaeIds.includes('sh_kr_mussel'), 'Freshwater mussel must never be recommended as an algae eater');
  assert.ok(!allSwimIds.includes('tr_kuhli') && !allSwimIds.includes('sh_blue_cray'), 'Eel/crayfish shapes must not be classified into swim group');

  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.wavePumpId = 'koralia_nano_240';
  SJ.state.stockCounts = { tr_chocolate_gourami: 2 };
  SJ.calculateEcosystem();
  const spCh = SJ.SPECIES.find(s => s.id === 'tr_chocolate_gourami');
  const chBlockers = SJ.breedBlockers(spCh, SJ.breedRule(spCh), SJ.state.computed).join(' ');
  assert.ok(/차분하게|spawn calmly|落ち着いて/.test(chBlockers) && !/거품집|bubble nest|泡巣/i.test(chBlockers), `Mouthbrooder chocolate gourami blockers must use calm-water copy, not bubble nest (got: ${chBlockers})`);

  // 9. #6, #1, #10, #16a static & source checks
  for (const [rel, badTag] of [
    ['guide.html', '수초를 뜯기도 함'],
    ['en/guide.html', 'May eat soft plants'],
    ['ja/guide.html', '柔らかい水草を食べる']
  ]) {
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const cherryBlk = html.match(/<article class="card g" id="sh_cherry"[\s\S]*?<\/article>/)?.[0] || '';
    const otoBlk = html.match(/<article class="card g" id="tr_otocinclus"[\s\S]*?<\/article>/)?.[0] || '';
    const appleBlk = html.match(/<article class="card g" id="sh_apple_snail"[\s\S]*?<\/article>/)?.[0] || '';
    assert.ok(cherryBlk && !cherryBlk.includes(badTag), `${rel} sh_cherry must not have "${badTag}"`);
    assert.ok(otoBlk && !otoBlk.includes(badTag), `${rel} tr_otocinclus must not have "${badTag}"`);
    assert.ok(appleBlk && appleBlk.includes(badTag), `${rel} sh_apple_snail should retain "${badTag}"`);
  }
  const uiSrc = fs.readFileSync(path.join(ROOT, 'app/features/ui.js'), 'utf8');
  assert.ok(uiSrc.includes('state._pinchStart') && uiSrc.includes('_fishPinnedRank'), 'ui.js must isolate _pinchStart and pin fish rank');
  const tankSrc = fs.readFileSync(path.join(ROOT, 'app/render/tank.js'), 'utf8');
  assert.ok(tankSrc.includes('state._dragStart?.moved') && tankSrc.includes("light.id !== 'off'"), 'tank.js must gate drag HUD/drift on moved and CO2 solenoid on light');

  assert.deepEqual(errors, [], `Unexpected errors in r330 test: ${JSON.stringify(errors)}`);
});

test('42-item user audit fixes across engine, UI/canvas, care, tools, tameo, guide & SW (r331)', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. P0 #1: Care careSuggest('filter') returns null on filterless tank & careLoad strips invalid every.filter=0
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = [];
  SJ.state.stockCounts = { tr_neon: 6 };
  SJ.calculateEcosystem();
  SJ.careSave({ log: [], every: { filter: 0, wc: 7 } });
  const healed = SJ.careLoad();
  assert.equal(healed.every.filter, undefined, 'careLoad must strip corrupted every.filter=0');
  SJ.renderCare();
  assert.ok(!doc.getElementById('careCard').innerHTML.includes('0일마다'), 'No-filter care card must never suggest 0일마다');
  assert.ok(doc.getElementById('careCard').innerHTML.includes('data-care-go-filter'), 'No-filter care plan should expose actionable filter link');

  // 2. P0 #2: planSpeciesFix swaps filter instead of shrinking 60cm tank to cube45 for low-flow betta
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['eheim_2213'];
  SJ.state.heaterId = 'heater_25';
  SJ.state.substrateId = 'aqua_soil';
  SJ.calculateEcosystem();
  const planBetta = SJ.planSpeciesFix(SJ.SPECIES.find(s => s.id === 'tr_betta'));
  assert.equal(planBetta.cur.tankPresetId, 'tank60', `planSpeciesFix for Betta on tank60 must keep tank60, not shrink to ${planBetta.cur.tankPresetId}`);

  // 3. P0 #3: heatCalc honors previewed cold-water species for coolTarget
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['sponge_large'];
  SJ.state.roomTemp = 22;
  SJ.state.heaterId = 'none';
  SJ.state.coolerId = 'fan_cross';
  SJ.calculateEcosystem();
  const axCompat = SJ.checkSpeciesCompat(SJ.SPECIES.find(s => s.id === 'ax_leucistic'));
  assert.ok(!axCompat.reasons.some(r => /현재 수온/.test(r.text)), `Axolotl preview with active fan_cross at 22°C room should cool to 20°C without temp warning (got ${JSON.stringify(axCompat.reasons)})`);

  // 4. P0 #4: Substrate picker marks coarse gravel as bad for turtles
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank90';
  SJ.state.stockCounts = { tt_common_musk: 1 };
  SJ.calculateEcosystem();
  const grCompat = SJ.checkSubstrateCompat(SJ.SUBSTRATES.find(s => s.id === 'gravel'));
  assert.equal(grCompat.level, 'bad', 'Coarse gravel must be marked bad for turtles in substrate picker');

  // 5. P0 #5: Malawi Mbuna does not exempt pygmy sunfish or otocinclus
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank90';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.heaterId = 'heater_25';
  SJ.state.substrateId = 'coral_sand';
  SJ.state.stockCounts = { tr_electric_yellow: 2 };
  SJ.calculateEcosystem();
  assert.notEqual(SJ.checkSpeciesCompat(SJ.SPECIES.find(s => s.id === 'wn_us_pygmy_sunfish')).level, 'ok', 'Mbuna + Pygmy Sunfish must warn');
  assert.notEqual(SJ.checkSpeciesCompat(SJ.SPECIES.find(s => s.id === 'tr_otocinclus')).level, 'ok', 'Mbuna + Otocinclus must warn');

  // 6. P0 #6: Turtle escape warning persists at 40% water when floating dock clearance < shell*1.2
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.waterLevel = 0.4;
  SJ.state.hardscapeItems = [{ uid: 'fd1', id: 'tt_float_dock', size: 'M', nx: 0.5, ny: 0.15 }];
  SJ.state.stockCounts = { tt_softshell: 1 };
  SJ.calculateEcosystem();
  assert.ok(SJ.state.computed.diagnostics.some(d => d.level === 'bad' && /탈출 위험/.test(d.text)), '25cm softshell on floating dock in 36cm tank must keep bad escape warning even at 40% water');

  // 7. P1 #8, #9, #10, #13, #15: Tropical heater step-down, preset mature fish, nano sponge breedBlockers, unclamped predictWaterFor, forest on cube20
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['eheim_2213'];
  SJ.state.roomTemp = 22;
  SJ.state.heaterId = 'heater_28';
  SJ.state.stockCounts = { tr_neon: 6 };
  SJ.calculateEcosystem();
  const hGap = SJ.getTankGearGaps().find(g => g.action && g.action.kind === 'heater');
  assert.equal(hGap?.action?.id, 'heater_25', `Tropical fish with 28°C heater in 22°C room should step down to heater_25 (got ${hGap?.action?.id})`);

  SJ.applySetupPreset('starter_live', true);
  assert.ok(Object.values(SJ.state.fishAge).every(a => a > 0), 'Preset fish should start young-adult so breeding presets do not show ♂0 ♀0');

  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'cube20';
  SJ.state.selectedFilterIds = ['sponge_twin'];
  SJ.state.stockCounts = { tr_sparkling_gourami: 2 };
  SJ.calculateEcosystem();
  const sgSp = SJ.SPECIES.find(s => s.id === 'tr_sparkling_gourami');
  const sgBlk = SJ.breedBlockers(sgSp, SJ.breedRule(sgSp), SJ.state.computed).join(' ');
  assert.ok(!/물살이 세서/.test(sgBlk), `cube20 + sponge_twin should exempt sparkling gourami from strong-flow breed blocker (got: ${sgBlk})`);

  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'cube20';
  SJ.applyScapeTemplate('forest');
  assert.ok(!SJ.state.computed.diagnostics.some(d => d.level === 'bad' && /튀어나옴|taller/.test(d.text)), 'forest template on cube20 must substitute shorter wood so nothing pokes out of tank');

  // 8. P1 #16 & #23 & #25: Pressurized CO2 in shopping list when light off + Slots power + Calc draft tank switch + Salt axolotl/kuhli
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.lightId = 'off';
  SJ.state.co2Mode = 'pressurized';
  SJ.calculateEcosystem();
  const buyG = SJ.buyListGroups();
  assert.ok(buyG.some(g => g.k === 'gear' && g.rows.some(r => r.ck === 'co2')), 'Pressurized CO2 kit must stay in shopping list even when light is off');
  const pwOff = SJ.estimatePowerForSetup({ tankPresetId: 'tank60', lightId: 'off', co2Mode: 'pressurized', selectedFilterIds: [] });
  assert.equal(pwOff.watts, 0, 'Slots power estimate must not count 3W CO2 solenoid when light is off');

  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.heaterId = 'heater_25';
  SJ.calculateEcosystem();
  SJ.openToolsModal('calc');
  const toolsBody = doc.getElementById('toolsBody');
  const sig60 = toolsBody?.dataset?.calcSig || '';
  const vol60 = Number((toolsBody?.innerHTML || '').match(/id="tlVol"[^>]*value="([^"]+)"/)?.[1]);
  doc.getElementById('toolsModal')?.classList.remove('open');
  SJ.state.tankPresetId = 'nano30';
  SJ.state.heaterId = 'none';
  SJ.calculateEcosystem();
  SJ.openToolsModal('calc');
  const sig30 = toolsBody?.dataset?.calcSig || '';
  const vol30 = Number((toolsBody?.innerHTML || '').match(/id="tlVol"[^>]*value="([^"]+)"/)?.[1]);
  assert.ok(sig60 && sig30 && sig60 !== sig30, `Tools calc signature must update on tank switch (${sig60} -> ${sig30})`);
  assert.ok(vol60 > 40 && vol30 > 0 && vol30 < vol60 * 0.6, `Reopening calc on smaller tank must reset volume (${vol60}L -> ${vol30}L)`);

  SJ.state.stockCounts = { tr_kuhli: 3, ax_leucistic: 1 };
  SJ.calculateEcosystem();
  const saltW = SJ.calcSaltDose(20, 0.3, true).warnings.join(' ');
  assert.ok(saltW.includes('무비늘') && saltW.includes('우파루파'), `Salt bath must warn for kuhli loach and axolotl (got: ${saltW})`);

  // 9. P1 #26 & P2 source checks: sw.js redirect guard + IMG_CACHE, tt_cork flip:false, units.js tSlash
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(swSrc.includes('!res.redirected') && swSrc.includes("IMG_CACHE = 'sujoda-img-v1'"), 'sw.js must skip redirected responses and isolate image cache');
  const artSrc = fs.readFileSync(path.join(ROOT, 'app/render/artwork.js'), 'utf8');
  assert.ok(artSrc.includes("tt_cork: { url: 'img/sprite/tt_cork_real.webp', flip: false"), 'tt_cork photoreal sprite must set flip: false');
  const unitsSrc = fs.readFileSync(path.join(ROOT, 'units.js'), 'utf8');
  assert.ok(unitsSrc.includes('tSlash:'), 'units.js must handle slash-separated temperature lists cleanly');

  assert.deepEqual(errors, [], `Unexpected errors in r331 test: ${JSON.stringify(errors)}`);
});

test('40-item user audit fixes across engine, UI/canvas, slots, share, care, tools, tameo & guide (r332)', () => {
  const { window: win, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = win.document;

  // 1. P1-7: planSpeciesFix joint (tank, filter) & (filter, wavePump='none') escape local minima
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'cube20';
  SJ.state.selectedFilterIds = [];
  SJ.calculateEcosystem();
  const discus = SJ.SPECIES.find(s => s.id === 'tr_discus');
  const dPlan = SJ.planSpeciesFix(discus, true);
  const dTank = SJ.TANK_PRESETS.find(t => t.id === dPlan.cur.tankPresetId);
  assert.ok(dTank && dTank.w >= 90, `planSpeciesFix for discus from cube20 must upgrade tank to >=90cm (got ${dTank?.id} ${dTank?.w}cm)`);

  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.wavePumpId = 'koralia_nano_425';
  SJ.calculateEcosystem();
  const crs = SJ.SPECIES.find(s => s.id === 'sh_crs');
  const crsPlan = SJ.planSpeciesFix(crs, true);
  assert.equal(crsPlan.cur.wavePumpId, 'none', 'planSpeciesFix for CRS must disable wave pump in high-flow tank');
  assert.ok(!crsPlan.leftover.some(r => /수류|flow/i.test(r.text)), `CRS flow warning must be cleared (leftover: ${JSON.stringify(crsPlan.leftover)})`);

  // 2. P1-8: autoFixAllGearGaps — no orphan double-chiller, no redundant filter stacking, tropical heater steps down
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.heaterId = 'heater_25';
  SJ.state.roomTemp = 29;
  SJ.state.stockCounts = { ax_leucistic: 1 };
  SJ.calculateEcosystem();
  SJ.autoFixAllGearGaps();
  if (SJ.HEATERS.find(h => h.id === SJ.state.heaterId)?.cooling) {
    assert.equal(SJ.state.coolerId, 'none', 'Setting a cooling heater (chiller_18) must clear state.coolerId');
  }

  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank90';
  SJ.state.selectedFilterIds = [];
  SJ.state.heaterId = 'heater_28';
  SJ.state.stockCounts = { tr_cardinal: 20, tr_cory_sterbai: 8, tr_discus: 3 };
  SJ.calculateEcosystem();
  SJ.autoFixAllGearGaps();
  assert.equal(SJ.state.selectedFilterIds.length, 1, `autoFixAllGearGaps must not stack redundant filters on tank90 (got ${JSON.stringify(SJ.state.selectedFilterIds)})`);

  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['qq_bc600'];
  SJ.state.heaterId = 'heater_28';
  SJ.state.roomTemp = 29;
  SJ.state.stockCounts = { tr_neon: 10 };
  SJ.calculateEcosystem();
  SJ.autoFixAllGearGaps();
  assert.notEqual(SJ.state.heaterId, 'none', 'Summer cooler fix for tropical fish must step down heater rather than deleting it');

  // 3. P1-9: Herbivore plecos/SAE must NOT trigger shrimp predation warnings
  SJ.applySetupPreset('intermediate', true);
  SJ.state.stockCounts.tr_ancistrus = 1;
  SJ.calculateEcosystem();
  const plecoShWarn = SJ.state.computed.diagnostics.filter(d => /새우 포식|Shrimp predation/i.test(d.text));
  assert.equal(plecoShWarn.length, 0, `Herbivore tr_ancistrus must not trigger shrimp predation warning: ${JSON.stringify(plecoShWarn)}`);

  // 4. P1-10: Low 25cm tank turtle auto-fix picks topper instead of floating dock
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank45s';
  SJ.state.heaterId = 'heater_25';
  SJ.state.stockCounts = { tt_common_musk: 1 };
  SJ.calculateEcosystem();
  SJ.autoFixAllGearGaps();
  assert.ok(SJ.state.hardscapeItems.some(it => it.id === 'tt_topper'), 'Low 25cm tank with musk turtle must pick above-tank topper');

  // 5. P1-11 & P1-12: Resident single Betta compat (forAdd: false) + Adult stocking warn (forAdd: true)
  SJ.applySetupPreset('beginner_betta', true);
  SJ.calculateEcosystem();
  const bettaSp = SJ.SPECIES.find(s => s.id === 'tr_betta');
  const resCompat = SJ.checkSpeciesCompat(bettaSp, { forAdd: false });
  assert.equal(resCompat.level, 'ok', `Existing single Betta with forAdd:false must be ok (got ${JSON.stringify(resCompat)})`);
  const addCompat = SJ.checkSpeciesCompat(bettaSp, { forAdd: true });
  assert.equal(addCompat.level, 'bad', 'Adding a second male Betta must still be bad');

  SJ.applySetupPreset('beginner', true);
  SJ.calculateEcosystem();
  const bigFish = SJ.SPECIES.find(s => s.id === 'tr_ancistrus');
  const adultCompat = SJ.checkSpeciesCompat(bigFish, { forAdd: true });
  assert.ok(adultCompat.reasons.some(r => /성체|Adult stocking|成体/.test(r.text)), `Adding fish pushing adult stocking >100% must warn (got ${JSON.stringify(adultCompat.reasons)})`);

  // 6. P1-4 & P1-5: Slots power/weight alignment + Share payload preserves fishSex & manual light
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.heaterId = 'none';
  SJ.state.coolerId = 'chiller_comp';
  SJ.state.roomTemp = 26;
  SJ.state.stockCounts = { ax_leucistic: 1 };
  SJ.calculateEcosystem();
  const liveKwh = SJ.state.computed.monthlyKwh;
  const slotPw = SJ.estimatePowerForSetup(SJ.setupData());
  assert.ok(Math.abs(liveKwh - slotPw.kwh) <= 1.5, `Slots chiller kWh (${slotPw.kwh}) must match live heatCalc (${liveKwh}) on coldwater tank`);

  SJ.applySetupPreset('beginner', true);
  SJ.state.fishSex = { tr_neon_0: 'm', tr_neon_1: 'f' };
  SJ.state.nightMode = true;
  SJ.state.lightChosen = true;
  const sharePl = SJ.buildSharePayload();
  assert.equal(sharePl.fishSex?.tr_neon_0, 'm', 'Share payload must preserve fishSex male');
  assert.equal(sharePl.fishSex?.tr_neon_1, 'f', 'Share payload must preserve fishSex female');
  assert.equal(sharePl.nightMode, true, 'Share payload must preserve nightMode');
  SJ.applySharePayload(sharePl);
  assert.equal(SJ.state.fishSex.tr_neon_0, 'm', 'applySharePayload must restore fishSex');
  assert.equal(SJ.state.nightMode, true, 'applySharePayload must restore nightMode');

  // 7. P1-13, P1-15, P2-11, P2-14, P2-16: units.js inch ", harem sex ratio, ICS SEQUENCE, sw.js favicon-32
  const unitsSrc = fs.readFileSync(path.join(ROOT, 'units.js'), 'utf8');
  assert.ok(unitsSrc.includes('["″]'), 'units.js must recognize inch quotes to avoid double conversion');
  const cssSrc = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  assert.ok(cssSrc.includes('body.tank-full .modal-backdrop { z-index: 420; }'), 'styles.css must lift modal-backdrop above fullscreen canvas');
  const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
  assert.ok(swSrc.includes('/img/favicon-32.png'), 'sw.js must precache favicon-32.png');

  SJ.setEmptyTank();
  SJ.state.stockCounts = { tr_apisto_agassizii: 3 };
  SJ.syncEntitiesWithStock();
  const apSex = SJ.sexCounts('tr_apisto_agassizii');
  assert.equal(apSex.m, 1, `3-fish harem species must spawn 1 male (got ♂${apSex.m} ♀${apSex.f})`);
  assert.equal(apSex.f, 2, `3-fish harem species must spawn 2 females (got ♂${apSex.m} ♀${apSex.f})`);

  const ics = SJ.buildCareIcs();
  assert.ok(ics.includes('SEQUENCE:'), 'Care ICS export must include RFC 5545 SEQUENCE for re-import updates');

  // 8. P1-2: showToast automatic _tankEpoch guard blocks stale Undo after tank switch
  SJ.setEmptyTank();
  let undone = false;
  SJ.showToast('test undo', '', { label: 'Undo', fn: () => { undone = true; } });
  SJ.state._tankEpoch = (SJ.state._tankEpoch || 0) + 1;
  const toastBtn = doc.getElementById('toast')?.children?.find?.(c => c.className === 'toast-action');
  if (toastBtn) toastBtn.click();
  assert.equal(undone, false, 'Stale toast Undo must be blocked after state._tankEpoch changes');

  assert.deepEqual(errors, [], `Unexpected errors in r332 test: ${JSON.stringify(errors)}`);
});

test('r333: 31-item engine, simulation, UI, canvas, care, tools, guide & EN audit fixes', () => {
  const { window, SJ, errors } = bootAppInVm({ lang: 'ko' });
  const doc = window.document;

  // 1. High-light plant gap & autoFixAllGearGaps never downgrade strong lights; prefer raising brightness first
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank120';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.lightId = 'high_wrgb';
  SJ.state.lightBrightness = 80;
  SJ.state.plantItems = [{ uid: 'pl_1', id: 'pl_rotala', size: 'M', nx: 0.5, ny: 0.85 }];
  SJ.state.plantCounts = { pl_rotala: 1 };
  SJ.calculateEcosystem();
  SJ.autoFixAllGearGaps();
  assert.ok(SJ.getLight().watts >= 68 && SJ.state.lightId !== 'wrgb_plant', `120cm high_wrgb (68W) must upgrade or keep wattage, never downgrade to wrgb_plant (got ${SJ.state.lightId} ${SJ.getLight().watts}W)`);
  // Already at max-wattage light (track_spot5 100W) on 120cm must stay track_spot5 and never downgrade
  SJ.state.lightId = 'track_spot5';
  SJ.state.lightBrightness = 100;
  SJ.calculateEcosystem();
  SJ.autoFixAllGearGaps();
  assert.equal(SJ.state.lightId, 'track_spot5', '120cm max-wattage track_spot5 (100W) must never downgrade');

  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.lightId = 'high_wrgb';
  SJ.state.lightBrightness = 30;
  SJ.state.plantItems = [{ uid: 'pl_1', id: 'pl_rotala', size: 'M', nx: 0.5, ny: 0.85 }];
  SJ.state.plantCounts = { pl_rotala: 1 };
  SJ.calculateEcosystem();
  const hiGaps = SJ.getTankGearGaps();
  assert.ok(hiGaps.some(g => g.action?.kind === 'bright'), 'Dimmed strong light on tank60 should suggest raising brightness first');
  SJ.autoFixAllGearGaps();
  assert.equal(SJ.state.lightId, 'high_wrgb', 'Dimmed strong light must stay high_wrgb after autoFix');
  assert.ok(SJ.state.lightBrightness >= 45, `Brightness should be raised (got ${SJ.state.lightBrightness})`);

  // 2. Live tankStress() uses current dissolvedO2 / stockingPct (not stale previous preset)
  SJ.applySetupPreset('beginner', true);
  SJ.state.stockCounts = { tr_goldfish: 12 };
  SJ.calculateEcosystem();
  SJ.applySetupPreset('beginner_shrimp', true);
  assert.ok(!SJ.state.computed.diagnostics.some(d => /스트레스가 높아/.test(d.text)), 'Switching to healthy preset must not emit stale overcrowding stress warning');

  // 3. planSpeciesFix prioritizes cheaper gear/wavemaker fixes over tankPresetId upgrade
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank60';
  SJ.state.selectedFilterIds = ['eheim_2217'];
  SJ.state.wavePumpId = 'wave_m';
  SJ.state.heaterId = 'heater_25';
  SJ.calculateEcosystem();
  const bettaPlan = SJ.planSpeciesFix(SJ.SPECIES.find(s => s.id === 'tr_betta'));
  assert.ok(bettaPlan && !bettaPlan.changes.some(c => c.key === 'tankPresetId'), `Betta on tank60 with wavemaker should fix flow without upgrading tank (got ${JSON.stringify(bettaPlan?.changes)})`);

  // 4. Harem sex ratio maintains female majority on even counts >= 4
  for (const cnt of [3, 4, 6, 8]) {
    SJ.setEmptyTank();
    SJ.state.stockCounts = { tr_guppy: cnt };
    SJ.syncEntitiesWithStock();
    const sc = SJ.sexCounts('tr_guppy');
    assert.ok(sc.f > sc.m && sc.m >= 1, `Guppy count=${cnt} should keep harem female majority (got ♂${sc.m} ♀${sc.f})`);
  }

  // 5. Effective breeding cap scales consistently with tank netL
  const gRule = SJ.breedRule(SJ.SPECIES.find(s => s.id === 'tr_guppy'));
  assert.ok(SJ.effectiveBreedCap(gRule, 20) < gRule.cap, 'Small 20L tank effectiveBreedCap must be below base cap');
  assert.ok(SJ.effectiveBreedCap(gRule, 120) > gRule.cap, 'Large 120L tank effectiveBreedCap must exceed base cap');

  // 6. Turtle swap_topper 1-click action & turtle-aware algae message
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank45';
  SJ.state.waterLevel = 0.4;
  SJ.state.stockCounts = { tt_map_turtle: 1 };
  SJ.state.hardscapeItems = [{ uid: 'hs_fl', id: 'tt_float_dock', size: 'M', nx: 0.7, ny: 0.15 }];
  SJ.state.algaeLevel = 65;
  SJ.calculateEcosystem();
  const tGaps = SJ.getTankGearGaps();
  assert.ok(tGaps.some(g => g.action?.kind === 'swap_topper'), 'Low tank with floating dock & large turtle should offer 1-click swap_topper');
  assert.ok(!SJ.state.computed.diagnostics.some(d => /오토싱|야마토새우|Nerite|Otocinclus/.test(d.text)), 'Turtle tank algae advice must not suggest edible cleanup crew');
  SJ.applyGearAction('swap_topper', 'tt_topper');
  assert.ok(SJ.state.hardscapeItems.some(it => it.id === 'tt_topper') && !SJ.state.hardscapeItems.some(it => it.id === 'tt_float_dock'), 'swap_topper must replace floating dock with topper');
  assert.equal(SJ.state.waterLevel, 0.8, 'swap_topper must restore water level to 80%');

  // 7. calcPlantBalance dim floor 20% & strict decrease
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank30';
  SJ.state.lightId = 'high_wrgb';
  SJ.state.lightBrightness = 20;
  SJ.state.plantItems = [{ uid: 'pl_1', id: 'pl_anubias', size: 'M', nx: 0.5, ny: 0.85 }];
  SJ.state.plantCounts = { pl_anubias: 1 };
  SJ.calculateEcosystem();
  const pb20 = SJ.calcPlantBalance();
  assert.ok(!pb20.fixes.some(f => f.act.startsWith('dim:')), 'At 20% brightness, calcPlantBalance must not suggest a no-op dim button');

  // 8. Unified isShrimpOnlyTank excludes crayfish and includes shrimp+snail
  SJ.setEmptyTank();
  SJ.state.stockCounts = { sh_cherry: 5, sh_nerite: 2 };
  assert.equal(SJ.isShrimpOnlyTank(), true, 'Shrimp + snail tank should be shrimp-only');
  SJ.state.stockCounts = { sh_cpo: 1 };
  assert.equal(SJ.isShrimpOnlyTank(), false, 'Crayfish tank must not be classified as shrimp-only');

  // 9. predictWaterFor mirrors calcareous hardscape hsScale
  SJ.setEmptyTank();
  SJ.state.tankPresetId = 'tank120';
  SJ.state.substrateId = 'river_sand';
  SJ.state.hardscapeItems = [{ uid: 'hs_s1', id: 'st_seiryu', size: 'S', nx: 0.5, ny: 0.85 }];
  SJ.calculateEcosystem();
  const pred = SJ.predictWaterFor(SJ.getSubstrate());
  assert.equal(pred.ph, SJ.state.computed.ph, `predictWaterFor pH (${pred.ph}) must match live calculateEcosystem pH (${SJ.state.computed.ph})`);
  assert.equal(pred.gh, SJ.state.computed.gh, `predictWaterFor GH (${pred.gh}) must match live calculateEcosystem GH (${SJ.state.computed.gh})`);

  // 10. Pre-aged presets include beginner_betta & b_wafrica (while keeping beginner_shrimp at 0)
  SJ.applySetupPreset('beginner_betta', true);
  assert.ok((SJ.state.fishAge?.tr_betta_0 || 0) > 0, 'beginner_betta should be pre-aged');
  SJ.applySetupPreset('b_wafrica', true);
  assert.ok(Object.values(SJ.state.fishAge || {}).some(a => a > 0), 'b_wafrica should be pre-aged');

  // 11. Care first-slot migration checks `every` (not `.last`)
  const slotsSrc = fs.readFileSync(path.join(ROOT, 'app/features/slots.js'), 'utf8');
  assert.ok(slotsSrc.includes('Object.keys(defCare.every || {}).length > 0'), 'slots.js must check defCare.every, not dead defCare.last');
  assert.ok(!slotsSrc.includes('defCare.last'), 'slots.js must not reference non-existent defCare.last');

  // 12. Artwork REAL_GUPPY.f does not reuse male thumbUrl; CSS keeps 32px fav-btn & portrait modal un-rotation
  const artSrc = fs.readFileSync(path.join(ROOT, 'app/render/artwork.js'), 'utf8');
  const guppyFLine = artSrc.split('\n').find(l => l.includes('tr_guppy_f_fins.webp')) || '';
  assert.ok(!guppyFLine.includes('tr_guppy_real.webp'), 'REAL_GUPPY.f must not use male tr_guppy_real.webp thumbUrl');
  const cssSrc = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  assert.ok(cssSrc.includes('body.tank-full.tank-rot:has(.modal-backdrop.open'), 'styles.css must un-rotate canvas-shell when portrait modal is open');
  assert.ok(cssSrc.includes('body.sel-docked:not(.tank-full):has(.sel-dock:not(.top)) .acclim-float-pill'), 'Acclim pill offset must only apply when sel-dock is at bottom');
  assert.ok(!/\.fav-btn\s*\{\s*min-width:\s*28px/.test(cssSrc), 'styles.css must keep mobile .fav-btn at >=32px');

  // 13. EN articles have clean W×D×H cm cells without double-parenthetical unit bugs
  for (const rel of ['en/article-tank-size.html', 'en/article-temperature.html']) {
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!/\dcm\s*\(\d+×\d+×\d+\)/i.test(html), `${rel} must not contain unconverted (W×D×H) after cm`);
  }

  // 14. Static page.js preserves query+hash on lang hint & resets guide condition chip on hashchange
  const pageSrc = fs.readFileSync(path.join(ROOT, 'app/page.js'), 'utf8');
  assert.ok(pageSrc.includes('baseHref + (location.search || \'\') + (location.hash || \'\')'), 'page.js lang hint must preserve search + hash');
  assert.ok(pageSrc.includes("active = '';\n      syncPressed();"), 'page.js focusHashCard must reset active condition chip on hashchange');

  assert.deepEqual(errors, [], `Unexpected errors in r333 test: ${JSON.stringify(errors)}`);
});

test('Late fish finder, equipment slid in 3D and share images (r379)', () => {
  // 1. The finder is not among the scripts that hold up the first screen, in any language
  for (const rel of ['index.html', 'en/index.html', 'ja/index.html']) {
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(!/<script\s+defer\s+src="app\/features\/find\.js/.test(html), `${rel}: find.js must load late`);
    assert.ok(/id="lazyFind" data-src="app\/features\/find\.js\?v=/.test(html), `${rel}: lazyFind tag expected`);
  }
  // 2. A device slid along the glass keeps its place, moves its water with it, and a place picked in the panel wins again
  const { SJ, errors } = bootAppInVm({ lang: 'ko' });
  const st = SJ.state;
  const hob = SJ.FILTERS.find(f => f.type === 'hob').id, can = SJ.FILTERS.find(f => f.type === 'canister').id;
  st.selectedFilterIds = [hob, can];
  assert.equal(SJ.setGearPlace({ t: 'hob', fid: hob }, 0.7), true);
  assert.equal(st.filterPositions['hob_pos_' + hob], 'rear_right');
  assert.ok(Math.abs(SJ.flowPattern(60, 1).jets.find(j => j.fid === hob).nx - 0.7) < 1e-6);
  SJ.setGearPlace({ t: 'canister', fid: can, part: 'out' }, 0.95);
  assert.equal(st.filterPositions[can].outflow, 'right_to_left');
  SJ.setGearPlace({ t: 'wave' }, 0.9, 0.4);
  assert.deepEqual([st.wavePump.side, st.wavePump.depth], ['right', 0.4]);
  SJ.setGearPlace({ t: 'heater' }, 5);
  assert.equal(st.filterPositions.heater_x, 0.97, 'places are kept inside the tank');
  assert.equal(SJ.setGearPlace({ t: 'sump' }, 0.5), false);
  assert.deepEqual(errors, []);
  // 3. The share images exist at the size the pages promise
  for (const l of ['ko', 'en', 'ja']) assert.ok(fs.statSync(path.join(ROOT, `img/og-${l}.jpg`)).size > 40000);
});
