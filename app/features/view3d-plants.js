// app/features/view3d-plants.js — 🌿 how plants are built for the 3D view (photo look): which leaf sheet, whorl,
// tuft or surface picture each species uses, and the builders that turn them into clumps of stems, crowns of leaves,
// floating rosettes and moss cushions. Where a plant stands is not decided here (see view3d-place.js).
(function (SJ) {
  'use strict';
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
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
    pl_vallisneria: ROS('vallisneria', 0.055, [16, 24], [1.52, 1.25], 0.35, 1.5), pl_vallisneria_spiralis: ROS('vallisneria', 0.045, [16, 24], [1.53, 1.32], 0.25, 1.5),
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
  SJ.View3dPlants = {
    LEAF3D, TOP3D, MOSS3D,
    // env: what the builders need from the tank being built (Three.js, its size, floor, light, shared uniforms)
    make(env) {
    const { THREE, AMB, SUN, D, H, Y, floorAt, groundShade, keep, lowEnd, surfY, texOf, uTime, W } = env;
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
    const newBuf = () => ({ pos: [], uv: [], idx: [], ax: [] });
    // a plant taller than the water: every vertex knows the middle of its own stem or leaf (x, z) and which way that one turns at the surface
    const mark = (B, x, z, a) => { while (B.ax.length < B.pos.length) B.ax.push(x, z, a); };
    const foldAtSurface = (grp, cx) => {
      let any = false; grp.traverse(o => { if (o.isMesh && o.geometry.userData.ax) any = true; }); if (!any) return;
      grp.updateMatrixWorld(true);
      const S = surfY - 0.6, P = new THREE.Vector3(), A = new THREE.Vector3(), inv = new THREE.Matrix4(), lx = W / 2 - 0.7, lz = D / 2 - 0.7;
      grp.traverse(m => {
        if (!m.isMesh || !m.geometry.userData.ax) return;
        if (!m.userData.fold) { m.geometry = keep(m.geometry.clone()); m.userData.fold = m.geometry.attributes.position.array.slice(); }   // the smaller ones beside it share its shape, but meet the surface elsewhere
        const src = m.userData.fold, ax = m.geometry.userData.ax, pos = m.geometry.attributes.position, mw = m.matrixWorld;
        inv.copy(mw).invert(); A.set(cx, 0, 0).applyMatrix4(mw);
        const r = clamp((S - A.y) * 0.16, 1.5, 4.5), side = A.x > W * 0.07 ? -1 : A.x < -W * 0.07 ? 1 : 0, deep = A.z < -D * 0.15 ? 1 : A.z > D * 0.15 ? -1 : 0;
        for (let i = 0; i < src.length; i += 3) {
          P.set(src[i], src[i + 1], src[i + 2]).applyMatrix4(mw); const e = P.y - (S - r);
          if (e > 0) {
            A.set(ax[i], src[i + 1], ax[i + 1]).applyMatrix4(mw);
            const k = ax[i + 2], sx = side || (k < 0 ? -1 : 1), dx = sx * Math.cos(k), dz = (deep || 1) * (deep ? Math.abs(Math.sin(k)) : Math.sin(k));
            const an = Math.min(Math.PI / 2, e / r), c = Math.cos(an), s = Math.sin(an), room = Math.max(3, lx - 1 - A.x * sx), run = room * Math.tanh(Math.max(0, e - r * Math.PI / 2) / room);
            const ox = P.x - A.x, oz = P.z - A.z, od = ox * dx + oz * dz, go = r * (1 - c) + run + od * (c - 1);
            P.set(A.x + ox + dx * go, Math.min(S, S - r + r * s - od * s * 0.5), A.z + oz + dz * go);
          }
          P.x = clamp(P.x, -lx, lx); P.z = clamp(P.z, -lz, lz); P.applyMatrix4(inv);
          pos.array[i] = P.x; pos.array[i + 1] = P.y; pos.array[i + 2] = P.z;
        }
        pos.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere(); m.geometry.computeBoundingBox();
      });
    };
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
    const markTube = (B, pts, a) => { for (const q of pts) for (let j = 0; j < 5; j++) B.ax.push(q[0], q[2], a); };
    const bufMesh = (B, mat, swK, mode) => {
      const g = keep(new THREE.BufferGeometry()), n = B.pos.length / 3, sw = new Float32Array(n); let y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < n; i++) { const y = B.pos[i * 3 + 1]; y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      const Hh = Math.max(0.5, y1 - y0), amp = Math.min(Hh, 26) * swK;
      for (let i = 0; i < n; i++) { const t = (B.pos[i * 3 + 1] - y0) / Hh; sw[i] = mode === 'flat' ? swK : Math.pow(mode === 'down' ? 1 - t : t, 1.5) * amp; }
      g.setAttribute('position', new THREE.Float32BufferAttribute(B.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(B.uv, 2));
      g.setAttribute('sw', new THREE.BufferAttribute(sw, 1)); g.setIndex(B.idx); g.computeVertexNormals(); if (B.ax && B.ax.length === B.pos.length) g.userData.ax = B.ax;
      const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; return m;
    };
    let leaf3d = 0;
    function leafPlant(grp, P, im, it, cx, bottom, wCm, hCm) {
      const rnd = SJ.seededRandom ? SJ.seededRandom(Math.floor(hash(it.uid) * 1e6) + 5) : Math.random;
      const L = newBuf(), S = newBuf(), depth = it.byHard ? Math.max(2.5, Math.min(D * 0.26, wCm * 0.4)) : Math.max(3, Math.min(D * 0.4, wCm * 0.62)), y0 = bottom - 0.3;
      const long = it.over > 0.04 && !it.tied, hAll = long ? hCm + Math.min(hCm * it.over, W * 0.3) : hCm;   // its real length when it has outgrown the water (it is laid along the surface once it stands in its place)
      const fine = P.form === 'whorl' || P.form === 'tuft';   // thin needles and blades fade out of a half-way cut when seen small
      const leafMat = swayMat('L' + P.u, { map: keep(texOf(im)), alphaTest: fine ? 0.2 : 0.5, side: THREE.DoubleSide, color: new THREE.Color().setScalar(plantLight * 0.96) });
      if (P.form === 'stem') {
        // stems rising from the footprint, leaves in opposite pairs, each pair turned a quarter from the last
        let leaf = Math.min(P.leaf * 1.15, hCm * 0.34), node = P.node * 0.62 * leaf / P.leaf;
        const ns = Math.round(clamp(wCm * depth / (leaf * leaf * 0.8), 6, lowEnd ? 9 : 20)), cap = lowEnd ? 230 : 640, tot = ns * (hAll / node) * 2;
        if (tot > cap) { const f = tot / cap; node *= f; leaf *= Math.min(1.5, Math.sqrt(f)); }
        for (let si = 0; si < ns; si++) {
          const ux = ((si + rnd()) / ns - 0.5) * 0.85, uz = (rnd() + rnd()) / 2 - 0.5, edge = Math.min(1, Math.hypot(ux * 2.2, uz * 2));
          const h = Math.max(hAll * 0.4, hAll * (1 - 0.3 * edge - uz * 0.1) * (0.85 + 0.15 * rnd())), hl = Math.min(h, hCm);
          const bx = cx + ux * wCm, bz = uz * depth * 1.2, lx = ux * hl * 0.22 + (rnd() - 0.5) * hl * 0.1, lz = uz * hl * 0.15 + (rnd() - 0.5) * hl * 0.1, seg0 = long ? 16 : 6, way = long ? (hash(it.uid + 'f' + si) < 0.5 ? -1 : 1) * (0.05 + 0.55 * hash(it.uid + 'g' + si)) : 0;
          const at = (t) => [bx + lx * t * t, y0 + h * t, bz + lz * t * t], pts = []; for (let k = 0; k <= seg0; k++) pts.push(at(k / seg0));
          addTube(S, pts, 0.07 + leaf * 0.02, 0.04 + leaf * 0.006); if (long) markTube(S, pts, way);
          const nn = Math.max(3, Math.floor(h / node)), ya = rnd() * 6.28;
          for (let k = 1; k <= nn; k++) {
            const q = at(k / nn), top = nn - k, f = (top < 3 ? 0.45 + 0.2 * top : 0.85 + 0.25 * rnd()), yaw = ya + k * 1.5708 + (rnd() - 0.5) * 0.4, ll = leaf * f;
            for (let sd = 0; sd < 2; sd++) addLeaf(L, q[0], q[1], q[2], yaw + sd * Math.PI, P.rise + (top < 3 ? 0.4 : 0) + (rnd() - 0.5) * 0.3, 0.45 + 0.3 * rnd(), ll, ll * P.asp, (rnd() * 3) | 0, (rnd() - 0.5) * 0.5, 0.06, lowEnd ? 2 : 3);
            if (long) mark(L, q[0], q[2], way);
          }
        }
      } else if (P.form === 'whorl') {
        // fine-leaved stems: at every node a ring of leaves (one real whorl seen from above) opened like a shallow funnel
        const r = Math.min(P.r, hCm * 0.22), ns = Math.round(clamp(wCm * depth / (r * r * 1.6), 6, lowEnd ? 9 : 19)), seg = lowEnd ? 5 : 8, cap = lowEnd ? 170 : 520;
        let node = r * P.gap; const tot = ns * hAll / node; if (tot > cap) node *= tot / cap;
        for (let si = 0; si < ns; si++) {
          const ux = ((si + rnd()) / ns - 0.5) * 0.85, uz = (rnd() + rnd()) / 2 - 0.5, edge = Math.min(1, Math.hypot(ux * 2.2, uz * 2));
          const h = Math.max(hAll * 0.4, hAll * (1 - 0.3 * edge - uz * 0.1) * (0.85 + 0.15 * rnd())), hl = Math.min(h, hCm);
          const bx = cx + ux * wCm, bz = uz * depth * 1.2, lx = ux * hl * 0.22 + (rnd() - 0.5) * hl * 0.1, lz = uz * hl * 0.15 + (rnd() - 0.5) * hl * 0.1, seg0 = long ? 16 : 6, way = long ? (hash(it.uid + 'f' + si) < 0.5 ? -1 : 1) * (0.05 + 0.55 * hash(it.uid + 'g' + si)) : 0;
          const at = (t) => [bx + lx * t * t, y0 + h * t, bz + lz * t * t], pts = []; for (let k = 0; k <= seg0; k++) pts.push(at(k / seg0));
          addTube(S, pts, 0.09, 0.05); if (long) markTube(S, pts, way);
          const nn = Math.max(3, Math.floor(h / node));
          for (let k = 1; k <= nn; k++) {
            const q = at(k / nn), top = nn - k, rr = r * (top < 2 ? 0.5 + 0.22 * top : 0.82 + 0.3 * rnd()), ri = P.rise + (top < 2 ? 0.4 : 0) + (rnd() - 0.5) * 0.2, yaw = rnd() * 6.28;
            const rc = Math.cos(ri) * rr, ry = Math.sin(ri) * rr, b0 = L.pos.length / 3; L.pos.push(q[0], q[1], q[2]); L.uv.push(0.5, 0.5);
            for (let j = 0; j < seg; j++) { const a = yaw + j / seg * 6.2832, u = j / seg * 6.2832; L.pos.push(q[0] + Math.cos(a) * rc, q[1] + ry, q[2] + Math.sin(a) * rc); L.uv.push(0.5 + 0.5 * Math.cos(u), 0.5 + 0.5 * Math.sin(u)); L.idx.push(b0, b0 + 1 + (j + 1) % seg, b0 + 1 + j); }
            if (long) mark(L, q[0], q[2], way);
          }
        }
      } else if (P.form === 'tuft') {
        // grassy tufts: a real clump photographed from the side, each one two crossed sheets, many over the footprint
        const asp = im.naturalWidth / im.naturalHeight, th = Math.max(3, hCm * 1.08), n = Math.round(clamp(wCm * depth / (th * asp * th * asp * 0.1), 5, lowEnd ? 14 : 34));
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
        let n = Math.round(P.n[0] + rnd() * (P.n[1] - P.n[0])); n = lowEnd ? Math.max(6, Math.round(n * 0.85)) : Math.round(n * 1.25);
        const ry = rnd() * Math.PI, U = newBuf();
        for (let i = 0; i < n; i++) {
          const t = i / Math.max(1, n - 1), yaw = i * 2.39996 + rnd() * 0.4, th0 = P.rise[0] + (P.rise[1] - P.rise[0]) * t + (rnd() - 0.5) * 0.24;
          const len = (0.55 + 0.45 * Math.pow(t, 0.6)) * (0.9 + 0.2 * rnd()), o = (rnd() - 0.5) * P.rz;
          addLeaf(U, Math.cos(ry) * o, 0, Math.sin(ry) * o, yaw, th0, P.arch * (0.7 + 0.6 * rnd()), len, len * P.asp, i % 3, (rnd() - 0.5) * 0.6, 0.08, long ? 16 : lowEnd ? 4 : 7);
          if (long) mark(U, 0, 0, Math.atan(Math.sin(yaw) * 0.5) * (Math.cos(yaw) < 0 ? -1 : 1));
        }
        let xa = 0, ya = 0.01; for (let i = 0; i < U.pos.length; i += 3) { xa = Math.max(xa, Math.abs(U.pos[i]), Math.abs(U.pos[i + 2])); ya = Math.max(ya, U.pos[i + 1]); }
        const sc = Math.min(Math.max(hCm, wCm * 0.55) / ya, Math.min(wCm * 0.62, D * 0.4) / Math.max(0.01, xa));   // a crown is round: it must fit front to back as well
        // held back by its width, a tall plant came out far lower than the planner draws it: its leaves stand up more instead
        const ky = clamp(hAll * 0.97 / Math.max(0.1, ya * sc), 1, long ? 6 : P.asp < 0.14 ? 2.3 : 1.7);
        for (let i = 0; i < U.pos.length; i += 3) { L.pos.push(cx + U.pos[i] * sc, y0 + Math.max(0, U.pos[i + 1]) * sc * ky, U.pos[i + 2] * sc); }
        if (long) for (let i = 0; i < U.pos.length; i += 9) for (let j = 0; j < 3; j++) L.ax.push(cx + U.pos[i + 3] * sc, U.pos[i + 5] * sc, U.ax[i + 2]);   // three across a leaf: the middle one is its rib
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
    return { foldAtSurface, plantMats, realClump, leafPlant, topPlant, mossPlant, leaf3d: () => leaf3d };
    }
  };
})(window.__SJ);
