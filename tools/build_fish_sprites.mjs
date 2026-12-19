// tools/build_fish_sprites.mjs — Batch studio-white cutout + tight crop + transparent WebP encoder for raw_fish/ -> img/sprite/fish/<id>_real.webp
// Uses headless Chrome Canvas so JPEG, PNG, and WebP inputs all decode natively and encode to clean alpha WebP.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const RAW_DIR = path.join(ROOT, 'raw_fish');
const OUT_DIR = path.join(ROOT, 'img/sprite/fish');
const MAX_LONG = Number(process.argv[2]) || 480;
const QUALITY = Number(process.argv[3]) || 0.84;
const ONLY_ARG = process.argv[4] || '';

fs.mkdirSync(OUT_DIR, { recursive: true });

const onlySet = ONLY_ARG ? new Set(ONLY_ARG.split(',').map(s => s.trim()).filter(Boolean)) : null;
const files = fs
  .readdirSync(RAW_DIR)
  .filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
  .filter((f) => !onlySet || onlySet.has(f.replace(/\.(jpe?g|png|webp)$/i, '')))
  .sort();

if (!files.length) {
  console.error('No raw images found in raw_fish/');
  process.exit(1);
}

const chromeCandidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const browserBin = chromeCandidates.find((p) => fs.existsSync(p));
if (!browserBin) {
  console.error('No Chrome/Edge binary found.');
  process.exit(1);
}

// Species with bright white body/fins (use ultra-conservative white edge matting so snow-white markings stay crisp)
const WHITE_SENSITIVE = [
  'tr_guppy_platinum',
  'tr_dalmatian_molly',
  'tr_cory_albino',
  'ax_leucistic',
  'tr_ryukin',
  'tr_ranchu',
  'tr_goldfish',
  'tr_guppy_koi',
  'sh_crs',
  'tr_glass_catfish',
  'tr_xray',
  'sh_amano',
  'sh_pinocchio',
  'sh_kr_palaemon',
  'sh_kr_shrimp',
  'sh_blue_bolt',
  'tr_cory_hastatus',
];

// Ground-resting animals that may carry a subtle neutral studio floor contact shadow along the lower edge
const FLOOR_SHADOW_SPECIES = [
  'ax_leucistic',
  'ax_golden',
  'ax_wild',
  'ax_melanoid',
  'sh_cherry',
  'sh_amano',
  'sh_kr_shrimp',
  'sh_kr_mud_snail',
  'sh_kr_mussel',
  'sh_kr_snail',
  'sh_yellow',
  'sh_blue_velvet',
  'sh_crs',
  'sh_blue_bolt',
  'sh_cpo',
  'sh_blue_cray',
  'sh_nerite',
  'sh_horn_snail',
  'sh_apple_snail',
  'sh_bloody_mary',
  'sh_orange_sunkist',
  'sh_pinocchio',
  'sh_kr_palaemon',
  'sh_kr_river_prawn',
  'kr_goby',
  'kr_goby_rhinogobius',
  'kr_mud_minnow',
  'kr_oil_shiner',
  'tr_hillstream',
];

let doneCount = 0;
let totalBytes = 0;
let chromeProc = null;
const userDataDir = path.join(ROOT, '.tmp-fish-webp-chrome');

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  if (req.method === 'GET' && url.pathname === '/run') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<!DOCTYPE html><meta charset="utf-8"><script>
const FILES = ${JSON.stringify(files)};
const WHITE_SET = new Set(${JSON.stringify(WHITE_SENSITIVE)});
const SHADOW_SET = new Set(${JSON.stringify(FLOOR_SHADOW_SPECIES)});
const MAX_LONG = ${MAX_LONG};
const QUALITY = ${QUALITY};

function processImage(img, id) {
  const isWhite = WHITE_SET.has(id);
  const hasShadow = SHADOW_SET.has(id);

  // Downscale to clean working width (~960px) to smooth JPEG ring noise before keying
  const workScale = Math.min(1, 960 / Math.max(img.naturalWidth, img.naturalHeight));
  const W = Math.max(64, Math.round(img.naturalWidth * workScale));
  const H = Math.max(64, Math.round(img.naturalHeight * workScale));

  const work = document.createElement('canvas');
  work.width = W; work.height = H;
  const wctx = work.getContext('2d', { willReadFrequently: true });
  wctx.imageSmoothingEnabled = true;
  wctx.imageSmoothingQuality = 'high';
  wctx.drawImage(img, 0, 0, W, H);

  const imgData = wctx.getImageData(0, 0, W, H);
  const d = imgData.data;

  // Stage 1: Border BFS flood-fill for pure/near-white studio backdrop
  const bg = new Uint8Array(W * H);
  const queue = new Int32Array(W * H);
  let qh = 0, qt = 0;

  const whiteMin = isWhite ? 245 : 238;
  const whiteSat = isWhite ? 10 : 16;

  function isPureBg(idx) {
    const o = idx * 4;
    const r = d[o], g = d[o + 1], b = d[o + 2], a = d[o + 3];
    if (a < 20) return true;
    const mx = r > g ? (r > b ? r : b) : (g > b ? g : b);
    const mn = r < g ? (r < b ? r : b) : (g < b ? g : b);
    return mn >= whiteMin && (mx - mn) <= whiteSat;
  }

  function trySeed(x, y) {
    const idx = y * W + x;
    if (bg[idx] === 0 && isPureBg(idx)) {
      bg[idx] = 1;
      queue[qt++] = idx;
    }
  }

  for (let x = 0; x < W; x++) { trySeed(x, 0); trySeed(x, H - 1); }
  for (let y = 0; y < H; y++) { trySeed(0, y); trySeed(W - 1, y); }

  while (qh < qt) {
    const cur = queue[qh++];
    const cx = cur % W, cy = (cur - cx) / W;
    if (cx > 0) trySeed(cx - 1, cy);
    if (cx + 1 < W) trySeed(cx + 1, cy);
    if (cy > 0) trySeed(cx, cy - 1);
    if (cy + 1 < H) trySeed(cx, cy + 1);
  }

  // Stage 1b: Clean floor shadow & enclosed leg-gap white pockets for bottom-resting inverts/axolotls/gobies
  if (hasShadow) {
    const isInvertOrAx = id.startsWith('sh_') || id.startsWith('ax_');
    const yFloor = id === 'sh_kr_mussel' ? Math.floor(H * 0.62) : (isInvertOrAx ? Math.floor(H * 0.45) : Math.floor(H * 0.62));
    const shadowLum = id === 'sh_kr_mussel' ? 128 : (id === 'ax_leucistic' ? 156 : (id === 'sh_crs' || id === 'sh_blue_bolt' ? 210 : 176));
    const shadowSat = id === 'sh_kr_mussel' ? 18 : (id === 'ax_leucistic' ? 13 : (isWhite ? 10 : 14));

    // First punch enclosed pure-white/neutral-shadow gaps trapped between legs/antennae of shrimp & crayfish
    if (isInvertOrAx && id !== 'sh_crs' && id !== 'sh_blue_bolt' && id !== 'ax_leucistic') {
      for (let y = yFloor; y < H; y++) {
        const row = y * W;
        for (let x = 0; x < W; x++) {
          const idx = row + x;
          if (bg[idx] === 1) continue;
          const o = idx * 4;
          const r = d[o], g = d[o + 1], b = d[o + 2];
          const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
          const lum = r * 0.30 + g * 0.59 + b * 0.11;
          if (lum >= shadowLum && (mx - mn) <= shadowSat) {
            bg[idx] = 1;
          }
        }
      }
    }

    // Flood-fill connected neutral floor shadows from existing bg along lower portion
    qh = 0; qt = 0;
    for (let y = yFloor; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const idx = y * W + x;
        if (bg[idx] === 1) continue;
        const touch = (x > 0 && bg[idx - 1] === 1) || (x + 1 < W && bg[idx + 1] === 1) ||
                      (y > 0 && bg[idx - W] === 1) || (y + 1 < H && bg[idx + W] === 1);
        if (!touch) continue;
        const o = idx * 4;
        const r = d[o], g = d[o + 1], b = d[o + 2];
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        const lum = r * 0.30 + g * 0.59 + b * 0.11;
        if (lum >= shadowLum && (mx - mn) <= shadowSat) {
          bg[idx] = 1;
          queue[qt++] = idx;
        }
      }
    }
    while (qh < qt) {
      const cur = queue[qh++];
      const cx = cur % W, cy = (cur - cx) / W;
      const nb = [[cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]];
      for (let k = 0; k < 4; k++) {
        const nx = nb[k][0], ny = nb[k][1];
        if (nx < 0 || nx >= W || ny < yFloor || ny >= H) continue;
        const nidx = ny * W + nx;
        if (bg[nidx] === 1) continue;
        const o = nidx * 4;
        const r = d[o], g = d[o + 1], b = d[o + 2];
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        const lum = r * 0.30 + g * 0.59 + b * 0.11;
        if (lum >= shadowLum && (mx - mn) <= shadowSat) {
          bg[nidx] = 1;
          queue[qt++] = nidx;
        }
      }
    }
  }

  // Stage 2: 2-pixel distance field from background for clean anti-aliased white-halo despill
  const dist = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) dist[i] = bg[i] === 1 ? 0 : 9;
  const maxPass = isWhite ? 1 : 2;
  for (let pass = 1; pass <= maxPass; pass++) {
    const prev = pass - 1;
    for (let y = 0; y < H; y++) {
      const row = y * W;
      for (let x = 0; x < W; x++) {
        const idx = row + x;
        if (dist[idx] !== 9) continue;
        if ((x > 0 && dist[idx - 1] === prev) || (x + 1 < W && dist[idx + 1] === prev) ||
            (y > 0 && dist[idx - W] === prev) || (y + 1 < H && dist[idx + W] === prev)) {
          dist[idx] = pass;
        }
      }
    }
  }

  // Stage 3: Apply transparency + un-premultiply white fringe + compute tight bbox
  let minX = W, maxX = -1, minY = H, maxY = -1;
  const fringeLumMin = isWhite ? 226 : 192;
  const fringeSatMax = isWhite ? 16 : 40;
  const fringeCeiling = isWhite ? 248 : 244;

  for (let y = 0; y < H; y++) {
    const row = y * W;
    for (let x = 0; x < W; x++) {
      const idx = row + x;
      const o = idx * 4;
      if (bg[idx] === 1) {
        d[o] = 0; d[o + 1] = 0; d[o + 2] = 0; d[o + 3] = 0;
        continue;
      }
      const r = d[o], g = d[o + 1], b = d[o + 2], a = d[o + 3];
      if (dist[idx] <= maxPass) {
        const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        const lum = r * 0.30 + g * 0.59 + b * 0.11;
        if (lum > fringeLumMin && (mx - mn) < fringeSatMax) {
          let af = Math.max(0, Math.min(1, (fringeCeiling - lum) / (fringeCeiling - fringeLumMin)));
          if (dist[idx] === 1) af *= 0.84;
          if (af < 0.06) {
            d[o] = 0; d[o + 1] = 0; d[o + 2] = 0; d[o + 3] = 0;
            continue;
          }
          d[o]     = Math.max(0, Math.min(255, Math.round((r - 255 * (1 - af)) / af)));
          d[o + 1] = Math.max(0, Math.min(255, Math.round((g - 255 * (1 - af)) / af)));
          d[o + 2] = Math.max(0, Math.min(255, Math.round((b - 255 * (1 - af)) / af)));
          d[o + 3] = Math.round(af * a);
        }
      }
      if (d[o + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) throw new Error('Empty cutout: ' + id);
  wctx.putImageData(imgData, 0, 0);

  // Tight crop with 3px transparent pad
  const pad = 3;
  const sx = Math.max(0, minX - pad);
  const sy = Math.max(0, minY - pad);
  const sw = Math.min(W - sx, (maxX - minX + 1) + pad * 2);
  const sh = Math.min(H - sy, (maxY - minY + 1) + pad * 2);

  const longSide = Math.max(sw, sh);
  const sc = longSide > MAX_LONG ? (MAX_LONG / longSide) : 1;
  const outW = Math.max(16, Math.round(sw * sc));
  const outH = Math.max(16, Math.round(sh * sc));

  const out = document.createElement('canvas');
  out.width = outW; out.height = outH;
  const octx = out.getContext('2d');
  octx.imageSmoothingEnabled = true;
  octx.imageSmoothingQuality = 'high';
  octx.drawImage(work, sx, sy, sw, sh, 0, 0, outW, outH);

  return { dataUrl: out.toDataURL('image/webp', QUALITY), outW, outH };
}

(async () => {
  for (const f of FILES) {
    const id = f.replace(/\.(jpe?g|png|webp)$/i, '');
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error('Load failed: ' + f));
      img.src = '/raw/' + encodeURIComponent(f);
    });
    const res = processImage(img, id);
    await fetch('/save/' + encodeURIComponent(id), {
      method: 'POST',
      headers: { 'X-Dim': res.outW + 'x' + res.outH },
      body: res.dataUrl,
    });
  }
  await fetch('/done', { method: 'POST' });
})().catch(err => fetch('/err', { method: 'POST', body: String(err && err.stack || err) }));
</script>`);
    return;
  }

  if (req.method === 'GET' && url.pathname.startsWith('/raw/')) {
    const f = path.basename(decodeURIComponent(url.pathname.slice(5)));
    const fp = path.join(RAW_DIR, f);
    if (!fs.existsSync(fp)) { res.writeHead(404); res.end(); return; }
    const ct = f.endsWith('.webp') ? 'image/webp' : f.endsWith('.png') ? 'image/png' : 'image/jpeg';
    res.writeHead(200, { 'Content-Type': ct });
    fs.createReadStream(fp).pipe(res);
    return;
  }

  if (req.method === 'POST' && url.pathname.startsWith('/save/')) {
    const id = path.basename(decodeURIComponent(url.pathname.slice(6)));
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      const dataUrl = Buffer.concat(chunks).toString('utf8');
      const m = dataUrl.match(/^data:image\/webp;base64,(.+)$/);
      if (!m) { res.writeHead(400); res.end('not webp'); return; }
      const buf = Buffer.from(m[1], 'base64');
      if (buf.subarray(0, 4).toString('ascii') !== 'RIFF' || buf.subarray(8, 12).toString('ascii') !== 'WEBP') {
        res.writeHead(400); res.end('bad magic'); return;
      }
      fs.writeFileSync(path.join(OUT_DIR, `${id}_real.webp`), buf);
      totalBytes += buf.length;
      doneCount++;
      if (doneCount % 40 === 0 || doneCount === files.length) {
        console.log(`Progress: ${doneCount}/${files.length} (${(totalBytes / 1048576).toFixed(2)} MB)`);
      }
      res.writeHead(200); res.end('ok');
    });
    return;
  }

  if (req.method === 'POST' && url.pathname === '/done') {
    res.writeHead(200); res.end('bye');
    console.log(`DONE: Converted ${doneCount}/${files.length} fish sprites -> img/sprite/fish/ (${(totalBytes / 1048576).toFixed(2)} MB total, avg ${(totalBytes / doneCount / 1024).toFixed(1)} KB/sprite)`);
    if (chromeProc) try { chromeProc.kill(); } catch (_) {}
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
    server.close(() => process.exit(doneCount === files.length ? 0 : 1));
    return;
  }

  if (req.method === 'POST' && url.pathname === '/err') {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      console.error('Browser error:', Buffer.concat(chunks).toString('utf8'));
      res.writeHead(500); res.end('err');
      if (chromeProc) try { chromeProc.kill(); } catch (_) {}
      try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
      server.close(() => process.exit(1));
    });
    return;
  }

  res.writeHead(404); res.end();
});

server.listen(0, '127.0.0.1', () => {
  const port = server.address().port;
  chromeProc = spawn(
    browserBin,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-extensions',
      `--user-data-dir=${userDataDir}`,
      `http://127.0.0.1:${port}/run`,
    ],
    { stdio: 'ignore' }
  );
  chromeProc.on('exit', () => {
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  });
});
