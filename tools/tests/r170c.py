P = '/home/user/aquaplanner/index.html'
s = open(P, encoding='utf-8').read()

# roots: every fork grows OUT of its parent (same direction and thickness at the joint, tapering on), and the whole tangle is inked in two passes
# (all outlines first, then all wood) so no joint shows a pasted-on end
a = s.index("        } else if (id === 'bio_roots') {"); b = s.index("        } else if (id === 'bio_alder_cones') {")
s = s[:a] + r'''        } else if (id === 'bio_roots') {   // a washed-out root wad: a short stump on the floor, fine roots forking up and outwards
          const segs = [], top = base - h * 0.96, lim = w * 0.49;
          const grow = (x, y, ang, len, t0, depth, c) => {
            const t1 = t0 * 0.64, bend = (rnd() - 0.5) * 0.9, N = 7;
            const cx2 = x + Math.sin(ang) * len * 0.5, cy2 = y - Math.cos(ang) * len * 0.5, a2 = ang + bend;
            let ex = cx2 + Math.sin(a2) * len * 0.5, ey = cy2 - Math.cos(a2) * len * 0.5;
            ex = Math.max(-lim, Math.min(lim, ex)); ey = Math.max(top, Math.min(base - h * 0.04, ey));
            let px = x, py = y;
            for (let i = 1; i <= N; i++) { const q = i / N, qx = (1 - q) * (1 - q) * x + 2 * (1 - q) * q * cx2 + q * q * ex, qy = (1 - q) * (1 - q) * y + 2 * (1 - q) * q * cy2 + q * q * ey;
              segs.push([px, py, qx, qy, t0 + (t1 - t0) * (q - 0.5 / N), c]); px = qx; py = qy; }
            if (depth > 0 && t1 > 0.35) {
              const endAng = Math.atan2(ex - cx2, -(ey - cy2));   // the direction the root is heading where it ends
              grow(ex, ey, endAng + (rnd() - 0.5) * 0.25, len * (0.7 + rnd() * 0.2), t1, depth - 1, c);            // the root itself carries on
              if (rnd() < 0.8) grow(ex, ey, endAng + (rnd() > 0.5 ? 1 : -1) * (0.45 + rnd() * 0.45), len * (0.5 + rnd() * 0.25), t1 * 0.8, depth - 1, c);   // a thinner side root leaves it
            }
          };
          for (let i = 0; i < 9; i++) grow((i / 8 - 0.5) * w * 0.3, base - h * 0.1, (i / 8 - 0.5) * 1.8 + (rnd() - 0.5) * 0.2, h * (0.22 + rnd() * 0.1), Math.max(1, w * 0.034), 3, BROWN[i % BROWN.length]);
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          segs.forEach(([x1, y1, x2, y2, t, c]) => { ctx.strokeStyle = shade(c, -0.55); ctx.lineWidth = t + lw(0.008); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); });
          segs.forEach(([x1, y1, x2, y2, t, c]) => { ctx.strokeStyle = c; ctx.lineWidth = t; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); });
          segs.forEach(([x1, y1, x2, y2, t, c]) => { if (t < 1.6) return; ctx.strokeStyle = shade(c, 0.3, 0.45); ctx.lineWidth = t * 0.28; ctx.beginPath(); ctx.moveTo(x1 - t * 0.22, y1); ctx.lineTo(x2 - t * 0.22, y2); ctx.stroke(); });
          const g = ctx.createLinearGradient(0, base - h * 0.2, 0, base); g.addColorStop(0, '#8a5f38'); g.addColorStop(1, '#3f2814');
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-w * 0.24, base); ctx.bezierCurveTo(-w * 0.24, base - h * 0.16, -w * 0.12, base - h * 0.22, 0, base - h * 0.2); ctx.bezierCurveTo(w * 0.12, base - h * 0.22, w * 0.24, base - h * 0.14, w * 0.22, base); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = 'rgba(30, 18, 8, 0.6)'; ctx.lineWidth = lw(0.01); ctx.stroke();
''' + s[b:]

# twigs: the side shoots are drawn first, tapering, so the stick itself covers where they leave it
a = s.index("        const twig = (x1, y1, x2, y2, t, c, shoots = 2) => {"); b = s.index("        const BROWN = [")
s = s[:a] + r'''        const twig = (x1, y1, x2, y2, t, c, shoots = 2) => {
          const mx = (x1 + x2) / 2 + (rnd() - 0.5) * w * 0.05, my = (y1 + y2) / 2 + (rnd() - 0.5) * h * 0.12, o = lw(0.008);
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          const sh = [];
          for (let i = 0; i < shoots; i++) { const k = 0.3 + rnd() * 0.45, bx = (1 - k) * (1 - k) * x1 + 2 * (1 - k) * k * mx + k * k * x2, by = (1 - k) * (1 - k) * y1 + 2 * (1 - k) * k * my + k * k * y2, L2 = Math.hypot(x2 - x1, y2 - y1) * (0.18 + rnd() * 0.2);
            const along = Math.atan2(2 * (1 - k) * (my - y1) + 2 * k * (y2 - my), 2 * (1 - k) * (mx - x1) + 2 * k * (x2 - mx)), a = along + (rnd() > 0.5 ? -1 : 1) * (0.45 + rnd() * 0.4);
            sh.push([bx, by, bx + Math.cos(along) * L2 * 0.35, by + Math.sin(along) * L2 * 0.35, bx + Math.cos(a) * L2, Math.min(base, by + Math.sin(a) * L2)]); }   // leaves along the stick, then turns away
          const shoot = (q, wd, col) => { for (let j = 0; j < 5; j++) { const u = j / 5, v = (j + 1) / 5, pt = (z) => [(1 - z) * (1 - z) * q[0] + 2 * (1 - z) * z * q[2] + z * z * q[4], (1 - z) * (1 - z) * q[1] + 2 * (1 - z) * z * q[3] + z * z * q[5]], A = pt(u), B = pt(v);
            ctx.strokeStyle = col; ctx.lineWidth = Math.max(0.4, wd * (0.75 - 0.45 * u)); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); } };
          sh.forEach(q => shoot(q, t + o, shade(c, -0.55)));
          ctx.strokeStyle = shade(c, -0.55); ctx.lineWidth = t + o; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
          sh.forEach(q => shoot(q, t, c));
          ctx.strokeStyle = c; ctx.lineWidth = t; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
          ctx.strokeStyle = shade(c, 0.35, 0.6); ctx.lineWidth = Math.max(0.4, t * 0.3); ctx.beginPath(); ctx.moveTo(x1, y1 - t * 0.25); ctx.quadraticCurveTo(mx, my - t * 0.25, x2, y2 - t * 0.25); ctx.stroke();
        };
''' + s[b:]
open(P, 'w', encoding='utf-8').write(s); print('ok')
