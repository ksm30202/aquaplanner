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
        const tallBy = big > 0.14 && cap.items.some(q => q.kind === 'plant' && !q.tied && q.zone !== 'fg' && q.zone !== 'fl' && q.itemH > it.itemH * 0.6 && Math.abs(q.px - it.px) < (q.itemW + it.itemW) * 0.4);
        return -D * 0.12 + (h - 0.5) * D * 0.28 - big * D * 0.12 + (backed ? D * 0.32 : tallBy ? D * 0.17 : 0);
      };
      // stones and wood take a depth by size, and plants gather around the nearest one: tall ones behind it, low ones in front
      const hardSpots = [];
      for (const it of cap.items) if (it.kind !== 'plant' && !it.top && !it.float) hardSpots.push({ uid: it.uid, top: it.baseY - it.itemH, px: it.px, half: it.itemW * 0.5, h: it.itemH, z: savedZ(it) ?? zoneZ(it) });
      // pieces nobody has given a depth keep the order the flat view shows: where two cross, the one drawn over the other stands nearer
      const autoZ = new Map();
      { const at = new Map((SJ.state._drawSeq || []).map((e, i) => [e.uid, i])), gap = D * 0.09, lim = D * 0.36;
        const row = cap.items.filter(q => q.kind !== 'plant' && !q.top && !q.float).map(q => ({ q, own: savedZ(q) !== null, z: savedZ(q) ?? zoneZ(q), n: at.get(q.uid) ?? 0 })).sort((a, b) => a.n - b.n);
        const cross = (a, b) => Math.abs(a.q.px - b.q.px) < (a.q.itemW + b.q.itemW) * 0.48;
        for (let i = row.length - 1; i >= 0; i--) if (!row[i].own) for (let j = i + 1; j < row.length; j++) if (row[j].own && cross(row[i], row[j])) row[i].z = Math.max(-lim, Math.min(row[i].z, row[j].z - gap));
        for (let i = 0; i < row.length; i++) if (!row[i].own) for (let j = 0; j < i; j++) if (cross(row[i], row[j])) row[i].z = Math.min(lim, Math.max(row[i].z, row[j].z + gap));
        for (const r of row) { if (!r.own) autoZ.set(r.q.uid, r.z); }
        for (const hs of hardSpots) hs.z = autoZ.get(hs.uid) ?? hs.z; }
      // a low mid-ground plant set before a stone or wood in the flat view (it is drawn over it) stands before it here too; behind it, it would not be seen at all
      const sitsOn = new Map();   // tied plant → the piece in front it belongs to, where several cross
      const foreOf = (it) => {
        if (it.kind !== 'plant' || it.zone === 'bg' || it.zone === 'fg' || it.zone === 'fl' || it.tied || savedZ(it) !== null) return null;
        let f = null, low = false;   // low beside one of the pieces it crosses: then it stands before the nearest of them
        for (const hs of hardSpots) if (hs.h > T.h * 0.05 && Math.abs(it.px - hs.px) < hs.half * 0.8) { low = low || it.itemH < Math.max(hs.h * 0.6, Math.min(hs.h * 1.1, T.h * 0.22)); if (!f || hs.z > f.z) f = hs; }
        if (!low) return null;
        return f;
      };
      const placeZ = (it) => {
        const sz = savedZ(it) ?? autoZ.get(it.uid) ?? null; if (sz !== null) return sz;
        if (it.top) return -D * 0.32;
        if (it.kind !== 'plant') return zoneZ(it);
        const h = hash(sk(it) + 'z');
        if (it.zone === 'fl') return zoneZ(it);
        let host = null, best = 1e9;
        for (const hs of hardSpots) { const d = Math.abs(it.px - hs.px); if (d < hs.half + it.itemW * 0.35 && d < best) { best = d; host = hs; } }
        const fr = foreOf(it); if (fr) return Math.min(D * 0.42, fr.z + D * (0.12 + 0.05 * h));
        // tied on where several pieces cross: it sits on the one seen in front there, as in the flat view, not on what is behind
        if (host && it.tied) { let f = null; for (const hs of hardSpots) if (Math.abs(it.px - hs.px) < hs.half * 0.8 && hs.top < it.baseY + T.h * 0.02 && (!f || hs.z > f.z)) f = hs; if (f) { sitsOn.set(it.uid, f.uid); if (f !== host) return f.z; } }
        if (host) return it.zone === 'fg' ? Math.min(D * 0.42, host.z + D * (0.1 + 0.08 * h)) : Math.max(-D * 0.42, host.z - D * (0.07 + 0.08 * h));
        return clamp(zoneZ(it) + Math.sin(it.px * 0.045 + h * 6) * D * 0.06, -D * 0.42, D * 0.42);   // a gentle wave, not a straight row
      };

      // ---- inside the glass ---------------------------------------------------------------------------
      // p: where the piece's centre wants to be; lo / hi: how far it reaches either side of that centre
      const inGlass = (p, lo, hi, size) => { const m = 0.6, a = -size / 2 + m - lo, b = size / 2 - m - hi; return a > b ? (a + b) / 2 : clamp(p, a, b); };

      // ---- stands of plants ---------------------------------------------------------------------------
      // a planted spot is a small stand, not one stem: the drawing shows a single row, so in depth each rooted plant
      // gets smaller companions beside it and young offshoots in front of and behind it (they move with it as one piece)
      // The drawing is one flat view, so it can only be so full; the tank has room front to back as well. Leaves are shared out:
      // what is left of the whole tank's allowance over the plants still to come, so a sparse tank fills up and a crowded one stays light.
      const stands = (q) => q.kind === 'plant' && !q.float && !q.tied && !q.top && q.zone !== 'fl';
      // the low plants in front have a share of their own: they are planted as a drift, many small ones close together
      const lowOne = (q) => q.zone === 'fg' || (q.zone !== 'bg' && q.itemH < T.h * 0.24);
      const share = (fg) => ({ left: fg ? (lowEnd ? 40000 : 110000) : lowEnd ? 80000 : 300000, toCome: cap.items.filter(q => stands(q) && lowOne(q) === fg).length }), front = share(true), rest = share(false);
      const trisOf = (o3) => { let n = 0; o3.traverse(o => { const g = o.isMesh && o.geometry; if (g) n += (g.index ? g.index.count : g.attributes.position.count) / 3; }); return n; };
      // a rooted plant taller than the stone or wood it stands beside keeps to a thin row behind it, so the piece stays in view
      const byHard = (it) => stands(it) && savedZ(it) === null && it.zone !== 'fg' && hardSpots.some(hs => hs.h > T.h * 0.14 && it.itemH > hs.h * 0.4 && Math.abs(it.px - hs.px) < hs.half * 0.9 + it.itemW * 0.45);
      const addStand = (grp, it, o) => {
        const subs = [], { built, cx, bottom, wCm } = o;
        if (it.kind !== 'plant' || it.tied || it.top || it.float || it.zone === 'fl') return subs;
        const own = Math.max(1, trisOf(grp)), fg = lowOne(it), S = fg ? front : rest, nC = clamp(Math.floor(S.left / Math.max(1, S.toCome) / own) - 1, 1, fg ? (lowEnd ? 5 : 9) : lowEnd ? 3 : 5); S.left -= own * (nC + 1); S.toCome--;
        const ref = built ? bottom : 0, kids = grp.children.slice(), baseZ = placeZ(it);
        for (let i = 0; i < nC; i++) {
          const h1 = hash(it.uid + 'c' + i), h2 = hash(it.uid + 'd' + i), sd = (i ? -1 : 1) * (hash(it.uid + 's') < 0.5 ? -1 : 1);
          // the first two stand close beside it; the rest are young offshoots further out, toward the front and the
          // back, so the planting has depth and the open floor in front is not bare
          let dx = sd * Math.max(1.5, wCm * (0.32 + 0.26 * h1)), dz = it.zone === 'bg' ? D * (0.07 + 0.08 * h2) * (i ? 0.4 : 1) : (i ? -1 : 1) * sd * D * (0.09 + 0.08 * h2), sc = 0.7 + 0.22 * h1;
          if (i >= 2) { const fwd = i % 2 === 0 || it.zone === 'bg' ? 1 : -1; dx = (h1 - 0.5) * Math.max(4, wCm * 1.5); dz = fwd * D * (0.17 + 0.16 * h2); sc = (o.low ? 0.62 : 0.45) + 0.26 * h2; }
          if (fg) { const a = i * 2.39996 + h1 * 0.9, r = Math.sqrt((i + 0.7) / nC), rx = Math.max(3.2, wCm * (o.low ? 0.95 : 1.15)), rz = Math.min(D * 0.24, Math.max(3.5, wCm * 1.1));   // a drift around it
            dx = Math.cos(a) * r * rx; dz = Math.sin(a) * r * rz + D * 0.02; sc = 0.98 - 0.3 * r * (0.6 + 0.4 * h2); }
          { const x0 = (it.px - T.x) / T.w * W - W / 2, reach = wCm * 0.5 * sc; if (Math.abs(x0 + dx) + reach > W / 2 - 0.6 && dx * x0 > 0) dx = -dx; }   // no room by the glass: it stands on the other side
          // a tall companion does not stand in front of a root or stone the layout is built around: it goes behind it
          const tall = it.itemH * sc, sx = it.px + dx / W * T.w, sHalf = it.itemW * sc * 0.5, zHalf = Math.min(D * 0.2, wCm * 0.3) * sc; let hides = false;
          for (const hs of hardSpots) if (hs.h > T.h * 0.14 && tall > hs.h * 0.4 && Math.abs(sx - hs.px) < hs.half * 0.9 + sHalf && baseZ + dz + zHalf > hs.z - D * 0.02) { dz = Math.max(-D * 0.44, hs.z - zHalf - D * (0.04 + 0.06 * h2)) - baseZ; hides = hides || baseZ + dz + zHalf * 0.6 > hs.z; }
          if (hides && i) continue;
          const sub = new THREE.Group(), hold = new THREE.Group(); hold.position.set(-cx, -ref, 0);
          for (const k of kids) hold.add(k.clone());
          sub.add(hold); sub.position.set(cx + dx, ref, dz); sub.scale.setScalar(sc); sub.rotation.y = (h2 - 0.5) * 2.4;
          grp.add(sub); subs.push({ sub, dx, dz, ref });
        }
        if (subs.length) { const conform0 = grp.userData.conform;   // each companion stands on the floor where it is
          grp.userData.conform = () => { conform0?.(); const gx = grp.position.x + cx, gz = grp.position.z, f0 = floorAt(gx, gz);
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
      const seatTied = (tp, fromY, zLim, only) => {
        const wx = tp.grp.position.x + tp.cx, wy = tp.grp.position.y + tp.bottom; let best = null;
        for (const so of solids) {
          if (only && so.grp.userData.card?.uid !== only) continue;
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
      // between the limbs of an open root there is nothing straight below: then the nearest limb, sideways or in depth, takes the plant
      const seatNear = (tp, wantY) => {
        const wx = tp.grp.position.x + tp.cx, c = tp.grp.userData.card; let best = null, bc = 1e9;
        for (const so of solids) { if (so.alpha) continue; const bb = boxOf(so); if (wx < bb.min.x - 2 || wx > bb.max.x + 2 || bb.max.y - bb.min.y < 3) continue;
          for (let dx = -6; dx <= 6; dx++) for (let z = bb.min.z + 0.4; z < bb.max.z; z += 1) { const side = Math.abs(dx) * 1.1 + Math.abs(z - so.grp.position.z) * 0.5; if (side >= bc) continue;
            seatRay.set(new THREE.Vector3(wx + dx, bb.max.y + 1, z), seatDown); const h = seatRay.intersectObjects(so.ms, false)[0]; if (!h || h.point.y < floorAt(wx + dx, z) + 1.5) continue;
            const cost = side + Math.abs(h.point.y - wantY) * 0.6; if (cost < bc) { bc = cost; best = { dx, y: h.point.y, z }; } } }
        if (!best) return; const g = tp.grp; tp.on = true; g.position.x += best.dx; g.position.y += best.y - (g.position.y + tp.bottom) - 0.25; g.position.z = c ? inGlass(best.z, c.ext.z0, c.ext.z1, D) : best.z; if (c?.blob) c.blob.visible = false;
      };
      // once everything is built: each tied plant first looks just under its drawn perch, then anywhere below it
      const seatAll = (tiedPl) => {
        env.root().updateMatrixWorld(true);
        for (const tp of tiedPl) { const c = tp.grp.userData.card; if (c) c.tp = tp; tp.perch = tp.grp.position.y + tp.bottom; const on = sitsOn.get(c?.uid); if (on) seatTied(tp, H, 1e9, on); if (!tp.on) seatTied(tp, tp.perch + 2, 1e9); if (!tp.on) seatTied(tp, H, 1e9); if (!tp.on) seatNear(tp, tp.perch); }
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
      // two stones (or a stone and wood) put on one spot in the flat view would be buried in each other here: the smaller one
      // comes out to the nearest place, front to back, where most of it can be seen
      const partSolids = (cards) => {
        env.root().updateMatrixWorld(true); let moved = 0;
        const vol = (so) => { const b = boxOf(so); return (b.max.x - b.min.x) * (b.max.y - b.min.y) * (b.max.z - b.min.z); };
        const L = solids.filter(so => { const b = boxOf(so); return b.max.z - b.min.z > 1.5 && b.max.y - b.min.y > 3.5; }).sort((a, b) => vol(b) - vol(a));
        const top = (so, x, z) => { seatRay.set(new THREE.Vector3(x, H + 10, z), seatDown); const h = seatRay.intersectObjects(so.ms, false)[0]; return h ? h.point.y : null; };
        L.forEach((so, i) => {
          const c = cards.find(k => k.grp === so.grp); if (!i || !c || !c.movable || c.top) return;
          const b = boxOf(so), w = b.max.x - b.min.x, d = b.max.z - b.min.z, pts = [];
          for (let a = 0; a < 5; a++) for (let e = 0; e < 4; e++) { const x = b.min.x + w * (a + 0.5) / 5, z = b.min.z + d * (e + 0.5) / 4, y = top(so, x, z); if (y !== null) pts.push([x, y, z]); }
          if (!pts.length) return;
          const near = L.slice(0, i).filter(o => { const q = boxOf(o); return q.max.x > b.min.x && q.min.x < b.max.x; });
          const buried = (dz) => pts.filter(([x, y, z]) => near.some(o => { const q = boxOf(o); if (x < q.min.x || x > q.max.x || z + dz < q.min.z || z + dz > q.max.z) return false; const t = top(o, x, z + dz); return t !== null && t > y - 0.5; })).length / pts.length;
          if (!near.length || buried(0) < 0.6) return;
          // the side the flat view shows it on comes first: drawn over what buries it → toward the viewer
          const seq = (SJ.state._drawSeq || []).map(e => e.uid), at = (o) => seq.indexOf(o.grp.userData.card?.uid), fwd = near.every(o => at(o) < at(so)) ? 1 : near.every(o => at(o) > at(so)) ? -1 : 0;
          for (const pass of fwd ? [[fwd], [-fwd]] : [[1, -1]]) for (let k = 1; k <= 24; k++) for (const sg of pass) { const dz = sg * k, z0 = c.grp.position.z;
            if (Math.abs(inGlass(z0 + dz, c.ext.z0, c.ext.z1, D) - z0 - dz) > 0.01 || buried(dz) > 0.25) continue;
            const x = c.grp.position.x + c.cx; c.grp.position.y += floorAt(x, z0 + dz) - floorAt(x, z0); c.grp.position.z = z0 + dz; c.grp.userData.conform?.(); if (c.blob) c.blob.position.set(x, floorAt(x, z0 + dz) + 0.04, z0 + dz);
            c.grp.updateMatrixWorld(true); so.bb = null; moved++; return; }
        });
        return moved;
      };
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

      // the stones and wood a layout is built around stay in view: a companion standing tall in front of one steps behind it, or
      // is left out; the plant itself steps back as far as the glass and the stone allow (one the visitor placed stays where it is)
      const reveal = (cards) => {
        const bb = new THREE.Box3(), sb = new THREE.Box3(), rocks = [];
        for (const c of cards) if (c.solid && !c.top) { sb.setFromObject(c.grp); if (sb.max.y - sb.min.y > H * 0.12) rocks.push({ x0: sb.min.x, x1: sb.max.x, y: sb.min.y + (sb.max.y - sb.min.y) * 0.45, z: (sb.min.z + sb.max.z) / 2 }); }
        const over = (b) => { let m = 0; for (const r of rocks) if (b.max.y > r.y && Math.min(b.max.x, r.x1) - Math.max(b.min.x, r.x0) > (r.x1 - r.x0) * 0.22) m = Math.max(m, b.max.z - r.z); return m; };
        let n = 0; if (!rocks.length) return n;
        for (const c of cards) { if (c.solid || c.top || c.tied || c.flHome || !c.subs || c.fore) continue;
          let cut = false; c.grp.updateMatrixWorld(true);
          const it = itemOf(c.uid);
          if (!(it && typeof it.nz === 'number')) { bb.makeEmpty(); for (const k of c.grp.children) if (!c.subs.some(q => q.sub === k)) bb.expandByObject(k);
            const back = Math.min(over(bb), bb.min.z + D / 2 - 0.7), z = c.grp.position.z; if (back > 0.3 && !solidAt(c.grp.position.x + c.cx, z - back, 0.5)) {
              c.grp.position.y += floorAt(c.grp.position.x + c.cx, z - back) - floorAt(c.grp.position.x + c.cx, z); c.grp.position.z = z - back; for (const q of c.subs) { q.dz += back; q.sub.position.z += back; } c.grp.updateMatrixWorld(true); cut = true; } }
          for (let i = c.subs.length - 1; i >= 0; i--) { const q = c.subs[i]; bb.setFromObject(q.sub); const o = over(bb); if (o <= 0.3) continue; cut = true;
            if (bb.min.z - o > -D / 2 + 0.6) { q.dz -= o; q.sub.position.z -= o; } else { c.grp.remove(q.sub); c.subs.splice(i, 1); } n++; }
          if (cut) { c.refit(); c.grp.userData.conform?.(); if (c.blob) c.blob.position.set(c.grp.position.x + c.cx, floorAt(c.grp.position.x + c.cx, c.grp.position.z) + 0.04, c.grp.position.z); }
        }
        return n;
      };

      return { savedZ, foreOf, reveal, zoneZ, placeZ, inGlass, addStand, byHard, fit, standRooted, seatTied, seatAll, partSolids, clearSolids, solidAt, topAt, dropBoxes };
    }
  };
})(window.__SJ);
