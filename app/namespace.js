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

  Object.assign(SJ, { hexToRgb, mixColor, shade, seededRandom });

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SJ, hexToRgb, mixColor, shade, seededRandom };
  }
})(typeof window !== 'undefined' ? window : globalThis);
