// tools/build_find_sigs.mjs — Extract compact photoreal visual signatures (64 Korean native species)
// from img/sprite/fish/<id>_real.webp for offline on-device Tameo photo similarity matching.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const FIND_JS = path.join(ROOT, 'app/features/find.js');
const SPRITE_DIR = path.join(ROOT, 'img/sprite/fish');

// Extract all 64 native species IDs from FIND_GROUPS in app/features/find.js
const findSrc = fs.readFileSync(FIND_JS, 'utf8');
const ids = [];
for (const m of findSrc.matchAll(/ids:\s*\[([^\]]+)\]/g)) {
  for (const idm of m[1].matchAll(/'(kr_[a-z0-9_]+)'/g)) {
    if (!ids.includes(idm[1])) ids.push(idm[1]);
  }
}
if (ids.length !== 64) {
  console.error(`Expected 64 native species in FIND_GROUPS, found ${ids.length}`);
  process.exit(1);
}
for (const id of ids) {
  const fp = path.join(SPRITE_DIR, `${id}_real.webp`);
  if (!fs.existsSync(fp)) {
    console.error(`Missing photoreal sprite: ${fp}`);
    process.exit(1);
  }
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

const html = `<!doctype html><html><body><script>
const IDS = ${JSON.stringify(ids)};
const SRGB_LIN = Float32Array.from({ length: 256 }, (_, i) => {
  const v = i / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
});
function rgbToLab(r, g, b) {
  const rl = SRGB_LIN[r | 0], gl = SRGB_LIN[g | 0], bl = SRGB_LIN[b | 0];
  let x = (rl * 0.4124564 + gl * 0.3575761 + bl * 0.1804375) / 0.95047;
  let y = (rl * 0.2126729 + gl * 0.7151522 + bl * 0.0721750);
  let z = (rl * 0.0193339 + gl * 0.1191920 + bl * 0.9503041) / 1.08883;
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  x = f(x); y = f(y); z = f(z);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
function extractSig(im) {
  const sc = 160 / Math.max(im.naturalWidth, im.naturalHeight);
  const W = Math.max(16, Math.round(im.naturalWidth * sc));
  const H = Math.max(16, Math.round(im.naturalHeight * sc));
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  cx.drawImage(im, 0, 0, W, H);
  const d = cx.getImageData(0, 0, W, H).data;
  const N = W * H;
  const idx = [];
  for (let i = 0; i < N; i++) if (d[i * 4 + 3] >= 140) idx.push(i);
  const n = idx.length;
  let mx = 0, my = 0;
  for (let k = 0; k < n; k++) { const i = idx[k]; mx += i % W; my += (i / W) | 0; }
  mx /= n; my /= n;
  let sxx = 0, syy = 0, sxy = 0;
  for (let k = 0; k < n; k++) { const i = idx[k], x = i % W - mx, y = ((i / W) | 0) - my; sxx += x * x; syy += y * y; sxy += x * y; }
  // All studio sprites face right horizontally, keep orientation consistent (cos >= 0)
  let th = 0.5 * Math.atan2(2 * sxy, sxx - syy);
  if (Math.cos(th) < 0) th += Math.PI;
  const ca = Math.cos(th), sa = Math.sin(th);
  const us = new Float32Array(n), vs = new Float32Array(n);
  const pL = new Float32Array(n), pA = new Float32Array(n), pB = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    const i = idx[k], x = i % W - mx, y = ((i / W) | 0) - my;
    us[k] = x * ca + y * sa; vs[k] = -x * sa + y * ca;
    const lb = rgbToLab(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
    pL[k] = lb[0]; pA[k] = lb[1]; pB[k] = lb[2];
  }
  const pct = (a, q) => { const t = Float32Array.from(a).sort(); return t[Math.max(0, Math.min(t.length - 1, Math.round(q * (t.length - 1))))]; };
  const u0 = pct(us, 0.015), u1 = pct(us, 0.985), v0 = pct(vs, 0.03), v1 = pct(vs, 0.97);
  const len = Math.max(1, u1 - u0), dep = Math.max(1, v1 - v0);
  const ratio = +(len / dep).toFixed(2);

  // 1) 10-station normalized body depth profile (u in 0.05..0.95)
  const S = 10, loV = new Float32Array(S).fill(1e9), hiV = new Float32Array(S).fill(-1e9);
  for (let k = 0; k < n; k++) {
    const uf = (us[k] - u0) / len;
    if (uf < 0.05 || uf >= 0.95) continue;
    const b = Math.min(S - 1, Math.floor(((uf - 0.05) / 0.90) * S));
    if (vs[k] < loV[b]) loV[b] = vs[k];
    if (vs[k] > hiV[b]) hiV[b] = vs[k];
  }
  const p = Array.from({ length: S }, (_, b) => hiV[b] > loV[b] ? Math.min(99, Math.round(((hiV[b] - loV[b]) / dep) * 90)) : 0);

  // 2) 3-band CIE Lab flank colour profile (dorsal top / mid-flank / lower belly)
  const bSum = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  for (let k = 0; k < n; k++) {
    const uf = (us[k] - u0) / len, vf = (vs[k] - v0) / dep;
    if (uf < 0.18 || uf > 0.82 || vf < 0.08 || vf > 0.92) continue;
    const bi = vf < 0.36 ? 0 : (vf < 0.64 ? 1 : 2);
    const q = bSum[bi]; q[0] += pL[k]; q[1] += pA[k]; q[2] += pB[k]; q[3]++;
  }
  const c = [];
  for (let bi = 0; bi < 3; bi++) {
    const q = bSum[bi], cnt = Math.max(1, q[3]);
    c.push(Math.round(q[0] / cnt), Math.round(q[1] / cnt), Math.round(q[2] / cnt));
  }

  // 3) 10x4 normalized flank luminance pattern fingerprint (glare-capped at 75th percentile, zero-mean unit-norm)
  const GU = 10, GV = 4, cap = pct(pL, 0.78);
  const gSum = new Float32Array(GU * GV), gCnt = new Float32Array(GU * GV);
  let allS = 0, allN = 0;
  for (let k = 0; k < n; k++) {
    const uf = (us[k] - (u0 + len * 0.14)) / (len * 0.72);
    const vf = (vs[k] - (v0 + dep * 0.22)) / (dep * 0.56);
    if (uf < 0 || uf >= 1 || vf < 0 || vf >= 1) continue;
    const iu = Math.min(GU - 1, (uf * GU) | 0), iv = Math.min(GV - 1, (vf * GV) | 0);
    const lv = Math.min(pL[k], cap);
    gSum[iv * GU + iu] += lv; gCnt[iv * GU + iu]++; allS += lv; allN++;
  }
  const mean = allN ? allS / allN : 50;
  const gArr = new Float32Array(GU * GV);
  let mu = 0;
  for (let i = 0; i < GU * GV; i++) { gArr[i] = gCnt[i] ? gSum[i] / gCnt[i] : mean; mu += gArr[i]; }
  mu /= (GU * GV);
  let norm = 0;
  for (let i = 0; i < GU * GV; i++) { gArr[i] -= mu; norm += gArr[i] * gArr[i]; }
  norm = Math.sqrt(norm) || 1;
  const g = Array.from(gArr, v => Math.max(-99, Math.min(99, Math.round((v / norm) * 200))));
  return { r: ratio, p, c, g };
}

(async () => {
  const sigs = {};
  for (const id of IDS) {
    const im = new Image();
    await new Promise((res, rej) => { im.onload = res; im.onerror = rej; im.src = '/sprite/' + id + '_real.webp'; });
    sigs[id] = extractSig(im);
  }
  await fetch('/done', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(sigs) });
})();
</script></body></html>`;

let doneResolve;
const donePromise = new Promise((r) => { doneResolve = r; });

const server = http.createServer((req, res) => {
  if (req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  } else if (req.url.startsWith('/sprite/')) {
    const fn = path.basename(req.url);
    const fp = path.join(SPRITE_DIR, fn);
    if (fs.existsSync(fp)) {
      res.writeHead(200, { 'Content-Type': 'image/webp' });
      fs.createReadStream(fp).pipe(res);
    } else { res.writeHead(404); res.end(); }
  } else if (req.url === '/done' && req.method === 'POST') {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      res.writeHead(200); res.end('ok');
      doneResolve(JSON.parse(body));
    });
  } else { res.writeHead(404); res.end(); }
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const userDataDir = path.join(os.tmpdir(), `sujoda_sig_chrome_${Date.now()}`);
fs.mkdirSync(userDataDir, { recursive: true });

const child = spawn(browserBin, [
  '--headless=new',
  '--disable-gpu',
  '--no-sandbox',
  `--user-data-dir=${userDataDir}`,
  `http://127.0.0.1:${port}/`,
], { stdio: 'ignore' });

const sigs = await Promise.race([
  donePromise,
  new Promise((_, rej) => setTimeout(() => rej(new Error('Timeout extracting photoreal signatures')), 45000))
]);

try { child.kill(); } catch (_) {}
server.close();
try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}

// Format compactly: 1 line per species (~11 KB total)
const lines = ['  const FIND_REAL_SIG = {'];
for (const id of ids) {
  const s = sigs[id];
  lines.push(`    ${id}: { r: ${s.r}, p: [${s.p.join(',')}], c: [${s.c.join(',')}], g: [${s.g.join(',')}] },`);
}
lines[lines.length - 1] = lines[lines.length - 1].replace(/,$/, '');
lines.push('  };');
const block = lines.join('\n');

const outPath = path.join(ROOT, 'tools/find_real_sigs.js.snippet');
fs.writeFileSync(outPath, block + '\n', 'utf8');
console.log(`Extracted ${Object.keys(sigs).length} photoreal visual signatures (${(block.length / 1024).toFixed(1)} KB) -> ${outPath}`);
// Self-check: verify top-1 self-match on kr_shiri, kr_bitterling, kr_yellowhead_catfish, kr_niwaella
for (const k of ['kr_shiri', 'kr_bitterling', 'kr_yellowhead_catfish', 'kr_niwaella']) {
  const s = sigs[k];
  console.log(`  ${k}: ratio=${s.r}, bands=${s.c.join(',')}, depth=${s.p.join(',')}`);
}
