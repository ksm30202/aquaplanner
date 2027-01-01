#!/usr/bin/env node
// Synchronizes and verifies:
//   1) Shared HTML shell across index.html, en/index.html, and ja/index.html
//   2) Cache-busting query strings (?v=<version.json>) on all app/*.css and app/**/*.js links
//      (both in app shells and in content pages referencing app/page.css & app/page.js)
//   3) Version consistency across version.json, package.json, app/error-guard.js, and .app-ver
//
// Usage:
//   node tools/sync_app_shells.mjs --check   (default; exits 1 on drift or missing assets)
//   node tools/sync_app_shells.mjs --sync    (updates version stamps and syncs en/ja shells)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ADS_MARKER = '  <!-- ===================== Google AdSense 설정 =====================';
const INTRO_START = '      <section id="homeIntro" class="home-intro" aria-labelledby="homeIntroTitle">';
const INTRO_END = '      </section>';

const NAV_LOCALIZATION = {
  en: [
    ['<span id="txtBrandName">수조다</span>', '<span id="txtBrandName">Sujoda</span>'],
    ['<span id="txtBrandTitle" class="sr-only">어항·수조 시뮬레이터 – 레이아웃과 물고기 궁합 미리보기</span>', '<span id="txtBrandTitle" class="sr-only">Aquarium Simulator &amp; Tank Planner – Layout and Fish Compatibility</span>'],
    ['<span id="txtBrandMeaning">어항 시뮬레이터</span>', '<span id="txtBrandMeaning">aquarium simulator</span>'],
    ['<span id="txtBrandMeaning2" class="bm-more"> · 수조를 다 담다</span>', '<span id="txtBrandMeaning2" class="bm-more"> · all-in-one tank</span>'],
    ['<div id="txtBrandSub" class="brand-sub">실사·3D 어항 레이아웃 · 여과기별 입출수구 수류 도식화 · 226종 생물 · 질소 사이클 & 이끼 관리</div>', '<div id="txtBrandSub" class="brand-sub">Photoreal &amp; 3D Layout · Filter Intake/Outflow Flow Blueprint · 226 Species · Nitrogen Cycle &amp; Algae</div>'],
    ['<span id="txtFooter">어항 시뮬레이터</span>', '<span id="txtFooter">Aquarium simulator</span>'],
    ['<div id="txtCopy" class="app-footer-note">© 2026–2027 수조다</div>', '<div id="txtCopy" class="app-footer-note">© 2026–2027 Sujoda</div>'],
    ['생물·장비·전기세 수치와 법 규정 안내는 참고용이며 실제와 다를 수 있어요 · 제품명은 비교용으로만 쓰였고 제조사와 무관합니다 · 저장한 세팅은 이 브라우저에만 보관돼요', 'Species, equipment, power-cost and legal notes are for reference only and may differ from reality · Product names are used for comparison only, no affiliation with manufacturers · Saved setups stay in this browser only'],
    ['<a id="lnkHdrGuide" class="btn btn-sm hdr-link" href="guide.html">📖 생물·수초 도감</a>', '<a id="lnkHdrGuide" class="btn btn-sm hdr-link" href="en/guide.html">📖 Species &amp; Plant Guide</a>'],
    ['<a id="lnkHdrArticles" class="btn btn-sm hdr-link" href="articles.html">📚 어항 가이드</a>', '<a id="lnkHdrArticles" class="btn btn-sm hdr-link" href="en/articles.html">📚 Aquarium Guides</a>'],
    ['<a id="lnkHdrAbout" class="btn btn-sm hdr-link" href="about.html">ℹ️ 소개·문의</a>', '<a id="lnkHdrAbout" class="btn btn-sm hdr-link" href="en/about.html">ℹ️ About &amp; Contact</a>'],
    ['<a id="lnkGuide" href="guide.html">생물·수초 도감</a>', '<a id="lnkGuide" href="en/guide.html">Species &amp; Plant Guide</a>'],
    ['<a id="lnkArticles" href="articles.html">어항 가이드</a>', '<a id="lnkArticles" href="en/articles.html">Aquarium Guides</a>'],
    ['<a id="lnkAbout" href="about.html">소개·문의</a>', '<a id="lnkAbout" href="en/about.html">About &amp; Contact</a>'],
    ['<a id="lnkPrivacy" href="privacy.html">개인정보처리방침</a>', '<a id="lnkPrivacy" href="en/privacy.html">Privacy Policy</a>'],
    ['<a id="lnkTerms" href="terms.html">이용약관</a>', '<a id="lnkTerms" href="en/terms.html">Terms of Use</a>'],
    ['<span id="detailModalTitle">상세 정보</span>', '<span id="detailModalTitle">Details</span>'],
    ['<span id="photoGuideTitle">📷 사진으로 레이아웃 만들기</span>', '<span id="photoGuideTitle">📷 Build a layout from a photo</span>'],
    ['<span id="cropTitle">📐 사진에서 수조 영역 지정</span>', '<span id="cropTitle">📐 Mark the tank in the photo</span>'],
    ['<span id="presetTitle">🎯 경험별 추천 세팅</span>', '<span id="presetTitle">🎯 Recommended setups</span>'],
    ['<span id="findTitle">🎣 채집한 물고기 찾기</span>', '<span id="findTitle">🎣 Native Fish Finder · Field Log · Guide</span>'],
    ['<span id="txtSlotsTitle">🐠 내 어항 슬롯</span>', '<span id="txtSlotsTitle">🐠 My Tank Slots</span>'],
    ['<span id="txtListTitle">🛒 준비물 목록</span>', '<span id="txtListTitle">🛒 What this tank needs</span>'],
    ['<span id="txtShareTitle">🔗 세팅 공유</span>', '<span id="txtShareTitle">🔗 Share this setup</span>'],
    ['<span id="txtToolsTitle">🧰 실전 물생활 계산기 · 합사 추천 · 응급 진단</span>', '<span id="txtToolsTitle">🧰 Fishkeeper Toolkit · Tankmates · Acclimation · Guides</span>'],
  ],
  ja: [
    ['<span id="txtBrandName">수조다</span>', '<span id="txtBrandName">Sujoda</span>'],
    ['<span id="txtBrandTitle" class="sr-only">어항·수조 시뮬레이터 – 레이아웃과 물고기 궁합 미리보기</span>', '<span id="txtBrandTitle" class="sr-only">水槽シミュレーター – レイアウトと魚の相性チェック</span>'],
    ['<span id="txtBrandMeaning">어항 시뮬레이터</span>', '<span id="txtBrandMeaning">水槽シミュレーター</span>'],
    ['<span id="txtBrandMeaning2" class="bm-more"> · 수조를 다 담다</span>', '<span id="txtBrandMeaning2" class="bm-more"> · 水槽をまるごと</span>'],
    ['<div id="txtBrandSub" class="brand-sub">실사·3D 어항 레이아웃 · 여과기별 입출수구 수류 도식화 · 226종 생물 · 질소 사이클 & 이끼 관리</div>', '<div id="txtBrandSub" class="brand-sub">実写・3D水槽レイアウト・ろ過器入排水水流図・226種生体・窒素サイクル＆コケ管理</div>'],
    ['<span id="txtFooter">어항 시뮬레이터</span>', '<span id="txtFooter">水槽シミュレーター</span>'],
    ['<div id="txtCopy" class="app-footer-note">© 2026–2027 수조다</div>', '<div id="txtCopy" class="app-footer-note">© 2026–2027 Sujoda</div>'],
    ['생물·장비·전기세 수치와 법 규정 안내는 참고용이며 실제와 다를 수 있어요 · 제품명은 비교용으로만 쓰였고 제조사와 무관합니다 · 저장한 세팅은 이 브라우저에만 보관돼요', '生体・機材・電気代の数値や法規の案内は参考用で、実際と異なる場合があります・製品名は比較目的のみでメーカーとは無関係です・保存した設定はこのブラウザにのみ保存されます'],
    ['<a id="lnkHdrGuide" class="btn btn-sm hdr-link" href="guide.html">📖 생물·수초 도감</a>', '<a id="lnkHdrGuide" class="btn btn-sm hdr-link" href="ja/guide.html">📖 生体・水草図鑑</a>'],
    ['<a id="lnkHdrArticles" class="btn btn-sm hdr-link" href="articles.html">📚 어항 가이드</a>', '<a id="lnkHdrArticles" class="btn btn-sm hdr-link" href="ja/articles.html">📚 水槽ガイド</a>'],
    ['<a id="lnkHdrAbout" class="btn btn-sm hdr-link" href="about.html">ℹ️ 소개·문의</a>', '<a id="lnkHdrAbout" class="btn btn-sm hdr-link" href="ja/about.html">ℹ️ 紹介・お問い合わせ</a>'],
    ['<a id="lnkGuide" href="guide.html">생물·수초 도감</a>', '<a id="lnkGuide" href="ja/guide.html">生体・水草図鑑</a>'],
    ['<a id="lnkArticles" href="articles.html">어항 가이드</a>', '<a id="lnkArticles" href="ja/articles.html">水槽ガイド</a>'],
    ['<a id="lnkAbout" href="about.html">소개·문의</a>', '<a id="lnkAbout" href="ja/about.html">紹介・お問い合わせ</a>'],
    ['<a id="lnkPrivacy" href="privacy.html">개인정보처리방침</a>', '<a id="lnkPrivacy" href="ja/privacy.html">プライバシーポリシー</a>'],
    ['<a id="lnkTerms" href="terms.html">이용약관</a>', '<a id="lnkTerms" href="ja/terms.html">利用規約</a>'],
    ['<span id="detailModalTitle">상세 정보</span>', '<span id="detailModalTitle">詳細情報</span>'],
    ['<span id="photoGuideTitle">📷 사진으로 레이아웃 만들기</span>', '<span id="photoGuideTitle">📷 写真からレイアウトを作る</span>'],
    ['<span id="cropTitle">📐 사진에서 수조 영역 지정</span>', '<span id="cropTitle">📐 写真の水槽範囲を指定</span>'],
    ['<span id="presetTitle">🎯 경험별 추천 세팅</span>', '<span id="presetTitle">🎯 経験別おすすめセット</span>'],
    ['<span id="findTitle">🎣 채집한 물고기 찾기</span>', '<span id="findTitle">🎣 韓国淡水魚 採集・同定・図鑑</span>'],
    ['<span id="txtSlotsTitle">🐠 내 어항 슬롯</span>', '<span id="txtSlotsTitle">🐠 マイ水槽スロット</span>'],
    ['<span id="txtListTitle">🛒 준비물 목록</span>', '<span id="txtListTitle">🛒 この水槽に必要なもの</span>'],
    ['<span id="txtShareTitle">🔗 세팅 공유</span>', '<span id="txtShareTitle">🔗 設定を共有</span>'],
    ['<span id="txtToolsTitle">🧰 실전 물생활 계산기 · 합사 추천 · 응급 진단</span>', '<span id="txtToolsTitle">🧰 アクアリウム計算機・混泳・水合わせ・緊急診断</span>'],
  ],
};

function localizeSharedMarkup(text, lang) {
  let out = text;
  for (const [from, to] of (NAV_LOCALIZATION[lang] || [])) {
    out = out.replace(from, to);
  }
  return out;
}

function stampAssetVersions(html, ver) {
  return html
    .replace(/(href="app\/[^"?]+)(?:\?v=[^"]*)?"/g, `$1?v=${ver}"`)
    .replace(/(src="app\/[^"?]+)(?:\?v=[^"]*)?"/g, `$1?v=${ver}"`)
    .replace(/(<span class="app-ver">v)[^<]+(<\/span>)/, `$1${ver}$2`);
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

function checkAssetsAndVersion(koHtml, ver) {
  const errors = [];
  for (const m of koHtml.matchAll(/<link\s+rel="stylesheet"\s+href="([^"]+)"/g)) {
    const raw = m[1];
    const rel = raw.split('?')[0];
    if (!/^https?:\/\//.test(rel) && !fs.existsSync(path.join(ROOT, rel))) {
      errors.push(`Missing stylesheet: ${rel}`);
    }
    if (rel.startsWith('app/') && raw !== `${rel}?v=${ver}`) {
      errors.push(`Stylesheet cache-bust mismatch: ${raw} (expected ${rel}?v=${ver})`);
    }
  }
  for (const m of koHtml.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)) {
    const raw = m[1];
    const rel = raw.split('?')[0];
    if (!/^https?:\/\//.test(rel) && !fs.existsSync(path.join(ROOT, rel))) {
      errors.push(`Missing script: ${rel}`);
    }
    if (rel.startsWith('app/') && raw !== `${rel}?v=${ver}`) {
      errors.push(`Script cache-bust mismatch: ${raw} (expected ${rel}?v=${ver})`);
    }
  }
  const guardPath = path.join(ROOT, 'app/error-guard.js');
  if (!fs.existsSync(guardPath)) {
    errors.push('Missing app/error-guard.js');
  } else {
    const guard = fs.readFileSync(guardPath, 'utf8');
    const vm = guard.match(/window\.APP_VERSION\s*=\s*'([^']+)'/);
    if (!vm) errors.push('APP_VERSION not found in app/error-guard.js');
    else if (vm[1] !== ver) {
      errors.push(`Version mismatch: version.json=${ver} vs app/error-guard.js=${vm[1]}`);
    }
  }
  const pkgVer = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version;
  if (pkgVer !== ver) errors.push(`Version mismatch: version.json=${ver} vs package.json=${pkgVer}`);
  const appVerMatch = koHtml.match(/<span class="app-ver">v([^<]+)<\/span>/);
  if (!appVerMatch || appVerMatch[1] !== ver) {
    errors.push(`Version mismatch in index.html .app-ver: ${appVerMatch?.[1]} vs ${ver}`);
  }
  return errors;
}

function syncOrCheckContentPageVersions(mode, ver, errors) {
  let updated = 0, checked = 0;
  for (const dir of ['', 'en', 'ja']) {
    const fullDir = path.join(ROOT, dir);
    for (const f of fs.readdirSync(fullDir)) {
      if (!f.endsWith('.html') || f === 'index.html' || f === '404.html' || f.startsWith('google')) continue;
      const p = path.join(fullDir, f);
      const cur = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
      if (!cur.includes('app/page.css') && !cur.includes('app/page.js')) continue;
      checked++;
      const next = cur
        .replace(/(href="(?:\.\.\/)?app\/page\.css)(?:\?v=[^"]*)?"/g, `$1?v=${ver}"`)
        .replace(/(src="(?:\.\.\/)?app\/page\.js)(?:\?v=[^"]*)?"/g, `$1?v=${ver}"`)
        .replace(/(src="(?:\.\.\/)?app\/data\/guide-real-map\.js)(?:\?v=[^"]*)?"/g, `$1?v=${ver}"`);
      if (next !== cur) {
        if (mode === 'sync') {
          fs.writeFileSync(p, next, 'utf8');
          updated++;
        } else {
          errors.push(`${dir ? dir + '/' : ''}${f}: app/page.{css,js} cache-bust version out of sync (expected ?v=${ver})`);
        }
      }
    }
  }
  if (mode === 'sync' && updated) console.log(`STAMPED ?v=${ver} on ${updated}/${checked} content pages`);
}

const mode = process.argv.includes('--sync') ? 'sync' : 'check';
const ver = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')).v;
const koPath = path.join(ROOT, 'index.html');
let koHtml = fs.readFileSync(koPath, 'utf8').replace(/\r\n/g, '\n');

if (mode === 'sync') {
  const stampedKo = stampAssetVersions(koHtml, ver);
  if (stampedKo !== koHtml) {
    fs.writeFileSync(koPath, stampedKo, 'utf8');
    koHtml = stampedKo;
    console.log(`STAMPED index.html with ?v=${ver}`);
  }
  const guardPath = path.join(ROOT, 'app/error-guard.js');
  const guard = fs.readFileSync(guardPath, 'utf8').replace(/\r\n/g, '\n');
  const nextGuard = guard.replace(/window\.APP_VERSION\s*=\s*'[^']+'/, `window.APP_VERSION = '${ver}'`);
  if (nextGuard !== guard) fs.writeFileSync(guardPath, nextGuard, 'utf8');
}

const koParts = splitShell(koHtml, 'index.html');
const targets = [
  { lang: 'en', rel: 'en/index.html' },
  { lang: 'ja', rel: 'ja/index.html' },
];

const errors = checkAssetsAndVersion(koHtml, ver);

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

syncOrCheckContentPageVersions(mode, ver, errors);

if (errors.length) {
  console.error('\nShell check failed:');
  for (const e of errors) console.error('  -', e);
  process.exit(1);
}
console.log(`Shell ${mode} passed (v${ver}, index.html: ${koHtml.length} bytes).`);
