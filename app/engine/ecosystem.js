// app/engine/ecosystem.js — Sujoda runtime module
(function (SJ) {
  'use strict';
  const {
    I18N, SPECIES, WAVE_PUMPS, AIR_PUMPS, BASK_LAMPS, FLOAT_IDS, BASK_IDS, TANK_PRESETS, SUBSTRATES, HEATERS, COOLERS, LIGHTS, HARDSCAPES, PLANTS, FILTERS, FISH_MIN_W, TOP_IDS, SIDE_IDS
  } = SJ;

  // =========================================================================
  // 5. APPLICATION STATE
  // =========================================================================
  // The first look a visitor gets: a finished example tank, shown in the natural view with the light on, the simulation tools folded
  // away, and everything auto-saved (no save / load buttons).  (The test builds switch this off so older tests keep their bare start.)
  const FIRST_LOOK = true;
  const state = {
    lang: (() => { try {
      // 언어 기본값: ?lang= > 언어별 주소(/en/, /ja/ 사본의 data-page-lang) > 직접 고른 언어(aq_lang) > 브라우저 언어(ko/ja/en, 그 외 en). 검색·광고 로봇은 한국어
      const ok = (v) => ['ko', 'en', 'ja'].includes(v);
      const q = new URLSearchParams(location.search).get('lang'); if (ok(q)) return q;
      // someone who once chose Korean and then opens /ja/ asked for Japanese. An installed app always starts at the address it was installed from, so there the choice comes first
      const app = navigator.standalone === true || !!window.matchMedia?.('(display-mode: standalone)').matches;
      const pg = document.documentElement.getAttribute('data-page-lang'); if (ok(pg) && !app) return pg;
      let p = null; try { p = localStorage.getItem('aq_lang'); } catch (_) {} if (ok(p)) return p;
      if (ok(pg)) return pg;
      if (/bot|yeti|daumoa|crawl|spider|slurp|mediapartners|adsbot|google-|lighthouse|headless/i.test(navigator.userAgent || '')) return 'ko';
      for (const l of (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''])) { const c = String(l).toLowerCase().slice(0, 2); if (ok(c)) return c; }
      return 'en';
    } catch (_) { return 'ko'; } })(),
    tankCollapsed: false,
    mainTab: 'layout',
    view: 'home',
    shopMode: 'layout',
    fishCompatOnly: false,
    detailOpen: null,
    selectedUid: null,
    dragOffset: null,
    pickSize: {},
    prevSubstrateId: null,
    wiringMode: 'off',
    wiringAuto: false,
    wiringUserOff: false,
    layoutCat: 'all',
    layoutSearch: '',
    fishCat: 'all',
    fishSearch: '',

    tankPresetId: 'tank60',
    customW: 60,
    customD: 30,
    customH: 36,
    substrateId: 'aqua_soil',
    substrateDepthCm: 5,
    substrateSlopeCm: 0,
    substrateShape: 'flat',   // shape of the floor across the tank (see terrainProfile)
    substrateShapeCm: 0,      // how high the mound / terrace rises above the substrate depth

    selectedFilterIds: ['eheim_2213'],
    filterPositions: {
      eheim_2213: { intake: 'left_back', outflow: 'left_to_right' },
      sponge_pos: 'left_rear',
      hob_pos: 'rear_center',
      internal_pos: 'right_to_left',
      overhead_intake: 'left',
      overhead_outflow: 'right',
      sump_intake: 'left',
      sump_outflow: 'right'
    },
    heaterId: 'heater_25',
    coolerId: 'none',
    lightId: 'wrgb_plant',
    lightBrightness: 80,
    co2Mode: 'diy',
    airPumpId: 'none',
    wavePumpId: 'none',
    wavePump: { side: 'left', depth: 0.35, aim: 10, power: 70 },   // mount wall, height in the water (0 = surface, 1 = floor), aim (° down), power %
    baskLampId: 'none',
    lightSpots: null,
    airStone: 'round',
    waterLevel: 1,
    roomTemp: 21,   // °C of the room the tank stands in
    co2Bps: 1.5,
    liquidFert: true, setupId: '',

    simDay: 1,
    simHour: 0,
    autoSim: false,
    realTime: true,
    photoStart: 10,          // light timer start hour
    filterClog: 0,           // 0 = clean media, 1 = badly clogged (flow drops until the filter is rinsed)
    setupClockH: 0,          // wall-clock hour when the tank was set up (Day 1 00:00 of tank time)          // tank time follows the real clock (and catches up after a visit)
    lastRealTs: 0,
    cycleMaturity: 100,
    nightMode: false,       // lights switched off by hand (ignores the timer)
    lightChosen: !FIRST_LOOK,   // false until the light mode is picked by hand: the tank is shown lit at any hour, while plants and algae are still worked out on the timer's hours
    lightForceOn: false,    // lights switched on by hand (ignores the timer)
    showGrid: false,
    zoom: 1.0,

    ammonia: 0.0,
    nitrite: 0.0,
    nitrate: 6.0,
    dissolvedO2: 8.2,
    algaeLevel: 8,
    detritus: 0,        // fish waste & mulm on the substrate, 0–100
    fishSex: {},        // per individual (same keys as fishAge): 'm' | 'f'
    fishBorn: {},       // individuals born in this tank (key → tank day), so Day 1 can take them back out
    breeding: true,     // pairs breed when conditions are right
    fishSick: {},       // key → { t: 'ich' | 'fin' | 'fungus', sev: 0–1, d: day it started }
    fishPreg: {},       // female key → days pregnant / carrying eggs
    autoCare: false,    // on: fast-forwarding feeds once a day and changes water every 7th day
    realMode: false,    // off: sickness never kills (it stops at "serious"); on: neglected sick fish can die
    treatUntil: 0,      // tank day the current treatment course runs to

    hardscapeItems: [
      { uid: 'hs_1', id: 'dw_branch', nx: 0.30, ny: 0.84 },
      { uid: 'hs_2', id: 'st_seiryu', nx: 0.24, ny: 0.88 },
      { uid: 'hs_3', id: 'st_ohko', nx: 0.72, ny: 0.88 }
    ],
    plantCounts: {
      pl_hairgrass: 2,
      pl_anubias: 1,
      pl_rotala: 2,
      pl_frogbit: 1
    },
    plantItems: [
      { uid: 'pl_1', id: 'pl_hairgrass', nx: 0.45, ny: 0.90 },
      { uid: 'pl_2', id: 'pl_hairgrass', nx: 0.58, ny: 0.90 },
      { uid: 'pl_3', id: 'pl_anubias', nx: 0.33, ny: 0.85 },
      { uid: 'pl_4', id: 'pl_rotala', nx: 0.16, ny: 0.88 },
      { uid: 'pl_5', id: 'pl_rotala', nx: 0.83, ny: 0.88 },
      { uid: 'pl_6', id: 'pl_frogbit', nx: 0.62, ny: 0.12 }
    ],

    stockCounts: {
      tr_neon: 6,
      tr_cory_panda: 2,
      sh_cherry: 2
    },

    entities: [],
    fishAge: {},            // entity key → days in the tank (missing = fully grown)
    pellets: [],
    particles: [],
    draggingUid: null,
    logs: [],

    computed: {
      grossL: 64.8,
      netL: 55.0,
      temp: 25.0,
      ph: 7.0,
      gh: 5.0,
      kh: 4.0,
      totalFlowLph: 440,
      turnover: 8.0,
      bioCapacity: 34,
      dissolvedO2: 8.2,
      totalWatts: 91,
      monthlyCostWon: 4800,
      totalAnimals: 10,
      totalBioLoad: 9.8,
      stockingPct: 22,
      isLightActuallyOn: true,
      diagnostics: []
    }
  };

  state.logs.push({ s: 'D1 12h', k: 'initLog' });

  let uidCounter = 100;
  const nextUid = (prefix) => `${prefix}_${++uidCounter}`;
  const loc = (obj) => (typeof obj === 'string' ? obj : (obj?.[state.lang] || obj?.ko || ''));
  // Korean particles follow the sound before them: "테트라을(를)" → "테트라를" (a bracket in Latin letters is skipped: "이터 (SAE)을(를)" → "이터 (SAE)를"). After letters whose sound is not known (Latin) the text keeps both forms
  const JOSA = { '을(를)': ['을', '를'], '은(는)': ['은', '는'], '이(가)': ['이', '가'], '과(와)': ['과', '와'], '와(과)': ['과', '와'], '(으)로': ['으로', '로'] };
  const josa = (s) => s.replace(/([가-힣0-9])((?:\s?\([A-Za-z][A-Za-z .&-]*\)|<[^>]*>|[)\]"'”’%\s])*?)(을\(를\)|은\(는\)|이\(가\)|과\(와\)|와\(과\)|\(으\)로)/g, (all, ch, mid, p) => {
    if (/%/.test(mid) || /\s$/.test(mid)) return all;
    const fin = ch >= '가' ? (ch.charCodeAt(0) - 0xac00) % 28 : [21, 8, 0, 16, 0, 0, 1, 8, 8, 0][+ch];   // 8 = ㄹ
    return ch + mid + JOSA[p][fin && !(p === '(으)로' && fin === 8) ? 0 : 1];
  });
  const L = (ko, en, ja) => (state.lang === 'en' ? en : (state.lang === 'ja' ? ja : (typeof ko === 'string' && ko.includes('(') ? josa(ko) : ko)));

  const t = (key) => {
    const lang = state.lang || 'ko';
    const v = (I18N[lang] && I18N[lang][key] !== undefined) ? I18N[lang][key] : I18N.ko[key];
    return typeof v === 'string' && v.includes('{N}') ? v.replace('{N}', SPECIES.length) : v;
  };
  // Photo tracing state (shared across layout & renderer)
  const photo = { img: null, active: false, visible: true, opacity: 0.55, zoom: 1, ox: 0, oy: 0, analysis: null, pending: null };
  // Equipment & turtle lookup helpers
  const getWavePump = () => WAVE_PUMPS.find(w => w.id === state.wavePumpId) || WAVE_PUMPS[0];
  const getAirPump = () => AIR_PUMPS.find(p => p.id === state.airPumpId) || AIR_PUMPS[0];
  const aerationO2Of = (p, netL) => (p.ratedL ? Number(Math.min(1.5, 0.35 + 0.55 * Math.min(2, p.ratedL / Math.max(5, netL))).toFixed(1)) : 0);
  // water surface in normalised tank height (full = 0.08); turtle tanks are usually filled only part-way
  const surfNy = () => 1 - 0.92 * Math.max(0.4, Math.min(1, state.waterLevel ?? 1));
  const getBaskLamp = () => BASK_LAMPS.find(b => b.id === state.baskLampId) || BASK_LAMPS[0];
  const isTurtleSp = (s) => s && s.cat === 'turtle';
  // highest water level that keeps a turtle on a floating/side dock from reaching the rim
  function rawTurtleLevel(list) {
    if (!list.length || !state.hardscapeItems.some(it => FLOAT_IDS.has(it.id))) return 1;
    const dims = getTankDims();
    const need = Math.max(...list.map(t => t.sizeCm)) * 1.2 + 3;   // rim must be ≥ 1.2× shell above the dock
    return (dims.h - need) / (dims.h * 0.92);
  }
  function safeTurtleLevel(list) {
    const lvl = rawTurtleLevel(list);
    return Math.max(0.4, Math.min(1, Math.floor(lvl * 20) / 20));
  }
  const dockGapCm = () => Math.round(getTankDims().h * surfNy() - 3);
  const hasBaskSpot = () => state.hardscapeItems.some(it => BASK_IDS.has(it.id));
  // Japan's Invasive Alien Species Act: keeping these is banned there without a permit. Said only on the Japanese screens
  const JP_BANNED = new Set(['sh_cpo', 'sh_blue_cray', 'kr_mandarin', 'kr_ssogari', 'kr_yellowhead_catfish', 'kr_big_bitterling', 'pl_waterlettuce']);
  const JP_BAN_TXT = '日本では特定外来生物のため、許可なく飼育・栽培・購入・譲渡できません';
  const jpBanned = (id) => state.lang === 'ja' && JP_BANNED.has(id);
  const turtleStock = () => Object.entries(state.stockCounts).filter(([, n]) => n > 0).map(([id]) => SPECIES.find(s => s.id === id)).filter(isTurtleSp);

  // =========================================================================
  // 6. HELPERS & ECOSYSTEM ENGINE
  // =========================================================================
  function getTankDims() {
    const preset = TANK_PRESETS.find(x => x.id === state.tankPresetId) || TANK_PRESETS.find(x => x.id === 'tank60');
    if (preset.id === 'custom') {
      return {
        w: Math.max(20, Math.min(200, Number(state.customW) || 60)),
        d: Math.max(15, Math.min(100, Number(state.customD) || 30)),
        h: Math.max(20, Math.min(100, Number(state.customH) || 36)),
        name: t('customDim')
      };
    }
    return { ...preset, name: loc(preset.name) };
  }

  function getSubstrate() {
    return SUBSTRATES.find(s => s.id === state.substrateId) || SUBSTRATES[1];
  }

  function getHeater() {
    return HEATERS.find(h => h.id === state.heaterId) || HEATERS[1];
  }
  function getCooler() {
    return (COOLERS || []).find(c => c.id === state.coolerId) || (COOLERS ? COOLERS[0] : { id: 'none', dropC: 0, watts: 0, maxL: 0, evapMult: 1 });
  }
  // ---- heat balance: the tank loses heat through its glass and surface in proportion to (water − room).
  // A rough estimate (about ±30%): a lid, draughts, the stand and day/night swings all matter.
  // electricity price and currency follow the language: Korea 155 KRW, US average about $0.17, Japan's 31 yen guideline — all per kWh
  const POWER_RATE = { ko: 155, en: 0.17, ja: 31 };
  function powerRate() { return POWER_RATE[state.lang] || POWER_RATE.ko; }
  function money(n) { return state.lang === 'en' ? `$${n.toFixed(2)}` : `${Math.round(n).toLocaleString()}${state.lang === 'ja' ? '円' : '원'}`; }
  function monthlyCostText() { return money((state.computed.monthlyCostWon || 0) / POWER_RATE.ko * powerRate()); }
  function fmtVol(l) {
    const n = Number(l) || 0;
    return state.lang === 'en' ? `${n}L (${(n / 3.78541).toFixed(n < 20 ? 1 : 0)} gal)` : `${n}L`;
  }
  function fmtTemp(c) {
    const n = Number(c);
    if (!Number.isFinite(n)) return `${c}°C`;
    return state.lang === 'en' ? `${n}°C (${Math.round(n * 9 / 5 + 32)}°F)` : `${n}°C`;
  }
  function fmtKg(kg) {
    const n = Number(kg) || 0;
    return state.lang === 'en' ? `${n.toLocaleString()} kg (${Math.round(n * 2.20462).toLocaleString()} lb)` : `${n.toLocaleString()} kg`;
  }
  function rateNote() { return L(`1kWh당 ${POWER_RATE.ko}원 기준 추정치예요 (누진제·기본요금 제외).`, `Estimate at $${POWER_RATE.en}/kWh, about the US average — check your own bill for your rate.`, `1kWh=${POWER_RATE.ja}円換算の目安です（基本料金・燃料費調整などを除く）。`); }
  const ROOM_CHIPS = { ko: [18, 22, 28], en: [20, 22, 26], ja: [16, 22, 28] };   // typical winter / spring-autumn / summer rooms
  const HEATER_SIZES = [25, 50, 75, 100, 150, 200, 300, 400, 500, 600, 800, 1000, 1500, 2000];
  const sizeUp = (w) => HEATER_SIZES.find(x => x >= w) || HEATER_SIZES[HEATER_SIZES.length - 1];
  function roomTempC() { const r = Number(state.roomTemp); return Number.isFinite(r) ? Math.max(5, Math.min(35, Math.round(r))) : 21; }
  function tankUA() {   // watts lost per °C of difference
    const d = getTankDims();
    const waterM = d.h * 0.92 * Math.max(0.4, Math.min(1, state.waterLevel ?? 1)) / 100;
    const side = 2 * (d.w + d.d) / 100 * waterM, floor = d.w * d.d / 10000;
    return side * 9 + floor * 2.5 + floor * 12;   // glass walls, bottom on its stand, water surface (some evaporation)
  }
  // what the chosen temperature gear (heater + optional summer cooler) does in this room
  function heatCalc(h = getHeater(), c = getCooler(), netLOverride = null, extraRanges = null) {
    const room = roomTempC(), ua = tankUA();
    const d = getTankDims();
    const surfM2 = (d.w * d.d) / 10000;
    const netL = Math.max(10, netLOverride || state.computed?.netL || (d.w * d.d * d.h * 0.85 / 1000));
    const activeSp = Object.entries(state.stockCounts || {})
      .filter(([, n]) => n > 0)
      .map(([sid]) => SPECIES.find(x => x.id === sid))
      .filter(Boolean);
    const extraSp = Array.isArray(extraRanges) ? extraRanges : [];
    const allColdRanges = [
      ...activeSp.filter(sp => sp.temp && sp.temp[1] < 24 && sp.cat !== 'turtle').map(sp => sp.temp[1]),
      ...extraSp.map(x => Array.isArray(x) ? x[1] : (x && x.temp && x.cat !== 'turtle' ? x.temp[1] : null)).filter(hi => Number.isFinite(hi) && hi < 24)
    ];
    const coldCap = allColdRanges.length ? Math.max(18, Math.min(...allColdRanges)) : null;
    const allWarmFloors = [
      ...activeSp.filter(sp => sp.temp).map(sp => sp.temp[0]),
      ...extraSp.map(x => Array.isArray(x) ? x[0] : (x && x.temp ? x.temp[0] : null)).filter(Number.isFinite)
    ];
    const warmFloor = coldCap == null && allWarmFloors.length ? Math.max(...allWarmFloors) : null;
    const coolTarget = h.watts && !h.cooling ? h.target : (coldCap != null ? coldCap : (warmFloor != null && warmFloor > 24 ? Math.min(28, warmFloor) : 24));
    const coolerOn = !!(c && c.dropC > 0 && !h.cooling && room > coolTarget);
    const coolScale = coolerOn ? Math.min(1, Math.max(0.45, (c.maxL || 60) / Math.max(20, netL))) : 0;
    const maxDrop = coolerOn ? Number((c.dropC * coolScale).toFixed(1)) : 0;
    const cooledTemp = coolerOn ? Math.max(coolTarget, Number((room - maxDrop).toFixed(1))) : room;
    const actualDrop = coolerOn ? Math.max(0, Number((room - cooledTemp).toFixed(1))) : 0;
    const coolAvgW = (coolerOn && actualDrop > 0.1) ? (c.watts * (c.evapMult > 1.2 ? 0.85 : Math.min(1, actualDrop / Math.max(0.5, maxDrop)))) : 0;
    const evapBase = surfM2 * (1.2 + Math.max(0, room - 18) * 0.09);
    const evapLPerDay = Number((evapBase * (coolerOn && actualDrop > 0.1 ? (c.evapMult || 1) : 1)).toFixed(2));
    if (!h.watts) {
      return { room, ua, temp: cooledTemp, watts: 0, need: 0, avgW: coolAvgW, coolAvgW, coolWatts: coolerOn ? c.watts : 0, coolTarget, actualDrop, evapLPerDay, duty: 0 };
    }
    if (h.cooling) {
      const q = Math.max(0, ua * (room - h.target));                       // heat to pull out
      const want = ua * (Math.max(room, 30) - h.target) / 2 / 0.8;         // sized for a 30°C summer room, COP ≈ 2
      const watts = want <= h.watts ? h.watts : sizeUp(want);
      const avgW = Math.min(watts, q / 2);
      return { room, ua, temp: Math.min(h.target, room), watts, need: q, avgW, coolAvgW: 0, coolWatts: 0, coolTarget: h.target, actualDrop: 0, evapLPerDay, duty: avgW / watts };
    }
    const need = Math.max(0, ua * (h.target - room));
    const watts = sizeUp(ua * (h.target - Math.min(room, 18)) / 0.7);      // sized for an 18°C room (or colder, if yours is) at ≤70% duty
    const heatAvgW = Math.min(watts, need);
    const finalTemp = Math.max(h.target, cooledTemp);
    return { room, ua, temp: finalTemp, watts, need, avgW: heatAvgW + coolAvgW, heatAvgW, coolAvgW, coolWatts: coolerOn ? c.watts : 0, coolTarget, actualDrop, evapLPerDay, duty: heatAvgW / watts };
  }
  // water temperature some hours after the heater stops (power cut, broken heater)
  function coolAfter(hours, hc = heatCalc()) {
    const C = Math.max(5, state.computed?.netL || 5) * 4186;
    return hc.room + (hc.temp - hc.room) * Math.exp(-hours * 3600 * hc.ua / C);
  }
  function heaterDutyLabel() {
    const hc = heatCalc();
    const hw = hc.heatAvgW ?? hc.avgW;
    return hw > 0.1
      ? L(`실내 ${hc.room}°C 기준 평균 ${Math.round(hw)}W`, `avg ${Math.round(hw)}W at ${fmtTemp(hc.room)} room temp`, `室温${hc.room}°Cで平均 ${Math.round(hw)}W`)
      : L(`실내 ${hc.room}°C 대기 중 (평균 0W)`, `standby at ${fmtTemp(hc.room)} (avg 0W)`, `室温${hc.room}°C待機中（平均0W）`);
  }
  function coolerHours(hc = heatCalc()) { return hc.coolWatts ? 24 * (hc.coolAvgW || 0) / hc.coolWatts : 0; }
  function coolerDutyLabel(hc = heatCalc()) {
    const thr = hc.coolTarget || 24;
    return hc.coolAvgW > 0.1
      ? L(`실내 ${hc.room}°C 기준 평균 ${Math.round(hc.coolAvgW)}W`, `avg ${Math.round(hc.coolAvgW)}W at ${fmtTemp(hc.room)} room temp`, `室温${hc.room}°Cで平均 ${Math.round(hc.coolAvgW)}W`)
      : L(`실내 ${hc.room}°C 대기 중 (${thr}°C↑ 가동)`, `standby at ${fmtTemp(hc.room)} (runs above ${fmtTemp(thr)})`, `室温${hc.room}°C待機中（${thr}°C超で稼働）`);
  }
  function heaterHours() { const hc = heatCalc(); return hc.watts ? 24 * (hc.heatAvgW ?? hc.avgW) / hc.watts : 0; }
  function renderHeatHTML() {
    const h = getHeater(), c = getCooler(), hc = heatCalc(h, c), RATE = powerRate(), won = money;
    const tempDisp = state.lang === 'en' ? `${hc.temp}°C (${Math.round(hc.temp * 9 / 5 + 32)}°F)` : `${hc.temp}°C`;
    const roomDisp = state.lang === 'en' ? `${hc.room}°C (${Math.round(hc.room * 9 / 5 + 32)}°F)` : `${hc.room}°C`;
    const dropDisp = state.lang === 'en' ? `−${hc.actualDrop}°C (−${Number((hc.actualDrop * 9 / 5).toFixed(1))}°F)` : `−${hc.actualDrop}°C`;
    const head = `🌡️ ${L(`실내 ${roomDisp} → 수온 약 ${tempDisp}`, `Room ${roomDisp} → water ≈ ${tempDisp}`, `室温 ${roomDisp} → 水温 約${tempDisp}`)}${hc.actualDrop > 0 ? ` <span class="cool-pill">❄️ ${dropDisp}</span>` : ''}`;
    const evapDisp = state.lang === 'en' ? `${hc.evapLPerDay} L (${(hc.evapLPerDay / 3.78541).toFixed(2)} gal)` : `${hc.evapLPerDay}L`;
    const evapLine = `<div class="item-spec">💧 ${L(`예상 일 증발량 약 ${evapDisp}/일${c.evapMult > 1.2 && hc.actualDrop > 0 ? ' (냉각팬 가동 중 — 맹물/정수 보충으로 경도 상승을 막아 주세요)' : ''}`, `Est. evaporation ≈ ${evapDisp}/day${c.evapMult > 1.2 && hc.actualDrop > 0 ? ' (cooling fan active — top off with RO/dechlorinated fresh water)' : ''}`, `予想蒸発量 約${evapDisp}/日${c.evapMult > 1.2 && hc.actualDrop > 0 ? '（冷却ファン稼働中・足し水で硬度上昇を防止）' : ''}`)}</div>`;
    const summerWarn = (hc.room >= 28 && hc.temp >= 27.5 && c.id === 'none' && !h.cooling)
      ? `<div class="compat-reason warn" style="margin-top:6px;">☀️ ${L('여름 고수온 주의! 28°C 이상이면 새우·수초·토종어가 위험해집니다. 위에서 냉각팬이나 냉각기를 선택해 보세요.', 'Summer heat warning! Above 28°C (82°F), shrimp, plants, and cool-water fish face stress. Pick a cooling fan or chiller above.', '夏の猛暑注意！28°C以上ではエビ・水草・日本淡水魚が弱ります。上の冷却ファン・クーラーをお試しください。')}</div>`
      : '';
    const note = `<div class="item-spec">※ ${L('유리 면적과 온도 차로 어림한 값이에요. 뚜껑 유무·외풍·밤낮 온도 차에 따라 ±30% 정도 달라질 수 있어요.', 'Estimated from glass area and the temperature gap. A lid, draughts and day/night swings can shift it by about ±30%.', 'ガラス面積と温度差からの目安です。フタの有無・すきま風・昼夜の温度差で±30%ほど変わります。')}</div>`;
    if (!h.watts && c.id === 'none') return `<div class="sub-calc heat-calc"><div class="sub-calc-head">${head}</div>
      <div class="item-spec">${L('히터가 없으면 수온이 실내 온도를 거의 그대로 따라가요. 겨울밤에 방이 식으면 수온도 같이 내려가요.', 'Without a heater the water follows the room. When the room cools on winter nights, so does the tank.', 'ヒーターがないと水温はほぼ室温どおりになります。冬の夜に部屋が冷えると水温も下がります。')}</div>${evapLine}${summerWarn}</div>`;
    const idle = hc.need <= 0 && hc.actualDrop <= 0;
    const idleTxt = h.cooling
      ? L('실내가 설정 온도보다 서늘해서 냉각 장비가 쉬어요. 수온은 실내 온도를 따라가요.', 'The room is cooler than the setting, so the chiller rests and the water follows the room.', '室温が設定より低いので冷却機器は休み、水温は室温どおりになります。')
      : (!h.watts
        ? L('실내가 설정 기준보다 서늘해서 냉각 장비가 대기 중이에요.', 'The room is cool enough that the cooler is on standby.', '室温が十分低いため冷却機器は待機中です。')
        : L('실내가 설정 온도보다 따뜻해서 히터가 쉬어요. 수온은 실내 온도까지 올라가요.', 'The room is warmer than the setting, so the heater rests and the water rises to room temperature.', '室温が設定より高いのでヒーターは休み、水温は室温まで上がります。'));
    const c6 = coolAfter(6, hc);
    const coolOnly = !h.cooling && hc.coolAvgW > 0.1 && (hc.heatAvgW || 0) <= 0.1;
    const dispDuty = (coolOnly || !h.watts) && hc.coolWatts ? Math.min(1, hc.coolAvgW / hc.coolWatts) : hc.duty;
    const isCoolMode = h.cooling || coolOnly || (!h.watts && c.id !== 'none');
    return `<div class="sub-calc heat-calc"><div class="sub-calc-head">${head}</div>
      <div class="sub-calc-grid">
        <div><span>${isCoolMode ? L('냉각 장비 용량', 'Cooler rating', '冷却機器容量') : L('권장 히터 용량', 'Suggested heater size', '推奨ヒーター容量')}</span><b>${isCoolMode && !h.cooling ? (hc.coolWatts || c.watts) : hc.watts}W</b></div>
        <div><span>${L('평균 소비전력', 'Average draw', '平均消費電力')}</span><b>${Math.round(hc.avgW)}W · ${L('가동률', 'duty', '稼働率')} ${Math.round(dispDuty * 100)}%</b></div>
        <div><span>${isCoolMode ? L('냉각 월 전기세', 'Cooling per month', '冷却の月額電気代') : L('온도제어 월 전기세', 'Temp control / mo', '温度管理の月額電気代')}</span><b>${L('약 ', '≈ ', '約')}${won(hc.avgW * 24 * 30 / 1000 * RATE)}</b></div>
        <div><span>${isCoolMode ? L('냉각이 멈추면 6시간 뒤', '6 h after cooling stops', '冷却停止の6時間後') : L('히터가 꺼지면 6시간 뒤', '6 h after the heater stops', 'ヒーター停止の6時間後')}</span><b>${L('약 ', '≈ ', '約')}${fmtTemp(Number(c6.toFixed(1)))}</b></div>
      </div>
      ${idle ? `<div class="item-spec">${idleTxt}</div>` : ''}${evapLine}${summerWarn}${note}</div>`;
  }
  function renderHeaterCardsHTML() {
    return HEATERS.map(h => `
              <button type="button" class="choice-card ${state.heaterId === h.id ? 'active' : ''}" data-heater-id="${h.id}">
                <span class="choice-title">${loc(h.name)}</span>
                <span class="choice-meta">${heatCalc(h).watts}W</span>
                ${SJ.heaterHintHTML(h)}
              </button>
            `).join('');
  }
  function renderCoolerCardsHTML() {
    if (!COOLERS || getHeater().cooling) return '';
    return COOLERS.map(c => `
      <button type="button" class="choice-card ${state.coolerId === c.id ? 'active' : ''}" data-cooler-id="${c.id}">
        <span class="choice-title">${loc(c.name)}</span>
        <span class="choice-meta">${c.dropC ? `❄️ −${c.dropC}°C${state.lang === 'en' ? ` (−${(c.dropC * 1.8).toFixed(1)}°F)` : ''} · ${c.watts}W` : L('사용 안 함', 'Off', 'オフ')}</span>
        <span class="item-spec">${loc(c.desc)}</span>
      </button>
    `).join('');
  }

  // ceiling track / wire-hung lights: the user picks how many lamps hang (1…LIGHT_SPOTS_MAX); power and light follow the count
  const LIGHT_SPOTS_MAX = 5;
  const _lightVar = { key: '', v: null };
  function lightSpotsOf(l) { return l && l.spots ? Math.max(1, Math.min(LIGHT_SPOTS_MAX, Math.round(state.lightSpots || l.spots))) : 0; }
  function getLight() {
    const l = LIGHTS.find(l => l.id === state.lightId) || LIGHTS[2];
    const k = lightSpotsOf(l);
    if (!k || k === l.spots) return l;
    const key = l.id + ':' + k;
    if (_lightVar.key !== key) {
      const re = (t) => t.replace(new RegExp(`×\\s*${l.spots}`), `× ${k}`).replace(new RegExp(`${l.spots}(구|灯| LED)`), `${k}$1`);
      _lightVar.key = key;
      _lightVar.v = { ...l, spots: k, baseSpots: l.spots, watts: Math.round(l.watts / l.spots * k), name: Object.fromEntries(Object.entries(l.name).map(([lg, t]) => [lg, re(t)])) };
    }
    return _lightVar.v;
  }

  function ensureCanisterPosKey(filterId) {
    if (!state.filterPositions[filterId]) {
      state.filterPositions[filterId] = { intake: 'left_back', outflow: 'left_to_right' };
    }
    return state.filterPositions[filterId];
  }

  // key: i18n key, so the log line follows later language changes
  function addLog(msg, key) {
    const tc = SJ.tankClock();
    const dayStr = `D${tc.day} ${String(tc.hh).padStart(2, '0')}h`;
    state.logs.unshift(key ? { s: dayStr, k: key } : `[${dayStr}] ${msg}`);
    if (state.logs.length > 25) state.logs.pop();
    SJ.renderLogs();
  }

  function showToast(msg, tone = '', action = null) {
    const el = document.getElementById('toast');
    if (el.replaceChildren) el.replaceChildren();
    else if (Array.isArray(el.children)) el.children.length = 0;
    el.textContent = msg;
    el.classList.remove('ok', 'warn', 'bad', 'note', 'has-action', 'at-top');
    if (tone) el.classList.add(tone);
    if (action) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-action';
      btn.textContent = action.label;
      const undoGuardEp = action.epoch === false
        ? null
        : (action.epoch !== undefined
          ? action.epoch
          : (/되돌리기|Undo|元に戻す/i.test(action.label || '') ? (state._tankEpoch || 0) : null));
      btn.addEventListener('click', () => {
        el.classList.remove('show');
        clearTimeout(el._timer);
        if (undoGuardEp !== null && (state._tankEpoch || 0) !== undoGuardEp) {
          showToast(L('어항이 바뀌어 이전 작업은 되돌릴 수 없어요', 'Tank changed — previous action can no longer be undone', '水槽が変わったため元に戻せません'), 'warn');
          return;
        }
        action.fn();
      }, { once: true });
      el.appendChild(btn);
      el.classList.add('has-action');
    }
    el.classList.add('show');
    clearTimeout(el._timer);
    // a long message (several lines, or a summary such as "while you were away") stays long enough to be read: about 20 characters a second
    const len = String(msg || '').length, base = action ? 5000 : (tone === 'warn' || tone === 'bad' ? 3400 : 2200);
    const dur = len > 36 ? Math.max(base, Math.min(9000, 1400 + len * 50)) : base;
    el._remMs = dur;
    el._startedAt = Date.now();
    const startTimer = (ms) => {
      clearTimeout(el._timer);
      el._startedAt = Date.now();
      el._remMs = Math.max(400, ms);
      el._timer = setTimeout(() => el.classList.remove('show'), el._remMs);
    };
    if (!el._pauseBound && typeof el.addEventListener === 'function') {
      el._pauseBound = true;
      const pause = () => { if (!el.classList.contains('show')) return; clearTimeout(el._timer); el._remMs = Math.max(800, (el._remMs || 2000) - (Date.now() - (el._startedAt || Date.now()))); };
      const resume = () => { if (!el.classList.contains('show')) return; startTimer(el._remMs || 1500); };
      el.addEventListener('mouseenter', pause);
      el.addEventListener('focusin', pause);
      el.addEventListener('mouseleave', resume);
      el.addEventListener('focusout', resume);
    }
    startTimer(dur);
  }

  // Feedback after adding/removing layout pieces or livestock
  function notifyLayoutChange(kind, id, delta) {
    const def = kind === 'hardscape' ? HARDSCAPES.find(h => h.id === id) : PLANTS.find(p => p.id === id);
    const name = loc(def?.name) || id;
    const total = kind === 'hardscape' ? state.hardscapeItems.filter(x => x.id === id).length : state.plantItems.filter(x => x.id === id).length;
    const icon = kind === 'hardscape' ? '🪨' : '🌿';
    if (delta > 0) {
      const size = state.pickSize[id] || 'M';
      const fit = checkItemFit(kind, id, size, true);
      const bad = fit.reasons.find(r => r.level === 'bad');
      const warn = fit.reasons.find(r => r.level === 'warn');
      const head = L(`${icon} ${name} (${size}) 추가됨 · 총 ${total}개`, `${icon} Added ${name} (${size}) · ${total} total`, `${icon} ${name}（${size}）を追加 · 計${total}個`);
      if (bad) showToast(`${head}\n⛔ ${bad.text}`, 'bad');
      else if (warn) showToast(`${head}\n⚠️ ${warn.text}`, 'warn');
      else showToast(`${head}\n${L('수조에서 드래그해 위치를 옮기세요', 'Drag it in the tank to place it', '水槽内でドラッグして配置')}`, 'ok');
    } else {
      showToast(L(`➖ ${name} 제거 · 남은 ${total}개`, `➖ Removed ${name} · ${total} left`, `➖ ${name} を削除 · 残り${total}個`));
    }
  }

  // visit statistics: an action counted once per visit (names and catalogue ids only, never what anyone typed)
  const trackedOnce = new Set();
  function trackOnce(name, params, key) {
    const k = name + '|' + (key ?? JSON.stringify(params || {}));
    if (trackedOnce.has(k)) return; trackedOnce.add(k);
    window.sjTrack?.(name, params);
  }
  function notifyFishChange(id, delta) {
    if (delta > 0 && id) trackOnce('stock_add', { id: String(id) });   // which species people put in, once each per visit
    const sp = SPECIES.find(x => x.id === id);
    if (!sp) return;
    const name = loc(sp.name);
    const n = state.stockCounts[id] || 0;
    if (delta < 0) {
      showToast(n ? L(`➖ ${name} 1마리 제외 · 남은 ${n}마리`, `➖ ${name} −1 · ${n} left`, `➖ ${name} −1 · 残り${n}匹`)
                  : L(`➖ ${name} 모두 제외됨`, `➖ All ${name} removed`, `➖ ${name} をすべて外しました`));
      return;
    }
    const head = L(`🐟 ${name} 입수 · 총 ${n}마리`, `🐟 Added ${name} · ${n} total`, `🐟 ${name} を追加 · 計${n}匹`);
    // the animal is in already: say how the tank stands now, not how it would stand with one more
    // (asked as "before adding", it warned of the next one: 153% beside a tank at 148%, or "males fight" after the first male)
    const cc = checkSpeciesCompat(sp, { forAdd: false });
    {
      const c = state.computed || {}, cap = c.effectiveCapacity || 1;
      const now = Math.round(((c.stockLoad ?? c.totalBioLoad ?? 0) / cap) * 100), adult = Math.round(((c.stockAdult ?? c.stockLoad ?? c.totalBioLoad ?? 0) / cap) * 100);
      if (now > 110) cc.reasons.push({ level: 'bad', text: L(`수용률 ${now}% (과밀)`, `Stocking is now ${now}% (overcrowded)`, `収容率 ${now}%（過密）`) });
      else if (now > 100) cc.reasons.push({ level: 'warn', text: L(`수용률 ${now}%`, `Stocking is now ${now}%`, `収容率 ${now}%`) });
      else if (adult > 100) cc.reasons.push({ level: 'warn', text: L(`다 자라면 수용률 ${adult}% (과밀)`, `Stocking reaches ${adult}% once full-grown`, `成長後の収容率 ${adult}%（過密）`) });
    }
    const bad = cc.reasons.find(r => r.level === 'bad');
    const warn = cc.reasons.find(r => r.level === 'warn');
    const info = cc.reasons.find(r => r.level === 'info');
    if (bad) showToast(`${head}\n⛔ ${bad.text}`, 'bad');
    else if (warn) showToast(`${head}\n⚠️ ${warn.text}`, 'warn');
    else if (info) showToast(`${head}\n💡 ${info.text}`, 'ok');
    else showToast(head, 'ok');
  }

  function calculateEcosystem() {
    const dims = getTankDims();
    const sub = getSubstrate();
    const heater = getHeater();
    const light = getLight();

    const grossL = (dims.w * dims.d * dims.h * Math.max(0.4, Math.min(1, state.waterLevel ?? 1))) / 1000;
    let moundCm = 0;
    if (sub.id !== 'bare' && SJ.terrainOn?.() && SJ.terrainProfile) {
      for (let i = 0; i <= 40; i++) moundCm += SJ.terrainProfile(state.substrateShape, i / 40) * (state.substrateShapeCm || 0);
      moundCm /= 41;
    }
    const subVolL = sub.id === 'bare' ? 0 : (dims.w * dims.d * (state.substrateDepthCm + moundCm * 0.6)) / 1000;
    let hardscapeVolL = 0;
    state.hardscapeItems.forEach(item => {
      const def = HARDSCAPES.find(h => h.id === item.id);
      if (def) hardscapeVolL += def.volL * Math.pow(sizeFactor(item.size), 3);
    });

    const netL = Math.max(Math.min(5.0, grossL * 0.5), grossL * 0.92 - subVolL - hardscapeVolL);

    let totalFlowLph = 0;
    let bioCapacity = 0;
    let filterWatts = 0;
    const activeFilters = [];
    state.selectedFilterIds.forEach(fid => {
      const f = FILTERS.find(x => x.id === fid);
      if (f) {
        activeFilters.push(f);
        totalFlowLph += f.lph;
        bioCapacity += f.bio;
        filterWatts += f.watts;
      }
    });
    const clogF = state.selectedFilterIds.length ? 1 - 0.65 * Math.max(0, Math.min(1, state.filterClog || 0)) : 1;   // a dirty filter pushes less water
    const ratedFlowLph = totalFlowLph;
    totalFlowLph = Math.round(totalFlowLph * clogF);
    const turnover = totalFlowLph / netL;
    const wave = getWavePump();
    const waveLph = Math.round(wave.lph * (state.wavePump?.power ?? 70) / 100);
    const circTurnover = (totalFlowLph + waveLph) / netL;      // filter + circulation pump: what the fish feel
    const flowPat = SJ.flowPattern(netL, clogF);                   // do the streams work together, collide, or leave water standing?
    // what the flow would be with the media rinsed: if that is enough, the answer is to rinse, not to buy another filter
    const clogged = clogF < 0.99 && netL > 0, cleanEff = clogged ? (ratedFlowLph + waveLph) / netL * SJ.flowPattern(netL, 1).eff : circTurnover * flowPat.eff;
    const rinseForStream = clogged && circTurnover * flowPat.eff < 6 && cleanEff >= 6, rinseForTurn = clogged && turnover < 4 && ratedFlowLph / netL >= 4;
    const waveWatts = wave.watts * Math.max(0.3, (state.wavePump?.power ?? 70) / 100);
    const heat = heatCalc(heater, getCooler(), netL);
    const temp = heat.temp;

    let ph = 7.0 + sub.phDelta;
    let hardGhDelta = 0;
    const hardMineralIds = [];
    state.hardscapeItems.forEach(item => {
      const def = HARDSCAPES.find(h => h.id === item.id);
      if (def) {
        const hsScale = def.phDelta >= 0.15 ? Math.min(1.4, Math.max(0.4, (sizeFactor(item.size) * 55) / Math.max(20, netL))) : 1;
        ph += def.phDelta * 0.65 * hsScale;
        if (def.phDelta >= 0.15) { hardGhDelta += def.phDelta * 3.2 * hsScale; hardMineralIds.push(def.id); }
      }
    });
    const pump = getAirPump();
    const hasSpongeFilter = activeFilters.some(f => f.type === 'sponge');
    const co2Eff = pump.ratedL ? 0.6 : (hasSpongeFilter ? 0.8 : 1);   // bubbles off-gas part of the injected CO₂
    if (state.co2Mode === 'diy') ph -= 0.25 * (state.co2Bps / 1.5) * co2Eff;
    if (state.co2Mode === 'pressurized' && light.id !== 'off') ph -= 0.45 * (state.co2Bps / 1.5) * co2Eff;
    ph = Number(Math.max(5.2, Math.min(8.6, ph)).toFixed(2));

    const gh = Number(Math.max(1.0, Math.min(18.0, 5.0 + sub.ghDelta + hardGhDelta)).toFixed(1));
    const kh = Number(Math.max(1.0, Math.min(14.0, 4.0 + (sub.ghDelta + hardGhDelta) * 0.6)).toFixed(1));

    let totalAnimals = 0;
    let totalBioLoad = 0;
    let totalBioLoadAdult = 0;
    let stockNow = 0, stockAdult = 0;   // the same animals on the stocking-advice scale
    let hasPredator = false;
    let hasSmallPrey = false;
    let hasAxolotl = false;
    let hasCrs = false;
    let hasBottomDweller = false;

    Object.entries(state.stockCounts).forEach(([sid, count]) => {
      if (count <= 0) return;
      const sp = SPECIES.find(s => s.id === sid);
      if (!sp) return;
      totalAnimals += count;
      for (let i = 0; i < count; i++) { const f = fishSizeFrac(sp, state.fishAge?.[`${sid}_${i}`]); totalBioLoad += sp.bioLoad * Math.max(0.03, f * f); stockNow += stockLoad(sp) * Math.max(0.03, f * f); }
      totalBioLoadAdult += sp.bioLoad * count; stockAdult += stockLoad(sp) * count;
      if (isPredatorSp(sp)) hasPredator = true;
      if (isPreySp(sp)) hasSmallPrey = true;
      if (sp.cat === 'axolotl') hasAxolotl = true;
      if (sp.id === 'sh_crs' || sp.id === 'sh_blue_bolt') hasCrs = true;
      if (isBottomDwellerSp(sp)) hasBottomDweller = true;
    });

    const kept = SPECIES.filter(s => (state.stockCounts[s.id] || 0) > 0), spongeOnly = state.selectedFilterIds.every(id => FILTERS.find(f => f.id === id)?.type === 'sponge');
    const gentleOnly = kept.length > 0 && spongeOnly && turnover >= 2.5 && kept.every(s => s.flowPref === 'low');   // a slow sponge filter is right for them
    const needsRinse = (rinseForTurn && !gentleOnly) || (rinseForStream && kept.some(s => s.flowPref === 'high'));
    const effectiveCapacity = Math.max(3, stockRoomWater(netL) + Math.min(bioCapacity * 0.45, stockRoomFilterMax(netL)));
    // the water-quality model keeps its own scale (mulm, filter clogging): tightening the stocking advice must not make a well-kept tank dirtier
    const simCapacity = Math.max(8, netL * 0.48 + bioCapacity * 0.55);
    const stockingPct = Math.round((stockNow / effectiveCapacity) * 100);
    const stockingPctAdult = Math.round((stockAdult / effectiveCapacity) * 100);

    // in real time the light follows its timer (on 09:00–17:00), so a night visit shows the tank after lights-out
    const lh = SJ.lightHourAt(SJ.tankHours());
    const timerOff = !SJ.isTankEmpty() && (lh < SJ.PHOTO_ON || lh >= SJ.PHOTO_OFF);
    const isLightActuallyOn = !state.nightMode && light.id !== 'off' && (state.lightForceOn || !state.lightChosen || !timerOff);
    const baskW = getBaskLamp().watts;
    const isBaskLampOn = baskW > 0 && !state.nightMode && (state.lightForceOn || !state.lightChosen || !timerOff);
    const plantCount = Object.values(state.plantCounts).reduce((a, b) => a + b, 0);
    // a pump aimed near the surface ripples it and adds oxygen; a deep one mostly moves water around
    const surfaceAgitation = Math.min(2.9, turnover * 0.24 + (waveLph / netL) * 0.1 * (1.3 - Math.min(1, state.wavePump?.depth ?? 0.35)));
    const plantDensity = plantCount / Math.max(1, netL / 55);
    const plantO2 = isLightActuallyOn
      ? Math.min(2.8, plantDensity * 0.14 * (state.lightBrightness / 80))
      : -Math.min(1.3, plantDensity * 0.08);
    // pressurized CO2 uses a solenoid that shuts off at night; DIY fermentation keeps bubbling at night
    const co2O2Penalty = state.co2Mode === 'none'
      ? 0
      : (state.co2Mode === 'pressurized' && !isLightActuallyOn
        ? 0
        : (state.co2Bps * (isLightActuallyOn ? 0.25 : 0.75) * (55 / netL)));
    const tempO2Offset = (25 - temp) * 0.12;
    const fishO2Consume = totalBioLoad * 0.045;

    const spongeAeration = hasSpongeFilter ? 0.8 : 0;
    const dissolvedO2 = Number(
      Math.max(2.0, Math.min(10.8, 6.4 + surfaceAgitation + Math.max(aerationO2Of(pump, netL), spongeAeration) + plantO2 + tempO2Offset - co2O2Penalty * co2Eff - fishO2Consume)).toFixed(1)
    );
    state.dissolvedO2 = dissolvedO2;

    const lightEffectiveWatts = isLightActuallyOn ? (light.watts * (state.lightBrightness / 100)) : 0;
    const co2Watts = (state.co2Mode === 'pressurized' && light.id !== 'off') ? 3 : 0;
    const totalWatts = Math.round(filterWatts + pump.watts + waveWatts + heat.avgW + lightEffectiveWatts + (isLightActuallyOn ? co2Watts : 0) + (isBaskLampOn ? baskW : 0));
    const monthlyKwh = (((filterWatts + pump.watts + waveWatts) * 24 + heat.avgW * 24 + light.watts * (state.lightBrightness / 100) * 8 + co2Watts * 8 + baskW * 10) * 30) / 1000;
    const monthlyCostWon = Math.round(monthlyKwh * 155);

    const diagnostics = [];
    // a filter far too big for the tank tosses about even fish that do not mind a current (those that like it gentle have their own warning below)
    if (!spongeOnly && isFierce(turnover, kept)) {
      diagnostics.push({
        level: 'warn',
        text: L(`🌀 여과기가 이 수조에 너무 커요 (순환 ${Math.round(turnover)}회/h · 권장 4~10회). 물살에 떠밀려 지치기 쉬우니 더 작은 여과기로 바꾸거나 유량을 줄여 주세요.`, `🌀 The filter is far too big for this tank (${Math.round(turnover)}x/h · 4–10x recommended). The current can wear the animals out: use a smaller filter or turn the flow down.`, `🌀 ろ過器がこの水槽には大きすぎます（循環${Math.round(turnover)}回/h・推奨4〜10回）。水流に流されて疲れやすいので、小さいろ過器に替えるか流量を絞ってください。`)
      });
    }
    const jpHere = [...Object.keys(state.stockCounts).filter(id => state.stockCounts[id] > 0), ...new Set(state.plantItems.map(it => it.id))].filter(jpBanned).map(id => loc((SPECIES.find(x => x.id === id) || PLANTS.find(x => x.id === id)).name));
    if (jpHere.length) diagnostics.push({ level: 'warn', text: `⚖️ ${jpHere.join('・')}：${JP_BAN_TXT}（外来生物法）。シミュレーションだけでお楽しみください。` });
    state._coverNow = floatingCover();
    if (state.plantItems.length && Object.entries(state.stockCounts).some(([sid, n]) => n > 0 && SPECIES.find(x => x.id === sid)?.cat === 'turtle')) {
      diagnostics.push({ level: 'info', text: `🐢 ${TURTLE_PLANT_TXT.general()}. ${L('넣는다면 아누비아스·자바펀처럼 질긴 활착 수초를 단단히 고정하세요.', 'If you add any, use tough epiphytes such as anubias or java fern, tied down firmly.', '入れるならアヌビアスやミクロソリウムなど丈夫な活着水草をしっかり固定しましょう。')}` });
    }
    if (flowPat.loop === 'clash') {
      diagnostics.push({ level: 'warn', text: L(`🌊 마주 보는 물줄기가 수조 가운데에서 부딪혀 순환이 약해져요 (합계 ${circTurnover.toFixed(1)}회/h → 체감 약 ${(circTurnover * flowPat.eff).toFixed(1)}회/h). 출수 방향을 한쪽으로 맞추거나 높이를 다르게 해 보세요.`, `🌊 Opposing streams collide mid-tank and weaken the circulation (total ${circTurnover.toFixed(1)}x/h → felt ≈ ${(circTurnover * flowPat.eff).toFixed(1)}x/h). Aim the outlets the same way round, or set them at different heights.`, `🌊 向かい合う水流が水槽の中央でぶつかり、循環が弱まります（合計 ${circTurnover.toFixed(1)}回/h → 体感 約${(circTurnover * flowPat.eff).toFixed(1)}回/h）。吐出の向きをそろえるか、高さを変えてみてください。`) });
    } else if (flowPat.dead >= 0.35) {
      diagnostics.push({ level: 'warn', text: L(`🌊 물줄기가 수조 길이의 약 ${Math.round(flowPat.dead * 100)}%에 닿지 않아 그쪽에 찌꺼기가 쌓여요. 출수구를 긴 쪽으로 향하게 하거나 수류 모터를 더해 보세요.`, `🌊 The streams do not reach about ${Math.round(flowPat.dead * 100)}% of the tank's length, so debris settles there. Aim the outlet along the tank or add a circulation pump.`, `🌊 水流が水槽の長さの約${Math.round(flowPat.dead * 100)}%に届かず、そこにゴミがたまります。吐出を長辺方向へ向けるか、水流ポンプを追加してみてください。`) });
    }
    if (state.selectedFilterIds.length && ((state.filterClog || 0) >= 0.45 || needsRinse)) {
      diagnostics.push({ level: state.filterClog >= 0.75 ? 'bad' : state.filterClog >= 0.45 ? 'warn' : 'info', text: L(`🧰 여과기가 막혀 출수량이 ${Math.round((1 - clogF) * 100)}% 줄었어요 (${totalFlowLph}/${ratedFlowLph} L/h). 여과재를 어항 물로 헹궈 주세요.`, `🧰 The filter is clogging: flow is down ${Math.round((1 - clogF) * 100)}% (${totalFlowLph}/${ratedFlowLph} L/h). Rinse the media in tank water.`, `🧰 ろ過器が詰まり、流量が${Math.round((1 - clogF) * 100)}%減っています（${totalFlowLph}/${ratedFlowLph} L/h）。ろ材を飼育水ですすぎましょう。`) });
    }
    if (stockingPctAdult > 100 && stockingPct <= 100) {
      diagnostics.push({ level: 'warn', text: L(`🐟 지금은 어린 개체라 수용률 ${stockingPct}%지만, 다 자라면 ${stockingPctAdult}%가 돼요. ${Object.keys(state.fishBorn || {}).length ? '태어난 새끼는 분양하고, ' : ''}마릿수를 줄이거나 더 큰 수조·여과를 준비해 주세요.`, `🐟 Stocking is ${stockingPct}% while the animals are young, but ${stockingPctAdult}% once they are full-grown. ${Object.keys(state.fishBorn || {}).length ? 'Rehome the young born here, keep' : 'Keep'} fewer, or plan a bigger tank or filter.`, `🐟 今は幼魚なので収容率${stockingPct}%ですが、成長すると${stockingPctAdult}%になります。数を減らすか、大きな水槽・ろ過を用意しましょう。`) });
    } else if (stockingPctAdult - stockingPct >= 15) {
      diagnostics.push({ level: 'info', text: L(`🐟 어린 개체가 자라면서 수용률이 ${stockingPct}% → ${stockingPctAdult}%로 올라가요.`, `🐟 As the young animals grow, stocking rises from ${stockingPct}% to ${stockingPctAdult}%.`, `🐟 幼魚が育つにつれ収容率が${stockingPct}%→${stockingPctAdult}%に上がります。`) });
    }
    {
      // floating plants have their own note below; a few tall stems are only worth a mention, a third of the planting calls for the scissors
      const rooted = (it) => plantDef(it.id)?.zone !== 'fl', trimNow = plantsNeedingTrim().filter(rooted);
      if (trimNow.length && trimNow.length < Math.ceil(state.plantItems.filter(rooted).length / 3)) diagnostics.push({ level: 'info', text: L(`✂️ 수초 ${trimNow.length}포기가 수면 가까이 자랐어요. 지금 다듬어도 되고, 더 자랐을 때 한꺼번에 다듬어도 돼요.`, `✂️ ${trimNow.length} ${trimNow.length > 1 ? 'plants have' : 'plant has'} grown close to the surface. Trim now, or wait and trim several at once.`, `✂️ 水草${trimNow.length}株が水面近くまで育ちました。今整えても、もう少し育ってからまとめて整えても大丈夫です。`) });
      else if (trimNow.length) diagnostics.push({ level: 'warn', text: L(`✂️ 수초 ${trimNow.length}포기가 많이 자랐어요. 수면에 닿거나 빽빽해지면 아래쪽 잎이 녹을 수 있으니 트리밍해 주세요.`, `✂️ ${trimNow.length} plant${trimNow.length === 1 ? ' has' : 's have'} grown a lot. Trim ${trimNow.length === 1 ? 'it before it hits' : 'them before they hit'} the surface or get too dense and the lower leaves melt.`, `✂️ 水草${trimNow.length}株が大きく育ちました。水面に届いたり密になりすぎると下葉が溶けるので、トリミングしましょう。`) });
      if (state._coverNow > 0.6) diagnostics.push({ level: 'warn', text: L(`🪷 부상 수초가 수면의 ${Math.round(state._coverNow * 100)}%를 덮어 아래 수초가 빛을 덜 받아요. 일부를 건져 솎아 주세요.`, `🪷 Floating plants cover ${Math.round(state._coverNow * 100)}% of the surface and shade the plants below. Thin them out.`, `🪷 浮き草が水面の${Math.round(state._coverNow * 100)}%を覆い、下の水草に光が届きにくくなっています。間引きましょう。`) });
    }

    const hasStock = Object.values(state.stockCounts || {}).some(n => n > 0);
    if (state.selectedFilterIds.length === 0 && !hasStock) {
      diagnostics.push({
        level: 'info',
        text: L('아직 여과기가 없어요. 생물을 넣기 전에 ⚙️ 장비에서 여과기를 골라 주세요.', 'No filter yet. Choose one under ⚙️ Gear before adding livestock.', 'まだろ過器がありません。生体を入れる前に、⚙️ 機器でろ過器を選んでください。')
      });
    } else if (state.selectedFilterIds.length === 0) {
      diagnostics.push({
        level: 'bad',
        text: state.lang === 'en'
          ? 'No filter active! Ammonia/nitrite spikes and low oxygen occur.'
          : (state.lang === 'ja'
            ? 'ろ過器が未選択です！アンモニア・亜硝酸上昇と酸素不足に注意。'
            : '여과기가 선택되지 않았습니다! 암모니아·아질산 급등 및 산소 부족이 발생합니다.')
      });
    }

    if (isCycling()) {
      const m = state.cycleMaturity, noFish = !Object.values(state.stockCounts).some(n => n > 0);
      const stage = m < 30 ? L('1단계 · 암모니아가 쌓이는 시기', 'stage 1 · ammonia builds up', '第1段階 · アンモニアがたまる時期')
        : m < 70 ? L('2단계 · 아질산이 치솟는 시기', 'stage 2 · nitrite spikes', '第2段階 · 亜硝酸が急上昇する時期')
        : L('3단계 · 거의 다 잡혔어요', 'stage 3 · almost cycled', '第3段階 · ほぼ立ち上がりました');
      const todo = noFish
        ? L('물고기 없는 물잡이: 암모니아를 2ppm쯤 넣어 두고 기다려요(🤖 자동 관리를 켜면 매일 채워요). 넣고 하루 뒤 NH₃·NO₂가 모두 0이면 물잡이 끝, 그때 물을 갈고 물고기를 넣어요.', 'Fishless cycle: keep ammonia at about 2 ppm (🤖 auto care tops it up daily). When NH₃ and NO₂ both read 0 a day after dosing, it is cycled: change the water, then add fish.', '魚なし立ち上げ：アンモニアを2ppmほど入れて待ちます（🤖 自動管理で毎日補充）。入れて1日後にNH₃・NO₂が両方0なら完了。換水してから魚を入れます。')
        : L('물고기가 있는 물잡이: 먹이는 이틀에 한 번 조금만, NH₃나 NO₂가 0.5ppm을 넘으면 바로 30~50% 환수, 물고기는 물잡이가 끝난 뒤에 더 넣어요.', 'Fish-in cycle: feed lightly every other day, change 30–50% of the water as soon as NH₃ or NO₂ passes 0.5 ppm, and add more fish only once it is cycled.', '魚ありの立ち上げ：餌は2日に1回少しだけ、NH₃かNO₂が0.5ppmを超えたらすぐ30〜50%換水、魚の追加は立ち上げ後に。');
      const fishlessMore = (noFish && state.ammonia < 1.0)
        ? ` <button type="button" class="btn btn-sm btn-teal" data-diag-act="dose_nh3" style="margin-left:4px;">🧪 ${L('NH₃ 2ppm 투여', 'Dose 2 ppm NH₃', 'NH₃ 2ppm添加')}</button>${!state.autoCare ? ` <button type="button" class="btn btn-sm" data-diag-act="autocare" style="margin-left:4px;">🤖 ${L('자동 관리 켜기', 'Enable Auto-Care', '自動管理オン')}</button>` : ''}`
        : '';
      diagnostics.push({ level: 'info', text: `🧫 ${L('물잡이 중', 'Cycling', '立ち上げ中')} ${Math.min(99, Math.round(m))}% · ${stage}. ${todo}`, more: fishlessMore });
    }
    const isFishlessCycling = !hasStock && isCycling();
    if (isFishlessCycling && state.ammonia > 4.5) {
      diagnostics.push({
        level: 'warn',
        text: L(`🧫 피시리스 물잡이 중 암모니아가 너무 높아요 (${state.ammonia.toFixed(2)} ppm). 4ppm이 넘으면 박테리아 성장이 느려지니 30% 정도 환수해 2~3ppm으로 맞춰 주세요.`, `🧫 Ammonia is very high during fishless cycling (${state.ammonia.toFixed(2)} ppm). Above 4 ppm can slow bacteria — do a ~30% change to bring it near 2–3 ppm.`, `🧫 魚なし立ち上げ中のアンモニアが高すぎます（${state.ammonia.toFixed(2)} ppm）。4ppm超ではバクテリアの成長が遅くなるため、30%ほど換水して2〜3ppmに調整してください。`)
      });
    } else if (!isFishlessCycling && (state.ammonia >= 0.25 || state.nitrite >= 0.25)) {
      diagnostics.push({
        level: 'bad',
        text: state.lang === 'en'
          ? `Toxic nitrogen alert (NH₃ ${state.ammonia.toFixed(2)} / NO₂ ${state.nitrite.toFixed(2)} ppm). Do a 50% water change & dose bacteria.`
          : (state.lang === 'ja'
            ? `有害窒素警告（NH₃ ${state.ammonia.toFixed(2)} / NO₂ ${state.nitrite.toFixed(2)} ppm）。50%換水とバクテリア投入を推奨。`
            : `독성 질소화합물 경고 (NH₃ ${state.ammonia.toFixed(2)} / NO₂ ${state.nitrite.toFixed(2)} ppm). 즉시 50% 환수 및 박테리아제를 투입하세요.`)
      });
    } else if (state.nitrate >= 35) {
      // more plants help only where they are left alone: turtles, plant eaters and big rays or cichlids in a bare tank pull them up
      const noPlants = turtleStock().length > 0 || Object.entries(state.stockCounts).some(([id, n]) => { const s = n > 0 && SPECIES.find(q => q.id === id); return s && (eatsSoftPlants(s) || (!state.plantItems.length && s.sizeCm >= 25)); });
      diagnostics.push({
        level: 'warn',
        text: noPlants
          ? L(`질산염(NO₃ ${state.nitrate.toFixed(1)} ppm)이 높습니다. 부분 환수로 낮추고, 먹이 양도 확인해 주세요.`,
            `Nitrate is elevated (NO₃ ${state.nitrate.toFixed(1)} ppm). Bring it down with partial water changes, and check how much you feed.`,
            `硝酸塩が高めです（NO₃ ${state.nitrate.toFixed(1)} ppm）。部分換水で下げ、餌の量も確認してください。`)
          : state.lang === 'en'
          ? `Nitrate is elevated (NO₃ ${state.nitrate.toFixed(1)} ppm). Perform partial water change or add stem plants.`
          : (state.lang === 'ja'
            ? `硝酸塩が高めです（NO₃ ${state.nitrate.toFixed(1)} ppm）。換水や水草追加を検討してください。`
            : `질산염(NO₃ ${state.nitrate.toFixed(1)} ppm)이 높습니다. 부분 환수 또는 후경 수초를 늘려주세요.`)
      });
    }

    if (dissolvedO2 < 5.0) {
      diagnostics.push({
        level: 'bad',
        text: state.lang === 'en'
          ? `Low Dissolved Oxygen (${dissolvedO2} mg/L)! Reduce CO₂ or add sponge/surface agitation.`
          : (state.lang === 'ja'
            ? `溶存酸素不足（${dissolvedO2} mg/L）！CO₂を減らすか水面攪拌・スポンジろ過を増やしてください。`
            : `용존산소 부족 (${dissolvedO2} mg/L)! 이탄을 줄이거나 스펀지 여과기·수면 낙차를 늘려주세요.`)
      });
    }

    Object.entries(state.stockCounts).forEach(([sid, count]) => {
      if (count <= 0) return;
      const sp = SPECIES.find(s => s.id === sid);
      if (!sp) return;
      const spName = loc(sp.name);
      if (temp < sp.temp[0] || temp > sp.temp[1]) {
        const hot = temp > sp.temp[1], hh = getHeater(), cl = getCooler(), heating = hh.watts > 0 && !hh.cooling && hh.target > roomTempC();
        const coolTip = !hot || hh.cooling || cl.id !== 'none' ? ''
          : ' ' + (heating ? L('🔥 히터 때문에 따뜻해요. 히터 온도를 낮추거나 빼 주세요.', '🔥 The heater is warming it: lower the setting or remove it.', '🔥 ヒーターで温まっています。設定温度を下げるか外してください。')
            : L('❄️ 냉각팬·칠러를 달거나 시원한 방으로 옮겨 주세요.', '❄️ Add a fan or chiller, or move the tank to a cooler room.', '❄️ 冷却ファン・クーラーを付けるか、涼しい部屋に移してください。'));
        diagnostics.push({
          level: hot && temp >= sp.temp[1] + 3 ? 'bad' : 'warn',
          text: (state.lang === 'en'
            ? `${spName}: Outside ideal temp (${sp.temp[0]}–${sp.temp[1]}°C / ${Math.round(sp.temp[0] * 9 / 5 + 32)}–${Math.round(sp.temp[1] * 9 / 5 + 32)}°F, now ${fmtTemp(temp)}).`
            : (state.lang === 'ja'
              ? `${spName}：適正水温（${sp.temp[0]}〜${sp.temp[1]}°C）外です（現在 ${temp}°C）。`
              : `${spName}: 적정 수온(${sp.temp[0]}~${sp.temp[1]}°C) 범위를 벗어났습니다 (현재 ${temp}°C).`)) + coolTip
        });
      }
      if (ph < sp.ph[0] || ph > sp.ph[1]) {
        diagnostics.push({
          level: 'warn',
          text: state.lang === 'en'
            ? `${spName}: Outside ideal pH (${sp.ph[0]}~${sp.ph[1]}, now pH ${ph}).`
            : (state.lang === 'ja'
              ? `${spName}：適正pH（${sp.ph[0]}〜${sp.ph[1]}）と差があります（現在 pH ${ph}）。`
              : `${spName}: 적정 pH(${sp.ph[0]}~${sp.ph[1]}) 범위와 차이가 있습니다 (현재 pH ${ph}).`)
        });
      }
      const onlySponge = activeFilters.length > 0 && activeFilters.every(f => f.type === 'sponge') && !waveLph;
      const gentleNanoSponge = onlySponge && netL < 12 && totalFlowLph <= 200;
      if (sp.flowPref === 'low' && !gentleNanoSponge && circTurnover > (onlySponge ? 28 : GENTLE_TURNOVER)) {
        const waveNote = waveLph > 0 ? L(' (수류모터 포함)', ' (incl. wave pump)', '（水流ポンプ込み）') : '';
        diagnostics.push({
          level: 'warn',
          text: state.lang === 'en'
            ? `${spName}: Flow may be too strong (${circTurnover.toFixed(1)}x/h${waveNote}). Aim outflow toward glass or lower pump.`
            : (state.lang === 'ja'
              ? `${spName}：水流が強すぎます（回転率 ${circTurnover.toFixed(1)}x/h${waveNote}）。排水向きや水流ポンプを調整してください。`
              : `${spName}: 수류가 너무 강합니다(회전율 ${circTurnover.toFixed(1)}x/h${waveNote}). 출수구 방향이나 수류모터를 조절하세요.`)
        });
      }
      if (sp.flowPref === 'high' && (circTurnover * flowPat.eff) < 6) {
        diagnostics.push({
          level: 'warn',
          text: L(`🌊 ${spName}: 계류성 어종이라 수류가 부족합니다(체감 ${(circTurnover * flowPat.eff).toFixed(1)}회/h · 권장 6회 이상). ${rinseForStream ? '여과기를 청소하면 물살이 돌아와요.' : '여과 유량이나 수류모터를 보강해 주세요.'}`, `🌊 ${spName}: Stream fish needs stronger flow (felt ${(circTurnover * flowPat.eff).toFixed(1)}x/h · 6x+ recommended). ${rinseForStream ? 'Rinsing the filter brings the flow back.' : 'Upgrade filtration or add a wave pump.'}`, `🌊 ${spName}：渓流魚のため水流が不足しています（体感 ${(circTurnover * flowPat.eff).toFixed(1)}回/h・推奨6回以上）。${rinseForStream ? 'ろ過器を掃除すれば水流が戻ります。' : 'ろ過流量や水流ポンプを強化してください。'}`)
        });
      }
      const recW = FISH_MIN_W[sp.id], minW = minWidthOf(sp), wLevel = widthFit(sp, dims.w);
      if (recW && wLevel) {
        diagnostics.push({
          level: wLevel,
          text: L(`📏 ${spName}: 수조가 너무 작습니다 (현재 가로 ${dims.w}cm · 권장 ${recW}cm 이상).`, `📏 ${spName}: Tank is too small (${dims.w}cm wide · ${recW}cm+ recommended).`, `📏 ${spName}：水槽が小さすぎます（現在幅${dims.w}cm・推奨${recW}cm以上）。`)
        });
      } else if (wLevel) {
        diagnostics.push({
          level: wLevel,
          text: L(`📏 ${spName}: 수조가 작습니다 (현재 가로 ${dims.w}cm · 최소 ${minW}cm 이상 권장).`, `📏 ${spName}: Tank is too small (${dims.w}cm wide · ${minW}cm+ recommended).`, `📏 ${spName}：水槽が小さいです（現在幅${dims.w}cm・幅${minW}cm以上推奨）。`)
        });
      }
    });
    // Active-tank pairwise compatibility hazards (mirroring checkSpeciesCompat so active tanks never go silent)
    {
      const activeList = Object.entries(state.stockCounts).filter(([, n]) => n > 0).map(([sid, n]) => ({ sp: SPECIES.find(x => x.id === sid), n })).filter(o => o.sp);
      const joinNames = (arr) => arr.slice(0, 3).map(o => loc(o.sp.name).split(' (')[0].split('（')[0]).join('·');
      const maleBettas = activeList.filter(o => o.sp.id === 'tr_betta' || o.sp.id === 'tr_betta_plakat');
      const maleBettaSum = maleBettas.reduce((a, o) => a + o.n, 0);
      if (maleBettaSum >= 2) {
        diagnostics.push({ level: 'bad', text: L('⚔️ 수컷 베타 합사 위험: 수컷 베타끼리는 심하게 싸워 다치거나 죽을 수 있어요 (1수조 1마리만).', '⚔️ Male Betta conflict: Male bettas fight fiercely — keep only one per tank.', '⚔️ オスのベタ混泳危険：オス同士は激しく争います（1水槽1匹まで）。') });
      }
      const hasPuffer = activeList.some(o => o.sp.shape === 'puffer');
      const hasShrimpOrSnail = activeList.some(o => o.sp.shape === 'shrimp' || o.sp.shape === 'snail');
      if (hasPuffer && hasShrimpOrSnail) {
        diagnostics.push({ level: 'bad', text: L('🐡 복어 포식 위험: 복어류는 새우와 달팽이를 껍질째 잡아먹습니다.', '🐡 Puffer predation: Puffers eat shrimp and snails.', '🐡 フグ捕食注意：フグ類はエビや貝を食べます。') });
      }
      const SNAIL_EATERS = new Set(['tr_clown_loach', 'tr_yoyo', 'tr_zebra_loach', 'tr_dwarf_chain_loach']);
      if (activeList.some(o => SNAIL_EATERS.has(o.sp.id)) && activeList.some(o => o.sp.shape === 'snail')) {
        diagnostics.push({ level: 'warn', text: L('🐌 로치 달팽이 포식 주의: 보티아 로치류는 달팽이를 잡아먹을 수 있습니다.', '🐌 Loach vs snails: Botia loaches actively hunt snails.', '🐌 ローチの貝食害注意：ボーシャ系ローチは貝を食べます。') });
      }
      const isLongFinD = (s) => ['betta', 'angel', 'gourami', 'discus'].includes(s.shape) || s.shape === 'goldfish' || (s.shape === 'guppy' && !['kr_medaka', 'wn_jp_medaka_youkihi', 'tr_endlers_guppy', 'wn_us_least_killifish'].includes(s.id));
      const nippers = activeList.filter(o => isFinNipperSp(o.sp)), longFins = activeList.filter(o => isLongFinD(o.sp));
      if (nippers.length && longFins.length) {
        diagnostics.push({ level: 'warn', text: L(`✂️ 지느러미 뜯기 주의: ${joinNames(nippers)}이(가) ${joinNames(longFins)}의 긴 지느러미를 뜯을 수 있습니다.`, `✂️ Fin-nipping risk: ${joinNames(nippers)} may nip ${joinNames(longFins)}'s long fins.`, `✂️ ヒレかじり注意：${joinNames(nippers)}が${joinNames(longFins)}のヒレをかじる恐れ。`) });
      }
      const lone = activeList.filter(o => LONE_PUFFERS.has(o.sp.id));
      const nipped = lone.length ? activeList.filter(o => isFishSp(o.sp) && !longFins.includes(o) && !lone.includes(o)) : [];
      if (nipped.length) diagnostics.push({ level: 'warn', text: L(`🐡 복어 단독 사육 권장: ${joinNames(lone)}은(는) 사나워서 ${joinNames(nipped)}의 지느러미와 몸을 물어뜯을 수 있습니다.`, `🐡 Keep this puffer alone: ${joinNames(lone)} may bite the fins and body of ${joinNames(nipped)}.`, `🐡 フグは単独飼育推奨：${joinNames(lone)}は気が荒く、${joinNames(nipped)}のヒレや体をかじる恐れがあります。`) });
      if ((state.stockCounts.tr_redeye_puffer || 0) >= 2) diagnostics.push({ level: 'warn', text: L('🐡 레드아이 퍼퍼 다툼 주의: 서로 물어뜯을 수 있어 한 마리만 기르는 것이 안전합니다.', '🐡 Red-eye Puffer conflict: They may bite each other — one per tank is safest.', '🐡 レッドアイパファー同士の争い注意：互いにかじる恐れがあり、1匹飼いが安全です。') });
      for (const h of activeList) {
        const v = activeList.filter(o => o !== h && clawHunts(h.sp, o.sp)), w = activeList.filter(o => palaemonRisk(h.sp, o.sp));
        if (v.length) diagnostics.push({ level: 'warn', text: L(`🦐 ${joinNames([h])} 사냥 주의: 밤에 ${joinNames(v)}을(를) 잡아먹을 수 있습니다. 따로 기르는 것이 안전합니다.`, `🦐 ${joinNames([h])} hunts: It may catch ${joinNames(v)} at night. Separate tanks are safest.`, `🦐 ${joinNames([h])}の捕食注意：夜に${joinNames(v)}を捕食する恐れがあります。別々に飼うのが安全です。`) });
        else if (w.length) diagnostics.push({ level: 'info', text: L(`🦐 ${joinNames([h])}은(는) 약하거나 어린 물고기를 공격할 수 있어요. ${joinNames(w)}을(를) 지켜봐 주세요.`, `🦐 ${joinNames([h])} may attack weak or young fish. Keep an eye on ${joinNames(w)}.`, `🦐 ${joinNames([h])}は弱った魚や稚魚を襲うことがあります。${joinNames(w)}の様子を見てください。`) });
      }
      if ((state.stockCounts.tr_blue_gourami || 0) >= 2 && SJ.sexCounts('tr_blue_gourami').m >= 2) {
        diagnostics.push({ level: 'warn', text: L('⚔️ 블루 구라미 수컷 다툼 주의: 다 자란 수컷끼리 서로 쫓으며 싸웁니다. 수컷은 한 마리만 두세요.', '⚔️ Blue Gourami males: Grown males chase and fight each other. Keep only one male.', '⚔️ ブルーグラミーのオス同士の争い注意：成魚のオスは追い回して争います。オスは1匹だけにしてください。') });
      }
      const isBettaRivalD = (s) => (s.shape === 'guppy' && !['kr_medaka', 'wn_jp_medaka_youkihi', 'wn_us_least_killifish'].includes(s.id)) || s.shape === 'gourami' || s.shape === 'angel';
      const bettaRivals = activeList.filter(o => isBettaRivalD(o.sp));
      if (maleBettaSum >= 1 && bettaRivals.length) {
        diagnostics.push({ level: 'warn', text: L(`⚔️ 베타 공격 주의: 수컷 베타가 화려한 ${joinNames(bettaRivals)}을(를) 경쟁자로 여겨 공격할 수 있습니다.`, `⚔️ Betta aggression: Male betta may attack showy ${joinNames(bettaRivals)} as rivals.`, `⚔️ ベタ攻撃注意：オスのベタが派手な${joinNames(bettaRivals)}を攻撃する恐れ。`) });
      }
      if ((state.stockCounts.tr_redtail_shark || 0) >= 2) {
        diagnostics.push({ level: 'bad', text: L('⚔️ 레드테일 블랙샤크 영역 다툼: 동종끼리 심하게 싸워 1마리만 길러야 합니다.', '⚔️ Red-tailed Black Shark conflict: Keep only one — conspecifics fight fiercely.', '⚔️ レッドテールブラックシャーク縄張り争い：1匹のみ飼育してください。') });
      }
      if ((state.stockCounts.tr_redtail_shark || 0) >= 1) {
        const chased = activeList.filter(o => o.sp.id !== 'tr_redtail_shark' && (isBottomDwellerSp(o.sp) || o.sp.shape === 'pleco'));
        if (chased.length) {
          diagnostics.push({ level: 'warn', text: L(`⚔️ 레드테일 블랙샤크 영역 주의: 바닥 영역을 지키며 ${joinNames(chased)}을(를) 쫓을 수 있습니다.`, `⚔️ Red-tailed Black Shark territory: Guards the bottom and may chase ${joinNames(chased)}.`, `⚔️ レッドテールブラックシャーク注意：底の縄張りを守り${joinNames(chased)}を追い回す恐れ。`) });
        }
      }
      if ((state.stockCounts.tr_flowerhorn || 0) >= 2) {
        diagnostics.push({ level: 'bad', text: L('⚔️ 플라워혼 합사 위험: 플라워혼은 영역성이 매우 강해 동종끼리 심하게 싸웁니다 (1수조 1마리 단독 사육).', '⚔️ Flowerhorn conflict: Flowerhorns fight fiercely — keep strictly solo (1 per tank).', '⚔️ フラワーホーン混泳危険：縄張り意識が非常に強いため単独飼育（1水槽1匹）が必要です。') });
      }
      if ((state.stockCounts.tr_flowerhorn || 0) >= 1 && activeList.some(o => o.sp.id !== 'tr_flowerhorn')) {
        const fhMates = activeList.filter(o => o.sp.id !== 'tr_flowerhorn');
        diagnostics.push({ level: 'bad', text: L(`⚔️ 플라워혼 공격 위험: 극도로 사나워 ${joinNames(fhMates)}을(를) 공격하거나 죽일 수 있어요 (단독 사육 권장).`, `⚔️ Flowerhorn aggression: Extremely territorial — likely to injure or kill ${joinNames(fhMates)} (keep solo).`, `⚔️ フラワーホーン攻撃危険：非常に気性が荒く${joinNames(fhMates)}を攻撃する恐れがあります（単独飼育推奨）。`) });
      }
      const MBUNA_IDS_D = new Set(['tr_demasoni', 'tr_red_zebra', 'tr_acei', 'tr_electric_yellow']);
      const isMbunaSafeD = (s) => MBUNA_IDS_D.has(s.id) || s.shape === 'snail' || s.id === 'tr_ancistrus' || s.id === 'tr_clown_pleco';
      if (activeList.some(o => MBUNA_IDS_D.has(o.sp.id))) {
        const softMates = activeList.filter(o => !isMbunaSafeD(o.sp));
        if (softMates.length) {
          diagnostics.push({ level: 'warn', text: L(`⚔️ 음부나 시클리드 공격 주의: 말라위 음부나 시클리드는 영역성이 강해 온순한 ${joinNames(softMates)}을(를) 공격할 수 있어요 (말라위 전용항 권장).`, `⚔️ Mbuna cichlid aggression: Aggressive Lake Malawi mbuna may harass peaceful ${joinNames(softMates)} (keep in a Malawi-only tank).`, `⚔️ ムブナ攻撃注意：マラウイシクリッドは気性が荒く温和な${joinNames(softMates)}を攻撃する恐れがあります。`) });
        }
      }
      if (hasAxolotl && activeList.some(o => isFishSp(o.sp))) {
        diagnostics.push({ level: 'warn', text: L('🦎 우파루파 합사 주의: 물고기가 우파루파의 아가미를 쪼아 다치게 할 수 있어요 (단독 사육 권장).', '🦎 Axolotl hazard: Fish may nip axolotl gills — keep axolotls alone.', '🦎 ウーパールーパー注意：魚がエラをかじる恐れがあるため単独飼育を推奨します。') });
      }
      const tList = turtleStock();
      if (tList.length) {
        const tCount = activeList.filter(o => isTurtleSp(o.sp)).reduce((a, o) => a + o.n, 0);
        if (tCount >= 2) {
          diagnostics.push({ level: 'warn', text: L('🐢 거북 다마리 합사 주의: 거북끼리 영역 다툼으로 발·꼬리·목을 물 수 있어요 (단독 사육 권장).', '🐢 Multiple turtles: Turtles kept together may fight and bite legs or tails (keep singly).', '🐢 カメの複数飼育注意：カメ同士は縄張り争いで足や尾を噛む恐れがあります（単独飼育推奨）。') });
        }
        const maxTurtleCm = Math.max(...tList.map(t => t.sizeCm || 0));
        const tPrey = activeList.filter(o => !isTurtleSp(o.sp) && (o.sp.shape === 'snail' || !(maxTurtleCm >= o.sp.sizeCm * 2.5)));
        if (tPrey.length) {
          diagnostics.push({ level: 'warn', text: L(`🐢 거북 합사 포식 주의: 거북이 ${joinNames(tPrey)}을(를) 사냥하거나 지느러미를 물 수 있습니다.`, `🐢 Turtle predation risk: Turtles may hunt or bite ${joinNames(tPrey)}.`, `🐢 カメ捕食注意：カメが${joinNames(tPrey)}を狩る・噛む恐れがあります。`) });
        }
        const lamp = getBaskLamp();
        const highBask = tList.some(t => t.bask >= 0.3);
        if (tList.some(t => t.bask > 0) && !hasBaskSpot()) {
          diagnostics.push({ level: highBask ? 'bad' : 'warn', text: L('🐢 거북 일광욕 육지 없음: 물 밖으로 올라와 말릴 수 있는 육지(터틀 독·탑퍼)를 넣어 주세요.', '🐢 No turtle basking spot: Add a dock or topper so your turtle can haul out and dry off.', '🐢 カメの陸地なし：甲羅干しできる浮島やトッパーを設置してください。') });
        }
        if (tList.some(t => t.bask > 0) && !lamp.heat) {
          diagnostics.push({ level: highBask ? 'bad' : 'warn', text: L('☀️ 거북 일광욕 스팟 램프 없음: 육지 위를 데워 줄 스팟 램프가 필요합니다.', '☀️ No basking heat lamp: Turtles need a basking heat lamp over the dock.', '☀️ バスキングライトなし：陸地を温めるスポットランプが必要です。') });
        } else if (tList.some(t => t.uvb) && !lamp.uvb) {
          diagnostics.push({ level: 'warn', text: L('☀️ 거북 UVB 램프 없음: 등껍질과 뼈 건강을 위해 UVB 램프를 설치해 주세요.', '☀️ No UVB lamp: Turtles need UVB lighting for healthy shells and bones.', '☀️ UVBライトなし：甲羅と骨の健康のためUVBライトを設置してください。') });
        }
        const safeLvl = safeTurtleLevel(tList);
        const rawLvl = rawTurtleLevel(tList);
        if ((state.waterLevel ?? 1) > safeLvl + 1e-6) {
          diagnostics.push({ level: 'bad', text: L(`🐢 거북 탈출 위험: 육지에서 수조 상단까지 ${Math.max(0, dockGapCm())}cm뿐입니다. 수위를 ${Math.round(safeLvl * 100)}% 이하로 낮춰 주세요.`, `🐢 Turtle escape risk: Only ${Math.max(0, dockGapCm())}cm from dock to rim — lower water level to ${Math.round(safeLvl * 100)}% or less.`, `🐢 カメ脱走の危険：陸地から縁まで${Math.max(0, dockGapCm())}cmです。水位を${Math.round(safeLvl * 100)}%以下に下げてください。`) });
        } else if (rawLvl < 0.4) {
          diagnostics.push({ level: 'bad', text: L(`🐢 거북 탈출 위험: 수위 40%에서도 부상 육지에서 상단까지 ${Math.max(0, dockGapCm())}cm뿐입니다. 수조 위 아크릴 육지(탑퍼)로 바꾸거나 더 높은 수조를 사용해 주세요.`, `🐢 Turtle escape risk: Even at 40% water, rim clearance is only ${Math.max(0, dockGapCm())}cm — switch to an above-tank topper or a taller tank.`, `🐢 カメ脱走の危険：水位40%でも縁まで${Math.max(0, dockGapCm())}cmしかありません。上部陸地（トッパー）か背の高い水槽に変更してください。`) });
        }
        if (sub.id === 'gravel') {
          diagnostics.push({ level: 'bad', text: L('🐢 거북 자갈 삼킴 위험: 굵은 자갈을 삼킬 수 있습니다. 고운 모래나 맨바닥으로 바꿔 주세요.', '🐢 Turtle gravel hazard: Coarse gravel can be swallowed. Switch to fine sand or bare bottom.', '🐢 カメの砂利誤飲危険：大粒砂利を飲み込む恐れがあります。細砂かベアタンクに変更してください。') });
        }
      }
      if (activeList.some(o => o.sp.shape === 'crayfish') && activeList.some(o => o.sp.shape === 'shrimp' || isBottomDwellerSp(o.sp))) {
        diagnostics.push({ level: 'warn', text: L('🦞 가재 포식 주의: 가재가 새우나 저층어를 집게로 잡을 수 있습니다.', '🦞 Crayfish hazard: Crayfish may pinch or catch shrimp and bottom dwellers.', '🦞 ザリガニ注意：エビや底層魚をハサミで捕まえる恐れ。') });
      }
      const brackishList = activeList.filter(o => o.sp.brackish);
      if (brackishList.length && (activeList.some(o => !o.sp.brackish) || state.plantItems.length > 0)) {
        diagnostics.push({ level: 'warn', text: L(`🧂 기수·담수 충돌: ${joinNames(brackishList)}은(는) 기수(약간 짠물)를 선호해 일반 담수 생물·수초와 수질이 맞지 않습니다.`, `🧂 Brackish mismatch: ${joinNames(brackishList)} prefers brackish water, conflicting with freshwater tankmates/plants.`, `🧂 汽水・淡水の不一致：${joinNames(brackishList)}は汽水を好むため淡水生体・水草と合いません。`) });
      }
      // Pairwise predator-prey check using relative size ratio (pred >= prey * 2.5) so monster carnivores catch >=5cm prey too
      const preds = activeList.filter(o => isPredatorSp(o.sp));
      const eatenPairs = [];
      for (const p of preds) {
        for (const q of activeList) {
          if (p.sp.id === q.sp.id || (isTurtleSp(p.sp) && isTurtleSp(q.sp))) continue;
          if (q.sp.shape === 'snail' || isTurtleSp(q.sp)) continue;
          if (p.sp.sizeCm >= q.sp.sizeCm * 2.5) eatenPairs.push(q);
        }
      }
      if (eatenPairs.length) {
        diagnostics.push({
          level: 'bad',
          text: L(`합사 주의: 육식성 대형 개체가 작은 생물(${joinNames(eatenPairs)})을(를) 포식할 수 있습니다.`,
            `Predation risk: Large carnivores may eat smaller tankmates (${joinNames(eatenPairs)}).`,
            `混泳注意：肉食大型生体が小型の生体（${joinNames(eatenPairs)}）を捕食する可能性があります。`)
        });
      }
    }
    { const rt = roomTest();
      if (rt) diagnostics.push({ level: 'info', text: L(`🌡️ 실내 온도를 ${state.roomTemp}°C로 바꿔 시험하는 중이에요.`, `🌡️ Testing a room temperature of ${fmtTemp(state.roomTemp)}.`, `🌡️ 室温を${state.roomTemp}°Cにしてテスト中です。`),
        more: ` <button type="button" class="btn btn-sm btn-teal" data-diag-room="back">↩ ${L(`원래 ${rt.was}°C로`, `Back to ${fmtTemp(rt.was)}`, `元の${rt.was}°Cへ`)}</button>` });
    }
    // summer: without a chiller the water follows the room; Korean rooms reach ~29°C without air conditioning
    if (!getHeater().cooling && getCooler().id === 'none' && roomTempC() < 27) {
      const cold = Object.entries(state.stockCounts).filter(([, n]) => n > 0).map(([sid]) => SPECIES.find(x => x.id === sid)).filter(sp => sp && sp.temp[1] <= 23 && sp.cat !== 'turtle');   // true cold-water animals (stream minnows, torrent catfish, axolotl)
      if (cold.length && temp <= Math.min(...cold.map(sp => sp.temp[1]))) {   // already too warm: the per-species line says so
        const top = Math.min(...cold.map(sp => sp.temp[1])), names = cold.sort((a, b) => a.temp[1] - b.temp[1]).slice(0, 3).map(sp => loc(sp.name).split(' (')[0].split('（')[0]).join('·');
        diagnostics.push({
          level: 'info',
          text: L(`☀️ 여름 대비: 에어컨 없는 방은 한여름에 29°C 안팎까지 올라 수온도 따라가요. ${names}(최고 ${top}°C)에게는 위험하니 ❄️ 냉각팬·칠러를 준비하거나 시원한 곳에 두세요.`, `☀️ Summer check: a room without air conditioning can reach about ${fmtTemp(29)} in midsummer, and the water follows. That is dangerous for ${names} (max ${fmtTemp(top)}): plan a ❄️ fan or chiller, or a cooler spot.`, `☀️ 夏の備え：エアコンのない部屋は真夏に29°C前後になり、水温もそれに近づきます。${names}（最高${top}°C）には危険なので、❄️ 冷却ファン・クーラーを用意するか涼しい場所に置いてください。`),
          more: ` <button type="button" class="btn btn-sm" data-diag-room="29">☀️ ${L('여름 29°C 시험', 'Test 29°C Summer', '夏29°Cテスト')}</button> <button type="button" class="btn btn-sm" data-diag-room="18">❄️ ${L('겨울 18°C', '18°C Winter', '冬18°C')}</button>`
        });
      }
    }

    if (hasAxolotl && sub.id === 'gravel') {
      diagnostics.push({
        level: 'bad',
        text: state.lang === 'en'
          ? 'Axolotl hazard: Coarse gravel can cause impaction. Use bare bottom or fine sand.'
          : (state.lang === 'ja'
            ? 'ウーパールーパー注意：大粒砂利の誤飲による腸閉塞に注意。ベアタンクや細砂を推奨。'
            : '우파루파 위험: 굵은 자갈을 삼켜 장폐색을 유발할 수 있습니다. 맨바닥이나 고운 모래를 권장합니다.')
      });
    } else if (hasAxolotl && (sub.softSoil || sub.id === 'coral_sand')) {
      diagnostics.push({
        level: 'warn',
        text: L('우파루파 바닥재 주의: 소일 알갱이나 거친 산호사를 삼키거나 피부가 쓸릴 수 있어요. 맨바닥이나 고운 강모래/슈가샌드가 안전합니다.',
          'Axolotl substrate note: Soil pellets or sharp coral sand can be swallowed or irritate skin. Bare bottom or fine sand is safest.',
          'ウーパールーパー底床注意：ソイル粒やサンゴ砂の誤飲・皮膚擦れに注意。ベアタンクか細かい砂が安全です。')
      });
    }
    {
      const SHARP_STONES = new Set(['st_seiryu', 'st_lava', 'st_ohko', 'st_mountain']);
      const hasSharpStone = state.hardscapeItems.some(it => SHARP_STONES.has(it.id));
      const softSkinned = Object.entries(state.stockCounts).filter(([sid, n]) => n > 0 && (SPECIES.find(s => s.id === sid)?.cat === 'axolotl' || sid === 'tr_motoro_ray' || sid === 'tt_softshell')).map(([sid]) => loc(SPECIES.find(s => s.id === sid)?.name).split(' (')[0].split('（')[0]);
      if (hasSharpStone && softSkinned.length) {
        diagnostics.push({
          level: 'warn',
          text: L(`🪨 날카로운 수석 주의: ${softSkinned.slice(0, 2).join('·')}은(는) 피부가 연약해 청룡석·화산석·황호석 모서리에 긁힐 수 있어요. 둥근 강돌·호박돌이나 매끈한 유목이 안전합니다.`,
            `🪨 Sharp rock hazard: ${softSkinned.slice(0, 2).join(', ')} have delicate skin that can tear on Seiryu/lava/Ohko stone edges. Use smooth river stones or driftwood instead.`,
            `🪨 尖った石に注意：${softSkinned.slice(0, 2).join('・')}は皮膚がデリケートなため、青龍石・溶岩石・黄虎石の角で傷つく恐れがあります。丸い川石や流木が安全です。`)
        });
      }
    }

    if (hasBottomDweller && (sub.id === 'gravel' || sub.id === 'coral_sand')) {
      diagnostics.push({
        level: 'warn',
        text: state.lang === 'en'
          ? 'Bottom dweller tip: Coarse gravel or sharp coral sand can wear down Corydoras & loach barbels. Fine sand or soil is gentler.'
          : (state.lang === 'ja'
            ? '底層魚注意：大粒砂利やサンゴ砂はコリドラスやドジョウのヒゲを傷めることがあります。細砂やソイルが適しています。'
            : '저층어 수염 보호: 굵은 자갈·산호사는 코리도라스·미꾸리 수염을 마모시킬 수 있어요. 고운 강모래나 소일을 권장합니다.')
      });
    }

    // Real-world aquarist check: plant-eaters / uprooters vs soft plants
    {
      const eaters = Object.entries(state.stockCounts).filter(([sid, n]) => n > 0 && eatsSoftPlants(SPECIES.find(s => s.id === sid))).map(([sid]) => loc(SPECIES.find(s => s.id === sid)?.name).split(' (')[0].split('（')[0]);
      if (eaters.length && state.plantItems.some(it => isSoftPlant(it.id))) {
        diagnostics.push({
          level: 'warn',
          text: L(`🌿 수초 훼손 주의: ${eaters.slice(0, 2).join('·')}은(는) 연한 수초를 뜯어먹거나 뿌리를 파헤칠 수 있어요. 아누비아스·자바펀·볼비티스 같은 질긴 활착 수초를 추천합니다.`,
            `🌿 Plant damage alert: ${eaters.slice(0, 2).join(', ')} often nip or uproot soft stem/carpet plants. Stick to tough rhizome epiphytes like Anubias or Java Fern.`,
            `🌿 水草食害注意：${eaters.slice(0, 2).join('・')}は柔らかい水草を食べたり掘り返すことがあります。アヌビアスやミクロソリウムなど丈夫な活着水草がおすすめです。`)
        });
      }
    }

    // Real-world aquarist check: shrimplet survival when dwarf shrimp share a tank with fish
    {
      const DWARF_SHRIMP = new Set(['sh_cherry', 'sh_yellow', 'sh_blue_velvet', 'sh_bloody_mary', 'sh_crs', 'sh_blue_bolt', 'sh_orange_sunkist', 'sh_kr_shrimp']);
      const LARGE_SHRIMP = new Set(['sh_amano', 'sh_pinocchio', 'sh_kr_palaemon']);
      const predListNow = Object.entries(state.stockCounts).filter(([, n]) => n > 0).map(([sid]) => SPECIES.find(s => s.id === sid)).filter(sp => sp && isPredatorSp(sp));
      const shrimpNotEatenByPred = (sid) => {
        const sh = SPECIES.find(s => s.id === sid);
        return sh && !predListNow.some(p => p.sizeCm >= sh.sizeCm * 2.5);
      };
      const hasDwarfShrimp = Object.entries(state.stockCounts).some(([sid, n]) => n > 0 && DWARF_SHRIMP.has(sid) && shrimpNotEatenByPred(sid));
      const hasLargeShrimp = Object.entries(state.stockCounts).some(([sid, n]) => n > 0 && LARGE_SHRIMP.has(sid) && shrimpNotEatenByPred(sid));
      const GENTLE_WITH_FRY = new Set(['tr_otocinclus', 'tr_pygmy_cory', 'tr_cory_hastatus', 'tr_cory_habrosus']);
      const shrimpletHunters = Object.entries(state.stockCounts).filter(([sid, n]) => {
        if (n <= 0) return false;
        const sp = SPECIES.find(s => s.id === sid);
        return sp && sp.cat !== 'shrimp' && sp.diet !== 'herbivore' && sp.shape !== 'pleco' && !GENTLE_WITH_FRY.has(sid) && sp.sizeCm >= 3.0;
      });
      const adultShrimpHunters = shrimpletHunters.map(([sid]) => SPECIES.find(s => s.id === sid)).filter(sp => sp && (sp.sizeCm >= 10 || sp.id === 'tr_dwarf_chain_loach' || sp.shape === 'betta' || sp.shape === 'cichlid' || sp.id === 'tr_redtail_shark' || (sp.shape === 'gourami' && sp.sizeCm >= 6)));
      const largeShrimpHunters = adultShrimpHunters.filter(huntsLargeShrimp);
      const hasPufferActive = Object.entries(state.stockCounts).some(([sid, n]) => n > 0 && SPECIES.find(s => s.id === sid)?.shape === 'puffer');
      const activeHunters = hasDwarfShrimp ? adultShrimpHunters : (hasLargeShrimp ? largeShrimpHunters : []);
      if ((hasDwarfShrimp || hasLargeShrimp) && activeHunters.length && !hasPufferActive) {
        const hNames = activeHunters.slice(0, 2).map(s => loc(s.name).split(' (')[0].split('（')[0]).join('·');
        diagnostics.push({
          level: 'warn',
          text: hasDwarfShrimp
            ? L(`🦐 새우 포식 주의: ${hNames}은(는) 성체·치비(새끼 새우) 생이·체리새우를 잡아먹을 수 있어요. 새우를 지키려면 단독 사육하거나 은신처를 빽빽히 두세요.`,
              `🦐 Shrimp predation risk: ${hNames} can hunt both adult and baby dwarf shrimp. Keep shrimp in a separate tank or provide dense cover.`,
              `🦐 エビ捕食注意：${hNames}は成体・稚エビとも捕食する恐れがあります。単独飼育か密な隠れ家を用意してください。`)
            : L(`🦐 새우 포식 주의: ${hNames}은(는) 새우를 공격하거나 잡아먹을 수 있어요. 새우를 지키려면 단독 사육하거나 은신처를 빽빽히 두세요.`,
              `🦐 Shrimp predation risk: ${hNames} can attack or eat shrimp. Keep shrimp in a separate tank or provide dense cover.`,
              `🦐 エビ捕食注意：${hNames}はエビを襲ったり捕食する恐れがあります。単独飼育か密な隠れ家を用意してください。`)
        });
      } else if (hasDwarfShrimp && shrimpletHunters.length && !hasPufferActive) {
        const hasMossCover = state.plantItems.some(it => ['pl_moss', 'pl_christmas_moss', 'pl_weeping_moss', 'pl_fissidens', 'pl_flame_moss', 'pl_pellia', 'pl_subwassertang', 'pl_riccia', 'pl_pearlweed'].includes(it.id))
          || state.hardscapeItems.some(it => it.id === 'dc_shrimp_tube' || it.id === 'dw_cholla');
        diagnostics.push({
          level: hasMossCover ? 'info' : 'warn',
          text: hasMossCover
            ? L('🦐 치비(새끼 새우) 생존 팁: 어른 새우는 소형어와 합사되지만 갓 부화한 치비는 먹힐 수 있어요. 모스·은신처가 있어 일부 생존에 도움이 됩니다.',
              '🦐 Shrimplet tip: Adult dwarf shrimp do fine with nano fish, though tiny shrimplets can still be snacked on. Your moss/shelter gives them fighting cover.',
              '🦐 稚エビの生存ヒント：大人のエビは小型魚と混泳できますが、稚エビは捕食されやすいです。モスやシェルターがあるため一部は隠れて育ちます。')
            : L('🦐 치비(새끼 새우) 포식 주의: 성체 새우는 소형어와 합사 가능하지만 치비는 먹혀 번식이 어려워요. 모스(자바/위핑모스)나 새우 토관 은신처를 넣어 주세요.',
              '🦐 Shrimplet survival warning: Adult shrimp coexist with small fish, but baby shrimplets are easily eaten. Add dense moss or a shrimp tube shelter if you want them to breed.',
              '🦐 稚エビ捕食注意：成体エビは小型魚と混泳可能ですが、稚エビは食べられ繁殖しにくいです。ウィローモスやエビ用土管を入れて隠れ家を作りましょう。')
        });
      }
    }

    // Real-world aquarist check: GH/KH mineral hardeners (Seiryu stone, Coral sand) vs soft-water species/plants
    {
      const softNames = Object.entries(state.stockCounts).filter(([sid, n]) => n > 0 && SOFT_SPECIES.has(sid)).map(([sid]) => loc(SPECIES.find(s => s.id === sid)?.name).split(' (')[0].split('（')[0]);
      if ((hardMineralIds.length > 0 || sub.id === 'coral_sand') && (softNames.length > 0 || gh >= 8.5)) {
        const cause = sub.id === 'coral_sand'
          ? L('산호사', 'coral sand', 'サンゴ砂')
          : L('청룡석·설산석 등 석회질 수석', 'calcareous stone (e.g. Seiryu / White stone)', '青龍石・雪山石などの石灰質石');
        if (softNames.length > 0) {
          const hardWarn = gh >= HARD_GH || ph > 7.0 || sub.id === 'coral_sand';
          diagnostics.push({
            level: hardWarn ? 'warn' : 'info',
            text: hardWarn
              ? L(`🧪 경도(GH/KH) 상승 원인: ${cause}이(가) 미네랄을 녹여 경도(GH ${gh} / KH ${kh})와 pH를 올려요. 연수·약산성을 좋아하는 ${softNames.slice(0, 2).join('·')}에는 황호석·화산석·유목이 더 유리합니다.`,
                `🧪 Hardness (GH/KH) note: ${cause} leaches minerals (GH ${gh} / KH ${kh}), raising pH. Soft-water species like ${softNames.slice(0, 2).join(', ')} prefer inert Ohko/lava rock or driftwood.`,
                `🧪 硬度(GH/KH)上昇の原因：${cause}がミネラルを溶出し硬度（GH ${gh} / KH ${kh}）とpHを上げます。軟水好みの${softNames.slice(0, 2).join('・')}には黄虎石・溶岩石・流木が向いています。`)
              : L(`🧪 경도 참고: ${cause}이(가) 미네랄을 조금 녹이지만 현재 소일·CO₂가 완충해 연수(GH ${gh} / pH ${ph})를 유지 중이에요. 장기 환수 시 경도 변화를 가끔 확인하세요.`,
                `🧪 Hardness tip: ${cause} slowly leaches minerals, though your soil/CO₂ currently buffers soft water (GH ${gh} / pH ${ph}). Monitor GH over time.`,
                `🧪 硬度メモ：${cause}から少しずつミネラルが出ますが、現在はソイル・CO₂の緩衝で軟水（GH ${gh} / pH ${ph}）を維持しています。`)
          });
        }
      }
    }

    if (hasCrs && !sub.softSoil) {
      diagnostics.push({
        level: 'warn',
        text: state.lang === 'en'
          ? 'Crystal/Blue Bolt shrimp thrive best in soft acidic soil (Akadama, Aqua Soil, Adsorptive Soil).'
          : (state.lang === 'ja'
            ? 'ビーシュリンプ系は弱酸性軟水のソイル（赤玉・栄養系・吸着系）に適しています。'
            : 'CRS·블루볼트 비쉬림프는 약산성 연수 소일(적옥토·영양소일·흡착소일)에 적합합니다.')
      });
    }

    if (plantCount === 0 && state.liquidFert) {
      diagnostics.push({
        level: 'warn',
        text: L('🧪 수초 없이 액비를 투여 중입니다 — 수초가 없으면 양분이 고스란히 이끼 먹이가 되니 액비를 꺼 주세요.', '🧪 Liquid fertilizer is ON with no plants — excess nutrients will only feed algae. Turn fertilizer off.', '🧪 水草なしで液肥がオンです — 余分な栄養がコケの原因になるためオフにしてください。')
      });
    }
    if (plantCount > 0) {
      const needCo2Plants = [...new Set(state.plantItems.map(it => PLANTS.find(p => p.id === it.id)).filter(p => p && p.co2Need?.ko === '필수').map(p => loc(p.name).split(' (')[0].split('（')[0]))];
      if (needCo2Plants.length && state.co2Mode === 'none') {
        diagnostics.push({
          level: 'warn',
          text: L(`🫧 CO₂ 필수 수초(${needCo2Plants.slice(0, 2).join('·')})가 있는데 CO₂가 꺼져 있어요 → 고압 이탄을 켜지 않으면 잎이 녹고 이끼가 낄 수 있습니다.`,
            `🫧 CO₂-requiring plants (${needCo2Plants.slice(0, 2).join(', ')}) have CO₂ OFF — without pressurized CO₂ they can melt and invite algae.`,
            `🫧 CO₂必須の水草（${needCo2Plants.slice(0, 2).join('・')}）がありますがCO₂がオフです — 添加しないと枯れやコケの原因になります。`)
        });
      }
      const needHighLightPlants = [...new Set(state.plantItems.map(it => PLANTS.find(p => p.id === it.id)).filter(p => p && p.lightNeed?.ko === '고광').map(p => loc(p.name).split(' (')[0].split('（')[0]))];
      const curLightLv = SJ.lightLevelFor ? SJ.lightLevelFor(light, state.lightBrightness) : (light.id === 'off' ? 0 : 2);
      if (needHighLightPlants.length && light.id !== 'off' && curLightLv < 3) {
        const maxed = (state.lightBrightness ?? 80) >= 100 && !LIGHTS.some(l => l.watts > light.watts);   // already the strongest lamp at full power
        diagnostics.push({
          level: 'warn',
          text: L(`💡 고광량 수초(${needHighLightPlants.slice(0, 2).join('·')}) 대비 조명이 약해요(현재 ${['꺼짐', '저광', '중광', '고광'][curLightLv]}) → ${maxed ? '조명을 하나 더 달거나 저·중광 수초로 바꾸세요.' : '조명 밝기를 높이거나 수초용 고광량 조명으로 업그레이드하세요.'}`,
            `💡 High-light plants (${needHighLightPlants.slice(0, 2).join(', ')}) need stronger light (currently ${['Off', 'Low', 'Medium', 'High'][curLightLv]}) — ${maxed ? 'add a second lamp or choose low–medium light plants.' : 'raise brightness or upgrade to a high-output planted light.'}`,
            `💡 強光が必要な水草（${needHighLightPlants.slice(0, 2).join('・')}）に対し光量が不足しています（現在${['オフ', '弱光', '中光', '強光'][curLightLv]}）。${maxed ? '2台目のライトを足すか、弱〜中光の水草に変えてください。' : '明るさを上げるか強光ライトへ変更してください。'}`)
        });
      }
    }

    if ((pump.ratedL || hasSpongeFilter) && state.co2Mode !== 'none') {
      diagnostics.push({
        level: pump.ratedL ? 'warn' : 'info',
        text: pump.ratedL
          ? L('기포기가 CO₂를 날려 이탄 효율이 떨어집니다. 소등 시간에만 기포기를 켜세요.', 'The air pump strips CO₂ — run it only while the lights are off.', 'エアポンプがCO₂を飛ばしています。消灯中のみ稼働させてください。')
          : L('스펀지 여과기의 기포가 CO₂ 일부를 날릴 수 있습니다. 고광량 수초항은 외부·걸이식 여과기가 유리해요.', 'Sponge filter bubbles off-gas some CO₂ — canister or HOB filters hold CO₂ better in planted tanks.', 'スポンジフィルターの気泡でCO₂が一部逃げます。水草水槽は外部・外掛け式が有利です。')
      });
    }

    // who could clean it depends on the water and the animals worked out below: this line is written once they are known
    let algaeLine = null;
    if (state.algaeLevel >= 50) diagnostics.push(algaeLine = { level: 'warn', text: '' });

    if ((state.detritus || 0) >= 45) {
      diagnostics.push({
        level: state.detritus >= 75 ? 'bad' : 'warn',
        text: L(`바닥에 배설물·찌꺼기가 쌓였습니다(${Math.round(state.detritus)}%). 썩으면서 암모니아가 나옵니다 — 환수 때 사이펀으로 바닥을 청소하세요.`,
          `Fish waste is piling up on the substrate (${Math.round(state.detritus)}%). It rots into ammonia — siphon the gravel during a water change.`,
          `底床にフンや汚れが溜まっています（${Math.round(state.detritus)}%）。腐敗してアンモニアになるので、換水時に底砂を掃除してください。`)
      });
    }

    if (stockingPct > 100 && stockingPct <= 110) {   // the chip says overcrowded from 100% on: opening the report from it must find the reason
      diagnostics.push({ level: 'warn', text: L(`🐟 수용률이 ${stockingPct}%로 한도를 조금 넘었어요(과밀). 더 넣지 말고, 마릿수를 조금 줄이거나 여과 용량을 늘려 주세요.`, `🐟 Stocking is ${stockingPct}%, a little over the limit (overcrowded). Add no more; keep a few less or add filtration.`, `🐟 収容率が${stockingPct}%で、上限を少し超えています（過密）。これ以上増やさず、少し減らすかろ過を強化してください。`) });
    }
    if (stockingPct > 110) {
      diagnostics.push({
        level: 'bad',
        text: state.lang === 'en'
          ? `Overstocked (${stockingPct}%). Reduce livestock count or upgrade filtration.`
          : (state.lang === 'ja'
            ? `過密注意（${stockingPct}%）。生体数を減らすか、ろ過力を強化してください。`
            : `과밀 사육 경고(${stockingPct}%). 생물 수를 줄이거나 여과 용량을 늘려주세요.`)
      });
    }

    // sickness
    {
      const S = state.fishSick || {}, keys = Object.keys(S);
      if (keys.length) {
        const byT = {}; keys.forEach(k => { const x = S[k]; (byT[x.t] = byT[x.t] || []).push(x.sev); });
        const treated = (state.treatUntil || 0) >= state.simDay;
        const hasColdFish = Object.entries(state.stockCounts || {}).some(([sid, n]) => n > 0 && (SPECIES.find(s => s.id === sid)?.temp?.[1] ?? 30) < 28);
        Object.entries(byT).forEach(([tp, arr]) => {
          const worst = Math.max(...arr);
          const how = { ich: hasColdFish
            ? L('28~30°C를 견디지 못하는 종이 있으니 수온은 그 종의 안전 상한 수온 이하로 유지하며 기포를 늘리고 백점병 약을 규정량 사용하세요(새우·달팽이는 따로 옮기기)', 'some fish here cannot take 28–30°C — keep within their safe upper limit, boost aeration, and use a white-spot remedy (move shrimp/snails out first)', '28–30°Cに耐えられない種がいます。安全な上限水温以下でエアレーションを強め、白点病薬を規定量使用してください（エビ・貝は別容器へ）')
            : L('수온을 하루 1°C씩 28–30°C까지 올리고 백점병 약을 규정량 넣으세요(새우·달팽이는 약에 약하니 따로 옮기기)', 'raise the heat 1°C a day to 28–30°C and dose a white-spot remedy (move shrimp and snails out first)', '水温を1日1°Cずつ28–30°Cに上げ、白点病の薬を規定量（エビ・貝は別の容器へ）'),
            fin: L('환수로 수질을 먼저 잡고, 낫지 않으면 항균제로 약욕하세요', 'fix the water with water changes first; if it doesn\'t heal, use an antibacterial bath', '換水で水質を整え、治らなければ抗菌剤で薬浴'),
            fungus: L('아픈 개체를 격리해 수생균 약으로 약욕하고 바닥을 청소하세요', 'move the sick fish to a hospital tank, treat for fungus, and clean the substrate', '病魚を隔離して水カビ用の薬で薬浴し、底床を掃除') }[tp];
          diagnostics.push({ level: worst >= 0.6 && !treated ? 'bad' : 'warn', text: L(`🤒 ${SJ.sickName(tp)} ${arr.length}마리${treated ? ' · 치료 중' : ''}. ${how}. 💊 치료 버튼으로 진행할 수 있어요.`, `🤒 ${SJ.sickName(tp)}: ${arr.length}${treated ? ' · being treated' : ''}. ${how}. Use 💊 Treat to do it.`, `🤒 ${SJ.sickName(tp)} ${arr.length}匹${treated ? ' · 治療中' : ''}。${how}。💊 治療ボタンで行えます。`),
            more: ` <a href="${state.lang === 'ko' ? '' : state.lang + '/'}article-disease.html" target="_blank" rel="noopener">${L('질병·약 가이드 보기 →', 'Disease & remedy guide →', '病気と薬のガイド →')}</a>` });
        });
        if (state.realMode && Math.max(...keys.map(k => S[k].sev)) >= 0.7) diagnostics.push({ level: 'bad', text: L('☠️ 현실 모드: 병이 깊은 개체가 있어요. 치료하지 않으면 며칠 안에 죽을 수 있어요.', '☠️ Real mode: some fish are seriously ill and may die within days without treatment.', '☠️ リアルモード：重い病気の個体がいます。治療しないと数日で死ぬことがあります。') });
      } else if (Object.entries(state.stockCounts || {}).some(([sid, n]) => n > 0 && SJ.canSicken?.(SPECIES.find(s => s.id === sid)))) {
        const ts = SJ.tankStress({ dissolvedO2, stockingPct });
        if (ts.s >= 0.35) diagnostics.push({ level: 'warn', text: L(`😰 물고기 스트레스가 높아 병에 걸리기 쉬워요(${ts.why.join('·')}). 원인을 먼저 해결하세요.`, `😰 Fish are stressed and likely to fall sick (${ts.why.join(', ')}). Fix the cause first.`, `😰 魚のストレスが高く病気になりやすい状態です（${ts.why.join('・')}）。原因を先に解決してください。`) });
      }
    }
    if (diagnostics.length === 0) {
      diagnostics.push({
        level: 'ok',
        text: state.lang === 'en'
          ? 'Balanced ecosystem! Temperature, pH, dissolved oxygen, flow, and tankmates are in good shape.'
          : (state.lang === 'ja'
            ? '生態バランス良好！水温・pH・溶存酸素・水流・混泳条件が安定しています。'
            : '완벽한 생태 밸런스! 수온, pH, 용존산소, 여과 순환 및 생물 합사 조건이 안정적입니다.')
      });
    }
    // breeding: which pairs can breed now, and what is stopping the others
    if (state.breeding !== false) Object.entries(state.stockCounts).forEach(([sid, cnt]) => {
      if (!(cnt > 0)) return;
      const sp = SPECIES.find(x => x.id === sid); if (!sp) return;
      const rule = SJ.breedRule(sp); const nm = loc(sp.name).split(' (')[0].split('（')[0];
      if (rule.mode === 'none') { if (cnt >= 2 && !rule.quiet) diagnostics.push({ level: 'info', text: `🐣 ${nm}: ${rule.why}` }); return; }
      const bl = SJ.breedBlockers(sp, rule, { temp, turnover, stockingPct, stockingPctAdult, netL });
      const mode = loc({ ko: SJ.BREED_MODE_NAME[rule.mode][0], en: SJ.BREED_MODE_NAME[rule.mode][1], ja: SJ.BREED_MODE_NAME[rule.mode][2] });
      diagnostics.push({ level: 'info', text: bl.length
        ? `🐣 ${nm} (${mode}): ${bl.join(' · ')}`
        : L(`🐣 ${nm} (${mode}): 번식할 수 있어요 · 약 ${rule.period}일마다, 새끼는 숨을 곳(부상초·모스·잎이 촘촘한 수초)이 많고 다른 물고기가 적을수록 많이 살아남아요`,
            `🐣 ${nm} (${mode}): can breed · about every ${rule.period} days; more young survive with cover (floating plants, moss, fine-leaved plants) and fewer tankmates`,
            `🐣 ${nm}（${mode}）：繁殖できます · 約${rule.period}日ごと。隠れ家（浮草・モス・細かい葉の水草）が多く、他の魚が少ないほど稚魚が生き残ります`) });
    });

    state.computed = {
      grossL: Number(grossL.toFixed(1)),
      netL: Number(netL.toFixed(1)),
      temp: Number(temp.toFixed(1)),
      ph,
      gh,
      kh,
      totalFlowLph,
      turnover: Number(turnover.toFixed(1)),
      bioCapacity,
      dissolvedO2,
      totalWatts,
      monthlyCostWon,
      heat,
      monthlyKwh: Number(monthlyKwh.toFixed(1)),
      totalAnimals,
      totalBioLoad: Number(totalBioLoad.toFixed(2)),
      stockLoad: Number(stockNow.toFixed(2)),
      stockAdult: Number(stockAdult.toFixed(2)),
      stockingPct,
      stockingPctAdult,
      waveLph,
      circTurnover: Number(circTurnover.toFixed(1)),
      flowPat,
      effTurnover: Number((circTurnover * flowPat.eff).toFixed(1)),
      ratedFlowLph,
      rinseForStream, needsRinse,
      clogF,
      effectiveCapacity: Number(effectiveCapacity.toFixed(2)),
      simCapacity: Number(simCapacity.toFixed(2)),
      simLoadPct: Math.round((totalBioLoad / simCapacity) * 100),
      isLightActuallyOn,
      isBaskLampOn,
      diagnostics
    };
    if (algaeLine) {
      const pct = Math.round(state.algaeLevel), crew = algaeCrew();
      algaeLine.text = turtleStock().length > 0
        ? L(`유리벽 이끼가 ${pct}% 번식했습니다. 거북이항은 청소생물이 잡혀 먹히므로 이끼 청소(스크래퍼)·조명 시간 단축·부분 환수로 관리하세요.`,
          `Glass algae reached ${pct}%. Skip small cleanup crew in a turtle tank — use Clean Algae, shorter lighting, and water changes.`,
          `ガラス面のコケが ${pct}% に達しました。カメ水槽では掃除生体が食べられるため、コケ掃除・点灯時間短縮・換水で管理してください。`)
        : crew.length
          ? L(`유리벽 이끼가 ${pct}% 번식했습니다. 이끼 청소로 닦거나, 이 어항에 맞는 ${crew.join('·')}를 활용하세요.`,
            `Glass algae reached ${pct}%. Use Clean Algae, or add ${crew.join(' / ')}, which suit this tank.`,
            `ガラス面のコケが ${pct}% に達しました。コケ掃除をするか、この水槽に合う${crew.join('・')}をご活用ください。`)
          : L(`유리벽 이끼가 ${pct}% 번식했습니다. 수질·합사·수용률을 따져 보면 이끼 먹는 생물을 더 넣기 어려운 어항이니 이끼 청소·조명 시간 단축·부분 환수로 관리하세요.`,
            `Glass algae reached ${pct}%. With this water, these tankmates and this stocking, more algae eaters do not fit — use Clean Algae, shorter lighting and partial water changes.`,
            `ガラス面のコケが ${pct}% に達しました。水質・混泳・収容率からみてコケ取り生体を足しにくい水槽なので、コケ掃除・点灯時間短縮・換水で管理してください。`);
    }
  }
  // the usual algae eaters, less those this tank does not suit (too warm or cold, eaten, bullied …), by the same check as when adding one
  function algaeCrew() {
    if (isCycling()) return [];   // nothing new goes in before the filter is ready
    return [['tr_otocinclus', L('오토싱', 'Otocinclus', 'オトシンクルス')], ['sh_amano', L('야마토새우', 'Amano shrimp', 'ヤマトヌマエビ')], ['sh_nerite', L('네라이트 달팽이', 'Nerite snails', 'ネリタ貝')]]
      .filter(([id]) => { const sp = SPECIES.find(s => s.id === id); return sp && !checkSpeciesCompat(sp).reasons.some(r => r.level === 'bad' || r.level === 'warn'); }).map(x => x[1]);
  }

  // =========================================================================
  // 6-B. COMPATIBILITY & EQUIPMENT ADVISOR · HOME/SHOP VIEW HELPERS
  // =========================================================================
  const COMPAT_LABEL = {
    ok: () => L('✅ 적합', '✅ Good', '✅ 適合'),
    warn: () => L('⚠️ 주의', '⚠️ Caution', '⚠️ 注意'),
    bad: () => L('⛔ 위험', '⛔ Risky', '⛔ 危険')
  };

  const isPredatorSp = (s) => (s.diet === 'carnivore' && s.sizeCm >= 10) || s.shape === 'angel' || s.cat === 'axolotl' || s.cat === 'turtle';
  // habits the guide warns about, used by the check before adding and by the diagnosis of the tank alike
  const FIN_NIPPERS = new Set(['tr_tiger_barb', 'tr_serpae', 'tr_black_skirt', 'tr_rosy_barb', 'kr_false_dace']);
  const isFinNipperSp = (s) => FIN_NIPPERS.has(s.id) || s.shape === 'puffer';
  const LONE_PUFFERS = new Set(['tr_redeye_puffer', 'tr_pea_puffer']);   // nip any fish, so they get a tank of their own (the South American puffer is the calm one)
  const clawHunts = (a, b) => (a.id === 'sh_kr_river_prawn' && isFishSp(b) && !isBottomDwellerSp(b) && b.sizeCm < 8) || (a.id === 'sh_kr_palaemon' && b.shape === 'shrimp' && b.sizeCm < 4);   // bottom fish and shrimp near a river prawn are covered by the crayfish line
  const palaemonRisk = (a, b) => a.id === 'sh_kr_palaemon' && isFishSp(b) && b.sizeCm < 5;
  const PLANT_EATERS = new Set(['tr_goldfish', 'tr_ryukin', 'tr_ranchu', 'kr_crucian', 'tr_oscar', 'tr_flowerhorn', 'tr_demasoni', 'tr_red_zebra', 'tr_electric_yellow', 'tr_acei', 'sh_apple_snail', 'sh_blue_cray', 'sh_cpo', 'sh_kr_river_prawn']);
  const SOFT_SPECIES = new Set(['sh_crs', 'sh_blue_bolt', 'tr_apisto_cacatuoides', 'tr_apisto_agassizii', 'tr_ramirezi', 'tr_ram_electric_blue', 'tr_discus', 'tr_discus_blue', 'tr_altum_angel', 'tr_cardinal', 'tr_green_neon', 'tr_rummynose', 'tr_chili_rasbora', 'tr_kuhli', 'tr_chocolate_gourami', 'tr_betta_albimarginata', 'wn_us_okefenokee_pygmy']);
  const minWidthOf = (sp) => Math.round(sp.sizeCm * (isTurtleSp(sp) ? 4 : 3.5));
  const widthFit = (sp, w) => { const rec = FISH_MIN_W[sp.id], min = minWidthOf(sp); return rec ? (w < rec * 0.45 ? 'bad' : (w < rec * 0.65 ? 'warn' : '')) : (w < min * 0.7 ? 'bad' : (w < min ? 'warn' : '')); };
  const HARD_GH = 6.5, GENTLE_TURNOVER = 9.5, FIERCE_TURNOVER = 30;
  const eatsSoftPlants = (s) => !!s && (PLANT_EATERS.has(s.id) || s.shape === 'crayfish');
  const isSoftPlant = (id) => !ATTACHED_PLANTS.has(id) && PLANTS.find(p => p.id === id)?.zone !== 'fl';
  // animals that take even grown Amano-size shrimp
  const huntsLargeShrimp = (s) => s.cat !== 'shrimp' && s.diet !== 'herbivore' && s.shape !== 'pleco' && s.shape !== 'puffer' && (s.sizeCm >= 10 || s.shape === 'betta' || s.id === 'tr_redtail_shark' || (s.shape === 'cichlid' && s.sizeCm >= 8));
  const isPreySp = (s) => s.sizeCm <= 4.5 && s.shape !== 'snail';
  const isFishSp = (s) => s.cat !== 'axolotl' && s.cat !== 'turtle' && !['shrimp', 'crayfish', 'snail'].includes(s.shape);
  const isBottomDwellerSp = (s) => s.id !== 'tr_glass_catfish' && ['cory', 'loach', 'eel', 'goby', 'sleeper', 'weatherloach', 'gudgeon', 'catfish', 'stingray'].includes(s.shape);
  const isSoftWaterShrimp = (s) => s.id === 'sh_crs' || s.id === 'sh_blue_bolt';

  function getOtherStock(excludeId) {
    return Object.entries(state.stockCounts)
      .filter(([id, n]) => n > 0 && id !== excludeId)
      .map(([id, n]) => ({ sp: SPECIES.find(s => s.id === id), n }))
      .filter(o => o.sp);
  }

  function joinNames(list) {
    const head = list.slice(0, 2).map(o => loc(o.sp.name)).join(', ');
    const rest = list.length - 2;
    return rest > 0 ? head + L(` 외 ${rest}종`, ` +${rest}`, ` ほか${rest}種`) : head;
  }

  // a room temperature tried out from the report ({ was, test }), as long as it is still the one in use
  function roomTest() {
    try { const r = JSON.parse(localStorage.getItem('aq_room_test') || 'null'); return r && Number.isFinite(r.was) && r.test === state.roomTemp && r.was !== r.test ? r : null; } catch (_) { return null; }
  }
  function checkSpeciesCompat(sp, opts = {}) {
    const forAdd = opts.forAdd !== false;
    const c = state.computed;
    const sub = getSubstrate();
    const dims = getTankDims();
    const others = getOtherStock(sp.id);
    const reasons = [];
    const add = (level, text, pair) => reasons.push(pair ? { level, text, pair } : { level, text });   // pair: how it concerns the others in the tank (eats / eaten / clash / self)
    if (forAdd && jpBanned(sp.id)) add('warn', JP_BAN_TXT);

    if (!state.selectedFilterIds.length) {
      add('warn', L('여과기를 먼저 골라 주세요', 'Choose a filter first', '先にろ過器を選んでください'));
    }

    const effTemp = ((state.stockCounts[sp.id] || 0) > 0 || !state.coolerId || state.coolerId === 'none')
      ? c.temp
      : heatCalc(getHeater(), getCooler(), c.netL, [sp]).temp;
    if (effTemp < sp.temp[0] || effTemp > sp.temp[1]) {
      const diff = effTemp < sp.temp[0] ? sp.temp[0] - effTemp : effTemp - sp.temp[1];
      add(diff > 3 ? 'bad' : 'warn', L(
        `현재 수온 ${effTemp}°C · 적정 ${sp.temp[0]}~${sp.temp[1]}°C`,
        `Water ${fmtTemp(effTemp)} · ideal ${sp.temp[0]}–${sp.temp[1]}°C (${Math.round(sp.temp[0] * 9 / 5 + 32)}–${Math.round(sp.temp[1] * 9 / 5 + 32)}°F)`,
        `現在水温 ${effTemp}°C · 適正 ${sp.temp[0]}〜${sp.temp[1]}°C`));
    }

    if (c.ph < sp.ph[0] || c.ph > sp.ph[1]) {
      const diff = c.ph < sp.ph[0] ? sp.ph[0] - c.ph : c.ph - sp.ph[1];
      add(diff > 0.8 ? 'bad' : 'warn', L(
        `현재 pH ${c.ph} · 적정 ${sp.ph[0]}~${sp.ph[1]}`,
        `pH ${c.ph} · ideal ${sp.ph[0]}–${sp.ph[1]}`,
        `現在 pH ${c.ph} · 適正 ${sp.ph[0]}〜${sp.ph[1]}`));
    }

    const tempClash = others.filter(o => Math.max(o.sp.temp[0], sp.temp[0]) > Math.min(o.sp.temp[1], sp.temp[1]));
    if (tempClash.length) {
      add('bad', L(
        `${joinNames(tempClash)}와(과) 적정 수온대가 겹치지 않음`,
        `No shared temperature range with ${joinNames(tempClash)}`,
        `${joinNames(tempClash)}と適正水温が重なりません`), 'clash');
    }

    if (isPredatorSp(sp)) {
      const preys = others.filter(o => o.sp.shape !== 'snail' && !isTurtleSp(o.sp) && sp.sizeCm >= o.sp.sizeCm * 2.5);
      if (preys.length) add('bad', L(`기존 ${joinNames(preys)}을(를) 잡아먹을 수 있음`, `May eat your ${joinNames(preys)}`, `既存の${joinNames(preys)}を捕食する恐れ`), 'eats');
    }
    if (sp.shape !== 'snail' && !isTurtleSp(sp)) {
      const preds = others.filter(o => isPredatorSp(o.sp) && o.sp.sizeCm >= sp.sizeCm * 2.5);
      if (preds.length) add('bad', L(`기존 ${joinNames(preds)}에게 잡아먹힐 수 있음`, `May be eaten by ${joinNames(preds)}`, `既存の${joinNames(preds)}に捕食される恐れ`), 'eaten');
    }
    if (sp.cat === 'axolotl' && others.some(o => isFishSp(o.sp))) {
      add('warn', L('물고기가 아가미를 쪼을 수 있어 단독 사육 권장', 'Fish may nip gills — keep axolotls alone', '魚がエラをかじる恐れ・単独飼育推奨'));
    }
    if (isFishSp(sp) && others.some(o => o.sp.cat === 'axolotl')) {
      add('warn', L('우파루파와는 합사를 권장하지 않음', 'Not recommended with axolotls', 'ウーパールーパーとの混泳は非推奨'));
    }
    if (isTurtleSp(sp)) {
      if (sp.banned) add('bad', L('생태계교란 생물: 새로 사거나 팔 수 없고, 허가(사육유예)받은 개체만 키울 수 있어요', 'Designated invasive species in Korea: no new purchase or sale, permitted individuals only', '韓国では生態系撹乱生物：新規購入・販売不可、許可個体のみ飼育可'));
      const lamp = getBaskLamp();
      if (sp.bask > 0 && !hasBaskSpot()) add(sp.bask >= 0.3 ? 'bad' : 'warn', L('일광욕 육지(바스킹 자리)가 필요해요 → 🌿 수초·구조물의 분류에서 🐢 거북 육지', 'Needs a basking spot → 🌿 Plants·Rocks, category 🐢 Turtle', 'バスキング用の陸地が必要 → 🌿 水草·素材の分類で🐢'));
      if (sp.bask > 0 && !lamp.heat) add(sp.bask >= 0.3 ? 'bad' : 'warn', L('일광욕 스팟 램프가 필요해요', 'Needs a basking heat lamp', 'バスキングライトが必要'));
      else if (sp.uvb && !lamp.uvb) add('warn', L('UVB 램프가 필요해요 (등껍질·뼈 건강)', 'Needs UVB (shell and bone health)', 'UVBライトが必要（甲羅・骨の健康）'));
      const prey = others.filter(o => !isTurtleSp(o.sp) && o.sp.shape !== 'snail' && !(sp.sizeCm >= o.sp.sizeCm * 2.5));   // smaller ones count as eaten above; a turtle bites the larger ones too
      if (prey.length) add('warn', L(`${joinNames(prey)}을(를) 사냥하거나 물 수 있음`, `May hunt or bite ${joinNames(prey)}`, `${joinNames(prey)}を狩る・噛む恐れ`));
      if (others.some(o => isTurtleSp(o.sp))) add('warn', L('다른 거북과 합사하면 다투거나 발·꼬리를 물 수 있어요 (단독 사육 권장)', 'Turtles kept together may fight or bite (keep singly)', 'カメ同士は争い噛み合う恐れ（単独飼育推奨）'));
      if (state.plantItems.length) add('info', L('수초를 뜯어 먹거나 뽑을 수 있어요 — 아누비아스·자바펀처럼 질긴 수초 추천', 'May eat or uproot plants — tough Anubias / Java fern recommended', '水草を食べたり抜いたりします — アヌビアス等の丈夫な種推奨'));
      const safeLvl = safeTurtleLevel([sp]);
      const rawLvl = rawTurtleLevel([sp]);
      if ((state.waterLevel ?? 1) > safeLvl + 1e-6) add('bad', L(`육지에서 수조 위 끝까지 ${Math.max(0, dockGapCm())}cm뿐이라 탈출 위험 → 수위 ${Math.round(safeLvl * 100)}% 이하`, `Only ${Math.max(0, dockGapCm())}cm from the dock to the rim — escape risk → water ${Math.round(safeLvl * 100)}% or lower`, `陸地から縁まで${Math.max(0, dockGapCm())}cmで脱走の危険 → 水位${Math.round(safeLvl * 100)}%以下`));
      else if (rawLvl < 0.4) add('bad', L(`수위 40%에서도 부상 육지 여유가 ${Math.max(0, dockGapCm())}cm뿐이라 탈출 위험 → 상단 육지(탑퍼)나 더 높은 수조 필요`, `Even at 40% water, rim clearance is only ${Math.max(0, dockGapCm())}cm — switch to an above-tank topper or taller tank`, `水位40%でも縁まで${Math.max(0, dockGapCm())}cmで脱走の危険 → 上部陸地トッパーか背の高い水槽が必要`));
      if (sp.brackish) {
        const fwMates = others.filter(o => !o.sp.brackish);
        if (fwMates.length || state.plantItems.length) {
          add('warn', L(`기수(약간 짠물)를 선호해 기존 담수 생물·수초와 수질이 맞지 않음`, `Prefers brackish water — conflicts with existing freshwater tankmates/plants`, `汽水を好むため既存の淡水生体・水草と水質が合いません`));
        } else {
          add('info', L('기수(약간 짠물)를 좋아해요 — 해수염으로 비중 1.005~1.012, 염분계로 확인', 'Prefers brackish water — marine salt to SG 1.005–1.012, check with a hydrometer', '汽水を好みます — 海水の素で比重1.005〜1.012'));
        }
      }
      if (sub.id === 'gravel') add('bad', L('굵은 자갈 삼킴 위험 → 고운 모래나 맨바닥', 'Gravel swallowing risk → fine sand or bare', '大粒砂利の誤飲リスク → 細砂か底床なし'));
    } else {
      const tt = sp.shape === 'snail' ? [] : others.filter(o => isTurtleSp(o.sp) && !(o.sp.sizeCm >= sp.sizeCm * 2.5));
      if (tt.length) add('warn', L(`함께 있는 ${joinNames(tt)}에게 사냥당하거나 물릴 수 있음`, `May be hunted or bitten by ${joinNames(tt)}`, `${joinNames(tt)}に狩られる・噛まれる恐れ`));
      const brk = !sp.brackish ? others.filter(o => o.sp.brackish) : [];
      if (brk.length) add('warn', L(`함께 있는 ${joinNames(brk)}은(는) 기수(약간 짠물)를 선호해 담수 어종과 수질이 맞지 않음`, `${joinNames(brk)} prefers brackish water, conflicting with freshwater fish`, `${joinNames(brk)}は汽水を好むため淡水魚と水質が合いません`));
    }
    if (sp.shape === 'crayfish' && others.some(o => o.sp.shape === 'shrimp' || isBottomDwellerSp(o.sp))) {
      add('warn', L('가재가 새우·저층어를 집게로 잡을 수 있음', 'Crayfish may catch shrimp & bottom fish', 'ザリガニがエビや底層魚を捕まえる恐れ'));
    }
    if ((sp.shape === 'shrimp' || isBottomDwellerSp(sp)) && others.some(o => o.sp.shape === 'crayfish')) {
      add('warn', L('기존 가재에게 집게로 잡히거나 다칠 수 있음', 'May be caught or pinched by crayfish', 'ザリガニに捕まる恐れ'));
    }
    const isLongFin = (s) => ['betta', 'angel', 'gourami', 'discus'].includes(s.shape) || (s.shape === 'goldfish' || (s.shape === 'guppy' && !['kr_medaka', 'wn_jp_medaka_youkihi', 'tr_endlers_guppy', 'wn_us_least_killifish'].includes(s.id)));
    if (isFinNipperSp(sp)) {
      const v = others.filter(o => isLongFin(o.sp));
      if (v.length) add('warn', L(`지느러미를 뜯는 습성 → ${joinNames(v)} 피해 우려`, `Fin-nipper → may harm ${joinNames(v)}`, `ヒレをかじる習性 → ${joinNames(v)}に被害の恐れ`));
    }
    if (isLongFin(sp)) {
      const n = others.filter(o => isFinNipperSp(o.sp));
      if (n.length) add('warn', L(`${joinNames(n)}이(가) 지느러미를 뜯을 수 있음`, `${joinNames(n)} may nip its fins`, `${joinNames(n)}にヒレをかじられる恐れ`));
    }
    {
      const v = LONE_PUFFERS.has(sp.id) ? others.filter(o => isFishSp(o.sp) && !isLongFin(o.sp) && !LONE_PUFFERS.has(o.sp.id)) : [];
      if (v.length) add('warn', L(`사나워서 ${joinNames(v)}을(를) 물어뜯을 수 있음 (단독 사육 권장)`, `Fierce — may nip ${joinNames(v)} (best kept alone)`, `気が荒く${joinNames(v)}をかじる恐れ（単独飼育推奨）`));
      const p = isFishSp(sp) && !isLongFin(sp) && !LONE_PUFFERS.has(sp.id) ? others.filter(o => LONE_PUFFERS.has(o.sp.id)) : [];
      if (p.length) add('warn', L(`단독 사육이 안전한 ${joinNames(p)}에게 지느러미와 몸을 물어뜯길 수 있음`, `${joinNames(p)} may nip its fins and body (that puffer is best kept alone)`, `単独飼育向きの${joinNames(p)}にヒレや体をかじられる恐れ`));
      if (sp.id === 'tr_redeye_puffer' && (state.stockCounts[sp.id] || 0) >= (forAdd ? 1 : 2)) add('warn', L('같은 종끼리도 물어뜯어 한 마리만 단독 사육 권장', 'They nip each other too — keep one alone', '同種同士でもかじり合うため1匹の単独飼育推奨'));
      if (sp.id === 'tr_blue_gourami' && SJ.sexCounts(sp.id).m >= (forAdd ? 1 : 2)) add('warn', L('다 자란 수컷끼리 쫓으며 싸움 · 수컷은 한 마리만 권장', 'Grown males chase and fight — keep only one male', '成魚のオス同士は追い回して争う · オスは1匹だけ推奨'));
      const prey = others.filter(o => clawHunts(sp, o.sp)), hunter = others.filter(o => clawHunts(o.sp, sp));
      if (prey.length) add('warn', L(`밤에 ${joinNames(prey)}을(를) 잡아먹을 수 있음`, `May eat ${joinNames(prey)} at night`, `夜に${joinNames(prey)}を捕食する恐れ`));
      if (hunter.length) add('warn', L(`밤에 ${joinNames(hunter)}에게 잡아먹힐 수 있음`, `${joinNames(hunter)} may eat it at night`, `夜に${joinNames(hunter)}に捕食される恐れ`));
      const weak = others.filter(o => palaemonRisk(sp, o.sp)), pal = others.filter(o => palaemonRisk(o.sp, sp));
      if (weak.length) add('info', L(`약하거나 어린 물고기를 공격할 수 있어 ${joinNames(weak)}을(를) 지켜봐 주세요`, `May attack weak or young fish — watch ${joinNames(weak)}`, `弱った魚や稚魚を襲うことがあり、${joinNames(weak)}に注意`), 'eats');
      if (pal.length) add('info', L(`약해지거나 어릴 때 ${joinNames(pal)}에게 공격받을 수 있음`, `${joinNames(pal)} may attack it when weak or young`, `弱った時や幼い時に${joinNames(pal)}に襲われることがあります`), 'eaten');
    }
    if (eatsSoftPlants(sp) && state.plantItems.some(it => isSoftPlant(it.id))) {
      add('warn', L('연한 수초를 뜯어먹거나 파헤칠 수 있음 (아누비아스·자바펀처럼 질긴 수초는 괜찮아요)', 'May nip or uproot soft plants (tough Anubias or Java fern are fine)', '柔らかい水草を食べたり掘り返す恐れ（アヌビアスなど丈夫な水草は大丈夫）'));
    }
    const SNAIL_EATERS_C = new Set(['tr_clown_loach', 'tr_yoyo', 'tr_zebra_loach', 'tr_dwarf_chain_loach']);
    if (SNAIL_EATERS_C.has(sp.id) && others.some(o => o.sp.shape === 'snail')) {
      add('warn', L('달팽이를 잡아먹는 습성이 있음', 'Hunts and eats snails', '貝を食べる習性があります'));
    }
    if (sp.shape === 'snail' && others.some(o => SNAIL_EATERS_C.has(o.sp.id))) {
      add('warn', L('보티아 로치류에게 잡아먹힐 수 있음', 'May be eaten by Botia loaches', 'ローチ類に食べられる恐れ'));
    }
    if (isTurtleSp(sp)) {
      const sn = others.filter(o => o.sp.shape === 'snail');
      if (sn.length) add('warn', L(`기존 ${joinNames(sn)}을(를) 먹을 수 있음`, `May eat your ${joinNames(sn)}`, `既存の${joinNames(sn)}を食べる恐れ`), 'eats');
    } else if (sp.shape === 'snail') {
      const tt = others.filter(o => isTurtleSp(o.sp));
      if (tt.length) add('warn', L(`기존 ${joinNames(tt)}에게 먹힐 수 있음`, `May be eaten by ${joinNames(tt)}`, `既存の${joinNames(tt)}に食べられる恐れ`), 'eaten');
    }
    if (sp.shape === 'puffer' && others.some(o => ['shrimp', 'snail'].includes(o.sp.shape))) {
      add('bad', L('새우·달팽이를 잡아먹음', 'Eats shrimp & snails', 'エビ・貝を食べる'), 'eats');
    }
    if (['shrimp', 'snail'].includes(sp.shape) && others.some(o => o.sp.shape === 'puffer')) {
      add('bad', L('복어에게 잡아먹힘', 'Will be eaten by the puffer', 'フグに食べられる'), 'eaten');
    }
    if (sp.id === 'tr_redtail_shark') {
      if ((state.stockCounts.tr_redtail_shark || 0) >= (forAdd ? 1 : 2)) add('bad', L('레드테일 블랙샤크끼리는 영역 다툼이 심해 한 마리만 권장', 'Red-tailed black sharks fight each other — keep only one', 'レッドテールブラックシャーク同士は縄張り争いが激しく1匹飼い推奨'), 'self');
      const bd = others.filter(o => isBottomDwellerSp(o.sp) || o.sp.shape === 'pleco');
      if (bd.length) add('warn', L(`바닥 영역을 지키며 ${joinNames(bd)}을(를) 쫓을 수 있음`, `Guards the bottom and may chase ${joinNames(bd)}`, `底の縄張りを守り${joinNames(bd)}を追い回す恐れ`));
    } else if ((isBottomDwellerSp(sp) || sp.shape === 'pleco') && others.some(o => o.sp.id === 'tr_redtail_shark')) {
      add('warn', L('기존 레드테일 블랙샤크가 바닥 영역을 지키며 쫓을 수 있음', 'The Red-tailed Black Shark guards the bottom and may chase it', 'レッドテールブラックシャークに底の縄張りから追い払われる恐れ'));
    }
    if (sp.id === 'tr_flowerhorn') {
      if ((state.stockCounts.tr_flowerhorn || 0) >= (forAdd ? 1 : 2)) add('bad', L('플라워혼끼리는 심하게 싸워 1수조 1마리만 길러야 함', 'Flowerhorns fight fiercely — keep strictly 1 per tank', 'フラワーホーン同士は激しく争うため1匹のみ'), 'self');
      if (others.length) add('bad', L(`극도로 사나워 기존 ${joinNames(others)}을(를) 공격할 수 있음 (단독 사육 권장)`, `Extremely aggressive — may attack ${joinNames(others)} (keep solo)`, `非常に攻撃的で${joinNames(others)}を襲う恐れ（単独推奨）`), 'eats');
    } else if (others.some(o => o.sp.id === 'tr_flowerhorn')) {
      add('bad', L('기존 플라워혼이 극도로 사나워 합사가 매우 위험함 (단독 사육 어종)', 'Existing Flowerhorn is extremely aggressive — solo-only species', '既存のフラワーホーンが非常に攻撃的で混泳危険'), 'eaten');
    }
    const MBUNA_IDS_C = new Set(['tr_demasoni', 'tr_red_zebra', 'tr_acei', 'tr_electric_yellow']);
    const isMbunaSafeC = (s) => MBUNA_IDS_C.has(s.id) || s.shape === 'snail' || s.id === 'tr_ancistrus' || s.id === 'tr_clown_pleco';
    if (MBUNA_IDS_C.has(sp.id)) {
      const soft = others.filter(o => !isMbunaSafeC(o.sp));
      if (soft.length) add('warn', L(`말라위 음부나 시클리드는 공격성이 강해 ${joinNames(soft)}과(와) 합사 주의`, `Aggressive Malawi mbuna may harass ${joinNames(soft)}`, `攻撃的なマラウイシクリッドのため${joinNames(soft)}との混泳注意`));
    } else if (!isMbunaSafeC(sp) && others.some(o => MBUNA_IDS_C.has(o.sp.id))) {
      add('warn', L('기존 말라위 음부나 시클리드에게 공격받을 수 있음', 'May be harassed by existing Malawi mbuna cichlids', '既存のマラウイシクリッドに攻撃される恐れ'));
    }
    const isMaleBetta = (s) => s.id === 'tr_betta' || s.id === 'tr_betta_plakat';
    if (isMaleBetta(sp) && ((state.stockCounts[sp.id] || 0) >= (forAdd ? 1 : 2) || others.some(o => isMaleBetta(o.sp)))) {
      add('bad', L('수컷 베타끼리는 심하게 싸움', 'Male bettas fight each other', 'オスのベタ同士は激しく争います'), 'self');
    }
    // a male betta takes other showy, long-finned fish for rivals, and hunts small shrimp
    const isBettaRival = (s) => (s.shape === 'guppy' && !['kr_medaka', 'wn_jp_medaka_youkihi', 'wn_us_least_killifish'].includes(s.id)) || s.shape === 'gourami' || s.shape === 'angel';
    if (isMaleBetta(sp)) {
      const rv = others.filter(o => isBettaRival(o.sp));
      if (rv.length) add('warn', L(`화려한 지느러미를 경쟁자로 여겨 ${joinNames(rv)}을(를) 공격할 수 있음`, `Takes showy fins for a rival — may attack ${joinNames(rv)}`, `派手なヒレをライバルとみなし、${joinNames(rv)}を攻撃する恐れ`));
    }
    if (isBettaRival(sp) && others.some(o => isMaleBetta(o.sp))) {
      add('warn', L('베타가 경쟁자로 여겨 공격할 수 있음 (서로 지느러미를 뜯기도 함)', 'The betta may take it for a rival and attack (they may nip each other\'s fins)', 'ベタにライバルとみなされ攻撃される恐れ（互いにヒレをかじることも）'));
    }
    // shrimp are food to most fish that can fit one in their mouth: bigger fish and meat-eaters (plant-eaters, corydoras and kuhli loaches leave them alone)
    const eatsShrimp = (s) => isFishSp(s) && s.shape !== 'puffer' && s.shape !== 'cory' && s.id !== 'tr_kuhli' && s.diet !== 'herbivore' && (s.sizeCm > 5.5 || s.diet === 'carnivore' || s.id === 'tr_dwarf_chain_loach');
    const shrimpCovered = (f, sh) => isPredatorSp(f) && f.sizeCm >= sh.sizeCm * 2.5;   // already reported above as 'may eat'
    const isLargeSafeShrimp = (f, sh) => sh.sizeCm >= 4 && f.sizeCm < sh.sizeCm * 2.5 && f.diet !== 'carnivore' && !huntsLargeShrimp(f);
    const NO_FW_SHRIMPLETS = new Set(['sh_amano', 'sh_pinocchio']);
    if (sp.shape === 'shrimp') {
      const ft = others.filter(o => eatsShrimp(o.sp) && !shrimpCovered(o.sp, sp) && !isLargeSafeShrimp(o.sp, sp));
      if (ft.length) add('warn', NO_FW_SHRIMPLETS.has(sp.id)
        ? L(`${joinNames(ft)}에게 공격받거나 잡아먹힐 수 있음 — 은신처를 넉넉히`, `${joinNames(ft)} may attack or eat it — provide plenty of cover`, `${joinNames(ft)}に襲われる恐れ — 隠れ家をたっぷり`)
        : L(`${joinNames(ft)}에게 잡아먹힐 수 있음 (특히 어린 새우) — 모스·은신처를 넉넉히`, `${joinNames(ft)} may eat it (the young above all) — give plenty of moss and cover`, `${joinNames(ft)}に食べられる恐れ（特に稚エビ）— モスや隠れ家をたっぷり`));
    }
    if (eatsShrimp(sp)) {
      const sh = others.filter(o => o.sp.shape === 'shrimp' && !shrimpCovered(sp, o.sp) && !isLargeSafeShrimp(sp, o.sp));
      if (sh.length) add('warn', L(`${joinNames(sh)}을(를) 잡아먹을 수 있음 (특히 어린 새우)`, `May eat ${joinNames(sh)} (the young above all)`, `${joinNames(sh)}を食べる恐れ（特に稚エビ）`));
    }

    const onlySpongeC = state.selectedFilterIds.length > 0 && state.selectedFilterIds.every(id => FILTERS.find(f => f.id === id)?.type === 'sponge') && !(c.waveLph > 0);
    const gentleNanoSpongeC = onlySpongeC && (c.netL || 0) < 12 && (c.totalFlowLph || 0) <= 200;
    if (sp.flowPref === 'low' && !gentleNanoSpongeC && (c.circTurnover ?? c.turnover) > (onlySpongeC ? 28 : GENTLE_TURNOVER)) {
      add('warn', L(`약한 수류 선호 · 현재 수류 ${c.circTurnover ?? c.turnover}회/h로 강함${c.waveLph ? ' (수류 모터 포함 · 세기를 낮추거나 방향을 바꿔 보세요)' : ''}`, `Prefers gentle flow · circulation ${c.circTurnover ?? c.turnover}x/h${c.waveLph ? ' (incl. the pump — turn it down or re-aim it)' : ''}`, `弱い水流を好む · 現在の水流 ${c.circTurnover ?? c.turnover}回/h`));
    }
    if (sp.flowPref === 'high' && (c.effTurnover ?? c.circTurnover ?? c.turnover) < 6) {
      add('warn', L(`계류성 어종 · 수류 부족 (체감 ${c.effTurnover ?? c.circTurnover ?? c.turnover}회/h, 권장 6회 이상 · ${c.rinseForStream ? '여과기 청소로 회복' : '수류 모터로 보충 가능'})`, `Stream fish · flow too weak (felt ${c.effTurnover ?? c.circTurnover ?? c.turnover}x/h, 6x+ ideal · ${c.rinseForStream ? 'rinsing the filter restores it' : 'a circulation pump can help'})`, `渓流魚 · 水流不足（体感 ${c.effTurnover ?? c.circTurnover ?? c.turnover}回/h、6回以上推奨）`));
    }

    if (sp.cat === 'axolotl' && sub.id === 'gravel') add('bad', L('굵은 자갈 삼킴 위험 (장폐색)', 'Coarse gravel impaction risk', '大粒砂利の誤飲リスク'));
    else if (sp.cat === 'axolotl' && (sub.softSoil || sub.id === 'coral_sand')) add('warn', L('소일 알갱이·산호사 오음 및 피부 자극 우려 (맨바닥/고운 모래 권장)', 'Soil pellets or coral sand may be swallowed or irritate skin (bare or fine sand safest)', 'ソイル粒やサンゴ砂の誤飲・皮膚擦れの恐れ（ベアタンク・細砂推奨）'));
    if ((sp.cat === 'axolotl' || sp.id === 'tr_motoro_ray' || sp.id === 'tt_softshell') && state.hardscapeItems.some(it => ['st_seiryu', 'st_lava', 'st_ohko', 'st_mountain'].includes(it.id))) {
      add('warn', L('피부가 연약해 날카로운 수석(청룡석·화산석·황호석)에 긁힐 수 있음', 'Delicate skin may tear on sharp rocks (Seiryu/lava/Ohko) — prefer smooth stones', '皮膚が弱く尖った石（青龍石・溶岩石・黄虎石）で傷つく恐れ'));
    }
    if (isBottomDwellerSp(sp) && (sub.id === 'gravel' || sub.id === 'coral_sand')) add('warn', L('굵은 자갈·산호사는 수염이나 배를 다치게 할 수 있음', 'Coarse gravel or sharp coral sand can hurt barbels or bellies', '大粒砂利やサンゴ砂はヒゲや腹を傷める恐れ'));
    if (isSoftWaterShrimp(sp) && !sub.softSoil) add('warn', L('약산성 연수 소일 필요', 'Needs soft acidic soil', '弱酸性軟水ソイルが必要'));

    // tank length: where a recommended minimum is known for the species (FISH_MIN_W), a tank under about two thirds of it is a caution and under 45% of it too small (the figures are a comfortable ideal, so a little under is let through);
    // otherwise the old rule of thumb from body length
    const recW = FISH_MIN_W[sp.id], minW = minWidthOf(sp), wLevel = widthFit(sp, dims.w);
    if (recW && wLevel) {
      add(wLevel, L(`수조가 작음 (이 종은 가로 ${recW}cm 이상 권장)`, `Tank too small (${recW}cm+ wide recommended for this species)`, `水槽が小さい（この種は幅${recW}cm以上推奨）`));
    } else if (wLevel) {
      add(wLevel, L(`수조가 작음 (가로 ${minW}cm 이상 권장)`, `Tank too small (${minW}cm+ wide)`, `水槽が小さい（幅${minW}cm以上推奨）`));
    }

    if (forAdd) {
      const cap = c.effectiveCapacity || 1;
      // a new animal goes in young: what it adds today is its load at that size; its full-grown load belongs to the full-grown figure below
      // (adding the grown load to today's figure said "126% (overcrowded)" of a goldfish that leaves the tank at 46% now and 180% grown)
      const f0 = fishSizeFrac(sp, 0);
      const after = Math.round((((c.stockLoad ?? c.totalBioLoad) + stockLoad(sp) * Math.max(0.03, f0 * f0)) / cap) * 100);
      const afterAdult = Math.round((((c.stockAdult ?? c.stockLoad ?? c.totalBioLoad) + stockLoad(sp)) / cap) * 100);
      if (after > 110) add('bad', L(`1마리 추가 시 수용률 ${after}% (과밀)`, `Stocking ${after}% after adding one`, `1匹追加で収容率 ${after}%（過密）`));
      else if (after > 100) add('warn', L(`1마리 추가 시 수용률 ${after}%`, `Stocking ${after}% after adding one`, `1匹追加で収容率 ${after}%`));
      else if (afterAdult > 100) add('warn', L(`1마리 추가 시 성체 기준 수용률 ${afterAdult}% (다 자라면 과밀)`, `Adult stocking reaches ${afterAdult}% after adding one`, `1匹追加で成体基準の収容率 ${afterAdult}%（成長後に過密）`));
    }

    const cur = sp.shape === 'cory'
      ? Object.entries(state.stockCounts).reduce((a, [id, n]) => a + (n > 0 && SPECIES.find(x => x.id === id)?.shape === 'cory' ? n : 0), 0)
      : (state.stockCounts[sp.id] || 0);
    if (sp.schooling && cur < 6) {
      add('info', L(`무리 생활: 6마리 이상 권장 (현재 ${cur})`, `Social: keep 6+ (now ${cur})`, `群れで飼育：6匹以上推奨（現在 ${cur}）`));
    }

    const level = reasons.some(r => r.level === 'bad') ? 'bad' : (reasons.some(r => r.level === 'warn') ? 'warn' : 'ok');
    return { level, reasons };
  }

  function suggestHeaterFor(ranges) {
    const fits = (h, r) => { const T = heatCalc(h, getCooler(), null, ranges).temp; return T >= r[0] && T <= r[1]; };
    return HEATERS.find(h => ranges.every(r => fits(h, r))) || HEATERS.find(h => fits(h, ranges[0])) || null;
  }

  function suggestCoolerFor(ranges) {
    const list = (COOLERS || []).filter(c => c && c.id !== 'none');
    if (!list.length) return null;
    const netL = Math.max(10, state.computed?.netL || 40);
    const curH = getHeater();
    const maxHi = Math.min(...ranges.map(r => r[1]));
    const hBase = (!curH.cooling && curH.watts > 0 && curH.target <= maxHi) ? curH : HEATERS[0];
    const fits = (c, r) => { const T = heatCalc(hBase, c, null, ranges).temp; return T >= r[0] && T <= r[1]; };
    const sized = list.filter(c => (c.maxL || 60) >= netL * 0.8);
    const exact = sized.find(c => ranges.every(r => fits(c, r)))
      || list.find(c => ranges.every(r => fits(c, r)))
      || sized.find(c => fits(c, ranges[0]))
      || list.find(c => fits(c, ranges[0]));
    if (exact) return exact;
    // Heatwave fallback: pick the strongest cooler that minimizes overshoot above maxHi when room is hotter
    const baseTemp = heatCalc(hBase, COOLERS[0], null, ranges).temp;
    if (baseTemp > maxHi) {
      const best = list
        .map(c => ({ c, t: heatCalc(hBase, c, null, ranges).temp }))
        .filter(x => x.t < baseTemp - 0.5)
        .sort((a, b) => Math.abs(a.t - maxHi) - Math.abs(b.t - maxHi))[0];
      if (best) return best.c;
    }
    return null;
  }

  // a current that wears out even fish that do not mind one (with fish that like it gentle the stricter limit is used instead)
  function isFierce(turnover, kept) { return kept.length > 0 && turnover > FIERCE_TURNOVER && !kept.some(s => s.flowPref === 'low') && !kept.every(s => s.flowPref === 'high'); }

  // the smallest sponge filter not yet in the tank that brings the water round four times an hour (none does in a big tank)
  function spongeFor(netL, haveLph = 0) {
    const left = FILTERS.filter(f => f.type === 'sponge' && !state.selectedFilterIds.includes(f.id)).sort((a, b) => a.lph - b.lph);
    return left.find(f => haveLph + f.lph >= netL * 4) || null;
  }

  // sp: an animal about to be added. With fish that like a gentle flow (and none that need a strong one) a filter that would bring on the
  // "flow too strong" warning is offered only when nothing gentler does the job
  function suggestFilter(minLph, minBio, sp) {
    const avail = FILTERS.filter(f => !state.selectedFilterIds.includes(f.id));
    if (!avail.length) return null;
    const c = state.computed, flows = [...getOtherStock(null).map(o => o.sp.flowPref), ...(sp ? [sp.flowPref] : [])];
    const onlySponge = !(c.waveLph > 0) && state.selectedFilterIds.every(id => FILTERS.find(f => f.id === id)?.type === 'sponge');
    const tooStrong = !flows.includes('low') || flows.includes('high') ? (f) => f.type !== 'sponge' && ((c.ratedFlowLph || c.totalFlowLph || 0) + f.lph) / Math.max(1, c.netL) > FIERCE_TURNOVER
      : (f) => ((c.ratedFlowLph || c.totalFlowLph || 0) + (c.waveLph || 0) + f.lph) / Math.max(1, c.netL) > (onlySponge && f.type === 'sponge' ? 28 : GENTLE_TURNOVER);
    const all = [...getOtherStock(null).map(o => o.sp), ...(sp ? [sp] : [])], spongeFirst = (all.length > 0 && all.every(s => s.shape === 'shrimp')) || (c.netL < 30 && flows.includes('low') && !flows.includes('high'));   // a sponge swallows no shrimplets, and in a small tank any other filter is a gale to gentle fish
    return avail
      .filter(f => f.lph >= minLph && f.bio >= minBio)
      .sort((a, b) => (tooStrong(a) - tooStrong(b)) || (spongeFirst && (a.type !== 'sponge') - (b.type !== 'sponge')) || (a.lph + a.bio * 10) - (b.lph + b.bio * 10))[0]
      || avail.sort((a, b) => (b.lph + b.bio * 10) - (a.lph + a.bio * 10))[0];
  }

  // the water after pressing that button (same steps as setGear)
  // the water with the gear as it is, once these animals live in it (a cooler follows the coldest of them)
  const tempKept = (ranges) => heatCalc(getHeater(), getCooler(), state.computed.netL, ranges).temp;
  function tempWith(action, ranges) {
    if (action.kind === 'heater') {
      const h = HEATERS.find(x => x.id === action.id);
      return heatCalc(h, h.cooling ? COOLERS[0] : getCooler(), null, ranges).temp;
    }
    const minHi = Math.min(...ranges.map(r => r[1])), maxLo = Math.max(...ranges.map(r => r[0]));
    let h = getHeater();
    if (h.cooling) h = HEATERS[0];
    else if (h.watts > 0 && h.target > minHi) h = (maxLo >= 22 && HEATERS.filter(x => !x.cooling && x.watts > 0 && x.target <= minHi).sort((x, y) => y.target - x.target)[0]) || HEATERS[0];
    return heatCalc(h, COOLERS.find(x => x.id === action.id), null, ranges).temp;
  }

  // a heater or cooler is offered only if it leaves the fish better off: never one that suits the first fish and chills or heats the others
  function heaterNeed(ranges, heating) {
    const n = heaterNeedRaw(ranges, heating);
    if (!n.action && Math.max(...ranges.map(r => r[0])) > Math.min(...ranges.map(r => r[1]))) return n;
    const off = (T, [lo, hi]) => T < lo || T > hi;
    const miss = (T) => ranges.reduce((a, [lo, hi]) => a + Math.max(0, lo - T, T - hi), 0);
    const now = tempKept(ranges);
    const lo = Math.max(...ranges.map(r => r[0])), hi = Math.min(...ranges.map(r => r[1])), mid = Math.round((lo + hi) / 2);
    const unheated = heatCalc(HEATERS[0], getCooler(), null, ranges).temp;
    const helps = (a) => {
      const needless = a.kind === 'cooler' && unheated <= hi;   // only the heater is too warm, the room is not
      const then = tempWith(a, ranges);
      return !needless && !ranges.some(r => off(then, r) && !off(now, r)) && miss(then) < miss(now) - 0.05 ? miss(then) : Infinity;
    };
    const first = n.action ? helps(n.action) : Infinity;
    if (first === 0) return n;
    let best = first < Infinity ? n : null, left = first;
    for (const d of [...HEATERS.map(x => ({ x, kind: 'heater' })), ...COOLERS.filter(x => x.id !== 'none').map(x => ({ x, kind: 'cooler' }))]) {
      const action = { kind: d.kind, id: d.x.id }, m = helps(action);
      if (m >= left - 0.05 || (!n.action && m > 0)) continue;   // no button so far: one is added only if it puts everything right
      left = m;
      const name = loc(d.x.name), cools = d.kind === 'cooler' || d.x.cooling;
      best = {
        level: 'bad', action,
        text: d.x.id === HEATERS[0].id ? L(`히터 끄기 필요 → ${name}`, `Turn off heater → ${name}`, `ヒーターを切る → ${name}`)
          : cools && getHeater().cooling ? L(`냉각 장비 교체 필요 → ${name}`, `Swap the cooling → ${name}`, `冷却機器の交換が必要 → ${name}`)
          : cools ? L(`냉각 장비 필요 → ${name}`, `Cooling needed → ${name}`, `冷却機器が必要 → ${name}`)
          : heating ? L(`히터 필요 → ${name}`, `Heater needed → ${name}`, `ヒーターが必要 → ${name}`)
          : L(`히터 설정 변경 필요 → ${name}`, `Adjust heater → ${name}`, `ヒーター設定変更が必要 → ${name}`)
      };
    }
    if (best) return best;
    if (!n.action) return n;
    const byHeater = heating || unheated < lo;
    return {
      level: 'warn',
      text: byHeater
        ? L(`온도 조절형 히터로 ${mid}°C 설정 권장`, `Use an adjustable heater set to ${fmtTemp(mid)}`, `温度調節ヒーターで${mid}°C設定を推奨`)
        : L(`칠러/냉각팬으로 ${mid}°C 이하 유지 권장`, `Use a chiller/fan to hold ${fmtTemp(mid)} or cooler`, `クーラー・冷却ファンで${mid}°C以下を維持推奨`),
      action: null
    };
  }

  function heaterNeedRaw(ranges, heating) {
    if (ranges.length > 1) {
      const maxLo0 = Math.max(...ranges.map(r => r[0]));
      const minHi0 = Math.min(...ranges.map(r => r[1]));
      if (maxLo0 > minHi0) {
        return { level: 'bad', text: L('맞는 수온 장비가 없음 → 합사 조합 재검토', 'No heater fits everyone → rethink the mix', '全員に合う水温機器なし → 組み合わせを再検討'), action: null };
      }
    }
    if (!heating) {
      const noHeat = HEATERS[0];
      const curH = getHeater();
      const maxLoAll = Math.max(...ranges.map(r => r[0]));
      // For tropical fish (min temp >= 22°C), prefer stepping down to a lower warm heater over shutting heat off on their cold floor
      if (maxLoAll >= 22 && curH.watts > 0 && !curH.cooling) {
        const lowerH = HEATERS.find(h => h.watts > 0 && !h.cooling && h.id !== curH.id && h.target < curH.target && ranges.every(([lo, hi]) => {
          const T = heatCalc(h, getCooler(), null, ranges).temp;
          return T >= lo && T <= hi;
        }));
        if (lowerH) {
          return {
            level: 'bad',
            text: L(`히터 설정 변경 필요 → ${loc(lowerH.name)}`, `Lower heater setting → ${loc(lowerH.name)}`, `ヒーター設定を下げる → ${loc(lowerH.name)}`),
            action: { kind: 'heater', id: lowerH.id }
          };
        }
      }
      if (noHeat && curH.id !== noHeat.id && !curH.cooling) {
        const tNoHeat = heatCalc(noHeat, getCooler(), null, ranges).temp;
        if (ranges.every(([lo, hi]) => tNoHeat >= lo && tNoHeat <= hi)) {
          return {
            level: 'bad',
            text: L(`히터 끄기 필요 → ${loc(noHeat.name)}`, `Turn off heater → ${loc(noHeat.name)}`, `ヒーターを切る → ${loc(noHeat.name)}`),
            action: { kind: 'heater', id: noHeat.id }
          };
        }
      }
      const cl = suggestCoolerFor(ranges);
      if (cl && cl.id !== state.coolerId) {
        return {
          level: 'bad',
          text: L(`냉각 장비 필요 → ${loc(cl.name)}`, `Cooling needed → ${loc(cl.name)}`, `冷却機器が必要 → ${loc(cl.name)}`),
          action: { kind: 'cooler', id: cl.id }
        };
      }
    }
    // a second-best cooling device is worth buying only if it brings the water closer to what everyone needs
    const missBy = (T) => ranges.reduce((a, [lo, hi]) => a + Math.max(0, lo - T, T - hi), 0);
    const missOf = (d) => missBy(heatCalc(d, d.cooling ? { id: 'none', dropC: 0, watts: 0, maxL: 0, evapMult: 1 } : getCooler(), null, ranges).temp);
    let h = suggestHeaterFor(ranges);
    if (!heating && (!h || missOf(h) > 0)) h = [...HEATERS].sort((a, z) => missOf(a) - missOf(z))[0];
    if (!heating && h && h.id !== state.heaterId && missOf(h) >= missBy(tempKept(ranges)) - 0.05) h = null;
    if (!h || h.id === state.heaterId) {
      const maxLo = Math.max(...ranges.map(r => r[0]));
      const minHi = Math.min(...ranges.map(r => r[1]));
      if (maxLo <= minHi) {
        const mid = Math.round((maxLo + minHi) / 2);
        return {
          level: 'warn',
          text: heating
            ? L(`온도 조절형 히터로 ${mid}°C 설정 권장 (실내 수온 상승 필요)`, `Use an adjustable heater set to ${fmtTemp(mid)}`, `温度調節ヒーターで${mid}°C設定を推奨`)
            : L(`칠러/냉각팬으로 ${mid}°C 이하 유지 권장`, `Use a chiller/fan to hold ${fmtTemp(mid)} or cooler`, `クーラー・冷却ファンで${mid}°C以下を維持推奨`),
          action: null
        };
      }
      return { level: 'bad', text: L('맞는 수온 장비가 없음 → 합사 조합 재검토', 'No heater fits everyone → rethink the mix', '全員に合う水温機器なし → 組み合わせを再検討'), action: null };
    }
    return {
      level: 'bad',
      text: L(`${heating ? '히터' : (h.cooling ? '냉각 장비' : '히터 설정 변경')} 필요 → ${loc(h.name)}`, `${heating ? 'Heater' : (h.cooling ? 'Cooling' : 'Adjust heater')} needed → ${loc(h.name)}`, `${heating ? 'ヒーター' : (h.cooling ? '冷却機器' : 'ヒーター設定変更')}が必要 → ${loc(h.name)}`),
      action: { kind: 'heater', id: h.id }
    };
  }

  function flowNeed(targetTurnover, sp) {
    const c = state.computed;
    const needLph = Math.max(0, Math.ceil(c.netL * targetTurnover - (c.ratedFlowLph || c.totalFlowLph)));   // counted with clean media
    if (needLph <= 0) return null;
    const f = suggestFilter(needLph, 0, sp);
    return {
      level: 'warn',
      text: L(`여과 유량 +${needLph} L/h 필요 (순환 ${targetTurnover}회/h 기준)`, `+${needLph} L/h flow needed (${targetTurnover}x/h)`, `流量 +${needLph} L/h 必要（${targetTurnover}回/h基準）`) + (f ? ` → ${loc(f.name)}` : ''),
      action: f ? { kind: 'filter', id: f.id } : null
    };
  }

  // room for animals: water volume (counted less below 40 L, where water swings fast) plus filtration (up to 0.3 per litre)
  // room an animal takes in the stocking advice: a 14 cm goldfish dirties the water far more than four 3.5 cm tetras, so load grows faster than length (up to x7.5)
  function stockLoad(sp) { return sp.bioLoad * Math.max(1, Math.min(7.5, Math.pow((sp.sizeCm || 0) / 8, 1.9))) * (sp.shape === 'goldfish' || sp.shape === 'crucian' ? 1.6 : 1); }   // goldfish and crucians are especially messy
  function stockRoomWater(netL) { return netL * 0.38 * Math.max(0.55, Math.min(1, 0.55 + netL / 90)); }
  function stockRoomFilterMax(netL) { return netL * 0.3; }
  function bioNeed(totalLoad, level, sp) {
    const c = state.computed;
    // no more room to win with filters: the load is past what they can add, or those in place already add all they can
    if (totalLoad - stockRoomWater(c.netL) > stockRoomFilterMax(c.netL) + 0.01 || c.bioCapacity * 0.45 >= stockRoomFilterMax(c.netL)) return { level, text: L('이 수조 크기에는 생물이 너무 많아요 — 여과를 늘려도 해결되지 않으니 마릿수를 줄이거나 더 큰 수조가 필요해요', 'Too many animals for this tank size — more filtration will not fix it; keep fewer or use a bigger tank', 'この水槽サイズには生き物が多すぎます — ろ過を増やしても解決しないので、数を減らすか大きな水槽が必要です'), action: null };
    const needBio = Math.max(1, Math.ceil((totalLoad - stockRoomWater(c.netL)) / 0.45 - c.bioCapacity));
    const f = suggestFilter(0, needBio, sp);
    return {
      level,
      text: L(`여과력 +${needBio} 보강 필요 (과밀 방지)`, `+${needBio} bio capacity needed`, `ろ過力 +${needBio} 強化が必要`) + (f ? ` → ${loc(f.name)}` : ''),
      action: f ? { kind: 'filter', id: f.id } : null
    };
  }

  // Equipment needed to add one more of `sp`
  function getGearNeeds(sp) {
    const c = state.computed;
    const sub = getSubstrate();
    const needs = [];
    const ranges = [sp.temp, ...getOtherStock(sp.id).map(o => o.sp.temp)], T = tempKept(ranges);
    if (T < sp.temp[0] || T > sp.temp[1]) {
      needs.push(heaterNeed(ranges, T < sp.temp[0]));
    }
    if (!state.selectedFilterIds.length || (sp.flowPref === 'high' && !c.rinseForStream && (c.effTurnover ?? c.circTurnover ?? c.turnover) < 6)) {
      const n = flowNeed(sp.flowPref === 'high' ? 6 : 5, sp);
      if (n) needs.push(n);
    }
    if (((c.stockLoad ?? c.totalBioLoad) + stockLoad(sp)) / (c.effectiveCapacity || 1) > 1.0) needs.push(bioNeed((c.stockLoad ?? c.totalBioLoad) + stockLoad(sp), 'warn', sp));
    if ((sp.cat === 'axolotl' && (sub.id === 'gravel' || sub.softSoil || sub.id === 'coral_sand')) || (isBottomDwellerSp(sp) && (sub.id === 'gravel' || sub.id === 'coral_sand'))) {
      needs.push({ level: sp.cat === 'axolotl' && sub.id === 'gravel' ? 'bad' : 'warn', text: L('바닥재 교체 → 강모래/슈가샌드', 'Switch substrate → River/Sugar Sand', '底床変更 → 川砂・シュガーサンド'), action: { kind: 'substrate', id: 'river_sand' } });
    }
    if (isSoftWaterShrimp(sp) && !sub.softSoil) {
      needs.push({ level: 'warn', text: L('바닥재 교체 → 흡착소일 (약산성 연수)', 'Switch substrate → Adsorptive Soil', '底床変更 → 吸着系ソイル'), action: { kind: 'substrate', id: 'adsorp_soil' } });
    }
    if (isTurtleSp(sp)) needs.push(...turtleNeeds([sp]));
    const hasPoweredFilter = state.selectedFilterIds.some(id => FILTERS.find(f => f.id === id)?.type !== 'sponge');
    if (sp.shape === 'shrimp' && !['sh_amano', 'sh_pinocchio'].includes(sp.id) && hasPoweredFilter && !state.selectedFilterIds.some(id => (FILTERS.find(f => f.id === id) || {}).type === 'sponge')) {
      needs.push({ level: 'info', text: L('치비 흡입 방지: 입수구 스펀지 또는 스펀지 여과기 권장', 'Protect shrimplets: intake sponge or sponge filter', '稚エビ吸い込み防止：ストレーナースポンジ推奨'), action: { kind: 'filter', id: c.netL < 12 ? 'sponge_mini' : 'sponge_twin' } });
    }
    return needs;
  }

  // Equipment check for the whole tank as it is now
  // the smallest lamp that gives the plants the light they need in this tank, else the strongest
  function lampForPlants() {
    const lamps = LIGHTS.filter(l => l.watts > 0 && l.style !== 'track' && l.style !== 'hanging').sort((a, b) => a.watts - b.watts);
    const need = SJ.plantLightNeed ? SJ.plantLightNeed() || 1 : 2, at = need === 3 ? 100 : state.lightBrightness;
    return lamps.find(l => (SJ.lightLevelFor ? SJ.lightLevelFor(l, at) : 3) >= need) || lamps[lamps.length - 1];
  }
  function getTankGearGaps() {
    const c = state.computed;
    const sub = getSubstrate();
    const stock = getOtherStock(null);
    const gaps = [];

    if (!state.selectedFilterIds.length) {
      const allLowFlowEmpty = stock.length > 0 && stock.every(o => o.sp.flowPref === 'low');
      const spgPick = allLowFlowEmpty
        ? spongeFor(c.netL)
        : null;
      const n = spgPick
        ? { level: 'bad', text: L(`약수류 어종용 스펀지 여과기 → ${loc(spgPick.name)}`, `Gentle sponge filter for low-flow fish → ${loc(spgPick.name)}`, `弱水流魚向けスポンジ → ${loc(spgPick.name)}`), action: { kind: 'filter', id: spgPick.id } }
        : flowNeed(stock.some(o => o.sp.flowPref === 'high') ? 6 : 5);
      gaps.push({ ...(n || {}), level: 'bad', text: L('여과기 없음', 'No filter', 'ろ過器なし') + (n?.action ? ` → ${loc(FILTERS.find(f => f.id === n.action.id).name)}` : ''), action: n?.action || null });
    } else if (c.turnover < 4) {
      const allLowFlow = stock.length > 0 && stock.every(o => o.sp.flowPref === 'low');
      const onlySpongeNow = state.selectedFilterIds.every(id => FILTERS.find(f => f.id === id)?.type === 'sponge');
      const cleanTurnover = c.netL ? (c.ratedFlowLph || c.totalFlowLph) / c.netL : c.turnover;
      const gentleOk = allLowFlow && onlySpongeNow && c.turnover >= 2.5;
      if (cleanTurnover >= 4 && (state.filterClog || 0) >= (gentleOk ? 0.4 : 0.02)) {
        gaps.push({ level: 'warn', text: L(`여과기 막힘으로 순환이 ${c.turnover}회/h로 떨어졌어요 → 🧰 여과기 청소로 유량 회복`, `Filter clog cut turnover to ${c.turnover}x/h → rinse filter media to restore flow`, `ろ過器の詰まりで循環が${c.turnover}回/hに低下 → 🧰 ろ過掃除で回復`), action: null });
      } else if (!gentleOk) {
        const n = allLowFlow ? (() => {
          const spg = spongeFor(c.netL, c.ratedFlowLph || c.totalFlowLph);
          return spg ? { level: 'warn', text: L(`약수류 어종용 스펀지 여과 보강 → ${loc(spg.name)}`, `Add gentle sponge filter for low-flow fish → ${loc(spg.name)}`, `弱水流魚向けスポンジ追加 → ${loc(spg.name)}`), action: { kind: 'filter', id: spg.id } } : flowNeed(5);
        })() : flowNeed(5);
        if (n) gaps.push({ ...n, text: L(`순환 ${c.turnover}회/h로 부족 (권장 4~10회) · `, `Turnover ${c.turnover}x/h is low (4–10x) · `, `循環 ${c.turnover}回/hで不足（4〜10回推奨）· `) + n.text });
      }
    } else if (stock.some(o => o.sp.flowPref === 'high') && c.rinseForStream) {
      gaps.push({ level: 'warn', text: L(`여과기가 막혀 계류어에게 물살이 약해요(체감 ${c.effTurnover}회/h) → 🧰 여과기 청소로 유량 회복`, `The clogging filter leaves stream fish short of flow (felt ${c.effTurnover}x/h) → rinse the media to restore it`, `ろ過器の詰まりで渓流魚には水流が弱めです（体感${c.effTurnover}回/h）→ 🧰 ろ過掃除で回復`), action: null });
    } else if (stock.some(o => o.sp.flowPref === 'high') && (c.effTurnover ?? c.circTurnover ?? c.turnover) < 6) {
      const n = flowNeed(6);
      if (n) gaps.push({ ...n, text: L(`계류어 수류 부족(체감 ${(c.effTurnover ?? c.circTurnover ?? c.turnover).toFixed(1)}회/h · 권장 6회+) · `, `Stream fish flow low (felt ${(c.effTurnover ?? c.circTurnover ?? c.turnover).toFixed(1)}x/h · 6x+ recommended) · `, `渓流魚の水流不足（体感${(c.effTurnover ?? c.circTurnover ?? c.turnover).toFixed(1)}回/h・推奨6回+）· `) + n.text });
    }
    if (c.stockingPct > 100) gaps.push(bioNeed(c.stockLoad ?? c.totalBioLoad, 'bad'));

    const outTemp = stock.filter(o => c.temp < o.sp.temp[0] || c.temp > o.sp.temp[1]);
    if (outTemp.length) {
      const n = heaterNeed(stock.map(o => o.sp.temp), c.temp < outTemp[0].sp.temp[0]);
      gaps.push({ ...n, text: L(`${joinNames(outTemp)}에 맞지 않는 수온 (${c.temp}°C) · `, `Temp ${fmtTemp(c.temp)} doesn't suit ${joinNames(outTemp)} · `, `${joinNames(outTemp)}に合わない水温（${c.temp}°C）· `) + n.text });
    }
    if (c.dissolvedO2 < 5.5) {
      if (state.co2Mode !== 'none') {
        gaps.push({
          level: 'warn',
          text: L(`용존산소 ${c.dissolvedO2}mg/L 낮음 · CO₂ 사용 중엔 소등 시 기포기 타이머 가동 또는 이탄량 낮추기`, `Low DO ${c.dissolvedO2}mg/L · with CO₂, run an air stone at night or lower CO₂ bps`, `溶存酸素 ${c.dissolvedO2}mg/L 低下 · CO₂使用中は消灯時エアレーションか添加量を下げて`),
          action: null
        });
      } else {
        gaps.push({
          level: 'warn',
          text: L(`용존산소 ${c.dissolvedO2}mg/L 낮음 → 기포기 추천`, `Low DO ${c.dissolvedO2}mg/L → add an air pump`, `溶存酸素 ${c.dissolvedO2}mg/L 低下 → エアポンプ推奨`) + (state.airPumpId === 'none' && bestAirPumpFor(c.netL) ? ` → ${loc(bestAirPumpFor(c.netL).name)}` : ''),
          action: state.airPumpId === 'none' && bestAirPumpFor(c.netL) ? { kind: 'air', id: bestAirPumpFor(c.netL).id } : null
        });
      }
    }
    if (state.plantItems.length > 0 && getLight().id === 'off') {
      gaps.push({ level: 'warn', text: L('수초가 있지만 조명이 없음', 'Plants but no light', '水草があるのに照明なし'), action: { kind: 'light', id: lampForPlants().id } });
    } else if (state.plantItems.length > 0) {
      const hasCo2Req = state.plantItems.some(it => PLANTS.find(p => p.id === it.id)?.co2Need?.ko === '필수');
      if (hasCo2Req && state.co2Mode === 'none') {
        gaps.push({ level: 'warn', text: L('CO₂ 필수 수초 있음 → 고압 이탄 추가', 'CO₂-requiring plants present → add pressurized CO₂', 'CO₂必須の水草あり → CO₂添加をオン'), action: { kind: 'co2', id: 'pressurized' } });
      }
      const hasHiLight = state.plantItems.some(it => PLANTS.find(p => p.id === it.id)?.lightNeed?.ko === '고광');
      const curLightG = getLight();
      const curLvG = SJ.lightLevelFor ? SJ.lightLevelFor(curLightG, state.lightBrightness) : 2;
      if (hasHiLight && curLvG < 3) {
        const needW = Math.max(28, c.netL * 0.56);
        const curB = state.lightBrightness ?? 80;
        const stronger = LIGHTS.filter(l => l.watts > (curLightG.watts || 0)).sort((a, b) => a.watts - b.watts);
        const targetPct = Math.min(100, Math.ceil((needW / curLightG.watts) * 100 / 5) * 5);
        // brighter only if that is enough, or if there is no stronger lamp to change to
        if (targetPct > curB && (!stronger.length || !SJ.lightLevelFor || SJ.lightLevelFor(curLightG, 100) >= 3)) {
          gaps.push({
            level: 'warn',
            text: L(`고광량 수초 대비 조명 밝기가 낮음(${curB}%) → 밝기 ${targetPct}%로 올리기`, `High-light plants need more brightness (${curB}%) → raise to ${targetPct}%`, `強光水草に対して明るさ不足(${curB}%) → 明るさ${targetPct}%へ`),
            action: { kind: 'bright', id: String(targetPct) }
          });
        } else {
          const hiLight = stronger.find(l => l.watts >= needW) || stronger[stronger.length - 1] || null;
          gaps.push({
            level: 'warn',
            text: hiLight ? L('고광량 수초 대비 조명 약함 → 수초용 고광량 조명 권장', 'High-light plants need stronger lighting', '強光水草に対して光量不足 → 強光ライト推奨')
              : L('수조가 커서 조명 하나로는 고광량 수초에 모자람 → 조명을 하나 더 달거나 저·중광 수초로', 'This tank is too big for one lamp to feed high-light plants → add a second lamp or choose low–medium light plants', '水槽が大きく、ライト1台では強光水草に光量不足 → 2台目を足すか弱〜中光の水草に'),
            action: hiLight ? { kind: 'light', id: hiLight.id } : null
          });
        }
      }
    }
    if (stock.some(o => o.sp.cat === 'axolotl') && (sub.id === 'gravel' || sub.softSoil || sub.id === 'coral_sand')) {
      gaps.push({ level: sub.id === 'gravel' ? 'bad' : 'warn', text: L('우파루파 바닥재 주의 → 고운 모래로 교체', 'Axolotl substrate hazard → switch to fine sand', 'ウーパー底床注意 → 細砂に変更'), action: { kind: 'substrate', id: 'river_sand' } });
    } else if (stock.some(o => isBottomDwellerSp(o.sp)) && (sub.id === 'gravel' || sub.id === 'coral_sand')) {
      gaps.push({ level: 'warn', text: L('저층어 수염 보호 → 고운 강모래로 교체', 'Bottom-dweller barbels → switch to fine river sand', '底層魚のヒゲ保護 → 細かい川砂に変更'), action: { kind: 'substrate', id: 'river_sand' } });
    }
    if (stock.some(o => isSoftWaterShrimp(o.sp)) && !sub.softSoil) {
      gaps.push({ level: 'warn', text: L('비쉬림프 → 흡착소일 권장', 'Bee shrimp → adsorptive soil', 'ビーシュリンプ → 吸着系ソイル推奨'), action: { kind: 'substrate', id: 'adsorp_soil' } });
    }
    const tStockNow = turtleStock();
    gaps.push(...turtleNeeds(tStockNow));
    if (getHeater().watts > 0 && !getHeater().cooling) {
      const hs = SJ.heaterSpec();
      if (!hs.fits) {
        const dimsH = getTankDims().h;
        const moundH = (getSubstrate().id !== 'bare' && SJ.terrainOn?.() && SJ.terrainProfile) ? SJ.terrainProfile(state.substrateShape, 0.9) * (state.substrateShapeCm || 0) : 0;
        const subD = getSubstrate().id === 'bare' ? 0 : (state.substrateDepthCm || 0) + moundH;
        const needLvl = Math.min(1, Math.max(0.6, Math.ceil(((subD + 6.5) / Math.max(1, dimsH * 0.92)) * 20) / 20));
        const turtleCap = tStockNow.length ? safeTurtleLevel(tStockNow) : 1;
        const canRaise = needLvl > (state.waterLevel ?? 1) + 0.01 && needLvl <= turtleCap + 1e-6;
        gaps.push({
          level: 'bad',
          text: canRaise
            ? L(`🔥 수위가 너무 낮아 히터가 물에 다 잠기지 않아요 (물 밖 가열 시 파손 위험) → 수위 ${Math.round(needLvl * 100)}%로 올리기`, `🔥 Water too low to submerge the heater (it can crack heating in air) → raise water to ${Math.round(needLvl * 100)}%`, `🔥 水位が低くヒーターが水没しません（空焚きで破損の危険）→ 水位${Math.round(needLvl * 100)}%へ`)
            : (tStockNow.length && needLvl > turtleCap + 1e-6
              ? L('🔥 거북 탈출 방지 수위라 히터가 완전히 잠기기 어려워요 → 상단 육지(탑퍼)를 쓰거나 바닥재를 얇게 깔고 미니 히터를 눕혀 설치하세요', '🔥 Turtle-safe water level is too shallow for this heater → use an above-tank topper or thin substrate + compact submersible heater laid flat', '🔥 カメ脱走防止水位ではヒーターが水没しにくいです → 上部陸地（トッパー）を使うか底床を薄くして小型ヒーターを横置きしてください')
              : L('🔥 바닥재가 두껍거나 수조가 낮아 히터가 완전히 잠기지 않아요 → 바닥재 두께를 줄이거나 미니 히터로 바꿔 주세요', '🔥 Too shallow for the heater even at current water level → reduce substrate depth or use a shorter heater', '🔥 底床が厚いか水槽が浅くヒーターが水没しません → 底床を薄くするか小型ヒーターへ')),
          action: canRaise ? { kind: 'water', id: String(needLvl) } : null
        });
      }
      else if (hs.flat) gaps.push({ level: 'info', text: L('🔥 수위가 낮아 히터를 눕혀서 설치했어요 — 완전 수중형 히터를 쓰고 물 밖으로 나오지 않게 해 주세요', '🔥 Shallow water: heater laid flat — use a fully submersible heater and keep it under water', '🔥 水位が低いのでヒーターを横置き — 完全水中型を使い水面から出ないように'), action: null });
    }
    if (!gaps.length) gaps.push({ level: 'ok', text: L('필요한 장비가 모두 갖춰져 있습니다 👍', 'All required equipment is in place 👍', '必要な機器はすべて揃っています 👍'), action: null });
    return gaps;
  }

  function turtleNeeds(list) {
    const out = [];
    if (!list.length) return out;
    const dims = getTankDims();
    const maxShell = Math.max(...list.map(t => t.sizeCm));
    const floatRawLvl = (dims.h - (maxShell * 1.2 + 3)) / (dims.h * 0.92);
    const useTopper = list.some(t => t.sizeCm >= 15) || floatRawLvl < 0.45;
    if (list.some(t => t.bask > 0) && !hasBaskSpot()) {
      out.push(useTopper
        ? { level: 'bad', text: L('🐢 일광욕 자리 필요 → 수조 위 아크릴 육지(탑퍼)', '🐢 Basking spot needed → Above-tank topper', '🐢 バスキング場所が必要 → 上部陸地トッパー'), action: { kind: 'dock', id: 'tt_topper' } }
        : { level: 'bad', text: L('🐢 일광욕 자리 필요 → 부상형 거북 섬', '🐢 Basking spot needed → Floating dock', '🐢 バスキング場所が必要 → 浮島'), action: { kind: 'dock', id: 'tt_float_dock' } });
    }
    const lamp = getBaskLamp();
    if ((list.some(t => t.bask > 0) && !lamp.heat) || (list.some(t => t.uvb) && !lamp.uvb)) out.push({ level: 'warn', text: L('🐢 거북 램프 → 스팟 50W + UVB T5', '🐢 Turtle lamp → Spot 50W + UVB T5', '🐢 カメ用ランプ → スポット50W＋UVB'), action: { kind: 'bask', id: 'bask_spot_uvb' } });
    const safeLvl = safeTurtleLevel(list);
    const rawLvl = rawTurtleLevel(list);
    if ((state.waterLevel ?? 1) > safeLvl + 1e-6) out.push({ level: 'bad', text: L(`🐢 탈출 위험 → 수위 ${Math.round(safeLvl * 100)}%로 낮추기`, `🐢 Escape risk → lower water to ${Math.round(safeLvl * 100)}%`, `🐢 脱走の危険 → 水位を${Math.round(safeLvl * 100)}%に`), action: { kind: 'water', id: String(safeLvl) } });
    else if (rawLvl < 0.4) {
      const hasFloatDock = state.hardscapeItems.some(it => FLOAT_IDS.has(it.id));
      out.push({
        level: 'bad',
        text: hasFloatDock
          ? L('🐢 수위 40%에서도 탈출 위험 → 상단 아크릴 육지(탑퍼)로 교체', '🐢 Escape risk even at 40% water → switch to above-tank topper', '🐢 水位40%でも脱走の危険 → 上部陸地トッパーへ変更')
          : L('🐢 수위 40%에서도 탈출 위험 → 상단 아크릴 육지(탑퍼)나 더 높은 수조 필요', '🐢 Escape risk even at 40% water → switch to above-tank topper or taller tank', '🐢 水位40%でも脱走の危険 → 上部陸地トッパーか背の高い水槽が必要'),
        action: hasFloatDock ? { kind: 'swap_topper', id: 'tt_topper' } : null
      });
    }
    else if (safeLvl >= 0.8 && (state.waterLevel ?? 1) > 0.85) out.push({ level: 'info', text: L('🐢 거북이항은 보통 수위 80% → 적용', '🐢 Turtle tanks are usually filled to 80% → apply', '🐢 カメ水槽は水位80%が一般的 → 適用'), action: { kind: 'water', id: '0.8' } });
    if (getSubstrate().id === 'gravel') {
      const subId = list.some(t => t.brackish) ? 'coral_sand' : 'river_sand';
      out.push({ level: 'bad', text: subId === 'coral_sand' ? L('🐢 기수 거북 + 굵은 자갈 → 산호사로 교체', '🐢 Brackish turtle + gravel → coral sand', '🐢 汽水ガメ＋大粒砂利 → サンゴ砂へ') : L('🐢 거북 + 굵은 자갈 → 강모래로 교체', '🐢 Turtle + gravel → river sand', '🐢 カメ＋大粒砂利 → 川砂へ'), action: { kind: 'substrate', id: subId } });
    }
    return out;
  }

  function actionLabel(kind) {
    if (kind === 'dock') return L('＋ 추가', '＋ Add', '＋ 追加');
    if (kind === 'filter') return L('＋ 추가', '＋ Add', '＋ 追加');
    if (kind === 'substrate' || kind === 'swap_topper') return L('교체', 'Switch', '変更');
    return L('적용', 'Apply', '適用');
  }

  // animals in the tank now that must not live together, each told once and on the side of the one to take out
  function stockDangers() {
    const out = []; let clash = null;
    Object.entries(state.stockCounts || {}).forEach(([id, n]) => {
      const sp = n > 0 && SPECIES.find(s => s.id === id); if (!sp) return;
      checkSpeciesCompat(sp, { forAdd: false }).reasons.forEach(r => {
        if (r.level !== 'bad' || !r.pair || r.pair === 'eaten') return;
        if (r.pair === 'clash') { if (!clash || n < clash.n) clash = { sp, n, text: r.text }; return; }
        out.push({ sp, n, text: r.text });
      });
    });
    if (clash && !out.some(o => o.sp.id === clash.sp.id)) out.push(clash);
    return out;
  }
  function renderDangerList(list) {
    return list.slice(0, 3).map(d => `
      <div class="need-item bad danger-item">
        <span>⛔ <b>${loc(d.sp.name)}</b> · ${d.text}</span>
        <button type="button" class="btn btn-sm btn-danger" data-fish-zero="${d.sp.id}">${L('빼기', 'Remove', '外す')}</button>
      </div>`).join('');
  }
  // What a change of gear would newly spoil for the animals already in the tank. Texts are compared without their numbers.
  function residentIssues() {
    const out = new Map();
    Object.entries(state.stockCounts || {}).forEach(([id, n]) => {
      const sp = n > 0 && SPECIES.find(s => s.id === id); if (!sp) return;
      checkSpeciesCompat(sp, { forAdd: false }).reasons.forEach(r => {
        if (r.level !== 'info' && !/1마리 추가|after adding|1匹追加/.test(r.text)) out.set(id + '|' + r.text.replace(/[\d.]+/g, '#'), { id, sp, text: r.text });
      });
    });
    return out;
  }
  const newIssues = (before, after) => [...after].filter(([k]) => !before.has(k)).map(([, v]) => v);
  function harmText(list, done) {
    if (!list.length) return '';
    const names = [...new Set(list.map(v => v.sp))].map(sp => ({ sp })), who = joinNames(names) + (names.length > 3 ? L(' 등', ' and others', 'など') : '');
    const why = `${names.length > 1 ? joinNames([names[0]]) + ': ' : ''}${list[0].text.replace(/^(현재|現在の?)\s*/, '')}`;
    return done
      ? L(`⚠️ 이제 ${who}에게 맞지 않아요 (${why})`, `⚠️ No longer suits ${who} (${why})`, `⚠️ ${who}には合わなくなりました（${why}）`)
      : L(`⚠️ 적용하면 ${who}에게 맞지 않아요 (${why})`, `⚠️ Applying this will not suit ${who} (${why})`, `⚠️ 適用すると${who}には合いません（${why}）`);
  }
  // try something on the tank, look at the result, put everything back
  function dryRun(change, look) {
    const keep = Object.fromEntries([...FIX_KEYS, 'substrateDepthCm', 'hardscapeItems'].map(k => [k, state[k]]));
    state.selectedFilterIds = [...(state.selectedFilterIds || [])];
    state.hardscapeItems = [...(state.hardscapeItems || [])];
    try { change(); calculateEcosystem(); return look(); }
    finally { Object.assign(state, keep); calculateEcosystem(); }
  }
  const DRY_KINDS = new Set(['heater', 'cooler', 'filter', 'substrate', 'air', 'water', 'co2']);
  function gearHarm(action, before) {
    if (!action || !DRY_KINDS.has(action.kind)) return '';
    return harmText(dryRun(() => setGear(action.kind, action.id), () => newIssues(before, residentIssues())));
  }

  function renderNeedList(items) {
    const before = items.some(it => it.action) ? residentIssues() : null;
    return items.map(it => { const harm = gearHarm(it.action, before); return `
      <div class="need-item ${it.level}">
        <span>${it.text}${harm ? `<small class="need-harm">${harm}</small>` : ''}</span>
        ${it.action ? `<button type="button" class="btn btn-sm btn-teal" data-apply-kind="${it.action.kind}" data-apply-id="${it.action.id}">${actionLabel(it.action.kind)}</button>` : ''}
      </div>`; }).join('');
  }

  function renderCompatDetailHTML(sp) {
    const isResident = (state.stockCounts[sp.id] || 0) > 0;
    const { level, reasons } = checkSpeciesCompat(sp, { forAdd: !isResident });
    const needs = getGearNeeds(sp);
    const headText = level === 'ok'
      ? (isResident ? L('현재 수조 환경과 잘 맞습니다', 'Good fit for your current tank', '現在の水槽環境によく合います') : L('현재 수조와 잘 맞습니다', 'Good match for this tank', '現在の水槽に適合'))
      : (level === 'warn' ? L('조건 확인이 필요합니다', 'Check the conditions', '条件の確認が必要') : (isResident ? L('현재 수조 환경에 위험 요소가 있습니다', 'Current tank has hazards for this species', '現在の水槽環境に危険要素があります') : L('지금 넣으면 위험할 수 있습니다', 'Risky to add right now', '今導入すると危険です')));
    return `
      <div class="compat-wrap">
        <div class="compat-box ${level}">
          <div class="compat-head">${COMPAT_LABEL[level]()} · ${headText}</div>
          ${reasons.map(r => `<div class="compat-reason ${r.level}">• ${r.text}</div>`).join('')}
        </div>
        ${renderFixHTML(sp, level)}
        ${needs.length ? `<div class="modal-section-title">${L('🧰 필요한 장비', '🧰 Needed Equipment', '🧰 必要な機器')}</div><div class="need-list">${renderNeedList(needs)}</div>` : ''}
      </div>`;
  }

  // ---- "apply recommended conditions": search gear/tank/substrate options that clear a species' warnings ----
  const FIX_KEYS = ['tankPresetId', 'customW', 'customD', 'customH', 'heaterId', 'coolerId', 'substrateId', 'co2Mode', 'airPumpId', 'wavePumpId', 'baskLampId', 'waterLevel', 'selectedFilterIds'];
  const UNFIXABLE_RX = /잡아먹|뜯어먹|soft plants|柔らかい水草|싸움|지느러미|합사|겹치지 않음|단독|집게|잡힐|복어|무리 생활|사냥|생태계교란|경쟁자|쫓|날카로운|긁힐|eat|fight|nip|alone|crayfish|shared temperature|Social|hunt|invasive|rival|chase|sharp rock|tear|捕食|争|ヒレ|混泳|重なり|単独|ザリガニ|フグ|群れ|狩|撹乱|ライバル|追い回|尖った|傷つく/i;

  function fixScore(sp, selfOnly) {
    calculateEcosystem();
    const w = { bad: 10, warn: 3 };
    let sc = 0;
    const forAddSp = (state.stockCounts[sp.id] || 0) === 0;
    checkSpeciesCompat(sp, { forAdd: forAddSp }).reasons.forEach(r => { sc += w[r.level] || 0; });
    if (state.selectedFilterIds.length) {
      const onlySp = state.selectedFilterIds.every(id => FILTERS.find(f => f.id === id)?.type === 'sponge');
      const tv = state.computed.turnover || 0;
      if (tv < 4 && !(sp.flowPref === 'low' && onlySp && tv >= 2.5)) sc += 3;
      if (!onlySp && isFierce(tv, [sp, ...getOtherStock(sp.id).map(o => o.sp)])) sc += 3;
      const fp = state.computed.flowPat;
      if (fp && (fp.loop === 'clash' || fp.dead >= 0.35)) sc += 3;
    }
    if (selfOnly) return sc;
    // don't break what already lives there (pretend the new one is in, so the others see it)
    const had = state.stockCounts[sp.id] || 0;
    if (!had) state.stockCounts[sp.id] = 1;
    calculateEcosystem();
    Object.keys(state.stockCounts).forEach(id => {
      if (id === sp.id || !(state.stockCounts[id] > 0)) return;
      const o = SPECIES.find(s => s.id === id);
      if (o) checkSpeciesCompat(o, { forAdd: false }).reasons.forEach(r => { if (!/1마리 추가|after adding|1匹追加/.test(r.text)) sc += (w[r.level] || 0) * 0.8; });
    });
    if (!had) { delete state.stockCounts[sp.id]; calculateEcosystem(); }
    return sc;
  }

  function planSpeciesFix(sp, selfOnly = false) {
    const orig = JSON.parse(JSON.stringify(Object.fromEntries(FIX_KEYS.map(k => [k, state[k]]))));
    const origDims = getTankDims();
    // a basking turtle without a dry spot: use above-tank topper for >=15cm turtles or low tanks where floating dock can't clear 45% water safely
    const addDock = isTurtleSp(sp) && sp.bask > 0 && !hasBaskSpot();
    const dockRawLvl = (origDims.h - (sp.sizeCm * 1.2 + 3)) / (origDims.h * 0.92);
    const dockId = (sp.sizeCm >= 15 || dockRawLvl < 0.45) ? 'tt_topper' : 'tt_float_dock';
    if (addDock) state.hardscapeItems.push({ uid: '__plan_dock', id: dockId, size: 'M', nx: 0.78, ny: 0.15 });
    const origDepth = state.substrateDepthCm, before = residentIssues();
    const restore = (o) => {
      Object.assign(state, JSON.parse(JSON.stringify(o)));
      state.substrateDepthCm = state.substrateId !== 'bare' && !(origDepth > 0) ? 4 : origDepth;   // new substrate goes in 4 cm deep and takes room from the water
    };
    const cost = (k, v) => {
      if (JSON.stringify(v) === JSON.stringify(orig[k])) return 0;
      if (k === 'tankPresetId') { const t = TANK_PRESETS.find(x => x.id === v); return 1.5 + (t ? t.w * t.d * t.h / 400000 : 0); }
      if (k === 'substrateId' && v === 'bare') return 2.5;   // bare bottom only when nothing else works
      if (k === 'selectedFilterIds') return 0.8 + v.length * 0.3 + v.reduce((a, id) => a + (FILTERS.find(f => f.id === id)?.lph || 0), 0) / 20000;
      return 0.6;
    };
    const opts = {
      heaterId: HEATERS.map(h => h.id),
      coolerId: (COOLERS || [{ id: 'none' }]).map(c => c.id),
      substrateId: SUBSTRATES.map(s => s.id),
      co2Mode: (state.plantItems.length > 0 || orig.co2Mode !== 'none') ? ['none', 'diy', 'pressurized'] : [orig.co2Mode],
      airPumpId: ['none', ...AIR_PUMPS.filter(p => p.id !== 'none' && !p.kind).map(p => p.id)],
      wavePumpId: orig.wavePumpId && orig.wavePumpId !== 'none' ? ['none', orig.wavePumpId] : [orig.wavePumpId || 'none'],
      baskLampId: BASK_LAMPS.map(b => b.id),
      waterLevel: [0.8, 1, 0.9, 0.75, 0.7, 0.65, 0.6, 0.55, 0.5, 0.45, 0.4],
      selectedFilterIds: [orig.selectedFilterIds, ...FILTERS.map(f => [f.id]), ...FILTERS.filter(f => !orig.selectedFilterIds.includes(f.id)).map(f => [...orig.selectedFilterIds, f.id])],
      tankPresetId: TANK_PRESETS.filter(t => t.id !== 'custom' && t.w >= origDims.w * 0.99 && t.w * t.d >= origDims.w * origDims.d * 0.99).map(t => t.id)
    };
    const cur = JSON.parse(JSON.stringify(orig));
    const total = () => fixScore(sp, selfOnly) + FIX_KEYS.reduce((a, k) => a + cost(k, cur[k]), 0);
    const startScore = fixScore(sp, selfOnly);
    let best = total();
    for (let pass = 0; pass < 3; pass++) {
      let improved = false;
      const tryKey = (k) => {
        opts[k].forEach(v => {
          const keep = cur[k];
          const keepCooler = cur.coolerId;
          cur[k] = v;
          if (k === 'heaterId' && HEATERS.find(h => h.id === v)?.cooling) cur.coolerId = 'none';
          restore(cur);
          const s = total();
          if (s < best - 1e-6) { best = s; improved = true; } else { cur[k] = keep; cur.coolerId = keepCooler; }
        });
        restore(cur);
      };
      // Try gear, substrate & water adjustments BEFORE considering an expensive tank upgrade
      ['heaterId', 'coolerId', 'substrateId', 'co2Mode', 'selectedFilterIds', 'airPumpId', 'wavePumpId', 'baskLampId', 'waterLevel'].forEach(tryKey);
      // Joint (selectedFilterIds, wavePumpId='none') step for low-flow species trapped in high-flow filter+wavemaker setups
      if (sp.flowPref === 'low' && cur.wavePumpId !== 'none') {
        let keepF = cur.selectedFilterIds, keepWp = cur.wavePumpId;
        for (const fOpt of FILTERS.map(f => [f.id])) {
          cur.selectedFilterIds = fOpt; cur.wavePumpId = 'none'; restore(cur);
          const s = total();
          if (s < best - 1e-6) { best = s; improved = true; keepF = cur.selectedFilterIds; keepWp = 'none'; }
          else { cur.selectedFilterIds = keepF; cur.wavePumpId = keepWp; }
        }
        restore(cur);
      }
      // Joint heater+cooler step so disabling a warm heater while enabling a summer cooler escapes local minima
      if (roomTempC() > Math.min(sp.temp[1], ...getOtherStock(sp.id).map(o => o.sp.temp[1])) && cur.heaterId !== 'none') {
        let keepH = cur.heaterId, keepC = cur.coolerId;
        for (const cid of opts.coolerId) {
          if (cid === 'none') continue;
          cur.heaterId = 'none'; cur.coolerId = cid; restore(cur);
          const s = total();
          if (s < best - 1e-6) { best = s; improved = true; keepH = cur.heaterId; keepC = cur.coolerId; }
          else { cur.heaterId = keepH; cur.coolerId = keepC; }
        }
        restore(cur);
      }
      // Only consider a tank size upgrade after cheaper equipment fixes have been tried
      tryKey('tankPresetId');
      // Joint (tankPresetId, selectedFilterIds) step so upgrading a small tank pairs with a matching filter instead of hitting a turnover penalty
      if (fixScore(sp, selfOnly) >= 3) {
        let keepT = cur.tankPresetId, keepF = cur.selectedFilterIds;
        for (const tid of opts.tankPresetId) {
          const td = TANK_PRESETS.find(x => x.id === tid);
          if (!td) continue;
          const estL = Math.max(10, td.w * td.d * td.h * 0.85 / 1000);
          const targetLph = estL * (sp.flowPref === 'low' ? 4 : 6);
          const candF = sp.flowPref === 'low'
            ? [(l => l.find(f => f.lph >= targetLph) || l[l.length - 1])(FILTERS.filter(f => f.type === 'sponge').sort((a, b) => a.lph - b.lph)), FILTERS.filter(f => f.lph >= estL * 4 && f.lph <= estL * 9).sort((a, b) => a.lph - b.lph)[0]].filter(Boolean)
            : [FILTERS.filter(f => f.lph >= estL * 4.5).sort((a, b) => Math.abs(a.lph - targetLph) - Math.abs(b.lph - targetLph))[0]].filter(Boolean);
          for (const f of candF) {
            cur.tankPresetId = tid; cur.selectedFilterIds = [f.id]; restore(cur);
            const s = total();
            if (s < best - 1e-6) { best = s; improved = true; keepT = tid; keepF = [f.id]; }
            else { cur.tankPresetId = keepT; cur.selectedFilterIds = keepF; }
          }
        }
        restore(cur);
      }
      // Joint (tankPresetId, waterLevel) step for turtles so lowering water level pairs cleanly with a larger tank
      if (isTurtleSp(sp)) {
        let keepT = cur.tankPresetId, keepW = cur.waterLevel;
        for (const tid of opts.tankPresetId) {
          for (const wl of [0.8, 0.65, 0.55, 0.45]) {
            cur.tankPresetId = tid; cur.waterLevel = wl; restore(cur);
            const s = total();
            if (s < best - 1e-6) { best = s; improved = true; keepT = cur.tankPresetId; keepW = cur.waterLevel; }
            else { cur.tankPresetId = keepT; cur.waterLevel = keepW; }
          }
        }
        restore(cur);
      }
      if (!improved) break;
    }
    restore(cur);
    const endScore = fixScore(sp, selfOnly);
    calculateEcosystem();
    const after = checkSpeciesCompat(sp, { forAdd: (state.stockCounts[sp.id] || 0) === 0 });
    const harm = newIssues(before, residentIssues());
    restore(orig);
    state.substrateDepthCm = origDepth;
    if (addDock) state.hardscapeItems = state.hardscapeItems.filter(x => x.uid !== '__plan_dock');
    calculateEcosystem();
    const changes = [];
    const nm = (arr, id) => loc(arr.find(x => x.id === id)?.name).split(' (')[0].split('（')[0];
    if (cur.tankPresetId !== orig.tankPresetId) changes.push({ icon: '📏', label: L('수조', 'Tank', '水槽'), to: nm(TANK_PRESETS, cur.tankPresetId) + ' ' + (() => { const t = TANK_PRESETS.find(x => x.id === cur.tankPresetId); return t ? `${t.w}×${t.d}×${t.h}` : ''; })() });
    if (cur.heaterId !== orig.heaterId) changes.push({ icon: '🌡️', label: L('히터·냉각', 'Heater/Chiller', 'ヒーター・冷却'), to: loc(HEATERS.find(x => x.id === cur.heaterId)?.name) });
    if (cur.coolerId !== orig.coolerId) changes.push({ icon: '❄️', label: L('여름 냉각', 'Summer cooling', '夏場冷却'), to: loc((COOLERS || []).find(x => x.id === cur.coolerId)?.name) });
    if (cur.substrateId !== orig.substrateId) changes.push({ icon: '🟫', label: L('바닥재', 'Substrate', '底床'), to: nm(SUBSTRATES, cur.substrateId) });
    if (cur.co2Mode !== orig.co2Mode) changes.push({ icon: '🫧', label: 'CO₂', to: { none: L('없음', 'None', 'なし'), diy: L('자작', 'DIY', '発酵式'), pressurized: L('고압', 'Pressurised', '添加式') }[cur.co2Mode] });
    if (JSON.stringify(cur.selectedFilterIds) !== JSON.stringify(orig.selectedFilterIds)) changes.push({ icon: '🧽', label: L('여과기', 'Filter', 'ろ過器'), to: cur.selectedFilterIds.map(id => nm(FILTERS, id)).join(' + ') || L('없음', 'None', 'なし') });
    if (cur.airPumpId !== orig.airPumpId) changes.push({ icon: '💨', label: L('기포기', 'Air pump', 'エアポンプ'), to: nm(AIR_PUMPS, cur.airPumpId) });
    if (cur.wavePumpId !== orig.wavePumpId) changes.push({ icon: '🌊', label: L('수류모터', 'Wave pump', '水流ポンプ'), to: nm(WAVE_PUMPS, cur.wavePumpId) });
    if (cur.baskLampId !== orig.baskLampId) changes.push({ icon: '☀️', label: L('거북 램프', 'Turtle lamp', 'カメ用ランプ'), to: loc(BASK_LAMPS.find(b => b.id === cur.baskLampId)?.name) });
    if ((cur.waterLevel ?? 1) !== (orig.waterLevel ?? 1)) changes.push({ icon: '💧', label: L('수위', 'Water level', '水位'), to: `${Math.round((cur.waterLevel ?? 1) * 100)}%` });
    if (addDock) changes.push({ icon: '🐢', label: L('일광욕 자리', 'Basking spot', 'バスキング場所'), to: dockId === 'tt_topper' ? L('상단 아크릴 육지(탑퍼) 추가', 'Add above-tank topper', '上部陸地トッパーを追加') : L('부상형 거북 섬 추가', 'Add floating dock', '浮島を追加') });
    const leftover = after.reasons.filter(r => r.level !== 'info');
    return { cur, changes, addDock, dockId, improved: endScore < startScore || addDock, leftover, harm, unfixable: leftover.filter(r => UNFIXABLE_RX.test(r.text)) };
  }

  function fixPlanBlock(sp, plan, mode, title) {
    const left = plan.leftover;
    return `<div class="fix-plan">
      ${title ? `<div class="fix-sub">${title}</div>` : ''}
      ${plan.changes.map(c => `<div class="fix-row"><span>${c.icon} ${c.label}</span><b>→ ${c.to}</b></div>`).join('')}
      <div class="fix-note">${left.length
        ? L('적용해도 남는 문제: ', 'Still left after applying: ', '適用後も残る問題：') + left.map(r => r.text).join(' · ')
        : L('적용하면 이 생물의 경고가 모두 사라져요. 수초·구조물 배치는 그대로 유지됩니다.', 'All warnings for this species clear. Plants and hardscape stay where they are.', 'この生体の警告はすべて解消します。水草・レイアウトはそのままです。')}</div>
      ${plan.harm.length ? `<div class="fix-note fix-harm">${harmText(plan.harm)}</div>` : ''}
      <button type="button" class="btn ${mode === 'self' ? '' : 'btn-teal'} btn-sm fix-apply" data-fix-species="${sp.id}" data-fix-mode="${mode}">${mode === 'self' ? L('이 생물 기준으로 적용', 'Apply for this species', 'この生体基準で適用') : L('권장 값으로 적용', 'Apply recommended', 'おすすめ値を適用')}</button>
    </div>`;
  }

  function renderFixHTML(sp, level) {
    if (level === 'ok') return '';
    const head = `<div class="fix-head">✨ ${L('권장 조건으로 맞추기', 'Match recommended conditions', 'おすすめ条件に合わせる')}</div>`;
    const plan = planSpeciesFix(sp);
    const hasMates = Object.entries(state.stockCounts).some(([id, n]) => n > 0 && id !== sp.id);
    const own = (pl) => pl.leftover.filter(r => !UNFIXABLE_RX.test(r.text)).length;
    let selfPlan = null;
    if (hasMates) {
      const sp2 = planSpeciesFix(sp, true);
      if (sp2.changes.length && own(sp2) < own(plan) && JSON.stringify(sp2.cur) !== JSON.stringify(plan.cur)) selfPlan = sp2;
    }
    const conflict = plan.unfixable.length > 0 && !!selfPlan;   // can't share a tank anyway → show the species-only setup
    const okMain = plan.changes.length && plan.improved && !conflict;
    if (!okMain && !selfPlan) {
      const plants = /연한 수초|soft plants|柔らかい水草/, lines = [];
      if (plan.leftover.some(r => plants.test(r.text))) lines.push(L('뜯길 수 있는 연한 수초를 아누비아스·자바펀처럼 질긴 수초로 바꾸면 괜찮아요.', 'Swap the soft plants for tough ones such as Anubias or Java fern.', '柔らかい水草をアヌビアスやミクロソリウムなど丈夫な水草に替えれば大丈夫です。'));
      if (plan.leftover.some(r => !plants.test(r.text)) || !lines.length) lines.push(L('장비·수조·바닥재를 바꿔도 더 나아지지 않아요. 함께 사는 생물이나 마릿수를 조정해 주세요.', 'Changing gear, tank or substrate will not help — adjust the tank mates or numbers instead.', '機材・水槽・底床の変更では改善しません。同居生体や数を調整してください。'));
      return `<div class="fix-box">${head}<div class="fix-note">${lines.join(' ')}</div></div>`;
    }
    return `<div class="fix-box">${head}
      ${okMain ? fixPlanBlock(sp, plan, 'all', selfPlan ? (plan.harm.length ? L('⚖️ 지금 사는 생물과 절충한 조건', '⚖️ A compromise with your current residents', '⚖️ 今いる生体との折衷案') : L('🤝 지금 사는 생물도 함께 고려', '🤝 Keeping current residents happy', '🤝 今いる生体も考慮')) : '') : ''}
      ${selfPlan ? fixPlanBlock(sp, selfPlan, 'self', conflict
        ? L('⚠️ 지금 사는 생물과는 함께 키우기 어려워요. 따로 키운다면 이 조건을 추천해요', '⚠️ Hard to keep with your current residents. For a separate tank, use these conditions', '⚠️ 今いる生体との同居は難しいです。別水槽ならこの条件がおすすめ')
        : L('🎯 이 생물만 기준 (지금 사는 생물에게 경고가 생길 수 있어요)', '🎯 This species only (current residents may get warnings)', '🎯 この生体のみ基準（今いる生体に警告が出る場合あり）')) : ''}
    </div>`;
  }

  function applySpeciesFix(id, mode) {
    const sp = SPECIES.find(s => s.id === id);
    if (!sp) return;
    const plan = planSpeciesFix(sp, mode === 'self');
    if (!plan.changes.length) return;
    SJ.historyCheckpoint();
    const before = residentIssues();
    Object.assign(state, JSON.parse(JSON.stringify(plan.cur)));
    if (state.substrateId !== 'bare' && !(state.substrateDepthCm > 0)) state.substrateDepthCm = 4;
    if (plan.addDock && !hasBaskSpot()) {
      const dkId = plan.dockId || 'tt_float_dock';
      state.hardscapeItems.push({ uid: nextUid('hs'), id: dkId, size: 'M', nx: SJ.findFreeNx('hardscape', dkId, 'M'), ny: 0.15 });
    }
    if (typeof SJ.syncWiringAuto === 'function') SJ.syncWiringAuto();
    SJ.recalcAndRenderAll(true);
    SJ.historyCheckpoint();
    const harm = harmText(newIssues(before, residentIssues()), true);
    if (state.detailOpen && document.getElementById('detailModal').classList.contains('open')) SJ.openDetailModal(state.detailOpen.kind, state.detailOpen.id);
    const msg = L(`✨ ${loc(sp.name).split(' (')[0]} 권장 조건 적용: `, `✨ Recommended for ${loc(sp.name).split(' (')[0]}: `, `✨ ${loc(sp.name).split('（')[0]} おすすめ条件: `) + plan.changes.map(c => `${c.label} → ${c.to}`).join(', ');
    addLog(msg);
    showToast(msg + L(' · ↶ 로 되돌리기', ' · ↶ to undo', ' · ↶ で戻す') + (harm ? '\n' + harm : ''), harm ? 'warn' : 'ok');
  }

  // after fitting temperature gear: what it still cannot reach, and what would
  function tempLeftText() {
    const T = state.computed.temp, off = getOtherStock('').filter(o => T < o.sp.temp[0] || T > o.sp.temp[1]);
    if (!off.length) return '';
    const hot = off.filter(o => T > o.sp.temp[1]), list = hot.length ? hot : off, who = joinNames(list);
    if (hot.length && roomTempC() > T) return L(`⚠️ 수온 ${T}°C는 ${who}에게 아직 높아요 → 방 온도를 낮춰 주세요`, `⚠️ ${fmtTemp(T)} is still too warm for ${who} → cool the room`, `⚠️ 水温${T}°Cは${who}にはまだ高めです → 部屋を涼しくしてください`);
    const all = getOtherStock('').map(o => o.sp.temp), lo = Math.max(...all.map(r => r[0])), hi = Math.min(...all.map(r => r[1])), mid = lo <= hi ? Math.round((lo + hi) / 2) : 0;
    return hot.length ? L(`⚠️ 수온 ${T}°C는 ${who}에게 아직 높아요`, `⚠️ ${fmtTemp(T)} is still too warm for ${who}`, `⚠️ 水温${T}°Cは${who}にはまだ高めです`)
      : L(`⚠️ 수온 ${T}°C는 ${who}에게 낮아요${mid ? ` → 온도 조절형 히터로 ${mid}°C쯤 맞춰 주세요` : ''}`, `⚠️ ${fmtTemp(T)} is too cool for ${who}${mid ? ` → set an adjustable heater to about ${fmtTemp(mid)}` : ''}`, `⚠️ 水温${T}°Cは${who}には低めです${mid ? ` → 温度調節ヒーターで${mid}°Cほどに` : ''}`);
  }

  // changes the tank only; returns the name of what was set
  function setGear(kind, id) {
    let name = '';
    if (kind === 'heater') {
      const h = HEATERS.find(x => x.id === id); if (!h) return;
      state.heaterId = id;
      if (h.cooling) state.coolerId = 'none';
      name = loc(h.name);
    } else if (kind === 'cooler') {
      const cl = (COOLERS || []).find(x => x.id === id); if (!cl) return;
      state.coolerId = id;
      const curH = getHeater();
      const activeRanges = Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0).map(([sid]) => SPECIES.find(x => x.id === sid)?.temp).filter(Array.isArray);
      if (['fish', 'species'].includes(state.detailOpen?.kind)) {
        const detSp = SPECIES.find(x => x.id === state.detailOpen.id);
        if (detSp && Array.isArray(detSp.temp)) activeRanges.push(detSp.temp);
      }
      const minMaxT = activeRanges.length ? Math.min(...activeRanges.map(r => r[1])) : Infinity;
      const maxMinT = activeRanges.length ? Math.max(...activeRanges.map(r => r[0])) : 0;
      if (curH.cooling) state.heaterId = 'none';
      else if (curH.watts > 0 && curH.target > minMaxT) {
        const lowerH = maxMinT >= 22 ? HEATERS.filter(h => !h.cooling && h.watts > 0 && h.target <= minMaxT).sort((a, b) => b.target - a.target)[0] : null;
        state.heaterId = lowerH ? lowerH.id : 'none';
      }
      name = loc(cl.name);
    } else if (kind === 'filter') {
      const f = FILTERS.find(x => x.id === id); if (!f) return;
      if (!state.selectedFilterIds.includes(id)) state.selectedFilterIds.push(id);
      name = loc(f.name);
    } else if (kind === 'substrate') {
      const sb = SUBSTRATES.find(x => x.id === id); if (!sb) return;
      state.substrateId = id;
      if (id !== 'bare' && !(state.substrateDepthCm > 0)) state.substrateDepthCm = 4;
      name = loc(sb.name);
    } else if (kind === 'light') {
      const l = LIGHTS.find(x => x.id === id); if (!l) return;
      state.lightId = id; state.lightSpots = null;   // the lamp count of the light before does not carry over
      if (l.watts > 0 && state.plantItems.some(it => PLANTS.find(p => p.id === it.id)?.lightNeed?.ko === '고광')) {
        const needPct = Math.min(100, Math.ceil((Math.max(28, (state.computed?.netL || 55) * 0.56) / l.watts) * 100 / 5) * 5);
        state.lightBrightness = Math.max(state.lightBrightness ?? 80, needPct);
      }
      name = loc(l.name);
    } else if (kind === 'bright') {
      state.lightBrightness = Math.max(20, Math.min(100, Number(id) || 80));
      name = L(`조명 밝기 ${state.lightBrightness}%`, `Light brightness ${state.lightBrightness}%`, `照明明るさ ${state.lightBrightness}%`);
    } else if (kind === 'air') {
      const ap = AIR_PUMPS.find(x => x.id === id); if (!ap) return;
      state.airPumpId = id; name = loc(ap.name);
    } else if (kind === 'water') {
      state.waterLevel = Math.max(0.4, Math.min(1, Number(id) || 1));
      name = L(`수위 ${Math.round(state.waterLevel * 100)}%`, `Water level ${Math.round(state.waterLevel * 100)}%`, `水位 ${Math.round(state.waterLevel * 100)}%`);
    } else if (kind === 'co2') {
      state.co2Mode = ['none', 'diy', 'pressurized'].includes(id) ? id : 'diy';
      name = 'CO₂';
    } else if (kind === 'bask') {
      const bl = BASK_LAMPS.find(x => x.id === id); if (!bl) return;
      state.baskLampId = id; name = loc(bl.name);
    } else if (kind === 'dock') {
      const def = HARDSCAPES.find(x => x.id === id); if (!def) return;
      state.hardscapeItems.push({ uid: nextUid('hs'), id, size: 'M', nx: SJ.findFreeNx('hardscape', id, 'M'), ny: (FLOAT_IDS.has(id) || TOP_IDS.has(id)) ? 0.15 : 0.85 });
      name = loc(def.name);
    } else if (kind === 'swap_topper') {
      const def = HARDSCAPES.find(x => x.id === 'tt_topper'); if (!def) return;
      state.hardscapeItems = state.hardscapeItems.filter(it => !FLOAT_IDS.has(it.id));
      if (!state.hardscapeItems.some(it => TOP_IDS.has(it.id))) {
        state.hardscapeItems.push({ uid: nextUid('hs'), id: 'tt_topper', size: 'M', nx: SJ.findFreeNx('hardscape', 'tt_topper', 'M'), ny: 0.15 });
      }
      state.waterLevel = 0.8;
      name = loc(def.name);
    }
    return name;
  }

  function applyGearAction(kind, id) {
    try { SJ.historyCheckpoint?.(); } catch (_) {}
    const before = residentIssues();
    const name = setGear(kind, id);
    if (!name) return;

    SJ.recalcAndRenderAll(true);
    const harm = harmText(newIssues(before, residentIssues()), true);
    try { SJ.historyCheckpoint?.(); } catch (_) {}
    if (state.detailOpen && document.getElementById('detailModal').classList.contains('open')) {
      SJ.openDetailModal(state.detailOpen.kind, state.detailOpen.id);
    }
    const msg = L(`🧰 ${name} 적용됨`, `🧰 ${name} applied`, `🧰 ${name} を適用`);
    addLog(msg);
    const note = harm || (kind === 'heater' || kind === 'cooler' ? tempLeftText() : '');
    if (note) showToast(`${msg}\n${note}`, 'warn'); else showToast(msg);
  }

  function airPumpFit(p) {
    const netL = state.computed.netL;
    if (!p.ratedL) return null;
    if (p.kind === 'blower') {
      if (netL < p.lpm * 15) return { level: 'warn', text: L('강한 편 · 분배기·유량 조절 필요', 'Strong · use manifold / dial it down', '強め・分岐管や流量調整が必要') };
      return { level: 'ok', text: L('이 수조에 적합', 'Good fit', 'この水槽に適合') };
    }
    if (p.ratedL < netL * 0.8) return { level: 'warn', text: L('수조 대비 약함', 'Weak for this tank', '水槽に対して弱い') };
    if (p.ratedL > netL * 6) return { level: 'warn', text: L('강한 편 · 유량 조절 필요', 'Strong · dial it down', '強め・流量調整') };
    return { level: 'ok', text: L('이 수조에 적합', 'Good fit', 'この水槽に適合') };
  }

  // how a circulation pump suits this tank: [level, text]. Fish that like still water set the limit (the same 9.5 turnovers an hour as the diagnosis)
  function waveFit(p) {
    if (p.id === 'none') return null;
    const net = Math.max(1, state.computed.netL || 1);
    const gentle = getOtherStock('').filter(o => o.sp.flowPref === 'low');
    if (gentle.length) {
      const maxPct = Math.floor((GENTLE_TURNOVER * net - (state.computed.totalFlowLph || 0)) / p.lph * 10) * 10, who = joinNames(gentle.slice(0, 1)) + (gentle.length > 1 ? L(' 등', ' etc.', 'など') : '');
      if (maxPct < 20) return ['warn', L(`${who}에게 너무 강함`, `Too strong for ${who}`, `${who}には強すぎ`)];
      if (maxPct < 100) return [state.wavePump.power > maxPct ? 'warn' : 'ok', L(`${who} · 세기 ${maxPct}% 이하로`, `${who}: run at ${maxPct}% or less`, `${who}：出力${maxPct}%以下で`)];
    }
    const t = p.lph / net; return t < 5 ? ['warn', L('이 수조엔 약함', 'Weak for this tank', 'この水槽には弱い')] : (t > 30 ? ['warn', L('강함 · 세기를 낮춰 사용', 'Strong · run it turned down', '強い・出力を下げて使用')] : ['ok', L('이 수조에 적합', 'Good fit', 'この水槽に適合')]);
  }
  // the power slider moves the verdict on the cards without redrawing the tab
  function refreshWaveFit() {
    document.querySelectorAll('[data-wave-pump]').forEach(el => {
      const p = WAVE_PUMPS.find(x => x.id === el.dataset.wavePump), f = p && waveFit(p), badge = el.querySelector('.compat-badge');
      if (f && badge) { badge.className = `compat-badge ${f[0]}`; badge.textContent = f[1]; }
    });
  }
  // under the CO₂ buttons: whom each way of injecting would push out of its pH range, and an air pump that blows the gas off
  function co2NotesHTML() {
    const out = [], base = dryRun(() => { state.co2Mode = 'none'; }, residentIssues);
    [['diy', L('자작 이탄', 'DIY CO₂', '発酵式CO₂')], ['pressurized', L('고압 이탄', 'Pressurized', '添加式CO₂')]].forEach(([id, name]) => {
      const on = state.co2Mode === id;
      if (state.co2Mode !== 'none' && !on) return;
      const harm = on ? harmText(newIssues(base, residentIssues()), true) : harmText(dryRun(() => { state.co2Mode = id; }, () => newIssues(base, residentIssues())));
      if (harm) out.push(['warn', `${name} · ${harm}`]);
    });
    if (getAirPump().ratedL) out.push([state.co2Mode === 'none' ? 'info' : 'warn', L('기포기가 켜져 있으면 CO₂가 날아가요 → 소등 시간에만 기포기를 켜세요', 'A running air pump strips CO₂ → run it only while the lights are off', 'エアポンプがCO₂を飛ばします → 消灯中だけ動かしましょう')]);
    return out.map(([lv, tx]) => `<div class="compat-reason ${lv}">• ${tx}</div>`).join('');
  }

  function renderWavePumpHTML() {
    const cur = getWavePump(), wp = state.wavePump, net = Math.max(1, state.computed.netL || 1);
    const est = (p, k) => ((p.est || []).includes(k) ? L('(추정)', '(est.)', '(推定)') : '');
    const stock = Object.entries(state.stockCounts).filter(([, n]) => n > 0).map(([id]) => SPECIES.find(x => x.id === id)).filter(Boolean);
    const gentle = stock.filter(x => x.flowPref === 'low').map(sp => ({ sp })), stream = stock.filter(x => x.flowPref === 'high').map(sp => ({ sp }));
    const fit = waveFit;
    const card = (p) => { const f = fit(p); return `
      <button type="button" class="choice-card ${cur.id === p.id ? 'active' : ''}" data-wave-pump="${p.id}">
        <span class="choice-title">${cur.id === p.id && p.id !== 'none' ? '✅ ' : ''}${loc(p.name)}</span>
        <span class="choice-meta">${p.id === 'none' ? L('여과기 수류만 사용', 'Filter flow only', 'ろ過器の水流のみ') : `${p.lph}L/h${est(p, 'lph')} · ${p.watts}W${est(p, 'watts')} · ${L('수조의', '', '水槽の')} ${(p.lph / net).toFixed(0)}${L('배/h', 'x/h', '倍/h')}`}</span>
        ${f ? `<span class="choice-meta"><span class="compat-badge ${f[0]}">${f[1]}</span></span>` : ''}
      </button>`; };
    const sel = (id, opts, val) => `<select id="${id}">${opts.map(([v, lb]) => `<option value="${v}" ${String(val) === String(v) ? 'selected' : ''}>${lb}</option>`).join('')}</select>`;
    const advice = [];
    if (gentle.length) advice.push(['warn', L(`${joinNames(gentle)}는 약한 물살을 좋아해요 → 세기를 낮추고 수면 쪽·벽 방향으로`, `${joinNames(gentle)} like gentle water → keep it low and aimed along the glass or surface`, `${joinNames(gentle)}は弱い水流を好みます → 出力を下げ水面・壁方向へ`)]);
    if (stream.length) advice.push(['ok', L(`${joinNames(stream)}는 물살을 좋아해요 → 물살 속에서 머리를 물살 쪽으로 두고 헤엄쳐요`, `${joinNames(stream)} love current → they hold station facing into the stream`, `${joinNames(stream)}は水流を好みます → 流れに頭を向けて泳ぎます`)]);
    advice.push(['info', L('수면 가까이 겨누면 수면이 흔들려 산소가 늘고, 바닥 쪽은 찌꺼기를 여과기 쪽으로 밀어 줘요', 'Aim near the surface for ripples and oxygen; aim low to push debris toward the filter', '水面近くに向けると波立ち酸素が増え、底に向けるとゴミをろ過器へ運びます')]);
    return `
      <div class="section-block">
        <div class="section-label"><span>${L('🌀 수류 모터 (웨이브 펌프)', '🌀 Circulation pump', '🌀 水流ポンプ')}</span><span>${cur.id === 'none' ? L('없음', 'None', 'なし') : `${state.computed.waveLph}L/h · ${L('전체 수류', 'total', '総水流')} ${state.computed.circTurnover}${L('회/h', 'x/h', '回/h')}`}</span></div>
        <div class="grid-2">${SJ.gearVisible('wave', WAVE_PUMPS, (p) => p.id === 'none' ? 1 : (fit(p)?.[0] === 'ok' ? 0 : 2)).map(card).join('')}</div>
        ${SJ.gearMoreBtn('wave', WAVE_PUMPS.length)}
        ${cur.id === 'none' ? '' : `
          <div class="gear-pos-box">
            <div class="grid-2">
              <div class="field"><label>${L('설치 벽', 'Wall', '設置面')}</label>${sel('selWaveSide', [['left', L('왼쪽 → 오른쪽으로', 'Left, blowing right', '左 → 右へ')], ['right', L('오른쪽 → 왼쪽으로', 'Right, blowing left', '右 → 左へ')]], wp.side)}</div>
              <div class="field"><label>${L('높이', 'Height', '高さ')}</label>${sel('selWaveDepth', [[0.12, L('수면 가까이', 'Near the surface', '水面近く')], [0.35, L('위쪽', 'Upper', '上部')], [0.6, L('중간', 'Middle', '中間')], [0.85, L('바닥 가까이', 'Near the bottom', '底近く')]], wp.depth)}</div>
              <div class="field"><label>${L('방향', 'Aim', '向き')}</label>${sel('selWaveAim', [[-20, L('위로 (수면 흔들기)', 'Up (ripple the surface)', '上へ（水面を揺らす）')], [0, L('수평', 'Level', '水平')], [10, L('살짝 아래', 'Slightly down', '少し下')], [30, L('아래로 (바닥 청소)', 'Down (sweep the floor)', '下へ（底の掃除）')]], wp.aim)}</div>
              <div class="field"><label>${L('세기', 'Power', '出力')} <b id="txtWavePower">${wp.power}%</b></label><input id="rngWavePower" type="range" min="20" max="100" step="10" value="${wp.power}"></div>
            </div>
          </div>`}
        ${advice.map(([lv, tx]) => `<div class="compat-reason ${lv}">• ${tx}</div>`).join('')}
      </div>`;
  }

  function renderAirPumpHTML() {
    const cur = getAirPump();
    const est = (p, k) => ((p.est || []).includes(k) ? L('(추정)', '(est.)', '(推定)') : '');
    // sponge filters a blower can feed at ~1.3 L/min each (maker figure when given, otherwise estimated)
    const spongeTxt = (p) => (p.sponge ? `${p.sponge[0]}~${p.sponge[1]}` : `${Math.floor((p.lpm / 1.3) * 0.8)}~${Math.floor(p.lpm / 1.3)}${L('(추정)', '(est.)', '(推定)')}`);
    const card = (p) => {
      const fit = airPumpFit(p);
      const outletTxt = p.kind === 'blower'
        ? (p.outlets > 1 ? L(`${p.outlets}구·분배기 분기`, `${p.outlets} outlets + manifold`, `${p.outlets}口・分岐管`) : L('1구·분배기 분기', '1 outlet + manifold', '1口・分岐管'))
        : `${p.outlets}${L('구', '-out', '口')}`;
      const meta = p.id === 'none'
        ? L('스펀지 여과기만 쓰거나 기포 없이 운영', 'Sponge filter only / no bubbles', 'スポンジろ過のみ・エアなし')
        : (p.kind === 'blower'
          ? `${p.lpm}L/${L('분', 'min', '分')}${est(p, 'lpm')}${p.pressure ? ` · ${p.pressure}mbar` : ''} · ${p.wattsRange ? (p.wattsRange[0] === p.wattsRange[1] ? `${p.wattsRange[0]}W` : `${p.wattsRange[0]}~${p.wattsRange[1]}W`) : `${p.watts}W${est(p, 'watts')}`} · ${outletTxt} · ${L('스펀지 여과기', 'sponge filters', 'スポンジ')} ${spongeTxt(p)}${L('개', '', '個')}`
          : `${p.lpm ? `${p.lpm}L/${L('분', 'min', '分')}${est(p, 'lpm')} · ` : ''}${L('권장', 'for', '目安')} ~${p.ratedL}L${est(p, 'ratedL')} · ${p.watts}W${est(p, 'watts')} · ${outletTxt}`);
      return `
        <button type="button" class="choice-card ${cur.id === p.id ? 'active' : ''}" data-air-pump="${p.id}">
          <span class="choice-title">${cur.id === p.id && p.id !== 'none' ? '✅ ' : ''}${loc(p.name)}</span>
          <span class="choice-meta">${meta}</span>
          ${p.desc ? `<span class="choice-meta">${loc(p.desc)}</span>` : ''}
          ${fit ? `<span class="choice-meta"><span class="compat-badge ${fit.level}">${fit.text}</span></span>` : ''}
        </button>`;
    };
    return `
      <div class="section-block">
        <div class="section-label">
          <span>${L('🫧 기포기 (에어펌프)', '🫧 Air Pump', '🫧 エアポンプ')}</span>
          <span>${cur.id === 'none' ? L('없음', 'None', 'なし') : `O₂ +${aerationO2Of(cur, state.computed.netL)} mg/L`}</span>
        </div>
        ${cur.id !== 'none' ? `<div class="gear-slider"><span>🫧 ${L('수조 속 기포 출수구', 'Air outlet in the tank', '水槽内のエア吐出口')}</span>
          <div class="grid-2">
            <button type="button" class="btn btn-sm ${state.airStone !== 'bar' ? 'active' : ''}" data-air-stone="round">⚪ ${L('둥근 기포석', 'Round air stone', '丸型エアストーン')}</button>
            <button type="button" class="btn btn-sm ${state.airStone === 'bar' ? 'active' : ''}" data-air-stone="bar">▬ ${L('바형 기포석 (에어커튼)', 'Bar air stone (air curtain)', 'バー型エアストーン（エアカーテン）')}</button>
          </div></div>` : ''}
        <div class="grid-2">${SJ.gearVisible('air', AIR_PUMPS.filter(p => p.kind !== 'blower'), (p) => p.id === 'none' ? 1 : (airPumpFit(p)?.level === 'ok' ? 0 : 2)).map(card).join('')}</div>
        ${SJ.gearMoreBtn('air', AIR_PUMPS.filter(p => p.kind !== 'blower').length)}
        ${state.gearShowAll?.air || cur.kind === 'blower' ? `<div class="section-label" style="margin-top:6px;">
          <span>${L('🌀 브로와 (리니어 블로어)', '🌀 Linear Air Blowers', '🌀 ブロワー（リニア）')}</span>
          <span class="gauge-hint">${L('대형항·여러 수조 분기용', 'Big tanks / fish rooms', '大型・多水槽向け')}</span>
        </div>
        <div class="grid-2">${AIR_PUMPS.filter(p => p.kind === 'blower').map(card).join('')}</div>` : ''}
        ${cur.maint ? `<div class="need-item"><span>🛠 ${L('관리 주기: 3개월마다 흡입구(필터) 청소 · 1~2년마다 내부 챔버(다이어프램) 교체 · 전원 단상 220V/60Hz', 'Care: clean the intake filter every 3 months · replace the diaphragm chamber every 1–2 years · 220V/60Hz', '手入れ：3か月ごとに吸気口清掃・1〜2年ごとにチャンバー交換・単相220V/60Hz')}</span></div>` : ''}
        ${cur.kind === 'blower' ? `<div class="need-item"><span>${L('브로와는 분배기(에어 매니폴드)로 여러 수조·스펀지 여과기에 나눠 쓰는 장비입니다. 한 수조에만 쓰면 콕으로 유량을 줄이고, 본체는 수면보다 높게 두거나 역류방지 밸브를 다세요.', 'Blowers feed several tanks or sponge filters through a manifold. On a single tank, throttle with valves and keep the unit above the waterline or fit a check valve.', 'ブロワーは分岐管で複数水槽やスポンジろ過へ分配する機器です。単独水槽ではコックで絞り、本体は水面より高く置くか逆流防止弁を付けてください。')}</span></div>` : ''}
        ${cur.id !== 'none' && state.co2Mode !== 'none' ? `<div class="need-item warn"><span>${L('CO₂ 공급 중에는 기포가 CO₂를 날려 이탄 효율이 떨어집니다 → 소등 시간에만 기포기를 켜는 것을 권장', 'Bubbles strip CO₂ — run the air pump only while the lights are off', 'エアがCO₂を飛ばします → 消灯中のみ稼働推奨')}</span></div>` : ''}
        <div class="gauge-hint">${L('※ (추정) 표시는 제조사 수치를 찾지 못해 모델명·동급 제품으로 어림한 값입니다. 브로와 토출량은 정격 압력 기준이며, 권장 수조 용량은 토출량으로 환산한 참고치입니다. 스펀지 여과기 개수는 개당 약 1.3L/분 기준입니다.', '※ (est.) = estimated where no maker figure was found. Blower airflow is at rated pressure; the tank volume is a rough conversion from airflow.', '※（推定）はメーカー公表値が見つからず推定した値。ブロワーの吐出量は定格圧力時、水槽容量は吐出量からの目安です。')}</div>
      </div>`;
  }

  function bestAirPumpFor(netL) {
    return AIR_PUMPS.filter(p => p.id !== 'none' && p.kind !== 'blower' && p.ratedL >= netL).sort((a, b) => a.watts - b.watts || a.ratedL - b.ratedL)[0]
      || AIR_PUMPS.filter(p => p.kind === 'blower' && p.ratedL >= netL).sort((a, b) => a.watts - b.watts || a.ratedL - b.ratedL)[0]
      || AIR_PUMPS.filter(p => p.id !== 'none').sort((a, b) => b.ratedL - a.ratedL)[0]
      || null;
  }

  function renderGearGaps() {
    const el = document.getElementById('gearGapList');
    if (el) el.innerHTML = renderNeedList(getTankGearGaps());
  }
  const lampMissing = () => state.lightId === 'off' && (!state.baskLampId || state.baskLampId === 'none');
  // who would be worse off after a change of substrate, apart from the ones it is meant for ('' = nobody)
  function substrateHarm(g) {
    if (g.action?.kind !== 'substrate' || g.level === 'bad') return '';
    const before = residentIssues();
    return harmText(dryRun(() => setGear('substrate', g.action.id), () => {
      const after = residentIssues(), helped = new Set([...before].filter(([k]) => !after.has(k)).map(([, v]) => v.id));
      return newIssues(before, after).filter(v => !helped.has(v.id));
    }));
  }
  // what "fix all" can put right; a tank with no lamp at all gets a plain one too (withLamp)
  function fixableGearGaps(withLamp) {
    const gaps = getTankGearGaps().filter(g => g && g.action && g.action.kind && g.action.id && !substrateHarm(g));   // that swap stays a button of its own, with its warning
    if (withLamp && lampMissing() && !gaps.some(g => g.action.kind === 'light')) gaps.push({ level: 'info', text: L('조명 없음 → 일반 LED', 'No light → standard LED', '照明なし → 標準LED'), action: { kind: 'light', id: 'basic_led' } });
    return gaps;
  }
  function autoFixAllGearGaps() {
    const appliedList = [];
    const seen = new Set();
    let checkpointed = false;
    const KIND_ORDER = { swap_topper: 0, dock: 0, water: 1, substrate: 2, filter: 3, heater: 4, cooler: 5, bask: 6, light: 7, bright: 7, air: 8, co2: 9 };
    const recordApplied = (kind, label) => {
      if (kind !== 'filter' && kind !== 'dock') {
        const prevIdx = appliedList.findIndex(x => x.kind === kind);
        if (prevIdx >= 0) { appliedList[prevIdx].label = label; return; }
      }
      appliedList.push({ kind, label });
    };
    for (let pass = 0; pass < 4; pass++) {
      const gaps = fixableGearGaps(state.guided)
        .sort((a, b) => (KIND_ORDER[a.action.kind] ?? 99) - (KIND_ORDER[b.action.kind] ?? 99));
      if (!gaps.length) break;
      if (!checkpointed) { try { SJ.historyCheckpoint?.(); } catch (_) {} checkpointed = true; }
      let passCount = 0;
      for (const g of gaps) {
        const key = `${g.action.kind}:${g.action.id}`;
        if (seen.has(key)) continue;
        seen.add(key);
        if (g.action.kind === 'filter') {
          const f = FILTERS.find(x => x.id === g.action.id);
          if (f && !state.selectedFilterIds.includes(f.id)) {
            state.selectedFilterIds.push(f.id);
            recordApplied('filter', loc(f.name).split(' (')[0].split('（')[0]);
            passCount++;
            calculateEcosystem();
            break; // re-evaluate bio/DO gaps with new filter before adding redundant bio filters or air pumps
          }
        } else if (g.action.kind === 'heater') {
          const h = HEATERS.find(x => x.id === g.action.id);
          if (h) {
            state.heaterId = h.id;
            if (h.cooling) state.coolerId = 'none';
            recordApplied('heater', loc(h.name).split(' (')[0].split('（')[0]);
            passCount++;
          }
        } else if (g.action.kind === 'cooler') {
          const cl = (COOLERS || []).find(x => x.id === g.action.id);
          if (cl) {
            state.coolerId = cl.id;
            const curH = getHeater();
            const stockRanges = Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0).map(([sid]) => SPECIES.find(x => x.id === sid)?.temp).filter(Array.isArray);
            const minMaxT = stockRanges.length ? Math.min(...stockRanges.map(r => r[1])) : Infinity;
            const maxMinT = stockRanges.length ? Math.max(...stockRanges.map(r => r[0])) : 0;
            if (curH.cooling) state.heaterId = 'none';
            else if (curH.watts > 0 && curH.target > minMaxT) {
              const lowerH = maxMinT >= 22 ? HEATERS.filter(h => !h.cooling && h.watts > 0 && h.target <= minMaxT).sort((a, b) => b.target - a.target)[0] : null;
              state.heaterId = lowerH ? lowerH.id : 'none';
            }
            recordApplied('cooler', loc(cl.name).split(' (')[0].split('（')[0]); passCount++;
          }
        } else if (g.action.kind === 'light') {
          const l = LIGHTS.find(x => x.id === g.action.id);
          if (l) {
            state.lightId = l.id; state.lightSpots = null;
            if (l.watts > 0 && state.plantItems.some(it => PLANTS.find(p => p.id === it.id)?.lightNeed?.ko === '고광')) {
              const needPct = Math.min(100, Math.ceil((Math.max(28, (state.computed?.netL || 55) * 0.56) / l.watts) * 100 / 5) * 5);
              state.lightBrightness = Math.max(state.lightBrightness ?? 80, needPct);
            }
            recordApplied('light', loc(l.name).split(' (')[0].split('（')[0]); passCount++;
          }
        } else if (g.action.kind === 'bright') {
          state.lightBrightness = Math.max(20, Math.min(100, Number(g.action.id) || 80));
          recordApplied('bright', L(`밝기 ${state.lightBrightness}%`, `Brightness ${state.lightBrightness}%`, `明るさ${state.lightBrightness}%`)); passCount++;
        } else if (g.action.kind === 'air') {
          const ap = AIR_PUMPS.find(x => x.id === g.action.id);
          if (ap) { state.airPumpId = ap.id; recordApplied('air', loc(ap.name).split(' (')[0].split('（')[0]); passCount++; }
        } else if (g.action.kind === 'co2') {
          state.co2Mode = g.action.id; recordApplied('co2', 'CO₂'); passCount++;
        } else if (g.action.kind === 'bask') {
          const b = BASK_LAMPS.find(x => x.id === g.action.id);
          if (b) { state.baskLampId = b.id; recordApplied('bask', loc(b.name).split(' (')[0].split('（')[0]); passCount++; }
        } else if (g.action.kind === 'substrate') {
          const sb = SUBSTRATES.find(x => x.id === g.action.id);
          if (sb) { state.substrateId = sb.id; if (sb.id !== 'bare' && !(state.substrateDepthCm > 0)) state.substrateDepthCm = 4; recordApplied('substrate', loc(sb.name).split(' (')[0].split('（')[0]); passCount++; }
        } else if (g.action.kind === 'dock') {
          const dk = HARDSCAPES.find(x => x.id === g.action.id);
          if (dk && !hasBaskSpot()) {
            state.hardscapeItems.push({ uid: nextUid('hs'), id: dk.id, size: 'M', nx: SJ.findFreeNx('hardscape', dk.id, 'M'), ny: (FLOAT_IDS.has(dk.id) || TOP_IDS.has(dk.id)) ? 0.15 : 0.85 });
            recordApplied('dock', loc(dk.name).split(' (')[0].split('（')[0]); passCount++;
            calculateEcosystem(); // recompute safeTurtleLevel immediately after adding dock so subsequent water/filter steps use updated level
          }
        } else if (g.action.kind === 'swap_topper') {
          const dk = HARDSCAPES.find(x => x.id === 'tt_topper');
          if (dk) {
            state.hardscapeItems = state.hardscapeItems.filter(it => !FLOAT_IDS.has(it.id));
            if (!state.hardscapeItems.some(it => TOP_IDS.has(it.id))) {
              state.hardscapeItems.push({ uid: nextUid('hs'), id: 'tt_topper', size: 'M', nx: SJ.findFreeNx('hardscape', 'tt_topper', 'M'), ny: 0.15 });
            }
            state.waterLevel = 0.8;
            recordApplied('swap_topper', loc(dk.name).split(' (')[0].split('（')[0]); passCount++;
            calculateEcosystem();
          }
        } else if (g.action.kind === 'water') {
          const lv = Math.max(0.4, Math.min(1, Number(g.action.id) || 0.8));
          state.waterLevel = lv;
          recordApplied('water', L(`수위 ${Math.round(lv * 100)}%`, `Water ${Math.round(lv * 100)}%`, `水位${Math.round(lv * 100)}%`)); passCount++;
          calculateEcosystem();
        } else {
          applyGearAction(g.action.kind, g.action.id);
          recordApplied(g.action.kind, g.action.kind); passCount++;
        }
      }
      if (!passCount) break;
      calculateEcosystem();
    }
    const applied = appliedList.map(x => x.label);
    // a substrate that would hurt someone else is left as it is, and said so
    const kept = getTankGearGaps().map(g => {
      const harm = g && g.action ? substrateHarm(g) : ''; if (!harm) return '';
      const nm = loc(SUBSTRATES.find(x => x.id === g.action.id).name).split(' (')[0].split('（')[0];
      return L('바닥재는 그대로 뒀어요 · ', 'Substrate left as it is · ', '底床はそのままにしました · ')
        + harm.replace('⚠️ 적용하면', `${nm}로 바꾸면`).replace('⚠️ Applying this', nm).replace('⚠️ 適用すると', `${nm}に変えると`);
    }).find(Boolean) || '';
    const leftText = () => [tempLeftText(), kept].filter(Boolean).join('\n');
    if (!applied.length) {
      const left = leftText();
      if (left) { showToast(left, 'warn'); return 0; }
      showToast(L('✅ 현재 수조에 부족한 장비가 없어요', '✅ No missing equipment detected', '✅ 不足している機材はありません'), 'ok');
      return 0;
    }
    SJ.recalcAndRenderAll(true);
    try { SJ.historyCheckpoint?.(); } catch (_) {}
    const left = leftText();
    showToast(L(`✨ 장비 자동 맞춤 ${left ? '적용' : '완료'} (${applied.join(' · ')}) · ↶로 되돌리기`, `✨ Auto-matched gear (${applied.join(' · ')}) · ↶ to undo`, `✨ 機材を自動調整しました（${applied.join('・')}）· ↶で戻す`) + (left ? '\n' + left : ''), left ? 'warn' : 'ok');
    return applied.length;
  }

  // what the animals here would say about another tank size: too short for someone, or full once everyone has grown
  function tankSizeFit(tp) {
    const stock = getOtherStock('');
    if (!stock.length) return [];
    const out = [], small = stock.map(o => ({ ...o, lv: widthFit(o.sp, tp.w) })).filter(o => o.lv);
    if (small.length) out.push([small.some(o => o.lv === 'bad') ? 'bad' : 'warn', L(`${joinNames(small.slice(0, 1))}${small.length > 1 ? ' 등' : ''}에게 작음`, `Small for ${joinNames(small.slice(0, 1))}${small.length > 1 ? ' etc.' : ''}`, `${joinNames(small.slice(0, 1))}${small.length > 1 ? 'など' : ''}には小さい`)]);
    const pct = tp.id === state.tankPresetId ? state.computed.stockingPctAdult : dryRun(() => { state.tankPresetId = tp.id; }, () => state.computed.stockingPctAdult);
    if (pct > 100) out.push(['warn', L(`다 자라면 과밀 ${pct}%`, `${pct}% stocked when grown`, `成長後 過密${pct}%`)]);
    return out;
  }

  // small drawing of a tank: front face to scale (w × h) with the depth shown as a receding top
  function tankThumbSVG(tp) {
    const k = 64 / Math.max(tp.w, tp.h * 1.4, 40);
    const fw = tp.w * k, fh = tp.h * k, dd = Math.min(16, tp.d * k * 0.35);
    const W = 92, H = 66, x = (W - fw - dd) / 2, y = H - fh - 4;
    return `<svg class="tank-thumb" viewBox="0 0 ${W} ${H}" aria-hidden="true">
      <path d="M${x} ${y} l${dd} ${-dd} h${fw} v${fh} l${-dd} ${dd}" fill="none" stroke="rgba(148,163,184,.5)" stroke-width="1"/>
      <line x1="${x + fw}" y1="${y}" x2="${x + fw + dd}" y2="${y - dd}" stroke="rgba(148,163,184,.5)" stroke-width="1"/>
      <rect x="${x}" y="${y}" width="${fw}" height="${fh}" rx="2" fill="rgba(56,189,248,.16)" stroke="#7dd3fc" stroke-width="1.4"/>
      <rect x="${x + 1}" y="${y + fh * 0.12}" width="${fw - 2}" height="${fh * 0.88 - 1}" fill="rgba(14,165,233,.28)"/>
      <rect x="${x + 1}" y="${y + fh - Math.max(3, fh * 0.12)}" width="${fw - 2}" height="${Math.max(3, fh * 0.12) - 1}" fill="rgba(180,140,90,.75)"/>
    </svg>`;
  }
  function renderTankSizeHTML() {
    const dims = getTankDims();
    const isEn = state.lang === 'en';
    const isJa = state.lang === 'ja';
    return `
      <div class="section-block">
        <div class="section-label">
          <span>${isEn ? 'Tank Dimensions' : (isJa ? '水槽サイズ選択' : '어항 규격 선택')}</span>
          <span>${isEn ? 'Net' : (isJa ? '実水量' : '실수량')} <b data-tank-netl="1">${fmtVol(state.computed.netL)}</b></span>
        </div>
        ${(() => {
          const cur = TANK_PRESETS.find(x => x.id === state.tankPresetId);
          const rawGrp = state.tankGroup || cur?.group || 'std';
          const grp = (rawGrp === 'custom' && state.tankPresetId !== 'custom') ? (cur?.group || 'std') : rawGrp;
          const groups = [['cube', L('🧊 큐브', '🧊 Cube', '🧊 キューブ')], ['std', L('▭ 표준(자)', '▭ Standard', '▭ 規格')], ['wide', L('⬛ 광폭', '⬛ Wide', '⬛ ワイド')], ['slim', L('▯ 슬림', '▯ Slim', '▯ スリム')], ['custom', L('✏️ 직접 입력', '✏️ Custom', '✏️ 自由入力')]];
          const note = { cube: L('가로·깊이가 같은 정사각 바닥 · 하이·초하이는 높이를 키워 유경초·물고기 상하 공간에 여유', 'Square footprint · high and super-high cubes add height for stem plants and vertical swimming room', '幅と奥行が同じ正方形 · ハイ・スーパーハイは高さを増やし有茎草や上下の遊泳スペースに余裕'),
            std: L('1자=30cm, 2자=60cm… 가장 흔한 직사각형 규격', '1 ja = 30 cm, 2 ja = 60 cm… the most common rectangular sizes', '1尺=30cm、2尺=60cm…最も一般的な長方形'),
            wide: L('깊이(앞뒤)가 넓어 레이아웃 원근감·거북이항에 유리', 'Extra front-to-back depth for perspective in layouts and for turtles', '奥行きが広くレイアウトの奥行き感やカメ水槽に有利'),
            slim: L('깊이가 얕아 좁은 선반·책상 위에 두기 좋음', 'Shallow depth for narrow shelves and desks', '奥行きが浅く狭い棚や机の上に置きやすい'),
            custom: L('가로·깊이·높이를 직접 입력', 'Enter width, depth and height yourself', '幅・奥行・高さを直接入力') }[grp];
          const sizes = TANK_PRESETS.filter(tp => tp.group === grp);
          return `<div class="filter-bar tank-pick">
              <label class="sr-only" for="selTankGroup">${L('수조 형태', 'Tank type', '水槽の形')}</label>
              <select id="selTankGroup" class="filter-select">${groups.map(([g, lb]) => `<option value="${g}" ${grp === g ? 'selected' : ''}>${lb}</option>`).join('')}</select>
            </div>
            <p class="choice-meta" style="margin:2px 0 8px">${note}${cur && cur.group !== grp ? ` · ${L('현재', 'Now', '現在')}: ${loc(cur.name)}` : ''}</p>
            ${grp === 'custom' ? '' : `<div class="grid-2 tank-cards">${sizes.map(tp => `
              <button type="button" class="choice-card tank-card ${state.tankPresetId === tp.id ? 'active' : ''}" data-tank-preset="${tp.id}">
                ${tankThumbSVG(tp)}
                <span class="choice-title">${state.tankPresetId === tp.id ? '✅ ' : ''}${loc(tp.name)}</span>
                <span class="choice-meta">${state.lang === 'en' ? `${Math.round(tp.w / 2.54)}×${Math.round(tp.d / 2.54)}×${Math.round(tp.h / 2.54)} in · ${fmtVol((tp.w * tp.d * tp.h) / 1000)}` : `${tp.w}×${tp.d}×${tp.h}cm · ${((tp.w * tp.d * tp.h) / 1000).toFixed(1)}L`}</span>
                ${tankSizeFit(tp).map(([lv, tx]) => `<span class="compat-badge ${lv}">${tx}</span>`).join('')}
              </button>`).join('')}</div>`}`;
        })()}
        ${state.tankPresetId === 'custom' ? `
          <div class="input-row" style="margin-top:6px;">
            <div class="field"><label>${isEn ? 'Width (cm)' : (isJa ? '幅 (cm)' : '가로 (cm)')} <small>20~200</small></label><input id="inpCustomW" type="number" min="20" max="200" value="${dims.w}"></div>
            <div class="field"><label>${isEn ? 'Depth (cm)' : (isJa ? '奥行 (cm)' : '세로/폭 (cm)')} <small>15~100</small></label><input id="inpCustomD" type="number" min="15" max="100" value="${dims.d}"></div>
            <div class="field"><label>${isEn ? 'Height (cm)' : (isJa ? '高さ (cm)' : '높이 (cm)')} <small>20~100</small></label><input id="inpCustomH" type="number" min="20" max="100" value="${dims.h}"></div>
          </div>
        ` : ''}
        <div class="section-label" style="font-size:11.5px;margin-top:10px;">
          <span>💧 ${L('수위 (물 채우는 높이 · 점프 방지 / 거북이항 조절)', 'Water level (jump guard / turtle tanks)', '水位（飛び出し防止・カメ水槽調整）')}</span>
          <span id="txtWaterLevel" data-water-level-txt="1">${Math.round((state.waterLevel ?? 1) * 100)}%</span>
        </div>
        <input id="rngWaterLevel" data-water-level-input="1" type="range" min="40" max="100" step="5" value="${Math.round((state.waterLevel ?? 1) * 100)}" aria-label="${L('수위', 'Water level', '水位')}">
        <div class="item-spec" style="margin-top:4px;">${L('물고기 수조는 보통 가득(100%), 거북이 수조는 육지를 물 위로 내고 탈출을 막으려고 60~75% 정도로 채워요.', 'Fish tanks are usually full; turtle tanks are often filled 60–75% so the land sits above water and turtles cannot climb out.', '魚の水槽は満水、カメの水槽は陸地を水上に出し脱走を防ぐため60〜75%程度。')}</div>
        ${typeof SJ.calcTankWeight === 'function' ? (() => { const wt = SJ.calcTankWeight(); return `<div class="shop-summary" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px;"><span>⚖️ ${L('만수 시 예상 총 무게', 'Est. filled weight', '満水時の予想総重量')}: <b data-tank-wt="1">${fmtKg(wt.totalKg)}</b></span><button type="button" class="btn btn-sm" data-tools-open="weight">${L('하중·받침대 확인 ›', 'Check load safety ›', '耐荷重チェック ›')}</button></div>`; })() : ''}
      </div>`;
  }

  // what the current livestock needs from the tank (shown under the size picker)
  function renderTankAdviceHTML() {
    const dims = getTankDims();
    const stock = Object.entries(state.stockCounts).filter(([, n]) => n > 0).map(([id]) => SPECIES.find(s => s.id === id)).filter(Boolean);
    const lines = [];
    if (stock.length) {
      const reqWOf = (s) => FISH_MIN_W[s.id] || Math.round(s.sizeCm * (isTurtleSp(s) ? 4 : 3.5));
      const big = stock.reduce((a, b) => (reqWOf(b) > reqWOf(a) ? b : a));
      const minW = reqWOf(big);
      const hasRecW = !!FISH_MIN_W[big.id];
      const lv = dims.w >= minW ? 'ok'
        : hasRecW ? (dims.w >= minW * 0.65 ? 'info' : (dims.w < minW * 0.45 ? 'bad' : 'warn'))
          : (dims.w < minW * 0.7 ? 'bad' : 'warn');
      lines.push([lv, L(`지금 생물 중 공간 요구가 가장 큰 ${loc(big.name).split(' (')[0]}(${big.sizeCm}cm) 기준 가로 ${minW}cm 이상 권장 · 현재 ${dims.w}cm`, `Most space-demanding resident ${loc(big.name).split(' (')[0]} (${big.sizeCm}cm) → ${minW}cm+ wide recommended · now ${dims.w}cm`, `最もスペースが必要な ${loc(big.name).split('（')[0]}（${big.sizeCm}cm）基準で幅${minW}cm以上推奨・現在${dims.w}cm`)]);
    }
    const sl = stockLevel();
    lines.push([{ bad: 'bad', warn: 'warn', full: 'info' }[sl.lv] || 'ok', `${sl.lv === 'ok' ? '' : sl.label + ' · '}` + L(`생물 수용률 ${stockingText()} (${state.computed.totalAnimals}마리)`, `Stocking ${stockingText()} (${state.computed.totalAnimals} animal${state.computed.totalAnimals === 1 ? '' : 's'})`, `収容率 ${stockingText()}（${state.computed.totalAnimals}匹）`)]);
    lines.push(['info', L('수조를 바꿔도 수초·구조물 위치는 비율대로 유지되고, 바닥재 필요량은 바닥재 탭에서 다시 계산돼요.', 'Changing the tank keeps plant/hardscape positions proportionally; substrate amounts update in the Substrate tab.', '水槽を変えても配置は比率で維持され、底床量は底床タブで再計算されます。')]);
    return `<div class="section-block tank-advice">${lines.map(([lv, tx]) => `<div class="compat-reason ${lv}">• ${tx}</div>`).join('')}</div>`;
  }

  // 📐 detail: at-a-glance summary of the whole setup
  function renderTankOverviewHTML() {
    const dims = getTankDims();
    const c = state.computed;
    const sub = getSubstrate();
    const short = (o) => loc(o?.name).split(' (')[0].split('（')[0];
    const filters = state.selectedFilterIds.map(id => short(FILTERS.find(f => f.id === id))).join(' + ') || L('없음', 'None', 'なし');
    const htObj = HEATERS.find(h => h.id === state.heaterId);
    const heater = loc(htObj?.name);
    const cooler = htObj?.cooling ? L('칠러 겸용', 'Built-in chiller', 'クーラー兼用') : (loc((SJ.COOLERS || []).find(cl => cl.id === (state.coolerId || 'none'))?.name) || L('없음', 'None', 'なし'));
    const light = state.lightId === 'off' ? L('없음', 'None', 'なし') : `${short(LIGHTS.find(l => l.id === state.lightId))} · ${state.lightBrightness}%`;
    const co2 = { none: L('없음', 'None', 'なし'), diy: L('자작', 'DIY', '発酵式'), pressurized: L('고압', 'Pressurised', '添加式') }[state.co2Mode] + (state.co2Mode !== 'none' ? ` · ${state.co2Bps} bps` : '');
    const air = state.airPumpId === 'none' ? L('없음', 'None', 'なし') : short(AIR_PUMPS.find(a => a.id === state.airPumpId));
    const wave = state.wavePumpId && state.wavePumpId !== 'none' ? short(WAVE_PUMPS.find(w => w.id === state.wavePumpId)) : '';
    const bask = state.baskLampId && state.baskLampId !== 'none' ? short(BASK_LAMPS.find(b => b.id === state.baskLampId)) : '';
    const group = (arr) => { const m = {}; arr.forEach(it => { m[it.id] = (m[it.id] || 0) + 1; }); return Object.entries(m); };
    const chip = (kind, id, name, n) => `<span class="ov-chip"><canvas class="pa-thumb" width="102" height="81" data-thumb-kind="${kind}" data-thumb-id="${id}"></canvas>${name}${n > 1 || kind === 'fish' ? ` <small>×${n}</small>` : ''}${kind === 'fish' ? (() => { const c = SJ.sexCounts(id); return ` <small class="ov-sex"><span class="sx-m">♂${c.m}</span> <span class="sx-f">♀${c.f}</span>${c.fry ? ` · 🐣${c.fry}` : ''}</small>`; })() : ''}</span>`;
    const hard = group(state.hardscapeItems).map(([id, n]) => chip('hardscape', id, short(HARDSCAPES.find(h => h.id === id)), n)).join('');
    const plants = group(state.plantItems).map(([id, n]) => chip('plant', id, short(PLANTS.find(p => p.id === id)), n)).join('');
    const fish = Object.entries(state.stockCounts).filter(([, n]) => n > 0).map(([id, n]) => chip('fish', id, short(SPECIES.find(s => s.id === id)), n)).join('');
    const none = (t) => `<span class="ov-none">${t}</span>`;
    const nPlants = state.plantItems.length, nHard = state.hardscapeItems.length;
    return `<div class="ov-box">
      <div class="ov-title">${L('🗂️ 현재 수조 세팅 요약', '🗂️ Current setup at a glance', '🗂️ 現在の水槽セット概要')}</div>
      <div class="ov-grid">
        <div><span>📏 ${L('수조', 'Tank', '水槽')}</span><b>${dims.w}×${dims.d}×${dims.h}cm · ${fmtVol(c.netL)}</b></div>
        <div><span>🟫 ${L('바닥재', 'Substrate', '底床')}</span><b>${sub.id === 'bare' ? L('없음', 'None', 'なし') : `${short(sub)} ${state.substrateDepthCm}cm`}</b></div>
        <div><span>🧽 ${L('여과기', 'Filter', 'ろ過器')}</span><b>${filters}</b></div>
        <div><span>🌡️ ${L('히터', 'Heater', 'ヒーター')}</span><b>${heater}</b></div>
        <div><span>❄️ ${L('냉각기', 'Cooler', 'クーラー')}</span><b>${cooler}</b></div>
        <div><span>💡 ${L('조명', 'Light', '照明')}</span><b>${light}</b></div>
        <div><span>🫧 CO₂</span><b>${co2}</b></div>
        <div><span>💨 ${L('기포기', 'Air pump', 'エアポンプ')}</span><b>${air}</b></div>
        ${wave ? `<div><span>🌊 ${L('수류모터', 'Wave pump', '水流ポンプ')}</span><b>${wave}</b></div>` : ''}
        ${bask ? `<div><span>☀️ ${L('일광욕등', 'Basking lamp', 'バスキング')}</span><b>${bask}</b></div>` : ''}
        <div><span>🧪 ${L('액비', 'Fertiliser', '液肥')}</span><b>${state.liquidFert ? 'ON' : 'OFF'}</b></div>
      </div>
      <div class="ov-sec">🪨 ${L(`구조물 ${nHard}개`, `Hardscape ${nHard}`, `レイアウト素材 ${nHard}`)}</div>
      <div class="ov-chips">${hard || none(L('없음', 'None', 'なし'))}</div>
      <div class="ov-sec">🌿 ${L(`수초 ${nPlants}포기`, `Plants ${nPlants}`, `水草 ${nPlants}株`)}</div>
      <div class="ov-chips">${plants || none(L('없음', 'None', 'なし'))}</div>
      <div class="ov-sec">🐟 ${L(`생물 ${c.totalAnimals}마리`, `Livestock ${c.totalAnimals}`, `生体 ${c.totalAnimals}匹`)} · ${L('수용률', 'stocking', '収容率')} ${stockingText(c)}</div>
      <div class="ov-chips">${fish || none(L('아직 없음', 'None yet', 'まだいません'))}</div>
      <div class="ov-actions">
        <button type="button" class="btn btn-sm" data-ov-go="layout">🪴 ${L('레이아웃 변경', 'Change layout', 'レイアウト変更')}</button>
        <button type="button" class="btn btn-sm" data-ov-go="fish">🐟 ${L('생물 추가', 'Add livestock', '生体追加')}</button>
        <button type="button" class="btn btn-sm" data-list-open="1">🛒 ${L('준비물 목록', 'Shopping list', '必要なもの')}</button>
        <button type="button" class="btn btn-sm" data-slots-open="1">🐠 ${L('내 어항 슬롯', 'Tank slots', '水槽スロット')}</button>
        <button type="button" class="btn btn-sm" data-share-open="1">🔗 ${L('세팅 공유', 'Share setup', '設定を共有')}</button>
        <button type="button" class="btn btn-sm" data-summary-open="1">📋 ${L('텍스트 요약', 'Text summary', 'テキスト要約')}</button>
      </div>
    </div>`;
  }

  function renderTankSizeSection() {
    const el = document.getElementById('tankOverview');
    if (!el || !document.getElementById('tankInfoModal')?.classList.contains('open') && el.innerHTML) return;
    el.innerHTML = renderTankOverviewHTML();
    const pw = document.getElementById('powerBreakdown');
    if (pw) pw.innerHTML = SJ.renderPowerHTML();
    const pt = document.getElementById('txtPowerTitle');
    if (pt) pt.textContent = L('⚡ 전기세', '⚡ Electricity', '⚡ 電気代');
    SJ.drawAllThumbnails();
  }

  const SHOP_TABS = {
    layout: [
      { id: 'tank', label: () => L('📏 수조', '📏 Tank', '📏 水槽') },
      { id: 'substrate', label: () => L('🟫 바닥재', '🟫 Substrate', '🟫 底床') },
      { id: 'gear', label: () => L('⚙️ 장비', '⚙️ Gear', '⚙️ 機器') },
      { id: 'layout', label: () => L('🌿 수초·구조물', '🌿 Plants·Rocks', '🌿 水草·素材') }
    ],
    fish: []
  };

  // recommended setups: always above the layout tabs (not in the livestock shop, not while the step-by-step guide runs)
  function syncShopPreset() {
    const b = document.getElementById('btnShopPreset');
    if (!b) return;
    b.hidden = state.shopMode === 'fish' || !!state.guided;
    // once something is in the tank the invitation shrinks to one quiet line
    const started = (state.plantItems || []).length + (state.hardscapeItems || []).length > 0;
    b.classList.toggle('ps-slim', started);
    document.getElementById('txtShopPreset').textContent = started ? L('🎯 추천 세팅으로 바꾸기', '🎯 Switch to a recommended setup', '🎯 おすすめセットに変える') : L('🎯 처음이라 막막하다면? 열대어·토종어·비오톱·거북이항 추천 세팅으로 시작해 보세요', '🎯 Not sure where to start? Try a recommended setup by level', '🎯 何から始めるか迷ったら、経験別おすすめセットから');
    document.getElementById('txtShopPresetGo').textContent = L('보기 ›', 'Open ›', '見る ›');
  }
  function renderShopChrome() {
    const tabsEl = document.getElementById('shopTabs');
    const titleEl = document.getElementById('shopTitle');
    const noticeEl = document.getElementById('shopNotice');
    if (!tabsEl || !titleEl || !noticeEl) return;
    const tabs = SHOP_TABS[state.shopMode] || [];
    syncShopPreset();
    tabsEl.className = tabs.length ? `main-tabs cols-${tabs.length}` : '';
    tabsEl.innerHTML = tabs.map(tb => `<button type="button" class="tab-btn ${state.mainTab === tb.id ? 'active' : ''}" data-shop-tab="${tb.id}">${tb.label()}</button>`).join('');
    const tt = state.shopMode === 'fish'
      ? [L('🐟 생물 추가', '🐟 Add Livestock', '🐟 生体追加'), L('궁합 체크', 'Compatibility', '相性チェック')]
      : [L('🪴 레이아웃 변경', '🪴 Change Layout', '🪴 レイアウト変更'), L('용품 고르기', 'Pick Supplies', '用品選び')];
    titleEl.innerHTML = `${tt[0]}<span class="shop-title-tail"> · ${tt[1]}</span>`;   // narrow phones show the first part only
    document.body.classList.toggle('shop-fish', state.shopMode === 'fish');
    const swBtn = document.getElementById('btnShopSwitch');
    if (swBtn) {
      swBtn.textContent = state.shopMode === 'fish'
        ? L('🪴 레이아웃·장비 ›', '🪴 Layout & Gear ›', '🪴 レイアウト・機器 ›')
        : L('🐟 생물 추가 ›', '🐟 Add Livestock ›', '🐟 生体追加 ›');
    }
    if (state.shopMode === 'fish') {
      const c = state.computed;
      const gaps = getTankGearGaps().filter(g => g.level !== 'ok');
      const openTerm = noticeEl.querySelector('.term-pop')?.dataset.for;   // a meaning being read stays while the numbers change
      noticeEl.innerHTML = `
        <div class="shop-summary tank-line"><span class="tl-lead">${L('현재 수조', 'Current tank', '現在の水槽')}: </span>${L('수온', 'Water', '水温')} ${fmtTemp(c.temp)} · ${termWord('ph', 'pH')} ${c.ph} ${c.ph < 6.5 ? L('약산성', '(acidic)', '弱酸性') : c.ph > 7.5 ? L('약알칼리성', '(alkaline)', '弱アルカリ性') : L('중성', '(neutral)', '中性')} · ${termWord('flow', L(`여과 시간당 ${c.turnover}회`, `filter ${c.turnover}×/h`, `ろ過 毎時${c.turnover}回`))} · ${termWord('stock', L('수용률', 'Stocking', '収容率'))} ${stockingText(c)}${c.totalAnimals > 0 ? ` <b class="stk-${stockLevel(c).lv}">${stockLevel(c).label}</b>` : ''}<span class="tl-lead"> (${L(`${c.totalAnimals}마리`, `${c.totalAnimals}`, `${c.totalAnimals}匹`)})</span></div>
        ${renderTermHelp()}
        ${renderDangerList(stockDangers())}
        ${renderNeedList(gaps)}`;
      if (openTerm) { const w = noticeEl.querySelector(`[data-term="${openTerm}"]`); if (w) toggleTerm(w); }
    } else {
      noticeEl.innerHTML = '';
    }
    renderGuide();
  }

  // ---- "build my own" step guide: tank → substrate → equipment → plants & hardscape → livestock ----
  const GUIDE_STEPS = [
    { mode: 'layout', tab: 'tank', label: () => L('수조', 'Tank', '水槽'), next: () => L('수조 크기·수위를 정했으면 바닥재를 골라요', 'Tank and water level set? Pick a substrate next', '水槽と水位が決まったら底床を選びましょう') },
    { mode: 'layout', tab: 'substrate', label: () => L('바닥재', 'Substrate', '底床'), next: () => L('여과기·히터·조명 같은 장비를 골라요', 'Choose a filter, heater and light', 'ろ過器・ヒーター・照明を選びましょう') },
    { mode: 'layout', tab: 'gear', label: () => L('장비', 'Gear', '機器'), next: () => L('유목·돌·수초로 레이아웃을 꾸며요', 'Decorate with wood, stones and plants', '流木・石・水草でレイアウトを作りましょう') },
    { mode: 'layout', tab: 'layout', label: () => L('수초·구조물', 'Plants·Rocks', '水草·素材'), next: () => L('궁합을 확인하며 생물을 들여요', 'Add livestock with compatibility checks', '相性を確かめながら生体を入れましょう') },
    { mode: 'fish', tab: 'fish', label: () => L('생물', 'Livestock', '生体'), next: () => '' }
  ];
  function guideIndex() {
    return GUIDE_STEPS.findIndex(st => st.mode === state.shopMode && st.tab === state.mainTab);
  }
  // "stocking" in one wording everywhere: as the animals are now and, where it differs, once they are full-grown
  function stockingText(c = state.computed) {
    const now = c.stockingPct, ad = c.stockingPctAdult;
    return ad - now >= 5 ? L(`지금 ${now}% · 다 자라면 ${ad}%`, `${now}% now · ${ad}% full-grown`, `今 ${now}%・成長後 ${ad}%`) : `${now}%`;
  }
  // how full the tank is, in one scale everywhere: up to 80% there is room (what the guide's tables aim at), up to 100% it is about full, over that overcrowded.
  // Judged full-grown: "31% now" looked roomy in a tank its own young would outgrow
  function stockLevel(c = state.computed) {
    const now = Number(c.stockingPct) || 0, ad = Math.max(now, Number(c.stockingPctAdult) || 0);
    if (now > 100) return { lv: 'bad', label: L('과밀', 'overcrowded', '過密') };
    if (ad > 100) return { lv: 'warn', label: L('다 자라면 과밀', 'overcrowded when grown', '成長後は過密') };
    if (ad > 80) return { lv: 'full', label: L('거의 참', 'about full', 'ほぼ満杯') };
    return { lv: 'ok', label: L('여유', 'roomy', '余裕あり') };
  }
  const stockScaleText = () => L('80%까지 여유 · 100%까지 거의 참 · 넘으면 과밀', 'to 80% roomy · to 100% about full · above: overcrowded', '80%まで余裕・100%までほぼ満杯・超えると過密');
  // the words on these screens in plain language, folded away right where they appear. It stays as the visitor left it when the line is redrawn
  let termsOpen = false;
  const termRows = () => [
      [L('수용률', 'Stocking', '収容率'), L('물의 양과 여과기가 감당할 수 있는 물고기 양 중 지금 찬 비율이에요. ', 'How much of what the water and filter can carry is in use. ', '水量とろ過器が支えられる量のうち、今使っている割合です。') + stockScaleText() + L('. 어린 물고기는 자라므로 다 자랐을 때로 판단해요.', '. Judged full-grown, since young fish grow.', '。幼魚は育つので成長後で判断します。')],
      ['pH', L('물이 산성인지 알칼리성인지예요. 7이 중성이고, 대부분의 열대어는 6.5~7.5에서 잘 지내요.', 'Acidic or alkaline. 7 is neutral; most tropical fish do well at 6.5–7.5.', '酸性かアルカリ性か。7が中性で、多くの熱帯魚は6.5〜7.5で元気です。')],
      ['GH · KH', L('GH는 물속 칼슘·마그네슘 양(물의 세기), KH는 pH가 갑자기 변하지 않게 잡아 주는 힘이에요.', 'GH is the calcium and magnesium in the water (hardness); KH keeps the pH from swinging.', 'GHは水中のカルシウム・マグネシウム量（硬さ）、KHはpHの急変を抑える力です。')],
      [L('여과 시간당 N회', 'Filter N×/h', 'ろ過 毎時N回'), L('어항 물이 한 시간에 여과기를 몇 번 지나가는지예요. 보통 4~10회가 알맞아요.', 'How many times an hour the tank\'s water passes the filter. 4–10 suits most tanks.', '水槽の水が1時間に何回ろ過器を通るか。普通は4〜10回が目安です。')],
      [L('암모니아(NH₃) · 아질산(NO₂)', 'Ammonia (NH₃) · Nitrite (NO₂)', 'アンモニア(NH₃)・亜硝酸(NO₂)'), L('먹이 찌꺼기와 배설물에서 나오는 독이에요. 둘 다 0이어야 안전해요.', 'Poisons from waste and leftover food. Both should be 0.', '餌の残りやフンから出る毒です。どちらも0が安全です。')],
      [L('질산염(NO₃)', 'Nitrate (NO₃)', '硝酸塩(NO₃)'), L('박테리아가 독을 분해하고 남은 것이에요. 환수로 줄이고 40 아래로 지켜 주세요.', 'What is left once bacteria break the poisons down. Water changes lower it; keep it under 40.', 'バクテリアが毒を分解した残りです。換水で減らし、40未満を保ちます。')],
      [L('물잡이', 'Cycling', '立ち上げ'), L('그 박테리아가 여과기에 자리 잡도록 물고기를 넣기 전에 3~5주 기다리는 일이에요.', 'Waiting 3–5 weeks before adding fish while those bacteria settle in the filter.', 'そのバクテリアがろ過器に定着するまで、魚を入れる前に3〜5週間待つことです。')]
    ];
  const TERM_KEYS = ['stock', 'ph', 'gh', 'flow', 'n', 'no3', 'cycle'];   // in the order of the rows above
  const termWord = (k, text) => `<button type="button" class="term-w" data-term="${k}">${text}</button>`;
  // a tap on a word: its meaning opens right under the line it stands in; a second tap, or another word, closes it
  function toggleTerm(el) {
    const host = el.closest('.shop-summary, .kpi-card, .report-chem, .chem-row') || el.parentElement, old = document.querySelector('.term-pop'), same = old && old.dataset.for === el.dataset.term && old.previousElementSibling === host;
    old?.remove(); if (same) return;
    const row = termRows()[TERM_KEYS.indexOf(el.dataset.term)]; if (!row) return;
    const p = document.createElement('div'); p.className = 'term-pop'; p.setAttribute('role', 'note'); p.dataset.for = el.dataset.term;
    const b = document.createElement('b'); b.textContent = row[0]; p.append(b, ' ' + row[1]); host.after(p);
  }
  document.addEventListener?.('click', (e) => { const w = e.target?.closest?.('[data-term]'); if (w) toggleTerm(w); });
  document.addEventListener?.('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target?.matches?.('[data-term]:not(button)')) { e.preventDefault(); toggleTerm(e.target); } });
  function renderTermHelp() {
    const rows = termRows();
    return `<details class="term-help"${termsOpen ? ' open' : ''}><summary>❓ ${L('용어·기준 쉽게 보기', 'What do these mean?', '用語と目安をやさしく')}</summary><dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></details>`;
  }
  document.addEventListener?.('toggle', (e) => { if (e.target?.classList?.contains('term-help') && e.target.isConnected) termsOpen = e.target.open; }, true);
  // the step to carry on from: the one after the last that has something in it
  function guideResumeStep() {
    const has = [true, state.substrateId !== 'bare', state.selectedFilterIds.length > 0, state.hardscapeItems.length + state.plantItems.length > 0];
    return Math.min(GUIDE_STEPS.length - 1, has.lastIndexOf(true) + 1);
  }
  // with no lamp chosen yet the tank is still shown bright while it is being set up, so what goes in can be seen (nothing in the numbers changes)
  const tankShownLit = () => !!state.computed.isLightActuallyOn || (state.lightId === 'off' && !state.nightMode && (state.view === 'shop' || SJ.isTankEmpty()));
  // the gear a tank cannot do without that is still not chosen, for the last step of the guide
  const guideMissing = () => [
    !state.selectedFilterIds.length && { step: 'filter', label: L('여과기', 'filter', 'ろ過器') },
    lampMissing() && { step: 'light', label: L('조명', 'light', '照明') }
  ].filter(Boolean);
  const missingText = (list) => list.map(m => m.label).join(L('·', ' and ', '・'));
  function openGearFor(step) { state.guided = true; state.gearStep = step; openShop('layout', 'gear'); }
  function renderGuide() {
    syncShopPreset();
    const stepsEl = document.getElementById('guideSteps');
    const nextEl = document.getElementById('guideNext');
    if (!stepsEl || !nextEl) return;
    // the "next" button always leads through tank → substrate → gear → plants → livestock; the numbered bar only shows in guided mode
    const idx = guideIndex();
    if (idx < 0) { stepsEl.hidden = true; nextEl.hidden = true; return; }
    const gearMid = state.mainTab === 'gear' && (() => { const vis = SJ.gearStepList(SJ.gearShowBask()); return vis.findIndex(g => g.id === state.gearStep) < vis.length - 1; })();
    const nums = ['①', '②', '③', '④', '⑤'];
    // a tick means that step really has something in it, not just that it was passed (there is always a tank; its step counts once passed)
    const has = [idx > 0, state.substrateId !== 'bare', state.selectedFilterIds.length > 0, state.hardscapeItems.length + state.plantItems.length > 0, Object.values(state.stockCounts).some(n => n > 0)];
    stepsEl.innerHTML = GUIDE_STEPS.map((st, i) => `${i ? '<span class="gs-arrow">→</span>' : ''}<button type="button" class="gs ${i === idx ? 'cur' : (has[i] ? 'done' : '')}" data-guide-go="${i}">${i !== idx && has[i] ? '✓' : nums[i]} ${st.label()}</button>`).join('')
      + `<button type="button" class="gs-off" data-guide-off="1">${L('안내 끄기', 'Hide steps', '案内を閉じる')}</button>`;
    const last = idx === GUIDE_STEPS.length - 1;
    nextEl.innerHTML = last
      ? (document.body.classList.contains('sh-on') ? `<button type="button" data-guide-done="1">✓ ${L('완성! 내 어항 보기', 'Done! See my tank', '完成！マイ水槽を見る')}<small>${L('홈에서 완성된 어항을 감상해요', 'Enjoy the finished tank at home', 'ホームで完成した水槽を楽しめます')}</small></button>`
      : `<button type="button" data-guide-done="1">✓ ${L('완성! 홈에서 시뮬레이션 보기', 'Done! See the simulation', '完成！ホームでシミュレーションを見る')}<small>${L('시간을 넘기며 수질·이끼 변화를 확인해요', 'Advance time to watch water quality and algae', '時間を進めて水質やコケの変化を確かめましょう')}</small></button>`)
      : `<button type="button" data-guide-go="${idx + 1}">${L('다음', 'Next', '次へ')}: ${nums[idx + 1]} ${GUIDE_STEPS[idx + 1].label()} →<small>${GUIDE_STEPS[idx].next()}</small></button>`;
    const miss = last ? guideMissing() : [];
    if (miss.length) nextEl.innerHTML = `<button type="button" data-guide-gear="${miss[0].step}">⚙️ ${L(`${missingText(miss)} 고르러 가기`, `Choose a ${missingText(miss)}`, `${missingText(miss)}を選ぶ`)} →<small>${miss[0].step === 'filter' ? L('여과기가 없으면 생물이 오래 살기 어려워요', 'Without a filter animals do not do well for long', 'ろ過器がないと生体は長く生きにくいです') : L('조명이 없으면 홈에서 수조가 어둡게 보여요', 'Without a light the tank looks dark at home', '照明がないとホームで水槽が暗く見えます')}</small></button><button type="button" class="skip" data-guide-done="1">${L('그대로 홈에서 보기', 'See it at home as it is', 'このままホームで見る')}</button>`;
    if (gearMid) nextEl.innerHTML = `<button type="button" class="skip" data-guide-go="${idx + 1}">${L('나머지 장비는 건너뛰기', 'Skip the rest of the gear', '残りの器具はあとで')} → ${nums[idx + 1]} ${GUIDE_STEPS[idx + 1].label()}</button>`;
    stepsEl.hidden = !state.guided; nextEl.hidden = gearMid && !state.guided;
  }
  function handleGuideClick(e) {
    const go = e.target.closest('[data-guide-go]');
    if (go) {
      const st = GUIDE_STEPS[+go.dataset.guideGo];
      if (!st) return;
      if (st.tab === 'tank' && !state.tankGroup) state.tankGroup = TANK_PRESETS.find(t => t.id === state.tankPresetId)?.group || 'std';
      openShop(st.mode, st.tab);
      return;
    }
    const gear = e.target.closest('[data-guide-gear]');
    if (gear) { openGearFor(gear.dataset.guideGear); return; }
    if (e.target.closest('[data-guide-off]')) { SJ.easyOver?.(); state.guided = false; renderGuide(); return; }
    if (e.target.closest('[data-guide-done]')) {
      SJ.easyOver?.();   // the tank is done: from here the lists show everything again
      state.guided = false;
      goHome();
      const miss = guideMissing();
      if (miss.length) {   // not finished: say what is missing instead of celebrating
        showToast(L(`⚙️ ${missingText(miss)}${miss[miss.length - 1].step === 'light' ? '이' : '가'} 아직 없어요. 고르면 완성돼요`, `⚙️ Still no ${miss.map(m => m.label).join(' or ')}. Choose one to finish`, `⚙️ ${missingText(miss)}がまだありません。選ぶと完成です`), 'warn', { label: L('고르기', 'Choose', '選ぶ'), fn: () => openGearFor(miss[0].step) });
        return;
      }
      if (document.body.classList.contains('sh-on')) { showToast(L('🎉 어항이 완성됐어요!', '🎉 Your tank is ready!', '🎉 水槽が完成しました！')); return; }   // simple home: the simulation tools are put away, so nothing to point at
      showToast(L('🎉 완성! 🧪 시뮬레이션 → ⏱️ 시간(+1일)으로 수질 변화를 확인해 보세요', '🎉 Done! Open 🧪 Simulation → ⏱️ Time (+1 day) to watch water changes', '🎉 完成！🧪 シミュレーション → ⏱️ 時間(+1日)で水質の変化を確かめましょう'), 'ok', {
        label: L('⏱️ 시간 열기', '⏱️ Open Time', '⏱️ 時間を開く'),
        fn: () => { document.body.classList.add('tools-open'); window.__syncCompact?.(); openCarePanel('timeBar'); }
      });
    }
  }

  // ⏱️ time, 📅 preview and 💡 light panels under the tank: one open at a time (null closes them all)
  const CARE_PANELS = ['timeBar', 'previewBar', 'lightBar'];
  function openCarePanel(id) {
    const prevAct = id ? document.activeElement : null;
    CARE_PANELS.forEach(k => { const el = document.getElementById(k); if (el) { if (k === id && el.hidden && prevAct) el._prevFocus = prevAct; el.hidden = k !== id; } });
    if (id !== 'previewBar') state.previewDays = 0;
    if (id === 'previewBar') SJ.renderPreviewBar();
    // a stone or plant still picked: its dock (size, delete) lay over the panel on a phone. Opening a panel lets go of it (fullscreen keeps both: the panel is in the sheet there)
    if (id && !fsOn() && (state.selectedUid || state.selectedFishId || state._multi)) { state.selectedUid = null; state.selectedFishId = null; state.selectedFishKey = null; if (state._multi) { state._multi = false; state.groupUids = []; } SJ.renderSelectionBar?.(); }
    SJ.updateAllDisplays();
    // fullscreen: the panel opens at the foot of the care sheet, below its edge (only its title showed): bring it up
    { const el = id && document.getElementById(id), sb = el?.closest?.('.fs-sheet-body'); if (sb) sb.scrollTop = Math.max(0, el.offsetTop - 6); }
    if (id && isSplitLayout() && window.innerWidth < 1100) document.querySelector('.top-pinned-shell').scrollTop = 0;   // phone held sideways: the panel opens beside the tank, so show the tank
    else if (id && toolsLoose()) revealCare(document.getElementById(id));
  }
  // phones with the simulation tools open: the tools scroll with the page while the tank stays pinned (styles.css)
  const toolsLoose = () => { const sh = document.querySelector('.top-pinned-shell'); return !!sh && document.body.classList.contains('tools-open') && !document.body.classList.contains('tank-full') && getComputedStyle(sh).display === 'contents'; };
  function revealCare(el) {
    if (!el) return;
    const r = el.getBoundingClientRect(), top = pinnedHeight() + 6;
    const by = r.top < top ? r.top - top : Math.min(r.top - top, Math.max(0, r.bottom - window.innerHeight + 8));
    if (by) window.scrollBy({ top: by, behavior: 'auto' });
  }
  const isSplitLayout = () => window.matchMedia('(min-width: 1100px), (orientation: landscape) and (max-height: 520px) and (min-width: 560px)').matches;
  // how much of the window the pinned tank takes; with the simulation tools open on a phone only the tank and its row of buttons stay
  function pinnedHeight() {
    if (isSplitLayout()) return 0;
    const h = (q) => document.querySelector(q)?.offsetHeight || 0;
    return h('.top-pinned-shell') || h('.canvas-shell') + h('.view-tools');
  }
  // scroll so `el` sits just under the pinned tank (phones) or at the top (PC split layout)
  function scrollUnderPinned(el, smooth = true) {
    if (!el) return;
    if (fsScrollTo(el, smooth)) return;
    const y = el.getBoundingClientRect().top + window.scrollY - pinnedHeight() - 8;
    window.scrollTo({ top: Math.max(0, y), behavior: smooth ? 'smooth' : 'auto' });
  }
  function scrollToShopTop() {
    if (fsScrollTo(document.getElementById('shopView'), true)) return;
    const target = document.getElementById('shopView');
    const y = target.getBoundingClientRect().top + window.scrollY - pinnedHeight() - 8;
    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
  }

  // ---- ⛶ full-screen HUD: chips (time, water, health, light) · tank info card · dock tabs that open a sheet
  // The sheet borrows the real shop / care panels (moved in while open, put back on close), so nothing is duplicated.
  const FS_TABS = [
    { id: 'fish', ic: '🐟', label: () => L('생물', 'Livestock', '生体') },
    { id: 'plants', ic: '🌿', label: () => L('수초', 'Plants', '水草') },
    { id: 'decor', ic: '🪨', label: () => L('장식품', 'Decor', '装飾') },
    { id: 'substrate', ic: '🟫', label: () => L('바닥재', 'Substrate', '底床') },
    { id: 'gear', ic: '⚙️', label: () => L('장비', 'Gear', '機器') },
    { id: 'care', ic: '🧰', label: () => L('관리', 'Care', 'お世話') }
  ];
  SJ.fsTab = null;
  const fsMovedSheet = [], fsMovedHud = [];
  function fsMove(el, into, list) {
    if (!el || !into || el.parentNode === into) return;
    const ph = document.createComment('fs');
    el.parentNode.insertBefore(ph, el);
    into.appendChild(el);
    list.push([el, ph]);
  }
  function fsRestore(list) { list.splice(0).reverse().forEach(([el, ph]) => { if (ph.parentNode) { ph.parentNode.insertBefore(el, ph); ph.remove(); } }); }
  function fsOn() { const h = document.getElementById('fsHud'); return !!h && !h.hidden; }
  // scroll inside the sheet instead of the page (returns false when `el` is not in the open sheet)
  function fsScrollTo(el, smooth) {
    const sb = document.getElementById('fsSheetBody');
    if (!SJ.fsTab || !sb || !el || !sb.contains(el)) return false;
    let y = 0;
    for (let n = el; n && n !== sb; n = n.offsetParent) y += n.offsetTop;
    sb.scrollTo({ top: Math.max(0, y - 10), behavior: smooth ? 'smooth' : 'auto' });
    return true;
  }
  // sizes in CSS px of the turned-or-not shell; the tank is laid out in what is left (see get2DTankBounds)
  function fsLayout() {
    const hud = document.getElementById('fsHud');
    if (!fsOn()) { state._fsPad = null; return; }
    const W = hud.offsetWidth, H = hud.offsetHeight;
    if (!W || !H) return;
    const compact = H < 520 || W < 400;
    hud.classList.toggle('compact', compact);
    hud.classList.toggle('narrow', W < 600);
    const side = W >= 540 && W >= H * 1.25;   // (640 until r461: a 360×640 phone turned sideways is 638 wide inside its border, and its tank shrank to a thumbnail above a sheet across the whole screen)
    hud.classList.toggle('side', side);
    const tab = compact ? 46 : 56;
    // status + tank info in one always-open panel at the right — unless giving it that room would make the tank smaller than the chip line does (long tanks)
    let panel = W >= 600 && !(SJ.fsTab && side);
    if (panel && !(SJ.FS_FILL && !state._fsEdit && !SJ.fsTab && state.wiringMode === 'off')) {
      const bot0 = tab + 14, chipH = (compact ? 32 : 36) + 8;
      const fit = (w, h) => SJ.get2DTankBounds({ width: w, height: Math.max(40, h), _fsInner: true }).w;
      panel = fit(W - 210, H - 8 - bot0) >= fit(W, H - chipH - bot0) * 0.99;
    }
    hud.classList.toggle('panel', panel);
    const topH = document.getElementById('fsTop').offsetHeight || (compact ? 32 : 36);   // chips wrap to more rows on narrow phones
    hud._topH = document.getElementById('fsTop').offsetHeight;
    { const d = getTankDims(); hud._dimKey = `${d.w}|${d.h}|${getLight().style}|${state.baskLampId}|${state.hardscapeItems.some(it => it.id === 'tt_topper')}`; }
    hud.style.setProperty('--fs-toph', topH + 'px');
    const sheetW = Math.round(Math.min(440, Math.max(Math.min(300, W * 0.52), W * 0.44))), sheetH = Math.round(Math.min(560, H * 0.5));
    hud.style.setProperty('--fs-sheet-w', sheetW + 'px');
    hud.style.setProperty('--fs-sheet-h', sheetH + 'px');
    const idle = !document.getElementById('startOverlay').hidden;
    // wide screens (PCs, and phones in the sideways full-screen view): the tank runs down to the bottom edge and the dock floats over the sand, so the tank is as wide as it can be
    const viewing = !state._fsEdit && !SJ.fsTab;   // just watching: nothing is kept clear for the dock
    const roomy = viewing && SJ.FS_FILL && state.wiringMode === 'off';   // only the filled view runs under the dock; the whole tank stays clear of it
    hud.classList.toggle('roomy', W >= 600);
    state._fsPad = idle ? null : { H, top: panel ? 8 : topH + 8, bot: roomy ? 0 : tab + 14 + (SJ.fsTab && !side ? sheetH + 8 : 0), right: SJ.fsTab && side ? sheetW + 12 : (panel ? (document.getElementById('fsInfo').offsetWidth || 196) + 14 : 0), roomy, fill: SJ.FS_FILL && viewing && state.wiringMode === 'off' };
    hud.classList.toggle('viewing', viewing);
  }
  function fsInfoOpen() {
    if (state._fsInfo != null) return state._fsInfo;
    const h = document.getElementById('fsHud');
    return h.offsetWidth >= 900 && h.offsetHeight >= 560;
  }
  function renderFsHud() {
    if (!fsOn()) return;
    const hud = document.getElementById('fsHud');
    const idle = !document.getElementById('startOverlay').hidden;
    if (hud.classList.contains('idle') !== idle) { hud.classList.toggle('idle', idle); fsLayout(); }
    const set = (id, html) => { const el = document.getElementById(id); if (el._h !== html) { el._h = html; el.innerHTML = html; } };
    const c = state.computed || {};
    const tc = SJ.tankClock();
    const lv = (v, w, b) => v >= b ? 'bad' : (v >= w ? 'warn' : '');
    const dg = c.diagnostics || [];
    const nb = dg.filter(d => d.level === 'bad').length, nw = dg.filter(d => d.level === 'warn').length;
    const chem = state.ammonia >= 0.05 ? ['NH₃', state.ammonia.toFixed(2), lv(state.ammonia, 0.25, 1)]
      : (state.nitrite >= 0.05 ? ['NO₂', state.nitrite.toFixed(2), lv(state.nitrite, 0.25, 1)] : ['NO₃', Math.round(state.nitrate), lv(state.nitrate, 40, 80)]);
    const o2 = Number(c.dissolvedO2) || 0;
    const live = state.realTime && !SJ.isTankEmpty();
    const lightTxt = document.getElementById('lightStatusBadge').textContent || '💡';
    set('fsTop', `
      <button type="button" class="fs-chip fs-glass" data-fs-act="time" title="${L('시간', 'Time', '時間')}"><span class="rt-dot ${live ? '' : 'off'}"></span>Day ${tc.day} · ${String(tc.hh).padStart(2, '0')}:${String(tc.mm).padStart(2, '0')}</button>
      <button type="button" class="fs-chip fs-glass" data-fs-act="report"><span class="fs-hide-i">🌡️ </span><b>${state.lang === 'en' ? `${Math.round(c.temp * 9 / 5 + 32)}°F` : `${c.temp}°C`}</b></button>
      <button type="button" class="fs-chip fs-glass" data-fs-act="report">pH <b>${c.ph}</b></button>
      <button type="button" class="fs-chip fs-glass ${o2 && o2 < 5.5 ? 'warn' : ''}" data-fs-act="report"><span class="fs-hide-i">💧 </span>O₂ <b>${o2}</b><span class="fs-hide-n">mg/L</span></button>
      <button type="button" class="fs-chip fs-glass ${chem[2]}" data-fs-act="report">${chem[0]} <b>${chem[1]}</b></button>
      <button type="button" class="fs-chip fs-glass ${nb ? 'bad' : (nw ? 'warn' : 'ok')}" data-fs-act="report">${nb ? `🚨 ${L('위험', 'Alert', '危険')} ${nb}` : (nw ? `⚠️ ${L('주의', 'Check', '注意')} ${nw}` : `💚 ${L('건강함', 'Healthy', '良好')}`)}</button>
      <button type="button" class="fs-chip fs-glass" data-fs-act="light" title="${L('조명', 'Light', '照明')}">${(() => { const m = lightTxt.match(/^(\S+)\s+(.*)$/); return m ? `${m[1]} <span class="fs-hide-t">${m[2]}</span>` : lightTxt; })()}</button>`);
    // tank info card: counts by kind
    const g = { fish: 0, shrimp: 0, snail: 0, turtle: 0, axo: 0 };
    Object.entries(state.stockCounts || {}).forEach(([sid, n]) => {
      if (!(n > 0)) return;
      const sp = SPECIES.find(x => x.id === sid);
      const k = !sp ? 'fish' : sp.cat === 'turtle' ? 'turtle' : sp.cat === 'axolotl' ? 'axo' : sp.cat === 'shrimp' ? (sp.shape === 'snail' ? 'snail' : 'shrimp') : 'fish';
      g[k] += n;
    });
    const unit = L('마리', '', '匹');
    const kinds = [
      ['🐟 ' + L('물고기', 'Fish', '魚'), g.fish], ['🦐 ' + L('새우·가재', 'Shrimp', 'エビ'), g.shrimp], ['🐌 ' + L('달팽이', 'Snails', '貝'), g.snail],
      ['🐢 ' + L('거북이', 'Turtles', 'カメ'), g.turtle], ['🦎 ' + L('우파루파', 'Axolotls', 'ウパ'), g.axo]
    ].filter(r => r[1] > 0);
    const short = hud.classList.contains('compact') && hud.classList.contains('panel');   // short screens: one line for all the animals, no power row
    const rows = short ? `<div class="fs-row wrap"><span>${kinds.concat([['🌿', (state.plantItems || []).length]]).map(r => `<i>${r[0].split(' ')[0]} <b>${r[1]}</b></i>`).join('')}</span></div>`
      : kinds.map(r => `<div class="fs-row"><span>${r[0]}</span><b>${r[1]}${unit}</b></div>`).join('');
    const d = getTankDims();
    const sp = Number(c.stockingPct) || 0, spLv = { bad: 'bad', warn: 'warn' }[stockLevel(c).lv] || '', spTx = (c.stockingPctAdult || 0) - sp >= 5 ? `${sp}→${c.stockingPctAdult}%` : `${sp}%`;
    const panel = hud.classList.contains('panel');
    const open = panel || fsInfoOpen();
    document.getElementById('fsInfo').classList.toggle('open', open);
    set('fsInfo', `
      ${panel ? '' : `<button type="button" class="fs-info-head" data-fs-act="info" aria-expanded="${open}" title="${L('수조 정보', 'Tank info', '水槽情報')}">📋 <span class="fs-hide-t2">${L('수조 정보', 'Tank info', '水槽情報')}</span><i>${open ? '▾' : '▸'}</i></button>`}
      <div class="fs-info-body">
        ${panel ? `<div class="fs-stat">
          <button type="button" class="wide" data-fs-act="time" title="${L('시간', 'Time', '時間')}"><span class="rt-dot ${live ? '' : 'off'}"></span>Day ${tc.day} · ${String(tc.hh).padStart(2, '0')}:${String(tc.mm).padStart(2, '0')}</button>
          <button type="button" data-fs-act="report">🌡️ <b>${state.lang === 'en' ? `${Math.round(c.temp * 9 / 5 + 32)}°F` : `${c.temp}°C`}</b></button>
          <button type="button" data-fs-act="report"><small>pH</small> <b>${c.ph}</b></button>
          <button type="button" class="${o2 && o2 < 5.5 ? 'warn' : ''}" data-fs-act="report" title="mg/L"><small>O₂</small> <b>${o2}</b></button>
          <button type="button" class="${chem[2]}" data-fs-act="report"><small>${chem[0]}</small> <b>${chem[1]}</b></button>
          <button type="button" class="wide ${nb ? 'bad' : (nw ? 'warn' : 'ok')}" data-fs-act="report">${nb ? `🚨 ${L('위험', 'Alert', '危険')} ${nb}` : (nw ? `⚠️ ${L('주의', 'Check', '注意')} ${nw}` : `💚 ${L('건강함', 'Healthy', '良好')}`)}</button>
          <button type="button" class="wide" data-fs-act="light" title="${L('조명', 'Light', '照明')}">${lightTxt}</button>
        </div>` : ''}
        <div class="fs-row" data-fs-act="detail"><span>📐 ${state.lang === 'en' ? `${Math.round(d.w / 2.54)}×${Math.round(d.d / 2.54)}×${Math.round(d.h / 2.54)} in` : `${d.w}×${d.d}×${d.h}cm`}</span><b>${state.lang === 'en' ? `${(c.netL / 3.785).toFixed(1)} gal` : `${c.netL}L`}</b></div>
        ${rows || `<div class="fs-row"><span>🐟 ${L('생물', 'Livestock', '生体')}</span><b>0</b></div>`}
        ${short ? '' : `<div class="fs-row"><span>🌿 ${L('수초', 'Plants', '水草')}</span><b>${(state.plantItems || []).length}</b></div>`}
        ${short ? `<div class="fs-row"><span>📊 ${L('수용률', 'Stocking', '収容率')} <b class="${spLv}">${spTx}</b></span><button type="button" class="fs-more inline" data-fs-act="detail">${L('상세 ›', 'Details ›', '詳細 ›')}</button></div>`
        : `<div class="fs-row"><span>📊 ${L('수용률', 'Stocking', '収容率')}</span><b class="${spLv}">${spTx}</b></div>
        <div class="fs-row"><span>⚡ ${L('지금 전력', 'Power now', '今の電力')}</span><b>${c.totalWatts}W</b></div>
        <button type="button" class="fs-more" data-fs-act="detail">${L('상세 보기 ›', 'Details ›', '詳細 ›')}</button>`}
      </div>`);
    set('fsTabs', FS_TABS.map(tb => `<button type="button" class="fs-tab fs-glass ${SJ.fsTab === tb.id ? 'on' : ''}" data-fs-tab="${tb.id}" aria-pressed="${SJ.fsTab === tb.id}"><span>${tb.ic}</span>${tb.label()}</button>`).join(''));
    const playing = live || state.autoSim;
    set('fsSim', `
      <button type="button" class="fs-chip fs-glass ${state._fsEdit ? 'on' : ''}" data-fs-act="edit" aria-pressed="${!!state._fsEdit}" title="${state._fsEdit ? L('감상 모드로 전환', 'Switch to Watch mode', '鑑賞モードへ') : L('전체화면에서 돌·수초 바로 옮기기', 'Drag & edit items directly in fullscreen', '全画面のまま石・水草を直接編集')}">${state._fsEdit ? '✏️' : '👁'} <em>${state._fsEdit ? L('편집 중', 'Editing', '編集中') : L('편집', 'Edit', '編集')}</em></button>
      <button type="button" class="fs-chip fs-glass" data-fs-act="pause" title="${playing ? L('시간 멈추기', 'Pause time', '時間を止める') : L('실시간으로 흐르기', 'Run in real time', 'リアルタイムで進める')}">${playing ? '⏸' : '▶'} <em>${playing ? L('일시정지', 'Pause', '一時停止') : L('재생', 'Play', '再生')}</em></button>
      <button type="button" class="fs-chip fs-glass ${state.autoSim ? 'on' : ''}" data-fs-act="fast" title="${L('1초에 1시간씩 빠르게 진행', 'Run 1 hour per second', '1秒に1時間ずつ進める')}">⏩ <em>${L('빠르게', 'Fast', '早送り')}</em></button>`);
    {   // a top line that does not fit is tightened step by step (units, then the lamp's words, then the icons) instead of being cut off
      const top = document.getElementById('fsTop'), key = `${hud.offsetWidth}|${top._h.length}|${open}|${hud.className.replace(/ ?tight\d?/g, '')}`;
      if (hud._fitKey !== key) {
        hud._fitKey = key;
        hud.classList.remove('tight', 'tight2', 'tight3');
        if (!hud.classList.contains('narrow')) for (const c of ['tight', 'tight2', 'tight3']) { if (top.scrollWidth <= top.clientWidth + 1) break; hud.classList.add(c); }
      }
    }
    { const d = getTankDims(), dk = `${d.w}|${d.h}|${getLight().style}|${state.hardscapeItems.some(it => it.id === 'tt_topper')}`;   // a different tank shape may suit the other layout
      if (hud._dimKey !== dk) { fsLayout(); if (hud.classList.contains('panel') !== panel) { renderFsHud(); return; } } }
    if (hud._topH !== document.getElementById('fsTop').offsetHeight) fsLayout();
    const t = FS_TABS.find(x => x.id === SJ.fsTab);
    set('fsSheetTitle', t ? `${t.ic} ${t.label()}` : '');
    document.getElementById('fsSheetClose').setAttribute('aria-label', L('닫기', 'Close', '閉じる'));
  }
  function fsOpen(id, opts = {}) {
    if (SJ.fsTab === id) {
      if (opts && opts.toggle) { fsClose(); return; }
      if (id === 'plants' || id === 'decor') state.layoutCat = id === 'plants' ? 'plants' : 'hard';
      if (id !== 'care') {
        if (id === 'fish') openShop('fish', 'fish');
        else openShop('layout', (id === 'plants' || id === 'decor') ? 'layout' : id);
      }
      renderFsHud();
      return;
    }
    fsRestore(fsMovedSheet);
    SJ.fsTab = id;
    const body = document.getElementById('fsSheetBody');
    if (id === 'care') {
      if (state.view === 'shop') goHome();
      fsMove(document.querySelector('.tank-actions'), body, fsMovedSheet);
      ['lightBar', 'timeBar', 'previewBar'].forEach(k => fsMove(document.getElementById(k), body, fsMovedSheet));
    } else {
      if (id === 'plants' || id === 'decor') state.layoutCat = id === 'plants' ? 'plants' : 'hard';
      if (id === 'fish') openShop('fish', 'fish');
      else openShop('layout', (id === 'plants' || id === 'decor') ? 'layout' : id);
      fsMove(document.getElementById('shopView'), body, fsMovedSheet);
    }
    document.getElementById('fsSheet').hidden = false;
    document.getElementById('fsHud').classList.add('sheet-open');
    body.scrollTop = 0;
    fsLayout(); renderFsHud();
  }
  function fsClose() {
    const wasCare = SJ.fsTab === 'care';
    if (wasCare && typeof SJ.openCarePanel === 'function') SJ.openCarePanel(null);
    fsRestore(fsMovedSheet);
    SJ.fsTab = null;
    if (!state._fsEdit) {
      state.selectedUid = null;
      state.selectedFishId = null;
      if (state._multi && typeof SJ.endMultiSelect === 'function') SJ.endMultiSelect();
      if (typeof SJ.renderSelectionBar === 'function') SJ.renderSelectionBar();
    }
    const sh = document.getElementById('fsSheet'); if (sh) sh.hidden = true;
    const hud = document.getElementById('fsHud'); if (hud) hud.classList.remove('sheet-open');
    fsLayout(); renderFsHud();
  }
  function fsEnter() {
    state._preFsView = state.view;
    const hud = document.getElementById('fsHud');
    hud.hidden = false;
    fsMove(document.getElementById('selBar'), hud, fsMovedHud);
    SJ.placeSelDock();
    fsLayout(); renderFsHud(); fsLayout();
  }
  function fsExit() {
    fsClose();
    fsRestore(fsMovedHud);
    document.getElementById('fsHud').hidden = true;
    state._fsPad = null;
    if (state._preFsView !== 'shop' && state.view === 'shop') goHome();
    state._preFsView = null;
    requestAnimationFrame(SJ.placeSelDock);   // back in the floating card, placed for the normal layout
  }

  function openShop(mode, tab) {
    trackOnce('shop_open', { mode: String(mode) });
    state.view = 'shop';
    state.shopMode = mode;
    if (tab) state.mainTab = tab;
    else if (mode === 'fish') state.mainTab = 'fish';
    else {
      const remembered = state._lastLayoutTab;
      if (remembered && ['tank', 'substrate', 'gear', 'layout'].includes(remembered)) state.mainTab = remembered;
      else if (typeof SJ.isTankEmpty === 'function' && !SJ.isTankEmpty()) state.mainTab = 'layout';
      else state.mainTab = 'tank';
    }
    if (state.mainTab === 'fish') state._fishPinnedStock = null;
    if (state.mainTab === 'fish' && state.selectedUid) { state.selectedUid = null; SJ.renderSelectionBar(); }   // choosing livestock lets go of a picked stone or plant (its card would cover the list)
    // On narrow mobile screens, auto-fold the sim bar so the shop catalog has generous visible height
    if (typeof window !== 'undefined' && window.innerWidth <= 640 && document.body.classList.contains('tools-open')) {
      document.body.classList.remove('tools-open');
      window.__syncCompact?.();
    }
    document.getElementById('homeView').hidden = true;
    document.getElementById('shopView').hidden = false;
    document.body.classList.add('in-shop');   // care buttons (feed, algae…) come back once set-up is done
    CARE_PANELS.forEach(id => { const el = document.getElementById(id); if (el) el.hidden = true; });
    document.body.classList.remove('care-panel');
    state.previewDays = 0;
    SJ.renderControlTab();
    scrollToShopTop();
  }

  function goHome() {
    state.view = 'home';
    state.guided = false;
    document.body.classList.remove('in-shop');
    SJ.syncWiringAuto();
    document.getElementById('shopView').hidden = true;
    document.getElementById('homeView').hidden = false;
    SJ.drawFlowBlueprintDiagram();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // =========================================================================
  // 6-C. REAL-SIZE (cm) DATA · INSTALL-FIT CHECK · SUBSTRATE ADVISOR
  // =========================================================================
  // Hardscape: [width, height, depth] cm for size M · Plants: [clump width, grown height] cm
  const ITEM_CM = {
    dw_branch: [18, 22.5, 14], dw_mangrove: [21, 23, 14], dw_log: [19, 12.8, 10], dw_bonsai: [17.5, 21.5, 14], dw_root: [23, 22.6, 16], dw_arch: [23, 21, 12], dw_redmoor: [20, 24.6, 14], dw_manzanita: [20, 27.7, 14], dw_cholla: [16, 5.6, 5],   // (w × h follow each picture's proportions)
    st_seiryu: [11, 15, 10], st_ohko: [10, 13.6, 9], st_lava: [10, 9.7, 8], st_unam: [12, 9.3, 9], st_mountain: [13, 13.9, 10], st_river: [12, 6, 9], st_white: [10, 8.7, 8], st_slate: [14, 6, 10], st_petrified: [10, 14.7, 8],
    dc_shrimp_tube: [8, 5, 5], dc_pleco_cave: [10, 6, 8], dc_ruin_arch: [12, 12, 6], dc_moss_ball: [4, 4, 4],   // sold small (a little bigger than a shrimp) and grows very slowly
    bio_catappa: [10, 3, 7], bio_leaf_litter: [16, 4, 10], bio_twigs: [18, 8, 8], bio_roots: [16, 18, 9], bio_alder_cones: [6, 2.2, 5], bio_seed_pods: [9, 3.6, 5], bio_gravel_pile: [16, 4, 10], bio_cobble: [14, 9.5, 11], bio_pebbles: [20, 2.4, 10], bio_coconut: [10, 6.5, 9], bio_reed: [8, 28, 5], bio_rock_pile: [22, 15, 14], bio_bamboo: [9, 32, 6],
    tt_float_dock: [24, 10, 14], tt_cork: [20, 8, 12], tt_topper: [36, 22, 25], tt_hide: [18, 9, 12],
    pl_hairgrass: [8, 6], pl_cuba: [10, 3], pl_monte: [10, 4], pl_glosso: [10, 4], pl_moss: [8, 5],
    pl_anubias: [8, 7], pl_buce: [6, 6], pl_javafern: [9, 13], pl_crypto: [10, 12], pl_bolbitis: [10, 14],
    pl_rotala: [8, 32], pl_ludwigia: [8, 30], pl_vallisneria: [8, 50], pl_sword: [20, 38], pl_hygrophila: [8, 32], pl_hornwort: [8, 40],
    pl_frogbit: [10, 8], pl_salvinia: [10, 5.5], pl_redroot: [10, 6], pl_waterlettuce: [10, 8],
    pl_dwarf_sag: [10, 8], pl_marsilea: [10, 4], pl_staurogyne: [10, 6], pl_riccia: [10, 3], pl_crypto_parva: [6, 6], pl_pogostemon: [8, 8], pl_christmas_moss: [8, 5], pl_anubias_barteri: [12, 12], pl_javafern_windelov: [9, 12], pl_crypto_green: [10, 12], pl_sagittaria: [8, 18], pl_blyxa: [8, 12], pl_alternanthera: [8, 14], pl_tiger_lotus: [16, 22], pl_echinodorus_ozelot: [16, 24], pl_pearlweed: [10, 14], pl_ludwigia_repens: [8, 30], pl_rotala_rotundifolia: [8, 30], pl_rotala_wallichii: [8, 28], pl_limnophila: [8, 34], pl_cabomba: [8, 36], pl_bacopa: [8, 30], pl_water_wisteria: [12, 30], pl_vallisneria_spiralis: [8, 50], pl_crinum: [10, 60], pl_aponogeton: [18, 40], pl_hydrilla: [8, 40], pl_myriophyllum: [8, 36], pl_duckweed: [10, 3], pl_trapa: [14, 8],
    pl_egeria: [8, 40], pl_water_sprite: [14, 30], pl_hydrocotyle_trip: [10, 5], pl_pennywort: [10, 32], pl_heteranthera: [8, 28], pl_ammannia: [10, 34], pl_ludwigia_palustris: [8, 28], pl_hygro_pinnatifida: [9, 10], pl_anubias_petite: [5, 4], pl_pellia: [8, 4], pl_fissidens: [6, 3], pl_flame_moss: [6, 8],
    pl_javafern_narrow: [9, 16], pl_javafern_trident: [9, 12], pl_buce_red: [6, 5], pl_anubias_coffeefolia: [10, 10], pl_weeping_moss: [8, 6], pl_subwassertang: [8, 5], pl_azolla: [10, 2], pl_water_hyacinth: [14, 14], pl_mosaic: [13, 6], pl_rotala_hra: [8, 30], pl_rotala_macrandra: [8, 28], pl_ludwigia_arcuata: [8, 28], pl_alternanthera_mini: [8, 8], pl_proserpinaca: [8, 16], pl_pogostemon_stellatus: [10, 32], pl_eriocaulon: [6, 6], pl_crypto_balansae: [10, 40], pl_potamogeton: [8, 35], pl_eleocharis_vivipara: [10, 32]
  };
  const SIZE_VARIANTS = [{ id: 'S', f: 0.65 }, { id: 'M', f: 1 }, { id: 'L', f: 1.45 }];
  const sizeFactor = (size) => (SIZE_VARIANTS.find(v => v.id === size) || SIZE_VARIANTS[1]).f;
  const FREE_FLOATING_STEMS = new Set(['pl_hornwort', 'pl_egeria', 'pl_hydrilla', 'pl_water_sprite', 'pl_pennywort']);
  const isRootedPlant = (id) => {
    const def = PLANTS.find(p => p.id === id);
    return !!(def && def.zone !== 'fl' && !ATTACHED_PLANTS.has(id) && !FREE_FLOATING_STEMS.has(id));
  };
  const isCarpetPlant = (id) => {
    const def = PLANTS.find(p => p.id === id);
    return !!(def && def.zone === 'fg' && !ATTACHED_PLANTS.has(id));
  };

  // ---- front / back order of a placed stone, wood or plant: it.z overrides the usual depth order ----
  // 'fwd' / 'bwd' step past the nearest thing it overlaps; 'front' / 'back' go all the way
  // the 3D view reads front to back from it.nz: a piece sent in front of (or behind) another in the flat view goes there in 3D as well
  function depthFollow(it, fwd, past) {
    const floor = (x) => !!x && !TOP_IDS.has(x.id) && !FLOAT_IDS.has(x.id) && !SIDE_IDS.has(x.id) && PLANTS.find(p => p.id === x.id)?.zone !== 'fl';
    if (!floor(it) || ATTACHED_PLANTS.has(it.id)) return;   // floating, hung and tied pieces have no place of their own on the floor
    const zs = (past ? [past] : state.hardscapeItems.concat(state.plantItems)).filter(x => x !== it && floor(x) && typeof x.nz === 'number').map(x => x.nz);
    if (!zs.length) {   // nothing has a depth yet: stones and wood follow the drawing order in 3D by themselves, a plant is told
      if (past || state.hardscapeItems.includes(it)) return;
      zs.push(fwd ? 0.74 : 0.24);
    }
    const z = Math.max(0.06, Math.min(0.94, fwd ? Math.max(...zs) + 0.1 : Math.min(...zs) - 0.1));
    if (typeof it.nz === 'number' && (fwd ? it.nz >= z : it.nz <= z)) return;
    if (it.nz0 === undefined) it.nz0 = typeof it.nz === 'number' ? it.nz : null;   // for 'back to the usual order'
    it.nz = z;
  }
  function depthReset(it) { if (it.nz0 === undefined) return; if (it.nz0 === null) delete it.nz; else it.nz = it.nz0; delete it.nz0; }
  function reorderPlaced(it, how) {
    const seq = state._drawSeq || [], i = seq.findIndex(e => e.uid === it.uid);
    if (i < 0) return false;
    const B = (uid) => (state._itemBounds || []).find(b => b.uid === uid), me = B(it.uid);
    const hit = (e) => { const b = B(e.uid); return !!(me && b && b.x < me.x + me.w && b.x + b.w > me.x && b.y < me.y + me.h && b.y + b.h > me.y); };
    if (how === 'front') { if (i === seq.length - 1) return false; it.z = seq[seq.length - 1].key + 1; depthFollow(it, true); return true; }
    if (how === 'back') { if (i === 0) return false; it.z = seq[0].key - 1; depthFollow(it, false); return true; }
    const dir = how === 'fwd' ? 1 : -1;
    let j = -1;
    for (let k = i + dir; k >= 0 && k < seq.length; k += dir) if (hit(seq[k])) { j = k; break; }
    if (j < 0) return false;
    // Normalize tied draw keys across all placed items so stepping past a neighbor with the same ny always advances z-order
    const hasTie = seq.some((e, idx) => idx > 0 && Math.abs(e.key - seq[idx - 1].key) < 1e-6);
    if (hasTie) {
      seq.forEach((e, idx) => {
        const obj = state.hardscapeItems.find(x => x.uid === e.uid) || state.plantItems.find(x => x.uid === e.uid);
        if (obj) obj.z = idx * 10;
        e.key = idx * 10;
      });
    }
    const a = seq[j].key, nb = seq[j + dir], b = nb ? nb.key : a + dir * 10;
    it.z = (a + b) / 2;
    depthFollow(it, dir > 0, state.hardscapeItems.concat(state.plantItems).find(x => x.uid === seq[j].uid));
    return true;
  }

  const COMPACT_HOME = true;   // phones start with the tools folded away

  function getItemCm(id, size) {
    const base = ITEM_CM[id] || [10, 10, 8];
    const f = sizeFactor(size);
    let fw = f, fh = f;
    if (id.startsWith('pl_')) {
      // S tall plants: cut height like young shoots while preserving clump width (0.65x) so stems don't become razor-thin
      if (size === 'S') fh = Math.min(fh, (6 + 0.3 * base[1]) / base[1]);
      // L foreground carpets/mosses: spread wider (1.45x) without shooting up to midground height
      if (size === 'L') {
        const def = PLANTS.find(p => p.id === id);
        if (def && def.zone === 'fg') fh = Math.min(fh, 1.18);
      }
    }
    const r = (v, k) => Math.round(v * k * 10) / 10;
    return { w: r(base[0], fw), h: r(base[1], fh), d: r(base[2] ?? base[0] * 0.6, fw) };
  }

  // =========================================================================
  // 🌱 PLANT GROWTH — each placed plant has a growth scale (it.gr, 1 = as planted)
  // =========================================================================
  const FAST_GROW = new Set(['pl_rotala', 'pl_ludwigia', 'pl_hygrophila', 'pl_hornwort', 'pl_ludwigia_repens', 'pl_rotala_rotundifolia', 'pl_rotala_wallichii', 'pl_limnophila', 'pl_cabomba',
    'pl_water_wisteria', 'pl_hydrilla', 'pl_myriophyllum', 'pl_egeria', 'pl_water_sprite', 'pl_pennywort', 'pl_heteranthera', 'pl_ammannia', 'pl_ludwigia_palustris', 'pl_pearlweed',
    'pl_frogbit', 'pl_salvinia', 'pl_redroot', 'pl_waterlettuce', 'pl_duckweed', 'pl_trapa', 'pl_riccia', 'pl_bacopa',
    'pl_azolla', 'pl_water_hyacinth', 'pl_mosaic', 'pl_rotala_hra', 'pl_ludwigia_arcuata', 'pl_pogostemon_stellatus', 'pl_potamogeton', 'pl_eleocharis_vivipara']);
  const SLOW_GROW = new Set(['pl_moss', 'pl_anubias', 'pl_buce', 'pl_javafern', 'pl_crypto', 'pl_bolbitis', 'pl_christmas_moss', 'pl_anubias_barteri', 'pl_javafern_windelov',
    'pl_crypto_green', 'pl_crinum', 'pl_anubias_petite', 'pl_pellia', 'pl_fissidens', 'pl_flame_moss', 'pl_crypto_parva', 'pl_marsilea',
    'pl_javafern_narrow', 'pl_javafern_trident', 'pl_buce_red', 'pl_anubias_coffeefolia', 'pl_weeping_moss', 'pl_subwassertang', 'pl_eriocaulon', 'pl_crypto_balansae']);
  const GROW_BASE = { fast: 0.045, med: 0.018, slow: 0.006 };   // growth-scale gain per day in ideal conditions
  const GROW_MAX = { fast: 2.4, med: 1.8, slow: 1.4 };
  const growClass = (id) => FAST_GROW.has(id) ? 'fast' : (SLOW_GROW.has(id) ? 'slow' : 'med');
  const plantDef = (id) => PLANTS.find(p => p.id === id);
  // plants that spread sideways with runners / daughter plants
  const RUNNER_PLANTS = new Set(['pl_hairgrass', 'pl_cuba', 'pl_monte', 'pl_glosso', 'pl_dwarf_sag', 'pl_marsilea', 'pl_staurogyne', 'pl_pogostemon', 'pl_hydrocotyle_trip',
    'pl_riccia', 'pl_sagittaria', 'pl_vallisneria', 'pl_vallisneria_spiralis', 'pl_crypto', 'pl_crypto_green', 'pl_crypto_parva', 'pl_tiger_lotus',
    'pl_frogbit', 'pl_salvinia', 'pl_duckweed', 'pl_redroot', 'pl_waterlettuce', 'pl_azolla', 'pl_water_hyacinth', 'pl_crypto_balansae', 'pl_eleocharis_vivipara']);
  const RUN_AT = 1.35;
  // plants that grow attached to wood or stone (they may sit above the substrate when placed on a piece of hardscape)
  const ATTACHED_PLANTS = new Set(['pl_anubias', 'pl_anubias_barteri', 'pl_buce', 'pl_javafern', 'pl_javafern_windelov', 'pl_moss', 'pl_christmas_moss', 'pl_riccia', 'pl_anubias_petite', 'pl_pellia', 'pl_fissidens', 'pl_flame_moss', 'pl_hygro_pinnatifida', 'pl_bolbitis', 'pl_javafern_narrow', 'pl_javafern_trident', 'pl_buce_red', 'pl_anubias_coffeefolia', 'pl_weeping_moss', 'pl_subwassertang']);
  // y of the base of an item: never above the substrate surface, unless it rests on a piece of hardscape already drawn
  // top (smallest y) of a normalised outline polygon at x, or null when x is outside it
  function polyTopAt(poly, x) {
    let best = null;
    poly.forEach((p0, i) => {
      const p1 = poly[(i + 1) % poly.length];
      if ((p0[0] - x) * (p1[0] - x) > 0 || p0[0] === p1[0]) return;
      const y = p0[1] + (p1[1] - p0[1]) * (x - p0[0]) / (p1[0] - p0[0]);
      if (best === null || y < best) best = y;
    });
    return best;
  }
  function groundY(tank, ny, nx, restOn, sink = 0, fall = false) {
    groundY.rest = null;
    const baseFloorY = tank.y + (state._floorNy ?? 0.9) * tank.h, T = SJ.terrainNy(nx) * tank.h;
    const floorY = baseFloorY - T;   // a mound / terrace raises the ground here
    const want = Math.min(tank.y + tank.h * 0.95, tank.y + ny * tank.h);
    if (want >= baseFloorY - 1) return Math.min(tank.y + tank.h * 0.97, want - T + sink);   // ny is measured against the flat floor; a mound lifts it
    // above the floor: only allowed when resting on a piece of hardscape → sit right on its top (slightly tucked in so it looks tied on)
    // the real top of the art at this x (its outline), falling back to the perch point
    const topAt = (h, X = nx, near = null) => {
      if (fall && h.tops?.lv) {
        // dropped by hand: the first surface under the base (near = null), then along that same surface (near = last y)
        const f = (X - h.tops.x0) / h.tops.bw, i = Math.round(f);
        let L = h.tops.lv[i] || [];   // this column; its neighbours only where it has no sample
        if (!L.length) L = [...(h.tops.lv[i - 1] || []), ...(h.tops.lv[i + 1] || [])];
        if (!L.length) return null;
        if (near === null) { const under = L.filter(y => y >= ny - 0.03); return under.length ? Math.min(...under) : null; }
        return L.reduce((a, b) => (Math.abs(b - near) < Math.abs(a - near) ? b : a));
      }
      if (h.tops) {   // the art's real top surface at X (null over a gap)
        const f = (X - h.tops.x0) / h.tops.bw, i = Math.floor(f), C = h.tops.col;
        const a = C[i] ?? C[i - 1] ?? null, b = C[i + 1] ?? C[i + 2] ?? null;
        if (a === null && b === null) return null;
        if (a === null || b === null) return a ?? b;
        return a + (b - a) * (f - i);
      }
      if (!h.poly) return Math.abs(X - h.cx) <= h.half * 1.15 ? h.top : null;
      let best = null;
      h.poly.forEach((p0, i) => {
        const p1 = h.poly[(i + 1) % h.poly.length];
        if ((p0[0] - X) * (p1[0] - X) > 0 || p0[0] === p1[0]) return;
        const y = p0[1] + (p1[1] - p0[1]) * (X - p0[0]) / (p1[0] - p0[0]);
        if (best === null || y < best) best = y;
      });
      return best;
    };
    const hits = (restOn || []).map(h => ({ h, y: topAt(h) })).filter(o => o.y !== null && o.y < SJ.floorNyAt(nx));
    if (hits.length) {
      const best = hits.reduce((a, b) => (b.y < a.y ? b : a));
      // how wide the stone / wood is near its top here → an attached rhizome must not stick out past it
      let lo = (best.h.cx - best.h.half - nx) * tank.w, hi = (best.h.cx + best.h.half - nx) * tank.w, prof = null;
      if (best.h.poly) {
        // follow the one surface the base sits on, outward from the base, while it stays continuous (a fork or the gap
        // between two branches ends it) → the rhizome is tied along that surface, never across open water
        const step = 0.0025, pts = [[0, 0]];
        let L = 0, R = 0;
        [-1, 1].forEach(dir => {
          let prev = best.y;
          for (let k = 1; k * step <= 0.14; k++) {
            const X = nx + dir * k * step, y = topAt(best.h, X, prev);
            if (y === null || Math.abs(y - prev) > 0.012 || y - best.y > 0.05 || Math.abs(y - best.y) * tank.h > k * step * tank.w * 0.9 + tank.h * 0.007) break;   // too steep overall → it would hang, not lie
            prev = y; pts.push([(X - nx) * tank.w, (y - best.y) * tank.h]);
            if (dir < 0) L = k * step; else R = k * step;
          }
        });
        lo = -L * tank.w; hi = R * tank.w;
        prof = pts.sort((a, b) => a[0] - b[0]);
      }
      // the surface's own slope right here (even where it is too steep to lie along): the crown leans away from a slanting branch
      const yl = topAt(best.h, nx - 0.004, best.y), yr = topAt(best.h, nx + 0.004, best.y);
      const slope = (yl === null || yr === null) ? 0 : Math.max(-3, Math.min(3, (yr - yl) * tank.h / (0.008 * tank.w)));
      groundY.rest = { lo, hi, prof, slope };   // px from the plant's base to the ends of the supporting surface, and its shape
      return tank.y + (best.y + (Math.abs(slope) > 0.45 ? 0.003 : 0.015)) * tank.h;   // on a slanting branch: barely tucked in, or it would sit on its underside
    }
    return floorY + sink;
  }   // growth scale at which a runner sends out a new plantlet
  function floatingCover(list = state.plantItems) {
    const { dims } = getTankSpace();
    const w = list.reduce((a, it) => {
      const def = plantDef(it.id);
      if (!def || def.zone !== 'fl') return a;
      return a + getItemCm(it.id, it.size).w * plantGrowScale(def, it.gr || 1).w;
    }, 0);
    return Math.min(1, w / Math.max(1, dims.w));
  }
  function plantGrowthPerDay(def, cover) {
    if (!def) return 0;
    const light = getLight();
    if (state.lightId === 'off' || !light || !light.watts) return 0;
    const need = { '저광': 1, '중광': 2, '고광': 3 }[def.lightNeed?.ko] || 2;
    const netL = Math.max(10, state.computed?.netL || 55);
    const effWpl = ((light.watts || 0) * ((state.lightBrightness ?? 80) / 100)) / netL;
    let lv = Math.max(0.35, Math.min(3.4, effWpl / 0.18));
    if (def.zone !== 'fl') lv *= 1 - Math.min(0.6, (cover ?? 0) * 0.55);        // a floating carpet shades the plants below
    const lightF = Math.max(0.15, Math.min(1.3, lv / need));
    const co2 = def.co2Need?.ko, hasCo2 = state.co2Mode !== 'none';
    const co2F = co2 === '필수' ? (hasCo2 ? 1.15 : 0.3) : (co2 === '권장' ? (hasCo2 ? 1.2 : 0.75) : (hasCo2 ? 1.08 : 1));
    const fertF = (state.liquidFert ? 1.15 : 1) * Math.sqrt(getSubstrate().plantBoost || 1);
    return GROW_BASE[growClass(def.id)] * lightF * co2F * fertF;
  }
  // how a growth scale changes the drawn size: carpets and floaters spread, stems get taller
  function plantGrowScale(def, g) {
    g = g || 1;
    if (def.zone === 'fg') return { w: Math.min(g, 2.2), h: Math.min(g, 1.25) };
    if (def.zone === 'fl') return { w: g, h: 1 + (g - 1) * 0.2 };
    if (def.zone === 'mg') return { w: 1 + (g - 1) * 0.6, h: 1 + (g - 1) * 0.6 };
    return { w: 1 + (g - 1) * 0.3, h: g };
  }
  // plants that need trimming: stems at the surface, overgrown carpets/rosettes, a floating layer that covers too much
  function plantsNeedingTrim(list = state.plantItems) {
    const { waterH } = getTankSpace();
    const cover = floatingCover(list);
    return list.filter(it => {
      const def = plantDef(it.id);
      if (!def) return false;
      const g = it.gr || 1;
      if (g < 1.12) return false;
      if (def.zone === 'fl') return cover > 0.6;
      const h = getItemCm(it.id, it.size).h * plantGrowScale(def, g).h;
      return h >= waterH * 0.92 || g >= GROW_MAX[growClass(it.id)] * 0.92;
    });
  }
  // a runner plant that has grown enough puts out a small new plant next to it (alternating sides, never on top of a sibling)
  function trySpawnRunner(list, it, def, mkUid) {
    const same = list.filter(x => x.id === it.id);
    if (same.length >= (def.zone === 'fl' ? 10 : 8) || list.length >= 70) return null;
    const dims = getTankDims();
    const stepX = Math.max(0.05, Math.min(0.2, getItemCm(it.id, it.size).w * 0.75 / dims.w));
    const free = (nx) => nx >= 0.06 && nx <= 0.94 && !same.some(x => Math.abs(x.nx - nx) < stepX * 0.55);
    it.rd = (it.rd || 0) + 1;
    const dir = it.rd % 2 ? 1 : -1;
    const nx = [it.nx + dir * stepX, it.nx - dir * stepX].find(free);
    if (nx === undefined) return null;
    const kid = { uid: mkUid(), id: it.id, size: 'S', nx: Math.round(nx * 1000) / 1000, ny: it.ny, gr: 1, kid: true };
    list.push(kid);
    it.gr = Math.max(1, (it.gr || 1) - 0.22);
    return kid;
  }
  function growList(list, hours, mkUid, onSpawn) {
    const photo = SJ.PHOTO_OFF - SJ.PHOTO_ON;
    const cover = floatingCover(list);
    list.slice().forEach(it => {
      const def = plantDef(it.id);
      const r = plantGrowthPerDay(def, def?.zone === 'fl' ? 0 : cover);
      if (!r) return;
      it.gr = Math.min(GROW_MAX[growClass(it.id)], (it.gr || 1) + r * hours / photo);
      if (RUNNER_PLANTS.has(it.id) && it.gr >= RUN_AT) { const k = trySpawnRunner(list, it, def, mkUid); if (k && onSpawn) onSpawn(k, def); }
    });
  }
  function growPlants(hours) {
    growList(state.plantItems, hours, () => nextUid('pl'), (k, def) => {
      state.plantCounts[k.id] = (state.plantCounts[k.id] || 0) + 1;
      SJ.addEvent('runner', { id: k.id });
      addLog(L(`🌱 ${loc(def.name)}가 런너로 새 포기를 냈어요`, `🌱 ${loc(def.name)} sent out a runner with a new plantlet`, `🌱 ${loc(def.name)}がランナーで新しい株を出しました`));
    });
  }
  // the plant list as it would look `days` ahead (a copy; the real tank is not touched)
  function previewPlants(days) {
    const key = days + '|' + (state._pvVer || 0);
    if (state._pvCache && state._pvCache.key === key) return state._pvCache.list;
    const list = JSON.parse(JSON.stringify(state.plantItems));
    let n = 0;
    for (let d = 0; d < days; d++) growList(list, SJ.PHOTO_OFF - SJ.PHOTO_ON, () => `pv_${++n}`);
    state._pvCache = { key, list };
    return list;
  }
  function trimPlants(list) {
    state._pvVer = (state._pvVer || 0) + 1;
    const snap = list.map(it => [it, it.gr || 1]);
    list.forEach(it => { it.gr = 1; });
    return snap;
  }

  // =========================================================================
  // 🐟 LIVESTOCK GROWTH — new animals arrive young and grow to adult size
  // =========================================================================
  const isInvert = (sp) => ['shrimp', 'snail', 'crayfish'].includes(sp.shape);
  const fishMatureDays = (sp) => sp.cat === 'turtle' ? 730 : (isInvert(sp) ? 60 : (['guppy', 'platy', 'swordtail'].includes(sp.shape) || sp.sizeCm <= 4 ? 60 : (sp.sizeCm <= 8 ? 120 : (sp.sizeCm <= 15 ? 240 : 365))));
  const fishStartFrac = (sp) => sp.cat === 'turtle' ? 0.45 : (isInvert(sp) ? 0.5 : (sp.sizeCm > 10 ? 0.4 : 0.6));
  const FRY_DAYS = 24;   // newborns reach shop-juvenile size in about three and a half weeks
  function fishSizeFrac(sp, age) {
    if (age == null) return 1;
    if (age < 0) return fishStartFrac(sp) * (0.22 + 0.78 * Math.max(0, 1 + age / FRY_DAYS));
    const tt = Math.min(1, Math.max(0, age) / fishMatureDays(sp));
    const st = fishStartFrac(sp);
    return st + (1 - st) * Math.pow(tt, 0.7);
  }
  const fishAgeOf = (key, days = 0) => { const a = state.fishAge?.[key]; return a == null ? null : a + days; };
  // bio-load scales roughly with body area, so a half-grown fish counts about a quarter
  function stockingAt(days = 0, adult = false) {
    let load = 0;
    Object.entries(state.stockCounts).forEach(([sid, count]) => {
      const sp = SPECIES.find(x => x.id === sid);
      if (!sp || count <= 0) return;
      for (let i = 0; i < count; i++) {
        const f = adult ? 1 : fishSizeFrac(sp, fishAgeOf(`${sid}_${i}`, days));
        load += stockLoad(sp) * Math.max(0.03, f * f);
      }
    });
    return Math.round((load / Math.max(3, state.computed.effectiveCapacity || 8)) * 100);
  }

  function getTankSpace() {
    const dims = getTankDims();
    const sub = getSubstrate();
    const subD = sub.id === 'bare' ? 0 : state.substrateDepthCm;
    return { dims, sub, subD, innerH: dims.h - subD, waterH: Math.round((dims.h * 0.92 * Math.max(0.4, Math.min(1, state.waterLevel ?? 1)) - subD) * 10) / 10 };
  }

  const FLOOR_LITTER = new Set(['bio_catappa', 'bio_leaf_litter', 'bio_alder_cones', 'bio_seed_pods', 'bio_gravel_pile', 'bio_pebbles']);   // lie flat: fish swim right over them
  function getFootprintPct(extraArea = 0) {
    const { dims } = getTankSpace();
    let area = extraArea;
    state.hardscapeItems.forEach(it => { if (FLOOR_LITTER.has(it.id) || BASK_IDS.has(it.id)) return; const cm = getItemCm(it.id, it.size); area += cm.w * cm.d; });
    return Math.round((area / (dims.w * dims.d)) * 100);
  }

  const FIT_LABEL = {
    ok: (kind) => (kind === 'plant' ? L('✅ 식재 가능', '✅ Plantable', '✅ 植栽可') : L('✅ 설치 가능', '✅ Fits', '✅ 設置可')),
    warn: () => L('⚠️ 확인', '⚠️ Check', '⚠️ 要確認'),
    bad: () => L('⛔ 불가', '⛔ No', '⛔ 不可')
  };

  const TURTLE_PLANT_TXT = {
    general: () => L('거북이항에는 수초를 잘 넣지 않아요: 뜯어 먹거나 뽑아 버리고, 다리·발톱에 걸릴 수 있어요', 'Turtle tanks usually go without plants: turtles eat or uproot them and can snag their legs and claws', 'カメ水槽には水草をあまり入れません：食べたり抜いたりし、脚や爪に絡むことがあります'),
    tough: () => L('거북이항이라면 이렇게 질긴 활착 수초를 돌·유목에 단단히 묶는 정도만 권해요 (뜯기거나 발톱에 걸릴 수 있음)', 'In a turtle tank only tough epiphytes like this, tied firmly to stone or wood, are worth trying (they may still be torn or snag claws)', 'カメ水槽ならこのような丈夫な活着水草を石や流木にしっかり固定する程度に（ちぎられたり爪に絡むことも）')
  };
  // stones and wood that move the pH: which residents would they push out of range?
  function waterHarm(def, size, placed) {
    if (!def?.phDelta || !Object.values(state.stockCounts || {}).some(n => n > 0)) return null;
    const up = def.phDelta > 0, look = () => {
      const { ph, gh } = state.computed, hard = def.phDelta >= 0.15 && (gh >= HARD_GH || ph > 7);
      return { ph, hit: getOtherStock('').filter(o => (up ? ph > o.sp.ph[1] : ph < o.sp.ph[0]) || (hard && SOFT_SPECIES.has(o.sp.id))) };
    };
    const r = placed ? look() : dryRun(() => state.hardscapeItems.push({ uid: '__try', id: def.id, size, nx: 0.5, ny: 0.85 }), look);
    return r.hit.length ? { up, ...r } : null;
  }

  function checkItemFit(kind, id, size, placed) {
    const { dims, sub, innerH, waterH } = getTankSpace();
    const cm = getItemCm(id, size);
    const reasons = [];
    const add = (level, text) => reasons.push({ level, text });
    const r1 = (v) => Math.round(v * 10) / 10;

    if (kind === 'hardscape') {
      if (cm.w > dims.w - 2) add('bad', L(`가로 ${cm.w}cm > 수조 가로 ${dims.w}cm`, `Width ${cm.w}cm > tank ${dims.w}cm`, `幅 ${cm.w}cm > 水槽 ${dims.w}cm`));
      else if (cm.w > dims.w * 0.6) add('warn', L(`수조 가로의 ${Math.round(cm.w / dims.w * 100)}% 차지`, `Takes ${Math.round(cm.w / dims.w * 100)}% of tank width`, `水槽幅の${Math.round(cm.w / dims.w * 100)}%を占有`));
      if (cm.d > dims.d - 3) add('bad', L(`폭 ${cm.d}cm > 수조 폭 ${dims.d}cm`, `Depth ${cm.d}cm > tank ${dims.d}cm`, `奥行 ${cm.d}cm > 水槽 ${dims.d}cm`));
      if (BASK_IDS.has(id)) {
        // basking pieces are meant to break the surface
        if (TOP_IDS.has(id)) add('info', L('수조 위 테두리에 걸어 물 위에 띄워요 · 물을 조금 낮게 채우세요', 'Hangs on the rim above the water · keep the water a bit lower', '水槽の縁に掛けて水上に設置・水位は少し低めに'));
        else if (FLOAT_IDS.has(id)) add('info', L('수면에 떠서 거북이 올라가 쉬는 자리가 돼요', 'Floats at the surface as a basking spot', '水面に浮かびカメの休憩場所になる'));
        else if (cm.h > innerH) add('warn', L(`높이 ${cm.h}cm로 수조 높이에 거의 닿아요 → 물을 조금 낮게 채우거나 작은 크기`, `${cm.h}cm tall — nearly the tank height; lower the water or pick a smaller size`, `高さ${cm.h}cm — 水位を下げるか小さいサイズに`));
        else if (cm.h >= waterH) add('info', L(`수면 위로 ${r1(cm.h - waterH)}cm 올라와 일광욕 자리가 돼요`, `${r1(cm.h - waterH)}cm above water — a basking ledge`, `水面上に${r1(cm.h - waterH)}cm出てバスキング場所に`));
        else add('warn', L(`수면까지 ${r1(waterH - cm.h)}cm 모자라요 → 더 큰 크기 또는 물 높이 낮추기`, `${r1(waterH - cm.h)}cm short of the surface → bigger size or lower water`, `水面まで${r1(waterH - cm.h)}cm足りない → 大きいサイズか水位を下げる`));
      } else if (id === 'bio_reed' || id === 'bio_bamboo') {
        if (cm.h > waterH) add('info', L(`수면 위로 ${r1(cm.h - waterH)}cm 뻗어 나오는 수상 연출 소재`, `Emergent stem rising ${r1(cm.h - waterH)}cm above water`, `水面上に${r1(cm.h - waterH)}cm伸びる抽水演出素材`));
      } else if (cm.h > innerH) {
        add('bad', L(`높이 ${cm.h}cm → 수조 밖으로 ${r1(cm.h - innerH)}cm 튀어나옴 (덮개·조명 간섭)`, `Height ${cm.h}cm sticks ${r1(cm.h - innerH)}cm out of the tank`, `高さ ${cm.h}cm → 水槽から${r1(cm.h - innerH)}cmはみ出す`));
      } else if (cm.h > waterH) {
        add('warn', L(`수면 위로 ${r1(cm.h - waterH)}cm 노출 (수상 연출용)`, `${r1(cm.h - waterH)}cm above the waterline (emersed look)`, `水面上に${r1(cm.h - waterH)}cm出る（水上演出）`));
      } else if (cm.h > waterH * 0.85) {
        add('info', L('수면 가까이까지 올라옴', 'Reaches near the surface', '水面近くまで届く'));
      }
      const wh = waterHarm(HARDSCAPES.find(h => h.id === id), size, placed);
      if (wh) {
        const who = joinNames(wh.hit), v = wh.ph;
        add('warn', wh.up
          ? L(`pH·경도를 올려 ${who}에게 맞지 않음 (${placed ? '지금' : '넣으면'} pH ${v})`, `Raises pH and hardness — does not suit ${who} (pH ${v}${placed ? ' now' : ' after adding'})`, `pH・硬度を上げ${who}に合いません（${placed ? '現在' : '入れると'} pH ${v}）`)
          : L(`pH를 낮춰 ${who}에게 맞지 않음 (${placed ? '지금' : '넣으면'} pH ${v})`, `Lowers pH — does not suit ${who} (pH ${v}${placed ? ' now' : ' after adding'})`, `pHを下げ${who}に合いません（${placed ? '現在' : '入れると'} pH ${v}）`));
      }
      const fp = getFootprintPct((FLOOR_LITTER.has(id) || BASK_IDS.has(id)) ? 0 : cm.w * cm.d);
      if (fp > 75) add('warn', L(`추가 시 바닥 점유 ${fp}% → 헤엄칠 공간 부족`, `Floor ${fp}% covered after adding → little swim space`, `追加で床占有 ${fp}% → 遊泳スペース不足`));
    } else {
      const def = PLANTS.find(p => p.id === id);
      if (jpBanned(id)) add('warn', JP_BAN_TXT);
      if (def?.zone === 'fl') {
        if (cm.h > waterH * 0.5) add('info', L(`뿌리가 ${cm.h}cm까지 내려옴`, `Roots hang down ${cm.h}cm`, `根が${cm.h}cmまで垂れる`));
      } else {
        if (isRootedPlant(id) && sub.id === 'bare') add('bad', L('맨바닥에는 심을 수 없음 (바닥재 필요)', 'Needs substrate to root', '底床がないと植えられない'));
        if (cm.h > waterH) add('info', L(`최대 ${cm.h}cm까지 자람 (수심 ${waterH}cm) → 주기적 트리밍`, `Grows to ${cm.h}cm (water ${waterH}cm) → trim regularly`, `最大${cm.h}cm（水深${waterH}cm）→ 定期トリミング`));
        if (isCarpetPlant(id) && sub.plantBoost < 1) add('warn', L('영양 바닥재(소일) 권장 · 지금은 뿌리 비료 필요', 'Nutrient soil recommended · use root tabs', '栄養系ソイル推奨・今は根肥料が必要'));
      }
      if (Object.entries(state.stockCounts).some(([sid, n]) => n > 0 && SPECIES.find(x => x.id === sid)?.cat === 'turtle')) {
        add('warn', ATTACHED_PLANTS.has(id) ? TURTLE_PLANT_TXT.tough() : TURTLE_PLANT_TXT.general());
      }
      if (isSoftPlant(id)) {
        const eat = getOtherStock('').filter(o => eatsSoftPlants(o.sp));
        if (eat.length) add('warn', L(`${joinNames(eat)}이(가) 뜯어먹거나 파헤칠 수 있음`, `${joinNames(eat)} may nip or uproot it`, `${joinNames(eat)}に食べられたり掘り返される恐れ`));
      }
      if (def?.co2Need?.ko === '필수' && state.co2Mode === 'none') add('warn', L('CO₂ 공급 필수', 'CO₂ required', 'CO₂必須'));
      const light = getLight();
      const effLv = typeof SJ.lightLevelFor === 'function' ? SJ.lightLevelFor(light, state.lightBrightness) : (light.id === 'off' ? 0 : (light.watts < 20 ? 1 : 3));
      if (def?.lightNeed?.ko === '고광' && effLv < 3) add('warn', L('고광량 조명 필요', 'Needs strong light', '強い照明が必要'));
    }
    const level = reasons.some(r => r.level === 'bad') ? 'bad' : (reasons.some(r => r.level === 'warn') ? 'warn' : 'ok');
    return { level, reasons, cm };
  }

  function renderFitDetailHTML(kind, id) {
    const cur = state.pickSize[id] || 'M';
    const fit = checkItemFit(kind, id, cur);
    const { dims, waterH } = getTankSpace();
    const chips = true ? `
      <div class="modal-section-title">${L('📏 크기 선택 (＋ 버튼에 적용)', '📏 Pick a size (used by ＋)', '📏 サイズ選択（＋に適用）')}</div>
      <div class="size-chips">
        ${SIZE_VARIANTS.map(v => {
          const f = checkItemFit(kind, id, v.id);
          return `<button type="button" class="size-chip ${cur === v.id ? 'active' : ''}" data-pick-size="${v.id}" data-pick-id="${id}" data-pick-kind="${kind}">
            <strong>${v.id}</strong><span>${f.cm.w}×${f.cm.h}cm</span><span class="compat-badge ${f.level}">${FIT_LABEL[f.level](kind)}</span>
          </button>`;
        }).join('')}
      </div>` : '';
    const head = kind === 'hardscape'
      ? `${fit.cm.w} × ${fit.cm.h} × ${fit.cm.d} cm`
      : L(`폭 ${fit.cm.w}cm · 최대 높이 ${fit.cm.h}cm`, `${fit.cm.w}cm wide · up to ${fit.cm.h}cm`, `幅 ${fit.cm.w}cm · 最大 ${fit.cm.h}cm`);
    return `
      <div class="compat-wrap">
        ${chips}
        <div class="compat-box ${fit.level}">
          <div class="compat-head">${FIT_LABEL[fit.level](kind)} · ${head}</div>
          <div class="compat-reason info">• ${L(`수조 ${dims.w}×${dims.d}×${dims.h}cm · 수심 약 ${waterH}cm`, `Tank ${dims.w}×${dims.d}×${dims.h}cm · water ≈${waterH}cm`, `水槽 ${dims.w}×${dims.d}×${dims.h}cm · 水深 約${waterH}cm`)}</div>
          ${fit.reasons.map(r => `<div class="compat-reason ${r.level}">• ${r.text}</div>`).join('')}
        </div>
      </div>`;
  }

  function renderLayoutSpaceHTML() {
    const { dims, waterH } = getTankSpace();
    const fp = getFootprintPct();
    const misfit = state.hardscapeItems.filter(it => checkItemFit('hardscape', it.id, it.size, true).level === 'bad').length;
    return `<div class="shop-summary">📏 ${L('수조', 'Tank', '水槽')} ${dims.w}×${dims.d}×${dims.h}cm · ${L('수심', 'Water', '水深')} ~${waterH}cm · ${L('바닥 점유', 'Floor used', '床占有')} <span style="${fp > 75 ? 'color:var(--c-amber);font-weight:700;' : ''}">${fp}%</span>${misfit ? ` · <span style="color:var(--c-bad);font-weight:700;">⛔ ${L(`안 들어가는 구조물 ${misfit}개`, `${misfit} item(s) don't fit`, `入らない素材 ${misfit}個`)}</span>` : ''}</div>`;
  }

  // ---- Substrate pros/cons · compatibility · color preview ----
  const SUBSTRATE_INFO = {
    bare: {
      pros: [['청소·환수가 가장 쉬움', 'Easiest to clean', '掃除が最も簡単'], ['우파루파·치어 관리에 안전', 'Safe for axolotls & fry', 'ウーパー・稚魚に安全']],
      cons: [['수초를 심을 수 없음', 'No rooted plants', '水草を植えられない'], ['바닥 반사로 물고기가 불안해할 수 있음', 'Reflections can stress fish', '底の反射で魚が落ち着かないことも']]
    },
    black_sand: {
      pros: [['수질 영향 없음 (중성)', 'pH neutral', '水質に影響なし（中性）'], ['체색이 선명하게 보임', 'Makes fish colors pop', '魚の体色が映える']],
      cons: [['영양분이 없어 수초엔 비료 필요', 'No nutrients for plants', '栄養がなく肥料が必要'], ['배설물·먹이 찌꺼기가 잘 보임', 'Shows debris easily', '汚れが目立つ']]
    },
    river_sand: {
      pros: [['고운 입자로 저층어·우파루파에 안전', 'Soft for bottom dwellers & axolotls', '細粒で底物・ウーパーに優しい'], ['자연스러운 하천 분위기', 'Natural river look', '自然な川の雰囲気']],
      cons: [['오래되면 굳어 혐기층이 생김', 'Compacts → anaerobic pockets', '固まると嫌気層ができる'], ['사이펀 청소 때 같이 빨려 올라옴', 'Gets sucked up when siphoning', '掃除で一緒に吸い込みやすい']]
    },
    akadama: {
      pros: [['약산성 연수를 유지', 'Keeps water soft & acidic', '弱酸性軟水を維持'], ['새우·음성수초에 적합', 'Good for shrimp & low-tech plants', 'エビ・陰性水草向き']],
      cons: [['6~12개월 지나면 입자가 부서짐', 'Breaks down in 6–12 months', '半年〜1年で粒が崩れる'], ['처음엔 물이 탁해짐', 'Clouds water at first', '立ち上げ時に濁る']]
    },
    aqua_soil: {
      pros: [['영양이 풍부해 수초 성장 최고', 'Rich nutrients for lush plants', '栄養豊富で水草がよく育つ'], ['약산성 연수로 만들어 줌', 'Softens and acidifies water', '弱酸性軟水にする']],
      cons: [['초기 암모니아 방출 → 물잡이 필수', 'Leaches ammonia early → cycle first', '初期にアンモニア放出→立ち上げ必須'], ['수명 1~2년, 가격이 비쌈', '1–2 year lifespan, pricey', '寿命1〜2年・高価']]
    },
    adsorp_soil: {
      pros: [['노폐물 흡착으로 물이 맑음', 'Absorbs waste → very clear water', '汚れを吸着し透明度が高い'], ['비쉬림프 번식에 최적', 'Best for bee shrimp breeding', 'ビーシュリンプ繁殖に最適']],
      cons: [['영양이 적어 수초용으론 부족', 'Few nutrients for plants', '水草用には栄養不足'], ['흡착력이 다하면 교체 필요', 'Replace once exhausted', '吸着力が切れたら交換']]
    },
    gravel: {
      pros: [['물이 잘 통해 저면여과에 적합', 'Great flow for under-gravel filters', '通水性が良く底面ろ過向き'], ['반영구적·세척해서 재사용', 'Long-lasting & washable', '半永久的・洗って再利用']],
      cons: [['틈새에 먹이 찌꺼기가 쌓임', 'Food gets trapped in gaps', '隙間に餌が溜まる'], ['우파루파 삼킴·저층어 수염 손상 위험', 'Axolotl ingestion & barbel damage', '誤飲・ヒゲ損傷の恐れ']]
    },
    coral_sand: {
      pros: [['pH·경도를 올려 알칼리성 유지', 'Raises pH & hardness', 'pH・硬度を上げる'], ['달팽이 껍질·라이브베어러에 좋음', 'Good for snails & livebearers', '貝殻・卵胎生魚に良い']],
      cons: [['약산성 어종·비쉬림프에 부적합', 'Bad for soft-water species', '弱酸性種・ビーに不向き'], ['수초가 잘 자라지 않음', 'Poor for plant growth', '水草が育ちにくい']]
    }
  };
  const tri = (a) => L(a[0], a[1], a[2]);

  function predictWaterFor(sub) {
    const netL = Math.max(20, state.computed?.netL || 55);
    let hardPhDelta = 0;
    let hardGhDelta = 0;
    state.hardscapeItems.forEach(item => {
      const def = HARDSCAPES.find(h => h.id === item.id);
      if (def) {
        const hsScale = def.phDelta >= 0.15 ? Math.min(1.4, Math.max(0.4, (sizeFactor(item.size) * 55) / netL)) : 1;
        hardPhDelta += def.phDelta * 0.65 * hsScale;
        if (def.phDelta >= 0.15) hardGhDelta += def.phDelta * 3.2 * hsScale;
      }
    });
    const pump = getAirPump();
    const hasSp = (state.selectedFilterIds || []).some(id => FILTERS.find(f => f.id === id)?.type === 'sponge');
    const co2Eff = pump.ratedL ? 0.6 : (hasSp ? 0.8 : 1);
    let co2PhDelta = 0;
    if (state.co2Mode === 'diy') co2PhDelta = -0.25 * ((state.co2Bps || 1.5) / 1.5) * co2Eff;
    else if (state.co2Mode === 'pressurized' && getLight().id !== 'off') co2PhDelta = -0.45 * ((state.co2Bps || 1.5) / 1.5) * co2Eff;
    const rawPh = 7.0 + sub.phDelta + hardPhDelta + co2PhDelta;
    return {
      ph: Number(Math.max(5.2, Math.min(8.6, rawPh)).toFixed(2)),
      gh: Number(Math.max(1.0, Math.min(18.0, 5.0 + sub.ghDelta + hardGhDelta)).toFixed(1))
    };
  }

  function checkSubstrateCompat(sub) {
    const stock = getOtherStock(null);
    const water = predictWaterFor(sub);
    const reasons = [];
    const add = (level, text) => reasons.push({ level, text });
    const has = (fn) => stock.filter(o => fn(o.sp));

    const phOut = stock.filter(o => water.ph < o.sp.ph[0] || water.ph > o.sp.ph[1]);
    if (phOut.length) {
      const far = phOut.some(o => water.ph < o.sp.ph[0] - 0.6 || water.ph > o.sp.ph[1] + 0.6);
      add(far ? 'bad' : 'warn', L(`예상 pH ${water.ph} → ${joinNames(phOut)} 적정 범위 밖`, `Expected pH ${water.ph} is outside ${joinNames(phOut)}'s range`, `予想pH ${water.ph} → ${joinNames(phOut)}の適正範囲外`));
    }
    if (has(s => s.cat === 'axolotl').length) {
      if (sub.id === 'gravel') add('bad', L('우파루파가 자갈을 삼켜 장폐색 위험', 'Axolotls can swallow gravel (impaction)', 'ウーパーが砂利を誤飲する危険'));
      else if (sub.softSoil || sub.id === 'coral_sand') add('warn', L('우파루파 입자 삼킴 우려 → 맨바닥·고운 모래 권장', 'Axolotls may swallow grains → bare or fine sand', 'ウーパーの誤飲注意→ベア・細砂推奨'));
    }
    if (has(isTurtleSp).length && sub.id === 'gravel') {
      add('bad', L('거북이 굵은 자갈을 삼켜 장폐색 위험 → 고운 모래·맨바닥 권장', 'Turtles can swallow coarse gravel (impaction) → fine sand or bare bottom', 'カメが大粒砂利を誤飲する危険 → 細砂・ベアタンク推奨'));
    }
    const bottom = has(isBottomDwellerSp);
    if (bottom.length && (sub.id === 'gravel' || sub.id === 'coral_sand')) {
      add('warn', L(`${joinNames(bottom)} 수염 손상 우려 (거친 입자)`, `Rough grains may hurt ${joinNames(bottom)}'s barbels`, `${joinNames(bottom)}のヒゲを傷める恐れ`));
    }
    const bee = has(isSoftWaterShrimp);
    if (bee.length && !sub.softSoil) {
      add(sub.id === 'coral_sand' ? 'bad' : 'warn', L(`${joinNames(bee)}는 약산성 소일 필요`, `${joinNames(bee)} need soft acidic soil`, `${joinNames(bee)}は弱酸性ソイルが必要`));
    }
    const diggers = has(s => s.shape === 'goldfish' || s.shape === 'crucian');
    if (diggers.length && sub.softSoil) {
      add('warn', L(`${joinNames(diggers)}가 바닥을 파헤쳐 소일이 무너지고 물이 탁해짐`, `${joinNames(diggers)} dig and crumble soil, clouding water`, `${joinNames(diggers)}が底を掘りソイルが崩れて濁る`));
    }
    if (has(s => s.shape === 'snail').length && sub.phDelta <= -0.4) {
      add('info', L('약산성에서는 달팽이 껍질이 약해질 수 있음', 'Acidic water can weaken snail shells', '弱酸性では貝殻が弱くなることも'));
    }
    const rooted = [...new Set(state.plantItems.map(p => p.id).filter(isRootedPlant))];
    if (rooted.length && sub.id === 'bare') add('bad', L(`배치된 수초 ${rooted.length}종을 심을 수 없음`, `${rooted.length} placed plant type(s) can't root`, `配置済み水草${rooted.length}種が植えられない`));
    else if (rooted.length && sub.plantBoost < 1) add('info', L('영양이 적어 뿌리 비료(루트탭)가 필요', 'Low nutrients → add root tabs', '栄養が少なく根肥料が必要'));

    if (!reasons.length) add('ok', L('현재 생물·수초와 문제없음', 'No issues with current livestock & plants', '現在の生体・水草と問題なし'));
    const level = reasons.some(r => r.level === 'bad') ? 'bad' : (reasons.some(r => r.level === 'warn') ? 'warn' : 'ok');
    return { level, reasons, water };
  }

  function drawSubstrateSwatches() {
    document.querySelectorAll('canvas[data-swatch-id]').forEach(cvs => {
      const s = SUBSTRATES.find(x => x.id === cvs.dataset.swatchId);
      if (!s) return;
      const ctx = cvs.getContext('2d');
      const W = cvs.width, H = cvs.height;
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#0e4a6e');
      g.addColorStop(1, '#06223a');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      const top = H * 0.48;
      const realSubIm = (SJ.REAL_FX && SJ.REAL_SUB && SJ.REAL_SUB[s.id] && SJ.realImg) ? SJ.realImg(SJ.REAL_SUB[s.id]) : null;
      if (realSubIm) {
        const sh = (H - top) * 1.18, sw = sh * realSubIm.naturalWidth / realSubIm.naturalHeight;
        ctx.imageSmoothingQuality = 'high';
        for (let x = 0; x < W; x += sw - 0.5) ctx.drawImage(realSubIm, x, H - sh, sw, sh);
        return;
      }
      if (s.id !== 'bare') {
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.9)';
        ctx.lineWidth = 2.2;
        for (let k = 0; k < 7; k++) {
          const x = W * 0.58 + k * 10;
          ctx.beginPath();
          ctx.moveTo(x, top + 1);
          ctx.quadraticCurveTo(x + 3, top - 8, x + 1, top - 12 - (k % 2) * 5);
          ctx.stroke();
        }
      }
      ctx.fillStyle = s.color;
      ctx.fillRect(0, top, W, H - top);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.fillRect(0, top, W, 1.5);
      if (s.id !== 'bare') {
        const r = s.id === 'gravel' ? 3.2 : (s.softSoil ? 2.2 : 1.2);
        ctx.fillStyle = s.grain;
        for (let i = 0; i < 90; i++) {
          const x = (i * 37) % W;
          const y = top + 3 + ((i * 13) % Math.max(4, H - top - 5));
          ctx.beginPath();
          ctx.arc(x, y, r + (i % 3) * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    });
  }

  // typical bulk density (kg/L), retail pack sizes and usual depth range per substrate
  const SUB_CALC = {
    black_sand: { kgPerL: 1.5, unit: 'kg', packs: [10, 5, 2], depth: [2, 4], plantDepth: 5 },
    river_sand: { kgPerL: 1.5, unit: 'kg', packs: [10, 5, 2], depth: [2, 4], plantDepth: 5 },
    akadama: { kgPerL: 0.75, unit: 'L', packs: [14, 2], depth: [3, 6], plantDepth: 5 },
    aqua_soil: { kgPerL: 1.0, unit: 'L', packs: [9, 3], depth: [5, 8], plantDepth: 6 },
    adsorp_soil: { kgPerL: 1.0, unit: 'L', packs: [8, 3], depth: [3, 5], plantDepth: 5 },
    gravel: { kgPerL: 1.6, unit: 'kg', packs: [10, 5, 2], depth: [3, 5], plantDepth: 5 },
    coral_sand: { kgPerL: 1.3, unit: 'kg', packs: [10, 5, 2], depth: [2, 4], plantDepth: 4 }
  };
  // fewest bags with the least leftover: try counts of the biggest bag, fill the rest greedily
  function packPlan(need, packs) {
    let best = null;
    const walk = (k, rest, plan) => {
      if (k === packs.length - 1) {
        const n = Math.max(0, Math.ceil(rest / packs[k] - 1e-9));
        const full = plan.concat([[packs[k], n]]);
        const total = full.reduce((a, [sz, c]) => a + sz * c, 0), bags = full.reduce((a, [, c]) => a + c, 0);
        const score = (total - need) * 3 + bags;      // little leftover first, then fewer bags
        if (!best || score < best.score) best = { plan: full.filter(([, c]) => c > 0), total, score };
        return;
      }
      const max = Math.ceil(Math.max(0, rest) / packs[k]);
      for (let n = 0; n <= max; n++) walk(k + 1, rest - n * packs[k], plan.concat([[packs[k], n]]));
    };
    walk(0, need, []);
    return best;
  }
  function substrateCalc() {
    const sub = getSubstrate();
    const cfg = SUB_CALC[sub.id];
    if (!cfg) return null;
    const dims = getTankDims();
    const avg = Math.max(0.5, state.substrateDepthCm || 0), slope = Math.max(0, Math.min(state.substrateSlopeCm || 0, avg * 2 - 1));
    const front = Math.max(0.5, avg - slope / 2), back = Math.max(0.5, avg + slope / 2);
    const areaCm2 = dims.w * dims.d;
    let moundCm = 0;
    if (SJ.terrainOn() && SJ.terrainProfile) { for (let i = 0; i <= 40; i++) moundCm += SJ.terrainProfile(state.substrateShape, i / 40) * (state.substrateShapeCm || 0); moundCm /= 41; }
    const volL = areaCm2 * avg / 1000 + areaCm2 * 0.6 * moundCm / 1000;
    const needL = volL * 1.1;                     // +10% for settling and rinsing loss
    const kg = needL * cfg.kgPerL;
    const need = cfg.unit === 'L' ? needL : kg;
    return { sub, cfg, dims, avg, front, back, slope, moundCm, volL, needL, kg, need, plan: packPlan(need, cfg.packs) };
  }

  const SUB_USE = {
    bare: () => L('용도: 청소 쉬움 · 치어·우파루파', 'For: easy cleaning · fry, axolotls', '用途：掃除が楽・稚魚・ウーパー'),
    black_sand: () => L('용도: 무난 · 열대어 전반', 'For: all-round · most tropicals', '用途：万能・熱帯魚全般'),
    river_sand: () => L('용도: 코리도라스·미꾸리·우파루파', 'For: corydoras, loaches, axolotls', '用途：コリドラス・ドジョウ・ウーパー'),
    akadama: () => L('용도: 새우·음성수초', 'For: shrimp, low-light plants', '用途：エビ・陰性水草'),
    aqua_soil: () => L('용도: 수초 위주 레이아웃', 'For: planted layouts', '用途：水草中心のレイアウト'),
    adsorp_soil: () => L('용도: CRS·비쉬림프', 'For: crystal / bee shrimp', '用途：ビーシュリンプ'),
    gravel: () => L('용도: 금붕어·계류어', 'For: goldfish, stream fish', '用途：金魚・渓流魚'),
    coral_sand: () => L('용도: 아프리카 시클리드(경수)', 'For: African cichlids (hard water)', '用途：アフリカンシクリッド（硬水）')
  };
  function renderSubstrateHTML() {
    const cur = getSubstrate();
    const { dims } = getTankSpace();
    const prev = state.prevSubstrateId && state.prevSubstrateId !== cur.id ? SUBSTRATES.find(s => s.id === state.prevSubstrateId) : null;
    const info = SUBSTRATE_INFO[cur.id] || { pros: [], cons: [] };
    const compat = checkSubstrateCompat(cur);
    const nothingYet = !Object.values(state.stockCounts || {}).some(n => n > 0) && !(state.plantItems || []).length;
    const volL = Math.round(dims.w * dims.d * state.substrateDepthCm / 100) / 10;
    return `
      <div class="section-block">
        <div class="section-label"><span>${L('바닥재 8종 · 누르면 위 수조에 바로 미리보기', '8 substrates · tap to preview in the tank', '底床8種・タップで水槽にプレビュー')}</span></div>
        <div class="grid-2">
          ${SUBSTRATES.map(s => {
            const cc = checkSubstrateCompat(s);
            if (nothingYet) return `
              <button type="button" class="choice-card ${cur.id === s.id ? 'active' : ''}" data-substrate="${s.id}">
                <canvas class="sub-swatch" width="240" height="44" data-swatch-id="${s.id}"></canvas>
                <span class="choice-title">${loc(s.name)}</span>
                <span class="choice-meta" style="color:var(--c-info)">${SUB_USE[s.id] ? SUB_USE[s.id]() : ''}</span>
                <span class="choice-meta">pH ${s.phDelta >= 0 ? '+' : ''}${s.phDelta}</span>
              </button>`;
            return `
              <button type="button" class="choice-card ${cur.id === s.id ? 'active' : ''}" data-substrate="${s.id}">
                <canvas class="sub-swatch" width="240" height="44" data-swatch-id="${s.id}"></canvas>
                <span class="choice-title">${loc(s.name)}</span>
                <span class="choice-meta"><span class="compat-badge ${cc.level}">${COMPAT_LABEL[cc.level]()}</span>pH ${s.phDelta >= 0 ? '+' : ''}${s.phDelta}</span>
              </button>`;
          }).join('')}
        </div>
        ${prev ? `<button type="button" class="btn btn-sm" data-substrate="${prev.id}">↩ ${L('직전 바닥재와 비교', 'Compare with previous', '直前の底床と比較')}: ${loc(prev.name)}</button>` : ''}
      </div>
      <div class="section-block">
        <div class="compat-head">${loc(cur.name)} <span class="choice-meta">· ${loc(cur.desc)}</span></div>
        <div class="pc-grid">
          <div class="pc-col pros"><div class="pc-title">👍 ${L('장점', 'Pros', '長所')}</div>${info.pros.map(p => `<div>• ${tri(p)}</div>`).join('')}</div>
          <div class="pc-col cons"><div class="pc-title">👎 ${L('단점', 'Cons', '短所')}</div>${info.cons.map(p => `<div>• ${tri(p)}</div>`).join('')}</div>
        </div>
        ${nothingYet ? `<div class="compat-box info"><div class="compat-reason info">• ${L('아직 생물·수초가 없어 궁합 대신 용도를 보여 드려요. 수초를 심을 계획이면 영양소일, 바닥을 뒤지는 물고기(코리도라스·미꾸리)는 고운 모래가 좋아요. 생물·수초를 넣으면 여기서 궁합을 확인할 수 있어요.', 'No livestock or plants yet, so each substrate shows what it is for. Planning rooted plants? Nutrient soil. Bottom-sifting fish (corydoras, loaches)? Fine sand. Once you add livestock or plants, the match shows here.', 'まだ生体・水草がないので、相性の代わりに用途を表示しています。水草を植えるなら栄養系ソイル、底をあさる魚（コリドラス・ドジョウ）なら細かい砂がおすすめ。生体・水草を入れるとここで相性を確認できます。')}</div></div>` : `<div class="compat-box ${compat.level}">
          <div class="compat-head">${COMPAT_LABEL[compat.level]()} · ${L('현재 생물·수초와의 궁합', 'Match with current livestock & plants', '現在の生体・水草との相性')}</div>
          ${compat.reasons.map(r => `<div class="compat-reason ${r.level}">• ${r.text}</div>`).join('')}
        </div>`}
        <div class="shop-summary">💧 ${L('예상 수질', 'Expected water', '予想水質')}: pH ${compat.water.ph} · GH ${compat.water.gh}</div>
        ${cur.id !== 'bare' ? `
          <div>
            <div class="section-label" style="font-size:11.5px;">
              <span>${L('바닥재 포설 두께', 'Substrate Depth', '底床の厚さ')}</span>
              <span>${state.substrateDepthCm} cm</span>
            </div>
            <input id="rngSubDepth" type="range" min="1" max="10" step="1" value="${state.substrateDepthCm}">
            <div class="section-label" style="font-size:11.5px; margin-top:6px;">
              <span>${L('앞뒤 경사 (뒤쪽을 더 높게)', 'Front-to-back slope (back higher)', '前後の傾斜（奥を高く）')}</span>
              <span>${state.substrateSlopeCm || 0} cm</span>
            </div>
            <input id="rngSubSlope" type="range" min="0" max="8" step="1" value="${state.substrateSlopeCm || 0}">
            <div class="section-label" style="font-size:11.5px; margin-top:8px;">
              <span>${L('바닥 모양 (좌우 지형)', 'Floor shape (across the tank)', '底床の形（左右の地形）')}</span>
            </div>
            <select id="selSubShape" class="filter-select" style="width:100%;">${SJ.SUB_SHAPES.map(k => `<option value="${k}" ${(state.substrateShape || 'flat') === k ? 'selected' : ''}>${subShapeLabel(k)}</option>`).join('')}</select>
            ${(state.substrateShape || 'flat') !== 'flat' ? `
            <div class="section-label" style="font-size:11.5px; margin-top:6px;">
              <span>${L('둔덕 높이 (바닥재 위로 더 쌓는 높이)', 'Mound height (extra above the substrate)', '盛り上げの高さ（底床の上に足す高さ）')}</span>
              <span>${state.substrateShapeCm || 0} cm</span>
            </div>
            <input id="rngSubShape" type="range" min="1" max="12" step="1" value="${state.substrateShapeCm || 0}">` : ''}
          </div>
          ${renderSubstrateCalcHTML()}
        ` : ''}
      </div>`;
  }

  function subShapeLabel(k) {
    return ({
      flat: () => L('평평하게', 'Flat', 'フラット'),
      left: () => L('왼쪽 높게 (오른쪽이 낮은 경사)', 'High left, low right', '左を高く（右へ下る傾斜）'),
      right: () => L('오른쪽 높게 (왼쪽이 낮은 경사)', 'High right, low left', '右を高く（左へ下る傾斜）'),
      island: () => L('가운데 둔덕 (섬 구도)', 'Centre mound (island)', '中央を盛る（アイランド）'),
      valley: () => L('양쪽 높게 · 가운데 길 (오목 구도)', 'High on both sides · path in the middle (U shape)', '両側を高く・中央に道（凹型）'),
      terrace_l: () => L('왼쪽 계단 (테라스)', 'Terrace on the left', '左に段（テラス）'),
      terrace_r: () => L('오른쪽 계단 (테라스)', 'Terrace on the right', '右に段（テラス）')
    }[k] || (() => k))();
  }
  // =========================================================================
  // 🎨 COMPOSITION — rule-of-thirds / golden-ratio guide lines and layout style templates
  // =========================================================================
  SJ.COMP_GUIDE = (() => { try { return localStorage.getItem('aq_comp') || 'off'; } catch (e) { return 'off'; } })();
  const COMP_LINES = { thirds: [1 / 3, 2 / 3], golden: [0.382, 0.618] };
  // the three classic outlines of a layout: how high things stand from left (0) to right (1), as a share of the water height
  const COMP_SHAPES = {
    tri_l: { name: () => L('삼각 구도 (왼쪽 높게)', 'Triangle (high on the left)', '三角構図（左が高い）'), f: (u) => 0.9 - 0.78 * Math.pow(u, 0.85),
      tip: () => L('왼쪽 끝을 가장 높게 하고 오른쪽으로 갈수록 낮아지게 놓아요. 높은 쪽에는 키 큰 유목과 후경초를, 낮은 쪽에는 전경초와 빈 공간을 두면 시선이 비스듬히 흘러요.', 'Highest at the left end, falling away to the right. Tall wood and background plants on the high side, carpet plants and open water on the low side, so the eye travels along the slope.', '左端を最も高くし、右へ行くほど低くします。高い側に背の高い流木と後景草、低い側に前景草と空間を置くと、視線が斜めに流れます。') },
    tri_r: { name: () => L('삼각 구도 (오른쪽 높게)', 'Triangle (high on the right)', '三角構図（右が高い）'), f: (u) => 0.9 - 0.78 * Math.pow(1 - u, 0.85),
      tip: () => L('오른쪽 끝을 가장 높게 하고 왼쪽으로 갈수록 낮아지게 놓아요. 높은 쪽에는 키 큰 유목과 후경초를, 낮은 쪽에는 전경초와 빈 공간을 두면 시선이 비스듬히 흘러요.', 'Highest at the right end, falling away to the left. Tall wood and background plants on the high side, carpet plants and open water on the low side, so the eye travels along the slope.', '右端を最も高くし、左へ行くほど低くします。高い側に背の高い流木と後景草、低い側に前景草と空間を置くと、視線が斜めに流れます。') },
    concave: { name: () => L('오목 구도 (양쪽 높게)', 'Concave (high at both sides)', '凹型構図（両側が高い）'), f: (u) => 0.14 + 0.74 * Math.pow(Math.abs(u - 0.618) / (u < 0.618 ? 0.618 : 0.382), 1.5),
      tip: () => L('양쪽을 높게 쌓고, 한가운데에서 조금 벗어난 곳을 낮게 비워 길이나 골짜기처럼 보이게 해요. 비운 자리 뒤로 시선이 빠져 깊이감이 가장 잘 살아나요.', 'Build both sides high and leave a low, open gap a little off centre, like a path or a valley. The eye is drawn through the gap, which gives the strongest sense of depth.', '両側を高くし、中央から少し外れた所を低く空けて、道や谷のように見せます。空いた所の奥へ視線が抜け、奥行きが最もよく出ます。') },
    convex: { name: () => L('볼록 구도 (섬처럼)', 'Convex (an island)', '凸型構図（島のように）'), f: (u) => 0.12 + 0.76 * Math.exp(-Math.pow((u - 0.4) / 0.22, 2)),
      tip: () => L('한가운데에서 조금 벗어난 곳에 돌·유목과 수초를 섬처럼 모아 높이고, 양옆은 낮게 비워요. 작은 수조에 잘 어울리고 물고기가 헤엄칠 공간이 넓어요.', 'Gather stones, wood and plants into an island a little off centre and keep both sides low and open. It suits small tanks and leaves plenty of swimming room.', '中央から少し外れた所に石・流木と水草を島のようにまとめて高くし、両脇は低く空けます。小型水槽によく合い、魚の泳ぐ空間が広くとれます。') }
  };
  // the "main subject": the biggest stone or piece of wood standing on the floor
  const BIO_SUBJECT_EXCL = new Set(['bio_catappa', 'bio_leaf_litter', 'bio_alder_cones', 'bio_seed_pods', 'bio_pebbles', 'bio_gravel_pile']);
  function compSubject() {
    let best = null, area = 0;
    state.hardscapeItems.forEach(it => {
      if (!/^(st_|dw_|dc_|bio_)/.test(it.id) || BIO_SUBJECT_EXCL.has(it.id) || FLOAT_IDS.has(it.id) || TOP_IDS.has(it.id) || SIDE_IDS.has(it.id)) return;
      const c = getItemCm(it.id, it.size), a = c.w * c.h * (it.id.startsWith('dc_') ? 0.5 : 1);
      if (a > area) { area = a; best = it; }
    });
    return best;
  }
  function compAdvice() {
    const lines = COMP_LINES[SJ.COMP_GUIDE] || COMP_LINES.golden;
    const it = compSubject();
    if (!it) return { it: null, line: null, txt: L('주인공이 될 돌·유목이 없어요. 돌·유목 없이 수초로만 꾸민다면(더치 스타일) 색이 가장 눈에 띄는 무리를 세로선 근처에 두세요.', 'No stone or wood to be the main subject. For a plants-only (Dutch) layout, put the most eye-catching group near a vertical line.', '主役になる石・流木がありません。水草だけ（ダッチ）なら、最も目立つ色の群れを縦線の近くに置きましょう。'), lv: 'info' };
    const nx = it.nx, line = lines.reduce((a, b) => (Math.abs(b - nx) < Math.abs(a - nx) ? b : a)), d = Math.abs(line - nx);
    const name = `${loc(HARDSCAPES.find(h => h.id === it.id)?.name || '').split(' (')[0].split('（')[0]} ${it.size || 'M'}`;
    const side = line < 0.5 ? L('왼쪽', 'left', '左') : L('오른쪽', 'right', '右');
    if (d < 0.05) return { it, line, ok: true, lv: 'ok', txt: L(`주인공(${name})이 ${side} 선 위에 있어요. 반대쪽은 비워 두면 시선이 자연스럽게 흘러요.`, `The main subject (${name}) sits on the ${side} line. Keep the other side open so the eye can travel.`, `主役（${name}）が${side}の線上にあります。反対側は空けておくと視線が自然に流れます。`) };
    if (Math.abs(nx - 0.5) < 0.08) return { it, line, lv: 'warn', txt: L(`주인공(${name})이 한가운데에 있어 화면이 둘로 나뉘어 보여요. 왼쪽이나 오른쪽 선으로 옮겨 보세요.`, `The main subject (${name}) is dead centre, which splits the view in two. Try moving it onto the left or right line.`, `主役（${name}）が真ん中にあり、画面が二分されて見えます。左右どちらかの線へ動かしてみましょう。`) };
    return { it, line, lv: 'info', txt: L(`주인공(${name})을 ${side} 선에 맞추면 더 안정돼 보여요 (지금 ${Math.round(d * 100)}% 떨어짐).`, `Line the main subject (${name}) up with the ${side} line for a steadier look (now ${Math.round(d * 100)}% off).`, `主役（${name}）を${side}の線に合わせるとより安定して見えます（今は${Math.round(d * 100)}%ずれ）。`) };
  }
  // a few more things a layout is usually judged by, read from what is placed (nothing to fill in): at most three, the most telling first
  // how much of the tank's width the floor's plants and pieces take up (0 … 1), from where they were last drawn
  function floorCover() {
    const cv = document.getElementById('aquariumCanvas'); if (!cv) return 1;
    const tk = SJ.get2DTankBounds({ width: cv.offsetWidth, height: cv.offsetHeight }), B = state._itemBounds || [];
    const iv = B.filter(b => { const p = state.plantItems.find(x => x.uid === b.uid); return p ? (PLANTS.find(d => d.id === p.id) || {}).zone !== 'fl' : state.hardscapeItems.some(x => x.uid === b.uid && !FLOAT_IDS.has(x.id) && !TOP_IDS.has(x.id)); })
      .map(b => [Math.max(tk.x, b.x + b.w * 0.1), Math.min(tk.x + tk.w, b.x + b.w * 0.9)]).filter(([a, c]) => c > a).sort((p, q) => p[0] - q[0]);
    let cov = 0, end = tk.x; iv.forEach(([a, c]) => { if (c > end) { cov += c - Math.max(a, end); end = c; } });
    return tk.w > 0 ? cov / tk.w : 1;
  }
  function compTips() {
    const T = [], hname = (it) => loc(HARDSCAPES.find(x => x.id === it.id)?.name || '').split(' (')[0].split('（')[0], pname = (it) => loc(PLANTS.find(x => x.id === it.id)?.name || '').split(' (')[0].split('（')[0];
    const floor = state.hardscapeItems.filter(it => /^(st_|dw_|dc_|bio_)/.test(it.id) && !BIO_SUBJECT_EXCL.has(it.id) && !FLOAT_IDS.has(it.id) && !TOP_IDS.has(it.id) && !SIDE_IDS.has(it.id));
    const area = (it) => { const c = getItemCm(it.id, it.size); return c.w * c.h; };
    // 1. the main subject hidden behind plants drawn in front of it
    const sub = compSubject(), B = state._itemBounds || [], seq = state._drawSeq || [], bOf = (u) => B.find(b => b.uid === u);
    const sb = sub && bOf(sub.uid), si = sub ? seq.findIndex(e => e.uid === sub.uid) : -1;
    if (sb && si >= 0 && sb.w > 4 && sb.h > 4) {
      const front = seq.slice(si + 1).map(e => state.plantItems.find(p => p.uid === e.uid)).filter(p => p && (PLANTS.find(d => d.id === p.id) || {}).zone !== 'fg').map(p => ({ p, b: bOf(p.uid) })).filter(o => o.b);
      let cov = 0; const by = new Map(), N = 12;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const x = sb.x + sb.w * (i + 0.5) / N, y = sb.y + sb.h * (j + 0.5) / N;
        const o = front.find(o => x >= o.b.x + o.b.w * 0.15 && x <= o.b.x + o.b.w * 0.85 && y >= o.b.y && y <= o.b.y + o.b.h);   // (a plant's box is wider than its leaves)
        if (o) { cov++; by.set(o.p.id, (by.get(o.p.id) || 0) + 1); }
      }
      if (cov > N * N * 0.5) { const top = [...by.entries()].sort((a, b) => b[1] - a[1])[0][0], nm = pname({ id: top });
        T.push({ lv: 'warn', k: 'hidden', txt: L(`주인공(${hname(sub)})의 절반 넘게가 앞쪽 수초(${nm})에 가려요. 수초를 골라 ⧉ 로 뒤로 보내거나 옆으로 옮기면 주인공이 살아나요.`, `More than half of the main subject (${hname(sub)}) is hidden by a plant in front (${nm}). Pick the plant and send it back with ⧉, or move it aside.`, `主役（${hname(sub)}）の半分以上が手前の水草（${nm}）に隠れています。水草を選んで ⧉ で後ろへ送るか、横へ動かすと主役が引き立ちます。`) }); }
    }
    // 2. a stone group all of one size: one stone should lead (the group: stones of the biggest one's kind gathered round it; scattered stones are not a group)
    const all = floor.filter(it => it.id.startsWith('st_')).sort((a, b) => area(b) - area(a));
    const stones = all.length ? all.filter(it => it.id === all[0].id && Math.abs(it.nx - all[0].nx) <= 0.25) : [];
    if (stones.length >= 3 && area(stones[1]) >= area(stones[0]) * 0.85)
      T.push({ lv: 'info', k: 'sizes', txt: L(`돌 ${stones.length}개의 크기가 비슷해요. 가장 중요한 돌 하나를 확실히 크게(주석), 나머지는 점점 작게 하면 돌 무리에 중심이 생겨요.`, `The ${stones.length} stones are much the same size. Make one clearly the biggest (the main stone) and the rest step down, so the group has a centre.`, `石${stones.length}個の大きさが似ています。一番大事な石を一つはっきり大きく（親石）、残りを段々小さくすると石組に中心ができます。`) });
    // 3. a mirror image: the two biggest pieces the same size, one each side of the centre at the same distance
    const big = floor.slice().sort((a, b) => area(b) - area(a));
    if (big.length >= 2) { const [a, b] = big, r = area(b) / area(a);
      if (r >= 0.8 && Math.abs(a.nx + b.nx - 1) < 0.06 && Math.abs(a.nx - 0.5) > 0.12)
        { const nm = a.id === b.id ? L(`${hname(a)} 2개`, `two ${hname(a)} pieces`, `${hname(a)}2つ`) : `${hname(a)} · ${hname(b)}`;
          T.push({ lv: 'info', k: 'mirror', txt: L(`가운데를 사이에 두고 양쪽 구조물(${nm})이 거울처럼 같아 보여요. 한쪽을 더 크게 하거나 위치를 조금 비틀면 자연스러워요.`, `The pieces either side of the centre (${nm}) mirror each other. Make one bigger or shift one a little for a more natural look.`, `中央をはさんで両側の構造物（${nm}）が鏡のように見えます。片方を大きくするか位置を少しずらすと自然です。`) }); } }
    // 4. plants but nothing low at the front
    const pls = state.plantItems.filter(p => (PLANTS.find(d => d.id === p.id) || {}).zone !== 'fl');   // (floating plants do not count)
    const zn = (p) => (PLANTS.find(d => d.id === p.id) || {}).zone;
    // (only for a planted layout on plant soil: a jungle, a native brook or pond leaves its floor open on purpose)
    if (getSubstrate().softSoil && pls.length >= 5 && !pls.some(p => zn(p) === 'fg') && pls.filter(p => zn(p) === 'bg').length < pls.length * 0.6 && !state.hardscapeItems.some(it => it.id.startsWith('bio_')) && floorCover() < 0.6)
      T.push({ lv: 'info', k: 'front', txt: L('수초는 있는데 낮은 전경초가 없어 바닥 앞쪽이 비어 보여요. 앞쪽에 전경초를 조금 깔면 높낮이가 이어져 깊이감이 생겨요.', 'There are plants but no low foreground ones, so the front of the floor looks bare. A little carpet at the front links the heights and adds depth.', '水草はありますが低い前景草がなく、底の手前が空いて見えます。手前に前景草を少し敷くと高さがつながり奥行きが出ます。') });
    return T.slice(0, 3);
  }
  // style templates: floor shape + hardscape + plants. A plant row [id, size, from, to] fills that span with plants side by side
  const SCAPE_TPL = [
    { id: 'iwagumi', icon: '🪨', name: () => L('이와구미', 'Iwagumi', '石組み'),
      desc: () => L('돌만으로 산의 풍경을 만드는 일본식 배치. 가장 큰 돌을 황금선에 두고, 낮은 카펫 수초로 바닥을 덮어요.', 'A Japanese stone-only landscape: the biggest stone on a golden line, the floor covered with a low carpet.', '石だけで山の景色をつくる日本式。最も大きい石を黄金線に置き、低い絨毯水草で床を覆います。'),
      shape: ['left', 4],
      hard: [['st_seiryu', 'L', 0.382, 0.47], ['st_seiryu', 'M', 0.55, 0.6], ['st_seiryu', 'S', 0.25, 0.63], ['st_seiryu', 'S', 0.7, 0.56]],
      plants: [['pl_hairgrass', 'M', 0.04, 0.96], ['pl_monte', 'S', 0.08, 0.92]] },
    { id: 'nature', icon: '🌳', name: () => L('네이처 (섬 구도)', 'Nature (island)', 'ネイチャー（アイランド）'),
      desc: () => L('둔덕 위 황금선 자리에 유목과 돌을 묻고, 모스·음성 수초로 자연의 한 장면처럼. 뒤는 줄기 수초로 감싸요.', 'Wood and stones bedded into a mound on the golden line, softened with moss and epiphytes, framed by stem plants behind — a slice of nature.', '盛り土の黄金線の位置に流木と石を埋め、モス・陰性水草で自然の一場面のように。後ろは有茎草で包みます。'),
      shape: ['island', 6],
      hard: [['dw_root', 'M', 0.4, 0.47], ['st_ohko', 'M', 0.31, 0.6], ['st_ohko', 'S', 0.54, 0.63]],
      plants: [['pl_rotala', 'M', 0.02, 0.2], ['pl_ludwigia_repens', 'M', 0.8, 0.98], ['pl_crypto_green', 'M', 0.66, 0.76], ['pl_christmas_moss', 'S', 0.4, 0.46], ['pl_buce', 'S', 0.5, 0.5], ['pl_staurogyne', 'S', 0.2, 0.3], ['pl_monte', 'S', 0.1, 0.9]] },
    { id: 'dutch', icon: '🌷', name: () => L('더치 (수초 정원)', 'Dutch (plant garden)', 'ダッチ（水草ガーデン）'),
      desc: () => L('돌·유목 없이 색과 잎 모양이 다른 수초 무리를 계단처럼 층층이. 낮은 수초로 비스듬한 \'길\'을 내요.', 'No stone or wood: groups of plants with contrasting colour and leaf shape, stepped in terraces, with a low diagonal "street".', '石・流木なしで、色や葉形の違う水草の群れを段々に。低い水草で斜めの「道」をつくります。'),
      shape: ['terrace_l', 6], hard: [],
      plants: [['pl_rotala_rotundifolia', 'M', 0.02, 0.14], ['pl_limnophila', 'M', 0.16, 0.3], ['pl_ammannia', 'M', 0.32, 0.42], ['pl_rotala_wallichii', 'M', 0.58, 0.7], ['pl_bacopa', 'M', 0.72, 0.84], ['pl_ludwigia_repens', 'M', 0.86, 0.98],
        ['pl_alternanthera', 'M', 0.22, 0.3], ['pl_hygro_pinnatifida', 'M', 0.5, 0.56], ['pl_staurogyne', 'S', 0.36, 0.5], ['pl_pogostemon', 'S', 0.62, 0.72], ['pl_marsilea', 'S', 0.04, 0.96]] },
    { id: 'triangle', icon: '📐', name: () => L('삼각 구도', 'Triangle', '三角構図'),
      desc: () => L('한쪽을 높이 쌓고 반대쪽으로 비스듬히 낮아지는 구도. 가지유목이 빈 쪽을 향해 뻗고, 낮은 쪽은 비워 헤엄칠 공간을 둬요.', 'High on one side, sloping down to the other. Branch wood reaches toward the open side, which stays clear for swimming.', '片側を高く盛り、反対側へ斜めに低くなる構図。枝流木が空いた側へ伸び、低い側は泳ぐ空間として空けます。'),
      shape: ['left', 7],
      hard: [['dw_branch', 'L', 0.24, 0.47], ['st_ohko', 'M', 0.16, 0.6], ['st_ohko', 'S', 0.38, 0.63]],
      plants: [['pl_rotala_rotundifolia', 'M', 0.02, 0.14], ['pl_ludwigia_repens', 'M', 0.16, 0.26], ['pl_javafern', 'M', 0.28, 0.34], ['pl_crypto_green', 'M', 0.38, 0.48], ['pl_staurogyne', 'S', 0.5, 0.62], ['pl_monte', 'S', 0.44, 0.96]] },
    { id: 'concave', icon: '🏞️', name: () => L('요(凹)형 구도', 'Concave (valley)', '凹型構図'),
      desc: () => L('양쪽을 높이고 가운데를 비워 골짜기처럼. 가운데 빈 길이 안쪽으로 이어져 깊이감이 생기고, 물고기 무리가 그 사이를 지나가요.', 'Both sides raised, the middle left open like a valley. The open path draws the eye inward and gives schools a lane to swim through.', '両側を高くし、中央を谷のように空ける構図。中央の道が奥へ続いて奥行きが生まれ、魚の群れがその間を通ります。'),
      shape: ['valley', 6],
      hard: [['dw_root', 'M', 0.22, 0.47], ['st_seiryu', 'M', 0.12, 0.6], ['st_seiryu', 'S', 0.34, 0.63], ['dw_branch', 'M', 0.8, 0.42], ['st_seiryu', 'M', 0.9, 0.57], ['st_seiryu', 'S', 0.7, 0.56]],
      plants: [['pl_rotala', 'M', 0.02, 0.12], ['pl_hygrophila', 'M', 0.14, 0.2], ['pl_limnophila', 'M', 0.86, 0.98], ['pl_crypto', 'M', 0.26, 0.32], ['pl_crypto_green', 'M', 0.7, 0.76], ['pl_christmas_moss', 'S', 0.22, 0.24], ['pl_anubias_petite', 'S', 0.8, 0.82], ['pl_hairgrass', 'S', 0.36, 0.66]] },
    { id: 'bonsai', icon: '🌲', name: () => L('본사이 (나무 한 그루)', 'Bonsai (single tree)', '盆栽（一本の木）'),
      desc: () => L('언덕 위에 모스를 올린 본사이 유목 한 그루. 낮은 카펫 수초가 들판처럼 깔려 작은 수조에도 잘 어울려요.', 'One bonsai tree with moss on a low hill, over a meadow of carpet plants. Suits small tanks well.', '低い丘にモスをのせた盆栽流木を一本。丈の低い前景草が草原のように広がり、小型水槽にもよく合います。'),
      shape: ['island', 5],
      hard: [['dw_bonsai', 'L', 0.6, 0.47], ['st_mountain', 'S', 0.44, 0.63], ['st_mountain', 'S', 0.74, 0.56]],
      plants: [['pl_christmas_moss', 'S', 0.56, 0.64], ['pl_anubias_petite', 'S', 0.46, 0.48], ['pl_cuba', 'S', 0.04, 0.96], ['pl_dwarf_sag', 'S', 0.04, 0.14], ['pl_dwarf_sag', 'S', 0.86, 0.96]] },
    { id: 'forest', icon: '🍃', name: () => L('숲 (가지 유목)', 'Forest (branch wood)', '森（枝流木）'),
      desc: () => L('레드무어·만자니타처럼 가는 가지 유목 몇 그루를 세워 숲처럼. 밑동은 규화목으로 받치고 모스와 음성 수초를 붙이면, 가지 사이로 작은 물고기 무리가 지나가요.', 'A few thin branch woods such as red moor and manzanita stood up like a forest, their feet held by petrified wood and dressed with moss and epiphytes — small schools weave between the branches.', 'レッドモーアやマンザニタのような細い枝流木を数本立てて森のように。根元を珪化木で支え、モスや陰性水草を付けると、枝の間を小型魚の群れが抜けていきます。'),
      shape: ['left', 6],
      hard: [['dw_redmoor', 'L', 0.3, 0.47], ['dw_manzanita', 'M', 0.5, 0.42], ['dw_redmoor', 'M', 0.14, 0.6], ['st_petrified', 'M', 0.38, 0.36], ['st_petrified', 'S', 0.58, 0.63], ['st_petrified', 'S', 0.22, 0.56]],
      plants: [['pl_rotala', 'M', 0.02, 0.1], ['pl_ludwigia_repens', 'M', 0.9, 0.98], ['pl_christmas_moss', 'S', 0.3, 0.34], ['pl_buce', 'S', 0.42, 0.42], ['pl_anubias_petite', 'S', 0.56, 0.58], ['pl_crypto_parva', 'S', 0.64, 0.74], ['pl_monte', 'S', 0.6, 0.96]] },
    { id: 'jungle', icon: '🌴', name: () => L('정글', 'Jungle', 'ジャングル'),
      desc: () => L('큰 잎 수초와 긴 발리스네리아가 수면까지 우거진 숲. 손질을 덜 해도 자연스럽고, 숨을 곳이 많아 겁 많은 물고기에게 좋아요.', 'A thicket of broad leaves and long vallisneria up to the surface. Looks natural with little trimming, and its cover suits shy fish.', '大きな葉の水草と長いバリスネリアが水面まで茂る森。手入れが少なくても自然に見え、隠れ場所が多いので臆病な魚に向きます。'),
      shape: ['flat', 6],
      hard: [['dw_mangrove', 'L', 0.36, 0.47], ['dw_root', 'M', 0.72, 0.42]],
      plants: [['pl_vallisneria', 'M', 0.02, 0.2], ['pl_vallisneria_spiralis', 'M', 0.84, 0.98], ['pl_sword', 'M', 0.54, 0.6], ['pl_water_sprite', 'M', 0.22, 0.26], ['pl_echinodorus_ozelot', 'M', 0.64, 0.66], ['pl_javafern', 'M', 0.36, 0.42], ['pl_anubias_barteri', 'M', 0.72, 0.76], ['pl_bolbitis', 'M', 0.46, 0.5], ['pl_crypto', 'M', 0.28, 0.34], ['pl_crypto_green', 'M', 0.78, 0.82], ['pl_sagittaria', 'S', 0.44, 0.6], ['pl_frogbit', 'S', 0.3, 0.5]] },
    { id: 'stream', icon: '🏔️', name: () => L('계류 (토종 냇가)', 'Stream (native brook)', '渓流（在来の小川）'),
      desc: () => L('둥근 강돌과 통나무, 토종 수초 몇 포기로 꾸민 냇가 바닥. 헤엄칠 공간이 넓어 피라미·버들치 같은 토종 민물고기에 맞아요.', 'A brook bed of rounded river stones, a log and a few native plants. Wide open water for native stream fish such as minnows and chubs.', '丸い川石と丸太、在来の水草を少し植えた小川の底。泳ぐ空間が広く、オイカワやアブラハヤなど在来の川魚に合います。'),
      shape: ['right', 4],
      hard: [['st_river', 'L', 0.68, 0.47], ['st_river', 'M', 0.84, 0.6], ['st_river', 'S', 0.5, 0.63], ['dw_log', 'M', 0.24, 0.42], ['st_river', 'S', 0.1, 0.56], ['bio_cobble', 'M', 0.4, 0.57], ['bio_gravel_pile', 'M', 0.56, 0.72]],
      plants: [['pl_hydrilla', 'M', 0.9, 0.98], ['pl_myriophyllum', 'M', 0.02, 0.08], ['pl_vallisneria_spiralis', 'M', 0.74, 0.78], ['pl_sagittaria', 'S', 0.3, 0.4]] },
    { id: 'pond', icon: '🪷', name: () => L('둠벙 (토종 연못)', 'Pond (native still water)', 'ため池（在来の止水）'),
      desc: () => L('물살 없는 둠벙처럼 토종 수초가 양옆에 우거지고 수면에 개구리밥이 뜬 구성. 송사리·붕어·미꾸리·버들붕어처럼 고인 물에 사는 토종어에 맞아요.', 'Like a still pond: native plants thick on both sides and duckweed on the surface. For native fish of standing water such as ricefish, crucian carp, loaches and paradise fish.', '流れのないため池のように、在来の水草が両側に茂り、水面にウキクサが浮かぶ構成。メダカ、フナ、ドジョウ、チョウセンブナなど止水にすむ在来魚に合います。'),
      shape: ['flat', 4],
      hard: [['dw_log', 'M', 0.34, 0.47], ['st_river', 'S', 0.56, 0.63], ['st_river', 'S', 0.16, 0.56], ['bio_reed', 'M', 0.9, 0.3], ['bio_leaf_litter', 'M', 0.66, 0.72], ['bio_twigs', 'S', 0.46, 0.8]],
      plants: [['pl_hydrilla', 'M', 0.03, 0.18], ['pl_myriophyllum', 'M', 0.8, 0.97], ['pl_hornwort', 'M', 0.7, 0.74], ['pl_vallisneria_spiralis', 'M', 0.22, 0.24], ['pl_sagittaria', 'S', 0.44, 0.62], ['pl_duckweed', 'S', 0.2, 0.28], ['pl_trapa', 'S', 0.74, 0.74]] },
    { id: 'riffle', icon: '🌊', name: () => L('모래 여울 (토종 바닥고기)', 'Sand riffle (native bottom fish)', '砂の瀬（在来の底生魚）'),
      desc: () => L('고운 모래 바닥을 넓게 비우고 판석과 강돌 몇 개만 놓은 여울. 모래무지·참종개·돌마자처럼 모래를 뒤지거나 파고드는 토종 바닥고기에 맞아요.', 'A riffle with a wide, open floor of fine sand and only a few slates and river stones. For native bottom fish that sift or dig into sand, such as sand gudgeons and spined loaches.', '細かい砂の底を広く空け、板石と川石を少しだけ置いた瀬。カマツカやシマドジョウの仲間のように、砂をあさったり潜ったりする在来の底生魚に合います。'),
      shape: ['left', 3],
      hard: [['st_slate', 'M', 0.2, 0.47], ['st_river', 'M', 0.1, 0.6], ['st_river', 'S', 0.34, 0.63], ['st_river', 'S', 0.86, 0.56], ['bio_pebbles', 'M', 0.56, 0.72], ['bio_gravel_pile', 'S', 0.74, 0.8]],
      plants: [['pl_vallisneria_spiralis', 'M', 0.03, 0.07], ['pl_hydrilla', 'M', 0.93, 0.97]] }
  ];
  function applyScapeTemplate(id) {
    const t = SCAPE_TPL.find(x => x.id === id);
    if (!t) return;
    SJ.historyCheckpoint();
    const W = getTankDims().w;
    const sz = (s, up) => { const o = ['S', 'M', 'L'], i = o.indexOf(s) + (W <= 40 ? -1 : (up && W >= 90 ? 1 : 0)); return o[Math.max(0, Math.min(2, i))]; };
    calculateEcosystem();
    const before = residentIssues();
    const wasBare = getSubstrate().id === 'bare', native = ['stream', 'pond', 'riffle'].includes(t.id);
    if (wasBare) { state.substrateId = native ? 'river_sand' : 'aqua_soil'; if (!(state.substrateDepthCm > 0)) state.substrateDepthCm = 5; }   // plants need something to root in
    state.substrateShape = t.shape[0]; state.substrateShapeCm = Math.max(2, Math.round(t.shape[1] * Math.min(1.6, Math.max(0.6, getTankDims().h / 36))));
    // keep floating / lid pieces (turtle docks, toppers); replace what stands on the floor
    const innerH = getTankSpace().innerH;
    state.hardscapeItems = state.hardscapeItems.filter(it => FLOAT_IDS.has(it.id) || TOP_IDS.has(it.id)).concat(
      t.hard.map(([hid, size, nx, nz], i) => {   // the group keeps its real spacing (cm) around the main piece, whatever the tank width
        let hidUse = hid;
        let s2 = sz(size, true);
        if (i && size !== t.hard[0][1] && s2 === sz(t.hard[0][1], true)) s2 = size;   // the main piece stays the biggest
        while (s2 !== 'S' && getItemCm(hidUse, s2).h > innerH) s2 = s2 === 'L' ? 'M' : 'S';
        if (getItemCm(hidUse, s2).h > innerH) {
          const cat0 = HARDSCAPES.find(h => h.id === hidUse)?.cat;
          const shorter = HARDSCAPES.filter(h => h.cat === cat0 && !FLOAT_IDS.has(h.id) && !TOP_IDS.has(h.id) && getItemCm(h.id, 'S').h <= innerH)
            .sort((a, b) => getItemCm(b.id, 'S').h - getItemCm(a.id, 'S').h)[0];
          if (shorter) { hidUse = shorter.id; s2 = 'S'; }
        }
        const anchor = t.hard[0][2], k = (60 / W) * sizeFactor(s2) / sizeFactor(size);
        return { uid: nextUid('hs'), id: hidUse, size: s2, nx: Math.max(0.06, Math.min(0.94, anchor + (nx - anchor) * k)), ny: 0.85, ...(nz == null ? {} : { nz }) };
      }));
    state.plantItems = [];
    t.plants.forEach(([pid, size, a, b]) => {
      const s2 = sz(size, false), step = Math.max(0.04, getItemCm(pid, s2).w * 0.9 / W);
      const n = Math.max(1, Math.round((b - a) / step) + 1);
      const isFl = PLANTS.find(p => p.id === pid)?.zone === 'fl';
      for (let i = 0; i < n; i++) state.plantItems.push({ uid: nextUid('pl'), id: pid, size: s2, nx: n === 1 ? (a + b) / 2 : a + (b - a) * i / (n - 1), ny: isFl ? 0.12 : 0.88 });
    });
    state.plantCounts = {};
    state.plantItems.forEach(it => { state.plantCounts[it.id] = (state.plantCounts[it.id] || 0) + 1; });
    let laid = '';
    if (wasBare) {   // soil lowers the pH and some stones raise it: with the stones in place, take sand if soil suits the residents less
      const hurt = (sid) => dryRun(() => { state.substrateId = sid; }, () => newIssues(before, residentIssues()).length);
      if (!native && hurt('aqua_soil') > hurt('river_sand')) state.substrateId = 'river_sand';
      laid = loc(getSubstrate().name).split(' (')[0].split('（')[0];
    }
    state.selectedUid = null; state.previewDays = 0;
    SJ.recalcAndRenderAll(true);
    SJ.renderSelectionBar();
    SJ.historyCheckpoint();
    state._presetSig = SJ.tankSig();
    addLog(L(`${t.icon} ${t.name()} 템플릿 적용`, `${t.icon} ${t.name()} template applied`, `${t.icon} ${t.name()}テンプレートを適用`));
    const harm = harmText(newIssues(before, residentIssues()), true);
    showToast(L(`${t.icon} ${t.name()} 배치로 바꿨어요 · ${laid ? `바닥재 ${laid} 추가 · ` : ''}물고기·장비는 그대로 · ↶ 로 되돌리기`, `${t.icon} Switched to the ${t.name()} layout · ${laid ? `added ${laid} · ` : ''}fish & gear unchanged · ↶ to undo`, `${t.icon} ${t.name()}の配置に変更 · ${laid ? `底床に${laid}を追加 · ` : ''}魚・機材はそのまま · ↶ で元に戻す`) + (harm ? '\n' + harm : ''), harm ? 'warn' : 'ok');
  }
  function renderCompHTML() {
    const adv = compAdvice();
    const b = (k, lab) => `<button type="button" class="btn btn-sm ${SJ.COMP_GUIDE === k ? 'active' : ''}" data-comp="${k}">${lab}</button>`;
    return `<details class="wiring-fold comp-fold" ${state._compOpen ? 'open' : ''}>
      <summary>🎨 ${L('구도 가이드 · 스타일 템플릿', 'Composition guide · style templates', '構図ガイド・スタイルテンプレート')}</summary>
      <div class="section-label" style="font-size:11.5px; margin-top:6px;"><span>${L('수조 위에 구도 선 보기', 'Show composition lines on the tank', '水槽に構図の線を表示')}</span></div>
      <div class="comp-row">${b('off', L('끄기', 'Off', 'オフ'))}${b('thirds', L('삼분할', 'Rule of thirds', '三分割'))}${b('golden', L('황금비', 'Golden ratio', '黄金比'))}</div>
      <div class="section-label" style="font-size:11.5px; margin-top:8px;"><span>${L('전체 모양(높낮이 흐름) 보기', 'Show an overall outline (how the height runs)', '全体の形（高さの流れ）を表示')}</span></div>
      <div class="comp-row">${b('tri_l', L('◣ 삼각(좌)', '◣ Triangle L', '◣ 三角(左)'))}${b('tri_r', L('◢ 삼각(우)', '◢ Triangle R', '◢ 三角(右)'))}${b('concave', L('⌣ 오목', '⌣ Concave', '⌣ 凹型'))}${b('convex', L('⌢ 볼록', '⌢ Convex', '⌢ 凸型'))}</div>
      ${COMP_SHAPES[SJ.COMP_GUIDE] ? `<div class="compat-reason info" id="compShapeTip">• <b>${COMP_SHAPES[SJ.COMP_GUIDE].name()}</b> — ${COMP_SHAPES[SJ.COMP_GUIDE].tip()}</div>` : ''}
      <div class="compat-reason ${adv.lv}">• ${adv.txt}</div>
      ${compTips().map(t => `<div class="compat-reason ${t.lv}" data-comp-tip="${t.k}">• ${t.txt}</div>`).join('')}
      ${adv.it && !adv.ok ? `<button type="button" class="btn btn-sm btn-teal" data-comp-snap="1" style="margin-top:6px;">🎯 ${L('주인공을 가까운 선으로 옮기기', 'Move the main subject onto the nearest line', '主役を近い線へ動かす')}</button>` : ''}
      <div class="section-label" style="font-size:11.5px; margin-top:10px;"><span>${L('스타일 템플릿', 'Style templates', 'スタイルテンプレート')}</span></div>
      <div class="comp-tpls">${SCAPE_TPL.map(t => `<button type="button" class="choice-card comp-tpl" data-scape-tpl="${t.id}"><canvas class="tpl-thumb" width="300" height="150" data-thumb-kind="scape" data-thumb-id="${t.id}" aria-hidden="true"></canvas><span class="choice-title">${t.icon} ${t.name()}</span><span class="choice-meta">${t.desc()}</span></button>`).join('')}</div>
      <div class="item-spec" style="margin-top:6px; white-space:normal; overflow:visible;">${L('템플릿은 바닥 모양·돌·유목·수초를 바꿔요. 물고기와 장비는 그대로이고, ↶ 로 되돌릴 수 있어요.', 'A template replaces the floor shape, stones, wood and plants. Fish and gear stay; ↶ undoes it.', 'テンプレートは底床の形・石・流木・水草を入れ替えます。魚と機材はそのまま、↶ で元に戻せます。')}</div>
    </details>`;
  }
  function drawCompGuide(ctx, tank) {
    if (COMP_SHAPES[SJ.COMP_GUIDE]) {   // an outline to build up to: dashed line with a faint fill beneath it
      const sh = COMP_SHAPES[SJ.COMP_GUIDE], top = tank.y + tank.h * surfNy(), bot = tank.y + tank.h, H = bot - top, N = 48;
      ctx.save(); ctx.beginPath(); ctx.rect(tank.x, top, tank.w, H); ctx.clip();
      ctx.beginPath(); for (let i = 0; i <= N; i++) { const u = i / N, x = tank.x + tank.w * u, y = bot - H * Math.max(0.05, Math.min(0.95, sh.f(u))); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.setLineDash([7, 5]); ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(253, 224, 71, 0.8)'; ctx.stroke(); ctx.setLineDash([]);
      ctx.lineTo(tank.x + tank.w, bot); ctx.lineTo(tank.x, bot); ctx.closePath(); ctx.fillStyle = 'rgba(253, 224, 71, 0.07)'; ctx.fill();
      const lab = sh.name(); ctx.font = '700 10px sans-serif'; const tw = ctx.measureText(lab).width;
      ctx.fillStyle = 'rgba(66, 32, 6, 0.75)'; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(tank.x + 6, top + 6, tw + 12, 15, 7); else ctx.rect(tank.x + 6, top + 6, tw + 12, 15); ctx.fill();
      ctx.fillStyle = '#fde68a'; ctx.textBaseline = 'middle'; ctx.fillText(lab, tank.x + 12, top + 13.5); ctx.textBaseline = 'alphabetic';
      ctx.restore(); return;
    }
    if (SJ.COMP_GUIDE === 'off' || !COMP_LINES[SJ.COMP_GUIDE]) return;
    const fr = COMP_LINES[SJ.COMP_GUIDE], top = tank.y + tank.h * surfNy(), H = tank.y + tank.h - top;
    const it = compSubject(), adv = it ? compAdvice() : null;
    ctx.save();
    ctx.setLineDash([6, 5]); ctx.lineWidth = 1.2;
    fr.forEach(f => {
      const x = tank.x + tank.w * f, hot = adv && adv.line === f;
      ctx.strokeStyle = hot ? 'rgba(253, 224, 71, 0.85)' : 'rgba(253, 224, 71, 0.45)';
      ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, tank.y + tank.h); ctx.stroke();
      const y = top + H * f;
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
      ctx.beginPath(); ctx.moveTo(tank.x, y); ctx.lineTo(tank.x + tank.w, y); ctx.stroke();
    });
    ctx.setLineDash([]);
    fr.forEach(fx => fr.forEach(fy => {   // the four "power points" where the lines cross
      ctx.beginPath(); ctx.arc(tank.x + tank.w * fx, top + H * fy, 5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.75)'; ctx.lineWidth = 1.5; ctx.stroke();
    }));
    if (it) {   // where the main subject stands
      const x = tank.x + Math.max(0, Math.min(1, it.nx)) * tank.w, y = tank.y + tank.h - 3;
      ctx.fillStyle = adv.ok ? 'rgba(74, 222, 128, 0.95)' : 'rgba(251, 146, 60, 0.95)';
      ctx.beginPath(); ctx.moveTo(x, y - 9); ctx.lineTo(x - 6, y); ctx.lineTo(x + 6, y); ctx.closePath(); ctx.fill();
    }
    const lab = SJ.COMP_GUIDE === 'thirds' ? L('삼분할 구도', 'Rule of thirds', '三分割構図') : L('황금비 구도', 'Golden ratio', '黄金比構図');
    ctx.font = '700 10px sans-serif';
    const tw = ctx.measureText(lab).width;
    ctx.fillStyle = 'rgba(66, 32, 6, 0.75)';
    ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(tank.x + 6, top + 6, tw + 12, 15, 7); else ctx.rect(tank.x + 6, top + 6, tw + 12, 15); ctx.fill();
    ctx.fillStyle = '#fde68a'; ctx.textBaseline = 'middle'; ctx.fillText(lab, tank.x + 12, top + 13.5); ctx.textBaseline = 'alphabetic';
    ctx.restore();
  }
  function renderSubstrateCalcHTML() {
    const c = substrateCalc();
    if (!c) return '';
    const u = c.cfg.unit;
    const fmt = (v) => (Math.round(v * 10) / 10).toLocaleString();
    const planTxt = c.plan ? c.plan.plan.map(([sz, n]) => `${sz}${u} × ${n}`).join(' + ') + ` = ${fmt(c.plan.total)}${u}` : '-';
    const [dmin, dmax] = c.cfg.depth;
    const plantsRooted = state.plantItems.some(it => isRootedPlant(it.id));
    const notes = [];
    if (c.front < 2 && plantsRooted) notes.push(['warn', L(`앞쪽 ${fmt(c.front)}cm는 뿌리 수초를 심기엔 얕아요 (전경초는 3cm 이상 권장)`, `Front depth ${fmt(c.front)} cm is shallow for rooted plants (3 cm+ for carpets)`, `前側${fmt(c.front)}cmは根を張る水草には浅め（前景草は3cm以上推奨）`)]);
    const subShort = loc(c.sub.name).split(' (')[0].split('（')[0];
    if (c.avg < dmin) notes.push(['warn', L(`${subShort}는 보통 ${dmin}~${dmax}cm로 깔아요 — 조금 얕아요`, `${subShort} is usually ${dmin}–${dmax} cm deep — a bit shallow`, `${subShort}は通常${dmin}〜${dmax}cm — やや浅め`)]);
    else if (c.avg > dmax) notes.push(['warn', L(`${dmax}cm보다 두꺼우면 바닥 깊은 곳에 물이 잘 돌지 않아 가스(혐기층)가 생길 수 있어요`, `Deeper than ${dmax} cm can create stagnant, anaerobic pockets`, `${dmax}cmより厚いと底の深部に嫌気層ができやすくなります`)]);
    else notes.push(['ok', L(`${subShort} 권장 두께 ${dmin}~${dmax}cm 안에 있어요`, `Within the usual ${dmin}–${dmax} cm`, `推奨の厚さ${dmin}〜${dmax}cmの範囲内です`)]);
    if (plantsRooted && c.back < c.cfg.plantDepth) notes.push(['info', L(`후경 수초를 심는 뒤쪽은 ${c.cfg.plantDepth}cm 이상이면 뿌리 내리기 좋아요 (경사를 주면 앞은 얕게 유지할 수 있어요)`, `For background plants aim for ${c.cfg.plantDepth} cm+ at the back (a slope keeps the front shallow)`, `後景草を植える奥側は${c.cfg.plantDepth}cm以上が理想（傾斜で前側は浅く保てます）`)]);
    return `<div class="sub-calc">
      <div class="sub-calc-head">🧮 ${L('바닥재 필요량 계산', 'Substrate calculator', '底床の必要量計算')}</div>
      <div class="sub-calc-grid">
        <div><span>${L('바닥 면적', 'Floor area', '底面積')}</span><b>${c.dims.w} × ${c.dims.d} cm</b></div>
        <div><span>${L('두께 (앞 / 평균 / 뒤)', 'Depth (front / avg / back)', '厚さ（前/平均/奥）')}</span><b>${fmt(c.front)} / ${fmt(c.avg)} / ${fmt(c.back)} cm</b></div>
        <div><span>${L('부피', 'Volume', '体積')}</span><b>${fmt(c.volL)} L</b></div>
        ${c.moundCm > 0 ? `<div style="grid-column:1/-1"><span>${L('둔덕·지형 (위 부피에 포함)', 'Mound / terrain (included above)', '盛り土・地形（上の体積に含む）')}</span><b>${subShapeLabel(state.substrateShape).split(' (')[0].split('（')[0]} · ${L('평균', 'avg', '平均')} +${fmt(c.moundCm)} cm</b></div>` : ''}
        <div><span>${L('여유 10% 포함', 'With 10% extra', '余裕10%込み')}</span><b>${fmt(c.needL)} L · ${L('약', '≈', '約')} ${fmt(c.kg)} kg</b></div>
      </div>
      <div class="sub-calc-buy" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;"><span>🛒 ${L('구매 추천', 'Suggested bags', '購入の目安')}: <b>${planTxt}</b></span><button type="button" class="btn btn-sm" data-list-open="1">${L('준비물 목록 보기 ›', 'Shopping list ›', '購入リスト ›')}</button></div>
      ${notes.map(([lv, tx]) => `<div class="compat-reason ${lv}">• ${tx}</div>`).join('')}
      <div class="sub-calc-note">${L('※ 외부 치수 기준이라 유리 두께만큼 조금 넉넉하게 계산돼요. 무게는 제품마다 다를 수 있는 일반적인 비중으로 추정했습니다.', '※ Based on outer dimensions, so it errs slightly high. Weight uses a typical density and varies by product.', '※ 外寸基準のためガラス厚分やや多めに計算されます。重さは一般的な比重による目安で、製品により異なります。')}</div>
    </div>`;
  }

  // =========================================================================
  // 8-B. AQUARIST INTELLIGENCE — Plant Triangle Balance, Zone Balance & Care Roadmap
  // =========================================================================
  function calcPlantBalance() {
    const plantCount = state.plantItems.length;
    const light = getLight();
    const hours = SJ.PHOTO_LEN || 8;
    const netL = Math.max(10, state.computed?.netL || 40);
    const effWpl = light.id === 'off' ? 0 : ((light.watts || 0) * ((state.lightBrightness ?? 80) / 100)) / netL;
    // Smooth continuous curve (~0.25 W/L → ~38, ~0.50 W/L → ~66, ~0.85+ W/L → 95–100) avoiding discrete tier cliffs
    const lightScore = light.id === 'off' ? 0 : Math.min(100, Math.round((12 + Math.min(1.0, effWpl / 0.85) * 86) * (hours / 8)));
    const co2Raw = (state.co2Mode === 'pressurized' && light.id !== 'off') ? Math.min(100, 58 + (state.co2Bps || 1.5) * 18) : (state.co2Mode === 'diy' ? Math.min(68, 32 + (state.co2Bps || 1.0) * 16) : 12);
    const hasSpF = (state.selectedFilterIds || []).some(id => FILTERS.find(f => f.id === id)?.type === 'sponge');
    const airPenalty = getAirPump().ratedL ? 0.65 : (hasSpF ? 0.82 : 1);
    const co2Score = Math.round(co2Raw * airPenalty);
    const sub = getSubstrate();
    const fertBase = (sub.id === 'aqua_soil' ? 32 : (sub.softSoil ? 18 : 12)) + (state.liquidFert ? 45 : 0) + Math.min(25, Math.round((state.nitrate || 0) * 0.9));
    const fertScore = Math.min(100, fertBase);
    let status = 'ok', risk = 'none', tip = L('광량·CO₂·영양 균형이 안정적이에요. 현재 점등 시간과 환수 주기를 유지하면 수초가 건강하게 자랍니다.', 'Light, CO₂, and nutrients are well balanced. Keep your current photoperiod and weekly water changes.', '光量・CO₂・栄養のバランスが良好です。今の点灯時間と換水ペースを維持しましょう。');
    const fixes = [];
    const curB = state.lightBrightness ?? 80;
    const dimTo = (ratio) => Math.max(20, Math.min(curB - 5, Math.round(curB * ratio / 5) * 5));
    if (plantCount === 0) {
      status = (state.liquidFert || lightScore >= 55) ? 'warn' : 'ok';
      risk = state.liquidFert ? 'diatom' : (lightScore >= 55 ? 'gsa' : 'none');
      if (state.liquidFert) fixes.push({ act: 'fert:0', label: L('🧪 액비 끄기', '🧪 Fert OFF', '🧪 液肥オフ') });
      if (lightScore >= 55 && curB > 20) {
        const sb = Math.max(20, Math.min(45, curB - 10));
        fixes.push({ act: `dim:${sb}`, label: L(`☀️ 밝기 ${sb}%`, `☀️ Dim ${sb}%`, `☀️ 明るさ${sb}%`) });
      }
      tip = state.liquidFert
        ? L('수초가 없는데 액비가 켜져 있어요 → 남은 양분이 이끼만 키우니 액비를 꺼 주세요.', 'Liquid fertilizer is ON with no plants — excess nutrients only fuel algae. Turn fertilizer off.', '水草がないのに液肥がオンです — 余分な栄養がコケを育てるためオフにしましょう。')
        : (lightScore >= 55
          ? L('수초 없이 조명이 밝아요 → 유리벽 녹점이끼·갈조가 쉽게 낍니다. 조명 밝기를 40~50%로 낮추거나 야간 소등을 챙겨 주세요.', 'Bright light with no plants invites glass algae & diatoms. Dim brightness to 40–50% and avoid leaving lights on extra hours.', '水草なしで照明が強めです。ガラス面のコケが出やすいので明るさを40〜50%に下げましょう。')
          : L('수초가 없는 구성입니다. 조명을 너무 강하게 켜지 않으면 이끼를 줄일 수 있어요.', 'No plants placed. Keep lighting brightness modest to minimize algae.', '水草なしのレイアウトです。照明を控えめにするとコケを抑えられます。'));
    } else if (light.id === 'off') {
      status = 'warn'; risk = 'none';
      fixes.push({ act: 'light:wrgb_plant', label: L('💡 조명 켜기', '💡 Turn light ON', '💡 照明オン') });
      tip = L('수초가 있지만 조명이 꺼져 있어요 → 광합성을 못 해 잎이 녹을 수 있습니다. 장비 → 조명에서 수초에 맞는 조명을 켜 주세요.', 'Plants are placed but lighting is OFF — plants cannot photosynthesize and will melt. Turn on a light under ⚙️ Gear → Light.', '水草がありますが照明がオフです — 光合成できず枯れる恐れがあります。機材→照明でライトを点けてください。');
    } else if (lightScore >= 68 && co2Score < 42) {
      status = 'bad'; risk = 'bba';
      const sugBright = dimTo(0.72);
      if (curB > 20) fixes.push({ act: `dim:${sugBright}`, label: L(`☀️ 밝기 ${sugBright}%`, `☀️ Dim to ${sugBright}%`, `☀️ 明るさ${sugBright}%`) });
      fixes.push({ act: 'co2:pressurized', label: L('🫧 CO₂ 켜기', '🫧 Add CO₂', '🫧 CO₂オン') });
      tip = curB > 20
        ? L(`광량(${lightScore}) 대비 CO₂(${co2Score})가 크게 부족해요 → 붓이끼(BBA)·실이끼 위험! 조명 밝기를 ${sugBright}%로 낮추거나 CO₂ 추가를 권장합니다.`,
          `High light (${lightScore}) with low CO₂ (${co2Score}) triggers BBA & hair algae! Dim brightness to ${sugBright}% or add CO₂.`,
          `光量(${lightScore})に対してCO₂(${co2Score})が不足→黒ヒゲゴケ・糸状ゴケのリスク！明るさを${sugBright}%に下げるかCO₂追加をおすすめします。`)
        : L(`광량(${lightScore}) 대비 CO₂(${co2Score})가 크게 부족해요 → 붓이끼(BBA)·실이끼 위험! CO₂ 추가나 저출력 조명으로 교체를 권장합니다.`,
          `High light (${lightScore}) with low CO₂ (${co2Score}) triggers BBA & hair algae! Add CO₂ or switch to a lower-wattage light.`,
          `光量(${lightScore})に対してCO₂(${co2Score})が不足→黒ヒゲゴケ・糸状ゴケのリスク！CO₂追加または低出力ライトへの変更をおすすめします。`);
    } else if (lightScore >= 60 && fertScore < 35) {
      status = 'warn'; risk = 'gsa';
      fixes.push({ act: 'fert:1', label: L('🧪 액비 켜기', '🧪 Fert ON', '🧪 液肥オン') });
      tip = L('빛은 강한데 양분(액비/소일)이 부족해요 → 잎이 누렇게 녹거나 유리벽 녹점이끼(GSA)가 낄 수 있어요. 수초 액비를 소량 급여해 보세요.',
        'Strong light with low nutrients can stall leaves and trigger Green Spot Algae (GSA). Dose a light all-in-one fertilizer.',
        '光が強い割に栄養不足です。下葉の溶けやスポット状コケの原因になるため、少量の液肥添加を検討してください。');
    } else if (fertScore >= 78 && lightScore < 35) {
      status = 'warn'; risk = 'diatom';
      if (state.liquidFert) fixes.push({ act: 'fert:0', label: L('🧪 액비 끄기', '🧪 Fert OFF', '🧪 液肥オフ') });
      tip = L('영양분은 많은데 조명이 약해 수초가 양분을 다 못 먹어요 → 갈조류·남조류 주의. 액비량을 반으로 줄이거나 환수를 늘려 주세요.',
        'Nutrients outpace low light — excess nutrients can feed diatoms/algae. Cut fert dose in half or increase water changes.',
        '栄養過多に対し光量が弱めです。茶ゴケ・藍藻を防ぐため液肥を半分にするか換水を増やしましょう。');
    } else if (state.algaeLevel >= 40) {
      status = 'warn'; risk = 'hair';
      // algae takes days to go: the same advice stays up meanwhile, and dimming again at every tap left the plants in the dark. Already modest light is left alone
      const sugBright = dimTo(0.85), crew = turtleStock().length ? [] : algaeCrew(), dimmable = curB > 20 && lightScore >= 50;
      if (dimmable) fixes.push({ act: `dim:${sugBright}`, label: L(`☀️ 밝기 ${sugBright}%`, `☀️ Dim to ${sugBright}%`, `☀️ 明るさ${sugBright}%`) });
      tip = !dimmable
        ? L('이끼가 많지만 조명은 이미 세지 않아요. 더 어둡게 하면 수초가 먼저 약해지니, 환수 30%와 이끼 닦기를 하고 먹이를 줄여 보세요' + (crew.length ? '. ' + crew.join('·') + ' 투입도 도움이 돼요.' : '.'),
          'There is a lot of algae, but the light is already modest. Dimming further would weaken the plants first: change 30% of the water, wipe the algae and feed less' + (crew.length ? '. ' + crew.join(' / ') + ' can help too.' : '.'),
          'コケは多めですが、照明はすでに強くありません。さらに暗くすると水草が先に弱るので、30%換水とコケ取りをして餌を減らしましょう' + (crew.length ? '。' + crew.join('・') + 'の投入も役立ちます。' : '。'))
        : L('수조 내 이끼 지수가 올라가는 중이에요. 조명 밝기 10~20% 낮추기 + 환수 30%' + (crew.length ? ' + ' + crew.join('·') + ' 투입이' : '가') + ' 효과적입니다.',
        'Algae pressure is rising. Dim light by 10–20% and do a 30% water change' + (crew.length ? ', and enlist ' + crew.join(' / ') : '') + '.',
        'コケの勢いが上がっています。明るさを10〜20%下げる＋30%換水' + (crew.length ? '＋' + crew.join('・') + 'の投入' : '') + 'が効果的です。');
    }
    return { plantCount, lightScore, co2Score, fertScore, status, risk, tip, fixes };
  }

  function renderPlantBalanceHTML() {
    const b = calcPlantBalance();
    const bar = (lbl, val, cls) => `<div class="pb-row"><span>${lbl}</span><div class="pb-track"><i class="${cls}" style="width:${val}%"></i></div><b>${val}</b></div>`;
    const fixBtns = (b.fixes && b.fixes.length)
      ? `<div class="pb-fixes" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">${b.fixes.map(f => `<button type="button" class="btn btn-sm btn-teal" data-pb-fix="${f.act}">${f.label}</button>`).join('')}</div>`
      : '';
    return `<div class="pb-card pb-${b.status}">
      <div class="pb-head"><b>🌿 ${L('수초 삼각 밸런스 (광량 · CO₂ · 영양)', 'Planted Triangle Balance (Light · CO₂ · Fert)', '水草三角バランス（光量・CO₂・栄養）')}</b><button type="button" class="pb-lnk" data-tools-open="symptom">${L('이끼 5종 진단 ›', '5 Algae Guide ›', 'コケ5種診断 ›')}</button></div>
      <div class="pb-bars">
        ${bar(`☀️ ${L('광량', 'Light', '光量')}`, b.lightScore, 'pb-l')}
        ${bar('🫧 CO₂', b.co2Score, 'pb-c')}
        ${bar(`🧪 ${L('영양', 'Nutr.', '栄養')}`, b.fertScore, 'pb-f')}
      </div>
      <div class="pb-tip">${b.tip}</div>
      ${fixBtns}
    </div>`;
  }

  function speciesZone(sp) {
    if (!sp) return 'mid';
    if (sp.id === 'tr_glass_catfish') return 'mid';
    if (sp.cat === 'shrimp' || sp.cat === 'axolotl' || sp.cat === 'turtle') return 'bot';
    if (['cory', 'pleco', 'loach', 'weatherloach', 'eel', 'gudgeon', 'goby', 'sleeper', 'catfish', 'snakehead', 'stingray', 'crayfish'].includes(sp.shape) || sp.id === 'tr_redtail_shark') return 'bot';
    if (['kr_medaka', 'wn_jp_medaka_youkihi', 'tr_silver_arowana', 'tr_betta', 'tr_betta_plakat', 'tr_betta_albimarginata', 'tr_dwarf_gourami', 'tr_pearl_gourami', 'tr_honey_gourami', 'tr_sparkling_gourami', 'tr_blue_gourami', 'tr_chocolate_gourami', 'kr_paradise_fish', 'tr_zebra_danio', 'tr_leopard_danio', 'tr_white_cloud', 'tr_killi_gardneri', 'wn_us_golden_topminnow', 'tr_endlers_guppy', 'tr_pencilfish', 'wn_au_blue_eye', 'tr_blueeye'].includes(sp.id) || sp.shape === 'guppy') return 'top';
    return 'mid';
  }

  function calcZoneBalance() {
    let top = 0, mid = 0, bot = 0;
    Object.entries(state.stockCounts || {}).forEach(([sid, n]) => {
      if (n <= 0) return;
      const sp = SPECIES.find(s => s.id === sid);
      if (!sp) return;
      const z = speciesZone(sp);
      if (z === 'top') top += n; else if (z === 'bot') bot += n; else mid += n;
    });
    const total = top + mid + bot;
    const pct = (v) => total ? Math.round((v / total) * 100) : 0;
    const pTop = pct(top), pMid = pct(mid), pBot = pct(bot);
    let level = 'ok', tip = '';
    const activeSpecies = Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0).map(([sid]) => SPECIES.find(s => s.id === sid)).filter(Boolean);
    const onlyBotSpecialty = activeSpecies.length > 0 && activeSpecies.every(sp => sp.cat === 'shrimp' || sp.cat === 'axolotl' || sp.cat === 'turtle');
    if (total === 0) {
      tip = L('생물을 추가하면 상·중·하층 활동 밸런스가 자동으로 표시돼요.', 'Add animals to see top / mid / bottom swimming layer balance.', '生体を追加すると上・中・下層の活動バランスが表示されます。');
    } else if (onlyBotSpecialty) {
      level = 'ok';
      tip = L('새우·우파루파·거북 전용 구성이에요. 다른 어종을 무리하게 섞지 않는 단독/전용 사육이 안전합니다.',
        'Dedicated shrimp / axolotl / turtle setup — keeping them without extra fish is safest.',
        'エビ・ウーパー・カメ専用構成です。無理に魚を混ぜない単独・専用飼育が安全です。');
    } else if (activeSpecies.some(sp => sp.cat === 'axolotl' || sp.cat === 'turtle')) {
      level = 'warn';
      tip = L('거북이·우파루파는 함께 있는 생물을 먹거나 물 수 있어요. 다른 생물을 더하지 말고 단독으로 기르는 편이 안전합니다.',
        'Turtles and axolotls may eat or bite whatever shares the tank. Keep them alone rather than adding more animals.',
        'カメ・ウーパールーパーは同居の生体を食べたり噛んだりします。他の生体は足さず、単独で飼うのが安全です。');
    } else if (pBot >= 75 && total >= 4) {
      level = 'warn';
      tip = L(`하층(바닥)에 ${pBot}%가 몰려 있어요. 영역 다툼·먹이 경쟁을 줄이려면 상·중층 어종(테트라·라스보라·메다카 등)을 섞어 보세요.`,
        `${pBot}% are bottom dwellers. Mix in top/mid swimmers (tetras, rasboras, medaka) to spread activity & feeding.`,
        `下層に${pBot}%が集中しています。縄張り争いを防ぐため上・中層魚（テトラ・ラスボラ・メダカ等）を混ぜると好バランスです。`);
    } else if (pTop >= 75 && total >= 4) {
      level = 'info';
      tip = L(`상층에 ${pTop}%가 몰려 있어요. 바닥 청소 겸 하층 생물(코리도라스·오토싱·새우)을 조금 더하면 균형이 좋습니다.`,
        `${pTop}% stay near the surface. Adding a few bottom cleaners (Corydoras, Otocinclus, shrimp) rounds out the tank.`,
        `上層に${pTop}%が集中しています。底掃除を兼ねてコリドラスやエビを少し加えるとバランスが整います。`);
    } else if (pMid >= 85 && total >= 5) {
      level = 'info';
      tip = L('중층 중심 구성이에요. 바닥 찌꺼기를 챙길 새우·코리도라스나 상층 포인트 어종을 더하면 입체감이 살아납니다.',
        'Mostly midwater swimmers. Adding bottom scavengers or a surface centerpiece gives great depth.',
        '中層中心の構成です。底層のエビ・コリドラスや上層の主役魚を加えると立体感が出ます。');
    } else if (!top || !mid || !bot) {
      const none = [[top, L('상층', 'top', '上層')], [mid, L('중층', 'middle', '中層')], [bot, L('하층', 'bottom', '下層')]].filter(x => !x[0]).map(x => x[1]);
      tip = L(`${none.join('·')}에서 지내는 생물은 없어요. 문제는 아니고, 빈 층을 채우고 싶을 때 그 층 생물을 고르면 돼요.`,
        `Nothing lives in the ${none.join(' or ')} layer. That is fine — pick an animal for it only if you want the space filled.`,
        `${none.join('・')}で暮らす生体はいません。問題はなく、空いた層を埋めたいときにその層の生体を選んでください。`);
    } else if (Math.max(pTop, pMid, pBot) > 60) {
      const most = pTop > 60 ? L('상층', 'top', '上層') : pMid > 60 ? L('중층', 'middle', '中層') : L('하층', 'bottom', '下層');
      tip = L(`세 층에 모두 생물이 있고, ${most}에 가장 많아요 (${Math.max(pTop, pMid, pBot)}%).`, `All three layers are used, with most in the ${most} (${Math.max(pTop, pMid, pBot)}%).`, `3つの層すべてに生体がいて、${most}が最も多いです（${Math.max(pTop, pMid, pBot)}%）。`);
    } else {
      tip = L('상·중·하층 활동 공간이 고르게 나뉘어 시야가 시원하고 영역 충돌이 적어요.', 'Nice vertical balance across top, mid, and bottom zones with low crowding.', '上・中・下層にバランス良く分かれ、見栄えも縄張り面も良好です。');
    }
    if (level !== 'ok' && !activeSpecies.some(sp => sp.cat === 'axolotl' || sp.cat === 'turtle') && (Number(state.computed?.stockingPctAdult) || 0) > 86) {   // no room for more (same line as the tankmate suggestions): swap, do not add
      const many = pBot >= 75 ? L('하층', 'at the bottom', '下層') : pTop >= 75 ? L('상층', 'near the surface', '上層') : L('중층', 'in midwater', '中層');
      tip = L(`${many}에 몰려 있지만 다 자라면 자리가 거의 없어요. 더 넣기보다 일부를 다른 수층 생물로 바꿔 보세요 (✨ 합사 추천).`, `Most stay ${many}, but there is little room once they are grown. Swap a few for another layer rather than adding more (✨ Suggest tankmates).`, `${many}に集中していますが、成長すると空きがほとんどありません。追加ではなく、一部を別の層の生体に入れ替えてみてください（✨ 混泳おすすめ）。`);
    }
    if (total && stockDangers().length) {   // never call it balanced while some of them would be eaten or cannot share the water
      level = 'warn';
      tip = L('수층보다 먼저 볼 것이 있어요. 함께 두면 위험한 생물이 있으니 위의 ⛔ 경고부터 확인해 주세요.', 'Something matters more than layers here: some of these animals are not safe together. See the ⛔ warning first.', '層のバランスより先に確認してください。一緒にすると危険な生体がいます（⛔ の警告）。');
    }
    return { total, top, mid, bot, pTop, pMid, pBot, level, tip };
  }

  function renderZoneBalanceHTML() {
    const z = calcZoneBalance();
    if (!z.total) return '';
    const fz = state.fishZone || '';
    const zBtn = (k, lbl) => `<button type="button" class="zb-pill ${fz === k ? 'on' : ''}" data-fish-zone="${k}" title="${L('클릭해 이 수층 생물만 보기', 'Tap to filter this swimming layer', 'タップでこの層の生体を表示')}">${lbl}</button>`;
    return `<div class="zb-card zb-${z.level}">
      <div class="zb-head"><b>🐟 ${L('상·중·하층 활동 밸런스', 'Swimming Layer Balance', '上・中・下層バランス')}</b><span class="zb-nums">${zBtn('top', L(`상 ${z.top}`, `Top ${z.top}`, `上${z.top}`))} ${zBtn('mid', L(`중 ${z.mid}`, `Mid ${z.mid}`, `中${z.mid}`))} ${zBtn('bot', L(`하 ${z.bot}`, `Bot ${z.bot}`, `下${z.bot}`))}</span></div>
      <div class="zb-bar" aria-hidden="true">
        ${z.pTop ? `<i class="zb-t" style="width:${z.pTop}%"></i>` : ''}
        ${z.pMid ? `<i class="zb-m" style="width:${z.pMid}%"></i>` : ''}
        ${z.pBot ? `<i class="zb-b" style="width:${z.pBot}%"></i>` : ''}
      </div>
      <div class="zb-tip">${z.tip}</div>
    </div>`;
  }

  function buildTankCarePlan(slotData = null) {
    let netL, stockPct, sub, z, fTypes, stockMap;
    if (slotData && typeof slotData === 'object') {
      const preset = TANK_PRESETS.find(t => t.id === slotData.tankPresetId);
      const cm = (v, lo, hi, def) => Math.max(lo, Math.min(hi, Number(v) || def)), own = !preset || preset.id === 'custom';   // same limits as getTankDims()
      const w = own ? cm(slotData.customW, 20, 200, 60) : preset.w;
      const d = own ? cm(slotData.customD, 15, 100, 30) : preset.d;
      const h = own ? cm(slotData.customH, 20, 100, 36) : preset.h;
      const wl = Math.max(0.4, Math.min(1, Number(slotData.waterLevel ?? 1)));
      const subCm = slotData.substrateId === 'bare' ? 0 : (Number(slotData.substrateDepthCm) || 0);
      const grossL = (w * d * h * wl) / 1000;
      // the banked-up floor, stones and wood take up water too, as they do for the tank on screen
      const shCm = Number(slotData.substrateShapeCm) || 0;
      let moundCm = 0;
      if (slotData.substrateId !== 'bare' && slotData.substrateShape && slotData.substrateShape !== 'flat' && shCm > 0 && SJ.terrainProfile) {
        for (let i = 0; i <= 40; i++) moundCm += SJ.terrainProfile(slotData.substrateShape, i / 40) * shCm;
        moundCm /= 41;
      }
      const hardL = (slotData.hardscapeItems || []).reduce((a, it) => a + (HARDSCAPES.find(x => x.id === it.id)?.volL || 0) * Math.pow(sizeFactor(it.size), 3), 0);
      const exactL = Math.max(Math.min(5, grossL * 0.5), grossL * 0.92 - (w * d * (subCm + moundCm * 0.6)) / 1000 - hardL);
      netL = Math.max(5, Math.round(exactL));
      sub = SUBSTRATES.find(x => x.id === slotData.substrateId) || SUBSTRATES[0];
      stockMap = slotData.stockCounts || {};
      let load = 0, top = 0, mid = 0, bot = 0;
      for (const [id, n] of Object.entries(stockMap)) {
        if (!(Number(n) > 0)) continue;
        const sp = SPECIES.find(s => s.id === id);
        if (!sp) continue;
        load += stockLoad(sp) * Number(n);
        const zn = speciesZone(sp);
        if (zn === 'top') top += Number(n); else if (zn === 'mid') mid += Number(n); else bot += Number(n);
      }
      const fBio = (slotData.selectedFilterIds || []).reduce((a, fid) => a + (FILTERS.find(f => f.id === fid)?.bio || 0), 0);
      const cap = Math.max(3, stockRoomWater(exactL) + Math.min(stockRoomFilterMax(exactL), fBio * 0.45));
      stockPct = Math.round((load / cap) * 100);
      z = { top, mid, bot };
      fTypes = (slotData.selectedFilterIds || []).map(id => FILTERS.find(f => f.id === id)?.type).filter(Boolean);
    } else {
      const c = state.computed || {};
      netL = Math.max(5, Math.round(c.netL || 30));
      stockPct = c.stockingPctAdult || c.stockingPct || 0;
      sub = getSubstrate();
      z = calcZoneBalance();
      stockMap = state.stockCounts || {};
      fTypes = (state.selectedFilterIds || []).map(id => FILTERS.find(f => f.id === id)?.type).filter(Boolean);
    }
    const planSps = Object.entries(stockMap).filter(([, n]) => Number(n) > 0).map(([id]) => SPECIES.find(s => s.id === id)).filter(Boolean);
    const hasPlanTurtle = planSps.some(s => s.cat === 'turtle');
    const hasPlanAxo = planSps.some(s => s.cat === 'axolotl');
    const hasPlanPred = planSps.some(s => isPredatorSp(s) || s.shape === 'puffer' || s.shape === 'crayfish');
    const hasBotFishOrShrimp = planSps.some(s => speciesZone(s) === 'bot' && s.cat !== 'turtle' && s.cat !== 'axolotl');
    const wcPct = stockPct >= 95 ? 35 : (stockPct >= 65 ? 30 : 25);
    const wcL = Math.max(1, Math.round(netL * wcPct / 100));
    const wcDays = stockPct >= 95 ? 5 : 7;
    const hasCanister = fTypes.includes('canister') || fTypes.includes('sump');
    const hasSponge = fTypes.includes('sponge');
    const filterDays = !fTypes.length ? 0 : (hasCanister ? 45 : (hasSponge ? 21 : 28));
    const filterTip = !fTypes.length
      ? L('여과기가 아직 선택되지 않았어요. 생물 입수 전에 여과기를 먼저 설치해 주세요.', 'No filter selected yet. Install a filter before adding livestock.', 'ろ過器が未選択です。生体導入前にろ過器を設置してください。')
      : (hasCanister
        ? L('외부/섬프 여과기: 6~8주마다 프리필터·스펀지만 어항 물로 가볍게 헹구기 (링 여과재는 건드리지 않기)', 'Canister/sump: gently rinse pre-filter/sponge in tank water every 6–8 weeks (keep bio-rings untouched).', '外部・サンプ：6〜8週ごとにスポンジのみ飼育水で軽くすすぐ（生物ろ材は触らない）。')
        : hasSponge
          ? L('스펀지 여과기: 2~3주마다 환수한 어항 물에 2~3번만 가볍게 짜주기 (수돗물 금지!)', 'Sponge filter: gently squeeze 2–3 times in siphoned tank water every 2–3 weeks (never tap water!).', 'スポンジフィルター：2〜3週ごとに抜いた飼育水で軽く2〜3回揉み洗い（水道水NG）。')
          : L('걸이식/측면/상면 여과기: 3~4주마다 스펀지·울솜만 어항 물로 헹구거나 부분 교체', 'HOB/internal/overhead: rinse sponge in tank water every 3–4 weeks; never replace all media at once.', '外掛け・上部：3〜4週ごとにスポンジを飼育水ですすぐ（全交換はNG）。'));
    const feedItems = [];
    if (z.top > 0) feedItems.push(L('상층용 부상성 소립 사료', 'Floating micro-pellets (top)', '上層用の浮上性小粒エサ'));
    if (z.mid > 0) feedItems.push(L('중층용 천천히 가라앉는 과립/플레이크', 'Slow-sinking granules/flakes (mid)', '中層用の緩沈下性フード'));
    if (hasPlanTurtle) feedItems.push(L('거북 전용 부상 스틱 사료 + 칼슘·감마루스 간식', 'Floating turtle sticks + calcium supplement', 'カメ用浮上スティック＋カルシウム'));
    if (hasPlanAxo) feedItems.push(L('우파루파 전용 침강 육식 펠릿·냉동 장구벌레', 'Sinking axolotl carnivore pellets / frozen bloodworms', 'ウーパー用沈下肉食ペレット・冷凍アカムシ'));
    if (hasBotFishOrShrimp) feedItems.push(L('바닥종(코리·안시·새우)용 침강성 와퍼/태블릿', 'Sinking wafers/tablets (bottom/shrimp)', '底層魚・エビ用の沈下性タブレット'));
    if (!feedItems.length) feedItems.push(L('소형 열대어용 기본 과립 사료 (1일 1~2회, 1분 내 완식량)', 'Basic micro-granules (1–2×/day, eaten in 60 s)', '基本の小粒フード（1日1〜2回、1分で食べ切る量）'));
    const soilNote = sub.id === 'aqua_soil'
      ? L('영양소일 초기 암모니아 용출이 있어 첫 2주간은 주 2회 30% 환수가 안전해요.', 'Active nutrient aquasoil leaches ammonia initially — do 30% water changes twice a week for the first 2 weeks.', '栄養系ソイルは初期にアンモニアが出やすいため、最初の2週間は週2回30%換水が安全です。')
      : L('여과기·조명·히터를 켜고 박테리아제를 규정량 투입해 물잡이를 시작하세요.', 'Start filter, light, and heater, and dose nitrifying bacteria to kick off cycling.', 'ろ過・照明・ヒーターを動かし、バクテリア剤を規定量入れて立ち上げ開始。');
    const day14Step = (hasPlanTurtle || hasPlanAxo || hasPlanPred)
      ? { day: 'Day 14~21', title: L('수질 안정 확인 & 1차 점검', 'Verify zero NH₃/NO₂ before stocking', '水質安定の確認'), desc: L('암모니아·아질산 0 확인 후 수온·여과 흐름을 최종 점검하세요 (포식·단독 사육 어항은 청소생물 합사를 생략합니다).', 'Verify NH₃ & NO₂ read 0 and check temp/flow (skip small cleanup crew in predator, turtle, or axolotl tanks).', 'NH₃・NO₂が0を確認し水温・水流を最終点検（肉食・カメ・ウーパー水槽は掃除生体の混泳を省きます）。') }
      : { day: 'Day 14~21', title: L('청소생물 선발대 입수', 'Add cleanup crew first', 'コケ取り生体を先行導入'), desc: L('암모니아·아질산 0 확인 후 야마토새우·생이새우·달팽이 등 이끼 청소팀부터 소량 입수. 오토싱은 새 수조에서 굶기 쉬우니 몇 달 자리 잡은 뒤에.', 'Once NH₃ & NO₂ read 0, introduce a few algae eaters (Amano shrimp, Nerite snails) first. Otocinclus often starve in new tanks, so wait a few months.', 'NH₃・NO₂が0を確認後、ヤマトヌマエビ・石巻貝などの掃除チームから少量導入。オトシンクルスは新しい水槽で餓死しやすいので数か月後に。') };
    const roadmap = [
      { day: 'Day 0', title: L('세팅 & 여과 가동', 'Setup & start filter', 'セット＆ろ過稼働'), desc: soilNote },
      { day: 'Day 3~7', title: L('백탁·갈조 구간 & 첫 환수', 'Cloudy water / diatoms & 1st change', '白濁・茶ゴケ期＆初回換水'), desc: L(`물 ${wcPct}%(약 ${fmtVol(wcL)}) 환수 + 유리벽 갈조 가볍게 닦기. 아직 생물은 넣지 마세요.`, `Change ${wcPct}% (≈ ${fmtVol(wcL)}) and wipe early diatoms. Hold off on fish.`, `${wcPct}%（約${fmtVol(wcL)}）換水し茶ゴケを軽く拭く。生体はまだ我慢。`) },
      day14Step,
      { day: 'Day 28+', title: L('메인 어종 분할 입수', 'Staggered main stocking', 'メイン生体を分割導入'), desc: L('전체 목표 마릿수의 30~40%씩 1주 간격으로 나누어 입수하고, 입수 당일엔 물맞댐 후 절식하세요.', 'Add 30–40% of planned fish per week after drip/temp acclimation; skip feeding on day 1.', '予定数の30〜40%ずつ1週間おきに水合わせして導入。導入当日は絶食が安心です。') }
    ];
    return { netL, stockPct, wcPct, wcL, wcDays, filterDays, filterTip, feedItems, roadmap };
  }


  // a new tank still growing its filter bacteria. A few percent lost to rinsing the filter is not that, and without a filter there is nothing to cycle
  function isCycling() {
    if (!(state.selectedFilterIds || []).length) return false;
    return state.cycleMaturity < 90 || (state.cycleMaturity < 100 && !Object.values(state.stockCounts || {}).some(n => n > 0));
  }

  Object.assign(SJ, {
    jpBanned, isCycling, tankSizeFit, tempLeftText, waveFit, refreshWaveFit, co2NotesHTML, eatsSoftPlants, isSoftPlant,
    FIRST_LOOK, state, nextUid, lightSpotsOf, loc, L, t, photo, getWavePump, getAirPump, surfNy, getBaskLamp, getTankDims, getSubstrate, getHeater, getCooler, powerRate, money, monthlyCostText, fmtVol, fmtTemp, fmtKg, rateNote, ROOM_CHIPS, roomTempC, heatCalc, heaterDutyLabel, heaterHours, coolerHours, coolerDutyLabel, renderHeatHTML, renderHeaterCardsHTML, renderCoolerCardsHTML, LIGHT_SPOTS_MAX, getLight, ensureCanisterPosKey, addLog, showToast, notifyLayoutChange, trackOnce, notifyFishChange, calculateEcosystem, stockLoad, stockingText, roomTest, stockLevel, renderTermHelp, tankShownLit, stockDangers, GUIDE_STEPS, guideResumeStep, guideMissing, openGearFor, COMPAT_LABEL, getOtherStock, joinNames, checkSpeciesCompat, renderCompatDetailHTML, planSpeciesFix, applySpeciesFix, applyGearAction, renderWavePumpHTML, renderAirPumpHTML, renderGearGaps, getTankGearGaps, fixableGearGaps, autoFixAllGearGaps, renderTankSizeHTML, renderTankAdviceHTML, renderTankSizeSection, renderShopChrome, handleGuideClick, CARE_PANELS, openCarePanel, pinnedHeight, revealCare, toolsLoose, isSplitLayout, scrollUnderPinned, fsScrollTo, fsLayout, fsInfoOpen, renderFsHud, fsOpen, fsClose, fsEnter, fsExit, openShop, goHome, ITEM_CM, SIZE_VARIANTS, sizeFactor, reorderPlaced, depthFollow, depthReset, COMPACT_HOME, getItemCm, GROW_BASE, growClass, GROW_MAX, plantDef, ATTACHED_PLANTS, isRootedPlant, isCarpetPlant, polyTopAt, groundY, floatingCover, plantGrowthPerDay, plantGrowScale, plantsNeedingTrim, growPlants, previewPlants, trimPlants, isInvert, fishMatureDays, FRY_DAYS, fishSizeFrac, fishAgeOf, stockingAt, FIT_LABEL, checkItemFit, renderFitDetailHTML, renderLayoutSpaceHTML, tri, predictWaterFor, checkSubstrateCompat, drawSubstrateSwatches, SUB_CALC, substrateCalc, renderSubstrateHTML, compAdvice, SCAPE_TPL, applyScapeTemplate, renderCompHTML, drawCompGuide, renderSubstrateCalcHTML, calcPlantBalance, renderPlantBalanceHTML, speciesZone, calcZoneBalance, renderZoneBalanceHTML, buildTankCarePlan
  });
})(typeof window !== 'undefined' ? (window.__SJ = window.__SJ || {}) : (globalThis.__SJ = globalThis.__SJ || {}));
