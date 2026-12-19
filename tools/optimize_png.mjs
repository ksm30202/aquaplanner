#!/usr/bin/env node
// tools/optimize_png.mjs — Lossy-smart 256-color RGBA (PLTE+tRNS) PNG optimizer using only Node built-in zlib.
// Reduces 32-bit RGBA sprite PNGs by ~65–75% while preserving crisp smooth alpha edges and botanical detail.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const PNG_SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const t = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([t, data])), 0);
  return Buffer.concat([len, t, data, crcBuf]);
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return (pa <= pb && pa <= pc) ? a : (pb <= pc ? b : c);
}

function decodePngRgba(buf) {
  if (!buf.subarray(0, 8).equals(PNG_SIG)) throw new Error('Not a PNG');
  let off = 8, W = 0, H = 0, bitDepth = 0, colorType = 0;
  const idats = [];
  let plte = null, trns = null;
  while (off < buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString('ascii', off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    off += 12 + len;
    if (type === 'IHDR') {
      W = data.readUInt32BE(0);
      H = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === 'PLTE') plte = data;
    else if (type === 'tRNS') trns = data;
    else if (type === 'IDAT') idats.push(data);
    else if (type === 'IEND') break;
  }
  if (bitDepth !== 8) throw new Error(`Unsupported bitDepth ${bitDepth}`);
  const bpp = colorType === 6 ? 4 : (colorType === 2 ? 3 : (colorType === 3 ? 1 : 0));
  if (!bpp) throw new Error(`Unsupported colorType ${colorType}`);
  const raw = zlib.inflateSync(Buffer.concat(idats));
  const stride = W * bpp;
  const recon = new Uint8Array(W * H * bpp);
  let src = 0;
  for (let y = 0; y < H; y++) {
    const ft = raw[src++];
    const row = y * stride;
    for (let x = 0; x < stride; x++) {
      const val = raw[src++];
      const a = x >= bpp ? recon[row + x - bpp] : 0;
      const b = y > 0 ? recon[row - stride + x] : 0;
      const c = (x >= bpp && y > 0) ? recon[row - stride + x - bpp] : 0;
      let out = val;
      if (ft === 1) out = (val + a) & 0xff;
      else if (ft === 2) out = (val + b) & 0xff;
      else if (ft === 3) out = (val + ((a + b) >> 1)) & 0xff;
      else if (ft === 4) out = (val + paeth(a, b, c)) & 0xff;
      recon[row + x] = out;
    }
  }
  const rgba = new Uint8Array(W * H * 4);
  if (colorType === 6) {
    rgba.set(recon);
  } else if (colorType === 2) {
    for (let i = 0, j = 0; i < recon.length; i += 3, j += 4) {
      rgba[j] = recon[i]; rgba[j + 1] = recon[i + 1]; rgba[j + 2] = recon[i + 2]; rgba[j + 3] = 255;
    }
  } else if (colorType === 3) {
    for (let i = 0, j = 0; i < recon.length; i++, j += 4) {
      const idx = recon[i];
      rgba[j] = plte[idx * 3]; rgba[j + 1] = plte[idx * 3 + 1]; rgba[j + 2] = plte[idx * 3 + 2];
      rgba[j + 3] = (trns && idx < trns.length) ? trns[idx] : 255;
    }
  }
  return { W, H, rgba };
}

// 4D median-cut quantization on weighted RGBA histograms (index 0 reserved for full transparency)
function quantizeRgba(rgba, maxColors = 256) {
  const counts = new Map();
  let hasTrans = false;
  for (let i = 0; i < rgba.length; i += 4) {
    const a = rgba[i + 3];
    if (a < 8) { hasTrans = true; continue; }
    // Group into 5-bit R/G/B + 4-bit A buckets for fast accurate median-cut
    const r = rgba[i] >> 3, g = rgba[i + 1] >> 3, b = rgba[i + 2] >> 3, a4 = a >> 4;
    const key = (r << 14) | (g << 9) | (b << 4) | a4;
    let entry = counts.get(key);
    if (!entry) { entry = { r: 0, g: 0, b: 0, a: 0, n: 0 }; counts.set(key, entry); }
    entry.r += rgba[i]; entry.g += rgba[i + 1]; entry.b += rgba[i + 2]; entry.a += a; entry.n++;
  }
  const items = [];
  for (const e of counts.values()) {
    items.push({ r: e.r / e.n, g: e.g / e.n, b: e.b / e.n, a: e.a / e.n, n: e.n });
  }
  const target = hasTrans ? maxColors - 1 : maxColors;
  const boxes = items.length ? [items] : [];
  const boxRange = (box) => {
    let r0 = 255, r1 = 0, g0 = 255, g1 = 0, b0 = 255, b1 = 0, a0 = 255, a1 = 0, pop = 0;
    for (const p of box) {
      if (p.r < r0) r0 = p.r; if (p.r > r1) r1 = p.r;
      if (p.g < g0) g0 = p.g; if (p.g > g1) g1 = p.g;
      if (p.b < b0) b0 = p.b; if (p.b > b1) b1 = p.b;
      if (p.a < a0) a0 = p.a; if (p.a > a1) a1 = p.a;
      pop += p.n;
    }
    const dr = (r1 - r0) * 0.9, dg = (g1 - g0) * 1.15, db = (b1 - b0) * 0.75, da = (a1 - a0) * 1.3;
    const maxD = Math.max(dr, dg, db, da);
    const ch = maxD === da ? 'a' : (maxD === dg ? 'g' : (maxD === dr ? 'r' : 'b'));
    return { ch, score: maxD * Math.pow(pop, 0.35), maxD };
  };
  while (boxes.length < target) {
    let bestI = -1, bestScore = 0, bestCh = 'g';
    for (let i = 0; i < boxes.length; i++) {
      if (boxes[i].length < 2) continue;
      const info = boxRange(boxes[i]);
      if (info.score > bestScore && info.maxD > 2) { bestScore = info.score; bestI = i; bestCh = info.ch; }
    }
    if (bestI < 0) break;
    const box = boxes[bestI];
    box.sort((x, y) => x[bestCh] - y[bestCh]);
    const total = box.reduce((s, p) => s + p.n, 0);
    let acc = 0, split = 1;
    for (let i = 0; i < box.length - 1; i++) {
      acc += box[i].n;
      split = i + 1;
      if (acc >= total / 2) break;
    }
    boxes.splice(bestI, 1, box.slice(0, split), box.slice(split));
  }
  const palette = [];
  if (hasTrans) palette.push([0, 0, 0, 0]);
  for (const box of boxes) {
    let sr = 0, sg = 0, sb = 0, sa = 0, sn = 0;
    for (const p of box) { sr += p.r * p.n; sg += p.g * p.n; sb += p.b * p.n; sa += p.a * p.n; sn += p.n; }
    palette.push([Math.round(sr / sn), Math.round(sg / sn), Math.round(sb / sn), Math.round(sa / sn)]);
  }
  // Sort palette so translucent entries come first (makes tRNS chunk tiny!)
  const trans = palette.filter(c => c[3] < 255).sort((a, b) => a[3] - b[3]);
  const opaque = palette.filter(c => c[3] === 255);
  return [...trans, ...opaque];
}

function encodeIndexedPng(W, H, rgba, palette) {
  const nPal = palette.length;
  const palR = new Int32Array(nPal), palG = new Int32Array(nPal), palB = new Int32Array(nPal), palA = new Int32Array(nPal);
  for (let i = 0; i < nPal; i++) { palR[i] = palette[i][0]; palG[i] = palette[i][1]; palB[i] = palette[i][2]; palA[i] = palette[i][3]; }

  const cache = new Map();
  const nearest = (r, g, b, a) => {
    if (a < 8 && palA[0] === 0) return 0;
    const key = ((r >> 2) << 18) | ((g >> 2) << 12) | ((b >> 2) << 6) | (a >> 2);
    const hit = cache.get(key);
    if (hit !== undefined) return hit;
    let best = 0, bestD = 1e12;
    for (let i = (palA[0] === 0 ? 1 : 0); i < nPal; i++) {
      const dr = r - palR[i], dg = g - palG[i], db = b - palB[i], da = a - palA[i];
      const d = dr * dr * 3 + dg * dg * 5 + db * db * 2 + da * da * 8;
      if (d < bestD) { bestD = d; best = i; if (d === 0) break; }
    }
    cache.set(key, best);
    return best;
  };

  // Gentle Floyd-Steinberg dithering on opaque pixels for smooth leaf gradients
  const work = new Float32Array(rgba.length);
  for (let i = 0; i < rgba.length; i++) work[i] = rgba[i];
  const indices = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const p = (y * W + x) * 4;
      const a = Math.max(0, Math.min(255, Math.round(work[p + 3])));
      if (a < 8 && palA[0] === 0) { indices[y * W + x] = 0; continue; }
      const r = Math.max(0, Math.min(255, Math.round(work[p])));
      const g = Math.max(0, Math.min(255, Math.round(work[p + 1])));
      const b = Math.max(0, Math.min(255, Math.round(work[p + 2])));
      const idx = nearest(r, g, b, a);
      indices[y * W + x] = idx;
      if (a > 240 && palA[idx] > 240) {
        const er = (r - palR[idx]) * 0.65, eg = (g - palG[idx]) * 0.65, eb = (b - palB[idx]) * 0.65;
        const spread = (nx, ny, w) => {
          if (nx < 0 || nx >= W || ny >= H) return;
          const q = (ny * W + nx) * 4;
          if (work[q + 3] < 240) return;
          work[q] += er * w; work[q + 1] += eg * w; work[q + 2] += eb * w;
        };
        spread(x + 1, y, 7 / 16);
        spread(x - 1, y + 1, 3 / 16);
        spread(x, y + 1, 5 / 16);
        spread(x + 1, y + 1, 1 / 16);
      }
    }
  }

  // Filter rows (filter 0 is best for indexed PNGs)
  const raw = Buffer.alloc((W + 1) * H);
  for (let y = 0; y < H; y++) {
    raw[y * (W + 1)] = 0;
    raw.set(indices.subarray(y * W, (y + 1) * W), y * (W + 1) + 1);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 3; // indexed color
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  const plte = Buffer.alloc(nPal * 3);
  let lastTrans = -1;
  for (let i = 0; i < nPal; i++) {
    plte[i * 3] = palR[i]; plte[i * 3 + 1] = palG[i]; plte[i * 3 + 2] = palB[i];
    if (palA[i] < 255) lastTrans = i;
  }
  const chunks = [PNG_SIG, makeChunk('IHDR', ihdr), makeChunk('PLTE', plte)];
  if (lastTrans >= 0) {
    const trns = Buffer.alloc(lastTrans + 1);
    for (let i = 0; i <= lastTrans; i++) trns[i] = palA[i];
    chunks.push(makeChunk('tRNS', trns));
  }
  chunks.push(makeChunk('IDAT', idat), makeChunk('IEND', Buffer.alloc(0)));
  return Buffer.concat(chunks);
}

export function optimizePngFile(filePath, maxColors = 256) {
  const before = fs.readFileSync(filePath);
  const { W, H, rgba } = decodePngRgba(before);
  const pal = quantizeRgba(rgba, maxColors);
  const after = encodeIndexedPng(W, H, rgba, pal);
  if (after.length < before.length) {
    fs.writeFileSync(filePath, after);
    return { before: before.length, after: after.length, saved: before.length - after.length, W, H, colors: pal.length };
  }
  return { before: before.length, after: before.length, saved: 0, W, H, colors: pal.length };
}

if (process.argv[1] && path.resolve(process.argv[1]).endsWith('optimize_png.mjs')) {
  const targets = process.argv.slice(2);
  if (!targets.length) { console.error('Usage: node tools/optimize_png.mjs <file-or-dir> [...]'); process.exit(1); }
  const files = [];
  for (const t of targets) {
    const st = fs.statSync(t);
    if (st.isDirectory()) {
      for (const f of fs.readdirSync(t)) if (f.endsWith('.png')) files.push(path.join(t, f));
    } else if (t.endsWith('.png')) files.push(t);
  }
  let totB = 0, totA = 0;
  for (const f of files) {
    const r = optimizePngFile(f);
    totB += r.before; totA += r.after;
    const pct = ((1 - r.after / r.before) * 100).toFixed(1);
    console.log(`${path.basename(f).padEnd(28)} ${(r.before / 1024).toFixed(1).padStart(6)} KB -> ${(r.after / 1024).toFixed(1).padStart(6)} KB (-${pct}%)`);
  }
  console.log(`TOTAL (${files.length} PNGs): ${(totB / 1024).toFixed(1)} KB -> ${(totA / 1024).toFixed(1)} KB (-${((1 - totA / Math.max(1, totB)) * 100).toFixed(1)}%)`);
}
