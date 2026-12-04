// wait until the tank's layout stops changing (the canvas height animates for ~0.2 s, full screen takes a few frames)
module.exports = async function settle(p, max = 4000) {
  const snap = () => p.evaluate(() => { const c = document.getElementById('aquariumCanvas'), r = c.getBoundingClientRect(); let t = ''; try { const b = __tb(); t = [b.x, b.y, b.w, b.h].map(v => v.toFixed(1)).join(','); } catch (_) {} return [c.width, c.height, c.offsetWidth, c.offsetHeight, r.width.toFixed(1), r.height.toFixed(1), document.body.className, t].join('|'); });
  let last = await snap(), same = 0;
  for (let waited = 0; waited < max; waited += 80) {
    await p.waitForTimeout(80);
    const s = await snap();
    same = s === last ? same + 1 : 0;
    last = s;
    if (same >= 3) return;
  }
};
