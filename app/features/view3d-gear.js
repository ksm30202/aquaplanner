// app/features/view3d-gear.js — 🔧 the equipment in the 3D view: filters (canister pipes, sponge, hang-on, internal,
// overhead, sump overflow), heater, air stone and CO₂ diffuser, built as simple bodies where the planner has them.
// The planner reports where each device sits in its side view (SJ._capGear, filled while it draws); here they get a
// place in depth as well: against the back glass, where such gear is normally kept out of the way.
// They are shown as the real things are: blown glass that is clear in the middle and bright along its edges, satin
// plastic with a soft shine, foam with pores, a heating coil inside its tube, suction cups, slots and cords.
(function (SJ) {
  'use strict';

  SJ.View3dGear = {
    // env: { THREE, W, D, H, surfY, floorAt, keep, X(px), Y(py), cmX (cm per drawn px across), cmY (… up), real }
    make(env) {
      const { THREE, W, D, H, surfY, floorAt, keep, X, Y, cmX, cmY, real } = env;
      const grp = new THREE.Group(), zBack = -D / 2 + 1.6, rim = H + 0.6;
      // what shines reflects a plain dark room with the lamp overhead (painted once, shared by all of them)
      const room = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'), v = g.createLinearGradient(0, 0, 0, 128);
        v.addColorStop(0, '#dff2ff'); v.addColorStop(0.2, '#7fa6b6'); v.addColorStop(0.5, '#24424c'); v.addColorStop(1, '#0b1418'); g.fillStyle = v; g.fillRect(0, 0, 256, 128);
        g.fillStyle = 'rgba(255,255,255,0.95)'; for (const x of [18, 82, 146, 210]) g.fillRect(x, 6, 26, 26); g.fillStyle = 'rgba(215,240,250,0.35)'; for (const x of [40, 168]) g.fillRect(x, 34, 9, 56);
        const t = keep(new THREE.CanvasTexture(c)); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t; })();
      const mat = (color, o) => keep(new THREE.MeshPhongMaterial(Object.assign({ color, specular: 0x5c6a70, shininess: 46, envMap: room, reflectivity: 0.1, combine: THREE.AddOperation }, o || {})));
      const dull = (color, o) => keep(new THREE.MeshLambertMaterial(Object.assign({ color }, o || {})));
      // glass: nearly nothing where you look straight through it, bright where it curves away
      const glassy = (color, thin, edge) => { const m = mat(color, { transparent: true, depthWrite: false, side: THREE.DoubleSide, shininess: 140, specular: 0xffffff, reflectivity: 0.32 });
        m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
          float sjE = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition))); gl_FragColor.a = clamp(mix(${thin.toFixed(2)}, ${edge.toFixed(2)}, sjE * sjE) + max(max(gl_FragColor.r, gl_FragColor.g) - 0.75, 0.0) * 0.8, 0.0, 1.0);`); };
        m.customProgramCacheKey = () => 'glass' + thin + edge; m.userData.clear = true; return m; };
      const glass = real ? glassy(0xb9d8de, 0.1, 0.85) : dull(0x9fb5ad, { transparent: true, opacity: 0.9 }), smoke = glassy(0x33424a, 0.62, 0.95), rubber = glassy(0xb8c6c8, 0.35, 0.8);
      const dark = mat(0x171c21), grey = mat(0x3d454c), pale = glassy(0xd9e6e8, 0.45, 0.9), cord = dull(0x15191d);
      // small painted surfaces: pores of a foam or an air stone, slots of a strainer or a cover, the coil of a heater
      const paint = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h, SJ.seededRandom ? SJ.seededRandom(41) : Math.random); const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
      const pores = (a, b, n) => { const t = paint(128, 128, (g, w, h, r) => { g.fillStyle = a; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = i % 3 ? b[0] : b[1]; g.beginPath(); g.arc(r() * w, r() * h, 0.6 + r() * 1.7, 0, 6.3); g.fill(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
      let foamT = null, stoneT = null;
      const foamMat = () => { if (!foamT) { const t = pores('#23272a', ['#0d0f11', '#33393c'], 1500); t.repeat.set(4, 4); foamT = dull(0xffffff, { map: t }); } return foamT; }, stoneMat = () => { stoneT = stoneT || dull(0xffffff, { map: pores('#8f989c', ['#6d767b', '#b3bbbd'], 1400) }); return stoneT; };
      const slots = (nx, ny, body, gap) => paint(256, 256, (g, w, h) => { g.fillStyle = body; g.fillRect(0, 0, w, h); const cw = w / nx, ch = h / ny; for (let i = 0; i < nx; i++) for (let k = 0; k < ny; k++) { g.fillStyle = gap; g.fillRect(i * cw + cw * 0.28, k * ch + ch * 0.12, cw * 0.44, ch * 0.76); g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(i * cw + cw * 0.72, k * ch + ch * 0.12, cw * 0.07, ch * 0.76); } });
      // every device is a group of its own, so it can be picked up and slid along the glass in arrange mode
      let cur = grp;
      const device = (g, part) => { cur = new THREE.Group(); cur.userData.gear = { t: g.t, fid: g.fid, i: g.i, part, z: zBack }; grp.add(cur); return cur; };
      const add = (m) => { m.castShadow = !m.material.userData.clear; cur.add(m); return m; };
      // a round tube from a to b
      const tube = (a, b, r, m) => { const d = new THREE.Vector3().subVectors(b, a), len = d.length(); if (len < 0.01) return null;
        const g = keep(new THREE.CylinderGeometry(r, r, len, 16, 1, !!m.userData.clear)), me = new THREE.Mesh(g, m);
        me.position.copy(a).addScaledVector(d, 0.5); me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return add(me); };
      const box = (x, y, z, w, h, d, m) => { const me = new THREE.Mesh(keep(new THREE.BoxGeometry(w, h, d)), m); me.position.set(x, y, z); return add(me); };
      const V = (x, y, z) => new THREE.Vector3(x, y, z);
      const inX = (x, m) => Math.max(-W / 2 + m, Math.min(W / 2 - m, x));
      // a pipe bent through these points, its corners rounded the way glass and hose are
      const pipe = (P, r, m, bend = 2) => { const path = new THREE.CurvePath(); let at = P[0];
        for (let i = 1; i < P.length; i++) { const p = P[i], q = P[i + 1]; if (!q) { path.add(new THREE.LineCurve3(at, p)); break; }
          const k = Math.min(bend, at.distanceTo(p) * 0.48, p.distanceTo(q) * 0.48), a = p.clone().add(at.clone().sub(p).setLength(k)), b = p.clone().add(q.clone().sub(p).setLength(k));
          path.add(new THREE.LineCurve3(at, a)); path.add(new THREE.QuadraticBezierCurve3(a, p, b)); at = b; }
        const g = keep(new THREE.TubeGeometry(path, Math.min(90, P.length * 18), r, r < 0.3 ? 6 : 14, false)); return add(new THREE.Mesh(g, m)); };
      const wire = (P) => pipe(P, 0.15, cord, 1.2);
      // a turned shape: [radius, height] from the bottom up
      const turned = (pts, x, y, z, m, seg = 22) => { const me = new THREE.Mesh(keep(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), seg)), m); me.position.set(x, y, z); return add(me); };
      // a suction cup on the back glass with the clip that holds a pipe or heater at depth z
      const cup = (x, y, z, r = 1.1) => { const c = turned([[0.25, 0], [0.35, 0.5], [r * 0.7, 0.75], [r, 1.05]], x, y, -D / 2 + 1.1, rubber, 16); c.rotation.x = -Math.PI / 2; tube(V(x, y, -D / 2 + 1), V(x, y, z), 0.24, dark); };
      const ring = (x, y, z, r, t, m) => { const me = new THREE.Mesh(keep(new THREE.TorusGeometry(r, t, 8, 22)), m); me.rotation.x = Math.PI / 2; me.position.set(x, y, z); return add(me); };
      // a box with softened edges
      const block = (x, y, z, w, h, d, m, r = 0.5) => { const q = Math.min(r, w / 2.1, h / 2.1), a = w / 2 - q, b = h / 2 - q, sh = new THREE.Shape(); sh.absarc(a, b, q, 0, 1.5708); sh.absarc(-a, b, q, 1.5708, 3.1416); sh.absarc(-a, -b, q, 3.1416, 4.7124); sh.absarc(a, -b, q, 4.7124, 6.2832);
        const e = Math.min(0.25, d * 0.2), g = keep(new THREE.ExtrudeGeometry(sh, { depth: d - e * 2, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelOffset: -e, bevelSegments: 2, curveSegments: 5 })); g.translate(0, 0, -(d - e * 2) / 2);
        const me = new THREE.Mesh(g, m); me.position.set(x, y, z); return add(me); };
      // a face with slots laid on the front of a box
      const face = (x, y, z, w, h, t) => { const me = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, h)), mat(0xffffff, { map: t })); me.position.set(x, y, z); return add(me); };
      const overRim = (x, y, r, m, z) => { const zz = z ?? zBack; pipe([V(x, y, zz), V(x, rim + 1.6, zz), V(x, rim + 1.6, -D / 2 - 1.7), V(x, rim - 7, -D / 2 - 1.7)], r, m, 2.4); if (m === glass) { cup(x, Math.min(surfY - 3, y + (rim - y) * 0.7), zz); pipe([V(x, rim - 5, -D / 2 - 1.7), V(x, rim - 14, -D / 2 - 1.7)], r + 0.28, hose); } };
      const hose = glassy(0x5f7a72, 0.5, 0.9);
      const out = { bubbles: [], falls: [], jets: [], spins: [], flow: 0 };   // jets: where water is pushed out, and which way: { x, y, z, dx, dy, dz, reach (cm), wide }

      const builders = {
        // intake with a strainer near the floor, and an outlet pipe that turns into the tank under the surface
        canister(g) {
          const xi = inX(X(g.inX), 2), xo = inX(X(g.outX), 2), yb = Math.max(floorAt(xi, zBack) + 3, Y(g.inBot)), yo = Math.min(surfY - 1.5, Y(g.outY));
          overRim(xi, yb, 0.75, glass); { const st = turned([[0, 0], [0.75, 0.12], [1.05, 0.5], [1.05, 3.2], [0.76, 3.6]], xi, yb - 3.2, zBack, glass); for (let k = 0; k < 5; k++) ring(xi, yb - 2.6 + k * 0.6, zBack, 1.06, 0.07, glass); st.castShadow = false; }
          device(g, 'out');
          pipe([V(xo + g.dir * 2.4, yo - 0.5, zBack + 1.5), V(xo, yo - 0.3, zBack), V(xo, rim + 1.6, zBack), V(xo, rim + 1.6, -D / 2 - 1.7), V(xo, rim - 7, -D / 2 - 1.7)], 0.75, glass, 1.9); pipe([V(xo, rim - 5, -D / 2 - 1.7), V(xo, rim - 14, -D / 2 - 1.7)], 1.03, hose); cup(xo, Math.min(surfY + 1, yo + 4), zBack);
          { const lip = turned([[0.76, 0], [0.8, 0.5], [1.05, 1.2], [1.6, 1.9], [2.05, 2.15]], xo + g.dir * 2.3, yo - 0.5, zBack + 1.45, glass, 26); lip.quaternion.setFromUnitVectors(V(0, 1, 0), V(g.dir, -0.08, 0.55).normalize()); }   // the lily's mouth
          out.jets.push({ x: xo + g.dir * 3.2, y: yo - 0.8, z: zBack + 2.2, dx: g.dir, dy: -0.06, dz: 0.4, reach: W * 0.55, wide: 0.16 }); out.flow = Math.max(out.flow, 0.7);
        },
        // two foam cylinders on a lift tube, driven by air: bubbles rise from it
        sponge(g) {
          const x = inX(X(g.x), 3.5), z = zBack + 1.4, h = Math.max(4, g.h * cmY), yb = Math.max(floorAt(x, z) + 0.6, Y(g.y) - h);
          for (const dx of g.single ? [0] : [-1.9, 1.9]) { turned([[0, 0], [1.6, 0], [1.72, 0.25], [1.72, h - 0.25], [1.6, h], [0.4, h]], x + dx, yb, z, foamMat(), 26); for (let k = 1; k < h / 1.1; k++) ring(x + dx, yb + k * 1.1, z, 1.7, 0.06, foamMat());
            turned([[0, 0], [1.1, 0], [1.1, 0.35], [0.6, 0.5], [0.55, 1.1], [0, 1.1]], x + dx, yb + h, z, dark); turned([[0, 0], [1.5, 0], [1.5, 0.3], [0, 0.3]], x + dx, yb - 0.25, z, dark); }
          if (!g.single) pipe([V(x - 1.9, yb + h + 0.6, z), V(x - 1.9, yb + h + 1.4, z), V(x + 1.9, yb + h + 1.4, z), V(x + 1.9, yb + h + 0.6, z)], 0.5, dark, 0.7);
          const top = Math.min(surfY - 1, yb + h + 7); pipe([V(x, yb + h + 1.4, z), V(x, top - 0.8, z), V(x, top, z + 1.6)], 0.72, smoke, 1.2);
          pipe([V(x + 0.6, yb + h + 1.7, z), V(x + 1.15, top - 1, z), V(x + 1.15, rim + 1, zBack - 0.6), V(x + 1.15, rim + 1, -D / 2 - 1.6), V(x + 1.15, rim - 9, -D / 2 - 1.6)], 0.2, pale, 1.2); cup(x + 1.15, Math.min(surfY - 2, top + 1), z - 1, 0.8);
          out.bubbles.push({ x, z, y0: yb + h, y1: top }); out.flow = Math.max(out.flow, 0.5);
        },
        // a box hanging on the back rim: intake tube inside, water spilling back over the lip
        hob(g) {
          const s = g.small ? 0.66 : 1, x = inX(X(g.x), 6 * s), yb = Math.max(floorAt(x, zBack) + 3, Y(g.bot));
          block(x, rim + 1.3 - 4.5 * s, -D / 2 - 3.2 * s, 11 * s, 9 * s, 5 * s, smoke, 0.8 * s); block(x - s, rim - 0.1 - 3.5 * s, -D / 2 - 3.4 * s, 6.5 * s, 7 * s, 1.2 * s, foamMat(), 0.3 * s); block(x, rim + 1.45, -D / 2 - 2.2 * s, 11.4 * s, 0.7, 5.6 * s, dark, 0.3); block(x + 3.6 * s, rim + 1.7, -D / 2 - 1.2 * s, 2.6 * s, 1.1, 3 * s, dark, 0.4);
          pipe([V(x + 3.6 * s, yb, zBack), V(x + 3.6 * s, rim + 1.3, zBack), V(x + 3.6 * s, rim + 1.3, -D / 2 - 1.6 * s)], 0.8 * s, smoke, 1.4);
          { const st = new THREE.Mesh(keep(new THREE.CylinderGeometry(1.05 * s, 1.05 * s, 3 * s, 20)), mat(0xffffff, { map: slots(14, 3, '#22282d', '#050708') })); st.position.set(x + 3.6 * s, yb - 1.2 * s, zBack); add(st); }
          { const lip = block(x - 1.5 * s, rim + 0.25, -D / 2 + 0.9, 7 * s, 0.35, 2.8, dark, 0.12); lip.rotation.x = 0.28; for (const sx of [-3.4, 3.4]) block(x + (sx - 1.5) * s, rim + 0.6, -D / 2 + 0.7, 0.3, 0.9, 2.6, dark, 0.1); }
          out.falls.push({ x: x - 1.5 * s, z: -D / 2 + 2.2, w: 6.4 * s, top: rim + 0.3 }); out.jets.push({ x: x - 1.5 * s, y: surfY - 0.4, z: -D / 2 + 2.4, dx: 0, dy: -0.75, dz: 0.65, reach: Math.min(H * 0.45, D * 0.7), wide: 0.3, w: 5 * s }); out.flow = Math.max(out.flow, 1);
        },
        // a motor box under water on the glass
        internal(g) {
          const x = inX(X(g.x), 2.5), h = Math.max(6, g.h * cmY), yt = Math.min(surfY - 1, Y(g.y));
          const zc = zBack + 0.6; block(x, yt - h * 0.14, zc, 3.9, h * 0.28, 3.4, dark, 0.9); block(x, yt - h * 0.63, zc, 3.7, h * 0.72, 3.2, grey, 0.7); face(x, yt - h * 0.63, zc + 1.62, 2.7, h * 0.6, slots(7, 5, '#3a4248', '#0a0d10')); block(x, yt - h * 0.285, zc, 4, 0.35, 3.5, dark, 0.15);
          { const kn = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.75, 0.75, 0.5, 20)), grey); kn.position.set(x, yt + 0.2, zc); add(kn); }
          pipe([V(x, yt - 1.5, zc), V(x + g.dir * 1.8, yt - 1.5, zc + 0.3), V(x + g.dir * 3.2, yt - 1.5, zc + 1)], 0.62, dark, 0.8); for (const k of [0.2, 0.8]) cup(x, yt - h * k, zc - 1.5);
          wire([V(x - g.dir * 0.9, yt - 0.2, zc), V(x - g.dir * 0.9, yt + 1.4, zc), V(x - g.dir * 0.9, rim + 1, zBack - 0.6), V(x - g.dir * 0.9, rim + 1, -D / 2 - 1.4), V(x - g.dir * 0.9, rim - 9, -D / 2 - 1.4)]);
          out.jets.push({ x: x + g.dir * 3.4, y: yt - 1.5, z: zBack + 1.8, dx: g.dir, dy: 0, dz: 0.3, reach: W * 0.45, wide: 0.16 }); out.flow = Math.max(out.flow, 0.7);
        },
        // a filter tray lying across the top at the back, fed by a pump pipe, raining back along its length
        overhead(g) {
          const x = inX(X(g.x), 3), yb = Math.max(floorAt(x, zBack) + 3, Y(g.bot)), tw = W * 0.72, td = Math.min(D * 0.36, 14);
          const fx = g.out != null ? Math.max(-tw / 2 + 5.5, Math.min(tw / 2 - 5.5, X(g.out))) : -x * 0.6;   // the water falls where it is set to (left or right), not always opposite the intake
          block(0, rim + 3.4, -D / 2 + td / 2, tw, 4.6, td, smoke, 0.6); block(0, rim + 2.6, -D / 2 + td / 2, tw - 1.6, 2.4, td - 1.4, foamMat(), 0.2); block(0, rim + 5.9, -D / 2 + td / 2, tw + 0.6, 0.5, td + 0.6, dark, 0.2);
          for (let k = 0; k < 9; k++) box((k - 4) * tw / 10, rim + 6.2, -D / 2 + td / 2, tw / 26, 0.12, td * 0.7, grey);
          pipe([V(x, yb, zBack + 1), V(x, rim + 5, zBack + 1)], 0.85, smoke); block(x, yb - 1.6, zBack + 1, 2.9, 4.2, 2.8, dark, 0.7); face(x, yb - 2.4, zBack + 2.44, 2, 1.8, slots(6, 1, '#20262b', '#050708'));
          out.falls.push({ x: fx, z: -D / 2 + td * 0.7, w: Math.min(10, tw * 0.3), top: rim + 1.1 }); out.jets.push({ x: fx, y: surfY - 0.4, z: -D / 2 + td * 0.7, dx: 0, dy: -0.8, dz: 0.5, reach: Math.min(H * 0.45, D * 0.7), wide: 0.3, w: Math.min(10, tw * 0.3) * 0.8 }); out.flow = Math.max(out.flow, 1);
        },
        // the overflow box in a back corner: surface water spills in and drains to the sump under the tank
        sump(g) {
          const w = Math.max(5, g.w * cmX), x = inX(X(g.x) + w / 2, w / 2 + 0.4), d = Math.min(8, D * 0.25), top = surfY + 0.4;
          block(x, top / 2, -D / 2 + d / 2 + 0.3, w, top, d, mat(0x0d1115), 0.3);
          for (let i = 0, n = Math.max(6, Math.round(w / 0.9)); i < n; i++) box(x - w / 2 + (i + 0.5) * w / n, top + 0.5, -D / 2 + d + 0.25, w / n * 0.5, 1.3, 0.25, dark);
          if (g.ry != null) {   // the water pumped back up: out of the box's own side, or through a pipe over the rim on the other side, at the height it is set to
            const dir = g.outR ? -1 : 1, own = g.outR === (x > 0), xo = own ? x + dir * w / 2 : dir > 0 ? -W / 2 + 2.2 : W / 2 - 2.2, zo = own ? -D / 2 + d / 2 + 0.3 : zBack;
            const yo = Math.max(floorAt(xo, zo) + 3, Math.min(surfY - 1.5, Y(g.ry)));
            if (own) { tube(V(xo - dir * 0.3, yo, zo), V(xo + dir * 2.4, yo, zo), 0.8, grey); tube(V(xo + dir * 2.4, yo, zo), V(xo + dir * 3.0, yo, zo), 1.0, pale); }
            else { pipe([V(xo + dir * 2.6, yo, zo + 1.2), V(xo, yo, zo), V(xo, rim + 1.6, zo), V(xo, rim + 1.6, -D / 2 - 1.7), V(xo, rim - 7, -D / 2 - 1.7)], 0.8, grey, 1.9); tube(V(xo + dir * 2.6, yo, zo + 1.2), V(xo + dir * 3.2, yo, zo + 1.45), 1.0, pale); }
            out.jets.push({ x: xo + dir * 3.2, y: yo, z: zo + (own ? 0 : 1.4), dx: dir, dy: 0, dz: own ? 0.15 : 0.35, reach: W * 0.6, wide: 0.18 }); }
          out.flow = Math.max(out.flow, 0.9);
        },
        // a glass tube with a dark core and a cap, its cord going up over the rim
        heater(g) {
          const x = inX(X(g.x), 2), len = Math.max(8, Math.min(H * 0.7, g.len * cmY)), yt = Math.min(surfY - 1.2, Y(g.y)), yb = Math.max(floorAt(x, zBack) + 1.5, yt - len), z = zBack + 0.3;
          const L = yt - yb, R = 1.05; turned([[0, 0], [R * 0.5, 0.1], [R * 0.86, 0.4], [R, 0.95], [R, L]], x, yb, z, glass, 28);
          // inside: the ceramic core wound with its wire, the clear part above it with the control board
          const coil = paint(64, 512, (g, w, h) => { g.fillStyle = '#d8d2c4'; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 13) { g.fillStyle = '#5b3a28'; g.fillRect(0, y + 4, w, 2); g.fillStyle = '#b5673a'; g.fillRect(0, y, w, 4); g.fillStyle = '#e6a878'; g.fillRect(0, y + 1, w, 1); } });
          { const c = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.56, 0.56, L * 0.62, 18)), mat(0xffffff, { map: coil })); c.position.set(x, yb + 0.9 + L * 0.31, z); add(c); }
          for (const sx of [-0.3, 0.3]) tube(V(x + sx, yb + L * 0.62, z), V(x + sx, yt, z), 0.07, mat(0xb9c2c6)); block(x, yb + L * 0.83, z, 0.95, L * 0.16, 0.16, mat(0x2f6b4a), 0.05);
          const lab = paint(64, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(245,250,250,0.92)'; g.font = '700 26px sans-serif'; ['32', '30', '28', '26', '24', '22'].forEach((t, k) => { g.fillText(t, 26, 34 + k * 40); g.fillRect(6, 24 + k * 40, 13, 4); }); });
          { const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(1.1, Math.min(5, L * 0.32))), keep(new THREE.MeshBasicMaterial({ map: lab, transparent: true, depthWrite: false }))); m.position.set(x, yb + L * 0.78, z + R + 0.03); m.renderOrder = 2; cur.add(m); }
          turned([[0, 0], [1.2, 0], [1.24, 0.2], [1.24, 1.5], [1.05, 1.75], [0.85, 1.8], [0.85, 2.3], [0.6, 2.5], [0, 2.5]], x, yt - 0.3, z, dark, 26); for (const k of [0.16, 0.86]) { const y = yb + L * k; ring(x, y, z, R + 0.12, 0.16, dark); cup(x, y, z - R); }
          turned([[0, 0], [0.8, 0], [1.16, 0.3], [1.16, 0.9]], x, yb - 0.15, z, dark, 24);
          const led = new THREE.Mesh(keep(new THREE.SphereGeometry(0.2, 10, 8)), keep(new THREE.MeshBasicMaterial({ color: 0xff5a36 }))); led.position.set(x, yt + 0.6, z + 1.2); cur.add(led);
          wire([V(x, yt + 2, z), V(x, rim + 1, zBack - 0.4), V(x, rim + 1, -D / 2 - 1.4), V(x, rim - 9, -D / 2 - 1.4)]);
        },
        // an air stone (or a bar) on the floor with its airline up to the rim
        air(g) {
          const x = inX(X(g.x), 2), z = cur.userData.gear.z = -D * 0.3, fy = floorAt(x, z), bar = g.bar ? Math.max(6, g.bar * cmX) : 0;
          if (bar) { const m = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.7, 0.7, bar, 18)), stoneMat()); m.rotation.z = Math.PI / 2; m.position.set(x, fy + 0.6, z); add(m); }
          else { const m = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.9, 0.9, 2.2, 22)), stoneMat()); m.position.set(x, fy + 1.0, z); add(m); }
          const tx = bar ? x - bar / 2 + 0.5 : x;
turned([[0, 0], [0.4, 0], [0.4, 0.5], [0.22, 0.7], [0.22, 1.1], [0, 1.1]], tx, fy + (bar ? 1 : 2), z, dark, 12); pipe([V(tx, fy + 2.4, z), V(tx, fy + 3.6, z), V(tx, fy + 4.4, zBack), V(tx, rim + 1, zBack - 0.4), V(tx, rim + 1, -D / 2 - 1.5), V(tx, rim - 9, -D / 2 - 1.5)], 0.22, pale, 1.6); cup(tx, fy + (surfY - fy) * 0.75, zBack, 0.8);
          out.bubbles.push({ x, z, y0: fy + 1.5, y1: surfY, spread: bar ? bar / 2 : 0.8 }); out.flow = Math.max(out.flow, 0.6);
        },
        // a thin glass pipe down to a small diffuser with a white ceramic disc; a fine mist rises from it
        co2(g) {
          const x = inX(X(g.x), 2), yd = Math.max(floorAt(x, zBack) + 2, Math.min(surfY - 4, Y(g.y))), z = zBack + 0.4;
          pipe([V(x, yd - 0.9, z), V(x + 1.6, yd - 1.5, z), V(x + 1.6, rim + 1, z - 0.4), V(x + 1.6, rim + 1, -D / 2 - 1.4), V(x + 1.6, rim - 7, -D / 2 - 1.4)], 0.24, glass, 1.1); cup(x + 1.6, yd + 4, z, 0.9);
          turned([[0.2, -1], [0.45, -0.5], [1.05, 0.05], [1.2, 0.6], [1.2, 1]], x, yd, z, glass, 26); turned([[0, 0], [1.12, 0], [1.12, 0.18], [0, 0.18]], x, yd + 0.6, z, dull(0xf4f6f5), 24);
          if (g.on) out.bubbles.push({ x, z, y0: yd + 0.7, y1: surfY, spread: 0.5, fine: true });
        }
,
        // a circulation pump held on the side glass by its magnet, nozzle pointing into the tank
        wave(g) {
          const left = g.dir >= 0, x = left ? -W / 2 + 1.6 : W / 2 - 1.6, y = Math.max(floorAt(x, -D * 0.15) + 4, Math.min(surfY - 3, Y(g.y))), z = cur.userData.gear.z = -D * 0.15, d = left ? 1 : -1; cur.userData.gear.y = y;
          // the magnet puck on the glass, a swivel, the round motor and its slotted guard with the blades inside
          // the puck stays flat on the glass; the motor and its nozzle are tipped up or down the way the pump is aimed
          const tip = Math.max(-0.7, Math.min(0.7, g.dy || 0)), head = new THREE.Group(); head.position.set(x, y, z); head.rotation.z = -d * Math.asin(tip); cur.add(head);
          const puck = turned([[0, 0], [1.7, 0], [1.75, 0.25], [1.75, 0.9], [1.5, 1.15], [0.7, 1.2], [0.7, 1.7], [0, 1.7]], 0, 0, 0, dark, 28); puck.rotation.z = -d * Math.PI / 2; puck.position.set(x - d * 1.4, y, z);
          const turn = (m, px) => { m.rotation.z = -d * Math.PI / 2; m.position.set(px - x, 0, 0); head.add(m); return m; };
          turn(turned([[0, 0], [0.9, 0], [1.45, 0.45], [1.65, 1.1], [1.65, 2.2], [1.75, 2.3], [1.75, 2.6], [0, 2.6]], 0, 0, 0, grey, 30), x);
          turn(turned([[1.76, 0], [1.8, 0.12], [1.76, 0.24]], 0, 0, 0, mat(0x2f8fb8), 30), x + d * 2.25);
          const guard = paint(256, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#ffffff'; for (let k = 0; k < 20; k++) c.fillRect(k * w / 20, 0, w / 20 * 0.42, h); c.fillRect(0, 0, w, 7); c.fillRect(0, h * 0.48, w, 5); c.fillRect(0, h - 7, w, 7); });
          turn(turned([[1.75, 0], [1.85, 0.7], [1.75, 1.6], [1.35, 2]], 0, 0, 0, mat(0x171c21, { map: null, alphaMap: guard, alphaTest: 0.4, side: THREE.DoubleSide }), 36), x + d * 2.5);
          const prop = new THREE.Group(); prop.position.set(d * 3.5, 0, 0); head.add(prop);   // the blades turn while it runs
          for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(keep(new THREE.BoxGeometry(0.12, 1.25, 0.75)), grey), a = k * 2.0944; b.position.set(0, Math.cos(a) * 0.72, Math.sin(a) * 0.72); b.rotation.set(a, 0.6, 0); b.castShadow = true; prop.add(b); }
          out.spins.push({ o: prop, d });
          turn(turned([[0, 0], [0.4, 0], [0.4, 1.2], [0.2, 1.5], [0, 1.5]], 0, 0, 0, dark, 16), x + d * 2.8);
          wire([V(x - d * 0.4, y + 1.5, z), V(x - d * 1.2, y + 3, z), V(x - d * 1.2, rim + 1, z), V(x - d * 3, rim + 1, z), V(x - d * 3, rim - 9, z)]);
          out.jets.push({ x: x + d * 3.8 * Math.cos(Math.asin(tip)), y: y - 3.8 * tip, z, dx: d * Math.cos(Math.asin(tip)), dy: g.dy == null ? 0.04 : -tip, dz: 0.12, reach: W * 0.85, wide: 0.24, strong: true }); out.flow = Math.max(out.flow, 1);
        },
        // the basking lamp for turtles: a dome hanging over the land, with its warm cone of light
        bask(g) {
          const x = inX(X(g.x), 4), r = Math.max(3, g.r * cmX), y = Math.max(H + r * 1.2, Y(g.y)), z = -D * 0.1;
          const dome = new THREE.Mesh(keep(new THREE.SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2)), mat(0x2b2f36, { side: THREE.DoubleSide })); dome.position.set(x, y, z); add(dome);
          const bulb = new THREE.Mesh(keep(new THREE.SphereGeometry(r * 0.38, 12, 8)), keep(new THREE.MeshBasicMaterial({ color: g.on ? (g.uvb ? 0xfff2b0 : 0xffc98a) : 0x8a8f96 }))); bulb.position.set(x, y + r * 0.1, z); cur.add(bulb);
          tube(V(x, y + r, z), V(x, y + r + 6, z), 0.3, dark); tube(V(x, y + r + 6, z), V(x, y + r + 6, -D / 2 - 2), 0.3, dark); tube(V(x, y + r + 6, -D / 2 - 2), V(x, rim - 8, -D / 2 - 2), 0.3, dark);
          if (g.on) { const hgt = Math.max(4, y - surfY + 2), cone = new THREE.Mesh(keep(new THREE.ConeGeometry(r * 1.9, hgt, 20, 1, true)), keep(new THREE.MeshBasicMaterial({ color: g.uvb ? 0xfde68a : 0xfdba74, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }))); cone.position.set(x, y - hgt / 2, z); cur.add(cone); }
        },
        // a clip-on cooling fan on the back rim, blowing across the surface
        // a chiller sits in the cabinet under the tank: what shows at the tank is its two insulated hoses over the back rim,
        // one drawing water from low down, one returning the cooled water just under the surface
        chiller(g) {
          const x = inX(W / 2 - 7, 4), tubeM = mat(0x23282d), z = zBack;
          overRim(x, floorAt(x, z) + 5, 0.75, tubeM, z); turned([[0, 0], [1.1, 0], [1.15, 0.3], [1.15, 3.3], [0.8, 3.6]], x, floorAt(x, z) + 2.2, z, mat(0xffffff, { map: slots(14, 3, '#22282d', '#050708') }));
          overRim(x - 3.4, surfY - 3.5, 0.75, tubeM, z); tube(V(x - 3.4, surfY - 3.5, z), V(x - 3.4, surfY - 3.5, z + 2.4), 0.75, tubeM); cup(x, surfY - 6, z); cup(x - 3.4, surfY - 2, z);
          out.jets.push({ x: x - 3.4, y: surfY - 3.5, z: z + 2.4, dx: 0, dy: -0.15, dz: 1, reach: Math.min(D * 0.7, 26), wide: 1 });
          out.flow = Math.max(out.flow, 0.25);
        },
        fan(g) {
          const x = inX(X(g.x), 5), z = -D / 2 + 0.4;
          const zf = z + 1.25, grille = paint(256, 256, (c, w, h) => { c.fillStyle = '#1d2226'; c.fillRect(0, 0, w, h); c.fillStyle = '#07090a'; c.beginPath(); c.arc(128, 128, 116, 0, 6.3); c.fill();
            c.fillStyle = '#363e44'; for (let k = 0; k < 7; k++) { c.save(); c.translate(128, 128); c.rotate(k * 0.8976); c.beginPath(); c.moveTo(20, -8); c.quadraticCurveTo(80, -46, 108, -20); c.quadraticCurveTo(84, 14, 22, 12); c.fill(); c.restore(); }
            c.strokeStyle = '#8b979c'; c.lineWidth = 3; for (let r = 40; r <= 116; r += 15) { c.beginPath(); c.arc(128, 128, r, 0, 6.3); c.stroke(); } for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(128, 128); c.lineTo(128 + Math.cos(k * 1.5708 + 0.785) * 118, 128 + Math.sin(k * 1.5708 + 0.785) * 118); c.stroke(); } c.fillStyle = '#20262a'; c.beginPath(); c.arc(128, 128, 27, 0, 6.3); c.fill(); });
          block(x, rim + 3.6, z, 7, 7, 2.4, dark, 1); face(x, rim + 3.6, zf, 6.2, 6.2, grille); block(x, rim + 0.3, z - 0.3, 2.6, 1.4, 1.8, dark, 0.3);
          out.flow = Math.max(out.flow, 0.4);
        }
      };
      return {
        group: grp,
        // list: what the planner reported. Returns { bubbles: where bubbles rise, falls: where water drops into the surface, flow: 0…1 }
        build(list) { for (const g of list || []) { try { device(g, g.t === 'canister' ? 'in' : ''); builders[g.t]?.(g); } catch (e) { console.warn('3D gear', g.t, e); } } return out; }
      };
    }
  };
})(window.__SJ);
