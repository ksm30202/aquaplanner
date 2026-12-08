import sys
P='/home/user/aquaplanner/index.html'; s=open(P,encoding='utf-8').read()
def rep(o,n):
    global s
    if s.count(o)!=1: print('MISMATCH',s.count(o),repr(o[:90])); sys.exit(1)
    s=s.replace(o,n)
rep("""          const col = findBodyCol(d, ci);
          return { ok: true, ratio, ...findPattern(us, vs, ls, us.length, -L2 / 2, L2, -D2 / 2, D2), col, tone: findTone(col), box: true, byBox: true, why0: r.why, r0: r.ratio, fill0: r.fill, edge0: r.onEdge }; };""",
"""          const col = findBodyCol(d, ci);
          const seg = segBox(); if (seg) return seg;
          // the oval alone cannot tell spots from a hand or a shine showing round the fish, so a spotted reading is not used here
          const pt = findPattern(us, vs, ls, us.length, -L2 / 2, L2, -D2 / 2, D2); if (pt.pat === 'd') pt.pat = null;
          return { ok: true, ratio, ...pt, col, tone: findTone(col), box: true, byBox: true }; };
        // a fish held in a hand inside a tight frame: split the frame by colour — the fish's own colour from its centre, the hand's from the frame's rim
        const segBox = () => {
          const xa = Math.max(0, Math.floor(bx.x0)), xb = Math.min(W, Math.ceil(bx.x1)), ya = Math.max(0, Math.floor(bx.y0)), yb = Math.min(H, Math.ceil(bx.y1)), bw = xb - xa, bh = yb - ya;
          if (bw < 8 || bh < 8) return null;
          const xm = (xa + xb) / 2, ym = (ya + yb) / 2, rim = [], mid = [], px = [];
          for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) { const i = y * W + x, ex = (x + 0.5 - xm) / (bw / 2), ey = (y + 0.5 - ym) / (bh / 2); px.push(i);
            if (Math.abs(ex) > 0.86 || Math.abs(ey) > 0.92) rim.push(i); else if (ex * ex + ey * ey < 0.12) mid.push(i); }
          const avg = (a) => { const c = [0, 0, 0]; a.forEach(i => { c[0] += d[i * 4]; c[1] += d[i * 4 + 1]; c[2] += d[i * 4 + 2]; }); return c.map(v => v / Math.max(1, a.length)); };
          let F = avg(mid), B = avg(rim); if (Math.hypot(F[0] - B[0], F[1] - B[1], F[2] - B[2]) < 30) return null;
          const m2 = new Uint8Array(N);
          for (let it = 0; it < 5; it++) { const sf = [0, 0, 0, 0], sb = [0, 0, 0, 0];
            px.forEach(i => { const f = dist(i, F) < dist(i, B), q = f ? sf : sb; m2[i] = f ? 1 : 0; q[0] += d[i * 4]; q[1] += d[i * 4 + 1]; q[2] += d[i * 4 + 2]; q[3]++; });
            if (sf[3]) F = sf.slice(0, 3).map(v => v / sf[3]); if (sb[3]) B = sb.slice(0, 3).map(v => v / sb[3]); }
          // the patch of fish colour that holds the frame's centre
          const lab2 = new Uint8Array(N), st = []; let n = 0; const c0 = (Math.round(ym) * W + Math.round(xm)); let seed = -1;
          for (let rr = 0; rr < 6 && seed < 0; rr++) for (let dy = -rr; dy <= rr && seed < 0; dy++) for (let dx = -rr; dx <= rr; dx++) { const i = c0 + dy * W + dx; if (i >= 0 && i < N && m2[i]) { seed = i; break; } }
          if (seed < 0) return null; st.push(seed); lab2[seed] = 1;
          while (st.length) { const i = st.pop(), x = i % W, y = (i / W) | 0; n++;
            [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].forEach(([x2, y2]) => { if (x2 < xa || x2 >= xb || y2 < ya || y2 >= yb) return; const j = y2 * W + x2; if (m2[j] && !lab2[j]) { lab2[j] = 1; st.push(j); } }); }
          if (n < bw * bh * 0.15 || n > bw * bh * 0.85) return null;
          let mx2 = 0, my2 = 0; px.forEach(i => { if (lab2[i]) { mx2 += i % W; my2 += (i / W) | 0; } }); mx2 /= n; my2 /= n;
          let sxx = 0, syy = 0, sxy = 0; px.forEach(i => { if (lab2[i]) { const x = i % W - mx2, y = ((i / W) | 0) - my2; sxx += x * x; syy += y * y; sxy += x * y; } });
          const th = 0.5 * Math.atan2(2 * sxy, sxx - syy), ca = Math.cos(th), sa = Math.sin(th), us = new Float32Array(n), vs = new Float32Array(n), ls = new Float32Array(n), ci = []; let k = 0;
          px.forEach(i => { if (lab2[i]) { const x = i % W - mx2, y = ((i / W) | 0) - my2; us[k] = x * ca + y * sa; vs[k] = -x * sa + y * ca; ls[k] = lum(i); k++; } });
          const pc = (a, p) => { const t = Float32Array.from(a).sort(); return t[Math.max(0, Math.min(t.length - 1, Math.round(p * (t.length - 1))))]; };
          const u0 = pc(us, 0.015), u1 = pc(us, 0.985), v0 = pc(vs, 0.03), v1 = pc(vs, 0.97), len = u1 - u0, dep = v1 - v0;
          if (!(len > 6 && dep > 2)) return null;
          const ratio = len / dep, fill = n / (Math.PI / 4 * len * dep);
          if (ratio < 1.5 || ratio > 13 || fill < 0.55 || fill > 1.3 || len < 0.6 * Math.max(bw, bh)) return null;
          k = 0; const vm2 = (v0 + v1) / 2; px.forEach(i => { if (lab2[i]) { const u = us[k], v = vs[k]; k++; if (u >= u0 + len * 0.2 && u <= u0 + len * 0.8 && Math.abs(v - vm2) <= dep * 0.28) ci.push(i); } });
          const col = findBodyCol(d, ci);
          return { ok: true, ratio, ...findPattern(us, vs, ls, n, u0, len, v0, dep), col, tone: findTone(col), box: true, bySeg: true };
        };""")
open(P,'w',encoding='utf-8').write(s); print('ok')
