# r194: pellia = flat forking ribbons; hydrocotyle tripartita = three notched lobes on trailing stems
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a))
    s = s.replace(a, b)
rep("""            const L = o.len, W = o.wd;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(-W * 1.1, -L * 0.45, -W * 0.7, -L);
            ctx.quadraticCurveTo(-W * 0.25, -L * 1.06, 0, -L * 0.84);
            ctx.quadraticCurveTo(W * 0.25, -L * 1.06, W * 0.7, -L);
            ctx.quadraticCurveTo(W * 1.1, -L * 0.45, 0, 0);
            ctx.fillStyle = mixColor(look.c0, look.c1, 0.25 + o.v * 0.7, 0.88);
            ctx.fill();
            ctx.strokeStyle = mixColor(look.c0, '#000000', 0.2, 0.5); ctx.lineWidth = Math.max(0.4, w * 0.004); ctx.stroke();
            ctx.strokeStyle = 'rgba(236, 253, 245, 0.35)';
            ctx.beginPath(); ctx.moveTo(0, -L * 0.05); ctx.lineTo(0, -L * 0.78); ctx.stroke();
            ctx.restore();""", """            // a flat ribbon that forks in two (and one arm once more), with rounded tips
            const L = o.len * 0.82, W = o.wd * 1.5, f = 0.42 + o.v * 0.1, sp = 0.5 + (o.len / w - 0.09) * 6;
            const ax = Math.sin(sp) * L * 0.55, ay = -L * f - Math.cos(sp) * L * 0.55;
            const rib = new Path2D();
            rib.moveTo(0, 0); rib.lineTo(0, -L * f); rib.lineTo(-ax, ay);
            rib.moveTo(0, -L * f); rib.lineTo(ax, ay);
            rib.lineTo(ax + L * 0.3, ay - L * 0.12); rib.moveTo(ax, ay); rib.lineTo(ax - L * 0.05, ay - L * 0.3);
            ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.strokeStyle = mixColor(look.c0, '#000000', 0.25, 0.55); ctx.lineWidth = W * 1.25; ctx.stroke(rib);
            ctx.strokeStyle = mixColor(look.c0, look.c1, 0.2 + o.v * 0.7, 0.9); ctx.lineWidth = W; ctx.stroke(rib);
            ctx.strokeStyle = 'rgba(236, 253, 245, 0.28)'; ctx.lineWidth = Math.max(0.4, W * 0.16); ctx.stroke(rib);
            ctx.restore();""")
rep("pl_hydrocotyle_trip: { form: 'carpet', leaf: 0.05, clover: true,", "pl_hydrocotyle_trip: { form: 'carpet', leaf: 0.062, tri: true,")
rep("""          const n = Math.min(110, Math.round(40 + w * 0.7));
          for (let i = 0; i < n; i++) {
            const x = (rnd() - 0.5) * w * 0.92;""", """          const n = Math.round(Math.min(110, Math.round(40 + w * 0.7)) * (p.tri ? 0.6 : 1));
          let lastX = null, lastY = 0;
          for (let i = 0; i < n; i++) {
            const x = (rnd() - 0.5) * w * 0.92;""")
rep("""            ctx.fillStyle = pick();
            if (p.clover) {""", """            ctx.fillStyle = pick();
            if (p.tri) {
              // three fan lobes, each notched at its tip, on a thin trailing stem
              if (lastX !== null && Math.abs(x - lastX) < w * 0.13 && Math.abs(y - lastY) < H * 0.22) { ctx.strokeStyle = 'rgba(134, 239, 172, 0.32)'; ctx.lineWidth = Math.max(0.4, w * 0.006); ctx.beginPath(); ctx.moveTo(lastX, lastY); ctx.quadraticCurveTo((x + lastX) / 2, Math.max(y, lastY) + r * 0.8, x, y); ctx.stroke(); }
              lastX = x; lastY = y;
              const tilt = (rnd() - 0.5) * 0.7;
              for (let k = -1; k <= 1; k++) { const a = -Math.PI / 2 + tilt + k * 1.05, lx = x + Math.cos(a) * r * 0.62, ly = y + Math.sin(a) * r * 0.62;
                for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(lx + Math.cos(a + Math.PI / 2) * r * 0.2 * s2, ly + Math.sin(a + Math.PI / 2) * r * 0.2 * s2, r * 0.46, r * 0.3, a + s2 * 0.3, 0, Math.PI * 2); ctx.fill(); } }
              ctx.fillStyle = 'rgba(187, 247, 208, 0.6)'; ctx.beginPath(); ctx.arc(x, y, Math.max(0.3, r * 0.08), 0, Math.PI * 2); ctx.fill();
            } else if (p.clover) {""")
open(R + 'index.html', 'w', encoding='utf-8').write(s)
print('ok')
