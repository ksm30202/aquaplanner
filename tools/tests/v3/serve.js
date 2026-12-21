// serve the repo to Playwright at http://sj.test/ without a real server (pages use <base href="/">)
const fs = require('fs'), path = require('path');
const ROOT = process.env.SJ_ROOT || '/home/user/aquaplanner';
const TYPES = { html: 'text/html', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', svg: 'image/svg+xml', ico: 'image/x-icon', xml: 'application/xml', txt: 'text/plain', woff2: 'font/woff2' };
module.exports = async function attach(ctx) {
  await ctx.route('**/*', (route) => {
    const u = new URL(route.request().url());
    if (u.hostname !== 'sj.test') return route.fulfill({ status: 204, body: '' });   // ads, analytics, fonts: offline
    let f = path.join(ROOT, decodeURIComponent(u.pathname));
    if (!f.startsWith(ROOT)) return route.fulfill({ status: 403, body: '' });
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f)) return route.fulfill({ status: 404, body: 'nf' });
    route.fulfill({ status: 200, contentType: TYPES[path.extname(f).slice(1)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
};
