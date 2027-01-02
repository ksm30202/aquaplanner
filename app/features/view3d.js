// app/features/view3d.js — 🧊 3D view (preview): the visitor's own tank in WebGL.
// Loaded only when the 3D button is pressed (Three.js, MIT, vendored in app/vendor/).
// Every piece comes from the 2D planner: the renderer reports where it drew each plant and stone
// (SJ._cap3d), the same artwork is painted onto cut-out cards, and those cards stand at a depth
// by their zone (front / middle / back). Open-water fish swim their own 3D paths (view3d-fish.js); bottom dwellers,
// snails, shrimp and turtles follow the planner's own movement, with a depth of their own.
(function (SJ) {
  'use strict';
  const { state, L } = SJ;
  let THREE = null, live = null;

  const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10000) / 10000; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // paint a piece of 2D artwork into its own canvas and trim it to what was painted
  function paintCard(draw, boxL, boxT, boxW, boxH, res) {
    const W = Math.max(8, Math.ceil(boxW * res)), H = Math.max(8, Math.ceil(boxH * res));
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.setTransform(res, 0, 0, res, -boxL * res, -boxT * res);
    try { draw(g); } catch (_) { return null; }
    const d = g.getImageData(0, 0, W, H).data;
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return null;
    x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(W - 1, x1 + 2); y1 = Math.min(H - 1, y1 + 2);
    const out = document.createElement('canvas'); out.width = x1 - x0 + 1; out.height = y1 - y0 + 1;
    out.getContext('2d').drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
    // in 2D-canvas units, relative to the draw origin
    return { canvas: out, l: boxL + x0 / res, t: boxT + y0 / res, w: out.width / res, h: out.height / res };
  }

  function texOf(canvas) {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true;
    return t;
  }

  // give a cut-out card real thickness: the further a point lies inside the painted shape, the further it
  // bulges toward the viewer (and away, on the back half), so stones and wood keep their body when turned
  function reliefGeo(canvas, wCm, hCm, depthCm, seg, lens) {
    const cw = canvas.width, ch = canvas.height;
    const nx = cw >= ch ? seg : Math.max(6, Math.round(seg * cw / ch)), ny = ch > cw ? seg : Math.max(6, Math.round(seg * ch / cw));
    const sc = document.createElement('canvas'); sc.width = nx; sc.height = ny;
    const sg = sc.getContext('2d'); sg.drawImage(canvas, 0, 0, nx, ny);
    const a = sg.getImageData(0, 0, nx, ny).data;
    const INF = 1e6, dist = new Float32Array(nx * ny);
    for (let i = 0; i < nx * ny; i++) dist[i] = a[i * 4 + 3] > 100 ? INF : 0;
    // two-pass chamfer distance to the outline
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const i = y * nx + x; if (!dist[i]) continue; let d = dist[i];
      if (x > 0) d = Math.min(d, dist[i - 1] + 1); else d = Math.min(d, 1);
      if (y > 0) d = Math.min(d, dist[i - nx] + 1); else d = Math.min(d, 1);
      if (x > 0 && y > 0) d = Math.min(d, dist[i - nx - 1] + 1.414); if (x < nx - 1 && y > 0) d = Math.min(d, dist[i - nx + 1] + 1.414);
      if (x === nx - 1 || y === ny - 1) d = Math.min(d, 1); dist[i] = d; }
    let mx = 0;
    for (let y = ny - 1; y >= 0; y--) for (let x = nx - 1; x >= 0; x--) { const i = y * nx + x; if (!dist[i]) continue; let d = dist[i];
      if (x < nx - 1) d = Math.min(d, dist[i + 1] + 1); if (y < ny - 1) d = Math.min(d, dist[i + nx] + 1);
      if (x < nx - 1 && y < ny - 1) d = Math.min(d, dist[i + nx + 1] + 1.414); if (x > 0 && y < ny - 1) d = Math.min(d, dist[i + nx - 1] + 1.414);
      dist[i] = d; if (d > mx) mx = d; }
    const front = new THREE.PlaneGeometry(wCm, hCm, nx - 1, ny - 1), pos = front.attributes.position;
    // round profile, never thicker than the piece is wide there (thin roots stay thin)
    const cell = wCm / (nx - 1);
    if (lens) {   // animals: thickest along the middle of the body, fins and tail stay thin
      for (let i = 0; i < pos.count; i++) { const q = mx > 0 ? dist[i] / mx : 0; pos.setZ(i, q <= 0 ? 0 : depthCm * Math.pow(Math.sin(Math.min(1, q * 1.05) * Math.PI / 2), 1.3)); }
      SJ.View3dFishModel?.seal(canvas, pos, nx, ny, cell);
    } else
    for (let i = 0; i < pos.count; i++) { const d = dist[i] * cell; pos.setZ(i, d <= 0 ? 0 : Math.min(depthCm, d * 0.9, Math.sqrt(Math.max(0, d * (2 * depthCm - d))))); }
    front.computeVertexNormals();
    const back = front.clone(), bp = back.attributes.position, bn = back.attributes.normal;
    for (let i = 0; i < bp.count; i++) { bp.setZ(i, -bp.getZ(i)); bn.setZ(i, -bn.getZ(i)); }
    const idx = back.index.array; for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; }
    return { front, back };
  }

  function capture() {
    const was = state.tankCollapsed; state.tankCollapsed = false;
    const hid = SJ.HIDE_GEAR_REAL; SJ.HIDE_GEAR_REAL = false;   // the 3D tank shows its equipment even when the 2D photo look hides it
    SJ._cap3d = []; SJ._cap3dTank = null; SJ._capGear = [];
    try { SJ.drawAquarium2DScene(); } catch (e) { console.warn(e); }
    const items = SJ._cap3d, tank = SJ._cap3dTank, gear = SJ._capGear;
    SJ._cap3d = null; SJ._cap3dTank = null; SJ._capGear = null; SJ.HIDE_GEAR_REAL = hid; state.tankCollapsed = was;
    return { items: items || [], tank, gear: gear || [] };
  }

  // light focused by the rippling surface: the thin bright web between moving cells (distance to 2nd - 1st nearest point)
  const CAUSTIC = `
    vec2 sjHash2(vec2 p) { p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
    float sjWeb(vec2 p, float t) {
      vec2 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0;
      for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
        vec2 g = vec2(float(x), float(y)), o = sjHash2(i + g);
        o = 0.5 + 0.42 * sin(t * 1.7 + 6.2831 * o);
        float d = length(g + o - f);
        if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
      }
      return 1.0 - smoothstep(0.0, 0.09, d2 - d1);
    }
    float sjCaustic(vec2 p, float t) {
      vec2 q = p * 0.22 + vec2(t * 0.11, t * 0.07) + vec2(sin(p.y * 0.09 + t * 0.9), cos(p.x * 0.08 - t * 0.8)) * 0.45;
      return sjWeb(q, t) * 0.7 + sjWeb(q * 1.9 + 3.1 - vec2(t * 0.09, t * 0.05), t * 1.4) * 0.3;
    }`;

  // trial (?photo3d=1): light as it falls in a real tank, laid over the materials that are there. Wet shine on scales, stones and
  // leaves, small relief read from the pictures, dapples from the surface, light that comes from above and fades between the
  // stems, leaves that glow when lit from behind, and a camera-like tone curve. Nothing of it runs without the switch.
  const PHOTO = /[?&]photo3d=1\b/.test(location.search);
  // shine, how tight it is, relief in cm, dapples, light from above, water-coloured edge, glow through the leaf, how dark it gets towards the floor
  const SKIN = { fish: [0.95, 38, 0.045, 0.55, 0.42, 0.12, 0, 0.1], solid: [0.3, 24, 0.14, 1.0, 0.5, 0, 0, 0.25], plant: [0.12, 30, 0.03, 0.4, 0.4, 0, 0.42, 0.62], floor: [0.05, 14, 0.08, 0, 0.1, 0, 0, 0] };
  const photoSkin = (m, kind, u) => {
    if (m.userData.skin) return; m.userData.skin = kind; const was = m.onBeforeCompile, key = 'photo|' + kind + '|' + m.customProgramCacheKey(), n = SKIN[kind].map(v => v.toFixed(4));
    m.onBeforeCompile = (sh, rd) => { was.call(m, sh, rd); Object.assign(sh.uniforms, u);
      sh.fragmentShader = sh.fragmentShader.replace('void main() {', `uniform vec3 uPhL; uniform vec3 uPhW; uniform float uPhS; uniform float uPhT; uniform float uPhB; uniform float uPhK;
        float phWave(vec2 p, float t) { p *= 0.34; for (float i = 1.0; i < 4.0; i++) p += vec2(sin(p.y * 1.3 + t * 0.7 + i * 2.1), cos(p.x * 1.1 - t * 0.6 + i)) * 0.62; return pow(1.0 - abs(sin(p.x + p.y * 0.4)), 5.0); }
        void main() {`).replace('#include <opaque_fragment>', `if (uPhK > 0.5) {
          vec3 phV = normalize(vViewPosition), phN = normal, phU = mat3(viewMatrix) * vec3(0.0, 1.0, 0.0), phL = mat3(viewMatrix) * uPhL, phP = cameraPosition - transpose(mat3(viewMatrix)) * vViewPosition;
          float phD = length(vViewPosition), phLum = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
          vec3 phX = dFdx(vViewPosition), phY = dFdy(vViewPosition), r1 = cross(phY, phN), r2 = cross(phN, phX); float phK = dot(phX, r1);
          phN = normalize(abs(phK) * phN + sign(phK) * ${n[2]} * (1.0 - smoothstep(30.0, 110.0, phD)) * (dFdx(phLum) * r1 + dFdy(phLum) * r2));
          float phUp = dot(phN, phU), phHt = clamp(phP.y / uPhT, 0.0, 1.0);
          outgoingLight *= 1.0 + ${n[4]} * phUp * (0.6 + 0.4 * phHt);
          outgoingLight *= mix(1.0 - ${n[7]}, 1.0 + ${n[7]} * 0.35, smoothstep(0.0, 0.85, phHt));
          outgoingLight *= 1.0 + ${n[3]} * uPhB * (phWave(phP.xz + phP.y * 0.25, uPhS) * 1.7 - 0.35) * clamp(phUp * 0.7 + 0.45, 0.0, 1.0);
          outgoingLight += diffuseColor.rgb * diffuseColor.rgb * vec3(1.05, 1.15, 0.5) * ${n[6]} * uPhB * pow(clamp(dot(-phV, phL) * 0.5 + 0.55, 0.0, 1.0), 2.0) * phHt;
          vec3 phH = normalize(phL + phV); float phSp = pow(max(dot(phN, phH), 0.0), ${n[1]}) + 0.35 * pow(max(dot(phN, normalize(phU + phV * 0.9)), 0.0), ${n[1]} * 0.5);
          outgoingLight += mix(vec3(phLum), diffuseColor.rgb, 0.6) / max(phLum, 0.02) * vec3(1.0, 0.98, 0.93) * ${n[0]} * uPhB * phSp * (0.12 + phLum * 1.1);
          outgoingLight += uPhW * ${n[5]} * pow(1.0 - clamp(dot(phN, phV), 0.0, 1.0), 3.0);
        }
        #include <opaque_fragment>`); };
    m.customProgramCacheKey = () => key; m.needsUpdate = true;
  };

  // photo-real look (the planner's developer preview, ?real=1): which pictures the 3D tank wants
  // 3D look: 'real' (default) builds the tank from the planner's photo sprites wherever one exists; 'illust' keeps the drawings
  // the 3D tank is always shown in the photo look; the drawn look stays reachable only by ?look3d=illust, for comparison
  const getLook = () => (/[?&]look3d=illust\b/.test(location.search) ? 'illust' : 'real');
  let REAL = false;   // set per build
  const hardUrl = (id) => { const r = SJ.REAL_HARD?.[id]; return r ? (typeof r === 'string' ? r : r.url) : null; };
  const realFishUrl = (sp) => { const r = REAL && SJ.REAL_SPRITES?.[sp.id]; const c = r && (r.m || r.f); return c ? (c.single ? c.url : c.thumbUrl || null) : null; };
  const realSubUrl = () => (REAL && SJ.REAL_SUB) ? (SJ.REAL_SUB[state.substrateId] || null) : null;
  // stones and wood with a body (scanned models, wood grown by code): view3d-wood.js; plant tables and builders: view3d-plants.js
  const { MODELS3D, PROC_WOOD, makeWood } = SJ.View3dWood;
  const { LEAF3D, TOP3D, MOSS3D } = SJ.View3dPlants;
  let gltfLoader = null;
  // Three.js itself. A browser keeps one answer per address for a module: one that hangs (or, in Safari, failed) would never be asked for again, so another try goes to a new address
  let threeWait = null, threeTry = 0, threeAt = 0, threeOther = false;
  function getThree() {
    if (!threeWait || Date.now() - threeAt > 12000) {
      const n = threeTry++, w = threeWait = import(new URL('app/vendor/three.module.min.js', document.baseURI).href + (n ? '?again=' + n : '')).then(m => { threeOther = n > 0; return m; }, e => { if (threeWait === w) threeWait = null; throw e; });
      threeAt = Date.now();
    }
    return Promise.race([threeWait, new Promise((_, no) => setTimeout(() => no(new Error('three.js: no answer')), 30000))]);
  }
  async function preloadModels(cap) {
    const out = new Map();
    if (!REAL) return out;
    const want = new Set(cap.items.filter(it => it.kind !== 'plant' && !it.top && MODELS3D[it.id]).map(it => MODELS3D[it.id].m));
    if (!want.size || threeOther) return out;   // (the loader brings the Three.js of the first address; with another one the drawn bodies stand in)
    try {
      if (!gltfLoader) { const mod = await Promise.race([import(new URL('app/vendor/GLTFLoader.min.js', document.baseURI).href), new Promise((_, no) => setTimeout(() => no(new Error('no answer')), 9000))]); gltfLoader = new mod.GLTFLoader(); }
      await Promise.all([...want].map(u => Promise.race([
        gltfLoader.loadAsync(new URL(u, document.baseURI).href).then(g => out.set(u, g.scene)).catch(() => {}),
        new Promise(r => setTimeout(r, 9000))])));
    } catch (_) {}
    return out;
  }

  function preloadReal(cap) {
    if (!REAL) return Promise.resolve(new Map());
    const urls = new Set([realSubUrl(), SJ.REAL_BG]);
    for (const it of cap.items) {
      if (it.kind === 'plant') { (SJ.REAL_PLANTS?.[it.id]?.urls || []).forEach(u => urls.add(u)); const l3 = it.zone === 'fl' ? TOP3D[it.id] : (LEAF3D[it.id] || MOSS3D[it.id]); if (l3) urls.add(l3.u); }
      else urls.add(hardUrl(it.id));
    }
    for (const e of state.entities || []) if (e.sp) urls.add(realFishUrl(e.sp));
    const out = new Map();
    return Promise.all([...urls].filter(Boolean).map(u => new Promise(res => {
      const im = new Image(); im.onload = () => { out.set(u, im); res(); }; im.onerror = () => res(); im.src = new URL(u, document.baseURI).href;
      setTimeout(res, 6000);
    }))).then(() => out);
  }

  function build(host, pics, cap, models, onUndo) {
    pics = pics || new Map(); models = models || new Map();
    const dims = SJ.getTankDims(), W = dims.w, D = dims.d, H = dims.h;
    cap = cap || capture(); const T = cap.tank || { x: 0, y: 0, w: 1, h: 1 };
    const cmPerPx = W / T.w, cmPerPxY = H / T.h;
    const X = (px) => ((px - T.x) / T.w - 0.5) * W, Y = (py) => (T.y + T.h - py) * cmPerPxY;
    // how high the land over the tank and its lamp reach (0 without them): the picture and the ceiling rail leave room for it
    let topY = 0; for (const it of cap.items) if (it.top) topY = Math.max(topY, Y(it.baseY) + it.itemH * 0.95 * cmPerPxY + 7);
    const lit = SJ.tankShownLit ? SJ.tankShownLit() : !!state.computed?.isLightActuallyOn;
    const bright = lit ? 0.45 + (state.lightBrightness || 70) / 100 * 0.55 : 0.2;

    const lowEnd = softGL || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 3;
    const renderer = new THREE.WebGLRenderer({ antialias: !lowEnd, alpha: false, powerPreference: 'high-performance' });
    let pixRatio = softGL ? 0.6 : lowEnd ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);
    renderer.setPixelRatio(pixRatio);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    if (PHOTO && !lowEnd) {   // like a camera: a little more light, deeper darks, whites that roll off instead of clipping
      const ch = THREE.ShaderChunk; ch.tonemapping_pars_fragment = ch.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\( vec3 color \) \{ return color; \}/, `vec3 CustomToneMapping( vec3 color ) {
        if (toneMappingExposure < 0.5) return clamp(color, 0.0, 1.0); color *= toneMappingExposure; float l = dot(color, vec3(0.2126, 0.7152, 0.0722)); color = max(vec3(0.0), mix(vec3(l), color, 0.98));
        color = pow(color, vec3(1.25)); return clamp(color * 1.4 / (1.0 + color * 0.45), 0.0, 1.0); }`);
      renderer.toneMapping = THREE.CustomToneMapping; renderer.toneMappingExposure = 1.15;
    }
    host.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const roomCol = new THREE.Color(0x0a141d);
    scene.background = roomCol;
    const waterCol = new THREE.Color().setRGB(0.07 * bright, 0.31 * bright, 0.29 * bright);   // the same green-teal as the 2D tank's back, not a bluer water of its own
    // leaf litter, cones and pods stain the water tea-brown, as in the 2D view
    const tan = clamp(SJ.tanninLevel ? SJ.tanninLevel() : 0, 0, 1), teaCol = new THREE.Color().setRGB(0.3 * bright, 0.17 * bright, 0.045 * bright);
    waterCol.lerp(teaCol, tan * 0.8);
    const camera = new THREE.PerspectiveCamera(38, 1, 1, 5000);
    const disposables = [];
    const keep = (o) => { disposables.push(o); return o; };
    const uTime = { value: 0 };
    // light for the pieces with a body: mostly from the lamp above, a little from the room in front
    const shade = lit ? 0.55 + bright * 0.45 : 0.2, night = lit ? 1 : 0.4;   // lamp off: only what the room gives (night: the same for what is not shaded)
    const AMB = 0.62, SUN = lit ? 0.5 : 0.2;   // underwater light is soft: shadows stay gentle
    scene.add(new THREE.AmbientLight(lit ? 0xffffff : 0xc4d6ff, Math.PI * AMB * shade));
    const sun = new THREE.DirectionalLight(0xfff6e8, Math.PI * SUN * shade); sun.position.set(W * 0.25, H * 3, -D * 0.45); scene.add(sun);   // the lamp sits above, a little behind the front glass: shadows fall toward the viewer
    const sunUp = sun.position.clone().normalize().y;
    const skinU = { uPhL: { value: sun.position.clone().normalize() }, uPhW: { value: waterCol.clone().multiplyScalar(1.4) }, uPhS: uTime, uPhT: { value: H }, uPhB: { value: lit ? bright : 0.12 }, uPhK: { value: 1 } }, skin = (m, kind) => { if (PHOTO && !lowEnd && m.isMeshLambertMaterial) photoSkin(m, kind, skinU); };
    // shadows: plants, stones and wood darken the floor under the lamp (lighter phones: drawn once, still)
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
    sun.castShadow = true; sun.shadow.mapSize.set(lowEnd ? 1024 : 2048, lowEnd ? 1024 : 2048);
    { const c = sun.shadow.camera, r = Math.max(W, D) * 0.75; c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.near = 1; c.far = H * 8; }
    sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.04; sun.shadow.radius = 4;
    // everything in the tank hangs on one root, so it can be mirrored in the water surface
    const root = new THREE.Group(); scene.add(root);
    const out = (o) => { o.userData.out = 1; return o; };   // not seen in the mirror (glass, stand, lamp, the surface itself)

    // water: a glowing back wall with depth, a gradient, and fog toward the back
    {
      const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, `rgb(${Math.round(70 * bright)},${Math.round(190 * bright)},${Math.round(225 * bright)})`);
      gr.addColorStop(0.5, `rgb(${Math.round(16 * bright)},${Math.round(110 * bright)},${Math.round(160 * bright)})`);
      gr.addColorStop(1, `rgb(${Math.round(6 * bright)},${Math.round(48 * bright)},${Math.round(82 * bright)})`);
      g.fillStyle = gr; g.fillRect(0, 0, 4, 256);
      const bgIm = pics.get(SJ.REAL_BG);
      const back = new THREE.Mesh(keep(new THREE.PlaneGeometry(W, H)), keep(new THREE.MeshBasicMaterial(bgIm
        ? { map: keep(texOf(bgIm)), color: new THREE.Color().setScalar((0.5 + bright * 0.5) * night) }
        : { map: keep(texOf(c)) })));
      back.position.set(0, H / 2, -D / 2 + 0.05); root.add(back);
      if (tan > 0) { const tea = new THREE.Mesh(keep(new THREE.PlaneGeometry(W, H)), keep(new THREE.MeshBasicMaterial({ color: new THREE.Color(teaCol).multiplyScalar(0.75), transparent: true, opacity: 0.72 * tan, depthWrite: false }))); tea.position.set(0, H / 2, -D / 2 + 0.08); root.add(tea); }
      // behind a planted tank the water is not empty: a soft, out-of-focus stand of plants along the back, low in
      // contrast, so the planting seems to go on into the distance (nothing is drawn for a tank without plants)
      const nPl = cap.items.filter(q => q.kind === 'plant' && q.zone !== 'fl' && !q.float).length;
      if (nPl && !bgIm) { const bc = document.createElement('canvas'); bc.width = 512; bc.height = 256; const bg2 = bc.getContext('2d'); bg2.filter = 'blur(5px)';
        const n = Math.min(90, 26 + nPl * 6);
        for (let i = 0; i < n; i++) { const hx = hash('bk' + i), hy = hash('bh' + i), x0 = hx * 512, hgt = 60 + hy * 150 * (0.5 + 0.5 * Math.sin(hx * 9 + 1) ** 2), lean = (hash('bl' + i) - 0.5) * 40, wd = 5 + hash('bw' + i) * 12;
          bg2.strokeStyle = `rgba(${Math.round((24 + 50 * hy) * bright)},${Math.round((96 + 70 * hash('bg' + i)) * bright)},${Math.round((70 + 30 * hx) * bright)},${0.16 + 0.2 * hash('ba' + i)})`; bg2.lineWidth = wd; bg2.lineCap = 'round';
          bg2.beginPath(); bg2.moveTo(x0, 262); bg2.quadraticCurveTo(x0 + lean * 0.3, 256 - hgt * 0.6, x0 + lean, 256 - hgt); bg2.stroke(); }
        const film = new THREE.Mesh(keep(new THREE.PlaneGeometry(W, H * 0.8)), keep(new THREE.MeshBasicMaterial({ map: keep(texOf(bc)), transparent: true, depthWrite: false })));
        film.position.set(0, H * 0.4, -D / 2 + 0.12); root.add(film); }
    }
    // the floor: substrate colour with grain, a front-to-back rise, and dancing light
    const floorNy = state._floorNy ?? 0.9;
    const floorAt = (x, z) => {
      const nx = clamp(x / W + 0.5, 0, 1);
      const t = SJ.terrainNy ? SJ.terrainNy(nx) : 0;
      const rise = Math.min(5, H * 0.09) * clamp((-z / (D / 2) + 1) / 2, 0, 1);
      return Math.max(0.3, (1 - floorNy + t) * H) + rise;
    };
    {
      // the substrate: one seamless 8 cm tile of grains at their real size (sand ≈ 1 mm, soil balls ≈ 3 mm, gravel ≈ 5 mm),
      // each grain shaded round with a lit top and a dark underside, repeated over the floor
      const sub = SJ.getSubstrate(), sid = sub.id || '';
      const TILE = 8, PX = 512, pxCm = PX / TILE;
      const kind = /gravel/.test(sid) ? [0.32, 0.62, 520, 0.9] : /soil|akadama/.test(sid) ? [0.16, 0.26, 2600, 1] : /coral/.test(sid) ? [0.08, 0.3, 3800, 0.75] : sid === 'bare' ? [0, 0, 0, 0] : [0.05, 0.12, 9000, 0.85];
      const c = document.createElement('canvas'); c.width = c.height = PX; const g = c.getContext('2d');
      const base = new THREE.Color(sub.color || '#7a6a55'), hi = new THREE.Color(sub.grain || '#9a8a75');
      g.fillStyle = '#' + base.clone().multiplyScalar(0.72).getHexString(); g.fillRect(0, 0, PX, PX);
      const rnd = SJ.seededRandom ? SJ.seededRandom(7) : Math.random;
      const gravelHues = ['#8d7b68', '#b9a58c', '#6e6a66', '#a38f7a', '#d3c4ad', '#5f5248'];
      for (let n = 0; n < kind[2]; n++) {
        const r = (kind[0] + rnd() * (kind[1] - kind[0])) * pxCm, x = rnd() * PX, y = rnd() * PX, a = rnd() * Math.PI;
        const col = /gravel/.test(sid) ? new THREE.Color(gravelHues[(rnd() * gravelHues.length) | 0]) : base.clone().lerp(hi, rnd() * kind[3]);
        const lit = '#' + col.clone().lerp(new THREE.Color(1, 1, 1), 0.25).getHexString(), mid = '#' + col.getHexString(), dark = '#' + col.clone().multiplyScalar(0.45).getHexString();
        for (const ox of [-PX, 0, PX]) for (const oy of [-PX, 0, PX]) {   // wrap so the tile has no seam
          const X0 = x + ox, Y0 = y + oy; if (X0 < -r * 2 || X0 > PX + r * 2 || Y0 < -r * 2 || Y0 > PX + r * 2) continue;
          const gr = g.createRadialGradient(X0 - r * 0.35, Y0 - r * 0.35, r * 0.1, X0, Y0, r * 1.05);
          gr.addColorStop(0, lit); gr.addColorStop(0.55, mid); gr.addColorStop(1, dark);
          g.fillStyle = gr; g.beginPath(); g.ellipse(X0, Y0, r, r * (0.7 + 0.3 * rnd()), a, 0, Math.PI * 2); g.fill();
        }
      }
      const subIm = pics.get(realSubUrl());
      let floorTex = null;
      let frontTex = null;
      if (subIm) {
        // the planner's substrate photo is a side-on strip with a soft top edge: use its solid lower part,
        // tiled at its true grain size and mirrored so no seam shows
        const iw = subIm.naturalWidth, ih = subIm.naturalHeight, y1 = ih * 0.96, tc = document.createElement('canvas');
        // skip the pale top edge of the strip: tiled over the floor it showed as white wavy lines (worst on black sand).
        // The strip is read from the middle down, starting where a row is no brighter than the body of the strip.
        let y0 = ih * 0.38;
        try { const pc = document.createElement('canvas'); pc.width = 32; pc.height = ih; const pg = pc.getContext('2d', { willReadFrequently: true }); pg.drawImage(subIm, 0, 0, 32, ih);
          const d = pg.getImageData(0, 0, 32, ih).data, row = (y) => { let v = 0; for (let x = 0; x < 32; x++) { const i = (y * 32 + x) * 4; v += d[i] + d[i + 1] + d[i + 2]; } return v / 96; };
          let body = 0, nb = 0; for (let y = Math.floor(ih * 0.6); y < Math.floor(ih * 0.92); y++) { body += row(y); nb++; } body /= Math.max(1, nb);
          let y = Math.floor(ih * 0.38); while (y < ih * 0.6 && row(y) > body * 1.12 + 4) y++; y0 = Math.min(ih * 0.6, y + 2); } catch (_) {}
        tc.width = Math.min(1024, iw); tc.height = Math.max(8, Math.round(tc.width * (y1 - y0) / iw));
        tc.getContext('2d').drawImage(subIm, 0, y0, iw, y1 - y0, 0, 0, tc.width, tc.height);
        const tw = 24, th = tw * tc.height / tc.width;
        floorTex = keep(texOf(tc)); floorTex.wrapS = floorTex.wrapT = THREE.MirroredRepeatWrapping; floorTex.repeat.set(W / tw, D / th);
        let fh = 0; for (let k = 0; k <= 8; k++) fh += floorAt((k / 8 - 0.5) * W, D / 2) / 9;
        frontTex = keep(floorTex.clone()); frontTex.repeat.set(W / tw, Math.max(1, fh / th)); frontTex.needsUpdate = true;
      }
      if (!floorTex) {
        floorTex = keep(texOf(c)); floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(W / TILE, D / TILE);
        let fh = 0; for (let k = 0; k <= 8; k++) fh += floorAt((k / 8 - 0.5) * W, D / 2) / 9;
        frontTex = keep(floorTex.clone()); frontTex.repeat.set(W / TILE, Math.max(0.2, fh / TILE)); frontTex.needsUpdate = true;
      }
      const geo = keep(new THREE.PlaneGeometry(W, D, 64, 20)); geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) pos.setY(i, floorAt(pos.getX(i), pos.getZ(i)));
      geo.computeVertexNormals();
      // lit like the stones (so it can take their shadows), scaled to look as bright as before where the lamp reaches
      const mat = keep(new THREE.MeshLambertMaterial({ map: floorTex, color: new THREE.Color().setScalar(1 / (AMB + SUN * sunUp)) }));
      mat.onBeforeCompile = (sh) => {
        sh.uniforms.uTime = uTime; sh.uniforms.uCaus = { value: lit ? 0.16 * bright : 0.0 };
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;\nuniform float uTime;\nuniform float uCaus;\n' + CAUSTIC)
          .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb += vec3(0.8, 0.96, 1.0) * uCaus * pow(sjCaustic(vW.xz, uTime), 2.4) * clamp(0.12 + dot(gl_FragColor.rgb, vec3(0.3, 0.6, 0.1)) * 1.5, 0.0, 1.0);   // light dances on the floor in proportion to how bright the floor is: on dark sand it must not read as white lines');
      };
      skin(mat, 'floor'); const floor = new THREE.Mesh(geo, mat); floor.receiveShadow = true; root.add(floor);
      // the substrate seen through the front glass: a solid band down to the bottom
      const fg = keep(new THREE.PlaneGeometry(W, 1, 64, 1)), fp = fg.attributes.position;
      for (let i = 0; i < fp.count; i++) { const x = fp.getX(i); fp.setY(i, fp.getY(i) > 0 ? floorAt(x, D / 2) : 0); }
      const front = new THREE.Mesh(fg, keep(new THREE.MeshBasicMaterial({ map: frontTex, color: new THREE.Color().setScalar((0.4 + bright * 0.35) * night) })));
      front.position.z = D / 2 - 0.02; root.add(front);
      // and through the side glass: the same cut, following the floor as it rises toward the back
      const sideTex = keep(frontTex.clone()); sideTex.repeat.set(frontTex.repeat.x * D / W, frontTex.repeat.y); sideTex.needsUpdate = true;
      const sideMat = keep(new THREE.MeshBasicMaterial({ map: sideTex, color: new THREE.Color().setScalar((0.36 + bright * 0.32) * night), side: THREE.DoubleSide }));
      [-1, 1].forEach(sx => {
        const sgeo = keep(new THREE.PlaneGeometry(D, 1, 32, 1)), sp = sgeo.attributes.position;
        for (let i = 0; i < sp.count; i++) { const z = -sp.getX(i); sp.setY(i, sp.getY(i) > 0 ? floorAt(sx * W / 2, z) : 0); }
        const m = new THREE.Mesh(sgeo, sideMat); m.rotation.y = Math.PI / 2; m.position.x = sx * (W / 2 - 0.02); root.add(m);
      });
    }
    // glass, rim, stand and the light above
    {
      const box = keep(new THREE.BoxGeometry(W, H, D)); box.translate(0, H / 2, 0);
      const edges = new THREE.LineSegments(keep(new THREE.EdgesGeometry(box)), keep(new THREE.LineBasicMaterial({ color: 0x9fb8c8, transparent: true, opacity: 0.55 })));
      root.add(out(edges));
      const glassMat = keep(new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.05, depthWrite: false, side: THREE.DoubleSide }));
      [[W, H, 0, H / 2, -D / 2, 0], [D, H, -W / 2, H / 2, 0, Math.PI / 2], [D, H, W / 2, H / 2, 0, -Math.PI / 2]].forEach(([w, h, x, y, z, ry]) => {
        const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, h)), glassMat); m.position.set(x, y, z); m.rotation.y = ry; root.add(out(m));
      });
      // side walls tinted as water seen edge-on
      const sideMat = keep(new THREE.MeshBasicMaterial({ color: waterCol, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }));
      [-1, 1].forEach(s => { const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(D, H)), sideMat); m.position.set(s * W / 2, H / 2, 0); m.rotation.y = Math.PI / 2; root.add(out(m)); });
      // the cabinet it stands on: two plain doors, lit from the tank and sinking into the dark of the room (on an upright phone it fills the lower half)
      const sh = H * 0.06 + 2, stand = new THREE.Mesh(keep(new THREE.BoxGeometry(W * 1.04, sh, D * 1.06)), keep(new THREE.MeshBasicMaterial({ color: 0x1a242e })));
      stand.position.y = -sh / 2; root.add(out(stand));
      const ch = Math.max(60, H * 1.3), c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256), room = '#' + roomCol.getHexString();
      g.addColorStop(0, lit ? '#1c2832' : '#121a22'); g.addColorStop(0.75, room); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
      const side = c.cloneNode(); side.getContext('2d').drawImage(c, 0, 0);
      const sm = x.createLinearGradient(0, 0, 0, 256); sm.addColorStop(0, 'rgba(0,0,0,0.5)'); sm.addColorStop(0.75, 'rgba(0,0,0,0)'); x.fillStyle = sm; x.fillRect(127, 4, 2, 252); x.fillRect(4, 5, 248, 1.5);
      const hd = x.createLinearGradient(0, 0, 0, 256); hd.addColorStop(0, 'rgba(150,170,185,0.4)'); hd.addColorStop(0.5, 'rgba(150,170,185,0)'); x.fillStyle = hd; x.fillRect(119, 22, 2, 42); x.fillRect(135, 22, 2, 42);
      const front = keep(new THREE.MeshBasicMaterial({ map: keep(texOf(c)), fog: false })), sides = keep(new THREE.MeshBasicMaterial({ map: keep(texOf(side)), fog: false }));
      const cab = new THREE.Mesh(keep(new THREE.BoxGeometry(W * 1.02, ch, D * 1.02)), [sides, sides, sides, sides, front, sides]); cab.position.y = -sh - ch / 2; root.add(out(cab));
      const lt = SJ.getLight ? SJ.getLight() : { id: 'off' }, nSpot = /^(track|hanging)$/.test(lt.style) && SJ.lightSpotsOf ? SJ.lightSpotsOf(lt) : 0;
      if (nSpot) {
        // spotlights on a ceiling rail, spread over the water: a basking box has its own lamp and keeps its end free
        let a0 = -W / 2, a1 = W / 2; for (const it of cap.items) if (it.id === 'tt_topper') { const w = SJ.getItemCm(it.id, it.size).w; if (X(it.px) < 0) a0 = Math.max(a0, -W / 2 + w); else a1 = Math.min(a1, W / 2 - w); }
        const yR = Math.max(H + clamp(H * 0.22, 8, 13), topY + 5), r = clamp(W * 0.022, 1.6, 3), dk = keep(new THREE.MeshBasicMaterial({ color: 0x1b2530 }));
        const rail = new THREE.Mesh(keep(new THREE.BoxGeometry(W * 0.98, 0.9, 1.6)), dk); rail.position.set(0, yR, 0); root.add(out(rail));
        for (let i = 0; i < nSpot; i++) { const x = a0 + (a1 - a0) * (i + 0.5) / nSpot, yS = yR - r * 2.4;
          const head = new THREE.Mesh(keep(new THREE.CylinderGeometry(r * 0.8, r, r * 2.4, 14)), dk); head.position.set(x, yS, 0); root.add(out(head));
          const stem = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.25, 0.25, r * 1.4, 6)), dk); stem.position.set(x, yR - r * 0.7, 0); root.add(out(stem));
          if (lit) { const face = new THREE.Mesh(keep(new THREE.CircleGeometry(r * 0.86, 16)), keep(new THREE.MeshBasicMaterial({ color: 0xfff6df }))); face.rotation.x = Math.PI / 2; face.position.set(x, yS - r * 1.22, 0); root.add(out(face));
            const y1 = H * (1 - (SJ.surfNy ? SJ.surfNy() : 0.06)), hgt = yS - r * 1.2 - y1, cone = new THREE.Mesh(keep(new THREE.CylinderGeometry(r * 0.8, r * 0.8 + hgt * 0.3, hgt, 20, 1, true)), keep(new THREE.MeshBasicMaterial({ color: 0xffedc8, transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide }))); cone.position.set(x, y1 + hgt / 2, 0); root.add(out(cone)); } }
      } else if (lt.id !== 'off') {
        const lamp = new THREE.Mesh(keep(new THREE.BoxGeometry(W * 0.94, 1.6, Math.min(12, D * 0.3))), keep(new THREE.MeshBasicMaterial({ color: 0x1b2530 })));
        lamp.position.set(0, H + 3, 0); root.add(out(lamp));
        if (lit) { const glow = new THREE.Mesh(keep(new THREE.PlaneGeometry(W * 0.9, Math.min(10, D * 0.26))), keep(new THREE.MeshBasicMaterial({ color: 0xeaf6ff }))); glow.rotation.x = Math.PI / 2; glow.position.set(0, H + 2.15, 0); root.add(out(glow)); }
      }
    }
    // the water surface: a sheet just below the rim that shimmers
    const surfY = H * (1 - (SJ.surfNy ? SJ.surfNy() : 0.06));
    // the surface from below mirrors the tank (total internal reflection at a slant), from above it glints;
    // the mirror image is the tank drawn flipped about the surface into a half-size picture (skipped on lighter phones)
    const reflRT = lowEnd ? null : keep(new THREE.WebGLRenderTarget(4, 4, { samples: 0 }));
    const surfU = { tRefl: { value: reflRT ? reflRT.texture : null }, uHas: { value: reflRT ? 1 : 0 }, uRes: { value: new THREE.Vector2(1, 1) }, uTime, uSurf: { value: surfY },
      uWater: { value: waterCol.clone().multiplyScalar(1.6) }, uLit: { value: lit ? 1 : 0.35 } };
    // the surface heaves: long slow swells with shorter ripples on top, stronger with more water movement.
    // The same height is used by the sheet, the line at the front glass and anything floating (waveH below)
    const WAVE = `uniform float uAmp; float sjWave(vec2 p, float t) { return uAmp * (sin(p.x * 0.42 + t * 1.5) * 0.55 + sin(p.y * 0.61 - t * 1.25 + p.x * 0.17) * 0.45 + sin((p.x + p.y) * 1.3 + t * 2.6) * 0.22); }`;
    const surfAmp = { value: 0.14 };
    const waveH = (x, z, tt) => surfAmp.value * (Math.sin(x * 0.42 + tt * 1.5) * 0.55 + Math.sin(z * 0.61 - tt * 1.25 + x * 0.17) * 0.45 + Math.sin((x + z) * 1.3 + tt * 2.6) * 0.22);
    surfU.uAmp = surfAmp;
    const surfMat = keep(new THREE.ShaderMaterial({ uniforms: surfU, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'uniform float uTime; ' + WAVE + ' varying vec3 vW; void main() { vec4 w = modelMatrix * vec4(position, 1.0); w.y += sjWave(w.xz, uTime); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform sampler2D tRefl; uniform float uHas, uTime, uSurf, uLit; uniform vec2 uRes; uniform vec3 uWater; varying vec3 vW;
        void main() {
          vec2 p = vW.xz;
          vec2 wv = vec2(sin(p.x * 0.55 + uTime * 1.2) + 0.6 * sin(p.y * 0.9 - uTime * 0.9 + p.x * 0.3), cos(p.y * 0.5 + uTime * 1.0) + 0.5 * cos(p.x * 1.1 + uTime * 0.7));
          vec3 V = normalize(cameraPosition - vW); float c = abs(V.y);
          float glint = pow(max(0.0, sin(p.x * 0.42 + uTime * 1.5 + wv.y * 1.4) * sin(p.y * 0.36 - uTime * 1.2 + wv.x * 1.4)), 5.0) * uLit * 1.25;
          vec4 col;
          if (cameraPosition.y < uSurf) {
            float tir = smoothstep(0.74, 0.5, c);
            vec3 refl = uHas > 0.5 ? texture2D(tRefl, gl_FragCoord.xy / uRes + wv * 0.011).rgb : uWater * (0.3 + 0.12 * wv.x * wv.y * 0.5);   // without the mirror: the dark tank it would show, a little uneven
            col = vec4(mix(uWater, refl * 0.92 + uWater * 0.1, tir) + glint * 0.35, mix(0.2, 0.9, tir));
          } else {
            float fr = pow(1.0 - c, 3.0);
            col = vec4(vec3(0.72, 0.88, 0.97) + glint * 0.3, 0.07 + 0.35 * fr + glint * 0.12);
          }
          gl_FragColor = col;
          #include <colorspace_fragment>
        }`
    }));
    {
      const sg = lowEnd ? 24 : 56;
      const s = new THREE.Mesh(keep(new THREE.PlaneGeometry(W, D, sg, Math.max(8, Math.round(sg * D / W)))), surfMat); s.rotation.x = -Math.PI / 2; s.position.y = surfY; root.add(out(s));
      const line = new THREE.Mesh(keep(new THREE.PlaneGeometry(W, 0.35, sg, 1)), keep(new THREE.ShaderMaterial({ uniforms: { uTime, uAmp: surfAmp }, transparent: true,
        vertexShader: 'uniform float uTime; ' + WAVE + ' void main() { vec4 w = modelMatrix * vec4(position, 1.0); w.y += sjWave(w.xz, uTime); gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: 'void main() { gl_FragColor = vec4(0.85, 0.95, 1.0, 0.6); }' })));
      line.position.set(0, surfY, D / 2 + 0.05); root.add(out(line));
    }
    // sun shafts from the light, swaying slowly
    const shafts = [];
    if (lit) {
      const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
      const gx = g.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)');
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, 64, 256);
      const tx = keep(texOf(c));
      for (let i = 0; i < 5; i++) {
        const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(W * (0.08 + 0.06 * hash('s' + i)), surfY * 0.95)), keep(new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.05 + 0.05 * bright, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })));
        m.position.set((hash('x' + i) - 0.5) * W * 0.8, surfY - surfY * 0.475, (hash('z' + i) - 0.5) * D * 0.7); m.rotation.z = (hash('r' + i) - 0.5) * 0.35;
        m.userData = { ph: hash('p' + i) * 6.28, rz: m.rotation.z }; root.add(m); out(m); shafts.push(m);
      }
    }

    // plants, stones, wood: the planner's own art on cut-out cards, standing at a depth by zone
    const cards = [];
    const itemOf = (uid) => (state.hardscapeItems || []).find(x => x.uid === uid) || (state.plantItems || []).find(x => x.uid === uid) || null;
    // what a piece is and where it stands: its shape, turn and lean come from this, so a tank looks the same every time it is opened
    const sk = (it) => { const o = itemOf(it.uid); return o ? `${o.id}|${o.size || ''}|${Math.round((o.nx || 0) * 500)}` : it.uid; };
    // ---- plants built from photos and leaf sheets (view3d-plants.js) ----
    const plantKit = SJ.View3dPlants.make({ THREE, AMB, SUN, D, H, Y, floorAt, groundShade: (sh) => groundShade(sh), keep, lowEnd, surfY, texOf, uTime, W });
    const { plantMats, realClump, leafPlant, topPlant, mossPlant, foldAtSurface } = plantKit;
    const toned = new Map(), RED = [1.75, 0.6, 0.66], PINK = [1.28, 0.86, 0.88], RED_TONE = {
      pl_ludwigia: RED, pl_rotala: RED, pl_rotala_hra: RED, pl_rotala_macrandra: RED, pl_alternanthera: RED, pl_alternanthera_mini: RED, pl_tiger_lotus: RED, pl_ludwigia_arcuata: RED, pl_ammannia: RED, pl_buce_red: RED,
      pl_rotala_rotundifolia: PINK, pl_ludwigia_repens: PINK, pl_ludwigia_palustris: PINK, pl_rotala_wallichii: PINK, pl_pogostemon_stellatus: PINK };

    // The leaves come from other pictures than the planner's plant photos, so each kind had a green of its own. Here every plant is
    // given the colours of its photo, measured low down and at the top (red tips over olive stems), as a gain on its own leaf's colour.
    const palOf = new Map(), lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    const meanOf = (im, y0, y1, cut = 200) => { const n = 72, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, n, n); const d = g.getImageData(0, 0, n, n).data, px = [];
      for (let y = Math.floor(n * y0); y < n * y1; y++) for (let x = 0; x < n; x++) { const q = (y * n + x) * 4; if (d[q + 3] > cut) px.push([lin(d[q]), lin(d[q + 1]), lin(d[q + 2])]); }
      if (px.length < 40 && cut > 90) return meanOf(im, y0, y1, 90);   // feathery leaves have hardly a solid point at this size
      if (px.length < 12) return null; const L = (p) => p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11; px.sort((a, b) => L(a) - L(b)); const up = px.slice(Math.floor(px.length * 0.35));   // without the gaps and shadows between the leaves
      return [0, 1, 2].map(k => up.reduce((t, p) => t + p[k], 0) / up.length); };
    const LIKE = 0.96;   // how bright a leaf stands against its photo (0.84 until r460: in the tank the plants came out about a quarter darker than their photos)
    const likePhoto = (id, photo, leaf) => { if (palOf.has(id)) return palOf.get(id); let out = null;
      try {
        const all = meanOf(photo, 0, 1), rich = (c) => { const l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; return c.map(v => Math.max(0.004, l + (v - l) * 0.95)); };
        if (all) { const hi = rich(meanOf(photo, 0, 0.35) || all), lo = rich(meanOf(photo, 0.5, 0.95) || all), own = leaf ? meanOf(leaf, 0, 1, LEAF3D[id]?.form === 'whorl' ? 50 : 200) : all, g = (c) => c.map((v, k) => clamp(LIKE * v / Math.max(0.004, own[k]), 0.25, 9)), kl = LIKE / (AMB + SUN * 0.35);
          if (/tuft_hairgrass/.test(LEAF3D[id]?.u || '')) for (let k = 0; k < 3; k++) hi[k] = lo[k] * 1.3;   // grass: the pale top of its photo is flowers and glare, the blades are green to the tip
          if (own) { const moss = !!MOSS3D[id], a = rich(all); out = { lo: g(moss ? a : lo), hi: g(moss ? a : hi), stemLo: lo.map(v => v * kl), stemHi: hi.map(v => v * kl) }; if (!leaf) out.lo = out.hi = g(a);
            out.own = own; out.mono = leaf && /wallichii|tuft_hairgrass/.test(LEAF3D[id]?.u || '') ? 0.8 : 0; }
          // a leaf that is crimson and green within itself, or a blade with white glare on it: keep its light and dark, take the colour from the photo
        }
      } catch (_) {}
      palOf.set(id, out); return out; };

    // photo wood is shaped differently from the drawing: plants tied onto wood settle onto the photo's real surface
    const solids = [], tiedPl = [], moveCards = [];
    // where things stand (depth by zone, stands of plants, standing on the floor, sitting on wood and stone): view3d-place.js
    const place = SJ.View3dPlace.make({ THREE, W, D, H, T, floorAt, lowEnd, cap, itemOf, solids, root: () => root });
    const { inGlass, placeZ } = place;
    const alphaOf = (im) => { const n = 96, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.drawImage(im, 0, 0, n, n); return { n, d: g.getImageData(0, 0, n, n).data }; };
    // floor height for the shader (darkening where things meet the ground): one row along the width, the back rise added in the shader
    const riseMax = Math.min(5, H * 0.09);
    const floorHTex = (() => { const n = 256, d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { const v = Math.round(clamp(floorAt((i / (n - 1) - 0.5) * W, D / 2) / H, 0, 1) * 255); d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = v; d[i * 4 + 3] = 255; }
      const t = new THREE.DataTexture(d, n, 1, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return keep(t); })();
    const groundShade = (sh) => {
      sh.uniforms.uFH = { value: floorHTex }; sh.uniforms.uFS = { value: new THREE.Vector4(W, D, H, riseMax) };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 sjWp;').replace('#include <project_vertex>', '#include <project_vertex>\nsjWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 sjWp;\nuniform sampler2D uFH;\nuniform vec4 uFS;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          float sjFh = texture2D(uFH, vec2(sjWp.x / uFS.x + 0.5, 0.5)).r * uFS.z + uFS.w * clamp((-sjWp.z / (uFS.y * 0.5) + 1.0) * 0.5, 0.0, 1.0);
          diffuseColor.rgb *= mix(0.4, 1.0, smoothstep(-0.3, 1.8, sjWp.y - sjFh));`);
    };
    // a soft dark patch where a piece meets the floor
    const contactTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
      const r = g.createRadialGradient(32, 32, 3, 32, 32, 31); r.addColorStop(0, 'rgba(0,0,0,0.85)'); r.addColorStop(0.55, 'rgba(0,0,0,0.45)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return keep(texOf(c)); })();
    // ...laid over the floor's rise and dips: a flat patch sinks into the sand on one side and ends there in a straight cut
    const drape = (m) => { const pa = m.geometry.attributes.position, own = m.updateMatrix; let was = '';
      m.updateMatrix = () => { const p = m.position, s = m.scale, now = p.x + '_' + p.y + '_' + p.z + '_' + s.x + '_' + s.z;
        if (now !== was) { was = now; const y0 = floorAt(p.x, p.z); for (let i = 0; i < pa.count; i++) pa.setY(i, floorAt(p.x + pa.getX(i) * s.x, p.z + pa.getZ(i) * s.z) - y0); pa.needsUpdate = true; m.geometry.computeBoundingSphere(); }
        own.call(m); }; };
    const addContact = (w, d, op) => { const g = keep(new THREE.PlaneGeometry(1, 1, 10, 8)); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, keep(new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false, opacity: op, polygonOffset: true, polygonOffsetFactor: -3 }))); m.scale.set(w, 1, d); m.userData.op = op; drape(m); root.add(m); return m; };
    const landTops = [];
    for (const it of cap.items) {
      const res = clamp(420 / Math.max(it.itemW, it.itemH, 1), 1, 5);
      const p = paintCard(it.draw, -it.itemW * 1.05, -it.itemH * 1.45, it.itemW * 2.1, it.itemH * 1.75, res);
      if (!p) continue;
      let tex = keep(texOf(p.canvas)), canvas = p.canvas;
      let wCm = p.w * cmPerPx, hCm = p.h * cmPerPxY;
      const grp = new THREE.Group();
      // card centre relative to the pivot (y up in 3D); the drawing's own bottom is where the piece meets the floor
      let cx = (p.l + p.w / 2) * cmPerPx, cy = -(p.t + p.h / 2) * cmPerPxY;
      const bottom = cy - hCm / 2;
      const solid = it.kind !== 'plant'; it.byHard = !solid && place.byHard(it);
      const rp = REAL && !solid ? SJ.REAL_PLANTS?.[it.id] : null, rpIms = rp ? (rp.urls || []).map(u => pics.get(u)).filter(Boolean) : [];
      const mdl = !(REAL && solid && !it.top) ? null : MODELS3D[it.id] ? models.get(MODELS3D[it.id].m) : PROC_WOOD[it.id] ? makeWood(it.id, Math.floor(hash(sk(it)) * 1e6) + 11, lowEnd) : null;
      const hIm = REAL && solid ? pics.get(hardUrl(it.id)) : null;
      const l3 = !REAL || solid ? null : it.zone === 'fl' ? TOP3D[it.id] : (LEAF3D[it.id] || MOSS3D[it.id]), l3Im = l3 ? pics.get(l3.u) : null;
      if (hIm && /^(boulders|cobbles)$/.test(PROC_WOOD[it.id]?.make || '')) { /* a heap built in 3D keeps the drawn slot: the photo's own proportions would shrink it */ }
      else if (hIm) {
        // the photo of this stone or wood, as wide as the drawing and standing on the same spot
        // sized the way the planner's own photo mode sizes it: as wide as the slot allows, as tall as the slot allows
        const asp = hIm.naturalWidth / hIm.naturalHeight, rh = typeof SJ.REAL_HARD[it.id] === 'string' ? {} : SJ.REAL_HARD[it.id];
        const dw = Math.min(it.itemW * (rh.wScale ?? 1), it.itemH * (rh.hScale ?? 0.96) * asp);
        wCm = dw * cmPerPx; hCm = wCm / asp;
        cy = it.top ? it.itemH * 0.45 * cmPerPxY : bottom + hCm / 2; canvas = hIm;
        if (it.fx < 0) {   // turned round in the plan (or held on the right-hand glass): the photo is turned too, so a ramp leads down the same way
          canvas = document.createElement('canvas'); canvas.width = hIm.naturalWidth; canvas.height = hIm.naturalHeight; const g = canvas.getContext('2d'); g.translate(canvas.width, 0); g.scale(-1, 1); g.drawImage(hIm, 0, 0); }
        tex = keep(texOf(canvas));
      }
      let turn = solid ? 0.15 : 0.35, solidDepth = 0;
      const sinkS = mdl ? 0.25 : hIm ? ((typeof SJ.REAL_HARD[it.id] === 'object' ? SJ.REAL_HARD[it.id].sink : 0) ?? 0.04) * hCm + 0.3 : 0.15;
      if (solid && mdl) {
        // a scanned stone/root: lay its longest side along the slot, fit it to the drawing's size, give each copy its own turn
        const md = MODELS3D[it.id] || Object.assign({ sat: 1, tint: [1, 1, 1] }, PROC_WOOD[it.id]), o = MODELS3D[it.id] ? mdl.clone(true) : mdl, b0 = new THREE.Box3().setFromObject(o), s0 = b0.getSize(new THREE.Vector3());
        const piv = new THREE.Group(), mid = new THREE.Group(); mid.add(o); piv.add(mid);
        // stand it the way that best matches the drawing's shape (a tall stone upright, a flat one lying), lying flat if it's close
        const want = Math.log(wCm / hCm); let bestR = 0, bestS = 1e9;
        if (md.wood) bestS = -1;   // wood lies along its length (and may lean, below), never stood on end
        [[0, 0, 0], [0, 0, Math.PI / 2], [Math.PI / 2, 0, 0]].forEach((r, k) => {
          const ex = k === 1 ? [s0.y, s0.x] : k === 2 ? [Math.max(s0.x, s0.y), s0.z] : [Math.max(s0.x, s0.z), s0.y];
          const sc2 = Math.abs(Math.log(ex[0] / ex[1]) - want) + (k ? 0.35 : 0);
          if (sc2 < bestS) { bestS = sc2; bestR = k; }
        });
        if (PROC_WOOD[it.id] || md.flat) bestR = 0;   // grown upright already / a set of loose stones stays on the ground
        if (md.wood) bestR = [s0.y, s0.x, s0.z].indexOf(Math.min(s0.y, s0.x, s0.z));   // thinnest side up: the piece lies down
        if (bestR === 1) o.rotation.z = Math.PI / 2; else if (bestR === 2) o.rotation.x = Math.PI / 2;
        o.updateMatrixWorld(true); const s0r = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
        if (s0r.z > s0r.x * 1.15) mid.rotation.y = Math.PI / 2;   // longest side along x
        if (md.wood) {
          // a long piece in a tall slot leans with one end on the floor, the way driftwood is usually set
          const len = Math.max(s0r.x, s0r.z), thick = s0r.y;
          if (len > thick * 2.5 && hCm > wCm * 0.35) { const tilt = clamp(Math.atan2(hCm - thick * (wCm / len), wCm) * 0.95, 0, 0.85); piv.rotation.z = (hash(sk(it) + 't') < 0.5 ? 1 : -1) * tilt; }
        }
        piv.rotation.y += (hash(sk(it) + 'y') - 0.5) * 0.7 + (hash(sk(it) + 'f') < 0.5 ? Math.PI : 0);
        piv.updateMatrixWorld(true);
        const b1 = new THREE.Box3().setFromObject(piv), s1 = b1.getSize(new THREE.Vector3());
        let sc = Math.min(wCm / s1.x, (hCm * 1.08) / s1.y);
        const heap = /^(boulders|cobbles)$/.test(PROC_WOOD[it.id]?.make || '');   // a heap of stones is fitted to the drawn width and height; only its depth gives way
        if (/^(bamboo|reed)$/.test(PROC_WOOD[it.id]?.make || '')) sc = hCm * 1.02 / s1.y;   // upright canes: as tall as drawn, whatever their turn makes of the width
        if (PROC_WOOD[it.id] && !heap) sc = Math.min(sc, (D * 0.42) / s1.z);   // grown wood keeps its round limbs: shrink rather than flatten
        const dep = Math.min(s1.z * sc, D * 0.42), sz = dep / (s1.z * sc);
        // a piece fitted by its width can come out much lower than the planner draws it (a root
        // or log lying down, a low stone): it is raised a little toward the drawn height
        const hy = PROC_WOOD[it.id] && !heap ? 1 : clamp(hCm / Math.max(0.01, s1.y * sc), 1, md.wood ? 1.35 : 1.2);
        piv.scale.set(sc, sc * hy, sc * sz);
        piv.position.set(cx - (b1.min.x + b1.max.x) / 2 * sc, bottom - b1.min.y * sc * hy, -(b1.min.z + b1.max.z) / 2 * sc * sz);
        const ms = [];
        o.traverse(m => {
          if (!m.isMesh) return;
          const src = m.material, own = !!src.userData?.own, pr = !!src.userData?.proc;
          const mat = keep(new THREE.MeshLambertMaterial({ map: src.map || null, normalMap: lowEnd ? null : (src.normalMap || null), color: own ? src.color.clone() : new THREE.Color(1, 1, 1), alphaTest: pr ? src.alphaTest : 0, side: pr ? src.side : THREE.FrontSide }));
          mat.onBeforeCompile = (sh) => { groundShade(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
            { float l = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)); diffuseColor.rgb = mix(vec3(l), diffuseColor.rgb, ${md.sat.toFixed(2)}) * vec3(${(own ? [1, 1, 1] : md.tint).map(v => v.toFixed(3)).join(', ')}); }`); };
          mat.customProgramCacheKey = () => `solid|${md.sat}|${own ? '' : md.tint.join()}`;   // the numbers are written into the shader: without them in the key every stone and root would share the first one's colour
          if (it.id === 'bio_bamboo' || it.id === 'bio_reed') { renderer.localClippingEnabled = true; mat.clippingPlanes = [new THREE.Plane(new THREE.Vector3(0, -1, 0), H - 0.2)]; mat.side = THREE.DoubleSide; }   // canes taller than the tank end at its rim, as they are drawn, not through the lamp
          m.material = mat; m.castShadow = true; m.receiveShadow = true; ms.push(m);
        });
        grp.add(piv); solidDepth = dep / 2;
        hCm = s1.y * sc; wCm = s1.x * sc;
        solids.push({ grp, ms, alpha: null, x0: cx - wCm / 2, x1: cx + wCm / 2 });
      } else if (solid) {
        // stones and wood: a body of their own, lit from above
        const depth = Math.min(wCm, hCm) * (it.top ? 0.12 : 0.34), r = reliefGeo(canvas, wCm, hCm, depth, lowEnd ? 56 : 80);
        const mat = keep(new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.42, side: THREE.DoubleSide }));
        mat.alphaToCoverage = !lowEnd; mat.onBeforeCompile = groundShade;
        solidDepth = depth;
        const ms = [];
        for (const g of [r.front, r.back]) { keep(g); const m = new THREE.Mesh(g, mat); m.position.set(cx, cy, 0); m.castShadow = true; m.receiveShadow = true; grp.add(m); ms.push(m); }
        if (!it.top) solids.push({ grp, ms, alpha: alphaOf(canvas), x0: cx - wCm / 2, x1: cx + wCm / 2 });
      } else if (l3Im) {
        // plants with real leaf sheets: built leaf by leaf (or pad by pad on the surface) instead of standing photos
        if (it.zone === 'fl') topPlant(grp, l3, l3Im, it, cx, wCm); else if (l3.form === 'mound' || l3.form === 'carpet') mossPlant(grp, l3, l3Im, it, cx, bottom, wCm, hCm); else leafPlant(grp, l3, l3Im, it, cx, bottom, wCm, hCm);
        if (it.tied) tiedPl.push({ grp, cx, bottom });
        turn = 0;
      } else if (rpIms.length) {
        // photo plants: a real clump of separate stems / crowns spread over the plant's footprint in width and depth
        realClump(grp, rp, rpIms, it, cx, bottom, wCm, hCm);
        if (it.tied) tiedPl.push({ grp, cx, bottom });
        turn = 0;
      } else {
        // drawn plants: the same art on three crossed cards, so a clump stays a clump from the side
        const mat = keep(new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.42, side: THREE.DoubleSide, color: new THREE.Color().setScalar(shade) }));
        const geo = keep(new THREE.PlaneGeometry(wCm, hCm));
        const m0 = new THREE.Mesh(geo, mat); m0.position.set(cx, cy, 0); m0.castShadow = it.zone !== 'fl'; grp.add(m0);
        if (it.tied) tiedPl.push({ grp, cx, bottom: 0 });
        if (it.zone !== 'fl' && hCm > 2.5) {
          const dim = keep(new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.42, side: THREE.DoubleSide, color: new THREE.Color().setScalar(shade * 0.8) }));
          [-1, 1].forEach(sg => { const piv = new THREE.Group(); piv.position.x = cx; piv.rotation.y = sg * (0.95 + 0.25 * hash(sk(it) + sg)); const m = new THREE.Mesh(geo, dim); m.position.set(0, cy, 0); m.castShadow = true; m.scale.set(-0.82, 0.94, 1); piv.add(m); grp.add(piv); });
        }
      }
      // red plants: the photo leaves are a muted red-brown and the water takes more red out of them, so next to the
      // planner's drawing they looked green. Their red is lifted here (same leaves, a warmer light on them).
      const pal = REAL && !solid && it.zone !== 'fl' && rpIms.length ? likePhoto(it.id, rpIms[0], l3Im) : null, tone = REAL && !solid && !pal ? RED_TONE[it.id] : null;
      if (pal || tone) grp.traverse(o => { if (!o.isMesh || !o.material?.color) return; const stem = pal && !o.material.map, k = o.material.uuid + (pal ? it.id + Math.round(hCm) : tone.join());
        let m = toned.get(k); if (!m) { const was = o.material.onBeforeCompile; m = keep(o.material.clone()); m.onBeforeCompile = was; m.customProgramCacheKey = o.material.customProgramCacheKey; m.alphaToCoverage = o.material.alphaToCoverage;
          if (tone) m.color.setRGB(o.material.color.r * tone[0], o.material.color.g * tone[1], o.material.color.b * tone[2]);
          else {
            if (stem) m.color.setScalar(1);
            const lo = stem ? pal.stemLo : pal.lo, hi = stem ? pal.stemHi : pal.hi, u = { sjLo: { value: new THREE.Vector3(...lo) }, sjHi: { value: new THREE.Vector3(...hi) }, sjOwn: { value: new THREE.Vector4(...pal.own, stem ? 0 : pal.mono) }, sjSpan: { value: l3Im && !MOSS3D[it.id] ? new THREE.Vector2(bottom + hCm * 0.15, bottom + hCm * 0.9) : new THREE.Vector2(0, 1) } };
            m.onBeforeCompile = (sh) => { was.call(m, sh); Object.assign(sh.uniforms, u);
              sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float sjLy;\nvarying float sjLv;').replace('#include <begin_vertex>', '#include <begin_vertex>\nsjLy = position.y;\nsjLv = sin(position.x * 1.9 + position.z * 2.7) * 0.6 + sin(position.x * 0.53 - position.z * 0.71 + position.y * 0.37) * 0.4;');
              sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float sjLy;\nvarying float sjLv;\nuniform vec3 sjLo;\nuniform vec3 sjHi;\nuniform vec4 sjOwn;\nuniform vec2 sjSpan;')
                .replace('#include <map_fragment>', '#include <map_fragment>\nfloat sjH = smoothstep(sjSpan.x, sjSpan.y, sjLy);\nif (sjOwn.w > 0.0) diffuseColor.rgb = mix(diffuseColor.rgb, sjOwn.rgb * min(2.0, dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) / dot(sjOwn.rgb, vec3(0.3, 0.59, 0.11))), sjOwn.w);\ndiffuseColor.rgb *= mix(sjLo, sjHi, sjH)' + (PHOTO ? '' : ' * mix(0.84, 1.12, sjH) * (1.0 + 0.16 * sjLv) * mix(vec3(0.95, 1.0, 1.0), vec3(1.02, 1.0, 0.95), sjLv * 0.5 + 0.5)') + ';')
                .replace('#include <opaque_fragment>', (PHOTO ? '' : 'outgoingLight += diffuseColor.rgb * diffuseColor.rgb * vec3(0.95, 0.95, 0.7) * (0.08 + 0.22 * sjH) * ' + (lit ? Math.min(1, bright) : 0.1).toFixed(3) + ';\n') + '#include <opaque_fragment>')
                .replace('#include <fog_fragment>', '#ifdef USE_FOG\ngl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, smoothstep(fogNear, fogFar, vFogDepth) * 0.2);\n#endif'); };   // the water's blue lies on them more lightly. The light comes from above and shines through the upper leaves; no two stems are quite the same green
            const base = String(was); m.customProgramCacheKey = () => 'pal|' + (lit ? bright : 0) + base; }
          toned.set(k, m); }
        o.material = m; });
      const subs = place.addStand(grp, it, { built: !!(l3Im || rpIms.length), low: !!MOSS3D[it.id], cx, bottom, wCm });
      const z = placeZ(it);
      grp.position.set(X(it.px), Y(it.baseY), z);
      if (!it.top && !it.float && solid) grp.position.y = Math.min(grp.position.y, floorAt(grp.position.x, z) + 0.6) - sinkS;
      if (mdl) {   // a scanned stone sits on the real floor, a little bedded in; a wide piece goes down to the lower ground under its edges (the floor slopes)
        const gx = grp.position.x + cx, f0 = floorAt(gx, z); let f1 = f0;
        if (hCm > 5) for (const [sx, sz] of [[-0.35, 0], [0.35, 0], [0, 0.8]]) f1 = Math.min(f1, floorAt(gx + sx * wCm, Math.min(D / 2, z + sz * solidDepth)));
        grp.position.y = Math.max(f1, f0 - Math.min(1.6, hCm * 0.12)) - bottom - Math.min(0.6, 0.12 * hCm);
      }
      // the land over the tank stands on the rim just as it is drawn, its ramp reaching down into the water
      if (it.top) landTops.push({ x: grp.position.x + cx, w: wCm, z: z + solidDepth });
      grp.rotation.z = -(it.rot || 0);
      root.add(grp);
      // keep the whole clump/stone inside the glass (a stand too big for this tank loses its companions)
      const sway = !rpIms.length && it.kind === 'plant' && it.zone !== 'fl' ? (0.02 + 0.02 * hash(sk(it) + 'w')) * (it.over > 0.04 ? 0.3 : 1) : 0;   // one lying along the surface is held by it
      if ((solid && mdl) || l3Im) turn = 0;   // only flat pictures turn toward the camera; what has a real body stays as it was set
      const ext = place.fit(grp, it, { turn, cx, subs, sway });
      // a rooted plant stands on the substrate where it is, neither buried nor hovering
      place.standRooted(grp, it, { built: !!(l3Im || rpIms.length), leaf: !!l3Im, cx, bottom, hCm, x2d: X(it.px), y2d: Y(it.baseY) });
      // the dark patch on the floor under it, and what dragging it needs to know
      const grounded = !it.top && !it.float && it.zone !== 'fl';
      const blob = grounded ? (solid ? addContact(wCm * 1.12, Math.max(3, solidDepth * 2.6), 0.5) : addContact(wCm * 0.95, Math.max(2.5, wCm * 0.55), 0.3)) : null;
      grp.userData.conform?.();
      const card = { uid: it.uid, grp, cx, ext, w: wCm, solid, blob, movable: !it.top && !it.float, tied: !!it.tied, back: it.zone !== 'fg' && !place.foreOf(it), fore: !!place.foreOf(it), y2d: Y(it.baseY), drawn: !(l3Im || rpIms.length || mdl), top: !!it.top };
      card.subs = subs; card.refit = () => Object.assign(ext, place.fit(grp, it, { turn, cx, subs, sway }));
      card.thin = () => { if (!subs.length) return false; grp.remove(subs.pop().sub); Object.assign(ext, place.fit(grp, it, { turn, cx, subs, sway })); return true; };   // one companion fewer: a narrower stand
      grp.userData.card = card; moveCards.push(card);
      if (blob) blob.position.set(grp.position.x + cx, floorAt(grp.position.x + cx, grp.position.z) + 0.04, grp.position.z);
      const flHome = it.kind === 'plant' && it.zone === 'fl' ? { x: grp.position.x, y: grp.position.y, z: grp.position.z, cx } : null;
      card.flHome = flHome;
      cards.push({ grp, turn, sway, ph: hash(sk(it) + 'p') * 6.28, rz: grp.rotation.z, fl: flHome, cx, hh: hCm, plant: it.kind === 'plant' && !it.tied && !flHome, fw: { x: 0, y: 0, z: 0 }, ft: -1, ext, held: it.over > 0.04 ? 0.3 : 1 });
    }

    // plants tied onto wood or stone settle onto that piece's real surface (or the floor, with nothing under them)
    const parted = place.partSolids(moveCards), movedOut = place.clearSolids(moveCards); place.reveal(moveCards);   // rooted plants step out of stones and wood
    place.seatAll(tiedPl);
    for (const c of moveCards) foldAtSurface(c.grp, c.cx);   // where everything stands is settled: what is taller than the water lies down along the surface
    const seatTied = place.seatTied;

    // fish: one texture per species, a bending card per animal
    let finTex = null; const fishTex = new Map(), fish = new Map(), fishLight = 1.05 / (AMB + SUN * 0.45);
    // only fish (and the axolotl) drive themselves with their tail. A shrimp or crayfish keeps its body straight and works the legs under it,
    // a turtle rows with its limbs under a rigid shell, a ray ripples the edge of its disc, a snail or mussel just glides.
    const gaitOf = (sp) => ({ shrimp: 'legs', crayfish: 'legs', turtle: 'row', snail: 'still', stingray: 'ray' })[sp.shape] || 'tail';
    const MOVES = {
      still: '',
      legs: `float low = smoothstep(-0.12, -0.42, position.y / uTall) * smoothstep(-0.34, -0.22, position.x); transformed.x += uAmp * low * sin(uT + position.x * 34.0); transformed.y += uAmp * 0.35 * low * cos(uT + position.x * 34.0);
transformed.y += min(uAmp, 0.006) * smoothstep(0.36, 0.5, position.x) * sin(uT * 0.23);`,
      // a shrimp or crayfish with its real body. Walking legs step in turn, the two sides opposite, and fold back under it when it swims;
      // the paddles under the abdomen then row, the hindmost first (uCurve: 0 on the bottom, 1 swimming)
      legsBody: `float padl = step(1.5, aLeg.x), wl = aLeg.x - 2.0 * padl, stp = uT * 0.6 + aLeg.y * 31.0;
transformed.x += (1.0 - padl) * wl * (uAmp * 1.9 * (1.0 + 0.15 * uCurve) * sin(stp) - 0.055 * uCurve); transformed.y += (1.0 - padl) * wl * (uAmp * 1.1 * max(0.0, cos(stp)) + 0.035 * uCurve);
float row = -0.1 + (uAmp * 9.0 + 0.7 * uCurve) * sin(uT - aLeg.y * 15.0); transformed.x += padl * wl * 0.058 * sin(row); transformed.y += padl * wl * 0.058 * (1.0 - cos(row));
transformed.y += min(uAmp, 0.006) * smoothstep(0.36, 0.5, position.x) * sin(uT * 0.23);`,
      row: `float ph = uT + position.x * 6.0 + step(0.0, position.z) * 3.1416; transformed.x += uAmp * aLeg * sin(ph); transformed.y += uAmp * 0.4 * aLeg * cos(ph);`,   // legs only, left and right in turn; the shell stays rigid
      rowCard: `float low = smoothstep(-0.06, -0.45, position.y / uTall); transformed.x += uAmp * low * sin(uT + position.x * 6.0); transformed.y += uAmp * 0.4 * low * cos(uT + position.x * 6.0);`,
      rayFlat: `float rim = smoothstep(0.25, 1.0, abs(position.z) / uTall) * smoothstep(-0.15, 0.05, position.x), tl = smoothstep(-0.1, -0.5, position.x); transformed.y += uAmp * 0.3 * rim * sin(uT + position.x * 9.0); transformed.z += uAmp * 0.5 * tl * sin(uT * 0.4 + position.x * 4.0) + uCurve * tl * tl;`,   // lying flat: the wings' rims ripple up and down, the tail sways
      ray: `float rim = smoothstep(0.2, 0.5, abs(position.y) / uTall) * smoothstep(-0.12, 0.05, position.x), tl = smoothstep(-0.1, -0.5, position.x); transformed.y += uAmp * 0.22 * rim * sin(uT + position.x * 11.0); transformed.z += uAmp * 0.6 * tl * sin(uT * 0.4 + position.x * 4.0) + uCurve * tl * tl;`
    };
    // the head is at +x, so a wave written as sin(uT + x * k) runs from the head to the tail, the way that drives an animal forward
    const bend = (sh, u) => {
      if (u.gait !== 'tail') { sh.uniforms.uT = u.t; sh.uniforms.uAmp = u.amp; sh.uniforms.uCurve = u.curve; sh.uniforms.uTall = { value: u.tall || 0.4 };
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;\nuniform float uAmp;\nuniform float uCurve;\nuniform float uTall;' + (u.legs ? '\nattribute ' + (u.gait === 'legs' ? 'vec2' : 'float') + ' aLeg;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + MOVES[u.gait === 'row' && !u.legs ? 'rowCard' : u.gait === 'legs' && u.legs ? 'legsBody' : u.gait]);
        if (u.gait === 'rayFlat' || u.pale) { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aPale;\nvarying vec4 vPale;').replace('#include <begin_vertex>', 'vPale = aPale;\n#include <begin_vertex>'); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vPale;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, diffuse * vPale.rgb, vPale.a);'); }   // a ray's underside, a turtle's belly plate: their own tones, not the picture's
        return; }
      sh.uniforms.uT = u.t; sh.uniforms.uAmp = u.amp; sh.uniforms.uCurve = u.curve; sh.uniforms.uLag = u.lag; sh.uniforms.uTall = { value: u.tall || 0.4 };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;\nuniform float uAmp;\nuniform float uCurve;\nuniform float uLag;' + (u.model ? '\nattribute float aFin;' : u.paws ? '\nuniform float uTall;' : ''))
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat tail = smoothstep(0.25, -0.5, position.x);\ntransformed.z += uAmp * ' + (u.long ? '(0.3 + 0.6 * tail) * sin(uT + position.x * 9.0)' : 'tail * sin(uT + position.x * 5.0)') + ' + uCurve * tail * tail;' + (u.model ? '\ntransformed.z += aFin * (uLag * 0.9 + (0.006 + uAmp * 0.1) * sin(uT * 0.8 + position.x * 9.0 + position.y * 8.0));' : '') + (u.paws ? '\nfloat paw = smoothstep(-0.16, -0.5, position.y / uTall) * smoothstep(-0.3, -0.2, position.x) * smoothstep(0.42, 0.36, position.x), pp = uT * 0.7 + (step(0.27, position.x) + step(0.05, position.x) + step(-0.1, position.x)) * 3.1416;\ntransformed.x += paw * (uAmp * 0.8 * (1.0 - uLag) * sin(pp) - 0.05 * uLag); transformed.y += paw * (uAmp * 0.35 * (1.0 - uLag) * max(0.0, cos(pp)) + 0.03 * uLag);' : '') + '\ntransformed.y += uAmp * 0.15 * tail * sin(uT * 0.5 + position.x * 3.0);');
    };
    // on a weak phone animals are flat pictures. Open-water fish are kept from showing their edge, but one that walks the floor faces any way
    // and would shrink to a line: these get their real body while there is room for it (a turtle is about 8900 triangles, twenty shrimps 180000)
    let bodyRoom = 40000; const walks = (sp) => (state.entities || []).filter(e => e.sp?.id === sp.id && e.habit).length;
    const bodied = (sp) => { if (!lowEnd || sp.shape === 'stingray') return true; const n = walks(sp), cost = n * ({ snail: 2100, turtle: 8900, shrimp: 9200, crayfish: 9200 }[sp.shape] || 6000); if (!n || cost > bodyRoom) return false; bodyRoom -= cost; return true; };
    const texFor = (sp) => {
      if (fishTex.has(sp.id)) return fishTex.get(sp.id);
      const c = document.createElement('canvas'); c.width = 512; c.height = 512; const g = c.getContext('2d');
      const ph = pics.get(realFishUrl(sp));
      if (ph) { const k = Math.min(500 / ph.naturalWidth, 500 / ph.naturalHeight); g.drawImage(ph, 256 - ph.naturalWidth * k / 2, 256 - ph.naturalHeight * k / 2, ph.naturalWidth * k, ph.naturalHeight * k); }
      else { g.translate(256, 256); try { SJ.drawFishIllustration(g, sp, 360, 220, 0); } catch (_) {} }
      const d = g.getImageData(0, 0, 512, 512).data; let x0 = 512, y0 = 512, x1 = -1, y1 = -1;
      for (let y = 0; y < 512; y += 2) for (let x = 0; x < 512; x += 2) if (d[(y * 512 + x) * 4 + 3] > 24) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      let out = null;
      if (x1 > x0 && y1 > y0) { out = document.createElement('canvas'); out.width = x1 - x0 + 4; out.height = y1 - y0 + 4; out.getContext('2d').drawImage(c, x0 - 2, y0 - 2, out.width, out.height, 0, 0, out.width, out.height); }
      const r = out ? { tex: keep(texOf(out)), asp: out.height / out.width } : null;
      const solidOne = !!r && bodied(sp);
      if (r && solidOne && (!lowEnd || sp.shape !== 'stingray') && SJ.View3dFishModel && SJ.View3dFishModel.fits(sp)) {   // a fish: its own 3D body with fins (view3d-fishmodel.js)
        const md = SJ.View3dFishModel.build(THREE, out, sp);
        if (md) { r.sheer = keep(SJ.View3dFishModel.partFins(THREE, md)); r.front = keep(md.body); r.back = null; r.model = md; keep(md.pect.geo);
          r.pectMat = keep(new THREE.MeshLambertMaterial({ color: md.pect.color.multiplyScalar(fishLight), map: finTex || (finTex = keep(texOf(SJ.View3dFishModel.finPicture()))), transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })); }
      }
      if (r && !r.front && REAL && solidOne) {   // (a ray lies flat even on a weak phone: as an upright picture it stood on its edge)   // photo look: a real body, as thick as this kind of animal is (a side-on photo gives the outline)
        if (sp.shape !== 'stingray') SJ.View3dFishModel?.rim(out, null);
        const asp = r.asp, thick = Math.min(asp * 0.34, 0.16) * ({ turtle: 1.6, snail: 1.3, stingray: 2.2, shrimp: 0.58, crayfish: 0.85 }[sp.shape] || 1);
        const g = (sp.shape === 'stingray' && SJ.View3dFishModel?.ray?.(THREE, out)) || (/^(shrimp|crayfish)$/.test(sp.shape) && SJ.View3dFishModel?.crust?.(THREE, out, sp.shape === 'crayfish')) || (sp.shape === 'turtle' && SJ.View3dFishModel?.shell?.(THREE, out, sp.id)) || reliefGeo(out, 1, asp, thick, 36, true);
        r.front = keep(g.front); r.back = keep(g.back); if (g.lie) { r.lie = g.lie; r.wide = g.wide; }
      }
      fishTex.set(sp.id, r); return r;
    };
    // a soft dark patch on the floor under each fish, fainter the higher it swims
    const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
      const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(0,0,0,0.9)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return keep(texOf(c)); })();
    const blobGeo = keep(new THREE.PlaneGeometry(1, 0.42)); blobGeo.rotateX(-Math.PI / 2);
    // a fish's shadow lies along the floor's slope, for the same reason as the patches under the pieces
    const riseTilt = Math.atan(Math.min(5, H * 0.09) / D), layShadow = (m, x, fy, z, len) => { const h = Math.max(1, len / 2); m.position.set(x, fy + 0.06, z); m.rotation.set(riseTilt, 0, Math.atan((floorAt(x + h, z) - floorAt(x - h, z)) / (2 * h))); };
    let solidBoxes = null;   // stones and wood as the swimmers see them, measured again after a piece is moved
    // how hard, and which way, the water is being pushed at a point: every outlet's jet, strongest on its axis near the
    // nozzle, spreading and weakening with distance. Plants lean and flutter in it; open-water fish are carried by it.
    const flowAt = (x, y, z, o) => { o.x = o.y = o.z = 0;
      for (const j of gearOut.jets || []) { if (j.ux == null) { const m = Math.hypot(j.dx, j.dy, j.dz) || 1; j.ux = j.dx / m; j.uy = j.dy / m; j.uz = j.dz / m; j.pw = j.strong ? 0.6 + 0.9 * (state._wave?.S ?? 0.5) : 0.55; }
        const rx = x - j.x, ry = y - j.y, rz = z - j.z, a = rx * j.ux + ry * j.uy + rz * j.uz; if (a < -1 || a > j.reach) continue;
        const pd = Math.hypot(rx - a * j.ux, ry - a * j.uy, rz - a * j.uz), rad = 2 + Math.max(0, a) * j.wide * 1.8 + (j.w || 0) * 0.5; if (pd > rad * 2) continue;
        const k = j.pw * Math.pow(1 - Math.max(0, a) / j.reach, 1.2) * Math.exp(-(pd * pd) / (rad * rad)); o.x += j.ux * k; o.y += j.uy * k; o.z += j.uz * k; }
      return o; };
    const swim = SJ.View3dSwim ? SJ.View3dSwim.make({ W, D, H, surfY, floorAt, flow: flowAt, solids: () => {   // (also used for the bottom dwellers below)
      if (!solidBoxes) { const bb = new THREE.Box3(); solidBoxes = moveCards.filter(c => c.solid && !c.top).map(c => { bb.setFromObject(c.grp);
        return { x: (bb.min.x + bb.max.x) / 2, z: (bb.min.z + bb.max.z) / 2, rx: (bb.max.x - bb.min.x) / 2 * 0.8, rz: (bb.max.z - bb.min.z) / 2, top: bb.max.y - (bb.max.y - bb.min.y) * 0.15 }; }); }
      return solidBoxes; } }) : null;
    // the parts that move on their own: fins trail behind a turn and catch up; the pectoral fins scull in turn while the
    // fish holds its place and lie back along the body when it swims
    const fins = (f, moving, curve, dt) => {
      f.lagC += (curve - f.lagC) * Math.min(1, dt * 2.2); f.u.lag.value = f.lagC - curve;
      if (!f.pf) return;
      const open = 1 - clamp(moving * 1.6, 0, 1), ph = t * (2.2 + 2 * f.seed) + f.seed * 40;
      for (let k = 0; k < 2; k++) { const sd = k ? -1 : 1, w = Math.sin(ph + k * Math.PI), a = 0.22 + open * (0.55 + 0.4 * w) + (1 - open) * 0.06 * w;
        f.pf[k].rotation.set(0.25 * open * w, a * sd, 0); }
    };
    let dbgFocus = null;
    const rocksNow = () => { if (!solidBoxes) { const bb = new THREE.Box3(); solidBoxes = moveCards.filter(c => c.solid && !c.top).map(c => { bb.setFromObject(c.grp);
      return { x: (bb.min.x + bb.max.x) / 2, z: (bb.min.z + bb.max.z) / 2, rx: (bb.max.x - bb.min.x) / 2 * 0.8, rz: (bb.max.z - bb.min.z) / 2, top: bb.max.y - (bb.max.y - bb.min.y) * 0.15 }; }); } return solidBoxes; };
    // a mussel sits half buried in open bed: it stays where it is put, never on or inside a stone or a piece of wood
    const seedZ = (f) => (f.seed - 0.5) * D * 0.6 + D * 0.12;
    const mussel = (f, e, x, len, z0) => {
      const zL = Math.max(0, D / 2 - 1 - len * 0.3), xL = W / 2 - len * 0.6;
      const open = (px, pz) => { for (const dx of [-0.45, 0, 0.45]) if (place.solidAt(px + dx * len, pz, 0.8) || (place.topAt(px + dx * len, pz) ?? -1e9) > floorAt(px, pz) + 1) return false; return true; };
      if (f.mx == null || !(t < f.lookT)) { f.lookT = t + 3;
        const ox = f.mx || 0, oz = f.mx == null ? clamp(z0, -zL, zL) : f.z;
        if (f.mx == null || !open(clamp(x + ox, -xL, xL), oz)) {   // the nearest open spot: in depth first, then along the tank
          let best = null, bc = 1e9;
          for (let i = 0; i <= 12; i++) for (const sx of i ? [1, -1] : [1]) for (let k = 0; k <= 10; k++) for (const sz of k ? [1, -1] : [1]) {
            const px = clamp(x + ox + sx * i * 2.5, -xL, xL), pz = clamp(oz + sz * k * D / 10, -zL, zL), c = Math.abs(px - x) * 1.6 + Math.abs(pz - oz);
            if (c < bc && open(px, pz)) { bc = c; best = [px, pz]; } }
          f.mx = best ? best[0] - x : 0; f.z = best ? best[1] : oz; } }
      const px = clamp(x + f.mx, -xL, xL), fy = floorAt(px, f.z), halfB = len * (f.asp || 0.4) * 0.5, want = (e.facing || 1) < 0 ? -1 : 1;
      f.face += (want - f.face) * 0.02;
      f.m.position.set(px, fy + halfB * 0.55, f.z); f.m.scale.set(len, len, len);   // the lower part is in the substrate
      f.m.rotation.set(0, (1 - f.face) * 0.5 * Math.PI * f.side + (f.seed - 0.5) * 0.7, 0.12 * f.face);
      f.u.amp.value = 0; f.u.curve.value = 0;
      layShadow(f.blob, px, fy, f.z, len); f.blob.scale.setScalar(len); f.bm.opacity = lit ? 0.42 : 0.22;
    };
    const syncFish = () => {
      const seen = new Set();
      for (const ent of state.entities || []) {
        const sp = ent.sp; if (!sp) continue;
        seen.add(ent.key);
        if (fish.has(ent.key)) continue;
        const tx = texFor(sp); if (!tx) continue;
        const u = { t: { value: 0 }, amp: { value: 0 }, curve: { value: 0 }, lag: { value: 0 }, model: !!tx.model, gait: tx.model ? 'tail' : tx.lie ? 'rayFlat' : gaitOf(sp), long: /^(eel|weatherloach)$/.test(sp.shape), paws: sp.shape === 'axolotl' && !tx.model, legs: !!tx.front?.attributes.aLeg, pale: !!tx.front?.attributes.aPale, tall: tx.lie ? tx.wide : tx.asp }; let pf = null;
        let m, mat, finMat = null;
        if (tx.front) {
          mat = new THREE.MeshLambertMaterial({ map: tx.tex, alphaTest: 0.4, side: sp.shape === 'axolotl' ? THREE.DoubleSide : THREE.FrontSide,   /* between its gills the halves do not quite meet */ color: new THREE.Color().setScalar(fishLight) });
          mat.onBeforeCompile = (sh) => bend(sh, u);
          m = new THREE.Group(); const a = new THREE.Mesh(tx.front, mat), b2 = tx.back && new THREE.Mesh(tx.back, mat); a.castShadow = true; m.add(a); if (b2) m.add(b2);
          if (tx.sheer) {   // the fins: one see-through sheet in place of two solid ones. Pale skin lets the water through, coloured skin only a little
            const fm = new THREE.MeshLambertMaterial({ map: tx.tex, alphaTest: 0.05, transparent: true, depthWrite: false, side: THREE.DoubleSide, color: mat.color, forceSinglePass: true });
            fm.onBeforeCompile = (sh) => { bend(sh, u); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFin;').replace('#include <begin_vertex>', 'vFin = aFin;\n#include <begin_vertex>');
              sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFin;').replace('#include <map_fragment>', `#include <map_fragment>
                { float hi = max(max(sampledDiffuseColor.r, sampledDiffuseColor.g), sampledDiffuseColor.b), lo = min(min(sampledDiffuseColor.r, sampledDiffuseColor.g), sampledDiffuseColor.b), pale = smoothstep(0.75, 0.3, (hi - lo) / max(hi, 0.02)) * smoothstep(0.02, 0.25, hi);
                  float far = smoothstep(0.04, 0.45, vFin); diffuseColor.a = smoothstep(0.25, 0.95, sampledDiffuseColor.a) * (1.0 - far * mix(0.14, 0.62 - 0.22 * smoothstep(0.35, 0.9, hi), pale)); }`); };
            fm.customProgramCacheKey = () => 'fishS' + (u.long ? 'L' : ''); skin(fm, 'fish'); finMat = fm; m.add(new THREE.Mesh(tx.sheer, fm)); }
          mat.customProgramCacheKey = () => (tx.model ? 'fishM' : 'fishR' + u.gait) + (u.long ? 'L' : '') + (u.paws ? 'W' : '') + (u.legs ? 'G' : '') + (u.pale ? 'P' : ''); skin(mat, 'fish');
          if (tx.model) { const q = tx.model.pect; pf = [1, -1].map(sd => { const fm = new THREE.Mesh(q.geo, tx.pectMat); fm.position.set(q.x, q.y, q.z * sd); fm.scale.z = sd; fm.rotation.order = 'YXZ'; m.add(fm); return fm; }); }
        } else {
          mat = new THREE.MeshBasicMaterial({ map: tx.tex, alphaTest: 0.4, side: THREE.DoubleSide, color: new THREE.Color().setScalar((0.6 + bright * 0.4) * night) });
          mat.onBeforeCompile = (sh) => bend(sh, u); mat.customProgramCacheKey = () => 'fishC' + u.gait + (u.long ? 'L' : '');
          m = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, tx.asp, u.gait === 'tail' ? 16 : 32, u.gait === 'tail' ? 1 : 8)), mat);
        }
        root.add(m);
        const bm = new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, opacity: 0, polygonOffset: true, polygonOffsetFactor: -2 });
        const blob = new THREE.Mesh(blobGeo, bm); root.add(blob);
        const seed = hash(ent.key);
        m.rotation.order = 'YXZ';
        fish.set(ent.key, { m, mat, u, seed, blob, bm, face: (ent.facing || 1) < 0 ? -1 : 1, z: (seed - 0.5) * D * 0.7, vx: 0, vz: 0, lean: 0, side: seed < 0.5 ? -1 : 1, flat: !tx.front, asp: tx.model ? tx.model.half * 2 : tx.lie || tx.asp, pf, finMat, lagC: 0, ent });
        if (swim && !ent.habit) { const dm = SJ.getTankDims(); swim.add(fish.get(ent.key), ((ent.nx + (ent.jx || 0)) - 0.5) * dm.w, (1 - ent.ny) * dm.h, (seed - 0.5) * D * 0.7); }
      }
      for (const [k, f] of fish) if (!seen.has(k)) { root.remove(f.m); root.remove(f.blob); f.mat.dispose(); f.finMat?.dispose(); f.bm.dispose(); fish.delete(k); }
    };
    syncFish();

    // bubbles from the air stone
    // small stones scattered in loose groups over the open floor, and fine particles hanging in the water
    const subId = (SJ.getSubstrate().id || '');
    if (subId !== 'bare') {
      const rnd = SJ.seededRandom ? SJ.seededRandom(Math.floor(hash(subId + W + 'x' + D) * 1e6) + 3) : Math.random;
      const soil = /soil|akadama/.test(subId), n = lowEnd ? 12 : soil ? 18 : 34, pg = keep(SJ.View3dWood.stoneBall(lowEnd ? 1 : 3, 0.1, 2.7));   /* rounded and speckled: a fish passes a finger's width from them */
      const peb = new THREE.InstancedMesh(pg, keep(new THREE.MeshLambertMaterial({ map: SJ.View3dWood.speckTex('floorpeb', '#e4e2de', ['#b9b5ae', '#f7f5f1', '#8f8a83', '#cfcac2'], 420) })), n), mt = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3();
      const base = new THREE.Color(SJ.getSubstrate().color || '#7a6a55'), tones = ['#8a8580', '#6b6660', '#a39a8c', '#57534e', '#b8ad9c'];
      let cxp = 0, czp = 0, k = 0, used = 0;
      for (let tries = 0; used < n && tries < n * 6; tries++) {
        if (k <= 0) { cxp = (rnd() - 0.5) * W * 0.84; czp = (rnd() - 0.5) * D * 0.84; k = 2 + Math.floor(rnd() * 4); }
        k--; const x = clamp(cxp + (rnd() - 0.5) * 7, -W / 2 + 1.5, W / 2 - 1.5), z = clamp(czp + (rnd() - 0.5) * 6, -D / 2 + 1.5, D / 2 - 1.5), r = (soil ? 0.25 : 0.3) + rnd() * rnd() * (soil ? 0.6 : 1.0);
        if (moveCards.some(c => c.solid && !c.top && Math.abs(c.grp.position.x + c.cx - x) < c.w * 0.5 + r && Math.abs(c.grp.position.z - z) < 4)) continue;
        e.set(rnd() * 0.5, rnd() * 6.28, rnd() * 0.5); q.setFromEuler(e); v.set(x, floorAt(x, z) + r * 0.18, z); sc.set(r * (1.1 + rnd() * 0.5), r * (0.5 + rnd() * 0.25), r);
        peb.setMatrixAt(used, mt.compose(v, q, sc)); peb.setColorAt(used, new THREE.Color(tones[(rnd() * tones.length) | 0]).lerp(base, 0.6).multiplyScalar(0.85 + rnd() * 0.3)); used++;
      }
      peb.count = used; peb.instanceMatrix.needsUpdate = true; if (peb.instanceColor) peb.instanceColor.needsUpdate = true; peb.receiveShadow = true; peb.castShadow = !lowEnd; root.add(peb);
    }
    let motes = null;
    { const n = lowEnd ? 50 : 160, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = (hash('mx' + i) - 0.5) * W * 0.94; pos[i * 3 + 1] = 1.5 + hash('my' + i) * (surfY - 2.5); pos[i * 3 + 2] = (hash('mz' + i) - 0.5) * D * 0.9; }
      const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 1, 16, 16, 15); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
      motes = new THREE.Points(g, keep(new THREE.PointsMaterial({ map: keep(texOf(c)), size: 0.32, transparent: true, depthWrite: false, opacity: 0.38, color: 0xdfeee6 }))); root.add(motes); }
    // the equipment, where the planner has it (view3d-gear.js); it says where bubbles rise and water falls back in
    // (all of it hangs on one group, so it can be put up again after a device is moved)
    let gearOut = { bubbles: [], falls: [], flow: 0 }, stream = null, bubbles = null, falls = [], gearGrp = null, gearRoot = null;
    const gearMine = [], gKeep = (o) => { gearMine.push(o); return o; };
    const dropGear = () => { if (gearRoot) root.remove(gearRoot); gearMine.splice(0).forEach(o => { try { o.dispose(); } catch (_) {} }); };
    const buildGear = (list) => {
      dropGear(); gearRoot = new THREE.Group(); root.add(gearRoot); gearOut = { bubbles: [], falls: [], flow: 0 }; stream = null; bubbles = null; falls = []; gearGrp = null;
      if (SJ.View3dGear) { const co2On = state.co2Mode === 'diy' || (state.co2Mode === 'pressurized' && lit);
        const kit = SJ.View3dGear.make({ THREE, W, D, H, surfY, floorAt, keep: gKeep, X, Y, cmX: cmPerPx, cmY: cmPerPxY, real: REAL });
        const baskOn = !!(state.computed?.isBaskLampOn || lit);
        // a chiller in the cabinet is not part of the tank drawing: add it from the equipment list (a rim fan is drawn, and stands in for it)
        try { const ht = SJ.getHeater ? SJ.getHeater() : null, cl = SJ.getCooler ? SJ.getCooler() : null;
          if (((ht && ht.cooling) || (cl && cl.id && cl.id !== 'none')) && !(list || []).some(g => g.t === 'fan' || g.t === 'chiller')) list.push({ t: 'chiller' }); } catch (_) {}
        gearOut = kit.build((list || []).map(g => (g.t === 'co2' ? Object.assign({ on: co2On }, g) : g.t === 'bask' ? Object.assign({ on: baskOn }, g) : g))); gearGrp = kit.group; gearRoot.add(gearGrp); }
      surfAmp.value = 0.12 + 0.2 * gearOut.flow;
      // the current: fine specks drifting along from every outlet (filter return, hang-on spill, circulation pump): quicker
      // near the nozzle, then spreading wide, wavering and fading, so the push of the water is felt rather than drawn
      if (gearOut.jets && gearOut.jets.length) {
        const jets = gearOut.jets, per = lowEnd ? 24 : 64, n = jets.length * per, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), P = [];
        for (let i = 0; i < n; i++) { const j = jets[i % jets.length], m = Math.hypot(j.dx, j.dy, j.dz) || 1;
          P.push({ j, ux: j.dx / m, uy: j.dy / m, uz: j.dz / m, a: Math.random(), life: 4.5 + Math.random() * 4, sx: (Math.random() - 0.5) * 2, sy: (Math.random() - 0.5) * 2, w0: (Math.random() - 0.5) * (j.w || 1.2), ph: Math.random() * 6.28 }); }
        const g = gKeep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
        const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), gr = x.createRadialGradient(16, 16, 1, 16, 16, 15); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
        stream = new THREE.Points(g, gKeep(new THREE.PointsMaterial({ map: gKeep(texOf(c)), size: 0.34, transparent: true, depthWrite: false, vertexColors: true, blending: THREE.AdditiveBlending })));
        stream.frustumCulled = false; stream.userData.P = P; gearRoot.add(stream);
        // each speck drags a short streak behind it, longest where the water is fastest
        const lg = gKeep(new THREE.BufferGeometry()); lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); lg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 6), 3));
        const ln = new THREE.LineSegments(lg, gKeep(new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))); ln.frustumCulled = false; gearRoot.add(ln); stream.userData.ln = ln;
      }
      // bubbles: a column over every air stone, sponge filter and running CO₂ diffuser
      if (gearOut.bubbles.length) {
        const src = gearOut.bubbles, per = lowEnd ? 28 : 60, n = Math.min(240, src.length * per), g = gKeep(new THREE.BufferGeometry()), p = new Float32Array(n * 3), sp = [], of = [];
        for (let i = 0; i < n; i++) { const q = src[i % src.length], sr = q.spread ?? 0.8; p[i * 3] = q.x + (Math.random() - 0.5) * 2 * sr; p[i * 3 + 1] = q.y0 + Math.random() * (q.y1 - q.y0); p[i * 3 + 2] = q.z + (Math.random() - 0.5) * 1.2; sp.push((q.fine ? 2.5 : 5) + Math.random() * 6); of.push(q); }
        g.setAttribute('position', new THREE.BufferAttribute(p, 3));
        const c = document.createElement('canvas'); c.width = c.height = 32; const cg = c.getContext('2d');
        cg.strokeStyle = 'rgba(230,248,255,0.95)'; cg.lineWidth = 3; cg.beginPath(); cg.arc(16, 16, 12, 0, 6.3); cg.stroke(); cg.fillStyle = 'rgba(255,255,255,0.9)'; cg.beginPath(); cg.arc(11, 11, 3, 0, 6.3); cg.fill();
        bubbles = new THREE.Points(g, gKeep(new THREE.PointsMaterial({ map: gKeep(texOf(c)), size: 0.8, transparent: true, depthWrite: false })));
        bubbles.userData.speed = sp; bubbles.userData.src = of; gearRoot.add(bubbles);
      }
      // water falling back in from a hang-on or overhead filter: a thin moving sheet down to the surface
      if (gearOut.falls.length) {
        const c = document.createElement('canvas'); c.width = 32; c.height = 64; const cg = c.getContext('2d');
        for (let i = 0; i < 26; i++) { cg.fillStyle = `rgba(235,248,255,${0.25 + Math.random() * 0.5})`; cg.fillRect(Math.random() * 32, Math.random() * 64, 1 + Math.random() * 2, 6 + Math.random() * 16); }
        for (const f of gearOut.falls) { const tx = texOf(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(Math.max(1, f.w / 3), 1); gKeep(tx);
          const hgt = Math.max(0.6, f.top - surfY), m = new THREE.Mesh(gKeep(new THREE.PlaneGeometry(f.w, hgt)), gKeep(new THREE.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide })));
          m.position.set(f.x, surfY + hgt / 2, f.z); gearRoot.add(m); falls.push(tx); }
      }
    };
    buildGear(cap.gear);
    // food: the planner's own pellets, sinking where the fish go for them
    const foodPos = new Float32Array(30 * 3), food = new THREE.Points(keep(new THREE.BufferGeometry()), keep(new THREE.PointsMaterial({ color: 0xc98a4b, size: Math.max(0.45, H * 0.014) })));
    food.geometry.setAttribute('position', new THREE.BufferAttribute(foodPos, 3)); food.geometry.setDrawRange(0, 0); food.frustumCulled = false; root.add(food);
    const drawFood = () => {
      const P = state.pellets || [], n = Math.min(30, P.length);
      for (let i = 0; i < n; i++) { const q = P[i]; if (q._z3 == null) q._z3 = (Math.random() - 0.5) * 0.6;
        const x = (q.nx - 0.5) * W, z = q._z3 * D; foodPos[i * 3] = x; foodPos[i * 3 + 1] = Math.max(floorAt(x, z) + 0.25, Math.min(surfY, (1 - q.ny) * H)); foodPos[i * 3 + 2] = z; }
      if (n || food.geometry.drawRange.count) { food.geometry.setDrawRange(0, n); food.geometry.attributes.position.needsUpdate = true; }
    };
    // camera: in front of the glass, swings left/right and up/down by drag, zooms by pinch / wheel
    const target = new THREE.Vector3(0, H * 0.48, 0);
    // it opens nearly square to the glass, so nothing in the layout is hidden behind something else; on an upright phone from a little higher
    const tall = (host.clientWidth || innerWidth) < (host.clientHeight || innerHeight), y0 = tall ? 0.16 : 0.2, p0 = tall ? 0.17 : 0.08;
    const z0 = tall ? 0.98 : 0.95, view = { yaw: y0, pitch: p0, zoom: z0, aYaw: y0, aPitch: p0, aZoom: z0, idle: 0 };
    // how far back the whole tank fits the picture, from any side the slow walk past the glass takes (measured on its eight corners)
    let fitD = 0;
    const measureFit = () => {
      const f = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), a = camera.aspect, top = Math.max(H * (a < 1 ? 1.06 : 1.12), topY + 6), P = [0, 0.08, 0.17]; fitD = 0;
      for (const yw of [0, 0.2, 0.4]) for (const pt of P) { const cy = Math.cos(yw), sy = Math.sin(yw), cp = Math.cos(pt), sp = Math.sin(pt);
        for (const cx of [-W / 2, W / 2]) for (const cz of [-D / 2, D / 2]) for (const y of [0, top]) { const u = cx * cy - cz * sy, d = cx * sy + cz * cy, v = y - target.y;   // across, toward the viewer, up
          const near = d * cp + v * sp, upp = v * cp - d * sp;
          fitD = Math.max(fitD, near + Math.abs(u) / (f * a), near + Math.abs(upp) / f); } }
      fitD *= 1.06;
    };
    const fitDist = () => fitD;
    const mirrorClip = [new THREE.Plane(new THREE.Vector3(0, 1, 0), -surfY)];
    const sizeTo = (w, h) => {
      renderer.setSize(w, h, false);
      const db = renderer.getDrawingBufferSize(new THREE.Vector2()); surfU.uRes.value.copy(db);
      if (reflRT) reflRT.setSize(Math.max(4, Math.round(db.x / 2)), Math.max(4, Math.round(db.y / 2))); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
      camera.aspect = w / h; camera.updateProjectionMatrix(); target.y = H * (camera.aspect < 0.8 ? 0.24 : 0.48) + (topY > H ? (topY - H) * 0.45 : 0); measureFit();   // on an upright screen the tank sits a little above the middle, its cabinet below
    };
    const resize = () => sizeTo(host.clientWidth || innerWidth, host.clientHeight || innerHeight);
    resize();
    const ro = new ResizeObserver(resize); ro.observe(host);
    const pts = new Map(); let pinch0 = 0, zoom0 = 1;
    const el = renderer.domElement; el.style.touchAction = 'none';
    // ✋ arrange mode: drag a plant, stone or piece of wood over the floor (left/right and front/back); saved to the layout
    let editMode = false, drag = null, shadowDirty = false;
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hitP = new THREE.Vector3();
    // where a finger is on the picture; the whole view may lie on its side (turned a quarter on an upright phone)
    const spot = (e) => { const r = el.getBoundingClientRect(); return host.closest('.v3-rot') ? { x: e.clientY - r.top, y: r.right - e.clientX, w: r.height, h: r.width } : { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height }; };
    const toNdc = (e) => { const q = spot(e); ndc.set(q.x / q.w * 2 - 1, -(q.y / q.h) * 2 + 1); ray.setFromCamera(ndc, camera); };
    const pickCard = (e) => {
      toNdc(e);
      const hits = ray.intersectObjects(moveCards.filter(c => c.movable).map(c => c.grp), true);
      for (const h of hits) { let o = h.object; while (o && !o.userData.card) o = o.parent; if (o) return { card: o.userData.card, point: h.point }; }
      return null;
    };
    // equipment: thin pipes are hard to hit with a finger, so each device answers to a box a little larger than itself
    const GEAR_MOVES = new Set(['heater', 'air', 'co2', 'sponge', 'hob', 'internal', 'canister', 'wave']), bx = new THREE.Box3(), bp = new THREE.Vector3();
    const pickGear = (e) => {
      if (!gearGrp) return null; toNdc(e); let best = null;
      const hit = ray.intersectObjects(gearGrp.children.filter(g => GEAR_MOVES.has(g.userData.gear?.t)), true)[0];   // touched exactly: that one
      if (hit) { let o = hit.object; while (o && !o.userData.gear) o = o.parent; if (o) return { g: o, d: hit.distance, w: 0 }; }
      for (const g of gearGrp.children) { if (!GEAR_MOVES.has(g.userData.gear?.t)) continue;
        bx.setFromObject(g).expandByScalar(1.4); if (!ray.ray.intersectBox(bx, bp)) continue; const d = bp.distanceTo(ray.ray.origin), w = bx.max.x - bx.min.x; if (!best || w < best.w) best = { g, d, w }; }
      return best;
    };
    const pickAny = (e) => { const pk = pickCard(e), pg = pickGear(e); return pg && pg.d < (pk ? pk.point.distanceTo(camera.position) : 1e9) ? { pg } : { pk }; };   // whichever is nearer the eye
    const planeHit = (e, z) => { toNdc(e); return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), -z), hitP) ? hitP.clone() : null; };
    // ↶ what was moved in this visit to the 3D view, newest last: the planner's own values and where the pieces stood
    const undos = [], noteUndo = (u) => { undos.push(u); if (undos.length > 60) undos.shift(); onUndo?.(undos.length); };
    const refreshGear = () => { try { SJ.recalcAndRenderAll?.(true); SJ.historyCheckpoint?.(); } catch (_) {}
      buildGear(cap.gear = capture().gear); shadowDirty = true; for (const c of cards) if (c.plant) c.ft = -1; };
    const standing = (c) => moveCards.filter(k => k.solid && k.movable && k !== c && !(c.riders || []).includes(k));   // the other stones and wood on the floor
    const snapCards = (c) => ({ pcs: [c, ...(c.riders || [])].map(k => { const o = itemOf(k.uid); return { k, nx: o?.nx, nz: o?.nz, p: k.grp.position.clone(), fl: k.flHome ? { ...k.flHome } : null, on: k.tp?.on, bv: k.blob?.visible, bp: k.blob?.position.clone() }; }), still: standing(c).map(k => ({ uid: k.uid, nz: itemOf(k.uid)?.nz })) });
    const undoMove = () => {
      const u = undos.pop(); if (!u) return false;
      if (u.gear !== undefined) { state.filterPositions = JSON.parse(u.gear); refreshGear(); }
      else {
        for (const q of u.pcs) { const o = itemOf(q.k.uid), g = q.k.grp; if (o) { o.nx = q.nx; if (q.nz === undefined) delete o.nz; else o.nz = q.nz; }
          g.position.copy(q.p); if (q.fl) Object.assign(q.k.flHome, q.fl); if (q.k.tp) q.k.tp.on = q.on; if (q.k.blob) { q.k.blob.visible = q.bv; q.k.blob.position.copy(q.bp); } g.userData.conform?.(); foldAtSurface(g, q.k.cx); }
        for (const q of u.still || []) { const o = itemOf(q.uid); if (o) { if (q.nz === undefined) delete o.nz; else o.nz = q.nz; } }
        shadowDirty = true; solidBoxes = null; place.dropBoxes(); for (const c of cards) if (c.plant) c.ft = -1;
        try { SJ.recalcAndRenderAll?.(true); SJ.historyCheckpoint?.(); } catch (_) {}
      }
      view.idle = 0; onUndo?.(undos.length); return true;
    };
    const dropGearAt = (g, x, y) => {   // the planner takes the new place, then the equipment and the water it moves are put up again from it
      const inf = g.userData.gear, was = JSON.stringify(state.filterPositions || {}); if (!SJ.setGearPlace?.(inf, clamp(x / W + 0.5, 0.02, 0.98), inf.t === 'wave' ? clamp((surfY - y) / Math.max(1, surfY - floorAt(0, 0)), 0, 1) : undefined)) return;
      noteUndo({ gear: was }); refreshGear();
    };
    const gearPlaceOf = (g) => { bx.setFromObject(g); return { x: (bx.min.x + bx.max.x) / 2, y: g.userData.gear.y ?? (bx.min.y + bx.max.y) / 2 }; };
    const floorHit = (e, y) => { toNdc(e); return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -y), hitP) ? hitP.clone() : null; };
    const placeCard = (c, x, z) => {
      const g = c.grp, gx = inGlass(x - c.cx, c.ext.x0, c.ext.x1, W), gz = inGlass(z, c.ext.z0, c.ext.z1, D);
      const dy = floorAt(gx + c.cx, gz) - floorAt(g.position.x + c.cx, g.position.z), ddx = gx - g.position.x, ddz = gz - g.position.z;
      for (const f of c.riders || []) f.grp.position.set(inGlass(f.grp.position.x + ddx, f.ext.x0, f.ext.x1, W), f.grp.position.y + dy, inGlass(f.grp.position.z + ddz, f.ext.z0, f.ext.z1, D));   // moss and ferns tied on it come along
      g.position.set(gx, c.flHome ? c.flHome.y : g.position.y + dy, gz); g.userData.conform?.();
      if (c.flHome) { c.flHome.x = gx; c.flHome.z = gz; }   // a floating plant drifts around wherever it was put
      if (c.tp && !c.solid) { root.updateMatrixWorld(true); seatTied(c.tp, H, Math.max(4, D * 0.2)); }
      for (const f of c.riders || []) if (f.blob) f.blob.position.set(f.grp.position.x + f.cx, floorAt(f.grp.position.x + f.cx, f.grp.position.z) + 0.04, f.grp.position.z);
      if (c.blob) c.blob.position.set(gx + c.cx, floorAt(gx + c.cx, gz) + 0.04, gz);
      shadowDirty = true; solidBoxes = null; place.dropBoxes();
      for (const k of cards) if (k.plant) { k.ft = -1; if (k.grp === g) { k.fm = 0; k.kx = k.kz = 0; g.rotation.x = 0; g.rotation.z = k.rz; } }   // the current is looked up afresh where it now stands
    };
    const commitCard = (c) => {
      foldAtSurface(c.grp, c.cx);   // the water may be deeper or shallower here
      const o = itemOf(c.uid); if (!o) return;
      o.nx = clamp(c.grp.position.x / W + 0.5, 0.02, 0.98); o.nz = clamp(c.grp.position.z / D + 0.5, 0.03, 0.97);
      for (const f of c.riders || []) { const q = itemOf(f.uid); if (q) { q.nx = clamp(f.grp.position.x / W + 0.5, 0.02, 0.98); q.nz = clamp(f.grp.position.z / D + 0.5, 0.03, 0.97); } }
      // one piece now has a place of its own front to back: the others keep the one they are seen in, so the flat view can tell who is nearer
      for (const k of standing(c)) { const q = itemOf(k.uid); if (q && typeof q.nz !== 'number') q.nz = clamp(k.grp.position.z / D + 0.5, 0.03, 0.97); }
      try { SJ.historyCheckpoint?.(); } catch (_) {}
    };
    el.addEventListener('pointerdown', (e) => {
      if (editMode && pts.size === 0) {
        const { pk, pg } = pickAny(e);
        if (pg) { const g = pg.g, gz = g.userData.gear.z, h = planeHit(e, gz);
          if (h) { const c = gearPlaceOf(g); el.setPointerCapture(e.pointerId); drag = { id: e.pointerId, g, gz, hx: h.x, hy: h.y, c, dx: 0, dy: 0 }; view.idle = 0; return; } }
        if (pk) {
          const c = pk.card, fy = floorAt(c.grp.position.x + c.cx, c.grp.position.z), fh = floorHit(e, fy);
          if (fh && c.solid) { const sx = c.grp.position.x + c.cx; c.riders = moveCards.filter(k => k.tied && Math.abs(k.grp.position.x + k.cx - sx) < c.w * 0.55 && Math.abs(k.grp.position.z - c.grp.position.z) < 6); }
          if (fh) { el.setPointerCapture(e.pointerId); drag = { id: e.pointerId, c, ox: c.grp.position.x + c.cx - fh.x, oz: c.grp.position.z - fh.z, fy, was: snapCards(c) }; if (c.blob) c.blob.material.opacity = 0.85; view.idle = 0; return; }
        }
      }
      el.setPointerCapture(e.pointerId); pts.set(e.pointerId, spot(e)); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); zoom0 = view.zoom; } view.idle = 0; });
    el.addEventListener('pointermove', (e) => {
      if (drag && drag.g && e.pointerId === drag.id) { const h = planeHit(e, drag.gz); view.idle = 0; if (!h) return;
        drag.dx = clamp(drag.c.x + h.x - drag.hx, -W / 2 + 2, W / 2 - 2) - drag.c.x; drag.dy = drag.g.userData.gear.t === 'wave' ? clamp(drag.c.y + h.y - drag.hy, 3, surfY - 2) - drag.c.y : 0;
        drag.g.position.set(drag.dx, drag.dy, 0); shadowDirty = true; return; }
      if (drag && e.pointerId === drag.id) { const fh = floorHit(e, drag.fy); if (fh) placeCard(drag.c, fh.x + drag.ox, fh.z + drag.oz); view.idle = 0; return; }
      const p = pts.get(e.pointerId); if (!p) return;
      const q = spot(e);
      if (ride) { if (pts.size === 2) { p.x = q.x; p.y = q.y; const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0 && d) { ride.near = clamp(ride.near * pinch0 / d, 0.6, 2); pinch0 = d; } return; }
        ride.turn = clamp(ride.turn - (q.x - p.x) * 0.006 * (ride.eye ? -1 : 1), -1.9, 1.9); ride.up = clamp(ride.up + (q.y - p.y) * 0.005, -0.5, 0.7); p.x = q.x; p.y = q.y; return; }
      if (pts.size === 2) { p.x = q.x; p.y = q.y; const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0) view.zoom = clamp(zoom0 * pinch0 / d, 0.55, 1.5); return; }
      view.yaw = clamp(view.yaw - (q.x - p.x) * 0.005, -0.95, 0.95);
      view.pitch = clamp(view.pitch + (q.y - p.y) * 0.004, -0.2, 0.42);
      p.x = q.x; p.y = q.y; view.idle = 0;
    });
    const up = (e) => {
      if (drag && drag.g && e.pointerId === drag.id) { const q = drag; drag = null; if (Math.abs(q.dx) + Math.abs(q.dy) > 0.5) dropGearAt(q.g, q.c.x + q.dx, q.c.y + q.dy); else q.g.position.set(0, 0, 0); return; }
      if (drag && e.pointerId === drag.id) { if (drag.c.blob) drag.c.blob.material.opacity = drag.c.blob.userData.op; const q = drag; drag = null;
        if (q.c.grp.position.distanceTo(q.was.pcs[0].p) > 0.05) { commitCard(q.c); noteUndo(q.was); } return; }   // a tap moves nothing
      pts.delete(e.pointerId); pinch0 = 0;
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', (e) => { e.preventDefault(); if (ride) { ride.near = clamp(ride.near * (1 + SJ.wheelTurn(e) * 0.08), 0.6, 2); return; } view.zoom = clamp(view.zoom * (1 + SJ.wheelTurn(e) * 0.08), 0.55, 1.5); view.idle = 0; }, { passive: false });

    // 🐟 seen from beside a fish: the camera swims a little behind it and to the side, inside the glass, over the floor and round the stones
    let ride = null; const rideP = new THREE.Vector3(), rideQ = new THREE.Vector3(), RIDE_FOV = 58, EYE_FOV = 76, wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const rideList = () => {   // one of each kind, the free swimmers first, the larger before the smaller
      const by = new Map(); for (const [k, f] of fish) { const id = f.ent.sp.id; if (id === 'sh_kr_mussel') continue; const was = by.get(id); if (!was || (f.sw && !was.f.sw) || (!!f.sw === !!was.f.sw && f.m.scale.x > was.f.m.scale.x)) by.set(id, { k, f }); }
      return [...by.values()].sort((a, z) => (z.f.sw ? 1 : 0) - (a.f.sw ? 1 : 0) || z.f.m.scale.x - a.f.m.scale.x);
    };
    // from inside, the water fades into the dark at the glass: paler near the surface, deeper toward the floor
    const deepCol = waterCol.clone().multiplyScalar(0.3), shell = (() => {
      const g = keep(new THREE.BoxGeometry(W * 1.6, surfY * 1.02, D * 2.2, 1, 6, 1)), p = g.attributes.position, a = new Float32Array(p.count * 3), c = new THREE.Color();
      for (let i = 0; i < p.count; i++) { const k = clamp(p.getY(i) / surfY + 0.5, 0, 1); c.copy(waterCol).multiplyScalar(0.1 + 0.42 * k * k); a.set([c.r, c.g, c.b], i * 3); }
      g.setAttribute('color', new THREE.BufferAttribute(a, 3));
      const m = new THREE.Mesh(g, keep(new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }))); m.position.set(0, surfY * 0.51, 0); m.visible = false; scene.add(m); return m; })();
    if (PHOTO) for (const c of moveCards) c.grp.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) skin(m, c.solid ? 'solid' : 'plant'); });
    // leaves between the eye and the fish are thinned away, softly (coming back little by little behind the fish: a sharp limit there cut leaves straight across), so it is never lost behind them (x, y, z of the fish as the camera sees it, and how wide)
    const see = { value: new THREE.Vector4(0, 0, -1, 0) }, seeV = new THREE.Vector3();
    { const done = new Set(); for (const c of moveCards) if (!c.solid) c.grp.traverse(o => { for (const m of o.material ? [].concat(o.material) : []) {
      if (done.has(m) || !m.isMeshLambertMaterial) continue; done.add(m);
      if (!lowEnd) m.alphaToCoverage = true;   // stems as well, which have no cut-out picture of their own
      const soft = m.alphaToCoverage && renderer.getContext().getParameter(renderer.getContext().SAMPLES) >= 4;   // where edges are smoothed, a thinned leaf is half there instead of dotted
      const was = m.onBeforeCompile, key = 'see|' + (soft ? 's|' : '') + m.customProgramCacheKey();
      m.onBeforeCompile = (sh, r) => { was.call(m, sh, r); sh.uniforms.uSee = see;
        sh.fragmentShader = sh.fragmentShader.replace('void main() {', `uniform vec4 uSee;\nvoid main() { float sjSee = 1.0;
          if (uSee.w > 0.0) { vec3 sP = -vViewPosition; float sL = length(uSee.xyz), sA = dot(sP, uSee.xyz) / sL, sR = uSee.w * (0.25 + 0.75 * clamp(sA / sL, 0.0, 1.0));
            float sK = max(smoothstep(sL - uSee.w * 0.35, sL + uSee.w * 0.5, sA), smoothstep(sR * 0.75, sR * 1.5, length(sP - uSee.xyz / sL * sA))); sK = max(sK, 0.45); sK = min(sK, smoothstep(2.5, 6.0, length(sP)));   // a plant before the fish thins, it does not vanish; only right at the eye is it gone
            if (sK < 0.999) { float sN = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))); ${soft ? 'sjSee = clamp(sK * 1.25 - 0.25 * sN, 0.0, 1.0); if (sjSee < 0.02) discard;' : 'if (sN >= sK) discard;'} } }`);
        if (soft) sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.a = sjSee;'); };
      if (soft) { m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.ZeroFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor; }   // how much of it is there only thins it: left in the picture's own alpha, it glowed
      m.customProgramCacheKey = () => key; m.needsUpdate = true; } }); }
    const blockers = (x, z, p) => {   // how much stands on the line from (x, z) to the fish: a plant counts one, a stone or trunk more
      const dx = p.x - x, dz = p.z - z, l = dx * dx + dz * dz || 1; let n = 0;
      for (const c of cards) { if (!c.plant || c.fl || c.grp.position.y + (c.hh || 8) < p.y - 2) continue; const g = c.grp.position, cx = g.x + (c.ext.x0 + c.ext.x1) / 2 - x, cz = g.z + (c.ext.z0 + c.ext.z1) / 2 - z, u = clamp((cx * dx + cz * dz) / l, 0, 0.85);
        if (Math.abs(cx - dx * u) < (c.ext.x1 - c.ext.x0) * 0.4 && Math.abs(cz - dz * u) < (c.ext.z1 - c.ext.z0) * 0.4) n++; }
      for (const u of [0.3, 0.6]) if ((place.topAt(x + dx * u, z + dz * u) ?? -1e9) > p.y) n += 2;
      return n; };
    // a filter, a heater, a stone or a trunk between the eye and the fish: how far from the fish it starts (a thin pipe or cord hides nothing: two of three lines, as far apart as the animal is long but no more than 1.6 cm, must meet something)
    const gearRay = new THREE.Raycaster(), gearA = new THREE.Vector3(), gearD = new THREE.Vector3();
    // a bottom animal's middle may be clear while its nose, its tail or a ray's side is inside a stone or a log: it backs away
    // from that side, and out sideways when it is caught at both ends. sets a push (cm/s) that lasts until the next look
    const backOff = (f, x, yaw, len, foot, step) => { const wx = f.easX || 0, wz = f.easZ || 0; f.pushX = f.pushZ = 0; if (foot == null) return; const ray = f.ent.sp.shape === 'stingray', c = Math.cos(yaw), s = -Math.sin(yaw); let ox = 0, oz = 0;
      const ends = (ray ? [[0.45, 0], [-0.3, 0], [0.1, 0.4], [0.1, -0.4]] : [[0.5, 0], [-0.45, 0]]).map(([u, v]) => [(c * u - s * v) * len, (s * u + c * v) * len]);
      const inIt = (z) => ends.filter(([ex, ez]) => (place.topAt(x + ex, z + ez) ?? -1e9) - foot > step), hits = inIt(f.z); if (!hits.length) return;
      if (ray) { const zl = D / 2 - 1.2 - len * 0.35, d0 = (f.offZ || 0) < 0 ? -1 : 1;   // too wide to back out of a log's way: it goes round by the nearest side with room for all of it
        for (const d of [3, 6, 9, 12, 15, 18, 22]) for (const q of [d0, -d0]) if (Math.abs(f.z + q * d) <= zl && !inIt(f.z + q * d).length) { f.pushZ = q * 9; return; } }
      for (const [ex, ez] of hits) { ox -= ex; oz -= ez; }
      let n = Math.hypot(ox, oz); if (n < len * 0.2 || ox * wx + oz * wz < 0) { const d = Math.sign(-s * wx + c * wz) || ((f.offZ || 0) < 0 ? -1 : 1); ox = -s * d; oz = c * d; n = 1; }
      const v = Math.min(len * 0.8, 7) / n; f.pushX = ox * v; f.pushZ = oz * v; };
    const gearHides = (p, x, y, z, len) => { const gap = clamp(len * 0.4, 0.4, 1.6); const inWay = moveCards.filter(c => c.solid && !c.top).map(c => c.grp); if (gearGrp) inWay.push(gearGrp); gearD.set(x - p.x, y - p.y, z - p.z); const l = gearD.length() || 1; gearD.divideScalar(l); const sx = -gearD.z * gap, sz = gearD.x * gap, at = [];
      for (const s of [0, 1, -1]) { if (at.length > 1 || (s < 0 && !at.length)) break; gearRay.set(gearA.set(p.x + sx * s, p.y, p.z + sz * s), gearD); gearRay.far = l + 1.5; const h = gearRay.intersectObjects(inWay, true).find(q => q.object.isMesh && q.object.visible && !q.object.material.transparent); if (h) at.push(h.distance); }
      return at.length > 1 ? Math.min(...at) : Infinity; };
    const rideOff = () => { if (!ride) return; ride = null; see.value.w = 0; camera.fov = 38; camera.near = 1; scene.background = roomCol; shell.visible = false; scene.fog.color.copy(waterCol); view.idle = 0; view.yaw = view.aYaw = 0; renderer.setPixelRatio(pixNow()); resize(); };
    const rideOn = (next, id) => {   // id: the kind to follow again after the scene was built anew
      const l = rideList(); if (!l.length) return null;
      const at = ride ? l.findIndex(q => q.f.ent.sp.id === ride.id) : -1, q = next && at >= 0 ? l[(at + 1) % l.length] : (id && l.find(x => x.f.ent.sp.id === id)) || l[0];
      ride = { k: q.k, id: q.f.ent.sp.id, yaw: headOf(q.f), pos: null, look: null, turn: 0, up: 0, near: 1, side: 0.9, look2: 0, eye: ride?.eye || false, tilt: 0 };
      camera.fov = ride.eye ? EYE_FOV : RIDE_FOV; camera.near = ride.eye ? 0.3 : 1; renderer.setPixelRatio(pixNow()); resize(); view.yaw = view.aYaw = 0; scene.background = deepCol; shell.visible = true; scene.fog?.color.copy(deepCol); return { id: ride.id, name: SJ.loc(q.f.ent.sp.name), kinds: l.length };
    };
    const headOf = (f) => (f.sw ? f.sw.yaw : f.yaw3 != null ? f.yaw3 : (f.face ?? 1) < 0 ? Math.PI : 0);
    // … or as the fish itself: the eye sits just before its snout, so its own body is never in the way. The head comes round more softly than the fish turns
    const gazeOf = (f) => {   // there is nothing to see in bare glass: near it, the fish looks along it and back into the tank
      const p = f.m.position, h = headOf(f), hx = Math.cos(h), hz = -Math.sin(h); let gx = hx, gz = hz;
      const kx = clamp(1.25 - (W / 2 - p.x * Math.sign(hx)) / Math.min(34, W * 0.4), 0, 1) * Math.abs(hx), kz = clamp(1.25 - (D / 2 - p.z * Math.sign(hz)) / Math.min(30, D * 0.75), 0, 1) * Math.abs(hz);
      gx -= Math.sign(hx) * kx * 1.5; gz -= Math.sign(hz) * kz * 1.5;
      if (kx > 0.2) { ride.sz = Math.abs(p.z) > D * 0.12 || !ride.sz ? -Math.sign(p.z || 1) : ride.sz; gz += ride.sz * kx * 0.7; } if (kz > 0.2) { ride.sx = Math.abs(p.x) > W * 0.12 || !ride.sx ? -Math.sign(p.x || 1) : ride.sx; gx += ride.sx * kz * 1.1; }
      return Math.atan2(-gz, gx); };
    // a turtle up on its land (or on its way there): the camera leaves the water with it
    const dryStep = (f) => {
      const was = !!ride.dry; ride.dry = f.m.position.y > surfY + (was ? -0.6 : 0.6); const dry = ride.dry;
      if (dry !== was) { ride.pos = ride.look = null; ride.turn = ride.up = 0; }   // never through the surface, half in and half out
      shell.visible = !dry; scene.background = dry ? roomCol : deepCol; scene.fog?.color.copy(dry ? roomCol : deepCol); return dry; };
    const eyeStep = (f, dt) => {
      const p = f.m.position, len = f.m.scale.x, d = wrapA(gazeOf(f) - ride.yaw), ease = (r) => 1 - Math.exp(-dt * r);
      ride.yaw = wrapA(ride.yaw + clamp(d * ease(2.2), -1.5 * dt, 1.5 * dt));
      ride.tilt += (clamp(f.sw ? f.sw.pitch : 0, -0.3, 0.3) * 0.7 - ride.tilt) * ease(1.5);
      if (!pts.size && performance.now() - touchedAt > 2500) { ride.turn *= 1 - ease(0.9); ride.up *= 1 - ease(0.9); }   // left alone, it looks ahead again
      const out = len * 0.5 + 0.9; let k = 1;
      for (; k > 0.2; k -= 0.2) { rideP.set(clamp(p.x + Math.cos(ride.yaw) * out * k, -W / 2 + 1.1, W / 2 - 1.1), p.y + len * 0.05, clamp(p.z - Math.sin(ride.yaw) * out * k, -D / 2 + 1.1, D / 2 - 1.1)); if (!place.solidAt(rideP.x, rideP.z, 1.2) || rideP.y > (place.topAt(rideP.x, rideP.z) ?? -1e9) + 0.8) break; }
      const low = floorAt(rideP.x, rideP.z) + 1.1; if (ride.dry) rideP.y = Math.max(rideP.y + len * 0.12, surfY + 1.5); else rideP.y = clamp(rideP.y, low, Math.max(low, surfY - 1.2));
      if (!ride.pos) ride.pos = rideP.clone(); else { const far = ride.pos.distanceTo(rideP); ride.pos.lerp(rideP, far > 25 ? 1 : ease(7)); }
      ride.pos.y = Math.max(ride.pos.y, floorAt(ride.pos.x, ride.pos.z) + 1.05);
      const a = ride.yaw + ride.turn, e = clamp(ride.tilt + ride.up, -1.1, 1.1);
      camera.position.copy(ride.pos); rideQ.set(ride.pos.x + Math.cos(a) * Math.cos(e) * 10, ride.pos.y + Math.sin(e) * 10, ride.pos.z - Math.sin(a) * Math.cos(e) * 10); ride.look = ride.look || new THREE.Vector3(); ride.look.copy(rideQ); camera.lookAt(rideQ); camera.updateMatrixWorld();
      see.value.set(0, 0, -0.01, 0.01);   // only the leaves right at the eye are thinned
      scene.fog.near = 12; scene.fog.far = Math.max(80, W * 1.2);
    };
    const rideEye = (on) => { if (!ride) return; ride.eye = !!on; ride.pos = ride.look = null; ride.turn = ride.up = 0; const f = fish.get(ride.k); if (f) ride.yaw = on ? gazeOf(f) : headOf(f); camera.fov = on ? EYE_FOV : RIDE_FOV; camera.near = on ? 0.3 : 1; resize(); };   // it brushes past stones: they must not be cut open
    const rideStep = (dt) => {
      let f = fish.get(ride.k); if (!f) { const l = rideList(); const q = l.find(x => x.f.ent.sp.id === ride.id) || l[0]; if (!q) { rideOff(); renderer.domElement.dispatchEvent(new Event('rideend', { bubbles: true })); return; } ride.k = q.k; ride.id = q.f.ent.sp.id; f = q.f; }
      const dry = dryStep(f); if (ride.eye) { eyeStep(f, dt); return; }
      const p = f.m.position, len = f.m.scale.x, slim = clamp(camera.aspect / 1.5, 0.3, 1), d = clamp(len * 2 * (1.35 - 0.35 * slim), 7.5, Math.min(34, D * 0.8)) * ride.near;   // an upright screen sees less to the sides: a little farther back
      ride.yaw = wrapA(ride.yaw + clamp(wrapA(headOf(f) - ride.yaw), -0.9 * dt, 0.9 * dt));   // it comes round slowly: a fish's quick turn must not swing the whole picture
      if (dry) {   // seen from the open front of the land, a little above
        const a = -Math.PI / 2 + 0.45 * (p.x > 0 ? -1 : 1) + ride.turn, e = clamp(0.24 + ride.up, 0, 0.9), q = d * 1.25;
        rideP.set(p.x + Math.cos(a) * Math.cos(e) * q, Math.max(surfY + 1.5, p.y + Math.sin(e) * q), p.z - Math.sin(a) * Math.cos(e) * q); rideQ.copy(p);
        if (!ride.pos) { ride.pos = rideP.clone(); ride.look = rideQ.clone(); }
        ride.pos.lerp(rideP, Math.min(1, dt * 3)); ride.look.lerp(rideQ, Math.min(1, dt * 4)); camera.position.copy(ride.pos); camera.lookAt(ride.look); camera.updateMatrixWorld();
        see.value.set(0, 0, -0.01, 0.01); scene.fog.near = q * 2; scene.fog.far = q * 2 + Math.max(200, W * 3); return; }
      if (t > ride.look2) { ride.look2 = t + 0.7; ride.look3 = 0;   // now and then: is there a clearer side to follow it from?
        let best = 1e9, bs = ride.side, bl = 0; for (const up of [0, 0.55]) { if (up && best < 5) break;   // hidden from every side: looked down on from higher up
        for (const s of [0.9, -0.9, 0.35, -0.35, 1.45, -1.45]) { const a = ride.yaw + Math.PI + s, x = p.x + Math.cos(a) * d, z = p.z - Math.sin(a) * d, cx = clamp(x, -W / 2 + 1.6, W / 2 - 1.6), cz = clamp(z, -D / 2 + 1.6, D / 2 - 1.6);
          let cost = blockers(cx, cz, p) * 2 + Math.hypot(x - cx, z - cz) / d * 3 + (place.solidAt(cx, cz, 1.4) ? 2 : 0) + up + Math.abs(s - ride.side) * 0.9 + (Math.abs(s) === 0.9 ? 0 : 0.3); if (cost < best && gearHides(p, cx, p.y + Math.sin(0.2 + up) * d, cz, len) < Infinity) cost += 5;   // looked at only where it could still be the best side
          if (cost < best) { best = cost; bs = s; bl = up; } } }
        ride.side = bs; ride.lift = bl; }
      const az = ride.yaw + Math.PI + ride.side + ride.turn, el = clamp(0.2 + (ride.lift || 0) + ride.up, -0.35, 0.9);
      if (t > (ride.look3 || 0)) { ride.look3 = t + 0.25; ride.room = gearHides(p, p.x + Math.cos(az) * Math.cos(el) * d, p.y + Math.sin(el) * d, p.z - Math.sin(az) * Math.cos(el) * d, len) - 1.5; }
      let k = clamp(ride.room / d, 0.4, 1); for (; k > 0.4; k -= 0.12) {   // nearer, if a stone or a trunk is in the way there
        rideP.set(p.x + Math.cos(az) * Math.cos(el) * d * k, p.y + Math.sin(el) * d * k, p.z - Math.sin(az) * Math.cos(el) * d * k);
        rideP.x = clamp(rideP.x, -W / 2 + 1.6, W / 2 - 1.6); rideP.z = clamp(rideP.z, -D / 2 + 1.6, D / 2 - 1.6);
        if (!place.solidAt(rideP.x, rideP.z, 1.4) || rideP.y > (place.topAt(rideP.x, rideP.z) ?? -1e9) + 1.5) break; }
      const low = Math.max(floorAt(rideP.x, rideP.z), k <= 0.4 ? (place.topAt(rideP.x, rideP.z) ?? -1e9) : -1e9) + 2;
      rideP.y = clamp(rideP.y, low, Math.max(low, surfY - 2));
      const lead = len * 0.9 * slim * slim; rideQ.set(p.x + Math.cos(ride.yaw) * lead, p.y, p.z - Math.sin(ride.yaw) * lead);
      if (!ride.pos) { ride.pos = rideP.clone(); ride.look = rideQ.clone(); }
      const far = ride.look.distanceTo(rideQ) / d;   // a dash or a turn of the shoal: catch up before it leaves the picture
      ride.pos.lerp(rideP, Math.min(1, dt * (2.2 + 3 * Math.min(1, far)))); ride.look.lerp(rideQ, Math.min(1, dt * (3.5 + 14 * Math.min(1, far))));
      ride.pos.y = Math.max(ride.pos.y, floorAt(ride.pos.x, ride.pos.z) + 1.6);
      camera.position.copy(ride.pos); camera.lookAt(ride.look);
      camera.updateMatrixWorld(); seeV.copy(p).applyMatrix4(camera.matrixWorldInverse); see.value.set(seeV.x, seeV.y, seeV.z, clamp(len * 0.8, 2.6, 14));
      scene.fog.near = d * 1.2; scene.fog.far = d + Math.max(70, W * 1.15);
    };
    let raf = 0, last = performance.now(), t = 0, frames = 0, slow = 0;
    // a hand-held screen gets hot if the tank is drawn as often as the screen allows: fish drift gently at 30 pictures a second, and it goes back to 60 under a finger.
    // elsewhere 60 is plenty, however fast the monitor. The first two seconds run free, to find out how strong the device is
    const handheld = matchMedia('(pointer: coarse)').matches; let touchedAt = -1e9, shadowAt = -1;
    for (const n of ['pointerdown', 'pointermove', 'pointerup', 'wheel']) el.addEventListener(n, () => { touchedAt = performance.now(); }, { passive: true });
    const gapNow = (now) => (softGL ? 1000 / 15 : frames <= 130 || !handheld || pts.size || drag || now - touchedAt < 900 ? 1000 / 60 : 1000 / 30);
    let crawl0 = 0, crawlN = 0, crawlSaid = false;
    const pixNow = () => (ride && handheld ? Math.min(pixRatio, 1.35) : pixRatio);   // among the leaves every point is painted many times over
    const loop = (now) => { raf = requestAnimationFrame(loop); if (now - last < gapNow(now) - 5.6 || renderer.getContext().isContextLost()) return; frame(now); };
    // the phone may take the graphics memory back while the view is open: say so over the dark stage until it returns
    let gone = null;
    const onLost = () => { if (gone) return; gone = document.createElement('div'); gone.className = 'v3-load v3-gone'; gone.setAttribute('role', 'status'); gone.textContent = L('3D 화면을 다시 준비하고 있어요… 계속되면 닫고 다시 열어 주세요', 'Getting the 3D view back… if this stays, close it and open it again', '3D表示を準備し直しています… 続く場合は閉じて開き直してください'); host.appendChild(gone); };
    const onBack = () => { gone?.remove(); gone = null; shadowDirty = true; };
    const frame = (now) => {
      const raw = Math.max(0, now - last) / 1000, dt = Math.min(0.05, raw); last = now; t += Math.min(0.25, raw); uTime.value = t; frames++;   // water keeps real time even when frames are slow
      // a slow phone gets a lighter picture instead of a stutter
      if (frames > 10 && frames <= 130) { slow += raw > 0.042 ? 1 : 0; if (frames === 130 && slow > 70) { for (const c of moveCards) (c.subs || []).forEach((q, i) => { if (i >= 2) q.sub.visible = false; }); shadowDirty = true; if (pixRatio > 1) { pixRatio = 1; renderer.setPixelRatio(1); resize(); } } }   // too much for this device: fewer young plants, fewer dots
      // far too slow to wait two seconds of frames for that (a PC without graphics acceleration takes half a second or more for each)
      if (frames > 3 && !crawlSaid) { crawl0 += raw; crawlN++; if (crawlN >= 6) { const avg = crawl0 / crawlN; crawl0 = crawlN = 0;
        if (avg > 0.25 && pixRatio > 0.6) { pixRatio = 0.6; renderer.setPixelRatio(pixRatio); resize(); for (const c of moveCards) (c.subs || []).forEach((q, i) => { if (i >= 1) q.sub.visible = false; }); }
        else if (avg > 0.33) { crawlSaid = true; el.dispatchEvent(new CustomEvent('v3slow', { bubbles: true })); }
        else if (frames > 60) crawlSaid = true; } }
      view.idle += dt;
      if (ride) { view.idle = 0; view.yaw = 0; }
      if (view.idle > 4 && !editMode) view.yaw = Math.sin(t * 0.12) * 0.4;   // left alone: a slow walk past the glass
      view.aYaw += (view.yaw - view.aYaw) * Math.min(1, dt * 4); view.aPitch += (view.pitch - view.aPitch) * Math.min(1, dt * 4); view.aZoom += (view.zoom - view.aZoom) * Math.min(1, dt * 5);
      const dist = fitDist() * view.aZoom;
      camera.position.set(target.x + Math.sin(view.aYaw) * Math.cos(view.aPitch) * dist, target.y + Math.sin(view.aPitch) * dist, target.z + Math.cos(view.aYaw) * Math.cos(view.aPitch) * dist);
      camera.lookAt(target);
      // cards turn a little toward the viewer so they never show as a thin edge
      for (const c of cards) { c.grp.rotation.y = ride?.pos ? c.turn * clamp(wrapA(Math.atan2(ride.pos.x - c.grp.position.x - c.cx, ride.pos.z - c.grp.position.z)), -1.2, 1.2) : view.aYaw * c.turn; if (c.sway) c.grp.rotation.z = c.rz + Math.sin(t * 0.9 + c.ph) * c.sway;
        if (c.plant) {   // in a current the plant leans downstream and flutters harder (looked up again now and then, in case it was moved)
          if (t > c.ft) { c.ft = t + 1.5 + c.ph * 0.1; flowAt(c.grp.position.x + c.cx, c.grp.position.y + (c.hh || 8) * 0.6, c.grp.position.z, c.fw); c.fm = Math.hypot(c.fw.x, c.fw.y, c.fw.z);
            // no leaning out through the glass: the nearer the wall on the downstream side, the less it gives
            const hh = c.hh || 8, gp = c.grp.position, rX = c.fw.x >= 0 ? W / 2 - 1 - (gp.x + c.ext.x1) : (gp.x + c.ext.x0) + W / 2 - 1, rZ = c.fw.z >= 0 ? D / 2 - 1 - (gp.z + c.ext.z1) : (gp.z + c.ext.z0) + D / 2 - 1;
            c.kx = clamp((rX - hh * 0.12) / (hh * 0.35), 0, 1) * c.held; c.kz = clamp((rZ - hh * 0.12) / (hh * 0.3), 0, 1) * c.held; }
          if (c.fm > 0.02) { const sw = Math.max(c.sway || 0, 0.02); c.grp.rotation.z = (c.sway ? c.grp.rotation.z : c.rz) - (clamp(c.fw.x * 0.22, -0.14, 0.14) - Math.sin(t * 2.7 + c.ph * 3) * sw * Math.min(1.5, c.fm * 2.2)) * c.kx;
            c.grp.rotation.x = (clamp(c.fw.z * 0.2, -0.12, 0.12) + Math.sin(t * 2.1 + c.ph) * 0.02 * Math.min(1, c.fm * 2)) * c.kz; }
          else if (c.grp.rotation.x) c.grp.rotation.x = 0; }
        if (c.fl) {   // floating plants ride the swell: up and down with it, tipping along its slope, drifting a little (within the margin kept at the glass)
          const f = c.fl, px = f.x + Math.sin(t * 0.21 + c.ph) * 0.25, pz = f.z + Math.cos(t * 0.17 + c.ph * 1.7) * 0.25, wx = px + f.cx;
          c.grp.position.set(px, f.y + waveH(wx, pz, t), pz);
          c.grp.rotation.z = c.rz + (waveH(wx - 1.5, pz, t) - waveH(wx + 1.5, pz, t)) * -0.33; c.grp.rotation.x = (waveH(wx, pz + 1.5, t) - waveH(wx, pz - 1.5, t)) * 0.33;
        } }
      for (const s of shafts) s.rotation.z = s.userData.rz + Math.sin(t * 0.25 + s.userData.ph) * 0.06;
      if (frames % 30 === 0) syncFish();
      const dims2 = SJ.getTankDims();
      const feeding = (state.pellets || []).length > 0; drawFood();
      if (swim) swim.begin(fish.values(), dt);
      for (const f of fish.values()) {
        const e = f.ent, sp = e.sp;
        const age = SJ.fishAgeOf ? SJ.fishAgeOf(e.key, 0) : null;
        if (f.sx == null) { try { f.sx = SJ.sexLook ? (SJ.sexLook(e, age).scale || 1) : 1; } catch (_) { f.sx = 1; } }   // males and females differ in size, as in the 2D view
        const len = Math.max(1.2, (sp.sizeCm || 4) * f.sx * (SJ.fishSizeFrac ? SJ.fishSizeFrac(sp, age) : 1));
        const x = ((e.nx + (e.jx || 0)) - 0.5) * dims2.w, y = (1 - e.ny) * dims2.h;
        if (f.sw && e.habit) f.sw = null;
        if (f.sw) {   // open-water swimmers: their own path in three dimensions
          swim.step(f, dt, x, y, len, { lit, feeding, sick: state.fishSick?.[e.key]?.sev || 0, half: len * (f.asp || 0.4) * 0.5 });
          const s = f.sw, vy = s.yaw - (f.flat ? 0.35 : 0.15) * Math.sin(2 * s.yaw);   // a flat body passes quickly through edge-on
          f.u.curve.value = s.curve || 0;
          f.z = s.z; f.m.position.set(s.x, s.y + (s.bob || 0), s.z); f.m.scale.set(len, len, len);
          f.m.rotation.set(s.roll, vy + view.aYaw * 0.3 * Math.cos(s.yaw), s.pitch);
          f.u.t.value += Math.min(0.25, raw) * s.beat;
          f.u.amp.value += (s.amp - f.u.amp.value) * Math.min(1, dt * 6);
          fins(f, s.moving, s.curve || 0, dt);
          const fy2 = floorAt(s.x, s.z), hg = Math.max(0, s.y - fy2);
          layShadow(f.blob, s.x, fy2, s.z, len); f.blob.scale.setScalar(len * (1 + hg / H * 0.8));
          f.bm.opacity = (lit ? 0.42 : 0.22) * clamp(1 - hg / (H * 0.75), 0, 1);
          continue;
        }
        // depth: shoaling kinds travel front to back together, each keeping its own place in the group; loners roam on
        // their own with an occasional dash; bottom dwellers keep to their spot
        let zt;
        if (e.habit) zt = (f.seed - 0.5) * D * 0.6;
        else if (sp.schooling) { const g = hash(sp.id); zt = (Math.sin(t * (0.16 + g * 0.08) + g * 30) * 0.3 + Math.sin(t * 0.41 + g * 12) * 0.08) * D + (f.seed - 0.5) * D * 0.26 + Math.sin(t * 0.7 + f.seed * 40) * D * 0.03; }
        else zt = (Math.sin(t * (0.11 + f.seed * 0.1) + f.seed * 20) * 0.3 + Math.pow(Math.sin(t * 0.23 + f.seed * 50), 5) * 0.14) * D;
        // bottom-dwelling fish (loaches, plecos, gobies…): the planner slides them along a line; here they scoot in short
        // dashes and settle, weave front to back as they go, and point along the way they are actually moving
        const air = e.mode === 'gulp';   // a bottom fish dashing up for a gulp of air and back: one unbroken path, nose first
        const crawl = !!(f.pf && e.habit && (air || Math.abs(e.tilt || 0) < 0.5));
        if (sp.id === 'sh_kr_mussel') { mussel(f, e, x, len, seedZ(f)); continue; }
        // a bottom fish is placed one way on the floor and another way up in the water or on the glass: where it changes over,
        // it carries on from where it is drawn now, and what is left of the difference is eased out (below) instead of jumped
        // (a shrimp or a snail likewise, between the floor and the glass)
        const kind = crawl ? 2 : e.habit && !f.turt && Math.abs(e.tilt || 0) < 0.5 ? 1 : 0, swap = f.wasKind != null && f.wasKind !== kind && !!e.habit; f.wasKind = kind;
        if (swap && crawl) { f.gx = f.m.position.x; f.yaw3 = f.m.rotation.y; f.y3 = f.m.position.y; }
        f.floor = !!e.habit && !/^sh_|^tt_/.test(sp.id) && sp.cat !== 'turtle'; f.turt = /^tt_/.test(sp.id) || sp.cat === 'turtle';
        if (f.offX || f.offZ) { const k = Math.exp(-dt * 0.12); f.offX *= k; f.offZ *= k; }   // room given to a neighbour, taken back slowly
        const gx0 = f.offX ? clamp(x + f.offX, -W / 2 + 1 + len * 0.45, W / 2 - 1 - len * 0.45) : x; if (!crawl && f.offZ) zt += f.offZ;
        if (crawl) {
          if (f.gx == null) { f.gx = x; f.yaw3 = (e.facing || 1) < 0 ? Math.PI : 0; }
          const gap = gx0 - f.gx, pulse = Math.pow(Math.max(0, Math.sin(t * (1.1 + f.seed) + f.seed * 50)), 2);
          if (f.halt > 0) f.halt -= dt;
          const about = !air && Math.abs(gap) > len * 0.3 ? Math.max(0, Math.cos(f.yaw3 - (gap < 0 ? Math.PI : 0))) : 1; f.about = about < 0.7 ? (gap < 0 ? Math.PI : 0) : null;   // it comes round first and then sets off, not tail first
          const dash = Math.max(len * (air ? 14 : 8), 10) * dt; f.gx += clamp(gap * Math.min(1, dt * (air ? 5 : 0.35 + 4.5 * pulse)) * (f.halt > 0 && !air ? 0.12 : 1) * (0.05 + 0.95 * about), -dash, dash);   // no dashing on through someone it has just run into
          if (Math.abs(gx0 - f.gx) > len * 3 && !(f.halt > 0) && f.about == null) { const over = gx0 - f.gx - Math.sign(gx0 - f.gx) * len * 3; f.gx += clamp(over, -len * 6 * dt, len * 6 * dt); }   // never long far from where the planner has it
          zt = air ? f.z : (f.seed - 0.5) * D * 0.6 + Math.sin(f.gx * 0.16 + f.seed * 40) * D * 0.13 + Math.sin(t * 0.21 + f.seed * 17) * D * 0.05 + (f.offZ || 0);   // straight up and down: no weaving in depth on the way
        }
        if (f.pushX || f.pushZ || f.easX || f.easZ) { const ek = Math.min(1, dt * 3); f.easX = (f.easX || 0) + ((f.pushX || 0) - (f.easX || 0)) * ek; f.easZ = (f.easZ || 0) + ((f.pushZ || 0) - (f.easZ || 0)) * ek; if (Math.abs(f.easX) + Math.abs(f.easZ) < 0.01) f.easX = f.easZ = 0; const px3 = f.easX * dt, pz3 = f.easZ * dt;   // eased in and out, so it does not dither at the edge
          if (crawl) f.gx += px3; f.offX = clamp((f.offX || 0) + px3, -len * 2.5, len * 2.5); f.offZ = clamp((f.offZ || 0) + pz3, -D / 2, D / 2); f.z += pz3; }
        // the whole body stays inside the glass: how near its middle may come depends on which way it is pointing
        const wall = W / 2 - 0.3 - len * 0.5 * Math.abs(Math.cos(f.m.rotation.y) * Math.cos(f.m.rotation.z)), raw3 = crawl ? f.gx : gx0;
        const xx = f.turt || !(wall > 0) ? raw3 : clamp(raw3, -wall, wall);
        // snails, shrimps and crayfish (and bottom fish drawn flat): on the floor or a stone, not up the glass
        const small = !crawl && !!e.habit && !f.turt && Math.abs(e.tilt || 0) < 0.5;
        if ((crawl || small) && e.surface === 'rock') {   // the planner has it on a stone: go to a stone that is really there at this spot
          let bz = null, bd = 1e9; for (const so of rocksNow()) { if (Math.abs(xx - so.x) > so.rx) continue; const d = Math.abs(so.z - f.z); if (d < bd) { bd = d; bz = so.z; } }
          if (bz != null) zt = bz; }
        const land = landTops.length && (e.onRamp || y > surfY) ? landTops.find(q => Math.abs(q.x - x) < q.w * 0.6) : null; if (land) zt = land.z + len * 0.12;   // up on the land, or on its way: on it, not beside it
        const zLim = Math.max(0, D / 2 - 1.2 - len * 0.35); zt = clamp(zt, -zLim, zLim);
        const pz = f.z, zv = e.habit ? Math.max(len * 5, 6) * dt : 1e9; f.z += (crawl && !air ? 0.25 + 0.75 * Math.max(0, Math.cos(f.yaw3 - Math.atan2(-(zt - f.z), xx - f.m.position.x))) : 1) * clamp((zt - f.z) * Math.min(1, dt * (crawl ? 0.8 + 2.5 * Math.min(1, Math.abs(x - f.gx) / len) : 1.1)), -zv, zv);
        const want = (e.facing || 1) < 0 ? -1 : 1; f.face += clamp((want - f.face) * Math.min(1, dt * 3.2), -(f.turt ? 1.3 : 3.2) * dt, (f.turt ? 1.3 : 3.2) * dt); if (Math.abs(want - f.face) < 0.01) f.face = want;
        const px = f.m.position.x, idt = 1 / Math.max(0.01, dt), vx = (xx - px) * idt, vz = (f.z - pz) * idt;
        f.vx += (vx - f.vx) * Math.min(1, dt * 4); f.vz += (vz - f.vz) * Math.min(1, dt * 3);
        const spd = Math.hypot(f.vx, f.vz), moving = Math.min(1, spd / (len * 2 + 1));
        // the body points where it is going: it angles toward the front or back as it travels in depth, and comes round
        // in an arc when it turns instead of flipping
        const lean = clamp(Math.atan2(f.vz, Math.abs(f.vx) + len * 0.6), -0.6, 0.6);
        f.lean += (lean - f.lean) * Math.min(1, dt * 3);
        const turning = 1 - Math.abs(f.face); let yaw = (1 - f.face) * 0.5 * Math.PI * f.side - f.lean * f.face, bow = 0;
        if (crawl) { if ((spd > len * 0.2 || f.about != null) && !air) { let d = (f.about != null ? f.about : Math.atan2(-f.vz, f.vx)) - f.yaw3; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const st = clamp(d, -3.2 * dt, 3.2 * dt); f.yaw3 += st; bow = clamp(-st / Math.max(0.001, dt) * 0.12, -0.3, 0.3); }
          yaw = f.yaw3; }
        // the planner's floor is the front edge of the 3D one, which rises toward the back: an animal near the bottom is
        // carried up with the floor where it stands, and its body never sinks into the substrate
        const f0 = floorAt(x, D / 2), f3 = floorAt(xx, f.z), nearFloor = clamp(1 - (y - f0) / (H * 0.45), 0, 1), halfB = len * (f.asp || 0.4) * 0.5;
        f.dig = (f.dig || 0) + ((e.mode === 'burrow' ? 1 : 0) - (f.dig || 0)) * Math.min(1, dt * 1.5);   // a burrowing loach works itself half into the sand, then comes back out
        let y3 = Math.max(y + (f3 - f0) * nearFloor, f3 + halfB * 0.9 - f.dig * Math.min(halfB * 1.3, len * 0.1) + 0.1);
        if (crawl) {   // it rests on what is really under it here (a stone's top, or the floor), not at the height the flat planner drew it
          if (!(t < f.supT)) { f.supT = t + 0.08 + f.seed * 0.05; let top = place.topAt(xx, f.z);
            // something much taller than a step in its way (a log, a big stone): it goes round by the nearest open side instead of
            // appearing on top of it; where the planner itself has it on a stone, or there is no way round, it swims up (below)
            const foot = f.y3 == null ? null : f.y3 - halfB * 0.9, stepUp = Math.max(len * 0.8, 2.5);
            if (top != null && foot != null && e.surface !== 'rock' && !air && top - foot > stepUp) { const s0 = (f.offZ || 0) < 0 ? -1 : 1;
              search: for (const d of [2, 4, 6, 9, 12, 16]) for (const s of [s0, -s0]) { const z2 = clamp(f.z + s * d, -zLim, zLim); if ((place.topAt(xx, z2) ?? -1e9) - foot <= stepUp * 0.5) { f.offZ = clamp((f.offZ || 0) + (z2 - f.z), -D / 2, D / 2); top = f.sup; break search; } } }
            f.sup = top;
            backOff(f, xx, f.yaw3, len, air || foot == null || e.surface === 'rock' ? null : Math.max(foot, top ?? -1e9), Math.min(stepUp, Math.max(0.8, len * 0.25))); }
          const base = Math.max(f3, f.sup ?? f3) + halfB * 0.9 - f.dig * Math.min(halfB * 1.3, len * 0.1) + 0.1, hop = e.habit === 'sucker' || e.habit === 'burrower' || e.habit === 'hopper' || e.habit === 'lurker' ? len * 0.3 : 1e9,   // these never leave the bottom: crossing open floor they skim it
            tgt = e.surface === 'swim' ? Math.max(base, Math.min(y3, base + (y - f0), base + hop)) : base;
          const tall = f.y3 != null && tgt - f.y3 > Math.max(len * 0.8, 2.5);   // a real climb is swum, not jumped
          f.y3 = f.y3 == null ? tgt : tall ? f.y3 + Math.min(tgt - f.y3, len * 6 * dt) : f.y3 + clamp((tgt - f.y3) * Math.min(1, dt * (tgt > f.y3 ? 16 : 6)), -Math.max(len * 4, 8) * dt, Math.max(len * 7, 12) * dt); y3 = f.y3; }   // quickly up onto a stone, down off it a little slower, never in one frame
        if (small) {   // it goes over what lies in its way here, or round it where that is tall, never through it
          const lift = halfB * 0.9 + 0.1;
          if (!(t < f.supT)) { f.supT = t + 0.1 + f.seed * 0.06; f.sup = place.topAt(xx, f.z);
            if (f.sup != null && e.surface !== 'rock' && f.sup - f3 > Math.max(len * 2.5, 3)) search: for (const d of [2, 4, 6, 9, 12]) for (const s of (f.offZ || 0) < 0 ? [-1, 1] : [1, -1]) { const z2 = f.z + s * d;
              if (Math.abs(z2) <= zLim && (place.topAt(xx, z2) ?? -1e9) - f3 <= Math.max(len, 1.5)) { f.offZ = clamp((f.offZ || 0) + z2 - zt, -D / 2, D / 2); break search; } }
            if (sp.shape === 'stingray') backOff(f, xx, f.m.rotation.y, len, e.surface === 'rock' || f.y3 == null ? null : Math.max(f.y3 - lift, f.sup ?? f3), 2.5); }
          const base = Math.max(f3, f.sup ?? f3) + lift, tgt = e.surface === 'swim' ? Math.max(base, y3) : base;
          f.y3 = f.y3 == null ? tgt : f.y3 + (sp.shape === 'snail' ? clamp((tgt - f.y3) * Math.min(1, dt * 1.5), -1.5 * dt, 2.2 * dt) : clamp(tgt - f.y3, -len * 5 * dt, Math.max(len * 6, 9) * dt)); y3 = f.y3; }   // a snail creeps up a stone and down again, however rough its edge else if (!crawl) { f.y3 = null; f.sup = null; }
        // it bobs a little as it breathes; a big ray resting on the bottom must not be rocked down into the sand
        // up in the water it rises and sinks a little; what rests on the floor, on a stone or on the glass stays put and keeps its tail still
        const under = crawl || small ? Math.max(f3, f.sup ?? f3) : f3, afloat = e.surface && e.surface !== 'swim' ? 0 : clamp((y3 - under - halfB * 1.1) / Math.max(1, halfB), 0, 1);
        f.afl = f.afl == null ? afloat : f.afl + (afloat - f.afl) * Math.min(1, dt * 3);
        let yb = y3 + Math.sin(t * 1.3 + f.seed * 30) * Math.min(len * 0.03, 0.6) * f.afl;
        if (!crawl) yb = Math.max(yb, f3 + halfB - f.dig * Math.min(halfB * 1.3, len * 0.1));
        let yawOut = crawl ? yaw : yaw + view.aYaw * 0.3 * f.face;
        if (e.habit && f.flat) { const c0 = Math.atan2(camera.position.x - xx, camera.position.z - f.z), q = yawOut - c0; yawOut = c0 + Math.atan2(Math.sin(q) * 0.4, Math.cos(q)); }   // a flat picture turns its side a little to the viewer, so it is not lost edge-on
        if (swap) { let dyw = (f.m.rotation.y - yawOut) % (2 * Math.PI); if (dyw > Math.PI) dyw -= 2 * Math.PI; else if (dyw < -Math.PI) dyw += 2 * Math.PI; f.bl = { x: f.m.position.x - xx, y: f.m.position.y - yb, yaw: dyw, k: 1, d: 0 }; f.bl.d = clamp(Math.hypot(f.bl.x, f.bl.y) / (len * 5), 0.8, 2.5); }
        let blY = 0; if (f.bl) { const s = f.bl.k * f.bl.k * (3 - 2 * f.bl.k); f.m.position.set(xx + f.bl.x * s, yb + f.bl.y * s, f.z); blY = f.bl.yaw * s; if ((f.bl.k -= dt / f.bl.d) <= 0) f.bl = null; } else
        f.m.position.set(xx, yb, f.z);
        f.m.scale.set(len, len, len);
        // (the pitch is about the body's own side-to-side axis, so its sign does not depend on which way the fish faces)
        f.pit = (f.pit || 0) + (-(e.tilt || 0) * (air ? 1.25 : 0.6) - (f.pit || 0)) * Math.min(1, dt * 5);
        if (crawl) f.m.rotation.set(0, yawOut + blY, f.pit); else f.m.rotation.set(f.lean * 0.25 * turning, yawOut + blY, f.pit);
        const g3 = f.u.gait, go = Math.min(1, moving * 2 + turning * 0.7 + (e.surface === 'swim' ? 0.6 : 0));   // legs work harder while it walks or swims, and only pick about while it stays
        f.u.t.value += Math.min(0.25, raw) * (g3 === 'legs' ? 3 + go * 13 : g3 === 'row' ? 1.2 + go * 4.5 : 5 + moving * 9 + turning * 6);
        const amp3 = g3 === 'legs' ? 0.005 + go * 0.011 : g3 === 'row' ? 0.006 + go * 0.05 : 0.005 + Math.max(0.04 * f.afl, Math.min(1, moving * 6) * 0.04) + moving * 0.085 + turning * 0.06;
        f.u.amp.value += (amp3 - f.u.amp.value) * Math.min(1, dt * (g3 === 'tail' ? 6 : 4));
        f.bow = (f.bow || 0) + (bow - (f.bow || 0)) * Math.min(1, dt * 6); f.u.curve.value = f.bow; if (g3 === 'legs' || f.u.paws) { f.swm = (f.swm || 0) + ((e.surface === 'swim' && f.afl > 0.3 ? 1 : 0) - (f.swm || 0)) * Math.min(1, dt * 4); if (!f.u.paws) f.u.curve.value = f.swm; } fins(f, moving, f.bow, dt); if (f.u.paws) f.u.lag.value = f.swm;
        const fy = under, hgt = Math.max(0, y3 - fy);
        layShadow(f.blob, xx, fy, f.z, len); f.blob.scale.setScalar(len * (1 + hgt / H * 0.8));
        f.bm.opacity = (lit ? 0.42 : 0.22) * clamp(1 - hgt / (H * 0.75), 0, 1);
      }
      if (motes) motes.position.set(Math.sin(t * 0.045) * 1.6, Math.sin(t * 0.07 + 1) * 0.7, Math.sin(t * 0.038 + 2) * 1.1);
      for (const tx of falls) tx.offset.y = (t * 1.6) % 1;
      if (stream) { const P = stream.userData.P, pa = stream.geometry.attributes.position, ca = stream.geometry.attributes.color, la = stream.userData.ln.geometry.attributes.position, lc = stream.userData.ln.geometry.attributes.color;
        for (let i = 0; i < P.length; i++) { const q = P[i], j = q.j; q.a += dt / q.life; if (q.a >= 1) { q.a = 0; q.sx = (Math.random() - 0.5) * 2; q.sy = (Math.random() - 0.5) * 2; q.w0 = (Math.random() - 0.5) * (j.w || 1.2); }
          const e = 1 - Math.pow(1 - q.a, 1.6), d = j.reach * e, sp2 = d * j.wide * 1.5 + 0.4, wob = (Math.sin(t * 1.1 + q.ph) * 0.9 + Math.sin(t * 0.47 + q.ph * 2.3) * 0.7) * q.a, down = Math.abs(q.uy) > 0.5;   // eased: quick out of the nozzle, then spent
          let x = down ? j.x + q.w0 + q.sx * sp2 : j.x + q.ux * d - q.uz * q.sx * sp2;
          let y = j.y + q.uy * d + (down ? 0 : q.sy * sp2 * 0.6 + wob);
          let z = j.z + q.uz * d + (down ? q.sy * sp2 * 0.6 : q.ux * q.sx * sp2) + Math.cos(t * 0.8 + q.ph * 1.7) * 0.7 * q.a;
          x = clamp(x, -W / 2 + 0.6, W / 2 - 0.6); z = clamp(z, -D / 2 + 0.6, D / 2 - 0.6); y = clamp(y, floorAt(x, z) + 0.5, surfY - 0.2);
          pa.setXYZ(i, x, y, z); const k = Math.min(1, q.a * 5) * Math.pow(1 - q.a, 1.5) * (lit ? 0.42 : 0.2);   ca.setXYZ(i, 0.75 * k, 0.92 * k, k);   // suspended specks drifting with the water, not rays
          const tl = j.reach * Math.pow(1 - q.a, 2) * 0.018; la.setXYZ(i * 2, x, y, z); la.setXYZ(i * 2 + 1, x - q.ux * tl, y - q.uy * tl, z - q.uz * tl); lc.setXYZ(i * 2, 0.4 * k, 0.5 * k, 0.55 * k); lc.setXYZ(i * 2 + 1, 0, 0, 0); }
        pa.needsUpdate = true; ca.needsUpdate = true; la.needsUpdate = true; lc.needsUpdate = true; }
      for (const s of gearOut.spins || []) s.o.rotation.x += dt * s.d * (5 + 9 * (state._wave?.S ?? 0.5));
      if (bubbles) {
        const p = bubbles.geometry.attributes.position, sp = bubbles.userData.speed;
        const src = bubbles.userData.src;
        for (let i = 0; i < sp.length; i++) { const q = src[i]; let y = p.getY(i) + sp[i] * dt; let x = p.getX(i) + Math.sin(t * 3 + i) * 0.02; if (y > q.y1) { y = q.y0; x = q.x + (Math.random() - 0.5) * 2 * (q.spread ?? 0.8); } p.setY(i, y); p.setX(i, x); }
        p.needsUpdate = true;
      }
      scene.fog = scene.fog || new THREE.Fog(waterCol, 1, 2);
      scene.fog.near = dist - D * 0.4; scene.fog.far = dist + D * 2.6;
      if (ride) rideStep(Math.min(0.25, raw));   // real time, so it keeps up with the fish when frames are slow
      if (reflRT && camera.position.y < surfY) {
        // mirror pass: flip the tank about the surface, keep only what lies under the water, draw it small
        const hid = []; root.traverse(o => { if (o.userData.out && o.visible) { o.visible = false; hid.push(o); } });
        root.scale.y = -1; root.position.y = 2 * surfY; root.updateMatrixWorld(true);
        renderer.clippingPlanes = mirrorClip; renderer.setRenderTarget(reflRT); renderer.render(scene, camera);
        renderer.setRenderTarget(null); renderer.clippingPlanes = [];
        root.scale.y = 1; root.position.y = 0; root.updateMatrixWorld(true);
        hid.forEach(o => { o.visible = true; });
      }
      if (lowEnd ? (frames < 3 || shadowDirty) : frames < 3 || (drag && shadowDirty) || t - shadowAt >= (handheld ? 0.095 : 0.03)) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; shadowAt = t; }
      if (dbgFocus) { const ff = [...fish.values()].filter(q => !dbgFocus.id || q.ent.sp.id === dbgFocus.id)[dbgFocus.i || 0]; if (ff) { const p = ff.m.position, ry = ff.m.rotation.y + (dbgFocus.rel || 0), d = ff.m.scale.x * (dbgFocus.d || 2.2), el = dbgFocus.el || 0;
        camera.position.set(p.x + Math.cos(ry) * Math.cos(el) * d, p.y + Math.sin(el) * d, p.z - Math.sin(ry) * Math.cos(el) * d); camera.lookAt(p); } }   // test hook: a close look at one fish
      renderer.render(scene, camera);
    };
    el.addEventListener('webglcontextlost', onLost); el.addEventListener('webglcontextrestored', onBack);
    raf = requestAnimationFrame(loop);
    return {
      setEdit(on) { if (on) rideOff(); editMode = !!on; },
      ride: (next, id) => rideOn(next, id), rideOff, rideEye, riding: () => ride && { eye: ride.eye, yaw: ride.yaw, up: ride.up, id: ride.id, key: ride.k, pos: ride.pos && ride.pos.toArray(), off: +Math.hypot(...camera.worldToLocal(fish.get(ride.k)?.m.position.clone() || ride.look.clone()).toArray().slice(0, 2)).toFixed(1), turn: ride.turn, near: ride.near, ndc: (() => { const m = fish.get(ride.k)?.m; if (!m) return 0; const v = m.position.clone().project(camera); return Math.max(Math.abs(v.x), Math.abs(v.y)); })(), inSolid: !!(ride.pos && place.solidAt(ride.pos.x, ride.pos.z, 0.2) && ride.pos.y < (place.topAt(ride.pos.x, ride.pos.z) ?? -1e9)), floor: ride.pos ? floorAt(ride.pos.x, ride.pos.z) : 0, W, D, surfY }, undoMove, undoCount: () => undos.length,
      // a picture of the tank from where it is being looked at: wide whatever the screen's shape, drawn afresh at a size worth keeping
      shot() {
        const host0 = camera.aspect, asp = Math.max(4 / 3, Math.min(1.9, host0)), w = lowEnd ? 1200 : 1600, h = Math.round(w / asp), pr0 = pixNow();
        try {
          renderer.setPixelRatio(1); sizeTo(w, h); shadowDirty = true; frame(performance.now());
          const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.drawImage(renderer.domElement, 0, 0, w, h);
          x.font = `700 ${Math.round(w * 0.018)}px system-ui, sans-serif`; x.textAlign = 'right'; x.textBaseline = 'bottom'; x.shadowColor = 'rgba(0,0,0,0.6)'; x.shadowBlur = 6; x.fillStyle = 'rgba(240,250,255,0.85)'; x.fillText('sujoda.kr', w - w * 0.016, h - w * 0.012);
          return c;
        } finally { renderer.setPixelRatio(pr0); resize(); frame(performance.now()); }
      },
      gearAt: () => (gearGrp ? gearGrp.children.map(g => { const q = gearPlaceOf(g), v = new THREE.Vector3(q.x, q.y, g.userData.gear.z).project(camera), r = el.getBoundingClientRect(); return { ...g.userData.gear, x: q.x, y: q.y, sx: r.left + (v.x + 1) / 2 * r.width, sy: r.top + (1 - v.y) / 2 * r.height }; }) : []),   // test hook
      gearGrab(t, part) {   // test hook: a point on the screen where a finger would take hold of this device, or null if everything else is in the way
        const g = gearGrp?.children.find(q => q.userData.gear.t === t && (q.userData.gear.part || '') === part); if (!g) return null;
        bx.setFromObject(g); const b = bx.clone(), r = el.getBoundingClientRect(), v = new THREE.Vector3(), p0 = gearPlaceOf(g); let n = 0, at = null;
        for (let i = 0; i <= 24; i++) for (const fx of [0.5, 0.3, 0.7]) { v.set(b.min.x + (b.max.x - b.min.x) * fx, b.max.y + (b.min.y - b.max.y) * i / 24, g.userData.gear.z).project(camera);
          const e = { clientX: r.left + (v.x + 1) / 2 * r.width, clientY: r.top + (1 - v.y) / 2 * r.height }; if (pickAny(e).pg?.g === g) { n++; at = at || { sx: e.clientX, sy: e.clientY }; } }
        return at && { t, part, x: p0.x, y: p0.y, n, ...at };
      },
      corners: () => { const o = []; for (const x of [-W / 2, W / 2]) for (const y of [0, H]) for (const z of [-D / 2, D / 2]) { const v = new THREE.Vector3(x, y, z).project(camera); o.push([v.x, v.y]); } return o; },   // test hook
      edgeCheck() {   // test hook: push each piece into the corners and count leaves outside the glass
        let bad = 0, n = 0; const bb = new THREE.Box3();
        for (const c of moveCards.filter(k => k.movable)) for (const [x, z] of [[-W, -D], [W, D], [-W, D], [W, -D]]) {
          placeCard(c, x, z); c.grp.updateMatrixWorld(true); bb.setFromObject(c.grp); n++;
          if (bb.min.x < -W / 2 - 0.05 || bb.max.x > W / 2 + 0.05 || bb.min.z < -D / 2 - 0.05 || bb.max.z > D / 2 + 0.05) bad++;
        }
        return { n, bad };
      },
      moveTest(uid, x, z) { const c = moveCards.find(k => k.uid === uid); if (!c) return false; const was = snapCards(c); placeCard(c, x, z); commitCard(c); noteUndo(was); return true; },
      dbg: () => moveCards.map(c => { const it = cap.items.find(q => q.uid === c.uid), bb = new THREE.Box3().setFromObject(c.grp, true), r = (v) => Math.round(v * 10) / 10; return { uid: c.uid, id: it?.id, tied: c.tied, on: !!c.tp?.on, solid: c.solid, drawn: c.drawn, top: c.top, float: !!it?.float, fl: it?.zone === 'fl', py: r(c.grp.position.y), pos: [r(c.grp.position.x), r(c.grp.position.y), r(c.grp.position.z)], min: [r(bb.min.x), r(bb.min.y), r(bb.min.z)], max: [r(bb.max.x), r(bb.max.y), r(bb.max.z)], floor: r(floorAt(c.grp.position.x + c.cx, c.grp.position.z)) }; }),
      sceneSig: () => { let meshes = 0, tris = 0, verts = 0; root.traverse(o => { if (o.isMesh || o.isPoints) { meshes++; const g = o.geometry; verts += g.attributes.position.count; tris += g.index ? g.index.count / 3 : 0; } }); return { meshes, tris, verts }; },   // test hook: how much was built
      focus: (o) => { dbgFocus = o; }, photo: (on) => { skinU.uPhK.value = on ? 1 : 0; renderer.toneMappingExposure = on ? 1.15 : 0; }, parted: () => parted, inSolid: () => moveCards.filter(c => !c.solid && !c.flHome && !c.tied && !c.top && c.movable && place.solidAt(c.grp.position.x + c.cx, c.grp.position.z, 0.8)).map(c => c.uid), fishDbg: () => [...fish.values()].map(f => ({ id: f.ent.sp.id, habit: f.ent.habit || '', dig: f.dig || 0, belly: f.m.position.y - f.m.scale.y * (f.asp || 0.4) * 0.5 - Math.max(floorAt(f.m.position.x, f.m.position.z), f.sup ?? -1e9), surf: f.ent.surface || '', own: !!f.sw, speed: f.sw ? Math.hypot(f.sw.vx, f.sw.vy, f.sw.vz) : 0, x: f.m.position.x, y: f.m.position.y, z: f.m.position.z, yaw: f.m.rotation.y, noseY: f.m.matrixWorld.elements[1] / (f.m.scale.x || 1), inside: (place.topAt(f.m.position.x, f.m.position.z) ?? -1e9) - f.m.position.y, lean: f.lean, face: f.face, len: f.m.scale.x, tall: f.m.scale.x * (f.asp || 0.4) })),
      stats: () => ({ movedOut, flowPlants: cards.filter(c => c.fm > 0.02).length, flowFish: [...fish.values()].filter(f => f.sw && f.sw.fm > 0.05).length, gear: (cap.gear || []).map(g => g.t), spin: (gearOut.spins || []).map(s => s.o.rotation.x), bubbles: bubbles ? bubbles.userData.speed.length : 0, jets: (gearOut.jets || []).length, surfAmp: surfAmp.value, real: REAL, models: models.size, movable: moveCards.filter(c => c.movable).length, plantMats: plantMats.size, leaf3d: plantKit.leaf3d(), cards: cards.length, fish: fish.size, frames, W, D, H, pixRatio, lowEnd }),
      view, food: () => food.geometry.drawRange.count,
      dispose() {
        cancelAnimationFrame(raf); ro.disconnect(); el.removeEventListener('webglcontextlost', onLost); el.removeEventListener('webglcontextrestored', onBack); gone?.remove();
        for (const f of fish.values()) { f.mat.dispose(); f.bm.dispose(); }
        dropGear(); disposables.forEach(o => { try { o.dispose(); } catch (_) {} });
        // three.js leaves a listener of this renderer on everything it has drawn: the bark, moss … pictures that live on for the next opening would hold the whole closed view (r425)
        scene.traverse(o => { o.geometry?.dispose(); for (const m of o.material ? [].concat(o.material) : []) { for (const k in m) if (m[k]?.isTexture) m[k].dispose(); m.dispose(); } }); SJ.View3dWood.release();
        renderer.dispose(); renderer.forceContextLoss?.(); el.remove();
      }
    };
  }

  // the browser draws 3D on the processor itself (remote desktop, acceleration switched off): many cores, yet far slower than a phone
  let softGL = false;
  const lookHint = () => (matchMedia('(pointer: coarse)').matches ? L('끌어서 돌려 보기 · 두 손가락으로 확대', 'Drag to look around · pinch to zoom', 'ドラッグで回転 · ピンチで拡大') : L('끌어서 돌려 보기 · 휠로 확대', 'Drag to look around · scroll to zoom', 'ドラッグで回転 · ホイールで拡大'));
  function webgl2() { try { const g = document.createElement('canvas').getContext('webgl2'); const x = g?.getExtension('WEBGL_debug_renderer_info'); softGL = /swiftshader|llvmpipe|softpipe|basic render|software/i.test(String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : '')); g?.getExtension('WEBGL_lose_context')?.loseContext(); return !!g; } catch (_) { return false; } }

  async function open3D() {
    if (live || document.getElementById('view3d')) return;
    if (!webgl2()) { SJ.showToast?.(L('이 기기·브라우저는 3D(WebGL 2)를 지원하지 않아요', 'This device or browser does not support 3D (WebGL 2)', 'この端末・ブラウザは3D（WebGL 2）に対応していません'), 'warn'); return; }
    const ov = document.createElement('div');
    const turnText = () => L('가로로', 'Turn', '横向き');   // four buttons need shorter words
    ov.id = 'view3d'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', L('3D로 보기', '3D view', '3Dで見る'));
    ov.innerHTML = `<div class="v3-stage"></div>
      <div class="v3-top"><b>🧊 ${L('3D로 보기', '3D view', '3Dで見る')} <small>${L('미리보기', 'preview', 'プレビュー')}</small></b><span class="v3-btns"><button type="button" class="v3-move" aria-pressed="false">${L('✋ 배치', '✋ Arrange', '✋ 配置')}</button><button type="button" class="v3-undo" hidden disabled title="${L('되돌리기', 'Undo', '元に戻す')}" aria-label="${L('되돌리기', 'Undo', '元に戻す')}">↶</button><button type="button" class="v3-shot" title="${L('사진 저장·공유', 'Save or share a picture', '写真を保存・共有')}" aria-label="${L('사진 저장·공유', 'Save or share a picture', '写真を保存・共有')}">📷</button><button type="button" class="v3-close" aria-label="${L('닫기', 'Close', '閉じる')}">✕</button></span></div>
      <div class="v3-hint">${lookHint()}</div>
      <div class="v3-bar"><button type="button" class="v3-feed">🍖 ${L('먹이', 'Feed', '餌やり')}</button><button type="button" class="v3-light" aria-pressed="false"></button><button type="button" class="v3-ride" aria-pressed="false">🐟 ${L('물고기 시점', 'Fish view', '魚の目線')}</button><button type="button" class="v3-eye" aria-pressed="false" hidden></button><button type="button" class="v3-next" hidden>${L('다른 물고기', 'Next fish', '次の魚')} ›</button><button type="button" class="v3-turn" aria-pressed="false">⟳ ${turnText()}</button></div>
      <div class="v3-load">${L('3D 어항을 준비하고 있어요…', 'Building your tank in 3D…', '3D水槽を準備しています…')}${softGL ? `<br>${L('그래픽 가속이 꺼진 기기라 가볍게 보여 드려요. 몇 초 걸릴 수 있어요', 'No graphics acceleration here, so a lighter view is shown. It can take a few seconds', 'グラフィック加速が使えないため軽い表示にします。数秒かかることがあります')}` : ''}</div>`;
    document.body.appendChild(ov); document.body.classList.add('v3-open');
    const from = document.activeElement;
    const close = () => { SJ._view3dOn = false; if (live?.dispose) live.dispose(); live = null; SJ._view3d = null; ov.remove(); document.body.classList.remove('v3-open', 'v3-turned'); upright.removeEventListener?.('change', onTurn); document.removeEventListener('keydown', onKey, true); from?.focus?.({ preventScroll: true }); };
    const onKey = (e) => { if (e.key === 'Escape') close();
      else if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (SJ.shortcutKey ? SJ.shortcutKey(e) : String(e.key).toLowerCase()) === 'z') { e.preventDefault(); e.stopImmediatePropagation(); live?.undoMove?.(); } };   // the planner's own Ctrl+Z would change the tank behind this view
    // an upright phone can lay the view on its side, so a wide tank fills the screen (as the full-screen tank does); remembered
    const upright = matchMedia('(orientation: portrait) and (max-width: 700px)'), turnB = ov.querySelector('.v3-turn');
    const turn = (on, keep) => {
      on = !!on && upright.matches; ov.classList.toggle('v3-rot', on); document.body.classList.toggle('v3-turned', on);
      turnB.setAttribute('aria-pressed', on ? 'true' : 'false'); turnB.textContent = on ? `⟲ ${L('세로로', 'Upright', '縦向き')}` : `⟳ ${turnText()}`;
      if (live?.view) live.view.zoom = on ? 0.84 : 0.98;   // on its side there is room to come closer
      if (keep) try { localStorage.setItem('aq_3d_turn', on ? '1' : '0'); } catch (_) {}
    };
    const saved = () => { try { return localStorage.getItem('aq_3d_turn') === '1'; } catch (_) { return false; } };
    const onTurn = () => turn(saved());
    upright.addEventListener?.('change', onTurn); turn(saved());
    turnB.addEventListener('click', () => turn(turnB.getAttribute('aria-pressed') !== 'true', true));
    ov.querySelector('.v3-feed').addEventListener('click', () => SJ.feedFish?.());
    const lightB = ov.querySelector('.v3-light'), lightText = () => { if (state.lightId === 'off') { lightB.setAttribute('aria-pressed', 'false'); lightB.textContent = `💡 ${L('조명 없음', 'No light', '照明なし')}`; return; } const on = SJ.tankShownLit(); lightB.setAttribute('aria-pressed', on ? 'true' : 'false'); lightB.textContent = on ? `💡 ${L('조명 켜짐', 'Light on', '照明オン')}` : `🌙 ${L('조명 꺼짐', 'Light off', '照明オフ')}`; };
    lightText();
    lightB.addEventListener('click', async () => {
      if (!live?.dispose || lightB.disabled) return;
      if (state.lightId === 'off') { SJ.showToast?.(L('💡 아직 조명이 없어요 · 장비에서 먼저 골라 주세요', '💡 No light yet · choose one under gear first', '💡 照明がまだありません · 機器で選んでください'), 'warn'); return; }
      lightB.disabled = true;
      try {
        const on = !SJ.tankShownLit(); state.lightForceOn = on; state.nightMode = !on; state.lightChosen = true; SJ.recalcAndRenderAll(false); lightText();
        const was = live, cap = capture(), [pics, models] = await Promise.all([preloadReal(cap), preloadModels(cap)]); if (live !== was) return;   // closed meanwhile (or closed and opened again)
        const at = { ...live.view }, who = live.riding()?.id; live.dispose(); live = null;   // the lamp is part of how everything is shaded: the scene is built again, seen from the same side
        const v = build(ov.querySelector('.v3-stage'), pics, cap, models, onUndo); Object.assign(v.view, at); undoB.disabled = true; live = v; SJ._view3d = v;
        if (!undoB.hidden) v.setEdit?.(true);
        if (rideB?.getAttribute('aria-pressed') === 'true') { const r = v.ride(false, who); if (eyeOn) v.rideEye(true); riding(r); }
      } catch (e) { console.warn(e); SJ.showToast?.(L('3D 화면을 열지 못했어요', 'Could not open the 3D view', '3D表示を開けませんでした'), 'warn'); close(); }
      finally { lightB.disabled = false; }
    });
    ov.querySelector('.v3-close').addEventListener('click', close);
    ov.querySelector('.v3-shot').addEventListener('click', async (e) => {
      const b = e.currentTarget; if (!live?.shot || b.disabled) return; b.disabled = true;
      try {
        const c = live.shot(), blob = await new Promise(res => c.toBlob(res, 'image/jpeg', 0.92)); if (!blob) throw new Error('no picture');
        window.sjTrack?.('view_3d_shot', {});
        // a phone hands the picture to its share sheet (save to photos, send to an app); elsewhere it is downloaded
        try { const f = new File([blob], 'sujoda-3d.jpg', { type: 'image/jpeg' }); if (navigator.canShare?.({ files: [f] }) && matchMedia('(pointer: coarse)').matches) { await navigator.share({ files: [f], title: L('수조다 3D 어항', 'Sujoda 3D aquarium', 'スジョダの3D水槽') }); return; } } catch (err) { if (err && err.name === 'AbortError') return; }
        if (SJ.showToKeep?.(blob)) return;
        const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = 'sujoda-3d.jpg'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
        SJ.showToast?.(L('📷 3D 사진을 저장했어요', '📷 3D picture saved', '📷 3D写真を保存しました'), 'ok');
      } catch (err) { console.warn(err); SJ.showToast?.(L('사진을 만들지 못했어요', 'Could not make the picture', '写真を作れませんでした'), 'warn'); }
      finally { b.disabled = false; }
    });
    const rideB = ov.querySelector('.v3-ride'), nextB = ov.querySelector('.v3-next'), eyeB = ov.querySelector('.v3-eye'), hintE = ov.querySelector('.v3-hint');
    let eyeOn = false, last = null;
    const riding = (r) => { last = r; if (!r) eyeOn = false; if (eyeB) { eyeB.hidden = !r; eyeB.setAttribute('aria-pressed', eyeOn ? 'true' : 'false'); eyeB.textContent = eyeOn ? `🐟 ${L('따라가기', 'Follow', 'ついていく')}` : `👁 ${L('물고기 되기', 'Be the fish', '魚になる')}`; } rideB.setAttribute('aria-pressed', r ? 'true' : 'false'); rideB.textContent = r ? `↩ ${L('전체 보기', 'Whole tank', '全体へ')}` : `🐟 ${L('물고기 시점', 'Fish view', '魚の目線')}`; ov.classList.toggle('v3-riding', !!r); nextB.hidden = !(r && r.kinds > 1);
      hintE.textContent = r ? `🐟 ${eyeOn ? L('지금 나는', 'You are now:', 'いまのあなた：') + ' ' : ''}${r.name} · ${L('끌어서 둘러보기', 'drag to look around', 'ドラッグで見回す')}` : lookHint(); showHint(3500); };
    rideB?.addEventListener('click', () => {
      if (!live?.ride) return;
      if (live.riding()) { live.rideOff(); if (ov.classList.contains('v3-rot')) live.view.zoom = 0.84; riding(null); return; }
      const mv = ov.querySelector('.v3-move'); if (mv.getAttribute('aria-pressed') === 'true') mv.click();   // one thing at a time
      const r = live.ride(false); if (!r) { SJ.showToast?.(L('🐟 아직 물고기가 없어요 · 생물을 먼저 넣어 주세요', '🐟 No fish yet · add some first', '🐟 まだ魚がいません · 先に生体を入れてください'), 'warn'); return; }
      riding(r); window.sjTrack?.('view_3d_ride', {});
    });
    ov.addEventListener('rideend', () => { if (ov.classList.contains('v3-rot') && live?.view) live.view.zoom = 0.84; riding(null); });   // the last fish has left the tank
    eyeB?.addEventListener('click', () => { if (!live?.riding?.()) return; eyeOn = !eyeOn; live.rideEye(eyeOn); riding(last); if (eyeOn) window.sjTrack?.('view_3d_eye', {}); });
    nextB?.addEventListener('click', () => { const r = live?.ride?.(true); if (r) riding(r); });
    const undoB = ov.querySelector('.v3-undo'), onUndo = (n) => { undoB.disabled = !n; };
    let hintT = 0; const showHint = (ms) => { const h = ov.querySelector('.v3-hint'); h?.classList.remove('fade'); clearTimeout(hintT); hintT = setTimeout(() => h?.classList.add('fade'), ms); };   // read once, then out of the way of the tank
    undoB.addEventListener('click', () => live?.undoMove?.());
    ov.querySelector('.v3-move').addEventListener('click', (e) => {
      const b = e.currentTarget, on = b.getAttribute('aria-pressed') !== 'true';
      if (on && live?.riding?.()) { live.rideOff(); riding(null); }
      b.setAttribute('aria-pressed', on ? 'true' : 'false'); live?.setEdit?.(on); undoB.hidden = !on;
      const hint = ov.querySelector('.v3-hint');
      if (hint) { hint.textContent = on ? L('수초·유목·돌·장비를 끌어서 옮기세요 · 빈 곳을 끌면 회전', 'Drag plants, wood, stones or equipment · drag empty water to turn', '水草・流木・石・機材をドラッグで移動 · 何もない所で回転') : lookHint(); showHint(on ? 5000 : 3500); }
    });
    ov.addEventListener('v3slow', () => SJ.showToast?.(L('이 기기에서는 3D가 느려요', '3D is slow on this device', 'この端末では3Dが遅いです'), 'warn', { label: L('2D로 보기', 'Back to 2D', '2Dで見る'), fn: () => { if (ov.isConnected) close(); } }));
    document.addEventListener('keydown', onKey, true);
    const me = live = { dispose: null };   // closed and opened again while loading: only the latest opening may go on
    ov.querySelector('.v3-close').focus?.({ preventScroll: true });
    try {
      if (!THREE) THREE = await getThree(); SJ.View3dWood.init(THREE);
      if (live !== me) return;   // closed while loading
      await new Promise(r => requestAnimationFrame(r));
      REAL = getLook() === 'real' && !!SJ.REAL_PLANTS;
      const cap = capture();
      const [pics, models] = await Promise.all([preloadReal(cap), preloadModels(cap)]);
      if (live !== me) return;
      const v = build(ov.querySelector('.v3-stage'), pics, cap, models, onUndo);
      live = v; SJ._view3d = v; SJ._view3dOn = true; if (ov.classList.contains('v3-rot')) v.view.zoom = v.view.aZoom = 0.84;
      ov.querySelector('.v3-load').remove();
      showHint(3500);
      window.sjTrack?.('view_3d', {});
    } catch (e) {
      if (!ov.isConnected) return;
      console.warn(e);
      SJ.showToast?.(!THREE ? L('3D 화면을 불러오지 못했어요. 연결을 확인해 주세요', 'Could not load the 3D view. Check your connection', '3D表示を読み込めませんでした。接続を確認してください') : L('3D 화면을 열지 못했어요', 'Could not open the 3D view', '3D表示を開けませんでした'), 'warn');
      close();
    }
  }

  SJ.open3D = open3D;
})(window.__SJ);
