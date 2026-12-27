process.env.SJ_HOME = 'simple';
// the tank-area sheet: auto-detect, whole photo, dragging a corner, cancel. node r539d.js <lang> <w>
const [, , LANG = 'ko', WID = '390'] = process.argv; const path = require('path'); const { chromium } = require('playwright'); const attach = require('./serve.js'); const DIR = path.join(__dirname, '..', 'tankph', 'img');
(async () => { const b = await chromium.launch(); const bad = []; setTimeout(() => { console.log('TIMEOUT', bad.join(' | ')); process.exit(2); }, 110000).unref();
  const c = await b.newContext({ viewport: { width: +WID, height: 780 }, hasTouch: true, isMobile: +WID < 1000, serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 140)));
  await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await p.waitForTimeout(1200);
  const rect = () => p.evaluate(() => { const q = __SJ.photo.crop, im = __SJ.photo.img; return q ? [q.x / im.width, q.y / im.height, q.w / im.width, q.h / im.height].map(v => +v.toFixed(3)) : null; });
  const live = () => p.evaluate(() => document.getElementById('cropModal').classList.contains('open'));
  for (const f of ['t003.jpg', 't043.jpg', 't017.jpg', 't036.jpg']) { const note = (m) => bad.push(f.slice(1, 4) + ' ' + m);
    await p.evaluate(() => { document.querySelectorAll('.modal-backdrop.open').forEach(x => x.classList.remove('open')); __SJ.handlePhotoAction('remove'); __SJ.applySetupPreset('starter', true); __SJ.ownTank?.(); });
    await p.setInputFiles('#inpPhoto', path.join(DIR, f)); await p.waitForTimeout(600); await p.evaluate(() => document.querySelector('#photoModal [data-photo-act="use"]').click()); await p.waitForTimeout(500);
    const auto0 = await rect(); if (!(await live())) { note('crop sheet not open'); continue; }
    const fit = await p.evaluate(() => { const m = document.getElementById('cropModal'), card = m.querySelector('.modal-card') || m.firstElementChild, r = card.getBoundingClientRect(), cv = document.getElementById('cropCanvas').getBoundingClientRect(); return { cardOut: r.bottom > innerHeight + 1 || r.right > innerWidth + 1, cv: [Math.round(cv.width), Math.round(cv.height)], btnOut: [...m.querySelectorAll('button')].filter(e => e.getClientRects().length && (e.getBoundingClientRect().bottom > innerHeight + 1 || e.getBoundingClientRect().right > innerWidth + 1)).map(e => e.id) }; });
    if (fit.cardOut || fit.btnOut.length) note('crop sheet does not fit ' + JSON.stringify(fit)); if (fit.cv[0] < 120 || fit.cv[1] < 60) note('crop picture tiny ' + fit.cv);
    await p.click('#btnCropFull'); await p.waitForTimeout(200); await p.click('#btnCropOk'); await p.waitForTimeout(400); const whole = await rect(); if (!whole || whole[2] < 0.97 || whole[3] < 0.97) note('whole photo → ' + JSON.stringify(whole));
    await p.evaluate(() => __SJ.handlePhotoAction('autofit')); await p.waitForTimeout(400); if (!(await live())) note('autofit did not reopen the sheet');
    await p.click('#btnCropAuto'); await p.waitForTimeout(200); await p.click('#btnCropOk'); await p.waitForTimeout(400); const auto1 = await rect(); if (JSON.stringify(auto1) !== JSON.stringify(auto0)) note('auto-detect differs from the first suggestion ' + JSON.stringify([auto0, auto1]));
    await p.evaluate(() => __SJ.handlePhotoAction('autofit')); await p.waitForTimeout(400);
    const cv = await p.locator('#cropCanvas').boundingBox(); const before = await rect();
    // drag the bottom-right corner of the box inward
    const cx = cv.x + (before[0] + before[2]) * cv.width, cy = cv.y + (before[1] + before[3]) * cv.height; await p.mouse.move(cx - 2, cy - 2); await p.mouse.down(); for (let i = 1; i <= 6; i++) await p.mouse.move(cx - 2 - i * cv.width * 0.02, cy - 2 - i * cv.height * 0.02); await p.mouse.up(); await p.waitForTimeout(200);
    await p.click('#btnCropOk'); await p.waitForTimeout(400); const dragged = await rect();
    if (!dragged || !(dragged[2] < before[2] - 0.03) || dragged.some(v => !(v >= 0 && v <= 1.001))) note('corner drag: ' + JSON.stringify([before, dragged]));
    await p.evaluate(() => __SJ.handlePhotoAction('autofit')); await p.waitForTimeout(300); await p.click('#btnCropFull'); await p.click('#btnCropCancel'); await p.waitForTimeout(300); const kept = await rect(); if (JSON.stringify(kept) !== JSON.stringify(dragged)) note('cancel changed the area');
    await p.evaluate(() => __SJ.handlePhotoAction('analyze')); await p.waitForTimeout(800); const n = await p.evaluate(() => __SJ.photo.proposal ? __SJ.photo.proposal.items.length : -1); if (n < 0) note('no proposal after a hand-set area');
  }
  console.log(`r539d ${LANG} ${WID}: bad ${bad.length}`, bad.join(' | ').slice(0, 1200), '| errors', errs.join(' ; ') || 'none'); await b.close(); })().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
