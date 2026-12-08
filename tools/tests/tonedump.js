// dumps the mean mid-body colour of each finder species' drawing
const { chromium } = require('playwright');
const S = process.argv[2];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html'); await p.waitForTimeout(1500);
  const out = await p.evaluate(() => {
    const res = [];
    for (const g of __FG) for (const id of g.ids) {
      const sp = __SP.find(x => x.id === id), c = document.createElement('canvas'); c.width = 300; c.height = 190; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 300, 190);
      x.save(); x.translate(150, 95); __dfi(x, sp, 250, 150, 0); x.restore();
      const a = __fa(c);
      res.push([id, sp.name.ko, a.ok ? a.col : null, a.ok ? a.tone : null, a.pat]);
    }
    return res;
  });
  for (const r of out) console.log(r[0].padEnd(28), (r[1] || '').padEnd(12), JSON.stringify(r[2]), r[3], r[4]);
  await b.close();
})();
