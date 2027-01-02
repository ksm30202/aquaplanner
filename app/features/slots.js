// app/features/slots.js — Sujoda multi-tank slots (up to 6) & side-by-side spec comparison
(function (SJ) {
  'use strict';
  const {
    state, L, loc, TANK_PRESETS, FILTERS, LIGHTS, getTankDims, fmtVol, fmtKg,
    powerRate, money, evSnap, renderSelectionBar, historyCheckpoint, showToast
  } = SJ;

  // ---- multi-tank slots: manage up to 6 saved tanks locally (and inside JSON backups) ----
  const SLOTS_KEY = 'aq_tank_slots';
  const MAX_SLOTS = 6;
  function slotsLoad() {
    try {
      const o = JSON.parse(localStorage.getItem(SLOTS_KEY) || 'null');
      if (o && Array.isArray(o.slots)) {
        return { activeId: typeof o.activeId === 'string' ? o.activeId : null, slots: o.slots.filter(s => s && typeof s.id === 'string' && typeof s.name === 'string' && s.data && typeof s.data === 'object').slice(0, MAX_SLOTS) };
      }
    } catch (_) {}
    return { activeId: null, slots: [] };
  }
  function slotsSave(store) {
    let ok = false;
    try { localStorage.setItem(SLOTS_KEY, JSON.stringify(store)); ok = true; } catch (_) {
      showToast?.(SJ.saveFailText(L('⚠️ 브라우저 저장 공간이 가득 차서 슬롯을 저장하지 못했어요. 아래 [사진만 정리]로 용량을 확보하거나 JSON 백업을 저장해 주세요', '⚠️ Browser storage is full — could not save slot. Clear field photos below or export a JSON backup.', '⚠️ 保存容量がいっぱいで保存できませんでした。写真整理かJSONバックアップをご利用ください'), state.lang), 'warn');
    }
    updateSlotsButton();
    return ok;
  }
  function slotSummary(data) {
    const preset = TANK_PRESETS.find(t => t.id === data.tankPresetId);
    const w = (preset && preset.id !== 'custom') ? preset.w : (data.customW || 60);
    const d = (preset && preset.id !== 'custom') ? preset.d : (data.customD || 30);
    const h = (preset && preset.id !== 'custom') ? preset.h : (data.customH || 36);
    const dims = state.lang === 'en' ? `${w}×${d}×${h}cm (${Math.round(w / 2.54)}×${Math.round(d / 2.54)}×${Math.round(h / 2.54)}")` : `${w}×${d}×${h}cm`;
    const nFish = Object.values(data.stockCounts || {}).reduce((a, n) => a + (Number(n) > 0 ? Number(n) : 0), 0);
    const nPl = Array.isArray(data.plantItems) ? data.plantItems.length : 0;
    return `${dims} · ${L(`생물 ${nFish} · 수초 ${nPl}`, `${nFish} animal${nFish === 1 ? '' : 's'} · ${nPl} plant${nPl === 1 ? '' : 's'}`, `生体${nFish}・水草${nPl}`)}`;
  }
  // the day it was saved, by the clock of whoever is looking (the stored time is UTC: a morning in Korea is still yesterday there)
  function savedDay(iso) {
    const d = new Date(iso || NaN), p2 = (n) => String(n).padStart(2, '0');
    return Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  }
  function defaultSlotName() {
    const d = getTankDims();
    return L(`${d.w}cm 어항`, `${d.w}cm (${Math.round(d.w / 2.54)}") Tank`, `${d.w}cm水槽`);
  }
  // another tank is about to take this one's place: its slot keeps it as it is now, and is let go.
  // keep: false when the tank was just saved to a slot of its own, so the old slot stays as it was
  function detachActiveSlot(opts = {}) {
    const store = slotsLoad(), was = store.activeId;
    state._fed = null;
    try { SJ.historyNewTank?.(was); } catch (_) {}
    if (!was) return false;
    const cur = store.slots.find(s => s.id === was);
    if (cur && opts.keep !== false && holdsLiveTank(was) && isActiveSlotDirty(store)) {
      const old = [cur.data, cur.savedAt];
      cur.data = JSON.parse(JSON.stringify(SJ.setupData())); cur.savedAt = new Date().toISOString();
      if (!slotsSave(store)) { cur.data = old[0]; cur.savedAt = old[1]; }
    }
    store.activeId = null;
    slotsSave(store);
    SJ.setCareSlot?.('default');
    return true;
  }
  // is the tank on screen really the one of this slot? (after a reload without auto-save it may be an older one, or the example)
  let liveSlot = null;
  const holdsLiveTank = (id) => (liveSlot === id || !!SJ.autoSaveOn?.()) && !SJ.isTankEmpty?.() && !SJ.isExampleTank?.();
  const activeSlotKept = () => { const st = slotsLoad(), s = st.activeId && st.slots.find(x => x.id === st.activeId); return s && holdsLiveTank(s.id) ? s : null; };   // the slot this tank will be kept in when another takes its place
  // undo or redo came to another tank: its slot (or none) is in use again. Returns the one that was
  function swapActiveSlot(id) {
    const store = slotsLoad(), was = store.activeId || null, to = store.slots.some(s => s.id === id) ? id : null;
    if (was === to) return was;
    store.activeId = to;
    if (slotsSave(store)) { liveSlot = to; SJ.setCareSlot?.(to || 'default'); }
    return was;
  }
  const DIRTY_KEYS = ['tankPresetId', 'customW', 'customD', 'customH', 'substrateId', 'substrateDepthCm', 'substrateSlopeCm', 'substrateShape', 'substrateShapeCm',
    'selectedFilterIds', 'filterPositions', 'heaterId', 'coolerId', 'lightId', 'lightBrightness', 'lightSpots', 'co2Mode', 'co2Bps', 'airPumpId', 'airStone', 'wavePumpId', 'wavePump', 'baskLampId', 'waterLevel', 'roomTemp',
    'liquidFert', 'stockCounts', 'hardscapeItems', 'plantItems'];
  const normSnap = (d) => {
    if (!d || typeof d !== 'object') return '';
    const o = {};
    DIRTY_KEYS.forEach(k => {
      if (k === 'stockCounts') {
        o[k] = Object.entries(d.stockCounts || {}).filter(([, n]) => Number(n) > 0).sort((a, b) => a[0].localeCompare(b[0]));
      } else if (k === 'hardscapeItems' || k === 'plantItems') {
        o[k] = (d[k] || []).map(it => [it.id, it.size || 'M', Math.round((it.nx || 0) * 100), Math.round((it.ny || 0) * 100), it.rot || 0, it.flip ? 1 : 0, it.z || 0]).sort();
      } else {
        o[k] = d[k] ?? null;
      }
    });
    return JSON.stringify(o);
  };
  function isActiveSlotDirty(store = slotsLoad()) {
    if (!store.activeId) return false;
    const active = store.slots.find(s => s.id === store.activeId);
    if (!active || typeof SJ.setupData !== 'function') return false;
    try { return normSnap(SJ.setupData()) !== normSnap(active.data); } catch (_) { return false; }
  }
  function saveToSlot(name, slotId = null, opts = {}) {
    const activate = opts && opts.activate === false ? false : true;
    const store = slotsLoad();
    const cleanName = SJ.noTags(String(name || '').trim()).slice(0, 32).replace(/[\uD800-\uDBFF]$/, '') || defaultSlotName();
    const snap = JSON.parse(JSON.stringify(SJ.setupData()));
    const now = new Date().toISOString();
    if (slotId) {
      const hit = store.slots.find(s => s.id === slotId);
      if (hit) { hit.name = cleanName; hit.data = snap; hit.savedAt = now; if (activate) store.activeId = hit.id; if (!slotsSave(store)) { saveToSlot._lastErr = 'quota'; return null; } if (activate) liveSlot = hit.id; saveToSlot._lastErr = null; SJ.clearExampleFlag?.(); if (activate) SJ.setCareSlot?.(hit.id); else SJ.renderCare?.(); return hit; }
    }
    if (store.slots.length >= MAX_SLOTS) { saveToSlot._lastErr = 'full'; return null; }
    const prevActiveId = store.activeId;
    const wasDetached = !prevActiveId;
    const item = { id: 'sl_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: cleanName, savedAt: now, data: snap };
    store.slots.unshift(item);
    if (activate) store.activeId = item.id;
    if (!slotsSave(store)) { saveToSlot._lastErr = 'quota'; return null; }
    if (activate) liveSlot = item.id;
    SJ.clearExampleFlag?.();
    if (activate && wasDetached && typeof SJ.buyOwnedExportAll === 'function' && typeof SJ.buyOwnedImportAll === 'function') {
      const allBuy = SJ.buyOwnedExportAll() || {};
      if (Array.isArray(allBuy.default) && allBuy.default.length && !allBuy[item.id]) {
        allBuy[item.id] = allBuy.default.slice();
        delete allBuy.default;
        SJ.buyOwnedImportAll(allBuy);
      }
    }
    if (activate && wasDetached && store.slots.length === 1 && typeof SJ.careLoad === 'function' && typeof SJ.careSave === 'function') {
      const defCare = SJ.careLoad('default');
      const hasDefCare = defCare && ((defCare.log && defCare.log.length > 0) || Object.keys(defCare.every || {}).length > 0);
      const tgtCare = SJ.careLoad(item.id);
      const hasTgtCare = tgtCare && ((tgtCare.log && tgtCare.log.length > 0) || Object.keys(tgtCare.every || {}).length > 0);
      if (hasDefCare && !hasTgtCare) {
        if (SJ.careSave(defCare, item.id)) {
          try { localStorage.removeItem('aq_care'); } catch (_) {}
        }
      }
    }
    saveToSlot._lastErr = null;
    if (activate) SJ.setCareSlot?.(item.id);
    else SJ.renderCare?.();
    return item;
  }
  function switchToSlot(slotId) {
    const store = slotsLoad();
    const target = store.slots.find(s => s.id === slotId);
    if (!target || !SJ.backupDataOk(target.data)) return false;
    // Auto-preserve current active slot and persist BEFORE mutating live state so QuotaExceededError never causes silent data loss
    if (store.activeId && store.activeId !== slotId) {
      const cur = store.slots.find(s => s.id === store.activeId);
      if (cur) { cur.data = JSON.parse(JSON.stringify(SJ.setupData())); cur.savedAt = new Date().toISOString(); }
    }
    const loose = !store.activeId && !SJ.isTankEmpty?.() && !SJ.isExampleTank?.();   // the tank on screen is kept in no slot: ↶ must be able to bring it back
    store.activeId = target.id;
    if (!slotsSave(store)) return false;
    if (loose) { try { SJ.historyNewTank?.(null); } catch (_) {} }
    liveSlot = target.id; state._fed = null;
    const clone = JSON.parse(JSON.stringify(target.data));
    delete clone.lang;
    // Reset transient UI & optional equipment fields so nothing leaks from previous tank
    state.selectedUid = null; state.selectedFishId = null; state.selectedFishKey = null; state.draggingUid = null;
    state.previewDays = 0; SJ.setFast(false); state.zoom = 1; state.panX = 0; state.panY = 0;
    state.coolerId = 'none'; state.wavePumpId = 'none'; state.baskLampId = 'none'; state.lightSpots = null; state.airStone = 'round';
    if (_slotCompareId === slotId) _slotCompareId = null;
    const rs = document.getElementById('reportSheet'); if (rs) rs.hidden = true;
    SJ.applySavedData(clone);
    evSnap(); state._wasEmpty = false; state.pellets = []; state._poops = [];
    SJ.syncWiringAuto?.();
    SJ.recalcAndRenderAll(true); renderSelectionBar(); SJ.renderLogs();
    try { (loose ? historyCheckpoint : (SJ.historyReset || historyCheckpoint))(); } catch (_) {}
    if (SJ.autoSaveOn()) SJ.saveSetupNow();
    SJ.setCareSlot?.(target.id);
    return loose ? 'loose' : true;
  }
  function duplicateSlot(slotId) {
    const store = slotsLoad();
    if (store.slots.length >= MAX_SLOTS) return null;
    const src = store.slots.find(s => s.id === slotId);
    if (!src) return null;
    const base = src.name.replace(/\s*\(\d+\)$/, '').trim() || src.name;
    const cand = (k) => { const sf = ` (${k})`; return base.slice(0, 32 - sf.length) + sf; };
    let n = 2;
    while (store.slots.some(s => s.name === cand(n)) && n < 20) n++;
    const copy = { id: 'sl_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: cand(n), savedAt: new Date().toISOString(), data: JSON.parse(JSON.stringify(src.data)) };
    store.slots.unshift(copy);
    if (!slotsSave(store)) return null;
    if (typeof SJ.buyOwnedExportAll === 'function' && typeof SJ.buyOwnedImportAll === 'function') {
      const allBuy = SJ.buyOwnedExportAll() || {};
      if (Array.isArray(allBuy[slotId]) && allBuy[slotId].length) {
        allBuy[copy.id] = allBuy[slotId].slice();
        SJ.buyOwnedImportAll(allBuy);
      }
    }
    return copy;
  }
  function deleteSlot(slotId) {
    const store = slotsLoad();
    const idx = store.slots.findIndex(s => s.id === slotId);
    if (idx < 0) return null;
    const removed = store.slots[idx];
    const wasActive = store.activeId === slotId;
    const prevCare = typeof SJ.careLoad === 'function' ? SJ.careLoad(slotId) : null;
    const prevBuyAll = typeof SJ.buyOwnedExportAll === 'function' ? SJ.buyOwnedExportAll() : null;
    const prevBuyOwned = prevBuyAll && Object.prototype.hasOwnProperty.call(prevBuyAll, slotId) ? prevBuyAll[slotId] : null;
    store.slots.splice(idx, 1);
    if (wasActive) store.activeId = null;
    slotsSave(store);
    try { localStorage.removeItem('aq_care_' + slotId); } catch (_) {}
    if (prevBuyOwned && prevBuyAll && typeof SJ.buyOwnedImportAll === 'function') {
      const nextBuy = { ...prevBuyAll }; delete nextBuy[slotId];
      SJ.buyOwnedImportAll(nextBuy);
    }
    if (SJ.getCareSlot?.() === slotId) SJ.setCareSlot?.('default');
    else SJ.renderCare?.();
    return { removed, idx, wasActive, prevCare, prevBuyOwned };
  }
  function renameSlot(slotId, newName) {
    const clean = SJ.noTags(String(newName || '').trim()).slice(0, 32).replace(/[\uD800-\uDBFF]$/, '');
    if (!clean) return false;
    const store = slotsLoad();
    const hit = store.slots.find(s => s.id === slotId);
    if (!hit) return false;
    hit.name = clean;
    if (!slotsSave(store)) return false;
    SJ.renderCare?.();
    return true;
  }
  function updateSlotsButton() {
    const b = document.getElementById('btnTankSlots');
    if (!b) return;
    const store = slotsLoad();
    const n = store.slots.length;
    const active = store.slots.find(s => s.id === store.activeId);
    const ico = typeof SJ.ic === 'function' ? SJ.ic('layers') : '🐠 ';
    const esc = (s) => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    const shortNm = active ? (active.name.length > 10 ? active.name.slice(0, 9) + '…' : active.name) : '';
    const label = active
      ? `${esc(shortNm)} (${n})`
      : (n ? `${L('내 어항', 'My tanks', 'マイ水槽')} (${n})` : L('내 어항', 'My tanks', 'マイ水槽'));
    b.innerHTML = `${ico}<span>${label}</span>`;
    b.title = active
      ? L(`현재 슬롯: ${active.name} · 최대 6개 어항 슬롯 전환·관리`, `Active slot: ${active.name} · Switch & manage up to 6 tank slots`, `使用中スロット: ${active.name}・最大6つの水槽を切替・管理`)
      : L('최대 6개 어항 슬롯 저장·전환·백업', 'Save, switch & back up up to 6 tank slots', '最大6つの水槽スロットを保存・切替・バックアップ');
    SJ.refreshHomeCard?.();   // the home card calls the tank by its slot's name
  }
  let _slotCompareId = null;
  let _slotRenameId = null;
  function estimatePowerForSetup(data) {
    const preset = TANK_PRESETS.find(t => t.id === data.tankPresetId);
    const w = (preset && preset.id !== 'custom') ? preset.w : (Number(data.customW) || 60);
    const d = (preset && preset.id !== 'custom') ? preset.d : (Number(data.customD) || 30);
    const h = (preset && preset.id !== 'custom') ? preset.h : (Number(data.customH) || 36);
    const wl = Math.max(0.4, Math.min(1, Number(data.waterLevel ?? 1)));
    const subCm = data.substrateId === 'bare' ? 0 : (Number(data.substrateDepthCm) || 0);
    let moundCm = 0;
    if (data.substrateId !== 'bare' && data.substrateShape && data.substrateShape !== 'flat' && (Number(data.substrateShapeCm) || 0) > 0 && SJ.terrainProfile) {
      for (let i = 0; i <= 40; i++) moundCm += SJ.terrainProfile(data.substrateShape, i / 40) * (Number(data.substrateShapeCm) || 0);
      moundCm /= 41;
    }
    const hardVolL = (data.hardscapeItems || []).reduce((acc, it) => {
      const def = (SJ.HARDSCAPES || []).find(x => x.id === it.id);
      const mult = it.size === 'L' ? 1.45 : it.size === 'S' ? 0.65 : 1;
      return acc + (def ? (def.volL || 0) * Math.pow(mult, 3) : 0);
    }, 0);
    const grossL = (w * d * h * wl) / 1000;
    const netL = Math.max(Math.min(5, grossL * 0.5), Math.round((grossL * 0.92 - (w * d * (subCm + moundCm * 0.6)) / 1000 - hardVolL) * 10) / 10);
    const flts = (data.selectedFilterIds || []).map(id => FILTERS.find(f => f.id === id)).filter(Boolean);
    const lt = LIGHTS.find(l => l.id === data.lightId);
    const ht = SJ.HEATERS?.find(x => x.id === data.heaterId);
    const clr = (SJ.COOLERS || []).find(x => x.id === data.coolerId);
    const ap = (SJ.AIR_PUMPS || []).find(x => x.id === data.airPumpId);
    const wv = (SJ.WAVE_PUMPS || []).find(x => x.id === data.wavePumpId);
    const bk = (SJ.BASK_LAMPS || []).find(x => x.id === (data.baskLampId || 'none'));
    const bright = Math.max(0, Math.min(100, Number(data.lightBrightness ?? 100))) / 100;
    const fltW = flts.reduce((a, f) => a + (f.watts || 0), 0);
    const ltBaseW = lt && lt.id !== 'off'
      ? (lt.spots ? (lt.watts || 0) * Math.max(1, Number(data.lightSpots) || lt.spots) / lt.spots : (lt.watts || 0))
      : 0;
    const ltW = ltBaseW * bright;
    // Thermal-loss heating/cooling model mirroring ecosystem.js heatCalc() so Preset cards, Slot Compare & Live Electricity match
    const room = data.roomTemp != null ? Number(data.roomTemp) : (Number.isFinite(Number(state.roomTemp)) ? Math.max(5, Math.min(35, Math.round(Number(state.roomTemp)))) : 21);
    const waterM = h * 0.92 * Math.max(0.4, Math.min(1, wl)) / 100;
    const ua = (2 * (w + d) / 100 * waterM) * 9 + (w * d / 10000) * 14.5;
    const HEATER_SIZES = [25, 50, 75, 100, 150, 200, 300, 400, 500, 600, 800, 1000, 1500, 2000];
    const sizeUp = (val) => HEATER_SIZES.find(x => x >= val) || HEATER_SIZES[HEATER_SIZES.length - 1];
    let heatAvgW = 0;
    if (ht && ht.id !== 'none' && ht.watts > 0) {
      if (ht.cooling) {
        const q = Math.max(0, ua * (room - ht.target));
        const want = ua * (Math.max(room, 30) - ht.target) / 2 / 0.8;
        const capW = want <= ht.watts ? ht.watts : sizeUp(want);
        heatAvgW = Math.min(capW, q / 2);
      } else {
        const need = Math.max(0, ua * (ht.target - room));
        const capW = sizeUp(ua * (ht.target - Math.min(room, 18)) / 0.7);
        heatAvgW = Math.min(capW, need);
      }
    }
    let coolAvgW = 0;
    if (clr && clr.id !== 'none' && clr.dropC > 0 && !(ht && ht.cooling)) {
      const activeSp = Object.entries(data.stockCounts || {}).filter(([, n]) => Number(n) > 0).map(([sid]) => (SJ.SPECIES || []).find(x => x.id === sid)).filter(Boolean);
      const coldRanges = activeSp.filter(sp => sp.temp && sp.temp[1] < 24 && sp.cat !== 'turtle').map(sp => sp.temp[1]);
      const coldCap = coldRanges.length ? Math.max(18, Math.min(...coldRanges)) : null;
      const warmFloors = activeSp.filter(sp => sp.temp).map(sp => sp.temp[0]);
      const warmFloor = coldCap == null && warmFloors.length ? Math.max(...warmFloors) : null;
      const coolTarget = (ht && ht.watts && !ht.cooling) ? ht.target : (coldCap != null ? coldCap : (warmFloor != null && warmFloor > 24 ? Math.min(28, warmFloor) : 24));
      if (room > coolTarget) {
        const coolScale = Math.min(1, Math.max(0.45, (clr.maxL || 60) / Math.max(20, netL)));
        const maxDrop = Number((clr.dropC * coolScale).toFixed(1));
        const actualDrop = Math.max(0, Number((room - Math.max(coolTarget, room - maxDrop)).toFixed(1)));
        if (actualDrop > 0.1) coolAvgW = clr.watts * (clr.evapMult > 1.2 ? 0.85 : Math.min(1, actualDrop / Math.max(0.5, maxDrop)));
      }
    }
    const apW = (ap && ap.id !== 'none') ? (ap.watts || 0) : 0;
    const wvPct = Math.max(0.3, Number(data.wavePump?.power ?? 70) / 100);
    const wvW = (wv && wv.id !== 'none') ? (wv.watts || 0) * wvPct : 0;
    const bkW = (bk && bk.id !== 'none') ? (bk.watts || 0) : 0;
    const co2W = (data.co2Mode === 'pressurized' && lt && lt.id !== 'off') ? 3 : 0;
    const avgWatts = Math.round(fltW + apW + wvW + (ltW * 8 / 24) + (bkW * 10 / 24) + (co2W * 8 / 24) + heatAvgW + coolAvgW);
    const kwh = (
      (fltW + apW + wvW) * 24
      + (ltW + co2W) * 8
      + bkW * 10
      + (heatAvgW + coolAvgW) * 24
    ) * 30 / 1000;
    const cost = (typeof money === 'function' && typeof powerRate === 'function') ? money(kwh * powerRate()) : '';
    return { w, d, h, grossL, netL, flts, lt, ht, clr, ap, wv, bk, watts: avgWatts, kwh, cost };
  }
  function slotCompareMetrics(data) {
    const pw = estimatePowerForSetup(data);
    const { w, d, h, netL, flts, lt, ht, clr, bk, watts, cost } = pw;
    let moundCm = 0;
    if (data.substrateId !== 'bare' && data.substrateShape && data.substrateShape !== 'flat' && Number(data.substrateShapeCm) > 0 && typeof SJ.terrainProfile === 'function') {
      for (let i = 0; i <= 40; i++) moundCm += SJ.terrainProfile(data.substrateShape, i / 40) * Number(data.substrateShapeCm);
      moundCm /= 41;
    }
    const subCm = data.substrateId === 'bare' ? 0 : (Number(data.substrateDepthCm) || 0) + moundCm * 0.6;
    const subDens = SJ.SUB_CALC?.[data.substrateId]?.kgPerL ?? 1.45;
    const glassMm = w >= 150 ? 12 : (w >= 120 ? 10 : (w >= 75 ? 8 : (w >= 55 ? 6 : 5)));
    const areaM2 = (w * d + 2 * (w * h + d * h)) / 10000;
    const decorKg = (data.hardscapeItems || []).reduce((acc, it) => {
      const def = (SJ.HARDSCAPES || []).find(x => x.id === it.id);
      if (!def) return acc;
      const mult = it.size === 'L' ? 1.45 : it.size === 'S' ? 0.65 : 1;
      const dens = def.cat === 'stone' ? 2.5 : def.cat === 'wood' ? 1.05 : 1.4;
      return acc + (def.volL ?? 0) * Math.pow(mult, 3) * dens;
    }, 0);
    const gearKg = (data.selectedFilterIds || []).length * 0.8 + (lt && lt.id !== 'off' ? 0.6 : 0) + (ht && ht.id !== 'none' ? 0.3 : 0);
    const estKg = Math.round((netL + areaM2 * glassMm * 2.5 + (w * d * subCm / 1000) * subDens + decorKg + gearKg) * 10) / 10;
    const nFish = Object.values(data.stockCounts || {}).reduce((a, n) => a + (Number(n) > 0 ? Number(n) : 0), 0);
    const nPl = (data.plantItems || []).length;
    const co2 = { none: L('없음', 'None', 'なし'), diy: L('자작', 'DIY', '発酵'), pressurized: L('고압', 'Press.', '添加') }[data.co2Mode || 'none'] || L('없음', 'None', 'なし');
    const gearParts = [
      flts.length ? flts.map(f => loc(f.name).split(' (')[0].split('（')[0]).join(' + ') : L('여과 없음', 'No filter', 'ろ過なし'),
      lt ? loc(lt.name).split(' (')[0].split('（')[0] : L('조명 없음', 'No light', '照明なし'),
      `CO₂ ${co2}`
    ];
    if (ht && ht.id !== 'none') gearParts.push(`${ht.cooling ? '❄️' : '🌡️'} ${loc(ht.name).split(' (')[0].split('（')[0]}`);
    if (clr && clr.id !== 'none' && !(ht && ht.cooling)) gearParts.push(`❄️ ${loc(clr.name).split(' (')[0].split('（')[0]}`);
    if (bk && bk.watts > 0) gearParts.push(`☀️ ${loc(bk.name).split(' (')[0].split('（')[0]}`);
    return {
      dims: state.lang === 'en' ? `${w}×${d}×${h}cm (${Math.round(w / 2.54)}×${Math.round(d / 2.54)}×${Math.round(h / 2.54)}")` : `${w}×${d}×${h}cm`,
      netL, estKg, nFish, nPl, watts, cost,
      gear: gearParts.join(' · ')
    };
  }
  function measureLocalStorage() {
    let usedBytes = 0;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        const v = k != null ? localStorage.getItem(k) : '';
        usedBytes += ((k ? k.length : 0) + (v ? v.length : 0)) * 2;
      }
    } catch (_) {}
    let tameoPhotoCount = 0, tameoPhotoBytes = 0;
    try {
      const td = typeof SJ.tameoLoad === 'function' ? SJ.tameoLoad() : null;
      if (td && Array.isArray(td.trips)) {
        td.trips.forEach(tr => {
          if (tr && typeof tr.photo === 'string' && tr.photo.length) {
            tameoPhotoCount++;
            tameoPhotoBytes += tr.photo.length * 2;
          }
        });
      }
    } catch (_) {}
    const quotaBytes = 5 * 1024 * 1024;
    const pct = Math.min(100, Math.round((usedBytes / quotaBytes) * 1000) / 10);
    return {
      usedBytes,
      usedKb: Math.round(usedBytes / 1024),
      usedMb: (usedBytes / (1024 * 1024)).toFixed(2),
      quotaMb: 5,
      pct,
      tameoPhotoCount,
      tameoPhotoKb: Math.round(tameoPhotoBytes / 1024)
    };
  }
  function clearTameoPhotos() {
    if (typeof SJ.tameoLoad !== 'function' || typeof SJ.tameoSave !== 'function') return { count: 0, freedKb: 0, restore: null };
    const td = SJ.tameoLoad();
    let count = 0, freedBytes = 0;
    const backup = [];
    td.trips = (td.trips || []).map((tr, idx) => {
      if (tr && tr.photo) {
        count++;
        freedBytes += tr.photo.length * 2;
        backup.push({ idx, date: tr.date, place: tr.place, photo: tr.photo });
        const copy = { ...tr };
        delete copy.photo;
        return copy;
      }
      return tr;
    });
    if (count > 0) SJ.tameoSave(td);
    const restore = count > 0 ? () => {
      const cur = SJ.tameoLoad();
      backup.forEach(b => {
        const target = (cur.trips || [])[b.idx];
        if (target && target.date === b.date && target.place === b.place) target.photo = b.photo;
      });
      return SJ.tameoSave(cur);
    } : null;
    return { count, freedKb: Math.round(freedBytes / 1024), restore };
  }
  function renderSlotsModal() {
    const body = document.getElementById('slotsBody'); if (!body) return;
    const store = slotsLoad();
    const esc = (s) => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    const active = store.slots.find(s => s.id === store.activeId);
    const activeDirty = active ? isActiveSlotDirty(store) : false;
    const cmpSlot = _slotCompareId ? store.slots.find(s => s.id === _slotCompareId) : null;
    if (!cmpSlot) _slotCompareId = null;
    const cmpHTML = (() => {
      if (!cmpSlot) return '';
      const curM = slotCompareMetrics(SJ.setupData()), slM = slotCompareMetrics(cmpSlot.data);
      const budgetCur = typeof SJ.estimateSetupBudget === 'function' ? SJ.estimateSetupBudget(SJ.setupData()) : '';
      const budgetSl = typeof SJ.estimateSetupBudget === 'function' ? SJ.estimateSetupBudget(cmpSlot.data) : '';
      const rows = [
        [L('수조 크기', 'Dimensions', '水槽サイズ'), curM.dims, slM.dims],
        [L('실수량', 'Net water', '実水量'), fmtVol(curM.netL), fmtVol(slM.netL)],
        [L('예상 총 하중', 'Est. weight', '推定総重量'), fmtKg(curM.estKg), fmtKg(slM.estKg)],
        [L('생물 · 수초', 'Fish · Plants', '生体・水草'), `${curM.nFish} · ${curM.nPl}`, `${slM.nFish} · ${slM.nPl}`],
        [L('하루 평균 전력 · 월 전기세', 'Daily average power · Est./mo', '1日平均の電力・月額'), `~${curM.watts}W (${curM.cost})`, `~${slM.watts}W (${slM.cost})`],
        ...(budgetCur && budgetSl ? [[L('초기 예상 예산', 'Est. budget', '初期予算目安'), budgetCur, budgetSl]] : []),
        [L('핵심 장비', 'Key gear', '主な機材'), curM.gear, slM.gear]
      ];
      return `<div class="slot-cmp">
        <div class="slot-cmp-head"><b>⚖️ ${L('현재 어항 vs 슬롯 비교', 'Current tank vs Slot', '現在の水槽 vs スロット比較')}</b><button type="button" class="buy-clear" data-slot-act="cmp-close">✕</button></div>
        <table class="slot-cmp-tbl">
          <thead><tr><th></th><th>${L('현재 어항', 'Current', '現在')}</th><th>${esc(cmpSlot.name)}</th></tr></thead>
          <tbody>${rows.map(([k, a, b]) => `<tr><th>${k}</th><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody>
        </table>
      </div>`;
    })();
    const multiPowerHTML = (() => {
      if (store.slots.length < 2) return '';
      let sumW = 0, sumKwh = 0;
      store.slots.forEach(s => {
        const pw = estimatePowerForSetup(s.data);
        sumW += pw.watts || 0;
        sumKwh += pw.kwh || 0;
      });
      const sumCost = (typeof money === 'function' && typeof powerRate === 'function') ? money(sumKwh * powerRate()) : '';
      const kwhDisp = Math.round(sumKwh * 10) / 10;
      const tierWarn = state.lang === 'ko' && sumKwh >= 100
        ? `<small>⚡ ${L('월 100kWh 이상이라 가정용 전기 누진제 상위 구간 진입에 유의하세요.', 'High monthly kWh — watch household tiered electricity pricing.', '月100kWh超のため累進電気料金にご注意ください。')}</small>`
        : `<small>${L('저장된 어항 슬롯을 모두 동시 가동할 때의 합산 추정치예요.', 'Combined estimate if all saved tank slots run simultaneously.', '保存中の全スロットを同時稼働した場合の合計目安です。')}</small>`;
      return `<div class="slot-power-sum">
        <div class="slot-power-sum-row"><span>⚡ ${L(`어항 ${store.slots.length}개 하루 평균 전력 합계`, `Average power, ${store.slots.length} tanks together`, `${store.slots.length}水槽の1日平均電力の合計`)}</span><b>~${sumW}W · ${kwhDisp}kWh/${L('월', 'mo', '月')}${sumCost ? ` (${sumCost})` : ''}</b></div>
        ${tierWarn}
      </div>`;
    })();
    document.getElementById('txtSlotsTitle').textContent = L(`🐠 내 어항 슬롯 (${store.slots.length}/${MAX_SLOTS})`, `🐠 My Tank Slots (${store.slots.length}/${MAX_SLOTS})`, `🐠 マイ水槽スロット (${store.slots.length}/${MAX_SLOTS})`);
    const isFull = store.slots.length >= MAX_SLOTS;
    body.innerHTML = `<form class="slot-new" data-slot-create="1">
        <input id="inpSlotName" type="text" maxlength="32" value="${isFull ? '' : esc(defaultSlotName())}" placeholder="${isFull ? L('슬롯이 가득 찼어요 (6/6) · 아래 슬롯을 갱신하거나 삭제하세요', 'Slots full (6/6) · Update or delete a slot below', 'スロット満杯（6/6）・下のスロットを上書きか削除してください') : L('어항 이름 (예: 30큐브 새우항)', 'Tank name (e.g. 30cm Shrimp)', '水槽名（例: 30cmエビ水槽）')}" aria-label="${L('어항 이름', 'Tank name', '水槽名')}" ${isFull ? 'disabled' : ''}>
        <button type="submit" class="btn btn-teal btn-sm" ${isFull ? 'disabled' : ''}>+ ${L('새 슬롯 저장', 'Save new', '新規保存')}</button>
      </form>
      ${multiPowerHTML}
      ${cmpHTML}
      <div class="slot-list">
        ${store.slots.length ? store.slots.map(s => `<div class="slot-card${s.id === store.activeId ? ' active' : ''}${s.id === _slotCompareId ? ' comparing' : ''}">
          ${_slotRenameId === s.id
            ? `<form class="slot-rename-form" data-slot-rename-form="${esc(s.id)}"><input type="text" id="inpSlotRename" maxlength="32" value="${esc(s.name)}" aria-label="${L('새 슬롯 이름', 'New slot name', '新しいスロット名')}"><button type="submit" class="btn btn-teal btn-sm">${L('저장', 'Save', '保存')}</button><button type="button" class="btn btn-sm" data-slot-act="rename-cancel">${L('취소', 'Cancel', 'キャンセル')}</button></form>`
            : `<div class="slot-head"><span class="slot-name">${esc(s.name)}</span>${s.id === store.activeId ? `<span class="slot-badge">${L('사용 중', 'Active', '使用中')}</span>${activeDirty ? `<span class="slot-badge dirty">● ${L('미저장 변경', 'Unsaved edits', '未保存の変更')}</span>` : ''}` : ''}</div>`}
          <div class="slot-meta">${esc(slotSummary(s.data))} · ${esc(savedDay(s.savedAt))}</div>
          <div class="slot-acts">
            ${s.id === store.activeId
              ? `<button type="button" class="btn btn-teal btn-sm" data-slot-act="overwrite" data-slot-id="${esc(s.id)}">💾 ${L('갱신', 'Update', '上書き')}</button>${activeDirty ? `<button type="button" class="btn btn-sm" data-slot-act="revert" data-slot-id="${esc(s.id)}">↩ ${L('되돌리기', 'Revert', '元に戻す')}</button>` : ''}`
              : `<button type="button" class="btn btn-teal btn-sm" data-slot-act="load" data-slot-id="${esc(s.id)}">📂 ${L('열기', 'Open', '開く')}</button>`}
            <button type="button" class="btn btn-sm" data-slot-act="cmp" data-slot-id="${esc(s.id)}" ${s.id === store.activeId && !activeDirty ? 'disabled title="' + L('현재 어항과 동일합니다', 'Identical to current tank', '現在の水槽と同じです') + '"' : ''}>⚖️ ${s.id === _slotCompareId ? L('비교 닫기', 'Hide', '閉じる') : L('비교', 'Compare', '比較')}</button>
            <button type="button" class="btn btn-sm" data-slot-act="rename" data-slot-id="${esc(s.id)}">✏️ ${L('이름', 'Rename', '名前')}</button>
            <button type="button" class="btn btn-sm" data-slot-act="dup" data-slot-id="${esc(s.id)}" ${store.slots.length >= MAX_SLOTS ? 'disabled' : ''}>⧉ ${L('복제', 'Duplicate', '複製')}</button>
            <button type="button" class="btn btn-danger btn-sm" data-slot-act="del" data-slot-id="${esc(s.id)}">✕ ${L('삭제', 'Delete', '削除')}</button>
          </div>
        </div>`).join('') : `<div class="slot-empty">${L('여러 어항을 동시에 관리하거나 견적을 비교할 때, 위 버튼으로 현재 어항을 슬롯에 저장해 보세요 (최대 6개).', 'Save up to 6 different tanks here to switch between real tanks or compare layouts.', '最大6つの水槽を保存して、複数の水槽管理やレイアウト比較ができます。')}</div>`}
      </div>
      <div class="slot-bk-bar">
        <span>💾 ${L('다른 기기 이동·안전 보관 (JSON 백업)', 'Move to another device (JSON backup)', '別端末への移行（JSONバックアップ）')}</span>
        <div class="slot-bk-acts">
          <button type="button" class="btn btn-sm" data-slot-act="bk-out">📤 ${L('백업 저장', 'Backup', '保存')}</button>
          <button type="button" class="btn btn-sm" data-slot-act="bk-in">📥 ${L('백업 열기', 'Restore', '復元')}</button>
        </div>
      </div>
      ${(() => {
        const st = measureLocalStorage();
        const tone = st.pct >= 85 ? 'bad' : (st.pct >= 65 ? 'warn' : '');
        const usedDisp = st.usedKb < 1024 ? `${st.usedKb} KB` : `${st.usedMb} MB`;
        return `<div class="st-meter">
          <div class="st-meter-head"><span>📦 ${L('브라우저 저장 공간', 'Browser storage', 'ブラウザ保存容量')}</span><b>${usedDisp} / ${st.quotaMb} MB (${st.pct}%)</b></div>
          <div class="st-bar ${tone}"><i style="width:${Math.max(2, Math.min(100, st.pct))}%"></i></div>
          ${st.tameoPhotoCount ? `<div class="st-meter-foot"><span>📷 ${L(`탐어 현장 사진 ${st.tameoPhotoCount}장 (${st.tameoPhotoKb} KB)`, `${st.tameoPhotoCount} field photo(s) (${st.tameoPhotoKb} KB)`, `採集写真 ${st.tameoPhotoCount}枚 (${st.tameoPhotoKb} KB)`)}</span><button type="button" class="btn btn-sm" data-slot-act="prune-photos" title="${L('출조 기록·도감은 유지하고 사진만 지워 용량을 확보합니다', 'Removes only field photos; keeps all trip logs & dex', '記録と図鑑は残し写真のみ削除します')}">🧹 ${L('사진만 정리', 'Clear photos', '写真のみ削除')}</button></div>` : ''}
        </div>`;
      })()}`;
  }
  function openSlotsModal() {
    _slotRenameId = null;
    renderSlotsModal();
    document.getElementById('slotsModal')?.classList.add('open');
  }
  function bindSlots() {
    document.getElementById('btnTankSlots')?.addEventListener('click', openSlotsModal);
    document.addEventListener('click', (e) => {
      if (!e.target.closest('[data-slots-open]')) return;
      document.getElementById('tankInfoModal')?.classList.remove('open');
      document.getElementById('listModal')?.classList.remove('open');
      openSlotsModal();
    });
    document.getElementById('btnHdrShare')?.addEventListener('click', (...a) => SJ.openShareModal(...a));
    const m = document.getElementById('slotsModal'); if (!m) return;
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && m.classList.contains('open') && _slotRenameId) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const prevSid = _slotRenameId;
        _slotRenameId = null;
        renderSlotsModal();
        m.querySelector(`[data-slot-act="rename"][data-slot-id="${prevSid}"]`)?.focus?.();
      }
    }, true);
    m.addEventListener('click', (e) => {
      if (e.target === m || e.target.closest('[data-slots-close]')) { _slotRenameId = null; m.classList.remove('open'); return; }
      const b = e.target.closest('[data-slot-act]'); if (!b) return;
      const act = b.dataset.slotAct, id = b.dataset.slotId;
      if (act === 'bk-out') { SJ.exportBackup(); return; }
      if (act === 'bk-in') { _slotRenameId = null; m.classList.remove('open'); const inp = document.getElementById('backupFile'); if (inp) { inp.value = ''; inp.click(); } return; }
      if (act === 'prune-photos') {
        const res = clearTameoPhotos();
        renderSlotsModal();
        SJ.renderFind?.();
        if (res.count) showToast(L(`🧹 탐어 사진 ${res.count}장(${res.freedKb} KB)을 정리했어요 · 출조 기록과 도감은 그대로 유지돼요`, `🧹 Cleared ${res.count} field photo(s) (${res.freedKb} KB) · trip logs & dex preserved`, `🧹 採集写真${res.count}枚(${res.freedKb} KB)を整理しました・記録と図鑑は保持されます`), 'ok', res.restore ? {
          label: L('되돌리기', 'Undo', '元に戻す'),
          fn: () => { if (res.restore()) { renderSlotsModal(); SJ.renderFind?.(); showToast(L('↩ 탐어 사진을 복구했어요', '↩ Field photos restored', '↩ 採集写真を復元しました'), 'ok'); } }
        } : null);
        return;
      }
      if (act === 'cmp-close') { _slotCompareId = null; renderSlotsModal(); m.querySelector('[data-slot-act="cmp"]')?.focus?.(); return; }
      if (act === 'cmp') { _slotCompareId = (_slotCompareId === id ? null : id); renderSlotsModal(); m.querySelector(`[data-slot-act="cmp"][data-slot-id="${id}"]`)?.focus?.(); return; }
      if (act === 'rename') { _slotRenameId = (_slotRenameId === id ? null : id); renderSlotsModal(); document.getElementById('inpSlotRename')?.focus(); return; }
      if (act === 'rename-cancel') {
        const prevSid = _slotRenameId;
        _slotRenameId = null;
        renderSlotsModal();
        if (prevSid) m.querySelector(`[data-slot-act="rename"][data-slot-id="${prevSid}"]`)?.focus?.();
        return;
      }
      if (act === 'load') {
        _slotRenameId = null;
        const stNow = slotsLoad();
        const wasDirty = isActiveSlotDirty(stNow) && stNow.activeId && stNow.activeId !== id;
        const prevSlot = wasDirty ? stNow.slots.find(s => s.id === stNow.activeId) : null;
        const prevSnap = prevSlot ? { id: prevSlot.id, name: prevSlot.name, savedAt: prevSlot.savedAt, data: JSON.parse(JSON.stringify(prevSlot.data)) } : null;
        const doSwitch = () => {
          const went = switchToSlot(id);
          if (went) {
            m.classList.remove('open');
            if (prevSnap) {
              showToast(L(`🐠 슬롯 전환 · "${prevSnap.name}" 변경사항을 자동 저장했어요`, `🐠 Switched slot · auto-saved changes to "${prevSnap.name}"`, `🐠 スロット切替 · 「${prevSnap.name}」の変更を自動保存しました`), 'ok', {
                label: L('저장 취소', 'Discard edits', '変更を破棄'),
                fn: () => {
                  const st2 = slotsLoad();
                  const hit = st2.slots.find(s => s.id === prevSnap.id);
                  if (hit) { hit.data = prevSnap.data; hit.savedAt = prevSnap.savedAt; if (!slotsSave(st2)) return; }
                  if (m.classList.contains('open')) renderSlotsModal();
                  showToast(L(`↩ "${prevSnap.name}"은(는) 이전 저장본으로 유지했어요`, `↩ Kept previous saved version of "${prevSnap.name}"`, `↩ 「${prevSnap.name}」は前回の保存版に戻しました`), 'ok');
                }
              });
            } else {
              showToast(went === 'loose' ? L('🐠 선택한 어항 슬롯을 열었어요 · 앞의 어항은 ↶로 되돌릴 수 있어요', '🐠 Switched tank slot · ↶ brings the previous tank back', '🐠 水槽スロットを切り替えました · 前の水槽は↶で戻せます')
                : L('🐠 선택한 어항 슬롯을 열었어요', '🐠 Switched tank slot', '🐠 水槽スロットを切り替えました'), 'ok');
            }
          }
        };
        if (!stNow.activeId && typeof SJ.isTankEmpty === 'function' && !SJ.isTankEmpty() && typeof SJ.confirmReplace === 'function') {
          SJ.confirmReplace('slot', doSwitch);
        } else {
          doSwitch();
        }
      } else if (act === 'revert') {
        _slotRenameId = null;
        const unsavedSnap = JSON.parse(JSON.stringify(SJ.setupData()));
        if (switchToSlot(id)) {
          m.classList.remove('open');
          showToast(L('↩ 저장된 슬롯 상태로 되돌렸어요', '↩ Reverted to saved slot', '↩ 保存済みスロットに戻しました'), 'ok', {
            label: L('되돌리기', 'Undo', '元に戻す'),
            fn: () => {
              const curSt = slotsLoad();
              if (curSt.activeId !== id) {
                showToast(L('⚠️ 이미 다른 슬롯으로 전환되어 되돌리기를 취소했어요', '⚠️ Switched to another slot — revert undo cancelled', '⚠️ 別のスロットに切替済のため取消しました'), 'warn');
                return;
              }
              delete unsavedSnap.lang;
              SJ.applySavedData(unsavedSnap);
              evSnap(); state._wasEmpty = false; state.pellets = []; state._poops = [];
              SJ.syncWiringAuto?.();
              SJ.recalcAndRenderAll(true); renderSelectionBar(); SJ.renderLogs();
              try { historyCheckpoint(); } catch (_) {}
              if (SJ.autoSaveOn()) SJ.saveSetupNow();
              if (m.classList.contains('open')) renderSlotsModal();
              showToast(L('↩ 되돌리기 전 편집 상태를 복구했어요', '↩ Restored unsaved edits', '↩ 編集内容を復元しました'), 'ok');
            }
          });
        }
      } else if (act === 'overwrite') {
        const hit = slotsLoad().slots.find(s => s.id === id);
        if (hit && saveToSlot(hit.name, id)) {
          if (_slotCompareId === id) _slotCompareId = null;
          renderSlotsModal(); m.querySelector(`[data-slot-act="overwrite"][data-slot-id="${id}"]`)?.focus?.(); showToast(L('💾 현재 슬롯에 저장했어요', '💾 Active slot updated', '💾 現在のスロットを更新しました'), 'ok');
        }
      } else if (act === 'dup') {
        const cp = duplicateSlot(id);
        if (cp) { renderSlotsModal(); m.querySelector(`[data-slot-act="dup"][data-slot-id="${id}"]`)?.focus?.(); showToast(L('⧉ 슬롯을 복제했어요', '⧉ Slot duplicated', '⧉ スロットを複製しました'), 'ok'); }
      } else if (act === 'del') {
        const snap = deleteSlot(id);
        if (snap) {
          if (_slotRenameId === id) _slotRenameId = null;
          renderSlotsModal();
          (m.querySelector('[data-slot-act="load"]') || document.getElementById('inpSlotName') || m.querySelector('[data-modal-close]'))?.focus?.();
          showToast(L(`🗑️ "${snap.removed.name}" 슬롯을 삭제했어요`, `🗑️ Deleted slot "${snap.removed.name}"`, `🗑️ 「${snap.removed.name}」スロットを削除しました`), '', {
            label: L('되돌리기', 'Undo', '元に戻す'),
            fn: () => {
              const st = slotsLoad();
              if (st.slots.length < MAX_SLOTS && !st.slots.some(x => x.id === snap.removed.id)) {
                st.slots.splice(Math.min(snap.idx, st.slots.length), 0, snap.removed);
                const restoreActive = snap.wasActive && !st.activeId;
                if (restoreActive) { st.activeId = snap.removed.id; }
                if (!slotsSave(st)) return;   // not back: the message about full storage stays
                if (snap.prevCare && (snap.prevCare.log?.length || Object.keys(snap.prevCare.every || {}).length)) {
                  SJ.careSave?.(snap.prevCare, snap.removed.id);
                }
                if (restoreActive) SJ.setCareSlot?.(snap.removed.id);
                if (snap.prevBuyOwned && typeof SJ.buyOwnedExportAll === 'function' && typeof SJ.buyOwnedImportAll === 'function') {
                  const curBuy = SJ.buyOwnedExportAll() || {};
                  curBuy[snap.removed.id] = snap.prevBuyOwned;
                  SJ.buyOwnedImportAll(curBuy);
                }
                SJ.renderCare?.();
                renderSlotsModal();
                showToast(L(`↩ "${snap.removed.name}" 슬롯을 복구했어요`, `↩ Restored slot "${snap.removed.name}"`, `↩ 「${snap.removed.name}」スロットを復元しました`), 'ok');
              }
            }
          });
        }
      }
    });
    m.addEventListener('submit', (e) => {
      const rf = e.target.closest('[data-slot-rename-form]');
      if (rf) {
        e.preventDefault();
        const sid = rf.dataset.slotRenameForm;
        const val = document.getElementById('inpSlotRename')?.value || '';
        if (renameSlot(sid, val)) {
          _slotRenameId = null;
          renderSlotsModal();
          m.querySelector(`[data-slot-act="rename"][data-slot-id="${sid}"]`)?.focus?.();
          showToast(L('✏️ 슬롯 이름을 바꿨어요', '✏️ Slot renamed', '✏️ スロット名を変更しました'), 'ok');
        } else {
          showToast(L('⚠️ 슬롯 이름을 입력해 주세요', '⚠️ Please enter a slot name', '⚠️ スロット名を入力してください'), 'warn');
          document.getElementById('inpSlotRename')?.focus?.();
        }
        return;
      }
      if (!e.target.closest('[data-slot-create]')) return;
      e.preventDefault();
      const nm = document.getElementById('inpSlotName')?.value || '';
      const created = saveToSlot(nm);
      if (created) { renderSlotsModal(); showToast(L(`🐠 "${created.name}" 슬롯에 저장했어요`, `🐠 Saved to "${created.name}"`, `🐠 「${created.name}」に保存しました`), 'ok'); }
      else if (saveToSlot._lastErr !== 'quota') showToast(L('슬롯은 최대 6개까지 저장할 수 있어요', 'Up to 6 slots allowed', 'スロットは最大6つまでです'), 'warn');
    });
    updateSlotsButton();
  }
  function slotsDataOk(s) {
    if (!s || typeof s !== 'object' || Array.isArray(s)) return false;
    if (!Array.isArray(s.slots) || s.slots.length > MAX_SLOTS) return false;
    if (s.activeId != null && (typeof s.activeId !== 'string' || s.activeId.length > 40 || (s.activeId && !s.slots.some(x => x && x.id === s.activeId)))) return false;
    return s.slots.every(x => x && typeof x.id === 'string' && x.id.length <= 40 && typeof x.name === 'string' && x.name.length <= 40 && !/[<>]/.test(x.name) && SJ.backupDataOk(x.data));
  }

  Object.assign(SJ, {
    slotsLoad, slotsSave, slotSummary, saveToSlot, detachActiveSlot, activeSlotKept, swapActiveSlot, isActiveSlotDirty, estimatePowerForSetup, switchToSlot, duplicateSlot, deleteSlot, renameSlot,
    slotCompareMetrics, measureLocalStorage, clearTameoPhotos, updateSlotsButton, renderSlotsModal, openSlotsModal, bindSlots, slotsDataOk
  });
})(typeof window !== 'undefined' ? (window.__SJ = window.__SJ || {}) : (globalThis.__SJ = globalThis.__SJ || {}));
