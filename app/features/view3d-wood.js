// app/features/view3d-wood.js — 🪵 stones and wood with a body of their own for the 3D view (photo look):
// which scanned models stand in for which stones, and driftwood grown by code (trunks, branches, roots, bark).
// Loaded with the 3D view; view3d.js hands it Three.js once that has loaded.
(function (SJ) {
  'use strict';
  let THREE = null;
  // true 3D stones and wood for the photo look: scanned models (Poly Haven, CC0), slimmed down for phones.
  // One scan serves several stone kinds, recoloured (sat = how much of the scan's own colour is kept, tint = multiplied in)
  const MODELS3D = {
    st_seiryu: { m: 'img/models/ph_rock_07.glb', sat: 0.12, tint: [2.6, 2.49, 1.87] },
    st_mountain: { m: 'img/models/ph_namaqualand_boulder_05.glb', sat: 0.12, tint: [0.58, 0.51, 0.31] },
    st_river: { m: 'img/models/ph_rock_07.glb', sat: 0.25, tint: [1.65, 1.77, 1.25] },
    st_slate: { m: 'img/models/ph_rock_09.glb', sat: 0.25, tint: [1.17, 2.09, 1.52] },
    st_ohko: { m: 'img/models/ph_stone_01.glb', sat: 0.9, tint: [1.74, 1.82, 0.73] },
    st_lava: { m: 'img/models/ph_stone_01.glb', sat: 0.45, tint: [1.73, 0.57, 0.24] },
    st_white: { m: 'img/models/ph_namaqualand_boulder_05.glb', sat: 0.08, tint: [2.03, 2.03, 1.63] },
    bio_twigs: { m: 'img/models/ph_dry_branches_medium_01.glb', sat: 0.6, tint: [1.15, 0.9, 0.7], wood: true }
  };
  // driftwood kinds with no fitting free scan are grown here instead: tapered, wandering branches (all our own code)
  const PROC_WOOD = {
    dw_redmoor: { sat: 1, tint: [0.62, 0.24, 0.11], stems: 4, depth: 3, r0: 0.035, spread: 0.75, wig: 0.16, kids: [2, 3], up: 0.85 },
    dw_manzanita: { sat: 1, tint: [0.6, 0.23, 0.1], stems: 3, depth: 3, r0: 0.045, spread: 0.8, wig: 0.12, kids: [1, 3], up: 0.8, smooth: true },
    // shaped after the planner's photos: a root is a gnarled crown with a tangle of forking roots below and bare limbs above,
    // mangrove wood a thick sawn-off stump of fused stems on flaring roots, a log a hollow trunk lying on its side
    dw_root: { sat: 1, tint: [0.52, 0.22, 0.1], tangle: true, r0: 0.05 },
    dw_mangrove: { sat: 1, tint: [0.53, 0.22, 0.1], stump: true, r0: 0.07 },
    dw_log: { make: 'hollowLog' },
    dw_branch: { sat: 1, tint: [0.76, 0.3, 0.11], stems: 2, depth: 3, r0: 0.05, spread: 0.5, wig: 0.14, kids: [2, 3], up: 1 },
    dw_arch: { sat: 1, tint: [0.72, 0.29, 0.13], arch: true, r0: 0.075, wig: 0.08 },
    dw_bonsai: { sat: 1, tint: [0.5, 0.31, 0.16], bonsai: true, r0: 0.075, wig: 0.1 },
    dw_cholla: { sat: 1, tint: [1, 0.63, 0.3], cholla: true, wood: true },
    dc_moss_ball: { make: 'mossBall' }, dc_shrimp_tube: { make: 'shrimpTube' }, dc_pleco_cave: { make: 'plecoCave' }, dc_ruin_arch: { make: 'ruinArch' },
    bio_coconut: { make: 'coconut' }, bio_bamboo: { make: 'bamboo' }, bio_reed: { make: 'reed' }, bio_roots: { make: 'roots' },
    bio_gravel_pile: { make: 'gravelPile' }, bio_pebbles: { make: 'pebbles' }, bio_alder_cones: { make: 'cones' }, bio_seed_pods: { make: 'pods' },
    bio_rock_pile: { make: 'boulders' }, bio_cobble: { make: 'cobbles' }, bio_catappa: { make: 'catappa' }, bio_leaf_litter: { make: 'litter' }, tt_hide: { make: 'hide' }
  };
  // real leaves photographed flat (three to a sheet, base left / tip right) and assembled into whole plants;
  // floating plants seen from above; moss and carpet as real surface textures
  const LF = (n) => `img/leaf/${n}.webp`;
  const swapIn = (t, name) => { if (typeof Image === 'undefined') return; const im = new Image(); im.onload = () => { t.dispose(); t.source = new THREE.Source(im); t.needsUpdate = true; }; im.src = new URL(LF(name), document.baseURI).href; };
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
    for (let i = 0; i < n; i++) for (let j = 0; j < radial; j++) { const a = i * (radial + 1) + j, b = a + radial + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }   // faces turned outward: the other way round, only the far inner wall of a limb is drawn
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
      MAKERS._smooth(g); return g; },
    /* the ball's corners are stored once per face: their normals are averaged, so the light runs over the stone without showing its faces */
    _smooth(g) { g.computeVertexNormals(); const pa = g.attributes.position, na = g.attributes.normal, at = new Map(), key = i => Math.round(pa.getX(i) * 1e4) + '_' + Math.round(pa.getY(i) * 1e4) + '_' + Math.round(pa.getZ(i) * 1e4);
      for (let i = 0; i < pa.count; i++) { const k = key(i), s = at.get(k) || [0, 0, 0]; s[0] += na.getX(i); s[1] += na.getY(i); s[2] += na.getZ(i); at.set(k, s); }
      for (let i = 0; i < pa.count; i++) { const s = at.get(key(i)), l = Math.hypot(s[0], s[1], s[2]) || 1; na.setXYZ(i, s[0] / l, s[1] / l, s[2] / l); } },
    _scatter(grp, rnd, n, geo, mats, size, flat) { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, mats[Math.floor(rnd() * mats.length)]), r = size * (0.6 + rnd() * 0.8), a = rnd() * 6.3, d = Math.sqrt(rnd()) * 0.46;
      m.scale.set(r * (0.8 + rnd() * 0.5), r * flat * (0.7 + rnd() * 0.5), r * (0.8 + rnd() * 0.5)); m.position.set(Math.cos(a) * d, r * flat * 0.6, Math.sin(a) * d * 0.6); m.rotation.y = rnd() * 6.3; grp.add(m); } },
    mossBall(grp, rnd, low) { const m = new THREE.Mesh(MAKERS._lump(low ? 2 : 3, 0.05, 9), MAKERS._mat(mossOf(), 0xffffff)); m.scale.set(0.5, 0.47, 0.5); m.position.y = 0.45; grp.add(m); },
    shrimpTube(grp, rnd, low) { const mat = MAKERS._mat(speckTex('clay', '#b0603f', ['#9a4f33', '#c47a55', '#8a452c'], 500), 0xffffff, { side: THREE.DoubleSide }), geo = new THREE.CylinderGeometry(0.16, 0.16, 0.55, low ? 10 : 16, 1, true); geo.rotateX(Math.PI / 2);
      [[-0.17, 0.16], [0.17, 0.16], [0, 0.44]].forEach(([x, y]) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, 0); grp.add(m); const inner = new THREE.Mesh(geo, mat); inner.scale.set(0.82, 0.82, 1); inner.position.set(x, y, 0); grp.add(inner); }); },
    plecoCave(grp, rnd, low) { const mat = MAKERS._mat(speckTex('slate', '#4a4744', ['#3a3836', '#5c5955', '#2e2c2b'], 600), 0xffffff, { side: THREE.DoubleSide }), geo = new THREE.CylinderGeometry(0.2, 0.17, 0.9, low ? 10 : 16, 1, true); geo.rotateZ(Math.PI / 2);
      const m = new THREE.Mesh(geo, mat); m.scale.set(1, 0.8, 1.1); m.position.y = 0.16; grp.add(m);
      const cap = new THREE.Mesh(new THREE.CircleGeometry(0.17, low ? 10 : 16), mat); cap.rotation.y = Math.PI / 2; cap.scale.set(1.1, 0.8, 1); cap.position.set(0.45, 0.16, 0); grp.add(cap); },
    hollowLog(grp, rnd, low) { const seg = low ? 12 : 18, mat = MAKERS._mat(barkOf(false), 0xb07a4a, { side: THREE.DoubleSide }), dark = MAKERS._mat(barkOf(false), 0x4a3324, { side: THREE.DoubleSide });
      const out = new THREE.CylinderGeometry(0.3, 0.33, 1, seg, 3, true); { const pa = out.attributes.position; for (let i = 0; i < pa.count; i++) { const y = pa.getY(i), a = Math.atan2(pa.getZ(i), pa.getX(i)), k = 1 + 0.06 * Math.sin(a * 3 + y * 4) + 0.03 * Math.sin(a * 7); pa.setX(i, pa.getX(i) * k); pa.setZ(i, pa.getZ(i) * k * 0.9); } out.computeVertexNormals(); } out.rotateZ(Math.PI / 2);
      const m = new THREE.Mesh(out, mat); m.position.y = 0.3; grp.add(m);
      const inn = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.98, seg, 1, true).rotateZ(Math.PI / 2), dark); inn.position.y = 0.3; grp.add(inn);
      for (const sx of [-1, 1]) { const ring = new THREE.Mesh(new THREE.RingGeometry(0.24, sx < 0 ? 0.3 : 0.33, seg), MAKERS._mat(barkOf(true), 0xd9b48a, { side: THREE.DoubleSide })); ring.rotation.y = Math.PI / 2; ring.scale.set(0.9, 1, 1); ring.position.set(sx * 0.5, 0.3, 0); grp.add(ring); }
      const stub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.16, 8), mat); stub.position.set(0.12, 0.62, 0.05); stub.rotation.z = -0.3; grp.add(stub); },
    // half a hollowed trunk standing over the floor like a tunnel: bark outside, pale sawn ends, the opening toward the viewer
    hide(grp, rnd, low) { const seg = low ? 12 : 20, R = 0.5, r = 0.36, dp = 0.6, half = (rad) => new THREE.CylinderGeometry(rad, rad, dp, seg, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2);
      const og = half(R), pa = og.attributes.position; for (let i = 0; i < pa.count; i++) { const k = 1 + 0.035 * Math.sin(Math.atan2(pa.getY(i), pa.getX(i)) * 9 + pa.getZ(i) * 5); pa.setX(i, pa.getX(i) * k); pa.setY(i, pa.getY(i) * k); } og.computeVertexNormals();
      grp.add(new THREE.Mesh(og, MAKERS._mat(barkOf(false), 0x8a6a4c, { side: THREE.DoubleSide })), new THREE.Mesh(half(r), MAKERS._mat(barkOf(false), 0x5a412d, { side: THREE.DoubleSide })));
      for (const z of [-1, 1]) { const m = new THREE.Mesh(new THREE.RingGeometry(r, R, seg, 1, 0, Math.PI), MAKERS._mat(barkOf(true), 0xd2a673, { side: THREE.DoubleSide })); m.position.z = z * dp / 2; grp.add(m); } },
    coconut(grp, rnd, low) { const mat = MAKERS._mat(barkOf(false), 0x6b4a32, { side: THREE.DoubleSide }), geo = new THREE.SphereGeometry(0.5, low ? 12 : 18, low ? 6 : 9, 0, Math.PI * 2, 0, Math.PI * 0.5);
      const m = new THREE.Mesh(geo, mat); m.scale.set(1, 0.85, 0.9); m.rotation.x = -0.28; m.position.y = 0.04; grp.add(m); },
    ruinArch(grp, rnd, low) { const mat = MAKERS._mat(speckTex('sand', '#b9a988', ['#a39374', '#cdbf9f', '#8d7f63', '#7d8a5a'], 700), 0xffffff);
      [-0.36, 0.36].forEach(x => { for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.2 - k * 0.008, 0.2, 0.2), mat); b.position.set(x + (rnd() - 0.5) * 0.02, 0.1 + k * 0.2, (rnd() - 0.5) * 0.02); b.rotation.y = (rnd() - 0.5) * 0.15; grp.add(b); } });
      for (let k = 0; k < 7; k++) { const a = Math.PI * (k + 0.5) / 7, b = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.16, 0.2), mat); b.position.set(-Math.cos(a) * 0.36, 0.8 + Math.sin(a) * 0.26, 0); b.rotation.z = a - Math.PI / 2; grp.add(b); } },
    // both are close bundles of upright canes, as tall as the drawing and hardly wider than it
    bamboo(grp, rnd, low) { const seg = low ? 6 : 10, dry = MAKERS._mat(speckTex('bamboo', '#b9a35e', ['#a8924f', '#c9b673', '#93803f'], 250), 0xffffff), green = MAKERS._mat(speckTex('bamboog', '#9aa060', ['#868d4e', '#b0b378', '#a99a5a'], 250), 0xffffff), n = 5;
      for (let i = 0; i < n; i++) { const mat = i % 2 ? dry : green, h = 0.9 + rnd() * 0.12, r = 0.021 + rnd() * 0.004, x = (i - (n - 1) / 2) * 0.047 + (rnd() - 0.5) * 0.008, z = (i % 2 ? 0.028 : -0.022) + (rnd() - 0.5) * 0.016, lean = (rnd() - 0.5) * 0.03;
        const st = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r, h, seg), mat); st.position.set(x + lean * h / 2, h / 2, z); st.rotation.z = -lean; grp.add(st);
        const k0 = rnd() * 0.12; for (let k = 0; k < 4; k++) { const y = h * (0.1 + k0 + k * 0.235); if (y > h - 0.03) continue; const ring = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.14, r * 1.14, 0.009, seg), mat); ring.position.set(x + lean * y, y, z); ring.rotation.z = -lean; grp.add(ring); } } },
    reed(grp, rnd, low) { const mat = MAKERS._mat(speckTex('reed', '#b5945c', ['#9c7f4c', '#c8a874'], 200), 0xffffff), V = (x, y, z) => new THREE.Vector3(x, y, z), n = 9;
      for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n - 0.5) * 0.2, z = (rnd() - 0.5) * 0.11, h = 0.78 + rnd() * 0.24, lx = (rnd() - 0.5) * 0.045, r = 0.011 + rnd() * 0.004;
        grp.add(taperTube([V(x, 0, z), V(x + lx * 0.3, h * 0.4, z), V(x + lx * 0.7, h * 0.75, z + (rnd() - 0.5) * 0.02), V(x + lx, h, z)], r, r * 0.75, low ? 5 : 7, mat));
        for (let k = 1; k < 4; k++) { const y = h * (k * 0.26 + rnd() * 0.06), j = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.2, r * 1.2, 0.008, low ? 5 : 7), mat); j.position.set(x + lx * 0.8 * (y / h), y, z); grp.add(j); } } },
    roots(grp, rnd, low) { const mat = MAKERS._mat(barkOf(false), 0x7a5a42), V = (x, y, z) => new THREE.Vector3(x, y, z);
      for (let i = 0; i < 8; i++) { const a = rnd() * 6.3, reach = 0.2 + rnd() * 0.3, top = 0.75 + rnd() * 0.3, pts = [];
        for (let j = 0; j <= 5; j++) { const t = j / 5; pts.push(V(Math.cos(a) * reach * t + (rnd() - 0.5) * 0.05, top * (1 - t) + Math.sin(t * 3.1) * 0.05, Math.sin(a) * reach * t * 0.6 + (rnd() - 0.5) * 0.05)); }
        grp.add(taperTube(pts, 0.03 + rnd() * 0.02, 0.008, low ? 4 : 6, mat)); } },
    gravelPile(grp, rnd, low) { const g = MAKERS._lump(low ? 1 : 2, 0.12, 3), t = speckTex('grav', '#8f8a82', ['#6f6a63', '#a9a49b', '#5a554f'], 400); MAKERS._scatter(grp, rnd, low ? 24 : 46, g, [MAKERS._mat(t, 0xc9c2b8), MAKERS._mat(t, 0x9d968c), MAKERS._mat(t, 0xb39b80)], 0.07, 0.75);
      grp.children.forEach(m => { const d = Math.hypot(m.position.x, m.position.z * 1.6); m.position.y += Math.max(0, 0.22 * (1 - d / 0.46)); }); },
    // a heap of water-worn boulders, as the planner draws it: big rounded stones on the floor, smaller ones resting on and between them
    _heap(grp, rnd, low, rows, tex, cols) { const g = MAKERS._lump(low ? 2 : 3, 0.07, 1.6), mats = cols.map(c => MAKERS._mat(tex, c));
      const put = [];   // every stone is let down until it lies on the floor or on the stones below it
      rows.forEach(([n, y, r, span]) => { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(g, mats[Math.floor(rnd() * mats.length)]), rr = r * (0.8 + rnd() * 0.4);
        m.scale.set(rr * (1 + rnd() * 0.25), rr * (0.72 + rnd() * 0.18), rr * (0.85 + rnd() * 0.25)); m.rotation.set((rnd() - 0.5) * 0.4, rnd() * 6.3, (rnd() - 0.5) * 0.4);
        const x = n === 1 ? (rnd() - 0.5) * 0.12 : ((i + 0.5) / n - 0.5) * span + (rnd() - 0.5) * 0.05, z = (rnd() - 0.5) * (y ? 0.12 : 0.3), hy = m.scale.y; let top = hy * 0.72;   // bedded in a little
        if (y) for (const q of put) { const d = Math.hypot(x - q.x, z - q.z), reach = rr + q.r; if (d < reach) top = Math.max(top, q.y + (q.hy + hy) * Math.sqrt(1 - (d / reach) ** 2) * 0.86); }
        if (y) top = Math.min(top, y + rr * 0.7);   // wedged between its neighbours, not balanced on top of one
        m.position.set(x, top, z); put.push({ x, z, y: top, r: rr, hy }); grp.add(m); } }); },
    boulders(grp, rnd, low) { MAKERS._heap(grp, rnd, low, [[4, 0, 0.17, 0.8], [3, 0.2, 0.14, 0.5], [1, 0.4, 0.13, 0], [5, 0, 0.07, 1]], speckTex('bould', '#a39e95', ['#8a857d', '#b9b4aa', '#77726b'], 500), [0xe2ddd3, 0xb9b2a6, 0xc9b8a2, 0x9f9a93]); },
    cobbles(grp, rnd, low) { MAKERS._heap(grp, rnd, low, [[4, 0, 0.15, 0.78], [2, 0.18, 0.12, 0.36], [4, 0, 0.06, 1]], speckTex('bould', '#a39e95', ['#8a857d', '#b9b4aa', '#77726b'], 500), [0xd6d0c6, 0xa9a39a, 0xbda98f]); },
    pebbles(grp, rnd, low) { const g = MAKERS._lump(low ? 2 : 5, 0.08, 2.5), t = speckTex('peb', '#8d8880', ['#77726b', '#a39e96'], 300); MAKERS._scatter(grp, rnd, low ? 9 : 14, g, [MAKERS._mat(t, 0xd2ccc2), MAKERS._mat(t, 0x8f8b86), MAKERS._mat(t, 0xb59f88)], 0.11, 0.55); },
    cones(grp, rnd, low) { const g = MAKERS._lump(1, 0.22, 7), t = speckTex('cone', '#3d2a1e', ['#2a1c13', '#5a4030'], 400); MAKERS._scatter(grp, rnd, 6, g, [MAKERS._mat(t, 0xffffff)], 0.1, 1.25); },
    pods(grp, rnd, low) { const g = MAKERS._lump(low ? 1 : 3, 0.1, 4), t = speckTex('pod', '#6a4a30', ['#523623', '#86603f'], 300); MAKERS._scatter(grp, rnd, 4, g, [MAKERS._mat(t, 0xffffff)], 0.16, 0.6); grp.children.forEach(m => { m.scale.x *= 1.9; }); },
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
    } else if (P.tangle || P.stump) {
      // limbs that wander, thin out and fork; `low` ones come down to the floor and creep along it
      const cutMat = new THREE.MeshLambertMaterial({ map: barkOf(true), color: 0xc79a6c, side: THREE.DoubleSide }); cutMat.userData.own = true;
      const limb = (pts, r0, r1, sawn) => { grp.add(taperTube(pts, r0, r1, radial, mat));
        if (sawn) { const e = pts[pts.length - 1], d = new THREE.CatmullRomCurve3(pts).getTangentAt(1), c = new THREE.Mesh(new THREE.CircleGeometry(r1 * 0.98, radial + 3), cutMat); c.position.copy(e); c.quaternion.setFromUnitVectors(V(0, 0, 1), d); grp.add(c); } };
      const rootDown = (from, a, reach, r, forks) => {   // out from the wood, over a shoulder, down to the floor and along it
        const pts = [], n = 6, hump = rnd() * 0.07, land = 0.55 + rnd() * 0.35; let wx = 0, wz = 0;
        for (let j = 0; j <= n; j++) { const t = j / n; if (j) { wx += (rnd() - 0.5) * 0.07; wz += (rnd() - 0.5) * 0.09; }
          pts.push(V(from.x + Math.cos(a) * reach * t + wx, Math.max(r * 0.35 * (1 - t), from.y * Math.pow(Math.max(0, 1 - t / land), 1.25) + Math.sin(Math.min(1, t / land) * Math.PI) * hump), from.z + Math.sin(a) * reach * 0.48 * t + wz * 0.8)); }
        limb(pts, r, r * 0.26);
        const c = new THREE.CatmullRomCurve3(pts);
        for (let k = 0; k < forks; k++) { const t = 0.3 + 0.5 * (k + rnd()) / forks, q = c.getPointAt(t); rootDown(q, a + (k % 2 ? 1 : -1) * (0.45 + rnd() * 0.6), reach * (0.3 + rnd() * 0.25), r * (0.62 - 0.3 * t), 0); }
      };
      if (P.tangle) {
        // the crown: a few stout stems twisted together
        for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + rnd() * 0.4, b = a + 1.1; limb([V(Math.cos(a) * 0.19, 0.16, Math.sin(a) * 0.13), V(Math.cos(a) * 0.1, 0.32, Math.sin(a) * 0.08), V(Math.cos(b) * 0.06, 0.47, Math.sin(b) * 0.06), V(Math.cos(b) * 0.1, 0.64, Math.sin(b) * 0.07)], P.r0 * 1.15, P.r0 * 0.85); }
        const nr = lowEnd ? 8 : 12;
        for (let i = 0; i < nr; i++) { const a = i / nr * 6.283 + (rnd() - 0.5) * 0.4, side = Math.abs(Math.cos(a)); rootDown(V(Math.cos(a) * 0.1, 0.2 + rnd() * 0.24, Math.sin(a) * 0.08), a, 0.4 + side * 0.34 + rnd() * 0.14, P.r0 * (0.6 + rnd() * 0.45), lowEnd ? 1 : 2 + Math.floor(rnd() * 2)); }
        for (let i = 0; i < 6; i++) {   // bare limbs above, reaching sideways more than up
          const sx = i % 2 ? 1 : -1, tier = Math.floor(i / 2), d = V(sx * (1 - tier * 0.28), 0.22 + tier * 0.34 + rnd() * 0.2, (rnd() - 0.5) * 0.6), at = V(sx * 0.06, 0.36 + tier * 0.11, (rnd() - 0.5) * 0.08), pts = wander(at, d, 0.62 - tier * 0.08 + rnd() * 0.16, 6, 0.2), r = P.r0 * (0.72 + rnd() * 0.3);
          limb(pts, r, r * 0.42); const c = new THREE.CatmullRomCurve3(pts);
          for (let k = 0; k < (lowEnd ? 1 : 3); k++) { const t = 0.35 + 0.5 * rnd(), q = c.getPointAt(t), tn = c.getTangentAt(t); limb(wander(q, tn.add(V((rnd() - 0.5) * 1.3, (rnd() - 0.35) * 1.1, (rnd() - 0.5) * 1.3)), 0.15 + rnd() * 0.16, 3, 0.2), r * 0.5, r * 0.2); }
        }
      } else {
        // fused stems: each one flares out at the foot, runs up the trunk and leaves it as a short sawn limb
        const n = 8, up = [1.0, 0.72, 0.94, 0.62, 1.04, 0.7, 0.9, 0.56];
        limb([V(0, 0.08, 0), V(0.01, 0.3, 0), V(-0.01, 0.52, 0), V(0, 0.66, 0)], P.r0 * 1.9, P.r0 * 1.5);
        for (let i = 0; i < n; i++) { const a = i / n * 6.283 + (rnd() - 0.5) * 0.35, ca = Math.cos(a), sa = Math.sin(a) * 0.8, h = up[i] * (0.94 + rnd() * 0.12), o = 0.17 + rnd() * 0.13, w = 0.11 + rnd() * 0.02;
          limb([V(ca * 0.27, 0.05, sa * 0.27), V(ca * 0.17, 0.18, sa * 0.17), V(ca * w, 0.38, sa * w), V(ca * (w + 0.01), 0.56, sa * (w + 0.01)), V(ca * (w + o * 0.5), 0.56 + (h - 0.56) * 0.6, sa * (w + o * 0.5)), V(ca * (w + o), h, sa * (w + o))], P.r0 * 1.05, P.r0 * (0.72 + rnd() * 0.25), true);
          rootDown(V(ca * 0.17, 0.17, sa * 0.17), a, 0.34 + rnd() * 0.2, P.r0 * 0.85, lowEnd ? 1 : 2); }
      }
    } else {
      // a bundle of limbs rising from one base, branching as they go
      for (let i = 0; i < P.stems; i++) {
        const a = rnd() * Math.PI * 2, tilt = P.spread * (0.4 + rnd() * 0.6);
        grow(V((rnd() - 0.5) * 0.08, 0, (rnd() - 0.5) * 0.06), V(Math.cos(a) * tilt, P.up, Math.sin(a) * tilt * 0.6), 0.55 + rnd() * 0.3, P.r0 * (0.8 + rnd() * 0.4), P.depth);
      }
    }
    return grp;
  }
  // the pictures kept for the next opening are let go by the renderer that is closing (they stay here, ready to be sent to the next one)
  const release = () => { for (const t of [barkTex, barkSmooth, mossTex, chollaTex, ...Object.values(procTex)]) t?.dispose(); };
  SJ.View3dWood = { init(T) { THREE = T; }, release, MODELS3D, PROC_WOOD, makeWood, stoneBall: (d, amp, f) => MAKERS._lump(d, amp, f), speckTex };
})(window.__SJ);
