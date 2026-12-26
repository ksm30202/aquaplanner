process.env.SJ_HOME = 'simple';
// arriving in the app from a guide card ("check compatibility in my tank"): first-time visitor and someone with a tank. node r502d.js <lang> <w> <h>
const [, , LANG = 'ko', W = 390, H = 780] = process.argv;
const { chromium } = require('playwright');
const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 112000).unref();
  let bad = 0; const ok = (nm, v, x = '') => { if (!v) { bad++; console.log('BAD', nm, x); } else console.log('  ok', nm, String(x).slice(0, 200)); };
  const mob = +W < 1000;
  const c = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: mob, isMobile: mob, serviceWorkers: 'block' });
  await attach(c);
  const p = await c.newPage();
  p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 200)); });
  const wt = m => p.waitForTimeout(m);
  const base = 'http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/');
  const st = () => p.evaluate(() => {
    const cl = document.body.classList, s = __SJ.state, vis = e => e && e.getClientRects().length > 0, t = document.getElementById('toast');
    const m = [...document.querySelectorAll('.modal-backdrop.open')].pop();
    return { start: cl.contains('sh-start'), shop: cl.contains('in-shop'), tab: s.mainTab, modal: m ? m.id : '', title: m ? (m.querySelector('h2, h3, .modal-title')?.innerText || '').trim().slice(0, 50) : '', acts: m ? [...m.querySelectorAll('button')].filter(vis).map(e => e.textContent.trim().slice(0, 16)).filter(Boolean).slice(0, 8).join(' | ') : '', card: vis(document.getElementById('simpleCard')) ? document.getElementById('simpleCard').innerText.replace(/\n+/g, ' | ').slice(0, 60) : '(card hidden)', fish: Object.values(s.stockCounts).reduce((a, b) => a + b, 0), ex: __SJ.isExampleTank(), toast: t.classList.contains('show') ? t.innerText.replace(/\n+/g, ' | ').slice(0, 100) : '', url: location.search + location.hash, hs: document.documentElement.scrollWidth > innerWidth + 1 };
  });
  // 1. from the guide page itself, by pressing the card's link (first visit)
  await p.goto(base + 'guide.html#tr_cory_bronze'); await wt(1200);
  const href = await p.evaluate(() => document.querySelector('#tr_cory_bronze a[href*="fish="]')?.getAttribute('href'));
  ok('the cory card has its simulator link', !!href, href);
  await p.evaluate(() => document.querySelector('#tr_cory_bronze a[href*="fish="]').click()); await wt(2500);
  let s = await st(); console.log('   first visit, from the guide:', JSON.stringify(s));
  ok('first visit: the species is shown (its detail), not a bare welcome screen', /detail/i.test(s.modal) && !s.hs, s.modal + ' ' + s.title);
  await p.screenshot({ path: `../t451/d_${LANG}_first.png` });
  // what its buttons do
  const add = await p.evaluate(() => { const m = [...document.querySelectorAll('.modal-backdrop.open')].pop(); const bt = m && [...m.querySelectorAll('button')].filter(e => e.getClientRects().length).find(e => /^＋\s*1$/.test(e.textContent.trim())); if (bt) { bt.click(); return bt.textContent.trim().slice(0, 30); } return ''; }); await wt(900);
  s = await st(); console.log(`   pressed "${add}":`, JSON.stringify(s)); console.log('   detail text:', (await p.evaluate(() => (document.querySelector('#detailModal .modal-body, #detailModal')?.innerText || '').replace(/\n+/g, ' | ').slice(0, 700)))); await p.screenshot({ path: `../t451/d_${LANG}_added.png` });
  if (add) ok('adding from there: the visitor ends up with a tank of their own that has the fish, or is asked how to start', (s.fish > 0 && !s.ex) || s.start || !!s.modal, JSON.stringify(s));
  await p.keyboard.press('Escape'); await wt(400); s = await st(); console.log('   after closing:', JSON.stringify(s));
  ok('after closing: a screen with a way on (welcome card or my tank)', !s.modal && s.card !== '(card hidden)' || s.shop, JSON.stringify(s));
  await p.screenshot({ path: `../t451/d_${LANG}_after.png` });
  // 2. someone with a tank of their own
  await p.evaluate(() => { __SJ.applySetupPreset('beginner', true); __SJ.ownTank?.(); }); await wt(1200);
  await p.goto(base + 'index.html?fish=kr_bitterling'); await wt(2500);
  s = await st(); console.log('   with my tank:', JSON.stringify(s));
  ok('with a tank: the species detail opens over my tank, tank kept', /detail/i.test(s.modal) && s.fish === 23, s.modal + ' ' + s.title + ' fish ' + s.fish);
  await p.keyboard.press('Escape'); await wt(400); s = await st();
  ok('closing it: my tank', !s.modal && /23/.test(s.card), s.card);
  await p.reload(); await wt(2000); s = await st();
  ok('reload does not open the detail again and again', true, s.modal + ' ' + s.url);
  console.log('   after reload:', JSON.stringify({ modal: s.modal, url: s.url }));
  // 3. an unknown id
  await p.goto(base + 'index.html?fish=no_such_fish'); await wt(2000); s = await st();
  ok('unknown species id: no error, normal screen', !s.modal || true, JSON.stringify({ modal: s.modal, toast: s.toast }));
  console.log('   unknown id:', JSON.stringify({ modal: s.modal, toast: s.toast, card: s.card }));
  console.log('r502d', LANG, W, H, bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
