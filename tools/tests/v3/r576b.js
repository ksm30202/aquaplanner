// every static page: missing local links/images, missing anchors, picture size attributes, dateModified
const fs = require('fs'), path = require('path');
const R = process.env.SJ_ROOT || '/home/user/aquaplanner';
let bad = 0;
const B = (...a) => { bad++; if (bad < 40) console.log('BAD', ...a); };
const files = [];
for (const d of ['', 'en/', 'ja/']) for (const f of fs.readdirSync(path.join(R, d))) if (f.endsWith('.html')) files.push(d + f);
const cache = {};
const get = f => (cache[f] = cache[f] || fs.readFileSync(path.join(R, f), 'utf8'));
function size(f) {
  const b = fs.readFileSync(f);
  let i = 2;
  while (i < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xc3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
}
for (const f of files) {
  const full = get(f);
  const dir = full.includes('<base href') ? '' : (f.includes('/') ? f.slice(0, 3) : '');
  const body = full.slice(Math.max(0, full.indexOf('<body')));
  for (const m of body.matchAll(/<(?:a|img|link)\b[^>]*?\b(?:href|src)="([^"]+)"/g)) {
    const u = m[1];
    if (/^[a-z]+:/.test(u) || u.includes('${') || u.includes("'")) continue;
    const parts = u.split('#');
    const a = parts[0].split('?')[0];
    let t = a.startsWith('/') ? a.slice(1) : (a ? path.posix.normalize(dir + a) : f);
    if (t === '.' || t === './') t = '';
    if (t === '' || t.endsWith('/')) t += 'index.html';
    if (!fs.existsSync(path.join(R, t))) { B(f, 'missing', u); continue; }
    const h = parts[1];
    if (h && /^[\w-]+$/.test(h) && t.endsWith('.html') && !get(t).includes('id="' + h + '"')) B(f, 'no anchor', u);
  }
  for (const m of body.matchAll(/<img\b[^>]*src="([^"]+\.jpg)"[^>]*>/g)) {
    const w = /width="(\d+)"/.exec(m[0]), g = /height="(\d+)"/.exec(m[0]);
    const p = path.join(R, path.posix.normalize(dir + m[1]));
    if (!w || !g || !fs.existsSync(p)) continue;
    const s = size(p);
    if (s && Math.abs(s[0] / s[1] - w[1] / g[1]) > 0.02) B(f, m[1], 'attr', w[1], g[1], 'real', s.join('x'));
  }
  for (const m of full.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const s = JSON.stringify(JSON.parse(m[1]));
      const shown = /(?:수정|updated|更新) [^<]*<\/p>/.exec(body);
      const dm = /"dateModified":"([^"]+)"/.exec(s);
      if (shown && /2026/.test(shown[0]) && s.includes('Article') && (!dm || !new RegExp('(^|\\D)' + +dm[1].slice(8, 10) + '(\\D|$)').test(shown[0].replace(/<.*/, '')))) B(f, 'dateModified', dm && dm[1], 'shown', shown[0]);
    } catch (e) { B(f, 'jsonld', e.message); }
  }
}
console.log('pages', files.length, 'bad', bad);
