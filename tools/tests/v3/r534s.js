process.env.SJ_HOME = 'simple';
// fish finder: a stroke from snout to tail on the photo. node r534s.js <tag>   → ../evalph/shot_<tag>_<n>.png and a line per photo
const [, , TAG = 'after'] = process.argv;
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const attach = require('./serve.js');
const DIR = path.join(__dirname, '..', 'evalph');
const CASES = [['kr_false_dace__0.jpg', [.20, .70], [.82, .08]], ['kr_muddy_loach__3.jpg', [.34, .88], [.68, .40]], ['kr_dace__1.jpg', [.54, .30], [.55, .91]], ['kr_gudgeon__1.jpg', [.77, .48], [.21, .62]], ['kr_loach__5.jpg', [.70, .24], [.12, .84]], ['kr_pale_chub__4.jpg', [.24, .45], [.80, .70]]];
(async () => {
  const b = await chromium.launch(); setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 110000).unref();
  const c = await b.newContext({ viewport: { width: 420, height: 820 }, serviceWorkers: 'block', deviceScaleFactor: 2 }); await attach(c);
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
  await p.goto('http://sj.test/'); await p.waitForTimeout(1300);
  await p.evaluate(() => { __SJ.applySetupPreset('beginner', true); __SJ.ownTank?.(); document.getElementById('btnHomeFind').click(); }); await p.waitForFunction(() => window.__SJ.findAnalyze); await p.waitForTimeout(600);
  let n = 0;
  for (const [f, nose, tail] of CASES) {
    await p.setInputFiles('#findFile', path.join(DIR, 'img', f)); await p.waitForTimeout(1500);
    await p.evaluate(() => document.querySelector('[data-find-clear-box]')?.click()); await p.waitForTimeout(300);
    await p.evaluate(() => document.getElementById('findCrop').scrollIntoView({ block: 'center' })); await p.waitForTimeout(200);
    const r = await p.evaluate(() => { const q = document.getElementById('findCrop').getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height }; });
    const P = (pt) => [r.x + pt[0] * r.w, r.y + pt[1] * r.h];
    const [x0, y0] = P(nose), [x1, y1] = P(tail);
    await p.mouse.move(x0, y0); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8); await p.mouse.up(); await p.waitForTimeout(1500);
    const st = await p.evaluate(() => { const box = document.getElementById('findBox'), auto = document.getElementById('findAuto'), q = box && box.getBoundingClientRect(); return { box: !!box, cls: box ? box.className : '', tf: box ? box.style.transform.slice(0, 22) : '', auto: auto ? auto.innerText.replace(/\s+/g, ' ').slice(0, 110) : '', fail: auto ? auto.classList.contains('fail') : null, top: [...document.querySelectorAll('.find-list .find-card b, .find-list b')].slice(0, 3).map(e => e.textContent.trim().slice(0, 10)).join(', ') }; });
    console.log(TAG, f.slice(3, -4), JSON.stringify(st));
    await p.evaluate(() => document.getElementById('findCrop').scrollIntoView({ block: 'center' })); await p.waitForTimeout(150);
    const q = await p.evaluate(() => { const e = document.getElementById('findCrop').getBoundingClientRect(); return { x: Math.max(0, e.left - 6), y: Math.max(0, e.top - 6), width: Math.min(innerWidth, e.width + 12), height: Math.min(innerHeight - Math.max(0, e.top - 6), e.height + 12) }; });
    await p.screenshot({ path: path.join(DIR, `shot_${TAG}_${n++}.png`), clip: q });
  }
  console.log('errors', errs.join(' | ') || 'none'); await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
