p='app/features/view3d.js'; s=open(p).read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt, (a[:60], s.count(a)); s=s.replace(a,b)
# ---- module scope tables
rep("  let barkTex = null, barkSmooth = null;", r"""  // real leaves photographed flat (three to a sheet, base left / tip right) and assembled into whole plants;
  // floating plants seen from above; moss and carpet as real surface textures
  const LF = (n) => `img/leaf/${n}.webp`;
  const ROS = (n, asp, cnt, rise, arch, stiff, rz) => ({ u: LF('leaf_' + n), form: 'rosette', asp, n: cnt, rise, arch, stiff, rz: rz || 0 });
  const STM = (n, asp, leaf, node, stem, rise) => ({ u: LF('leaf_' + n), form: 'stem', asp, leaf, node, stem, rise: rise || 0.55 });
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
    pl_alternanthera: STM('alternanthera', 0.318, 4.0, 2.2, 0x8a2f3f)
  };
  const TOP3D = {
    pl_salvinia: { u: LF('top_salvinia'), d: 6, root: 3, rc: '#6b5a3c' }, pl_frogbit: { u: LF('top_frogbit'), d: 5.5, root: 9, rc: '#d6cfb8' },
    pl_waterlettuce: { u: LF('top_waterlettuce'), d: 7.5, root: 11, rc: '#5d4d3c' }, pl_duckweed: { u: LF('top_duckweed'), d: 7, root: 0 }
  };
  const MOSS3D = {
    pl_moss: { u: LF('tex_moss'), form: 'mound', tint: 1 }, pl_christmas_moss: { u: LF('tex_moss'), form: 'mound', tint: 0.92 },
    pl_weeping_moss: { u: LF('tex_moss'), form: 'mound', tint: 1.06 }, pl_montecarlo: { u: LF('tex_montecarlo'), form: 'carpet', tint: 1 }
  };
  // a drawn texture stands in until the real one has loaded
  const swapIn = (t, name) => { if (typeof Image === 'undefined') return; const im = new Image(); im.onload = () => { t.source = new THREE.Source(im); t.needsUpdate = true; }; im.src = new URL(LF(name), document.baseURI).href; };
  let barkTex = null, barkSmooth = null;""")
rep("    if (smooth) barkSmooth = t; else barkTex = t; return t;", "    swapIn(t, smooth ? 'tex_bark_smooth' : 'tex_bark');\n    if (smooth) barkSmooth = t; else barkTex = t; return t;")
rep("mossTex.colorSpace = THREE.SRGBColorSpace; return mossTex;", "mossTex.colorSpace = THREE.SRGBColorSpace; swapIn(mossTex, 'tex_moss'); return mossTex;")
rep("      if (it.kind === 'plant') (SJ.REAL_PLANTS?.[it.id]?.urls || []).forEach(u => urls.add(u));",
    "      if (it.kind === 'plant') { (SJ.REAL_PLANTS?.[it.id]?.urls || []).forEach(u => urls.add(u)); const l3 = it.zone === 'fl' ? TOP3D[it.id] : (LEAF3D[it.id] || MOSS3D[it.id]); if (l3) urls.add(l3.u); }")
# ---- builders inside build()
rep("    // photo wood is shaped differently from the drawing: plants tied onto wood settle onto the photo's real surface", r"""    // ---- plants built leaf by leaf --------------------------------------------------------------------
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
      const leafMat = swayMat('L' + P.u, { map: keep(texOf(im)), alphaTest: 0.5, side: THREE.DoubleSide, color: new THREE.Color().setScalar(plantLight * 0.96) });
      if (P.form === 'stem') {
        // stems rising from the footprint, leaves in opposite pairs, each pair turned a quarter from the last
        let leaf = Math.min(P.leaf, hCm * 0.3), node = P.node * leaf / P.leaf;
        const ns = Math.round(clamp(wCm / (leaf * 0.9), 3, lowEnd ? 6 : 12)), cap = lowEnd ? 130 : 380, tot = ns * (hCm / node) * 2;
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
        const sc = Math.min(hCm / ya, wCm * 0.62 / Math.max(0.01, xa));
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
      const n = Math.round(clamp(wCm * depth / (P.d * P.d * 1.15), 2, lowEnd ? 7 : 16));
      for (let i = 0; i < n; i++) {
        const x = cx + ((i + rnd()) / n - 0.5) * wCm, z = (rnd() - 0.5) * depth, r = P.d * (0.42 + 0.16 * rnd()), yaw = rnd() * 6.28, c = Math.cos(yaw) * r, s = Math.sin(yaw) * r, y = ys - i * 0.012, b = T2.pos.length / 3;
        T2.pos.push(x - c + s, y, z - s - c, x + c + s, y, z + s - c, x + c - s, y, z + s + c, x - c - s, y, z - s + c); T2.uv.push(0, 0, 1, 0, 1, 1, 0, 1); T2.idx.push(b, b + 2, b + 1, b, b + 3, b + 2);
        if (P.root) for (let k = 0; k < 2; k++) {
          const a = yaw + k * 1.5708, hw = P.d * 0.3, len = P.root * (0.65 + 0.5 * rnd()), dx = Math.cos(a) * hw, dz = Math.sin(a) * hw, q = R2.pos.length / 3;
          R2.pos.push(x - dx, y, z - dz, x + dx, y, z + dz, x + dx, y - len, z + dz, x - dx, y - len, z - dz); R2.uv.push(0, 1, 1, 1, 1, 0, 0, 0); R2.idx.push(q, q + 1, q + 2, q, q + 2, q + 3);
        }
      }
      const pads = bufMesh(T2, swayMat('T' + P.u, { map: keep(texOf(im)), alphaTest: 0.5, side: THREE.DoubleSide, color: new THREE.Color().setScalar(1.12) }), 0.18, 'flat'); grp.add(pads);
      if (R2.pos.length) { const rm = bufMesh(R2, swayMat('R' + P.rc, { map: rootTex(P.rc), alphaTest: 0.3, side: THREE.DoubleSide, color: new THREE.Color().setScalar(plantLight * 0.85) }), 0.05, 'down'); rm.castShadow = false; grp.add(rm); }
      leaf3d++;
    }
    // moss cushions and carpets: real moss / carpet surface over rounded forms instead of a flat photo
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
          const g = keep(MAKERS._lump(lowEnd ? 1 : 2, 0.16, 5 + i)), m = new THREE.Mesh(g, mat), mid = 1 - Math.abs((i + 0.5) / n - 0.5) * 0.7;
          const rx = wCm / n * 0.72 * (0.8 + 0.4 * rnd()), ry = hCm * 0.5 * mid * (0.75 + 0.35 * rnd()), rz = Math.min(depth, rx * (0.8 + 0.4 * rnd()));
          m.scale.set(rx, ry, rz); m.rotation.y = rnd() * 6.28; m.position.set(cx + ((i + 0.5) / n - 0.5) * wCm * 0.82, bottom + ry * 0.45, (rnd() - 0.5) * depth * 0.5);
          m.castShadow = true; m.receiveShadow = true; grp.add(m);
        }
      }
      leaf3d++;
    }

    // photo wood is shaped differently from the drawing: plants tied onto wood settle onto the photo's real surface""")
rep("      const hIm = REAL && solid ? pics.get(hardUrl(it.id)) : null;", "      const hIm = REAL && solid ? pics.get(hardUrl(it.id)) : null;\n      const l3 = !REAL || solid ? null : it.zone === 'fl' ? TOP3D[it.id] : (LEAF3D[it.id] || MOSS3D[it.id]), l3Im = l3 ? pics.get(l3.u) : null;")
rep("      } else if (rpIms.length) {", """      } else if (l3Im) {
        // plants with real leaf sheets: built leaf by leaf (or pad by pad on the surface) instead of standing photos
        if (it.zone === 'fl') topPlant(grp, l3, l3Im, it, cx, wCm); else if (l3.form === 'mound' || l3.form === 'carpet') mossPlant(grp, l3, l3Im, it, cx, bottom, wCm, hCm); else leafPlant(grp, l3, l3Im, it, cx, bottom, wCm, hCm);
        if (it.tied) tiedPl.push({ grp, cx, bottom });
        turn = 0;
      } else if (rpIms.length) {""")
rep("      const card = { uid: it.uid, grp, cx, ext, w: wCm, solid, blob,", "      grp.userData.conform?.();\n      const card = { uid: it.uid, grp, cx, ext, w: wCm, solid, blob,")
rep("      g.position.set(gx, g.position.y + dy, gz);\n", "      g.position.set(gx, g.position.y + dy, gz); g.userData.conform?.();\n")
open(p,'w').write(s)
