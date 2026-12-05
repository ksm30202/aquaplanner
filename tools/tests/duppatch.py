import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70]); s = s.replace(a, b)

# fix: a swap also moves the per-kind plant count used by the catalog
rep("""        it.id = id; delete it.gr;   // the newcomer starts at planting size
""", """        if (kind !== 'hardscape') { state.plantCounts[it.id] = Math.max(0, (state.plantCounts[it.id] || 0) - 1); state.plantCounts[id] = (state.plantCounts[id] || 0) + 1; }
        it.id = id; delete it.gr;   // the newcomer starts at planting size
""")
# duplicate
rep("""      function swapPlaced(it, kind, id) {""", """      // ➕ one more of the selected item, right beside it: same size, rotation and mirror
      function duplicatePlaced(it, kind) {
        const dims = getTankDims(), wN = Math.min(0.9, getItemCm(it.id, it.size || 'M').w / dims.w), step = Math.max(0.04, wN * 0.8);
        const lo = 0.04, hi = 0.96, list = kind === 'hardscape' ? state.hardscapeItems : state.plantItems;
        const taken = (x) => list.some(o => o.id === it.id && Math.abs(o.nx - x) < step * 0.5 && Math.abs((o.ny ?? 0) - (it.ny ?? 0)) < 0.08);
        let nx = null;
        for (let k = 1; k <= 12 && nx == null; k++) for (const d of [1, -1]) { const x = it.nx + d * step * k; if (x >= lo && x <= hi && !taken(x)) { nx = x; break; } }   // nearest free spot, right first
        if (nx == null) nx = Math.min(hi, Math.max(lo, it.nx + (it.nx < 0.5 ? step : -step)));
        historyCheckpoint();
        const copy = { uid: nextUid(kind === 'hardscape' ? 'hs' : 'pl'), id: it.id, size: it.size || 'M', nx: Math.round(nx * 1000) / 1000, ny: it.ny };
        if (it.rot) copy.rot = it.rot;
        if (it.flip) copy.flip = it.flip;
        list.push(copy);
        if (kind !== 'hardscape') state.plantCounts[it.id] = (state.plantCounts[it.id] || 0) + 1;
        state.selectedUid = copy.uid; state._selSwap = null;
        recalcAndRenderAll(true); historyCheckpoint();
        const def = (kind === 'hardscape' ? HARDSCAPES : PLANTS).find(d => d.id === it.id), n = list.filter(o => o.id === it.id).length;
        const fit = checkItemFit(kind, it.id, copy.size), bad = fit.reasons.find(r => r.level === 'bad'), nm = loc(def?.name).split(' (')[0].split('（')[0];
        showToast(bad ? `⛔ ${bad.text}` : L(`➕ ${nm} 하나 더 (${n}개)`, `➕ One more ${nm} (${n})`, `➕ ${nm} をもう1つ（${n}個）`));
        return copy;
      }
      function swapPlaced(it, kind, id) {""")
rep("""        if (act === 'swap') {""", """        if (act === 'dup') { duplicatePlaced(it, kind); return; }
        if (act === 'swap') {""")
rep("""            <button type="button" class="sel-btn ${state._selSwap === it.uid ? 'active' : ''}" data-sel-act="swap" """,
    """            <button type="button" class="sel-btn" data-sel-act="dup" title="${L('하나 더 (같은 크기·방향으로 옆에)', 'One more (same size and angle, beside it)', 'もう1つ（同じサイズ・向きで隣に）')}">➕</button>
            <button type="button" class="sel-btn ${state._selSwap === it.uid ? 'active' : ''}" data-sel-act="swap" """)
# phones: twelve buttons do not fit one line at a comfortable size -> two lines
rep("""    .sel-swap { flex: 1 1 100%;""", """    @media (max-width: 480px) { .pinned-tank-head .sel-bar .sel-btn { flex: 1 1 13%; min-height: 32px; } .pinned-tank-head .sel-bar .sel-layer .sel-btn { flex: 1 1 0; } }
    .sel-swap { flex: 1 1 100%;""")
open(p, 'w', encoding='utf-8').write(s)
