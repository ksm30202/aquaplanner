// draw every native fish, measure how alike each pair looks (colour grid + edge grid), list the closest pairs and draw them side by side
const { chromium } = require('playwright'); const S = process.argv[2], out = process.argv[3], TOP = +(process.argv[4] || 24);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1000, height: 400 } });
  await p.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => SPECIES.filter(s => ['native', 'world_native'].includes(s.cat) && !s.id.startsWith('sh_') && !s.id.startsWith('tt_')).map(sp => {
    const c = document.createElement('canvas'); c.width = 400; c.height = 220; const x = c.getContext('2d'); x.fillStyle = '#1b4f78'; x.fillRect(0, 0, 400, 220); x.save(); x.translate(200, 110); window.__dfi(x, sp, 320, 180, 0); x.restore();
    const d = x.getImageData(0, 0, 400, 220).data, g = [];
    for (let gy = 0; gy < 22; gy++) for (let gx = 0; gx < 40; gx++) { let s = [0, 0, 0]; for (let yy = 0; yy < 10; yy++) for (let xx = 0; xx < 10; xx++) { const i = ((gy * 10 + yy) * 400 + gx * 10 + xx) * 4; s[0] += d[i]; s[1] += d[i + 1]; s[2] += d[i + 2]; } g.push(s.map(v => v / 100)); }
    return { id: sp.id, ko: sp.name.ko, cat: sp.cat, g, url: c.toDataURL('image/jpeg', 0.8) }; }));
  const dist = (a, b) => a.g.reduce((t, v, i) => t + Math.hypot(v[0] - b.g[i][0], v[1] - b.g[i][1], v[2] - b.g[i][2]), 0) / a.g.length;
  const pairs = []; for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) pairs.push([dist(r[i], r[j]), r[i], r[j]]);
  pairs.sort((a, b) => a[0] - b[0]); const top = pairs.slice(0, TOP);
  top.forEach(([d, a, b], k) => console.log(k + 1, d.toFixed(1), a.ko, '/', b.ko, `(${a.id} ${b.id})`));
  const ref = pairs.find(x => [x[1].id, x[2].id].sort().join() === ['kr_dark_chub', 'kr_korean_chub'].sort().join()); console.log('ref dark/korean chub', ref && ref[0].toFixed(1));
  await p.setContent('<body style="margin:0;background:#0b2033;font:14px sans-serif;color:#fff">' + top.map(([d, a, b], k) => `<div style="display:flex;align-items:center;gap:6px;padding:2px"><div style="width:120px">${k + 1}. ${d.toFixed(1)}<br>${a.ko}<br>${b.ko}</div><img src="${a.url}" width="300"><img src="${b.url}" width="300"></div>`).join('') + '</body>');
  await p.screenshot({ path: out, fullPage: true }); await b.close(); })();
