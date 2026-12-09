const fs = require('fs'), vm = require('vm');
const s = fs.readFileSync('/home/user/aquaplanner/index.html', 'utf8');
const grab = (start, end) => { const i = s.indexOf(start); const j = s.indexOf(end, i); return s.slice(i + start.length - 1, j + end.length - 1); };
const H = vm.runInNewContext('(' + grab('const HARDSCAPES = [', '\n      ];').replace(/\n\s*\]$/, ']') + ')');
const P = vm.runInNewContext('(' + grab('const PLANTS = [', '\n      ];').replace(/\n\s*\]$/, ']') + ')');
const CM = vm.runInNewContext('(' + grab('const ITEM_CM = {', '\n      };').replace(/\n\s*\}$/, '}') + ')');
const set = (n) => new Set(vm.runInNewContext(grab(`const ${n} = new Set([`, ']);').slice(0, -1)));
const cave = set('CAVE_IDS'), att = set('ATTACHED_PLANTS');
const out = [...H.map(x => ({ kind: 'hardscape', group: x.cat, ...x })), ...P.map(x => ({ kind: 'plant', group: x.zone, ...x }))].map(x => ({
  kind: x.kind, id: x.id, group: x.group, ko: x.name.ko, en: x.name.en, ja: x.name.ja, desc_ko: (x.desc || {}).ko || '', desc_en: (x.desc || {}).en || '', cm: CM[x.id] || null, cave: cave.has(x.id), attached: att.has(x.id) }));
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(H.length, P.length, 'no size:', out.filter(x => !x.cm).map(x => x.id).join(','));
