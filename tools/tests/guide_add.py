import re, html
R='/home/user/aquaplanner/'
s=open(R+'index.html',encoding='utf-8').read()
def obj(id_):
    m=re.search(r"\{ id: '"+id_+r"'.*?\},?\n",s); return m.group(0)
def nm(t,key='name'):
    m=re.search(key+r": \{ ko: '([^']*)', en: '([^']*)', ja: '([^']*)' \}",t); return m.groups()
FISH=['kr_lanceolate_bitterling','kr_rosy_bitterling','kr_rhombic_bitterling','kr_slender_gudgeon','kr_striped_gudgeon','kr_dwarf_minnow','kr_false_gudgeon','kr_spined_loach','kr_eight_barbel_loach','kr_muddy_loach','kr_dark_sleeper','kr_torrent_catfish']
PL=['pl_egeria','pl_water_sprite','pl_hydrocotyle_trip','pl_pennywort','pl_heteranthera','pl_ammannia','pl_ludwigia_palustris','pl_hygro_pinnatifida','pl_anubias_petite','pl_pellia','pl_fissidens','pl_flame_moss']
BOTTOM={'kr_false_gudgeon','kr_spined_loach','kr_eight_barbel_loach','kr_muddy_loach','kr_dark_sleeper','kr_torrent_catfish'}
MUSSEL=('번식할 때 민물조개 안에 알을 낳는 납자루류입니다. 수조에서 번식을 보려면 살아 있는 조개를 함께 길러야 합니다.',
        'A bitterling that lays its eggs inside freshwater mussels. To see it breed in a tank, you need to keep live mussels too.',
        '産卵の際に淡水二枚貝の中に卵を産むタナゴの仲間です。水槽で繁殖させるには生きた二枚貝を一緒に飼う必要があります。')
NOTE={
'kr_lanceolate_bitterling':[MUSSEL,('번식기 수컷은 지느러미와 몸이 붉은빛 혼인색을 띱니다.','Breeding males take on reddish nuptial colors on the body and fins.','繁殖期のオスは体やヒレが赤みを帯びた婚姻色になります。')],
'kr_rosy_bitterling':[MUSSEL,('번식기 수컷은 분홍·보랏빛 혼인색이 진해져 관상 가치가 높습니다.','Breeding males show strong pink and violet nuptial colors.','繁殖期のオスはピンクや紫の婚姻色が濃くなり、観賞価値が高い種類です。')],
'kr_rhombic_bitterling':[MUSSEL,('다른 납자루류와 달리 가을에 산란하며, 식물성 먹이를 좋아해 부드러운 수초를 뜯기도 합니다.','Unlike most bitterlings it spawns in autumn, and it likes plant matter, so it may nibble soft plants.','多くのタナゴと違い秋に産卵し、植物質を好むため柔らかい水草をかじることがあります。')],
'kr_slender_gudgeon':[('물살이 있는 곳에서 무리 지어 헤엄칩니다. 산소가 풍부한 맑은 물을 좋아해 여과와 에어레이션을 넉넉히 하는 것이 좋습니다.','Swims in groups in moving water. It likes clear, well-oxygenated water, so give it ample filtration and aeration.','流れのある場所で群れで泳ぎます。酸素の多いきれいな水を好むので、ろ過とエアレーションを十分にしましょう。')],
'kr_striped_gudgeon':[('몸 옆을 따라 짙은 줄무늬가 있습니다. 바닥 가까이에서 먹이를 찾는 시간이 많아 가라앉는 먹이도 함께 줍니다.','A dark stripe runs along its side. It often forages near the bottom, so offer some sinking food as well.','体の側面に沿って濃い縦じまがあります。底近くで餌を探すことが多いので、沈下性の餌も与えましょう。')],
'kr_dwarf_minnow':[('작고 온순해 소형 수조에도 잘 맞습니다. 송사리와 비슷한 환경에서 무리 지어 기르기 좋습니다.','Small and peaceful, so it suits small tanks. It does well in groups in conditions similar to medaka.','小さくおとなしいので小型水槽にも向いています。メダカに近い環境で群れで飼うのに適しています。')],
'kr_false_gudgeon':[('모래 바닥을 입으로 뒤지며 먹이를 찾습니다. 고운 모래를 깔고 가라앉는 먹이를 주는 것이 좋습니다.','Forages by sifting sand with its mouth. Use fine sand and give sinking food.','砂底を口でかき回して餌を探します。細かい砂を敷き、沈下性の餌を与えましょう。')],
'kr_spined_loach':[('한국 고유종으로, 고운 모래에 몸을 묻고 지냅니다. 맑고 산소가 풍부한 물과 약한 물살을 좋아합니다.','A Korean endemic that buries itself in fine sand. It likes clear, oxygen-rich water with some current.','韓国固有種で、細かい砂に体を潜らせて過ごします。きれいで酸素の多い水と、ほどよい流れを好みます。'),('눈 아래에 작은 가시가 있어 뜰채에 걸리기 쉬우므로 옮길 때는 컵으로 떠서 옮깁니다.','It has a small spine under each eye that snags in nets, so move it with a cup.','目の下に小さなトゲがあり網に引っかかりやすいので、移すときはカップですくいます。')],
'kr_eight_barbel_loach':[('차고 맑은 물과 수초가 많은 환경을 좋아합니다. 다른 미꾸리류와 달리 중층에 떠서 머물기도 합니다.','Likes cool, clear water with plenty of plants. Unlike other loaches, it often hovers in midwater.','冷たくきれいな水と水草の多い環境を好みます。ほかのドジョウ類と違い、中層に浮かんで過ごすこともあります。')],
'kr_muddy_loach':[('장으로 공기 호흡을 할 수 있을 만큼 튼튼하지만, 틈으로 잘 빠져나가므로 뚜껑을 꼭 덮어야 합니다.','Hardy enough to gulp air through its gut, but it escapes through gaps, so a tight lid is a must.','腸で空気呼吸ができるほど丈夫ですが、すき間から逃げ出しやすいので、ふたは必須です。'),('모래에 파고드는 습성이 있어 고운 모래 바닥이 잘 맞습니다.','It burrows, so a fine sand bottom suits it.','砂に潜る習性があるので、細かい砂の底床が向いています。')],
'kr_dark_sleeper':[('한국 고유종인 매복형 육식어입니다. 돌 틈이나 동굴 같은 은신처가 꼭 필요하고, 입에 들어가는 물고기와는 함께 기를 수 없습니다.','A Korean endemic ambush predator. It needs a cave or rock crevice, and cannot be kept with fish that fit in its mouth.','韓国固有の待ち伏せ型の肉食魚です。石のすき間や土管などの隠れ家が欠かせず、口に入る魚とは一緒に飼えません。')],
'kr_torrent_catfish':[('한국 고유종으로, 가슴지느러미 가시에 독이 있어 쏘이면 아플 수 있습니다. 맨손으로 잡지 않습니다.','A Korean endemic with venomous pectoral spines that can give a painful sting. Do not handle it bare-handed.','韓国固有種で、胸ビレのトゲに毒があり刺されると痛みます。素手でつかまないようにしましょう。'),('차고 산소가 풍부한 계류성 물을 좋아하며, 낮에는 돌 밑에 숨어 있다가 밤에 활동합니다.','Prefers cool, oxygen-rich stream water; it hides under stones by day and comes out at night.','冷たく酸素の多い渓流の水を好み、昼は石の下に隠れて夜に活動します。')],
}
FLOW={'low':('약한 수류','Gentle','弱い水流'),'low_med':('약~보통 수류','Gentle–moderate','弱〜普通の水流'),'med_high':('보통~강한 수류','Moderate–strong','普通〜強い水流'),'high':('강한 수류','Strong','強い水流')}
DIET={'omnivore':('잡식','Omnivore','雑食'),'carnivore':('육식','Carnivore','肉食'),'herbivore':('초식','Herbivore','草食')}
ZONE={'fg':('전경','Foreground','前景'),'mg':('중경','Midground','中景'),'bg':('후경','Background','後景'),'fl':('부상','Floating','浮き草')}
IMG="loading=\"lazy\" decoding=\"async\" onerror=\"this.onerror=null;this.classList.add('noimg');this.alt='';this.src='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEAAAAALAAAAAABAAEAAAIBRAA7'\""
def f1(x): return ('%.1f'%x).rstrip('0').rstrip('.')
def fish_card(i,L):
    t=obj(i); ko,en,ja=nm(t); li=['ko','en','ja'].index(L)
    size=float(re.search(r'sizeCm: ([\d.]+)',t).group(1)); tmin,tmax=map(int,re.search(r'temp: \[(\d+), (\d+)\]',t).groups())
    pa,pb=re.search(r'ph: \[([\d.]+), ([\d.]+)\]',t).groups(); flow=re.search(r"flowPref: '(\w+)'",t).group(1); diet=re.search(r"diet: '(\w+)'",t).group(1); school='schooling: true' in t
    layer=('바닥층','Bottom','底層') if i in BOTTOM else ('중층','Middle','中層')
    tags=[layer[li],DIET[diet][li]]+([('무리 생활','Schooling','群れで生活')[li]] if school else [])
    tips=[]
    if tmax<=24: tips.append([f'적정 수온 상한이 {tmax}°C로 고수온에 약한 편입니다. 여름철에는 냉각팬 등으로 수온 관리가 필요할 수 있습니다.',f'Its maximum is {tmax}°C, so it is sensitive to heat and may need a cooling fan in summer.',f'適正水温の上限が{tmax}°Cと高水温に弱いため、夏は冷却ファンなどで水温管理が必要になることがあります。'][li])
    else: tips.append([f'{tmin}~{tmax}°C로 범위가 넓은 편이라 히터 유무와 관계없이 맞추기 쉽습니다.',f'A wide {tmin}–{tmax}°C range makes it easy to keep with or without a heater.',f'{tmin}〜{tmax}°Cと範囲が広く、ヒーターの有無にかかわらず合わせやすい種類です。'][li])
    tips.append([f'pH {pa}~{pb}로 중성 부근의 폭넓은 수질에 적응합니다.',f'Adapts to a broad pH {pa}–{pb} range around neutral.',f'pH {pa}〜{pb}と中性付近の幅広い水質に適応します。'][li])
    if diet=='carnivore': tips.append(['육식성이라 입에 들어가는 작은 물고기나 새우는 먹이로 볼 수 있어 합사에 주의해야 합니다.','Carnivorous: small fish or shrimp that fit in its mouth may be eaten, so choose tankmates carefully.','肉食性のため、口に入る小さな魚やエビは餌として見ることがあり、混泳には注意が必要です。'][li])
    if school: tips.append(['무리 생활을 하는 종이라 6마리 이상 함께 기르는 것을 권장합니다.','A schooling species: keeping six or more together is recommended.','群れで生活する種類なので、6匹以上で飼うことがすすめられます。'][li])
    tips+= [n[li] for n in NOTE[i]]
    title=[ko,en,ja][li]; pre='' if L=='ko' else '../'
    sub={'ko':f'{en} · 한국 토종어','en':'Korean natives','ja':f'{en} · 韓国の在来魚'}[L]
    alt={'ko':f'{ko} 일러스트','en':f'{en} illustration','ja':f'{ja} イラスト'}[L]
    dl={'ko':('크기','약 ','수온','수류'),'en':('Size','~','Temp','Flow'),'ja':('大きさ','約','水温','水流')}[L]
    summ={'ko':'사육 포인트','en':'Care notes','ja':'飼育のポイント'}[L]
    q=f'{ko} {en.lower()} {ja}'
    return (f'<article class="card g" id="{i}" data-cat="native" data-q="{html.escape(q)}">\n<img src="{pre}img/{i}.jpg" width="480" height="300" {IMG} alt="{html.escape(alt)}">\n'
      f'<h3>{html.escape(title)}</h3><div class="en">{html.escape(sub)}</div>\n'+''.join(f'<span class="tag">{x}</span>' for x in tags)+'\n'
      f'<dl><dt>{dl[0]}</dt><dd>{dl[1]}{f1(size)}cm</dd><dt>{dl[2]}</dt><dd>{tmin}~{tmax}°C</dd><dt>pH</dt><dd>{pa}~{pb}</dd><dt>{dl[3]}</dt><dd>{FLOW[flow][li]}</dd></dl>\n'
      f'<details class="tips"><summary>{summ}</summary><ul>'+''.join(f'<li>{html.escape(x)}</li>' for x in tips)+'</ul></details>\n</article>')
def plant_card(i,L):
    t=obj(i); ko,en,ja=nm(t); li=['ko','en','ja'].index(L)
    zone=re.search(r"zone: '(\w+)'",t).group(1); co2=nm(t,'co2Need')[li]; lt=nm(t,'lightNeed')[li]; d=nm(t,'desc')[li]
    title=[ko,en,ja][li]; pre='' if L=='ko' else '../'
    sub={'ko':f'{en} · 수초','en':'Plants','ja':f'{en} · 水草'}[L]
    alt={'ko':f'{ko} 일러스트','en':f'{en} illustration','ja':f'{ja} イラスト'}[L]
    lab={'ko':'조명','en':'Light','ja':'照明'}[L]
    extra=' 암브리아' if False else ''
    q=f'{ko} {en.lower()} {ja}'
    return (f'<article class="card g" id="{i}" data-cat="plant" data-q="{html.escape(q)}">\n<img src="{pre}img/{i}.jpg" width="480" height="300" {IMG} alt="{html.escape(alt)}">\n'
      f'<h3>{html.escape(title)}</h3><div class="en">{html.escape(sub)}</div>\n<span class="tag">{ZONE[zone][li]}</span><dl><dt>CO₂</dt><dd>{co2}</dd><dt>{lab}</dt><dd>{lt}</dd></dl><p class="muted" style="margin:4px 0 0">{html.escape(d)}</p></article>')
for L,f in [('ko','guide.html'),('en','en/guide.html'),('ja','ja/guide.html')]:
    g=open(R+f,encoding='utf-8').read()
    if 'id="kr_lanceolate_bitterling"' in g: print('skip',f); continue
    a=g.find('<article class="card g" id="kr_opsariichthys"'); b=g.find('</article>',a)+len('</article>')
    g=g[:b]+'\n'+'\n'.join(fish_card(i,L) for i in FISH)+g[b:]
    a=g.find('<article class="card g" id="pl_trapa"'); b=g.find('</article>',a)+len('</article>')
    g=g[:b]+'\n'+'\n'.join(plant_card(i,L) for i in PL)+g[b:]
    # counts
    g=g.replace('117종','129종').replace('117 animals','129 animals').replace('117種','129種')
    g=g.replace('수초 50종','수초 62종').replace('50 plants','62 plants').replace('水草50種','水草62種')
    # ambulia search alias + 종개 english fix
    g=g.replace('data-q="림노필라 세실리플로라 (암불리아)','data-q="림노필라 세실리플로라 (암브리아·암불리아) 암브리아')
    g=g.replace('Korean Spined Loach','Korean Stone Loach').replace('korean spined loach','korean stone loach').replace('シマドジョウ系','フクドジョウ系')
    open(R+f,'w',encoding='utf-8').write(g); print('ok',f, g.count('class="card g"'))
