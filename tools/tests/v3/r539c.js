process.env.SJ_HOME = 'simple';
// photo → layout on every real photo, pressed through like a visitor: nothing breaks, nothing lands outside the tank, the fish stay, undo works. node r539c.js <lang> <w> <part> <parts>
const [, , LANG = 'ko', WID = '390', PART = '0', PARTS = '1'] = process.argv;
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const attach = require('./serve.js');
const DIR = path.join(__dirname, '..', 'tankph'); const files = fs.readdirSync(path.join(DIR, 'img')).filter(f => f.endsWith('.jpg')).sort().filter((f, i) => i % +PARTS === +PART);
(async () => {
  const b = await chromium.launch(); setTimeout(() => { console.log('TIMEOUT after', done, 'bad', bad.join(' | ')); process.exit(2); }, 114000).unref(); const bad = []; let done = 0;
  const mob = +WID < 1000; const c = await b.newContext({ viewport: { width: +WID, height: mob ? 780 : 820 }, hasTouch: mob, isMobile: mob, serviceWorkers: 'block' }); await attach(c);
  const p = await c.newPage(); let errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 140)));
  await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await p.waitForTimeout(1200);
  for (const f of files) {
    const id = f.slice(1, 4), note = (m) => bad.push(id + ' ' + m); errs = [];
    try {
      await p.evaluate(() => { document.querySelectorAll('.modal-backdrop.open').forEach(x => x.classList.remove('open')); __SJ.handlePhotoAction?.('remove'); __SJ.applySetupPreset('beginner', true); __SJ.ownTank?.(); __SJ.recalcAndRenderAll(true); });
      const before = await p.evaluate(() => { const s = __SJ.state; return { fish: JSON.stringify(s.stockCounts), pl: s.plantItems.length, hd: s.hardscapeItems.length }; });
      await p.setInputFiles('#inpPhoto', path.join(DIR, 'img', f)); await p.waitForTimeout(600);
      const m1 = await p.evaluate(() => { const m = document.getElementById('photoModal'); if (!m || !m.classList.contains('open')) return null; const card = m.querySelector('.modal-card') || m.firstElementChild, r = card.getBoundingClientRect(); const use = m.querySelector('[data-photo-act="use"]'); const txt = m.innerText; return { wide: r.right > innerWidth + 1 || r.left < -1, use: !!use, txt, hs: document.documentElement.scrollWidth > innerWidth + 1 }; });
      if (!m1) { note('photo sheet did not open'); continue; } if (m1.wide || m1.hs) note('photo sheet wider than the screen'); if (!m1.use) note('no use button');
      if (LANG !== 'ko' && /[가-힣]/.test(m1.txt)) note('Korean text in photo sheet');
      await p.evaluate(() => document.querySelector('#photoModal [data-photo-act="use"]')?.click()); await p.waitForTimeout(500);
      const cr = await p.evaluate(() => { const m = document.getElementById('cropModal'); if (!m.classList.contains('open')) return null; const q = __SJ.photo.crop, im = __SJ.photo.img; const ok = document.getElementById('btnCropOk').getBoundingClientRect(); return { rect: q && [q.x, q.y, q.w, q.h].map(v => Math.round(v)), iw: im.width, ih: im.height, okVisible: ok.bottom <= innerHeight + 1 && ok.top >= 0 && ok.width > 0 }; });
      if (!cr) { note('crop sheet did not open'); continue; }
      if (!cr.rect || cr.rect.some(v => !(v >= 0)) || cr.rect[0] + cr.rect[2] > cr.iw + 2 || cr.rect[1] + cr.rect[3] > cr.ih + 2 || cr.rect[2] < 8 || cr.rect[3] < 8) note('tank area outside the photo ' + JSON.stringify(cr));
      if (!cr.okVisible) note('crop OK button off screen');
      await p.evaluate(() => document.getElementById('btnCropOk').click()); await p.waitForTimeout(500);
      await p.evaluate(() => __SJ.handlePhotoAction ? __SJ.handlePhotoAction('analyze') : document.querySelector('[data-photo-act="analyze"]').click()); await p.waitForTimeout(900);
      const pr = await p.evaluate(() => { const q = __SJ.photo.proposal, s = document.getElementById('paSheet'); if (!q) return null; const act = s && s.querySelector('[data-photo-act="pa-add"]'), ar = act && act.getBoundingClientRect(); const top = act && document.elementFromPoint(ar.left + ar.width / 2, ar.top + ar.height / 2);
        return { n: q.items.length, fish: (q.fish || []).length, bad: q.items.filter(i => !(i.nx >= 0 && i.nx <= 1) || !(i.ny >= 0 && i.ny <= 1) || !i.id).length, unknown: q.items.filter(i => i.kind === 'plant' ? !__SJ.PLANTS.find(x => x.id === i.id) : !__SJ.HARDSCAPES.find(x => x.id === i.id)).map(i => i.id), sheet: !!s && !s.hidden, txt: s ? s.innerText : '', btnSeen: !!act && ar.bottom <= innerHeight + 1 && (top === act || act.contains(top)), hs: document.documentElement.scrollWidth > innerWidth + 1, chipFish: s ? s.querySelectorAll('[data-pa-fish]').length : 0 }; });
      if (!pr) { note('no proposal'); continue; }
      if (pr.fish || pr.chipFish) note('fish in the proposal'); if (pr.bad) note('items with bad positions ' + pr.bad); if (pr.unknown.length) note('unknown ids ' + pr.unknown.join(',')); if (pr.hs) note('page wider than screen with proposal');
      if (!pr.sheet) note('proposal sheet hidden'); else if (pr.n && !pr.btnSeen) note('apply button not in sight');
      if (LANG !== 'ko' && /[가-힣]/.test(pr.txt)) note('Korean text in proposal: ' + (pr.txt.match(/[가-힣 ]{2,16}/) || [''])[0]);
      if (/물고기 약|~\d+ fish|魚 約/.test(pr.txt)) note('fish count mentioned');
      if (pr.n) {
        const act = done % 2 ? 'pa-add' : 'pa-replace';
        await p.evaluate((a) => document.querySelector('#paSheet [data-photo-act="' + a + '"]').click(), act); await p.waitForTimeout(700);
        const af = await p.evaluate(() => { const s = __SJ.state; return { fish: JSON.stringify(s.stockCounts), pl: s.plantItems.length, hd: s.hardscapeItems.length, off: [...s.plantItems, ...s.hardscapeItems].filter(i => !(i.nx >= 0 && i.nx <= 1)).length, counts: Object.values(s.plantCounts || {}).reduce((a, v) => a + v, 0), sheet: !document.getElementById('paSheet').hidden, hs: document.documentElement.scrollWidth > innerWidth + 1 }; });
        if (af.fish !== before.fish) note(act + ' changed the fish'); if (af.off) note('items outside the tank after apply'); if (af.sheet) note('sheet still open after apply'); if (af.hs) note('page wider after apply');
        if (act === 'pa-add' && (af.pl < before.pl || af.hd < before.hd)) note('add removed items'); if (act === 'pa-replace' && af.pl + af.hd !== pr.n) note(`replace: ${af.pl + af.hd} items for ${pr.n} suggested`);
        if (af.counts !== af.pl) note(`plant counts ${af.counts} ≠ plants ${af.pl}`);
        await p.evaluate(() => { (document.getElementById('btnUndo') || document.querySelector('[data-act="undo"]'))?.click(); }); await p.waitForTimeout(500);
        const un = await p.evaluate(() => { const s = __SJ.state; return { pl: s.plantItems.length, hd: s.hardscapeItems.length }; });
        if (un.pl !== before.pl || un.hd !== before.hd) note(`undo: ${un.pl}/${un.hd} instead of ${before.pl}/${before.hd}`);
      } else await p.evaluate(() => document.querySelector('#paSheet [data-photo-act="pa-cancel"]')?.click());
      if (errs.length) note('errors ' + errs.join(' ; '));
    } catch (e) { note('STOP ' + e.message.slice(0, 160)); }
    done++;
  }
  console.log(`r539c ${LANG} ${WID} part ${PART}/${PARTS}: photos ${done}/${files.length} bad ${bad.length}`, bad.join(' | ').slice(0, 1500)); await b.close();
})();
