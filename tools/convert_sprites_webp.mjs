// tools/convert_sprites_webp.mjs — Batch convert transparent PNG sprites in img/sprite/ to WebP via headless Chrome/Edge Canvas
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const SPRITE_DIR = path.resolve(ROOT, process.argv[2] || 'img/sprite');
const QUALITY = Number(process.argv[3]) || 0.80;

const pngs = fs.readdirSync(SPRITE_DIR).filter(f => f.endsWith('.png')).sort();
if (!pngs.length) {
  console.log('No PNG sprites to convert.');
  process.exit(0);
}

const chromeCandidates = [
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe'
];
const browserBin = chromeCandidates.find(p => fs.existsSync(p));
if (!browserBin) {
  console.error('No Chrome/Edge binary found for WebP encoding.');
  process.exit(1);
}

let beforeBytes = 0, afterBytes = 0, doneCount = 0;
let chromeProc = null;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  if (req.method === 'GET' && url.pathname === '/convert') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`<!DOCTYPE html><meta charset="utf-8"><script>
      const files = ${JSON.stringify(pngs)};
      const q = ${QUALITY};
      (async () => {
        for (const f of files) {
          const img = new Image();
          await new Promise((resolve, reject) => {
            img.onload = resolve;
            img.onerror = reject;
            img.src = '/png/' + encodeURIComponent(f);
          });
          const c = document.createElement('canvas');
          c.width = img.naturalWidth;
          c.height = img.naturalHeight;
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0);
          const dataUrl = c.toDataURL('image/webp', q);
          await fetch('/save/' + encodeURIComponent(f), { method: 'POST', body: dataUrl });
        }
        await fetch('/done', { method: 'POST' });
      })().catch(err => fetch('/err', { method: 'POST', body: String(err) }));
    </script>`);
    return;
  }
  if (req.method === 'GET' && url.pathname.startsWith('/png/')) {
    const f = decodeURIComponent(url.pathname.slice(5));
    const fp = path.join(SPRITE_DIR, path.basename(f));
    if (!fs.existsSync(fp)) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'Content-Type': 'image/png' });
    fs.createReadStream(fp).pipe(res);
    return;
  }
  if (req.method === 'POST' && url.pathname.startsWith('/save/')) {
    const f = path.basename(decodeURIComponent(url.pathname.slice(6)));
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => {
      const dataUrl = Buffer.concat(chunks).toString('utf8');
      const m = dataUrl.match(/^data:image\/webp;base64,(.+)$/);
      if (!m) { res.writeHead(400); res.end('not webp'); return; }
      const buf = Buffer.from(m[1], 'base64');
      if (buf.subarray(0, 4).toString('ascii') !== 'RIFF' || buf.subarray(8, 12).toString('ascii') !== 'WEBP') {
        res.writeHead(400); res.end('bad magic'); return;
      }
      const inPath = path.join(SPRITE_DIR, f);
      const outPath = path.join(SPRITE_DIR, f.replace(/\.png$/i, '.webp'));
      beforeBytes += fs.statSync(inPath).size;
      fs.writeFileSync(outPath, buf);
      afterBytes += buf.length;
      doneCount++;
      res.writeHead(200); res.end('ok');
    });
    return;
  }
  if (req.method === 'POST' && url.pathname === '/done') {
    res.writeHead(200); res.end('bye');
    console.log(`Converted ${doneCount}/${pngs.length} sprites to WebP: ${(beforeBytes / 1048576).toFixed(2)} MB -> ${(afterBytes / 1048576).toFixed(2)} MB (-${((1 - afterBytes / beforeBytes) * 100).toFixed(1)}%)`);
    if (chromeProc) try { chromeProc.kill(); } catch (_) {}
    server.close(() => process.exit(doneCount === pngs.length ? 0 : 1));
    return;
  }
  if (req.method === 'POST' && url.pathname === '/err') {
    const chunks = [];
    req.on('data', c => chunks.push(c));
    req.on('end', () => {
      console.error('Browser error:', Buffer.concat(chunks).toString('utf8'));
      res.writeHead(500); res.end('err');
      if (chromeProc) try { chromeProc.kill(); } catch (_) {}
      server.close(() => process.exit(1));
    });
    return;
  }
  res.writeHead(404); res.end();
});

server.listen(0, '127.0.0.1', () => {
  const port = server.address().port;
  const userDataDir = path.join(ROOT, '.tmp-webp-chrome');
  chromeProc = spawn(browserBin, [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--disable-extensions',
    `--user-data-dir=${userDataDir}`,
    `http://127.0.0.1:${port}/convert`
  ], { stdio: 'ignore' });
  chromeProc.on('exit', () => {
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
  });
  setTimeout(() => {
    console.error(`Timed out after 45s (${doneCount}/${pngs.length} done)`);
    if (chromeProc) try { chromeProc.kill(); } catch (_) {}
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_) {}
    server.close(() => process.exit(1));
  }, 45000);
});
