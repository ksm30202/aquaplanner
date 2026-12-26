// 2D against 3D, same tank: screenshots and colour numbers of the same regions. node r524c.js <preset> [exposure] [tag]
const [, , PR = 'beginner', EXP = '', TAG = ''] = process.argv;
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 115000).unref();
  const c = await b.newContext({ viewport: { width: 900, height: 700 }, deviceScaleFactor: 1, serviceWorkers: 'block' }); await attach(c);
  const p = await c.newPage(); p.on('pageerror', e => console.log('err', e.message.slice(0, 200)));
  await p.goto('http://sj.test/?real=1'); await p.waitForTimeout(1500);
  await p.evaluate((PR) => { __SJ.applySetupPreset(PR, true); __SJ.recalcAndRenderAll(true); }, PR); await p.waitForTimeout(900);
  const box2 = await p.evaluate(() => { const cv = document.getElementById('tankCanvas') || document.querySelector('#tankWrap canvas, canvas'); cv.scrollIntoView({ block: 'center' }); const r = cv.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  await p.waitForTimeout(300);
  const f2 = `../t451/c2d_${PR}${TAG}.png`; await p.screenshot({ path: f2, clip: box2 });
  await p.evaluate(() => document.getElementById('btnView3D').click()); await p.waitForTimeout(5000);
  if (EXP) await p.evaluate((e) => { const d = window.__v3dbg || __SJ.v3dbg; }, EXP);
  const box3 = await p.evaluate(() => { const cv = document.querySelector('#view3d canvas'); const r = cv.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; });
  const f3 = `../t451/c3d_${PR}${TAG}.png`; await p.screenshot({ path: f3, clip: box3 });
  // numbers: mean colour, saturation, luminance over the whole picture and by band, measured in the page
  const fs = require('fs');
  const stat = async (file) => p.evaluate(async (b64) => { const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode(); const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const g = cv.getContext('2d'); g.drawImage(img, 0, 0); const band = (x0, y0, x1, y1) => { const d = g.getImageData(Math.round(img.width * x0), Math.round(img.height * y0), Math.round(img.width * (x1 - x0)), Math.round(img.height * (y1 - y0))).data; let r = 0, gg = 0, bl = 0, s = 0, l = 0, n = 0, dark = 0, hot = 0, green = 0, gs = 0, gl = 0; for (let i = 0; i < d.length; i += 4) { const R = d[i], G = d[i + 1], B = d[i + 2]; const mx = Math.max(R, G, B), mn = Math.min(R, G, B); const L = 0.2126 * R + 0.7152 * G + 0.0722 * B; const S = mx ? (mx - mn) / mx : 0; r += R; gg += G; bl += B; s += S; l += L; n++; if (L < 40) dark++; if (L > 235) hot++; if (G > R * 1.12 && G > B * 1.12) { green++; gs += S; gl += L; } } return { rgb: [r, gg, bl].map(v => Math.round(v / n)).join(','), sat: Math.round(s / n * 100), lum: Math.round(l / n), dark: Math.round(dark / n * 100), hot: Math.round(hot / n * 100), greenPct: Math.round(green / n * 100), greenSat: green ? Math.round(gs / green * 100) : 0, greenLum: green ? Math.round(gl / green) : 0 }; }; return { all: band(0.12, 0.12, 0.88, 0.9), water: band(0.2, 0.15, 0.8, 0.4), mid: band(0.15, 0.45, 0.85, 0.75), floor: band(0.15, 0.82, 0.85, 0.92) }; }, fs.readFileSync(file).toString('base64'));
  const a = await stat(f2), d = await stat(f3);
  for (const k of Object.keys(a)) console.log(`${PR} ${k.padEnd(5)} 2D rgb ${a[k].rgb.padEnd(11)} sat ${String(a[k].sat).padStart(2)} lum ${String(a[k].lum).padStart(3)} dark ${String(a[k].dark).padStart(2)}% green ${String(a[k].greenPct).padStart(2)}% (sat ${a[k].greenSat}, lum ${a[k].greenLum}) | 3D rgb ${d[k].rgb.padEnd(11)} sat ${String(d[k].sat).padStart(2)} lum ${String(d[k].lum).padStart(3)} dark ${String(d[k].dark).padStart(2)}% green ${String(d[k].greenPct).padStart(2)}% (sat ${d[k].greenSat}, lum ${d[k].greenLum})`);
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
