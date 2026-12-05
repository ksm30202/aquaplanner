import sys
p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf-8').read()

def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:70])
    s = s.replace(a, b)

# 1) button in the bar, before the layer button
rep("""            <button type="button" class="sel-btn ${state._selLayer ? 'active' : ''}" data-sel-act="layer\"""",
    """            <button type="button" class="sel-btn ${state._selNudge ? 'active' : ''}" data-sel-act="nudge" title="${L('조금씩 옮기기 (1cm)', 'Move a little at a time (1 cm)', '少しずつ動かす（1cm）')}">✥</button>
            <button type="button" class="sel-btn ${state._selLayer ? 'active' : ''}" data-sel-act="layer\"""")

# 2) the nudge row, before the swap row
rep("""            ${state._selSwap === it.uid ? `<span class="sel-swap\"""",
    """            ${state._selNudge ? nudgeRowHTML(it) : ''}
            ${state._selSwap === it.uid ? `<span class="sel-swap\"""")

# 3) the multi bar gets the row too
rep("""              <button type="button" class="sel-btn sel-done" data-sel-act="mdone">✓ ${L('완료', 'Done', '完了')}</button>`;""",
    """              <button type="button" class="sel-btn sel-done" data-sel-act="mdone">✓ ${L('완료', 'Done', '完了')}</button>
              ${nudgeRowHTML(null)}`;""")

# 4) functions
rep("""      function endMultiSelect() {""",
    """      // ✥ fine move: one step is 1 cm of the tank (Shift or a held button: 5 cm). Works on the one selected thing or on the whole ☑ group
      function nudgePosText(it) {
        const t = getTankDims();
        return L(`왼쪽에서 ${Math.round(it.nx * t.w)}cm · 위에서 ${Math.round(it.ny * t.h)}cm`, `${Math.round(it.nx * t.w)} cm from the left · ${Math.round(it.ny * t.h)} cm from the top`, `左から${Math.round(it.nx * t.w)}cm · 上から${Math.round(it.ny * t.h)}cm`);
      }
      function nudgeRowHTML(it) {
        const b = (dx, dy, ch, ko, en, ja) => `<button type="button" class="sel-btn" data-sel-nudge="${dx},${dy}" aria-label="${L(ko, en, ja)}" title="${L(ko, en, ja)} 1cm">${ch}</button>`;
        return `<span class="sel-nudge">${b(-1, 0, '◀', '왼쪽으로', 'Left', '左へ')}${b(0, -1, '▲', '위로', 'Up', '上へ')}${b(0, 1, '▼', '아래로', 'Down', '下へ')}${b(1, 0, '▶', '오른쪽으로', 'Right', '右へ')}<small class="sel-nudge-pos" id="selNudgePos">${it ? nudgePosText(it) : L('1cm씩 · 길게 누르면 계속', '1 cm each · hold to keep going', '1cmずつ · 長押しで連続')}</small></span>`;
      }
      function nudgeSelected(dx, dy, big) {
        const it = state.selectedUid ? findPlacedItem(state.selectedUid) : null;
        if (!it) return false;
        const t = getTankDims(), k = big ? 5 : 1;
        const list = state._multi && (state.groupUids || []).length ? state.groupUids.map(u => findPlacedItem(u)).filter(Boolean) : [it];
        let mx = dx * k / t.w, my = dy * k / t.h;
        list.forEach(b => { mx = Math.max(Math.min(0.06, b.nx) - b.nx, Math.min(Math.max(0.94, b.nx) - b.nx, mx)); my = Math.max(Math.min(0.10, b.ny) - b.ny, Math.min(Math.max(0.97, b.ny) - b.ny, my)); });
        if (Math.abs(mx) < 1e-6 && Math.abs(my) < 1e-6) return true;   // against the glass
        list.forEach(b => {
          b.nx = Math.round((b.nx + mx) * 10000) / 10000; b.ny = Math.round((b.ny + my) * 10000) / 10000;
          if (ATTACHED_PLANTS.has(b.id) && state.plantItems.includes(b)) b.fall = true;
        });
        const lab = document.getElementById('selNudgePos');
        if (lab && !state._multi) lab.textContent = nudgePosText(it);
        clearTimeout(nudgeSelected._t);
        nudgeSelected._t = setTimeout(() => { historyCheckpoint(); const cf = document.querySelector('.comp-fold'); if (cf) cf.outerHTML = renderCompHTML(); }, 500);
        return true;
      }
      function endMultiSelect() {""")

# 5) click handling: toggle + keyboard activation of an arrow button
rep("""        if (act === 'layer') { state._selLayer = !state._selLayer; if (state._selLayer) state._selSwap = null; renderSelectionBar(); return; }""",
    """        if (act === 'layer') { state._selLayer = !state._selLayer; if (state._selLayer) { state._selSwap = null; state._selNudge = false; } renderSelectionBar(); return; }
        if (act === 'nudge') { state._selNudge = !state._selNudge; if (state._selNudge) { state._selSwap = null; state._selLayer = false; } renderSelectionBar(); return; }""")
rep("""if (act === 'swap') { state._selSwap = state._selSwap === it.uid ? null : it.uid; state._selSwapScroll = 0; if (state._selSwap) state._selLayer = false;""",
    """if (act === 'swap') { state._selSwap = state._selSwap === it.uid ? null : it.uid; state._selSwapScroll = 0; if (state._selSwap) { state._selLayer = false; state._selNudge = false; }""")
rep("""      function handleSelectionBarClick(e) {
""", """      function handleSelectionBarClick(e) {
        const nb = e.target.closest('[data-sel-nudge]');
        if (nb) { if (e.detail === 0) { const [dx, dy] = nb.dataset.selNudge.split(',').map(Number); nudgeSelected(dx, dy, e.shiftKey); } return; }   // pointer presses are handled on pointerdown (hold repeats)
""")

# 6) pointer hold-repeat + arrow keys
rep("""        document.getElementById('selBar').addEventListener('click', handleSelectionBarClick);""",
    """        document.getElementById('selBar').addEventListener('click', handleSelectionBarClick);
        {
          const sb = document.getElementById('selBar');
          let hold = null;
          const stop = () => { if (hold) { clearTimeout(hold.t); clearInterval(hold.i); hold = null; } };
          sb.addEventListener('pointerdown', (e) => {
            const nb = e.target.closest('[data-sel-nudge]');
            if (!nb || (e.pointerType === 'mouse' && e.button !== 0)) return;
            e.preventDefault();
            stop();
            const [dx, dy] = nb.dataset.selNudge.split(',').map(Number), big = e.shiftKey;
            nudgeSelected(dx, dy, big);
            hold = { t: setTimeout(() => { if (hold) hold.i = setInterval(() => nudgeSelected(dx, dy, big), 70); }, 380) };
          });
          ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => sb.addEventListener(n, stop));
          window.addEventListener('blur', stop);
          document.addEventListener('keydown', (e) => {
            const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
            if (!d || e.ctrlKey || e.metaKey || e.altKey || !state.selectedUid) return;
            const ae = document.activeElement;
            if (/^(INPUT|TEXTAREA|SELECT)$/.test(ae?.tagName || '') || ae?.isContentEditable) return;
            if (document.querySelector('.modal-backdrop.open, .report-sheet:not([hidden]), .pa-sheet:not([hidden])')) return;
            if (state.view === 'shop' && !document.body.classList.contains('compact') && false) return;
            if (nudgeSelected(d[0], d[1], e.shiftKey)) e.preventDefault();
          });
        }""")

# 7) CSS
rep("""    .sel-bar:has(.sel-layer), .sel-bar:has(.sel-swap) { flex-wrap: wrap; row-gap: 4px; height: auto; }""",
    """    .sel-bar:has(.sel-layer), .sel-bar:has(.sel-swap), .sel-bar:has(.sel-nudge) { flex-wrap: wrap; row-gap: 4px; height: auto; }
    .sel-nudge { flex: 1 1 100%; display: flex; gap: 4px; align-items: center; min-width: 0; }
    .sel-nudge .sel-btn { flex: 0 0 44px; min-height: 34px; touch-action: none; user-select: none; -webkit-user-select: none; }
    .sel-nudge-pos { flex: 1 1 auto; min-width: 0; padding-left: 4px; font-weight: 600; font-size: 11px; color: #fcd34d; opacity: 0.9; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }""")
rep(""".pinned-tank-head .sel-bar .sel-btn { flex: 1 1 13%; min-height: 32px; } .pinned-tank-head .sel-bar .sel-layer .sel-btn { flex: 1 1 0; } }""",
    """.pinned-tank-head .sel-bar .sel-btn { flex: 1 1 11%; min-height: 32px; } .pinned-tank-head .sel-bar .sel-layer .sel-btn { flex: 1 1 0; } .pinned-tank-head .sel-bar .sel-nudge .sel-btn { flex: 1 1 0; max-width: 56px; } }""")
s = s.replace("            if (state.view === 'shop' && !document.body.classList.contains('compact') && false) return;\n", "")
open(p, 'w', encoding='utf-8').write(s)
print('ok')
