// app/features/share-buy.js — Sujoda share links, spec card PNG, shopping checklist, budget & affiliate routing
(function (SJ) {
  'use strict';
  const {
    state, L, loc, TANK_PRESETS, HARDSCAPES, PLANTS, SPECIES, FILTERS, LIGHTS,
    getTankDims, getSubstrate, getHeater, getLight, getAirPump, getWavePump, getBaskLamp, getPowerDevices,
    monthlyCostText, fmtVol, fmtTemp, nextUid, evSnap, syncWiringAuto, renderSelectionBar,
    historyCheckpoint, applySetupPreset, confirmReplace, openPresetModal, PRESET_GROUPS, showToast
  } = SJ;

  // =========================================================================
  // 🔗 SHARE LINK — the setup travels in the address (#s=...), nothing is uploaded anywhere
  // =========================================================================
  const SHARE_KEYS = ['tankPresetId', 'customW', 'customD', 'customH', 'substrateId', 'substrateDepthCm', 'substrateSlopeCm', 'substrateShape', 'substrateShapeCm', 'selectedFilterIds', 'filterPositions',
    'heaterId', 'coolerId', 'lightId', 'lightBrightness', 'photoStart', 'co2Mode', 'co2Bps', 'airPumpId', 'baskLampId', 'waterLevel', 'roomTemp', 'liquidFert', 'stockCounts', 'wavePumpId', 'wavePump', 'lightSpots', 'airStone'];
  const r3 = (v) => Math.round((v || 0) * 1000) / 1000;
  function buildSharePayload() {
    const o = { v: 1 };
    SHARE_KEYS.forEach(k => { if (state[k] !== undefined) o[k] = state[k]; });
    o.stockCounts = Object.fromEntries(Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0));
    const fsx = {};
    Object.entries(state.fishSex || {}).forEach(([k, v]) => {
      if (v !== 'm' && v !== 'f') return;
      const sid = k.slice(0, k.lastIndexOf('_'));
      const idx = Number(k.slice(k.lastIndexOf('_') + 1));
      if (o.stockCounts[sid] > 0 && idx >= 0 && idx < o.stockCounts[sid]) fsx[k] = v;
    });
    if (Object.keys(fsx).length) o.fishSex = fsx;
    if (state.nightMode) o.nightMode = true;
    if (state.lightForceOn) o.lightForceOn = true;
    if (state.lightChosen) o.lightChosen = true;
    // how old the animals are: a grown tank opens with grown animals (one number when a species is all of an age)
    const age = {};
    Object.entries(o.stockCounts).forEach(([sid, n]) => {
      const l = Array.from({ length: n }, (_, i) => Math.round(clampNum(state.fishAge?.[`${sid}_${i}`], -60, 5000, 0)));
      if (l.some(a => a)) age[sid] = l.every(a => a === l[0]) ? l[0] : l;
    });
    if (Object.keys(age).length) o.age = age;
    const pad = (a, n) => { while (a.length < 7) a.push(0); while (a.length < n) a.push(null); };   // null: not set (0 would be a place in the stack)
    const pack = (it) => { const a = [it.id, it.size || 'M', r3(it.nx), r3(it.ny)]; if (it.rot || it.flip || it.fall) { a.push(it.rot || 0); if (it.flip || it.fall) a.push(it.flip ? 1 : 0); if (it.fall) a.push(1); } if (typeof it.z === 'number') { while (a.length < 7) a.push(0); a.push(Math.round(it.z * 1e4) / 1e4); } if (typeof it.nz === 'number') { pad(a, 8); a.push(r3(it.nz)); } if (it.gr > 1.004) { pad(a, 9); a.push(Math.round(it.gr * 100) / 100); } return a; };   // fall: a tied-on plant placed by hand on a lower limb
    o.h = state.hardscapeItems.map(pack);
    o.p = state.plantItems.map(pack);
    return o;
  }
  const b64u = {
    enc: (bytes) => { let bin = ''; bytes.forEach(b => { bin += String.fromCharCode(b); }); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
    dec: (str) => { const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(bin, c => c.charCodeAt(0)); }
  };
  async function streamBytes(bytes, Stream) {
    const out = new Response(new Blob([bytes]).stream().pipeThrough(new Stream('deflate-raw')));
    return new Uint8Array(await out.arrayBuffer());
  }
  // The short form of a link (r427). A post on Threads ends at 500 characters, and the setup written out as JSON — even squeezed — was
  // longer than that on its own, so every link sent there arrived cut off. Here each value is written in as few bits as it needs, through a
  // coder that learns what is usual (as LZMA does). Names travel as a 16-bit number made from the id itself, so the catalogues may grow and be put
  // in another order. NEVER change what is below in a way that reads old links differently: start a new letter instead.
  const SHORT_BASE = { v: 1, tankPresetId: 'tank60', customW: 60, customD: 30, customH: 36, substrateId: 'aqua_soil', substrateDepthCm: 4, substrateSlopeCm: 1, substrateShape: 'left', substrateShapeCm: 4, selectedFilterIds: ['hob_filter'], filterPositions: {},
    heaterId: 'heater_25', coolerId: 'none', lightId: 'wrgb_plant', lightBrightness: 50, photoStart: 10, co2Mode: 'none', co2Bps: 1.5, airPumpId: 'none', baskLampId: 'none', waterLevel: 1, roomTemp: 21, liquidFert: true, wavePumpId: 'none',
    wavePump: { side: 'left', depth: 0.35, aim: 10, power: 70 }, lightSpots: null, airStone: 'round', nightMode: undefined, lightForceOn: undefined, lightChosen: undefined };
  const SHORT_FP = '{"intake":"left_back","outflow":"left_to_right"}';   // where a canister's pipes go unless they were moved
  const idNum = (s) => { let v = 2166136261; for (let i = 0; i < s.length; i++) v = Math.imul(v ^ s.charCodeAt(i), 16777619) >>> 0; v = Math.imul(v ^ (v >>> 13), 1540483477) >>> 0; return (v ^ (v >>> 16)) & 0xffff; };
  const sameJson = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // one description of the data for both directions: c.bit(ctx, b) writes b when packing and returns what it reads when unpacking
  function shortCoder(bytes) {
    const P = {}, out = []; let low = 0, range = 0xffffffff, code = 0, at = 0;
    const next = () => (at < bytes.length ? bytes[at++] : 0);
    if (bytes) for (let i = 0; i < 4; i++) code = (code * 256 + next()) >>> 0;
    const carry = () => { let i = out.length - 1; while (i >= 0 && out[i] === 255) out[i--] = 0; if (i >= 0) out[i]++; };
    const split = (bound, b) => {
      if (bytes) { b = code < bound ? 0 : 1; if (b) { code -= bound; range -= bound; } else range = bound; }
      else if (b) { low += bound; if (low > 0xffffffff) { low -= 0x100000000; carry(); } range -= bound; } else range = bound;
      while (range < 0x1000000) { range = (range * 256) >>> 0; if (bytes) code = ((code * 256) + next()) >>> 0; else { out.push(Math.floor(low / 0x1000000)); low = (low * 256) % 0x100000000; } }
      return b;
    };
    const c = {
      reading: !!bytes,
      bit(ctx, b) { const p = P[ctx] || (P[ctx] = [2048, 0]), r = split(Math.floor(range / 4096) * p[0], b ? 1 : 0), k = Math.min(4, 1 + (p[1]++ >> 1)); p[0] = Math.max(48, Math.min(4048, p[0] + (((r ? 0 : 4096) - p[0]) >> k))); return r; },
      raw(n, v) { let r = 0; for (let i = n - 1; i >= 0; i--) r = r * 2 + split(Math.floor(range / 2), Math.floor((v || 0) / 2 ** i) % 2); return r; },
      // a whole number ≥ 0: how many bits it has (learnt), then the bits
      num(ctx, v) { let n = 0; if (!bytes) while (2 ** n <= v) n++; let k = 0; while (k < 40 && c.bit(`${ctx}n${k}`, k < n)) k++; return k < 2 ? k : 2 ** (k - 1) + c.raw(k - 1, v - 2 ** (k - 1)); },
      // any number of up to four decimals: decimals, sign, digits
      dec(ctx, v) { let d = 0; if (!bytes) { while (d < 4 && Math.abs(Math.round(v * 10 ** d) / 10 ** d - v) > 1e-9) d++; } let k = 0; while (k < 4 && c.bit(`${ctx}d${k}`, k < d)) k++; const neg = c.bit(`${ctx}-`, v < 0), n = c.num(ctx, bytes ? 0 : Math.round(Math.abs(v) * 10 ** k)); return (neg ? -n : n) / 10 ** k; },
      text(v) { const s = bytes ? '' : v, n = c.num('tl', s.length); let r = ''; for (let i = 0; i < n; i++) r += String.fromCharCode(c.raw(7, bytes ? 0 : s.charCodeAt(i))); return r; },
      end() { // the shortest number inside the last range
        for (let k = 0; k <= 4; k++) { const u = 2 ** (32 - 8 * k), v = Math.ceil(low / u) * u; if (v < low + range) { let t = v; if (t > 0xffffffff) { t -= 0x100000000; carry(); } for (let i = 0; i < k; i++) { out.push(Math.floor(t / 0x1000000)); t = (t * 256) % 0x100000000; } break; } }
        while (out.length && !out[out.length - 1]) out.pop(); return Uint8Array.from(out);
      }
    };
    return c;
  }
  const shortNames = () => {   // the number of an id → the id, one table a kind
    const T = (l) => { const m = new Map(); (l || []).forEach(x => { const id = typeof x === 'string' ? x : x.id; if (!m.has(idNum(id))) m.set(idNum(id), id); }); return m; };
    return { tankPresetId: T([...TANK_PRESETS, 'custom']), substrateId: T(SJ.SUBSTRATES), substrateShape: T(['flat', 'left', 'right', 'island', 'valley', 'terrace_l', 'terrace_r']), filter: T(FILTERS), heaterId: T([...(SJ.HEATERS || []), 'none']), coolerId: T([...(SJ.COOLERS || []), 'none']), lightId: T(LIGHTS), co2Mode: T(['none', 'diy', 'pressurized']),
      airPumpId: T([...(SJ.AIR_PUMPS || []), 'none']), baskLampId: T([...(SJ.BASK_LAMPS || []), 'none']), wavePumpId: T([...(SJ.WAVE_PUMPS || []), 'none']), airStone: T(['round', 'bar', 'none']), fish: T(SPECIES), h: T(HARDSCAPES), p: T(PLANTS) };
  };
  function shortForm(c, o) {   // packs o, or (reading) gives it back
    const R = c.reading, N = shortNames(), r = {};
    const name = (kind, v) => { const n = c.raw(16, R ? 0 : idNum(v)); return R ? N[kind].get(n) ?? '?' : v; };   // '?': an id that is gone — left out when the setup is opened
    for (const [k, base] of Object.entries(SHORT_BASE)) {
      const v = R ? undefined : o[k];
      if (!c.bit('same', !sameJson(v, base))) { if (base !== undefined) r[k] = base && typeof base === 'object' ? JSON.parse(JSON.stringify(base)) : base; continue; }
      if (k === 'selectedFilterIds') { r[k] = []; const n = c.num('nf', R ? 0 : v.length); for (let i = 0; i < n; i++) r[k].push(name('filter', R ? '' : v[i])); }
      else if (k === 'filterPositions' && c.bit('fp', R ? 0 : (r.selectedFilterIds.length === 1 && sameJson(v, { [r.selectedFilterIds[0]]: JSON.parse(SHORT_FP) })))) r[k] = { [r.selectedFilterIds[0]]: JSON.parse(SHORT_FP) };
      else if (N[k]) r[k] = name(k, v);
      else if (typeof base === 'number') r[k] = c.dec('g', v);
      else if (base === undefined) r[k] = true;
      else if (typeof base === 'boolean') r[k] = !base;
      else r[k] = JSON.parse(c.text(R ? '' : JSON.stringify(v)));
    }
    // the animals: kind, how many, male/female (one, the other, in turn — or each), age
    r.stockCounts = {}; const sex = {}, age = {}, E = R ? [] : Object.entries(o.stockCounts), nk = c.num('nk', E.length); let ageWas = 0;
    for (let i = 0; i < nk; i++) {
      const id = name('fish', R ? '' : E[i][0]), n = c.num('cnt', R ? 0 : E[i][1]), key = R && id === '?' ? null : id; if (key) r.stockCounts[key] = n;
      const s = R ? [] : Array.from({ length: n }, (_, j) => o.fishSex?.[`${id}_${j}`] || ''), turn = (j) => (j % 2 ? 'f' : 'm');
      if (c.bit('sx', !s.every((x, j) => x === turn(j)))) for (let j = 0; j < n; j++) s[j] = c.bit('s?', s[j] === '') ? '' : c.bit('sf', s[j] === 'f') ? 'f' : 'm'; else for (let j = 0; j < n; j++) s[j] = turn(j);
      if (key) s.forEach((x, j) => { if (x) sex[`${id}_${j}`] = x; });
      let a = R ? 0 : (o.age?.[id] ?? 0); const many = c.bit('am', Array.isArray(a));
      if (many) { a = R ? [] : a; let w = ageWas; for (let j = 0; j < n; j++) { a[j] = c.bit('a=', a[j] !== w) ? c.dec('a', a[j]) : w; w = a[j]; } ageWas = w; } else ageWas = a = c.bit('a=', a !== ageWas) ? c.dec('a', a) : ageWas;
      if (key && a !== 0) age[id] = a;
    }
    if (Object.keys(sex).length) r.fishSex = sex;
    if (Object.keys(age).length) r.age = age;
    // stones, wood and plants: each is mostly like the one before it
    for (const kind of ['h', 'p']) {
      const L = R ? [] : o[kind], n = c.num('ni', L.length), known = [], last = {}; let was = null, y = 850; r[kind] = [];
      for (let i = 0; i < n; i++) {
        const it = L[i] || []; let id = it[0];
        if (c.bit(kind + 'id', id !== was)) { if (c.bit(kind + 'nw', !known.includes(id))) { id = name(kind, id); known.push(id); } else { let b = 0; while (2 ** b < known.length) b++; id = known[c.raw(b, known.indexOf(id))] ?? '?'; } } else id = was;
        was = id; const w = last[id] || (last[id] = { z: 'M', g: 0 });
        const a = [id]; if (c.bit(kind + 'sz', !!it[1] && it[1] !== w.z)) w.z = ['S', 'M', 'L'][c.raw(2, ['S', 'M', 'L'].indexOf(it[1]))] || 'M'; a.push(w.z);
        a.push(c.raw(10, Math.round((it[2] || 0) * 1000)) / 1000); if (c.bit(kind + 'y', Math.round((it[3] || 0) * 1000) !== y)) y = c.raw(10, Math.round(it[3] * 1000)); a.push(y / 1000);
        const len = it.length, opt = [c.bit(kind + 'r', !!it[4]) ? c.dec('rot', it[4]) : 0, c.bit(kind + 'fl', !!it[5]) ? 1 : 0, c.bit(kind + 'fa', !!it[6]) ? 1 : 0];
        const z = c.bit(kind + 'z', typeof it[7] === 'number') ? c.dec('z', it[7]) : null, nz = c.bit(kind + 'nz', typeof it[8] === 'number') ? c.raw(10, Math.round(it[8] * 1000)) / 1000 : null;
        let g = null; if (kind === 'p' && c.bit('g', typeof it[9] === 'number')) { if (c.bit('g=', Math.round(it[9] * 100) !== w.g)) w.g = c.num('gr', Math.round((it[9] || 0) * 100)); g = w.g / 100; }
        // written out as buildSharePayload does it
        if (R || len) { if (opt[0] || opt[1] || opt[2]) { a.push(opt[0]); if (opt[1] || opt[2]) a.push(opt[1]); if (opt[2]) a.push(1); } const pad = (m) => { while (a.length < 7) a.push(0); while (a.length < m) a.push(null); }; if (z !== null) { pad(7); a.push(z); } if (nz !== null) { pad(8); a.push(nz); } if (g !== null) { pad(9); a.push(g); } }
        r[kind].push(a);
      }
    }
    return r;
  }
  const plainForm = (o) => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));
  const sumOf = (b, from) => { let v = 40961; for (let i = from; i < b.length; i++) v = (Math.imul(v ^ b[i], 16777619) >>> 3) & 0xffffff; return v & 0xffff; };
  function packShort(o) {   // null when this setup holds anything the short form cannot give back exactly
    try {
      const c = shortCoder(null); shortForm(c, o); const body = c.end(), all = new Uint8Array(body.length + 2); all.set(body, 2); const s = sumOf(all, 2); all[0] = s >> 8; all[1] = s & 255;
      return plainForm(unpackShort(all)) === plainForm(o) ? all : null;
    } catch (_) { return null; }
  }
  function unpackShort(b) { if (b.length < 3 || sumOf(b, 2) !== b[0] * 256 + b[1]) throw new Error('link cut short'); return shortForm(shortCoder(b.subarray(2)), null); }
  const escA = (s) => String(s || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  async function encodeShare(obj) {
    const short = packShort(obj); if (short) return 'b' + b64u.enc(short);
    const raw = new TextEncoder().encode(JSON.stringify(obj));
    if (typeof CompressionStream === 'function') { try { return 'z' + b64u.enc(await streamBytes(raw, CompressionStream)); } catch (_) {} }
    return 'j' + b64u.enc(raw);
  }
  async function decodeShare(code) {
    if (!code || typeof code !== 'string' || code.length < 2) return null;
    const kind = code[0], bytes = b64u.dec(code.slice(1));
    if (kind === 'b') return JSON.parse(JSON.stringify(unpackShort(bytes)));
    const raw = kind === 'z' ? await streamBytes(bytes, DecompressionStream) : bytes;
    const parsed = JSON.parse(new TextDecoder().decode(raw));
    return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : null;
  }
  function shareLinkBase() { return location.protocol === 'file:' ? location.href.split('#')[0].split('?')[0] : `${location.origin}${location.pathname}`; }
  const clampNum = (v, lo, hi, fb) => { const n = Number(v); return Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : fb; };
  // a hand-made link with thousands of plants froze the page; far above any real layout
  const SHARE_MAX_PLANTS = 400, SHARE_MAX_DECOR = 200;
  function shareSummary(o) {
    if (!o || typeof o !== 'object') return '';
    // the same limits as applySharePayload, so the card says what will really be opened (a hand-made link said 1,000,000,000,006 fish)
    const fish = Object.entries(o.stockCounts || {}).filter(([id, n]) => Number(n) > 0 && SPECIES.some(s => s.id === id)).map(([id, n]) => [id, Math.min(200, Math.max(1, Math.round(Number(n))))]);
    const nFish = fish.reduce((a, [, n]) => a + n, 0);
    const names = fish.slice(0, 4).map(([id, n]) => `${loc(SPECIES.find(s => s.id === id)?.name).split(' (')[0].split('（')[0]} ${Math.max(0, Math.round(Number(n) || 0))}`).join(', ');
    const preset = TANK_PRESETS.find(t => t.id === o.tankPresetId);
    const cw = clampNum(o.customW, 15, 250, 0), cd = clampNum(o.customD, 15, 120, 0), ch = clampNum(o.customH, 15, 120, 0);
    const dims = (preset && preset.id !== 'custom') ? `${preset.w}×${preset.d}×${preset.h}cm` : (cw && cd && ch ? `${Math.round(cw)}×${Math.round(cd)}×${Math.round(ch)}cm` : '');
    const pLen = Array.isArray(o.p) ? Math.min(SHARE_MAX_PLANTS, o.p.filter(a => Array.isArray(a) && PLANTS.some(p => p.id === a[0])).length) : 0, hLen = Array.isArray(o.h) ? Math.min(SHARE_MAX_DECOR, o.h.filter(a => Array.isArray(a) && HARDSCAPES.some(h => h.id === a[0])).length) : 0;
    const coolerObj = o.coolerId && o.coolerId !== 'none' ? (SJ.COOLERS || []).find(x => x.id === o.coolerId) : null;
    const coolerLine = coolerObj ? ` · ❄️ ${loc(coolerObj.name).split(' (')[0].split('（')[0]}` : '';
    return `${dims ? `📏 ${dims}${coolerLine}<br>` : ''}🌿 ${L(`수초 ${pLen}포기`, `${pLen} plant${pLen === 1 ? '' : 's'}`, `水草 ${pLen}株`)} · 🪨 ${L(`구조물 ${hLen}개`, `${hLen} decor`, `素材 ${hLen}個`)}<br>🐟 ${L(`생물 ${nFish}마리`, `${nFish} animal${nFish === 1 ? '' : 's'}`, `生体 ${nFish}匹`)}${names ? ` <small>(${names}${fish.length > 4 ? '…' : ''})</small>` : ''}`;
  }
  function applySharePayload(o) {
    if (!o || typeof o !== 'object') return;
    const unpack = (prefix) => (a) => {
      const it = { uid: nextUid(prefix), id: a[0], size: ['S', 'M', 'L'].includes(a[1]) ? a[1] : 'M', nx: clampNum(a[2], 0.02, 0.98, 0.5), ny: clampNum(a[3], 0.05, 0.98, 0.85) };
      if (Number.isFinite(Number(a[4])) && Number(a[4])) it.rot = clampNum(a[4], -180, 180, 0);
      if (a[5]) it.flip = true;
      if (a[6]) it.fall = true;
      if (typeof a[7] === 'number' && Number.isFinite(a[7])) it.z = a[7];
      if (typeof a[8] === 'number' && Number.isFinite(a[8])) it.nz = clampNum(a[8], 0.03, 0.97, 0.5);   // front-to-back place in the 3D view
      if (prefix === 'pl' && Number(a[9]) > 1) it.gr = Math.min(SJ.GROW_MAX[SJ.growClass(it.id)] || 1, Number(a[9]));   // how far it had grown
      return it;
    };
    SJ.detachActiveSlot?.();
    SJ.setEmptyTank();
    const isPlainObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
    const BAD_KEY = new Set(['__proto__', 'constructor', 'prototype']);
    const cleanObj = (v) => {
      const out = {};
      if (!isPlainObj(v)) return out;
      for (const [k, val] of Object.entries(v)) {
        if (BAD_KEY.has(k) || k.length > 40) continue;
        if (typeof val === 'string' && val.length <= 40) out[k] = val;
        else if (typeof val === 'number' && Number.isFinite(val)) out[k] = val;
        else if (typeof val === 'boolean') out[k] = val;
        else if (isPlainObj(val)) out[k] = cleanObj(val);
      }
      return out;
    };
    if (typeof o.tankPresetId === 'string' && (o.tankPresetId === 'custom' || TANK_PRESETS.some(x => x.id === o.tankPresetId))) state.tankPresetId = o.tankPresetId;
    state.tankGroup = state.tankPresetId === 'custom' ? 'custom' : (TANK_PRESETS.find(x => x.id === state.tankPresetId)?.group || 'std');
    SJ.setFast(false);
    state.customW = Math.round(clampNum(o.customW, 15, 250, state.customW));
    state.customD = Math.round(clampNum(o.customD, 15, 120, state.customD));
    state.customH = Math.round(clampNum(o.customH, 15, 120, state.customH));
    if (typeof o.substrateId === 'string' && (SJ.SUBSTRATES || []).some(x => x.id === o.substrateId)) state.substrateId = o.substrateId;
    state.substrateDepthCm = clampNum(o.substrateDepthCm, 0, 15, state.substrateDepthCm);
    state.substrateSlopeCm = clampNum(o.substrateSlopeCm, 0, 12, 0);
    if (typeof o.substrateShape === 'string' && ['flat', 'left', 'right', 'island', 'valley', 'terrace_l', 'terrace_r'].includes(o.substrateShape)) state.substrateShape = o.substrateShape;
    state.substrateShapeCm = clampNum(o.substrateShapeCm, 0, 12, 0);
    if (Array.isArray(o.selectedFilterIds)) state.selectedFilterIds = [...new Set(o.selectedFilterIds.filter(id => typeof id === 'string' && FILTERS.some(f => f.id === id)))].slice(0, 6);
    if (isPlainObj(o.filterPositions)) state.filterPositions = cleanObj(o.filterPositions);
    if (typeof o.heaterId === 'string' && (SJ.HEATERS || []).some(x => x.id === o.heaterId)) state.heaterId = o.heaterId;
    if (typeof o.coolerId === 'string' && (SJ.COOLERS || []).some(x => x.id === o.coolerId)) state.coolerId = o.coolerId;
    if (typeof o.lightId === 'string' && LIGHTS.some(x => x.id === o.lightId)) state.lightId = o.lightId;
    state.lightBrightness = clampNum(o.lightBrightness, 0, 100, state.lightBrightness);
    if ([8, 10, 12, 14].includes(Number(o.photoStart))) { state.photoStart = Number(o.photoStart); SJ.syncPhoto?.(); }
    if (typeof o.co2Mode === 'string' && ['none', 'diy', 'pressurized'].includes(o.co2Mode)) state.co2Mode = o.co2Mode;
    state.co2Bps = clampNum(o.co2Bps, 0.5, 6, state.co2Bps);
    if (typeof o.airPumpId === 'string' && (SJ.AIR_PUMPS || []).some(x => x.id === o.airPumpId)) state.airPumpId = o.airPumpId;
    if (typeof o.baskLampId === 'string' && (SJ.BASK_LAMPS || []).some(x => x.id === o.baskLampId)) state.baskLampId = o.baskLampId;
    state.waterLevel = clampNum(o.waterLevel, 0.4, 1.0, 1.0);
    state.roomTemp = clampNum(o.roomTemp, 5, 38, 22);
    state.liquidFert = !!o.liquidFert; state.setupId = '';
    if (typeof o.wavePumpId === 'string' && (SJ.WAVE_PUMPS || []).some(x => x.id === o.wavePumpId)) state.wavePumpId = o.wavePumpId;
    if (isPlainObj(o.wavePump)) {
      const wp = cleanObj(o.wavePump);
      state.wavePump = {
        side: wp.side === 'right' ? 'right' : 'left',
        depth: clampNum(wp.depth ?? wp.ny, 0.1, 0.9, 0.35),
        aim: clampNum(wp.aim, -30, 45, 10),
        power: clampNum(wp.power, 20, 100, 70)
      };
    }
    if (o.lightSpots === null || (typeof o.lightSpots === 'number' && Number.isFinite(o.lightSpots))) {
      state.lightSpots = o.lightSpots === null ? null : Math.round(clampNum(o.lightSpots, 1, 6, 2));
    }
    if (typeof o.airStone === 'string' && ['round', 'bar', 'none'].includes(o.airStone)) state.airStone = o.airStone;
    state.hardscapeItems = (Array.isArray(o.h) ? o.h : []).filter(a => Array.isArray(a) && HARDSCAPES.some(h => h.id === a[0])).slice(0, SHARE_MAX_DECOR).map(unpack('hs'));
    state.plantItems = (Array.isArray(o.p) ? o.p : []).filter(a => Array.isArray(a) && PLANTS.some(p => p.id === a[0])).slice(0, SHARE_MAX_PLANTS).map(unpack('pl'));
    state.plantCounts = {}; state.plantItems.forEach(it => { state.plantCounts[it.id] = (state.plantCounts[it.id] || 0) + 1; });
    state.stockCounts = Object.fromEntries(Object.entries(o.stockCounts || {}).filter(([id, n]) => Number(n) > 0 && SPECIES.some(s => s.id === id)).map(([id, n]) => [id, Math.min(200, Math.max(1, Math.round(Number(n))))]));
    if (isPlainObj(o.age)) {   // links made before r408 have no ages: their animals open young, as they always did
      state.fishAge = {};
      Object.entries(state.stockCounts).forEach(([sid, n]) => {
        const v = Object.prototype.hasOwnProperty.call(o.age, sid) ? o.age[sid] : 0;
        for (let i = 0; i < n; i++) state.fishAge[`${sid}_${i}`] = Math.round(clampNum(Array.isArray(v) ? v[i] : v, -60, 5000, 0));
      });
    }
    state.fishSex = {};
    if (isPlainObj(o.fishSex)) {
      Object.entries(o.fishSex).forEach(([k, v]) => {
        if ((v === 'm' || v === 'f') && typeof k === 'string' && k.length <= 48) {
          const sid = k.slice(0, k.lastIndexOf('_'));
          const idx = Number(k.slice(k.lastIndexOf('_') + 1));
          if (state.stockCounts[sid] > 0 && idx >= 0 && idx < state.stockCounts[sid]) state.fishSex[k] = v;
        }
      });
    }
    state.nightMode = !!o.nightMode;
    state.lightForceOn = !!o.lightForceOn;
    state.lightChosen = !!o.lightChosen;
    state.cycleMaturity = 100;   // a shared setup opens as a settled (cycled) tank
    state.selectedUid = null; state.selectedFishId = null; state.selectedFishKey = null; state.draggingUid = null;
    state.previewDays = 0; state.zoom = 1; state.panX = 0; state.panY = 0;
    state.pellets = []; state._poops = [];
    SJ.markSetup?.();
    SJ.syncWiringAuto?.();
    SJ.recalcAndRenderAll(true);
    SJ.renderSelectionBar?.();
  }
  // the tank as one picture: the view as it is now, then size, animals and plants in words, and the site's name
  // the canvas is as wide as the screen, the tank often is not: only the part with something on it goes on the card (r427)
  function trimToTank(cv) {
    try {
      const k = Math.min(1, 320 / Math.max(cv.width, cv.height)), w = Math.max(1, Math.round(cv.width * k)), h = Math.max(1, Math.round(cv.height * k)), s = document.createElement('canvas'); s.width = w; s.height = h;
      const g = s.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data;
      const cols = new Uint16Array(w), rows = new Uint16Array(h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { cols[x]++; rows[y]++; }
      const x0 = cols.findIndex(n => n > 1), y0 = rows.findIndex(n => n > 1); let x1 = w - 1, y1 = h - 1; while (x1 > x0 && cols[x1] < 2) x1--; while (y1 > y0 && rows[y1] < 2) y1--;
      if (x0 < 0 || y0 < 0 || x1 - x0 < w * 0.1 || y1 - y0 < h * 0.1) return cv;
      const pad = Math.max(2, Math.round((x1 - x0) * 0.025)), X = Math.max(0, x0 - pad) / k, Y = Math.max(0, y0 - pad) / k, W = Math.min(cv.width - X, (x1 - x0 + 1 + 2 * pad) / k), H = Math.min(cv.height - Y, (y1 - y0 + 1 + 2 * pad) / k);
      const wide = Math.min(cv.width, Math.max(W, H / 1.05)), X2 = Math.max(0, Math.min(cv.width - wide, X - (wide - W) / 2));   // a tall tank keeps a little room beside it, or the card would be a tower
      const c = document.createElement('canvas'); c.width = Math.round(wide); c.height = Math.round(H); c.getContext('2d').drawImage(cv, X2, Y, wide, H, 0, 0, c.width, c.height); return c;
    } catch (_) { return cv; }
  }
  function captureCleanTankCanvas(src) {
    if (typeof SJ.drawAquarium2DScene === 'function') {
      const band = document.getElementById('pinnedTankBand');
      const wasCollapsed = !!state.tankCollapsed || !!band?.classList.contains('collapsed');
      const prevTrans = src.style.transition;
      if (wasCollapsed) {
        state.tankCollapsed = false;
        src.style.transition = 'none';
        band?.classList.remove('collapsed');
        void src.offsetHeight;
      }
      const prevZoom = state.zoom, prevPanX = state.panX, prevPanY = state.panY, prevWiring = state.wiringMode, prevFsPad = state._fsPad, prevPreview = state.previewDays;
      state.zoom = 1; state.panX = 0; state.panY = 0; state.wiringMode = 'off'; state._fsPad = null; state.previewDays = 0;
      state._cleanCapture = true;
      try { SJ.drawAquarium2DScene(); } catch (_) {}
      const snap = document.createElement('canvas');
      snap.width = src.width; snap.height = src.height;
      try { snap.getContext('2d').drawImage(src, 0, 0); } catch (_) {}
      state._cleanCapture = false;
      state.zoom = prevZoom; state.panX = prevPanX; state.panY = prevPanY; state.wiringMode = prevWiring; state._fsPad = prevFsPad; state.previewDays = prevPreview;
      if (wasCollapsed) {
        state.tankCollapsed = true;
        band?.classList.add('collapsed');
        src.style.transition = prevTrans;
      }
      try { SJ.drawAquarium2DScene(); } catch (_) {}
      return trimToTank(snap);
    }
    return src;
  }
  // one line on how the tank stands, from the same checks the app itself warns with (who can live with whom, stocking, gear): the most pressing thing only
  function tankVerdict() {
    const c = state.computed || {}, now = Number(c.stockingPct) || 0, ad = Math.max(now, Number(c.stockingPctAdult) || 0);
    const stock = Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0).map(([id, n]) => [SPECIES.find(s => s.id === id), n]).filter(a => a[0]);
    const nm = (sp) => loc(sp.name).split(' (')[0].split('（')[0];
    if (!stock.length) return { lv: 'ok', head: L('물고기를 기다리는 어항', 'Ready for its first fish', '魚を待っている水槽'), sub: L('아직 생물이 없어요', 'Nobody lives here yet', 'まだ生体はいません') };
    if (!(state.selectedFilterIds || []).length) return { lv: 'bad', head: L('여과기가 필요한 어항', 'This tank needs a filter', 'ろ過器が必要な水槽'), sub: L('생물이 있는데 여과기가 아직 없어요', 'It has animals but no filter yet', '生体がいるのに、ろ過器がまだありません') };
    const found = [];
    stock.forEach(([sp]) => SJ.checkSpeciesCompat(sp, { forAdd: false }).reasons.forEach(r => { if (r.level === 'bad' || r.level === 'warn') found.push({ ...r, sp }); }));
    const say = (r) => `${nm(r.sp)}: ${r.text.replace(/ → 🌿.*$/u, '').replace(/기존 |既存の/g, '').replace(/ your /g, ' ')}`;
    const mates = found.find(r => r.level === 'bad' && r.pair && r.pair !== 'eaten') || found.find(r => r.level === 'bad' && r.pair);
    if (mates) return { lv: 'bad', head: L('함께 살기 어려운 조합', 'These animals do not mix', '一緒に飼うのが難しい組み合わせ'), sub: say(mates) };
    if (now > 100) return { lv: 'bad', head: L('꽉 찬 어항', 'An overcrowded tank', '過密な水槽'), sub: L(`수용률 ${now}% · 마릿수를 줄이거나 여과를 늘려 주세요`, `Stocking ${now}% · fewer animals or more filtration needed`, `収容率 ${now}%・数を減らすか、ろ過を増やしましょう`) };
    const bad = found.find(r => r.level === 'bad');
    if (bad) return { lv: 'bad', head: L('손볼 곳이 있는 어항', 'Something needs fixing', '見直したい水槽'), sub: say(bad) };
    if (ad > 100) return { lv: 'warn', head: L('다 자라면 비좁아질 어항', 'Too small once they grow up', '成長すると狭くなる水槽'), sub: L(`지금 수용률 ${now}% · 다 자라면 ${ad}%`, `Stocking ${now}% now · ${ad}% full-grown`, `収容率 今 ${now}%・成長後 ${ad}%`) };
    if (found.length) return { lv: 'warn', head: L('조금만 손보면 좋은 어항', 'Nearly there', 'あと少しで良くなる水槽'), sub: say(found[0]) };
    const fit = stock.length > 1 ? L(`${stock.length}종이 서로 잘 맞고, `, `${stock.length} species that get along · `, `${stock.length}種の相性が良く、`) : '';
    return { lv: 'ok', head: ad <= 60 ? L('여유 있는 어항', 'Plenty of room', 'ゆとりのある水槽') : L('알맞게 찬 어항', 'Nicely stocked', 'ちょうどよい水槽'), sub: fit + L(`다 자라도 수용률 ${ad}%`, `${ad}% stocked when full-grown`, `成長後も収容率 ${ad}%`) };
  }
  function buildShareImage(opts = {}) {
    const srcRaw = document.getElementById('aquariumCanvas'); if (!srcRaw) return null;
    const src = (opts && opts.cachedSnap && opts.cachedSnap.width >= 80 && opts.cachedSnap.height >= 80)
      ? opts.cachedSnap
      : captureCleanTankCanvas(srcRaw);
    if (!src || !src.width || !src.height) return null;
    if (opts && opts.cleanOnly) {
      const c = document.createElement('canvas');
      c.width = src.width; c.height = src.height;
      const x = c.getContext('2d');
      x.fillStyle = '#0b1730'; x.fillRect(0, 0, c.width, c.height);
      x.imageSmoothingQuality = 'high';
      x.drawImage(src, 0, 0);
      return c;
    }
    const W = 1080, P = 44, tw = W - 2 * P, th = Math.round(tw * src.height / src.width), d = getTankDims();
    const short = (id) => loc(SPECIES.find(x => x.id === id)?.name || {}).split(' (')[0].split('（')[0];
    const fish = Object.entries(state.stockCounts || {}).filter(([id, n]) => n > 0 && SPECIES.some(x => x.id === id)).sort((a, b) => b[1] - a[1]);
    const nFish = fish.reduce((a, [, n]) => a + n, 0), shown = fish.slice(0, 10), more = fish.length - shown.length;
    const rows = Math.ceil((shown.length + (more > 0 ? 1 : 0)) / 2);
    const plNames = [...new Set((state.plantItems || []).map(it => loc(PLANTS.find(p => p.id === it.id)?.name || {}).split(' (')[0].split('（')[0]).filter(Boolean))];
    const plLine = plNames.length ? `🌿 ${plNames.slice(0, 5).join(' · ')}${plNames.length > 5 ? ` +${plNames.length - 5}` : ''}` : '';
    const subNm = loc(getSubstrate().name).split(' (')[0].split('（')[0];
    const filtNm = (state.selectedFilterIds || []).map(id => loc(FILTERS.find(f => f.id === id)?.name || {}).split(' (')[0].split('（')[0]).filter(Boolean).slice(0, 2).join(' + ') || L('무여과', 'No filter', 'ろ過なし');
    const lightNm = loc(getLight().name).split(' (')[0].split('（')[0];
    const ht = getHeater();
    const htNm = ht && ht.id !== 'none' ? ` · ${ht.cooling ? '❄️' : '🔥'} ${loc(ht.name).split(' (')[0].split('（')[0]}` : '';
    const clr = typeof SJ.getCooler === 'function' ? SJ.getCooler() : null;
    const clrNm = clr && clr.id !== 'none' && !(ht && ht.cooling) ? ` · ❄️ ${loc(clr.name).split(' (')[0].split('（')[0]}` : '';
    const co2Nm = state.co2Mode === 'pressurized' ? ` · 🫧 ${L('고압 CO₂', 'CO₂', '添加CO₂')}` : (state.co2Mode === 'diy' ? ` · 🫧 ${L('자작 CO₂', 'DIY CO₂', '発酵CO₂')}` : '');
    const wv = getWavePump();
    const wvNm = wv && wv.id !== 'none' ? ` · 🌊 ${loc(wv.name).split(' (')[0].split('（')[0]}` : '';
    const bl = getBaskLamp();
    const blNm = bl && bl.watts > 0 ? ` · ☀️ ${loc(bl.name).split(' (')[0].split('（')[0]}` : '';
    const comp = state.computed || {};
    const specLine = `🧰 ${subNm} · ${filtNm} · ${lightNm}${htNm}${clrNm}${co2Nm}${wvNm}${blNm}`;
    const chemLine = `💧 ${fmtTemp(comp.temp ?? 25)} · pH ${comp.ph ?? 7.0} · GH ${comp.gh ?? 5.0} · ${L('월 전기세', 'Est. power', '電気代')} ${monthlyCostText()}`;
    const F = (px, w = 700) => `${w} ${px}px system-ui, -apple-system, 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', 'Hiragino Sans', 'Yu Gothic', sans-serif`;
    const vd = opts && opts.verdict === false ? null : tankVerdict();
    // the reason ends in its verb in Korean and Japanese ("… may eat"), so a long one is not cut: first the notes in brackets go, then it takes a second line
    const vdLines = vd ? (() => {
      const g = document.createElement('canvas').getContext('2d'); g.font = F(24, 500);
      const fits = (s) => g.measureText(s).width <= tw - 48;
      if (fits(vd.sub)) return [vd.sub];
      const s = vd.sub.replace(/\s*[(（][^()（）]*[)）]/g, '');
      if (fits(s)) return [s];
      const parts = s.match(state.lang === 'ja' ? /[^、。, ]?[、。, ]+|[^、。, ]/g : /\S+\s*/g) || [s];
      let a = ''; while (parts.length && fits((a + parts[0]).trimEnd())) a += parts.shift();
      if (state.lang === 'ja' && parts.length) {   // no spaces to break at: after a comma or を・と, not inside a word
        const k = Math.max(...['、', ',', 'を', 'と'].map(ch => a.lastIndexOf(ch))) + 1;
        if (k > a.length * 0.5) { parts.unshift(a.slice(k)); a = a.slice(0, k); }
      }
      return [a.trimEnd(), parts.join('').trimStart()].filter(Boolean);
    })() : [];
    const vdH = vd ? 96 + (vdLines.length - 1) * 32 : 0;
    const H = P + 70 + 18 + th + (vd ? 20 + vdH : 0) + 30 + 78 + 44 + (rows ? 20 + rows * 44 : 0) + (plLine ? 42 : 0) + 34 + 40 + P;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0b1730'); bg.addColorStop(1, '#0a2238'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
    let y = P; x.textBaseline = 'top';
    const trunc = (txt, maxW) => { let t = txt; while (t.length > 2 && x.measureText(t).width > maxW) t = t.slice(0, -2) + '…'; return t; };
    const actSlot = typeof SJ.slotsLoad === 'function' ? (() => { const st = SJ.slotsLoad(); return st.slots.find(s => s.id === st.activeId); })() : null;
    const customTitle = opts && typeof opts.title === 'string' ? opts.title.trim() : '';
    const cardTitle = customTitle || (actSlot ? `${actSlot.name}` : L('나의 어항 스펙 카드', 'My Aquarium Spec Card', 'わたしの水槽スペック'));
    const lit = (state.computed && state.computed.netL) || Math.round(d.w * d.d * d.h / 1000);   // the same water volume the tank's own label shows
    const dimsTxt = state.lang === 'en'
      ? `${Math.round(d.w / 2.54)}×${Math.round(d.d / 2.54)}×${Math.round(d.h / 2.54)} in (${d.w}×${d.d}×${d.h}cm) · ${Math.max(0.1, Number((lit / 3.78541).toFixed(lit < 20 ? 1 : 0)))} gal`
      : `${d.w}×${d.d}×${d.h}cm · ${fmtVol(lit)}`;
    x.font = F(state.lang === 'en' ? 24 : 30, 600);
    const dimsW = Math.min(tw * 0.56, x.measureText(dimsTxt).width);
    x.fillStyle = '#93c5fd'; x.textAlign = 'right'; x.fillText(trunc(dimsTxt, tw * 0.56), W - P, y + (state.lang === 'en' ? 16 : 12)); x.textAlign = 'left';
    x.fillStyle = '#f1f5f9'; const titleW = Math.max(240, tw - dimsW - 28); let tpx = 44; x.font = F(tpx, 800);
    while (tpx > 32 && x.measureText(cardTitle).width > titleW) x.font = F(--tpx, 800);   // a long name gets smaller before it is cut
    x.fillText(trunc(cardTitle, titleW), P, y + Math.round((44 - tpx) / 2));
    y += 70 + 18;
    x.save(); const r = 22; x.beginPath(); x.moveTo(P + r, y); x.arcTo(P + tw, y, P + tw, y + th, r); x.arcTo(P + tw, y + th, P, y + th, r); x.arcTo(P, y + th, P, y, r); x.arcTo(P, y, P + tw, y, r); x.closePath(); x.clip();
    x.fillStyle = '#123a5c'; x.fillRect(P, y, tw, th); x.imageSmoothingQuality = 'high'; x.drawImage(src, P, y, tw, th); x.restore();
    y += th;
    if (vd) {
      const [col, back] = { ok: ['#5eead4', 'rgba(20, 184, 166, 0.16)'], warn: ['#fcd34d', 'rgba(245, 158, 11, 0.16)'], bad: ['#fda4af', 'rgba(244, 63, 94, 0.16)'] }[vd.lv];
      y += 20; x.fillStyle = back; x.beginPath(); if (x.roundRect) x.roundRect(P, y, tw, vdH, 14); else x.rect(P, y, tw, vdH); x.fill();
      x.fillStyle = col; x.fillRect(P, y + 14, 6, vdH - 28);
      x.font = F(35, 800); x.fillText(trunc(vd.head, tw - 48), P + 26, y + 13);
      x.fillStyle = '#e2e8f0'; x.font = F(24, 500); vdLines.forEach((s, i) => x.fillText(trunc(s, tw - 48), P + 26, y + 57 + i * 32));
      y += vdH;
    }
    y += 30;
    x.fillStyle = 'rgba(15, 23, 42, 0.72)'; x.beginPath(); if (x.roundRect) x.roundRect(P, y, tw, 72, 14); else x.rect(P, y, tw, 72); x.fill();
    x.strokeStyle = 'rgba(56, 189, 248, 0.28)'; x.lineWidth = 1.5; x.stroke();
    x.fillStyle = '#bae6fd'; x.font = F(23, 600); x.fillText(trunc(specLine, tw - 36), P + 18, y + 12);
    x.fillStyle = '#94a3b8'; x.font = F(22, 500); x.fillText(trunc(chemLine, tw - 36), P + 18, y + 42);
    y += 84;
    x.fillStyle = '#e2e8f0'; x.font = F(30, 700);
    x.fillText(`${L(`생물 ${nFish}마리`, `${nFish} animal${nFish === 1 ? '' : 's'}`, `生体 ${nFish}匹`)}  ·  ${L(`수초 ${state.plantItems.length}포기`, `${state.plantItems.length} plant${state.plantItems.length === 1 ? '' : 's'}`, `水草 ${state.plantItems.length}株`)}  ·  ${L(`유목·돌 ${state.hardscapeItems.length}개`, `${state.hardscapeItems.length} wood & stone`, `流木・石 ${state.hardscapeItems.length}個`)}`, P, y);
    y += 42;
    if (rows) { y += 18; x.font = F(28, 500); const cw = (W - 2 * P) / 2;
      const cell = (i, name, n) => { const cx = P + (i % 2) * cw, cy = y + Math.floor(i / 2) * 44; x.fillStyle = '#2dd4bf'; x.beginPath(); x.arc(cx + 9, cy + 16, 6, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#cbd5e1'; let t = name; const tail = n ? ` ×${n}` : ''; while (t.length > 2 && x.measureText(t + tail).width > cw - 50) t = t.slice(0, -2) + '…'; x.fillText(t + tail, cx + 28, cy); };
      shown.forEach(([id, n], i) => cell(i, short(id), n)); if (more > 0) cell(shown.length, L(`그 밖에 ${more}종`, `and ${more} more`, `ほか${more}種`), 0);
      y += rows * 44; }
    if (plLine) { y += 10; x.fillStyle = '#86efac'; x.font = F(24, 500); x.fillText(trunc(plLine, tw), P, y); y += 32; }
    y += 30;
    x.fillStyle = '#64748b'; x.font = F(26, 600); x.fillText(L('수조다 · 어항 레이아웃 시뮬레이터', 'Sujoda · aquarium layout simulator', 'スジョダ · 水槽レイアウトシミュレーター'), P, y);
    x.fillStyle = '#38bdf8'; x.textAlign = 'right'; x.font = F(28, 800); x.fillText('sujoda.kr', W - P, y - 1); x.textAlign = 'left';
    return c;
  }
  // a phone that can hand a picture to another app (KakaoTalk keeps only the words when it is given words and a link)
  function canSendPicture() {
    try { return !!navigator.share && !!navigator.canShare && matchMedia('(pointer: coarse)').matches && navigator.canShare({ files: [new File([new Uint8Array(1)], 'a.png', { type: 'image/png' })] }); } catch (_) { return false; }
  }
  async function openShareModal() {
    const m = document.getElementById('shareModal');
    const body = document.getElementById('shareBody'), acts = document.getElementById('shareActions');
    document.getElementById('txtShareTitle').textContent = L('🔗 세팅 공유', '🔗 Share this setup', '🔗 設定を共有');
    const empty = !state.hardscapeItems.length && !state.plantItems.length && !Object.values(state.stockCounts).some(n => n > 0);
    if (empty) { showToast(L('먼저 수초나 생물을 넣어 어항을 꾸며 주세요', 'Add some plants or livestock first', 'まず水草や生体を入れてください'), 'warn'); return; }
    const payload = buildSharePayload();
    const url = `${shareLinkBase()}#s=${await encodeShare(payload)}`;
    const actSlot = typeof SJ.slotsLoad === 'function' ? (() => { const st = SJ.slotsLoad(); return st.slots.find(s => s.id === st.activeId); })() : null;
    const defaultTitle = actSlot ? actSlot.name : L('나의 어항 스펙 카드', 'My Aquarium Spec Card', 'わたしの水槽スペック');
    const srcRaw = document.getElementById('aquariumCanvas');
    m._cachedCleanSnap = srcRaw ? captureCleanTankCanvas(srcRaw) : null;
    m._imgOpts = { title: defaultTitle, cleanOnly: false, cachedSnap: m._cachedCleanSnap };
    let pic = ''; try { const ic = buildShareImage(m._imgOpts); if (ic) pic = ic.toDataURL('image/jpeg', 0.82); } catch (_) {}
    body.innerHTML = `${pic ? `<img class="share-img" id="shareImg" alt="${L('내 어항 이미지', 'Picture of my aquarium', '水槽の画像')}" src="${pic}">` : ''}
      ${pic ? `<div class="share-img-opts"><input type="text" id="shareCardTitle" maxlength="24" value="${escA(defaultTitle)}" placeholder="${L('카드 제목 (선택)', 'Card title (optional)', 'カードタイトル')}" aria-label="${L('스펙 카드 제목', 'Spec card title', 'スペックカード名')}"><label class="share-clean-lbl"><input type="checkbox" id="shareCleanOnly"><span>${L('어항 사진만', 'Tank only', '水槽のみ')}</span></label><label class="share-clean-lbl"><input type="checkbox" id="shareVerdict" checked><span>${L('한 줄 평', 'Verdict', '評価')}</span></label></div>` : ''}
      <div class="share-sum">${shareSummary(payload)}</div>
      <input class="share-url" id="shareUrl" readonly value="${escA(url)}" aria-label="${L('공유 링크 주소', 'Share link URL', '共有リンクURL')}">
      ${url.length > 460 ? `<p class="share-note">⚠️ ${L('담긴 것이 많아 링크가 길어요. 글자 수 제한이 있는 앱(쓰레드 500자 등)에서는 잘릴 수 있으니 이미지로 공유해 주세요.', 'This tank holds a lot, so its link is long. Apps with a length limit (Threads: 500 characters) may cut it — share the picture there instead.', '内容が多いためリンクが長くなっています。文字数制限のあるアプリ（Threadsは500文字など）では切れることがあるので、画像で共有してください。')}</p>` : ''}
      <p class="share-note">${L('이 링크를 열면 같은 수조·장비·레이아웃·생물 구성이 그대로 열려요. 세팅 정보는 링크 주소 안에만 담기고 서버에 올라가지 않아요. 수질·날짜 같은 진행 상태는 담기지 않아요.', 'Opening this link loads the same tank, equipment, layout and livestock. The setup lives only inside the link and is not uploaded anywhere. Water values and the simulation day are not included.', 'このリンクを開くと、同じ水槽・機材・レイアウト・生体の構成がそのまま開きます。設定はリンクの中だけに入っていて、サーバーには送られません。水質や日付などの進行状況は含まれません。')}</p>`;
    acts.innerHTML = `${navigator.share ? `<button type="button" class="btn btn-sm" data-share-act="native">📤 ${pic && canSendPicture() ? L('사진 보내기 + 링크 복사', 'Send picture + copy link', '画像を送る＋リンクをコピー') : L('앱으로 보내기', 'Send…', '送る')}</button>` : ''}
      <button type="button" class="btn btn-sm" data-share-act="text">📝 ${L('텍스트 스펙 복사', 'Copy spec text', 'スペックコピー')}</button>
      ${pic ? `<button type="button" class="btn btn-sm" data-share-act="image">🖼️ ${L('이미지 저장', 'Save picture', '画像を保存')}</button>` : ''}
      <button type="button" class="btn btn-teal btn-sm" data-share-act="copy">📋 ${L('링크 복사', 'Copy link', 'リンクをコピー')}</button>`;
    m.dataset.mode = 'out'; m._url = url;
    m.classList.add('open');
  }
  function openImportModal(o) {
    const m = document.getElementById('shareModal');
    const hasOwn = typeof SJ.isTankEmpty === 'function' ? !SJ.isTankEmpty() : true;
    const canBackup = hasOwn && typeof SJ.saveToSlot === 'function' && (typeof SJ.slotsLoad !== 'function' || SJ.slotsLoad().slots.length < 6);
    document.getElementById('txtShareTitle').textContent = L('🔗 공유받은 어항 세팅', '🔗 Shared aquarium setup', '🔗 共有された水槽設定');
    const inSlot = hasOwn && SJ.activeSlotKept?.(), offerBackup = canBackup && !(inSlot && !SJ.isActiveSlotDirty?.());   // already in its slot, unchanged: a backup would be a second, identical slot
    document.getElementById('shareBody').innerHTML = `<div class="share-sum">${shareSummary(o)}</div>
      <p class="share-note">${inSlot
        ? L(`지금 어항은 고친 그대로 “${escA(inSlot.name)}” 슬롯에 남아요. 내 어항에서 언제든 다시 열 수 있어요.`, `Your current tank stays in its slot “${escA(inSlot.name)}” as it is now. Open it again from My tanks at any time.`, `今の水槽は、変更した内容のまま「${escA(inSlot.name)}」スロットに残ります。マイ水槽からいつでも開けます。`)
        : hasOwn
        ? (canBackup
          ? L('지금 화면의 어항이 이 세팅으로 바뀌며 자동 저장도 덮어써져요. 내 어항을 안전하게 남겨 두려면 "슬롯 백업 후 열기"를 눌러 주세요.', 'This will replace your current tank on screen and overwrite auto-save. Tap "Backup to slot & open" to keep your current tank safe.', '今の水槽はこの設定に置き換わり、自動保存も上書きされます。今の水槽を残すには「スロットに退避して開く」を押してください。')
          : L('지금 화면의 어항이 이 세팅으로 바뀌며 자동 저장도 덮어써져요. 슬롯(6/6)이 가득 찼지만, 연 직후 ↶ 되돌리기로 이전 어항으로 돌아올 수 있어요.', 'This replaces your current tank and auto-save. Your slots (6/6) are full, but you can still tap ↶ Undo right after opening.', '今の水槽と自動保存が置き換わります。スロット(6/6)が満杯ですが、開いた直後に↶元に戻すで戻せます。'))
        : L('공유받은 세팅으로 어항을 바로 열어요.', 'Open this shared aquarium setup right away.', '共有された設定ですぐに水槽を開きます。')}</p>`;
    document.getElementById('shareActions').innerHTML = `<button type="button" class="btn btn-sm" data-share-act="close">${L('내 세팅 유지', 'Keep mine', '自分の設定のまま')}</button>
      ${offerBackup ? `<button type="button" class="btn btn-sm" data-share-act="import-backup">💾 ${L('슬롯 백업 후 열기', 'Backup to slot & open', 'スロットに退避して開く')}</button>` : ''}
      <button type="button" class="btn btn-teal btn-sm" data-share-act="import">${L('이 세팅 열기', 'Open this setup', 'この設定を開く')}</button>`;
    m.dataset.mode = 'in'; m._payload = o;
    m.classList.add('open');
  }
  // a species page links here with ?fish=<id>: show that animal's details (with this tank's compatibility) and leave the tank as it is
  // ?go=native|world|biotope|turtle|fish|find, ?preset=<setupId>, ?tool=recommend|weight|calc|symptom
  // the simple home's first visit keeps the example tank out of sight behind the welcome card; what speaks of "this tank" brings it on screen first
  function showHiddenExample() {
    if (!document.body.classList.contains('sh-start') || !SJ.isExampleTank?.()) return false;
    const k = document.querySelector('#simpleCard [data-sh="keep"]'); if (!k) return false;
    k.click(); return true;
  }
  function handleGoLinkOnLoad() {
    let sp = null;
    try { sp = new URLSearchParams(location.search); } catch (_) {}
    if (!sp) return false;
    const go = sp.get('go'), preset = sp.get('preset'), tool = sp.get('tool');
    if (!go && !preset && !tool) return false;
    try {
      const u = new URL(location.href);
      u.searchParams.delete('go'); u.searchParams.delete('preset'); u.searchParams.delete('tool');
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (_) {}
    if (tool && ['recommend', 'weight', 'calc', 'acclimate', 'symptom'].includes(tool) && typeof SJ.openToolsModal === 'function') {
      document.querySelector('[data-start="close"]')?.click();
      const shown = (tool === 'recommend' || tool === 'weight') && showHiddenExample();   // these two read the tank
      SJ.openToolsModal(tool);
      if (shown) showToast(L('🐠 견본 어항 기준으로 보여 드려요 · 닫으면 어항이 보여요', '🐠 Shown for an example tank · close this to see the tank', '🐠 見本の水槽を基準に表示します · 閉じると水槽が見えます'), 'note');
      return true;
    }
    if (preset && (SJ.SETUP_PRESETS || []).some(p => p.id === preset)) {
      document.querySelector('[data-start="close"]')?.click();
      // asked for by a link: it is their tank now, even when it is the one the example shows
      const own = () => { applySetupPreset(preset); SJ.ownTank?.(); };
      if (SJ.isTankEmpty() || SJ.isExampleTank?.()) own();
      else confirmReplace('tank', own);
      return true;
    }
    if (go === 'find') { document.querySelector('[data-start="close"]')?.click(); window.sjTrack?.('find_open', { from: 'link' }); SJ.needFind().then(() => { SJ.renderFind(); document.getElementById('findModal')?.classList.add('open'); }).catch(() => {}); return true; }
    if (go && PRESET_GROUPS.some(g => g.id === go)) { SJ.presetGroup = go; SJ.presetQuery = ''; SJ.presetLevel = 0; SJ.presetSize = 'all'; openPresetModal(); return true; }
    return false;
  }
  function handleFishLinkOnLoad() {
    if (handleGoLinkOnLoad()) return;
    let id = null;
    try { id = new URLSearchParams(location.search).get('fish'); } catch (_) {}
    if (!id || !SPECIES.some(s => s.id === id)) return;
    try { const u = new URL(location.href); u.searchParams.delete('fish'); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (_) {}
    document.querySelector('[data-start="close"]')?.click();
    // a first visit in the simple home: the example tank is out of sight behind the welcome card, yet the details would judge the animal against it
    // and "+1" would add to it. Shown first, as "look at an example tank" does, so the tank being talked about is the one on screen
    const shown = showHiddenExample();
    SJ.openDetailModal('fish', id);
    if (shown) showToast(L('🐠 견본 어항에 넣어 보며 궁합을 확인해요 · 닫으면 어항이 보여요', '🐠 Checked against an example tank · close this to see the tank', '🐠 見本の水槽で相性を確認します · 閉じると水槽が見えます'), 'note');
  }
  // a link pasted into (or tapped for) a tab where the site is open already changes only what follows the #: no reload, so it is taken up here
  function bindSharedLinks() {
    window.addEventListener('hashchange', () => {
      if (!/[#&]s=[A-Za-z0-9_-]+/.test(location.hash || '')) return;
      for (let i = 0; i < 6 && document.querySelector('#view3d, .modal-backdrop.open, #replaceConfirm'); i++) document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));   // whatever is open would hide it
      handleSharedLinkOnLoad();
    });
  }
  async function handleSharedLinkOnLoad() {
    const mt = (location.hash || '').match(/[#&]s=([A-Za-z0-9_-]+)/);
    if (!mt) return;
    try { history.replaceState(null, '', location.href.split('#')[0]); } catch (_) {}
    let o = null;
    try { o = await decodeShare(mt[1]); } catch (_) {}
    if (!o || typeof o !== 'object') { showToast(L('공유 링크가 중간에 잘린 것 같아요. 보낸 분께 새 링크를 부탁해 주세요', 'This shared link seems to have been cut short. Ask the sender for a new one', '共有リンクが途中で切れているようです。送ってくれた人に新しいリンクをもらってください'), 'warn'); return; }
    const empty = !state.hardscapeItems.length && !state.plantItems.length && !Object.values(state.stockCounts).some(n => n > 0);
    if (empty || SJ.isExampleTank?.()) { applySharePayload(o); historyCheckpoint(); showToast(L('🔗 공유받은 세팅을 열었어요', '🔗 Opened the shared setup', '🔗 共有された設定を開きました'), 'ok'); }
    else openImportModal(o);
  }
  // 🛒 what this tank needs, grouped, each with a shopping search for the visitor's language
  function buyListGroups() {
    const short = (n) => String(n).split(' (')[0].split('（')[0].trim();
    const dims = getTankDims(), sub = getSubstrate(), G = [];
    const tankRowKey = state.tankPresetId === 'custom' ? `custom:${dims.w}x${dims.d}x${dims.h}` : (state.tankPresetId || 'tank');
    G.push({ k: 'tank', title: L('수조', 'Tank', '水槽'), rows: [{ name: `${L('수조', 'Aquarium', '水槽')} ${dims.w}×${dims.d}×${dims.h}cm`, q: `${L('어항', 'aquarium tank', '水槽')} ${dims.w}cm`, qty: '', id: state.tankPresetId || 'tank', rowKey: tankRowKey, ck: 'tank' }] });
    if (sub.id !== 'bare') {
      const sc = typeof SJ.substrateCalc === 'function' ? SJ.substrateCalc() : null;
      const needL = sc ? Math.max(1, Math.round(sc.needL * 10) / 10) : Math.max(1, Math.round(dims.w * dims.d * state.substrateDepthCm / 1000));
      const planRows = sc && sc.plan && Array.isArray(sc.plan.plan) ? sc.plan.plan : [];
      const packStr = planRows.length ? planRows.map(([sz, n]) => `${sz}${sc.cfg.unit}×${n}`).join('+') : '';
      const packTxt = packStr ? (state.lang === 'en' ? ` · ${packStr}` : ` (${packStr})`) : '';
      const qtyTxt = sc && sc.cfg.unit === 'kg'
        ? L(`약 ${Math.round(sc.kg * 10) / 10}kg${packTxt}`, `~${SJ.fmtKg ? SJ.fmtKg(Math.round(sc.kg * 10) / 10) : `${Math.round(sc.kg * 10) / 10} kg`}${packTxt}`, `約${Math.round(sc.kg * 10) / 10}kg${packTxt}`)
        : L(`약 ${needL}L${packTxt}`, `~${fmtVol(needL)}${packTxt}`, `約${needL}L${packTxt}`);
      G.push({ k: 'substrate', title: L('바닥재', 'Substrate', '底床'), rows: [{ name: short(loc(sub.name)), q: `${L('어항', 'aquarium', '水槽')} ${short(loc(sub.name))}`, qty: qtyTxt, needL, id: sub.id, ck: 'substrate' }] });
    }
    const gearId = (d) => d.type === 'filter' ? d.key : d.key === 'heater' ? getHeater().id : d.key === 'cooler' ? (SJ.getCooler ? SJ.getCooler().id : 'cooler') : d.key === 'light' ? getLight().id : d.key === 'air' ? getAirPump().id : d.key === 'wave' ? getWavePump().id : d.key === 'bask' ? getBaskLamp().id : d.key;
    const gear = getPowerDevices().map(d => {
      let dispName = short(d.name);
      let qStr = `${L('어항', 'aquarium', '水槽')} ${short(d.name)}`;
      if (d.key === 'co2') {
        dispName = L('고압 CO₂ 세트 (실린더·레귤레이터·확산기)', 'Pressurised CO₂ kit (cylinder · regulator · diffuser)', '添加式CO₂セット（ボンベ・レギュレーター・拡散器）');
        qStr = L('어항 고압 CO2 세트', 'aquarium pressurized CO2 kit', '水槽 CO2 添加セット');
      }
      else if (d.ftype === 'sponge' && state.airPumpId === 'none') dispName += L(' (+기포기 필요)', ' (+air pump req.)', '（+エアポンプ必要）');
      return { name: dispName, q: qStr, qty: d.watts ? `${d.watts}W` : '', id: gearId(d), ck: d.type === 'filter' ? 'filter_' + d.ftype : d.type };
    });
    if (state.co2Mode === 'pressurized' && !gear.some(g => g.ck === 'co2')) {
      gear.push({ name: L('고압 CO₂ 세트 (실린더·레귤레이터·확산기)', 'Pressurised CO₂ kit (cylinder · regulator · diffuser)', '添加式CO₂セット（ボンベ・レギュレーター・拡散器）'), q: L('어항 고압 CO2 세트', 'aquarium pressurized CO2 kit', '水槽 CO2 添加セット'), qty: '', id: 'co2', ck: 'co2' });
    }
    if (state.co2Mode === 'diy') gear.push({ name: L('자작 CO₂ 세트', 'DIY CO₂ kit', '発酵式CO₂キット'), q: L('어항 자작 CO2 세트', 'aquarium DIY CO2 kit', '水槽 発酵式 CO2 キット'), qty: '', id: 'co2_diy', ck: 'co2' });
    if (gear.length) G.push({ k: 'gear', title: L('장비', 'Equipment', '機材'), rows: gear });
    const count = (items, defs, k, title, word, ckOf = () => k) => {
      const m = new Map(); items.forEach(it => m.set(it.id, (m.get(it.id) || 0) + 1));
      const rows = [...m].map(([id, n]) => { const d = defs.find(x => x.id === id); return d ? { name: short(loc(d.name)), q: `${word} ${short(loc(d.name))}`.trim(), qty: `×${n}`, id, ck: ckOf(d) } : null; }).filter(Boolean);
      if (rows.length) G.push({ k, title, rows });
    };
    const HS_STONE = ['bio_gravel_pile', 'bio_cobble', 'bio_pebbles', 'bio_rock_pile'];
    count(state.hardscapeItems, HARDSCAPES, 'hardscape', L('돌·유목·장식', 'Hardscape', '石・流木・飾り'), L('어항', 'aquarium', '水槽'),
      (d) => 'hs_' + (HS_STONE.includes(d.id) ? 'stone' : d.id === 'bio_coconut' ? 'decor' : d.cat));
    count(state.plantItems, PLANTS, 'plant', L('수초', 'Plants', '水草'), L('수초', 'aquarium plant', '水草'), () => 'plant');
    const supplies = [
      { name: L('물갈이제 (염소제거제)', 'Water conditioner (dechlorinator)', 'カルキ抜き（水質調整剤）'), q: L('어항 물갈이제 염소제거제', 'aquarium water conditioner dechlorinator', '水槽 カルキ抜き 水質調整剤'), qty: '', id: 'sup_dechlor', ck: 'supplies' },
      { name: L('수조 온도계', 'Aquarium thermometer', '水槽用温度計'), q: L('어항 온도계', 'aquarium thermometer', '水槽 温度計'), qty: '', id: 'sup_thermometer', ck: 'supplies' },
      { name: L('수질 테스트킷', 'Water test kit (NH₃·NO₂·NO₃)', '水質検査キット'), q: L('어항 수질 테스트킷', 'aquarium master water test kit', '水槽 水質検査キット'), qty: '', id: 'sup_testkit', ck: 'supplies' },
      { name: L('환수용 사이펀', 'Gravel siphon (water changer)', '水換えサイフォン'), q: L('어항 환수 사이펀', 'aquarium gravel vacuum siphon', '水槽 水換え サイフォン'), qty: '', id: 'sup_siphon', ck: 'supplies' },
    ];
    if (state.liquidFert) supplies.unshift({ name: L('수초 액체 비료', 'Liquid plant fertiliser', '水草用液体肥料'), q: L('어항 수초 액체비료', 'aquarium liquid plant fertilizer', '水槽 水草 液体肥料'), qty: '', id: 'liquid_fert', ck: 'plant' });
    G.push({ k: 'supplies', title: L('필수 관리 용품', 'Care essentials', '必須メンテナンス用品'), rows: supplies });
    const stock = Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0).map(([id, n]) => { const d = SPECIES.find(x => x.id === id); return d ? { id, name: short(loc(d.name)), q: short(loc(d.name)), qty: L(`${n}마리`, `×${n}`, `${n}匹`) } : null; }).filter(Boolean);
    if (stock.length) G.push({ k: 'stock', title: L('생물', 'Livestock', '生体'), rows: stock });
    // what may not be bought in Japan is said so, and gets no shop link and no price there (SJ.jpBanned is false in the other languages)
    G.forEach(g => g.rows.forEach(r => { if (SJ.jpBanned?.(r.id)) { r.banned = true; r.name += '（日本では購入・飼育できません）'; } }));
    return G;
  }
  // AFFILIATE LINKS for the shopping list. Empty = plain shop searches and no disclosure (as before). Fill one in and that
  // language's "Search" links become affiliate links, get rel="sponsored", and the list shows the disclosure the programme requires.
  //   amazonCom / amazonJp: Amazon Associates tracking ID ('xxxx-20' / 'xxxx-22'), added to the search link as &tag=
  //   koTemplate: a search-link template for a Korean partner programme, with {q} where the search words go and {k} for the
  //               list section (e.g. 'https://go.sujoda.kr/c?q={q}&k={k}', the Coupang Partners redirector in tools/coupang-worker).
  //               Live animals (section 'stock') always stay a plain Naver search: they are not sold there.
  //   koNote: the disclosure sentence that programme asks for.
  //   koLinks: Coupang Partners links made by hand in the Partners site (no API needed), as https://link.coupang.com/a/…
  //            item: { <catalogue id>: link } for one product; cat: { <section key>: link } for every item of that kind.
  //            Section keys: tank, substrate, filter_canister, filter_hob, filter_internal, filter_overhead, filter_sponge,
  //            filter_sump, heater, chiller, light, co2, air, bask, wave, hs_wood, hs_stone, hs_bio, hs_decor, hs_turtle, plant.
  //            An item with no link of its own or of its section stays a plain Naver search (no tag, no disclosure for it).
  const _cpData = SJ.COUPANG_LINKS || { cat: {}, item: {} };
  const AFFILIATE = { amazonCom: 'aquarium04e-20', amazonJp: '', koTemplate: '', koNote: _cpData.note || '',
    koLinks: { item: _cpData.item || {}, cat: _cpData.cat || {} } };
  const CP_LINK = /^https:\/\/(?:link\.coupang\.com\/a\/[A-Za-z0-9_-]+|coupa\.ng\/[A-Za-z0-9_-]+)$/;
  const CP_NOTE = '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.';
  function koItemLinkFor(row) {
    const u = (AFFILIATE.koLinks?.item || {})[row.id];
    return CP_LINK.test(u || '') ? u : '';
  }
  function koLinkFor(row) {
    const m = AFFILIATE.koLinks || {}, u = (m.item || {})[row.id] || (m.cat || {})[row.ck];
    return CP_LINK.test(u || '') ? u : '';
  }
  function buyLinkLabel(kind, row = {}) {
    return L('검색 ›', 'Search ›', '探す ›');
  }
  const AFF_ID = /^[A-Za-z0-9._-]{2,40}$/;
  function buyAffiliate() {
    if (state.lang === 'ko') return /^https:\/\/[^\s]+\{q\}/.test(AFFILIATE.koTemplate || '');
    return AFF_ID.test(state.lang === 'ja' ? AFFILIATE.amazonJp : AFFILIATE.amazonCom);
  }
  // per list row: live animals never; Korean rows use a hand-made Coupang link first, then the redirector template
  function buyIsAffiliate(kind, row = {}) {
    if (kind === 'stock') return false;
    if (state.lang !== 'ko') return buyAffiliate();
    return !!koLinkFor(row) || buyAffiliate();
  }
  function buySearchUrl(q, kind = '', row = {}) {
    const e = encodeURIComponent(q), aff = buyIsAffiliate(kind, row);
    if (state.lang === 'ko') return !aff ? `https://search.shopping.naver.com/search/all?query=${e}` : (koLinkFor(row) || AFFILIATE.koTemplate.split('{q}').join(e).split('{k}').join(encodeURIComponent(kind)));
    if (state.lang === 'ja') return `https://www.amazon.co.jp/s?k=${e}` + (aff ? `&tag=${encodeURIComponent(AFFILIATE.amazonJp)}` : '');
    return `https://www.amazon.com/s?k=${e}` + (aff ? `&tag=${encodeURIComponent(AFFILIATE.amazonCom)}` : '');
  }
  const koHasLinks = () => Object.values(AFFILIATE.koLinks?.item || {}).concat(Object.values(AFFILIATE.koLinks?.cat || {})).some(u => CP_LINK.test(u || ''));
  function buyDisclosure() {
    if (!buyAffiliate() && !(state.lang === 'ko' && koHasLinks())) return '';
    return L(AFFILIATE.koNote || (koHasLinks() ? CP_NOTE : '이 목록의 "검색" 링크는 제휴 링크예요. 링크를 거쳐 구매하면 수조다가 판매처로부터 일정액의 수수료를 받을 수 있어요(구매 가격은 같아요).'),
      'The "Search" links in this list are affiliate links. As an Amazon Associate, sujoda.kr earns from qualifying purchases (your price is the same).',
      'このリストの「探す」リンクはアフィリエイトリンクです。Amazonのアソシエイトとして、sujoda.krは適格販売により収入を得ています（価格は変わりません）。');
  }
  const BUY_OWNED_KEY = 'aq_buy_owned';
  const BUY_OWNED_V2_KEY = 'aq_buy_owned_v2';
  function currentBuySlotId() {
    try { return (typeof SJ.slotsLoad === 'function' && SJ.slotsLoad().activeId) || 'default'; } catch (_) { return 'default'; }
  }
  function buyOwnedLoadAll() {
    let map = {};
    try {
      const raw = JSON.parse(localStorage.getItem(BUY_OWNED_V2_KEY) || 'null');
      if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
        for (const [sid, arr] of Object.entries(raw)) {
          if (Array.isArray(arr)) map[sid] = arr.filter(x => typeof x === 'string' && x.length <= 80).slice(0, 300);
        }
      }
    } catch (_) {}
    if (!map.default) {
      try {
        const legacy = JSON.parse(localStorage.getItem(BUY_OWNED_KEY) || '[]');
        if (Array.isArray(legacy) && legacy.length) map.default = legacy.filter(x => typeof x === 'string' && x.length <= 80).slice(0, 300);
      } catch (_) {}
    }
    return map;
  }
  function buyOwnedLoad(slotId = currentBuySlotId()) {
    const map = buyOwnedLoadAll();
    return new Set(map[slotId] || []);
  }
  function buyOwnedSave(set, slotId = currentBuySlotId()) {
    const arr = [...set].filter(x => typeof x === 'string' && x.length <= 80).slice(0, 300);
    const map = buyOwnedLoadAll();
    map[slotId] = arr;
    try { localStorage.setItem(BUY_OWNED_V2_KEY, JSON.stringify(map)); } catch (_) { showToast(SJ.saveFailText(L('⚠️ 브라우저 저장 공간이 가득 차서 저장하지 못했어요', '⚠️ Browser storage is full — could not save', '⚠️ 保存容量がいっぱいで保存できませんでした')), 'warn'); return false; }
    if (slotId === 'default') { try { localStorage.setItem(BUY_OWNED_KEY, JSON.stringify(arr)); } catch (_) {} }
    return true;
  }
  function buyOwnedExportAll() {
    const map = buyOwnedLoadAll();
    const out = {};
    for (const [k, v] of Object.entries(map)) { if (v && v.length) out[k] = v; }
    return out;
  }
  function buyOwnedImportAll(obj) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return false;
    const BAD = new Set(['__proto__', 'constructor', 'prototype']);
    const clean = {};
    for (const [sid, arr] of Object.entries(obj)) {
      if (!BAD.has(sid) && /^[A-Za-z0-9_-]{1,40}$/.test(sid) && Array.isArray(arr)) {
        clean[sid] = arr.filter(x => typeof x === 'string' && x.length <= 80 && !/[<>]/.test(x)).slice(0, 300);
      }
    }
    try { localStorage.setItem(BUY_OWNED_V2_KEY, JSON.stringify(clean)); } catch (_) { return false; }
    try { localStorage.setItem(BUY_OWNED_KEY, JSON.stringify(clean.default || [])); } catch (_) {}
    return true;
  }
  const buyRowKey = (gk, r) => `${gk}:${r.rowKey || r.id || r.name}`;
  // gear that costs far more than others of its kind (KRW, wide on purpose). Shop prices abroad, looked up 2027-01: WRGB II 60, S-Line 600S, Flat Nano, Solar RGB, nanostream 6040, Hiblow; the rest are estimates
  const GEAR_KRW = {
    chihiros_wrgb2_60: [200000, 290000], twinstar_s600: [170000, 260000], onf_flat_nano: [220000, 300000], ada_solar_rgb: [680000, 1150000], high_wrgb: [80000, 250000],
    koralia_nano_240: [35000, 70000], koralia_nano_425: [35000, 70000], sicce_voyager_nano: [40000, 80000], tunze_6015: [80000, 130000], jebao_sow4: [70000, 130000], tunze_6040: [240000, 320000],
    hiblow_hp20: [180000, 360000], hiblow_hp30: [180000, 360000], hiblow_hp40: [200000, 380000], hiblow_hp60: [300000, 430000], hiblow_hp80: [320000, 480000], secoh_jdk20: [180000, 360000], secoh_jdk40: [200000, 380000],
    ylp10: [50000, 150000], ylp20: [50000, 150000], ylp40: [70000, 200000], ylp60: [70000, 200000], ylp80: [90000, 250000], ylp100: [90000, 250000]
  };
  function buyRowBudgetKrw(gk, r, dims) {
    if (r.banned) return [0, 0];
    const qtyNum = () => { const m = String(r.qty || '').match(/×(\d+)/); return m ? Number(m[1]) : 1; };
    if (gk === 'tank') {
      if (dims.w <= 35) return [22000, 42000];
      if (dims.w <= 50) return [38000, 70000];
      if (dims.w <= 70) return [60000, 120000];
      if (dims.w <= 100) return [140000, 260000];
      return [260000, 480000];
    }
    if (gk === 'substrate') {
      const l = r.needL || Math.max(1, Math.round(dims.w * dims.d * state.substrateDepthCm / 1000));
      return [Math.max(8000, Math.round(l * 2500)), Math.max(15000, Math.round(l * 4500))];
    }
    if (gk === 'gear') {
      const ck = r.ck || '';
      if (GEAR_KRW[r.id]) return GEAR_KRW[r.id].slice();
      if (ck === 'light' && getLight().id === r.id && getLight().spots) { const n = getLight().spots; return [n * 15000, n * 35000]; }   // ceiling lights: by the lamp
      if (ck.startsWith('filter_canister') || ck.startsWith('filter_sump')) return [70000, 160000];
      if (ck.startsWith('filter_')) return [10000, 32000];
      if (ck === 'light') return [20000, 75000];
      if (ck === 'co2') return r.id === 'co2_diy' ? [18000, 35000] : [95000, 185000];
      if (ck === 'heater') return [15000, 35000];
      if (ck === 'chiller') {
        if (r.id === 'chiller_comp') return [320000, 550000];
        if (r.id === 'chiller_mini' || r.id === 'chiller_18') return [70000, 140000];
        if (r.id === 'fan_cross') return [25000, 55000];
        return [15000, 32000];
      }
      if (ck === 'bask') return [25000, 55000];
      return [12000, 28000];
    }
    if (gk === 'hardscape') { const n = qtyNum(); return r.id === 'dc_moss_ball' ? [n * 2000, n * 5000] : [n * 6000, n * 15000]; }   // a marimo is a small ball of algae, not a stone
    if (gk === 'plant') { const n = qtyNum(); return [n * 3500, n * 7000]; }
    if (gk === 'supplies') return [6000, 14000];
    return [0, 0];
  }
  function formatBudgetCompact(lo, hi) {
    if (hi <= 0) return '';
    if (state.lang === 'en') {
      const a = Math.max(3, Math.round(lo / 1350)), b = Math.max(a + 2, Math.round(hi / 1350));
      return `~$${a}–${b}`;
    }
    if (state.lang === 'ja') {
      const a = Math.max(500, Math.round(lo * 0.11 / 500) * 500), b = Math.max(a + 500, Math.round(hi * 0.11 / 500) * 500);
      if (b >= 10000) {
        const aM = Number((a / 10000).toFixed(1)), bM = Math.max(Number((aM + 0.1).toFixed(1)), Number((b / 10000).toFixed(1)));
        return `約${aM.toFixed(1)}〜${bM.toFixed(1)}万`;
      }
      return `約${a.toLocaleString()}〜${b.toLocaleString()}円`;
    }
    if (hi >= 10000) {
      const a = Math.round(lo / 1000) / 10, b = Math.round(hi / 1000) / 10;
      const fmtMan = (v) => (v % 1 === 0 ? String(v) : v.toFixed(1));
      return `${fmtMan(Math.max(0.5, a))}~${fmtMan(Math.max(a + 0.5, b))}만`;
    }
    return `${Math.round(lo / 1000)}~${Math.round(hi / 1000)}천`;
  }
  // Rough indicative setup budget (KRW base, converted cleanly for EN/JA), excluding items checked as owned
  function buyBudgetRange(G, owned = new Set()) {
    const dims = getTankDims();
    let krwLo = 0, krwHi = 0, stockLeft = 0;
    const byGroup = {};
    for (const g of G) {
      let gLo = 0, gHi = 0;
      for (const r of g.rows) {
        if (owned.has(buyRowKey(g.k, r))) continue;
        if (g.k === 'stock') stockLeft++;
        const [lo, hi] = buyRowBudgetKrw(g.k, r, dims);
        gLo += lo; gHi += hi;
      }
      krwLo += gLo; krwHi += gHi;
      byGroup[g.k] = { krwLo: gLo, krwHi: gHi, text: formatBudgetCompact(gLo, gHi) };
    }
    const fmt = (lo, hi) => {
      if (hi <= 0) {
        return stockLeft > 0
          ? L('장비·용품 보유 완료 (생물 별도)', 'Gear all owned (excl. livestock)', '用品すべて所持（生体別）')
          : L('0원 (모두 보유)', '$0 (all owned)', '0円（すべて所持）');
      }
      if (state.lang === 'en') {
        const a = Math.max(3, Math.round(lo / 1350 / 5) * 5 || Math.round(lo / 1350)), b = Math.max(a + 3, Math.round(hi / 1350 / 5) * 5 || Math.round(hi / 1350));
        return `~$${a.toLocaleString()}–$${b.toLocaleString()}`;
      }
      if (state.lang === 'ja') {
        const a = Math.max(500, Math.round(lo * 0.11 / 500) * 500), b = Math.max(a + 500, Math.round(hi * 0.11 / 500) * 500);
        if (b >= 10000) {
          const aM = Number((a / 10000).toFixed(1)), bM = Math.max(Number((aM + 0.1).toFixed(1)), Number((b / 10000).toFixed(1)));
          return `約${aM.toFixed(1)}〜${bM.toFixed(1)}万円`;
        }
        return `約${a.toLocaleString()}〜${b.toLocaleString()}円`;
      }
      if (hi < 10000) return `약 ${Math.max(1, Math.round(lo / 1000))}~${Math.max(2, Math.round(hi / 1000))}천 원`;
      const a = Math.max(1, Math.round(lo / 10000)), b = Math.max(a + 1, Math.round(hi / 10000));
      return `약 ${a}~${b}만 원`;
    };
    return { krwLo, krwHi, text: fmt(krwLo, krwHi), byGroup };
  }
  // the budget of any saved setup, from the very list the shopping checklist shows for it (nothing ticked as owned)
  const BUDGET_NONE = {
    tankPresetId: 'custom', customW: 60, customD: 30, customH: 36, substrateId: 'bare', substrateDepthCm: 4, substrateSlopeCm: 0, substrateShape: 'flat', substrateShapeCm: 0,
    selectedFilterIds: [], heaterId: 'none', coolerId: 'none', lightId: 'off', lightSpots: null, co2Mode: 'none', airPumpId: 'none', wavePumpId: 'none', baskLampId: 'none',
    hardscapeItems: [], plantItems: [], stockCounts: {}, liquidFert: false
  };
  function estimateSetupBudget(data) {
    if (!data) return '';
    const keep = {};
    try {
      for (const k of Object.keys(BUDGET_NONE)) { keep[k] = state[k]; state[k] = data[k] ?? BUDGET_NONE[k]; }
      return buyBudgetRange(buyListGroups()).text;
    } finally { Object.assign(state, keep); }
  }
  let _hideOwned = false;
  function renderListModalBody() {
    const m = document.getElementById('listModal'), G = buyListGroups(), esc = (v) => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const prevScroll = m?.querySelector?.('.buy-list')?.scrollTop || 0;
    const owned = buyOwnedLoad();
    const budget = buyBudgetRange(G, owned);
    const hasAff = G.some(g => g.rows.some(r => !r.banned && buyIsAffiliate(g.k, r)));
    let total = 0, checked = 0;
    G.forEach(g => g.rows.forEach(r => { total++; if (owned.has(buyRowKey(g.k, r))) checked++; }));
    if (!checked) _hideOwned = false;
    const left = total - checked;
    const visibleGroups = _hideOwned
      ? G.map(g => ({ ...g, rows: g.rows.filter(r => !owned.has(buyRowKey(g.k, r))) })).filter(g => g.rows.length)
      : G;
    document.getElementById('txtListTitle').textContent = L('🛒 이 수조 준비물 목록', '🛒 What this tank needs', '🛒 この水槽に必要なもの');
    const dims = getTankDims();
    document.getElementById('listBody').innerHTML = `<div class="buy-prog">
        <span>${checked ? L(`✅ 보유 체크 ${checked}/${total} · 남은 준비물 <b>${left}개</b>`, `✅ Owned ${checked}/${total} · <b>${left}</b> left to buy`, `✅ 所持チェック ${checked}/${total} · 残り <b>${left}点</b>`) : L(`총 ${total}개 · 이미 가진 품목을 체크해 보세요`, `${total} item${total === 1 ? '' : 's'} · Check off items you already own`, `全${total}点 · すでにお持ちの品をチェックできます`)}</span>
        ${checked ? `<span style="display:inline-flex;gap:6px;align-items:center;"><button type="button" class="buy-clear${_hideOwned ? ' on' : ''}" data-list-act="toggle-hide-owned" aria-pressed="${_hideOwned ? 'true' : 'false'}">${_hideOwned ? L('👁️ 모두 보기', '👁️ Show all', '👁️ すべて表示') : L('🙈 보유 숨김', '🙈 Hide owned', '🙈 所持を隠す')}</button><button type="button" class="buy-clear" data-list-act="clear-owned">${L('체크 해제', 'Uncheck all', 'チェック解除')}</button></span>` : ''}
      </div>
      <div class="buy-budget"><span>💰 ${checked ? L('남은 예상 예산', 'Est. remaining budget', '残りの推定予算') : L('초기 예상 예산 (참고)', 'Est. setup budget (rough)', '初期予算の目安（参考）')}</span><b>${esc(budget.text)}</b><small>${L('생물 제외 · 브랜드별 차이 큼', 'Excl. livestock · varies by brand', '生体別・ブランドにより変動')}</small></div>
      <div class="buy-list">${visibleGroups.length ? visibleGroups.map(g => {
      const grpSub = budget.byGroup?.[g.k]?.text || '';
      return `<h4><span>${g.title}</span>${grpSub ? `<span class="buy-grp-price">${esc(grpSub)}</span>` : ''}</h4>${g.rows.map(r => {
      const aff = buyIsAffiliate(g.k, r);
      const key = buyRowKey(g.k, r);
      const isOwned = owned.has(key);
      const [pLo, pHi] = buyRowBudgetKrw(g.k, r, dims);
      const pTxt = formatBudgetCompact(pLo, pHi);
      return `<div class="buy-row${isOwned ? ' owned' : ''}"><label class="buy-chk-lbl"><input type="checkbox" class="buy-chk" data-buy-chk="${esc(key)}" ${isOwned ? 'checked' : ''}><span class="nm">${esc(r.name)}</span></label><span class="qty">${esc(r.qty)}</span>${pTxt ? `<span class="buy-item-price">${esc(pTxt)}</span>` : ''}${r.banned ? '' : `<a href="${buySearchUrl(r.q, g.k, r)}" target="_blank" rel="noopener nofollow${aff ? ' sponsored' : ''}" data-buy-kind="${g.k}"${r.ck ? ` data-buy-cat="${r.ck}"` : ''}${r.id ? ` data-buy-id="${esc(r.id)}"` : ''}>${buyLinkLabel(g.k, r)}</a>`}</div>`;
    }).join('')}`;
    }).join('') : `<div class="slot-empty">🎉 ${L('모든 준비물을 보유 체크했어요!', 'All items are checked off as owned!', 'すべての準備品が所持済みです！')}</div>`}</div>
      <p class="share-note">${L('"검색"을 누르면 쇼핑 검색 결과가 새 창으로 열려요. 생물은 가까운 수족관에서 상태를 직접 보고 데려오는 것을 권해요.', '"Search" opens shopping results in a new tab. For livestock, we recommend seeing the animals in person at a local fish store.', '「探す」を押すとショッピングの検索結果が新しいタブで開きます。生体はお近くのショップで状態を見て迎えることをおすすめします。')}</p>${hasAff && buyDisclosure() ? `<p class="share-note buy-aff">${esc(buyDisclosure())}</p>` : ''}`;
    document.getElementById('listActions').innerHTML = `<button type="button" class="btn btn-sm" data-slots-open="1">🐠 ${L('슬롯 저장', 'Save slot', 'スロット保存')}</button>
      <button type="button" class="btn btn-sm" data-share-open="1">🔗 ${L('공유', 'Share', '共有')}</button>
      ${checked ? `<button type="button" class="btn ${left === 0 ? 'btn-teal ' : ''}btn-sm" data-list-act="copy-all">📋 ${L('전체 복사', 'Copy all', 'すべてコピー')}</button>` : ''}
      <button type="button" class="btn ${left > 0 ? 'btn-teal ' : ''}btn-sm" data-list-act="copy" ${checked && left === 0 ? 'disabled' : ''}>📋 ${checked ? L(`남은 목록 복사 (${left})`, `Copy remaining (${left})`, `残りだけコピー (${left})`) : L('목록 복사', 'Copy list', 'リストをコピー')}</button>`;
    const bl = m?.querySelector?.('.buy-list');
    if (bl && prevScroll > 0) bl.scrollTop = prevScroll;
    const fmt = (onlyUnchecked) => G.map(g => {
      const rs = onlyUnchecked ? g.rows.filter(r => !owned.has(buyRowKey(g.k, r))) : g.rows;
      return rs.length ? `[${g.title}]\n${rs.map(r => `- ${r.name}${r.qty ? ' ' + r.qty : ''}`).join('\n')}` : '';
    }).filter(Boolean).join('\n\n');
    m._textAll = fmt(false);
    m._text = checked ? fmt(true) : m._textAll;
  }
  function openListModal() {
    renderListModalBody();
    document.getElementById('listModal').classList.add('open');
    window.sjTrack?.('list_open');
  }
  function bindList() {
    document.addEventListener('click', (e) => {
      if (!e.target.closest('[data-list-open]')) return;
      document.getElementById('tankInfoModal')?.classList.remove('open');
      document.getElementById('toolsModal')?.classList.remove('open');
      SJ.updateAcclimPill?.();
      openListModal();
    });
    const m = document.getElementById('listModal');
    m.addEventListener('change', (e) => {
      const chk = e.target.closest('[data-buy-chk]'); if (!chk) return;
      const key = chk.dataset.buyChk;
      const allKeys = Array.from(m.querySelectorAll('[data-buy-chk]')).map(el => el.dataset.buyChk);
      const prevIdx = allKeys.indexOf(key);
      const owned = buyOwnedLoad();
      if (chk.checked) owned.add(key); else owned.delete(key);
      buyOwnedSave(owned);
      renderListModalBody();
      const esc = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(key) : key.replace(/["\\]/g, '\\$&');
      const next = m.querySelector(`[data-buy-chk="${esc}"]`)
        || Array.from(m.querySelectorAll('[data-buy-chk]'))[Math.min(Math.max(0, prevIdx), Math.max(0, m.querySelectorAll('[data-buy-chk]').length - 1))]
        || m.querySelector('[data-list-act="toggle-hide-owned"], .modal-x');
      next?.focus?.();
    });
    m.addEventListener('click', async (e) => {
      if (e.target === m) { m.classList.remove('open'); return; }
      const a = e.target.closest('a[data-buy-kind]'); if (a) { window.sjTrack?.('list_search', { kind: a.dataset.buyKind }); return; }
      const act = e.target.closest('[data-list-act]')?.dataset.listAct;
      if (act === 'toggle-hide-owned') {
        _hideOwned = !_hideOwned;
        renderListModalBody();
        m.querySelector('[data-list-act="toggle-hide-owned"]')?.focus?.();
      } else if (act === 'clear-owned') {
        const slotId = currentBuySlotId();
        const prevOwned = buyOwnedLoad(slotId);
        const prevHide = _hideOwned;
        _hideOwned = false;
        const cleared = buyOwnedSave(new Set(), slotId);
        renderListModalBody();
        if (!cleared) return;
        m.querySelector('[data-buy-chk], .modal-x')?.focus?.();
        showToast(L('보유 체크를 모두 해제했어요', 'Cleared all checkmarks', 'チェックをすべて解除しました'), '', prevOwned.size ? {
          label: L('되돌리기', 'Undo', '元に戻す'),
          epoch: false,
          fn: () => {
            if (!buyOwnedSave(prevOwned, slotId)) return;
            if (currentBuySlotId() === slotId) { _hideOwned = prevHide; renderListModalBody(); }
            showToast(L('↩ 보유 체크를 복구했어요', '↩ Restored checkmarks', '↩ チェックを復元しました'), 'ok');
          }
        } : null);
      } else if (act === 'copy' || act === 'copy-all') {
        const txt = act === 'copy-all' ? m._textAll : m._text;
        if (!txt) { showToast(L('모든 준비물을 이미 체크했어요!', 'All items are already checked off!', 'すべての品がチェック済みです！'), 'ok'); return; }
        let ok = false;
        try { await navigator.clipboard.writeText(txt); ok = true; } catch (_) {}
        if (!ok) {
          try { const ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); ok = !!document.execCommand?.('copy'); ta.remove(); } catch (_) {}
        }
        if (ok) window.sjTrack?.('list_copy');
        showToast(ok ? L('📋 목록을 복사했어요', '📋 List copied', '📋 リストをコピーしました') : L('복사하지 못했어요', 'Could not copy', 'コピーできませんでした'), ok ? 'ok' : 'warn');
      }
    });
  }
  function bindShare() {
    document.addEventListener('click', (e) => {
      if (!e.target.closest('[data-share-open]')) return;
      if (typeof SJ.isTankEmpty === 'function' && SJ.isTankEmpty()) { openShareModal(); return; }
      document.getElementById('tankInfoModal')?.classList.remove('open');
      document.getElementById('listModal')?.classList.remove('open');
      openShareModal();
    });
    const m = document.getElementById('shareModal');
    let _titleTimer = 0;
    const refreshSharePreview = () => {
      const tInp = document.getElementById('shareCardTitle');
      const cChk = document.getElementById('shareCleanOnly'), vChk = document.getElementById('shareVerdict');
      const srcRaw = document.getElementById('aquariumCanvas');
      if (!m._cachedCleanSnap && srcRaw) {
        try { m._cachedCleanSnap = captureCleanTankCanvas(srcRaw); } catch (_) {}
      }
      m._imgOpts = { title: tInp ? tInp.value : '', cleanOnly: !!(cChk && cChk.checked), verdict: !vChk || vChk.checked, cachedSnap: m._cachedCleanSnap || null };
      if (tInp) tInp.disabled = m._imgOpts.cleanOnly;
      if (vChk) vChk.disabled = m._imgOpts.cleanOnly;
      const img = document.getElementById('shareImg');
      if (img) { try { const ic = buildShareImage(m._imgOpts); if (ic) img.src = ic.toDataURL('image/jpeg', 0.82); } catch (_) {} }
    };
    m.addEventListener('input', (e) => {
      if (e.target && e.target.id === 'shareCardTitle') {
        clearTimeout(_titleTimer);
        _titleTimer = setTimeout(refreshSharePreview, 140);
      }
    });
    m.addEventListener('change', (e) => { if (e.target && (e.target.id === 'shareCleanOnly' || e.target.id === 'shareVerdict')) refreshSharePreview(); });
    m.addEventListener('click', async (e) => {
      if (e.target === m) { m.classList.remove('open'); return; }
      const act = e.target.closest('[data-share-act]')?.dataset.shareAct;
      if (act) window.sjTrack?.('share', { method: act });
      if (!act) return;
      if (act === 'close') m.classList.remove('open');
      else if (act === 'import' || act === 'import-backup') {
        let backed = false;
        if (act === 'import-backup' && typeof SJ.saveToSlot === 'function') {
          backed = !!SJ.saveToSlot('', null, { activate: false });
          if (!backed) {
            showToast(L('⚠️ 슬롯이 가득 찼거나 저장 공간이 부족해 백업하지 못했어요. 슬롯을 비운 뒤 다시 시도해 주세요.', '⚠️ Could not back up to slot (slots full or storage full). Free a slot first.', '⚠️ スロット満杯または容量不足で退避できませんでした。スロットを空けて再試行してください。'), 'warn');
            return;
          }
        }
        historyCheckpoint();
        SJ.detachActiveSlot?.(backed ? { keep: false } : {});
        applySharePayload(m._payload);
        m.classList.remove('open');
        historyCheckpoint();
        showToast(backed
          ? L('💾 기존 어항을 슬롯에 백업하고 공유 세팅을 열었어요!', '💾 Backed up your tank to a slot and opened the shared setup!', '💾 元の水槽をスロットに退避して共有設定を開きました！')
          : L('🔗 공유받은 세팅을 열었어요 · ↶로 되돌릴 수 있어요', '🔗 Opened the shared setup · ↶ to undo', '🔗 共有された設定を開きました · ↶で戻せます'), 'ok');
      }
      else if (act === 'native' && document.getElementById('shareImg') && canSendPicture()) {
        // the link goes to the clipboard first, while the tap still counts; then the picture goes to the app
        const copying = (() => { try { return navigator.clipboard.writeText(m._url).then(() => true, () => false); } catch (_) { return Promise.resolve(false); } })();
        clearTimeout(_titleTimer);
        refreshSharePreview();
        let c = null; try { c = buildShareImage(m._imgOpts || {}); } catch (_) {}
        const blob = c ? await new Promise(res => { try { c.toBlob(res, 'image/png'); } catch (_) { res(null); } }) : null;
        let sent = false, left = false;
        if (blob) { try { await navigator.share({ files: [new File([blob], 'sujoda-aquarium.png', { type: 'image/png' })] }); sent = true; } catch (err) { left = !!err && err.name === 'AbortError'; } }
        if (!sent && !left) { try { await navigator.share({ text: L('내 어항이에요 🐟', 'This is my tank 🐟', '私の水槽です 🐟'), url: m._url }); } catch (_) {} return; }
        if (await copying) showToast(L('📋 링크를 복사해 뒀어요. 대화창에 붙여넣으면 같은 어항이 열려요', '📋 The link is copied. Paste it in the chat to open the same tank', '📋 リンクをコピーしました。トークに貼り付けると同じ水槽が開きます'), 'ok');
        else if (sent) showToast(L('링크도 보내려면 ‘링크 복사’를 눌러 주세요', 'To send the link too, tap “Copy link”', 'リンクも送るには「リンクをコピー」を押してください'), 'info');
      }
      else if (act === 'native') { try { await navigator.share({ title: L('수조다 어항 세팅', 'Sujoda aquarium setup', 'スジョダの水槽設定'), text: L('내 어항이에요 🐟', 'This is my tank 🐟', '私の水槽です 🐟'), url: m._url }); } catch (_) {} }
      else if (act === 'image') {
        clearTimeout(_titleTimer);
        refreshSharePreview();
        // a phone hands the picture to its share sheet (save to photos, send to an app); elsewhere it is downloaded
        let c = null; try { c = buildShareImage(m._imgOpts || {}); } catch (_) {}
        const blob = c ? await new Promise(res => { try { c.toBlob(res, 'image/png'); } catch (_) { res(null); } }) : null;
        if (!blob) { showToast(L('이미지를 만들지 못했어요. 위 그림을 길게 눌러 저장해 주세요', 'Could not make the picture. Long-press the image above to save it', '画像を作れませんでした。上の画像を長押しして保存してください'), 'warn'); return; }
        let sent = false;
        try { const f = new File([blob], 'sujoda-aquarium.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer: coarse)').matches) { await navigator.share({ files: [f], title: L('수조다 어항', 'Sujoda aquarium', 'スジョダの水槽') }); sent = true; } } catch (err) { if (err && err.name === 'AbortError') return; }
        if (!sent && SJ.showToKeep?.(blob)) return;
        if (!sent) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = 'sujoda-aquarium.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
          showToast(L('🖼️ 이미지를 저장했어요', '🖼️ Picture saved', '🖼️ 画像を保存しました'), 'ok'); }
      }
      else if (act === 'text') {
        const txt = typeof SJ.buildSummaryText === 'function' ? SJ.buildSummaryText() : '';
        if (!txt) return;
        let ok = false;
        try { await navigator.clipboard.writeText(txt); ok = true; } catch (_) {}
        if (!ok) {
          try { const ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); ok = !!document.execCommand?.('copy'); ta.remove(); } catch (_) {}
        }
        showToast(ok ? L('📝 텍스트 스펙 요약을 복사했어요 (카페·블로그에 바로 붙여넣기!)', '📝 Copied tank spec summary!', '📝 水槽スペック要約をコピーしました！') : L('복사하지 못했어요', 'Could not copy', 'コピーできませんでした'), ok ? 'ok' : 'warn');
      }
      else if (act === 'copy') {
        let ok = false;
        try { await navigator.clipboard.writeText(m._url); ok = true; } catch (_) {}
        if (!ok) { const inp = document.getElementById('shareUrl'); inp.select(); try { ok = document.execCommand('copy'); } catch (_) {} }
        showToast(ok ? L('📋 링크를 복사했어요', '📋 Link copied', '📋 リンクをコピーしました') : L('링크를 길게 눌러 직접 복사해 주세요', 'Long-press the link to copy it', 'リンクを長押ししてコピーしてください'), ok ? 'ok' : 'warn');
      }
    });
  }


  Object.assign(SJ, {
    buildSharePayload, applySharePayload, encodeShare, decodeShare, shareNames: shortNames, shareIdNum: idNum, buildShareImage,
    openShareModal, openImportModal, handleGoLinkOnLoad, handleFishLinkOnLoad, handleSharedLinkOnLoad, bindSharedLinks,
    buyListGroups, buySearchUrl, buyIsAffiliate, buyLinkLabel, buyDisclosure,
    buyOwnedLoad, buyOwnedSave, buyOwnedExportAll, buyOwnedImportAll, buyRowBudgetKrw, buyBudgetRange, estimateSetupBudget, openListModal, bindList, bindShare, AFFILIATE
  });
})(typeof window !== 'undefined' ? (window.__SJ = window.__SJ || {}) : (globalThis.__SJ = globalThis.__SJ || {}));
