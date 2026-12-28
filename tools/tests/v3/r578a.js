// guide list + home cards: back after a search, large text, slow and failing network, keyboard, dark. node r578a.js <ko|en|ja>
const { chromium } = require('playwright');
const attach = require('./serve.js');
(async () => {
  const lang = process.argv[2] || 'ko', L = lang === 'ko' ? '' : lang + '/';
  const word = { ko: '쉬리', en: 'shiri', ja: 'シリ' }[lang];
  let bad = 0; const B = (...a) => { bad++; console.log('BAD', lang, ...a); };
  const b = await chromium.launch();
  const mk = async o => { const c = await b.newContext({ viewport: { width: 390, height: 780 }, locale: lang, serviceWorkers: 'block', ...o }); await attach(c); const p = await c.newPage(); p.on('pageerror', e => B('err', e.message)); return p; };
  const U = 'http://sj.test/' + L;
  // back after a search
  let p = await mk({});
  await p.goto(U + 'articles.html'); await p.waitForTimeout(300);
  await p.fill('#artSearch', word); await p.waitForTimeout(900);
  const before = await p.locator('article.card:not([hidden])').count();
  await p.locator('article.card:not([hidden]) h3 a').first().click(); await p.waitForTimeout(500);
  if (!p.url().includes('native')) B('opened', p.url());
  await p.goBack(); await p.waitForTimeout(600);
  const v = await p.inputValue('#artSearch'), after = await p.locator('article.card:not([hidden])').count();
  console.log(lang, 'back: box', JSON.stringify(v), 'cards', before, '->', after);
  if (v && after !== before) B('box and list differ');
  // category + search together, then clear
  await p.fill('#artSearch', ''); await p.locator('.gtabs button').nth(2).click(); await p.fill('#artSearch', word); await p.waitForTimeout(900);
  console.log(lang, 'gear +', word, await p.locator('#artInfo').innerText());
  await p.locator('#artSearchClear').click(); const g = await p.locator('article.card:not([hidden])').count(), want = Number((await p.locator('.gtabs button').nth(2).innerText()).match(/\d+/)[0]);
  if (g !== want) B('clear keeps category', g, want);
  // slow network: the note while reading, then the result
  p = await mk({});
  await p.goto(U + 'articles.html'); await p.waitForTimeout(300);
  await p.route('**/article-*.html', async r => { await new Promise(f => setTimeout(f, 900)); await r.fallback(); });
  await p.fill('#artSearch', word); await p.waitForTimeout(150); console.log(lang, 'slow:', await p.locator('#artInfo').innerText());
  await p.waitForTimeout(4500); console.log(lang, 'slow end:', await p.locator('#artInfo').innerText());
  // network gone
  p = await mk({});
  await p.goto(U + 'articles.html'); await p.waitForTimeout(300);
  await p.route('**/article-*.html', r => r.abort());
  await p.fill('#artSearch', word); await p.waitForTimeout(900); console.log(lang, 'gone:', await p.locator('#artInfo').innerText());
  // coming back online: can it still search inside?
  await p.unroute('**/article-*.html'); await p.fill('#artSearch', ''); await p.locator('#artSearch').blur(); await p.waitForTimeout(3000); await p.fill('#artSearch', word); await p.waitForTimeout(900);
  console.log(lang, 'net back:', await p.locator('#artInfo').innerText());
  // large text and narrow screens, both pages, light and dark
  for (const [w, f] of [[320, 100], [360, 150], [390, 200], [768, 100], [1024, 130]]) for (const cs of ['light', 'dark']) {
    p = await mk({ viewport: { width: w, height: 780 }, colorScheme: cs });
    for (const u of ['', 'articles.html', 'article-native.html', 'article-cycle.html']) {
      await p.goto(U + u); if (f !== 100) await p.addStyleTag({ content: `html{font-size:${f}%!important}` }); await p.waitForTimeout(u ? 200 : 900);
      const o = await p.evaluate(() => { const W = document.documentElement.clientWidth, R = []; for (const e of document.querySelectorAll('.read-cards *, .read-more a, article.card *, .simfig *, .ph-grid *')) { if (e.closest('.simtab') || e.closest('svg') || !e.offsetParent) continue; const r = e.getBoundingClientRect(); if (r.width && r.right > W + 1) R.push(e.tagName + ':' + e.textContent.slice(0, 20)); if (/^(B|SPAN|H3|P)$/.test(e.tagName) && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') R.push('cut ' + e.textContent.slice(0, 24)); } return R.slice(0, 3); });
      if (o.length) B(w, f + '%', cs, u || 'home', o);
    }
    await p.context().close();
  }
  await b.close(); console.log(lang, 'bad', bad);
})();
