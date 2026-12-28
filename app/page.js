// app/page.js — Shared runtime for Sujoda content pages (guide, articles, fish, about, privacy, terms, devlog).
// Set ADSENSE_CONTENT_SLOT here once after AdSense approval to activate slots across all indexed content pages at once.
(function () {
  'use strict';

  // searching in Japanese: hiragana is read as katakana, so「こりどらす」finds「コリドラス」
  window.__kata = function (s) { return String(s || '').replace(/[\u3041-\u3096]/g, function (ch) { return String.fromCharCode(ch.charCodeAt(0) + 0x60); }); };

  var ADSENSE_CONTENT_SLOT = '';   // e.g. '1234567890' — leave empty until ad unit is created

  // 1. AdSense slot activation (respects per-page window.ADSENSE_CLIENT === '' on noindex/devlog pages)
  (function () {
    var c = String(window.ADSENSE_CLIENT || '');
    var s = String((window.ADSENSE_SLOTS || {}).content || ADSENSE_CONTENT_SLOT || '');
    if (!/^ca-pub-\d{10,}$/.test(c) || !/^https?:$/.test(location.protocol)) return;
    if (!document.querySelector('script[src*="adsbygoogle.js"]')) {
      var sc = document.createElement('script');
      sc.async = true;
      sc.crossOrigin = 'anonymous';
      sc.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + c;
      document.head.appendChild(sc);
    }
    if (!/^\d{6,}$/.test(s)) return;
    document.querySelectorAll('.ad-slot').forEach(function (b) {
      b.hidden = false;
      b.innerHTML = '<ins class="adsbygoogle" style="display:block" data-ad-client="' + c + '" data-ad-slot="' + s + '" data-ad-format="auto" data-full-width-responsive="true"></ins>';
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
    });
  })();

  // 2. Language suggestion bar (saved choice > browser language; skipped for crawlers/ads bots)
  (function () {
    var K = 'aq_lang';
    var page = (document.documentElement.lang || 'ko').slice(0, 2);
    function get() { try { return localStorage.getItem(K); } catch (e) { return null; } }
    function set(v) { try { localStorage.setItem(K, v); } catch (e) {} }
    document.querySelectorAll('.langsw a[hreflang]').forEach(function (a) {
      a.addEventListener('click', function () { set(a.getAttribute('hreflang')); });
    });
    if (/bot|yeti|daumoa|crawl|spider|slurp|mediapartners|adsbot|google-|lighthouse|headless/i.test(navigator.userAgent || '')) return;
    var pref = get();
    if (!/^(ko|en|ja)$/.test(pref || '')) {
      pref = null;
      var L = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ''];
      for (var i = 0; i < L.length && !pref; i++) {
        var code = String(L[i]).toLowerCase().slice(0, 2);
        if (code === 'ko' || code === 'en' || code === 'ja') pref = code;
      }
      pref = pref || 'en';
    }
    if (pref === page) return;
    try { if (localStorage.getItem('aq_hint_off')) return; } catch (e) {}
    var a = document.querySelector('.langsw a[hreflang="' + pref + '"]');
    if (!a) return;
    var msg = { ko: '이 페이지를 한국어로 보기', en: 'View this page in English', ja: 'このページを日本語で見る' }[pref];
    var bar = document.createElement('div');
    bar.setAttribute('role', 'note');
    bar.style.cssText = 'max-width:880px;margin:10px auto 0;padding:8px 12px;display:flex;align-items:center;gap:10px;border:1px solid rgba(125,211,252,.35);border-radius:12px;background:#0d1628;font-size:14px;box-sizing:border-box;width:calc(100% - 32px)';
    var baseHref = a.getAttribute('href');
    var go = document.createElement('a');
    go.href = baseHref + (location.search || '') + (location.hash || '');
    go.textContent = '\uD83C\uDF10 ' + msg + ' \u2192';
    go.style.cssText = 'flex:1;color:#7dd3fc;text-decoration:none;font-weight:700';
    go.addEventListener('click', function () {
      go.href = baseHref + (location.search || '') + (location.hash || '');
      set(pref);
    });
    var x = document.createElement('button');
    x.type = 'button';
    x.setAttribute('aria-label', ({ ko: '닫기', en: 'Close', ja: '閉じる' })[pref] || 'Close');
    x.textContent = '\u00D7';
    x.style.cssText = 'border:0;background:none;color:#94a3b8;font-size:20px;line-height:1;cursor:pointer;padding:0 4px';
    x.addEventListener('click', function () { try { localStorage.setItem('aq_hint_off', '1'); } catch (e) {} bar.remove(); });
    bar.appendChild(go);
    bar.appendChild(x);
    var h = document.querySelector('header.site');
    (h && h.parentNode ? h.parentNode.insertBefore(bar, h.nextSibling) : document.body.prepend(bar));
  })();

  // 2-B. Preserve query & hash when switching language via .lang-sel on any static page
  (function () {
    var selLangEl = document.querySelector('.lang-sel');
    if (selLangEl && !selLangEl.dataset.hashBound) {
      selLangEl.dataset.hashBound = '1';
      selLangEl.onchange = function () {
        var opt = selLangEl.options[selLangEl.selectedIndex];
        try { if (opt && opt.dataset.l) localStorage.setItem('aq_lang', opt.dataset.l); } catch (e) {}
        location.href = selLangEl.value + (location.search || '') + (location.hash || '');
      };
    }
  })();

  // 3. Dark / light theme toggle button + system preference sync
  (function () {
    var b = document.querySelector('[data-theme-toggle]');
    if (!b) return;
    var lg = (document.documentElement.lang || 'ko').slice(0, 2);
    function cur() { return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
    function upd() {
      var l = cur() === 'light';
      b.textContent = l ? '\uD83C\uDF19' : '\u2600\uFE0F';
      var t = {
        ko: [l ? '어두운 화면으로' : '밝은 화면으로'],
        en: [l ? 'Switch to dark theme' : 'Switch to light theme'],
        ja: [l ? 'ダークテーマに切り替え' : 'ライトテーマに切り替え'],
      }[lg] || ['theme'];
      b.setAttribute('aria-label', t[0]);
      b.title = t[0];
      var m = document.querySelector('meta[name="theme-color"]');
      if (m) m.setAttribute('content', l ? '#f4f7fb' : '#040914');
    }
    b.addEventListener('click', function () {
      var t = cur() === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', t);
      try { localStorage.setItem('aq_theme', t); } catch (e) {}
      upd();
    });
    try {
      matchMedia('(prefers-color-scheme: light)').addEventListener('change', function (e) {
        var s = null;
        try { s = localStorage.getItem('aq_theme'); } catch (_) {}
        if (s !== 'light' && s !== 'dark') {
          document.documentElement.setAttribute('data-theme', e.matches ? 'light' : 'dark');
          upd();
        }
      });
    } catch (e) {}
    upd();
  })();

  // coming back to a list, the browser puts the word back into the search box but the list starts afresh: search for it again
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) return;
    ['gSearch', 'artSearch'].forEach(function (id) {
      var i = document.getElementById(id), h = location.hash.slice(1);
      if (!i || !i.value.trim() || (h && document.getElementById(h))) return;
      i.dispatchEvent(new CustomEvent('input', { bubbles: true, detail: +(/(?:^|&)p=(\d+)/.exec(h) || [])[1] || 1 }));
    });
  });

  // 4. Articles directory (articles.html): instant search + topic category pills across ko/en/ja
  (function () {
    var grid = document.querySelector('main > .grid');
    if (!grid || document.getElementById('guideList')) return;
    var cards = [].slice.call(grid.querySelectorAll('article.card'));
    if (cards.length < 6) return;
    var lg = (document.documentElement.lang || 'ko').slice(0, 2);
    var catOf = function (href) {
      if (/start|tank-size|beginner-fish|acclimation|feeding/.test(href)) return 'start';
      if (/filter|lighting|temperature|electricity|bottom/.test(href)) return 'gear';
      if (/cycle|water-change|cloudy|algae|disease|tap-water/.test(href)) return 'health';
      if (/plants|epiphyte|layout/.test(href)) return 'plants';
      if (/shrimp|turtle|native|compat/.test(href)) return 'special';
      if (/devlog/.test(href)) return 'meta';
      return 'start';
    };
    var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
    var toCho = function (s) {
      var out = '';
      for (var i = 0; i < s.length; i++) {
        var c = s.charCodeAt(i);
        out += (c >= 0xAC00 && c <= 0xD7A3) ? CHO[Math.floor((c - 0xAC00) / 588)] : s[i];
      }
      return out;
    };
    cards.forEach(function (c) {
      var a = c.querySelector('h3 a[href]') || c.querySelector('a[href]');   // the picture is a link too, without text
      c.dataset.acat = catOf(a ? a.getAttribute('href') : '');
      c.dataset.aq = window.__kata(c.textContent.toLowerCase());
      c.dataset.at = window.__kata((a ? a.textContent : '').toLowerCase());
    });
    var T = ({
      ko: { all: '전체', start: '🌱 시작·입문', gear: '🧰 장비·환경', health: '🧪 수질·질병', plants: '🌿 수초·레이아웃', special: '🦐 합사·특수생물', meta: '🛠️ 개발·업데이트', ph: '🔍 가이드 검색 (예: 환수, 이끼, 히터, 거북이)', clr: '검색 지우기', cnt: '{n}편 표시', empty: '조건에 맞는 가이드가 없습니다.', wait: '본문에서 찾는 중…' },
      en: { all: 'All', start: '🌱 Getting started', gear: '🧰 Gear & setup', health: '🧪 Water & health', plants: '🌿 Plants & scape', special: '🦐 Stocking & specialty', meta: '🛠️ Changelog', ph: '🔍 Search guides (e.g. cycle, algae, heater, shrimp)', clr: 'Clear search', cnt: 'Showing {n} guides', empty: 'No guides match your filter.', wait: 'Looking inside the guides…' },
      ja: { all: 'すべて', start: '🌱 入門・始め方', gear: '🧰 機材・環境', health: '🧪 水質・病気', plants: '🌿 水草・レイアウト', special: '🦐 混泳・エビ/カメ', meta: '🛠️ 開発ログ', ph: '🔍 ガイドを検索（例：水換え、コケ、ヒーター、エビ）', clr: '検索をクリア', cnt: '{n}件表示', empty: '条件に一致するガイドがありません。', wait: '本文を検索中…' }
    })[lg] || { all: 'All', start: 'Start', gear: 'Gear', health: 'Health', plants: 'Plants', special: 'Specialty', meta: 'Updates', ph: 'Search guides...', clr: 'Clear', cnt: '{n} guides', empty: 'No guides found.', wait: '…' };
    var wrap = document.createElement('div');
    wrap.className = 'art-tools';
    var tabs = ['all', 'start', 'gear', 'health', 'plants', 'special', 'meta'].filter(function (k) {
      return k === 'all' || cards.some(function (c) { return c.dataset.acat === k; });
    });
    wrap.innerHTML = '<div class="gtabs">' + tabs.map(function (k) {
      var n = k === 'all' ? cards.length : cards.filter(function (c) { return c.dataset.acat === k; }).length;
      return '<button type="button" class="gt' + (k === 'all' ? ' on' : '') + '" data-acat="' + k + '" aria-pressed="' + (k === 'all' ? 'true' : 'false') + '">' + T[k] + ' <small>' + n + '</small></button>';
    }).join('') + '</div><div class="page-search-wrap"><input type="search" class="art-search" id="artSearch" placeholder="' + T.ph + '" aria-label="' + T.ph + '"><button type="button" class="page-search-clear" id="artSearchClear" aria-label="' + T.clr + '" hidden>✕</button></div><div class="muted" id="artInfo"></div>';
    grid.parentNode.insertBefore(wrap, grid);
    var cur = 'all', q = '', info = document.getElementById('artInfo');
    var artInp = document.getElementById('artSearch'), artClr = document.getElementById('artSearchClear');
    // the text of the guides themselves: read once, when the search box is first used
    var bodies = 0;   // 0 not asked for, 1 on the way, 2 here
    function loadBodies() {
      if (bodies || !window.fetch || !window.DOMParser) return;
      bodies = 1; var lost = false;
      Promise.all(cards.map(function (c) {
        var a = c._body ? null : c.querySelector('a[href*="article-"]'); if (!a) return null;
        return fetch(a.getAttribute('href')).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (h) {
          var m = new DOMParser().parseFromString(h, 'text/html').querySelector('main'); if (!m) return;
          m.querySelectorAll('script, style, svg, nav, li > a[href*="article-"]:first-child').forEach(function (x) { x.remove(); });   // not the links to other guides
          c._body = window.__kata(m.textContent.toLowerCase());
        }).catch(function () { lost = true; });
      })).then(function () { bodies = 2; if (lost) setTimeout(function () { bodies = 0; }, 3000); if (q) apply(); });   // no connection: the next letter typed asks again
    }
    // how often a word stands in the text; Latin words only from their start (eel is not in feel)
    function inBody(c, tk) {
      if (!c._body || tk.length < 2 || /^[ㄱ-ㅎ]+$/.test(tk)) return 0;
      var n = 0, i = -1, latin = /^[a-z0-9]/.test(tk);
      while ((i = c._body.indexOf(tk, i + 1)) >= 0) if (!latin || !/[a-z0-9]/.test(c._body.charAt(i - 1))) n++;
      return n;
    }
    function apply() {
      var shown = 0, near = false;
      var toks = q ? q.split(/\s+/).filter(Boolean) : [];
      cards.forEach(function (c) {
        var hay = c.dataset.aq || '';
        var words = function (s) { return toCho(s).split(/[^ㄱ-ㅎa-z0-9]+/); }, starts = function (s, tk) { return words(s).some(function (w) { return w.indexOf(tk) === 0; }); };
        var inTitle = function (tk) { return c.dataset.at.indexOf(tk) >= 0 || (/^[ㄱ-ㅎ]+$/.test(tk) && starts(c.dataset.at, tk)); };
        // first letters count where a word starts with them; two letters are in nearly every text, so those look at the title only
        var hit = !toks.length || toks.every(function (tk) {
          return hay.indexOf(tk) >= 0 || inTitle(tk) || (/^[ㄱ-ㅎ]{3,}$/.test(tk) && starts(hay, tk));
        });
        var here = cur === 'all' || c.dataset.acat === cur;
        c._t = toks.length && toks.every(inTitle) ? 0 : 1;
        c._n = hit || !here ? 0 : Math.min.apply(null, toks.map(function (tk) { return hay.indexOf(tk) >= 0 ? 99 : inBody(c, tk); }));
        c._ok = here && hit;
        if (c._ok) near = true;
      });
      cards.forEach(function (c) {
        // a guide that only mentions the word in passing is left out when others are about it
        if (!c._ok && c._n >= (near ? 5 : 1)) { c._ok = true; c._t = 1000 - Math.min(99, c._n); }
        c.hidden = !c._ok;
        if (c._ok) shown++;
      });
      if (artClr) artClr.hidden = !q;
      cards.slice().sort(function (a, b) { return ((a._t || 0) - (b._t || 0)) || (cards.indexOf(a) - cards.indexOf(b)); }).forEach(function (c) { grid.appendChild(c); });   // titles that fit come first
      info.textContent = shown ? T.cnt.replace('{n}', shown) : toks.length && bodies === 1 ? T.wait : T.empty;
    }
    wrap.addEventListener('click', function (e) {
      if (e.target.closest('#artSearchClear')) {
        if (artInp) { artInp.value = ''; artInp.focus(); }
        q = ''; apply(); return;
      }
      var b = e.target.closest('[data-acat]'); if (!b) return;
      wrap.querySelectorAll('[data-acat]').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      cur = b.dataset.acat;
      apply();
    });
    artInp.addEventListener('focus', loadBodies);
    artInp.addEventListener('input', function (e) {
      loadBodies();
      q = window.__kata(e.target.value.trim().toLowerCase());
      apply();
    });
    apply();
  })();

  // 5. Species & plant guide (guide.html): quick condition filter chips, Korean choseong search, reset & simulator try-in-tank links
  (function () {
    var tools = document.getElementById('guideTools');
    var listEl = document.getElementById('guideList');
    if (!tools || !listEl) return;
    var lg = (document.documentElement.lang || 'ko').slice(0, 2);
    var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
    var toCho = function (s) {
      var out = '';
      for (var i = 0; i < s.length; i++) {
        var code = s.charCodeAt(i);
        out += (code >= 0xAC00 && code <= 0xD7A3) ? CHO[Math.floor((code - 0xAC00) / 588)] : s[i];
      }
      return out;
    };
    var tryLabel = ({
      ko: '🧪 내 어항에서 합사 확인 →',
      en: '🧪 Check compatibility in simulator →',
      ja: '🧪 シミュレーターで混泳チェック →'
    })[lg] || '🧪 Try in simulator →';
    var ALGAE_RE = /^(tr_otocinclus|tr_ancistrus|tr_clown_pleco|tr_hillstream|tr_sae|sh_amano|sh_cherry|sh_yellow|sh_blue_velvet|sh_bloody_mary|sh_orange_sunkist|sh_pinocchio|sh_crs|sh_blue_bolt|sh_kr_shrimp|sh_nerite|sh_horn_snail|sh_apple_snail|sh_kr_snail|sh_kr_mud_snail)$/;
    var EPIPHYTE_RE = /^(pl_anubias|pl_anubias_barteri|pl_buce|pl_javafern|pl_javafern_windelov|pl_moss|pl_christmas_moss|pl_riccia|pl_anubias_petite|pl_pellia|pl_fissidens|pl_flame_moss|pl_hygro_pinnatifida|pl_bolbitis|pl_javafern_narrow|pl_javafern_trident|pl_buce_red|pl_anubias_coffeefolia|pl_weeping_moss|pl_subwassertang)$/;

    // searching: what is named so comes before what only mentions it (whole name, its start, a later word, inside it, not in the name)
    window.__guideRank = function (L, q) {
      var norm = function (s) { return window.__kata(s.toLowerCase()).replace(/[\s·•.,()（）\-_/]+/g, ''); };
      var qn = norm(q), jamo = /[ㄱ-ㅎ]/.test(q), conv = function (s) { return jamo ? toCho(norm(s)) : norm(s); };
      var fit = function (name) {
        var s = name.replace(/^(토종|한국산)\s+/, ''), whole = s.replace(/\s*[(（].*$/, '');
        if (conv(whole) === qn) return 0;
        if (conv(s).indexOf(qn) === 0) return 1;
        var w = s.split(/[\s·•.,()（）\-_/]+/);
        for (var i = 1; i < w.length; i++) if (conv(w.slice(i).join('')).indexOf(qn) === 0) return 2;
        return conv(s).indexOf(qn) >= 0 ? 3 : 4;
      };
      return L.map(function (c, i) {
        if (!c._nm) { var h = c.querySelector('h2'), e = c.querySelector('.en'); c._nm = [h ? h.textContent : '', e ? e.textContent.split(' · ')[0] : '']; }
        return { c: c, i: i, f: Math.min(fit(c._nm[0]), fit(c._nm[1])) };
      }).sort(function (a, b) { return (a.f - b.f) || (a.i - b.i); }).map(function (x) { return x.c; });
    };

    listEl.querySelectorAll('.g').forEach(function (c) {
      // Cache clean card text BEFORE appending .guide-try-lnk so searching "합사"/"simulator" doesn't match every animal
      if (!c.dataset.stxt) c.dataset.stxt = window.__kata((c.textContent || '').toLowerCase());
      var dq = window.__kata(c.dataset.q || '');
      if (dq) c.dataset.q = dq + ' ' + toCho(dq).replace(/\s+/g, '');
      var cat = c.dataset.cat || '';
      if (c.id && cat !== 'plant' && cat !== 'hardscape' && !c.querySelector('.guide-try-lnk')) {
        var a = document.createElement('a');
        a.className = 'guide-try-lnk';
        a.href = 'index.html?fish=' + encodeURIComponent(c.id);
        a.textContent = tryLabel;
        c.appendChild(a);
      }
    });

    var chips = ({
      ko: [['nano', '🫧 소형 (≤4cm)'], ['cool', '❄️ 저온·무히터'], ['school', '🐟 군영 어종'], ['algae', '🧹 이끼 청소'], ['noco2', '🌱 CO₂ 불필요'], ['epiphyte', '🪨 활착 수초']],
      en: [['nano', '🫧 Nano (≤4cm)'], ['cool', '❄️ Cool water'], ['school', '🐟 Schooling'], ['algae', '🧹 Algae eaters'], ['noco2', '🌱 No CO₂ needed'], ['epiphyte', '🪨 Epiphyte']],
      ja: [['nano', '🫧 小型 (≤4cm)'], ['cool', '❄️ 低水温OK'], ['school', '🐟 群泳魚'], ['algae', '🧹 コケ取り'], ['noco2', '🌱 CO₂不要'], ['epiphyte', '🪨 活着水草']]
    })[lg] || [];
    if (!chips.length) return;
    var active = '';
    window.__guideCond = function (c) {
      if (!active) return true;
      var cat = c.dataset.cat || '', txt = c.textContent || '';
      if (active === 'nano') {
        if (cat === 'plant' || cat === 'hardscape') return false;
        var m = txt.match(/(\d+(?:\.\d+)?)\s*cm/i);
        return m ? parseFloat(m[1]) <= 4.0 : false;
      }
      if (active === 'cool') {
        if (cat === 'plant' || cat === 'hardscape') return false;
        var t = txt.match(/(\d+)\s*[~–-]\s*(\d+)\s*°C/);
        return t ? parseInt(t[1], 10) <= 20 : false;
      }
      if (active === 'school') {
        return /무리 생활|Schooling|群れで生活/.test(txt);
      }
      if (active === 'algae') {
        return ALGAE_RE.test(c.id || '');
      }
      if (active === 'noco2') {
        return cat === 'plant' && /불필요|Optional|Not needed|不要/i.test(txt) && !/필수|Required|必須/i.test(txt);
      }
      if (active === 'epiphyte') {
        return cat === 'plant' && (EPIPHYTE_RE.test(c.id || '') || /활착|epiphyte|attach|活着/i.test(txt));
      }
      return true;
    };
    var resetLbl = ({ ko: '↺ 초기화', en: '↺ Reset', ja: '↺ リセット' })[lg] || '↺ Reset';
    var row = document.createElement('div');
    row.className = 'gcond';
    row.innerHTML = chips.map(function (x) { return '<button type="button" class="gc-chip" data-gcond="' + x[0] + '" aria-pressed="false">' + x[1] + '</button>'; }).join('')
      + '<button type="button" class="gc-chip gc-reset" data-greset="1">' + resetLbl + '</button>';
    var search = document.getElementById('gSearch');
    tools.insertBefore(row, search || tools.firstChild);

    // 5-B. 2D Guide vs Photoreal Guide mode switch (346/346 sprites via window.GUIDE_REAL_MAP)
    (function () {
      var realMap = window.GUIDE_REAL_MAP;
      if (!realMap) return;
      var subDir = /^\/(?:en|ja)\//i.test(location.pathname) || /\/(?:en|ja)\/guide\.html$/i.test(location.pathname);
      var prefix = subDir ? '../' : '';
      var ML = ({
        ko: { grp: '도감 보기 모드', m2d: '🎨 2D 도감', mreal: '📷 실사 도감', h2d: '생물·수초 도감', hreal: '생물·수초 실사 도감', realTag: '실사', lead2d: '그림은 시뮬레이터 속 일러스트입니다.', leadReal: '실사 도감 모드에서는 실물 기준 스튜디오 이미지를 보여 줍니다.' },
        en: { grp: 'Guide image mode', m2d: '🎨 2D Guide', mreal: '📷 Photoreal Guide', h2d: 'Species & Plant Guide', hreal: 'Photoreal Species & Plant Guide', realTag: 'photo', lead2d: "Pictures are the simulator's own illustrations.", leadReal: 'Photoreal Guide mode displays studio-rendered photorealistic images.' },
        ja: { grp: '図鑑表示モード', m2d: '🎨 2D図鑑', mreal: '📷 実写図鑑', h2d: '生体・水草図鑑', hreal: '実写 生体・水草図鑑', realTag: '実写', lead2d: '絵はシミュレーター内のイラストです。', leadReal: '実写図鑑モードでは実物ベースのスタジオ画像を表示します。' }
      })[lg] || { grp: 'Guide mode', m2d: '🎨 2D Guide', mreal: '📷 Photoreal Guide', h2d: 'Species & Plant Guide', hreal: 'Photoreal Species & Plant Guide', realTag: 'photo', lead2d: "Pictures are the simulator's own illustrations.", leadReal: 'Photoreal Guide mode displays studio-rendered photorealistic images.' };
      var bar = document.createElement('div');
      bar.className = 'gmode-bar';
      bar.setAttribute('role', 'group');
      bar.setAttribute('aria-label', ML.grp);
      bar.innerHTML = '<button type="button" class="gmode-btn" data-gmode="2d" aria-pressed="true">' + ML.m2d + '</button>'
        + '<button type="button" class="gmode-btn" data-gmode="real" aria-pressed="false">' + ML.mreal + '</button>';
      if (tools.parentNode) tools.parentNode.insertBefore(bar, tools);

      var leadEl = document.querySelector('main > p.lead');
      var leadHtmlBase = leadEl ? leadEl.innerHTML : '';
      var applyMode = function (mode, save) {
        var isReal = mode === 'real';
        document.body.classList.toggle('guide-real', isReal);
        bar.querySelectorAll('[data-gmode]').forEach(function (b) {
          var on = b.dataset.gmode === (isReal ? 'real' : '2d');
          b.classList.toggle('on', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        if (leadEl && leadHtmlBase) leadEl.innerHTML = isReal ? leadHtmlBase : leadHtmlBase.replace(ML.leadReal, ML.lead2d);   // the page itself is written for the photo look
        listEl.querySelectorAll('.card.g').forEach(function (c) {
          var img = c.querySelector('img');
          if (!img) return;
          if (!img.dataset.src2d) {
            img.dataset.src2d = img.getAttribute('src') || '';
            img.dataset.alt2d = img.getAttribute('alt') || '';
          }
          var rPath = realMap[c.id];
          if (isReal && rPath) {
            img.classList.remove('noimg');
            img.classList.add('guide-real-img');
            img.onerror = function () {
              this.onerror = null;
              this.classList.remove('guide-real-img');
              if (this.dataset.src2d) this.src = this.dataset.src2d;
            };
            var wantSrc = prefix + rPath;
            if (img.getAttribute('src') !== wantSrc) img.src = wantSrc;
            var nm = c.querySelector('h2');
            if (nm) img.alt = nm.textContent + ' ' + ML.realTag;
          } else {
            img.classList.remove('guide-real-img');
            if (img.dataset.src2d && img.getAttribute('src') !== img.dataset.src2d) img.src = img.dataset.src2d;
            if (img.dataset.alt2d) img.alt = img.dataset.alt2d;
          }
        });
        if (save) {
          try { localStorage.setItem('aq_guide_mode', isReal ? 'real' : '2d'); } catch (_) {}
          if (typeof history !== 'undefined' && history.replaceState) {
            try {
              var u = new URL(location.href);
              if (isReal) u.searchParams.delete('mode'); else u.searchParams.set('mode', '2d');
              u.searchParams.delete('real');
              history.replaceState(null, '', u.pathname + u.search + u.hash);
            } catch (_) {}
          }
        }
      };

      var qp = new URLSearchParams(location.search);
      var qMode = qp.get('mode') === 'real' || qp.get('real') === '1' ? 'real' : (qp.get('mode') === '2d' || qp.get('real') === '0' ? '2d' : '');
      var savedMode = '';
      try { savedMode = localStorage.getItem('aq_guide_mode') || ''; } catch (_) {}
      applyMode(qMode || (savedMode === '2d' ? '2d' : 'real'), !!qMode);

      bar.addEventListener('click', function (e) {
        var b = e.target.closest('[data-gmode]');
        if (!b) return;
        applyMode(b.dataset.gmode, true);
      });
    })();
    if (search && !search.parentElement.classList.contains('page-search-wrap')) {
      var sw = document.createElement('div');
      sw.className = 'page-search-wrap';
      search.parentNode.insertBefore(sw, search);
      sw.appendChild(search);
      var clrLbl = ({ ko: '검색 지우기', en: 'Clear search', ja: '検索をクリア' })[lg] || 'Clear';
      var clrBtn = document.createElement('button');
      clrBtn.type = 'button';
      clrBtn.className = 'page-search-clear';
      clrBtn.setAttribute('aria-label', clrLbl);
      clrBtn.textContent = '✕';
      clrBtn.hidden = !search.value;
      sw.appendChild(clrBtn);
      search.addEventListener('input', function () { clrBtn.hidden = !search.value; });
      clrBtn.addEventListener('click', function () {
        search.value = '';
        clrBtn.hidden = true;
        search.dispatchEvent(new Event('input', { bubbles: true }));
        search.focus();
      });
    }
    var syncStick = function () {
      var hdr = document.querySelector('header.site');
      var hdrSticky = hdr && getComputedStyle(hdr).position === 'sticky';
      var hh = hdrSticky ? hdr.getBoundingClientRect().height : 0;
      tools.style.top = hh + 'px';
      var th = tools.getBoundingClientRect().height || 100;
      document.documentElement.style.setProperty('--guide-stick', Math.ceil(hh + th + 10) + 'px');
    };
    syncStick();
    window.addEventListener('resize', syncStick);
    var syncPressed = function () {
      row.querySelectorAll('[data-gcond]').forEach(function (x) {
        var on = x.dataset.gcond === active;
        x.classList.toggle('on', on);
        x.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      document.querySelectorAll('.gt').forEach(function (b) {
        b.setAttribute('aria-pressed', b.classList.contains('on') ? 'true' : 'false');
      });
    };
    // Single authoritative deep-link scroll after chip row injection & stick sync (avoids double-jump)
    var focusHashCard = function () {
      var initHash = location.hash ? location.hash.slice(1) : '';
      if (!initHash || initHash.indexOf('=') >= 0) return;
      var targetCard = document.getElementById(initHash);
      if (!targetCard || !targetCard.classList.contains('g')) return;
      window.__guideDeepLinked = true;
      active = '';
      syncPressed();
      if (clrBtn) clrBtn.hidden = true;
      if (typeof window.__guideGoHash === 'function') window.__guideGoHash(initHash);
      setTimeout(function () {
        syncStick();
        listEl.querySelectorAll('.card.g').forEach(function (c) { if (c !== targetCard) c.style.outline = ''; });
        var hdr = document.querySelector('header.site');
        var hh = hdr && getComputedStyle(hdr).position === 'sticky' ? hdr.getBoundingClientRect().height : 0;
        var y = targetCard.getBoundingClientRect().top + scrollY - tools.getBoundingClientRect().height - hh - 8;
        scrollTo({ top: Math.max(0, y) });
        targetCard.style.outline = '2px solid #22d3ee';
      }, 40);
    };
    focusHashCard();
    window.addEventListener('hashchange', focusHashCard);
    syncPressed();
    document.querySelectorAll('.gt').forEach(function (b) {
      b.addEventListener('click', function () {
        var newCat = b.dataset.cat || 'all';
        if (active) {
          var isPlantCond = active === 'noco2' || active === 'epiphyte';
          if (isPlantCond && newCat !== 'all' && newCat !== 'plant') active = '';
          else if (!isPlantCond && (newCat === 'plant' || newCat === 'hardscape')) active = '';
        }
        syncPressed();
      }, true);
    });
    row.addEventListener('click', function (e) {
      if (e.target.closest('[data-greset]')) {
        active = '';
        syncPressed();
        if (search && search.value) { search.value = ''; search.dispatchEvent(new Event('input', { bubbles: true })); }
        var allTab = document.querySelector('.gt[data-cat="all"]');
        if (allTab && !allTab.classList.contains('on')) allTab.click();
        else if (typeof window.__guideRefresh === 'function') window.__guideRefresh();
        return;
      }
      var b = e.target.closest('[data-gcond]'); if (!b) return;
      active = (active === b.dataset.gcond) ? '' : b.dataset.gcond;
      syncPressed();
      if (active) {
        var curTab = document.querySelector('.gt.on');
        var curCat = curTab ? (curTab.dataset.cat || 'all') : 'all';
        var isPlantCond = active === 'noco2' || active === 'epiphyte';
        if (isPlantCond && curCat !== 'all' && curCat !== 'plant') {
          var pt = document.querySelector('.gt[data-cat="plant"]');
          if (pt) { pt.click(); return; }
        } else if (!isPlantCond && (curCat === 'plant' || curCat === 'hardscape')) {
          var at = document.querySelector('.gt[data-cat="all"]');
          if (at) { at.click(); return; }
        }
      }
      if (typeof window.__guideRefresh === 'function') window.__guideRefresh();
    });
  })();

  // 5-C. Species care pages (fish-*.html): synced 2D / Photoreal image toggle
  (function () {
    if (document.getElementById('guideList')) return;
    var fig = document.querySelector('main > figure.ph');
    if (!fig) return;
    var img = fig.querySelector('img');
    if (!img) return;
    var src2d = img.dataset.src2d || img.getAttribute('src') || '';
    var m = src2d.match(/^(.*?img\/)((?:tr|kr|wn|ax|sh|tt)_[a-z0-9_]+)\.jpg$/i);
    if (!m) return;
    var imgPrefix = m[1], speciesId = m[2];
    var realSrc = imgPrefix + 'sprite/fish/' + speciesId + '_real.webp';
    var alt2d = img.dataset.alt2d || img.getAttribute('alt') || '';
    var cap = fig.querySelector('figcaption');
    var capBase = cap ? cap.innerHTML : '';
    var lg = (document.documentElement.lang || 'ko').slice(0, 2);
    var ML = ({
      ko: { grp: '이미지 보기 모드', m2d: '🎨 2D', mreal: '📷 실사', c2d: '(일러스트)', cReal: '(실사)', a2d: '일러스트', aReal: '실사' },
      en: { grp: 'Image mode', m2d: '🎨 2D', mreal: '📷 Photoreal', c2d: '(illustration)', cReal: '(photo)', a2d: 'illustration', aReal: 'photo' },
      ja: { grp: '画像表示モード', m2d: '🎨 2D', mreal: '📷 実写', c2d: '(イラスト)', cReal: '(実写)', a2d: 'イラスト', aReal: '実写' }
    })[lg] || { grp: 'Image mode', m2d: '🎨 2D', mreal: '📷 Photoreal', c2d: '(illustration)', cReal: '(photo)', a2d: 'illustration', aReal: 'photo' };

    var bar = document.createElement('div');
    bar.className = 'gmode-bar gmode-bar-fish';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', ML.grp);
    bar.innerHTML = '<button type="button" class="gmode-btn" data-gmode="2d" aria-pressed="true">' + ML.m2d + '</button>'
      + '<button type="button" class="gmode-btn" data-gmode="real" aria-pressed="false">' + ML.mreal + '</button>';
    fig.parentNode.insertBefore(bar, fig);

    var guideLinks = Array.prototype.slice.call(document.querySelectorAll('main a[href*="guide.html"]'));
    guideLinks.forEach(function (a) { a.dataset.baseHref = a.getAttribute('href') || ''; });

    var applyFishMode = function (mode, save) {
      var isReal = mode === 'real';
      document.body.classList.toggle('guide-real', isReal);
      img.classList.toggle('fish-real-img', isReal);
      bar.querySelectorAll('[data-gmode]').forEach(function (b) {
        var on = b.dataset.gmode === (isReal ? 'real' : '2d');
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (isReal) {
        img.onerror = function () {
          this.onerror = null;
          this.classList.remove('fish-real-img');
          this.src = src2d;
        };
        if (img.getAttribute('src') !== realSrc) img.src = realSrc;
        img.alt = alt2d.replace(ML.a2d, ML.aReal);
        if (cap && capBase) cap.innerHTML = capBase;
      } else {
        if (img.getAttribute('src') !== src2d) img.src = src2d;
        img.alt = alt2d;
        if (cap && capBase) cap.innerHTML = capBase.replace(ML.cReal, ML.c2d);
      }
      guideLinks.forEach(function (a) {
        var base = a.dataset.baseHref || '';
        if (!base) return;
        var hashIdx = base.indexOf('#');
        var pathPart = hashIdx >= 0 ? base.slice(0, hashIdx) : base;
        var hashPart = hashIdx >= 0 ? base.slice(hashIdx) : '';
        a.setAttribute('href', isReal ? base : (pathPart + '?mode=2d' + hashPart));
      });
      if (save) {
        try { localStorage.setItem('aq_guide_mode', isReal ? 'real' : '2d'); } catch (_) {}
        if (typeof history !== 'undefined' && history.replaceState) {
          try {
            var u = new URL(location.href);
            if (isReal) u.searchParams.delete('mode'); else u.searchParams.set('mode', '2d');
            u.searchParams.delete('real');
            history.replaceState(null, '', u.pathname + u.search + u.hash);
          } catch (_) {}
        }
      }
    };

    var qp = new URLSearchParams(location.search);
    var qMode = qp.get('mode') === 'real' || qp.get('real') === '1' ? 'real' : (qp.get('mode') === '2d' || qp.get('real') === '0' ? '2d' : '');
    var savedMode = '';
    try { savedMode = localStorage.getItem('aq_guide_mode') || ''; } catch (_) {}
    applyFishMode(qMode || (savedMode === '2d' ? '2d' : 'real'), !!qMode);

    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-gmode]');
      if (!b) return;
      applyFishMode(b.dataset.gmode, true);
    });
  })();

  // 6. Floating Top / Bottom quick-scroll buttons for long guide & article pages
  (function () {
    if (!document.body || document.getElementById('pageScrollFab')) return;
    var lg = (document.documentElement.lang || 'ko').slice(0, 2);
    var lbl = ({ ko: ['맨 위로', '맨 아래로'], en: ['Scroll to top', 'Scroll to bottom'], ja: ['一番上へ', '一番下へ'] })[lg] || ['Top', 'Bottom'];
    var wrap = document.createElement('div');
    wrap.id = 'pageScrollFab';
    wrap.className = 'page-scroll-fab';
    wrap.innerHTML = '<button type="button" class="sfab-btn" data-dir="top" aria-label="' + lbl[0] + '" title="' + lbl[0] + '">↑</button><button type="button" class="sfab-btn" data-dir="bot" aria-label="' + lbl[1] + '" title="' + lbl[1] + '">↓</button>';
    document.body.appendChild(wrap);
    var bTop = wrap.querySelector('[data-dir="top"]'), bBot = wrap.querySelector('[data-dir="bot"]');
    var go = function (top) { try { window.scrollTo({ top: top, behavior: 'smooth' }); } catch (_) { document.documentElement.scrollTop = top; } };
    bTop.addEventListener('click', function () { go(0); });
    bBot.addEventListener('click', function () { go(document.documentElement.scrollHeight || 99999); });
    var sync = function () {
      var sh = document.documentElement.scrollHeight || 0, ch = window.innerHeight || 0, sy = window.scrollY || document.documentElement.scrollTop || 0;
      var show = sh > ch + 280 && sy > 180;
      wrap.classList.toggle('show', show);
      if (show) { bTop.disabled = sy <= 24; bBot.disabled = sy + ch >= sh - 24; }
    };
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync, { passive: true });
    sync();
  })();

  // 7. Wrap wide tables inside horizontal scroll containers on mobile so narrow viewports never clip
  (function () {
    document.querySelectorAll('main table').forEach(function (tbl) {
      if (tbl.closest('.tbl-scroll')) return;
      var wrap = document.createElement('div');
      wrap.className = 'tbl-scroll';
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    });
  })();

  // 8. Register PWA Service Worker on static guide/article/species pages too
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    try { navigator.serviceWorker.register('/sw.js').catch(function () {}); } catch (_) {}
  }
})();
