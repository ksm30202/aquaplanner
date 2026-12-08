p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf8').read()
a = """          if (tr.spiny) for (let k = 0; k < 7; k++) {   // hard spines stand a little proud of the membrane
            const x0 = ds - 0.035 * L - k * 0.045 * L, up = [0.34, 0.52, 0.66, 0.76, 0.84, 0.88, 0.9][k];
            ctx.beginPath(); ctx.moveTo(x0, -D * 0.46); ctx.lineTo(x0 - 0.035 * L, -D * 0.5 + (top + D * 0.5) * up); ctx.stroke();
          }"""
b = """          // hard spines: each one ends just under the fin's own edge (they used to follow a fixed list of heights and poked out of the membrane)
          const edgeY = (x) => {   // height of the long dorsal fin's upper edge at x
            if (!prof.dorsalLong || prof.dorsalEnd != null) return null;
            const s0 = prof.dorsalStart != null ? prof.dorsalStart * L : prof.finsBack ? -0.14 * L : 0.18 * L;
            const X = [s0, s0 - 0.12 * L, Math.min(-0.3 * L, s0 - 0.2 * L), pX - (sp.shape === 'betta' ? 0.14 * L : 0)], Y = [-D * 0.47, top, -D * (0.5 + prof.dorsal * 1.05), -pd * 0.5 - D * prof.dorsal * 0.35];
            const bz = (P, t) => { const u = 1 - t; return u * u * u * P[0] + 3 * u * u * t * P[1] + 3 * u * t * t * P[2] + t * t * t * P[3]; };
            let lo = 0, hi = 1; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (bz(X, m) > x) lo = m; else hi = m; }
            return bz(Y, (lo + hi) / 2);
          };
          if (tr.spiny) for (let k = 0; k < 7; k++) {
            const x0 = ds - 0.035 * L - k * 0.045 * L, x1 = x0 - 0.035 * L, up = [0.34, 0.52, 0.66, 0.76, 0.84, 0.88, 0.9][k], base = -D * 0.46;
            const ey = edgeY(x1), y1 = ey == null ? -D * 0.5 + (top + D * 0.5) * up : base + (ey - base) * 0.9;
            if (y1 > base - D * 0.03) continue;   // no room yet at the very front of the fin
            ctx.beginPath(); ctx.moveTo(x0, base); ctx.lineTo(x1, y1); ctx.stroke();
          }"""
assert s.count(a) == 1
open(p, 'w', encoding='utf8').write(s.replace(a, b))
print('ok')
