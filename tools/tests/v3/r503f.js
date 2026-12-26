// species pages and articles on a narrow phone: sideways overflow, pictures, internal links, text cut. node r503f.js <lang> <w> <part> <parts>
const [, , LANG = 'ko', W = 320, PART = 0, PARTS = 1] = process.argv;
const fs = require('fs');
const { chromium } = require('playwright');
const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 114000).unref();
  let bad = 0;
  const c = await b.newContext({ viewport: { width: +W, height: 700 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' });
  await attach(c);
  const p = await c.newPage();
  let cur = ''; p.on('pageerror', e => { bad++; console.log('BAD err', cur, e.message.slice(0, 160)); });
  const dir = '/home/user/aquaplanner/' + (LANG === 'ko' ? '' : LANG + '/');
  const all = fs.readdirSync(dir).filter(f => /^(fish-|article-).*\.html$|^(articles|about|privacy|terms|devlog)\.html$/.test(f)).sort();
  const files = all.filter((f, i) => i % +PARTS === +PART);
  const seen = new Map(); let n = 0;
  for (const f of files) {
    cur = f;
    await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/') + f, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(260);
    const r = await p.evaluate(async () => {
      const out = [];
      if (document.documentElement.scrollWidth > innerWidth + 1) {
        const wide = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > innerWidth + 1; }).filter(e => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') return false; } return true; }).slice(0, 2).map(e => (e.tagName + '.' + (e.className || '')).slice(0, 40) + ' right ' + Math.round(e.getBoundingClientRect().right));
        out.push('sideways scroll: ' + wide.join(' ; '));
      }
      for (const im of document.images) { if (im.loading === 'lazy' && !im.complete) { im.loading = 'eager'; } }
      await new Promise(r => setTimeout(r, 250));
      const broken = [...document.images].filter(im => im.getAttribute('src') && !(im.complete && im.naturalWidth > 0)).map(im => im.getAttribute('src').slice(0, 50));
      if (broken.length) out.push('picture not loaded: ' + broken.slice(0, 3).join(','));
      const h1 = document.querySelector('h1'); if (!h1 || !h1.innerText.trim()) out.push('no heading');
      const links = [...new Set([...document.querySelectorAll('a[href]')].map(a => a.href).filter(h => /^http:\/\/sj\.test\//.test(h)).map(h => h.split('#')[0]))];
      const hashes = [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href').slice(1)).filter(x => x && !document.getElementById(decodeURIComponent(x)) && !/^(s=|p=)/.test(x));
      if (hashes.length) out.push('link to a missing spot on the page: #' + hashes.slice(0, 3).join(', #'));
      return { out, links };
    });
    for (const o of r.out) { bad++; console.log('BAD', f, o); }
    for (const l of r.links) { if (!seen.has(l)) seen.set(l, f); }
    n++;
  }
  // every internal link met on the way, opened once
  const urls = [...seen.keys()];
  const res = await p.evaluate(async (urls) => { const out = []; for (let i = 0; i < urls.length; i += 12) { await Promise.all(urls.slice(i, i + 12).map(async u => { try { const r = await fetch(u, { method: 'GET' }); if (!r.ok) out.push(r.status + ' ' + u); } catch (e) { out.push('ERR ' + u); } })); } return out; }, urls);
  for (const x of res) { bad++; console.log('BAD dead link', x.replace('http://sj.test', ''), 'on', seen.get(x.split(' ')[1])); }
  console.log('r503f', LANG, W, `part ${PART}/${PARTS}`, 'pages', n, 'links', urls.length, bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
