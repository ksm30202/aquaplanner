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
  // how each body type uses its tail: [sweep while hovering, sweep at cruising speed, how far the tail quiets in the glide
  // between kicks]. Tall-bodied fish hold station with their pectoral fins, tail nearly still; small shoalers beat in
  // short bursts and coast; fancy tails keep waving. (Sweep is half the tip's travel, in body lengths.)
  const GAIT = { angel: [0.012, 0.075, 0.5], discus: [0.012, 0.085, 0.5], gourami: [0.015, 0.08, 0.5], betta: [0.03, 0.09, 0.3], puffer: [0.012, 0.07, 0.4],
    tetra: [0.04, 0.15, 0.75], danio: [0.04, 0.15, 0.7], barb: [0.035, 0.15, 0.7], bitterling: [0.035, 0.14, 0.7],
    goldfish: [0.065, 0.135, 0.3], guppy: [0.06, 0.13, 0.35], platy: [0.05, 0.13, 0.4], swordtail: [0.05, 0.13, 0.4],
    crucian: [0.02, 0.17, 0.6], cichlid: [0.02, 0.14, 0.55], arowana: [0.03, 0.16, 0.4] };
  const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

  SJ.View3dSwim = {
    // env: { W, D, H, surfY, floorAt(x, z), solids() → [{ x, z, rx, rz, top }] }
    make(env) {
      const { W, D, H, surfY, floorAt } = env;
      const schools = new Map(); let all = [];
      // two bodies never share the same water: each is a line from head to tail with some thickness. Where they touch, both give way
      // a little at a time (the smaller one more); an animal on the bottom stays put and the swimmer goes over or round it
      const yawOf = (f) => (f.sw ? f.sw.yaw : f.yaw3 != null ? f.yaw3 : f.m.rotation.y), T = [-1, -0.5, 0, 0.5, 1];
      const giveWay = (dt) => {
        for (let i = 0; i < all.length; i++) { const a = all[i], A = a.sw || a.m.position, la = a.m.scale.x, ha = la * (a.asp || 0.4);
          for (let j = i + 1; j < all.length; j++) { const b = all[j], B = b.sw || b.m.position, lb = b.m.scale.x; const ra = a.sw ? 2 : a.floor || a.turt ? 1 : 0, rb = b.sw ? 2 : b.floor || b.turt ? 1 : 0; if (!ra && !rb) continue;   // turtles too: two of them walked through each other
            const ex = A.x - B.x, ez = A.z - B.z, r = (la + lb) * 0.55; if (ex * ex + ez * ez > r * r) continue;
            if (ra === 1 && rb === 1 && Math.min(la, lb) > 2.5 && !(a.ent.sp.schooling && b.ent.sp.schooling) && Math.abs(A.y - B.y) < ha + lb * (b.asp || 0.4)) {   // perches, gobies, loaches: a spot each. They move over sideways, so seen from the front they are not one on top of the other
              const go = Math.min((r - Math.hypot(ex, ez)) * 1.5, Math.min(la, lb) * 1.2) * dt * 2, sd = Math.abs(ex) > 0.3 ? Math.sign(ex) : i % 2 ? 1 : -1, lim = la + lb, k = lb / (la + lb);
              a.offX = clamp((a.offX || 0) + sd * go * k, -lim, lim); b.offX = clamp((b.offX || 0) - sd * go * (1 - k), -lim, lim); }
            const hs = (ha + lb * (b.asp || 0.4)) * (ra === 1 && rb === 1 ? 1.1 : 0.46),   // one settling down from above moves aside before it lands on the other
              dy = A.y - B.y; if (Math.abs(dy) >= hs) continue;
            const ya = yawOf(a), yb = yawOf(b), ax = Math.cos(ya) * la * 0.38, az = -Math.sin(ya) * la * 0.38, bx = Math.cos(yb) * lb * 0.38, bz = -Math.sin(yb) * lb * 0.38;
            let m = 1e9, nx = 0, nz = 0; for (const p of T) for (const q of T) { const x = ex + ax * p - bx * q, z = ez + az * p - bz * q, d = x * x + z * z; if (d < m) { m = d; nx = x; nz = z; } }
            m = Math.sqrt(m); const w = (la + lb) * (ra === 1 && rb === 1 ? 0.14 : 0.115); if (m >= w) continue;
            if (m < 0.05 * w) { nx = -ex || 0.01; nz = -ez || 0.01; const h = Math.hypot(nx, nz); nx /= -h; nz /= -h; } else { nx /= m; nz /= m; }
            const go = Math.min(w - m, hs - Math.abs(dy), (0.6 + Math.min(la, lb) * 1.6) * dt), up = (dy || (i % 2 ? 0.01 : -0.01)) > 0 ? 1 : -1;
            const both = ra === rb, ka = both ? lb / (la + lb) : ra > rb ? 1 : 0, kb = 1 - ka;   // the free swimmer goes round the one on the bottom, a fish on the bottom round a shrimp or a snail
            const move = (f, P, k, s) => { if (!k) return; if (f.sw) { P.x += nx * go * k * s; P.z += nz * go * k * s; P.y += (both ? up * s : 1) * go * k * 0.9; } else { const lim = la + lb; f.halt = 0.35; if (f.gx != null) f.gx += nx * go * k * s; f.z += nz * go * k * s; f.offX = clamp((f.offX || 0) + nx * go * k * s, -lim, lim); f.offZ = clamp((f.offZ || 0) + nz * go * k * s * 1.6, -lim, lim); } };   // on the bottom each keeps to a place of its own beside the other
            move(a, A, ka, 1); move(b, B, kb, -1); } } };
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
          all = [...list].filter(f => f.m && f.m.visible !== false); giveWay(dt);
          for (const sc of schools.values()) { sc.n = 0; sc.hx = sc.hz = 0; sc.sx = sc.sy = sc.sz = 0; sc.band0 = 0; sc.members.length = 0; }
          for (const f of all) { if (!f.sw || !f.ent.sp.schooling) continue; const id = f.ent.sp.id;
            let sc = schools.get(id); if (!sc) { sc = { wp: null, wt: 0, hx: 0, hz: 0, n: 0, sx: 0, sy: 0, sz: 0, band0: 0, members: [] }; schools.set(id, sc); }
            sc.hx += Math.cos(f.sw.yaw); sc.hz -= Math.sin(f.sw.yaw); sc.n++; sc.sx += f.sw.x; sc.sy += f.sw.y; sc.sz += f.sw.z; sc.band0 += f.sw.band; sc.members.push(f); }
          for (const [id, sc] of schools) { if (!sc.n) { schools.delete(id); continue; }
            const c = { x: sc.sx / sc.n, y: sc.sy / sc.n, z: sc.sz / sc.n }, len = sc.members[0].len || 4; sc.wt -= dt;
            if (!sc.wp || sc.wt <= 0 || Math.hypot(sc.wp.x - c.x, sc.wp.y - c.y, sc.wp.z - c.z) < len * 4) {   // moved on before they get there, so a shoal keeps cruising
              let bestW = null, bestD = -1;
              for (let i = 0; i < 4; i++) { const w = pick(c, len * 2, sc.band0 / sc.n, true); let dmin = Math.abs(w.x - c.x) * 0.5 + 1;
                for (const o2 of schools.values()) if (o2 !== sc && o2.wp) dmin = Math.min(dmin, Math.hypot(w.x - o2.wp.x, (w.z - o2.wp.z) * 0.7));
                if (dmin > bestD) { bestD = dmin; bestW = w; } }
              sc.wp = bestW; sc.wt = 5 + Math.random() * 6; } }
        },
        // one swimmer, one frame. simX/simY: where the planner has this fish; o: { lit, feeding, sick (0…1), half (half its height, cm) }
        // A fish only ever moves the way it is pointing: it turns its head toward where it wants to go at a limited rate
        // and swims forward, so it comes round in an arc and never slides sideways or backs up.
        step(f, dt, simX, simY, len, o) {
          const s = f.sw, sp = f.ent.sp; f.len = len; s.tm = (s.tm ?? Math.random() * 60) + dt;
          const pace = (PACE[sp.shape] || 1.5) * (o.lit ? 1 : 0.35) * (1 - 0.6 * clamp(o.sick || 0, 0, 1));
          const cruise = clamp(len * pace, 1.5, W * 0.3), { bx, bz } = box(len), half = o.half || len * 0.2;
          s.band += (simY - s.band) * Math.min(1, dt * 0.25);
          // where to
          let tx, ty, tz, rest = false;
          if (o.feeding) { tx = simX; ty = simY; tz = clamp(s.o[2] * D * 0.5, -bz, bz); }
          else if (sp.schooling && schools.get(sp.id)?.wp) { const sc = schools.get(sp.id), R = len * (2 + 0.9 * Math.sqrt(sc.n));   // a loose shoal, longer than it is tall
            // its place in the shoal is not fixed: it wanders, so the group keeps reshuffling like a real one
            const ox = s.o[0] + 0.3 * Math.sin(s.tm * 0.23 + s.o[2] * 40), oy = s.o[1] + 0.25 * Math.sin(s.tm * 0.31 + s.o[0] * 40), oz = s.o[2] + 0.3 * Math.sin(s.tm * 0.19 + s.o[1] * 40);
            tx = sc.wp.x + ox * R * 3; ty = sc.wp.y + oy * R * 1.1; tz = sc.wp.z + oz * R * 2.2; }
          else { s.wt -= dt;
            if (!s.wp || s.wt <= 0 || Math.hypot(s.wp.x - s.x, s.wp.y - s.y, s.wp.z - s.z) < len * 1.5) {
              if (s.wp && !s.wp.rest && Math.random() < 0.25) { s.wp = { x: s.x, y: s.y, z: s.z, rest: true }; s.wt = 1.2 + Math.random() * 2; }   // hangs in place for a moment
              else { s.wp = pick(s, len, s.band, true); s.wt = 4 + Math.random() * 6; if (Math.random() < 0.18) { s.dart = 0.5 + Math.random() * 0.5; s.kick = 1; } } }   // now and then it darts off
            tx = s.wp.x; ty = s.wp.y; tz = s.wp.z; rest = !!s.wp.rest; }
          // in a shoal, one hangs back for a moment while the others go by, then catches up
          if (sp.schooling && !o.feeding) { s.idle = (s.idle || 0) - dt; if (s.idle < -3 && Math.random() < dt * 0.06) s.idle = 0.8 + Math.random() * 1.4; if (s.idle > 0) rest = true; }
          tx = clamp(tx, -bx, bx); tz = clamp(tz, -bz, bz);
          // the way it wants to go: toward that point, away from close neighbours, round stones and wood, off the glass
          let dx = tx - s.x, dz = (tz - s.z) * 0.6, lift = 0; const dist = Math.hypot(dx, dz) || 1e-6; dx /= dist; dz /= dist;
          const along = (tx - s.x) * Math.cos(s.yaw) - (tz - s.z) * Math.sin(s.yaw);   // how far ahead of it its goal is
          if (dist > len * 2 && !o.feeding) {   // never a ruled line: the heading meanders a little on the way
            const a = Math.atan2(-dz, dx) + Math.sin(s.tm * 0.7 + s.o[0] * 20) * 0.32 + Math.sin(s.tm * 1.9 + s.o[1] * 20) * 0.12; dx = Math.cos(a); dz = -Math.sin(a); }
          if (sp.schooling && !o.feeding) { const sc = schools.get(sp.id); if (sc && sc.n > 1) { dx += sc.hx / sc.n * 0.7; dz += sc.hz / sc.n * 0.7; } }   // and turns with its neighbours
          if (sp.schooling) { const sc = schools.get(sp.id); if (sc) for (const g of sc.members) { if (g === f) continue; const q = g.sw, ex = s.x - q.x, ez = s.z - q.z, d = Math.hypot(ex, s.y - q.y, ez), r = len * 1.3;
            if (d < r && d > 1e-4) { const k = (r - d) / r * 1.6 / d; dx += ex * k; dz += ez * k; lift += (s.y - q.y) * k * 0.5; } } }
          for (const g of all) { if (g === f || (sp.schooling && g.ent.sp.id === sp.id)) continue;   // anyone else on the way is given a berth in good time
            const q = g.sw || g.m.position, lg = g.m.scale.x, r = (len + lg) * 0.75, ex = s.x - q.x, ez = s.z - q.z, d = Math.hypot(ex, ez); if (d > r || d < 1e-4) continue;
            const ey = s.y - q.y, hs = half + lg * (g.asp || 0.4) * 0.5; if (Math.abs(ey) > hs * 1.5) continue;
            const k = (r - d) / r * 1.5 * Math.min(1, lg / len) / d; dx += ex * k; dz += ez * k; lift += g.sw ? Math.sign(ey || s.o[1]) * (r - d) / r * 0.5 : (r - d) / r; }
          for (const so of env.solids()) { const ex = s.x - so.x, ez = s.z - so.z, rx = so.rx + len * 0.8, rz = so.rz + len * 0.6;
            if (s.y - half < so.top && Math.abs(ex) < rx && Math.abs(ez) < rz) { const sg = ez >= 0 ? 1 : -1, room = sg > 0 ? bz - (so.z + so.rz) : (so.z - so.rz) + bz;
              if (room > len * 1.2) { dz += sg * 2.2; dx += (ex >= 0 ? 1 : -1) * 0.6; } else lift += 2; } }
          if (s.fm > 0.12 && s.fw) { const k = Math.min(1.6, s.fm * 2.5); dx -= s.fw.x * k; dz -= s.fw.z * k; }
          const wallX = (bx - Math.abs(s.x)) / (len * 1.5), wallZ = (bz - Math.abs(s.z)) / (len * 1.5);
          if (wallX < 1) dx -= Math.sign(s.x) * (1 - wallX) * 1.5; if (wallZ < 1) dz -= Math.sign(s.z) * (1 - wallZ) * 1.5;
          // turn the head that way, no faster than this kind of fish can
          const hd = Math.hypot(dx, dz), near = dist < len * 1.2 && !o.feeding;
          let turn = 0;
          if (hd > 1e-3 && !(rest && (near || s.idle > 0))) { const d = wrap(Math.atan2(-dz, dx) - s.yaw), rate = (1.6 + 1.4 * Math.min(1.5, pace)) * (1 + 0.8 * s.kick);
            turn = clamp(d, -rate * dt, rate * dt); s.yaw = wrap(s.yaw + turn); s.turnBy = Math.abs(d); }
          const tr = turn / Math.max(0.001, dt);
          s.roll += (clamp(-tr * 0.09, -0.3, 0.3) - s.roll) * Math.min(1, dt * 4);
          s.curve = (s.curve || 0) + (clamp(-tr * 0.14, -0.32, 0.32) - (s.curve || 0)) * Math.min(1, dt * 6);   // the body bows through a turn, tail trailing on the arc
          // a tail kick, then a glide; slower through a tight turn, nearly still while it rests or picks at food
          s.kt -= dt; if (s.kt <= 0) { s.kick = 1; s.kt = (0.7 + Math.random() * 1.7) / Math.max(0.5, pace); }
          s.kick *= Math.exp(-dt * 2.2);
          const slow = rest ? 0.12 : (o.feeding && dist < len * 1.5) ? 0.2 : 1;
          s.dart = Math.max(0, (s.dart || 0) - dt);
          const keepUp = sp.schooling && !o.feeding ? clamp(1 + along / (len * 6), 0.65, 1.7) : 1;   // stragglers hurry, leaders ease off
          const want = cruise * (0.5 + 0.9 * s.kick) * (1 - 0.45 * Math.min(1, (s.turnBy || 0) / 2)) * slow * (o.feeding ? 1.4 : 1) * keepUp * (s.dart > 0 ? 2.4 : 1);
          s.v = (s.v || 0) + (want - (s.v || 0)) * Math.min(1, dt * 2.5);
          // up and down gently toward its level, never faster than it swims
          const wy = clamp((ty - s.y) * 0.6 + lift * cruise * 0.3, -0.35 * Math.max(s.v, cruise * 0.3), 0.35 * Math.max(s.v, cruise * 0.3));
          s.vy += (wy - s.vy) * Math.min(1, dt * 2);
          s.vx = Math.cos(s.yaw) * s.v; s.vz = -Math.sin(s.yaw) * s.v;
          // the current carries it (small fish more than big ones); in a strong one it turns to face upstream and works harder
          if (env.flow) { const fw = env.flow(s.x, s.y, s.z, s.fw || (s.fw = { x: 0, y: 0, z: 0 })), fm = Math.hypot(fw.x, fw.y, fw.z); s.fm = (s.fm || 0) + (fm - (s.fm || 0)) * Math.min(1, dt * 3);
            if (fm > 0.01) { const push = 10 / (1 + len * 0.12); let px = fw.x * push, pz = fw.z * push;
              // a fish heading into the current holds its ground: the water may slow it, never carry it tail-first
              const hx = Math.cos(s.yaw), hz = -Math.sin(s.yaw), along = px * hx + pz * hz;
              if (along < 0) { const own = Math.max(0, (s.vx || 0) * hx + (s.vz || 0) * hz), cut = along + Math.min(-along, own * 0.85); px -= hx * cut; pz -= hz * cut; }
              s.x += px * dt; s.y += fw.y * push * 0.5 * dt; s.z += pz * dt; } }
          s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt;
          // inside the glass, above the substrate (its belly clear of the floor where it is), under the surface
          s.x = clamp(s.x, -bx, bx); s.z = clamp(s.z, -bz, bz);
          const lo = floorAt(s.x, s.z) + half + 0.6, hi = surfY - half - 0.4;
          if (hi > lo) { if (s.y < lo) { s.y += (lo - s.y) * Math.min(1, dt * 8); if (s.y < lo - 0.5) s.y = lo - 0.5; s.vy = Math.max(0, s.vy); } else if (s.y > hi) { s.y = hi; s.vy = Math.min(0, s.vy); } } else s.y = (lo + hi) / 2;
          s.pitch += (clamp(Math.atan2(s.vy, s.v + len * 0.5), -0.4, 0.4) - s.pitch) * Math.min(1, dt * 4);
          s.moving = clamp(s.v / (cruise * 1.2), 0, 1);
          const gt = GAIT[sp.shape] || [0.035, 0.13, 0.5];   // the tail works hard on the kick and settles in the glide
          s.amp = gt[0] + (gt[1] - gt[0]) * Math.min(1, s.moving * 1.1) * ((1 - gt[2]) + gt[2] * Math.min(1, s.kick * 1.6)) + (s.dart > 0 ? 0.04 : 0);
          s.beat = 3.5 + s.moving * 7 + s.kick * 9 + Math.min(6, (s.fm || 0) * 9);
          s.amp += Math.min(0.05, (s.fm || 0) * 0.07);
          s.bob = Math.sin(s.tm * 1.1 + s.o[0] * 30) * len * 0.05 * (1 - s.moving * 0.7);   // hovering fish rise and sink a touch
        }
      };
    }
  };
})(window.__SJ);
