// Runtime error guard for sujoda.kr.
// Visitors see one short, calm notice; first-party details go to GA4 ('app_error') so bugs can be fixed.
// On a local copy (file://), or with ?debug / localStorage aq_debug=1, the raw message is shown on screen.
window.APP_VERSION = '2026.12.02-r465';
(() => {
  'use strict';
  let dbg = location.protocol === 'file:' || /[?&]debug\b/.test(location.search);
  try { dbg = dbg || localStorage.getItem('aq_debug') === '1'; } catch (_) {}
  const seen = new Set(); let sent = 0, told = false;
  const send = (p, tries = 0) => {
    if (typeof window.sjTrack === 'function') return window.sjTrack('app_error', p);
    if (tries < 3) setTimeout(() => send(p, tries + 1), 3000);   // the statistics script may still be loading
  };
  const toast = (txt, ms) => {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = txt; el.className = 'toast bad show';
    clearTimeout(el._timer); el._timer = setTimeout(() => el.classList.remove('show'), ms);
  };
  const isFirstParty = (file) => {
    const clean = String(file || '').split(/[?#]/)[0];
    if (!clean) return true;
    if (clean === location.href.split(/[?#]/)[0]) return true;
    if (location.protocol === 'file:') return /^file:/i.test(clean);
    try { return new URL(clean, location.href).origin === location.origin; } catch (_) { return false; }
  };
  // kind: 'error' (uncaught), 'frame' (a drawing frame that failed), 'promise' (unhandled rejection)
  window.__sjErr = (kind, msg, file, line, col) => {
    try {
      msg = String(msg || 'Script error').slice(0, 100);
      const foreign = !isFirstParty(file) || (msg === 'Script error.' && !line);   // ads / statistics scripts from other sites: not ours to report
      const where = `${(file || '').split(/[?#]/)[0].split('/').pop() || 'inline'}:${line || 0}:${col || 0}`;
      window.__sjErrLog = window.__sjErrLog || [];
      window.__sjErrLog.push({ kind, msg, where, foreign });   // (test hook)
      if (dbg) { if (kind === 'error') toast(`⚠️ ${msg}${line ? ' (line ' + line + ')' : ''} · v${window.APP_VERSION}`, 9000); return; }
      if (foreign) return;
      const key = kind + '|' + msg + '|' + where;
      if (!seen.has(key) && sent < 5) { seen.add(key); sent++; send({ err_kind: kind, err_msg: msg, err_where: where, app_ver: window.APP_VERSION, non_interaction: true }); }
      if (kind === 'error' && !told) {   // once a visit is enough (a skipped frame or a failed promise is only reported)
        told = true;
        const lg = (document.documentElement.lang || 'ko').slice(0, 2);
        toast({ en: '⚠️ Something went wrong for a moment. If the page acts up, please reload it.', ja: '⚠️ 一時的な問題が起きました。動きがおかしい場合はページを再読み込みしてください。' }[lg] || '⚠️ 잠깐 문제가 생겼어요. 화면이 이상하면 새로고침해 주세요.', 6000);
      }
    } catch (_) {}
  };
  window.addEventListener('error', (e) => { if (e && e.message !== undefined) window.__sjErr('error', (e.error && e.error.message) || e.message, e.filename, e.lineno, e.colno); });
  window.addEventListener('unhandledrejection', (e) => { const r = e && e.reason; window.__sjErr('promise', (r && r.message) || String(r), r && r.stack ? (String(r.stack).match(/(https?:\/\/[^\s)]+?):\d+:\d+/) || [])[1] : '', 0, 0); });
})();
