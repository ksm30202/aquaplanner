R='/home/user/aquaplanner/'; s=open(R+'index.html',encoding='utf-8').read()
a=s.index("        const ex = (tr.eyeX || (prof.bigHead ? 0.34 : 0.37)) * L - pt *"); b=s.index("// test hook: clearance between the eye and the forehead line, in eye radii"); b=s.index("\n",b)+1
new="""        // the eye stays inside the head: measure the forehead line above it and the throat line below it, slide the eye back
        // along a long snout until the head is tall enough to hold it, then keep it clear of both lines
        let ex = (tr.eyeX || (prof.bigHead ? 0.34 : 0.37)) * L - pt * 0.035 * L;
        let ey = -D * (tr.eyeY || (prof.eyeTop ? 0.32 : (prof.armored || prof.flatBelly ? 0.2 : (prof.depth > 0.7 ? 0.05 : 0.1))));
        {
          const hp = prof.hump ? 0.62 : 0.5, bz = (t, a0, a1, a2, a3) => { const u = 1 - t; return u * u * u * a0 + 3 * u * u * t * a1 + 3 * u * t * t * a2 + t * t * t * a3; };
          const T = [nx, noseY, nx - (prof.snoutDown ? 0.06 * L : 0) - pt * 0.17 * L, noseY * pt * 0.7 - D * (prof.fore ?? (prof.hump ? 0.5 : 0.3)) * (1 - 0.5 * pt), peakX + (0.26 - 0.06 * pt) * L, -D * hp, peakX, -D * hp];
          const qx = nx - (0.04 + 0.1 * pt) * L, qy = D * 0.44 - (D * 0.44 - noseY) * 0.45 * pt;   // flat belly: a quadratic, written as a cubic
          const B = prof.flatBelly
            ? [nx, noseY, nx + (qx - nx) * 2 / 3, noseY + (qy - noseY) * 2 / 3, 0.15 * L + (qx - 0.15 * L) * 2 / 3, D * 0.44 + (qy - D * 0.44) * 2 / 3, 0.15 * L, D * 0.44]
            : [nx, noseY, nx - pt * 0.15 * L, D * 0.32 - (D * 0.32 - noseY) * 0.6 * pt, (0.3 - 0.04 * pt) * L, D * 0.5 * b, 0.08 * L, D * 0.5 * b];
          const edge = (C, xq) => { let best = 1e9, yq = C[7]; for (let k = 0; k <= 40; k++) { const t = k / 40, bx = bz(t, C[0], C[2], C[4], C[6]); if (Math.abs(bx - xq) < best) { best = Math.abs(bx - xq); yq = bz(t, C[1], C[3], C[5], C[7]); } } return yq; };
          const span = (x) => [Math.max(edge(T, x - er), edge(T, x), edge(T, x + er)), Math.min(edge(B, x - er), edge(B, x), edge(B, x + er))];
          let [top, bot] = span(ex);
          if (pt > 0) for (let k = 0; k < 14 && bot - top < er * 3.1; k++) { ex -= 0.01 * L; [top, bot] = span(ex); }
          if (!(prof.eyeTop && pt === 0)) { const lo = top + er * 1.25, hi = bot - er * 1.25; ey = hi < lo ? (top + bot) / 2 : Math.min(hi, Math.max(lo, ey)); }
          if (window.__eyeDbg) window.__eyeDbg[sp.id] = Math.min(ey - er - top, bot - ey - er) / er;   // test hook: clearance between the eye and the head outline, in eye radii
        }
"""
s=s[:a]+new+s[b:]; open(R+'index.html','w',encoding='utf-8').write(s); print('ok')
