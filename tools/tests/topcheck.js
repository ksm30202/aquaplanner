// r163: the longer title must not move anything at the top — compare header boxes with the last release
// r232: the backup icons (wide screens only) are left out; in the header row only each element's top and height are compared (things may slide sideways to make room, but nothing may wrap or move down)
const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); let pass = 0, fail = 0; const out = [];
  for (const lang of ['ko', 'en', 'ja']) for (const w of [320, 360, 390, 430, 768, 1024, 1280, 1920]) {
    const m = {};
    for (const site of ['sitec/site3', 'siteold']) {
      const c = await b.newContext({ viewport: { width: w, height: 900 } });
      await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
      const p = await c.newPage(); await p.goto('file://' + S + '/' + site + '/index.html?lang=' + lang); await p.waitForTimeout(1500);
      m[site] = await p.evaluate(() => { const r = (e) => { if (!e) return null; const x = e.getBoundingClientRect(); return [Math.round(x.left), Math.round(x.top), Math.round(x.width), Math.round(x.height)]; };
        const q = (s) => r(document.querySelector(s));
        return { header: q('header'), h1: (q('h1.brand-title') || []).filter((_, i) => i !== 2), name: q('#txtBrandName'), sr: (() => { const e = document.getElementById('txtBrandTitle'); const x = e.getBoundingClientRect(); return [Math.round(x.width), Math.round(x.height), getComputedStyle(e).position]; })(), canvas: q('#aquariumCanvas'), bar: q('#exampleBar'), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, firstRow: [...document.querySelectorAll('header *')].filter(e => e.offsetParent && e.children.length === 0 && !e.closest('.bk-btn')).slice(0, 12).map(e => [r(e)[1], r(e)[3]].join(',')).join('|') }; });
      if (site !== 'siteold' && (w === 360 || w === 1280)) await p.screenshot({ path: `${S}/art3/top_${lang}_${w}.png`, clip: { x: 0, y: 0, width: w, height: 170 } });
      await c.close();
    }
    const a = JSON.stringify(m['sitec/site3']), o = JSON.stringify(m['siteold']); const same = a === o && m['sitec/site3'].sw <= m['sitec/site3'].cw;
    if (same) pass++; else { fail++; out.push(`FAIL ${lang} ${w}\n new ${a}\n old ${o}`); }
  }
  console.log(out.join('\n')); console.log(`topcheck pass=${pass} fail=${fail}`); await b.close(); })();
