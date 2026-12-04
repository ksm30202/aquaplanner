// switching language away from English must not leave US units behind, and switching to English adds them
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const c = await b.newContext({ viewport: { width: 390, height: 844 } }); await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + root + '/sitev/site3/index.html?lang=en'); await p.waitForTimeout(800);
  await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('intermediate'); __R(); }); await p.waitForTimeout(300);
  await p.locator('#btnOpenLayoutShop').click(); await p.waitForTimeout(300);
  const us = () => p.evaluate(() => { const hits = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/°F\)|\d in\)| gal\)|GPH\)/.test(n.nodeValue) && !n.parentElement.closest('script,style')) hits.push(n.nodeValue.trim().slice(0, 50)); return hits; });
  const en = await us(); ok('English: US units present', en.length > 5, en.length);
  for (const lang of ['ko', 'ja']) { await p.selectOption('#selLang', lang); await p.waitForTimeout(500); const left = await us(); ok(`after switching to ${lang}: no US units left behind`, !left.length, JSON.stringify(left.slice(0, 5))); }
  await p.selectOption('#selLang', 'en'); await p.waitForTimeout(500); ok('back to English: US units return', (await us()).length > 5);
  const t0 = Date.now(); await p.evaluate(() => { for (let i = 0; i < 30; i++) __R(); }); ok('30 re-renders stay quick', Date.now() - t0 < 4000, (Date.now() - t0) + 'ms');
  ok('no page errors', !errs.length, errs.join('|')); console.log(R.join('\n')); await b.close(); })();
