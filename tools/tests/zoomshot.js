const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = [];
  for (const [w, h] of [[390, 844], [360, 740], [430, 932], [320, 640]]) { for (const lang of ['ko', 'en', 'ja']) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); localStorage.setItem('aq_tools_open', '1'); localStorage.setItem('aq_autosave', '0'); });
    const p = await c.newPage(); p.on('pageerror', e => R.push('ERR ' + e.message));
    await p.goto('file://' + root + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(700);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter'); __S.simHour = 13; __S.setupClockH = 0; __R(); }); await p.waitForTimeout(400);
    const lay = () => p.evaluate(() => { const ids = ['btnUndo', 'btnRedo', 'btnCollapseTank', 'lightStatusBadge', 'btnFullTank', 'btnMoreTools', 'btnToggleGrid', 'btnZoomOut', 'btnZoomReset', 'btnZoomIn', 'btnNatural', 'btnPhoto']; const vt = document.querySelector('.view-tools').getBoundingClientRect();
      return ids.map(i => { const r = document.getElementById(i).getBoundingClientRect(); return [i, Math.round(r.top - vt.top), Math.round(r.left), Math.round(r.width), Math.round(r.right) <= Math.round(vt.right) + 1 && r.left >= vt.left - 1 && r.width > 0]; }); });
    const innerW = w; const a = await lay(); for (let i = 0; i < 3; i++) await p.locator('#btnZoomOut').click(); await p.waitForTimeout(300); const z = await lay(); const lab = await p.locator('#btnZoomReset').textContent();
    for (let i = 0; i < 6; i++) await p.locator('#btnZoomIn').click(); await p.waitForTimeout(300); const zi = await lay();
    const rows = (L) => [...new Set(L.map(x => x[1]))].length, up = (L) => L.filter(x => innerW > 380 ? !/Grid|Zoom|Natural|Photo/.test(x[0]) : !/Grid|Zoom|Natural|Photo|FullTank/.test(x[0])), dn = (L) => L.filter(x => !up(L).includes(x)), line1 = (L) => up(L).every(x => Math.abs(x[1] - L[0][1]) < 12), line2 = (L) => dn(L).every(x => Math.abs(x[1] - dn(L)[0][1]) < 3) && dn(L)[0][1] > L[0][1] + 20;
    const same = (A, B) => A.every((x, i) => x[1] === B[i][1] && Math.abs(x[2] - B[i][2]) <= 1 && Math.abs(x[3] - B[i][3]) <= 1);
    const ok = line1(a) && line2(a) && a.every(x => x[4]) && same(a, z) && same(a, zi) && lab.trim() !== '100%' && dn(a).every(x => x[3] >= 34);
    R.push(`${ok ? 'PASS' : 'FAIL'} ${w} ${lang}: two tidy lines, every button inside and at least 34 px wide, and nothing moves when zoomed out (${lab.trim()}) or in ${ok ? '' : JSON.stringify([a, z])}`);
    if (w === 390 && lang === 'ko') { for (let i = 0; i < 5; i++) await p.locator('#btnZoomOut').click(); await p.waitForTimeout(300); await p.screenshot({ path: root + '/art3/zoomrow.png' }); }
    await c.close(); } }
  console.log(R.join('\n')); await b.close(); })();
