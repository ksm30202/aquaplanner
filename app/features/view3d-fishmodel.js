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
      const z = new Float32Array(nx * ny); for (let v = 0; v < z.length; v++) z[v] = sd[v] > 0 ? Math.min(pos.getZ(v), sd[v] * 2.2 * cell / Math.max(0.02, 1 - (sd[v] / 1.4) ** 2)) : 0;   // held in only close to the outline: further in, the body keeps its own thickness
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = j * nx + i; if (sd[v] > 0) { pos.setZ(v, z[v]); continue; }
        let out = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const q = (j + b) * nx + i + a; if (i + a < 0 || i + a >= nx || j + b < 0 || j + b >= ny || sd[q] <= 0) continue; out = Math.max(out, z[q] * Math.min(3, -sd[v] / sd[q])); }
        pos.setZ(v, -Math.min(out, 2 * cell)); }
    },
    // the picture on a grid 60 wide: d, how far each point inside is from the outline; cy and ch, for each column, the middle of the
    // body and half its height there, followed from the thickest point to both ends (so a leg or a claw is not taken for the body)
    axis(canvas) {
      const asp = canvas.height / canvas.width, nx = 60, ny = Math.round(clamp(60 * asp, 14, 60)), cell = 1 / (nx - 1);
      const sc = document.createElement('canvas'); sc.width = nx; sc.height = ny; const sg = sc.getContext('2d', { willReadFrequently: true }); sg.drawImage(canvas, 0, 0, nx, ny);
      const px = sg.getImageData(0, 0, nx, ny).data, on = (x, y) => x >= 0 && y >= 0 && x < nx && y < ny && px[(y * nx + x) * 4 + 3] > 100, d = new Float32Array(nx * ny);
      let v0 = 0; for (let v = 0; v < d.length; v++) { const x = v % nx, y = (v - x) / nx; if (!on(x, y)) continue; let m = 100;
        for (let q = -9; q <= 9; q++) for (let p = -9; p <= 9; p++) { const e = p * p + q * q; if (e < m && !on(x + p, y + q)) m = e; } d[v] = Math.sqrt(m); if (d[v] > d[v0]) v0 = v; }
      if (d[v0] < 1.5) return null;
      // the line through the middle of the body, followed from its thickest point to both ends, and how high the body is there
      const mid = new Float32Array(nx), hh = new Float32Array(nx), i0 = v0 % nx; mid[i0] = (v0 - i0) / nx; hh[i0] = d[v0];
      for (const s of [1, -1]) for (let i = i0 + s; i >= 0 && i < nx; i += s) { const y0 = mid[i - s]; let bs = -1e9, by = y0;
        for (let j = Math.max(0, Math.round(y0) - 2); j <= Math.min(ny - 1, Math.round(y0) + 2); j++) { const k = d[j * nx + i] - Math.abs(j - y0) * 0.3; if (k > bs) { bs = k; by = j; } }
        mid[i] = y0 + (by - y0) * 0.6; hh[i] = Math.max(0.5, d[Math.round(by) * nx + i]); }
      const sm = (A) => A.map((_, i) => { let s = 0, n = 0; for (let q = -2; q <= 2; q++) if (i + q >= 0 && i + q < nx) { s += A[i + q]; n++; } return s / n; }), cy = sm(mid), ch = sm(hh);
      return { asp, nx, ny, cell, px, d, cy, ch };
    },
    // what stands apart on both sides (legs, claws) is a sheet seen from outside only: give it an inner face too. leg(v): a point of the grid on such a part
    inner(I, leg) { const n = I.length; for (let i = 0; i < n; i += 3) if (leg(I[i]) || leg(I[i + 1]) || leg(I[i + 2])) I.push(I[i], I[i + 2], I[i + 1]); },
    // a turtle: a low dome of a shell, broad at its rim, with a flat belly; a narrow head and neck; legs out at the sides
    shell(THREE, canvas, id = '') {
      const g0 = this.axis(canvas); if (!g0) return null; const { asp, nx, ny, cell, px, d, cy, ch } = g0;
      const mx = Math.max(...ch); let i0 = ch.indexOf(mx), i1 = i0; const im = i0; while (i0 > 1 && ch[i0 - 1] > mx * 0.5) i0--; while (i1 < nx - 2 && ch[i1 + 1] > mx * 0.5) i1++;
      // the belly is flat. Where a leg hangs in front of the shell the outline runs down the leg, and the shell would follow it as a
      // flap: the belly line is held to the level it has along most of the shell
      const flat = (() => { const a = []; for (let i = i0; i <= i1; i++) a.push(cy[i] + ch[i] * 0.95); a.sort((p, q) => p - q); return a[Math.floor(a.length * 0.3)] + 0.5; })();
      // behind, the shell tapers on past the point where the outline (legs and all) is half as tall: it ends where little is left above the belly line
      { const hs = (i) => { let n = 0; for (let j = 0; j <= flat; j++) if (d[j * nx + i]) n++; return n; }, top = hs(im); while (i0 > 1 && hs(i0 - 1) >= top * 0.2) i0--; }
      const B = new Float32Array(nx);   // each column's belly line: what lies under it is leg
      { const E = new Int16Array(nx);   // where each column's outline ends: followed down from the belly line, or the last of it above the line
        for (let i = 0; i < nx; i++) { let e = Math.floor(flat); if (d[e * nx + i]) while (e + 1 < ny && d[(e + 1) * nx + i]) e++; else while (e >= 0 && !d[e * nx + i]) e--; E[i] = e; }
        const deep = (i) => i >= 0 && i < nx && E[i] >= flat + 3;
        // a cell or two under the line, with no leg next to it, is the belly's own rim; a column that stops above the line ends there
        for (let i = i0; i <= i1; i++) B[i] = E[i] < flat || (E[i] <= flat + 2.5 && !deep(i) && !deep(i - 1) && !deep(i + 1) && !deep(i - 2) && !deep(i + 2)) ? E[i] : flat; }
      for (let i = 0; i < i0; i++) { let a = 0; while (a < ny && !d[a * nx + i]) a++; let e = a; while (e + 1 < ny && d[(e + 1) * nx + i]) e++;
        B[i] = a < ny && e - a < 2 ? e : cy[i0] + ch[i0] * 0.35; }   // a thin tail stays where it is, in the middle
      const half = (i1 - i0) / 2, mid = (i0 + i1) / 2, Wm = Math.min(0.27, half * cell * 0.76), leg = new Uint8Array(nx * ny), off = new Float32Array(nx * ny);
      const front = new THREE.PlaneGeometry(1, asp, nx - 1, ny - 1), pos = front.attributes.position, uvs = front.attributes.uv;
      const wide = (i) => Wm * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(i - mid) / (half + 0.2), 2.4)));   // down to almost nothing at its two ends: an end left open showed as a hollow arch from behind
      for (let i = 0; i < nx; i++) { const inS = i >= i0 && i <= i1, bel = i <= i1 ? B[i] : cy[i] + ch[i] * 1.15; let tp = 0; while (tp < ny && !d[tp * nx + i]) tp++;
        const hw = i > i1 - 3 ? Math.min(0.068, ch[i] * cell * 1.05) : 0;
        for (let j = 0; j < ny; j++) { const v = j * nx + i, own = Math.min(0.026, d[v] * cell * 0.8); let z = d[v] ? own : 0;
          if (j > bel) { leg[v] = 1; off[v] = Math.max(wide(i) * 0.72, Wm * 0.5) + (j - bel) * cell * 0.45; }   // legs slope out a little, not like stilts
          else if (d[v]) { if (inS) { const s = (j - tp) / Math.max(1, bel - tp), e = 1 - Math.min(1, s / 0.62), across = Math.pow(1 - Math.pow(e, 1.7), 1 / 1.7); z = Math.max(own, wide(i) * across * (s > 0.62 ? 1 - 0.25 * (s - 0.62) / 0.38 : 1));   // a little peaked along the back, not a flat-topped loaf
              // the picture is taken from the side: the top of the shell is a thin strip of it, and seen from above that strip was pulled out
              // across half the back. The picture is spread more evenly over the dome instead (half way: the side view keeps its look)
              // (and not from the picture's very edge: its dark rim drew a line down the middle of the back)
              if (s < 0.62) { const k = 0.5 * wide(i) / Wm, st = Math.max(s + (0.62 * across - s) * k, 0.07 * wide(i) / Wm); uvs.setY(v, 1 - (tp + st * (bel - tp)) / (ny - 1)); } }
            if (hw) { const t = (j - cy[i]) / Math.max(0.8, ch[i] * 1.15); if (Math.abs(t) < 1) z = Math.max(z, hw * Math.sqrt(1 - t * t)); } }
          pos.setZ(v, z); } }
      // a side picture shows the legs of the far side next to the near ones, and both sides are made from it: that would be a turtle
      // with eight legs. Of the legs at each end of the shell only the near one stays (a thin tail is no leg, and stays)
      const drop = new Uint8Array(nx * ny); { const lab = new Int32Array(nx * ny), comps = [];
        for (let v = 0; v < leg.length; v++) if (leg[v] && d[v] && !lab[v]) { const c = { id: comps.length + 1, n: 0, sx: 0, low: 0 }, st = [v]; lab[v] = c.id;
          while (st.length) { const u = st.pop(), x = u % nx, y = (u - x) / nx; c.n++; c.sx += x; c.low = Math.max(c.low, y);
            for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + p, Y = y + q, w = Y * nx + X; if (X >= 0 && X < nx && Y >= 0 && Y < ny && leg[w] && d[w] && !lab[w]) { lab[w] = c.id; st.push(w); } } }
          comps.push(c); }
        for (const fr of [false, true]) { const g = comps.filter(c => (c.sx / c.n > mid) === fr && c.n >= 6).sort((p, q) => q.low - p.low || q.n - p.n);   // the near leg hangs lowest in the picture
          for (const c of g.slice(1)) if (c.n >= g[0].n * 0.3) for (let v = 0; v < lab.length; v++) if (lab[v] === c.id) drop[v] = 1; }
        // scraps of the shell's lower rim are no legs either: flared out like one, they hung under the belly as rags
        const real = new Set([false, true].map(fr => comps.filter(c => (c.sx / c.n > mid) === fr && c.n >= 6).sort((p, q) => q.low - p.low || q.n - p.n)[0]?.id));
        for (let v = 0; v < lab.length; v++) if (lab[v] && !real.has(lab[v]) && v % nx >= i0 && v % nx <= i1) drop[v] = 1; }
      this.seal(canvas, pos, nx, ny, cell);
      const al = new Float32Array(leg.length);   // how freely each point swings: not at all on the shell, more and more down a leg
      for (let v = 0; v < leg.length; v++) if (leg[v]) { al[v] = clamp((off[v] - Math.max(wide(v % nx) * 0.72, Wm * 0.5)) / (cell * 0.45 * 7), 0, 1); pos.setZ(v, Math.max(-0.01, pos.getZ(v)) + off[v]); }
      front.setAttribute('aLeg', new THREE.BufferAttribute(al, 1));
      front.computeVertexNormals();
      const back = front.clone(), bp = back.attributes.position, bn = back.attributes.normal; for (let i = 0; i < bp.count; i++) { bp.setZ(i, -bp.getZ(i)); bn.setZ(i, -bn.getZ(i)); }
      // behind the shell nothing joins the tail to the legs on either side of it
      const I = [], bi = [], fi = front.index.array; for (let k = 0; k < fi.length; k += 3) { const [p, q, s] = [fi[k], fi[k + 1], fi[k + 2]], n = leg[p] + leg[q] + leg[s]; if (n % 3 && Math.max(p % nx, q % nx, s % nx) < i0) continue; if (drop[p] || drop[q] || drop[s]) continue; I.push(p, q, s); bi.push(q, p, s); }
      // the belly plate closes the shell from below
      const P = [...pos.array], N = [...front.attributes.normal.array], U = [...front.attributes.uv.array], uv = [im / (nx - 1), 1 - (cy[im] + ch[im] * 0.7) / (ny - 1)];
      // a leg is a limb, not a sheet: its inner face lies a little way in from its outer one, the two meeting at its outline
      const A = [...al], Pb = [...bp.array], Nb = [...bn.array], dup = new Map(), thick = (v) => Math.min(0.05, d[v] * cell * 1.1);
      const inV = (v) => { if (!leg[v]) return v; if (!dup.has(v)) { dup.set(v, P.length / 3); const t = thick(v); P.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2] - t); N.push(-N[v * 3], -N[v * 3 + 1], -N[v * 3 + 2]); U.push(U[v * 2], U[v * 2 + 1]); A.push(al[v]);
        Pb.push(Pb[v * 3], Pb[v * 3 + 1], Pb[v * 3 + 2] + t); Nb.push(-Nb[v * 3], -Nb[v * 3 + 1], -Nb[v * 3 + 2]); } return dup.get(v); };
      for (let k = 0, n = I.length; k < n; k += 3) if (leg[I[k]] || leg[I[k + 1]] || leg[I[k + 2]]) { const [p, q, s] = [inV(I[k]), inV(I[k + 1]), inV(I[k + 2])]; I.push(p, s, q); bi.push(p, q, s); }
      back.setAttribute('position', new THREE.Float32BufferAttribute(Pb, 3)); back.setAttribute('normal', new THREE.Float32BufferAttribute(Nb, 3)); back.setAttribute('uv', new THREE.Float32BufferAttribute(U.slice(), 2)); back.setAttribute('aLeg', new THREE.BufferAttribute(new Float32Array(A), 1)); back.setIndex(bi);
      // one strip from end to end, its two edges on the shell's own lower rim, so no gap is left between them
      // it lies just under the lowest of the rim, where the two halves of the shell are joined, and rises with the shell towards its ends
      const T = new Float32Array(nx); { let low = flat; for (let i = i0; i <= i1; i++) low = Math.max(low, B[i]);
        for (let i = i0; i <= i1; i++) T[i] = (B[i] < flat ? B[i] : low) + 1.4;
        for (let i = i0 + 1; i <= i1; i++) T[i] = Math.min(T[i], T[i - 1] + 1.2); for (let i = i1 - 1; i >= i0; i--) T[i] = Math.min(T[i], T[i + 1] + 1.2);
        // under the chin it tucks up into the shell: left level, its front edge showed there as a plain board
        let top = ny; for (let j = 0; j < ny && top === ny; j++) if (d[j * nx + im]) top = j; const n = Math.max(3, Math.round((i1 - i0) * 0.2));
        for (let i = i1 - n; i <= i1; i++) { const t = (i - (i1 - n)) / n; T[i] -= t * t * (low - top) * 0.4; } }
      // the plate is no flat patch of one tone (that read as a shadow under the animal): it is paler than the shell, a little rounded,
      // divided into its plates by a seam down the middle and seams across, and lit like the animal's sides, not like a ceiling
      // its colour: the shell's own tone, drawn towards the cream of a belly plate
      const tone = (() => { let r = 0, g = 0, bl = 0, n = 0; const j0 = Math.floor(flat); for (let i = i0; i <= i1; i++) for (let j = j0 - 1; j <= j0; j++) { const v = j * nx + i; if (d[v] >= 1) { r += px[v * 4]; g += px[v * 4 + 1]; bl += px[v * 4 + 2]; n++; } }
        return n ? [r / n, g / n, bl / n].map((c, q) => Math.pow((c * 0.45 + [236, 214, 158][q] * 0.55) / 255, 2.2)) : [0.6, 0.55, 0.4]; })();
      // each kind has its own: where the seams lie and how dark they are go by its id; a softshell has skin there, with no seams at all
      let hsh = 7; for (const ch1 of id) hsh = (hsh * 31 + ch1.charCodeAt(0)) >>> 0; const rnd = (n) => ((hsh >>> (n * 5)) & 31) / 31, soft = /softshell/.test(id);
      const seams = [0.14, 0.3, 0.47, 0.66, 0.83].map((q, n) => q + (rnd(n) - 0.5) * 0.07), dark = soft ? 1 : 0.5 + rnd(5) * 0.25, blot = soft ? 0 : rnd(4) * 0.3;
      const pale = new Array(P.length / 3 * 4).fill(0), M = 8, span = Math.max(1, i1 - i0);
      for (let i = i0, o = P.length / 3; i <= i1; i++) { const f = (i - i0) / span, near = Math.min(...seams.map(q => Math.abs(f - q))) * span, cross = near < 0.6;
        for (let m = 0; m <= M; m++) { const t = m / M * 2 - 1, k = (m === M / 2 || cross ? dark : 1) * (1 - 0.22 * t * t) * (1 - blot * Math.max(0, 1 - near / 2.2) * (0.4 + 0.6 * Math.abs(t)));
          P.push(i * cell - 0.5, asp / 2 - (T[i] + 0.5 * (1 - t * t)) * cell, t * wide(i) * 0.75); N.push(0, -0.35, t < 0 ? -1 : 1); U.push(...uv); A.push(0); pale.push(tone[0] * k, tone[1] * k, tone[2] * k, 1); }
        if (i > i0) for (let m = 0; m < M; m++) { const a = o + (i - i0 - 1) * (M + 1) + m, c = a + M + 1; I.push(a, c, a + 1, a + 1, c, c + 1); } }
      back.setAttribute('aPale', new THREE.BufferAttribute(new Float32Array(Pb.length / 3 * 4), 4));
      front.dispose(); const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); out.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); { const A2 = new Float32Array(P.length / 3); A2.set(A); out.setAttribute('aLeg', new THREE.BufferAttribute(A2, 1)); } out.setAttribute('aPale', new THREE.Float32BufferAttribute(pale, 4)); out.setIndex(I);
      return { front: out, back };
    },
    // a ray lies flat. Its picture is taken from above at a slant, so it is laid on the floor plane and widened back to the round
    // disc it is: a low dome above, nearly flat below. lie: how high it is for its length; wide: half its width
    ray(THREE, canvas) {
      const g0 = this.axis(canvas); if (!g0) return null; const { asp, nx, ny, d, ch } = g0;
      const mx = Math.max(...ch); let n = 0, dm = 0; for (let i = 0; i < nx; i++) if (ch[i] > mx * 0.35) n++; for (let v = 0; v < d.length; v++) dm = Math.max(dm, d[v]);
      const k = clamp(0.95 * n / Math.max(1, 2 * mx), 1, 2.6), top = new THREE.PlaneGeometry(1, asp * k, nx - 1, ny - 1); top.rotateX(-Math.PI / 2);
      const pos = top.attributes.position, zOf = (j) => -asp * k * (0.5 - j / (ny - 1));
      for (let v = 0; v < pos.count; v++) { const i = v % nx, t = Math.min(1, d[v] / (dm * 0.8)); pos.setY(v, 0.05 * (1 - (1 - t) * (1 - t)));
        const disc = clamp((ch[i] / mx - 0.2) / 0.25, 0, 1), zc = zOf(g0.cy[i]); pos.setZ(v, zc + (pos.getZ(v) - zc) * (1 / k + (1 - 1 / k) * disc)); }   // only the disc is widened: the tail stays as thin as it is
      top.computeVertexNormals();
      // underneath a ray is pale and plain: the lightest tone of its picture, cut to its outline
      let pale = 0, pl = -1; for (let v = 0; v < d.length; v++) if (d[v] >= 2) { const l = g0.px[v * 4] + g0.px[v * 4 + 1] + g0.px[v * 4 + 2]; if (l > pl) { pl = l; pale = v; } }
      const lin = (c) => Math.pow(g0.px[pale * 4 + c] / 255, 2.2), tone = [lin(0), lin(1), lin(2), 1];   // aPale: the colour that takes the picture's place (the shader in view3d.js mixes it in)
      top.setAttribute('aPale', new THREE.BufferAttribute(new Float32Array(pos.count * 4), 4));
      const bot = top.clone(), bp = bot.attributes.position, bn = bot.attributes.normal, ba = bot.attributes.aPale;
      for (let v = 0; v < bp.count; v++) { bp.setY(v, -0.3 * bp.getY(v)); bn.setY(v, -bn.getY(v)); ba.setXYZW(v, ...tone); }
      const bi = [...bot.index.array]; for (let i = 0; i < bi.length; i += 3) { const t = bi[i]; bi[i] = bi[i + 1]; bi[i + 1] = t; } bot.setIndex(bi);
      return { front: top, back: bot, lie: 0.065, wide: asp * k / 2 };
    },
    // a shrimp or crayfish (cray): its shape from above cannot be read off a side picture, so it is given here. Broadest across the
    // chest, narrowing down the abdomen to a spread tail fan; the legs (and claws) stand apart on both sides; eyes and long feelers are added.
    crust(THREE, canvas, cray) {
      const g0 = this.axis(canvas); if (!g0) return null; const { asp, nx, ny, cell, px, d, cy, ch } = g0;
      // the eye: the blackest spot on the head (all three colours low, so a dark red snout is not taken for it), looked for in a finer picture
      const hw = 180, hq = Math.round(180 * asp), hc = document.createElement('canvas'); hc.width = hw; hc.height = hq; const hg = hc.getContext('2d', { willReadFrequently: true }); hg.drawImage(canvas, 0, 0, hw, hq);
      const hp = hg.getImageData(0, 0, hw, hq).data, top = Math.max(...ch); let eye = null, el = 1e9;
      for (let x = Math.round(hw * 0.58); x < hw * 0.88; x++) { const i = Math.min(nx - 1, Math.round(x / hw * nx - 0.5)); if (ch[i] < top * 0.3) continue;
        for (let y = Math.max(2, Math.round((cy[i] - ch[i] * 1.2) / ny * hq)); y < Math.min(hq - 2, (cy[i] + ch[i] * 0.35) / ny * hq); y++) { let l = 0;
          for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) { const k = ((y + q) * hw + x + p) * 4; l += hp[k + 3] < 200 ? 255 : Math.max(hp[k], hp[k + 1], hp[k + 2]); }
          if (l < el) { el = l; eye = [x, y]; } } }
      const ex = eye ? (eye[0] + 0.5) / hw - 0.5 : 0.29, ey = eye ? asp / 2 - (eye[1] + 0.5) / hw : 0;
      const PLAN = cray ? [[-0.5, 0.062], [-0.43, 0.075], [-0.37, 0.045], [-0.2, 0.058], [-0.06, 0.068], [0.08, 0.09], [0.2, 0.08], [0.3, 0.042], [0.4, 0.012], [0.5, 0.006]]
        : [[-0.5, 0.044], [-0.45, 0.052], [-0.38, 0.022], [-0.22, 0.044], [-0.05, 0.06], [0.1, 0.069], [0.22, 0.058], [0.32, 0.028], [0.4, 0.009], [0.5, 0.004]];
      const wide = (x0) => { const x = x0 > 0 ? x0 * 0.29 / Math.max(0.1, ex) : x0; let k = 1;   // the chest ends just behind the eye, wherever this picture has it
         while (k < PLAN.length - 1 && PLAN[k][0] < x) k++; const [xa, a] = PLAN[k - 1], [xb, c] = PLAN[k], t = clamp((x - xa) / (xb - xa), 0, 1); return a + (c - a) * t * t * (3 - 2 * t); };
      const front = new THREE.PlaneGeometry(1, asp, nx - 1, ny - 1), pos = front.attributes.position, below = (i, j) => (j - cy[i]) / Math.max(0.8, ch[i] * 1.1);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = j * nx + i, t = below(i, j), x = pos.getX(v), fan = clamp((-0.38 - x) / 0.06, 0, 1), own = Math.min(d[v] * cell * 0.7, 0.03);
        pos.setZ(v, d[v] ? Math.max(own * (1 - fan), Math.abs(t) < 1 ? wide(x) * Math.sqrt(1 - t * t) : 0) : 0); }
      this.seal(canvas, pos, nx, ny, cell);
      // aLeg: how far out along a leg a point is (0 at the body, 1 at the tip); under the abdomen, where the swimming legs are, 2 is added
      const side = new Uint8Array(nx * ny), L = new Float32Array(nx * ny * 2), ab = cray ? -0.24 : -0.11; let deep = 0.04;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (d[j * nx + i] && pos.getX(j * nx + i) > ab && pos.getX(j * nx + i) < 0.26) deep = Math.max(deep, (j - cy[i] - ch[i] * 1.1) * cell);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = j * nx + i, t = below(i, j) - 1; if (t <= 0) continue; const x = pos.getX(v);   // legs out to the sides, claws apart
        if (x > -0.34) { side[v] = 1; const dn = (j - cy[i] - ch[i] * 1.1) * cell; L[v * 2] = x < ab ? 2 + clamp(dn / 0.05, 0, 1) : clamp(dn / deep, 0, 1) * clamp((0.32 - x) / 0.08, 0, 1); }   // feelers and claws, ahead of that, are not legs
        const leg = clamp((x + 0.34) / 0.1, 0, 1) * (j - cy[i] - ch[i] * 1.1) * cell * 0.8, claw = cray ? Math.max(0, x - 0.26) * 0.5 * Math.min(1, t) : 0; pos.setZ(v, pos.getZ(v) + Math.max(0, leg) + claw); }
      // each leg keeps one beat over its whole length: points that hang together under the belly line share it (second number)
      const legOf = new Int32Array(nx * ny); let legs = 0; const rootOf = [], beat = [], set = (v, g) => { const x = pos.getX(v), dn = ((v - v % nx) / nx - rootOf[g] + 0.5) * cell; L[v * 2] = beat[g] < ab ? 2 + clamp(dn / 0.05, 0, 1) : clamp(dn / deep, 0, 1) * clamp((0.32 - x) / 0.08, 0, 1); L[v * 2 + 1] = beat[g]; };   // measured from the leg's own root, so it swings straight
      for (let v0 = 0; v0 < nx * ny; v0++) { if (legOf[v0] || !d[v0] || !(L[v0 * 2] > 0)) continue; const st = [v0], all = []; legOf[v0] = ++legs; let sx = 0, root = ny;
        while (st.length) { const v = st.pop(), i = v % nx, j = (v - i) / nx; all.push(v); sx += pos.getX(v); root = Math.min(root, j); for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) { const a = i + p, b = j + q, w = b * nx + a; if (a >= 0 && b >= 0 && a < nx && b < ny && !legOf[w] && d[w] && L[w * 2] > 0) { legOf[w] = legs; st.push(w); } } }
        rootOf[legs] = root; beat[legs] = sx / all.length; for (const v of all) set(v, legs); }
      for (let v = 0; v < nx * ny; v++) if (!legOf[v] && L[v * 2] > 0) for (const w of [v - 1, v + 1, v - nx, v + nx, v - nx - 1, v - nx + 1, v + nx - 1, v + nx + 1]) if (legOf[w]) { set(v, legOf[w]); break; }   // the clear rim round a leg goes with it
      front.computeVertexNormals(); front.setAttribute('aLeg', new THREE.BufferAttribute(L, 2));
      const back = front.clone(), bp = back.attributes.position, bn = back.attributes.normal;
      for (let i = 0; i < bp.count; i++) { bp.setZ(i, -bp.getZ(i)); bn.setZ(i, -bn.getZ(i)); if (L[i * 2] < 1.5) back.attributes.aLeg.setY(i, L[i * 2 + 1] + Math.PI / 31); }   // the far side's walking legs step half a beat later (31: the shader's factor)
      const bi = [...back.index.array]; for (let i = 0; i < bi.length; i += 3) { const t = bi[i]; bi[i] = bi[i + 1]; bi[i + 1] = t; }
      this.inner(bi, v => side[v]); back.setIndex(bi); const I = [...front.index.array]; this.inner(I, v => side[v]); front.setIndex(I);
      const P = [...pos.array], N = [...front.attributes.normal.array], U = [...front.attributes.uv.array], A = [...L];
      const uvAt = (i, j) => [(i + 0.5) / nx, 1 - (j + 0.5) / ny], add = (p, n, uv, leg = 0) => { P.push(...p); N.push(...n); U.push(...uv); A.push(leg, p[0]); return P.length / 3 - 1; };
      // the swimming legs, five pairs of small paddles under the abdomen: a side picture hardly shows them
      const pl = cray ? 0.036 : 0.064, pw = cray ? 0.011 : 0.015;
      for (let q = 0; q < 5; q++) { const x = (cray ? -0.33 : -0.315) + q * (cray ? 0.045 : 0.05), i = clamp(Math.round((x + 0.5) * nx - 0.5), 0, nx - 1), l = pl * (0.75 + 0.25 * Math.sin((q + 1) / 6 * Math.PI)), y0 = asp / 2 - (cy[i] + 0.5 + ch[i] * 0.86) * cell, uv = uvAt(i, Math.round(cy[i] + ch[i] * 0.45));
        for (const s of [1, -1]) { let last = null; for (const [t, w] of [[0, 0.5], [0.4, 0.9], [0.75, 1], [1, 0.35]]) { const z = s * (wide(x) * 0.42 + 0.012 * t), a = add([x - l * 0.35 * t - pw * w / 2, y0 - l * t, z], [0, 0.45, s * 0.9], uv, 2 + t * l / 0.058), b = add([x - l * 0.35 * t + pw * w / 2, y0 - l * t, z], [0, 0.45, s * 0.9], uv, 2 + t * l / 0.058);
          if (last) { const [e, g] = last; I.push(a, b, e, b, g, e, a, e, b, b, e, g); } last = [a, b]; } } }
      if (eye) {
      const eu = [(eye[0] + 0.5) / hw, 1 - (eye[1] + 0.5) / hq], bk = Math.round(nx * 0.6), au = uvAt(bk, Math.round(cy[bk])), er = cray ? 0.014 : 0.0155, ez = Math.max(wide(ex) * 0.8, 0.024);
      const ball = new THREE.SphereGeometry(er, 8, 6), bq = ball.attributes.position, bm = ball.attributes.normal;
      for (const s of [1, -1]) {
        const o = P.length / 3; for (let k = 0; k < bq.count; k++) add([ex + bq.getX(k), ey + bq.getY(k), s * ez + bq.getZ(k)], [bm.getX(k), bm.getY(k), bm.getZ(k)], eu); for (const k of ball.index.array) I.push(o + k);
        for (const [len, out, up] of cray ? [[0.42, 0.75, 0.25]] : [[0.4, 0.8, 0.2], [0.2, 0.35, 0.55]]) {   // forward, then sweeping out to the side: a fine three-sided thread
          let last = null; for (let q = 0; q <= 9; q++) { const t = q / 9, r = 0.0034 * (1 - t * 0.75), c = [ex + 0.05 + len * (0.75 * t - 0.4 * t * t), ey - 0.012 + len * up * (t - 0.6 * t * t), s * (0.01 + len * out * Math.pow(t, 1.25))];
            const ring = [0, 1, 2].map(k => { const a = k * 2.094, ny1 = Math.cos(a), nz1 = Math.sin(a) * 0.7, nx1 = Math.sin(a) * -0.7 * s; return add([c[0] + nx1 * r, c[1] + ny1 * r, c[2] + nz1 * r], [nx1, ny1, nz1], au); });
            if (last) for (let k = 0; k < 3; k++) { const a = last[k], b = last[(k + 1) % 3], e = ring[k], g = ring[(k + 1) % 3]; I.push(a, b, e, b, g, e, a, e, b, b, e, g); }
            last = ring; } } }
      ball.dispose(); }
      front.dispose();
      const out = new THREE.BufferGeometry(); out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); out.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); out.setAttribute('aLeg', new THREE.Float32BufferAttribute(A, 2)); out.setIndex(I);
      return { front: out, back };
    },
    fits: (sp) => !!sp && !NOT_FISH[sp.shape],
    // takes the fins out of both halves of a body and gives them back as one sheet, sharing the near half's points
    partFins(THREE, md) {
      // cut along the body's own edge (md.edge: rows inside it, less than 0 outside), not along the grid: whole cells left a saw's teeth at the foot of a fin
      const E = md.edge, names = ['position', 'normal', 'uv', 'aFin'], n0 = E.length;
      const cut = (g, inner) => {
        const src = names.map(n => g.attributes[n]), out = src.map(a => Array.from(a.array)), I = g.index.array, idx = [], made = new Map(); let count = n0;
        // where a side crosses the edge: the two halves of the body close there, on the middle line, and the fin stands on it
        const at = (a, b) => { if (a > b) { const t = a; a = b; b = t; } const key = a * n0 + b; if (made.has(key)) return made.get(key); const t = E[a] / (E[a] - E[b]);
          src.forEach((q, k) => { const w = q.itemSize; for (let c = 0; c < w; c++) out[k].push(q.array[a * w + c] * (1 - t) + q.array[b * w + c] * t); });
          if (inner) { const u = E[a] > 0 ? a : b, q = src[2].array, l = count * 2; for (let c = 0; c < 2; c++) out[2][l + c] += (q[u * 2 + c] - out[2][l + c]) * Math.min(1, 0.3 / Math.max(0.05, E[u])); }   // read a hair further in: right on the edge the picture ends, and a dotted line showed
          const z = count * 3 + 2, sd = inner === 'back' ? -1 : 1; out[0][z] = inner ? sd * Math.min(0, out[0][z] * sd) : 0; made.set(key, count); return count++; };
        const keep = (v) => (inner ? E[v] > 0 : E[v] <= 0);
        for (let k = 0; k < I.length; k += 3) { const t = [I[k], I[k + 1], I[k + 2]], poly = [];
          for (let q = 0; q < 3; q++) { const a = t[q], b = t[(q + 1) % 3]; if (keep(a)) poly.push(a); if (E[a] > 0 !== E[b] > 0) poly.push(at(a, b)); }
          for (let q = 2; q < poly.length; q++) idx.push(poly[0], poly[q - 1], poly[q]); }
        if (!inner) for (let v = 0; v < n0; v++) out[0][v * 3 + 2] = 0;
        return { out, idx, count }; };
      const made = (parts) => { const g = new THREE.BufferGeometry(), idx = []; let o = 0; for (const p of parts) { for (const v of p.idx) idx.push(v + o); o += p.count; }
        names.forEach((n, k) => { const m = new Float32Array(o * md.front.attributes[n].itemSize); let w = 0; for (const p of parts) { m.set(p.out[k], w); w += p.out[k].length; } g.setAttribute(n, new THREE.BufferAttribute(m, md.front.attributes[n].itemSize)); });
        g.setIndex(idx); return g; };
      // the two halves become one piece, so that body and fins take no more drawing than the two halves did
      const fins = made([cut(md.front, '')]); md.body = made([cut(md.front, 'front'), cut(md.back, 'back')]); md.front.dispose(); md.back.dispose(); return fins;
    },
    // a cut-out picture fades to a washed-out rim. On the body, whose two halves meet there, that rim drew a grey line down the back and
    // left a slit beside it: inside the body's edge the rim is painted over, solid, with the colour that lies next to it further in
    // edge: how far inside the body's edge each point of an nx × ny grid is. Without it (a snail, a shrimp, an axolotl) the outline itself stays
    // as it is and only its colour is renewed
    rim(canvas, edge, nx, ny) {
      const w = canvas.width, h = canvas.height, g = canvas.getContext('2d'), im = g.getImageData(0, 0, w, h), p = im.data, R = edge ? 4 : 3, ok = new Uint8Array(w * h);
      const inner = (k, x, y) => x >= R && y >= R && x < w - R && y < h - R && p[k * 4 + 3] > 200 && p[(k - R) * 4 + 3] > 200 && p[(k + R) * 4 + 3] > 200 && p[(k - R * w) * 4 + 3] > 200 && p[(k + R * w) * 4 + 3] > 200;
      let todo = []; if (!edge) for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) { if (inner(k, x, y)) ok[k] = 1; else todo.push(k); }
      // cell by cell of the grid: most cells lie wholly outside the body and are passed over at once
      else for (let y = 0; y < h; y++) { const v = y / (h - 1) * (ny - 1), j = Math.min(ny - 2, v | 0), b = v - j; let was = -1, l = 0, r = 0;
        for (let x = 0; x < w; x++) { const u = x / (w - 1) * (nx - 1), i = Math.min(nx - 2, u | 0); if (i !== was) { was = i; const o = j * nx + i; l = edge[o] * (1 - b) + edge[o + nx] * b; r = edge[o + 1] * (1 - b) + edge[o + nx + 1] * b; }
          if (l <= 0 && r <= 0) { x = Math.max(x, Math.ceil((i + 1) / (nx - 1) * (w - 1)) - 1); continue; }
          const k = y * w + x, e = l + (r - l) * (u - i); if (inner(k, x, y)) ok[k] = e > 0.8 ? 1 : 0; else if (e > 0 && (x < w * 0.94 || p[k * 4 + 3] > 24)) todo.push(k); } }   // the colour comes from the body, never from the foot of a fin; the mouth keeps its own outline. Not one dot past the edge: that belongs to the fin sheet and showed as a dotted line under the chin
      // (no more than a few dots past the outline: filled up to the edge, a tetra's tail stalk grew thick and its little back fin sank in)
      for (let n = 0; n < R + 4 && todo.length; n++) { const left = [], done = []; for (const k of todo) { const x = k % w; let r = 0, gr = 0, b = 0, c = 0;
          for (const q of [x ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) if (q >= 0 && q < w * h && ok[q] === 1) { r += p[q * 4]; gr += p[q * 4 + 1]; b += p[q * 4 + 2]; c++; }
          if (c) { p[k * 4] = r / c; p[k * 4 + 1] = gr / c; p[k * 4 + 2] = b / c; if (edge ? x < w * 0.94 : p[k * 4 + 3] > 102) p[k * 4 + 3] = 255; else if (!edge) p[k * 4 + 3] = Math.max(1, p[k * 4 + 3]);   // (a picture forgets the colour of a wholly clear dot, and black would show at the seam)
          done.push(k); } else left.push(k); }
        if (!done.length) break; for (const k of done) ok[k] = 1; todo = left; }
      g.putImageData(im, 0, 0);
    },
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
      const tmpl = (x) => { if (x < xp) return hp * clamp(1 - (xp - x) / (L * 0.06), 0, 1); const u = Math.min(0.78, clamp((x - xp) / Lb, 0, 1)); return hp * (1 - u) * (1 - u) + Hmax * Math.pow(Math.sin(Math.PI * (1 - Math.pow(1 - u, 0.72))), 0.62); };   // u: 0 at the tail stalk, 1 at the nose; deepest ahead of the middle; there are no fins on the head, so there the outline alone sets the depth, or the snout is left a flat beak
      // body half-height above and below the middle line, in rows (never outside the picture)
      const up = new Float32Array(nx), dn = new Float32Array(nx);
      for (let x = 0; x < nx; x++) { if (top[x] < 0) continue; const c = cAt(x), t = tmpl(x); up[x] = Math.max(0, Math.min(t, c - top[x] + 0.5)); dn[x] = Math.max(0, Math.min(t, bot[x] - c + 0.5)); }
      for (let k = 0; k < 2; k++) for (const a of [up, dn]) { const b = Float32Array.from(a); for (let x = 1; x < nx - 1; x++) a[x] = (b[x - 1] + b[x] * 2 + b[x + 1]) / 4; }
      // half as wide as this, in rows, seen from above: broadest just behind the gills, a blunt head, narrowing all the way to the tail
      const wide = (x) => { if (x < xp) return wRatio * Math.max(up[x], dn[x]); const u = clamp((x - xp) / Lb, 0, 1); return wRatio * (hp * (1 - u) * (1 - u) + Hmax * Math.pow(Math.max(0, Math.sin(Math.PI * (1 - Math.pow(1 - u, 0.68)))), 0.72)); };
      const cell = 1 / (nx - 1), front = new THREE.PlaneGeometry(1, asp, nx - 1, ny - 1), pos = front.attributes.position, fin = new Float32Array(pos.count), edge = new Float32Array(pos.count);
      const zAt = (gx, gy) => { const x = clamp(Math.round(gx), 0, nx - 1), dy = cAt(x) - gy, hb = dy >= 0 ? up[x] : dn[x], q = hb > 0.3 ? Math.abs(dy) / hb : 2;
        return q < 1 ? Math.max(0.004, wide(x) * Math.sqrt(1 - q * q) * cell) : 0.004; };
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = j * nx + i, dy = cAt(i) - j, hb = dy >= 0 ? up[i] : dn[i], out = Math.abs(dy) - hb;
        pos.setZ(v, zAt(i, j)); edge[v] = -out;
        let f = out > 0 ? clamp(out / (Hmax * 0.7 + 1), 0, 1) : 0; if (i < xp) f = Math.max(f, clamp((xp - i) / Math.max(2, xp - xa), 0, 1) * 0.9 + 0.1);
        fin[v] = f; }
      this.rim(canvas, edge, nx, ny); this.seal(canvas, pos, nx, ny, cell);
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
      return { front, back, edge, asp, half: (Math.max(...up) + Math.max(...dn)) * cell / 2, width: wRatio * Hmax * cell,
        pect: { geo: pg, color: col, x: gx * cell - 0.5, y: asp / 2 - gy * cell, z: zAt(gx, gy) * 0.92 } };
    }
  };
})(window.__SJ);
