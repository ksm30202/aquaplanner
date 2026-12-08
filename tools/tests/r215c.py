p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf8').read()
i = s.index("        if (id === 'sh_kr_snail' || id === 'sh_kr_mud_snail') {")
j = s.index("        if (dome) {", i)
new = """        if (id === 'sh_kr_snail' || id === 'sh_kr_mud_snail') {
          // one smooth cone lying on the bottom, apex up and back. 다슬기: long and narrow (about 2.5 : 1) with a worn pale tip;
          // 논우렁이: a wide, rounded body whorl and a short pointed spire, a brown lid in the opening
          const mud = id === 'sh_kr_mud_snail', Lc = (mud ? 0.42 : 0.64) * L, rB = (mud ? 0.25 : 0.135) * L, nW = mud ? 3 : 7, bulge = mud ? 0.28 : 0.1;
          ctx.save(); ctx.translate((mud ? 0.02 : 0.1) * L, (mud ? 0.1 : 0.2) * L); ctx.rotate(mud ? -0.55 : -0.42);
          const hw = (x) => rB * Math.max(0, 1 + x / Lc);   // half-width along the axis (x from 0 at the base to -Lc at the apex)
          const cone = () => {
            ctx.beginPath(); ctx.moveTo(-Lc, 0);
            ctx.quadraticCurveTo(-Lc * 0.45, -hw(-Lc * 0.45) * (1 + bulge * 2), -0.15 * rB, -rB);
            ctx.bezierCurveTo(0.55 * rB, -rB * 1.02, rB * 0.95, -rB * 0.4, rB * 0.85, 0);
            ctx.bezierCurveTo(rB * 0.75, rB * 0.6, 0.4 * rB, rB * 1.02, -0.15 * rB, rB);
            ctx.quadraticCurveTo(-Lc * 0.45, hw(-Lc * 0.45) * (1 + bulge * 2), -Lc, 0);
            ctx.closePath();
          };
          const g = ctx.createLinearGradient(0, -rB, 0, rB);
          g.addColorStop(0, shade(col, 0.3)); g.addColorStop(0.5, col); g.addColorStop(1, shade(col, -0.45));
          cone(); ctx.fillStyle = g; ctx.fill();
          ctx.save(); cone(); ctx.clip();
          if (!mud) { const tg = ctx.createLinearGradient(-Lc, 0, -Lc * 0.6, 0); tg.addColorStop(0, acc); tg.addColorStop(1, 'rgba(201, 194, 168, 0)'); ctx.fillStyle = tg; ctx.fillRect(-Lc, -rB, Lc * 0.5, 2 * rB); }   // worn tip
          ctx.strokeStyle = shade(col, -0.6, 0.55); ctx.lineWidth = Math.max(0.6, L * 0.009);
          for (let k = 1; k <= nW; k++) {   // sutures between the whorls
            const x = -Lc * (mud ? [0, 0.42, 0.66, 0.84][k] : k / (nW + 1) * 0.95 + 0.02), h2 = hw(x) * (1 + bulge * 2);
            ctx.beginPath(); ctx.moveTo(x - h2 * 0.35, -h2 * 1.1); ctx.quadraticCurveTo(x + h2 * 0.3, 0, x - h2 * 0.05, h2 * 1.1); ctx.stroke();
          }
          if (mud) {   // growth lines on the body whorl
            ctx.strokeStyle = shade(acc, 0, 0.45); ctx.lineWidth = Math.max(0.5, L * 0.006);
            for (let j = 0; j < 6; j++) { const x = -0.12 * rB - j * 0.22 * rB; ctx.beginPath(); ctx.moveTo(x - 0.2 * rB, -rB); ctx.quadraticCurveTo(x + 0.2 * rB, 0, x, rB); ctx.stroke(); }
          }
          ctx.fillStyle = 'rgba(255, 255, 255, 0.16)'; ctx.beginPath(); ctx.ellipse(-Lc * 0.4, -rB * 0.45, Lc * 0.35, rB * 0.14, 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          cone(); ctx.strokeStyle = shade(col, -0.6, 0.65); ctx.lineWidth = lw; ctx.stroke();
          if (mud) { ctx.beginPath(); ctx.ellipse(rB * 0.5, rB * 0.45, rB * 0.36, rB * 0.26, 0.5, 0, Math.PI * 2); ctx.fillStyle = '#6b4a2a'; ctx.fill(); ctx.strokeStyle = 'rgba(40, 28, 16, 0.6)'; ctx.stroke(); }
          ctx.restore();
          return;
        }
"""
s = s[:i] + new + s[j:]

def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70])
    s = s.replace(a, b)
# nerites: lower dome, bolder zigzag stripes spread over the shell rather than meeting in one point
rep("const shell = () => { ctx.beginPath(); ctx.moveTo(-0.42 * L, y0); ctx.bezierCurveTo(-0.46 * L, -0.02 * L, -0.3 * L, -0.24 * L, -0.12 * L, -0.25 * L); ctx.bezierCurveTo(0.14 * L, -0.27 * L, 0.42 * L, -0.08 * L, 0.42 * L, y0); ctx.closePath(); };",
    "const shell = () => { ctx.beginPath(); ctx.moveTo(-0.42 * L, y0); ctx.bezierCurveTo(-0.46 * L, 0.06 * L, -0.3 * L, -0.12 * L, -0.12 * L, -0.13 * L); ctx.bezierCurveTo(0.14 * L, -0.15 * L, 0.44 * L, -0.02 * L, 0.42 * L, y0); ctx.closePath(); };")
rep("const ax = -0.24 * L, ay = -0.18 * L;   // the spire", "const ax = -0.24 * L, ay = -0.08 * L;   // the spire")
rep("""          const nS = horn ? 5 : 13;
          for (let i = 0; i < nS; i++) {
            const t = (i + 0.5) / nS, tx = -0.62 * L + t * 1.24 * L, ty = y0 + 0.02 * L;
            ctx.lineWidth = horn ? 0.06 * L : 0.022 * L;
            ctx.beginPath(); ctx.moveTo(ax, ay);
            for (let k = 1; k <= 6; k++) { const f = k / 6, zz = (k % 2 ? 1 : -1) * (horn ? 0 : 0.018 * L); ctx.lineTo(ax + (tx - ax) * f + zz, ay + (ty - ay) * f); }
            ctx.stroke();
          }""",
    """          const nS = horn ? 5 : 9;
          for (let i = 0; i < nS; i++) {
            const t = (i + 0.5) / nS, tx = -0.6 * L + t * 1.2 * L, ty = y0 + 0.02 * L, sx = ax + (t - 0.5) * 0.36 * L, sy = ay - 0.08 * L;
            ctx.lineWidth = horn ? 0.055 * L : 0.03 * L;
            ctx.beginPath(); ctx.moveTo(sx, sy);
            for (let k = 1; k <= 7; k++) { const f = k / 7, zz = (k % 2 ? 1 : -1) * (horn ? 0 : 0.03 * L); ctx.lineTo(sx + (tx - sx) * f + zz, sy + (ty - sy) * f); }
            ctx.stroke();
          }""")
rep("[[-0.36, -0.12, -2.5], [-0.27, -0.2, -2.1], [-0.15, -0.25, -1.8], [-0.41, 0.0, -2.8]]", "[[-0.36, -0.02, -2.5], [-0.27, -0.09, -2.15], [-0.15, -0.13, -1.85], [-0.41, 0.09, -2.8]]")
rep("ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'; ctx.beginPath(); ctx.ellipse(-0.05 * L, -0.14 * L, 0.18 * L, 0.06 * L, -0.15, 0, Math.PI * 2); ctx.fill();",
    "ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'; ctx.beginPath(); ctx.ellipse(-0.05 * L, -0.06 * L, 0.18 * L, 0.04 * L, -0.1, 0, Math.PI * 2); ctx.fill();")
open(p, 'w', encoding='utf8').write(s)
print('ok')
