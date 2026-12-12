// static look at the source: which native fish share body shape + pattern (no browser)
const fs = require('fs'); const s = fs.readFileSync('/home/user/aquaplanner/index.html', 'utf8');
const sp = [...s.matchAll(/\{ id: '((?:kr|wn)_[a-z_]+)', cat: '(native|world_native)', shape: '(\w+)', name: \{ ko: '([^']+)'/g)].map(m => ({ id: m[1], shape: m[3], ko: m[4] }));
const grab = (name) => { const a = s.indexOf('const ' + name + ' = {'); const b = s.indexOf('\n      };', a); return s.slice(a, b); };
const shapeFix = grab('FISH_SHAPE_FIX'), patMap = s.slice(s.indexOf("kr_shiri: 'shiri'") - 2000, s.indexOf("kr_shiri: 'shiri'") + 3000), fix = grab('FISH_TRAITS_FIX'), traits = grab('FISH_TRAITS');
for (const f of sp) {
  const m = shapeFix.match(new RegExp(`\\b${f.id}: '(\\w+)'`)); if (m) f.shape = m[1];
  const p = patMap.match(new RegExp(`\\b${f.id}: '([\\w:.-]*)'`)); f.pat = p ? p[1] : '-';
  const x = fix.match(new RegExp(`\\b${f.id}: \\{([^\\n]*)`)); if (x) { const q = x[1].match(/pat: '([^']*)'/); if (q) f.pat = q[1]; f.fix = 1; }
  const t = traits.match(new RegExp(`\\b${f.id}: +\\{([^\\n]*)`)); f.tr = (t ? t[1] : '') + (x ? x[1] : '');
}
const G = {}; for (const f of sp) (G[f.shape + ' / ' + f.pat] ||= []).push(f);
for (const [k, v] of Object.entries(G).sort((a, b) => b[1].length - a[1].length)) if (v.length > 1) console.log(v.length, k, '→', v.map(f => f.ko + (f.tr.includes('prof') ? '*' : '')).join(', '));
console.log('total', sp.length);
