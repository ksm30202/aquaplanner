p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:60]); s = s.replace(a, b)
rep("""        const cc = [0, 0, 0, 0], vm2 = (v0 + v1) / 2; k = 0;
        for (let i = 0; i < N; i++) if (lab[i] === best) { const u = us[k], v = vs[k]; k++; if (u < u0 + len * 0.2 || u > u0 + len * 0.8 || Math.abs(v - vm2) > dep * 0.28) continue; cc[0] += d[i * 4]; cc[1] += d[i * 4 + 1]; cc[2] += d[i * 4 + 2]; cc[3]++; }
        const col = cc[3] > 20 ? [Math.round(cc[0] / cc[3]), Math.round(cc[1] / cc[3]), Math.round(cc[2] / cc[3])] : null;""",
"""        const ci = [], vm2 = (v0 + v1) / 2; k = 0;
        for (let i = 0; i < N; i++) if (lab[i] === best) { const u = us[k], v = vs[k]; k++; if (u >= u0 + len * 0.2 && u <= u0 + len * 0.8 && Math.abs(v - vm2) <= dep * 0.28) ci.push(i); }
        const col = findBodyCol(d, ci);""")
rep("ls = [], cc = [0, 0, 0, 0];", "ls = [], ci = [];")
rep("""            if (ex * ex + ey * ey < 0.3) { const i = y * W + x; cc[0] += d[i * 4]; cc[1] += d[i * 4 + 1]; cc[2] += d[i * 4 + 2]; cc[3]++; } }
          const col = cc[3] > 20 ? [Math.round(cc[0] / cc[3]), Math.round(cc[1] / cc[3]), Math.round(cc[2] / cc[3])] : null;""",
"""            if (ex * ex + ey * ey < 0.3) ci.push(y * W + x); }
          const col = findBodyCol(d, ci);""")
rep("""      function findHsl(c) {""",
"""      // the ground colour of the flank: the lighter half of the pixels, so dark bars, stripes and dots do not darken the reading
      function findBodyCol(d, idx) {
        if (idx.length < 20) return null;
        const lu = (i) => d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11, med = idx.map(lu).sort((a, b) => a - b)[idx.length >> 1], c = [0, 0, 0, 0];
        idx.forEach(i => { if (lu(i) >= med) { c[0] += d[i * 4]; c[1] += d[i * 4 + 1]; c[2] += d[i * 4 + 2]; c[3]++; } });
        return [Math.round(c[0] / c[3]), Math.round(c[1] / c[3]), Math.round(c[2] / c[3])];
      }
      function findHsl(c) {""")
open(p, 'w', encoding='utf-8').write(s); print('ok')
