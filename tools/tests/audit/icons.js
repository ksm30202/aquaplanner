// app icons from the logo: apple-touch-icon (180, dark rounded tile — iOS does its own rounding, so a full square), favicon PNG 32/48, 192/512 for the manifest
const { chromium } = require('playwright'); const fs = require('fs');
const R = '/home/user/aquaplanner'; const svg = fs.readFileSync(R + '/img/logo.svg', 'utf8');
(async () => { const b = await chromium.launch(); const p = await b.newPage();
  for (const [n, size, bg, pad] of [['apple-touch-icon.png', 180, '#040914', 0.12], ['img/icon-192.png', 192, '#040914', 0.12], ['img/icon-512.png', 512, '#040914', 0.12], ['img/favicon-48.png', 48, 'transparent', 0], ['img/favicon-32.png', 32, 'transparent', 0]]) {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<html><body style="margin:0;background:${bg}"><div style="width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center"><div style="width:${size * (1 - 2 * pad)}px;height:${size * (1 - 2 * pad)}px">${svg.replace('<svg ', '<svg width="100%" height="100%" ')}</div></div></body></html>`);
    await p.screenshot({ path: R + '/' + n, omitBackground: bg === 'transparent' }); }
  await b.close(); })();
