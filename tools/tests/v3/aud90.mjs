// fish pages vs the app: figures, group, counts, good / bad company
import fs from 'node:fs'; import path from 'node:path'; process.chdir('/home/user/aquaplanner');
const { bootAppInVm } = await import('/home/user/aquaplanner/tests/helpers/runtime-harness.mjs'); const { SJ } = await bootAppInVm({ lang: 'ko' }); const s = SJ.state, sp = i => SJ.SPECIES.find(q => q.id === i);
const files = fs.readdirSync('.').filter(f => /^fish-.*\.html$/.test(f)); const idOf = {}; for (const f of files) idOf[f] = (fs.readFileSync(f, 'utf8').match(/\?fish=([a-z_]+)/) || [])[1];
const strip = t => t.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); let n = 0; const out = [];
for (const f of files) { const id = idOf[f], q = sp(id), h = fs.readFileSync(f, 'utf8'), t = strip(h); if (!q) { out.push(f + ' no id'); continue; }
 const T = t.match(/적정 수온 ([\d.]+)~([\d.]+)/), P = t.match(/적정 pH ([\d.]+)~([\d.]+)/), Z = t.match(/다 자란 크기 약 ([\d.]+)/); if (T && (+T[1] !== q.temp[0] || +T[2] !== q.temp[1])) out.push(`${f} temp ${T[0]} app ${q.temp}`); if (P && (+P[1] !== q.ph[0] || +P[2] !== q.ph[1])) out.push(`${f} ${P[0]} app ${q.ph}`); if (Z && +Z[1] !== q.sizeCm) out.push(`${f} ${Z[0]} app ${q.sizeCm}`);
 const sec = (a, b) => { const i = h.indexOf(a); if (i < 0) return ''; const j = h.indexOf(b, i + 10); return h.slice(i, j < 0 ? i + 6000 : j); };
 const good = sec('함께 기르기 좋은 종', '<h2'), badS = sec('함께 두면 안 되는 종', '<h2'); const ids = x => [...x.matchAll(/href="(fish-[a-z-]+\.html)"/g)].map(m => idOf[m[1]]).filter(Boolean);
 const nm = x => SJ.SPECIES.filter(z => z.id !== id && (new RegExp('<li>\\s*(<[^>]+>\\s*)*' + z.name.ko.split(' (')[0] + '\\s*(<|—| )')).test(x)).map(z => z.id);
 const pair = (a, b) => { SJ.setEmptyTank(); Object.assign(s, { tankPresetId: 'custom', customW: 150, customD: 60, customH: 60 }); s.stockCounts = { [a]: 6 }; SJ.recalcAndRenderAll(true); const r1 = Array.from(SJ.checkSpeciesCompat(sp(b)).reasons); s.stockCounts = { [b]: 6 }; SJ.recalcAndRenderAll(true); const r2 = Array.from(SJ.checkSpeciesCompat(sp(a)).reasons); return [...r1, ...r2].filter(r => r.level !== 'info' && (r.pair || /잡아먹|공격|지느러미|겹치지|싸|사냥|쫓|단독|경쟁|합사/.test(r.text))).map(r => r.text); };
 for (const g of new Set([...ids(good), ...nm(good)])) { n++; const r = pair(id, g); if (r.length) out.push(`${f} says good: ${g} app: ${r[0]}`); }
 const bl = [...new Set([...ids(badS), ...nm(badS)])]; for (const g of bl) { n++; if (!pair(id, g).length) out.push(`${f} says bad: ${g} app: fine`); }
 // counts
 const rows = [...h.matchAll(/<tr>[\s\S]*?<\/tr>/g)].map(m => strip(m[0])).map(r => r.match(/(\d+)×(\d+)×(\d+)cm 약 ([\d.]+)L (\d+)마리/)).filter(Boolean); globalThis.cnt = (globalThis.cnt || 0) + rows.length;
}
console.log(files.length, 'pages', n, 'pairs', cnt, 'count rows; differences', out.length); console.log(out.join('\n'));
