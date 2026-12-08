import re, sys
p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:70])
    s = s.replace(a, b)

# 1. body colour of the fish found (outline case)
rep("""        return { ok: true, ratio, ...findPattern(us, vs, ls, bestN, u0, len, v0, dep), box: !!bx, bb, fit };""",
"""        // body colour: the middle of the flank (head, tail and fin edges left out)
        const cc = [0, 0, 0, 0], vm2 = (v0 + v1) / 2; k = 0;
        for (let i = 0; i < N; i++) if (lab[i] === best) { const u = us[k], v = vs[k]; k++; if (u < u0 + len * 0.2 || u > u0 + len * 0.8 || Math.abs(v - vm2) > dep * 0.28) continue; cc[0] += d[i * 4]; cc[1] += d[i * 4 + 1]; cc[2] += d[i * 4 + 2]; cc[3]++; }
        const col = cc[3] > 20 ? [Math.round(cc[0] / cc[3]), Math.round(cc[1] / cc[3]), Math.round(cc[2] / cc[3])] : null;
        return { ok: true, ratio, ...findPattern(us, vs, ls, bestN, u0, len, v0, dep), col, tone: findTone(col), box: !!bx, bb, fit };""")

# 2. frame-only case
rep("""          const xm = (bx.x0 + bx.x1) / 2, ym = (bx.y0 + bx.y1) / 2, us = [], vs = [], ls = [];""",
"""          const xm = (bx.x0 + bx.x1) / 2, ym = (bx.y0 + bx.y1) / 2, us = [], vs = [], ls = [], cc = [0, 0, 0, 0];""")
rep("""            us.push(hz ? x - xm : y - ym); vs.push(hz ? y - ym : x - xm); ls.push(lum(y * W + x)); }
          return { ok: true, ratio, ...findPattern(us, vs, ls, us.length, -L2 / 2, L2, -D2 / 2, D2), box: true, byBox: true }; };""",
"""            us.push(hz ? x - xm : y - ym); vs.push(hz ? y - ym : x - xm); ls.push(lum(y * W + x));
            if (ex * ex + ey * ey < 0.3) { const i = y * W + x; cc[0] += d[i * 4]; cc[1] += d[i * 4 + 1]; cc[2] += d[i * 4 + 2]; cc[3]++; } }
          const col = cc[3] > 20 ? [Math.round(cc[0] / cc[3]), Math.round(cc[1] / cc[3]), Math.round(cc[2] / cc[3])] : null;
          return { ok: true, ratio, ...findPattern(us, vs, ls, us.length, -L2 / 2, L2, -D2 / 2, D2), col, tone: findTone(col), box: true, byBox: true }; };""")

# 3. tone classifier (placeholder thresholds, tuned after measuring the drawings)
rep("""      function findPattern(us, vs, ls, bestN, u0, len, v0, dep) {""",
"""      // body colour in three plain words; only a clear reading counts (photos differ in light and white balance)
      function findTone(c) {
        if (!c) return null;
        const [r, g, b] = c, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = r * 0.3 + g * 0.59 + b * 0.11, sat = mx ? (mx - mn) / mx : 0;
        let h = 0; if (mx > mn) { h = (mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4) * 60; if (h < 0) h += 360; }
        if (sat >= TONE_SAT && h >= 10 && h <= 80 && l >= 70) return 'y';
        if (l < 80) return 'k';
        if (sat < TONE_SAT * 0.6 && l >= 120) return 's';
        return null;
      }
      const TONE_SAT = 0.3;
      function findPattern(us, vs, ls, bestN, u0, len, v0, dep) {""")
open(p, 'w', encoding='utf-8').write(s)
print('ok')
