# r173: fish faces and marks — per-species eye look, iris, lips, jaws, face and fin marks (stage 1: cichlids and large predators)
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
assert 'const FISH_TRAITS' not in s
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:70], s.count(a))
    s = s.replace(a, b)

# ---- trait table ----
TRAITS = r"""
      // FACES AND MARKS — what tells two similar fish apart at a glance: the look of the eye, iris colour, lips and jaws,
      // marks on the face, and the colour of each fin. `prof` adjusts the body outline, `pat` replaces the body pattern.
      const FISH_TRAITS = {
        // South American dwarf cichlids
        tr_ramirezi:           { iris: '#dc2626', cheek: '#7dd3fc', crest: 2, spiny: true, prof: { depth: 0.47, fore: 0.42, dorsal: 0.5 } },
        tr_ram_electric_blue:  { iris: '#dc2626', pat: 'ramblue', spiny: true, prof: { depth: 0.47, fore: 0.42, dorsal: 0.5 } },
        tr_bolivian_ram:       { iris: '#b45309', pat: 'bolivian', spiny: true, crest: 1, dorsalEdge: '#ef4444', tailEdge: '#ef4444', fins: { dorsal: '#cbd5e1', tail: '#e2e8f0' }, prof: { depth: 0.43, fore: 0.4 } },
        tr_apisto_cacatuoides: { crest: 4, lips: true, cheekStripe: true, tailSpots: '#ef4444', fins: { tail: '#fde68a', anal: '#fde68a' }, prof: { depth: 0.31, bigMouth: true } },
        tr_apisto_agassizii:   { cheekStripe: true, tailEdge: '#e0f2fe', dorsalEdge: '#e0f2fe', prof: { depth: 0.29, tail: 'spade', tailLen: 0.32 } },
        tr_kribensis:          { iris: '#fbbf24', dorsalEdge: '#fbbf24', finEye: true, fins: { dorsal: '#a8a29e', tail: '#fde68a' }, prof: { depth: 0.3, fore: 0.24 } },
        // Lake Malawi mbuna
        tr_electric_yellow:    { eye: 'stern', dorsalEdge: '#111827', eggSpots: true, spiny: true, fins: { dorsal: '#facc15', tail: '#facc15' }, prof: { depth: 0.34, fore: 0.4 } },
        tr_acei:               { dorsalEdge: '#facc15', eggSpots: true, fins: { dorsal: '#7c7fe0', anal: '#7c7fe0', pelvic: '#7c7fe0' }, prof: { depth: 0.31, fore: 0.36, tail: 'fork', tailLen: 0.26 } },
        tr_demasoni:           { eye: 'stern', dorsalEdge: '#93c5fd', tailEdge: '#93c5fd', eggSpots: true, fins: { dorsal: '#1e293b', tail: '#1e293b', anal: '#1e293b' }, prof: { depth: 0.4, fore: 0.44, tailLen: 0.2 } },
        tr_red_zebra:          { eye: 'stern', iris: '#fef3c7', eggSpots: true, lips: true, prof: { depth: 0.42, fore: 0.46 } },
        // large cichlids
        tr_oscar:              { iris: '#f97316', eyeScale: 1.15, lips: true, ocellus: '#f97316', dorsalEdge: '#c2410c', fins: { dorsal: '#44403c', anal: '#44403c', tail: '#44403c', pelvic: '#44403c' }, prof: { depth: 0.5, fore: 0.44, bigMouth: true, dorsal: 0.4, anal: 0.4 } },
        tr_flowerhorn:         { eye: 'fierce', iris: '#ef4444', lips: true, pat: 'flowerhorn', spiny: true, tailSpots: '#bae6fd', prof: { depth: 0.52, fore: 0.4 } },
        tr_discus:             { iris: '#dc2626', eyeScale: 0.9 },
        // other tropical hunters
        tr_silver_arowana:     { eye: 'stern', iris: '#fde68a', eyeScale: 1.3 },
        tr_pea_puffer:         { eye: 'gentle', iris: '#5eead4', beak: true },
        tr_betta:              { eye: 'stern' },
        // Korean predators
        kr_ssogari:            { eye: 'fierce', iris: '#fde047', jaw: 'under', pat: 'ssogari', eyeLine: true, spiny: true, prof: { depth: 0.36, fore: 0.24, dorsal: 0.5 } },
        kr_mandarin:           { eye: 'fierce', iris: '#f87171', jaw: 'under', pat: 'kkeokji', gillSpot: '#22d3ee', spiny: true, prof: { depth: 0.4, fore: 0.34 } },
        kr_snakehead:          { eye: 'fierce', iris: '#f59e0b', eyeX: 0.415, eyeY: 0.2, jaw: 'under', pat: 'snakehead', prof: { fore: 0.12, bigMouth: true } },
        kr_dark_sleeper:       { eye: 'fierce', iris: '#d6d3d1', eyeScale: 0.85, jaw: 'under', lips: true },
        kr_spotted_sleeper:    { eye: 'fierce', iris: '#e7e5e4', eyeScale: 0.85, jaw: 'under', lips: true },
        kr_catfish:            { eyeScale: 0.55, lips: true }
      };
      SPECIES.forEach(sp => {
        const t = FISH_TRAITS[sp.id]; if (!t) return;
        sp.tr = t;
        if (t.prof) sp.prof = Object.assign({}, sp.prof || {}, t.prof);
        if (t.pat !== undefined) FISH_PATTERN[sp.id] = t.pat;
      });
"""
a = "\n      // =========================================================================\n      // TURTLES — basking lamps, drawing\n"
rep(a, TRAITS + a)

# ---- eye ----
rep("""      function drawFishEye(ctx, x, y, r, ring) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = ring;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + r * 0.08, y, r * 0.64, 0, Math.PI * 2);
        ctx.fillStyle = '#05070d';
        ctx.fill();
        if (r > 1.4) {
          ctx.beginPath();
          ctx.arc(x - r * 0.2, y - r * 0.28, r * 0.24, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.fill();
        }
      }
""", """      // look: 'fierce' (small pupil under a slanted lid), 'stern' (a light brow), 'gentle' (wide pupil, big highlight)
      function drawFishEye(ctx, x, y, r, ring, look, lid) {
        const pr = look === 'fierce' ? 0.46 : (look === 'stern' ? 0.56 : (look === 'gentle' ? 0.72 : 0.64));
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = ring;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + r * (look === 'fierce' ? 0.2 : 0.08), y + (look === 'fierce' ? r * 0.1 : 0), r * pr, 0, Math.PI * 2);
        ctx.fillStyle = '#05070d';
        ctx.fill();
        if (r > 1.4) {
          ctx.beginPath();
          ctx.arc(x - r * 0.2, y - r * 0.28, r * (look === 'gentle' ? 0.32 : 0.24), 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.fill();
          if (look === 'gentle') { ctx.beginPath(); ctx.arc(x + r * 0.3, y + r * 0.3, r * 0.13, 0, Math.PI * 2); ctx.fill(); }
        }
        if ((look === 'fierce' || look === 'stern') && r > 1.1) {
          // the lid runs down towards the snout, so the fish seems to glare
          const f = look === 'fierce';
          const x0 = x - r * 1.25, y0 = y - r * (f ? 1.0 : 1.05), x1 = x + r * 1.3, y1 = y - r * (f ? 0.02 : 0.5);
          if (f) {
            ctx.save();
            ctx.beginPath(); ctx.arc(x, y, r * 1.06, 0, Math.PI * 2); ctx.clip();
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x1, y - r * 2); ctx.lineTo(x0, y - r * 2); ctx.closePath();
            ctx.fillStyle = lid || '#1f2937'; ctx.fill();
            ctx.restore();
          }
          ctx.save();
          ctx.strokeStyle = f ? 'rgba(8, 10, 16, 0.92)' : 'rgba(8, 10, 16, 0.7)'; ctx.lineWidth = Math.max(0.6, r * (f ? 0.3 : 0.22)); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
          ctx.restore();
        }
      }
""")

# ---- body outline: forehead steepness ----
rep("-D * (prof.hump ? 0.5 : 0.3), peakX + 0.26 * L", "-D * (prof.fore ?? (prof.hump ? 0.5 : 0.3)), peakX + 0.26 * L")
rep("""        const finStyle = (a = 0.78) => mixColor(fin, body, 0.12, a);
        const fillFin = (a) => { ctx.fillStyle = finStyle(a); ctx.fill(); };""",
"""        const tr = sp.tr || NO_TRAITS;
        const finOf = (k) => (tr.fins && tr.fins[k]) || fin;   // a species may colour each fin separately
        const finStyle = (a = 0.78, c = fin) => mixColor(c, body, 0.12, a);
        const fillFin = (a, c) => { ctx.fillStyle = finStyle(a, c); ctx.fill(); };
        // a coloured band along the free edge of the fin just filled
        const finEdge = (c, wd) => { ctx.save(); ctx.clip(); ctx.strokeStyle = c; ctx.lineWidth = wd * 2; ctx.stroke(); ctx.restore(); };""")
rep("      function drawBonyFish(ctx, sp, w, h, phase) {", "      const NO_TRAITS = {};\n      function drawBonyFish(ctx, sp, w, h, phase) {")

# ---- tail ----
rep("""        tg.addColorStop(0, finStyle(0.92));
        tg.addColorStop(1, finStyle(0.5));""", """        tg.addColorStop(0, finStyle(0.92, finOf('tail')));
        tg.addColorStop(1, finStyle(0.5, finOf('tail')));""")
rep("""        } else if (prof.tail === 'twin') {
          ctx.moveTo(0, -pd * 0.4);""", """        } else if (prof.tail === 'spade') {   // a pointed, spear-shaped tail
          ctx.moveTo(0, -pd * 0.45);
          ctx.bezierCurveTo(-TL * 0.4, -H * 0.6, -TL * 0.8, -H * 0.3, -TL * 1.12, 0);
          ctx.bezierCurveTo(-TL * 0.8, H * 0.3, -TL * 0.4, H * 0.6, 0, pd * 0.45);
        } else if (prof.tail === 'twin') {
          ctx.moveTo(0, -pd * 0.4);""")
rep("""        ctx.clip();   // spots and fin rays stay inside the tail outline (females and young have a shorter, rounder tail)
""", """        if (tr.tailEdge) finEdge(tr.tailEdge, TL * 0.13);
        ctx.clip();   // spots and fin rays stay inside the tail outline (females and young have a shorter, rounder tail)
        if (tr.tailSpots) {
          ctx.fillStyle = tr.tailSpots;
          for (let c = 0; c < 3; c++) for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.ellipse(-TL * (0.3 + c * 0.24), k * H * 0.15 * (0.6 + c * 0.2), TL * 0.07, H * 0.04, 0, 0, Math.PI * 2); ctx.fill(); }
        }
        if (tr.finEye) {   // kribensis: a gold-ringed eyespot in the upper tail
          ctx.beginPath(); ctx.arc(-TL * 0.5, -H * 0.24, TL * 0.13, 0, Math.PI * 2); ctx.fillStyle = '#fbbf24'; ctx.fill();
          ctx.beginPath(); ctx.arc(-TL * 0.5, -H * 0.24, TL * 0.075, 0, Math.PI * 2); ctx.fillStyle = '#0c0a09'; ctx.fill();
        }
""")

# ---- dorsal ----
rep("""        fillFin(0.62);
        if (detail) finRays(-1);
        ctx.restore();""", """        fillFin(tr.fins ? 0.8 : 0.62, finOf('dorsal'));
        if (tr.dorsalEdge) finEdge(tr.dorsalEdge, D * 0.085);
        if (detail) finRays(-1);
        if (tr.spiny || tr.crest) {
          const ds = 0.18 * L, top = -D * (0.5 + prof.dorsal);
          ctx.strokeStyle = shade(finOf('dorsal'), -0.45, 0.85); ctx.lineWidth = Math.max(0.6, lw * 0.9); ctx.lineCap = 'round';
          if (tr.spiny) for (let k = 0; k < 7; k++) {   // hard spines stand a little proud of the membrane
            const x0 = ds - 0.02 * L - k * 0.045 * L, up = 0.72 + Math.min(k, 3) * 0.1;
            ctx.beginPath(); ctx.moveTo(x0, -D * 0.46); ctx.lineTo(x0 - 0.035 * L, -D * 0.5 + (top + D * 0.5) * up); ctx.stroke();
          }
          for (let k = 0; k < (tr.crest || 0); k++) {   // long front rays held up like a crest
            const x0 = ds - 0.015 * L - k * 0.04 * L, len = 1.75 - k * 0.2;
            ctx.beginPath(); ctx.moveTo(x0, -D * 0.47); ctx.lineTo(x0 - 0.02 * L, -D * 0.47); ctx.lineTo(x0 - 0.05 * L, -D * 0.5 + (top + D * 0.5) * len); ctx.closePath();
            ctx.fillStyle = finStyle(0.9, k === 0 ? shade(finOf('dorsal'), -0.5) : finOf('dorsal')); ctx.fill(); ctx.stroke();
          }
        }
        ctx.restore();""")
# ---- anal, pelvic ----
rep("""        fillFin(0.6);
        if (detail) finRays(1);
        ctx.restore();""", """        fillFin(tr.fins ? 0.78 : 0.6, finOf('anal'));
        if (detail) finRays(1);
        if (tr.eggSpots && sp._sex !== 'f' && !prof.analLong) {   // mbuna males: yellow egg spots on the anal fin
          for (let k = 0; k < 3; k++) {
            ctx.beginPath(); ctx.arc(-0.12 * L - k * 0.04 * L, D * (0.5 * b + prof.anal * (0.42 + k * 0.07)), Math.max(0.6, L * 0.014), 0, Math.PI * 2);
            ctx.fillStyle = '#fde047'; ctx.fill(); ctx.strokeStyle = 'rgba(15, 23, 42, 0.6)'; ctx.lineWidth = Math.max(0.3, lw * 0.4); ctx.stroke();
          }
        }
        ctx.restore();""")
rep("""        fillFin(0.7);
        if (sp.threads""", """        fillFin(0.7, finOf('pelvic'));
        if (sp.threads""")

# ---- face marks inside the body clip ----
rep("""        drawFishPattern(ctx, sp, pattern, { L, D, pd, nx, pX, rnd, detail, lw });
        if (detail) {
          const s = Math.max(2.2, L * 0.05);""", """        drawFishPattern(ctx, sp, pattern, { L, D, pd, nx, pX, rnd, detail, lw });
        if (sp.tr) drawFishFaceMarks(ctx, sp, tr, { L, D, pd, nx, pX, noseY, lw, detail });
        if (detail) {
          const s = Math.max(2.2, L * 0.05);""")
rep("""      const NO_TRAITS = {};
""", """      const NO_TRAITS = {};
      // marks on the head and flank that belong to one species (drawn clipped to the body)
      function drawFishFaceMarks(ctx, sp, tr, g) {
        const { L, D, pd, nx, pX, noseY, lw } = g;
        const body = sp.color || '#94a3b8';
        if (tr.eyeLine) {   // a dark line from the snout through the eye to the nape
          ctx.strokeStyle = shade(body, -0.7, 0.8); ctx.lineWidth = D * 0.09; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(nx, noseY); ctx.quadraticCurveTo(0.37 * L, -D * 0.12, 0.2 * L, -D * 0.46); ctx.stroke();
        }
        if (tr.cheekStripe) {   // a dark stripe from the eye down across the cheek
          ctx.strokeStyle = 'rgba(17, 24, 39, 0.78)'; ctx.lineWidth = Math.max(0.7, D * 0.07); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(0.36 * L, -D * 0.04); ctx.lineTo(0.3 * L, D * 0.36); ctx.stroke();
        }
        if (tr.cheek) {   // shining squiggles on the cheek and gill cover
          ctx.strokeStyle = tr.cheek; ctx.lineWidth = Math.max(0.6, lw * 1.2); ctx.lineCap = 'round';
          for (let k = 0; k < 3; k++) {
            const y = D * (0.1 + k * 0.1);
            ctx.beginPath(); ctx.moveTo(0.42 * L - k * 0.01 * L, y); ctx.quadraticCurveTo(0.36 * L, y + D * 0.06, 0.3 * L, y - D * 0.02); ctx.stroke();
          }
        }
        if (tr.gillSpot) {   // a bright-rimmed dark spot on the gill cover
          ctx.beginPath(); ctx.ellipse(0.25 * L, -D * 0.1, 0.04 * L, D * 0.11, 0, 0, Math.PI * 2); ctx.fillStyle = tr.gillSpot; ctx.fill();
          ctx.beginPath(); ctx.ellipse(0.25 * L, -D * 0.1, 0.024 * L, D * 0.065, 0, 0, Math.PI * 2); ctx.fillStyle = '#0b1220'; ctx.fill();
        }
        if (tr.ocellus) {   // an eyespot at the base of the tail
          const x = pX + 0.075 * L, y = -pd * 0.12;
          ctx.beginPath(); ctx.arc(x, y, 0.055 * L, 0, Math.PI * 2); ctx.fillStyle = tr.ocellus; ctx.fill();
          ctx.beginPath(); ctx.arc(x, y, 0.034 * L, 0, Math.PI * 2); ctx.fillStyle = '#0c0a09'; ctx.fill();
        }
      }
""")

# ---- eye and mouth ----
rep("""        const er = Math.max(0.9, L * 0.042 * (prof.bigEye ? 1.7 : 1));
        const ex = (prof.bigHead ? 0.34 : 0.37) * L;
        const ey = -D * (prof.eyeTop ? 0.32 : (prof.armored || prof.flatBelly ? 0.2 : (prof.depth > 0.7 ? 0.05 : 0.1)));
        const ring = sp.id === 'tr_rummynose' || sp.id === 'tr_cardinal' ? '#ef4444' : (sp.id === 'tr_blueeye' ? '#38bdf8' : mixColor(body, '#e7e5e4', 0.6));
        drawFishEye(ctx, ex, ey, er, sp.redEye ? '#fecdd3' : ring);""",
"""        const er = Math.max(0.9, L * 0.042 * (prof.bigEye ? 1.7 : 1) * (tr.eyeScale || 1));
        const ex = (tr.eyeX || (prof.bigHead ? 0.34 : 0.37)) * L;
        const ey = -D * (tr.eyeY || (prof.eyeTop ? 0.32 : (prof.armored || prof.flatBelly ? 0.2 : (prof.depth > 0.7 ? 0.05 : 0.1))));
        const ring = tr.iris || (sp.id === 'tr_rummynose' || sp.id === 'tr_cardinal' ? '#ef4444' : (sp.id === 'tr_blueeye' ? '#38bdf8' : mixColor(body, '#e7e5e4', 0.6)));
        drawFishEye(ctx, ex, ey, er, sp.redEye ? '#fecdd3' : ring, sp.redEye ? '' : tr.eye, shade(body, -0.42));""")
rep("""        ctx.beginPath();
        if (prof.upMouth) { ctx.moveTo(nx, noseY - D * 0.02);""", """        if (tr.jaw === 'under') {   // the lower jaw juts out past the snout, the gape runs back under the eye
          ctx.beginPath();
          ctx.moveTo(nx - 0.15 * L, noseY + D * 0.27);
          ctx.quadraticCurveTo(nx - 0.02 * L, noseY + D * 0.26, nx + 0.035 * L, noseY + D * 0.06);
          ctx.lineTo(nx + 0.005 * L, noseY - D * 0.01);
          ctx.lineTo(nx - 0.13 * L, noseY + D * 0.14);
          ctx.closePath();
          ctx.fillStyle = shade(body, 0.3); ctx.fill(); ctx.stroke();
        }
        if (tr.lips) {   // thick lips
          ctx.fillStyle = shade(body, 0.16);
          [[-0.012, -0.045], [-0.022, 0.085]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.ellipse(nx + dx * L + (tr.jaw === 'under' && dy > 0 ? 0.03 * L : 0), noseY + D * dy, 0.034 * L, Math.max(0.6, D * 0.062), -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
        }
        if (tr.beak) {   // puffer: a small pale beak
          ctx.beginPath(); ctx.ellipse(nx - 0.012 * L, noseY + D * 0.03, 0.022 * L, D * 0.07, 0, 0, Math.PI * 2); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.stroke();
        }
        ctx.beginPath();
        if (tr.jaw === 'under') { ctx.moveTo(nx + 0.005 * L, noseY - D * 0.01); ctx.lineTo(nx - 0.13 * L, noseY + D * 0.14); }
        else if (prof.upMouth) { ctx.moveTo(nx, noseY - D * 0.02);""")

# ---- new body patterns ----
rep("""          case 'bands':
            bars([0.36, 0.27,""", """          case 'flowerhorn': {   // red forehead and breast, a row of black "flower" blotches, pearly flecks
            const fg = ctx.createRadialGradient(0.34 * L, D * 0.1, 0, 0.34 * L, D * 0.1, 0.34 * L);
            fg.addColorStop(0, 'rgba(220, 38, 38, 0.9)'); fg.addColorStop(1, 'rgba(220, 38, 38, 0)');
            rect(nx, -0.05 * L, -D, D, fg);
            for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(0.12 * L - i * 0.085 * L, -D * 0.03 + (rnd() - 0.5) * D * 0.08, L * (0.03 + rnd() * 0.02), D * (0.09 + rnd() * 0.06), rnd() * 3, 0, Math.PI * 2); ctx.fillStyle = 'rgba(12, 10, 9, 0.88)'; ctx.fill(); }
            dots(34, 'rgba(186, 230, 253, 0.85)', 0.006, 0.012);
            break;
          }
          case 'ramblue': {   // electric blue ram: orange forehead, shining flecks, no black marks
            const rg = ctx.createRadialGradient(0.4 * L, -D * 0.1, 0, 0.4 * L, -D * 0.1, 0.22 * L);
            rg.addColorStop(0, 'rgba(249, 115, 22, 0.8)'); rg.addColorStop(1, 'rgba(249, 115, 22, 0)');
            rect(nx, 0.1 * L, -D, D, rg);
            dots(34, 'rgba(191, 219, 254, 0.85)', 0.007, 0.013);
            break;
          }
          case 'bolivian': {   // Bolivian ram: eye bar, one flank spot, faint bars, a yellow breast
            const bg = ctx.createRadialGradient(0.26 * L, D * 0.2, 0, 0.26 * L, D * 0.2, 0.26 * L);
            bg.addColorStop(0, 'rgba(250, 204, 21, 0.6)'); bg.addColorStop(1, 'rgba(250, 204, 21, 0)');
            rect(nx, pX, -D, D, bg);
            bars([0.16, 0.04, -0.08, -0.2, -0.32], 0.05, 'rgba(31, 41, 55, 0.18)');
            rect(0.39 * L, 0.34 * L, -D, D * 0.25, 'rgba(10, 10, 15, 0.8)');
            ctx.beginPath(); ctx.ellipse(0.02 * L, -D * 0.04, 0.045 * L, D * 0.12, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(10, 10, 15, 0.85)'; ctx.fill();
            break;
          }
          case 'ssogari':   // leopard blotches with pale centres over the yellow body
            for (let i = 0; i < 22; i++) {
              const x = pX + rnd() * L * 0.9, y = D * (rnd() - 0.5) * 0.92, rx = L * (0.03 + rnd() * 0.035), ry = D * (0.09 + rnd() * 0.09), rot = rnd() * 3;
              ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fillStyle = 'rgba(41, 20, 4, 0.86)'; ctx.fill();
              if (i % 3 === 0) { ctx.beginPath(); ctx.ellipse(x, y, rx * 0.42, ry * 0.42, rot, 0, Math.PI * 2); ctx.fillStyle = shade(body, 0.1, 0.9); ctx.fill(); }
            }
            break;
          case 'kkeokji':   // broad dark bars down the side, fine pale flecks
            bars([0.2, 0.08, -0.04, -0.16, -0.28, -0.4], 0.07, shade(body, -0.62, 0.62));
            dots(26, 'rgba(254, 240, 138, 0.7)', 0.005, 0.01);
            break;
          case 'snakehead':   // two rows of big dark blotches, upper and lower, out of step with each other
            for (let i = 0; i < 9; i++) {
              ctx.fillStyle = shade(body, -0.68, 0.85);
              ctx.beginPath(); ctx.ellipse(0.3 * L - i * 0.095 * L, -D * 0.2, L * 0.04, D * 0.2, 0.3, 0, Math.PI * 2); ctx.fill();
              ctx.beginPath(); ctx.ellipse(0.25 * L - i * 0.095 * L, D * 0.16, L * 0.036, D * 0.16, -0.3, 0, Math.PI * 2); ctx.fill();
            }
            rect(nx, 0.3 * L, -D * 0.02, D * 0.06, shade(body, -0.7, 0.7));
            break;
          case 'bands':
            bars([0.36, 0.27,""")
open(R + 'index.html', 'w', encoding='utf-8').write(s)
print('ok')
