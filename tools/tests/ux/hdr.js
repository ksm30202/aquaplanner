const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); for (const site of ['sitec/site3', 'siteold']) { const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  await p.goto('file://' + S + '/' + site + '/index.html?lang=ko'); await p.waitForTimeout(1500);
  console.log(site, await p.evaluate(() => [...document.querySelectorAll('header *')].filter(e => e.offsetParent && e.children.length === 0 && !e.closest('.bk-btn')).slice(0, 12).map(e => e.tagName + '#' + e.id + ' ' + (e.textContent || '').trim().slice(0, 12) + ' ' + Math.round(e.getBoundingClientRect().top)).join(' | '))); await p.close(); } await b.close(); })();
