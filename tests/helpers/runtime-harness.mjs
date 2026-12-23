import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

function makeCanvas2DContext() {
  const noop = () => {};
  const grad = { addColorStop: noop };
  return new Proxy({
    canvas: { width: 800, height: 480 },
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    font: '12px sans-serif',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    shadowColor: 'transparent',
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    createLinearGradient: () => grad,
    createRadialGradient: () => grad,
    createPattern: () => ({}),
    measureText: (txt) => ({ width: String(txt || '').length * 7 }),
    getImageData: (_x, _y, w = 1, h = 1) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(1, w * h * 4)) }),
    putImageData: noop,
    save: noop, restore: noop, scale: noop, rotate: noop, translate: noop, transform: noop, setTransform: noop, resetTransform: noop,
    beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop, bezierCurveTo: noop, quadraticCurveTo: noop, arc: noop, arcTo: noop, ellipse: noop, rect: noop, roundRect: noop,
    fill: noop, stroke: noop, clip: noop, clearRect: noop, fillRect: noop, strokeRect: noop, fillText: noop, strokeText: noop, drawImage: noop, setLineDash: noop, getLineDash: () => [],
  }, {
    get(target, prop) {
      return prop in target ? target[prop] : noop;
    }
  });
}

function makeClassList(initial = []) {
  const set = new Set(initial);
  return {
    add: (...cs) => cs.forEach(c => c && set.add(c)),
    remove: (...cs) => cs.forEach(c => set.delete(c)),
    contains: (c) => set.has(c),
    toggle: (c, force) => {
      if (force === undefined) { if (set.has(c)) { set.delete(c); return false; } set.add(c); return true; }
      if (force) set.add(c); else set.delete(c);
      return !!force;
    },
    toString: () => [...set].join(' '),
  };
}

function makeElement(tag = 'div', id = '') {
  const attrs = new Map();
  if (id) attrs.set('id', id);
  const listeners = new Map();
  const el = {
    tagName: tag.toUpperCase(),
    id,
    className: '',
    classList: makeClassList(),
    dataset: {},
    style: new Proxy({ setProperty() {}, removeProperty() {}, getPropertyValue: () => '' }, {
      get(t, p) { return p in t ? t[p] : ''; },
      set(t, p, v) { t[p] = v; return true; },
    }),
    hidden: false,
    disabled: false,
    checked: false,
    value: '',
    textContent: '',
    innerHTML: '',
    title: '',
    width: 800,
    height: 480,
    clientWidth: 800,
    clientHeight: 480,
    offsetWidth: 800,
    offsetHeight: 480,
    scrollWidth: 800,
    scrollHeight: 480,
    scrollTop: 0,
    scrollLeft: 0,
    children: [],
    childNodes: [],
    options: [],
    selectedIndex: 0,
    parentElement: null,
    parentNode: null,
    nextSibling: null,
    getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
    setAttribute: (k, v) => { attrs.set(k, String(v)); if (k === 'lang') el.lang = String(v); },
    removeAttribute: (k) => attrs.delete(k),
    hasAttribute: (k) => attrs.has(k),
    addEventListener: (ev, fn) => { if (!listeners.has(ev)) listeners.set(ev, []); listeners.get(ev).push(fn); },
    removeEventListener: (ev, fn) => { const arr = listeners.get(ev); if (arr) listeners.set(ev, arr.filter(x => x !== fn)); },
    dispatchEvent: (ev) => { if (ev && typeof ev === 'object' && !ev.target) ev.target = el; (listeners.get(ev.type || ev) || []).forEach(fn => fn(ev)); return true; },
    appendChild: (c) => { el.children.push(c); if (c) { c.parentElement = el; c.parentNode = el; } return c; },
    insertBefore: (c) => { el.children.unshift(c); if (c) { c.parentElement = el; c.parentNode = el; } return c; },
    removeChild: (c) => c,
    prepend: (c) => { el.children.unshift(c); },
    remove: () => {},
    focus: () => {},
    blur: () => {},
    click: () => { el.dispatchEvent({ type: 'click', target: el, preventDefault: () => {}, stopPropagation: () => {} }); },
    scrollIntoView: () => {},
    closest: () => null,
    matches: () => false,
    querySelector: () => null,
    querySelectorAll: () => [],
    getBoundingClientRect: () => ({ left: 0, top: 0, right: 800, bottom: 480, width: 800, height: 480, x: 0, y: 0 }),
    getContext: () => makeCanvas2DContext(),
    toDataURL: () => 'data:image/png;base64,AA==',
    toBlob: (cb) => cb && cb(new Blob()),
  };
  return el;
}

export function getAppScriptOrder() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  // (the fish finder is a late script, brought in by ui.js once the page is up: the tests load it in its place among the others)
  return [...html.matchAll(/<script\s+(?:defer\s+src|type="text\/plain" id="lazyFind" data-src)="(app\/[^"?]+)(?:\?[^"]*)?"/g)].map(m => m[1]);
}

export function bootAppInVm({ lang = 'ko', search = '', hash = '', protocol = 'https:', origin = 'https://sujoda.kr', triggerLoad = true } = {}) {
  const html = fs.readFileSync(path.join(ROOT, lang === 'ko' ? 'index.html' : `${lang}/index.html`), 'utf8');
  const byId = new Map();
  for (const m of html.matchAll(/<([a-z0-9-]+)\b[^>]*\bid="([^"]+)"/gi)) {
    byId.set(m[2], makeElement(m[1], m[2]));
  }
  const store = new Map();
  const storage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { store.set(k, String(v)); },
    removeItem: (k) => { store.delete(k); },
    clear: () => { store.clear(); },
  };

  const docEl = makeElement('html');
  docEl.lang = lang;
  if (lang !== 'ko') docEl.setAttribute('data-page-lang', lang);
  const bodyEl = makeElement('body');
  const headEl = makeElement('head');

  const winListeners = new Map();
  const docListeners = new Map();
  const rafQueue = [];

  const locationObj = {
    protocol,
    origin,
    hostname: new URL(origin).hostname,
    pathname: lang === 'ko' ? '/' : `/${lang}/`,
    search,
    hash,
    href: `${origin}${lang === 'ko' ? '/' : `/${lang}/`}${search}${hash}`,
  };

  const bySelector = new Map();
  const documentObj = {
    documentElement: docEl,
    body: bodyEl,
    head: headEl,
    title: '',
    hidden: false,
    visibilityState: 'visible',
    fullscreenElement: null,
    getElementById: (id) => {
      if (!byId.has(id)) byId.set(id, makeElement('div', id));
      return byId.get(id);
    },
    createElement: (tag) => makeElement(tag),
    createTextNode: (t) => ({ nodeType: 3, nodeValue: String(t) }),
    querySelector: (sel) => {
      const idm = sel.match(/^#([A-Za-z0-9_-]+)$/);
      if (idm) return byId.get(idm[1]) || null;
      if (!bySelector.has(sel)) bySelector.set(sel, makeElement('div'));
      return bySelector.get(sel);
    },
    querySelectorAll: () => [],
    addEventListener: (ev, fn) => { if (!docListeners.has(ev)) docListeners.set(ev, []); docListeners.get(ev).push(fn); },
    removeEventListener: () => {},
    exitFullscreen: () => Promise.resolve(),
  };

  const sandbox = {
    console,
    Math, Date, JSON, Array, Object, String, Number, Boolean, RegExp, Error, TypeError, RangeError, Map, Set, WeakMap, WeakSet, Promise, Symbol, Proxy, Reflect,
    Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array, ArrayBuffer, DataView,
    parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent, encodeURI, decodeURI,
    btoa: (s) => Buffer.from(String(s), 'binary').toString('base64'),
    atob: (s) => Buffer.from(String(s), 'base64').toString('binary'),
    URL, URLSearchParams, TextEncoder, TextDecoder, Blob,
    MouseEvent: function MouseEvent(type, opts) { return Object.assign({ type }, opts || {}); },
    setTimeout: (fn) => { return 0; },
    clearTimeout: () => {},
    setInterval: () => 0,
    clearInterval: () => {},
    requestAnimationFrame: (fn) => { rafQueue.push(fn); return rafQueue.length; },
    cancelAnimationFrame: () => {},
    performance: { now: () => 1000 },
    devicePixelRatio: 1,
    innerWidth: 1280,
    innerHeight: 800,
    localStorage: storage,
    sessionStorage: storage,
    location: locationObj,
    history: { replaceState: () => {}, pushState: () => {} },
    navigator: { userAgent: 'SujodaTest/1.0', language: lang, languages: [lang], clipboard: { writeText: () => Promise.resolve() } },
    matchMedia: () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }),
    getComputedStyle: () => new Proxy({}, { get: () => '' }),
    scrollTo: () => {},
    confirm: () => true,
    alert: () => {},
    Image: class { constructor() { this.complete = false; this.naturalWidth = 0; this.naturalHeight = 0; } },
    Path2D: class { moveTo() {} lineTo() {} bezierCurveTo() {} quadraticCurveTo() {} arc() {} ellipse() {} rect() {} roundRect() {} closePath() {} addPath() {} },
    Event: class { constructor(type) { this.type = type; } },
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
    IntersectionObserver: class { observe() {} unobserve() {} disconnect() {} },
    ResizeObserver: class { observe() {} unobserve() {} disconnect() {} },
    MutationObserver: class { observe() {} disconnect() {} },
    document: documentObj,
    addEventListener: (ev, fn) => { if (!winListeners.has(ev)) winListeners.set(ev, []); winListeners.get(ev).push(fn); },
    removeEventListener: () => {},
    dispatchEvent: (ev) => { (winListeners.get(ev.type || ev) || []).forEach(fn => fn(ev)); return true; },
    __sjReveal: () => {},
    sjTrack: () => {},
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;

  const ctx = vm.createContext(sandbox);
  const scripts = getAppScriptOrder();
  for (const rel of scripts) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    new vm.Script(code, { filename: rel }).runInContext(ctx);
  }

  if (triggerLoad) {
    for (const fn of (winListeners.get('load') || [])) fn({ type: 'load' });
  }

  return {
    window: ctx,
    SJ: ctx.__SJ,
    storage,
    rafQueue,
    docListeners,
    errors: ctx.__sjErrLog || [],
    scripts,
  };
}
