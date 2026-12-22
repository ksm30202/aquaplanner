// a first visit as a user: weight + time of the photo look, and the main screens on a phone and a PC → ux/u_*.png
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const errs = [];
  for (const [tag, vp, mob] of [['m', { width: 390, height: 780 }, true], ['d', { width: 1280, height: 800 }, false]]) for (const real of [0, 1]) {
    const ctx = await b.newContext({ viewport: vp, hasTouch: mob, isMobile: mob }); await attach(ctx); const p = await ctx.newPage(); let kb = 0, n = 0, bad = [];
    p.on('pageerror', e => errs.push(tag + real + ' ' + e.message)); p.on('response', async r => { try { const u = r.url(); if (r.status() >= 400) bad.push(u); if (/img\/sprite/.test(u)) { n++; kb += (await r.body()).length / 1024; } } catch (_) {} });
    if (real) await ctx.addInitScript(() => { try { if (!localStorage.getItem('x0')) { localStorage.setItem('aq_real_dev', '1'); localStorage.setItem('x0', '1'); } } catch (_) {} });
    await p.goto('http://sj.test/'); await p.waitForTimeout(3000); await p.screenshot({ path: `ux/u_${tag}${real}_first.png` });
    await p.evaluate(() => window.__SJ.applySetupPreset('intermediate', true)); await p.waitForTimeout(2500); await p.screenshot({ path: `ux/u_${tag}${real}_set.png` });
    console.log(tag, real ? 'photo' : 'drawn', 'sprite files', n, Math.round(kb) + 'KB', '4xx', bad.length, bad.slice(0, 3).join(' '), 'overflowX', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)); await ctx.close(); }
  console.log('errs', errs.slice(0, 5)); await b.close(); })();
