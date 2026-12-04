// the status + info panel fits without scrolling and the tank stays clear of it (whole-tank view), ko/en/ja × sizes
const { chromium } = require('playwright'); const root = process.argv[2]; let pass = 0, fail = 0;
const ok = (n, c, x = '') => { console.log((c ? 'PASS ' : 'FAIL ') + n + ' ' + x); c ? pass++ : fail++; };
(async () => { const b = await chromium.launch();
  for (const lang of ['ko', 'en', 'ja']) for (const [w, h] of [[932, 430], [844, 390], [740, 360], [667, 375], [640, 360], [390, 844], [1366, 768], [1600, 900]]) for (const preset of ['intermediate', 'advanced_monster']) {
    const mob = w < 1000; const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: mob, isMobile: mob });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); }); const p = await c.newPage();
    await p.goto('file://' + root + '/sitev/site3/index.html?lang=' + lang); await p.waitForTimeout(500);
    await p.evaluate((pr) => { document.querySelector('[data-start="close"]')?.click(); __apply(pr); __S.lightForceOn = true; SPECIES.filter(x => x.cat === 'turtle' || x.cat === 'axolotl' || x.shape === 'snail' || x.cat === 'shrimp').slice(0, 40).forEach(x => __S.stockCounts[x.id] = 12); __R(); document.getElementById('btnFullTank').click(); }, preset);
    await p.waitForTimeout(900);
    const r = await p.evaluate(() => { const i = document.getElementById('fsInfo'), hud = document.getElementById('fsHud'), t = __tb(), dock = document.querySelector('.fs-dock').getBoundingClientRect(), ir = i.getBoundingClientRect(); const rot = document.body.classList.contains('tank-rot');
      const cut = [...i.querySelectorAll('.fs-stat button, .fs-row')].filter(e => e.scrollWidth > e.clientWidth + 1).length;
      return { sh: i.scrollHeight, ch: i.clientHeight, cut, panel: hud.classList.contains('panel'), tr: Math.round(t.x + t.w), il: Math.round(hud.offsetWidth - 8 - i.offsetWidth), ib: i.offsetTop + i.offsetHeight, dt: hud.offsetHeight - 8 - document.querySelector('.fs-dock').offsetHeight, rows: i.querySelectorAll('.fs-row').length, top: getComputedStyle(document.getElementById('fsTop')).display }; });
    if (preset === 'intermediate') ok(`${lang} ${w}×${h} ${preset}: panel open, fits, nothing cut, clear of tank and dock`, r.panel && r.top === 'none' && r.sh <= r.ch + 1 && r.cut === 0 && r.tr <= r.il && r.ib <= r.dt, JSON.stringify(r));
    else {   // a long tank keeps the chip line so it stays as big as before
      const f = await p.evaluate(() => { const t = __tb(), top = document.getElementById('fsTop'); return { fw: t.w / t.cw, fits: top.scrollWidth <= top.clientWidth + 1 }; });
      ok(`${lang} ${w}×${h} ${preset}: long tank keeps the chip line and fills the width`, !r.panel && r.top !== 'none' && f.fw >= 0.9 && f.fits, JSON.stringify({ r, f }));
      await p.evaluate(() => { __S.tankPresetId = 'cube30h'; __R(); }); await p.waitForTimeout(500);
      ok(`${lang} ${w}×${h}: switching to a cube tank brings the panel`, await p.evaluate(() => document.getElementById('fsHud').classList.contains('panel') && !!document.querySelector('#fsInfo .fs-stat') && getComputedStyle(document.getElementById('fsTop')).display === 'none'));
    }
    await c.close(); }
  await b.close(); console.log(`pass=${pass} fail=${fail}`); })();
