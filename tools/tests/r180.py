# r180: plant art checked against reference photos — colours and leaf shapes
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
assert 'opts.lobes' not in s
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:90], s.count(a))
    s = s.replace(a, b)
# 1. lobed (pinnate) leaf outline
rep("""        if (opts.wavy) {
          const n = 8;
          for (let i = 1; i <= n; i++) { const k = i / n; ctx.lineTo(len * k, -Math.sin(k * Math.PI) * wid * (i % 2 ? 1.1 : 0.82)); }""",
"""        if (opts.lobes) {   // deeply cut leaf: lobes point forward, the cuts reach almost to the midrib
          const n = opts.lobes, cut = opts.cut ?? 0.24, side = (sg) => {
            const P = [];
            for (let i = 0; i < n; i++) {
              const k0 = (i + 0.15) / (n + 0.6), k1 = (i + 0.95) / (n + 0.6), env = 0.55 + 0.45 * Math.sin(Math.min(1, k1 * 1.25) * Math.PI);
              P.push([len * k0, sg * wid * cut * 0.7], [len * (k1 + 0.04), sg * wid * 1.15 * env], [len * (k1 + 0.02), sg * wid * cut]);
            }
            return P;
          };
          const U = side(-1), D = side(1).reverse();
          for (let i = 0; i < U.length; i += 3) { ctx.lineTo(U[i][0], U[i][1]); ctx.quadraticCurveTo(U[i][0] + (U[i + 1][0] - U[i][0]) * 0.35, U[i + 1][1], U[i + 1][0], U[i + 1][1]); ctx.lineTo(U[i + 2][0], U[i + 2][1]); }
          ctx.quadraticCurveTo(len * 0.9, -wid * 0.3, len, 0); ctx.quadraticCurveTo(len * 0.9, wid * 0.3, D[0][0], D[0][1]);
          for (let i = 0; i < D.length; i += 3) { ctx.lineTo(D[i + 1][0], D[i + 1][1]); ctx.quadraticCurveTo(D[i + 2][0] + (D[i + 1][0] - D[i + 2][0]) * 0.35, D[i + 1][1], D[i + 2][0], D[i + 2][1]); }
        } else if (opts.wavy) {
          const n = 8;
          for (let i = 1; i <= n; i++) { const k = i / n; ctx.lineTo(len * k, -Math.sin(k * Math.PI) * wid * (i % 2 ? 1.1 : 0.82)); }""")
rep("const fore = i % 2 === 1, opts = { rib: cfg.rib, round: cfg.round };", "const fore = i % 2 === 1, opts = { rib: cfg.rib, round: cfg.round, lobes: cfg.lobes, cut: cfg.cut };")
rep("            const opts = { rib: cfg.rib, round: cfg.round };\n            [-0.42, 0.42, 0]", "            const opts = { rib: cfg.rib, round: cfg.round, lobes: cfg.lobes, cut: cfg.cut };\n            [-0.42, 0.42, 0]")
rep("round: !!p.round, whorl: !!p.whorl, rib: p.round ? 'rgba(236, 252, 203, 0.45)' : undefined,", "round: !!p.round, whorl: !!p.whorl, lobes: p.lobes, cut: p.cut, rib: p.rib || (p.round ? 'rgba(236, 252, 203, 0.45)' : undefined),")
rep("plantLeaf(ctx, 0, base, len, w * p.lw, ang, pick(), { rib: 'rgba(220, 252, 231, 0.5)', veins: 3, gloss: true });", "plantLeaf(ctx, 0, base, len, w * p.lw, ang, pick(), p.lobes ? { lobes: p.lobes, cut: p.cut, rib: p.rib || 'rgba(220, 252, 231, 0.4)' } : { rib: 'rgba(220, 252, 231, 0.5)', veins: 3, gloss: true });")
# 2. parametric plants
def art(pid, new):
    global s
    import re
    m = re.search(r"        %s: \{[^\n]*\},\n" % pid, s); assert m, pid
    s = s[:m.start()] + "        %s: %s,\n" % (pid, new) + s[m.end():]
art('pl_staurogyne', "{ form: 'stem', stems: 5, leafLen: 0.17, leafWid: 0.036, spread: 1.15, stemColor: '#3f6212', rib: 'rgba(236, 252, 203, 0.4)', c0: '#15803d', c1: '#4ade80' }")
art('pl_riccia', "{ form: 'carpet', leaf: 0.03, c0: '#4d9a0f', c1: '#bef264' }")
art('pl_water_wisteria', "{ form: 'stem', stems: 3, leafLen: 0.27, leafWid: 0.075, spread: 1.2, stemColor: '#4d7c0f', lobes: 4, rib: 'rgba(236, 252, 203, 0.45)', c0: '#65a30d', c1: '#bef264' }")
art('pl_water_sprite', "{ form: 'rosette', n: 9, len: 0.9, lw: 0.12, lobes: 5, cut: 0.14, c0: '#4d7c0f', c1: '#a3e635' }")
art('pl_ammannia', "{ form: 'stem', stems: 4, leafLen: 0.25, leafWid: 0.022, spread: 1.15, stemColor: '#7c2d12', c0: '#a3541e', c1: '#e08a4a', tip: '#d9482b', tipStart: 0.5 }")
art('pl_hygro_pinnatifida', "{ form: 'rosette', n: 8, len: 0.72, lw: 0.085, lobes: 5, cut: 0.3, rib: 'rgba(254, 215, 170, 0.45)', c0: '#6b3a1e', c1: '#7a8a2a' }")
art('pl_anubias_petite', "{ form: 'epiphyte', n: 8, leafLen: 0.27, leafWid: 0.12, c0: '#14532d', c1: '#16a34a' }")
rep("plantLeaf(ctx, px, py, H * p.leafLen * (0.75 + rnd() * 0.3), w * p.leafWid, ang, pick(), { rib: 'rgba(187, 247, 208, 0.45)', veins: 4, gloss: true });", "plantLeaf(ctx, px, py, H * p.leafLen * (0.75 + rnd() * 0.3), w * p.leafWid, ang, pick(), { rib: 'rgba(187, 247, 208, 0.28)', veins: 4, gloss: true, round: true });")
rep("        pl_javafern_windelov: { alias: 'pl_javafern' },\n", "")
# 3. hand-drawn plants
rep("plantLeaf(ctx, px, py, H * (0.38 + rnd() * 0.2), w * 0.11, ang, mixColor('#14532d', '#166534', rnd()), { rib: 'rgba(134, 239, 172, 0.45)', veins: 4, gloss: true });",
    "plantLeaf(ctx, px, py, H * (0.32 + rnd() * 0.14), w * 0.16, ang, mixColor('#14532d', '#1b6b38', rnd()), { rib: 'rgba(134, 239, 172, 0.3)', veins: 4, gloss: true, round: true });   // broad, rounded, dark and glossy")
rep("plantLeaf(ctx, bx, base, len, w * 0.07, ang, mixColor('#0f766e', '#134e4a', rnd()), { wavy: true, rib: 'rgba(45, 212, 191, 0.35)' });\n            ctx.fillStyle = 'rgba(103, 232, 249, 0.75)';",
    "plantLeaf(ctx, bx, base, len, w * 0.07, ang, mixColor('#15463f', '#173b2c', rnd()), { wavy: true, rib: 'rgba(94, 190, 170, 0.3)' });   // dark blue-green; the pale dots are small\n            ctx.fillStyle = 'rgba(204, 240, 240, 0.5)';")
rep("ctx.arc(bx + Math.cos(ang) * len * f + (rnd() - 0.5) * w * 0.04, base + Math.sin(ang) * len * f, Math.max(0.5, w * 0.01), 0, Math.PI * 2);", "ctx.arc(bx + Math.cos(ang) * len * f + (rnd() - 0.5) * w * 0.04, base + Math.sin(ang) * len * f, Math.max(0.4, w * 0.006), 0, Math.PI * 2);")
rep("        } else if (id === 'pl_javafern') {", "        } else if (id === 'pl_javafern' || id === 'pl_javafern_windelov') {\n          const lace = id === 'pl_javafern_windelov';   // Windeløv: every leaf tip splits into a small tassel")
rep("""            plantLeaf(ctx, (i - n / 2) * w * 0.04 * (PLANT_ATTACH ? ATTACH_GATHER : 1), base, H * (0.6 + rnd() * 0.38), w * 0.065, ang, mixColor('#15803d', '#22c55e', rnd() * 0.5), { rib: 'rgba(20, 83, 45, 0.85)', veins: 6 });
""", """            const lx = (i - n / 2) * w * 0.04 * (PLANT_ATTACH ? ATTACH_GATHER : 1), ll = H * (0.6 + rnd() * 0.38) * (lace ? 0.82 : 1), lc = mixColor('#15803d', '#22c55e', rnd() * 0.5);
            plantLeaf(ctx, lx, base, ll, w * (lace ? 0.05 : 0.065), ang, lc, { rib: 'rgba(20, 83, 45, 0.85)', veins: 6 });
            if (lace) {
              const tx = lx + Math.cos(ang) * ll * 0.86, ty = base + Math.sin(ang) * ll * 0.86;
              for (let k = -2; k <= 2; k++) plantLeaf(ctx, tx, ty, ll * 0.2 * (1 - Math.abs(k) * 0.12), w * 0.016, ang + k * 0.36, lc, {});
            }
""")
rep("const col = i % 2 ? mixColor('#7c2d12', '#a16207', rnd() * 0.5) : mixColor('#4d7c0f', '#7c2d12', rnd() * 0.6);", "const col = i % 2 ? mixColor('#6b4423', '#8a6a2f', rnd() * 0.6) : mixColor('#55632a', '#6b4423', rnd() * 0.7);   // bronze to olive, not orange")
rep("          for (let i = 0; i < 4; i++) {\n            const ang = fan(4, i, 1.1) + sway(i, 0.6);", "          for (let i = 0; i < 5; i++) {\n            const ang = fan(5, i, 1.25) + sway(i, 0.6);")
rep("plantLeaf(ctx, px, py, pl, pl * 0.22, ang - 1.0, 'rgba(16, 185, 129, 0.78)', { rib: 'rgba(6, 95, 70, 0.6)' });", "plantLeaf(ctx, px, py, pl, pl * 0.34, ang - 1.0, 'rgba(6, 110, 78, 0.88)', { rib: 'rgba(3, 60, 45, 0.6)', lobes: 3, cut: 0.5 });")
rep("plantLeaf(ctx, px, py, pl, pl * 0.22, ang + 1.0, 'rgba(16, 185, 129, 0.78)', { rib: 'rgba(6, 95, 70, 0.6)' });", "plantLeaf(ctx, px, py, pl, pl * 0.34, ang + 1.0, 'rgba(6, 110, 78, 0.88)', { rib: 'rgba(3, 60, 45, 0.6)', lobes: 3, cut: 0.5 });")
rep("const c0 = red ? '#e11d48' : (id === 'pl_salvinia' ? '#a3e635' : '#4ade80');", "const c0 = red ? mixColor('#7f9a3c', '#b4232f', 0.3 + rnd() * 0.6) : (id === 'pl_salvinia' ? '#a3e635' : '#4ade80');   // red root floater: green leaves that redden in strong light")
open(R + 'index.html', 'w', encoding='utf-8').write(s); print('ok')
