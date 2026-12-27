const fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const attach = require('./serve.js'); const DIR = path.join(__dirname, '..', 'evalph');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 420, height: 800 }, serviceWorkers: 'block' }); await attach(c); const p = await c.newPage();
  await p.goto('http://sj.test/'); await p.waitForTimeout(1200); await p.evaluate(() => document.getElementById('btnHomeFind').click()); await p.waitForFunction(() => window.__SJ.findAnalyze);
  let n = 0; for (const f of process.argv.slice(2)) { await p.setInputFiles('#findFile', path.join(DIR, 'img', f)); await p.waitForTimeout(1600);
    const r = await p.evaluate(async () => { const im = document.getElementById('findImg'); const a = window.__SJ.findAnalyze(im, null, false); document.getElementById('findCrop').scrollIntoView({ block: 'center' }); return { bb: a.bb, wider: a.wider, fit: a.fit, ol: a.ol && a.ol.slice(0, 8) }; }); console.log(f, JSON.stringify(r));
    await (await p.$('#findCrop')).screenshot({ path: path.join(DIR, 'ol_' + (n++) + '.png') }); }
  await b.close(); })();
