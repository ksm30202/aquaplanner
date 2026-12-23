// a visitor's walk, only through what can be seen and tapped; every step a picture: node walk.js
const { chromium } = require('playwright'); const attach = require('./serve.js'); let n = 0;
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ko-KR', permissions: ['clipboard-read', 'clipboard-write'] }); await attach(ctx); const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('dialog', d => { console.log('dialog', d.message().slice(0, 100)); d.accept(); });
 const shot = async (t) => { await p.waitForTimeout(700); await p.screenshot({ path: `ux/w${String(n).padStart(2, '0')}.png` }); console.log(n++, t, await p.evaluate(() => Math.round(scrollY) + '/' + document.documentElement.scrollHeight)); };
 const tap = async (sel, t) => { try { await p.locator(sel).locator('visible=true').first().tap({ timeout: 3000 }); } catch (e) { console.log('CANNOT', sel, e.message.split('\n')[0].slice(0, 90)); } await shot(t || sel); };
 await p.goto('http://sj.test/'); await p.waitForTimeout(2000); await shot('first');
 await tap('[data-ex="diy"]', 'build my own'); await p.evaluate(() => scrollBy(0, 500)); await shot('scroll');
 await tap('text=다음', 'next?');
 await p.goto('http://sj.test/'); await p.waitForTimeout(1500); await tap('[data-ex="presets"]', 'setups'); await tap('text=이 세팅', 'pick setup'); await tap('text=적용', 'apply');
 await p.evaluate(() => { document.querySelectorAll('.modal.open').forEach(m => m.classList.remove('open')); }); await p.evaluate(() => scrollTo(0, 700)); await shot('home 2'); await p.evaluate(() => scrollTo(0, 1500)); await shot('home 3'); await p.evaluate(() => scrollTo(0, 2300)); await shot('home 4');
 await b.close(); })();
