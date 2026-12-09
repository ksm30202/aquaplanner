// visible Korean text left on English / Japanese pages (and the app in en / ja)
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const R = '/home/user/aquaplanner';
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1280, height: 900 } }); await c.route(u => !u.href.startsWith('file:'), r => r.abort());
  await c.addInitScript(() => { try { sessionStorage.setItem('aq_intro_seen', '1'); } catch (_) {} });
  const out = {};
  for (const d of ['en', 'ja']) for (const f of fs.readdirSync(path.join(R, d)).filter(f => f.endsWith('.html'))) {
    const p = await c.newPage(); const url = f === 'index.html' ? `file://${R}/index.html?lang=${d}` : `file://${R}/${d}/${f}`;
    await p.goto(url); await p.waitForTimeout(f === 'index.html' ? 2500 : 150);
    const hits = await p.evaluate(() => { const r = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) { const n = w.currentNode, t = n.textContent.trim(); if (!/[가-힣]/.test(t)) continue; const e = n.parentElement; if (!e || e.closest('script,style,[lang="ko"],[hreflang="ko"],.lang-switch,[data-lang="ko"]')) continue;
        const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden') continue; r.push(t.slice(0, 70)); } return [...new Set(r)].slice(0, 12); });
    if (hits.length) out[d + '/' + f] = hits; await p.close(); }
  console.log(JSON.stringify(out, null, 1)); await b.close(); })();
