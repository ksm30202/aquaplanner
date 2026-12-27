// why a photo is read small but not when blown up: sizes and the fish score at 1x, 960-wide, 2000, 4032. node r540c.js <names…>
const path = require('path'), fs = require('fs'); const { chromium } = require('playwright'); const attach = require('./serve.js'); const DIR = path.join(__dirname, '..', 'evalph', 'img');
(async () => { const b = await chromium.launch(); setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 100000).unref(); const c = await b.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' }); await attach(c); const p = await c.newPage();
  await p.goto('http://sj.test/'); await p.waitForTimeout(1200); await p.evaluate(() => document.getElementById('btnHomeFind').click()); await p.waitForFunction(() => window.__SJ.findAnalyze);
  const all = fs.readdirSync(DIR).filter(f => f.endsWith('.jpg')); const want = process.argv.slice(2);
  for (const f of all.filter(f => want.some(w => f.includes(w)))) { const data = 'data:image/jpeg;base64,' + fs.readFileSync(path.join(DIR, f)).toString('base64');
    console.log(f, JSON.stringify(await p.evaluate(async (data) => { const im = new Image(); im.src = data; await im.decode(); const out = { size: [im.naturalWidth, im.naturalHeight] };
      for (const w of [0, 700, 960, 1200, 2000, 4032]) { let src = im; if (w) { const cv = document.createElement('canvas'); cv.width = w; cv.height = Math.round(w * im.naturalHeight / im.naturalWidth); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); src = cv; } const a = window.__SJ.findAnalyze(src, null, false); out['w' + w] = a.ok ? 'ok fish ' + (a.fish != null ? a.fish.toFixed(2) : '?') + ' bb ' + [a.bb.x0, a.bb.y0, a.bb.x1, a.bb.y1].map(v => v.toFixed(2)).join(',') : 'no:' + (a.why || a.reason || Object.keys(a).join(',')); }
      return out; }, data))); }
  await b.close(); })();
