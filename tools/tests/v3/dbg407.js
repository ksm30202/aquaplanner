// change the tank right after switching the look, with real clicks
const { chromium } = require('playwright'); const attach = require('./serve.js'); 
(async () => { const b = await chromium.launch(); await Promise.all([500, 6000].map(async w => { const c = await b.newContext({ viewport: { width: 1280, height: 900 }, locale: 'ko-KR', serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); await p.goto('http://sj.test/'); await p.waitForTimeout(2300);
 await p.evaluate(() => window.__SJ.applySetupPreset('beginner', true)); await p.waitForTimeout(5000);
 await p.click('[data-look="draw"]'); await p.waitForLoadState('load'); await p.waitForTimeout(w);
 const n = () => p.evaluate(() => JSON.stringify(window.__SJ.state.stockCounts)); const plus = p.locator('button:has-text("+")'); const o = [w, await n()];
 await p.evaluate(() => { const x = [...document.querySelectorAll('#homeStock button, #homeView button')].filter(b => /^[+＋]$/.test(b.textContent.trim()) && b.offsetParent); x[0].id = 'tplus'; }).catch(e => o.push(e.message.slice(0, 80))); await p.click('#tplus', { timeout: 3000 }).catch(e => o.push('noclick')); await p.waitForTimeout(150); o.push(await n()); await p.waitForTimeout(6000); o.push(await n(), await p.evaluate(() => document.getElementById('toast').innerText)); console.log(o.join('\n  ')); }));
 await b.close(); })();
