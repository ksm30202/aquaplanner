p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)

# ---- 1. glassy fins: a visible membrane with a thin outline, and rays no stronger than the membrane
rep("""        const finStyle = (a = 0.78, c = fin) => tr.clearFins ? mixColor('#e2e8f0', body, 0.12, a * 0.45) : mixColor(c, body, 0.12, a);   // clearFins: glassy, colourless fins (neon tetras and their kin)
        const fillFin = (a, c) => { ctx.fillStyle = finStyle(a, c); ctx.fill(); };""",
"""        const finStyle = (a = 0.78, c = fin) => tr.clearFins ? mixColor('#dbe4ee', body, 0.12, a * 0.7) : mixColor(c, body, 0.12, a);   // clearFins: glassy, colourless fins (neon tetras and their kin)
        const finOutline = () => { if (!tr.clearFins) return; ctx.strokeStyle = 'rgba(100, 116, 139, 0.45)'; ctx.lineWidth = Math.max(0.4, lw * 0.55); ctx.stroke(); };   // a glassy fin needs an outline to read as a fin
        const fillFin = (a, c) => { ctx.fillStyle = finStyle(a, c); ctx.fill(); finOutline(); };
        const rayStyle = () => tr.clearFins ? 'rgba(100, 116, 139, 0.22)' : null;""")
rep("""          ctx.strokeStyle = shade(fin, -0.4, 0.35); ctx.lineWidth = Math.max(0.4, lw * 0.5);
          for (let k = 0; k < 9; k++) { const x0 = 0.2 * L - k * 0.075 * L;""",
"""          ctx.strokeStyle = rayStyle() || shade(fin, -0.4, 0.35); ctx.lineWidth = Math.max(0.4, lw * 0.5);
          for (let k = 0; k < 9; k++) { const x0 = 0.2 * L - k * 0.075 * L;""")
rep("""        ctx.closePath();
        ctx.fill();
        ctx.save();
        if (tr.tailEdge) finEdge(""", """        ctx.closePath();
        ctx.fill(); finOutline();
        ctx.save();
        if (tr.tailEdge) finEdge(""")
rep("""        if (detail) {
          ctx.strokeStyle = shade(fin, -0.35, 0.32);
          ctx.lineWidth = lw * 0.6;
          for (let k = -4; k <= 4; k++) {""", """        if (detail) {
          ctx.strokeStyle = rayStyle() || shade(fin, -0.35, 0.32);
          ctx.lineWidth = lw * 0.6;
          for (let k = -4; k <= 4; k++) {""")

# ---- 2. long-based fins may end before the tail (bitterlings, crucian): dorsalEnd / analEnd / dorsalStart / analStart, in body lengths
rep("""          const ds = prof.finsBack ? -0.14 * L : 0.18 * L;   // arowana: dorsal and anal start far back, near the tail
          ctx.moveTo(ds, -D * (prof.finsBack ? 0.42 : 0.47));
          ctx.bezierCurveTo(""", """          const ds = prof.dorsalStart != null ? prof.dorsalStart * L : prof.finsBack ? -0.14 * L : 0.18 * L;   // arowana: dorsal and anal start far back, near the tail
          ctx.moveTo(ds, -D * (prof.finsBack ? 0.42 : 0.47));
          if (prof.dorsalEnd != null) {   // a low fin on a long base that stops well before the tail; its base is hidden under the body
            const de = prof.dorsalEnd * L, top = -D * (0.5 + prof.dorsal);
            ctx.bezierCurveTo(ds - 0.05 * L, top, ds - 0.1 * L, top * 1.02, (ds + de) / 2, top);
            ctx.bezierCurveTo(de + 0.06 * L, top * 0.99, de - 0.02 * L, top * 0.9, de - 0.035 * L, -D * (0.5 + prof.dorsal * 0.5));
            ctx.lineTo(de + 0.05 * L, 0); ctx.lineTo(ds - 0.04 * L, 0);
          } else ctx.bezierCurveTo(""")
rep("""          const as = prof.finsBack ? -0.1 * L : 0.14 * L;
          ctx.moveTo(as, D * 0.47 * b);
          ctx.bezierCurveTo(""", """          const as = prof.analStart != null ? prof.analStart * L : prof.finsBack ? -0.1 * L : 0.14 * L;
          ctx.moveTo(as, D * 0.47 * b);
          if (prof.analEnd != null) {
            const ae = prof.analEnd * L, bot = D * (0.5 * b + prof.anal);
            ctx.bezierCurveTo(as - 0.05 * L, bot, as - 0.1 * L, bot * 1.02, (as + ae) / 2, bot);
            ctx.bezierCurveTo(ae + 0.06 * L, bot * 0.99, ae - 0.02 * L, bot * 0.9, ae - 0.035 * L, D * (0.5 * b + prof.anal * 0.5));
            ctx.lineTo(ae + 0.05 * L, 0); ctx.lineTo(as - 0.04 * L, 0);
          } else ctx.bezierCurveTo(""")
# the two long-fin branches end with a lineTo that only suits the full-length fin
rep("""pX - (sp.shape === 'betta' ? 0.14 * L : 0), -pd * 0.5 - D * prof.dorsal * 0.35);
          ctx.lineTo(pX + 0.06 * L, -pd * 0.55);""", """pX - (sp.shape === 'betta' ? 0.14 * L : 0), -pd * 0.5 - D * prof.dorsal * 0.35);
          if (prof.dorsalEnd == null) ctx.lineTo(pX + 0.06 * L, -pd * 0.55);""")
rep("""pX - (sp.shape === 'betta' ? 0.14 * L : 0), pd * 0.5 + D * prof.anal * 0.4);
          ctx.lineTo(pX + 0.05 * L, pd * 0.55);""", """pX - (sp.shape === 'betta' ? 0.14 * L : 0), pd * 0.5 + D * prof.anal * 0.4);
          if (prof.analEnd == null) ctx.lineTo(pX + 0.05 * L, pd * 0.55);""")

# ---- 3. thinner coloured margins
rep("if (tr.dorsalEdge) finEdge(tr.dorsalEdge, D * 0.085,", "if (tr.dorsalEdge) finEdge(tr.dorsalEdge, D * 0.055,")
rep("if (tr.analEdge) finEdge(tr.analEdge, D * 0.07, (p) => p.rect(-L, D * (0.5 * b + 0.12), L * 2, D * 4));", "if (tr.analEdge) finEdge(tr.analEdge, D * 0.05, (p) => p.rect(-L, D * (0.5 * b + 0.1), L * 2, D * 4));")

# ---- 4. profiles: fins no taller than on the real fish
rep("tetra:      { depth: 0.34, belly: 1.0, tail: 'fork', tailLen: 0.24, dorsal: 0.55, anal: 0.45, adipose: true },", "tetra:      { depth: 0.34, belly: 1.0, tail: 'fork', tailLen: 0.24, dorsal: 0.44, anal: 0.4, adipose: true },")
rep("bitterling: { depth: 0.40, belly: 1.0, tail: 'fork', tailLen: 0.22, dorsal: 0.55, anal: 0.5 },", "bitterling: { depth: 0.40, belly: 1.0, tail: 'fork', tailLen: 0.22, dorsal: 0.3, anal: 0.27, dorsalLong: true, analLong: true, dorsalStart: 0.1, dorsalEnd: -0.2, analStart: -0.02, analEnd: -0.24 },")
rep("barb:       { depth: 0.46, belly: 1.0, tail: 'fork', tailLen: 0.22, dorsal: 0.6, anal: 0.42 },", "barb:       { depth: 0.46, belly: 1.0, tail: 'fork', tailLen: 0.22, dorsal: 0.45, anal: 0.36 },")
rep("guppy:      { depth: 0.27, belly: 1.08, tail: 'delta', tailLen: 0.45, dorsal: 0.5, anal: 0.25 },", "guppy:      { depth: 0.27, belly: 1.08, tail: 'delta', tailLen: 0.45, dorsal: 0.42, anal: 0.25 },")
rep("platy:      { depth: 0.40, belly: 1.05, tail: 'round', tailLen: 0.22, dorsal: 0.55, anal: 0.3 },", "platy:      { depth: 0.40, belly: 1.05, tail: 'round', tailLen: 0.22, dorsal: 0.36, anal: 0.28 },")
rep("swordtail:  { depth: 0.32, belly: 1.0, tail: 'sword', tailLen: 0.24, dorsal: 0.6, anal: 0.3 },", "swordtail:  { depth: 0.32, belly: 1.0, tail: 'sword', tailLen: 0.24, dorsal: 0.45, anal: 0.3 },")
rep("cory:       { depth: 0.44, belly: 0.75, tail: 'fork', tailLen: 0.22, dorsal: 0.85, anal: 0.3,", "cory:       { depth: 0.44, belly: 0.75, tail: 'fork', tailLen: 0.22, dorsal: 0.55, anal: 0.3,")
rep("gudgeon:    { depth: 0.2, belly: 0.7, tail: 'fork', tailLen: 0.22, dorsal: 0.6, anal: 0.3,", "gudgeon:    { depth: 0.2, belly: 0.7, tail: 'fork', tailLen: 0.22, dorsal: 0.48, anal: 0.3,")
rep("crucian:    { depth: 0.44, belly: 1.0, tail: 'fork', tailLen: 0.24, dorsal: 0.42, anal: 0.32, dorsalLong: true },", "crucian:    { depth: 0.44, belly: 1.0, tail: 'fork', tailLen: 0.24, dorsal: 0.26, anal: 0.3, dorsalLong: true, dorsalStart: 0.08, dorsalEnd: -0.3 },")

# ---- 5. barbels: short, as on the real fish (only the catfish keep long whiskers)
rep("""          const pairs = prof.barbels === 'many' ? [[0.0, 0.16], [0.08, 0.13], [0.16, 0.1]] : [[0.0, long ? 0.42 : 0.14], [0.1, long ? 0.28 : 0.1]];
          pairs.forEach(([dy, len]) => {
            ctx.beginPath();
            ctx.moveTo(nx - L * 0.02, noseY + D * dy);
            ctx.quadraticCurveTo(nx + L * len * 0.6, noseY + D * (dy + 0.25), nx + L * len * 0.3, noseY + D * (dy + 0.6));
            ctx.stroke();
          });""", """          const bl = prof.barbelLen ?? 1;
          const pairs = prof.barbels === 'many' ? [[-0.02, 0.05], [0.07, 0.055], [0.16, 0.05]] : long ? [[0.0, 0.42], [0.1, 0.28]] : [[0.02, 0.05], [0.12, 0.04]];
          ctx.lineCap = 'round';
          pairs.forEach(([dy, len], i) => {
            ctx.beginPath();
            ctx.moveTo(nx - L * (long ? 0.02 : 0.015 + i * 0.012), noseY + D * dy);
            if (long) ctx.quadraticCurveTo(nx + L * len * 0.6, noseY + D * (dy + 0.25), nx + L * len * 0.3, noseY + D * (dy + 0.6));
            else ctx.quadraticCurveTo(nx + L * len * bl * 0.45, noseY + D * dy + L * len * bl * 0.25, nx + L * len * bl * (0.45 - i * 0.2), noseY + D * dy + L * len * bl * 0.85);   // short, slanting down and a little forward
            ctx.stroke();
          });""")

# ---- 6. bitterling body: a soft belly tint instead of a hard block; the blue-green line tapers from the tail stalk forward
rep("""            rect(0.3 * L, pX, D * 0.15, D * 0.6, mixColor(sp.finColor || body, body, 0.3, 0.45));
            ctx.beginPath(); ctx.ellipse(0.18 * L, -D * 0.06, 0.06 * L, D * 0.12, 0, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(14, 165, 233, 0.6)'; ctx.fill();
            rect(0, pX, -D * 0.03, D * 0.03, 'rgba(56, 189, 248, 0.55)');""",
"""            { const bg = ctx.createLinearGradient(0, D * 0.02, 0, D * 0.5); bg.addColorStop(0, mixColor(sp.finColor || body, body, 0.3, 0)); bg.addColorStop(1, mixColor(sp.finColor || body, body, 0.3, 0.5));
              ctx.fillStyle = bg; ctx.fillRect(pX, D * 0.02, 0.82 * L, D * 0.6); }
            ctx.beginPath(); ctx.ellipse(0.2 * L, -D * 0.1, 0.028 * L, D * 0.07, 0, 0, Math.PI * 2);   // dark spot behind the gill cover
            ctx.fillStyle = 'rgba(30, 64, 110, 0.55)'; ctx.fill();
            ctx.beginPath(); ctx.moveTo(pX, -D * 0.035); ctx.lineTo(pX, D * 0.035); ctx.lineTo(0.02 * L, 0); ctx.closePath();   // blue-green line, widest on the tail stalk
            ctx.fillStyle = 'rgba(45, 170, 190, 0.7)'; ctx.fill();""")
open(p, 'w', encoding='utf-8').write(s); print('ok')
