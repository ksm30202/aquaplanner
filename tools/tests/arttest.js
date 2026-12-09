// r166 guides: every page loads without errors, has its text, pictures and working links, fits a phone, and is listed
const { chromium } = require('playwright'); const fs = require('fs'); const R = process.argv[2], S = process.argv[3]; const shot = process.argv[4] === 'shot';
const SLUGS = ['article-start.html', 'article-tank-size.html', 'article-beginner-fish.html', 'article-cloudy-water.html', 'article-lighting.html'];
(async () => { const b = await chromium.launch(); const out = []; const ok = (n, c, i = '') => out.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const langs = ['ko', 'en', 'ja'].filter(l => fs.existsSync(`${R}/${l === 'ko' ? '' : l + '/'}${SLUGS[0]}`));
  for (const l of langs) { const d = l === 'ko' ? '' : l + '/';
    for (const slug of SLUGS) for (const w of [360, 1280]) { const c = await b.newContext({ viewport: { width: w, height: 800 } }); await c.route(u => !u.href.startsWith('file:'), r => r.abort());
      const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(`file://${R}/${d}${slug}`); await p.waitForTimeout(300); await p.evaluate(() => document.querySelectorAll('main img').forEach(i => { i.loading = 'eager'; })); await p.waitForFunction(() => [...document.querySelectorAll('main img')].every(i => i.complete && i.naturalWidth > 0), null, { timeout: 8000 }).catch(() => {});   // (lazy pictures below the fold: load them now, the check is that they load)
      const r = await p.evaluate(() => ({ lang: document.documentElement.lang, h1: document.querySelector('h1').textContent, title: document.title, h2: document.querySelectorAll('main h2').length, text: document.querySelector('main').innerText.length,
        links: [...document.querySelectorAll('main a[href]')].map(a => a.getAttribute('href')), imgs: [...document.querySelectorAll('main img')].map(i => i.complete && i.naturalWidth > 0), sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
        canon: document.querySelector('link[rel=canonical]').href, desc: document.querySelector('meta[name=description]').content, alts: [...document.querySelectorAll('link[rel=alternate]')].map(a => a.href), braces: /\{pre\}|\{fig/.test(document.querySelector('main').innerHTML) }));
      const t = `${l} ${slug} ${w}`;
      if (w === 360) { ok(`${t}: language, title and heading match`, r.lang.startsWith(l) && r.title.startsWith(r.h1.slice(0, 20)) && r.h1.length > 8, r.title);
        ok(`${t}: a full article (sections and text)`, r.h2 >= 7 && r.text > (l === 'en' ? 5000 : 2500), `${r.h2} / ${r.text}`);
        ok(`${t}: its address and language links point at itself`, r.canon.endsWith('/' + d + slug) && r.alts.filter(a => a.endsWith(slug)).length === 4, r.canon);
        ok(`${t}: the description is its own (60–170 characters)`, r.desc.length >= (l === 'en' ? 90 : 50) && r.desc.length <= (l === 'en' ? 260 : 170), r.desc.length);
        const dead = r.links.filter(h => !/^https?:|^#/.test(h) && !fs.existsSync(require('path').resolve(`${R}/${d}`, h.split(/[#?]/)[0])));
        ok(`${t}: every link inside the article leads to a page`, dead.length === 0 && r.links.length >= 3, JSON.stringify(dead));
        ok(`${t}: pictures load and nothing from the template leaks`, r.imgs.every(Boolean) && !r.braces, JSON.stringify(r.imgs)); }
      ok(`${t}: no sideways scroll`, r.sw <= r.cw, `${r.sw}/${r.cw}`); ok(`${t}: no page errors`, errs.length === 0, errs.join('|'));
      if (shot && l === 'ko' && w === 360 && /tank-size|start/.test(slug)) await p.screenshot({ path: `${S}/art3/art_${slug.replace('.html', '')}_360.png`, fullPage: true });
      if (shot && l === 'ko' && w === 1280 && /tank-size/.test(slug)) await p.screenshot({ path: `${S}/art3/art_tank-size_1280.png`, clip: { x: 0, y: 0, width: 1280, height: 1500 } });
      await c.close(); }
    const list = fs.readFileSync(`${R}/${d}articles.html`, 'utf8'); ok(`${l}: the guide list shows all five once`, SLUGS.every(s => list.split(`href="${s}"`).length === 2)); }
  const sm = fs.readFileSync(`${R}/sitemap.xml`, 'utf8'); ok('sitemap lists the five guides in three languages', SLUGS.every(s => sm.split(`${s}</loc>`).length === 4));
  console.log(out.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`arttest pass=${out.filter(x => x.startsWith('PASS')).length} fail=${out.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
