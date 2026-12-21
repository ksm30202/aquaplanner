const { chromium } = require('playwright'); const attach = require('./serve.js'); const fs = require('fs'), path = require('path');
const ROOT = '/home/user/aquaplanner';
const pages = []; for (const d of ['', 'en/', 'ja/']) for (const f of fs.readdirSync(path.join(ROOT, d))) if (f.endsWith('.html')) pages.push(d + f);
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 } }); await attach(ctx);
  const bad = {}, links = new Set(), errs = []; let n = 0;
  const p = await ctx.newPage(); let cur = '';
  p.on('pageerror', e => errs.push(cur + ': ' + e.message.slice(0, 120)));
  p.on('response', r => { const u = new URL(r.url()); if (u.hostname === 'sj.test' && r.status() >= 400) (bad[u.pathname] = bad[u.pathname] || new Set()).add(cur); });
  for (const pg of pages) { cur = pg; if (/^(en\/|ja\/)?index\.html$/.test(pg)) continue;
    try { await p.goto('http://sj.test/' + pg, { waitUntil: 'load', timeout: 15000 }); } catch (e) { errs.push(pg + ' timeout'); continue; }
    n++;
    (await p.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => a.href))).forEach(h => { const u = new URL(h); if (u.hostname === 'sj.test') links.add(u.pathname); });
    const broken = await p.evaluate(() => [...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.src).map(i => i.src));
    broken.forEach(s => (bad['IMG ' + new URL(s).pathname] = bad['IMG ' + new URL(s).pathname] || new Set()).add(pg));
  }
  const missing = [...links].filter(l => { let f = path.join(ROOT, decodeURIComponent(l)); if (l.endsWith('/')) f = path.join(f, 'index.html'); return !fs.existsSync(f); });
  console.log('pages', n, 'internal links', links.size);
  console.log('missing link targets', missing.length, missing.slice(0, 20));
  console.log('4xx', Object.entries(bad).slice(0, 20).map(([k, v]) => k + ' <- ' + [...v].slice(0, 3).join(',')));
  console.log('errors', errs.length, errs.slice(0, 10)); await b.close(); })();
