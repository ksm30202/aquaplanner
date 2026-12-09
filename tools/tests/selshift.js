const { chromium, devices } = require('playwright');
const S = process.argv[2], tag = process.argv[3] || 'now';
(async () => {
  const b = await chromium.launch();
  for (const [name, opt] of [['pixel5', { ...devices['Pixel 5'] }], ['iphoneSE', { ...devices['iPhone SE'] }], ['pc1280', { viewport: { width: 1280, height: 800 } }]]) {
    const c = await b.newContext({ ...opt, deviceScaleFactor: 1 }); await c.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
    const p = await c.newPage(); await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1200);
    await p.evaluate(() => { window.__apply(window.__PRE[0].id); }); await p.waitForTimeout(600);
    const top = () => p.evaluate(() => { const cv = document.getElementById('aquariumCanvas'); const r = cv.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; });
    const t0 = await top();
    await p.screenshot({ path: `${S}/sel_${tag}_${name}_0.png` });
    // select a hardscape item
    const uid = await p.evaluate(() => { const it = (window.__S.hardscapeItems || [])[0]; window.__S.selectedUid = it && it.uid; window.__R(); return it && it.uid; });
    await p.waitForTimeout(400); const t1 = await top(); await p.screenshot({ path: `${S}/sel_${tag}_${name}_1.png` });
    // select a fish
    await p.evaluate(() => { window.__S.selectedUid = null; window.__S.selectedFishId = Object.keys(window.__S.stockCounts).find(k => window.__S.stockCounts[k] > 0); window.__R(); });
    await p.waitForTimeout(400); const t2 = await top(); await p.screenshot({ path: `${S}/sel_${tag}_${name}_2.png` });
    const bar = await p.evaluate(() => { const r = document.getElementById('selBar').getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)]; });
    console.log(name, 'uid', !!uid, 'tank none', t0, 'item', t1, 'fish', t2, 'bar', bar);
    await c.close();
  }
  await b.close();
})();
