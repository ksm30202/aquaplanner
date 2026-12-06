// r165: one row under the tank — undo, redo, pin, light, full screen, simulation; health, details, clock and care buttons open right below it
const { chromium } = require('playwright'); const S = process.argv[2]; const shot = process.argv[3] === 'shot';
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const lang of ['ko', 'en', 'ja']) for (const w of [320, 360, 390, 430, 600, 768, 1280]) {
    const c = await b.newContext({ viewport: { width: w, height: 900 } });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + S + '/sitec/site3/index.html?lang=' + lang); await p.waitForTimeout(1500);
    const read = () => p.evaluate(() => { const vis = (e) => !!e && e.offsetParent !== null && e.getBoundingClientRect().width > 0; const r = (e) => { const x = e.getBoundingClientRect(); return { l: Math.round(x.left), r: Math.round(x.right), t: Math.round(x.top), b: Math.round(x.bottom), cy: Math.round((x.top + x.bottom) / 2) }; };
      const g = (id) => document.getElementById(id); const row = document.querySelector('.view-tools'); const rr = r(row);
      const ids = ['btnUndo', 'btnRedo', 'btnCollapseTank', 'lightStatusBadge', 'btnFullTank', 'btnMoreTools', 'btnReport', 'btnTankInfo', 'simClock'];
      const items = ids.map(id => ({ id, in: !!g(id) && row.contains(g(id)), vis: vis(g(id)), ...(vis(g(id)) ? r(g(id)) : {}) }));
      const acts = document.querySelector('.tank-actions'); const mt = g('btnMoreTools');
      return { row: rr, items, acts: vis(acts) ? r(acts) : null, sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, rep: g('btnReport').textContent.trim(), mt: mt.textContent.trim(), mtTxt: vis(mt.querySelector('.mt-txt')), dot: getComputedStyle(mt, '::after').content, open: document.body.classList.contains('tools-open') }; });
    const a = await read(); const t = `${lang} ${w}`; const I = (o, id) => o.items.find(x => x.id === id);
    const need = w <= 640 ? ['btnUndo', 'btnRedo', 'btnCollapseTank', 'lightStatusBadge', 'btnFullTank', 'btnMoreTools'] : ['lightStatusBadge', 'btnFullTank', 'btnMoreTools'];
    const it = a.items.filter(x => need.includes(x.id));
    ok(`${t}: closed — the row's buttons are all shown in the one row`, it.every(x => x.in && x.vis), JSON.stringify(it.filter(x => !x.in || !x.vis).map(x => x.id)));
    const cys = it.filter(x => x.vis).map(x => x.cy);
    ok(`${t}: closed — they share one line`, Math.max(...cys) - Math.min(...cys) <= 3, JSON.stringify(cys));
    ok(`${t}: closed — nothing is cut off or overlaps`, it.every(x => x.l >= a.row.l - 1 && x.r <= a.row.r + 1) && it.slice().sort((x, y) => x.l - y.l).every((x, i, arr) => i === 0 || x.l >= arr[i - 1].r - 1) && a.sw <= a.cw, JSON.stringify({ row: a.row, it: it.map(x => [x.id, x.l, x.r]), sw: a.sw }));
    ok(`${t}: closed — health, details, clock and care buttons are folded away`, !I(a, 'btnReport').vis && !I(a, 'btnTankInfo').vis && !I(a, 'simClock').vis && !a.acts);
    ok(`${t}: closed — the simulation button is named${w > 340 ? ' in words' : ''}`, w > 340 ? a.mtTxt && /시뮬레이션|Simulate|シミュ/.test(a.mt) : /🧪/.test(a.mt), a.mt);
    ok(`${t}: closed, healthy — no alert dot on the simulation button`, a.dot === 'none' || a.dot === 'normal' || a.dot === '""', a.dot);
    for (const cls of ['warn', 'bad']) { const d = await p.evaluate((cls) => { const r = document.getElementById('btnReport'); const keep = r.className; r.className = 'ts-report ' + cls; const v = getComputedStyle(document.getElementById('btnMoreTools'), '::after').content; r.className = keep; return v; }, cls);
      ok(`${t}: closed, health ${cls} — the simulation button carries a dot`, /●/.test(d), d); }
    if (shot && lang === 'ko' && (w === 360 || w === 390 || w === 1280)) await p.screenshot({ path: `${S}/art3/row_${w}_closed.png`, clip: { x: 0, y: Math.max(0, a.row.t - 60), width: w, height: 190 } });
    await p.evaluate(() => document.getElementById('btnMoreTools').click()); await p.waitForTimeout(400);
    const o = await read(); const ck = I(o, 'simClock'), rp = I(o, 'btnReport'), ti = I(o, 'btnTankInfo');
    ok(`${t}: open — clock, health and details come below the row on one line, care buttons under them`, o.open && ck.vis && rp.vis && ti.vis && o.acts && ck.t >= o.row.b - 1 && Math.abs(ck.cy - rp.cy) <= 3 && Math.abs(rp.cy - ti.cy) <= 3 && o.acts.t >= ck.b - 1, JSON.stringify({ row: o.row, ck, rp, ti, acts: o.acts }));
    ok(`${t}: open — health and details fit inside the screen`, rp.l >= 0 && ti.r <= w && rp.r <= ti.l + 1 && ck.r <= rp.l + 1, JSON.stringify([ck, rp, ti]));
    ok(`${t}: open — the health badge says how the tank is`, o.rep.length >= 2, o.rep);
    ok(`${t}: open — the simulation button stays where it was`, Math.abs(I(a, 'btnMoreTools').l - I(o, 'btnMoreTools').l) <= 2 && Math.abs(I(a, 'btnMoreTools').cy - I(o, 'btnMoreTools').cy) <= 2, JSON.stringify([I(a, 'btnMoreTools'), I(o, 'btnMoreTools')]));
    ok(`${t}: open — no sideways scroll`, o.sw <= o.cw, o.sw + '/' + o.cw);
    if (shot && lang === 'ko' && (w === 360 || w === 390 || w === 1280)) await p.screenshot({ path: `${S}/art3/row_${w}_open.png`, clip: { x: 0, y: Math.max(0, o.row.t - 60), width: w, height: 330 } });
    const rep = await p.evaluate(() => { document.getElementById('btnReport').click(); const s = document.getElementById('reportSheet'); const v = s && !s.hidden; if (v) document.getElementById('btnReport').click(); return v; });
    ok(`${t}: open — the health badge opens the report`, rep);
    ok(`${t}: no page errors`, errs.length === 0, errs.join('|').slice(0, 200));
    await c.close(); }
  console.log(R.filter(x => x.startsWith('FAIL')).join('\n')); console.log(`rowtest pass=${R.filter(x => x.startsWith('PASS')).length} fail=${R.filter(x => x.startsWith('FAIL')).length}`); await b.close(); })();
