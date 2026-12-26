process.env.SJ_HOME = 'simple';
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 780 }, serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); p.on('pageerror', e => console.log('BAD err', e.message.slice(0, 200)));
 await p.goto('http://sj.test/'); await p.waitForTimeout(1500); await p.click('[data-sh="lv1"]'); await p.waitForTimeout(800);
 const cards = [];
 for (let i = 0; i < 5; i++) { const got = await p.evaluate((i) => { const m = document.getElementById('presetModal'); [...m.querySelectorAll('[data-preset-group]')][i]?.click(); return [...m.querySelectorAll('.ps-card')].filter(c => c.getClientRects().length).map(c => ({ id: c.querySelector('[data-preset-apply]').dataset.presetApply, spec: [...c.querySelectorAll('.ps-spec span')].map(s => s.innerText.trim()) })); }, i); for (const g of got) if (!cards.some(x => x.id === g.id)) cards.push(g); }
 let bad = 0, shown = 0;
 for (const cd of cards) { const r = await p.evaluate((cd) => { const S = __SJ, s = S.state; S.applySetupPreset(cd.id, true); const c = s.computed; const vk = Object.keys(c).filter(k => /^netL$/.test(k) && typeof c[k] === 'number'); return { vk: vk.map(k => k + '=' + Math.round(c[k] * 10) / 10).join(' '), cost: typeof S.monthlyCostText === 'function' ? String(S.monthlyCostText()).replace(/<[^>]+>/g, '') : '?', L: cd.spec.find(x => /^💧/.test(x)), E: cd.spec.find(x => /^⚡/.test(x)) }; }, cd);
  const l = +String(r.L).replace(/[^\d.]/g, ''), e = +String(r.E).replace(/[^\d]/g, ''), ce = +String(r.cost).replace(/[^\d]/g, '');
  const m = r.vk.match(/netL=([\d.]+)/); const v = m ? +m[1] : null;
  const wrong = (v != null && Math.abs(v - l) > Math.max(1.5, v * 0.04)) || (ce && e && Math.abs(ce - e) > Math.max(30, e * 0.03));
  if (wrong) { bad++; console.log('BAD', cd.id, r.L, r.E, '|', r.vk, '|', r.cost); } else if (shown++ < 3) console.log('  ', cd.id, r.L, r.E, '|', r.vk, '|', r.cost); }
 console.log('r512v', cards.length, 'cards', bad, 'bad'); await b.close(); })();
