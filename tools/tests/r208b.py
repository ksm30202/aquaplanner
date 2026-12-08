p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:80]); s = s.replace(a, b)

# ---- A. colour corrections by id
rep("""      SPECIES.forEach(sp => { if (FISH_SHAPE_FIX[sp.id]) sp.shape = FISH_SHAPE_FIX[sp.id]; });
""", """      SPECIES.forEach(sp => { if (FISH_SHAPE_FIX[sp.id]) sp.shape = FISH_SHAPE_FIX[sp.id]; });
      // body / fin colours corrected against reference descriptions (National Institute of Biological Resources, FishBase)
      const FISH_RECOLOR = {
        kr_opsariichthys: ['#cfd8de', '#e8704a'], kr_crucian: ['#a39c66', '#7f7a5e'], kr_gudgeon: ['#9c8455', '#cfc3a4'], kr_false_dace: ['#c9c7b8', '#a9a593'],
        kr_sand_loach: ['#d8d0b8', '#cfc6a8'], kr_paradise_fish: ['#7a6a3e', '#8a4a34'], kr_sword_bitterling: ['#6e5f3c', '#b8983e'], kr_torrent_catfish: ['#a8622a', '#8a4f20'],
        kr_south_torrent_catfish: ['#a8703a', '#8a5a2c'], kr_spined_loach: ['#ead9a0', '#d9c488'], kr_slender_gudgeon: ['#d2d0c0', '#d9d4c0'], kr_yellowhead_catfish: ['#d9b53a', '#c9a544'],
        kr_longnose_barbel: ['#c7cbbb', '#c9c7b0'], kr_jeoni_gudgeon: ['#d8cfae', '#d0c8a8'], kr_true_squalidus: ['#b9bba6', '#cfcdbc'], kr_dark_goby: ['#4a3338', '#3a2a30'],
        kr_spotted_sleeper: ['#a68a5b', '#b79c6c'], kr_koreocobitis: ['#b58f4a', '#d9a860'], kr_kumgang_minnow: ['#b3a784', '#e3dcc4'], kr_sarcocheilichthys: ['#8f7a55', '#b9a04a'],
        kr_rainbow_gudgeon: ['#8c8062', '#a39c80'], kr_amur_minnow: ['#b09a6a', '#cdbf98'], kr_korean_chub: ['#a9ad90', '#e6c64a']
      };
      SPECIES.forEach(sp => { const c = FISH_RECOLOR[sp.id]; if (c) { sp.color = c[0]; sp.finColor = c[1]; } });
""")

# ---- B. dorsal fin position / width per species
rep("""          const dx = prof.dorsalBack ? -0.24 * L : 0;   // medaka: a small dorsal fin far back on a flat back
          ctx.moveTo(0.14 * L + dx, -D * 0.48);
          ctx.quadraticCurveTo(0.02 * L + dx, -D * (0.5 + prof.dorsal * 1.05), -0.11 * L + dx, -D * (0.5 + prof.dorsal));
          ctx.lineTo(-0.16 * L + dx, -D * 0.44);""",
"""          const dx = prof.dorsalDx != null ? prof.dorsalDx * L : prof.dorsalBack ? -0.24 * L : 0, dw = prof.dorsalW ?? 1;   // medaka: a small dorsal fin far back on a flat back
          ctx.moveTo(0.14 * dw * L + dx, -D * 0.48);
          ctx.quadraticCurveTo(0.02 * dw * L + dx, -D * (0.5 + prof.dorsal * 1.05), -0.11 * dw * L + dx, -D * (0.5 + prof.dorsal));
          ctx.lineTo(-0.16 * dw * L + dx, -D * 0.44);""")

# ---- C. fin marks: bands and dot rows on the dorsal, bands / dots / a centre streak on the tail
rep("""        if (detail) finRays(-1);
        if (tr.spiny || tr.crest) {""", """        if (tr.finBands || tr.finDots) {
          const hh = D * prof.dorsal; ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(28, 25, 23, 0.8)';
          for (let r = 0; r < (tr.finBands || 0); r++) ctx.fillRect(-L, -D * 0.5 - hh * (0.38 + 0.36 * r) - hh * 0.07, L * 2, hh * 0.14);
          if (tr.finDots) for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.arc(0.16 * L - k * 0.05 * L - r * 0.02 * L, -D * 0.5 - hh * (0.2 + 0.28 * r), Math.max(0.5, L * 0.007), 0, Math.PI * 2); ctx.fill(); }
          ctx.restore();
        }
        if (detail) finRays(-1);
        if (tr.spiny || tr.crest) {""")
rep("""        if (tr.finEye) {   // kribensis: a gold-ringed eyespot in the upper tail""", """        if (tr.tailStreak) { ctx.fillStyle = tr.tailStreak; ctx.beginPath(); ctx.moveTo(0, -pd * 0.24); ctx.lineTo(-TL * 0.82, -H * 0.07); ctx.lineTo(-TL * 0.82, H * 0.07); ctx.lineTo(0, pd * 0.24); ctx.closePath(); ctx.fill(); }   // bitterlings: a coloured streak through the middle of a pale tail
        if (tr.tailBands) { ctx.strokeStyle = 'rgba(28, 25, 23, 0.88)'; ctx.lineWidth = TL * 0.085; ctx.lineJoin = 'round';
          for (let c = 0; c < tr.tailBands; c++) { const x = -TL * (0.3 + c * 0.25); ctx.beginPath(); ctx.moveTo(x - TL * 0.14, -H * 0.55); ctx.lineTo(x, 0); ctx.lineTo(x - TL * 0.14, H * 0.55); ctx.stroke(); } }
        if (tr.finDots) { ctx.fillStyle = 'rgba(28, 25, 23, 0.75)'; for (let c = 0; c < 4; c++) for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.arc(-TL * (0.2 + c * 0.2), k * H * 0.15 * (0.7 + c * 0.12), Math.max(0.5, L * 0.008), 0, Math.PI * 2); ctx.fill(); } }
        if (tr.finEye) {   // kribensis: a gold-ringed eyespot in the upper tail""")
# marks on the body that several species share
rep("""        drawFishPattern(ctx, sp, pattern, { L, D, pd, nx, pX, rnd, detail, lw });
""", """        drawFishPattern(ctx, sp, pattern, { L, D, pd, nx, pX, rnd, detail, lw });
        if (tr.caudalSpot) { ctx.beginPath(); ctx.arc(pX + 0.025 * L, -pd * 0.2, Math.max(0.7, L * 0.016), 0, Math.PI * 2); ctx.fillStyle = 'rgba(10, 10, 15, 0.9)'; ctx.fill(); }   // small black spot at the upper base of the tail
        if (tr.shoulderBar) { ctx.fillStyle = 'rgba(28, 25, 23, 0.45)'; ctx.beginPath(); ctx.ellipse(0.2 * L, -D * 0.04, 0.014 * L, D * 0.26, 0.1, 0, Math.PI * 2); ctx.fill(); }   // dark bar just behind the gill cover
""")
# barbel colour
rep("""          ctx.strokeStyle = shade(body, 0.35, 0.85);
          ctx.lineWidth = lw * 0.8;
          const bl = prof.barbelLen ?? 1;""", """          ctx.strokeStyle = tr.barbelColor || shade(body, 0.35, 0.85);
          ctx.lineWidth = lw * 0.8;
          const bl = prof.barbelLen ?? 1;""")

# ---- D. patterns
rep("""      function drawFishPattern(ctx, sp, pat, g) {
        const { L, D, pd, nx, pX, rnd } = g;
        const body = sp.color || '#94a3b8';""", """      function drawFishPattern(ctx, sp, pat, g) {
        const { L, D, pd, nx, pX, rnd } = g;
        const body = sp.color || '#94a3b8';
        const pa = String(pat || '').split(':'); pat = pa[0];   // "name:arg:arg" — a pattern may carry numbers
        const blob = (x, y, rx, ry, rot, fill) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.3, rx), Math.max(0.3, ry), rot, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); };""")
rep("""          case 'shiri':
            rect(nx, pX, -D, -D * 0.22, 'rgba(92, 84, 40, 0.8)');
            rect(nx, pX, -D * 0.22, -D * 0.1, 'rgba(245, 178, 35, 0.92)');
            rect(nx, pX, -D * 0.1, D * 0.03, 'rgba(15, 23, 42, 0.85)');
            break;
          case 'chub':
            rect(0.3 * L, pX, D * 0.1, D * 0.6, 'rgba(244, 114, 182, 0.4)');
            for (let x = 0.24 * L; x > pX; x -= 0.1 * L) rect(x, x - 0.05 * L, -D, D, 'rgba(13, 148, 136, 0.5)');
            break;""", """          case 'shiri':   // dark back, a thin dark line, then the broad orange-yellow band along the middle
            rect(nx, pX, -D, -D * 0.2, 'rgba(70, 66, 48, 0.78)');
            rect(nx, pX, -D * 0.2, -D * 0.13, 'rgba(50, 48, 80, 0.92)');
            rect(nx, pX, -D * 0.13, D * 0.05, 'rgba(242, 165, 49, 0.95)');
            break;
          case 'chub': {   // breeding male: uneven blue-green bars that stop above the belly, pink along the belly
            const bg = ctx.createLinearGradient(0, D * 0.05, 0, D * 0.5); bg.addColorStop(0, 'rgba(232, 116, 138, 0)'); bg.addColorStop(1, 'rgba(232, 116, 138, 0.6)');
            ctx.fillStyle = bg; ctx.fillRect(pX, D * 0.05, 0.8 * L, D * 0.5);
            for (let i = 0; i < 9; i++) blob(0.24 * L - i * 0.085 * L + (rnd() - 0.5) * 0.015 * L, -D * 0.13, L * (0.014 + rnd() * 0.016), D * (0.3 + rnd() * 0.06), (rnd() - 0.5) * 0.2, 'rgba(47, 125, 130, 0.62)');
            break; }
          case 'vbars': {   // narrow vertical bars (spined loaches): count, top, bottom (in body depths), width
            const n = +pa[1] || 12, y0 = pa[2] != null ? +pa[2] : -0.3, y1 = pa[3] != null ? +pa[3] : 0.2, wd = +pa[4] || 0.024;
            for (let i = 0; i < n; i++) blob(0.34 * L - i * (0.76 * L / (n - 1)) + (rnd() - 0.5) * 0.012 * L, D * (y0 + y1) / 2, L * wd / 2 * (0.8 + rnd() * 0.5), D * (y1 - y0) / 2, (rnd() - 0.5) * 0.12, shade(body, -0.62, 0.82));
            if (y0 > -0.45) dots(22, shade(body, -0.55, 0.55), 0.005, 0.011, -0.48, Math.min(-0.1, y0 - 0.04));
            break; }
          case 'speckle':
            dots(+pa[1] || 60, shade(body, -0.58, 0.62), 0.004, 0.009, -0.48, 0.22);
            break;
          case 'saddles': {   // irregular dark saddles from the back down: count, how far down
            const n = +pa[1] || 6, y1 = pa[2] != null ? +pa[2] : 0.05;
            for (let i = 0; i < n; i++) blob(0.3 * L - i * (0.72 * L / Math.max(1, n - 1)) + (rnd() - 0.5) * 0.03 * L, D * (-0.5 + y1) / 2, L * (0.3 / n) * (0.8 + rnd() * 0.5), D * (y1 + 0.5) / 2 * (0.95 + rnd() * 0.25), (rnd() - 0.5) * 0.35, shade(body, -0.55, 0.72));
            dots(18, shade(body, -0.5, 0.5), 0.005, 0.011, -0.42, 0.28);
            break; }
          case 'marble':   // fine cloudy marbling over the back and side
            for (let i = 0; i < 80; i++) blob(pX + rnd() * L * 0.88, D * (-0.48 + rnd() * 0.7), L * (0.008 + rnd() * 0.016), D * (0.03 + rnd() * 0.06), rnd() * 3, shade(body, -0.6, 0.68));
            break;
          case 'dashline':   // a row of short dark dashes along the lateral line
            for (let x = 0.3 * L; x > pX + 0.02 * L; x -= 0.052 * L) rect(x, x - 0.03 * L, -D * 0.035, D * 0.035, shade(body, -0.62, 0.72));
            break;
          case 'kchub': {   // Korean chub: blue-grey band, yellow lower side
            const bg = ctx.createLinearGradient(0, D * 0.05, 0, D * 0.5); bg.addColorStop(0, 'rgba(230, 198, 74, 0)'); bg.addColorStop(1, 'rgba(230, 198, 74, 0.6)');
            ctx.fillStyle = bg; ctx.fillRect(pX, D * 0.05, 0.85 * L, D * 0.5);
            rect(0.32 * L, pX - 0.05 * L, -D * 0.075, D * 0.075, 'rgba(58, 70, 84, 0.82)');
            break; }
          case 'twostripe':   // two orange lines along the side
            rect(0.3 * L, pX, -D * 0.07, D * 0.01, 'rgba(217, 119, 43, 0.85)');
            rect(0.24 * L, pX + 0.08 * L, D * 0.2, D * 0.27, 'rgba(217, 119, 43, 0.7)');
            break;
          case 'brownstripe':   // a brown band widening toward the tail, gold line along its top
            ctx.beginPath(); ctx.moveTo(0.32 * L, -D * 0.04); ctx.lineTo(pX, -D * 0.1); ctx.lineTo(pX, D * 0.1); ctx.lineTo(0.32 * L, D * 0.04); ctx.closePath(); ctx.fillStyle = 'rgba(90, 70, 48, 0.8)'; ctx.fill();
            ctx.strokeStyle = 'rgba(217, 180, 74, 0.8)'; ctx.lineWidth = Math.max(0.5, D * 0.03); ctx.beginPath(); ctx.moveTo(0.32 * L, -D * 0.055); ctx.lineTo(pX, -D * 0.115); ctx.stroke();
            break;
          case 'hbands':   // bagrid catfish: long dark patches along the back and the side, yellow between them
            [[0.26, 0.1], [0.03, -0.17], [-0.24, -0.44]].forEach(([a, b]) => { blob((a + b) / 2 * L, -D * 0.3, (a - b) / 2 * L, D * 0.17, 0, shade(body, -0.68, 0.85)); blob((a + b) / 2 * L - 0.03 * L, D * 0.06, (a - b) / 2 * L * 0.9, D * 0.1, 0, shade(body, -0.68, 0.8)); });
            break;
          case 'dotrows':   // many small dots in lengthwise rows
            ctx.fillStyle = 'rgba(24, 24, 27, 0.68)';
            for (let r = 0; r < 6; r++) for (let x = 0.3 * L - (r % 2) * 0.02 * L; x > pX + 0.03 * L; x -= 0.045 * L) { ctx.beginPath(); ctx.arc(x, D * (-0.4 + r * 0.1), Math.max(0.4, L * 0.0075), 0, Math.PI * 2); ctx.fill(); }
            break;
          case 'spotrow':   // one row of round dark spots along the side
            for (let i = 0; i < 9; i++) blob(0.3 * L - i * 0.088 * L, 0, L * 0.02, L * 0.02, 0, shade(body, -0.6, 0.65));
            break;""")

# ---- E. per-species marks (merged into the trait table before it is applied)
rep("""      SPECIES.forEach(sp => {
        const t = FISH_TRAITS[sp.id]; if (!t) return;
        sp.tr = t;""", """      // corrections after comparing every drawing with reference photos and descriptions
      const FISH_TRAITS_FIX = {
        kr_shiri: { tailSpots: null, tailBands: 3, finBands: 2, fins: { tail: '#f3efe0', dorsal: '#efe9d2' }, pat: 'shiri' },
        kr_true_shiri: { tailSpots: null, tailBands: 3, finBands: 2, fins: { tail: '#f3efe0', dorsal: '#efe9d2' }, pat: 'shiri' },
        kr_bitterling: { dorsalEdge: '#1f2937', analEdge: '#1f2937', tailStreak: '#f08a2a', fins: { tail: '#eadfc8' } },
        kr_lanceolate_bitterling: { dorsalEdge: '#ef4444', fins: { tail: '#e6ddd0' }, prof: { depth: 0.35 } },
        kr_striped_shiner: { prof: { depth: 0.33 } },
        kr_rosy_bitterling: { tailStreak: '#e0455a', upperIris: '#ef4444', fins: { tail: '#eedfe2' } },
        kr_korean_bitterling: { upperIris: '#ef4444' },
        kr_rhombic_bitterling: { dorsalEdge: '#f8fafc', analEdge: '#f8fafc' },
        kr_big_bitterling: { analEdge: '#f8fafc', prof: { depth: 0.45, dorsalStart: 0.12, dorsalEnd: -0.28 } },
        kr_spiny_bitterling: { analEdge: '#f8fafc' },
        kr_opsariichthys: { pat: '', fins: { dorsal: '#8d99a3' } },
        kr_catfish: { prof: { dorsal: 0.16, dorsalDx: 0.17, dorsalW: 0.45 } },
        kr_paradise_fish: { iris: '#c9a04a', upperIris: null, dorsalEdge: '#bfe0e6', analEdge: '#bfe0e6', tailSpots: '#9fd3e0', prof: { dorsalLong: true, dorsal: 0.5, anal: 0.6, depth: 0.4 } },
        kr_ssogari: { finDots: true, fins: { dorsal: '#c9a544', tail: '#c9a544', anal: '#c9a544', pelvic: '#c9a544', pec: '#c9a544' }, prof: { depth: 0.3 } },
        kr_torrent_catfish: { pat: '', tailEdge: '#e6c36a', dorsalEdge: '#e6c36a' },
        kr_south_torrent_catfish: { pat: '', tailEdge: '#e8d48a', dorsalEdge: '#e8d48a' },
        kr_loach: { pat: 'speckle:70', caudalSpot: true }, kr_muddy_loach: { pat: 'speckle:45' }, kr_mud_minnow: { pat: 'cobitis' },
        kr_spined_loach: { pat: 'vbars:14:-0.2:0.25' }, kr_south_loach: { pat: 'vbars:10:-0.02:0.26:0.03', caudalSpot: true },
        kr_longbody_loach: { pat: 'vbars:11:-0.5:0.2:0.042', caudalSpot: true }, kr_niwaella: { pat: 'vbars:15:-0.5:0.42:0.03' },
        kr_spotline_loach: { caudalSpot: true }, kr_koreocobitis: { pat: 'marble', barbelColor: '#e0662a' },
        kr_sand_loach: { pat: 'saddles:7:0.05', finDots: true }, kr_dark_sleeper: { pat: 'saddles:3:0.28', finDots: true }, kr_spotted_sleeper: { pat: 'saddles:3:0.22', finDots: true },
        kr_floating_goby: { pat: 'saddles:7:0.3', finDots: true }, kr_slender_gudgeon: { pat: 'dashline' }, kr_true_squalidus: { pat: 'dashline', eyeScale: 1.2 }, kr_jeoni_gudgeon: { pat: 'dashline' },
        kr_korean_chub: { pat: 'kchub' }, kr_kumgang_minnow: { pat: 'twostripe' }, kr_amur_minnow: { pat: 'brownstripe' },
        kr_yellowhead_catfish: { pat: 'hbands', prof: { tail: 'fork', tailLen: 0.2, adipose: true } },
        kr_longnose_barbel: { pat: 'dotrows', finDots: true }, kr_barbel_steed: { pat: 'spotrow' },
        kr_microphysogobio: { finDots: true }, kr_abbottina: { finDots: true }, kr_longfin_gudgeon: { pat: 'cobitis', finDots: true },
        kr_sarcocheilichthys: { shoulderBar: true }, kr_rainbow_gudgeon: { shoulderBar: true }
      };
      Object.keys(FISH_TRAITS_FIX).forEach(id => { const f = FISH_TRAITS_FIX[id], t = FISH_TRAITS[id] || (FISH_TRAITS[id] = {}), pr = f.prof ? Object.assign({}, t.prof || {}, f.prof) : t.prof, fn = f.fins ? Object.assign({}, t.fins || {}, f.fins) : t.fins;
        Object.assign(t, f); if (pr) t.prof = pr; if (fn) t.fins = fn; });
      Object.assign(FISH_SNOUT, { kr_sand_loach: 0.9, kr_longnose_barbel: 0.75, kr_barbel_steed: 0.75, kr_true_shiri: 0.8, kr_sarcocheilichthys: 0.3, kr_rainbow_gudgeon: 0.3 });
      SPECIES.forEach(sp => {
        const t = FISH_TRAITS[sp.id]; if (!t) return;
        sp.tr = t;""")
open(p, 'w', encoding='utf-8').write(s); print('ok')
