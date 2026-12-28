// home guide cards + guide list as a phone visitor
const { chromium } = require('playwright');
const attach = require('./serve.js');
(async () => {
  const L = process.argv[2] || '';
  const lang = L ? L.slice(0, 2) : 'ko';
  let bad = 0;
  const B = (...a) => { bad++; console.log('BAD', lang, ...a); };
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 390, height: 780 }, locale: lang, serviceWorkers: 'block', hasTouch: true, isMobile: true });
  await attach(c);
  const p = await c.newPage();
  p.on('pageerror', e => B('err', e.message));
  p.on('response', r => { if (r.status() >= 400 && r.url().includes('sj.test')) B(r.status(), r.url()); });
  await p.goto('http://sj.test/' + L);
  await p.waitForTimeout(1800);
  const cards = await p.$$eval('.read-cards a', a => a.map(x => x.href));
  if (cards.length !== 6 || cards.some(h => !h.startsWith('http://sj.test/' + L + 'article-'))) B('cards', cards);
  const d = p.locator('#homeIntro details.intro-more');
  console.log(lang, 'open at start', await d.evaluate(e => e.open));
  await d.locator('summary').first().click();
  await p.waitForTimeout(250);
  if (await d.evaluate(e => e.open)) B('toggle did not close');
  for (const e of await p.$$('.read-cards img')) await e.scrollIntoViewIfNeeded();
  await p.waitForTimeout(700);
  const im = await p.$$eval('.read-cards img', a => a.filter(i => !i.naturalWidth).length);
  if (im) B('imgs', im);
  await p.locator('.read-cards a').nth(2).click();
  await p.waitForTimeout(700);
  if (!p.url().includes('article-native')) B('nav', p.url());
  await p.goBack();
  await p.waitForTimeout(1200);
  if (!await p.locator('.read-cards').isVisible()) B('back');
  await p.goto('http://sj.test/' + L + 'articles.html');
  await p.waitForTimeout(500);
  const vis = () => p.$$eval('article.card', a => a.filter(x => x.offsetParent).length);
  console.log(lang, 'list', await vis());
  const chips = p.locator('button').filter({ hasText: /\d+$/ });
  const n = await chips.count();
  for (let i = 0; i < n; i++) {
    const t = (await chips.nth(i).innerText()).replace(/\s+/g, ' ');
    await chips.nth(i).click();
    await p.waitForTimeout(80);
    const v = await vis();
    if (v !== Number(t.match(/(\d+)$/)[1])) B('chip', t, v);
  }
  if (n) await chips.first().click();
  const q = p.locator('input[type=search],input[type=text]').first();
  const words = { ko: ['전기', '쉬리', '없는말zz'], en: ['heater', 'zzzz'], ja: ['ヒーター', 'zzzz'] }[lang];
  for (const w of words) { await q.fill(w); await p.waitForTimeout(250); console.log(lang, w, await vis()); }
  await b.close();
  console.log(lang, 'bad', bad);
})();
