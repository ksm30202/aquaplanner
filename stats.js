// Visit statistics for sujoda.kr (Google Tag Manager / Google Analytics + Naver Analytics). Loaded by every page.
// Nothing is sent until an ID is filled in below, and never from a local copy, a preview host or a crawler.
(function () {
  var GTM_ID = '';                  // Google Tag Manager container, if tags are managed there instead (was GTM-PPPNTGG6; one or the other, never both, or visits count twice)
  var GA_ID = 'G-JL4KKCS6N0';       // Google Analytics 4 measurement ID, used directly
  var NAVER_ID = '8aa2ae0c12f7d0';  // Naver Analytics site ID
  window.sjTrack = function () {};
  try {
    if (!/^https?:$/.test(location.protocol) || !/(^|\.)sujoda\.kr$/.test(location.hostname)) return;
    if (/bot|yeti|daumoa|crawl|spider|slurp|mediapartners|adsbot|google-|lighthouse|headless/i.test(navigator.userAgent || '')) return;
    var add = function (src, onload) {
      var s = document.createElement('script'); s.async = true; s.src = src; if (onload) s.onload = onload; document.head.appendChild(s);
    };
    if (/^GTM-[A-Z0-9]{4,}$/.test(GTM_ID)) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
      add('https://www.googletagmanager.com/gtm.js?id=' + GTM_ID);
      // what people do in the planner (names only: no tank contents, nothing typed in) — available to the container as custom events
      window.sjTrack = function (name, params) { try { var o = { event: name }, k; for (k in (params || {})) o[k] = params[k]; window.dataLayer.push(o); } catch (_) {} };
    } else if (/^G-[A-Z0-9]{6,}$/.test(GA_ID)) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', GA_ID);
      add('https://www.googletagmanager.com/gtag/js?id=' + GA_ID);
      window.sjTrack = function (name, params) { try { window.gtag('event', name, params || {}); } catch (_) {} };
    }
    if (/^[A-Za-z0-9]{6,}$/.test(NAVER_ID)) {
      add('https://wcs.pstatic.net/wcslog.js', function () {
        try { window.wcs_add = window.wcs_add || {}; window.wcs_add.wa = NAVER_ID; if (window.wcs) window.wcs_do(); } catch (_) {}
      });
    }
  } catch (_) {}
})();
