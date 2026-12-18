#!/usr/bin/env node
// Synchronizes Coupang Partners links between CSV workbooks and app/data/coupang.js.
//
// Files:
//   - tools/coupang-worker/coupang_items.csv : Individual product links for every buyable catalog item (219 items)
//   - tools/coupang-worker/coupang_links.csv : Category-level fallback links (21 categories)
//   - app/data/coupang.js                    : Generated JS module loaded by index.html / en / ja
//
// Usage:
//   node tools/sync_coupang_links.mjs --export-csv   (generate/refresh coupang_items.csv preserving existing links)
//   node tools/sync_coupang_links.mjs --sync         (validate CSVs and write app/data/coupang.js)
//   node tools/sync_coupang_links.mjs --check        (validate CSVs and verify app/data/coupang.js is in sync)

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ITEMS_CSV = path.join(ROOT, 'tools/coupang-worker/coupang_items.csv');
const CATS_CSV = path.join(ROOT, 'tools/coupang-worker/coupang_links.csv');
const OUT_JS = path.join(ROOT, 'app/data/coupang.js');

const equipment = require(path.join(ROOT, 'app/data/equipment.js'));
const life = require(path.join(ROOT, 'app/data/life.js'));

const CP_LINK_RE = /^https:\/\/(?:link\.coupang\.com\/a\/[A-Za-z0-9_-]+|coupa\.ng\/[A-Za-z0-9_-]+)$/;
const CP_NOTE = '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.';

const shortKo = (n) => String(n || '').split(' (')[0].split('（')[0].trim();
const coupangSearch = (q) => `https://www.coupang.com/np/search?q=${encodeURIComponent(q)}`;

function buildCatalogRows() {
  const rows = [];
  for (const t of equipment.TANK_PRESETS) {
    if (t.id === 'custom') continue;
    const label = shortKo(t.name.ko);
    rows.push({ group: '수조', ck: 'tank', id: t.id, name: `${label} (${t.w}×${t.d}×${t.h}cm)`, q: `어항 ${t.w}cm 수조` });
  }
  for (const s of equipment.SUBSTRATES) {
    if (s.id === 'bare') continue;
    const label = shortKo(s.name.ko);
    rows.push({ group: '바닥재', ck: 'substrate', id: s.id, name: label, q: `어항 ${label}` });
  }
  for (const f of equipment.FILTERS) {
    const label = shortKo(f.name.ko);
    rows.push({ group: '여과기', ck: `filter_${f.type}`, id: f.id, name: label, q: `어항 ${label}` });
  }
  for (const h of equipment.HEATERS) {
    if (h.id === 'none' || !h.watts) continue;
    const label = shortKo(h.name.ko);
    rows.push({ group: h.cooling ? '냉각' : '히터', ck: h.cooling ? 'chiller' : 'heater', id: h.id, name: label, q: `어항 ${label}` });
  }
  for (const l of equipment.LIGHTS) {
    if (l.id === 'off') continue;
    const label = shortKo(l.name.ko);
    rows.push({ group: '조명', ck: 'light', id: l.id, name: label, q: `어항 ${label}` });
  }
  rows.push({ group: 'CO₂', ck: 'co2', id: 'co2', name: 'CO₂ 솔레노이드 밸브 (고압 CO₂ 세트)', q: '어항 CO2 솔레노이드' });
  for (const a of equipment.AIR_PUMPS) {
    if (a.id === 'none') continue;
    const label = shortKo(a.name.ko);
    rows.push({ group: '에어펌프', ck: 'air', id: a.id, name: label, q: `어항 ${label}` });
  }
  for (const w of equipment.WAVE_PUMPS) {
    if (w.id === 'none') continue;
    const label = shortKo(w.name.ko);
    rows.push({ group: '수류펌프', ck: 'wave', id: w.id, name: label, q: `어항 ${label}` });
  }
  for (const b of equipment.BASK_LAMPS) {
    if (b.id === 'none' || !b.watts) continue;
    const label = shortKo(b.name.ko);
    rows.push({ group: '거북 램프', ck: 'bask', id: b.id, name: label, q: `거북이 ${label}` });
  }
  const HS_STONE = new Set(['bio_gravel_pile', 'bio_cobble', 'bio_pebbles', 'bio_rock_pile']);
  for (const hs of life.HARDSCAPES) {
    const label = shortKo(hs.name.ko);
    const ck = 'hs_' + (HS_STONE.has(hs.id) ? 'stone' : hs.id === 'bio_coconut' ? 'decor' : hs.cat);
    rows.push({ group: '돌·유목·장식', ck, id: hs.id, name: label, q: `어항 ${label}` });
  }
  for (const pl of life.PLANTS) {
    const label = shortKo(pl.name.ko);
    rows.push({ group: '수초', ck: 'plant', id: pl.id, name: label, q: `수초 ${label}` });
  }
  rows.push(
    { group: 'CO₂', ck: 'co2', id: 'co2_diy', name: '자작 CO₂ 세트 (이스트·구연산)', q: '어항 자작 CO2 세트' },
    { group: '관리 용품', ck: 'plant', id: 'liquid_fert', name: '수초 액체 비료', q: '어항 수초 액체비료' },
    { group: '관리 용품', ck: 'supplies', id: 'sup_dechlor', name: '물갈이제 (염소제거제)', q: '어항 물갈이제 염소제거제' },
    { group: '관리 용품', ck: 'supplies', id: 'sup_thermometer', name: '수조 온도계', q: '어항 온도계' },
    { group: '관리 용품', ck: 'supplies', id: 'sup_testkit', name: '수질 테스트킷 (암모니아·아질산·질산염)', q: '어항 수질 테스트킷' },
    { group: '관리 용품', ck: 'supplies', id: 'sup_siphon', name: '환수용 사이펀 (바닥 청소기)', q: '어항 환수 사이펀' },
  );
  return rows;
}

function parseCsvLine(line) {
  const out = [];
  let cur = '', inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQ) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') inQ = false;
      else cur += ch;
    } else if (ch === '"') {
      inQ = true;
    } else if (ch === ',') {
      out.push(cur); cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function csvCell(v) {
  const s = String(v ?? '');
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function readLinkMap(csvPath, keyCol, urlCol) {
  const map = new Map();
  const errors = [];
  if (!fs.existsSync(csvPath)) return { map, errors };
  const raw = fs.readFileSync(csvPath, 'utf8').replace(/^\uFEFF/, '');
  const lines = raw.split(/\r?\n/).filter(l => l.trim() !== '');
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const key = (cols[keyCol] || '').trim();
    const url = (cols[urlCol] || '').trim();
    if (!key) continue;
    if (url) {
      if (!CP_LINK_RE.test(url)) {
        errors.push(`${path.basename(csvPath)}:${i + 1} (${key}): 쿠팡 파트너스 단축 링크 형식이 아닙니다 → "${url}"`);
      } else {
        map.set(key, url);
      }
    }
  }
  return { map, errors };
}

function renderJs(catMap, itemMap) {
  const fmtObj = (m) => {
    const entries = [...m.entries()];
    if (!entries.length) return '{}';
    return '{\n' + entries.map(([k, v]) => `      ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n    }';
  };
  return [
    '// app/data/coupang.js — Coupang Partners affiliate links for Korean shopping list.',
    '// Managed via: npm run sync:coupang (reads tools/coupang-worker/coupang_links.csv & coupang_items.csv)',
    '(function (root) {',
    "  'use strict';",
    '  const SJ = root.__SJ = root.__SJ || {};',
    '',
    '  const COUPANG_LINKS = {',
    `    note: ${JSON.stringify(CP_NOTE)},`,
    `    cat: ${fmtObj(catMap)},`,
    `    item: ${fmtObj(itemMap)},`,
    '  };',
    '',
    '  const exported = { COUPANG_LINKS };',
    '  Object.assign(SJ, exported);',
    "  if (typeof module !== 'undefined' && module.exports) module.exports = exported;",
    "})(typeof window !== 'undefined' ? window : globalThis);",
    '',
  ].join('\n');
}

const mode = process.argv.includes('--export-csv')
  ? 'export'
  : process.argv.includes('--sync')
    ? 'sync'
    : 'check';

const catalogRows = buildCatalogRows();
const validIds = new Set(catalogRows.map(r => r.id));

if (mode === 'export') {
  const existing = readLinkMap(ITEMS_CSV, 1, 5);
  const header = ['구분', '항목ID(바꾸지 마세요)', '카테고리키', '품목명', '쿠팡 검색 주소(상품 찾기용)', '파트너스 링크(https://link.coupang.com/a/…)'];
  const lines = [header.map(csvCell).join(',')];
  for (const r of catalogRows) {
    lines.push([r.group, r.id, r.ck, r.name, coupangSearch(r.q), existing.map.get(r.id) || ''].map(csvCell).join(','));
  }
  // UTF-8 BOM for clean Excel Korean rendering on Windows
  fs.writeFileSync(ITEMS_CSV, '\uFEFF' + lines.join('\r\n') + '\r\n', 'utf8');
  console.log(`EXPORTED ${ITEMS_CSV}: ${catalogRows.length} items (preserved ${existing.map.size} existing links).`);
  process.exit(0);
}

const cats = readLinkMap(CATS_CSV, 0, 4);
const items = readLinkMap(ITEMS_CSV, 1, 5);
const errors = [...cats.errors, ...items.errors];
for (const id of items.map.keys()) {
  if (!validIds.has(id)) errors.push(`coupang_items.csv: 알 수 없는 항목ID "${id}"`);
}
if (errors.length) {
  console.error('Coupang CSV validation failed:');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}

const expectedJs = renderJs(cats.map, items.map);
if (mode === 'sync') {
  fs.writeFileSync(OUT_JS, expectedJs, 'utf8');
  console.log(`SYNCED app/data/coupang.js — 개별 상품 링크: ${items.map.size}/${catalogRows.length}, 카테고리 폴백: ${cats.map.size}/22`);
} else {
  const curJs = fs.existsSync(OUT_JS) ? fs.readFileSync(OUT_JS, 'utf8').replace(/\r\n/g, '\n') : '';
  if (curJs !== expectedJs) {
    console.error('app/data/coupang.js is out of sync with CSV files (run: npm run sync:coupang)');
    process.exit(1);
  }
  console.log(`OK app/data/coupang.js (in sync — 개별 상품: ${items.map.size}/${catalogRows.length}, 카테고리: ${cats.map.size}/22)`);
}
