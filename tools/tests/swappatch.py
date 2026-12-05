import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70]); s = s.replace(a, b)

# button
rep("""            <button type="button" class="sel-btn ${state._selLayer ? 'active' : ''}" data-sel-act="layer" """,
    """            <button type="button" class="sel-btn ${state._selSwap === it.uid ? 'active' : ''}" data-sel-act="swap" title="${L('다른 것으로 바꾸기 (자리·크기 그대로)', 'Swap for another (same spot and size)', '別のものに替える（場所・サイズはそのまま）')}">🔁</button>
            <button type="button" class="sel-btn ${state._selLayer ? 'active' : ''}" data-sel-act="layer" """)
# the swap row: same kind, the same zone / material first
rep("""              ${typeof it.z === 'number' ? `<button type="button" class="sel-btn" data-sel-act="zreset" title="${L('기본 순서로', 'Usual order', '元の順番に')}">↺</button>` : ''}</span>` : ''}`;
        }
""", """              ${typeof it.z === 'number' ? `<button type="button" class="sel-btn" data-sel-act="zreset" title="${L('기본 순서로', 'Usual order', '元の順番に')}">↺</button>` : ''}</span>` : ''}
            ${state._selSwap === it.uid ? `<span class="sel-swap" role="listbox" aria-label="${L('바꿀 대상', 'Swap for', '替える候補')}">${swapChoices(kind, it).map(d =>
              `<button type="button" class="sel-swap-btn" data-sel-swap="${d.id}" title="${loc(d.name)}"><canvas class="sel-thumb" width="80" height="60" data-thumb-kind="${kind === 'hardscape' ? 'hardscape' : 'plant'}" data-thumb-id="${d.id}"></canvas><span>${loc(d.name).split(' (')[0].split('（')[0]}</span></button>`).join('')}</span>` : ''}`;
          const sw = bar.querySelector('.sel-swap');
          if (sw && state._selSwapScroll) sw.scrollLeft = state._selSwapScroll;
        }
""")
rep("""      function handleSelectionBarClick(e) {
""", """      // what a placed item can be swapped for: everything of its kind, with its own zone (plants) or material (hardscape) first
      function swapChoices(kind, it) {
        const all = kind === 'hardscape' ? HARDSCAPES : PLANTS, me = all.find(d => d.id === it.id), key = kind === 'hardscape' ? 'cat' : 'zone';
        const rest = all.filter(d => d.id !== it.id);
        return [...rest.filter(d => me && d[key] === me[key]), ...rest.filter(d => !me || d[key] !== me[key])];
      }
      function swapPlaced(it, kind, id) {
        const all = kind === 'hardscape' ? HARDSCAPES : PLANTS, from = all.find(d => d.id === it.id), to = all.find(d => d.id === id);
        if (!to) return false;
        const floats = (d) => kind === 'hardscape' ? FLOAT_IDS.has(d.id) : d.zone === 'fl';
        historyCheckpoint();
        if (from && floats(from) !== floats(to)) it.ny = kind === 'hardscape' ? (floats(to) ? 0.15 : 0.85) : (floats(to) ? 0.12 : 0.88);   // surface <-> floor
        it.id = id; delete it.gr;   // the newcomer starts at planting size
        recalcAndRenderAll(true); historyCheckpoint();
        const fit = checkItemFit(kind, id, it.size || 'M'), bad = fit.reasons.find(r => r.level === 'bad');
        showToast(bad ? `⛔ ${bad.text}` : L(`🔁 ${loc(from?.name).split(' (')[0]} → ${loc(to.name).split(' (')[0]}`, `🔁 ${loc(from?.name).split(' (')[0]} → ${loc(to.name).split(' (')[0]}`, `🔁 ${loc(from?.name).split('（')[0]} → ${loc(to.name).split('（')[0]}`));
        return true;
      }

      function handleSelectionBarClick(e) {
""")
rep("""        if (act === 'layer') { state._selLayer = !state._selLayer; renderSelectionBar(); return; }
""", """        const swapBtn = e.target.closest('[data-sel-swap]');
        if (swapBtn) { state._selSwapScroll = swapBtn.parentElement.scrollLeft; swapPlaced(it, kind, swapBtn.dataset.selSwap); return; }
        if (act === 'swap') { state._selSwap = state._selSwap === it.uid ? null : it.uid; state._selSwapScroll = 0; if (state._selSwap) state._selLayer = false; renderSelectionBar(); return; }
        if (act === 'layer') { state._selLayer = !state._selLayer; if (state._selLayer) state._selSwap = null; renderSelectionBar(); return; }
""")
rep("""    .sel-bar:has(.sel-layer) { flex-wrap: wrap; row-gap: 4px; height: auto; }
""", """    .sel-bar:has(.sel-layer), .sel-bar:has(.sel-swap) { flex-wrap: wrap; row-gap: 4px; height: auto; }
    .sel-swap { flex: 1 1 100%; min-width: 0; display: flex; gap: 4px; overflow-x: auto; overscroll-behavior-x: contain; padding-bottom: 3px; scrollbar-width: thin; -webkit-overflow-scrolling: touch; }
    .sel-swap-btn { appearance: none; flex: 0 0 62px; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 3px 2px; border-radius: 8px; border: 1px solid rgba(148, 163, 184, 0.3); background: rgba(30, 41, 59, 0.7); color: #e2e8f0; font: inherit; font-size: 10px; line-height: 1.15; cursor: pointer; }
    .sel-swap-btn span { width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: center; }
    .sel-swap-btn:hover { border-color: #5eead4; }
    :root[data-theme="light"] .sel-swap-btn { background: rgba(255, 255, 255, 0.8); color: #121a24; }
""")
open(p, 'w', encoding='utf-8').write(s)
