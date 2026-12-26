// Shared module namespace & pure color/RNG utilities for Sujoda (browser + Node tests).
(function (root) {
  'use strict';
  const SJ = root.__SJ = root.__SJ || {};

  function hexToRgb(hex) {
    let hx = String(hex || '#888888').replace('#', '');
    if (hx.length === 3) hx = hx.split('').map(c => c + c).join('');
    const n = parseInt(hx, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mixColor(a, b, k, alpha = 1) {
    const A = hexToRgb(a), B = hexToRgb(b);
    const c = A.map((v, i) => Math.round(v + (B[i] - v) * k));
    return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alpha})`;
  }
  const shade = (hex, k, alpha = 1) => (k >= 0 ? mixColor(hex, '#ffffff', k, alpha) : mixColor(hex, '#000000', -k, alpha));
  function seededRandom(seed) {
    let h = 2166136261;
    const str = String(seed);
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    let a = h >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let q = Math.imul(a ^ (a >>> 15), 1 | a);
      q = (q + Math.imul(q ^ (q >>> 7), 61 | q)) ^ q;
      return ((q ^ (q >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Safari before 15.4 and Chrome before 97: without this the minus buttons for stones and plants did nothing
  for (const [name, val] of [['findLastIndex', (i) => i], ['findLast', (i, arr) => (i < 0 ? undefined : arr[i])]]) if (!Array.prototype[name]) {
    Object.defineProperty(Array.prototype, name, { configurable: true, writable: true, value: function (fn, self) { let i = this.length - 1; while (i >= 0 && !fn.call(self, this[i], i, this)) i--; return val(i, this); } });
  }

  // rounded boxes for browsers from before 2022–23 (Safari 15, Chrome 98): without this a whole frame of the tank was lost
  for (const P of [root.CanvasRenderingContext2D, root.Path2D]) if (P && P.prototype && !P.prototype.roundRect) {
    P.prototype.roundRect = function (x, y, w, h, r) {
      const q = Array.isArray(r) ? r : [r ?? 0], v = (k) => { const c = q.length === 1 ? q[0] : q.length === 2 ? q[k % 2] : q.length === 3 ? q[[0, 1, 2, 1][k]] : q[k]; return Math.max(0, Math.min(typeof c === 'object' ? c.x : +c || 0, Math.abs(w) / 2, Math.abs(h) / 2)); };
      const [a, b, c, d] = [v(0), v(1), v(2), v(3)], sx = w < 0 ? -1 : 1, sy = h < 0 ? -1 : 1;
      this.moveTo(x + a * sx, y); this.lineTo(x + w - b * sx, y); this.quadraticCurveTo(x + w, y, x + w, y + b * sy); this.lineTo(x + w, y + h - c * sy); this.quadraticCurveTo(x + w, y + h, x + w - c * sx, y + h);
      this.lineTo(x + d * sx, y + h); this.quadraticCurveTo(x, y + h, x, y + h - d * sy); this.lineTo(x, y + a * sy); this.quadraticCurveTo(x, y, x + a * sx, y); this.closePath();
    };
  }

  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const SEARCH_ALIASES = {
    '안시': ['안시스트루스', '안시롱핀', 'ancistrus'],
    '코리': ['코리도라스', 'cory'],
    '나나': ['아누비아스', 'anubias'],
    '미크로': ['미크로소리움', 'javafern'],
    '부세': ['부세파란드라', 'buce'],
    '오토싱': ['오토싱클루스', 'otocinclus'],
    '시클': ['시클리드', 'cichlid'],
    '우파': ['우파루파', 'axolotl'],
    '빠가': ['동자개'],
    '빠가사리': ['동자개'],
    'crs': ['크리스탈레드', 'sh_crs', '비쉬림프'],
    '몬테': ['몬테카를로', '뉴라지펄그라스', 'montecarlo'],
    '몬테카를로': ['몬테카를로', '뉴라지펄그라스', 'montecarlo'],
    '쿠바': ['쿠바펄', 'pl_cuba'],
    '헤어': ['헤어글라스', 'hairgrass'],
    '자바모스': ['자바위핑모스', 'pl_moss', 'javamoss'],
    '불꽃모스': ['플레임모스', 'pl_flame_moss', 'flamemoss'],
    '카디널': ['카디널테트라'],
    '네온': ['네온테트라'],
    '생이': ['생이새우', '체리새우', '노랑새우', '블루벨벳'],
    '생이새우': ['생이새우', '체리새우', '노랑새우', '블루벨벳'],
    '비쉬림프': ['비쉬림프', '크리스탈레드', '블루볼트'],
    '터키옥': ['블루볼트', 'bluebolt', 'sh_blue_bolt'],
    '아마노': ['야마토새우', 'amanoshrimp', 'sh_amano'],
    '거북이': ['거북', '터틀', '테라핀', '자라', '사이드넥', 'turtle'],
    '거북': ['거북', '터틀', '테라핀', '자라', '사이드넥', 'turtle'],
    '비파': ['플레코', '안시', '오토싱', 'pleco']
  };
  function normSearch(s) {
    // (hiragana is read as katakana, so「こりどらす」finds「コリドラス」)
    return String(s || '').toLowerCase().replace(/[\u3041-\u3096]/g, ch => String.fromCharCode(ch.charCodeAt(0) + 0x60)).replace(/[\s·•.,()\-_/]+/g, '');
  }
  function toChoseong(s) {
    const str = normSearch(s);
    let out = '';
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if (code >= 0xAC00 && code <= 0xD7A3) out += CHO[Math.floor((code - 0xAC00) / 588)];
      else out += str[i];
    }
    return out;
  }
  const SEARCH_ALIAS_MAP = Object.fromEntries(
    Object.entries(SEARCH_ALIASES).map(([k, v]) => [normSearch(k), (Array.isArray(v) ? v : [v]).map(normSearch)])
  );
  const SEARCH_ALIAS_ENTRIES = Object.entries(SEARCH_ALIAS_MAP).map(([k, vals]) => [k, toChoseong(k), vals]);
  function matchSearch(haystack, rawQuery) {
    const q = String(rawQuery || '').trim().toLowerCase();
    if (!q) return true;
    const normHay = normSearch(haystack);
    let choHay = null;
    const tokens = q.split(/\s+/).filter(Boolean);
    for (const rawTok of tokens) {
      const tok = normSearch(rawTok);
      if (!tok) continue;
      if (normHay.includes(tok)) continue;
      const targets = SEARCH_ALIAS_MAP[tok];
      if (targets && targets.some(t => normHay.includes(t))) continue;
      if (/^[ㄱ-ㅎ]+$/.test(tok)) {
        if (choHay === null) choHay = toChoseong(haystack);
        if (choHay.includes(tok)) continue;
        if (tok.length >= 2 && SEARCH_ALIAS_ENTRIES.some(([, kCho, vals]) => (kCho === tok || kCho.startsWith(tok)) && vals.some(v => normHay.includes(v)))) continue;
      } else if (/[ㄱ-ㅎ]/.test(tok)) {
        // Mid-IME Korean typing (e.g. "네온ㅌ"): match completed syllables directly and trailing/mixed jamo by choseong
        if (choHay === null) choHay = toChoseong(haystack);
        let matched = false;
        const n = normHay.length, m = tok.length;
        for (let i = 0; i <= n - m; i++) {
          let ok = true;
          for (let j = 0; j < m; j++) {
            const c = tok[j];
            if (c >= 'ㄱ' && c <= 'ㅎ') { if (choHay[i + j] !== c) { ok = false; break; } }
            else if (normHay[i + j] !== c) { ok = false; break; }
          }
          if (ok) { matched = true; break; }
        }
        if (matched) continue;
      }
      return false;
    }
    return true;
  }

  // the same for first letters (ㅅㄹ): -1 they are the whole name, 0 the name starts with them, 0.5 a later word does, 1 they are inside it, 2 not in the name
  function jamoRank(name, q) {
    const at = (s) => { const n = normSearch(s), c = toChoseong(s); return (i) => i + q.length <= n.length && [...q].every((ch, j) => (ch >= 'ㄱ' && ch <= 'ㅎ' ? c : n)[i + j] === ch); };
    const whole = name.replace(/\s*[(（].*$/, '');
    if (normSearch(whole).length === q.length && at(whole)(0)) return -1;
    const fits = at(name);
    if (fits(0)) return 0;
    const words = name.split(/[\s·•.,()\-_/]+/);
    for (let i = 0, p = 0; i < words.length; p += words[i].length, i++) if (p && fits(p)) return 0.5;
    for (let i = 1, n = normSearch(name).length; i < n; i++) if (fits(i)) return 1;
    return 2;
  }
  // how well a search fits a name: 0 the name starts with it, 1 the name holds it, 2 found some other way (a group word, a nickname)
  function searchRank(names, rawQuery) {
    const q = normSearch(String(rawQuery || '').trim());
    if (!q) return 0;
    const list = (Array.isArray(names) ? names : [names]).filter(Boolean).map(String);
    if (/[ㄱ-ㅎ]/.test(q)) return Math.min(2, ...list.map(n => jamoRank(n, q)));
    const ns = list.map(normSearch);
    return ns.some(n => n.startsWith(q)) ? 0 : (ns.some(n => n.includes(q)) ? 1 : 2);
  }

  // is saving switched off in this browser (cookies / site data blocked), as opposed to being full?
  function storageBlocked() {
    try {
      const n = localStorage.length;   // throws where site data is blocked
      if (n > 0) return false;
      localStorage.setItem('aq_probe', '1'); localStorage.removeItem('aq_probe');
      return false;
    } catch (_) { return true; }
  }
  // the message for something that could not be saved: `full` is what to say when there is no room left
  function saveFailText(full, lang) {
    if (!storageBlocked()) return full;
    return ({ en: '⚠️ This browser is blocking saved data, so nothing can be kept. Allow cookies and site data for this site in the browser settings, or leave private mode', ja: '⚠️ ブラウザがデータの保存をブロックしているため保存できません。ブラウザの設定でこのサイトのCookieとサイトデータを許可するか、プライベートモードを解除してください' })[lang]
      || '⚠️ 브라우저가 저장을 막고 있어 보관할 수 없어요. 브라우저 설정에서 이 사이트의 쿠키·사이트 데이터를 허용하거나 시크릿 모드를 꺼 주세요';
  }

  // names and notes never hold a < or > (a backup with one is turned away), but "NO3 <10" must not become "NO3 10": the wide signs stand in
  const noTags = (s) => String(s ?? '').replace(/</g, '＜').replace(/>/g, '＞');

  // how far a wheel event turns a zoom, -1 to 1: one click of a mouse wheel is a whole step, while a trackpad sends many small ones (a pinch comes with ctrlKey).
  // a sideways swipe is 0
  const wheelTurn = (e) => {
    const y = Number(e.deltaY) || 0;
    if (!y || Math.abs(Number(e.deltaX) || 0) > Math.abs(y)) return 0;
    return Math.max(-1, Math.min(1, y * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? 400 : 1) / (e.ctrlKey ? 12 : 100)));
  };

  Object.assign(SJ, { noTags, wheelTurn, storageBlocked, saveFailText, hexToRgb, mixColor, shade, seededRandom, toChoseong, matchSearch, searchRank });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SJ, hexToRgb, mixColor, shade, seededRandom, toChoseong, matchSearch, searchRank };
  }
})(typeof window !== 'undefined' ? window : globalThis);
