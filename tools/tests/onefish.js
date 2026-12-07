// node onefish.js $S out.png id [id…]  — draws species illustrations large for a look
const { chromium } = require('playwright'); const [S, out, ...ids] = process.argv.slice(2);
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 520, height: 20 + 300 * ids.length }, deviceScaleFactor: 1 }); await p.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1200);
  await p.evaluate((ids) => { document.body.innerHTML = ''; document.body.style.background = '#123a5c'; for (const id of ids) { const c = document.createElement('canvas'); c.width = 500; c.height = 290; c.style.display = 'block'; document.body.appendChild(c); const x = c.getContext('2d'); x.fillStyle = '#1b4f78'; x.fillRect(0, 0, 500, 290); x.save(); x.translate(250, 145); window.__dfi(x, SPECIES.find(s => s.id === id), 400, 240, 0); x.restore(); } }, ids);
  await p.screenshot({ path: out, fullPage: true }); await b.close(); })();
