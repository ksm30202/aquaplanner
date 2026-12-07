R='/home/user/aquaplanner/'; s=open(R+'index.html',encoding='utf-8').read()
def rep(a,b,n=1):
    global s; assert s.count(a)==n,(a[:80],s.count(a)); s=s.replace(a,b)
rep("        const ex = (tr.eyeX || (prof.bigHead ? 0.34 : 0.37)) * L;\n        const ey = -D * (tr.eyeY || (prof.eyeTop ? 0.32 : (prof.armored || prof.flatBelly ? 0.2 : (prof.depth > 0.7 ? 0.05 : 0.1))));\n",
"""        const ex = (tr.eyeX || (prof.bigHead ? 0.34 : 0.37)) * L - pt * 0.035 * L;   // a long snout carries the eye further back
        // the eye stays inside the head: find the forehead line above it and keep clear of it
        let ey = -D * (tr.eyeY || (prof.eyeTop ? 0.32 : (prof.armored || prof.flatBelly ? 0.2 : (prof.depth > 0.7 ? 0.05 : 0.1))));
        { const hp = prof.hump ? 0.62 : 0.5, x0 = nx, y0 = noseY, x1 = nx - (prof.snoutDown ? 0.06 * L : 0) - pt * 0.17 * L, y1 = noseY * pt * 0.7 - D * (prof.fore ?? (prof.hump ? 0.5 : 0.3)) * (1 - 0.5 * pt), x2 = peakX + (0.26 - 0.06 * pt) * L, y2 = -D * hp, x3 = peakX, y3 = -D * hp;
          let top = y3;
          for (const xq of [ex - er, ex, ex + er]) { let best = 1e9, yq = y3; for (let k = 0; k <= 40; k++) { const t = k / 40, u = 1 - t, bx = u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3; if (Math.abs(bx - xq) < best) { best = Math.abs(bx - xq); yq = u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3; } } top = Math.max(top, yq); }
          if (!(prof.eyeTop && pt === 0)) ey = Math.max(ey, top + er * 1.25); }
""")
open(R+'index.html','w',encoding='utf-8').write(s); print('ok')
