# r173 stages 2 and 3: small schooling fish, barbs, gouramis, corydoras and Korean natives — eye look, iris, fin marks
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:70], s.count(a))
    s = s.replace(a, b)
assert 'upperIris' not in s
rep("const x0 = ds - 0.02 * L - k * 0.04 * L, len = 1.12 - k * 0.1;", "const x0 = ds - 0.02 * L - k * 0.04 * L, len = 1.12 + (tr.crest >= 3 ? 0.22 : 0) - k * 0.1;")

# eye: the upper half of the iris may carry its own colour
rep("      function drawFishEye(ctx, x, y, r, ring, look, lid) {", "      function drawFishEye(ctx, x, y, r, ring, look, lid, upper) {")
rep("""        ctx.fillStyle = ring;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(x + r * (look === 'fierce' ? 0.2 : 0.08)""", """        ctx.fillStyle = ring;
        ctx.fill();
        if (upper) { ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fillStyle = upper; ctx.fill(); }
        ctx.beginPath();
        ctx.arc(x + r * (look === 'fierce' ? 0.2 : 0.08)""")
rep("sp.redEye ? '' : tr.eye, shade(body, -0.42));", "sp.redEye ? '' : tr.eye, shade(body, -0.42), tr.upperIris);")

# dorsal: tip colour and a dark blotch; anal edge; pectoral colour; snout colour
rep("""        if (detail) finRays(-1);
        if (tr.spiny || tr.crest) {""", """        if (tr.dorsalSpot || tr.dorsalTip) {
          const dxx = prof.dorsalLong ? -0.1 * L : (prof.dorsalBack ? -0.24 * L : 0), hh = D * prof.dorsal;
          ctx.save(); ctx.clip();
          if (tr.dorsalSpot) { ctx.beginPath(); ctx.ellipse(-0.02 * L + dxx, -D * 0.5 - hh * 0.5, 0.075 * L, hh * 0.3, -0.5, 0, Math.PI * 2); ctx.fillStyle = tr.dorsalSpot === true ? 'rgba(10, 10, 15, 0.88)' : tr.dorsalSpot; ctx.fill(); }
          if (tr.dorsalTip) { ctx.fillStyle = tr.dorsalTip; ctx.fillRect(-L, -D * 0.5 - hh * 2, L * 2, hh * 2 - hh * 0.74); }
          ctx.restore();
        }
        if (detail) finRays(-1);
        if (tr.spiny || tr.crest) {""")
rep("""        fillFin(tr.fins ? 0.78 : 0.6, finOf('anal'));
""", """        fillFin(tr.fins ? 0.78 : 0.6, finOf('anal'));
        if (tr.analEdge) finEdge(tr.analEdge, D * 0.07, (p) => p.rect(-L, D * (0.5 * b + 0.12), L * 2, D * 4));
""")
rep("ctx.fillStyle = finStyle(sp.dumbo ? 0.7 : 0.45);", "ctx.fillStyle = finStyle(sp.dumbo ? 0.7 : (tr.fins && tr.fins.pec ? 0.85 : 0.45), finOf('pec'));")
rep("""        if (tr.eyeLine) {   // a dark line""", """        if (tr.snout) {   // a coloured snout
          const sg = ctx.createRadialGradient(nx, noseY, 0, nx, noseY, 0.13 * L);
          sg.addColorStop(0, tr.snout); sg.addColorStop(0.6, tr.snout); sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.save(); ctx.globalAlpha *= 0.85; ctx.fillStyle = sg; ctx.fillRect(nx - 0.14 * L, -D, 0.14 * L, D * 2); ctx.restore();
        }
        if (tr.eyeLine) {   // a dark line""")

MORE = r"""        // --- small schooling fish: wide, soft eyes; the colour of the upper iris and of single fins tells them apart ---
        tr_neon:               { eye: 'gentle', upperIris: '#7dd3fc' },
        tr_green_neon:         { eye: 'gentle', upperIris: '#5eead4' },
        tr_ember:              { eye: 'gentle', iris: '#fdba74' },
        tr_chili_rasbora:      { eye: 'gentle', iris: '#fecaca' },
        tr_harlequin:          { eye: 'gentle', upperIris: '#f97316', fins: { dorsal: '#fb923c', tail: '#fb923c', anal: '#fdba74', pelvic: '#fdba74' } },
        tr_espei:              { eye: 'gentle', upperIris: '#f97316' },
        tr_black_neon:         { upperIris: '#ef4444' },
        tr_lemon_tetra:        { upperIris: '#ef4444', dorsalTip: '#111827', analEdge: '#111827' },
        tr_glowlight:          { upperIris: '#ef4444', dorsalTip: '#f8fafc' },
        tr_headtail:           { upperIris: '#ef4444' },
        tr_diamond_tetra:      { upperIris: '#ef4444' },
        tr_bleeding_heart:     { upperIris: '#ef4444', dorsalTip: '#fbcfe8' },
        tr_serpae:             { dorsalSpot: true, dorsalTip: '#f8fafc', analEdge: '#111827', fins: { dorsal: '#dc2626', tail: '#dc2626', anal: '#dc2626', pelvic: '#dc2626' } },
        tr_xray:               { dorsalSpot: true, dorsalTip: '#f8fafc', analEdge: '#f8fafc', fins: { tail: '#fca5a5' } },
        tr_congo_tetra:        { eyeScale: 1.15, iris: '#bae6fd', dorsalEdge: '#f8fafc', tailEdge: '#f8fafc' },
        tr_white_cloud:        { eye: 'gentle', dorsalTip: '#f8fafc' },
        wn_mm_cpd:             { eye: 'gentle', dorsalEdge: '#111827', analEdge: '#111827' },
        tr_threadfin:          { eye: 'gentle' },
        tr_blueeye:            { eye: 'gentle' },
        kr_medaka:             { eye: 'gentle', eyeScale: 1.2, upperIris: '#7dd3fc' },
        wn_jp_medaka_youkihi:  { eye: 'gentle', eyeScale: 1.2 },
        tr_neon_rainbow:       { eyeScale: 1.2, iris: '#fde68a', dorsalEdge: '#ef4444' },
        tr_killi_gardneri:     { dorsalEdge: '#fde047', tailEdge: '#fde047', analEdge: '#fde047', prof: { upMouth: true } },
        // --- barbs and their look-alikes ---
        tr_tiger_barb:         { eye: 'stern', snout: '#ef4444', dorsalEdge: '#ef4444', fins: { dorsal: '#111827', tail: '#fde68a', anal: '#fde68a', pelvic: '#ef4444' } },
        tr_odessa_barb:        { iris: '#ef4444', dorsalSpot: true, fins: { dorsal: '#e5e7eb', tail: '#e5e7eb', anal: '#e5e7eb' } },
        tr_rosy_barb:          { dorsalTip: '#111827' },
        tr_boesemani:          { eyeScale: 1.15, dorsalEdge: '#f8fafc' },
        tr_redtail_shark:      { eye: 'stern', iris: '#7f1d1d', dorsalTip: '#f8fafc', fins: { dorsal: '#111827', anal: '#111827', pelvic: '#111827', pec: '#111827' } },
        // --- labyrinth fish and livebearers ---
        tr_dwarf_gourami:      { iris: '#ef4444' },
        tr_pearl_gourami:      { iris: '#ef4444' },
        tr_honey_gourami:      { eye: 'gentle' },
        tr_sparkling_gourami:  { eye: 'gentle', iris: '#38bdf8' },
        kr_paradise_fish:      { eye: 'stern', iris: '#ef4444', gillSpot: '#22d3ee' },
        tr_black_molly:        { iris: '#d6d3d1', prof: { upMouth: true } },
        tr_dalmatian_molly:    { prof: { upMouth: true } },
        tr_goldfish:           { eye: 'gentle', eyeScale: 1.1 },
        tr_ryukin:             { eye: 'gentle', eyeScale: 1.1 },
        tr_ranchu:             { eye: 'gentle', eyeScale: 1.1 },
        // --- corydoras: big soft eyes; which fins are dark or orange is the quickest clue ---
        tr_cory_panda:         { eye: 'gentle', fins: { tail: '#f1f5f9', anal: '#f1f5f9', pelvic: '#f1f5f9', pec: '#f1f5f9' } },
        tr_cory_sterbai:       { eye: 'gentle', iris: '#fdba74', fins: { dorsal: '#94a3b8', tail: '#94a3b8', anal: '#94a3b8', pec: '#f97316' } },
        tr_cory_julii:         { eye: 'gentle', dorsalSpot: true },
        tr_cory_bronze:        { eye: 'gentle', cheek: '#34d399' },
        tr_cory_peppered:      { eye: 'gentle' },
        tr_pygmy_cory:         { eye: 'gentle', eyeScale: 1.15 },
        tr_cory_hastatus:      { eye: 'gentle', eyeScale: 1.15 },
        tr_cory_habrosus:      { eye: 'gentle', eyeScale: 1.15 },
        // --- Korean stream fish ---
        kr_opsariichthys:      { eye: 'fierce', iris: '#fde68a', jaw: 'under', prof: { bigMouth: true } },
        kr_dark_chub:          { eyeScale: 1.3, upperIris: '#ef4444' },
        kr_korean_chub:        { eyeScale: 1.3, iris: '#e2e8f0' },
        kr_shiri:              { iris: '#fde047' },
        kr_dace:               { eye: 'gentle', eyeScale: 1.1 },
        kr_gudgeon:            { lips: true },
        kr_false_dace:         { prof: { upMouth: true } },
        kr_sarcocheilichthys:  { dorsalSpot: true },
        kr_rainbow_gudgeon:    { dorsalSpot: true },
        // bitterlings: males show a red upper iris; the fin edges differ from species to species
        kr_bitterling:         { upperIris: '#ef4444', dorsalEdge: '#111827' },
        kr_korean_bitterling:  { upperIris: '#ef4444' },
        kr_rosy_bitterling:    { upperIris: '#ef4444', dorsalEdge: '#f8fafc' },
        wn_jp_tanago:          { upperIris: '#ef4444', dorsalEdge: '#ef4444' },
        kr_striped_shiner:     { analEdge: '#f8fafc', dorsalEdge: '#f8fafc' },
        kr_sword_bitterling:   { dorsalEdge: '#fde047', analEdge: '#fde047', fins: { dorsal: '#374151', anal: '#374151' } },
        kr_lanceolate_bitterling: { dorsalEdge: '#fb923c', analEdge: '#fb923c' },
        kr_spiny_bitterling:   { dorsalEdge: '#facc15' },
        // gobies and bottom fish
        kr_goby:               { eye: 'stern', iris: '#fde68a' },
        kr_goby_rhinogobius:   { eye: 'stern', cheek: '#38bdf8' },
        kr_dark_goby:          { eye: 'stern', dorsalEdge: '#fde047', tailEdge: '#fde047' },
        kr_floating_goby:      { eye: 'stern', jaw: 'under' },
        kr_yellowhead_catfish: { eyeScale: 0.7, eye: 'stern' },
        kr_korean_bullhead:    { eyeScale: 1.1, iris: '#fde68a' },
        kr_torrent_catfish:    { eyeScale: 0.55 },
        kr_south_torrent_catfish: { eyeScale: 0.55 },
        kr_barbel_steed:       { lips: true },
        kr_sand_loach:         { eyeScale: 1.15, prof: { fore: 0.2 } },
        kr_longfin_gudgeon:    { dorsalEdge: '#f97316', prof: { dorsal: 0.85 } },
"""
a = "        kr_catfish:            { eyeScale: 0.55, lips: true }\n      };"
rep(a, "        kr_catfish:            { eyeScale: 0.55, lips: true },\n" + MORE.rstrip().rstrip(',') + "\n      };")
open(R + 'index.html', 'w', encoding='utf-8').write(s); print('ok')
