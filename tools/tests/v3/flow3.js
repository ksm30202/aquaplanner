const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await attach(ctx);
  const p = await ctx.newPage(); await p.goto('http://sj.test/'); await p.waitForTimeout(2000);
  console.log(await p.evaluate(() => { const e = [...document.querySelectorAll('*')].find(x => x.children.length < 3 && /실제 어항 관리 수첩/.test(x.textContent)); let c = e, path = []; for (let i = 0; i < 4 && c; i++) { path.push(c.tagName + '#' + c.id + '.' + c.className); c = c.parentElement; } return path.join(' < '); }));
  const el = p.locator('text=실제 어항 관리 수첩').first(); await el.scrollIntoViewIfNeeded(); await el.click(); await p.waitForTimeout(800);
  await p.evaluate(() => { const e = [...document.querySelectorAll('*')].find(x => x.children.length < 3 && /실제 어항 관리 수첩/.test(x.textContent)); e.scrollIntoView(); });
  await p.screenshot({ path: 'ux/22_care.png' });
  // empty state / first visitor flow: 직접 꾸미기
  await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
  await p.locator('button:has-text("직접 꾸미기")').first().click(); await p.waitForTimeout(900); await p.screenshot({ path: 'ux/23_diy.png' });
  await b.close(); })();
