// the /en/ and /ja/ copies of the app, served over http from the repository
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'); const ROOT = '/home/user/aquaplanner';
const MT = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.png': 'image/png' };
(async () => { const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u);
    fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': MT[path.extname(f)] || 'application/octet-stream' }); r.end(d); } }); });
  await new Promise(k => srv.listen(0, k)); const B = 'http://127.0.0.1:' + srv.address().port; const b = await chromium.launch();
  const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36';
  const open = async (url, o = {}) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, userAgent: o.ua || UA, locale: o.locale || 'ko-KR' }); if (o.init) await c.addInitScript(o.init); const p = await c.newPage(); const errs = [], bad = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('response', r => { if (r.url().startsWith(B) && r.status() >= 400) bad.push(r.url().replace(B, '') + ' ' + r.status()); });
    await c.route(u => !u.href.startsWith(B), r => r.fulfill({ status: 204, body: '' })); await p.goto(B + url); await p.waitForTimeout(o.wait || 900); return { c, p, errs, bad }; };
  for (const [lang, word] of [['en', 'Change Layout'], ['ja', 'レイアウト変更']]) {
    let { c, p, errs, bad } = await open(`/${lang}/`);
    const s = await p.evaluate(() => ({ lang: document.documentElement.lang, st: __S ? null : null, title: document.title, home: document.getElementById('txtHomeLayoutTitle').textContent, guide: document.getElementById('lnkGuide').href, icon: document.querySelector('link[rel=icon]').href, canon: document.querySelector('link[rel=canonical]').href, stats: !!window.sjTrack })).catch(async () => p.evaluate(() => ({ lang: document.documentElement.lang, title: document.title, home: document.getElementById('txtHomeLayoutTitle').textContent, guide: document.getElementById('lnkGuide').href, icon: document.querySelector('link[rel=icon]').href, canon: document.querySelector('link[rel=canonical]').href, stats: !!window.sjTrack })));
    ok(`/${lang}/ opens in its language for a Korean browser`, s.lang === lang && s.home.includes(word), JSON.stringify(s));
    ok(`/${lang}/ footer links and icon resolve from the site root`, s.guide === `${B}/${lang}/guide.html` && s.icon === B + '/img/logo.svg', s.guide + ' ' + s.icon);
    ok(`/${lang}/ canonical is its own address, statistics script loaded`, s.canon === `https://sujoda.kr/${lang}/` && s.stats, s.canon);
    if (lang === 'en') await p.screenshot({ path: process.argv[2] + '/art3/en_intro.png' });
    ok(`/${lang}/ intro is in its language`, await p.evaluate(() => /Skip|スキップ/.test(document.body.innerText)), '');
    // a preset with driftwood: the pictures load from the root
    await p.evaluate(() => document.querySelector('[data-start="close"]')?.click()); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector('[data-preset-open]').click()); await p.waitForTimeout(300);
    await p.locator('#presetModal [data-preset-apply]').first().click().catch(() => {}); await p.waitForTimeout(1500);
    const im = await p.evaluate(() => performance.getEntriesByType('resource').map(e => e.name).filter(n => /img\/(wood|stone)\//.test(n)).map(n => new URL(n).pathname));
    ok(`/${lang}/ pictures load from the root`, im.length > 0 && im.every(n => n.startsWith('/img/')), im.join(','));
    ok(`/${lang}/ nothing missing, no script errors`, !bad.length && !errs.length, bad.concat(errs).join('|'));
    if (lang === 'en') await p.screenshot({ path: process.argv[2] + '/art3/en_app.png' });
    await c.close();
    ({ c, p, errs, bad } = await open(`/${lang}/`, { ua: 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' }));
    ok(`/${lang}/ a crawler gets this language`, await p.evaluate(() => document.documentElement.lang) === lang); await c.close();
    ({ c, p } = await open(`/${lang}/`, { init: () => localStorage.setItem('aq_lang', 'ko') }));
    ok(`/${lang}/ a visitor who chose Korean keeps Korean`, await p.evaluate(() => document.documentElement.lang) === 'ko'); await c.close();
    ({ c, p } = await open(`/${lang}/?lang=ja`));
    ok(`/${lang}/ ?lang= still wins`, await p.evaluate(() => document.documentElement.lang) === 'ja'); await c.close();
  }
  let { c, p, errs, bad } = await open('/');
  ok('/ unchanged: Korean for a Korean browser', await p.evaluate(() => document.documentElement.lang) === 'ko' && !bad.length && !errs.length, bad.concat(errs).join('|')); await c.close();
  ({ c, p } = await open('/', { ua: 'Googlebot/2.1' })); ok('/ crawler gets Korean', await p.evaluate(() => document.documentElement.lang) === 'ko'); await c.close();
  ({ c, p } = await open('/', { locale: 'en-US' })); ok('/ English browser still gets English', await p.evaluate(() => document.documentElement.lang) === 'en'); await c.close();
  console.log(R.join('\n')); await b.close(); srv.close(); })();
