// image import tool: delivered pictures become picture pieces (stone on a green background, a two-part bio piece, a turtle hide)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs'); const { execSync } = require('child_process');
const S = process.argv[2], R = process.argv[3] || '/home/user/aquaplanner', B = path.join(S, 'arttool', 'bsite');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
execSync(`rm -rf "${B}" && mkdir -p "${B}" && cp "${S}/site3/index.html" "${S}/site3/stats.js" "${S}/site3/units.js" "${B}/" && cp -r "${R}/img" "${B}/"`);
const out = execSync(`python3 "${S}/arttool/art_import.py" "${S}/arttool/sample" "${B}" --apply`).toString();
ok(/ok st_river\.png: 768x384/.test(out) && /ok bio_cobble\.png: .*a second part/.test(out) && /over 10%/.test(out) && /\?\? xx_nothing/.test(out), 'import report: sizes, second part, the 10% warning, an unknown id ' + out);
ok(['img/stone/st_river.webp', 'img/art/bio_cobble.webp', 'img/art/tt_hide.webp'].every(f => fs.existsSync(path.join(B, f))), 'pictures written as webp');
const html = fs.readFileSync(path.join(B, 'index.html'), 'utf8');
ok((html.match(/\n        st_river: \{ url: 'img\/stone\/st_river\.webp'/g) || []).length === 1 && /bio_cobble: \{[^\n]*poly2/.test(html), 'one entry each, the two-part piece has a second outline');
// a second import replaces the entries instead of adding more
execSync(`python3 "${S}/arttool/art_import.py" "${S}/arttool/sample" "${B}" --apply`);
ok((fs.readFileSync(path.join(B, 'index.html'), 'utf8').match(/\n        st_river: \{/g) || []).length === 1, 'importing again replaces the entry');
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const c = await b.newContext({ viewport: { width: 1300, height: 900 } }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); });
  await p.goto('file://' + B + '/index.html?lang=ko'); await p.waitForTimeout(1500);
  const thumb = (id) => p.evaluate((id) => { const cv = document.querySelector(`canvas.item-thumb[data-thumb-id="${id}"]`); if (!cv) return null;
    const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0, r = 0, g = 0, bl = 0, green = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { n++; r += d[i]; g += d[i + 1]; bl += d[i + 2]; if (d[i + 1] > d[i] + 40 && d[i + 1] > d[i + 2] + 40) green++; }
    return { n, r: r / n | 0, g: g / n | 0, b: bl / n | 0, green }; }, id);
  const add = async (id, cat) => { await p.evaluate((cat) => { __S.layoutCat = cat; __R(); }, cat); await p.waitForTimeout(300);
    const btn = p.locator(`button[data-layout-delta="1"][data-layout-id="${id}"]`).first(); if (!(await btn.count())) return false;
    await btn.scrollIntoViewIfNeeded(); await btn.click(); await p.waitForTimeout(900); return true; };
  await p.evaluate(() => { __apply('advanced_wildbetta'); __S.hardscapeItems = []; __S.plantItems = []; __R(); document.getElementById('btnOpenLayoutShop').click(); });
  await p.waitForTimeout(500); await p.evaluate(() => { __S.mainTab = 'layout'; __R(); }); await p.waitForTimeout(500);
  ok(await add('st_river', 'stone'), 'river stone has a + button');
  let t = await thumb('st_river');
  ok(t && t.n > 300 && Math.abs(t.r - 140) < 30 && Math.abs(t.g - t.r) < 12 && t.green === 0, 'river stone thumbnail is the picture, grey, no green fringe ' + JSON.stringify(t));
  ok(await add('bio_cobble', 'bio') || await add('bio_cobble', 'hard'), 'cobble has a + button');
  t = await thumb('bio_cobble'); ok(t && t.n > 300 && t.r > t.b && t.green === 0, 'cobble thumbnail is the picture ' + JSON.stringify(t));
  const r = await p.evaluate(() => { const B = __S._itemBounds || []; return __S.hardscapeItems.map(it => ({ id: it.id, lab: (B.find(q => q.uid === it.uid) || {}).label || '' })); });
  ok(r.length === 2 && r.every(x => /\d+(\.\d)?×\d+(\.\d)?cm/.test(x.lab)), 'both in the tank with a size label ' + JSON.stringify(r));
  // tank drawing: the stone's picture colour shows on the tank canvas
  // turtle hide: a turtle set-up, then its picture instead of the drawing
  const tid = await p.evaluate(() => (__PRE.find(x => x.group === 'turtle') || {}).id);
  await p.evaluate((tid) => { __apply(tid); __S.hardscapeItems = []; __R(); __S.mainTab = 'layout'; __R(); }, tid); await p.waitForTimeout(600);
  const tt = (await add('tt_hide', 'turtle')) || (await add('tt_hide', 'hard'));
  ok(tt, 'turtle hide has a + button in a turtle set-up');
  t = await thumb('tt_hide'); ok(t && t.n > 300 && t.r > 120 && t.r > t.g + 30, 'turtle hide thumbnail is the (terracotta) picture ' + JSON.stringify(t));
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  await b.close(); console.log(`arttooltest pass=${pass} fail=${fail}`);
})();
