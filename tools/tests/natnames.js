const s = require('fs').readFileSync(process.argv[2], 'utf8');
const ids = [...new Set([...s.matchAll(/FIND_KEY\s*=\s*\{([\s\S]*?)\n\s*\};/g)].flatMap(m => [...m[1].matchAll(/(kr_[a-z0-9_]+)\s*:/g)].map(x => x[1])))];
const out = [];
for (const id of ids) { const m = s.match(new RegExp("id:\\s*'" + id + "'[^\\n]*?name:\\s*\\{\\s*ko:\\s*'([^']+)'")); if (!m) { out.push(id + '\t?'); continue; }
  out.push(id + '\t' + m[1] + '\t' + m[1].replace(/\s*\(.*$/, '').replace(/^토종\s*/, '').replace(/^한국산\s*/, '')); }
console.log(out.join('\n'));
