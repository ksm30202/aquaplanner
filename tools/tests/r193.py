# r193: floating plants drift downstream with the surface current and gather at the far glass
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a))
    s = s.replace(a, b)
rep("""          let centerY;
          if (def.zone === 'fl') {
            centerY = tank.y + tank.h * (surfNy() + 0.03) + itemH * 0.20;""", """          let centerY;
          if (def.zone === 'fl') {
            // the surface current slowly carries a floating plant downstream; the layer gathers toward the far glass, keeping its order (display only: the saved place does not change)
            const now = performance.now() / 1000, fd = FLOAT_DRIFT.get(item.uid) || { d: 0, t: now };
            const fv = flowAt(item.nx, surfNy() + 0.05).vx || 0, f = Math.min(0.5, Math.abs(fv) * 1.8);
            const want = item.uid === state.draggingUid ? 0 : (fv > 0 ? (1 - item.nx) * f : -item.nx * f);
            const dt = Math.max(0, Math.min(0.1, now - fd.t));
            fd.d = item.uid === state.draggingUid ? 0 : fd.d + (want - fd.d) * (1 - Math.exp(-dt / 4)); fd.t = now; FLOAT_DRIFT.set(item.uid, fd);
            const bob = item.uid === state.draggingUid ? 0 : Math.sin(now * 0.5 + item.nx * 9) * 0.004 * Math.min(1, 0.3 + f * 4);
            px = Math.max(tank.x + itemW * 0.38, Math.min(tank.x + tank.w - itemW * 0.38, tank.x + (item.nx + fd.d + bob) * tank.w));
            if (window.__flDbg) window.__flDbg[item.uid] = { nx: item.nx, d: fd.d, want, vx: fv, px: (px - tank.x) / tank.w };
            centerY = tank.y + tank.h * (surfNy() + 0.03) + itemH * 0.20;""")
rep("""      function flowAt(nx, ny) {
""", """      const FLOAT_DRIFT = new Map();   // uid → { d: how far the current has carried a floating plant (tank widths), t }
      function flowAt(nx, ny) {
""")
open(R + 'index.html', 'w', encoding='utf-8').write(s)
print('ok')
