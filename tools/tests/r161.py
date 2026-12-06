# r161: river prawn + freshwater mussel (bitterlings breed with it), small-tank stocking capacity
import re
SP='__TESTDIR__/'
R='/home/user/aquaplanner/'
s=open(R+'index.html',encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:70],s.count(a)); s=s.replace(a,b)
if "id: 'sh_kr_mussel'" not in s:
    m=re.search(r"        \{ id: 'sh_kr_mud_snail'.*?\},\n",s); assert m
    rows=("        { id: 'sh_kr_river_prawn', cat: 'shrimp', shape: 'crayfish', name: { ko: '징거미새우', en: 'Oriental River Prawn', ja: 'テナガエビ' }, sizeCm: 8.0, bioLoad: 1.6, temp: [8, 28], ph: [6.5, 8.0], flowPref: 'low_med', diet: 'omnivore', schooling: false, color: '#9aa593', finColor: '#5b6b7a' },\n"
          "        { id: 'sh_kr_mussel', cat: 'shrimp', shape: 'snail', name: { ko: '말조개', en: 'Korean Freshwater Mussel', ja: 'イシガイ類（マルチョゲ）' }, sizeCm: 7.0, bioLoad: 0.6, temp: [5, 28], ph: [6.8, 8.0], flowPref: 'low_med', diet: 'herbivore', schooling: false, color: '#4a4233', finColor: '#8a7a52' },\n")
    s=s[:m.end()]+rows+s[m.end():]
    # breeding
    rep("        if (sh === 'bitterling') return { mode: 'none',",
        "        if (id === 'sh_kr_mussel') return { mode: 'none', why: L('유생이 물고기 아가미에 붙어 자라야 해서 어항에서는 늘어나지 않아요', 'its larvae must grow attached to fish gills, so it does not multiply in a tank', '幼生が魚のエラに付いて育つ必要があるため、水槽では増えません') };\n"
        "        if (id === 'sh_kr_river_prawn') return { mode: 'larvae', period: 45, brood: [15, 40], surv: 0.02, cap: 10 };\n"
        "        if (sh === 'bitterling' && (state.stockCounts.sh_kr_mussel || 0) > 0) return { mode: 'mussel', period: 30, brood: [3, 9], surv: 0.5, cap: 25 };\n"
        "        if (sh === 'bitterling') return { mode: 'none',")
    rep("        live: ['새끼를 낳음(난태생)', 'livebearer', '卵胎生'],","        mussel: ['조개 속에 산란', 'lays eggs inside a mussel', '貝の中に産卵'], live: ['새끼를 낳음(난태생)', 'livebearer', '卵胎生'],")
    # the mussel stays on the floor
    rep("const tg = targetFor(pickSurface(env, { floor: 2, wall: 3, rock: 2 }), env, ent, 0.25);","const tg = targetFor(pickSurface(env, ent.sp.id === 'sh_kr_mussel' ? { floor: 1 } : { floor: 2, wall: 3, rock: 2 }), env, ent, ent.sp.id === 'sh_kr_mussel' ? 0.06 : 0.25);")
    rep("              if (stepToward(ent, 0.00028 * Math.max(0.6, act), dt)) {","              if (stepToward(ent, (ent.sp.id === 'sh_kr_mussel' ? 0.00006 : 0.00028) * Math.max(0.6, act), dt)) {")
    # drawing
    rep("        const ext = Math.sin(phase * 0.5) * 0.02 * L;\n        const skin = sp.id === 'sh_apple_snail'",
"""        if (sp.id === 'sh_kr_mussel') {
          // a mussel half sunk in the bed: long oval shell with growth rings, pale foot and two siphons
          const open = 0.5 + 0.5 * Math.sin(phase * 0.35);
          ctx.fillStyle = 'rgba(240, 226, 200, 0.9)';
          ctx.beginPath(); ctx.ellipse(0.3 * L, 0.3 * L, 0.16 * L, 0.05 * L * (0.5 + open), 0.1, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(214, 190, 150, 0.95)';
          ctx.beginPath(); ctx.ellipse(-0.47 * L, 0.02 * L, 0.035 * L, 0.03 * L * (0.6 + open * 0.6), 0, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.ellipse(-0.45 * L, 0.11 * L, 0.03 * L, 0.025 * L * (0.6 + open * 0.6), 0, 0, Math.PI * 2); ctx.fill();
          const g = ctx.createLinearGradient(0, -0.28 * L, 0, 0.34 * L);
          g.addColorStop(0, shade(col, 0.35)); g.addColorStop(0.55, col); g.addColorStop(1, shade(col, -0.4));
          const shell = () => { ctx.beginPath(); ctx.moveTo(-0.46 * L, 0.1 * L); ctx.bezierCurveTo(-0.44 * L, -0.2 * L, 0.02 * L, -0.34 * L, 0.3 * L, -0.2 * L); ctx.bezierCurveTo(0.5 * L, -0.1 * L, 0.52 * L, 0.2 * L, 0.3 * L, 0.3 * L); ctx.bezierCurveTo(0.02 * L, 0.38 * L, -0.4 * L, 0.34 * L, -0.46 * L, 0.1 * L); ctx.closePath(); };
          shell(); ctx.fillStyle = g; ctx.fill();
          ctx.save(); shell(); ctx.clip();
          ctx.strokeStyle = shade(acc, 0.1, 0.55); ctx.lineWidth = Math.max(0.5, L * 0.012);
          for (let k = 1; k <= 5; k++) { ctx.beginPath(); ctx.ellipse(0.16 * L, -0.2 * L, 0.13 * L * k, 0.1 * L * k, 0.12, 0, Math.PI * 2); ctx.stroke(); }
          ctx.fillStyle = shade(acc, 0.45, 0.5); ctx.beginPath(); ctx.ellipse(0.16 * L, -0.2 * L, 0.07 * L, 0.05 * L, 0.12, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          shell(); ctx.strokeStyle = shade(col, -0.6, 0.7); ctx.lineWidth = lw; ctx.stroke();
          return;
        }
        const ext = Math.sin(phase * 0.5) * 0.02 * L;
        const skin = sp.id === 'sh_apple_snail'""")
    # stocking capacity: a small volume is less forgiving and a filter cannot add room without limit
    rep("        const effectiveCapacity = Math.max(8, netL * 0.48 + bioCapacity * 0.55);",
        "        const effectiveCapacity = Math.max(3, stockRoomWater(netL) + Math.min(bioCapacity * 0.55, stockRoomFilterMax(netL)));")
    rep("      function bioNeed(totalLoad, level) {",
        "      // room for animals: water volume (counted less below 40 L, where water swings fast) plus filtration (up to 0.4 per litre)\n"
        "      function stockRoomWater(netL) { return netL * 0.48 * Math.max(0.55, Math.min(1, 0.55 + netL / 90)); }\n"
        "      function stockRoomFilterMax(netL) { return netL * 0.4; }\n"
        "      function bioNeed(totalLoad, level) {")
    rep("        const needBio = Math.max(1, Math.ceil((totalLoad - c.netL * 0.48) / 0.55 - c.bioCapacity));\n",
        "        if (totalLoad - stockRoomWater(c.netL) > stockRoomFilterMax(c.netL) + 0.01) return { level, text: L('이 수조 크기에는 생물이 너무 많아요 — 여과를 늘려도 해결되지 않으니 마릿수를 줄이거나 더 큰 수조가 필요해요', 'Too many animals for this tank size — more filtration will not fix it; keep fewer or use a bigger tank', 'この水槽サイズには生き物が多すぎます — ろ過を増やしても解決しないので、数を減らすか大きな水槽が必要です'), action: null };\n"
        "        const needBio = Math.max(1, Math.ceil((totalLoad - stockRoomWater(c.netL)) / 0.55 - c.bioCapacity));\n")
    rep("        return Math.round((load / Math.max(8, state.computed.effectiveCapacity || 8)) * 100);","        return Math.round((load / Math.max(3, state.computed.effectiveCapacity || 8)) * 100);")
    open(R+'index.html','w',encoding='utf-8').write(s); print('index ok')

src=open(SP+'guide_add3.py',encoding='utf-8').read().split('GROUPS=')[0]
ns={}; exec(src,ns); ns['s']=open(R+'index.html',encoding='utf-8').read()
NOTE={
'sh_kr_river_prawn':[('수컷의 집게다리가 몸길이보다 길게 자라는 토종 민물새우입니다. 밤에 활발하고 사나워서 작은 물고기·새우·바닥 물고기를 잡아먹을 수 있으니 따로 기르거나 크고 빠른 물고기와만 기릅니다.','A native freshwater prawn whose males grow claws longer than the body. Active at night and fierce — it can catch small fish, shrimp and bottom dwellers, so keep it alone or only with large, fast fish.','オスのはさみ脚が体長より長く伸びる在来の淡水エビです。夜に活発で気が荒く、小さな魚やエビ、底の魚を捕まえることがあるため、単独か大きくて素早い魚とだけ飼います。'),('같은 종끼리도 다투므로 돌 틈이나 토관 같은 은신처를 마리 수보다 많이 놓고, 탈피 직후에는 특히 숨을 곳이 필요합니다. 수조를 기어 나오므로 뚜껑을 덮습니다.','It fights its own kind too, so give more caves or pipes than animals; it needs cover most just after moulting. It climbs out, so keep a lid on.','同種でも争うので、石のすき間や土管などの隠れ家を匹数より多く置きます。脱皮直後は特に隠れ場所が必要です。水槽からはい出すのでフタをします。')],
'sh_kr_mussel':[('모래에 몸을 반쯤 묻고 물속의 미세한 먹이를 걸러 먹는 토종 민물조개입니다. 깨끗하게 관리된 어항에서는 먹이가 모자라 서서히 굶기 쉬우니, 오래된 수조에서 기르고 가끔 분말 먹이나 그린워터를 줍니다.','A native freshwater mussel that sits half buried in sand and filters fine food from the water. In a very clean tank it slowly starves, so keep it in a mature tank and offer powdered food or green water now and then.','砂に半分潜り、水中の細かな餌を濾し取って食べる在来の淡水二枚貝です。きれいすぎる水槽では餌が足りず徐々に飢えやすいので、立ち上げから時間のたった水槽で飼い、ときどき粉末の餌やグリーンウォーターを与えます。'),('납자루·각시붕어 같은 납자루류가 이 조개 속에 알을 낳습니다. 시뮬레이터에서도 말조개를 넣으면 납자루류가 번식할 수 있습니다.','Bitterlings lay their eggs inside this mussel. In the simulator too, bitterlings can breed once a mussel is in the tank.','タナゴの仲間はこの貝の中に卵を産みます。シミュレーターでも、この貝を入れるとタナゴ類が繁殖できます。'),('몸을 묻을 수 있게 고운 모래를 5cm 이상 깔아 줍니다. 죽으면 물이 급격히 나빠지니, 껍데기가 벌어진 채 닫히지 않으면 바로 꺼냅니다. 구리 성분 약은 쓰지 않습니다.','Give it at least 5 cm of fine sand to dig into. A dead mussel fouls the water fast — remove it at once if the shell gapes and does not close. Never use copper remedies.','潜れるように細かい砂を5cm以上敷きます。死ぬと水が急に悪くなるので、殻が開いたまま閉じないときはすぐ取り出します。銅を含む薬は使いません。')],
}
ns['NOTE'].update(NOTE); ns['BOTTOM'].update(NOTE); IDS=list(NOTE); n=2
for L,f in [('ko','guide.html'),('en','en/guide.html'),('ja','ja/guide.html')]:
    g=open(R+f,encoding='utf-8').read()
    if 'id="sh_kr_mussel"' in g: print('skip',f); continue
    a=g.find('<article class="card g" id="sh_kr_mud_snail"'); assert a>0
    b=g.find('</article>',a)+len('</article>')
    g=g[:b]+'\n'+'\n'.join(ns['card'](i,L) for i in IDS)+g[b:]
    g,c1=re.subn(r'(data-cat="shrimp">[^<]*<small>)18(</small>)',r'\g<1>20\2',g); g,c2=re.subn(r'(data-cat="all">[^<]*<small>)278(</small>)',r'\g<1>280\2',g)
    assert c1==1 and c2==1
    g=g.replace('194종','196종').replace('194 animals','196 animals').replace('194種','196種'); assert '196' in g
    open(R+f,'w',encoding='utf-8').write(g); print('ok',f,g.count('class="card g"'))
for f in ['about.html','en/about.html','ja/about.html']:
    g=open(R+f,encoding='utf-8').read(); h=g.replace('194종의 수온','196종의 수온').replace('194 species of','196 species of').replace('など194種','など196種')
    assert h!=g,f; open(R+f,'w',encoding='utf-8').write(h)
print('done')
