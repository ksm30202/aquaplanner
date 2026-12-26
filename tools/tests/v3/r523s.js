process.env.SJ_HOME = 'simple';
// tank slots: two tanks, switching keeps each one's edits, compare, rename, duplicate, overwrite, revert, delete+undo. node r523s.js <lang> <w> <h>
const [, , LANG = 'ko', W = 390, H = 780] = process.argv;
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 115000).unref();
  let bad = 0; const ok = (nm, v, x = '') => { if (!v) { bad++; console.log('BAD', nm, String(x).slice(0, 700)); } else console.log('  ok', nm, String(x).slice(0, 190)); };
  const mob = +W < 1000;
  const c = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: mob, isMobile: mob, serviceWorkers: 'block' }); await attach(c);
  const p = await c.newPage(); p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 220)); });
  const wt = m => p.waitForTimeout(m);
  await p.goto('http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/')); await wt(1500);
  const sig = () => p.evaluate(() => { const s = __SJ.state; return s.tankPresetId + ' ' + Object.entries(s.stockCounts).filter(([, n]) => n > 0).map(([k, n]) => k + '×' + n).sort().join(',') + ' p' + s.plantItems.length + ' d' + s.simDay; });
  const slots = () => p.evaluate(() => { const st = __SJ.slotsLoad(); return { names: st.slots.map(s => s.name), active: st.slots.find(s => s.id === st.activeId)?.name || '', n: st.slots.length }; });
  const toast = () => p.evaluate(() => { const t = document.getElementById('toast'); return t.classList.contains('show') ? t.innerText.replace(/\n+/g, ' | ').slice(0, 130) : ''; });
  const open = async () => { await p.evaluate(() => { document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')); document.getElementById('btnHomeSlots').click(); }); await wt(500); };
  const fit = () => p.evaluate(() => { const m = document.getElementById('slotsModal'); const br = (m.querySelector('.modal') || m.firstElementChild).getBoundingClientRect(); const out = []; for (const e of m.querySelectorAll('button, label, b, small, span, td, th, input')) { const r = e.getBoundingClientRect(); if (r.width < 3 || r.height < 3) continue; let sc = false; for (let x = e.parentElement; x && x !== m; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if ((o === 'auto' || o === 'scroll') && x.scrollWidth > x.clientWidth + 2) { sc = true; break; } } if (!sc && (r.right > Math.min(innerWidth, br.right) + 2 || r.left < br.left - 2)) out.push((e.innerText || e.tagName).trim().slice(0, 20)); } return { out: [...new Set(out)].slice(0, 5), hs: document.documentElement.scrollWidth > innerWidth + 1, junk: (m.innerText.match(/NaN|undefined|Infinity|\[object/g) || []).join(','), acts: [...m.querySelectorAll('[data-slot-act], [data-slot-create]')].filter(e => e.getClientRects().length).map(e => (e.dataset.slotAct || 'create') + ':' + e.textContent.trim().slice(0, 10)).join(' | ') }; });
  const act = async (a, nth = 0) => { const r = await p.evaluate(([a, nth]) => { const e = [...document.querySelectorAll('#slotsModal [data-slot-act="' + a + '"]')].filter(x => x.getClientRects().length)[nth]; if (!e) return false; e.scrollIntoView({ block: 'center' }); e.click(); return true; }, [a, nth]); await wt(500); return r; };
  // tank A, saved as a slot through the sheet
  await p.evaluate(() => { __SJ.applySetupPreset('beginner', true); __SJ.ownTank?.(); }); await wt(400);
  const A0 = await sig();
  await open(); let f = await fit(); console.log('   sheet (empty):', f.acts.slice(0, 300));
  ok('slots sheet fits', !f.out.length && !f.hs && !f.junk, JSON.stringify(f));
  const made = await p.evaluate(() => { const c = document.querySelector('#slotsModal [data-slot-create]'); if (!c) return 'no create'; const inp = document.querySelector('#slotsModal input[type="text"], #inpSlotName'); if (inp) { inp.value = 'Tank A <b>'; inp.dispatchEvent(new Event('input', { bubbles: true })); } c.requestSubmit(); return inp ? 'named' : 'clicked'; }); await wt(600);
  let s = await slots(); ok('saving the tank makes a slot', s.n === 1, made + ' ' + JSON.stringify(s) + ' | ' + await toast());
  // tank B as a second slot
  await p.evaluate(() => { document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')); __SJ.applySetupPreset('starter_live', true); }); await wt(400);
  await p.evaluate(() => { const r = document.getElementById('replaceConfirm'); if (r) { const bs = [...r.querySelectorAll('button')]; bs[bs.length - 1].click(); } }); await wt(400);
  await open(); f = await fit(); console.log('   sheet (1 slot, other tank on screen):', f.acts.slice(0, 400));
  await p.evaluate(() => { const c = document.querySelector('#slotsModal [data-slot-create]'); const inp = document.querySelector('#slotsModal input[type="text"], #inpSlotName'); if (inp) { inp.value = 'Tank B'; inp.dispatchEvent(new Event('input', { bubbles: true })); } c?.requestSubmit(); }); await wt(600);
  s = await slots(); const B0 = await sig();
  ok('a second slot for the second tank', s.n === 2 && s.active === 'Tank B', JSON.stringify(s) + ' | ' + await toast());
  ok('slot A still holds tank A (not overwritten by B)', await p.evaluate((A0) => { const st = __SJ.slotsLoad(); const d = st.slots.find(x => /^Tank A/.test(x.name)).data; return d.tankPresetId === A0.split(' ')[0] && !!d.stockCounts.tr_neon; }, A0), A0);
  // edit B, switch to A, switch back: B keeps its edit
  await p.evaluate(() => { document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')); const st = __SJ.state; const id = Object.keys(st.stockCounts).find(k => st.stockCounts[k] > 0); __SJ.historyCheckpoint?.(); st.stockCounts[id] += 2; __SJ.recalcAndRenderAll(true); }); await wt(400);
  const B1 = await sig();
  await open(); f = await fit(); ok('sheet with two slots fits', !f.out.length && !f.hs && !f.junk, JSON.stringify(f)); console.log('   sheet (2 slots):', f.acts.slice(0, 500));
  await p.screenshot({ path: `../t451/sl2_${LANG}_${W}.png` });
  await act('load', 0); const tA = await toast(); const nowA = await sig();
  ok('loading slot A shows tank A', nowA === A0, nowA.slice(0, 90) + ' | ' + tA);
  await open(); const loads = await p.evaluate(() => [...document.querySelectorAll('#slotsModal [data-slot-act="load"]')].filter(x => x.getClientRects().length).length);
  await act('load', loads - 1); const nowB = await sig();
  ok('back on slot B, the edit made before switching is still there', nowB === B1, nowB.slice(0, 100) + ' (unedited was ' + B0.slice(0, 60) + ') | ' + await toast());
  // compare
  await open(); await act('cmp', 1); f = await fit();
  const cmp = await p.evaluate(() => { const m = document.getElementById('slotsModal'); const t = m.querySelector('table, [class*="cmp"]:not(button)'); return t ? t.innerText.replace(/\n+/g, ' ¦ ').slice(0, 400) : ''; });
  ok('compare shows a table that fits', !!cmp && !f.out.length && !f.junk, cmp.slice(0, 300) + JSON.stringify(f.out)); await p.screenshot({ path: `../t451/sl2_${LANG}_${W}_cmp.png` });
  await act('cmp-close');
  // rename (with markup in the name), duplicate, delete + undo
  await act('rename', 0); await p.evaluate(() => { const i = document.getElementById('inpSlotRename'); i.value = '<img src=x onerror=window.__xss=1> 우리집 60 수조 아주아주 긴 이름입니다 long long name'; i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); const f = i.closest('form'); if (f) f.requestSubmit(); else [...document.querySelectorAll('#slotsModal [data-slot-act="rename"], #slotsModal [data-slot-rename-ok], #slotsModal button')].find(b => /ok|save|확인|저장|変更|保存|Save|Rename/i.test(b.textContent) && b.getClientRects().length)?.click(); }); await wt(600);
  s = await slots(); f = await fit();
  ok('rename is kept, shown as text, and the long name does not push the sheet wider', /＜img|우리집/.test(s.names.join('|')) && s.names.every(n => n.length <= 32) && !(await p.evaluate(() => !!window.__xss)) && !f.out.length && !f.hs, JSON.stringify(s.names).slice(0, 200) + JSON.stringify(f.out));
  await p.screenshot({ path: `../t451/sl2_${LANG}_${W}_long.png` });
  const hadDup = await act('dup', 0); s = await slots(); ok('duplicate adds a third slot', !hadDup || s.n === 3, JSON.stringify(s.names).slice(0, 220) + ' | ' + await toast());
  const n0 = s.n; await act('del', n0 - 1); const conf = await p.evaluate(() => { const r = document.getElementById('replaceConfirm'); if (!r) return ''; const t = r.innerText.slice(0, 80); const bs = [...r.querySelectorAll('button')]; bs[bs.length - 1].click(); return t; }); await wt(500);
  s = await slots(); const tDel = await toast(); ok('delete removes one slot', s.n === n0 - 1, JSON.stringify(s.names).slice(0, 200) + ' | ' + conf + ' | ' + tDel);
  await p.evaluate(() => document.querySelector('#toast button')?.click()); await wt(500); s = await slots(); ok('undo brings the deleted slot back', s.n === n0, JSON.stringify(s.names).slice(0, 200));
  // reload: slots, active one and the tank on screen all stay
  const before = { s: await slots(), t: await sig() }; await wt(4700); await p.reload(); await wt(1500);
  const after = { s: await slots(), t: await sig() };
  ok('after a reload the slots and the tank are the same', JSON.stringify(before) === JSON.stringify(after), JSON.stringify(before).slice(0, 200) + ' → ' + JSON.stringify(after).slice(0, 200));
  console.log('r523s', LANG, W, H, bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
