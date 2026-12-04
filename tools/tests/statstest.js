// stats.js as shipped: on sujoda.kr it loads the tag manager container and the Naver script and queues events; nothing elsewhere or for crawlers
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const b = await chromium.launch(); const js = fs.readFileSync('/home/user/aquaplanner/stats.js', 'utf8');
  const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
  for (const [tag, host, ua] of [['site', 'sujoda.kr', UA], ['www', 'www.sujoda.kr', UA], ['other host', 'example.com', UA], ['crawler', 'sujoda.kr', 'Googlebot/2.1']]) {
    const c = await b.newContext({ userAgent: ua }); const p = await c.newPage(); const req = [];
    await p.route('**/*', r => { const u = r.request().url(); if (u.endsWith('/stats.js')) return r.fulfill({ contentType: 'text/javascript', body: js }); if (u.startsWith('https://' + host + '/')) return r.fulfill({ contentType: 'text/html', body: '<html><head><script defer src="stats.js"></script></head><body></body></html>' }); req.push(u); if (u.includes('wcslog')) return r.fulfill({ contentType: 'text/javascript', body: 'window.wcs={};window.wcs_do=function(){window.__nv=window.wcs_add.wa}' }); return r.fulfill({ contentType: 'text/javascript', body: '' }); });
    await p.goto('https://' + host + '/'); await p.waitForTimeout(500);
    const r = await p.evaluate(() => { window.sjTrack('preset_apply', { preset: 'x' }); return { dl: JSON.stringify((window.dataLayer || []).map(o => o.event + (o.preset ? ':' + o.preset : ''))), nv: window.__nv || null }; });
    console.log(tag, JSON.stringify(r), req.join(' ')); await c.close(); }
  await b.close(); })();
