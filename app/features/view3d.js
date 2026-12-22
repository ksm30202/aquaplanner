// app/features/view3d.js — 🧊 3D view (preview): the visitor's own tank in WebGL.
// Loaded only when the 3D button is pressed (Three.js, MIT, vendored in app/vendor/).
// Every piece comes from the 2D planner: the renderer reports where it drew each plant and stone
// (SJ._cap3d), the same artwork is painted onto cut-out cards, and those cards stand at a depth
// by their zone (front / middle / back). Open-water fish swim their own 3D paths (view3d-fish.js); bottom dwellers,
// snails, shrimp and turtles follow the planner's own movement, with a depth of their own.
(function (SJ) {
  'use strict';
  const { state, L } = SJ;
  let THREE = null, live = null;

  const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // paint a piece of 2D artwork into its own canvas and trim it to what was painted
  function paintCard(draw, boxL, boxT, boxW, boxH, res) {
    const W = Math.max(8, Math.ceil(boxW * res)), H = Math.max(8, Math.ceil(boxH * res));
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.setTransform(res, 0, 0, res, -boxL * res, -boxT * res);
    try { draw(g); } catch (_) { return null; }
    const d = g.getImageData(0, 0, W, H).data;
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(W - 1, x1 + 2); y1 = Math.min(H - 1, y1 + 2);
    const out = document.createElement('canvas'); out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
    out.getContext('2d').drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
    // in 2D-canvas units, relative to the draw origin
    return { canvas: out, l: boxL + x0 / res, t: boxT + y0 / res, w: out.width / res, h: out.height / res };
  }

  function texOf(canvas) {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true;
    return t;
  }

  // give a cut-out card real thickness: the further a point lies inside the painted shape, the further it
  // bulges toward the viewer (and away, on the back half), so stones and wood keep their body when turned
  function reliefGeo(canvas, wCm, hCm, depthCm, seg, lens) {
    const cw = canvas.width, ch = canvas.height;
    const nx = cw >= ch ? seg : Math.max(6, Math.round(seg * cw / ch)), ny = ch > cw ? seg : Math.max(6, Math.round(seg * ch / cw));
    const sc = document.createElement('canvas'); sc.width = nx; sc.height = ny;
    const sg = sc.getContext('2d'); sg.drawImage(canvas, 0, 0, nx, ny);
    const a = sg.getImageData(0, 0, nx, ny).data;
    const INF = 1e6, dist = new Float32Array(nx * ny);
    for (let i = 0; i < nx * ny; i++) dist[i] = a[i * 4 + 3] > 100 ? INF : 0;
    // two-pass chamfer distance to the outline
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const i = y * nx + x; if (!dist[i]) continue; let d = dist[i];
      if (x > 0) d = Math.min(d, dist[i - 1] + 1); else d = Math.min(d, 1);
      if (y > 0) d = Math.min(d, dist[i - nx] + 1); else d = Math.min(d, 1);
      if (x > 0 && y > 0) d = Math.min(d, dist[i - nx - 1] + 1.414); if (x < nx - 1 && y > 0) d = Math.min(d, dist[i - nx + 1] + 1.414);
      if (x === nx - 1 || y === ny - 1) d = Math.min(d, 1); dist[i] = d; }
    let mx = 0;
    for (let y = ny - 1; y >= 0; y--) for (let x = nx - 1; x >= 0; x--) { const i = y * nx + x; if (!dist[i]) continue; let d = dist[i];
      if (x < nx - 1) d = Math.min(d, dist[i + 1] + 1); if (y < ny - 1) d = Math.min(d, dist[i + nx] + 1);
      if (x < nx - 1 && y < ny - 1) d = Math.min(d, dist[i + nx + 1] + 1.414); if (x > 0 && y < ny - 1) d = Math.min(d, dist[i + nx - 1] + 1.414);
      dist[i] = d; if (d > mx) mx = d; }
    const front = new THREE.PlaneGeometry(wCm, hCm, nx - 1, ny - 1), pos = front.attributes.position;
    // round profile, never thicker than the piece is wide there (thin roots stay thin)
    const cell = wCm / (nx - 1);
    if (lens) {   // animals: thickest along the middle of the body, fins and tail stay thin
      for (let i = 0; i < pos.count; i++) { const q = mx > 0 ? dist[i] / mx : 0; pos.setZ(i, q <= 0 ? 0 : depthCm * Math.pow(Math.min(1, q * 1.15), 1.35)); }
    } else
    for (let i = 0; i < pos.count; i++) { const d = dist[i] * cell; pos.setZ(i, d <= 0 ? 0 : Math.min(depthCm, d * 0.9, Math.sqrt(Math.max(0, d * (2 * depthCm - d))))); }
    front.computeVertexNormals();
    const back = front.clone(), bp = back.attributes.position, bn = back.attributes.normal;
    for (let i = 0; i < bp.count; i++) { bp.setZ(i, -bp.getZ(i)); bn.setZ(i, -bn.getZ(i)); }
    const idx = back.index.array; for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; }
    return { front, back };
  }

  function capture() {
    const was = state.tankCollapsed; state.tankCollapsed = false;
    SJ._cap3d = []; SJ._cap3dTank = null;
    try { SJ.drawAquarium2DScene(); } catch (e) { console.warn(e); }
    const items = SJ._cap3d, tank = SJ._cap3dTank;
    SJ._cap3d = null; SJ._cap3dTank = null; state.tankCollapsed = was;
    return { items: items || [], tank };
  }

  // light focused by the rippling surface: the thin bright web between moving cells (distance to 2nd - 1st nearest point)
  const CAUSTIC = `
    vec2 sjHash2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
    float sjWeb(vec2 p, float t) {
      vec2 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0;
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
        vec2 g = vec2(float(x), float(y)), o = sjHash2(i + g);
        o = 0.5 + 0.42 * sin(t * 1.7 + 6.2831 * o);
        float d = length(g + o - f);
        if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
      }
      return 1.0 - smoothstep(0.0, 0.09, d2 - d1);
    }
    float sjCaustic(vec2 p, float t) {
      vec2 q = p * 0.22 + vec2(t * 0.11, t * 0.07) + vec2(sin(p.y * 0.09 + t * 0.9), cos(p.x * 0.08 - t * 0.8)) * 0.45;
      return sjWeb(q, t) * 0.7 + sjWeb(q * 1.9 + 3.1 - vec2(t * 0.09, t * 0.05), t * 1.4) * 0.3;
    }`;

  // photo-real look (the planner's developer preview, ?real=1): which pictures the 3D tank wants
  // 3D look: 'real' (default) builds the tank from the planner's photo sprites wherever one exists; 'illust' keeps the drawings
  const LOOK_KEY = 'aq_3d_look';
  const getLook = () => { try { return localStorage.getItem(LOOK_KEY) === 'illust' ? 'illust' : 'real'; } catch (_) { return 'real'; } };
  let REAL = false;   // set per build
  const hardUrl = (id) => { const r = SJ.REAL_HARD?.[id]; return r ? (typeof r === 'string' ? r : r.url) : null; };
  const realFishUrl = (sp) => { const r = REAL && SJ.REAL_SPRITES?.[sp.id]; const c = r && (r.m || r.f); return c ? (c.single ? c.url : c.thumbUrl || null) : null; };
  const realSubUrl = () => (REAL && SJ.REAL_SUB) ? (SJ.REAL_SUB[state.substrateId] || null) : null;
  // true 3D stones and wood for the photo look: scanned models (Poly Haven, CC0), slimmed down for phones.
  // One scan serves several stone kinds, recoloured (sat = how much of the scan's own colour is kept, tint = multiplied in)
  const MODELS3D = {
    st_seiryu: { m: 'img/models/ph_rock_07.glb', sat: 0.12, tint: [0.66, 0.7, 0.74] },
    st_mountain: { m: 'img/models/ph_namaqualand_boulder_05.glb', sat: 0.12, tint: [0.74, 0.74, 0.76] },
    st_river: { m: 'img/models/ph_rock_07.glb', sat: 0.3, tint: [0.86, 0.84, 0.8] },
    st_slate: { m: 'img/models/ph_rock_09.glb', sat: 0.25, tint: [0.56, 0.57, 0.6] },
    st_ohko: { m: 'img/models/ph_stone_01.glb', sat: 0.9, tint: [1.02, 0.9, 0.8] },
    st_lava: { m: 'img/models/ph_stone_01.glb', sat: 0.45, tint: [0.5, 0.33, 0.3] },
    st_white: { m: 'img/models/ph_namaqualand_boulder_05.glb', sat: 0.08, tint: [1.18, 1.18, 1.16] },
    bio_rock_pile: { m: 'img/models/ph_rock_moss_set_01.glb', sat: 0.6, tint: [0.95, 0.95, 0.95], flat: true },
    bio_cobble: { m: 'img/models/ph_rock_moss_set_01.glb', sat: 0.35, tint: [0.9, 0.88, 0.86], flat: true },
    dw_root: { m: 'img/models/ph_single_root.glb', sat: 0.85, tint: [0.78, 0.62, 0.5], wood: true },
    dw_log: { m: 'img/models/ph_dead_tree_trunk_02.glb', sat: 0.8, tint: [0.92, 0.8, 0.68], wood: true },
    dw_branch: { m: 'img/models/ph_dead_tree_trunk.glb', sat: 0.75, tint: [0.95, 0.82, 0.7], wood: true },
    bio_twigs: { m: 'img/models/ph_dry_branches_medium_01.glb', sat: 0.6, tint: [0.75, 0.62, 0.5], wood: true }
  };
  // driftwood kinds with no fitting free scan are grown here instead: tapered, wandering branches (all our own code)
  const PROC_WOOD = {
    dw_redmoor: { sat: 1, tint: [0.78, 0.46, 0.36], stems: 4, depth: 3, r0: 0.035, spread: 0.75, wig: 0.16, kids: [2, 3], up: 0.85 },
    dw_manzanita: { sat: 1, tint: [0.72, 0.42, 0.3], stems: 3, depth: 3, r0: 0.045, spread: 0.8, wig: 0.12, kids: [1, 3], up: 0.8, smooth: true },
    dw_mangrove: { sat: 1, tint: [0.6, 0.48, 0.38], mangrove: true, r0: 0.05, wig: 0.1 },
    dw_arch: { sat: 1, tint: [0.62, 0.5, 0.4], arch: true, r0: 0.075, wig: 0.08 },
    dw_bonsai: { sat: 1, tint: [0.6, 0.5, 0.42], bonsai: true, r0: 0.075, wig: 0.1 },
    dw_cholla: { sat: 1, tint: [0.92, 0.8, 0.62], cholla: true, wood: true },
    dc_moss_ball: { make: 'mossBall' }, dc_shrimp_tube: { make: 'shrimpTube' }, dc_pleco_cave: { make: 'plecoCave' }, dc_ruin_arch: { make: 'ruinArch' },
    bio_coconut: { make: 'coconut' }, bio_bamboo: { make: 'bamboo' }, bio_reed: { make: 'reed' }, bio_roots: { make: 'roots' },
    bio_gravel_pile: { make: 'gravelPile' }, bio_pebbles: { make: 'pebbles' }, bio_alder_cones: { make: 'cones' }, bio_seed_pods: { make: 'pods' },
    bio_catappa: { make: 'catappa' }, bio_leaf_litter: { make: 'litter' }, tt_hide: { make: 'hide' }
  };
  // real leaves photographed flat (three to a sheet, base left / tip right) and assembled into whole plants;
  // floating plants seen from above; moss and carpet as real surface textures
  const LF = (n) => `img/leaf/${n}.webp`;
  const ROS = (n, asp, cnt, rise, arch, stiff, rz) => ({ u: LF('leaf_' + n), form: 'rosette', asp, n: cnt, rise, arch, stiff, rz: rz || 0 });
  const STM = (n, asp, leaf, node, stem, rise) => ({ u: LF('leaf_' + n), form: 'stem', asp, leaf, node, stem, rise: rise || 0.55 });
  const WHL = (n, r, gap, stem) => ({ u: LF('whorl_' + n), form: 'whorl', r, gap, stem, rise: 0.5 });
  const LEAF3D = {
    pl_javafern: ROS('javafern', 0.205, [9, 15], [1.4, 0.8], 0.55, 0.8, 0.3), pl_javafern_narrow: ROS('javafern', 0.125, [12, 20], [1.4, 0.8], 0.6, 0.9, 0.3),
    pl_anubias: ROS('anubias', 0.337, [6, 10], [1.25, 0.5], 0.75, 0.35, 0.3), pl_anubias_barteri: ROS('anubias', 0.337, [6, 10], [1.25, 0.5], 0.75, 0.35, 0.3),
    pl_anubias_petite: ROS('anubias', 0.337, [9, 14], [1.2, 0.45], 0.7, 0.3, 0.35), pl_buce: ROS('buce', 0.314, [8, 13], [1.15, 0.4], 0.6, 0.4, 0.3),
    pl_bolbitis: ROS('bolbitis', 0.357, [7, 12], [1.35, 0.7], 0.65, 0.9, 0.3), pl_crypto: ROS('crypto', 0.245, [10, 16], [1.4, 0.55], 0.75, 0.8),
    pl_sword: ROS('sword', 0.274, [10, 16], [1.45, 0.6], 0.8, 0.8),
    pl_tiger_lotus: { u: LF('leaf_tiger_lotus'), form: 'lily', asp: 0.72, n: [6, 9], stem: 0x8a4a44, stiff: 0.8 },
    pl_hygrophila: STM('hygrophila', 0.289, 5.5, 2.6, 0x6f8f3a), pl_staurogyne: STM('hygrophila', 0.289, 2.2, 0.9, 0x6f8f3a, 0.45),
    pl_ludwigia: STM('ludwigia', 0.433, 2.8, 1.5, 0x9a5a3a), pl_rotala_rotundifolia: STM('rotala_rotundifolia', 0.33, 1.6, 0.9, 0xb0605a),
    pl_rotala: STM('rotala_rotundifolia', 0.33, 1.6, 0.9, 0xb0605a), pl_bacopa: STM('bacopa', 0.49, 2.0, 1.3, 0x6f9440, 0.4),
    pl_alternanthera: STM('alternanthera', 0.318, 4.0, 2.2, 0x8a2f3f), pl_alternanthera_mini: STM('alternanthera', 0.318, 2.4, 1.2, 0x8a2f3f, 0.45),
    pl_ludwigia_repens: STM('ludwigia', 0.433, 2.8, 1.5, 0x9a5a3a), pl_ludwigia_palustris: STM('ludwigia', 0.433, 2.4, 1.4, 0x9a5a3a),
    pl_rotala_hra: STM('rotala_rotundifolia', 0.33, 1.6, 0.9, 0xb0605a), pl_anubias_coffeefolia: ROS('anubias', 0.337, [6, 10], [1.25, 0.5], 0.75, 0.35, 0.3),
    // ribbons and grassy crowns
    pl_vallisneria: ROS('vallisneria', 0.075, [12, 18], [1.5, 1.2], 0.35, 1.5), pl_vallisneria_spiralis: ROS('vallisneria', 0.06, [12, 18], [1.52, 1.3], 0.25, 1.5),
    pl_sagittaria: ROS('sagittaria', 0.13, [10, 16], [1.45, 0.95], 0.5, 1.1), pl_dwarf_sag: ROS('sagittaria', 0.12, [10, 16], [1.4, 0.8], 0.55, 1),
    pl_crinum: ROS('crinum', 0.055, [9, 14], [1.5, 1.1], 0.5, 1.5), pl_crypto_balansae: ROS('crypto_balansae', 0.1, [9, 14], [1.5, 1.15], 0.4, 1.3),
    pl_blyxa: ROS('blyxa', 0.085, [22, 32], [1.45, 0.6], 0.45, 1), pl_eriocaulon: ROS('eriocaulon', 0.05, [34, 46], [1.45, 0.25], 0.3, 0.5),
    // broad-leaved crowns
    pl_crypto_green: ROS('crypto_green', 0.227, [10, 16], [1.4, 0.55], 0.75, 0.8), pl_crypto_parva: ROS('crypto_parva', 0.21, [9, 14], [1.35, 0.55], 0.6, 0.6),
    pl_aponogeton: ROS('aponogeton', 0.22, [9, 14], [1.45, 0.8], 0.7, 1.2), pl_echinodorus_ozelot: ROS('echinodorus_ozelot', 0.335, [9, 14], [1.4, 0.55], 0.8, 0.8),
    pl_buce_red: ROS('buce_red', 0.335, [8, 13], [1.15, 0.4], 0.6, 0.4, 0.3), pl_javafern_windelov: ROS('javafern_windelov', 0.33, [9, 15], [1.4, 0.8], 0.55, 0.8, 0.3),
    pl_javafern_trident: ROS('javafern_trident', 0.37, [10, 16], [1.4, 0.8], 0.55, 0.9, 0.3), pl_pogostemon: ROS('pogostemon', 0.24, [16, 24], [1.3, 0.3], 0.5, 0.4),
    pl_hygro_pinnatifida: ROS('hygro_pinnatifida', 0.32, [9, 14], [1.3, 0.5], 0.6, 0.6, 0.3), pl_water_sprite: ROS('water_wisteria', 0.39, [10, 15], [1.4, 0.7], 0.6, 0.9),
    // stems
    pl_water_wisteria: STM('water_wisteria', 0.39, 5.0, 2.6, 0x7a9a45), pl_rotala_macrandra: STM('rotala_macrandra', 0.4, 2.4, 1.3, 0xa03a48),
    pl_ammannia: STM('rotala_macrandra', 0.2, 3.4, 1.6, 0x9a4a30), pl_pennywort: STM('pennywort', 0.45, 3.6, 1.5, 0x8fae5a, 0.5),
    pl_heteranthera: STM('heteranthera', 0.2, 3.4, 1.2, 0x7fa045, 0.5), pl_potamogeton: STM('potamogeton', 0.196, 5.5, 2.4, 0x7a7a3a, 0.6),
    pl_proserpinaca: STM('proserpinaca', 0.306, 3.2, 1.3, 0x9a5a30), pl_pearlweed: STM('pearlweed', 0.357, 1.1, 0.7, 0x86aa48, 0.45),
    // fine-leaved stems, one whorl seen from above at every node
    pl_hornwort: WHL('hornwort', 2.6, 0.34, 0x5f7f35), pl_myriophyllum: WHL('hornwort', 2.4, 0.3, 0x6a5a35), pl_limnophila: WHL('limnophila', 3.0, 0.34, 0x6f9440),
    pl_cabomba: WHL('limnophila', 3.4, 0.38, 0x5f8a3a), pl_egeria: WHL('egeria', 1.9, 0.3, 0x4f8a35), pl_hydrilla: WHL('egeria', 1.5, 0.32, 0x3f7a30),
    pl_rotala_wallichii: WHL('rotala_wallichii', 1.7, 0.3, 0xa85060), pl_pogostemon_stellatus: WHL('rotala_wallichii', 3.2, 0.36, 0x8a6a50), pl_ludwigia_arcuata: WHL('rotala_wallichii', 2.2, 0.4, 0xa8553a),
    // grassy tufts photographed from the side
    pl_hairgrass: { u: LF('tuft_hairgrass'), form: 'tuft', stiff: 0.8 }, pl_eleocharis_vivipara: { u: LF('tuft_hairgrass'), form: 'tuft', stiff: 1.3 }, pl_flame_moss: { u: LF('tuft_flame_moss'), form: 'tuft', stiff: 0.5 }
  };
  const TOP3D = {
    pl_salvinia: { u: LF('top_salvinia'), d: 6, root: 3, rc: '#6b5a3c' }, pl_frogbit: { u: LF('top_frogbit'), d: 5.5, root: 6, rc: '#d6cfb8' },
    pl_waterlettuce: { u: LF('top_waterlettuce'), d: 7.5, root: 8, rc: '#5d4d3c' }, pl_duckweed: { u: LF('top_duckweed'), d: 7, root: 0 },
    pl_redroot: { u: LF('top_redroot'), d: 5.5, root: 5, rc: '#b0473f' }, pl_azolla: { u: LF('top_azolla'), d: 6, root: 2, rc: '#6b4a3c' }, pl_trapa: { u: LF('top_trapa'), d: 9, root: 5, rc: '#5a4a3a' },
    pl_mosaic: { u: LF('top_mosaic'), d: 9, root: 4, rc: '#8a4a3a' }, pl_water_hyacinth: { u: LF('top_water_hyacinth'), d: 11, root: 9, rc: '#3a3040' }
  };
  const MOSS3D = {
    pl_moss: { u: LF('tex_moss'), form: 'mound', tint: 1 }, pl_christmas_moss: { u: LF('tex_moss'), form: 'mound', tint: 0.92 },
    pl_weeping_moss: { u: LF('tex_moss'), form: 'mound', tint: 1.06 }, pl_monte: { u: LF('tex_montecarlo'), form: 'carpet', tint: 1 }, pl_cuba: { u: LF('tex_montecarlo'), form: 'carpet', tint: 1.05 },
    pl_glosso: { u: LF('tex_montecarlo'), form: 'carpet', tint: 0.95 },
    pl_fissidens: { u: LF('tex_fissidens'), form: 'mound', tint: 1.05 }, pl_riccia: { u: LF('tex_riccia'), form: 'mound', tint: 1.1 }, pl_pellia: { u: LF('tex_pellia'), form: 'mound', tint: 1.05 },
    pl_subwassertang: { u: LF('tex_pellia'), form: 'mound', tint: 1.15 }, pl_marsilea: { u: LF('tex_marsilea'), form: 'carpet', tint: 1 }, pl_hydrocotyle_trip: { u: LF('tex_hydrocotyle'), form: 'carpet', tint: 1 }
  };
  // a drawn texture stands in until the real one has loaded
  const swapIn = (t, name) => { if (typeof Image === 'undefined') return; const im = new Image(); im.onload = () => { t.source = new THREE.Source(im); t.needsUpdate = true; }; im.src = new URL(LF(name), document.baseURI).href; };
  let barkTex = null, barkSmooth = null;
  const barkOf = (smooth) => {
    if (smooth ? barkSmooth : barkTex) return smooth ? barkSmooth : barkTex;
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'), rnd = SJ.seededRandom ? SJ.seededRandom(smooth ? 7 : 3) : Math.random;
    g.fillStyle = '#b8b0a6'; g.fillRect(0, 0, 64, 256);
    for (let i = 0; i < (smooth ? 40 : 160); i++) {   // long fibres and cracks running along the wood
      const x = rnd() * 64, w = 0.6 + rnd() * (smooth ? 1.5 : 2.6), v = smooth ? 150 + rnd() * 70 : 70 + rnd() * 120;
      g.strokeStyle = `rgba(${v},${v * 0.95},${v * 0.9},${smooth ? 0.35 : 0.7})`; g.lineWidth = w; g.beginPath(); g.moveTo(x, 0);
      for (let y = 0; y <= 256; y += 16) g.lineTo(x + Math.sin(y * 0.05 + i) * 2.5, y); g.stroke();
    }
    for (let i = 0; i < (smooth ? 6 : 18); i++) { g.fillStyle = 'rgba(60,45,35,0.45)'; g.beginPath(); g.ellipse(rnd() * 64, rnd() * 256, 2 + rnd() * 3, 3 + rnd() * 6, 0, 0, 6.3); g.fill(); }   // knots
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace;
    swapIn(t, smooth ? 'tex_bark_smooth' : 'tex_bark');
    if (smooth) barkSmooth = t; else barkTex = t; return t;
  };
  // moss for the bonsai's pads: fine speckle of greens
  let mossTex = null;
  const mossOf = () => {
    if (mossTex) return mossTex;
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), rnd = SJ.seededRandom ? SJ.seededRandom(41) : Math.random;
    g.fillStyle = '#3f6b2c'; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 1400; i++) { const v = rnd(); g.fillStyle = v < 0.4 ? '#2c5222' : v < 0.75 ? '#5b8a37' : v < 0.93 ? '#7aa847' : '#9cc45e'; g.fillRect(rnd() * 128, rnd() * 128, 1 + rnd() * 2.5, 1 + rnd() * 2.5); }
    mossTex = new THREE.CanvasTexture(c); mossTex.wrapS = mossTex.wrapT = THREE.RepeatWrapping; mossTex.colorSpace = THREE.SRGBColorSpace; swapIn(mossTex, 'tex_moss'); return mossTex;
  };
  // cholla skeleton: pale woody mesh with rows of diamond holes (transparent)
  let chollaTex = null;
  const chollaOf = () => {
    if (chollaTex) return chollaTex;
    const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'), rnd = SJ.seededRandom ? SJ.seededRandom(53) : Math.random;
    g.fillStyle = '#c9b89c'; g.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 90; i++) { const v = 120 + rnd() * 90; g.strokeStyle = `rgba(${v},${v * 0.9},${v * 0.75},0.6)`; g.lineWidth = 0.8 + rnd() * 1.6; g.beginPath(); const x = rnd() * 128; g.moveTo(x, 0); g.bezierCurveTo(x + 10, 80, x - 10, 170, x + (rnd() - 0.5) * 20, 256); g.stroke(); }
    g.globalCompositeOperation = 'destination-out';
    const cols = 4, rows = 6;
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const x = (k + (r % 2 ? 0.5 : 0)) * 128 / cols + (rnd() - 0.5) * 6, y = (r + 0.5) * 256 / rows + (rnd() - 0.5) * 8, w = 9 + rnd() * 6, h = 15 + rnd() * 8;
      g.beginPath(); g.moveTo(x, y - h); g.quadraticCurveTo(x + w * 0.9, y - h * 0.2, x, y + h); g.quadraticCurveTo(x - w * 0.9, y - h * 0.2, x, y - h); g.fill();
      if (x < 14) { g.save(); g.translate(128, 0); g.beginPath(); g.moveTo(x, y - h); g.quadraticCurveTo(x + w * 0.9, y - h * 0.2, x, y + h); g.quadraticCurveTo(x - w * 0.9, y - h * 0.2, x, y - h); g.fill(); g.restore(); }
    }
    chollaTex = new THREE.CanvasTexture(c); chollaTex.wrapS = chollaTex.wrapT = THREE.RepeatWrapping; chollaTex.colorSpace = THREE.SRGBColorSpace; return chollaTex;
  };
  // one tapered tube along a wandering curve
  function taperTube(pts, r0, r1, radial, mat) {
    const curve = new THREE.CatmullRomCurve3(pts), n = Math.max(6, pts.length * 3), pos = [], nor = [], uv = [], idx = [];
    const frames = curve.computeFrenetFrames(n, false), len = curve.getLength();
    for (let i = 0; i <= n; i++) {
      const t = i / n, P = curve.getPointAt(t), N = frames.normals[i], B = frames.binormals[i], r = r0 + (r1 - r0) * Math.pow(t, 0.8);
      for (let j = 0; j <= radial; j++) {
        const a = j / radial * Math.PI * 2, cx = Math.cos(a), sx = Math.sin(a);
        const nx = cx * N.x + sx * B.x, ny = cx * N.y + sx * B.y, nz = cx * N.z + sx * B.z;
        pos.push(P.x + r * nx, P.y + r * ny, P.z + r * nz); nor.push(nx, ny, nz); uv.push(j / radial, t * len * 2.2);
      }
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    // cap the thick end so a cut end does not show the hollow inside
    return new THREE.Mesh(g, mat);
  }
  // small procedural textures shared by the built pieces
  const procTex = {};
  const speckTex = (key, base, dots, n) => {
    if (procTex[key]) return procTex[key];
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), rnd = SJ.seededRandom ? SJ.seededRandom(key) : Math.random;
    g.fillStyle = base; g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < n; i++) { g.fillStyle = dots[Math.floor(rnd() * dots.length)]; const r = 0.6 + rnd() * 2.4; g.beginPath(); g.ellipse(rnd() * 128, rnd() * 128, r, r * (0.6 + rnd() * 0.8), rnd() * 3, 0, 6.3); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return (procTex[key] = t);
  };
  const leafTex = (key, cols) => {   // one dried leaf with a midrib and veins, transparent around it
    if (procTex[key]) return procTex[key];
    const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d');
    const gr = g.createLinearGradient(0, 0, 128, 64); gr.addColorStop(0, cols[0]); gr.addColorStop(0.6, cols[1]); gr.addColorStop(1, cols[2]);
    g.fillStyle = gr; g.beginPath(); g.moveTo(4, 32); g.bezierCurveTo(30, -4, 96, 0, 124, 32); g.bezierCurveTo(96, 64, 30, 68, 4, 32); g.fill();
    g.strokeStyle = 'rgba(40,22,10,0.55)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(2, 32); g.lineTo(124, 32); g.stroke(); g.lineWidth = 0.7;
    for (let i = 1; i < 9; i++) { const x = 10 + i * 12; g.beginPath(); g.moveTo(x, 32); g.lineTo(x + 12, 32 - 20); g.moveTo(x, 32); g.lineTo(x + 12, 32 + 20); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return (procTex[key] = t);
  };
  const MAKERS = {
    _mat(tex, color, extra) { const m = new THREE.MeshLambertMaterial(Object.assign({ map: tex, color }, extra || {})); m.userData.own = true; if (extra && (extra.alphaTest || extra.side)) m.userData.proc = true; return m; },
    _lump(detail, amp, f) { const g = new THREE.IcosahedronGeometry(1, detail), pa = g.attributes.position, q = new THREE.Vector3();
      for (let i = 0; i < pa.count; i++) { q.fromBufferAttribute(pa, i); const n = 1 + amp * Math.sin(q.x * f + q.z * f * 0.7) * Math.cos(q.y * f * 0.9) + amp * 0.5 * Math.sin(q.x * f * 2.3 - q.y * f * 1.7 + q.z * f * 2.9); pa.setXYZ(i, q.x * n, q.y * n, q.z * n); }
      g.computeVertexNormals(); return g; },
    _scatter(grp, rnd, n, geo, mats, size, flat) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, mats[Math.floor(rnd() * mats.length)]), r = size * (0.6 + rnd() * 0.8), a = rnd() * 6.3, d = Math.sqrt(rnd()) * 0.46;
      m.scale.set(r * (0.8 + rnd() * 0.5), r * flat * (0.7 + rnd() * 0.5), r * (0.8 + rnd() * 0.5)); m.position.set(Math.cos(a) * d, r * flat * 0.6, Math.sin(a) * d * 0.6); m.rotation.y = rnd() * 6.3; grp.add(m); } },
    mossBall(grp, rnd, low) { const m = new THREE.Mesh(MAKERS._lump(low ? 2 : 3, 0.05, 9), MAKERS._mat(mossOf(), 0xffffff)); m.scale.set(0.5, 0.47, 0.5); m.position.y = 0.45; grp.add(m); },
    shrimpTube(grp, rnd, low) { const mat = MAKERS._mat(speckTex('clay', '#b0603f', ['#9a4f33', '#c47a55', '#8a452c'], 500), 0xffffff, { side: THREE.DoubleSide }), geo = new THREE.CylinderGeometry(0.16, 0.16, 0.55, low ? 10 : 16, 1, true); geo.rotateX(Math.PI / 2);
      [[-0.17, 0.16], [0.17, 0.16], [0, 0.44]].forEach(([x, y]) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, 0); grp.add(m); const inner = new THREE.Mesh(geo, mat); inner.scale.set(0.82, 0.82, 1); inner.position.set(x, y, 0); grp.add(inner); }); },
    plecoCave(grp, rnd, low) { const mat = MAKERS._mat(speckTex('slate', '#4a4744', ['#3a3836', '#5c5955', '#2e2c2b'], 600), 0xffffff, { side: THREE.DoubleSide }), geo = new THREE.CylinderGeometry(0.2, 0.17, 0.9, low ? 10 : 16, 1, true); geo.rotateZ(Math.PI / 2);
      const m = new THREE.Mesh(geo, mat); m.scale.set(1, 0.8, 1.1); m.position.y = 0.16; grp.add(m);
      const cap = new THREE.Mesh(new THREE.CircleGeometry(0.17, low ? 10 : 16), mat); cap.rotation.y = Math.PI / 2; cap.scale.set(1.1, 0.8, 1); cap.position.set(0.45, 0.16, 0); grp.add(cap); },
    hide(grp, rnd, low) { const mat = MAKERS._mat(barkOf(false), 0x8a6a4c, { side: THREE.DoubleSide }), geo = new THREE.CylinderGeometry(0.34, 0.34, 0.95, low ? 10 : 16, 1, true, 0, Math.PI); geo.rotateZ(Math.PI / 2); geo.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(geo, mat); grp.add(m); },
    coconut(grp, rnd, low) { const mat = MAKERS._mat(barkOf(false), 0x6b4a32, { side: THREE.DoubleSide }), geo = new THREE.SphereGeometry(0.5, low ? 12 : 18, low ? 6 : 9, 0, Math.PI * 2, 0, Math.PI * 0.5);
      const m = new THREE.Mesh(geo, mat); m.scale.set(1, 0.85, 0.9); m.rotation.x = -0.28; m.position.y = 0.04; grp.add(m); },
    ruinArch(grp, rnd, low) { const mat = MAKERS._mat(speckTex('sand', '#b9a988', ['#a39374', '#cdbf9f', '#8d7f63', '#7d8a5a'], 700), 0xffffff);
      [-0.36, 0.36].forEach(x => { for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.2 - k * 0.008, 0.2, 0.2), mat); b.position.set(x + (rnd() - 0.5) * 0.02, 0.1 + k * 0.2, (rnd() - 0.5) * 0.02); b.rotation.y = (rnd() - 0.5) * 0.15; grp.add(b); } });
      for (let k = 0; k < 7; k++) { const a = Math.PI * (k + 0.5) / 7, b = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.16, 0.2), mat); b.position.set(-Math.cos(a) * 0.36, 0.8 + Math.sin(a) * 0.26, 0); b.rotation.z = a - Math.PI / 2; grp.add(b); } },
    bamboo(grp, rnd, low) { const mat = MAKERS._mat(speckTex('bamboo', '#b9a35e', ['#a8924f', '#c9b673', '#93803f'], 250), 0xffffff), n = 4 + Math.floor(rnd() * 2);
      for (let i = 0; i < n; i++) { const h = 0.7 + rnd() * 0.5, r = 0.035 + rnd() * 0.015, x = (i - (n - 1) / 2) * 0.11 + (rnd() - 0.5) * 0.03, z = (rnd() - 0.5) * 0.12, lean = (rnd() - 0.5) * 0.12;
        const st = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r, h, low ? 6 : 9), mat); st.position.set(x + lean * h / 2, h / 2, z); st.rotation.z = -lean; grp.add(st);
        for (let k = 1; k < 5; k++) { const y = h * k / 5; const ring = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.16, r * 1.16, 0.012, low ? 6 : 9), mat); ring.position.set(x + lean * y, y, z); ring.rotation.z = -lean; grp.add(ring); } } },
    reed(grp, rnd, low) { const mat = MAKERS._mat(speckTex('reed', '#b5a070', ['#9c8a5c', '#c8b584'], 200), 0xffffff), V = (x, y, z) => new THREE.Vector3(x, y, z);
      for (let i = 0; i < 11; i++) { const x = (rnd() - 0.5) * 0.5, z = (rnd() - 0.5) * 0.2, h = 0.7 + rnd() * 0.5, lx = (rnd() - 0.5) * 0.3; grp.add(taperTube([V(x, 0, z), V(x + lx * 0.3, h * 0.4, z), V(x + lx * 0.7, h * 0.75, z + (rnd() - 0.5) * 0.05), V(x + lx, h, z)], 0.014, 0.006, low ? 4 : 5, mat)); } },
    roots(grp, rnd, low) { const mat = MAKERS._mat(barkOf(false), 0x7a5a42), V = (x, y, z) => new THREE.Vector3(x, y, z);
      for (let i = 0; i < 8; i++) { const a = rnd() * 6.3, reach = 0.2 + rnd() * 0.3, top = 0.75 + rnd() * 0.3, pts = [];
        for (let j = 0; j <= 5; j++) { const t = j / 5; pts.push(V(Math.cos(a) * reach * t + (rnd() - 0.5) * 0.05, top * (1 - t) + Math.sin(t * 3.1) * 0.05, Math.sin(a) * reach * t * 0.6 + (rnd() - 0.5) * 0.05)); }
        grp.add(taperTube(pts, 0.03 + rnd() * 0.02, 0.008, low ? 4 : 6, mat)); } },
    gravelPile(grp, rnd, low) { const g = MAKERS._lump(1, 0.12, 3), t = speckTex('grav', '#8f8a82', ['#6f6a63', '#a9a49b', '#5a554f'], 400); MAKERS._scatter(grp, rnd, low ? 24 : 46, g, [MAKERS._mat(t, 0xc9c2b8), MAKERS._mat(t, 0x9d968c), MAKERS._mat(t, 0xb39b80)], 0.07, 0.75);
      grp.children.forEach(m => { const d = Math.hypot(m.position.x, m.position.z * 1.6); m.position.y += Math.max(0, 0.22 * (1 - d / 0.46)); }); },
    pebbles(grp, rnd, low) { const g = MAKERS._lump(1, 0.08, 2.5), t = speckTex('peb', '#8d8880', ['#77726b', '#a39e96'], 300); MAKERS._scatter(grp, rnd, low ? 9 : 14, g, [MAKERS._mat(t, 0xd2ccc2), MAKERS._mat(t, 0x8f8b86), MAKERS._mat(t, 0xb59f88)], 0.11, 0.55); },
    cones(grp, rnd, low) { const g = MAKERS._lump(1, 0.22, 7), t = speckTex('cone', '#3d2a1e', ['#2a1c13', '#5a4030'], 400); MAKERS._scatter(grp, rnd, 6, g, [MAKERS._mat(t, 0xffffff)], 0.1, 1.25); },
    pods(grp, rnd, low) { const g = MAKERS._lump(1, 0.1, 4), t = speckTex('pod', '#6a4a30', ['#523623', '#86603f'], 300); MAKERS._scatter(grp, rnd, 4, g, [MAKERS._mat(t, 0xffffff)], 0.16, 0.6); grp.children.forEach(m => { m.scale.x *= 1.9; }); },
    _leaves(grp, rnd, n, tex, size) { const geo = new THREE.PlaneGeometry(1, 0.5, 4, 2); { const pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i); pa.setZ(i, 0.06 * Math.sin(x * 3.1) + 0.1 * (y * y * 4)); } geo.computeVertexNormals(); } geo.rotateX(-Math.PI / 2);
      const mat = MAKERS._mat(tex, 0xffffff, { alphaTest: 0.5, side: THREE.DoubleSide });
      for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, mat), a = rnd() * 6.3, d = Math.sqrt(rnd()) * 0.42, r = size * (0.7 + rnd() * 0.6); m.scale.set(r, r, r); m.position.set(Math.cos(a) * d, 0.012 + i * 0.006, Math.sin(a) * d * 0.6); m.rotation.set((rnd() - 0.5) * 0.3, rnd() * 6.3, (rnd() - 0.5) * 0.3); grp.add(m); } },
    catappa(grp, rnd) { MAKERS._leaves(grp, rnd, 4, leafTex('catappa', ['#8a4a22', '#a8632c', '#6e3a1c']), 0.5); },
    litter(grp, rnd) { MAKERS._leaves(grp, rnd, 7, leafTex('litterA', ['#7a5a2a', '#96743a', '#5c4320']), 0.3); MAKERS._leaves(grp, rnd, 5, leafTex('litterB', ['#6a3a22', '#844a2a', '#4e2a18']), 0.26); }
  };
  function makeWood(id, seed, lowEnd) {
    const P = PROC_WOOD[id], rnd = SJ.seededRandom ? SJ.seededRandom(seed) : Math.random, grp = new THREE.Group();
    if (P.make) { MAKERS[P.make](grp, rnd, lowEnd); return grp; }
    const mat = new THREE.MeshLambertMaterial({ map: barkOf(!!P.smooth) }), radial = lowEnd ? 5 : 7;
    const V = (x, y, z) => new THREE.Vector3(x, y, z);
    const wander = (from, dir, len, segs, wig) => {
      const pts = [from.clone()], d = dir.clone().normalize(); let p = from.clone();
      for (let i = 1; i <= segs; i++) { d.add(V((rnd() - 0.5) * wig * 2, (rnd() - 0.5) * wig, (rnd() - 0.5) * wig * 2)).normalize(); p = p.clone().addScaledVector(d, len / segs); pts.push(p); }
      return pts;
    };
    const grow = (from, dir, len, r, depth) => {
      const pts = wander(from, dir, len, 4, P.wig);
      grp.add(taperTube(pts, r, Math.max(0.004, r * 0.35), radial, mat));
      if (depth <= 0) return;
      const curve = new THREE.CatmullRomCurve3(pts), kd = P.kids || [1, 2], k = kd[0] + Math.floor(rnd() * (kd[1] - kd[0] + 1));
      for (let i = 0; i < k; i++) {
        const t = 0.35 + rnd() * 0.5, at = curve.getPointAt(t), tan = curve.getTangentAt(t);
        const side = V(rnd() - 0.5, (rnd() - 0.2) * 0.6, rnd() - 0.5).normalize(), nd = tan.clone().multiplyScalar(0.6).add(side.multiplyScalar(0.8)).normalize();
        if (nd.y < -0.1) nd.y = 0.1 + rnd() * 0.3;
        grow(at, nd, len * (0.5 + rnd() * 0.25), r * (0.55 + 0.2 * (1 - t)), depth - 1);
      }
    };
    if (P.bonsai) {
      // a twisting trunk with a flared base, limbs reaching out, each ending in a cushion of moss
      const top = wander(V(0, 0, 0), V(0.35 * (rnd() < 0.5 ? 1 : -1), 1, 0.1), 0.92, 7, P.wig * 1.6);
      grp.add(taperTube(top, P.r0, P.r0 * 0.4, radial, mat));
      for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + rnd(); grp.add(taperTube(wander(V(0, 0.06, 0), V(Math.cos(a), -0.25, Math.sin(a) * 0.7), 0.16 + rnd() * 0.08, 3, 0.1), P.r0 * 0.7, P.r0 * 0.2, radial, mat)); }
      const mossMat = new THREE.MeshLambertMaterial({ map: mossOf(), color: 0xffffff }); mossMat.userData.own = true;
      const blobGeo = new THREE.IcosahedronGeometry(1, lowEnd ? 1 : 2);
      { const pa = blobGeo.attributes.position, q = new THREE.Vector3(); for (let i = 0; i < pa.count; i++) { q.fromBufferAttribute(pa, i); const n = 1 + 0.16 * Math.sin(q.x * 9 + q.z * 7) * Math.cos(q.y * 8) + 0.08 * Math.sin(q.x * 23 - q.z * 19 + q.y * 17); pa.setXYZ(i, q.x * n, q.y * n * (q.y < 0 ? 0.55 : 1), q.z * n); } blobGeo.computeVertexNormals(); }
      const pad = (at, size) => {
        // a domed cushion: a few bigger lumps underneath, smaller ones piled on top
        const n = 6 + Math.floor(rnd() * 3);
        for (let k = 0; k < n; k++) { const up = k / n, m = new THREE.Mesh(blobGeo, mossMat), sp = size * (1 - up * 0.6);
          m.position.set(at.x + (rnd() - 0.5) * sp, at.y + up * size * 0.32 + rnd() * size * 0.05, at.z + (rnd() - 0.5) * sp * 0.75);
          const r = size * (0.32 - up * 0.12) * (0.8 + rnd() * 0.4); m.scale.set(r, r * (0.55 + rnd() * 0.2), r * (0.8 + rnd() * 0.3)); m.rotation.y = rnd() * 3; m.castShadow = true; grp.add(m); }
      };
      const curve = new THREE.CatmullRomCurve3(top), limbs = 3 + Math.floor(rnd() * 2);
      for (let i = 0; i < limbs; i++) {
        // tiers: low limbs reach far, high ones stay short, sides alternate
        const t = 0.4 + i / limbs * 0.42, at = curve.getPointAt(t), side = (i % 2 ? 1 : -1);
        const pts = wander(at, V(side * (0.9 + rnd() * 0.3), 0.18 + rnd() * 0.2, (rnd() - 0.5) * 0.9), 0.42 - t * 0.25 + rnd() * 0.08, 3, 0.14);
        grp.add(taperTube(pts, P.r0 * (0.6 - t * 0.25), P.r0 * 0.15, radial, mat));
        pad(pts[pts.length - 1].clone().add(V(0, 0.02, 0)), 0.3 - t * 0.14);
      }
      pad(top[top.length - 1].clone().add(V(0, 0.02, 0)), 0.2);
    } else if (P.cholla) {
      // a hollow, holed cactus skeleton: an open tube, slightly bent, seen through its holes
      const len = 1, pts = []; const bend = (rnd() - 0.5) * 0.14;
      for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push(V(-len / 2 + t * len, 0.13 + Math.sin(t * Math.PI) * bend, Math.sin(t * Math.PI) * bend * 0.6)); }
      const cm = new THREE.MeshLambertMaterial({ map: chollaOf(), alphaTest: 0.5, side: THREE.DoubleSide }); cm.userData.proc = true;
      grp.add(taperTube(pts, 0.12, 0.105, lowEnd ? 10 : 14, cm));
    } else if (P.arch) {
      // one bowed limb from floor to floor, a little twisted, with a few short side shoots
      const pts = []; const tw = (rnd() - 0.5) * 0.3;
      for (let i = 0; i <= 8; i++) { const t = i / 8, a = Math.PI * t; pts.push(V(-Math.cos(a) * 0.55 + (rnd() - 0.5) * 0.04, Math.sin(a) * 0.62 * (0.9 + rnd() * 0.15), Math.sin(a * 2) * tw)); }
      grp.add(taperTube(pts, P.r0, P.r0 * 0.6, radial, mat));
      // a thinner second limb wound loosely along it, as arch wood usually is
      const pts2 = pts.map((q, i) => V(q.x * 0.92, q.y * 0.86 + 0.02, q.z + Math.sin(i * 1.3) * 0.06));
      grp.add(taperTube(pts2, P.r0 * 0.55, P.r0 * 0.35, radial, mat));
      const c = new THREE.CatmullRomCurve3(pts);
      for (let i = 0; i < 3; i++) { const t = 0.25 + rnd() * 0.5; grow(c.getPointAt(t), V(rnd() - 0.5, 0.8, rnd() - 0.5), 0.25 + rnd() * 0.15, P.r0 * 0.4, 0); }
    } else if (P.mangrove) {
      // a short trunk on a ring of arching stilt roots
      const hub = V(0, 0.55, 0);
      grp.add(taperTube(wander(hub, V(0.15, 1, 0), 0.4, 4, P.wig), P.r0 * 1.3, P.r0 * 0.5, radial, mat));
      const n = 5 + Math.floor(rnd() * 3);
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2 + rnd() * 0.5, reach = 0.35 + rnd() * 0.25, pts = [];
        for (let j = 0; j <= 6; j++) { const t = j / 6; pts.push(V(Math.cos(a) * reach * t * 1.3, hub.y * (1 - t * t) + Math.sin(t * Math.PI) * 0.12, Math.sin(a) * reach * t * 0.7)); }
        grp.add(taperTube(pts, P.r0 * 0.75, P.r0 * 0.4, radial, mat));
      }
      for (let i = 0; i < 3; i++) grow(V(0, 0.75 + rnd() * 0.15, 0), V(rnd() - 0.5, 0.7, rnd() - 0.5), 0.3, P.r0 * 0.45, 1);
    } else {
      // a bundle of limbs rising from one base, branching as they go
      for (let i = 0; i < P.stems; i++) {
        const a = rnd() * Math.PI * 2, tilt = P.spread * (0.4 + rnd() * 0.6);
        grow(V((rnd() - 0.5) * 0.08, 0, (rnd() - 0.5) * 0.06), V(Math.cos(a) * tilt, P.up, Math.sin(a) * tilt * 0.6), 0.55 + rnd() * 0.3, P.r0 * (0.8 + rnd() * 0.4), P.depth);
      }
    }
    return grp;
  }
  let gltfLoader = null;
  async function preloadModels(cap) {
    const out = new Map();
    if (!REAL) return out;
    const want = new Set(cap.items.filter(it => it.kind !== 'plant' && !it.top && MODELS3D[it.id]).map(it => MODELS3D[it.id].m));
    if (!want.size) return out;
    try {
      if (!gltfLoader) { const mod = await import(new URL('app/vendor/GLTFLoader.min.js', document.baseURI).href); gltfLoader = new mod.GLTFLoader(); }
      await Promise.all([...want].map(u => Promise.race([
        gltfLoader.loadAsync(new URL(u, document.baseURI).href).then(g => out.set(u, g.scene)).catch(() => {}),
        new Promise(r => setTimeout(r, 9000))])));
    } catch (_) {}
    return out;
  }

  function preloadReal(cap) {
    if (!REAL) return Promise.resolve(new Map());
    const urls = new Set([realSubUrl(), SJ.REAL_BG]);
    for (const it of cap.items) {
      if (it.kind === 'plant') { (SJ.REAL_PLANTS?.[it.id]?.urls || []).forEach(u => urls.add(u)); const l3 = it.zone === 'fl' ? TOP3D[it.id] : (LEAF3D[it.id] || MOSS3D[it.id]); if (l3) urls.add(l3.u); }
      else urls.add(hardUrl(it.id));
    }
    for (const e of state.entities || []) if (e.sp) urls.add(realFishUrl(e.sp));
    const out = new Map();
    return Promise.all([...urls].filter(Boolean).map(u => new Promise(res => {
      const im = new Image(); im.onload = () => { out.set(u, im); res(); }; im.onerror = () => res(); im.src = new URL(u, document.baseURI).href;
      setTimeout(res, 6000);
    }))).then(() => out);
  }

  function build(host, pics, cap, models) {
    pics = pics || new Map(); models = models || new Map();
    const dims = SJ.getTankDims(), W = dims.w, D = dims.d, H = dims.h;
    cap = cap || capture(); const T = cap.tank || { x: 0, y: 0, w: 1, h: 1 };
    const cmPerPx = W / T.w, cmPerPxY = H / T.h;
    const X = (px) => ((px - T.x) / T.w - 0.5) * W, Y = (py) => (T.y + T.h - py) * cmPerPxY;
    const lit = !!state.computed?.isLightActuallyOn;
    const bright = lit ? 0.45 + (state.lightBrightness || 70) / 100 * 0.55 : 0.28;

    const lowEnd = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3;
    const renderer = new THREE.WebGLRenderer({ antialias: !lowEnd, alpha: false, powerPreference: 'high-performance' });
    let pixRatio = lowEnd ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(pixRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const roomCol = new THREE.Color(0x0a141d);
    scene.background = roomCol;
    const waterCol = new THREE.Color().setRGB(0.05 * bright, 0.36 * bright, 0.5 * bright);
    const camera = new THREE.PerspectiveCamera(38, 1, 1, 5000);
    const disposables = [];
    const keep = (o) => { disposables.push(o); return o; };
    const uTime = { value: 0 };
    // light for the pieces with a body: mostly from the lamp above, a little from the room in front
    const shade = 0.55 + bright * 0.45;
    const AMB = 0.62, SUN = lit ? 0.5 : 0.2;   // underwater light is soft: shadows stay gentle
    scene.add(new THREE.AmbientLight(0xffffff, Math.PI * AMB * shade));
    const sun = new THREE.DirectionalLight(0xfff6e8, Math.PI * SUN * shade); sun.position.set(W * 0.25, H * 3, -D * 0.45); scene.add(sun);   // the lamp sits above, a little behind the front glass: shadows fall toward the viewer
    const sunUp = sun.position.clone().normalize().y;
    // shadows: plants, stones and wood darken the floor under the lamp (lighter phones: drawn once, still)
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
    sun.castShadow = true; sun.shadow.mapSize.set(lowEnd ? 1024 : 2048, lowEnd ? 1024 : 2048);
    { const c = sun.shadow.camera, r = Math.max(W, D) * 0.75; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.near = 1; c.far = H * 8; }
    sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.04; sun.shadow.radius = 4;
    // everything in the tank hangs on one root, so it can be mirrored in the water surface
    const root = new THREE.Group(); scene.add(root);
    const out = (o) => { o.userData.out = 1; return o; };   // not seen in the mirror (glass, stand, lamp, the surface itself)

    // water: a glowing back wall with depth, a gradient, and fog toward the back
    {
      const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, `rgb(${Math.round(70 * bright)},${Math.round(190 * bright)},${Math.round(225 * bright)})`);
      gr.addColorStop(0.5, `rgb(${Math.round(16 * bright)},${Math.round(110 * bright)},${Math.round(160 * bright)})`);
      gr.addColorStop(1, `rgb(${Math.round(6 * bright)},${Math.round(48 * bright)},${Math.round(82 * bright)})`);
      g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
      const bgIm = pics.get(SJ.REAL_BG);
      const back = new THREE.Mesh(keep(new THREE.PlaneGeometry(W, H)), keep(new THREE.MeshBasicMaterial(bgIm
        ? { map: keep(texOf(bgIm)), color: new THREE.Color().setScalar(0.5 + bright * 0.5) }
        : { map: keep(texOf(c)) })));
      back.position.set(0, H / 2, -D / 2 + 0.05); root.add(back);
    }
    // the floor: substrate colour with grain, a front-to-back rise, and dancing light
    const floorNy = state._floorNy ?? 0.9;
    const floorAt = (x, z) => {
      const nx = clamp(x / W + 0.5, 0, 1);
      const t = SJ.terrainNy ? SJ.terrainNy(nx) : 0;
      const rise = Math.min(5, H * 0.09) * clamp((-z / (D / 2) + 1) / 2, 0, 1);
      return Math.max(0.3, (1 - floorNy + t) * H) + rise;
    };
    {
      // the substrate: one seamless 8 cm tile of grains at their real size (sand ≈ 1 mm, soil balls ≈ 3 mm, gravel ≈ 5 mm),
      // each grain shaded round with a lit top and a dark underside, repeated over the floor
      const sub = SJ.getSubstrate(), sid = sub.id || '';
      const TILE = 8, PX = 512, pxCm = PX / TILE;
      const kind = /gravel/.test(sid) ? [0.32, 0.62, 520, 0.9] : /soil|akadama/.test(sid) ? [0.16, 0.26, 2600, 1] : /coral/.test(sid) ? [0.08, 0.3, 3800, 0.75] : sid === 'bare' ? [0, 0, 0, 0] : [0.05, 0.12, 9000, 0.85];
      const c = document.createElement('canvas'); c.width = c.height = PX; const g = c.getContext('2d');
      const base = new THREE.Color(sub.color || '#7a6a55'), hi = new THREE.Color(sub.grain || '#9a8a75');
      g.fillStyle = '#' + base.clone().multiplyScalar(0.72).getHexString(); g.fillRect(0, 0, PX, PX);
      const rnd = SJ.seededRandom ? SJ.seededRandom(7) : Math.random;
      const gravelHues = ['#8d7b68', '#b9a58c', '#6e6a66', '#a38f7a', '#d3c4ad', '#5f5248'];
      for (let n = 0; n < kind[2]; n++) {
        const r = (kind[0] + rnd() * (kind[1] - kind[0])) * pxCm, x = rnd() * PX, y = rnd() * PX, a = rnd() * Math.PI;
        const col = /gravel/.test(sid) ? new THREE.Color(gravelHues[(rnd() * gravelHues.length) | 0]) : base.clone().lerp(hi, rnd() * kind[3]);
        const lit = '#' + col.clone().lerp(new THREE.Color(1, 1, 1), 0.25).getHexString(), mid = '#' + col.getHexString(), dark = '#' + col.clone().multiplyScalar(0.45).getHexString();
        for (const ox of [-PX, 0, PX]) for (const oy of [-PX, 0, PX]) {   // wrap so the tile has no seam
          const X0 = x + ox, Y0 = y + oy; if (X0 < -r * 2 || X0 > PX + r * 2 || Y0 < -r * 2 || Y0 > PX + r * 2) continue;
          const gr = g.createRadialGradient(X0 - r * 0.35, Y0 - r * 0.35, r * 0.1, X0, Y0, r * 1.05);
          gr.addColorStop(0, lit); gr.addColorStop(0.55, mid); gr.addColorStop(1, dark);
          g.fillStyle = gr; g.beginPath(); g.ellipse(X0, Y0, r, r * (0.7 + 0.3 * rnd()), a, 0, Math.PI * 2); g.fill();
        }
      }
      const subIm = pics.get(realSubUrl());
      let floorTex = null;
      let frontTex = null;
      if (subIm) {
        // the planner's substrate photo is a side-on strip with a soft top edge: use its solid lower part,
        // tiled at its true grain size and mirrored so no seam shows
        const iw = subIm.naturalWidth, ih = subIm.naturalHeight, y0 = ih * 0.38, y1 = ih * 0.96, tc = document.createElement('canvas');
        tc.width = Math.min(1024, iw); tc.height = Math.max(8, Math.round(tc.width * (y1 - y0) / iw));
        tc.getContext('2d').drawImage(subIm, 0, y0, iw, y1 - y0, 0, 0, tc.width, tc.height);
        const tw = 24, th = tw * tc.height / tc.width;
        floorTex = keep(texOf(tc)); floorTex.wrapS = floorTex.wrapT = THREE.MirroredRepeatWrapping; floorTex.repeat.set(W / tw, D / th);
        let fh = 0; for (let k = 0; k <= 8; k++) fh += floorAt((k / 8 - 0.5) * W, D / 2) / 9;
        frontTex = keep(floorTex.clone()); frontTex.repeat.set(W / tw, Math.max(1, fh / th)); frontTex.needsUpdate = true;
      }
      if (!floorTex) {
        floorTex = keep(texOf(c)); floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(W / TILE, D / TILE);
        let fh = 0; for (let k = 0; k <= 8; k++) fh += floorAt((k / 8 - 0.5) * W, D / 2) / 9;
        frontTex = keep(floorTex.clone()); frontTex.repeat.set(W / TILE, Math.max(0.2, fh / TILE)); frontTex.needsUpdate = true;
      }
      const geo = keep(new THREE.PlaneGeometry(W, D, 64, 20)); geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) pos.setY(i, floorAt(pos.getX(i), pos.getZ(i)));
      geo.computeVertexNormals();
      // lit like the stones (so it can take their shadows), scaled to look as bright as before where the lamp reaches
      const mat = keep(new THREE.MeshLambertMaterial({ map: floorTex, color: new THREE.Color().setScalar(1 / (AMB + SUN * sunUp)) }));
      mat.onBeforeCompile = (sh) => {
        sh.uniforms.uTime = uTime; sh.uniforms.uCaus = { value: lit ? 0.2 * bright : 0.0 };
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;\nuniform float uTime;\nuniform float uCaus;\n' + CAUSTIC)
          .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb += vec3(0.8, 0.96, 1.0) * uCaus * pow(sjCaustic(vW.xz, uTime), 2.4);');
      };
      const floor = new THREE.Mesh(geo, mat); floor.receiveShadow = true; root.add(floor);
      // the substrate seen through the front glass: a solid band down to the bottom
      const fg = keep(new THREE.PlaneGeometry(W, 1, 64, 1)), fp = fg.attributes.position;
      for (let i = 0; i < fp.count; i++) { const x = fp.getX(i); fp.setY(i, fp.getY(i) > 0 ? floorAt(x, D / 2) : 0); }
      const front = new THREE.Mesh(fg, keep(new THREE.MeshBasicMaterial({ map: frontTex, color: new THREE.Color().setScalar(0.4 + bright * 0.35) })));
      front.position.z = D / 2 - 0.02; root.add(front);
      // and through the side glass: the same cut, following the floor as it rises toward the back
      const sideTex = keep(frontTex.clone()); sideTex.repeat.set(frontTex.repeat.x * D / W, frontTex.repeat.y); sideTex.needsUpdate = true;
      const sideMat = keep(new THREE.MeshBasicMaterial({ map: sideTex, color: new THREE.Color().setScalar(0.36 + bright * 0.32), side: THREE.DoubleSide }));
      [-1, 1].forEach(sx => {
        const sgeo = keep(new THREE.PlaneGeometry(D, 1, 32, 1)), sp = sgeo.attributes.position;
        for (let i = 0; i < sp.count; i++) { const z = -sp.getX(i); sp.setY(i, sp.getY(i) > 0 ? floorAt(sx * W / 2, z) : 0); }
        const m = new THREE.Mesh(sgeo, sideMat); m.rotation.y = Math.PI / 2; m.position.x = sx * (W / 2 - 0.02); root.add(m);
      });
    }
    // glass, rim, stand and the light above
    {
      const box = keep(new THREE.BoxGeometry(W, H, D)); box.translate(0, H / 2, 0);
      const edges = new THREE.LineSegments(keep(new THREE.EdgesGeometry(box)), keep(new THREE.LineBasicMaterial({ color: 0x9fb8c8, transparent: true, opacity: 0.55 })));
      root.add(out(edges));
      const glassMat = keep(new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.05, depthWrite: false, side: THREE.DoubleSide }));
      [[W, H, 0, H / 2, -D / 2, 0], [D, H, -W / 2, H / 2, 0, Math.PI / 2], [D, H, W / 2, H / 2, 0, -Math.PI / 2]].forEach(([w, h, x, y, z, ry]) => {
        const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, h)), glassMat); m.position.set(x, y, z); m.rotation.y = ry; root.add(out(m));
      });
      // side walls tinted as water seen edge-on
      const sideMat = keep(new THREE.MeshBasicMaterial({ color: waterCol, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }));
      [-1, 1].forEach(s => { const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(D, H)), sideMat); m.position.set(s * W / 2, H / 2, 0); m.rotation.y = Math.PI / 2; root.add(out(m)); });
      const stand = new THREE.Mesh(keep(new THREE.BoxGeometry(W * 1.04, H * 0.06 + 2, D * 1.06)), keep(new THREE.MeshBasicMaterial({ color: 0x141c24 })));
      stand.position.y = -(H * 0.06 + 2) / 2; root.add(out(stand));
      if (SJ.getLight && SJ.getLight().id !== 'off') {
        const lamp = new THREE.Mesh(keep(new THREE.BoxGeometry(W * 0.94, 1.6, Math.min(12, D * 0.3))), keep(new THREE.MeshBasicMaterial({ color: 0x1b2530 })));
        lamp.position.set(0, H + 3, 0); root.add(out(lamp));
        if (lit) { const glow = new THREE.Mesh(keep(new THREE.PlaneGeometry(W * 0.9, Math.min(10, D * 0.26))), keep(new THREE.MeshBasicMaterial({ color: 0xeaf6ff }))); glow.rotation.x = Math.PI / 2; glow.position.set(0, H + 2.15, 0); root.add(out(glow)); }
      }
    }
    // the water surface: a sheet just below the rim that shimmers
    const surfY = H * (1 - (SJ.surfNy ? SJ.surfNy() : 0.06));
    // the surface from below mirrors the tank (total internal reflection at a slant), from above it glints;
    // the mirror image is the tank drawn flipped about the surface into a half-size picture (skipped on lighter phones)
    const reflRT = lowEnd ? null : keep(new THREE.WebGLRenderTarget(4, 4, { samples: 0 }));
    const surfU = { tRefl: { value: reflRT ? reflRT.texture : null }, uHas: { value: reflRT ? 1 : 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uTime, uSurf: { value: surfY },
      uWater: { value: waterCol.clone().multiplyScalar(1.6) }, uLit: { value: lit ? 1 : 0.35 } };
    const surfMat = keep(new THREE.ShaderMaterial({ uniforms: surfU, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform sampler2D tRefl; uniform float uHas, uTime, uSurf, uLit; uniform vec2 uRes; uniform vec3 uWater; varying vec3 vW;
        void main() {
          vec2 p = vW.xz;
          vec2 wv = vec2(sin(p.x * 0.55 + uTime * 1.2) + 0.6 * sin(p.y * 0.9 - uTime * 0.9 + p.x * 0.3), cos(p.y * 0.5 + uTime * 1.0) + 0.5 * cos(p.x * 1.1 + uTime * 0.7));
          vec3 V = normalize(cameraPosition - vW); float c = abs(V.y);
          float glint = pow(max(0.0, sin(p.x * 0.42 + uTime * 0.9 + wv.y * 1.4) * sin(p.y * 0.36 - uTime * 0.7 + wv.x * 1.4)), 6.0) * uLit;
          vec4 col;
          if (cameraPosition.y < uSurf) {
            float tir = smoothstep(0.74, 0.5, c);
            vec3 refl = uHas > 0.5 ? texture2D(tRefl, gl_FragCoord.xy / uRes + wv * 0.006).rgb : uWater;
            col = vec4(mix(uWater, refl * 0.92 + uWater * 0.1, tir) + glint * 0.35, mix(0.2, 0.9, tir));
          } else {
            float fr = pow(1.0 - c, 3.0);
            col = vec4(vec3(0.72, 0.88, 0.97) + glint * 0.3, 0.07 + 0.35 * fr + glint * 0.12);
          }
          gl_FragColor = col;
          #include <colorspace_fragment>
        }`
    }));
    {
      const s = new THREE.Mesh(keep(new THREE.PlaneGeometry(W, D)), surfMat); s.rotation.x = -Math.PI / 2; s.position.y = surfY; root.add(out(s));
      const line = new THREE.Mesh(keep(new THREE.PlaneGeometry(W, 0.35)), keep(new THREE.MeshBasicMaterial({ color: 0xd9f2ff, transparent: true, opacity: 0.6 })));
      line.position.set(0, surfY, D / 2 + 0.05); root.add(out(line));
    }
    // sun shafts from the light, swaying slowly
    const shafts = [];
    if (lit) {
      const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
      const gx = g.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)');
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, 64, 256);
      const tx = keep(texOf(c));
      for (let i = 0; i < 5; i++) {
        const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(W * (0.08 + 0.06 * hash('s' + i)), surfY * 0.95)), keep(new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.05 + 0.05 * bright, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })));
        m.position.set((hash('x' + i) - 0.5) * W * 0.8, surfY - surfY * 0.475, (hash('z' + i) - 0.5) * D * 0.7); m.rotation.z = (hash('r' + i) - 0.5) * 0.35;
        m.userData = { ph: hash('p' + i) * 6.28, rz: m.rotation.z }; root.add(m); out(m); shafts.push(m);
      }
    }

    // plants, stones, wood: the planner's own art on cut-out cards, standing at a depth by zone
    const cards = [];
    const itemOf = (uid) => (state.hardscapeItems || []).find(x => x.uid === uid) || (state.plantItems || []).find(x => x.uid === uid) || null;
    const savedZ = (it) => { const o = itemOf(it.uid); return o && typeof o.nz === 'number' ? (clamp(o.nz, 0.03, 0.97) - 0.5) * D : null; };
    const zoneZ = (it) => {
      const h = hash(it.uid);
      if (it.kind === 'plant') {
        if (it.zone === 'bg') return -D * 0.36 + h * D * 0.14;
        if (it.zone === 'fg') return D * 0.16 + h * D * 0.18;
        if (it.zone === 'fl') return -D * 0.3 + h * D * 0.6;
        return -D * 0.12 + h * D * 0.22;
      }
      if (it.top || it.float) return D * 0.05;
      const big = clamp(it.itemH / T.h, 0, 1);
      return -D * 0.12 + (h - 0.5) * D * 0.28 - big * D * 0.12;
    };
    // ---- photo plants as living clumps -------------------------------------------------------------
    // one material per photo; leaves sway more toward the tips, each stem on its own beat (from where it stands)
    const plantMats = new Map();
    const plantLight = 1 / (AMB + SUN * 0.35);   // vertical leaves catch little of the overhead lamp: lift them back up
    const plantMat = (im, tint) => {
      const key = im.src + tint.toFixed(2); if (plantMats.has(key)) return plantMats.get(key);
      const m = keep(new THREE.MeshLambertMaterial({ map: keep(texOf(im)), alphaTest: 0.5, side: THREE.DoubleSide, color: new THREE.Color().setScalar(plantLight * tint) }));
      m.alphaToCoverage = !lowEnd;
      m.onBeforeCompile = (sh) => {
        groundShade(sh);
        sh.uniforms.uTime = uTime;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;')
          .replace('#include <begin_vertex>', `#include <begin_vertex>
            vec4 sjO = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
            float sjT = pow(clamp(uv.y, 0.0, 1.0), 1.6);
            float sjP = sjO.x * 0.37 + sjO.z * 0.61;
            transformed.x += sjT * (sin(uTime * 0.9 + sjP) * 0.9 + sin(uTime * 2.1 + sjP * 2.3) * 0.25) * 0.045;
            transformed.z += sjT * cos(uTime * 0.7 + sjP * 1.3) * 0.03;`);
      };
      plantMats.set(key, m); return m;
    };
    const geoCache = new Map();
    const unitGeo = (asp) => {   // a card 1 tall, standing on its bottom edge, split upward so it can bend
      const k = Math.round(asp * 50); if (geoCache.has(k)) return geoCache.get(k);
      const g = keep(new THREE.PlaneGeometry(asp, 1, 1, 6)); g.translate(0, 0.5, 0); geoCache.set(k, g); return g;
    };
    function realClump(grp, rp, ims, it, cx, bottom, wCm, hCm) {
      const rnd = SJ.seededRandom ? SJ.seededRandom(Math.floor(hash(it.uid) * 1e6)) : Math.random;
      const kind = rp.kind || 'stem', fl = it.zone === 'fl';
      const depth = Math.max(2.5, Math.min(D * 0.35, wCm * (kind === 'carpet' ? 0.9 : 0.45)));
      const tints = [0.86, 0.94, 1.02], sinkP = (rp.sink ?? 0.03) + 0.02;   // roots go into the substrate
      const put = (im, h, x, z, yaw, ti, sx) => {
        const asp = im.naturalWidth / im.naturalHeight, m = new THREE.Mesh(unitGeo(asp), plantMat(im, tints[ti % 3]));
        m.scale.set(h * (sx || 1), h, h); m.position.set(x, bottom - (fl ? 0 : h * sinkP), z); m.rotation.y = yaw;
        m.castShadow = !fl; m.receiveShadow = true; grp.add(m); return m;
      };
      const pick = () => ims[(rnd() * ims.length) | 0];
      if (fl) {   // floating plants: crowns spread over the surface, the photo's own roots hanging below
        const n = Math.max(2, Math.round(wCm / Math.max(2, hCm * 1.2)));
        for (let i = 0; i < n; i++) put(pick(), hCm, cx + (rnd() - 0.5) * wCm, (rnd() - 0.5) * depth, rnd() * Math.PI, i, rnd() < 0.5 ? -1 : 1);
        return;
      }
      if (kind === 'rosette') {   // one crown seen from three sides, plus smaller offsets when the spot is wide
        const im = pick(), asp = im.naturalWidth / im.naturalHeight, h = Math.min(hCm, wCm * 1.1 / asp);
        for (let i = 0; i < 3; i++) put(im, h * (1 - i * 0.06), cx + (rnd() - 0.5) * 0.6, (rnd() - 0.5) * 0.6, i * Math.PI / 3 + rnd() * 0.3, 2 - i, i % 2 ? -1 : 1);
        if (wCm > h * asp * 1.6) for (let i = 0; i < 2; i++) put(im, h * 0.72, cx + (i ? -1 : 1) * wCm * 0.3, (rnd() - 0.5) * depth * 0.6, rnd() * Math.PI, i, -1);
        return;
      }
      // stems, moss mounds and carpets: many plants over the footprint, a little taller toward the back of the clump
      const im0 = ims[0], asp0 = im0.naturalWidth / im0.naturalHeight;
      const unitW = Math.max(0.6, hCm * asp0 * (kind === 'stem' ? 0.55 : 0.7));
      const n = Math.round(clamp(wCm / unitW * (kind === 'carpet' ? 3 : kind === 'mound' ? 2 : 1.6), 3, lowEnd ? 14 : 26));
      for (let i = 0; i < n; i++) {
        const ux = ((i + rnd()) / n - 0.5) * (0.55 + 0.45 * rnd()), uz = (rnd() + rnd()) / 2 - 0.5;
        const edge = Math.min(1, Math.hypot(ux * 2, uz * 2));
        const h = hCm * (kind === 'stem' ? (1 - 0.32 * edge - uz * 0.12) * (0.82 + 0.2 * rnd()) : (1 - 0.25 * edge) * (0.85 + 0.2 * rnd()));
        put(pick(), Math.max(hCm * 0.35, h), cx + ux * wCm, uz * depth * 1.3, rnd() * Math.PI, (rnd() * 3) | 0, rnd() < 0.5 ? -1 : 1);
      }
    }

    // ---- plants built leaf by leaf --------------------------------------------------------------------
    // every vertex carries how far it may sway (sw, in cm): nothing at the base, most at the tips
    const swayMats = new Map();
    const swayMat = (key, opts) => {
      if (swayMats.has(key)) return swayMats.get(key);
      const m = keep(new THREE.MeshLambertMaterial(opts)); m.alphaToCoverage = !lowEnd && !!opts.alphaTest;
      m.onBeforeCompile = (sh) => {
        groundShade(sh); sh.uniforms.uTime = uTime;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;\nattribute float sw;')
          .replace('#include <begin_vertex>', `#include <begin_vertex>
            vec4 sjO = modelMatrix * vec4(0.0, 0.0, 0.0, 1.0);
            float sjP = sjO.x * 0.37 + sjO.z * 0.61 + position.x * 0.21 + position.z * 0.17;
            transformed.x += sw * (sin(uTime * 0.9 + sjP) * 0.9 + sin(uTime * 2.1 + sjP * 2.3) * 0.25);
            transformed.z += sw * cos(uTime * 0.7 + sjP * 1.3) * 0.66;`);
      };
      swayMats.set(key, m); return m;
    };
    const newBuf = () => ({ pos: [], uv: [], idx: [] });
    // one leaf: a strip bending over along its length, a little cupped across, textured from one row of the sheet
    const addLeaf = (B, bx, by, bz, yaw, th0, arch, len, wid, row, roll, cup, seg) => {
      const hx = Math.cos(yaw), hz = Math.sin(yaw), qx = -hz, qz = hx, v0 = 1 - (row + 1) / 3 + 0.012, v1 = 1 - row / 3 - 0.012, base = B.pos.length / 3;
      const cr = Math.cos(roll), sr = Math.sin(roll), step = len / seg, h = wid / 2; let x = bx, y = by, z = bz;
      for (let i = 0; i <= seg; i++) {
        const s = i / seg, th = th0 - arch * s, c = Math.cos(th), sn = Math.sin(th);
        if (i) { const tm = th0 - arch * (s - 0.5 / seg), cm = Math.cos(tm); x += hx * cm * step; y += Math.sin(tm) * step; z += hz * cm * step; }
        const nx = -hx * sn, ny = c, nz = -hz * sn, sx = qx * cr + nx * sr, sy = ny * sr, sz = qz * cr + nz * sr;
        const mx = nx * cr - qx * sr, my = ny * cr, mz = nz * cr - qz * sr, k = -cup * wid * Math.sin(Math.PI * Math.min(1, s * 1.1));
        B.pos.push(x - sx * h, y - sy * h, z - sz * h, x + mx * k, y + my * k, z + mz * k, x + sx * h, y + sy * h, z + sz * h);
        const u = 0.01 + 0.98 * s; B.uv.push(u, v0, u, (v0 + v1) / 2, u, v1);
        if (i) { const a = base + (i - 1) * 3, b = a + 3; B.idx.push(a, b, a + 1, b, b + 1, a + 1, a + 1, b + 1, a + 2, b + 1, b + 2, a + 2); }
      }
    };
    const addTube = (B, pts, r0, r1) => {
      const R = 5, base = B.pos.length / 3, n = pts.length;
      for (let i = 0; i < n; i++) { const q = pts[i], r = r0 + (r1 - r0) * i / (n - 1); for (let j = 0; j < R; j++) { const a = j / R * 6.2832; B.pos.push(q[0] + Math.cos(a) * r, q[1], q[2] + Math.sin(a) * r); B.uv.push(0.5, 0.5); } }
      for (let i = 0; i < n - 1; i++) for (let j = 0; j < R; j++) { const a = base + i * R + j, b = base + i * R + (j + 1) % R; B.idx.push(a, a + R, b, b, a + R, b + R); }
    };
    const bufMesh = (B, mat, swK, mode) => {
      const g = keep(new THREE.BufferGeometry()), n = B.pos.length / 3, sw = new Float32Array(n); let y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < n; i++) { const y = B.pos[i * 3 + 1]; y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const Hh = Math.max(0.5, y1 - y0), amp = Math.min(Hh, 26) * swK;
      for (let i = 0; i < n; i++) { const t = (B.pos[i * 3 + 1] - y0) / Hh; sw[i] = mode === 'flat' ? swK : Math.pow(mode === 'down' ? 1 - t : t, 1.5) * amp; }
      g.setAttribute('position', new THREE.Float32BufferAttribute(B.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(B.uv, 2));
      g.setAttribute('sw', new THREE.BufferAttribute(sw, 1)); g.setIndex(B.idx); g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
    };
    let leaf3d = 0;
    function leafPlant(grp, P, im, it, cx, bottom, wCm, hCm) {
      const rnd = SJ.seededRandom ? SJ.seededRandom(Math.floor(hash(it.uid) * 1e6) + 5) : Math.random;
      const L = newBuf(), S = newBuf(), depth = Math.max(2.5, Math.min(D * 0.35, wCm * 0.45)), y0 = bottom - 0.3;
      const fine = P.form === 'whorl' || P.form === 'tuft';   // thin needles and blades fade out of a half-way cut when seen small
      const leafMat = swayMat('L' + P.u, { map: keep(texOf(im)), alphaTest: fine ? 0.2 : 0.5, side: THREE.DoubleSide, color: new THREE.Color().setScalar(plantLight * 0.96) });
      if (P.form === 'stem') {
        // stems rising from the footprint, leaves in opposite pairs, each pair turned a quarter from the last
        let leaf = Math.min(P.leaf * 1.15, hCm * 0.34), node = P.node * 0.62 * leaf / P.leaf;
        const ns = Math.round(clamp(wCm * depth / (leaf * leaf * 0.8), 5, lowEnd ? 7 : 14)), cap = lowEnd ? 150 : 420, tot = ns * (hCm / node) * 2;
        if (tot > cap) { const f = tot / cap; node *= f; leaf *= Math.min(1.5, Math.sqrt(f)); }
        for (let si = 0; si < ns; si++) {
          const ux = ((si + rnd()) / ns - 0.5) * 0.85, uz = (rnd() + rnd()) / 2 - 0.5, edge = Math.min(1, Math.hypot(ux * 2.2, uz * 2));
          const h = Math.max(hCm * 0.4, hCm * (1 - 0.3 * edge - uz * 0.1) * (0.85 + 0.15 * rnd()));
          const bx = cx + ux * wCm, bz = uz * depth * 1.2, lx = ux * h * 0.22 + (rnd() - 0.5) * h * 0.1, lz = uz * h * 0.15 + (rnd() - 0.5) * h * 0.1;
          const at = (t) => [bx + lx * t * t, y0 + h * t, bz + lz * t * t], pts = []; for (let k = 0; k <= 6; k++) pts.push(at(k / 6));
          addTube(S, pts, 0.07 + leaf * 0.02, 0.04 + leaf * 0.006);
          const nn = Math.max(3, Math.floor(h / node)), ya = rnd() * 6.28;
          for (let k = 1; k <= nn; k++) {
            const q = at(k / nn), top = nn - k, f = (top < 3 ? 0.45 + 0.2 * top : 0.85 + 0.25 * rnd()), yaw = ya + k * 1.5708 + (rnd() - 0.5) * 0.4, ll = leaf * f;
            for (let sd = 0; sd < 2; sd++) addLeaf(L, q[0], q[1], q[2], yaw + sd * Math.PI, P.rise + (top < 3 ? 0.4 : 0) + (rnd() - 0.5) * 0.3, 0.45 + 0.3 * rnd(), ll, ll * P.asp, (rnd() * 3) | 0, (rnd() - 0.5) * 0.5, 0.06, lowEnd ? 2 : 3);
          }
        }
      } else if (P.form === 'whorl') {
        // fine-leaved stems: at every node a ring of leaves (one real whorl seen from above) opened like a shallow funnel
        const r = Math.min(P.r, hCm * 0.22), ns = Math.round(clamp(wCm * depth / (r * r * 1.6), 5, lowEnd ? 7 : 14)), seg = lowEnd ? 5 : 8, cap = lowEnd ? 110 : 380;
        let node = r * P.gap; const tot = ns * hCm / node; if (tot > cap) node *= tot / cap;
        for (let si = 0; si < ns; si++) {
          const ux = ((si + rnd()) / ns - 0.5) * 0.85, uz = (rnd() + rnd()) / 2 - 0.5, edge = Math.min(1, Math.hypot(ux * 2.2, uz * 2));
          const h = Math.max(hCm * 0.4, hCm * (1 - 0.3 * edge - uz * 0.1) * (0.85 + 0.15 * rnd()));
          const bx = cx + ux * wCm, bz = uz * depth * 1.2, lx = ux * h * 0.22 + (rnd() - 0.5) * h * 0.1, lz = uz * h * 0.15 + (rnd() - 0.5) * h * 0.1;
          const at = (t) => [bx + lx * t * t, y0 + h * t, bz + lz * t * t], pts = []; for (let k = 0; k <= 6; k++) pts.push(at(k / 6));
          addTube(S, pts, 0.09, 0.05);
          const nn = Math.max(3, Math.floor(h / node));
          for (let k = 1; k <= nn; k++) {
            const q = at(k / nn), top = nn - k, rr = r * (top < 2 ? 0.5 + 0.22 * top : 0.82 + 0.3 * rnd()), ri = P.rise + (top < 2 ? 0.4 : 0) + (rnd() - 0.5) * 0.2, yaw = rnd() * 6.28;
            const rc = Math.cos(ri) * rr, ry = Math.sin(ri) * rr, b0 = L.pos.length / 3; L.pos.push(q[0], q[1], q[2]); L.uv.push(0.5, 0.5);
            for (let j = 0; j < seg; j++) { const a = yaw + j / seg * 6.2832, u = j / seg * 6.2832; L.pos.push(q[0] + Math.cos(a) * rc, q[1] + ry, q[2] + Math.sin(a) * rc); L.uv.push(0.5 + 0.5 * Math.cos(u), 0.5 + 0.5 * Math.sin(u)); L.idx.push(b0, b0 + 1 + (j + 1) % seg, b0 + 1 + j); }
          }
        }
      } else if (P.form === 'tuft') {
        // grassy tufts: a real clump photographed from the side, each one two crossed sheets, many over the footprint
        const asp = im.naturalWidth / im.naturalHeight, th = Math.max(3, hCm * 1.08), n = Math.round(clamp(wCm * depth / (th * asp * th * asp * 0.1), 4, lowEnd ? 9 : 24));
        for (let i = 0; i < n; i++) {
          const ux = ((i + rnd()) / n - 0.5) * 0.9, uz = rnd() - 0.5, edge = Math.min(1, Math.hypot(ux * 2, uz * 2)), h = th * (1 - 0.25 * edge) * (0.78 + 0.3 * rnd()), hw = h * asp / 2;
          const x = cx + ux * wCm, z = uz * depth * 1.2, ya = rnd() * 3.14, fl = rnd() < 0.5;
          for (let k = 0; k < 2; k++) { const a = ya + k * 1.5708, dx = Math.cos(a) * hw, dz = Math.sin(a) * hw, q = L.pos.length / 3;
            L.pos.push(x - dx, y0, z - dz, x + dx, y0, z + dz, x + dx, y0 + h, z + dz, x - dx, y0 + h, z - dz); L.uv.push(fl ? 1 : 0, 0, fl ? 0 : 1, 0, fl ? 0 : 1, 1, fl ? 1 : 0, 1); L.idx.push(q, q + 1, q + 2, q, q + 2, q + 3); }
        }
      } else if (P.form === 'lily') {
        // pads on long stalks from one bulb, at different heights
        const n = Math.round(P.n[0] + rnd() * (P.n[1] - P.n[0])), pad = clamp(hCm * 0.34, 3, 10), reach = Math.min(wCm * 0.5, hCm * 0.8);
        for (let i = 0; i < n; i++) {
          const yaw = i * 2.39996 + rnd() * 0.5, rad = (0.2 + 0.8 * Math.sqrt((i + rnd()) / n)) * reach, h = hCm * (0.38 + 0.6 * (i / Math.max(1, n - 1))) - pad * 0.15;
          const ex = cx + Math.cos(yaw) * rad, ez = Math.sin(yaw) * rad, pts = [];
          for (let k = 0; k <= 6; k++) { const t = k / 6, e = Math.pow(t, 1.7); pts.push([cx + (ex - cx) * e, y0 + h * Math.pow(t, 0.85), ez * e]); }
          addTube(S, pts, 0.13, 0.07);
          const th = 0.12 + rnd() * 0.3, c = Math.cos(th) * pad * 0.42;
          addLeaf(L, ex - Math.cos(yaw) * c, y0 + h - Math.sin(th) * pad * 0.42, ez - Math.sin(yaw) * c, yaw, th, 0.18, pad, pad * P.asp, i % 3, (rnd() - 0.5) * 0.3, 0.04, lowEnd ? 3 : 5);
        }
      } else {
        // a crown: young leaves upright in the middle, older ones arching out; rhizome plants spread along a short line
        let n = Math.round(P.n[0] + rnd() * (P.n[1] - P.n[0])); if (lowEnd) n = Math.max(5, Math.round(n * 0.7));
        const ry = rnd() * Math.PI, U = newBuf();
        for (let i = 0; i < n; i++) {
          const t = i / Math.max(1, n - 1), yaw = i * 2.39996 + rnd() * 0.4, th0 = P.rise[0] + (P.rise[1] - P.rise[0]) * t + (rnd() - 0.5) * 0.24;
          const len = (0.55 + 0.45 * Math.pow(t, 0.6)) * (0.9 + 0.2 * rnd()), o = (rnd() - 0.5) * P.rz;
          addLeaf(U, Math.cos(ry) * o, 0, Math.sin(ry) * o, yaw, th0, P.arch * (0.7 + 0.6 * rnd()), len, len * P.asp, i % 3, (rnd() - 0.5) * 0.6, 0.08, lowEnd ? 4 : 7);
        }
        let xa = 0, ya = 0.01; for (let i = 0; i < U.pos.length; i += 3) { xa = Math.max(xa, Math.abs(U.pos[i]), Math.abs(U.pos[i + 2])); ya = Math.max(ya, U.pos[i + 1]); }
        const sc = Math.min(Math.max(hCm, wCm * 0.55) / ya, Math.min(wCm * 0.62, D * 0.4) / Math.max(0.01, xa));   // a crown is round: it must fit front to back as well
        for (let i = 0; i < U.pos.length; i += 3) { L.pos.push(cx + U.pos[i] * sc, y0 + Math.max(0, U.pos[i + 1]) * sc, U.pos[i + 2] * sc); }
        L.uv = U.uv; L.idx = U.idx;
      }
      grp.add(bufMesh(L, leafMat, 0.035 * (P.stiff ?? 1)));
      if (S.pos.length) grp.add(bufMesh(S, swayMat('S' + P.stem, { color: new THREE.Color(P.stem).multiplyScalar(plantLight * 0.9), side: THREE.DoubleSide }), 0.035 * (P.stiff ?? 1)));
      leaf3d++;
    }
    // floating plants: rosettes lying on the surface as seen from above, roots hanging under them
    const rootTexs = {};
    const rootTex = (col) => {
      if (rootTexs[col]) return rootTexs[col];
      const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'), rnd = SJ.seededRandom ? SJ.seededRandom(77) : Math.random;
      g.strokeStyle = col; g.lineCap = 'round';
      for (let i = 0; i < 11; i++) { const x1 = 6 + rnd() * 52, len = 60 + rnd() * 66; g.lineWidth = 0.8 + rnd() * 1.1; g.beginPath(); g.moveTo(32 + (rnd() - 0.5) * 8, 0); g.bezierCurveTo(32, len * 0.35, x1, len * 0.6, x1 + (rnd() - 0.5) * 8, len); g.stroke(); }
      const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; return (rootTexs[col] = t);
    };
    function topPlant(grp, P, im, it, cx, wCm) {
      const rnd = SJ.seededRandom ? SJ.seededRandom(Math.floor(hash(it.uid) * 1e6) + 9) : Math.random;
      const ys = surfY - Y(it.baseY) - 0.1, depth = Math.max(P.d, Math.min(D * 0.5, wCm * 0.7)), T2 = newBuf(), R2 = newBuf();
      const n = Math.round(clamp(wCm * depth / (P.d * P.d * 1.15), 3, lowEnd ? 7 : 16)), rootK = Math.min(1, H * 0.22 / Math.max(1, P.root));
      for (let i = 0; i < n; i++) {
        const x = cx + ((i + rnd()) / n - 0.5) * wCm, z = (rnd() - 0.5) * depth, r = P.d * (0.42 + 0.16 * rnd()), yaw = rnd() * 6.28, c = Math.cos(yaw) * r, s = Math.sin(yaw) * r, y = ys - i * 0.012, b = T2.pos.length / 3;
        T2.pos.push(x - c + s, y, z - s - c, x + c + s, y, z + s - c, x + c - s, y, z + s + c, x - c - s, y, z - s + c); T2.uv.push(0, 0, 1, 0, 1, 1, 0, 1); T2.idx.push(b, b + 2, b + 1, b, b + 3, b + 2);
        if (P.root) for (let k = 0; k < 2; k++) {
          const a = yaw + k * 1.5708, hw = P.d * 0.3, len = P.root * rootK * (0.65 + 0.5 * rnd()), dx = Math.cos(a) * hw, dz = Math.sin(a) * hw, q = R2.pos.length / 3;
          R2.pos.push(x - dx, y, z - dz, x + dx, y, z + dz, x + dx, y - len, z + dz, x - dx, y - len, z - dz); R2.uv.push(0, 1, 1, 1, 1, 0, 0, 0); R2.idx.push(q, q + 1, q + 2, q, q + 2, q + 3);
        }
      }
      const pads = bufMesh(T2, swayMat('T' + P.u, { map: keep(texOf(im)), alphaTest: 0.5, side: THREE.DoubleSide, color: new THREE.Color().setScalar(1.12) }), 0.18, 'flat'); grp.add(pads);
      if (R2.pos.length) { const rm = bufMesh(R2, swayMat('R' + P.rc, { map: rootTex(P.rc), alphaTest: 0.3, side: THREE.DoubleSide, color: new THREE.Color().setScalar(plantLight * 0.85) }), 0.05, 'down'); rm.castShadow = false; grp.add(rm); }
      leaf3d++;
    }
    // moss cushions and carpets: real moss / carpet surface over rounded forms instead of a flat photo
    const cushions = [];
    const cushion = (k) => {   // a soft bumpy dome with smooth shading
      if (cushions[k]) return cushions[k];
      const g = keep(new THREE.SphereGeometry(1, lowEnd ? 10 : 16, lowEnd ? 7 : 11)), pa = g.attributes.position, uv = g.attributes.uv;
      for (let i = 0; i < pa.count; i++) { const x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), f = 1 + 0.12 * Math.sin(x * 5.1 + k * 2.3) * Math.sin(z * 4.3 + k) + 0.08 * Math.sin(y * 7 + x * 3 + k * 1.7); pa.setXYZ(i, x * f, y * f, z * f); uv.setXY(i, uv.getX(i) * 2, uv.getY(i)); }
      g.computeVertexNormals(); return (cushions[k] = g);
    };
    function mossPlant(grp, P, im, it, cx, bottom, wCm, hCm) {
      const rnd = SJ.seededRandom ? SJ.seededRandom(Math.floor(hash(it.uid) * 1e6) + 3) : Math.random;
      const tex = keep(texOf(im)); tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      const key = 'M' + P.u + P.tint; let mat = swayMats.get(key);
      if (!mat) { mat = keep(new THREE.MeshLambertMaterial({ map: tex, color: new THREE.Color().setScalar(plantLight * 0.82 * P.tint) })); mat.onBeforeCompile = groundShade; swayMats.set(key, mat); }
      if (P.form === 'carpet') {
        const rx = wCm * 0.52, rz = Math.max(2.5, Math.min(D * 0.3, wCm * 0.6)), hh = clamp(hCm * 0.55, 0.6, 2.2), rings = 5, seg = lowEnd ? 12 : 18, pos = [0, hh, 0], uv = [0, 0], idx = [], sd = rnd() * 9;
        for (let r = 1; r <= rings; r++) for (let j = 0; j < seg; j++) {
          const a = j / seg * 6.2832, q = r / rings, wob = 1 + 0.14 * Math.sin(a * 3 + sd) + 0.08 * Math.sin(a * 7 + sd * 2), x = Math.cos(a) * rx * q * wob, z = Math.sin(a) * rz * q * wob;
          pos.push(x, hh * (1 - Math.pow(q, 2.4)) * (0.75 + 0.25 * Math.sin(x * 1.7 + sd) * Math.sin(z * 2.1 + sd * 2)) - (r === rings ? 0.25 : 0), z); uv.push(x / 7, z / 7);
        }
        for (let j = 0; j < seg; j++) idx.push(0, 1 + (j + 1) % seg, 1 + j);
        for (let r = 1; r < rings; r++) for (let j = 0; j < seg; j++) { const a = 1 + (r - 1) * seg + j, b = 1 + (r - 1) * seg + (j + 1) % seg; idx.push(a, b, a + seg, b, b + seg, a + seg); }
        const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
        const m = new THREE.Mesh(g, mat); m.position.set(cx, bottom - 0.05, 0); m.castShadow = true; m.receiveShadow = true; grp.add(m);
        const y0 = Float32Array.from(pos.filter((_, i) => i % 3 === 1));
        // the patch follows the rise and dips of the substrate wherever it lies
        grp.userData.conform = () => { const pa = g.attributes.position, gx = grp.position.x + cx, gz = grp.position.z, ref = floorAt(gx, gz);
          for (let i = 0; i < pa.count; i++) pa.setY(i, y0[i] + floorAt(gx + pa.getX(i), gz + pa.getZ(i)) - ref); pa.needsUpdate = true; g.computeVertexNormals(); };
      } else {
        const n = Math.round(clamp(wCm / Math.max(2, hCm * 1.1), 2, 6)), depth = Math.max(2, Math.min(D * 0.3, wCm * 0.45));
        for (let i = 0; i < n; i++) {
          const g = cushion(i % 3), m = new THREE.Mesh(g, mat), mid = 1 - Math.abs((i + 0.5) / n - 0.5) * 0.7;
          const rx = wCm / n * 0.66 * (0.8 + 0.4 * rnd()), ry = Math.max(hCm * 0.5, rx * 0.5) * mid * (0.75 + 0.35 * rnd()), rz = Math.min(depth, rx * (0.8 + 0.4 * rnd()));
          m.scale.set(rx, ry, rz); m.rotation.y = rnd() * 6.28; m.position.set(cx + ((i + 0.5) / n - 0.5) * wCm * 0.82, bottom + ry * 0.35, (rnd() - 0.5) * depth * 0.5);
          m.castShadow = true; m.receiveShadow = true; grp.add(m);
        }
      }
      leaf3d++;
    }

    // photo wood is shaped differently from the drawing: plants tied onto wood settle onto the photo's real surface
    const solids = [], tiedPl = [], moveCards = [];
    const inGlass = (p, lo, hi, size) => { const m = 0.6, a = -size / 2 + m - lo, b = size / 2 - m - hi; return a > b ? (a + b) / 2 : clamp(p, a, b); };
    const alphaOf = (im) => { const n = 96, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.drawImage(im, 0, 0, n, n); return { n, d: g.getImageData(0, 0, n, n).data }; };
    // where each piece stands front-to-back: the visitor's own choice (moved in 3D) wins; otherwise stones and wood
    // take a depth by size, and plants gather around the nearest one: tall ones behind it, low ones in front
    const hardSpots = [];
    for (const it of cap.items) if (it.kind !== 'plant' && !it.top && !it.float) hardSpots.push({ px: it.px, half: it.itemW * 0.5, z: savedZ(it) ?? zoneZ(it) });
    const placeZ = (it) => {
      const sz = savedZ(it); if (sz !== null) return sz;
      if (it.top) return -D * 0.32;
      if (it.kind !== 'plant') return zoneZ(it);
      const h = hash(it.uid + 'z');
      if (it.zone === 'fl') return zoneZ(it);
      let host = null, best = 1e9;
      for (const hs of hardSpots) { const d = Math.abs(it.px - hs.px); if (d < hs.half + it.itemW * 0.35 && d < best) { best = d; host = hs; } }
      if (host) return it.zone === 'fg' ? Math.min(D * 0.42, host.z + D * (0.1 + 0.08 * h)) : Math.max(-D * 0.42, host.z - D * (0.07 + 0.08 * h));
      return clamp(zoneZ(it) + Math.sin(it.px * 0.045 + h * 6) * D * 0.06, -D * 0.42, D * 0.42);   // a gentle wave, not a straight row
    };
    // floor height for the shader (darkening where things meet the ground): one row along the width, the back rise added in the shader
    const riseMax = Math.min(5, H * 0.09);
    const floorHTex = (() => { const n = 256, d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const v = Math.round(clamp(floorAt((i / (n - 1) - 0.5) * W, D / 2) / H, 0, 1) * 255); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
      const t = new THREE.DataTexture(d, n, 1, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return keep(t); })();
    const groundShade = (sh) => {
      sh.uniforms.uFH = { value: floorHTex }; sh.uniforms.uFS = { value: new THREE.Vector4(W, D, H, riseMax) };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 sjWp;').replace('#include <project_vertex>', '#include <project_vertex>\nsjWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 sjWp;\nuniform sampler2D uFH;\nuniform vec4 uFS;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          float sjFh = texture2D(uFH, vec2(sjWp.x / uFS.x + 0.5, 0.5)).r * uFS.z + uFS.w * clamp((-sjWp.z / (uFS.y * 0.5) + 1.0) * 0.5, 0.0, 1.0);
          diffuseColor.rgb *= mix(0.4, 1.0, smoothstep(-0.3, 1.8, sjWp.y - sjFh));`);
    };
    // a soft dark patch where a piece meets the floor
    const contactTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
      const r = g.createRadialGradient(32, 32, 3, 32, 32, 31); r.addColorStop(0, 'rgba(0,0,0,0.85)'); r.addColorStop(0.55, 'rgba(0,0,0,0.45)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return keep(texOf(c)); })();
    const contactGeo = keep(new THREE.PlaneGeometry(1, 1)); contactGeo.rotateX(-Math.PI / 2);
    const addContact = (w, d, op) => { const m = new THREE.Mesh(contactGeo, keep(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false, opacity: op, polygonOffset: true, polygonOffsetFactor: -3 }))); m.scale.set(w, 1, d); m.userData.op = op; root.add(m); return m; };
    const nPlants = cap.items.filter(q => q.kind === 'plant' && !q.float && q.zone !== 'fl').length;
    for (const it of cap.items) {
      const res = clamp(420 / Math.max(it.itemW, it.itemH, 1), 1, 5);
      const p = paintCard(it.draw, -it.itemW * 1.05, -it.itemH * 1.45, it.itemW * 2.1, it.itemH * 1.75, res);
      if (!p) continue;
      let tex = keep(texOf(p.canvas)), canvas = p.canvas;
      let wCm = p.w * cmPerPx, hCm = p.h * cmPerPxY;
      const grp = new THREE.Group();
      // card centre relative to the pivot (y up in 3D); the drawing's own bottom is where the piece meets the floor
      let cx = (p.l + p.w / 2) * cmPerPx, cy = -(p.t + p.h / 2) * cmPerPxY;
      const bottom = cy - hCm / 2;
      const solid = it.kind !== 'plant';
      const rp = REAL && !solid ? SJ.REAL_PLANTS?.[it.id] : null, rpIms = rp ? (rp.urls || []).map(u => pics.get(u)).filter(Boolean) : [];
      const mdl = !(REAL && solid && !it.top) ? null : MODELS3D[it.id] ? models.get(MODELS3D[it.id].m) : PROC_WOOD[it.id] ? makeWood(it.id, Math.floor(hash(it.uid) * 1e6) + 11, lowEnd) : null;
      const hIm = REAL && solid ? pics.get(hardUrl(it.id)) : null;
      const l3 = !REAL || solid ? null : it.zone === 'fl' ? TOP3D[it.id] : (LEAF3D[it.id] || MOSS3D[it.id]), l3Im = l3 ? pics.get(l3.u) : null;
      if (hIm) {
        // the photo of this stone or wood, as wide as the drawing and standing on the same spot
        // sized the way the planner's own photo mode sizes it: as wide as the slot allows, as tall as the slot allows
        const asp = hIm.naturalWidth / hIm.naturalHeight, rh = typeof SJ.REAL_HARD[it.id] === 'string' ? {} : SJ.REAL_HARD[it.id];
        const dw = Math.min(it.itemW * (rh.wScale ?? 1), it.itemH * (rh.hScale ?? 0.96) * asp);
        wCm = dw * cmPerPx; hCm = wCm / asp;
        cy = bottom + hCm / 2; canvas = hIm; tex = keep(texOf(hIm));
      }
      let turn = solid ? 0.15 : 0.35, solidDepth = 0;
      const sinkS = mdl ? 0.25 : hIm ? ((typeof SJ.REAL_HARD[it.id] === 'object' ? SJ.REAL_HARD[it.id].sink : 0) ?? 0.04) * hCm + 0.3 : 0.15;
      if (solid && mdl) {
        // a scanned stone/root: lay its longest side along the slot, fit it to the drawing's size, give each copy its own turn
        const md = MODELS3D[it.id] || Object.assign({ sat: 1, tint: [1, 1, 1] }, PROC_WOOD[it.id]), o = MODELS3D[it.id] ? mdl.clone(true) : mdl, b0 = new THREE.Box3().setFromObject(o), s0 = b0.getSize(new THREE.Vector3());
        const piv = new THREE.Group(), mid = new THREE.Group(); mid.add(o); piv.add(mid);
        // stand it the way that best matches the drawing's shape (a tall stone upright, a flat one lying), lying flat if it's close
        const want = Math.log(wCm / hCm); let bestR = 0, bestS = 1e9;
        if (md.wood) bestS = -1;   // wood lies along its length (and may lean, below), never stood on end
        [[0, 0, 0], [0, 0, Math.PI / 2], [Math.PI / 2, 0, 0]].forEach((r, k) => {
          const ex = k === 1 ? [s0.y, s0.x] : k === 2 ? [Math.max(s0.x, s0.y), s0.z] : [Math.max(s0.x, s0.z), s0.y];
          const sc2 = Math.abs(Math.log(ex[0] / ex[1]) - want) + (k ? 0.35 : 0);
          if (sc2 < bestS) { bestS = sc2; bestR = k; }
        });
        if (PROC_WOOD[it.id] || md.flat) bestR = 0;   // grown upright already / a set of loose stones stays on the ground
        if (md.wood) bestR = [s0.y, s0.x, s0.z].indexOf(Math.min(s0.y, s0.x, s0.z));   // thinnest side up: the piece lies down
        if (bestR === 1) o.rotation.z = Math.PI / 2; else if (bestR === 2) o.rotation.x = Math.PI / 2;
        o.updateMatrixWorld(true); const s0r = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
        if (s0r.z > s0r.x * 1.15) mid.rotation.y = Math.PI / 2;   // longest side along x
        if (md.wood) {
          // a long piece in a tall slot leans with one end on the floor, the way driftwood is usually set
          const len = Math.max(s0r.x, s0r.z), thick = s0r.y;
          if (len > thick * 2.5 && hCm > wCm * 0.35) { const tilt = clamp(Math.atan2(hCm - thick * (wCm / len), wCm) * 0.95, 0, 0.85); piv.rotation.z = (hash(it.uid + 't') < 0.5 ? 1 : -1) * tilt; }
        }
        piv.rotation.y += (hash(it.uid + 'y') - 0.5) * 0.7 + (hash(it.uid + 'f') < 0.5 ? Math.PI : 0);
        piv.updateMatrixWorld(true);
        const b1 = new THREE.Box3().setFromObject(piv), s1 = b1.getSize(new THREE.Vector3());
        let sc = Math.min(wCm / s1.x, (hCm * 1.08) / s1.y);
        if (PROC_WOOD[it.id]) sc = Math.min(sc, (D * 0.42) / s1.z);   // grown wood keeps its round limbs: shrink rather than flatten
        const dep = Math.min(s1.z * sc, D * 0.42), sz = dep / (s1.z * sc);
        piv.scale.set(sc, sc, sc * sz);
        piv.position.set(cx - (b1.min.x + b1.max.x) / 2 * sc, bottom - b1.min.y * sc, -(b1.min.z + b1.max.z) / 2 * sc * sz);
        const ms = [];
        o.traverse(m => {
          if (!m.isMesh) return;
          const src = m.material, own = !!src.userData?.own, pr = !!src.userData?.proc;
          const mat = keep(new THREE.MeshLambertMaterial({ map: src.map || null, normalMap: lowEnd ? null : (src.normalMap || null), color: own ? src.color.clone() : new THREE.Color(md.tint[0], md.tint[1], md.tint[2]), alphaTest: pr ? src.alphaTest : 0, side: pr ? src.side : THREE.FrontSide }));
          mat.onBeforeCompile = (sh) => { groundShade(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
            { float l = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)); diffuseColor.rgb = mix(vec3(l), diffuseColor.rgb, ${md.sat.toFixed(2)}); }`); };
          m.material = mat; m.castShadow = true; m.receiveShadow = true; ms.push(m);
        });
        grp.add(piv); solidDepth = dep / 2;
        hCm = s1.y * sc; wCm = s1.x * sc;
        solids.push({ grp, ms, alpha: null, x0: cx - wCm / 2, x1: cx + wCm / 2 });
      } else if (solid) {
        // stones and wood: a body of their own, lit from above
        const depth = Math.min(wCm, hCm) * (it.top ? 0.12 : 0.34), r = reliefGeo(canvas, wCm, hCm, depth, lowEnd ? 56 : 80);
        const mat = keep(new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.42, side: THREE.DoubleSide }));
        mat.alphaToCoverage = !lowEnd; mat.onBeforeCompile = groundShade;
        solidDepth = depth;
        const ms = [];
        for (const g of [r.front, r.back]) { keep(g); const m = new THREE.Mesh(g, mat); m.position.set(cx, cy, 0); m.castShadow = true; m.receiveShadow = true; grp.add(m); ms.push(m); }
        if (!it.top) solids.push({ grp, ms, alpha: alphaOf(hIm || canvas), x0: cx - wCm / 2, x1: cx + wCm / 2 });
      } else if (l3Im) {
        // plants with real leaf sheets: built leaf by leaf (or pad by pad on the surface) instead of standing photos
        if (it.zone === 'fl') topPlant(grp, l3, l3Im, it, cx, wCm); else if (l3.form === 'mound' || l3.form === 'carpet') mossPlant(grp, l3, l3Im, it, cx, bottom, wCm, hCm); else leafPlant(grp, l3, l3Im, it, cx, bottom, wCm, hCm);
        if (it.tied) tiedPl.push({ grp, cx, bottom });
        turn = 0;
      } else if (rpIms.length) {
        // photo plants: a real clump of separate stems / crowns spread over the plant's footprint in width and depth
        realClump(grp, rp, rpIms, it, cx, bottom, wCm, hCm);
        if (it.tied) tiedPl.push({ grp, cx, bottom });
        turn = 0;
      } else {
        // drawn plants: the same art on three crossed cards, so a clump stays a clump from the side
        const mat = keep(new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.42, side: THREE.DoubleSide, color: new THREE.Color().setScalar(shade) }));
        const geo = keep(new THREE.PlaneGeometry(wCm, hCm));
        const m0 = new THREE.Mesh(geo, mat); m0.position.set(cx, cy, 0); m0.castShadow = it.zone !== 'fl'; grp.add(m0);
        if (it.tied) tiedPl.push({ grp, cx, bottom: 0 });
        if (it.zone !== 'fl' && hCm > 2.5) {
          const dim = keep(new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.42, side: THREE.DoubleSide, color: new THREE.Color().setScalar(shade * 0.8) }));
          [-1, 1].forEach(sg => { const piv = new THREE.Group(); piv.position.x = cx; piv.rotation.y = sg * (0.95 + 0.25 * hash(it.uid + sg)); const m = new THREE.Mesh(geo, dim); m.position.set(0, cy, 0); m.castShadow = true; m.scale.set(-0.82, 0.94, 1); piv.add(m); grp.add(piv); });
        }
      }
      // a planted spot is a small stand, not one stem: the drawing shows a single row, so in depth each rooted plant
      // gets one or two smaller companions beside and in front of or behind it (they move with it as one piece)
      const subs = [];
      if (!solid && !it.tied && !it.top && !it.float && it.zone !== 'fl') {
        const built = !!(l3Im || rpIms.length), nC = lowEnd ? (built ? 0 : 1) : nPlants > 10 ? 1 : 2, ref = built ? bottom : 0, kids = grp.children.slice();
        for (let i = 0; i < nC; i++) {
          const h1 = hash(it.uid + 'c' + i), h2 = hash(it.uid + 'd' + i), sd = (i ? -1 : 1) * (hash(it.uid + 's') < 0.5 ? -1 : 1);
          const dx = sd * Math.max(1.5, wCm * (0.32 + 0.26 * h1)), dz = it.zone === 'bg' ? D * (0.07 + 0.08 * h2) * (i ? 0.4 : 1) : (i ? -1 : 1) * sd * D * (0.09 + 0.08 * h2);
          const sub = new THREE.Group(), hold = new THREE.Group(); hold.position.set(-cx, -ref, 0);
          for (const k of kids) hold.add(k.clone());
          sub.add(hold); sub.position.set(cx + dx, ref, dz); sub.scale.setScalar(0.7 + 0.22 * h1); sub.rotation.y = (h2 - 0.5) * 2.4;
          grp.add(sub); subs.push({ sub, dx, dz, ref });
        }
        if (subs.length) { const own = grp.userData.conform;   // each companion stands on the floor where it is
          grp.userData.conform = () => { own?.(); const gx = grp.position.x + cx, gz = grp.position.z, f0 = floorAt(gx, gz);
            for (const q of subs) q.sub.position.y = q.ref + floorAt(clamp(gx + q.dx, -W / 2, W / 2), clamp(gz + q.dz, -D / 2, D / 2)) - f0; }; }
      }
      const z = placeZ(it);
      grp.position.set(X(it.px), Y(it.baseY), z);
      if (!it.top && !it.float && solid) grp.position.y = Math.min(grp.position.y, floorAt(grp.position.x, z) + 0.6) - sinkS;
      if (mdl) grp.position.y = floorAt(grp.position.x + cx, z) - bottom - Math.min(0.6, 0.12 * hCm);   // a scanned stone sits on the real floor, a little bedded in
      // hang-on pieces (basking dock, hang-on filter) sit with their top at the rim, not above the lamp
      if (it.top) grp.position.y = H + 1.2 - (cy + hCm / 2);
      grp.rotation.z = -(it.rot || 0);
      root.add(grp);
      // keep the whole clump/stone inside the glass: measure how far its leaves reach from its centre
      // (it turns a little toward the camera as you look around, so measure it at both ends of that turn)
      const ext = { x0: 0, x1: 0, z0: 0, z1: 0 }, bb = new THREE.Box3();
      const measure = () => { ext.x0 = ext.x1 = ext.z0 = ext.z1 = 0;
        for (const ry of [-1, 0, 1]) { grp.rotation.y = ry * 1.0 * turn; grp.updateMatrixWorld(true); bb.setFromObject(grp);
          ext.x0 = Math.min(ext.x0, bb.min.x - grp.position.x); ext.x1 = Math.max(ext.x1, bb.max.x - grp.position.x); ext.z0 = Math.min(ext.z0, bb.min.z - grp.position.z); ext.z1 = Math.max(ext.z1, bb.max.z - grp.position.z); }
        grp.rotation.y = 0; };
      measure();
      // a stand too big for this tank loses its companions rather than poke through the glass
      while (subs.length && (ext.x1 - ext.x0 > W - 1.4 || ext.z1 - ext.z0 > D - 1.4)) { grp.remove(subs.pop().sub); measure(); }
      if (!it.top) { const nx = inGlass(grp.position.x, ext.x0, ext.x1, W), nz = inGlass(grp.position.z, ext.z0, ext.z1, D);
        if (!it.float && it.zone !== 'fl') grp.position.y += floorAt(nx + cx, nz) - floorAt(grp.position.x + cx, grp.position.z);
        grp.position.x = nx; grp.position.z = nz; }
      // a rooted plant stands on the substrate where it is, neither buried nor hovering: the 3D floor rises toward the back
      // and differs from the drawing's, so its own height there decides (plants tied onto wood or stone keep their perch)
      // built plants are measured from their lowest point; a drawn or photographed card from its planting line (the pivot),
      // because the picture carries its roots below that line and they belong under the substrate
      if (!solid && !it.top && !it.float && it.zone !== 'fl') { const built = !!(l3Im || rpIms.length), ref = built ? bottom : 0;
        // a drawn card goes as deep as the drawing had it planted (the 2D substrate is painted over its foot), so its roots stay under
        const dug = built ? 0 : clamp(floorAt(X(it.px) + cx, D / 2) - Y(it.baseY), 0.15, Math.max(0.15, hCm * 0.22));
        const fy = floorAt(grp.position.x + cx, grp.position.z) - (l3Im ? 0.1 : built ? hCm * 0.05 : dug);
        if (!it.tied || grp.position.y + ref < fy) grp.position.y = fy - ref; }
      // the dark patch on the floor under it, and what dragging it needs to know
      const grounded = !it.top && !it.float && it.zone !== 'fl';
      const blob = grounded ? (solid ? addContact(wCm * 1.12, Math.max(3, solidDepth * 2.6), 0.5) : addContact(wCm * 0.95, Math.max(2.5, wCm * 0.55), 0.3)) : null;
      grp.userData.conform?.();
      const card = { uid: it.uid, grp, cx, ext, w: wCm, solid, blob, movable: !it.top && !it.float, tied: !!it.tied, y2d: Y(it.baseY), drawn: !(l3Im || rpIms.length || mdl), top: !!it.top };
      grp.userData.card = card; moveCards.push(card);
      if (blob) blob.position.set(grp.position.x + cx, floorAt(grp.position.x + cx, grp.position.z) + 0.04, grp.position.z);
      cards.push({ grp, turn, sway: !rpIms.length && it.kind === 'plant' && it.zone !== 'fl' ? 0.02 + 0.02 * hash(it.uid + 'w') : 0, ph: hash(it.uid + 'p') * 6.28, rz: grp.rotation.z });
    }

    // a plant tied onto wood or stone sits on that piece's real surface (the 3D piece is shaped and bedded differently
    // from the drawing); with nothing under it, it stands on the floor. Used when the tank is built and after a drag
    const seatRay = new THREE.Raycaster(), seatDown = new THREE.Vector3(0, -1, 0);
    const seatTied = (tp, fromY, zLim) => {
      const wx = tp.grp.position.x + tp.cx, wy = tp.grp.position.y + tp.bottom; let best = null;
      for (const so of solids) {
        if (wx < so.grp.position.x + so.x0 || wx > so.grp.position.x + so.x1 || Math.abs(so.grp.position.z - tp.grp.position.z) > zLim) continue;
        seatRay.set(new THREE.Vector3(wx, fromY, so.grp.position.z), seatDown);
        for (const h of seatRay.intersectObjects(so.ms, false)) {
          if (so.alpha) { if (!h.uv) continue;
            const a = so.alpha, px = clamp(Math.floor(h.uv.x * a.n), 0, a.n - 1), py = clamp(Math.floor((1 - h.uv.y) * a.n), 0, a.n - 1);
            if (a.d[(py * a.n + px) * 4 + 3] < 110) continue; }
          if (!best || h.point.y > best.y) best = { y: h.point.y, z: so.grp.position.z };
          break;
        }
      }
      const c = tp.grp.userData.card; tp.on = !!best;
      if (best) { tp.grp.position.y += best.y - wy - 0.25; tp.grp.position.z = c ? inGlass(best.z + 0.4, c.ext.z0, c.ext.z1, D) : best.z + 0.4; }
      else tp.grp.position.y += floorAt(wx, tp.grp.position.z) - 0.15 - wy;
      if (c?.blob) { c.blob.visible = !best; c.blob.position.set(wx, floorAt(wx, tp.grp.position.z) + 0.04, tp.grp.position.z); }
    };
    root.updateMatrixWorld(true);
    for (const tp of tiedPl) { const c = tp.grp.userData.card; if (c) c.tp = tp; seatTied(tp, tp.grp.position.y + tp.bottom + 2, 1e9); if (!tp.on) seatTied(tp, H, 1e9); }

    // fish: one texture per species, a bending card per animal
    const fishTex = new Map(), fish = new Map(), fishLight = 1.05 / (AMB + SUN * 0.45);
    const bend = (sh, u) => {
      sh.uniforms.uT = u.t; sh.uniforms.uAmp = u.amp;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;\nuniform float uAmp;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat tail = smoothstep(0.25, -0.5, position.x);\ntransformed.z += uAmp * tail * sin(uT - position.x * 5.0);\ntransformed.y += uAmp * 0.15 * tail * sin(uT * 0.5 - position.x * 3.0);');
    };
    const texFor = (sp) => {
      if (fishTex.has(sp.id)) return fishTex.get(sp.id);
      const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
      const ph = pics.get(realFishUrl(sp));
      if (ph) { const k = Math.min(500 / ph.naturalWidth, 500 / ph.naturalHeight); g.drawImage(ph, 256 - ph.naturalWidth * k / 2, 256 - ph.naturalHeight * k / 2, ph.naturalWidth * k, ph.naturalHeight * k); }
      else { g.translate(256, 256); try { SJ.drawFishIllustration(g, sp, 360, 220, 0); } catch (_) {} }
      const d = g.getImageData(0, 0, 512, 512).data; let x0 = 512, y0 = 512, x1 = -1, y1 = -1;
      for (let y = 0; y < 512; y += 2) for (let x = 0; x < 512; x += 2) if (d[(y * 512 + x) * 4 + 3] > 24) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      let out = null;
      if (x1 > x0 && y1 > y0) { out = document.createElement('canvas'); out.width = x1 - x0 + 4; out.height = y1 - y0 + 4; out.getContext('2d').drawImage(c, x0 - 2, y0 - 2, out.width, out.height, 0, 0, out.width, out.height); }
      const r = out ? { tex: keep(texOf(out)), asp: out.height / out.width } : null;
      if (r && REAL && !lowEnd) {   // photo look: a real body, as thick as this kind of animal is (a side-on photo gives the outline)
        const asp = r.asp, thick = Math.min(asp * 0.34, 0.16) * (sp.category === 'turtle' ? 1.6 : 1), g = reliefGeo(out, 1, asp, thick, 36, true);
        r.front = keep(g.front); r.back = keep(g.back);
      }
      fishTex.set(sp.id, r); return r;
    };
    // a soft dark patch on the floor under each fish, fainter the higher it swims
    const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
      const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(0,0,0,0.9)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return keep(texOf(c)); })();
    const blobGeo = keep(new THREE.PlaneGeometry(1, 0.42)); blobGeo.rotateX(-Math.PI / 2);
    let solidBoxes = null;   // stones and wood as the swimmers see them, measured again after a piece is moved
    const swim = SJ.View3dSwim ? SJ.View3dSwim.make({ W, D, H, surfY, floorAt, solids: () => {
      if (!solidBoxes) { const bb = new THREE.Box3(); solidBoxes = moveCards.filter(c => c.solid && !c.top).map(c => { bb.setFromObject(c.grp);
        return { x: (bb.min.x + bb.max.x) / 2, z: (bb.min.z + bb.max.z) / 2, rx: (bb.max.x - bb.min.x) / 2 * 0.8, rz: (bb.max.z - bb.min.z) / 2, top: bb.max.y - (bb.max.y - bb.min.y) * 0.15 }; }); }
      return solidBoxes; } }) : null;
    const syncFish = () => {
      const seen = new Set();
      for (const ent of state.entities || []) {
        const sp = ent.sp; if (!sp) continue;
        seen.add(ent.key);
        if (fish.has(ent.key)) continue;
        const tx = texFor(sp); if (!tx) continue;
        const u = { t: { value: 0 }, amp: { value: 0 } };
        let m, mat;
        if (tx.front) {
          mat = new THREE.MeshLambertMaterial({ map: tx.tex, alphaTest: 0.4, color: new THREE.Color().setScalar(fishLight) });
          mat.onBeforeCompile = (sh) => bend(sh, u);
          m = new THREE.Group(); const a = new THREE.Mesh(tx.front, mat), b2 = new THREE.Mesh(tx.back, mat); a.castShadow = true; m.add(a); m.add(b2);
        } else {
          mat = new THREE.MeshBasicMaterial({ map: tx.tex, alphaTest: 0.4, side: THREE.DoubleSide, color: new THREE.Color().setScalar(0.6 + bright * 0.4) });
          mat.onBeforeCompile = (sh) => bend(sh, u);
          m = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, tx.asp, 16, 1)), mat);
        }
        root.add(m);
        const bm = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2 });
        const blob = new THREE.Mesh(blobGeo, bm); root.add(blob);
        const seed = hash(ent.key);
        m.rotation.order = 'YXZ';
        fish.set(ent.key, { m, mat, u, seed, blob, bm, face: (ent.facing || 1) < 0 ? -1 : 1, z: (seed - 0.5) * D * 0.7, vx: 0, vz: 0, lean: 0, side: seed < 0.5 ? -1 : 1, flat: !tx.front, ent });
        if (swim && !ent.habit) { const dm = SJ.getTankDims(); swim.add(fish.get(ent.key), ((ent.nx + (ent.jx || 0)) - 0.5) * dm.w, (1 - ent.ny) * dm.h, (seed - 0.5) * D * 0.7); }
      }
      for (const [k, f] of fish) if (!seen.has(k)) { root.remove(f.m); root.remove(f.blob); f.mat.dispose(); f.bm.dispose(); fish.delete(k); }
    };
    syncFish();

    // bubbles from the air stone
    // small stones scattered in loose groups over the open floor, and fine particles hanging in the water
    const subId = (SJ.getSubstrate().id || '');
    if (subId !== 'bare') {
      const rnd = SJ.seededRandom ? SJ.seededRandom(Math.floor(hash(subId + W + 'x' + D) * 1e6) + 3) : Math.random;
      const soil = /soil|akadama/.test(subId), n = lowEnd ? 12 : soil ? 18 : 34, pg = new THREE.IcosahedronGeometry(1, 1), pa = pg.attributes.position;
      for (let i = 0; i < pa.count; i++) { const k = 0.82 + 0.36 * hash('pb' + Math.round(pa.getX(i) * 50) + '_' + Math.round(pa.getY(i) * 50) + '_' + Math.round(pa.getZ(i) * 50)); pa.setXYZ(i, pa.getX(i) * k, pa.getY(i) * k, pa.getZ(i) * k); }
      pg.computeVertexNormals(); keep(pg);
      const peb = new THREE.InstancedMesh(pg, keep(new THREE.MeshLambertMaterial({ flatShading: false })), n), mt = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
      const base = new THREE.Color(SJ.getSubstrate().color || '#7a6a55'), tones = ['#8a8580', '#6b6660', '#a39a8c', '#57534e', '#b8ad9c'];
      let cxp = 0, czp = 0, k = 0, used = 0;
      for (let tries = 0; used < n && tries < n * 6; tries++) {
        if (k <= 0) { cxp = (rnd() - 0.5) * W * 0.84; czp = (rnd() - 0.5) * D * 0.84; k = 2 + Math.floor(rnd() * 4); }
        k--; const x = clamp(cxp + (rnd() - 0.5) * 7, -W / 2 + 1.5, W / 2 - 1.5), z = clamp(czp + (rnd() - 0.5) * 6, -D / 2 + 1.5, D / 2 - 1.5), r = (soil ? 0.25 : 0.3) + rnd() * rnd() * (soil ? 0.6 : 1.0);
        if (moveCards.some(c => c.solid && !c.top && Math.abs(c.grp.position.x + c.cx - x) < c.w * 0.5 + r && Math.abs(c.grp.position.z - z) < 4)) continue;
        e.set(rnd() * 0.5, rnd() * 6.28, rnd() * 0.5); q.setFromEuler(e); v.set(x, floorAt(x, z) + r * 0.18, z); sc.set(r * (1.1 + rnd() * 0.5), r * (0.5 + rnd() * 0.25), r);
        peb.setMatrixAt(used, mt.compose(v, q, sc)); peb.setColorAt(used, new THREE.Color(tones[(rnd() * tones.length) | 0]).lerp(base, 0.6).multiplyScalar(0.85 + rnd() * 0.3)); used++;
      }
      peb.count = used; peb.instanceMatrix.needsUpdate = true; if (peb.instanceColor) peb.instanceColor.needsUpdate = true; peb.receiveShadow = true; peb.castShadow = !lowEnd; root.add(peb);
    }
    let motes = null;
    { const n = lowEnd ? 50 : 160, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = (hash('mx' + i) - 0.5) * W * 0.94; pos[i * 3 + 1] = 1.5 + hash('my' + i) * (surfY - 2.5); pos[i * 3 + 2] = (hash('mz' + i) - 0.5) * D * 0.9; }
      const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 1, 16, 16, 15); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
      motes = new THREE.Points(g, keep(new THREE.PointsMaterial({ map: keep(texOf(c)), size: 0.32, transparent: true, depthWrite: false, opacity: 0.38, color: 0xdfeee6 }))); root.add(motes); }
    let bubbles = null;
    if (state.airPumpId && state.airPumpId !== 'none') {
      const n = 90, g = keep(new THREE.BufferGeometry()), p = new Float32Array(n * 3), sp = [];
      for (let i = 0; i < n; i++) { p[i * 3] = -W * 0.38 + (Math.random() - 0.5) * 2; p[i * 3 + 1] = Math.random() * surfY; p[i * 3 + 2] = -D * 0.3 + (Math.random() - 0.5) * 2; sp.push(4 + Math.random() * 6); }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      const c = document.createElement('canvas'); c.width = c.height = 32; const cg = c.getContext('2d');
      cg.strokeStyle = 'rgba(230,248,255,0.95)'; cg.lineWidth = 3; cg.beginPath(); cg.arc(16, 16, 12, 0, 6.3); cg.stroke(); cg.fillStyle = 'rgba(255,255,255,0.9)'; cg.beginPath(); cg.arc(11, 11, 3, 0, 6.3); cg.fill();
      bubbles = new THREE.Points(g, keep(new THREE.PointsMaterial({ map: keep(texOf(c)), size: 0.9, transparent: true, depthWrite: false })));
      bubbles.userData.speed = sp; root.add(bubbles);
    }

    // camera: in front of the glass, swings left/right and up/down by drag, zooms by pinch / wheel
    const target = new THREE.Vector3(0, H * 0.48, 0);
    const view = { yaw: 0.32, pitch: 0.08, zoom: 0.92, aYaw: 0.32, aPitch: 0.08, aZoom: 0.92, idle: 0 };
    const fitDist = () => {
      const a = camera.aspect, f = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      return Math.max((W * (a < 1 ? 0.53 : 0.6)) / (f * a), (H * 0.66) / f) + D * 0.5;
    };
    const mirrorClip = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -surfY)];
    const resize = () => {
      const w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight;
      renderer.setSize(w, h, false);
      const db = renderer.getDrawingBufferSize(new THREE.Vector2()); surfU.uRes.value.copy(db);
      if (reflRT) reflRT.setSize(Math.max(4, Math.round(db.x / 2)), Math.max(4, Math.round(db.y / 2))); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
      camera.aspect = w / h; camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(host);
    const pts = new Map(); let pinch0 = 0, zoom0 = 1;
    const el = renderer.domElement; el.style.touchAction = 'none';
    // ✋ arrange mode: drag a plant, stone or piece of wood over the floor (left/right and front/back); saved to the layout
    let editMode = false, drag = null, shadowDirty = false;
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hitP = new THREE.Vector3();
    const toNdc = (e) => { const r = el.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); };
    const pickCard = (e) => {
      toNdc(e);
      const hits = ray.intersectObjects(moveCards.filter(c => c.movable).map(c => c.grp), true);
      for (const h of hits) { let o = h.object; while (o && !o.userData.card) o = o.parent; if (o) return { card: o.userData.card, point: h.point }; }
      return null;
    };
    const floorHit = (e, y) => { toNdc(e); return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y), hitP) ? hitP.clone() : null; };
    const placeCard = (c, x, z) => {
      const g = c.grp, gx = inGlass(x - c.cx, c.ext.x0, c.ext.x1, W), gz = inGlass(z, c.ext.z0, c.ext.z1, D);
      const dy = floorAt(gx + c.cx, gz) - floorAt(g.position.x + c.cx, g.position.z), ddx = gx - g.position.x, ddz = gz - g.position.z;
      for (const f of c.riders || []) f.grp.position.set(inGlass(f.grp.position.x + ddx, f.ext.x0, f.ext.x1, W), f.grp.position.y + dy, inGlass(f.grp.position.z + ddz, f.ext.z0, f.ext.z1, D));   // moss and ferns tied on it come along
      g.position.set(gx, g.position.y + dy, gz); g.userData.conform?.();
      if (c.tp && !c.solid) { root.updateMatrixWorld(true); seatTied(c.tp, H, Math.max(4, D * 0.2)); }
      for (const f of c.riders || []) if (f.blob) f.blob.position.set(f.grp.position.x + f.cx, floorAt(f.grp.position.x + f.cx, f.grp.position.z) + 0.04, f.grp.position.z);
      if (c.blob) c.blob.position.set(gx + c.cx, floorAt(gx + c.cx, gz) + 0.04, gz);
      shadowDirty = true; solidBoxes = null;
    };
    const commitCard = (c) => {
      const o = itemOf(c.uid); if (!o) return;
      o.nx = clamp(c.grp.position.x / W + 0.5, 0.02, 0.98); o.nz = clamp(c.grp.position.z / D + 0.5, 0.03, 0.97);
      for (const f of c.riders || []) { const q = itemOf(f.uid); if (q) { q.nx = clamp(f.grp.position.x / W + 0.5, 0.02, 0.98); q.nz = clamp(f.grp.position.z / D + 0.5, 0.03, 0.97); } }
      try { SJ.historyCheckpoint?.(); } catch (_) {}
    };
    el.addEventListener('pointerdown', (e) => {
      if (editMode && pts.size === 0) {
        const pk = pickCard(e);
        if (pk) {
          const c = pk.card, fy = floorAt(c.grp.position.x + c.cx, c.grp.position.z), fh = floorHit(e, fy);
          if (fh && c.solid) { const sx = c.grp.position.x + c.cx; c.riders = moveCards.filter(k => k.tied && Math.abs(k.grp.position.x + k.cx - sx) < c.w * 0.55 && Math.abs(k.grp.position.z - c.grp.position.z) < 6); }
          if (fh) { el.setPointerCapture(e.pointerId); drag = { id: e.pointerId, c, ox: c.grp.position.x + c.cx - fh.x, oz: c.grp.position.z - fh.z, fy }; if (c.blob) c.blob.material.opacity = 0.85; view.idle = 0; return; }
        }
      }
      el.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); zoom0 = view.zoom; } view.idle = 0; });
    el.addEventListener('pointermove', (e) => {
      if (drag && e.pointerId === drag.id) { const fh = floorHit(e, drag.fy); if (fh) placeCard(drag.c, fh.x + drag.ox, fh.z + drag.oz); view.idle = 0; return; }
      const p = pts.get(e.pointerId); if (!p) return;
      if (pts.size === 2) { p.x = e.clientX; p.y = e.clientY; const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) view.zoom = clamp(zoom0 * pinch0 / d, 0.55, 1.5); return; }
      view.yaw = clamp(view.yaw - (e.clientX - p.x) * 0.005, -0.95, 0.95);
      view.pitch = clamp(view.pitch + (e.clientY - p.y) * 0.004, -0.2, 0.42);
      p.x = e.clientX; p.y = e.clientY; view.idle = 0;
    });
    const up = (e) => {
      if (drag && e.pointerId === drag.id) { if (drag.c.blob) drag.c.blob.material.opacity = drag.c.blob.userData.op; commitCard(drag.c); drag = null; return; }
      pts.delete(e.pointerId); pinch0 = 0;
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', (e) => { e.preventDefault(); view.zoom = clamp(view.zoom * (1 + Math.sign(e.deltaY) * 0.08), 0.55, 1.5); view.idle = 0; }, { passive: false });

    let raf = 0, last = performance.now(), t = 0, frames = 0, slow = 0;
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      const raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now; t += Math.min(0.25, raw); uTime.value = t; frames++;   // water keeps real time even when frames are slow
      // a slow phone gets a lighter picture instead of a stutter
      if (frames > 10 && frames <= 130) { slow += raw > 0.042 ? 1 : 0; if (frames === 130 && slow > 70 && pixRatio > 1) { pixRatio = 1; renderer.setPixelRatio(1); resize(); } }
      view.idle += dt;
      if (view.idle > 4 && !editMode) view.yaw = Math.sin(t * 0.12) * 0.4;   // left alone: a slow walk past the glass
      view.aYaw += (view.yaw - view.aYaw) * Math.min(1, dt * 4); view.aPitch += (view.pitch - view.aPitch) * Math.min(1, dt * 4); view.aZoom += (view.zoom - view.aZoom) * Math.min(1, dt * 5);
      const dist = fitDist() * view.aZoom;
      camera.position.set(target.x + Math.sin(view.aYaw) * Math.cos(view.aPitch) * dist, target.y + Math.sin(view.aPitch) * dist, target.z + Math.cos(view.aYaw) * Math.cos(view.aPitch) * dist);
      camera.lookAt(target);
      // cards turn a little toward the viewer so they never show as a thin edge
      for (const c of cards) { c.grp.rotation.y = view.aYaw * c.turn; if (c.sway) c.grp.rotation.z = c.rz + Math.sin(t * 0.9 + c.ph) * c.sway; }
      for (const s of shafts) s.rotation.z = s.userData.rz + Math.sin(t * 0.25 + s.userData.ph) * 0.06;
      if (frames % 30 === 0) syncFish();
      const dims2 = SJ.getTankDims();
      const feeding = (state.pellets || []).length > 0;
      if (swim) swim.begin(fish.values(), dt);
      for (const f of fish.values()) {
        const e = f.ent, sp = e.sp;
        const age = SJ.fishAgeOf ? SJ.fishAgeOf(e.key, 0) : null;
        const len = Math.max(1.2, (sp.sizeCm || 4) * (SJ.fishSizeFrac ? SJ.fishSizeFrac(sp, age) : 1));
        const x = ((e.nx + (e.jx || 0)) - 0.5) * dims2.w, y = (1 - e.ny) * dims2.h;
        if (f.sw && e.habit) f.sw = null;
        if (f.sw) {   // open-water swimmers: their own path in three dimensions
          swim.step(f, dt, x, y, len, { lit, feeding, sick: state.fishSick?.[e.key]?.sev || 0 });
          const s = f.sw, vy = s.yaw - (f.flat ? 0.35 : 0.15) * Math.sin(2 * s.yaw);   // a flat body passes quickly through edge-on
          f.z = s.z; f.m.position.set(s.x, s.y, s.z); f.m.scale.set(len, len, len);
          f.m.rotation.set(s.roll, vy + view.aYaw * 0.3 * Math.cos(s.yaw), s.pitch);
          f.u.t.value += Math.min(0.25, raw) * (5 + s.moving * 8 + s.kick * 8);
          f.u.amp.value = 0.04 + s.moving * 0.06 + s.kick * 0.07;
          const fy2 = floorAt(s.x, s.z), hg = Math.max(0, s.y - fy2);
          f.blob.position.set(s.x, fy2 + 0.06, s.z); f.blob.scale.setScalar(len * (1 + hg / H * 0.8));
          f.bm.opacity = (lit ? 0.42 : 0.22) * clamp(1 - hg / (H * 0.75), 0, 1);
          continue;
        }
        // depth: shoaling kinds travel front to back together, each keeping its own place in the group; loners roam on
        // their own with an occasional dash; bottom dwellers keep to their spot
        let zt;
        if (e.habit) zt = (f.seed - 0.5) * D * 0.6;
        else if (sp.schooling) { const g = hash(sp.id); zt = (Math.sin(t * (0.16 + g * 0.08) + g * 30) * 0.3 + Math.sin(t * 0.41 + g * 12) * 0.08) * D + (f.seed - 0.5) * D * 0.26 + Math.sin(t * 0.7 + f.seed * 40) * D * 0.03; }
        else zt = (Math.sin(t * (0.11 + f.seed * 0.1) + f.seed * 20) * 0.3 + Math.pow(Math.sin(t * 0.23 + f.seed * 50), 5) * 0.14) * D;
        const zLim = Math.max(0, D / 2 - 1.2 - len * 0.35); zt = clamp(zt, -zLim, zLim);
        const pz = f.z; f.z += (zt - f.z) * Math.min(1, dt * 1.1);
        const want = (e.facing || 1) < 0 ? -1 : 1; f.face += (want - f.face) * Math.min(1, dt * 3.2);
        const px = f.m.position.x, idt = 1 / Math.max(0.01, dt), vx = (x - px) * idt, vz = (f.z - pz) * idt;
        f.vx += (vx - f.vx) * Math.min(1, dt * 4); f.vz += (vz - f.vz) * Math.min(1, dt * 3);
        const spd = Math.hypot(f.vx, f.vz), moving = Math.min(1, spd / (len * 2 + 1));
        // the body points where it is going: it angles toward the front or back as it travels in depth, and comes round
        // in an arc when it turns instead of flipping
        const lean = clamp(Math.atan2(f.vz, Math.abs(f.vx) + len * 0.6), -0.6, 0.6);
        f.lean += (lean - f.lean) * Math.min(1, dt * 3);
        const turning = 1 - Math.abs(f.face), yaw = (1 - f.face) * 0.5 * Math.PI * f.side - f.lean * (f.face < 0 ? -1 : 1);
        f.m.position.set(x, y + Math.sin(t * 1.3 + f.seed * 30) * len * 0.03, f.z);
        f.m.scale.set(len, len, len);
        f.m.rotation.set(f.lean * 0.25 * turning, yaw + view.aYaw * 0.3 * f.face, -(e.tilt || 0) * 0.6 * f.face);
        f.u.t.value += Math.min(0.25, raw) * (5 + moving * 9 + turning * 6);
        f.u.amp.value = 0.045 + moving * 0.085 + turning * 0.06;
        const fy = floorAt(x, f.z), hgt = Math.max(0, y - fy);
        f.blob.position.set(x, fy + 0.06, f.z); f.blob.scale.setScalar(len * (1 + hgt / H * 0.8));
        f.bm.opacity = (lit ? 0.42 : 0.22) * clamp(1 - hgt / (H * 0.75), 0, 1);
      }
      if (motes) motes.position.set(Math.sin(t * 0.045) * 1.6, Math.sin(t * 0.07 + 1) * 0.7, Math.sin(t * 0.038 + 2) * 1.1);
      if (bubbles) {
        const p = bubbles.geometry.attributes.position, sp = bubbles.userData.speed;
        for (let i = 0; i < sp.length; i++) { let y = p.getY(i) + sp[i] * dt; let x = p.getX(i) + Math.sin(t * 3 + i) * 0.02; if (y > surfY) { y = floorAt(-W * 0.38, -D * 0.3) + 0.5; } p.setY(i, y); p.setX(i, x); }
        p.needsUpdate = true;
      }
      scene.fog = scene.fog || new THREE.Fog(waterCol, 1, 2);
      scene.fog.near = dist - D * 0.4; scene.fog.far = dist + D * 2.6;
      if (reflRT && camera.position.y < surfY) {
        // mirror pass: flip the tank about the surface, keep only what lies under the water, draw it small
        const hid = []; root.traverse(o => { if (o.userData.out && o.visible) { o.visible = false; hid.push(o); } });
        root.scale.y = -1; root.position.y = 2 * surfY; root.updateMatrixWorld(true);
        renderer.clippingPlanes = mirrorClip; renderer.setRenderTarget(reflRT); renderer.render(scene, camera);
        renderer.setRenderTarget(null); renderer.clippingPlanes = [];
        root.scale.y = 1; root.position.y = 0; root.updateMatrixWorld(true);
        hid.forEach(o => { o.visible = true; });
      }
      if (lowEnd ? (frames < 3 || shadowDirty) : frames % 2 === 0) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(loop);
    return {
      setEdit(on) { editMode = !!on; },
      edgeCheck() {   // test hook: push each piece into the corners and count leaves outside the glass
        let bad = 0, n = 0; const bb = new THREE.Box3();
        for (const c of moveCards.filter(k => k.movable)) for (const [x, z] of [[-W, -D], [W, D], [-W, D], [W, -D]]) {
          placeCard(c, x, z); c.grp.updateMatrixWorld(true); bb.setFromObject(c.grp); n++;
          if (bb.min.x < -W / 2 - 0.05 || bb.max.x > W / 2 + 0.05 || bb.min.z < -D / 2 - 0.05 || bb.max.z > D / 2 + 0.05) bad++;
        }
        return { n, bad };
      },
      moveTest(uid, x, z) { const c = moveCards.find(k => k.uid === uid); if (!c) return false; placeCard(c, x, z); commitCard(c); return true; },
      dbg: () => moveCards.map(c => { const it = cap.items.find(q => q.uid === c.uid), bb = new THREE.Box3().setFromObject(c.grp), r = (v) => Math.round(v * 10) / 10; return { id: it?.id, tied: c.tied, on: !!c.tp?.on, solid: c.solid, drawn: c.drawn, top: c.top, float: !!it?.float, fl: it?.zone === 'fl', py: r(c.grp.position.y), pos: [r(c.grp.position.x), r(c.grp.position.y), r(c.grp.position.z)], min: [r(bb.min.x), r(bb.min.y), r(bb.min.z)], max: [r(bb.max.x), r(bb.max.y), r(bb.max.z)], floor: r(floorAt(c.grp.position.x + c.cx, c.grp.position.z)) }; }),
      fishDbg: () => [...fish.values()].map(f => ({ id: f.ent.sp.id, own: !!f.sw, speed: f.sw ? Math.hypot(f.sw.vx, f.sw.vy, f.sw.vz) : 0, x: f.m.position.x, y: f.m.position.y, z: f.m.position.z, yaw: f.m.rotation.y, lean: f.lean, face: f.face })),
      stats: () => ({ real: REAL, models: models.size, movable: moveCards.filter(c => c.movable).length, plantMats: plantMats.size, leaf3d, cards: cards.length, fish: fish.size, frames, W, D, H, pixRatio, lowEnd }),
      dispose() {
        cancelAnimationFrame(raf); ro.disconnect();
        for (const f of fish.values()) { f.mat.dispose(); f.bm.dispose(); }
        disposables.forEach(o => { try { o.dispose(); } catch (_) {} });
        renderer.dispose(); renderer.forceContextLoss?.(); el.remove();
      }
    };
  }

  function webgl2() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (_) { return false; } }

  async function open3D() {
    if (live) return;
    if (!webgl2()) { SJ.showToast?.(L('이 기기·브라우저는 3D(WebGL 2)를 지원하지 않아요', 'This device or browser does not support 3D (WebGL 2)', 'この端末・ブラウザは3D（WebGL 2）に対応していません'), 'warn'); return; }
    const ov = document.createElement('div');
    ov.id = 'view3d'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', L('3D로 보기', '3D view', '3Dで見る'));
    ov.innerHTML = `<div class="v3-stage"></div>
      <div class="v3-top"><b>🧊 ${L('3D로 보기', '3D view', '3Dで見る')} <small>${L('미리보기', 'preview', 'プレビュー')}</small></b><span class="v3-btns"><button type="button" class="v3-move" aria-pressed="false">${L('✋ 배치', '✋ Arrange', '✋ 配置')}</button><button type="button" class="v3-look">${getLook() === 'real' ? L('🎨 일러스트로', '🎨 Drawn', '🎨 イラスト') : L('📷 실사로', '📷 Photo', '📷 実写')}</button><button type="button" class="v3-close" aria-label="${L('닫기', 'Close', '閉じる')}">✕</button></span></div>
      <div class="v3-hint">${L('끌어서 돌려 보기 · 두 손가락으로 확대', 'Drag to look around · pinch to zoom', 'ドラッグで回転 · ピンチで拡大')}</div>
      <div class="v3-load">${L('3D 어항을 준비하고 있어요…', 'Building your tank in 3D…', '3D水槽を準備しています…')}</div>`;
    document.body.appendChild(ov); document.body.classList.add('v3-open');
    const close = () => { SJ._view3dOn = false; if (live?.dispose) live.dispose(); live = null; ov.remove(); document.body.classList.remove('v3-open'); document.removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    ov.querySelector('.v3-close').addEventListener('click', close);
    ov.querySelector('.v3-move').addEventListener('click', (e) => {
      const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', on ? 'true' : 'false'); live?.setEdit?.(on);
      const hint = ov.querySelector('.v3-hint');
      if (hint) { hint.textContent = on ? L('수초·유목·돌을 끌어서 앞뒤·좌우로 옮기세요 · 빈 곳을 끌면 회전', 'Drag plants, wood or stones to move them (front/back too) · drag empty water to turn', '水草・流木・石をドラッグして前後左右に移動 · 何もない所をドラッグで回転') : L('끌어서 돌려 보기 · 두 손가락으로 확대', 'Drag to look around · pinch to zoom', 'ドラッグで回転 · ピンチで拡大'); hint.classList.remove('fade'); if (!on) setTimeout(() => hint.classList.add('fade'), 3500); }
    });
    ov.querySelector('.v3-look').addEventListener('click', () => {
      try { localStorage.setItem(LOOK_KEY, getLook() === 'real' ? 'illust' : 'real'); } catch (_) {}
      close(); setTimeout(open3D, 0);
    });
    document.addEventListener('keydown', onKey);
    live = { dispose: null };
    try {
      if (!THREE) THREE = await import(new URL('app/vendor/three.module.min.js', document.baseURI).href);
      if (!live) return;   // closed while loading
      await new Promise(r => requestAnimationFrame(r));
      REAL = getLook() === 'real' && !!SJ.REAL_PLANTS;
      const cap = capture();
      const [pics, models] = await Promise.all([preloadReal(cap), preloadModels(cap)]);
      if (!live) return;
      const v = build(ov.querySelector('.v3-stage'), pics, cap, models);
      live = v; SJ._view3d = v; SJ._view3dOn = true;
      ov.querySelector('.v3-load').remove();
      setTimeout(() => ov.querySelector('.v3-hint')?.classList.add('fade'), 3500);
      window.sjTrack?.('view_3d', {});
    } catch (e) {
      console.warn(e);
      SJ.showToast?.(L('3D 화면을 열지 못했어요', 'Could not open the 3D view', '3D表示を開けませんでした'), 'warn');
      close();
    }
  }

  SJ.open3D = open3D;
})(window.__SJ);
