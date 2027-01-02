// app/features/care.js — Sujoda real-tank care notebook, water-test sparklines & RFC 5545 .ics export
(function (SJ) {
  'use strict';
  const { state, L, showToast } = SJ;

  // ---- 📒 care notebook for the visitor's REAL tank: kept on this device under its own key, so applying a setup never touches it
  const CARE_KEY = 'aq_care';
  let _careSlotId = 'default';
  function careStorageKey(slotId = _careSlotId) {
    return (!slotId || slotId === 'default') ? CARE_KEY : `${CARE_KEY}_${String(slotId).replace(/[^A-Za-z0-9_-]/g, '')}`;
  }
  function getCareSlot() { return _careSlotId; }
  function setCareSlot(slotId) {
    _careSlotId = (!slotId || slotId === 'default') ? 'default' : String(slotId);
    renderCare({ clearForm: true });
  }
  const CARE_TASKS = [
    { k: 'wc', icon: '💧', name: () => L('환수', 'Water change', '水換え'), every: 7, opts: [3, 5, 7, 10, 14, 21] },
    { k: 'filter', icon: '🧰', name: () => L('여과기 청소', 'Filter cleaning', 'フィルター掃除'), every: 30, opts: [14, 21, 28, 30, 45, 60, 90] },
    { k: 'fert', icon: '🧪', name: () => L('액비 투여', 'Liquid fertilizer', '液肥投与'), every: 3, opts: [1, 2, 3, 5, 7, 14] },
    { k: 'trim', icon: '✂️', name: () => L('수초 트리밍', 'Plant trimming', '水草トリミング'), every: 14, opts: [7, 14, 21, 30, 45] }
  ];
  const MAX_CARE = 1000, KEEP_CARE = 1020;   // new entries stop at the first; the second leaves room for undoing a deletion
  function careLoad(slotId = _careSlotId) {
    try {
      const o = JSON.parse(localStorage.getItem(careStorageKey(slotId)) || 'null');
      if (o && Array.isArray(o.log)) {
        const ev = {};
        if (o.every && typeof o.every === 'object') {
          for (const [k, v] of Object.entries(o.every)) {
            const n = Number(v);
            if (Number.isFinite(n) && n >= 1 && n <= 365) ev[k] = n;
          }
        }
        return { log: o.log.filter(e => e && typeof e.d === 'string' && typeof e.k === 'string').slice(0, KEEP_CARE), every: ev };
      }
    } catch (_) {}
    return { log: [], every: {} };
  }
  function careSave(c, slotId = _careSlotId) {
    try { localStorage.setItem(careStorageKey(slotId), JSON.stringify(c)); return true; } catch (_) {
      showToast?.(SJ.saveFailText(L('⚠️ 브라우저 저장 공간이 가득 차서 저장하지 못했어요. [내 어항 슬롯]에서 탐어 사진을 정리하거나 JSON 백업을 이용해 주세요', '⚠️ Browser storage is full — could not save. Clear field photos in Tank Slots or export a JSON backup.', '⚠️ 保存容量がいっぱいで保存できませんでした。水槽スロットで写真を整理するかJSONバックアップをご利用ください'), state.lang), 'warn');
      return false;
    }
  }
  const careToday = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const careMd = (ymd) => { const s = String(ymd || ''); return (s.slice(0, 4) === careToday().slice(0, 4) ? s.slice(5) : s).replace(/-/g, '/'); };   // another year's date keeps its year
  const careDays = (a, b) => Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / 86400000);
  function careAddDays(ymd, days) {
    const dt = new Date(Date.parse(ymd + 'T12:00:00') + days * 86400000);
    return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  }
  function careStatus(c, task) {
    const store = (c && typeof c === 'object') ? c : careLoad();
    const every = Number(store.every?.[task.k]) || task.every, last = (Array.isArray(store.log) ? store.log : []).find(e => e.k === task.k);
    if (!last) return { every, last: null };
    const ago = Math.max(0, careDays(last.d, careToday())), left = every - ago;
    return { every, last: last.d, ago, left, tone: left < 0 ? 'late' : left <= 1 ? 'due' : 'ok',
      chip: left < 0 ? L(`${-left}일 지남`, `${-left} d overdue`, `${-left}日超過`) : left === 0 ? L('오늘 할 날', 'due today', '今日が予定日') : L(`${left}일 남음`, `${left} d left`, `あと${left}日`) };
  }
  function careSlotTankData(slotId = _careSlotId) {
    if (typeof SJ.slotsLoad !== 'function') return null;
    const st = SJ.slotsLoad();
    if (!slotId || slotId === 'default') {
      // When a saved slot is currently active on screen, the standalone Main tank (default) tab
      // must NOT borrow the active saved slot's livestock/specs — fall back to neutral default baseline.
      if (st.activeId) return { tankPresetId: 'tank60', substrateId: 'aqua_soil', substrateDepthCm: 4, selectedFilterIds: [], stockCounts: {} };
      return null;
    }
    if (st.activeId === slotId) return null; // active slot is already loaded on screen
    const hit = st.slots.find(s => s.id === slotId);
    return hit && hit.data ? hit.data : null;
  }
  // a suggested interval from the tank laid out on screen (or the selected slot's saved tank) — unified with buildTankCarePlan
  function careSuggest(k) {
    if (k !== 'wc' && k !== 'filter') return null;
    const slotData = careSlotTankData();
    const plan = typeof SJ.buildTankCarePlan === 'function' ? SJ.buildTankCarePlan(slotData) : null;
    let p = 0;
    if (slotData) {
      const sc = slotData.stockCounts || {};
      const hasStock = Object.values(sc).some(n => Number(n) > 0);
      if (!hasStock || !plan) return null;
      p = plan.stockPct;
    } else {
      p = SJ.isTankEmpty() ? 0 : Number((state.computed || {}).stockingPctAdult);
    }
    if (!(p > 0)) return null;
    const every = plan
      ? (k === 'wc' ? plan.wcDays : plan.filterDays)
      : (k === 'wc' ? (p > 100 ? 3 : p > 80 ? 5 : p > 40 ? 7 : 10) : (p > 100 ? 21 : p > 50 ? 30 : 45));
    if (!(every >= 1)) return null;
    return { pct: Math.round(p), every };
  }
  function careMetricTargets() {
    const slotData = careSlotTankData();
    const sc = slotData ? (slotData.stockCounts || {}) : (state.stockCounts || {});
    const stocked = Object.entries(sc).filter(([, n]) => n > 0)
      .map(([id]) => (SJ.SPECIES || []).find(s => s.id === id)).filter(Boolean);
    let phLo = 6.5, phHi = 7.5, tLo = 22, tHi = 26;
    if (stocked.length) {
      const pL = Math.max(...stocked.map(s => s.ph[0])), pH = Math.min(...stocked.map(s => s.ph[1]));
      if (pL <= pH) { phLo = pL; phHi = pH; }
      const tpL = Math.max(...stocked.map(s => s.temp[0])), tpH = Math.min(...stocked.map(s => s.temp[1]));
      if (tpL <= tpH) { tLo = tpL; tHi = tpH; }
    }
    const sep = state.lang === 'en' ? '–' : '~';
    return {
      ph: { lo: phLo, hi: phHi, txt: `${phLo}${sep}${phHi}` },
      nh3: { lo: 0, hi: 0.05, txt: '≤0.05ppm' },
      no2: { lo: 0, hi: 0.05, txt: '≤0.05ppm' },
      no3: { lo: 0, hi: 20, txt: '≤20ppm' },
      tds: { lo: 80, hi: 300, txt: `80${sep}300` },
      temp: { lo: tLo, hi: tHi, txt: state.lang === 'en' ? `${Math.round(tLo * 9 / 5 + 32)}–${Math.round(tHi * 9 / 5 + 32)}°F` : `${tLo}~${tHi}°C` }
    };
  }
  function buildCareSparklines(log) {
    const tg = careMetricTargets();
    const metrics = [
      { key: 'ph', label: 'pH', unit: '', color: '#38bdf8', ref: tg.ph },
      { key: 'nh3', label: 'NH₃', unit: 'ppm', color: '#f87171', ref: tg.nh3 },
      { key: 'no2', label: 'NO₂', unit: 'ppm', color: '#fb923c', ref: tg.no2 },
      { key: 'no3', label: 'NO₃', unit: 'ppm', color: '#f59e0b', ref: tg.no3 },
      { key: 'tds', label: 'TDS', unit: 'ppm', color: '#a78bfa', ref: tg.tds },
      { key: 'temp', label: L('수온', 'Temp', '水温'), unit: '°C', color: '#34d399', ref: tg.temp }
    ];
    const cards = [];
    for (const m of metrics) {
      const pts = log.filter(e => typeof e[m.key] === 'number' && Number.isFinite(e[m.key])).slice(0, 14).reverse();
      if (pts.length < 2) continue;
      const vals = pts.map(p => p[m.key]);
      const mn = Math.min(...vals, m.ref.lo), mx = Math.max(...vals, m.ref.hi), span = Math.max(0.1, mx - mn);
      const W = 120, H = 28;
      const yOf = (v) => (H - ((v - mn) / span) * (H - 4) - 2);
      const poly = vals.map((v, i) => `${(i / (vals.length - 1) * W).toFixed(1)},${yOf(v).toFixed(1)}`).join(' ');
      const bandTop = yOf(m.ref.hi), bandBot = yOf(m.ref.lo), bandH = Math.max(1.5, bandBot - bandTop);
      const last = vals[vals.length - 1];
      const ok = last >= m.ref.lo && last <= m.ref.hi;
      const statusTxt = ok ? L('안정', 'OK', '良好') : (last > m.ref.hi ? L('높음', 'High', '高め') : L('낮음', 'Low', '低め'));
      const valDisp = (m.key === 'temp' && state.lang === 'en') ? `${(last * 9 / 5 + 32).toFixed(1)}°F` : `${last}${m.unit}`;
      cards.push(`<div class="care-spark ${ok ? 'ok' : 'warn'}"><div class="care-spark-head"><span>${m.label}</span><b>${valDisp}</b></div><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><rect x="0" y="${bandTop.toFixed(1)}" width="${W}" height="${bandH.toFixed(1)}" fill="${m.color}" fill-opacity="0.14"/><line x1="0" y1="${bandTop.toFixed(1)}" x2="${W}" y2="${bandTop.toFixed(1)}" stroke="${m.color}" stroke-opacity="0.45" stroke-dasharray="2 2" stroke-width="1"/><polyline fill="none" stroke="${m.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${poly}"/></svg><div class="care-spark-ref"><span>${L('권장', 'Target', '目安')} ${m.ref.txt}</span><b class="${ok ? 'ok' : 'warn'}">${statusTxt}</b></div></div>`);
    }
    return cards.length ? `<div class="care-spark-wrap">${cards.join('')}</div>` : '';
  }
  function buildCareIcs(c = careLoad(), tankLabel = '', slotId = _careSlotId) {
    const today = careToday();
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sujoda//Aquarium Care//EN', 'CALSCALE:GREGORIAN'];
    const tag = tankLabel ? `${L('수조다', 'Sujoda', 'スジョダ')} · ${tankLabel}` : L('수조다', 'Sujoda', 'スジョダ');
    const uidScope = String(slotId || 'default').replace(/[^A-Za-z0-9_-]/g, '') || 'default';
    const tasksToExport = CARE_TASKS.filter((task, idx) => idx < 2 || (c && ((c.every && c.every[task.k]) || (Array.isArray(c.log) && c.log.some(e => e.k === task.k)))));
    const icsEsc = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
    for (const task of tasksToExport) {
      const st = careStatus(c, task);
      const rawNext = st.last ? careAddDays(st.last, st.every) : careAddDays(today, st.every);
      const nextYmd = rawNext < today ? today : rawNext;
      const dtStart = nextYmd.replace(/-/g, '') + 'T090000';
      const dtEnd = nextYmd.replace(/-/g, '') + 'T093000';
      const title = icsEsc(`[${tag}] ${task.icon} ${task.name()}`);
      const desc = icsEsc(L('수조다 실제 어항 관리 수첩에서 생성된 반복 일정 (https://sujoda.kr)', 'Recurring schedule from Sujoda Care Notebook (https://sujoda.kr)', 'スジョダお世話ノートから作成された定期予定 (https://sujoda.kr)'));
      lines.push(
        'BEGIN:VEVENT',
        `UID:sujoda-${uidScope}-${task.k}@sujoda.kr`,
        `SEQUENCE:${Math.floor(Date.now() / 1000)}`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${dtStart}`,
        `DTEND:${dtEnd}`,
        `RRULE:FREQ=DAILY;INTERVAL=${st.every}`,
        `SUMMARY:${title}`,
        `DESCRIPTION:${desc}`,
        'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, 'END:VALARM',
        'END:VEVENT'
      );
    }
    lines.push('END:VCALENDAR');
    // RFC 5545 §3.1: fold lines longer than 75 UTF-8 octets with CRLF + single SPACE
    const foldIcs = (ln) => {
      const enc = typeof TextEncoder === 'function' ? new TextEncoder() : null;
      const bLen = (ch) => (enc ? enc.encode(ch).length : unescape(encodeURIComponent(ch)).length);
      if (bLen(ln) <= 75) return ln;
      const out = [];
      let cur = '', bytes = 0, limit = 75;
      for (const ch of Array.from(ln)) {
        const w = bLen(ch);
        if (bytes + w > limit && cur) { out.push(cur); cur = ' ' + ch; bytes = 1 + w; limit = 75; }
        else { cur += ch; bytes += w; }
      }
      if (cur) out.push(cur);
      return out.join('\r\n');
    };
    return lines.map(foldIcs).join('\r\n') + '\r\n';
  }
  function getCareOverdueSummary() {
    const slots = typeof SJ.slotsLoad === 'function' ? SJ.slotsLoad().slots : [];
    const targets = [{ id: 'default', name: L('기본 어항', 'Main tank', 'メイン水槽') }, ...slots.map(s => ({ id: s.id, name: s.name }))];
    const late = [], due = [], lateSlots = new Set();
    for (const tg of targets) {
      const c = careLoad(tg.id);
      for (const task of CARE_TASKS) {
        const st = careStatus(c, task);
        if (!st.last) continue;
        if (st.left < 0) {
          late.push({ slotId: tg.id, slotName: tg.name, task, days: -st.left });
          lateSlots.add(tg.id);
        } else if (st.left === 0) {
          due.push({ slotId: tg.id, slotName: tg.name, task });
        }
      }
    }
    late.sort((a, b) => b.days - a.days);
    return { late, due, lateSlots };
  }
  let _careEditIdx = -1;
  let _carePrevLang = null;
  function renderCare(opts = {}) {
    const el = document.getElementById('careCard'); if (!el) return;
    if (typeof opts.editIdx === 'number') _careEditIdx = opts.editIdx;
    else if (opts.clearForm) _careEditIdx = -1;
    const planOpen = !!el.querySelector?.('.care-plan-fold')?.open;
    const preserve = opts.clearForm ? null : {
      lang: _carePrevLang || state.lang,
      vals: Object.fromEntries(['carePh', 'careNo3', 'careTds', 'careTemp', 'careNh3', 'careNo2', 'careKind', 'careDate', 'careNote']
        .map(id => [id, document.getElementById(id)?.value]).filter(([, v]) => v !== undefined))
    };
    _carePrevLang = state.lang;
    const esc = (t) => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    const slots = typeof SJ.slotsLoad === 'function' ? SJ.slotsLoad().slots : [];
    if (_careSlotId !== 'default' && !slots.some(s => s.id === _careSlotId)) _careSlotId = 'default';
    const curSlot = slots.find(s => s.id === _careSlotId) || null;
    const ov = getCareOverdueSummary();
    el.classList.toggle('care-has-late', ov.late.length > 0);
    el.classList.toggle('care-has-due', !ov.late.length && ov.due.length > 0);
    const tabsHTML = slots.length ? `<div class="care-tabs" role="tablist" aria-label="${L('어항별 수첩 선택', 'Select tank notebook', '水槽別ノート選択')}">
      <button type="button" role="tab" aria-selected="${_careSlotId === 'default'}" class="q-chip ${_careSlotId === 'default' ? 'on' : ''}" data-care-slot="default">🏠 ${L('기본 어항', 'Main tank', 'メイン水槽')}${ov.lateSlots.has('default') ? '<i class="care-dot" aria-hidden="true"></i>' : ''}</button>
      ${slots.map(s => `<button type="button" role="tab" aria-selected="${_careSlotId === s.id}" class="q-chip ${_careSlotId === s.id ? 'on' : ''}" data-care-slot="${esc(s.id)}">🐠 ${esc(s.name)}${ov.lateSlots.has(s.id) ? '<i class="care-dot" aria-hidden="true"></i>' : ''}</button>`).join('')}
    </div>` : '';
    const c = careLoad();
    const st = CARE_TASKS.map(t => [t, careStatus(c, t)]);
    const ago = (n) => n === 0 ? L('오늘', 'today', '今日') : L(`${n}일 전`, `${n} d ago`, `${n}日前`);
    const ovTag = (item) => slots.length ? `[${esc(item.slotName)}] ` : '';
    const ovBadge = ov.late.length
      ? `<span class="care-alert-pill late">🔴 ${ovTag(ov.late[0])}${ov.late[0].task.name()} ${L(`D+${ov.late[0].days} 지남`, `${ov.late[0].days}d overdue`, `${ov.late[0].days}日超過`)}${ov.late.length > 1 ? ` +${ov.late.length - 1}` : ''}</span>`
      : ov.due.length
        ? `<span class="care-alert-pill due">🟡 ${ovTag(ov.due[0])}${L('오늘', 'Due today:', '本日予定:')} ${ov.due[0].task.name()}${ov.due.length > 1 ? ` +${ov.due.length - 1}` : ''}</span>`
        : '';
    const sum = ovBadge || (st.some(([, x]) => x.last) ? st.filter(([, x]) => x.last).slice(0, 2).map(([t, x]) => `<span class="care-chip ${x.tone}">${t.icon} ${x.chip}</span>`).join('') : L('환수·청소·수질 기록하고 다음 할 날 알림받기', 'log water changes & tests, see what is due', '水換え・掃除・水質を記録して予定を確認'));
    const kindName = { wc: L('💧 환수', '💧 Water change', '💧 水換え'), filter: L('🧰 여과기 청소', '🧰 Filter cleaning', '🧰 フィルター掃除'), fert: L('🧪 액비 투여', '🧪 Liquid fert', '🧪 液肥投与'), trim: L('✂️ 수초 트리밍', '✂️ Trimming', '✂️ トリミング'), note: '📝' };
    const tg = careMetricTargets();
    const fmtMetric = (lbl, val, ref, critical = false) => {
      const bad = val < ref.lo || val > ref.hi;
      if (!bad) return lbl;
      const cls = critical || (ref.hi > 0 && val >= ref.hi * 2) ? 'care-val-bad' : 'care-val-warn';
      return `<b class="${cls}">${lbl} ⚠️</b>`;
    };
    const fmtEntry = (e) => {
      const nums = [];
      if (Number.isFinite(e.nh3)) nums.push(fmtMetric(`NH₃ ${e.nh3}`, e.nh3, tg.nh3, e.nh3 > 0.05));
      if (Number.isFinite(e.no2)) nums.push(fmtMetric(`NO₂ ${e.no2}`, e.no2, tg.no2, e.no2 > 0.05));
      if (Number.isFinite(e.ph)) nums.push(fmtMetric(`pH ${e.ph}`, e.ph, tg.ph));
      if (Number.isFinite(e.no3)) nums.push(fmtMetric(`NO₃ ${e.no3}`, e.no3, tg.no3, e.no3 >= 40));
      if (Number.isFinite(e.tds)) nums.push(fmtMetric(`TDS ${e.tds}`, e.tds, tg.tds));
      if (Number.isFinite(e.temp)) nums.push(fmtMetric(typeof SJ.fmtTemp === 'function' ? SJ.fmtTemp(e.temp) : `${e.temp}°C`, e.temp, tg.temp));
      const head = e.k !== 'note' ? (kindName[e.k] || esc(e.k)) : '';
      const detail = [nums.length ? `🧪 ${nums.join(' · ')}` : '', e.v ? esc(e.v) : ''].filter(Boolean).join(' — ');
      if (head && detail) return `${head} · ${detail}`;
      return head || detail || '📝';
    };
    // notes written while this tank was in no slot yet stay in the main notebook when other slots exist: say so instead of showing an empty one
    const looseN = curSlot && !c.log.length && SJ.slotsLoad().activeId === curSlot.id ? careLoad('default').log.length : 0;
    const shown = el.dataset.all === '1' ? c.log : c.log.slice(0, 6);
    const sparks = buildCareSparklines(c.log);
    const slotData = careSlotTankData();
    const plan = typeof SJ.buildTankCarePlan === 'function' ? SJ.buildTankCarePlan(slotData) : null;
    const planHTML = plan ? `<details class="care-plan-fold"${planOpen ? ' open' : ''}>
      <summary>📋 ${L('내 어항 맞춤 물잡이 · 주간 관리 처방전', 'Tailored Cycling Roadmap & Weekly Care Plan', '水槽別 立ち上げ＆週間ケア処方箋')}</summary>
      <div class="care-plan-body">
        <div class="care-plan-grid">
          <div><span>💧 ${L('권장 환수', 'Water change', '推奨換水')}</span><b>${L(`매 ${plan.wcDays}일 · ${plan.wcPct}% (약 ${SJ.fmtVol ? SJ.fmtVol(plan.wcL) : plan.wcL + 'L'})`, `Every ${plan.wcDays}d · ${plan.wcPct}% · ≈ ${SJ.fmtVol ? SJ.fmtVol(plan.wcL) : plan.wcL + 'L'}`, `${plan.wcDays}日毎・${plan.wcPct}%（約${plan.wcL}L）`)}</b></div>
          <div><span>🧰 ${L('여과기 세척', 'Filter rinse', 'ろ過掃除')}</span><b>${plan.filterDays > 0 ? L(`${plan.filterDays}일마다`, `Every ${plan.filterDays}d`, `${plan.filterDays}日毎`) : `<button type="button" class="pb-lnk" data-care-go-filter="1">${L('여과기 설치 후 설정 ›', 'Add a filter first ›', 'ろ過器を設置 ›')}</button>`}</b></div>
        </div>
        <div class="care-plan-line">🍽️ <b>${L('먹이 조합', 'Feeding mix', 'エサ構成')}:</b> ${plan.feedItems.map(esc).join(' + ')}</div>
        <div class="care-plan-line">🧰 ${esc(plan.filterTip)}</div>
        <div class="care-road">
          ${plan.roadmap.map(step => `<div class="care-road-step"><span class="care-road-day">${esc(step.day)}</span><div><b>${esc(step.title)}</b><p>${esc(step.desc)}</p></div></div>`).join('')}
        </div>
        <button type="button" class="care-btn care-plan-apply" data-care-apply-plan="1">✅ ${L('권장 환수·여과 주기를 내 수첩에 바로 적용', 'Apply recommended schedule to my notebook', '推奨スケジュールをノートに適用')}</button>
      </div>
    </details>` : '';
    const todayStr = careToday();
    const isEn = state.lang === 'en';
    el.innerHTML = `<summary><b>${L('📒 실제 어항 관리 수첩', '📒 Care notebook for your real tank', '📒 実際の水槽のお世話ノート')}${curSlot ? ` · ${esc(curSlot.name)}` : ''}</b><span class="care-sum">${sum}</span></summary>
      <div class="care-body">
        ${tabsHTML}
        ${looseN ? `<div class="care-note care-move">${L(`🏠 기본 어항 수첩에 기록 ${looseN}건이 있어요. 저장하기 전에 이 어항에서 적은 거라면 옮겨 올 수 있어요.`, `🏠 The Main tank notebook holds ${looseN} ${looseN === 1 ? 'entry' : 'entries'}. If you wrote ${looseN === 1 ? 'it' : 'them'} for this tank before saving it, you can move ${looseN === 1 ? 'it' : 'them'} here.`, `🏠 メイン水槽のノートに記録が${looseN}件あります。保存する前にこの水槽で書いたものなら、ここへ移せます。`)} <button type="button" class="care-btn" data-care-move="1">${L('이 어항으로 옮기기', 'Move here', 'この水槽へ移す')}</button></div>` : ''}
        ${planHTML}
        <div class="care-note">${L('실제 어항에서 한 일과 수질(pH·NO₃·TDS·수온)을 기록하면 다음 할 날과 추이를 보여드려요. 이 기기에만 저장되고 추천 세팅을 바꿔도 지워지지 않아요.', 'Log maintenance and water tests (pH, NO₃, TDS, temp) to see due dates and trends. Saved locally; switching layouts never erases it.', '実際の水槽のお世話や水質（pH・NO₃・TDS・水温）を記録すると予定日と推移を表示します。端末に保存され設定変更でも消えません。')}</div>
        ${st.map(([t, x]) => { const doneToday = x.last === todayStr; const opts = t.opts.includes(x.every) ? t.opts : [...t.opts, x.every].sort((a, b) => a - b); return `<div class="care-row ${x.tone === 'late' ? 'is-late' : (x.tone === 'due' ? 'is-due' : '')}" data-care-task="${t.k}"><b>${t.icon} ${t.name()}</b><button type="button" class="care-btn${doneToday ? ' ok' : ''}" data-care-done="${t.k}">${doneToday ? L('✓ 오늘 완료', '✓ Done today', '✓ 今日完了') : L('오늘 했어요', 'Done today', '今日やりました')}</button>
          <div class="care-last">${x.last ? `<span>${L('마지막', 'Last', '前回')}: ${ago(x.ago)} (${careMd(x.last)})</span><span class="care-chip ${x.tone}">${x.chip}</span>` : `<span>${L('아직 기록이 없어요', 'No record yet', 'まだ記録がありません')}</span>`}
            <label>${L('주기', 'Every', '間隔')} <select data-care-every="${t.k}">${opts.map(n => `<option value="${n}" ${n === x.every ? 'selected' : ''}>${L(`${n}일`, `${n} d`, `${n}日`)}</option>`).join('')}</select></label></div>
          ${(() => { const g = careSuggest(t.k); return g && g.every !== x.every ? `<div class="care-sug" data-care-sug-row="${t.k}">💡 ${L(`이 어항 기준(성어 수용률 ${g.pct}%) ${g.every}일마다를 추천해요`, `Based on this tank (${g.pct}% stocked when grown), every ${g.every} d is suggested`, `この水槽基準（成長時収容率${g.pct}%）${g.every}日ごとがおすすめです`)} <button type="button" class="care-btn" data-care-sug="${t.k}" data-v="${g.every}">${L('적용', 'Use', '適用')}</button></div>` : ''; })()}</div>`; }).join('')}
        ${sparks}
        <form data-care-form="1">
          <div class="care-water-grid">
            <input id="carePh" type="number" inputmode="decimal" step="any" min="4" max="10" placeholder="pH" aria-label="pH">
            <input id="careNo3" type="number" inputmode="decimal" step="any" min="0" max="200" placeholder="NO₃ ppm" aria-label="NO3">
            <input id="careTds" type="number" inputmode="decimal" step="any" min="0" max="2000" placeholder="TDS ppm" aria-label="TDS">
            <input id="careTemp" type="number" inputmode="decimal" step="any" min="${isEn ? 41 : 5}" max="${isEn ? 104 : 40}" placeholder="${isEn ? 'Temp °F' : L('수온 °C', 'Temp °F', '水温 °C')}" aria-label="Temp">
            <input id="careNh3" type="number" inputmode="decimal" step="any" min="0" max="10" placeholder="NH₃ ppm" aria-label="NH3">
            <input id="careNo2" type="number" inputmode="decimal" step="any" min="0" max="10" placeholder="NO₂ ppm" aria-label="NO2">
          </div>
          <div class="care-add" style="margin-top:6px;"><select id="careKind" aria-label="${L('기록 종류', 'Entry type', '記録の種類')}"><option value="note">📝 ${L('수질·메모', 'Test / Note', '水質・メモ')}</option><option value="wc">💧 ${L('환수', 'Water change', '水換え')}</option><option value="filter">🧰 ${L('여과기 청소', 'Filter clean', 'ろ過掃除')}</option><option value="fert">🧪 ${L('액비', 'Fert', '液肥')}</option><option value="trim">✂️ ${L('트리밍', 'Trim', 'トリミング')}</option></select><input id="careDate" type="date" value="${todayStr}" max="${todayStr}" aria-label="${L('기록 날짜', 'Log date', '記録日')}"><input id="careNote" type="text" maxlength="80" placeholder="${L('메모 (선택 · 예: 환수 30%, 모스 트리밍)', 'Note (optional · e.g. 30% WC)', 'メモ（任意・例: 30%換水）')}" aria-label="${L('메모', 'Note', 'メモ')}"><button type="submit" class="care-btn">${_careEditIdx >= 0 ? L('수정 저장', 'Update', '更新') : L('기록', 'Add', '記録')}</button>${_careEditIdx >= 0 ? `<button type="button" class="care-btn" data-care-edit-cancel="1">${L('취소', 'Cancel', 'キャンセル')}</button>` : ''}</div>
        </form>
        ${c.log.length ? `<div class="care-log">${shown.map((e) => { const idx = c.log.indexOf(e); return `<div${_careEditIdx === idx ? ' class="care-editing"' : ''}><time>${esc(careMd(e.d))}</time><span>${fmtEntry(e)}</span><button type="button" data-care-edit="${idx}" aria-label="${L('수정', 'Edit', '編集')}" title="${L('수정', 'Edit', '編集')}">✏️</button><button type="button" data-care-del="${idx}" aria-label="${L('삭제', 'Delete', '削除')}">✕</button></div>`; }).join('')}</div>` : ''}
        ${c.log.length > 6 ? (el.dataset.all !== '1' ? `<button type="button" class="care-btn" data-care-all="1" style="justify-self:start">${L(`기록 ${c.log.length}개 모두 보기`, `Show all ${c.log.length} entries`, `記録${c.log.length}件をすべて表示`)}</button>` : `<button type="button" class="care-btn" data-care-all="0" style="justify-self:start">${L('최근 6개만 보기', 'Show fewer', '最新6件のみ表示')}</button>`) : ''}
        <div class="care-ics-bar"><span>📅 ${L('환수·여과기 청소 반복 알림을 폰 캘린더에 등록', 'Add recurring water-change & filter reminders to your calendar', '水換え・掃除の定期リマインダーをカレンダーに登録')}</span><button type="button" class="care-btn" data-care-ics="1">📅 ${L('캘린더(.ics)', 'Calendar (.ics)', 'カレンダー(.ics)')}</button></div>
      </div>`;
    if (preserve && preserve.vals) {
      Object.entries(preserve.vals).forEach(([id, v]) => {
        const inp = document.getElementById(id);
        if (!inp || v === '') return;
        if (id === 'careTemp' && preserve.lang !== state.lang) {
          const n = Number(v);
          if (Number.isFinite(n)) {
            if (preserve.lang !== 'en' && state.lang === 'en') inp.value = String(Math.round((n * 9 / 5 + 32) * 10) / 10);
            else if (preserve.lang === 'en' && state.lang !== 'en') inp.value = String(Math.round(((n - 32) * 5 / 9) * 10) / 10);
            else inp.value = v;
            return;
          }
        }
        inp.value = v;
      });
    }
  }
  // the page may stay open for days (an installed app is seldom closed): when the day has changed, count and date from today again
  let _careDay = careToday(), _careOld = false;
  function careNewDay() {
    const now = careToday(), was = _careDay;
    if (now !== was) {
      _careDay = now; _careOld = true;
      const d = document.getElementById('careDate'); if (d) { d.max = now; if (_careEditIdx < 0 && d.value === was) d.value = now; }   // a date chosen by hand stays
      SJ.findNewDay?.(was, now);
    }
    if (!_careOld) return;
    const at = document.activeElement;
    if (at && /^(INPUT|SELECT)$/.test(at.tagName) && document.getElementById('careCard')?.contains(at)) return;   // being typed in: drawn again a little later
    _careOld = false; renderCare();
  }
  // the notebook was written to in another window: show it as it is now, since entries are deleted and corrected by their place in the list
  function careOtherWindow(e) {
    if (e.key === 'aq_tank_slots') {
      SJ.updateSlotsButton?.();
      let was = null; try { was = JSON.parse(e.oldValue).activeId; } catch (_) {}
      const now = SJ.slotsLoad?.().activeId || 'default';
      if ((was || 'default') === _careSlotId && now !== _careSlotId) {   // another tank was opened there, and this window shows it too: its notebook comes along, unless something is being written in this one
        if (_careEditIdx < 0 && !document.getElementById('careNote')?.value.trim()) { setCareSlot(now); return; }
      }
      renderCare(); return;
    }
    if (e.key !== careStorageKey()) return;
    if (_careEditIdx >= 0) {   // the entry being corrected may have moved, or be gone
      let was = null; try { was = JSON.stringify(JSON.parse(e.oldValue).log[_careEditIdx]); } catch (_) {}
      const at = was ? careLoad().log.findIndex(x => JSON.stringify(x) === was) : -1;
      if (at < 0) { renderCare({ clearForm: true }); showToast?.(L('ℹ️ 고치던 기록이 다른 창에서 바뀌어 수정을 멈췄어요', 'ℹ️ The entry you were editing was changed in another window, so editing stopped', 'ℹ️ 編集中の記録が別のウィンドウで変更されたため、編集を中止しました'), 'note'); return; }
      _careEditIdx = at;
    }
    renderCare();
  }
  function initCare() {
    const el = document.getElementById('careCard'); if (!el) return;
    document.addEventListener('visibilitychange', () => { if (!document.hidden) careNewDay(); });
    setInterval(careNewDay, 60000);
    window.addEventListener('storage', careOtherWindow);
    if (typeof SJ.slotsLoad === 'function') {
      const st = SJ.slotsLoad();
      if (st.activeId && st.slots.some(s => s.id === st.activeId)) _careSlotId = st.activeId;
    }
    const add = (entry, slotId = _careSlotId, clearForm = false) => {
      const c = careLoad(slotId);
      if (c.log.length >= MAX_CARE) { showToast?.(L(`⚠️ 관리 수첩은 ${MAX_CARE}개까지 저장돼요. 오래된 기록을 지운 뒤 다시 적어 주세요`, `⚠️ The care notebook holds ${MAX_CARE} entries. Delete an old one, then log again`, `⚠️ お世話ノートは${MAX_CARE}件までです。古い記録を削除してからもう一度記録してください`), 'warn'); return false; }
      c.log.unshift(entry);
      c.log.sort((a, b) => String(b.d || '').localeCompare(String(a.d || '')));
      const wasEditing = slotId === _careSlotId && _careEditIdx >= 0;
      if (wasEditing) _careEditIdx = -1;
      const saved = careSave(c, slotId);
      if (saved) renderCare({ clearForm: clearForm || wasEditing });
      return saved;
    };
    SJ.careQuickLog = (kind, note) => {
      const k = ['note', 'wc', 'filter', 'fert', 'trim'].includes(kind) ? kind : 'wc';
      const st = typeof SJ.slotsLoad === 'function' ? SJ.slotsLoad() : { activeId: null, slots: [] };
      const targetSlot = st.activeId || _careSlotId || 'default';
      _careSlotId = targetSlot;
      const hitSlot = st.slots.find(s => s.id === targetSlot);
      const cleanNote = note ? SJ.noTags(note).slice(0, 80) : '';
      const today = careToday();
      const existing = careLoad(targetSlot);
      if (existing.log.some(x => x.d === today && x.k === k && (x.v || '') === cleanNote)) {
        showToast?.(L('오늘은 이미 같은 내용으로 기록했어요', 'Already logged today', '今日はすでに同じ内容で記録済みです'));
        return false;
      }
      const entry = { d: today, k };
      if (cleanNote) entry.v = cleanNote;
      const ok = add(entry, targetSlot);
      return ok ? { ok: true, slotId: targetSlot, date: today, tankName: hitSlot ? hitSlot.name : L('기본 어항', 'Main tank', 'メイン水槽') } : false;
    };
    el.addEventListener('click', (e) => {
      const sw = e.target.closest('[data-care-slot]');
      if (sw) { _careEditIdx = -1; setCareSlot(sw.dataset.careSlot); return; }
      if (e.target.closest('[data-care-move]')) {
        const to = _careSlotId, from = careLoad('default'), cur = careLoad(to);
        if (to === 'default' || !from.log.length || cur.log.length) { renderCare(); return; }
        if (!careSave({ log: from.log, every: { ...from.every, ...cur.every } }, to)) return;
        careSave({ log: [], every: {} }, 'default');
        renderCare();
        showToast(L(`📒 기록 ${from.log.length}건을 이 어항으로 옮겼어요`, `📒 Moved ${from.log.length} ${from.log.length === 1 ? 'entry' : 'entries'} to this tank`, `📒 記録${from.log.length}件をこの水槽へ移しました`), 'ok', {
          label: L('되돌리기', 'Undo', '元に戻す'),
          epoch: false,
          fn: () => {
            const back = new Set(from.log.map(x => JSON.stringify(x))), here = careLoad(to), def = careLoad('default');
            const log = [...def.log, ...from.log].sort((a, b) => String(b.d).localeCompare(String(a.d)));
            if (!careSave({ log, every: { ...from.every, ...def.every } }, 'default')) return;
            careSave({ log: here.log.filter(x => !back.has(JSON.stringify(x))), every: cur.every }, to);   // what was written since stays here
            _careEditIdx = -1;
            renderCare();
          }
        });
        return;
      }
      const editBtn = e.target.closest('[data-care-edit]');
      if (editBtn) {
        const idx = Number(editBtn.dataset.careEdit), c = careLoad();
        const item = c.log[idx];
        if (!item) return;
        renderCare({ clearForm: true, editIdx: idx });
        const setV = (id, v) => { const inp = document.getElementById(id); if (inp && v != null) inp.value = String(v); };
        setV('careKind', item.k || 'note');
        setV('careDate', item.d || careToday());
        setV('careNote', item.v || '');
        if (item.ph != null) setV('carePh', item.ph);
        if (item.no3 != null) setV('careNo3', item.no3);
        if (item.tds != null) setV('careTds', item.tds);
        if (item.temp != null) setV('careTemp', state.lang === 'en' ? Math.round((item.temp * 9 / 5 + 32) * 10) / 10 : item.temp);
        if (item.nh3 != null) setV('careNh3', item.nh3);
        if (item.no2 != null) setV('careNo2', item.no2);
        document.getElementById('careNote')?.focus?.();
        return;
      }
      if (e.target.closest('[data-care-edit-cancel]')) {
        _careEditIdx = -1;
        renderCare({ clearForm: true });
        return;
      }
      const done = e.target.closest('[data-care-done]'), del = e.target.closest('[data-care-del]');
      if (done) {
        const k = done.dataset.careDone, slotSnap = _careSlotId, c = careLoad(slotSnap);
        const todayStr = careToday();
        const existIdx = c.log.findIndex(x => x.k === k && x.d === todayStr);
        if (existIdx >= 0) {
          const ex = c.log[existIdx];
          const isPlain = !ex.v && ex.ph === undefined && ex.no3 === undefined && ex.tds === undefined && ex.temp === undefined && ex.nh3 === undefined && ex.no2 === undefined;
          showToast(L('오늘은 이미 기록했어요', 'Already logged today', '今日はすでに記録済みです'), '', isPlain ? {
            label: L('오늘 완료 취소', 'Undo today', '今日の完了を取消'),
            epoch: false,
            fn: () => {
              const cur = careLoad(slotSnap);
              const idx = cur.log.findIndex(x => x.k === k && x.d === todayStr && !x.v && x.ph === undefined && x.no3 === undefined && x.tds === undefined && x.temp === undefined && x.nh3 === undefined && x.no2 === undefined);
              if (idx >= 0) {
                cur.log.splice(idx, 1);
                let clearedEdit = false;
                if (slotSnap === _careSlotId && _careEditIdx >= 0) {
                  if (_careEditIdx === idx) { _careEditIdx = -1; clearedEdit = true; }
                  else if (_careEditIdx > idx) _careEditIdx--;
                }
                careSave(cur, slotSnap);
                renderCare(clearedEdit ? { clearForm: true } : undefined);
                showToast(L('↩ 오늘 완료 기록을 취소했어요', '↩ Removed today\'s log', '↩ 今日の完了記録を取り消しました'), 'ok');
              }
            }
          } : null);
          if (existIdx >= 6 && el.dataset.all !== '1') { el.dataset.all = '1'; renderCare(); }
          el.querySelector(`[data-care-edit="${existIdx}"]`)?.closest?.('div')?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
          return;
        }
        const entry = { d: todayStr, k };
        if (add(entry, slotSnap)) {
          window.sjTrack?.('care_log', { kind: k });
          showToast(L('✅ 기록했어요', '✅ Logged', '✅ 記録しました'), 'ok', {
            label: L('되돌리기', 'Undo', '元に戻す'),
            epoch: false,
            fn: () => {
              const cur = careLoad(slotSnap);
              const idx = cur.log.findIndex(x => x.k === k && x.d === entry.d && !x.v && x.ph === undefined && x.no3 === undefined && x.tds === undefined && x.temp === undefined && x.nh3 === undefined && x.no2 === undefined);
              if (idx >= 0) {
                cur.log.splice(idx, 1);
                let clearedEdit = false;
                if (slotSnap === _careSlotId && _careEditIdx >= 0) {
                  if (_careEditIdx === idx) { _careEditIdx = -1; clearedEdit = true; }
                  else if (_careEditIdx > idx) _careEditIdx--;
                }
                careSave(cur, slotSnap);
                renderCare(clearedEdit ? { clearForm: true } : undefined);
                showToast(L('↩ 기록을 취소했어요', '↩ Undid log entry', '↩ 記録を取り消しました'), 'ok');
              }
            }
          });
        }
      }
      else if (del) {
        const idx = Number(del.dataset.careDel), slotSnap = _careSlotId, c = careLoad(slotSnap);
        const removed = c.log[idx];
        if (!removed) return;
        const wasEditingThis = _careEditIdx === idx;
        if (wasEditingThis) _careEditIdx = -1;
        else if (_careEditIdx > idx) _careEditIdx--;
        c.log.splice(idx, 1); careSave(c, slotSnap); renderCare(wasEditingThis ? { clearForm: true } : undefined);
        showToast(L('🗑️ 관리 기록을 삭제했어요', '🗑️ Care entry deleted', '🗑️ 記録を削除しました'), '', {
          label: L('되돌리기', 'Undo', '元に戻す'),
          epoch: false,
          fn: () => {
            const cur = careLoad(slotSnap);
            cur.log.splice(Math.min(idx, cur.log.length), 0, removed);
            cur.log.sort((a, b) => String(b.d || '').localeCompare(String(a.d || '')));
            const wasEdit = slotSnap === _careSlotId && _careEditIdx >= 0;
            if (wasEdit) _careEditIdx = -1;
            const kept = careSave(cur, slotSnap);
            renderCare(wasEdit ? { clearForm: true } : undefined);
            if (!kept) return;   // the message about full storage stays
            showToast(L('↩ 관리 기록을 복구했어요', '↩ Care entry restored', '↩ 記録を復元しました'), 'ok');
          }
        });
      }
      else if (e.target.closest('[data-care-all]')) { el.dataset.all = e.target.closest('[data-care-all]').dataset.careAll; renderCare(); }
      else if (e.target.closest('[data-care-go-filter]')) {
        state.gearStep = 'filter';
        if (typeof SJ.openShop === 'function') SJ.openShop('layout', 'gear');
        else { state.mainTab = 'gear'; SJ.renderControlTab?.(); }
        document.getElementById('tabContent')?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
      }
      else if (e.target.closest('[data-care-sug]')) {
        const b = e.target.closest('[data-care-sug]');
        const v = Number(b.dataset.v);
        if (!Number.isFinite(v) || v < 1 || v > 365) return;
        const c = careLoad(); c.every[b.dataset.careSug] = v; careSave(c);
        window.sjTrack?.('care_suggest', { kind: b.dataset.careSug }); renderCare();
      }
      else if (e.target.closest('[data-care-apply-plan]')) {
        const plan = typeof SJ.buildTankCarePlan === 'function' ? SJ.buildTankCarePlan(careSlotTankData()) : null;
        if (!plan) return;
        const c = careLoad();
        if (plan.wcDays >= 1) c.every.wc = plan.wcDays;
        if (plan.filterDays >= 1) c.every.filter = plan.filterDays;
        if (!careSave(c)) { renderCare(); return; }
        renderCare();
        showToast(plan.filterDays >= 1
          ? L(`✅ 환수 ${plan.wcDays}일 / 여과기 ${plan.filterDays}일 주기로 수첩을 맞췄어요`, `✅ Schedule updated: WC every ${plan.wcDays}d, filter every ${plan.filterDays}d`, `✅ 換水${plan.wcDays}日・ろ過${plan.filterDays}日周期に更新しました`)
          : L(`✅ 환수 ${plan.wcDays}일 주기로 수첩을 맞췄어요 (여과기 설치 후 세척 주기도 자동 맞춰져요)`, `✅ Schedule updated: WC every ${plan.wcDays}d (install a filter to set rinse cycle)`, `✅ 換水${plan.wcDays}日周期に更新しました`), 'ok');
      }
      else if (e.target.closest('[data-care-ics]')) {
        const curSlot = (typeof SJ.slotsLoad === 'function' ? SJ.slotsLoad().slots : []).find(s => s.id === _careSlotId);
        const ics = buildCareIcs(careLoad(), curSlot ? curSlot.name : '', _careSlotId);
        const slug = curSlot ? curSlot.name.replace(/[^\w가-힣ぁ-んァ-ヶ一-龥-]+/g, '_').slice(0, 20) : '';
        if (SJ.noFilesHere?.('care')) return;
        const u = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
        const a = document.createElement('a'); a.href = u; a.download = slug ? `sujoda-care-${slug}.ics` : 'sujoda-care.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
        showToast(L('📅 캘린더 파일(.ics)을 저장했어요 — 열면 폰 캘린더에 등록돼요', '📅 Saved calendar (.ics) — open it to add reminders', '📅 カレンダーファイル(.ics)を保存しました'), 'ok');
        window.sjTrack?.('care_ics');
      }
    });
    el.addEventListener('change', (e) => { const k = e.target.dataset && e.target.dataset.careEvery; if (!k) return; const c = careLoad(); c.every[k] = Number(e.target.value); careSave(c); renderCare(); });
    el.addEventListener('toggle', () => {
      if (!el.open) return;
      const ov = getCareOverdueSummary();
      let switched = false;
      if (_careSlotId === 'default' && ov.late.length > 0 && !ov.lateSlots.has('default')) {
        _careSlotId = ov.late[0].slotId;
        _careEditIdx = -1;
        switched = true;
      }
      renderCare(switched ? { clearForm: true } : undefined);
    });   // refresh on open & auto-focus overdue slot only from default tab (never hijack an active tank slot)
    el.addEventListener('submit', (e) => {
      e.preventDefault();
      let badField = '';
      const num = (id, lo, hi, dec = 1, label = id) => {
        const raw = document.getElementById(id)?.value;
        if (raw == null || raw === '') return undefined;
        const n = Number(raw);
        if (!Number.isFinite(n) || n < lo || n > hi) { badField = `${label} (${lo}–${hi})`; return undefined; }
        const m = Math.pow(10, dec);
        return Math.round(n * m) / m;
      };
      const ph = num('carePh', 4, 10, 2, 'pH');
      const no3 = num('careNo3', 0, 200, 1, 'NO₃');
      const tds = num('careTds', 0, 2000, 0, 'TDS');
      let temp;
      if (state.lang === 'en') {
        const tf = num('careTemp', 41, 104, 1, 'Temp °F');
        if (tf !== undefined) temp = Math.round(((tf - 32) * 5 / 9) * 10) / 10;
      } else {
        temp = num('careTemp', 5, 40, 1, L('수온', 'Temp', '水温'));
      }
      const nh3 = num('careNh3', 0, 10, 2, 'NH₃');
      const no2 = num('careNo2', 0, 10, 2, 'NO₂');
      if (badField) {
        showToast(L(`⚠️ ${badField} 범위 안의 숫자를 입력해 주세요`, `⚠️ Please enter a value within ${badField}`, `⚠️ ${badField}の範囲内で入力してください`), 'warn');
        return;
      }
      const rawDate = (document.getElementById('careDate')?.value || '').trim();
      const dStr = /^\d{4}-\d{2}-\d{2}$/.test(rawDate) ? rawDate : careToday();
      if (dStr > careToday()) { showToast(L('⚠️ 아직 오지 않은 날짜예요. 날짜를 확인해 주세요', '⚠️ That date has not come yet. Please check the date', '⚠️ まだ来ていない日付です。日付を確認してください'), 'warn'); return; }
      const rawKind = (document.getElementById('careKind')?.value || 'note').trim();
      const kind = ['note', 'wc', 'filter', 'fert', 'trim'].includes(rawKind) ? rawKind : 'note';
      const v = SJ.noTags((document.getElementById('careNote')?.value || '').trim()).slice(0, 80);
      if (kind === 'note' && !v && ph === undefined && no3 === undefined && tds === undefined && temp === undefined && nh3 === undefined && no2 === undefined) {
        showToast(L('⚠️ 수질 수치나 메모를 하나 이상 입력해 주세요', '⚠️ Enter at least one water test value or a note', '⚠️ 水質数値かメモを1つ以上入力してください'), 'warn');
        return;
      }
      const entry = { d: dStr, k: kind };
      if (v) entry.v = v;
      if (ph !== undefined) entry.ph = ph;
      if (no3 !== undefined) entry.no3 = no3;
      if (tds !== undefined) entry.tds = tds;
      if (temp !== undefined) entry.temp = temp;
      if (nh3 !== undefined) entry.nh3 = nh3;
      if (no2 !== undefined) entry.no2 = no2;
      if (_careEditIdx >= 0) {
        const c = careLoad(_careSlotId);
        if (_careEditIdx < c.log.length) {
          c.log[_careEditIdx] = entry;
          c.log.sort((a, b) => String(b.d || '').localeCompare(String(a.d || '')));
          if (careSave(c, _careSlotId)) {
            _careEditIdx = -1;
            renderCare({ clearForm: true });
            showToast(L('✅ 관리 기록을 수정했어요', '✅ Care entry updated', '✅ 記録を更新しました'), 'ok');
          }
          return;
        }
        _careEditIdx = -1;
      }
      if (add(entry, _careSlotId, true)) {
        window.sjTrack?.('care_log', { kind });
        showToast(kind === 'note' ? L('✅ 수질·메모를 기록했어요', '✅ Measurement / note logged', '✅ 記録しました') : L(`✅ ${careMd(dStr)} 관리 기록을 저장했어요`, `✅ Logged for ${dStr}`, `✅ ${careMd(dStr)}の記録を保存しました`), 'ok');
      }
    });
    renderCare();
  }
  function careDataOk(care) {
    if (!care || typeof care !== 'object' || Array.isArray(care)) return false;
    const BAD = new Set(['__proto__', 'constructor', 'prototype']);
    const keys = Object.keys(care);
    if (!keys.every(k => (k === 'log' || k === 'every') && !BAD.has(k))) return false;
    if (!Array.isArray(care.log) || care.log.length > KEEP_CARE) return false;
    const DATE = /^\d{4}-\d{2}-\d{2}$/, KIND = /^(?:wc|filter|fert|trim|note)$/;
    const NUMK = new Set(['ph', 'no3', 'tds', 'temp', 'nh3', 'no2']);
    for (const e of care.log) {
      if (!e || typeof e !== 'object' || Array.isArray(e)) return false;
      const ek = Object.keys(e);
      if (!ek.every(k => (k === 'd' || k === 'k' || k === 'v' || NUMK.has(k)) && !BAD.has(k))) return false;
      if (typeof e.d !== 'string' || !DATE.test(e.d)) return false;
      if (typeof e.k !== 'string' || !KIND.test(e.k)) return false;
      if (e.v !== undefined && (typeof e.v !== 'string' || e.v.length > 120 || /[<>]/.test(e.v))) return false;
      for (const nk of NUMK) if (e[nk] !== undefined && (typeof e[nk] !== 'number' || !Number.isFinite(e[nk]))) return false;
    }
    if (care.every !== undefined) {
      if (!care.every || typeof care.every !== 'object' || Array.isArray(care.every)) return false;
      for (const [k, v] of Object.entries(care.every)) {
        if (!/^(?:wc|filter|fert|trim)$/.test(k) || BAD.has(k)) return false;
        if (typeof v !== 'number' || !Number.isFinite(v) || v < 1 || v > 365) return false;
      }
    }
    return true;
  }

  Object.assign(SJ, { careLoad, careSave, careStatus, getCareOverdueSummary, getCareSlot, setCareSlot, buildCareSparklines, buildCareIcs, renderCare, initCare, careDataOk });
})(typeof window !== 'undefined' ? (window.__SJ = window.__SJ || {}) : (globalThis.__SJ = globalThis.__SJ || {}));
