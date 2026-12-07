// each plant drawn large by the app's own illustration routine: node plantart.js $S [outdir]
const { chromium } = require('playwright'); const fs = require('fs'); const S = process.argv[2]; const out = process.argv[3] || (S + '/plants/art');
(async () => { fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => __PL.map(pl => { const c = document.createElement('canvas'); c.width = 300; c.height = 300; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#12456e'); g.addColorStop(1, '#0a2740'); x.fillStyle = g; x.fillRect(0, 0, 300, 300);
    x.save(); x.translate(150, 150); let err = ''; try { __dpi(x, pl.id, 260, 260, pl.id, 0); } catch (e) { err = String(e); } x.restore(); return [pl.id, c.toDataURL('image/png'), err]; }));
  for (const [id, d, e] of r) { fs.writeFileSync(`${out}/${id}.png`, Buffer.from(d.split(',')[1], 'base64')); if (e) console.log(id, e); }
  console.log(r.length, errs.join('|') || 'no errors'); await b.close(); })();
