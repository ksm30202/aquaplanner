// photo → layout on real tank photos. node r538l.js <tag> <part> <parts> [ids…]   → ../tankph/out_<tag>/<id>_{crop,prop,done}.png + res_<tag>_<part>.json
const [, , TAG = 'base', PART = '0', PARTS = '1', ...IDS] = process.argv;
const fs = require('fs'), path = require('path'); const { chromium } = require('playwright'); const attach = require('./serve.js');
const DIR = path.join(__dirname, '..', 'tankph'), OUT = path.join(DIR, 'out_' + TAG); fs.mkdirSync(OUT, { recursive: true });
let files = fs.readdirSync(path.join(DIR, 'img')).filter(f => f.endsWith('.jpg')).sort(); if (IDS.length) files = files.filter(f => IDS.includes(f.slice(1, 4))); files = files.filter((f, i) => i % +PARTS === +PART);
(async () => {
  const b = await chromium.launch(); setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 114000).unref(); const res = [];
  for (const f of files) {
    const c = await b.newContext({ viewport: { width: 1100, height: 820 }, serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 120)));
    const id = f.slice(1, 4), r = { f, id };
    try {
      await p.goto('http://sj.test/'); await p.waitForTimeout(900); await p.evaluate(() => { __SJ.applySetupPreset('starter', true); __SJ.ownTank?.(); const s = __SJ.state; s.plantItems = []; s.hardscapeItems = []; s.fish = s.fish && []; __SJ.recalcAndRenderAll(true); });
      await p.setInputFiles('#inpPhoto', path.join(DIR, 'img', f)); await p.waitForTimeout(700);
      r.verdict = await p.evaluate(() => { const a = __SJ.photo.analysis; return a ? { v: a.verdict, score: +a.score.toFixed(2), sub: a.subGuess } : null; });
      await p.evaluate(() => document.querySelector('#photoModal [data-photo-act="use"]')?.click()); await p.waitForTimeout(500);
      r.crop = await p.evaluate(() => { const q = __SJ.photo.crop, im = __SJ.photo.img; return q && im ? { x: +(q.x / im.width).toFixed(3), y: +(q.y / im.height).toFixed(3), w: +(q.w / im.width).toFixed(3), h: +(q.h / im.height).toFixed(3), src: q.src } : null; });
      const cc = await p.$('#cropCanvas'); if (cc) await cc.screenshot({ path: path.join(OUT, id + '_crop.png') });
      await p.evaluate(() => document.getElementById('btnCropOk')?.click()); await p.waitForTimeout(600);
      r.size = await p.evaluate(() => { const s = __SJ.state; return [s.tankPresetId, __SJ.photo.sizeSuggest ? +__SJ.photo.sizeSuggest.ratio.toFixed(2) : null]; });
      await p.evaluate(() => { __SJ.handlePhotoAction ? __SJ.handlePhotoAction('analyze') : document.querySelector('[data-photo-act="analyze"]')?.click(); }); await p.waitForTimeout(1500);
      r.prop = await p.evaluate(() => { const pr = __SJ.photo.proposal; if (!pr) return null; return { n: pr.items.length, sub: pr.subGuess, floor: pr.floor && +pr.floor.toFixed ? +pr.floor.toFixed(2) : pr.floor, items: pr.items.map(i => [i.kind === 'plant' ? 'P' : i.g === 'wood' ? 'W' : 'S', i.id, +(i.nx ?? i.box?.x ?? 0).toFixed(2)].join(':')), fish: (pr.fish || []).map(x => x.id + '×' + x.count) }; });
      await p.evaluate(() => { document.getElementById('paSheet')?.style.setProperty('visibility', 'hidden'); document.getElementById('toast')?.classList.remove('show'); }); await p.waitForTimeout(200);
      const cv = await p.$('#aquariumCanvas'); await cv.screenshot({ path: path.join(OUT, id + '_prop.png') });
      await p.evaluate(() => { document.getElementById('paSheet')?.style.removeProperty('visibility'); const e = document.querySelector('[data-photo-act="pa-replace"]') || document.querySelector('[data-photo-act="pa-add"]'); e?.click(); }); await p.waitForTimeout(900);
      await p.evaluate(() => { if (__SJ.photo.visible) { __SJ.photo.visible = false; __SJ.recalcAndRenderAll(true); } document.getElementById('toast')?.classList.remove('show'); __SJ.state.selectedUid = null; }); await p.waitForTimeout(700);
      await cv.screenshot({ path: path.join(OUT, id + '_done.png') });
      r.done = await p.evaluate(() => { const s = __SJ.state; return { pl: s.plantItems.length, hd: s.hardscapeItems.length, sub: s.substrateId }; });
    } catch (e) { r.err = e.message.slice(0, 200); }
    r.errs = errs; res.push(r); console.log(id, JSON.stringify(r).slice(0, 420)); await c.close();
  }
  fs.writeFileSync(path.join(DIR, `res_${TAG}_${PART}.json`), JSON.stringify(res)); await b.close();
})();
