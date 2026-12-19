// tools/polish_real_sprites.mjs — Batch edge-dust cleanup, white-halo color decontamination (defringe),
// transparent-margin color dilation, and interior-only unsharp mask for all transparent photoreal WebP sprites.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const SPRITE_ROOT = path.join(ROOT, 'img/sprite');
const QUALITY = Number(process.argv[2]) || 0.93;

// Skip opaque rectangular backgrounds / substrates and 5-layer stacked sprites
const SKIP_TOP = new Set([
  'bg_water_real.webp',
  'tr_guppy_m_fins.webp',
  'tr_guppy_f_fins.webp',
  'tr_otocinclus_fins.webp',
]);

// Species with genuinely bright white outer fins/bodies: use conservative defringe luminance threshold
const WHITE_SENSITIVE = new Set([
  'tr_guppy_platinum_real.webp',
  'tr_dalmatian_molly_real.webp',
  'tr_cory_albino_real.webp',
  'ax_leucistic_real.webp',
  'tr_ryukin_real.webp',
  'tr_ranchu_real.webp',
  'tr_goldfish_real.webp',
  'tr_guppy_koi_real.webp',
  'sh_crs_real.webp',
  'tr_glass_catfish_real.webp',
  'tr_xray_real.webp',
  'sh_amano_real.webp',
  'sh_pinocchio_real.webp',
  'sh_kr_palaemon_real.webp',
  'sh_kr_shrimp_real.webp',
  'sh_blue_bolt_real.webp',
  'tr_cory_hastatus_real.webp',
  'st_white_real.webp',
]);

const targets = [];
for (const fn of fs.readdirSync(SPRITE_ROOT).sort()) {
  if (!fn.endsWith('.webp') || SKIP_TOP.has(fn) || fn.startsWith('sub_')) continue;
  const full = path.join(SPRITE_ROOT, fn);
  if (fs.statSync(full).isFile()) targets.push(`img/sprite/${fn}`);
}
const fishDir = path.join(SPRITE_ROOT, 'fish');
if (fs.existsSync(fishDir)) {
  for (const fn of fs.readdirSync(fishDir).sort()) {
    if (fn.endsWith('_real.webp')) targets.push(`img/sprite/fish/${fn}`);
  }
}

console.log(`Polishing ${targets.length} photoreal transparent WebP sprites (quality=${QUALITY})...`);

const chromeCandidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
];
const browserBin = chromeCandidates.find((p) => fs.existsSync(p));
if (!browserBin) { console.error('No Chrome/Edge binary found.'); process.exit(1); }

const html = `<!doctype html><html><body><script>
const TARGETS = ${JSON.stringify(targets)};
const WHITE_SENSITIVE = new Set(${JSON.stringify([...WHITE_SENSITIVE])});
const QUALITY = ${QUALITY};

function polishImage(im, relPath) {
  const fn = relPath.split('/').pop();
  const isWhite = WHITE_SENSITIVE.has(fn);
  const isFish = relPath.includes('/fish/');
  const W = im.naturalWidth, H = im.naturalHeight, N = W * H;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(im, 0, 0);
  const imgData = ctx.getImageData(0, 0, W, H);
  const d = imgData.data;

  // 1) Wipe faint alpha mosquito dust (<22) and compute solid/edge classification
  let dustCleared = 0, halosFixed = 0;
  for (let i = 0; i < N; i++) {
    const a = d[i * 4 + 3];
    if (a > 0 && a < 22) {
      d[i * 4] = 0; d[i * 4 + 1] = 0; d[i * 4 + 2] = 0; d[i * 4 + 3] = 0;
      dustCleared++;
    }
  }

  // 2) Remove isolated micro-speck islands (<= 5px disconnected floating noise)
  const seen = new Uint8Array(N), st = new Int32Array(N), comp = new Int32Array(N);
  for (let i0 = 0; i0 < N; i0++) {
    if (seen[i0] || d[i0 * 4 + 3] === 0) continue;
    let sp = 0, cn = 0;
    st[sp++] = i0; seen[i0] = 1;
    while (sp) {
      const i = st[--sp]; comp[cn++] = i;
      const x = i % W, y = (i / W) | 0;
      if (x > 0 && !seen[i - 1] && d[(i - 1) * 4 + 3] > 0) { seen[i - 1] = 1; st[sp++] = i - 1; }
      if (x + 1 < W && !seen[i + 1] && d[(i + 1) * 4 + 3] > 0) { seen[i + 1] = 1; st[sp++] = i + 1; }
      if (y > 0 && !seen[i - W] && d[(i - W) * 4 + 3] > 0) { seen[i - W] = 1; st[sp++] = i - W; }
      if (y + 1 < H && !seen[i + W] && d[(i + W) * 4 + 3] > 0) { seen[i + W] = 1; st[sp++] = i + W; }
    }
    if (cn <= 5) {
      for (let k = 0; k < cn; k++) {
        const o = comp[k] * 4;
        d[o] = 0; d[o + 1] = 0; d[o + 2] = 0; d[o + 3] = 0;
      }
      dustCleared += cn;
    }
  }

  // 3) Distance field from transparent pixels (0 = transparent, 1..3 = outer rim)
  const dist = new Uint8Array(N).fill(9);
  for (let i = 0; i < N; i++) if (d[i * 4 + 3] === 0) dist[i] = 0;
  for (let pass = 1; pass <= 3; pass++) {
    const prev = pass - 1;
    for (let y = 0; y < H; y++) {
      const row = y * W;
      for (let x = 0; x < W; x++) {
        const i = row + x;
        if (dist[i] !== 9) continue;
        if ((x > 0 && dist[i - 1] === prev) || (x + 1 < W && dist[i + 1] === prev) ||
            (y > 0 && dist[i - W] === prev) || (y + 1 < H && dist[i + W] === prev)) {
          dist[i] = pass;
        }
      }
    }
  }

  // 4) Edge color decontamination (Photoshop-style Defringe): replace white/gray cutout halos on perimeter pixels
  // with nearest interior opaque colour while preserving smooth anti-aliased alpha
  const orig = new Uint8ClampedArray(d);
  const satMax = isWhite ? 18 : 48;
  const lumDelta = isWhite ? 32 : 16;
  const rimMax = isWhite ? 1 : 2;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x, o = i * 4, a = orig[o + 3];
      if (a === 0 || (dist[i] > rimMax && a >= 235)) continue;
      const r = orig[o], g = orig[o + 1], b = orig[o + 2];
      const lum = r * 0.30 + g * 0.59 + b * 0.11;
      const sat = Math.max(r, g, b) - Math.min(r, g, b);
      // Sample nearby solid interior pixels (alpha >= 230, dist >= 2)
      let sr = 0, sg = 0, sb = 0, sw = 0;
      for (let dy = -2; dy <= 2; dy++) {
        const ny = y + dy; if (ny < 0 || ny >= H) continue;
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx; if (nx < 0 || nx >= W) continue;
          const ni = ny * W + nx, no = ni * 4;
          if (orig[no + 3] >= 230 && dist[ni] >= 2) {
            const wgt = 1 / (dx * dx + dy * dy + 0.5);
            sr += orig[no] * wgt; sg += orig[no + 1] * wgt; sb += orig[no + 2] * wgt; sw += wgt;
          }
        }
      }
      if (!sw) continue;
      const ir = sr / sw, ig = sg / sw, ib = sb / sw;
      const iLum = ir * 0.30 + ig * 0.59 + ib * 0.11;
      // If perimeter pixel is contaminated with bright studio white/gray fringe, decontaminate RGB cleanly
      if (sat <= satMax && lum > iLum + lumDelta && lum > (isWhite ? 210 : 135)) {
        const blend = a < 210 ? 0.92 : 0.72;
        d[o]     = Math.round(r * (1 - blend) + ir * blend);
        d[o + 1] = Math.round(g * (1 - blend) + ig * blend);
        d[o + 2] = Math.round(b * (1 - blend) + ib * blend);
        // Slightly tighten very faint outer fringe alpha to remove fuzzy glow without jaggedness
        if (dist[i] === 1 && a < 180) d[o + 3] = Math.round(a * 0.78);
        halosFixed++;
      } else if (dist[i] === 1 && a < 140 && lum > 170 && sat < 35 && !isWhite) {
        d[o]     = Math.round(ir);
        d[o + 1] = Math.round(ig);
        d[o + 2] = Math.round(ib);
        d[o + 3] = Math.round(a * 0.72);
        halosFixed++;
      }
    }
  }

  // 5) Interior-only gentle Unsharp Mask (sharpens scales, fin rays, leaf veins, stone grain with ZERO edge halo)
  const postDefringe = new Uint8ClampedArray(d);
  const sharpAmt = isFish ? 0.40 : 0.34;
  const sharpThr = 5;
  for (let y = 1; y < H - 1; y++) {
    const row = y * W;
    for (let x = 1; x < W - 1; x++) {
      const i = row + x;
      if (dist[i] < 2 || postDefringe[i * 4 + 3] < 240) continue;
      // Verify all 4 cardinal neighbours are opaque so sharpening never crosses alpha boundary
      if (postDefringe[(i - 1) * 4 + 3] < 235 || postDefringe[(i + 1) * 4 + 3] < 235 ||
          postDefringe[(i - W) * 4 + 3] < 235 || postDefringe[(i + W) * 4 + 3] < 235) continue;
      const o = i * 4;
      for (let ch = 0; ch < 3; ch++) {
        const c = postDefringe[o + ch];
        const blur = (
          postDefringe[(i - W - 1) * 4 + ch] + 2 * postDefringe[(i - W) * 4 + ch] + postDefringe[(i - W + 1) * 4 + ch] +
          2 * postDefringe[(i - 1) * 4 + ch] + 4 * c + 2 * postDefringe[(i + 1) * 4 + ch] +
          postDefringe[(i + W - 1) * 4 + ch] + 2 * postDefringe[(i + W) * 4 + ch] + postDefringe[(i + W + 1) * 4 + ch]
        ) * 0.0625;
        const diff = c - blur;
        if (Math.abs(diff) > sharpThr) {
          d[o + ch] = Math.max(0, Math.min(255, Math.round(c + diff * sharpAmt)));
        }
      }
    }
  }

  // 6) Color-dilate 1px transparent margin from nearest edge RGB (with alpha=0) to prevent bilinear/WebP black/white edge bleed
  const finalSrc = new Uint8ClampedArray(d);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (finalSrc[i * 4 + 3] !== 0) continue;
      let sr = 0, sg = 0, sb = 0, cnt = 0;
      for (let dy = -1; dy <= 1; dy++) {
        const ny = y + dy; if (ny < 0 || ny >= H) continue;
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx; if (nx < 0 || nx >= W) continue;
          const no = (ny * W + nx) * 4;
          if (finalSrc[no + 3] >= 40) { sr += finalSrc[no]; sg += finalSrc[no + 1]; sb += finalSrc[no + 2]; cnt++; }
        }
      }
      if (cnt > 0) {
        const o = i * 4;
        d[o] = Math.round(sr / cnt); d[o + 1] = Math.round(sg / cnt); d[o + 2] = Math.round(sb / cnt); d[o + 3] = 0;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  return { dataUrl: cv.toDataURL('image/webp', QUALITY), dustCleared, halosFixed };
}

(async () => {
  let totalDust = 0, totalHalos = 0;
  for (let idx = 0; idx < TARGETS.length; idx++) {
    const rel = TARGETS[idx];
    const im = new Image();
    await new Promise((res, rej) => { im.onload = res; im.onerror = () => rej(new Error('load ' + rel)); im.src = '/file/' + rel; });
    const out = polishImage(im, rel);
    totalDust += out.dustCleared;
    totalHalos += out.halosFixed;
    await fetch('/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rel, dataUrl: out.dataUrl, idx: idx + 1, total: TARGETS.length })
    });
  }
  await fetch('/done', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ count: TARGETS.length, totalDust, totalHalos }) });
})();
</script></body></html>`;

let doneResolve;
const donePromise = new Promise((r) => { doneResolve = r; });

const server = http.createServer((req, res) => {
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } else if (req.url.startsWith('/file/')) {
    const fp = path.join(ROOT, req.url.slice(6));
    if (fs.existsSync(fp)) { res.writeHead(200, { 'Content-Type': 'image/webp' }); fs.createReadStream(fp).pipe(res); }
    else { res.writeHead(404); res.end(); }
  } else if (req.url === '/save' && req.method === 'POST') {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      const { rel, dataUrl, idx, total } = JSON.parse(body);
      const buf = Buffer.from(dataUrl.split(',')[1], 'base64');
      fs.writeFileSync(path.join(ROOT, rel), buf);
      if (idx % 25 === 0 || idx === total) process.stdout.write(`\rPolished ${idx}/${total}...`);
      res.writeHead(200); res.end('ok');
    });
  } else if (req.url === '/done' && req.method === 'POST') {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => { res.writeHead(200); res.end('ok'); doneResolve(JSON.parse(body)); });
  } else { res.writeHead(404); res.end(); }
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const userDataDir = path.join(os.tmpdir(), `sujoda_polish_${Date.now()}`);
fs.mkdirSync(userDataDir, { recursive: true });

const child = spawn(browserBin, [
  '--headless=new', '--disable-gpu', '--no-sandbox',
  `--user-data-dir=${userDataDir}`,
  `http://127.0.0.1:${port}/`,
], { stdio: 'ignore' });

const summary = await Promise.race([
  donePromise,
  new Promise((_, rej) => setTimeout(() => rej(new Error('Timeout polishing sprites')), 180000))
]);

try { child.kill(); } catch (_) {}
server.close();
try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}

console.log(`\nDone! Polished ${summary.count} sprites — cleared ${summary.totalDust.toLocaleString()} dust px, decontaminated ${summary.totalHalos.toLocaleString()} halo px.`);
process.exit(0);
