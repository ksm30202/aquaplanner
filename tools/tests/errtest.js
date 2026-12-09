// r230: runtime errors — visitors get one calm notice, details go to GA4 ('app_error'); local copies and ?debug keep the raw message
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const S = process.argv[2], ROOT = path.join(S, 'site3');
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html; charset=utf-8' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(d); }); });
(async () => { await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + srv.address().port;
  const b = await chromium.launch();
  const open = async (url) => { const c = await b.newContext({ viewport: { width: 1000, height: 700 } });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); window.__calls = []; Object.defineProperty(window, 'sjTrack', { value: (n, p) => window.__calls.push([n, p]), writable: false }); });
    await c.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());   // no outside requests
    const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(url); await p.waitForTimeout(1500); return { c, p, errs }; };
  const toast = (p) => p.evaluate(() => { const t = document.getElementById('toast'); return { txt: t.textContent, show: t.classList.contains('show') }; });
  const thrw = (p, msg) => p.addScriptTag({ content: `setTimeout(() => { throw new Error(${JSON.stringify(msg)}); }, 0);` }).then(() => p.waitForTimeout(300));

  // 1. the live site (http): a normal visit shows no notice and reports nothing
  let { c, p, errs } = await open(base + '/index.html?lang=ko');
  let t = await toast(p); ok(!t.show, 'normal load: no notice');
  ok((await p.evaluate(() => window.__calls.filter(x => x[0] === 'app_error').length)) === 0, 'normal load: nothing reported');
  ok(errs.length === 0, 'normal load: no page errors ' + errs.join(';'));
  // an error in our own code: a calm notice (no raw message), and the details are reported
  await thrw(p, 'boom-one'); t = await toast(p);
  ok(t.show && t.txt.includes('새로고침') && !t.txt.includes('boom') && !/line/.test(t.txt), 'ko notice is calm: ' + t.txt);
  let calls = await p.evaluate(() => window.__calls.filter(x => x[0] === 'app_error').map(x => x[1]));
  ok(calls.length === 1 && calls[0].err_msg === 'boom-one' && calls[0].err_kind === 'error' && /^(index\.html|inline):\d+:\d+$/.test(calls[0].err_where) && /r\d+$/.test(calls[0].app_ver), 'reported with message, place and version ' + JSON.stringify(calls[0]));
  // the same error again is not sent twice; the notice is shown only once a visit
  await p.evaluate(() => { const t = document.getElementById('toast'); t.classList.remove('show'); t.textContent = ''; });
  await thrw(p, 'boom-one'); t = await toast(p);
  ok(!t.show, 'second error: no second notice');
  calls = await p.evaluate(() => window.__calls.filter(x => x[0] === 'app_error').length); ok(calls === 1, 'same error not reported twice (' + calls + ')');
  // at most five reports a visit
  for (let i = 0; i < 8; i++) await thrw(p, 'many-' + i);
  calls = await p.evaluate(() => window.__calls.filter(x => x[0] === 'app_error').length); ok(calls === 5, 'at most 5 reports (' + calls + ')');
  await c.close();

  // 2. errors from other sites' scripts (ads, statistics) are ignored; a failed promise is reported without a notice
  ({ c, p } = await open(base + '/index.html?lang=ko'));
  await p.evaluate(() => { window.dispatchEvent(new ErrorEvent('error', { message: 'adsbygoogle failed', filename: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js', lineno: 3 }));
    window.dispatchEvent(new ErrorEvent('error', { message: 'Script error.', filename: '', lineno: 0 })); });
  await p.waitForTimeout(200); t = await toast(p);
  ok(!t.show, 'foreign script errors: no notice');
  ok((await p.evaluate(() => window.__calls.filter(x => x[0] === 'app_error').length)) === 0, 'foreign script errors: not reported');
  await p.addScriptTag({ content: 'Promise.reject(new Error("nope-promise"));' }); await p.waitForTimeout(400);
  t = await toast(p); calls = await p.evaluate(() => window.__calls.filter(x => x[0] === 'app_error').map(x => x[1]));
  ok(!t.show, 'promise rejection: no notice'); ok(calls.length === 1 && calls[0].err_kind === 'promise' && calls[0].err_msg === 'nope-promise', 'promise rejection reported ' + JSON.stringify(calls));
  await c.close();

  // 3. the notice speaks the page's language
  for (const [url, re] of [['/index.html?lang=en', /reload/], ['/index.html?lang=ja', /再読み込み/]]) {
    
    ({ c, p } = await open(base + url)); await thrw(p, 'lang-boom'); t = await toast(p);
    ok(t.show && re.test(t.txt) && !t.txt.includes('lang-boom'), url + ' notice: ' + t.txt); await c.close();
  }

  // 4. ?debug on the live site and a local copy (file://) show the raw message, as before
  ({ c, p } = await open(base + '/index.html?lang=ko&debug')); await thrw(p, 'dbg-boom'); t = await toast(p);
  ok(t.show && t.txt.includes('dbg-boom') && t.txt.includes('line'), '?debug shows the raw message: ' + t.txt);
  ok((await p.evaluate(() => window.__calls.length)) === 0, '?debug reports nothing'); await c.close();
  ({ c, p } = await open('file://' + ROOT + '/index.html?lang=ko')); await thrw(p, 'file-boom'); t = await toast(p);
  ok(t.show && t.txt.includes('file-boom'), 'local copy shows the raw message: ' + t.txt); await c.close();

  // 5. a drawing frame that fails is reported once, without a notice
  ({ c, p } = await open(base + '/index.html?lang=ko'));
  await p.evaluate(() => { const C = CanvasRenderingContext2D.prototype, o = C.fillRect; let n = 0; C.fillRect = function (...a) { if (n++ === 50) { C.fillRect = o; throw new Error('frame-boom'); } return o.apply(this, a); }; });
  await p.waitForFunction(() => window.__calls.some(x => x[0] === 'app_error'), null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(600);
  t = await toast(p); calls = await p.evaluate(() => window.__calls.filter(x => x[0] === 'app_error').map(x => x[1]));
  ok(!t.show || !t.txt.includes('frame-boom'), 'failed frame: no raw message on screen');
  ok(calls.length === 1 && calls[0].err_kind === 'frame' && calls[0].err_msg === 'frame-boom', 'failed frame reported once ' + JSON.stringify(calls));
  await c.close();

  console.log(`errtest: ${pass} passed, ${fail} failed`); await b.close(); srv.close(); })();
