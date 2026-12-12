// the file exactly as shipped: a first visit (intro included), in three languages and two sizes
const { chromium } = require('playwright'); const repo = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const [lang, w, h] of [['ko', 390, 844], ['en', 1280, 800], ['ja', 360, 740]]) { const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + repo + '/' + (lang === 'ko' ? '' : lang + '/') + 'index.html'); await p.waitForTimeout(9000);
    await p.evaluate(() => { const s = document.querySelector('[data-intro-skip], .intro-skip, #introSkip'); if (s) s.click(); }); await p.waitForTimeout(1500);
    const vis = (sel) => p.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, sel);
    const s = await p.evaluate(() => ({ bar: !document.getElementById('exampleBar').hidden, card: !document.getElementById('startOverlay').hidden, chips: document.querySelectorAll('#homeView [data-stock-id], #homeView .hs-chip, #homeView .stock-chip').length, saved: !!localStorage.getItem('aquarium_sim_save_v2'), lang: document.documentElement.lang, ver: document.body.innerText.match(/r\d{3}\b/)?.[0], wide: document.documentElement.scrollWidth > innerWidth + 1, intro: [...document.querySelectorAll('[id*="intro" i]:not(#homeIntro):not(#homeIntro *)')].some(e => e.getBoundingClientRect().height > innerHeight * 0.8 && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).opacity > 0.5) }));
    ok(`${lang} ${w}: as shipped, a first visit ends on the example tank (line shown, no card, intro gone, nothing saved, current version, no sideways scroll)`, s.bar && !s.card && !s.saved && s.ver === 'r257' && !s.wide && !s.intro && s.lang.slice(0, 2) === lang, JSON.stringify(s));
    ok(`${lang} ${w}: save / load buttons are gone and the care buttons are folded`, !(await vis('#btnSaveLocal')) && !(await vis('#btnLoadLocal')) && !(await vis('#btnAutoSave')) && !(await vis('#btnFeed')) && await vis('#btnMoreTools'));
    await p.screenshot({ path: `${process.argv[3]}/art3/raw_${lang}.png` });
    ok(`${lang} ${w}: no page errors`, !errs.length, errs.join('|')); await c.close(); }
  console.log(R.join('\n')); await b.close(); })();
