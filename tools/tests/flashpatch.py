import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70]); s = s.replace(a, b)

rep("""      function drawSelection(ctx, canvasW) {
        if (!state.selectedUid) return;
""", """      // ✨ a plant or piece of hardscape that has just been put in (or swapped) pulses once, so it is easy to find in the tank
      const FLASH_MS = 1100;
      function drawNewFlash(ctx) {
        const B = state._itemBounds || [], seen = state._seenUids;
        if (!seen) { state._seenUids = new Set(B.map(b => b.uid)); return; }
        const fresh = B.filter(b => !seen.has(b.uid));
        fresh.forEach(b => seen.add(b.uid));
        if (seen.size > B.length + 40) state._seenUids = new Set(B.map(b => b.uid));   // forget removed items now and then
        if (fresh.length >= 1 && fresh.length <= 2 && !state.draggingUid) state._flash = { uid: fresh[fresh.length - 1].uid, t0: performance.now() };   // a whole setup arriving at once does not flash
        const f = state._flash;
        if (!f) return;
        const k = (performance.now() - f.t0) / FLASH_MS, b = B.find(x => x.uid === f.uid);
        if (k >= 1 || k < 0 || !b) { state._flash = null; return; }
        const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
        const z = state.zoom || 1, e = 1 - Math.pow(1 - k, 3), pad = (calm ? 6 : 4 + 22 * e) / z;
        ctx.save();
        if (b.rot) { ctx.translate(b.pivotX, b.pivotY); ctx.rotate(b.rot); ctx.translate(-b.pivotX, -b.pivotY); }
        ctx.globalAlpha = Math.max(0, 1 - k) * 0.95;
        ctx.strokeStyle = '#5eead4'; ctx.lineWidth = (calm ? 2.5 : 3.5 - 2 * e) / z;
        ctx.shadowColor = 'rgba(94, 234, 212, 0.9)'; ctx.shadowBlur = 12;
        const x = b.x - pad, y = b.y - pad, w = b.w + pad * 2, h = b.h + pad * 2, r = Math.min(14 / z + pad, w / 2, h / 2);
        ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); ctx.stroke();
        ctx.restore();
      }
      function drawSelection(ctx, canvasW) {
        drawNewFlash(ctx);
        if (!state.selectedUid) return;
""")
rep("""        it.id = id; delete it.gr;   // the newcomer starts at planting size
""", """        it.id = id; delete it.gr;   // the newcomer starts at planting size
        state._flash = { uid: it.uid, t0: performance.now() };
""")
open(p, 'w', encoding='utf-8').write(s)
