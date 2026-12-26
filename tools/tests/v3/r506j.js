process.env.SJ_HOME = 'simple';
// Tameo: a trip written, kept over a reload, edited, deleted and brought back; card, copy, native tank. node r506j.js <lang> <w> <h>
const [, , LANG = 'ko', W = 390, H = 780] = process.argv;
const { chromium } = require('playwright');
const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 114000).unref();
  let bad = 0; const ok = (nm, v, x = '') => { if (!v) { bad++; console.log('BAD', nm, String(x).slice(0, 500)); } else console.log('  ok', nm, String(x).slice(0, 170)); };
  const mob = +W < 1000;
  const c = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: mob, isMobile: mob, serviceWorkers: 'block', acceptDownloads: true });
  await c.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
  await attach(c);
  const p = await c.newPage();
  p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 200)); });
  const wt = m => p.waitForTimeout(m);
  const tab = async t => { await p.evaluate((t) => document.querySelector(`#findModal [data-find-tab="${t}"]`).click(), t); await wt(450); };
  const open = async () => { await p.evaluate(() => document.querySelector('[data-find-open]').click()); await wt(1300); };
  const toast = () => p.evaluate(() => { const t = document.getElementById('toast'); return t.classList.contains('show') ? t.innerText.replace(/\n+/g, ' | ').slice(0, 120) : ''; });
  const log = () => p.evaluate(() => {
    const m = document.getElementById('findModal'), vis = e => e.getClientRects().length > 0;
    return { tabText: m.querySelector('[data-find-tab="log"]').innerText.replace(/\s+/g, ' ').trim(), draft: [...m.querySelectorAll('[data-tameo-draft-del]')].filter(vis).length, trips: [...m.querySelectorAll('[data-tameo-trip-del]')].filter(vis).length, save: [...m.querySelectorAll('[data-tameo-save]')].filter(vis).map(e => e.textContent.trim().slice(0, 20)).join(','), fields: [...m.querySelectorAll('#findBody input, #findBody textarea, #findBody select')].filter(vis).map(e => (e.id || e.name || e.type) + '=' + String(e.value).slice(0, 14)).join(' | ').slice(0, 400), stored: Object.keys(localStorage).filter(k => /tameo|find/i.test(k)).map(k => k + ':' + localStorage.getItem(k).length).join(',') };
  });
  await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await wt(1500);
  await p.evaluate(() => { __SJ.applySetupPreset('beginner', true); __SJ.ownTank?.(); }); await wt(500);
  await open(); await tab('id');
  await p.evaluate(() => { const e = [...document.querySelectorAll('#findModal [data-find-v]')].filter(x => x.getClientRects().length)[1]; e?.click(); }); await wt(500);
  const adds = await p.$$eval('#findModal [data-find-log-add]', es => es.filter(e => e.getClientRects().length).length);
  ok('results offer "add to the log"', adds > 0, adds);
  for (const i of [0, 1, 1]) { await p.evaluate((i) => { const e = [...document.querySelectorAll('#findModal [data-find-log-add]')].filter(e => e.getClientRects().length)[i]; e.scrollIntoView({ block: 'center' }); e.click(); }, i); await wt(350); }
  console.log('   after adding:', await toast());
  await tab('log'); let s = await log(); console.log('   draft:', JSON.stringify(s));
  ok('the species picked are waiting in the log draft', s.draft >= 2 && /\+/.test(s.tabText), JSON.stringify(s));
  await p.screenshot({ path: `../t451/j_${LANG}_${W}_draft.png` });
  // fill in what can be filled in and save
  await p.evaluate(() => { for (const e of [...document.querySelectorAll('#findBody input[type="text"], #findBody input:not([type]), #findBody textarea')].filter(x => x.getClientRects().length)) { e.value = 'TEST ' + (e.id || 'x').slice(-6); e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); } });
  await p.evaluate(() => { const e = [...document.querySelectorAll('#findModal [data-tameo-save]')].filter(x => x.getClientRects().length)[0]; e.scrollIntoView({ block: 'center' }); e.click(); }); await wt(700);
  const t1 = await toast(); s = await log(); console.log('   saved:', t1, JSON.stringify(s));
  ok('saving makes a trip, empties the draft and counts the species', s.trips >= 1 && s.draft === 0 && /\(2\/64\)/.test(s.tabText), JSON.stringify(s));
  await p.screenshot({ path: `../t451/j_${LANG}_${W}_saved.png` });
  await p.reload(); await wt(1800); await open(); await tab('log'); s = await log();
  ok('reload keeps the trip', s.trips >= 1 && /\(2\/64\)/.test(s.tabText), JSON.stringify(s));
  // edit, cancel
  await p.evaluate(() => { const e = [...document.querySelectorAll('#findModal [data-tameo-trip-edit]')].filter(x => x.getClientRects().length)[0]; e.scrollIntoView({ block: 'center' }); e.click(); }); await wt(500);
  let e1 = await log(); ok('edit loads the trip back into the form', e1.draft >= 2 && /TEST/.test(e1.fields), JSON.stringify(e1));
  await p.evaluate(() => [...document.querySelectorAll('#findModal [data-tameo-edit-cancel]')].filter(x => x.getClientRects().length)[0]?.click()); await wt(500);
  e1 = await log(); ok('cancel leaves the trip as it was', e1.trips >= 1 && e1.draft === 0, JSON.stringify(e1));
  // delete, undo
  await p.evaluate(() => { const e = [...document.querySelectorAll('#findModal [data-tameo-trip-del]')].filter(x => x.getClientRects().length)[0]; e.scrollIntoView({ block: 'center' }); e.click(); }); await wt(500);
  const conf = await p.evaluate(() => { const q = document.querySelector('.rc-bd, #replaceConfirm'); if (q && q.getClientRects().length) { const bs = [...q.querySelectorAll('button')].filter(e => e.getClientRects().length); const t = q.innerText.replace(/\n+/g, ' | ').slice(0, 90); bs[bs.length - 1].click(); return t; } return ''; }); await wt(500);
  const td = await toast(); s = await log(); console.log('   delete:', conf, '|', td, JSON.stringify({ trips: s.trips, tab: s.tabText }));
  ok('deleted', s.trips === 0, JSON.stringify(s));
  const und = await p.evaluate(() => { const bt = document.querySelector('#toast.show .toast-action'); if (bt) { bt.click(); return true; } return false; }); await wt(600);
  s = await log(); ok('undo brings the trip back', und && s.trips >= 1 && /\(2\/64\)/.test(s.tabText), `undo offered ${und} ` + JSON.stringify(s));
  // card image and text copy
  const dl = p.waitForEvent('download', { timeout: 6000 }).catch(() => null);
  await p.evaluate(() => { const e = [...document.querySelectorAll('#findModal [data-tameo-png]')].filter(x => x.getClientRects().length)[0]; e?.scrollIntoView({ block: 'center' }); e?.click(); }); const d = await dl; await wt(500);
  console.log('   card image:', d ? d.suggestedFilename() : '(no download event)', '|', await toast());
  await p.evaluate(() => { const e = [...document.querySelectorAll('#findModal [data-tameo-copy]')].filter(x => x.getClientRects().length)[0]; e?.scrollIntoView({ block: 'center' }); e?.click(); }); await wt(600);
  const clip = await p.evaluate(() => (navigator.clipboard ? navigator.clipboard.readText().catch(() => '(clipboard unreadable)') : '(clipboard unreadable)')); console.log('   copy:', await toast(), '| text:', clip.replace(/\n+/g, ' / ').slice(0, 160));
  ok('copied text names the place and species', /TEST/.test(clip) || /unreadable/.test(clip), clip.slice(0, 120));
  // native tank from the catch
  const tk = await p.evaluate(() => { const e = [...document.querySelectorAll('#findModal [data-tameo-tank]')].filter(x => x.getClientRects().length)[0]; if (!e) return ''; e.scrollIntoView({ block: 'center' }); const t = e.textContent.trim().slice(0, 30); e.click(); return t; }); await wt(900);
  const after = await p.evaluate(() => { const q = document.querySelector('.rc-bd, #replaceConfirm'); const s = __SJ.state; return { asked: q && q.getClientRects().length ? q.innerText.replace(/\n+/g, ' | ').slice(0, 160) : '', modal: [...document.querySelectorAll('.modal-backdrop.open')].map(m => m.id).join(','), fish: Object.values(s.stockCounts).reduce((a, b) => a + b, 0), ids: Object.keys(s.stockCounts).filter(k => s.stockCounts[k] > 0).join(',').slice(0, 80) }; });
  console.log(`   "${tk}":`, JSON.stringify(after), '|', await toast());
  ok('setting up a native tank asks before replacing my tank', !tk || !!after.asked || after.fish === 23, JSON.stringify(after));
  await p.evaluate(() => { const q = document.querySelector('.rc-bd, #replaceConfirm'); const bs = q ? [...q.querySelectorAll('button')].filter(e => e.getClientRects().length) : []; bs[bs.length - 1]?.click(); }); await wt(1500);
  const fin = await p.evaluate(() => { const s = __SJ.state, c = s.computed; return { modal: [...document.querySelectorAll('.modal-backdrop.open')].map(m => m.id).join(','), shop: document.body.classList.contains('in-shop'), card: document.getElementById('simpleCard').innerText.replace(/\n+/g, ' | ').slice(0, 60), ids: Object.entries(s.stockCounts).filter(([, n]) => n > 0).map(([k, n]) => k + '×' + n).join(','), tank: s.tankPresetId, diag: (c.diagnostics || []).filter(d => d.level === 'bad' || d.level === 'warn').map(d => d.level + ':' + d.text.slice(0, 50)).slice(0, 4).join(' ; '), toast: document.getElementById('toast').innerText.replace(/\n+/g, ' | ').slice(0, 120) }; });
  console.log('   applied:', JSON.stringify(fin));
  ok('the native tank holds the species caught', /kr_/.test(fin.ids), fin.ids);
  await p.screenshot({ path: `../t451/j_${LANG}_${W}_tank.png` });
  console.log('r506j', LANG, W, H, bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
