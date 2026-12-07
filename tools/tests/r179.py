# r179: head outlines — pointed snouts where the fish has one (was: every head a round arc); male slender bitterling's red anal edge
R='/home/user/aquaplanner/'; s=open(R+'index.html',encoding='utf-8').read()
def rep(a,b,n=1):
    global s; assert s.count(a)==n,(a[:80],s.count(a)); s=s.replace(a,b)
rep("        const bodyPath = () => {\n          ctx.beginPath();\n          ctx.moveTo(nx, noseY);",
"        const pt = Math.max(0, Math.min(1, FISH_SNOUT[sp.id] ?? FISH_SNOUT_BY_SHAPE[sp.shape] ?? 0));   // 0 = round head, 1 = long pointed snout\n        const bodyPath = () => {\n          ctx.beginPath();\n          ctx.moveTo(nx, noseY);")
rep("ctx.bezierCurveTo(nx - (prof.snoutDown ? 0.06 * L : 0), -D * (prof.fore ?? (prof.hump ? 0.5 : 0.3)), peakX + 0.26 * L, -D * hp, peakX, -D * hp);",
    "ctx.bezierCurveTo(nx - (prof.snoutDown ? 0.06 * L : 0) - pt * 0.17 * L, noseY * pt * 0.7 - D * (prof.fore ?? (prof.hump ? 0.5 : 0.3)) * (1 - 0.5 * pt), peakX + (0.26 - 0.06 * pt) * L, -D * hp, peakX, -D * hp);")
rep("ctx.quadraticCurveTo(nx - 0.04 * L, D * 0.44, nx, noseY);","ctx.quadraticCurveTo(nx - (0.04 + 0.1 * pt) * L, D * 0.44 - (D * 0.44 - noseY) * 0.45 * pt, nx, noseY);")
rep("ctx.bezierCurveTo(0.3 * L, D * 0.5 * b, nx, D * 0.32, nx, noseY);","ctx.bezierCurveTo((0.3 - 0.04 * pt) * L, D * 0.5 * b, nx - pt * 0.15 * L, D * 0.32 - (D * 0.32 - noseY) * 0.6 * pt, nx, noseY);")
rep("      const FISH_PROFILES = {","""      // how pointed the snout is (0 = round arc, 1 = long and sharp); by body plan, then by species
      const FISH_SNOUT_BY_SHAPE = { danio: 0.5, tetra: 0.25, guppy: 0.45, swordtail: 0.45, platy: 0.3, betta: 0.4, barb: 0.3, bitterling: 0.3, carp: 0.35, cichlid: 0.3, perch: 0.6, gourami: 0.45,
        loach: 0.45, weatherloach: 0.4, gudgeon: 0.55, snakehead: 0.55, arowana: 0.35, crucian: 0.25 };
      const FISH_SNOUT = { kr_shiri: 0.8, kr_ssogari: 0.8, kr_mandarin: 0.6, kr_opsariichthys: 0.7, kr_pale_chub: 0.55, kr_barbel_steed: 0.85, kr_longnose_barbel: 0.85, kr_sand_loach: 0.85, kr_koreocobitis: 0.7,
        kr_gudgeon: 0.75, kr_sarcocheilichthys: 0.45, kr_rainbow_gudgeon: 0.45, kr_slender_gudgeon: 0.6, kr_medaka: 0.5, kr_dace: 0.45, kr_amur_minnow: 0.45, kr_false_dace: 0.6, kr_snakehead: 0.6,
        kr_microphysogobio: 0.3, kr_abbottina: 0.3, kr_false_gudgeon: 0.4, kr_longfin_gudgeon: 0.3, kr_paradise_fish: 0.5,
        tr_pencilfish: 0.8, tr_glass_catfish: 0.4, tr_discus: 0, tr_oscar: 0.1, tr_flowerhorn: 0, tr_angelfish: 0.45, tr_kribensis: 0.4, tr_ramirezi: 0.2, tr_bolivian_ram: 0.3, tr_ram_electric_blue: 0.2,
        tr_hillstream: 0, tr_sae: 0.7, tr_redtail_shark: 0.5, tr_clown_loach: 0.6, tr_yoyo: 0.6, tr_kuhli: 0.4, tr_demasoni: 0.15, tr_red_zebra: 0.15, tr_electric_yellow: 0.2, tr_acei: 0.2 };
      const FISH_PROFILES = {""")
rep("        kr_bitterling:         { dorsalEdge: '#ef4444', analEdge: '#ef4444' },","        kr_bitterling:         { dorsalEdge: '#ef4444', analEdge: '#ef4444' },\n        kr_lanceolate_bitterling: { analEdge: '#ef4444' },   // male: red margin on the anal fin")
open(R+'index.html','w',encoding='utf-8').write(s); print('ok')
