import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT } from './helpers/runtime-harness.mjs';

const require = createRequire(import.meta.url);
const { I18N } = require(path.join(ROOT, 'app/data/i18n.js'));
const equipment = require(path.join(ROOT, 'app/data/equipment.js'));
const life = require(path.join(ROOT, 'app/data/life.js'));
const { SETUP_PRESETS, PRESET_GROUPS } = require(path.join(ROOT, 'app/data/presets.js'));

function assertUniqueIds(list, label) {
  const seen = new Set();
  for (const item of list) {
    assert.ok(item.id && typeof item.id === 'string', `${label}: missing string id`);
    assert.ok(!seen.has(item.id), `${label}: duplicate id "${item.id}"`);
    seen.add(item.id);
    assert.ok(item.name && item.name.ko && item.name.en && item.name.ja, `${label} "${item.id}": missing ko/en/ja name`);
  }
  return seen;
}

test('I18N dictionary has complete ko/en/ja key parity', () => {
  const koKeys = Object.keys(I18N.ko).sort();
  assert.ok(koKeys.length > 50, 'Expected rich I18N dictionary');
  for (const lang of ['en', 'ja']) {
    const missing = koKeys.filter(k => I18N[lang][k] === undefined);
    assert.deepEqual(missing, [], `I18N.${lang} missing keys: ${missing.join(', ')}`);
  }
});

test('Equipment catalogs have valid, unique entries', () => {
  assert.ok(equipment.TANK_PRESETS.length >= 24);
  assertUniqueIds(equipment.TANK_PRESETS, 'TANK_PRESETS');
  assertUniqueIds(equipment.SUBSTRATES, 'SUBSTRATES');
  assertUniqueIds(equipment.FILTERS, 'FILTERS');
  assertUniqueIds(equipment.HEATERS, 'HEATERS');
  assertUniqueIds(equipment.LIGHTS, 'LIGHTS');
  assertUniqueIds(equipment.WAVE_PUMPS, 'WAVE_PUMPS');
  assertUniqueIds(equipment.AIR_PUMPS, 'AIR_PUMPS');
  assertUniqueIds(equipment.BASK_LAMPS, 'BASK_LAMPS');
});

test('Life catalogs (226 species, 81 plants, 39 hardscapes) have valid ranges and names', () => {
  assert.equal(life.SPECIES.length, 226);
  assert.equal(life.PLANTS.length, 81);
  assert.equal(life.HARDSCAPES.length, 39);

  assertUniqueIds(life.HARDSCAPES, 'HARDSCAPES');
  assertUniqueIds(life.PLANTS, 'PLANTS');
  const speciesIds = assertUniqueIds(life.SPECIES, 'SPECIES');

  for (const sp of life.SPECIES) {
    assert.ok(Array.isArray(sp.temp) && sp.temp.length === 2 && sp.temp[0] <= sp.temp[1], `Species ${sp.id}: invalid temp (${JSON.stringify(sp.temp)})`);
    assert.ok(Array.isArray(sp.ph) && sp.ph.length === 2 && sp.ph[0] <= sp.ph[1], `Species ${sp.id}: invalid ph (${JSON.stringify(sp.ph)})`);
    assert.ok(sp.sizeCm > 0 && sp.sizeCm < 200, `Species ${sp.id}: invalid sizeCm (${sp.sizeCm})`);
  }

  for (const sid of Object.keys(life.FISH_MIN_W)) {
    assert.ok(speciesIds.has(sid), `FISH_MIN_W references unknown species "${sid}"`);
  }
});

test('All 30 SETUP_PRESETS reference valid tank, substrate, gear, hardscape, plant, and species IDs', () => {
  assert.equal(SETUP_PRESETS.length, 30);
  const tankIds = new Set(equipment.TANK_PRESETS.map(x => x.id));
  const subIds = new Set(equipment.SUBSTRATES.map(x => x.id));
  const filterIds = new Set(equipment.FILTERS.map(x => x.id));
  const heaterIds = new Set(equipment.HEATERS.map(x => x.id));
  const lightIds = new Set(equipment.LIGHTS.map(x => x.id));
  const airIds = new Set(equipment.AIR_PUMPS.map(x => x.id));
  const baskIds = new Set(equipment.BASK_LAMPS.map(x => x.id));
  const hardIds = new Set(life.HARDSCAPES.map(x => x.id));
  const plantIds = new Set(life.PLANTS.map(x => x.id));
  const speciesIds = new Set(life.SPECIES.map(x => x.id));
  const groupIds = new Set(PRESET_GROUPS.map(g => g.id));

  const seenPresetIds = new Set();
  for (const p of SETUP_PRESETS) {
    assert.ok(!seenPresetIds.has(p.id), `Duplicate preset id ${p.id}`);
    seenPresetIds.add(p.id);
    assert.ok(groupIds.has(p.group || 'fish'), `Preset ${p.id}: invalid group ${p.group}`);
    assert.ok(tankIds.has(p.cfg.tankPresetId), `Preset ${p.id}: unknown tank ${p.cfg.tankPresetId}`);
    assert.ok(subIds.has(p.cfg.substrateId), `Preset ${p.id}: unknown substrate ${p.cfg.substrateId}`);
    for (const fid of p.cfg.selectedFilterIds) {
      assert.ok(filterIds.has(fid), `Preset ${p.id}: unknown filter ${fid}`);
    }
    assert.ok(heaterIds.has(p.cfg.heaterId), `Preset ${p.id}: unknown heater ${p.cfg.heaterId}`);
    assert.ok(lightIds.has(p.cfg.lightId), `Preset ${p.id}: unknown light ${p.cfg.lightId}`);
    if (p.cfg.airPumpId) assert.ok(airIds.has(p.cfg.airPumpId), `Preset ${p.id}: unknown airPump ${p.cfg.airPumpId}`);
    if (p.cfg.baskLampId) assert.ok(baskIds.has(p.cfg.baskLampId), `Preset ${p.id}: unknown baskLamp ${p.cfg.baskLampId}`);
    for (const h of p.hard) {
      assert.ok(hardIds.has(h[0]), `Preset ${p.id}: unknown hardscape ${h[0]}`);
    }
    for (const pl of p.plants) {
      assert.ok(plantIds.has(pl[0]), `Preset ${p.id}: unknown plant ${pl[0]}`);
    }
    for (const sid of Object.keys(p.fish)) {
      assert.ok(speciesIds.has(sid), `Preset ${p.id}: unknown species ${sid}`);
    }
  }
});

test('All WOOD_ART WebP image assets exist on disk', () => {
  const artworkCode = fs.readFileSync(path.join(ROOT, 'app/render/artwork.js'), 'utf8');
  const start = artworkCode.indexOf('const WOOD_ART = {');
  const end = artworkCode.indexOf('\n  };', start);
  assert.ok(start > 0 && end > start, 'WOOD_ART block not found in app/render/artwork.js');
  const urls = [...artworkCode.slice(start, end).matchAll(/url:\s*'([^']+)'/g)].map(m => m[1]);
  assert.ok(urls.length >= 10, 'Expected WOOD_ART entries');
  for (const rel of urls) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing WOOD_ART image: ${rel}`);
  }
});

test('Coupang item workbook covers all 225 buyable catalog items and stays in sync with app/data/coupang.js', () => {
  const csv = fs.readFileSync(path.join(ROOT, 'tools/coupang-worker/coupang_items.csv'), 'utf8').replace(/^\uFEFF/, '');
  const lines = csv.split(/\r?\n/).filter(l => l.trim() !== '');
  assert.equal(lines.length - 1, 225, `Expected 225 item rows in coupang_items.csv, got ${lines.length - 1}`);
  const { COUPANG_LINKS } = require(path.join(ROOT, 'app/data/coupang.js'));
  assert.ok(COUPANG_LINKS && typeof COUPANG_LINKS.item === 'object' && typeof COUPANG_LINKS.cat === 'object');
  const filledCount = lines.slice(1).filter(l => /https:\/\/(?:link\.coupang\.com\/a\/|coupa\.ng\/)/.test(l)).length;
  assert.equal(Object.keys(COUPANG_LINKS.item).length, filledCount, 'Expected user-filled Coupang item links to stay in exact sync with coupang_items.csv');
});
