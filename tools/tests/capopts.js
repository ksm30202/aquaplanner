// compare stocking-room formulas across the recommended setups and plain neon tanks
const { chromium } = require('playwright'); const S = process.argv[2];
const ids = ['starter','starter_live','beginner','beginner_betta','intermediate','intermediate_angel','intermediate_guppy','advanced','advanced_apisto','advanced_wildbetta','advanced_monster','t_starter','t_beginner','t_intermediate','t_advanced'];
const small = (n) => Math.max(0.55, Math.min(1, 0.55 + n / 90));
const OPT = { now: [0.48, 0.55, 0.4], A: [0.42, 0.5, 0.35], B: [0.38, 0.45, 0.3], C: [0.32, 0.4, 0.25] };
const cap = (o, netL, bio) => Math.max(3, netL * o[0] * small(netL) + Math.min(bio * o[1], netL * o[2]));
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 390, height: 844 } });
  await p.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_autosave', '0'); });
  await p.goto('file://' + S + '/site3/index.html?lang=ko'); await p.waitForTimeout(700);
  const pre = await p.evaluate((ids) => ids.map(id => { __apply(id); __R(); const c = __S.computed; let load = 0; Object.entries(__S.stockCounts).forEach(([k, n]) => { const sp = __SP.find(s => s.id === k); if (sp) load += sp.bioLoad * n; }); return { id, netL: c.netL, bio: c.bioCapacity, load, pct: c.stockingPctAdult }; }), ids);
  const tanks = await p.evaluate(() => { __apply('starter'); return ['tank30', 'tank45', 'tank60', 'tank90', 'tank120'].map(t => { __S.tankPresetId = t; __S.stockCounts = { tr_neon: 1 }; __R(); return { t, netL: __S.computed.netL, bio: __S.computed.bioCapacity }; }); });
  console.log('PRESETS id netL bio load | ' + Object.keys(OPT).join(' '));
  pre.forEach(r => console.log(r.id, r.netL, r.bio, r.load.toFixed(1), '(app ' + r.pct + ') |', Object.values(OPT).map(o => Math.round(r.load / cap(o, r.netL, r.bio) * 100)).join(' ')));
  console.log('NEONS at 100% (and at 70%) per tank, starter gear');
  tanks.forEach(r => console.log(r.t, r.netL, 'bio', r.bio, '|', Object.values(OPT).map(o => Math.floor(cap(o, r.netL, r.bio) / 0.9) + '(' + Math.floor(cap(o, r.netL, r.bio) * 0.7 / 0.9) + ')').join('  ')));
  await b.close(); })();
