const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true }); await attach(ctx);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const t0 = Date.now(); await p.goto('http://sj.test/'); await p.waitForLoadState('load'); const tLoad = Date.now() - t0; await p.waitForTimeout(2000);
  await p.screenshot({ path: 'ux/01_first.png' });
  await p.screenshot({ path: 'ux/02_full.png', fullPage: true });
  const m = await p.evaluate(() => {
    const vis = el => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
    const btns = [...document.querySelectorAll('button, a, [role=button], input, select')].filter(vis);
    const small = btns.filter(e => { const r = e.getBoundingClientRect(); return r.height < 32 || r.width < 32; }).map(e => (e.id || e.className || e.tagName) + ':' + Math.round(e.getBoundingClientRect().width) + 'x' + Math.round(e.getBoundingClientRect().height) + ' ' + (e.textContent || '').trim().slice(0, 12));
    const over = document.documentElement.scrollWidth > innerWidth;
    const tiny = [...document.querySelectorAll('body *')].filter(e => e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && vis(e) && parseFloat(getComputedStyle(e).fontSize) < 11).length;
    return { pageH: document.documentElement.scrollHeight, over, nBtn: btns.length, small: small.slice(0, 25), nSmall: small.length, tiny, imgs: performance.getEntriesByType('resource').length, bytes: Math.round(performance.getEntriesByType('resource').reduce((a, r) => a + (r.encodedBodySize || 0), 0) / 1024) };
  });
  console.log('load ms', tLoad, JSON.stringify(m, null, 1)); console.log('errs', errs);
  await b.close(); })();
