// simulator: change every control, go to the guide, come back; each control must show what a fresh page shows. node r578c.js <seed> [lang]
const { chromium } = require('playwright'); const attach = require('./serve.js');
(async () => { let s = +process.argv[2] || 1; const lang = process.argv[3] || 'ko', L = lang === 'ko' ? '' : lang + '/'; const rnd = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 1100, height: 900 }, locale: lang, serviceWorkers: 'block' }); await attach(c); const p = await c.newPage(); p.on('pageerror', e => console.log('BAD', e.message)); p.on('dialog', d => d.dismiss());
  await p.goto('http://sj.test/' + L); await p.waitForTimeout(1200);
  await p.evaluate(() => { const J = window.__SJ; J.applySetupPreset('beginner', true); J.ownTank?.(); J.recalcAndRenderAll(true); }); await p.waitForTimeout(300);
  const ch = await p.evaluate(seed => { let s = seed; const r = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff; const D = []; for (const e of [...document.querySelectorAll('input[id],select[id]')]) { if (!e.isConnected || e.disabled || /lang|file|search|import|theme/i.test(e.id + e.type)) continue; const o = e.type === 'checkbox' ? e.checked : e.value; if (e.tagName === 'SELECT') { const k = [...e.options].filter(x => !x.disabled); if (k.length < 2) continue; e.value = k[Math.floor(r() * k.length)].value; } else if (e.type === 'range' || e.type === 'number') { const a = +e.min || 0, z = +e.max || a + 10, st = +e.step || 1; e.value = a + Math.round(r() * (z - a) / st) * st; } else if (e.type === 'checkbox') { if (r() < .5) continue; e.checked = !e.checked; } else continue; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); D.push(e.id); } return D; }, s);
  await p.waitForTimeout(1500);
  const read = q => q.evaluate(() => Object.fromEntries([...document.querySelectorAll('input[id],select[id]')].filter(e => e.type !== 'file').map(e => [e.id, e.type === 'checkbox' ? e.checked : e.value])));
  const st = q => q.evaluate(() => localStorage.getItem('aquarium_sim_save_v2'));
  await p.goto('http://sj.test/' + L + 'guide.html'); await p.waitForTimeout(300); await p.goBack(); await p.waitForTimeout(1500); const A = await read(p);
  const f = await c.newPage(); await f.goto('http://sj.test/' + L); await f.waitForTimeout(1500); const B = await read(f); let bad = 0;
  for (const k of Object.keys(B)) if (A[k] !== B[k]) { bad++; console.log('BAD', k, 'back', A[k], 'fresh', B[k]); }
  console.log('seed', process.argv[2], lang, 'changed', ch.length, 'controls', Object.keys(B).length, 'bad', bad); await b.close(); })();
