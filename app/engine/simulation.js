// app/engine/simulation.js — Sujoda runtime module
(function (SJ) {
  'use strict';
  const {
    state, calculateEcosystem, SPECIES, loc, PLANTS, L, t, showToast, getLight, growPlants, fishMatureDays, getSubstrate, fishSizeFrac, addLog, surfNy, getTankDims, isInvert, FRY_DAYS, mixColor, fishAgeOf
  } = SJ;

  // =========================================================================
  // 7. SIMULATION TIME STEP, ALGAE & FEEDING
  // =========================================================================
  // lights follow a normal 8h photoperiod for growth maths (09:00–17:00) unless night mode / light off
  // light timer: 8 hours a day from state.photoStart (chosen in the ⏱️ Time panel)
  const PHOTO_LEN = 8;
  SJ.PHOTO_ON = 10;
  SJ.PHOTO_OFF = 18;
  // tank time counts from set-up (Day 1 00:00); the light timer runs on the wall clock of that moment
  const tankHours = () => (state.simDay - 1) * 24 + state.simHour;
  const lightHourAt = (e) => (((state.setupClockH || 0) + e) % 24 + 24) % 24;
  // the tank's clock in the visitor's own local time (their device's time zone): Day 1 is the first 24h
  // aligned with state.simDay, while hh:mm shows the real local time of day
  const tankClock = (extraH = 0) => {
    const th = tankHours() + extraH;
    const h = (((state.setupClockH || 0) + th) % 24 + 24) % 24;
    return { day: Math.max(1, Math.floor(th / 24) + 1), h, hh: Math.floor(h), mm: Math.floor((h - Math.floor(h)) * 60) };
  };
  const localTZ = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) { return ''; } };
  const syncPhoto = () => { SJ.PHOTO_ON = [8, 10, 12, 14].includes(state.photoStart) ? state.photoStart : 10; SJ.PHOTO_OFF = SJ.PHOTO_ON + PHOTO_LEN; };
  // ⏱️ real time: the tank clock follows the wall clock while the page is open and catches up after a visit
  const clockHour = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  // everything time does to the tank goes through here, so undo can tell it from what was done by hand
  const passTime = (run) => (SJ.historyThroughTime ? SJ.historyThroughTime(run) : run());
  const runHours = (hours) => passTime(() => runHoursNow(hours));
  function runHoursNow(hours) {
    let left = hours;
    const batch = hours > 1;
    while (left > 1e-6) {
      const st = Math.min(1, left);
      const prevDay = Math.floor(state.simDay || 1);
      simStepHours(st, batch);
      if (Math.floor(state.simDay || 1) !== prevDay) { calculateEcosystem(); recordChemPoint(true); }
      left -= st;
    }
    calculateEcosystem();
    recordChemPoint(true);
  }
  function realTimeTick() {
    const now = Date.now();
    if (!state.realTime || state.autoSim || SJ.isTankEmpty() || !state.lastRealTs) { state.lastRealTs = now; return; }
    const dh = (now - state.lastRealTs) / 3.6e6;
    if (dh < 0) { state.lastRealTs = now; return; }   // the device's clock was ahead and has been put right: go on from here
    if (dh < 1 / 60) return;
    if (dh >= 0.5) { catchUpRealTime(); SJ.updateAllDisplays(); return; }   // back after a while with the page still open, or an older tank slot opened: caught up and told, as on opening the site
    state.lastRealTs = now;
    runHours(dh);
    SJ.updateAllDisplays();
    flushBirths(); flushHealth();
  }
  // ---- growth record: what happened in this tank, day by day (stored language-free, rendered in the report)
  function addEvent(type, o = {}) {
    if (!Array.isArray(state.events)) state.events = [];
    const n = o.n ?? 1;
    const tc = tankClock();
    const same = state.events.slice(0, 8).find(e => e.d === tc.day && e.type === type && e.id === o.id && e.t === o.t);
    if (same && type !== 'setup') { same.n = (same.n || 1) + n; return; }
    if (same) return;
    state.events.unshift({ d: tc.day, h: tc.hh, type, id: o.id, t: o.t, n });
    if (state.events.length > 300) state.events.length = 300;
  }
  // livestock added or taken out by hand: compare with the last count (births and deaths update the snapshot themselves)
  function trackStockEvents() {
    const prev = state._evCounts;
    const cur = Object.fromEntries(Object.entries(state.stockCounts).filter(([, n]) => n > 0));
    if (prev) {
      new Set([...Object.keys(prev), ...Object.keys(cur)]).forEach(id => {
        const d = (cur[id] || 0) - (prev[id] || 0);
        if (d > 0) addEvent('add', { id, n: d }); else if (d < 0) addEvent('remove', { id, n: -d });
      });
    }
    state._evCounts = cur;
  }
  // ↶ takes the record of an edit back too, rather than adding the opposite: the newest matching rows go first
  function undoStockEvents() {
    const prev = state._evCounts || {}, cur = state.stockCounts;
    new Set([...Object.keys(prev), ...Object.keys(cur)]).forEach(id => {
      const d = (cur[id] || 0) - (prev[id] || 0), type = d < 0 ? 'add' : 'remove';
      let left = Math.abs(d);
      for (let i = 0; left > 0 && i < (state.events || []).length; i++) {
        const e = state.events[i];
        if (e.type !== type || e.id !== id) continue;
        const k = Math.min(left, e.n || 1);
        left -= k; e.n = (e.n || 1) - k;
        if (!e.n) state.events.splice(i--, 1);
      }
    });
    evSnap();
  }
  // an action taken back takes its own line out of the record
  function undoEvent(type) {
    const i = (state.events || []).findIndex(e => e.type === type);
    if (i < 0) return;
    if ((state.events[i].n || 1) > 1) state.events[i].n--; else state.events.splice(i, 1);
  }
  const evSnap = () => { state._evCounts = Object.fromEntries(Object.entries(state.stockCounts).filter(([, n]) => n > 0)); };
  const jaYoung = (id) => {
    const sh = SPECIES.find(s => s.id === id)?.shape;
    return sh === 'shrimp' || sh === 'crayfish' ? '稚エビ' : (sh === 'snail' ? '稚貝' : '稚魚');
  };
  function eventText(e) {
    const sn = (id) => { const x = SPECIES.find(s => s.id === id); return x ? loc(x.name).split(' (')[0].split('（')[0] : id; };
    const pn = (id) => { const x = PLANTS.find(s => s.id === id); return x ? loc(x.name).split(' (')[0].split('（')[0] : id; };
    const n = e.n || 1;
    switch (e.type) {
      case 'setup': return L('🏁 어항 세팅', '🏁 Tank set up', '🏁 水槽をセット');
      case 'add': return L(`➕ ${sn(e.id)} ${n}마리 들임`, `➕ Added ${n} ${sn(e.id)}`, `➕ ${sn(e.id)} ${n}匹を導入`);
      case 'remove': return L(`➖ ${sn(e.id)} ${n}마리 뺌`, `➖ Took out ${n} ${sn(e.id)}`, `➖ ${sn(e.id)} ${n}匹を外す`);
      case 'birth': return L(`🐣 ${sn(e.id)} 새끼 ${n}마리 태어남`, `🐣 ${n} baby ${sn(e.id)} born`, `🐣 ${sn(e.id)}の${jaYoung(e.id)} ${n}匹誕生`);
      case 'death': return L(`🪦 ${sn(e.id)} ${n}마리 죽음${e.t ? ` (${sickName(e.t)})` : ''}`, `🪦 ${n} ${sn(e.id)} died${e.t ? ` (${sickName(e.t)})` : ''}`, `🪦 ${sn(e.id)} ${n}匹死亡${e.t ? `（${sickName(e.t)}）` : ''}`);
      case 'sick': return L(`🤒 ${sn(e.id)} ${n}마리 ${sickName(e.t)}`, `🤒 ${n} ${sn(e.id)}: ${sickName(e.t)}`, `🤒 ${sn(e.id)} ${n}匹 ${sickName(e.t)}`);
      case 'cured': return L(`💚 ${sn(e.id)} ${n}마리 회복`, `💚 ${n} ${sn(e.id)} recovered`, `💚 ${sn(e.id)} ${n}匹回復`);
      case 'mature': return L(`🐟 ${sn(e.id)} ${n}마리 다 자람`, `🐟 ${n} ${sn(e.id)} fully grown`, `🐟 ${sn(e.id)} ${n}匹が成長しきった`);
      case 'runner': return L(`🌱 ${pn(e.id)} 런너로 새 포기 ${n}개`, `🌱 ${pn(e.id)}: ${n} new runner plantlet${n > 1 ? 's' : ''}`, `🌱 ${pn(e.id)} ランナーで新株 ${n}`);
      case 'treat': return L('💊 치료 시작(7일)', '💊 Treatment started (7 days)', '💊 治療開始（7日間）');
      default: return e.type;
    }
  }
  function renderEvents() {
    const box = document.getElementById('eventBox'); if (!box) return;
    const E = state.events || [];
    const show = E.slice(0, state._evShow || 30);
    const sig = JSON.stringify([state.lang, show.length, E]);   // a row further down can change too (3 more of the same fish on the same day)
    if (box._sig === sig) return; box._sig = sig;
    let lastD = null;
    const tot = (t) => E.filter(e => e.type === t).reduce((a, e) => a + (e.n || 1), 0);
    const totals = [['birth', '🐣', L('탄생', 'born', '誕生')], ['death', '🪦', L('죽음', 'died', '死亡')], ['sick', '🤒', L('발병', 'fell sick', '発病')], ['cured', '💚', L('회복', 'recovered', '回復')]].map(([t, ic, nm]) => `<span class="ev-tot">${ic} ${nm} <b>${tot(t)}</b></span>`).join('');
    box.innerHTML = `<div class="ev-head">📖 ${L('성장 기록', 'Growth record', '成長記録')} <small>${L('들임·탄생·성장·질병·회복·죽음', 'added · born · grown · sick · recovered · died', '導入・誕生・成長・病気・回復・死亡')}</small></div>`
      + (E.length ? `<div class="ev-tots">${totals}</div>` : '')
      + (E.length ? show.map(e => { const head = e.d !== lastD ? `<div class="ev-day">Day ${e.d}</div>` : ''; lastD = e.d; return `${head}<div class="ev-item ev-${e.type}">${eventText(e)}</div>`; }).join('')
        + (E.length > show.length ? `<button type="button" class="sel-btn ev-more" data-ev-more="1">${L(`이전 기록 더 보기 (${E.length - show.length})`, `Show older (${E.length - show.length})`, `以前の記録 (${E.length - show.length})`)}</button>` : '')
      : `<div class="ev-empty">${L('아직 기록이 없어요. 생물을 들이고 시간이 흐르면 여기에 쌓여요.', 'Nothing yet — it fills up as you add livestock and time passes.', 'まだ記録がありません。生体を入れて時間が経つとここに記録されます。')}</div>`);
  }

  // the moment a tank gets its first plant / decor / animal is its set-up time: Day 1 00:00
  function markSetup() {
    state.simDay = 1; state.simHour = 0;
    addEvent('setup');
    state.setupClockH = clockHour();
    state.lastRealTs = Date.now();
  }
  // after fast-forwarding, keep the light timer on the wall clock while real time is on
  const anchorHour = () => ((clockHour() - tankHours()) % 24 + 24) % 24;
  function reanchorClock() { if (state.realTime) state.setupClockH = anchorHour(); state.lastRealTs = Date.now(); }
  function catchUpRealTime() {
    if (!state.realTime || SJ.isTankEmpty() || !state.lastRealTs) return;
    const dh = (Date.now() - state.lastRealTs) / 3.6e6;
    if (dh < 0.5) return;
    const cap = 24 * 14, used = Math.min(dh, cap);
    const before = { no3: state.nitrate, algae: state.algaeLevel };
    runHours(used);
    if (dh > cap) reanchorClock();
    else state.lastRealTs = Date.now();
    state._pvVer = (state._pvVer || 0) + 1;
    const totalH = Math.round(used);
    const d = Math.floor(totalH / 24), h = totalH % 24;
    const span = d ? (h ? L(`${d}일 ${h}시간`, `${d} d ${h} h`, `${d}日${h}時間`) : L(`${d}일`, `${d} d`, `${d}日`)) : L(`${h}시간`, `${h} h`, `${h}時間`);
    const parts = [L(`🕒 자리를 비운 ${span} 동안 어항 시간이 흘렀어요`, `🕒 ${span} passed in your tank while you were away`, `🕒 留守の間に水槽で${span}が経ちました`)];
    if (dh > cap) parts.push(L('(최대 14일까지만 반영)', '(capped at 14 days)', '（最大14日まで反映）'));
    parts.push(`NO₃ ${Math.round(before.no3)}→${Math.round(state.nitrate)}ppm · ${L('이끼', 'algae', 'コケ')} ${Math.round(before.algae)}→${Math.round(state.algaeLevel)}%`);
    if (state.nitrate >= 40) parts.push(L('💧 환수가 필요해 보여요', '💧 Time for a water change', '💧 換水が必要そうです'));
    { const bt = flushBirths(true); if (bt) parts.push(bt); const ht = flushHealth(true); if (ht) parts.push(ht); }
    const say = () => {   // never over a message whose button (undo) can still be pressed
      const el = document.getElementById('toast');
      if (el?.classList.contains('show') && el.classList.contains('has-action')) { setTimeout(say, 500); return; }
      showToast(parts.join('\n'), state.nitrate >= 40 ? 'warn' : 'ok');
    };
    setTimeout(say, 600);
  }

  function recordChemPoint(force = false) {
    if (!Array.isArray(state.chemHistory)) state.chemHistory = [];
    const pt = {
      d: Math.max(1, Math.floor(state.simDay || 1)),
      nh3: Math.round((state.ammonia || 0) * 100) / 100,
      no2: Math.round((state.nitrite || 0) * 100) / 100,
      no3: Math.round((state.nitrate || 0) * 10) / 10,
      algae: Math.round(state.algaeLevel || 0)
    };
    const last = state.chemHistory[state.chemHistory.length - 1];
    if (last && last.d === pt.d) {
      if (force) state.chemHistory[state.chemHistory.length - 1] = pt;
      else state.chemHistory[state.chemHistory.length - 1] = pt;
    } else {
      state.chemHistory.push(pt);
      if (state.chemHistory.length > 30) state.chemHistory.splice(0, state.chemHistory.length - 30);
    }
  }
  function renderChemChartHTML() {
    const pts = Array.isArray(state.chemHistory) ? state.chemHistory.filter(p => p && Number.isFinite(p.d)) : [];
    if (pts.length < 2) {
      return `<div class="chem-chart-empty">📈 ${L('시간을 +1일 / +7일 넘기면 질소 사이클(NH₃·NO₂·NO₃) 추이 그래프가 그려져요.', 'Advance time (+1 day / +7 days) to chart the nitrogen cycle (NH₃ · NO₂ · NO₃) curve.', '時間を+1日/+7日進めると窒素サイクル（NH₃・NO₂・NO₃）推移グラフが表示されます。')}</div>`;
    }
    const W = 280, H = 68, pad = 6;
    const nh3Max = Math.max(0.5, ...pts.map(p => p.nh3 || 0));
    const no2Max = Math.max(0.5, ...pts.map(p => p.no2 || 0));
    const no3Max = Math.max(20, ...pts.map(p => p.no3 || 0));
    const line = (key, maxV, color) => {
      const coords = pts.map((p, i) => {
        const x = pad + (i / (pts.length - 1)) * (W - pad * 2);
        const y = H - pad - (Math.min(maxV, Math.max(0, p[key] || 0)) / maxV) * (H - pad * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      }).join(' ');
      return `<polyline fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${coords}"/>`;
    };
    const lastPt = pts[pts.length - 1];
    return `<div class="chem-chart">
      <div class="chem-chart-head">
        <span>📈 ${L(`수질 추이 (Day ${pts[0].d}~${lastPt.d})`, `Water trend (Day ${pts[0].d}–${lastPt.d})`, `水質推移（Day ${pts[0].d}〜${lastPt.d}）`)}</span>
        <span class="chem-legend"><i style="background:#f87171"></i>NH₃ ${lastPt.nh3} <i style="background:#fbbf24"></i>NO₂ ${lastPt.no2} <i style="background:#38bdf8"></i>NO₃ ${Math.round(lastPt.no3)}</span>
      </div>
      <svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
        <line x1="${pad}" y1="${H - pad}" x2="${W - pad}" y2="${H - pad}" stroke="rgba(148,163,184,0.22)" stroke-width="1"/>
        ${line('no3', no3Max, '#38bdf8')}
        ${line('no2', no2Max, '#fbbf24')}
        ${line('nh3', nh3Max, '#f87171')}
      </svg>
    </div>`;
  }
  const advanceSimulationHours = (hours, asText) => passTime(() => advanceHoursNow(hours, asText));
  function advanceHoursNow(hours, asText) {   // asText: births, sickness and deaths come back as text for the caller to show
    if (!Array.isArray(state.chemHistory) || !state.chemHistory.length) recordChemPoint(true);
    let left = Math.max(0.25, hours);
    const batch = hours > 1;
    while (left > 1e-6) {               // integrate hour by hour so +24h sees day and night
      const s = Math.min(1, left);
      const prevDay = Math.floor(state.simDay || 1);
      simStepHours(s, batch);
      if (Math.floor(state.simDay || 1) !== prevDay) {
        calculateEcosystem();
        recordChemPoint(true);
      }
      left -= s;
    }
    recordChemPoint(true);
    if (state.realTime && hours < 24) {
      state.realTime = false;
      state.lastRealTs = Date.now();
      showToast(L(`⏩ +${hours}시간 진행 · 수동 조절을 위해 실시간 시계를 잠시 멈췄어요`, `⏩ +${hours}h advanced · Live clock paused so you can step manually`, `⏩ +${hours}時間進行・手動操作のためリアルタイム時計を一時停止しました`), '');
    } else if (state.realTime) {
      reanchorClock();
    }
    state._pvVer = (state._pvVer || 0) + 1;
    calculateEcosystem();
    SJ.updateAllDisplays();
    return [flushBirths(asText), flushHealth(asText)].filter(Boolean);
  }
  // fast-forward stands in for the live clock: once it stops, the clock that was running goes on
  function setFast(on) {
    if (!!state.autoSim === !!on) return;
    state.autoSim = !!on;
    if (on) { state._rtBack = !!state.realTime; state.realTime = false; return; }
    if (state._rtBack) { state.realTime = true; reanchorClock(); }
    state._rtBack = false;
  }

  function simStepHours(step, batch = false) {
    const midHour = lightHourAt(tankHours() + step / 2);
    const lit = !state.nightMode && getLight().id !== 'off' && (state.lightForceOn || (midHour >= SJ.PHOTO_ON && midHour < SJ.PHOTO_OFF));   // the light timer, not what is on screen right now
    const totalHours = state.simHour + step;
    const extraDays = Math.floor(totalHours / 24);
    state.simDay += extraDays;
    state.simHour = totalHours % 24;
    for (let d = 0; d < extraDays; d++) { breedDay(); diseaseDay(); autoCareDay(batch); }

    // nitrifying bacteria need weeks, not days: ~4–5 weeks in a typical stocked tank (bigger filters a bit faster),
    // and they only grow on what feeds them (fish waste, food, rotting mulm or ammonia already in the water)
    const fishlessAutoFeed = !Object.values(state.stockCounts || {}).some(n => n > 0) && !!state.autoCare && state.selectedFilterIds.length > 0 && state.cycleMaturity < 100;
    const cycleFood = fishlessAutoFeed || (Number(state.computed.totalBioLoad) || 0) > 0 || state.pellets.length || (state.detritus || 0) > 1 || state.ammonia > 0.02 || state.nitrite > 0.02 ? 1 : 0.2;
    const cycleGain = step * (0.13 + Math.min(0.06, (state.computed.bioCapacity || 0) * 0.0006)) * cycleFood;
    if (state.selectedFilterIds.length) {
      state.cycleMaturity = Math.min(100, state.cycleMaturity + cycleGain);
    } else if (state.cycleMaturity <= 15) {
      state.cycleMaturity = Math.min(15, state.cycleMaturity + cycleGain);
    } else {
      // temporarily removing a filter to swap models must not wipe a cycled tank instantly; decay gradually instead
      state.cycleMaturity = Math.max(15, state.cycleMaturity - step * 0.25);
    }

    const leftoverCount = state.pellets.length;
    const bioLoadVal = Number(state.computed.totalBioLoad) || 0;
    // waste on the substrate (mulm): each species by how messy it is, rotting back into ammonia;
    // shrimp & snails pick through it, bottom sifters stir it up into the filter
    const wk = wasteKinetics(step, leftoverCount);
    const wasteProduced = (bioLoadVal * 0.014 + leftoverCount * 0.03 + wk.rot * 0.6) * step;

    // two bacteria: ammonia eaters come first, nitrite eaters lag behind them, so a new tank shows
    // an ammonia peak, then a nitrite peak, then both back near zero once it is cycled
    const mat = Math.max(0, Math.min(1, state.cycleMaturity / 100));
    const matFactor = 0.04 + 0.96 * mat;
    const nitFactor = 0.02 + 0.98 * Math.pow(Math.max(0, (mat - 0.3) / 0.7), 1.4);
    const flowFactor = Math.min(1.25, Math.max(0.05, state.computed.turnover / 6.0));
    const baseRate = (state.computed.bioCapacity / Math.max(12, state.computed.netL)) * flowFactor * 1.4;   // a cycled filter keeps NH₃ / NO₂ near zero under a normal load
    const bioRate = Math.min(0.92, baseRate * matFactor), nitRate = Math.min(0.92, baseRate * nitFactor);

    const ammoniaIn = wasteProduced / Math.max(10, state.computed.netL * 0.22);
    const totalAmmoniaPool = state.ammonia + ammoniaIn;
    const ammoniaConverted = totalAmmoniaPool * Math.min(0.95, bioRate * Math.min(4, step));
    state.ammonia = Math.max(0, Math.min(8.0, totalAmmoniaPool - ammoniaConverted));

    const totalNitritePool = state.nitrite + ammoniaConverted * 0.9;
    const nitriteConverted = totalNitritePool * Math.min(0.95, nitRate * 0.92 * Math.min(4, step));
    state.nitrite = Math.max(0, Math.min(8.0, totalNitritePool - nitriteConverted));

    const plantCount = Object.values(state.plantCounts).reduce((a, b) => a + b, 0) ? state.plantItems.reduce((a, it) => a + (it.gr || 1), 0) : 0;   // grown plants take up more nutrients
    if (lit) growPlants(step);
    // filter media clogs with waste and leftover food: ~6 weeks to badly clogged in a normally stocked tank
    const clogBase = (bioLoadVal > 0 || leftoverCount > 0 || (state.detritus || 0) >= 1) ? 0.5 : 0.05;
    if (state.selectedFilterIds.length) state.filterClog = Math.min(1, (state.filterClog || 0) + step / 24 * (1 / 42) * (clogBase + Math.min(1.5, (state.computed.simLoadPct ?? state.computed.stockingPct ?? 0) / 100) + leftoverCount * 0.05) + wk.toFilter * 0.0004);
    if (state.fishAge) Object.keys(state.fishAge).forEach(k => {
      const a0 = state.fishAge[k]; if (!(a0 < 99999)) return;
      const a1 = state.fishAge[k] = a0 + step / 24;
      if (a0 > 1) {   // reaching full size goes into the growth record
        const sid = k.slice(0, k.lastIndexOf('_')); const sp = SPECIES.find(x => x.id === sid);
        if (sp) { const m = fishMatureDays(sp); if (a0 < m && a1 >= m) addEvent('mature', { id: sid }); }
      }
    });
    const sub = getSubstrate();
    const fertMult = state.liquidFert ? 1.35 : 1.0;
    const co2Mult = state.co2Mode === 'pressurized' ? 1.4 : (state.co2Mode === 'diy' ? 1.2 : 1.0);
    const lightObj = getLight();
    const netL = Math.max(10, state.computed.netL);
    const effWpl = lightObj.id === 'off' ? 0 : ((lightObj.watts || 0) * ((state.lightBrightness ?? 80) / 100)) / netL;
    const lightTier = SJ.lightLevelFor ? SJ.lightLevelFor(lightObj, state.lightBrightness) : (lightObj.id === 'off' ? 0 : 1.5);
    const lightMult = lit ? Math.max(0.4, Math.min(1.65, 0.35 + (effWpl / 0.55) * 0.85)) : 0.15;
    const volScale = Math.min(2.5, Math.max(0.1, 55 / netL));
    // a well planted tank takes up a few ppm of nitrate a day, and less and less as it runs out
    const plantUptake = plantCount * 0.012 * (state.nitrate / (state.nitrate + 4)) * sub.plantBoost * fertMult * co2Mult * lightMult * volScale * step;

    // 1 ppm of ammonia ends up as about 3.6 ppm of nitrate (the nitrite above is counted at 0.9)
    state.nitrate = Math.max(0, Math.min(120, state.nitrate + nitriteConverted * 4 - plantUptake));

    // algae: light × nutrients (nitrate, fertiliser, fish waste, leftover food), held back by healthy plants,
    // grazed by the clean-up crew in proportion to how much algae there is and how crowded the tank is
    const lightAlgae = lit ? Math.max(0.35, Math.min(1.85, 0.3 + (effWpl / 0.50) * 0.95)) : 0.04;
    const nutrient = 0.2 + 1.2 * state.nitrate / (state.nitrate + 30) + (state.liquidFert ? 0.5 : 0) + (bioLoadVal / netL) * 3 + leftoverCount * 0.15;
    const unbalanced = lit && state.co2Mode === 'none' && lightTier >= 2.5 ? 1.25 : 1;   // strong light without CO₂
    const plantComp = lit ? Math.min(0.55, plantCount * 0.025 * co2Mult * sub.plantBoost * volScale) : 0;
    const algaeGrowth = lightAlgae * nutrient * 0.9 * (1 - plantComp) * unbalanced * step;

    let grazers = 0;
    Object.entries(state.stockCounts).forEach(([id, cnt]) => {
      if (cnt <= 0) return;
      if (id === 'tr_otocinclus' || id === 'tr_ancistrus' || id === 'sh_amano' || id === 'tr_sae') grazers += cnt * 1.0;
      else if (id === 'tr_hillstream' || id === 'tr_clown_pleco' || id === 'sh_nerite' || id === 'sh_horn_snail' || id === 'sh_apple_snail' || id === 'sh_kr_snail') grazers += cnt * 0.8;
      else if (id === 'wn_us_flagfish') grazers += cnt * 0.6;
      else if (id === 'tr_platy' || id === 'tr_black_molly' || id === 'tr_dalmatian_molly') grazers += cnt * 0.25;
      else if (id.startsWith('sh_')) {
        const sp = SPECIES.find(x => x.id === id);
        if (sp && sp.shape !== 'crayfish' && id !== 'sh_kr_mussel' && id !== 'sh_kr_river_prawn') grazers += cnt * 0.3;
      }
    });
    const A = state.algaeLevel;
    const grazing = (grazers / Math.max(1, netL / 30)) * 0.9 * (A / (A + 12)) * step;
    state.algaeLevel = Math.max(0, Math.min(100, A + algaeGrowth - grazing));

    if (leftoverCount > 0) {
      state._pelletDecay = (state._pelletDecay || 0) + step * 2;
      const drop = Math.min(leftoverCount, Math.floor(state._pelletDecay));
      if (drop > 0) {
        state._pelletDecay -= drop;
        state.pellets = state.pellets.slice(drop);
      }
    } else {
      state._pelletDecay = 0;
    }
  }

  // how messy each kind of animal is, per unit of bioload (goldfish & turtles are famously dirty)
  const WASTE_MULT = { turtle: 2.0, stingray: 1.8, goldfish: 1.6, crucian: 1.6, pleco: 1.4, axolotl: 1.3, catfish: 1.2, cichlid: 1.15, snakehead: 1.2, snail: 1.2, crayfish: 1.0, shrimp: 0.6 };
  const wasteMult = sp => WASTE_MULT[sp.shape] ?? (sp.cat === 'turtle' ? 2.0 : 1.0);
  function wasteKinetics(step, leftoverCount) {
    const netL = Math.max(10, state.computed.netL || 10);
    let load = 0, pickers = 0, stirrers = 0;
    Object.entries(state.stockCounts).forEach(([sid, cnt]) => {
      if (!(cnt > 0)) return;
      const sp = SPECIES.find(s => s.id === sid); if (!sp) return;
      for (let i = 0; i < cnt; i++) { const f = fishSizeFrac(sp, state.fishAge?.[`${sid}_${i}`]); load += sp.bioLoad * Math.max(0.03, f * f) * wasteMult(sp); }
      if ((sp.shape === 'shrimp' || sp.shape === 'snail') && sp.id !== 'sh_kr_mussel') pickers += cnt;
      const h = habitOf(sp);
      if (h === 'cory' || h === 'loach' || h === 'sifter' || h === 'burrower') stirrers += cnt;
    });
    const D = state.detritus || 0;
    const produced = (load / Math.max(1, state.computed.simCapacity || state.computed.effectiveCapacity || netL / 3)) * 0.24 * step + leftoverCount * 0.02 * step;   // a tank stocked to ~70% settles near 30% mulm if never siphoned
    const rot = D * 0.004;                                                   // per hour, back into the ammonia pool
    const picked = (pickers / Math.max(1, netL / 30)) * 0.05 * (D / (D + 10)) * step;
    const flowF = Math.min(1.5, (state.computed.turnover || 0) / 6) * (state.computed.flowPat?.eff ?? 1) * (1 + Math.min(1, stirrers * 0.15)) * (1 + (state._wave ? 0.8 * Math.min(1, state._wave.S || 0.5) : 0));
    const toFilter = D * 0.0015 * flowF * step;   // a stirred-up, well-circulated bottom loses mulm to the filter
    state.detritus = Math.max(0, Math.min(100, D + produced - rot * step - picked - toFilter));
    return { rot, toFilter };
  }

  // 🤖 auto care while time runs: food once a day, a weekly water change (20% for shrimp-only, 50% otherwise; fishless cycling only changes when NO3 > 40 and before re-dosing NH3)
  function isShrimpOnlyTank() {
    const activeEntries = Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0);
    if (!activeEntries.length) return false;
    const sps = activeEntries.map(([sid]) => SPECIES.find(x => x.id === sid));
    return sps.some(sp => sp && sp.shape === 'shrimp') && sps.every(sp => sp && (sp.shape === 'shrimp' || sp.shape === 'snail'));
  }
  function autoCareDay(batch = false) {
    if (!state.autoCare) return;
    const activeEntries = Object.entries(state.stockCounts).filter(([, n]) => n > 0);
    const hasStock = activeEntries.length > 0;
    const allShrimp = isShrimpOnlyTank();
    if (state.simDay % 7 === 0) {
      if (hasStock) { waterChangeCore(allShrimp ? 0.2 : 0.5); state._autoWc = (state._autoWc || 0) + 1; }
      else if ((state.nitrate || 0) > 40) { waterChangeCore(0.5); state._autoWc = (state._autoWc || 0) + 1; }
      if (state.algaeLevel >= 55) state.algaeLevel = Number(Math.max(15, state.algaeLevel - 35).toFixed(1));
    }
    if (state.simDay % 28 === 0 && state.selectedFilterIds.length && (state.filterClog || 0) >= 0.4) {
      state.filterClog = 0;
      state._autoFilter = (state._autoFilter || 0) + 1;
    }
    if (hasStock) {
      if (!batch) addPellets();   // interactive steps drop visual pellets for fish to eat; multi-day fast-forwards model normal eaten meals without rotting leftover pellets
    } else if (state.cycleMaturity < 100) state.ammonia = Math.max(state.ammonia, 2);   // fishless cycle: keep the bacteria fed
  }
  function doWaterChange(pct = 0.5) {
    const p = Math.max(0.1, Math.min(0.8, Number(pct) || 0.5));
    const pInt = Math.round(p * 100);
    waterChangeCore(p);
    calculateEcosystem();
    recordChemPoint(true);
    SJ.updateAllDisplays();
    const msg = pInt === 50
      ? t('toastWaterChange')
      : L(`💧 물 ${pInt}% 부분 환수를 완료했어요`, `💧 Completed ${pInt}% water change`, `💧 ${pInt}%の部分換水を完了しました`);
    addLog(msg, pInt === 50 ? 'toastWaterChange' : undefined);
    showToast(msg);
  }
  function doWaterChange50() { doWaterChange(0.5); }
  function waterChangeCore(pct = 0.5) {
    const p = Math.max(0.1, Math.min(0.8, Number(pct) || 0.5));
    const keep = 1 - p;
    state.detritus = Number(((state.detritus || 0) * Math.max(0.2, 1 - p * 1.2)).toFixed(2));   // siphon the substrate while draining
    state.ammonia = Number((state.ammonia * keep).toFixed(3));
    state.nitrite = Number((state.nitrite * keep).toFixed(3));
    state.nitrate = Number((state.nitrate * keep).toFixed(1));
    state.algaeLevel = Number(Math.max(0, state.algaeLevel - Math.round(p * 20)).toFixed(1));
    state.pellets = []; state._poops = [];
  }

  function scrapeAlgae() {
    state.algaeLevel = 0;
    calculateEcosystem();
    SJ.updateAllDisplays();
    addLog(t('toastScraped'), 'toastScraped');
    showToast(t('toastScraped'));
  }

  function feedFish() {
    const hasAnimals = Object.values(state.stockCounts || {}).some(n => Number(n) > 0);
    if (!hasAnimals) {
      showToast(L('🐟 생물이 없어 먹이를 주면 수질만 나빠져요 (물고기 없는 물잡이는 ⏱️ 시간 → 🧪 암모니아 2ppm 넣기 이용)', '🐟 No livestock to eat food — leftover pellets will spike ammonia (use ⏱️ Time → 🧪 Dose ammonia for fishless cycling)', '🐟 生体がいないため餌は水質悪化の原因になります（魚なし立ち上げは⏱️時間→🧪 アンモニアを2ppm入れる）'), 'warn');
      return;
    }
    if ((state.pellets || []).length >= 30) {
      showToast(L('⚠️ 바닥에 남은 먹이가 많아요! 과다 급여는 암모니아 급증·이끼 원인이 돼요', '⚠️ Lots of uneaten food left! Overfeeding spikes ammonia and algae', '⚠️ 食べ残しが多いです！与えすぎはアンモニア急増やコケの原因になります'), 'warn');
      return;
    }
    addPellets();
    addLog(t('toastFed'), 'toastFed');
    // fish clear the food quickly, so nothing is left lying to warn of: count the meals of the day instead
    const day = Math.floor(state.simDay || 1); if (state._fed?.day !== day) state._fed = { day, n: 0 };
    const n = ++state._fed.n;
    if (n > 2) showToast(L(`⚠️ 오늘 ${n}번째 먹이예요. 하루 1~2번이면 충분하고, 많이 주면 물이 나빠지고 이끼가 늘어요`, `⚠️ Meal no. ${n} today. Once or twice a day is enough; more fouls the water and feeds algae`, `⚠️ 今日${n}回目の餌です。1日1〜2回で十分です。与えすぎると水が汚れ、コケが増えます`), 'warn');
    else showToast(t('toastFed'));
  }
  function addPellets() {
    const room = Math.max(0, 30 - (state.pellets || []).length);
    const n = Math.min(10, room);
    for (let i = 0; i < n; i++) {
      state.pellets.push({
        nx: 0.25 + Math.random() * 0.5,
        ny: surfNy() + 0.06 + Math.random() * 0.05,
        vy: 0.0018 + Math.random() * 0.0012
      });
    }
  }

  // =========================================================================
  // 8. SWIMMING ENTITIES SYNC & MOTION
  // =========================================================================
  // realistic per-species cruise speed multiplier (long-finned Bettas, Discus & Angels glide slowly; stream/danio fish zip briskly)
  function speciesSpeedMult(sp) {
    if (!sp) return 1;
    const id = sp.id || '', sh = sp.shape || '';
    if (id === 'tr_betta') return 0.36;
    if (sh === 'betta') return 0.46;
    if (sh === 'discus' || sh === 'angel') return 0.45;
    if (id === 'tr_glass_catfish') return 0.58;
    if (sh === 'gourami' || sh === 'goldfish' || sh === 'puffer' || id === 'kr_paradise_fish') return 0.54;
    if (id === 'tr_threadfin' || id === 'wn_au_blue_eye') return 0.84;
    if (id === 'kr_medaka' || id === 'wn_jp_medaka_youkihi' || id === 'tr_endlers_guppy' || id === 'wn_us_least_killifish') return 1.0;
    if (id.startsWith('tr_guppy_') || id === 'tr_guppy' || sh === 'guppy' || sh === 'platy' || sh === 'swordtail') return 0.76;
    if (sh === 'cichlid' || sh === 'bitterling' || sh === 'crucian' || sh === 'carp' || sh === 'arowana') return 0.82;
    if (sp.flowPref === 'high' && (sh === 'danio' || sh === 'tetra' || sh === 'barb')) return 1.22;
    if (sh === 'danio' || sh === 'barb') return 1.10;
    if (sh === 'tetra') return 0.95;
    return 0.92;
  }

  function syncEntitiesWithStock() {
    const needed = [];
    Object.entries(state.stockCounts).forEach(([sid, count]) => {
      const sp = SPECIES.find(s => s.id === sid);
      if (!sp) return;
      for (let i = 0; i < count; i++) {
        needed.push({ key: `${sid}_${i}`, sp });
      }
    });

    if (!state.fishAge || typeof state.fishAge !== 'object') state.fishAge = {};
    const keep = new Set(needed.map(n => n.key));
    needed.forEach(({ key }) => { if (state.fishAge[key] == null) state.fishAge[key] = state._legacyAdult ? 99999 : 0; });
    Object.keys(state.fishAge).forEach(k => { if (!keep.has(k)) delete state.fishAge[k]; });
    state._legacyAdult = false;
    if (!state.fishSex || typeof state.fishSex !== 'object') state.fishSex = {};
    if (!state.fishBorn || typeof state.fishBorn !== 'object') state.fishBorn = {};
    ['fishSex', 'fishBorn', 'fishSick', 'fishPreg'].forEach(m => { if (state[m]) Object.keys(state[m]).forEach(k => { if (!keep.has(k)) delete state[m][k]; }); });
    Object.entries(state.stockCounts).forEach(([sid, count]) => {
      let m = 0, f = 0;
      for (let i = 0; i < count; i++) { const x = state.fishSex[`${sid}_${i}`]; if (x === 'm') m++; else if (x === 'f') f++; }
      const maleOnly = sid === 'tr_betta' || sid === 'tr_betta_plakat';
      const spSex = SPECIES.find(x => x.id === sid);
      const preferHarem = count >= 3 && spSex && ['guppy', 'platy', 'swordtail', 'cichlid'].includes(spSex.shape);
      for (let i = 0; i < count; i++) {
        const k = `${sid}_${i}`;
        if (state.fishSex[k]) continue;
        const x = maleOnly ? 'm' : (preferHarem ? (m === 0 || f > m * 2 ? 'm' : 'f') : (m < f ? 'm' : (f < m ? 'f' : (i % 2 ? 'f' : 'm'))));   // showcase colorful male at count=1, harem (1:2, 1:3, 2:4, 3:5...) at count>=3 for livebearers/cichlids
        state.fishSex[k] = x; if (x === 'm') m++; else f++;
      }
    });
    const existingMap = new Map(state.entities.map(e => [e.key, e]));
    state.entities = needed.map(({ key, sp }) => {
      if (existingMap.has(key)) return existingMap.get(key);
      const isBottom = !!habitOf(sp) && sp.shape !== 'perch';
      return {
        key,
        sp,
        nx: 0.15 + Math.random() * 0.7,
        ny: isBottom ? (state._floorNy ?? 0.88) : (surfNy() + 0.12 + Math.random() * Math.max(0.05, 0.62 - surfNy())),
        angle: Math.random() * Math.PI * 2,
        turnRate: (Math.random() - 0.5) * 0.04,
        speed: isBottom ? (0.0007 + Math.random() * 0.0008) : (0.0016 + Math.random() * 0.0015),
        phase: Math.random() * Math.PI * 2,
        facing: Math.random() > 0.5 ? 1 : -1
      };
    });
  }

  // ---- individuals: age / sex / born / sickness live in maps keyed `${sid}_${i}`; removing one shifts the rest down
  const INDIV_MAPS = ['fishAge', 'fishSex', 'fishBorn', 'fishSick', 'fishPreg'];
  function compactSpecies(sid, keep) {
    const n = state.stockCounts[sid] || 0;
    const kept = [];
    for (let i = 0; i < n; i++) if (keep(i, `${sid}_${i}`)) kept.push(i);
    if (kept.length === n) return 0;
    const snap = {};
    INDIV_MAPS.forEach(m => { const o = state[m]; if (!o) return; snap[m] = {}; for (let i = 0; i < n; i++) { const k = `${sid}_${i}`; if (k in o) snap[m][i] = o[k]; delete o[k]; } });
    const ents = new Map(state.entities.map(e => [e.key, e]));
    kept.forEach((oi, ni) => {
      INDIV_MAPS.forEach(m => { if (snap[m] && oi in snap[m]) state[m][`${sid}_${ni}`] = snap[m][oi]; });
      const e = ents.get(`${sid}_${oi}`); if (e) e._newKey = `${sid}_${ni}`;
    });
    const isKeyOf = (k, s) => typeof k === 'string' && k.startsWith(s + '_') && /^\d+$/.test(k.slice(s.length + 1));
    state.entities = state.entities.filter(e => !isKeyOf(e.key, sid) || e._newKey).map(e => { if (e._newKey) { e.key = e._newKey; delete e._newKey; } return e; });
    state.stockCounts[sid] = kept.length;
    if (isKeyOf(state.selectedFishKey, sid)) state.selectedFishKey = null;
    return n - kept.length;
  }
  function removeIndividual(key) {
    const sid = key.slice(0, key.lastIndexOf('_'));
    return compactSpecies(sid, (i, k) => k !== key);
  }
  function addIndividual(sid, sex, age = 0, born = null) {
    const i = state.stockCounts[sid] || 0;
    state.stockCounts[sid] = i + 1;
    const k = `${sid}_${i}`;
    state.fishAge[k] = age;
    if (sex) state.fishSex[k] = sex;
    if (born != null) state.fishBorn[k] = born;
    return k;
  }
  function sexCounts(sid) {
    const n = state.stockCounts[sid] || 0; let m = 0, f = 0, fry = 0;
    for (let i = 0; i < n; i++) { const k = `${sid}_${i}`; if (state.fishSex?.[k] === 'm') m++; else f++; if ((state.fishAge?.[k] ?? 0) < 0) fry++; }
    return { m, f, fry };
  }
  const sexOf = (key) => state.fishSex?.[key] || null;

  // how each kind breeds in a home tank. period = days between broods per female, brood = eggs/young, surv = share that grows up
  // with average cover and tankmates; cap = most the tank will hold of that species from breeding
  const HARD_SPAWN = new Set(['tr_cardinal', 'tr_neon', 'tr_green_neon', 'tr_rummynose', 'tr_bleeding_heart']);   // tetras whose eggs and fry hardly ever come through outside a tank set up for them
  function breedRule(sp) {
    const id = sp.id, sh = sp.shape;
    if (['sh_amano', 'sh_pinocchio', 'sh_nerite', 'sh_horn_snail'].includes(id)) return { mode: 'none', why: L('유생이 바닷물(기수)에서만 자라 어항에서는 번식하지 않아요', 'larvae need brackish water, so they don\'t breed in a freshwater tank', '幼生は汽水でしか育たないため、淡水水槽では繁殖しません') };
    if (id === 'sh_kr_mussel') return { mode: 'none', why: L('유생이 물고기 아가미에 붙어 자라야 해서 어항에서는 늘어나지 않아요', 'its larvae must grow attached to fish gills, so it does not multiply in a tank', '幼生が魚のエラに付いて育つ必要があるため、水槽では増えません') };
    if (id === 'sh_kr_river_prawn') return { mode: 'larvae', period: 45, brood: [15, 40], surv: 0.02, cap: 10 };
    if (sh === 'bitterling' && (state.stockCounts.sh_kr_mussel || 0) > 0) return { mode: 'mussel', period: 30, brood: [3, 9], surv: 0.5, cap: 25 };
    if (sh === 'bitterling') return { mode: 'none', why: L('살아 있는 민물조개 속에 알을 낳아야 해서 조개 없이는 번식하지 않아요', 'they lay eggs inside a live freshwater mussel, so no mussel means no breeding', '生きた淡水二枚貝の中に産卵するため、貝がいないと繁殖しません') };
    const EGG_KILLI = new Set(['kr_medaka', 'wn_jp_medaka_youkihi', 'wn_us_flagfish']);
    if ((sh === 'guppy' || sh === 'platy' || sh === 'swordtail') && !EGG_KILLI.has(id)) return { mode: 'live', period: 28, brood: [5, 16], surv: 0.3, cap: 40, eatsOwn: true };
    if (EGG_KILLI.has(id)) return { mode: 'scatter', period: 10, brood: [8, 20], surv: 0.08, cap: 40, eatsOwn: true, plantEggs: true };
    if (sh === 'shrimp') {
      if (id === 'sh_kr_palaemon') return { mode: 'larvae', period: 40, brood: [15, 40], surv: 0.03, cap: 30 };
      return { mode: 'shrimp', period: 32, brood: [10, 25], surv: 0.55, cap: 80, soft: ['sh_crs', 'sh_blue_bolt'].includes(id) };
    }
    if (sh === 'snail') return id === 'sh_apple_snail' ? { mode: 'eggs_above', period: 30, brood: [30, 80], surv: 0.06, cap: 15 } : { mode: 'live', period: 30, brood: [2, 8], surv: 0.7, cap: 40 };
    if (sh === 'crayfish') return { mode: 'berried', period: 45, brood: [15, 40], surv: 0.15, cap: 12, eatsOwn: true };
    if (id === 'tr_betta_albimarginata') return { mode: 'mouth', period: 30, brood: [8, 20], surv: 0.5, cap: 20 };   // wild mouthbrooding betta: the male carries the eggs
    if (HARD_SPAWN.has(id)) return { mode: 'none', quiet: true, why: L('아주 무르고 산성인 물과 어두운 전용 수조가 필요해 합사 어항에서는 거의 번식하지 않아요', 'needs very soft, acidic water and a dim tank of its own, so it hardly ever breeds in a community tank', 'とても軟らかい酸性の水と暗い専用水槽が必要なため、混泳水槽ではほとんど繁殖しません') };
    if (id === 'tr_silver_arowana' || id === 'tr_motoro_ray') return { mode: 'none', why: L('수 미터 규모의 전용 수조와 전문 브리딩이 필요해 일반 어항에서는 다루지 않아요', 'needs a huge dedicated tank and specialist breeding, so it is not simulated here', '数メートル級の専用水槽と専門的な繁殖が必要なため扱いません') };
    if (id === 'tr_betta' || id === 'tr_betta_plakat') return { mode: 'none', quiet: true, why: L('수컷 단독 사육 품종이라 일반 어항 번식은 다루지 않아요', 'kept as single males, so breeding is not simulated in a community tank', 'オス単独飼育品種のため一般水槽での繁殖は扱いません') };
    if (id === 'tr_chocolate_gourami') return { mode: 'mouth', period: 35, brood: [15, 40], surv: 0.35, cap: 20, calm: true };
    if (sh === 'betta' || sh === 'gourami') return { mode: 'bubble', period: 21, brood: [20, 60], surv: 0.05, cap: 20, eatsOwn: true, calm: true };
    if (sh === 'cory') return { mode: 'scatter', period: 21, brood: [8, 20], surv: 0.06, cap: 30, eatsOwn: true };
    if (id === 'tr_ancistrus') return { mode: 'cave', period: 30, brood: [10, 30], surv: 0.35, cap: 20, cave: true };
    if (id === 'tr_electric_yellow' || id === 'tr_acei' || id === 'tr_demasoni' || id === 'tr_red_zebra') return { mode: 'mouth', period: 35, brood: [10, 25], surv: 0.45, cap: 25 };
    if (id === 'tr_oscar' || id === 'tr_flowerhorn' || sh === 'discus') return { mode: 'none', why: L('큰 수조와 따로 꾸린 번식 세팅이 필요해 일반 어항에서는 다루지 않아요', 'needs a big, dedicated breeding setup, so it isn\'t simulated in a community tank', '大型の専用繁殖水槽が必要なため、一般水槽では扱いません') };
    if (id === 'tr_redtail_shark') return { mode: 'none', quiet: true, why: L('영역 다툼이 심한 단독 사육 어종이라 일반 어항 번식은 다루지 않아요', 'highly territorial solitary species — home-tank breeding is not simulated', '縄張り争いが激しい単独飼育種のため一般水槽での繁殖は扱いません') };
    if (id === 'tr_sae') return { mode: 'none', quiet: true, why: L('자연 수계의 대규모 회유 산란이 필요해 일반 어항에서는 번식하지 않아요', 'requires large river conditions and does not breed in home aquariums', '自然河川の条件が必要で一般水槽では繁殖しません') };
    if (sh === 'cichlid' || sh === 'angel') return { mode: 'guard', period: 30, brood: [20, 60], surv: 0.12, cap: 20, cave: !['tr_angelfish', 'tr_altum_angel', 'tr_ramirezi', 'tr_ram_electric_blue', 'tr_bolivian_ram', 'wn_us_pygmy_sunfish', 'wn_us_okefenokee_pygmy'].includes(id) };
    if ((sh === 'tetra' || sh === 'danio' || sh === 'barb' || sh === 'goldfish') && sp.cat !== 'native' || id === 'kr_crucian') return { mode: 'scatter', period: 14, brood: [20, 60], surv: 0.012, cap: 40, eatsOwn: true, plantEggs: true };
    return { mode: 'none', why: sp.cat === 'turtle' ? L('알을 낳을 육지 둥지와 부화 온도 관리가 따로 필요해요', 'needs a land nesting box and egg incubation', '産卵用の陸地と卵の温度管理が別に必要です')
      : sp.cat === 'native' ? L('계절 변화·여울 등 자연 조건이 있어야 해서 어항 번식은 드물어요', 'needs seasonal changes and riffles, so it rarely breeds in a tank', '季節変化や瀬などの自然条件が必要で、水槽での繁殖はまれです')
      : L('어항에서 번식시키기 어려운 종이에요', 'rarely breeds in a home tank', '水槽での繁殖は難しい種です'), quiet: sp.cat !== 'turtle' };
  }
  const BREED_MODE_NAME = {
    mussel: ['조개 속에 산란', 'lays eggs inside a mussel', '貝の中に産卵'], live: ['새끼를 낳음(난태생)', 'livebearer', '卵胎生'], scatter: ['알을 흩뿌림', 'egg scatterer', 'ばらまき産卵'], shrimp: ['포란 후 치새우', 'carries eggs, hatches as shrimplets', '抱卵→稚エビ'],
    larvae: ['포란 후 유생', 'carries eggs, larvae drift', '抱卵→浮遊幼生'], eggs_above: ['수면 위 벽에 알덩이', 'egg clutch above the waterline', '水面上に卵塊'], berried: ['배에 알을 품음', 'carries eggs under the tail', '腹に抱卵'],
    bubble: ['거품집 산란', 'bubble-nest builder', '泡巣産卵'], cave: ['동굴 산란·수컷이 지킴', 'cave spawner, male guards', '洞窟産卵・オスが守る'], mouth: ['입에 품어 기름', 'mouthbrooder', 'マウスブルーダー'], guard: ['알·치어를 부부가 지킴', 'pair guards eggs and fry', 'ペアで卵と稚魚を守る']
  };
  function effectiveBreedCap(rule, netL) {
    return Math.max(6, Math.round(rule.cap * Math.min(1.5, Math.max(0.45, (netL || state.computed?.netL || 55) / 55))));
  }
  // what stops a species from breeding right now (empty = it can)
  function breedBlockers(sp, rule, env) {
    const out = [];
    const n = state.stockCounts[sp.id] || 0;
    let mm = 0, mf = 0, totM = 0, totF = 0, minLeft = Infinity;
    const need = fishMatureDays(sp) * 0.6;
    for (let i = 0; i < n; i++) {
      const k = `${sp.id}_${i}`;
      const a = state.fishAge?.[k];
      const isM = state.fishSex?.[k] === 'm';
      if (isM) totM++; else totF++;
      const adult = a == null || a >= need;
      if (!adult) { minLeft = Math.min(minLeft, Math.max(1, Math.ceil(need - a))); continue; }
      if (isM) mm++; else mf++;
    }
    if (!mm || !mf) {
      const waitNote = (totM > 0 && totF > 0 && Number.isFinite(minLeft))
        ? L(` · 약 ${minLeft}일 후 성숙`, ` · ~${minLeft}d to mature`, `・約${minLeft}日で成熟`)
        : '';
      out.push(L(`다 자란 암수가 필요해요(성어 ♂${mm} ♀${mf}${waitNote})`, `needs an adult male and female (adults ♂${mm} ♀${mf}${waitNote})`, `成熟したオスとメスが必要です（成体 ♂${mm} ♀${mf}${waitNote}）`));
    }
    if (env.temp < sp.temp[0] || env.temp > sp.temp[1]) {
      const f = (c) => (SJ.fmtTemp ? SJ.fmtTemp(c) : `${c}°C`);
      const rng = state.lang === 'en' ? `${sp.temp[0]}–${sp.temp[1]}°C (${Math.round(sp.temp[0] * 9 / 5 + 32)}–${Math.round(sp.temp[1] * 9 / 5 + 32)}°F)` : `${sp.temp[0]}–${sp.temp[1]}°C`;
      out.push(L(`수온 ${env.temp}°C가 맞지 않아요(${sp.temp[0]}–${sp.temp[1]}°C)`, `water at ${f(env.temp)} is outside ${rng}`, `水温${env.temp}°Cが合いません（${sp.temp[0]}–${sp.temp[1]}°C）`));
    }
    if (state.ammonia >= 0.25 || state.nitrite >= 0.25 || state.nitrate >= 50) out.push(L('수질이 나빠요', 'water quality is poor', '水質が悪いです'));
    if (rule.soft && !getSubstrate().softSoil) out.push(L('약산성 소일이 필요해요', 'needs soft acidic soil', '弱酸性ソイルが必要です'));
    const hasWave = !!(state.wavePumpId && state.wavePumpId !== 'none');
    const onlySpongeB = state.selectedFilterIds.length > 0 && state.selectedFilterIds.every(fid => (SJ.FILTERS || []).find(f => f.id === fid)?.type === 'sponge') && !hasWave;
    const gentleNanoSpongeB = onlySpongeB && (state.computed?.netL || 0) < 12 && (state.computed?.totalFlowLph || 0) <= 200;
    if (rule.calm && !gentleNanoSpongeB && (env.turnover > (onlySpongeB ? 20 : 7) || hasWave)) {
      out.push(rule.mode === 'bubble'
        ? L('물살이 세서 거품집이 흩어져요', 'the current breaks up the bubble nest', '水流が強く泡巣が壊れます')
        : L('물살이 세서 차분하게 산란·포란하기 어려워요', 'the current is too strong to spawn calmly', '水流が強く落ち着いて産卵・抱卵できません'));
    }
    if (rule.cave && !(state.hardscapeItems || []).some(it => CAVE_IDS.has(it.id))) out.push(L('알을 낳을 동굴(유목·돌 동굴)이 필요해요', 'needs a cave (wood or stone) to spawn in', '産卵用の洞窟（流木・石）が必要です'));
    if (n >= effectiveBreedCap(rule, env.netL)) out.push(L('이미 충분히 늘었어요', 'already at the most this tank holds', '十分に増えています'));
    if ((env.stockingPct || 0) >= 130 || (env.stockingPctAdult || state.computed?.stockingPctAdult || 0) >= 115) out.push(L('수조가 과밀해요', 'the tank is overstocked', '過密です'));
    else if ((env.stockingPctAdult || state.computed?.stockingPctAdult || 0) >= 98) out.push(L('다 자라면 수조가 꽉 차요 — 분양하면 다시 번식해요', 'the tank is full once everyone is grown — rehome some and they breed again', '成長すると水槽がいっぱいです — 里子に出すとまた繁殖します'));
    if (Object.keys(state.fishSick || {}).some(k => k.startsWith(sp.id + '_') && /^\d+$/.test(k.slice(sp.id.length + 1)))) out.push(L('병든 개체가 있어요', 'some are sick', '病気の個体がいます'));
    return out;
  }
  // hiding places for eggs & young: fine-leaved and floating plants, moss, carpets
  function fryCover() {
    let c = 0;
    state.plantItems.forEach(it => {
      const d = PLANTS.find(p => p.id === it.id); if (!d) return;
      const g = Math.min(2, it.gr || 1);
      if (d.zone === 'fl') c += 0.5 * g;
      else if (/moss|모스|riccia|리시아/i.test(d.id + loc(d.name))) c += 0.7 * g;
      else if (d.zone === 'fg') c += 0.25 * g;
      else c += 0.12 * g;
    });
    return c / Math.max(1, (state.computed.netL || 60) / 40);
  }
  const CARRY_MODES = new Set(['live', 'shrimp', 'berried', 'larvae']);
  const gestDays = (rule) => Math.round(rule.period * 0.8);
  function breedDay() {
    if (state.breeding === false) return;   // (the growth preview only draws ahead: real days go on under it)
    if (!state.fishPreg || typeof state.fishPreg !== 'object') state.fishPreg = {};
    // carried broods move on even on a bad day; if the water turns bad, shrimp drop their eggs
    Object.keys(state.fishPreg).forEach(k => {
      const sid = k.slice(0, k.lastIndexOf('_')); const sp = SPECIES.find(x => x.id === sid);
      if (!sp || Number(k.slice(sid.length + 1)) >= (state.stockCounts[sid] || 0)) { delete state.fishPreg[k]; return; }
      const rule = breedRule(sp);
      state.fishPreg[k] += 1;
      if ((rule.mode === 'shrimp' || rule.mode === 'larvae') && (state.ammonia >= 0.5 || state.nitrite >= 0.5) && Math.random() < 0.3) { delete state.fishPreg[k]; return; }   // an ammonia / nitrite spike makes berried shrimp drop their eggs
      if (state.fishPreg[k] < gestDays(rule)) return;
      delete state.fishPreg[k];
      state._dueBirths = state._dueBirths || {}; state._dueBirths[sid] = (state._dueBirths[sid] || 0) + 1;
    });
    const env = { temp: state.computed.temp, turnover: state.computed.turnover, stockingPct: state.computed.stockingPct, stockingPctAdult: state.computed.stockingPctAdult, netL: state.computed.netL };
    const cover = fryCover();
    let grownPct = state.computed.stockingPctAdult || 0;   // kept up to date through the day, so two species giving birth together still share one limit
    const tw = getTankDims().w;
    Object.entries(state.stockCounts).forEach(([sid, cnt]) => {
      if (!(cnt >= 1)) return;   // a lone pregnant livebearer still gives birth
      const sp = SPECIES.find(s => s.id === sid); if (!sp) return;
      const rule = breedRule(sp);
      const need = fishMatureDays(sp) * 0.6;
      if (rule.mode === 'none') return;
      if (breedBlockers(sp, rule, env).length && !state._dueBirths?.[sid]) return;
      const blocked = breedBlockers(sp, rule, env).length > 0;
      let females = 0;
      for (let i = 0; i < cnt; i++) { const k = `${sid}_${i}`; const a = state.fishAge?.[k]; if (state.fishSex?.[k] === 'f' && (a == null || a >= need)) females++; }
      // anything in the tank big enough to eat the young (adults of the same species too, for most)
      let preds = 0;
      Object.entries(state.stockCounts).forEach(([oid, oc]) => {
        if (!(oc > 0)) return; const o = SPECIES.find(s => s.id === oid);
        if (!o || (isInvert(o) && o.shape !== 'crayfish') || o.diet === 'herbivore' || ['tr_pygmy_cory', 'tr_cory_hastatus', 'tr_cory_habrosus'].includes(oid)) return;
        if (oid === sid && !rule.eatsOwn) return;
        if (o.sizeCm >= sp.sizeCm * 0.6 || o.sizeCm >= 3) preds += oc * Math.min(3, o.sizeCm / 5);
      });
      const predF = 1 / (1 + preds * 0.09 / Math.max(1, (state.computed.netL || 60) / 60));
      const coverF = 1 + Math.min(2.5, cover * (rule.plantEggs || rule.mode === 'live' || rule.mode === 'shrimp' ? 1.2 : 0.5));
      // the fuller the tank (counted full-grown), the fewer young make it: less food and room, more mouths
      const roomF = Math.max(0.08, Math.min(1, (105 - grownPct) / 45));
      let born = 0;
      const brood = () => {
        const eggs = rule.brood[0] + Math.floor(Math.random() * (rule.brood[1] - rule.brood[0] + 1));
        const surv = Math.min(0.9, rule.surv * coverF * predF) * roomF;
        let k = 0; for (let e = 0; e < eggs; e++) if (Math.random() < surv) k++;
        return k;
      };
      if (blocked) { /* only the broods already carried are born today */ }
      else if (CARRY_MODES.has(rule.mode)) {
        // livebearers and egg-carriers: a female conceives, carries for a while (belly / eggs show), then gives birth
        const gest = gestDays(rule);
        for (let i = 0; i < cnt; i++) {
          const k = `${sid}_${i}`; const a = state.fishAge?.[k];
          if (state.fishSex?.[k] !== 'f' || !(a == null || a >= need) || k in state.fishPreg) continue;
          if (Math.random() < 1 / Math.max(2, rule.period - gest)) state.fishPreg[k] = 0;
        }
      } else for (let f = 0; f < females; f++) if (Math.random() < 1 / rule.period) born += brood();
      const due = state._dueBirths?.[sid] || 0;
      if (due) {
        delete state._dueBirths[sid];
        if ((state.computed?.stockingPctAdult || 0) < 135) {
          for (let d = 0; d < due; d++) born += brood();
        }
      }
      born = Math.min(born, Math.max(0, effectiveBreedCap(rule, state.computed?.netL) - cnt));
      // and together they never fill it past what it can carry full-grown: from there on it is time to rehome
      const each = Math.max(0.05, SJ.stockLoad(sp)) / Math.max(1, state.computed.effectiveCapacity || 30) * 100;
      born = Math.min(born, Math.max(0, Math.floor((99 - grownPct) / each)));
      grownPct += born * each;
      if (!born) return;
      for (let b = 0; b < born; b++) addIndividual(sid, Math.random() < 0.5 ? 'm' : 'f', -FRY_DAYS, state.simDay);
      addEvent('birth', { id: sid, n: born });
      (state._births = state._births || []).push({ sid, n: born });
    });
    state._dueBirths = {};
  }
  function flushBirths(asText) {
    const B = state._births || [];
    state._births = [];
    if (!B.length) return '';
    const m = {}; B.forEach(b => { m[b.sid] = (m[b.sid] || 0) + b.n; });
    evSnap();
    const txt = '🐣 ' + Object.entries(m).map(([sid, n]) => { const sp = SPECIES.find(s => s.id === sid); return L(`${loc(sp?.name).split(' (')[0]} 새끼 ${n}마리`, `${n} baby ${loc(sp?.name).split(' (')[0]}`, `${loc(sp?.name).split('（')[0]}の${jaYoung(sid)} ${n}匹`); }).join(', ') + L('가 태어났어요', ' born', 'が生まれました');
    state.logs.unshift(`[Day ${tankClock().day}] ${txt}`); if (state.logs.length > 40) state.logs.length = 40;
    syncEntitiesWithStock(); calculateEcosystem(); SJ.renderSelectionBar(); SJ.renderHomeStock(true);
    if (!asText) showToast(txt, 'ok');
    return txt;
  }

  // ---- sickness: stress from water, crowding, temperature and new arrivals → white spot, fin rot, fungus.
  // a simple game model for learning care habits, not a veterinary diagnosis
  const canSicken = (sp) => !!sp && !isInvert(sp) && sp.cat !== 'turtle' && sp.shape !== 'axolotl';
  const SICK_NAME = { ich: ['백점병', 'white spot (ich)', '白点病'], fin: ['지느러미 썩음병', 'fin rot', '尾ぐされ病'], fungus: ['솜털병(수생균)', 'fungus', '水カビ病'], toxic: ['수질 중독(NH₃·NO₂)', 'ammonia/nitrite toxicity', '水質中毒（NH₃・NO₂）'] };
  const sickName = (t) => loc({ ko: SICK_NAME[t][0], en: SICK_NAME[t][1], ja: SICK_NAME[t][2] });
  const SICK_GROW = { ich: 0.07, fin: 0.05, fungus: 0.06 }, SICK_HEAL = { ich: 0.02, fin: 0.09, fungus: 0.05 };
  function tankStress(env = null) {
    const c = env || state.computed || {};
    const out = []; let s = 0;
    const add = (v, why) => { if (v > 0.01) { s += v; out.push(why); } };
    add(Math.min(0.6, (state.ammonia - 0.2) * 1.0), L('암모니아', 'ammonia', 'アンモニア'));
    add(Math.min(0.6, (state.nitrite - 0.2) * 1.0), L('아질산', 'nitrite', '亜硝酸'));
    add(Math.max(0, (state.nitrate - 40) / 100), L('질산염', 'nitrate', '硝酸塩'));
    add(c.dissolvedO2 != null && c.dissolvedO2 < 4 ? (4 - c.dissolvedO2) * 0.2 : 0, L('산소 부족', 'low oxygen', '酸素不足'));
    add(Math.max(0, ((c.stockingPct || 0) - 110) / 150), L('과밀', 'overcrowding', '過密'));
    add(Math.max(0, ((state.detritus || 0) - 60) / 120), L('바닥 찌꺼기', 'dirty substrate', '底床の汚れ'));
    add(Math.max(0, ((state.filterClog || 0) - 0.6) * 0.5), L('여과기 막힘', 'clogged filter', 'ろ過器の詰まり'));
    return { s: Math.min(1.5, s), why: out };
  }
  function fishStress(sp, key, base) {
    let s = base.s; const why = base.why.slice();
    const T = state.computed?.temp;
    if (T != null && (T < sp.temp[0] || T > sp.temp[1])) { s += Math.min(0.5, 0.12 * Math.max(sp.temp[0] - T, T - sp.temp[1])); why.push(L('수온', 'temperature', '水温')); }
    const a = state.fishAge?.[key];
    if (a != null && a >= 0 && a < 7 && !(key in (state.fishBorn || {})) && state.simDay - a > 3) { s += 0.25; why.push(L('새로 들임(격리 안 함)', 'new arrival (not quarantined)', '新入り（隔離なし）')); }
    return { s, why };
  }
  function sickCount() { return Object.keys(state.fishSick || {}).length; }
  function diseaseDay() {
    if (!state.fishSick || typeof state.fishSick !== 'object') state.fishSick = {};
    const base = tankStress();
    Object.keys(state.fishSick).forEach(k => { const sp = SPECIES.find(x => k.startsWith(x.id + '_') && /^\d+$/.test(k.slice(x.id.length + 1))); if (!sp || !canSicken(sp) || Number(k.slice(sp.id.length + 1)) >= (state.stockCounts[sp.id] || 0)) delete state.fishSick[k]; });
    const treated = (state.treatUntil || 0) >= state.simDay;
    let fishN = 0; const ichN = Object.values(state.fishSick).filter(x => x.t === 'ich').length;
    Object.entries(state.stockCounts).forEach(([sid, cnt]) => { const sp = SPECIES.find(x => x.id === sid); if (sp && canSicken(sp)) fishN += cnt; });
    const dead = [];
    Object.entries(state.stockCounts).forEach(([sid, cnt]) => {
      const sp = SPECIES.find(x => x.id === sid); if (!sp) return;
      if (!canSicken(sp)) {
        // Real mode: acute lethal ammonia/nitrite toxicity also kills shrimp, axolotls & aquatic inverts
        if (state.realMode && sp.cat !== 'turtle' && (state.ammonia >= 1.5 || state.nitrite >= 1.5)) {
          const pTox = Math.min(0.45, ((state.ammonia + state.nitrite) - 1.5) * 0.08);
          for (let i = 0; i < cnt; i++) {
            if (Math.random() < pTox) dead.push([`${sid}_${i}`, 'toxic']);
          }
        }
        return;
      }
      for (let i = 0; i < cnt; i++) {
        const key = `${sid}_${i}`;
        // Real mode: acute lethal ammonia/nitrite toxicity also kills fish (medications cannot neutralize NH3/NO2)
        if (state.realMode && (state.ammonia >= 2.0 || state.nitrite >= 2.0)) {
          const pToxF = Math.min(0.40, ((state.ammonia + state.nitrite) - 2.0) * 0.06);
          if (Math.random() < pToxF) { dead.push([key, 'toxic']); continue; }
        }
        const st = fishStress(sp, key, base);
        const cur = state.fishSick[key];
        if (cur) {
          const good = st.s < 0.2 ? 0.04 : 0;
          cur.sev = cur.sev + SICK_GROW[cur.t] + st.s * 0.12 - SICK_HEAL[cur.t] - good - (treated ? 0.25 : 0);
          if (cur.sev <= 0) { delete state.fishSick[key]; (state._cured = state._cured || []).push(sid); addEvent('cured', { id: sid }); continue; }
          if (cur.sev >= 1 && state.realMode) { dead.push([key, cur.t]); continue; }
          cur.sev = Math.min(state.realMode ? 1 : 0.85, cur.sev);
          if (cur.t === 'fin' && cur.sev > 0.5 && st.s > 0.3 && Math.random() < 0.05) cur.t = 'fungus';   // torn fins catch fungus in dirty water
          continue;
        }
        if (treated) continue;
        const newbie = st.why.some(w => /새로|new arrival|新入り/.test(w));
        const pIch = (newbie ? 0.02 : 0) * (1 + st.s) + (ichN && fishN ? 0.06 * ichN / fishN : 0) * (0.5 + st.s);
        const pFin = st.s > 0.25 ? 0.012 * st.s : 0;
        const pFun = st.s > 0.4 ? 0.006 * st.s : 0;
        const r = Math.random();
        const t = r < pIch ? 'ich' : (r < pIch + pFin ? 'fin' : (r < pIch + pFin + pFun ? 'fungus' : null));
        if (t) { state.fishSick[key] = { t, sev: 0.15, d: state.simDay }; (state._sickNew = state._sickNew || []).push(sid); addEvent('sick', { id: sid, t }); }
      }
    });
    // deaths (real mode only): remove all dead individuals per species in one pass so indices never shift onto healthy fish
    if (dead.length) {
      const bySid = new Map();
      dead.forEach(([key, t]) => {
        const sid = key.slice(0, key.lastIndexOf('_'));
        if (!bySid.has(sid)) bySid.set(sid, new Set());
        bySid.get(sid).add(key);
        const sp = SPECIES.find(x => x.id === sid);
        state.detritus = Math.min(100, (state.detritus || 0) + 2 + (sp?.bioLoad || 1));
        state.ammonia = Math.min(8, state.ammonia + 0.05 * (sp?.bioLoad || 1) / Math.max(1, (state.computed.netL || 60) / 60));
        (state._deaths = state._deaths || []).push({ sid, t });
        addEvent('death', { id: sid, t });
      });
      bySid.forEach((deadKeys, sid) => {
        compactSpecies(sid, (i, k) => !deadKeys.has(k));
        if ((state.stockCounts[sid] || 0) <= 0 && state.selectedFishId === sid) { state.selectedFishId = null; state.selectedFishKey = null; }
      });
      syncEntitiesWithStock();
      evSnap();
    }
  }
  function flushHealth(asText) {
    const parts = [];
    const D = state._deaths || [], N = state._sickNew || [], C = state._cured || [];
    state._deaths = []; state._sickNew = []; state._cured = [];
    const nm = (sid) => loc(SPECIES.find(x => x.id === sid)?.name).split(' (')[0].split('（')[0];
    const group = (arr, f) => { const m = {}; arr.forEach(x => { const k = f(x); m[k] = (m[k] || 0) + 1; }); return Object.entries(m); };
    const dTox = D.filter(d => d.t === 'toxic'), dDis = D.filter(d => d.t !== 'toxic');
    if (dDis.length) parts.push('🪦 ' + group(dDis, d => d.sid).map(([sid, n]) => L(`${nm(sid)} ${n}마리가 죽었어요`, `${n} ${nm(sid)} died`, `${nm(sid)} ${n}匹が死にました`)).join(', ') + L(' — 병을 오래 방치했어요', ' — the sickness went untreated too long', ' — 病気を長く放置しました'));
    if (dTox.length) parts.push('☠️ ' + group(dTox, d => d.sid).map(([sid, n]) => L(`${nm(sid)} ${n}마리가 죽었어요`, `${n} ${nm(sid)} died`, `${nm(sid)} ${n}匹が死にました`)).join(', ') + L(' — 급성 암모니아·아질산 중독', ' — acute ammonia/nitrite toxicity', ' — 急性アンモニア・亜硝酸中毒'));
    if (N.length) parts.push('🤒 ' + group(N, x => x).map(([sid, n]) => L(`${nm(sid)} ${n}마리가 병에 걸렸어요`, `${n} ${nm(sid)} fell sick`, `${nm(sid)} ${n}匹が病気になりました`)).join(', '));
    if (C.length) parts.push('💚 ' + L(`${C.length}마리가 나았어요`, `${C.length} recovered`, `${C.length}匹が回復しました`));
    if (!parts.length) return '';
    const txt = parts.join('\n');
    parts.forEach(t => { state.logs.unshift(`[Day ${tankClock().day}] ${t}`); }); if (state.logs.length > 40) state.logs.length = 40;
    if (D.length) { syncEntitiesWithStock(); SJ.renderSelectionBar(); SJ.renderHomeStock(true); }
    calculateEcosystem(); SJ.updateAllDisplays();
    if (!asText) showToast(txt, D.length ? 'warn' : (N.length ? 'warn' : 'ok'));
    return txt;
  }
  // a small mark per sickness, drawn over the fish in its own (facing-right) frame
  function drawSickMarks(ctx, key, len, sick) {
    let x = 0; for (let i = 0; i < key.length; i++) x = (x * 31 + key.charCodeAt(i)) >>> 0;
    const r = () => ((x = (x * 1103515245 + 12345) >>> 0) / 4294967296);
    const k = Math.max(0.25, sick.sev);
    ctx.save();
    if (sick.t === 'ich') {             // white grains of salt over body and fins
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      const n = Math.round(4 + k * 14);
      for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = Math.sqrt(r()); ctx.beginPath(); ctx.arc(Math.cos(a) * d * len * 0.42 - len * 0.05, Math.sin(a) * d * len * 0.15, Math.max(0.9, len * 0.028), 0, Math.PI * 2); ctx.fill(); }
    } else if (sick.t === 'fin') {      // frayed, reddened tail edge
      ctx.strokeStyle = `rgba(220, 38, 38, ${0.45 + k * 0.4})`; ctx.lineWidth = Math.max(0.8, len * 0.03);
      ctx.beginPath();
      for (let i = 0; i <= 6; i++) { const yy = (-0.22 + i * 0.073) * len; const xx = -len * (0.5 + (i % 2 ? 0.02 : 0.08 * k)); if (i) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); }
      ctx.stroke();
    } else {                            // cotton tufts
      ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
      const n = Math.round(2 + k * 3);
      for (let i = 0; i < n; i++) { const cx = (r() - 0.6) * len * 0.6, cy = -len * (0.08 + r() * 0.08); for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.arc(cx + (r() - 0.5) * len * 0.08, cy + (r() - 0.5) * len * 0.06, Math.max(0.8, len * (0.03 + k * 0.03)), 0, Math.PI * 2); ctx.fill(); } }
    }
    ctx.restore();
  }

  // ---- what tells male from female, species by species (adult features fade in as the fish matures)
  function mixHex(a, b, k) {
    const pa = /^#?([0-9a-f]{6})$/i.exec(a || ''), pb = /^#?([0-9a-f]{6})$/i.exec(b || ''); if (!pa || !pb) return a;
    const x = parseInt(pa[1], 16), y = parseInt(pb[1], 16);
    const c = (sh) => Math.round(((x >> sh) & 255) * (1 - k) + ((y >> sh) & 255) * k).toString(16).padStart(2, '0');
    return '#' + c(16) + c(8) + c(0);
  }
  const EGG_KILLI_IDS = new Set(['kr_medaka', 'wn_jp_medaka_youkihi', 'wn_us_flagfish']);
  function sexTraits(sp, sex, adult, preg) {
    const f = sex === 'f', id = sp.id, sh = sp.shape;
    const isMedaka = id === 'kr_medaka' || id === 'wn_jp_medaka_youkihi';
    const isEggKilli = EGG_KILLI_IDS.has(id);
    const T = { prof: null, color: null, fin: null, marks: null, scale: 1, male: !f && adult };
    const base = sp.prof ? Object.assign({}, SJ.FISH_PROFILES[sh], sp.prof) : SJ.FISH_PROFILES[sh];
    const P = (o) => { T.prof = Object.assign({}, base, o); };
    const gravid = f && preg != null ? preg : null;
    if (!adult) {                                   // young of the showy species are all plain like females
      if (sh === 'guppy' && !isEggKilli) { P({ depth: 0.3, tail: 'round', tailLen: 0.26, dorsal: 0.35 }); T.color = mixGrey(sp.color, 0.65); T.fin = mixGrey(sp.finColor, 0.55); T.plain = true; }
      else if (sh === 'betta') { P({ tail: 'round', tailLen: 0.3, dorsal: 0.45, anal: 0.5, dorsalLong: false }); T.color = mixGrey(sp.color, 0.35); }
      return T;
    }
    if (sh === 'guppy' && !isEggKilli) {
      if (f) { P({ depth: Math.max(0.32, base.depth), belly: 1.12 + (gravid || 0) * 0.15, tail: 'round', tailLen: 0.26, dorsal: 0.35, anal: 0.25 }); T.color = sp.femaleColor || mixGrey(sp.color, 0.7); T.fin = mixGrey(sp.finColor, 0.6); T.scale = 1.0; T.plain = !['tr_guppy_koi', 'tr_guppy_monkey_banana', 'tr_guppy_tuxedo', 'tr_guppy_tuxedo_blue'].includes(sp.id); /* these markings show on females too */ T.marks = { gravid }; }
      else { T.scale = 0.85; T.marks = { gono: true }; }
    } else if (isMedaka) {
      if (f) { P({ anal: 0.22, belly: 1.1 }); } else P({ anal: 0.45, dorsal: 0.6, analLong: true });
    } else if (id === 'wn_us_flagfish') {
      if (f) { T.color = mixGrey(sp.color, 0.25); P({ belly: 1.1 }); } else { T.scale = 1.05; }
    } else if ((sh === 'platy' || sh === 'swordtail') && !isEggKilli) {
      if (f) { P({ depth: base.depth + 0.05, belly: 1.15 + (gravid || 0) * 0.15, tail: 'round' }); T.scale = 1.1; T.marks = { gravid }; }
      else T.marks = { gono: true };
    } else if (sh === 'betta') {
      if (f) { P({ tail: 'round', tailLen: 0.3, dorsal: 0.45, anal: 0.55, dorsalLong: false, analLong: true }); T.color = mixGrey(sp.color, 0.3); T.fin = mixGrey(sp.finColor, 0.3); T.marks = { eggSpot: true }; }
    } else if (sh === 'gourami') {
      if (f) { T.color = mixGrey(sp.color, id === 'tr_dwarf_gourami' ? 0.7 : 0.45); T.fin = mixGrey(sp.finColor, 0.45); P({ dorsal: base.dorsal * 0.8 }); }
      else { T.marks = { throat: id === 'tr_pearl_gourami' ? '#ea580c' : (id === 'tr_honey_gourami' ? '#1c1917' : null) }; P({ dorsal: base.dorsal * 1.25 }); }
    } else if (id === 'tr_apisto_cacatuoides' || id === 'tr_apisto_agassizii') {
      if (f) { T.color = mixHex(sp.color, '#facc15', 0.55); T.fin = mixHex(sp.finColor, '#fde047', 0.5); T.scale = 0.8; if (base) P({ dorsal: base.dorsal * 0.8 }); }
      else { T.scale = 1.2; if (base) P({ dorsal: base.dorsal * 1.35, tailLen: base.tailLen * 1.25 }); }
    } else if (id === 'tr_ramirezi' || id === 'tr_ram_electric_blue' || id === 'tr_bolivian_ram') {
      if (f) { T.scale = 0.9; T.marks = { belly: '#f472b6' }; } else if (base) P({ dorsal: base.dorsal * 1.25 });
    } else if (id === 'tr_kribensis') {
      if (f) { T.scale = 0.85; T.marks = { belly: '#c026d3' }; } else { T.scale = 1.1; P({ dorsal: base.dorsal * 1.2, tailLen: base.tailLen * 1.15 }); }
    } else if (sh === 'cory') {
      if (f) { T.scale = 1.12; P({ depth: base.depth + 0.04, belly: 0.85 }); } else T.scale = 0.92;
    } else if (sh === 'bitterling') {
      if (f) { T.color = mixGrey(sp.color, 0.55); T.fin = mixGrey(sp.finColor, 0.55); T.marks = { ovi: 0.6 }; }
    } else if (sh === 'goldfish') {
      if (f) P({ belly: 1.2 }); else T.marks = { tubercles: true };
    } else if (sh === 'tetra' || sh === 'barb' || sh === 'danio') {
      if (f) { P({ depth: base.depth + 0.05, belly: 1.12 }); T.color = mixGrey(sp.color, 0.15); T.fin = mixGrey(sp.finColor, 0.3); }
      else { T.scale = 0.95; if (sp.cat === 'native') P({ anal: base.anal + 0.2 }); }   // stream minnows: males grow a long anal fin
    } else if (id === 'tr_ancistrus') {
      T.marks = { bristles: f ? 'few' : 'full' }; if (f) T.scale = 0.9;
    } else if (sh === 'shrimp') {
      if (f) { T.scale = 1.12; T.marks = { saddle: gravid == null && id !== 'sh_amano' && id !== 'sh_kr_palaemon', eggs: gravid }; }
      else { T.scale = 0.85; T.color = mixHex(sp.color, '#e2e8f0', id === 'sh_amano' || id === 'sh_kr_palaemon' ? 0 : 0.45); }
    } else if (sh === 'crayfish') {
      if (f) T.marks = { eggs: gravid }; else T.scale = 1.05;
    } else if (sp.cat === 'turtle') {
      if (f) T.scale = id === 'tt_map_turtle' || id === 'tt_terrapin' ? 1.25 : 1.05;
      else T.marks = { longTail: true, claws: id === 'tt_map_turtle' || id === 'tt_pink_belly' };
    }
    return T;
  }
  // do adult males and females look different in this sim? (for the side-by-side pictures in Details)
  function sexDiffers(sp) {
    const a = sexTraits(sp, 'm', true, null), b = sexTraits(sp, 'f', true, null);
    return JSON.stringify([a.prof, a.color, a.fin, a.marks, a.scale, a.plain]) !== JSON.stringify([b.prof, b.color, b.fin, b.marks, b.scale, b.plain]);
  }
  function sexHintText(sp) {
    const id = sp.id, sh = sp.shape;
    if (id === 'kr_medaka' || id === 'wn_jp_medaka_youkihi') return L('난생 송사리류예요. 수컷은 등지느러미에 홈이 있고 뒷지느러미가 크고 길며, 암컷은 뒷지느러미가 작고 배가 둥글며 알을 배에 달고 다녀요.', 'Egg-laying ricefish: males have a notched dorsal fin and larger anal fin; females have a smaller anal fin and rounder belly.', '卵生メダカ類です。オスは背ビレに切れ込みがあり尻ビレが大きく長く、メスは尻ビレが小さくお腹が丸いです。');
    if (id === 'wn_us_flagfish') return L('난생 송사리류예요. 수컷은 몸 옆의 붉은·청록 줄무늬 발색이 선명하고 지느러미가 화려하며, 암컷은 수수하고 등지느러미 뒤쪽에 검은 점이 뚜렷해요.', 'Egg-laying killifish: males show vivid red and iridescent blue-green stripes; females are paler with a distinct dark spot on the rear dorsal fin.', '卵生メダカ類です。オスは赤と青緑の縞模様が鮮やかで、メスは淡色で背ビレ後方に黒い斑点が目立ちます。');
    if (id === 'wn_us_least_killifish') return L('세계에서 가장 작은 난태생 어종 중 하나예요. 수컷(약 2cm)은 훨씬 작고 뒷지느러미가 생식지느러미로 변하며, 암컷(약 3cm)은 배가 둥글고 임신 반점이 보여요.', 'One of the smallest livebearers: males (~2 cm) are much smaller with a gonopodium; females (~3 cm) are larger and rounder.', '世界最小クラスの卵胎生魚。オス（約2cm）は小さくゴノポディウムを持ち、メス（約3cm）は大きく丸みがあります。');
    if (sh === 'guppy') return L('수컷은 작고 꼬리가 크고 화려하며, 뒷지느러미가 가늘고 뾰족한 생식지느러미예요. 암컷은 더 크고 수수한 회색빛에 꼬리가 짧고, 임신하면 배 뒤쪽에 검은 임신 반점이 커져요.', 'Males are small with big, showy tails and a slim pointed gonopodium. Females are bigger and plain grey with short tails; a dark gravid spot grows behind the belly when pregnant.', 'オスは小さく尾が大きく派手で、尻ビレが細く尖ったゴノポディウム。メスは大きく地味な灰色で尾が短く、妊娠すると腹の後ろの黒い妊娠斑が大きくなります。');
    if (sh === 'platy' || sh === 'swordtail') return L(`수컷은 뒷지느러미가 가늘고 뾰족한 생식지느러미${sh === 'swordtail' ? '이고 꼬리 아래에 칼(소드)이 있어요' : '예요'}. 암컷은 더 크고 배가 둥글며 부채 모양 뒷지느러미, 임신하면 검은 반점이 보여요.`, `Males have a slim pointed gonopodium${sh === 'swordtail' ? ' and a sword on the tail' : ''}. Females are bigger and rounder with a fan-shaped anal fin and a gravid spot when pregnant.`, `オスは細く尖ったゴノポディウム${sh === 'swordtail' ? 'で尾の下に剣があります' : 'です'}。メスは大きく丸く扇形の尻ビレで、妊娠すると黒い斑点が見えます。`);
    if (id === 'tr_betta_plakat') return L('짧고 단단한 지느러미를 가진 플라캇 베타예요. 수컷은 색이 진하고 지느러미 끝이 각지며, 암컷은 배 아래에 흰 산란관 점이 보여요.', 'Short-finned plakat betta: males show deeper colours and fuller finnage; females have a white egg spot under the belly.', '短いヒレが特徴のプラカットベタです。オスは発色が濃く、メスはお腹に白い産卵管の点があります。');
    if (id === 'tr_betta_albimarginata') return L('야생 마우스브리더 베타예요. 수컷은 붉은빛 몸과 지느러미 흰 테두리가 선명하며 입에 알을 품고, 암컷은 갈색빛으로 수수해요.', 'Wild mouthbrooding betta: males show vivid red-brown bodies with crisp white fin margins and brood eggs in their mouth; females are paler.', '野生のマウスブルーダーベタです。オスは赤みとヒレの白い縁取りが鮮やかで口内保育し、メスは淡い褐色です。');
    if (sh === 'betta') return L('수컷은 지느러미가 길게 늘어지고 색이 진해요. 암컷은 지느러미가 짧고, 배 아래에 흰 산란관 점이 보여요.', 'Males have long flowing fins and deeper colour; females have short fins and a white egg spot under the belly.', 'オスはヒレが長く色が濃く、メスはヒレが短くお腹に白い産卵管の点があります。');
    if (id === 'tr_chocolate_gourami') return L('암컷이 입에 알을 품는 마우스브리더예요. 수컷은 등·뒷지느러미 끝이 뾰족하고 색이 더 진하며, 암컷은 턱이 둥글고 갈색빛이에요.', 'Female mouthbrooder: males have more pointed dorsal/anal fins and deeper colour; females are warm brown with a fuller jaw.', 'メスが口内保育するマウスブルーダーです。オスは背・尻ビレが尖り色が濃く、メスは褐色が強く顎に丸みがあります。');
    if (id === 'kr_paradise_fish') return L('수컷은 꼬리·등·뒷지느러미가 길게 뻗고 붉은·푸른 줄무늬가 화려해요. 암컷은 지느러미가 짧고 옅은 갈회색이에요.', 'Males have long flowing fins with vivid red and blue bars; females have shorter fins and muted brownish-grey colour.', 'オスはヒレが長く赤青の縞が鮮やか、メスはヒレが短く淡い灰褐色です。');
    if (sh === 'gourami') return L(`수컷은 색이 진하고 등지느러미가 길어요${id === 'tr_pearl_gourami' ? '(번식기엔 목이 붉어짐)' : id === 'tr_honey_gourami' ? '(목·배가 검게 짙어짐)' : ''}. 암컷은 은회색으로 수수해요.`, `Males are more colourful with a longer dorsal fin${id === 'tr_pearl_gourami' ? ' (red throat when breeding)' : id === 'tr_honey_gourami' ? ' (dark throat and belly)' : ''}; females are a plain silvery grey.`, `オスは色が濃く背ビレが長い${id === 'tr_pearl_gourami' ? '（繁殖期は喉が赤い）' : id === 'tr_honey_gourami' ? '（喉と腹が黒い）' : ''}。メスは地味な銀灰色です。`);
    if (id === 'tr_apisto_cacatuoides' || id === 'tr_apisto_agassizii') return L('수컷은 훨씬 크고 지느러미가 길고 화려해요. 암컷은 작고 노란빛이에요.', 'Males are much bigger with long, colourful fins; females are small and yellowish.', 'オスはずっと大きくヒレが長く派手、メスは小さく黄色っぽいです。');
    if (id === 'tr_ramirezi' || id === 'tr_ram_electric_blue' || id === 'tr_bolivian_ram' || id === 'tr_kribensis') return L(`수컷이 더 크고 지느러미가 뾰족해요. 암컷은 배가 ${id === 'tr_kribensis' ? '보라색' : '분홍색'}으로 물들어요.`, `Males are bigger with pointed fins; females have a ${id === 'tr_kribensis' ? 'purple' : 'pink'} belly.`, `オスが大きくヒレが尖り、メスはお腹が${id === 'tr_kribensis' ? '紫' : 'ピンク'}色です。`);
    if (sh === 'cory') return L('암컷이 더 크고 통통해요(위에서 보면 몸이 넓어요). 수컷은 작고 날씬해요.', 'Females are bigger and plumper (wider seen from above); males are small and slim.', 'メスが大きくふっくら（上から見ると幅広）、オスは小さく細身です。');
    if (sh === 'bitterling') return L('번식기 수컷은 분홍·붉은 혼인색을 띠고, 암컷은 배 아래로 긴 산란관이 나와요.', 'Breeding males show pink-red nuptial colours; females grow a long egg-laying tube under the belly.', '繁殖期のオスはピンク・赤の婚姻色、メスはお腹の下に長い産卵管が出ます。');
    if (sh === 'goldfish') return L('번식기 수컷은 아가미 뚜껑에 흰 추성(오톨도톨한 점)이 생기고, 암컷은 배가 둥글게 불러요.', 'Breeding males get white tubercles on the gill covers; females turn round in the belly.', '繁殖期のオスはエラぶたに白い追星、メスはお腹が丸く膨らみます。');
    if (sh === 'tetra' || sh === 'barb' || sh === 'danio') return sp.cat === 'native' ? L('번식기 수컷은 뒷지느러미가 길어지고 혼인색을 띠어요. 암컷은 배가 둥글어요.', 'Breeding males grow a long anal fin and nuptial colours; females are rounder.', '繁殖期のオスは尻ビレが長くなり婚姻色、メスはお腹が丸いです。') : L('암컷은 배가 더 둥글고, 수컷은 날씬하고 색이 선명해요.', 'Females are rounder in the belly; males are slimmer and brighter.', 'メスはお腹が丸く、オスは細身で色が鮮やかです。');
    if (id === 'tr_ancistrus') return L('수컷은 코에 수염(촉수)이 풍성하고, 암컷은 코 가장자리에 짧게만 나요.', 'Males have a full beard of bristles on the snout; females only a short fringe at the edge.', 'オスは鼻に豊かなヒゲ、メスは縁に短く生えるだけです。');
    if (sh === 'shrimp') return L('암컷은 더 크고 색이 진하며 등에 노란 알집(새들)이 비치고, 포란하면 배 아래에 알을 품어요. 수컷은 작고 색이 옅어요.', 'Females are bigger and more coloured with a yellow saddle on the back, and carry eggs under the tail when berried; males are small and pale.', 'メスは大きく色が濃く背に黄色い卵巣が透け、抱卵するとお腹に卵を抱えます。オスは小さく色が淡いです。');
    if (sh === 'crayfish') return L('수컷은 집게가 더 크고, 암컷은 포란하면 꼬리 아래에 알을 품어요.', 'Males have bigger claws; berried females carry eggs under the tail.', 'オスはハサミが大きく、メスは抱卵すると尾の下に卵を抱えます。');
    if (sp.cat === 'turtle') return L(`수컷은 꼬리가 길고 굵어요${id === 'tt_map_turtle' || id === 'tt_pink_belly' ? '(앞발톱도 길어요)' : ''}. 암컷이 더 크게 자라요.`, `Males have a long, thick tail${id === 'tt_map_turtle' || id === 'tt_pink_belly' ? ' and long front claws' : ''}; females grow bigger.`, `オスは尾が長く太い${id === 'tt_map_turtle' || id === 'tt_pink_belly' ? '（前爪も長い）' : ''}。メスの方が大きくなります。`);
    return L('겉모습으로는 암수를 구별하기 어려워요. 수조다는 개체마다 암수를 정해 번식을 계산해요.', 'Hard to sex by looks; Sujoda still gives each animal a sex for breeding.', '見た目では見分けにくい種です。スジョダでは個体ごとに性別を決めて繁殖を計算します。');
  }
  const _sexLook = new Map();
  function sexLook(ent, ageNow) {
    const sp = ent.sp, sex = sexOf(ent.key);
    if (!sex) return { sp, scale: 1 };
    const mat = fishMatureDays(sp);
    const adult = ageNow == null || ageNow >= mat * 0.4;
    const pr = state.fishPreg?.[ent.key];
    const rule = pr != null ? breedRule(sp) : null;
    const pf = pr != null ? Math.min(1, Math.round((pr + 1) / gestDays(rule) * 4) / 4) : null;   // in quarters, so the look is cached
    const ck = `${sp.id}|${sex}|${adult ? 1 : 0}|${pf}`;
    if (!_sexLook.has(ck)) {
      const T = sexTraits(sp, sex, adult, pf);
      const o = (T.prof || T.color || T.fin || T.marks || T.plain || sp.threads) ? Object.assign({}, sp, { _sex: sex, _prof: T.prof || undefined, _marks: T.marks || undefined, _plain: !!T.plain, color: T.color || sp.color, finColor: T.fin || sp.finColor }) : sp;
      _sexLook.set(ck, { sp: o, scale: T.scale });
    }
    return _sexLook.get(ck);
  }
  // marks drawn on a bony fish in its own frame (nose +x at 0.5L, tail base −0.5L, belly +y)
  function drawSexMarks(ctx, m, g) {
    const { L, D, b, lw, bodyPath, fin, body } = g;
    if (m.throat || m.belly) {
      ctx.save(); bodyPath(); ctx.clip();
      const x = m.throat ? 0.24 * L : 0.02 * L, y = D * 0.3;
      const rg = ctx.createRadialGradient(x, y, 0, x, y, 0.22 * L);
      const c = m.throat || m.belly;
      rg.addColorStop(0, mixColor(c, c, 0, 0.85)); rg.addColorStop(1, mixColor(c, c, 0, 0));
      ctx.fillStyle = rg; ctx.fillRect(x - 0.25 * L, y - 0.25 * L, 0.5 * L, 0.5 * L);
      ctx.restore();
    }
    if (m.gravid != null) {           // the dark "gravid spot" behind the belly grows as birth nears
      const k = m.gravid;
      ctx.save(); bodyPath(); ctx.clip();
      const gx = -0.1 * L, gy = D * 0.32, gr = L * (0.035 + k * 0.045);
      const gg = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
      gg.addColorStop(0, `rgba(28, 20, 16, ${0.3 + k * 0.45})`); gg.addColorStop(0.6, `rgba(28, 20, 16, ${0.15 + k * 0.25})`); gg.addColorStop(1, 'rgba(28, 20, 16, 0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(gx, gy, gr * 1.2, gr * 0.85, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (m.gono) {                     // male livebearer: the anal fin is a slim pointed rod
      ctx.strokeStyle = mixColor(fin, body, 0.3, 0.9); ctx.lineWidth = Math.max(0.8, lw * 1.8); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.02 * L, D * 0.46 * b); ctx.lineTo(-0.2 * L, D * 0.66 * b); ctx.stroke();
    }
    if (m.eggSpot) { ctx.fillStyle = 'rgba(248, 250, 252, 0.9)'; ctx.beginPath(); ctx.arc(0.02 * L, D * 0.48 * b, Math.max(0.6, L * 0.022), 0, Math.PI * 2); ctx.fill(); }
    if (m.ovi) {                      // female bitterling: the egg-laying tube trailing from the vent
      ctx.strokeStyle = 'rgba(253, 164, 175, 0.85)'; ctx.lineWidth = Math.max(0.7, lw * 1.3); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.04 * L, D * 0.48 * b); ctx.quadraticCurveTo(-0.15 * L, D * 0.62, -0.04 * L - 0.32 * L * m.ovi, D * (0.6 + 0.12 * m.ovi)); ctx.stroke();
    }
    if (m.tubercles) {                // breeding stars on a male goldfish's gill cover
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(0.26 * L + (i % 3) * 0.025 * L, -D * 0.05 + Math.floor(i / 3) * D * 0.1, Math.max(0.5, L * 0.012), 0, Math.PI * 2); ctx.fill(); }
    }
  }
  function drawCrustMarks(ctx, m, P, TH, L) {
    if (m.saddle) {                   // ovaries showing through the back as a yellow saddle
      const p = P(0.22);
      ctx.fillStyle = 'rgba(250, 204, 21, 0.75)';
      ctx.beginPath(); ctx.ellipse(p.x, p.y - TH(0.22) * 0.35, 0.08 * L, TH(0.22) * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (m.eggs != null) {             // berried: a clutch under the tail, darker as the eggs develop eyes
      const k = m.eggs;
      ctx.fillStyle = k > 0.7 ? 'rgba(120, 113, 108, 0.95)' : 'rgba(234, 179, 8, 0.95)';
      for (let i = 0; i < 14; i++) {
        const p = P(0.4 + (i % 7) * 0.035);
        ctx.beginPath(); ctx.arc(p.x, p.y + TH(0.4) * (0.85 + Math.floor(i / 7) * 0.4), Math.max(0.7, L * 0.026), 0, Math.PI * 2); ctx.fill();
      }
    }
  }

  // fade a colour toward grey (plainer females and young)
  function mixGrey(hex, k) {
    const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return hex;
    const v = parseInt(m[1], 16), r = v >> 16, g = (v >> 8) & 255, b = v & 255, y = Math.round(r * 0.3 + g * 0.59 + b * 0.11 * 1) * 0.9 + 18;
    const f = (c) => Math.round(c * (1 - k) + y * k).toString(16).padStart(2, '0');
    return '#' + f(r) + f(g) + f(b);
  }

  // ---- Bottom-dweller behaviour: each benthic species lives the way it does in a real tank ----
  const HABIT_BY_SHAPE = {
    pleco: 'sucker', cory: 'cory', loach: 'loach', weatherloach: 'burrower', eel: 'burrower', goby: 'hopper', sleeper: 'lurker',
    gudgeon: 'sifter', catfish: 'lurker', snakehead: 'lurker', perch: 'ambush', shrimp: 'shrimp',
    crayfish: 'crawler', snail: 'snail', axolotl: 'walker', turtle: 'turtle', stingray: 'sifter'
  };
  const habitOf = (sp) => (!sp || sp.id === 'tr_glass_catfish') ? null : (HABIT_BY_SHAPE[sp.shape] || null);
  const NOCTURNAL_HABITS = new Set(['sucker', 'burrower', 'lurker', 'crawler', 'loach']);
  const WOOD_ANCHOR = { tt_topper: [-0.14, -0.23], tt_float_dock: [-0.14, -0.42], dw_branch: [-0.08, 0.12], dw_root: [-0.02, -0.32], dw_bonsai: [-0.03, 0.1], dw_arch: [0.0, -0.38], dw_mangrove: [-0.03, 0.0], dw_redmoor: [0.02, -0.05], dw_manzanita: [0.0, -0.08] };
  const CAVE_IDS = new Set(['bio_coconut', 'bio_rock_pile', 'tt_hide', 'dw_log', 'dc_pleco_cave', 'dc_shrimp_tube', 'dw_arch', 'dc_ruin_arch', 'dw_root', 'dw_mangrove', 'dw_cholla']);
  const BELLY_LIFT = {
    cory: 0.15, pleco: 0.09, loach: 0.12, weatherloach: 0.06, eel: 0.06, goby: 0.1, sleeper: 0.1, gudgeon: 0.07, catfish: 0.1,
    snakehead: 0.1, stingray: 0.16, shrimp: 0.15, crayfish: 0.13, snail: 0.33, axolotl: 0.16, turtle: 0.2
  };
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));

  // 🏔 the floor's shape across the tank (side view): 0 … 1 of the chosen height at nx (0 = left glass … 1 = right glass)
  const SUB_SHAPES = ['flat', 'left', 'right', 'island', 'valley', 'terrace_l', 'terrace_r'];
  function terrainProfile(shape, x) {
    const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const ripple = 0.05 * Math.sin(x * 17 + 1.3) + 0.03 * Math.sin(x * 41 + 0.4);   // a raked floor is never perfectly smooth
    let v = 0;
    if (shape === 'left') v = 1 - sm(0.02, 0.92, x);
    else if (shape === 'right') v = sm(0.08, 0.98, x);
    else if (shape === 'island') v = Math.exp(-Math.pow((x - 0.5) / 0.21, 2));
    else if (shape === 'valley') v = Math.min(1, 1.12 * (1 - Math.exp(-Math.pow((x - 0.5) / 0.24, 2))));
    else if (shape === 'terrace_l') v = 0.18 * (1 - x) + 0.82 * (1 - sm(0.36, 0.47, x));
    else if (shape === 'terrace_r') v = 0.18 * x + 0.82 * sm(0.53, 0.64, x);
    else return 0;
    return Math.max(0, v * (1 + ripple));
  }
  function terrainOn() { return getSubstrate().id !== 'bare' && state.substrateShape && state.substrateShape !== 'flat' && (state.substrateShapeCm || 0) > 0; }
  // how much higher the floor is at nx, in tank heights (proportional to actual tank height cm)
  function terrainNy(nx) {
    if (!terrainOn()) return 0;
    const tankH = Math.max(15, getTankDims().h || 36);
    return Math.min(0.28, terrainProfile(state.substrateShape, Math.max(0, Math.min(1, nx))) * state.substrateShapeCm / tankH);
  }
  function floorNyAt(nx) { return (state._floorNy ?? 0.9) - terrainNy(nx); }
  // plants and bottom animals share one ground line a little inside the substrate band, so neither looks perched on top of it
  function groundSinkN() {
    if (getSubstrate().id === 'bare' || state._floorNy == null) return 0;
    return Math.min(0.02, Math.max(0, 0.985 - state._floorNy) * 0.3);
  }
  function benthicEnv() {
    const hard = state._hardNorm || [];
    return {
      floor: (state._floorNy ?? (getSubstrate().id === 'bare' ? 0.985 : Math.max(0.76, 0.94 - state.substrateDepthCm / 42))) + groundSinkN(),
      floorAt(nx) { return this.floor - terrainNy(nx); },   // the ground under nx (mounds and terraces)
      hard,
      caves: hard.filter(x => x.cave),
      bask: hard.filter(x => x.bask),
      lit: !!state.computed.isLightActuallyOn,
      baskLit: !!(state.computed.isBaskLampOn || state.computed.isLightActuallyOn)
    };
  }

  function setTarget(ent, tg) {
    ent.tx = clampN(tg.x, 0.012, 0.988);
    ent.ty = tg.y;
    ent.tSurface = tg.surface || 'floor';
    ent.tHide = !!tg.hide;
  }

  function stepToward(ent, speed, dt) {
    const dx = ent.tx - ent.nx, dy = ent.ty - ent.ny;
    const d = Math.hypot(dx, dy);
    // turn to cling onto the glass a little before touching it, so the body never pokes through
    if ((ent.tSurface === 'wallL' || ent.tSurface === 'wallR') && d < 0.07 && ent.mode !== 'crawl') ent.surface = ent.tSurface;
    const freeSwim = ent.surface === 'swim' && !ent.onRamp && ent.habit !== 'snail' && ent.tSurface !== 'wallL' && ent.tSurface !== 'wallR';
    const ease = freeSwim && d < 0.05 ? (0.52 + 0.48 * (d / 0.05)) : 1;
    // it faces the place it is going to: read off one frame's step, a snail was too slow ever to turn round, and a turtle's curved glide kept turning it
    if (Math.abs(dx) > 0.004 && Math.abs(dx) > Math.abs(dy) * 0.12) {
      const to = dx > 0 ? 1 : -1;
      if (to !== ent.facing && (ent.habit === 'shrimp' || ent.habit === 'crawler') && (ent.surface === 'floor' || ent.surface === 'rock')) ent.turnHold = 36;   // a shrimp comes round on the spot first
      ent.facing = to;
    }
    if (ent.turnHold > 0) ent.turnHold -= dt;
    const st = speed * ease * dt * (ent.turnHold > 0 ? 0.12 : 1);
    if (d <= st || d < 0.0015) {
      ent.nx = ent.tx; ent.ny = ent.ty;
      if (ent.tilt) ent.tilt *= Math.max(0, 1 - 0.15 * dt);
      return true;
    }
    const ux = dx / d, uy = dy / d;
    let mx = ux * st, my = uy * st;
    if (freeSwim && d > 0.018) {
      // gentle curved glide perpendicular to the straight line so turtles, corydoras & swimming loaches arc naturally
      const arc = Math.sin((ent.phase || 0) * 0.42 + (ent.nx + ent.ny) * 5) * 0.24 * Math.min(1, d / 0.06);
      mx += -uy * st * arc;
      my += ux * st * arc;
      const pitch = Math.max(-0.34, Math.min(0.34, Math.atan2(my * 0.85, Math.abs(mx) + 0.00025)));
      ent.tilt = (ent.tilt || 0) + (pitch - (ent.tilt || 0)) * Math.min(1, 0.09 * dt);
    } else if (ent.tilt) {
      ent.tilt *= Math.max(0, 1 - 0.14 * dt);
    }
    ent.nx = clampN(ent.nx + mx, 0.012, 0.988);
    ent.ny = clampN(ent.ny + my, ent.onRamp ? -0.5 : 0.02, 0.985);
    return false;
  }

  // a snail's pace is centimetres, not a share of the tank: about a third of a centimetre a second whatever the tank's width
  const snailPace = (ent) => 0.3 * (0.7 + 0.06 * Math.min(10, ent.sp.sizeCm || 3)) / 60 / 0.8 / Math.max(10, getTankDims().w);

  function pickSurface(env, weights) {
    const opts = [];
    if (weights.floor) opts.push(['floor', weights.floor]);
    if (weights.wall) opts.push(['wall', weights.wall]);
    if (weights.rock && env.hard.length) opts.push(['rock', weights.rock]);
    if (weights.cave && env.caves.length) opts.push(['cave', weights.cave]);
    let r = Math.random() * opts.reduce((a, o) => a + o[1], 0);
    for (const [k, wgt] of opts) { r -= wgt; if (r <= 0) return k; }
    return 'floor';
  }

  function targetFor(kind, env, ent, range = 0.3) {
    if (kind === 'wall') {
      const left = Math.random() < 0.5;
      { const top = surfNy() + 0.1; return { x: left ? 0.012 : 0.988, y: Math.min(env.floor - 0.04, top + Math.random() * Math.max(0.05, env.floor - 0.1 - top)), surface: left ? 'wallL' : 'wallR' }; }   // on the glass, always under the water line
    }
    if (kind === 'rock' && env.hard.length) {
      const hd = env.hard[Math.floor(Math.random() * env.hard.length)];
      return { x: hd.cx + (Math.random() - 0.5) * hd.half, y: Math.max(hd.top, surfNy() + 0.06), surface: 'rock' };   // a rock or branch that rises out of the water: no higher than the water line
    }
    if (kind === 'cave' && env.caves.length) {
      const c = env.caves[Math.floor(Math.random() * env.caves.length)];
      { const x = c.cx + (Math.random() - 0.5) * c.half * 0.5; return { x, y: env.floorAt(x), surface: 'floor', hide: true }; }
    }
    { const x = clampN(ent.nx + (Math.random() - 0.5) * 2 * range, 0.05, 0.95); return { x, y: env.floorAt(x), surface: 'floor' }; }
  }

  // where the bed is open: stretches of floor (nx from … to) with no stone or wood standing on them, for an animal half that wide.
  // A mussel lives dug into the bed, so it keeps to these and never goes up on a piece.
  function clearFloor(env, half) {
    const bars = [];
    (env.hard || []).forEach(h => {
      let a = Infinity, b = -Infinity;
      if (h.poly && h.poly.length > 2) {
        if (Math.min(...h.poly.map(p => p[1])) > env.floorAt(h.cx) - 0.1) return;   // pebbles, gravel, leaf litter: part of the bed
        const P = h.poly, low = (p) => p[1] > env.floorAt(p[0]) - 0.07;   // only the part that stands on the floor counts, not what hangs above it
        P.forEach((p, i) => {
          const q = P[(i + 1) % P.length];
          for (let k = 0; k < 8; k++) { const r = [p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8]; if (low(r)) { a = Math.min(a, r[0]); b = Math.max(b, r[0]); } }
        });
      } else if (h.top != null && !h.bask) { a = h.cx - h.half * 1.8; b = h.cx + h.half * 1.8; }
      if (b >= a) bars.push([a - half, b + half]);
    });
    bars.sort((p, q) => p[0] - q[0]);
    const out = []; let x = Math.max(0.03, half);
    const end = 1 - x;
    bars.forEach(([a, b]) => { if (a > x) out.push([x, Math.min(a, end)]); x = Math.max(x, b); });
    if (x < end) out.push([x, end]);
    return out.filter(g => g[1] > g[0]);
  }

  function schoolCenterX(ent) {
    let sx = 0, n = 0;
    state.entities.forEach(o => { if (o.sp.id === ent.sp.id) { sx += o.nx; n++; } });
    return n ? sx / n : ent.nx;
  }

  function nearestSunkPellet(ent, env, range) {
    let best = null, bd = range;
    state.pellets.forEach(p => {
      if (p.ny < env.floorAt(p.nx) - 0.03) return;
      const d = Math.hypot(p.nx - ent.nx, p.ny - ent.ny);
      if (d < bd) { bd = d; best = p; }
    });
    return best;
  }

  function spawnPuff(ent, env) {
    if (getSubstrate().id === 'bare' || Math.random() > 0.25) return;
    const dims = getTankDims();
    const nose = ent.nx + ent.facing * (ent.sp.sizeCm / dims.w) * 0.45;
    state.particles.push({ nx: nose + (Math.random() - 0.5) * 0.01, ny: env.floorAt(ent.nx) - 0.004, vx: (Math.random() - 0.5) * 0.0012, vy: -0.0016 - Math.random() * 0.0018, life: 1 });
    if (state.particles.length > 120) state.particles.shift();
  }

  function updateBenthic(ent, env, dt) {
    const h = ent.habit;
    const sp = ent.sp;
    const noct = NOCTURNAL_HABITS.has(h);
    const act = env.lit ? (noct ? 0.45 : 1) : (noct ? 1.5 : 0.45);
    const floor = env.floorAt(ent.nx), fAt = (x) => env.floorAt(x);   // the ground here, and under a target
    ent.timer = (ent.timer ?? 0) - (dt / 60) * act;
    ent.alpha = ent.alpha ?? 1;
    const fadeIn = () => { ent.alpha = Math.min(1, ent.alpha + 0.03 * dt); };
    const fadeOut = (min) => { ent.alpha = Math.max(min, ent.alpha - 0.02 * dt); };

    // Sunk food: bottom feeders come for it (lurkers only at night, ambushers ignore it)
    const canFeed = !['ambush'].includes(h) && !(h === 'lurker' && env.lit) && ent.sp.id !== 'sh_kr_mussel';
    const pellet = canFeed && !['gulp', 'breathe', 'basking', 'climb', 'descend'].includes(ent.mode) && !ent.onRamp ? nearestSunkPellet(ent, env, h === 'snail' ? 0.25 : 0.55) : null;
    if (pellet) {
      ent.mode = 'feed';
      ent.surface = 'floor';
      ent.tx = pellet.nx;
      ent.ty = fAt(ent.tx);
      fadeIn();
      stepToward(ent, (h === 'snail' ? snailPace(ent) * 1.5 : (h === 'hopper' ? 0.006 : 0.0022)) * Math.max(0.6, act), dt);
      if (Math.hypot(pellet.nx - ent.nx, pellet.ny - ent.ny) < 0.03) {
        const idx = state.pellets.indexOf(pellet);
        if (idx >= 0) { state.pellets.splice(idx, 1); eatFood(ent); }
        ent.mode = 'pause';
        ent.timer = 0.5;
      }
    } else if ((h === 'shrimp' || (h === 'snail' && ent.sp.id !== 'sh_kr_mussel')) && ent.mode !== 'gulp' && (ent.poop || (ent.poopLook = (ent.poopLook ?? 0) - dt) < 0 && (ent.poop = nearestPoop(ent, h === 'snail' ? 0.12 : 0.25)))) {
      // picking over a fresh dropping
      const q = ent.poop;
      if (!state._poops.includes(q) || q.life <= 0) { ent.poop = null; ent.poopLook = 120; }
      else {
        q.by = ent.key;
        ent.mode = 'feed'; ent.surface = 'floor'; ent.tx = q.nx; ent.ty = fAt(ent.tx);
        fadeIn();
        stepToward(ent, (h === 'snail' ? snailPace(ent) * 1.5 : 0.0018) * Math.max(0.6, act), dt);
        if (Math.hypot(q.nx - ent.nx, q.ny - ent.ny) < 0.03) {
          q.life -= (h === 'snail' ? 0.004 : 0.008) * dt;                 // nibbled away bit by bit
          if (q.life <= 0) { ent.poop = null; ent.poopLook = 300 + Math.random() * 600; state.detritus = Math.max(0, (state.detritus || 0) - 0.03); ent.mode = 'pause'; ent.timer = 0.5; }
        }
      }
      if (!ent.poop && ent.poopLook < 0) ent.poopLook = 240 + Math.random() * 480;
    } else switch (sp.id === 'sh_kr_mussel' ? 'mussel' : h) {
      case 'sucker': {
        if (ent.mode === 'move') {
          if (stepToward(ent, 0.0012 * act, dt)) {
            ent.surface = ent.tSurface;
            ent.mode = ent.tHide ? 'hide' : 'rest';
            ent.timer = 6 + Math.random() * 14;
          }
        } else if (ent.mode === 'hide') {
          fadeOut(0.45);
          if (ent.timer <= 0) ent.mode = 'rest';
        } else {
          if (ent.mode === 'rest') fadeIn();
          if (ent.timer <= 0) {
            const wts = env.lit
              ? { wall: 3, rock: 3, floor: 2, cave: sp.id === 'tr_ancistrus' ? 5 : 1 }
              : { wall: 4, rock: 3, floor: 3, cave: 0.4 };
            setTarget(ent, targetFor(pickSurface(env, wts), env, ent, 0.4));
            ent.mode = 'move';
            ent.surface = 'swim';
            fadeIn();
          }
        }
        break;
      }
      case 'cory': {
        ent.surface = 'floor';
        if (ent.mode === 'gulp') {
          ent.surface = 'swim';
          if (stepToward(ent, 0.006, dt)) {
            if (ent.ty < surfNy() + 0.12) { ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.1, 0.05, 0.95); ent.ty = fAt(ent.tx); }
            else { ent.mode = 'pause'; ent.timer = 1; ent.surface = 'floor'; }
          }
          break;
        }
        if (Math.random() < 0.00022 * dt) {
          ent.mode = 'gulp';
          ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.1, 0.05, 0.95);
          ent.ty = surfNy() + 0.02;
          break;
        }
        if (ent.mode === 'move') {
          if (stepToward(ent, 0.0016 * act, dt)) { ent.mode = 'root'; ent.timer = 1.5 + Math.random() * 3; }
        } else if (ent.mode === 'root') {
          spawnPuff(ent, env);
          if (ent.timer <= 0) { ent.mode = 'pause'; ent.timer = 0.4 + Math.random(); }
        } else if (ent.timer <= 0) {
          ent.tx = clampN(schoolCenterX(ent) + (Math.random() - 0.5) * 0.25, 0.05, 0.95);
          ent.ty = fAt(ent.tx);
          ent.mode = 'move';
        }
        break;
      }
      case 'burrower': {
        ent.surface = 'floor';
        ent.wiggle = ent.mode === 'move' ? 2.4 : 0.4;
        if (ent.mode === 'move') {
          fadeIn();
          if (stepToward(ent, 0.0012 * act, dt)) {
            if (ent.tHide) { ent.mode = 'hide'; ent.timer = 10 + Math.random() * 15; }
            else if (env.lit && Math.random() < 0.5 && getSubstrate().id !== 'bare') { ent.mode = 'burrow'; ent.timer = 8 + Math.random() * 15; }
            else { ent.mode = 'rest'; ent.timer = 1 + Math.random() * 3; }
          }
        } else if (ent.mode === 'burrow' || ent.mode === 'hide') {
          fadeOut(ent.mode === 'burrow' ? 0.28 : 0.4);
          if (ent.timer <= 0) { ent.mode = 'rest'; ent.timer = 0.5; }
        } else {
          fadeIn();
          if (ent.timer <= 0) {
            setTarget(ent, targetFor(pickSurface(env, env.lit ? { floor: 3, cave: 3 } : { floor: 5, cave: 0.5 }), env, ent, 0.3));
            ent.mode = 'move';
          }
        }
        break;
      }
      case 'loach': {
        if (ent.mode === 'side') { ent.surface = 'floor'; if (ent.timer <= 0) { ent.mode = 'pause'; ent.timer = 0.5; } break; }
        if (ent.mode === 'move') {
          ent.surface = ent.ty >= floor - 0.01 ? 'floor' : 'swim';
          if (stepToward(ent, 0.0022 * act, dt)) {
            if (ent.tHide) { ent.mode = 'hide'; ent.timer = 6 + Math.random() * 10; }
            else if (ent.ty >= floor - 0.01 && Math.random() < 0.2) { ent.mode = 'side'; ent.timer = 3 + Math.random() * 4; }
            else { ent.mode = 'pause'; ent.timer = 0.6 + Math.random() * 2; }
          }
        } else if (ent.mode === 'hide') {
          fadeOut(0.45);
          if (ent.timer <= 0) ent.mode = 'pause';
        } else if (ent.timer <= 0) {
          fadeIn();
          if (env.caves.length && env.lit && Math.random() < 0.25) setTarget(ent, targetFor('cave', env, ent));
          else {
            const low = Math.random() < 0.5;
            { const x = schoolCenterX(ent) + (Math.random() - 0.5) * 0.3, fl = fAt(x); setTarget(ent, { x, y: low ? fl : fl - 0.05 - Math.random() * 0.22, surface: low ? 'floor' : 'swim' }); }
          }
          ent.mode = 'move';
        } else fadeIn();
        break;
      }
      case 'hopper': {
        if (ent.mode === 'hop') {
          ent.surface = 'swim';
          if (stepToward(ent, 0.011, dt)) { ent.mode = 'perch'; ent.surface = ent.tSurface; ent.timer = 1.5 + Math.random() * 5; }
        } else if (ent.timer <= 0) {
          const k = pickSurface(env, { floor: 3, rock: 2 });
          const tg = targetFor(k, env, ent, 0.12);
          if (k === 'floor') tg.x = clampN(ent.nx + (Math.random() < 0.5 ? -1 : 1) * (0.04 + Math.random() * 0.1), 0.05, 0.95);
          setTarget(ent, tg);
          ent.mode = 'hop';
        } else ent.surface = ent.surface === 'swim' ? 'floor' : ent.surface;
        break;
      }
      case 'sifter': {
        ent.surface = 'floor';
        if (ent.mode === 'move') {
          fadeIn();
          if (stepToward(ent, 0.0013 * act, dt)) {
            if (env.lit && Math.random() < 0.15 && getSubstrate().id !== 'bare') { ent.mode = 'burrow'; ent.timer = 6 + Math.random() * 10; }
            else { ent.mode = 'sift'; ent.timer = 2 + Math.random() * 3; }
          }
        } else if (ent.mode === 'sift') {
          spawnPuff(ent, env);
          if (ent.timer <= 0) { ent.mode = 'pause'; ent.timer = 0.4; }
        } else if (ent.mode === 'burrow') {
          fadeOut(0.3);
          if (ent.timer <= 0) { ent.mode = 'pause'; ent.timer = 0.3; }
        } else {
          fadeIn();
          if (ent.timer <= 0) { setTarget(ent, targetFor('floor', env, ent, 0.25)); ent.mode = 'move'; }
        }
        break;
      }
      case 'lurker': {
        const snake = sp.shape === 'snakehead';
        if (ent.mode === 'breathe') {
          ent.surface = 'swim';
          if (stepToward(ent, 0.004, dt)) {
            if (ent.ty < surfNy() + 0.07) ent.ty = floor - 0.1;
            else { ent.mode = 'rest'; ent.timer = 3; }
          }
          break;
        }
        if (snake && Math.random() < 0.00015 * dt) { ent.mode = 'breathe'; ent.tx = ent.nx; ent.ty = surfNy() + 0.02; break; }
        if (ent.mode === 'move') {
          fadeIn();
          ent.surface = ent.ty >= floor - 0.01 ? 'floor' : 'swim';
          if (stepToward(ent, 0.001 * act, dt)) {
            ent.mode = ent.tHide ? 'hide' : 'rest';
            ent.timer = env.lit ? 10 + Math.random() * 20 : 2 + Math.random() * 4;
          }
        } else if (ent.mode === 'hide') {
          fadeOut(0.5);
          if (ent.timer <= 0) ent.mode = 'rest';
        } else if (ent.timer <= 0) {
          const k = pickSurface(env, env.lit ? { cave: 4, floor: 1 } : { floor: 4, cave: 0.3 });
          const tg = targetFor(k, env, ent, env.lit ? 0.15 : 0.45);
          if (snake && !tg.hide) { const fl = fAt(tg.x); tg.y = fl - Math.random() * 0.3; tg.surface = tg.y >= fl - 0.01 ? 'floor' : 'swim'; }
          setTarget(ent, tg);
          ent.mode = 'move';
        }
        break;
      }
      case 'ambush': {
        ent.surface = 'swim';
        if (!ent.home) {
          const hd = env.hard.length ? env.hard[Math.floor(Math.random() * env.hard.length)] : null;
          ent.home = hd
            ? { x: clampN(hd.cx + (Math.random() < 0.5 ? -1 : 1) * hd.half * 1.2, 0.08, 0.92), y: clampN(hd.top + (floor - hd.top) * 0.4, 0.25, floor - 0.06) }
            : { x: 0.15 + Math.random() * 0.7, y: floor - 0.12 };
          ent.tx = ent.home.x; ent.ty = ent.home.y; ent.mode = 'return';
        }
        if (ent.mode === 'dart') {
          if (stepToward(ent, 0.009, dt)) { ent.mode = 'return'; ent.tx = ent.home.x; ent.ty = ent.home.y; }
        } else if (ent.mode === 'return') {
          if (stepToward(ent, 0.0015, dt)) { ent.mode = 'still'; ent.timer = 5 + Math.random() * 12; }
        } else if (ent.timer <= 0) {
          if (Math.random() < 0.6) {
            ent.mode = 'dart';
            ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.4, 0.06, 0.94);
            ent.ty = clampN(ent.ny + (Math.random() - 0.5) * 0.2, 0.2, floor - 0.05);
          } else ent.home = null;
        } else {
          ent.ny += Math.sin(ent.phase * 0.5) * 0.00012 * dt;
        }
        break;
      }
      case 'shrimp':
      case 'crawler': {
        const cray = h === 'crawler';
        if (ent.mode === 'swimup') {
          ent.surface = 'swim';
          if (stepToward(ent, 0.003, dt)) { ent.mode = 'sink'; setTarget(ent, targetFor(pickSurface(env, { floor: 3, rock: 2 }), env, ent, 0.1)); }
          break;
        }
        if (ent.mode === 'sink') {
          ent.surface = 'swim';
          if (stepToward(ent, 0.0012, dt)) { ent.mode = 'pick'; ent.surface = ent.tSurface; ent.timer = 2 + Math.random() * 4; }
          break;
        }
        if (ent.mode === 'walk') {
          fadeIn();
          if (stepToward(ent, (cray ? 0.0009 : 0.0008) * act, dt)) {
            ent.surface = ent.tSurface;
            ent.mode = ent.tHide ? 'hide' : 'pick';
            ent.timer = ent.tHide ? 8 + Math.random() * 12 : 2 + Math.random() * 5;
          }
        } else if (ent.mode === 'hide') {
          fadeOut(0.55);
          if (ent.timer <= 0) ent.mode = 'pick';
        } else {
          fadeIn();
          if (ent.timer <= 0) {
            if (!cray && Math.random() < 0.15) {
              ent.mode = 'swimup';
              ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.15, 0.05, 0.95);
              ent.ty = Math.max(0.25, ent.ny - 0.12 - Math.random() * 0.2);
            } else {
              const wts = cray ? (env.lit ? { floor: 2, cave: 4 } : { floor: 5, rock: 1, cave: 0.5 }) : { floor: 4, rock: 2, wall: 1 };
              setTarget(ent, targetFor(pickSurface(env, wts), env, ent, 0.15));
              ent.mode = 'walk';
              ent.surface = (ent.surface === 'wallL' || ent.surface === 'wallR') ? 'swim' : 'floor';
            }
          }
        }
        break;
      }
      case 'mussel': {
        // half buried and all but still: now and then it ploughs a few centimetres through open bed, about half a centimetre a minute
        const W = Math.max(10, getTankDims().w);
        ent.surface = ent.tSurface = 'floor';
        const bed = (x) => { const g = fAt(x); return g + Math.min(0.045, Math.max(0, 0.97 - g) * 0.5); };   // it sits in the sand at the front, before the stones, not on the line they stand on
        if ((ent.lookT = (ent.lookT ?? 0) - dt / 60) <= 0) {   // is the bed still open here? (a stone may have been set down on this spot)
          ent.lookT = 0.4;
          ent.gaps = clearFloor(env, sp.sizeCm * 0.5 / W);
          if (ent.gaps.length && !ent.gaps.some(g => ent.nx >= g[0] && ent.nx <= g[1])) {
            const far = (g) => Math.abs(clampN(ent.nx, g[0], g[1]) - ent.nx);   // the nearest open stretch, somewhere along it (not all at its edge)
            const g = ent.gaps.slice().sort((p, q) => far(p) - far(q))[0];
            ent.nx = g[0] + Math.random() * (g[1] - g[0]);
            ent.mode = 'graze'; ent.timer = 20 + Math.random() * 60;
          }
        }
        if (ent.mode === 'crawl') {
          const left = ent.tx - ent.nx, st = 0.5 / 3600 / W * dt;
          if (Math.abs(left) <= st) { ent.nx = ent.tx; ent.mode = 'graze'; ent.timer = 60 + Math.random() * 180; }
          else ent.nx += Math.sign(left) * st;
        } else if (ent.mode !== 'graze') { ent.mode = 'graze'; ent.timer = 20 + Math.random() * 90; }
        else if (ent.timer <= 0) {
          const gap = (ent.gaps || []).find(g => ent.nx >= g[0] && ent.nx <= g[1]);
          if (!gap) ent.timer = 60;
          else {
            ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 8 / W, gap[0], gap[1]);
            if (Math.abs(ent.tx - ent.nx) * W < 0.5) ent.timer = 30;
            else { ent.facing = ent.tx > ent.nx ? 1 : -1; ent.mode = 'crawl'; }
          }
        }
        ent.ny = ent.ty = bed(ent.nx);
        break;
      }
      case 'snail': {
        const onWall = (s) => s === 'wallL' || s === 'wallR';
        if (ent.mode === 'crawl') {
          if (stepToward(ent, snailPace(ent) * Math.max(0.6, act), dt)) {
            if (ent.path && ent.path.length) {
              const seg = ent.path.shift();
              ent.tx = seg.x; ent.ty = seg.y; ent.surface = seg.travel;
            } else { ent.mode = 'graze'; ent.surface = ent.tSurface; ent.timer = 8 + Math.random() * 20; }
          }
        } else if (ent.timer <= 0) {
          const tg = targetFor(pickSurface(env, { floor: 2, wall: 3, rock: 2 }), env, ent, 0.25);
          const cur = ent.surface && ent.surface !== 'swim' ? ent.surface : 'floor';
          const path = [];
          if ((onWall(cur) && tg.surface !== cur) || (cur === 'rock' && tg.surface !== 'rock')) path.push({ x: ent.nx, y: fAt(ent.nx), travel: cur });
          if (onWall(tg.surface) && tg.surface !== cur) path.push({ x: tg.x, y: fAt(tg.x), travel: 'floor' });
          if (tg.surface === 'rock') path.push({ x: tg.x, y: fAt(tg.x), travel: 'floor' });
          path.push({ x: tg.x, y: tg.y, travel: onWall(tg.surface) ? tg.surface : 'floor' });
          const first = path.shift();
          ent.tx = first.x; ent.ty = first.y; ent.surface = first.travel; ent.path = path;
          ent.tSurface = tg.surface;
          ent.mode = 'crawl';
        }
        break;
      }
      case 'turtle': {
        const bask = env.bask || [];
        // the tank, water level or basking land changed while it was climbing / basking → the old route no longer exists:
        // drop back into the water instead of walking a ramp that is not there
        const bSig = bask.map(b => (b.path || [[b.cx, b.top]]).map(q => q.map(v => v.toFixed(3)).join(',')).join(';')).join('|') + '|' + surfNy().toFixed(3);
        if (['climb', 'descend', 'basking'].includes(ent.mode) && ent._bSig && ent._bSig !== bSig) {
          ent.mode = 'swim'; ent.onRamp = false; ent.path = []; ent.baskPath = null; ent._bSig = null;
          ent.ny = Math.max(ent.ny, surfNy() + 0.05); ent.nx = clampN(ent.nx, 0.06, 0.94);
          ent.tx = ent.nx; ent.ty = surfNy() + 0.12; ent.alpha = 0.2;
        }
        if (ent.alpha < 1 && !['climb', 'descend'].includes(ent.mode)) fadeIn();
        if (ent.mode === 'climb' || ent.mode === 'descend') {
          fadeIn();
          ent.surface = ent.onRamp ? 'rock' : 'swim';
          const sp0 = ent.onRamp ? 0.0007 : 0.0016;            // slow, step-by-step on the ramp
          if (stepToward(ent, sp0 * Math.max(0.6, act), dt)) {
            if (ent.path && ent.path.length) {
              const nxt = ent.path.shift();
              ent.onRamp = true;
              ent.tx = nxt[0]; ent.ty = nxt[1];
            } else if (ent.mode === 'climb') { ent.mode = 'basking'; ent.surface = 'rock'; ent.timer = 18 + Math.random() * 30; }
            else { ent.onRamp = false; ent.mode = 'swim'; ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.3, 0.06, 0.94); ent.ty = surfNy() + 0.1 + Math.random() * Math.max(0.05, floor - surfNy() - 0.2); }
          }
          break;
        }
        if (ent.mode === 'basking') {
          ent.surface = 'rock';
          if (ent.timer <= 0 || !env.baskLit) {
            const back = (ent.baskPath || []).slice(0, -1).reverse();
            if (back.length) { ent.mode = 'descend'; ent.onRamp = true; ent.path = back.slice(1); ent.tx = back[0][0]; ent.ty = back[0][1]; }
            else { ent.mode = 'swim'; ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.3, 0.06, 0.94); ent.ty = surfNy() + 0.1 + Math.random() * Math.max(0.05, floor - surfNy() - 0.2); }
          }
          break;
        }
        if (ent.mode === 'breathe') {
          ent.surface = 'swim';
          if (stepToward(ent, 0.003, dt)) { ent.mode = 'float'; ent.timer = 1.5 + Math.random() * 2.5; }
          break;
        }
        if (ent.mode === 'float') {
          ent.surface = 'swim';
          ent.ny = Math.max(surfNy() + 0.012, ent.ny + Math.sin(ent.phase * 0.6) * 0.0002 * dt);   // nose at the surface, shell in the water
          if (ent.timer <= 0) { ent.mode = 'swim'; ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.4, 0.06, 0.94); ent.ty = floor - 0.02 - Math.random() * Math.max(0.05, floor - surfNy() - 0.1); }
          break;
        }
        if (ent.mode === 'swim') {
          ent.surface = 'swim';
          if (stepToward(ent, (sp.flippers ? 0.0022 : 0.0015) * Math.max(0.5, act), dt)) {
            if (ent.ty >= floor - 0.03) { ent.mode = 'rest'; ent.surface = 'floor'; ent.timer = 3 + Math.random() * 8; }
            else { ent.mode = 'swim'; ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.2, 0.06, 0.94); ent.ty = fAt(ent.tx); }
          }
          break;
        }
        if (ent.mode === 'walk') {
          ent.surface = 'floor';
          if (stepToward(ent, 0.0008 * act, dt)) { ent.mode = 'rest'; ent.timer = 2 + Math.random() * 6; }
          break;
        }
        ent.surface = 'floor';
        if (ent.ny < floor - 0.03) { ent.mode = 'swim'; ent.tx = ent.nx; ent.ty = fAt(ent.tx); break; }
        if (ent.timer <= 0) {
          const r = Math.random();
          const baskP = (sp.bask || 0) * (env.baskLit ? 1 : 0);
          if (bask.length && r < baskP) {
            const b = bask[Math.floor(Math.random() * bask.length)];
            ent._bSig = bSig;
            if (b.path && b.path.length) {
              ent.baskPath = b.path.map(q => q.slice());
              ent.path = ent.baskPath.slice(1).map(q => q.slice());
              ent.tx = ent.baskPath[0][0]; ent.ty = ent.baskPath[0][1]; ent.onRamp = false;
            } else { ent.baskPath = null; ent.path = []; ent.tx = clampN(b.cx + (Math.random() - 0.5) * b.half * 0.6, 0.04, 0.96); ent.ty = b.top; }
            ent.mode = 'climb';
          } else if (r < baskP + 0.25) { ent.mode = 'breathe'; ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.2, 0.06, 0.94); ent.ty = surfNy() + 0.02; }
          else if (r < baskP + 0.6) { ent.mode = 'swim'; ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.6, 0.06, 0.94); ent.ty = floor - 0.05 - Math.random() * Math.max(0.05, floor - surfNy() - 0.12); }
          else { ent.mode = 'walk'; ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.3, 0.06, 0.94); ent.ty = fAt(ent.tx); }
        }
        break;
      }
      case 'walker': {
        if (ent.mode === 'swim') {
          ent.surface = 'swim';
          if (stepToward(ent, 0.0012, dt)) { ent.mode = 'sink'; ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.1, 0.05, 0.95); ent.ty = fAt(ent.tx); }
          break;
        }
        if (ent.mode === 'sink') {
          if (stepToward(ent, 0.0007, dt)) { ent.mode = 'rest'; ent.surface = 'floor'; ent.timer = 4 + Math.random() * 8; }
          break;
        }
        ent.surface = 'floor';
        if (ent.mode === 'walk') {
          if (stepToward(ent, 0.0007 * act, dt)) { ent.mode = 'rest'; ent.timer = 3 + Math.random() * 10; }
        } else if (ent.timer <= 0) {
          if (Math.random() < 0.2) { ent.mode = 'swim'; ent.tx = clampN(ent.nx + (Math.random() - 0.5) * 0.4, 0.08, 0.92); ent.ty = 0.3 + Math.random() * 0.3; }
          else { setTarget(ent, targetFor('floor', env, ent, 0.25)); ent.mode = 'walk'; }
        }
        break;
      }
      default: break;
    }

    // ---- pose: tilt / squash / fin-beat speed ----
    const moving = ['move', 'walk', 'hop', 'dart', 'return', 'gulp', 'swimup', 'sink', 'swim', 'breathe', 'crawl', 'feed', 'climb', 'descend'].includes(ent.mode);
    let tTilt = 0;
    const surf = ent.surface;
    if (surf === 'wallL' || surf === 'wallR') { ent.facing = surf === 'wallL' ? -1 : 1; tTilt = -Math.PI / 2; }
    else if ((ent.mode === 'climb' || ent.mode === 'descend') && ent.onRamp) {
      const ddx = Math.abs((ent.tx - ent.nx) * 1.6), ddy = ent.ty - ent.ny;   // tilt along the ramp slope
      tTilt = Math.max(-0.85, Math.min(0.85, Math.atan2(ddy, Math.max(0.004, ddx))));
    }
    else if (ent.mode === 'gulp' || ent.mode === 'breathe' || ent.mode === 'swimup') tTilt = ent.ty < ent.ny ? -0.75 : 0.5;
    else if (ent.mode === 'root' || ent.mode === 'sift') tTilt = 0.32 + Math.sin(ent.phase * 4) * 0.06;
    else if (ent.mode === 'feed') tTilt = (h === 'cory' || h === 'sifter') ? 0.3 : 0.06;
    else if (ent.mode === 'perch') tTilt = -0.12;
    ent.tilt = (ent.tilt || 0) + (tTilt - (ent.tilt || 0)) * Math.min(1, 0.12 * dt);
    ent.squash = ent.mode === 'side' ? 0.5 : 1;
    ent.phaseRate = moving ? 1 : (ent.mode === 'pick' || ent.mode === 'graze' ? 0.6 : 0.3);
    if (ent.mode === 'pick' || ent.mode === 'rest' && h === 'sucker') {
      ent.jx = Math.sin(ent.phase * 3) * 0.0008;
    } else ent.jx = 0;
  }

  // ---- droppings: every animal poops now and then, by size and species; they sink, drift in the current, then settle into the mulm
  const POOP_COL = { herbivore: '#6b7a3a', carnivore: '#5a4330', omnivore: '#6b5338' };   // a shade lighter than real so it reads against dark water
  function poopKind(sp) {
    if (sp.cat === 'turtle' || sp.shape === 'turtle' || sp.shape === 'axolotl') return 'blob';
    if (sp.shape === 'shrimp') return 'dot';
    if (sp.shape === 'snail') return 'pellets';
    return 'string';
  }
  // eating fills the gut; 30 s – 2 min later the fish passes it (more when it ate more)
  function eatFood(ent) {
    ent.gut = Math.min(4, (ent.gut || 0) + 1);
    if (!(ent.digest > 0)) ent.digest = 1800 + Math.random() * 5400;   // frames at 60 fps
  }
  function spawnPoop(ent, big) {
    const sp = ent.sp, dims = getTankDims();
    const f = Math.max(0.2, fishSizeFrac(sp, fishAgeOf(ent.key, 0)));
    const kind = poopKind(sp);
    const per = { string: 0.17, blob: 0.15, pellets: 0.1, dot: 0.06 }[kind];
    const cm = f * sp.sizeCm * per * (big ? 1.15 : 0.75) * (0.85 + Math.random() * 0.3);
    const sick = state.fishSick?.[ent.key];
    const q = { nx: ent.nx, ny: ent.ny, vy: kind === 'string' ? 0.00045 : 0.0008, kind, cm, life: 1, rot: 0, seed: Math.random() * 6,
      col: sick ? '#d6d3d1' : (POOP_COL[sp.diet] || POOP_COL.omnivore), tw: dims.w || 60, th: dims.h || 40 };
    if (kind === 'string' && !isInvert(sp)) { q.ent = ent; q.hold = 120 + Math.random() * 200; q.grow = 0; }   // trails from the vent for a few seconds
    placeAtVent(q, ent);
    state._poops.push(q);
    return q;
  }
  function placeAtVent(q, ent) {
    const f = Math.max(0.2, fishSizeFrac(ent.sp, fishAgeOf(ent.key, 0)));
    const lenN = f * ent.sp.sizeCm / q.tw;
    const face = ent.facing < 0 ? -1 : 1;
    q.face = face;
    q.nx = ent.nx + (ent.jx || 0) - face * lenN * 0.2;   // the vent: under the belly, just ahead of the anal fin
    q.ny = ent.ny + lenN * (q.tw / q.th) * 0.15;
  }
  // a string still hanging from a fish is put back at the vent after the fish has moved this frame, so it never trails a frame behind
  // (on the wrong side for one frame when the fish turns)
  function syncHeldPoops() {
    const fl = state._floorNy ?? 1;
    (state._poops || []).forEach(q => {
      if (!q.ent) return;
      placeAtVent(q, q.ent);
      q.ny = Math.max(surfNy() + 0.01, Math.min(fl - terrainNy(q.nx) - 0.004, q.ny));
      q.rot = q.face * (0.55 + Math.sin(q.ent.phase * 0.7 + q.seed) * 0.25);
    });
  }
  function updatePoops(dt, floorNy) {
    if (!state._poops) state._poops = [];
    const P = state._poops;
    if (!state.previewDays && state.entities.length) {
      const lit = state.computed.isLightActuallyOn;
      state.entities.forEach(ent => {
        const sp = ent.sp;
        if (ent.ny < surfNy() + 0.02 || ent.alpha === 0) return;   // basking on the dock or hidden in a cave
        if (ent.gut > 0) {
          ent.digest -= dt * (lit ? 1 : 0.6);
          if (ent.digest <= 0 && P.length < 60) { spawnPoop(ent, true); ent.gut--; ent.digest = ent.gut ? 900 + Math.random() * 1800 : 0; }
          return;
        }
        // between meals now and then too, by size and how messy the species is
        const f = fishSizeFrac(sp, fishAgeOf(ent.key, 0));
        const rate = (1 / 10800) * wasteMult(sp) * Math.sqrt(Math.max(0.3, f * sp.sizeCm / 5));
        if (P.length < 40 && Math.random() < rate * dt * (lit ? 1 : 0.5)) spawnPoop(ent, false);
      });
    }
    P.forEach(q => {
      if (q.ent) {                       // still hanging from the fish
        if (!state.entities.includes(q.ent) || q.ent.ny < surfNy() + 0.02) q.ent = null;
        else {
          q.hold -= dt; q.grow = Math.min(1, q.grow + dt / 90);
          placeAtVent(q, q.ent);
          q.ny = Math.max(surfNy() + 0.01, Math.min(floorNy - terrainNy(q.nx) - 0.004, q.ny));
          q.rot = q.face * (0.55 + Math.sin(q.ent.phase * 0.7 + q.seed) * 0.25);   // trails back and sways with the swimming
          if (q.hold <= 0) { q.ent = null; q.grow = 1; }
          return;
        }
      }
      if (q.ny < floorNy - terrainNy(q.nx) - 0.006) {
        const fw = SJ.flowAt(q.nx, q.ny);
        q.ny = Math.min(floorNy - terrainNy(q.nx) - 0.004, q.ny + (q.vy + fw.vy * 0.0016) * dt);
        q.nx += (Math.sin(performance.now() * 0.002 + q.seed) * 0.00012 + fw.vx * 0.0016) * dt;
        q.rot += (Math.sin(performance.now() * 0.003 + q.seed) * 0.004 - q.rot * 0.01) * dt;
        if (q.nx < 0.01 || q.nx > 0.99) { q.nx = Math.max(0.01, Math.min(0.99, q.nx)); }
      } else {                           // on the bottom: lies there a while, then works into the mulm
        q.ny = Math.min(q.ny, floorNy - terrainNy(q.nx) - 0.004); q.settled = true;
        q.rot += (Math.PI / 2 * (q.seed > 3 ? 1 : -1) - q.rot) * 0.05 * dt;   // strings lie down flat
        q.life -= 0.0011 * dt;
      }
    });
    state._poops = P.filter(q => q.life > 0 && q.ny > 0);
  }
  // shrimp & snails pick over fresh droppings on the bottom
  function nearestPoop(ent, range) {
    let best = null, bd = range;
    (state._poops || []).forEach(q => {
      if (!q.settled || (q.by && q.by !== ent.key)) return;
      const d = Math.hypot(q.nx - ent.nx, q.ny - ent.ny);
      if (d < bd) { bd = d; best = q; }
    });
    return best;
  }
  function drawPoops(ctx, tank, hanging = false) {
    const P = state._poops; if (!P || !P.length) return;
    P.forEach(q => {
      if (!!q.ent !== hanging) return;   // ones still hanging from a fish are drawn over it
      const r = Math.max(1.1, q.cm / q.tw * tank.w) * (q.ent ? 0.35 + 0.65 * q.grow : 1);   // real size against the tank
      const x = tank.x + q.nx * tank.w, y = tank.y + q.ny * tank.h;
      ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, q.life * 1.6)) * 0.88;
      ctx.translate(x, y); ctx.rotate(q.rot); ctx.fillStyle = q.col; ctx.strokeStyle = q.col;
      if (q.kind === 'string') {          // a thin string; anchored at the top while it still hangs from the fish
        const top = q.ent ? 0 : -r * 0.5;
        ctx.lineCap = 'round'; ctx.lineWidth = Math.max(0.9, r * 0.16);
        ctx.beginPath(); ctx.moveTo(0, top); ctx.bezierCurveTo(r * 0.18, top + r * 0.35, -r * 0.18, top + r * 0.65, r * 0.05, top + r); ctx.stroke();
      } else if (q.kind === 'blob') {
        ctx.beginPath(); ctx.ellipse(0, 0, r * 0.5, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(r * 0.38, r * 0.12, r * 0.26, r * 0.18, 0.4, 0, Math.PI * 2); ctx.fill();
      } else if (q.kind === 'pellets') {
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse((i - 1) * r * 0.4, (i % 2) * r * 0.2, Math.max(0.7, r * 0.2), Math.max(0.5, r * 0.13), 0.5, 0, Math.PI * 2); ctx.fill(); }
      } else { ctx.beginPath(); ctx.arc(0, 0, Math.max(0.7, r * 0.3), 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    });
  }
  // ---- mulm on the substrate: drawn from the detritus level, collecting toward the corners and behind the hardscape
  const DET_SEED = (() => { let x = 7654321; const r = () => ((x = (x * 16807) % 2147483647) / 2147483647); return Array.from({ length: 180 }, () => [r(), r(), r(), r()]); })();
  function drawDetritus(ctx, tank) {
    const D = state.detritus || 0;
    if (D < 2) return;
    const k = Math.min(1, D / 100);
    const bare = getSubstrate().id === 'bare';
    const top = bare ? tank.y + tank.h - 3 : tank.y + ((state._floorNy ?? 0.9) - 0.008) * tank.h;
    const band = bare ? 3 : Math.min(7, tank.h * 0.02);
    const sc = Math.max(0.8, tank.w / 600);
    ctx.save();
    if (D > 25) {   // a brown film over the substrate once it gets dirty (follows sloped/mounded terrain)
      ctx.fillStyle = `rgba(122, 96, 58, ${Math.min(0.45, (D - 25) / 120)})`;
      if (!bare && terrainOn()) {
        const segs = 32;
        ctx.beginPath();
        for (let i = 0; i <= segs; i++) {
          const u = i / segs, y0 = top - 1 - terrainNy(u) * tank.h;
          if (i === 0) ctx.moveTo(tank.x, y0); else ctx.lineTo(tank.x + u * tank.w, y0);
        }
        for (let i = segs; i >= 0; i--) {
          const u = i / segs, y1 = top + band - terrainNy(u) * tank.h;
          ctx.lineTo(tank.x + u * tank.w, y1);
        }
        ctx.closePath(); ctx.fill();
      } else {
        ctx.fillRect(tank.x, top - 1, tank.w, band + 1);
      }
    }
    const n = Math.round(DET_SEED.length * Math.min(1, k * 1.6));
    for (let i = 0; i < n; i++) {
      const [rx, ry, rs, rc] = DET_SEED[i];
      const u = rc < 0.4 ? rx : (rx < 0.5 ? Math.pow(rx * 2, 1.9) * 0.5 : 1 - Math.pow((1 - rx) * 2, 1.9) * 0.5);   // most of it ends up along the walls
      const x = tank.x + 2 + u * (tank.w - 4);
      const y = top - 1.5 - (bare ? 0 : terrainNy(u) * tank.h) + ry * band;
      const r = (0.9 + rs * 1.8) * sc * (0.7 + k * 0.6);
      ctx.fillStyle = rc > 0.75 ? 'rgba(104, 112, 58, 0.8)' : `rgba(${118 + Math.round(rs * 34)}, ${90 + Math.round(rs * 24)}, ${52 + Math.round(rs * 14)}, 0.85)`;
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.3, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function updateEntities(dt) {
    const env = benthicEnv();
    const floorNy = env.floor;
    const hasBenthic = state.entities.some(e => {
      const h = habitOf(e.sp);
      return h && h !== 'ambush' && !(h === 'lurker' && env.lit) && e.sp.id !== 'sh_kr_mussel';
    });

    state.pellets.forEach(p => {
      const fl = floorNy - terrainNy(p.nx);   // sinks onto the mound where there is one
      if (p.ny < fl - 0.01) {
        p.ny += p.vy * dt;
        p.nx += Math.sin(performance.now() * 0.004 + p.ny * 20) * 0.0003 * dt;
      } else p.ny = fl;
    });

    state.particles.forEach(pt => {
      pt.nx += pt.vx * dt;
      pt.ny += pt.vy * dt;
      pt.vy += 0.00007 * dt;
      pt.life -= 0.02 * dt;
    });
    state.particles = state.particles.filter(pt => pt.life > 0 && pt.ny < floorNy + 0.01);
    updatePoops(dt, state._floorNy ?? floorNy);   // droppings rest on top of the sand, they don't sink in like a burrowing loach

    state.entities.forEach(ent => {
      const sp = ent.sp;
      ent.habit = habitOf(sp);
      const stl = SJ.swimStyle(sp);
      // photo-real multi-layer guppies beat livelier; single-frame fish sprites get a crisp natural 1.25x beat; sick fish slow down
      const rs = SJ.REAL_FX && SJ.REAL_SPRITES[sp.id];
      const rk = rs ? state.fishSick?.[ent.key] : null;
      const rl = rs ? (rk ? 0.35 + 0.45 * (1 - Math.min(1, rk.sev || 0)) : (rs.m?.single ? (stl ? 1.25 : 1.0) : 1.6)) : 1;
      ent.phase += 0.09 * dt * rl * (ent.phaseRate ?? 1) * (ent.wiggle ?? 1) * (stl ? stl.beat * ((rl > 1 ? 0.8 : 0.55) + 0.9 * Math.min(1.4, ent._sn || 0)) : 1);
      if (ent.habit) {
        updateBenthic(ent, env, dt);
        if (sp.cat !== 'turtle' && sp.shape !== 'turtle') {   // only turtles leave the water (to bask): everything else stays under the water line
          const wTop = surfNy() + 0.015;
          if (ent.ny < wTop) ent.ny = wTop;
          if (ent.ty < wTop) ent.ty = wTop;
        }
        if (terrainOn() && sp.id !== 'sh_kr_mussel') {   // on a mound / terrace: walk over the ground, never through it
          const g = env.floorAt(ent.nx);
          if (ent.ny > g || (ent.surface === 'floor' && ent.ny > g - 0.015)) ent.ny = g;
        }
        return;
      }
      ent.alpha = 1;
      ent.squash = 1;
      ent.phaseRate = 1;
      const nightSlow = env.lit ? 1 : 0.45;

      let targetPellet = null;
      let minDist = 0.35;
      state.pellets.forEach(p => {
        if (hasBenthic && p.ny >= floorNy - 0.03) return;   // sunk food is left to the bottom dwellers
        const d = Math.hypot(p.nx - ent.nx, p.ny - ent.ny);
        if (d < minDist) { minDist = d; targetPellet = p; }
      });

      if (targetPellet) {
        const desired = Math.atan2(targetPellet.ny - ent.ny, targetPellet.nx - ent.nx);
        const diff = Math.atan2(Math.sin(desired - ent.angle), Math.cos(desired - ent.angle));
        ent.angV = (ent.angV || 0) + (Math.max(-0.12, Math.min(0.12, diff * 0.16)) - (ent.angV || 0)) * Math.min(1, 0.28 * dt);
        ent.angle += ent.angV * dt;
        if (minDist < 0.025) {
          const idx = state.pellets.indexOf(targetPellet);
          if (idx >= 0) { state.pellets.splice(idx, 1); eatFood(ent); }
        }
      } else {
        // organic wandering: continuous dual-harmonic S-curves, smooth angular inertia, and anticipatory soft boundary arcs
        const gt = SJ.swimGait(sp);
        if (ent.wP == null) {
          ent.wP = Math.random() * 60; ent.wP2 = Math.random() * 60;
          ent.angV = 0; ent.curvBias = (Math.random() - 0.5) * 0.01;
          ent.gv = 1; ent.gG = 1; ent.gT = 60 + Math.random() * 200;
          ent.hT = Math.cos(ent.angle) >= 0 ? 0 : Math.PI; ent.wT = 40 + Math.random() * 110;
        }
        ent.wP += 0.018 * dt; ent.wP2 += 0.011 * dt; ent.wT -= dt;
        const setHeadingPitch = (right, pitch) => {
          const cl = Math.max(-0.68, Math.min(0.68, pitch));
          ent.hT = right ? cl : Math.PI - cl;
        };
        const newHeading = (flipP) => {
          const back = Math.random() < flipP, right = (Math.cos(ent.hT) >= 0) !== back;
          const pitch = (Math.random() - 0.5) * (Math.random() < 0.35 ? 1.15 : 0.55) * gt.turn;
          setHeadingPitch(right, pitch);
          ent.curvBias = (Math.random() - 0.5) * 0.012 * gt.turn;
          ent.wT = (55 + Math.random() * 165) / gt.turn;
        };
        if (ent.wT <= 0) newHeading(0.28);
        // continuous gentle heading meander so fish trace smooth arcs & S-curves rather than rigid lines
        {
          const right = Math.cos(ent.hT) >= 0;
          let curPitch = right ? Math.atan2(Math.sin(ent.hT), Math.max(1e-5, Math.cos(ent.hT))) : Math.atan2(Math.sin(ent.hT), Math.max(1e-5, -Math.cos(ent.hT)));
          const drift = (Math.sin(ent.wP * 1.15) * 0.0085 + Math.cos(ent.wP2 * 0.78) * 0.0055 + (ent.curvBias || 0)) * gt.turn * dt;
          curPitch = Math.max(-0.66, Math.min(0.66, curPitch + drift));
          ent.hT = right ? curPitch : Math.PI - curPitch;
        }
        // soft anticipatory boundary fields: smoothly curve into wide graceful arcs well before touching glass, surface, or substrate
        {
          const c = Math.cos(ent.hT), sn = Math.sin(ent.hT);
          const top = surfNy() + 0.08, bot = floorNy - terrainNy(ent.nx) - 0.06, midY = (top + bot) * 0.5;
          if ((ent.nx < 0.22 && c < 0) || (ent.nx > 0.78 && c > 0)) {
            const awayRight = ent.nx < 0.5;
            const bow = (midY - ent.ny) * 1.15 + (Math.random() - 0.5) * 0.38;
            setHeadingPitch(awayRight, bow);
            ent.wT = Math.max(ent.wT, 55 / gt.turn);
          }
          if (ent.ny < top + 0.09 && sn < 0.08) {
            const push = Math.min(1, (top + 0.09 - ent.ny) / 0.09);
            setHeadingPitch(Math.cos(ent.hT) >= 0, 0.16 + 0.34 * push);
          } else if (ent.ny > bot - 0.09 && sn > -0.08) {
            const push = Math.min(1, (ent.ny - (bot - 0.09)) / 0.09);
            setHeadingPitch(Math.cos(ent.hT) >= 0, -(0.16 + 0.34 * push));
          }
        }
        // smooth angular velocity inertia: arcs ease gently in and out instead of snapping on a fixed radius
        {
          const d = Math.atan2(Math.sin(ent.hT - ent.angle), Math.cos(ent.hT - ent.angle));
          const lim = 0.048 * gt.turn;
          const meander = (Math.sin(ent.wP * 1.65) * 0.0075 + Math.sin(ent.wP2 * 0.95) * 0.0045) * gt.turn;
          const wantV = Math.max(-lim, Math.min(lim, d * 0.068 + meander));
          ent.angV = (ent.angV || 0) + (wantV - (ent.angV || 0)) * Math.min(1, 0.14 * dt);
          ent.angle += ent.angV * dt;
          ent._turnSlow = 1 - 0.42 * Math.min(1, Math.abs(d) / 1.35 + Math.abs(ent.angV) * 4.5);
        }
        // pace: mostly cruising, sometimes hanging about, sometimes a short dart
        ent.gT -= dt;
        if (ent.gT <= 0) { const r = Math.random();
          if (r < gt.idle) { ent.gG = 0.18 + Math.random() * 0.2; ent.gT = 85 + Math.random() * 190; }
          else if (r < gt.idle + gt.dart) { ent.gG = (gt.slow ? 1.2 : 1.65) + Math.random() * (gt.slow ? 0.2 : 0.45); ent.gT = 18 + Math.random() * 30; }
          else { ent.gG = 0.76 + Math.random() * 0.42; ent.gT = 110 + Math.random() * 240; } }
        ent.gv += (ent.gG - ent.gv) * Math.min(1, (ent.gG > ent.gv ? 0.09 : 0.032) * dt);
        if (sp.schooling) {
          let avgSin = 0, avgCos = 0, neighbors = 0;
          state.entities.forEach(other => {
            if (other !== ent && other.sp.id === sp.id && Math.hypot(other.nx - ent.nx, other.ny - ent.ny) < 0.16) {
              avgSin += Math.sin(other.angle);
              avgCos += Math.cos(other.angle);
              neighbors++;
            }
          });
          if (neighbors > 0) {
            const av = Math.atan2(avgSin / neighbors, avgCos / neighbors);
            ent.angle += Math.sin(av - ent.angle) * 0.028 * dt;
            ent.hT += Math.sin(av - ent.hT) * 0.036 * dt;
          }
        }
      }

      // in the pump's stream: stream fish turn to face it (rheotaxis), gentle-water fish turn away, everyone gets pushed a little
      const fw = SJ.flowAt(ent.nx, ent.ny);
      if (fw.s > 0.03) {
        const pref = sp.flowPref === 'high' ? 1 : (sp.flowPref === 'low' ? -1 : 0);
        if (!targetPellet) {
          const up = Math.atan2(-fw.vy, -fw.vx);
          if (pref > 0) ent.angle += Math.sin(up - ent.angle) * 0.065 * Math.min(1, fw.s) * dt;
          else if (pref < 0) { const w = fw.src || state._wave || ent; ent.angle += Math.sin(Math.atan2(ent.ny - w.ny, ent.nx - w.nx) + (Math.random() < 0.5 ? 0.8 : -0.8) - ent.angle) * 0.038 * dt; }
        }
      } else if (sp.flowPref === 'high' && state._wave && Math.random() < 0.003 * dt) {
        const w = state._wave;   // stream fish drift back toward the current now and then
        ent.hT = Math.atan2(w.ny + w.dy * 0.15 - ent.ny, w.nx + w.dx * 0.2 - ent.nx);
      }
      const spdMult = speciesSpeedMult(sp);
      const susc = sp.flowPref === 'high' ? 0.35 : (sp.flowPref === 'low' ? 1 : 0.6);
      const glide = 0.84 + 0.16 * Math.sin((ent.wP || 0) * 1.4) + 0.16 * Math.sin(ent.phase);
      const sk = state.fishSick?.[ent.key];
      const spd = ent.speed * spdMult * (targetPellet ? 1.15 : nightSlow * (ent.gv ?? 1) * (ent._turnSlow ?? 1)) * (sk ? 1 - 0.55 * Math.min(1, sk.sev) : 1);   // sick fish hang about and swim slowly
      const bobScale = Math.max(0.42, Math.min(1.15, spdMult));
      const vx = Math.cos(ent.angle) * spd * glide * dt;
      const vy = Math.sin(ent.angle) * spd * 0.72 * glide * dt + (Math.sin((ent.wP || 0) * 1.15) * 0.00046 + Math.sin(ent.phase * 0.6) * 0.00022) * bobScale * dt;
      ent.nx += vx + fw.vx * 0.0011 * susc * dt;
      ent.ny += vy + fw.vy * 0.0011 * susc * dt;
      if (ent.nx < 0.07) { ent.nx = 0.07; ent.angle = Math.atan2(Math.sin(ent.angle), Math.abs(Math.cos(ent.angle))); ent.angV = 0; }
      else if (ent.nx > 0.93) { ent.nx = 0.93; ent.angle = Math.atan2(Math.sin(ent.angle), -Math.abs(Math.cos(ent.angle))); ent.angV = 0; }
      const minY = surfNy() + 0.04, maxY = Math.max(minY, floorNy - terrainNy(ent.nx) - 0.04);
      if (ent.ny < minY) { ent.ny = minY; ent.angle = Math.atan2(Math.abs(Math.sin(ent.angle)), Math.cos(ent.angle)); ent.angV *= 0.4; }
      else if (ent.ny > maxY) { ent.ny = maxY; ent.angle = Math.atan2(-Math.abs(Math.sin(ent.angle)), Math.cos(ent.angle)); ent.angV *= 0.4; }
      if (Math.abs(vx) > 0.00018) ent.facing = vx >= 0 ? 1 : -1;
      // nose follows the curved direction of travel smoothly: pitches up on climbs, dips gently on dives
      const pitch = Math.max(-0.42, Math.min(0.42, Math.atan2(vy * 0.95, Math.abs(vx) + 0.0003)));
      ent.tilt = (ent.tilt || 0) + (pitch - (ent.tilt || 0)) * Math.min(1, 0.09 * dt);
    });
  }


  Object.assign(SJ, {
    undoStockEvents, undoEvent, clearFloor, PHOTO_LEN, tankHours, lightHourAt, tankClock, localTZ, syncPhoto, realTimeTick, setFast, anchorHour, simStepHours, canSicken, isShrimpOnlyTank, effectiveBreedCap, addEvent, trackStockEvents, evSnap, renderEvents, markSetup, reanchorClock, catchUpRealTime, advanceSimulationHours, recordChemPoint, renderChemChartHTML, doWaterChange, doWaterChange50, scrapeAlgae, feedFish, speciesSpeedMult, syncEntitiesWithStock, compactSpecies, removeIndividual, addIndividual, sexCounts, sexOf, breedRule, BREED_MODE_NAME, breedBlockers, gestDays, sickName, tankStress, sickCount, drawSickMarks, sexTraits, sexDiffers, sexHintText, sexLook, drawSexMarks, drawCrustMarks, WOOD_ANCHOR, CAVE_IDS, BELLY_LIFT, SUB_SHAPES, terrainProfile, terrainOn, terrainNy, floorNyAt, groundSinkN, syncHeldPoops, drawPoops, drawDetritus, updateEntities
  });
})(typeof window !== 'undefined' ? (window.__SJ = window.__SJ || {}) : (globalThis.__SJ = globalThis.__SJ || {}));
