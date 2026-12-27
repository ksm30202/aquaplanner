// app/render/artwork.js — Sujoda runtime module
(function (SJ) {
  'use strict';
  const {
    SPECIES, t, L, shade, seededRandom, showToast, drawSickMarks, mixColor, drawSexMarks, drawCrustMarks, tri, state, TOP_IDS, HARDSCAPES, sizeFactor
  } = SJ;

  // =========================================================================
  // 9. 2D ARTWORK — REALISTIC ILLUSTRATIONS (fish · invertebrates · plants · hardscape)
  // =========================================================================
  // Body-plan corrections so each species gets a fitting silhouette
  const FISH_SHAPE_FIX = {
    kr_mandarin: 'perch', kr_ssogari: 'perch', kr_paradise_fish: 'gourami', kr_crucian: 'crucian',
    kr_loach: 'weatherloach', kr_mud_minnow: 'weatherloach', kr_oil_shiner: 'weatherloach', kr_sand_loach: 'gudgeon',
    kr_goby: 'goby', kr_goby_rhinogobius: 'goby', kr_snakehead: 'snakehead',
    wn_us_orangethroat_darter: 'goby', wn_eu_stone_loach: 'weatherloach',
    wn_us_rainbow_darter: 'goby', wn_eu_gudgeon: 'gudgeon',
    kr_false_gudgeon: 'gudgeon', kr_spined_loach: 'weatherloach', kr_eight_barbel_loach: 'weatherloach', kr_muddy_loach: 'weatherloach', kr_dark_sleeper: 'sleeper',
    kr_microphysogobio: 'gudgeon', kr_koreocobitis: 'weatherloach', kr_longbody_loach: 'weatherloach', kr_niwaella: 'weatherloach', kr_south_loach: 'weatherloach', kr_spotted_sleeper: 'sleeper', kr_dark_goby: 'goby',
    kr_longnose_barbel: 'gudgeon', kr_barbel_steed: 'gudgeon', kr_jeoni_gudgeon: 'gudgeon', kr_abbottina: 'gudgeon', kr_floating_goby: 'goby', kr_longfin_gudgeon: 'gudgeon', kr_spotline_loach: 'weatherloach',
    tr_ramirezi: 'cichlid', tr_apisto_cacatuoides: 'cichlid', tr_cherry_barb: 'barb', wn_us_flagfish: 'platy'
  };
  SPECIES.forEach(sp => { if (FISH_SHAPE_FIX[sp.id]) sp.shape = FISH_SHAPE_FIX[sp.id]; });
  // body / fin colours corrected against reference descriptions (National Institute of Biological Resources, FishBase)
  const FISH_RECOLOR = {
    kr_opsariichthys: ['#cfd8de', '#e8704a'], kr_crucian: ['#a39c66', '#7f7a5e'], kr_gudgeon: ['#ab8c54', '#d6c69c'], kr_false_dace: ['#a8a07a', '#a9a084'],
    kr_sand_loach: ['#d8d0b8', '#cfc6a8'], kr_paradise_fish: ['#7a6a3e', '#8a4a34'], kr_sword_bitterling: ['#6e5f3c', '#b8983e'], kr_torrent_catfish: ['#bd6c2a', '#a4561e'],
    kr_south_torrent_catfish: ['#6e5a3a', '#5e4c30'], kr_spined_loach: ['#ead9a0', '#d9c488'], kr_slender_gudgeon: ['#c8b88a', '#ddd3b4'], kr_yellowhead_catfish: ['#d9b53a', '#c9a544'],
    kr_longnose_barbel: ['#c7cbbb', '#c9c7b0'], kr_jeoni_gudgeon: ['#d8cfae', '#d0c8a8'], kr_true_squalidus: ['#bcae7c', '#d8cca4'], kr_dark_goby: ['#4a3338', '#3a2a30'],
    kr_spotted_sleeper: ['#a68a5b', '#b79c6c'], kr_koreocobitis: ['#b58f4a', '#d9a860'], kr_kumgang_minnow: ['#b3a784', '#e3dcc4'], kr_sarcocheilichthys: ['#8f7a55', '#b9a04a'],
    kr_rainbow_gudgeon: ['#8c8062', '#a39c80'], kr_amur_minnow: ['#8f8458', '#b4aa84'], kr_korean_chub: ['#9a9c84', '#e6c64a'], kr_dark_chub: ['#b0a070', '#e3c45a'], kr_striped_gudgeon: ['#bba968', '#e2cf7a'],
    wn_jp_tanago: ['#c9ccd0', '#e9d8d2'], wn_jp_medaka_youkihi: ['#f0892b', '#f6c79a'], wn_eu_minnow: ['#bfae66', '#ddd6b8'], tr_angelfish: ['#dfe4ea', '#aab3bf'],
    tr_harlequin: ['#e0a184', '#e2674a'], tr_rosy_barb: ['#e0564f', '#e8776f'], tr_neon_rainbow: ['#4fa8f0', '#f1b3ae'], tr_sparkling_gourami: ['#b89a78', '#a9c9c4'],
    tr_ramirezi: ['#b7cfe0', '#efc08f'], tr_bolivian_ram: ['#cdb574', '#e7a9a0'], tr_apisto_cacatuoides: ['#b9ad96', '#f0752a'], tr_apisto_agassizii: ['#d6b760', '#f08a3c'],
    tr_kribensis: ['#d9c68c', '#c9486a'], tr_demasoni: ['#3f7be8', '#16204a'], tr_red_zebra: ['#f0782a', '#f0782a'],
    tr_dwarf_gourami: ['#6fa8e8', '#86b9ea'], tr_chocolate_gourami: ['#6b3a22', '#80502f'], tr_pearl_gourami: ['#b9a88c', '#cdbf9f'],
    tr_otocinclus: ['#8c7d55', '#d8d3c0'], tr_clown_pleco: ['#3b2a1a', '#4a3524'],
    kr_squalidus: ['#d8dad2', '#e0ddc8'], kr_dwarf_minnow: ['#cfae6e', '#e2b88a'], kr_goby: ['#8c8270', '#9c9282'], kr_goby_rhinogobius: ['#d2bc8e', '#d8c49c'],
    kr_loach: ['#7f7258', '#8a7e64'], kr_muddy_loach: ['#a99c62', '#b4a878'], kr_dace: ['#b8955c', '#cdb88e'],
    kr_spotline_loach: ['#d2a245', '#e2c47e'], wn_us_orangethroat_darter: ['#8e8a62', '#e8742a'],
    tr_hillstream: ['#c9a85a', '#d9c38a'], tr_yoyo: ['#d9d2b4', '#d8d2bc'], tr_odessa_barb: ['#6a6f68', '#c9c94a']
  };
  SPECIES.forEach(sp => { const c = FISH_RECOLOR[sp.id]; if (c) { sp.color = c[0]; sp.finColor = c[1]; } });

  const FISH_PATTERN = {
    tr_neon: 'neon', tr_cardinal: 'cardinal', tr_rummynose: 'rummy', tr_green_neon: 'greenneon', tr_black_neon: 'blackneon',
    tr_harlequin: 'harlequin', tr_zebra_danio: 'zebra', tr_tiger_barb: 'tiger', tr_clown_loach: 'clown', tr_platy: 'mickey',
    tr_cory_panda: 'panda', tr_cory_sterbai: 'spots_light', tr_pygmy_cory: 'lateral', tr_ancistrus: 'spots_light',
    tr_otocinclus: 'darkstripe', tr_sae: 'darkstripe', tr_cherry_barb: 'darkstripe', tr_pearl_gourami: 'pearl',
    tr_dwarf_gourami: 'gourami_bars', tr_ramirezi: 'ram', tr_bolivian_ram: 'ram', tr_congo_tetra: 'congo',
    tr_white_cloud: 'whitecloud', tr_chili_rasbora: 'chili', tr_discus: 'discus', tr_pea_puffer: 'puffer', tr_redeye_puffer: 'puffer_red', tr_amazon_puffer: 'puffer_saddle',
    tr_endlers_guppy: 'endler', tr_ram_electric_blue: 'ram', tr_silver_arowana: 'scales_big', tr_guppy_tuxedo: 'tuxedo', tr_guppy_tuxedo_blue: 'tuxedo', tr_guppy_cobra: 'cobra', tr_guppy_koi: 'koi', tr_guppy_monkey_banana: 'glassbelly',
    tr_guppy_japan_blue: 'metal_blue', tr_guppy_platinum: 'metal_white', tr_guppy_leopard: 'spots_dark', tr_guppy_pairi: 'koi', tr_kribensis: 'krib', tr_apisto_cacatuoides: 'apisto', tr_ember: '', tr_lemon_tetra: '',
    kr_spotline_loach: 'cobitis', kr_jeoni_gudgeon: 'cobitis', kr_abbottina: 'cobitis', kr_longnose_barbel: 'spots_dark', kr_rainbow_gudgeon: 'darkstripe', kr_kumgang_minnow: 'lateral',
    wn_us_redbelly_dace: 'darkstripe', wn_us_orangethroat_darter: 'gourami_bars', wn_us_pygmy_sunfish: 'spots_light', wn_us_least_killifish: 'darkstripe', wn_eu_stone_loach: 'spots_dark',
    wn_us_rainbow_darter: 'gourami_bars', wn_us_bluenose_shiner: 'darkstripe', wn_us_golden_topminnow: 'spots_light', wn_us_okefenokee_pygmy: 'spots_light', wn_au_murray_rainbow: 'lateral', wn_eu_gudgeon: 'spots_dark',
    wn_us_flagfish: 'flag', wn_mm_cpd: 'spots_light', wn_us_rainbow_shiner: 'rainbow', wn_eu_minnow: 'lateral',
    kr_shiri: 'shiri', kr_pale_chub: 'chub', kr_dark_chub: 'darkstripe', kr_dace: 'lateral', kr_gudgeon: 'darkstripe', kr_sarcocheilichthys: 'blotchy', kr_catfish: 'mottled', kr_goby: 'mottled', kr_dark_goby: 'mottled',
    kr_false_dace: 'lateral', kr_opsariichthys: 'chub', kr_slender_gudgeon: 'lateral', kr_striped_gudgeon: 'darkstripe', kr_dwarf_minnow: 'lateral', kr_spined_loach: 'cobitis', kr_longbody_loach: 'bands', kr_oil_shiner: 'cobitis', kr_koreocobitis: 'cobitis_big', kr_niwaella: 'bands', kr_sand_loach: 'cobitis', kr_microphysogobio: 'cobitis', kr_eight_barbel_loach: 'darkstripe', kr_spotted_sleeper: 'mottled',
    tr_cory_hastatus: 'hastatus', tr_cory_habrosus: 'darkstripe', tr_cory_albino: '', tr_cory_peppered: 'spots_dark', tr_penguin: 'hockey', tr_diamond_tetra: 'pearl', tr_headtail: 'headtail', tr_black_skirt: 'skirt', tr_threadfin: '', tr_blueeye: '', tr_apisto_agassizii: 'apisto', tr_redtail_shark: '', tr_yoyo: 'bands', tr_dwarf_chain_loach: 'bands', tr_zebra_loach: 'bands', tr_clown_pleco: '', tr_discus_blue: '', tr_blue_gourami: 'threespot', tr_chocolate_gourami: 'choco', kr_true_shiri: 'shiri', kr_south_loach: 'cobitis', kr_true_squalidus: 'lateral', kr_false_gudgeon: 'mottled', kr_dark_sleeper: 'saddle', kr_medaka: '', wn_jp_medaka_youkihi: '',
    tr_glowlight: 'glowline', tr_black_phantom: 'phantom', tr_serpae: 'phantom', tr_bleeding_heart: 'heart', tr_xray: 'lateral',
    tr_espei: 'harlequin', tr_odessa_barb: 'odessa', tr_gold_barb: 'spots_dark', tr_rosy_barb: 'spots_dark', tr_leopard_danio: 'spots_dark',
    tr_neon_rainbow: 'lateral', tr_boesemani: 'boesemani', tr_sparkling_gourami: 'pearl', tr_killi_gardneri: 'redspots',
    tr_dalmatian_molly: 'spots_dark', tr_cory_julii: 'leopard', tr_cory_bronze: '', tr_hillstream: 'mottled', tr_glass_catfish: '',
    tr_demasoni: 'bands', tr_pencilfish: 'darkstripe', tr_acei: '', tr_red_zebra: '',
    tr_electric_yellow: '', tr_oscar: 'oscar', tr_flowerhorn: 'oscar', tr_ryukin: '', tr_ranchu: ''
  };
  const FISH_PATTERN_BY_SHAPE = { bitterling: 'bitterling', danio: 'lateral', loach: 'mottled', weatherloach: 'mottled', gudgeon: 'mottled', goby: 'mottled', sleeper: 'mottled', perch: 'mottled', catfish: 'mottled', snakehead: 'mottled', carp: '', crucian: '' };

  // how pointed the snout is (0 = round arc, 1 = long and sharp); by body plan, then by species
  const FISH_SNOUT_BY_SHAPE = { danio: 0.5, tetra: 0.25, guppy: 0.45, swordtail: 0.45, platy: 0.3, betta: 0.4, barb: 0.3, bitterling: 0.3, carp: 0.35, cichlid: 0.3, perch: 0.6, gourami: 0.45,
    loach: 0.45, weatherloach: 0.4, gudgeon: 0.4, snakehead: 0.55, arowana: 0.35, crucian: 0.25 };
  const FISH_SNOUT = { kr_shiri: 0.8, kr_ssogari: 0.8, kr_mandarin: 0.6, kr_opsariichthys: 0.7, kr_pale_chub: 0.55, kr_barbel_steed: 0.55, kr_longnose_barbel: 0.55, kr_sand_loach: 0.55, kr_koreocobitis: 0.5,
    kr_gudgeon: 0.75, kr_sarcocheilichthys: 0.45, kr_rainbow_gudgeon: 0.45, kr_slender_gudgeon: 0.6, kr_medaka: 0.5, kr_dace: 0.45, kr_amur_minnow: 0.45, kr_false_dace: 0.6, kr_snakehead: 0.6,
    kr_microphysogobio: 0.3, kr_abbottina: 0.3, kr_false_gudgeon: 0.4, kr_longfin_gudgeon: 0.3, kr_paradise_fish: 0.5,
    tr_pencilfish: 0.8, tr_glass_catfish: 0.4, tr_discus: 0, tr_oscar: 0.1, tr_flowerhorn: 0, tr_angelfish: 0.45, tr_kribensis: 0.4, tr_ramirezi: 0.2, tr_bolivian_ram: 0.3, tr_ram_electric_blue: 0.2,
    tr_hillstream: 0, tr_sae: 0.7, tr_redtail_shark: 0.5, tr_clown_loach: 0.6, tr_yoyo: 0.6, tr_dwarf_chain_loach: 0.5, tr_zebra_loach: 0.55, tr_kuhli: 0.4, tr_demasoni: 0.15, tr_red_zebra: 0.15, tr_electric_yellow: 0.2, tr_acei: 0.2 };
  const FISH_PROFILES = {
    tetra:      { depth: 0.34, belly: 1.0, tail: 'fork', tailLen: 0.24, dorsal: 0.44, anal: 0.4, adipose: true },
    danio:      { depth: 0.25, belly: 0.95, tail: 'fork', tailLen: 0.24, dorsal: 0.4, anal: 0.42 },
    bitterling: { depth: 0.40, belly: 1.0, tail: 'fork', tailLen: 0.22, dorsal: 0.3, anal: 0.27, dorsalLong: true, analLong: true, dorsalStart: 0.1, dorsalEnd: -0.2, analStart: -0.02, analEnd: -0.24 },
    barb:       { depth: 0.46, belly: 1.0, tail: 'fork', tailLen: 0.22, dorsal: 0.45, anal: 0.36 },
    carp:       { depth: 0.40, belly: 1.0, tail: 'fork', tailLen: 0.24, dorsal: 0.4, anal: 0.35, dorsalLong: true, barbels: true },
    goldfish:   { depth: 0.62, belly: 1.1, tail: 'twin', tailLen: 0.5, dorsal: 0.65, anal: 0.35, wen: true },
    guppy:      { depth: 0.27, belly: 1.08, tail: 'delta', tailLen: 0.45, dorsal: 0.42, anal: 0.25, dorsalDx: -0.12 },
    platy:      { depth: 0.40, belly: 1.05, tail: 'round', tailLen: 0.22, dorsal: 0.36, anal: 0.28 },
    swordtail:  { depth: 0.32, belly: 1.0, tail: 'sword', tailLen: 0.24, dorsal: 0.45, anal: 0.3 },
    betta:      { depth: 0.30, belly: 1.0, tail: 'halfmoon', tailLen: 0.55, dorsal: 1.1, anal: 1.25, dorsalLong: true, analLong: true, dorsalStart: -0.04, longPelvic: true },
    gourami:    { depth: 0.46, belly: 1.0, tail: 'round', tailLen: 0.24, dorsal: 0.45, anal: 0.55, analLong: true, feelers: true },
    cichlid:    { depth: 0.38, belly: 1.0, tail: 'round', tailLen: 0.24, dorsal: 0.6, anal: 0.55, dorsalLong: true },
    perch:      { depth: 0.34, belly: 1.0, tail: 'round', tailLen: 0.22, dorsal: 0.6, anal: 0.45, dorsalLong: true, bigMouth: true },
    discus:     { depth: 0.92, belly: 1.0, tail: 'round', tailLen: 0.18, dorsal: 0, anal: 0, skirt: true },
    puffer:     { depth: 0.56, belly: 1.15, tail: 'round', tailLen: 0.2, dorsal: 0.22, anal: 0.2, bigEye: true, noPelvic: true, dorsalDx: -0.22, dorsalW: 0.6, analDx: -0.18, analW: 0.6 },
    cory:       { depth: 0.44, belly: 0.75, tail: 'fork', tailLen: 0.22, dorsal: 0.55, anal: 0.3, adipose: true, barbels: true, armored: true, flatBelly: true, snoutDown: true, peakFwd: true },
    pleco:      { depth: 0.30, belly: 0.6, tail: 'fork', tailLen: 0.24, dorsal: 0.85, anal: 0.2, dorsalLong: true, flatBelly: true },
    loach:      { depth: 0.27, belly: 0.85, tail: 'fork', tailLen: 0.2, dorsal: 0.45, anal: 0.3, barbels: true, snoutDown: true },
    weatherloach: { depth: 0.14, belly: 0.95, tail: 'round', tailLen: 0.13, dorsal: 0.35, anal: 0.3, barbels: 'many' },
    gudgeon:    { depth: 0.2, belly: 0.7, tail: 'fork', tailLen: 0.22, dorsal: 0.48, anal: 0.3, barbels: true, flatBelly: true, snoutDown: true },
    goby:       { depth: 0.25, belly: 0.85, tail: 'round', tailLen: 0.2, dorsal: 0.45, anal: 0.35, twoDorsal: true, bigHead: true, flatBelly: true, eyeTop: true },
    catfish:    { depth: 0.22, belly: 1.0, tail: 'round', tailLen: 0.16, dorsal: 0.25, anal: 0.35, analLong: true, barbels: 'long' },
    crucian:    { depth: 0.44, belly: 1.0, tail: 'fork', tailLen: 0.24, dorsal: 0.26, anal: 0.3, dorsalLong: true, dorsalStart: 0.08, dorsalEnd: -0.3 },
    sleeper:    { depth: 0.27, belly: 0.9, tail: 'round', tailLen: 0.2, dorsal: 0.4, anal: 0.35, twoDorsal: true, bigHead: true, bigMouth: true, flatBelly: true, eyeTop: true },
    snakehead:  { depth: 0.21, belly: 1.0, tail: 'round', tailLen: 0.16, dorsal: 0.3, anal: 0.3, dorsalLong: true, analLong: true },
    arowana:    { depth: 0.26, belly: 1.0, tail: 'round', tailLen: 0.16, dorsal: 0.32, anal: 0.42, dorsalLong: true, analLong: true, finsBack: true, bigMouth: true, upMouth: true, barbels: 'chin' }
  };

  // FACES AND MARKS — what tells two similar fish apart at a glance: the look of the eye, iris colour, lips and jaws,
  // marks on the face, and the colour of each fin. `prof` adjusts the body outline, `pat` replaces the body pattern.
  const FISH_TRAITS = {
    // South American dwarf cichlids
    tr_ramirezi:           { iris: '#dc2626', cheek: '#7dd3fc', crest: 2, spiny: true, prof: { depth: 0.47, fore: 0.42, dorsal: 0.5 } },
    tr_ram_electric_blue:  { iris: '#dc2626', pat: 'ramblue', spiny: true, prof: { depth: 0.47, fore: 0.42, dorsal: 0.5 } },
    tr_bolivian_ram:       { iris: '#b45309', pat: 'bolivian', spiny: true, dorsalEdge: '#ef4444', tailEdge: '#ef4444', fins: { dorsal: '#cbd5e1', tail: '#e2e8f0' }, prof: { depth: 0.43, fore: 0.4 } },
    tr_apisto_cacatuoides: { crest: 4, cheekStripe: true, tailSpots: '#ef4444', fins: { tail: '#fde68a', anal: '#fde68a' }, prof: { depth: 0.31, bigMouth: true } },
    tr_apisto_agassizii:   { cheekStripe: true, tailEdge: '#e0f2fe', dorsalEdge: '#e0f2fe', prof: { depth: 0.29, tail: 'spade', tailLen: 0.32 } },
    tr_kribensis:          { iris: '#fbbf24', dorsalEdge: '#fbbf24', finEye: true, fins: { dorsal: '#a8a29e', tail: '#fde68a' }, prof: { depth: 0.3, fore: 0.24 } },
    // Lake Malawi mbuna
    tr_electric_yellow:    { eye: 'stern', dorsalEdge: '#111827', eggSpots: true, spiny: true, fins: { dorsal: '#facc15', tail: '#facc15' }, prof: { depth: 0.34, fore: 0.4 } },
    tr_acei:               { dorsalEdge: '#facc15', eggSpots: true, fins: { dorsal: '#7c7fe0', anal: '#7c7fe0', pelvic: '#7c7fe0' }, prof: { depth: 0.31, fore: 0.36, tail: 'fork', tailLen: 0.26 } },
    tr_demasoni:           { eye: 'stern', dorsalEdge: '#93c5fd', tailEdge: '#93c5fd', eggSpots: true, fins: { dorsal: '#1e40af', tail: '#1e40af', anal: '#1e3a8a' }, prof: { depth: 0.4, fore: 0.44, tailLen: 0.2 } },
    tr_red_zebra:          { eye: 'stern', iris: '#fef3c7', eggSpots: true, dorsalEdge: '#fed7aa', prof: { depth: 0.42, fore: 0.46 } },
    // large cichlids
    tr_oscar:              { iris: '#f97316', eyeScale: 1.15, lips: true, ocellus: '#f97316', dorsalEdge: '#c2410c', fins: { dorsal: '#44403c', anal: '#44403c', tail: '#44403c', pelvic: '#44403c' }, prof: { depth: 0.5, fore: 0.44, bigMouth: true, dorsal: 0.4, anal: 0.4 } },
    tr_flowerhorn:         { eye: 'fierce', iris: '#ef4444', lips: true, pat: 'flowerhorn', spiny: true, tailSpots: '#bae6fd', prof: { depth: 0.52, fore: 0.4 } },
    tr_discus:             { iris: '#dc2626', eyeScale: 0.9 },
    // other tropical hunters
    tr_silver_arowana:     { iris: '#fde68a', eyeScale: 1.3 },
    tr_pea_puffer:         { eye: 'gentle', iris: '#5eead4', beak: true },
    tr_betta:              { eye: 'stern' },
    tr_betta_plakat:       { eye: 'stern', prof: { tail: 'round', tailLen: 0.34, dorsal: 0.6, anal: 0.75, dorsalLong: false } },
    tr_redeye_puffer:      { eye: 'stern', iris: '#dc2626', beak: true },
    tr_amazon_puffer:      { eye: 'gentle', iris: '#fde047', beak: true },
    // Korean predators
    kr_ssogari:            { eye: 'fierce', iris: '#fde047', jaw: 'under', pat: 'ssogari', eyeLine: true, spiny: true, prof: { depth: 0.36, fore: 0.24, dorsal: 0.5 } },
    kr_mandarin:           { eye: 'fierce', iris: '#fde68a', jaw: 'under', pat: 'kkeokji', gillSpot: '#22d3ee', spiny: true, prof: { depth: 0.4, fore: 0.34 } },
    kr_snakehead:          { eye: 'fierce', iris: '#f59e0b', eyeX: 0.415, eyeY: 0.2, jaw: 'under', pat: 'snakehead', prof: { fore: 0.12, bigMouth: true } },
    kr_dark_sleeper:       { eye: 'fierce', iris: '#d6d3d1', eyeScale: 0.85, jaw: 'under', lips: true },
    kr_spotted_sleeper:    { eye: 'fierce', iris: '#e7e5e4', eyeScale: 0.85, jaw: 'under', lips: true },
    kr_catfish:            { eyeScale: 0.55, lips: true },
    // --- small schooling fish: wide, soft eyes; the colour of the upper iris and of single fins tells them apart ---
    tr_cardinal: { clearFins: true },
    tr_rummynose: { clearFins: true },
    tr_betta_albimarginata: { tailEdge: '#f8fafc', tailEdgeW: 0.55, dorsalEdge: '#f8fafc', analEdge: '#f8fafc' },
    tr_neon:               { clearFins: true, eye: 'gentle', upperIris: '#7dd3fc' },
    tr_green_neon:         { clearFins: true, eye: 'gentle', upperIris: '#5eead4' },
    tr_ember:              { eye: 'gentle', iris: '#fdba74' },
    tr_chili_rasbora:      { eye: 'gentle', iris: '#fecaca' },
    tr_harlequin:          { eye: 'gentle', upperIris: '#f97316', fins: { dorsal: '#fb923c', tail: '#fb923c', anal: '#fdba74', pelvic: '#fdba74' } },
    tr_espei:              { eye: 'gentle', upperIris: '#f97316' },
    tr_black_neon:         { clearFins: true, upperIris: '#ef4444' },
    tr_lemon_tetra:        { upperIris: '#ef4444', dorsalTip: '#111827', analEdge: '#111827' },
    tr_glowlight:          { clearFins: true, upperIris: '#ef4444', dorsalTip: '#f8fafc' },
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
    tr_cory_sterbai:       { eye: 'gentle', iris: '#fdba74', fins: { dorsal: '#8a7f73', tail: '#8a7f73', anal: '#8a7f73', pec: '#f97316' } },
    tr_cory_julii:         { eye: 'gentle', dorsalSpot: true },
    tr_cory_bronze:        { eye: 'gentle', cheek: '#34d399' },
    tr_cory_peppered:      { eye: 'gentle' },
    tr_pygmy_cory:         { eye: 'gentle', eyeScale: 1.15 },
    tr_cory_hastatus:      { eye: 'gentle', eyeScale: 1.15 },
    tr_cory_habrosus:      { eye: 'gentle', eyeScale: 1.15 },
    // --- Korean stream fish ---
    kr_opsariichthys:      { eye: 'fierce', iris: '#fde68a', jaw: 'under', prof: { bigMouth: true } },
    kr_dark_chub:          { eyeScale: 1.3, upperIris: '#ef4444' },
    kr_korean_chub:        { eyeScale: 1.3, upperIris: '#1f2937' },   // unlike the dark chub, no red above the pupil
    kr_true_shiri:         { iris: '#fde047', tailSpots: '#1c1917' },
    kr_shiri:              { iris: '#fde047', tailSpots: '#1c1917' },
    kr_dace:               { eye: 'gentle', eyeScale: 1.1 },
    kr_gudgeon:            { lips: true },
    kr_false_dace:         { prof: { upMouth: true } },
    kr_rainbow_gudgeon:    { dorsalSpot: true },
    // bitterlings: males show a red upper iris; the fin edges differ from species to species
    kr_sarcocheilichthys:  { dorsalSpot: true },   // dark band across the dorsal fin
    kr_bitterling:         { dorsalEdge: '#ef4444', analEdge: '#ef4444' },
    kr_lanceolate_bitterling: { analEdge: '#ef4444' },   // male: red margin on the anal fin   // breeding males: bright red fin edges
    wn_jp_tanago:          { dorsalEdge: '#ef4444' },
    kr_striped_shiner:     { analEdge: '#f8fafc' },
    kr_sword_bitterling:   { dorsalEdge: '#fde047', analEdge: '#fde047', fins: { dorsal: '#374151', anal: '#374151' } },
    // gobies and bottom fish
    kr_goby:               { eye: 'stern', iris: '#fde68a' },
    kr_goby_rhinogobius:   { eye: 'stern' },
    kr_dark_goby:          { eye: 'stern', dorsalEdge: '#facc15', tailEdge: '#facc15' },   // yellow margins on the dorsal and tail fins
    kr_floating_goby:      { eye: 'stern', jaw: 'under' },
    kr_yellowhead_catfish: { eyeScale: 0.7, eye: 'stern' },
    kr_korean_bullhead:    { eyeScale: 1.1, iris: '#fde68a' },
    kr_torrent_catfish:    { eyeScale: 0.55 },
    kr_south_torrent_catfish: { eyeScale: 0.55 },
    kr_barbel_steed:       { lips: true },
    kr_sand_loach:         { eyeScale: 1.15, prof: { fore: 0.2 } },
    kr_longfin_gudgeon:    { dorsalEdge: '#f97316', prof: { dorsal: 0.85 } }
  };
  // corrections after comparing every drawing with reference photos and descriptions
  const FISH_TRAITS_FIX = {
    kr_shiri: { tailSpots: null, tailBands: 4, tailBandW: 0.6, finBands: 2, finBandW: 1.2, fins: { tail: '#f3efe0', dorsal: '#efe9d2' }, pat: 'shiri' },
    kr_true_shiri: { tailSpots: null, tailBands: 2, tailBandW: 1.5, finBands: 2, finBandW: 0.55, fins: { tail: '#f3efe0', dorsal: '#efe9d2' }, pat: 'shiri' },
    kr_bitterling: { dorsalEdge: '#1f2937', analEdge: '#1f2937', tailStreak: '#f08a2a', fins: { tail: '#eadfc8' } },
    kr_lanceolate_bitterling: { dorsalEdge: '#ef4444', fins: { tail: '#e6ddd0' }, prof: { depth: 0.35 } },
    kr_striped_shiner: { prof: { depth: 0.33 } },
    kr_rosy_bitterling: { tailStreak: '#e0455a', upperIris: '#ef4444', fins: { tail: '#eedfe2' } },
    kr_korean_bitterling: { upperIris: '#ef4444' },
    kr_rhombic_bitterling: { dorsalEdge: '#f8fafc', analEdge: '#f8fafc' },
    kr_big_bitterling: { analEdge: '#f8fafc', prof: { depth: 0.45, dorsalStart: 0.12, dorsalEnd: -0.28 } },
    kr_spiny_bitterling: { analEdge: '#f8fafc' },
    kr_opsariichthys: { pat: '', fins: { dorsal: '#8d99a3' } },
    kr_catfish: { prof: { dorsal: 0.16, dorsalDx: 0.22, dorsalW: 0.4 } },
    kr_paradise_fish: { iris: '#c9a04a', upperIris: null, pat: 'paradise', dorsalEdge: '#bfe0e6', analEdge: '#bfe0e6', tailSpots: '#9fd3e0', prof: { dorsalLong: true, trail: 0.12, dorsal: 0.34, anal: 0.4, depth: 0.4 } },
    kr_ssogari: { finDots: true, fins: { dorsal: '#c9a544', tail: '#c9a544', anal: '#c9a544', pelvic: '#c9a544', pec: '#c9a544' }, prof: { depth: 0.3 } },
    kr_torrent_catfish: { pat: '', tailEdge: '#e6c36a', dorsalEdge: '#e6c36a', fins: { tail: '#8a4618' } },
    kr_south_torrent_catfish: { pat: '', tailEdge: '#f2e2a0', tailEdgeW: 0.55, dorsalEdge: '#f2e2a0', analEdge: '#f2e2a0', prof: { fore: 0.3 } },
    kr_loach: { pat: 'speckle:95', caudalSpot: true }, kr_muddy_loach: { pat: 'mizo', prof: { depth: 0.16 } }, kr_mud_minnow: { pat: 'cobitis' },
    kr_spined_loach: { pat: 'vbars:14:-0.2:0.25' }, kr_south_loach: { pat: 'vbars:10:-0.02:0.26:0.03', caudalSpot: true },
    kr_longbody_loach: { pat: 'vbars:11:-0.5:0.2:0.042', caudalSpot: true }, kr_niwaella: { pat: 'vbars:15:-0.5:0.42:0.03' },
    kr_spotline_loach: { pat: 'spotline', caudalSpot: true },
    wn_us_orangethroat_darter: { pat: 'othroat', dorsalEdge: '#3b82c4', fins: { dorsal: '#e8742a', tail: '#9a9468', anal: '#a8a07a', pelvic: '#a8a07a' } }, wn_us_rainbow_darter: { tailEdge: '#3b82c4', analEdge: '#3b82c4', fins: { tail: '#e8662e', anal: '#e04a3a', pelvic: '#e04a3a' } }, kr_koreocobitis: { pat: 'marble', barbelColor: '#e0662a' },
    kr_sand_loach: { pat: 'saddles:7:0.05', finDots: true }, kr_dark_sleeper: { pat: 'saddles:3:0.28:0.1', finDots: true }, kr_spotted_sleeper: { pat: 'saddles:3:0.22:0.1', finDots: true },
    kr_floating_goby: { pat: 'saddles:7:0.3', finDots: true }, kr_slender_gudgeon: { pat: 'sgnet', prof: { depth: 0.21 } }, kr_true_squalidus: { pat: 'tsq', eyeScale: 1.25, prof: { depth: 0.26 } },
    kr_squalidus: { pat: 'sqband', fins: { tail: '#e8dca0' }, prof: { depth: 0.3, fore: 0.36 } }, kr_false_dace: { pat: 'pseudo', prof: { upMouth: true, depth: 0.27 } },
    kr_dwarf_minnow: { pat: 'dwarfm', eyeScale: 1.2, fins: { dorsal: '#e2b88a', tail: '#e2b88a', anal: '#e8a87a', pelvic: '#e8a87a', pec: '#ead2b0' }, prof: { depth: 0.28 } },
    kr_goby: { pat: 'rhinob', dorsalEdge: '#7cb4d8' }, kr_goby_rhinogobius: { pat: 'rgiur', finDots: true },
    kr_dace: { pat: 'dacespk' }, kr_jeoni_gudgeon: { pat: 'dashline' },
    kr_korean_chub: { pat: 'kchub', fins: { dorsal: '#8f8f74', tail: '#e6c13a', anal: '#f0b429', pelvic: '#f0b429', pec: '#e9cf7a' }, prof: { depth: 0.28, fore: 0.33 } },
    kr_dark_chub: { pat: 'dchub', dorsalEdge: '#e2683c', fins: { dorsal: '#b8ac84', tail: '#d9ca8c', anal: '#e8c25a', pelvic: '#e8c25a', pec: '#e6d6a0' }, prof: { depth: 0.27 } },
    kr_gudgeon: { pat: 'pungtungia', fins: { dorsal: '#d6c69c', tail: '#d6c69c', anal: '#dccfa8', pelvic: '#dccfa8', pec: '#dccfa8' }, prof: { depth: 0.21, fore: 0.24, dorsal: 0.27, anal: 0.2, tailLen: 0.21 } },
    kr_striped_gudgeon: { pat: 'strigatus', eyeScale: 1.25, fins: { dorsal: '#dccb7c', tail: '#dccb7c', anal: '#e2cf7a', pelvic: '#e2cf7a', pec: '#e6dca8' }, prof: { depth: 0.3, fore: 0.36, dorsal: 0.36, anal: 0.28, tailLen: 0.22 } }, kr_kumgang_minnow: { pat: 'twostripe' }, kr_amur_minnow: { pat: 'amur', prof: { depth: 0.24 } },
    kr_yellowhead_catfish: { pat: 'hbands', prof: { tail: 'fork', tailLen: 0.2, adipose: true } },
    kr_longnose_barbel: { pat: 'dotrows', finDots: true }, kr_barbel_steed: { pat: 'spotrow' },
    kr_microphysogobio: { finDots: true }, kr_abbottina: { finDots: true }, kr_longfin_gudgeon: { pat: 'cobitis', finDots: true },
    kr_sarcocheilichthys: { shoulderBar: true },
    wn_jp_tanago: { dorsalEdge: '#e03a2e', analEdge: '#e03a2e', prof: { depth: 0.34 } },
    wn_jp_medaka_youkihi: { prof: { dorsalBack: true, dorsalDx: -0.3, dorsalW: 0.55, dorsal: 0.26, analLong: true, analStart: 0.04, analEnd: -0.34, anal: 0.2, tail: 'round', tailLen: 0.2 } },
    wn_eu_minnow: { pat: 'vbars:10:-0.13:0.13:0.045' },
    tr_odessa_barb: { dorsalSpot: null, finDots: true, prof: { dorsal: 0.34, anal: 0.3 }, fins: { dorsal: '#c9c94a', anal: '#c9c94a', tail: '#d98a70' } },
    tr_rosy_barb: { pat: 'onespot', prof: { dorsal: 0.32, anal: 0.28 } },
    tr_neon_rainbow: { pat: 'rainbow_belly', dorsalEdgeW: 0.45, analEdge: '#e0443a', fins: { dorsal: '#dfe8f2', anal: '#dfe8f2', tail: '#dfe8f2', pelvic: '#dfe8f2' }, prof: { twoDorsal: true, dorsal2Long: true, depth: 0.38, dorsal: 0.24, anal: 0.26, analLong: true } },
    tr_boesemani: { prof: { twoDorsal: true, dorsal: 0.3, analLong: true, anal: 0.3 } },
    tr_threadfin: { prof: { twoDorsal: true } }, tr_blueeye: { prof: { twoDorsal: true } },
    tr_sparkling_gourami: { pat: 'sparkle', finDots: true, tailEdge: '#c8402e', tailEdgeW: 0.5, prof: { tail: 'spade', tailLen: 0.3, dorsal: 0.26, dorsalDx: -0.12, dorsalW: 0.7 } },
    tr_hillstream: { pat: 'leopard' },
    tr_yoyo: { pat: 'yoyo', tailBands: 2, finBands: 2 },
    tr_dwarf_chain_loach: { pat: 'chain', lobeStreaks: 'rgba(43, 38, 34, 0.55)', fins: { tail: '#eef0ec', dorsal: '#eef0ec' } },
    tr_pygmy_cory: { pat: 'pygmy', clearFins: true, prof: { dorsal: 0.24 } },
    // gouramis (r213): Trichogaster has long-based dorsal and anal fins; Trichopodus a small dorsal set well back and a very long anal fin
    tr_dwarf_gourami: { pat: 'gourami_faint', dorsalEdge: '#e0603a', analEdge: '#e0603a', prof: { dorsalLong: true, dorsalStart: 0.12, dorsal: 0.26, anal: 0.36 } },
    tr_honey_gourami: { prof: { dorsalLong: true, dorsalStart: 0.12, dorsal: 0.26, anal: 0.36 } },
    tr_pearl_gourami: { pat: 'pearlg', tailSpots: '#f5f5f0', finPearls: true, prof: { dorsal: 0.3, dorsalDx: -0.1, dorsalW: 0.9, anal: 0.62 } },
    tr_blue_gourami: { prof: { dorsal: 0.26, dorsalDx: -0.14, dorsalW: 0.8, anal: 0.56 } },
    tr_chocolate_gourami: { pat: 'choco2', prof: { dorsalLong: true, dorsalStart: -0.02, dorsal: 0.2, anal: 0.4 } },
    // dwarf cichlids and mbuna, checked against reference photos (r211)
    tr_ramirezi: { pat: 'ram2', crestLen: 0.58, dorsalEdge: '#ef4444', fins: { pelvic: '#e2574c' } },
    tr_bolivian_ram: { pat: 'bolivian2', tailEdgeW: 0.4, dorsalEdgeW: 0.6, fins: { dorsal: '#d9c9a0', tail: '#e2d6b4', anal: '#e7a9a0', pelvic: '#e2574c' } },
    tr_apisto_cacatuoides: { pat: 'cacatu', tailSpots: '#1f2937', finBlotch: '#1f2937', fins: { dorsal: '#f0752a', tail: '#f0752a', anal: '#d9c46a', pelvic: '#d9c46a' }, prof: { tail: 'lyre', tailLen: 0.26 } },
    tr_apisto_agassizii: { pat: 'agassizii', tailEdgeW: 0.45, dorsalEdgeW: 0.6 },
    tr_kribensis: { pat: 'krib2', fins: { dorsal: '#b9a57a', tail: '#ead9a0', pelvic: '#b0306a', anal: '#c9a9b8' } },
    tr_electric_yellow: { spiny: false, dorsalEdgeW: 3.2, prof: { dorsal: 0.34, anal: 0.36 } },
    tr_demasoni: { pat: 'bands6', dorsalEdgeW: 1.4, prof: { dorsal: 0.34, anal: 0.36 } },
    tr_acei: { prof: { dorsal: 0.34, anal: 0.36 } },
    tr_red_zebra: { dorsalEdge: null, prof: { dorsal: 0.34, anal: 0.36 } },
    tr_endlers_guppy: { tailEdge: null, tailRims: '#ff7a1a', dorsalTip: '#111827', fins: { tail: '#eef2f5', dorsal: '#f97316' }, prof: { tail: 'round', tailLen: 0.22, dorsal: 0.26 } },
    tr_redeye_puffer: { fins: { tail: '#8a7a5c', dorsal: '#a39370', anal: '#cfc3a0' } },
    tr_harlequin: { prof: { dorsal: 0.3, anal: 0.3 } },
    kr_rainbow_gudgeon: { shoulderBar: true, pat: 'nigripin', dorsalSpot: null, finBands: 1, lobeStreaks: 'rgba(40, 34, 24, 0.7)', fins: { dorsal: '#8f8870', tail: '#a8a088', anal: '#b0a98e', pelvic: '#b0a98e' } }
  };
  Object.keys(FISH_TRAITS_FIX).forEach(id => { const f = FISH_TRAITS_FIX[id], t = FISH_TRAITS[id] || (FISH_TRAITS[id] = {}), pr = f.prof ? Object.assign({}, t.prof || {}, f.prof) : t.prof, fn = f.fins ? Object.assign({}, t.fins || {}, f.fins) : t.fins;
    Object.assign(t, f); if (pr) t.prof = pr; if (fn) t.fins = fn; });
  Object.assign(FISH_SNOUT, { kr_sand_loach: 0.9, kr_longnose_barbel: 0.75, kr_barbel_steed: 0.75, kr_true_shiri: 0.8, kr_sarcocheilichthys: 0.3, kr_rainbow_gudgeon: 0.3 });
  SPECIES.forEach(sp => {
    const t = FISH_TRAITS[sp.id]; if (!t) return;
    sp.tr = t;
    if (t.prof) sp.prof = Object.assign({}, sp.prof || {}, t.prof);
    if (t.pat !== undefined) FISH_PATTERN[sp.id] = t.pat;
  });

  // Body depth measured on reference photos (depth / standard length). A template has one depth, which made
  // slender species look as stout as the stoutest member of the group.
  const FISH_DEPTH = {
    kr_big_bitterling: 0.38, kr_catfish: 0.17, kr_crucian: 0.39, kr_dace: 0.2, kr_dark_chub: 0.235, kr_dark_goby: 0.225,
    kr_dark_sleeper: 0.195, kr_dwarf_minnow: 0.23, kr_eight_barbel_loach: 0.13, kr_false_dace: 0.205, kr_floating_goby: 0.21, kr_goby: 0.17,
    kr_goby_rhinogobius: 0.17, kr_jeoni_gudgeon: 0.153, kr_korean_bitterling: 0.35, kr_korean_bullhead: 0.177, kr_koreocobitis: 0.12, kr_kumgang_minnow: 0.225,
    kr_loach: 0.12, kr_longbody_loach: 0.153, kr_mandarin: 0.31, kr_medaka: 0.19, kr_microphysogobio: 0.17, kr_mud_minnow: 0.17,
    kr_nakdong_bitterling: 0.375, kr_niwaella: 0.12, kr_oil_shiner: 0.13, kr_opsariichthys: 0.235, kr_rainbow_gudgeon: 0.21, kr_rhombic_bitterling: 0.365,
    kr_rosy_bitterling: 0.45, kr_sand_loach: 0.18, kr_sarcocheilichthys: 0.233, kr_shiri: 0.16, kr_slender_gudgeon: 0.19, kr_snakehead: 0.178,
    kr_south_loach: 0.154, kr_south_torrent_catfish: 0.16, kr_spined_loach: 0.13, kr_spotline_loach: 0.13, kr_spotted_sleeper: 0.21, kr_squalidus: 0.21,
    kr_ssogari: 0.27, kr_striped_gudgeon: 0.28, kr_striped_shiner: 0.3, kr_torrent_catfish: 0.15, kr_true_shiri: 0.19, kr_true_squalidus: 0.21,
    tr_amazon_puffer: 0.32, tr_apisto_cacatuoides: 0.33, tr_betta_albimarginata: 0.19, tr_black_molly: 0.3, tr_black_neon: 0.3, tr_black_phantom: 0.4,
    tr_black_skirt: 0.54, tr_bleeding_heart: 0.47, tr_blue_gourami: 0.42, tr_boesemani: 0.37, tr_cardinal: 0.27, tr_cherry_barb: 0.28,
    tr_chili_rasbora: 0.23, tr_clown_loach: 0.35, tr_congo_tetra: 0.37, tr_cory_bronze: 0.35, tr_cory_habrosus: 0.33, tr_cory_hastatus: 0.31,
    tr_cory_julii: 0.33, tr_cory_panda: 0.34, tr_cory_peppered: 0.36, tr_cory_sterbai: 0.38, tr_demasoni: 0.33, tr_diamond_tetra: 0.41,
    tr_discus: 0.82, tr_dwarf_chain_loach: 0.2, tr_electric_yellow: 0.31, tr_ember: 0.28, tr_espei: 0.29, tr_glowlight: 0.28,
    tr_gold_barb: 0.34, tr_green_neon: 0.27, tr_guppy: 0.24, tr_honey_gourami: 0.42, tr_killi_gardneri: 0.2, tr_lemon_tetra: 0.39,
    tr_neon: 0.26, tr_odessa_barb: 0.36, tr_oscar: 0.45, tr_pea_puffer: 0.35, tr_pearl_gourami: 0.4, tr_pencilfish: 0.2,
    tr_penguin: 0.3, tr_pygmy_cory: 0.26, tr_ramirezi: 0.42, tr_red_zebra: 0.34, tr_redeye_puffer: 0.4, tr_redtail_shark: 0.27,
    tr_rosy_barb: 0.4, tr_rummynose: 0.26, tr_sae: 0.19, tr_serpae: 0.42, tr_silver_arowana: 0.18, tr_sparkling_gourami: 0.3,
    tr_swordtail: 0.28, tr_white_cloud: 0.22, tr_zebra_danio: 0.22, tr_zebra_loach: 0.22, wn_eu_minnow: 0.2, wn_mm_cpd: 0.29,
    wn_us_rainbow_shiner: 0.21, kr_amur_minnow: 0.21, tr_leopard_danio: 0.22, wn_jp_medaka_youkihi: 0.21, tr_endlers_guppy: 0.25, tr_ram_electric_blue: 0.42,
    tr_acei: 0.29, tr_dalmatian_molly: 0.32, tr_cory_albino: 0.35, tr_discus_blue: 0.82, tr_guppy_fancy: 0.24, tr_guppy_full_black: 0.24,
    tr_guppy_albino_red: 0.24, tr_guppy_blue_grass: 0.24, tr_guppy_red_grass: 0.24, tr_guppy_yellow_grass: 0.24, tr_guppy_blue_mosaic: 0.24, tr_guppy_red_mosaic: 0.24,
    tr_guppy_tuxedo: 0.24, tr_guppy_tuxedo_blue: 0.24, tr_guppy_cobra: 0.24, tr_guppy_koi: 0.24, tr_guppy_japan_blue: 0.24, tr_guppy_moscow: 0.24,
    tr_guppy_platinum: 0.24, tr_guppy_dumbo_red: 0.24, tr_guppy_leopard: 0.24, tr_guppy_pairi: 0.24
  };
  SPECIES.forEach(sp => {
    const d = FISH_DEPTH[sp.id]; if (!d) return;
    const base = Object.assign({}, FISH_PROFILES[sp.shape] || FISH_PROFILES.tetra, sp.prof || {});
    const k = Math.max(0.8, Math.min(1.3, Math.sqrt(base.depth / d)));   // fins are sized from the depth: keep them from shrinking or growing with it
    sp.prof = Object.assign({}, sp.prof || {}, { depth: d, dorsal: +((base.dorsal || 0) * k).toFixed(3), anal: +((base.anal || 0) * k).toFixed(3) });
  });


  // ---- Turtles drawing ----
  function drawTurtleHardscape(ctx, id, w, h, rnd) {
    const lw = Math.max(0.6, w * 0.012);
    const speckle = (n, x0, y0, ww, hh, col, r0 = 0.006, r1 = 0.016) => {
      ctx.fillStyle = col;
      for (let i = 0; i < n; i++) { ctx.beginPath(); ctx.arc(x0 + rnd() * ww, y0 + rnd() * hh, w * (r0 + rnd() * (r1 - r0)), 0, Math.PI * 2); ctx.fill(); }
    };
    const grad = (y0, y1, a, b) => { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
    if (id === 'tt_float_dock') {
      // commercial floating dock: textured platform at the waterline with a ribbed ramp sloping into the water
      const topY = -h * 0.42, slabB = -h * 0.1;
      ctx.save(); ctx.beginPath(); ctx.rect(-w, -h, w * 2, h * 2); ctx.clip();
      // ramp (behind the slab edge)
      ctx.fillStyle = grad(-h * 0.3, h * 0.5, '#b8a37a', '#6f6046');
      ctx.beginPath();
      ctx.moveTo(w * 0.08, topY + h * 0.06); ctx.lineTo(w * 0.22, topY + h * 0.02);
      ctx.lineTo(w * 0.5, h * 0.46); ctx.lineTo(w * 0.34, h * 0.5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(50, 40, 25, 0.6)'; ctx.lineWidth = lw; ctx.stroke();
      ctx.save(); ctx.clip();   // the ribs stay inside the ramp
      ctx.strokeStyle = 'rgba(60, 48, 30, 0.55)';
      for (let k = 1; k < 7; k++) { const t = k / 7; ctx.beginPath(); ctx.moveTo(w * (0.08 + t * 0.26), topY + h * 0.06 + t * (h * 0.94 - topY - h * 0.5 + h * 0.5)); ctx.lineTo(w * (0.22 + t * 0.28), topY + h * 0.02 + t * (h * 0.44 - topY)); ctx.stroke(); }
      ctx.restore();
      // pontoon under the platform (darker, below the waterline)
      ctx.fillStyle = 'rgba(70, 60, 42, 0.95)';
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-w * 0.46, slabB - h * 0.04, w * 0.56, h * 0.22, h * 0.08); else ctx.rect(-w * 0.46, slabB - h * 0.04, w * 0.56, h * 0.22); ctx.fill();
      // platform slab
      ctx.fillStyle = grad(topY, slabB, '#e3d5b0', '#9c8a62');
      ctx.beginPath();
      ctx.moveTo(-w * 0.5, topY + h * 0.08);
      ctx.quadraticCurveTo(-w * 0.5, topY, -w * 0.42, topY);
      ctx.lineTo(w * 0.18, topY);
      ctx.quadraticCurveTo(w * 0.24, topY, w * 0.22, topY + h * 0.08);
      ctx.lineTo(w * 0.16, slabB); ctx.lineTo(-w * 0.48, slabB); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(60, 48, 30, 0.7)'; ctx.lineWidth = lw; ctx.stroke();
      ctx.fillStyle = 'rgba(255, 250, 235, 0.35)'; ctx.fillRect(-w * 0.44, topY + h * 0.02, w * 0.6, h * 0.04);
      speckle(26, -w * 0.46, topY + h * 0.06, w * 0.62, slabB - topY - h * 0.08, 'rgba(90, 74, 48, 0.55)');
      // suction cups on the back glass
      ctx.fillStyle = 'rgba(226, 232, 240, 0.6)';
      [-w * 0.38, -w * 0.1].forEach(x => { ctx.beginPath(); ctx.ellipse(x, slabB + h * 0.12, w * 0.03, h * 0.07, 0, 0, Math.PI * 2); ctx.fill(); });
      ctx.restore();
    } else if (id === 'tt_cork') {
      // curved cork-bark slab floating at the surface
      const t = -h * 0.44, th = h * 0.3;
      ctx.fillStyle = grad(t, t + h * 0.7, '#9a6a3c', '#4a2c14');
      ctx.beginPath();
      ctx.moveTo(-w * 0.5, t + h * 0.5);
      for (let i = 0; i <= 12; i++) { const x = -w * 0.5 + (i / 12) * w; const y = t + h * 0.5 - Math.sin((i / 12) * Math.PI) * h * 0.5 + (rnd() - 0.5) * h * 0.06; ctx.lineTo(x, y); }
      ctx.lineTo(w * 0.42, t + h * 0.62);
      for (let i = 12; i >= 0; i--) { const x = -w * 0.42 + (i / 12) * w * 0.84; const y = t + h * 0.62 - Math.sin((i / 12) * Math.PI) * (h * 0.5 - th); ctx.lineTo(x, y); }
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(30, 16, 6, 0.75)'; ctx.lineWidth = lw; ctx.stroke();
      // deep bark furrows + light ridges
      ctx.save(); ctx.clip();
      for (let i = 0; i < 16; i++) {
        const x = -w * 0.48 + rnd() * w * 0.96, len = h * (0.18 + rnd() * 0.3);
        ctx.strokeStyle = 'rgba(28, 14, 4, 0.8)'; ctx.lineWidth = Math.max(0.6, w * (0.008 + rnd() * 0.01));
        ctx.beginPath(); ctx.moveTo(x, t + h * 0.02); ctx.bezierCurveTo(x + (rnd() - 0.5) * w * 0.05, t + len * 0.4, x + (rnd() - 0.5) * w * 0.05, t + len * 0.7, x + (rnd() - 0.5) * w * 0.04, t + len); ctx.stroke();
      }
      speckle(30, -w * 0.48, t, w * 0.96, h * 0.4, 'rgba(214, 170, 120, 0.4)', 0.004, 0.012);
      ctx.restore();
    } else if (id === 'tt_topper') {
      // clear acrylic basking box hung on the rim, filled with sand, ramp down into the water
      const bx0 = -w * 0.5, bx1 = w * 0.22, top = -h * 0.5, floorB = -h * 0.12;
      // box body (frosted acrylic back panel: a rim light behind it reads as behind the box)
      ctx.fillStyle = 'rgba(30, 41, 59, 0.55)';
      ctx.fillRect(bx0, top, bx1 - bx0, floorB - top);
      ctx.fillStyle = 'rgba(226, 232, 240, 0.14)';
      ctx.fillRect(bx0, top, bx1 - bx0, floorB - top);
      // sand inside
      ctx.fillStyle = grad(floorB - h * 0.1, floorB, '#e7d7a8', '#b89e62');
      ctx.fillRect(bx0 + w * 0.01, floorB - h * 0.1, bx1 - bx0 - w * 0.02, h * 0.1);
      speckle(30, bx0, floorB - h * 0.1, bx1 - bx0, h * 0.1, 'rgba(120, 100, 60, 0.5)', 0.004, 0.009);
      // acrylic edges + rim hooks
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.85)'; ctx.lineWidth = Math.max(0.8, w * 0.01);
      ctx.strokeRect(bx0, top, bx1 - bx0, floorB - top);
      ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
      ctx.fillRect(bx0 - w * 0.02, top, w * 0.04, h * 0.05); ctx.fillRect(bx1 - w * 0.02, top, w * 0.04, h * 0.05);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)'; ctx.fillRect(bx0 + w * 0.03, top + h * 0.03, w * 0.04, floorB - top - h * 0.16);
    } else if (id === 'tt_hide') {
      ctx.fillStyle = '#6f4220';
      ctx.beginPath(); ctx.ellipse(0, h * 0.42, w * 0.48, h * 0.85, 0, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#0b0f16';
      ctx.beginPath(); ctx.ellipse(0, h * 0.44, w * 0.3, h * 0.55, 0, Math.PI, 0); ctx.fill();
      ctx.strokeStyle = 'rgba(196, 140, 84, 0.5)'; ctx.lineWidth = lw;
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(0, h * 0.42, w * (0.36 + i * 0.025), h * (0.62 + i * 0.05), 0, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); }
    }
  }

  // side-view turtle facing right; sp.dome = shell height ratio
  function drawTurtle(ctx, sp, w, h, phase) {
    const vt = sp.dome || 0.26, L = Math.max(6, Math.min(w / (sp.longNeck ? 1.28 : 1.02), h / Math.max(0.55, vt * 1.05 + 0.26)));
    ctx.translate(0, Math.max(0, vt * 1.05 - 0.26) / 2 * L);   // a tall shell (razorback) keeps its ridge inside the frame
    const S = L * 0.64;              // shell length
    const dome = (sp.dome || 0.26) * L;
    const cx = -L * (sp.longNeck ? 0.18 : 0.06);
    const skin = sp.finColor || '#6b7280';
    const shell = sp.color || '#4b5563';
    const stripe = sp.stripe || '#fde047';
    const lw = Math.max(0.5, L * 0.012);
    const paddle = Math.sin(phase) * 0.45;
    const limb = (x, y, len, ang, wide) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
      ctx.fillStyle = skin;
      ctx.beginPath();
      if (wide) { ctx.ellipse(len * 0.5, 0, len * 0.6, L * 0.05, 0, 0, Math.PI * 2); }
      else { ctx.ellipse(len * 0.45, 0, len * 0.5, L * 0.04, 0, 0, Math.PI * 2); }
      ctx.fill();
      if (sp.skinDots || sp.lines || sp.jaw) { ctx.save(); ctx.clip();   // spotted or yellow-lined skin
        if (sp.skinDots) { ctx.fillStyle = 'rgba(24, 22, 20, 0.7)'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(len * (0.05 + i * 0.11), (i % 3 - 1) * L * 0.018, Math.max(0.4, L * 0.007), 0, Math.PI * 2); ctx.fill(); } }
        if (sp.lines) { ctx.strokeStyle = sp.lines; ctx.lineWidth = Math.max(0.4, L * 0.006); [-0.02, 0, 0.02].forEach(y => { ctx.beginPath(); ctx.moveTo(0, y * L); ctx.lineTo(len, y * L); ctx.stroke(); }); }
        if (sp.jaw) { ctx.fillStyle = sp.jaw; ctx.globalAlpha = 0.55; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(len * (0.2 + i * 0.16), L * 0.01, Math.max(0.5, L * 0.012), 0, Math.PI * 2); ctx.fill(); } }
        ctx.restore(); }
      ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = lw; ctx.stroke();
      ctx.restore();
    };
    // back legs + tail
    limb(cx - S * 0.34, dome * 0.1, L * 0.16, 2.3 + paddle, sp.flippers);
    ctx.fillStyle = skin;
    if (sp._marks?.longTail) { ctx.beginPath(); ctx.moveTo(cx - S * 0.47, dome * 0.0); ctx.quadraticCurveTo(cx - S * 0.66, dome * 0.08, cx - S * 0.8, dome * 0.24); ctx.lineTo(cx - S * 0.45, dome * 0.2); ctx.closePath(); ctx.fill(); }   // males: long, thick tail
    else { ctx.beginPath(); ctx.moveTo(cx - S * 0.48, dome * 0.05); ctx.lineTo(cx - S * 0.62, dome * 0.18); ctx.lineTo(cx - S * 0.46, dome * 0.16); ctx.closePath(); ctx.fill(); }
    // neck + head
    const neckLen = sp.longNeck ? L * 0.34 : L * 0.12;
    const hx = cx + S * 0.5 + neckLen, hy = -dome * 0.05 + Math.sin(phase * 0.5) * L * 0.01;
    ctx.strokeStyle = skin; ctx.lineWidth = L * (sp.longNeck ? 0.07 : 0.1); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + S * 0.38, dome * 0.02); ctx.quadraticCurveTo(cx + S * 0.5 + neckLen * 0.5, -dome * 0.18, hx - L * 0.04, hy); ctx.stroke();
    ctx.fillStyle = skin;
    ctx.beginPath();
    if (sp.flatHead) { ctx.moveTo(hx - L * 0.06, hy - L * 0.04); ctx.lineTo(hx + L * 0.14, hy - L * 0.01); ctx.lineTo(hx + L * 0.14, hy + L * 0.02); ctx.lineTo(hx - L * 0.06, hy + L * 0.05); ctx.closePath(); }
    else if (sp.snorkel) { ctx.ellipse(hx, hy, L * 0.08, L * 0.045, 0, 0, Math.PI * 2); ctx.moveTo(hx + L * 0.06, hy - L * 0.012); ctx.lineTo(hx + L * 0.15, hy - L * 0.008); ctx.lineTo(hx + L * 0.15, hy + L * 0.008); ctx.lineTo(hx + L * 0.06, hy + L * 0.016); }   // softshell: long tube-like snout
    else if (sp.snout) { ctx.ellipse(hx, hy, L * 0.085, L * 0.06, 0, 0, Math.PI * 2); ctx.moveTo(hx + L * 0.06, hy - L * 0.035); ctx.lineTo(hx + L * 0.115, hy + L * 0.005); ctx.lineTo(hx + L * 0.06, hy + L * 0.04); }
    else ctx.ellipse(hx, hy, L * 0.085, L * 0.06, 0, 0, Math.PI * 2);
    ctx.fill();
    { ctx.save(); ctx.beginPath(); ctx.ellipse(hx, hy, L * 0.085, L * 0.06, 0, 0, Math.PI * 2); ctx.clip();
      if (sp.skinDots) { ctx.fillStyle = 'rgba(24, 22, 20, 0.72)'; for (let i = 0; i < 14; i++) { ctx.beginPath(); ctx.arc(hx + L * (-0.07 + (i * 37 % 13) / 13 * 0.13), hy + L * (-0.05 + (i * 23 % 11) / 11 * 0.09), Math.max(0.4, L * 0.006), 0, Math.PI * 2); ctx.fill(); } }
      if (sp.lines) { ctx.strokeStyle = sp.lines; ctx.lineWidth = Math.max(0.4, L * 0.006); for (let i = -2; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(hx - L * 0.09, hy + i * L * 0.016); ctx.lineTo(hx + L * 0.07, hy + i * L * 0.016 - L * 0.005); ctx.stroke(); } }
      if (sp.lip) { ctx.strokeStyle = 'rgba(24, 22, 20, 0.85)'; ctx.lineWidth = Math.max(0.6, L * 0.01); ctx.beginPath(); ctx.moveTo(hx + L * 0.01, hy + L * 0.018); ctx.lineTo(hx + L * 0.08, hy + L * 0.012); ctx.stroke(); }
      if (sp.oneStripe) { ctx.strokeStyle = sp.oneStripe; ctx.lineWidth = Math.max(0.7, L * 0.014); ctx.beginPath(); ctx.moveTo(hx + L * 0.085, hy - L * 0.008); ctx.lineTo(hx - L * 0.09, hy - L * 0.02); ctx.stroke(); }
      if (sp.jaw) { ctx.strokeStyle = sp.jaw; ctx.lineWidth = Math.max(0.7, L * 0.014); ctx.beginPath(); ctx.moveTo(hx + L * 0.07, hy + L * 0.03); ctx.lineTo(hx - L * 0.09, hy + L * 0.035); ctx.stroke(); }
      if (sp.eyeLines) { ctx.strokeStyle = 'rgba(30, 30, 20, 0.6)'; ctx.lineWidth = Math.max(0.4, L * 0.005); [-0.01, 0.006, 0.02].forEach(d => { ctx.beginPath(); ctx.moveTo(hx + L * 0.02, hy - L * 0.012 + d * L * 0.5); ctx.lineTo(hx - L * 0.09, hy + d * L * 1.6); ctx.stroke(); }); }
      if (sp.crescent) { ctx.strokeStyle = '#f2d64a'; ctx.lineWidth = Math.max(0.7, L * 0.013); ctx.beginPath(); ctx.arc(hx + L * 0.025, hy - L * 0.012, L * 0.032, Math.PI * 0.55, Math.PI * 1.25); ctx.stroke(); }
      ctx.restore(); }
    if (sp.pigNose) { ctx.beginPath(); ctx.ellipse(hx + L * 0.085, hy + L * 0.005, L * 0.03, L * 0.028, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.arc(hx + L * 0.105, hy, L * 0.007, 0, Math.PI * 2); ctx.fill(); }
    // head stripes / ear spot
    ctx.strokeStyle = stripe; ctx.lineWidth = Math.max(0.6, L * 0.012);
    if (!sp.flatHead && !sp.noStripes && !sp.lines) {
      ctx.beginPath(); ctx.moveTo(hx - L * 0.09, hy + L * 0.01); ctx.lineTo(hx + L * 0.03, hy + L * 0.02); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx - L * 0.1, hy - L * 0.025); ctx.lineTo(hx + L * 0.01, hy - L * 0.03); ctx.stroke();
    }
    if (sp.earSpot) { ctx.fillStyle = sp.earSpot; ctx.beginPath(); ctx.ellipse(hx - L * 0.035, hy - L * 0.005, L * 0.03, L * 0.014, 0, 0, Math.PI * 2); ctx.fill(); }
    drawFishEye(ctx, hx + L * 0.035, hy - L * 0.015, Math.max(0.8, L * 0.016), '#facc15');
    // front legs (behind shell edge)
    limb(cx + S * 0.3, dome * 0.12, L * (sp.flippers ? 0.24 : 0.17), 0.9 - paddle, sp.flippers);
    if (sp._marks?.claws) {   // males of some species: long front claws for courtship
      const a = 0.9 - paddle, len = L * 0.17, ex = cx + S * 0.3 + Math.cos(a) * len * 0.95, ey = dome * 0.12 + Math.sin(a) * len * 0.95;
      ctx.strokeStyle = '#f5f5f4'; ctx.lineWidth = Math.max(0.5, L * 0.008); ctx.lineCap = 'round';
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + Math.cos(a + i * 0.25) * L * 0.07, ey + Math.sin(a + i * 0.25) * L * 0.07); ctx.stroke(); }
    }
    // plastron
    ctx.fillStyle = sp.belly || '#d6c48a';
    ctx.beginPath(); ctx.ellipse(cx, dome * 0.08, S * 0.46, dome * 0.16, 0, 0, Math.PI * 2); ctx.fill();
    // carapace
    const g = ctx.createLinearGradient(0, -dome, 0, dome * 0.1);
    g.addColorStop(0, shade(shell, 0.18)); g.addColorStop(1, shade(shell, -0.25));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(cx - S * 0.5, dome * 0.06);
    if (sp.tent) { ctx.lineTo(cx - S * 0.36, -dome * 0.55); ctx.lineTo(cx - S * 0.02, -dome * 1.02); ctx.lineTo(cx + S * 0.34, -dome * 0.55); ctx.lineTo(cx + S * 0.5, dome * 0.06); }   // razorback: straight sloping sides to a sharp ridge
    else if (sp.keel) { ctx.quadraticCurveTo(cx - S * 0.4, -dome * 0.9, cx, -dome); ctx.quadraticCurveTo(cx + S * 0.4, -dome * 0.9, cx + S * 0.5, dome * 0.06); }
    else if (sp.soft) { ctx.bezierCurveTo(cx - S * 0.56, -dome * 1.1, cx + S * 0.5, -dome * 1.3, cx + S * 0.52, dome * 0.06); }
    else ctx.bezierCurveTo(cx - S * 0.46, -dome * 1.25, cx + S * 0.46, -dome * 1.25, cx + S * 0.5, dome * 0.06);
    if (sp.serrated) { ctx.lineTo(cx - S * 0.5, dome * 0.06); for (let k = 0; k < 4; k++) ctx.lineTo(cx - S * (0.5 + (k % 2 ? 0 : 0.035)), dome * (0.06 - k * 0.12)); }   // saw-edged rear rim
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = lw; ctx.stroke();
    // scutes
    ctx.save(); ctx.clip();
    ctx.strokeStyle = sp.streaks ? 'rgba(59, 42, 28, 0.85)' : shade(shell, -0.45, 0.8); ctx.lineWidth = Math.max(0.5, L * 0.01);
    if (sp.soft) {   // no scutes: a smooth leathery disc, a soft rim and a few dark freckles
      ctx.fillStyle = shade(shell, 0.12, 0.6); ctx.fillRect(cx - S, dome * -0.05, S * 2, dome * 0.2);
      ctx.fillStyle = 'rgba(40, 40, 28, 0.45)'; for (let i = 0; i < 10; i++) { ctx.beginPath(); ctx.arc(cx + S * (-0.38 + (i * 37 % 19) / 19 * 0.76), -dome * (0.2 + (i * 13 % 7) / 7 * 0.6), Math.max(0.5, L * 0.008), 0, Math.PI * 2); ctx.fill(); }
    } else {
    ctx.beginPath(); ctx.ellipse(cx, dome * 0.06, S * 0.42, dome * 0.85, 0, Math.PI, 0); ctx.stroke();
    [-0.18, 0.02, 0.22].forEach(k => { ctx.beginPath(); ctx.moveTo(cx + S * k, -dome * 1.1); ctx.lineTo(cx + S * (k - 0.04), dome * 0.05); ctx.stroke(); });
    }
    if (sp.streaks) { ctx.strokeStyle = 'rgba(59, 42, 28, 0.5)'; ctx.lineWidth = Math.max(0.4, L * 0.006); for (let i = 0; i < 14; i++) { const x = cx + S * (-0.4 + i * 0.06); ctx.beginPath(); ctx.moveTo(x, -dome * 0.95); ctx.lineTo(x + S * 0.03 * Math.sin(i), dome * 0.02); ctx.stroke(); } }   // dark radiating streaks on the scutes
    if (sp.map) { ctx.strokeStyle = 'rgba(217, 169, 74, 0.7)'; ctx.lineWidth = Math.max(0.4, L * 0.006); for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) { ctx.beginPath(); ctx.arc(cx + S * (-0.38 + i * 0.125 + j * 0.06), -dome * (0.3 + j * 0.35), L * (0.03 + j * 0.008), j * 1.3, Math.PI * (1.2 + j * 0.5) + j * 1.3); ctx.stroke(); } }   // fine yellow map lines
    if (sp.rings) { ctx.strokeStyle = 'rgba(17, 24, 39, 0.55)'; for (let i = 0; i < 4; i++) { const x = cx + S * (-0.3 + i * 0.2); for (let r = 1; r <= 3; r++) { ctx.beginPath(); ctx.ellipse(x, -dome * 0.55, L * 0.018 * r, dome * 0.07 * r, 0, 0, Math.PI * 2); ctx.stroke(); } } }
    if (sp.spots) { ctx.fillStyle = 'rgba(30, 22, 14, 0.6)'; for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(cx + S * (-0.42 + Math.abs(Math.sin(i * 7.1)) * 0.84), -dome * (0.15 + Math.abs(Math.sin(i * 3.3)) * 0.7), L * 0.012, 0, Math.PI * 2); ctx.fill(); } }
    if (sp.rough) { ctx.fillStyle = shade(shell, -0.4, 0.6); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx + S * (-0.25 + i * 0.25), -dome * 0.8, L * 0.035, 0, Math.PI * 2); ctx.fill(); } }
    ctx.restore();
    if (sp.knobs) {   // dark knobs along the keel: tall points on the map turtle, low bumps on the terrapin
      const hi = sp.knobs === 'high'; ctx.fillStyle = hi ? '#1f1d16' : shade(shell, -0.35);
      [-0.24, -0.08, 0.08, 0.24].forEach(k => { const x = cx + S * k, y = -dome * (1 - Math.pow(k / 0.52, 2)) * 0.98 - (hi ? 0 : dome * 0.02);
        ctx.beginPath(); if (hi) { ctx.moveTo(x - S * 0.032, y + dome * 0.06); ctx.lineTo(x + S * 0.008, y - dome * 0.15); ctx.lineTo(x + S * 0.032, y + dome * 0.06); } else ctx.ellipse(x, y + dome * 0.02, S * 0.04, dome * 0.07, 0, Math.PI, 0); ctx.closePath(); ctx.fill(); });
    }
    if (sp.pinkRim) { ctx.strokeStyle = 'rgba(232, 104, 106, 0.95)'; ctx.lineWidth = Math.max(0.9, L * 0.02); ctx.beginPath(); ctx.moveTo(cx - S * 0.48, dome * 0.07); ctx.lineTo(cx + S * 0.48, dome * 0.07); ctx.stroke(); }   // the pink underside shows along the shell edge
    if (sp.redRim) { ctx.strokeStyle = 'rgba(220, 38, 38, 0.85)'; ctx.lineWidth = Math.max(0.8, L * 0.016); ctx.beginPath(); ctx.moveTo(cx - S * 0.5, dome * 0.04); ctx.lineTo(cx + S * 0.5, dome * 0.04); ctx.stroke(); }
    // shine
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.ellipse(cx - S * 0.08, -dome * 0.7, S * 0.22, dome * 0.12, -0.1, 0, Math.PI * 2); ctx.fill();
  }

  // ---- swimming: a fish is drawn once per fin-beat frame into a small cached sprite, then laid down in thin
  // vertical strips that follow a travelling body wave (head steady, tail swinging), so the whole body bends
  // like a real fish instead of a stiff cut-out. The wave's size and speed follow how fast the fish is going.
  const SWIM = { warp: false, idle: 0 };
  SJ.SWIM_ON = true;   // body-wave swimming (can be switched off for comparison)
  const SWIM_FRAMES = 12;
  const _swimCache = new Map();
  // how a species wanders: how sharply it turns, how often it hangs about, how often it darts
  function swimGait(sp) {
    const sh = sp.shape;
    if (sp.id === 'tr_betta') return { turn: 0.62, idle: 0.52, dart: 0.01, slow: true };
    if (sp.id === 'tr_glass_catfish') return { turn: 0.74, idle: 0.44, dart: 0.03, slow: true };
    if (sp.id === 'tr_threadfin' || sp.id === 'wn_au_blue_eye') return { turn: 0.88, idle: 0.22, dart: 0.08 };
    if (sh === 'betta' || sh === 'gourami' || sh === 'angel' || sh === 'discus' || sh === 'goldfish' || sh === 'puffer' || sh === 'axolotl') return { turn: 0.72, idle: 0.44, dart: 0.02, slow: true };
    if (sp.flowPref === 'high') return { turn: 1.15, idle: 0.08, dart: 0.24 };
    if (sp.schooling) return { turn: 1.0, idle: 0.12, dart: 0.14 };
    return { turn: 0.95, idle: 0.24, dart: 0.1 };
  }
  function swimStyle(sp) {
    const sh = sp.shape;
    if (['turtle', 'shrimp', 'crayfish', 'snail', 'stingray', 'eel'].includes(sh)) return null;   // these move by their own drawing
    if (sh === 'weatherloach' || sh === 'loach') return { amp: 0.075, k: 1.25, pow: 1.0, start: 0.12, beat: 1.1, vert: 0.7 };   // snake-like loaches
    if (sh === 'axolotl') return { amp: 0.05, k: 0.7, pow: 1.2, start: 0.35, beat: 0.6 };
    if (sh === 'angel' || sh === 'discus') return { amp: 0.018, k: 0.6, pow: 2.2, start: 0.35, beat: 0.6 };      // tall bodies glide on their fins
    if (sh === 'pleco' || sh === 'cory' || sh === 'puffer') return { amp: 0.035, k: 0.8, pow: 2.0, start: 0.3, beat: 0.9 };
    if (sh === 'goldfish' || sh === 'betta' || sh === 'gourami') return { amp: 0.045, k: 0.65, pow: 1.7, start: 0.3, beat: 0.65 };   // slow, flowing
    if (sh === 'catfish' || sh === 'snakehead' || sh === 'arowana' || sh === 'goby' || sh === 'sleeper' || sh === 'gudgeon') return { amp: 0.05, k: 0.95, pow: 1.4, start: 0.2, beat: 0.8 };
    return { amp: 0.055, k: 0.85, pow: 2.2, start: 0.28, beat: 1.0 };   // ordinary fish: the back third does most of the work
  }
  // ---- photo-real look: what every visitor sees. Until a photo has arrived, or if it cannot load, the drawn piece stands in for it,
  // painted once and reused as a picture (see plantStandIn / fishStandIn): drawing it afresh every frame is far too heavy for a phone.
  // (?real=0 on the address draws everything, for comparing while developing; it is not remembered)
  const REAL_FX = (() => {
    let p = null; try { p = new URLSearchParams(location.search).get('real'); } catch (_) {}
    try { localStorage.removeItem('aq_real_dev'); } catch (_) {}   // the choice of the drawn look, up to r408
    return p !== '0';
  })();
  // each photo is cut into 5 stacked layers (body, tail, dorsal, ventral, pectoral) so the fins can move on their own;
  // u/v are 0..1 across the photo, the fin lines are where each fin joins the body
  const REAL_GUPPY = {
    m: { url: 'img/sprite/tr_guppy_m_fins.webp', thumbUrl: 'img/sprite/fish/tr_guppy_real.webp', tail: 0.29, mid: 0.47, dorsal: [[0.31, 0.35], [0.57, 0.245]], ventral: [[0.44, 0.615], [0.72, 0.69]], pect: [0.77, 0.5] },
    f: { url: 'img/sprite/tr_guppy_f_fins.webp', tail: 0.255, mid: 0.5, dorsal: [[0.33, 0.345], [0.57, 0.245]], ventral: [[0.42, 0.695], [0.685, 0.795]], pect: [0.775, 0.56] }
  };
  // experiment: the red guppies (and the mixed fancy guppies of the starter set-ups) share the Full Red photos for now
  // otocinclus: one photo for both sexes; a calm fish, so its fins move less (amp)
  const REAL_OTO_CFG = { url: 'img/sprite/tr_otocinclus_fins.webp', thumbUrl: 'img/sprite/fish/tr_otocinclus_real.webp', scale: 0.96, tail: 0.19, mid: 0.6, dorsal: [[0.45, 0.37], [0.6, 0.29]], ventral: [[0.33, 0.8], [0.62, 0.86]], pect: [0.8, 0.75], dU: [0.42, 0.64], vU: [0.32, 0.64], amp: 0.7, pAmp: 0.35 };   // its pectoral lies along the belly: small beats only
  // single-frame right-facing side-profile photoreal animal sprite helper (strictly dev-only ?real=1)
  const rf = (file, opts = {}) => { const cfg = { url: `img/sprite/fish/${file}`, single: true, ...opts }; return { m: cfg, f: cfg }; };
  const REAL_FISH_SCALE = {
    tr_angelfish: { scale: 1.0 }, tr_altum_angel: { scale: 0.96 },
    tr_discus: { scale: 1.02 }, tr_discus_blue: { scale: 1.02 },
    tr_kuhli: { scale: 1.15 }, sh_kr_mussel: { scale: 0.92 }
  };
  const REAL_TAIL_BY_SHAPE = {
    cichlid: 0.20, perch: 0.20, catfish: 0.20, weatherloach: 0.20, arowana: 0.19, snakehead: 0.19, discus: 0.22,
    gourami: 0.22, swordtail: 0.32, platy: 0.26, angel: 0.29,
    tetra: 0.24, barb: 0.24, danio: 0.24, bitterling: 0.24, crucian: 0.24, cory: 0.24, pleco: 0.24, loach: 0.24,
    gudgeon: 0.24, goby: 0.24, sleeper: 0.24, puffer: 0.24, guppy: 0.24
  };
  const REAL_SAIL_TETRA_IDS = new Set([
    'tr_black_phantom', 'tr_black_skirt', 'tr_bleeding_heart', 'tr_diamond_tetra', 'tr_serpae', 'wn_us_bluenose_shiner'
  ]);
  const REAL_DWARF_CICHLID_LONGFIN_IDS = new Set([
    'tr_apisto_cacatuoides', 'tr_apisto_agassizii', 'tr_ramirezi', 'tr_ram_electric_blue', 'tr_bolivian_ram'
  ]);
  const realFishOpts = (sp) => {
    const base = REAL_FISH_SCALE[sp.id] ? { ...REAL_FISH_SCALE[sp.id] } : {};
    base.uTail = REAL_TAIL_BY_SHAPE[sp.shape] ?? 0.24;
    if (sp.id === 'tr_betta') base.longFin = { uTail: 0.35, vTop: 0.34, vBot: 0.60, amp: 1.22, pelvicU: 0.58 };
    else if (sp.id === 'tr_betta_plakat') base.longFin = { uTail: 0.27, vTop: 0.28, vBot: 0.64, amp: 0.92, pelvicU: 0.56 };
    else if (sp.id === 'tr_betta_albimarginata') base.longFin = { uTail: 0.25, vTop: 0.23, vBot: 0.64, amp: 0.78, pelvicU: 0.58 };
    else if (sp.shape === 'betta') base.longFin = { uTail: 0.28, vTop: 0.28, vBot: 0.64, amp: 0.92, pelvicU: 0.56 };
    else if (sp.shape === 'angel') base.longFin = { uTail: 0.29, vTop: 0.34, vBot: 0.67, amp: 1.05, pelvicU: 0.50 };
    else if (sp.shape === 'discus') base.longFin = { uTail: 0.22, vTop: 0.14, vBot: 0.80, amp: 0.88, pelvicU: 0.55 };
    else if (sp.shape === 'gourami') base.longFin = { uTail: 0.22, vTop: 0.16, vBot: 0.70, amp: 1.02, pelvicU: 0.44 };
    else if (sp.id === 'tr_ranchu') base.longFin = { uTail: 0.22, vTop: 0, vBot: 0.72, amp: 0.85, pelvicU: 0.45 };
    else if (sp.shape === 'goldfish') base.longFin = { uTail: 0.35, vTop: 0.26, vBot: 0.70, amp: 0.94, pelvicU: 0.50 };
    else if (sp.id === 'tr_glass_catfish') base.longFin = { uTail: 0.18, vTop: 0, vBot: 0.62, amp: 1.05, pelvicU: 0.56 };
    else if (sp.id.startsWith('tr_guppy_')) base.longFin = { uTail: 0.40, vTop: 0.33, vBot: 0.63, amp: 0.94, pelvicU: 0.54 };
    else if (REAL_SAIL_TETRA_IDS.has(sp.id)) base.longFin = { uTail: 0.22, vTop: 0.32, vBot: 0.68, amp: 0.88, pelvicU: 0.52 };
    else if (sp.id === 'tr_threadfin' || sp.id === 'wn_au_blue_eye') base.longFin = { uTail: 0.28, vTop: 0.28, vBot: 0.68, amp: 0.96, pelvicU: 0.52 };
    else if (sp.id === 'tr_blueeye' || sp.id === 'kr_longfin_gudgeon') base.longFin = { uTail: 0.24, vTop: 0.24, vBot: 0.70, amp: 0.85, pelvicU: 0.54 };
    else if (REAL_DWARF_CICHLID_LONGFIN_IDS.has(sp.id)) base.longFin = { uTail: 0.22, vTop: 0.22, vBot: 0.72, amp: 0.84, pelvicU: 0.52 };
    else if (sp.id === 'tr_ancistrus') base.longFin = { uTail: 0.28, vTop: 0.24, vBot: 0.74, amp: 0.88, pelvicU: 0.54 };
    return base;
  };
  const REAL_SPRITES = {
    tr_guppy: REAL_GUPPY,
    tr_otocinclus: { m: REAL_OTO_CFG, f: REAL_OTO_CFG }
  };
  // register all 221 remaining catalog species with single-frame photoreal WebP cutouts (strictly dev-only ?real=1)
  SPECIES.forEach(sp => {
    if (!REAL_SPRITES[sp.id]) REAL_SPRITES[sp.id] = rf(`${sp.id}_real.webp`, realFishOpts(sp));
  });
  // developer-only photo-real plants & substrates (loaded strictly when REAL_FX === true)
  const REAL_MOSS = { kind: 'mound', urls: ['img/sprite/pl_moss_real.webp'], tied: 'img/sprite/pl_moss_real_tied.webp' };   // tied: ragged lower edge, for moss on wood
  const REAL_JAVAFERN = { kind: 'rosette', count: 1, urls: ['img/sprite/pl_javafern_real.webp'], hScale: 0.94, sway: 0.028, sink: 0.06, upright: 0.78, rootTrim: { ySide: 0.86, yMid: 0.80, fade: 0.08 } };
  const REAL_ANUBIAS = { kind: 'rosette', count: 1, urls: ['img/sprite/pl_anubias_real.webp'], hScale: 0.92, sway: 0.016, sink: 0.05, upright: 0.82, rootTrim: { ySide: 0.76, yMid: 0.65, fade: 0.09 } };
  const REAL_VALLIS = { kind: 'stem', stems: 1, maxStemW: 1.32, urls: ['img/sprite/pl_vallisneria_real.webp'], sink: 0.14, noTier: true };
  const REAL_ROTALA = { kind: 'stem', stems: 1, maxStemW: 1.34, urls: ['img/sprite/pl_rotala_real.webp'], sink: 0.02 };
  const REAL_CRYPTO = { kind: 'rosette', count: 1, urls: ['img/sprite/pl_crypto_real.webp'], hScale: 0.92, sway: 0.025, sink: 0.03, upright: 0.78 };
  const REAL_SWORD = { kind: 'rosette', count: 1, urls: ['img/sprite/pl_sword_real.webp'], hScale: 0.96, maxW: 1.42, sway: 0.022, sink: 0.03, upright: 0.72 };
  const REAL_SAG = { kind: 'rosette', count: 1, urls: ['img/sprite/pl_sagittaria_real.webp'], hScale: 0.92, maxW: 1.44, sway: 0.03, sink: 0.03, upright: 0.65 };
  const REAL_CARPET = { kind: 'carpet', urls: ['img/sprite/pl_montecarlo_real.webp'], hScale: 0.84 };
  const REAL_PELLIA = { kind: 'mound', urls: ['img/sprite/pl_pellia_real.webp'] };
  const REAL_WINDELOV = { kind: 'rosette', count: 1, urls: ['img/sprite/pl_javafern_windelov_real.webp'], hScale: 0.95, maxW: 1.32, sway: 0.028, sink: 0.05, upright: 0.74, rootTrim: { ySide: 0.87, yMid: 0.82, fade: 0.08 } };
  const REAL_BALANSAE = { kind: 'rosette', count: 1, urls: ['img/sprite/pl_crypto_balansae_real.webp'], hScale: 0.96, maxW: 1.44, sway: 0.035, sink: 0.04, upright: 0.68 };
  const REAL_ALTERN = { kind: 'rosette', count: 1, urls: ['img/sprite/pl_alternanthera_real.webp'], hScale: 0.92, maxW: 1.34, sway: 0.022, sink: 0.03, upright: 0.78 };
  const REAL_LUDWIGIA = { kind: 'stem', stems: 1, maxStemW: 1.32, urls: ['img/sprite/pl_ludwigia_real.webp'], sink: 0.02 };
  const REAL_LIMNOPHILA = { kind: 'stem', stems: 1, maxStemW: 1.34, urls: ['img/sprite/pl_limnophila_real.webp'], sink: 0.02 };
  const REAL_WISTERIA = { kind: 'stem', stems: 1, maxStemW: 1.32, urls: ['img/sprite/pl_water_wisteria_real.webp'], sink: 0.02 };
  const REAL_EGERIA = { kind: 'stem', stems: 1, maxStemW: 1.32, urls: ['img/sprite/pl_egeria_real.webp'], sink: 0.02 };
  const REAL_WALLICHII = { kind: 'stem', stems: 1, maxStemW: 1.32, urls: ['img/sprite/pl_rotala_wallichii_real.webp'], sink: 0.02 };
  const REAL_MACRANDRA = { kind: 'stem', stems: 1, maxStemW: 1.34, urls: ['img/sprite/pl_rotala_macrandra_real.webp'], sink: 0.02 };
  const REAL_HETERANTHERA = { kind: 'stem', stems: 1, maxStemW: 1.36, urls: ['img/sprite/pl_heteranthera_real.webp'], sink: 0.02 };
  const REAL_TRAPA = { kind: 'float', urls: ['img/sprite/pl_trapa_real.webp'], pad: 0.14 };
  const REAL_PLANTS = {
    pl_moss: REAL_MOSS,
    pl_christmas_moss: { kind: 'mound', urls: ['img/sprite/pl_christmas_moss_real.webp'] },
    pl_weeping_moss: { kind: 'mound', urls: ['img/sprite/pl_weeping_moss_real.webp'] },
    pl_fissidens: { kind: 'mound', urls: ['img/sprite/pl_fissidens_real.webp'] },
    pl_flame_moss: { kind: 'mound', urls: ['img/sprite/pl_flame_moss_real.webp'] },
    pl_riccia: { kind: 'mound', urls: ['img/sprite/pl_riccia_real.webp'] },
    pl_pellia: REAL_PELLIA,
    pl_subwassertang: REAL_PELLIA,
    pl_pearlweed: { kind: 'rosette', count: 1, urls: ['img/sprite/pl_pearlweed_real.webp'], hScale: 0.94, maxW: 1.34, sway: 0.028, sink: 0.03, upright: 0.72 },
    pl_hornwort: { kind: 'stem', stems: 1, maxStemW: 1.34, urls: ['img/sprite/pl_hornwort_a_real.webp'], sink: 0.02 },
    pl_salvinia: { kind: 'float', urls: ['img/sprite/pl_salvinia_real.webp'], pad: 0.16 },
    pl_frogbit: { kind: 'float', urls: ['img/sprite/pl_frogbit_real.webp'], pad: 0.12 },
    pl_redroot: { kind: 'float', urls: ['img/sprite/pl_redroot_real.webp'], pad: 0.14 },
    pl_waterlettuce: { kind: 'float', urls: ['img/sprite/pl_waterlettuce_real.webp'], pad: 0.16 },
    pl_duckweed: { kind: 'float', urls: ['img/sprite/pl_duckweed_real.webp'], pad: 0.10 },
    pl_azolla: { kind: 'float', urls: ['img/sprite/pl_azolla_real.webp'], pad: 0.10 },
    pl_trapa: REAL_TRAPA,
    pl_mosaic: { kind: 'float', urls: ['img/sprite/pl_mosaic_real.webp'], pad: 0.14 },
    pl_water_hyacinth: { kind: 'float', urls: ['img/sprite/pl_water_hyacinth_real.webp'], pad: 0.16 },
    pl_javafern: REAL_JAVAFERN,
    pl_javafern_narrow: { kind: 'rosette', count: 1, urls: ['img/sprite/pl_javafern_narrow_real.webp'], hScale: 0.94, maxW: 1.30, sway: 0.028, sink: 0.05, upright: 0.72, rootTrim: { ySide: 0.90, yMid: 0.84, fade: 0.08 } },
    pl_javafern_windelov: REAL_WINDELOV,
    pl_javafern_trident: { kind: 'rosette', count: 1, urls: ['img/sprite/pl_javafern_trident_real.webp'], hScale: 0.94, maxW: 1.36, sway: 0.028, sink: 0.05, upright: 0.72, rootTrim: { ySide: 0.90, yMid: 0.84, fade: 0.08 } },
    pl_anubias: REAL_ANUBIAS,
    pl_anubias_barteri: { ...REAL_ANUBIAS, hScale: 0.95 },
    pl_anubias_petite: { ...REAL_ANUBIAS, hScale: 0.86 },
    pl_anubias_coffeefolia: { ...REAL_ANUBIAS, hScale: 0.92 },
    pl_buce: { kind: 'rosette', count: 1, urls: ['img/sprite/pl_buce_real.webp'], hScale: 0.92, sway: 0.02, sink: 0.04, upright: 0.82, rootTrim: { ySide: 0.90, yMid: 0.80, fade: 0.08 } },
    pl_buce_red: { kind: 'rosette', count: 1, urls: ['img/sprite/pl_buce_red_real.webp'], hScale: 0.92, sway: 0.02, sink: 0.04, upright: 0.82, rootTrim: { ySide: 0.86, yMid: 0.76, fade: 0.09 } },
    pl_vallisneria: REAL_VALLIS,
    pl_vallisneria_spiralis: REAL_VALLIS,
    pl_crypto: REAL_CRYPTO,
    pl_crypto_parva: { kind: 'rosette', count: 1, urls: ['img/sprite/pl_crypto_parva_real.webp'], hScale: 0.88, maxW: 1.32, sway: 0.02, sink: 0.04, upright: 0.82 },
    pl_crypto_green: { kind: 'rosette', count: 1, urls: ['img/sprite/pl_crypto_green_real.webp'], hScale: 0.92, sway: 0.025, sink: 0.03, upright: 0.78 },
    pl_crypto_balansae: REAL_BALANSAE,
    pl_aponogeton: { kind: 'rosette', count: 1, urls: ['img/sprite/pl_aponogeton_real.webp'], hScale: 0.96, maxW: 1.44, sway: 0.036, sink: 0.04, upright: 0.68, rootTrim: { ySide: 0.90, yMid: 0.88, fade: 0.05 } },
    pl_sword: REAL_SWORD,
    pl_echinodorus_ozelot: { kind: 'rosette', count: 1, urls: ['img/sprite/pl_echinodorus_ozelot_real.webp'], hScale: 0.95, maxW: 1.38, sway: 0.022, sink: 0.04, upright: 0.74, rootTrim: { ySide: 0.86, yMid: 0.83, fade: 0.05 } },
    pl_sagittaria: REAL_SAG,
    pl_dwarf_sag: { ...REAL_SAG, hScale: 0.88, upright: 0.78 },
    pl_bolbitis: { kind: 'rosette', count: 1, urls: ['img/sprite/pl_bolbitis_real.webp'], hScale: 0.94, sway: 0.034, sink: 0.05, upright: 0.76, rootTrim: { ySide: 0.90, yMid: 0.84, fade: 0.08 } },
    pl_pogostemon: { kind: 'rosette', count: 1, urls: ['img/sprite/pl_pogostemon_real.webp'], hScale: 0.90, sway: 0.02, sink: 0.03, upright: 0.85 },
    pl_eriocaulon: { kind: 'rosette', count: 1, urls: ['img/sprite/pl_eriocaulon_real.webp'], hScale: 0.92, sway: 0.018, sink: 0.03, upright: 0.86 },
    pl_blyxa: { kind: 'rosette', count: 1, urls: ['img/sprite/pl_blyxa_real.webp'], hScale: 0.90, sway: 0.032, sink: 0.03, upright: 0.78 },
    pl_alternanthera: REAL_ALTERN,
    pl_alternanthera_mini: { ...REAL_ALTERN, hScale: 0.84 },
    pl_tiger_lotus: { kind: 'rosette', count: 1, urls: ['img/sprite/pl_tiger_lotus_real.webp'], hScale: 0.95, maxW: 1.38, sway: 0.024, sink: 0.06, upright: 0.76 },
    pl_hygro_pinnatifida: { kind: 'rosette', count: 1, urls: ['img/sprite/pl_hygro_pinnatifida_real.webp'], hScale: 0.92, maxW: 1.28, sway: 0.026, sink: 0.04, upright: 0.78, rootTrim: { ySide: 0.96, yMid: 0.92, fade: 0.06 } },
    pl_crinum: { kind: 'rosette', count: 1, urls: ['img/sprite/pl_crinum_real.webp'], hScale: 0.98, maxW: 1.56, sway: 0.038, sink: 0.04, upright: 0.64, rootTrim: { ySide: 0.93, yMid: 0.91, fade: 0.04 } },
    pl_eleocharis_vivipara: { kind: 'rosette', count: 1, urls: ['img/sprite/pl_tall_hairgrass_real.webp'], hScale: 0.98, maxW: 1.48, sway: 0.04, sink: 0.04, upright: 0.66 },
    pl_rotala: REAL_ROTALA,
    pl_rotala_hra: REAL_ROTALA,
    pl_rotala_rotundifolia: { kind: 'stem', stems: 1, maxStemW: 1.34, urls: ['img/sprite/pl_rotala_rotundifolia_real.webp'], sink: 0.02 },
    pl_rotala_wallichii: REAL_WALLICHII,
    pl_pogostemon_stellatus: REAL_WALLICHII,
    pl_ludwigia_arcuata: REAL_WALLICHII,
    pl_rotala_macrandra: REAL_MACRANDRA,
    pl_ammannia: REAL_MACRANDRA,
    pl_proserpinaca: { kind: 'stem', stems: 1, maxStemW: 1.28, urls: ['img/sprite/pl_proserpinaca_real.webp'], sink: 0.02 },
    pl_ludwigia: REAL_LUDWIGIA,
    pl_ludwigia_repens: REAL_LUDWIGIA,
    pl_ludwigia_palustris: REAL_LUDWIGIA,
    pl_hygrophila: { kind: 'stem', stems: 1, maxStemW: 1.34, urls: ['img/sprite/pl_hygrophila_real.webp'], sink: 0.02 },
    pl_bacopa: { kind: 'stem', stems: 1, maxStemW: 1.32, urls: ['img/sprite/pl_bacopa_real.webp'], sink: 0.02 },
    pl_pennywort: { kind: 'stem', stems: 1, maxStemW: 1.32, urls: ['img/sprite/pl_pennywort_real.webp'], sink: 0.02 },
    pl_limnophila: REAL_LIMNOPHILA,
    pl_cabomba: REAL_LIMNOPHILA,
    pl_myriophyllum: REAL_LIMNOPHILA,
    pl_water_wisteria: REAL_WISTERIA,
    pl_water_sprite: REAL_WISTERIA,
    pl_egeria: REAL_EGERIA,
    pl_hydrilla: REAL_EGERIA,
    pl_heteranthera: REAL_HETERANTHERA,
    pl_potamogeton: { kind: 'stem', stems: 1, maxStemW: 1.36, urls: ['img/sprite/pl_potamogeton_real.webp'], sink: 0.02 },
    pl_monte: REAL_CARPET,
    pl_cuba: { ...REAL_CARPET, hScale: 0.80 },
    pl_glosso: { ...REAL_CARPET, hScale: 0.82 },
    pl_marsilea: { kind: 'carpet', urls: ['img/sprite/pl_marsilea_real.webp'], hScale: 0.88 },
    pl_hairgrass: { kind: 'carpet', urls: ['img/sprite/pl_hairgrass_real.webp'], hScale: 0.92 },
    pl_hydrocotyle_trip: { kind: 'carpet', urls: ['img/sprite/pl_hydrocotyle_real.webp'], hScale: 0.90 },
    pl_staurogyne: { kind: 'rosette', count: 1, urls: ['img/sprite/pl_staurogyne_real.webp'], hScale: 0.90, sway: 0.02, sink: 0.03, upright: 0.84 }
  };
  const REAL_HARD = {
    dc_moss_ball: 'img/sprite/dc_moss_ball_real.webp',
    dw_branch: { url: 'img/sprite/dw_branch_real.webp', flip: true, sink: 0.03, wScale: 1.06, hScale: 0.98 },
    dw_mangrove: { url: 'img/sprite/dw_mangrove_real.webp', flip: true, sink: 0.03, wScale: 1.14, hScale: 0.98 },
    dw_log: { url: 'img/sprite/dw_log_real.webp', flip: true, sink: 0.03, wScale: 1.18, hScale: 0.98 },
    dw_bonsai: { url: 'img/sprite/dw_bonsai_real.webp', flip: true, sink: 0.03, wScale: 1.16, hScale: 0.98 },
    dw_root: { url: 'img/sprite/dw_root_real.webp', flip: true, sink: 0.04, wScale: 1.18, hScale: 0.98 },
    dw_arch: { url: 'img/sprite/dw_arch_real.webp', flip: true, sink: 0.03, wScale: 1.20, hScale: 0.98, shadow: false },
    dw_redmoor: { url: 'img/sprite/dw_redmoor_real.webp', flip: true, sink: 0.03, wScale: 1.16, hScale: 0.98 },
    dw_manzanita: { url: 'img/sprite/dw_manzanita_real.webp', flip: true, sink: 0.03, wScale: 1.08, hScale: 0.98 },
    dw_cholla: { url: 'img/sprite/dw_cholla_real.webp', flip: true, sink: 0.03, wScale: 1.10, hScale: 0.98 },
    st_seiryu: { url: 'img/sprite/st_seiryu_real.webp', flip: true, sink: 0.04, wScale: 1.06, hScale: 0.98 },
    st_unam: { url: 'img/sprite/st_unam_real.webp', flip: true, sink: 0.04, wScale: 1.08, hScale: 0.98 },
    st_mountain: { url: 'img/sprite/st_mountain_real.webp', flip: true, sink: 0.04, wScale: 1.06, hScale: 0.98 },
    st_slate: { url: 'img/sprite/st_slate_real.webp', flip: true, sink: 0.04, wScale: 1.08, hScale: 0.98 },
    st_petrified: { url: 'img/sprite/st_petrified_real.webp', flip: true, sink: 0.04, wScale: 1.04, hScale: 0.98 },
    st_ohko: { url: 'img/sprite/st_ohko_real.webp', flip: true, sink: 0.04, wScale: 1.06, hScale: 0.98 },
    st_lava: { url: 'img/sprite/st_lava_real.webp', flip: true, sink: 0.04, wScale: 1.06, hScale: 0.98 },
    st_river: { url: 'img/sprite/st_river_real.webp', flip: true, sink: 0.05, wScale: 1.12, hScale: 0.96 },
    st_white: { url: 'img/sprite/st_white_real.webp', flip: true, sink: 0.04, wScale: 1.06, hScale: 0.98 },
    dc_shrimp_tube: { url: 'img/sprite/dc_shrimp_tube_real.webp', flip: false, sink: 0.03, wScale: 1.04, hScale: 0.96 },
    dc_pleco_cave: { url: 'img/sprite/dc_pleco_cave_real.webp', flip: true, sink: 0.04, wScale: 1.08, hScale: 0.96 },
    dc_ruin_arch: { url: 'img/sprite/dc_ruin_arch_real.webp', flip: true, sink: 0.03, wScale: 1.08, hScale: 0.98, shadow: false },
    bio_catappa: { url: 'img/sprite/bio_catappa_real.webp', flip: true, sink: 0.04, wScale: 1.16, hScale: 0.96, shadow: false },
    bio_leaf_litter: { url: 'img/sprite/bio_leaf_litter_real.webp', flip: true, sink: 0.04, wScale: 1.18, hScale: 0.96, shadow: false },
    bio_twigs: { url: 'img/sprite/bio_twigs_real.webp', flip: true, sink: 0.04, wScale: 1.16, hScale: 0.98, shadow: false },
    bio_roots: { url: 'img/sprite/bio_roots_real.webp', flip: true, sink: 0.03, wScale: 1.14, hScale: 0.98, shadow: false },
    bio_alder_cones: { url: 'img/sprite/bio_alder_cones_real.webp', flip: true, sink: 0.04, wScale: 1.12, hScale: 0.96, shadow: false },
    bio_seed_pods: { url: 'img/sprite/bio_seed_pods_real.webp', flip: true, sink: 0.04, wScale: 1.14, hScale: 0.96, shadow: false },
    bio_gravel_pile: { url: 'img/sprite/bio_gravel_pile_real.webp', flip: true, sink: 0.05, wScale: 1.16, hScale: 0.96, shadow: false },
    bio_cobble: { url: 'img/sprite/bio_cobble_real.webp', flip: true, sink: 0.05, wScale: 1.08, hScale: 0.98 },
    bio_pebbles: { url: 'img/sprite/bio_pebbles_real.webp', flip: true, sink: 0.05, wScale: 1.12, hScale: 0.98, shadow: false },
    bio_coconut: { url: 'img/sprite/bio_coconut_real.webp', flip: true, sink: 0.04, wScale: 1.08, hScale: 0.96 },
    bio_reed: { url: 'img/sprite/bio_reed_real.webp', flip: true, sink: 0.04, wScale: 1.12, hScale: 0.98, shadow: false },
    bio_rock_pile: { url: 'img/sprite/bio_rock_pile_real.webp', flip: true, sink: 0.04, wScale: 1.14, hScale: 0.98 },
    bio_bamboo: { url: 'img/sprite/bio_bamboo_real.webp', flip: true, sink: 0.04, wScale: 1.12, hScale: 0.98, shadow: false },
    tt_float_dock: { url: 'img/sprite/tt_float_dock_real.webp', flip: false, float: true, wScale: 1.06, hScale: 0.98, shadow: false },
    tt_cork: { url: 'img/sprite/tt_cork_real.webp', flip: false, float: true, wScale: 1.12, hScale: 0.98, shadow: false },
    tt_topper: { url: 'img/sprite/tt_topper_real.webp', flip: false, float: true, wScale: 1.0, hScale: 0.98, shadow: false },
    tt_hide: { url: 'img/sprite/tt_hide_real.webp', flip: true, sink: 0.04, wScale: 1.10, hScale: 0.96 }
  };
  const realHardUrl = (id) => { const rh = REAL_HARD[id]; return rh ? (typeof rh === 'string' ? rh : rh.url) : ''; };
  function realHardWidthFrac(id, w, h) {
    const b = hardscapeDrawBox(id, w, h);
    return b ? Math.max(0.3, Math.min(1.25, b.w / Math.max(1, w))) : null;
  }
  // Exact unrotated visual bounding box in (px, centerY) coordinates for any hardscape item
  function hardscapeDrawBox(id, w, h) {
    const base = h * 0.45;
    if (REAL_FX && REAL_HARD[id]) {
      const rh = typeof REAL_HARD[id] === 'string' ? { url: REAL_HARD[id] } : REAL_HARD[id];
      const im = realImg(rh.url);
      if (im) {
        if (id === 'dc_moss_ball') {
          const r = Math.min(w, h) * 0.4, dh = 2 * r * im.naturalHeight / im.naturalWidth;
          return { x: -r, y: base - dh + r * 0.04, w: 2 * r, h: dh };
        }
        const asp = im.naturalWidth / im.naturalHeight;
        const dw = Math.min(w * (rh.wScale ?? 1.0), h * (rh.hScale ?? 0.96) * asp);
        const dh = dw / asp;
        const y0 = rh.float ? -dh / 2 : (base + h * (rh.sink ?? 0.02) - dh);
        return { x: -dw / 2, y: y0, w: dw, h: dh };
      }
    }
    const WA = WOOD_ART[id];
    if (WA) {
      const dw = Math.min(w, h * 0.97 * WA.ar), dh = dw / WA.ar, y0 = base + h * 0.015 - dh;
      return { x: -dw / 2, y: y0, w: dw, h: dh };
    }
    if (id === 'dc_moss_ball') {
      const r = Math.min(w, h) * 0.36, ry = r * 0.94, cy = base - ry;
      return { x: -r, y: cy - ry, w: 2 * r, h: 2 * ry };
    }
    return null;
  }
  // Exact unrotated visual bounding box in (px, centerY) coordinates for any placed plant item
  function plantDrawBox(def, item, w, h, pcm, attached, attachInfo) {
    const base = h * 0.46, H = h * 0.92;
    const P = REAL_FX && REAL_PLANTS[def.id];
    if (P) {
      const im = realImg(P.urls[0]);
      if (im) {
        if (P.kind === 'mound') {
          const asp = im.naturalWidth / im.naturalHeight;
          if (attached && attachInfo) {
            const span = Math.min(w * 1.04, Math.max(w * 0.72, (attachInfo.hi - attachInfo.lo) * 1.06));
            const cx = Math.max(attachInfo.lo, Math.min(attachInfo.hi, 0));
            const th = Math.min(H * 1.02, span / asp * (P.tied ? 1.12 : 1.0));
            const tuck = P.tied ? 0.28 : 0.1;
            return { x: cx - span / 2, y: base + th * tuck - th, w: span, h: th };
          }
          let dw = w * 1.12, dh = dw / asp;
          if (dh > H * 1.02) { dh = H * 1.02; dw = dh * asp; }
          const lift = dh < H * 0.68 ? Math.min(dh * 0.58, H * 0.88 - dh) : 0;
          const top = base - dh * 0.96 - lift, bot = base + dh * 0.04;
          return { x: -dw / 2, y: top, w: dw, h: Math.max(6, bot - top) };
        }
        if (P.kind === 'rosette') {
          const rt = P.rootTrim || null, srcHFrac = rt ? rt.ySide : 1;
          const asp = im.naturalWidth / (im.naturalHeight * srcHFrac);
          const oneW = H * (P.hScale || 0.92) * asp;
          const baseN = P.count || 1;
          const n = attached ? ((attachInfo && attachInfo.hi - attachInfo.lo > w * 0.55) ? 2 : 1)
            : (baseN === 1 && oneW < w * 1.02 ? (oneW < w * 0.56 ? 3 : 2) : baseN);
          const minAsp = asp * (P.upright ?? 0.78);
          let hh = H * (P.hScale || 0.92), ww = hh * asp;
          const maxW = w * (n === 1 ? (P.maxW ?? 1.24) : 0.88);
          if (ww > maxW) { ww = maxW; hh = Math.min(hh, ww / minAsp); }
          const span = n === 1 ? 0 : (attached ? Math.min(w * 0.42, ((attachInfo?.hi || 0) - (attachInfo?.lo || 0)) * 0.55) : Math.min(w * 0.48, Math.max(w * 0.18, (w - ww) * 0.85)));
          const totalW = n === 1 ? ww : Math.min(w * 1.24, ww + span);
          const archRatio = rt ? Math.max(0, 1 - rt.yMid / rt.ySide) : 0;
          const sinkFrac = P.sink ?? (attached ? 0.06 : 0.03);
          const yBot = base + hh * (attached ? Math.max(sinkFrac, 0.05) + archRatio * 0.42 : sinkFrac);
          const visBot = rt ? (yBot - hh * archRatio * 0.45) : yBot;
          const top = yBot - hh;
          return { x: -totalW / 2, y: top, w: totalW, h: Math.max(6, visBot - top) };
        }
        if (P.kind === 'carpet') {
          const asp = im.naturalWidth / im.naturalHeight;
          const targetH = H * (P.hScale || 0.84), dw = w * 1.06, dh1 = dw / asp;
          if (dh1 < targetH * 0.78) {
            const lift = Math.min(dh1 * 0.58, targetH - dh1);
            const top = base - lift + dh1 * 0.04 - dh1 * 1.06, bot = base + dh1 * 0.05;
            return { x: -dw / 2, y: top, w: dw, h: Math.max(6, bot - top) };
          }
          const sh = Math.min(targetH * 1.05, dh1 * 1.08);
          return { x: -dw / 2, y: base + sh * 0.04 - sh, w: dw, h: sh };
        }
        if (P.kind === 'float') {
          const asp = im.naturalWidth / im.naturalHeight;
          let dw = w * 1.06, dh = dw / asp;
          const maxDh = Math.max(h * 1.42, 26);
          if (dh > maxDh) { dh = maxDh; dw = dh * asp; }
          const top = -h * 0.2 - dh * (P.pad ?? 0.16);
          return { x: -dw / 2, y: top, w: dw, h: dh };
        }
        if (P.kind === 'stem') {
          const parts = attached ? null : plantClumpParts(def, item, w, h, pcm);
          const imgAsp = im.naturalWidth / im.naturalHeight;
          const baseStems = P.stems ?? 3;
          const sinkF = P.sink ?? 0.01;
          let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = base + h * sinkF;
          const addSub = (dx, pw, ph, kCnt) => {
            const hh = ph * 0.92;
            const autoN = baseStems <= 1 ? (hh * imgAsp < pw * 0.86 ? (hh * imgAsp < pw * 0.52 ? 3 : 2) : 1)
              : (kCnt ? Math.max(1, Math.round(baseStems * 1.6 / kCnt)) : baseStems);
            const ww = Math.min(hh * imgAsp, pw * (autoN > 1 && baseStems <= 1 ? 0.82 : (P.maxStemW ?? 0.85)));
            const spread = autoN <= 1 ? 0 : (baseStems <= 1 ? Math.min(pw * 0.24, Math.max(pw * 0.10, (pw - ww) * 0.44)) : ((autoN - 1) / 2) * pw * 0.22);
            const l = dx - spread - ww * 0.5, r = dx + spread + ww * 0.5;
            const top = base - hh + hh * sinkF;
            if (l < minX) minX = l; if (r > maxX) maxX = r;
            if (top < minY) minY = top;
          };
          if (parts) parts.forEach(pt => addSub(pt.dx, pt.w, pt.h, parts.length));
          else addSub(0, w, h, 0);
          if (minX < maxX) return { x: minX, y: minY, w: maxX - minX, h: Math.max(8, maxY - minY) };
        }
      }
    }
    if (def.zone === 'fl') return { x: -w * 0.48, y: -h * 0.32, w: w * 0.96, h: h * 0.78 };
    const parts = attached ? null : plantClumpParts(def, item, w, h, pcm);
    if (parts && parts.length) {
      let minX = Infinity, maxX = -Infinity, maxH = 0;
      parts.forEach(pt => {
        const l = pt.dx - pt.w * 0.46, r = pt.dx + pt.w * 0.46;
        if (l < minX) minX = l; if (r > maxX) maxX = r;
        if (pt.h > maxH) maxH = pt.h;
      });
      const hh = Math.max(8, maxH * 0.94);
      return { x: minX, y: base - hh, w: Math.max(8, maxX - minX), h: hh + 2 };
    }
    return { x: -w * 0.46, y: base - H, w: w * 0.92, h: H + 2 };
  }
  function drawRealThumb(ctx, kind, id, W, H) {
    if (!REAL_FX) return false;
    let url = '', rt = null;
    if (kind === 'plant' && REAL_PLANTS[id]) { url = REAL_PLANTS[id].urls[0]; rt = REAL_PLANTS[id].rootTrim || null; }
    else if (kind === 'hardscape' && REAL_HARD[id]) url = realHardUrl(id);
    else if (kind === 'fish' && REAL_SPRITES[id]?.m) url = REAL_SPRITES[id].m.thumbUrl || (REAL_SPRITES[id].m.single ? REAL_SPRITES[id].m.url : '');
    if (!url) return false;
    const im = realImg(url);
    if (!im) return false;
    const srcW = im.naturalWidth, srcH = rt ? Math.round(im.naturalHeight * rt.ySide) : im.naturalHeight;
    const pad = 0.86;
    const sc = Math.min((W * pad) / srcW, (H * pad) / srcH);
    const dw = srcW * sc, dh = srcH * sc;
    const x0 = (W - dw) / 2, y0 = (H - dh) / 2;
    ctx.save();
    ctx.imageSmoothingQuality = 'high';
    if (rt && rt.yMid < rt.ySide) {
      const archLift = dh * (1 - rt.yMid / rt.ySide) * 1.15;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + dw, y0);
      ctx.lineTo(x0 + dw, y0 + dh);
      ctx.quadraticCurveTo(x0 + dw * 0.5, y0 + dh - archLift * 2, x0, y0 + dh);
      ctx.closePath();
      ctx.clip();
    }
    ctx.drawImage(im, 0, 0, srcW, srcH, x0, y0, dw, dh);
    ctx.restore();
    return true;
  }
  const REAL_SUB = {
    black_sand: 'img/sprite/sub_black_sand_real.webp',
    river_sand: 'img/sprite/sub_river_sand_real.webp',
    gravel: 'img/sprite/sub_gravel_real.webp',
    coral_sand: 'img/sprite/sub_coral_sand_real.webp',
    akadama: 'img/sprite/sub_akadama_real.webp',
    aqua_soil: 'img/sprite/sub_aqua_soil_real.webp',
    adsorp_soil: 'img/sprite/sub_aqua_soil_real.webp'
  };
  const REAL_BG = 'img/sprite/bg_water_real.webp';
  // the stone and wood pictures come with a heavy near-black outline: its pixels take the colour of the body just inside them, a little darker,
  // so each piece keeps a soft edge in its own colour. Worked out once per picture; the picture is used as it is if it cannot be read
  const _softArt = new Map();
  function softArt(url, im) {
    const got = _softArt.get(url); if (got !== undefined) return got || im;
    let out = null;
    try {
      const W = im.naturalWidth, H = im.naturalHeight, N = W * H, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const D = x.getImageData(0, 0, W, H), d = D.data;
      const R = Math.max(3, Math.round(Math.max(W, H) * 0.014));   // the rim band (the outline is about 1% of the picture across)
      const nb = (i) => { const px = i % W; return [px > 0 ? i - 1 : -1, px < W - 1 ? i + 1 : -1, i >= W ? i - W : -1, i < N - W ? i + W : -1]; };
      // steps from the transparent outside, up to the band's width
      const dist = new Uint8Array(N).fill(255); let q = [];
      for (let i = 0; i < N; i++) if (d[i * 4 + 3] < 8) { dist[i] = 0; q.push(i); }
      for (let s = 1; s <= R && q.length; s++) { const nq = []; for (const i of q) for (const j of nb(i)) if (j >= 0 && dist[j] === 255) { dist[j] = s; nq.push(j); } q = nq; }
      const lum = (i) => d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
      // the outline: much darker than the body (dark wood stays wood)
      const inner = []; for (let i = 0; i < N; i += 7) if (dist[i] === 255 && d[i * 4 + 3] >= 200) inner.push(lum(i));
      inner.sort((a, b) => a - b); const mb = inner.length ? inner[inner.length >> 1] : 120, thr = Math.min(70, mb * 0.62);
      const ink = new Uint8Array(N); let nInk = 0; for (let i = 0; i < N; i++) if (dist[i] >= 1 && dist[i] <= R && (lum(i) < thr || d[i * 4 + 3] < 200 || (d[i * 4 + 1] > d[i * 4] + 8 && d[i * 4 + 1] > d[i * 4 + 2] + 4))) { ink[i] = 1; nInk++; }   // (and the see-through rim and the green fringe the outline was drawn with: stone and wood are never green)
      // the body's colour, spread into the outline from the inside
      const col = new Float32Array(N * 3), has = new Uint8Array(N); q = []; let ar = 0, ag = 0, ab = 0, an = 0;
      for (let i = 0; i < N; i++) if (ink[i]) for (const j of nb(i)) if (j >= 0 && !ink[j] && !has[j] && dist[j] > 0 && d[j * 4 + 3] >= 200) { has[j] = 1; col[j * 3] = d[j * 4]; col[j * 3 + 1] = d[j * 4 + 1]; col[j * 3 + 2] = d[j * 4 + 2]; q.push(j); ar += d[j * 4]; ag += d[j * 4 + 1]; ab += d[j * 4 + 2]; an++; }
      for (let s = 0; s < 3 * R && q.length; s++) { const nq = []; for (const i of q) for (const j of nb(i)) if (j >= 0 && ink[j] && !has[j]) { has[j] = 1; col[j * 3] = col[i * 3]; col[j * 3 + 1] = col[i * 3 + 1]; col[j * 3 + 2] = col[i * 3 + 2]; nq.push(j); } q = nq; }
      if (an) { ar /= an; ag /= an; ab /= an; }
      for (let i = 0; i < N; i++) if (ink[i]) {
        const k = dist[i] <= 1 ? 0.62 : 0.8, c0 = has[i] ? [col[i * 3], col[i * 3 + 1], col[i * 3 + 2]] : [ar, ag, ab];   // (a twig that is all outline takes the body's average)
        d[i * 4] = c0[0] * k; d[i * 4 + 1] = c0[1] * k; d[i * 4 + 2] = c0[2] * k;
      }
      for (let i = 0; i < N; i++) if (d[i * 4 + 3] < 8) d[i * 4 + 3] = 0;   // (the faint dark-green haze just outside the picture)
      if (nInk && an) { x.putImageData(D, 0, 0); out = cv; }
    } catch (_) { out = null; }
    _softArt.set(url, out);
    return out || im;
  }
  // a photo that failed is asked for again: a few times, further and further apart, and when the connection comes back
  const _failed = new Map();
  const askAgain = (im, url) => { if (_failed.delete(url)) im.src = url; };
  function retryPhoto(im, url) {
    im._tries = (im._tries || 0) + 1; _failed.set(url, im);
    const wait = [2, 6, 20, 60][im._tries - 1];
    if (wait) setTimeout(() => askAgain(im, url), wait * 1000);
  }
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('online', () => { [..._failed].forEach(([url, im]) => { im._tries = 0; askAgain(im, url); }); });
  const photoFailed = (url) => _failed.has(url);
  // the photos a plant can be drawn with now: one that failed is left out if there are others; null while any is still on its way
  function plantPhotos(P) {
    const all = P.urls.map(u => realImg(u)), have = all.filter(Boolean);
    return have.length && all.every((im, i) => im || photoFailed(P.urls[i])) ? have : null;
  }
  function realImg(url, onload) {   // null until loaded; redraws whatever caches the drawn look
    let im = _realImg[url];
    if (!im) { im = _realImg[url] = new Image(); im.onerror = () => retryPhoto(im, url); im.onload = () => { _swimCache.clear(); try { HARDSCAPE_CACHE.clear(); SHAPE_CACHE.clear(); } catch (_) {} clearTimeout(realImg._t); realImg._t = setTimeout(() => { try { SJ.drawAllThumbnails(); } catch (_) {} try { SJ.drawSubstrateSwatches(); } catch (_) {} try { SJ.redrawDetailArt?.(); } catch (_) {} }, 60); }; im.src = url; }   // (thumbnails drawn before the picture arrived are redrawn with it)
    return im.complete && im.naturalWidth ? im : null;
  }
  // a photo plant: cut into thin rows that bend with the current, the base stays put (a floating plant hangs from its leaves)
  function drawRealPlant(ctx, id, w, h, seed, time) {
    const P = REAL_FX && REAL_PLANTS[id];
    if (!P) return false;
    const ims = plantPhotos(P);
    if (!ims) return false;
    if (P.tied) realImg(P.tied);   // start loading the tied-on look too
    const rnd = seededRandom(`${id}|${seed}|real`), base = h * 0.46, H = h * 0.92;
    const flow = SJ.PLANT_FLOW.s, bias = SJ.PLANT_FLOW.bias, flex = Math.min(1.4, SJ.PLANT_FLOW.flex ?? 1);
    // dual-harmonic organic underwater current wave (primary sweeping flow + crisp leaf-tip flutter)
    const wave = (yFrac, amp, spd, ph0) => {
      const p1 = Math.sin(time * (spd + flow * 1.15) + ph0 - yFrac * 1.9);
      const p2 = Math.sin(time * (spd * 2.05 + flow * 1.65) + ph0 * 1.7 - yFrac * 3.5);
      return amp * (1 + 1.65 * flow) * (0.78 * p1 + 0.22 * p2);
    };
    const rows = (im, dx0, dy0, dw, dh, N, off) => {   // off(f) → sideways shift of the row at height fraction f (0 top … 1 bottom)
      const IW = im.naturalWidth, IH = im.naturalHeight;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      for (let i = 0; i < N; i++) {
        const a = i / N, b = (i + 1) / N;
        ctx.drawImage(im, 0, a * IH, IW, (b - a) * IH + 0.35, dx0 + off((a + b) / 2), dy0 + a * dh, dw, (b - a) * dh + 0.42);
      }
    };
    if (P.kind === 'stem') {
      const baseStems = P.stems ?? 3;
      const asp0 = ims[0].naturalWidth / ims[0].naturalHeight;
      const n = baseStems <= 1
        ? (H * asp0 < w * 0.86 ? (H * asp0 < w * 0.52 ? 3 : 2) : 1)
        : (PLANT_CLUMP ? Math.max(1, Math.round(baseStems * 1.6 / PLANT_CLUMP.k)) : baseStems);
      const sinkF = P.sink ?? 0.01;
      for (let i = 0; i < n; i++) {
        const im = ims[Math.floor(rnd() * ims.length) % ims.length];
        const imgAsp = im.naturalWidth / im.naturalHeight;
        const hh = H * (n === 1 ? (0.90 + rnd() * 0.10) : (0.84 + rnd() * 0.16));
        const maxW = w * (n > 1 && baseStems <= 1 ? 0.82 : (P.maxStemW ?? 0.85));
        const ww = Math.min(hh * imgAsp, maxW);
        const u = n <= 1 ? 0 : (i / (n - 1) - 0.5);
        const span = n <= 1 ? 0 : (baseStems <= 1 ? Math.min(w * 0.48, Math.max(w * 0.20, (w - ww) * 0.88)) : (n - 1) * w * 0.22);
        const x = n === 1 ? (rnd() - 0.5) * w * 0.06 : u * span + (rnd() - 0.5) * w * 0.05, ph = rnd() * 6;
        const flipS = rnd() < 0.5;
        const tr = surfTrail(rnd, x, H, w);
        if (tr) {   // grown past the water line: up to the surface, over, and spreading along it (the photo follows the bend)
          // a wide photo needs a wide bend, or its rows would open like a fan; a short tip only leans over
          const lie = Math.min(ww * 0.22, H * 0.08);
          tr.topY += lie; tr.r = Math.max(tr.r, Math.min(ww * 0.6, (base - tr.topY) * 0.45));
          tr.a = tr.ext < tr.r ? Math.acos(1 - tr.ext / tr.r) : Math.PI / 2; tr.n = 24;
          const P2 = trailPath(x, base, tr, (f, hv) => ({ x: x + Math.sin(time * (1.45 + flow) + ph + f * 2.5) * f * f * w * 0.09, y: base - f * hv }), time, i);
          const Lt = P2[P2.length - 1].s, IW = im.naturalWidth, IH = im.naturalHeight, M = Math.max(40, Math.round(Lt / 2.5));
          // Map photo smoothly and monotonically from crown (vBase) to tip (0) along the full trail — zero modulo chop seams
          const tw = ww, vBase = Math.max(0.80, 1 - sinkF);
          const vAt = (sv) => vBase * (1 - sv / Math.max(1, Lt));
          let pa = null;
          for (let k = 0; k < M; k++) {
            const s0 = Lt * k / M, s1 = Lt * (k + 1) / M, q = pathAt(P2, (s0 + s1) / 2);
            const e = Math.min(tw * 0.18, Lt * 0.06), qa = pathAt(P2, Math.max(0, s0 - e)), qb = pathAt(P2, Math.min(Lt, s1 + e));
            q.ang = Math.atan2(qb.y - qa.y, qb.x - qa.x);   // heading over a short stretch, so the photo turns evenly
            const turn = pa === null ? 0 : Math.abs(q.ang - pa), open = Math.min(turn, Math.PI * 2 - turn) * tw / 2;   // how far the outer edge of this row turns away from the last one
            pa = q.ang;
            const v1 = vAt(s0), v0 = vAt(s1);   // photo rows: root at the bottom … tip at the top
            ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.ang + Math.PI / 2);
            if (flipS) ctx.scale(-1, 1);
            ctx.drawImage(im, 0, Math.max(0, v0) * IH, IW, Math.max(0.5, (v1 - v0) * IH + 0.5), -tw / 2, -(s1 - s0) / 2 - 0.5 - open / 2, tw, (s1 - s0) + 1.0 + open);
            ctx.restore();
          }
          continue;
        }
        const sinkY = hh * sinkF;
        // Preserve natural leaf aspect ratio: for tall boxes with wide multi-stem bunches, stack a rear upper crown tier instead of squashing 3-4x
        const minAsp = imgAsp * (imgAsp >= 0.36 ? 0.82 : 0.72);
        const tierH = Math.min(hh, ww / Math.max(0.12, minAsp));
        const swayFn = (yTop, th) => (f) => {
          const yFrac = Math.max(0, Math.min(1, (base - (yTop + f * th)) / Math.max(1, hh)));
          const up = Math.pow(yFrac, 1.45);
          return up * hh * (wave(yFrac, 0.088 * flex, 1.45, ph) + bias * 0.62);
        };
        if (!P.noTier && hh > tierH * 1.12 && imgAsp >= 0.36) {
          const topY = base - hh + sinkY;
          const uw = ww * 0.94;
          ctx.save();
          if (!flipS) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
          rows(im, x - uw / 2, topY, uw, tierH, 30, swayFn(topY, tierH));
          ctx.restore();
          // Middle fill tier if very tall (e.g. 40cm stem)
          if (hh > tierH * 1.85) {
            const midY = base - (hh + tierH) * 0.5 + sinkY;
            ctx.save();
            if (flipS) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
            rows(im, x - ww * 0.48, midY, ww * 0.96, tierH, 24, swayFn(midY, tierH));
            ctx.restore();
          }
          const botY = base - tierH + sinkY;
          ctx.save();
          if (flipS) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
          rows(im, x - ww / 2, botY, ww, tierH, 30, swayFn(botY, tierH));
          ctx.restore();
        } else {
          const topY = base - hh + sinkY;
          ctx.save();
          if (flipS) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
          rows(im, x - ww / 2, topY, ww, hh, 40, swayFn(topY, hh));
          ctx.restore();
        }
      }
    } else if (P.kind === 'mound') {
      const im = ims[0], asp = im.naturalWidth / im.naturalHeight;
      let dw = w * 1.12, dh = dw / asp;
      if (dh > H * 1.02) { dh = H * 1.02; dw = dh * asp; }
      const ph = rnd() * 6;
      if (SJ.PLANT_ATTACH) {   // tied onto wood / stone: follows the hardscape surface contour cleanly
        const A = SJ.PLANT_ATTACH, Pp = A.prof, dr = dh * 0.35;
        const surfAt = (x) => {
          if (!Pp || Pp.length < 2) return 0;
          if (x <= Pp[0][0]) return Pp[0][1] + Math.min(dr, (Pp[0][0] - x) * 0.5);
          if (x >= Pp[Pp.length - 1][0]) return Pp[Pp.length - 1][1] + Math.min(dr, (x - Pp[Pp.length - 1][0]) * 0.5);
          let i = 0; while (i < Pp.length - 2 && Pp[i + 1][0] < x) i++;
          const [p0, p1] = [Pp[i], Pp[i + 1]];
          return p1[0] === p0[0] ? p0[1] : p0[1] + (p1[1] - p0[1]) * (x - p0[0]) / (p1[0] - p0[0]);
        };
        const tim = (P.tied && realImg(P.tied)) || im;
        const span = Math.min(w * 1.04, Math.max(w * 0.72, (A.hi - A.lo) * 1.06));
        const cx = Math.max(A.lo, Math.min(A.hi, 0));
        const th = Math.min(H * 1.02, span / asp * (P.tied ? 1.12 : 1.0)), N = 28, IW = tim.naturalWidth, IH = tim.naturalHeight;
        const swCol = (u) => th * (0.055 * (1 + 1.8 * flow) * Math.sin(time * (1.55 + flow) + ph + u * 4.5) + bias * 0.14);
        const liftCol = (u) => th * 0.022 * (1 + flow) * Math.sin(time * (1.85 + flow) + ph + u * 5.2);
        const col = (fn) => { for (let i = 0; i < N; i++) { const u0 = i / N, u1 = (i + 1) / N, x0 = cx - span / 2 + u0 * span, x1 = cx - span / 2 + u1 * span; fn(u0, u1, x0, x1, base - 1 + surfAt((x0 + x1) / 2)); } };
        if (P.tied) {   // draping mosses: a thin shaded fringe hangs just below the wood
          ctx.save(); ctx.globalAlpha = 0.82;
          col((u0, u1, x0, x1, y) => { const sw = swCol(u0); ctx.save(); ctx.translate(0, y + th * 0.06); ctx.scale(1, -1); ctx.drawImage(tim, u0 * IW, 0, (u1 - u0) * IW + 0.5, IH, x0 - sw * 0.75, -th * 0.32 + liftCol(u0), x1 - x0 + 0.6, th * 0.32); ctx.restore(); });
          ctx.restore();
        }
        const tuck = P.tied ? 0.28 : 0.1;
        col((u0, u1, x0, x1, y) => ctx.drawImage(tim, u0 * IW, 0, (u1 - u0) * IW + 0.5, IH, x0 + swCol(u0), y + th * tuck - th + liftCol(u0), x1 - x0 + 0.6, th));
        return true;
      }
      if (dh < H * 0.68) {   // tall bushy mounds (e.g. pearlweed, upright moss): layer a soft rear crown tier
        const lift = Math.min(dh * 0.58, H * 0.88 - dh);
        ctx.save(); ctx.globalAlpha = 0.92; ctx.scale(-1, 1);
        rows(im, -dw * 0.46, base - dh * 0.96 - lift, dw * 0.92, dh * 0.98, 16, (f) => Math.pow(1 - f, 1.55) * dh * (wave(1 - f, 0.082 * flex, 1.4, ph + 1) + bias * 0.42));
        ctx.restore();
      }
      rows(im, -dw / 2, base - dh * 0.96, dw, dh, 16, (f) => Math.pow(1 - f, 1.55) * dh * (wave(1 - f, 0.082 * flex, 1.4, ph) + bias * 0.42));
    } else if (P.kind === 'rosette') {
      const im = ims[0], rt = P.rootTrim || null;
      const srcHFrac = rt ? rt.ySide : 1;
      const asp = im.naturalWidth / (im.naturalHeight * srcHFrac);
      const attach = SJ.PLANT_ATTACH;
      const surfAt = (x) => {
        const Pp = attach && attach.prof;
        if (!Pp || Pp.length < 2) return 0;
        if (x <= Pp[0][0]) return Pp[0][1];
        if (x >= Pp[Pp.length - 1][0]) return Pp[Pp.length - 1][1];
        let i = 0; while (i < Pp.length - 2 && Pp[i + 1][0] < x) i++;
        const [p0, p1] = [Pp[i], Pp[i + 1]];
        return p1[0] === p0[0] ? p0[1] : p0[1] + (p1[1] - p0[1]) * (x - p0[0]) / (p1[0] - p0[0]);
      };
      const oneW = H * (P.hScale || 0.92) * asp;
      const baseN = P.count || 1;
      const n = attach ? ((attach.hi - attach.lo > w * 0.55) ? 2 : 1)
        : (baseN === 1 && oneW < w * 1.02 ? (oneW < w * 0.56 ? 3 : 2) : baseN);
      const minAsp = asp * (P.upright ?? 0.78);
      for (let i = 0; i < n; i++) {
        const u = n === 1 ? 0 : (i / (n - 1) - 0.5);
        const sc = n === 1 ? 1 : (0.88 + rnd() * 0.12);
        let hh = H * (P.hScale || 0.92) * sc;
        let ww = hh * asp;
        const maxW = w * (n === 1 ? (P.maxW ?? 1.24) : 0.88);
        if (ww > maxW) {
          ww = maxW;
          // Allow subtle upright blade flex (bounded by minAsp) so tall narrow rosette boxes keep natural height
          hh = Math.min(hh, ww / minAsp);
        }
        const span = n === 1 ? 0 : Math.min(w * 0.48, Math.max(w * 0.18, (w - ww) * 0.85));
        const ox = attach
          ? Math.max(attach.lo * 0.85, Math.min(attach.hi * 0.85, u * Math.min(w * 0.42, (attach.hi - attach.lo) * 0.55)))
          : (n === 1 ? 0 : u * span + (rnd() - 0.5) * w * 0.04);
        const ay = attach ? surfAt(ox) : 0;
        const slope = attach ? Math.atan2(surfAt(ox + 3) - surfAt(ox - 3), 6) : 0;
        const tilt = attach ? Math.max(-0.42, Math.min(0.42, slope * 0.35 + u * 0.18)) : 0;
        const flipR = (i > 0 && rnd() < 0.75) || (n === 1 && rnd() < 0.45);
        const ph = rnd() * 6;
        const sinkFrac = P.sink ?? (attach ? 0.06 : 0.03);
        // When epiphyte roots are trimmed cleanly to the rhizome, tuck gently onto the wood/stone surface with a soft contact shadow
        const archRatio = rt ? Math.max(0, 1 - rt.yMid / rt.ySide) : 0;
        const yBot = base + ay + hh * (attach ? Math.max(sinkFrac, 0.05) + archRatio * 0.42 : sinkFrac);
        ctx.save();
        ctx.translate(ox, yBot);
        if (tilt) ctx.rotate(tilt);
        if (attach || rt) {
          // Soft ambient-occlusion shadow where rhizome/crown grips driftwood, rock, or substrate
          const shY = -hh * archRatio * 0.45;
          const shW = ww * 0.34, shH = Math.max(3, hh * 0.085);
          const sg = ctx.createRadialGradient(0, shY, shW * 0.12, 0, shY, shW);
          sg.addColorStop(0, attach ? 'rgba(6, 14, 10, 0.46)' : 'rgba(6, 14, 10, 0.28)');
          sg.addColorStop(0.65, attach ? 'rgba(10, 22, 14, 0.22)' : 'rgba(10, 22, 14, 0.1)');
          sg.addColorStop(1, 'rgba(6, 14, 10, 0)');
          ctx.save();
          ctx.scale(1, shH / Math.max(1, shW));
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.arc(0, shY * (shW / Math.max(1, shH)), shW, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        if (flipR) ctx.scale(-1, 1);
        if (rt) {
          // Concave-arch clip: keeps outer drooping leaves intact while smoothly trimming central dangling roots
          const archLift = hh * archRatio * 1.12;
          ctx.beginPath();
          ctx.moveTo(-ww * 0.56, -hh * 1.04);
          ctx.lineTo(ww * 0.56, -hh * 1.04);
          ctx.lineTo(ww * 0.56, hh * 0.02);
          ctx.quadraticCurveTo(0, -archLift * 2.05, -ww * 0.56, hh * 0.02);
          ctx.closePath();
          ctx.clip();
        }
        const IW = im.naturalWidth, IH = im.naturalHeight * srcHFrac, N = 24;
        const fadeStart = rt ? Math.max(0.75, 1 - (rt.fade || 0.08)) : 1;
        const rosAmp = Math.max(0.044, (P.sway ?? 0.028) * 2.2) * flex;
        for (let k = 0; k < N; k++) {
          const a = k / N, b = (k + 1) / N, mid = (a + b) / 2;
          const up = Math.pow(1 - mid, 1.45);
          const shift = up * hh * (wave(1 - mid, rosAmp, 1.35, ph) + bias * 0.42);
          const arcDrop = Math.abs(shift) * 0.07;
          if (rt && mid > fadeStart) {
            const tFade = (mid - fadeStart) / Math.max(0.01, 1 - fadeStart);
            ctx.globalAlpha = Math.max(0.18, 1 - tFade * 0.72);
          }
          ctx.drawImage(im, 0, a * IH, IW, (b - a) * IH + 0.5, -ww / 2 + shift, -hh + a * hh + arcDrop, ww, (b - a) * hh + 0.6);
        }
        ctx.restore();
      }
    } else if (P.kind === 'carpet') {
      const im = ims[0], asp = im.naturalWidth / im.naturalHeight;
      const targetH = H * (P.hScale || 0.84);
      const dw = w * 1.06, dh1 = dw / asp;
      const ph = rnd() * 6;
      const drawStrip = (ox, yBottom, sw, sh, flip, alpha) => {
        ctx.save();
        if (alpha < 1) ctx.globalAlpha = alpha;
        if (flip) { ctx.translate(ox, 0); ctx.scale(-1, 1); ctx.translate(-ox, 0); }
        rows(im, ox - sw / 2, yBottom - sh, sw, sh, 14, (f) => Math.pow(1 - f, 1.5) * sh * (wave(1 - f, 0.085 * flex, 1.55, ph) + bias * 0.30));
        ctx.restore();
      };
      if (dh1 < targetH * 0.78) {
        // Ultra-wide carpet strip (e.g. Monte Carlo): stack a lush rear tier + flipped front tier within w without horizontal overflow
        const lift = Math.min(dh1 * 0.58, targetH - dh1);
        drawStrip(0, base - lift + dh1 * 0.04, dw * 0.94, dh1 * 1.06, true, 0.92);
        drawStrip(0, base + dh1 * 0.05, dw, dh1 * 1.06, false, 1);
      } else {
        const sh = Math.min(targetH * 1.05, dh1 * 1.08);
        drawStrip(0, base + sh * 0.04, dw, sh, rnd() < 0.5, 1);
      }
    } else {
      const im = ims[0], asp = im.naturalWidth / im.naturalHeight, ph = rnd() * 6;
      let dw = w * 1.06, dh = dw / asp;
      const maxDh = Math.max(h * 1.42, 26);
      if (dh > maxDh) { dh = maxDh; dw = dh * asp; }
      const bob = Math.sin(time * 1.55 + ph) * Math.max(1.8, dh * 0.036) + Math.sin(time * 2.9 + ph * 1.3) * Math.max(0.6, dh * 0.012);
      const drift = Math.sin(time * 0.9 + ph * 0.7) * dw * (0.032 + 0.04 * flow);
      const top = -h * 0.2 - dh * (P.pad ?? 0.16) + bob;
      rows(im, -dw / 2 + drift, top, dw, dh, 24, (f) => { const r = Math.max(0, (f - 0.25) / 0.75); return r * dw * (wave(r, 0.095, 1.35, ph) + bias * 0.30); });
    }
    return true;
  }
  if (REAL_FX && typeof document !== 'undefined' && /[?&]real=1\b/.test(location.search)) {   // the developer badge: only on an address with ?real=1
    window.addEventListener('load', () => {
      try {
        const pill = document.createElement('div');
        pill.id = 'devRealBadge';
        pill.className = 'dev-real-badge';
        const syncBadge = () => {
          const pCnt = Object.keys(REAL_PLANTS).length, sCnt = Object.keys(REAL_SUB).length, hCnt = Object.keys(REAL_HARD).length, fCnt = Object.keys(REAL_SPRITES).length;
          const fullInfo = L(`수초 ${pCnt}/81 · 바닥재 ${sCnt}/7 · 하드 ${hCnt}/39 · 생물 ${fCnt}/226`, `${pCnt}/81 plants · ${sCnt}/7 sub · ${hCnt}/39 hard · ${fCnt}/226 fauna`, `水草${pCnt}/81・底床${sCnt}/7・石流木${hCnt}/39・生体${fCnt}/226`);
          pill.title = `DEV ${L('실사', 'Real', '実写')} (${fullInfo})`;
          const tSpan = pill.querySelector('.drb-toggle > span:first-child');
          const dSpan = pill.querySelector('.drb-detail');
          const gBtn = pill.querySelector('.drb-gear');
          const oBtn = pill.querySelector('.drb-off');
          if (tSpan) tSpan.textContent = L('실사', 'Real', '実写');
          if (dSpan) dSpan.textContent = ` · ${fullInfo}`;
          if (gBtn) {
            gBtn.title = L('실사 촬영 모드: 어항 내부 장치 숨기기/표시', 'Photo mode: hide or show in-tank gear', '撮影モード：水槽内器具の表示切替');
            gBtn.textContent = SJ.HIDE_GEAR_REAL ? L('장치 표시', 'Show gear', '器具表示') : L('장치 숨김', 'Hide gear', '器具非表示');
          }
          if (oBtn) {
            oBtn.setAttribute('aria-label', L('실사 끄기', 'Turn off photoreal', '実写オフ'));
            oBtn.textContent = L('끄기', 'Off', 'オフ');
          }
        };
        pill.innerHTML = `<button type="button" class="drb-toggle" aria-expanded="false">🧪 <span></span><span class="drb-detail" hidden></span></button><button type="button" class="drb-gear" aria-pressed="false"></button><button type="button" class="drb-off"></button>`;
        syncBadge();
        SJ.syncRealBadge = syncBadge;
        pill.querySelector('.drb-toggle').addEventListener('click', (e) => {
          const d = pill.querySelector('.drb-detail');
          const open = d.hidden;
          d.hidden = !open;
          e.currentTarget.setAttribute('aria-expanded', String(open));
        });
        pill.querySelector('.drb-gear').addEventListener('click', (e) => {
          SJ.HIDE_GEAR_REAL = !SJ.HIDE_GEAR_REAL;
          e.currentTarget.setAttribute('aria-pressed', String(!!SJ.HIDE_GEAR_REAL));
          syncBadge();
        });
        pill.querySelector('.drb-off').addEventListener('click', () => {
          
          const u = new URL(location.href); u.searchParams.set('real', '0'); location.href = u.toString();
        });
        document.body.appendChild(pill);
      } catch (_) {}
    });
  }
  const _realImg = {};
  const realImgsPending = () => { for (const k in _realImg) if (!_realImg[k].complete) return true; return false; };   // photos asked for and still on their way
  function realSprite(sp) {
    const set = REAL_FX && REAL_SPRITES[sp.id];
    if (!set) return null;
    const cfg = set[(sp._sex === 'f' || sp._plain) ? 'f' : 'm'];   // young guppies look like the females
    const im = realImg(cfg.url);
    return im ? { im, cfg } : null;
  }
  // one frame of a photo fish (facing right, nose at +w/2): the layers are added back together ('lighter' makes the
  // feathered cuts sum to the original exactly), and each fin is moved on its own around the line it grows from
  function drawRealFish(g, rim, w, ph, sick) {
    const { im, cfg } = rim;
    if (cfg.single) {
      const IW = im.naturalWidth, IH = im.naturalHeight;
      if (!IW || !IH) return;
      const dw = w, dh = w * (IH / IW);
      const x0 = -dw * (cfg.ox ?? 0.50), y0 = -dh * (cfg.oy ?? 0.50);
      const fold = sick ? Math.min(1, 0.35 + (sick.sev || 0)) : 0, am = 1 - 0.72 * fold;
      const lf = cfg.longFin || null;
      const N = 20, uTail = lf ? lf.uTail : (cfg.uTail ?? 0.24);
      const kx = 1 - (lf ? 0.24 : 0.20) * am * (0.5 + 0.5 * Math.sin(ph)) - 0.08 * fold;
      const hingeX = x0 + uTail * dw;
      const xAt = (u) => (u < uTail ? hingeX - (hingeX - (x0 + u * dw)) * kx : x0 + u * dw);
      const headRecoil = 0.018 * am * dh * Math.sin(ph + 1.1);
      g.save();
      g.imageSmoothingQuality = 'high';
      if (sick) g.globalAlpha *= Math.max(0.65, 1 - 0.3 * (sick.sev || 0.5));
      for (let i = 0; i < N; i++) {
        const ua = i / N, ub = (i + 1) / N, uc = (ua + ub) / 2;
        const dx0 = xAt(ua), dx1 = xAt(ub), sw = (dx1 - dx0) + 0.32;
        const tTail = uc < uTail ? (uTail - uc) / uTail : 0;
        const tBody = Math.max(0, Math.min(1, (0.82 - uc) / 0.82));
        const dy = tTail > 0
          ? (lf ? 0.115 : 0.095) * am * dh * Math.pow(tTail, 1.35) * Math.sin(ph - 2.6 * tTail) + 0.022 * am * dh * Math.sin(ph - 1.4 * tBody)
          : 0.024 * am * dh * Math.pow(tBody, 1.4) * Math.sin(ph - 1.5 * tBody) + headRecoil * (1 - tBody);
        const sy = tTail > 0
          ? (1 - 0.24 * fold * tTail + (lf ? 0.13 : 0.11) * am * tTail * Math.sin(ph + 0.85))
          : (1 + 0.028 * am * Math.sin(ph - uc * 2.2) * (uc > 0.78 ? 0.35 : 1));
        const rh = dh * sy;
        const ry = y0 + (dh - rh) * 0.5 + dy;
        if (lf && uc >= uTail) {
          // 3-band 2D fin mesh: solid torso + independent silk-wave dorsal veil + flowing anal & dancing ventral/pelvic fins
          const { vTop, vBot, amp, pelvicU } = lf;
          // 1) middle torso core (anchored seamlessly to both upper & lower fin roots)
          g.drawImage(im, ua * IW, vTop * IH, (ub - ua) * IW + 0.35, (vBot - vTop) * IH + 0.35, dx0, ry + vTop * rh, sw, (vBot - vTop) * rh + 0.4);
          // 2) upper dorsal fin veil (0..vTop), skipped cleanly on dorsal-less species like Ranchu & Glass Catfish
          if (vTop > 0.01) {
            const dMask = uc < 0.76 ? Math.min(1, (0.76 - uc) / 0.12) : 0;
            const RD = 6;
            for (let k = 0; k < RD; k++) {
              const va = vTop * (k / RD), vb = vTop * ((k + 1) / RD), vm = (va + vb) / 2;
              const vf = (vTop - vm) / vTop;
              const wf = Math.pow(vf, 1.25) * dMask * am * amp;
              const fdx = dw * 0.068 * wf * (0.68 * Math.sin(ph - 0.85 - vf * 2.3 - (1 - uc) * 2.6) + 0.32 * Math.sin(ph * 2 - vf * 3.4));
              const fdy = dh * 0.026 * wf * Math.cos(ph - 0.65 - vf * 2.0 - (1 - uc) * 2.2) + dh * 0.06 * fold * vf * dMask;
              g.drawImage(im, ua * IW, va * IH, (ub - ua) * IW + 0.35, (vb - va) * IH + 0.35, dx0 + fdx, ry + va * rh + fdy, sw, (vb - va) * rh + 0.4);
            }
          }
          // 3) lower anal curtain + hanging ventral/pelvic fins (vBot..1), with extra independent rowing dance for pelvic fins
          if (vBot < 0.99) {
            const vMask = uc < 0.88 ? Math.min(1, (0.88 - uc) / 0.10) : 0;
            const pelv = uc > pelvicU ? Math.min(1, (uc - pelvicU) / 0.10) : 0;
            const RV = 8;
            for (let k = 0; k < RV; k++) {
              const va = vBot + (1 - vBot) * (k / RV), vb = vBot + (1 - vBot) * ((k + 1) / RV), vm = (va + vb) / 2;
              const vf = (vm - vBot) / (1 - vBot);
              const wf = Math.pow(vf, 1.18) * vMask * am * amp;
              const analDx = dw * 0.072 * wf * (0.65 * Math.sin(ph + 0.75 - vf * 2.5 - (1 - uc) * 2.8) + 0.35 * Math.sin(ph * 2 + 0.4 - vf * 3.6));
              const pelvDx = dw * 0.092 * wf * pelv * (0.55 * Math.sin(ph + 1.4 - vf * 1.9) + 0.45 * Math.sin(ph * 2 + 0.8 - vf * 2.4));
              const fdx = analDx * (1 - 0.45 * pelv) + pelvDx;
              const fdy = dh * wf * (0.028 * Math.cos(ph + 0.9 - vf * 2.1 - (1 - uc) * 2.2) + 0.026 * pelv * Math.cos(ph * 2 + 1.1 - vf * 2.3)) - dh * 0.05 * fold * vf * vMask;
              g.drawImage(im, ua * IW, va * IH, (ub - ua) * IW + 0.35, (vb - va) * IH + 0.35, dx0 + fdx, ry + va * rh + fdy, sw, (vb - va) * rh + 0.4);
            }
          }
        } else {
          g.drawImage(im, ua * IW, 0, (ub - ua) * IW + 0.35, IH, dx0, ry, sw, rh);
        }
      }
      g.restore();
      return;
    }
    const IW = im.naturalWidth, IH = im.naturalHeight / 5;
    // a sick fish clamps its fins: folded in, and only small tired movements
    const fold = sick ? Math.min(1, 0.35 + (sick.sev || 0)) : 0, am = 1 - 0.75 * fold;
    const h = w * IH / IW, x0 = -w * 0.54, y0 = -h / 2;
    const X = (u) => x0 + u * w, Y = (v) => y0 + v * h;
    const layer = (i, sx0, sx1, dx0, dx1, dy0, dh) => { if (sx1 > sx0 && dx1 > dx0) g.drawImage(im, sx0 * IW, i * IH, (sx1 - sx0) * IW, IH, dx0, dy0, dx1 - dx0, dh); };
    g.save();
    g.globalCompositeOperation = 'lighter';
    layer(0, 0, 1, X(0), X(1), y0, h);                                    // body
    // tail: sweeping toward / away from us shortens it, the rays fan open and close, a ripple runs to the edge
    const hx = X(cfg.tail), yc = Y(cfg.mid), N = Math.max(16, Math.min(48, Math.round(w * 0.12))), uEnd = cfg.tail + 0.04;
    const kx = 1 - 0.34 * am * (0.5 + 0.5 * Math.sin(ph)) - 0.12 * fold;
    const xAt = (u) => hx - (hx - X(u)) * kx;
    for (let i = 0; i < N; i++) {
      const ua = uEnd * i / N, ub = uEnd * (i + 1) / N, t = Math.max(0, Math.min(1, (cfg.tail - (ua + ub) / 2) / cfg.tail));
      const sy = 1 - 0.38 * fold * t + 0.2 * am * t * Math.sin(ph + 0.9);
      const dy = 0.09 * am * h * Math.pow(t, 1.3) * Math.sin(ph - 2.6 * t);
      layer(1, ua, ub, xAt(ua), xAt(ub), yc + (y0 - yc) * sy + dy, h * sy);
    }
    // dorsal and ventral fins: lift and lower from their base line, with a wave running back along them
    const finRow = (i, base, amp, lag, u0, u1, down) => {
      const [[ba, va], [bb, vb]] = base, M = 14;
      for (let j = 0; j < M; j++) {
        const ua = u0 + (u1 - u0) * j / M, ub = u0 + (u1 - u0) * (j + 1) / M, uc = (ua + ub) / 2;
        const s = (u1 - uc) / (u1 - u0);                                   // 0 at the front of the fin → 1 at the back
        const yb = Y(va + (vb - va) * (uc - ba) / (bb - ba));
        const sy = 1 - down * fold * (0.4 + 0.5 * s) + amp * am * (0.55 * Math.sin(ph + lag) + 0.45 * Math.sin(ph * 2 - 3.2 * s + lag));
        layer(i, ua, ub, X(ua), X(ub), yb + (y0 - yb) * sy, h * sy);
      }
    };
    const fa = cfg.amp ?? 1, dU = cfg.dU || [cfg.tail - 0.03, 0.64], vU = cfg.vU || [0.4, 0.76];
    finRow(2, cfg.dorsal, 0.24 * fa, 0.4, dU[0], dU[1], 0.75);   // a clamped dorsal folds down flat
    finRow(3, cfg.ventral, 0.22 * fa, 1.6, vU[0], vU[1], 0.35);
    // pectoral fin: quick little beats, turning and fanning about where it joins behind the gills
    const px = X(cfg.pect[0]), py = Y(cfg.pect[1]);
    g.globalCompositeOperation = 'source-over';                           // painted over the filled-in body
    g.translate(px, py); const pa = cfg.pAmp ?? 1; g.rotate(0.3 * pa * am * Math.sin(ph * 2)); g.scale(1 - 0.16 * pa + 0.16 * pa * am * Math.cos(ph * 2), 1); g.translate(-px, -py);
    layer(4, 0, 1, X(0), X(1), y0, h);
    g.restore();
  }
  function swimSprite(lookSp, len, S, frame, ent, sick) {
    const rim = realSprite(lookSp);
    const key = `${lookSp.id}|${lookSp._sex || ''}|${lookSp._plain ? 'p' : ''}|${lookSp._marks ? JSON.stringify(lookSp._marks) : ''}|${lookSp.color}|${Math.round(len * S / 2)}|${frame}|${sick ? ent.key + sick.t + Math.round(sick.sev * 4) : ''}${SJ.NATURAL ? '|nv' : ''}${rim ? '|real' : ''}${!rim && SWIM.idle > 0.5 ? '|h' : ''}`;
    let c = _swimCache.get(key);
    if (c) { c._at = performance.now(); _swimCache.delete(key); _swimCache.set(key, c); return c; }
    const OW = Math.max(8, Math.ceil(len * 2.2 * S)), OH = Math.max(8, Math.ceil(len * 2.4 * S));
    c = document.createElement('canvas'); c.width = OW; c.height = OH;
    const g = c.getContext('2d');
    g.setTransform(S, 0, 0, S, OW / 2, OH / 2);
    SWIM.warp = true;
    try {
      if (rim) drawRealFish(g, rim, len * (rim.cfg.scale ?? 1.08), (frame / SWIM_FRAMES) * Math.PI * 2, sick);   // nose at +len/2, like the drawn fish
      else drawFishIllustration(g, lookSp, len, len * 3, (frame / SWIM_FRAMES) * Math.PI * 2);
      if (sick) drawSickMarks(g, ent.key, len, sick);
    }
    finally { SWIM.warp = false; }
    if (SJ.NATURAL) {   // light from the surface: a lit back, a shaded belly, a soft sheen — over the animal's own colours
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop';
      const sh = g.createLinearGradient(0, OH * 0.3, 0, OH * 0.7);
      sh.addColorStop(0, 'rgba(255, 255, 255, 0.16)'); sh.addColorStop(0.45, 'rgba(255, 255, 255, 0)'); sh.addColorStop(0.62, 'rgba(0, 12, 30, 0)'); sh.addColorStop(1, 'rgba(0, 12, 30, 0.26)');
      g.fillStyle = sh; g.fillRect(0, 0, OW, OH);
      const sp = g.createRadialGradient(OW * 0.62, OH * 0.44, 0, OW * 0.62, OH * 0.44, OW * 0.22);
      sp.addColorStop(0, 'rgba(235, 250, 255, 0.14)'); sp.addColorStop(1, 'rgba(235, 250, 255, 0)');
      g.fillStyle = sp; g.fillRect(0, 0, OW, OH);
      g.restore();
    }
    c._at = performance.now(); _swimCache.set(key, c);
    while (_swimCache.size > 420) _swimCache.delete(_swimCache.keys().next().value);
    trimPaint(_swimCache, PAINT_KEEP_PX);
    return c;
  }
  // an animal that does not swim in strips (shrimp, snails, turtles …) and has no photo yet: its drawing, painted once
  function fishStandIn(ctx, sp, len, ent, sick) {
    if (!REAL_FX || !REAL_SPRITES[sp.id] || realSprite(sp)) return false;
    const m = ctx.getTransform(), S = Math.min(3, Math.max(1.25, Math.hypot(m.a, m.b))), c = swimSprite(sp, len, S, 0, ent, sick);
    ctx.drawImage(c, -c.width / S / 2, -c.height / S / 2, c.width / S, c.height / S);
    return true;
  }
  // lay the sprite down in strips displaced by the body wave (in the fish's own facing-right frame)
  function drawSwimming(ctx, ent, lookSp, len, st, sick) {
    const m = ctx.getTransform(); const S = Math.max(0.5, Math.hypot(m.a, m.b));
    const isReal = !!(REAL_FX && REAL_SPRITES[lookSp.id]);
    // supersample cached photoreal swim sprites (>=2x) so strip warping stays razor-crisp on both 1x and HiDPI screens
    const SS = isReal ? Math.min(3.5, Math.max(2.0, S * 1.45)) : Math.min(3.0, Math.max(1.25, S));
    const ph = ((ent.phase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const frame = Math.round(ph / (Math.PI * 2) * SWIM_FRAMES) % SWIM_FRAMES;
    SWIM.idle = Math.max(0, 1 - (ent._sn || 0) * 2) > 0.5 ? 1 : 0;   // two looks: hovering (fins up, pectorals rowing) and cruising (fins laid back)
    const spr = swimSprite(lookSp, len, SS, isReal && !realSprite(lookSp) ? 0 : frame, ent, sick);   // no photo yet: one drawn picture does for every beat
    const OW = spr.width, OH = spr.height, w = OW / SS, h = OH / SS;
    const isSingleReal = !!(isReal && REAL_SPRITES[lookSp.id]?.m?.single);
    const act = (isSingleReal ? 0.48 : 0.3) + (isSingleReal ? 0.72 : 0.7) * Math.min(1.4, ent._sn || 0);   // faster = bigger swings
    const amp = st.amp * len * act;
    const bend = ent._bend || 0;                                     // C-shape while turning
    const N = Math.max(6, Math.min(28, Math.round(OW / (isReal ? 5 : 4))));
    const head = 0.5 * len, span = len * 1.25;
    // a fish beats its tail sideways — towards and away from the viewer. From the side that shows as the back of the body
    // shortening and lengthening (each strip is drawn narrower the more it is turned), with only a slight rise and fall.
    // The stiff front (not turned at all) goes down as one piece.
    const LAT = 7.0, VERT = isSingleReal ? Math.max(st.vert ?? 0.3, 0.44) : (st.vert ?? 0.3), kk = Math.PI * 2 * st.k, den = 1 - st.start;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    // neighbouring strips that are turned about as much and sit at the same height go down as one piece
    let xr = w / 2, r1 = -1, r0 = 0, rW = 0, rQ = 0, rC = 0;
    const put = () => { if (r1 >= 0) { ctx.drawImage(spr, r0, 0, r1 - r0, OH, xr - rW - 0.28 / S, -h / 2 + rQ, rW + 0.28 / S, h); xr -= rW; r1 = -1; } };
    for (let i = N - 1; i >= 0; i--) {
      const sx0 = Math.floor(i * OW / N), sx1 = Math.floor((i + 1) * OW / N);
      const xl = -w / 2 + (sx0 + sx1) / 2 / SS;                      // strip centre, fish frame
      const t = Math.max(0, Math.min(1, (head - xl) / span));        // 0 at the nose → 1 at the tail tip
      const u = Math.max(0, (t - st.start) / den), e = Math.pow(u, st.pow), a = kk * t - ent.phase;
      const slope = (u > 0 ? LAT * amp / span * (st.pow * Math.pow(u, st.pow - 1) / den * Math.sin(a) + e * kk * Math.cos(a)) : 0) + bend * 0.5 * t;
      const sc = 1 / Math.sqrt(1 + slope * slope), cq = Math.round(sc * 20);
      const q = Math.round((VERT * amp * e * Math.sin(a) + bend * len * 0.16 * t * t) * S * 2) / (S * 2);
      if (r1 >= 0 && (cq !== rC || q !== rQ)) put();
      if (r1 < 0) { r1 = sx1; rW = 0; rQ = q; rC = cq; }
      r0 = sx0; rW += (sx1 - sx0) / SS * sc;
    }
    put();
  }

  function drawFishIllustration(ctx, sp, w, h, phase = 0) {
    if (REAL_FX && !sp._forceVec) {
      const set0 = REAL_SPRITES[sp.id];
      const cfg0 = set0 ? set0[(sp._sex === 'f' || sp._plain) ? 'f' : 'm'] : null;
      if (!phase && cfg0 && !cfg0.single && cfg0.thumbUrl) {
        const tim = realImg(cfg0.thumbUrl);
        if (tim && tim.naturalWidth && tim.naturalHeight) {
          const sc = Math.min((w * (cfg0.scale ?? 1.05)) / tim.naturalWidth, (h * 0.94) / tim.naturalHeight);
          const dw = tim.naturalWidth * sc, dh = tim.naturalHeight * sc;
          ctx.save(); ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(tim, -dw / 2, -dh / 2, dw, dh);
          ctx.restore();
          return;
        }
      }
      const rim = realSprite(sp);
      if (rim && rim.cfg.single && rim.im.naturalWidth && rim.im.naturalHeight) {
        const IW = rim.im.naturalWidth, IH = rim.im.naturalHeight;
        const sc = Math.min((w * (rim.cfg.scale ?? 1.08)) / IW, (h * 0.94) / IH);
        const dw = IW * sc, dh = IH * sc;
        const shape = sp.shape || 'tetra';
        ctx.save();
        ctx.imageSmoothingQuality = 'high';
        if (phase) {
          if (shape === 'turtle') {
            // underwater glide bob + pitch; upper carapace stays firm while lower webbed limbs row smoothly
            const bob = Math.sin(phase * 1.1) * dh * 0.045;
            ctx.translate(0, bob);
            ctx.rotate(Math.sin(phase * 0.9) * 0.045);
            const splitV = 0.56;
            ctx.drawImage(rim.im, 0, 0, IW, IH * splitV, -dw / 2, -dh / 2, dw, dh * splitV + 0.6);
            const R = 8;
            for (let k = 0; k < R; k++) {
              const va = splitV + (1 - splitV) * (k / R), vb = splitV + (1 - splitV) * ((k + 1) / R), vf = (k + 0.5) / R;
              const strokeX = Math.sin(phase * 1.6 - vf * 1.4) * dw * 0.075 * vf;
              const strokeY = Math.cos(phase * 1.6 - vf * 1.2) * dh * 0.025 * vf;
              ctx.drawImage(rim.im, 0, va * IH, IW, (vb - va) * IH + 0.6, -dw / 2 + strokeX, -dh / 2 + va * dh + strokeY, dw, (vb - va) * dh + 0.6);
            }
          } else if (shape === 'stingray') {
            // mesmerizing traveling pectoral disc wave from nose to whip tail
            const M = 18;
            for (let i = 0; i < M; i++) {
              const ua = i / M, ub = (i + 1) / M, uc = (ua + ub) / 2;
              const tBack = 1 - uc;
              const dy = Math.sin(phase * 2.1 - tBack * 5.2) * dh * (0.07 + 0.07 * tBack);
              const sy = 1 + 0.07 * Math.cos(phase * 2.1 - tBack * 4.2);
              const rh = dh * sy;
              ctx.drawImage(rim.im, ua * IW, 0, (ub - ua) * IW + 0.6, IH, -dw / 2 + ua * dw, -rh / 2 + dy, (ub - ua) * dw + 0.5, rh);
            }
          } else if (shape === 'axolotl') {
            // salamander tail wave + delicate external gill flutter near the head
            const M = 18;
            for (let i = 0; i < M; i++) {
              const ua = i / M, ub = (i + 1) / M, uc = (ua + ub) / 2;
              const tTail = uc < 0.50 ? (0.50 - uc) / 0.50 : 0;
              const isGill = uc > 0.64 && uc < 0.84;
              const dy = tTail > 0 ? Math.sin(phase * 1.85 - tTail * 3.1) * dh * 0.14 * Math.pow(tTail, 1.3) : 0;
              const sy = isGill ? (1 + 0.055 * Math.sin(phase * 2.8)) : (1 + 0.03 * tTail * Math.sin(phase * 1.85));
              const rh = dh * sy;
              ctx.drawImage(rim.im, ua * IW, 0, (ub - ua) * IW + 0.6, IH, -dw / 2 + ua * dw, -rh / 2 + dy, (ub - ua) * dw + 0.5, rh);
            }
          } else if (shape === 'shrimp' || shape === 'crayfish') {
            // foraging bob + tail fan flutter + delicate front antennae quiver
            ctx.translate(0, Math.sin(phase * 1.5) * dh * 0.035);
            ctx.rotate(Math.sin(phase * 1.2) * 0.035);
            const M = 14;
            for (let i = 0; i < M; i++) {
              const ua = i / M, ub = (i + 1) / M, uc = (ua + ub) / 2;
              let dy = 0, sy = 1;
              if (uc > 0.72) {
                const ta = (uc - 0.72) / 0.28;
                dy = Math.sin(phase * 3.8 + ta * 3.2) * dh * 0.055 * ta;
              } else if (uc < 0.30) {
                const tt = (0.30 - uc) / 0.30;
                dy = Math.sin(phase * 2.3 - tt * 2.4) * dh * 0.065 * tt;
              } else {
                sy = 1 + 0.03 * Math.sin(phase * 3.2 + uc * 8);
              }
              const rh = dh * sy;
              ctx.drawImage(rim.im, ua * IW, 0, (ub - ua) * IW + 0.6, IH, -dw / 2 + ua * dw, -rh / 2 + dy, (ub - ua) * dw + 0.5, rh);
            }
          } else if (shape === 'snail') {
            if (sp.id === 'sh_kr_mussel') {
              const p = 1 + 0.012 * Math.sin(phase * 0.9);
              ctx.scale(p, 2 - p);
              ctx.drawImage(rim.im, 0, 0, IW, IH, -dw / 2, -dh / 2, dw, dh);
            } else {
              // subtle foot-glide stretch + front tentacle sway
              const stretch = 1 + 0.028 * Math.sin(phase * 1.35);
              ctx.scale(stretch, 1 / Math.sqrt(stretch));
              const M = 10;
              for (let i = 0; i < M; i++) {
                const ua = i / M, ub = (i + 1) / M, uc = (ua + ub) / 2;
                const dy = uc > 0.74 ? Math.sin(phase * 2.4 + uc * 5) * dh * 0.04 * ((uc - 0.74) / 0.26) : 0;
                ctx.drawImage(rim.im, ua * IW, 0, (ub - ua) * IW + 0.6, IH, -dw / 2 + ua * dw, -dh / 2 + dy, (ub - ua) * dw + 0.5, dh);
              }
            }
          } else if (shape === 'eel') {
            // full-body serpentine S-wave undulation for kuhli loach / eels
            const M = 20;
            for (let i = 0; i < M; i++) {
              const ua = i / M, ub = (i + 1) / M, uc = (ua + ub) / 2;
              const tBack = 1 - uc;
              const dy = Math.sin(phase * 2.2 - tBack * 6.5) * dh * (0.08 + 0.34 * Math.pow(tBack, 1.2));
              ctx.drawImage(rim.im, ua * IW, 0, (ub - ua) * IW + 0.6, IH, -dw / 2 + ua * dw, -dh / 2 + dy, (ub - ua) * dw + 0.5, dh);
            }
          } else {
            ctx.drawImage(rim.im, 0, 0, IW, IH, -dw / 2, -dh / 2, dw, dh);
          }
        } else {
          ctx.drawImage(rim.im, 0, 0, IW, IH, -dw / 2, -dh / 2, dw, dh);
        }
        ctx.restore();
        return;
      }
    }
    const shape = sp.shape || 'tetra';
    ctx.save();
    if (shape === 'turtle') drawTurtle(ctx, sp, w, h, phase);
    else if (shape === 'shrimp' || shape === 'crayfish') drawCrustacean(ctx, sp, w, h, phase);
    else if (shape === 'snail') drawSnail(ctx, sp, w, h, phase);
    else if (shape === 'axolotl') drawAxolotl(ctx, sp, w, h, phase);
    else if (shape === 'angel') drawAngelfish(ctx, sp, w, h, phase);
    else if (shape === 'eel') drawEelLoach(ctx, sp, w, h, phase);
    else if (shape === 'pleco') drawSuckerCat(ctx, sp, w, h, phase);
    else if (shape === 'stingray') drawStingray(ctx, sp, w, h, phase);
    else drawBonyFish(ctx, sp, w, h, phase);
    ctx.restore();
  }

  // freshwater stingray, side view: a flat disc with a rippling edge, eye bumps on top, orange ocelli and a whip tail
  function drawStingray(ctx, sp, w, h, phase) {
    // seen a little from above, so the round disc and its spots read in a side-view tank
    const L = Math.max(6, Math.min(w / 1.6, h / 0.6));
    const body = sp.color || '#6b4a2e', spot = sp.finColor || '#f59e0b';
    const R = 0.5 * L, ry = 0.15 * L, rip = Math.sin(phase) * 0.012 * L;
    ctx.translate(0.25 * L, 0);
    // tail with its barb
    ctx.strokeStyle = shade(body, -0.25, 0.95); ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(1, 0.035 * L); ctx.beginPath(); ctx.moveTo(-0.42 * L, 0.02 * L); ctx.quadraticCurveTo(-0.75 * L, 0.04 * L + rip, -1.05 * L, 0.0); ctx.stroke();
    ctx.lineWidth = Math.max(0.7, 0.012 * L); ctx.beginPath(); ctx.moveTo(-0.66 * L, 0.03 * L); ctx.lineTo(-0.8 * L, -0.01 * L); ctx.stroke();
    // pale underside rim
    ctx.fillStyle = '#efe6d8';
    ctx.beginPath(); ctx.ellipse(0, 0.035 * L, R, ry * 0.9, 0, 0, Math.PI * 2); ctx.fill();
    // top of the disc with a rippling edge
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2; const wob = 1 + Math.sin(a * 6 + phase * 2) * 0.012; const x = Math.cos(a) * R * wob, y = Math.sin(a) * ry * wob; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.closePath();
    const g = ctx.createRadialGradient(-0.05 * L, -0.03 * L, 0.05 * L, 0, 0, R);
    g.addColorStop(0, shade(body, 0.18)); g.addColorStop(1, shade(body, -0.15));
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = shade(body, -0.45, 0.7); ctx.lineWidth = Math.max(0.5, L * 0.006); ctx.stroke();
    // orange ocelli with dark rings ("motoro" eyespots)
    const pts = [[-0.3, -0.3], [-0.15, 0.35], [0.0, -0.45], [0.12, 0.2], [0.28, -0.25], [-0.36, 0.15], [0.32, 0.4], [-0.05, 0.05], [0.18, -0.6], [-0.22, -0.65]];
    pts.forEach(([u, v]) => { const x = u * R * 1.5, y = v * ry; ctx.fillStyle = 'rgba(25, 15, 8, 0.8)'; ctx.beginPath(); ctx.ellipse(x, y, 0.04 * L, 0.018 * L, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = spot; ctx.beginPath(); ctx.ellipse(x, y, 0.026 * L, 0.011 * L, 0, 0, Math.PI * 2); ctx.fill(); });
    // eyes near the front
    drawFishEye(ctx, 0.3 * L, -0.06 * L, Math.max(0.8, L * 0.018), shade(body, 0.3));
    drawFishEye(ctx, 0.36 * L, 0.0, Math.max(0.8, L * 0.016), shade(body, 0.3));
  }

  // look: 'fierce' (small pupil under a slanted lid), 'stern' (a light brow), 'gentle' (wide pupil, big highlight)
  function drawFishEye(ctx, x, y, r, ring, look, lid, upper) {
    const pr = look === 'fierce' ? 0.46 : (look === 'stern' ? 0.56 : (look === 'gentle' ? 0.72 : 0.64));
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = ring;
    ctx.fill();
    if (upper) { ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fillStyle = upper; ctx.fill(); }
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

  const NO_TRAITS = {};
  // marks on the head and flank that belong to one species (drawn clipped to the body)
  function drawFishFaceMarks(ctx, sp, tr, g) {
    const { L, D, pd, nx, pX, noseY, lw } = g;
    const body = sp.color || '#94a3b8';
    if (tr.snout) {   // a coloured snout
      const sg = ctx.createRadialGradient(nx, noseY, 0, nx, noseY, 0.13 * L);
      sg.addColorStop(0, tr.snout); sg.addColorStop(0.6, tr.snout); sg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save(); ctx.globalAlpha *= 0.85; ctx.fillStyle = sg; ctx.fillRect(nx - 0.14 * L, -D, 0.14 * L, D * 2); ctx.restore();
    }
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
      ctx.beginPath(); ctx.ellipse(0.2 * L, -D * 0.02, 0.04 * L, D * 0.11, 0, 0, Math.PI * 2); ctx.fillStyle = tr.gillSpot; ctx.fill();
      ctx.beginPath(); ctx.ellipse(0.2 * L, -D * 0.02, 0.024 * L, D * 0.065, 0, 0, Math.PI * 2); ctx.fillStyle = '#0b1220'; ctx.fill();
    }
    if (tr.ocellus) {   // an eyespot at the base of the tail
      const x = pX + 0.075 * L, y = -pd * 0.12;
      ctx.beginPath(); ctx.arc(x, y, 0.055 * L, 0, Math.PI * 2); ctx.fillStyle = tr.ocellus; ctx.fill();
      ctx.beginPath(); ctx.arc(x, y, 0.034 * L, 0, Math.PI * 2); ctx.fillStyle = '#0c0a09'; ctx.fill();
    }
  }
  function drawBonyFish(ctx, sp, w, h, phase) {
    const prof = sp._prof || (sp.prof ? Object.assign({}, FISH_PROFILES[sp.shape], sp.prof) : null) || FISH_PROFILES[sp.shape] || FISH_PROFILES.tetra;
    const tailH = { halfmoon: 2.6, delta: 1.9, twin: 1.7, sword: 1.2 }[prof.tail] || 1.0;
    const finExt = 1 + (prof.dorsal || 0) * 0.95 + (prof.anal || 0) * 0.85;
    const yExt = prof.depth * Math.max(finExt, tailH + 0.1) * (prof.skirt ? 1.15 : 1) + (prof.feelers ? 0.25 : 0);
    const xExt = 1 + prof.tailLen * (prof.tail === 'sword' ? 2.0 : prof.tail === 'lyre' ? 1.3 : 1.08) + (prof.barbels === 'long' ? 0.12 : 0);
    const L = Math.max(4, Math.min(w / xExt, h / yExt));
    const D = prof.depth * L;
    const pd = D * (prof.depth > 0.7 ? 0.2 : 0.34);
    const nx = 0.5 * L, pX = -0.5 * L;
    const b = prof.belly || 1;
    const body = sp.color || '#94a3b8';
    const fin = sp.finColor || body;
    const detail = L >= 26;
    const rnd = seededRandom(sp.id);
    const sway = Math.sin(phase) * (SWIM.warp ? 0.05 : 0.16);
    const lw = Math.max(0.5, L * 0.012);
    ctx.translate((prof.tailLen * L) / 2, ((prof.dorsal || 0) * 0.95 - (prof.anal || 0) * 0.85) * D * 0.5);   // centre the whole outline: a tall dorsal fin pushes the body down, not up

    const peakX = prof.bigHead ? 0.2 * L : (prof.peakFwd ? 0.12 * L : 0.05 * L);
    const noseY = prof.snoutDown ? D * 0.26 : D * 0.06;
    const pt = Math.max(0, Math.min(1, sp._snout ?? FISH_SNOUT[sp.id] ?? FISH_SNOUT_BY_SHAPE[sp.shape] ?? 0));   // 0 = round head, 1 = long pointed snout
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(nx, noseY);
      const hp = prof.hump ? 0.62 : 0.5;   // ryukin: the back rises steeply behind the head
      ctx.bezierCurveTo(nx - (prof.snoutDown ? 0.06 * L : 0) - pt * 0.075 * L, noseY * pt * 0.2 - D * (prof.fore ?? (prof.hump ? 0.5 : 0.3)) * (1 - 0.08 * pt), peakX + 0.26 * L, -D * hp, peakX, -D * hp);
      ctx.bezierCurveTo(peakX - 0.26 * L, -D * hp, pX + 0.14 * L, -pd * 0.6, pX, -pd / 2);
      ctx.lineTo(pX, pd / 2);
      if (prof.flatBelly) {
        ctx.bezierCurveTo(pX + 0.2 * L, pd * 0.7, -0.1 * L, D * 0.44, 0.15 * L, D * 0.44);
        ctx.quadraticCurveTo(nx - (0.04 + 0.05 * pt) * L, D * 0.44 - (D * 0.44 - noseY) * 0.22 * pt, nx, noseY);
      } else {
        ctx.bezierCurveTo(pX + 0.14 * L, pd * 0.6, -0.12 * L, D * 0.5 * b, 0.08 * L, D * 0.5 * b);
        ctx.bezierCurveTo(0.3 * L, D * 0.5 * b, nx - pt * 0.07 * L, D * 0.32 - (D * 0.32 - noseY) * 0.28 * pt, nx, noseY);
      }
      ctx.closePath();
    };
    const tr = sp.tr || NO_TRAITS;
    const finOf = (k) => (tr.fins && tr.fins[k]) || fin;   // a species may colour each fin separately
    const finStyle = (a = 0.78, c = fin) => tr.clearFins ? mixColor('#dbe4ee', body, 0.12, a * 0.7) : mixColor(c, body, 0.12, a);   // clearFins: glassy, colourless fins (neon tetras and their kin)
    const finOutline = () => { if (!tr.clearFins) return; ctx.strokeStyle = 'rgba(100, 116, 139, 0.45)'; ctx.lineWidth = Math.max(0.4, lw * 0.55); ctx.stroke(); };   // a glassy fin needs an outline to read as a fin
    const fillFin = (a, c) => { ctx.fillStyle = finStyle(a, c); ctx.fill(); finOutline(); };
    const rayStyle = () => tr.clearFins ? 'rgba(100, 116, 139, 0.22)' : null;
    // a coloured band along the free edge of the fin just filled
    const finEdge = (c, wd, keep) => { ctx.save(); ctx.clip(); if (keep) { const p = new Path2D(); keep(p); ctx.clip(p); } ctx.strokeStyle = c; ctx.lineWidth = wd * 2; ctx.stroke(); ctx.restore(); };
    // fin rays showing through the membrane (clipped to the fin just filled)
    const finRays = (dir) => {
      ctx.save(); ctx.clip();
      ctx.strokeStyle = rayStyle() || shade(fin, -0.4, 0.35); ctx.lineWidth = Math.max(0.4, lw * 0.5);
      for (let k = 0; k < 9; k++) { const x0 = 0.2 * L - k * 0.075 * L; ctx.beginPath(); ctx.moveTo(x0, dir * D * 0.4); ctx.lineTo(x0 - 0.16 * L, dir * D * 1.6); ctx.stroke(); }
      ctx.restore();
    };
    const pattern = sp._plain ? '' : (sp._pat ?? FISH_PATTERN[sp.id] ?? FISH_PATTERN_BY_SHAPE[sp.shape] ?? '');   // female & young guppies have no male spots

    // ---- tail (behind body) ----
    ctx.save();
    ctx.translate(pX + 0.02 * L, 0);
    ctx.rotate(sway);
    const TL = prof.tailLen * L;
    const H = D * tailH;
    const tg = ctx.createLinearGradient(0, 0, -TL * 1.1, 0);
    tg.addColorStop(0, finStyle(0.92, finOf('tail')));
    tg.addColorStop(1, finStyle(tr.tailEdge ? 0.82 : 0.5, finOf('tail')));
    ctx.fillStyle = tg;
    ctx.beginPath();
    if (prof.tail === 'round') {
      ctx.moveTo(0, -pd * 0.45);
      ctx.bezierCurveTo(-TL * 0.5, -H * 0.5, -TL * 1.05, -H * 0.42, -TL * 1.05, 0);
      ctx.bezierCurveTo(-TL * 1.05, H * 0.42, -TL * 0.5, H * 0.5, 0, pd * 0.45);
    } else if (prof.tail === 'delta') {
      ctx.moveTo(0, -pd * 0.45);
      ctx.lineTo(-TL, -H * 0.5);
      ctx.quadraticCurveTo(-TL * 1.12, 0, -TL, H * 0.5);
      ctx.lineTo(0, pd * 0.45);
    } else if (prof.tail === 'halfmoon') {
      ctx.moveTo(0, -pd * 0.5);
      ctx.bezierCurveTo(-TL * 0.25, -H * 0.52, -TL * 0.85, -H * 0.56, -TL, -H * 0.3);
      ctx.quadraticCurveTo(-TL * 1.14, 0, -TL, H * 0.3);
      ctx.bezierCurveTo(-TL * 0.85, H * 0.56, -TL * 0.25, H * 0.52, 0, pd * 0.5);
    } else if (prof.tail === 'spade') {   // a pointed, spear-shaped tail
      ctx.moveTo(0, -pd * 0.45);
      ctx.bezierCurveTo(-TL * 0.4, -H * 0.6, -TL * 0.8, -H * 0.3, -TL * 1.12, 0);
      ctx.bezierCurveTo(-TL * 0.8, H * 0.3, -TL * 0.4, H * 0.6, 0, pd * 0.45);
    } else if (prof.tail === 'lyre') {   // squared tail whose top and bottom rays run out into points
      ctx.moveTo(0, -pd * 0.45);
      ctx.bezierCurveTo(-TL * 0.4, -H * 0.5, -TL * 0.9, -H * 0.48, -TL * 1.25, -H * 0.55);
      ctx.quadraticCurveTo(-TL * 0.9, -H * 0.28, -TL * 0.9, 0);
      ctx.quadraticCurveTo(-TL * 0.9, H * 0.28, -TL * 1.25, H * 0.55);
      ctx.bezierCurveTo(-TL * 0.9, H * 0.48, -TL * 0.4, H * 0.5, 0, pd * 0.45);
    } else if (prof.tail === 'twin') {
      ctx.moveTo(0, -pd * 0.4);
      ctx.bezierCurveTo(-TL * 0.4, -H * 0.6, -TL * 1.1, -H * 0.55, -TL, -H * 0.12);
      ctx.quadraticCurveTo(-TL * 0.7, 0, -TL, H * 0.12);
      ctx.bezierCurveTo(-TL * 1.1, H * 0.55, -TL * 0.4, H * 0.6, 0, pd * 0.4);
    } else {
      ctx.moveTo(0, -pd * 0.45);
      ctx.quadraticCurveTo(-TL * 0.4, -H * 0.3, -TL, -H * 0.5);
      ctx.quadraticCurveTo(-TL * 0.5, 0, -TL, H * 0.5);
      ctx.quadraticCurveTo(-TL * 0.4, H * 0.3, 0, pd * 0.45);
    }
    ctx.closePath();
    ctx.fill(); finOutline();
    ctx.save();
    if (tr.tailEdge) finEdge(tr.tailEdge, TL * 0.07 * (tr.tailEdgeW || 1), (p) => p.rect(-TL * 3, -H * 2, TL * 2.45, H * 4));   // only the trailing edge
    ctx.clip();   // spots and fin rays stay inside the tail outline (females and young have a shorter, rounder tail)
    if (tr.tailSpots && sp._sex !== 'f') {
      ctx.fillStyle = tr.tailSpots;
      for (let c = 0; c < 3; c++) for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.ellipse(-TL * (0.3 + c * 0.24), k * H * 0.15 * (0.6 + c * 0.2), TL * 0.07, H * 0.04, 0, 0, Math.PI * 2); ctx.fill(); }
    }
    if (tr.tailStreak) { ctx.fillStyle = tr.tailStreak; ctx.beginPath(); ctx.moveTo(TL * 0.05, -pd * 0.13); ctx.lineTo(-TL * 0.62, 0); ctx.lineTo(TL * 0.05, pd * 0.13); ctx.closePath(); ctx.fill(); }   // bitterlings: a coloured streak through the middle of a pale tail
    if (tr.lobeStreaks) { ctx.strokeStyle = tr.lobeStreaks; ctx.lineWidth = Math.max(0.7, H * 0.07); ctx.lineCap = 'round';
      [-1, 1].forEach(sg => { ctx.beginPath(); ctx.moveTo(-TL * 0.08, sg * pd * 0.2); ctx.lineTo(-TL * 0.9, sg * H * 0.36); ctx.stroke(); }); }
    if (tr.tailBands) { ctx.strokeStyle = 'rgba(28, 25, 23, 0.88)'; ctx.lineWidth = TL * 0.085 * (tr.tailBandW || 1); ctx.lineJoin = 'round';
      const gap = tr.tailBands > 3 ? 0.18 : tr.tailBands < 3 ? 0.36 : 0.25;
      for (let c = 0; c < tr.tailBands; c++) { const x = -TL * (0.3 + c * gap); ctx.beginPath(); ctx.moveTo(x - TL * 0.14, -H * 0.55); ctx.lineTo(x, 0); ctx.lineTo(x - TL * 0.14, H * 0.55); ctx.stroke(); } }
    if (tr.finDots) { ctx.fillStyle = 'rgba(28, 25, 23, 0.75)'; for (let c = 0; c < 4; c++) for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.arc(-TL * (0.2 + c * 0.2), k * H * 0.15 * (0.7 + c * 0.12), Math.max(0.5, L * 0.008), 0, Math.PI * 2); ctx.fill(); } }
    if (tr.finEye) {   // kribensis: a gold-ringed eyespot in the upper tail
      ctx.beginPath(); ctx.arc(-TL * 0.5, -H * 0.24, TL * 0.13, 0, Math.PI * 2); ctx.fillStyle = '#fbbf24'; ctx.fill();
      ctx.beginPath(); ctx.arc(-TL * 0.5, -H * 0.24, TL * 0.075, 0, Math.PI * 2); ctx.fillStyle = '#0c0a09'; ctx.fill();
    }
    if (pattern === 'hockey') {   // penguin tetra: the body line carries on down the lower lobe, widening toward its tip
      ctx.fillStyle = 'rgba(10, 10, 15, 0.92)';
      ctx.beginPath(); ctx.moveTo(TL * 0.1, -D * 0.02); ctx.lineTo(TL * 0.1, D * 0.14); ctx.lineTo(-TL * 1.02, H * 0.56); ctx.lineTo(-TL * 1.02, H * 0.2); ctx.closePath(); ctx.fill();
    }
    if (pattern === 'rummy') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      [-1, 0, 1].forEach(k => {
        ctx.beginPath();
        ctx.moveTo(0, k * pd * 0.3 - pd * 0.06);
        ctx.lineTo(-TL * 0.95, k * H * 0.34 - H * 0.06);
        ctx.lineTo(-TL * 0.95, k * H * 0.34 + H * 0.06);
        ctx.lineTo(0, k * pd * 0.3 + pd * 0.06);
        ctx.fill();
      });
    }
    if (tr.tailRims) {   // Endler's: orange bands with black edging along the top and bottom of a clear tail
      ctx.fillStyle = tr.tailRims; ctx.fillRect(-TL * 1.3, -H, TL * 1.4, H * 0.7); ctx.fillRect(-TL * 1.3, H * 0.3, TL * 1.4, H * 0.7);
      ctx.fillStyle = 'rgba(17, 24, 39, 0.85)'; ctx.fillRect(-TL * 1.3, -H * 0.31, TL * 1.4, H * 0.07); ctx.fillRect(-TL * 1.3, H * 0.24, TL * 1.4, H * 0.07);
    }
    if (sp.shape === 'guppy' && detail && sp.id !== 'kr_medaka' && !tr.tailRims) {
      const tl = sp.tail || 'grass';
      if (tl === 'grass' || tl === 'leopard') {          // grass: fine speckles; leopard: bold dark spots
        const big = tl === 'leopard';
        for (let k = 0; k < (big ? 12 : 22); k++) {
          ctx.beginPath();
          ctx.arc(-TL * (0.2 + rnd() * 0.75), (rnd() - 0.5) * H * 0.8, Math.max(0.6, L * (big ? 0.03 : 0.013)), 0, Math.PI * 2);
          ctx.fillStyle = big ? 'rgba(30, 20, 10, 0.75)' : (k % 2 ? shade(fin, -0.45, 0.7) : 'rgba(15, 23, 42, 0.5)');
          ctx.fill();
        }
      } else if (tl === 'mosaic') {                      // mosaic: dark net over the base of the tail
        ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
        for (let k = 0; k < 10; k++) { ctx.beginPath(); ctx.ellipse(-TL * (0.15 + rnd() * 0.5), (rnd() - 0.5) * H * 0.6, TL * 0.09, H * 0.06, rnd() * 3, 0, Math.PI * 2); ctx.fill(); }
      } else if (tl === 'cobra') {                       // cobra: wavy stripes across the tail
        ctx.strokeStyle = 'rgba(20, 40, 12, 0.65)'; ctx.lineWidth = Math.max(0.7, L * 0.015);
        for (let k = 0; k < 6; k++) { const x0 = -TL * (0.15 + k * 0.14); ctx.beginPath(); for (let t = 0; t <= 6; t++) { const y = -H * 0.5 + t * H / 6, x = x0 + Math.sin(t + k) * TL * 0.03; if (t) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); }
      }
      // 'solid': one clean colour
    }
    if (detail) {
      ctx.strokeStyle = rayStyle() || shade(fin, -0.35, 0.32);
      ctx.lineWidth = lw * 0.6;
      for (let k = -4; k <= 4; k++) {
        ctx.beginPath();
        ctx.moveTo(0, k * pd * 0.08);
        ctx.lineTo(-TL * 0.95, (k / 4) * H * 0.42);
        ctx.stroke();
      }
    }
    ctx.restore();
    if (prof.tail === 'sword') {
      ctx.beginPath();
      ctx.moveTo(-TL * 0.3, pd * 0.35);
      ctx.lineTo(-TL * 2.0, H * 0.42);
      ctx.lineTo(-TL * 0.6, H * 0.5);
      ctx.closePath();
      ctx.fillStyle = finStyle(0.92);
      ctx.fill();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.lineWidth = lw * 1.3;
      ctx.beginPath();
      ctx.moveTo(-TL * 0.55, H * 0.49);
      ctx.lineTo(-TL * 2.0, H * 0.43);
      ctx.stroke();
    }
    ctx.restore();

    // ---- dorsal / anal / pelvic fins ---- (their tips ripple a little behind the tail beat)
    const rip = Math.sin(phase - 0.9) * 0.05;
    // while swimming: the fins sway behind the tail beat, stand up while the fish hovers and lie back when it speeds up
    // (a still picture — guide, thumbnails — keeps them fully raised)
    const finIdle = SWIM.warp ? (SWIM.idle ? 1 : 0) : 1;
    const finSh = SWIM.warp ? Math.sin(phase - 0.9) * (0.08 + 0.07 * finIdle) : rip * 0.6;
    const finUp = SWIM.warp ? 0.8 + 0.2 * finIdle + 0.035 * Math.sin(phase * 2 + 0.5) : 1;
    ctx.save(); ctx.transform(1, 0, finSh, finUp, finSh * D * 0.47, -(1 - finUp) * D * 0.47);
    ctx.beginPath();
    if (prof.dorsalLong) {
      const ds = prof.dorsalStart != null ? prof.dorsalStart * L : prof.finsBack ? -0.14 * L : 0.18 * L;   // arowana: dorsal and anal start far back, near the tail
      ctx.moveTo(ds, -D * (prof.finsBack ? 0.42 : 0.47));
      if (prof.dorsalEnd != null) {   // a low fin on a long base that stops well before the tail; its base is hidden under the body
        const de = prof.dorsalEnd * L, top = -D * (0.5 + prof.dorsal);
        ctx.bezierCurveTo(ds - 0.05 * L, top, ds - 0.1 * L, top * 1.02, (ds + de) / 2, top);
        ctx.bezierCurveTo(de + 0.06 * L, top * 0.99, de - 0.02 * L, top * 0.9, de - 0.035 * L, -D * (0.5 + prof.dorsal * 0.5));
        ctx.lineTo(de + 0.05 * L, 0); ctx.lineTo(ds - 0.04 * L, 0);
      } else if (prof.finsBack) ctx.bezierCurveTo(ds - 0.12 * L, -D * (0.5 + prof.dorsal * 0.3), pX + 0.14 * L, -D * (0.5 + prof.dorsal * 1.05), pX + 0.01 * L, -pd * 0.5 - D * prof.dorsal * 0.8);   // arowana: a low ribbon, tallest at its rear end next to the tail
      else if (prof.trail) { ctx.bezierCurveTo(ds - 0.12 * L, -D * (0.5 + prof.dorsal * 0.6), Math.min(-0.3 * L, ds - 0.2 * L), -D * (0.5 + prof.dorsal * 1.0), pX - prof.trail * L, -pd * 0.5 - D * prof.dorsal * 1.05); ctx.quadraticCurveTo(pX - prof.trail * 0.3 * L, -pd * 0.55, pX, -pd * 0.5); }   // paradise fish: rising to a long pointed rear tip that trails over the tail
      else ctx.bezierCurveTo(ds - 0.12 * L, -D * (0.5 + prof.dorsal), Math.min(-0.3 * L, ds - 0.2 * L), -D * (0.5 + prof.dorsal * 1.05), pX - (sp.shape === 'betta' ? 0.14 * L : 0), -pd * 0.5 - D * prof.dorsal * 0.35);
      if (prof.dorsalEnd == null) ctx.lineTo(pX + 0.06 * L, -pd * 0.55);
    } else if (prof.twoDorsal) {
      ctx.moveTo(0.12 * L, -D * 0.48);
      ctx.quadraticCurveTo(0.04 * L, -D * (0.5 + prof.dorsal), -0.04 * L, -D * 0.47);
      if (prof.dorsal2Long) { ctx.moveTo(-0.06 * L, -D * 0.46); ctx.bezierCurveTo(-0.1 * L, -D * (0.5 + prof.dorsal * 0.85), pX + 0.12 * L, -D * (0.5 + prof.dorsal * 0.95), pX + 0.03 * L, -pd * 0.5 - D * prof.dorsal * 0.5); ctx.lineTo(pX + 0.06 * L, -pd * 0.5); }   // rainbowfish: long-based, low, reaching toward the tail
      else { ctx.moveTo(-0.08 * L, -D * 0.45);
      ctx.quadraticCurveTo(-0.2 * L, -D * (0.5 + prof.dorsal * 0.9), -0.3 * L, -D * 0.36); }
    } else if (prof.dorsal > 0) {
      const dx = prof.dorsalDx != null ? prof.dorsalDx * L : prof.dorsalBack ? -0.24 * L : 0, dw = prof.dorsalW ?? 1;   // medaka: a small dorsal fin far back on a flat back
      ctx.moveTo(0.14 * dw * L + dx, -D * 0.48);
      ctx.quadraticCurveTo(0.02 * dw * L + dx, -D * (0.5 + prof.dorsal * 1.05), -0.11 * dw * L + dx, -D * (0.5 + prof.dorsal));
      ctx.lineTo(-0.16 * dw * L + dx, -D * 0.44);
    }
    ctx.closePath();
    fillFin(tr.fins ? 0.8 : 0.62, finOf('dorsal'));
    if (tr.dorsalEdge) finEdge(tr.dorsalEdge, D * 0.045 * (tr.dorsalEdgeW || 1), prof.dorsalLong && prof.dorsalEnd != null ? (p) => p.rect(-L, -D * 4, L * 2, D * 4 - D * 0.56) : (p) => { const m = D * 0.2; p.moveTo(0.4 * L, -D * 0.47 - m); p.lineTo(pX - 0.4 * L, -pd * 0.55 - m); p.lineTo(pX - 0.4 * L, -D * 4); p.lineTo(0.4 * L, -D * 4); p.closePath(); });   // not along the base
    if (tr.dorsalSpot || tr.dorsalTip) {
      const dxx = prof.dorsalLong ? -0.1 * L : (prof.dorsalBack ? -0.24 * L : 0), hh = D * prof.dorsal;
      ctx.save(); ctx.clip();
      if (tr.dorsalSpot) { ctx.beginPath(); ctx.ellipse(-0.02 * L + dxx, -D * 0.5 - hh * 0.5, 0.075 * L, hh * 0.3, -0.5, 0, Math.PI * 2); ctx.fillStyle = tr.dorsalSpot === true ? 'rgba(10, 10, 15, 0.88)' : tr.dorsalSpot; ctx.fill(); }
      if (tr.dorsalTip) { ctx.fillStyle = tr.dorsalTip; ctx.fillRect(-L, -D * 0.5 - hh * 2, L * 2, hh * 2 - hh * 0.74); }
      ctx.restore();
    }
    if (tr.finPearls) { const hh = D * prof.dorsal; ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
      for (let r = 0; r < 3; r++) for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.arc(0.1 * L - k * 0.04 * L - r * 0.015 * L, -D * 0.5 - hh * (0.18 + 0.27 * r), Math.max(0.5, L * 0.006), 0, Math.PI * 2); ctx.fill(); }
      ctx.restore(); }
    if (tr.finBlotch && sp._sex !== 'f') {
      const hh = D * prof.dorsal; ctx.save(); ctx.clip(); ctx.fillStyle = tr.finBlotch;
      for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.ellipse(0.02 * L - k * 0.068 * L, -D * 0.5 - hh * (0.3 + (k % 2) * 0.22), 0.016 * L, hh * 0.13, -0.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    if (tr.finBands || tr.finDots) {
      const hh = D * prof.dorsal; ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(28, 25, 23, 0.8)';
      for (let r = 0; r < (tr.finBands || 0); r++) { const bw = hh * 0.14 * (tr.finBandW || 1); ctx.fillRect(-L, -D * 0.5 - hh * (0.38 + 0.36 * r) - bw / 2, L * 2, bw); }
      if (tr.finDots) for (let r = 0; r < 3; r++) for (let k = 0; k < 9; k++) { ctx.beginPath(); ctx.arc(0.16 * L - k * 0.05 * L - r * 0.02 * L, -D * 0.5 - hh * (0.2 + 0.28 * r), Math.max(0.5, L * 0.007), 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    if (detail) finRays(-1);
    if (tr.spiny || tr.crest) {
      const ds = 0.18 * L, top = -D * (0.5 + prof.dorsal);
      ctx.strokeStyle = shade(finOf('dorsal'), -0.4, 0.7); ctx.lineWidth = Math.max(0.5, lw * 0.8); ctx.lineCap = 'round';
      // hard spines: each one ends just under the fin's own edge (they used to follow a fixed list of heights and poked out of the membrane)
      const edgeY = (x) => {   // height of the long dorsal fin's upper edge at x
        if (!prof.dorsalLong || prof.dorsalEnd != null) return null;
        const s0 = prof.dorsalStart != null ? prof.dorsalStart * L : prof.finsBack ? -0.14 * L : 0.18 * L;
        const X = [s0, s0 - 0.12 * L, Math.min(-0.3 * L, s0 - 0.2 * L), pX - (sp.shape === 'betta' ? 0.14 * L : 0)], Y = [-D * 0.47, top, -D * (0.5 + prof.dorsal * 1.05), -pd * 0.5 - D * prof.dorsal * 0.35];
        const bz = (P, t) => { const u = 1 - t; return u * u * u * P[0] + 3 * u * u * t * P[1] + 3 * u * t * t * P[2] + t * t * t * P[3]; };
        let lo = 0, hi = 1; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (bz(X, m) > x) lo = m; else hi = m; }
        return bz(Y, (lo + hi) / 2);
      };
      if (tr.spiny) for (let k = 0; k < 7; k++) {
        const x0 = ds - 0.035 * L - k * 0.045 * L, x1 = x0 - 0.035 * L, up = [0.34, 0.52, 0.66, 0.76, 0.84, 0.88, 0.9][k], base = -D * 0.46;
        const ey = edgeY(x1), y1 = ey == null ? -D * 0.5 + (top + D * 0.5) * up : base + (ey - base) * 0.9;
        if (y1 > base - D * 0.03) continue;   // no room yet at the very front of the fin
        ctx.beginPath(); ctx.moveTo(x0, base); ctx.lineTo(x1, y1); ctx.stroke();
      }
      for (let k = 0; k < (sp._sex === 'f' ? 0 : (tr.crest || 0)); k++) {   // long front rays held up like a crest
        const x0 = ds - 0.02 * L - k * 0.04 * L, len = (tr.crestLen || 0.92) + (tr.crest >= 3 ? 0.22 : 0) - k * 0.1;
        ctx.beginPath(); ctx.moveTo(x0, -D * 0.47); ctx.lineTo(x0 - 0.035 * L, -D * 0.47); ctx.lineTo(x0 - 0.06 * L, -D * 0.5 + (top + D * 0.5) * len); ctx.closePath();
        ctx.fillStyle = finStyle(0.9, k === 0 && tr.crest < 3 ? '#1f2937' : finOf('dorsal')); ctx.fill(); ctx.save(); ctx.lineWidth = Math.max(0.4, lw * 0.4); ctx.globalAlpha = 0.6; ctx.stroke(); ctx.restore();
      }
    }
    ctx.restore();

    { const aSh = SWIM.warp ? -Math.sin(phase - 1.4) * (0.08 + 0.07 * finIdle) : -rip * 0.6, aUp = SWIM.warp ? 0.82 + 0.18 * finIdle + 0.035 * Math.sin(phase * 2 + 1.6) : 1;
      ctx.save(); ctx.transform(1, 0, aSh, aUp, -aSh * D * 0.47 * b, (1 - aUp) * D * 0.47 * b); }
    ctx.beginPath();
    if (prof.analLong) {
      const as = prof.analStart != null ? prof.analStart * L : prof.finsBack ? 0.04 * L : 0.14 * L;
      ctx.moveTo(as, D * 0.47 * b);
      if (prof.analEnd != null) {
        const ae = prof.analEnd * L, bot = D * (0.5 * b + prof.anal);
        ctx.bezierCurveTo(as - 0.05 * L, bot, as - 0.1 * L, bot * 1.02, (as + ae) / 2, bot);
        ctx.bezierCurveTo(ae + 0.06 * L, bot * 0.99, ae - 0.02 * L, bot * 0.9, ae - 0.035 * L, D * (0.5 * b + prof.anal * 0.5));
        ctx.lineTo(ae + 0.05 * L, 0); ctx.lineTo(as - 0.04 * L, 0);
      } else if (prof.finsBack) ctx.bezierCurveTo(as - 0.16 * L, D * (0.5 + prof.anal * 0.3), pX + 0.16 * L, D * (0.5 + prof.anal * 1.05), pX + 0.01 * L, pd * 0.5 + D * prof.anal * 0.8);
      else if (prof.trail) { ctx.bezierCurveTo(as - 0.14 * L, D * (0.5 + prof.anal * 0.6), Math.min(-0.3 * L, as - 0.2 * L), D * (0.5 + prof.anal * 1.0), pX - prof.trail * L, pd * 0.5 + D * prof.anal * 1.05); ctx.quadraticCurveTo(pX - prof.trail * 0.3 * L, pd * 0.55, pX, pd * 0.5); }
      else ctx.bezierCurveTo(as - 0.14 * L, D * (0.5 + prof.anal), Math.min(-0.3 * L, as - 0.2 * L), D * (0.5 + prof.anal * 1.05), pX - (sp.shape === 'betta' ? 0.14 * L : 0), pd * 0.5 + D * prof.anal * 0.4);
      if (prof.analEnd == null) ctx.lineTo(pX + 0.05 * L, pd * 0.55);
    } else if (prof.anal > 0 && !sp._marks?.gono) {
      const ax = (prof.analDx || 0) * L, aw = prof.analW ?? 1;   // puffers: a small anal fin far back, under the dorsal
      ctx.moveTo(-0.02 * L * aw + ax, D * 0.47 * b);
      ctx.quadraticCurveTo(-0.1 * L * aw + ax, D * (0.5 + prof.anal), -0.22 * L * aw + ax, D * (0.48 + prof.anal * 0.9));
      ctx.lineTo(Math.max(pX + 0.12 * L, -0.24 * L * aw + ax), pd * 0.6);
    }
    ctx.closePath();
    fillFin(tr.fins ? 0.78 : 0.6, finOf('anal'));
    if (tr.analEdge) finEdge(tr.analEdge, D * 0.042, (p) => p.rect(-L, D * (0.5 * b + (prof.analEnd != null ? 0.06 : 0.1)), L * 2, D * 4));
    if (detail) finRays(1);
    if (tr.eggSpots && sp._sex !== 'f' && !prof.analLong) {   // mbuna males: yellow egg spots on the anal fin
      for (let k = 0; k < 3; k++) {
        ctx.beginPath(); ctx.arc(-0.12 * L - k * 0.04 * L, D * (0.5 * b + prof.anal * (0.42 + k * 0.07)), Math.max(0.6, L * 0.014), 0, Math.PI * 2);
        ctx.fillStyle = '#fde047'; ctx.fill(); ctx.strokeStyle = 'rgba(15, 23, 42, 0.6)'; ctx.lineWidth = Math.max(0.3, lw * 0.4); ctx.stroke();
      }
    }
    ctx.restore();

    ctx.save();
    if (SWIM.warp) { ctx.translate(0.11 * L, D * 0.45 * b); ctx.rotate((1 - finIdle) * 0.28 + Math.sin(phase * 2 + 1.2) * (0.08 + 0.14 * finIdle)); ctx.translate(-0.11 * L, -D * 0.45 * b); }   // pelvic fins flutter; folded back at speed
    if (!prof.noPelvic) {
    ctx.beginPath();
    if (prof.longPelvic) {   // bettas: long narrow ventral fins hanging under the chest
      ctx.moveTo(0.22 * L, D * 0.44 * b);
      ctx.quadraticCurveTo(0.12 * L, D * (0.5 * b + 0.5), 0.0 * L, D * (0.5 * b + 1.0));
      ctx.quadraticCurveTo(0.1 * L, D * (0.5 * b + 0.3), 0.15 * L, D * 0.46 * b);
    } else {
    ctx.moveTo(0.18 * L, D * 0.44 * b);
    ctx.lineTo(0.06 * L, D * (0.5 * b + 0.32));
    ctx.lineTo(0.03 * L, D * 0.46 * b); }
    ctx.closePath();
    fillFin(0.7, finOf('pelvic')); }
    ctx.restore();
    if (sp.threads && sp._sex !== 'f') {   // threadfin rainbow: thread-like rays trailing from dorsal and anal fins
      ctx.strokeStyle = finStyle(0.9); ctx.lineWidth = Math.max(0.6, lw * 0.8);
      [[-0.1, -1], [-0.16, -1], [-0.12, 1], [-0.2, 1]].forEach(([x0, dir], i) => { ctx.beginPath(); ctx.moveTo(x0 * L, dir * D * (0.5 + (dir < 0 ? prof.dorsal : prof.anal) * 0.8)); ctx.quadraticCurveTo((x0 - 0.2) * L, dir * D * (0.9 + 0.15 * i), (x0 - 0.42) * L, dir * D * (0.75 + Math.sin(phase + i) * 0.08)); ctx.stroke(); });
    }
    if (prof.feelers) {
      ctx.strokeStyle = finStyle(0.85);
      ctx.lineWidth = lw * 1.1;
      ctx.beginPath();
      ctx.moveTo(0.16 * L, D * 0.45);
      ctx.quadraticCurveTo(-0.05 * L, D * 0.95 + Math.sin(phase) * D * 0.05, -0.42 * L, D * 0.85);
      ctx.stroke();
    }
    if (prof.adipose) {
      ctx.beginPath();
      ctx.ellipse(pX + 0.12 * L, -pd * 0.66, 0.035 * L, 0.018 * L, -0.3, 0, Math.PI * 2);
      fillFin(0.85);
    }
    if (prof.skirt) {
      ctx.save();
      ctx.scale(1.06, 1.14);
      bodyPath();
      const sg = ctx.createRadialGradient(0, 0, D * 0.3, 0, 0, D * 0.6);
      sg.addColorStop(0, finStyle(0.95));
      sg.addColorStop(1, mixColor(fin, '#0f172a', 0.2, 0.85));
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.restore();
    }

    // ---- body ----
    if (prof.kok) {   // flowerhorn: the big nuchal hump rising out of the forehead (drawn first, the body overlaps its base)
      ctx.beginPath(); ctx.ellipse(0.27 * L, -D * 0.42, 0.17 * L, D * 0.3, -0.3, 0, Math.PI * 2);
      ctx.fillStyle = shade(body, -0.05); ctx.fill();
      ctx.strokeStyle = shade(body, -0.5, 0.45); ctx.lineWidth = lw; ctx.stroke();
    }
    const ga0 = ctx.globalAlpha;
    if (sp.glass) ctx.globalAlpha = ga0 * 0.38;   // glass catfish: a see-through body
    bodyPath();
    const g = ctx.createLinearGradient(0, -D / 2, 0, D / 2);
    g.addColorStop(0, shade(body, -0.34));
    g.addColorStop(0.38, body);
    g.addColorStop(0.78, shade(body, 0.22));
    g.addColorStop(1, shade(body, 0.5));
    ctx.fillStyle = g;
    ctx.fill();

    ctx.save();
    bodyPath();
    ctx.clip();
    drawFishPattern(ctx, sp, pattern, { L, D, pd, nx, pX, rnd, detail, lw });
    if (tr.caudalSpot) { ctx.beginPath(); ctx.arc(pX + 0.025 * L, -pd * 0.2, Math.max(0.7, L * 0.016), 0, Math.PI * 2); ctx.fillStyle = 'rgba(10, 10, 15, 0.9)'; ctx.fill(); }   // small black spot at the upper base of the tail
    if (tr.shoulderBar) { ctx.fillStyle = 'rgba(28, 25, 23, 0.45)'; ctx.beginPath(); ctx.ellipse(0.2 * L, -D * 0.04, 0.014 * L, D * 0.26, 0.1, 0, Math.PI * 2); ctx.fill(); }   // dark bar just behind the gill cover
    if (sp.tr) drawFishFaceMarks(ctx, sp, tr, { L, D, pd, nx, pX, noseY, lw, detail });
    if (detail) {
      const s = Math.max(2.2, L * 0.05);
      ctx.strokeStyle = prof.armored ? shade(body, -0.45, 0.18) : 'rgba(255, 255, 255, 0.09)';
      ctx.lineWidth = lw * 0.6;
      if (prof.armored) {
        for (let x = 0.24 * L; x > pX; x -= s * 1.1) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x + s * 0.45, -D * 0.5);
          ctx.moveTo(x, 0);
          ctx.lineTo(x + s * 0.45, D * 0.5);
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(0.3 * L, 0);
        ctx.lineTo(pX, 0);
        ctx.stroke();
      } else if (sp.shape !== 'puffer' && sp.shape !== 'discus') {
        let row = 0;
        for (let y = -D * 0.5; y < D * 0.5; y += s * 0.8, row++) {
          for (let x = pX + s; x < 0.28 * L; x += s) {
            ctx.beginPath();
            ctx.arc(x + (row % 2) * s * 0.5, y, s * 0.55, Math.PI / 2, Math.PI * 1.5);
            ctx.stroke();
          }
        }
      }
    }
    const sh = ctx.createLinearGradient(0, -D * 0.5, 0, D * 0.15);
    sh.addColorStop(0, 'rgba(255, 255, 255, 0)');
    sh.addColorStop(0.6, 'rgba(255, 255, 255, 0.16)');
    sh.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sh;
    ctx.fillRect(pX, -D * 0.5, L, D * 0.65);
    ctx.restore();

    bodyPath();
    ctx.strokeStyle = shade(body, -0.5, 0.45);
    ctx.lineWidth = lw;
    ctx.stroke();
    if (sp._marks) drawSexMarks(ctx, sp._marks, { L, D, b, lw, bodyPath, fin, body });

    if (sp.glass) {
      ctx.globalAlpha = ga0;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.85)'; ctx.lineWidth = Math.max(0.6, lw);
      ctx.beginPath(); ctx.moveTo(0.22 * L, -D * 0.02); ctx.lineTo(pX + 0.02 * L, 0); ctx.stroke();   // spine
      ctx.lineWidth = Math.max(0.4, lw * 0.55);
      for (let k = 0; k < 14; k++) { const x = 0.16 * L - k * 0.045 * L; ctx.beginPath(); ctx.moveTo(x, -D * 0.02); ctx.lineTo(x - 0.03 * L, -D * 0.26); ctx.moveTo(x, 0); ctx.lineTo(x - 0.03 * L, D * 0.24); ctx.stroke(); }
      ctx.fillStyle = 'rgba(226, 232, 240, 0.95)'; ctx.beginPath(); ctx.ellipse(0.27 * L, D * 0.08, 0.08 * L, D * 0.18, 0, 0, Math.PI * 2); ctx.fill();   // silvery organ sac behind the head
    }
    // ---- head details ----
    if (prof.wen) {
      ctx.fillStyle = mixColor('#f97316', '#dc2626', 0.45, 0.95);
      for (let k = 0; k < 9; k++) {
        ctx.beginPath();
        ctx.arc(0.28 * L + (rnd() - 0.4) * 0.18 * L, -D * 0.36 + (rnd() - 0.5) * D * 0.25, 0.045 * L, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.strokeStyle = shade(body, -0.45, 0.55);
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(0.28 * L, -D * 0.32);
    ctx.quadraticCurveTo(0.2 * L, 0, 0.28 * L, D * 0.34 * b);
    ctx.stroke();
    if (SWIM.warp) {   // breathing: the gill cover lifts and a dark slit opens behind it
      const g = (0.5 + 0.5 * Math.sin(phase * 2 + 0.6)) * 0.02 * L;
      if (g > 0.002 * L) {
        ctx.beginPath(); ctx.moveTo(0.28 * L, -D * 0.3); ctx.quadraticCurveTo(0.2 * L, 0, 0.28 * L, D * 0.32 * b); ctx.quadraticCurveTo(0.2 * L - g, 0, 0.28 * L, -D * 0.3); ctx.closePath();
        ctx.fillStyle = 'rgba(90, 20, 24, 0.5)'; ctx.fill();
      }
    }
    if (detail) {
      ctx.save();
      ctx.translate(0.22 * L, D * 0.12);
      if (SWIM.warp) { ctx.rotate(0.3 + 0.32 * finIdle + Math.sin(phase * 2) * (0.1 + 0.42 * finIdle)); ctx.scale(1 - 0.22 * finIdle * (0.5 + 0.5 * Math.cos(phase * 2)), 1); }   // hovering: wide rowing strokes that fan toward the viewer; cruising: held close, small beats
      else ctx.rotate(0.5 + Math.sin(phase * 2) * 0.2);
      ctx.beginPath();
      if (sp.dumbo) ctx.ellipse(-0.1 * L, 0.01 * L, 0.14 * L, 0.065 * L, 0, 0, Math.PI * 2);   // dumbo ear: big pectoral fins
      else ctx.ellipse(-0.06 * L, 0, 0.08 * L, 0.035 * L, 0, 0, Math.PI * 2);
      ctx.fillStyle = finStyle(sp.dumbo ? 0.7 : (tr.fins && tr.fins.pec ? 0.85 : 0.45), finOf('pec'));
      ctx.fill();
      ctx.restore();
    }
    // eye size follows the height of the head, not the length of the body: a low-bodied fish (loach, gudgeon, catfish) has a small eye
    const er = Math.max(0.9, L * Math.min(0.037, prof.depth * 0.15 + 0.004) * (prof.bigEye ? 1.5 : 1) * (tr.eyeScale || 1));
    // the eye stays inside the head: measure the forehead line above it and the throat line below it, slide the eye back
    // along a long snout until the head is tall enough to hold it, then keep it clear of both lines
    let ex = (tr.eyeX || (prof.bigHead ? 0.34 : 0.37)) * L - pt * 0.012 * L;
    let ey = -D * (tr.eyeY || (prof.eyeTop ? 0.32 : (prof.armored || prof.flatBelly ? 0.2 : (prof.depth > 0.7 ? 0.05 : 0.1))));
    {
      const hp = prof.hump ? 0.62 : 0.5, bz = (t, a0, a1, a2, a3) => { const u = 1 - t; return u * u * u * a0 + 3 * u * u * t * a1 + 3 * u * t * t * a2 + t * t * t * a3; };
      const T = [nx, noseY, nx - (prof.snoutDown ? 0.06 * L : 0) - pt * 0.075 * L, noseY * pt * 0.2 - D * (prof.fore ?? (prof.hump ? 0.5 : 0.3)) * (1 - 0.08 * pt), peakX + 0.26 * L, -D * hp, peakX, -D * hp];
      const qx = nx - (0.04 + 0.05 * pt) * L, qy = D * 0.44 - (D * 0.44 - noseY) * 0.22 * pt;   // flat belly: a quadratic, written as a cubic
      const B = prof.flatBelly
        ? [nx, noseY, nx + (qx - nx) * 2 / 3, noseY + (qy - noseY) * 2 / 3, 0.15 * L + (qx - 0.15 * L) * 2 / 3, D * 0.44 + (qy - D * 0.44) * 2 / 3, 0.15 * L, D * 0.44]
        : [nx, noseY, nx - pt * 0.07 * L, D * 0.32 - (D * 0.32 - noseY) * 0.28 * pt, 0.3 * L, D * 0.5 * b, 0.08 * L, D * 0.5 * b];
      const edge = (C, xq) => { let best = 1e9, yq = C[7]; for (let k = 0; k <= 40; k++) { const t = k / 40, bx = bz(t, C[0], C[2], C[4], C[6]); if (Math.abs(bx - xq) < best) { best = Math.abs(bx - xq); yq = bz(t, C[1], C[3], C[5], C[7]); } } return yq; };
      const span = (x) => [Math.max(edge(T, x - er), edge(T, x), edge(T, x + er)), Math.min(edge(B, x - er), edge(B, x), edge(B, x + er))];
      let [top, bot] = span(ex);
      if (pt > 0) for (let k = 0; k < 4 && bot - top < er * 2.9; k++) { ex -= 0.008 * L; [top, bot] = span(ex); }
      if (!(prof.eyeTop && pt === 0)) { const high = prof.flatBelly || prof.snoutDown;   // bottom-dwellers carry the eye at the very top of the head
      const lo = top + er * (high ? 0.55 : 1.2),   // …and it may bulge a little above the outline
      hi = bot - er * 1.2; if (pt > 0) { const want = high ? lo : top + (bot - top) * 0.3, k = high ? 1 : Math.min(1, pt * 2); ey = ey * (1 - k) + want * k; } ey = hi < lo ? (top + bot) / 2 : Math.min(hi, Math.max(lo, ey)); }
      if (window.__eyeDbg) window.__eyeDbg[sp.id] = Math.min(ey - er - top, bot - ey - er) / er;   // test hook: clearance between the eye and the head outline, in eye radii
    }
    const ring = tr.iris || (sp.id === 'tr_rummynose' || sp.id === 'tr_cardinal' ? '#ef4444' : (sp.id === 'tr_blueeye' ? '#38bdf8' : mixColor(body, '#e7e5e4', 0.6)));
    drawFishEye(ctx, ex, ey, er, sp.redEye ? '#fecdd3' : ring, sp.redEye ? '' : tr.eye, shade(body, -0.42), tr.upperIris);
    if (sp.redEye) { ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(ex + er * 0.08, ey, er * 0.6, 0, Math.PI * 2); ctx.fill(); }   // albino: red eye
    ctx.strokeStyle = shade(body, -0.55, 0.7);
    ctx.lineWidth = lw;
    if (tr.jaw === 'under') {   // the lower jaw juts out past the snout, the gape runs back under the eye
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
      [[-0.03, -0.03], [-0.038, 0.07]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.ellipse(nx + dx * L + (tr.jaw === 'under' && dy > 0 ? 0.03 * L : 0), noseY + D * dy, 0.026 * L, Math.max(0.6, D * 0.045), -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
    }
    if (tr.beak) {   // puffer: a small pale beak
      ctx.beginPath(); ctx.ellipse(nx - 0.012 * L, noseY + D * 0.03, 0.022 * L, D * 0.07, 0, 0, Math.PI * 2); ctx.fillStyle = '#f8fafc'; ctx.fill(); ctx.stroke();
    }
    ctx.beginPath();
    if (tr.jaw === 'under') { ctx.moveTo(nx + 0.005 * L, noseY - D * 0.01); ctx.lineTo(nx - 0.13 * L, noseY + D * 0.14); }
    else if (prof.upMouth) { ctx.moveTo(nx, noseY - D * 0.02); ctx.lineTo(nx - L * (prof.bigMouth ? 0.16 : 0.06), noseY - D * (prof.bigMouth ? 0.2 : 0.1)); }   // mouth opening upward
    else { ctx.moveTo(nx, noseY + D * 0.02); ctx.lineTo(nx - L * (prof.bigMouth ? 0.12 : 0.05), noseY + D * (prof.bigMouth ? 0.1 : 0.05)); }
    ctx.stroke();
    if (prof.barbels === 'chin') {   // arowana: a pair of barbels at the tip of the lower jaw, pointing forward and up
      ctx.strokeStyle = shade(body, -0.1, 0.9); ctx.lineWidth = Math.max(0.6, lw * 0.9);
      [0, 0.04].forEach(dy => { ctx.beginPath(); ctx.moveTo(nx - L * 0.012, noseY + D * (0.03 + dy)); ctx.quadraticCurveTo(nx + L * 0.03, noseY + D * (0.04 + dy), nx + L * 0.065, noseY - D * (0.06 - dy)); ctx.stroke(); });
    } else if (prof.barbels) {
      const long = prof.barbels === 'long';
      ctx.strokeStyle = tr.barbelColor || shade(body, 0.35, 0.85);
      ctx.lineWidth = lw * 0.8;
      const bl = prof.barbelLen ?? 1;
      const pairs = prof.barbels === 'many' ? [[-0.02, 0.05], [0.07, 0.055], [0.16, 0.05]] : long ? [[0.0, 0.42], [0.1, 0.28]] : [[0.02, 0.05], [0.12, 0.04]];
      ctx.lineCap = 'round';
      pairs.forEach(([dy, len], i) => {
        ctx.beginPath();
        ctx.moveTo(nx - L * (long ? 0.02 : 0.015 + i * 0.012), noseY + D * dy);
        if (long) ctx.quadraticCurveTo(nx + L * len * 0.6, noseY + D * (dy + 0.25), nx + L * len * 0.3, noseY + D * (dy + 0.6));
        else ctx.quadraticCurveTo(nx + L * len * bl * 0.45, noseY + D * dy + L * len * bl * 0.25, nx + L * len * bl * (0.45 - i * 0.2), noseY + D * dy + L * len * bl * 0.85);   // short, slanting down and a little forward
        ctx.stroke();
      });
    }
    if (sp.id === 'tr_ancistrus' && detail) {
      ctx.strokeStyle = shade(body, -0.2, 0.9);
      ctx.lineWidth = lw * 0.8;
      for (let k = 0; k < 6; k++) {
        const bx = nx - L * 0.04 - k * L * 0.025;
        const by = -D * 0.12 - k * D * 0.035;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + L * 0.03, by - L * 0.05);
        ctx.stroke();
      }
    }
  }

  function drawFishPattern(ctx, sp, pat, g) {
    const { L, D, pd, nx, pX, rnd } = g;
    const body = sp.color || '#94a3b8';
    const pa = String(pat || '').split(':'); pat = pa[0];   // "name:arg:arg" — a pattern may carry numbers
    const blob = (x, y, rx, ry, rot, fill) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.3, rx), Math.max(0.3, ry), rot, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); };
    const rect = (x0, x1, y0, y1, fill) => { ctx.fillStyle = fill; ctx.fillRect(Math.min(x0, x1), y0, Math.abs(x1 - x0), y1 - y0); };
    const dots = (n, fill, rMin, rMax, yMin = -0.5, yMax = 0.5) => {
      for (let i = 0; i < n; i++) {
        ctx.beginPath();
        ctx.arc(pX + rnd() * L * 0.85, D * (yMin + rnd() * (yMax - yMin)), L * (rMin + rnd() * (rMax - rMin)), 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
      }
    };
    const bars = (xs, width, fill) => xs.forEach(x => rect(x * L - width * L / 2, x * L + width * L / 2, -D, D, fill));
    const glowBand = (x0, x1, y0, y1, c0, c1) => {
      const gr = ctx.createLinearGradient(x0, 0, x1, 0);
      gr.addColorStop(0, c0);
      gr.addColorStop(1, c1);
      ctx.save();
      if (g.detail) { ctx.shadowColor = c0; ctx.shadowBlur = L * 0.06; }
      rect(x0, x1, y0, y1, gr);
      ctx.restore();
    };
    switch (pat) {
      case 'neon':
        rect(0.05 * L, pX, D * 0.04, D * 0.6, 'rgba(239, 68, 68, 0.92)');
        glowBand(0.4 * L, pX + 0.1 * L, -D * 0.14, D * 0.03, '#22d3ee', '#3b82f6');
        break;
      case 'cardinal':
        rect(0.42 * L, pX, D * 0.02, D * 0.6, 'rgba(220, 38, 38, 0.95)');
        glowBand(0.42 * L, pX + 0.05 * L, -D * 0.15, D * 0.03, '#22d3ee', '#2563eb');
        break;
      case 'greenneon':
        glowBand(0.4 * L, pX + 0.08 * L, -D * 0.15, D * 0.02, '#5eead4', '#0ea5e9');
        break;
      case 'blackneon':
        rect(0.38 * L, pX, -D * 0.14, -D * 0.07, 'rgba(248, 250, 252, 0.85)');
        rect(0.38 * L, pX, -D * 0.07, D * 0.09, 'rgba(15, 23, 42, 0.9)');
        break;
      case 'rummy': {
        const rg = ctx.createRadialGradient(0.42 * L, 0, 0, 0.42 * L, 0, 0.24 * L);
        rg.addColorStop(0, 'rgba(220, 38, 38, 0.95)');
        rg.addColorStop(1, 'rgba(220, 38, 38, 0)');
        rect(nx, 0.1 * L, -D, D, rg);
        break;
      }
      case 'harlequin':   // the black wedge: upright front edge under the dorsal fin, tapering to a point at the tail base
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.beginPath();
        ctx.moveTo(0.0, -D * 0.24);
        ctx.quadraticCurveTo(-0.25 * L, -D * 0.12, pX + 0.01 * L, -D * 0.01);
        ctx.lineTo(pX + 0.01 * L, D * 0.03);
        ctx.quadraticCurveTo(-0.22 * L, D * 0.2, -0.02 * L, D * 0.2);
        ctx.closePath();
        ctx.fill();
        break;
      case 'onespot':   // a single black spot on the rear of the side
        blob(pX + 0.2 * L, D * 0.02, L * 0.035, L * 0.035, 0, 'rgba(10, 10, 15, 0.88)');
        break;
      case 'sparkle':   // sparkling gourami: a broken dark line and turquoise spangles
        for (let i = 0; i < 9; i++) blob(0.3 * L - i * 0.085 * L, D * 0.02, L * 0.028, D * 0.06, 0, 'rgba(90, 46, 36, 0.8)');
        dots(26, 'rgba(79, 208, 216, 0.9)', 0.006, 0.012, -0.4, 0.4);
        break;
      case 'yoyo': {   // dark Y and O shapes side by side, joined along the ridge of the back
        rect(0.36 * L, pX, -D, -D * 0.33, 'rgba(60, 58, 54, 0.85)');
        ctx.strokeStyle = 'rgba(60, 58, 54, 0.88)'; ctx.lineWidth = Math.max(0.8, L * 0.026); ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) { const x = 0.3 * L - i * 0.145 * L; ctx.beginPath();
          if (i % 2) ctx.ellipse(x, -D * 0.04, L * 0.035, D * 0.26, 0, 0, Math.PI * 2);
          else { ctx.moveTo(x + 0.04 * L, -D * 0.5); ctx.lineTo(x, -D * 0.1); ctx.lineTo(x - 0.04 * L, -D * 0.5); ctx.moveTo(x, -D * 0.1); ctx.lineTo(x, D * 0.3); }
          ctx.stroke(); }
        break; }
      case 'chain':   // dwarf chain loach: dark back and mid-side line joined by short links, pale windows between; plain belly
        rect(nx, pX, -D, -D * 0.3, 'rgba(43, 38, 34, 0.9)');
        rect(nx, pX, -D * 0.02, D * 0.1, 'rgba(43, 38, 34, 0.9)');
        for (let i = 0; i < 9; i++) rect(0.36 * L - i * 0.1 * L, 0.36 * L - i * 0.1 * L - 0.03 * L, -D * 0.32, 0, 'rgba(43, 38, 34, 0.9)');
        break;
      case 'pygmy':   // pygmy cory: a bold black line from snout to tail ending in a spot, a thin one lower down
        rect(nx, pX, -D * 0.09, D * 0.07, 'rgba(22, 22, 22, 0.9)');
        blob(pX + 0.03 * L, -D * 0.01, 0.035 * L, D * 0.13, 0, 'rgba(22, 22, 22, 0.9)');
        rect(0.1 * L, pX + 0.1 * L, D * 0.24, D * 0.27, 'rgba(10, 10, 15, 0.6)');
        break;
      case 'zebra':
        for (let k = 0; k < 4; k++) rect(nx, pX, -D * 0.27 + k * D * 0.15, -D * 0.2 + k * D * 0.15, 'rgba(29, 78, 216, 0.85)');
        break;
      case 'tiger':
        bars([0.37, 0.12, -0.13], 0.07, 'rgba(10, 10, 15, 0.92)');
        rect(pX + 0.08 * L, pX - 0.02 * L, -D, D, 'rgba(10, 10, 15, 0.92)');
        break;
      case 'clown':
        bars([0.36, 0.03, -0.33], 0.13, 'rgba(15, 15, 18, 0.92)');
        break;
      case 'mickey':
        ctx.fillStyle = 'rgba(10, 10, 15, 0.9)';
        [[pX + 0.1 * L, 0, 0.07], [pX + 0.04 * L, -D * 0.22, 0.045], [pX + 0.04 * L, D * 0.22, 0.045]].forEach(([x, y, r]) => {
          ctx.beginPath();
          ctx.arc(x, y, r * L, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      case 'panda':
        ctx.fillStyle = 'rgba(15, 15, 18, 0.9)';
        ctx.beginPath(); ctx.arc(0.36 * L, -D * 0.18, 0.09 * L, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0.0, -D * 0.45, 0.13 * L, D * 0.22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(pX + 0.04 * L, 0, 0.06 * L, 0, Math.PI * 2); ctx.fill();
        break;
      case 'spots_light':
        dots(30, 'rgba(248, 250, 252, 0.75)', 0.008, 0.018);
        break;
      case 'pearl':
        dots(45, 'rgba(248, 250, 252, 0.8)', 0.007, 0.016);
        rect(0.3 * L, pX, -D * 0.02, D * 0.04, 'rgba(31, 41, 55, 0.7)');
        break;
      case 'glowline':
        glowBand(0.42 * L, pX + 0.08 * L, -D * 0.12, D * 0.02, '#fb923c', '#ef4444');
        break;
      case 'phantom':
        ctx.fillStyle = 'rgba(10, 10, 15, 0.88)';
        ctx.beginPath(); ctx.ellipse(0.2 * L, -D * 0.05, 0.06 * L, D * 0.22, 0, 0, Math.PI * 2); ctx.fill();
        break;
      case 'heart':
        ctx.fillStyle = 'rgba(220, 38, 38, 0.9)';
        ctx.beginPath(); ctx.arc(0.18 * L, -D * 0.02, 0.06 * L, 0, Math.PI * 2); ctx.fill();
        break;
      case 'odessa':   // a red band tapering at both ends, dark spots behind the gill cover and at the tail base
        blob(-0.04 * L, D * 0.02, 0.38 * L, D * 0.14, 0, 'rgba(217, 58, 43, 0.9)');
        blob(0.2 * L, -D * 0.06, 0.022 * L, D * 0.09, 0, 'rgba(10, 10, 15, 0.8)');
        blob(pX + 0.09 * L, 0, 0.03 * L, 0.03 * L, 0, 'rgba(10, 10, 15, 0.85)');
        break;
      case 'spots_dark':
        dots(10, 'rgba(15, 23, 42, 0.7)', 0.012, 0.03, -0.35, 0.3);
        break;
      case 'leopard':
        dots(40, 'rgba(15, 23, 42, 0.8)', 0.006, 0.014);
        break;
      case 'redspots':
        dots(26, 'rgba(220, 38, 38, 0.85)', 0.007, 0.014);
        break;
      case 'boesemani': {
        const gr = ctx.createLinearGradient(nx, 0, pX, 0);
        gr.addColorStop(0, 'rgba(59, 130, 246, 0.9)'); gr.addColorStop(0.45, 'rgba(59, 130, 246, 0.6)'); gr.addColorStop(0.55, 'rgba(249, 115, 22, 0.75)'); gr.addColorStop(1, 'rgba(249, 115, 22, 0.95)');
        rect(nx, pX, -D, D, gr);
        break;
      }
      case 'oscar':
        for (let i = 0; i < 7; i++) {
          ctx.beginPath();
          ctx.ellipse(pX + rnd() * L * 0.8, D * (rnd() - 0.5) * 0.7, L * (0.04 + rnd() * 0.05), D * (0.08 + rnd() * 0.12), rnd() * 3, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(249, 115, 22, 0.75)'; ctx.fill();
        }
        ctx.fillStyle = 'rgba(249, 115, 22, 0.95)'; ctx.beginPath(); ctx.arc(pX + 0.06 * L, -D * 0.1, 0.05 * L, 0, Math.PI * 2); ctx.fill();
        break;
      case 'lateral':
        rect(0.35 * L, pX, -D * 0.05, D * 0.03, shade(body, -0.5, 0.55));
        break;
      case 'paradise':   // paradise fish: faint dark bars down an olive-brown side
        bars([0.2, 0.08, -0.04, -0.16, -0.28, -0.4], 0.045, 'rgba(40, 30, 18, 0.22)');
        break;
      case 'rainbow_belly': {   // neon dwarf rainbow: silvery lower flank under the blue
        const sg = ctx.createLinearGradient(0, -D * 0.05, 0, D * 0.5); sg.addColorStop(0, 'rgba(226, 236, 245, 0)'); sg.addColorStop(1, 'rgba(226, 236, 245, 0.75)');
        rect(nx, pX, -D * 0.05, D * 0.5, sg); break; }
      case 'nigripin':   // 중고기: a soft dusky side band and scattered dark flecks
        rect(0.3 * L, pX, -D * 0.07, D * 0.06, 'rgba(45, 38, 26, 0.32)');
        dots(34, 'rgba(38, 32, 22, 0.72)', 0.005, 0.012, -0.42, 0.22);
        break;
      case 'darkstripe':
        rect(nx, pX - 0.1 * L, -D * 0.09, D * 0.1, 'rgba(17, 24, 39, 0.85)');
        break;
      case 'shiri':   // dark back, a thin dark line, then the broad orange-yellow band along the middle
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
        const n = +pa[1] || 6, y1 = pa[2] != null ? +pa[2] : 0.05, x0 = pa[3] != null ? +pa[3] : 0.3;
        for (let i = 0; i < n; i++) blob(x0 * L - i * ((x0 + 0.42) * L / Math.max(1, n - 1)) + (rnd() - 0.5) * 0.03 * L, D * (-0.5 + y1) / 2, L * (0.3 / n) * (0.8 + rnd() * 0.5), D * (y1 + 0.5) / 2 * (0.95 + rnd() * 0.25), (rnd() - 0.5) * 0.35, shade(body, -0.55, 0.72));
        dots(18, shade(body, -0.5, 0.5), 0.005, 0.011, -0.42, 0.28);
        break; }
      case 'marble':   // fine cloudy marbling over the back and side
        for (let i = 0; i < 80; i++) blob(pX + rnd() * L * 0.88, D * (-0.48 + rnd() * 0.7), L * (0.008 + rnd() * 0.016), D * (0.03 + rnd() * 0.06), rnd() * 3, shade(body, -0.6, 0.68));
        break;
      case 'blotchy': {   // oily gudgeon (adult): the side stripe breaks up into uneven black blotches, smaller flecks on the back
        rect(0.3 * L, pX, -D * 0.05, D * 0.05, shade(body, -0.4, 0.3));   // what is left of the juvenile stripe
        for (let i = 0; i < 9; i++) blob(0.27 * L - i * 0.088 * L + (rnd() - 0.5) * 0.04 * L, D * (-0.06 + (rnd() - 0.5) * 0.2), L * (0.018 + rnd() * 0.03), D * (0.07 + rnd() * 0.11), (rnd() - 0.5) * 1.2, 'rgba(24, 22, 20, 0.8)');
        for (let i = 0; i < 16; i++) blob(pX + 0.04 * L + rnd() * L * 0.8, D * (-0.44 + rnd() * 0.32), L * (0.008 + rnd() * 0.014), D * (0.03 + rnd() * 0.05), rnd() * 3, 'rgba(30, 27, 24, 0.6)');
        for (let i = 0; i < 6; i++) blob(pX + 0.06 * L + rnd() * L * 0.7, D * (0.08 + rnd() * 0.16), L * (0.007 + rnd() * 0.01), D * (0.025 + rnd() * 0.035), rnd() * 3, 'rgba(30, 27, 24, 0.45)');
        break; }
      case 'dashline':   // a row of short dark dashes along the lateral line
        for (let x = 0.3 * L; x > pX + 0.02 * L; x -= 0.052 * L) rect(x, x - 0.03 * L, -D * 0.035, D * 0.035, shade(body, -0.62, 0.72));
        break;
      case 'kchub': {   // Korean chub: dark olive back, a broad near-black band, yellow lower side (no red in the eye)
        const tg = ctx.createLinearGradient(0, -D * 0.5, 0, -D * 0.06); tg.addColorStop(0, shade(body, -0.55, 0.85)); tg.addColorStop(1, shade(body, -0.55, 0)); rect(nx, pX, -D * 0.5, -D * 0.06, tg);
        const bg = ctx.createLinearGradient(0, D * 0.05, 0, D * 0.5); bg.addColorStop(0, 'rgba(230, 198, 74, 0)'); bg.addColorStop(1, 'rgba(236, 196, 52, 0.7)');
        ctx.fillStyle = bg; ctx.fillRect(pX, D * 0.05, 0.85 * L, D * 0.5);
        rect(0.31 * L, pX - 0.05 * L, -D * 0.13, D * 0.11, 'rgba(30, 36, 44, 0.3)');
        rect(0.29 * L, pX - 0.05 * L, -D * 0.1, D * 0.085, 'rgba(26, 32, 40, 0.88)');
        break; }
      case 'dchub': {   // dark chub: olive-brown back, a soft blue-black band from behind the gill cover to the tail
        const tg = ctx.createLinearGradient(0, -D * 0.5, 0, -D * 0.08); tg.addColorStop(0, shade(body, -0.38, 0.75)); tg.addColorStop(1, shade(body, -0.38, 0)); rect(nx, pX, -D * 0.5, -D * 0.08, tg);
        const bg = ctx.createLinearGradient(0.3 * L, 0, pX, 0); bg.addColorStop(0, 'rgba(36, 48, 74, 0.25)'); bg.addColorStop(0.3, 'rgba(36, 48, 74, 0.7)'); bg.addColorStop(1, 'rgba(30, 40, 64, 0.82)');
        rect(0.3 * L, pX - 0.05 * L, -D * 0.115, D * 0.075, 'rgba(36, 48, 74, 0.18)');
        rect(0.3 * L, pX - 0.05 * L, -D * 0.085, D * 0.05, bg);
        break; }
      case 'pungtungia': {   // Pungtungia gudgeon: brown back flecked with dark scale edges, one crisp black stripe from the snout tip through the eye to the tail base
        const tg = ctx.createLinearGradient(0, -D * 0.5, 0, -D * 0.1); tg.addColorStop(0, shade(body, -0.4, 0.7)); tg.addColorStop(1, shade(body, -0.4, 0)); rect(nx, pX, -D * 0.5, -D * 0.1, tg);
        dots(46, shade(body, -0.6, 0.5), 0.004, 0.008, -0.46, -0.16);
        ctx.beginPath(); ctx.moveTo(nx + 0.02 * L, -D * 0.11); ctx.quadraticCurveTo(0.3 * L, -D * 0.17, 0.12 * L, -D * 0.12); ctx.lineTo(pX - 0.06 * L, -D * 0.075);
        ctx.lineTo(pX - 0.06 * L, D * 0.07); ctx.lineTo(0.12 * L, D * 0.05); ctx.quadraticCurveTo(0.3 * L, -D * 0.02, nx + 0.02 * L, -D * 0.02); ctx.closePath();
        ctx.fillStyle = 'rgba(16, 14, 12, 0.9)'; ctx.fill();
        break; }
      case 'strigatus': {   // striped gudgeon: several thin dotted lines along the side, the middle one darker and almost unbroken
        const tg = ctx.createLinearGradient(0, -D * 0.5, 0, -D * 0.12); tg.addColorStop(0, shade(body, -0.3, 0.6)); tg.addColorStop(1, shade(body, -0.3, 0)); rect(nx, pX, -D * 0.5, -D * 0.12, tg);
        const dc = shade(body, -0.62, 0.7);
        [-0.36, -0.25, -0.14, 0.06, 0.17].forEach((y, r) => { for (let x = 0.3 * L - (r % 2) * 0.016 * L; x > pX + 0.01 * L; x -= 0.032 * L) blob(x, D * y, L * 0.009, D * 0.022, 0, dc); });
        rect(0.31 * L, pX - 0.04 * L, -D * 0.06, -D * 0.015, 'rgba(24, 22, 18, 0.82)');
        break; }
      case 'sqband': {   // shiner gudgeon (몰개): silvery, a grey-olive back and one soft blue-grey band along the middle, no dots
        const tg = ctx.createLinearGradient(0, -D * 0.5, 0, -D * 0.1); tg.addColorStop(0, shade(body, -0.4, 0.6)); tg.addColorStop(1, shade(body, -0.4, 0)); rect(nx, pX, -D * 0.5, -D * 0.1, tg);
        rect(0.32 * L, pX - 0.04 * L, -D * 0.1, D * 0.06, 'rgba(84, 104, 136, 0.22)');
        rect(0.3 * L, pX - 0.04 * L, -D * 0.065, D * 0.03, 'rgba(70, 92, 128, 0.55)');
        break; }
      case 'tsq': {   // 참몰개: golden-olive, a bold row of dark dots on the lateral line and a finer row above it
        const tg = ctx.createLinearGradient(0, -D * 0.5, 0, -D * 0.12); tg.addColorStop(0, shade(body, -0.35, 0.65)); tg.addColorStop(1, shade(body, -0.35, 0)); rect(nx, pX, -D * 0.5, -D * 0.12, tg);
        const dc = shade(body, -0.7, 0.85);
        for (let x = 0.3 * L; x > pX + 0.02 * L; x -= 0.046 * L) blob(x, 0, L * 0.014, D * 0.06, 0, dc);
        for (let x = 0.28 * L; x > pX + 0.04 * L; x -= 0.046 * L) blob(x, -D * 0.17, L * 0.008, D * 0.035, 0, shade(body, -0.6, 0.6));
        break; }
      case 'sgnet': {   // 긴몰개: slim, golden back netted by dark scale edges, a thin dark band with dashes on it, silver belly
        const tg = ctx.createLinearGradient(0, -D * 0.5, 0, -D * 0.05); tg.addColorStop(0, shade(body, -0.3, 0.6)); tg.addColorStop(1, shade(body, -0.3, 0)); rect(nx, pX, -D * 0.5, -D * 0.05, tg);
        const bg = ctx.createLinearGradient(0, D * 0.05, 0, D * 0.5); bg.addColorStop(0, 'rgba(232, 236, 238, 0)'); bg.addColorStop(1, 'rgba(232, 236, 238, 0.8)'); rect(nx, pX, D * 0.05, D * 0.5, bg);
        ctx.strokeStyle = shade(body, -0.6, 0.55); ctx.lineWidth = Math.max(0.4, L * 0.0045);
        [-0.38, -0.27, -0.16].forEach((y, r) => { for (let x = 0.27 * L - (r % 2) * 0.018 * L; x > pX + 0.03 * L; x -= 0.036 * L) { ctx.beginPath(); ctx.arc(x, D * y, L * 0.016, Math.PI * 0.6, Math.PI * 1.4); ctx.stroke(); } });
        rect(0.3 * L, pX - 0.03 * L, -D * 0.05, D * 0.02, 'rgba(48, 46, 40, 0.45)');
        for (let x = 0.3 * L; x > pX + 0.02 * L; x -= 0.036 * L) rect(x, x - 0.016 * L, -D * 0.06, D * 0.03, shade(body, -0.72, 0.8));
        break; }
      case 'pseudo': {   // 참붕어: every scale edged dark (a net all over the side) and a soft dark stripe from the snout to the tail
        const tg = ctx.createLinearGradient(0, -D * 0.5, 0, 0); tg.addColorStop(0, shade(body, -0.35, 0.55)); tg.addColorStop(1, shade(body, -0.35, 0)); rect(nx, pX, -D * 0.5, 0, tg);
        ctx.strokeStyle = shade(body, -0.68, 0.7); ctx.lineWidth = Math.max(0.5, L * 0.006);
        [-0.4, -0.27, -0.14, -0.01, 0.12, 0.25, 0.38].forEach((y, r) => { for (let x = 0.3 * L - (r % 2) * 0.025 * L; x > pX + 0.02 * L; x -= 0.05 * L) { ctx.beginPath(); ctx.arc(x, D * y, L * 0.024, Math.PI * 0.55, Math.PI * 1.45); ctx.stroke(); } });
        rect(nx, pX, -D * 0.07, D * 0.05, 'rgba(34, 30, 24, 0.42)');
        break; }
      case 'dwarfm': {   // 왜몰개: small and see-through golden tan, a gold line over a thin dark line
        const tg = ctx.createLinearGradient(0, -D * 0.5, 0, -D * 0.12); tg.addColorStop(0, shade(body, -0.3, 0.5)); tg.addColorStop(1, shade(body, -0.3, 0)); rect(nx, pX, -D * 0.5, -D * 0.12, tg);
        rect(0.3 * L, pX, -D * 0.12, -D * 0.04, 'rgba(244, 196, 76, 0.75)');
        rect(0.3 * L, pX - 0.03 * L, -D * 0.04, D * 0.02, 'rgba(36, 32, 26, 0.7)');
        const bg = ctx.createLinearGradient(0, D * 0.1, 0, D * 0.5); bg.addColorStop(0, 'rgba(250, 240, 222, 0)'); bg.addColorStop(1, 'rgba(250, 236, 214, 0.55)'); rect(nx, pX, D * 0.1, D * 0.5, bg);
        break; }
      case 'rhinob': {   // 밀어: grey-brown, a row of dark square blotches along the side, red-brown lines from the eye down over the snout
        dots(30, shade(body, -0.55, 0.5), 0.004, 0.009, -0.48, -0.15);
        for (let i = 0; i < 7; i++) blob(0.2 * L - i * 0.1 * L + (rnd() - 0.5) * 0.012 * L, D * 0.03, L * 0.028, D * 0.13, 0, shade(body, -0.62, 0.75));
        ctx.strokeStyle = 'rgba(196, 72, 36, 0.95)'; ctx.lineWidth = Math.max(0.8, D * 0.07); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0.37 * L, -D * 0.3); ctx.lineTo(nx - 0.01 * L, -D * 0.2); ctx.moveTo(0.36 * L, -D * 0.22); ctx.lineTo(nx - 0.03 * L, -D * 0.02); ctx.stroke(); ctx.lineCap = 'butt';
        break; }
      case 'rgiur': {   // 갈문망둑: pale sandy body, brown cloudy marks all over the head, a dark spot above the gill cover, small brown blotches on the side
        for (let i = 0; i < 14; i++) blob(0.26 * L + rnd() * (nx - 0.26 * L), D * (-0.42 + rnd() * 0.6), L * (0.01 + rnd() * 0.014), D * (0.04 + rnd() * 0.06), rnd() * 3, 'rgba(120, 78, 40, 0.6)');
        blob(0.23 * L, -D * 0.3, L * 0.018, D * 0.07, 0, 'rgba(30, 24, 20, 0.9)');
        for (let i = 0; i < 6; i++) blob(0.15 * L - i * 0.1 * L + (rnd() - 0.5) * 0.02 * L, D * (0.02 + (rnd() - 0.5) * 0.08), L * 0.03, D * 0.06, (rnd() - 0.5) * 0.4, 'rgba(96, 62, 32, 0.78)');
        dots(26, 'rgba(110, 70, 36, 0.55)', 0.004, 0.009, -0.45, 0.25);
        break; }
      case 'mizo': {   // 미꾸라지: plain olive-yellow, a pale belly, only a few fine specks
        const bg = ctx.createLinearGradient(0, 0, 0, D * 0.5); bg.addColorStop(0, 'rgba(240, 228, 176, 0)'); bg.addColorStop(1, 'rgba(240, 228, 176, 0.75)'); rect(nx, pX, 0, D * 0.5, bg);
        const tg = ctx.createLinearGradient(0, -D * 0.5, 0, -D * 0.1); tg.addColorStop(0, shade(body, -0.35, 0.6)); tg.addColorStop(1, shade(body, -0.35, 0)); rect(nx, pX, -D * 0.5, -D * 0.1, tg);
        dots(22, shade(body, -0.55, 0.5), 0.003, 0.006, -0.45, 0.05);
        break; }
      case 'dacespk': {   // 버들치: golden brown sprinkled all over with fine dark specks, a darker back, no stripe
        const tg = ctx.createLinearGradient(0, -D * 0.5, 0, -D * 0.05); tg.addColorStop(0, shade(body, -0.35, 0.6)); tg.addColorStop(1, shade(body, -0.35, 0)); rect(nx, pX, -D * 0.5, -D * 0.05, tg);
        dots(120, shade(body, -0.65, 0.7), 0.004, 0.008, -0.48, 0.3);
        break; }
      case 'amur': {   // 버들개: olive, dark back, a broad smoky band along the side
        const tg = ctx.createLinearGradient(0, -D * 0.5, 0, -D * 0.12); tg.addColorStop(0, shade(body, -0.5, 0.75)); tg.addColorStop(1, shade(body, -0.5, 0)); rect(nx, pX, -D * 0.5, -D * 0.12, tg);
        rect(0.3 * L, pX - 0.03 * L, -D * 0.13, D * 0.09, 'rgba(40, 36, 26, 0.25)');
        rect(0.3 * L, pX - 0.03 * L, -D * 0.09, D * 0.05, 'rgba(36, 32, 24, 0.62)');
        dots(24, shade(body, -0.6, 0.55), 0.004, 0.008, -0.45, 0.2);
        break; }
      case 'spotline': {   // 점줄종개: golden, several fine brown dotted lines along the side and one row of small round spots on the middle
        const dc = shade(body, -0.6, 0.7);
        [-0.36, -0.24, -0.12, 0.2].forEach((y, r) => { for (let x = 0.32 * L - (r % 2) * 0.012 * L; x > pX + 0.01 * L; x -= 0.024 * L) blob(x, D * y, L * 0.008, D * 0.03, 0, dc); });
        for (let i = 0; i < 14; i++) blob(0.34 * L - i * (0.76 * L / 13), D * 0.04, L * 0.014, L * 0.014, 0, shade(body, -0.65, 0.85));
        break; }
      case 'othroat': {   // orangethroat darter: olive-brown mottled back, faint blue-green bars on the rear half, an orange throat
        for (let i = 0; i < 6; i++) blob(0.24 * L - i * 0.12 * L, -D * 0.32, L * 0.04, D * 0.16, 0, shade(body, -0.5, 0.65));
        dots(30, shade(body, -0.55, 0.55), 0.005, 0.01, -0.4, 0.2);
        for (let i = 0; i < 5; i++) rect(-0.04 * L - i * 0.08 * L, -0.07 * L - i * 0.08 * L, -D * 0.05, D * 0.45, 'rgba(58, 130, 140, 0.45)');
        blob(0.4 * L, D * 0.3, L * 0.09, D * 0.22, 0, 'rgba(240, 120, 40, 0.85)');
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
        break;
      case 'cobitis':
      case 'cobitis_big': {
        // spined loaches / gudgeons: a row of dark blotches along the side and fine speckles on the back
        const big = pat === 'cobitis_big', n = big ? 7 : 10;
        for (let i = 0; i < n; i++) {
          ctx.beginPath();
          ctx.ellipse(0.36 * L - i * (0.78 * L / (n - 1)), D * 0.06, L * (big ? 0.05 : 0.03), D * (big ? 0.24 : 0.17), 0, 0, Math.PI * 2);
          ctx.fillStyle = shade(body, -0.62, 0.88);
          ctx.fill();
        }
        dots(big ? 10 : 18, shade(body, -0.55, 0.7), 0.008, 0.016, -0.48, -0.18);
        break;
      }
      case 'flowerhorn': {   // red forehead and breast, a row of black "flower" blotches, pearly flecks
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
      case 'threespot':   // a dark spot at mid-body and one at the tail base (the eye is the "third")
        [[0.02 * L, D * 0.14], [pX + 0.05 * L, D * 0.11]].forEach(([x, r]) => { ctx.beginPath(); ctx.arc(x, 0, r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(15, 23, 42, 0.8)'; ctx.fill(); });
        break;
      case 'choco':   // a few thin pale bars on chocolate brown
        bars([0.2, 0.02, -0.16, -0.32], 0.035, 'rgba(250, 235, 200, 0.8)');
        break;
      case 'bands':
        bars([0.36, 0.27, 0.18, 0.09, 0.0, -0.09, -0.18, -0.27, -0.36, -0.44], 0.045, shade(body, -0.68, 0.82));
        break;
      case 'saddle':
        bars([0.22, -0.04, -0.3], 0.13, shade(body, -0.6, 0.7));
        dots(10, shade(body, -0.65, 0.6), 0.01, 0.02);
        break;
      case 'hastatus':
        rect(0.3 * L, pX + 0.02 * L, -D * 0.04, D * 0.06, 'rgba(15, 23, 42, 0.75)');
        ctx.beginPath(); ctx.ellipse(pX + 0.03 * L, D * 0.01, L * 0.07, D * 0.26, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(10, 10, 15, 0.92)'; ctx.fill();
        break;
      case 'hockey':
        ctx.save(); ctx.strokeStyle = 'rgba(10, 10, 15, 0.92)'; ctx.lineWidth = D * 0.16; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0.1 * L, -D * 0.02); ctx.lineTo(pX - 0.04 * L, pd * 0.06); ctx.stroke(); ctx.restore();
        break;
      case 'headtail':
        [[0.3 * L, -D * 0.3, 0.06], [pX + 0.06 * L, -D * 0.12, 0.07]].forEach(([x, y, r]) => { const rg = ctx.createRadialGradient(x, y, 0, x, y, L * r); rg.addColorStop(0, 'rgba(251, 146, 60, 0.95)'); rg.addColorStop(1, 'rgba(251, 146, 60, 0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, L * r, 0, Math.PI * 2); ctx.fill(); });
        break;
      case 'skirt':
        bars([0.22, 0.06], 0.05, 'rgba(15, 15, 18, 0.8)');
        rect(-0.05 * L, pX, D * 0.1, D * 0.6, 'rgba(15, 15, 18, 0.55)');
        break;
      case 'mottled':
        for (let i = 0; i < 16; i++) {
          ctx.beginPath();
          ctx.ellipse(pX + rnd() * L * 0.85, D * (rnd() - 0.6) * 0.8, L * (0.03 + rnd() * 0.05), D * (0.06 + rnd() * 0.1), rnd() * 3, 0, Math.PI * 2);
          ctx.fillStyle = shade(body, -0.5, 0.45);
          ctx.fill();
        }
        break;
      case 'bitterling':
        { const bg = ctx.createLinearGradient(0, D * 0.02, 0, D * 0.5); bg.addColorStop(0, mixColor(sp.finColor || body, body, 0.3, 0)); bg.addColorStop(1, mixColor(sp.finColor || body, body, 0.3, 0.5));
          ctx.fillStyle = bg; ctx.fillRect(pX, D * 0.02, 0.82 * L, D * 0.6); }
        ctx.beginPath(); ctx.ellipse(0.2 * L, -D * 0.1, 0.028 * L, D * 0.07, 0, 0, Math.PI * 2);   // dark spot behind the gill cover
        ctx.fillStyle = 'rgba(30, 64, 110, 0.55)'; ctx.fill();
        ctx.beginPath(); ctx.moveTo(pX, -D * 0.035); ctx.lineTo(pX, D * 0.035); ctx.lineTo(0.02 * L, 0); ctx.closePath();   // blue-green line, widest on the tail stalk
        ctx.fillStyle = 'rgba(45, 170, 190, 0.7)'; ctx.fill();
        break;
      case 'discus':
        ctx.strokeStyle = 'rgba(185, 28, 28, 0.85)';
        ctx.lineWidth = Math.max(0.8, L * 0.025);
        for (let i = 0; i < 10; i++) {
          const x = 0.42 * L - i * 0.09 * L;
          ctx.beginPath();
          for (let y = -D * 0.55; y <= D * 0.55; y += D * 0.05) {
            const xx = x + Math.sin(y / D * 12 + i) * L * 0.015;
            if (y === -D * 0.55) ctx.moveTo(xx, y); else ctx.lineTo(xx, y);
          }
          ctx.stroke();
        }
        break;
      case 'gourami_bars':
        ctx.fillStyle = 'rgba(239, 68, 68, 0.75)';
        for (let i = 0; i < 9; i++) {
          const x = 0.32 * L - i * 0.09 * L;
          ctx.beginPath();
          ctx.moveTo(x, -D * 0.6); ctx.lineTo(x + 0.035 * L, -D * 0.6);
          ctx.lineTo(x - 0.06 * L, D * 0.6); ctx.lineTo(x - 0.095 * L, D * 0.6);
          ctx.fill();
        }
        break;
      case 'ram': {
        const rg = ctx.createRadialGradient(0.38 * L, 0, 0, 0.38 * L, 0, 0.25 * L);
        rg.addColorStop(0, 'rgba(245, 158, 11, 0.85)');
        rg.addColorStop(1, 'rgba(245, 158, 11, 0)');
        rect(nx, 0.1 * L, -D, D, rg);
        rect(0.39 * L, 0.33 * L, -D, D * 0.3, 'rgba(10, 10, 15, 0.85)');
        dots(26, 'rgba(96, 165, 250, 0.8)', 0.008, 0.015);
        ctx.beginPath(); ctx.arc(0.05 * L, -D * 0.05, 0.05 * L, 0, Math.PI * 2); ctx.fillStyle = 'rgba(10, 10, 15, 0.8)'; ctx.fill();
        break;
      }
      case 'congo': {
        const cg = ctx.createLinearGradient(nx, 0, pX, 0);
        cg.addColorStop(0, 'rgba(250, 204, 21, 0.2)');
        cg.addColorStop(0.5, 'rgba(250, 204, 21, 0.6)');
        cg.addColorStop(1, 'rgba(96, 165, 250, 0.5)');
        rect(nx, pX, -D * 0.12, D * 0.12, cg);
        break;
      }
      case 'whitecloud':
        rect(0.32 * L, pX, -D * 0.07, -D * 0.01, 'rgba(253, 224, 71, 0.85)');
        break;
      case 'chili':
        rect(0.3 * L, pX, -D * 0.2, -D * 0.06, 'rgba(252, 165, 165, 0.9)');   // bright red line over a dark one, from the gill to the tail
        rect(0.3 * L, pX, -D * 0.06, D * 0.12, 'rgba(48, 12, 12, 0.85)');
        break;
      case 'puffer_red': {    // red-eye puffer: dark olive patches split by thin pale lines (a maze) over the back, cream belly with a few dark specks
        rect(nx, pX, -D, D * 0.12, 'rgba(200, 186, 124, 0.9)');
        for (let r = 0; r < 4; r++) for (let x = 0.42 * L - r * 0.03 * L; x > pX - 0.02 * L; x -= 0.075 * L) {
          const y = -D * (0.46 - r * 0.15) + (rnd() - 0.5) * D * 0.04;
          blob(x + (rnd() - 0.5) * 0.015 * L, y, L * (0.036 + rnd() * 0.008), D * (0.075 + rnd() * 0.012), rnd() * 2, 'rgba(77, 68, 38, 0.94)');
        }
        rect(nx, pX, D * 0.12, D * 0.7, 'rgba(239, 230, 200, 0.95)');
        for (let i = 0; i < 6; i++) blob(0.3 * L - i * 0.09 * L, D * (0.2 + rnd() * 0.15), L * 0.007, L * 0.007, 0, 'rgba(60, 50, 30, 0.7)');
        break; }
      case 'puffer_saddle':   // a white belly and five dark saddles over a yellow-green back
        rect(nx, pX, D * 0.04, D * 0.7, 'rgba(250, 250, 245, 0.95)');
        [0.3, 0.13, -0.04, -0.21, -0.37].forEach(x => rect((x + 0.04) * L, (x - 0.04) * L, -D, D * 0.04, 'rgba(35, 35, 15, 0.82)'));
        break;
      case 'puffer':
        rect(nx, pX, D * 0.14, D * 0.7, 'rgba(248, 250, 252, 0.85)');
        dots(18, 'rgba(66, 32, 6, 0.75)', 0.025, 0.045, -0.5, 0.1);
        break;
      case 'scales_big': {      // arowana: large shiny scales in rows
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.55)'; ctx.lineWidth = Math.max(0.6, L * 0.006);
        for (let r = -2; r <= 2; r++) for (let c = 0; c < 9; c++) { ctx.beginPath(); ctx.arc(pX + (0.12 + c * 0.085 + (r % 2 ? 0.04 : 0)) * L, r * D * 0.18, L * 0.045, -1.2, 1.2); ctx.stroke(); }
        break;
      }
      case 'tuxedo': {          // half black: the back half of the body is black
        const tg = ctx.createLinearGradient(pX + 0.62 * L, 0, pX + 0.45 * L, 0);
        tg.addColorStop(0, 'rgba(17, 24, 39, 0)'); tg.addColorStop(1, 'rgba(17, 24, 39, 0.9)');
        ctx.fillStyle = tg; ctx.fillRect(pX - 0.05 * L, -D, 0.7 * L, D * 2);
        break;
      }
      case 'cobra':             // snakeskin: wavy dark bands across the body
        ctx.strokeStyle = 'rgba(20, 40, 12, 0.6)'; ctx.lineWidth = Math.max(0.7, L * 0.018);
        for (let k = 0; k < 9; k++) { const x0 = pX + (0.08 + k * 0.085) * L; ctx.beginPath(); for (let t = 0; t <= 6; t++) { const y = -D * 0.5 + t * D / 6, x = x0 + Math.sin(t * 1.3 + k) * 0.02 * L; if (t) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.stroke(); }
        break;
      case 'koi':               // white with a red head patch (koi) / orange flame over the head (pairi)
        ctx.fillStyle = mixColor(sp.finColor || '#ef4444', sp.finColor || '#ef4444', 0, 0.85);
        ctx.beginPath(); ctx.ellipse(0.28 * L, -D * 0.12, 0.2 * L, D * 0.32, -0.2, 0, Math.PI * 2); ctx.fill();
        break;
      case 'glassbelly': {      // see-through lower belly
        const gb = ctx.createLinearGradient(0, D * 0.05, 0, D * 0.5);
        gb.addColorStop(0, 'rgba(255, 255, 255, 0)'); gb.addColorStop(1, 'rgba(255, 255, 255, 0.55)');
        ctx.fillStyle = gb; ctx.fillRect(pX, 0, L, D);
        break;
      }
      case 'metal_blue': case 'metal_white': {   // metallic sheen over the front half
        const mg = ctx.createLinearGradient(0.5 * L, 0, -0.1 * L, 0);
        const mc = pat === 'metal_blue' ? '96, 165, 250' : '255, 255, 255';
        mg.addColorStop(0, `rgba(${mc}, 0.7)`); mg.addColorStop(1, `rgba(${mc}, 0)`);
        ctx.fillStyle = mg; ctx.fillRect(-0.1 * L, -D, 0.65 * L, D * 2);
        break;
      }
      case 'endler':   // neon-orange patches, a metallic green sheen and a black comma bar mid-body
        blob(0.16 * L, D * 0.04, 0.07 * L, D * 0.2, 0.3, 'rgba(249, 115, 22, 0.85)');
        blob(-0.08 * L, -D * 0.12, 0.09 * L, D * 0.16, -0.2, 'rgba(132, 204, 22, 0.6)');
        blob(-0.26 * L, D * 0.06, 0.06 * L, D * 0.16, 0, 'rgba(249, 115, 22, 0.8)');
        ctx.fillStyle = 'rgba(17, 24, 39, 0.85)'; ctx.beginPath(); ctx.moveTo(0.04 * L, -D * 0.3); ctx.quadraticCurveTo(0.0, 0, 0.03 * L, D * 0.28); ctx.lineTo(-0.01 * L, D * 0.26); ctx.quadraticCurveTo(-0.035 * L, 0, 0.0, -D * 0.3); ctx.closePath(); ctx.fill();
        break;
      case 'krib': {
        const kg = ctx.createRadialGradient(0.02 * L, D * 0.3, 0, 0.02 * L, D * 0.3, 0.2 * L);
        kg.addColorStop(0, 'rgba(236, 72, 153, 0.8)');
        kg.addColorStop(1, 'rgba(236, 72, 153, 0)');
        rect(nx, pX, -D, D, kg);
        rect(0.3 * L, pX, -D * 0.05, D * 0.04, 'rgba(31, 41, 55, 0.7)');
        break;
      }
      case 'apisto':
        bars([0.2, 0.02, -0.16, -0.34], 0.05, 'rgba(31, 41, 55, 0.28)');
        rect(0.32 * L, pX, -D * 0.04, D * 0.04, 'rgba(31, 41, 55, 0.7)');
        break;
      case 'ram2': {   // German blue ram: yellow head and breast, pale blue-spangled rear, pink belly, eye bar, flank blotch
        const yg = ctx.createLinearGradient(nx, 0, -0.02 * L, 0); yg.addColorStop(0, 'rgba(233, 201, 78, 0.95)'); yg.addColorStop(0.6, 'rgba(233, 201, 78, 0.7)'); yg.addColorStop(1, 'rgba(233, 201, 78, 0)');
        rect(nx, -0.02 * L, -D, D, yg);
        const pg = ctx.createRadialGradient(0.1 * L, D * 0.32, 0, 0.1 * L, D * 0.32, 0.17 * L); pg.addColorStop(0, 'rgba(232, 121, 154, 0.7)'); pg.addColorStop(1, 'rgba(232, 121, 154, 0)');
        rect(nx, pX, -D, D, pg);
        for (let i = 0; i < 46; i++) blob(pX + rnd() * L * 0.62, D * (-0.42 + rnd() * 0.82), L * 0.008, L * 0.008, 0, 'rgba(57, 169, 240, 0.9)');
        rect(0.385 * L, 0.34 * L, -D, D * 0.3, 'rgba(10, 10, 15, 0.85)');
        blob(0.04 * L, -D * 0.1, 0.04 * L, D * 0.13, 0, 'rgba(10, 10, 15, 0.82)');
        break; }
      case 'bolivian2': {   // Bolivian ram: tan-gold, yellow head and breast, eye bar, one flank spot, bars barely there
        const bg = ctx.createRadialGradient(0.3 * L, D * 0.12, 0, 0.3 * L, D * 0.12, 0.3 * L); bg.addColorStop(0, 'rgba(230, 195, 74, 0.8)'); bg.addColorStop(1, 'rgba(230, 195, 74, 0)');
        rect(nx, pX, -D, D, bg);
        bars([0.16, 0.04, -0.08, -0.2, -0.32], 0.05, 'rgba(60, 48, 30, 0.1)');
        rect(0.39 * L, 0.35 * L, -D, D * 0.25, 'rgba(10, 10, 15, 0.8)');
        blob(0.02 * L, -D * 0.04, 0.04 * L, D * 0.11, 0, 'rgba(10, 10, 15, 0.85)');
        break; }
      case 'cacatu': {   // cockatoo dwarf cichlid: grey-beige, one black side stripe, yellowish belly, a row of dashes below
        const yg = ctx.createLinearGradient(0, D * 0.05, 0, D * 0.5); yg.addColorStop(0, 'rgba(230, 207, 90, 0)'); yg.addColorStop(1, 'rgba(230, 207, 90, 0.75)');
        rect(nx, pX, D * 0.05, D * 0.5, yg);
        rect(0.3 * L, pX, -D * 0.065, D * 0.045, 'rgba(24, 22, 20, 0.8)');
        for (let x = 0.2 * L; x > pX + 0.04 * L; x -= 0.05 * L) rect(x, x - 0.028 * L, D * 0.17, D * 0.2, 'rgba(24, 22, 20, 0.45)');
        break; }
      case 'agassizii': {   // Agassiz's dwarf cichlid: one side stripe, no bars; orange back and breast, blue-green sheen below the stripe
        const og = ctx.createLinearGradient(0, -D * 0.5, 0, -D * 0.05); og.addColorStop(0, 'rgba(236, 142, 48, 0.75)'); og.addColorStop(1, 'rgba(236, 142, 48, 0)');
        rect(nx, pX, -D * 0.5, -D * 0.05, og);
        const bg = ctx.createLinearGradient(0, D * 0.04, 0, D * 0.5); bg.addColorStop(0, 'rgba(160, 205, 214, 0.75)'); bg.addColorStop(1, 'rgba(160, 205, 214, 0.25)');
        rect(0.25 * L, pX, D * 0.04, D * 0.5, bg);
        for (let r = 0; r < 3; r++) for (let x = 0.2 * L; x > pX + 0.03 * L; x -= 0.045 * L) blob(x - r * 0.02 * L, D * (0.12 + r * 0.1), L * 0.007, L * 0.007, 0, 'rgba(60, 190, 196, 0.85)');
        rect(0.32 * L, pX, -D * 0.06, D * 0.05, 'rgba(24, 22, 20, 0.82)');
        break; }
      case 'krib2': {   // kribensis: brown back, dark stripes along the ridge and the mid-side, cream flank, cherry belly, yellow cheek
        const tg = ctx.createLinearGradient(0, -D * 0.5, 0, -D * 0.08); tg.addColorStop(0, 'rgba(107, 90, 60, 0.9)'); tg.addColorStop(1, 'rgba(107, 90, 60, 0)');
        rect(nx, pX, -D * 0.5, -D * 0.08, tg);
        const kg = ctx.createRadialGradient(0.02 * L, D * 0.3, 0, 0.02 * L, D * 0.3, 0.19 * L); kg.addColorStop(0, 'rgba(214, 40, 110, 0.92)'); kg.addColorStop(0.55, 'rgba(214, 40, 110, 0.6)'); kg.addColorStop(1, 'rgba(214, 40, 110, 0)');
        rect(nx, pX, -D, D, kg);
        const cg = ctx.createRadialGradient(0.36 * L, D * 0.16, 0, 0.36 * L, D * 0.16, 0.1 * L); cg.addColorStop(0, 'rgba(240, 200, 70, 0.8)'); cg.addColorStop(1, 'rgba(240, 200, 70, 0)');
        rect(nx, 0.2 * L, -D, D, cg);
        rect(0.44 * L, pX, -D * 0.075, D * 0.045, 'rgba(43, 33, 24, 0.85)');
        rect(0.3 * L, pX, -D * 0.44, -D * 0.36, 'rgba(43, 33, 24, 0.6)');
        break; }
      case 'bands6':   // demasoni: six broad near-black bars as wide as the blue between them
        bars([0.31, 0.19, 0.07, -0.05, -0.17, -0.29, -0.41], 0.062, 'rgba(14, 19, 52, 0.92)');
        break;
      case 'gourami_faint':   // powder-blue dwarf gourami: the red slanting lines are only just visible
        ctx.fillStyle = 'rgba(224, 96, 58, 0.2)';
        for (let i = 0; i < 9; i++) { const x = 0.32 * L - i * 0.09 * L; ctx.beginPath(); ctx.moveTo(x, -D * 0.6); ctx.lineTo(x + 0.018 * L, -D * 0.6); ctx.lineTo(x - 0.077 * L, D * 0.6); ctx.lineTo(x - 0.095 * L, D * 0.6); ctx.fill(); }
        break;
      case 'pearlg': {   // pearl gourami: small pearl spots all over, a black zig-zag line from the mouth through the eye to a spot at the tail base
        const og = ctx.createRadialGradient(0.26 * L, D * 0.34, 0, 0.26 * L, D * 0.34, 0.2 * L); og.addColorStop(0, 'rgba(232, 116, 42, 0.6)'); og.addColorStop(1, 'rgba(232, 116, 42, 0)');
        rect(nx, pX, -D, D, og);
        dots(130, 'rgba(248, 250, 252, 0.85)', 0.005, 0.009);
        ctx.strokeStyle = 'rgba(24, 24, 27, 0.8)'; ctx.lineWidth = Math.max(0.8, D * 0.05); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(nx - 0.01 * L, D * 0.04);
        for (let i = 1; i <= 16; i++) ctx.lineTo(nx - i * (0.9 * L / 16), D * (i % 2 ? -0.035 : 0.035));
        ctx.stroke(); blob(pX + 0.05 * L, 0, 0.022 * L, D * 0.07, 0, 'rgba(24, 24, 27, 0.85)');
        break; }
      case 'choco2':   // chocolate gourami: a few cream bars of uneven width, some of them broken off
        [[0.25, 0.022, -0.5, 0.5], [0.07, 0.045, -0.5, 0.5], [-0.1, 0.03, -0.5, 0.12], [-0.24, 0.04, -0.2, 0.5], [-0.4, 0.05, -0.3, 0.3]].forEach(([x, w, y0, y1]) => rect((x - w / 2) * L, (x + w / 2) * L, D * y0, D * y1, 'rgba(236, 220, 168, 0.85)'));
        break;
      case 'flag':
        for (let row = -2; row <= 2; row++) for (let x = 0.28 * L; x > pX; x -= 0.06 * L) {
          ctx.beginPath(); ctx.arc(x, row * D * 0.12, L * 0.012, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(220, 38, 38, 0.8)'; ctx.fill();
        }
        break;
      case 'rainbow':
        rect(nx, pX, D * 0.05, D * 0.6, 'rgba(244, 114, 182, 0.45)');
        rect(nx, pX, -D * 0.6, -D * 0.1, 'rgba(59, 130, 246, 0.35)');
        break;
      default:
        break;
    }
  }

  function drawSuckerCat(ctx, sp, w, h, phase) {
    const longfin = sp.id === 'tr_ancistrus';
    const oto = sp.id === 'tr_otocinclus';
    const L = Math.max(4, Math.min(w / (longfin ? 1.5 : 1.28), h / (longfin ? 0.74 : 0.6)));
    const body = sp.color, fin = sp.finColor;
    const lw = Math.max(0.5, L * 0.012);
    const detail = L >= 26;
    const rnd = seededRandom(sp.id);
    const sway = Math.sin(phase) * 0.1;
    ctx.translate(L * (longfin ? 0.22 : 0.12), longfin ? 0.07 * L : 0);
    const hill = sp.id === 'tr_hillstream', clown = sp.id === 'tr_clown_pleco';
    const belly = (oto ? 0.075 : hill ? 0.06 : longfin ? 0.085 : clown ? 0.095 : 0.115) * L;
    const hump = (oto ? -0.095 : hill ? -0.075 : longfin ? -0.115 : clown ? -0.14 : -0.2) * L;
    const fs = oto ? 0.7 : hill ? 0.6 : 1;   // fin size
    const pedX = -0.42 * L, pedH = 0.055 * L;
    const finFill = (a) => oto ? mixColor('#d8d3c0', body, 0.1, a * 0.6) : mixColor(fin, body, 0.25, a);   // otocinclus: clear fins
    const finLine = () => { if (!oto) return; ctx.strokeStyle = 'rgba(100, 100, 90, 0.45)'; ctx.lineWidth = Math.max(0.4, lw * 0.6); ctx.stroke(); };
    const bandFin = (n) => { if (!clown) return; ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(232, 160, 70, 0.9)'; ctx.lineWidth = L * 0.02; for (let i = 1; i <= n; i++) { ctx.beginPath(); ctx.arc(0, 0, L * 0.075 * i, 0, Math.PI * 2); ctx.stroke(); } ctx.restore(); };   // clown pleco: the orange bands run on across the fins
    const fl = longfin ? 1.5 : 1;

    // tail: truncate with a longer lower lobe
    ctx.save();
    ctx.translate(pedX, -0.01 * L);
    ctx.rotate(sway);
    ctx.beginPath();
    ctx.moveTo(0.01 * L, -pedH / 2);
    ctx.quadraticCurveTo(-0.08 * L * fl, -0.08 * L * fl, -0.15 * L * fl, -0.1 * L * fl);
    ctx.quadraticCurveTo(-0.1 * L * fl, 0, -0.2 * L * fl, 0.13 * L * fl);
    ctx.quadraticCurveTo(-0.08 * L * fl, 0.08 * L * fl, 0.01 * L, pedH / 2);
    ctx.closePath();
    ctx.fillStyle = finFill(longfin ? 0.62 : 0.85);
    ctx.fill(); finLine(); bandFin(3);
    ctx.restore();

    // dorsal sail, adipose spine, anal
    ctx.beginPath();
    ctx.moveTo(0.13 * L, hump + 0.01 * L);
    if (longfin) {
      ctx.bezierCurveTo(0.06 * L, -0.34 * L, -0.2 * L, -0.4 * L + Math.sin(phase) * 0.02 * L, -0.5 * L, -0.3 * L);
      ctx.quadraticCurveTo(-0.3 * L, -0.2 * L, -0.15 * L, hump * 0.75);
    } else {
      ctx.quadraticCurveTo(0.04 * L, hump - 0.16 * L * fs, -0.12 * L, hump - 0.13 * L * fs);
      ctx.lineTo(-0.14 * L, hump * 0.75);
    }
    ctx.closePath();
    ctx.fillStyle = finFill(longfin ? 0.6 : 0.85);
    ctx.fill(); finLine();
    if (clown) { ctx.save(); ctx.translate(0, hump); bandFin(2); ctx.restore(); }
    ctx.beginPath();
    ctx.moveTo(-0.27 * L, -0.07 * L);
    ctx.lineTo(-0.33 * L, -0.11 * L * (longfin ? 1.6 : 1));
    ctx.lineTo(-0.36 * L, -0.055 * L);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-0.18 * L, belly - 0.01 * L);
    ctx.quadraticCurveTo(-0.26 * L, belly + 0.08 * L * fl, -0.34 * L, belly + 0.06 * L * fl);
    ctx.lineTo(-0.3 * L, 0.02 * L);
    ctx.closePath();
    ctx.fill();

    const bp = () => {
      ctx.beginPath();
      ctx.moveTo(0.5 * L, 0.07 * L);
      ctx.bezierCurveTo(0.5 * L, -0.03 * L, 0.34 * L, hump + 0.02 * L, 0.16 * L, hump);
      ctx.quadraticCurveTo(0.04 * L, hump - 0.01 * L, -0.12 * L, hump * 0.72);
      ctx.quadraticCurveTo(-0.3 * L, -0.06 * L, pedX, -0.01 * L - pedH / 2);
      ctx.lineTo(pedX, -0.01 * L + pedH / 2);
      ctx.quadraticCurveTo(-0.2 * L, belly, 0.08 * L, belly);
      ctx.quadraticCurveTo(0.44 * L, belly, 0.5 * L, 0.07 * L);
      ctx.closePath();
    };
    bp();
    const g = ctx.createLinearGradient(0, hump, 0, belly);
    g.addColorStop(0, shade(body, -0.35));
    g.addColorStop(0.55, body);
    g.addColorStop(1, shade(body, 0.4));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    bp();
    ctx.clip();
    if (oto) {
      // olive-brown mottled back, white belly, one black stripe from the snout through the eye to a blotch at the tail base
      ctx.fillStyle = 'rgba(250, 250, 245, 0.92)'; ctx.fillRect(-0.5 * L, 0.012 * L, L, belly);
      for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.ellipse(-0.42 * L + rnd() * 0.85 * L, hump + rnd() * (-0.03 * L - hump), L * (0.012 + rnd() * 0.014), L * 0.008, rnd() * 3, 0, Math.PI * 2); ctx.fillStyle = shade(body, -0.45, 0.5); ctx.fill(); }
      ctx.fillStyle = 'rgba(24, 24, 27, 0.88)';
      ctx.fillRect(-0.5 * L, -0.022 * L, L, 0.034 * L);
      ctx.beginPath(); ctx.ellipse(pedX + 0.02 * L, -0.005 * L, 0.03 * L, 0.028 * L, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (sp.id === 'tr_clown_pleco') {   // orange bands, a little wavy, on a dark body
      ctx.strokeStyle = 'rgba(245, 170, 70, 0.9)'; ctx.lineWidth = L * 0.022; ctx.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const x = 0.4 * L - i * 0.1 * L, k = (rnd() - 0.5) * 0.04 * L;
        ctx.beginPath(); ctx.moveTo(x, hump); ctx.quadraticCurveTo(x - 0.035 * L + k, (hump + belly) / 2, x - 0.01 * L, belly); ctx.stroke(); }
    } else if (hill) {   // hillstream loach: dark brown net of short wavy lines on golden tan, darker lines along the side
      ctx.strokeStyle = 'rgba(58, 46, 34, 0.8)'; ctx.lineWidth = Math.max(0.5, L * 0.008); ctx.lineCap = 'round';
      for (let i = 0; i < 46; i++) { const x = -0.44 * L + rnd() * 0.9 * L, y = hump + rnd() * (belly * 0.5 - hump), a = rnd() * Math.PI, r = L * (0.012 + rnd() * 0.014);
        ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r * 0.6); ctx.quadraticCurveTo(x + (rnd() - 0.5) * r, y + (rnd() - 0.5) * r, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6); ctx.stroke(); }
      ctx.lineWidth = Math.max(0.6, L * 0.01); [-0.012, 0.016].forEach(y => { ctx.beginPath(); ctx.moveTo(0.3 * L, y * L); ctx.lineTo(pedX, y * L * 0.5 - 0.008 * L); ctx.stroke(); });
    } else if (!oto && body !== '#facc15') {
      for (let i = 0; i < 40; i++) {
        ctx.beginPath();
        ctx.arc(-0.45 * L + rnd() * 0.9 * L, hump + rnd() * (belly - hump), L * (0.008 + rnd() * 0.008), 0, Math.PI * 2);
        ctx.fillStyle = sp.id === 'tr_hillstream' ? 'rgba(253, 224, 130, 0.85)' : 'rgba(248, 250, 252, 0.7)';   // hillstream loach: yellow dots on a dark body
        ctx.fill();
      }
    }
    if (detail) {
      ctx.strokeStyle = shade(body, -0.45, 0.25);
      ctx.lineWidth = lw * 0.7;
      [-0.07, -0.02, 0.035].forEach(y => { ctx.beginPath(); ctx.moveTo(0.22 * L, y * L); ctx.lineTo(pedX, y * L * 0.4); ctx.stroke(); });
      for (let x = 0.18 * L; x > pedX; x -= 0.05 * L) { ctx.beginPath(); ctx.moveTo(x, hump); ctx.lineTo(x - 0.02 * L, belly); ctx.stroke(); }
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(-0.5 * L, hump, L, (belly - hump) * 0.3);
    ctx.restore();
    bp();
    ctx.strokeStyle = shade(body, -0.55, 0.5);
    ctx.lineWidth = lw;
    ctx.stroke();

    // pectoral & pelvic fans spread at belly level (with a stout leading spine)
    (hill ? [[0.34, 0.1, 0.2], [0.06, -0.14, 0.17]] : oto ? [[0.3, 0.12, 0.1], [-0.02, -0.12, 0.08]] : [[0.3, 0.02, 0.17], [-0.02, -0.15, 0.13]]).forEach(([x0, x1, sz], fi) => {
      ctx.save(); ctx.translate(x0 * L, belly); ctx.rotate(Math.sin(phase + fi * 1.4) * 0.09); ctx.translate(-x0 * L, -belly);
      ctx.beginPath();
      ctx.moveTo(x0 * L, belly - 0.01 * L);
      ctx.lineTo(x1 * L, belly + sz * 0.55 * L * fl);
      ctx.quadraticCurveTo((x0 + x1) / 2 * L + 0.06 * L, belly + sz * 0.6 * L * fl, x0 * L - 0.02 * L, belly + 0.015 * L);
      ctx.closePath();
      ctx.fillStyle = finFill(longfin ? 0.6 : 0.8);
      ctx.fill();
      finLine();
      if (hill) { ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(58, 46, 34, 0.75)'; for (let k = 0; k < 7; k++) { ctx.beginPath(); ctx.arc(x0 * L - 0.02 * L - k * (x0 - x1) * L / 6.5, belly + sz * (0.3 + 0.03 * k) * L, Math.max(0.5, L * 0.008), 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
      if (!oto && !hill) {   // a stout leading spine (plecos); the otocinclus and the hillstream loach have none to show
      ctx.strokeStyle = shade(fin, -0.4, 0.8);
      ctx.lineWidth = lw * 1.4;
      ctx.beginPath();
      ctx.moveTo(x0 * L, belly - 0.01 * L);
      ctx.lineTo(x1 * L, belly + sz * 0.55 * L * fl);
      ctx.stroke(); }
      ctx.restore();
    });

    // ventral sucker mouth
    ctx.beginPath();
    ctx.ellipse(0.43 * L, belly - 0.005 * L, 0.07 * L, 0.028 * L, -0.15, 0, Math.PI * 2);
    ctx.fillStyle = shade(body, -0.25, 0.95);
    ctx.fill();
    ctx.strokeStyle = shade(body, 0.3, 0.8);
    ctx.lineWidth = lw;
    ctx.stroke();

    // bristles (bushynose tentacles) on the snout
    if (longfin) {
      ctx.strokeStyle = shade(body, -0.05, 0.95);
      ctx.fillStyle = shade(body, 0.2, 0.95);
      ctx.lineWidth = lw * 1.2;
      const few = sp._marks?.bristles === 'few';   // females: a short fringe on the snout edge only
      for (let k = 0; k < (few ? 3 : 7); k++) {
        const f = k / 6;
        const bx = 0.5 * L - f * 0.1 * L;
        const by = 0.04 * L - f * 0.085 * L;
        const ang = 0.25 - f * 1.1 + Math.sin(phase + k) * 0.08;
        const len = (0.04 + rnd() * 0.035) * L * (few ? 0.45 : (sp._marks?.bristles === 'full' ? 1.25 : 1));
        const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(ex, ey);
        if (k % 2 === 0) { ctx.moveTo(bx + (ex - bx) * 0.55, by + (ey - by) * 0.55); ctx.lineTo(ex + 0.02 * L, ey + 0.012 * L); }
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(ex, ey, Math.max(0.6, L * 0.008), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawFishEye(ctx, 0.3 * L, hump * 0.55, Math.max(0.9, L * (oto ? 0.038 : 0.03)), longfin ? '#fde68a' : mixColor(body, '#e7e5e4', 0.5));
  }

  function drawAngelfish(ctx, sp, w, h, phase) {
    const L = Math.max(4, Math.min(w / 1.4, h / 2.05));
    const D = 0.72 * L;
    const body = sp.color, fin = sp.finColor;
    const lw = Math.max(0.5, L * 0.012);
    const finFill = (a) => mixColor(fin, body, 0.35, a);
    ctx.translate(0.14 * L, 0);
    ctx.save();
    ctx.translate(-0.42 * L, 0);
    ctx.rotate(Math.sin(phase) * 0.12);
    ctx.beginPath();
    ctx.moveTo(0, -D * 0.1);
    ctx.lineTo(-0.36 * L, -D * 0.55);
    ctx.quadraticCurveTo(-0.25 * L, 0, -0.36 * L, D * 0.55);
    ctx.lineTo(0, D * 0.1);
    ctx.closePath();
    ctx.fillStyle = finFill(0.7);
    ctx.fill(); ctx.strokeStyle = shade(fin, -0.4, 0.55); ctx.lineWidth = lw * 0.7; ctx.stroke();
    ctx.restore();
    ctx.fillStyle = finFill(0.85);
    const sailD = Math.sin(phase - 0.9) * 0.07, sailA = Math.sin(phase - 1.5) * 0.07;   // the sails lean a little behind the body's beat
    ctx.save(); ctx.transform(1, 0, sailD, 1, sailD * D * 0.42, 0);
    ctx.beginPath();
    ctx.moveTo(0.12 * L, -D * 0.42);
    ctx.quadraticCurveTo(-0.1 * L, -L * 0.75, -0.4 * L, -L * 0.98);
    ctx.quadraticCurveTo(-0.3 * L, -L * 0.45, -0.42 * L, -D * 0.12);
    ctx.closePath();
    ctx.fill(); ctx.strokeStyle = shade(fin, -0.4, 0.55); ctx.lineWidth = lw * 0.7; ctx.stroke();
    const sailBar = (sg) => { if (sp.id !== 'tr_angelfish') return; ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(15, 23, 42, 0.62)'; ctx.beginPath();
      ctx.moveTo(-0.03 * L, sg * D * 0.3); ctx.lineTo(-0.11 * L, sg * D * 0.3); ctx.lineTo(-0.4 * L, sg * L * 0.92); ctx.lineTo(-0.3 * L, sg * L * 0.92); ctx.closePath(); ctx.fill(); ctx.restore(); };
    sailBar(-1);
    ctx.fillStyle = finFill(0.85); ctx.restore();
    ctx.save(); ctx.transform(1, 0, -sailA, 1, sailA * D * 0.42, 0);
    ctx.beginPath();
    ctx.moveTo(0.08 * L, D * 0.42);
    ctx.quadraticCurveTo(-0.1 * L, L * 0.75, -0.4 * L, L * 0.98);
    ctx.quadraticCurveTo(-0.3 * L, L * 0.45, -0.42 * L, D * 0.12);
    ctx.closePath();
    ctx.fill(); ctx.strokeStyle = shade(fin, -0.4, 0.55); ctx.lineWidth = lw * 0.7; ctx.stroke(); sailBar(1); ctx.restore();
    ctx.strokeStyle = finFill(0.85);
    ctx.lineWidth = lw * 1.2;
    ctx.beginPath();
    ctx.moveTo(0.14 * L, D * 0.4);
    ctx.quadraticCurveTo(0.05 * L, L * 0.6, -0.08 * L + Math.sin(phase) * 0.03 * L, L * 0.95);
    ctx.stroke();
    const bp = () => {
      ctx.beginPath();
      ctx.moveTo(0.5 * L, D * 0.02);
      ctx.bezierCurveTo(0.42 * L, -D * 0.35, 0.2 * L, -D * 0.52, 0.02 * L, -D * 0.5);
      ctx.bezierCurveTo(-0.22 * L, -D * 0.45, -0.38 * L, -D * 0.2, -0.44 * L, 0);
      ctx.bezierCurveTo(-0.38 * L, D * 0.2, -0.22 * L, D * 0.45, 0.02 * L, D * 0.5);
      ctx.bezierCurveTo(0.2 * L, D * 0.52, 0.42 * L, D * 0.3, 0.5 * L, D * 0.02);
      ctx.closePath();
    };
    bp();
    const g = ctx.createLinearGradient(0, -D / 2, 0, D / 2);
    g.addColorStop(0, shade(body, -0.2));
    g.addColorStop(0.5, body);
    g.addColorStop(1, shade(body, 0.4));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    bp();
    ctx.clip();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
    if (sp.id === 'tr_angelfish') {
      ctx.fillRect(0.33 * L - 0.025 * L, -L, 0.05 * L, 2 * L);                // through the eye
      ctx.fillRect(0.15 * L - 0.02 * L, -L, 0.04 * L, L * 0.95);             // behind the gill cover, ending above the belly
      ctx.fillRect(-0.07 * L - 0.04 * L, -L, 0.08 * L, 2 * L);               // the main bar
      ctx.fillRect(-0.37 * L - 0.025 * L, -L, 0.05 * L, 2 * L);              // at the tail base
    } else [0.3, 0.0, -0.3].forEach(x => ctx.fillRect(x * L - 0.035 * L, -L, 0.07 * L, 2 * L));
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.fillRect(-L, -D * 0.5, 2 * L, D * 0.3);
    ctx.restore();
    bp();
    ctx.strokeStyle = shade(body, -0.5, 0.45);
    ctx.lineWidth = lw;
    ctx.stroke();
    // gill cover and a clear pectoral fin that rows (angelfish steer and hover with it)
    ctx.strokeStyle = shade(body, -0.5, 0.35); ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(0.2 * L, -D * 0.02, D * 0.2, -0.9, 0.9); ctx.stroke();
    ctx.save(); ctx.translate(0.2 * L, D * 0.1); ctx.rotate(0.5 + Math.sin(phase * 2) * 0.35); ctx.scale(1, 0.75 + 0.25 * Math.cos(phase * 2));
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-0.1 * L, -0.07 * L, -0.2 * L, -0.01 * L); ctx.quadraticCurveTo(-0.12 * L, 0.06 * L, 0, 0); ctx.closePath();
    ctx.fillStyle = finFill(0.4); ctx.fill(); ctx.strokeStyle = finFill(0.7); ctx.lineWidth = lw * 0.7; ctx.stroke(); ctx.restore();
    drawFishEye(ctx, 0.33 * L, -D * 0.12, Math.max(0.9, L * 0.05), '#dc2626');
  }

  function drawEelLoach(ctx, sp, w, h, phase) {
    const L = Math.max(4, Math.min(w / 1.05, h / 0.42));
    const N = 20;
    const pts = [];
    for (let i = 0; i <= N; i++) {
      const s = i / N;
      pts.push({ x: 0.5 * L - s * L, y: Math.sin(s * Math.PI * 1.6 - phase * 1.2) * L * 0.05 * s, th: L * 0.065 * (1 - 0.55 * s) + L * 0.01 });
    }
    const path = () => {
      ctx.beginPath();
      pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y - p.th) : ctx.moveTo(p.x + p.th * 0.6, p.y)));
      for (let i = N; i >= 0; i--) ctx.lineTo(pts[i].x, pts[i].y + pts[i].th);
      ctx.closePath();
    };
    const last = pts[N];
    ctx.beginPath();
    ctx.ellipse(last.x - L * 0.03, last.y, L * 0.045, L * 0.03, 0, 0, Math.PI * 2);
    ctx.fillStyle = mixColor(sp.color, sp.finColor, 0.4, 0.8);
    ctx.fill();
    path();
    const g = ctx.createLinearGradient(0, -L * 0.07, 0, L * 0.07);
    g.addColorStop(0, shade(sp.color, -0.15));
    g.addColorStop(1, shade(sp.color, 0.45));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    path();
    ctx.clip();
    ctx.fillStyle = 'rgba(41, 22, 10, 0.9)';
    for (let i = 1; i < N - 1; i += 2) {
      const p = pts[i], q = pts[i + 1];
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - p.th * 1.3);
      ctx.lineTo(q.x, q.y - q.th * 1.3);
      ctx.lineTo(q.x, q.y + q.th * 0.45);
      ctx.lineTo(p.x, p.y + p.th * 0.45);
      ctx.fill();
    }
    ctx.restore();
    drawFishEye(ctx, 0.42 * L, -L * 0.012, Math.max(0.8, L * 0.016), '#d6d3d1');
  }

  function drawCrustacean(ctx, sp, w, h, phase) {
    const cray = sp.shape === 'crayfish';
    const L = Math.max(4, Math.min(w / (sp.id === 'sh_kr_river_prawn' ? 1.55 : cray ? 1.4 : sp.id === 'sh_pinocchio' ? 1.4 : 1.25), h / (cray ? 0.72 : 0.62)));
    const col = sp.color, acc = sp.finColor;
    const lw = Math.max(0.5, L * 0.014);
    const banded = sp.id === 'sh_crs';
    const id = sp.id, prawn = id === 'sh_kr_river_prawn', cpo = id === 'sh_cpo', pino = id === 'sh_pinocchio', pal = id === 'sh_kr_palaemon';
    // how see-through the shell is: glass shrimps and the wild Korean shrimps are clear, the coloured dwarf shrimps opaque
    const tA = { sh_amano: 0.6, sh_pinocchio: 0.52, sh_kr_palaemon: 0.58, sh_kr_shrimp: 0.72, sh_kr_river_prawn: 0.72, sh_blue_velvet: 0.86 }[id] || 1;
    const translucent = tA < 0.8;
    const P = (s) => ({ x: 0.36 * L - s * 0.72 * L, y: -0.02 * L + Math.pow(Math.max(0, s - 0.35), 2) * 0.55 * L * (cray ? 0.35 : 1) });
    const TH = (s) => L * (prawn ? 0.125 : cray ? 0.15 : pino ? 0.092 : 0.11) * (s < 0.4 ? 1 : 1 - (s - 0.4) * 0.95);
    if (prawn) ctx.translate(-0.2 * L, 0); else if (cray) ctx.translate(-0.08 * L, 0); else if (pino) ctx.translate(-0.08 * L, 0);

    ctx.strokeStyle = mixColor(col, '#ffffff', 0.2, 0.75);
    ctx.lineWidth = lw;
    for (let k = 0; k < 5; k++) {
      const p = P(0.08 + k * 0.06);
      const sw = Math.sin(phase * 2 + k) * 0.02 * L;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y + TH(0.1) * 0.7);
      ctx.lineTo(p.x + 0.03 * L + sw, p.y + TH(0.1) + 0.06 * L);
      ctx.lineTo(p.x + 0.05 * L + sw, p.y + TH(0.1) + 0.11 * L);
      ctx.stroke();
    }
    for (let k = 0; k < 4; k++) {
      const s = 0.46 + k * 0.1;
      const p = P(s);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y + TH(s) * 0.8);
      ctx.lineTo(p.x + 0.02 * L, p.y + TH(s) + 0.05 * L + Math.sin(phase * 4 + k) * 0.01 * L);
      ctx.stroke();
    }
    if (prawn) {
      [0, 1].forEach(k => {   // long, thin second legs reaching forward, small slim pincers
        const p = P(0.06), ex = 0.84 * L + k * 0.04 * L, ey = 0.12 * L + k * 0.06 * L;
        ctx.strokeStyle = shade(acc, -0.1 * k, 0.9); ctx.lineWidth = Math.max(0.7, L * 0.014); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x, p.y + 0.07 * L); ctx.quadraticCurveTo(0.55 * L, 0.2 * L + k * 0.03 * L, ex, ey); ctx.stroke();
        ctx.lineWidth = Math.max(0.6, L * 0.011);
        ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + 0.09 * L, ey - 0.025 * L); ctx.moveTo(ex, ey); ctx.lineTo(ex + 0.085 * L, ey + 0.012 * L); ctx.stroke();
      });
    } else if (cray) {
      const cs = cpo ? 0.6 : 1;   // the dwarf crayfish has short, slim claws
      [0, 1].forEach(k => {
        const p = P(0.04);
        const cx = 0.66 * L + k * 0.04 * L, cy = 0.05 * L + k * 0.05 * L;
        ctx.strokeStyle = shade(col, -0.1);
        ctx.lineWidth = L * 0.035 * (cpo ? 0.6 : 1);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y + 0.06 * L);
        ctx.quadraticCurveTo(0.5 * L, 0.14 * L + k * 0.03 * L, cx - 0.14 * L * cs + 0.04 * L, cy);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(cx - (1 - cs) * 0.08 * L, cy, 0.14 * L * cs, 0.055 * L * cs * (cpo ? 0.75 : 1), -0.1, 0, Math.PI * 2);
        const cg = ctx.createLinearGradient(cx, cy - 0.05 * L, cx, cy + 0.05 * L);
        cg.addColorStop(0, shade(col, 0.15));
        cg.addColorStop(1, shade(col, -0.3));
        ctx.fillStyle = cg;
        ctx.fill();
        ctx.strokeStyle = shade(col, -0.55, 0.8);
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(cx - (1 - cs) * 0.08 * L + 0.02 * L * cs, cy);
        ctx.lineTo(cx - (1 - cs) * 0.08 * L + 0.15 * L * cs, cy - 0.005 * L);
        ctx.stroke();
      });
    }

    const S = 24, top = [], bot = [];
    for (let i = 0; i <= S; i++) {
      const s = i / S;
      const p = P(s), q = P(Math.min(1, s + 0.01)), r = P(Math.max(0, s - 0.01));
      const dx = q.x - r.x, dy = q.y - r.y, len = Math.hypot(dx, dy) || 1;
      const nX = -dy / len, nY = dx / len;
      top.push({ x: p.x + nX * TH(s), y: p.y + nY * TH(s) });
      bot.push({ x: p.x - nX * TH(s), y: p.y - nY * TH(s) });
    }
    const head = P(0);
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(head.x + TH(0) * 0.5, head.y);
      top.forEach(p => ctx.lineTo(p.x, p.y));
      for (let i = bot.length - 1; i >= 0; i--) ctx.lineTo(bot[i].x, bot[i].y);
      ctx.closePath();
    };
    const pe = P(1);
    ctx.save();
    ctx.translate(pe.x, pe.y);
    ctx.rotate(0.9 + Math.sin(phase) * 0.08);
    (cray && !prawn ? [-0.75, -0.25, 0.25, 0.75] : [-0.5, 0, 0.5]).forEach(k => {
      ctx.beginPath();
      ctx.ellipse(-0.07 * L, k * 0.05 * L, (cray && !prawn ? 0.1 : 0.09) * L, (cray && !prawn ? 0.04 : 0.03) * L, k * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = mixColor(col, acc, 0.35, 0.85 * tA);
      ctx.fill();
      if (pino) { ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(216, 50, 42, 0.85)'; ctx.fillRect(-0.18 * L, -0.2 * L, 0.05 * L, 0.4 * L); ctx.restore(); }   // red tips on the tail fan
    });
    ctx.restore();

    bodyPath();
    const bg = ctx.createLinearGradient(0, -L * 0.15, 0, L * 0.2);
    bg.addColorStop(0, shade(col, -0.25, 0.95 * tA));
    bg.addColorStop(0.5, mixColor(col, col, 0, 0.92 * tA * (translucent ? 0.85 : 1)));
    bg.addColorStop(1, shade(col, 0.35, 0.92 * tA));
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.save();
    bodyPath();
    ctx.clip();
    if (banded) {
      const segs = [[0, 0.22, acc], [0.38, 0.55, acc], [0.72, 0.86, acc]];
      segs.forEach(([a, bb, c]) => {
        const pa = P(a), pb = P(bb);
        ctx.fillStyle = mixColor(c, c, 0, 0.9);
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y - L * 0.3);
        ctx.lineTo(pb.x, pb.y - L * 0.3);
        ctx.lineTo(pb.x, pb.y + L * 0.3);
        ctx.lineTo(pa.x, pa.y + L * 0.3);
        ctx.fill();
      });
    }
    const along = (off, wd, c, s0 = 0, s1 = 1) => {   // a line along the body at a fraction of its half-height (+ toward the back)
      ctx.strokeStyle = c; ctx.lineWidth = wd; ctx.lineCap = 'round'; ctx.beginPath();
      for (let i = Math.round(s0 * S); i <= Math.round(s1 * S); i++) { const q = P(i / S), t = top[i], x = q.x + (t.x - q.x) * off, y = q.y + (t.y - q.y) * off; i === Math.round(s0 * S) ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.stroke();
    };
    if (sp.id === 'sh_amano') {   // two rows of red-brown dashes and a pale line along the back
      for (let s = 0.1; s < 0.95; s += 0.05) {
        const p = P(s);
        [0.3, -0.25].forEach((o, r) => { ctx.beginPath(); ctx.ellipse(p.x, p.y - TH(s) * o, Math.max(0.6, L * (r ? 0.007 : 0.011)), Math.max(0.5, L * 0.006), 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(120, 53, 15, 0.75)'; ctx.fill(); });
      }
      along(0.95, L * 0.03, 'rgba(250, 245, 230, 0.6)', 0.02, 0.92);
    }
    if (id === 'sh_yellow') along(1, L * 0.09, 'rgba(255, 243, 176, 0.92)', 0, 0.95);   // the golden back stripe
    if (id === 'sh_blue_bolt') {   // blue head fading to white over the abdomen, no bands
      const a = P(0.25), b2 = P(0.72), fg = ctx.createLinearGradient(a.x, 0, b2.x, 0); fg.addColorStop(0, 'rgba(244, 248, 251, 0)'); fg.addColorStop(1, 'rgba(244, 248, 251, 0.97)');
      ctx.fillStyle = fg; ctx.fillRect(-L, -L, 2 * L, 2 * L);
    }
    if (id === 'sh_kr_shrimp' || prawn) {   // fine dark mottling, a pale line along the back
      const rr = seededRandom(id);
      for (let i = 0; i < 40; i++) { const s0 = rr() * 0.95, q = P(s0); ctx.beginPath(); ctx.arc(q.x, q.y + (rr() - 0.5) * 1.6 * TH(s0), Math.max(0.4, L * (0.004 + rr() * 0.005)), 0, Math.PI * 2); ctx.fillStyle = 'rgba(74, 67, 50, 0.55)'; ctx.fill(); }
      if (!prawn) along(0.95, L * 0.022, 'rgba(217, 207, 168, 0.75)', 0.02, 0.9);
    }
    if (pino) along(0.05, L * 0.012, 'rgba(216, 50, 42, 0.85)', 0.3, 0.95);   // one thin red line along the side
    if (pal) {   // stripe shrimp: slanted dark lines on the head shield, a narrow band at each abdominal joint
      ctx.strokeStyle = 'rgba(46, 42, 34, 0.75)'; ctx.lineWidth = Math.max(0.6, L * 0.01);
      [0.06, 0.15, 0.25].forEach(s0 => { const q = P(s0); ctx.beginPath(); ctx.moveTo(q.x + 0.03 * L, q.y - TH(s0) * 0.9); ctx.lineTo(q.x - 0.05 * L, q.y + TH(s0) * 0.7); ctx.stroke(); });
      ctx.lineWidth = Math.max(0.7, L * 0.013);
      [0.4, 0.52, 0.63, 0.73, 0.82, 0.9].forEach(s0 => { const i = Math.round(s0 * S); ctx.beginPath(); ctx.moveTo(top[i].x, top[i].y); ctx.quadraticCurveTo(P(s0).x - 0.02 * L, P(s0).y, bot[i].x, bot[i].y); ctx.stroke(); });
    }
    if (cpo) { along(0.62, L * 0.02, 'rgba(181, 85, 26, 0.8)', 0.02, 0.92); along(0.12, L * 0.016, 'rgba(181, 85, 26, 0.6)', 0.05, 0.9); }   // two darker lines along the back
    ctx.strokeStyle = shade(col, -0.45, 0.45);
    ctx.lineWidth = lw * 0.8;
    [0.4, 0.52, 0.63, 0.73, 0.82, 0.9].forEach(s => {
      const i = Math.round(s * S);
      ctx.beginPath();
      ctx.moveTo(top[i].x, top[i].y);
      ctx.quadraticCurveTo(P(s).x - 0.02 * L, P(s).y, bot[i].x, bot[i].y);
      ctx.stroke();
    });
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.beginPath();
    ctx.ellipse(head.x - 0.12 * L, head.y - TH(0) * 0.45, 0.14 * L, TH(0) * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    bodyPath();
    ctx.strokeStyle = shade(col, -0.5, 0.5);
    ctx.lineWidth = lw * 0.8;
    ctx.stroke();

    ctx.fillStyle = pino ? 'rgba(216, 50, 42, 0.95)' : mixColor(col, '#ffffff', 0.1, 0.9);
    const rl = pino ? 0.3 : (pal || prawn) ? 0.24 : cray ? 0.08 : 0.17, rh = pino ? 0.85 : (pal || prawn) ? 0.55 : cray ? 0.3 : 0.7;
    ctx.beginPath();
    ctx.moveTo(head.x, head.y - TH(0) * (pino ? 0.35 : 0.45));
    ctx.lineTo(head.x + rl * L, head.y - TH(0) * rh);
    ctx.lineTo(head.x, head.y - TH(0) * (pino ? 0.2 : 0.05));
    ctx.fill();
    if (pal) {   // long thin clawed front legs
      ctx.strokeStyle = shade(col, -0.35, 0.8); ctx.lineWidth = Math.max(0.6, L * 0.009);
      [0, 1].forEach(k => { const q = P(0.08 + k * 0.04), ex = head.x + (0.16 + k * 0.04) * L, ey = head.y + TH(0) * (1.9 + k * 0.3);
        ctx.beginPath(); ctx.moveTo(q.x, q.y + TH(0) * 0.7); ctx.quadraticCurveTo(q.x + 0.06 * L, ey + 0.03 * L, ex, ey); ctx.lineTo(ex + 0.04 * L, ey - 0.012 * L); ctx.moveTo(ex, ey); ctx.lineTo(ex + 0.038 * L, ey + 0.008 * L); ctx.stroke(); });
    }
    if (sp._marks) drawCrustMarks(ctx, sp._marks, P, TH, L);
    drawFishEye(ctx, head.x - 0.02 * L, head.y - TH(0) * 0.25, Math.max(0.8, L * 0.028), '#1f2937');
    ctx.strokeStyle = mixColor(acc, '#e2e8f0', 0.5, 0.7);
    ctx.lineWidth = lw * 0.7;
    const sw = Math.sin(phase) * 0.04 * L;
    ctx.beginPath();
    ctx.moveTo(head.x + 0.02 * L, head.y);
    ctx.quadraticCurveTo(head.x + 0.3 * L, head.y - 0.18 * L, head.x + 0.08 * L + sw, head.y - 0.3 * L);
    ctx.moveTo(head.x + 0.02 * L, head.y + 0.01 * L);
    ctx.quadraticCurveTo(head.x + 0.25 * L, head.y - 0.05 * L, head.x - 0.2 * L - sw, head.y - 0.26 * L);
    ctx.moveTo(head.x + 0.02 * L, head.y);
    ctx.lineTo(head.x + 0.14 * L, head.y - 0.08 * L);
    ctx.stroke();
  }

  function drawSnail(ctx, sp, w, h, phase) {
    const L = Math.max(4, Math.min(w / 1.25, h / 0.95));
    const col = sp.color, acc = sp.finColor;
    const lw = Math.max(0.5, L * 0.014);
    if (sp.id === 'sh_kr_mussel') {
      // a mussel half sunk in the bed: long oval shell with growth rings, pale foot and two siphons
      const open = 0.5 + 0.5 * Math.sin(phase * 0.35);
      ctx.fillStyle = 'rgba(240, 226, 200, 0.9)';
      ctx.beginPath(); ctx.ellipse(0.3 * L, 0.3 * L, 0.16 * L, 0.05 * L * (0.5 + open), 0.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(214, 190, 150, 0.95)';
      ctx.beginPath(); ctx.ellipse(-0.47 * L, 0.02 * L, 0.035 * L, 0.03 * L * (0.6 + open * 0.6), 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-0.45 * L, 0.11 * L, 0.03 * L, 0.025 * L * (0.6 + open * 0.6), 0, 0, Math.PI * 2); ctx.fill();
      const g = ctx.createLinearGradient(0, -0.28 * L, 0, 0.34 * L);
      g.addColorStop(0, shade(col, 0.35)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, -0.4));
      const shell = () => { ctx.beginPath(); ctx.moveTo(-0.46 * L, 0.1 * L); ctx.bezierCurveTo(-0.44 * L, -0.2 * L, 0.02 * L, -0.34 * L, 0.3 * L, -0.2 * L); ctx.bezierCurveTo(0.5 * L, -0.1 * L, 0.52 * L, 0.2 * L, 0.3 * L, 0.3 * L); ctx.bezierCurveTo(0.02 * L, 0.38 * L, -0.4 * L, 0.34 * L, -0.46 * L, 0.1 * L); ctx.closePath(); };
      shell(); ctx.fillStyle = g; ctx.fill();
      ctx.save(); shell(); ctx.clip();
      ctx.strokeStyle = shade(acc, 0.1, 0.55); ctx.lineWidth = Math.max(0.5, L * 0.012);
      for (let k = 1; k <= 5; k++) { ctx.beginPath(); ctx.ellipse(0.16 * L, -0.2 * L, 0.13 * L * k, 0.1 * L * k, 0.12, 0, Math.PI * 2); ctx.stroke(); }
      ctx.fillStyle = shade(acc, 0.45, 0.5); ctx.beginPath(); ctx.ellipse(0.16 * L, -0.2 * L, 0.07 * L, 0.05 * L, 0.12, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      shell(); ctx.strokeStyle = shade(col, -0.6, 0.7); ctx.lineWidth = lw; ctx.stroke();
      return;
    }
    const ext = Math.sin(phase * 0.5) * 0.02 * L;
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

    if (id === 'sh_kr_snail' || id === 'sh_kr_mud_snail') {
      // one smooth cone lying on the bottom, apex up and back. 다슬기: long and narrow (about 2.5 : 1) with a worn pale tip;
      // 논우렁이: a wide, rounded body whorl and a short pointed spire, a brown lid in the opening
      const mud = id === 'sh_kr_mud_snail', Lc = (mud ? 0.48 : 0.64) * L, rB = (mud ? 0.24 : 0.135) * L, nW = mud ? 3 : 7, bulge = mud ? 0.1 : 0.1;
      ctx.save(); ctx.translate((mud ? 0.12 : 0.18) * L, (mud ? 0.17 : 0.22) * L); ctx.rotate(mud ? 0.95 : 0.36);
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
    if (dome) {
      // nerites: a low half-dome that hugs the surface, the tiny spire off to the rear; stripes run from the top down to the rim
      const horn = id === 'sh_horn_snail', y0 = 0.31 * L;
      const shell = () => { ctx.beginPath(); ctx.moveTo(-0.42 * L, y0); ctx.bezierCurveTo(-0.46 * L, 0.06 * L, -0.3 * L, -0.12 * L, -0.12 * L, -0.13 * L); ctx.bezierCurveTo(0.14 * L, -0.15 * L, 0.44 * L, -0.02 * L, 0.42 * L, y0); ctx.closePath(); };
      const g = ctx.createRadialGradient(-0.12 * L, -0.12 * L, 0.03 * L, -0.05 * L, 0.05 * L, 0.5 * L);
      g.addColorStop(0, shade(col, 0.35)); g.addColorStop(0.6, col); g.addColorStop(1, shade(col, -0.4));
      shell(); ctx.fillStyle = g; ctx.fill();
      ctx.save(); shell(); ctx.clip();
      const ax = -0.24 * L, ay = -0.08 * L;   // the spire
      ctx.strokeStyle = mixColor(acc, acc, 0, 0.88); ctx.lineJoin = 'round';
      const nS = horn ? 5 : 9;
      for (let i = 0; i < nS; i++) {
        const t = (i + 0.5) / nS, tx = -0.6 * L + t * 1.2 * L, ty = y0 + 0.02 * L, sx = ax + (t - 0.5) * 0.36 * L, sy = ay - 0.08 * L;
        ctx.lineWidth = horn ? 0.055 * L : 0.03 * L;
        ctx.beginPath(); ctx.moveTo(sx, sy);
        for (let k = 1; k <= 7; k++) { const f = k / 7, zz = (k % 2 ? 1 : -1) * (horn ? 0 : 0.03 * L); ctx.lineTo(sx + (tx - sx) * f + zz, sy + (ty - sy) * f); }
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'; ctx.beginPath(); ctx.ellipse(-0.05 * L, -0.06 * L, 0.18 * L, 0.04 * L, -0.1, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      shell(); ctx.strokeStyle = shade(col, -0.55, 0.65); ctx.lineWidth = lw; ctx.stroke();
      ctx.beginPath(); ctx.arc(ax, ay, 0.025 * L, 0, Math.PI * 2); ctx.fillStyle = shade(col, -0.3); ctx.fill();
      if (horn) {   // a few thin horns on the upper rear shoulder, pointing back
        ctx.fillStyle = '#1e1b14';
        [[-0.36, -0.02, -2.5], [-0.27, -0.09, -2.15], [-0.15, -0.13, -1.85], [-0.41, 0.09, -2.8]].forEach(([x, y, a]) => {
          const bx = x * L, by = y * L; ctx.beginPath(); ctx.moveTo(bx - 0.015 * L, by); ctx.lineTo(bx + Math.cos(a) * 0.12 * L, by + Math.sin(a) * 0.12 * L); ctx.lineTo(bx + 0.015 * L, by + 0.01 * L); ctx.fill(); });
      }
      return;
    }
    const R = (sp.id === 'sh_apple_snail' ? 0.36 : 0.32) * L;
    const cx = -0.02 * L, cy = 0.04 * L;
    const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    g.addColorStop(0, shade(col, 0.4));
    g.addColorStop(0.55, col);
    g.addColorStop(1, shade(col, -0.45));
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();
    if (sp.id === 'sh_nerite' || sp.id === 'sh_horn_snail') {
      ctx.strokeStyle = mixColor(acc, acc, 0, 0.85);
      ctx.lineWidth = R * (sp.id === 'sh_nerite' ? 0.1 : 0.07);
      for (let i = -6; i <= 6; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + i * R * 0.28, cy - R);
        ctx.bezierCurveTo(cx + i * R * 0.28 + R * 0.3, cy - R * 0.3, cx + i * R * 0.28 - R * 0.3, cy + R * 0.3, cx + i * R * 0.28 + R * 0.1, cy + R);
        ctx.stroke();
      }
    } else {
      ctx.strokeStyle = shade(col, -0.25, 0.35);
      ctx.lineWidth = lw;
      for (let r = R * 0.3; r < R; r += R * 0.16) {
        ctx.beginPath();
        ctx.arc(cx + R * 0.2, cy - R * 0.1, r, Math.PI * 0.8, Math.PI * 2.1);
        ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();
    ctx.ellipse(cx - R * 0.35, cy - R * 0.45, R * 0.35, R * 0.18, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = shade(col, -0.6, 0.75);
    ctx.lineWidth = lw * 1.2;
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 3.6; a += 0.15) {
      const r = R * 0.06 + (a / (Math.PI * 3.6)) * R * 0.8;
      const x = cx + R * 0.18 + Math.cos(a + Math.PI) * r;
      const y = cy - R * 0.08 + Math.sin(a + Math.PI) * r * 0.92;
      if (a === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.strokeStyle = shade(col, -0.55, 0.6);
    ctx.lineWidth = lw;
    ctx.stroke();
    if (sp.id === 'sh_horn_snail') {
      ctx.fillStyle = shade(acc, -0.1);
      for (let k = 0; k < 5; k++) {
        const a = -Math.PI * 0.9 + k * 0.4;
        const bx = cx + Math.cos(a) * R, by = cy + Math.sin(a) * R;
        ctx.beginPath();
        ctx.moveTo(bx - R * 0.07, by);
        ctx.lineTo(bx + Math.cos(a) * R * 0.25, by + Math.sin(a) * R * 0.25);
        ctx.lineTo(bx + R * 0.07, by);
        ctx.fill();
      }
    }
  }

  function drawAxolotl(ctx, sp, w, h, phase) {
    const L = Math.max(4, Math.min(w / 1.05, h / 0.62));
    const col = sp.color, acc = sp.finColor;
    const lw = Math.max(0.5, L * 0.012);
    const sw = Math.sin(phase) * 0.04 * L;
    const rnd = seededRandom(sp.id);
    ctx.translate(0, 0.04 * L);
    ctx.beginPath();
    ctx.moveTo(0.05 * L, -0.08 * L);
    ctx.quadraticCurveTo(-0.3 * L, -0.15 * L, -0.5 * L, sw - 0.01 * L);
    ctx.quadraticCurveTo(-0.3 * L, 0.1 * L + sw * 0.3, 0.0, 0.08 * L);
    ctx.closePath();
    ctx.fillStyle = mixColor(col, '#ffffff', 0.2, 0.55);
    ctx.fill();
    const limb = (x, y, back) => {
      ctx.strokeStyle = shade(col, back ? -0.25 : -0.08);
      ctx.lineWidth = L * 0.035;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 0.04 * L, y + 0.09 * L);
      ctx.lineTo(x + 0.08 * L, y + 0.12 * L);
      ctx.stroke();
      ctx.lineWidth = L * 0.012;
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath();
        ctx.moveTo(x + 0.08 * L, y + 0.12 * L);
        ctx.lineTo(x + 0.11 * L, y + 0.12 * L + k * 0.02 * L);
        ctx.stroke();
      }
    };
    limb(0.2 * L, 0.05 * L, true);
    limb(-0.12 * L, 0.06 * L, true);
    const bp = () => {
      ctx.beginPath();
      ctx.moveTo(0.5 * L, 0.0);
      ctx.bezierCurveTo(0.5 * L, -0.1 * L, 0.38 * L, -0.12 * L, 0.26 * L, -0.1 * L);
      ctx.bezierCurveTo(0.18 * L, -0.08 * L, 0.0, -0.09 * L, -0.15 * L, -0.07 * L);
      ctx.quadraticCurveTo(-0.35 * L, -0.04 * L + sw * 0.3, -0.5 * L, sw);
      ctx.quadraticCurveTo(-0.35 * L, 0.04 * L + sw * 0.3, -0.15 * L, 0.08 * L);
      ctx.bezierCurveTo(0.0, 0.1 * L, 0.18 * L, 0.09 * L, 0.26 * L, 0.1 * L);
      ctx.bezierCurveTo(0.38 * L, 0.11 * L, 0.5 * L, 0.08 * L, 0.5 * L, 0.0);
      ctx.closePath();
    };
    bp();
    const g = ctx.createLinearGradient(0, -0.1 * L, 0, 0.1 * L);
    g.addColorStop(0, shade(col, -0.18));
    g.addColorStop(0.5, col);
    g.addColorStop(1, shade(col, 0.3));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    bp();
    ctx.clip();
    if (sp.id === 'ax_wild' || sp.id === 'ax_melanoid') {
      for (let i = 0; i < 30; i++) {
        ctx.beginPath();
        ctx.arc(-0.45 * L + rnd() * 0.9 * L, (rnd() - 0.5) * 0.18 * L, L * (0.006 + rnd() * 0.012), 0, Math.PI * 2);
        ctx.fillStyle = sp.id === 'ax_wild' ? 'rgba(28, 25, 23, 0.6)' : 'rgba(148, 163, 184, 0.25)';
        ctx.fill();
      }
    }
    if (sp.id === 'ax_golden') {
      for (let i = 0; i < 25; i++) {
        ctx.beginPath();
        ctx.arc(-0.45 * L + rnd() * 0.9 * L, (rnd() - 0.5) * 0.18 * L, L * 0.007, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 251, 235, 0.8)';
        ctx.fill();
      }
    }
    ctx.restore();
    bp();
    ctx.strokeStyle = shade(col, -0.4, 0.5);
    ctx.lineWidth = lw;
    ctx.stroke();
    for (let k = 0; k < 3; k++) {
      const bx = 0.25 * L - k * 0.035 * L, by = -0.07 * L;
      const tx = 0.16 * L - k * 0.09 * L + Math.sin(phase * 2 + k) * 0.015 * L;
      const ty = -0.24 * L + k * 0.045 * L;
      ctx.strokeStyle = shade(acc, -0.1);
      ctx.lineWidth = L * 0.018;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx - 0.02 * L, (by + ty) / 2 - 0.02 * L, tx, ty);
      ctx.stroke();
      ctx.strokeStyle = mixColor(acc, acc, 0, 0.85);
      ctx.lineWidth = Math.max(0.5, L * 0.008);
      for (let f = 0.25; f <= 1; f += 0.12) {
        const px = bx + (tx - bx) * f, py = by + (ty - by) * f;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - 0.03 * L, py - 0.012 * L);
        ctx.moveTo(px, py);
        ctx.lineTo(px + 0.022 * L, py - 0.022 * L);
        ctx.stroke();
      }
    }
    limb(0.22 * L, 0.06 * L, false);
    limb(-0.1 * L, 0.07 * L, false);
    drawFishEye(ctx, 0.39 * L, -0.045 * L, Math.max(0.8, L * 0.018), sp.id === 'ax_golden' ? '#fbcfe8' : '#1f2937');
    ctx.strokeStyle = shade(col, -0.5, 0.7);
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(0.49 * L, 0.025 * L);
    ctx.quadraticCurveTo(0.45 * L, 0.05 * L, 0.38 * L, 0.035 * L);
    ctx.stroke();
  }


  // ---- Plants ----
  function plantLeaf(ctx, x, y, len, wid, ang, fill, opts = {}) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    if (opts.lobes) {   // deeply cut leaf: lobes point forward, the cuts reach almost to the midrib
      const n = opts.lobes, cut = opts.cut ?? 0.24, side = (sg) => {
        const P = [];
        for (let i = 0; i < n; i++) {
          const k0 = (i + 0.15) / (n + 0.6), k1 = (i + 0.95) / (n + 0.6), env = 0.55 + 0.45 * Math.sin(Math.min(1, k1 * 1.25) * Math.PI);
          P.push([len * k0, sg * wid * cut * 0.7], [len * (k1 + 0.04), sg * wid * 1.15 * env], [len * (k1 + 0.02), sg * wid * cut]);
        }
        return P;
      };
      const U = side(-1), D = side(1).reverse();
      for (let i = 0; i < U.length; i += 3) { ctx.lineTo(U[i][0], U[i][1]); ctx.quadraticCurveTo(U[i][0] + (U[i + 1][0] - U[i][0]) * 0.35, U[i + 1][1], U[i + 1][0], U[i + 1][1]); ctx.lineTo(U[i + 2][0], U[i + 2][1]); }
      ctx.quadraticCurveTo(len * 0.9, -wid * 0.3, len, 0); ctx.quadraticCurveTo(len * 0.9, wid * 0.3, D[0][0], D[0][1]);
      for (let i = 0; i < D.length; i += 3) { ctx.lineTo(D[i + 1][0], D[i + 1][1]); ctx.quadraticCurveTo(D[i + 2][0] + (D[i + 1][0] - D[i + 2][0]) * 0.35, D[i + 1][1], D[i + 2][0], D[i + 2][1]); }
    } else if (opts.wavy) {
      const n = 8;
      for (let i = 1; i <= n; i++) { const k = i / n; ctx.lineTo(len * k, -Math.sin(k * Math.PI) * wid * (i % 2 ? 1.1 : 0.82)); }
      for (let i = n - 1; i >= 1; i--) { const k = i / n; ctx.lineTo(len * k, Math.sin(k * Math.PI) * wid * (i % 2 ? 0.82 : 1.1)); }
    } else {
      const tip = opts.round ? 0.7 : 0.45;
      ctx.bezierCurveTo(len * 0.15, -wid * 1.1, len * tip, -wid * 1.15, len, 0);
      ctx.bezierCurveTo(len * tip, wid * 1.15, len * 0.15, wid * 1.1, 0, 0);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.clip();   // gloss, midrib and veins stay inside the leaf outline
    if (opts.gloss) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.beginPath();
      ctx.ellipse(len * 0.45, -wid * 0.45, len * 0.4, wid * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    if (opts.rib) {
      ctx.strokeStyle = opts.rib;
      ctx.lineWidth = Math.max(0.35, wid * 0.12);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(len * 0.93, 0);
      ctx.stroke();
      if (opts.veins) {
        ctx.lineWidth = Math.max(0.3, wid * 0.06);
        for (let i = 1; i <= opts.veins; i++) {
          const k = i / (opts.veins + 1);
          const vw = wid * 0.8 * Math.sin(k * Math.PI);
          ctx.beginPath();
          ctx.moveTo(len * k, 0); ctx.lineTo(len * (k + 0.1), -vw);
          ctx.moveTo(len * k, 0); ctx.lineTo(len * (k + 0.1), vw);
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  function stemPlant(ctx, rnd, w, base, H, time, cfg) {
    // part of a clump: leaves keep the whole plant's size and spacing, and the clump shares the stems out between its parts
    const wl = w * (PLANT_CLUMP ? PLANT_CLUMP.dens : 1);
    const stems = PLANT_CLUMP ? Math.max(1, Math.round(cfg.stems * 1.6 / PLANT_CLUMP.k)) : cfg.stems;
    // where the leaf nodes sit along a stem of this length: wide apart low down (old growth), closing up toward the tip
    const nodeFs = (len) => {
      const ll = cfg.leafLen * wl, out = [];
      for (let d = ll * 0.4; d < len - ll * 0.15; d += Math.max(2.5, ll * ((cfg.whorl ? 0.74 : 0.86) - 0.4 * d / len) * (cfg.gap || 1) * (0.85 + rnd() * 0.3))) out.push(d / len);
      return out;
    };
    // one node: a pair of leaves (every other pair turned toward the viewer, so seen short) or a whorl of fine needles
    const node = (x, y, ang, f, i) => {
      const col = cfg.colorAt(f, rnd());
      const ll = cfg.leafLen * wl * (0.66 + 0.34 * Math.min(1, f / 0.3)) * (f > 0.9 ? 0.74 : 1) * (0.86 + rnd() * 0.28);
      if (cfg.whorl) {
        ctx.strokeStyle = col; ctx.lineWidth = Math.max(0.45, wl * 0.01);
        const open = 0.4 + rnd() * 0.2;
        for (let k = 0; k < 8; k++) {
          const a = ang + (k < 4 ? -1 : 1) * (open + (k % 4) * 0.27 + (rnd() - 0.5) * 0.1), l = ll * (0.82 + rnd() * 0.3);
          ctx.beginPath(); ctx.moveTo(x, y);
          ctx.quadraticCurveTo(x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.6 - l * 0.1, x + Math.cos(a) * l, y + Math.sin(a) * l);
          ctx.stroke();
        }
      } else if (cfg.alt) {   // one leaf per node, left and right in turn (heteranthera's narrow grass-like leaves)
        const side = i % 2 ? -1 : 1;
        plantLeaf(ctx, x, y, ll, cfg.leafWid * wl, ang + side * cfg.spread + (rnd() - 0.5) * 0.25, col, { rib: cfg.rib });
      } else {
        const fore = i % 2 === 1, opts = { rib: cfg.rib, round: cfg.round, lobes: cfg.lobes, cut: cfg.cut, wavy: cfg.wavy };
        const L = fore ? ll * 0.58 : ll, W = cfg.leafWid * wl * (fore ? 1.1 : 1), sp = cfg.spread * (fore ? 0.55 : 1);
        plantLeaf(ctx, x, y, L, W, ang - sp + (rnd() - 0.5) * 0.3, col, opts);
        plantLeaf(ctx, x, y, L * (0.9 + rnd() * 0.2), W, ang + sp + (rnd() - 0.5) * 0.3, col, opts);
      }
    };
    // the growing tip: a small tuft of young leaves closing over the end of the stem
    const crown = (x, y, ang) => {
      const col = cfg.colorAt(1, rnd()), ll = cfg.leafLen * wl * 0.6;
      if (cfg.whorl) {
        ctx.strokeStyle = col; ctx.lineWidth = Math.max(0.45, wl * 0.01);
        for (let k = -2; k <= 2; k++) { const a = ang + k * 0.24; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * ll * 0.8, y + Math.sin(a) * ll * 0.8); ctx.stroke(); }
      } else {
        const opts = { rib: cfg.rib, round: cfg.round, lobes: cfg.lobes, cut: cfg.cut };
        [-0.42, 0.42, 0].forEach(d => plantLeaf(ctx, x, y, ll * (d ? 0.9 : 1), cfg.leafWid * wl * 0.75, ang + d, col, opts));
      }
    };
    for (let s = 0; s < stems; s++) {
      const x0 = (s - (stems - 1) / 2) * w * 0.22 + (rnd() - 0.5) * w * 0.13;
      const hh = H * (0.62 + rnd() * 0.38);
      const lean = (rnd() - 0.5) * 0.34, bow = (rnd() - 0.5) * w * 0.16;   // each stem leans and bows its own way
      const pt = (f) => ({ x: x0 + lean * f * hh * 0.35 + Math.sin(f * Math.PI) * bow * (1 - f * 0.4) + Math.sin(time * (1.2 + SJ.PLANT_FLOW.s) + s * 1.3 + f * 2.2) * f * f * w * (0.025 * Math.min(1.3, SJ.PLANT_FLOW.flex ?? 1) + 0.16 * SJ.PLANT_FLOW.s) + SJ.PLANT_FLOW.bias * f * f * hh * 0.5, y: base - f * hh });
      const tr = surfTrail(rnd, x0, H, w);
      if (tr) {   // reached the surface: up, over, and along it, with leaves all the way
        const P = trailPath(x0, base, tr, (f, hv) => ({ x: x0 + lean * f * hv * 0.35 + Math.sin(time * (1.2 + SJ.PLANT_FLOW.s) + s * 1.3 + f * 2.2) * f * f * w * 0.05, y: base - f * hv }), time, s);
        const Lt = P[P.length - 1].s;
        ctx.strokeStyle = cfg.stemColor; ctx.lineWidth = Math.max(0.6, wl * 0.02);
        ctx.beginPath(); P.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
        nodeFs(Lt).forEach((f, i) => { const q = pathAt(P, Lt * f); node(q.x, q.y, q.ang, Math.min(1, (Lt * f) / P.vEnd), i); });
        { const q = pathAt(P, Lt); crown(q.x, q.y, q.ang); }
        continue;
      }
      ctx.strokeStyle = cfg.stemColor;
      ctx.lineWidth = Math.max(0.6, wl * 0.02);
      ctx.beginPath();
      for (let i = 0; i <= 14; i++) { const p = pt(i / 14); if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }
      ctx.stroke();
      const dir = (f) => { const p = pt(Math.max(0, f - 0.02)), q = pt(Math.min(1, f + 0.02)); return Math.atan2(q.y - p.y, q.x - p.x); };
      nodeFs(hh).forEach((f, i) => { const p = pt(f); node(p.x, p.y, dir(f), f, i); });
      { const p = pt(1); crown(p.x, p.y, dir(1)); }
    }
  }

  SJ.PLANT_FLOW = { s: 0, bias: 0 };   // set per plant from the circulation pump's stream while drawing
  SJ.PLANT_ATTACH = null;   // set while drawing a plant tied onto stone / wood: { lo, hi } px to the stone's edges
  let PLANT_CLUMP = null;    // set while drawing one part of a clump: { k: parts in the clump, dens: whole plant width / this part's width }
  SJ.PLANT_SURF = null;     // set while drawing a plant grown taller than the water: { y: the surface (local px), over: how much too tall }
  // overgrown and not trimmed: a stem / blade that reaches the surface bends over and trails along it (null = stays upright).
  // Draws its own random numbers only for overgrown plants, so every other plant keeps exactly its usual look.
  function surfTrail(rnd, x0, H, w) {
    const S = SJ.PLANT_SURF;
    if (!S) return null;
    const r1 = rnd(), r2 = rnd();
    if (r1 > Math.min(1, 0.3 + S.over * 1.6)) return null;
    const ext = Math.min(S.maxExt, H * Math.min(1.4, S.over) * (0.45 + r2 * 0.55));
    if (ext < 4) return null;
    return { topY: S.y + 3, ext, r: Math.min(ext * 0.3, Math.max(3, w * 0.12)), dir: x0 > w * 0.04 ? 1 : x0 < -w * 0.04 ? -1 : (r2 < 0.5 ? -1 : 1) };
  }
  // centreline of a trailing stem / blade: up to just under the surface, a short bend, then along the surface
  function trailPath(x0, base, tr, upAt, time, k) {
    const aEnd = tr.a ?? Math.PI / 2, nb = tr.n || 5, hv = Math.max(4, base - tr.topY - tr.r * Math.sin(aEnd)), P = [];
    for (let i = 0; i <= 14; i++) P.push(upAt(i / 14, hv));
    const T = P[P.length - 1], cx = T.x + tr.dir * tr.r, cy = T.y;
    for (let i = 1; i <= nb; i++) { const a = i / nb * aEnd; P.push({ x: cx - tr.dir * tr.r * Math.cos(a), y: cy - tr.r * Math.sin(a) }); }
    const n = aEnd < Math.PI / 2 ? 0 : Math.max(3, Math.ceil((tr.ext - tr.r) / 4));
    for (let i = 1; i <= n; i++) { const u = (tr.ext - tr.r) * i / n; P.push({ x: cx + tr.dir * u, y: tr.topY + Math.sin(u * 0.09 + time * 0.8 + k) * 1.1 * (tr.n ? Math.min(1, u / 24) : 1) }); }
    let L = 0; P.forEach((p, i) => { p.s = i ? (L += Math.hypot(p.x - P[i - 1].x, p.y - P[i - 1].y)) : 0; });
    P.vEnd = P[14].s;
    return P;
  }
  function pathAt(P, s) {   // point and heading at arc length s
    let i = 1; while (i < P.length - 1 && P[i].s < s) i++;
    const a = P[i - 1], b = P[i], t = b.s > a.s ? Math.max(0, Math.min(1, (s - a.s) / (b.s - a.s))) : 0;
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, ang: Math.atan2(b.y - a.y, b.x - a.x) };
  }
  // rhizome ends: ±0.3w normally; tied onto a stone it stays within the stone's top
  function attachSpan(w) {
    if (!SJ.PLANT_ATTACH) return [-0.3 * w, 0.3 * w];
    let a = Math.max(-0.3 * w, Math.min(-2, SJ.PLANT_ATTACH.lo)), b = Math.min(0.3 * w, Math.max(2, SJ.PLANT_ATTACH.hi));
    if (b - a < 6) { const m = (a + b) / 2; a = m - 3; b = m + 3; }
    return [a, b];
  }
  // tied onto wood / stone: every leaf and stem gathers into one point at the base, tucked onto the surface like a
  // plant rooted in the substrate (no knot, no loose roots) → reads as attached from any angle, nothing over open water
  const ATTACH_GATHER = 0.1;   // how much of a free plant's leaf-base spread survives when tied on
  function rootKnot(ctx, w, base, color, top = false) {
    if (!top) return;
    const r = Math.max(1, Math.min(3, w * 0.022));   // just closes the tiny gap where the leaf bases meet
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(0, base - r * 0.2, r, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  let CUR_PLANT_SEED = '';   // the plant being drawn (its own random stream for rhizome and roots, so the leaves keep their look)
  // a creeping rhizome along surface points P ([x, y] local px): fine roots first (gripping, or hanging at the ends),
  // then the rhizome itself — tapered, a little knobbly, darker underneath
  function creepRhizome(ctx, P, w, color, rootCol, hang = 0, lwk = 0.04) {
    const r = seededRandom(`rz|${CUR_PLANT_SEED}|${P.length}`), n = P.length - 1;
    const span = Math.abs(P[n][0] - P[0][0]);
    const lw = Math.max(0.9, Math.min(w * lwk, span * 0.1 + 0.8));
    const hangAt = r() < 0.5 ? 0 : 1;   // only one end lets a long root hang free
    ctx.lineCap = 'round';
    const nr = Math.max(4, Math.round(n * 0.9));
    for (let k = 0; k < nr; k++) {   // roots: thin, curly, each its own length
      const t = (k + r() * 0.8) / nr, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i;
      const x = P[i][0] + (P[i + 1][0] - P[i][0]) * f, y = P[i][1] + (P[i + 1][1] - P[i][1]) * f;
      const end = k === 0 || k === nr - 1, free = end && (k ? 1 : 0) === hangAt;
      const len = Math.min(w * (0.03 + r() * 0.05), span * 0.35 + 2) + (free ? hang * (0.5 + r() * 0.6) : 0);
      const dx = (r() - 0.5) * Math.min(w * 0.06, span * 0.3) + (end ? (k ? 1 : -1) * len * 0.45 : 0);   // end roots curl outward, round the edge
      ctx.strokeStyle = rootCol; ctx.lineWidth = Math.max(0.35, w * (0.005 + r() * 0.004));
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + dx * 0.2, y + len * 0.4, x + dx + (r() - 0.5) * w * 0.03, y + len * 0.6, x + dx * 0.8, y + len);
      ctx.stroke();
    }
    const seg = (wid, col, dy) => {
      ctx.strokeStyle = col;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, taper = 0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, 0.15 + t * 0.85));
        ctx.lineWidth = Math.max(0.6, wid * taper);
        ctx.beginPath(); ctx.moveTo(P[i][0], P[i][1] + dy); ctx.lineTo(P[i + 1][0], P[i + 1][1] + dy); ctx.stroke();
      }
    };
    seg(lw * 1.25, 'rgba(20, 14, 8, 0.55)', lw * 0.25);   // shadow / underside
    seg(lw, color, 0);
    seg(lw * 0.35, 'rgba(255, 245, 220, 0.18)', -lw * 0.3);   // a soft highlight on top
    ctx.fillStyle = color;
    for (let i = 1; i < n; i += 2) { ctx.beginPath(); ctx.ellipse(P[i][0], P[i][1], lw * 0.6, lw * 0.5, 0, 0, Math.PI * 2); ctx.fill(); }   // nodes
  }
  function floorRhizomePts(w, base) {
    const r = seededRandom(`rzp|${CUR_PLANT_SEED}`), [x0, x1] = attachSpan(w), P = [];
    const ph = r() * 6;
    for (let i = 0; i <= 10; i++) { const x = x0 + (x1 - x0) * i / 10; P.push([x, base - 0.5 + Math.sin(i * 0.9 + ph) * w * 0.012 + (r() - 0.5) * w * 0.008]); }
    return P;
  }
  function rhizome(ctx, w, base, color) {
    if (SJ.PLANT_ATTACH) { rootKnot(ctx, w, base, color); return; }
    creepRhizome(ctx, floorRhizomePts(w, base), w, color, 'rgba(196, 178, 140, 0.45)', 0, 0.026);
  }

  // ---- parametric art for the extended plant catalogue ----
  const PLANT_ART = {
    pl_dwarf_sag: { form: 'grass', n: 14, bw: 0.032, hmin: 0.55, spread: 0.85, tilt: 0.5, c0: '#15803d', c1: '#86efac' },
    pl_marsilea: { form: 'carpet', leaf: 0.05, clover: true, c0: '#166534', c1: '#4ade80' },
    pl_staurogyne: { form: 'stem', stems: 5, leafLen: 0.17, leafWid: 0.036, spread: 1.15, stemColor: '#3f6212', rib: 'rgba(236, 252, 203, 0.4)', c0: '#15803d', c1: '#4ade80' },
    pl_riccia: { form: 'carpet', leaf: 0.03, c0: '#4d9a0f', c1: '#bef264' },
    pl_crypto_parva: { form: 'rosette', n: 8, len: 0.8, lw: 0.05, c0: '#15803d', c1: '#4ade80' },
    pl_pogostemon: { form: 'rosette', n: 10, len: 0.7, lw: 0.07, wavy: true, c0: '#16a34a', c1: '#a3e635' },
    pl_christmas_moss: { alias: 'pl_moss' },
    pl_anubias_barteri: { form: 'epiphyte', n: 7, leafLen: 0.5, leafWid: 0.16, c0: '#14532d', c1: '#15803d' },
    pl_crypto_green: { form: 'rosette', n: 9, len: 0.85, lw: 0.09, c0: '#15803d', c1: '#65a30d' },
    pl_sagittaria: { form: 'grass', n: 12, bw: 0.034, hmin: 0.6, spread: 0.7, tilt: 0.35, c0: '#166534', c1: '#4ade80' },
    pl_blyxa: { form: 'grass', n: 18, bw: 0.02, hmin: 0.5, spread: 0.5, tilt: 0.9, c0: '#4d7c0f', c1: '#bef264' },
    pl_alternanthera: { form: 'stem', stems: 4, leafLen: 0.2, leafWid: 0.038, spread: 1.0, stemColor: '#7f1d1d', rib: 'rgba(254, 205, 211, 0.3)', c0: '#5b1a36', c1: '#a8234a' },
    pl_tiger_lotus: { form: 'lily', n: 5, c0: '#9f1239', c1: '#e11d48' },
    pl_echinodorus_ozelot: { form: 'rosette', n: 9, len: 0.82, lw: 0.125, spots: 10, c0: '#2f7a2a', c1: '#86c95a' },
    pl_pearlweed: { form: 'stem', stems: 5, leafLen: 0.12, leafWid: 0.05, spread: 1.3, stemColor: '#4d7c0f', round: true, c0: '#4d7c0f', c1: '#bef264' },
    pl_ludwigia_repens: { form: 'stem', stems: 4, leafLen: 0.14, leafWid: 0.05, spread: 0.95, stemColor: '#7c2d12', round: true, c0: '#4d7c0f', c1: '#84cc16', tip: '#dc2626', tipStart: 0.55 },
    pl_rotala_rotundifolia: { form: 'stem', stems: 5, leafLen: 0.12, leafWid: 0.03, spread: 1.05, stemColor: '#be185d', c0: '#65a30d', c1: '#a3e635', tip: '#f472b6', tipStart: 0.6 },
    pl_rotala_wallichii: { form: 'stem', stems: 4, leafLen: 0.1, leafWid: 0.012, spread: 1, stemColor: '#9f1239', whorl: true, c0: '#a16207', c1: '#f97316', tip: '#ef4444', tipStart: 0.35 },
    pl_limnophila: { form: 'stem', stems: 4, leafLen: 0.13, leafWid: 0.012, spread: 1, stemColor: '#4d7c0f', whorl: true, c0: '#65a30d', c1: '#d9f99d' },
    pl_cabomba: { form: 'stem', stems: 4, leafLen: 0.16, leafWid: 0.012, spread: 1.25, stemColor: '#3f6212', whorl: true, c0: '#16a34a', c1: '#86efac' },
    pl_bacopa: { form: 'stem', stems: 4, leafLen: 0.11, leafWid: 0.045, spread: 0.7, stemColor: '#365314', round: true, c0: '#4d7c0f', c1: '#a3e635' },
    pl_water_wisteria: { form: 'stem', stems: 3, leafLen: 0.27, leafWid: 0.075, spread: 1.2, stemColor: '#4d7c0f', lobes: 4, rib: 'rgba(236, 252, 203, 0.45)', c0: '#65a30d', c1: '#bef264' },
    pl_vallisneria_spiralis: { form: 'grass', n: 11, bw: 0.042, hmin: 0.7, spread: 0.6, tilt: 0.25, twist: true, c0: '#15803d', c1: '#86efac' },
    pl_crinum: { form: 'grass', n: 10, bw: 0.025, hmin: 0.8, spread: 0.4, tilt: 0.6, wavy: true, c0: '#14532d', c1: '#16a34a' },
    pl_aponogeton: { form: 'rosette', n: 9, len: 1.0, lw: 0.06, wavy: true, c0: '#4d7c0f', c1: '#a3e635' },
    pl_hydrilla: { form: 'stem', stems: 4, leafLen: 0.1, leafWid: 0.02, spread: 1, stemColor: '#14532d', whorl: true, c0: '#14532d', c1: '#4ade80' },
    pl_myriophyllum: { form: 'stem', stems: 4, leafLen: 0.15, leafWid: 0.012, spread: 1.15, stemColor: '#365314', whorl: true, c0: '#3f6212', c1: '#a3e635' },
    pl_trapa: { form: 'trapa', n: 9, toothed: true, c0: '#2f7a2a', c1: '#6aa72f' },
    pl_egeria: { form: 'stem', stems: 4, leafLen: 0.09, leafWid: 0.03, spread: 1, stemColor: '#3f6212', whorl: true, c0: '#166534', c1: '#4ade80' },
    pl_water_sprite: { form: 'rosette', n: 9, len: 0.9, lw: 0.12, lobes: 5, cut: 0.14, c0: '#4d7c0f', c1: '#a3e635' },
    pl_hydrocotyle_trip: { form: 'carpet', leaf: 0.062, tri: true, c0: '#15803d', c1: '#86efac' },
    pl_pennywort: { form: 'stem', stems: 3, leafLen: 0.16, leafWid: 0.08, spread: 1.3, stemColor: '#4d7c0f', round: true, c0: '#16a34a', c1: '#86efac' },
    pl_heteranthera: { form: 'stem', stems: 5, leafLen: 0.21, leafWid: 0.014, spread: 0.6, gap: 0.42, alt: true, stemColor: '#3f6212', c0: '#15803d', c1: '#86efac' },
    pl_ammannia: { form: 'stem', stems: 4, leafLen: 0.25, leafWid: 0.022, spread: 1.0, gap: 0.62, stemColor: '#7c2d12', c0: '#a3541e', c1: '#e08a4a', tip: '#d9482b', tipStart: 0.5 },
    pl_ludwigia_palustris: { form: 'stem', stems: 4, leafLen: 0.13, leafWid: 0.05, spread: 0.95, stemColor: '#7f1d1d', round: true, c0: '#6b4a1e', c1: '#b3243f', tip: '#d92b4b', tipStart: 0.4 },
    pl_hygro_pinnatifida: { form: 'rosette', n: 8, len: 0.72, lw: 0.085, lobes: 5, cut: 0.3, rib: 'rgba(254, 215, 170, 0.45)', c0: '#6b3a1e', c1: '#7a8a2a' },
    pl_anubias_petite: { form: 'epiphyte', n: 8, leafLen: 0.27, leafWid: 0.12, c0: '#14532d', c1: '#16a34a' },
    pl_pellia: { form: 'carpet', leaf: 0.04, c0: '#15803d', c1: '#bbf7d0' },
    pl_fissidens: { alias: 'pl_moss' },
    pl_flame_moss: { form: 'grass', n: 12, bw: 0.02, hmin: 0.6, spread: 0.5, tilt: 0.3, twist: true, c0: '#14532d', c1: '#4ade80' },
    pl_anubias_coffeefolia: { form: 'epiphyte', n: 6, leafLen: 0.42, leafWid: 0.13, wavy: true, c0: '#1b5a2e', c1: '#4a5a26' },
    pl_azolla: { form: 'pads', n: 7, r: 0.085, root: 0.12, cols: ['#5f9a2f', '#7aa83a', '#a5543a', '#8a3a30'] },
    pl_water_hyacinth: { form: 'hyacinth' },
    pl_mosaic: { form: 'trapa', n: 14, c0: '#4a8a2a', c1: '#b0452f' },
    pl_rotala_hra: { form: 'stem', stems: 5, leafLen: 0.13, leafWid: 0.014, spread: 0.95, gap: 0.55, stemColor: '#9a3412', c0: '#b45309', c1: '#f97316', tip: '#dc2626', tipStart: 0.5 },
    pl_rotala_macrandra: { form: 'stem', stems: 4, leafLen: 0.13, leafWid: 0.055, spread: 1.0, stemColor: '#881337', round: true, c0: '#9f1239', c1: '#e11d48', tip: '#fb7185', tipStart: 0.6 },
    pl_ludwigia_arcuata: { form: 'stem', stems: 5, leafLen: 0.18, leafWid: 0.009, spread: 0.5, gap: 0.5, stemColor: '#9a3412', c0: '#a16207', c1: '#ea580c', tip: '#dc2626', tipStart: 0.45 },
    pl_alternanthera_mini: { form: 'stem', stems: 6, leafLen: 0.13, leafWid: 0.04, gap: 0.75, spread: 1.15, stemColor: '#7f1d1d', rib: 'rgba(254, 205, 211, 0.3)', c0: '#6b1d3a', c1: '#b0264f' },
    pl_proserpinaca: { form: 'stem', stems: 4, leafLen: 0.17, leafWid: 0.042, spread: 1.15, stemColor: '#7c4a12', lobes: 5, cut: 0.4, c0: '#65a30d', c1: '#c98a1e', tip: '#ea580c', tipStart: 0.5 },
    pl_pogostemon_stellatus: { form: 'stem', stems: 3, leafLen: 0.19, leafWid: 0.014, spread: 1.2, stemColor: '#4d5a1e', whorl: true, c0: '#5f7a1e', c1: '#b0b83a', tip: '#b77ad8', tipStart: 0.6 },
    pl_eriocaulon: { form: 'rosette', n: 26, len: 0.85, lw: 0.012, fan: 3.0, c0: '#65a30d', c1: '#d9f99d' },
    pl_crypto_balansae: { form: 'grass', n: 9, bw: 0.04, hmin: 0.6, spread: 0.45, tilt: 0.5, wavy: true, twist: true, c0: '#3f5a1a', c1: '#8a9a3e' },
    pl_potamogeton: { form: 'stem', stems: 4, leafLen: 0.19, leafWid: 0.03, spread: 1.0, stemColor: '#6b5a2a', wavy: true, rib: 'rgba(60, 50, 20, 0.5)', c0: '#4d6b1e', c1: '#9aa843' },
    pl_eleocharis_vivipara: { form: 'grass', n: 24, bw: 0.008, hmin: 0.55, spread: 0.7, tilt: 0.7, c0: '#3f8a1e', c1: '#a3e635' },
  };

  function drawPlantForm(ctx, id, p, rnd, w, h, base, H, time, sway, fan) {
    const pick = () => mixColor(p.c0, p.c1, rnd());
    if (p.form === 'stem') {
      const ts = p.tipStart ?? 2;
      stemPlant(ctx, rnd, w, base, H, time, {
        stems: p.stems, spacing: 0.07, leafLen: p.leafLen, leafWid: p.leafWid, spread: p.spread, stemColor: p.stemColor,
        round: !!p.round, whorl: !!p.whorl, gap: p.gap, alt: !!p.alt, lobes: p.lobes, cut: p.cut, wavy: !!p.wavy, rib: p.rib || (p.round ? 'rgba(236, 252, 203, 0.45)' : undefined),
        colorAt: (f, r) => (p.tip && f >= ts ? mixColor(p.c1, p.tip, Math.min(1, (f - ts) / Math.max(0.05, 1 - ts)) * 0.9 + r * 0.1) : mixColor(p.c0, p.c1, f * 0.6 + r * 0.3))
      });
    } else if (p.form === 'grass') {
      ctx.lineCap = 'round';
      for (let i = 0; i < p.n; i++) {
        const x0 = (rnd() - 0.5) * w * p.spread;
        const hh = H * (p.hmin + rnd() * (1 - p.hmin));
        const tilt = (rnd() - 0.5) * p.tilt + sway(i, 0.7);
        const col = pick();
        ctx.strokeStyle = col;
        ctx.lineWidth = Math.max(0.8, w * p.bw);
        const tr = surfTrail(rnd, x0, H, w);
        if (tr) {   // a blade that reached the surface bends over and lies along it
          const P = trailPath(x0, base, tr, (f, hv) => ({ x: x0 + tilt * 0.4 * hv * f * f + (p.wavy ? Math.sin(f * 14 + i) * w * 0.025 * f : 0), y: base - f * hv }), time, i);
          ctx.beginPath(); P.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
          ctx.strokeStyle = 'rgba(236, 253, 245, 0.2)'; ctx.lineWidth = Math.max(0.3, w * p.bw * 0.28);
          ctx.beginPath(); P.forEach((q, k) => (k ? ctx.lineTo(q.x, q.y) : ctx.moveTo(q.x, q.y))); ctx.stroke();
          continue;
        }
        ctx.beginPath();
        if (p.wavy) {
          ctx.moveTo(x0, base);
          for (let k = 1; k <= 14; k++) {
            const f = k / 14;
            ctx.lineTo(x0 + tilt * hh * f * 0.8 + SJ.PLANT_FLOW.bias * f * f * hh * 0.35 + Math.sin(f * 14 + i + time * SJ.PLANT_FLOW.s * 2) * w * 0.025 * f, base - hh * f);
          }
        } else {
          ctx.moveTo(x0, base);
          ctx.bezierCurveTo(x0, base - hh * 0.4, x0 + tilt * hh * 0.5, base - hh * 0.75, x0 + tilt * hh + SJ.PLANT_FLOW.bias * hh * 0.3, base - hh * (1 - Math.abs(SJ.PLANT_FLOW.bias) * 0.18));
        }
        ctx.stroke();
        if (p.twist) {
          ctx.strokeStyle = 'rgba(236, 253, 245, 0.35)';
          ctx.lineWidth = Math.max(0.4, w * p.bw * 0.3);
          ctx.beginPath();
          for (let k = 0; k <= 12; k++) {
            const f = k / 12, tx = x0 + tilt * hh * f * 0.9 + Math.sin(f * 18 + i) * w * p.bw * 0.4;
            if (k === 0) ctx.moveTo(tx, base - hh * f); else ctx.lineTo(tx, base - hh * f);
          }
          ctx.stroke();
        } else {
          ctx.strokeStyle = 'rgba(236, 253, 245, 0.18)';
          ctx.lineWidth = Math.max(0.3, w * p.bw * 0.25);
          ctx.beginPath();
          ctx.moveTo(x0, base);
          ctx.bezierCurveTo(x0, base - hh * 0.4, x0 + tilt * hh * 0.5, base - hh * 0.75, x0 + tilt * hh, base - hh);
          ctx.stroke();
        }
      }
    } else if (p.form === 'rosette') {
      for (let i = 0; i < p.n; i++) {
        const ang = fan(p.n, i, p.fan || 2.2) + (rnd() - 0.5) * 0.2 + sway(i, 0.5);
        const len = H * p.len * (0.7 + rnd() * 0.3) * (1 - Math.abs(ang + Math.PI / 2) * (p.fan ? 0.08 : 0.22));
        if (p.wavy) {
          ctx.save();
          ctx.translate(0, base); ctx.rotate(ang);
          ctx.beginPath(); ctx.moveTo(0, 0);
          const wd = w * p.lw;
          for (let k = 0; k <= 16; k++) { const f = k / 16; ctx.lineTo(len * f, Math.sin(f * 20) * wd * 0.35 - wd * Math.sin(f * Math.PI) * 0.5); }
          for (let k = 16; k >= 0; k--) { const f = k / 16; ctx.lineTo(len * f, Math.sin(f * 20 + 1) * wd * 0.35 + wd * Math.sin(f * Math.PI) * 0.5); }
          ctx.closePath(); ctx.fillStyle = pick(); ctx.fill();
          ctx.restore();
        } else {
          plantLeaf(ctx, 0, base, len, w * p.lw, ang, pick(), p.lobes ? { lobes: p.lobes, cut: p.cut, rib: p.rib || 'rgba(220, 252, 231, 0.4)' } : { rib: 'rgba(220, 252, 231, 0.5)', veins: 3, gloss: true });
          if (p.spots) {
            ctx.fillStyle = 'rgba(110, 30, 24, 0.6)';
            const ns = p.spots === true ? 4 : p.spots;
            for (let k = 0; k < ns; k++) {
              const f = 0.2 + rnd() * 0.65, off = ns > 4 ? (rnd() - 0.5) * w * p.lw * 1.1 * Math.sin(f * Math.PI) : 0;   // blotches all over the blade
              ctx.beginPath(); ctx.ellipse(Math.cos(ang) * len * f - Math.sin(ang) * off, base + Math.sin(ang) * len * f + Math.cos(ang) * off, Math.max(0.6, w * (ns > 4 ? 0.016 : 0.012)), Math.max(0.5, w * (ns > 4 ? 0.009 : 0.012)), ang, 0, Math.PI * 2); ctx.fill();
            }
          }
        }
      }
    } else if (p.form === 'epiphyte') {
      if (SJ.PLANT_ATTACH) rootKnot(ctx, w, base, '#3f2a14');
      else creepRhizome(ctx, floorRhizomePts(w, base), w, '#3f2a14', 'rgba(196, 178, 140, 0.45)', 0, 0.026);
      for (let i = 0; i < p.n; i++) {
        const ang = fan(p.n, i, 2.4) + sway(i, 0.3);
        const sx = (i / Math.max(1, p.n - 1) - 0.5) * w * 0.5 * (SJ.PLANT_ATTACH ? ATTACH_GATHER : 1);
        const pet = H * 0.18 * (0.7 + rnd() * 0.5);
        const px = sx + Math.cos(ang) * pet, py = base + Math.sin(ang) * pet;
        ctx.strokeStyle = '#14532d'; ctx.lineWidth = Math.max(0.6, w * 0.012);
        ctx.beginPath(); ctx.moveTo(sx, base); ctx.lineTo(px, py); ctx.stroke();
        plantLeaf(ctx, px, py, H * p.leafLen * (0.75 + rnd() * 0.3), w * p.leafWid, ang, pick(), p.wavy ? { rib: 'rgba(187, 247, 208, 0.3)', wavy: true, gloss: true } : { rib: 'rgba(187, 247, 208, 0.28)', veins: 4, gloss: true, round: true });
      }
      if (SJ.PLANT_ATTACH) rootKnot(ctx, w, base, '#14532d', true);   // the stems all meet in one point
    } else if (p.form === 'carpet') {
      ctx.fillStyle = 'rgba(20, 83, 45, 0.45)';
      ctx.beginPath(); ctx.ellipse(0, base - H * 0.12, w * 0.46, H * 0.25, 0, Math.PI, 0); ctx.fill();
      const n = Math.round(Math.min(110, Math.round(40 + w * 0.7)) * (p.tri ? 0.6 : 1));
      let lastX = null, lastY = 0;
      for (let i = 0; i < n; i++) {
        const x = (rnd() - 0.5) * w * 0.92;
        const mound = 1 - Math.pow(Math.abs(x) / (w * 0.46), 2);
        const y = base - rnd() * H * 0.8 * Math.max(0.2, mound);
        const r = Math.max(0.7, w * p.leaf * (0.7 + rnd() * 0.5));
        ctx.fillStyle = pick();
        if (p.tri) {
          // three fan lobes, each notched at its tip, on a thin trailing stem
          if (lastX !== null && Math.abs(x - lastX) < w * 0.13 && Math.abs(y - lastY) < H * 0.22) { ctx.strokeStyle = 'rgba(134, 239, 172, 0.32)'; ctx.lineWidth = Math.max(0.4, w * 0.006); ctx.beginPath(); ctx.moveTo(lastX, lastY); ctx.quadraticCurveTo((x + lastX) / 2, Math.max(y, lastY) + r * 0.8, x, y); ctx.stroke(); }
          lastX = x; lastY = y;
          const tilt = (rnd() - 0.5) * 0.7;
          for (let k = -1; k <= 1; k++) { const a = -Math.PI / 2 + tilt + k * 1.05, lx = x + Math.cos(a) * r * 0.62, ly = y + Math.sin(a) * r * 0.62;
            for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(lx + Math.cos(a + Math.PI / 2) * r * 0.2 * s2, ly + Math.sin(a + Math.PI / 2) * r * 0.2 * s2, r * 0.46, r * 0.3, a + s2 * 0.3, 0, Math.PI * 2); ctx.fill(); } }
          ctx.fillStyle = 'rgba(187, 247, 208, 0.6)'; ctx.beginPath(); ctx.arc(x, y, Math.max(0.3, r * 0.08), 0, Math.PI * 2); ctx.fill();
        } else if (p.clover) {
          for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(x + Math.cos(k * Math.PI / 2) * r * 0.55, y + Math.sin(k * Math.PI / 2) * r * 0.4, r * 0.5, r * 0.36, k * Math.PI / 2, 0, Math.PI * 2); ctx.fill(); }
        } else {
          ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.7, rnd() * 3, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (p.form === 'lily') {
      // tiger lotus: a bulb in the sand, long thin red stalks, and arrow-heart leaves notched where the stalk meets them,
      // with a finely toothed wavy edge, veins fanning out from the notch and darker tiger mottling
      const L = [];
      for (let i = 0; i < p.n; i++) {
        const ang = fan(p.n, i, 2.0) + (rnd() - 0.5) * 0.25 + sway(i, 0.4);
        const len = H * (0.22 + rnd() * 0.7);   // most leaves stay low on short stalks, one or two reach up
        L.push({ ang, len, px: Math.cos(ang) * len * 0.75, py: base + Math.sin(ang) * len, rx: w * 0.19 * (0.8 + rnd() * 0.4), flat: 0.32 + rnd() * 0.38,
          rot: (rnd() - 0.5) * 0.7 + Math.cos(ang) * 0.5, col: pick(), sd: rnd() * 6, k: rnd() });
      }
      ctx.lineCap = 'round';
      L.forEach(o => {
        ctx.strokeStyle = '#6b1420'; ctx.lineWidth = Math.max(0.6, w * 0.011);
        ctx.beginPath(); ctx.moveTo(0, base); ctx.quadraticCurveTo(o.px * 0.15, (base + o.py) / 2 + o.len * 0.1, o.px, o.py); ctx.stroke();
      });
      ctx.fillStyle = '#4a2e18'; ctx.beginPath(); ctx.ellipse(0, base - w * 0.015, w * 0.05, w * 0.03, 0, 0, Math.PI * 2); ctx.fill();
      L.sort((a, b) => a.k - b.k).forEach(o => {
        const R = o.rx, N = 56, pts = [];
        for (let k = 0; k < N; k++) {
          const t = k / N * Math.PI * 2, d = Math.abs(Math.atan2(Math.sin(t - Math.PI / 2), Math.cos(t - Math.PI / 2)));
          const notch = d < 0.42 ? 0.2 + 0.8 * Math.pow(d / 0.42, 0.8) : 1;
          const r = R * notch * (1 + 0.035 * Math.sin(t * 18 + o.sd) + 0.05 * Math.sin(t * 3 + o.sd)) * (1 - 0.08 * Math.sin(t));
          pts.push([Math.cos(t) * r, Math.sin(t) * r]);
        }
        ctx.save(); ctx.translate(o.px, o.py); ctx.rotate(o.rot); ctx.scale(1, o.flat);
        const path = new Path2D(); pts.forEach(([x, y], k) => (k ? path.lineTo(x, y) : path.moveTo(x, y))); path.closePath();
        const g = ctx.createRadialGradient(0, R * 0.25, R * 0.05, 0, 0, R * 1.05);
        g.addColorStop(0, mixColor(p.c1, '#fda4af', 0.1)); g.addColorStop(0.5, o.col); g.addColorStop(1, mixColor(p.c0, '#000000', 0.25));
        ctx.fillStyle = g; ctx.fill(path);
        ctx.save(); ctx.clip(path);
        ctx.fillStyle = 'rgba(55, 6, 18, 0.42)';
        for (let k = 0; k < 9; k++) { const a = rnd() * 6.3, rr = R * (0.2 + rnd() * 0.7); ctx.beginPath(); ctx.ellipse(Math.cos(a) * rr, Math.sin(a) * rr, R * (0.08 + rnd() * 0.1), R * (0.05 + rnd() * 0.07), a, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = 'rgba(96, 74, 24, 0.28)';
        for (let k = 0; k < 4; k++) { const a = rnd() * 6.3, rr = R * (0.3 + rnd() * 0.5); ctx.beginPath(); ctx.ellipse(Math.cos(a) * rr, Math.sin(a) * rr, R * 0.14, R * 0.09, a, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
        ctx.strokeStyle = 'rgba(255, 200, 210, 0.2)'; ctx.lineWidth = Math.max(0.3, w * 0.004);
        ctx.beginPath();
        for (let k = 0; k < 9; k++) { const t = Math.PI / 2 + 0.55 + k / 8 * (Math.PI * 2 - 1.1); ctx.moveTo(0, R * 0.18); ctx.lineTo(Math.cos(t) * R * 0.85, Math.sin(t) * R * 0.85); }
        ctx.stroke();
        ctx.strokeStyle = 'rgba(40, 4, 12, 0.5)'; ctx.lineWidth = Math.max(0.4, w * 0.005); ctx.stroke(path);
        ctx.restore();
      });
    } else if (p.form === 'pads') {
      const padY = -h * 0.2;
      ctx.strokeStyle = 'rgba(120, 90, 60, 0.6)'; ctx.lineWidth = Math.max(0.3, w * 0.005);
      for (let i = 0; i < p.n; i++) {
        const x = (i / (p.n - 1) - 0.5) * w * 0.8 + (rnd() - 0.5) * w * 0.05, rx = w * p.r * (0.75 + rnd() * 0.5), y = padY + (rnd() - 0.5) * rx * 0.3;
        floatRoots(ctx, x, y, w, h, time, rnd, { n: 2, len: p.root * 1.3, spread: 0.03, col: '150, 120, 90', alpha: 0.65, hairs: 0.008, lw: 0.005 });
        const col = p.cols[Math.floor(rnd() * p.cols.length)];
        for (let k = 0; k < 5; k++) {   // a frond is a cluster of tiny scale leaves
          ctx.fillStyle = shade(col, (rnd() - 0.5) * 0.3);
          ctx.beginPath(); ctx.ellipse(x + (k - 2) * rx * 0.38 + (rnd() - 0.5) * rx * 0.2, y + (rnd() - 0.5) * rx * 0.22, rx * 0.34, rx * 0.24, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (p.form === 'hyacinth') {
      const padY = -h * 0.2;
      floatRoots(ctx, 0, padY, w, h, time, rnd, { n: 13, len: 0.5, spread: 0.26, col: '128, 104, 150', alpha: 0.85, hairs: 0.016, lw: 0.008 });   // dark feathery roots
      const nL = 6;
      for (let i = 0; i < nL; i++) {
        const ang = fan(nL, i, 1.9) + (rnd() - 0.5) * 0.15, len = h * (0.13 + rnd() * 0.05);
        const bx = (i / (nL - 1) - 0.5) * w * 0.2, mx = bx + Math.cos(ang) * len * 0.55, my = padY + Math.sin(ang) * len * 0.55, tx = bx + Math.cos(ang) * len, ty = padY + Math.sin(ang) * len;
        const g = ctx.createLinearGradient(mx - w * 0.04, 0, mx + w * 0.04, 0); g.addColorStop(0, '#3f8a2a'); g.addColorStop(0.5, '#9ad85a'); g.addColorStop(1, '#3f8a2a');
        ctx.fillStyle = g;   // the swollen, air-filled stalk
        ctx.save(); ctx.translate((bx + mx) / 2, (padY + my) / 2); ctx.rotate(ang); ctx.beginPath(); ctx.ellipse(0, 0, len * 0.36, w * 0.045, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        ctx.strokeStyle = '#4d9a2f'; ctx.lineWidth = Math.max(0.6, w * 0.014); ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(tx, ty); ctx.stroke();
        plantLeaf(ctx, tx, ty, w * 0.15 * (0.85 + rnd() * 0.3), w * 0.07, ang, mixColor('#2f8a2a', '#6fc04a', rnd()), { round: true, gloss: true, rib: 'rgba(220, 252, 231, 0.35)', veins: 3 });
      }
    } else if (p.form === 'trapa') {
      const padY = -h * 0.2;
      floatRoots(ctx, 0, padY, w, h, time, rnd, { n: 7, len: 0.48, spread: 0.3, col: '190, 214, 160', alpha: 0.6, hairs: 0.012, lw: 0.007 });   // green, feathery underwater roots
      const ring = (n, rad, sz, off) => {
        const L = [];
        for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + off; L.push({ a, y: Math.sin(a) }); }
        L.sort((u, v) => u.y - v.y).forEach(({ a }) => {   // far leaves first
          const cx2 = Math.cos(a) * w * rad, cy2 = padY + Math.sin(a) * w * rad * 0.28, l = w * sz, wd = l * 0.72;
          ctx.save(); ctx.translate(cx2, cy2); ctx.scale(1, 0.5); ctx.rotate(a);
          ctx.beginPath(); ctx.moveTo(-l * 0.9, 0); ctx.lineTo(-l * 0.1, -wd);
          if (p.toothed) { for (let k = 0; k < 4; k++) { ctx.lineTo(l * (0.05 + k * 0.24), -wd * (1 - (k + 0.5) / 4) - wd * 0.12); ctx.lineTo(l * (0.17 + k * 0.24), -wd * (1 - (k + 1) / 4)); } for (let k = 3; k >= 0; k--) { ctx.lineTo(l * (0.17 + k * 0.24), wd * (1 - (k + 1) / 4)); ctx.lineTo(l * (0.05 + k * 0.24), wd * (1 - (k + 0.5) / 4) + wd * 0.12); } }
          else ctx.lineTo(l, 0);
          ctx.lineTo(-l * 0.1, wd); ctx.closePath();
          ctx.fillStyle = pick(); ctx.fill();
          ctx.strokeStyle = 'rgba(20, 50, 20, 0.35)'; ctx.lineWidth = Math.max(0.3, w * 0.004); ctx.stroke();
          ctx.restore();
        });
      };
      const n = p.n || 10;
      ring(n, 0.27, 0.11, 0); ring(Math.max(5, Math.round(n * 0.7)), 0.15, 0.085, 0.4); ring(5, 0.05, 0.055, 0.9);
    }
  }

  // one placed plant is drawn as a small group of plants ("포기") that grow into each other: the middle one tallest,
  // the outer ones a little shorter and leaning outward, each its own size and side → a natural clump instead of a column.
  // Low, wide carpets spread along the floor. Floating plants and plants tied onto stone / wood stay a single plant.
  function plantClumpParts(def, item, itemW, itemH, pcm) {
    if (def.zone === 'fl') return null;
    const carpet = pcm.h < pcm.w * 0.6;
    const k = item.size === 'S' ? 2 : 3;
    const rnd = seededRandom(`clump|${item.uid}`), parts = [];
    for (let i = 0; i < k; i++) {
      const u = i / (k - 1) - 0.5;                                   // -0.5 … 0.5 across the clump
      const edge = Math.abs(u) * 2;                                   // 0 in the middle … 1 at the ends
      const hs = carpet ? 0.9 + rnd() * 0.15 - edge * 0.12 : 1 - edge * (0.2 + rnd() * 0.12) + (rnd() - 0.5) * 0.08;
      parts.push({
        dx: u * itemW * (carpet ? 0.42 : 0.46) + (rnd() - 0.5) * itemW * 0.06,
        w: itemW * (carpet ? 0.76 : 0.68) * (0.92 + rnd() * 0.16),
        h: itemH * Math.min(1, hs),
        lean: carpet ? 0 : u * (0.16 + rnd() * 0.1),
        flip: rnd() < 0.5, seed: `${item.uid}#${i}`, t: rnd() * 3
      });
    }
    return parts.sort((a, b) => b.h - a.h);                           // tallest first, the shorter ones in front of it
  }
  const EPI_CROWNS = new Set(['pl_anubias', 'pl_anubias_barteri', 'pl_anubias_petite', 'pl_javafern', 'pl_javafern_windelov', 'pl_buce', 'pl_bolbitis', 'pl_javafern_narrow', 'pl_javafern_trident', 'pl_buce_red', 'pl_anubias_coffeefolia']);
  const EPI_LOOK = {   // rhizome colour, root colour
    pl_anubias: ['#4b3b26', 'rgba(196, 170, 120, 0.8)'], pl_anubias_barteri: ['#4b3b26', 'rgba(196, 170, 120, 0.8)'], pl_anubias_petite: ['#4b3b26', 'rgba(196, 170, 120, 0.8)'],
    pl_javafern: ['#4a3826', 'rgba(40, 28, 18, 0.85)'], pl_javafern_windelov: ['#4a3826', 'rgba(40, 28, 18, 0.85)'], pl_buce: ['#3f3a2a', 'rgba(150, 130, 95, 0.8)'], pl_bolbitis: ['#3f3a2a', 'rgba(40, 30, 20, 0.85)'],
    pl_javafern_narrow: ['#4a3826', 'rgba(40, 28, 18, 0.85)'], pl_javafern_trident: ['#4a3826', 'rgba(40, 28, 18, 0.85)'], pl_buce_red: ['#3f3a2a', 'rgba(150, 130, 95, 0.8)'], pl_anubias_coffeefolia: ['#4b3b26', 'rgba(196, 170, 120, 0.8)']
  };
  function drawEpiphyteOnSurface(ctx, def, item, itemW, itemH, time) {
    const A = SJ.PLANT_ATTACH, base = itemH * 0.46;
    const prof = A.prof && A.prof.length > 1 ? A.prof : [[A.lo, 0], [A.hi, 0]];
    const yAt = (x) => {
      if (x <= prof[0][0]) return prof[0][1];
      for (let i = 1; i < prof.length; i++) if (x <= prof[i][0]) { const a = prof[i - 1], b = prof[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / Math.max(1e-6, b[0] - a[0]); }
      return prof[prof.length - 1][1];
    };
    const rnd = seededRandom(`epi|${item.uid}`);
    const half = itemW * (item.size === 'S' ? 0.3 : 0.42);
    let x0 = Math.max(A.lo, -half), x1 = Math.min(A.hi, half);
    if (x1 - x0 < 6) { const m = (x0 + x1) / 2; x0 = m - 3; x1 = m + 3; }
    const narrow = (x1 - x0) < itemW * 0.25;
    const P = [];
    for (let i = 0; i <= 12; i++) { const x = x0 + (x1 - x0) * i / 12; P.push([x, base + yAt(x) - 0.5]); }
    const [rc, rootc] = EPI_LOOK[def.id] || EPI_LOOK.pl_anubias;
    CUR_PLANT_SEED = `${def.id}|${item.uid}`;
    // (the rhizome and its roots are not drawn on a stone or wood: a brown line across the hardscape read as clutter — the crowns sit straight on the surface)
    // crowns along the rhizome: the middle ones tallest and upright, the outer ones smaller and leaning out over the edge
    const n = narrow ? 1 + ((x1 - x0) > itemW * 0.12 ? 1 : 0) : Math.max(2, Math.min(5, Math.round((x1 - x0) / (itemW * 0.2)) + (item.size === 'L' ? 1 : 0)));
    const crowns = [];
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0 : i / (n - 1) - 0.5, x = x0 + (x1 - x0) * (u + 0.5) * 0.86 + (x1 - x0) * 0.07 + (rnd() - 0.5) * (x1 - x0) * 0.06;
      const slope = narrow && Math.abs(A.slope || 0) > 0.45 ? Math.atan(A.slope) * 1.6 : Math.atan2(yAt(x + 2) - yAt(x - 2), 4);
      // tilt is capped: the leaves still reach for the light
      const s = n === 1 ? 1 : (1 - Math.abs(u) * 0.45) * (0.88 + rnd() * 0.2);
      crowns.push({ x, y: base + yAt(x), rot: Math.max(-0.75, Math.min(0.75, slope * (n === 1 ? 0.3 : 0.5) + u * (0.7 + rnd() * 0.3))), s, flip: rnd() < 0.5, seed: `${item.uid}~${i}`, t: rnd() * 3 });
    }
    crowns.sort((a, b) => b.s - a.s);   // big ones behind, small ones in front
    const keep = SJ.PLANT_ATTACH;
    SJ.PLANT_ATTACH = { lo: -2, hi: 2, prof: null };   // each crown: its leaves meet in one point on the rhizome
    crowns.forEach(c => {
      const cw = itemW * (n === 1 ? 0.9 : 0.72) * c.s, ch = itemH * 0.92 * c.s;
      ctx.save();
      ctx.translate(c.x, c.y); ctx.rotate(c.rot);
      if (c.flip) ctx.scale(-1, 1);
      ctx.translate(0, -ch * 0.46);
      drawPlantIllustration(ctx, def.id, cw, ch, c.seed, time + c.t);
      ctx.restore();
    });
    SJ.PLANT_ATTACH = keep;
  }
  // no photo of this plant (yet): paint the drawn one once and lay that picture down every frame, leaning a little with the current
  const _standIns = new Map();
  let standing = false;
  function plantStandIn(ctx, def, item, itemW, itemH, pcm, tied, time) {
    const m = ctx.getTransform(), S = Math.min(3, Math.max(0.5, Math.hypot(m.a, m.b))), surf = SJ.PLANT_SURF;
    const key = [item.uid, def.id, Math.round(itemW), Math.round(itemH), Math.round(S * 8), tied ? `${item.nx},${item.ny}` : '', surf ? Math.round(surf.y / 2) : ''].join('|');
    let c = _standIns.get(key);
    const W = itemW * 2.2, up = itemH * 0.95, H = itemH * 1.65;   // room for leaves that reach past the plant's own box
    if (!c) {
      c = document.createElement('canvas'); c.width = Math.max(2, Math.min(2048, Math.ceil(W * S))); c.height = Math.max(2, Math.min(2048, Math.ceil(H * S)));
      const g = c.getContext('2d'); g.setTransform(c.width / W, 0, 0, c.height / H, c.width / 2, up * c.height / H);
      standing = true; try { drawPlantClump(g, def, item, itemW, itemH, pcm, tied, 0); } finally { standing = false; }
      _standIns.set(key, c);
      while (_standIns.size > 90) _standIns.delete(_standIns.keys().next().value);
    }
    c._at = performance.now();
    const base = itemH * 0.46, lean = tied ? 0 : Math.sin(time * 1.2 + (item.nx || 0) * 20) * 0.03 * (1 + 2 * (SJ.PLANT_FLOW?.s || 0));
    ctx.save(); ctx.transform(1, 0, -lean, 1, lean * base, 0); ctx.drawImage(c, -W / 2, -up, W, H); ctx.restore();
  }
  // a photo plant is laid down in up to 40 bending rows per stem — some 1,800 pieces a frame in a planted tank. It sways slowly, so
  // each plant is painted into its own picture some 24 times a second (not all in the same frame) and that is laid down in between
  const _livePlants = new Map(); let liveArea = 0, liveSweep = 0, liveS = 0;
  function plantReuse(ctx, def, item, itemW, itemH, pcm, tied, time) {
    const m = ctx.getTransform(), S = Math.hypot(m.a, m.b), now = time * 1000, sameS = Math.abs(S - liveS) < 0.001; liveS = S;
    if (!sameS || S > 3.2 || !item.uid) return false;   // while zooming, or zoomed far in: straight onto the tank
    const surf = SJ.PLANT_SURF, half = itemW * 1.3 + (surf ? surf.maxExt || 0 : 0) + (tied ? itemW * 0.4 : 0), up = itemH * 0.8, H = itemH * 1.55;
    const cw = Math.ceil(half * 2 * S), ch = Math.ceil(H * S);
    if (now - liveSweep > 4000) { liveSweep = now; _livePlants.forEach((e, k) => { if (now - e.seen > 3000) { liveArea -= e.c.width * e.c.height; _livePlants.delete(k); } });
      const old = performance.now() - 6000; _standIns.forEach((c, k) => { if (c._at < old) _standIns.delete(k); }); }   // the photo has arrived: its stand-in is not needed any more
    let e = _livePlants.get(item.uid);
    if (!e || e.c.width !== cw || e.c.height !== ch || e.id !== def.id) {
      const area = cw * ch - (e ? e.c.width * e.c.height : 0);
      if (cw < 2 || ch < 2 || cw > 2400 || ch > 2400 || liveArea + area > 2.4e7) return false;
      liveArea += area;
      if (!e) { let k = 0; for (const x of String(item.uid)) k = (k * 31 + x.charCodeAt(0)) % 97; _livePlants.set(item.uid, e = { c: document.createElement('canvas'), late: k / 97 }); }
      e.c.width = cw; e.c.height = ch; e.id = def.id; e.at = -1;
    }
    e.seen = now;
    const slow = (SJ.FRAME_LV || 0) >= 3, no = SJ.FRAME_NO || 0;
    if (e.at < 0 || (now - e.at >= (slow ? 90 : 40) && no - e.no >= (slow ? 3 : 2))) {   // however few frames come, never in every one of them
      const g = e.c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch); g.setTransform(S, 0, 0, S, half * S, up * S);
      standing = true; try { drawPlantClump(g, def, item, itemW, itemH, pcm, tied, time); } finally { standing = false; }
      e.no = e.at < 0 && e.late > 0.5 ? no - 1 : no; e.at = now;
    }
    let x = -half, y = -up;
    if (def.zone !== 'fl' && !m.b && !m.c) { const X = m.e + m.a * x, Y = m.f + m.d * y; x += (Math.round(X) - X) / m.a; y += (Math.round(Y) - Y) / m.d; }   // dot on dot: stays as sharp as drawn straight
    ctx.drawImage(e.c, x, y, cw / S, ch / S);
    return true;
  }
  function drawPlantClump(ctx, def, item, itemW, itemH, pcm, tied, time) {
    const rp = REAL_FX && REAL_PLANTS[def.id];
    if (rp && !standing && SJ.PLANT_REUSE && plantPhotos(rp) && plantReuse(ctx, def, item, itemW, itemH, pcm, tied, time)) return;
    if (rp && !standing && !plantPhotos(rp)) { plantStandIn(ctx, def, item, itemW, itemH, pcm, tied, time); return; }
    if (rp && rp.kind !== 'stem') { drawPlantIllustration(ctx, def.id, itemW, itemH, item.uid, time); return; }
    if (tied && SJ.PLANT_ATTACH && EPI_CROWNS.has(def.id) && !rp) { drawEpiphyteOnSurface(ctx, def, item, itemW, itemH, time); return; }
    const parts = tied ? null : plantClumpParts(def, item, itemW, itemH, pcm);
    if (!parts) { drawPlantIllustration(ctx, def.id, itemW, itemH, item.uid, time); return; }
    const surf = SJ.PLANT_SURF;
    parts.forEach(pt => {
      ctx.save();
      ctx.translate(pt.dx, itemH * 0.46);                              // stand on the same base line
      if (pt.lean && !surf) ctx.rotate(pt.lean);
      if (pt.flip) ctx.scale(-1, 1);
      ctx.translate(0, -pt.h * 0.46);
      if (surf) SJ.PLANT_SURF = { ...surf, y: surf.y - (itemH * 0.46 - pt.h * 0.46) };   // the water line in this plant's own coordinates
      PLANT_CLUMP = { k: parts.length, dens: itemW / pt.w };
      drawPlantIllustration(ctx, def.id, pt.w, pt.h, pt.seed, time + pt.t);
      PLANT_CLUMP = null;
      ctx.restore();
    });
    SJ.PLANT_SURF = surf;
  }
  // ---- Mosses & liverworts: a cushion built from many small fronds, each kind with its own frond shape ----
  const MOSS_LOOK = {
    pl_moss: { c0: '#143a12', c1: '#8cc43a', tall: 0.78 },
    pl_christmas_moss: { c0: '#1a4a14', c1: '#9ad84a', tall: 0.72 },
    pl_fissidens: { c0: '#0c3618', c1: '#5fae3c', tall: 0.8 },
    pl_riccia: { c0: '#3a7414', c1: '#dcf7a4', tall: 0.66 },
    pl_pellia: { c0: '#0e4420', c1: '#6cbf5e', tall: 0.66 },
    pl_flame_moss: { c0: '#0f3d22', c1: '#5fd38a', tall: 1 },
    pl_weeping_moss: { as: 'pl_moss', c0: '#0f3a1a', c1: '#6fbf4a', tall: 0.9 },
    pl_subwassertang: { as: 'pl_pellia', c0: '#1a5a22', c1: '#9be07a', tall: 0.8 }
  };
  function drawMossArt(ctx, id, rnd, w, h, base, H, time) {
    const look = MOSS_LOOK[id];
    const orig = id;
    if (look.as) id = look.as;   // drawn like another moss, in its own colours (weeping moss and subwassertang get their own touches)
    const A = SJ.PLANT_ATTACH, Pp = A && A.prof && A.prof.length > 1 ? A.prof : null;
    const sl = A && !Pp ? 0 : (A ? A.slope || 0 : 0);
    const gAt = (x) => {   // the surface it is tied to; past its ends the surface just carries on at its own slope a little way
      if (!Pp) return 0;
      if (x <= Pp[0][0]) return Pp[0][1] + (x - Pp[0][0]) * Math.max(-1.2, Math.min(1.2, sl));
      if (x >= Pp[Pp.length - 1][0]) return Pp[Pp.length - 1][1] + (x - Pp[Pp.length - 1][0]) * Math.max(-1.2, Math.min(1.2, sl));
      let i = 0; while (i < Pp.length - 2 && Pp[i + 1][0] < x) i++;
      const p0 = Pp[i], p1 = Pp[i + 1];
      return p1[0] === p0[0] ? p0[1] : p0[1] + (p1[1] - p0[1]) * (x - p0[0]) / (p1[0] - p0[0]);
    };
    // tied: it grows on the wood / stone itself, a compact cushion hugging that surface (only a little past its ends);
    // on a thin branch it is a small clump wrapped round it
    let cx = 0, half = w * 0.47;
    if (A) {
      let xa = Math.max(A.lo, -half) - w * 0.05, xb = Math.min(A.hi, half) + w * 0.05;
      if (xb - xa < w * 0.34) { const m = Math.max(A.lo, Math.min(A.hi, 0)); xa = m - w * 0.17; xb = m + w * 0.17; }
      cx = (xa + xb) / 2; half = (xb - xa) / 2;
    }
    const dens = half / (w * 0.47);
    const tall = H * look.tall * (A ? 0.7 : 1);
    const ph = [rnd() * 6, rnd() * 6, rnd() * 6];
    const flatTop = id === 'pl_moss' || id === 'pl_christmas_moss';
    const thick = (x) => {
      const u = (x - cx) / half;
      if (Math.abs(u) >= 1) return 0;
      return tall * Math.pow(1 - (flatTop ? u * u * u * u : u * u), 0.5) * (0.84 + 0.1 * Math.sin(u * 5 + ph[0]) + 0.07 * Math.sin(u * 11 + ph[1]) + 0.04 * Math.sin(u * 23 + ph[2]));
    };
    const yb = (x) => base + gAt(x);
    const cnt = (k, lo, hi) => Math.round(Math.max(lo, Math.min(hi, w * k)) * Math.max(0.55, dens));
    const pick = (bias = 0.6) => { const x = cx + (rnd() * 2 - 1) * half * 0.96, v = Math.pow(rnd(), bias); return [x, yb(x) - thick(x) * v, v]; };
    const sw = Math.sin(time * (1.2 + SJ.PLANT_FLOW.s) + ph[0]) * (0.03 + 0.14 * SJ.PLANT_FLOW.s) + SJ.PLANT_FLOW.bias * 0.6;
    if (id === 'pl_flame_moss') {   // upright twisting flames from a small dark clump
      const nT = cnt(1 / 12, 5, 12), tufts = [];
      for (let i = 0; i < nT; i++) {
        const u = (i + 0.5) / nT * 2 - 1 + (rnd() - 0.5) * 0.15, x = cx + u * half * 0.75;
        tufts.push({ x, hh: H * (0.55 + rnd() * 0.35) * (1 - Math.abs(u) * 0.35), wb: w * (0.045 + rnd() * 0.025), tw: (rnd() < 0.5 ? -1 : 1) * (1.6 + rnd()), ph: rnd() * 6, lean: u * 0.25 + (rnd() - 0.5) * 0.2, d: rnd() });
      }
      tufts.sort((a, b) => a.d - b.d);
      tufts.forEach((t, ti) => {
        const y0 = yb(t.x), Lp = [], Rp = [], N = 14;
        for (let k = 0; k <= N; k++) {
          const s = k / N, wd = t.wb * Math.pow(1 - s, 0.65) * (0.78 + 0.22 * Math.sin(s * 19 + t.ph));
          const x = t.x + Math.sin(s * Math.PI * t.tw + t.ph) * t.wb * 0.5 * (0.3 + s) + (t.lean + sw) * t.hh * s * s, y = y0 - t.hh * s;
          Lp.push([x - wd, y]); Rp.push([x + wd, y]);
        }
        ctx.beginPath();
        Lp.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        for (let k = Rp.length - 1; k >= 0; k--) ctx.lineTo(Rp[k][0], Rp[k][1]);
        ctx.closePath();
        const g = ctx.createLinearGradient(0, y0, 0, y0 - t.hh);
        const lit = 0.55 + t.d * 0.45;
        g.addColorStop(0, shade(look.c0, -0.2)); g.addColorStop(0.45, mixColor(look.c0, look.c1, 0.5 * lit)); g.addColorStop(1, mixColor(look.c0, look.c1, lit));
        ctx.fillStyle = g; ctx.fill();
        // the twist: dark spiral bands across the flame, and tiny leaf tips along its edges
        ctx.strokeStyle = 'rgba(6, 30, 14, 0.45)'; ctx.lineWidth = Math.max(0.5, w * 0.006);
        ctx.beginPath();
        for (let k = 1; k < N - 1; k += 2) { ctx.moveTo(Lp[k][0], Lp[k][1]); ctx.lineTo(Rp[k + 1][0], Rp[k + 1][1]); }
        ctx.stroke();
        ctx.strokeStyle = mixColor(look.c0, look.c1, lit, 0.55);
        ctx.beginPath();
        for (let k = 3; k < N; k += 2) {
          const [lx, ly] = Lp[k], [rx, ry] = Rp[k], ln = t.wb * 0.22;
          ctx.moveTo(lx, ly); ctx.lineTo(lx - ln, ly - ln * 0.8);
          ctx.moveTo(rx, ry); ctx.lineTo(rx + ln, ry - ln * 0.8);
        }
        ctx.stroke();
      });
      return;
    }
    // the cushion's body: a lumpy dark mass the fronds grow out of
    // no solid body: the cushion is only fronds laid over one another, darker underneath, lighter on top
    if (orig === 'pl_subwassertang') {   // a loose lace of narrow, irregularly forking ribbons — thinner and more see-through than pellia
      const nL = cnt(0.55, 22, 110), lobes = [];
      for (let i = 0; i < nL; i++) { const [x, y, v] = pick(1.1); lobes.push({ x, y, v, a: -Math.PI / 2 + (x - cx) / half * 1.4 + (rnd() - 0.5) * 1.1, len: w * (0.05 + rnd() * 0.035) }); }
      lobes.sort((a, b) => a.v - b.v);
      const W = Math.max(0.8, w * 0.017);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      lobes.forEach(o => {
        const rib = new Path2D();
        const fork = (x, y, a, ln, d) => {
          const bend = (rnd() - 0.5) * 0.6, mx = x + Math.cos(a + bend) * ln * 0.5, my = y + Math.sin(a + bend) * ln * 0.5;
          const ex = x + Math.cos(a) * ln, ey = y + Math.sin(a) * ln;
          rib.moveTo(x, y); rib.quadraticCurveTo(mx, my, ex, ey);
          if (d > 0) {
            const sp = 0.35 + rnd() * 0.45, k = 0.62 + rnd() * 0.25;
            fork(ex, ey, a - sp, ln * k, d - 1);
            if (rnd() < 0.85) fork(ex, ey, a + sp * (0.6 + rnd() * 0.6), ln * k * (0.7 + rnd() * 0.3), d - 1 - (rnd() < 0.3 ? 1 : 0));
          }
        };
        fork(o.x, o.y, o.a + sw * o.v, o.len, 3);
        ctx.strokeStyle = mixColor(look.c0, '#000000', 0.3, 0.45); ctx.lineWidth = W * 1.35; ctx.stroke(rib);
        ctx.strokeStyle = mixColor(look.c0, look.c1, 0.2 + o.v * 0.7, 0.78); ctx.lineWidth = W; ctx.stroke(rib);
        ctx.strokeStyle = 'rgba(236, 253, 245, 0.22)'; ctx.lineWidth = Math.max(0.35, W * 0.2); ctx.stroke(rib);
      });
      return;
    }
    if (id === 'pl_pellia') {   // overlapping lobed thalli, translucent, with a midrib
      const nL = cnt(0.5, 24, 110), lobes = [];
      for (let i = 0; i < nL; i++) { const [x, y, v] = pick(1.1); lobes.push({ x, y, v, a: -Math.PI / 2 + (x - cx) / half * 1.3 + (rnd() - 0.5) * 0.9, len: w * (0.09 + rnd() * 0.06), wd: w * (0.026 + rnd() * 0.014) }); }
      lobes.sort((a, b) => a.v - b.v);
      lobes.forEach(o => {
        ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.a + Math.PI / 2 + sw * o.v);
        // a flat ribbon that forks in two (and one arm once more), with rounded tips
        const L = o.len * 0.82, W = o.wd * 1.5, f = 0.42 + o.v * 0.1, sp = 0.5 + (o.len / w - 0.09) * 6;
        const ax = Math.sin(sp) * L * 0.55, ay = -L * f - Math.cos(sp) * L * 0.55;
        const rib = new Path2D();
        rib.moveTo(0, 0); rib.lineTo(0, -L * f); rib.lineTo(-ax, ay);
        rib.moveTo(0, -L * f); rib.lineTo(ax, ay);
        rib.lineTo(ax + L * 0.3, ay - L * 0.12); rib.moveTo(ax, ay); rib.lineTo(ax - L * 0.05, ay - L * 0.3);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = mixColor(look.c0, '#000000', 0.25, 0.55); ctx.lineWidth = W * 1.25; ctx.stroke(rib);
        ctx.strokeStyle = mixColor(look.c0, look.c1, 0.2 + o.v * 0.7, 0.9); ctx.lineWidth = W; ctx.stroke(rib);
        ctx.strokeStyle = 'rgba(236, 253, 245, 0.28)'; ctx.lineWidth = Math.max(0.4, W * 0.16); ctx.stroke(rib);
        ctx.restore();
      });
      return;
    }
    // stroke-built kinds: every frond goes into one of a few colour bins, each bin stroked once
    const B = 6, bins = Array.from({ length: B }, () => new Path2D());
    const bin = (v) => bins[Math.max(0, Math.min(B - 1, Math.floor((v * 0.85 + rnd() * 0.25) * B)))];
    const seg = (p, x0, y0, x1, y1) => { p.moveTo(x0, y0); p.lineTo(x1, y1); };
    let lw = Math.max(0.5, w * 0.009);
    if (id === 'pl_moss' || id === 'pl_christmas_moss') {
      // loose feathery fronds: upright and spreading on top, the outer and lower ones arching out and hanging down
      // over the edge (java: irregular wiry twigs; christmas: neat paired side-branches like little fir sprays)
      const xmas = id === 'pl_christmas_moss', weep = orig === 'pl_weeping_moss';
      const nS = Math.round((xmas ? cnt(1.7, 70, 240) : cnt(2.2, 90, 320)) );   // no solid core: layer upon layer of fronds, like hair
      lw = Math.max(0.5, w * (xmas ? 0.0075 : 0.008));
      for (let i = 0; i < nS; i++) {
        const u = (rnd() * 2 - 1) * 0.92, x = cx + u * half, v = Math.pow(rnd(), 0.8), y = yb(x) - thick(x) * (A ? v * 1.2 - 0.2 : v), p = bin(v * 0.8 + 0.2 * (1 - Math.abs(u)));
        let a = -Math.PI / 2 + u * (weep ? 1.6 + (1 - v) * 1.2 : 1.0 + (1 - v) * 1.5) + (rnd() - 0.5) * 0.8 + sw * v;
        const droop = weep ? 0.3 + Math.abs(u) * 0.25 + (1 - v) * 0.1 : 0.12 + Math.abs(u) * 0.22 + (1 - v) * 0.15;
        const S = weep ? 7 : 5, ln = w * (xmas ? 0.022 + rnd() * 0.014 : 0.02 + rnd() * 0.016) * (A ? 0.8 : 1);
        let px = x, py = y;
        for (let k = 0; k < S; k++) {
          a += droop * Math.cos(a) + (xmas ? (rnd() - 0.5) * 0.15 : (rnd() - 0.5) * 0.7);   // gravity bends it down
          const nx = px + Math.cos(a) * ln, ny = py + Math.sin(a) * ln;
          seg(p, px, py, nx, ny);
          const t = k / S;
          if (xmas) {
            const sl = ln * 1.25 * (1 - t * 0.7);
            [-1, 1].forEach(d => { const b = a + d * 1.0; const mx = (px + nx) / 2, my = (py + ny) / 2; seg(p, mx, my, mx + Math.cos(b) * sl, my + Math.sin(b) * sl); });
          } else if (weep) {   // short twigs that hang straight down off the arching frond
            if (rnd() < 0.7) { const b = Math.PI / 2 + (rnd() - 0.5) * 0.5 + SJ.PLANT_FLOW.bias * 0.4, sl = ln * (0.5 + rnd() * 0.6) * (0.6 + t); seg(p, nx, ny, nx + Math.cos(b) * sl, ny + Math.sin(b) * sl); }
          } else if (rnd() < 0.55) {
            const b = a + (rnd() < 0.5 ? -0.9 : 0.9), sl = ln * (0.5 + rnd() * 0.4);
            seg(p, nx, ny, nx + Math.cos(b) * sl, ny + Math.sin(b) * sl);
          }
          px = nx; py = ny;
        }
      }
    } else if (id === 'pl_fissidens') {   // tiny upright feathers, densely packed, fanning out
      const nS = cnt(2.1, 60, 300);
      lw = Math.max(0.4, w * 0.0045);
      for (let i = 0; i < nS; i++) {
        const [x, y, v] = pick(1.1), p = bin(v);
        let a = Math.atan2(y - (yb(x) + tall * 0.25), (x - cx) * 0.8) + (rnd() - 0.5) * 0.5 + sw * v;   // radiating out of a dense dome
        const ln = w * (0.055 + rnd() * 0.035), N = 10, st = ln / N, curl = (x < cx ? -1 : 1) * (0.02 + rnd() * 0.03);
        let px = x, py = y;
        for (let k = 0; k < N; k++) {   // a slightly arching midrib with a pair of narrow leaflets at every step, shorter toward the tip
          a += curl;
          const nx = px + Math.cos(a) * st, ny = py + Math.sin(a) * st, t = k / N;
          seg(p, px, py, nx, ny);
          if (k > 0) { const sl = ln * 0.2 * (1 - t * 0.75); [-1, 1].forEach(d => { const b = a + d * 0.62; seg(p, nx, ny, nx + Math.cos(b) * sl, ny + Math.sin(b) * sl); }); }
          px = nx; py = ny;
        }
      }
    } else if (id === 'pl_riccia') {   // a mound of small forking ribbons
      const nS = cnt(1.2, 36, 200);
      lw = Math.max(0.8, w * 0.016);
      const fork = (p, x, y, a, ln, d) => {
        const ex = x + Math.cos(a) * ln, ey = y + Math.sin(a) * ln;
        seg(p, x, y, ex, ey);
        if (d > 0) { fork(p, ex, ey, a - 0.42, ln * 0.72, d - 1); fork(p, ex, ey, a + 0.42, ln * 0.72, d - 1); }
      };
      for (let i = 0; i < nS; i++) {
        const [x, y, v] = pick(1.1);
        fork(bin(v), x, y, -Math.PI / 2 + (x - cx) / half * 1.2 + (rnd() - 0.5) * 1.4, w * (0.025 + rnd() * 0.015), 2);
      }
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    bins.forEach((p, i) => {
      ctx.strokeStyle = mixColor(look.c0, look.c1, 0.12 + (i / (B - 1)) * 0.88);
      ctx.lineWidth = lw;
      ctx.stroke(p);
    });
    if (id === 'pl_riccia') {   // pearling: a few oxygen bubbles caught on top
      ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
      for (let i = 0; i < cnt(0.08, 3, 14); i++) { const [x, y] = pick(0.25); ctx.beginPath(); ctx.arc(x, y - lw, Math.max(0.6, w * 0.008), 0, Math.PI * 2); ctx.fill(); }
    }
  }
  // floating plants: a bunch of fine roots under each rosette — thinner and fainter toward the tip, swaying with the water,
  // with short side hairs where the plant has feathery roots (frogbit, red root floater, water lettuce, water hyacinth)
  function floatRoots(ctx, x, y, w, h, time, rnd, o) {
    const L = h * o.len, lw0 = Math.max(0.35, w * (o.lw || 0.007));
    for (let i = 0; i < o.n; i++) {
      const sx = x + (rnd() - 0.5) * w * o.spread, len = L * (0.4 + rnd() * 0.6), ph = rnd() * 6.3;
      const ex = sx + (sx - x) * 0.5 + Math.sin(time * 0.8 + ph) * w * 0.035 + SJ.PLANT_FLOW.bias * len * 0.9, ey = y + len * (1 - Math.abs(SJ.PLANT_FLOW.bias) * 0.25);
      const cx = sx + Math.sin(time + ph) * w * 0.02 + SJ.PLANT_FLOW.bias * len * 0.2, cy = y + len * 0.5;
      const P = (t) => [(1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * ex, (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cy + t * t * ey];
      for (let k = 0; k < 3; k++) {
        const a = P(k / 3), b = P((k + 1) / 3);
        ctx.strokeStyle = `rgba(${o.col}, ${o.alpha * (1 - k * 0.3)})`; ctx.lineWidth = lw0 * (1 - k * 0.25);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      if (o.hairs) {   // root hairs: one path per root
        ctx.strokeStyle = `rgba(${o.col}, ${o.alpha * 0.45})`; ctx.lineWidth = Math.max(0.25, lw0 * 0.5); ctx.beginPath();
        for (let t = 0.15; t < 0.95; t += 0.1) {
          const q = P(t), hl = w * o.hairs * (1 - t * 0.6);
          ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] - hl, q[1] + hl * 0.9); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] + hl, q[1] + hl * 0.9);
        }
        ctx.stroke();
      }
    }
  }
  // one floating leaf seen from the side: flat on the water, a lighter spongy underside, a gloss and a midrib; tilt > 0 shows more of its face
  function floatLeaf(ctx, x, y, rx, tilt, col, rot) {
    const ry = rx * (0.22 + tilt * 0.45);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = shade(col, 0.18); ctx.beginPath(); ctx.ellipse(0, ry * 0.25, rx * 0.97, ry * 0.85, 0, 0, Math.PI); ctx.fill();   // underside
    const g = ctx.createLinearGradient(0, -ry, 0, ry); g.addColorStop(0, shade(col, 0.22)); g.addColorStop(1, shade(col, -0.32));
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    if (tilt > 0.25) { ctx.strokeStyle = shade(col, -0.4); ctx.lineWidth = Math.max(0.3, rx * 0.05); ctx.beginPath(); ctx.moveTo(-rx * 0.8, 0); ctx.lineTo(rx * 0.75, -ry * 0.1); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)'; ctx.beginPath(); ctx.ellipse(-rx * 0.3, -ry * 0.4, rx * 0.38, ry * 0.28, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  function drawPlantIllustration(ctx, id, w, h, seed = id, time = 0) {
    if (REAL_FX && REAL_PLANTS[id]) { ctx.save(); const ok = drawRealPlant(ctx, id, w, h, seed, time); ctx.restore(); if (ok) return; }
    ctx.save();
    const rnd = seededRandom(`${id}|${seed}`);
    CUR_PLANT_SEED = `${id}|${seed}`;
    const base = h * 0.46;
    const H = h * 0.92;
    const sway = (k, f = 1) => Math.sin(time * (1.3 + SJ.PLANT_FLOW.s) + k * 1.7) * (0.035 * Math.min(1.3, SJ.PLANT_FLOW.flex ?? 1) + 0.17 * SJ.PLANT_FLOW.s) * f + SJ.PLANT_FLOW.bias * f;   // a current bends and shakes the plant
    const lean = (f) => Math.sin(time * 1.1 + f) * w * 0.05;
    const fan = (n, i, spread) => -Math.PI / 2 + (i / Math.max(1, n - 1) - 0.5) * spread;

    if (id === 'pl_hairgrass') {
      for (let i = 0; i < 20; i++) {
        const x = (rnd() - 0.5) * w * 0.85;
        const hh = H * (0.5 + rnd() * 0.5);
        const tilt = (rnd() - 0.5) * 0.5 + sway(i, 0.6);
        ctx.strokeStyle = mixColor('#15803d', '#86efac', rnd() * 0.7);
        ctx.lineWidth = Math.max(0.6, w * 0.014);
        ctx.beginPath();
        ctx.moveTo(x, base);
        ctx.quadraticCurveTo(x + tilt * hh * 0.3, base - hh * 0.6, x + tilt * hh * 0.8, base - hh);
        ctx.stroke();
      }
    } else if (id === 'pl_cuba' || id === 'pl_monte') {
      const cuba = id === 'pl_cuba';
      ctx.fillStyle = 'rgba(20, 83, 45, 0.5)';
      ctx.beginPath();
      ctx.ellipse(0, base - H * 0.15, w * 0.46, H * 0.3, 0, Math.PI, 0);
      ctx.fill();
      const n = Math.min(120, Math.round(50 + w * 0.8));
      for (let i = 0; i < n; i++) {
        const x = (rnd() - 0.5) * w * 0.92;
        const mound = 1 - Math.pow(Math.abs(x) / (w * 0.46), 2);
        const y = base - rnd() * H * 0.85 * Math.max(0.2, mound);
        const r = Math.max(0.7, w * (cuba ? 0.026 : 0.042) * (0.7 + rnd() * 0.5));
        ctx.beginPath();
        ctx.ellipse(x, y, r, r * 0.72, rnd() * 3, 0, Math.PI * 2);
        ctx.fillStyle = cuba ? mixColor('#65a30d', '#d9f99d', rnd() * 0.75) : mixColor('#15803d', '#86efac', rnd() * 0.65);
        ctx.fill();
      }
    } else if (id === 'pl_glosso') {
      ctx.strokeStyle = '#3f6212';
      ctx.lineWidth = Math.max(0.6, w * 0.015);
      ctx.beginPath();
      ctx.moveTo(-0.45 * w, base);
      ctx.lineTo(0.45 * w, base - 1);
      ctx.stroke();
      for (let k = 0; k < 11; k++) {
        const x = -0.44 * w + k * 0.088 * w;
        const tiers = 1 + Math.floor(rnd() * 3);
        for (let tt = 0; tt < tiers; tt++) {
          const y = base - tt * Math.min(H * 0.25, w * 0.06);
          const len = Math.min(H * 0.6, w * (0.07 + rnd() * 0.03));
          const col = mixColor('#16a34a', '#86efac', rnd() * 0.6);
          plantLeaf(ctx, x, y, len, len * 0.38, -Math.PI / 2 - 0.55 + sway(k, 0.3), col, { round: true, rib: 'rgba(220, 252, 231, 0.35)' });
          plantLeaf(ctx, x, y, len, len * 0.38, -Math.PI / 2 + 0.55 + sway(k, 0.3), col, { round: true, rib: 'rgba(220, 252, 231, 0.35)' });
        }
      }
    } else if (MOSS_LOOK[id]) {
      drawMossArt(ctx, id, rnd, w, h, base, H, time);
    } else if (id === 'pl_anubias') {
      rhizome(ctx, w, base, '#4b3b26');
      const n = 6;
      for (let i = 0; i < n; i++) {
        const ang = fan(n, i, 1.6) + (rnd() - 0.5) * 0.2 + sway(i, 0.4);
        const pet = H * (0.12 + rnd() * 0.18);
        const bx = (i - n / 2) * w * 0.06 * (SJ.PLANT_ATTACH ? ATTACH_GATHER : 1);
        const px = bx + Math.cos(ang) * pet, py = base + Math.sin(ang) * pet;
        ctx.strokeStyle = '#14532d';
        ctx.lineWidth = Math.max(0.6, w * 0.02);
        ctx.beginPath();
        ctx.moveTo(bx, base);
        ctx.lineTo(px, py);
        ctx.stroke();
        plantLeaf(ctx, px, py, H * (0.34 + rnd() * 0.14), w * 0.14, ang, mixColor('#14532d', '#1b6b38', rnd()), { rib: 'rgba(134, 239, 172, 0.3)', veins: 4, gloss: true, round: true });   // broad, rounded, dark and glossy
      }
      if (SJ.PLANT_ATTACH) rootKnot(ctx, w, base, '#14532d', true);
    } else if (id === 'pl_buce' || id === 'pl_buce_red') {
      const rb = id === 'pl_buce_red';   // red-brown young leaves over dark green old ones
      rhizome(ctx, w, base, '#3f3a2a');
      const n = 8;
      for (let i = 0; i < n; i++) {
        const ang = fan(n, i, 1.8) + (rnd() - 0.5) * 0.25 + sway(i, 0.3);
        const bx = (i - n / 2) * w * 0.05 * (SJ.PLANT_ATTACH ? ATTACH_GATHER : 1);
        const len = H * (0.4 + rnd() * 0.3);
        plantLeaf(ctx, bx, base, len, w * 0.07, ang, rb ? (i % 3 === 1 ? mixColor('#7a2f2a', '#9a4a32', rnd()) : mixColor('#3a3f26', '#5a3326', rnd())) : mixColor('#1a6156', '#1d4f3a', rnd()), { wavy: true, rib: rb ? 'rgba(254, 205, 190, 0.3)' : 'rgba(94, 190, 170, 0.3)' });   // dark blue-green; the pale dots are small
        ctx.fillStyle = 'rgba(204, 240, 240, 0.5)';
        for (let k = 0; k < 3; k++) {
          const f = 0.3 + rnd() * 0.5;
          ctx.beginPath();
          ctx.arc(bx + Math.cos(ang) * len * f + (rnd() - 0.5) * w * 0.04, base + Math.sin(ang) * len * f, Math.max(0.4, w * 0.006), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (SJ.PLANT_ATTACH) rootKnot(ctx, w, base, '#134e4a', true);
    } else if (id === 'pl_javafern' || id === 'pl_javafern_windelov' || id === 'pl_javafern_narrow' || id === 'pl_javafern_trident') {
      const slim = id === 'pl_javafern_narrow', tri = id === 'pl_javafern_trident';
      const lace = id === 'pl_javafern_windelov';   // Windeløv: every leaf tip splits into a small tassel
      rhizome(ctx, w, base, '#5b4630');
      const n = slim ? 10 : 7;
      for (let i = 0; i < n; i++) {
        const ang = fan(n, i, slim ? 1.5 : 1.3) + (rnd() - 0.5) * 0.15 + sway(i, 0.7);
        const lx = (i - n / 2) * w * 0.04 * (SJ.PLANT_ATTACH ? ATTACH_GATHER : 1), ll = H * (0.6 + rnd() * 0.38) * (lace ? 0.82 : 1), lc = mixColor('#15803d', '#22c55e', rnd() * 0.5);
        if (tri) plantLeaf(ctx, lx, base, ll * 0.85, w * 0.085, ang, lc, { rib: 'rgba(20, 83, 45, 0.7)', lobes: 2, cut: 0.11 });   // each leaf forks into a few narrow prongs
        else plantLeaf(ctx, lx, base, ll, w * (slim ? 0.03 : lace ? 0.05 : 0.065), ang, lc, { rib: 'rgba(20, 83, 45, 0.85)', veins: slim ? 0 : 6 });
        if (lace) {
          const tx = lx + Math.cos(ang) * ll * 0.86, ty = base + Math.sin(ang) * ll * 0.86;
          for (let k = -2; k <= 2; k++) plantLeaf(ctx, tx, ty, ll * 0.2 * (1 - Math.abs(k) * 0.12), w * 0.016, ang + k * 0.36, lc, {});
        }
      }
      if (SJ.PLANT_ATTACH) rootKnot(ctx, w, base, '#166534', true);
    } else if (id === 'pl_crypto') {
      const n = 9;
      for (let i = 0; i < n; i++) {
        const ang = fan(n, i, 1.7) + (rnd() - 0.5) * 0.2 + sway(i, 0.4);
        const col = i % 2 ? mixColor('#6b4423', '#8a6a2f', rnd() * 0.6) : mixColor('#55632a', '#6b4423', rnd() * 0.7);   // bronze to olive, not orange
        plantLeaf(ctx, (rnd() - 0.5) * w * 0.12, base, H * (0.55 + rnd() * 0.4), w * 0.075, ang, col, { wavy: true, rib: 'rgba(254, 215, 170, 0.35)' });
      }
    } else if (id === 'pl_bolbitis') {
      if (SJ.PLANT_ATTACH) rootKnot(ctx, w, base, '#3f3a2a');
      for (let i = 0; i < 5; i++) {
        const ang = fan(5, i, 1.25) + sway(i, 0.6);
        const len = H * (0.75 + rnd() * 0.22);
        const ex = Math.cos(ang) * len, ey = base + Math.sin(ang) * len;
        ctx.strokeStyle = '#065f46';
        ctx.lineWidth = Math.max(0.6, w * 0.015);
        ctx.beginPath();
        ctx.moveTo(0, base);
        ctx.quadraticCurveTo(ex * 0.4, base + Math.sin(ang) * len * 0.5, ex, ey);
        ctx.stroke();
        for (let f = 0.25; f < 0.98; f += 0.11) {
          const px = ex * f, py = base + (ey - base) * f;
          const pl = w * 0.15 * (1.1 - f * 0.6);
          plantLeaf(ctx, px, py, pl, pl * 0.34, ang - 1.0, 'rgba(6, 110, 78, 0.88)', { rib: 'rgba(3, 60, 45, 0.6)', lobes: 3, cut: 0.5 });
          plantLeaf(ctx, px, py, pl, pl * 0.34, ang + 1.0, 'rgba(6, 110, 78, 0.88)', { rib: 'rgba(3, 60, 45, 0.6)', lobes: 3, cut: 0.5 });
        }
      }
      if (SJ.PLANT_ATTACH) rootKnot(ctx, w, base, '#065f46', true);
    } else if (id === 'pl_rotala') {
      stemPlant(ctx, rnd, w, base, H, time, {
        stems: 4, spacing: 0.06, leafLen: 0.16, leafWid: 0.03, spread: 1.05, stemColor: '#c2410c',
        colorAt: (f, r) => (f < 0.45 ? mixColor('#16a34a', '#84cc16', r * 0.5) : (f < 0.75 ? mixColor('#84cc16', '#fb923c', (f - 0.45) / 0.3) : mixColor('#fb923c', '#ef4444', (f - 0.75) / 0.25)))
      });
    } else if (id === 'pl_ludwigia') {
      stemPlant(ctx, rnd, w, base, H, time, {
        stems: 3, spacing: 0.08, leafLen: 0.18, leafWid: 0.06, spread: 0.95, stemColor: '#7f1d1d', round: true, rib: 'rgba(254, 202, 202, 0.4)',
        colorAt: (f, r) => mixColor('#991b1b', '#ef4444', f * 0.7 + r * 0.2)
      });
    } else if (id === 'pl_hygrophila') {
      stemPlant(ctx, rnd, w, base, H, time, {
        stems: 3, spacing: 0.08, leafLen: 0.2, leafWid: 0.04, spread: 1.0, stemColor: '#4d7c0f', rib: 'rgba(236, 252, 203, 0.5)',
        colorAt: (f, r) => mixColor('#65a30d', '#bef264', f * 0.5 + r * 0.2)
      });
    } else if (id === 'pl_hornwort') {
      stemPlant(ctx, rnd, w, base, H, time, {
        stems: 3, spacing: 0.05, leafLen: 0.12, leafWid: 0.01, spread: 1, stemColor: '#14532d', whorl: true,
        colorAt: (f, r) => mixColor('#14532d', '#22c55e', 0.3 + r * 0.4)
      });
    } else if (id === 'pl_vallisneria') {
      for (let i = 0; i < 8; i++) {
        const x0 = (rnd() - 0.5) * w * 0.6;
        const hh = H * (0.7 + rnd() * 0.3);
        const wd = Math.max(1.2, w * 0.06);
        const L = [], R = [];
        const tr = surfTrail(rnd, x0, H, w);
        if (tr) {   // a long blade that reached the surface lies along it
          const P = trailPath(x0, base, tr, (f, hv) => ({ x: x0 + Math.sin(f * 2.5 + i) * w * 0.07 * f + Math.sin(time * 1.1 + i + f * 3) * f * w * 0.06, y: base - f * hv }), time, i);
          const Lt = P[P.length - 1].s;
          for (let k = 0; k <= 40; k++) {
            const g = k / 40, q = pathAt(P, Lt * g), nx = -Math.sin(q.ang), ny = Math.cos(q.ang);
            const ww = wd * (0.35 + 0.65 * Math.abs(Math.cos(g * 7 + i))) * (g > 0.9 ? (1 - g) * 10 : 1) / 2;
            L.push([q.x - nx * ww, q.y - ny * ww]); R.push([q.x + nx * ww, q.y + ny * ww]);
          }
        } else
        for (let k = 0; k <= 20; k++) {
          const f = k / 20;
          const x = x0 + Math.sin(f * 2.5 + i) * w * 0.07 * f + Math.sin(time * (1.1 + SJ.PLANT_FLOW.s) + i + f * 3) * f * w * (0.07 + 0.2 * SJ.PLANT_FLOW.s) + SJ.PLANT_FLOW.bias * f * f * hh * 0.7;
          const y = base - f * hh;
          const ww = wd * (0.35 + 0.65 * Math.abs(Math.cos(f * 7 + i))) * (f > 0.9 ? (1 - f) * 10 : 1) / 2;
          L.push([x - ww, y]);
          R.push([x + ww, y]);
        }
        ctx.beginPath();
        L.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        for (let k = R.length - 1; k >= 0; k--) ctx.lineTo(R[k][0], R[k][1]);
        ctx.closePath();
        ctx.fillStyle = mixColor('#15803d', '#4ade80', rnd() * 0.7);
        ctx.fill();
      }
    } else if (id === 'pl_sword') {
      const n = 11;
      for (let i = 0; i < n; i++) {
        const ang = fan(n, i, 2.1) + (rnd() - 0.5) * 0.15 + sway(i, 0.5);
        const pet = H * 0.15;
        const px = Math.cos(ang) * pet, py = base + Math.sin(ang) * pet;
        ctx.strokeStyle = '#15803d';
        ctx.lineWidth = Math.max(0.7, w * 0.012);
        ctx.beginPath();
        ctx.moveTo(0, base);
        ctx.lineTo(px, py);
        ctx.stroke();
        const len = H * 0.62 * (0.75 + rnd() * 0.25) * (1 - Math.abs(ang + Math.PI / 2) * 0.22);
        plantLeaf(ctx, px, py, len, w * 0.07, ang, mixColor('#16a34a', '#4ade80', rnd() * 0.5), { rib: 'rgba(220, 252, 231, 0.55)', veins: 5, gloss: true });
      }
    } else if (['pl_frogbit', 'pl_salvinia', 'pl_redroot', 'pl_waterlettuce', 'pl_duckweed'].includes(id)) {
      const padY = -h * 0.2;
      if (id === 'pl_waterlettuce') {
        floatRoots(ctx, 0, padY, w, h, time, rnd, { n: 14, len: 0.4, spread: 0.22, col: '226, 232, 240', alpha: 0.6, hairs: 0.014, lw: 0.007 });
        for (let i = 0; i < 7; i++) {
          const ang = fan(7, i, 2.4);
          ctx.save();
          ctx.translate(0, padY);
          ctx.rotate(ang + Math.PI / 2);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(-w * 0.1, -h * 0.18, 0, -h * 0.26);
          ctx.quadraticCurveTo(w * 0.1, -h * 0.18, 0, 0);
          ctx.fillStyle = mixColor('#84cc16', '#d9f99d', rnd() * 0.5);
          ctx.fill();
          ctx.strokeStyle = 'rgba(63, 98, 18, 0.5)';
          ctx.lineWidth = Math.max(0.4, w * 0.008);
          for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(k * w * 0.04, -h * 0.22); ctx.stroke(); }
          ctx.restore();
        }
      } else if (id === 'pl_salvinia') {
        // short chains: pairs of small oval leaves folded up like a half-open book, velvety (fine hairs on top); the "roots" are brownish, hairy fronds
        const chains = 4;
        for (let c = 0; c < chains; c++) {
          const cx0 = (c / (chains - 1) - 0.5) * w * 0.62 + (rnd() - 0.5) * w * 0.05;
          floatRoots(ctx, cx0, padY, w, h, time, rnd, { n: 3, len: 0.2, spread: 0.12, col: '146, 116, 80', alpha: 0.7, hairs: 0.012, lw: 0.009 });
        }
        for (let c = 0; c < chains; c++) {
          const cx0 = (c / (chains - 1) - 0.5) * w * 0.62 + (rnd() - 0.5) * w * 0.05, pairs = 2 + Math.floor(rnd() * 2);
          for (let k = 0; k < pairs; k++) {
            const x = cx0 + (k - (pairs - 1) / 2) * w * 0.07, lx = w * 0.05 * (0.85 + rnd() * 0.3), y = padY + (rnd() - 0.5) * w * 0.006;
            for (const sd of [-1, 1]) {
              ctx.save(); ctx.translate(x + sd * lx * 0.45, y); ctx.rotate(sd * -0.35);
              const g = ctx.createLinearGradient(0, -lx * 0.5, 0, lx * 0.5); g.addColorStop(0, '#c4e86a'); g.addColorStop(1, '#5f8f22');
              ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, lx * 0.55, lx * 0.3, 0, 0, Math.PI * 2); ctx.fill();
              ctx.fillStyle = 'rgba(240, 253, 220, 0.55)';
              for (let d = 0; d < 4; d++) { ctx.beginPath(); ctx.arc((d - 1.5) * lx * 0.22, -lx * 0.12, Math.max(0.3, lx * 0.045), 0, Math.PI * 2); ctx.fill(); }
              ctx.restore();
            }
          }
        }
      } else if (id === 'pl_duckweed') {
        // many tiny single leaves in loose clumps, each with one short hair-thin root
        const n = 22;
        const pts = [];
        for (let i = 0; i < n; i++) pts.push([(rnd() - 0.5) * w * 0.8, padY + (rnd() - 0.5) * w * 0.012, w * 0.032 * (0.75 + rnd() * 0.5)]);
        for (const [x] of pts) floatRoots(ctx, x, padY, w, h, time, rnd, { n: 2, len: 0.14, spread: 0.01, col: '241, 245, 249', alpha: 0.45, lw: 0.004 });   // 개구리밥 (Spirodela): a few roots per leaf
        const dc = ['#5b9a1a', '#76b82a', '#9acd3c'];
        for (const [x, y, rx] of pts) floatLeaf(ctx, x, y, rx, rnd() * 0.3, dc[Math.floor(rnd() * dc.length)], (rnd() - 0.5) * 0.2);
      } else {
        // frogbit / red root floater: rosettes of round leaves, a few tipped up so their faces show; dense feathery roots under each rosette
        const red = id === 'pl_redroot', ros = red ? 4 : 3;
        const cols = red ? ['#8a9a3e', '#a5653a', '#b4432f', '#b4232f'] : ['#3fae5e', '#4ade80', '#2f9a52'];   // red root floater: green leaves that redden in strong light
        const R = [];
        for (let k = 0; k < ros; k++) R.push((k / (ros - 1) - 0.5) * w * 0.62 + (rnd() - 0.5) * w * 0.06);
        for (const x of R) floatRoots(ctx, x, padY, w, h, time, rnd, red ? { n: 7, len: 0.36, spread: 0.08, col: '244, 114, 134', alpha: 0.7, hairs: 0.013, lw: 0.007 } : { n: 8, len: 0.52, spread: 0.08, col: '226, 232, 240', alpha: 0.55, hairs: 0.011, lw: 0.0065 });
        for (const x of R) {
          const nl = red ? 3 + Math.floor(rnd() * 2) : 3 + Math.floor(rnd() * 2), size = w * (red ? 0.075 : 0.1);
          const leaves = [];
          for (let i = 0; i < nl; i++) leaves.push({ x: x + (i - (nl - 1) / 2) * size * 1.05 + (rnd() - 0.5) * size * 0.3, tilt: i % 2 ? 0.55 + rnd() * 0.3 : rnd() * 0.25, rx: size * (0.75 + rnd() * 0.35) });
          leaves.sort((a, b) => b.tilt - a.tilt);   // tipped-up leaves behind the flat ones
          for (const L of leaves) floatLeaf(ctx, L.x, padY - (L.tilt > 0.4 ? L.rx * 0.18 : 0), L.rx, L.tilt, cols[Math.floor(rnd() * cols.length)], (rnd() - 0.5) * 0.25);
        }
      }
    } else if (PLANT_ART[id] && PLANT_ART[id].alias) {
      ctx.restore();
      drawPlantIllustration(ctx, PLANT_ART[id].alias, w, h, seed, time);
      return;
    } else if (PLANT_ART[id]) {
      drawPlantForm(ctx, id, PLANT_ART[id], rnd, w, h, base, H, time, sway, fan);
    } else {
      plantLeaf(ctx, 0, base, H * 0.8, w * 0.1, -Math.PI / 2, '#22c55e', { rib: 'rgba(220,252,231,0.5)' });
    }
    ctx.restore();
  }

  // ---- Hardscape (stones, driftwood, decor) ----
  const HARDSCAPE_CACHE = new Map();
  // Painted pictures are kept up to an amount of memory, not a number of them: one large piece can take 15 MB. The ones not
  // drawn for the longest go first; what is on screen now (drawn within the last seconds) always stays.
  const PAINT_KEEP_PX = 1.6e7;
  function trimPaint(cache, keepPx) {
    let px = 0; cache.forEach(c => { px += c.width * c.height; });
    if (px <= keepPx) return;
    const now = performance.now();
    for (const [k, c] of [...cache].sort((a, d) => (a[1]._at || 0) - (d[1]._at || 0))) {
      if (px <= keepPx || now - (c._at || 0) < 2500) break;
      px -= c.width * c.height; cache.delete(k);
    }
  }
  // A phone short of memory may empty the pictures kept here while the page is in the background: the pieces and the fish would
  // then stay invisible. Looked at on the way back (one picture of each kind, shrunk to a few pixels); if empty, all are painted anew.
  let peek = null;
  function emptied(c) {
    if (!c || !c.width) return false;
    try {
      if (!peek) { const t = document.createElement('canvas'); t.width = t.height = 12; peek = t.getContext('2d', { willReadFrequently: true }); }
      peek.clearRect(0, 0, 12, 12); peek.drawImage(c, 0, 0, 12, 12);
      const d = peek.getImageData(0, 0, 12, 12).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return false;
      return true;
    } catch (_) { return false; }
  }
  function paintEmptied() { return [HARDSCAPE_CACHE, _swimCache].some(m => { const l = [...m.values()].slice(-3); return l.length > 0 && l.every(emptied); }); }
  function dropPaint() { HARDSCAPE_CACHE.clear(); _swimCache.clear(); _softArt.clear(); _standIns.clear(); _livePlants.clear(); liveArea = 0; SJ.dropLight?.(); }
  SJ.dropPaint = dropPaint;
  if (typeof document !== 'undefined' && document.addEventListener) {
    const back = () => { if (!document.hidden) setTimeout(() => { if (paintEmptied()) dropPaint(); }, 250); };
    document.addEventListener('visibilitychange', back); window.addEventListener?.('pageshow', back);
    document.addEventListener('contextrestored', dropPaint, true);   // the browser says it itself, when it can
  }
  // outline points (art-local units, origin = art centre) of the opaque pixels of a cached hardscape bitmap
  function hardscapeHull(c) {
    if (c._pts) return c._pts;
    const pts = [];
    try {
      const W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data;
      const sx = c._w / W, sy = c._h / H, step = Math.max(1, Math.round(Math.min(W, H) / 90));
      const op = (x, y) => d[(y * W + x) * 4 + 3] > 60;
      for (let y = 0; y < H; y += step) {
        let a = -1, b = -1;
        for (let x = 0; x < W; x++) if (op(x, y)) { if (a < 0) a = x; b = x; }
        if (a >= 0) { pts.push([a * sx - c._w / 2, y * sy - c._h / 2]); pts.push([(b + 1) * sx - c._w / 2, y * sy - c._h / 2]); }
      }
      for (let x = 0; x < W; x += step) {
        let a = -1, b = -1;
        for (let y = 0; y < H; y++) if (op(x, y)) { if (a < 0) a = y; b = y; }
        if (a >= 0) { pts.push([x * sx - c._w / 2, a * sy - c._h / 2]); pts.push([x * sx - c._w / 2, (b + 1) * sy - c._h / 2]); }
      }
      // the true top surface, column by column: the first solid run thick enough to carry a plant (a fine twig is skipped)
      const tp = [], st2 = Math.max(1, Math.round(W / 220)), minRun = Math.max(3, Math.round(H * 0.022));
      for (let x = 0; x < W; x += st2) {
        let run = 0;
        for (let y = 0; y < H; y++) {
          if (op(x, y)) { if (++run >= minRun) { tp.push([x * sx - c._w / 2, (y - run + 1) * sy - c._h / 2]); break; } } else run = 0;
        }
      }
      c._tp = tp;
    } catch (_) { /* unreadable canvas: fall back to the box below */ }
    c._pts = pts.length ? pts : [[-c._w * 0.27, -c._h * 0.36], [c._w * 0.27, -c._h * 0.36], [-c._w * 0.27, c._h * 0.36], [c._w * 0.27, c._h * 0.36]];
    return c._pts;
  }
  function hardscapeEdges(c) {   // tops of every limb in each column (not only the highest) → a plant can sit on a lower arm
    if (c._edges) return c._edges;
    const pts = [];
    try {
      const W = c.width, H = c.height, d = c.getContext('2d').getImageData(0, 0, W, H).data;
      const sx = c._w / W, sy = c._h / H, step = Math.max(1, Math.round(Math.min(W, H) / 90)), gap = Math.max(2, step * 2);
      for (let x = 0; x < W; x += step) {
        let run = 0, open = gap;   // open: how many transparent px since the last solid one
        for (let y = 0; y < H; y++) {
          if (d[(y * W + x) * 4 + 3] > 60) { if (open >= gap && run === 0) pts.push([x * sx - c._w / 2, y * sy - c._h / 2]); run++; open = 0; }
          else { open++; if (open >= gap) run = 0; }
        }
      }
    } catch (_) { /* unreadable canvas: no extra levels */ }
    c._edges = pts;
    return pts;
  }
  // The piece's shape (outline, top surfaces, limb levels) is measured on one fixed-size drawing of it, so that zooming or
  // resizing the view never changes where a tied-on plant or a resting animal sits. Returns the points scaled to w × h.
  const SHAPE_CACHE = new Map();
  function hardscapeShape(id, w, h, seed) {
    const hasReal = !!(REAL_FX && realHardUrl(id) && realImg(realHardUrl(id)));
    const W0 = 240, H0 = Math.max(8, Math.round(W0 * h / w / 4) * 4), key = `${id}|${seed}|${H0}${hasReal ? '|real' : ''}`;
    let sh = SHAPE_CACHE.get(key);
    if (!sh) {
      if (SHAPE_CACHE.size > 200) SHAPE_CACHE.clear();
      const measure = (passMode) => {
        const c = document.createElement('canvas'), cw = Math.ceil(W0 * 1.4), ch = Math.ceil(H0 * 1.4);
        c.width = cw; c.height = ch;
        const cx = c.getContext('2d', { willReadFrequently: true });
        cx.translate(cw / 2, ch / 2);
        SHAPE_PASS = passMode;
        try { drawHardscapeIllustration(cx, id, W0, H0, seed); } finally { SHAPE_PASS = false; }
        c._w = cw; c._h = ch;
        const res = { hull: hardscapeHull(c), edges: hardscapeEdges(c), tp: c._tp || null, H0 };
        c.width = c.height = 1;   // only the measured points are kept
        return res;
      };
      sh = measure(true);
      // On file:// origins, drawing an <img> taints canvas so hardscapeHull falls back to 4 corners; re-measure vector/poly fallback cleanly
      if (hasReal && sh.hull.length <= 4) sh = measure('fallback');
      SHAPE_CACHE.set(key, sh);
    }
    const kx = w / W0, ky = h / sh.H0, sc = (P) => P.map(([x, y]) => [x * kx, y * ky]);
    return { hull: sc(sh.hull), edges: sc(sh.edges), tp: sh.tp ? sc(sh.tp) : null };
  }
  function getHardscapeCanvas(id, w, h, seed) {
    const scale = Math.min(4, Math.min(3, window.devicePixelRatio || 1) * Math.ceil((state.zoom || 1) * 4) / 4);
    const key = `${id}|${seed}|${Math.round(w)}|${Math.round(h)}|${scale.toFixed(2)}`;
    let c = HARDSCAPE_CACHE.get(key); if (c) c._at = performance.now();
    if (!c) {
      trimPaint(HARDSCAPE_CACHE, PAINT_KEEP_PX);
      c = document.createElement('canvas');
      const cw = Math.ceil(w * 1.4), ch = Math.ceil(h * 1.4);
      c.width = Math.max(1, Math.ceil(cw * scale));
      c.height = Math.max(1, Math.ceil(ch * scale));
      const cx = c.getContext('2d');
      cx.scale(scale, scale);
      cx.translate(cw / 2, ch / 2);
      drawHardscapeIllustration(cx, id, w, h, seed);
      c._w = cw;
      c._h = ch;
      c._at = performance.now(); HARDSCAPE_CACHE.set(key, c);
    }
    return c;
  }
  function drawHardscapeCached(ctx, id, w, h, seed) {
    const scale = Math.min(4, Math.min(3, window.devicePixelRatio || 1) * Math.ceil((state.zoom || 1) * 4) / 4);
    const key = `${id}|${seed}|${Math.round(w)}|${Math.round(h)}|${scale.toFixed(2)}${SJ.NATURAL ? '|nv' : ''}${REAL_FX && realHardUrl(id) && realImg(realHardUrl(id)) ? '|real' : ''}${WOOD_ART[id] && realImg(WOOD_ART[id].url) ? '|img' : ''}`;
    let c = HARDSCAPE_CACHE.get(key); if (c) c._at = performance.now();
    if (!c) {
      trimPaint(HARDSCAPE_CACHE, PAINT_KEEP_PX);
      c = document.createElement('canvas');
      const cw = Math.ceil(w * 1.4), ch = Math.ceil(h * 1.4);
      c.width = Math.max(1, Math.ceil(cw * scale));
      c.height = Math.max(1, Math.ceil(ch * scale));
      const cx = c.getContext('2d');
      cx.scale(scale, scale);
      cx.translate(cw / 2, ch / 2);
      const ink = !(WOOD_ART[id] && realImg(WOOD_ART[id].url)) && !(REAL_FX && realHardUrl(id) && realImg(realHardUrl(id))) && !TOP_IDS.has(id);
      INK_PASS = ink;
      try { drawHardscapeIllustration(cx, id, w, h, seed); } finally { INK_PASS = false; }
      if (ink) {
        inkOutline(c, Math.max(0.8, Math.min(w, h * 1.6) * 0.009) * scale);
        if (!id.startsWith('tt_')) { cx.save(); cx.globalCompositeOperation = 'destination-over'; contactShadow(cx, w, h); cx.restore(); }   // (the turtle pieces never had a ground shadow)
      }
      if (SJ.NATURAL && !TOP_IDS.has(id)) { SJ.nvShadeHardscape(cx, w, h); SJ.nvRichCanvas(c); }
      c._w = cw;
      c._h = ch;
      c._at = performance.now(); HARDSCAPE_CACHE.set(key, c);
    }
    ctx.drawImage(c, -c._w / 2, -c._h / 2, c._w, c._h);
  }

  function rockSilhouette(rnd, w, h, o) {
    const base = h * 0.45;
    const n = o.n || 11;
    const pk = o.peak ?? (0.4 + rnd() * 0.2);
    const cap = o.flat ?? 2;   // < 1: the top is cut off into a flatter, blockier crown
    const pts = [[-0.44 * w, base]];
    for (let i = 0; i <= n; i++) {
      const u = 0.03 + (i / n) * 0.94;
      const u2 = u < pk ? 0.5 * u / pk : 0.5 + 0.5 * (u - pk) / (1 - pk);
      let v = Math.pow(Math.sin(Math.PI * u2), o.sharp || 0.8) * (0.86 + rnd() * (o.jitter ?? 0.22));
      if (v > cap) v = cap + (v - cap) * 0.25 + (rnd() - 0.5) * 0.05;
      pts.push([(-0.44 + u * 0.88) * w, base - h * 0.9 * v]);
    }
    pts.push([0.44 * w, base]);
    return pts;
  }

  function tracePts(ctx, pts, smooth) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    if (!smooth) { pts.slice(1).forEach(([x, y]) => ctx.lineTo(x, y)); }
    else {
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
        ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
      }
      ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    }
    ctx.closePath();
  }

  // code-drawn pieces get the same bold dark outline as the picture pieces: the drawing is made without its ground shadow,
  // its silhouette is spread by the line width and laid underneath in ink, and the shadow goes under that
  let INK_PASS = false;
  function inkOutline(c, r) {
    const t = document.createElement('canvas'); t.width = c.width; t.height = c.height;
    const tx = t.getContext('2d'), N = 16;
    for (let i = 0; i < N; i++) tx.drawImage(c, Math.cos(i / N * Math.PI * 2) * r, Math.sin(i / N * Math.PI * 2) * r);
    tx.globalCompositeOperation = 'source-in'; tx.fillStyle = 'rgba(42, 32, 25, 0.5)'; tx.fillRect(0, 0, t.width, t.height);   // half see-through, so the edge reads without a heavy black line
    const cx = c.getContext('2d');
    cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'destination-over'; cx.drawImage(t, 0, 0); cx.restore();
    t.width = t.height = 1;
  }
  // 0 … 1: how strongly botanicals stain the water (their amount against the water volume)
  function tanninLevel() {
    let t = 0;
    state.hardscapeItems.forEach(it => { const d = HARDSCAPES.find(x => x.id === it.id); if (d && d.tint) t += d.tint * Math.pow(sizeFactor(it.size), 2); });
    if (!t) return 0;
    const L2 = Math.max(5, (state.computed && state.computed.netL) || 50);
    return Math.min(1, t * 12 / L2);
  }
  function contactShadow(ctx, w, h) {
    if (INK_PASS) return;
    const g = ctx.createRadialGradient(0, h * 0.45, 0, 0, h * 0.45, w * 0.5);
    g.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, h * 0.45, w * 0.5, h * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawRock(ctx, rnd, w, h, o) {
    const pts = rockSilhouette(rnd, w, h, o);
    const base = h * 0.45, n = pts.length, con = o.contrast ?? 1;
    const path = () => tracePts(ctx, pts, o.smooth);
    const tone = (k) => (k >= 0 ? mixColor(o.base, o.light, Math.min(1, k)) : mixColor(o.base, o.dark, Math.min(1, -k)));
    contactShadow(ctx, w, h);
    path();
    const g = ctx.createLinearGradient(-w * 0.4, -h * 0.45, w * 0.35, h * 0.45);
    g.addColorStop(0, o.light);
    g.addColorStop(0.45, o.base);
    g.addColorStop(1, o.dark);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.save();
    path();
    ctx.clip();
    // planes: under every point of the outline a ridge point inside the stone. The band above the ridge is the stone's
    // upper faces (lit by how each one tilts, light from the upper left), the band below its front faces.
    const Q = pts.map(([x, y]) => [x * (0.7 + rnd() * 0.18) + (rnd() - 0.5) * w * 0.05, y + (base - y) * (0.28 + rnd() * 0.3)]);
    Q[0] = [pts[0][0] * 0.82, base]; Q[n - 1] = [pts[n - 1][0] * 0.82, base];
    const poly = (P, style) => { ctx.beginPath(); P.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = style; ctx.fill(); };
    ctx.globalAlpha = o.smooth ? 0.55 : 1;
    for (let i = 0; i < n - 1; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
      const lit = -0.6 * (dy / L) + 0.8 * (dx / L);   // the face's outward normal against the light
      poly([a, b, Q[i + 1], Q[i]], tone((lit * 1.15 - 0.15) * con + (rnd() - 0.5) * 0.22));
      // the front face under it, split in two so it reads as broken planes; the right side of the stone lies in shade
      const xm = (Q[i][0] + Q[i + 1][0]) / (2 * w), k0 = (-0.1 - xm * 1.7) * con;
      const f0 = [Q[i][0] * 1.08, base + 2], f1 = [Q[i + 1][0] * 1.08, base + 2];
      poly([Q[i], Q[i + 1], f0], tone(k0 + (rnd() - 0.5) * 0.18));
      poly([Q[i + 1], f1, f0], tone(k0 - 0.08 + (rnd() - 0.5) * 0.18));
    }
    ctx.globalAlpha = 1;
    // ridges: a lit edge where two faces meet on the bright side, a dark crease on the shaded side
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const lw = Math.max(0.5, w * 0.006);
    for (let i = 1; i < n - 1; i++) {
      const leftSide = pts[i][0] < Q[i][0] + w * 0.02;
      ctx.strokeStyle = leftSide ? mixColor(o.light, '#ffffff', 0.35, o.smooth ? 0.25 : 0.5) : mixColor(o.dark, '#000000', 0.3, o.smooth ? 0.2 : 0.45);
      ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(Q[i][0], Q[i][1]); ctx.stroke();
    }
    ctx.strokeStyle = mixColor(o.dark, '#000000', 0.3, o.smooth ? 0.1 : 0.22);
    ctx.lineWidth = lw;
    ctx.beginPath(); Q.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke();
    ctx.strokeStyle = mixColor(o.light, '#ffffff', 0.3, o.smooth ? 0.08 : 0.16);
    ctx.lineWidth = lw * 0.8;
    ctx.beginPath(); Q.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + lw * 1.4) : ctx.moveTo(x, y + lw * 1.4))); ctx.stroke();
    // cracks: jagged dark lines running down from the upper faces
    const nc = o.cracks ?? 3;
    for (let c = 0; c < nc; c++) {
      const i = 1 + Math.floor(rnd() * (n - 2));
      let x = pts[i][0] * 0.9 + (rnd() - 0.5) * w * 0.06, y = pts[i][1] + (base - pts[i][1]) * (0.05 + rnd() * 0.25);
      const len = (base - y) * (0.3 + rnd() * 0.45), steps = 5;
      ctx.strokeStyle = mixColor(o.dark, '#000000', 0.5, 0.55); ctx.lineWidth = lw * (0.9 + rnd() * 0.8);
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let s = 0; s < steps; s++) { x += (rnd() - 0.5) * w * 0.05; y += len / steps; ctx.lineTo(x, y); }
      ctx.stroke();
    }
    const ns = Math.min(320, Math.round((w * h) / 30));
    for (let i = 0; i < ns; i++) {
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.18)';
      ctx.fillRect((rnd() - 0.5) * w, (rnd() - 0.55) * h, Math.max(0.5, w * 0.012 * rnd()), Math.max(0.5, w * 0.012 * rnd()));
    }
    if (o.texture) o.texture(ctx, rnd, w, h);
    const ao = ctx.createLinearGradient(0, h * 0.22, 0, h * 0.46);
    ao.addColorStop(0, 'rgba(0, 0, 0, 0)');
    ao.addColorStop(1, 'rgba(0, 0, 0, 0.38)');
    ctx.fillStyle = ao;
    ctx.fillRect(-w, h * 0.2, w * 2, h * 0.3);
    ctx.restore();
    path();
    ctx.strokeStyle = mixColor(o.dark, '#000000', 0.45, 0.6);
    ctx.lineWidth = Math.max(0.6, w * 0.01);
    ctx.lineJoin = 'round';
    ctx.stroke();
    // a broken-off piece or two lying against its foot
    if (o.chip !== false && w >= 26) {
      const side = rnd() < 0.5 ? -1 : 1;
      [[side * 0.3, 0.3, 0.26], [-side * 0.34, 0.2, 0.16]].forEach(([cx, cw, chh], k) => {
        if (k && rnd() < 0.35) return;
        const sw = w * cw, sh = h * chh;
        ctx.save();
        ctx.translate(cx * w, base - sh * 0.45);
        drawRock(ctx, rnd, sw, sh, Object.assign({}, o, { chip: false, n: 6, peak: 0.3 + rnd() * 0.4, sharp: 0.7, flat: 2, cracks: 1, texture: null }));
        ctx.restore();
      });
    }
  }

  // picture pieces (driftwood, stones, and any other hardscape given a picture — tools/art_import.py writes these entries; soft: 0 = a newer picture without the old heavy outline): the trimmed image, its width / height, and its outline (0..1 of the image) — the outline stands in for the picture
  // wherever the piece's shape is measured, so that never waits for the image or reads pixels back from it
  const WOOD_ART = {
    dw_branch: { url: 'img/wood/dw_branch.webp', ar: 0.789, poly: [[0.337,0.003],[0.361,0.034],[0.377,0.084],[0.409,0.128],[0.409,0.147],[0.44,0.216],[0.48,0.272],[0.496,0.259],[0.544,0.153],[0.56,0.047],[0.567,0.041],[0.567,0.128],[0.575,0.134],[0.726,0.034],[0.726,0.047],[0.567,0.172],[0.52,0.297],[0.52,0.334],[0.536,0.353],[0.766,0.147],[0.853,0.034],[0.877,0.022],[0.829,0.097],[0.837,0.103],[0.869,0.091],[0.885,0.091],[0.885,0.097],[0.829,0.122],[0.782,0.159],[0.71,0.247],[0.615,0.334],[0.544,0.434],[0.528,0.478],[0.536,0.491],[0.56,0.491],[0.655,0.466],[0.758,0.422],[0.813,0.391],[0.893,0.328],[0.917,0.278],[0.925,0.278],[0.917,0.291],[0.925,0.309],[0.988,0.259],[0.996,0.266],[0.933,0.322],[0.94,0.328],[0.988,0.322],[0.909,0.347],[0.813,0.416],[0.821,0.428],[0.853,0.428],[0.861,0.434],[0.901,0.434],[0.956,0.422],[0.964,0.428],[0.893,0.447],[0.917,0.472],[0.869,0.447],[0.79,0.441],[0.75,0.453],[0.687,0.491],[0.552,0.534],[0.504,0.572],[0.44,0.672],[0.369,0.828],[0.361,0.909],[0.369,0.916],[0.369,0.959],[0.385,0.991],[0.361,0.997],[0.345,0.991],[0.321,0.997],[0.234,0.997],[0.218,0.984],[0.194,0.984],[0.187,0.959],[0.218,0.916],[0.258,0.816],[0.313,0.722],[0.329,0.684],[0.329,0.653],[0.298,0.578],[0.218,0.478],[0.147,0.434],[0.075,0.428],[0.044,0.409],[0.044,0.403],[0.075,0.416],[0.099,0.409],[0.02,0.347],[0.028,0.341],[0.139,0.416],[0.179,0.428],[0.187,0.416],[0.107,0.266],[0.004,0.197],[0.012,0.191],[0.067,0.222],[0.083,0.216],[0.06,0.159],[0.004,0.116],[0.044,0.134],[0.052,0.128],[0.044,0.084],[0.06,0.091],[0.075,0.134],[0.091,0.116],[0.083,0.166],[0.123,0.247],[0.163,0.297],[0.179,0.284],[0.187,0.253],[0.202,0.222],[0.21,0.222],[0.179,0.322],[0.187,0.347],[0.25,0.441],[0.385,0.597],[0.433,0.528],[0.464,0.453],[0.464,0.334],[0.401,0.209],[0.369,0.103],[0.298,0.028],[0.313,0.028],[0.337,0.053],[0.345,0.047]] },
    dw_mangrove: { url: 'img/wood/dw_mangrove.webp', ar: 0.914, poly: [[0.264,0.003],[0.291,0.003],[0.305,0.047],[0.373,0.172],[0.442,0.359],[0.469,0.397],[0.49,0.409],[0.558,0.347],[0.634,0.222],[0.634,0.209],[0.716,0.066],[0.729,0.028],[0.736,0.022],[0.764,0.028],[0.757,0.066],[0.709,0.172],[0.716,0.184],[0.709,0.209],[0.634,0.341],[0.613,0.403],[0.592,0.434],[0.586,0.466],[0.545,0.553],[0.551,0.647],[0.592,0.753],[0.634,0.791],[0.682,0.816],[0.771,0.834],[0.825,0.866],[0.99,0.934],[0.997,0.941],[0.99,0.953],[0.949,0.953],[0.866,0.928],[0.777,0.916],[0.716,0.891],[0.661,0.884],[0.654,0.891],[0.695,0.928],[0.791,0.978],[0.798,0.997],[0.668,0.991],[0.606,0.972],[0.592,0.978],[0.551,0.972],[0.545,0.978],[0.49,0.984],[0.462,0.978],[0.449,0.966],[0.353,0.972],[0.298,0.991],[0.243,0.991],[0.236,0.984],[0.25,0.972],[0.36,0.909],[0.387,0.884],[0.38,0.878],[0.305,0.884],[0.202,0.934],[0.175,0.934],[0.168,0.941],[0.092,0.934],[0.045,0.953],[0.003,0.953],[0.003,0.941],[0.092,0.897],[0.161,0.884],[0.223,0.859],[0.277,0.822],[0.339,0.797],[0.38,0.766],[0.38,0.741],[0.373,0.734],[0.373,0.572],[0.346,0.478],[0.325,0.328],[0.298,0.228],[0.277,0.191],[0.271,0.147],[0.223,0.041]] },
    dw_log: { url: 'img/wood/dw_log.webp', ar: 1.488, poly: [[0.309,0.005],[0.347,0.014],[0.403,0.069],[0.497,0.236],[0.566,0.236],[0.572,0.227],[0.578,0.236],[0.616,0.236],[0.622,0.227],[0.716,0.218],[0.778,0.19],[0.841,0.19],[0.891,0.218],[0.947,0.301],[0.984,0.338],[0.991,0.356],[0.984,0.486],[0.991,0.495],[0.997,0.681],[0.984,0.718],[0.972,0.838],[0.909,0.968],[0.884,0.986],[0.847,0.986],[0.841,0.995],[0.759,0.995],[0.678,0.968],[0.541,0.977],[0.509,0.958],[0.341,0.949],[0.291,0.931],[0.153,0.931],[0.091,0.977],[0.072,0.968],[0.066,0.921],[0.041,0.884],[0.028,0.847],[0.009,0.745],[0.003,0.532],[0.016,0.495],[0.016,0.421],[0.028,0.375],[0.053,0.338],[0.059,0.264],[0.091,0.227],[0.134,0.255],[0.247,0.264],[0.253,0.273],[0.353,0.273],[0.366,0.264],[0.372,0.245],[0.353,0.199],[0.309,0.134],[0.278,0.106],[0.278,0.069]] },
    dw_bonsai: { url: 'img/wood/dw_bonsai.webp', ar: 0.822, poly: [[0.519,0.003],[0.564,0.003],[0.587,0.016],[0.61,0.016],[0.64,0.028],[0.655,0.053],[0.693,0.053],[0.701,0.047],[0.761,0.053],[0.777,0.066],[0.784,0.091],[0.814,0.103],[0.83,0.122],[0.83,0.147],[0.814,0.159],[0.814,0.184],[0.807,0.191],[0.86,0.216],[0.913,0.216],[0.928,0.222],[0.951,0.247],[0.981,0.259],[0.981,0.291],[0.996,0.303],[0.996,0.328],[0.966,0.359],[0.936,0.372],[0.913,0.372],[0.867,0.403],[0.807,0.403],[0.769,0.384],[0.754,0.391],[0.686,0.391],[0.678,0.384],[0.625,0.391],[0.587,0.409],[0.534,0.453],[0.504,0.491],[0.473,0.553],[0.473,0.659],[0.481,0.684],[0.534,0.784],[0.602,0.866],[0.633,0.922],[0.693,0.972],[0.693,0.984],[0.64,0.984],[0.633,0.991],[0.587,0.984],[0.564,0.997],[0.481,0.997],[0.473,0.991],[0.345,0.984],[0.345,0.972],[0.39,0.934],[0.405,0.909],[0.405,0.847],[0.39,0.797],[0.352,0.722],[0.352,0.584],[0.398,0.472],[0.375,0.441],[0.33,0.409],[0.314,0.409],[0.277,0.391],[0.261,0.391],[0.231,0.409],[0.17,0.409],[0.155,0.403],[0.125,0.416],[0.087,0.416],[0.057,0.403],[0.042,0.384],[0.019,0.378],[0.004,0.359],[0.004,0.322],[0.034,0.297],[0.049,0.259],[0.102,0.216],[0.14,0.216],[0.155,0.203],[0.186,0.203],[0.193,0.197],[0.193,0.159],[0.216,0.141],[0.216,0.122],[0.231,0.103],[0.261,0.091],[0.292,0.091],[0.314,0.072],[0.36,0.072],[0.383,0.084],[0.405,0.059],[0.428,0.053],[0.436,0.028],[0.473,0.016],[0.489,0.022]] },
    dw_root: { url: 'img/wood/dw_root.webp', ar: 1.016, poly: [[0.609,0.003],[0.628,0.003],[0.628,0.009],[0.584,0.06],[0.572,0.098],[0.572,0.13],[0.603,0.161],[0.716,0.237],[0.841,0.358],[0.922,0.478],[0.984,0.598],[0.991,0.617],[0.991,0.636],[0.984,0.636],[0.934,0.547],[0.828,0.402],[0.709,0.288],[0.672,0.263],[0.666,0.275],[0.759,0.389],[0.884,0.585],[0.959,0.744],[0.997,0.87],[0.997,0.902],[0.978,0.87],[0.966,0.82],[0.916,0.699],[0.878,0.642],[0.859,0.598],[0.753,0.446],[0.747,0.459],[0.778,0.541],[0.778,0.56],[0.797,0.604],[0.797,0.623],[0.822,0.687],[0.822,0.706],[0.853,0.807],[0.859,0.87],[0.866,0.877],[0.866,0.927],[0.872,0.934],[0.872,0.984],[0.859,0.978],[0.841,0.851],[0.822,0.775],[0.797,0.718],[0.797,0.699],[0.791,0.693],[0.784,0.699],[0.784,0.744],[0.778,0.744],[0.772,0.725],[0.772,0.63],[0.728,0.497],[0.659,0.351],[0.566,0.225],[0.559,0.231],[0.559,0.256],[0.653,0.541],[0.666,0.788],[0.672,0.794],[0.672,0.997],[0.666,0.997],[0.653,0.959],[0.647,0.788],[0.641,0.782],[0.641,0.731],[0.634,0.725],[0.628,0.649],[0.616,0.611],[0.616,0.573],[0.597,0.497],[0.553,0.377],[0.547,0.37],[0.541,0.377],[0.528,0.472],[0.497,0.566],[0.478,0.604],[0.466,0.617],[0.459,0.611],[0.497,0.497],[0.497,0.453],[0.503,0.446],[0.509,0.358],[0.516,0.351],[0.516,0.313],[0.509,0.307],[0.478,0.383],[0.453,0.503],[0.403,0.649],[0.391,0.718],[0.366,0.782],[0.366,0.807],[0.347,0.877],[0.341,0.984],[0.328,0.978],[0.328,0.864],[0.334,0.858],[0.341,0.769],[0.366,0.687],[0.372,0.636],[0.403,0.541],[0.409,0.484],[0.441,0.37],[0.434,0.358],[0.359,0.459],[0.284,0.604],[0.253,0.699],[0.241,0.801],[0.209,0.927],[0.203,0.927],[0.203,0.883],[0.209,0.877],[0.216,0.788],[0.222,0.782],[0.222,0.725],[0.228,0.718],[0.222,0.693],[0.159,0.788],[0.159,0.801],[0.128,0.858],[0.103,0.934],[0.097,0.978],[0.084,0.984],[0.091,0.908],[0.128,0.801],[0.178,0.699],[0.241,0.598],[0.272,0.535],[0.278,0.503],[0.453,0.231],[0.434,0.225],[0.359,0.263],[0.328,0.269],[0.222,0.332],[0.103,0.44],[0.009,0.585],[0.003,0.585],[0.003,0.566],[0.053,0.465],[0.091,0.408],[0.203,0.301],[0.291,0.237],[0.459,0.155],[0.503,0.117],[0.547,0.047]] },
    dw_arch: { url: 'img/wood/dw_arch.webp', ar: 1.09, poly: [[0.741,0.003],[0.791,0.003],[0.784,0.01],[0.759,0.01],[0.697,0.031],[0.647,0.065],[0.628,0.065],[0.616,0.078],[0.684,0.112],[0.784,0.194],[0.822,0.173],[0.847,0.146],[0.872,0.099],[0.878,0.099],[0.878,0.112],[0.866,0.126],[0.872,0.139],[0.897,0.126],[0.922,0.099],[0.941,0.092],[0.903,0.139],[0.872,0.153],[0.816,0.214],[0.816,0.228],[0.878,0.316],[0.922,0.432],[0.941,0.514],[0.953,0.643],[0.959,0.65],[0.959,0.704],[0.966,0.711],[0.966,0.759],[0.972,0.765],[0.972,0.847],[0.984,0.881],[0.997,0.969],[0.966,0.976],[0.947,0.99],[0.872,0.99],[0.853,0.976],[0.816,0.976],[0.803,0.963],[0.828,0.895],[0.828,0.745],[0.822,0.738],[0.822,0.69],[0.828,0.677],[0.822,0.67],[0.822,0.541],[0.784,0.378],[0.741,0.296],[0.634,0.194],[0.578,0.167],[0.472,0.167],[0.366,0.207],[0.303,0.269],[0.253,0.357],[0.216,0.452],[0.191,0.541],[0.172,0.69],[0.166,0.697],[0.166,0.806],[0.197,0.915],[0.203,0.976],[0.153,0.997],[0.009,0.99],[0.003,0.963],[0.016,0.935],[0.016,0.901],[0.022,0.895],[0.022,0.731],[0.028,0.724],[0.034,0.663],[0.047,0.636],[0.059,0.548],[0.084,0.486],[0.091,0.432],[0.116,0.378],[0.184,0.269],[0.216,0.201],[0.272,0.146],[0.322,0.112],[0.384,0.099],[0.472,0.065],[0.547,0.058],[0.597,0.031],[0.647,0.037]] },
    // stones: may be mirrored per piece so neighbours of one kind differ
    st_seiryu: { url: 'img/stone/st_seiryu.webp', ar: 0.733, flip: 1, poly2: [[0.000,0.961],[0.021,0.916],[0.043,0.900],[0.064,0.883],[0.085,0.852],[0.107,0.833],[0.128,0.831],[0.149,0.836],[0.171,0.839],[0.192,0.847],[0.192,0.991],[0.171,0.991],[0.149,0.994],[0.128,0.997],[0.107,0.998],[0.085,0.995],[0.064,0.986],[0.043,0.984],[0.021,0.981],[0.000,0.969]], poly: [[0.62,0.003],[0.645,0.003],[0.714,0.047],[0.731,0.097],[0.799,0.147],[0.816,0.234],[0.825,0.241],[0.842,0.234],[0.876,0.234],[0.885,0.241],[0.893,0.309],[0.919,0.359],[0.919,0.397],[0.91,0.403],[0.91,0.453],[0.927,0.484],[0.919,0.491],[0.919,0.528],[0.927,0.534],[0.953,0.528],[0.987,0.559],[0.987,0.691],[0.996,0.697],[0.996,0.728],[0.97,0.778],[0.996,0.822],[0.987,0.903],[0.927,0.941],[0.859,0.953],[0.756,0.997],[0.722,0.997],[0.679,0.984],[0.628,0.984],[0.603,0.966],[0.457,0.972],[0.423,0.966],[0.389,0.941],[0.329,0.934],[0.269,0.859],[0.269,0.803],[0.252,0.784],[0.252,0.753],[0.209,0.691],[0.209,0.672],[0.244,0.616],[0.252,0.578],[0.278,0.547],[0.286,0.428],[0.303,0.403],[0.303,0.384],[0.38,0.328],[0.38,0.303],[0.406,0.247],[0.423,0.166],[0.509,0.097],[0.534,0.047]] },
    st_ohko: { url: 'img/stone/st_ohko.webp', ar: 0.733, flip: 1, poly: [[0.551,0.003],[0.585,0.003],[0.637,0.016],[0.654,0.028],[0.654,0.047],[0.679,0.091],[0.714,0.103],[0.731,0.122],[0.731,0.153],[0.748,0.197],[0.748,0.253],[0.791,0.278],[0.791,0.372],[0.816,0.422],[0.791,0.509],[0.808,0.541],[0.825,0.534],[0.85,0.547],[0.868,0.597],[0.859,0.609],[0.859,0.703],[0.868,0.728],[0.842,0.766],[0.842,0.816],[0.833,0.828],[0.85,0.834],[0.885,0.822],[0.919,0.834],[0.944,0.834],[0.962,0.847],[0.97,0.884],[0.996,0.922],[0.987,0.953],[0.962,0.972],[0.893,0.978],[0.85,0.997],[0.791,0.997],[0.782,0.991],[0.705,0.984],[0.688,0.978],[0.679,0.959],[0.543,0.984],[0.483,0.984],[0.397,0.959],[0.329,0.959],[0.312,0.966],[0.261,0.947],[0.226,0.947],[0.218,0.953],[0.226,0.972],[0.201,0.978],[0.15,0.972],[0.141,0.959],[0.09,0.966],[0.021,0.953],[0.004,0.941],[0.004,0.928],[0.064,0.866],[0.115,0.841],[0.15,0.847],[0.184,0.847],[0.192,0.841],[0.167,0.784],[0.175,0.778],[0.175,0.722],[0.141,0.659],[0.158,0.628],[0.167,0.559],[0.184,0.528],[0.184,0.453],[0.175,0.447],[0.184,0.441],[0.184,0.397],[0.226,0.353],[0.269,0.328],[0.278,0.228],[0.312,0.184],[0.363,0.153],[0.389,0.103],[0.389,0.084],[0.406,0.066],[0.44,0.041],[0.474,0.034]] },
    st_lava: { url: 'img/stone/st_lava.webp', ar: 1.027, flip: 1, poly: [[0.422,0.003],[0.453,0.003],[0.491,0.016],[0.547,0.01],[0.553,0.003],[0.603,0.003],[0.634,0.016],[0.697,0.016],[0.741,0.042],[0.859,0.163],[0.897,0.228],[0.903,0.279],[0.916,0.304],[0.966,0.362],[0.978,0.394],[0.984,0.516],[0.997,0.554],[0.997,0.612],[0.991,0.638],[0.959,0.696],[0.941,0.766],[0.909,0.804],[0.859,0.837],[0.803,0.888],[0.766,0.901],[0.672,0.907],[0.609,0.933],[0.572,0.933],[0.566,0.939],[0.491,0.92],[0.459,0.92],[0.453,0.926],[0.397,0.92],[0.384,0.952],[0.347,0.978],[0.291,0.978],[0.247,0.997],[0.222,0.997],[0.166,0.971],[0.134,0.971],[0.103,0.939],[0.116,0.881],[0.153,0.856],[0.159,0.843],[0.097,0.798],[0.078,0.753],[0.034,0.696],[0.016,0.657],[0.016,0.567],[0.003,0.516],[0.003,0.465],[0.072,0.337],[0.097,0.247],[0.153,0.189],[0.234,0.144],[0.328,0.042]] },
    st_unam: { url: 'img/stone/st_unam.webp', ar: 1.285, flip: 1, poly: [[0.347,0.004],[0.434,0.004],[0.441,0.012],[0.491,0.012],[0.534,0.028],[0.609,0.02],[0.628,0.036],[0.741,0.028],[0.828,0.085],[0.866,0.19],[0.866,0.222],[0.934,0.278],[0.953,0.351],[0.953,0.391],[0.984,0.536],[0.984,0.609],[0.978,0.617],[0.978,0.649],[0.928,0.81],[0.978,0.835],[0.984,0.883],[0.997,0.907],[0.997,0.948],[0.991,0.956],[0.903,0.996],[0.878,0.98],[0.828,0.996],[0.772,0.988],[0.766,0.98],[0.778,0.94],[0.772,0.931],[0.709,0.94],[0.703,0.948],[0.641,0.948],[0.634,0.956],[0.553,0.956],[0.478,0.988],[0.409,0.988],[0.403,0.98],[0.322,0.964],[0.284,0.94],[0.222,0.94],[0.216,0.948],[0.234,0.98],[0.197,0.996],[0.172,0.988],[0.178,0.972],[0.172,0.956],[0.153,0.972],[0.116,0.972],[0.097,0.988],[0.022,0.972],[0.003,0.956],[0.003,0.931],[0.022,0.899],[0.022,0.875],[0.084,0.819],[0.041,0.738],[0.034,0.657],[0.009,0.585],[0.009,0.528],[0.053,0.423],[0.072,0.359],[0.072,0.335],[0.122,0.262],[0.166,0.141],[0.184,0.117]] },
    st_mountain: { url: 'img/stone/st_mountain.webp', ar: 0.938, flip: 1, poly: [[0.49,0.003],[0.543,0.053],[0.57,0.122],[0.603,0.166],[0.603,0.184],[0.623,0.234],[0.65,0.259],[0.67,0.266],[0.683,0.284],[0.703,0.359],[0.737,0.441],[0.743,0.484],[0.783,0.522],[0.817,0.672],[0.843,0.697],[0.883,0.841],[0.89,0.847],[0.937,0.841],[0.963,0.847],[0.97,0.859],[0.977,0.903],[0.997,0.934],[0.997,0.947],[0.97,0.966],[0.923,0.972],[0.883,0.997],[0.77,0.991],[0.757,0.972],[0.697,0.972],[0.69,0.966],[0.65,0.966],[0.623,0.984],[0.477,0.997],[0.423,0.972],[0.403,0.978],[0.337,0.978],[0.33,0.984],[0.29,0.978],[0.243,0.966],[0.223,0.947],[0.197,0.947],[0.19,0.941],[0.177,0.959],[0.19,0.966],[0.17,0.978],[0.163,0.966],[0.143,0.972],[0.123,0.966],[0.057,0.972],[0.037,0.959],[0.003,0.953],[0.01,0.922],[0.03,0.897],[0.05,0.847],[0.083,0.828],[0.097,0.828],[0.11,0.841],[0.123,0.834],[0.143,0.784],[0.143,0.759],[0.17,0.666],[0.223,0.609],[0.237,0.547],[0.263,0.484],[0.283,0.378],[0.35,0.322],[0.417,0.128],[0.443,0.097]] },
    st_white: { url: 'img/stone/st_white.webp', ar: 1.145, flip: 1, poly: [[0.459,0.004],[0.553,0.004],[0.672,0.039],[0.759,0.104],[0.853,0.218],[0.928,0.375],[0.953,0.496],[0.972,0.539],[0.972,0.568],[0.991,0.632],[0.997,0.825],[0.972,0.861],[0.928,0.889],[0.872,0.904],[0.828,0.932],[0.803,0.932],[0.734,0.954],[0.603,0.939],[0.534,0.961],[0.497,0.961],[0.491,0.954],[0.366,0.954],[0.341,0.939],[0.316,0.946],[0.297,0.939],[0.259,0.982],[0.222,0.982],[0.184,0.996],[0.128,0.996],[0.078,0.982],[0.053,0.961],[0.059,0.911],[0.078,0.882],[0.047,0.868],[0.022,0.839],[0.016,0.804],[0.003,0.782],[0.003,0.725],[0.028,0.661],[0.028,0.611],[0.041,0.582],[0.053,0.496],[0.116,0.304],[0.172,0.204],[0.253,0.118],[0.328,0.061],[0.391,0.025]] }
  };
  let SHAPE_PASS = false;
  let LIMB_UNIT = 1;
  function woodLimb(ctx, pts, w0, w1, pal, detail, rough = 1, opt = {}) {
    // its own random stream, seeded from the limb's shape, so a piece always looks the same
    const U = LIMB_UNIT || 1, r = seededRandom(`wl|${pts.length}|${(pts[0][0] / U).toFixed(3)}|${(pts[0][1] / U).toFixed(3)}|${(pts[pts.length - 1][0] / U).toFixed(3)}|${(w0 / U).toFixed(3)}`);   // (relative to the piece's size: the same at any zoom)
    // smooth the centre line (Catmull-Rom, 3 steps per segment)
    const P = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (let k = 0; k < 3; k++) {
        const t = k / 3, t2 = t * t, t3 = t2 * t;
        const cr = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
        P.push([cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]);
      }
    }
    P.push(pts[pts.length - 1]);
    const n = P.length, w1b = Math.max(w1, w0 * (opt.minEnd ?? 0.24));   // ends blunt or broken off, never needle-sharp (minEnd: a trunk that runs on into a fine twig)
    const ph1 = r() * 6, ph2 = r() * 6, f1 = 0.3 + r() * 0.25, f2 = 0.7 + r() * 0.5;
    const L = [], R = [], T = [], WL = [], WR = [];
    for (let i = 0; i < n; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      const tx = dx / len, ty = dy / len, nX = -ty, nY = tx;
      const k = i / (n - 1);
      let wd = (w0 + (w1b - w0) * Math.pow(k, opt.taper ?? 0.85)) / 2;
      if (k < 0.12) wd *= 1 + (0.12 - k) * (opt.flare ?? 1.6);   // a flare where it starts
      // the two edges wander on their own: swellings, dents, a gnarled outline
      const wl = wd * (1 + rough * (0.11 * Math.sin(i * f1 + ph1) + 0.05 * Math.sin(i * f2 + ph2)));
      const wr = wd * (1 + rough * (0.1 * Math.sin(i * f1 * 1.2 + ph2) + 0.05 * Math.sin(i * f2 * 1.4 + ph1)));
      L.push([P[i][0] + nX * wl, P[i][1] + nY * wl]);
      R.push([P[i][0] - nX * wr, P[i][1] - nY * wr]);
      T.push([tx, ty, nX, nY]); WL.push(wl); WR.push(wr);
    }
    // the far end: sawn off flat (its face is drawn last), left open (something covers it), or narrowing to a blunt point
    const e = n - 1, [etx, ety, enx, eny] = T[e], ew = (WL[e] + WR[e]) / 2, endKind = opt.end || 'point';
    const cap = endKind !== 'point' ? [] : [[0.55, 0.9], [0, 1.7], [-0.55, 0.9]].map(([f, d]) => [P[e][0] + enx * ew * f + etx * ew * d, P[e][1] + eny * ew * f + ety * ew * d]);
    const path = () => {
      ctx.beginPath();
      L.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      cap.forEach(([x, y]) => ctx.lineTo(x, y));
      for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
      ctx.closePath();
    };
    // a point across the limb: f = -1 (shadow edge) .. 0 (centre line) .. 1 (lit edge)
    const at = (i, f) => { const w = f >= 0 ? WL[i] : WR[i]; return [P[i][0] + T[i][2] * w * f, P[i][1] + T[i][3] * w * f]; };
    const band = (f0, f1, style) => {
      ctx.beginPath();
      for (let i = 0; i < n; i++) { const q = at(i, f1); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
      for (let i = n - 1; i >= 0; i--) { const q = at(i, f0); ctx.lineTo(q[0], q[1]); }
      ctx.closePath();
      ctx.fillStyle = style;
      ctx.fill();
    };
    // painted in flat tones with a dark outline: warm wood, a shadow side, a lit side, and short lens-shaped strokes of grain running along the limb
    path();
    ctx.fillStyle = pal.base;
    ctx.fill();
    ctx.save();
    path();
    ctx.clip();
    band(-1.4, -0.42, pal.dark);
    band(-1.4, -0.8, pal.dark);
    band(0.12, 0.74, pal.light);
    if (detail) {
      const lens = (i0, i1, f, hw, style) => {
        ctx.beginPath();
        for (let i = i0; i <= i1; i++) { const q = at(i, f + hw * Math.sin((i - i0) / (i1 - i0) * Math.PI)); i > i0 ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
        for (let i = i1; i >= i0; i--) { const q = at(i, f - hw * Math.sin((i - i0) / (i1 - i0) * Math.PI)); ctx.lineTo(q[0], q[1]); }
        ctx.closePath(); ctx.fillStyle = style; ctx.fill();
      };
      const hi = pal.hi || 'rgba(255, 196, 120, 0.62)', lo = pal.lo || 'rgba(74, 30, 8, 0.5)';
      const m = Math.min(46, 6 + Math.round(n * 0.55 + w0 / 3.5));
      for (let g = 0; g < m; g++) {
        const lit = g % 3 !== 2, i0 = Math.floor(r() * (n - 3)), i1 = Math.min(n - 1, i0 + 2 + Math.floor(r() * Math.max(2, n * 0.3)));
        lens(i0, i1, lit ? -0.25 + r() * 1.1 : -0.92 + r() * 1.3, Math.min(0.035 + r() * 0.06, (1 + r() * 2.2) / Math.max(1, w0 / 2)), lit ? hi : lo);
      }
      // a knot hole or two on the thick pieces
      const nk = w0 > 14 ? (r() < 0.75 ? 1 : 0) + (n > 30 && r() < 0.5 ? 1 : 0) : 0;
      for (let k = 0; k < nk; k++) {
        const i = Math.floor(n * (0.2 + r() * 0.5)), q = at(i, -0.45 + r() * 0.7), wd = Math.min((WL[i] + WR[i]) * 0.5, 4 + w0 * 0.14), ang = Math.atan2(T[i][1], T[i][0]);
        ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(ang);
        ctx.fillStyle = hi; ctx.beginPath(); ctx.ellipse(0, 0, wd * 0.6, wd * 0.36, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(52, 20, 6, 0.9)'; ctx.beginPath(); ctx.ellipse(0, 0, wd * 0.42, wd * 0.22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
    const ink = pal.ink || 'rgba(56, 22, 6, 0.92)', lw = Math.max(0.6, Math.min(2.6, w0 * 0.05));
    path();
    ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.lineJoin = 'round';
    ctx.stroke();
    if (endKind === 'cut') {   // the sawn face: pale wood with a growth ring
      const ang = Math.atan2(ety, etx);
      ctx.save(); ctx.translate(P[e][0], P[e][1]); ctx.rotate(ang);
      ctx.beginPath(); ctx.ellipse(0, 0, ew * 0.42, ew, 0, 0, Math.PI * 2);
      ctx.fillStyle = pal.face || '#eab676'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
      if (ew > 2.5) { ctx.beginPath(); ctx.ellipse(0, 0, ew * 0.22, ew * 0.55, 0, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(150, 82, 30, 0.8)'; ctx.lineWidth = Math.max(0.5, lw * 0.6); ctx.stroke(); }
      ctx.restore();
    }
  }

  function curvePts(x0, y0, cx, cy, x1, y1, n = 10) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n;
      out.push([(1 - k) * (1 - k) * x0 + 2 * (1 - k) * k * cx + k * k * x1, (1 - k) * (1 - k) * y0 + 2 * (1 - k) * k * cy + k * k * y1]);
    }
    return out;
  }

  // 🍂 biotope materials: things that lie on the floor of a real stream, pond or flooded forest
  function drawBiotopeItem(ctx, id, w, h, base, rnd) {
    const lw = (k) => Math.max(0.5, w * k);
    const pebble = (cx, cy, RX, RY, c) => {
      const rot = (rnd() - 0.5) * 0.4, ph = rnd() * 6, N = 14, P = [];
      for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, q = 1 + 0.07 * Math.sin(a * 2 + ph) + 0.05 * Math.sin(a * 3 + ph * 2); const ex = Math.cos(a) * RX * q, ey = Math.sin(a) * RY * q * (Math.sin(a) > 0 ? 0.8 : 1); P.push([cx + ex * Math.cos(rot) - ey * Math.sin(rot), cy + ex * Math.sin(rot) + ey * Math.cos(rot)]); }
      const trace = () => { ctx.beginPath(); for (let i = 0; i <= N; i++) { const p = P[i % N], q = P[(i + 1) % N], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; i ? ctx.quadraticCurveTo(p[0], p[1], mx, my) : ctx.moveTo(mx, my); } ctx.closePath(); };
      const g = ctx.createRadialGradient(cx - RX * 0.35, cy - RY * 0.5, 0, cx, cy, RX * 1.1);
      g.addColorStop(0, shade(c, 0.45)); g.addColorStop(0.55, c); g.addColorStop(1, shade(c, -0.5));
      trace(); ctx.fillStyle = g; ctx.fill();
      if (RX > 3) { ctx.save(); trace(); ctx.clip(); for (let i = 0; i < Math.min(30, RX); i++) { ctx.fillStyle = rnd() > 0.5 ? 'rgba(255, 255, 255, 0.16)' : 'rgba(0, 0, 0, 0.2)'; ctx.beginPath(); ctx.arc(cx + (rnd() - 0.5) * RX * 2, cy + (rnd() - 0.5) * RY * 2, Math.max(0.4, RX * 0.04 * rnd()), 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = 'rgba(255, 255, 255, 0.2)'; ctx.beginPath(); ctx.ellipse(cx - RX * 0.3, cy - RY * 0.45, RX * 0.35, RY * 0.16, rot - 0.2, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
      trace(); ctx.strokeStyle = shade(c, -0.65, 0.5); ctx.lineWidth = lw(0.006); ctx.stroke();
    };
    // a dead leaf seen a little from the side: pointed oval, midrib and a few side veins; `lobed` gives an oak outline
    const leaf = (cx, cy, len, wid, rot, c, lobed) => {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
      ctx.beginPath(); ctx.moveTo(-len / 2, 0);
      const N = lobed ? 8 : 2;
      for (let side = -1; side <= 1; side += 2) {
        for (let i = 1; i <= N; i++) { const t = side < 0 ? i / N : 1 - i / N, x = -len / 2 + len * t, prof = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) * (0.75 + 0.25 * t), lob = lobed ? (i % 2 ? 1 : 0.62) : 1;
          const px = -len / 2 + len * (side < 0 ? (i - 0.5) / N : 1 - (i - 0.5) / N), pprof = Math.sin(Math.PI * Math.min(1, Math.max(0, (px + len / 2) / len)));
          ctx.quadraticCurveTo(px, side * wid / 2 * pprof * (lobed ? 1.15 : 1.25), x, side * wid / 2 * prof * lob * (i === N ? 0 : 1)); }
      }
      ctx.closePath();
      const g = ctx.createLinearGradient(0, -wid / 2, 0, wid / 2); g.addColorStop(0, shade(c, 0.28)); g.addColorStop(1, shade(c, -0.35));
      ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = shade(c, -0.6, 0.7); ctx.lineWidth = lw(0.005); ctx.stroke();
      if (len > 6) { ctx.strokeStyle = shade(c, -0.5, 0.75); ctx.lineWidth = lw(0.006); ctx.beginPath(); ctx.moveTo(-len / 2 - len * 0.08, 0); ctx.lineTo(len / 2, 0);
        for (let i = 1; i < 5; i++) { const x = -len / 2 + len * i / 5.5, r = wid * 0.3 * Math.sin(Math.PI * i / 5.5); ctx.moveTo(x, 0); ctx.lineTo(x + len * 0.08, -r); ctx.moveTo(x, 0); ctx.lineTo(x + len * 0.08, r); } ctx.stroke(); }
      ctx.restore();
    };
    // a thin dry stick with a couple of side shoots
    const twig = (x1, y1, x2, y2, t, c, shoots = 2) => {
      const mx = (x1 + x2) / 2 + (rnd() - 0.5) * w * 0.05, my = (y1 + y2) / 2 + (rnd() - 0.5) * h * 0.12, o = Math.max(0.8, Math.min(2, w * 0.005));
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const sh = [];
      for (let i = 0; i < shoots; i++) { const k = 0.3 + rnd() * 0.45, bx = (1 - k) * (1 - k) * x1 + 2 * (1 - k) * k * mx + k * k * x2, by = (1 - k) * (1 - k) * y1 + 2 * (1 - k) * k * my + k * k * y2, L2 = Math.hypot(x2 - x1, y2 - y1) * (0.18 + rnd() * 0.2);
        const along = Math.atan2(2 * (1 - k) * (my - y1) + 2 * k * (y2 - my), 2 * (1 - k) * (mx - x1) + 2 * k * (x2 - mx)), a = along + (rnd() > 0.5 ? -1 : 1) * (0.45 + rnd() * 0.4);
        sh.push([bx, by, bx + Math.cos(along) * L2 * 0.35, by + Math.sin(along) * L2 * 0.35, bx + Math.cos(a) * L2, Math.min(base, by + Math.sin(a) * L2)]); }   // leaves along the stick, then turns away
      const shoot = (q, wd, col) => { for (let j = 0; j < 5; j++) { const u = j / 5, v = (j + 1) / 5, pt = (z) => [(1 - z) * (1 - z) * q[0] + 2 * (1 - z) * z * q[2] + z * z * q[4], (1 - z) * (1 - z) * q[1] + 2 * (1 - z) * z * q[3] + z * z * q[5]], A = pt(u), B = pt(v);
        ctx.strokeStyle = col; ctx.lineWidth = Math.max(0.4, wd * (0.75 - 0.45 * u)); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); } };
      sh.forEach(q => shoot(q, t + o, shade(c, -0.55)));
      ctx.strokeStyle = shade(c, -0.55); ctx.lineWidth = t + o; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
      sh.forEach(q => shoot(q, t, c));
      ctx.strokeStyle = c; ctx.lineWidth = t; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
      ctx.strokeStyle = shade(c, 0.35, 0.6); ctx.lineWidth = Math.max(0.4, t * 0.3); ctx.beginPath(); ctx.moveTo(x1, y1 - t * 0.25); ctx.quadraticCurveTo(mx, my - t * 0.25, x2, y2 - t * 0.25); ctx.stroke();
    };
    const BROWN = ['#8a5a2b', '#a06a35', '#6f4423', '#b07a3c', '#7b4a22', '#94663a', '#5e3a1c'], GREY = ['#8b8f94', '#7c6f64', '#a3a7ab', '#6f7a80', '#9a8f84', '#b0b4b8', '#8a7a66'];
    contactShadow(ctx, w, h);
    if (id === 'bio_catappa') {   // two big leaves lying flat, one curled up at the tip
      leaf(-w * 0.14, base - h * 0.2, w * 0.62, h * 0.52, -0.06, '#7b4a22');
      leaf(w * 0.16, base - h * 0.42, w * 0.58, h * 0.5, 0.16, '#9a6230');
    } else if (id === 'bio_leaf_litter') {
      for (let i = 0; i < 16; i++) { const x = (rnd() - 0.5) * w * 0.82, up = rnd() * h * 0.62 * (1 - Math.abs(x) / (w * 0.5)); leaf(x, base - h * 0.1 - up, w * (0.2 + rnd() * 0.1), h * (0.3 + rnd() * 0.16), (rnd() - 0.5) * 1.1, BROWN[i % BROWN.length], i % 3 !== 2); }
    } else if (id === 'bio_twigs') {
      const t = Math.max(1, w * 0.022);
      twig(-w * 0.46, base - h * 0.08, w * 0.4, base - h * 0.55, t * 1.3, '#7a5230', 3);
      twig(-w * 0.3, base - h * 0.62, w * 0.46, base - h * 0.06, t, '#8d6238', 2);
      twig(-w * 0.12, base - h * 0.04, w * 0.1, base - h * 0.9, t * 0.8, '#6a4526', 2);
      twig(-w * 0.44, base - h * 0.3, w * 0.2, base - h * 0.02, t * 0.7, '#96704a', 1);
    } else if (id === 'bio_roots') {   // a washed-out root wad: a short stump on the floor, fine roots forking up and outwards
      const segs = [], top = base - h * 0.96, lim = w * 0.49;
      const grow = (x, y, ang, len, t0, depth, c) => {
        const t1 = t0 * 0.64, bend = (rnd() - 0.5) * 0.9, N = 7;
        const cx2 = x + Math.sin(ang) * len * 0.5, cy2 = y - Math.cos(ang) * len * 0.5, a2 = ang + bend;
        let ex = cx2 + Math.sin(a2) * len * 0.5, ey = cy2 - Math.cos(a2) * len * 0.5;
        ex = Math.max(-lim, Math.min(lim, ex)); ey = Math.max(top, Math.min(base - h * 0.04, ey));
        let px = x, py = y;
        for (let i = 1; i <= N; i++) { const q = i / N, qx = (1 - q) * (1 - q) * x + 2 * (1 - q) * q * cx2 + q * q * ex, qy = (1 - q) * (1 - q) * y + 2 * (1 - q) * q * cy2 + q * q * ey;
          segs.push([px, py, qx, qy, t0 + (t1 - t0) * (q - 0.5 / N), c]); px = qx; py = qy; }
        if (depth > 0 && t1 > 0.35) {
          const endAng = Math.atan2(ex - cx2, -(ey - cy2));   // the direction the root is heading where it ends
          grow(ex, ey, endAng + (rnd() - 0.5) * 0.25, len * (0.7 + rnd() * 0.2), t1, depth - 1, c);            // the root itself carries on
          if (rnd() < 0.8) grow(ex, ey, endAng + (rnd() > 0.5 ? 1 : -1) * (0.45 + rnd() * 0.45), len * (0.5 + rnd() * 0.25), t1 * 0.8, depth - 1, c);   // a thinner side root leaves it
        }
      };
      for (let i = 0; i < 9; i++) grow((i / 8 - 0.5) * w * 0.3, base - h * 0.1, (i / 8 - 0.5) * 1.8 + (rnd() - 0.5) * 0.2, h * (0.22 + rnd() * 0.1), Math.max(1, w * 0.034), 3, BROWN[i % BROWN.length]);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      segs.forEach(([x1, y1, x2, y2, t, c]) => { ctx.strokeStyle = shade(c, -0.55); ctx.lineWidth = t + Math.max(0.8, Math.min(2, w * 0.004)); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); });
      segs.forEach(([x1, y1, x2, y2, t, c]) => { ctx.strokeStyle = c; ctx.lineWidth = t; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); });
      segs.forEach(([x1, y1, x2, y2, t, c]) => { if (t < 1.6) return; ctx.strokeStyle = shade(c, 0.3, 0.45); ctx.lineWidth = t * 0.28; ctx.beginPath(); ctx.moveTo(x1 - t * 0.22, y1); ctx.lineTo(x2 - t * 0.22, y2); ctx.stroke(); });
      const g = ctx.createLinearGradient(0, base - h * 0.2, 0, base); g.addColorStop(0, '#8a5f38'); g.addColorStop(1, '#3f2814');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-w * 0.26, base); ctx.bezierCurveTo(-w * 0.2, base - h * 0.05, -w * 0.2, base - h * 0.13, -w * 0.1, base - h * 0.13); ctx.bezierCurveTo(-w * 0.04, base - h * 0.17, w * 0.06, base - h * 0.12, w * 0.12, base - h * 0.14); ctx.bezierCurveTo(w * 0.2, base - h * 0.12, w * 0.18, base - h * 0.04, w * 0.25, base); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(30, 18, 8, 0.55)'; ctx.lineWidth = Math.max(0.6, Math.min(1.6, w * 0.006)); ctx.stroke();
    } else if (id === 'bio_alder_cones') {
      [[-0.3, 0.02, 0.2], [-0.05, 0, -0.3], [0.2, 0.03, 0.5], [0.36, 0, -0.1], [0.06, 0.34, 0.1]].forEach(([x, up, rot]) => {
        const cx = x * w, RX = w * 0.11, RY = h * 0.3, cy = base - RY - up * h;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
        ctx.fillStyle = '#3a2414'; ctx.beginPath(); ctx.ellipse(0, 0, RX, RY, 0, 0, Math.PI * 2); ctx.fill();
        for (let r = -2; r <= 2; r++) for (let k = -1; k <= 1; k++) { ctx.fillStyle = (r + k) % 2 ? '#6b4526' : '#54351c'; ctx.beginPath(); ctx.ellipse(k * RX * 0.5 + (r % 2 ? RX * 0.25 : 0) - RX * 0.1, r * RY * 0.36, RX * 0.3, RY * 0.2, 0, 0, Math.PI * 2); ctx.fill(); }
        ctx.strokeStyle = '#2a190c'; ctx.lineWidth = lw(0.012); ctx.beginPath(); ctx.moveTo(0, -RY); ctx.lineTo(RX * 0.3, -RY * 1.5); ctx.stroke();
        ctx.restore(); });
    } else if (id === 'bio_seed_pods') {
      [[-0.22, 0, 0.56, -0.08, '#7a4f2a'], [0.2, 0.3, 0.5, 0.2, '#93643a'], [0.26, 0, 0.36, 0.05, '#5f3c1e']].forEach(([x, up, len, rot, c]) => {
        const L2 = len * w, D = h * 0.55; ctx.save(); ctx.translate(x * w, base - D * 0.5 - up * h); ctx.rotate(rot);
        ctx.beginPath(); ctx.moveTo(-L2 / 2, -D * 0.3); ctx.quadraticCurveTo(0, D * 1.05, L2 / 2, -D * 0.3); ctx.quadraticCurveTo(0, -D * 0.02, -L2 / 2, -D * 0.3); ctx.closePath();
        const g = ctx.createLinearGradient(0, -D * 0.3, 0, D * 0.5); g.addColorStop(0, shade(c, 0.3)); g.addColorStop(1, shade(c, -0.45)); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = shade(c, -0.65); ctx.lineWidth = lw(0.008); ctx.stroke();
        ctx.fillStyle = 'rgba(20, 10, 4, 0.55)'; ctx.beginPath(); ctx.moveTo(-L2 * 0.42, -D * 0.24); ctx.quadraticCurveTo(0, D * 0.28, L2 * 0.42, -D * 0.24); ctx.quadraticCurveTo(0, -D * 0.02, -L2 * 0.42, -D * 0.24); ctx.fill();
        ctx.strokeStyle = shade(c, 0.3, 0.5); ctx.lineWidth = lw(0.004); for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * L2 * 0.16, D * 0.1); ctx.lineTo(i * L2 * 0.13, D * 0.42 - Math.abs(i) * D * 0.1); ctx.stroke(); }
        ctx.restore(); });
    } else if (id === 'bio_gravel_pile') {
      for (let i = 0; i < 34; i++) { const x = (rnd() - 0.5) * w * 0.86, top = h * 0.72 * Math.pow(1 - Math.abs(x) / (w * 0.5), 0.8), R = w * (0.022 + rnd() * 0.03); pebble(x, base - R * 0.6 - rnd() * Math.max(0, top - R), R * 1.25, R * 0.9, GREY[i % GREY.length]); }
    } else if (id === 'bio_cobble') {
      pebble(w * 0.2, base - h * 0.26, w * 0.26, h * 0.27, '#7c6f64');
      pebble(-w * 0.14, base - h * 0.42, w * 0.33, h * 0.43, '#8b8f94');
      pebble(w * 0.34, base - h * 0.1, w * 0.1, h * 0.1, '#a3a7ab');
    } else if (id === 'bio_pebbles') {
      for (let i = 0; i < 11; i++) { const x = (i / 10 - 0.5) * w * 0.88 + (rnd() - 0.5) * w * 0.05, R = w * (0.016 + rnd() * 0.022); pebble(x, base - R * 0.62, R * 1.3, Math.min(h * 0.45, R * 0.9), GREY[(i * 3) % GREY.length]); }
    } else if (id === 'bio_coconut') {
      const R = w * 0.44, top = base - h * 0.92;
      ctx.beginPath(); ctx.moveTo(-R, base); ctx.bezierCurveTo(-R, top + h * 0.1, -R * 0.55, top, 0, top); ctx.bezierCurveTo(R * 0.55, top, R, top + h * 0.1, R, base); ctx.closePath();
      const g = ctx.createRadialGradient(-R * 0.3, top + h * 0.25, 0, 0, base - h * 0.3, R * 1.2); g.addColorStop(0, '#9a6b3e'); g.addColorStop(0.6, '#6b4526'); g.addColorStop(1, '#3a2412');
      ctx.fillStyle = g; ctx.fill();
      ctx.save(); ctx.clip(); ctx.lineWidth = lw(0.006);
      for (let i = 0; i < 46; i++) { const x = (rnd() - 0.5) * 2 * R, y = top + rnd() * h * 0.9; ctx.strokeStyle = rnd() > 0.5 ? 'rgba(210, 170, 120, 0.3)' : 'rgba(30, 16, 6, 0.35)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + x * 0.08, y + h * 0.1, x + x * 0.12, y + h * 0.22); ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = '#120a05'; ctx.beginPath(); ctx.moveTo(-R * 0.36, base); ctx.bezierCurveTo(-R * 0.36, base - h * 0.5, R * 0.36, base - h * 0.5, R * 0.36, base); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-R, base); ctx.bezierCurveTo(-R, top + h * 0.1, -R * 0.55, top, 0, top); ctx.bezierCurveTo(R * 0.55, top, R, top + h * 0.1, R, base); ctx.strokeStyle = 'rgba(25, 14, 6, 0.7)'; ctx.lineWidth = lw(0.012); ctx.stroke();
    } else if (id === 'bio_rock_pile') {   // rounded boulders stacked three high, dark gaps between the lower ones
      ctx.fillStyle = '#0b0f14'; ctx.beginPath(); ctx.ellipse(0, base - h * 0.2, w * 0.36, h * 0.22, 0, 0, Math.PI * 2); ctx.fill();
      [[-0.3, 0.2, 0.19, 0.2, 0], [0.31, 0.19, 0.18, 0.19, 1], [0.02, 0.15, 0.13, 0.15, 4], [-0.14, 0.5, 0.2, 0.18, 2], [0.17, 0.52, 0.19, 0.17, 3], [0.0, 0.8, 0.17, 0.15, 5], [-0.42, 0.1, 0.07, 0.09, 6], [0.44, 0.08, 0.05, 0.07, 2]].forEach(([x, up, rx, ry, k]) => pebble(x * w, base - up * h, rx * w, ry * h, GREY[k % GREY.length]));
    } else if (id === 'bio_bamboo') {
      [[-0.3, 0.9, -0.04, '#8a9a4a'], [-0.02, 1, 0.02, '#a3a055'], [0.26, 0.82, 0.06, '#7d8f45'], [0.4, 0.55, -0.03, '#b4a862']].forEach(([x, hh, lean, c]) => {
        const x0 = x * w, L2 = hh * h * 0.95, t = Math.max(1.5, w * 0.085), x1 = x0 + Math.sin(lean) * L2, y1 = base - Math.cos(lean) * L2;
        ctx.lineCap = 'butt'; ctx.strokeStyle = shade(c, -0.55); ctx.lineWidth = t + Math.max(0.8, Math.min(2, w * 0.012)); ctx.beginPath(); ctx.moveTo(x0, base); ctx.lineTo(x1, y1); ctx.stroke();
        const g = ctx.createLinearGradient(x0 - t / 2, 0, x0 + t / 2, 0); g.addColorStop(0, shade(c, -0.2)); g.addColorStop(0.35, shade(c, 0.35)); g.addColorStop(1, shade(c, -0.35)); ctx.strokeStyle = g; ctx.lineWidth = t; ctx.beginPath(); ctx.moveTo(x0, base); ctx.lineTo(x1, y1); ctx.stroke();
        const n = Math.max(2, Math.round(hh * 6));
        for (let k = 1; k < n; k++) { const q = k / n, nx2 = x0 + (x1 - x0) * q, ny2 = base + (y1 - base) * q; ctx.strokeStyle = shade(c, -0.6, 0.85); ctx.lineWidth = Math.max(0.6, t * 0.12); ctx.beginPath(); ctx.moveTo(nx2 - t * 0.56, ny2); ctx.lineTo(nx2 + t * 0.56, ny2); ctx.stroke();
          ctx.strokeStyle = shade(c, 0.45, 0.6); ctx.lineWidth = Math.max(0.4, t * 0.07); ctx.beginPath(); ctx.moveTo(nx2 - t * 0.5, ny2 + t * 0.14); ctx.lineTo(nx2 + t * 0.5, ny2 + t * 0.14); ctx.stroke(); } });
    } else if (id === 'bio_reed') {
      [[-0.3, 0.86, -0.07, 0], [-0.12, 0.97, 0.03, 0], [0.06, 0.74, 0.1, 1], [0.22, 0.9, -0.03, 0], [0.34, 0.5, 0.1, 1], [-0.38, 0.42, -0.1, 0]].forEach(([x, hh, lean, broken], i) => {
        const c = ['#c9a86a', '#b8935a', '#d6ba80', '#a98550'][i % 4], x0 = x * w, L2 = hh * h * 0.95, t = Math.max(1, w * 0.045), x1 = x0 + Math.sin(lean) * L2, y1 = base - Math.cos(lean) * L2;
        ctx.lineCap = 'butt'; ctx.strokeStyle = shade(c, -0.5); ctx.lineWidth = t + lw(0.012); ctx.beginPath(); ctx.moveTo(x0, base); ctx.lineTo(x1, y1); ctx.stroke();
        const g = ctx.createLinearGradient(x0 - t, 0, x0 + t, 0); g.addColorStop(0, shade(c, 0.3)); g.addColorStop(1, shade(c, -0.25)); ctx.strokeStyle = g; ctx.lineWidth = t; ctx.beginPath(); ctx.moveTo(x0, base); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.strokeStyle = shade(c, -0.55, 0.8); ctx.lineWidth = lw(0.012);
        for (let k = 1; k < 5; k++) { const q = k / 5, nx2 = x0 + (x1 - x0) * q, ny2 = base + (y1 - base) * q; ctx.beginPath(); ctx.moveTo(nx2 - t * 0.6, ny2); ctx.lineTo(nx2 + t * 0.6, ny2); ctx.stroke(); }
        if (broken) { const a = lean - 2.2, L3 = h * 0.1; ctx.strokeStyle = c; ctx.lineWidth = t * 0.9; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x1 + Math.sin(a) * L3, y1 - Math.cos(a) * L3); ctx.stroke(); } });
    }
  }
  function drawHardscapeIllustration(ctx, id, w, h, seed = id) {
    ctx.save();
    const rnd = seededRandom(`${id}|${seed}`);
    LIMB_UNIT = w;
    const base = h * 0.45;
    if (SHAPE_PASS !== 'fallback' && REAL_FX && REAL_HARD[id] && id !== 'dc_moss_ball') {
      const rh = typeof REAL_HARD[id] === 'string' ? { url: REAL_HARD[id] } : REAL_HARD[id];
      const im = realImg(rh.url);
      if (im) {
        const asp = im.naturalWidth / im.naturalHeight;
        let dw = Math.min(w * (rh.wScale ?? 1.0), h * (rh.hScale ?? 0.96) * asp);
        let dh = dw / asp;
        if (rh.flip && rnd() < 0.5) ctx.scale(-1, 1);
        if (!SHAPE_PASS && !SJ.NATURAL && rh.shadow !== false) contactShadow(ctx, w, h);
        ctx.imageSmoothingQuality = 'high';
        const y0 = rh.float ? -dh / 2 : (base + h * (rh.sink ?? 0.02) - dh);
        ctx.drawImage(im, -dw / 2, y0, dw, dh);
        ctx.restore();
        return;
      }
    }
    if (id.startsWith('tt_') && !WOOD_ART[id]) { drawTurtleHardscape(ctx, id, w, h, rnd); ctx.restore(); return; }   // (a turtle piece with a picture uses the picture)
    const detail = w >= 30;
    const WA = WOOD_ART[id];
    if (WA) {   // as large as fits the piece's box, standing on its base
      const dw = Math.min(w, h * 0.97 * WA.ar), dh = dw / WA.ar, x0 = -dw / 2, y0 = base + h * 0.015 - dh;
      if (WA.flip && rnd() < 0.5) ctx.scale(-1, 1);
      const outline = () => { ctx.beginPath(); [WA.poly, WA.poly2].forEach(P => { if (P) { P.forEach(([x, y], i) => (i ? ctx.lineTo(x0 + x * dw, y0 + y * dh) : ctx.moveTo(x0 + x * dw, y0 + y * dh))); ctx.closePath(); } }); };   // (poly2: a detached part of the picture)
      if (SHAPE_PASS) {
        ctx.fillStyle = '#000'; outline(); ctx.fill(); ctx.restore(); return;
      }
      const im = realImg(WA.url);
      if (im) { contactShadow(ctx, w, h); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(WA.soft === 0 ? im : softArt(WA.url, im), x0, y0, dw, dh); ctx.restore(); return; }
      // in the tank, while the picture is still on its way: its plain silhouette, not the old drawing (which would visibly swap); the old drawing only if the picture fails
      if (INK_PASS && !_realImg[WA.url].complete) { contactShadow(ctx, w, h); ctx.fillStyle = id.startsWith('dw_') ? '#7a5230' : '#737b86'; outline(); ctx.fill(); ctx.restore(); return; }
    }
    const WOOD = { base: '#a9602c', light: 'rgba(226, 142, 72, 0.6)', dark: 'rgba(92, 40, 12, 0.6)' };
    // a branching limb: a wandering line that tapers to a blunt end; side limbs leave it at an angle, each thinner than the wood it grows from, and curve on their own.
    // Thick ones are drawn as bark (woodLimb), the finest as tapered slivers. Side limbs are drawn first so the parent's bark covers where they join.
    const grow = (x, y, a, len, wd, depth, pal = WOOD, o = {}) => {
      const n = o.n || 7, P = [[x, y]], kink = o.kink ?? 0.26, turn = (o.turn ?? (rnd() - 0.5) * 0.5) / n, end = o.end ?? 0.34;
      let ca = a, cx = x, cy = y;
      for (let i = 1; i <= n; i++) { ca += (rnd() - 0.5) * kink + turn; cx += Math.cos(ca) * len / n; cy += Math.sin(ca) * len / n; P.push([cx, cy]); }
      if (depth > 0) {
        const kids = o.kids ?? (2 + (rnd() < 0.45 ? 1 : 0));
        let side = rnd() < 0.5 ? 1 : -1;
        for (let k = 0; k < kids; k++) {
          const t = 0.28 + 0.6 * (k + rnd() * 0.7) / kids, idx = Math.max(1, Math.min(n - 1, Math.round(t * n))), q = P[idx];
          const dir = Math.atan2(P[idx + 1][1] - P[idx - 1][1], P[idx + 1][0] - P[idx - 1][0]);
          const here = wd * (1 - (1 - end) * t);
          grow(q[0], q[1], dir + side * (0.5 + rnd() * 0.4), len * (0.36 + rnd() * 0.22) * (1 - t * 0.2), here * (0.56 + rnd() * 0.14), depth - 1, pal, { kink: kink * 1.1, turn: -side * (0.25 + rnd() * 0.45), kids: depth > 1 ? undefined : 1 + (rnd() < 0.5 ? 1 : 0) });
          side = -side;
        }
      }
      if (wd > 2.4 && detail) woodLimb(ctx, P, wd, wd * end, pal, detail, 1, { end: o.cut ? 'cut' : 'point', flare: o.flare });
      else {   // a sliver: dark body, a thin lit edge
        const L = [], R = [];
        for (let i = 0; i <= n; i++) {
          const p0 = P[Math.max(0, i - 1)], p1 = P[Math.min(n, i + 1)], dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1;
          const hw = Math.max(0.35, wd * (1 - (1 - end) * i / n) / 2);
          L.push([P[i][0] - dy / l * hw, P[i][1] + dx / l * hw]); R.push([P[i][0] + dy / l * hw, P[i][1] - dx / l * hw]);
        }
        ctx.beginPath(); L.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]))); for (let i = n; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]); ctx.closePath();
        ctx.fillStyle = pal.base; ctx.fill();
        ctx.strokeStyle = 'rgba(56, 22, 6, 0.8)'; ctx.lineWidth = Math.max(0.35, Math.min(1, wd * 0.2)); ctx.lineJoin = 'round'; ctx.stroke();
      }
      return P;
    };
    // the fine end of a hand-placed limb
    const twig = (x, y, a, len, wd, d, pal = WOOD) => grow(x, y, a, len * (1.1 + 0.3 * d), Math.max(wd * 1.5, w * 0.02), Math.min(1, d), pal, { kids: d > 1 ? 2 : 1, n: 6 });
    // roots spreading over the sand from the foot of a trunk: [reach (× w, signed), thickness (× trunk)]
    const roots = (x, wd, list, pal = WOOD) => list.forEach(([reach, k], i) => {
      const ex = x + reach * w, sgn = Math.sign(reach), pts = curvePts(x + sgn * wd * 0.12, base - wd * (0.75 + 0.2 * (i % 2)), x + reach * w * 0.45, base - wd * 0.42, ex, base, 8);
      if (Math.abs(reach) > 0.2) grow(pts[5][0], pts[5][1], Math.atan2(pts[7][1] - pts[5][1], pts[7][0] - pts[5][0]) + sgn * 0.45 * (i % 2 ? 1 : -1), w * 0.1, wd * k * 0.34, 0, pal, { n: 5, kink: 0.15, turn: 0 });
      woodLimb(ctx, pts, wd * k, wd * k * 0.2, pal, detail, 1, { flare: 0.5 });
    });
    const endAng = (P) => Math.atan2(P[P.length - 1][1] - P[P.length - 2][1], P[P.length - 1][0] - P[P.length - 2][0]);
    const veins = (color, n) => (c, r, ww, hh) => {
      c.strokeStyle = color;
      c.lineWidth = Math.max(0.6, ww * 0.012);
      for (let i = 0; i < n; i++) {
        const y0 = (r() - 0.7) * hh;
        c.beginPath();
        c.moveTo(-ww * 0.5, y0);
        c.bezierCurveTo(-ww * 0.2, y0 + (r() - 0.5) * hh * 0.4, ww * 0.1, y0 + (r() - 0.5) * hh * 0.4, ww * 0.5, y0 + (r() - 0.3) * hh * 0.3);
        c.stroke();
      }
    };

    if (id === 'st_seiryu') {
      drawRock(ctx, rnd, w, h, { base: '#5f6b78', light: '#b4c0cc', dark: '#1f262f', sharp: 1.05, n: 15, jitter: 0.4, cracks: 5, texture: veins('rgba(241, 245, 249, 0.78)', 4) });
    } else if (id === 'st_ohko') {
      drawRock(ctx, rnd, w, h, {
        base: '#a8743a', light: '#e0b274', dark: '#4a2e12', sharp: 0.7, n: 12, jitter: 0.34, flat: 0.8, cracks: 2,
        texture: (c, r, ww, hh) => {
          for (let i = 0; i < 9; i++) {
            const x = (r() - 0.5) * ww * 0.7, y = (r() - 0.65) * hh * 0.8, rx = ww * (0.03 + r() * 0.05);
            c.fillStyle = 'rgba(50, 28, 10, 0.85)';
            c.beginPath(); c.ellipse(x, y, rx, rx * 0.65, r() * 2, 0, Math.PI * 2); c.fill();
            c.strokeStyle = 'rgba(255, 226, 170, 0.4)'; c.lineWidth = Math.max(0.5, ww * 0.01);
            c.beginPath(); c.ellipse(x, y - rx * 0.1, rx, rx * 0.65, r() * 2, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
          }
        }
      });
    } else if (id === 'st_lava') {
      drawRock(ctx, rnd, w, h, {
        base: '#6b1d1d', light: '#a8432f', dark: '#240909', sharp: 0.55, n: 10, smooth: true, flat: 0.88, cracks: 1,
        texture: (c, r, ww, hh) => {
          for (let i = 0; i < 70; i++) {
            c.beginPath(); c.arc((r() - 0.5) * ww * 0.85, (r() - 0.6) * hh * 0.85, Math.max(0.6, ww * 0.018 * r()), 0, Math.PI * 2);
            c.fillStyle = 'rgba(20, 6, 6, 0.75)'; c.fill();
          }
        }
      });
    } else if (id === 'st_unam') {
      drawRock(ctx, rnd, w, h, {
        base: '#30363f', light: '#6a7380', dark: '#0e1115', sharp: 0.45, n: 11, jitter: 0.24, flat: 0.74, cracks: 2,
        texture: (c, r, ww, hh) => {
          for (let i = 0; i < 7; i++) {
            const y = -hh * 0.45 + i * hh * 0.13;
            c.strokeStyle = i % 2 ? 'rgba(148, 163, 184, 0.28)' : 'rgba(0, 0, 0, 0.35)';
            c.lineWidth = Math.max(0.6, hh * 0.02);
            c.beginPath(); c.moveTo(-ww * 0.5, y);
            c.bezierCurveTo(-ww * 0.15, y + (r() - 0.5) * hh * 0.08, ww * 0.15, y + (r() - 0.5) * hh * 0.08, ww * 0.5, y + (r() - 0.5) * hh * 0.06);
            c.stroke();
          }
        }
      });
    } else if (id === 'st_mountain') {
      drawRock(ctx, rnd, w, h, {
        base: '#6b7280', light: '#bcc2ca', dark: '#24282d', sharp: 1.5, n: 14, jitter: 0.3, peak: 0.45, cracks: 4,
        texture: (c, r, ww, hh) => {
          c.strokeStyle = 'rgba(0, 0, 0, 0.28)'; c.lineWidth = Math.max(0.6, ww * 0.012);
          for (let i = 0; i < 6; i++) {
            const x = (r() - 0.5) * ww * 0.6;
            c.beginPath(); c.moveTo(x, -hh * 0.4); c.quadraticCurveTo(x + ww * 0.05, 0, x + (r() - 0.5) * ww * 0.2, hh * 0.45); c.stroke();
          }
        }
      });
    } else if (id === 'st_petrified') {
      drawRock(ctx, rnd, w, h, {
        base: '#7c3d26', light: '#c27a52', dark: '#33140a', sharp: 0.8, n: 11, jitter: 0.26, flat: 0.86, cracks: 2,
        texture: (c, r, ww, hh) => {
          // the grain of the wood it once was: long wavy lines running up the stone, with bands of ochre and dark red between
          for (let i = 0; i < 11; i++) {
            const x = -ww * 0.48 + i * ww * 0.096 + (r() - 0.5) * ww * 0.03, ph = r() * 6;
            c.strokeStyle = i % 3 === 0 ? 'rgba(244, 196, 140, 0.4)' : (i % 3 === 1 ? 'rgba(40, 12, 4, 0.42)' : 'rgba(150, 60, 30, 0.45)');
            c.lineWidth = Math.max(0.6, ww * (i % 3 === 2 ? 0.03 : 0.012));
            c.beginPath();
            for (let k = 0; k <= 10; k++) { const y = hh * 0.5 - k * hh * 0.1, xx = x + Math.sin(k * 0.8 + ph) * ww * 0.018; k ? c.lineTo(xx, y) : c.moveTo(xx, y); }
            c.stroke();
          }
          c.fillStyle = 'rgba(30, 10, 4, 0.5)';
          for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse((r() - 0.5) * ww * 0.5, (r() - 0.6) * hh * 0.6, ww * 0.03, hh * 0.05, 0, 0, Math.PI * 2); c.fill(); }   // knots
        }
      });
    } else if (id === 'st_white') {
      drawRock(ctx, rnd, w, h, { base: '#d9dce1', light: '#ffffff', dark: '#7d858f', sharp: 0.62, n: 10, smooth: true, flat: 0.92, cracks: 2, texture: veins('rgba(100, 116, 139, 0.35)', 3) });
    } else if (id === 'st_river') {
      contactShadow(ctx, w, h);
      // a little heap of water-worn pebbles: each an uneven rounded shape, speckled, with a soft sheen
      [[-0.2, 0.2, 0.24, 0.2, '#8b8f94'], [0.2, 0.27, 0.2, 0.15, '#7c6f64'], [0.02, 0.1, 0.17, 0.15, '#a3a7ab'], [-0.02, 0.33, 0.13, 0.1, '#6f7a80'], [0.36, 0.36, 0.08, 0.07, '#9a8f84'], [-0.38, 0.36, 0.07, 0.06, '#b0b4b8']].forEach(([x, y, rx, ry, c]) => {
        const cx = x * w, cy = y * h, RX = rx * w, RY = ry * h, rot = (rnd() - 0.5) * 0.4, ph = rnd() * 6, N = 18;
        const P = [];
        for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, q = 1 + 0.07 * Math.sin(a * 2 + ph) + 0.05 * Math.sin(a * 3 + ph * 2); const ex = Math.cos(a) * RX * q, ey = Math.sin(a) * RY * q * (Math.sin(a) > 0 ? 0.85 : 1); P.push([cx + ex * Math.cos(rot) - ey * Math.sin(rot), cy + ex * Math.sin(rot) + ey * Math.cos(rot)]); }
        const trace = () => { ctx.beginPath(); for (let i = 0; i <= N; i++) { const p = P[i % N], q = P[(i + 1) % N], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; i ? ctx.quadraticCurveTo(p[0], p[1], mx, my) : ctx.moveTo(mx, my); } ctx.closePath(); };
        const g = ctx.createRadialGradient(cx - RX * 0.35, cy - RY * 0.5, 0, cx, cy, RX * 1.1);
        g.addColorStop(0, shade(c, 0.45)); g.addColorStop(0.55, c); g.addColorStop(1, shade(c, -0.5));
        trace(); ctx.fillStyle = g; ctx.fill();
        ctx.save(); trace(); ctx.clip();
        for (let i = 0; i < Math.min(60, RX * 1.2); i++) { ctx.fillStyle = rnd() > 0.5 ? 'rgba(255, 255, 255, 0.16)' : 'rgba(0, 0, 0, 0.2)'; ctx.beginPath(); ctx.arc(cx + (rnd() - 0.5) * RX * 2, cy + (rnd() - 0.5) * RY * 2, Math.max(0.4, RX * 0.03 * rnd()), 0, Math.PI * 2); ctx.fill(); }
        if (rnd() < 0.6) { ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)'; ctx.lineWidth = Math.max(0.5, RY * 0.07); ctx.beginPath(); ctx.moveTo(cx - RX, cy + (rnd() - 0.5) * RY); ctx.quadraticCurveTo(cx, cy + (rnd() - 0.5) * RY * 1.2, cx + RX, cy + (rnd() - 0.5) * RY); ctx.stroke(); }   // a quartz band
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)'; ctx.beginPath(); ctx.ellipse(cx - RX * 0.3, cy - RY * 0.45, RX * 0.35, RY * 0.16, rot - 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        trace(); ctx.strokeStyle = shade(c, -0.65, 0.5); ctx.lineWidth = Math.max(0.5, w * 0.006); ctx.stroke();
      });
    } else if (id === 'st_slate') {
      contactShadow(ctx, w, h);
      // stacked plates of slate: each with a lit top face, a layered broken edge and chipped corners
      [[0.0, 0.31, 0.86, 0.2, 0.02], [-0.05, 0.1, 0.66, 0.18, -0.03], [0.07, -0.1, 0.46, 0.17, 0.035], [-0.02, -0.27, 0.26, 0.13, -0.02]].forEach(([x, y, sw, sh, tilt]) => {
        const x0 = (x - sw / 2) * w, x1 = (x + sw / 2) * w, yc = y * h, hh = sh * h;
        const tY = (px) => yc - hh / 2 + (px - x * w) * tilt, bY = (px) => yc + hh / 2 + (px - x * w) * tilt * 0.6;
        const N = 9, top = [], bot = [];
        for (let i = 0; i <= N; i++) { const px = x0 + (x1 - x0) * i / N; top.push([px, tY(px) + (rnd() - 0.5) * hh * 0.1]); bot.push([px + (rnd() - 0.5) * w * 0.01, bY(px) + (rnd() - 0.5) * hh * 0.08]); }
        top[0][0] += w * 0.02; top[0][1] += hh * 0.2; top[N][0] -= w * 0.025; top[N][1] += hh * 0.12;   // chipped corners
        const trace = () => { ctx.beginPath(); top.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); for (let i = N; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]); ctx.closePath(); };
        const g = ctx.createLinearGradient(0, yc - hh / 2, 0, yc + hh / 2);
        g.addColorStop(0, '#59616d'); g.addColorStop(0.3, '#3a414c'); g.addColorStop(1, '#191d24');
        trace(); ctx.fillStyle = g; ctx.fill();
        ctx.save(); trace(); ctx.clip();
        ctx.beginPath(); top.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));   // the lit top face, seen at a slant
        for (let i = N; i >= 0; i--) ctx.lineTo(top[i][0] + w * 0.01, top[i][1] + hh * (0.2 + 0.08 * Math.sin(i * 1.7)));
        ctx.closePath(); ctx.fillStyle = 'rgba(160, 172, 188, 0.55)'; ctx.fill();
        for (let k = 0; k < 5; k++) {   // thin layers along the broken edge
          const f = 0.36 + k * 0.13 + (rnd() - 0.5) * 0.05;
          ctx.strokeStyle = k % 2 ? 'rgba(170, 182, 198, 0.22)' : 'rgba(0, 0, 0, 0.45)'; ctx.lineWidth = Math.max(0.5, hh * 0.035);
          ctx.beginPath();
          for (let i = 0; i <= N; i++) { const px = top[i][0], py = top[i][1] + (bot[i][1] - top[i][1]) * f + (rnd() - 0.5) * hh * 0.04; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
          ctx.stroke();
        }
        for (let i = 0; i < 26; i++) { ctx.fillStyle = rnd() > 0.5 ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.22)'; ctx.fillRect(x0 + rnd() * (x1 - x0), yc - hh / 2 + rnd() * hh, Math.max(0.5, w * 0.008 * rnd()), Math.max(0.5, w * 0.005 * rnd())); }
        ctx.restore();
        trace(); ctx.strokeStyle = 'rgba(8, 10, 14, 0.6)'; ctx.lineWidth = Math.max(0.5, w * 0.007); ctx.lineJoin = 'round'; ctx.stroke();
      });
    } else if (id === 'dw_branch') {
      contactShadow(ctx, w, h);
      // one leaning limb that forks as it rises: every fork thinner than the wood it leaves
      roots(-0.1 * w, w * 0.2, [[-0.2, 0.5], [0.2, 0.5], [-0.07, 0.4]]);
      // a thick leaning trunk that splits into three big limbs, each ending in a few stubby prongs
      const TK = curvePts(-0.1 * w, base, -0.1 * w, 0.12 * h, 0.05 * w, -0.06 * h, 10);
      grow(TK[5][0], TK[5][1], -Math.PI / 2 - 0.85, w * 0.52, w * 0.105, 1, WOOD, { kids: 2, n: 9, kink: 0.2, turn: 0.35, end: 0.3 });
      grow(TK[8][0], TK[8][1], -0.42, w * 0.42, w * 0.085, 1, WOOD, { kids: 2, n: 8, kink: 0.2, turn: -0.3, end: 0.3 });
      grow(TK[10][0], TK[10][1], -Math.PI / 2 + 0.42, h * 0.42, w * 0.13, 1, WOOD, { kids: 3, n: 10, kink: 0.2, turn: 0.2, end: 0.26 });
      woodLimb(ctx, TK, w * 0.2, w * 0.14, WOOD, detail, 1, { end: 'open', flare: 3.5 });
    } else if (id === 'dw_mangrove') {
      contactShadow(ctx, w, h);
      const RED = { base: '#a4501f', light: 'rgba(232, 138, 62, 0.62)', dark: 'rgba(88, 30, 8, 0.62)' };
      roots(0, w * 0.26, [[-0.46, 0.42], [0.46, 0.42], [-0.3, 0.38], [0.3, 0.36], [-0.12, 0.4], [0.14, 0.36]], RED);
      const cutLimb = (pts, w0, w1) => woodLimb(ctx, pts, w0, w1, RED, detail, 1, { end: 'cut', flare: 0.6 });
      cutLimb(curvePts(-0.08 * w, 0.2 * h, -0.2 * w, 0.14 * h, -0.2 * w, 0.04 * h, 5), w * 0.085, w * 0.06);           // a low stub
      cutLimb(curvePts(0.0 * w, -0.05 * h, -0.02 * w, -0.25 * h, -0.07 * w, -0.38 * h, 6), w * 0.1, w * 0.065);         // a short middle limb, behind
      cutLimb(curvePts(0.02 * w, 0.02 * h, 0.1 * w, -0.2 * h, 0.3 * w, -0.44 * h, 9), w * 0.17, w * 0.07);              // the long limb to the right
      woodLimb(ctx, curvePts(0, base, 0.0 * w, 0.0 * h, -0.24 * w, -0.44 * h, 12), w * 0.27, w * 0.09, RED, detail, 1, { end: 'cut', flare: 4 });   // the trunk, leaning left
    } else if (id === 'dw_log') {
      contactShadow(ctx, w, h);
      const y0 = -0.2 * h, y1 = 0.42 * h, cy = (y0 + y1) / 2, ry = (y1 - y0) / 2;
      const LOG = { base: '#9a5a26', light: 'rgba(222, 150, 80, 0.6)', dark: 'rgba(80, 36, 10, 0.62)' };
      // a short stub of a side branch, then the body: a thick limb lying on its side
      woodLimb(ctx, curvePts(-0.12 * w, y0 + ry * 0.3, -0.16 * w, y0 - h * 0.08, -0.24 * w, y0 - h * 0.16, 4), ry * 0.42, ry * 0.3, LOG, detail, 1, { end: 'cut' });
      ctx.beginPath(); ctx.ellipse(-0.42 * w, cy + ry * 0.04, Math.min(0.06 * w, ry * 0.35), ry * 0.97, 0, 0, Math.PI * 2);   // the far end rounds off
      ctx.fillStyle = '#3a220e'; ctx.fill();
      woodLimb(ctx, curvePts(-0.42 * w, cy + ry * 0.04, -0.05 * w, cy - ry * 0.04, 0.32 * w, cy, 8), ry * 2.0, ry * 1.95, LOG, detail, 0.25, { end: 'open' });
      // the cut end: growth rings round a dark hollow
      const ex = 0.32 * w, erx = Math.min(0.1 * w, ry * 0.55);
      ctx.beginPath(); ctx.ellipse(ex, cy, erx, ry * 0.98, 0, 0, Math.PI * 2);
      const ge = ctx.createRadialGradient(ex - erx * 0.3, cy - ry * 0.3, 0, ex, cy, ry);
      ge.addColorStop(0, '#c08a50'); ge.addColorStop(1, '#8a5a2c');
      ctx.fillStyle = ge; ctx.fill();
      ctx.strokeStyle = 'rgba(48, 24, 8, 0.55)'; ctx.lineWidth = Math.max(0.6, w * 0.009); ctx.stroke();
      ctx.strokeStyle = 'rgba(90, 52, 18, 0.5)'; ctx.lineWidth = Math.max(0.5, w * 0.005);
      for (let k = 1; k < 5; k++) {
        const f = 1 - k * 0.14;
        ctx.beginPath(); ctx.ellipse(ex + (rnd() - 0.5) * erx * 0.06, cy + (rnd() - 0.5) * ry * 0.05, erx * f, ry * f, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.beginPath();
      for (let k = 0; k <= 14; k++) { const a = k / 14 * Math.PI * 2, q = 0.42 + 0.08 * Math.sin(a * 3 + rnd()); const x = ex + Math.cos(a) * erx * q, y = cy + Math.sin(a) * ry * q; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.closePath();
      ctx.fillStyle = '#100803'; ctx.fill();
      ctx.strokeStyle = 'rgba(255, 220, 170, 0.25)'; ctx.lineWidth = Math.max(0.5, w * 0.006);
      ctx.beginPath(); ctx.ellipse(ex, cy, erx * 0.95, ry * 0.93, 0, Math.PI * 1.15, Math.PI * 1.7); ctx.stroke();
    } else if (id === 'dw_bonsai') {
      contactShadow(ctx, w, h);
      const trunk = curvePts(0, base, -0.2 * w, -0.05 * h, 0.05 * w, -0.2 * h, 12);
      woodLimb(ctx, trunk, w * 0.12, w * 0.04, WOOD, detail);
      woodLimb(ctx, curvePts(-0.03 * w, -0.05 * h, -0.15 * w, -0.12 * h, -0.25 * w, -0.16 * h, 6), w * 0.04, w * 0.015, WOOD, detail);
      woodLimb(ctx, curvePts(0.02 * w, -0.12 * h, 0.15 * w, -0.16 * h, 0.24 * w, -0.2 * h, 6), w * 0.04, w * 0.015, WOOD, detail);
      // foliage pads: lumpy clouds of moss / tiny leaves, shaded dark underneath and lit on top
      [[-0.22, -0.2, 0.2, 0.09], [0.22, -0.24, 0.19, 0.09], [0.0, -0.35, 0.25, 0.11]].forEach(([x, y, rx, ry]) => {
        const X = x * w, Y = y * h, RX = rx * w, RY = ry * h;
        const blobs = [];
        for (let i = 0; i < 16; i++) {
          const u = (i / 15) * 2 - 1;
          blobs.push([X + u * RX * 0.86, Y + (rnd() - 0.35) * RY * 0.5 + Math.abs(u) * RY * 0.35, RY * (0.55 + rnd() * 0.35) * (1 - Math.abs(u) * 0.35)]);
        }
        [[0, '#0f2e14', 1], [-0.18, '#1f5a22', 0.82], [-0.34, '#3f8a2e', 0.6], [-0.48, '#7bbf45', 0.34]].forEach(([dy, c, f]) => {
          ctx.fillStyle = c;
          ctx.beginPath();
          blobs.forEach(([bx, by, br]) => { ctx.moveTo(bx + br * f, by + dy * br); ctx.arc(bx, by + dy * br, br * f, 0, Math.PI * 2); });
          ctx.fill();
        });
        if (detail) {
          for (let i = 0; i < 70; i++) {
            const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * 0.8;
            const px = X + Math.cos(a) * rr * RX, py = Y + Math.sin(a) * rr * RY * 0.8;
            ctx.fillStyle = py < Y ? 'rgba(190, 242, 100, 0.45)' : 'rgba(8, 30, 10, 0.35)';
            ctx.beginPath(); ctx.arc(px, py, Math.max(0.5, w * 0.005), 0, Math.PI * 2); ctx.fill();
          }
        }
      });
    } else if (id === 'dw_root') {
      contactShadow(ctx, w, h);
      const knot = [0.0, -0.3 * h];
      const RT = { base: '#a2662f', light: 'rgba(228, 156, 84, 0.6)', dark: 'rgba(86, 40, 12, 0.6)' };
      // roots arch out from the crown and come down to the sand like legs: the outer ones reach wide, some stop short in mid-water and fork
      const feet = [-0.46, 0.44, -0.3, 0.3, -0.13, 0.15, 0.02].map(x => x + (rnd() - 0.5) * 0.05);
      feet.forEach((fx, i) => {
        const air = i === 2 || i === 5, ex = fx * w, ey = air ? (0.0 + rnd() * 0.2) * h : base, out = Math.abs(fx) / 0.46;
        const pts = [];
        for (let k = 0; k <= 9; k++) {
          const t = k / 9, u = Math.pow(t, 0.75 - 0.25 * out);   // wide roots run out first, then drop
          const lift = Math.sin(t * Math.PI) * h * (0.02 + 0.07 * out) + (k > 0 && k < 9 ? (rnd() - 0.5) * h * 0.035 : 0);
          pts.push([knot[0] + (ex - knot[0]) * u + (k > 0 && k < 9 ? (rnd() - 0.5) * w * 0.025 : 0), knot[1] + (ey - knot[1]) * Math.pow(t, 1.25 + 0.5 * out) - lift]);
        }
        const wd0 = w * (0.05 + rnd() * 0.022);
        const m = pts[4 + (i % 2)];
        if (i % 2 === 0 || air) grow(m[0], m[1], Math.atan2(pts[6][1] - pts[4][1], pts[6][0] - pts[4][0]) + (fx < 0 ? 0.6 : -0.6) * (i % 4 ? 1 : -1), w * (0.1 + rnd() * 0.06), wd0 * 0.36, 1, RT, { kids: 1, n: 6 });
        woodLimb(ctx, pts, wd0, w * 0.014, RT, detail);
        if (air) grow(ex, ey, endAng(pts), w * 0.1, w * 0.012, 1, RT, { kids: 1, n: 6 });
      });
      const TP = curvePts(0, -0.24 * h, 0.03 * w, -0.36 * h, 0.1 * w, -0.44 * h, 5);
      woodLimb(ctx, TP, w * 0.085, w * 0.03, RT, detail);
      grow(0.1 * w, -0.44 * h, endAng(TP) - 0.5, w * 0.1, w * 0.014, 1, RT, { kids: 1, n: 6 });
    } else if (id === 'dw_redmoor') {
      contactShadow(ctx, w, h);
      // a low knot of root that bursts into many fine, wiry twigs: a tangled red-brown bush, wider than it is solid
      const RM = { base: '#76301e', light: 'rgba(190, 96, 62, 0.55)', dark: 'rgba(56, 14, 6, 0.7)' };
      roots(0, w * 0.085, [[-0.17, 0.7], [0.16, 0.65]], RM);
      // a short crooked stem that thins as it rises; every twig leaves it from its side, thinner than the wood there
      const TK = curvePts(0, base, -0.04 * w, base - h * 0.3, 0.03 * w, base - h * 0.72, 10), W0 = w * 0.085, W1 = w * 0.008;   // it thins out into the tallest twig
      const at = (i) => W0 - (W0 - W1) * Math.pow(i / 10, 0.7);
      [[1, -2.65, 0.42], [2, -0.55, 0.42], [3, -2.25, 0.46], [4, -0.95, 0.44], [5, -2.45, 0.36], [6, -1.2, 0.36], [7, -2.0, 0.3], [8, -1.0, 0.24]].forEach(([i, a, l]) => {
        grow(TK[i][0], TK[i][1], a + (rnd() - 0.5) * 0.2, h * l, at(i) * 0.55, 2, RM, { kids: 3, n: 9, kink: 0.6, end: 0.22 });
      });
      woodLimb(ctx, TK, W0, W1, RM, detail, 1, { end: 'point', flare: 2, minEnd: 0.05, taper: 0.7 });
    } else if (id === 'dw_manzanita') {
      contactShadow(ctx, w, h);
      // a little tree: one smooth trunk that forks twice into a rounded crown of sinuous, polished limbs
      const MZ = { base: '#9c4a2a', light: 'rgba(236, 150, 104, 0.66)', dark: 'rgba(78, 24, 10, 0.6)' };
      roots(0, w * 0.095, [[-0.22, 0.7], [0.2, 0.65], [0.08, 0.5]], MZ);
      // the trunk runs on as the leader to the top; limbs leave it along its upper part, each thinner than the trunk where it leaves (drawn first, so the bark covers the joins)
      const TK = curvePts(0, base, -0.07 * w, 0.05 * h, 0.03 * w, -0.44 * h, 14), W0 = w * 0.095, W1 = w * 0.01;
      const at = (i) => W0 - (W0 - W1) * Math.pow(i / 14, 0.8);
      [[5, -2.75, 0.26], [7, -0.55, 0.36], [8, -2.4, 0.4], [10, -0.9, 0.32], [11, -2.15, 0.3], [12, -1.15, 0.24]].forEach(([i, a, l]) => {
        grow(TK[i][0], TK[i][1], a + (rnd() - 0.5) * 0.12, h * l, at(i) * 0.62, 2, MZ, { kids: 2, n: 9, kink: 0.42, end: 0.3 });
      });
      woodLimb(ctx, TK, W0, W1, MZ, detail, 0.4, { end: 'point', flare: 2.5, minEnd: 0.05, taper: 0.75 });
    } else if (id === 'dw_cholla') {
      contactShadow(ctx, w, h);
      // a hollow cactus skeleton lying on the sand: a pale woody tube netted with lozenge-shaped holes, open at both ends
      const L = curvePts(-0.46 * w, base - h * 0.42, 0.0, base - h * 0.62, 0.46 * w, base - h * 0.44, 12), R = h * 0.4;
      const side = (sg) => L.map((p, i) => { const q = L[Math.min(L.length - 1, i + 1)], o = L[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1; return [p[0] - dy / l * R * sg, p[1] + dx / l * R * sg]; });
      const A = side(1), B = side(-1);
      const tube = () => { ctx.beginPath(); A.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); for (let i = B.length - 1; i >= 0; i--) ctx.lineTo(B[i][0], B[i][1]); ctx.closePath(); };
      const g = ctx.createLinearGradient(0, base - h * 0.95, 0, base);
      g.addColorStop(0, '#e2c08c'); g.addColorStop(0.45, '#b98a52'); g.addColorStop(1, '#6e4a24');
      tube(); ctx.fillStyle = g; ctx.fill();
      ctx.save(); tube(); ctx.clip();
      const n = L.length - 1;
      for (let row = 0; row < 3; row++) for (let k = 0; k < 9; k++) {
        const t = (k + 0.5 + (row % 2) * 0.5) / 9.5, f = t * n, i0 = Math.min(n - 1, Math.floor(f)), u = f - i0;
        const cx = L[i0][0] + (L[i0 + 1][0] - L[i0][0]) * u, cy = L[i0][1] + (L[i0 + 1][1] - L[i0][1]) * u + (row - 1) * R * 0.62;
        const hw = w * (0.018 + rnd() * 0.01), hh = R * (0.2 + rnd() * 0.08) * (row === 1 ? 1 : 0.75);
        ctx.beginPath(); ctx.moveTo(cx - hw, cy); ctx.quadraticCurveTo(cx, cy - hh * 1.2, cx + hw, cy); ctx.quadraticCurveTo(cx, cy + hh * 1.2, cx - hw, cy); ctx.closePath();
        ctx.fillStyle = 'rgba(38, 20, 6, 0.85)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255, 230, 186, 0.35)'; ctx.lineWidth = Math.max(0.4, w * 0.004); ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(90, 58, 24, 0.4)'; ctx.lineWidth = Math.max(0.4, w * 0.004);
      for (let k = 0; k < 5; k++) { const sg = (k - 2) * 0.3; ctx.beginPath(); L.forEach(([x, y], i) => (i ? ctx.lineTo(x, y + sg * R) : ctx.moveTo(x, y + sg * R))); ctx.stroke(); }
      ctx.restore();
      [[L[0], A[0], B[0]], [L[n], A[n], B[n]]].forEach(([c, a, b]) => {
        const ry = Math.hypot(a[0] - b[0], a[1] - b[1]) / 2;
        ctx.beginPath(); ctx.ellipse(c[0], c[1], ry * 0.38, ry, 0, 0, Math.PI * 2); ctx.fillStyle = '#c9a26c'; ctx.fill();
        ctx.beginPath(); ctx.ellipse(c[0], c[1], ry * 0.26, ry * 0.72, 0, 0, Math.PI * 2); ctx.fillStyle = '#1e1005'; ctx.fill();
      });
    } else if (id === 'dw_arch') {
      contactShadow(ctx, w, h);
      const pts = [];
      for (let i = 0; i <= 18; i++) { const a = Math.PI + (i / 18) * Math.PI, q = 1 + 0.045 * Math.sin(i * 0.55 + 1.2); pts.push([Math.cos(a) * 0.38 * w * (i > 9 ? 1.04 : 1), base + Math.sin(a) * h * 0.85 * q + (rnd() - 0.5) * h * 0.03]); }
      // a side limb that broke off near the top, and a thin shoot: both leave the arch at a shallow angle (drawn first, so the bark covers the joins)
      grow(pts[6][0], pts[6][1], -1.15, w * 0.2, w * 0.034, 1, WOOD, { kids: 1, n: 7, turn: 0.5 });
      grow(pts[13][0], pts[13][1], -0.95, w * 0.12, w * 0.014, 1, WOOD, { kids: 1, n: 6 });
      woodLimb(ctx, pts, w * 0.13, w * 0.09, WOOD, detail, 1, { end: 'open' });   // one piece of wood, foot to foot
    } else if (id === 'dc_shrimp_tube' || id === 'dc_pleco_cave') {
      contactShadow(ctx, w, h);
      const tc = (cx, cy, rw, rh) => {
        const g = ctx.createLinearGradient(0, cy - rh, 0, cy + rh);
        g.addColorStop(0, '#d97706'); g.addColorStop(0.5, '#b45309'); g.addColorStop(1, '#6b2f06');
        ctx.beginPath(); ctx.roundRect(cx - rw, cy - rh, rw * 2, rh * 2, rh * 0.9); ctx.fillStyle = g; ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + rw * 0.85, cy, rh * 0.42, rh * 0.95, 0, 0, Math.PI * 2); ctx.fillStyle = '#c2620f'; ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx + rw * 0.85, cy, rh * 0.3, rh * 0.72, 0, 0, Math.PI * 2); ctx.fillStyle = '#140c06'; ctx.fill();
      };
      if (id === 'dc_shrimp_tube') {
        tc(-0.18 * w, 0.28 * h, 0.2 * w, 0.17 * h);
        tc(0.2 * w, 0.28 * h, 0.2 * w, 0.17 * h);
        tc(0.0, -0.05 * h, 0.2 * w, 0.17 * h);
      } else {
        const g = ctx.createLinearGradient(0, -0.3 * h, 0, base);
        g.addColorStop(0, '#d97706'); g.addColorStop(1, '#7c2d12');
        ctx.beginPath(); ctx.arc(0, base, 0.36 * w, Math.PI, 0); ctx.closePath(); ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = 'rgba(70, 25, 5, 0.45)'; ctx.lineWidth = Math.max(0.6, w * 0.012);
        for (let k = 1; k < 5; k++) { ctx.beginPath(); ctx.arc(0, base, 0.36 * w * (k / 5) + 0.05 * w, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
        ctx.beginPath(); ctx.arc(0, base, 0.18 * w, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#140c06'; ctx.fill();
      }
    } else if (id.startsWith('bio_')) {
      drawBiotopeItem(ctx, id, w, h, base, rnd);
    } else if (id === 'dc_ruin_arch') {
      contactShadow(ctx, w, h);
      const block = (x, y, bw, bh) => {
        const g = ctx.createLinearGradient(x, y, x + bw, y + bh);
        g.addColorStop(0, '#b6bcc4'); g.addColorStop(1, '#5d646e');
        ctx.fillStyle = g; ctx.fillRect(x, y, bw, bh);
        ctx.strokeStyle = 'rgba(30, 35, 40, 0.55)'; ctx.lineWidth = Math.max(0.5, w * 0.01); ctx.strokeRect(x, y, bw, bh);
      };
      for (let k = 0; k < 4; k++) { block(-0.36 * w, base - (k + 1) * 0.19 * h, 0.17 * w, 0.19 * h); block(0.19 * w, base - (k + 1) * 0.19 * h, 0.17 * w, 0.19 * h); }
      block(-0.4 * w, base - 0.92 * h, 0.8 * w, 0.16 * h);
      for (let i = 0; i < 70; i++) {
        ctx.fillStyle = mixColor('#166534', '#84cc16', rnd() * 0.8, 0.9);
        ctx.beginPath(); ctx.arc((rnd() - 0.5) * 0.8 * w, base - 0.92 * h + rnd() * 0.06 * h, Math.max(0.6, w * 0.018), 0, Math.PI * 2); ctx.fill();
      }
    } else if (REAL_FX && realHardUrl(id) && realImg(realHardUrl(id))) {
      contactShadow(ctx, w, h);
      const im = realImg(realHardUrl(id)), r = Math.min(w, h) * 0.4, dh = 2 * r * im.naturalHeight / im.naturalWidth;
      ctx.drawImage(im, -r, base - dh + r * 0.04, 2 * r, dh);
    } else {
      contactShadow(ctx, w, h);
      // marimo: a soft, velvety ball of fine algae filaments — deep green, a little squashed where it rests,
      // lit softly from above; the surface is a dense nap of tiny threads (no spikes), fuzzier at the silhouette
      const r = Math.min(w, h) * 0.36, cy = base - r * 0.94, sq = 0.94;
      ctx.save(); ctx.translate(0, cy); ctx.scale(1, sq);
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.42, r * 0.05, 0, 0, r * 1.02);
      g.addColorStop(0, '#5f9a2c'); g.addColorStop(0.45, '#2f6b1f'); g.addColorStop(0.85, '#174a16'); g.addColorStop(1, '#0d3110');
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      ctx.save(); ctx.clip();
      const nap = Math.round(Math.max(90, Math.min(1400, r * r * 0.2))), tl = Math.max(0.6, r * 0.05);
      ctx.lineCap = 'round'; ctx.lineWidth = Math.max(0.35, Math.min(1.1, r * 0.022));
      for (let i = 0; i < nap; i++) {   // the nap: short threads all over, pointing out from the centre, lighter where the light falls
        const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * r, x = Math.cos(a) * d, y = Math.sin(a) * d;
        const lit = Math.max(0, Math.min(1, 0.55 - (x * 0.4 + y * 0.8) / r * 0.5 + (rnd() - 0.5) * 0.3));
        const ta = a + (rnd() - 0.5) * 1.2, l = tl * (0.5 + rnd() * 0.6);
        ctx.strokeStyle = mixColor('#0f3a12', '#7cb83a', lit, 0.4);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(ta) * l, y + Math.sin(ta) * l); ctx.stroke();
      }
      const sh = ctx.createRadialGradient(0, -r * 0.2, r * 0.55, 0, 0, r);   // the shaded underside and edge
      sh.addColorStop(0, 'rgba(5, 25, 8, 0)'); sh.addColorStop(1, 'rgba(5, 25, 8, 0.45)');
      ctx.fillStyle = sh; ctx.fillRect(-r, -r, 2 * r, 2 * r);
      ctx.restore();
      ctx.lineWidth = Math.max(0.3, Math.min(0.9, r * 0.018));
      for (let i = 0; i < Math.round(Math.max(50, Math.min(600, r * 5))); i++) {   // fuzz at the silhouette: fine short hairs, not spikes
        const a = rnd() * Math.PI * 2, l = r * (0.03 + rnd() * 0.05), up = Math.sin(a) < 0;
        ctx.strokeStyle = mixColor('#123d14', '#6fae35', up ? 0.3 + rnd() * 0.5 : rnd() * 0.25, 0.6);
        const ta = a + (rnd() - 0.5) * 0.9;
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.97, Math.sin(a) * r * 0.97); ctx.lineTo(Math.cos(a) * r * 0.97 + Math.cos(ta) * l, Math.sin(a) * r * 0.97 + Math.sin(ta) * l); ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  Object.assign(SJ, {
    FISH_PROFILES, swimGait, swimStyle, REAL_FX, REAL_SPRITES, REAL_PLANTS, REAL_HARD, REAL_SUB, REAL_BG, realImg, realImgsPending, fishStandIn, realHardWidthFrac, hardscapeDrawBox, plantDrawBox, drawRealThumb, drawSwimming, drawFishIllustration, PLANT_ART, drawPlantClump, MOSS_LOOK, drawPlantIllustration, hardscapeShape, drawHardscapeCached, tanninLevel, WOOD_ART, drawHardscapeIllustration
  });
})(typeof window !== 'undefined' ? (window.__SJ = window.__SJ || {}) : (globalThis.__SJ = globalThis.__SJ || {}));
