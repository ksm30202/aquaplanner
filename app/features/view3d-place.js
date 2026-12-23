// app/features/view3d-place.js — 📍 where things stand in the 3D view.
// The planner's layout is a flat side view (across and up); the 3D tank also has depth and a floor that rises toward
// the back. These are the rules that turn one into the other, kept apart from how the pieces are built or drawn:
//   • depth: the visitor's own choice (a piece moved in 3D) wins; otherwise by zone, with plants gathering round stones
//   • stands: a rooted plant gets one or two smaller companions beside it, so a planted spot is a group, not one stem
//   • inside the glass: nothing pokes through, however wide the piece
//   • on the floor: rooted plants stand on the substrate where they are, with their roots under it
//   • on wood and stone: tied plants sit on the real surface of the piece under them, or on the floor with nothing there
(function (SJ) {
  'use strict';
  const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  SJ.View3dPlace = {
    // env: { THREE, W, D, H (tank, cm), T (the drawn tank's box), floorAt(x, z), lowEnd, cap (what the planner drew),
    //        itemOf(uid) (the saved item), solids (stones and wood that can carry plants, filled in as they are built), root() }
    make(env) {
      const { THREE, W, D, H, T, floorAt, lowEnd, cap, itemOf, solids } = env;

      // ---- depth --------------------------------------------------------------------------------------
      // where a piece goes front to back when nobody has placed it is decided from what it is and where it stands, not
      // from its internal number, so the same tank is laid out the same way every time it is opened
      const sk = (it) => { const o = itemOf(it.uid); return o ? `${o.id}|${o.size || ''}|${Math.round((o.nx || 0) * 500)}` : it.uid; };
      const savedZ = (it) => { const o = itemOf(it.uid); return o && typeof o.nz === 'number' ? (clamp(o.nz, 0.03, 0.97) - 0.5) * D : null; };
      const zoneZ = (it) => {
        const h = hash(sk(it));
        if (it.kind === 'plant') {
          if (it.zone === 'bg') return -D * 0.36 + h * D * 0.14;
          if (it.zone === 'fg') return D * 0.16 + h * D * 0.18;
          if (it.zone === 'fl') return -D * 0.3 + h * D * 0.6;
          return -D * 0.12 + h * D * 0.22;
        }
        if (it.top || it.float) return D * 0.05;
        const big = clamp(it.itemH / T.h, 0, 1);
        // a big background plant drawn behind this piece needs the room at the back: the piece comes forward for it
        const backed = !it.top && cap.items.some(q => q.kind === 'plant' && q.zone === 'bg' && !q.tied && q.itemW > T.w * 0.18 && q.itemH > it.itemH * 0.8 && Math.abs(q.px - it.px) < (q.itemW + it.itemW) * 0.42);
        return -D * 0.12 + (h - 0.5) * D * 0.28 - big * D * 0.12 + (backed ? D * 0.32 : 0);
      };
      // stones and wood take a depth by size, and plants gather around the nearest one: tall ones behind it, low ones in front
      const hardSpots = [];
      for (const it of cap.items) if (it.kind !== 'plant' && !it.top && !it.float) hardSpots.push({ px: it.px, half: it.itemW * 0.5, h: it.itemH, z: savedZ(it) ?? zoneZ(it) });
      const placeZ = (it) => {
        const sz = savedZ(it); if (sz !== null) return sz;
        if (it.top) return -D * 0.32;
        if (it.kind !== 'plant') return zoneZ(it);
        const h = hash(sk(it) + 'z');
        if (it.zone === 'fl') return zoneZ(it);
        let host = null, best = 1e9;
        for (const hs of hardSpots) { const d = Math.abs(it.px - hs.px); if (d < hs.half + it.itemW * 0.35 && d < best) { best = d; host = hs; } }
        if (host) return it.zone === 'fg' ? Math.min(D * 0.42, host.z + D * (0.1 + 0.08 * h)) : Math.max(-D * 0.42, host.z - D * (0.07 + 0.08 * h));
        return clamp(zoneZ(it) + Math.sin(it.px * 0.045 + h * 6) * D * 0.06, -D * 0.42, D * 0.42);   // a gentle wave, not a straight row
      };

      // ---- inside the glass ---------------------------------------------------------------------------
      // p: where the piece's centre wants to be; lo / hi: how far it reaches either side of that centre
      const inGlass = (p, lo, hi, size) => { const m = 0.6, a = -size / 2 + m - lo, b = size / 2 - m - hi; return a > b ? (a + b) / 2 : clamp(p, a, b); };

      // ---- stands of plants ---------------------------------------------------------------------------
      // a planted spot is a small stand, not one stem: the drawing shows a single row, so in depth each rooted plant
      // gets smaller companions beside it and young offshoots in front of and behind it (they move with it as one piece)
      const nPlants = cap.items.filter(q => q.kind === 'plant' && !q.float && q.zone !== 'fl').length;
      const addStand = (grp, it, o) => {
        const subs = [], { built, cx, bottom, wCm } = o;
        if (it.kind !== 'plant' || it.tied || it.top || it.float || it.zone === 'fl') return subs;
        // as many as the tank can carry: a sparsely planted tank gets fuller stands, a crowded one fewer per plant
        const nC = lowEnd ? (built ? 0 : 1) : clamp(Math.floor(40 / Math.max(1, nPlants)), 1, 3), ref = built ? bottom : 0, kids = grp.children.slice(), baseZ = placeZ(it);
        for (let i = 0; i < nC; i++) {
          const h1 = hash(it.uid + 'c' + i), h2 = hash(it.uid + 'd' + i), sd = (i ? -1 : 1) * (hash(it.uid + 's') < 0.5 ? -1 : 1);
          // the first two stand close beside it; the rest are young offshoots further out, toward the front and the
          // back, so the planting has depth and the open floor in front is not bare
          let dx = sd * Math.max(1.5, wCm * (0.32 + 0.26 * h1)), dz = it.zone === 'bg' ? D * (0.07 + 0.08 * h2) * (i ? 0.4 : 1) : (i ? -1 : 1) * sd * D * (0.09 + 0.08 * h2), sc = 0.7 + 0.22 * h1;
          if (i >= 2) { const fwd = i % 2 === 0 || it.zone === 'bg' ? 1 : -1; dx = (h1 - 0.5) * Math.max(4, wCm * 1.5); dz = fwd * D * (0.17 + 0.16 * h2); sc = 0.42 + 0.26 * h2; }
          // a tall companion does not stand in front of a root or stone the layout is built around: it goes behind it
          const tall = it.itemH * sc, sx = it.px + dx / W * T.w, sHalf = it.itemW * sc * 0.4;
          for (const hs of hardSpots) if (hs.h > T.h * 0.14 && tall > hs.h * 0.4 && Math.abs(sx - hs.px) < hs.half * 0.9 + sHalf && baseZ + dz > hs.z - D * 0.04) dz = Math.max(-D * 0.44, hs.z - D * (0.1 + 0.08 * h2)) - baseZ;
          const sub = new THREE.Group(), hold = new THREE.Group(); hold.position.set(-cx, -ref, 0);
          for (const k of kids) hold.add(k.clone());
          sub.add(hold); sub.position.set(cx + dx, ref, dz); sub.scale.setScalar(sc); sub.rotation.y = (h2 - 0.5) * 2.4;
          grp.add(sub); subs.push({ sub, dx, dz, ref });
        }
        if (subs.length) { const own = grp.userData.conform;   // each companion stands on the floor where it is
          grp.userData.conform = () => { own?.(); const gx = grp.position.x + cx, gz = grp.position.z, f0 = floorAt(gx, gz);
            for (const q of subs) q.sub.position.y = q.ref + floorAt(clamp(gx + q.dx, -W / 2, W / 2), clamp(gz + q.dz, -D / 2, D / 2)) - f0; }; }
        return subs;
      };

      // ---- fitting a piece into the tank --------------------------------------------------------------
      // measures how far the piece reaches from its centre (it turns a little toward the camera as you look around, so
      // at both ends of that turn, plus the lean of its sway), drops companions that cannot fit, and moves it inside the glass. Returns that reach.
      const fit = (grp, it, o) => {
        const { turn, cx, subs, sway } = o, ext = { x0: 0, x1: 0, z0: 0, z1: 0 }, bb = new THREE.Box3();
        const measure = () => { ext.x0 = ext.x1 = ext.z0 = ext.z1 = 0;
          for (const ry of [-1, 0, 1]) { grp.rotation.y = ry * 1.0 * turn; grp.updateMatrixWorld(true); bb.setFromObject(grp);
            ext.x0 = Math.min(ext.x0, bb.min.x - grp.position.x); ext.x1 = Math.max(ext.x1, bb.max.x - grp.position.x); ext.z0 = Math.min(ext.z0, bb.min.z - grp.position.z); ext.z1 = Math.max(ext.z1, bb.max.z - grp.position.z); }
          grp.rotation.y = 0;
          // a drawn plant leans from side to side as it sways: its top reaches that much further
          if (sway) { const r = Math.sin(sway) * Math.max(0, bb.max.y - grp.position.y) + 0.1; ext.x0 -= r; ext.x1 += r; } };
        measure();
        // too wide for the tank, or so wide that the glass would push the plant itself well away from where it was planted
        const pushedBy = () => (it.top || it.float || it.zone === 'fl' ? 0 : Math.abs(inGlass(grp.position.x, ext.x0, ext.x1, W) - grp.position.x)), pushed = () => subs.length && pushedBy() > W * 0.08;
        while (subs.length && (ext.x1 - ext.x0 > W - 1.4 || ext.z1 - ext.z0 > D - 1.4 || pushed())) { grp.remove(subs.pop().sub); measure(); }
        // a broad plant in a corner: the planner lets the glass cut its leaves off, here it is a little smaller so it can stand near where it was planted
        if (it.kind === 'plant' && !it.tied && pushedBy() > W * 0.08 && grp.scale.x === 1) { grp.scale.set(0.76, it.zone === 'bg' ? 1 : 0.76, 0.76); measure(); }
        if (!it.top) { const nx = inGlass(grp.position.x, ext.x0, ext.x1, W), nz = inGlass(grp.position.z, ext.z0, ext.z1, D);
          if (!it.float && it.zone !== 'fl') grp.position.y += floorAt(nx + cx, nz) - floorAt(grp.position.x + cx, grp.position.z);
          grp.position.x = nx; grp.position.z = nz; }
        return ext;
      };

      // ---- on the floor -------------------------------------------------------------------------------
      // The 3D floor rises toward the back and differs from the drawing's, so a rooted plant's height comes from the floor
      // where it stands, not from the drawing. Built plants are measured from their lowest point; a drawn or photographed
      // card from its planting line (the pivot), because the picture carries its roots below that line and they belong
      // under the substrate. Plants tied onto wood or stone keep their perch here (see seatTied), unless they are buried.
      const standRooted = (grp, it, o) => {
        if (it.kind !== 'plant' || it.top || it.float || it.zone === 'fl') return;
        const { built, leaf, cx, bottom, hCm, x2d, y2d } = o, ref = (built ? bottom : 0) * grp.scale.y;
        // a drawn card goes as deep as the drawing had it planted (the 2D substrate is painted over its foot), so its roots stay under
        const dug = built ? 0 : clamp(floorAt(x2d + cx, D / 2) - y2d, 0.15, Math.max(0.15, hCm * 0.22));
        const fy = floorAt(grp.position.x + cx, grp.position.z) - (leaf ? 0.1 : built ? hCm * 0.05 : dug);
        if (!it.tied || grp.position.y + ref < fy) grp.position.y = fy - ref;
      };

      // ---- on wood and stone --------------------------------------------------------------------------
      // a plant tied onto wood or stone sits on that piece's real surface (the 3D piece is shaped and bedded differently
      // from the drawing); with nothing under it, it stands on the floor. Used when the tank is built and after a drag.
      // tp: { grp, cx, bottom } (bottom: the height in the piece that should touch); fromY: look down from here;
      // zLim: only pieces this close in depth count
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
      // once everything is built: each tied plant first looks just under its drawn perch, then anywhere below it
      const seatAll = (tiedPl) => {
        env.root().updateMatrixWorld(true);
        for (const tp of tiedPl) { const c = tp.grp.userData.card; if (c) c.tp = tp; seatTied(tp, tp.grp.position.y + tp.bottom + 2, 1e9); if (!tp.on) seatTied(tp, H, 1e9); }
      };

      // ---- not inside wood or stone -------------------------------------------------------------------
      // The planner is flat, so a plant can share its spot with a stone; in depth that would leave it growing through the
      // stone. A rooted plant found inside a piece steps to the nearest clear spot around it.
      const boxOf = (so) => { if (!so.bb) { so.bb = new THREE.Box3(); for (const m of so.ms) so.bb.expandByObject(m); } return so.bb; };
      const backDir = new THREE.Vector3(0, 0, -1);
      const solidAt = (px, z, reach) => {
        const fl = floorAt(px, z);
        for (const so of solids) { const bb = boxOf(so);
          if (px < bb.min.x || px > bb.max.x || bb.max.y < fl + 2.5 || z < bb.min.z - reach || z > bb.max.z + reach) continue;
          const hitOk = (h) => { if (so.alpha) { if (!h.uv) return false; const a = so.alpha, ax = clamp(Math.floor(h.uv.x * a.n), 0, a.n - 1), ay = clamp(Math.floor((1 - h.uv.y) * a.n), 0, a.n - 1); if (a.d[(ay * a.n + ax) * 4 + 3] < 110) return false; } return true; };
          if (bb.max.z - bb.min.z < 1.5) {   // a flat piece: is there any of it at this spot, low down where the plant stands?
            for (const hy of [fl + 2.5, fl + 6]) { seatRay.set(new THREE.Vector3(px, hy, bb.max.z + 5), backDir); if (seatRay.intersectObjects(so.ms, false).some(hitOk)) return true; }
          } else for (const dx of [0, -1.2, 1.2]) { seatRay.set(new THREE.Vector3(px + dx, H + 10, z), seatDown);
            if (seatRay.intersectObjects(so.ms, false).some(h => h.point.y > fl + 2.5 && hitOk(h))) return true; }
        }
        return false;
      };
      // the top of whatever stone or wood is under this spot (null: nothing but the floor) — for animals that sit on things
      const topAt = (x, z) => { let top = null;
        for (const so of solids) { const bb = boxOf(so); if (x < bb.min.x || x > bb.max.x || z < bb.min.z || z > bb.max.z || bb.max.z - bb.min.z < 1.5) continue;
          seatRay.set(new THREE.Vector3(x, H + 10, z), seatDown);
          for (const h of seatRay.intersectObjects(so.ms, false)) { if (so.alpha && h.uv) { const a = so.alpha, ax = clamp(Math.floor(h.uv.x * a.n), 0, a.n - 1), ay = clamp(Math.floor((1 - h.uv.y) * a.n), 0, a.n - 1); if (a.d[(ay * a.n + ax) * 4 + 3] < 110) continue; }
            if (top == null || h.point.y > top) top = h.point.y; break; } }
        return top; };
      const dropBoxes = () => { for (const so of solids) so.bb = null; };
      const clearSolids = (cards) => {
        env.root().updateMatrixWorld(true); let moved = 0;
        for (const c of cards) { if (c.solid || c.tied || c.top || !c.movable || c.flHome) continue;
          const g = c.grp, px = g.position.x + c.cx, z0 = g.position.z, reach = Math.min(2.5, Math.max(0.8, (c.ext.z1 - c.ext.z0) / 4));
          if (!solidAt(px, z0, reach)) continue;
          // the nearest clear spot: front to back first, a little sideways where the tank is too tight for that; one in front of the piece counts as further away for all but foreground plants, so it is not hidden
          let to = null, best = 1e9; const x0 = g.position.x;
          for (const need of [reach, 0.8, 0.8, 0.8, 0.8]) {   // a stand too wide to step aside gives up a companion and tries again
            if (to === false && !c.thin?.()) break;
            to = null;
            for (const dx of [0, 2, -2, 4, -4, 6, -6, 9, -9, 12, -12, 15, -15, 18, -18, 22, -22]) { const x = inGlass(x0 + dx, c.ext.x0, c.ext.x1, W); if (Math.abs(x - x0 - dx) > 0.01) continue;
              for (let k = 0; k <= 30; k++) { const cost = k * 0.8 + Math.abs(dx) * 1.6; if (cost >= best) break; if (!k && !dx) continue;
                for (const sg of k ? (c.back ? [-1, 1] : [1, -1]) : [1]) { const z = z0 + sg * k * 0.8, front = c.back && sg > 0 && k ? 14 : 0; if (cost + front >= best || Math.abs(inGlass(z, c.ext.z0, c.ext.z1, D) - z) > 0.01 || solidAt(x + c.cx, z, need)) continue; to = { x, z }; best = cost + front; break; } } }
            if (to) break;
            if (need === 0.8) to = false;
          }
          if (!to) continue;
          const nx = to.x + c.cx, nz = to.z;
          g.position.y += floorAt(nx, nz) - floorAt(px, z0); g.position.x = to.x; g.position.z = nz; g.userData.conform?.(); moved++;
          if (c.blob) c.blob.position.set(nx, floorAt(nx, nz) + 0.04, nz);
        }
        return moved;
      };

      return { savedZ, zoneZ, placeZ, inGlass, addStand, fit, standRooted, seatTied, seatAll, clearSolids, solidAt, topAt, dropBoxes };
    }
  };
})(window.__SJ);
