process.env.SJ_HOME = 'simple';
// damaged or odd saved data: the site must still open and work. node r515x.js <part> <parts>
const [, , PART = 0, PARTS = 1] = process.argv;
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => {
  const b = await chromium.launch();
  setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 114000).unref();
  let bad = 0;
  // a real save to damage
  const c0 = await b.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' }); await attach(c0);
  const p0 = await c0.newPage(); await p0.goto('http://sj.test/'); await p0.waitForTimeout(1400);
  const good = await p0.evaluate(async () => { const S = __SJ; S.applySetupPreset('beginner', true); S.ownTank?.(); S.recalcAndRenderAll(true); await new Promise(r => setTimeout(r, 4700)); const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); o[k] = localStorage.getItem(k); } return o; });
  await c0.close();
  const keys = Object.keys(good).filter(k => /^(aquarium_sim_save_v2|aq_tank_slots|aq_care|aq_tameo_v1|aq_tameo_draft_v1|aq_buy_owned_v2|aq_home|aq_theme)$/.test(k));
  console.log('save present:', !!good.aquarium_sim_save_v2, (good.aquarium_sim_save_v2 || '').length);
  const save = good.aquarium_sim_save_v2 || '{}';
  const mut = (f) => { try { const o = JSON.parse(save); f(o); return JSON.stringify(o); } catch (e) { return save; } };
  const cases = [
    ['save: not JSON', { aquarium_sim_save_v2: '{"tankPresetId":"tank60",' }],
    ['save: null', { aquarium_sim_save_v2: 'null' }],
    ['save: a list', { aquarium_sim_save_v2: '[1,2,3]' }],
    ['save: a string', { aquarium_sim_save_v2: '"hello"' }],
    ['save: empty object', { aquarium_sim_save_v2: '{}' }],
    ['save: unknown tank id', { aquarium_sim_save_v2: mut(o => { o.tankPresetId = 'tank_gone'; }) }],
    ['save: unknown species and plant', { aquarium_sim_save_v2: mut(o => { o.stockCounts = { no_such_fish: 5, tr_neon: 3 }; o.plantItems = [{ id: 'pl_gone', nx: 0.5, ny: 0.9, size: 1, uid: 1 }, ...(o.plantItems || []).slice(0, 2)]; }) }],
    ['save: counts as text, negative, huge', { aquarium_sim_save_v2: mut(o => { o.stockCounts = { tr_neon: '12', tr_cardinal: -4, tr_guppy: 1e9, tr_platy: null, tr_molly: 2.7 }; }) }],
    ['save: positions NaN/outside', { aquarium_sim_save_v2: mut(o => { (o.plantItems || []).forEach((i, n) => { if (n % 3 === 0) i.nx = null; if (n % 3 === 1) i.nx = 44; if (n % 3 === 2) { i.ny = 'x'; i.size = -2; } }); (o.hardscapeItems || []).forEach(i => { i.nx = -3; i.rot = 'abc'; }); }) }],
    ['save: items not lists', { aquarium_sim_save_v2: mut(o => { o.plantItems = { a: 1 }; o.hardscapeItems = 'none'; o.selectedFilterIds = 'hob'; o.stockCounts = [1, 2]; }) }],
    ['save: custom size junk', { aquarium_sim_save_v2: mut(o => { o.tankPresetId = 'custom'; o.customW = 'wide'; o.customD = 0; o.customH = 99999; o.waterLevel = 7; o.substrateDepthCm = -5; }) }],
    ['save: unknown equipment ids', { aquarium_sim_save_v2: mut(o => { o.lightId = 'laser'; o.heaterId = 'sun'; o.substrateId = 'gold'; o.co2Mode = 'nitro'; o.selectedFilterIds = ['x1', 'x2']; o.airPumpId = 7; o.wavePumpId = {}; }) }],
    ['save: sim numbers junk', { aquarium_sim_save_v2: mut(o => { for (const k of Object.keys(o)) if (typeof o[k] === 'number' && !/custom|Depth|Level/.test(k)) o[k] = k.length % 2 ? NaN : -1e12; o.fishSick = 'yes'; o.treatUntil = 'soon'; }) }],
    ['save: very old shape', { aquarium_sim_save_v2: '{"tank":"60","fish":["neon"],"version":1}' }],
    ['slots: not JSON', { aq_tank_slots: '[{"name":"a",' }],
    ['slots: an object', { aq_tank_slots: '{"a":1}' }],
    ['slots: junk entries', { aq_tank_slots: JSON.stringify([null, 5, 'x', { name: 'no data' }, { id: 's1', name: '<img src=x onerror=window.__xss=1>', data: null }, { id: 's2', name: 'ok', data: JSON.parse(save) }]) }],
    ['care: junk', { aq_care: '{"default":{"log":"none","tasks":[1,2,null],"every":{"wc":"often"}},"x":7}' }],
    ['care: not JSON', { aq_care: 'undefined' }],
    ['tameo: junk', { aq_tameo_v1: '{"trips":[null,{"date":"yesterday","items":"fish"},{"items":[{"id":"zz","n":-1}]}],"dex":"all"}', aq_tameo_draft_v1: '[[[' }],
    ['owned list: junk', { aq_buy_owned_v2: '{"default":"all","s1":[1,2,{}]}', aq_buy_owned: '{' }],
    ['undo history: junk', {}, { sj_undo_v1: '{"hist":[null,"x",{}],"i":99}' }],
    ['undo history: not JSON', {}, { sj_undo_v1: 'oops', sj_ex0: '{{' }],
    ['small settings: junk', { aq_home: 'banana', aq_theme: '<b>', aq_autosave_told: '{}', aq_lang: 'xx' }],
    ['everything at once', { aquarium_sim_save_v2: '{bad', aq_tank_slots: '{bad', aq_care: '{bad', aq_tameo_v1: '{bad', aq_buy_owned_v2: '{bad' }, { sj_undo_v1: '{bad' }],
  ];
  let n = 0;
  for (const [name, ls, ss] of cases) {
    if (n++ % +PARTS !== +PART) continue;
    const c = await b.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); await attach(c);
    await c.addInitScript(([base, ls, ss]) => { try { if (!sessionStorage.getItem('__seeded')) { sessionStorage.setItem('__seeded', '1'); for (const [k, v] of Object.entries(base)) localStorage.setItem(k, v); for (const [k, v] of Object.entries(ls)) localStorage.setItem(k, v); for (const [k, v] of Object.entries(ss || {})) sessionStorage.setItem(k, v); } } catch (_) {} }, [good, ls, ss || {}]);
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
    const msgs = [];
    try {
      await p.goto('http://sj.test/'); await p.waitForTimeout(1600);
      const s = await p.evaluate(() => { const S = window.__SJ; if (!S || !S.state) return { dead: true }; const st = S.state, c = st.computed || {}; const card = document.getElementById('simpleCard'); const txt = (card?.innerText || '') + ' ' + (document.getElementById('statusBar')?.innerText || ''); return { card: (card?.innerText || '').replace(/\n+/g, ' ¦ ').slice(0, 90), vis: !!card?.getClientRects().length, junk: (txt.match(/NaN|undefined|Infinity|\[object/g) || []).join(','), nan: Object.entries(c).filter(([, v]) => typeof v === 'number' && !Number.isFinite(v)).map(([k]) => k).slice(0, 6).join(','), stock: Object.entries(st.stockCounts || {}).filter(([, v]) => !(Number.isInteger(v) && v >= 0 && v < 100000)).map(([k, v]) => k + '=' + v).join(','), xss: !!window.__xss, dims: (() => { try { const d = S.getTankDims(); return d.w + '×' + d.d + '×' + d.h; } catch (e) { return 'ERR ' + e.message; } })(), pl: Array.isArray(st.plantItems) ? st.plantItems.filter(i => !(i.nx >= 0 && i.nx <= 1)).length : 'not a list' }; });
      if (s.dead) msgs.push('app did not start');
      else {
        if (!s.vis) msgs.push('home card not visible');
        if (s.junk) msgs.push('text shows ' + s.junk);
        if (s.nan) msgs.push('non-finite numbers: ' + s.nan);
        if (s.stock) msgs.push('odd counts kept: ' + s.stock);
        if (s.xss) msgs.push('script ran from a slot name');
        if (/ERR|NaN|undefined/.test(s.dims)) msgs.push('tank size ' + s.dims);
        if (s.pl) msgs.push('plants out of place: ' + s.pl);
        // use it a little: every main screen, the slots and care, one hour of time
        const use = await p.evaluate(async () => { const S = __SJ, out = []; const step = async (nm, f) => { try { await f(); await new Promise(r => setTimeout(r, 120)); } catch (e) { out.push(nm + ': ' + e.message.slice(0, 90)); } };
          await step('recalc', () => S.recalcAndRenderAll(true));
          await step('shop', () => { S.openShop('edit', 'fish'); S.openShop('edit', 'tank'); S.openShop('edit', 'layout'); document.getElementById('btnShopBack')?.click(); });
          await step('slots', () => { document.querySelector('[data-go="btnHomeSlots"]')?.click(); document.getElementById('btnHomeSlots')?.click(); });
          await step('close', () => document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')));
          await step('list', () => document.querySelector('[data-list-open]')?.click());
          await step('close', () => document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')));
          await step('find', () => document.getElementById('btnHomeFind')?.click());
          await step('find tabs', () => document.querySelectorAll('[data-find-tab]').forEach(t => t.click()));
          await step('close', () => document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open')));
          await step('time', () => { S.openCarePanel('timeBar'); document.getElementById('btnStep24')?.click(); });
          await new Promise(r => setTimeout(r, 900));
          await step('undo', () => { document.getElementById('btnUndo')?.click(); document.getElementById('btnRedo')?.click(); });
          await step('preset', () => S.applySetupPreset('starter', true));
          return { out, slotTxt: '', nan: Object.entries(S.state.computed).filter(([, v]) => typeof v === 'number' && !Number.isFinite(v)).map(([k]) => k).slice(0, 5).join(','), xss: !!window.__xss };
        });
        if (use.out.length) msgs.push('using it: ' + use.out.join(' | '));
        if (use.nan) msgs.push('after use, non-finite: ' + use.nan);
        if (use.xss) msgs.push('script ran from saved text');
        await p.reload(); await p.waitForTimeout(1200);
        if (!(await p.evaluate(() => !!(window.__SJ && __SJ.state && document.getElementById('simpleCard')?.getClientRects().length)))) msgs.push('after reload: app not up');
      }
    } catch (e) { msgs.push('STOP ' + e.message.slice(0, 120)); }
    if (errs.length) msgs.push('errors: ' + [...new Set(errs)].slice(0, 3).join(' | '));
    if (msgs.length) { bad++; console.log('BAD', name, '→', msgs.join(' ;; ').slice(0, 700)); } else console.log('  ok', name);
    await c.close();
  }
  console.log('r515x', PART, PARTS, bad, 'bad');
  await b.close();
})().catch(e => { console.log('STOP', e.message.slice(0, 300)); process.exit(1); });
