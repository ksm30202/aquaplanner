// app/data/coupang.js — Coupang Partners affiliate links for Korean shopping list.
// Managed via: npm run sync:coupang (reads tools/coupang-worker/coupang_links.csv & coupang_items.csv)
(function (root) {
  'use strict';
  const SJ = root.__SJ = root.__SJ || {};

  const COUPANG_LINKS = {
    note: "이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.",
    cat: {},
    item: {},
  };

  const exported = { COUPANG_LINKS };
  Object.assign(SJ, exported);
  if (typeof module !== 'undefined' && module.exports) module.exports = exported;
})(typeof window !== 'undefined' ? window : globalThis);
