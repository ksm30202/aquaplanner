process.env.SJ_HOME = 'simple'; process.env.SJ_TOUR = '1';
// keyboard during a tour: Tab stays in the tip, Enter goes on, Esc ends. node r488t.js
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); let bad = 0; const ok = (nm, v, x = '') => { if (!v) { bad++; console.log('BAD', nm, x); } else console.log('  ok', nm, x); }; const c = await b.newContext({ viewport: { width: 1200, height: 800 } }); await attach(c); const p = await c.newPage(); p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 150)); });
 await p.goto('http://sj.test/'); await p.waitForTimeout(1500); await p.click('[data-sh="keep"]'); await p.waitForTimeout(1600); ok('tour up', !!(await p.$('.tour-tip')));
 const seen = []; for (let i = 0; i < 7; i++) { await p.keyboard.press('Tab'); seen.push(await p.evaluate(() => { const a = document.activeElement; return (a.closest('.tour-tip') ? 'tip:' : 'OUT:') + (a.dataset.tour || a.id || a.tagName); })); }
 ok('Tab x7: focus never leaves the tip, and reaches both its buttons', seen.every(s => s.startsWith('tip:')) && new Set(seen).size >= 2, seen.join(' '));
 await p.keyboard.down('Shift'); await p.keyboard.press('Tab'); await p.keyboard.up('Shift'); ok('Shift+Tab stays in too', await p.evaluate(() => !!document.activeElement.closest('.tour-tip')));
 await p.evaluate(() => document.querySelector('.tour-tip [data-tour="next"]').focus()); const n0 = await p.evaluate(() => document.querySelector('.tour-tip .tour-n').textContent); await p.keyboard.press('Enter'); await p.waitForTimeout(300); const n1 = await p.evaluate(() => document.querySelector('.tour-tip .tour-n')?.textContent); ok('Enter on "next" goes on', n0 !== n1, n0 + ' → ' + n1);
 await p.keyboard.press('Escape'); await p.waitForTimeout(300); ok('Esc ends it', !(await p.$('.tour-tip')) && !(await p.$('.tour-veil')));
 await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); ok('after the tour Tab moves about the page again', await p.evaluate(() => document.activeElement !== document.body));
 console.log('r488t', bad, 'bad'); await b.close(); })().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
