// stem plants, before / after, large
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const ids = ['pl_rotala_rotundifolia', 'pl_ludwigia_repens', 'pl_alternanthera', 'pl_cabomba', 'pl_bacopa', 'pl_ammannia'];
  for (const [tag, dir] of [['before', 'siteold'], ['after', 'site3']]) { const p = await b.newPage({ viewport: { width: 1200, height: 800 } });
    await p.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1')); await p.goto('file://' + root + '/' + dir + '/index.html?lang=ko'); await p.waitForTimeout(800);
    const url = await p.evaluate((ids) => { __apply('intermediate'); const cw = 230, ch = 420, c = document.createElement('canvas'); c.width = ids.length * cw; c.height = ch; const x = c.getContext('2d');
      const g = x.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, '#2a8fc4'); g.addColorStop(1, '#0b3a66'); x.fillStyle = g; x.fillRect(0, 0, c.width, ch);
      ids.forEach((id, i) => { const pl = __PL.find(q => q.id === id); x.save(); x.translate(i * cw + cw / 2, ch / 2 - 10); __dpi(x, id, 150, 330, id, 0); x.restore(); x.fillStyle = '#fff'; x.font = '14px sans-serif'; x.textAlign = 'center'; x.fillText(pl.name.ko.slice(0, 16), i * cw + cw / 2, ch - 10); });
      return c.toDataURL(); }, ids);
    require('fs').writeFileSync(`${root}/art2/stems_${tag}.png`, Buffer.from(url.split(',')[1], 'base64')); await p.close(); }
  await b.close(); })();
