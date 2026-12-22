// app/features/view3d-fish.js — 🐟 how free-swimming fish move in the 3D view.
// The 2D planner moves its fish across a flat picture; the 3D tank has depth, so here the open-water swimmers get a
// path of their own in three dimensions: they steer toward a point in the water, speed up with a tail kick and glide,
// turn in an arc, keep clear of stones and wood, and shoaling kinds travel as a group.
// What stays shared with the planner: which animals there are, the layer of water each keeps to, feeding (they go
// where the planner's fish go for the food), illness and lights-out (slower). Bottom dwellers, snails, shrimp and
// turtles are not handled here: they keep following the planner, which knows the stones and ramps they sit on.
(function (SJ) {
  'use strict';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // body lengths per second when cruising, by body shape
  const PACE = { danio: 2.6, tetra: 2.0, barb: 2.0, guppy: 1.7, platy: 1.5,
    swordtail: 1.6, crucian: 1.1, angel: 0.7, discus: 0.65, betta: 0.75, gourami: 0.85, goldfish: 0.9, puffer: 0.85, arowana: 0.9, cichlid: 1.1, bitterling: 1.4 };
  const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

  SJ.View3dSwim = {
    // env: { W, D, H, surfY, floorAt(x, z), solids() → [{ x, z, rx, rz, top }] }
    make(env) {
      const { W, D, H, surfY, floorAt } = env;
      const schools = new Map();
      const box = (len) => ({ bx: Math.max(1, W / 2 - 1 - len * 0.5), bz: Math.max(0.5, D / 2 - 1 - len * 0.4) });
      const pick = (s, len, band, far) => {
        const { bx, bz } = box(len); let x = 0, z = 0, best = -1;
        for (let i = 0; i < (far ? 2 : 1); i++) { const cx = (Math.random() * 2 - 1) * bx, cz = (Math.random() * 2 - 1) * bz * 0.85, d = Math.abs(cx - s.x) + Math.abs(cz - s.z) * 0.5; if (d > best) { best = d; x = cx; z = cz; } }
        const lo = floorAt(x, z) + 1.2 + len * 0.4, hi = surfY - 1 - len * 0.35;
        return { x, y: clamp(band + (Math.random() - 0.5) * H * 0.22, Math.min(lo, hi), hi), z };
      };
      return {
        // a new swimmer starts where the planner has it
        add(f, x, y, z) {
          f.sw = { x, y, z, vx: 0, vy: 0, vz: 0, yaw: (f.ent.facing || 1) < 0 ? Math.PI : 0, pitch: 0, roll: 0, kick: 0, kt: Math.random() * 1.5, wp: null, wt: 0, band: y, moving: 0,
            o: [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5] };
        },
        // called once per frame before the swimmers: each shoal has one point it is heading for
        begin(list, dt) {
          for (const sc of schools.values()) { sc.n = 0; sc.sx = sc.sy = sc.sz = 0; sc.band0 = 0; sc.members.length = 0; }
          for (const f of list) { if (!f.sw || !f.ent.sp.schooling) continue; const id = f.ent.sp.id;
            let sc = schools.get(id); if (!sc) { sc = { wp: null, wt: 0, n: 0, sx: 0, sy: 0, sz: 0, band0: 0, members: [] }; schools.set(id, sc); }
            sc.n++; sc.sx += f.sw.x; sc.sy += f.sw.y; sc.sz += f.sw.z; sc.band0 += f.sw.band; sc.members.push(f); }
          for (const [id, sc] of schools) { if (!sc.n) { schools.delete(id); continue; }
            const c = { x: sc.sx / sc.n, y: sc.sy / sc.n, z: sc.sz / sc.n }, len = sc.members[0].len || 4; sc.wt -= dt;
            if (!sc.wp || sc.wt <= 0 || Math.hypot(sc.wp.x - c.x, sc.wp.y - c.y, sc.wp.z - c.z) < len * 2) { let bestW = null, bestD = -1;
              for (let i = 0; i < 4; i++) { const w = pick(c, len * 2, sc.band0 / sc.n, true); let dmin = Math.abs(w.x - c.x) * 0.5 + 1;
                for (const o2 of schools.values()) if (o2 !== sc && o2.wp) dmin = Math.min(dmin, Math.hypot(w.x - o2.wp.x, (w.z - o2.wp.z) * 0.7));
                if (dmin > bestD) { bestD = dmin; bestW = w; } }
              sc.wp = bestW; sc.wt = 5 + Math.random() * 6; } }
        },
        // one swimmer, one frame. simX/simY: where the planner has this fish; o: { lit, feeding, sick (0…1) }
        step(f, dt, simX, simY, len, o) {
          const s = f.sw, sp = f.ent.sp; f.len = len;
          const pace = (PACE[sp.shape] || 1.5) * (o.lit ? 1 : 0.35) * (1 - 0.6 * clamp(o.sick || 0, 0, 1));
          const cruise = clamp(len * pace, 1.5, W * 0.3), { bx, bz } = box(len);
          s.band += (simY - s.band) * Math.min(1, dt * 0.25);
          // where to
          let tx, ty, tz;
          if (o.feeding) { tx = simX; ty = simY; tz = clamp(s.o[2] * D * 0.5, -bz, bz); }
          else if (sp.schooling && schools.get(sp.id)?.wp) { const sc = schools.get(sp.id), R = len * (2 + 0.9 * Math.sqrt(sc.n));   // a loose shoal, longer than it is tall
            tx = sc.wp.x + s.o[0] * R * 3; ty = sc.wp.y + s.o[1] * R * 1.1; tz = sc.wp.z + s.o[2] * R * 2.2; }
          else { s.wt -= dt;
            if (!s.wp || s.wt <= 0 || Math.hypot(s.wp.x - s.x, s.wp.y - s.y, s.wp.z - s.z) < len * 1.5) {
              if (s.wp && Math.random() < 0.25) { s.wp = { x: s.x + (Math.random() - 0.5) * len, y: s.y, z: s.z }; s.wt = 1.2 + Math.random() * 2; }   // hangs in place for a moment
              else { s.wp = pick(s, len, s.band, true); s.wt = 4 + Math.random() * 6; } }
            tx = s.wp.x; ty = s.wp.y; tz = s.wp.z; }
          tx = clamp(tx, -bx, bx); tz = clamp(tz, -bz, bz);
          let dx = tx - s.x, dy = ty - s.y, dz = (tz - s.z) * 0.6; const dist = Math.hypot(dx, dy, dz) || 1e-6;
          // a tail kick, then a glide
          s.kt -= dt; if (s.kt <= 0) { s.kick = 1; s.kt = (0.7 + Math.random() * 1.7) / Math.max(0.5, pace); }
          s.kick *= Math.exp(-dt * 2.2);
          const want = cruise * Math.min(1, dist / (len * 2)) * (0.55 + 1.0 * s.kick) * (o.feeding ? 1.5 : 1);
          let ax = dx / dist * want, ay = dy / dist * want * 0.7, az = dz / dist * want;
          // room between neighbours of the same shoal
          if (sp.schooling) { const sc = schools.get(sp.id); if (sc) for (const g of sc.members) { if (g === f) continue; const q = g.sw, ex = s.x - q.x, ey = s.y - q.y, ez = s.z - q.z, d = Math.hypot(ex, ey, ez), r = len * 1.15;
            if (d < r && d > 1e-4) { const k = (r - d) / r * cruise * 1.2 / d; ax += ex * k; ay += ey * k * 0.5; az += ez * k; } } }
          // round stones and wood (through the depth of the tank, or over the top), not through them
          for (const so of env.solids()) { const ex = s.x - so.x, ez = s.z - so.z;
            if (s.y < so.top + len * 0.3 && Math.abs(ex) < so.rx + len * 0.6 && Math.abs(ez) < so.rz + len * 0.5) { const sg = ez >= 0 ? 1 : -1, room = sg > 0 ? bz - (so.z + so.rz) : (so.z - so.rz) + bz;
              if (room > len) az += sg * cruise * 1.4; else ay += cruise * 1.2; } }
          const k = Math.min(1, dt * 2.4); s.vx += (ax - s.vx) * k; s.vy += (ay - s.vy) * k; s.vz += (az - s.vz) * k;
          s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
          const lo = floorAt(s.x, s.z) + 0.8 + len * 0.35, hi = surfY - 0.6 - len * 0.3;
          if (s.x < -bx) { s.x = -bx; s.vx = Math.max(0, s.vx); } else if (s.x > bx) { s.x = bx; s.vx = Math.min(0, s.vx); }
          if (s.z < -bz) { s.z = -bz; s.vz = Math.max(0, s.vz); } else if (s.z > bz) { s.z = bz; s.vz = Math.min(0, s.vz); }
          if (hi > lo) { if (s.y < lo) { s.y = lo; s.vy = Math.max(0, s.vy); } else if (s.y > hi) { s.y = hi; s.vy = Math.min(0, s.vy); } } else s.y = (lo + hi) / 2;
          // the body points along its path
          const hs = Math.hypot(s.vx, s.vz);
          if (hs > 0.25) { const d = wrap(Math.atan2(-s.vz, s.vx) - s.yaw), st = d * Math.min(1, dt * 5); s.yaw = wrap(s.yaw + st); s.roll += (clamp(-st / Math.max(0.001, dt) * 0.07, -0.35, 0.35) - s.roll) * Math.min(1, dt * 4); }
          else s.roll *= Math.exp(-dt * 3);
          s.pitch += (clamp(Math.atan2(s.vy, hs + len * 0.5), -0.45, 0.45) - s.pitch) * Math.min(1, dt * 4);
          s.moving = clamp(Math.hypot(hs, s.vy) / (cruise * 1.3), 0, 1);
        }
      };
    }
  };
})(window.__SJ);
