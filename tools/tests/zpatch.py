import sys
p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf-8').read()


def rep(a, b, n=1):
    global s
    if s.count(a) != n:
        sys.exit(f'{s.count(a)} != {n}: {a[:70]}')
    s = s.replace(a, b)


# A. nothing ties itself onto a moss ball
rep("            bask: BASK_IDS.has(def.id)\n          });", "            bask: BASK_IDS.has(def.id),\n            noTie: def.id === 'dc_moss_ball'   // a marimo is a loose ball of algae: plants do not grow onto it\n          });")
rep("hardNorm.filter(h => !h.bask)", "hardNorm.filter(h => !h.bask && !h.noTie)", 2)
# B. marimo: S starts at about a guppy's length
rep("dc_moss_ball: [5, 5, 5],", "dc_moss_ball: [7, 7, 7],")
# C. tied-on rhizome plants: the rhizome itself is tucked out of sight, only the crowns show
rep("        creepRhizome(ctx, P, itemW, rc, rootc, narrow ? 0 : itemH * 0.1, 0.03);   // one end root may hang over the edge\n",
    "        // (the rhizome and its roots are not drawn on a stone or wood: a brown line across the hardscape read as clutter — the crowns sit straight on the surface)\n")
# D. front / back order
rep("          hardNorm.push({\n            tops,", "          hardDraws[hardDraws.length - 1].item = item;\n          hardNorm.push({\n            tops,")
rep("""          plantList = [...back, HARD, ...plantList.filter(it => !back.includes(it))];
        }
        plantList.forEach(item => {
          if (item === HARD) { if (NATURAL) nvFlush(); hardDraws.forEach(f => f()); return; }
""", """          // usual order: background plants, stones and wood, then the other plants — an item moved by hand (it.z) goes where it was put
          const seq = [...back.map((it, i) => ({ it, key: 1000 + i })), ...hardDraws.map((f, i) => ({ it: f.item, hd: f, key: 2000 + i })),
            ...plantList.filter(it => !back.includes(it)).map((it, i) => ({ it, key: 3000 + i }))];
          seq.forEach(e => { if (typeof e.it.z === 'number') e.key = e.it.z; });
          seq.sort((a, b) => a.key - b.key);
          if (!state.previewDays) state._drawSeq = seq.map(e => ({ uid: e.it.uid, key: e.key }));
          plantList = seq;
        }
        plantList.forEach(ent => {
          if (ent.hd) { if (NATURAL) nvFlush(); ent.hd(); return; }
          const item = ent.it;
""")
rep("      function getItemCm(id, size) {", """      // ---- front / back order of a placed stone, wood or plant: it.z overrides the usual depth order ----
      // 'fwd' / 'bwd' step past the nearest thing it overlaps; 'front' / 'back' go all the way
      function reorderPlaced(it, how) {
        const seq = state._drawSeq || [], i = seq.findIndex(e => e.uid === it.uid);
        if (i < 0) return false;
        const B = (uid) => (state._itemBounds || []).find(b => b.uid === uid), me = B(it.uid);
        const hit = (e) => { const b = B(e.uid); return !!(me && b && b.x < me.x + me.w && b.x + b.w > me.x && b.y < me.y + me.h && b.y + b.h > me.y); };
        if (how === 'front') { if (i === seq.length - 1) return false; it.z = seq[seq.length - 1].key + 1; return true; }
        if (how === 'back') { if (i === 0) return false; it.z = seq[0].key - 1; return true; }
        const dir = how === 'fwd' ? 1 : -1;
        let j = -1;
        for (let k = i + dir; k >= 0 && k < seq.length; k += dir) if (hit(seq[k])) { j = k; break; }
        if (j < 0) return false;
        const a = seq[j].key, nb = seq[j + dir], b = nb ? nb.key : a + dir;
        it.z = (a + b) / 2;
        return true;
      }

      function getItemCm(id, size) {""")
rep("            ${kind !== 'hardscape' && (it.gr || 1) > 1.05 ?", "            <button type=\"button\" class=\"sel-btn ${state._selLayer ? 'active' : ''}\" data-sel-act=\"layer\" title=\"${L('앞뒤 순서', 'Front / back order', '前後の順番')}\">⧉</button>\n            ${kind !== 'hardscape' && (it.gr || 1) > 1.05 ?")
rep("""            <button type="button" class="sel-btn danger" data-sel-act="delete" title="${L('삭제', 'Remove', '削除')}">🗑</button>
            <button type="button" class="sel-btn" data-sel-act="close" title="${L('선택 해제', 'Deselect', '選択解除')}">✕</button>`;""",
    """            <button type="button" class="sel-btn danger" data-sel-act="delete" title="${L('삭제', 'Remove', '削除')}">🗑</button>
            <button type="button" class="sel-btn" data-sel-act="close" title="${L('선택 해제', 'Deselect', '選択解除')}">✕</button>
            ${state._selLayer ? `<span class="sel-layer">
              <button type="button" class="sel-btn" data-sel-act="zfront">⤒ ${L('맨 앞', 'To front', '最前面')}</button>
              <button type="button" class="sel-btn" data-sel-act="zfwd">↑ ${L('앞으로', 'Forward', '前へ')}</button>
              <button type="button" class="sel-btn" data-sel-act="zbwd">↓ ${L('뒤로', 'Backward', '後ろへ')}</button>
              <button type="button" class="sel-btn" data-sel-act="zback">⤓ ${L('맨 뒤', 'To back', '最背面')}</button></span>` : ''}`;""")
rep("        if (act === 'flip') {\n          it.flip = !it.flip;", """        if (act === 'layer') { state._selLayer = !state._selLayer; renderSelectionBar(); return; }
        if (act === 'zfront' || act === 'zfwd' || act === 'zbwd' || act === 'zback') {
          const how = act.slice(1), moved = reorderPlaced(it, how);
          const fwd = how === 'front' || how === 'fwd';
          showToast(moved
            ? { front: L('⤒ 맨 앞으로 보냈어요', '⤒ Brought to the front', '⤒ 最前面に移動しました'), fwd: L('↑ 한 단계 앞으로 보냈어요', '↑ Moved one step forward', '↑ ひとつ前に移動しました'), bwd: L('↓ 한 단계 뒤로 보냈어요', '↓ Moved one step back', '↓ ひとつ後ろに移動しました'), back: L('⤓ 맨 뒤로 보냈어요', '⤓ Sent to the back', '⤓ 最背面に移動しました') }[how]
            : (how === 'front' || how === 'back'
              ? (fwd ? L('이미 맨 앞이에요', 'Already at the front', 'すでに最前面です') : L('이미 맨 뒤예요', 'Already at the back', 'すでに最背面です'))
              : (fwd ? L('겹친 것 중에서는 이미 맨 앞이에요', 'Already in front of everything it overlaps', '重なっている中ではすでに一番前です') : L('겹친 것 중에서는 이미 맨 뒤예요', 'Already behind everything it overlaps', '重なっている中ではすでに一番後ろです'))));
          if (moved) drawAquarium?.();
          return;
        }
        if (act === 'flip') {
          it.flip = !it.flip;""")
rep("    .sel-btn {\n", "    .sel-layer { flex: 1 1 100%; display: flex; gap: 4px; }\n    .sel-layer .sel-btn { flex: 1 1 0; min-width: 0; white-space: nowrap; font-size: 12px; }\n    .sel-bar:has(.sel-layer) { flex-wrap: wrap; row-gap: 4px; height: auto; }\n    .sel-btn {\n")
open(p, 'w', encoding='utf-8').write(s)
print('ok')
