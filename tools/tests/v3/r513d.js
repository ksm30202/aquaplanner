process.env.SJ_HOME = 'simple';
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); p.on('pageerror', e => console.log('BAD err', e.message.slice(0, 200)));
 await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
 await p.evaluate(() => { __SJ.applySetupPreset('beginner', true); __SJ.ownTank?.(); __SJ.openShop('edit', 'tank'); }); await p.waitForTimeout(700);
 const st = () => p.evaluate(() => ({ tab: document.querySelector('#tabs .active, .tab.active, [data-tab].active')?.textContent.trim().slice(0, 12), sel: document.getElementById('selTankGroup')?.value, opts: [...(document.getElementById('selTankGroup')?.options || [])].map(o => o.value).join(','), grpBtns: [...document.querySelectorAll('[data-tank-group]')].map(e => e.dataset.tankGroup).join(','), preset: __SJ.state.tankPresetId, grp: __SJ.state.tankGroup, inp: !!document.getElementById('inpCustomW'), head: document.getElementById('tabContent').innerText.replace(/\n+/g, ' ¦ ').slice(0, 260) }));
 console.log(JSON.stringify(await st()));
 await p.selectOption('#selTankGroup', 'custom').catch(e => console.log('select failed', e.message.slice(0, 120))); await p.waitForTimeout(700);
 console.log(JSON.stringify(await st())); await p.screenshot({ path: '../t451/cs_dbg.png' }); await b.close(); })();
