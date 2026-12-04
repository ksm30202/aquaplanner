p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:100]); s=s.replace(a,b)
rep("""        const topAt = (h) => {
          if (!h.poly) return Math.abs(nx - h.cx) <= h.half * 1.15 ? h.top : null;
          let best = null;
          h.poly.forEach((p0, i) => {
            const p1 = h.poly[(i + 1) % h.poly.length];
            if ((p0[0] - nx) * (p1[0] - nx) > 0 || p0[0] === p1[0]) return;""","""        const topAt = (h, X = nx) => {
          if (!h.poly) return Math.abs(X - h.cx) <= h.half * 1.15 ? h.top : null;
          let best = null;
          h.poly.forEach((p0, i) => {
            const p1 = h.poly[(i + 1) % h.poly.length];
            if ((p0[0] - X) * (p1[0] - X) > 0 || p0[0] === p1[0]) return;""")
# the loop body used nx for interpolation: switch to X
rep("""            const y = p0[1] + (p1[1] - p0[1]) * (nx - p0[0]) / (p1[0] - p0[0]);
            if (best === null || y < best) best = y;
          });
          return best;
        };
        const hits = (restOn || [])""","""            const y = p0[1] + (p1[1] - p0[1]) * (X - p0[0]) / (p1[0] - p0[0]);
            if (best === null || y < best) best = y;
          });
          return best;
        };
        const hits = (restOn || [])""")
rep("""          let lo = (best.h.cx - best.h.half - nx) * tank.w, hi = (best.h.cx + best.h.half - nx) * tank.w;
          if (best.h.poly) {
            const xs = []; const lim = best.y + 0.035;
            best.h.poly.forEach((p0, i) => { const p1 = best.h.poly[(i + 1) % best.h.poly.length];
              [[p0, p1]].forEach(([a, b]) => { if ((a[1] - lim) * (b[1] - lim) <= 0 && a[1] !== b[1]) xs.push(a[0] + (b[0] - a[0]) * (lim - a[1]) / (b[1] - a[1])); }); });
            if (xs.length >= 2) { lo = (Math.min(...xs) - nx) * tank.w; hi = (Math.max(...xs) - nx) * tank.w; }
          }
          groundY.rest = { lo, hi };   // px from the plant's base to the left / right edge of the stone top""","""          let lo = (best.h.cx - best.h.half - nx) * tank.w, hi = (best.h.cx + best.h.half - nx) * tank.w, prof = null;
          if (best.h.poly) {
            // follow the one surface the base sits on, outward from the base, while it stays continuous (a fork or the gap
            // between two branches ends it) → the rhizome is tied along that surface, never across open water
            const step = 0.0025, pts = [[0, 0]];
            let L = 0, R = 0;
            [-1, 1].forEach(dir => {
              let prev = best.y;
              for (let k = 1; k * step <= 0.14; k++) {
                const X = nx + dir * k * step, y = topAt(best.h, X);
                if (y === null || Math.abs(y - prev) > 0.012 || y - best.y > 0.05) break;
                prev = y; pts.push([(X - nx) * tank.w, (y - best.y) * tank.h]);
                if (dir < 0) L = k * step; else R = k * step;
              }
            });
            lo = -L * tank.w; hi = R * tank.w;
            prof = pts.sort((a, b) => a[0] - b[0]);
          }
          groundY.rest = { lo, hi, prof };   // px from the plant's base to the ends of the supporting surface, and its shape""")
# plant placement: keep the base on the surface after a shift, carry the profile
rep("""            const rootY = groundY(tank, item.ny, item.nx, ATTACHED_PLANTS.has(def.id) ? hardNorm.filter(h => !h.bask) : null, ATTACHED_PLANTS.has(def.id) ? 0 : groundSinkN() * tank.h);   // rooted plants sit on the same ground line as the bottom animals
            rested = groundY.rest;
            if (rested) {
              // tied onto a stone: keep the base over the stone (not hanging off its edge)
              const m = Math.min(itemW * 0.18, (rested.hi - rested.lo) / 2);
              const shift = Math.max(rested.lo + m, Math.min(rested.hi - m, 0));
              px += shift;
              rested = { lo: rested.lo - shift, hi: rested.hi - shift };
            }""","""            let rootY = groundY(tank, item.ny, item.nx, ATTACHED_PLANTS.has(def.id) ? hardNorm.filter(h => !h.bask) : null, ATTACHED_PLANTS.has(def.id) ? 0 : groundSinkN() * tank.h);   // rooted plants sit on the same ground line as the bottom animals
            rested = groundY.rest;
            if (rested) {
              // tied onto a stone: keep the base over the stone (not hanging off its edge)
              const m = Math.min(itemW * 0.18, (rested.hi - rested.lo) / 2);
              const shift = Math.max(rested.lo + m, Math.min(rested.hi - m, 0));
              px += shift;
              const surfAt = (x) => { const P = rested.prof; if (!P || P.length < 2) return 0; let i = 0; while (i < P.length - 2 && P[i + 1][0] < x) i++; const [a, b] = [P[i], P[i + 1]]; return b[0] === a[0] ? a[1] : a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); };
              const dy0 = surfAt(shift);
              rootY += dy0;   // the base moves along the surface, so it stays on it
              rested = { lo: rested.lo - shift, hi: rested.hi - shift, prof: rested.prof ? rested.prof.map(([x, y]) => [x - shift, y - dy0]) : null };
            }""")
rep("""          PLANT_ATTACH = rested ? (item.flip ? { lo: -rested.hi * 0.85, hi: -rested.lo * 0.85 } : { lo: rested.lo * 0.85, hi: rested.hi * 0.85 }) : null;""","""          PLANT_ATTACH = rested ? (item.flip ? { lo: -rested.hi * 0.92, hi: -rested.lo * 0.92, prof: rested.prof ? rested.prof.map(([x, y]) => [-x, y]).reverse() : null } : { lo: rested.lo * 0.92, hi: rested.hi * 0.92, prof: rested.prof }) : null;""")
# rhizome hugs the surface profile
rep("""      function rhizome(ctx, w, base, color) {
        const [x0, x1] = attachSpan(w);
        const drop = PLANT_ATTACH ? (x1 - x0) * 0.14 : 0;            // drapes over the rounded top of the stone
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1.2, w * 0.045);
        ctx.lineCap = 'round';
        ctx.beginPath();""","""      function rhizome(ctx, w, base, color) {
        const [x0, x1] = attachSpan(w);
        const P = PLANT_ATTACH?.prof?.filter(([x]) => x >= x0 - 0.5 && x <= x1 + 0.5);
        if (P && P.length >= 2) {      // tied along the wood / stone: the rhizome follows its surface, pressed onto it
          ctx.strokeStyle = color; ctx.lineWidth = Math.max(1.2, w * 0.045); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          const lift = -ctx.lineWidth * 0.15;
          ctx.beginPath(); P.forEach(([x, y], i) => { if (i) ctx.lineTo(x, base + y + lift); else ctx.moveTo(x, base + y + lift); }); ctx.stroke();
          // a few short roots gripping the surface
          ctx.strokeStyle = 'rgba(214, 211, 209, 0.55)'; ctx.lineWidth = Math.max(0.4, w * 0.01);
          for (let k = 1; k < P.length - 1; k += Math.max(1, Math.floor(P.length / 5))) { const [x, y] = P[k]; ctx.beginPath(); ctx.moveTo(x, base + y); ctx.lineTo(x + w * 0.02, base + y + w * 0.035); ctx.stroke(); }
          return;
        }
        const drop = PLANT_ATTACH ? (x1 - x0) * 0.14 : 0;            // drapes over the rounded top of the stone
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1.2, w * 0.045);
        ctx.lineCap = 'round';
        ctx.beginPath();""")
open(p,'w').write(s)
print('ok')
