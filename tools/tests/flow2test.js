// r175: flow follow-ups — bigger sponge/sump in the setups, flow verdict in the main health check, felt turnover for stream fish, canister outlet height
const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const lang of ['ko', 'en', 'ja']) { const c = await b.newContext({ viewport: { width: 1280, height: 860 } });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + S + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(1500);
    const WORD = { ko: /부딪혀/, en: /collide/, ja: /ぶつかり/ }[lang];
    // every recommended setup now turns its water over at least 4 times an hour, and none has colliding streams or still zones
    const ids = await p.evaluate(() => { document.querySelector('#exampleBar [data-ex="presets"]').click(); const o = []; for (const g of ['fish', 'native', 'biotope', 'turtle']) { document.querySelector(`[data-preset-group="${g}"]`).click(); o.push(...[...document.querySelectorAll('[data-preset-apply]')].map(x => x.dataset.presetApply)); } return o; });
    const pr = []; for (const id of ids) pr.push(await p.evaluate((id) => { __apply(id, true); __R(); const c = __S.computed, cf = __cf(); return { id, to: c.turnover, loop: c.flowPat.loop, dead: c.flowPat.dead, bad: cf.reasons.filter(x => x.level === 'bad').length, d: (c.diagnostics || []).filter(x => /🌊/.test(x.text)).length, sick: (c.diagnostics || []).filter(x => x.level === 'bad').length }; }, id));
    ok(`${lang}: all ${ids.length} recommended setups turn over ≥ 4x/h, with no equipment fault, collision or still zone`, ids.length >= 24 && pr.every(x => x.to >= 4 && x.bad === 0 && x.loop !== 'clash' && x.dead < 0.35 && x.d === 0 && x.sick === 0), JSON.stringify(pr.filter(x => !(x.to >= 4 && x.bad === 0 && x.loop !== 'clash' && x.dead < 0.35 && x.d === 0 && x.sick === 0))));
    const nf = await p.evaluate(() => ['sponge_large', 'sump_large'].map(id => { const f = __FL.find(x => x.id === id); return f ? [f.type, f.lph, Object.values(f.name).every(x => x.length > 4), Object.values(f.desc).every(x => x.length > 8)] : null; }));
    ok(`${lang}: the large sponge filter and large sump exist with names and notes`, nf.every(x => x && x[2] && x[3]) && nf[0][0] === 'sponge' && nf[1][0] === 'sump' && nf[1][1] > 3000, JSON.stringify(nf));
    const set = (cfg) => p.evaluate((cfg) => { __apply('intermediate', true); __S.tankPresetId = cfg.tank || 'tank60'; __S.selectedFilterIds = cfg.filters; __S.filterPositions = Object.assign({}, __S.filterPositions, cfg.pos || {}); __S.wavePumpId = 'none'; if (cfg.stock) __S.stockCounts = cfg.stock; __R(); const c = __S.computed, f = c.flowPat;
      return { loop: f.loop, clash: f.clash, circ: c.circTurnover, effTo: c.effTurnover, diag: (c.diagnostics || []).filter(x => /🌊/.test(x.text)).map(x => x.level + ' ' + x.text), all: (c.diagnostics || []).map(x => x.text).join(' ¦ ') }; }, cfg);
    const L2R = { intake: 'left_back', outflow: 'left_to_right' }, R2L = { intake: 'right_back', outflow: 'right_to_left' };
    const a = await set({ filters: ['eheim_2213', 'neatly_ex60'], pos: { eheim_2213: L2R, neatly_ex60: R2L } });
    ok(`${lang}: colliding streams are named in the main health check with both figures`, a.diag.length === 1 && /^warn/.test(a.diag[0]) && WORD.test(a.diag[0]) && a.diag[0].includes(a.circ.toFixed(1)) && a.diag[0].includes(a.effTo.toFixed(1)), JSON.stringify(a.diag));
    // outlet height: one outlet lowered turns the collision into a loop
    const g = await set({ filters: ['eheim_2213', 'neatly_ex60'], pos: { eheim_2213: L2R, neatly_ex60: Object.assign({ h: 'low' }, R2L) } });
    ok(`${lang}: lowering one outlet turns the collision into one big loop, nothing lost`, g.loop === 'gyre' && g.diag.length === 0 && g.effTo === g.circ, JSON.stringify(g));
    const m = await set({ filters: ['eheim_2213', 'neatly_ex60'], pos: { eheim_2213: L2R, neatly_ex60: Object.assign({ h: 'mid' }, R2L) } });
    ok(`${lang}: half-way down it still partly collides, less than head-on`, m.clash < a.clash && m.clash > g.clash, `${a.clash} ${m.clash} ${g.clash}`);
    // the picture: the outlet pipe ends lower
    await p.waitForTimeout(800);
    const fj = await p.evaluate(() => { __S.filterPositions.neatly_ex60 = { intake: 'right_back', outflow: 'right_to_left', h: 'low' }; __R(); return new Promise(r => setTimeout(() => r((__S._fj || []).map(j => [j.dx, Number(j.ny.toFixed(2))])), 900)); });
    ok(`${lang}: the lowered outlet's stream is drawn and felt lower in the tank`, fj.length === 2 && fj.some(j => j[0] < 0 && j[1] > 0.55) && fj.some(j => j[0] > 0 && j[1] < 0.25), JSON.stringify(fj));
    // the panel: a height select per canister, and changing it recalculates
    await p.evaluate(() => { document.getElementById('btnOpenLayoutShop') && 0; __S.mainTab = 'equip'; });
    const ui = await p.evaluate(async () => { __S.filterPositions.neatly_ex60 = { intake: 'right_back', outflow: 'right_to_left' }; __R(); const tabs = []; __S.mainTab = 'gear'; __S.gearStep = 'filter'; __rct(); await new Promise(r => setTimeout(r, 200));
      const sels = [...document.querySelectorAll('[data-canister-height]')]; if (!sels.length) return { n: 0, tabs: tabs.map(t => t.dataset.tab || t.dataset.mainTab) };
      const before = __S.computed.flowPat.loop; const sel = sels.find(x => x.dataset.canisterHeight === 'neatly_ex60'); sel.value = 'low'; sel.dispatchEvent(new Event('change', { bubbles: true })); await new Promise(r => setTimeout(r, 300));
      const sel2 = document.querySelector('[data-canister-height="neatly_ex60"]'); return { n: sels.length, opts: sel.options.length, before, after: __S.computed.flowPat.loop, kept: sel2 && sel2.value, saved: __S.filterPositions.neatly_ex60.h, undef: /undefined/.test(sel.parentElement.textContent) }; });
    ok(`${lang}: each canister has an outlet-height choice; picking "low" recalculates at once`, ui.n === 2 && ui.opts === 3 && ui.before === 'clash' && ui.after === 'gyre' && ui.kept === 'low' && ui.saved === 'low' && !ui.undef, JSON.stringify(ui));
    // stream fish feel the lost circulation
    const st = async (pos2) => p.evaluate((pos2) => { __apply('intermediate', true); __S.tankPresetId = 'tank90'; __S.selectedFilterIds = ['eheim_2213', 'neatly_ex60']; __S.filterPositions.eheim_2213 = { intake: 'left_back', outflow: 'left_to_right' }; __S.filterPositions.neatly_ex60 = pos2; __S.wavePumpId = 'none'; __S.stockCounts = { tr_hillstream: 3 }; __R();
      const c = __S.computed; const txt = [...document.querySelectorAll('body *')].length; return { circ: c.circTurnover, eff: c.effTurnover }; }, pos2);
    const s1 = await st(R2L), s2 = await st({ intake: 'right_back', outflow: 'left_to_right' });
    ok(`${lang}: a hillstream tank that has 6x/h on paper falls short when its outlets collide`, s1.circ === s2.circ && s2.eff === s2.circ && s1.eff < s1.circ, JSON.stringify([s1, s2]));
    ok(`${lang}: no page errors`, errs.length === 0, errs.join('|').slice(0, 300)); await c.close(); }
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`flow2test pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
