process.chdir('/home/user/aquaplanner'); import fs from 'node:fs';
const { bootAppInVm } = await import('/home/user/aquaplanner/tests/helpers/runtime-harness.mjs'); const { SJ } = await bootAppInVm({ lang: 'ko' }); const s = SJ.state; let n = 0; const res = {};
for (const f of fs.readdirSync('.').filter(f => /^fish-.*\.html$/.test(f))) { const h = fs.readFileSync(f, 'utf8'), id = h.match(/\?fish=([a-z_]+)/)[1];
 for (const m of h.matchAll(/<tr><td>(\d+)×(\d+)×(\d+)cm<\/td><td>약 (\d+)L<\/td><td>(\d+)마리/g)) { const [, w, d, hh, , k] = m.map(Number); n++;
  const pct = c => { s.stockCounts = { [id]: c }; SJ.recalcAndRenderAll(false); SJ.calculateEcosystem(); return s.computed.stockingPctAdult; };
  SJ.setEmptyTank(); Object.assign(s, { realTime: false, tankPresetId: 'custom', customW: w, customD: d, customH: hh, selectedFilterIds: ['hob_filter'], substrateId: 'black_sand', substrateDepthCm: 4 }); const a = pct(k), b = pct(k + 1); (res[w] ||= []).push([f, k, a, b]); } }
console.log(n, 'rows'); for (const w in res) { const r = res[w], p = r.map(x => x[2]).sort((a, b) => a - b); console.log(w + 'cm', r.length, 'pct at stated count: min', p[0], 'median', p[p.length >> 1], 'max', p.at(-1), '| over 75:', r.filter(x => x[2] > 75).map(x => x.slice(0, 3).join(':')).join(' '), '| room left (next one <50):', r.filter(x => x[3] < 50).map(x => x.join(':')).join(' ')); }
for (const q of ['네온', '구피', '베타', '코리도라스', '금붕어', '체리새우', '우파루파']) console.log(q, SJ.SPECIES.filter(z => z.name.ko.includes(q)).slice(0, 5).map(z => z.name.ko + ' ' + z.temp).join(' / '));
