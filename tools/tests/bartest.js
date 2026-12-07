const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const lang of ['ko', 'en', 'ja']) for (const w of [320, 360, 412, 1280]) { const p = await b.newPage({ viewport: { width: w, height: 800 } });
    await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
    await p.goto('file://' + S + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(1200);
    const r = await p.evaluate(() => { __updShow('r999'); const el = document.getElementById('updateBar'); if (!el) return null; const q = el.getBoundingClientRect(); const t = el.firstElementChild.getBoundingClientRect(); const lh = parseFloat(getComputedStyle(el.firstElementChild).lineHeight) || parseFloat(getComputedStyle(el).fontSize) * 1.4;
      return { l: q.left, r: q.right, w: q.width, tw: t.width, lines: Math.round(t.height / lh), vw: innerWidth, sw: document.documentElement.scrollWidth }; });
    ok(`${lang} ${w}px: the update notice uses the screen's width, a few lines at most, centred`, r && r.l >= 8 && r.r <= r.vw - 8 && r.lines <= (w <= 360 ? 3 : 2) && r.tw >= Math.min(170, w * 0.45) && Math.abs((r.l + r.r) / 2 - r.vw / 2) < 3 && r.sw <= r.vw, JSON.stringify(r));
    if (lang === 'ko' && w === 412) await p.screenshot({ path: S + '/plants/bar.png', clip: { x: 0, y: 640, width: 412, height: 160 } }); await p.close(); }
  console.log(R.join('\n')); console.log(`bartest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
