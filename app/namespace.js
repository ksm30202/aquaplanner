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

  const CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const SEARCH_ALIASES = {
    '안시': '안시스트루스', '코리': '코리도라스', '나나': '아누비아스', '미크로': '미크로소리움',
    '부세': '부세파란드라', '오토싱': '오토싱클루스', '시클': '시클리드', '우파': '우파루파',
    '빠가': '동자개', '빠가사리': '동자개', 'crs': '크리스탈레드', '몬테': '몬테카를로',
    '쿠바': '쿠바펄', '헤어': '헤어글라스', '카디널': '카디널테트라', '네온': '네온테트라',
    '생이': '체리새우', '비쉬림프': '크리스탈레드'
  };
  function normSearch(s) {
    return String(s || '').toLowerCase().replace(/[\s·•.,()\-_/]+/g, '');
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
      const alias = SEARCH_ALIASES[tok];
      if (alias && normHay.includes(alias)) continue;
      if (/^[ㄱ-ㅎ]+$/.test(tok)) {
        if (choHay === null) choHay = toChoseong(haystack);
        if (choHay.includes(tok)) continue;
      }
      return false;
    }
    return true;
  }

  Object.assign(SJ, { hexToRgb, mixColor, shade, seededRandom, toChoseong, matchSearch });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SJ, hexToRgb, mixColor, shade, seededRandom, toChoseong, matchSearch };
  }
})(typeof window !== 'undefined' ? window : globalThis);
