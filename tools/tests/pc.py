p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)

# ---------- 1+2: time / preview exclusive; hide the home layer behind while one is open
rep("""        const toggleTimeBar = (open) => { const tb = document.getElementById('timeBar'); tb.hidden = open === undefined ? !tb.hidden : !open; updateAllDisplays(); };""",
"""        const toggleTimeBar = (open) => {
          const tb = document.getElementById('timeBar'); tb.hidden = open === undefined ? !tb.hidden : !open;
          if (!tb.hidden) { document.getElementById('previewBar').hidden = true; state.previewDays = 0; }   // one care panel at a time
          updateAllDisplays();
        };""")
rep("""          if (bar.hidden) { bar.hidden = false; renderPreviewBar(); }
          else { bar.hidden = true; state.previewDays = 0; }""","""          if (bar.hidden) { bar.hidden = false; document.getElementById('timeBar').hidden = true; renderPreviewBar(); }
          else { bar.hidden = true; state.previewDays = 0; }""")
rep("""        document.getElementById('btnTimeOpen').classList.toggle('active', !document.getElementById('timeBar').hidden);""","""        document.getElementById('btnTimeOpen').classList.toggle('active', !document.getElementById('timeBar').hidden);
        {   // while the time or preview panel is open, the home layer behind it is hidden so scrolling stays on the panel
          const open = !document.getElementById('timeBar').hidden || !document.getElementById('previewBar').hidden;
          if (document.body.classList.contains('care-panel') !== open) { document.body.classList.toggle('care-panel', open); if (open) window.scrollTo({ top: 0 }); }
        }""")
rep("""    body.in-shop .tank-actions, body.in-shop .time-bar, body.in-shop .preview-bar { display: none !important; }""","""    body.in-shop .tank-actions, body.in-shop .time-bar, body.in-shop .preview-bar { display: none !important; }
    @media (max-width: 1099px) { body.care-panel #homeView, body.care-panel .app-footer { display: none !important; } }""")

# ---------- 3: growth record
rep("""      // the moment a tank gets its first plant / decor / animal is its set-up time: Day 1 00:00
      function markSetup() {
        state.simDay = 1; state.simHour = 0;""","""      // ---- growth record: what happened in this tank, day by day (stored language-free, rendered in the report)
      function addEvent(type, o = {}) {
        if (!Array.isArray(state.events)) state.events = [];
        const n = o.n ?? 1;
        const same = state.events.slice(0, 8).find(e => e.d === state.simDay && e.type === type && e.id === o.id && e.t === o.t);
        if (same && type !== 'setup') { same.n = (same.n || 1) + n; return; }
        if (same) return;
        state.events.unshift({ d: state.simDay, h: Math.floor(state.simHour || 0), type, id: o.id, t: o.t, n });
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
      const evSnap = () => { state._evCounts = Object.fromEntries(Object.entries(state.stockCounts).filter(([, n]) => n > 0)); };
      function eventText(e) {
        const sn = (id) => { const x = SPECIES.find(s => s.id === id); return x ? loc(x.name).split(' (')[0].split('（')[0] : id; };
        const pn = (id) => { const x = PLANTS.find(s => s.id === id); return x ? loc(x.name).split(' (')[0].split('（')[0] : id; };
        const n = e.n || 1;
        switch (e.type) {
          case 'setup': return L('🏁 어항 세팅', '🏁 Tank set up', '🏁 水槽をセット');
          case 'add': return L(`➕ ${sn(e.id)} ${n}마리 들임`, `➕ Added ${n} ${sn(e.id)}`, `➕ ${sn(e.id)} ${n}匹を導入`);
          case 'remove': return L(`➖ ${sn(e.id)} ${n}마리 뺌`, `➖ Took out ${n} ${sn(e.id)}`, `➖ ${sn(e.id)} ${n}匹を外す`);
          case 'birth': return L(`🐣 ${sn(e.id)} 새끼 ${n}마리 태어남`, `🐣 ${n} baby ${sn(e.id)} born`, `🐣 ${sn(e.id)}の稚魚 ${n}匹誕生`);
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
        const sig = JSON.stringify([state.lang, E.length, E[0], show.length]);
        if (box._sig === sig) return; box._sig = sig;
        let lastD = null;
        box.innerHTML = `<div class="ev-head">📖 ${L('성장 기록', 'Growth record', '成長記録')} <small>${L('들임·탄생·성장·질병·회복·죽음', 'added · born · grown · sick · recovered · died', '導入・誕生・成長・病気・回復・死亡')}</small></div>`
          + (E.length ? show.map(e => { const head = e.d !== lastD ? `<div class="ev-day">Day ${e.d}</div>` : ''; lastD = e.d; return `${head}<div class="ev-item ev-${e.type}">${eventText(e)}</div>`; }).join('')
            + (E.length > show.length ? `<button type="button" class="sel-btn ev-more" data-ev-more="1">${L(`이전 기록 더 보기 (${E.length - show.length})`, `Show older (${E.length - show.length})`, `以前の記録 (${E.length - show.length})`)}</button>` : '')
          : `<div class="ev-empty">${L('아직 기록이 없어요. 생물을 들이고 시간이 흐르면 여기에 쌓여요.', 'Nothing yet — it fills up as you add livestock and time passes.', 'まだ記録がありません。生体を入れて時間が経つとここに記録されます。')}</div>`);
      }

      // the moment a tank gets its first plant / decor / animal is its set-up time: Day 1 00:00
      function markSetup() {
        state.simDay = 1; state.simHour = 0;
        addEvent('setup');""")
rep("""    <div id="diagList" class="diag-list"></div>
    <div id="logBox" class="log-box"></div>""","""    <div id="diagList" class="diag-list"></div>
    <div id="eventBox" class="event-box"></div>
    <div id="logBox" class="log-box"></div>""")
rep("""        renderDiagnostics();""","""        renderDiagnostics();
        renderEvents();""")
rep("""        reportSheet.addEventListener('click', (e) => { if (e.target.closest('[data-report-close]')) reportSheet.hidden = true; });""","""        reportSheet.addEventListener('click', (e) => {
          if (e.target.closest('[data-report-close]')) reportSheet.hidden = true;
          if (e.target.closest('[data-ev-more]')) { state._evShow = (state._evShow || 30) + 50; renderEvents(); }
        });""")
rep("""    .report-sheet[hidden] { display: none; }""","""    .report-sheet[hidden] { display: none; }
    .event-box { display: grid; gap: 3px; border-top: 1px solid var(--border); padding-top: 8px; font-size: 12px; }
    .event-box .ev-head { font-weight: 800; font-size: 13px; }
    .event-box .ev-head small { font-weight: 600; color: var(--muted); margin-left: 4px; font-size: 11px; }
    .event-box .ev-day { margin-top: 4px; font-weight: 800; font-size: 11px; color: #7dd3fc; }
    .event-box .ev-item { padding: 3px 8px; border-radius: 8px; background: rgba(148, 163, 184, 0.08); }
    .event-box .ev-death { background: rgba(248, 113, 113, 0.12); }
    .event-box .ev-birth, .event-box .ev-cured { background: rgba(74, 222, 128, 0.1); }
    .event-box .ev-sick { background: rgba(251, 191, 36, 0.12); }
    .event-box .ev-empty { color: var(--muted); }
    .event-box .ev-more { justify-self: start; margin-top: 4px; }""")

# hooks
rep("""      function recalcAndRenderAll(rerenderTab = false) {
        const emptyNow = isTankEmpty();""","""      function recalcAndRenderAll(rerenderTab = false) {
        trackStockEvents();
        const emptyNow = isTankEmpty();""")
rep("""        const m = {}; B.forEach(b => { m[b.sid] = (m[b.sid] || 0) + b.n; });""","""        const m = {}; B.forEach(b => { m[b.sid] = (m[b.sid] || 0) + b.n; });
        Object.entries(m).forEach(([id, n]) => addEvent('birth', { id, n })); evSnap();""")
rep("(state._sickNew = state._sickNew || []).push(sid); }","(state._sickNew = state._sickNew || []).push(sid); addEvent('sick', { id: sid, t }); }")
rep("if (cur.sev <= 0) { delete state.fishSick[key]; (state._cured = state._cured || []).push(sid); continue; }","if (cur.sev <= 0) { delete state.fishSick[key]; (state._cured = state._cured || []).push(sid); addEvent('cured', { id: sid }); continue; }")
rep("          (state._deaths = state._deaths || []).push({ sid, t });\n        });","          (state._deaths = state._deaths || []).push({ sid, t });\n          addEvent('death', { id: sid, t });\n        });\n        if (dead.length) evSnap();")
rep("""          state.plantCounts[k.id] = (state.plantCounts[k.id] || 0) + 1;
          addLog(""","""          state.plantCounts[k.id] = (state.plantCounts[k.id] || 0) + 1;
          addEvent('runner', { id: k.id });
          addLog(""")
rep("""        if (state.fishAge) Object.keys(state.fishAge).forEach(k => { if (state.fishAge[k] < 99999) state.fishAge[k] = Math.round((state.fishAge[k] + step / 24) * 100) / 100; });""","""        if (state.fishAge) Object.keys(state.fishAge).forEach(k => {
          const a0 = state.fishAge[k]; if (!(a0 < 99999)) return;
          const a1 = state.fishAge[k] = Math.round((a0 + step / 24) * 100) / 100;
          if (a0 > 1) {   // reaching full size goes into the growth record
            const sid = k.slice(0, k.lastIndexOf('_')); const sp = SPECIES.find(x => x.id === sid);
            if (sp) { const m = fishMatureDays(sp); if (a0 < m && a1 >= m) addEvent('mature', { id: sid }); }
          }
        });""")
rep("""          state.treatUntil = state.simDay + 7;""","""          state.treatUntil = state.simDay + 7;
          addEvent('treat');""")

# save / Day1 / resets
rep("fishPreg: state.fishPreg, realMode:","fishPreg: state.fishPreg, events: state.events, realMode:")
rep("""'fishSick', 'fishPreg', 'treatUntil'];""","""'fishSick', 'fishPreg', 'treatUntil', 'events'];""")
rep("""          state.fishBorn = {}; state.fishSick = {}; state.fishPreg = {}; state.treatUntil = 0;
          Object.keys""","""          state.fishBorn = {}; state.fishSick = {}; state.fishPreg = {}; state.treatUntil = 0;
          state.events = []; state._evCounts = {};   // back to set-up day: the record starts over (undo brings it back)
          Object.keys""")
rep("""            fn: () => { Object.assign(state, prev); recalcAndRenderAll(true); }
          });
        });
        document.querySelectorAll('[data-step]')""","""            fn: () => { Object.assign(state, prev); evSnap(); recalcAndRenderAll(true); }
          });
        });
        document.querySelectorAll('[data-step]')""")
rep("""        state.fishAge = {}; state.fishSex = {}; state.fishBorn = {}; state.fishSick = {}; state.fishPreg = {}; state.treatUntil = 0;""","""        state.fishAge = {}; state.fishSex = {}; state.fishBorn = {}; state.fishSick = {}; state.fishPreg = {}; state.treatUntil = 0;
        state.events = []; state._evCounts = {};""")
rep("""        state.fishSex = {}; state.fishBorn = {}; state.fishSick = {}; state.fishPreg = {}; state.treatUntil = 0;
""","""        state.fishSex = {}; state.fishBorn = {}; state.fishSick = {}; state.fishPreg = {}; state.treatUntil = 0;
        state.events = []; state._evCounts = {}; addEvent('setup');
""")
rep("""'stockCounts', 'fishAge', 'fishSex', 'fishBorn', 'fishSick', 'fishPreg', 'treatUntil',""","""'stockCounts', 'fishAge', 'fishSex', 'fishBorn', 'fishSick', 'fishPreg', 'treatUntil', 'events',""")
open(p,'w').write(s)
print('ok')
