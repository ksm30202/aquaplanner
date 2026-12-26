process.env.SJ_HOME = 'simple';
// Save & share from the simple home: each share button reacts, the link opens as the same tank for someone else, after edits and time. node r510h.js <lang> <w> <h> <preset>
const [, , LANG = 'ko', W = 390, H = 780, PR = 'beginner'] = process.argv;
const { chromium } = require('playwright');
const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 114000).unref();
  let bad = 0; const ok = (nm, v, x = '') => { if (!v) { bad++; console.log('BAD', nm, String(x).slice(0, 700)); } else console.log('  ok', nm, String(x).slice(0, 170)); };
  const mob = +W < 1000;
  const mk = async () => { const c = await b.newContext({ viewport: { width: +W, height: +H }, hasTouch: mob, isMobile: mob, serviceWorkers: 'block', acceptDownloads: true }); await attach(c); const p = await c.newPage(); p.on('pageerror', e => { bad++; console.log('BAD err', e.message.slice(0, 200)); }); return [c, p]; };
  const base = 'http://sj.test/' + (LANG === 'ko' ? '' : LANG + '/');
  const [c, p] = await mk();
  const wt = m => p.waitForTimeout(m);
  const sig = (pg) => pg.evaluate(() => { const s = __SJ.state, c = s.computed; return { tank: s.tankPresetId, sub: s.substrateId, filters: (s.selectedFilterIds || []).join(','), light: s.lightId, heater: s.heaterId, co2: s.co2Mode, stock: Object.entries(s.stockCounts).filter(([, n]) => n > 0).map(([k, n]) => k + '×' + n).sort().join(','), plants: s.plantItems.map(i => [i.id, i.size, Math.round(i.nx * 100), Math.round(i.ny * 100)].join(':')).sort().join(','), hard: s.hardscapeItems.map(i => [i.id, i.size, Math.round(i.nx * 100), Math.round(i.ny * 100)].join(':')).sort().join(','), pctNow: c.stockingPct, pctAdult: c.stockingPctAdult, wl: s.waterLevel }; });
  const toast = () => p.evaluate(() => { const t = document.getElementById('toast'); return t.classList.contains('show') ? t.innerText.replace(/\n+/g, ' | ').slice(0, 110) : ''; });
  await p.goto(base); await wt(1500);
  await p.evaluate((PR) => { __SJ.applySetupPreset(PR, true); __SJ.ownTank?.(); }, PR); await wt(500);
  // some edits and some time, as a real tank would have
  await p.evaluate(() => { const s = __SJ.state; const id = Object.keys(s.stockCounts).find(k => s.stockCounts[k] > 0); s.stockCounts[id] += 2; if (s.plantItems[0]) { s.plantItems[0].nx = 0.31; } __SJ.recalcAndRenderAll(true); __SJ.openCarePanel('timeBar'); document.getElementById('btnStep168').click(); }); await wt(2200);
  await p.evaluate(() => __SJ.openCarePanel(null));
  const mine = await sig(p);
  await p.click('[data-view="more"]'); await wt(300); await p.click('[data-view="save"]'); await wt(300); await p.click('[data-go="btnHomeShare"]'); await wt(900);
  const m0 = await p.evaluate(() => { const m = document.getElementById('shareModal'); const br = (m.querySelector('.modal') || m.firstElementChild).getBoundingClientRect(); const out = []; for (const e of m.querySelectorAll('button, a, label, small, b, span, p, input, textarea')) { const r = e.getBoundingClientRect(); if (r.width < 3 || r.height < 3) continue; if (r.right > Math.min(innerWidth, br.right) + 2 || r.left < br.left - 2) out.push((e.innerText || e.value || '').trim().slice(0, 24)); } return { open: m.classList.contains('open'), acts: [...m.querySelectorAll('[data-share-act]')].filter(e => e.getClientRects().length).map(e => e.dataset.shareAct + ':' + e.textContent.trim().slice(0, 14)), out: [...new Set(out)].slice(0, 5), hs: document.documentElement.scrollWidth > innerWidth + 1, url: (m.querySelector('input[type="text"], input[readonly], textarea')?.value || '').slice(0, 200) }; });
  console.log('   share:', JSON.stringify(m0));
  ok('share opens from More → Save & share, nothing outside the sheet', m0.open && !m0.hs && !m0.out.length, JSON.stringify(m0.out));
  await p.screenshot({ path: `../t451/h_${LANG}_${W}.png` });
  let link = '';
  await p.exposeFunction('__grab', (t) => { link = t; });
  await p.evaluate(() => { const w = (t) => { window.__grab(String(t)); return Promise.resolve(); }; try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: w }, configurable: true }); } catch (_) {} const ex = document.execCommand.bind(document); document.execCommand = (cmd) => { if (cmd === 'copy') { const a = document.activeElement; window.__grab(a && a.value ? a.value : String(getSelection())); return true; } return ex(cmd); }; });
  for (const a of m0.acts.map(x => x.split(':')[0])) {
    const dl = p.waitForEvent('download', { timeout: 2500 }).catch(() => null);
    link = '';
    await p.evaluate((a) => { const e = [...document.querySelectorAll('#shareModal [data-share-act="' + a + '"]')].filter(x => x.getClientRects().length)[0]; e?.scrollIntoView({ block: 'center' }); e?.click(); }, a);
    const d = await dl; await wt(400);
    const t = await toast();
    console.log(`   ${a}: ${d ? 'file ' + d.suggestedFilename() : ''} ${link ? 'copied ' + link.replace(/\n+/g, ' / ').slice(0, 110) : ''} | ${t}`);
    if (!d && !link && !t && !(await p.evaluate(() => document.querySelectorAll('.modal-backdrop.open').length !== 1))) { bad++; console.log('BAD no reaction to share button', a); }
    if (/^https?:\/\/\S+#s=/.test(link) || /#s=/.test(link)) var url = (link.match(/https?:\/\/\S+/) || [link])[0];
    await p.evaluate(() => { const ms = [...document.querySelectorAll('.modal-backdrop.open')]; if (ms.length > 1) ms.pop().querySelector('[data-modal-close], .modal-x, button')?.click(); }); await wt(200);
  }
  ok('a share link was copied', !!url, url);
  if (url) {
    console.log('   link length', url.length);
    const [c2, p2] = await mk();
    await p2.goto(url.replace(/^https?:\/\/[^/]+\//, 'http://sj.test/')); await p2.waitForTimeout(2500);
    const theirs = await sig(p2);
    const diff = Object.keys(mine).filter(k => JSON.stringify(mine[k]) !== JSON.stringify(theirs[k]));
    ok('someone else opening the link sees the same tank', !diff.length, diff.map(k => `${k}: ${String(mine[k]).slice(0, 90)} ≠ ${String(theirs[k]).slice(0, 90)}`).join(' ;; '));
    await p2.screenshot({ path: `../t451/h_${LANG}_${W}_recv.png` });
    await c2.close();
  }
  console.log('r510h', LANG, W, H, PR, bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
