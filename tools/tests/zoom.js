// big renders of chosen species.  node zoom.js $S out.png id1 id2 ...   (cols 3, 430x290 each)
const { chromium } = require('playwright'); const fs = require('fs');
const S = process.argv[2], out = process.argv[3], ids = process.argv.slice(4);
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1200);
  const url = await p.evaluate((ids) => {
    const cols = Math.min(3, ids.length), cw = 430, ch = 290, rows = Math.ceil(ids.length / cols);
    const c = document.createElement('canvas'); c.width = cols * cw; c.height = rows * ch; const x = c.getContext('2d'); x.fillStyle = '#dfe9ee'; x.fillRect(0, 0, c.width, c.height);
    ids.forEach((id, i) => { const sp = __SP.find(s => s.id === id); if (!sp) return; const ox = (i % cols) * cw, oy = Math.floor(i / cols) * ch;
      x.save(); x.translate(ox + cw / 2, oy + 130); try { __dfi(x, sp, 380, 230, 0); } catch (e) { x.fillText(String(e), 0, 0); } x.restore();
      x.fillStyle = '#111'; x.font = 'bold 15px sans-serif'; x.textAlign = 'center'; x.fillText(`${sp.name.ko} (${id})`, ox + cw / 2, oy + 278); });
    return c.toDataURL('image/png'); }, ids);
  fs.writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await b.close();
})();
