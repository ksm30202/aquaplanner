const { chromium } = require('playwright'); const fs = require('fs'); const [dir, out, ...ids] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  const imgs = ids.map(id => 'data:image/png;base64,' + fs.readFileSync(`${dir}/${id}.png`).toString('base64'));
  await p.setContent(`<body style="margin:0;background:#000;display:grid;grid-template-columns:repeat(2,1fr);gap:4px;width:1400px">${imgs.map((u, i) => `<div style="position:relative"><img src="${u}" style="width:100%"><span style="position:absolute;left:6px;top:4px;color:#fff;background:#000a;font:16px sans-serif;padding:2px 6px">${ids[i]}</span></div>`).join('')}</body>`);
  await p.setViewportSize({ width: 1400, height: 100 }); await p.screenshot({ path: out, fullPage: true }); await b.close(); })();
