// r188: a recommended setup or layout template asks before it replaces a tank the visitor changed.  node replacetest.js $S
const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const [lang, vw] of [['ko', 390], ['en', 1280], ['ja', 360]]) { const c = await b.newContext({ viewport: { width: vw, height: 820 } });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + S + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(1500);
    const WORD = { ko: /자동 저장된 어항도 함께/, en: /auto-saved tank/, ja: /自動保存された水槽も/ }[lang];
    const open = () => p.evaluate(() => { const m = document.getElementById('presetModal'); if (!m.classList.contains('open')) document.querySelector('#exampleBar [data-ex="presets"]').click(); document.querySelector('[data-preset-group="fish"]').click(); });
    const clickPreset = (i) => p.evaluate((i) => { const a = document.querySelectorAll('[data-preset-apply]')[i]; a.click(); return a.dataset.presetApply; }, i);
    const st = () => p.evaluate(() => { const d = document.getElementById('replaceConfirm'); const r = d && d.firstElementChild.getBoundingClientRect(); return { dlg: !!d, txt: d ? d.textContent : '', fits: !r || (r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight), neon: __S.stockCounts.tr_neon || 0, fish: JSON.stringify(__S.stockCounts), plants: __S.plantItems.length, modal: document.getElementById('presetModal').classList.contains('open') }; });
    // 1. an untouched example tank: browsing setups asks nothing
    await open(); await clickPreset(1); let a = await st(); const fishA = a.fish;
    ok(`${lang}: switching between recommended setups without changing anything asks nothing`, !a.dlg && !a.modal, JSON.stringify(a).slice(0, 200));
    // 2. the visitor changes the tank, then picks a setup: asked first, nothing changed yet
    await p.evaluate(() => { __S.stockCounts.tr_neon = (__S.stockCounts.tr_neon || 0) + 7; __R(); }); const mine = (await st()).fish;
    await open(); await clickPreset(2); a = await st();
    ok(`${lang}: after a change, picking a setup asks first and says the auto-saved tank is replaced too`, a.dlg && WORD.test(a.txt) && /↶/.test(a.txt) && a.fish === mine && a.fits && !/undefined/.test(a.txt), JSON.stringify(a).slice(0, 300));
    // 3. cancel keeps the tank
    await p.click('#replaceConfirm [data-rc="no"]'); a = await st();
    ok(`${lang}: Cancel keeps the tank exactly as it was`, !a.dlg && a.fish === mine, a.fish);
    await clickPreset(2); await p.keyboard.press('Escape'); a = await st();
    ok(`${lang}: Escape cancels too`, !a.dlg && a.fish === mine, a.fish);
    // 4. confirm applies; undo brings the old tank back
    await open(); await clickPreset(2); await p.click('#replaceConfirm [data-rc="yes"]'); a = await st();
    ok(`${lang}: Replace applies the setup`, !a.dlg && a.fish !== mine && !a.modal, a.fish);
    await p.evaluate(() => document.getElementById('btnUndo').click()); a = await st();
    ok(`${lang}: undo brings the previous tank back`, a.fish === mine, a.fish);
    // 5. layout templates: same question, worded for the layout
    const tp = await p.evaluate(() => { __S.plantItems.push({ uid: 'x1', id: 'pl_anubias', size: 'M', nx: 0.5, ny: 0.88 }); __R(); const n = __S.plantItems.length; const d = document.querySelector('details.comp-fold'); if (d) d.open = true; const t = document.querySelector('[data-scape-tpl]'); if (!t) return { none: true }; t.click(); const dl = document.getElementById('replaceConfirm'); return { n, dlg: !!dl, txt: dl ? dl.textContent : '', now: __S.plantItems.length }; });
    const LW = { ko: /물고기와 장비는 그대로/, en: /Fish and equipment stay/, ja: /魚と機材はそのまま/ }[lang];
    ok(`${lang}: a layout template asks too, and says fish and equipment stay`, tp.none || (tp.dlg && LW.test(tp.txt) && tp.now === tp.n), JSON.stringify(tp).slice(0, 300));
    if (!tp.none) { await p.click('#replaceConfirm [data-rc="yes"]'); const t2 = await p.evaluate(() => ({ dlg: !!document.getElementById('replaceConfirm'), x: __S.plantItems.some(i => i.uid === 'x1') })); ok(`${lang}: confirming applies the template`, !t2.dlg && !t2.x, JSON.stringify(t2)); }
    // 6. an empty tank is never asked about
    const e = await p.evaluate(() => { __S.plantItems = []; __S.hardscapeItems = []; __S.stockCounts = {}; __R(); document.querySelector('#exampleBar [data-ex="presets"]')?.click(); const m = document.getElementById('presetModal'); if (!m.classList.contains('open')) (document.querySelector('[data-preset-open]') || { click() {} }).click(); document.querySelector('[data-preset-group="fish"]').click(); document.querySelectorAll('[data-preset-apply]')[0].click(); return { dlg: !!document.getElementById('replaceConfirm'), n: Object.keys(__S.stockCounts).length }; });
    ok(`${lang}: an empty tank takes a setup without a question`, !e.dlg && e.n > 0, JSON.stringify(e));
    ok(`${lang}: no page errors`, errs.length === 0, errs.join('|').slice(0, 300)); await c.close(); }
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`replacetest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
