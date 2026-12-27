process.env.SJ_HOME = 'simple';
// how long each step of photo → layout blocks the page on a slow phone. node r541t.js <rate> <ids…>
const [, , RATE = '6', ...IDS] = process.argv; const path = require('path'); const { chromium } = require('playwright'); const attach = require('./serve.js'); const DIR = path.join(__dirname, '..', 'tankph', 'img');
(async () => { const b = await chromium.launch(); setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 112000).unref();
  const c = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message.slice(0, 160)));
  await p.goto('http://sj.test/'); await p.waitForTimeout(1200); await p.evaluate(() => { __SJ.applySetupPreset('beginner', true); __SJ.ownTank?.(); });
  await p.evaluate(() => { window.__long = []; new PerformanceObserver(l => l.getEntries().forEach(e => window.__long.push(Math.round(e.duration)))).observe({ entryTypes: ['longtask'] }); });
  const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: +RATE });
  const lt = async (name, fn, wait) => { await p.evaluate(() => { window.__long = []; }); await fn(); await p.waitForTimeout(wait); const l = await p.evaluate(() => window.__long.slice()); return name + ' ' + (l.length ? Math.max(...l) : 0); };
  for (const id of IDS.length ? IDS : ['003', '014', '036', '043']) { const out = [];
    await p.evaluate(() => { __SJ.handlePhotoAction('remove'); document.getElementById('inpPhoto').value = ''; });
    // blow the photo up to phone size first, as a camera photo would be
    const big = await p.evaluate(async (u) => { const r = await fetch(u); const bl = await r.blob(); const im = await createImageBitmap(bl); const cv = document.createElement('canvas'); cv.width = 4032; cv.height = Math.round(4032 * im.height / im.width); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); return cv.toDataURL('image/jpeg', 0.9).split(',')[1]; }, 'data:image/jpeg;base64,' + require('fs').readFileSync(path.join(DIR, `t${id}.jpg`)).toString('base64'));
    out.push(await lt('load', () => p.setInputFiles('#inpPhoto', { name: 'p.jpg', mimeType: 'image/jpeg', buffer: Buffer.from(big, 'base64') }), 5000));
    out.push(await lt('use', () => p.evaluate(() => document.querySelector('#photoModal [data-photo-act="use"]').click()), 2500));
    out.push(await lt('cropOk', () => p.evaluate(() => document.getElementById('btnCropOk').click()), 2500));
    out.push(await lt('analyze', () => p.evaluate(() => __SJ.handlePhotoAction('analyze')), 4000));
    out.push(await lt('apply', () => p.evaluate(() => document.querySelector('#paSheet [data-photo-act="pa-replace"]')?.click()), 3000));
    console.log(id, 'x' + RATE, out.join(' | ')); }
  await b.close(); })();
