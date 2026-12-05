// ✥ fine move: 1 cm steps from the bar (hold repeats), arrow keys, the ☑ group, the glass, undo
const { chromium } = require('playwright'); const root = process.argv[2]; const shot = process.argv[3] === 'shot';
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const [lang, w, h, site] of [['ko', 390, 844, '/sitec/site3'], ['en', 1280, 800, '/sitev/site3'], ['ja', 360, 740, '/sitec/site3']]) {
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: shot ? 2 : 1, hasTouch: w < 600 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); localStorage.setItem('aq_hint_overlap', '1'); localStorage.setItem('aq_autosave', '0'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + root + site + '/index.html?lang=' + lang); await p.waitForTimeout(800);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter'); __S.simHour = 13; __S.setupClockH = 0; __S.stockCounts = {};
      __S.tankPresetId = 'tank60';
      __S.hardscapeItems = [{ uid: 'st', id: 'st_river', size: 'M', nx: 0.25, ny: 0.9 }]; __S.plantItems = [{ uid: 'a', id: 'pl_crypto', size: 'M', nx: 0.5, ny: 0.88 }, { uid: 'b', id: 'pl_crypto', size: 'M', nx: 0.7, ny: 0.88 }];
      __S.plantCounts = { pl_crypto: 2 }; __S.selectedUid = 'a'; __R(); });
    await p.waitForTimeout(500);
    const W = await p.evaluate(() => { const t = document.querySelector('#selBar .sel-l2').textContent; return t; });
    const pos = (u) => p.evaluate((u) => { const it = [...__S.plantItems, ...__S.hardscapeItems].find(x => x.uid === u); return [it.nx, it.ny]; }, u);
    const tw = 60;   // tank60 is 60 cm wide
    ok(`${lang}: the bar has a ✥ button and no arrow row until it is pressed`, await p.evaluate(() => !!document.querySelector('[data-sel-act="nudge"]') && !document.querySelector('.sel-nudge')), W);
    await p.locator('[data-sel-act="nudge"]').click(); await p.waitForTimeout(250);
    ok(`${lang}: pressing it shows four arrows and where the thing is`, await p.evaluate(() => document.querySelectorAll('.sel-nudge [data-sel-nudge]').length === 4 && /30\s?cm/.test(document.getElementById('selNudgePos').textContent)), await p.evaluate(() => document.getElementById('selNudgePos')?.textContent));
    const fits = await p.evaluate(() => { const bar = document.getElementById('selBar').getBoundingClientRect(); return [...document.querySelectorAll('#selBar .sel-btn')].every(x => { const r = x.getBoundingClientRect(); return r.left >= bar.left - 1 && r.right <= bar.right + 1 && r.width >= 28 && r.height >= (innerWidth > 640 ? 24 : 28); }) && document.documentElement.scrollWidth <= innerWidth + 1; });
    ok(`${lang}: every button stays inside the bar and is big enough to press`, fits);
    if (shot && lang === 'ko') await p.screenshot({ path: root + '/art3/nudge1.png' });
    let a0 = await pos('a');
    await p.locator('[data-sel-nudge="1,0"]').click(); await p.waitForTimeout(150); let a1 = await pos('a');
    ok(`${lang}: ▶ moves it exactly 1 cm to the right, nothing else`, Math.abs((a1[0] - a0[0]) * tw - 1) < 0.02 && a1[1] === a0[1] && (await pos('b'))[0] === 0.7, JSON.stringify([a0, a1]));
    ok(`${lang}: the position text follows`, await p.evaluate(() => /31\s?cm/.test(document.getElementById('selNudgePos').textContent)), await p.evaluate(() => document.getElementById('selNudgePos').textContent));
    await p.locator('[data-sel-nudge="-1,0"]').click(); await p.locator('[data-sel-nudge="-1,0"]').click(); await p.waitForTimeout(150); a1 = await pos('a');
    ok(`${lang}: ◀ twice: 1 cm left of where it started`, Math.abs((a1[0] - a0[0]) * tw + 1) < 0.02, JSON.stringify(a1));
    const y0 = a1[1]; await p.locator('[data-sel-nudge="0,-1"]').click(); await p.waitForTimeout(150); a1 = await pos('a');
    ok(`${lang}: ▲ lifts it`, a1[1] < y0 && a1[1] > y0 - 0.06, JSON.stringify([y0, a1[1]]));
    await p.locator('[data-sel-nudge="0,1"]').click(); await p.waitForTimeout(150); a1 = await pos('a');
    ok(`${lang}: ▼ puts it back`, Math.abs(a1[1] - y0) < 0.0005, JSON.stringify([y0, a1[1]]));
    // hold repeats
    const bx = await p.locator('[data-sel-nudge="1,0"]').boundingBox(); const before = (await pos('a'))[0];
    await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.mouse.down(); await p.waitForTimeout(1100); await p.mouse.up(); await p.waitForTimeout(150);
    const held = ((await pos('a'))[0] - before) * tw; await p.waitForTimeout(400); const after = ((await pos('a'))[0] - before) * tw;
    ok(`${lang}: holding ▶ keeps it moving (several cm), and it stops when let go`, held >= 4 && held <= 14 && Math.abs(after - held) < 0.01, held.toFixed(2));
    // against the glass
    await p.evaluate(() => { __S.plantItems[0].nx = 0.935; }); for (let i = 0; i < 4; i++) await p.locator('[data-sel-nudge="1,0"]').click();
    ok(`${lang}: it stops at the glass`, Math.abs((await pos('a'))[0] - 0.94) < 0.0005, JSON.stringify(await pos('a')));
    // undo takes back a run of steps
    await p.waitForTimeout(800); await p.evaluate(() => { __S.plantItems[0].nx = 0.5; __R(); document.body.click(); }); await p.waitForTimeout(700);
    for (let i = 0; i < 3; i++) await p.locator('[data-sel-nudge="1,0"]').click(); await p.waitForTimeout(900);
    const moved = (await pos('a'))[0]; await p.evaluate(() => document.getElementById('btnUndo').click()); await p.waitForTimeout(400);
    ok(`${lang}: undo takes the three steps back in one go`, Math.abs(moved - 0.55) < 0.001 && Math.abs((await pos('a'))[0] - 0.5) < 0.001, JSON.stringify([moved, await pos('a')]));
    // arrow keys
    await p.evaluate(() => { __S.selectedUid = 'a'; __R(); document.activeElement?.blur(); }); await p.waitForTimeout(300);
    const sy = await p.evaluate(() => scrollY); const k0 = (await pos('a'))[0];
    await p.keyboard.press('ArrowRight'); await p.keyboard.press('Shift+ArrowRight'); await p.waitForTimeout(200);
    ok(`${lang}: arrow key = 1 cm, Shift+arrow = 5 cm, and the page does not scroll`, Math.abs(((await pos('a'))[0] - k0) * tw - 6) < 0.03 && (await p.evaluate(() => scrollY)) === sy, (((await pos('a'))[0] - k0) * tw).toFixed(2));
    await p.evaluate(() => { __S.selectedUid = null; __R(); }); const k1 = (await pos('a'))[0]; await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(150);
    ok(`${lang}: with nothing selected the arrow keys leave the layout alone`, (await pos('a'))[0] === k1);
    // the ☑ group
    await p.evaluate(() => { __S.selectedUid = 'a'; __S.plantItems[0].nx = 0.5; __R(); }); await p.waitForTimeout(300);
    await p.locator('[data-sel-act="multi"]').click(); await p.waitForTimeout(250);
    await p.evaluate(() => { __S.groupUids = ['a', 'b', 'st']; __R(); }); await p.waitForTimeout(300);
    ok(`${lang}: the ☑ bar carries the arrows too`, await p.evaluate(() => document.querySelectorAll('.sel-nudge [data-sel-nudge]').length === 4));
    ok(`${lang}: and still says how many are selected, with remove and done on the same line`, await p.evaluate(() => { const n = document.querySelector('#selBar .sel-multi .sel-l1').getBoundingClientRect(), d = document.querySelector('[data-sel-act="mdone"]').getBoundingClientRect(), a = document.querySelector('.sel-nudge').getBoundingClientRect(); return n.width > 60 && Math.abs((n.top + n.bottom) / 2 - (d.top + d.bottom) / 2) < 16 && a.top >= d.bottom - 1; }));
    if (shot && lang === 'ko') await p.screenshot({ path: root + '/art3/nudge2.png' });
    await p.locator('[data-sel-nudge="-1,0"]').click(); await p.waitForTimeout(150);
    const g = [await pos('a'), await pos('b'), await pos('st')];
    ok(`${lang}: one press moves the whole group 1 cm`, Math.abs((g[0][0] - 0.5) * tw + 1) < 0.02 && Math.abs((g[1][0] - 0.7) * tw + 1) < 0.02 && Math.abs((g[2][0] - 0.25) * tw + 1) < 0.02, JSON.stringify(g.map(x => x[0])));
    await p.evaluate(() => { __S.hardscapeItems[0].nx = 0.065; }); for (let i = 0; i < 3; i++) await p.locator('[data-sel-nudge="-1,0"]').click(); await p.waitForTimeout(150);
    const g2 = [await pos('a'), await pos('b'), await pos('st')];
    ok(`${lang}: at the glass the group stops together and keeps its spacing`, Math.abs(g2[2][0] - 0.06) < 0.0005 && Math.abs((g2[1][0] - g2[0][0]) - 0.2) < 0.0005, JSON.stringify(g2.map(x => x[0])));
    ok(`${lang}: no page errors`, !errs.length, errs.join('|')); await c.close();
  }
  console.log(R.join('\n')); await b.close(); })();
