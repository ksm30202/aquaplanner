// app/render/tank.js — Sujoda runtime module
(function (SJ) {
  'use strict';
  const {
    state, getTankDims, t, getLight, FIRST_LOOK, seededRandom, shade, hexToRgb, tankClock, PHOTO_LEN, surfNy, L, REAL_FX, FILTERS, getAirPump, getWavePump, getSubstrate, realImg, REAL_BG, tanninLevel, terrainOn, terrainNy, REAL_SUB, photo, HARDSCAPES, getItemCm, SIDE_IDS, TOP_IDS, FLOAT_IDS, groundY, hardscapeShape, drawHardscapeCached, WOOD_ART, loc, WOOD_ANCHOR, polyTopAt, CAVE_IDS, BASK_IDS, previewPlants, PLANTS, ATTACHED_PLANTS, plantGrowScale, groundSinkN, drawPlantClump, drawDetritus, drawPoops, fishAgeOf, sexLook, fishSizeFrac, BELLY_LIFT, swimStyle, drawSwimming, drawFishIllustration, drawSickMarks, drawCompGuide, ensureCanisterPosKey, MOSS_LOOK, PLANT_ART, getHeater, heatCalc, getBaskLamp, getOtherStock, joinNames, tri, SPECIES, COMPAT_LABEL, CANISTER_INTAKE_OPTS, CANISTER_OUTFLOW_OPTS, showToast
  } = SJ;

  // =========================================================================
  // 10. 2D AQUARIUM & FLOW BLUEPRINT RENDERING
  // =========================================================================
  function get2DTankBounds(canvas) {
    // full-screen HUD: lay the tank out in the room left between the status chips, the dock and an open sheet
    const fp = !canvas._fsInner && document.body.classList.contains('tank-full') && state._fsPad;
    if (fp && fp.fill) {
      const d = getTankDims(), ratio = Math.max(0.75, Math.min(3.2, d.w / Math.max(10, d.h)));
      let w = canvas.width, h = w / ratio;
      if (h < canvas.height) { h = canvas.height; w = h * ratio; }
      const overX = w - canvas.width, overY = h - canvas.height;
      fsPanStep(overX, overY, w, h, canvas.width, canvas.height);
      return { x: -overX * FS_PAN.x, y: -overY * FS_PAN.y, w, h, overX, overY };
    }
    if (fp) {
      const sc = canvas.height / Math.max(1, fp.H);
      const t = get2DTankBounds({ width: canvas.width - fp.right * sc, height: Math.max(40 * sc, canvas.height - (fp.top + fp.bot) * sc), _fsInner: true, _roomy: fp.roomy });
      t.y += fp.top * sc;
      t.x = Math.max(t.x, Math.min((canvas.width - t.w) / 2, canvas.width - fp.right * sc - t.w - 4 * sc));   // as near the middle of the screen as the side panel allows
      return t;
    }
    const dims = getTankDims();
    const wiring = state.wiringMode !== 'off';
    const full = document.body.classList.contains('tank-full') && !wiring;   // full screen trims margins (the wiring view keeps its cabinet room)
    const padX = full ? (canvas._roomy ? Math.max(6, canvas.width * 0.006) : Math.max(8, canvas.width * 0.025)) : Math.max(20, canvas.width * 0.05) + (wiring ? 12 : 0);
    const topper = state.hardscapeItems.some(it => it.id === 'tt_topper');
    const ceilingLamp = ['track', 'hanging'].includes(getLight().style);
    const baskOn = !!(state.baskLampId && state.baskLampId !== 'none');
    const padTop = (full ? (canvas._fsInner ? Math.max(6, canvas.height * 0.02) : Math.max(18, canvas.height * 0.045)) : Math.max(wiring ? 26 : 22, canvas.height * (wiring ? 0.07 : 0.09))) + (topper || ceilingLamp || baskOn ? canvas.height * (topper ? 0.24 : (ceilingLamp ? 0.16 : 0.12)) : 0);
    const padBot = full ? (canvas._fsInner ? Math.max(4, canvas.height * 0.01) : Math.max(18, canvas.height * 0.03)) : (wiring ? canvas.height * 0.36 : Math.max(18, canvas.height * 0.05)); // hint row now sits below the canvas
    const maxW = canvas.width - padX * 2;
    const maxH = canvas.height - padTop - padBot;

    const targetRatio = Math.max(0.75, Math.min(3.2, dims.w / Math.max(10, dims.h)));
    let drawW = maxW;
    let drawH = drawW / targetRatio;

    if (drawH > maxH) {
      drawH = maxH;
      drawW = drawH * targetRatio;
    }

    return {
      x: padX + (maxW - drawW) / 2,
      y: padTop + (maxH - drawH) / 2,
      w: drawW,
      h: drawH
    };
  }

  function fitCanvasToDisplay(canvas) {
    const W = Math.round(canvas.offsetWidth || canvas.getBoundingClientRect().width);   // layout size (unaffected by the full-screen turn)
    const H = Math.round(canvas.offsetHeight || canvas.getBoundingClientRect().height);
    let dpr = Math.min(3, window.devicePixelRatio || 1);
    // a phone's full screen at its own 3x density is some 3 million dots, redrawn every frame: keep within what looks sharp,
    // less on a device that is seen to fall behind (SJ.FRAME_LV). Never under 1 dot per CSS px; a saved picture gets them all
    if (canvas.id === 'aquariumCanvas' && !state._cleanCapture && dpr > 1) {
      const lv = SJ.FRAME_LV || 0, A = W * H;
      const most = lv >= 3 ? Math.max(0.65e6, A * 1.2) : (lv >= 1 ? Math.max(1e6, A * 2) : (window.matchMedia?.('(pointer: coarse)').matches ? 1.5e6 : Infinity));   // a computer starts at full sharpness
      if (A * dpr * dpr > most) dpr = Math.max(1, Math.sqrt(most / A));
    }
    const bw = Math.max(1, Math.round(W * dpr));
    const bh = Math.max(1, Math.round(H * dpr));
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }
    return { W, H, dpr };
  }

  // ---- algae look: green haze → speckles on the glass → a film along the bottom & surface → hair algae tufts
  const ALGAE_SEED = (() => { let x = 1234567; const r = () => ((x = (x * 16807) % 2147483647) / 2147483647); return Array.from({ length: 420 }, () => [r(), r(), r(), r()]); })();
  function drawAlgae(ctx, tank, hardNorm) {
    const A = state.algaeLevel;
    if (A < 3) return;
    const k = Math.min(1, A / 100);
    const waveY = tank.y + tank.h * surfNy();
    const waterH = Math.max(8, tank.y + tank.h - waveY);
    ctx.save();
    ctx.beginPath(); ctx.rect(tank.x, waveY, tank.w, waterH); ctx.clip();
    // 1) green haze on the front glass (underwater only)
    const g = ctx.createLinearGradient(0, waveY, 0, tank.y + tank.h);
    g.addColorStop(0, `rgba(96, 170, 70, ${0.05 + k * 0.16})`);
    g.addColorStop(1, `rgba(60, 128, 44, ${0.08 + k * 0.30})`);
    ctx.fillStyle = g;
    ctx.fillRect(tank.x, waveY, tank.w, waterH);
    // 2) spot algae on the glass (more toward the bottom and the lit side, underwater only)
    const nSpots = Math.round(ALGAE_SEED.length * Math.min(1, A / 70));
    for (let i = 0; i < nSpots; i++) {
      const [rx, ry, rr, ra] = ALGAE_SEED[i];
      const y = waveY + waterH * (0.04 + Math.pow(ry, 0.7) * 0.94);
      const x = tank.x + tank.w * rx;
      const r = (0.8 + rr * 2.4) * (0.6 + k * 0.9) * Math.max(1, tank.w / 520);
      ctx.fillStyle = `rgba(${ra > 0.7 ? 128 : 72}, ${ra > 0.7 ? 140 : 150}, ${ra > 0.7 ? 60 : 58}, ${0.25 + k * 0.45})`;
      ctx.beginPath(); ctx.ellipse(x, y, r, r * (0.7 + ra * 0.5), ra * 3, 0, Math.PI * 2); ctx.fill();
    }
    // 3) film along the substrate line (follows terrain) and the water surface
    const floorY = tank.y + (state._floorNy ?? 0.9) * tank.h;
    const bare = getSubstrate().id === 'bare';
    if (A > 15) {
      const band = tank.h * (0.02 + k * 0.07);
      if (!bare && terrainOn()) {
        const segs = 28;
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= segs; i++) { const u = i / segs; const y0 = floorY - terrainNy(u) * tank.h - band; if (i === 0) ctx.moveTo(tank.x, y0); else ctx.lineTo(tank.x + u * tank.w, y0); }
        for (let i = segs; i >= 0; i--) { const u = i / segs; ctx.lineTo(tank.x + u * tank.w, floorY - terrainNy(u) * tank.h + 2); }
        ctx.closePath();
        ctx.fillStyle = `rgba(70, 140, 50, ${0.14 + k * 0.24})`;
        ctx.fill();
        ctx.restore();
      } else {
        const fg = ctx.createLinearGradient(0, floorY - band, 0, floorY + 2);
        fg.addColorStop(0, 'rgba(70, 140, 50, 0)');
        fg.addColorStop(1, `rgba(70, 140, 50, ${0.25 + k * 0.4})`);
        ctx.fillStyle = fg; ctx.fillRect(tank.x, floorY - band, tank.w, band + 2);
      }
      const sg = ctx.createLinearGradient(0, waveY, 0, waveY + band);
      sg.addColorStop(0, `rgba(90, 150, 60, ${0.2 + k * 0.35})`);
      sg.addColorStop(1, 'rgba(90, 150, 60, 0)');
      ctx.fillStyle = sg; ctx.fillRect(tank.x, waveY, tank.w, band);
    }
    // 4) hair / thread algae tufts on hardscape tops and along the substrate
    if (A > 30) {
      const kk = (A - 30) / 70;
      const len = tank.h * (0.025 + kk * 0.09);
      const t = performance.now() / 1000;
      const tuft = (x, y, n, seed) => {
        ctx.strokeStyle = `rgba(110, 170, 70, ${0.55 + kk * 0.35})`;
        ctx.lineWidth = Math.max(0.8, tank.w / 600);
        for (let j = 0; j < n; j++) {
          const off = (ALGAE_SEED[(seed + j) % ALGAE_SEED.length][0] - 0.5) * len * 1.2;
          const l = len * (0.5 + ALGAE_SEED[(seed + j * 3) % ALGAE_SEED.length][1] * 0.6);
          const sway = Math.sin(t * 1.3 + seed + j) * l * 0.18;
          ctx.beginPath(); ctx.moveTo(x + off, y);
          ctx.quadraticCurveTo(x + off + sway * 0.5, y - l * 0.55, x + off + sway, y - l);
          ctx.stroke();
        }
      };
      (hardNorm || []).forEach((h, i) => {
        const hy = tank.y + h.top * tank.h + 2;
        if (hy > waveY + 4) tuft(tank.x + h.cx * tank.w, hy, 5 + Math.round(kk * 9), i * 17);
      });
      const nFloor = Math.round(4 + kk * 14);
      for (let i = 0; i < nFloor; i++) {
        const u = ALGAE_SEED[i + 200][0];
        tuft(tank.x + tank.w * u, floorY - (bare ? 0 : terrainNy(u) * tank.h) + 1, 3 + Math.round(kk * 4), i * 7 + 5);
      }
    }
    ctx.restore();
  }

  // =========================================================================
  // 🌊 NATURAL LIVE VIEW — the same tank seen as a calm, natural aquascape: sunlit water, moving light on the
  // floor, a textured substrate, depth haze on the background plants and softly shaded fish. It only changes
  // how the tank is drawn — the simulation and every animal's own look (sex, morph, growth, sickness) are the same.
  // Heavy pieces are made once and cached (caustic tile, substrate texture); a frame only moves them around.
  // =========================================================================
  // full screen shows the whole tank; 🖥️ switches to a view filled edge to edge like a screen saver (the tank is enlarged until it
  // covers the screen, what does not fit is cut off) — chosen by hand and remembered
  SJ.FS_FILL = (() => { try { return localStorage.getItem('aq_fsfill2') === '1'; } catch (_) { return false; } })();
  // where the filled view is looking (0…1 across what does not fit); it drifts slowly by itself and can be dragged
  const FS_PAN = { x: 0.5, y: 0.4, ax: 0, ay: 0, t: 0, hold: 0 };
  const fsPanPhase = () => { const ph = (p) => Math.acos(Math.max(-1, Math.min(1, 1 - 2 * p))); FS_PAN.ax = ph(FS_PAN.x); FS_PAN.ay = ph(FS_PAN.y); };
  fsPanPhase();
  // 🎥 with animals in the tank the filled view follows them instead of sweeping: the tapped animal if there is one, otherwise each
  // species in turn (the biggest group first, about 25 s each). The camera stays put while the subject is near the middle and only then
  // eases after it at a capped speed, so a darting fish does not shake the picture. No animals: the slow sweep as before.
  const FS_FOLLOW = { id: null, until: 0, sx: null, sy: null, picked: false };
  function fsFollowTarget(now) {
    const hits = state._fishHits || [];
    if (!hits.length) return null;
    let list = null, picked = false;
    if (state.selectedFishId) {
      list = state.selectedFishKey ? hits.filter(h => h.key === state.selectedFishKey) : [];
      if (!list.length) list = hits.filter(h => h.id === state.selectedFishId);
      picked = list.length > 0;
    }
    if (!list || !list.length) {
      const by = {};
      hits.forEach(h => { (by[h.id] = by[h.id] || []).push(h); });
      const ids = Object.keys(by).sort((a, b) => by[b].length - by[a].length || (a < b ? -1 : 1));
      if (!by[FS_FOLLOW.id]) { FS_FOLLOW.id = ids[0]; FS_FOLLOW.until = now + 25000; }
      else if (now > FS_FOLLOW.until) { FS_FOLLOW.id = ids[(ids.indexOf(FS_FOLLOW.id) + 1) % ids.length]; FS_FOLLOW.until = now + 25000; }
      list = by[FS_FOLLOW.id];
    }
    let x = 0, y = 0;
    list.forEach(h => { x += h.x; y += h.y; });
    return { x: x / list.length, y: y / list.length, picked };
  }
  function fsPanStep(overX, overY, w, h, cw, ch) {
    const now = performance.now(), raw = FS_PAN.t ? Math.max(0, now - FS_PAN.t) : 0, dt = Math.min(100, raw);
    FS_PAN.t = now;
    if (now < FS_PAN.hold || !dt) { FS_FOLLOW.sx = FS_FOLLOW.sy = null; FS_FOLLOW.vx = FS_FOLLOW.vy = 0; return; }
    const tg = w ? fsFollowTarget(now) : null;
    if (tg) {
      const F = FS_FOLLOW, cx = (cw / 2 + overX * FS_PAN.x) / w, cy = (ch / 2 + overY * FS_PAN.y) / h;   // where the view is looking, as a share of the tank
      const fx = (tg.x + overX * FS_PAN.x) / w, fy = (tg.y + overY * FS_PAN.y) / h, fdt = Math.min(250, raw), a = 1 - Math.exp(-fdt / (tg.picked ? 500 : 2500));   // (on a slow device the camera keeps real time, up to a quarter second a frame)
      if (F.sx == null) { F.sx = cx; F.sy = cy; }
      F.sx += (fx - F.sx) * a; F.sy += (fy - F.sy) * a; F.picked = tg.picked;
      // err in px. Inside the quiet zone the camera coasts to a stop; beyond it, it closes the rest at a capped speed (a little faster when
      // the subject is far off, e.g. after turning to another species), and the speed itself changes gradually, so it never jerks
      const ease = (err, dead, over, cur, ax) => {
        if (over <= 2) { F[ax] = 0; return cur; }
        const rest = Math.max(0, Math.abs(err) - dead), cap = (tg.picked ? 70 : 28) + Math.min(tg.picked ? 220 : 60, rest * (tg.picked ? 1.2 : 0.3));
        // by itself the camera stays calm: it drifts to where the group mostly is and lets them swim in and out of view, rather than chase a
        // quick school up and down a long tank. A tapped animal it really does keep up with
        const want = Math.sign(err) * Math.min(cap, rest * 1.2);
        const v0 = F[ax] || 0, dv = (want - v0) * (1 - Math.exp(-fdt / 600)), lim = 300 * fdt / 1000;   // and never changes faster than 300 px/s²
        F[ax] = v0 + Math.max(-lim, Math.min(lim, dv));
        const nx = Math.max(0, Math.min(1, cur + F[ax] * fdt / 1000 / over));
        if (nx === 0 || nx === 1) F[ax] = 0;
        return nx;
      };
      FS_PAN.x = ease((F.sx - cx) * w, cw * (tg.picked ? 0.08 : 0.16), overX, FS_PAN.x, 'vx');
      FS_PAN.y = ease((F.sy - cy) * h, ch * (tg.picked ? 0.10 : 0.18), overY, FS_PAN.y, 'vy');
      fsPanPhase();   // the sweep, when it resumes, carries on from here
      return;
    }
    FS_FOLLOW.sx = FS_FOLLOW.sy = null; FS_FOLLOW.vx = FS_FOLLOW.vy = 0;
    if (overX > 2) { FS_PAN.ax += dt * (Math.PI / 110000) * Math.min(1, 700 / overX + 0.3); FS_PAN.x = 0.5 - 0.5 * Math.cos(FS_PAN.ax); }
    if (overY > 2) { FS_PAN.ay += dt * (Math.PI / 90000) * Math.min(1, 700 / overY + 0.3); FS_PAN.y = 0.5 - 0.5 * Math.cos(FS_PAN.ay); }
  }
  SJ.NATURAL = (() => { try { const v = localStorage.getItem('aq_view'); return v === 'natural' || (FIRST_LOOK && v !== 'classic'); } catch (_) { return FIRST_LOOK; } })();   // on unless switched off
  const NV = { tile: null, sub: new Map(), layer: null, q: 1, ema: 0, n: 0 };
  SJ.dropLight = () => { NV.sub.clear(); NV.tile = NV.bub = NV.mot = null; };   // painted anew when next needed (see dropPaint)
  // natural view adapts to the device: when frames get slow, the costliest extra (lighting the front plants on their own layer) is dropped;
  // it comes back once there is room again. Fast / GPU-drawn canvases keep everything.
  function nvQualityTick(ms) {
    if ((SJ.FRAME_LV || 0) >= 3) { NV.q = 0; NV.n = 0; return; }   // the frames themselves come too slowly
    NV.ema = NV.n++ ? NV.ema * 0.9 + ms * 0.1 : ms;
    if (NV.n < 20) return;
    if (NV.q === 1 && NV.ema > 24) { NV.q = 0; NV.n = 0; NV.drops = (NV.drops || 0) + 1; }
    else if (NV.q === 0 && NV.ema < 9 && (NV.drops || 0) < 2) { NV.q = 1; NV.n = 0; }   // never flip back and forth for good
  }
  function nvCausticTile() {   // a seamless 256 px net of bright wavy lines, like sunlight focused by the ripples
    if (NV.tile) return NV.tile;
    const N = 256, c = document.createElement('canvas'); c.width = c.height = N;
    const g = c.getContext('2d'), img = g.createImageData(N, N), K = Math.PI * 2 / N;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = x + 9 * Math.sin(K * 2 * y) + 5 * Math.sin(K * 3 * (x + y)), v = y + 9 * Math.sin(K * 3 * x) + 5 * Math.cos(K * 2 * (x - y));
      const a = Math.sin(K * (3 * u + 2 * v)), b = Math.sin(K * (-2 * u + 3 * v)), d = Math.sin(K * (4 * u - v));
      const I = Math.pow(Math.max(0, 1 - Math.abs(a)), 4) + Math.pow(Math.max(0, 1 - Math.abs(b)), 4) + 0.5 * Math.pow(Math.max(0, 1 - Math.abs(d)), 6);
      const i = (y * N + x) * 4; img.data[i] = 225; img.data[i + 1] = 250; img.data[i + 2] = 255; img.data[i + 3] = Math.min(255, I * 120);
    }
    g.putImageData(img, 0, 0);
    return (NV.tile = c);
  }
  function nvSubstrate(sub, w, h, dpr) {   // pebbles / sand with their own light and shadow, drawn once per size
    const key = `${sub.id}|${Math.round(w)}|${Math.round(h)}|${dpr}`;
    let c = NV.sub.get(key);
    if (c) return c;
    if (NV.sub.size > 12) NV.sub.clear();
    c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * dpr)); c.height = Math.max(1, Math.ceil(h * dpr));
    const g = c.getContext('2d'); g.scale(dpr, dpr);
    const rnd = seededRandom(`nvsub|${sub.id}`);
    const fine = /sand|모래|powder|soil|aqua|흙|ソイル/i.test(`${sub.id} ${JSON.stringify(sub.name || '')}`);
    const base = sub.color || '#6b5a45', grain = sub.grain || '#a8987f';
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, shade(base, -0.28)); bg.addColorStop(0.35, base); bg.addColorStop(1, shade(base, 0.1));
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    const n = Math.min(2600, Math.round(w * h / (fine ? 5 : 11)));
    for (let i = 0; i < n; i++) {
      const x = rnd() * w, y = rnd() * h, depth = y / h;
      const r = (fine ? 0.7 + rnd() * 0.9 : 1.2 + rnd() * 2.3) * (0.7 + depth * 0.5);
      const A = hexToRgb(base), B = hexToRgb(grain), k = rnd(), C = A.map((v, j) => v + (B[j] - v) * k);
      const rgb = (f) => `rgb(${C.map(v => Math.round(f >= 0 ? v + (255 - v) * f : v * (1 + f))).join(', ')})`;
      const col = rgb(0), lit = rgb(0.22 + depth * 0.1), dark = rgb(-0.35);
      const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      gr.addColorStop(0, lit); gr.addColorStop(0.7, col); gr.addColorStop(1, dark);
      g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r * (1 + rnd() * 0.35), r * (0.7 + rnd() * 0.25), rnd() * Math.PI, 0, Math.PI * 2); g.fill();
    }
    const top = g.createLinearGradient(0, 0, 0, Math.min(h, 14)); top.addColorStop(0, 'rgba(0, 8, 18, 0.45)'); top.addColorStop(1, 'rgba(0, 8, 18, 0)');
    g.fillStyle = top; g.fillRect(0, 0, w, Math.min(h, 14));
    NV.sub.set(key, c);
    return c;
  }
  // where in the light period we are (0 = just switched on … 1 = about to switch off) → a gentle colour of the day
  function nvMood(isLit) {
    if (!isLit) return { tint: 'rgba(40, 80, 170, 0.10)', rays: 0 };
    const h = tankClock().h, t = Math.max(0, Math.min(1, (((h - SJ.PHOTO_ON) % 24) + 24) % 24 / PHOTO_LEN));
    if (t < 0.22) return { tint: 'rgba(200, 236, 255, 0.03)', rays: 0.8 };       // morning: clear and cool
    if (t > 0.72) return { tint: 'rgba(255, 186, 110, 0.05)', rays: 0.75 };      // late: warm
    return { tint: 'rgba(255, 250, 230, 0.015)', rays: 1 };                       // midday: bright
  }
  // where the light really comes from (natural view): one entry per lamp, with how wide its light is at the surface and at the floor.
  // lx/ly is the lamp itself, so shafts fan out from it; tank-mounted bars sit right on the rim and light almost straight down.
  function nvLights(tank) {
    const light = getLight(), out = [];
    if (light.id === 'off') return out;
    const sY = tank.y + tank.h * surfNy(), fY = tank.y + tank.h * 0.92, under = Math.max(1, fY - sY);
    if (light.style === 'track' || light.style === 'hanging') {
      const g = ceilingSpotGeom(tank, light), spread = tank.w / g.n * 0.55;
      g.xs.forEach(x => {
        const ly = g.lampY, slope = spread / Math.max(1, tank.y + tank.h * 0.55 - ly);
        const hwS = g.r * 0.7 + slope * Math.max(0, sY - ly);
        out.push({ x, lx: x, ly, hwS, hwF: hwS + slope * 0.75 * under, n: 2 });   // refraction narrows the cone under water
      });
    } else if (light.style === 'pendant') {
      const ly = tank.y - 6, hw0 = tank.w * 0.14, slope = 0.7;   // a hanging lamp throws a wide beam: it covers the tank it is rated for, fading softly towards the ends
      const hwS = hw0 + slope * Math.max(0, sY - ly);
      out.push({ x: tank.x + tank.w * 0.5, lx: tank.x + tank.w * 0.5, ly: ly - tank.w * 0.4, hwS, hwF: hwS + slope * 0.75 * under, n: 4 });
    } else {
      const legL = tank.x + 1, legR = tank.x + tank.w - 1, barX = legL + 2, barW = Math.max(tank.w * 0.2, legR - legL - 4);
      const hwS = (barW - 8) / 2;
      out.push({ x: barX + barW / 2, lx: barX + barW / 2, ly: tank.y - 8 - tank.w * 3, hwS, hwF: hwS + tank.w * 0.015, n: Math.max(3, Math.round(barW / (tank.w * 0.17))) });
    }
    return out;
  }
  // how much of a lamp's light reaches x (0…1); atFloor uses the wider cone at the bottom
  function nvCover(lights, x, atFloor) {
    let c = 0;
    for (const L of lights) {
      const hw = atFloor ? L.hwF : L.hwS, d = Math.abs(x - L.x) - hw;
      c = Math.max(c, d <= 0 ? 1 : Math.exp(-(d * d) / Math.pow(Math.max(8, hw * 0.35), 2)));
    }
    return c;
  }
  function nvOverlay(ctx, tank, isLit, now, A = 0.3, lights = []) {   // drawn over everything in the water: light shafts, depth, vignette, mood
    const sY = tank.y + tank.h * surfNy(), fY = tank.y + tank.h * 0.92;
    const mood = nvMood(isLit), b = isLit ? 0.35 + (state.lightBrightness / 100) * 0.65 : 0;
    ctx.save();
    if (isLit && mood.rays > 0 && lights.length && fY > sY + 4) {
      ctx.globalCompositeOperation = 'screen';
      let r = 0;
      lights.forEach(L => {
        for (let k = 0; k < L.n; k++, r++) {
          // shafts start at the water line under the lamp and fan out away from it
          const u = L.n === 1 ? 0 : (k / (L.n - 1)) * 2 - 1;
          const drift = Math.sin(now * 0.00013 + r * 1.9) * L.hwS * 0.12 + Math.sin(now * 0.0011 + r * 3.1) * tank.w * 0.006 * A;
          const x = L.x + u * L.hwS * 0.72 + drift;
          const fan = (x - L.lx) / Math.max(1, sY - L.ly) * 0.75 * (fY - sY);
          const wTop = Math.max(3, L.hwS / L.n * (0.32 + (r % 3) * 0.1)), wBot = wTop * (L.hwF / Math.max(1, L.hwS)) * 1.6;
          const a = (0.036 + 0.02 * Math.sin(now * 0.0006 + r * 2.3) + 0.014 * A * Math.sin(now * 0.004 + r * 5.7)) * b * mood.rays * (REAL_FX ? 0.5 : 1);   // kept thin: laid over everything, a strong shaft turns plants and stones milky   // softer over photos, which would look washed out
          const gr = ctx.createLinearGradient(0, sY, 0, fY);
          gr.addColorStop(0, `rgba(210, 245, 255, ${a.toFixed(3)})`); gr.addColorStop(0.6, `rgba(170, 225, 245, ${(a * 0.45).toFixed(3)})`); gr.addColorStop(1, 'rgba(170, 225, 245, 0)');
          ctx.fillStyle = gr;
          ctx.beginPath(); ctx.moveTo(x - wTop, sY); ctx.lineTo(x + wTop, sY);
          ctx.lineTo(x + fan + wBot, fY); ctx.lineTo(x + fan - wBot, fY); ctx.closePath(); ctx.fill();
        }
      });
      ctx.globalCompositeOperation = 'source-over';
      // bright band just under the surface — only below the lamps
      const bh = tank.h * 0.16;
      lights.forEach(L => {
        ctx.save();
        ctx.translate(L.x, sY); ctx.scale(1, bh / Math.max(1, L.hwS * 1.25));
        const R = L.hwS * 1.25, sg = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
        sg.addColorStop(0, `rgba(190, 240, 255, ${(0.05 * b).toFixed(3)})`); sg.addColorStop(0.7, `rgba(190, 240, 255, ${(0.025 * b).toFixed(3)})`); sg.addColorStop(1, 'rgba(190, 240, 255, 0)');
        ctx.fillStyle = sg; ctx.fillRect(-R, 0, R * 2, R);
        ctx.restore();
      });
    }
    ctx.fillStyle = mood.tint; ctx.fillRect(tank.x, tank.y, tank.w, tank.h);
    const cx = tank.x + tank.w / 2, cy = tank.y + tank.h * 0.45, R = Math.hypot(tank.w, tank.h) * 0.62;
    const vg = ctx.createRadialGradient(cx, cy, R * 0.45, cx, cy, R);
    vg.addColorStop(0, 'rgba(0, 10, 24, 0)'); vg.addColorStop(1, `rgba(0, 10, 24, ${isLit ? 0.34 : 0.45})`);
    ctx.fillStyle = vg; ctx.fillRect(tank.x, tank.y, tank.w, tank.h);
    ctx.restore();
  }
  // moving light on the floor: two nets sliding past each other, drawn on their own layer and kept to where the lamps reach
  function nvCaustics(ctx, tank, y0, y1, alpha, now, A = 0.3, lights = null) {
    if (alpha <= 0.002 || y1 <= y0) return;
    const m = ctx.getTransform(), dpr = Math.min(3, Math.max(1, Math.hypot(m.a, m.b)));
    const L = NV.cl || (NV.cl = document.createElement('canvas'));
    const W = Math.max(1, Math.ceil(tank.w * dpr)), H = Math.max(1, Math.ceil((y1 - y0) * dpr));
    if (L.width !== W) L.width = W;
    if (L.height !== H) L.height = H;
    const c = L.getContext('2d');
    const pat = c.createPattern(nvCausticTile(), 'repeat');
    if (!pat || !pat.setTransform) return;
    c.setTransform(dpr, 0, 0, dpr, -tank.x * dpr, -y0 * dpr);
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    c.clearRect(tank.x, y0, tank.w, y1 - y0);
    c.globalCompositeOperation = 'lighter';
    const sc = Math.max(0.45, tank.w / 900);
    [[1, 0.018, 0.011], [1.37, -0.013, 0.016]].forEach(([k, vx, vy], i) => {
      const wob = Math.sin(now * 0.0017 + i * 2) * 0.05 * A;   // a choppier surface bends the light net more
      pat.setTransform(new DOMMatrix().translateSelf(tank.x + now * vx, y0 + now * vy).skewXSelf(wob * 40).scaleSelf(sc * k * (1 + wob), sc * k * 0.55 * (1 - wob)));
      c.globalAlpha = alpha * (i ? 0.7 : 1);
      c.fillStyle = pat; c.fillRect(tank.x, y0, tank.w, y1 - y0);
    });
    if (lights) {   // fade out where no lamp shines (a little scattered light stays)
      c.globalCompositeOperation = 'destination-in'; c.globalAlpha = 1;
      const g = c.createLinearGradient(tank.x, 0, tank.x + tank.w, 0);
      for (let i = 0; i <= 32; i++) g.addColorStop(i / 32, `rgba(0, 0, 0, ${Math.max(0.06, nvCover(lights, tank.x + tank.w * i / 32, true)).toFixed(3)})`);
      c.fillStyle = g; c.fillRect(tank.x, y0, tank.w, y1 - y0);
    }
    c.globalCompositeOperation = 'source-over';
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(L, tank.x, y0, tank.w, y1 - y0);
    ctx.restore();
  }

  // ---- natural view, step 3: bubbles, currents, stone shading, plant light ----
  // a bubble: see-through middle, bright rim, a highlight from above (one cached sprite, scaled)
  function nvBubbleSprite() {
    if (NV.bub) return NV.bub;
    const c = document.createElement('canvas'), S = 32; c.width = c.height = S;
    const g = c.getContext('2d'), r = S / 2 - 1;
    const body = g.createRadialGradient(S / 2, S / 2, r * 0.2, S / 2, S / 2, r);
    body.addColorStop(0, 'rgba(220, 245, 255, 0.06)'); body.addColorStop(0.75, 'rgba(220, 245, 255, 0.22)'); body.addColorStop(1, 'rgba(240, 252, 255, 0.85)');
    g.fillStyle = body; g.beginPath(); g.arc(S / 2, S / 2, r, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255, 255, 255, 0.95)'; g.beginPath(); g.ellipse(S * 0.38, S * 0.33, r * 0.28, r * 0.17, -0.6, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255, 255, 255, 0.45)'; g.beginPath(); g.arc(S * 0.64, S * 0.7, r * 0.1, 0, Math.PI * 2); g.fill();
    return (NV.bub = c);
  }
  function nvBubble(ctx, x, y, r, a = 1) {
    const R = Math.max(0.9, r * 1.15);
    ctx.globalAlpha = Math.max(0, Math.min(1, a));
    ctx.drawImage(nvBubbleSprite(), x - R, y - R, R * 2, R * 2);
    ctx.globalAlpha = 1;
  }
  // a soft speckle tile (mottling of stone and leaves)
  function nvMottleTile() {
    if (NV.mot) return NV.mot;
    const c = document.createElement('canvas'), S = 96; c.width = c.height = S;
    const g = c.getContext('2d');
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 240; i++) {
      const x = rnd() * S, y = rnd() * S, r = 0.6 + rnd() * 2.4, lt = rnd() < 0.5;
      for (const [dx, dy] of [[0, 0], [S, 0], [-S, 0], [0, S], [0, -S]]) {
        g.fillStyle = lt ? `rgba(255, 255, 240, ${(0.05 + rnd() * 0.12).toFixed(3)})` : `rgba(0, 12, 20, ${(0.06 + rnd() * 0.14).toFixed(3)})`;
        g.beginPath(); g.arc(x + dx, y + dy, r, 0, Math.PI * 2); g.fill();
      }
    }
    return (NV.mot = c);
  }
  // stone and wood under water: lit from above, shaded low down where light hardly reaches, a faint surface texture
  // natural view: colours a little deeper than the classic view (plants, stones, wood), instead of a pale wash over them
  const NV_RICH = 'saturate(1.5) contrast(1.12)';
  const NV_RICH_OK = (() => { try { const g = document.createElement('canvas').getContext('2d'); g.filter = NV_RICH; return g.filter === NV_RICH; } catch (_) { return false; } })();
  function nvRichCanvas(c) {   // once, when a piece is cached
    if (!NV_RICH_OK) return;
    const t = document.createElement('canvas'); t.width = c.width; t.height = c.height;
    const g = t.getContext('2d'); g.filter = NV_RICH; g.drawImage(c, 0, 0);
    const cx = c.getContext('2d'); cx.save(); cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'copy'; cx.drawImage(t, 0, 0); cx.restore();
    t.width = t.height = 1;
  }
  function nvShadeHardscape(cx, w, h) {
    cx.save();
    cx.globalCompositeOperation = 'source-atop';
    const vg = cx.createLinearGradient(0, -h * 0.55, 0, h * 0.5);
    vg.addColorStop(0, 'rgba(255, 246, 220, 0.10)'); vg.addColorStop(0.35, 'rgba(255, 246, 220, 0.02)'); vg.addColorStop(0.7, 'rgba(0, 14, 26, 0.12)'); vg.addColorStop(1, 'rgba(0, 10, 20, 0.42)');
    cx.fillStyle = vg; cx.fillRect(-w, -h, w * 2, h * 2);
    const hg = cx.createLinearGradient(-w * 0.5, 0, w * 0.5, 0);
    hg.addColorStop(0, 'rgba(255, 250, 235, 0.08)'); hg.addColorStop(0.55, 'rgba(0, 0, 0, 0)'); hg.addColorStop(1, 'rgba(0, 12, 24, 0.22)');
    cx.fillStyle = hg; cx.fillRect(-w, -h, w * 2, h * 2);
    const pat = cx.createPattern(nvMottleTile(), 'repeat');
    if (pat) { cx.globalAlpha = 0.45; cx.fillStyle = pat; cx.fillRect(-w, -h, w * 2, h * 2); }
    cx.restore();
  }
  // soft contact shadow where a piece meets the floor
  function nvContactShadow(ctx, x, y, w, isLit) {
    const rx = w * 0.5, ry = Math.max(3, w * 0.07);
    ctx.save();
    ctx.translate(x, y); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, `rgba(0, 8, 16, ${isLit ? 0.38 : 0.25})`); g.addColorStop(1, 'rgba(0, 8, 16, 0)');
    ctx.fillStyle = g; ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
    ctx.restore();
  }
  // filter outlets under the surface: soft ribbons of moving water with drifting motes
  function nvCurrents(ctx, tank, src, now) {
    const t = now * 0.001;
    ctx.save();
    ctx.beginPath(); ctx.rect(tank.x, tank.y, tank.w, tank.h); ctx.clip();
    ctx.lineCap = 'round';
    src.forEach((q, qi) => {
      if (q.kind !== 'push' || q.y == null || !q.dir) return;
      const len = tank.w * (0.22 + 0.25 * Math.min(1, q.s)), x0 = q.x - q.dir * 14;
      for (let k = 0; k < 5; k++) {
        const off = (k - 2) * 4.5, amp = 3 + k * 0.8, ph = t * (1.6 + q.s) + k * 1.3 + qi;
        const g = ctx.createLinearGradient(x0, 0, x0 + q.dir * len, 0);
        g.addColorStop(0, `rgba(210, 240, 255, ${(0.13 * Math.min(1, q.s + 0.3)).toFixed(3)})`); g.addColorStop(1, 'rgba(210, 240, 255, 0)');
        ctx.strokeStyle = g; ctx.lineWidth = 2.2 + (k % 2) * 1.6;
        ctx.beginPath();
        for (let i = 0; i <= 24; i++) {
          const u = i / 24, x = x0 + q.dir * len * u, y = q.y + off * (1 + u * 2.2) + Math.sin(u * 7 - ph) * amp * u + u * u * 10;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(235, 248, 255, 0.55)';
      for (let m = 0; m < 14; m++) {
        const u = (t * (0.25 + q.s * 0.35) + m / 14 + Math.sin(m * 9.7) * 0.05) % 1;
        const x = x0 + q.dir * len * u, y = q.y + Math.sin(m * 4.1) * 9 * (1 + u * 2) + Math.sin(u * 7 - t * 2 + m) * 3 + u * u * 10;
        ctx.globalAlpha = (1 - u) * 0.9;
        ctx.beginPath(); ctx.arc(x, y, 0.7 + (m % 3) * 0.35, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
    ctx.restore();
  }
  // a lighting pass over a layer of plants: brighter near the top and under the lamps, darker low down; a fine leaf mottling
  function nvLightLayer(L2, W, H, tank, dprM, isLit, lights) {
    // the lighting is baked once into a tank-sized overlay (gradients + mottling) and laid on with a single draw
    const sig = `${Math.round(tank.w)}x${Math.round(tank.h)}|${isLit ? 'L2' : 0}|${(isLit && lights ? lights : []).map(l => `${Math.round(l.x - tank.x)},${Math.round(l.hwF)}`).join(';')}`;
    if (!NV.lo || NV.lo.sig !== sig) {
      const c = NV.lo && NV.lo.c || document.createElement('canvas');
      c.width = Math.max(1, Math.round(tank.w)); c.height = Math.max(1, Math.round(tank.h));
      const g = c.getContext('2d');
      g.clearRect(0, 0, c.width, c.height);
      const vg = g.createLinearGradient(0, 0, 0, c.height);
      if (isLit) { vg.addColorStop(0, 'rgba(255, 244, 190, 0.03)'); vg.addColorStop(0.45, 'rgba(255, 244, 190, 0)'); vg.addColorStop(1, 'rgba(0, 18, 28, 0.26)'); }
      else { vg.addColorStop(0, 'rgba(120, 160, 230, 0.06)'); vg.addColorStop(1, 'rgba(0, 8, 20, 0.30)'); }
      g.fillStyle = vg; g.fillRect(0, 0, c.width, c.height);
      if (isLit && lights && lights.length) {
        const hg = g.createLinearGradient(0, 0, c.width, 0);
        for (let i = 0; i <= 24; i++) hg.addColorStop(i / 24, `rgba(0, 14, 26, ${(0.28 * (1 - nvCover(lights, tank.x + tank.w * i / 24, true))).toFixed(3)})`);
        g.fillStyle = hg; g.fillRect(0, 0, c.width, c.height);
      }
      const pat = g.createPattern(nvMottleTile(), 'repeat');
      if (pat) { g.globalAlpha = 0.3; g.fillStyle = pat; g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1; }
      NV.lo = { sig, c };
    }
    L2.save(); L2.setTransform(dprM); L2.globalCompositeOperation = 'source-atop';
    L2.drawImage(NV.lo.c, tank.x, tank.y, tank.w, tank.h);
    L2.restore();
  }

  // 🌊 surface agitation (natural view only — reads the setup, never changes it)
  // sources: where equipment stirs the surface (x in px, s ≈ 0…1.5, kind)
  function nvSurfSources(tank) {
    const out = [], fl = Math.max(0.25, state.computed.clogF ?? 1), wY = tank.y + tank.h * surfNy();
    state.selectedFilterIds.forEach(fid => {
      const f = FILTERS.find(x => x.id === fid);
      if (!f) return;
      if (f.type === 'canister') {
        const pos = state.filterPositions[fid] || { intake: 'left_back', outflow: 'left_to_right' };
        const { outX } = canisterPipeX(tank, pos);
        const dir = outX < tank.x + tank.w / 2 ? 1 : -1;
        const ny = Math.min(tank.y + tank.h * (state._floorNy ?? 0.9) - 16, tank.y + tank.h * (CANISTER_OUT_NY[pos.h] || 0.14));
        const above = ny < wY - 4;
        const hitX = outX + dir * 9 + (10 + 26 * fl) * dir * Math.sqrt(Math.max(4, wY - ny - 2) / 30);   // where the jet lands (same arc as drawFiltersIn2D)
        out.push({ x: above ? hitX : outX + dir * 22, y: above ? null : ny + 2, s: (above ? 1.1 : 0.7) * fl, kind: above ? 'splash' : 'push', dir });
      } else if (f.type === 'hob') out.push({ x: hobXOf(tank, fid) - 6, s: 0.9 * fl, kind: 'splash', dir: 0 });
      else if (f.type === 'sponge') out.push({ x: spongeXOf(tank, fid), s: 0.45, kind: 'bubble', dir: 0 });
      else if (f.type === 'internal') {
        const ix = internalXOf(tank, fid), dir = ix < tank.x + tank.w * 0.5 ? 1 : -1;
        const ihKey = state.filterPositions['internal_h_' + fid] || state.filterPositions.internal_h;
        const iy = Math.max(wY + 6, Math.min(tank.y + tank.h * (state._floorNy ?? 0.9) - 56, tank.y + tank.h * ((CANISTER_OUT_NY[ihKey] || 0.14) + 0.02)));
        out.push({ x: (dir > 0 ? ix + 40 : ix - 26), y: iy + 6, s: 0.4 * fl, kind: 'push', dir });
      } else if (f.type === 'overhead') out.push({ x: (state.filterPositions.overhead_outflow === 'left' ? tank.x + tank.w * 0.2 : tank.x + tank.w * 0.6) + 18, s: 0.8 * fl, kind: 'splash', dir: 0 });
      else if (f.type === 'sump') {
        const inR = state.filterPositions.sump_intake === 'right', outR = state.filterPositions.sump_outflow !== 'left';
        const bw = Math.max(14, Math.min(26, tank.w * 0.05));
        const comb = Math.max(tank.y + 6, wY + 2);
        const ry = Math.min(Math.max(comb + 8, tank.y + tank.h * (state._floorNy ?? 0.9) - 18), Math.max(comb + 8, wY + Math.max(8, tank.h * 0.05)) + tank.h * ({ mid: 0.24, low: 0.48 }[state.filterPositions.sump_h] || 0));
        out.push({ x: inR ? tank.x + tank.w - bw - 14 : tank.x + bw + 14, s: 0.35, kind: 'skim', dir: inR ? 1 : -1 });
        out.push({ x: outR ? tank.x + tank.w - bw - 40 : tank.x + bw + 40, y: ry, s: 0.6 * fl, kind: 'push', dir: outR ? -1 : 1 });
      }
    });
    const ap = getAirPump();
    if (ap.id !== 'none') {
      const st = Math.max(0.3, Math.min(2, ap.ratedL / Math.max(5, state.computed.netL)));
      const bl = airBarLen(tank, ap);
      airStoneXs(tank, ap).forEach(x => {
        if (!bl) { out.push({ x, s: Math.min(1.3, 0.35 + st * 0.4), kind: 'bubble', dir: 0 }); return; }
        for (let k = -1; k <= 1; k++) out.push({ x: x + k * bl * 0.33, s: Math.min(1, 0.25 + st * 0.3), kind: 'bubble', dir: 0 });
      });
    }
    const co2FlowSrc = state.co2Mode === 'diy' || (state.co2Mode === 'pressurized' && state.computed?.isLightActuallyOn);
    if (co2FlowSrc) out.push({ x: tank.x + tank.w - 16, s: 0.08, kind: 'bubble', dir: 0 });
    return out;
  }
  // overall agitation 0…~1.5: turnover, circulation pump and air
  function nvAgitation() {
    const to = state.computed.turnover || 0;
    const wv = getWavePump().id !== 'none' ? waveStrength() : 0;
    const air = getAirPump().id !== 'none' ? 0.12 : 0;
    return Math.max(0.05, Math.min(1.5, Math.min(0.75, to / 16) + wv * 0.55 + air));
  }
  // the surface line itself: layered swell + local chop over each source, under-surface reflection, glints and foam
  function nvSurface(ctx, tank, waveY, isLit, now, A, src, lights = null) {
    const t = now * 0.001, step = 4, xs = [], ys = [];
    const wv = state._wave;
    const amp = 1.1 + A * 2.6, sp = 1 + A * 0.9;
    for (let x = tank.x; x <= tank.x + tank.w + 0.1; x += step) {
      let y = Math.sin(x * 0.031 + t * 1.9 * sp) * amp * 0.55 + Math.sin(x * 0.083 - t * 2.7 * sp) * amp * 0.3 + Math.sin(x * 0.17 + t * 4.3 * sp) * amp * 0.15 * A;
      for (const q of src) {
        const d = (x - q.x) / (tank.w * (q.kind === 'push' ? 0.12 : 0.06));
        if (d * d > 9) continue;
        const g = Math.exp(-d * d), k = q.kind === 'splash' ? 1 : q.kind === 'bubble' ? 0.8 : 0.55;
        y += g * q.s * k * (Math.sin(x * 0.35 + t * 11) * 2.2 + Math.sin(x * 0.61 - t * 15 + q.x) * 1.4) - g * q.s * (q.kind === 'bubble' ? 2.2 : 0.8);
      }
      if (wv && wv.S) {     // a circulation pump aimed at the surface heaves it
        const f = flowAt((x - tank.x) / tank.w, surfNy() + 0.03);
        if (f.s > 0.01) y += f.s * (Math.sin(x * 0.12 - t * 7) * 3.2 + Math.sin(x * 0.27 + t * 9) * 1.6);
      }
      xs.push(x); ys.push(waveY + y);
    }
    const n = xs.length, b = isLit ? 0.35 + (state.lightBrightness / 100) * 0.65 : 0.18;
    ctx.save();
    // under-surface reflection: a bright skin that follows the waves and fades a little way down
    const dep = 9 + A * 6;
    const rg = ctx.createLinearGradient(0, waveY - 4, 0, waveY + dep);
    rg.addColorStop(0, `rgba(210, 244, 255, ${(0.30 * b).toFixed(3)})`); rg.addColorStop(1, 'rgba(210, 244, 255, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.moveTo(xs[0], ys[0]);
    for (let i = 1; i < n; i++) ctx.lineTo(xs[i], ys[i]);
    for (let i = n - 1; i >= 0; i--) ctx.lineTo(xs[i], ys[i] + dep + Math.sin(xs[i] * 0.05 + t * 2) * 2);
    ctx.closePath(); ctx.fill();
    // ripple bands mirrored just under the skin (moving light stripes)
    ctx.strokeStyle = `rgba(225, 248, 255, ${(0.10 + 0.08 * A) * b})`; ctx.lineWidth = 1;
    for (let r = 1; r <= 2; r++) {
      ctx.beginPath();
      for (let i = 0; i < n; i++) { const yy = ys[i] + r * (3.5 + A * 1.5) + Math.sin(xs[i] * (0.06 + r * 0.03) - t * (2 + r) * sp) * (1 + A); i ? ctx.lineTo(xs[i], yy) : ctx.moveTo(xs[i], yy); }
      ctx.stroke();
    }
    // the water line: a soft dark edge with a bright lip on top
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(8, 60, 100, 0.35)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); for (let i = 0; i < n; i++) i ? ctx.lineTo(xs[i], ys[i] + 1) : ctx.moveTo(xs[i], ys[i] + 1); ctx.stroke();
    ctx.strokeStyle = `rgba(200, 240, 255, ${0.55 + 0.3 * b})`; ctx.lineWidth = 1.3;
    ctx.beginPath(); for (let i = 0; i < n; i++) i ? ctx.lineTo(xs[i], ys[i]) : ctx.moveTo(xs[i], ys[i]); ctx.stroke();
    // glints on the crests: more and livelier with more agitation
    if (b > 0.2) {
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.35 + 0.4 * b).toFixed(3)})`;
      for (let i = 2; i < n - 2; i++) {
        if (!(ys[i] <= ys[i - 1] && ys[i] <= ys[i + 1])) continue;
        const fl = Math.sin(t * (3 + A * 4) + i * 2.17);
        if (fl < 0.55 - A * 0.25) continue;
        const w = 2 + fl * (2.5 + A * 2), cv = lights ? nvCover(lights, xs[i], false) : 1;
        if (cv < 0.08) continue;
        ctx.globalAlpha = Math.min(1, (fl - 0.3) * 1.6) * cv;
        ctx.fillRect(xs[i] - w / 2, ys[i] - 0.6, w, 1.2);
      }
      ctx.globalAlpha = 1;
    }
    // foam and micro bubbles where the surface is broken
    for (const q of src) {
      if (q.s < 0.2 || q.kind === 'skim') continue;
      const N = Math.round(3 + q.s * (q.kind === 'push' ? 4 : 8)), spread = tank.w * (q.kind === 'push' ? 0.08 : 0.04);
      for (let k = 0; k < N; k++) {
        const ph = (t * (0.35 + q.s * 0.3) + k / N) % 1;
        const ox = (Math.sin(k * 12.99 + q.x) * 0.5 + (q.dir ? q.dir * ph * 0.8 : 0)) * spread;
        const i = Math.max(0, Math.min(n - 1, Math.round((q.x + ox - tank.x) / step)));
        const r = (0.7 + (1 - ph) * 1.3) * (0.7 + q.s * 0.4);
        ctx.fillStyle = `rgba(240, 250, 255, ${((1 - ph) * (0.35 + 0.3 * b)).toFixed(3)})`;
        ctx.beginPath(); ctx.ellipse(q.x + ox, ys[i] + 1 + Math.sin(k + t * 3) * 0.8, r * 1.5, r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.restore();
    return { xs, ys };
  }

  function drawAquarium2DScene() {
    if (state.tankCollapsed) return;
    const canvas = document.getElementById('aquariumCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    // Hi-DPI: backing store = CSS size × devicePixelRatio, drawing stays in CSS px
    const { W, H, dpr } = fitCanvasToDisplay(canvas);
    // skip frames while the collapse/expand animation leaves the canvas too small to lay out
    if (W < 80 || H < 80) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const view = { width: W, height: H };

    ctx.clearRect(0, 0, W, H);

    ctx.save();
    const cx = W / 2;
    const cy = H / 2;
    const pn = SJ.stagePan(W, H);
    ctx.translate(cx + pn.x, cy + pn.y);
    ctx.scale(state.zoom, state.zoom);
    ctx.translate(-cx, -cy);

    const tank = get2DTankBounds(view);
    const sub = getSubstrate();
    const light = getLight();
    const isLit = SJ.tankShownLit ? SJ.tankShownLit() : state.computed.isLightActuallyOn;
    if (SJ._cap3d) SJ._cap3dTank = { x: tank.x, y: tank.y, w: tank.w, h: tank.h };   // 🧊 3D view: one-off capture of where each piece sits

    const waterGrad = ctx.createLinearGradient(0, tank.y, 0, tank.y + tank.h);
    const nvNow = performance.now();
    let nvAg = 0.3, nvT = nvNow, nvL = [];
    if (SJ.NATURAL) {   // the light moves faster when the surface is rougher (phase accumulates, so a change never jumps)
      nvAg = nvAgitation(); nvL = isLit ? nvLights(tank) : [];
      const dt = NV.lastNow ? Math.min(100, Math.max(0, nvNow - NV.lastNow)) : 0;
      NV.lastNow = nvNow; NV.t = (NV.t || nvNow) + dt * (0.7 + nvAg * 0.9); nvT = NV.t;
    }
    if (SJ.NATURAL && isLit) {   // sunlit water: clear turquoise at the top, deep blue-green below
      const b = 0.4 + (state.lightBrightness / 100) * 0.6, c = (r, g, bl, a) => `rgba(${Math.round(r * b)}, ${Math.round(g * b)}, ${Math.round(bl * b)}, ${a})`;
      waterGrad.addColorStop(0, c(70, 196, 238, 0.95)); waterGrad.addColorStop(0.2, c(22, 138, 210, 0.95));
      waterGrad.addColorStop(0.62, c(8, 80, 156, 0.96)); waterGrad.addColorStop(1, c(3, 40, 92, 0.97));
    } else if (SJ.NATURAL) {   // lights off: moonlit
      waterGrad.addColorStop(0, '#0a1d3a'); waterGrad.addColorStop(1, '#030916');
    } else if (isLit) {
      const b = 0.35 + (state.lightBrightness / 100) * 0.65;
      waterGrad.addColorStop(0, `rgba(${Math.round(18 * b)}, ${Math.round(135 * b)}, ${Math.round(168 * b)}, 0.80)`);
      waterGrad.addColorStop(0.55, `rgba(${Math.round(9 * b)}, ${Math.round(68 * b)}, ${Math.round(106 * b)}, 0.88)`);
      waterGrad.addColorStop(1, '#041326');
    } else {
      waterGrad.addColorStop(0, '#07152b');
      waterGrad.addColorStop(1, '#020612');
    }
    ctx.fillStyle = waterGrad;
    ctx.fillRect(tank.x, tank.y, tank.w, tank.h);
    const bgIm = REAL_FX ? realImg(REAL_BG) : null;
    if (bgIm) ctx.drawImage(bgIm, tank.x, tank.y, tank.w, tank.h);
    const roomLit = isLit && !state.computed.isLightActuallyOn;   // no lamp chosen yet: plain daylight from the room while the tank is being set up
    if (roomLit && bgIm) {
      const rg = ctx.createLinearGradient(0, tank.y, 0, tank.y + tank.h);
      rg.addColorStop(0, 'rgba(150, 212, 230, 0.5)'); rg.addColorStop(1, 'rgba(110, 176, 200, 0.3)');
      ctx.fillStyle = rg; ctx.fillRect(tank.x, tank.y, tank.w, tank.h);
    }
    const tan = tanninLevel();   // leaf litter, alder cones and pods stain the water tea-brown
    if (tan > 0) { ctx.fillStyle = `rgba(${isLit ? '168, 104, 28' : '70, 42, 10'}, ${(0.34 * tan).toFixed(3)})`; ctx.fillRect(tank.x, tank.y, tank.w, tank.h); }   // photo water behind everything (dimmed for the dark / a low lamp at the end, with the fish)

    if (light.id !== 'off') {
      // the light's legs stand on the tank ends; next to a basking topper they stand on the rim beside it
      const legL = tank.x + 1, legR = tank.x + tank.w - 1;   // brackets on both tank ends (a basking topper sits over the light)
      const inset = 2;
      const barX = legL + inset;
      const barW = Math.max(tank.w * 0.2, legR - legL - inset * 2);
      if (light.style === 'track' || light.style === 'hanging') {
        drawCeilingLights(ctx, tank, light, isLit);
      } else if (light.style === 'pendant') {
        // Hanging / cantilever lamp fixture
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(tank.x + tank.w * 0.5, tank.y - 18);
        ctx.lineTo(tank.x + tank.w * 0.5, tank.y - 10);
        ctx.stroke();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.roundRect(tank.x + tank.w * 0.34, tank.y - 12, tank.w * 0.32, 7, 3);
        ctx.fill();
        if (isLit) {
          ctx.save();
          ctx.shadowColor = light.color;
          ctx.shadowBlur = 14;
          ctx.fillStyle = light.color;
          ctx.fillRect(tank.x + tank.w * 0.36, tank.y - 6, tank.w * 0.28, 2.5);
          ctx.restore();
        }
      } else if (light.style === 'dual') {
        // Dual high-output light bars
        [-3, 3].forEach((offsetY, idx) => {
          ctx.fillStyle = idx === 0 ? '#1e293b' : '#334155';
          ctx.fillRect(barX, tank.y - 13 + offsetY, barW, 5);
        });
        if (isLit) {
          ctx.save();
          ctx.shadowColor = light.color;
          ctx.shadowBlur = 15;
          ctx.fillStyle = light.color;
          ctx.fillRect(barX + 4, tank.y - 6, barW - 8, 3);
          ctx.restore();
        }
      } else {
        ctx.strokeStyle = light.style === 'slim' ? '#94a3b8' : '#64748b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        // end brackets resting on the rim and hooking over the glass
        const hook = (x, out) => { ctx.moveTo(x, tank.y - 8); ctx.lineTo(x, tank.y - 1); ctx.lineTo(x + out * 4, tank.y - 1); ctx.lineTo(x + out * 4, tank.y + 5); };
        hook(legL, -1);
        hook(legR, 1);
        ctx.stroke();

        ctx.fillStyle = light.style === 'slim' ? '#0f172a' : '#1e293b';
        ctx.fillRect(barX, tank.y - 12, barW, light.style === 'slim' ? 5 : 6);
        if (isLit) {
          ctx.save();
          ctx.shadowColor = light.color;
          ctx.shadowBlur = light.style === 'wrgb' ? 14 : 9;
          ctx.fillStyle = light.color;
          ctx.fillRect(barX + 4, tank.y - 7, barW - 8, 2.5);
          ctx.restore();
        }
      }
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(tank.x, tank.y, tank.w, tank.h);
    ctx.clip();

    if (isLit && !SJ.NATURAL) {
      const rayAlpha = 0.03 + (state.lightBrightness / 100) * 0.055;
      for (let r = 0; r < 4; r++) {
        const rx = tank.x + tank.w * (0.20 + r * 0.20);
        const rayGrad = ctx.createLinearGradient(rx, tank.y, rx + 22, tank.y + tank.h * 0.85);
        rayGrad.addColorStop(0, `rgba(186, 230, 253, ${rayAlpha})`);
        rayGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(rx - 16, tank.y);
        ctx.lineTo(rx + 16, tank.y);
        ctx.lineTo(rx + 50, tank.y + tank.h * 0.88);
        ctx.lineTo(rx - 28, tank.y + tank.h * 0.88);
        ctx.closePath();
        ctx.fill();
      }
    }

    if (state.showGrid && !state._cleanCapture) {
      ctx.strokeStyle = SJ.NATURAL ? 'rgba(186, 230, 253, 0.14)' : 'rgba(148, 163, 184, 0.10)';
      ctx.lineWidth = 1;
      for (let gx = 1; gx < 6; gx++) {
        const px = tank.x + (tank.w / 6) * gx;
        ctx.beginPath();
        ctx.moveTo(px, tank.y);
        ctx.lineTo(px, tank.y + tank.h);
        ctx.stroke();
      }
      for (let gy = 1; gy < 4; gy++) {
        const py = tank.y + (tank.h / 4) * gy;
        ctx.beginPath();
        ctx.moveTo(tank.x, py);
        ctx.lineTo(tank.x + tank.w, py);
        ctx.stroke();
      }
    }

    const waveY = tank.y + tank.h * surfNy();
    if (surfNy() > 0.1) {   // empty space above a lowered water line
      const ag = ctx.createLinearGradient(0, tank.y, 0, waveY);
      ag.addColorStop(0, 'rgba(4, 9, 20, 0.62)'); ag.addColorStop(1, 'rgba(10, 20, 36, 0.5)');
      ctx.fillStyle = ag; ctx.fillRect(tank.x, tank.y, tank.w, waveY - tank.y);
    }
    if (SJ.NATURAL) {
      const sf = nvSurface(ctx, tank, waveY, isLit, nvNow, nvAg, nvSurfSources(tank), nvL);
      if (window.__dbgSurf) window.__dbgSurf.push({ A: nvAg, ys: sf.ys.slice() });
    } else {
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = tank.x; x <= tank.x + tank.w; x += 10) {
      const wy = waveY + Math.sin(x * 0.045 + performance.now() * 0.0032) * 2;
      if (x === tank.x) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
    }

    drawFiltersIn2D(ctx, tank);
    if (SJ.NATURAL) nvCurrents(ctx, tank, nvSurfSources(tank), nvNow);

    let subPaint = null, subHpx = 0;   // subPaint(ctx, x0, y0, x1, y1): the substrate's surface texture in a box (heaped around stones)
    if (sub.id !== 'bare') {
      const tankHcm = Math.max(15, getTankDims().h || 36);
      const subH = Math.min(tank.h * 0.28, Math.max(10, (state.substrateDepthCm / tankHcm) * tank.h));
      const subY = tank.y + tank.h - subH;
      state._floorNy = (subY - tank.y) / tank.h + 0.008;
      subHpx = subH;
      // a shaped floor (mound / terrace): the band grows up to the highest point and is cut along the ground line
      const terr = terrainOn(), tN = 64;
      const tops = terr ? Array.from({ length: tN + 1 }, (_, i) => subY - terrainNy(i / tN) * tank.h) : null;
      const raise = terr ? Math.max(0, ...tops.map(y => subY - y)) : 0;
      const subY2 = subY - raise, subH2 = subH + raise;
      if (terr) {
        ctx.save(); ctx.beginPath(); ctx.moveTo(tank.x, tank.y + tank.h);
        tops.forEach((y, i) => ctx.lineTo(tank.x + tank.w * i / tN, y));
        ctx.lineTo(tank.x + tank.w, tank.y + tank.h); ctx.closePath(); ctx.clip();
      }
      const subIm = REAL_FX && REAL_SUB[sub.id] ? realImg(REAL_SUB[sub.id]) : null;
      if (subIm) {   // photo sand, repeated sideways; its grainy top edge rises a little above the floor line
        const th = subH * 1.12, tw = th * subIm.naturalWidth / subIm.naturalHeight, IW = subIm.naturalWidth, IH = subIm.naturalHeight;
        ctx.save();
        const clipTop = Math.max(tank.y, subY2 - subH * 0.18);
        ctx.beginPath(); ctx.rect(tank.x, clipTop, tank.w, tank.y + tank.h - clipTop); ctx.clip();
        if (terr && raise > 2) {
          // Fill mound interior smoothly using middle-band alternating horizontal flips so sloped hills show zero seam stripes
          const bandH = th * 0.62;
          let row = 0;
          for (let yb = tank.y + tank.h - th * 0.65; yb > subY2 - bandH * 0.5; yb -= bandH - 1) {
            const flipRow = (row++ & 1) === 1;
            for (let x = tank.x; x < tank.x + tank.w; x += tw - 0.5) {
              ctx.save();
              if (flipRow) { ctx.translate(x + tw / 2, 0); ctx.scale(-1, 1); ctx.drawImage(subIm, 0, IH * 0.30, IW, IH * 0.56, -tw / 2, yb - bandH, tw, bandH + 1); }
              else ctx.drawImage(subIm, 0, IH * 0.30, IW, IH * 0.56, x, yb - bandH, tw, bandH + 1);
              ctx.restore();
            }
          }
        }
        for (let x = tank.x; x < tank.x + tank.w; x += tw - 0.5) ctx.drawImage(subIm, x, tank.y + tank.h - th, tw, th);
        if (terr && raise > 2) {
          // Gentle top-to-bottom depth shading so the mound reads as one unified 3D soil slope
          const sg = ctx.createLinearGradient(0, subY2, 0, tank.y + tank.h);
          sg.addColorStop(0, isLit ? 'rgba(255,248,230,0.08)' : 'rgba(255,255,255,0.03)');
          sg.addColorStop(0.55, 'rgba(0,0,0,0)');
          sg.addColorStop(1, 'rgba(0,0,0,0.22)');
          ctx.fillStyle = sg; ctx.fillRect(tank.x, clipTop, tank.w, tank.y + tank.h - clipTop);
        }
        ctx.restore();
        subPaint = (g, x0, y0, x1, y1) => { for (let yb = y0; yb < y1; yb += th * 0.5 - 0.5) for (let x = x0 - ((x0 - tank.x) % tw); x < x1; x += tw - 0.5) g.drawImage(subIm, 0, IH * 0.24, IW, IH * 0.52, x, yb, tw, th * 0.5); };
        if (SJ.NATURAL && isLit) nvCaustics(ctx, tank, subY2 - 2, tank.y + tank.h, 0.12 + (state.lightBrightness / 100) * 0.16, nvT, nvAg, nvL);
      } else if (SJ.NATURAL) {
        const m = ctx.getTransform(), dpr = Math.min(3, Math.max(1, Math.round(Math.hypot(m.a, m.b) * 2) / 2));
        const cN = nvSubstrate(sub, tank.w, subH2, dpr);
        ctx.drawImage(cN, tank.x, subY2, tank.w, subH2);
        subPaint = (g, x0, y0, x1, y1) => { const sy = Math.max(2, subH2 * 0.42 - (y1 - y0) / 2), sh = Math.min(subH2 - sy, y1 - y0); g.drawImage(cN, Math.max(0, (x0 - tank.x)) * dpr, sy * dpr, (x1 - x0) * dpr, sh * dpr, x0, y0, x1 - x0, y1 - y0); };
        if (isLit) nvCaustics(ctx, tank, subY2 - 2, tank.y + tank.h, 0.12 + (state.lightBrightness / 100) * 0.16, nvT, nvAg, nvL);
      } else {
      ctx.fillStyle = sub.color;
      ctx.fillRect(tank.x, subY2, tank.w, subH2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
      if (terr) { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 4; ctx.beginPath(); tops.forEach((y, i) => (i ? ctx.lineTo(tank.x + tank.w * i / tN, y) : ctx.moveTo(tank.x, y))); ctx.stroke(); }
      else ctx.fillRect(tank.x, subY, tank.w, 2);
      ctx.fillStyle = sub.grain;
      const nG = terr ? Math.round(65 * subH2 / subH) : 65;
      for (let i = 0; i < nG; i++) {
        const gx = tank.x + ((i * 53) % Math.max(10, Math.floor(tank.w - 6))) + 3;
        const gy = subY2 + ((i * 29) % Math.max(6, Math.floor(subH2 - 4))) + 3;
        ctx.fillRect(gx, gy, 2.2, 1.8);
      }
      subPaint = (g, x0, y0, x1, y1) => {
        g.fillStyle = sub.color; g.fillRect(x0, y0, x1 - x0, y1 - y0);
        g.fillStyle = sub.grain;
        for (let i = 0; i < Math.max(2, Math.round((x1 - x0) / 9)); i++) g.fillRect(x0 + ((i * 37) % Math.max(4, Math.floor(x1 - x0 - 3))) + 1, y0 + (y1 - y0) * (0.45 + ((i * 13) % 5) * 0.1), 2.2, 1.8);
      };
      }
      if (terr) ctx.restore();
    }

    photo._tank = { w: tank.w, h: tank.h };
    if (!state._cleanCapture) SJ.drawPhotoBackground(ctx, tank);

    const tankDimsCm = getTankDims();
    const itemBounds = [];
    const hardNorm = [];
    const toppers = [];
    const hardDraws = [];
    if (sub.id === 'bare') state._floorNy = 0.985;
    // where a piece stands front to back is set in 3D (item.nz: 0 back glass … 1 front glass); the flat view follows it: what is
    // nearer is drawn over what is behind, stands a little lower on the substrate and is a touch larger. Pieces without it are drawn as ever.
    const deep = (it) => (typeof it.nz === 'number' ? Math.max(0, Math.min(1, it.nz)) : null);
    const onDeck = (it) => !SIDE_IDS.has(it.id) && !TOP_IDS.has(it.id) && !FLOAT_IDS.has(it.id);
    const footDrop = (it) => { const z = deep(it); return z === null || sub.id === 'bare' ? 0 : Math.max(0, z - 0.4) * 0.6 * Math.max(0, 1 - (state._floorNy ?? 0.9)) * tank.h; };
    state.hardscapeItems.forEach(item => {
      const def = HARDSCAPES.find(h => h.id === item.id);
      if (!def) return;
      const hcm = getItemCm(def.id, item.size);
      const side = SIDE_IDS.has(def.id) ? (item.nx < 0.5 ? 1 : -1) : 0, onFloor = !side && !TOP_IDS.has(def.id) && !FLOAT_IDS.has(def.id);
      const itemW0 = (hcm.w / tankDimsCm.w) * tank.w, itemH0 = (hcm.h / tankDimsCm.h) * tank.h, near = onFloor && deep(item) !== null ? 1 + (deep(item) - 0.5) * 0.16 : 1;
      const itemW = itemW0 * near, itemH = itemH0 * near, drop = onFloor ? footDrop(item) : 0;
      let px = side ? (side > 0 ? tank.x + itemW * 0.5 : tank.x + tank.w - itemW * 0.5) : Math.max(tank.x + itemW * 0.38, Math.min(tank.x + tank.w - itemW * 0.38, tank.x + item.nx * tank.w));
      const isRealTop = TOP_IDS.has(def.id) && !!(REAL_FX && SJ.REAL_HARD?.[def.id] && realImg(SJ.REAL_HARD[def.id].url));
      const baseY = TOP_IDS.has(def.id) ? tank.y + itemH * (isRealTop ? 0.62 : 0.57) : FLOAT_IDS.has(def.id) ? tank.y + tank.h * surfNy() + itemH * 0.87 - Math.min(itemH * 0.32, tank.h * 0.055) : (side ? Math.min(tank.y + tank.h * 0.95, tank.y + item.ny * tank.h) : groundY(tank, item.ny, item.nx, null) + drop);   // wood and stone always stand on the substrate
      const centerY = baseY - itemH * 0.45;
      const noRot = side || TOP_IDS.has(def.id) || def.id === 'tt_cork';
      const rot = noRot ? 0 : (item.rot || 0) * Math.PI / 180;
      const fx = side ? side : (item.flip ? -1 : 1);
      // real outline of the art, rotated about the base pivot → keep it inside the glass and know when it touches a side wall
      let wall = null, hullRel = null, edgesRel = null, topsRel = null, shpHull = null;
      const hBox = SJ.hardscapeDrawBox ? SJ.hardscapeDrawBox(def.id, itemW, itemH) : null;
      if (!side && !TOP_IDS.has(def.id) && !FLOAT_IDS.has(def.id)) {
        const shp = hardscapeShape(def.id, itemW, itemH, item.uid), hull = shp.hull;
        shpHull = hull;
        const c = Math.cos(rot), sn = Math.sin(rot), oy = centerY - baseY;
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        hull.forEach(([hx, hy]) => {
          const x = hx * fx, y = hy + oy;
          const X = x * c - y * sn, Y = x * sn + y * c;
          if (X < minX) minX = X; if (X > maxX) maxX = X; if (Y < minY) minY = Y; if (Y > maxY) maxY = Y;
        });
        if (hBox) {
          [[hBox.x, hBox.y], [hBox.x + hBox.w, hBox.y], [hBox.x, hBox.y + hBox.h], [hBox.x + hBox.w, hBox.y + hBox.h]].forEach(([hx, hy]) => {
            const x = hx * fx, y = hy + oy;
            const X = x * c - y * sn;
            if (X < minX) minX = X; if (X > maxX) maxX = X;
          });
        }
        const lo = tank.x - minX, hi = tank.x + tank.w - maxX;
        px = lo <= hi ? Math.max(lo, Math.min(hi, tank.x + item.nx * tank.w)) : tank.x + tank.w / 2;
        hullRel = hull.map(([hx, hy]) => { const x = hx * fx, y = hy + oy; return [x * c - y * sn, x * sn + y * c]; });
        if (!rot && shp.tp && shp.tp.length > 8) topsRel = shp.tp.map(([hx, hy]) => [hx * fx, hy + oy]);
        edgesRel = shp.edges.map(([hx, hy]) => { const x = hx * fx, y = hy + oy; return [x * c - y * sn, x * sn + y * c]; });
        const cmPerPx = tankDimsCm.w / tank.w;
        wall = {
          l: px + minX, r: px + maxX, t: baseY + minY, b: baseY + maxY,
          gapL: Math.max(0, (px + minX - tank.x) * cmPerPx), gapR: Math.max(0, (tank.x + tank.w - (px + maxX)) * cmPerPx),
          tankX: tank.x, tankW: tank.w, tankY: tank.y, tankH: tank.h
        };
      }
      if (TOP_IDS.has(def.id)) toppers.push({ id: def.id, px, centerY, fx, itemW, itemH, uid: item.uid });
      // stones and wood sit IN the substrate: a little sand is heaped over their base (its footprint from the art's outline)
      let heap = null;
      if (hullRel && (def.id.startsWith('st_') || def.id.startsWith('dw_'))) {
        const maxY = Math.max(...hullRel.map(q => q[1])), foot = hullRel.filter(q => q[1] > maxY - itemH * (def.id.startsWith('dw_') ? 0.05 : 0.1));
        let lo = Math.min(...foot.map(q => q[0])), hi = Math.max(...foot.map(q => q[0]));
        const cap = itemW * (def.id.startsWith('dw_') ? 0.35 : 0.8);   // spread wood roots: only the main foot gets sand
        if (hi - lo > cap) { const m = (lo + hi) / 2; lo = m - cap / 2; hi = m + cap / 2; }
        if (hi - lo > 2) heap = { x0: px + lo, x1: px + hi, y: baseY + maxY };
      }
      if (SJ._cap3d) { const by = baseY - drop, iw = itemW0, ih = itemH0, cy = by - ih * 0.45; SJ._cap3d.push({ kind: 'hard', id: def.id, uid: item.uid, px, baseY: by, itemW: iw, itemH: ih, rot, fx, top: TOP_IDS.has(def.id), float: FLOAT_IDS.has(def.id), side: !!side, draw: (g) => { g.scale(fx, 1); g.translate(0, cy - by); drawHardscapeCached(g, def.id, iw, ih, item.uid); } }); }
      hardDraws.push(() => {   // drawn later, between the background plants and the rest (see the plant loop)
      if (SJ.NATURAL && !TOP_IDS.has(def.id) && !FLOAT_IDS.has(def.id) && !(REAL_FX && def.id === 'dw_arch')) nvContactShadow(ctx, px, baseY - 1, itemW * 0.8, isLit);   // natural view: soft shadow where it meets the floor
      ctx.save();
      if (TOP_IDS.has(def.id)) ctx.globalAlpha = 0;   // drawn later, outside the water clip
      if (rot) { ctx.beginPath(); ctx.rect(tank.x, tank.y, tank.w, tank.h); ctx.clip(); }
      // pivot on the base point so rotated pieces stay planted in the substrate
      ctx.translate(px, baseY);
      if (rot) ctx.rotate(rot);
      ctx.scale(fx, 1);
      ctx.translate(0, centerY - baseY);
      drawHardscapeCached(ctx, def.id, itemW, itemH, item.uid);
      ctx.restore();
      if (heap && subPaint) {
        const w = heap.x1 - heap.x0, pad = w * 0.22 + 3, hh = Math.min(w * 0.16, itemH * 0.1, 3 + subHpx * 0.4);
        const L = heap.x0 - pad, R = heap.x1 + pad, yb = heap.y + 2, top = yb - hh, cx = (heap.x0 + heap.x1) / 2;
        const tY = (x) => -terrainNy((x - tank.x) / tank.w) * tank.h, t0 = tY(cx), dL = tY(L) - t0, dR = tY(R) - t0;   // follow a sloped floor at the ends
        ctx.save();
        ctx.beginPath(); ctx.moveTo(L, yb + 4 + dL);
        ctx.bezierCurveTo(L + pad * 0.6, yb + dL, heap.x0 + w * 0.05, top, heap.x0 + w * 0.3, top + hh * 0.1);
        ctx.quadraticCurveTo(cx, top - hh * 0.12, heap.x1 - w * 0.3, top + hh * 0.08);
        ctx.bezierCurveTo(heap.x1 - w * 0.05, top, R - pad * 0.6, yb + dR, R, yb + 4 + dR);
        for (let i = 1; i < 12; i++) { const x = R - (R - L) * i / 12; ctx.lineTo(x, yb + 4 + tY(x) - t0); }   // back along the ground
        ctx.closePath(); ctx.clip();
        const yTop = top - hh * 0.2, yBot = yb + 9 + Math.max(dL, dR);
        subPaint(ctx, L, Math.min(yTop, yb + Math.min(dL, dR)), R, yBot);
        if (SJ.NATURAL) {   // lit like the floor around it: brighter on top, fading into the ground
          const gr = ctx.createLinearGradient(0, top - hh * 0.2, 0, yb + 4);
          gr.addColorStop(0, isLit ? 'rgba(255,244,220,0.16)' : 'rgba(255,255,255,0.05)'); gr.addColorStop(1, 'rgba(255,244,220,0)');
          ctx.fillStyle = gr; ctx.fillRect(L, yTop, R - L, yBot - yTop);
        }
        ctx.restore();
      }
      });
      let bx, by, bw, bh;
      if (hBox) {
        bx = px + hBox.x; by = centerY + hBox.y; bw = hBox.w; bh = hBox.h;
      } else if (shpHull && shpHull.length >= 3) {
        let mnX = Infinity, mxX = -Infinity, mnY = Infinity, mxY = -Infinity;
        shpHull.forEach(([hx, hy]) => {
          const x0 = hx * fx;
          if (x0 < mnX) mnX = x0; if (x0 > mxX) mxX = x0;
          if (hy < mnY) mnY = hy; if (hy > mxY) mxY = hy;
        });
        bx = px + mnX; by = centerY + mnY; bw = Math.max(8, mxX - mnX); bh = Math.max(8, mxY - mnY);
      } else {
        bx = px - itemW * 0.44; by = centerY - itemH * 0.48; bw = itemW * 0.88; bh = itemH * 0.96;
      }
      itemBounds.push({
        uid: item.uid, x: bx, y: by, w: bw, h: bh,
        baseX: px, baseY, pivotX: px, pivotY: baseY, rot, wall, noRot: SIDE_IDS.has(def.id) || def.id === 'tt_cork' || TOP_IDS.has(def.id),
        label: `${loc(def.name)} · ${item.size || 'M'} ${hcm.w}×${hcm.h}cm`
      });
      // perch point: solid items use their top; branchy wood uses a point on an actual limb
      const anchor = WOOD_ANCHOR[def.id];
      let ax, ay;
      if (TOP_IDS.has(def.id) && hBox) {
        // photoreal topper: flat slate basking deck inside the frame (u ≈ 0.30, v ≈ 0.58)
        ax = px + fx * (-0.20 * hBox.w);
        ay = centerY + 0.08 * hBox.h;
      } else {
        const lx = (anchor ? anchor[0] * itemW : 0) * fx;
        const ly = (centerY + (anchor ? anchor[1] : -0.38) * itemH) - baseY;
        ax = px + lx * Math.cos(rot) - ly * Math.sin(rot);
        ay = baseY + lx * Math.sin(rot) + ly * Math.cos(rot);
      }
      const N = (x, y) => [(x - tank.x) / tank.w, (y - tank.y) / tank.h];
      let rampPath = null;
      if (TOP_IDS.has(def.id)) {
        const r = topperRamp(tank, px, centerY, fx, itemW, itemH, def.id);
        rampPath = [N(r.x1, r.y1), N(r.x0, r.y0), N(ax, ay)];
      } else if (def.id === 'tt_float_dock') {
        const X = (k) => px + fx * k * itemW, Y = (k) => centerY + k * itemH;
        rampPath = [N(X(0.47), Y(0.5)), N(X(0.18), Y(-0.4)), N(ax, ay)];
      } else if (def.id === 'tt_cork') {
        rampPath = [N(ax + fx * itemW * 0.42, tank.y + tank.h * surfNy() + 3), N(ax, ay)];
      }
      const polyN = hullRel ? hullRel.map(([X, Y]) => [(px + X - tank.x) / tank.w, (baseY + Y - tank.y) / tank.h]) : null;
      const perchTop = (!anchor && polyN) ? polyTopAt(polyN, (ax - tank.x) / tank.w) : null;   // stones: animals rest on the real outline
      // the real top surface: for narrow vertical columns, the highest point of the art (gaps stay empty)
      let tops = null;
      if (polyN && polyN.length > 8) {
        let x0 = Infinity, x1 = -Infinity; polyN.forEach(([x]) => { if (x < x0) x0 = x; if (x > x1) x1 = x; });
        const nb = 120, bw = (x1 - x0) / nb || 1e-6, col = new Array(nb + 1).fill(null);
        // (the measured top of each column where there is one; the outline's points otherwise, e.g. for a turned piece)
        (topsRel ? topsRel.map(([X, Y]) => [(px + X - tank.x) / tank.w, (baseY + Y - tank.y) / tank.h]) : polyN).forEach(([x, y]) => { const i = Math.round((x - x0) / bw); if (i >= 0 && i <= nb && (col[i] === null || y < col[i])) col[i] = y; });
        // every surface level per column too (upper branch, lower arm …), for a plant dropped under the topmost one
        const lv = Array.from({ length: nb + 1 }, () => []);
        (edgesRel || []).forEach(([X, Y]) => { const x = (px + X - tank.x) / tank.w, y = (baseY + Y - tank.y) / tank.h, i = Math.round((x - x0) / bw); if (i >= 0 && i <= nb) lv[i].push(y); });
        lv.forEach((L, i) => { if (col[i] !== null) L.push(col[i]); L.sort((a, b) => a - b); });
        tops = { x0, bw, col, lv };
      }
      hardDraws[hardDraws.length - 1].item = item;
      // where it stands on the ground, column by column: a plant growing behind it must not show its foot below it
      if (edgesRel && !TOP_IDS.has(def.id) && !FLOAT_IDS.has(def.id) && !SIDE_IDS.has(def.id)) {
        const low = Math.max(...edgesRel.map(q => q[1])), x0 = Math.min(...edgesRel.map(q => q[0])), x1 = Math.max(...edgesRel.map(q => q[0]));
        const nc = Math.max(8, Math.min(48, Math.round((x1 - x0) / 5))), cw = (x1 - x0) / nc || 1, cols = new Array(nc).fill(-Infinity);
        edgesRel.forEach(([X, Y]) => { const i = Math.min(nc - 1, Math.floor((X - x0) / cw)); if (Y > cols[i]) cols[i] = Y; });
        const foot = cols.map(y => (y > low - itemH * 0.3 ? y : null));
        for (let i = 0, last = -1; i < nc; i++) {   // narrow gaps between two footing columns are only holes in the outline
          if (foot[i] === null) continue;
          if (last >= 0 && i - last <= Math.ceil(nc * 0.2)) for (let k = last + 1; k < i; k++) foot[k] = foot[last] + (foot[i] - foot[last]) * (k - last) / (i - last);
          last = i;
        }
        hardDraws[hardDraws.length - 1].foot = { x: px + x0, cw, y: foot.map(y => (y === null ? null : baseY + y - 2)) };
      }
      hardNorm.push({
        tops,
        poly: polyN,
        path: rampPath,
        cx: (ax - tank.x) / tank.w,
        half: (itemW * (anchor ? 0.06 : 0.28) * Math.max(0.35, Math.abs(Math.cos(rot)))) / tank.w,
        top: Math.max(-0.1, Math.min(0.97, perchTop !== null ? perchTop : (ay - tank.y) / tank.h)),
        roof: TOP_IDS.has(def.id) ? ((centerY + (hBox ? hBox.y : -itemH * 0.5)) - tank.y) / tank.h : null,
        cave: CAVE_IDS.has(def.id),
        bask: BASK_IDS.has(def.id),
        noTie: def.id === 'dc_moss_ball' || def.id.startsWith('bio_')   // a marimo is a loose ball of algae: plants do not grow onto it
      });
    });

    const mainCtx = ctx, ZR = { bg: 0, mg: 1, fg: 2, fl: 3 };
    const pvDays = state._cleanCapture ? 0 : (state.previewDays || 0);
    let plantList = pvDays ? previewPlants(pvDays) : state.plantItems;
    let nvLayer = null;
    let nvZone = null;
    const nvFlush = () => {   // light the layer, then lay it down; background plants also get a veil of the water's colour (seen through more water)
      if (!nvLayer) return;
      const L2 = nvLayer.getContext('2d');
      nvLightLayer(L2, nvLayer.width, nvLayer.height, tank, mainCtx.getTransform(), isLit, nvL);
      if (nvZone === 'bg') {
        L2.save(); L2.setTransform(1, 0, 0, 1, 0, 0); L2.globalCompositeOperation = 'source-atop';
        L2.fillStyle = isLit ? `rgba(22, 104, 168, ${REAL_FX ? 0.04 : 0.06})` : 'rgba(4, 14, 32, 0.38)'; L2.fillRect(nvRect.x, nvRect.y, nvRect.w, nvRect.h); L2.restore();
      }
      const R = nvRect;
      mainCtx.save(); mainCtx.setTransform(1, 0, 0, 1, 0, 0); if (NV.q && isLit && NV_RICH_OK) mainCtx.filter = NV_RICH; mainCtx.drawImage(nvLayer, R.x, R.y, R.w, R.h, R.x, R.y, R.w, R.h); mainCtx.restore();
      nvLayer = null; nvZone = null;
    };
    // only the tank (plus a margin for leaves poking past the glass) is cleared and copied — in device pixels
    let nvRect = null;
    const nvTankRect = () => {
      const m = mainCtx.getTransform(), cv = mainCtx.canvas, pad = 24;
      const x0 = Math.max(0, Math.floor(m.a * (tank.x - pad) + m.e)), y0 = Math.max(0, Math.floor(m.d * (tank.y - pad * 3) + m.f));
      const x1 = Math.min(cv.width, Math.ceil(m.a * (tank.x + tank.w + pad) + m.e)), y1 = Math.min(cv.height, Math.ceil(m.d * (tank.y + tank.h + pad) + m.f));
      return { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) };
    };
    const nvOpen = (zone) => {
      const cv = mainCtx.canvas;
      if (!NV.layer || NV.layer.width !== cv.width || NV.layer.height !== cv.height) { NV.layer = document.createElement('canvas'); NV.layer.width = cv.width; NV.layer.height = cv.height; }
      nvLayer = NV.layer; nvZone = zone; nvRect = nvTankRect();
      const L2 = nvLayer.getContext('2d');
      L2.setTransform(1, 0, 0, 1, 0, 0); L2.clearRect(nvRect.x, nvRect.y, nvRect.w, nvRect.h);
      L2.setTransform(mainCtx.getTransform());
    };
    if (SJ.NATURAL) {
      plantList = plantList.map((it, i) => [it, i]).sort((a, b) => ((ZR[PLANTS.find(p => p.id === a[0].id)?.zone] ?? 1) - (ZR[PLANTS.find(p => p.id === b[0].id)?.zone] ?? 1)) || a[1] - b[1]).map(([it]) => it);
    }
    // depth: background plants grow behind the stones and wood, mid-ground and foreground plants in front of them
    // (a background plant tied onto a stone or wood stays in front of what it is tied to)
    const HARD = {};
    {
      const hardRest = hardNorm.filter(h => !h.bask && !h.noTie);
      const isBack = (it) => {
        const d = PLANTS.find(p => p.id === it.id);
        if (!d || d.zone !== 'bg') return false;
        if (!ATTACHED_PLANTS.has(d.id)) return true;
        groundY(tank, it.ny, it.nx, hardRest, 0, !!it.fall);
        const r = !!groundY.rest; groundY.rest = null;
        return !r;
      };
      const back = plantList.filter(isBack);
      // usual order: background plants, stones and wood, then the other plants — an item moved by hand (it.z) goes where it was put
      const seq = [...back.map((it, i) => ({ it, key: 1000 + i })), ...hardDraws.map((f, i) => ({ it: f.item, hd: f, key: 2000 + i })),
        ...plantList.filter(it => !back.includes(it)).map((it, i) => ({ it, key: 3000 + i }))];
      if (hardDraws.some(f => deep(f.item) !== null)) {   // nearer pieces over the ones behind; a plant with a depth of its own goes behind or before the pieces it crosses
        const hs = seq.filter(e => e.hd), W = tankDimsCm.w, half = (e) => getItemCm(e.it.id, e.it.size).w / W * 0.45, zs = new Map(); let far = -1;
        hs.forEach(e => { const z = deep(e.it) ?? Math.max(0.5, far); zs.set(e, z); far = Math.max(far, z); });   // one just added has no depth yet: it goes in front of what was there before it
        const dz = (e) => zs.get(e);
        hs.map((e, i) => [e, i]).sort((a, b) => dz(a[0]) - dz(b[0]) || a[1] - b[1]).forEach(([e], i) => { e.key = 2000 + i; });
        seq.forEach((e, i) => { const z = e.hd ? null : deep(e.it); if (z === null) return;
          const met = hs.filter(h => deep(h.it) !== null && onDeck(h.it) && Math.abs(h.it.nx - e.it.nx) < half(h) + half(e)), ahead = met.filter(h => dz(h) > z + 0.03), behind = met.filter(h => dz(h) < z - 0.03);
          if (ahead.length && e.key > 2000) e.key = Math.min(...ahead.map(h => h.key)) - 0.9 + i * 0.001; else if (behind.length && !ahead.length && e.key < 2000) e.key = Math.max(...behind.map(h => h.key)) + 0.1 + i * 0.001; });
      }
      seq.forEach(e => { if (typeof e.it.z === 'number') e.key = e.it.z; });
      seq.sort((a, b) => a.key - b.key);
      if (!state.previewDays) state._drawSeq = seq.map(e => ({ uid: e.it.uid, key: e.key }));
      plantList = seq;
    }
    plantList.forEach((ent, entI) => {
      if (ent.hd) { if (SJ.NATURAL) nvFlush(); ent.hd(); return; }
      const item = ent.it;
      let rested = null;
      const def = PLANTS.find(p => p.id === item.id);
      if (!def) return;
      if (SJ.NATURAL) {   // one layer per depth zone (floating plants are drawn straight on top)
        const z = def.zone === 'fl' ? null : (def.zone === 'bg' ? 'bg' : (NV.q ? 'front' : null));   // mid and foreground share one lighting pass (skipped on slow devices)
        if (nvZone !== z) { nvFlush(); if (z) nvOpen(z); }
      }
      const ctx = nvLayer ? nvLayer.getContext('2d') : mainCtx;
      const pcm0 = getItemCm(def.id, item.size);
      const gsc = plantGrowScale(def, item.gr || 1);
      const pcm = { w: pcm0.w * gsc.w, h: pcm0.h * gsc.h };
      const itemW = (pcm.w / tankDimsCm.w) * tank.w;
      let itemH = Math.max(def.zone === 'fl' ? 14 : 8, (pcm.h / tankDimsCm.h) * tank.h);
      let px = Math.max(tank.x + itemW * 0.38, Math.min(tank.x + tank.w - itemW * 0.38, tank.x + item.nx * tank.w));
      let centerY, plDrop = 0;
      if (def.zone === 'fl') {
        // the surface current slowly carries a floating plant downstream; the layer gathers toward the far glass, keeping its order (display only: the saved place does not change)
        const now = performance.now() / 1000, fd = FLOAT_DRIFT.get(item.uid) || { d: 0, t: now };
        const fv = flowAt(item.nx, surfNy() + 0.05).vx || 0, f = Math.min(0.35, Math.abs(fv) * 1.3);
        const activeFlDrag = item.uid === state.draggingUid && !!state._dragStart?.moved;
        const want = activeFlDrag ? 0 : (fv > 0 ? (1 - item.nx) * f : -item.nx * f);
        const dt = Math.max(0, Math.min(0.1, now - fd.t));
        fd.d = activeFlDrag ? 0 : fd.d + (want - fd.d) * (1 - Math.exp(-dt / 4)); fd.t = now; FLOAT_DRIFT.set(item.uid, fd);
        const bob = activeFlDrag ? 0 : Math.sin(now * 0.5 + item.nx * 9) * 0.004 * Math.min(1, 0.3 + f * 4);
        px = Math.max(tank.x + itemW * 0.38, Math.min(tank.x + tank.w - itemW * 0.38, tank.x + (item.nx + fd.d + bob) * tank.w));
        if (window.__flDbg) window.__flDbg[item.uid] = { nx: item.nx, d: fd.d, want, vx: fv, px: (px - tank.x) / tank.w };
        centerY = tank.y + tank.h * surfNy() + itemH * 0.20 - Math.max(1, itemW * 0.02);   // the pads ride on the water line, just breaking the surface
      } else {
        const subBand = sub.id === 'bare' ? 0 : Math.max(0, tank.y + tank.h - (tank.y + (state._floorNy ?? 0.9) * tank.h));
        let rootY = groundY(tank, item.ny, item.nx, ATTACHED_PLANTS.has(def.id) ? hardNorm.filter(h => !h.bask && !h.noTie) : null, ATTACHED_PLANTS.has(def.id) ? 0 : groundSinkN() * tank.h, !!item.fall);   // rooted plants sit on the same ground line as the bottom animals
        rested = groundY.rest;
        const drop = rested ? 0 : footDrop(item); plDrop = drop; rootY = Math.min(tank.y + tank.h * 0.985, rootY + drop);
        if (rested) {
          // tied onto a stone: keep the base over the stone (not hanging off its edge)
          const m = Math.min(itemW * 0.18, (rested.hi - rested.lo) / 2);
          const shift = item.fall ? 0 : Math.max(rested.lo + m, Math.min(rested.hi - m, 0));   // placed by hand: exactly where it was let go
          px += shift;
          const surfAt = (x) => { const P = rested.prof; if (!P || P.length < 2) return 0; let i = 0; while (i < P.length - 2 && P[i + 1][0] < x) i++; const [a, b] = [P[i], P[i + 1]]; return b[0] === a[0] ? a[1] : a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))); };
          const dy0 = surfAt(shift);
          rootY += dy0;   // the base moves along the surface, so it stays on it
          rested = { lo: rested.lo - shift, hi: rested.hi - shift, prof: rested.prof ? rested.prof.map(([x, y]) => [x - shift, y - dy0]) : null, slope: rested.slope || 0 };
        }
        const waterTop = tank.y + tank.h * surfNy() + 2, wantH = itemH;
        itemH = Math.min(itemH, Math.max(8, (rootY - waterTop) / 0.92));
        centerY = rootY - itemH * 0.46;
        // grown taller than the water (not trimmed): the extra length bends over and trails along the surface
        const over = wantH / itemH - 1;
        if (over > 0.04 && !item.rot) {
          const sY = tank.y + tank.h * surfNy();
          SJ.PLANT_SURF = { y: sY - centerY + 1, over, maxExt: Math.min(tank.w * 0.3, Math.max(px - tank.x, tank.x + tank.w - px) - 6) };
        }
      }
      if (item.uid === state.draggingUid && !!state._dragStart?.moved && ATTACHED_PLANTS.has(def.id) && def.zone !== 'fl') state._dragTie = { uid: item.uid, tied: !!rested };   // shown beside the plant while it is dragged
      if (window.__dbgAttach && rested) { const m = ctx.getTransform(); window.__dbgAttach.push({ id: def.id, px, rootY: centerY + itemH * 0.46, prof: rested.prof, lo: rested.lo, hi: rested.hi, m: [m.a, m.b, m.c, m.d, m.e, m.f] }); }   // test hook
      const rot = (item.rot || 0) * Math.PI / 180;
      const pivotY = def.zone === 'fl' ? centerY : centerY + itemH * 0.46;
      ctx.save();
      if (rot || SJ.PLANT_SURF) { ctx.beginPath(); ctx.rect(tank.x, tank.y, tank.w, tank.h); ctx.clip(); }
      if (def.zone !== 'fl' && !rested) {
        for (let i = entI + 1; i < plantList.length; i++) {   // stones and wood drawn after this plant, so standing in front of it
          const F = plantList[i].hd?.foot;
          if (!F || F.x > px + itemW * 0.6 || F.x + F.cw * F.y.length < px - itemW * 0.6) continue;
          ctx.beginPath(); ctx.rect(tank.x - 200, tank.y - 400, tank.w + 400, tank.h + 800);
          F.y.forEach((y, c) => { if (y !== null) ctx.rect(F.x + c * F.cw, y, F.cw, tank.y + tank.h + 300 - y); });
          ctx.clip('evenodd');
        }
      }
      ctx.translate(px, pivotY);
      if (rot) ctx.rotate(rot);
      ctx.scale(item.flip ? -1 : 1, 1);
      ctx.translate(0, centerY - pivotY);
      { const fw = plantFlowAt((px - tank.x) / tank.w, (centerY - itemH * 0.2 - tank.y) / tank.h), fx = plantFlex(def.id), gust = 1 + 0.22 * Math.sin(performance.now() / 1000 * 0.9 + px * 0.045);   // the pull comes in slow gusts
        SJ.PLANT_FLOW = { s: Math.min(1, fw.s * 2.2 * fx), bias: Math.max(-0.55, Math.min(0.55, fw.vx * 1.6 * fx * gust)) * (item.flip ? -1 : 1), flex: fx };
        if (window.__pfDbg) window.__pfDbg[item.uid] = { id: def.id, vx: fw.vx, s: SJ.PLANT_FLOW.s, bias: SJ.PLANT_FLOW.bias, flip: !!item.flip }; }
      const attachInfo = rested ? (item.flip ? { lo: -rested.hi * 0.92, hi: -rested.lo * 0.92, prof: rested.prof ? rested.prof.map(([x, y]) => [-x, y]).reverse() : null, slope: -(rested.slope || 0) } : { lo: rested.lo * 0.92, hi: rested.hi * 0.92, prof: rested.prof, slope: rested.slope || 0 }) : null;
      if (SJ._cap3d) { const ai = attachInfo, tied = !!(rested || attachInfo), cy = centerY, pv = pivotY, iw = itemW, ih = itemH, fl = item.flip ? -1 : 1; SJ._cap3d.push({ kind: 'plant', over: tied || def.zone === 'fl' || item.rot ? 0 : Math.max(0, (pcm.h / tankDimsCm.h) * tank.h / itemH - 1), id: def.id, uid: item.uid, zone: def.zone, tied: !!rested, px, baseY: pv - plDrop, itemW: iw, itemH: ih, rot, fx: fl, draw: (g) => { g.scale(fl, 1); g.translate(0, cy - pv); SJ.PLANT_ATTACH = ai; SJ.PLANT_FLOW = { s: 0, bias: 0 }; drawPlantClump(g, def, item, iw, ih, pcm, tied, 0); SJ.PLANT_ATTACH = null; } }); }
      SJ.PLANT_ATTACH = attachInfo;
      SJ.PLANT_REUSE = !state._cleanCapture && !SJ._cap3d && !pvDays;   // the live view may lay down a plant painted a moment ago
      drawPlantClump(ctx, def, item, itemW, itemH, pcm, !!(rested || SJ.PLANT_ATTACH), performance.now() / 1000);
      SJ.PLANT_REUSE = false;
      SJ.PLANT_ATTACH = null;
      SJ.PLANT_SURF = null;
      SJ.PLANT_FLOW = { s: 0, bias: 0 };
      ctx.restore();
      const pBox = SJ.plantDrawBox ? SJ.plantDrawBox(def, item, itemW, itemH, pcm, !!(rested || attachInfo), attachInfo) : null;
      const pbX = pBox ? (px + (item.flip ? -(pBox.x + pBox.w) : pBox.x)) : (px - itemW * 0.48);
      const pbY = pBox ? (centerY + pBox.y) : (centerY - itemH * (def.zone === 'fl' ? 0.32 : 0.5));
      const pbW = pBox ? pBox.w : (itemW * 0.96);
      const pbH = pBox ? pBox.h : (itemH * (def.zone === 'fl' ? 0.78 : 0.97));
      itemBounds.push({
        uid: item.uid, x: pbX, y: pbY, w: pbW, h: pbH,
        baseX: px, baseY: def.zone === 'fl' ? centerY - itemH * 0.2 : centerY + itemH * 0.46, pivotX: px, pivotY, rot, drifted: def.zone === 'fl' && Math.abs(px - (tank.x + item.nx * tank.w)) > 0.2,
        label: `${loc(def.name)} · ${item.size || 'M'} ↕${pcm.h}cm`
      });
    });
    nvFlush();
    state._itemBounds = itemBounds;
    state._hardNorm = hardNorm;

    ctx.fillStyle = '#f59e0b';
    state.pellets.forEach(p => {
      ctx.beginPath();
      ctx.arc(tank.x + p.nx * tank.w, tank.y + p.ny * tank.h, 2.6, 0, Math.PI * 2);
      ctx.fill();
    });

    drawDetritus(ctx, tank);   // after the plants: mulm settles on the carpet and the sand alike
    drawPoops(ctx, tank);

    if (state.particles.length) {
      ctx.fillStyle = sub.grain || '#a8a29e';
      state.particles.forEach(pt => {
        ctx.globalAlpha = Math.max(0, pt.life) * 0.8;
        ctx.fillRect(tank.x + pt.nx * tank.w - 1, tank.y + pt.ny * tank.h - 1, 2, 2);
      });
      ctx.globalAlpha = 1;
    }

    const floorNyNow = state._floorNy ?? 0.9;
    const fishHits = [];
    state._fishHits = fishHits;
    const drawEnt = (ent) => {
      const px = tank.x + (ent.nx + (ent.jx || 0)) * tank.w;
      const py = tank.y + ent.ny * tank.h;
      // real-scale length: species size (cm) against the tank width (cm)
      const ageNow = fishAgeOf(ent.key, state._cleanCapture ? 0 : (state.previewDays || 0));
      const look = sexLook(ent, ageNow);
      const fishLen = Math.max(ent.sp.cat === 'turtle' ? 16 : (ageNow != null && ageNow < 0 ? 3 : 7), (ent.sp.sizeCm * fishSizeFrac(ent.sp, ageNow) * look.scale / tankDimsCm.w) * tank.w);
      // benthic animals rest their belly / foot on the surface they sit on
      const onSurface = ent.habit && (ent.surface !== 'swim' || ent.ny > floorNyNow - terrainNy(ent.nx) - 0.03);
      const lift = onSurface ? (BELLY_LIFT[ent.sp.shape] ?? 0.1) * fishLen : 0;
      const tilt = ent.tilt || 0;
      const face = ent.facing < 0 ? -1 : 1;
      const bx = -Math.sin(tilt) * face, by = Math.cos(tilt);
      // how fast it is going (body lengths per second-ish), smoothed: drives the tail beat
      if (ent._px != null) { const v = Math.hypot((ent.nx - ent._px) * tank.w, (ent.ny - ent._py) * tank.h) / Math.max(1, fishLen); ent._sn = (ent._sn || 0) * 0.88 + Math.min(0.12, v) * 8.3 * 0.12; }
      ent._px = ent.nx; ent._py = ent.ny;
      // turning: the fish swings round through a narrow, C-bent profile instead of flipping in one frame
      ent._fv = ent._fv == null ? face : ent._fv + (face - ent._fv) * (1 - Math.pow(0.8, SJ.FRAME_DT));   // per elapsed time: at 30 fps a turn takes as long as at 60
      if (Math.abs(face - ent._fv) < 0.01) ent._fv = face;
      ent._bend = (1 - Math.abs(ent._fv)) * (face > 0 ? -1 : 1);
      const st = swimStyle(ent.sp);
      const fv = Math.sign(ent._fv || face) * Math.max(0.14, Math.abs(ent._fv));

      {   // a soft shadow on the bottom when swimming low (fades with height)
        const fy = tank.y + (floorNyNow - terrainNy(ent.nx)) * tank.h, gap = fy - py;
        if (ent.sp.cat !== 'turtle' && gap > -2 && gap < tank.h * 0.3 && (ent.alpha ?? 1) > 0.3) {
          const k = 1 - Math.max(0, gap) / (tank.h * 0.3);
          ctx.save(); ctx.globalAlpha = 0.32 * k * (ent.alpha ?? 1);
          ctx.fillStyle = '#020617'; ctx.beginPath(); ctx.ellipse(px, fy, fishLen * (0.35 + 0.15 * (1 - k)), Math.max(1.5, fishLen * 0.11), 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
      }
      ctx.save();
      ctx.globalAlpha = ent.alpha ?? 1;
      ctx.translate(px - bx * lift, py - by * lift);
      ctx.scale(st ? fv : face, 1);
      if (tilt) ctx.rotate(tilt);
      if (ent.squash && ent.squash !== 1) ctx.scale(1, ent.squash);
      if (ageNow != null && ageNow < 0) ctx.globalAlpha *= 0.85;                      // fry are see-through
      const sk = state.fishSick?.[ent.key];
      if (st && SJ.SWIM_ON) drawSwimming(ctx, ent, look.sp, fishLen, st, sk);
      else if (!SJ.fishStandIn(ctx, look.sp, fishLen, ent, sk)) { drawFishIllustration(ctx, look.sp, fishLen, fishLen * 3, ent.phase); if (sk) drawSickMarks(ctx, ent.key, fishLen, sk); }
      ctx.restore();
      fishHits.push({ id: ent.sp.id, key: ent.key, x: px, y: py - by * lift, r: Math.max(fishLen * 0.55, 12) });
      if (!state._cleanCapture && state.selectedFishId === ent.sp.id) {
        ctx.save();
        const me = state.selectedFishKey === ent.key;
        ctx.strokeStyle = me ? '#fde047' : '#fbbf24'; ctx.lineWidth = me ? 2.4 : 1.6; ctx.setLineDash(me ? [] : [4, 3]);
        ctx.beginPath(); ctx.arc(px, py - by * lift, Math.max(fishLen * 0.62, 10), 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    };
    // turtles on a topper's ramp or land are drawn after the topper and outside the water clip, so they never get cut at the rim
    const aboveRim = (ent) => toppers.length && ent.sp.cat === 'turtle' && (ent.onRamp || ent.mode === 'basking' || ent.ny < surfNy() - 0.02);
    state.entities.forEach(ent => { if (!aboveRim(ent)) drawEnt(ent); });
    drawPoops(ctx, tank, true);

    drawAlgae(ctx, tank, hardNorm);
    if (bgIm) {   // photo-real: the lamp decides how bright everything in the water looks — fish and plants included
      const dim = roomLit ? 0 : isLit ? (1 - state.lightBrightness / 100) * 0.4 : 0.58;
      if (dim > 0.01) { ctx.fillStyle = isLit ? `rgba(0, 4, 10, ${dim.toFixed(3)})` : `rgba(2, 8, 26, ${dim})`; ctx.fillRect(tank.x, tank.y, tank.w, tank.h); }
    }
    if (SJ.NATURAL) nvOverlay(ctx, tank, isLit, nvT, nvAg, nvL);

    ctx.restore();
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(tank.x, tank.y, tank.w, tank.h);
    toppers.forEach(tp => drawTopper(ctx, tank, tp));
    state.entities.forEach(ent => { if (aboveRim(ent)) drawEnt(ent); });
    drawEquipmentOutside(ctx, tank, H);
    drawBaskLampFixture(ctx, tank);
    if (!state._cleanCapture) {
      SJ.drawProposalOverlay(ctx, tank);
      drawCompGuide(ctx, tank);
      drawSelection(ctx, W);
    }

    const dims = getTankDims();
    // size label sits just under the tank (right-aligned) so it never covers the filter, pipes or heater
    if (state.wiringMode === 'off' && !state._fsPad && !state._cleanCapture) {   // (the full-screen info card shows it instead)
    const galTxt = Math.max(0.1, Number((state.computed.netL / 3.78541).toFixed(state.computed.netL < 20 ? 1 : 0)));
    let dimTxt = state.lang === 'en'
      ? `${dims.w}×${dims.d}×${dims.h}cm (${Math.round(dims.w / 2.54)}×${Math.round(dims.d / 2.54)}×${Math.round(dims.h / 2.54)}") · ${state.computed.netL}L (${galTxt} gal)`
      : `${dims.w}×${dims.d}×${dims.h}cm · ${state.computed.netL}L`;   // drawn text: units.js cannot reach it
    ctx.font = '600 10px sans-serif';
    let tw = ctx.measureText(dimTxt).width;
    if (state.lang === 'en' && tw > W - 240) {   // room is kept for the look switch at the bottom left
      dimTxt = `${dims.w}×${dims.d}×${dims.h}cm · ${state.computed.netL}L${W < 340 ? '' : ` (${galTxt} gal)`}`;
      tw = ctx.measureText(dimTxt).width;
    }
    const lx = Math.max(8, Math.min(W - tw - 8, tank.x + tank.w - tw - 10)), ly = tank.y + tank.h + 2;
    ctx.fillStyle = 'rgba(4, 12, 24, 0.72)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(lx - 6, ly, tw + 12, 13, 6); else ctx.rect(lx - 6, ly, tw + 12, 13);
    ctx.fill();
    ctx.fillStyle = 'rgba(186, 230, 253, 0.95)';
    ctx.textBaseline = 'middle';
    ctx.fillText(dimTxt, lx, ly + 6.8);
    ctx.textBaseline = 'alphabetic';
    }
    if (!state._cleanCapture && state.previewDays) {
      const pv = { 7: L('1주 후', '1 week later', '1週間後'), 30: L('1개월 후', '1 month later', '1か月後'), 90: L('3개월 후', '3 months later', '3か月後'), 180: L('6개월 후', '6 months later', '6か月後') }[state.previewDays] || '';
      const txt = `📅 ${pv} ${L('미리보기', 'preview', 'プレビュー')}`;
      ctx.font = '700 11px sans-serif';
      const w2 = ctx.measureText(txt).width;
      const px2 = tank.x + tank.w / 2 - w2 / 2, py2 = tank.y + tank.h - 22;
      ctx.fillStyle = 'rgba(76, 29, 149, 0.82)';
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(px2 - 8, py2, w2 + 16, 17, 8); else ctx.rect(px2 - 8, py2, w2 + 16, 17); ctx.fill();
      ctx.fillStyle = '#f5f3ff'; ctx.textBaseline = 'middle'; ctx.fillText(txt, px2, py2 + 9); ctx.textBaseline = 'alphabetic';
    }

    ctx.restore();
  }

  // =========================================================================
  // 10-B. EQUIPMENT DRAWING (in-tank parts · rim gear · cabinet & wiring)
  // =========================================================================
  const dupIdxOf = (fid, type) => {
    const same = state.selectedFilterIds.filter(id => FILTERS.find(x => x.id === id)?.type === type);
    return Math.max(0, same.indexOf(fid));
  };
  // a device the visitor slid along the back glass in the 3D view keeps its own place (a share of the tank's width) until
  // another position is picked for it in the equipment panel. Kept in filterPositions, so it is saved, shared and undone with the rest
  const slidNx = (key, m = 0.03) => { const v = state.filterPositions ? state.filterPositions[key] : null; return typeof v === 'number' && Number.isFinite(v) ? Math.max(m, Math.min(1 - m, v)) : null; };
  const slidX = (tank, key, m) => { const v = slidNx(key, m); return v === null ? null : tank.x + tank.w * v; };
  // put a device where it was dropped: nx along the tank, ny (0 top … 1 bottom) for the pump. Pipes and boxes that belong on a wall go to the nearest place offered for them
  function setGearPlace(g, nx, ny) {
    const P = state.filterPositions || (state.filterPositions = {}), r3 = (v) => Math.round(v * 1000) / 1000, x = r3(Math.max(0.03, Math.min(0.97, nx)));
    if (g.t === 'heater') P.heater_x = x;
    else if (g.t === 'co2') P.co2_x = x;
    else if (g.t === 'air') P['air_x' + (g.i || 0)] = x;
    else if (g.t === 'hob' || g.t === 'sponge') { P[g.t + '_x_' + g.fid] = x;   // (and the panel shows the nearest of its named places)
      P[g.t + '_pos_' + g.fid] = g.t === 'hob' ? (x < 0.36 ? 'rear_left' : (x > 0.64 ? 'rear_right' : 'rear_center')) : (x < 0.3 ? 'left_rear' : (x > 0.7 ? 'right_rear' : 'center_rear')); }
    else if (g.t === 'internal') P['internal_pos_' + g.fid] = x < 0.5 ? 'left_to_right' : 'right_to_left';
    else if (g.t === 'canister') { const pos = ensureCanisterPosKey(g.fid), q = x < 0.14 ? 0 : (x < 0.5 ? 1 : (x < 0.86 ? 2 : 3));
      if (g.part === 'out') pos.outflow = ['left_to_right', 'rear_left_front', 'rear_right_front', 'right_to_left'][q];
      else pos.intake = ['left_back', 'rear_left', 'rear_right', 'right_back'][q]; }
    else if (g.t === 'wave') { const w = state.wavePump || (state.wavePump = {}); w.side = x < 0.5 ? 'left' : 'right'; if (typeof ny === 'number') w.depth = Math.round(Math.max(0, Math.min(1, ny)) * 100) / 100; }
    else return false;
    return true;
  }
  // the highest ground between two points of the front view
  const groundUnder = (tank, x0, x1) => tank.y + tank.h * Math.min(...[x0, (x0 + x1) / 2, x1].map(x => (typeof SJ.floorNyAt === 'function' ? SJ.floorNyAt((x - tank.x) / Math.max(1, tank.w)) : (state._floorNy ?? 0.9))));
  const hobXOf = (tank, fid) => {
    const own = slidX(tank, 'hob_x_' + fid, 0.08); if (own !== null) return own;
    const p = (fid && state.filterPositions['hob_pos_' + fid]) || state.filterPositions.hob_pos || 'rear_center';
    const base = p.includes('left') ? tank.x + tank.w * 0.22 : (p.includes('right') ? tank.x + tank.w * 0.78 : tank.x + tank.w * 0.5);
    const k = fid ? dupIdxOf(fid, 'hob') : 0;
    return k ? Math.min(tank.x + tank.w - 36, Math.max(tank.x + 36, base + (k % 2 ? 1 : -1) * Math.min(60, tank.w * 0.22))) : base;
  };
  const internalXOf = (tank, fid) => {
    const explicit = fid && state.filterPositions['internal_pos_' + fid];
    const p = explicit || state.filterPositions.internal_pos || 'right_to_left';
    const k = fid ? dupIdxOf(fid, 'internal') : 0;
    const onLeft = explicit ? p.startsWith('left') : (k % 2 ? !p.startsWith('left') : p.startsWith('left'));
    return onLeft ? tank.x + 10 : tank.x + tank.w - 24;
  };
  const spongeXOf = (tank, fid) => {
    const own = slidX(tank, 'sponge_x_' + fid, 0.05); if (own !== null) return own;
    const p = (fid && state.filterPositions['sponge_pos_' + fid]) || state.filterPositions.sponge_pos || 'left_rear';
    const base = p.includes('right') ? tank.x + tank.w - 30 : (p === 'center_rear' ? tank.x + tank.w * 0.5 : tank.x + 30);
    const k = fid ? dupIdxOf(fid, 'sponge') : 0;
    if (!k) return base;
    const dir = base > tank.x + tank.w * 0.5 ? -1 : 1;
    return Math.min(tank.x + tank.w - 30, Math.max(tank.x + 30, base + dir * k * Math.min(54, tank.w * 0.18)));
  };
  // intake hugs its side wall; the outlet sits beside it on the same side, or hugs the opposite wall when it is on the other side
  const canisterPipeX = (tank, pos) => {
    const inRearL = pos.intake === 'rear_left', inRearR = pos.intake === 'rear_right';
    const inR = pos.intake.includes('right');
    const outRearL = pos.outflow === 'rear_left_front', outRearR = pos.outflow === 'rear_right_front';
    const outR = pos.outflow.startsWith('right') || outRearR;
    const intakeX = inRearL ? tank.x + tank.w * 0.25 : (inRearR ? tank.x + tank.w * 0.75 : (inR ? tank.x + tank.w - 14 : tank.x + 14));
    let outX = outRearL ? tank.x + tank.w * 0.25 : (outRearR ? tank.x + tank.w * 0.75 : (inR === outR ? (outR ? tank.x + tank.w - 32 : tank.x + 32) : (outR ? tank.x + tank.w - 12 : tank.x + 12)));
    if (Math.abs(outX - intakeX) < 12) outX += outX > tank.x + tank.w * 0.5 ? -16 : 16;
    return { intakeX, outX };
  };
  // x ranges already taken by in-tank equipment (pipes, overflow box, nozzles, ramp foot) — the heater keeps clear of them
  function equipBusyXs(tank, withWave = true) {
    const busy = [];
    const add = (a, b) => busy.push([Math.min(a, b), Math.max(a, b)]);
    if (withWave && getWavePump().id !== 'none') { const wg = waveGeom(tank); add(wg.x - 9, wg.x + 9); }
    state.selectedFilterIds.forEach(fid => {
      const f = FILTERS.find(x => x.id === fid);
      if (!f) return;
      if (f.type === 'canister') {
        const { intakeX, outX } = canisterPipeX(tank, ensureCanisterPosKey(fid));
        add(intakeX - 8, intakeX + 8);
        const dir = outX < tank.x + tank.w / 2 ? 1 : -1;
        add(outX - 6, outX + dir * 22);
      } else if (f.type === 'sump') {
        const inR = state.filterPositions.sump_intake === 'right', outR = state.filterPositions.sump_outflow !== 'left';
        const bw = Math.max(14, Math.min(26, tank.w * 0.05));
        const bx = inR ? tank.x + tank.w - bw - 2 : tank.x + 2;
        add(bx, bx + bw);
        if (outR === inR) add(inR ? bx - 22 : bx + bw, inR ? bx : bx + bw + 22);
        else add(outR ? tank.x + tank.w - 26 : tank.x, outR ? tank.x + tank.w : tank.x + 26);
      } else if (f.type === 'hob') { const hx = hobXOf(tank, fid); add(hx - 18, hx + 20); }
      else if (f.type === 'internal') { const ix = internalXOf(tank, fid); add(ix - 8, ix + 22); }
      else if (f.type === 'sponge') { const sx = spongeXOf(tank, fid); add(sx - 18, sx + 18); }
      else if (f.type === 'overhead') { const px = state.filterPositions.overhead_intake === 'right' ? tank.x + tank.w * 0.82 : tank.x + tank.w * 0.18; add(px - 6, px + 6); }
    });
    return busy;
  }
  function co2XOf(tank) {
    const own = slidX(tank, 'co2_x'); if (own !== null) return own;
    const busy = equipBusyXs(tank);
    if (getHeater().watts > 0 && !getHeater().cooling) {
      const hx = heaterXOf(tank);
      busy.push([hx - 16, hx + 16]);
    }
    const co2Slots = [tank.x + tank.w - 18, tank.x + tank.w * 0.84, tank.x + tank.w * 0.76, tank.x + 18, tank.x + tank.w * 0.18];
    return co2Slots.find(x => busy.every(([a, b]) => x < a - 10 || x > b + 10)) ?? (tank.x + tank.w - 18);
  }
  // circulation pump on a side glass: x on its wall (moved inward past filter pipes there), y in the water at the chosen height
  function waveGeom(tank) {
    const wp = state.wavePump || {};
    const left = wp.side !== 'right';
    // thin filter pipes simply pass in front of it; only solid boxes on the glass (sump overflow, internal filter) push it inward
    const busy = [];
    state.selectedFilterIds.forEach(fid => {
      const f = FILTERS.find(x => x.id === fid);
      if (f?.type === 'sump') {
        const inR = state.filterPositions.sump_intake === 'right', bw = Math.max(14, Math.min(26, tank.w * 0.05));
        const bx = inR ? tank.x + tank.w - bw - 2 : tank.x + 2; busy.push([bx, bx + bw]);
      } else if (f?.type === 'internal') { const ix = internalXOf(tank, fid); busy.push([ix - 2, ix + 16]); }
    });
    let x = left ? tank.x + 9 : tank.x + tank.w - 9;
    for (let k = 0; k < 12; k++) {
      const hit = busy.find(([a, b]) => x > a - 9 && x < b + 9);
      if (!hit) break;
      x = left ? hit[1] + 11 : hit[0] - 11;
    }
    const surfY = tank.y + tank.h * surfNy(), floorY = tank.y + tank.h * (state._floorNy ?? 0.9);
    const y = Math.min(floorY - 10, Math.max(surfY + 10, surfY + (floorY - surfY) * Math.max(0, Math.min(1, wp.depth ?? 0.35))));
    const aim = (wp.aim ?? 10) * Math.PI / 180;
    const dir = left ? 1 : -1;
    return { x, y, dir, dx: dir * Math.cos(aim), dy: Math.sin(aim), surfY, floorY };
  }
  // strength of the pump's stream relative to the tank (≈0.4 gentle … 1+ strong)
  function waveStrength() {
    const wp = getWavePump();
    if (wp.id === 'none') return 0;
    return Math.min(1.6, (wp.lph * (state.wavePump?.power ?? 70) / 100) / Math.max(10, (state.computed.netL || 60) * 12));
  }
  // FLOW PATTERN — every outlet (filter or circulation pump) is a stream. Streams that face each other at the same height
  // cancel where they meet; water that no stream reaches stands still. An overlay of streams, not a fluid simulation.
  const CANISTER_OUT_NY = { top: 0.14, mid: 0.4, low: 0.64 };   // outlet height as a share of the tank's height
  function flowJets(netL, clogF) {
    const jets = [], Lcm = Math.max(20, getTankDims().w), P = state.filterPositions || {};
    const add = (o) => { if (o.lph > 0) { o.mom = o.mom ?? o.lph; jets.push(o); } };
    (state.selectedFilterIds || []).forEach(fid => {
      const f = FILTERS.find(x => x.id === fid);
      if (!f) return;
      const lph = f.lph * clogF, jet = 30 + lph / 6, stir = 26 + lph / 9;   // reach in cm: a nozzle carries further than a waterfall or an air lift
      if (f.type === 'canister') {
        const pos = P[fid] || { intake: 'left_back', outflow: 'left_to_right' };
        if (pos.outflow === 'left_to_right' || pos.outflow === 'right_to_left') add({ fid, nx: pos.outflow === 'left_to_right' ? 0.03 : 0.97, ny: CANISTER_OUT_NY[pos.h] || 0.14, dx: pos.outflow === 'left_to_right' ? 1 : -1, lph, reachCm: jet });
        else add({ fid, nx: pos.outflow === 'rear_left_front' ? 0.25 : 0.75, ny: CANISTER_OUT_NY[pos.h] || 0.14, dx: 0, lph, reachCm: stir });   // sprays from the back glass to the front
      } else if (f.type === 'internal') {
        const explicit = P['internal_pos_' + fid];
        const p = explicit || P.internal_pos || 'right_to_left';
        const k = dupIdxOf(fid, 'internal');
        const l = explicit ? p.startsWith('left') : (k % 2 ? !p.startsWith('left') : p.startsWith('left'));
        add({ fid, nx: l ? 0.04 : 0.96, ny: (CANISTER_OUT_NY[P['internal_h_' + fid] || P.internal_h] || 0.14) + 0.06, dx: l ? 1 : -1, lph, reachCm: jet });
      } else if (f.type === 'sump') {
        const r = P.sump_outflow !== 'left';
        add({ fid, nx: r ? 0.96 : 0.04, ny: (CANISTER_OUT_NY[P.sump_h] || 0.14) + 0.02, dx: r ? -1 : 1, lph, reachCm: jet });
      } else if (f.type === 'hob') {
        const p = P['hob_pos_' + fid] || P.hob_pos || 'rear_center';
        add({ fid, nx: slidNx('hob_x_' + fid, 0.08) ?? (p.includes('left') ? 0.22 : (p.includes('right') ? 0.78 : 0.5)), ny: 0.1, dx: 0, lph, reachCm: stir });
      } else if (f.type === 'sponge') {
        const p = P['sponge_pos_' + fid] || P.sponge_pos || 'left_rear';
        add({ fid, nx: slidNx('sponge_x_' + fid, 0.05) ?? (p.includes('right') ? 0.92 : (p === 'center_rear' ? 0.5 : 0.08)), ny: 0.3, dx: 0, lph, reachCm: 24 + lph / 7 });
      } else if (f.type === 'overhead') add({ fid, nx: P.overhead_outflow === 'left' ? 0.1 : 0.9, ny: 0.1, dx: 0, lph, reachCm: stir });
      else add({ fid, nx: 0.5, ny: 0.15, dx: 0, lph, reachCm: stir });
    });
    const wp = getWavePump();
    if (wp.id !== 'none') {
      const w = state.wavePump || {}, left = w.side !== 'right', lph = wp.lph * (w.power ?? 70) / 100;
      add({ wave: true, nx: left ? 0.02 : 0.98, ny: 0.1 + 0.8 * Math.max(0, Math.min(1, w.depth ?? 0.35)), dx: left ? 1 : -1, lph, mom: lph * 0.5, reachCm: 30 + lph / 14 });   // a wide, slow stream
    }
    jets.forEach(j => { j.reach = Math.min(1.2, j.reachCm / Lcm); j.S = Math.min(1.6, j.lph / (Math.max(10, netL) * 12)); });
    return jets;
  }
  function flowPattern(netL, clogF) {
    const jets = flowJets(netL, clogF), N = 24;
    if (!jets.length) return { jets, loop: 'none', clash: 0, dead: 0, eff: 1, meetX: null, deadCells: [] };
    const hz = jets.filter(j => j.dx), Rj = hz.filter(j => j.dx > 0), Lj = hz.filter(j => j.dx < 0);
    const sum = (a) => a.reduce((t, j) => t + j.mom, 0);
    // how far the opposing streams share a height (1 = head-on, 0 = one passes above the other)
    let hov = 0, ws = 0;
    Rj.forEach(a => Lj.forEach(b => { const w = a.mom * b.mom; hov += w * Math.max(0, 1 - Math.abs(a.ny - b.ny) / 0.3); ws += w; }));
    hov = ws ? hov / ws : 0;
    const top = Math.max(...jets.map(j => j.mom));
    const far = hz.some(j => j.reach >= 0.6) ? 0.3 : 0;   // a stream that crosses most of the tank drags a return flow through the rest
    let lost = 0, tot = 0, meetX = null, prev = 0;
    const deadCells = [];
    for (let i = 0; i < N; i++) {
      const x = (i + 0.5) / N;
      let r = 0, l = 0, st = 0;
      jets.forEach(j => {
        if (j.dx) { const d = (x - j.nx) * j.dx; if (d >= -0.03 && d < j.reach) { const a = (j.mom / top) * (1 - Math.max(0, d) / j.reach); if (j.dx > 0) r += a; else l += a; } }
        else { const d = Math.abs(x - j.nx); if (d < j.reach) st += (j.mom / top) * (1 - d / j.reach); }
      });
      lost += 2 * Math.min(r, l) * hov; tot += r + l;
      const net = r - l;
      if (i && meetX === null && prev > 0 && net <= 0 && l > 0) meetX = i / N;
      if (net) prev = net;
      if (r + l + st + far < 0.1) deadCells.push(i);
    }
    const clash = tot ? Math.min(1, lost / tot) : 0, dead = deadCells.length / N;
    const opposed = Rj.length && Lj.length && 2 * Math.min(sum(Rj), sum(Lj)) / (sum(Rj) + sum(Lj)) >= 0.3;
    const loop = clash >= 0.3 ? 'clash' : (opposed && hov < 0.35 ? 'gyre' : (hz.length ? 'one' : 'local'));
    const eff = Math.max(0.45, 1 - 0.45 * clash - 0.4 * dead);
    return { jets, loop, clash: Number(clash.toFixed(2)), dead: Number(dead.toFixed(2)), eff: Number(eff.toFixed(2)), meetX: loop === 'clash' ? (meetX ?? 0.5) : null, deadCells, hov: Number(hov.toFixed(2)) };
  }
  // flow vector at a normalised point: a cone spreading from the nozzle that fades with distance
  const NO_FLOW = { vx: 0, vy: 0, s: 0 };
  function flowWaveAt(nx, ny) {
    const w = state._wave;
    if (!w || !w.S) return NO_FLOW;
    const rx = nx - w.nx, ry = (ny - w.ny) * w.aspect;
    const along = rx * w.dx + ry * w.dy, side = -rx * w.dy + ry * w.dx;
    if (along < -0.02 || along > w.reach) return NO_FLOW;
    const half = 0.05 + Math.max(0, along) * 0.38;
    const m = w.S * (1 - Math.max(0, along) / w.reach) * Math.exp(-(side * side) / (half * half));
    return { vx: w.dx * m, vy: w.dy * m / w.aspect, s: m, src: w };
  }
  // what a rooted plant feels: the streams themselves (flowAt) plus the water coming back along the floor —
  // under a surface stream it runs the other way; a waterfall spreads out from where it lands; an air lift draws water in
  function plantFlowAt(nx, ny) {
    const a = flowAt(nx, ny), J = state._pj;
    let vx = a.vx || 0, s = a.s || 0;
    if (J && J.length) {
      const depth = Math.max(0, Math.min(1, (ny - 0.35) / 0.4));   // nothing above mid-water, full near the floor
      if (depth > 0) for (const j of J) {
        if (j.dx) {
          const along = (nx - j.nx) * j.dx, span = j.reach + 0.1;
          if (along < -0.03 || along > span) continue;
          const m = j.S * 0.32 * depth * Math.sin(Math.PI * Math.max(0.08, Math.min(0.92, along / span)));
          vx -= j.dx * m; s += m;
        } else {
          const d = nx - j.nx, ad = Math.abs(d);
          if (ad > j.reach) continue;
          const m = j.S * (j.lift ? 0.14 : 0.22) * depth * (1 - ad / j.reach) * Math.min(1, ad / 0.06);
          vx += (d < 0 ? -1 : 1) * (j.lift ? -1 : 1) * m; s += m;
        }
      }
    }
    return { vx, s };
  }
  // how easily a plant gives way: long ribbons and hair-fine blades stream, fine-leaved stems bend, broad stiff leaves hardly move
  const PLANT_FLEX = { pl_vallisneria: 1.6, pl_hairgrass: 1.3, pl_hornwort: 1.3, pl_rotala: 1.1, pl_ludwigia: 0.9, pl_hygrophila: 1, pl_sword: 0.55, pl_crypto: 0.5, pl_anubias: 0.18, pl_buce: 0.2, pl_bolbitis: 0.6, pl_cuba: 0.3, pl_monte: 0.3, pl_glosso: 0.3,
    pl_javafern: 0.5, pl_javafern_windelov: 0.5, pl_javafern_narrow: 0.7, pl_javafern_trident: 0.55, pl_buce_red: 0.2 };
  function plantFlex(id) {
    if (PLANT_FLEX[id] != null) return PLANT_FLEX[id];
    if (MOSS_LOOK[id]) return 0.5;
    const p = PLANT_ART[id]; if (!p) return 1;
    if (p.alias) return plantFlex(p.alias);
    if (p.form === 'grass') return p.bw < 0.015 ? 1.6 : 1.4;
    if (p.form === 'stem') return p.whorl ? 1.25 : (p.leafWid >= 0.05 ? 0.85 : 1);
    if (p.form === 'rosette') return p.wavy ? 0.8 : 0.55;
    if (p.form === 'epiphyte') return 0.2;
    if (p.form === 'carpet') return 0.35;
    if (p.form === 'lily') return 0.7;
    return 1;
  }
  const FLOAT_DRIFT = new Map();   // uid → { d: how far the current has carried a floating plant (tank widths), t }
  function flowAt(nx, ny) {
    const a = flowWaveAt(nx, ny), fj = state._fj;
    if (!fj || !fj.length) return a;
    let vx = a.vx, vy = a.vy, gross = a.s, r = Math.max(0, a.vx), l = Math.max(0, -a.vx), src = a.src || null, best = a.s;
    for (const j of fj) {
      const along = (nx - j.nx) * j.dx;
      if (along < -0.02 || along > j.reach) continue;
      const side = (ny - j.ny) * j.aspect, half = 0.04 + Math.max(0, along) * 0.3;
      const m = j.S * (1 - Math.max(0, along) / j.reach) * Math.exp(-(side * side) / (half * half));
      if (m < 0.004) continue;
      vx += j.dx * m; gross += m;
      if (j.dx > 0) r += m; else l += m;
      if (m > best) { best = m; src = j; }
    }
    if (gross <= 0) return NO_FLOW;
    const cancel = 2 * Math.min(r, l);                 // what two opposing streams take from each other…
    vy += cancel * 0.45 / (fj[0].aspect || 0.5);       // …turns downward where they meet
    return { vx, vy, s: Math.max(0, gross - cancel * 0.6), src, cancel };
  }
  // heater: right-back corner by default; slides inward (then to the left side) until it is clear of the other equipment
  function heaterXOf(tank) {
    const own = slidX(tank, 'heater_x'); if (own !== null) return own;
    const busy = equipBusyXs(tank);
    const clear = (x) => busy.every(([a, b]) => x < a - 10 || x > b + 10);
    const fr = [0.9, 0.86, 0.82, 0.78, 0.74, 0.7, 0.66, 0.1, 0.14, 0.18, 0.22, 0.26, 0.3];
    for (const f of fr) { const x = tank.x + tank.w * f; if (clear(x)) return x; }
    return tank.x + tank.w * 0.9;
  }
  // heater stays fully under water: hangs just below the surface, tilts / lies down when the water is shallow
  function heaterSpec(nx = 0.9) {
    const dims = getTankDims();
    const lenCm = Math.max(16, Math.min(32, dims.h * 0.42));
    const sub = getSubstrate();
    const moundCm = (sub.id !== 'bare' && SJ.terrainOn?.() && SJ.terrainProfile) ? SJ.terrainProfile(state.substrateShape, Math.max(0, Math.min(1, nx))) * (state.substrateShapeCm || 0) : 0;
    const floorCm = sub.id === 'bare' ? 0 : (state.substrateDepthCm + moundCm);
    const waterCm = dims.h * 0.92 * Math.max(0.4, Math.min(1, state.waterLevel ?? 1));
    const depthCm = waterCm - floorCm - 2.5;          // usable depth below the surface margin
    let ang = 0.12;
    if (lenCm * Math.cos(ang) > depthCm) ang = Math.min(1.5, Math.acos(Math.max(0.05, depthCm / lenCm)));
    return { lenCm, depthCm, ang, flat: ang > 1.2, fits: depthCm >= 4 };
  }
  function heaterGeom(tank) {
    const dims = getTankDims();
    const x = heaterXOf(tank);
    const hs = heaterSpec((x - tank.x) / Math.max(1, tank.w));
    const pxPerCm = tank.h / dims.h;
    // a tilted / lying heater leans toward the middle of the tank, whichever side it hangs on
    const ang = x < tank.x + tank.w / 2 ? -hs.ang : hs.ang;
    return { x, y: tank.y + tank.h * surfNy() + 2.5 * pxPerCm * 0.6, len: hs.lenCm * pxPerCm, ang, spec: hs };
  }
  const airStoneXs = (tank, ap) => (ap.outlets > 1 ? [0.4, 0.64] : [0.6]).map((f, i) => slidX(tank, 'air_x' + i, 0.05) ?? tank.x + tank.w * f);
  // a bar stone (air curtain) lies along the floor; the airline plugs into its left end
  const airBarLen = (tank, ap) => (state.airStone === 'bar' ? Math.max(34, tank.w * (ap.outlets > 1 ? 0.16 : 0.24)) : 0);
  const airTubeX = (tank, ap, sx) => (state.airStone === 'bar' ? sx - airBarLen(tank, ap) / 2 + 3 : sx);

  // where opposing streams meet: the water piles up, rolls and turns down
  function drawFlowClash(ctx, tank) {
    const fp = state.computed.flowPat;
    if (!fp || fp.loop !== 'clash' || fp.meetX == null) return;
    const hz = fp.jets.filter(j => j.dx), t = performance.now() * 0.003;
    const ny = Math.max(surfNy() + 0.05, hz.reduce((a, j) => a + j.ny * j.mom, 0) / Math.max(1, hz.reduce((a, j) => a + j.mom, 0)));
    const x = tank.x + tank.w * fp.meetX, y = tank.y + tank.h * ny, k = Math.min(1, fp.clash + 0.3);
    ctx.save();
    ctx.lineCap = 'round'; ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {                       // streaks turning down
      const off = (t * 22 + i * 14) % 56, sx = x + (i - 1.5) * 5;
      ctx.strokeStyle = `rgba(186, 230, 253, ${(0.3 * k) * (1 - off / 56)})`;
      ctx.beginPath(); ctx.moveTo(sx, y + 4 + off); ctx.lineTo(sx + Math.sin(t + i) * 1.5, y + 13 + off); ctx.stroke();
    }
    for (const d of [-1, 1]) {                           // a roll on each side
      const a0 = t * 1.6 * d;
      ctx.strokeStyle = `rgba(186, 230, 253, ${0.26 * k})`;
      ctx.beginPath(); ctx.arc(x + d * 13, y + 6, 6, a0, a0 + Math.PI * 1.3, d < 0); ctx.stroke();
    }
    ctx.restore();
  }

  function drawFiltersIn2D(ctx, tank) {
    const t = performance.now() * 0.003;
    const line = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
    const fl = Math.max(0.25, state.computed.clogF ?? 1);   // a clogged filter pushes a weaker stream
    const waveY = tank.y + tank.h * surfNy();
    const streaks = (x, y, dir) => {
      ctx.strokeStyle = `rgba(186, 230, 253, ${0.12 + 0.25 * fl})`;
      ctx.lineWidth = 1.2;
      const reach = 70 * fl;
      for (let k = 0; k < 3; k++) {
        const off = (t * 30 * fl + k * 25) % reach;
        line(x + dir * (12 + off), y + k * 3, x + dir * (22 + off), y + 1 + k * 3);
      }
    };
    // outlet above the water line (lowered water level): the water arcs out and splashes into the surface
    const jet = (x, y, dir) => {
      const drop = Math.max(4, waveY - y);
      const vx = (10 + 26 * fl) * dir;
      const ex = x + vx * Math.sqrt(drop / 30), ey = waveY;
      ctx.save();
      ctx.lineCap = 'round';
      // a thin, see-through stream (water, not a pipe) with droplets running down it
      for (let k = 0; k < 3; k++) {
        const jit = Math.sin(t * 6 + k * 1.7) * 1.1;
        ctx.strokeStyle = `rgba(186, 230, 253, ${(0.18 + 0.22 * fl) * (k === 1 ? 1 : 0.6)})`;
        ctx.lineWidth = Math.max(0.8, (k === 1 ? 1.8 : 1) * (0.5 + 0.5 * fl));
        ctx.beginPath(); ctx.moveTo(x, y + k * 0.8); ctx.quadraticCurveTo(x + vx * 0.5, y + k * 0.4 + jit, ex + jit + (k - 1) * 2.2 * dir, ey); ctx.stroke();
      }
      ctx.setLineDash([2, 5]); ctx.lineDashOffset = -t * 40;
      ctx.strokeStyle = `rgba(240, 249, 255, ${0.35 + 0.35 * fl})`; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + vx * 0.5, y, ex, ey); ctx.stroke();
      ctx.setLineDash([]);
      // splash and bubbles where it hits the water
      ctx.fillStyle = `rgba(224, 242, 254, ${0.3 + 0.45 * fl})`;
      for (let b = 0; b < 4; b++) {
        const ph = (t * 1.6 + b * 0.25) % 1;
        ctx.beginPath(); ctx.arc(ex + Math.sin(b * 2.1 + t) * 6, ey + 3 + ph * 18 * fl, 1.3 + (1 - ph) * 1.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = `rgba(224, 242, 254, ${0.25 + 0.35 * fl})`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(ex, ey + 1, 5 + 5 * fl, 1.6, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    };

    const hideGear = !!(REAL_FX && SJ.HIDE_GEAR_REAL);
    const glassTube = (x1, y1, x2, y2, w) => {
      ctx.save(); ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)'; ctx.lineWidth = w + 1.4; line(x1 + 0.6, y1, x2 + 0.6, y2);
      ctx.strokeStyle = 'rgba(214, 238, 255, 0.28)'; ctx.lineWidth = w; line(x1, y1, x2, y2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.64)'; ctx.lineWidth = Math.max(0.9, w * 0.24); line(x1 - w * 0.24, y1, x2 - w * 0.24, y2);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.36)'; ctx.lineWidth = Math.max(0.7, w * 0.16); line(x1 + w * 0.3, y1, x2 + w * 0.3, y2);
      ctx.restore();
    };
    const suctionCup = (x, y, r = 4.2) => {
      ctx.save();
      ctx.fillStyle = 'rgba(226, 232, 240, 0.26)';
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.45)'; ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      ctx.beginPath(); ctx.arc(x, y, r * 0.44, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    };
    const matteBox = (x, y, w, h, r = 3) => {
      const g = ctx.createLinearGradient(x, y, x + w, y);
      g.addColorStop(0, '#0f172a'); g.addColorStop(0.28, '#334155'); g.addColorStop(0.65, '#1e293b'); g.addColorStop(1, '#090e1a');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.26)'; ctx.lineWidth = 0.8; ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.fillRect(x + 1.5, y + 1, Math.max(1, w - 3), 1.2);
    };

    if (!hideGear) state.selectedFilterIds.forEach(fid => {
      const f = FILTERS.find(x => x.id === fid);
      if (!f) return;

      if (f.type === 'canister') {
        const pos = ensureCanisterPosKey(fid);
        const { intakeX, outX } = canisterPipeX(tank, pos);
        const floorYAtIn = tank.y + tank.h * (typeof SJ.floorNyAt === 'function' ? SJ.floorNyAt((intakeX - tank.x) / Math.max(1, tank.w)) : (state._floorNy ?? 0.9));
        const inBot = Math.max(tank.y + 18, Math.min(floorYAtIn - 20, tank.y + tank.h * 0.72));
        const ny = Math.min(tank.y + tank.h * (state._floorNy ?? 0.9) - 16, tank.y + tank.h * (CANISTER_OUT_NY[pos.h] || 0.14));
        const dir = outX < tank.x + tank.w / 2 ? 1 : -1;
        if (SJ._capGear) SJ._capGear.push({ t: 'canister', fid, inX: intakeX, inBot, outX, outY: ny, dir });   // 🧊 3D view: where this gear sits
        if (REAL_FX) {
          // Borosilicate glass Lily Pipe intake & flared bell outflow
          suctionCup(intakeX, tank.y + tank.h * 0.24, 4.4);
          suctionCup(intakeX, tank.y + tank.h * 0.56, 4.4);
          glassTube(intakeX, tank.y - 6, intakeX, inBot + 14, 5.2);
          ctx.save();
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.52)'; ctx.lineWidth = 1;
          for (let k = 0; k < 6; k++) line(intakeX - 2.1, inBot - 1 + k * 2.4, intakeX + 2.1, inBot - 1 + k * 2.4);
          ctx.restore();
          suctionCup(outX, Math.max(tank.y + 16, ny - 10), 4.2);
          glassTube(outX, tank.y - 6, outX, ny - 2, 5.0);
          // Flared glass lily bell
          ctx.save();
          const lg = ctx.createLinearGradient(outX, ny - 5, outX + dir * 13, ny + 6);
          lg.addColorStop(0, 'rgba(214, 238, 255, 0.24)'); lg.addColorStop(0.55, 'rgba(240, 249, 255, 0.42)'); lg.addColorStop(1, 'rgba(186, 230, 253, 0.18)');
          ctx.fillStyle = lg;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)'; ctx.lineWidth = 1.05;
          ctx.beginPath();
          ctx.moveTo(outX - dir * 2, ny - 3);
          ctx.quadraticCurveTo(outX + dir * 5, ny - 3.5, outX + dir * 13, ny - 5.5);
          ctx.quadraticCurveTo(outX + dir * 15, ny + 1, outX + dir * 12, ny + 6.5);
          ctx.quadraticCurveTo(outX + dir * 4, ny + 3.5, outX - dir * 2, ny + 2);
          ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.restore();
        } else {
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.85)';
          ctx.lineWidth = 4;
          line(intakeX, tank.y - 6, intakeX, inBot);
          ctx.fillStyle = '#475569';
          ctx.fillRect(intakeX - 4.5, inBot - 2, 9, 17);
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 1;
          for (let k = 0; k < 5; k++) line(intakeX - 4.5, inBot + 1 + k * 3, intakeX + 4.5, inBot + 1 + k * 3);
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.95)';
          ctx.lineWidth = 4;
          line(outX, tank.y - 6, outX, ny);
          line(outX, ny, outX + dir * 9, ny + 2);
        }
        if (ny < waveY - 4) jet(outX + dir * 9, ny + 2, dir); else streaks(outX, ny, dir);
      } else if (f.type === 'sponge') {
        const sx = spongeXOf(tank, fid);
        const floorBotSp = groundUnder(tank, sx - (f.single ? 6 : 16), sx + (f.single ? 6 : 16));   // on a slope it stands on the sand, not in it
        const spH = Math.min(25, Math.max(10, floorBotSp - (waveY + 8) - 2));
        const sy = Math.max(waveY + 8, Math.min(floorBotSp - spH - 2, tank.y + tank.h * 0.72));
        if (SJ._capGear) SJ._capGear.push({ t: 'sponge', fid, x: sx, y: sy, h: spH, single: !!f.single });
        const liftTop = Math.min(sy, Math.max(waveY + 3, sy - 24));
        if (REAL_FX) {
          suctionCup(sx, sy + Math.min(6, spH * 0.3), 4.8);
          suctionCup(sx, Math.max(waveY + 6, sy - 14), 4.0);
          // Translucent silicone airline
          ctx.save();
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.42)'; ctx.lineWidth = 1.8; line(sx + 1, liftTop + 2, sx + 1, tank.y - 4);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)'; ctx.lineWidth = 0.6; line(sx + 0.4, liftTop + 2, sx + 0.4, tank.y - 4);
          ctx.restore();
          // Translucent acrylic lift tube + T-bar
          glassTube(sx, liftTop, sx, sy + Math.min(12, spH * 0.5), 4.6);
          if (!f.single) matteBox(sx - 12, sy + Math.min(5, spH * 0.2), 24, 5, 2);
          // Two cylindrical porous charcoal-black foam sponges
          const nRibs = Math.max(2, Math.floor((spH - 3) / 3.8));
          (f.single ? [-6] : [-16, 4]).forEach(dx => {
            const spX = sx + dx;
            const fg = ctx.createLinearGradient(spX, sy, spX + 12, sy);
            fg.addColorStop(0, '#0a0f17'); fg.addColorStop(0.32, '#27313f'); fg.addColorStop(0.7, '#141c26'); fg.addColorStop(1, '#070a10');
            ctx.fillStyle = fg;
            ctx.beginPath(); ctx.roundRect(spX, sy, 12, spH, 3); ctx.fill();
            // Fine foam ribs & micro-pores
            ctx.fillStyle = 'rgba(2, 6, 12, 0.48)';
            for (let r = 0; r < nRibs; r++) ctx.fillRect(spX + 0.5, sy + 2.5 + r * 3.8, 11, 1.1);
            ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
            for (let p = 0; p < 10; p++) ctx.fillRect(spX + 1.5 + ((p * 7) % 9), sy + 2 + ((p * 11) % Math.max(4, Math.floor(spH - 4))), 1.1, 1.1);
            // Matte plastic caps
            ctx.fillStyle = '#0f172a'; ctx.fillRect(spX + 1, sy - 1.2, 10, 2.2); ctx.fillRect(spX + 1, sy + spH - 1, 10, 2);
          });
        } else {
          ctx.fillStyle = '#1e293b';
          (f.single ? [-6] : [-16, 4]).forEach(dx => ctx.fillRect(sx + dx, sy, 12, Math.min(24, spH)));
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(sx - 2.5, liftTop, 5, Math.max(6, sy + 3 - liftTop));
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
          ctx.lineWidth = 1.2;
          line(sx, liftTop, sx, tank.y - 4);
        }
        ctx.fillStyle = 'rgba(186, 230, 253, 0.75)';
        const spRise = Math.max(0, liftTop - (waveY + 2));
        if (spRise > 2) for (let b = 0; b < 4; b++) {
          const by = liftTop - ((t * 28 + b * 24) % spRise);
          if (SJ.NATURAL || REAL_FX) { nvBubble(ctx, sx + Math.sin(t + b) * 2.5, by, 2.0, 0.9); continue; }
          ctx.beginPath();
          ctx.arc(sx + Math.sin(t + b) * 2.5, by, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (f.type === 'hob') {
        const hx = hobXOf(tank, fid);
        const floorBot = groundUnder(tank, hx + 10, hx + 18);
        const hobBot = Math.min(floorBot - 16, Math.max(tank.y + tank.h * 0.55, waveY + 14));
        const hobLen = Math.max(12, hobBot - tank.y);
        if (SJ._capGear) SJ._capGear.push({ t: 'hob', fid, x: hx, bot: hobBot, small: !!f.small });
        const sm = f.small ? 0.66 : 1;
        if (REAL_FX) {
          const pg = ctx.createLinearGradient(hx + 11, tank.y, hx + 17, tank.y);
          pg.addColorStop(0, '#0f172a'); pg.addColorStop(0.4, '#475569'); pg.addColorStop(1, '#111827');
          ctx.fillStyle = pg;
          ctx.fillRect(hx + 11.5, tank.y, 5, hobLen);
          matteBox(hx + 9.5, hobBot - 2, 9, 14, 3);
          ctx.strokeStyle = 'rgba(2, 6, 12, 0.7)'; ctx.lineWidth = 1;
          for (let k = 0; k < 4; k++) line(hx + 10.5, hobBot + 1 + k * 2.8, hx + 17.5, hobBot + 1 + k * 2.8);
        } else {
          ctx.fillStyle = '#475569';
          ctx.fillRect(hx + 12, tank.y, 4, hobLen);
          ctx.fillRect(hx + 10, hobBot, 8, 12);
        }
        // waterfall from the lip: longer when the water level is low, thinner when the filter is clogged
        ctx.strokeStyle = `rgba(224, 242, 254, ${0.25 + 0.35 * fl})`;
        ctx.lineWidth = 0.8 + 0.8 * fl;
        const fallTo = Math.max(tank.y + tank.h * 0.09, waveY + 4);
        const nStr = Math.max(2, Math.round(5 * fl));
        for (let k = 0; k < nStr; k++) {
          const x = hx - 16 * sm + k * (20 * sm / Math.max(1, nStr - 1));
          line(x, tank.y + 2, x + Math.sin(t * 3 + k) * 1.5 - 2 * (1 - fl), fallTo);
        }
        if (waveY > tank.y + tank.h * 0.08) {
          ctx.fillStyle = `rgba(224, 242, 254, ${0.3 + 0.4 * fl})`;
          for (let b = 0; b < 4; b++) { const ph = (t * 1.4 + b * 0.25) % 1; ctx.beginPath(); ctx.arc(hx - 12 + b * 6, waveY + 3 + ph * 16 * fl, 1.2 + (1 - ph), 0, Math.PI * 2); ctx.fill(); }
        }
      } else if (f.type === 'internal') {
        const ix = internalXOf(tank, fid);
        const ihKey = state.filterPositions['internal_h_' + fid] || state.filterPositions.internal_h;
        const floorBot = tank.y + tank.h * (state._floorNy ?? 0.9);
        const ih = Math.min(50, Math.max(14, floorBot - (waveY + 6) - 4));
        const iy = Math.max(waveY + 4, Math.min(floorBot - ih - 3, Math.max(tank.y + tank.h * ((CANISTER_OUT_NY[ihKey] || 0.14) + 0.02), waveY + 5)));   // an internal filter must sit under the water line without burying in substrate
        const dir = ix < tank.x + tank.w * 0.5 ? 1 : -1;
        if (SJ._capGear) SJ._capGear.push({ t: 'internal', fid, x: ix, y: iy, h: ih, dir });
        if (REAL_FX) {
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.82)'; ctx.lineWidth = 1.4; line(ix + 7, iy, ix + 7, tank.y - 4);
          suctionCup(ix + (dir > 0 ? 1 : 13), iy + Math.min(11, ih * 0.25), 3.6);
          suctionCup(ix + (dir > 0 ? 1 : 13), iy + ih - Math.min(11, ih * 0.25), 3.6);
          matteBox(ix, iy, 15, ih, 3.5);
          ctx.fillStyle = '#020617';
          ctx.fillRect(ix + 1, iy + Math.min(13, ih * 0.28), 13, 1.4);   // motor head seam
          const nSl = Math.max(2, Math.floor((ih - 18) / 4.8));
          for (let k = 0; k < nSl; k++) {
            ctx.fillStyle = 'rgba(2, 6, 12, 0.85)'; ctx.fillRect(ix + 2.5, iy + 16 + k * 4.8, 10, 2.2);
            ctx.fillStyle = 'rgba(148, 163, 184, 0.18)'; ctx.fillRect(ix + 2.5, iy + 18.2 + k * 4.8, 10, 0.7);
          }
          matteBox(dir > 0 ? ix + 14 : ix - 6, iy + 4.5, 7, 5.5, 1.5);
        } else {
          ctx.fillStyle = '#1e293b';
          ctx.beginPath();
          ctx.roundRect(ix, iy, 14, Math.max(12, ih - 2), 3);
          ctx.fill();
          ctx.fillStyle = 'rgba(45, 212, 191, 0.35)';
          const nSl = Math.max(2, Math.floor((ih - 14) / 9));
          for (let k = 0; k < nSl; k++) ctx.fillRect(ix + 2, iy + 11 + k * 9, 10, 5);
          ctx.fillStyle = '#334155';
          ctx.fillRect(dir > 0 ? ix + 14 : ix - 6, iy + 4, 6, 5);
        }
        streaks(dir > 0 ? ix + 18 : ix - 4, iy + 6, dir);
      } else if (f.type === 'overhead') {
        const px = state.filterPositions.overhead_intake === 'right' ? tank.x + tank.w * 0.82 : tank.x + tank.w * 0.18;
        const floorBot = tank.y + tank.h * (state._floorNy ?? 0.9);
        const ohBot = Math.min(floorBot - 14, Math.max(tank.y + tank.h * 0.62, waveY + 14));
        if (SJ._capGear) SJ._capGear.push({ t: 'overhead', x: px, bot: ohBot, out: (state.filterPositions.overhead_outflow === 'left' ? tank.x + tank.w * 0.2 : tank.x + tank.w * 0.6) + 18 });   // out: where its water falls back
        if (REAL_FX) {
          glassTube(px, tank.y - 4, px, ohBot, 4.6);
          matteBox(px - 4, ohBot - 4, 8, 12, 2);
        } else {
          ctx.strokeStyle = '#64748b';
          ctx.lineWidth = 4;
          line(px, tank.y - 4, px, ohBot);
        }
        ctx.fillStyle = 'rgba(186, 230, 253, 0.7)';
        const ox = state.filterPositions.overhead_outflow === 'left' ? tank.x + tank.w * 0.2 : tank.x + tank.w * 0.6;
        const ohFall = Math.max(tank.h * 0.08, (waveY + 2) - tank.y);
        for (let k = 0; k < 6; k++) {
          const dy = (t * 25 + k * 9) % ohFall;
          ctx.fillRect(ox + k * 7, tank.y + dy, 1.6, 3);
        }
      } else if (f.type === 'sump') {
        // overflow box in the corner: surface water spills over the comb, falls down the box and drains to the sump below
        const inR = state.filterPositions.sump_intake === 'right';
        const bw = Math.max(14, Math.min(26, tank.w * 0.05));
        const bx = inR ? tank.x + tank.w - bw - 2 : tank.x + 2;
        const comb = Math.max(tank.y + 6, waveY + 2);            // comb top just under the surface
        const bot = tank.y + tank.h - 3;
        ctx.save();
        if (REAL_FX) {
          const og = ctx.createLinearGradient(bx, comb, bx + bw, comb);
          og.addColorStop(0, 'rgba(8, 12, 22, 0.92)'); og.addColorStop(0.28, 'rgba(30, 41, 59, 0.86)'); og.addColorStop(1, 'rgba(6, 10, 18, 0.95)');
          ctx.fillStyle = og;
        } else ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
        ctx.fillRect(bx, comb, bw, bot - comb);
        ctx.strokeStyle = REAL_FX ? 'rgba(148, 163, 184, 0.32)' : 'rgba(148, 163, 184, 0.6)'; ctx.lineWidth = 1;
        ctx.strokeRect(bx + 0.5, comb + 0.5, bw - 1, bot - comb - 1);
        // comb teeth with the surface water slipping between them
        ctx.fillStyle = REAL_FX ? '#1e293b' : 'rgba(148, 163, 184, 0.75)';
        for (let k = 0; k <= bw; k += 4) ctx.fillRect(bx + k, comb - 3, 2, 4);
        ctx.strokeStyle = `rgba(186, 230, 253, ${0.25 + 0.45 * fl})`; ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]); ctx.lineDashOffset = -t * 30 * fl;
        for (let k = 2; k < bw - 1; k += 4) { ctx.beginPath(); ctx.moveTo(bx + k + 1, comb); ctx.lineTo(bx + k + 1 + Math.sin(t * 3 + k) * 0.6, comb + Math.min(40, (bot - comb) * 0.35) * (0.6 + 0.4 * fl)); ctx.stroke(); }
        ctx.setLineDash([]);
        // water level inside the box, churned by the falling water, and the drain pipe at the bottom
        const inner = comb + (bot - comb) * 0.42;
        ctx.fillStyle = 'rgba(14, 116, 144, 0.42)'; ctx.fillRect(bx + 1, inner, bw - 2, bot - inner - 1);
        ctx.fillStyle = `rgba(224, 242, 254, ${0.35 + 0.35 * fl})`;
        for (let b = 0; b < 4; b++) { const ph = (t * 1.3 + b * 0.27) % 1; ctx.beginPath(); ctx.arc(bx + 3 + ((b * 5) % (bw - 6)), inner + 2 + ph * 14, 1 + (1 - ph) * 0.8, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = 'rgba(100, 116, 139, 0.95)';
        ctx.fillRect(bx + bw / 2 - 3, bot - 8, 6, 8);
        ctx.restore();
        const outR = state.filterPositions.sump_outflow !== 'left';
        const dir = outR ? -1 : 1;
        const ry = Math.min(Math.max(comb + 8, tank.y + tank.h * (state._floorNy ?? 0.9) - 18), Math.max(comb + 8, waveY + Math.max(8, tank.h * 0.05)) + tank.h * ({ mid: 0.24, low: 0.48 }[state.filterPositions.sump_h] || 0));   // always under the water line
        if (SJ._capGear) SJ._capGear.push({ t: 'sump', x: bx, w: bw, comb, bot, outR, ry });   // outR, ry: the side and the height its water comes back at
        let nx0, ny0;
        ctx.save();
        if (outR === inR) {
          const px = inR ? bx + bw * 0.3 : bx + bw * 0.7;
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.75)'; ctx.lineWidth = 3;
          line(px, bot - 2, px, ry);
          ctx.fillStyle = '#475569'; ctx.fillRect(px - 3.5, bot - 6, 7, 5);
          nx0 = inR ? bx - 2 : bx + bw + 2; ny0 = ry;
          ctx.strokeStyle = REAL_FX ? '#334155' : '#38bdf8'; ctx.lineWidth = 3; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(px, ry); ctx.quadraticCurveTo(px, ry - 6, nx0, ny0); ctx.stroke();
        } else {
          const wx = outR ? tank.x + tank.w - 2 : tank.x + 2;
          ctx.fillStyle = REAL_FX ? '#0f172a' : '#475569';
          ctx.beginPath(); ctx.ellipse(wx, ry, 2.5, 6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = REAL_FX ? '#334155' : '#94a3b8'; ctx.fillRect(wx - (outR ? 4 : 0), ry - 3, 4, 6);
          nx0 = wx + dir * 12; ny0 = ry + 2;
        }
        // loc-line segments ending in a flat nozzle (matte black in photoreal mode)
        ctx.fillStyle = REAL_FX ? '#1e293b' : '#0ea5e9';
        for (let k = 0; k < 3; k++) { const fx2 = (nx0 - dir * 10) + dir * k * 4, fy2 = ny0 - 1 + k * 0.8; ctx.beginPath(); ctx.ellipse(fx2, fy2, 2.6, 3.2, 0, 0, Math.PI * 2); ctx.fill(); if (REAL_FX) { ctx.strokeStyle = 'rgba(148,163,184,0.3)'; ctx.lineWidth = 0.6; ctx.stroke(); } }
        ctx.fillStyle = REAL_FX ? '#0f172a' : '#0284c7'; ctx.beginPath(); ctx.moveTo(nx0 - dir * 1, ny0 - 3); ctx.lineTo(nx0 + dir * 4, ny0 - 4); ctx.lineTo(nx0 + dir * 4, ny0 + 4); ctx.lineTo(nx0 - dir * 1, ny0 + 2); ctx.fill();
        ctx.restore();
        streaks(nx0 - dir * 8, ny0 - 1, dir);
      }
    });

    // 🌀 circulation pump: magnet-mounted body on the side glass, a cone of moving streaks shows direction and strength
    state._pj = ((state.computed.flowPat || {}).jets || []).filter(j => !j.wave && j.ny <= 0.5).map(j => ({ nx: j.nx, dx: j.dx, reach: Math.min(1.1, j.reach), S: Math.min(1, j.S), lift: ((FILTERS.find(f => f.id === j.fid) || {}).type === 'sponge') }));
    state._fj = ((state.computed.flowPat || {}).jets || []).filter(j => j.dx && !j.wave).map(j => ({ nx: j.nx, ny: Math.max(j.ny, surfNy() + 0.04), dx: j.dx, reach: Math.min(0.95, j.reach), S: j.S * 0.55, aspect: tank.h / tank.w }));
    if (!hideGear) drawFlowClash(ctx, tank);
    state._wave = null;
    if (getWavePump().id !== 'none') {
      const wg = waveGeom(tank);
      const S = waveStrength();
      if (SJ._capGear) SJ._capGear.push({ t: 'wave', x: wg.x, y: wg.y, dir: wg.dir, dy: wg.dy });   // dy: how far its nozzle is tipped down (up, if below 0)   // 🧊 3D view
      const reachPx = tank.w * Math.min(0.95, 0.28 + S * 0.55);
      state._wave = { nx: (wg.x - tank.x) / tank.w, ny: (wg.y - tank.y) / tank.h, dx: wg.dx, dy: wg.dy * tank.h / tank.w, aspect: tank.h / tank.w, reach: reachPx / tank.w, S };
      { const n = Math.hypot(state._wave.dx, state._wave.dy); state._wave.dx /= n; state._wave.dy /= n; }
      if (!hideGear) {
      ctx.save();
      // the stream
      const N = Math.round(10 + 22 * Math.min(1, S));
      for (let i = 0; i < N; i++) {
        const ph = (t * (0.18 + 0.35 * S) + i / N + Math.sin(i * 12.9898) * 0.1) % 1;
        const along = ph * reachPx;
        const spread = (Math.sin(i * 78.233) * 0.5) * (6 + along * 0.38);
        let x = wg.x + wg.dir * 10 + wg.dx * along - wg.dy * spread;
        let y = wg.y + wg.dy * along + Math.abs(wg.dx) * spread;
        y = Math.max(wg.surfY + 3, Math.min(wg.floorY - 3, y));
        if (x < tank.x + 3 || x > tank.x + tank.w - 3) continue;
        const len = 4 + 10 * Math.min(1.2, S) * (1 - ph * 0.6);
        ctx.strokeStyle = `rgba(186, 230, 253, ${(0.08 + 0.32 * Math.min(1, S)) * (1 - ph)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - wg.dx * len, y - wg.dy * len); ctx.stroke();
      }
      // pump body: magnet mount on the glass + motor + nozzle cage
      ctx.translate(wg.x, wg.y);
      ctx.rotate(Math.atan2(wg.dy, wg.dx * wg.dir) * wg.dir);
      ctx.scale(wg.dir, 1);
      if (REAL_FX) {
        matteBox(-9, -6.5, 6, 13, 2);
        matteBox(-4, -5.5, 11.5, 11, 4);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.72)'; ctx.beginPath(); ctx.roundRect(6.5, -5.8, 7.5, 11.6, 2.5); ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'; ctx.lineWidth = 0.9; ctx.stroke();
        for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(8.5 + k * 2, -5.2); ctx.lineTo(8.5 + k * 2, 5.2); ctx.stroke(); }
        ctx.fillStyle = 'rgba(203, 213, 225, 0.3)'; ctx.beginPath(); ctx.arc(10, 0, 3.6, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#1f2937'; ctx.beginPath(); ctx.roundRect(-9, -6, 6, 12, 2); ctx.fill();          // magnet
        ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.roundRect(-4, -5, 11, 10, 3); ctx.fill();          // motor
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect(6, -5.5, 7, 11, 2); ctx.stroke();                                    // cage
        for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(8 + k * 2, -5); ctx.lineTo(8 + k * 2, 5); ctx.stroke(); }
      }
      const spin = (t * 6 * Math.max(0.3, S)) % (Math.PI * 2);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.78)';
      ctx.beginPath(); ctx.moveTo(9.5 + Math.cos(spin) * 3, Math.sin(spin) * 4); ctx.lineTo(9.5 - Math.cos(spin) * 3, -Math.sin(spin) * 4); ctx.stroke();
      ctx.restore();
      // power cord up to the rim
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(wg.x - wg.dir * 4, wg.y - 6); ctx.lineTo(wg.x - wg.dir * 4, tank.y - 4); ctx.stroke();
      }
    }

    const heater = getHeater();
    if (!hideGear && heater.watts > 0 && !heater.cooling) {
      const hg = heaterGeom(tank);
      const hx = hg.x, y1 = hg.y, len = hg.len;
      if (SJ._capGear) SJ._capGear.push({ t: 'heater', x: hx, y: y1, len });
      // power cord from the rim down to the submerged heater cap
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.88)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(hx, tank.y - 4); ctx.lineTo(hx, y1); ctx.stroke();
      ctx.save();
      ctx.translate(hx, y1);
      ctx.rotate(hg.ang);
      if (REAL_FX) {
        // Dual rubber suction clamps behind quartz glass tube
        suctionCup(0, len * 0.24, 5.2);
        suctionCup(0, len * 0.74, 5.2);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-5.4, len * 0.24 - 2, 10.8, 4);
        ctx.fillRect(-5.4, len * 0.74 - 2, 10.8, 4);
        // Quartz glass envelope
        const qg = ctx.createLinearGradient(-4.5, 0, 4.5, 0);
        qg.addColorStop(0, 'rgba(15, 23, 42, 0.48)');
        qg.addColorStop(0.25, 'rgba(241, 245, 249, 0.42)');
        qg.addColorStop(0.55, 'rgba(51, 65, 85, 0.34)');
        qg.addColorStop(1, 'rgba(15, 23, 42, 0.56)');
        ctx.fillStyle = qg;
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.58)'; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.roundRect(-4.4, 0, 8.8, len, 4.2); ctx.fill(); ctx.stroke();
        // Dark ceramic core + glowing coiled nichrome filament
        ctx.fillStyle = '#1e293b'; ctx.fillRect(-2.2, len * 0.14, 4.4, len * 0.78);
        const glow = 0.48 + 0.3 * Math.sin(t * 2);
        const hgGlow = ctx.createRadialGradient(0, len * 0.65, 1, 0, len * 0.65, 11);
        hgGlow.addColorStop(0, `rgba(251, 146, 60, ${glow * 0.42})`); hgGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = hgGlow; ctx.beginPath(); ctx.arc(0, len * 0.65, 11, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = `rgba(251, 146, 60, ${0.5 + glow * 0.45})`; ctx.lineWidth = 1.05;
        ctx.beginPath();
        for (let y = len * 0.42; y <= len * 0.86; y += 3.2) { ctx.moveTo(-2.1, y); ctx.lineTo(2.1, y + 1.4); }
        ctx.stroke();
        // Specular glass highlight strip
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)'; ctx.lineWidth = 1;
        line(-2.3, 5, -2.3, len - 5);
        // Waterproof ribbed rubber head cap + power LED + bottom rubber bumper
        matteBox(-5.2, -5.5, 10.4, 10.5, 2.5);
        ctx.fillStyle = `rgba(239, 68, 68, ${0.65 + 0.35 * Math.sin(t * 2)})`;
        ctx.beginPath(); ctx.arc(0, 1.5, 1.3, 0, Math.PI * 2); ctx.fill();
        matteBox(-4.6, len - 4.5, 9.2, 5.5, 2.5);
      } else {
        ctx.fillStyle = 'rgba(226, 232, 240, 0.3)';
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.75)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(-4, 0, 8, len, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = `rgba(249, 115, 22, ${0.55 + 0.25 * Math.sin(t * 2)})`;
        ctx.fillRect(-2, len * 0.4, 4, len * 0.5);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-5, -4, 10, 8);
      }
      ctx.restore();
    }

    const ap = getAirPump();
    if (!hideGear && ap.id !== 'none') {
      const baseFloorY = tank.y + (state._floorNy ?? 0.9) * tank.h;
      const bareSub = getSubstrate().id === 'bare';
      const strength = Math.max(0.3, Math.min(2, ap.ratedL / Math.max(5, state.computed.netL)));
      const barL = airBarLen(tank, ap);
      airStoneXs(tank, ap).forEach((sx, si) => {
        const floorY = baseFloorY - (bareSub ? 0 : terrainNy((sx - tank.x) / tank.w) * tank.h);
        if (SJ._capGear) SJ._capGear.push({ t: 'air', i: si, x: sx, floorY, bar: barL });
        if (barL) {
          const tx = airTubeX(tank, ap, sx), x0 = sx - barL / 2;
          ctx.strokeStyle = REAL_FX ? 'rgba(226, 232, 240, 0.38)' : 'rgba(226, 232, 240, 0.5)'; ctx.lineWidth = REAL_FX ? 1.6 : 1.2;
          ctx.beginPath(); ctx.moveTo(tx, tank.y - 4); ctx.quadraticCurveTo(tx + 6, tank.y + tank.h * 0.4, tx - 4, floorY - 5); ctx.lineTo(x0 + 1, floorY - 5); ctx.stroke();
          if (REAL_FX) { ctx.fillStyle = 'rgba(4, 10, 18, 0.36)'; ctx.beginPath(); ctx.ellipse(sx, floorY - 1.5, barL * 0.52, 2.6, 0, 0, Math.PI * 2); ctx.fill(); }
          const bg = ctx.createLinearGradient(0, floorY - 8, 0, floorY - 1);
          bg.addColorStop(0, REAL_FX ? '#cbd5e1' : '#a8b0bb'); bg.addColorStop(1, REAL_FX ? '#475569' : '#4b5563');
          ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(x0, floorY - 8, barL, 6, 3); ctx.fill();
          ctx.fillStyle = 'rgba(30, 41, 59, 0.45)';
          for (let k = 6; k < barL - 4; k += 5) ctx.fillRect(x0 + k, floorY - 6, 1.2, 1.2);   // pores
          ctx.fillStyle = REAL_FX ? '#0f172a' : '#334155'; ctx.fillRect(x0 - 1, floorY - 8, 3, 6); ctx.fillRect(x0 + barL - 2, floorY - 8, 3, 6);   // end caps
          const n = Math.round((16 + strength * 16) * Math.max(1, barL / 45));
          const hsh = (v) => { const q = Math.sin(v) * 43758.5453; return q - Math.floor(q); };
          const rise = Math.max(0, floorY - 10 - (waveY + 3));
          if (rise > 3) for (let i = 0; i < n; i++) {
            const prog = ((t * (0.2 + strength * 0.07) * (0.85 + hsh(i * 3.7 + si) * 0.3) + hsh(i * 78.233 + si * 9.1)) % 1);
            const by = floorY - 9 - prog * rise;
            const bxx = x0 + 3 + hsh(i * 12.9898 + si * 4.3) * (barL - 6) + Math.sin(t * 2.3 + i * 1.7) * (1 + prog * 5);
            if (SJ.NATURAL || REAL_FX) { nvBubble(ctx, bxx, by, 0.7 + prog * 1.3, 0.92 - prog * 0.3); continue; }
            ctx.beginPath();
            ctx.arc(bxx, by, 0.7 + prog * 1.3, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(224, 242, 254, ${0.7 - prog * 0.35})`;
            ctx.fill();
          }
          return;
        }
        ctx.strokeStyle = REAL_FX ? 'rgba(226, 232, 240, 0.38)' : 'rgba(226, 232, 240, 0.5)';
        ctx.lineWidth = REAL_FX ? 1.6 : 1.2;
        ctx.beginPath();
        ctx.moveTo(sx, tank.y - 4);
        ctx.quadraticCurveTo(sx + 6, tank.y + tank.h * 0.4, sx, floorY - 7);
        ctx.stroke();
        if (REAL_FX) { ctx.fillStyle = 'rgba(4, 10, 18, 0.36)'; ctx.beginPath(); ctx.ellipse(sx, floorY - 1.5, 9, 2.5, 0, 0, Math.PI * 2); ctx.fill(); }
        const sg = ctx.createLinearGradient(sx, floorY - 9, sx, floorY - 1);
        sg.addColorStop(0, REAL_FX ? '#cbd5e1' : '#9ca3af');
        sg.addColorStop(1, '#4b5563');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.roundRect(sx - 7, floorY - 9, 14, 8, 3);
        ctx.fill();
        const n = Math.round(8 + strength * 9);
        const rise = Math.max(0, floorY - 10 - (waveY + 3));
        if (rise > 3) for (let i = 0; i < n; i++) {
          const prog = ((t * (0.18 + strength * 0.06) + i / n + si * 0.37) % 1);
          const by = floorY - 10 - prog * rise;
          const bxx = sx + Math.sin(t * 2 + i * 1.7) * (2 + prog * 6);
          if (SJ.NATURAL || REAL_FX) { nvBubble(ctx, bxx, by, 0.9 + prog * 1.8, 0.95 - prog * 0.3); continue; }
          ctx.beginPath();
          ctx.arc(bxx, by, 0.9 + prog * 1.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(224, 242, 254, ${0.75 - prog * 0.35})`;
          ctx.fill();
        }
      });
    }

    if (!hideGear && state.co2Mode !== 'none') {
      const cx = co2XOf(tank);
      const cy = Math.min(tank.y + tank.h * (state._floorNy ?? 0.9) - 10, Math.max(waveY + 12, tank.y + tank.h * 0.75));
      if (SJ._capGear) SJ._capGear.push({ t: 'co2', x: cx, y: cy });
      if (REAL_FX) {
        // Borosilicate glass J-pipe + suction cup + flared diffuser bell + white ceramic disc + fine mist
        const gx = cx + 7;
        suctionCup(gx, cy - 26, 3.8);
        glassTube(gx, tank.y - 4, gx, cy + 7, 2.6);
        ctx.save();
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.52)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(gx, cy + 7); ctx.quadraticCurveTo(gx, cy + 12, cx + 3, cy + 12); ctx.quadraticCurveTo(cx, cy + 12, cx, cy + 6); ctx.stroke();
        // Diffuser glass cup
        const cg = ctx.createLinearGradient(cx - 5.5, cy, cx + 5.5, cy);
        cg.addColorStop(0, 'rgba(203, 213, 225, 0.25)'); cg.addColorStop(0.35, 'rgba(255, 255, 255, 0.55)'); cg.addColorStop(1, 'rgba(186, 230, 253, 0.22)');
        ctx.fillStyle = cg; ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)'; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(cx - 5.5, cy); ctx.lineTo(cx + 5.5, cy); ctx.quadraticCurveTo(cx + 4.5, cy + 7, cx, cy + 7.5); ctx.quadraticCurveTo(cx - 4.5, cy + 7, cx - 5.5, cy); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Bright white micro-porous ceramic disc
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.ellipse(cx, cy, 5.2, 1.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        // Fine CO2 mist plume (solenoid stops pressurized CO2 when lights are off; stays below lowered waterline)
        const co2Flowing = state.co2Mode === 'diy' || (state.co2Mode === 'pressurized' && state.computed?.isLightActuallyOn);
        const co2Rise = Math.max(0, (cy - 2) - (waveY + 4));
        if (co2Flowing && co2Rise > 3) for (let i = 0; i < 12; i++) {
          const prog = ((t * 0.26 + i / 12) % 1);
          const by = cy - 2 - prog * co2Rise;
          const bx = cx + Math.sin(t * 2.5 + i * 1.9) * (2 + prog * 7);
          nvBubble(ctx, bx, by, 0.65 + (i % 3) * 0.28, 0.85 - prog * 0.45);
        }
      } else {
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(224, 242, 254, 0.8)';
        const co2Flowing = state.co2Mode === 'diy' || (state.co2Mode === 'pressurized' && state.computed?.isLightActuallyOn);
        const co2Rise = Math.max(0, cy - (waveY + 4));
        if (co2Flowing && co2Rise > 3) for (let i = 0; i < 5; i++) {
          const by = cy - ((t * 22 + i * 22) % co2Rise);
          if (SJ.NATURAL) { nvBubble(ctx, cx + Math.sin(t * 2 + i) * 2.5, by, 1.5, 1); continue; }
          ctx.beginPath();
          ctx.arc(cx + Math.sin(t * 2 + i) * 2.5, by, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // one clearly different colour per kind of device (heat = red, light = yellow …); a second or third filter gets its own shade,
  // and every cable carries a small tag with the device's icon at both ends
  const CABLE_COLORS = { light: '#facc15', heater: '#ef4444', chiller: '#38bdf8', filter: '#2563eb', co2: '#a855f7', air: '#f8fafc', wave: '#14b8a6', bask: '#f472b6' };
  const FILTER_SHADES = ['#2563eb', '#a16207', '#a8a29e'];
  const CABLE_ICONS = { light: '💡', heater: '🔥', chiller: '❄️', filter: '🌀', co2: '🌿', air: '🫧', wave: '🌊', bask: '☀️' };
  const cableColor = (d) => (d.ftype === 'sponge' ? '#22c55e' : (d.type === 'filter' ? FILTER_SHADES[(d.fi || 0) % FILTER_SHADES.length] : (CABLE_COLORS[d.type] || '#94a3b8')));
  const cableIcon = (d) => (d.ftype === 'sponge' ? '🧽' : (CABLE_ICONS[d.type] || '🔌'));

  function getPowerDevices() {
    const list = [];
    let fi = 0;
    state.selectedFilterIds.forEach(fid => {
      const f = FILTERS.find(x => x.id === fid);
      if (!f) return;
      const fn = loc(f.name);
      const hasAirTag = /\+기포기|\+Air|エア付/i.test(fn);
      list.push({ key: fid, type: 'filter', fi: f.type === 'sponge' ? 0 : fi++, ftype: f.type, name: fn + (f.type === 'sponge' && !hasAirTag ? L(' (에어펌프)', ' (air pump)', '（エアポンプ）') : ''), watts: f.watts });
    });
    const heater = getHeater();
    if (heater.watts > 0) list.push({ key: 'heater', type: heater.cooling ? 'chiller' : 'heater', name: loc(heater.name), watts: heatCalc(heater).watts });
    const cooler = SJ.getCooler ? SJ.getCooler() : null;
    if (cooler && cooler.id !== 'none' && !heater.cooling) list.push({ key: 'cooler', type: 'chiller', name: loc(cooler.name), watts: cooler.watts });
    const light = getLight();
    if (light.id !== 'off') list.push({ key: 'light', type: 'light', name: loc(light.name), watts: light.watts });
    if (state.co2Mode === 'pressurized' && light.id !== 'off') list.push({ key: 'co2', type: 'co2', name: L('CO₂ 솔레노이드 밸브', 'CO₂ solenoid valve', 'CO₂ソレノイドバルブ'), watts: 3 });
    const ap = getAirPump();
    if (ap.id !== 'none') list.push({ key: 'air', type: 'air', name: loc(ap.name), watts: ap.watts });
    const bl = getBaskLamp();
    if (bl.watts > 0) list.push({ key: 'bask', type: 'bask', name: loc(bl.name), watts: bl.watts });
    const wv = getWavePump();
    if (wv.id !== 'none') list.push({ key: 'wave', type: 'wave', name: loc(wv.name), watts: Number((wv.watts * Math.max(0.3, (state.wavePump?.power ?? 70) / 100)).toFixed(1)) });
    return list;
  }

  // above-tank basking box: sits on the rim, ramp runs down to the actual water line
  // In photoreal mode, tt_topper_real.webp includes its own built-in slatted ramp,
  // so we trace the photo's exact ramp coordinates and skip the separate vector acrylic ladder.
  function topperRamp(tank, px, centerY, fx, itemW, itemH, id = 'tt_topper') {
    const rBox = SJ.hardscapeDrawBox ? SJ.hardscapeDrawBox(id, itemW, itemH) : null;
    if (rBox) {
      const x0 = px + fx * rBox.w * 0.10;
      const y0 = centerY + rBox.h * 0.08;
      const x1 = px + fx * rBox.w * 0.42;
      const y1 = Math.max(centerY + rBox.h * 0.43, tank.y + tank.h * surfNy() + 2);
      return { x0, y0, x1, y1, real: true };
    }
    const x0 = px + fx * itemW * 0.22, y0 = centerY - itemH * 0.22 + 1;     // box edge, sand surface
    const y1 = tank.y + tank.h * surfNy() + tank.h * 0.05;
    const x1 = x0 + fx * (y1 - y0) * 0.5;
    return { x0, y0, x1, y1, real: false };
  }
  function drawTopper(ctx, tank, tp) {
    ctx.save();
    ctx.translate(tp.px, tp.centerY);
    ctx.scale(tp.fx, 1);
    drawHardscapeCached(ctx, tp.id, tp.itemW, tp.itemH, tp.uid);
    ctx.restore();
    const ramp = topperRamp(tank, tp.px, tp.centerY, tp.fx, tp.itemW, tp.itemH, tp.id);
    if (ramp.real) return;   // photoreal topper already includes its built-in ramp/ladder
    const { x0, y0, x1, y1 } = ramp;
    const wdt = Math.max(5, tp.itemW * 0.1);
    ctx.save();
    ctx.beginPath(); ctx.rect(tank.x, tank.y - tank.h, tank.w, tank.h * 2); ctx.clip();
    ctx.fillStyle = 'rgba(226, 232, 240, 0.22)';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + tp.fx * wdt, y0); ctx.lineTo(x1 + tp.fx * wdt, y1); ctx.lineTo(x1, y1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(241, 245, 249, 0.8)'; ctx.lineWidth = 1.2; ctx.stroke();
    for (let k = 1; k < 10; k++) {
      const t = k / 10, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + tp.fx * wdt, y - 1.5); ctx.stroke();
    }
    ctx.restore();
  }

  // lights mounted on the ceiling instead of the tank: track spotlights on a rail, or wire-hung pendants
  // ceiling spots: rail height, lamp x positions and size (shared by the fixture drawing and the natural view's light)
  function ceilingSpotGeom(tank, light) {
    const n = light.spots || 3;
    const head = tank.y;                                   // free space above the tank
    const railY = Math.max(6, head * 0.16);
    // spots spread over the water part; a basking topper has its own lamp, so they leave that end free
    let a0 = tank.x, a1 = tank.x + tank.w;
    state.hardscapeItems.filter(it => it.id === 'tt_topper').forEach(it => {
      const hasRealTop = !!(REAL_FX && SJ.REAL_HARD?.tt_topper && realImg(SJ.REAL_HARD.tt_topper.url));
      const tw = (getItemCm(it.id, it.size).w / getTankDims().w) * tank.w * (hasRealTop ? 1.0 : 0.72);
      if (it.nx < 0.5) a0 = Math.max(a0, tank.x + tw); else a1 = Math.min(a1, tank.x + tank.w - tw);
    });
    const xs = Array.from({ length: n }, (_, i) => a0 + (a1 - a0) * ((i + 0.5) / n));
    const r = Math.max(6, Math.min(16, tank.w * 0.028));
    return { n, head, railY, xs, r, lampY: light.style === 'track' ? railY + r * 2.6 : head * 0.62 };
  }
  function drawCeilingLights(ctx, tank, light, isLit) {
    const { n, head, railY, xs, r } = ceilingSpotGeom(tank, light);
    ctx.save();
    if (light.style === 'track') {
      // rail
      ctx.fillStyle = '#0b0f17';
      ctx.fillRect(tank.x - tank.w * 0.04, railY - 3, tank.w * 1.08, 6);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.fillRect(tank.x - tank.w * 0.04, railY - 3, tank.w * 1.08, 1.2);
    }
    xs.forEach((x, i) => {
      const lampY = light.style === 'track' ? railY + r * 2.6 : head * 0.62;
      // stem / wire
      const lightWireCol = 'rgba(203, 213, 225, 0.7)';
      ctx.strokeStyle = light.style === 'track' ? '#111827' : lightWireCol;
      ctx.lineWidth = light.style === 'track' ? Math.max(1.6, r * 0.22) : 1;
      ctx.beginPath(); ctx.moveTo(x, light.style === 'track' ? railY : 0); ctx.lineTo(x, lampY - r * 1.2); ctx.stroke();
      // light cone onto the tank
      if (isLit) {
        const cg = ctx.createLinearGradient(0, lampY, 0, tank.y + tank.h * 0.55);
        cg.addColorStop(0, light.style === 'track' ? 'rgba(255, 237, 200, 0.42)' : 'rgba(224, 242, 254, 0.36)');
        cg.addColorStop(1, 'rgba(255, 237, 200, 0)');
        ctx.fillStyle = cg;
        const spread = tank.w / n * 0.55;
        ctx.beginPath(); ctx.moveTo(x - r * 0.7, lampY + r * 0.4); ctx.lineTo(x + r * 0.7, lampY + r * 0.4); ctx.lineTo(x + spread, tank.y + tank.h * 0.55); ctx.lineTo(x - spread, tank.y + tank.h * 0.55); ctx.closePath(); ctx.fill();
      }
      if (light.style === 'track') {
        // cylinder spot head, slightly tilted
        ctx.save(); ctx.translate(x, lampY); ctx.rotate((i - (n - 1) / 2) * 0.06);
        ctx.fillStyle = '#111827';
        ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(-r * 0.75, -r * 1.3, r * 1.5, r * 1.75, r * 0.35); else ctx.rect(-r * 0.75, -r * 1.3, r * 1.5, r * 1.75); ctx.fill();
        ctx.fillStyle = 'rgba(148, 163, 184, 0.35)'; ctx.fillRect(-r * 0.75, -r * 1.3, r * 0.25, r * 1.75);
        ctx.fillStyle = isLit ? '#fffbeb' : '#475569';
        ctx.beginPath(); ctx.ellipse(0, r * 0.45, r * 0.62, r * 0.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      } else {
        // flat round pendant
        ctx.fillStyle = '#1f2937';
        ctx.beginPath(); ctx.ellipse(x, lampY, r * 2.2, r * 0.5, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = isLit ? '#f0f9ff' : '#475569';
        ctx.beginPath(); ctx.ellipse(x, lampY, r * 2.0, r * 0.25, 0, 0, Math.PI * 2); ctx.fill();
      }
      if (isLit) { ctx.save(); ctx.shadowColor = light.color; ctx.shadowBlur = 16; ctx.fillStyle = 'rgba(255, 251, 235, 0.9)'; ctx.beginPath(); ctx.arc(x, lampY + (light.style === 'track' ? r * 0.45 : 0), r * 0.35, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    });
    ctx.restore();
  }

  function drawBaskLampFixture(ctx, tank) {
    const bl = getBaskLamp();
    if (bl.id === 'none') return;
    const spot = (state._hardNorm || []).find(x => x.bask);
    const x = tank.x + (spot ? spot.cx : 0.78) * tank.w;
    const r = Math.max(8, tank.w * 0.045);
    const roofY = spot && spot.roof != null ? tank.y + spot.roof * tank.h - r * 1.4 : tank.y - tank.h * 0.1;
    const y = Math.max(r * 1.85, Math.min(roofY, tank.y + (spot ? spot.top * tank.h : 0) - r * 5.5));
    if (SJ._capGear) SJ._capGear.push({ t: 'bask', x, y, r, uvb: !!bl.uvb });   // 🧊 3D view
    const on = !!(state.computed.isBaskLampOn || state.computed.isLightActuallyOn);
    if (on) {
      const tgtY = Math.max(y + tank.h * 0.3, spot ? tank.y + spot.top * tank.h : tank.y + tank.h * 0.2);   // beam never shorter than ~⅓ of the tank
      // straight top-down falloff: always visible, whatever the water level / land height
      const gr = ctx.createLinearGradient(0, y, 0, tgtY + r * 1.5);
      gr.addColorStop(0, bl.uvb ? 'rgba(253, 230, 138, 0.5)' : 'rgba(253, 186, 116, 0.48)');
      gr.addColorStop(0.75, bl.uvb ? 'rgba(253, 230, 138, 0.22)' : 'rgba(253, 186, 116, 0.2)');
      gr.addColorStop(1, 'rgba(253, 186, 116, 0)');
      ctx.fillStyle = gr;
      ctx.beginPath(); ctx.moveTo(x - r * 0.8, y + r * 0.4); ctx.lineTo(x + r * 0.8, y + r * 0.4); ctx.lineTo(x + r * 3.2, tgtY + r); ctx.lineTo(x - r * 3.2, tgtY + r); ctx.closePath(); ctx.fill();
    }
    // clamp arm + dome: the arm runs to the nearer outside edge of the glass and clamps there,
    // so it never stands over the basking land (a turtle up there must not look like it is climbing the lamp)
    if (['track', 'hanging'].includes(getLight().style)) {
      // with ceiling lighting the basking lamp hangs from the same rail / ceiling
      const railY = Math.max(6, tank.y * 0.16);
      ctx.strokeStyle = getLight().style === 'track' ? '#111827' : 'rgba(203, 213, 225, 0.7)'; ctx.lineWidth = Math.max(1.2, r * 0.18);
      ctx.beginPath(); ctx.moveTo(x, railY); ctx.lineTo(x, y - r * 0.9); ctx.stroke();
    } else {
      const sideR = x > tank.x + tank.w / 2;
      const ex = sideR ? tank.x + tank.w + r * 0.55 : tank.x - r * 0.55;
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = Math.max(1.2, r * 0.18); ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - r * 0.85); ctx.lineTo(x + (sideR ? r * 0.8 : -r * 0.8), y - r * 1.7); ctx.lineTo(ex, y - r * 1.7); ctx.lineTo(ex, tank.y + r * 0.9); ctx.stroke();
      ctx.fillStyle = '#475569';
      ctx.fillRect(ex - r * 0.35, tank.y - r * 0.15, r * 0.7, r * 1.1);
    }
    ctx.fillStyle = '#334155';
    ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.lineTo(x + r, y + r * 0.3); ctx.lineTo(x - r, y + r * 0.3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = on ? (bl.uvb ? '#fef3c7' : '#fed7aa') : '#64748b';
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.3, r * 0.72, r * 0.2, 0, 0, Math.PI * 2); ctx.fill();
  }

  function drawEquipmentOutside(ctx, tank, canvasH) {
    const t = performance.now() * 0.003;
    const mode = state.wiringMode;
    const rimY = tank.y;

    // ---- rim-mounted gear (always shown unless photoreal photo-mode hides gear) ----
    const hideRim = !!(REAL_FX && SJ.HIDE_GEAR_REAL && mode === 'off');
    if (!hideRim) state.selectedFilterIds.forEach(fid => {
      const f = FILTERS.find(x => x.id === fid);
      if (!f) return;
      if (f.type === 'hob') {
        const hx = hobXOf(tank, fid), hw = f.small ? 18 : 24;
        if (REAL_FX) {
          const hg = ctx.createLinearGradient(hx - 24, rimY - 16, hx + 24, rimY - 16);
          hg.addColorStop(0, '#0f172a'); hg.addColorStop(0.3, '#334155'); hg.addColorStop(0.75, '#1e293b'); hg.addColorStop(1, '#090e1a');
          ctx.fillStyle = hg; ctx.beginPath(); ctx.roundRect(hx - hw, rimY - 16, hw * 2, 20, 4); ctx.fill();
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)'; ctx.lineWidth = 0.8; ctx.stroke();
          ctx.fillStyle = 'rgba(255, 255, 255, 0.14)'; ctx.fillRect(hx - hw + 2, rimY - 15, hw * 2 - 4, 1.5);
        } else {
          ctx.fillStyle = '#334155';
          ctx.beginPath();
          ctx.roundRect(hx - hw, rimY - 16, hw * 2, 20, 4);
          ctx.fill();
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(hx - hw, rimY - 16, hw * 2, 4);
        }
      } else if (f.type === 'overhead') {
        const ox = tank.x + tank.w * 0.12;
        const ow = tank.w * 0.76;
        if (REAL_FX) {
          const og = ctx.createLinearGradient(ox, rimY - 20, ox, rimY - 2);
          og.addColorStop(0, '#334155'); og.addColorStop(0.45, '#1e293b'); og.addColorStop(1, '#0f172a');
          ctx.fillStyle = og;
        } else ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.roundRect(ox, rimY - 20, ow, 18, 3);
        ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.38)';
        ctx.lineWidth = 1;
        for (let k = 1; k < 3; k++) {
          ctx.beginPath();
          ctx.moveTo(ox + 4, rimY - 20 + k * 6);
          ctx.lineTo(ox + ow - 4, rimY - 20 + k * 6);
          ctx.stroke();
        }
      } else if (f.type === 'canister') {
        const { intakeX, outX } = canisterPipeX(tank, ensureCanisterPosKey(fid));
        [[intakeX, '#64748b'], [outX, '#0ea5e9']].forEach(([x, col]) => {
          const bendX = x + (x < tank.x + tank.w / 2 ? -10 : 10);
          if (REAL_FX) {
            ctx.save(); ctx.lineCap = 'round';
            ctx.strokeStyle = 'rgba(214, 238, 255, 0.32)'; ctx.lineWidth = 5;
            ctx.beginPath(); ctx.moveTo(x, rimY - 5); ctx.quadraticCurveTo(x, rimY - 17, bendX, rimY - 12); ctx.stroke();
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)'; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(x - 1, rimY - 5); ctx.quadraticCurveTo(x - 1, rimY - 16, bendX, rimY - 12.5); ctx.stroke();
            ctx.restore();
          } else {
            ctx.strokeStyle = col;
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(x, rimY - 6);
            ctx.quadraticCurveTo(x, rimY - 16, bendX, rimY - 12);
            ctx.stroke();
          }
        });
      }
    });
    const heater = getHeater();
    const hasRimFan = heater.cooling || (state.coolerId === 'fan_1' || state.coolerId === 'fan_cross');
    const rimBusy = [];
    state.selectedFilterIds.forEach(fid => {
      const flt = FILTERS.find(x => x.id === fid);
      if (flt?.type === 'hob') rimBusy.push([hobXOf(tank, fid), 28]);
      else if (flt?.type === 'overhead') rimBusy.push([tank.x + tank.w * 0.5, tank.w * 0.39]);
      else if (flt?.type === 'canister') {
        const { intakeX, outX } = canisterPipeX(tank, ensureCanisterPosKey(fid));
        rimBusy.push([intakeX, 14], [outX, 14]);
      }
    });
    state.hardscapeItems.filter(it => it.id === 'tt_topper').forEach(it => rimBusy.push([tank.x + it.nx * tank.w, tank.w * 0.22]));
    const fanSlots = [0.62, 0.38, 0.92, 0.08, 0.78, 0.22].map(f => tank.x + tank.w * f);
    const fanX = fanSlots.find(x => rimBusy.every(([bx, half]) => Math.abs(x - bx) >= half + 16)) ?? (tank.x + tank.w * 0.62);
    if (!hideRim && hasRimFan) {
      if (SJ._capGear) SJ._capGear.push({ t: 'fan', x: fanX });   // 🧊 3D view
      if (REAL_FX) {
        const fg = ctx.createLinearGradient(fanX - 15, rimY - 24, fanX + 15, rimY - 24);
        fg.addColorStop(0, '#0f172a'); fg.addColorStop(0.4, '#334155'); fg.addColorStop(1, '#090e1a');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.roundRect(fanX - 15, rimY - 24, 30, 22, 5); ctx.fill();
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)'; ctx.lineWidth = 0.9; ctx.stroke();
        ctx.fillStyle = '#020617'; ctx.beginPath(); ctx.arc(fanX, rimY - 13, 8.5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.roundRect(fanX - 14, rimY - 24, 28, 22, 4);
        ctx.fill();
      }
      ctx.save();
      ctx.translate(fanX, rimY - 13);
      ctx.rotate(t * 6);
      ctx.fillStyle = REAL_FX ? 'rgba(148, 163, 184, 0.65)' : '#93c5fd';
      for (let k = 0; k < 3; k++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.ellipse(4.6, 0, 4.6, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (mode === 'off') return;

    // ---- stand / cabinet ----
    const cabX = tank.x - 6;
    const cabW = tank.w + 12;
    const cabY = tank.y + tank.h + 6;
    const fsBot = document.body.classList.contains('tank-full') && state._fsPad ? state._fsPad.bot : 0;   // full screen: stop above the dock / sheet
    const cabH = Math.max(44, canvasH - fsBot - cabY - 26);   // leave a strip below the stand for the status label
    const floorY = cabY + cabH - 5;
    ctx.fillStyle = '#5b4330';
    ctx.fillRect(cabX - 4, cabY - 5, cabW + 8, 5);
    ctx.fillStyle = '#3b2a1e';
    ctx.fillRect(cabX, cabY, cabW, cabH);
    ctx.fillStyle = 'rgba(8, 6, 4, 0.78)';
    ctx.fillRect(cabX + 5, cabY + 4, cabW - 10, cabH - 9);

    const devs = getPowerDevices();
    const n = devs.length;
    const sockets = n <= 4 ? 4 : (n <= 6 ? 6 : n);
    const gap = Math.max(9, Math.min(13, Math.floor((cabW - 44) / Math.max(4, sockets))));
    const stripW = sockets * gap + 8;
    const stripH = 11;
    const stripX = Math.max(cabX + 8, cabX + cabW - stripW - 26);
    const stripY = mode === 'messy' ? floorY - stripH : cabY + cabH * 0.4;
    const sources = {};
    const bodyH = Math.min(cabH * 0.6, 70);
    const maxSlotX = Math.max(cabX + 24, stripX - 20);
    let slotX = cabX + 10;
    const fitCabW = (w) => Math.min(w, Math.max(14, maxSlotX - slotX));
    const dashed = (pts, col, w) => {
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      pts.slice(1).forEach(p => ctx.lineTo(p[0], p[1]));
      ctx.stroke();
      ctx.restore();
    };

    devs.forEach(d => {
      if (d.ftype === 'canister') {
        const bw = fitCabW(Math.max(18, Math.min(30, cabW * 0.12)));
        const by = floorY - bodyH;
        const { intakeX, outX } = canisterPipeX(tank, ensureCanisterPosKey(d.key));
        dashed([[slotX + bw * 0.3, by], [slotX + bw * 0.3, cabY - 2], [intakeX - 8, rimY + 6], [intakeX - 8, rimY - 10]], 'rgba(100, 116, 139, 0.55)', 3.5);
        dashed([[slotX + bw * 0.7, by], [slotX + bw * 0.7, cabY - 2], [outX + 8, rimY + 6], [outX + 8, rimY - 10]], 'rgba(14, 165, 233, 0.5)', 3.5);
        ctx.fillStyle = '#0f766e';
        ctx.beginPath();
        ctx.roundRect(slotX, by + 8, bw, bodyH - 8, 5);
        ctx.fill();
        ctx.fillStyle = '#134e4a';
        ctx.beginPath();
        ctx.roundRect(slotX - 2, by, bw + 4, 12, 4);
        ctx.fill();
        sources[d.key] = { x: slotX + bw - 3, y: by + 4, inCab: true };
        slotX = Math.min(maxSlotX - 16, slotX + bw + 10);
      } else if (d.ftype === 'sump') {
        const sw = fitCabW(Math.min(cabW * 0.3, 86));
        const sh = bodyH * 0.75;
        const sy = floorY - sh;
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(slotX, sy, sw, sh);
        ctx.fillStyle = 'rgba(14, 116, 144, 0.45)';
        ctx.fillRect(slotX + 1, sy + sh * 0.35, sw - 2, sh * 0.65 - 1);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(slotX + sw - 16, sy + sh - 18, 12, 14);
        const inX = state.filterPositions.sump_intake === 'right' ? tank.x + tank.w - 15 : tank.x + 15;
        dashed([[slotX + 8, sy], [slotX + 8, cabY - 2], [inX, rimY + tank.h - 6]], 'rgba(100, 116, 139, 0.55)', 3.5);
        sources[d.key] = { x: slotX + sw - 10, y: sy + sh - 18, inCab: true };
        slotX = Math.min(maxSlotX - 16, slotX + sw + 10);
      } else if (d.type === 'chiller' && !hasRimFan) {
        // External aquarium chiller unit inside cabinet (chiller_mini / chiller_comp)
        const cw = fitCabW(Math.max(22, Math.min(34, cabW * 0.14)));
        const ch = Math.min(bodyH * 0.85, 48);
        const cy = floorY - ch;
        const cx = slotX;
        dashed([[cx + cw * 0.3, cy], [cx + cw * 0.3, cabY - 2], [tank.x + tank.w * 0.72, rimY - 6]], 'rgba(56, 189, 248, 0.5)', 2.6);
        dashed([[cx + cw * 0.7, cy], [cx + cw * 0.7, cabY - 2], [tank.x + tank.w * 0.78, rimY - 6]], 'rgba(125, 211, 252, 0.5)', 2.6);
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 4); ctx.fill();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)'; ctx.lineWidth = 1.2; ctx.stroke();
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(cx + 4, cy + 5, cw - 8, 6);
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'; ctx.lineWidth = 1;
        for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(cx + 4, cy + 16 + k * 5); ctx.lineTo(cx + cw - 4, cy + 16 + k * 5); ctx.stroke(); }
        sources[d.key] = { x: cx + cw - 3, y: cy + 6, inCab: true };
        slotX = Math.min(maxSlotX - 16, slotX + cw + 10);
      } else if (d.ftype === 'sponge') {
        const py = floorY - 14;
        const pw = fitCabW(24);
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.roundRect(slotX, py, pw, 13, 3);
        ctx.fill();
        dashed([[slotX + pw * 0.5, py], [slotX + pw * 0.5, cabY - 2], [spongeXOf(tank, d.key), rimY - 4]], 'rgba(226, 232, 240, 0.45)', 1.4);
        sources[d.key] = { x: slotX + pw - 2, y: py + 2, inCab: true };
        slotX = Math.min(maxSlotX - 16, slotX + pw + 8);
      } else if (d.type === 'air') {
        const ap = getAirPump();
        const big = ap.kind === 'blower';
        const bw = fitCabW(big ? 38 : 26), bh = big ? 24 : 15;
        const py = floorY - bh - 1;
        ctx.fillStyle = big ? '#cbd5e1' : '#e5e7eb';
        ctx.beginPath();
        ctx.roundRect(slotX, py, bw, bh, big ? 7 : 4);
        ctx.fill();
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.7)';
        ctx.lineWidth = 1;
        for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(slotX + 4 + k * 4.5, py + 4); ctx.lineTo(slotX + 4 + k * 4.5, py + 11); ctx.stroke(); }
        airStoneXs(tank, ap).forEach(sx => dashed([[slotX + bw * 0.5, py], [slotX + bw * 0.5, cabY - 2], [airTubeX(tank, ap, sx), rimY - 4]], 'rgba(226, 232, 240, 0.45)', 1.4));
        sources[d.key] = { x: slotX + bw - 2, y: py + 3, inCab: true };
        slotX = Math.min(maxSlotX - 16, slotX + bw + 8);
      } else if (d.type === 'co2') {
        const ch = bodyH;
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.roundRect(slotX, floorY - ch, 13, ch, 5);
        ctx.fill();
        ctx.fillStyle = '#a78bfa';
        ctx.fillRect(slotX - 2, floorY - ch - 8, 17, 8);
        dashed([[slotX + 6, floorY - ch - 8], [slotX + 6, cabY - 2], [co2XOf(tank) + 4, tank.y + tank.h * 0.76]], 'rgba(226, 232, 240, 0.4)', 1.2);
        sources[d.key] = { x: slotX + 15, y: floorY - ch - 4, inCab: true };
        slotX = Math.min(maxSlotX - 16, slotX + 22);
      }
    });
    devs.forEach(d => {
      if (sources[d.key]) return;
      if (d.type === 'light') sources[d.key] = { x: tank.x + tank.w * 0.86, y: rimY - 9 };
      else if (d.type === 'heater') sources[d.key] = { x: heaterXOf(tank), y: tank.y - 4 };
      else if (d.type === 'wave') { const wg = waveGeom(tank); sources[d.key] = { x: wg.x - wg.dir * 4, y: tank.y - 4 }; }
      else if (d.type === 'chiller') sources[d.key] = { x: fanX + 14, y: rimY - 13 };
      else if (d.type === 'bask') { const bSpot = (state._hardNorm || []).find(x => x.bask); const bx = tank.x + (bSpot ? bSpot.cx : 0.78) * tank.w; sources[d.key] = { x: bx < tank.x + tank.w * 0.5 ? tank.x + 8 : tank.x + tank.w - 8, y: rimY - 6 }; }
      else if (d.ftype === 'hob') sources[d.key] = { x: hobXOf(tank, d.key) + (FILTERS.find(f => f.id === d.key)?.small ? 18 : 24), y: rimY - 8 };
      else if (d.ftype === 'internal') sources[d.key] = { x: internalXOf(tank, d.key) + 7, y: tank.y + tank.h * 0.16 };
      else if (d.ftype === 'overhead') sources[d.key] = { x: tank.x + tank.w * 0.88, y: rimY - 11 };
      else sources[d.key] = { x: tank.x + tank.w - 10, y: rimY - 4 };
    });

    // ---- power strip ----
    ctx.fillStyle = '#e2e8f0';
    ctx.beginPath();
    ctx.roundRect(stripX, stripY, stripW, stripH, 3);
    ctx.fill();
    for (let i = 0; i < sockets; i++) {
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(stripX + 10 + i * gap, stripY + stripH / 2, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(stripX, stripY + stripH / 2);
    ctx.quadraticCurveTo(stripX - 14, stripY + stripH / 2, stripX - 14, floorY);
    ctx.stroke();

    // ---- cables ----
    const tags = [];
    const rnd = (i, k) => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
    devs.forEach((d, i) => {
      const src = sources[d.key];
      const col = cableColor(d);
      const sx = stripX + 10 + i * gap;
      ctx.save();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      if (mode === 'neat') {
        const sb = stripY + stripH + 1;
        const low = sb + 13 + i * 1.6;
        const wallX = cabX + cabW - 8 - i * 2.4;
        const ceilY = cabY + 7 + i * 2.4;
        ctx.moveTo(sx, sb);
        ctx.bezierCurveTo(sx, low, wallX, low, wallX, sb);
        ctx.lineTo(wallX, ceilY);
        if (src.inCab) {
          ctx.lineTo(src.x, ceilY);
          ctx.lineTo(src.x, src.y);
        } else {
          const outX = tank.x + tank.w + 6 + i * 2.6;
          const rimLane = rimY - 2 - i * 2.2;
          ctx.lineTo(outX, cabY - 3);
          ctx.lineTo(outX, rimLane);
          ctx.lineTo(src.x, rimLane);
          ctx.lineTo(src.x, src.y);
        }
      } else {
        ctx.moveTo(sx, stripY);
        ctx.bezierCurveTo(
          sx + (rnd(i, 1) - 0.5) * 140, stripY - 30 - rnd(i, 2) * 60,
          src.x + (rnd(i, 3) - 0.5) * 120, src.y + 40 + rnd(i, 4) * 90,
          src.x, src.y
        );
        ctx.moveTo(sx, stripY);
        const lx = sx + (rnd(i, 5) - 0.5) * 80;
        ctx.bezierCurveTo(lx - 20, floorY - 4, lx + 30, floorY - 2, lx, floorY - 12);
      }
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(sx - 3.5, stripY + 1, 7, 9);
      ctx.fillStyle = col;
      ctx.fillRect(sx - 3.5, stripY + 7, 7, 3);
      ctx.restore();
      tags.push({ x: src.x, y: src.y, col, icon: cableIcon(d) }, { x: sx, y: stripY + stripH + 9, col, icon: cableIcon(d), plug: true });
    });
    // cable tags: a coloured label with the device's icon where the cable meets the device and under its plug
    ctx.save();
    ctx.font = '8px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    tags.forEach(g => {
      const w = 13, h = 11, x = g.x - w / 2, y = g.plug ? g.y - h / 2 : g.y - h - 3;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)'; ctx.beginPath(); ctx.roundRect(x - 1, y - 1, w + 2, h + 2, 3); ctx.fill();
      ctx.fillStyle = g.col; ctx.beginPath(); ctx.roundRect(x, y, w, h, 2.5); ctx.fill();
      ctx.fillStyle = '#0f172a'; ctx.fillText(g.icon, x + w / 2, y + h / 2 + 0.5);
    });
    ctx.restore();

    if (mode === 'neat' && n > 0) {
      ctx.fillStyle = 'rgba(241, 245, 249, 0.9)';
      const bx = tank.x + tank.w + 4;
      for (let y = cabY - 12; y > rimY + 8; y -= 26) ctx.fillRect(bx, y, n * 2.6 + 4, 2.5);
      const wx = cabX + cabW - 10 - (n - 1) * 2.4;
      for (let y = cabY + cabH * 0.22; y < stripY - 4; y += 18) ctx.fillRect(wx - 1, y, n * 2.4 + 3, 2.5);
    }

    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(226, 232, 240, 0.92)';
    const stripTotalW = Math.round(devs.reduce((a, b) => a + b.watts, 0) * 10) / 10;
    const dpr = Math.max(1, (typeof ctx.getTransform === 'function' ? ctx.getTransform().a : 0) || 1);
    const canvasW = ctx.canvas ? (ctx.canvas.width / dpr) : (tank.x + tank.w + 40);
    const truncW = (txt, maxW) => { let s = txt; while (s.length > 4 && ctx.measureText(s).width > maxW) s = s.slice(0, -2) + '…'; return s; };
    const stripLabel = truncW(`🔌 ${L('멀티탭', 'Power strip', '電源タップ')} ${sockets}${L('구', '', '口')} · ${stripTotalW}W`, Math.max(80, canvasW - 24));
    const slw = ctx.measureText(stripLabel).width;
    const stripBoxX = Math.max(8, Math.min(canvasW - slw - 16, stripX + stripW - slw - 6));
    ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
    ctx.beginPath();
    ctx.roundRect(stripBoxX, stripY - 16, slw + 8, 14, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(226, 232, 240, 0.95)';
    ctx.textAlign = 'left';
    ctx.fillText(stripLabel, stripBoxX + 4, stripY - 5);
    const statusRaw = mode === 'neat'
      ? L('✅ 드립 루프 · 케이블 타이 · 벽면 고정', '✅ Drip loops · cable ties · wall-mounted', '✅ ドリップループ・結束・壁面固定')
      : L('⚠️ 드립 루프 없음 · 엉킴 · 바닥에 둔 멀티탭', '⚠️ No drip loops · tangled · strip on floor', '⚠️ ドリップループなし・絡まり・床置き');
    const status = truncW(statusRaw, Math.max(90, canvasW - 26));
    const sw = ctx.measureText(status).width;
    const statBoxX = Math.max(8, Math.min(canvasW - sw - 18, cabX));
    ctx.fillStyle = 'rgba(2, 6, 23, 0.82)';
    ctx.beginPath();
    ctx.roundRect(statBoxX, cabY + cabH + 3, sw + 10, 15, 5);
    ctx.fill();
    ctx.fillStyle = mode === 'neat' ? '#6ee7b7' : '#fca5a5';
    ctx.fillText(status, statBoxX + 5, cabY + cabH + 14);
    ctx.textAlign = 'start';
  }

  // ---- Filtration check & wiring guide (Gear tab) ----
  const FILTER_INSTALL_TIPS = {
    canister: ['본체는 수조보다 낮게(받침대 안) 두고 호스가 꺾이지 않게 짧게 연결. 입수 스트레이너는 바닥에서 5cm 이상, 출수구는 수면 바로 아래.', 'Keep the body below the tank (inside the stand) with short, kink-free hoses. Intake 5cm+ above the substrate, outlet just under the surface.', '本体は水槽より低く（台の中）、ホースは折れないよう短く。吸水口は底から5cm以上、排水口は水面直下。'],
    hob: ['수조 뒷벽에 걸고 수위를 토출구 1~2cm 아래로 유지 (물 떨어지는 소리↓). 뒤쪽 벽과 5cm 이상 간격 필요.', 'Hang on the back glass; keep water 1–2cm below the spout to cut noise. Needs 5cm+ clearance behind.', '背面に掛け、水位は排水口の1〜2cm下に（落水音↓）。背面に5cm以上の隙間が必要。'],
    internal: ['흡착판으로 측면 유리에 붙이고 윗면이 수면 아래 2cm 이상 잠기게. 전원선은 수조 뒤로 빼기.', 'Suction-mount on the side glass, top at least 2cm under water. Route the cord behind the tank.', '吸盤で側面に固定し、上端は水面下2cm以上。コードは背面へ。'],
    sponge: ['에어펌프는 수면보다 높게 두거나 역류방지 밸브 설치 (정전 시 물 역류 방지). 스펀지는 한 달에 한 번 사육수로 헹굼.', 'Put the air pump above the waterline or fit a check valve. Rinse sponges monthly in tank water.', 'エアポンプは水面より高く置くか逆流防止弁を。スポンジは月1回飼育水ですすぐ。'],
    overhead: ['수조 위 덮개 자리를 차지 → 조명 위치를 먼저 정하기. 배수 구멍이 막히면 넘치니 정기 청소.', 'Sits where the lid goes — plan the light first. Clean drip holes to avoid overflow.', 'フタの位置を占有 → 照明配置を先に決める。排水穴の詰まりはあふれの原因。'],
    sump: ['오버플로우 배관 + 리턴펌프 구성. 정전 시 역류하는 물 양을 계산해 섬프 수위를 낮게 유지.', 'Overflow + return pump. Keep the sump low enough to hold the back-siphon in a power cut.', 'オーバーフロー配管＋リターンポンプ。停電時の逆流量を見込みサンプ水位は低めに。']
  };

  function checkFiltration() {
    const c = state.computed;
    const stock = getOtherStock(null);
    const reasons = [];
    const add = (level, text) => reasons.push({ level, text });
    const types = state.selectedFilterIds.map(id => FILTERS.find(f => f.id === id)?.type).filter(Boolean);

    if (!types.length) {
      add('bad', L('여과기가 없습니다', 'No filter installed', 'ろ過器がありません'));
    } else {
      const flowRate = c.circTurnover || c.turnover;
      const waveTag = c.waveLph > 0 ? L(' (수류모터 포함)', ' (incl. wave pump)', '（水流ポンプ込み）') : '';
      if (c.turnover < 4) add('bad', L(`순환 ${c.turnover}회/h → 부족 (노폐물이 고임)`, `Turnover ${c.turnover}x/h → too low`, `循環 ${c.turnover}回/h → 不足`));
      else if (flowRate > 10) {
        const gentle = stock.filter(o => o.sp.flowPref === 'low');
        add(gentle.length ? 'warn' : 'info', gentle.length
          ? L(`순환 ${flowRate}회/h${waveTag}로 강함 → ${joinNames(gentle)} 스트레스. 출수구를 벽 쪽으로 돌리거나 유량 조절`, `Strong ${flowRate}x/h${waveTag} → stresses ${joinNames(gentle)}; aim outlet at the glass`, `循環 ${flowRate}回/h${waveTag}で強い → ${joinNames(gentle)}にストレス。排水を壁側へ`)
          : L(`순환 ${flowRate}회/h${waveTag}로 강한 편 (계류어·수초항엔 적합)`, `Strong ${flowRate}x/h${waveTag} (fine for stream fish & planted tanks)`, `循環 ${flowRate}回/h${waveTag}で強め（渓流魚・水草水槽向き）`));
      } else add('ok', L(`순환 ${c.turnover}회/h · 적정`, `Turnover ${c.turnover}x/h · good`, `循環 ${c.turnover}回/h · 適正`));
      const fp = c.flowPat;
      if (fp && fp.loop === 'clash') add('warn', L(`마주 보는 물줄기가 수조 가운데에서 부딪혀 서로 약해져요 (체감 순환 약 ${c.effTurnover}회/h) → 출수 방향을 한쪽으로 맞추거나 높이를 다르게`, `Opposing streams collide mid-tank and weaken each other (felt turnover ≈ ${c.effTurnover}x/h) → aim the outlets the same way round, or at different heights`, `向かい合う水流が水槽の中央でぶつかり弱め合います（体感の循環 約${c.effTurnover}回/h）→ 吐出の向きをそろえるか、高さを変える`));
      else if (fp && fp.dead >= 0.35) add('warn', L(`물줄기가 수조 길이의 약 ${Math.round(fp.dead * 100)}%에 닿지 않아요 (정체 구역에 찌꺼기가 쌓임) → 출수구를 긴 쪽으로 향하게 하거나 수류 모터 추가`, `The streams do not reach about ${Math.round(fp.dead * 100)}% of the tank's length (debris settles in the still water) → aim the outlet along the tank or add a circulation pump`, `水流が水槽の長さの約${Math.round(fp.dead * 100)}%に届きません（よどみにゴミがたまる）→ 吐出を長辺方向へ向けるか水流ポンプを追加`));
      else if (fp && fp.loop === 'gyre') add('ok', L('위·아래 물줄기가 서로 반대로 흘러 크게 한 바퀴 도는 순환', 'Upper and lower streams run opposite ways: one large loop', '上下の水流が逆向きに流れ、大きく一周する循環'));
      else if (fp && fp.loop === 'one') add('ok', L('물줄기가 한 방향으로 도는 순환', 'The streams circulate one way round', '水流が一方向に回る循環'));

      if (c.stockingPct > 100) add('bad', L(`생물 여과 용량 초과 (${c.stockingPct}%) → 여과재가 많은 여과기 추가`, `Bio-filter overloaded (${c.stockingPct}%)`, `生物ろ過の容量超過（${c.stockingPct}%）`));
      else if (c.stockingPct > 80) add('warn', L(`생물 여과 여유 ${100 - c.stockingPct}% → 추가 입수는 신중하게`, `Only ${100 - c.stockingPct}% bio headroom left`, `生物ろ過の余裕 ${100 - c.stockingPct}%`));
      else add('ok', L(`생물 여과 여유 ${100 - c.stockingPct}%`, `${100 - c.stockingPct}% bio headroom`, `生物ろ過の余裕 ${100 - c.stockingPct}%`));

      if (c.dissolvedO2 < 5.5) add('warn', L(`용존산소 ${c.dissolvedO2}mg/L → 수면 흔들림·기포기 필요`, `DO ${c.dissolvedO2}mg/L → add surface agitation`, `溶存酸素 ${c.dissolvedO2}mg/L → 水面攪拌が必要`));
      const hasBreedingShrimp = stock.some(o => o.sp.shape === 'shrimp' && !['sh_amano', 'sh_pinocchio'].includes(o.sp.id));
      if (hasBreedingShrimp && types.some(tp => tp !== 'sponge') && !types.includes('sponge')) {
        add('warn', L('새우가 있으면 입수구에 스펀지 필수 (치비 흡입 방지)', 'With shrimp, fit an intake sponge', 'エビがいるなら吸水口にスポンジ必須'));
      }
    }

    const perFilter = state.selectedFilterIds.map(fid => {
      const f = FILTERS.find(x => x.id === fid);
      if (!f) return null;
      const lo = Math.round(f.lph / 10);
      const hi = Math.round(f.lph / 4);
      const ok = c.netL >= lo && c.netL <= hi;
      const verdict = ok ? L('적합', 'good fit', '適合') : (c.netL < lo ? L('수조에 비해 강함', 'strong for this tank', '水槽に対して強い') : L('수조에 비해 약함', 'weak for this tank', '水槽に対して弱い'));
      return {
        name: loc(f.name),
        level: ok ? 'ok' : 'warn',
        tip: tri(FILTER_INSTALL_TIPS[f.type] || FILTER_INSTALL_TIPS.canister),
        fitText: L(`권장 수조 약 ${lo}~${hi}L · 현재 ${c.netL}L → ${verdict}`, `For ≈${lo}–${hi}L · now ${c.netL}L → ${verdict}`, `推奨 約${lo}〜${hi}L · 現在 ${c.netL}L → ${verdict}`)
      };
    }).filter(Boolean);

    const level = reasons.some(r => r.level === 'bad') ? 'bad' : (reasons.some(r => r.level === 'warn') ? 'warn' : 'ok');
    return { level, reasons, perFilter };
  }

  // ---- fit hints for the equipment step ----
  const LIGHT_LV = (i) => ['', L('저광', 'Low', '弱光'), L('중광', 'Medium', '中光'), L('고광', 'High', '強光')][i];
  function lightLevelFor(l, bright) {
    if (!l || !l.watts) return 0;
    const b = bright == null ? 100 : Math.max(10, Math.min(100, Number(bright) || 100));
    const wpl = (l.watts * (b / 100)) / Math.max(1, state.computed.netL || 1);
    return wpl < 0.25 ? 1 : (wpl < 0.55 ? 2 : 3);
  }
  function plantLightNeed(item) {
    const rank = { '저광': 1, '중광': 2, '고광': 3 };
    if (item && typeof item === 'object') {
      const k = item.lightNeed?.ko || '';
      if (k) return rank[k] || 2;
      const en = item.lightNeed?.en || '';
      return en === 'Low' ? 1 : (en === 'High' ? 3 : 2);
    }
    return (state.plantItems || []).reduce((m, it) => Math.max(m, rank[PLANTS.find(p => p.id === it.id)?.lightNeed?.ko] || 0), 0);
  }
  function stockTempRange() {
    const sp = Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0).map(([id]) => SPECIES.find(x => x.id === id)).filter(Boolean);
    if (!sp.length) return null;
    return [Math.max(...sp.map(x => x.temp[0])), Math.min(...sp.map(x => x.temp[1]))];
  }
  const HEATER_USE = {
    none: () => L('토종어·금붕어·송사리', 'Native fish, goldfish, medaka', '日本の淡水魚・金魚・メダカ'),
    heater_25: () => L('열대어 일반·새우', 'Most tropical fish, shrimp', '一般的な熱帯魚・エビ'),
    heater_27: () => L('고온성 열대어·치료', 'Warm-water tropicals, treatment', '高温性の熱帯魚・治療'),
    heater_28: () => L('디스커스·라미레지·고수온 열대어', 'Discus, ram cichlids, warm tropicals', 'ディスカス・ラミレジィ・高水温熱帯魚'),
    chiller_18: () => L('우파루파·계류어', 'Axolotls, stream fish', 'ウーパールーパー・渓流魚')
  };
  function heaterHintHTML(h) {
    const r = stockTempRange();
    if (!r) return `<span class="choice-meta" style="color:var(--c-info)">${L('용도', 'For', '用途')}: ${HEATER_USE[h.id] ? HEATER_USE[h.id]() : ''}</span>`;
    if (r[0] > r[1]) return `<span class="choice-meta" style="color:var(--c-warn)">${L('지금 생물들의 적정 수온이 겹치지 않아요', 'Your livestock have no shared temperature range', '今の生体の適温が重なりません')}</span>`;
    const T = heatCalc(h).temp;
    return T >= r[0] && T <= r[1]
      ? `<span class="choice-meta" style="color:var(--c-ok)">👍 ${L('지금 생물에 알맞음', 'Suits your livestock', '今の生体に適合')} (${r[0]}~${r[1]}°C)</span>`
      : `<span class="choice-meta" style="color:var(--c-warn)">${L('적정 수온 밖', 'Outside their range', '適温の範囲外')} (${r[0]}~${r[1]}°C)</span>`;
  }
  function lightHintHTML(l) {
    const on = l.id === state.lightId, lv = lightLevelFor(on ? getLight() : l, on ? state.lightBrightness : undefined);   // the one in use: with the lamps that hang there
    if (!lv) return '';
    const need = plantLightNeed();
    const base = `${L('이 수조에서', 'In this tank', 'この水槽で')} ${LIGHT_LV(lv)}`;
    if (!need) return `<span class="choice-meta" style="color:var(--c-info)">${base}${lv === 3 ? L(' · CO₂ 권장', ' · CO₂ advised', ' · CO₂推奨') : ''}</span>`;
    if (need === 2 && lv === 1) return `<span class="choice-meta" style="color:var(--c-info)">${base} · ${L('중광 수초도 자라지만 느려요', 'medium-light plants grow, but slowly', '中光の水草も育ちますがゆっくりです')}</span>`;
    return lv >= need
      ? `<span class="choice-meta" style="color:var(--c-ok)">👍 ${base} · ${L('지금 수초에 충분', 'enough for your plants', '今の水草に十分')}</span>`
      : `<span class="choice-meta" style="color:var(--c-warn)">${base} · ${L(`수초에 ${LIGHT_LV(need)} 필요`, `plants need ${LIGHT_LV(need)}`, `水草に${LIGHT_LV(need)}が必要`)}</span>`;
  }

  function renderFiltrationCheckHTML() {
    const c = state.computed;
    const fc = checkFiltration();
    const noPickYet = !state.selectedFilterIds.length && !Object.values(state.stockCounts || {}).some(n => n > 0);
    const turnPct = Math.min(100, (c.turnover / 15) * 100);
    const bioPct = Math.min(100, c.stockingPct);
    return `
      <div class="section-block">
        <div class="section-label">
          <span>${L('🧪 여과 능력 체크', '🧪 Filtration Check', '🧪 ろ過能力チェック')}</span>
          ${noPickYet ? `<span class="compat-badge" style="color:var(--c-skyl);border-color:rgba(56,189,248,.5);background:rgba(56,189,248,.12)">${L('선택 전', 'Not chosen', '未選択')}</span>` : `<span class="compat-badge ${fc.level}">${COMPAT_LABEL[fc.level]()}</span>`}
        </div>
        <div class="gauge">
          <div class="gauge-label"><span>${L('순환 횟수 (권장 4~10회/h)', 'Turnover (ideal 4–10x/h)', '循環回数（推奨 4〜10回/h）')}</span><strong>${c.turnover}x/h</strong></div>
          <div class="gauge-track turnover"><div class="gauge-fill" style="width:${turnPct}%"></div></div>
        </div>
        <div class="gauge">
          <div class="gauge-label"><span>${L('생물 여과 사용률', 'Bio-filter load', '生物ろ過の負荷')}</span><strong>${c.stockingPct}%</strong></div>
          <div class="gauge-track"><div class="gauge-fill ${c.stockingPct > 100 ? 'bad' : (c.stockingPct > 80 ? 'warn' : '')}" style="width:${bioPct}%"></div></div>
        </div>
        ${noPickYet
          ? `<div class="compat-box info"><div class="compat-reason info">• ${L(`실수량 ${c.netL}L 수조예요. 👍 표시된 여과기는 혼자서 권장 순환(시간당 4~10회)을 맞춰요.`, `This tank holds ${c.netL} L net. Filters marked 👍 reach the ideal 4–10 turnovers per hour on their own.`, `実水量${c.netL}Lの水槽です。👍の付いたろ過器は単体で推奨循環（1時間に4〜10回）を満たします。`)}</div></div>`
          : `<div class="compat-box ${fc.level}">
          ${fc.reasons.map(r => `<div class="compat-reason ${r.level}">• ${r.text}</div>`).join('')}
        </div>`}
        ${fc.perFilter.length ? `
          <div class="modal-section-title">🛠 ${L('설치 방법 (위 수조에 설치 모습 표시)', 'How to install (shown in the tank above)', '設置方法（上の水槽に表示）')}</div>
          <div class="need-list">
            ${fc.perFilter.map(p => `<div class="need-item ${p.level}"><span><strong>${p.name}</strong><br>${p.tip}<br><span class="gauge-hint">${p.fitText}</span></span></div>`).join('')}
          </div>` : ''}
      </div>`;
  }

  const WIRING_LABEL = {
    off: () => L('전선 숨김', 'Hide cables', '配線を隠す'),
    neat: () => L('✅ 정리된 배선', '✅ Tidy wiring', '✅ 整理した配線'),
    messy: () => L('⚠️ 정리 전 모습', '⚠️ Before tidying', '⚠️ 整理前')
  };
  const WIRING_TIPS = [
    ['드립 루프: 콘센트 앞에서 전선을 U자로 늘어뜨려, 전선을 타고 흐른 물이 콘센트가 아닌 바닥으로 떨어지게', 'Drip loop: let each cord dip into a U below the socket so water drips off before reaching it', 'ドリップループ：コンセント手前でコードをU字に垂らし、伝った水を下に落とす'],
    ['멀티탭은 바닥이 아닌 받침대 벽면 높은 곳에 고정 (물 넘침·누수 대비)', 'Mount the strip high on the stand wall, never on the floor', 'タップは床でなく台の壁面高めに固定'],
    ['누전 차단 기능이 있는 멀티탭을 쓰고 정격 용량(W)을 확인', 'Use a strip with leakage protection and check its rated wattage', '漏電遮断付きタップを使い定格容量を確認'],
    ['플러그마다 라벨(여과기·히터·조명)을 붙여 환수 때 필요한 것만 끄기', 'Label each plug so you can switch off just what you need', 'プラグにラベルを貼り必要な機器だけ切る'],
    ['환수 전엔 히터부터 끄기 (물 밖에서 가열되면 파손 위험)', 'Unplug the heater before water changes (it can crack in air)', '換水前はヒーターを先に切る（空気中で加熱すると破損）'],
    ['케이블 타이로 수조 뒤 한쪽에 묶고, 조명은 타이머에 연결', 'Bundle cords to one side behind the tank; put lights on a timer', '結束バンドで背面の片側にまとめ、照明はタイマーへ']
  ];

  function renderWiringGuideHTML() {
    const devs = getPowerDevices();
    const n = devs.length;
    const sockets = n <= 4 ? 4 : (n <= 6 ? 6 : n);
    const totalW = Math.round(devs.reduce((a, d) => a + d.watts, 0) * 10) / 10;
    return `
      <div class="section-block">
        <div class="section-label">
          <span>${L('🔌 전선·배선 보기', '🔌 Wiring View', '🔌 配線ビュー')}</span>
          <span>${n}${L('개 장치', ' devices', '台')} · ${totalW}W</span>
        </div>
        <div class="grid-3">
          ${['off', 'neat', 'messy'].map(m => `<button type="button" class="btn btn-sm ${state.wiringMode === m ? 'active' : ''}" data-wiring-mode="${m}">${WIRING_LABEL[m]()}</button>`).join('')}
        </div>
        <div class="need-list">
          ${devs.map((d, i) => `<div class="need-item"><span><span class="plug-dot" style="background:${cableColor(d)}"></span>${cableIcon(d)} ${L(`${i + 1}번 콘센트`, `Socket ${i + 1}`, `${i + 1}口目`)} · ${d.name}</span><span class="gauge-hint">${d.watts}W</span></div>`).join('') || `<div class="need-item"><span>${L('전원이 필요한 장치가 없습니다', 'No powered devices', '電源が必要な機器はありません')}</span></div>`}
        </div>
        <div class="shop-summary">🔌 ${L(`멀티탭 ${sockets}구 이상 권장 (총 ${totalW}W)`, `Use a ${sockets}+ socket strip (${totalW}W total)`, `${sockets}口以上のタップ推奨（合計 ${totalW}W）`)}</div>
        <div class="compat-box ok">
          <div class="compat-head">💡 ${L('전선 정리 요령', 'Cable management tips', '配線のコツ')}</div>
          ${WIRING_TIPS.map(tip => `<div class="compat-reason">• ${tri(tip)}</div>`).join('')}
        </div>
      </div>`;
  }

  function applyWiringClass() {
    const band = document.getElementById('pinnedTankBand');
    if (band) band.classList.toggle('wiring', state.wiringMode !== 'off');
  }

  function syncWiringAuto() {
    const inGear = state.view === 'shop' && state.mainTab === 'gear';
    if (inGear && state.wiringMode === 'off' && !state.wiringUserOff) {
      state.wiringMode = 'neat';
      state.wiringAuto = true;
    } else if (!inGear && state.wiringAuto) {
      state.wiringMode = 'off';
      state.wiringAuto = false;
    }
    applyWiringClass();
  }


  function drawFlowBlueprintDiagram() {
    const canvas = document.getElementById('flowBlueprintCanvas');
    const summaryEl = document.getElementById('flowSummaryBox');
    if (!canvas || !summaryEl) return;

    const { W, H, dpr } = fitCanvasToDisplay(canvas);
    if (!W || !H) return;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const bx = 24;
    const by = 24;
    const bw = W - 48;
    const bh = H - 42;

    ctx.fillStyle = '#09152b';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, bw, bh);

    ctx.fillStyle = 'rgba(148, 163, 184, 0.65)';
    ctx.font = '11px sans-serif';
    ctx.fillText(L('수류 벡터 도면', 'FLOW VECTOR DIAGRAM', '水流ベクトル図'), bx + 8, by - 7);

    if (state.selectedFilterIds.length === 0) {
      ctx.fillStyle = '#f87171';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(L('여과기 없음 · 수류 정체', 'NO FILTER / STAGNANT FLOW', 'ろ過器なし・水流停滞'), bx + 18, by + bh / 2);
      summaryEl.textContent = state.lang === 'en'
        ? '⚠️ No filter active. Add a filter in Tab ③ Gear.'
        : (state.lang === 'ja' ? '⚠️ ろ過器が選択されていません。③機器タブで追加してください。' : '⚠️ 여과기가 선택되지 않아 수류가 정체되어 있습니다.');
      return;
    }

    const notes = [];
    const fpat = state.computed.flowPat || {};
    const meetPx = fpat.loop === 'clash' && fpat.meetX != null ? bx + bw * fpat.meetX : null;
    const stopR = (x) => (meetPx == null ? x : Math.min(x, meetPx - 10)), stopL = (x) => (meetPx == null ? x : Math.max(x, meetPx + 10));   // a stream ends where it meets the opposing one
    ((fpat.dead || 0) >= 0.35 ? fpat.deadCells : []).forEach(i => { ctx.fillStyle = 'rgba(248, 113, 113, 0.13)'; ctx.fillRect(bx + bw * i / 24, by + 1, bw / 24 + 0.5, bh - 2); });
    function drawArrow(x1, y1, x2, y2, color, dashed = false) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 2.3;
      if (dashed) ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.setLineDash([]);

      const ang = Math.atan2(y2 - y1, x2 - x1);
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - 8.5 * Math.cos(ang - 0.42), y2 - 8.5 * Math.sin(ang - 0.42));
      ctx.lineTo(x2 - 8.5 * Math.cos(ang + 0.42), y2 - 8.5 * Math.sin(ang + 0.42));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    state.selectedFilterIds.forEach(fid => {
      const f = FILTERS.find(x => x.id === fid);
      if (!f) return;
      const fName = loc(f.name);

      if (f.type === 'canister') {
        const pos = ensureCanisterPosKey(fid);
        const inCoords = {
          left_back: [bx + 18, by + 22],
          right_back: [bx + bw - 18, by + 22],
          rear_left: [bx + bw * 0.25, by + 18],
          rear_right: [bx + bw * 0.75, by + 18]
        }[pos.intake] || [bx + 18, by + 22];

        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(inCoords[0], inCoords[1], 6.5, 0, Math.PI * 2);
        ctx.fill();
        drawArrow(inCoords[0] + (inCoords[0] < bx + bw / 2 ? 28 : -28), inCoords[1] + 22, inCoords[0], inCoords[1], '#fbbf24', true);

        if (pos.outflow === 'left_to_right') {
          drawArrow(bx + 16, by + bh * 0.35, stopR(bx + bw - 20), by + bh * 0.35, '#38bdf8');
          if (meetPx == null) drawArrow(bx + bw - 24, by + bh * 0.45, bx + 26, by + bh * 0.78, '#2dd4bf', true);
        } else if (pos.outflow === 'right_to_left') {
          drawArrow(bx + bw - 16, by + bh * 0.35, stopL(bx + 20), by + bh * 0.35, '#38bdf8');
          if (meetPx == null) drawArrow(bx + 24, by + bh * 0.45, bx + bw - 26, by + bh * 0.78, '#2dd4bf', true);
        } else if (pos.outflow === 'rear_left_front') {
          drawArrow(bx + bw * 0.25, by + 16, bx + bw * 0.35, by + bh - 16, '#38bdf8');
          drawArrow(bx + bw * 0.40, by + bh - 18, bx + bw * 0.78, by + bh * 0.35, '#2dd4bf', true);
        } else {
          drawArrow(bx + bw * 0.75, by + 16, bx + bw * 0.65, by + bh - 16, '#38bdf8');
          drawArrow(bx + bw * 0.60, by + bh - 18, bx + bw * 0.22, by + bh * 0.35, '#2dd4bf', true);
        }
        const inLbl = loc(CANISTER_INTAKE_OPTS.find(o => o.id === pos.intake)?.label);
        const outLbl = loc(CANISTER_OUTFLOW_OPTS.find(o => o.id === pos.outflow)?.label);
        notes.push(`• ${fName}: ${inLbl} → ${outLbl}`);
      } else if (f.type === 'sponge') {
        const spPos = state.filterPositions['sponge_pos_' + fid] || state.filterPositions.sponge_pos || 'left_rear';
        const spOwn = slidNx('sponge_x_' + fid, 0.05), sx = spOwn !== null ? bx + bw * spOwn : (spPos.includes('right') ? bx + bw - 26 : (spPos === 'center_rear' ? bx + bw * 0.5 : bx + 26));
        const sy = by + 24;
        ctx.fillStyle = '#2dd4bf';
        ctx.beginPath();
        ctx.arc(sx, sy, 7, 0, Math.PI * 2);
        ctx.fill();
        drawArrow(sx, sy, bx + bw * 0.5, by + bh - 16, '#2dd4bf', true);
        notes.push(`• ${fName}: ${f.lph} L/h`);
      } else if (f.type === 'hob') {
        const hPos = state.filterPositions['hob_pos_' + fid] || state.filterPositions.hob_pos || 'rear_center';
        const hx = bx + bw * (slidNx('hob_x_' + fid, 0.08) ?? (hPos.includes('left') ? 0.22 : (hPos.includes('right') ? 0.78 : 0.5)));
        drawArrow(hx, by + 12, hx, by + bh - 16, '#38bdf8');
        notes.push(`• ${fName}: ${f.lph} L/h`);
      } else if (f.type === 'internal') {
        const explicitI = state.filterPositions['internal_pos_' + fid];
        const iPos = explicitI || state.filterPositions.internal_pos || 'right_to_left';
        const kI = dupIdxOf(fid, 'internal');
        const iLeft = explicitI ? iPos === 'left_to_right' : (kI % 2 ? iPos !== 'left_to_right' : iPos === 'left_to_right');
        if (iLeft) drawArrow(bx + 16, by + bh * 0.5, stopR(bx + bw - 18), by + bh * 0.5, '#38bdf8');
        else drawArrow(bx + bw - 16, by + bh * 0.5, stopL(bx + 18), by + bh * 0.5, '#38bdf8');
        notes.push(`• ${fName}: ${f.lph} L/h`);
      } else if (f.type === 'overhead') {
        const inX = state.filterPositions.overhead_intake === 'right' ? bx + bw - 24 : bx + 24;
        const outX = state.filterPositions.overhead_outflow === 'left' ? bx + 24 : bx + bw - 24;
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(inX, by + 20, 6.5, 0, Math.PI * 2);
        ctx.fill();
        drawArrow(outX, by + 16, inX, by + bh - 18, '#38bdf8');
        notes.push(`• ${fName}: ${f.lph} L/h`);
      } else if (f.type === 'sump') {
        const inX = state.filterPositions.sump_intake === 'right' ? bx + bw - 22 : bx + 22;
        const outX = state.filterPositions.sump_outflow === 'left' ? bx + 22 : bx + bw - 22;
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(inX - 6, by + 14, 12, 12);
        drawArrow(outX, by + 20, inX, by + bh - 18, '#38bdf8');
        notes.push(`• ${fName}: ${f.lph} L/h`);
      }
    });

    if (getWavePump().id !== 'none') {   // circulation pump: a wide stream from its side glass
      const left = (state.wavePump || {}).side !== 'right', y = by + bh * 0.62;
      if (left) drawArrow(bx + 14, y, stopR(bx + bw * 0.8), y, '#a78bfa'); else drawArrow(bx + bw - 14, y, stopL(bx + bw * 0.2), y, '#a78bfa');
      notes.push(`• ${loc(getWavePump().name)}: ${state.computed.waveLph} L/h`);
    }
    if (meetPx != null) {                // where the streams collide: a burst, and the water rolling away to both sides
      ctx.save();
      ctx.strokeStyle = '#f87171'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + 0.3; ctx.beginPath(); ctx.moveTo(meetPx + Math.cos(a) * 4, by + bh * 0.4 + Math.sin(a) * 4); ctx.lineTo(meetPx + Math.cos(a) * 10, by + bh * 0.4 + Math.sin(a) * 10); ctx.stroke(); }
      ctx.restore();
      drawArrow(meetPx - 6, by + bh * 0.52, meetPx - 34, by + bh * 0.8, '#f87171', true);
      drawArrow(meetPx + 6, by + bh * 0.52, meetPx + 34, by + bh * 0.8, '#f87171', true);
      notes.push(L(`⚠️ 마주 보는 물줄기가 부딪혀 약해져요 · 체감 순환 약 ${state.computed.effTurnover}회/h (합계 ${state.computed.circTurnover}회/h)`, `⚠️ Opposing streams collide and weaken · felt turnover ≈ ${state.computed.effTurnover}x/h (total ${state.computed.circTurnover}x/h)`, `⚠️ 向かい合う水流がぶつかって弱まります · 体感の循環 約${state.computed.effTurnover}回/h（合計 ${state.computed.circTurnover}回/h）`));
    } else if (fpat.loop === 'gyre') notes.push(L('✅ 위·아래 물줄기가 반대로 흘러 크게 한 바퀴 돌아요', '✅ Upper and lower streams run opposite ways: one large loop', '✅ 上下の水流が逆向きで、大きく一周します'));
    if ((fpat.dead || 0) >= 0.35) notes.push(L(`⚠️ 붉게 칠한 곳(약 ${Math.round(fpat.dead * 100)}%)은 물줄기가 닿지 않는 정체 구역`, `⚠️ The red areas (about ${Math.round(fpat.dead * 100)}%) are still water no stream reaches`, `⚠️ 赤い部分（約${Math.round(fpat.dead * 100)}%）は水流が届かないよどみ`));

    summaryEl.innerHTML = notes.join('<br>');
  }

  // =========================================================================
  // 10-C. SELECTION (highlight · size change · delete for placed items)
  // =========================================================================
  const findPlacedItem = (uid) => state.hardscapeItems.find(x => x.uid === uid) || state.plantItems.find(x => x.uid === uid) || null;
  const placedKind = (it) => (state.hardscapeItems.includes(it) ? 'hardscape' : 'plant');

  // ✨ a plant or piece of hardscape that has just been put in (or swapped) pulses once, so it is easy to find in the tank
  const FLASH_MS = 1100;
  function drawNewFlash(ctx) {
    const B = state._itemBounds || [], seen = state._seenUids;
    if (!seen) { state._seenUids = new Set(B.map(b => b.uid)); return; }
    const fresh = B.filter(b => !seen.has(b.uid));
    fresh.forEach(b => seen.add(b.uid));
    if (seen.size > B.length + 40) state._seenUids = new Set(B.map(b => b.uid));   // forget removed items now and then
    if (fresh.length >= 1 && fresh.length <= 2 && !state.draggingUid) state._flash = { uid: fresh[fresh.length - 1].uid, t0: performance.now() };   // a whole setup arriving at once does not flash
    const f = state._flash;
    if (!f) return;
    const k = (performance.now() - f.t0) / FLASH_MS, b = B.find(x => x.uid === f.uid);
    if (k >= 1 || k < 0 || !b) { state._flash = null; return; }
    const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const z = state.zoom || 1, e = 1 - Math.pow(1 - k, 3), pad = (calm ? 6 : 4 + 22 * e) / z;
    ctx.save();
    if (b.rot) { ctx.translate(b.pivotX, b.pivotY); ctx.rotate(b.rot); ctx.translate(-b.pivotX, -b.pivotY); }
    ctx.globalAlpha = Math.max(0, 1 - k) * 0.95;
    ctx.strokeStyle = '#5eead4'; ctx.lineWidth = (calm ? 2.5 : 3.5 - 2 * e) / z;
    ctx.shadowColor = 'rgba(94, 234, 212, 0.9)'; ctx.shadowBlur = 12;
    const x = b.x - pad, y = b.y - pad, w = b.w + pad * 2, h = b.h + pad * 2, r = Math.min(14 / z + pad, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); ctx.stroke();
    ctx.restore();
  }
  function selPad(b) {
    const z = state.zoom || 1;
    return Math.min(4, Math.max(2, Math.min(b.w, b.h) * 0.14)) / z;
  }
  function drawSelection(ctx, canvasW) {
    drawNewFlash(ctx);
    if (state._multi) {
      const z = state.zoom || 1;
      (state.groupUids || []).forEach(uid => {
        const b = (state._itemBounds || []).find(x => x.uid === uid);
        if (!b) return;
        const p = selPad(b);
        ctx.save();
        if (b.rot) { ctx.translate(b.pivotX, b.pivotY); ctx.rotate(b.rot); ctx.translate(-b.pivotX, -b.pivotY); }
        ctx.fillStyle = 'rgba(94, 234, 212, 0.10)'; ctx.fillRect(b.x - p, b.y - p, b.w + p * 2, b.h + p * 2);
        ctx.strokeStyle = '#5eead4'; ctx.lineWidth = 2 / z; ctx.setLineDash([6 / z, 4 / z]); ctx.strokeRect(b.x - p, b.y - p, b.w + p * 2, b.h + p * 2);
        ctx.restore();
      });
      return;
    }
    if (!state.selectedUid) return;
    const b = (state._itemBounds || []).find(x => x.uid === state.selectedUid);
    if (!b) return;
    const pad = selPad(b);
    const x = b.x - pad, y = b.y - pad, w = b.w + pad * 2, h = b.h + pad * 2;
    ctx.save();
    if (b.rot) {
      ctx.translate(b.pivotX, b.pivotY);
      ctx.rotate(b.rot);
      ctx.translate(-b.pivotX, -b.pivotY);
    }
    ctx.fillStyle = 'rgba(251, 191, 36, 0.08)';
    ctx.fillRect(x, y, w, h);
    const z = state.zoom || 1;
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.8 / z;
    ctx.setLineDash([6 / z, 4 / z]);
    ctx.lineDashOffset = -performance.now() * 0.02;
    ctx.strokeRect(x, y, w, h);
    ctx.setLineDash([]);
    ctx.fillStyle = '#fbbf24';
    const hs = 3 / z;
    [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].forEach(([cx, cy]) => ctx.fillRect(cx - hs, cy - hs, hs * 2, hs * 2));
    ctx.beginPath();
    ctx.arc(b.baseX, b.baseY, 3.2 / z, 0, Math.PI * 2);
    ctx.fill();
    // rotate knob above the frame (omitted for side-mounted items that stay locked upright)
    if (!b.noRot) {
      const k = selectionKnob(b);
      const kx = x + w / 2, ky = y - k.off;
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 1.4 / z;
      ctx.beginPath(); ctx.moveTo(kx, y); ctx.lineTo(kx, ky + k.r); ctx.stroke();
      ctx.fillStyle = state.rotatingUid ? '#fbbf24' : 'rgba(4, 10, 22, 0.92)';
      ctx.beginPath(); ctx.arc(kx, ky, k.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = state.rotatingUid ? '#0b1220' : '#fbbf24';
      ctx.lineWidth = 1.5 / z;
      ctx.beginPath(); ctx.arc(kx, ky, k.r * 0.5, -Math.PI * 0.9, Math.PI * 0.45); ctx.stroke();
    }
    ctx.restore();
    drawWallContact(ctx, b);
    if (state.rotatingUid) {
      const deg = Math.round((b.rot || 0) * 180 / Math.PI);
      ctx.save();
      ctx.font = `800 ${11 / z}px system-ui, sans-serif`;
      const txt = `${deg}°`;
      const tw = ctx.measureText(txt).width;
      const p = selectionKnobPos(b);
      ctx.fillStyle = 'rgba(4, 10, 22, 0.9)';
      ctx.beginPath(); ctx.roundRect(p.x + 12 / z, p.y - 8 / z, tw + 8 / z, 16 / z, 4 / z); ctx.fill();
      ctx.fillStyle = '#fde68a';
      ctx.fillText(txt, p.x + 16 / z, p.y + 4 / z);
      ctx.restore();
    }
    // a rhizome plant being dragged: say whether letting go here ties it onto the stone / wood or leaves it on the floor
    const dt = state._dragTie;
    const isMovingSel = state.draggingUid === b.uid && !!state._dragStart?.moved && !state.rotatingUid;
    if (dt && dt.uid === b.uid && isMovingSel) {
      ctx.save();
      ctx.font = `800 ${11 / z}px system-ui, sans-serif`;
      const txt = dt.tied ? L('🪢 여기에 활착', '🪢 Ties on here', '🪢 ここに活着') : L('바닥 · 돌·유목 위로 끌면 활착', 'On the floor · drag onto stone or wood to tie', '底床 · 石や流木の上へドラッグで活着');
      const tw = ctx.measureText(txt).width, bw = tw + 12 / z, bh = 18 / z;
      const T = get2DTankBounds({ width: ctx.canvas.offsetWidth, height: ctx.canvas.offsetHeight });
      const lx = Math.max(T.x + 2 / z, Math.min(T.x + T.w - bw - 2 / z, b.baseX - bw / 2)), ly = Math.max(T.y + 2 / z, b.y - bh - 34 / z);
      ctx.fillStyle = dt.tied ? 'rgba(6, 78, 59, 0.94)' : 'rgba(4, 10, 22, 0.9)';
      ctx.beginPath(); ctx.roundRect(lx, ly, bw, bh, 5 / z); ctx.fill();
      ctx.strokeStyle = dt.tied ? '#34d399' : 'rgba(148, 163, 184, 0.7)'; ctx.lineWidth = 1 / z; ctx.stroke();
      ctx.fillStyle = dt.tied ? '#a7f3d0' : '#cbd5e1';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, lx + 6 / z, ly + bh / 2 + 0.5 / z);
      if (dt.tied) { ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2 / z; ctx.beginPath(); ctx.arc(b.baseX, b.baseY, 7 / z, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
    } else if (isMovingSel) {
      const it = findPlacedItem(b.uid);
      if (it) {
        const dims = getTankDims();
        const xCm = Math.round((it.nx || 0) * dims.w);
        const yCm = Math.max(0, Math.round((1 - (it.ny || 0)) * dims.h));
        const txt = state.lang === 'en'
          ? `📏 X ${xCm}cm (${(xCm / 2.54).toFixed(1)}") · H ${yCm}cm (${(yCm / 2.54).toFixed(1)}")`
          : `📏 X ${xCm}cm · H ${yCm}cm`;
        ctx.save();
        ctx.font = `800 ${11 / z}px system-ui, sans-serif`;
        const tw = ctx.measureText(txt).width, bw = tw + 12 / z, bh = 18 / z;
        const T = get2DTankBounds({ width: ctx.canvas.offsetWidth, height: ctx.canvas.offsetHeight });
        const lx = Math.max(T.x + 2 / z, Math.min(T.x + T.w - bw - 2 / z, (b.baseX || (b.x + b.w / 2)) - bw / 2));
        const ly = Math.max(T.y + 2 / z, b.y - bh - 28 / z);
        ctx.fillStyle = 'rgba(4, 10, 22, 0.9)';
        ctx.beginPath(); ctx.roundRect(lx, ly, bw, bh, 5 / z); ctx.fill();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)'; ctx.lineWidth = 1 / z; ctx.stroke();
        ctx.fillStyle = '#bae6fd';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, lx + 6 / z, ly + bh / 2 + 0.5 / z);
        ctx.restore();
      }
    }
  }

  // side-glass contact for the selected hardscape: glowing strip when touching, cm gap when close
  function drawWallContact(ctx, b) {
    const W = b.wall;
    if (!W) return;
    const z = state.zoom || 1;
    const TOUCH = 0.6, NEAR = 12;   // cm
    const top = Math.max(W.tankY, W.t), bot = Math.min(W.tankY + W.tankH, W.b);
    const tag = (txt, x, y, alignRight) => {
      ctx.font = `800 ${10.5 / z}px system-ui, sans-serif`;
      const tw = ctx.measureText(txt).width, ph = 15 / z, pw = tw + 8 / z;
      const bx = alignRight ? x - pw : x;
      ctx.fillStyle = 'rgba(4, 10, 22, 0.9)';
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, y - ph / 2, pw, ph, 4 / z) : ctx.rect(bx, y - ph / 2, pw, ph); ctx.fill();
      ctx.fillStyle = ctx.strokeStyle;
      ctx.fillText(txt, bx + 4 / z, y + 4 / z);
    };
    ctx.save();
    [['L', W.gapL], ['R', W.gapR]].forEach(([sd, gap]) => {
      const wx = sd === 'L' ? W.tankX : W.tankX + W.tankW;
      const ex = sd === 'L' ? W.l : W.r;
      const midY = (top + bot) / 2;
      if (gap <= TOUCH) {
        ctx.strokeStyle = '#2dd4bf';
        ctx.shadowColor = '#2dd4bf'; ctx.shadowBlur = 8 / z;
        ctx.lineWidth = 4 / z;
        ctx.beginPath(); ctx.moveTo(wx, top); ctx.lineTo(wx, bot); ctx.stroke();
        ctx.shadowBlur = 0;
        tag(L(sd === 'L' ? '◧ 왼쪽 벽에 붙음' : '오른쪽 벽에 붙음 ◨', sd === 'L' ? '◧ Touching left glass' : 'Touching right glass ◨', sd === 'L' ? '◧ 左の壁に接触' : '右の壁に接触 ◨'),
          sd === 'L' ? wx + 6 / z : wx - 6 / z, top + 12 / z, sd === 'R');
      } else if (gap <= NEAR) {
        ctx.strokeStyle = '#93c5fd';
        ctx.lineWidth = 1.3 / z;
        ctx.setLineDash([3 / z, 3 / z]);
        ctx.beginPath(); ctx.moveTo(wx, midY); ctx.lineTo(ex, midY); ctx.stroke();
        ctx.setLineDash([]);
        [wx, ex].forEach(x0 => { ctx.beginPath(); ctx.moveTo(x0, midY - 4 / z); ctx.lineTo(x0, midY + 4 / z); ctx.stroke(); });
        const gStr = gap < 10 ? gap.toFixed(1) : Math.round(gap);
        const txt = state.lang === 'en' ? `${gStr}cm (${(gap / 2.54).toFixed(1)}")` : `${gStr}cm`;
        tag(txt, sd === 'L' ? wx + 4 / z : wx - 4 / z, midY - 12 / z, sd === 'R');
      }
    });
    ctx.restore();
  }

  // knob geometry shared by drawing and hit-testing (sizes stay constant on screen)
  function selectionKnob() {
    const z = state.zoom || 1;
    return { r: 7 / z, off: 18 / z };
  }
  function selectionKnobPos(b) {
    const k = selectionKnob(b), pad = selPad(b);
    const lx = b.x + b.w / 2 - b.pivotX;
    const ly = b.y - pad - k.off - b.pivotY;
    const r = b.rot || 0;
    return { x: b.pivotX + lx * Math.cos(r) - ly * Math.sin(r), y: b.pivotY + lx * Math.sin(r) + ly * Math.cos(r) };
  }
  // point → item-local (unrotated) coordinates
  function toItemLocal(b, x, y) {
    const r = -(b.rot || 0);
    if (!r) return { x, y };
    const dx = x - b.pivotX, dy = y - b.pivotY;
    return { x: b.pivotX + dx * Math.cos(r) - dy * Math.sin(r), y: b.pivotY + dx * Math.sin(r) + dy * Math.cos(r) };
  }
  function normDeg(d) {
    d = ((d + 180) % 360 + 360) % 360 - 180;
    return Math.round(d);
  }

  // =========================================================================
  // 10-D. HISTORY (multi-step undo / redo of layout & equipment)
  // =========================================================================
  const HISTORY_KEYS = ['setupId', 'hardscapeItems', 'plantItems', 'plantCounts', 'stockCounts', 'fishSex', 'fishAge', 'fishBorn', 'fishSick', 'fishPreg',
    'substrateId', 'substrateDepthCm', 'substrateSlopeCm', 'substrateShape', 'substrateShapeCm',
    'selectedFilterIds', 'filterPositions', 'heaterId', 'coolerId', 'lightId', 'lightBrightness', 'nightMode', 'lightForceOn', 'lightChosen', 'photoStart', 'co2Mode', 'co2Bps', 'airPumpId', 'wavePumpId', 'wavePump', 'baskLampId', 'waterLevel', 'roomTemp',
    'liquidFert', 'lightSpots', 'airStone', 'tankPresetId', 'tankGroup', 'customW', 'customD', 'customH'];
  // each step says how the layout was on either side of it: { to: the layout it leads to, from: the one it leaves, tank: which tank `to` belongs to }.
  // slots: the saved slot (if any) a tank was kept in; live: the day, water and record of a tank when another took its place
  const hist = { undo: [], redo: [], last: null, tank: 0, tanks: 0, slots: {}, live: {} };
  const LIVE_KEYS = ['simDay', 'simHour', 'setupClockH', 'lastRealTs', 'ammonia', 'nitrite', 'nitrate', 'algaeLevel', 'detritus', 'filterClog', 'cycleMaturity', 'chemHistory', 'events', 'treatUntil',
    'realTime', 'autoCare', 'realMode', 'breeding'];   // how each tank is run is its own too
  const snapLive = () => JSON.stringify(Object.fromEntries(LIVE_KEYS.map(k => [k, k === 'realTime' ? !!(state.realTime || state._rtBack) : state[k]])));
  // drawing a canister fills in where its pipes go; filled in here first, or undoing to such a tank would count as a new edit and never get further back
  // "0 of it" and "never had it" are the same tank: pressing － at nothing is no step
  const someOnly = (o) => Object.fromEntries(Object.entries(o || {}).filter(q => q[1] > 0));
  function snapLayout() {
    if (!state.filterPositions) state.filterPositions = {};
    (state.selectedFilterIds || []).forEach(fid => { if (FILTERS.find(f => f.id === fid)?.type === 'canister') ensureCanisterPosKey(fid); });
    return JSON.stringify(Object.fromEntries(HISTORY_KEYS.map(k => [k, k === 'stockCounts' || k === 'plantCounts' ? someOnly(state[k]) : state[k]])));
  }
  // the whole tank is about to be replaced by another one: what follows belongs to a new tank, so undo can also bring back the old one's slot, day and water
  function historyNewTank(slotId) {
    historyCheckpoint();
    hist.slots[hist.tank] = slotId || null;
    hist.live[hist.tank] = snapLive();
    hist.tank = ++hist.tanks;
  }

  function historyReset() {
    hist.undo = [];
    hist.redo = [];
    hist.slots = {};
    hist.live = {};
    hist.last = { s: snapLayout(), tank: hist.tank };
    historyRestore();
    updateHistoryButtons();
  }

  // ↶ survives a reload of the page: the steps of the tank on screen are kept for this tab (sessionStorage) when the page is left,
  // and taken up again if the same page comes back with the same tank (not a shared link, not another saved tank)
  const HIST_KEY = 'sj_undo_v1', histPage = () => location.pathname.replace(/^\/(en|ja)\//, '/'), histTankKey = () => [state.tankPresetId, state.customW, state.customD, state.customH].join('|');
  function historyStash() {
    try {
      const steps = []; for (let i = hist.undo.length - 1; i >= 0 && hist.undo[i].tank === hist.tank && steps.length < 30; i--) steps.unshift({ to: hist.undo[i].to, from: hist.undo[i].from });
      if (!steps.length || !hist.last) { sessionStorage.removeItem(HIST_KEY); return; }
      let s = JSON.stringify({ href: histPage(), tank: histTankKey(), steps });
      while (s.length > 1500000 && steps.length > 1) { steps.shift(); s = JSON.stringify({ href: histPage(), tank: histTankKey(), steps }); }
      if (s.length <= 1500000) sessionStorage.setItem(HIST_KEY, s); else sessionStorage.removeItem(HIST_KEY);
    } catch (_) {}
  }
  function historyRestore() {
    try {
      const raw = sessionStorage.getItem(HIST_KEY); if (!raw) return; sessionStorage.removeItem(HIST_KEY);
      if (/[#&]s=/.test(location.hash || '')) return;
      const o = JSON.parse(raw); if (!o || o.href !== histPage() || o.tank !== histTankKey() || !Array.isArray(o.steps)) return;
      hist.undo = o.steps.filter(e => e && typeof e.to === 'string').map(e => ({ to: e.to, from: e.from, tank: hist.tank }));
    } catch (_) {}
  }
  if (typeof window !== 'undefined') { window.addEventListener('pagehide', historyStash); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') historyStash(); }); }

  function historyCheckpoint() {
    const cur = snapLayout();
    if (hist.last === null) { hist.last = { s: cur, tank: hist.tank }; updateHistoryButtons(); return; }
    if (cur === hist.last.s) return;
    hist.undo.push({ to: hist.last.s, from: cur, tank: hist.last.tank });
    if (hist.undo.length > 60) hist.undo.shift();
    hist.redo = [];
    hist.last = { s: cur, tank: hist.tank };
    updateHistoryButtons();
  }

  // time passes in the tank: animals age, are born, fall ill, plants grow. None of that is a step to undo, so it goes into the layout undo compares with
  // (an edit under way, such as a drag, stays an edit)
  function historyThroughTime(run) {
    const before = hist.last ? snapLayout() : null;
    const r = run();
    if (before) {
      const after = snapLayout();
      if (after !== before) hist.last = { s: hist.last.s === before ? after : mergeLayout(before, after, hist.last.s), tank: hist.last.tank };
    }
    return r;
  }

  // the change from one layout to another, made to a third that has moved on since
  const FISH_MAPS = ['fishSex', 'fishAge', 'fishBorn', 'fishSick', 'fishPreg'];
  function mergeLayout(fromS, toS, curS) {
    const a = JSON.parse(fromS), b = JSON.parse(toS), c = JSON.parse(curS), same = (x, y) => JSON.stringify(x) === JSON.stringify(y);
    HISTORY_KEYS.forEach(k => {
      if (k === 'stockCounts' || k === 'plantCounts' || FISH_MAPS.includes(k) || same(a[k], b[k])) return;
      if (k !== 'hardscapeItems' && k !== 'plantItems') { c[k] = b[k]; return; }
      const was = new Map((a[k] || []).map(i => [i.uid, i])), will = new Map((b[k] || []).map(i => [i.uid, i]));
      const out = (c[k] || []).filter(i => !was.has(i.uid) || will.has(i.uid));
      out.forEach(i => {
        const x = was.get(i.uid), y = will.get(i.uid);
        if (x && y) new Set([...Object.keys(x), ...Object.keys(y)]).forEach(f => { if (same(x[f], y[f])) return; if (f in y) i[f] = y[f]; else delete i[f]; });
      });
      (b[k] || []).forEach((i, n) => { if (!was.has(i.uid) && !out.some(o => o.uid === i.uid)) out.splice(Math.min(n, out.length), 0, i); });
      c[k] = out;
    });
    c.plantCounts = {}; (c.plantItems || []).forEach(i => { c.plantCounts[i.id] = (c.plantCounts[i.id] || 0) + 1; });
    const num = (o, sid) => (o.stockCounts || {})[sid] || 0;
    FISH_MAPS.forEach(m => { if (!c[m]) c[m] = {}; });
    new Set([...Object.keys(a.stockCounts || {}), ...Object.keys(b.stockCounts || {})]).forEach(sid => {
      const na = num(a, sid), nb = num(b, sid), nc = num(c, sid), of = (o, i) => FISH_MAPS.map(m => (o[m] || {})[`${sid}_${i}`]);
      if (na === nb) {   // the same animals: only what was changed about one of them (its sex, say)
        for (let i = 0; i < Math.min(na, nc); i++) { const x = of(a, i), y = of(b, i); FISH_MAPS.forEach((m, n) => { if (same(x[n], y[n])) return; if (y[n] === undefined) delete c[m][`${sid}_${i}`]; else c[m][`${sid}_${i}`] = y[n]; }); }
        return;
      }
      const list = Array.from({ length: nc }, (_, i) => of(c, i));
      if (nb < na) list.splice(nb, na - nb);                                          // the ones that were added go; young born since stay
      else for (let i = na; i < nb; i++) list.push(of(b, i));                          // the ones taken out come back
      for (let i = 0; i < nc; i++) FISH_MAPS.forEach(m => { delete c[m][`${sid}_${i}`]; });
      list.forEach((v, i) => FISH_MAPS.forEach((m, n) => { if (v[n] !== undefined) c[m][`${sid}_${i}`] = v[n]; }));
      c.stockCounts[sid] = list.length;
    });
    c.stockCounts = someOnly(c.stockCounts);
    return JSON.stringify(c);
  }

  // for a message's own undo button: takes back the very step the message told of. Something else moved since stays, and the taking back is a step of its own
  function historyUndoer() {
    historyCheckpoint();
    const step = hist.undo[hist.undo.length - 1], tank = hist.tank;
    return () => {
      historyCheckpoint();
      if (!step || hist.tank !== tank || step.tank !== tank || !hist.undo.includes(step)) return;   // taken back already
      if (hist.undo[hist.undo.length - 1] === step) { historyStep(-1); return; }
      Object.assign(state, JSON.parse(mergeLayout(step.from, step.to, hist.last.s)));
      if (state.selectedUid && !findPlacedItem(state.selectedUid)) state.selectedUid = null;
      if (state.selectedFishId && !(state.stockCounts[state.selectedFishId] > 0)) { state.selectedFishId = null; state.selectedFishKey = null; }
      if (Array.isArray(state.groupUids)) { state.groupUids = state.groupUids.filter(u => findPlacedItem(u)); if (state._multi && !state.groupUids.length) SJ.endMultiSelect?.(); }
      if (typeof syncWiringAuto === 'function') syncWiringAuto();
      SJ.undoStockEvents?.();
      SJ.recalcAndRenderAll(true);
      historyCheckpoint();
      showToast(L('↩ 되돌렸습니다', '↩ Restored', '↩ 元に戻しました'), 'ok');
    };
  }

  function historyStep(dir) {
    historyCheckpoint();                    // commit anything not yet recorded
    const list = dir < 0 ? hist.undo : hist.redo;
    const back = dir < 0 ? hist.redo : hist.undo;
    if (!list.length) {
      showToast(dir < 0 ? L('되돌릴 작업이 없습니다', 'Nothing to undo', '元に戻す操作はありません') : L('다시 실행할 작업이 없습니다', 'Nothing to redo', 'やり直す操作はありません'));
      return;
    }
    const step = list.pop(), cur = hist.last.s, other = step.tank !== hist.tank;
    const rev = { to: cur, from: null, tank: hist.tank };
    back.push(rev);
    Object.assign(state, JSON.parse(other || cur === step.from ? step.to : mergeLayout(step.from, step.to, cur)));
    if (other) {   // another tank altogether: with its own slot, day, water and record
      hist.live[hist.tank] = snapLive();
      hist.slots[hist.tank] = SJ.swapActiveSlot?.(hist.slots[step.tank] || null) || null;
      hist.tank = step.tank;
      state.autoSim = false; state._rtBack = false;   // fast-forward does not carry over to the tank that comes back
      if (hist.live[step.tank]) Object.assign(state, JSON.parse(hist.live[step.tank]));
      SJ.evSnap?.();
      state.pellets = []; state._poops = []; state._fed = null;
      state._tankEpoch = (state._tankEpoch || 0) + 1;
    } else if (dir < 0) SJ.undoStockEvents?.();
    state._wasEmpty = !!SJ.isTankEmpty?.();   // a tank that comes back is not a new set-up: it keeps its day
    const tpNow = (SJ.TANK_PRESETS || []).find(x => x.id === state.tankPresetId);
    if (tpNow && state.tankGroup !== tpNow.group) state.tankGroup = tpNow.group;
    if (state.selectedUid && !findPlacedItem(state.selectedUid)) state.selectedUid = null;
    if (Array.isArray(state.groupUids) && state.groupUids.length) {
      state.groupUids = state.groupUids.filter(u => findPlacedItem(u));
      if (state._multi && !state.groupUids.length) SJ.endMultiSelect?.();
    }
    FLOAT_DRIFT.clear();
    if (typeof syncWiringAuto === 'function') syncWiringAuto();
    if (state.selectedFishId && !(state.stockCounts[state.selectedFishId] > 0)) { state.selectedFishId = null; state.selectedFishKey = null; }
    else if (state.selectedFishKey && state.selectedFishId) {
      const idx = Number(String(state.selectedFishKey).split('_').pop());
      if (Number.isFinite(idx) && idx >= (state.stockCounts[state.selectedFishId] || 0)) state.selectedFishKey = `${state.selectedFishId}_0`;
    }
    state.draggingUid = null;
    state.rotatingUid = null;
    SJ.recalcAndRenderAll(true);
    hist.last = { s: snapLayout(), tank: hist.tank };   // as it stands once drawn
    rev.from = hist.last.s;
    if (other) SJ.renderLogs?.();
    updateHistoryButtons();
    showToast(dir < 0 ? L(`↶ 실행 취소 (남은 ${hist.undo.length})`, `↶ Undo (${hist.undo.length} left)`, `↶ 元に戻す（残り${hist.undo.length}）`)
                      : L(`↷ 다시 실행 (남은 ${hist.redo.length})`, `↷ Redo (${hist.redo.length} left)`, `↷ やり直し（残り${hist.redo.length}）`));
  }

  function updateHistoryButtons() {
    const u = document.getElementById('btnUndo');
    const r = document.getElementById('btnRedo');
    if (u) { u.disabled = !hist.undo.length; u.title = L('실행 취소', 'Undo', '元に戻す'); }
    if (r) { r.disabled = !hist.redo.length; r.title = L('다시 실행', 'Redo', 'やり直し'); }
  }

  // =========================================================================
  // 10-E. AUTO PLACEMENT — new pieces go to the emptiest spot
  // =========================================================================
  function findFreeNx(kind, id, size) {
    const dims = getTankDims();
    const isFloat = kind === 'plant' && PLANTS.find(p => p.id === id)?.zone === 'fl';
    const myW = Math.min(0.9, getItemCm(id, size).w / dims.w);
    const others = [];
    if (!isFloat) state.hardscapeItems.forEach(it => others.push({ nx: it.nx, w: getItemCm(it.id, it.size).w / dims.w * 0.84 }));
    state.plantItems.forEach(it => {
      const fl = PLANTS.find(p => p.id === it.id)?.zone === 'fl';
      if (fl === isFloat) others.push({ nx: it.nx, w: getItemCm(it.id, it.size).w / dims.w * 0.9 });
    });
    const lo = Math.max(0.08, myW * 0.4), hi = Math.min(0.92, 1 - myW * 0.4);
    if (lo >= hi) return 0.5;
    let best = null;
    for (let x = lo; x <= hi + 1e-9; x += 0.01) {
      let gap = 1;
      others.forEach(o => { gap = Math.min(gap, Math.abs(x - o.nx) - (o.w + myW) / 2); });
      const score = gap - Math.abs(x - 0.5) * 0.04 + Math.random() * 0.006;
      if (!best || score > best.s) best = { x, s: score };
    }
    return Math.round(best.x * 1000) / 1000;
  }

  Object.assign(SJ, {
    historyNewTank, historyUndoer, get2DTankBounds, setGearPlace, FS_PAN, fsPanPhase, nvQualityTick, nvRichCanvas, nvShadeHardscape, drawAquarium2DScene, flowPattern, FLOAT_DRIFT, flowAt, heaterSpec, getPowerDevices, lightLevelFor, plantLightNeed, heaterHintHTML, lightHintHTML, renderFiltrationCheckHTML, renderWiringGuideHTML, applyWiringClass, syncWiringAuto, drawFlowBlueprintDiagram, findPlacedItem, placedKind, selectionKnobPos, toItemLocal, normDeg, historyReset, historyCheckpoint, historyThroughTime, historyStep, updateHistoryButtons, findFreeNx
  });
})(typeof window !== 'undefined' ? (window.__SJ = window.__SJ || {}) : (globalThis.__SJ = globalThis.__SJ || {}));
