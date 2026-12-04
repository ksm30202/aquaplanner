// full-screen top line: nothing is cut off at any phone width (watching and editing, lamp on by hand = longest text)
const { chromium } = require('playwright');
const root = process.argv[2];
let pass = 0, fail = 0;
const ok = (name, c, extra = '') => { console.log((c ? 'PASS ' : 'FAIL ') + name + ' ' + extra); c ? pass++ : fail++; };
(async () => {
  const b = await chromium.launch();
  for (const lang of ['ko', 'en', 'ja']) for (const [w, h] of [[932, 430], [844, 390], [780, 360], [740, 360], [667, 375], [640, 360], [1366, 768]]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, hasTouch: w < 1000, isMobile: w < 1000 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); });
    const p = await c.newPage();
    await p.goto('file://' + root + '/sitev/site3/index.html?lang=' + lang);
    await p.waitForTimeout(600);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('intermediate'); __S.lightForceOn = true; __R(); document.getElementById('btnFullTank').click(); });
    await p.waitForTimeout(900);
    await p.evaluate(() => document.querySelector('[data-fs-tab="plants"]').click());   // the chips show beside an open sheet (the panel carries them while watching)
    await p.waitForTimeout(600);
    const m = () => p.evaluate(() => {
      const top = document.getElementById('fsTop'), tr = top.getBoundingClientRect(), info = document.getElementById('fsInfo').getBoundingClientRect();
      const chips = [...top.children].map(x => x.getBoundingClientRect());
      return { sw: top.scrollWidth, cw: top.clientWidth, last: Math.round(chips[chips.length - 1].right), topR: Math.round(tr.right), infoL: Math.round(info.left), cls: document.getElementById('fsHud').className, n: chips.length };
    });
    let r = await m();
    ok(`${lang} ${w}×${h} beside an open sheet: every chip fits`, r.sw <= r.cw + 1 && r.last <= r.topR + 1 && r.n === 7, JSON.stringify(r));
    if (lang === 'ko' && (w === 844 || w === 667)) await p.screenshot({ path: `${root}/land/top_${w}.png`, clip: { x: 0, y: 0, width: w, height: 70 } });
    await c.close();
  }
  await b.close();
  console.log(`pass=${pass} fail=${fail}`);
})();
