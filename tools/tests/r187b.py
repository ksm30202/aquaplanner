R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
a = s.index("        const LAT = 3.0, VERT = 0.28, kk"); b = s.index("      function drawFishIllustration(ctx, sp, w, h, phase = 0) {")
s = s[:a] + """        const LAT = 3.0, VERT = st.vert ?? 0.28, kk = Math.PI * 2 * st.k, den = 1 - st.start;
        // neighbouring strips that are turned about as much and sit at the same height go down as one piece
        let xr = w / 2, r1 = -1, r0 = 0, rW = 0, rQ = 0, rC = 0;
        const put = () => { if (r1 >= 0) { ctx.drawImage(spr, r0, 0, r1 - r0, OH, xr - rW - 0.35 / S, -h / 2 + rQ, rW + 0.35 / S, h); xr -= rW; r1 = -1; } };
        for (let i = N - 1; i >= 0; i--) {
          const sx0 = Math.floor(i * OW / N), sx1 = Math.floor((i + 1) * OW / N);
          const xl = -w / 2 + (sx0 + sx1) / 2 / S;                       // strip centre, fish frame
          const t = Math.max(0, Math.min(1, (head - xl) / span));        // 0 at the nose → 1 at the tail tip
          const u = Math.max(0, (t - st.start) / den), e = Math.pow(u, st.pow), a = kk * t - ent.phase;
          const slope = (u > 0 ? LAT * amp / span * (st.pow * Math.pow(u, st.pow - 1) / den * Math.sin(a) + e * kk * Math.cos(a)) : 0) + bend * 0.5 * t;
          const sc = 1 / Math.sqrt(1 + slope * slope), cq = Math.round(sc * 16);
          const q = Math.round((VERT * amp * e * Math.sin(a) + bend * len * 0.16 * t * t) * S * 2) / (S * 2);
          if (r1 >= 0 && (cq !== rC || q !== rQ)) put();
          if (r1 < 0) { r1 = sx1; rW = 0; rQ = q; rC = cq; }
          r0 = sx0; rW += (sx1 - sx0) / S * sc;
        }
        put();
      }

""" + s[b:]
x = "if (sh === 'weatherloach' || sh === 'loach') return { amp: 0.075, k: 1.25, pow: 1.0, start: 0.12, beat: 1.1 };"
assert s.count(x) == 1
s = s.replace(x, "if (sh === 'weatherloach' || sh === 'loach') return { amp: 0.075, k: 1.25, pow: 1.0, start: 0.12, beat: 1.1, vert: 0.7 };")
open(R + 'index.html', 'w', encoding='utf-8').write(s); print('ok')
