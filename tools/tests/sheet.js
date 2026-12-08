// contact sheets of every animal drawing, with names.  node sheet.js $S outdir [perSheet]
const { chromium } = require('playwright'); const fs = require('fs');
const S = process.argv[2], out = process.argv[3], per = +(process.argv[4] || 20);
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1300, height: 900 } });
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  const n = await p.evaluate(() => __SP.length);
  const list = [];
  for (let s0 = 0, k = 1; s0 < n; s0 += per, k++) {
    const r = await p.evaluate(([s0, per]) => {
      const cols = 4, cw = 320, ch = 215, sps = __SP.slice(s0, s0 + per), rows = Math.ceil(sps.length / cols);
      const c = document.createElement('canvas'); c.width = cols * cw; c.height = rows * ch; const x = c.getContext('2d'); x.fillStyle = '#dfe9ee'; x.fillRect(0, 0, c.width, c.height);
      sps.forEach((sp, i) => { const ox = (i % cols) * cw, oy = Math.floor(i / cols) * ch;
        x.save(); x.translate(ox + cw / 2, oy + 95); try { __dfi(x, sp, 270, 160, 0); } catch (e) { } x.restore();
        x.fillStyle = '#111'; x.font = 'bold 15px sans-serif'; x.textAlign = 'center'; x.fillText(`${s0 + i + 1}. ${sp.name.ko} ${sp.sizeCm || ''}cm`, ox + cw / 2, oy + 195); x.font = '11px sans-serif'; x.fillText(sp.id, ox + cw / 2, oy + 209); });
      return { url: c.toDataURL('image/png'), ids: sps.map(s => s.id + '\t' + s.name.ko + '\t' + (s.name.en || '')) };
    }, [s0, per]);
    fs.writeFileSync(`${out}/sheet${String(k).padStart(2, '0')}.png`, Buffer.from(r.url.split(',')[1], 'base64')); list.push(...r.ids);
  }
  fs.writeFileSync(`${out}/list.tsv`, list.join('\n')); console.log(n, 'species');
  await b.close();
})();
