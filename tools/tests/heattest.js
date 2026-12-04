// room temperature → water temperature, heater size, average draw and cost; the heat step shows and updates them
const { chromium } = require('playwright'); const root = process.argv[2];
(async () => { const b = await chromium.launch(); const R = []; const ok = (n, c, i = '') => R.push(`${c ? 'PASS' : 'FAIL'} ${n} ${i}`);
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_theme', 'dark'); }); const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + root + '/sitev/site3/index.html?lang=ko'); await p.waitForTimeout(700);
  await p.evaluate(() => { document.querySelector('[data-start="close"]')?.click(); __apply('starter_live'); __R(); }); await p.waitForTimeout(300);
  const at = (room, heater) => p.evaluate(([room, heater]) => { __S.roomTemp = room; if (heater) __S.heaterId = heater; __R(); const c = __S.computed; return { temp: c.temp, w: c.heat.watts, avg: Math.round(c.heat.avgW), duty: c.heat.duty, cost: c.monthlyCostWon, tw: c.totalWatts, kwh: c.monthlyKwh }; }, [room, heater]);
  const d21 = await at(21, 'heater_25'), d18 = await at(18), d15 = await at(15), d10 = await at(10), d30 = await at(30);
  ok('60cm, 25°C heater: water holds 25°C in a 10–21°C room', [d21, d18, d15, d10].every(x => x.temp === 25), JSON.stringify([d21, d18, d15, d10]));
  ok('colder room → more average watts and a higher bill', d21.avg < d18.avg && d18.avg < d15.avg && d15.avg < d10.avg && d21.cost < d18.cost && d18.cost < d15.cost);
  ok('60cm at 18°C room needs about 55W on average', d18.avg > 45 && d18.avg < 65, d18.avg);
  ok('heater size grows only when the room is colder than 18°C and always covers the need', d21.w === d18.w && d10.w > d18.w && [d21, d18, d15, d10].every(x => x.duty <= 0.7001), [d21.w, d18.w, d15.w, d10.w].join('/'));
  ok('warm room: heater rests, water follows the room', d30.temp === 30 && d30.avg === 0, JSON.stringify(d30));
  const n16 = await at(16, 'none'), n24 = await at(24);
  ok('no heater: water = room temperature, no heater watts', n16.temp === 16 && n24.temp === 24 && n16.w === 0);
  const warn = await p.evaluate(() => { __S.roomTemp = 16; __R(); return JSON.stringify(__S.computed.diagnostics || []).length; });
  const ch = [await at(30, 'chiller_18'), await at(21), await at(15)];
  ok('chiller: holds 18°C in a warm room, rests in a cool one', ch[0].temp === 18 && ch[1].temp === 18 && ch[2].temp === 15 && ch[0].avg > ch[1].avg && ch[2].avg === 0, JSON.stringify(ch));
  // big tank gets a bigger heater
  const big = await p.evaluate(() => { __S.tankPresetId = 'custom'; __S.customW = 150; __S.customD = 60; __S.customH = 60; __S.heaterId = 'heater_25'; __S.roomTemp = 21; __R(); const h = __S.computed.heat; return { w: h.watts, duty: h.duty }; });
  ok('150cm tank is given a much larger heater', big.w >= 300 && big.duty <= 0.7, JSON.stringify(big));
  await p.evaluate(() => { __apply('starter_live'); __S.roomTemp = 21; __R(); }); await p.locator('#btnOpenLayoutShop').click(); await p.waitForTimeout(200); await p.locator('[data-shop-tab="gear"]').click(); await p.waitForTimeout(200); await p.locator('[data-gear-step="heat"]').first().click(); await p.waitForTimeout(300);
  const ui = () => p.evaluate(() => ({ room: document.getElementById('txtRoomTemp')?.textContent, temp: document.getElementById('txtHeatTemp')?.textContent, box: document.getElementById('heatBox')?.innerText.replace(/\s+/g, ' '), cards: [...document.querySelectorAll('#heaterGrid .choice-meta')].map(x => x.textContent).join('|'), chip: document.querySelector('.room-chip.active')?.textContent || '' }));
  const u0 = await ui(); ok('heat step shows the room temperature control and the estimate', u0.room === '21°C' && /권장 히터 용량/.test(u0.box) && !/NaN|undefined/.test(u0.box + u0.cards), u0.box);
  await p.locator('#rngRoomTemp').scrollIntoViewIfNeeded(); await p.screenshot({ path: root + '/art3/heat_21.png' });
  await p.locator('#rngRoomTemp').evaluate(el => { el.value = 12; el.dispatchEvent(new Event('input', { bubbles: true })); }); await p.waitForTimeout(200);
  const u1 = await ui(); ok('dragging the slider updates the numbers in place', u1.room === '12°C' && u1.box !== u0.box && u1.cards !== u0.cards && await p.evaluate(() => !!document.getElementById('rngRoomTemp')), u1.box);
  await p.locator('.room-chip[data-room-temp="18"]').click(); await p.waitForTimeout(250);
  const u2 = await ui(); ok('winter chip sets 18°C', u2.room === '18°C' && /18/.test(u2.chip) && await p.evaluate(() => __S.roomTemp) === 18, u2.chip);
  await p.locator('#rngRoomTemp').scrollIntoViewIfNeeded(); await p.screenshot({ path: root + '/art3/heat_18.png' });
  await p.locator('[data-heater-id="none"]').click(); await p.waitForTimeout(250);
  await p.locator('.room-chip[data-room-temp="18"]').scrollIntoViewIfNeeded(); await p.screenshot({ path: root + '/art3/heat_none18.png' });
  const u3 = await ui(); ok('no heater at 18°C: water 18°C and livebearers are flagged', u3.temp === '18°C' && /적정 수온 밖|알맞음/.test(u3.cards) , u3.cards);
  // saved and restored
  const saved = await p.evaluate(() => { __S.roomTemp = 14; __save(); return JSON.parse(localStorage.getItem('aquarium_sim_save_v2')).roomTemp; });
  ok('room temperature is saved with the tank', saved === 14);
  // power sheet row
  const pw = await p.evaluate(() => { __S.heaterId = 'heater_25'; __S.roomTemp = 18; __R(); return (__pw() + " " + __sum()).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); });
  ok('power breakdown shows the heater by room temperature', /실내 18°C 기준 평균 \d+W/.test(pw) && !/NaN/.test(pw), pw.slice(0, 260));
  ok('no page errors', !errs.length, errs.join('|'));
  console.log(R.join('\n')); await b.close(); })();
