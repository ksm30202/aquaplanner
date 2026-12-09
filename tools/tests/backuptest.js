// r232: tank backup file — save to a file, open it again (with undo), every preset round-trips, hostile files are refused
const { chromium, devices } = require('playwright'); const fs = require('fs'); const path = require('path');
const S = process.argv[2];
let pass = 0, fail = 0; const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL', m); } };
const sig = () => JSON.stringify({ hs: __S.hardscapeItems.map(i => i.id + i.nx).sort(), pl: __S.plantItems.map(i => i.id + i.nx).sort(), st: __S.stockCounts, tank: __S.tankPresetId, sub: __S.substrateId, day: __S.simDay });
(async () => { const b = await chromium.launch();
  // 1. phone, as shipped: the two buttons sit behind ☰; save a file, empty the tank, open the file, undo
  const c = await b.newContext({ ...devices['Pixel 5'], acceptDownloads: true }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); });
  await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  await p.evaluate(() => { __apply('advanced_wildbetta'); __run && __run(24 * 5); __R(); }); await p.waitForTimeout(500);
  const before = await p.evaluate(`(${sig})()`);
  ok(!(await p.locator('#btnBackupOut').isVisible()), 'phone: the buttons are folded under ☰');
  await p.click('#btnHdrMenu'); await p.waitForTimeout(300);
  ok(await p.locator('#btnBackupOut').isVisible() && await p.locator('#btnBackupIn').isVisible(), 'phone: ☰ shows the backup buttons');
  ok((await p.locator('#btnBackupOut').textContent()).includes('백업 저장'), 'ko label');
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#btnBackupOut')]);
  const file = path.join(S, 'bk_' + dl.suggestedFilename()); await dl.saveAs(file);
  ok(/^sujoda-tank-\d{8}-\d{4}\.json$/.test(dl.suggestedFilename()), 'file name ' + dl.suggestedFilename());
  const j = JSON.parse(fs.readFileSync(file, 'utf8'));
  ok(j.app === 'sujoda' && j.kind === 'tank-backup' && j.format === 1 && /r\d+$/.test(j.appVersion) && j.data && j.data.hardscapeItems.length > 0, 'file contents');
  ok((await p.textContent('#toast')).includes('백업 파일을 저장'), 'saved notice');
  await p.evaluate(() => { document.getElementById('btnResetTank').click(); }); await p.waitForTimeout(400);
  ok((await p.evaluate(() => __S.hardscapeItems.length)) === 0, 'tank emptied');
  await p.setInputFiles('#backupFile', file); await p.waitForTimeout(800);
  const after = await p.evaluate(`(${sig})()`);
  ok(after === before, 'the file brings the same tank back ' + (after === before ? '' : before + ' VS ' + after));
  ok((await p.textContent('#toast')).includes('불러왔어요'), 'loaded notice');
  const saved = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem('aquarium_sim_save_v2')).hardscapeItems.length; } catch (_) { return -1; } });
  ok(saved > 0, 'auto-save keeps the opened tank (' + saved + ')');
  await p.click('#toast .toast-action'); await p.waitForTimeout(500);
  ok((await p.evaluate(() => __S.hardscapeItems.length)) === 0, 'undo goes back to the tank before');
  ok(!(await p.evaluate(() => document.body.classList.contains('hdr-open'))), 'menu closes after opening a file');
  // 2. hostile or broken files change nothing
  await p.evaluate(() => { __apply('beginner'); __R(); }); const keep = await p.evaluate(`(${sig})()`);
  const base = JSON.parse(JSON.stringify(j));
  const bads = {
    'not json': 'hello',
    'another app': JSON.stringify({ ...base, app: 'other' }),
    'markup in an id': JSON.stringify({ ...base, data: { ...base.data, plantItems: [{ uid: 'pl_x', id: '<img src=x onerror=alert(1)>', size: 'M', nx: 0.5, ny: 0.88 }] } }),
    'quote in a value': JSON.stringify({ ...base, data: { ...base.data, substrateId: 'a" onmouseover="x' } }),
    'unknown field': JSON.stringify({ ...base, data: { ...base.data, view: 'x' } }),
    'prototype key': '{"app":"sujoda","kind":"tank-backup","format":1,"data":{"tankPresetId":"' + base.data.tankPresetId + '","__proto__":{"polluted":1}}}',
    'nested prototype key': '{"app":"sujoda","kind":"tank-backup","format":1,"data":{"tankPresetId":"' + base.data.tankPresetId + '","stockCounts":{"__proto__":{"polluted":1}}}}',
    'unknown tank': JSON.stringify({ ...base, data: { ...base.data, tankPresetId: 'nope' } }),
    'infinite number': JSON.stringify({ ...base, data: { ...base.data, simDay: 1 } }).replace('"simDay":1', '"simDay":1e999'),
    'too deep': JSON.stringify({ ...base, data: { ...base.data, wavePump: { a: { b: { c: { d: { e: { f: { g: 1 } } } } } } } } }),
  };
  for (const [name, txt] of Object.entries(bads)) {
    const r = await p.evaluate((txt) => window.__importBackup(txt), txt);
    const now = await p.evaluate(`(${sig})()`), tc = await p.evaluate(() => document.getElementById('toast').className + '|' + document.getElementById('toast').textContent);
    ok(r === false && now === keep && /bad/.test(tc) && tc.includes('백업 파일이 아니거나'), 'refused: ' + name);
  }
  ok(await p.evaluate(() => ({}).polluted === undefined && __S.polluted === undefined), 'nothing reached an object prototype');
  ok(!(await p.evaluate(() => !!document.querySelector('img[src="x"]'))), 'no markup from a file reached the page');
  // a big file is refused before it is read
  const big = path.join(S, 'bk_big.json'); fs.writeFileSync(big, '{"app":"sujoda","pad":"' + 'x'.repeat(2.2 * 1024 * 1024) + '"}');
  await p.setInputFiles('#backupFile', big); await p.waitForTimeout(400);
  ok((await p.evaluate(`(${sig})()`)) === keep && (await p.textContent('#toast')).includes('백업 파일이 아니거나'), 'refused: file over 2 MB');
  ok(errs.length === 0, 'phone: no page errors ' + errs.join(';'));
  await c.close();
  // 3. every preset and scape template, after some days, survives the round trip unchanged
  const c2 = await b.newContext({ viewport: { width: 1300, height: 900 } }); const q = await c2.newPage(); const e2 = []; q.on('pageerror', e => e2.push(e.message));
  await c2.addInitScript(() => sessionStorage.setItem('aq_intro_seen', '1'));
  await q.goto('file://' + S + '/site3/index.html?lang=en'); await q.waitForTimeout(1500);
  const ids = await q.evaluate(() => (window.__PRE || []).map(p => p.id));
  ok(ids.length >= 7, 'presets found ' + ids.length);
  const tpls = ['iwagumi', 'nature', 'dutch', 'triangle', 'concave', 'bonsai', 'jungle', 'stream', 'pond', 'riffle'];
  const rt = await q.evaluate(([ids, tpls]) => {
    const out = [];
    const one = (name) => { const data = JSON.parse(JSON.stringify(window.__bk())), before = JSON.stringify(data);
      const r = window.__importBackup(JSON.stringify({ app: 'sujoda', kind: 'tank-backup', format: 1, data })); out.push([name, r, before === JSON.stringify(window.__bk())]); };
    for (const id of ids) { __apply(id); __run && __run(24 * 3); one('preset ' + id); }
    for (const t of tpls) { __apply('advanced'); __tpl(t); one('template ' + t); }
    return out; }, [ids, tpls]);
  for (const [name, r, same] of rt) ok(r === true && same, 'round trip: ' + name);
  ok((await q.textContent('#btnBackupIn')).includes('Restore'), 'en label');
  await q.goto('file://' + S + '/site3/index.html?lang=ja'); await q.waitForTimeout(1200);
  ok((await q.textContent('#btnBackupOut')).includes('バックアップ'), 'ja label');
  ok(e2.length === 0, 'desktop: no page errors ' + e2.join(';'));
  // 4. tablet: the header has no room, so the footer carries the buttons; wide screens show icons in the header
  for (const [w, inHdr] of [[768, false], [1280, true], [390, 'menu']]) {
    const c3 = await b.newContext({ viewport: { width: w, height: 900 }, acceptDownloads: true }); const r3 = await c3.newPage();
    await c3.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
    await r3.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await r3.waitForTimeout(1300);
    ok((await r3.locator('#btnBackupOut').isVisible()) === (inHdr === true), w + ': header icon ' + (inHdr ? 'shown' : 'hidden'));
    if (inHdr === true) ok((await r3.locator('#btnBackupOut .bk-txt').isVisible()) === false && (await r3.getAttribute('#btnBackupOut', 'title')) === '백업 파일로 저장', w + ': icon only, the name on hover');
    if (inHdr === 'menu') {   // r239: phones — backup lives in ☰, not the footer
      ok(!(await r3.locator('#lnkBackupOut').isVisible()) && !(await r3.locator('#lnkBackupIn').isVisible()), w + ': no footer backup links on a phone');
      await r3.click('#btnHdrMenu'); await r3.waitForTimeout(250);
      ok(await r3.locator('#btnBackupOut').isVisible() && await r3.locator('#btnBackupIn').isVisible(), w + ': ☰ shows both backup buttons');
      const [d3] = await Promise.all([r3.waitForEvent('download'), r3.click('#btnBackupOut')]);
      ok(/^sujoda-tank-/.test(d3.suggestedFilename()), w + ': ☰ backup saves a file');
    } else if (inHdr) {   // r239: wide screens have the header icons, so the footer copy is gone
      ok(!(await r3.locator('#lnkBackupOut').isVisible()) && !(await r3.locator('#lnkBackupIn').isVisible()), w + ': no footer backup links (header has them)');
      const [d3] = await Promise.all([r3.waitForEvent('download'), r3.click('#btnBackupOut')]);
      ok(/^sujoda-tank-/.test(d3.suggestedFilename()), w + ': the header icon saves a file');
    } else {
      await r3.locator('#lnkBackupOut').scrollIntoViewIfNeeded();
      ok(await r3.locator('#lnkBackupOut').isVisible() && (await r3.textContent('#lnkBackupIn')).includes('백업 열기'), w + ': footer links');
      const [d3] = await Promise.all([r3.waitForEvent('download'), r3.click('#lnkBackupOut')]);
      ok(/^sujoda-tank-/.test(d3.suggestedFilename()), w + ': the footer link saves a file');
    }
    await c3.close();
  }
  console.log(`backuptest: ${pass} passed, ${fail} failed`); await b.close(); })();
