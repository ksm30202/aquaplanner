// guide search looks inside the guides. node r577a.js <ko|en|ja>
const { chromium } = require('playwright');
const attach = require('./serve.js');
(async () => {
  const lang = process.argv[2] || 'ko', L = lang === 'ko' ? '' : lang + '/';
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 780 }, locale: lang, serviceWorkers: 'block' });
  await attach(c);
  const p = await c.newPage(); let n = 0;
  p.on('pageerror', e => console.log('BAD', e.message)); p.on('request', r => { if (r.resourceType() === 'fetch') n++; });
  await p.goto('http://sj.test/' + L + 'articles.html'); await p.waitForTimeout(400);
  console.log(lang, 'fetches before use', n);
  const q = p.locator('#artSearch');
  for (const w of { ko: ['쉬리', '피라미', '밀어', '족대', '히터', '이끼', '새우', '안시', '암모니아', '쉬리 기포기', 'ㅎㅌ', '물', '없는말zz'], en: ['shiri', 'waders', 'heater', 'algae', 'eel', 'ph', 'betta', 'zzzz'], ja: ['シリ', 'しり', 'オイカワ', 'ヒーター', 'コケ', 'zzzz'] }[lang]) {
    await q.fill(w); await p.waitForTimeout(w === '쉬리' || w === 'shiri' || w === 'シリ' ? 900 : 120);
    console.log(lang, w, await p.locator('#artInfo').innerText(), await p.$$eval('article.card:not([hidden])', a => a.map(x => x.querySelector('a').getAttribute('href').replace(/article-|\.html/g, '')).join(' ')));
  }
  await p.locator('#artSearchClear').click(); console.log(lang, 'cleared', await p.locator('#artInfo').innerText(), await p.$eval('article.card a', a => a.getAttribute('href')), 'fetches', n);
  await b.close();
})();
