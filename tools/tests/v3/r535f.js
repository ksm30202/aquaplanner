process.env.SJ_HOME = 'simple';
// r494 fish finder frame/outline: interactions. node r535f.js <lang> <width> [dark]
const [, , LANG = 'ko', WID = '390', DARK = ''] = process.argv;
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const attach = require('./serve.js');
const DIR = path.join(__dirname, '..', 'evalph'); const bad = []; const note = (m) => { bad.push(m); };
(async () => {
  const b = await chromium.launch(); setTimeout(() => { console.log('TIMEOUT', bad.join(' | ')); process.exit(2); }, 112000).unref();
  const c = await b.newContext({ viewport: { width: +WID, height: 800 }, serviceWorkers: 'block', hasTouch: true, colorScheme: DARK ? 'dark' : 'light', locale: LANG }); await attach(c);
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
  await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await p.waitForTimeout(1300);
  await p.evaluate(() => { __SJ.applySetupPreset('beginner', true); document.getElementById('btnHomeFind').click(); }); await p.waitForFunction(() => window.__SJ.findAnalyze); await p.waitForTimeout(500);
  const st = () => p.evaluate(() => { const crop = document.getElementById('findCrop'), box = document.getElementById('findBox'), ol = document.getElementById('findOl'), auto = document.getElementById('findAuto'), hint = document.getElementById('findCropHint');
    const cr = crop && crop.getBoundingClientRect(), olr = ol && ol.getBoundingClientRect();
    return { crop: !!crop, box: !!box, cls: box ? box.className : '', ol: !!ol, olFits: ol ? Math.abs(olr.width - cr.width) < 2 && Math.abs(olr.height - cr.height) < 2 : null, d: ol ? ol.querySelector('.edge').getAttribute('d').length : 0, nan: ol ? /NaN|undefined/.test(ol.innerHTML) : false, auto: auto ? auto.innerText.replace(/\s+/g, ' ') : '', hint: hint ? hint.innerText : '', over: document.documentElement.scrollWidth > innerWidth + 1, state: box ? box.className + ' ' + box.style.transform : '' }; });
  const rect = () => p.evaluate(() => { document.getElementById('findCrop').scrollIntoView({ block: 'center' }); const q = document.getElementById('findCrop').getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height }; });
  const drag = async (a, z) => { const r = await rect(); const P = (t) => [r.x + t[0] * r.w, r.y + t[1] * r.h]; const [x0, y0] = P(a), [x1, y1] = P(z); await p.mouse.move(x0, y0); await p.mouse.down(); for (let i = 1; i <= 8; i++) await p.mouse.move(x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8); await p.mouse.up(); await p.waitForTimeout(1300); };
  const tap = async (t) => { const r = await rect(); await p.mouse.click(r.x + t[0] * r.w, r.y + t[1] * r.h); await p.waitForTimeout(1300); };
  const load = async (f) => { await p.setInputFiles('#findFile', path.join(DIR, 'img', f)); await p.waitForTimeout(1600); };
  // 1. automatic: a photo the trial found → outline without a frame
  await load('kr_spotline_loach__1.jpg'); let s = await st();
  if (!s.crop) note('no photo shown'); if (s.box) note('1 a frame appeared by itself'); if (!s.ol) note('1 no outline on an automatically found fish: ' + s.auto.slice(0, 60)); if (s.ol && !s.olFits) note('1 outline layer does not cover the photo'); if (s.nan) note('1 NaN in outline'); if (s.over) note('1 page wider than screen');
  if (LANG !== 'ko' && /[가-힣]/.test(s.hint + s.auto)) note('1 Korean text in ' + LANG + ': ' + (s.hint + s.auto).match(/[가-힣 ]{2,20}/)[0]);
  // 2. tap on the fish → a frame fitted, outline again
  await tap([0.5, 0.56]); s = await st(); if (!s.box) note('2 tap made no frame'); if (!s.ol) note('2 no outline after tap: ' + s.auto.slice(0, 70)); if (/fishy/.test(s.cls)) note('2 tap frame shows the silhouette');
  // 3. remove frame → back to automatic outline
  await p.evaluate(() => document.querySelector('[data-find-clear-box]')?.click()); await p.waitForTimeout(1300); s = await st(); if (s.box) note('3 frame not removed'); if (!s.ol) note('3 outline not back after removing the frame');
  // 4. stroke right→left (head on the right), then up, then tiny drag
  await drag([0.8, 0.56], [0.25, 0.56]); s = await st(); if (!/fishy/.test(s.cls)) note('4 stroke frame has no silhouette class'); if (!/flip/.test(s.state)) note('4 head side not kept: ' + s.state);
  // 5. turn with the round handle: silhouette side kept, still a frame
  const hd = await p.evaluate(() => { const e = document.querySelector('#findBox i.rot').getBoundingClientRect(); return [e.left + e.width / 2, e.top + e.height / 2]; });
  await p.mouse.move(hd[0], hd[1]); await p.mouse.down(); for (let i = 1; i <= 6; i++) await p.mouse.move(hd[0] - 4 * i, hd[1] + 9 * i); await p.mouse.up(); await p.waitForTimeout(1300); s = await st();
  if (!s.box) note('5 frame lost after turning'); if (!/flip/.test(s.state)) note('5 head side lost after turning: ' + s.state); if (/rotate\(0(rad)?\)/.test(s.state)) note('5 not turned: ' + s.state);
  // 6. while dragging, the old outline is gone
  const r6 = await rect(); await p.mouse.move(r6.x + r6.w * 0.5, r6.y + r6.h * 0.56); await p.mouse.down(); await p.mouse.move(r6.x + r6.w * 0.52, r6.y + r6.h * 0.58); const mid = await st(); await p.mouse.up(); await p.waitForTimeout(1300);
  if (mid.ol) note('6 old outline stays while the frame is dragged');
  // 7. clear analysis → outline gone, frame usable
  const cl = await p.evaluate(() => { const e = document.querySelector('[data-find-clear-an], #findAuto button, #findAuto .find-chip'); if (e) e.click(); return !!e; }); await p.waitForTimeout(700); s = await st(); if (cl && s.ol) note('7 outline stays after the analysis was cleared');
  // 8. another photo: nothing left over from the first
  await load('kr_gudgeon__1.jpg'); s = await st(); if (s.box) note('8 old frame kept on a new photo: ' + s.state); const s8 = s;
  await drag([0.77, 0.48], [0.21, 0.62]); s = await st(); if (!s.box) note('8 no frame'); if (!s.ol && !/fishy/.test(s.cls)) note('8 neither outline nor silhouette');
  if (!s.ol && /\d+(\.\d+)?\s*(배|times|倍)/.test(s.auto)) note('8 a body ratio is stated from a guessed frame: ' + s.auto.slice(0, 90));
  // 9. vertical upward stroke and a stroke that runs off the photo
  await p.evaluate(() => document.querySelector('[data-find-clear-box]')?.click()); await p.waitForTimeout(900); await drag([0.5, 0.9], [0.5, 0.15]); s = await st(); if (!s.box) note('9 vertical stroke made no frame'); if (/NaN/.test(s.state)) note('9 NaN in frame');
  await p.evaluate(() => document.querySelector('[data-find-clear-box]')?.click()); await p.waitForTimeout(900); await drag([0.02, 0.02], [0.99, 0.99]); s = await st(); if (!s.box) note('9 corner-to-corner stroke made no frame'); if (s.over) note('9 page wider than screen');
  // 10. remove photo
  await p.evaluate(() => document.querySelector('[data-find-remove-photo]')?.click()); await p.waitForTimeout(600); s = await st(); if (s.crop || s.ol || s.box) note('10 leftovers after removing the photo');
  console.log(`r535f ${LANG} ${WID}${DARK ? ' dark' : ''}: bad ${bad.length}`, bad.join(' | '), '| errors', errs.join(' | ') || 'none', '| photo2 auto:', s8.ol ? 'outline' : 'none'); await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300), bad.join(' | ')); process.exit(1); });
