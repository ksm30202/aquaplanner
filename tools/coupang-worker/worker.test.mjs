// offline test of the redirector: signature format, fallbacks, cache. No network: fetch and KV are fakes.
import { handle, authorization, signedDate, cleanQuery } from './worker.js';
import { createHmac } from 'node:crypto';
let pass = 0, fail = 0; const ok = (n, c, x) => { if (c) { pass++; console.log('PASS ' + n); } else { fail++; console.log('FAIL ' + n + ' ' + (x ?? '')); } };
const env = { COUPANG_ACCESS_KEY: 'ak-test', COUPANG_SECRET_KEY: 'sk-test', SUB_ID: 'sujoda' };
const kv = () => { const m = new Map(); return { m, get: async k => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); } }; };
const req = (q, o = {}) => new Request('https://go.sujoda.kr/c?q=' + encodeURIComponent(q) + (o.k ? '&k=' + o.k : ''), { headers: { Referer: o.ref ?? 'https://sujoda.kr/', 'User-Agent': o.ua ?? 'Mozilla/5.0 (iPhone)' } });
let calls = []; const api = (resp, delay = 0) => async (url, init) => { calls.push({ url, init }); if (delay) await new Promise(r => setTimeout(r, delay)); return typeof resp === 'function' ? resp() : new Response(JSON.stringify(resp), { status: 200 }); };
const good = { rCode: '0', data: [{ originalUrl: 'x', shortenUrl: 'https://link.coupang.com/a/abc123', landingUrl: 'https://link.coupang.com/re/...' }] };

// signature
const d = new Date(Date.UTC(2026, 11, 14, 3, 4, 5));
ok('signed-date is GMT yyMMddTHHmmssZ', signedDate(d) === '261214T030405Z', signedDate(d));
const a = await authorization('POST', '/v2/x/deeplink?a=1&b=2', 'AK', 'SK', d);
const want = createHmac('sha256', 'SK').update('261214T030405Z' + 'POST' + '/v2/x/deeplink' + 'a=1&b=2').digest('hex');
ok('signature = hex HMAC-SHA256(date+method+path+query), no "?"', a === `CEA algorithm=HmacSHA256, access-key=AK, signed-date=261214T030405Z, signature=${want}`, a);
ok('query cleaning', cleanQuery('  어항\n  히터 ') === '어항 히터' && cleanQuery('') === '' && cleanQuery('x'.repeat(61)) === '');

// happy path + cache
calls = []; const L = kv();
let r = await handle(req('어항 히터'), { ...env, LINKS: L }, api(good));
ok('partner link on first click', r.status === 302 && r.headers.get('Location') === 'https://link.coupang.com/a/abc123' && r.headers.get('X-Sj-Link') === 'partner');
const sent = JSON.parse(calls[0].init.body);
ok('API asked for the Coupang search page with subId', calls.length === 1 && calls[0].url.endsWith('/deeplink') && calls[0].init.method === 'POST' && sent.coupangUrls[0] === 'https://www.coupang.com/np/search?q=%EC%96%B4%ED%95%AD%20%ED%9E%88%ED%84%B0&channel=user' && sent.subId === 'sujoda');
ok('Authorization header sent', /^CEA algorithm=HmacSHA256, access-key=ak-test, signed-date=\d{6}T\d{6}Z, signature=[0-9a-f]{64}$/.test(calls[0].init.headers.Authorization));
r = await handle(req('어항 히터'), { ...env, LINKS: L }, api(good));
ok('second click served from cache (no API call)', calls.length === 1 && r.headers.get('Location') === 'https://link.coupang.com/a/abc123');

// fallbacks
const plain = (r) => r.status === 302 && r.headers.get('X-Sj-Link') === 'plain' && r.headers.get('Location').startsWith('https://search.shopping.naver.com/');
calls = [];
ok('live animals → plain search, no API', plain(await handle(req('네온테트라', { k: 'stock' }), env, api(good))) && calls.length === 0);
ok('other site as referrer → plain', plain(await handle(req('여과기', { ref: 'https://example.com/page' }), env, api(good))) && calls.length === 0);
ok('crawler → plain', plain(await handle(req('여과기', { ua: 'Googlebot/2.1' }), env, api(good))) && calls.length === 0);
ok('no keys set → plain', plain(await handle(req('여과기'), {}, api(good))) && calls.length === 0);
ok('API error → plain', plain(await handle(req('조명'), env, api(() => new Response('{}', { status: 500 })))));
ok('API returns a non-Coupang link → plain', plain(await handle(req('조명'), env, api({ data: [{ shortenUrl: 'https://evil.example/x' }] }))));
ok('API too slow → plain', plain(await handle(req('조명'), env, async (u, init) => new Promise((res, rej) => init.signal.addEventListener('abort', () => rej(new Error('abort')))))));
ok('no referrer (privacy browsers) still allowed', (await handle(req('수조 매트', { ref: '' }), env, api(good))).headers.get('X-Sj-Link') === 'partner');
r = await handle(new Request('https://go.sujoda.kr/c?q='), env, api(good));
ok('empty query → home', r.status === 302 && r.headers.get('Location') === 'https://sujoda.kr/');
ok('other paths 404, robots disallow', (await handle(new Request('https://go.sujoda.kr/x'), env)).status === 404 && /Disallow: \//.test(await (await handle(new Request('https://go.sujoda.kr/robots.txt'), env)).text()));
r = await handle(req('여과기'), env, api(good));
ok('redirects are not cached by browsers and not indexed', r.headers.get('Cache-Control') === 'no-store' && /noindex/.test(r.headers.get('X-Robots-Tag')));
console.log(`worker test pass=${pass} fail=${fail}`);
