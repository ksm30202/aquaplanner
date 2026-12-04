// seiryu: taps along its foot select it across its whole picture, including the small detached rock (compared with the last release)
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const out = {};
  for (const dir of ['siteold', 'site3']) { const c = await b.newContext({ viewport: { width: 1000, height: 800 }, deviceScaleFactor: 1 }); await c.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + root + '/' + dir + '/index.html?lang=ko'); await p.waitForTimeout(700);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __S.tankPresetId = 'tank60'; __S.hardscapeItems = [{ uid: 'h1', id: 'st_seiryu', nx: 0.5, ny: 0.5, size: 'L' }]; __S.plantItems = []; __S.stockCounts = {}; __R(); }); await p.waitForTimeout(900);
    const box = await p.locator('#aquariumCanvas').boundingBox(); const hits = [];
    // find the row a little above the piece's foot: scan a column grid, keep the lowest row with any hit, then walk that row
    const tap = async (x, y) => { await p.evaluate(() => { __S.selectedUid = null; }); await p.mouse.click(box.x + x, box.y + y); return p.evaluate(() => __S.selectedUid === 'h1'); };
    let row = null; for (let y = box.height - 10; y > box.height * 0.3 && row === null; y -= 8) if (await tap(box.width / 2, y) || await tap(box.width / 2 - 30, y) || await tap(box.width / 2 + 30, y)) row = y - 10;
    for (let x = box.width * 0.2; x < box.width * 0.8; x += 5) if (await tap(x, row)) hits.push(Math.round(x));
    out[dir] = { row, from: hits[0], to: hits[hits.length - 1], n: hits.length, errs: errs.length }; await c.close(); }
  const o = out.siteold, n = out.site3, wider = (n.to - n.from) / (o.to - o.from);
  console.log(JSON.stringify(out)); console.log((wider > 1.08 && !n.errs ? 'PASS' : 'FAIL') + ' the small rock is part of what a tap selects (selectable width ×' + wider.toFixed(2) + ')'); await b.close(); })();
