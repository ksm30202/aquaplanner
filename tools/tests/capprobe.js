// how many of each beginner fish fit at 100% in each standard tank (beginner preset gear, filter chosen as the best available)
const { chromium } = require('playwright'); const S = process.argv[2];
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 1280, height: 900 } });
  await c.addInitScript(() => { sessionStorage.setItem('aq_intro_seen', '1'); localStorage.setItem('aq_test_firstlook', '1'); });
  const p = await c.newPage(); await p.goto('file://' + S + '/sitec/site3/index.html?lang=ko'); await p.waitForTimeout(1500);
  const r = await p.evaluate(() => { __apply('beginner', true); const out = {}; const sp = (id) => __SP.find(x => x.id === id);
    const names = __SP.filter(x => /네온 테트라|^구피|베타|체리새우|팬더 코리|플래티|제브라|오토싱|허니|엔젤|금붕어|백운산|송사리|카디널|라스보라|몰리|소드테일/.test(x.name.ko)).map(x => [x.id, x.name.ko, x.bioLoad, x.adultCm || x.sizeCm || x.size, x.minL || x.minTankL, x.school || x.minGroup]);
    for (const t of ['cube20', 'nano30', 'tank30', 'cube30h', 'tank45', 'cube45', 'tank60', 'tank60w', 'tank90', 'tank120']) { __S.tankPresetId = t; __S.stockCounts = {}; __R(); const cc = __S.computed;
      out[t] = { gross: +cc.grossL?.toFixed?.(1), net: +cc.netL.toFixed(1), cap: cc.effectiveCapacity, bio: cc.bioCapacity, filt: (__S.selectedFilterIds || []).join(',') }; }
    return { out, names, keys: Object.keys(sp('tr_neon')) }; });
  console.log(JSON.stringify(r.out, null, 0)); console.log(r.keys.join(',')); r.names.forEach(n => console.log(n.join(' | '))); await b.close(); })();
