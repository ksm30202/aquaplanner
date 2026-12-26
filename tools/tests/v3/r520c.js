process.env.SJ_HOME = 'simple';
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); await attach(c);
 const p = await c.newPage(); p.on('pageerror', e => console.log('BAD err', e.message.slice(0, 200)));
 await p.goto('http://sj.test/'); await p.waitForTimeout(1500);
 await p.setInputFiles('#backupFile', '../t451/bk_ko_390.json'); await p.waitForTimeout(1500);
 console.log(await p.evaluate(() => { const top = document.elementFromPoint(innerWidth / 2, innerHeight / 2); const box = top.closest('[id]'); const dlg = [...document.querySelectorAll('[role="dialog"], [role="alertdialog"], .confirm, .sheet, dialog')].filter(e => e.getClientRects().length).map(e => (e.id || e.className) + ': ' + e.innerText.replace(/\n+/g, ' ¦ ').slice(0, 300)); return JSON.stringify({ top: box?.id, dlg, start: document.body.classList.contains('sh-start') }); }));
 await p.screenshot({ path: '../t451/bk_confirm.png' }); await b.close(); })();
