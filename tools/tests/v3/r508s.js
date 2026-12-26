process.env.SJ_HOME = 'simple';
const [, , LANG = 'ko', ...PRS] = process.argv; const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); let bad = 0; p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 200)); });
 await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await p.waitForTimeout(1500);
 for (const PR of PRS) { const r = await p.evaluate((PR) => { document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')); __SJ.applySetupPreset(PR, true); __SJ.ownTank?.(); document.querySelector('[data-list-open]').click(); const body = document.getElementById('listBody'); const kids = e => [...e.children].map(x => `<${x.tagName.toLowerCase()}.${(x.className || '').toString().split(' ')[0]}>`).join(''); const lines = body.innerText.split('\n').map(x => x.trim()).filter(Boolean); return { struct: kids(body).slice(0, 300), first: body.firstElementChild?.outerHTML.replace(/\s+/g, ' ').slice(0, 900), lines: lines.slice(0, 60) }; }, PR); await p.waitForTimeout(300);
  if (PR === PRS[0]) { console.log(r.struct); console.log(r.first); }
  console.log('==', PR); console.log(r.lines.join(' ¦ ').slice(0, 1800)); }
 await b.close(); })();
