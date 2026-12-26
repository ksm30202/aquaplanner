process.env.SJ_HOME = 'simple';
// the care notebook as a visitor in the simple home: reach it, tasks, a water test written, edited, deleted, kept; calendar file. node r507c.js <lang> <w> <h>
const [, , LANG = 'ko', W = 390, H = 780] = process.argv;
const { chromium } = require('playwright');
const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 114000).unref();
  let bad = 0; const ok = (nm, v, x = '') => { if (!v) { bad++; console.log('BAD', nm, String(x).slice(0, 600)); } else console.log('  ok', nm, String(x).slice(0, 170)); };
  const mob = +W < 1000;
  const c = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: mob, isMobile: mob, serviceWorkers: 'block', acceptDownloads: true });
  await attach(c);
  const p = await c.newPage();
  p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 200)); });
  const wt = m => p.waitForTimeout(m);
  const toast = () => p.evaluate(() => { const t = document.getElementById('toast'); return t.classList.contains('show') ? t.innerText.replace(/\n+/g, ' | ').slice(0, 130) : ''; });
  const st = () => p.evaluate(() => {
    const card = document.getElementById('careCard'), vis = e => e && e.getClientRects().length > 0;
    let care = null; try { care = JSON.parse(localStorage.getItem('aq_care') || 'null'); } catch (_) {}
    const out = [];
    const cr = card.getBoundingClientRect();
    for (const e of card.querySelectorAll('button, a, label, summary, th, td, small, b, span, input, select, textarea, h3, h4, p, li')) {
      const r = e.getBoundingClientRect(); if (r.width < 3 || r.height < 3) continue;
      let sc = false; for (let x = e.parentElement; x && x !== card; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if ((o === 'auto' || o === 'scroll') && x.scrollWidth > x.clientWidth + 2) { sc = true; break; } }
      const tx = (e.innerText || e.placeholder || e.value || e.name || '').trim().replace(/\s+/g, ' ').slice(0, 24);
      const cs = getComputedStyle(e);
      if (!sc && (r.right > Math.min(innerWidth, cr.right) + 2 || r.left < cr.left - 2)) out.push(`outside "${tx}" ${Math.round(r.left)}..${Math.round(r.right)} (card ${Math.round(cr.left)}..${Math.round(cr.right)})`);
      else if (e.matches('button, th, label') && e.children.length === 0 && e.scrollWidth > e.clientWidth + 2 && cs.overflowX !== 'visible' && cs.textOverflow !== 'ellipsis') out.push(`clipped "${tx}"`);
    }
    return { shown: vis(card), open: card.open ?? card.classList.contains('open'), tasks: [...card.querySelectorAll('[data-care-done]')].filter(vis).length, rows: [...card.querySelectorAll('[data-care-del]')].filter(vis).length, edits: [...card.querySelectorAll('[data-care-edit]')].filter(vis).length, entries: care && Array.isArray(care.entries || care.log) ? (care.entries || care.log).length : (care ? Object.keys(care).join(',') : null), hs: document.documentElement.scrollWidth > innerWidth + 1, out: [...new Set(out)].slice(0, 6) };
  });
  await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await wt(1500);
  await p.evaluate(() => { __SJ.applySetupPreset('beginner', true); __SJ.ownTank?.(); }); await wt(500);
  let s = await st(); console.log('   on My tank:', JSON.stringify({ shown: s.shown }));
  await p.click('[data-view="sim"]'); await wt(500);
  s = await st(); ok('the notebook is on the Simulation screen', s.shown, JSON.stringify(s));
  await p.evaluate(() => { const c = document.getElementById('careCard'); c.scrollIntoView({ block: 'start' }); (c.querySelector('summary') || c.querySelector('.card-title, h3, button'))?.click(); }); await wt(600);
  s = await st(); console.log('   opened:', JSON.stringify(s));
  ok('opened: nothing outside the card or cut', !s.hs && !s.out.length, JSON.stringify(s.out));
  await p.screenshot({ path: `../t451/c_${LANG}_${W}_open.png`, fullPage: false });
  const ui = await p.evaluate(() => [...document.querySelectorAll('#careCard button, #careCard input, #careCard select, #careCard textarea')].filter(e => e.getClientRects().length).map(e => (e.id || e.name || Object.entries(e.dataset).map(x => x.join('=')).join('+') || e.tagName) + ':' + (e.textContent || e.placeholder || e.type || '').trim().slice(0, 12)).join(' | '));
  console.log('   ui:', ui.slice(0, 1300));
  // a task done
  const t0 = s.tasks;
  if (t0) { await p.evaluate(() => { const e = [...document.querySelectorAll('#careCard [data-care-done]')].filter(x => x.getClientRects().length)[0]; e.scrollIntoView({ block: 'center' }); e.click(); }); await wt(600); console.log('   task done:', await toast()); }
  // a water test written through the form
  const filled = await p.evaluate(() => { const f = document.querySelector('#careCard [data-care-form], #careCard form'); if (!f) return null; f.scrollIntoView({ block: 'center' }); const vals = { ph: '6.8', nh3: '0', no2: '0', no3: '10', temp: document.documentElement.lang === 'en' || /\/en\//.test(location.pathname) ? '77' : '25', gh: '6', kh: '4', tds: '180' }; const done = []; for (const e of f.querySelectorAll('input, textarea, select')) { if (!e.getClientRects().length) continue; const k = (e.name || e.id || '').toLowerCase(); if (e.type === 'number') { const key = Object.keys(vals).find(v => k.includes(v)); e.value = key ? vals[key] : '1'; } else if (e.type === 'text' || e.tagName === 'TEXTAREA') e.value = 'TEST note'; else continue; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); done.push(k + '=' + e.value); } return done.join(','); });
  console.log('   form filled:', filled);
  const r0 = (await st()).rows;
  await p.evaluate(() => { const f = document.querySelector('#careCard [data-care-form], #careCard form'); const bt = f && ([...f.querySelectorAll('button[type="submit"], button')].filter(e => e.getClientRects().length).find(e => /기록|저장|추가|Save|Add|Log|記録|保存|追加/.test(e.textContent)) || f.querySelector('button[type="submit"]')); if (bt) bt.click(); else f?.requestSubmit?.(); }); await wt(700);
  s = await st(); console.log('   written:', await toast(), JSON.stringify({ rows: s.rows, entries: s.entries }));
  ok('the water test is in the record', s.rows === r0 + 1, `${r0} → ${s.rows}`);
  await p.screenshot({ path: `../t451/c_${LANG}_${W}_rec.png` });
  s = await st(); ok('with a record: nothing outside the card or cut', !s.hs && !s.out.length, JSON.stringify(s.out));
  await p.reload(); await wt(1800); await p.click('[data-view="sim"]'); await wt(400); await p.evaluate(() => { const c = document.getElementById('careCard'); c.scrollIntoView({ block: 'start' }); if (!c.querySelector('[data-care-del]')?.getClientRects().length) (c.querySelector('summary') || c.querySelector('.card-title, h3, button'))?.click(); }); await wt(600);
  const r1 = await st(); ok('reload keeps the record', r1.rows === s.rows, `${s.rows} → ${r1.rows}`);
  // edit then cancel; delete then undo
  if (r1.edits) { await p.evaluate(() => { const e = [...document.querySelectorAll('#careCard [data-care-edit]')].filter(x => x.getClientRects().length)[0]; e.scrollIntoView({ block: 'center' }); e.click(); }); await wt(500); const form = await p.evaluate(() => [...document.querySelectorAll('#careCard [data-care-form] input, #careCard form input, #careCard form textarea')].filter(e => e.getClientRects().length).map(e => e.value).join('|')); ok('edit puts the entry back into the form', /6\.8|TEST/.test(form), form.slice(0, 120)); await p.evaluate(() => [...document.querySelectorAll('#careCard [data-care-edit-cancel]')].filter(x => x.getClientRects().length)[0]?.click()); await wt(400); ok('cancel keeps the record', (await st()).rows === r1.rows); }
  await p.evaluate(() => { const e = [...document.querySelectorAll('#careCard [data-care-del]')].filter(x => x.getClientRects().length)[0]; e.scrollIntoView({ block: 'center' }); e.click(); }); await wt(500);
  const td = await toast(); let d = await st(); ok('delete removes it', d.rows === r1.rows - 1, td);
  const und = await p.evaluate(() => { const bt = document.querySelector('#toast.show .toast-action'); if (bt) { bt.click(); return true; } return false; }); await wt(500);
  d = await st(); ok('undo brings it back', und && d.rows === r1.rows, `undo offered ${und}, rows ${d.rows}`);
  // calendar file
  const dl = p.waitForEvent('download', { timeout: 6000 }).catch(() => null);
  await p.evaluate(() => { const e = [...document.querySelectorAll('#careCard [data-care-ics]')].filter(x => x.getClientRects().length)[0]; e?.scrollIntoView({ block: 'center' }); e?.click(); }); const f = await dl; await wt(400);
  if (f) { const path = await f.path(); const txt = require('fs').readFileSync(path, 'utf8'); const ev = (txt.match(/BEGIN:VEVENT/g) || []).length; ok('calendar file has events and is well formed', /^BEGIN:VCALENDAR/.test(txt) && /END:VCALENDAR\s*$/.test(txt) && ev > 0, `${f.suggestedFilename()} events ${ev}`); console.log('   first event:', (txt.match(/SUMMARY:.*/) || [''])[0].slice(0, 80), '|', (txt.match(/DTSTART[^\r\n]*/) || [''])[0], '|', (txt.match(/RRULE[^\r\n]*/) || [''])[0]); }
  else console.log('   calendar: no download;', await toast());
  console.log('r507c', LANG, W, H, bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
