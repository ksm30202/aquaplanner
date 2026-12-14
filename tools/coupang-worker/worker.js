// sujoda.kr → Coupang Partners link redirector (Cloudflare Worker).
// The shopping list links to  https://go.sujoda.kr/c?q=<search words>&k=<kind>.  This worker turns the words into a
// Coupang search page, asks the Coupang Partners Open API for a partner deep link once, caches it, and redirects.
// The keys never leave the worker (wrangler secrets COUPANG_ACCESS_KEY / COUPANG_SECRET_KEY). Anything unusual
// (no keys, API error, slow API, foreign referrer, crawler, live animals) falls back to a plain search with no partner tag.

const API_HOST = 'https://api-gateway.coupang.com';
// Deep link endpoint as published by Coupang Partners. Check it against the Open API help page before going live.
const DEEPLINK_PATH = '/v2/providers/affiliate_open_api/apis/openapi/v1/deeplink';
const OK_LINK = /^https:\/\/link\.coupang\.com\//;             // the only kind of link we redirect to as a partner link
const CACHE_DAYS = 30;
const API_TIMEOUT_MS = 2500;
const SITE = /^(?:[a-z0-9-]+\.)*sujoda\.kr$/i;
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse/i;

export function cleanQuery(raw) {
  const q = String(raw || '').normalize('NFC').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();
  return q.length >= 1 && q.length <= 60 ? q : '';
}
export const plainUrl = (q) => `https://search.shopping.naver.com/search/all?query=${encodeURIComponent(q)}`;
export const coupangSearchUrl = (q) => `https://www.coupang.com/np/search?q=${encodeURIComponent(q)}&channel=user`;

// signed-date: GMT, yyMMdd'T'HHmmss'Z'
export function signedDate(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getUTCFullYear() % 100)}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}T${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())}Z`;
}
// signature = hex(HMAC-SHA256(secret, signedDate + METHOD + path + query))   (query without the "?")
export async function authorization(method, pathWithQuery, accessKey, secretKey, now = new Date()) {
  const [path, query = ''] = pathWithQuery.split('?');
  const date = signedDate(now);
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secretKey), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(date + method + path + query)));
  const hex = [...sig].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `CEA algorithm=HmacSHA256, access-key=${accessKey}, signed-date=${date}, signature=${hex}`;
}

async function deepLink(q, env, fetchFn) {
  const body = JSON.stringify({ coupangUrls: [coupangSearchUrl(q)], subId: env.SUB_ID || 'sujoda' });
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), API_TIMEOUT_MS);
  try {
    const res = await fetchFn(API_HOST + DEEPLINK_PATH, {
      method: 'POST', signal: ctl.signal,
      headers: { 'Content-Type': 'application/json;charset=UTF-8', Authorization: await authorization('POST', DEEPLINK_PATH, env.COUPANG_ACCESS_KEY, env.COUPANG_SECRET_KEY) },
      body,
    });
    if (!res.ok) return '';
    const j = await res.json();
    const link = j && Array.isArray(j.data) && j.data[0] && j.data[0].shortenUrl;
    return OK_LINK.test(link || '') ? link : '';
  } catch (_) { return ''; } finally { clearTimeout(t); }
}

const redirect = (url, partner) => new Response(null, { status: 302, headers: {
  Location: url, 'Cache-Control': 'no-store', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Robots-Tag': 'noindex, nofollow',
  'X-Sj-Link': partner ? 'partner' : 'plain' } });

export async function handle(request, env, fetchFn = fetch) {
  const url = new URL(request.url);
  if (url.pathname === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain' } });
  if (url.pathname !== '/c' || request.method !== 'GET') return new Response('Not found', { status: 404 });
  const q = cleanQuery(url.searchParams.get('q'));
  if (!q) return redirect('https://sujoda.kr/', false);
  const kind = url.searchParams.get('k') || '';
  let refOk = true;
  try { const r = request.headers.get('Referer'); if (r) refOk = SITE.test(new URL(r).hostname); } catch (_) { refOk = false; }
  // live animals are not sold on Coupang; crawlers and other sites' embeds never get a partner link
  if (kind === 'stock' || !refOk || BOT.test(request.headers.get('User-Agent') || '') || !env.COUPANG_ACCESS_KEY || !env.COUPANG_SECRET_KEY) return redirect(plainUrl(q), false);
  const ck = 'q:' + q.toLowerCase();
  if (env.LINKS) { const hit = await env.LINKS.get(ck); if (hit && OK_LINK.test(hit)) return redirect(hit, true); }
  const link = await deepLink(q, env, fetchFn);
  if (!link) return redirect(plainUrl(q), false);
  if (env.LINKS) await env.LINKS.put(ck, link, { expirationTtl: CACHE_DAYS * 86400 });
  return redirect(link, true);
}

export default { fetch: (request, env) => handle(request, env) };
