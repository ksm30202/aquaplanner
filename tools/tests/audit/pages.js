// pre-launch audit: every page at phone and desktop width
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const R = '/home/user/aquaplanner';
const pages = []; for (const d of ['', 'en/', 'ja/']) for (const f of fs.readdirSync(path.join(R, d))) if (f.endsWith('.html') && !f.startsWith('google')) pages.push(d + f);
const issues = {}; const add = (p, m) => (issues[p] = issues[p] || []).push(m);
(async () => { const b = await chromium.launch();
  for (const w of [360, 1280]) {
    const c = await b.newContext({ viewport: { width: w, height: 800 } }); await c.route(u => !u.href.startsWith('file:'), r => r.abort());
    await c.addInitScript(() => { try { sessionStorage.setItem('aq_intro_seen', '1'); } catch (_) {} });
    for (const pg of pages) {
      if (pg.endsWith('index.html') && w === 1280) continue;
      const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|net::/.test(m.text())) errs.push('console: ' + m.text().slice(0, 120)); });
      await p.goto('file://' + path.join(R, pg)); await p.waitForTimeout(pg.endsWith('index.html') ? 2500 : 250);
      const r = await p.evaluate(() => {
        const q = (s) => document.querySelector(s); const ids = {}; document.querySelectorAll('[id]').forEach(e => ids[e.id] = (ids[e.id] || 0) + 1);
        const wide = []; const vw = document.documentElement.clientWidth;
        if (document.documentElement.scrollWidth > vw + 1) document.querySelectorAll('body *').forEach(e => { const r = e.getBoundingClientRect(); if (r.width && r.right > vw + 2 && getComputedStyle(e).position !== 'fixed' && !e.closest('[style*="overflow"], .table-wrap, pre')) wide.push(e.tagName + '.' + (e.className || '').toString().slice(0, 30)); });
        return { title: document.title, desc: q('meta[name=description]')?.content || '', canon: q('link[rel=canonical]')?.href || '', lang: document.documentElement.lang, h1: document.querySelectorAll('h1').length,
          dup: Object.entries(ids).filter(([k, v]) => v > 1).map(([k]) => k), noalt: [...document.querySelectorAll('img')].filter(i => !i.hasAttribute('alt')).length,
          badimg: [...document.querySelectorAll('img')].filter(i => i.complete && i.naturalWidth === 0 && i.getAttribute('src') && !i.src.startsWith('data:') && i.loading !== 'lazy').map(i => i.getAttribute('src')),
          noname: [...document.querySelectorAll('button, a[href], input, select, textarea')].filter(e => e.offsetParent !== null && !(e.getAttribute('aria-label') || e.title || (e.labels && e.labels.length) || e.getAttribute('placeholder') || e.textContent.trim() || e.querySelector('img[alt]:not([alt=""])'))).map(e => e.tagName + '#' + e.id + '.' + (e.className || '').toString().slice(0, 25)).slice(0, 6),
          wide: wide.slice(0, 4), sw: document.documentElement.scrollWidth, vw,
          links: [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')),
          og: !!q('meta[property="og:image"]'), viewport: !!q('meta[name=viewport]') };
      });
      if (errs.length) add(pg, `${w}: errors ${errs.slice(0, 3).join(' | ')}`);
      if (r.sw > r.vw + 1) add(pg, `${w}: sideways scroll ${r.sw}>${r.vw} ${r.wide.join(',')}`);
      if (r.noname.length) add(pg, `${w}: controls without a name ${r.noname.join(',')}`);
      if (r.badimg.length) add(pg, `${w}: broken images ${r.badimg.join(',')}`);
      if (w === 360) {
        if (r.h1 !== 1 && !pg.endsWith('index.html')) add(pg, `h1 count ${r.h1}`);
        if (r.dup.length) add(pg, `duplicate ids ${r.dup.slice(0, 5)}`);
        if (r.noalt) add(pg, `${r.noalt} images without alt`);
        if (!r.desc || r.desc.length < 50 || r.desc.length > 170 && !pg.startsWith('en/')) add(pg, `description length ${r.desc.length}`);
        if (!r.canon && !pg.endsWith('404.html')) add(pg, 'no canonical');
        if (!r.og && !pg.endsWith('404.html')) add(pg, 'no og:image');
        if (!r.viewport) add(pg, 'no viewport');
        if (r.title.length > 65 && !pg.startsWith('ja/')) add(pg, `long title ${r.title.length}`);
        // internal links and anchors
        for (const h of r.links) { if (/^(https?:|mailto:|tel:|javascript:)/.test(h) || h === '#') continue;
          const [f, hash] = h.split('#'); const fp = f ? path.resolve(path.dirname(path.join(R, pg)), f.split('?')[0]) : path.join(R, pg);
          const t = fs.existsSync(fp) && fs.statSync(fp).isFile() ? fp : (fs.existsSync(path.join(fp, 'index.html')) ? path.join(fp, 'index.html') : null);
          if (!t) { add(pg, 'dead link ' + h); continue; }
          if (hash && t.endsWith('.html') && !new RegExp(`id=["']${hash.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`).test(fs.readFileSync(t, 'utf8')) && !/^(tr_|pl_|dw_|st_|sh_|nt_|tt_|bio_|dc_)/.test(hash)) add(pg, 'missing anchor ' + h);
          else if (hash && t.endsWith('.html') && !fs.readFileSync(t, 'utf8').includes(`id="${hash}"`)) add(pg, 'missing anchor ' + h);
        }
      }
      await p.close();
    }
    await c.close();
  }
  await b.close(); fs.writeFileSync(path.join(__dirname, 'pages.json'), JSON.stringify(issues, null, 1));
  console.log(pages.length + ' pages; with issues: ' + Object.keys(issues).length);
  for (const [k, v] of Object.entries(issues)) console.log(k + '\n  ' + [...new Set(v)].join('\n  '));
})();
