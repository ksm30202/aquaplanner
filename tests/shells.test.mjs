import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, bootAppInVm, getAppScriptOrder } from './helpers/runtime-harness.mjs';

test('tools/sync_app_shells.mjs --check passes across ko/en/ja', () => {
  const out = execFileSync(process.execPath, [path.join(ROOT, 'tools/sync_app_shells.mjs'), '--check'], { encoding: 'utf8' });
  assert.match(out, /Shell check passed/);
});

test('Localized app shells are slim (<60KB), version-stamped, and reference only existing local assets', () => {
  const ver = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')).v;
  const scripts = getAppScriptOrder();
  assert.ok(scripts.length >= 12, `Expected modular script tags, got ${scripts.length}`);

  for (const rel of ['index.html', 'en/index.html', 'ja/index.html']) {
    const full = path.join(ROOT, rel);
    const html = fs.readFileSync(full, 'utf8');
    assert.ok(html.length < 60_000, `${rel} should be slim (<60KB), got ${html.length} bytes`);
    assert.ok(html.includes(`<link rel="stylesheet" href="app/styles.css?v=${ver}" />`), `${rel} missing versioned app/styles.css link`);
    for (const s of scripts) {
      assert.ok(html.includes(`src="${s}?v=${ver}"`), `${rel} missing versioned script ${s}?v=${ver}`);
      assert.ok(fs.existsSync(path.join(ROOT, s)), `Missing script file on disk: ${s}`);
    }
  }
});

test('All 195 content pages use shared versioned app/page.css & app/page.js and page.js has valid syntax', async () => {
  const vm = await import('node:vm');
  const pageJs = fs.readFileSync(path.join(ROOT, 'app/page.js'), 'utf8');
  new vm.Script(pageJs, { filename: 'app/page.js' });
  assert.ok(fs.existsSync(path.join(ROOT, 'app/page.css')));
  const ver = JSON.parse(fs.readFileSync(path.join(ROOT, 'version.json'), 'utf8')).v;
  let count = 0;
  for (const dir of ['', 'en', 'ja']) {
    const prefix = dir ? '../' : '';
    for (const f of fs.readdirSync(path.join(ROOT, dir))) {
      if (!f.endsWith('.html') || f === 'index.html' || f === '404.html' || f.startsWith('google')) continue;
      count++;
      const html = fs.readFileSync(path.join(ROOT, dir, f), 'utf8');
      assert.ok(html.includes(`href="${prefix}app/page.css?v=${ver}"`), `${dir}/${f} missing shared page.css`);
      assert.ok(html.includes(`src="${prefix}app/page.js?v=${ver}"`), `${dir}/${f} missing shared page.js`);
      assert.ok(!/<style>/i.test(html), `${dir}/${f} should not duplicate inline <style>`);
    }
  }
  assert.equal(count, 195);
});

test('app/error-guard.js classifies first-party app/*.js errors as ours and third-party scripts as foreign', () => {
  const { window } = bootAppInVm({ origin: 'https://sujoda.kr', triggerLoad: false });
  window.__sjErrLog = [];
  window.__sjErr('error', 'boom-app', 'https://sujoda.kr/app/features/ui.js', 42, 7);
  window.__sjErr('error', 'boom-inline', 'https://sujoda.kr/', 10, 1);
  window.__sjErr('error', 'boom-ads', 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js', 1, 1);

  assert.equal(window.__sjErrLog.length, 3);
  assert.equal(window.__sjErrLog[0].foreign, false, 'First-party app/features/ui.js must NOT be classified as foreign');
  assert.equal(window.__sjErrLog[1].foreign, false, 'Inline page script must NOT be classified as foreign');
  assert.equal(window.__sjErrLog[2].foreign, true, 'Third-party AdSense script MUST be classified as foreign');
});

test('Theme and artwork tooling scripts target existing anchors in modular files', () => {
  const css = fs.readFileSync(path.join(ROOT, 'app/styles.css'), 'utf8');
  assert.ok(css.includes('/* ===== LIGHT THEME'), 'app/styles.css missing LIGHT THEME marker for regen_app.py');

  const eco = fs.readFileSync(path.join(ROOT, 'app/engine/ecosystem.js'), 'utf8');
  assert.ok(eco.includes('const ITEM_CM = {'), 'app/engine/ecosystem.js missing ITEM_CM for art_import.py');

  const art = fs.readFileSync(path.join(ROOT, 'app/render/artwork.js'), 'utf8');
  assert.ok(art.includes('const WOOD_ART = {'), 'app/render/artwork.js missing WOOD_ART for art_import.py');
  const start = art.indexOf('const WOOD_ART = {');
  assert.ok(art.indexOf('\n  };', start) > start, 'app/render/artwork.js missing WOOD_ART closing marker for art_import.py');
});

test('AdSense & SEO readiness: bot-safe boot cover, open intro, localized links, standard head script, clean sitemap, rich articles', () => {
  // 1. Index shells (ko/en/ja)
  for (const [lang, rel] of [['ko', 'index.html'], ['en', 'en/index.html'], ['ja', 'ja/index.html']]) {
    const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const head = html.slice(0, html.indexOf('</head>'));
    assert.ok(head.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-'), `${rel} missing static AdSense script in <head>`);
    assert.ok(html.includes('mediapartners|adsbot'), `${rel} boot cover must bypass crawlers/adsbot`);
    assert.ok(html.includes('<details class="intro-more" open>'), `${rel} #homeIntro should be open by default`);
    if (lang !== 'ko') {
      assert.ok(html.includes(`href="${lang}/articles.html"`), `${rel} static nav must link to ${lang}/articles.html`);
      assert.ok(html.includes(`href="${lang}/guide.html"`), `${rel} static nav must link to ${lang}/guide.html`);
      assert.ok(!html.includes('id="lnkArticles" href="articles.html"'), `${rel} footer must not leak Korean articles.html link`);
    }
  }

  // 2. Sitemap URLs exist, are indexed, and carry static AdSense head script
  const sm = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
  const locs = [...sm.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
  assert.equal(locs.length, 87, `Expected 87 high-value URLs in sitemap.xml, got ${locs.length}`);
  for (const url of locs) {
    assert.ok(!url.includes('fish-'), `fish page should be excluded from sitemap during review: ${url}`);
    let rel = url.replace(/^https:\/\/sujoda\.kr\//, '');
    if (rel === '' || rel.endsWith('/')) rel += 'index.html';
    const full = path.join(ROOT, rel);
    assert.ok(fs.existsSync(full), `Sitemap URL missing on disk: ${rel}`);
    const html = fs.readFileSync(full, 'utf8');
    const head = html.slice(0, html.indexOf('</head>'));
    assert.ok(!/meta name="robots" content="noindex/i.test(head), `Sitemap URL must not be noindex: ${rel}`);
    assert.ok(head.includes('adsbygoogle.js?client=ca-pub-'), `Indexed sitemap URL missing static AdSense head script: ${rel}`);
  }

  // 3. All 69 article-*.html pages have real images, related guides, and zero broken ../article|fish links
  let articleCount = 0;
  for (const dir of ['', 'en', 'ja']) {
    const fullDir = path.join(ROOT, dir);
    for (const f of fs.readdirSync(fullDir)) {
      if (!f.startsWith('article-') || !f.endsWith('.html')) continue;
      articleCount++;
      const rel = dir ? `${dir}/${f}` : f;
      const html = fs.readFileSync(path.join(fullDir, f), 'utf8');
      assert.ok(html.includes('class="related-guides"'), `${rel} missing related-guides section`);
      assert.ok(html.includes('<figure class="ph">'), `${rel} missing editorial figure`);
      const main = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i)?.[1] || '';
      for (const m of main.matchAll(/<img\b[^>]*src="([^"]+)"/gi)) {
        const imgPath = path.resolve(fullDir, m[1]);
        assert.ok(fs.existsSync(imgPath), `${rel} references missing image: ${m[1]}`);
      }
      if (dir) {
        const bad = main.match(/href="\.\.\/(?:article|fish)-[^"]+"/g);
        assert.equal(bad, null, `${rel} has broken cross-language links: ${JSON.stringify(bad)}`);
        assert.ok(!html.includes(`href="../index.html?lang=${dir}`), `${rel} should link to canonical index.html, not ../index.html?lang=${dir}`);
      }
    }
  }
  assert.equal(articleCount, 69);
});
