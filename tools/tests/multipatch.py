import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70]); s = s.replace(a, b)

# --- selection bar: the group form
rep("""        bar.parentElement?.classList.toggle('has-sel', !!(it || fsp));
""", """        bar.parentElement?.classList.toggle('has-sel', !!(it || fsp));
        if (state._multi) {   // ☑ several things picked to move together
          state.groupUids = (state.groupUids || []).filter(u => findPlacedItem(u));
          if (!state.groupUids.length || !state.groupUids.includes(state.selectedUid)) { state._multi = false; state.groupUids = []; }   // emptied, or something else was picked elsewhere
          else {
            const n = state.groupUids.length;
            bar.parentElement?.classList.add('has-sel');
            bar.hidden = false;
            bar.innerHTML = `
              <span class="sel-name sel-multi"><span class="sel-txt"><span class="sel-l1">☑ ${L(`${n}개 선택`, `${n} selected`, `${n}個を選択`)}</span><small class="sel-l2">${L('탭: 추가·빼기 · 끌기: 같이 이동', 'Tap: add / remove · Drag: move together', 'タップ: 追加・解除 · ドラッグ: まとめて移動')}</small></span></span>
              <button type="button" class="sel-btn danger" data-sel-act="mdel" title="${L('선택한 것 모두 삭제', 'Remove all selected', '選択したものをすべて削除')}">🗑</button>
              <button type="button" class="sel-btn sel-done" data-sel-act="mdone">✓ ${L('완료', 'Done', '完了')}</button>`;
            return;
          }
        }
""")
rep("""            <button type="button" class="sel-btn" data-sel-act="dup" """, """            <button type="button" class="sel-btn" data-sel-act="multi" title="${L('여러 개 선택해서 같이 옮기기', 'Select several and move them together', '複数選んでまとめて動かす')}">☑</button>
            <button type="button" class="sel-btn" data-sel-act="dup" """)
# --- clicks
rep("""      function handleSelectionBarClick(e) {
""", """      function endMultiSelect() { state._multi = false; state.groupUids = []; state._grpDrag = null; }
      function handleSelectionBarClick(e) {
        if (state._multi) {
          const mact = e.target.closest('[data-sel-act]')?.dataset.selAct;
          if (mact === 'mdone') { endMultiSelect(); renderSelectionBar(); }
          else if (mact === 'mdel') {
            const G = new Set(state.groupUids), n = G.size;
            historyCheckpoint();
            state.plantItems.filter(x => G.has(x.uid)).forEach(x => { state.plantCounts[x.id] = Math.max(0, (state.plantCounts[x.id] || 0) - 1); });
            state.plantItems = state.plantItems.filter(x => !G.has(x.uid));
            state.hardscapeItems = state.hardscapeItems.filter(x => !G.has(x.uid));
            state.selectedUid = null; endMultiSelect();
            recalcAndRenderAll(true); historyCheckpoint();
            showToast(L(`🗑 ${n}개를 뺐어요 · ↶로 되돌리기`, `🗑 Removed ${n} · ↶ to undo`, `🗑 ${n}個を外しました · ↶で元に戻す`));
          }
          return;
        }
""")
rep("""        if (act === 'dup') { duplicatePlaced(it, kind); return; }
""", """        if (act === 'dup') { duplicatePlaced(it, kind); return; }
        if (act === 'multi') {
          state._multi = true; state.groupUids = [it.uid]; state._selSwap = null; state._selLayer = false;
          renderSelectionBar();
          showToast(L('☑ 같이 옮길 것을 수조에서 탭해 추가하세요', '☑ Tap more things in the tank to add them', '☑ 一緒に動かすものを水槽でタップして追加'));
          return;
        }
""")
# --- drawing: every member gets a teal dashed box (no rotate knob while a group is picked)
rep("""        drawNewFlash(ctx);
        if (!state.selectedUid) return;
""", """        drawNewFlash(ctx);
        if (state._multi) {
          const z = state.zoom || 1;
          (state.groupUids || []).forEach(uid => {
            const b = (state._itemBounds || []).find(x => x.uid === uid);
            if (!b) return;
            ctx.save();
            if (b.rot) { ctx.translate(b.pivotX, b.pivotY); ctx.rotate(b.rot); ctx.translate(-b.pivotX, -b.pivotY); }
            ctx.fillStyle = 'rgba(94, 234, 212, 0.10)'; ctx.fillRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
            ctx.strokeStyle = '#5eead4'; ctx.lineWidth = 2 / z; ctx.setLineDash([6 / z, 4 / z]); ctx.strokeRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8);
            ctx.restore();
          });
          return;
        }
        if (!state.selectedUid) return;
""")
# --- pointer: tap adds / removes, drag moves the whole group
rep("""          // rotate knob of the current selection takes priority
          if (state.selectedUid) {
            const bd = (state._itemBounds || []).find(b => b.uid === state.selectedUid);""", """          if (state._multi) {
            state._tapCycle = null;
            const uid = findItemAt(x, y);
            if (!uid) return;
            const G = state.groupUids, was = G.includes(uid);
            if (!was) G.push(uid);
            state.selectedUid = uid;
            state._grpDrag = { uid, was, x, y, moved: 0, pt: getNormalizedPointFromEvent(e), base: G.map(u => { const it = findPlacedItem(u); return it ? { it, nx: it.nx, ny: it.ny } : null; }).filter(Boolean) };
            renderSelectionBar();
            return;
          }
          // rotate knob of the current selection takes priority
          if (state.selectedUid) {
            const bd = (state._itemBounds || []).find(b => b.uid === state.selectedUid);""")
rep("""          if (state.rotatingUid) {
            if (e.cancelable) e.preventDefault();
            const it = findPlacedItem(state.rotatingUid);""", """          if (state._grpDrag) {
            if (e.cancelable) e.preventDefault();
            const g = state._grpDrag, q = getCanvasXY(e), pt = getNormalizedPointFromEvent(e);
            g.moved = Math.max(g.moved, Math.hypot(q.x - g.x, q.y - g.y));
            if (g.moved < 4) return;
            // one shift for all, stopped where the first member would leave the tank
            let dx = pt.nx - g.pt.nx, dy = pt.ny - g.pt.ny;
            g.base.forEach(b => { dx = Math.max(Math.min(0.06, b.nx) - b.nx, Math.min(Math.max(0.94, b.nx) - b.nx, dx)); dy = Math.max(Math.min(0.10, b.ny) - b.ny, Math.min(Math.max(0.97, b.ny) - b.ny, dy)); });
            g.base.forEach(b => { b.it.nx = b.nx + dx; b.it.ny = b.ny + dy; });
            return;
          }
          if (state.rotatingUid) {
            if (e.cancelable) e.preventDefault();
            const it = findPlacedItem(state.rotatingUid);""")
rep("""          setTimeout(historyCheckpoint, 0);
          if (state.rotatingUid) {
            state.rotatingUid = null;""", """          if (state._grpDrag) {
            const g = state._grpDrag; state._grpDrag = null;
            if (g.moved < 4) {
              if (g.was) {   // a tap on a member takes it out again
                state.groupUids = state.groupUids.filter(u => u !== g.uid);
                state.selectedUid = state.groupUids[state.groupUids.length - 1] || g.uid;
                if (!state.groupUids.length) endMultiSelect();
              }
            } else { g.base.forEach(b => { b.it.nx = Math.round(b.it.nx * 1000) / 1000; b.it.ny = Math.round(b.it.ny * 1000) / 1000; }); setTimeout(historyCheckpoint, 0); }
            renderSelectionBar();
            return;
          }
          setTimeout(historyCheckpoint, 0);
          if (state.rotatingUid) {
            state.rotatingUid = null;""")
rep("""    .sel-swap { flex: 1 1 100%;""", """    .sel-bar .sel-multi { flex: 1 1 auto; }
    .sel-bar .sel-done { flex: 0 0 auto !important; padding: 0 12px; white-space: nowrap; font-weight: 800; border-color: #2dd4bf; color: #99f6e4; }
    .sel-bar:has(.sel-multi) { border-color: rgba(94, 234, 212, 0.7); }
    .sel-bar:has(.sel-multi) .sel-btn.danger { flex: 0 0 44px !important; }
    :root[data-theme="light"] .sel-bar .sel-done { color: #0f766e; }
    .sel-swap { flex: 1 1 100%;""")
open(p, 'w', encoding='utf-8').write(s)
