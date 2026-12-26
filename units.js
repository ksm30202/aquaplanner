/* English pages: add US units next to metric ones — 25°C (77°F), 60 × 30 × 36 cm (24 × 12 × 14 in), 57 L (15 gal), 600 L/h (159 GPH).
   Korean and Japanese pages are left alone: both countries use the metric values as written. */
(function () {
  'use strict';
  var SKIP = 'script,style,textarea,input,select,option,code,pre,[data-nounit]';
  // places too small for a second unit keep the metric value only
  var COMPACT = '.fs-chip,.fs-bar,.fs-info,.gc-chip,.gear-step,.kpi-val,.ts-clock,.choice-card .choice-title,.room-chip,.fish-chip,.sz-chip';
  var HINT = /°C|\d\s*cm|\d\s*L\b|\d\s*lit(?:re|er)s?\b|\d\s*kg\b/;
  function isEn() { return (document.documentElement.lang || '').slice(0, 2).toLowerCase() === 'en'; }
  function num(s) { return parseFloat(String(s).replace(/,/g, '')); }
  function r(v) { var a = Math.abs(v); return a >= 10 ? String(Math.round(v)) : String(Math.round(v * 10) / 10); }
  function big(v) { return Math.round(v).toLocaleString('en-US'); }
  var inch = function (cm) { return r(num(cm) / 2.54); };
  var gal = function (l) { var v = num(l) / 3.785; return v >= 1000 ? big(v) : r(v); };
  var degF = function (c) { return String(Math.round(num(c) * 9 / 5 + 32)); };
  var stepF = function (c) { return r(num(c) * 1.8); };   // a difference in degrees, not a reading
  var N = '(\\d+(?:\\.\\d+)?)', NC = '(\\d[\\d,]*(?:\\.\\d+)?)', DASH = '\\s*(?:[~–—-]|to)\\s*', END = '(?![A-Za-z0-9²³/×]|\\s*\\([^)]*(?:°F|\\bin\\b|["″]|\\bgal\\b|\\bGPH\\b|\\blb\\b))';
  var RX = {
    dims: new RegExp(N + '\\s*[×x]\\s*' + N + '(?:\\s*[×x]\\s*' + N + ')?\\s*cm' + END, 'g'),
    tSlash: new RegExp(N + '(?:/' + N + ')+\\s*°C' + END, 'g'),
    tRange: new RegExp('(-?\\d+(?:\\.\\d+)?)' + DASH + N + '\\s*°C' + END, 'g'),
    tOne: new RegExp('(-?\\d+(?:\\.\\d+)?)\\s*°C' + END, 'g'),
    cmSlash: new RegExp(N + '(?:\\s*/\\s*' + N + ')+\\s*cm' + END, 'g'),   // front / middle / back given as one list: every number gets its inches, not only the last
    cmRange: new RegExp(N + DASH + N + '\\s*cm' + END, 'g'),
    cmOne: new RegExp(N + '\\s*cm' + END, 'g'),
    flowRange: new RegExp(NC + DASH + NC + '\\s*L/h(?![A-Za-z0-9]|\\s*\\()', 'g'),
    flow: new RegExp(NC + '\\s*L/h(?![A-Za-z0-9]|\\s*\\()', 'g'),
    litreRange: new RegExp(NC + DASH + NC + '\\s*(?:L|litres?|liters?)' + END, 'g'),
    litre: new RegExp(NC + '\\s*(?:L|litres?|liters?)' + END, 'g'),
    kgRange: new RegExp(NC + DASH + NC + '\\s*kg' + END, 'g'),
    kg: new RegExp(NC + '\\s*kg' + END, 'g')
  };
  var BEFORE = /(?:\bby|±|\+|\u2212|\bwithin|\bevery|\b(?:drop|raise|lower|increase|decrease|reduce|warm|cool|adjust)\s+(?:by\s+)?|\b(?:difference|gap|swing|drop|rise|change|shift)\s+of)\s*(?:about\s*|around\s*|~\s*)?$/i;
  var SIGN_PRE = /(±|\+|\u2212)\s*$/;
  var AFTER = /^\s*(?:lower|higher|colder|warmer|cooler|hotter|difference|gap|swing|drop|rise|change|step|a day|per\b|more\b|less\b|at a time|(?:or more|or less)\s+(?:over|under|above|below|higher|lower|warmer|cooler|colder|hotter)\b)/i;
  function convert(t) {
    if (!HINT.test(t)) return t;
    return t
      .replace(RX.dims, function (m, a, b, c) { return m + ' (' + inch(a) + ' × ' + inch(b) + (c ? ' × ' + inch(c) : '') + ' in)'; })
      .replace(RX.tSlash, function (m) {
        var nums = m.replace(/\s*°C.*$/, '').split('/');
        return m + ' (' + nums.map(degF).join('/') + '°F)';
      })
      .replace(RX.tRange, function (m, a, b, off, all) {
        var pre = all.slice(0, off);
        var d = BEFORE.test(pre) || AFTER.test(all.slice(off + m.length));
        var sg = (SIGN_PRE.exec(pre) || ['', ''])[1];
        return m + ' (' + (d ? sg + stepF(a) + '–' + stepF(b) : degF(a) + '–' + degF(b)) + '°F)';
      })
      .replace(RX.tOne, function (m, a, off, all) {
        var pre = all.slice(0, off);
        var d = BEFORE.test(pre) || AFTER.test(all.slice(off + m.length));
        var sg = (SIGN_PRE.exec(pre) || ['', ''])[1];
        return m + ' (' + (d ? sg + stepF(a) : degF(a)) + '°F)';
      })
      .replace(RX.cmSlash, function (m) { return m + ' (' + m.replace(/\s*cm.*$/, '').split(/\s*\/\s*/).map(inch).join(' / ') + ' in)'; })
      .replace(RX.cmRange, function (m, a, b) { return m + ' (' + inch(a) + '–' + inch(b) + ' in)'; })
      .replace(RX.cmOne, function (m, a) { return m + ' (' + inch(a) + ' in)'; })
      .replace(RX.flowRange, function (m, a, b) { return m + ' (' + big(num(a) / 3.785) + '–' + big(num(b) / 3.785) + ' GPH)'; })
      .replace(RX.flow, function (m, a) { return m + ' (' + big(num(a) / 3.785) + ' GPH)'; })
      .replace(RX.litreRange, function (m, a, b) { return m + ' (' + gal(a) + '–' + gal(b) + ' gal)'; })
      .replace(RX.litre, function (m, a) { return m + ' (' + gal(a) + ' gal)'; })
      .replace(RX.kgRange, function (m, a, b) { return m + ' (' + r(num(a) * 2.2046) + '–' + r(num(b) * 2.2046) + ' lb)'; })
      .replace(RX.kg, function (m, a) { return m + ' (' + r(num(a) * 2.2046) + ' lb)'; });
  }
  function fixText(n) {
    var p = n.parentElement;
    if (!p || !HINT.test(n.nodeValue) || p.closest(SKIP) || p.closest(COMPACT)) return;
    var t = convert(n.nodeValue);
    if (t !== n.nodeValue) { n._sjUnit = [n.nodeValue, t]; n.nodeValue = t; }
  }
  function fix(root) {
    if (!isEn() || !root) return;
    if (root.nodeType === 3) { fixText(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9) return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = w.nextNode())) list.push(n);
    list.forEach(fixText);
  }
  window.sjUnits = { convert: convert, fix: fix };
  function start() {
    fix(document.body);
    if (!('MutationObserver' in window)) return;
    new MutationObserver(function (ms) {
      if (!isEn()) return;
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (m.type === 'characterData') fixText(m.target);
        else for (var j = 0; j < m.addedNodes.length; j++) fix(m.addedNodes[j]);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
    // leaving English: put back any text that was not redrawn in the new language
    function undo() {
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) if (n._sjUnit && n.nodeValue === n._sjUnit[1]) { n.nodeValue = n._sjUnit[0]; n._sjUnit = null; }
    }
    new MutationObserver(function () { if (isEn()) fix(document.body); else undo(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
