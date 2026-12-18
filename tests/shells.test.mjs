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

test('Localized app shells are slim (<60KB) and reference only existing local assets', () => {
  const scripts = getAppScriptOrder();
  assert.ok(scripts.length >= 12, `Expected modular script tags, got ${scripts.length}`);

  for (const rel of ['index.html', 'en/index.html', 'ja/index.html']) {
    const full = path.join(ROOT, rel);
    const html = fs.readFileSync(full, 'utf8');
    assert.ok(html.length < 60_000, `${rel} should be slim (<60KB), got ${html.length} bytes`);
    assert.ok(html.includes('<link rel="stylesheet" href="app/styles.css" />'), `${rel} missing shared app/styles.css link`);
    for (const s of scripts) {
      assert.ok(html.includes(`src="${s}"`), `${rel} missing script ${s}`);
      assert.ok(fs.existsSync(path.join(ROOT, s)), `Missing script file on disk: ${s}`);
    }
  }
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
