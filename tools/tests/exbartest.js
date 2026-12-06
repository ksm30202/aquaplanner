// r164: the example line's buttons are readable in both themes (text against its own background)
const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); let pass = 0, fail = 0;
  for (const theme of ['dark', 'light']) for (const lang of ['ko', 'en', 'ja']) for (const w of [360, 1280]) {
    const c = await b.newContext({ viewport: { width: w, height: 860 } });
    await c.addInitScript((t) => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); localStorage.setItem('aq_theme', t); }, theme);
    const p = await c.newPage(); await p.goto('file://' + S + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(1500);
    const r = await p.evaluate(() => { const lum = (c) => { const m = c.match(/[\d.]+/g).map(Number); const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return { l: 0.2126 * f(m[0]) + 0.7152 * f(m[1]) + 0.0722 * f(m[2]), a: m[3] == null ? 1 : m[3] }; };
      // effective background: walk up until an opaque colour, blending translucent layers over it
      const bgOf = (el) => { const layers = []; for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; const m = c.match(/[\d.]+/g).map(Number); const a = m[3] == null ? 1 : m[3]; if (a > 0) layers.push([m[0], m[1], m[2], a]); if (a >= 1) break; }
        let base = document.documentElement.getAttribute('data-theme') === 'light' ? [249, 250, 253] : [4, 9, 20]; for (let i = layers.length - 1; i >= 0; i--) { const [r, g, b2, a] = layers[i]; base = [r * a + base[0] * (1 - a), g * a + base[1] * (1 - a), b2 * a + base[2] * (1 - a)]; } return `rgb(${base.join(',')})`; };
      return [...document.querySelectorAll('#exampleBar button')].map(x => { const fg = lum(getComputedStyle(x).color).l, bg = lum(bgOf(x)).l; const hi = Math.max(fg, bg), lo = Math.min(fg, bg); return +((hi + 0.05) / (lo + 0.05)).toFixed(2); }); });
    const ok = r.length === 3 && r.every(x => x >= 4.5); if (ok) pass++; else { fail++; console.log('FAIL', theme, lang, w, JSON.stringify(r)); }
    if (theme === 'dark' && lang === 'ko') await p.locator('#exampleBar').screenshot({ path: `${S}/art3/exbar_dark_${w}.png` });
    await c.close(); }
  console.log(`exbartest pass=${pass} fail=${fail}`); await b.close(); })();
