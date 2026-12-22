// screens a user opens, on a phone, one language per process: node ux2.js ko ; screenshots ux/s_<lang>_*.png, clipped / tiny targets listed
const { chromium } = require('playwright'); const attach = require('./serve.js'); const lang = process.argv[2] || 'ko';
(async () => { const b = await chromium.launch(); const errs = []; const ctx = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }); await attach(ctx); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  p.setDefaultTimeout(4000);
  const audit = () => p.evaluate(() => { const out = { clipped: [], tiny: [], off: [] }; const seen = new Set();
    for (const e of document.querySelectorAll('button, a, select, input, .item-name, h2, h3, small, span')) { const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) continue; const top = document.elementFromPoint(Math.min(innerWidth - 1, Math.max(0, r.left + r.width / 2)), r.top + r.height / 2); if (!top || !(e.contains(top) || top.contains(e))) continue;
      const t = (e.textContent || e.value || e.id || '').trim().slice(0, 28), cs = getComputedStyle(e); if (e.scrollWidth > e.clientWidth + 2 && cs.overflow !== 'visible' && cs.overflowX !== 'auto' && e.clientWidth > 0 && !seen.has('c' + t)) { seen.add('c' + t); out.clipped.push(t); }
      if (/BUTTON|SELECT/.test(e.tagName) && (r.height < 28 || r.width < 28) && !seen.has('t' + t)) { seen.add('t' + t); out.tiny.push(`${t}(${Math.round(r.width)}x${Math.round(r.height)})`); }
      if (r.right > innerWidth + 2 && /BUTTON|A/.test(e.tagName) && !e.closest('[style*=overflow],.scroll-x,.chips') && !seen.has('o' + t)) { seen.add('o' + t); out.off.push(t); } }
    return out; });
  const shot = async (n) => { await p.waitForTimeout(700); await p.screenshot({ path: `ux/s_${lang}_${n}.png` }); const a = await audit(); console.log(lang, n, 'clip', a.clipped.slice(0, 8).join(' | '), '; tiny', a.tiny.slice(0, 10).join(' | '), '; off', a.off.slice(0, 6).join(' | ')); };
  const close = async () => { await p.evaluate(() => { document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')); }); await p.waitForTimeout(200); };
  await p.goto('http://sj.test/' + (lang === 'ko' ? '' : lang + '/')); await p.waitForTimeout(2000);
  await shot('home'); await p.evaluate(() => scrollTo(0, 700)); await shot('home2'); await p.evaluate(() => scrollTo(0, 0));
  const cards = await p.evaluate(() => [...document.querySelectorAll('button')].filter(x => x.offsetParent && x.getBoundingClientRect().top < 1600).map(x => x.id || x.className + ':' + x.textContent.trim().slice(0, 14)).join(', ')); if (lang === 'ko') console.log(cards);
  for (const [n, re] of [['layout', /레이아웃 변경|Edit layout|Change layout|レイアウト変更/], ['fish', /생물 추가|Add animals|Add fish|生体を追加|生体追加/], ['detail', /^📋|상세$|Details$|詳細$/], ['recs', /다른 추천|Other|ほかのおすすめ|他のおすすめ/], ['ready', /준비물 목록|Shopping|準備/]]) {
    const ok = await p.evaluate((src) => { const re = new RegExp(src); const e = [...document.querySelectorAll('button, a')].find(x => x.offsetParent && re.test(x.textContent.trim())); if (!e) return false; e.click(); return true; }, re.source); if (!ok) { console.log(lang, n, 'NOT FOUND'); continue; } await shot(n); await close(); }
  console.log(lang, 'errs', errs.slice(0, 3)); await b.close(); })();
