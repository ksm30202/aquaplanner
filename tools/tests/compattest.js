// tank-mate warnings added in r157: a male betta with showy long-finned fish and with shrimp; shrimp with fish big enough to eat them
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  for (const lang of ['ko', 'en', 'ja']) { const c = await b.newContext({ viewport: { width: 390, height: 844 } });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_autosave', '0'); });
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + root + '/site3/index.html?lang=' + lang); await p.waitForTimeout(700);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter'); });
    // reasons for adding a to a tank that holds b, minus those a gets in an empty tank
    const pair = (a, b2) => p.evaluate(([a, b2]) => { const sp = __SP.find(s => s.id === a); __S.stockCounts = {}; __R(); const solo = new Set((__compat(sp).reasons || []).map(r => r.text));
      __S.stockCounts = { [b2]: 3 }; __R(); return (__compat(sp).reasons || []).filter(r => !solo.has(r.text)).map(r => r.level + ':' + r.text); }, [a, b2]);
    const W = { ko: [/공격/, /잡아먹/], en: [/attack/, /eat/i], ja: [/攻撃/, /食べ|捕食/] }[lang];
    const warnBoth = async (a, b2, re, what) => { const x = await pair(a, b2), y = await pair(b2, a);
      ok(`${lang}: ${what} — warned from both sides, once each`, x.filter(t => re.test(t)).length === 1 && y.filter(t => re.test(t)).length === 1, JSON.stringify([x, y])); };
    const none = async (a, b2, what) => { const x = await pair(a, b2), y = await pair(b2, a); ok(`${lang}: ${what} — no warning either way`, !x.length && !y.length, JSON.stringify([x, y])); };
    await warnBoth('tr_betta', 'tr_guppy', W[0], 'betta with fancy guppies');
    await warnBoth('tr_betta', 'tr_honey_gourami', W[0], 'betta with a gourami');
    await warnBoth('tr_betta', 'tr_angelfish', W[0], 'betta with angelfish');
    await warnBoth('tr_betta', 'sh_cherry', W[1], 'betta with cherry shrimp');
    await warnBoth('sh_cherry', 'tr_dwarf_gourami', W[1], 'cherry shrimp with a fish over 5.5 cm');
    await warnBoth('sh_amano', 'tr_pearl_gourami', W[1], 'amano shrimp with a large gourami');
    await warnBoth('sh_cherry', 'tr_angelfish', W[1], 'cherry shrimp with angelfish (the existing predator warning, not doubled)');
    await warnBoth('sh_cherry', 'tr_pea_puffer', W[1], 'cherry shrimp with a pea puffer (the existing warning, not doubled)');
    await none('tr_betta', 'tr_neon', 'betta with neon tetras');
    await none('tr_betta', 'tr_cory_panda', 'betta with corydoras');
    await none('tr_betta_albimarginata', 'tr_honey_gourami', 'the peaceful wild betta with a gourami');
    await none('sh_cherry', 'tr_neon', 'cherry shrimp with neon tetras');
    await none('sh_cherry', 'tr_cory_sterbai', 'cherry shrimp with corydoras (6 cm, harmless)');
    await none('sh_cherry', 'tr_kuhli', 'cherry shrimp with kuhli loaches');
    await none('sh_cherry', 'tr_ancistrus', 'cherry shrimp with a plant-eating pleco (10 cm)');
    await none('sh_cherry', 'tr_otocinclus', 'cherry shrimp with otocinclus');
    await none('sh_cherry', 'sh_nerite', 'cherry shrimp with snails');
    await none('tr_guppy', 'tr_platy', 'guppies with platies');
    // the new warnings are cautions, not blockers
    const lv = await pair('tr_betta', 'tr_guppy'); ok(`${lang}: the betta warning is a caution (yellow), not a blocker`, lv.every(t => t.startsWith('warn:')), JSON.stringify(lv));
    // shown in the animal's detail sheet
    await p.evaluate(() => { __S.stockCounts = { tr_betta: 1 }; __R(); __detail('fish', 'tr_guppy'); }); await p.waitForTimeout(400);
    ok(`${lang}: the detail sheet of a guppy shows the betta warning when a betta is in the tank`, W[0].test(await p.locator('#detailModal').innerText()));
    ok(`${lang}: no page errors`, !errs.length, errs.join('|')); await c.close(); }
  console.log(R.join('\n')); await b.close(); })();
