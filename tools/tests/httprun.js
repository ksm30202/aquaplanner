// run a test over http instead of file://  —  node httprun.js <test.js> <root>
// Opened as a file, headless Chromium sometimes drops a saved tank on reload (feattest: 7 of 25 runs; over http 0 of 26),
// so every test that saves and reloads goes through here. The test itself is unchanged: its file://<root>/… addresses are
// rewritten to a server started in this process, and requests to anything else get an empty answer (no outside network here).
const http = require('http'), fs = require('fs'), path = require('path'); const { chromium } = require('playwright');
const test = path.resolve(process.argv[2]), root = path.resolve(process.argv[3]);
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/blank.html') { r.setHeader('content-type', 'text/html'); r.end('<!doctype html><title>blank</title>'); return; }
  const f = path.join(root, u); if (!f.startsWith(root)) { r.statusCode = 403; r.end(); return; }
  fs.readFile(f, (e, d) => { if (e) { r.statusCode = 404; r.end(); return; } r.setHeader('content-type', f.endsWith('.html') ? 'text/html' : f.endsWith('.webp') ? 'image/webp' : 'application/octet-stream'); r.end(d); }); }).listen(0);
const base = 'http://127.0.0.1:' + srv.address().port; process.env.LSBLANK = base + '/blank.html';
(async () => {
  const b0 = await chromium.launch(), c0 = await b0.newContext(), p0 = await c0.newPage();
  const PP = Object.getPrototypeOf(p0), CP = Object.getPrototypeOf(c0), BP = Object.getPrototypeOf(b0);
  await b0.close();
  const goto0 = PP.goto; PP.goto = function (url, o) { return goto0.call(this, typeof url === 'string' && url.startsWith('file://' + root) ? base + url.slice(('file://' + root).length) : url, o); };
  const quiet = (c) => c.route(u => !u.href.startsWith(base) && !/^(data|blob|about):/.test(u.href), r => r.fulfill({ status: 204, body: '' }));
  const nc0 = BP.newContext; BP.newContext = async function (o) { const c = await nc0.call(this, o); await quiet(c); return c; };
  const np0 = BP.newPage; BP.newPage = async function (o) { const p = await np0.call(this, o); await quiet(p.context()); return p; };
  const close0 = BP.close; BP.close = async function () { const r = await close0.call(this); srv.close(); return r; };
  process.argv = [process.argv[0], test, root, ...process.argv.slice(4)];
  require(test);
})();
