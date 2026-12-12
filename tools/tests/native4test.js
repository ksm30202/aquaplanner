// r257: 갈겨니 / 참갈겨니 / 돌고기 / 줄몰개 no longer share one drawing: each has its own pattern, shape and colours
const { chromium } = require('playwright'); const S = process.argv[2]; const fs = require('fs');
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n + ' ' + (x || '')); } };
const IDS = ['kr_dark_chub', 'kr_korean_chub', 'kr_gudgeon', 'kr_striped_gudgeon'];
(async () => { const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1200);
  const r = await p.evaluate((ids) => ids.map(id => { const sp = SPECIES.find(s => s.id === id); const c = document.createElement('canvas'); c.width = 400; c.height = 220; const x = c.getContext('2d'); x.fillStyle = '#1b4f78'; x.fillRect(0, 0, 400, 220); x.save(); x.translate(200, 110); window.__dfi(x, sp, 320, 180, 0); x.restore();
    const d = x.getImageData(0, 0, 400, 220).data; const g = []; for (let gy = 0; gy < 11; gy++) for (let gx = 0; gx < 20; gx++) { let s = [0, 0, 0]; for (let yy = 0; yy < 20; yy++) for (let xx = 0; xx < 20; xx++) { const i = ((gy * 20 + yy) * 400 + gx * 20 + xx) * 4; s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; } g.push(s.map(v => v / 400)); }
    return { id, grid: g }; }), IDS);
  const dist = (a, b) => a.grid.reduce((t, v, i) => t + Math.hypot(v[0] - b.grid[i][0], v[1] - b.grid[i][1], v[2] - b.grid[i][2]), 0) / a.grid.length;
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) { const d = dist(r[i], r[j]); ok(`${IDS[i]} and ${IDS[j]} are drawn clearly differently (${d.toFixed(1)})`, d > 6, d.toFixed(2)); }
  const src = fs.readFileSync(S + '/sitec/site3/index.html', 'utf8');
  ok('each of the four has its own pattern', ['dchub', 'kchub', 'pungtungia', 'strigatus'].every(k => src.includes(`case '${k}'`)) && /kr_dark_chub: \{ pat: 'dchub'/.test(src) && /kr_gudgeon: \{ pat: 'pungtungia'/.test(src) && /kr_striped_gudgeon: \{ pat: 'strigatus'/.test(src));
  ok('no page errors', !errs.length, errs.join('|')); await b.close(); console.log(`native4test pass=${pass} fail=${fail}`); })();
