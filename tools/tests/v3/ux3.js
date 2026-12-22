// how far a phone user scrolls to the first animal / plant, and how much of the screen the pinned tank takes
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }); await attach(ctx); const p = await ctx.newPage(); await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  for (const mine of [0, 1]) { if (mine) { await p.evaluate(() => window.__SJ.applySetupPreset('beginner', true)); await p.waitForTimeout(400); }
    for (const [n, id] of [['fish', 'btnOpenFishShop'], ['layout', 'btnOpenLayoutShop']]) { await p.evaluate((id) => document.getElementById(id).click(), id); await p.waitForTimeout(900);
      const r = await p.evaluate(() => { const t = document.querySelector('.view-tools').getBoundingClientRect(), sv = document.getElementById('shopView'); const first = [...sv.querySelectorAll('*')].find(e => /cm · .*°C|item-spec|item-card|shop-card/.test(e.className + '') || (e.classList && e.classList.contains('item-spec'))); return { y: Math.round(scrollY), pinnedBottom: Math.round(t.bottom), first: first ? Math.round(first.getBoundingClientRect().top) + ' ' + first.className : null }; });
      console.log(mine ? 'own tank' : 'example', n, JSON.stringify(r)); await p.screenshot({ path: `ux/t_${n}${mine}.png` });
      await p.evaluate(() => { const e = document.getElementById('shopView'); scrollBy(0, 420); }); await p.waitForTimeout(500); await p.screenshot({ path: `ux/t_${n}${mine}b.png` });
      await p.evaluate(() => document.getElementById('btnShopBack')?.click()); await p.waitForTimeout(400); } }
  await b.close(); })();
