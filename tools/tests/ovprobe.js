const { chromium } = require('playwright'); const S = process.argv[2]; const w = +process.argv[3] || 360;
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: w, height: 844 }, userAgent: 'Mozilla/5.0 Chrome/131 Mobile' });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); localStorage.setItem('aq_autosave', '1'); });
  const p = await c.newPage(); await p.goto('file://' + S + '/site3/index.html?lang=ko'); await p.waitForTimeout(800);
  await p.locator('[data-start="fish"]').click(); await p.locator('#presetModal button:visible').filter({ hasText: /적용/ }).nth(2).click(); await p.waitForTimeout(600); await p.evaluate(() => scrollTo(0, 0));
  const o = await p.evaluate(() => { const v = document.querySelector('.view-tools'); const btns = [...v.querySelectorAll('button')]; const out = [];
    for (let i = 0; i < btns.length; i++) for (let j = i + 1; j < btns.length; j++) { const a = btns[i].getBoundingClientRect(), c = btns[j].getBoundingClientRect(); if (a.right > c.left + 0.5 && c.right > a.left + 0.5 && a.bottom > c.top && c.bottom > a.top) out.push([btns[i].id || btns[i].className, btns[j].id || btns[j].className, [a.left, a.right, a.top, a.bottom].map(Math.round), [c.left, c.right, c.top, c.bottom].map(Math.round)]); }
    return { cls: document.body.className, out, kids: [...v.children].map(k => [k.id || k.className, k.offsetParent ? [k.getBoundingClientRect().left, k.getBoundingClientRect().right, k.getBoundingClientRect().top].map(Math.round) : 'hidden']) }; });
  console.log(JSON.stringify(o, null, 0)); const r = await p.evaluate(() => document.querySelector('.view-tools').getBoundingClientRect().top);
  await p.screenshot({ path: S + '/art3/ovprobe.png', clip: { x: 0, y: Math.max(0, r - 20), width: w, height: 200 } }); await b.close(); })();
