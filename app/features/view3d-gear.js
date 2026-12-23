// app/features/view3d-gear.js — 🔧 the equipment in the 3D view: filters (canister pipes, sponge, hang-on, internal,
// overhead, sump overflow), heater, air stone and CO₂ diffuser, built as simple bodies where the planner has them.
// The planner reports where each device sits in its side view (SJ._capGear, filled while it draws); here they get a
// place in depth as well: against the back glass, where such gear is normally kept out of the way.
(function (SJ) {
  'use strict';

  SJ.View3dGear = {
    // env: { THREE, W, D, H, surfY, floorAt, keep, X(px), Y(py), cmX (cm per drawn px across), cmY (… up), real }
    make(env) {
      const { THREE, W, D, H, surfY, floorAt, keep, X, Y, cmX, cmY, real } = env;
      const grp = new THREE.Group(), zBack = -D / 2 + 1.6, rim = H + 0.6;
      const mat = (color, o) => keep(new THREE.MeshLambertMaterial(Object.assign({ color }, o || {})));
      const glass = mat(real ? 0xcfe8ee : 0x9fb5ad, { transparent: true, opacity: real ? 0.42 : 0.9 });
      const dark = mat(0x1f2933), grey = mat(0x4b5563), foam = mat(0x15181c), pale = mat(0xe5e7eb), lime = mat(0x6b8f71);
      // every device is a group of its own, so it can be picked up and slid along the glass in arrange mode
      let cur = grp;
      const device = (g, part) => { cur = new THREE.Group(); cur.userData.gear = { t: g.t, fid: g.fid, i: g.i, part, z: zBack }; grp.add(cur); return cur; };
      const add = (m) => { m.castShadow = true; cur.add(m); return m; };
      // a round tube from a to b
      const tube = (a, b, r, m) => { const d = new THREE.Vector3().subVectors(b, a), len = d.length(); if (len < 0.01) return null;
        const g = keep(new THREE.CylinderGeometry(r, r, len, 10, 1)), me = new THREE.Mesh(g, m);
        me.position.copy(a).addScaledVector(d, 0.5); me.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return add(me); };
      const box = (x, y, z, w, h, d, m) => { const me = new THREE.Mesh(keep(new THREE.BoxGeometry(w, h, d)), m); me.position.set(x, y, z); return add(me); };
      const V = (x, y, z) => new THREE.Vector3(x, y, z);
      const inX = (x, m) => Math.max(-W / 2 + m, Math.min(W / 2 - m, x));
      // a pipe that comes over the back rim and runs down inside the glass to y
      const overRim = (x, y, r, m, z) => { const zz = z ?? zBack; tube(V(x, rim + 1.2, zz), V(x, y, zz), r, m); tube(V(x, rim + 1.2, zz), V(x, rim + 1.2, -D / 2 - 1.5), r, m); tube(V(x, rim + 1.2, -D / 2 - 1.5), V(x, rim - 6, -D / 2 - 1.5), r, m); };
      const out = { bubbles: [], falls: [], jets: [], flow: 0 };   // jets: where water is pushed out, and which way: { x, y, z, dx, dy, dz, reach (cm), wide }

      const builders = {
        // intake with a strainer near the floor, and an outlet pipe that turns into the tank under the surface
        canister(g) {
          const xi = inX(X(g.inX), 2), xo = inX(X(g.outX), 2), yb = Math.max(floorAt(xi, zBack) + 3, Y(g.inBot)), yo = Math.min(surfY - 1.5, Y(g.outY));
          overRim(xi, yb, 0.75, glass); tube(V(xi, yb + 0.2, zBack), V(xi, yb - 3, zBack), 1.0, real ? glass : lime);
          device(g, 'out');
          overRim(xo, yo, 0.75, glass); tube(V(xo, yo, zBack), V(xo + g.dir * 2.2, yo - 0.6, zBack + 1.6), 0.75, glass);
          const lip = new THREE.Mesh(keep(new THREE.CylinderGeometry(1.5, 0.75, 1.4, 12, 1, true)), glass); lip.position.set(xo + g.dir * 2.6, yo - 0.7, zBack + 1.9); lip.rotation.set(Math.PI / 2 - 0.3, 0, -g.dir * 0.9); add(lip);
          out.jets.push({ x: xo + g.dir * 3.2, y: yo - 0.8, z: zBack + 2.2, dx: g.dir, dy: -0.06, dz: 0.4, reach: W * 0.55, wide: 0.16 }); out.flow = Math.max(out.flow, 0.7);
        },
        // two foam cylinders on a lift tube, driven by air: bubbles rise from it
        sponge(g) {
          const x = inX(X(g.x), 3.5), z = zBack + 1.4, h = Math.max(4, g.h * cmY), yb = Math.max(floorAt(x, z) + 0.6, Y(g.y) - h);
          for (const dx of [-1.9, 1.9]) { const m = new THREE.Mesh(keep(new THREE.CylinderGeometry(1.7, 1.7, h, 14)), foam); m.position.set(x + dx, yb + h / 2, z); add(m);
            const cap = new THREE.Mesh(keep(new THREE.CylinderGeometry(1.8, 1.8, 0.5, 14)), grey); cap.position.set(x + dx, yb + h + 0.2, z); add(cap); }
          tube(V(x - 1.9, yb + h * 0.75, z), V(x + 1.9, yb + h * 0.75, z), 0.5, grey);
          const top = Math.min(surfY - 1, yb + h + 7); tube(V(x, yb + h * 0.75, z), V(x, top, z), 0.8, glass);
          tube(V(x + 0.9, top - 1, z), V(x + 0.9, rim + 1, zBack - 0.6), 0.16, pale);
          out.bubbles.push({ x, z, y0: yb + h, y1: top }); out.flow = Math.max(out.flow, 0.5);
        },
        // a box hanging on the back rim: intake tube inside, water spilling back over the lip
        hob(g) {
          const x = inX(X(g.x), 6), yb = Math.max(floorAt(x, zBack) + 3, Y(g.bot));
          box(x, rim - 3.2, -D / 2 - 3, 11, 9, 5.5, dark); box(x, rim + 1.2, -D / 2 - 1.2, 11, 0.8, 4.4, grey);
          tube(V(x + 3.6, rim + 0.8, zBack), V(x + 3.6, yb, zBack), 0.8, glass); tube(V(x + 3.6, yb + 0.3, zBack), V(x + 3.6, yb - 2.5, zBack), 1.0, dark);
          box(x - 1.5, rim + 0.3, -D / 2 + 1.1, 7, 0.5, 2.4, grey);
          out.falls.push({ x: x - 1.5, z: -D / 2 + 2.2, w: 6.4, top: rim + 0.3 }); out.jets.push({ x: x - 1.5, y: surfY - 0.4, z: -D / 2 + 2.4, dx: 0, dy: -0.75, dz: 0.65, reach: Math.min(H * 0.45, D * 0.7), wide: 0.3, w: 5 }); out.flow = Math.max(out.flow, 1);
        },
        // a motor box under water on the glass
        internal(g) {
          const x = inX(X(g.x), 2.5), h = Math.max(6, g.h * cmY), yt = Math.min(surfY - 1, Y(g.y));
          box(x, yt - h / 2, zBack + 0.6, 3.6, h, 3.2, dark); box(x, yt - h * 0.18, zBack + 0.6, 3.8, 0.4, 3.4, grey);
          tube(V(x, yt - 1.5, zBack + 0.6), V(x + g.dir * 3, yt - 1.5, zBack + 1.6), 0.6, grey); tube(V(x, yt, zBack + 0.6), V(x, rim + 1, zBack - 0.6), 0.14, dark);
          out.jets.push({ x: x + g.dir * 3.4, y: yt - 1.5, z: zBack + 1.8, dx: g.dir, dy: 0, dz: 0.3, reach: W * 0.45, wide: 0.16 }); out.flow = Math.max(out.flow, 0.7);
        },
        // a filter tray lying across the top at the back, fed by a pump pipe, raining back along its length
        overhead(g) {
          const x = inX(X(g.x), 3), yb = Math.max(floorAt(x, zBack) + 3, Y(g.bot)), tw = W * 0.72, td = Math.min(D * 0.36, 14);
          box(0, rim + 3.4, -D / 2 + td / 2, tw, 4.6, td, dark); box(0, rim + 5.9, -D / 2 + td / 2, tw + 0.6, 0.5, td + 0.6, grey);
          tube(V(x, rim + 1.2, zBack + 1), V(x, yb, zBack + 1), 0.85, glass); box(x, yb - 1.6, zBack + 1, 2.8, 4, 2.8, dark);
          out.falls.push({ x: -x * 0.6, z: -D / 2 + td * 0.7, w: Math.min(10, tw * 0.3), top: rim + 1.1 }); out.jets.push({ x: -x * 0.6, y: surfY - 0.4, z: -D / 2 + td * 0.7, dx: 0, dy: -0.8, dz: 0.5, reach: Math.min(H * 0.45, D * 0.7), wide: 0.3, w: Math.min(10, tw * 0.3) * 0.8 }); out.flow = Math.max(out.flow, 1);
        },
        // the overflow box in a back corner: surface water spills in and drains to the sump under the tank
        sump(g) {
          const w = Math.max(5, g.w * cmX), x = inX(X(g.x) + w / 2, w / 2 + 0.4), d = Math.min(8, D * 0.25), top = surfY + 0.4;
          const m = mat(0x10161c, { transparent: true, opacity: 0.82 });
          box(x, top / 2, -D / 2 + d / 2 + 0.3, w, top, d, m);
          for (let i = 0; i < 6; i++) box(x - w / 2 + (i + 0.5) * w / 6, top + 0.5, -D / 2 + d + 0.3, w / 12, 1, 0.3, grey);
          out.flow = Math.max(out.flow, 0.9);
        },
        // a glass tube with a dark core and a cap, its cord going up over the rim
        heater(g) {
          const x = inX(X(g.x), 2), len = Math.max(8, Math.min(H * 0.7, g.len * cmY)), yt = Math.min(surfY - 1.2, Y(g.y)), yb = Math.max(floorAt(x, zBack) + 1.5, yt - len), z = zBack + 0.3;
          tube(V(x, yt, z), V(x, yb, z), 1.05, mat(0xdcecf0, { transparent: true, opacity: 0.45 })); tube(V(x, yt - 1, z), V(x, yb + 1, z), 0.55, mat(0x2b2f36));
          tube(V(x, yt + 1.6, z), V(x, yt - 0.2, z), 1.2, dark); tube(V(x, yb + 0.2, z), V(x, yb - 0.6, z), 1.15, dark);
          const led = new THREE.Mesh(keep(new THREE.SphereGeometry(0.28, 8, 6)), keep(new THREE.MeshBasicMaterial({ color: 0xff5a36 }))); led.position.set(x, yt + 0.4, z + 1.15); cur.add(led);
          tube(V(x, yt + 1.6, z), V(x, rim + 1, zBack - 0.6), 0.14, dark);
        },
        // an air stone (or a bar) on the floor with its airline up to the rim
        air(g) {
          const x = inX(X(g.x), 2), z = cur.userData.gear.z = -D * 0.3, fy = floorAt(x, z), bar = g.bar ? Math.max(6, g.bar * cmX) : 0;
          if (bar) { const m = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.7, 0.7, bar, 10)), mat(0x6b7280)); m.rotation.z = Math.PI / 2; m.position.set(x, fy + 0.6, z); add(m); }
          else { const m = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.9, 0.9, 2.2, 12)), mat(0x7d8794)); m.position.set(x, fy + 1.0, z); add(m); }
          const tx = bar ? x - bar / 2 + 0.5 : x;
          tube(V(tx, fy + 1.2, z), V(tx, fy + 2.5, zBack), 0.15, pale); tube(V(tx, fy + 2.5, zBack), V(tx, rim + 1, zBack - 0.4), 0.15, pale);
          out.bubbles.push({ x, z, y0: fy + 1.5, y1: surfY, spread: bar ? bar / 2 : 0.8 }); out.flow = Math.max(out.flow, 0.6);
        },
        // a thin glass pipe down to a small diffuser with a white ceramic disc; a fine mist rises from it
        co2(g) {
          const x = inX(X(g.x), 2), yd = Math.max(floorAt(x, zBack) + 2, Math.min(surfY - 4, Y(g.y))), z = zBack + 0.4;
          tube(V(x, rim + 1, zBack - 0.4), V(x, yd + 0.6, z), 0.22, glass);
          const cup = new THREE.Mesh(keep(new THREE.CylinderGeometry(1.1, 0.5, 1.3, 12, 1, true)), glass); cup.position.set(x, yd, z); add(cup);
          const disc = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.95, 0.95, 0.2, 12)), mat(0xf8fafc)); disc.position.set(x, yd + 0.5, z); add(disc);
          if (g.on) out.bubbles.push({ x, z, y0: yd + 0.7, y1: surfY, spread: 0.5, fine: true });
        }
,
        // a circulation pump held on the side glass by its magnet, nozzle pointing into the tank
        wave(g) {
          const left = g.dir >= 0, x = left ? -W / 2 + 1.6 : W / 2 - 1.6, y = Math.max(floorAt(x, -D * 0.15) + 4, Math.min(surfY - 3, Y(g.y))), z = cur.userData.gear.z = -D * 0.15, d = left ? 1 : -1; cur.userData.gear.y = y;
          box(x - d * 1.0, y, z, 0.9, 3.2, 3.2, dark);
          const body = new THREE.Mesh(keep(new THREE.SphereGeometry(1.7, 14, 10)), grey); body.position.set(x + d * 0.9, y, z); body.scale.set(1.2, 1, 1); add(body);
          const cage = new THREE.Mesh(keep(new THREE.CylinderGeometry(1.5, 1.2, 1.6, 12, 1, true)), dark); cage.rotation.z = -d * Math.PI / 2; cage.position.set(x + d * 2.9, y, z); add(cage);
          tube(V(x - d * 0.2, y + 1.4, z), V(x - d * 0.2, rim + 1, z), 0.14, dark);
          out.jets.push({ x: x + d * 3.8, y, z, dx: d, dy: 0.04, dz: 0.12, reach: W * 0.85, wide: 0.24, strong: true }); out.flow = Math.max(out.flow, 1);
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
          const x = inX(W / 2 - 7, 4), hose = mat(0x2b3138), z = zBack;
          overRim(x, floorAt(x, z) + 5, 0.75, hose, z); box(x, floorAt(x, z) + 4, z, 2.2, 3.6, 2.2, foam);
          overRim(x - 3.4, surfY - 3.5, 0.75, hose, z); tube(V(x - 3.4, surfY - 3.5, z), V(x - 3.4, surfY - 3.5, z + 2.4), 0.75, hose);
          out.jets.push({ x: x - 3.4, y: surfY - 3.5, z: z + 2.4, dx: 0, dy: -0.15, dz: 1, reach: Math.min(D * 0.7, 26), wide: 1 });
          out.flow = Math.max(out.flow, 0.25);
        },
        fan(g) {
          const x = inX(X(g.x), 5), z = -D / 2 + 0.4;
          box(x, rim + 3.4, z, 8, 6, 2.4, grey);
          const hub = new THREE.Mesh(keep(new THREE.CylinderGeometry(2.4, 2.4, 2.6, 16)), dark); hub.rotation.x = Math.PI / 2; hub.position.set(x, rim + 3.4, z + 0.1); add(hub);
          box(x, rim + 0.2, z - 0.9, 3, 1.2, 1.2, dark);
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
