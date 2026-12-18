#!/usr/bin/env node
// Synchronizes and verifies the shared HTML shell across index.html, en/index.html, and ja/index.html.
// Each localized file keeps its own <head> SEO metadata (before the AdSense marker) and its own
// <section id="homeIntro">...</section> block; everything else (shared CSS/JS links, boot cover,
// intro splash, app DOM markup, script loader) stays in sync with root index.html, with static
// header/footer navigation links localized per language so crawlers never cross-link to Korean pages.
//
// Usage:
//   node tools/sync_app_shells.mjs --check   (default; exits 1 on drift or missing assets)
//   node tools/sync_app_shells.mjs --sync    (updates en/index.html and ja/index.html from index.html)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ADS_MARKER = '  <!-- ===================== Google AdSense 설정 =====================';
const INTRO_START = '      <section id="homeIntro" class="home-intro" aria-labelledby="homeIntroTitle">';
const INTRO_END = '      </section>';

const NAV_LOCALIZATION = {
  en: [
    ['<a id="lnkHdrGuide" class="btn btn-sm hdr-link" href="guide.html">📖 생물·수초 도감</a>', '<a id="lnkHdrGuide" class="btn btn-sm hdr-link" href="en/guide.html">📖 Species &amp; Plant Guide</a>'],
    ['<a id="lnkHdrArticles" class="btn btn-sm hdr-link" href="articles.html">📚 어항 가이드</a>', '<a id="lnkHdrArticles" class="btn btn-sm hdr-link" href="en/articles.html">📚 Aquarium Guides</a>'],
    ['<a id="lnkHdrAbout" class="btn btn-sm hdr-link" href="about.html">ℹ️ 소개·문의</a>', '<a id="lnkHdrAbout" class="btn btn-sm hdr-link" href="en/about.html">ℹ️ About &amp; Contact</a>'],
    ['<a id="lnkGuide" href="guide.html">생물·수초 도감</a>', '<a id="lnkGuide" href="en/guide.html">Species &amp; Plant Guide</a>'],
    ['<a id="lnkArticles" href="articles.html">어항 가이드</a>', '<a id="lnkArticles" href="en/articles.html">Aquarium Guides</a>'],
    ['<a id="lnkAbout" href="about.html">소개·문의</a>', '<a id="lnkAbout" href="en/about.html">About &amp; Contact</a>'],
    ['<a id="lnkPrivacy" href="privacy.html">개인정보처리방침</a>', '<a id="lnkPrivacy" href="en/privacy.html">Privacy Policy</a>'],
    ['<a id="lnkTerms" href="terms.html">이용약관</a>', '<a id="lnkTerms" href="en/terms.html">Terms of Use</a>'],
  ],
  ja: [
    ['<a id="lnkHdrGuide" class="btn btn-sm hdr-link" href="guide.html">📖 생물·수초 도감</a>', '<a id="lnkHdrGuide" class="btn btn-sm hdr-link" href="ja/guide.html">📖 生体・水草図鑑</a>'],
    ['<a id="lnkHdrArticles" class="btn btn-sm hdr-link" href="articles.html">📚 어항 가이드</a>', '<a id="lnkHdrArticles" class="btn btn-sm hdr-link" href="ja/articles.html">📚 水槽ガイド</a>'],
    ['<a id="lnkHdrAbout" class="btn btn-sm hdr-link" href="about.html">ℹ️ 소개·문의</a>', '<a id="lnkHdrAbout" class="btn btn-sm hdr-link" href="ja/about.html">ℹ️ 紹介・お問い合わせ</a>'],
    ['<a id="lnkGuide" href="guide.html">생물·수초 도감</a>', '<a id="lnkGuide" href="ja/guide.html">生体・水草図鑑</a>'],
    ['<a id="lnkArticles" href="articles.html">어항 가이드</a>', '<a id="lnkArticles" href="ja/articles.html">水槽ガイド</a>'],
    ['<a id="lnkAbout" href="about.html">소개·문의</a>', '<a id="lnkAbout" href="ja/about.html">紹介・お問い合わせ</a>'],
    ['<a id="lnkPrivacy" href="privacy.html">개인정보처리방침</a>', '<a id="lnkPrivacy" href="ja/privacy.html">プライバシーポリシー</a>'],
    ['<a id="lnkTerms" href="terms.html">이용약관</a>', '<a id="lnkTerms" href="ja/terms.html">利用規約</a>'],
  ],
};

function localizeSharedMarkup(text, lang) {
  let out = text;
  for (const [from, to] of (NAV_LOCALIZATION[lang] || [])) {
    out = out.replace(from, to);
  }
  return out;
}

function splitShell(html, label) {
  const adsIdx = html.indexOf(ADS_MARKER);
  if (adsIdx < 0) throw new Error(`${label}: missing AdSense marker`);
  const introStartIdx = html.indexOf(INTRO_START);
  if (introStartIdx < 0) throw new Error(`${label}: missing #homeIntro start`);
  const introEndIdx = html.indexOf(INTRO_END, introStartIdx);
  if (introEndIdx < 0) throw new Error(`${label}: missing #homeIntro end`);
  const introAfter = introEndIdx + INTRO_END.length;

  return {
    headMeta: html.slice(0, adsIdx),
    sharedMid: html.slice(adsIdx, introStartIdx),
    homeIntro: html.slice(introStartIdx, introAfter),
    sharedTail: html.slice(introAfter),
  };
}

function checkAssetsAndVersion(koHtml) {
  const errors = [];
  for (const m of koHtml.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/g)) {
    const rel = m[1];
    if (!/^https?:\/\//.test(rel) && !fs.existsSync(path.join(ROOT, rel))) {
      errors.push(`Missing stylesheet: ${rel}`);
    }
  }
  for (const m of koHtml.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)) {
    const rel = m[1];
    if (!/^https?:\/\//.test(rel) && !fs.existsSync(path.join(ROOT, rel))) {
      errors.push(`Missing script: ${rel}`);
    }
  }
  const versionJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8'));
  const guardPath = path.join(ROOT, 'app/error-guard.js');
  if (!fs.existsSync(guardPath)) {
    errors.push('Missing app/error-guard.js');
  } else {
    const guard = fs.readFileSync(guardPath, 'utf8');
    const vm = guard.match(/window\.APP_VERSION\s*=\s*'([^']+)'/);
    if (!vm) errors.push('APP_VERSION not found in app/error-guard.js');
    else if (vm[1] !== versionJson.v) {
      errors.push(`Version mismatch: version.json=${versionJson.v} vs app/error-guard.js=${vm[1]}`);
    }
  }
  return errors;
}

const mode = process.argv.includes('--sync') ? 'sync' : 'check';
const koPath = path.join(ROOT, 'index.html');
const koHtml = fs.readFileSync(koPath, 'utf8').replace(/\r\n/g, '\n');
const koParts = splitShell(koHtml, 'index.html');

const targets = [
  { lang: 'en', rel: 'en/index.html' },
  { lang: 'ja', rel: 'ja/index.html' },
];

const errors = checkAssetsAndVersion(koHtml);

for (const { lang, rel } of targets) {
  const fullPath = path.join(ROOT, rel);
  const curHtml = fs.readFileSync(fullPath, 'utf8').replace(/\r\n/g, '\n');
  const parts = splitShell(curHtml, rel);

  if (!parts.headMeta.includes(`<html lang="${lang}" data-page-lang="${lang}">`)) {
    errors.push(`${rel}: missing <html lang="${lang}" data-page-lang="${lang}">`);
  }
  if (!parts.headMeta.includes('<base href="/" />')) {
    errors.push(`${rel}: missing <base href="/" />`);
  }
  if (!parts.headMeta.includes(`https://sujoda.kr/${lang}/`)) {
    errors.push(`${rel}: missing localized canonical/URL https://sujoda.kr/${lang}/`);
  }

  const expected =
    parts.headMeta +
    localizeSharedMarkup(koParts.sharedMid, lang) +
    parts.homeIntro +
    localizeSharedMarkup(koParts.sharedTail, lang);

  if (curHtml !== expected) {
    if (mode === 'sync') {
      fs.writeFileSync(fullPath, expected, 'utf8');
      console.log(`SYNCED ${rel} (${expected.length} bytes)`);
    } else {
      errors.push(`${rel}: out of sync with index.html (run: node tools/sync_app_shells.mjs --sync)`);
    }
  } else {
    console.log(`OK ${rel} (in sync, ${curHtml.length} bytes)`);
  }
}

if (errors.length) {
  console.error('\nShell check failed:');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}
console.log(`Shell ${mode} passed (index.html: ${koHtml.length} bytes).`);
