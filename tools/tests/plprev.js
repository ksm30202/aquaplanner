// preview: plants as in the guide image (250×230 box) and small as in a phone tank, one sheet
const { chromium } = require('playwright'); const fs = require('fs'); const [S, site, idsJ, out] = process.argv.slice(2); const ids = JSON.parse(idsJ);
(async () => { const b = await chromium.launch(); const p = await b.newPage(); await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + site + '/index.html?lang=ko'); await p.waitForFunction(() => typeof __dpi === 'function');
  const url = await p.evaluate((ids) => { const cw = 300, ch = 300, cols = Math.min(ids.length, 5), c = document.createElement('canvas'); c.width = cols * cw; c.height = Math.ceil(ids.length / cols) * ch; const x = c.getContext('2d');
    ids.forEach((id, i) => { const ox = (i % cols) * cw, oy = Math.floor(i / cols) * ch; const g = x.createLinearGradient(0, oy, 0, oy + 230); g.addColorStop(0, 'rgb(17,57,92)'); g.addColorStop(1, 'rgb(5,26,45)'); x.fillStyle = g; x.fillRect(ox, oy, cw, ch);
      x.fillStyle = 'rgb(59,43,30)'; x.fillRect(ox, oy + 230, cw, 6); const w = 250 * 0.8, h = 230 * 0.8; x.save(); x.translate(ox + cw / 2, oy + 230 - 0.46 * h); __dpi(x, id, w, h, id, 0); x.restore();
      x.save(); x.translate(ox + 60, oy + 270); __dpi(x, id, 60, 40, id, 0); x.restore(); x.fillStyle = '#fff'; x.font = '12px sans-serif'; x.fillText(id, ox + 120, oy + 290); });
    return c.toDataURL('image/png'); }, ids);
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await b.close(); })();
