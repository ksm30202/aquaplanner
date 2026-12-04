// Visit statistics for sujoda.kr (Google Analytics + Naver Analytics). Loaded by every page.
// Nothing is sent until an ID is filled in below, and never from a local copy, a preview host or a crawler.
(function () {
  var GA_ID = '';      // Google Analytics measurement ID, e.g. 'G-XXXXXXXXXX'
  var NAVER_ID = '';   // Naver Analytics site ID
  window.sjTrack = function () {};
  try {
    if (!/^https?:$/.test(location.protocol) || !/(^|\.)sujoda\.kr$/.test(location.hostname)) return;
    if (/bot|crawl|spider|slurp|mediapartners|adsbot|google-|lighthouse|headless/i.test(navigator.userAgent || '')) return;
    var add = function (src, onload) {
      var s = document.createElement('script'); s.async = true; s.src = src; if (onload) s.onload = onload; document.head.appendChild(s);
    };
    if (/^G-[A-Z0-9]{6,}$/.test(GA_ID)) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', GA_ID);
      add('https://www.googletagmanager.com/gtag/js?id=' + GA_ID);
      // what people do in the planner (names only: no tank contents, nothing typed in)
      window.sjTrack = function (name, params) { try { window.gtag('event', name, params || {}); } catch (_) {} };
    }
    if (/^[A-Za-z0-9]{6,}$/.test(NAVER_ID)) {
      add('https://wcs.naver.net/wcslog.js', function () {
        try { window.wcs_add = window.wcs_add || {}; window.wcs_add.wa = NAVER_ID; if (window.wcs) window.wcs_do(); } catch (_) {}
      });
    }
  } catch (_) {}
})();
