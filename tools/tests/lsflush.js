// file://: a localStorage write is committed to the shared store a moment later, so a reload right after it can read the old value.
// Wait until a second page (same file:// origin) sees every key exactly as this page has it, then it is safe to reload.
module.exports = async function lsFlush(p) {
  const want = await p.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)])));
  // opened from the page itself, so it inherits the session storage: a test's first-load set-up script (which may reset the saved data) does not run again in it
  const [q] = await Promise.all([p.context().waitForEvent('page'), p.evaluate(u => { window.open(u); }, process.env.LSBLANK || 'file://' + __dirname + '/blank.html')]); await q.waitForLoadState();
  let ok = false;
  for (let i = 0; i < 100 && !ok; i++) { ok = (await q.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().map(k => [k, localStorage.getItem(k)])))) === want; if (!ok) await q.waitForTimeout(50); }
  if (!ok) { const lens = (pg) => pg.evaluate(() => Object.keys(localStorage).sort().map(k => k + ':' + localStorage.getItem(k).length).join(',')); console.log('ERR lsFlush: the saved data never reached the shared store | page has ' + await lens(p) + ' | second page has ' + await lens(q) + ' | wanted ' + JSON.parse(want).map(x => x[0] + ':' + x[1].length).join(',')); } await q.close();
};
