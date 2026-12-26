process.env.SJ_HOME = 'simple';
// backup file → a new device: tank, slots, care notebook, field journal, owned ticks all come back. node r520b.js <lang> <w> <h>
const [, , LANG = 'ko', W = 390, H = 780] = process.argv;
const fs = require('fs'); const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 115000).unref();
  let bad = 0; const ok = (nm, v, x = '') => { if (!v) { bad++; console.log('BAD', nm, String(x).slice(0, 700)); } else console.log('  ok', nm, String(x).slice(0, 170)); };
  const mob = +W < 1000, base = 'http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/');
  const mk = async () => { const c = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: mob, isMobile: mob, serviceWorkers: 'block', acceptDownloads: true }); await attach(c); const p = await c.newPage(); p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 200)); }); return [c, p]; };
  const sig = (p) => p.evaluate(() => { const S = __SJ, s = S.state; const slots = S.slotsLoad(); const care = S.careLoad(S.getCareSlot ? S.getCareSlot() : 'default'); const tm = S.tameoLoad ? S.tameoLoad() : JSON.parse(localStorage.getItem('aq_tameo_v1') || '{"trips":[]}'); return { tank: [s.tankPresetId, s.substrateId, s.lightId, s.heaterId, (s.selectedFilterIds || []).join('+')].join('/'), stock: Object.entries(s.stockCounts).filter(([, n]) => n > 0).map(([k, n]) => k + '×' + n).sort().join(','), plants: s.plantItems.map(i => i.id + ':' + Math.round(i.nx * 100)).sort().join(','), hard: s.hardscapeItems.length, day: s.simDay, nitrate: Math.round(s.nitrate * 10) / 10, slots: (slots.slots || slots.list || []).map(x => x.name).join('|'), slotN: (slots.slots || slots.list || []).length, active: slots.activeId || '', careSlot: S.getCareSlot ? S.getCareSlot() : '', careLog: (care.log || []).length, careNote: (care.log || []).map(x => x.note || '').join('|'), trips: (tm.trips || []).length, tripFish: (tm.trips || []).map(t => (t.fish || []).map(f => f.id + '×' + f.n).join('+')).join('|'), dex: (tm.dex || []).length, owned: localStorage.getItem('aq_buy_owned_v2') || '' }; });
  const [c, p] = await mk(); const wt = m => p.waitForTimeout(m);
  await p.goto(base); await wt(1500);
  // a lived-in device
  await p.evaluate(async () => {
    const S = __SJ, s = S.state;
    S.applySetupPreset('beginner', true); S.ownTank?.();
    const id = Object.keys(s.stockCounts).find(k => s.stockCounts[k] > 0); s.stockCounts[id] += 3; s.plantItems[0].nx = 0.27; S.recalcAndRenderAll(true);
    S.openCarePanel('timeBar'); document.getElementById('btnStep168').click(); await new Promise(r => setTimeout(r, 1800)); S.openCarePanel(null);
  });
  // a slot, by the buttons
  await p.evaluate(() => { document.getElementById('btnHomeSlots').click(); }); await wt(600);
  const slotUi = await p.evaluate(() => [...document.querySelectorAll('#slotsModal [data-slot-act]')].filter(e => e.getClientRects().length).map(e => e.dataset.slotAct + ':' + e.textContent.trim().slice(0, 12)).join(' | '));
  console.log('   slots ui:', slotUi.slice(0, 400));
  await p.evaluate(() => { __SJ.saveToSlot('BK slot one'); __SJ.saveToSlot('BK slot two'); }); await wt(700);
  await p.evaluate(() => document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')));
  // care entry, field trip and an owned tick through the app's own stores
  await p.evaluate(async () => {
    const S = __SJ;
    document.querySelector('[data-view="sim"]')?.click(); await new Promise(r => setTimeout(r, 300));
    const set = (id, v) => { const e = document.getElementById(id); if (e) { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); } };
    set('carePh', '6.8'); set('careNo3', '10'); set('careNote', 'BACKUP note'); document.querySelector('#careCard form')?.requestSubmit();
    await new Promise(r => setTimeout(r, 300));
    document.getElementById('btnHomeFind').click(); await new Promise(r => setTimeout(r, 900));
    [...document.querySelectorAll('#findModal [data-find-v]')].filter(x => x.getClientRects().length)[1]?.click(); await new Promise(r => setTimeout(r, 500));
    for (const i of [0, 2]) { [...document.querySelectorAll('#findModal [data-find-log-add]')].filter(e => e.getClientRects().length)[i]?.click(); await new Promise(r => setTimeout(r, 350)); }
    document.querySelector('[data-find-tab="log"]')?.click(); await new Promise(r => setTimeout(r, 400));
    [...document.querySelectorAll('#findModal [data-tameo-save]')].filter(x => x.getClientRects().length)[0]?.click(); await new Promise(r => setTimeout(r, 700));
    document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
    document.querySelector('[data-list-open]')?.click(); await new Promise(r => setTimeout(r, 300));
    document.querySelectorAll('#listBody .buy-chk')[1]?.click(); await new Promise(r => setTimeout(r, 200));
    document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
    await new Promise(r => setTimeout(r, 4600));
  });
  const mine = await sig(p);
  console.log('   device A:', JSON.stringify(mine).slice(0, 700));
  ok('device A has something of each kind to back up', mine.slotN >= 1 && mine.careLog >= 1 && mine.trips >= 1 && mine.owned.length > 12, JSON.stringify({ slots: mine.slotN, care: mine.careLog, trips: mine.trips, owned: mine.owned.slice(0, 60) }));
  // back up, from where a visitor finds it
  await p.evaluate(() => document.getElementById('btnHomeSlots').click()); await wt(600);
  const dl = p.waitForEvent('download', { timeout: 6000 }).catch(() => null);
  await p.evaluate(() => document.querySelector('#slotsModal [data-slot-act="bk-out"]')?.click());
  const d = await dl; ok('backup downloads from the slots sheet', !!d, d ? d.suggestedFilename() : 'no download');
  if (!d) { console.log('r520b', LANG, W, H, bad, 'bad'); await b.close(); return; }
  const file = `../t451/bk_${LANG}_${W}.json`; await d.saveAs(file);
  const body = JSON.parse(fs.readFileSync(file, 'utf8')); console.log('   file:', d.suggestedFilename(), fs.statSync(file).size, 'bytes; parts:', Object.keys(body).join(','));
  await c.close();
  // a new device: first visit, welcome card
  const [c2, p2] = await mk(); await p2.goto(base); await p2.waitForTimeout(1500);
  const start = await p2.evaluate(() => ({ start: document.body.classList.contains('sh-start'), reach: [...document.querySelectorAll('#simpleCard button, #simpleCard a')].filter(e => e.getClientRects().length).map(e => (e.dataset.sh || e.dataset.go || e.dataset.view || e.id) + ':' + e.textContent.trim().slice(0, 14)).join(' | ') }));
  console.log('   new device start:', JSON.stringify(start).slice(0, 500));
  // the way in a newcomer has: is "open a backup" reachable without building a tank first?
  const path = await p2.evaluate(async () => { const tried = []; const vis = (e) => e && e.getClientRects().length; const w = (ms) => new Promise(r => setTimeout(r, ms));
    let b = document.querySelector('#simpleCard [data-go="lnkBackupIn"], #simpleCard [data-go="btnBackupIn"], #simpleCard [data-sh="restore"], #simpleCard [data-go="btnHomeSlots"]');
    if (vis(b)) { tried.push('welcome → ' + (b.dataset.go || b.dataset.sh)); b.click(); await w(600); }
    else { tried.push('no way in on the welcome card'); }
    const s = document.querySelector('#slotsModal.open [data-slot-act="bk-in"]'); if (vis(s)) tried.push('slots sheet → restore');
    return tried; });
  console.log('   path:', path.join(' ; '));
  const reachable = !/no way in/.test(path.join(' '));
  if (!reachable) console.log('   NOTE a first-time visitor on a new device has no visible "open backup" on the welcome card');
  await p2.evaluate(() => document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')));
  await p2.setInputFiles('#backupFile', file); await p2.waitForTimeout(2500);
  const t = await p2.evaluate(() => { const t = document.getElementById('toast'); return t.classList.contains('show') ? t.innerText.replace(/\n+/g, ' | ').slice(0, 160) : ''; });
  console.log('   toast:', t);
  const theirs = await sig(p2);
  const diff = Object.keys(mine).filter(k => JSON.stringify(mine[k]) !== JSON.stringify(theirs[k]));
  ok('everything came back on the new device', !diff.length, diff.map(k => `${k}: ${String(mine[k]).slice(0, 110)} ≠ ${String(theirs[k]).slice(0, 110)}`).join(' ;; '));
  const scr = await p2.evaluate(() => ({ start: document.body.classList.contains('sh-start'), card: document.getElementById('simpleCard').innerText.replace(/\n+/g, ' ¦ ').slice(0, 120), modal: [...document.querySelectorAll('.modal-backdrop.open')].map(m => m.id).join(',') }));
  ok('after restoring, the screen shows the restored tank (not the welcome card)', !scr.start, JSON.stringify(scr));
  await p2.screenshot({ path: `../t451/bk_${LANG}_${W}_after.png` });
  await p2.waitForTimeout(4600); await p2.reload(); await p2.waitForTimeout(1500);
  const again = await sig(p2); const d2 = Object.keys(mine).filter(k => JSON.stringify(mine[k]) !== JSON.stringify(again[k]));
  ok('and stays after a reload', !d2.length, d2.map(k => `${k}: ${String(mine[k]).slice(0, 90)} ≠ ${String(again[k]).slice(0, 90)}`).join(' ;; '));
  console.log('r520b', LANG, W, H, bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
