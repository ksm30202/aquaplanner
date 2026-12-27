process.env.SJ_HOME = 'simple';
// apply a photo layout, then look at it in 2D and 3D. node r540v.js <id> [replace|add]
const [, , ID = '003', ACT = 'replace'] = process.argv; const path = require('path'); const { chromium } = require('playwright'); const attach = require('./serve.js'); const DIR = path.join(__dirname, '..', 'tankph', 'img');
(async () => { const b = await chromium.launch(); setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 100000).unref();
  const c = await b.newContext({ viewport: { width: 900, height: 760 }, serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message.slice(0, 160)));
  await p.goto('http://sj.test/'); await p.waitForTimeout(1200); await p.evaluate(() => { __SJ.applySetupPreset('beginner', true); __SJ.ownTank?.(); __SJ.recalcAndRenderAll(true); });
  await p.setInputFiles('#inpPhoto', path.join(DIR, `t${ID}.jpg`)); await p.waitForFunction(() => __SJ.photo.pending); await p.evaluate(() => document.querySelector('#photoModal [data-photo-act="use"]').click()); await p.waitForTimeout(400); await p.evaluate(() => document.getElementById('btnCropOk').click()); await p.waitForTimeout(400);
  await p.evaluate(() => __SJ.handlePhotoAction('analyze')); await p.waitForTimeout(900); await p.evaluate((a) => document.querySelector('#paSheet [data-photo-act="pa-' + a + '"]').click(), ACT); await p.waitForTimeout(800);
  const info = await p.evaluate(() => { const s = __SJ.state, d = __SJ.getTankDims ? __SJ.getTankDims() : null; const it = [...s.plantItems.map(i => ({ ...i, k: 'p' })), ...s.hardscapeItems.map(i => ({ ...i, k: 'h' }))]; return { n: it.length, tank: d && [d.w, d.h, d.d], top: it.filter(i => i.ny < 0.5).map(i => i.k + ':' + i.id + '@' + i.nx.toFixed(2) + ',' + i.ny.toFixed(2) + ' ' + i.size), sub: s.substrateId, sizes: it.reduce((m, i) => (m[i.size] = (m[i.size] || 0) + 1, m), {}), toast: document.getElementById('toast')?.textContent.slice(0, 80), warn: [...document.querySelectorAll('.diag-item.bad, .diag-item.warn, [data-sev="bad"]')].length }; });
  console.log(ID, JSON.stringify(info));
  await p.evaluate(() => { __SJ.photo.visible = false; __SJ.recalcAndRenderAll(true); window.scrollTo(0, 0); }); await p.waitForTimeout(500); const cv = p.locator('#aquariumCanvas'); await cv.screenshot({ path: `../t451/v_${ID}_2d.png` });
  await p.evaluate(() => document.getElementById('btnView3D').click()); await p.waitForTimeout(4500); await p.locator('.canvas-shell').screenshot({ path: `../t451/v_${ID}_3d.png` });
  await b.close(); })();
