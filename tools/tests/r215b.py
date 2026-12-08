import re
p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf8').read()

def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70])
    s = s.replace(a, b)

def setcol(id, c, f):
    global s
    m = re.search(r"(id: '" + id + r"'.*?color: )'#[0-9a-f]+', finColor: '#[0-9a-f]+'", s)
    assert m, id
    s = s[:m.start()] + m.group(1) + "'" + c + "', finColor: '" + f + "'" + s[m.end():]

setcol('sh_nerite', '#d9a91a', '#1c1a16')
setcol('sh_horn_snail', '#c9b545', '#1e1b14')
setcol('sh_kr_snail', '#3d3a26', '#c9c2a8')
setcol('sh_kr_mud_snail', '#5d5a32', '#3b381f')

# foot and feelers: short and thin on all but the apple snail (whose tentacles are very long)
rep("""        const ext = Math.sin(phase * 0.5) * 0.02 * L;
        const skin = sp.id === 'sh_apple_snail' ? '#d6b25e' : (sp.id === 'sh_kr_snail' ? '#57534e' : '#cbd5e1');
        ctx.fillStyle = mixColor(skin, skin, 0, 0.92);
        ctx.beginPath();
        ctx.ellipse(0.05 * L + ext, 0.36 * L, 0.5 * L, 0.075 * L, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(0.45 * L + ext, 0.29 * L, 0.1 * L, 0.07 * L, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = shade(skin, -0.2, 0.9);
        ctx.lineWidth = Math.max(0.6, L * 0.018);
        ctx.beginPath();
        ctx.moveTo(0.5 * L + ext, 0.26 * L);
        ctx.quadraticCurveTo(0.62 * L + ext, 0.18 * L, 0.7 * L + ext, 0.1 * L);
        ctx.moveTo(0.46 * L + ext, 0.25 * L);
        ctx.quadraticCurveTo(0.55 * L + ext, 0.14 * L, 0.6 * L + ext, 0.06 * L);
        ctx.stroke();
""",
    """        const ext = Math.sin(phase * 0.5) * 0.02 * L;
        const id = sp.id, apple = id === 'sh_apple_snail', dome = id === 'sh_nerite' || id === 'sh_horn_snail';
        const skin = apple ? '#d6b25e' : (id === 'sh_kr_snail' || id === 'sh_kr_mud_snail') ? '#4b4a45' : dome ? '#6b6a62' : '#cbd5e1';
        ctx.fillStyle = mixColor(skin, skin, 0, 0.92);
        ctx.beginPath();
        ctx.ellipse(0.05 * L + ext, 0.36 * L, (dome ? 0.44 : 0.5) * L, (dome ? 0.045 : 0.075) * L, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse((dome ? 0.42 : 0.45) * L + ext, (dome ? 0.31 : 0.29) * L, (dome ? 0.07 : 0.1) * L, (dome ? 0.05 : 0.07) * L, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = shade(skin, -0.2, 0.9);
        ctx.lineCap = 'round';
        const tl = apple ? 1 : 0.42, tw = apple ? 0.018 : id === 'sh_kr_mud_snail' ? 0.022 : 0.011;   // feeler length and thickness
        ctx.lineWidth = Math.max(0.6, L * tw);
        const hx = (dome ? 0.46 : 0.5) * L + ext, hy = (dome ? 0.29 : 0.26) * L;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.quadraticCurveTo(hx + 0.12 * L * tl, hy - 0.08 * L * tl, hx + 0.2 * L * tl, hy - 0.16 * L * tl);
        ctx.moveTo(hx - 0.04 * L, hy - 0.01 * L);
        ctx.quadraticCurveTo(hx + 0.05 * L * tl, hy - 0.12 * L * tl, hx + 0.1 * L * tl, hy - 0.2 * L * tl);
        ctx.stroke();
""")

# tall-spired snails: one continuous cone of overlapping whorls
rep("""        if (sp.id === 'sh_kr_snail') {
          for (let k = 5; k >= 0; k--) {
            const r = 0.22 * L * (1 - k * 0.13);
            const cx = 0.02 * L - k * 0.085 * L, cy = 0.17 * L - k * 0.06 * L;""",
    """        if (id === 'sh_kr_snail' || id === 'sh_kr_mud_snail') {
          // 다슬기: a long narrow cone (about 2.5 times as long as wide) with a worn pale tip; 논우렁이: a wide body whorl and a short pointed spire
          const mud = id === 'sh_kr_mud_snail', n = mud ? 5 : 8, r0 = (mud ? 0.27 : 0.16) * L, shr = mud ? 0.17 : 0.105, step = (mud ? 0.085 : 0.074) * L;
          for (let k = n - 1; k >= 0; k--) {
            const r = r0 * (1 - k * shr), tip = !mud && k >= n - 2;
            const cx = 0.02 * L - k * step * 0.8, cy = (mud ? 0.12 : 0.2) * L - k * step * 0.6;
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(mud ? -0.75 : -0.65);
            const g = ctx.createLinearGradient(0, -r, 0, r);
            g.addColorStop(0, tip ? acc : shade(col, 0.3));
            g.addColorStop(1, tip ? shade(acc, -0.3) : shade(col, -0.45));
            ctx.beginPath();
            ctx.ellipse(0, 0, r, r * (mud ? 0.72 : 0.55), 0, 0, Math.PI * 2);
            ctx.fillStyle = g;
            ctx.fill();
            if (mud && k === 0) {   // growth lines on the body whorl, the brown lid in the opening
              ctx.save(); ctx.clip(); ctx.strokeStyle = shade(acc, 0, 0.55); ctx.lineWidth = Math.max(0.5, L * 0.007);
              for (let j = -3; j <= 3; j++) { ctx.beginPath(); ctx.moveTo(j * r * 0.25, -r); ctx.quadraticCurveTo(j * r * 0.25 + r * 0.12, 0, j * r * 0.25, r); ctx.stroke(); }
              ctx.restore();
              ctx.beginPath(); ctx.ellipse(r * 0.55, r * 0.3, r * 0.32, r * 0.24, 0.4, 0, Math.PI * 2); ctx.fillStyle = '#6b4a2a'; ctx.fill();
            }
            ctx.strokeStyle = shade(col, -0.6, 0.6);
            ctx.lineWidth = lw;
            ctx.stroke();
            ctx.restore();
          }
          return;
        }
        if (dome) {
          // nerites: a low half-dome that hugs the surface, the tiny spire off to the rear; stripes run from the top down to the rim
          const horn = id === 'sh_horn_snail', y0 = 0.31 * L;
          const shell = () => { ctx.beginPath(); ctx.moveTo(-0.42 * L, y0); ctx.bezierCurveTo(-0.46 * L, -0.02 * L, -0.3 * L, -0.24 * L, -0.12 * L, -0.25 * L); ctx.bezierCurveTo(0.14 * L, -0.27 * L, 0.42 * L, -0.08 * L, 0.42 * L, y0); ctx.closePath(); };
          const g = ctx.createRadialGradient(-0.12 * L, -0.12 * L, 0.03 * L, -0.05 * L, 0.05 * L, 0.5 * L);
          g.addColorStop(0, shade(col, 0.35)); g.addColorStop(0.6, col); g.addColorStop(1, shade(col, -0.4));
          shell(); ctx.fillStyle = g; ctx.fill();
          ctx.save(); shell(); ctx.clip();
          const ax = -0.24 * L, ay = -0.18 * L;   // the spire
          ctx.strokeStyle = mixColor(acc, acc, 0, 0.88); ctx.lineJoin = 'round';
          const nS = horn ? 5 : 13;
          for (let i = 0; i < nS; i++) {
            const t = (i + 0.5) / nS, tx = -0.62 * L + t * 1.24 * L, ty = y0 + 0.02 * L;
            ctx.lineWidth = horn ? 0.06 * L : 0.022 * L;
            ctx.beginPath(); ctx.moveTo(ax, ay);
            for (let k = 1; k <= 6; k++) { const f = k / 6, zz = (k % 2 ? 1 : -1) * (horn ? 0 : 0.018 * L); ctx.lineTo(ax + (tx - ax) * f + zz, ay + (ty - ay) * f); }
            ctx.stroke();
          }
          ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'; ctx.beginPath(); ctx.ellipse(-0.05 * L, -0.14 * L, 0.18 * L, 0.06 * L, -0.15, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          shell(); ctx.strokeStyle = shade(col, -0.55, 0.65); ctx.lineWidth = lw; ctx.stroke();
          ctx.beginPath(); ctx.arc(ax, ay, 0.025 * L, 0, Math.PI * 2); ctx.fillStyle = shade(col, -0.3); ctx.fill();
          if (horn) {   // a few thin horns on the upper rear shoulder, pointing back
            ctx.fillStyle = '#1e1b14';
            [[-0.36, -0.12, -2.5], [-0.27, -0.2, -2.1], [-0.15, -0.25, -1.8], [-0.41, 0.0, -2.8]].forEach(([x, y, a]) => {
              const bx = x * L, by = y * L; ctx.beginPath(); ctx.moveTo(bx - 0.015 * L, by); ctx.lineTo(bx + Math.cos(a) * 0.12 * L, by + Math.sin(a) * 0.12 * L); ctx.lineTo(bx + 0.015 * L, by + 0.01 * L); ctx.fill(); });
          }
          return;
        }
        if (false) {
          for (let k = 5; k >= 0; k--) {
            const r = 0.22 * L * (1 - k * 0.13);
            const cx = 0.02 * L - k * 0.085 * L, cy = 0.17 * L - k * 0.06 * L;""")
open(p, 'w', encoding='utf8').write(s)
print('ok')
s = open(p, encoding='utf8').read()
i = s.index("        if (false) {\n")
j = s.index("          return;\n        }\n", i) + len("          return;\n        }\n")
s = s[:i] + s[j:]
open(p, 'w', encoding='utf8').write(s)
print('dead block removed')
