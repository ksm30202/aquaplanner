// electricity price, currency and the season buttons follow the language (ko: won, en: US dollars, ja: yen)
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const want = { ko: { cur: /[\d,]+원/, not: /\$|円|KRW|ウォン/, note: /1kWh당 155원/, chips: ['18', '22', '28'] }, en: { cur: /\$\d+\.\d\d/, not: /원|円|KRW|ウォン/, note: /\$0\.17\/kWh/, chips: ['20', '22', '26'] }, ja: { cur: /[\d,]+円/, not: /\$|원|KRW|ウォン/, note: /1kWh=31円/, chips: ['16', '22', '28'] } };
  for (const lang of ['ko', 'en', 'ja']) { const w = want[lang];
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
    await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + root + '/sitev/site3/index.html?lang=' + lang); await p.waitForTimeout(700);
    await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter_live'); __S.roomTemp = 18; __R(); }); await p.waitForTimeout(300);
    const s = await p.evaluate(() => ({ kpi: document.getElementById('kpiPower').textContent, pw: __pw().replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), sum: __sum(), kwh: __S.computed.monthlyKwh }));
    ok(`${lang}: summary tile shows its own currency`, w.cur.test(s.kpi) && !w.not.test(s.kpi), s.kpi);
    ok(`${lang}: power breakdown uses its own currency and rate note`, w.cur.test(s.pw) && !w.not.test(s.pw) && w.note.test(s.pw), s.pw.slice(0, 120));
    ok(`${lang}: copied summary uses its own currency and rate note`, w.cur.test(s.sum) && !w.not.test(s.sum.split('\n').filter(l => /kWh|⚡|전기|Electric|電気/.test(l)).join(' ')) && w.note.test(s.sum));
    const rate = { ko: 155, en: 0.17, ja: 31 }[lang], total = Number((s.kpi.match(/[\d,.]+(?=원|円)|(?<=\$)[\d.]+/) || ['0'])[0].replace(/,/g, ''));
    ok(`${lang}: total = monthly kWh × ${rate}`, Math.abs(total - s.kwh * rate) <= Math.max(1, s.kwh * rate * 0.01), `${total} vs ${(s.kwh * rate).toFixed(2)}`);
    await p.locator('#btnOpenLayoutShop').click(); await p.waitForTimeout(200); await p.locator('[data-shop-tab="gear"]').click(); await p.waitForTimeout(200); await p.locator('[data-gear-step="heat"]').first().click(); await p.waitForTimeout(300);
    const u = await p.evaluate(() => ({ chips: [...document.querySelectorAll('.room-chip')].map(x => x.textContent.trim()), box: document.getElementById('heatBox').innerText.replace(/\s+/g, ' ') }));
    ok(`${lang}: season buttons ${w.chips.join('/')}°C`, u.chips.length === 3 && u.chips.every((t, i) => t.includes(w.chips[i] + '°C')) && (lang === 'en') === u.chips.every(t => /°F/.test(t)), JSON.stringify(u.chips));
    ok(`${lang}: heat estimate shows its own currency`, w.cur.test(u.box) && !w.not.test(u.box) && !/NaN|undefined/.test(u.box), u.box.slice(0, 160));
    await p.locator('.room-chip').first().scrollIntoViewIfNeeded(); await p.screenshot({ path: root + '/art3/heat_' + lang + '.png' });
    ok(`${lang}: no page errors`, !errs.length, errs.join('|')); await c.close(); }
  console.log(R.join('\n')); await b.close(); })();
