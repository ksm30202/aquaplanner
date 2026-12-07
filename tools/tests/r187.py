# r187: (1) swimming path: straight glides joined by eased turns instead of constant weaving; (2) side view of the tail beat: the body swings
# towards and away from the viewer, so the tail end shortens and lengthens instead of waving up and down
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a))
    s = s.replace(a, b)
a = s.index("            // wandering: the heading drifts in slow curves of its own"); b = s.index("            // pace: mostly cruising, sometimes hanging about", a)
s = s[:a] + """            // wandering: glide straight on a heading, then turn to a new one with an eased curve (now and then right round)
            const gt = swimGait(sp);
            if (ent.wP == null) { ent.wP = Math.random() * 50; ent.gv = 1; ent.gG = 1; ent.gT = 60 + Math.random() * 200; ent.hT = Math.cos(ent.angle) >= 0 ? 0 : Math.PI; ent.wT = Math.random() * 120; }
            ent.wP += 0.016 * dt; ent.wT -= dt;
            const newHeading = (flipP) => { const back = Math.random() < flipP, right = (Math.cos(ent.hT) >= 0) !== back;
              const pitch = (Math.random() - 0.5) * (Math.random() < 0.3 ? 1.1 : 0.45) * gt.turn; ent.hT = right ? pitch : Math.PI - pitch; ent.wT = (70 + Math.random() * 230) / gt.turn; };
            if (ent.wT <= 0) newHeading(0.22);
            { const c = Math.cos(ent.hT), sn = Math.sin(ent.hT), top = surfNy() + 0.08, bot = floorNy - terrainNy(ent.nx) - 0.06;   // ahead of the glass, the surface, the ground: pick a heading that leads away
              if ((ent.nx < 0.17 && c < 0) || (ent.nx > 0.83 && c > 0)) newHeading(1);
              if ((ent.ny < top + 0.05 && sn < 0.05) || (ent.ny > bot - 0.05 && sn > -0.05)) { const dn = ent.ny < top + 0.05 ? 1 : -1, p = dn * (0.12 + Math.random() * 0.3); ent.hT = Math.cos(ent.hT) >= 0 ? p : Math.PI - p; } }
            { const d = Math.atan2(Math.sin(ent.hT - ent.angle), Math.cos(ent.hT - ent.angle)), lim = 0.05 * gt.turn;
              ent.angle += Math.max(-lim, Math.min(lim, d * 0.07)) * dt + Math.sin(ent.wP * 1.3) * 0.003 * dt;
              ent._turnSlow = 1 - 0.45 * Math.min(1, Math.abs(d) / 1.4); }
""" + s[b:]
a = s.index("            // the glass, the surface and the ground: curve away before reaching them"); b = s.index("            if (sp.schooling) {", a)
s = s[:a] + s[b:]
rep("              if (neighbors > 0) ent.angle += Math.sin(Math.atan2(avgSin / neighbors, avgCos / neighbors) - ent.angle) * 0.04 * dt;",
    "              if (neighbors > 0) { const av = Math.atan2(avgSin / neighbors, avgCos / neighbors); ent.angle += Math.sin(av - ent.angle) * 0.03 * dt; ent.hT += Math.sin(av - ent.hT) * 0.04 * dt; }   // the shoal agrees on where it is heading")
rep("(targetPellet ? 1.15 : nightSlow * (ent.gv ?? 1))", "(targetPellet ? 1.15 : nightSlow * (ent.gv ?? 1) * (ent._turnSlow ?? 1))")
# the tail beat seen from the side
a = s.index("        // strips that sit at the same height (to half a screen pixel) go down as one piece"); b = s.index("      function drawFishIllustration(ctx, sp, w, h, phase = 0) {")
s = s[:a] + """        // a fish beats its tail sideways — towards and away from the viewer. From the side that shows as the back of the body
        // shortening and lengthening (each strip is drawn narrower the more it is turned), with only a slight rise and fall.
        // The stiff front (not turned at all) goes down as one piece.
        const LAT = 3.0, VERT = 0.28, kk = Math.PI * 2 * st.k, den = 1 - st.start;
        let xr = w / 2, run1 = -1, runW = 0;
        for (let i = N - 1; i >= 0; i--) {
          const sx0 = Math.floor(i * OW / N), sx1 = Math.floor((i + 1) * OW / N);
          const xl = -w / 2 + (sx0 + sx1) / 2 / S;                       // strip centre, fish frame
          const t = Math.max(0, Math.min(1, (head - xl) / span));        // 0 at the nose → 1 at the tail tip
          const u = Math.max(0, (t - st.start) / den), e = Math.pow(u, st.pow), a = kk * t - ent.phase;
          const slope = u > 0 ? LAT * amp / span * (st.pow * Math.pow(u, st.pow - 1) / den * Math.sin(a) + e * kk * Math.cos(a)) + bend * 0.5 * t : bend * 0.5 * t;
          const sc = 1 / Math.sqrt(1 + slope * slope);
          const dy = VERT * amp * e * Math.sin(a) + bend * len * 0.16 * t * t;
          const sw = (sx1 - sx0) / S;
          if (sc > 0.995 && Math.abs(dy) < 0.25 / S) { if (run1 < 0) run1 = sx1; runW += sw; if (i > 0) continue; }
          if (run1 >= 0) { const s0 = (sc > 0.995 && Math.abs(dy) < 0.25 / S) ? sx0 : sx1; ctx.drawImage(spr, s0, 0, run1 - s0, OH, xr - runW, -h / 2, runW, h); xr -= runW; run1 = -1; runW = 0; if (s0 === sx0) continue; }
          const dw = sw * sc;
          ctx.drawImage(spr, sx0, 0, sx1 - sx0, OH, xr - dw - 0.35 / S, -h / 2 + Math.round(dy * S * 2) / (S * 2), dw + 0.35 / S, h);
          xr -= dw;
        }
      }

""" + s[b:]
rep("        let run0 = -1, runEnd = 0, runQ = 0;\n", "") if "        let run0 = -1, runEnd = 0, runQ = 0;\n" in s else None
open(R + 'index.html', 'w', encoding='utf-8').write(s); print('ok')
