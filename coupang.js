/* Coupang Partners banner (Korean pages only). A slot is <div class="cp-slot"></div>; window.sjCoupang(el) fills one added later.
   The banner runs Coupang's own snippet unchanged inside a small frame, and the commission notice required of partners sits right under it. */
(function () {
  'use strict';
  var BANNER = { id: 1062425, template: 'carousel', trackingCode: 'AF1986302', width: '680', height: '140', tsource: '' };
  var H = 140;
  function isKo() { return (document.documentElement.lang || 'ko').slice(0, 2).toLowerCase() === 'ko'; }
  function live() { return /^https?:$/.test(location.protocol) && !/bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent || ''); }
  function css() {
    if (document.getElementById('cpStyle')) return;
    var s = document.createElement('style'); s.id = 'cpStyle';
    s.textContent = '.cp-box{margin:14px 0 4px;padding:8px;border-radius:12px;background:#fff;border:1px solid rgba(148,163,184,.45)}' +
      '.cp-box iframe{display:block;width:100%;height:' + H + 'px;border:0}' +
      '.cp-note{margin:6px 2px 0;font-size:11px;line-height:1.45;color:#64748b}';
    document.head.appendChild(s);
  }
  function fill(el) {
    if (!el || el.dataset.cpDone || !isKo()) return;
    el.dataset.cpDone = '1';
    css();
    var box = document.createElement('div'); box.className = 'cp-box';
    var f = document.createElement('iframe');
    f.title = '쿠팡 추천 상품'; f.loading = 'lazy'; f.scrolling = 'no'; f.setAttribute('frameborder', '0');
    if (live()) {
      f.srcdoc = '<!doctype html><html><head><meta charset="utf-8"><base target="_blank">' +
        '<style>html,body{margin:0;padding:0;overflow:hidden;background:#fff}iframe{width:100%!important;max-width:100%;border:0}</style></head><body>' +
        '<script src="https://ads-partners.coupang.com/g.js" onerror="parent.postMessage(\'sj-cp-blocked\',\'*\')"><\/script>' +
        '<script>if (window.PartnersCoupang) new PartnersCoupang.G(' + JSON.stringify(BANNER) + '); else parent.postMessage("sj-cp-blocked", "*");<\/script></body></html>';
    }
    box.appendChild(f);
    var n = document.createElement('p'); n.className = 'cp-note';
    n.textContent = '이 페이지는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.';
    box.appendChild(n);
    el.appendChild(box);
  }
  // an ad blocker (or a network failure) stops Coupang's script: take the empty box away instead of leaving a white gap
  window.addEventListener('message', function (e) {
    if (e.data !== 'sj-cp-blocked') return;
    var l = document.querySelectorAll('.cp-box');
    for (var i = 0; i < l.length; i++) { var f = l[i].querySelector('iframe'); if (f && f.contentWindow === e.source) l[i].style.display = 'none'; }
  });
  window.sjCoupang = fill;
  function all() { var l = document.querySelectorAll('.cp-slot'); for (var i = 0; i < l.length; i++) fill(l[i]); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
})();
