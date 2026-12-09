// r202: composition outlines (triangle / concave / convex) over the tank.  node compshapetest.js $S
const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const [lang, vw] of [['ko', 390], ['en', 1280], ['ja', 360]]) { const c = await b.newContext({ viewport: { width: vw, height: 844 } });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + S + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(1500);
    await p.evaluate(() => { __apply('intermediate', true); __S.stockCounts = {}; __S.mainTab = 'layout'; __R(); if (window.__rct) __rct(); }); await p.waitForTimeout(600);
    await p.evaluate(() => { const f = document.querySelector('.comp-fold'); if (f) f.open = true; }); await p.waitForTimeout(200);
    const st = () => p.evaluate(() => { const f = document.querySelector('.comp-fold'); return { fold: !!f, btns: [...document.querySelectorAll('.comp-fold [data-comp]')].map(x => x.dataset.comp + (x.classList.contains('active') ? '*' : '')), tip: (document.getElementById('compShapeTip') || {}).textContent || '', adv: [...document.querySelectorAll('.comp-fold .compat-reason')].length, ls: localStorage.getItem('aq_comp'),
      fits: [...document.querySelectorAll('.comp-fold [data-comp]')].every(x => { const r = x.getBoundingClientRect(); return r.width === 0 || (r.left >= 0 && r.right <= innerWidth + 0.5); }), sw: document.documentElement.scrollWidth <= innerWidth }; });
    // yellow guide pixels per column band of the tank: where the outline is highest
    const prof = () => p.evaluate(() => { __scene(); const cv = document.getElementById('aquariumCanvas'), t = __tkb(cv), x = cv.getContext('2d'); const out = [];
      for (let k = 0; k < 5; k++) { const x0 = Math.round(t.x + t.w * (0.06 + k * 0.19)), w = Math.max(2, Math.round(t.w * 0.12)), d = x.getImageData(x0, Math.round(t.y), w, Math.round(t.h)).data; let n = 0, top = null;
        for (let j = 0; j < Math.round(t.h); j++) for (let i = 0; i < w; i++) { const q = (j * w + i) * 4; if (d[q] > 215 && d[q + 1] > 185 && d[q + 1] < 245 && d[q + 2] < 110 && d[q] - d[q + 2] > 110) { n++; if (top === null) top = j / t.h; } } out.push([n, top === null ? 1 : +top.toFixed(2)]); } return out; });
    let a = await st();
    ok(`${lang}: the composition fold offers the two line guides and four outlines, none on at first`, a.fold && a.btns.join() === 'off*,thirds,golden,tri_l,tri_r,concave,convex' && a.tip === '' && a.fits && a.sw, JSON.stringify(a));
    const base = await prof();
    const pick = async (k) => { await p.evaluate((k) => document.querySelector(`.comp-fold [data-comp="${k}"]`).click(), k); await p.waitForTimeout(350); return [await st(), await prof()]; };
    let [s1, p1] = await pick('tri_l');
    ok(`${lang}: "triangle, left" turns on, is remembered, explains itself, and draws an outline that is highest at the left and lowest at the right`, s1.btns.includes('tri_l*') && s1.ls === 'tri_l' && s1.tip.length > 40 && !/undefined/.test(s1.tip) && s1.adv >= 2 && p1[0][1] < p1[2][1] && p1[2][1] < p1[4][1] && p1.reduce((q, v) => q + v[0], 0) > base.reduce((q, v) => q + v[0], 0) + 10, JSON.stringify([s1.tip.slice(0, 50), p1, base]));
    let [s2, p2] = await pick('tri_r');
    ok(`${lang}: "triangle, right" is the mirror image`, s2.btns.includes('tri_r*') && p2[4][1] < p2[2][1] && p2[2][1] < p2[0][1], JSON.stringify(p2));
    let [s3, p3] = await pick('concave');
    ok(`${lang}: "concave" is high at both sides and low in between`, s3.btns.includes('concave*') && Math.max(p3[0][1], p3[4][1]) < Math.max(p3[2][1], p3[3][1]) && s3.tip.length > 40, JSON.stringify(p3));
    let [s4, p4] = await pick('convex');
    ok(`${lang}: "convex" is high near the middle and low at both sides`, s4.btns.includes('convex*') && Math.min(p4[1][1], p4[2][1]) < Math.min(p4[0][1], p4[4][1]) && s4.tip.length > 40, JSON.stringify(p4));
    if (lang === 'ko') { await p.evaluate(() => document.getElementById('aquariumCanvas').scrollIntoView({ block: 'center' })); await p.waitForTimeout(300); await p.screenshot({ path: S + '/plants/compshape.png' }); }
    // reload keeps it; the line guide still works; off clears
    await p.waitForTimeout(1500); await p.reload(); await p.waitForFunction(() => !document.documentElement.classList.contains('sj-boot') && !!window.__S, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(1500); const keep = await p.evaluate(() => localStorage.getItem('aq_comp'));
    await p.evaluate(() => { __S.mainTab = 'layout'; __R(); if (window.__rct) __rct(); const f = document.querySelector('.comp-fold'); if (f) f.open = true; }); await p.waitForTimeout(400);
    let [s5] = await pick('golden'); let [s6, p6] = await pick('off');
    ok(`${lang}: the choice survives a reload, the golden-ratio guide still switches on, and "off" removes the outline`, keep === 'convex' && s5.btns.includes('golden*') && s5.tip === '' && s6.btns.includes('off*') && p6.reduce((q, v) => q + v[0], 0) <= base.reduce((q, v) => q + v[0], 0) + 5, JSON.stringify([keep, s5.btns, p6, base]));
    ok(`${lang}: layout holds and there are no page errors`, s4.fits && s4.sw && errs.length === 0, errs.join('|').slice(0, 300)); await c.close(); }
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`compshapetest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
