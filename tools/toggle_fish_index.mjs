#!/usr/bin/env node
// Toggle search indexing & AdSense on fish-*.html (36 species × ko/en/ja = 108 pages)
// and keep sitemap.xml cleanly synchronized.
//
// Usage:
//   node tools/toggle_fish_index.mjs --noindex   (exclude fish-*.html during AdSense review)
//   node tools/toggle_fish_index.mjs --index     (re-include fish-*.html after approval/expansion)
//   node tools/toggle_fish_index.mjs --status    (report current state)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB_ID = 'ca-pub-5927461367586003';
const NOINDEX_TAG = '  <meta name="robots" content="noindex, follow" />\n';
const ADS_SCRIPT = `  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${PUB_ID}" crossorigin="anonymous"></script>\n`;
const TODAY = '2026-12-19';

function listFishFiles() {
  const out = [];
  for (const dir of ['', 'en', 'ja']) {
    const full = path.join(ROOT, dir);
    for (const f of fs.readdirSync(full).sort()) {
      if (f.startsWith('fish-') && f.endsWith('.html')) {
        out.push(dir ? `${dir}/${f}` : f);
      }
    }
  }
  return out;
}

function listIndexedBaseNames(includeFish) {
  const baseOrder = [
    '', // index
    'guide.html',
    'articles.html',
  ];
  const rootFiles = fs.readdirSync(ROOT).sort();
  for (const f of rootFiles) {
    if (f.startsWith('article-') && f.endsWith('.html')) baseOrder.push(f);
  }
  if (includeFish) {
    for (const f of rootFiles) {
      if (f.startsWith('fish-') && f.endsWith('.html')) baseOrder.push(f);
    }
  }
  for (const f of ['about.html', 'privacy.html', 'terms.html']) {
    baseOrder.push(f);
  }
  return baseOrder;
}

function buildSitemapXml(includeFish) {
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ];
  const bases = listIndexedBaseNames(includeFish);
  for (const base of bases) {
    const koUrl = `https://sujoda.kr/${base}`;
    const enUrl = `https://sujoda.kr/en/${base}`;
    const jaUrl = `https://sujoda.kr/ja/${base}`;
    const xdef = base === '' ? `<xhtml:link rel="alternate" hreflang="x-default" href="${koUrl}"/>` : '';
    const alts = `<xhtml:link rel="alternate" hreflang="ko" href="${koUrl}"/><xhtml:link rel="alternate" hreflang="en" href="${enUrl}"/><xhtml:link rel="alternate" hreflang="ja" href="${jaUrl}"/>${xdef}`;
    for (const loc of [koUrl, enUrl, jaUrl]) {
      lines.push(`  <url><loc>${loc}</loc><lastmod>${TODAY}</lastmod>${alts}</url>`);
    }
  }
  lines.push('</urlset>');
  return lines.join('\n') + '\n';
}

const arg = process.argv[2] || '--status';
const fishFiles = listFishFiles();

if (arg === '--status') {
  let noindexCount = 0;
  for (const rel of fishFiles) {
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    if (/<meta name="robots" content="noindex/i.test(html)) noindexCount++;
  }
  const sm = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  const smFish = (sm.match(/fish-[^<]+/g) || []).length;
  const smTotal = (sm.match(/<url>/g) || []).length;
  console.log(`fish-*.html: ${fishFiles.length} total, ${noindexCount} noindex`);
  console.log(`sitemap.xml: ${smTotal} URLs (${smFish} fish references)`);
  process.exit(0);
}

if (arg !== '--noindex' && arg !== '--index') {
  console.error('Usage: node tools/toggle_fish_index.mjs [--noindex | --index | --status]');
  process.exit(1);
}

const setNoindex = arg === '--noindex';
let touched = 0;

for (const rel of fishFiles) {
  const full = path.join(ROOT, rel);
  let html = fs.readFileSync(full, 'utf8').replace(/\r\n/g, '\n');
  const orig = html;

  if (setNoindex) {
    if (!/<meta name="robots" content="noindex, follow" \/>/.test(html)) {
      html = html.replace('  <meta charset="UTF-8" />\n', '  <meta charset="UTF-8" />\n' + NOINDEX_TAG);
    }
    html = html.replace(ADS_SCRIPT, '');
    html = html.replace(
      /window\.ADSENSE_CLIENT = '[^']*';[^\n]*/,
      "window.ADSENSE_CLIENT = '';   // paused while noindex (restore via tools/toggle_fish_index.mjs --index)"
    );
  } else {
    html = html.replace(NOINDEX_TAG, '');
    html = html.replace(
      /window\.ADSENSE_CLIENT = '[^']*';[^\n]*/,
      `window.ADSENSE_CLIENT = '${PUB_ID}';`
    );
    const headEnd = html.indexOf('</head>');
    if (!html.slice(0, headEnd).includes('adsbygoogle.js?client=')) {
      html = html.replace(
        `  <meta name="google-adsense-account" content="${PUB_ID}" />\n`,
        `  <meta name="google-adsense-account" content="${PUB_ID}" />\n${ADS_SCRIPT}`
      );
    }
  }

  if (html !== orig) {
    fs.writeFileSync(full, html, 'utf8');
    touched++;
  }
}

const smXml = buildSitemapXml(!setNoindex);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), smXml, 'utf8');
const smTotal = (smXml.match(/<url>/g) || []).length;
console.log(`${arg}: updated ${touched}/${fishFiles.length} fish pages; sitemap.xml now has ${smTotal} URLs.`);
