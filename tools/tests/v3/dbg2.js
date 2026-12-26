process.env.SJ_HOME = 'simple';
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block', hasTouch: true, isMobile: true }); await attach(c); const p = await c.newPage();
 await p.goto('http://sj.test/'); await p.waitForTimeout(1500); await p.click('[data-sh="keep"]'); await p.waitForTimeout(700); await p.click('#btnFullTank'); await p.waitForTimeout(1200);
 console.log(await p.evaluate(() => ['.fs-tab[data-fs-tab="fish"]', '[data-fs-act="time"]', '[data-fs-act="report"]', '[data-fs-act="edit"]', '#btnFullExit'].map(s => { const e = document.querySelector(s); return s + ':' + (e ? (e.offsetParent ? 'vis' : 'no-offsetParent pos=' + getComputedStyle(e).position) : 'none'); }).join(' | '))); await b.close(); })();
