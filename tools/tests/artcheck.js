// the guide tables quote the app's own heat model: recompute them in the app and compare; then capture the new article sections
const { chromium } = require('playwright'); const root = process.argv[2], repo = process.argv[3]; const fs = require('fs');
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); }); const p = await c.newPage();
  await p.goto('file://' + root + '/sitev/site3/index.html?lang=ko'); await p.waitForTimeout(700);
  const calc = await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); const out = {}; for (const [k, w, d, h] of [[30, 30, 30, 30], [45, 45, 27, 30], [60, 60, 30, 36], [90, 90, 45, 45], [120, 120, 45, 45]]) { __S.tankPresetId = 'custom'; __S.customW = w; __S.customD = d; __S.customH = h; __S.waterLevel = 1; __S.heaterId = 'heater_25'; const at = (r) => { __S.roomTemp = r; __R(); return __S.computed.heat; }; const a = at(18), a15 = at(15), a22 = at(22); out[k] = [Math.round(a.avgW), Math.round(a15.avgW), a.watts, Math.round(a22.avgW), Math.round(a.avgW * 0.72), Math.round(a15.avgW * 0.72), Math.round(a22.avgW * 0.72)]; } return out; });
  for (const dir of ['', 'en/', 'ja/']) {
    const t = fs.readFileSync(repo + '/' + dir + 'article-temperature.html', 'utf8'), e = fs.readFileSync(repo + '/' + dir + 'article-electricity.html', 'utf8');
    const bad = Object.entries(calc).filter(([k, v]) => !new RegExp(`<td>${k}cm[^<]*</td><td>[^<\\d]*${v[0]}W</td><td>[^<\\d]*${v[1]}W</td><td>${v[2]}W</td>`).test(t));
    ok(`${dir || 'ko/'} temperature table matches the app`, !bad.length, JSON.stringify(bad));
    const v = calc[60], kwh = (w) => Math.round(w * 0.72);
    ok(`${dir || 'ko/'} electricity table matches the app`, [[v[3], 22, v[6]], [v[0], 18, v[4]], [v[1], 15, v[5]]].every(([w, r, k]) => new RegExp(`<td>${r}°C</td><td>[^<\\d]*${w}W</td><td>[^<\\d]*${k}kWh</td>`).test(e)), JSON.stringify(v));
    for (const [f, sel] of [['article-temperature.html', 'h2'], ['article-electricity.html', 'h2']]) {
      const q = await c.newPage(); const errs = []; q.on('pageerror', x => errs.push(x.message)); await q.goto('file://' + repo + '/' + dir + f); await q.waitForTimeout(300);
      const info = await q.evaluate(() => { const hs = [...document.querySelectorAll('main h2')]; const h = hs[hs.length - 2]; h.scrollIntoView(); const tb = h.nextElementSibling.nextElementSibling; return { h: h.textContent, wide: document.documentElement.scrollWidth > innerWidth + 1, tw: tb.getBoundingClientRect().width, link: [...document.querySelectorAll('main a[href="article-temperature.html"]')].length }; });
      ok(`${dir || 'ko/'}${f}: new section renders, no sideways scroll`, !info.wide && info.tw > 200 && !errs.length, JSON.stringify(info));
      if (!dir) await q.screenshot({ path: root + '/art3/art_' + f.replace('.html', '.png') }); await q.close(); } }
  console.log(R.join('\n')); await b.close(); })();
