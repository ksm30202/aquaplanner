// every ?go= ?preset= ?tool= ?fish= link found in the static pages: opens what it says, for a first visitor and for someone with a tank. node r469l.js <part> <parts> <lang> <who first|back>
const { chromium } = require('playwright'); const attach = require('./serve.js'); const fs = require('fs'); const [, , PART = 0, PARTS = 1, LANG = 'ko', WHO = 'first'] = process.argv;
(async () => { const b = await chromium.launch(); setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 110000).unref(); const links = fs.readFileSync('../links.txt', 'utf8').trim().split('\n').filter((_, i) => i % +PARTS === +PART); let bad = 0, n = 0;
 for (const q of links) { const c = await b.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 120))); const base = 'http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/');
  if (WHO === 'back') { await p.goto(base); await p.waitForTimeout(900); await p.evaluate(() => { __SJ.applySetupPreset('intermediate', true); __SJ.recalcAndRenderAll(true); __SJ.saveState?.(); }); await p.waitForTimeout(500); }
  await p.goto(base + 'index.html?' + q.replace(/&amp;/g, '&')); await p.waitForTimeout(1700);
  const r = await p.evaluate(() => { const open = [...document.querySelectorAll('.modal.open, .modal-backdrop.open, dialog[open], [role="dialog"]')].filter(e => e.offsetParent || getComputedStyle(e).position === 'fixed').filter(e => getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden').map(e => e.id || e.className.toString().slice(0, 20)); const top = open.length ? document.getElementById(open[open.length - 1]) : null; return { open, title: (top?.querySelector('h2, h3, .modal-title')?.textContent || '').trim().slice(0, 30), search: location.search, fish: Object.values(__SJ.state.stockCounts).reduce((a, b) => a + b, 0), preset: __SJ.state.setupPresetId || __SJ.state.presetId || '', docW: document.documentElement.scrollWidth, start: !!document.querySelector('[data-start="close"]')?.offsetParent }; });
  const [k, v] = q.split('='); let why = ''; if (errs.length) why += 'err ' + errs[0]; if (r.search) why += ' url kept ' + r.search; if (r.docW > 391) why += ' docW ' + r.docW;
  if (k === 'fish' && !/detail/i.test(r.open.join())) why += ' no detail modal';
  if (k === 'tool' && !/tool/i.test(r.open.join())) why += ' no tools modal';
  if (k === 'go' && !r.open.length) why += ' nothing opened';
  if (k === 'preset') { if (WHO === 'first' && !r.fish) why += ' preset not applied'; if (WHO === 'back' && !r.open.length && r.fish === 28) why += ' no confirm, not applied'; }
  if (r.start) why += ' start sheet still up';
  n++; if (why) { bad++; console.log('BAD', q, why, JSON.stringify(r).slice(0, 230)); } else if (n <= 2 || k !== 'fish') console.log('  ok', q, r.open.join(), '"' + r.title + '"', 'fish', r.fish);
  await c.close(); }
 console.log('r469l', PART, LANG, WHO, 'links', n, bad, 'bad'); await b.close(); })().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
