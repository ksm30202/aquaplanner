// the guide (dex) page as a visitor: tabs, search, pager, card links, images, overflow. node r501g.js <lang> <w> <h>
const [, , LANG = 'ko', W = 390, H = 780] = process.argv;
const { chromium } = require('playwright');
const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 112000).unref();
  let bad = 0; const ok = (nm, v, x = '') => { if (!v) { bad++; console.log('BAD', nm, x); } else console.log('  ok', nm, String(x).slice(0, 140)); };
  const mob = +W < 1000;
  const c = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: mob, isMobile: mob, serviceWorkers: 'block' });
  await attach(c);
  const p = await c.newPage();
  p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 200)); });
  const fails = []; p.on('response', r => { if (r.status() >= 400 && /sj\.test/.test(r.url())) fails.push(r.status() + ' ' + r.url().slice(14, 80)); });
  const wt = m => p.waitForTimeout(m);
  const base = 'http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/');
  const st = () => p.evaluate(() => {
    const vis = e => e.getClientRects().length > 0;
    const cards = [...document.querySelectorAll('#guideList .card.g')].filter(vis);
    return { n: cards.length, first: cards[0]?.id || '', info: (document.getElementById('gInfo')?.innerText || '').trim().slice(0, 60), pager: [...document.querySelectorAll('.pager button, .pager a')].filter(vis).map(e => e.textContent.trim()).join(' ').slice(0, 60), tabs: [...document.querySelectorAll('.gtabs .gt')].map(e => (e.classList.contains('on') ? '*' : '') + e.textContent.trim().slice(0, 12)).join(' | '), hs: document.documentElement.scrollWidth > innerWidth + 1, y: Math.round(scrollY), hash: location.hash };
  });
  await p.goto(base + 'guide.html'); await wt(1200);
  let s = await st(); console.log('   start', JSON.stringify(s));
  ok('cards are shown, a page at a time', s.n > 0 && s.n <= 40 && !s.hs, s.n);
  // images of the first page load
  const imgs = await p.evaluate(async () => { const out = []; for (const im of [...document.querySelectorAll('#guideList .card.g')].filter(e => e.getClientRects().length).map(e => e.querySelector('img')).filter(Boolean)) { im.scrollIntoView(); await new Promise(r => setTimeout(r, 30)); } await new Promise(r => setTimeout(r, 900)); for (const im of [...document.querySelectorAll('#guideList .card.g img')].filter(e => e.getClientRects().length)) if (!(im.complete && im.naturalWidth > 0)) out.push(im.getAttribute('src')); return out; });
  ok('every picture on the page loaded', !imgs.length, imgs.slice(0, 4).join(','));
  // each tab
  const nt = await p.$$eval('.gtabs .gt', es => es.length);
  for (let i = 0; i < nt; i++) {
    await p.evaluate((i) => document.querySelectorAll('.gtabs .gt')[i].click(), i); await wt(350);
    s = await st(); ok(`tab ${i + 1} shows cards`, s.n > 0 && !s.hs, `${s.tabs.split(' | ')[i]} n=${s.n} ${s.info}`);
  }
  await p.evaluate(() => document.querySelectorAll('.gtabs .gt')[0].click()); await wt(300);
  // pager: next page changes cards and the view starts at the list top
  s = await st(); const f0 = s.first;
  const hasNext = await p.evaluate(() => { const bs = [...document.querySelectorAll('.pager button, .pager a')].filter(e => e.getClientRects().length && !e.disabled); const n = bs.find(e => /›|»|다음|Next|次/.test(e.textContent)) || bs.find(e => e.textContent.trim() === '2'); if (!n) return false; n.scrollIntoView({ block: 'center' }); n.click(); return true; }); await wt(500);
  if (hasNext) { s = await st(); const top = await p.evaluate(() => { const r = document.getElementById('guideList').getBoundingClientRect(); return Math.round(r.top); }); ok('next page: other cards, and the view is back at the top of the list', s.first !== f0 && top > -200 && top < innerHeightGuess(+H), `first ${s.first} listTop ${top}`); await p.reload(); await wt(1000); const r = await st(); ok('reload stays on that page', r.first === s.first, `${r.first} vs ${s.first} ${r.hash}`); await p.goto(base + 'guide.html'); await wt(1000); } else console.log('   (no pager)');
  // search: a name, a partial, nothing
  const q = { ko: ['네온', 'ㄴㅇ', '코리', 'zzzz없음'], en: ['neon', 'cory', 'tetra', 'zzzzq'], ja: ['ネオン', 'ねおん', 'コリ', 'zzzzq'] }[LANG];
  for (const term of q) { await p.fill('#gSearch', term); await wt(450); s = await st(); const none = /zzzz/.test(term); const empty = await p.evaluate(() => [...document.querySelectorAll('#guideList ~ *, #gInfo, .g-empty, #gEmpty')].filter(e => e.getClientRects().length).map(e => e.innerText.trim().slice(0, 50)).join(' / ')); ok(`search "${term}"`, none ? s.n === 0 && empty.length > 0 : s.n > 0, `n=${s.n} ${s.info} ${none ? '| says: ' + empty : ''}`); }
  await p.fill('#gSearch', ''); await wt(400); s = await st(); ok('clearing the search brings the list back', s.n > 0, s.n);
  // a card: its links
  const links = await p.evaluate(() => { const card = [...document.querySelectorAll('#guideList .card.g')].find(e => e.getClientRects().length && e.querySelector('a[href]')); return card ? [...card.querySelectorAll('a[href]')].map(a => a.getAttribute('href') + ' :: ' + a.textContent.trim().slice(0, 24)) : []; });
  console.log('   card links:', links.join(' | ').slice(0, 300));
  for (const l of links.slice(0, 3)) { const href = l.split(' :: ')[0]; const r = await p.request.get(new URL(href, p.url()).href).catch(() => null); ok('card link opens: ' + href.slice(0, 50), r && r.status() === 200, r && r.status()); }
  // deep link to a card by id
  await p.goto(base + 'guide.html#tr_cory_bronze'); await wt(1200);
  const deep = await p.evaluate(() => { const e = document.getElementById('tr_cory_bronze'); if (!e) return { none: true }; const r = e.getBoundingClientRect(); return { vis: e.getClientRects().length > 0, top: Math.round(r.top), h: innerHeight }; });
  ok('a link to one species shows that card on screen', deep.vis && deep.top > -50 && deep.top < deep.h, JSON.stringify(deep));
  await p.screenshot({ path: `../t451/g_${LANG}_${W}.png` });
  ok('no failed requests', !fails.length, fails.slice(0, 4).join(' | '));
  console.log('r501g', LANG, W, H, bad, 'bad');
  await b.close();
  function innerHeightGuess(h) { return h; }
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
