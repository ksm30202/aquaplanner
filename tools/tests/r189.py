# r189: care notebook for the visitor's real tank — water changes, filter cleaning, test results; tells what is due next
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a))
    s = s.replace(a, b)
rep("""      <button id="btnHomeList" type="button" class="ps-banner list-banner" data-list-open="1">""", """      <details id="careCard" class="care-card"></details>
      <button id="btnHomeList" type="button" class="ps-banner list-banner" data-list-open="1">""")
rep("    .home-stock[hidden] { display: none; }\n", """    .home-stock[hidden] { display: none; }
    .care-card { border: 1px solid rgba(56, 189, 248, 0.25); border-radius: 14px; background: rgba(13, 22, 40, 0.7); margin-bottom: 8px; font-size: 13px; color: #e2e8f0; }
    .care-card > summary { list-style: none; cursor: pointer; padding: 10px 12px; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .care-card > summary::-webkit-details-marker { display: none; }
    .care-card > summary b { font-size: 14px; }
    .care-card .care-sum { margin-left: auto; display: inline-flex; gap: 6px; flex-wrap: wrap; align-items: center; color: var(--muted); font-size: 12px; }
    .care-chip { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 12px; font-weight: 700; background: rgba(148, 163, 184, 0.18); color: #cbd5e1; white-space: nowrap; }
    .care-chip.due { background: rgba(245, 158, 11, 0.22); color: #fbbf24; }
    .care-chip.late { background: rgba(239, 68, 68, 0.22); color: #fca5a5; }
    .care-chip.ok { background: rgba(34, 197, 94, 0.18); color: #86efac; }
    .care-body { padding: 0 12px 12px; display: grid; gap: 8px; }
    .care-note { color: var(--muted); font-size: 12px; line-height: 1.45; }
    .care-row { display: grid; grid-template-columns: 1fr auto; gap: 6px 8px; align-items: center; padding: 8px 10px; border-radius: 10px; background: rgba(148, 163, 184, 0.08); }
    .care-row .care-last { grid-column: 1 / -1; color: var(--muted); font-size: 12px; display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
    .care-row select, .care-add input { font: inherit; font-size: 12px; padding: 4px 6px; border-radius: 8px; border: 1px solid rgba(148, 163, 184, 0.4); background: transparent; color: inherit; }
    .care-row select option { color: #0f172a; }
    .care-btn { font: inherit; font-size: 13px; font-weight: 700; padding: 7px 12px; border-radius: 10px; border: 1px solid rgba(45, 212, 191, 0.6); background: rgba(45, 212, 191, 0.14); color: inherit; cursor: pointer; white-space: nowrap; }
    .care-add { display: flex; gap: 6px; }
    .care-add input { flex: 1; min-width: 0; padding: 7px 8px; font-size: 13px; }
    .care-log { display: grid; gap: 3px; font-size: 12px; }
    .care-log div { display: flex; gap: 8px; align-items: baseline; }
    .care-log time { color: var(--muted); white-space: nowrap; }
    .care-log span { flex: 1; min-width: 0; overflow-wrap: anywhere; }
    .care-log button { border: 0; background: none; color: var(--muted); cursor: pointer; font-size: 13px; padding: 2px 6px; }
    :root[data-theme="light"] .care-card { border: 1px solid rgba(7, 140, 199, 0.425); background: rgba(242, 245, 251, 0.7); color: #121a24; }
    :root[data-theme="light"] .care-chip { background: rgba(71, 85, 105, 0.14); color: #334155; }
    :root[data-theme="light"] .care-chip.due { background: rgba(245, 158, 11, 0.22); color: #92400e; }
    :root[data-theme="light"] .care-chip.late { background: rgba(239, 68, 68, 0.16); color: #991b1b; }
    :root[data-theme="light"] .care-chip.ok { background: rgba(34, 197, 94, 0.18); color: #166534; }
""")
rep("      function isTankEmpty() {", """      // ---- 📒 care notebook for the visitor's REAL tank: kept on this device under its own key, so applying a setup never touches it
      const CARE_KEY = 'aq_care';
      const CARE_TASKS = [
        { k: 'wc', icon: '💧', name: () => L('환수', 'Water change', '水換え'), every: 7, opts: [3, 5, 7, 10, 14, 21] },
        { k: 'filter', icon: '🧰', name: () => L('여과기 청소', 'Filter cleaning', 'フィルター掃除'), every: 30, opts: [14, 21, 30, 45, 60, 90] }
      ];
      function careLoad() {
        try { const o = JSON.parse(localStorage.getItem(CARE_KEY) || 'null'); if (o && Array.isArray(o.log)) return { log: o.log.filter(e => e && typeof e.d === 'string' && typeof e.k === 'string').slice(0, 200), every: (o.every && typeof o.every === 'object') ? o.every : {} }; } catch (_) {}
        return { log: [], every: {} };
      }
      function careSave(c) { try { localStorage.setItem(CARE_KEY, JSON.stringify(c)); } catch (_) {} }
      const careToday = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
      const careDays = (a, b) => Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / 86400000);
      function careStatus(c, task) {
        const every = Number(c.every[task.k]) || task.every, last = c.log.find(e => e.k === task.k);
        if (!last) return { every, last: null };
        const ago = Math.max(0, careDays(last.d, careToday())), left = every - ago;
        return { every, last: last.d, ago, left, tone: left < 0 ? 'late' : left <= 1 ? 'due' : 'ok',
          chip: left < 0 ? L(`${-left}일 지남`, `${-left} d overdue`, `${-left}日超過`) : left === 0 ? L('오늘 할 날', 'due today', '今日が予定日') : L(`${left}일 남음`, `${left} d left`, `あと${left}日`) };
      }
      function renderCare() {
        const el = document.getElementById('careCard'); if (!el) return;
        const c = careLoad(), esc = (t) => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
        const st = CARE_TASKS.map(t => [t, careStatus(c, t)]);
        const ago = (n) => n === 0 ? L('오늘', 'today', '今日') : L(`${n}일 전`, `${n} d ago`, `${n}日前`);
        const sum = st.some(([, x]) => x.last) ? st.filter(([, x]) => x.last).map(([t, x]) => `<span class="care-chip ${x.tone}">${t.icon} ${x.chip}</span>`).join('') : L('환수·청소 기록하고 다음 할 날 알림받기', 'log water changes, see what is due', '水換え・掃除を記録して次の予定を確認');
        const kindName = { wc: L('💧 환수', '💧 Water change', '💧 水換え'), filter: L('🧰 여과기 청소', '🧰 Filter cleaning', '🧰 フィルター掃除'), note: '📝' };
        const shown = el.dataset.all === '1' ? c.log : c.log.slice(0, 5);
        el.innerHTML = `<summary><b>${L('📒 실제 어항 관리 수첩', '📒 Care notebook for your real tank', '📒 実際の水槽のお世話ノート')}</b><span class="care-sum">${sum}</span></summary>
          <div class="care-body">
            <div class="care-note">${L('실제 어항에서 한 일을 기록하면 다음 할 날을 알려드려요. 이 기기에만 저장되고, 추천 세팅이나 레이아웃을 바꿔도 지워지지 않아요.', 'Log what you did on your real tank and see when it is due next. Kept on this device only; applying a setup or changing the layout does not erase it.', '実際の水槽でしたことを記録すると、次の予定日が分かります。この端末だけに保存され、おすすめセットやレイアウトを変えても消えません。')}</div>
            ${st.map(([t, x]) => `<div class="care-row" data-care-task="${t.k}"><b>${t.icon} ${t.name()}</b><button type="button" class="care-btn" data-care-done="${t.k}">${L('오늘 했어요', 'Done today', '今日やりました')}</button>
              <div class="care-last">${x.last ? `<span>${L('마지막', 'Last', '前回')}: ${ago(x.ago)} (${x.last.slice(5).replace('-', '/')})</span><span class="care-chip ${x.tone}">${x.chip}</span>` : `<span>${L('아직 기록이 없어요', 'No record yet', 'まだ記録がありません')}</span>`}
                <label>${L('주기', 'Every', '間隔')} <select data-care-every="${t.k}">${t.opts.map(n => `<option value="${n}" ${n === x.every ? 'selected' : ''}>${L(`${n}일`, `${n} d`, `${n}日`)}</option>`).join('')}</select></label></div></div>`).join('')}
            <form class="care-add" data-care-form="1"><input id="careNote" type="text" maxlength="80" placeholder="${L('수질 측정·메모 (예: pH 6.8, NO₃ 10)', 'Test result or note (e.g. pH 6.8, NO₃ 10)', '水質測定・メモ（例: pH 6.8、NO₃ 10）')}" aria-label="${L('메모', 'Note', 'メモ')}"><button type="submit" class="care-btn">${L('기록', 'Add', '記録')}</button></form>
            ${c.log.length ? `<div class="care-log">${shown.map((e) => `<div><time>${esc(e.d.slice(5).replace('-', '/'))}</time><span>${e.k === 'note' ? '📝 ' + esc(e.v || '') : kindName[e.k] || esc(e.k)}</span><button type="button" data-care-del="${c.log.indexOf(e)}" aria-label="${L('삭제', 'Delete', '削除')}">✕</button></div>`).join('')}</div>` : ''}
            ${c.log.length > 5 && el.dataset.all !== '1' ? `<button type="button" class="care-btn" data-care-all="1" style="justify-self:start">${L(`기록 ${c.log.length}개 모두 보기`, `Show all ${c.log.length} entries`, `記録${c.log.length}件をすべて表示`)}</button>` : ''}
          </div>`;
      }
      function initCare() {
        const el = document.getElementById('careCard'); if (!el) return;
        const add = (k, v) => { const c = careLoad(); c.log.unshift(v ? { d: careToday(), k, v } : { d: careToday(), k }); c.log.length = Math.min(c.log.length, 200); careSave(c); renderCare(); };
        el.addEventListener('click', (e) => {
          const done = e.target.closest('[data-care-done]'), del = e.target.closest('[data-care-del]');
          if (done) { const k = done.dataset.careDone, c = careLoad(); if (c.log.some(x => x.k === k && x.d === careToday())) { showToast(L('오늘은 이미 기록했어요', 'Already logged today', '今日はすでに記録済みです')); return; } add(k); window.sjTrack?.('care_log', { kind: k }); showToast(L('✅ 기록했어요', '✅ Logged', '✅ 記録しました'), 'ok'); }
          else if (del) { const c = careLoad(); c.log.splice(Number(del.dataset.careDel), 1); careSave(c); renderCare(); }
          else if (e.target.closest('[data-care-all]')) { el.dataset.all = '1'; renderCare(); }
        });
        el.addEventListener('change', (e) => { const k = e.target.dataset && e.target.dataset.careEvery; if (!k) return; const c = careLoad(); c.every[k] = Number(e.target.value); careSave(c); renderCare(); });
        el.addEventListener('submit', (e) => { e.preventDefault(); const inp = document.getElementById('careNote'), v = (inp.value || '').trim().slice(0, 80); if (!v) return; add('note', v); window.sjTrack?.('care_log', { kind: 'note' }); });
        renderCare();
      }
      function isTankEmpty() {""")
open(R + 'index.html', 'w', encoding='utf-8').write(s); print('ok')
