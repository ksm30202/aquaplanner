// app/features/view3d-fishmodel.js — 🐟 a 3D body for each fish, built from that species' own side-view picture.
// The picture gives the outline and the colours; this works out which part of it is body and which is fin, gives the
// body a real cross-section (round for a loach, a thin disc for a discus), leaves the fins as membranes that ripple and
// trail on their own, and adds a pair of pectoral fins that scull while the fish holds station and fold when it swims.
// Animals that are not fish-shaped (shrimp, snails, turtles, crayfish, axolotls, rays) are not handled here.
(function (SJ) {
  'use strict';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // per body type: [half the body's depth ÷ body length, body width ÷ body depth, pectoral fin length ÷ body length]
  const BODY = { tetra: [0.17, 0.5, 0.15], danio: [0.12, 0.6, 0.15], guppy: [0.14, 0.6, 0.14], cichlid: [0.2, 0.5, 0.2], bitterling: [0.2, 0.42, 0.16],
    barb: [0.17, 0.5, 0.16], gourami: [0.22, 0.4, 0.17], discus: [0.45, 0.18, 0.2], angel: [0.38, 0.2, 0.2], goldfish: [0.26, 0.75, 0.2], betta: [0.15, 0.55, 0.2],
    platy: [0.17, 0.55, 0.15], swordtail: [0.15, 0.55, 0.15], puffer: [0.22, 0.9, 0.16], crucian: [0.2, 0.5, 0.17], arowana: [0.11, 0.5, 0.24],
    cory: [0.17, 0.85, 0.2], pleco: [0.12, 1.2, 0.24], loach: [0.08, 0.8, 0.13], weatherloach: [0.07, 0.9, 0.11], eel: [0.04, 0.9, 0.07], goby: [0.1, 0.9, 0.2],
    gudgeon: [0.1, 0.85, 0.17], catfish: [0.12, 0.95, 0.17], sleeper: [0.12, 0.85, 0.18], perch: [0.16, 0.5, 0.17], snakehead: [0.09, 0.85, 0.15] };
  const NOT_FISH = { shrimp: 1, snail: 1, turtle: 1, crayfish: 1, axolotl: 1, stingray: 1, crab: 1, frog: 1, newt: 1 };

  SJ.View3dFishModel = {
    // the fin's skin, base at the foot of the picture: fine rays that fork towards the edge, clear skin between them, thinner
    // and thinner to the rim. One for all fish; the colour comes from the material.
    finPicture() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'), sk = g.createLinearGradient(0, 128, 0, 0);
      sk.addColorStop(0, 'rgba(255,255,255,0.75)'); sk.addColorStop(0.35, 'rgba(255,255,255,0.4)'); sk.addColorStop(0.85, 'rgba(255,255,255,0.2)'); sk.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sk; g.fillRect(0, 0, 256, 128);
      const ry = g.createLinearGradient(0, 128, 0, 0); ry.addColorStop(0, 'rgba(255,255,255,0.8)'); ry.addColorStop(0.8, 'rgba(255,255,255,0.5)'); ry.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = ry;
      for (let i = 0; i < 12; i++) { const x = 11 + i * 21.3; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 128); g.lineTo(x, 62); g.stroke(); g.lineWidth = 2.6; for (const d of [-5, 5]) { g.beginPath(); g.moveTo(x, 64); g.quadraticCurveTo(x + d, 44, x + d, 0); g.stroke(); } }
      return c;
    },
    // The two halves of a body are cut out along the picture's outline, which runs between the points of the grid. Each point just
    // outside it is set beyond the middle, as far as its neighbours inside stand out, so that the halves meet right on the outline:
    // otherwise the body gapes like an open shell when seen from above. pos: the points of the near half, nx × ny, cell apart.
    seal(canvas, pos, nx, ny, cell) {
      const M = 8, w = (nx - 1) * M, h = (ny - 1) * M, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(canvas, 0, 0, w, h);
      const px = g.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && px[(y * w + x) * 4 + 3] > 102, R = 14, sd = new Float32Array(nx * ny);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {   // how far it is to the outline, in cells: more than 0 inside, less outside
        const x = Math.min(w - 1, i * M), y = Math.min(h - 1, j * M), me = on(x, y); let best = R * R;
        for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const d = a * a + b * b; if (d < best && on(x + a, y + b) !== me) best = d; }
        sd[j * nx + i] = Math.max(0.5, Math.sqrt(best) - 0.5) / M * (me ? 1 : -1) - 0.22; }   // they meet a hair inside it, so that no slit is left where the outline bends within a cell
      const z = new Float32Array(nx * ny); for (let v = 0; v < z.length; v++) z[v] = sd[v] > 0 ? Math.min(pos.getZ(v), sd[v] * 2.2 * cell) : 0;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = j * nx + i; if (sd[v] > 0) { pos.setZ(v, z[v]); continue; }
        let out = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const q = (j + b) * nx + i + a; if (i + a < 0 || i + a >= nx || j + b < 0 || j + b >= ny || sd[q] <= 0) continue; out = Math.max(out, z[q] * Math.min(3, -sd[v] / sd[q])); }
        pos.setZ(v, -Math.min(out, 2 * cell)); }
    },
    fits: (sp) => !!sp && !NOT_FISH[sp.shape],
    // canvas: the picture cropped to the animal, head to the right. Returns geometry in body lengths (1 wide, asp tall).
    build(THREE, canvas, sp) {
      const asp = canvas.height / canvas.width, nx = 64, ny = Math.round(clamp(64 * asp, 12, 64));
      const sc = document.createElement('canvas'); sc.width = nx; sc.height = ny; const sg = sc.getContext('2d', { willReadFrequently: true }); sg.drawImage(canvas, 0, 0, nx, ny);
      const px = sg.getImageData(0, 0, nx, ny).data, on = (x, y) => px[(y * nx + x) * 4 + 3] > 100;
      // per column: where the picture starts and ends (rows from the top)
      const top = new Int16Array(nx).fill(-1), bot = new Int16Array(nx).fill(-1); let xa = -1, xb = -1;
      for (let x = 0; x < nx; x++) { for (let y = 0; y < ny; y++) if (on(x, y)) { if (top[x] < 0) top[x] = y; bot[x] = y; } if (top[x] >= 0) { if (xa < 0) xa = x; xb = x; } }
      if (xa < 0 || xb - xa < 8) return null;
      const L = xb - xa, colH = (x) => (top[x] < 0 ? 0 : bot[x] - top[x] + 1), mid = (x) => (top[x] + bot[x]) / 2;
      // the tail stalk: the narrowest column in the rear part; everything behind it is tail fin
      let xp = xa + Math.round(L * 0.25), best = 1e9;
      for (let x = xa + Math.round(L * 0.1); x <= xa + Math.round(L * 0.45); x++) { const h = colH(x); if (h > 0 && h < best) { best = h; xp = x; } }
      // the head, in front of the fins, tells how deep the body is and where its middle runs
      const hs = []; for (let x = xa + Math.round(L * 0.74); x <= xa + Math.round(L * 0.9); x++) if (top[x] >= 0) hs.push([colH(x) / 2, mid(x)]);
      hs.sort((a, b) => a[0] - b[0]); const hm = hs.length ? hs[hs.length >> 1] : [colH(xp) / 2, mid(xp)];
      const [dRatio, wRatio, pecLen] = BODY[sp.shape] || [0.16, 0.55, 0.16];
      let cP = mid(xp), hp = Math.max(0.6, best / 2), Lb = xb - xp; const xh = xa + L * 0.82, cH = hm[1];
      // long flowing fins can hide the stalk altogether (a betta, a fancy guppy): then go by the usual build of this kind of fish
      if (hp > dRatio * Lb * 0.8) { xp = xa + Math.round(L * 0.36); Lb = xb - xp; hp = dRatio * Lb * 0.4; cP = cH; }
      const dExp = dRatio * Lb, Hmax = Math.max(hp, clamp(hm[0] * 1.02, dExp * 0.7, dExp * 1.25));
      const cAt = (x) => cP + (cH - cP) * clamp((x - xp) / Math.max(1, xh - xp), -0.3, 1.25);
      const tmpl = (x) => { if (x < xp) return hp * clamp(1 - (xp - x) / (L * 0.06), 0, 1); const u = clamp((x - xp) / Lb, 0, 1); return hp * (1 - u) * (1 - u) + Hmax * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 0.62); };
      // body half-height above and below the middle line, in rows (never outside the picture)
      const up = new Float32Array(nx), dn = new Float32Array(nx);
      for (let x = 0; x < nx; x++) { if (top[x] < 0) continue; const c = cAt(x), t = tmpl(x); up[x] = Math.max(0, Math.min(t, c - top[x] + 0.5)); dn[x] = Math.max(0, Math.min(t, bot[x] - c + 0.5)); }
      for (let k = 0; k < 2; k++) for (const a of [up, dn]) { const b = Float32Array.from(a); for (let x = 1; x < nx - 1; x++) a[x] = (b[x - 1] + b[x] * 2 + b[x + 1]) / 4; }
      const cell = 1 / (nx - 1), front = new THREE.PlaneGeometry(1, asp, nx - 1, ny - 1), pos = front.attributes.position, fin = new Float32Array(pos.count);
      const zAt = (gx, gy) => { const x = clamp(Math.round(gx), 0, nx - 1), dy = cAt(x) - gy, hb = dy >= 0 ? up[x] : dn[x], q = hb > 0.3 ? Math.abs(dy) / hb : 2;
        return q < 1 ? Math.max(0.004, wRatio * Math.max(up[x], dn[x]) * Math.sqrt(1 - q * q) * cell) : 0.004; };
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = j * nx + i, dy = cAt(i) - j, hb = dy >= 0 ? up[i] : dn[i], out = Math.abs(dy) - hb;
        pos.setZ(v, zAt(i, j));
        let f = out > 0 ? clamp(out / (Hmax * 0.7 + 1), 0, 1) : 0; if (i < xp) f = Math.max(f, clamp((xp - i) / Math.max(2, xp - xa), 0, 1) * 0.9 + 0.1);
        fin[v] = f; }
      this.seal(canvas, pos, nx, ny, cell);
      front.setAttribute('aFin', new THREE.BufferAttribute(fin, 1)); front.computeVertexNormals();
      const back = front.clone(), bp = back.attributes.position, bn = back.attributes.normal;
      for (let i = 0; i < bp.count; i++) { bp.setZ(i, -bp.getZ(i)); bn.setZ(i, -bn.getZ(i)); }
      const idx = back.index.array; for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; }
      // pectoral fins: just behind the gill cover, a little below the middle; coloured like the fins in the picture
      const gx = xb - Lb * 0.3, gy = cAt(Math.round(gx)) + dn[Math.round(gx)] * 0.3, len = pecLen * Lb * cell;
      const fc = [0, 0, 0, 0]; for (let x = xa; x < xp; x++) for (let y = top[x]; y <= bot[x]; y++) { if (y < 0 || !on(x, y)) continue; const k = (y * nx + x) * 4; fc[0] += px[k]; fc[1] += px[k + 1]; fc[2] += px[k + 2]; fc[3]++; }
      const col = fc[3] ? new THREE.Color(fc[0] / fc[3] / 255, fc[1] / fc[3] / 255, fc[2] / fc[3] / 255).lerp(new THREE.Color(1, 1, 1), 0.15) : new THREE.Color(0.85, 0.85, 0.85);
      // a fan pointing back along the body from its base at the origin: round at the edge and a little cupped, so that it
      // still looks like a fin from a hand's breadth away (another fish passing by in the fish's own view, r428)
      const N = 14, R = 4, pv = [], uv = [], pi = [];
      for (let k = 0; k <= N; k++) { const s = k / N, a = -0.75 + 1.1 * s, r = len * 0.86 * (0.35 + 0.65 * Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * s)), 0.75));
        for (let q = 0; q <= R; q++) { const e = q / R; pv.push(-Math.cos(a) * r * e, Math.sin(a) * r * e, len * 0.1 * Math.sin(Math.PI * s) * e * e); uv.push(s, e); } }
      for (let k = 0; k < N; k++) for (let q = 0; q < R; q++) { const o = k * (R + 1) + q, n = o + R + 1; pi.push(o, n, o + 1, o + 1, n, n + 1); }
      const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pv, 3)); pg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); pg.setIndex(pi); pg.computeVertexNormals();
      return { front, back, asp, half: (Math.max(...up) + Math.max(...dn)) * cell / 2, width: wRatio * Hmax * cell,
        pect: { geo: pg, color: col, x: gx * cell - 0.5, y: asp / 2 - gy * cell, z: zAt(gx, gy) * 0.92 } };
    }
  };
})(window.__SJ);
