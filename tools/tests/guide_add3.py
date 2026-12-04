import re, html
R='/home/user/aquaplanner/'
s=open(R+'index.html',encoding='utf-8').read()
def obj(id_): return re.search(r"\{ id: '"+id_+r"'.*?\},?\n",s).group(0)
def nm(t): return re.search(r"name: \{ ko: '([^']*)', en: '([^']*)', ja: '([^']*)' \}",t).groups()
BIT=('번식할 때 민물조개 안에 알을 낳는 납자루류입니다. 수조에서 번식을 보려면 살아 있는 조개를 함께 길러야 합니다.','A bitterling that lays its eggs inside freshwater mussels. To see it breed in a tank, you need to keep live mussels too.','産卵の際に淡水二枚貝の中に卵を産むタナゴの仲間です。水槽で繁殖させるには生きた二枚貝を一緒に飼う必要があります。')
COLD=('계곡 상류의 차가운 물에 사는 종입니다. 여름에 수온이 22°C를 넘지 않도록 냉각팬이나 쿨러를 준비하고, 산소 공급을 넉넉히 합니다.','Lives in cold upstream water. Keep it below about 22°C in summer with a fan or chiller, and give plenty of aeration.','渓流上流の冷たい水にすむ種類です。夏も22°Cを超えないよう冷却ファンやクーラーを用意し、エアレーションを十分にします。')
SAND=('고운 모래에 몸을 묻거나 모래를 뒤져 먹이를 찾으므로, 날카로운 자갈 대신 고운 모래를 깔아 줍니다.','It buries itself in or sifts through fine sand, so use fine sand rather than sharp gravel.','細かい砂に潜ったり砂をかき回して餌を探すので、角のある砂利ではなく細かい砂を敷きます。')
LEGAL_T=('국내에서 정식으로 분양되는 개체만 기르고, 어떤 거북도 자연에 풀어 주면 안 됩니다.','Only keep animals legally sold in Korea, and never release any turtle into the wild.','国内で正式に販売されている個体だけを飼い、どのカメも自然に放してはいけません。')
NOTE={
'kr_big_bitterling':[BIT,('납자루류 중에서는 큰 편이라 60cm 이상 수조가 알맞습니다. 가을에 산란하며 혼인색이 화려합니다.','One of the larger bitterlings, so a 60 cm or larger tank suits it. It spawns in autumn with bright nuptial colors.','タナゴ類の中では大きめなので60cm以上の水槽が適しています。秋に産卵し、婚姻色が鮮やかです。')],
'kr_big_striped_bitterling':[BIT,('한국 고유종으로, 몸 옆의 푸른 세로줄이 특징입니다. 물살이 약하고 수초가 있는 곳을 좋아합니다.','A Korean endemic with a blue stripe along its side. It likes slow water with plants.','韓国固有種で、体側の青い縦じまが特徴です。流れが弱く水草のある場所を好みます。')],
'kr_squalidus':[('작고 온순해 다른 소형 토종어와 잘 어울립니다. 무리 지어 중층을 헤엄치며 먹이를 잘 받아먹습니다.','Small and peaceful, it mixes well with other small natives. It swims in groups in midwater and takes food readily.','小さくおとなしく、ほかの小型在来魚とよく合います。群れで中層を泳ぎ、餌もよく食べます。')],
'kr_korean_chub':[('한국 고유종으로, 물살이 빠른 맑은 하천에 삽니다. 활발하게 헤엄치므로 가로가 긴 수조와 강한 여과가 필요합니다.','A Korean endemic of fast, clear streams. It is an active swimmer, so it needs a long tank and strong filtration.','韓国固有種で、流れの速い澄んだ川にすみます。活発に泳ぐので、横長の水槽と強いろ過が必要です。'),('놀라면 수면 위로 뛰어오르므로 뚜껑을 덮어 줍니다.','It jumps when startled, so keep the tank covered.','驚くと水面から飛び出すので、ふたをしましょう。')],
'kr_amur_minnow':[COLD,('버들치와 비슷하지만 더 차가운 물을 좋아합니다. 무리로 기르면 안정감을 느낍니다.','Similar to the Korean dace but prefers even colder water. It feels secure in a group.','タカハヤに似ていますが、さらに冷たい水を好みます。群れで飼うと落ち着きます。')],
'kr_sarcocheilichthys':[('한국 고유종으로, 번식기 수컷의 뺨과 지느러미가 주황빛으로 물듭니다. 바닥 가까이에서 먹이를 찾으므로 가라앉는 먹이도 줍니다.','A Korean endemic; breeding males turn orange on the cheeks and fins. It forages near the bottom, so give some sinking food.','韓国固有種で、繁殖期のオスはほおやヒレがオレンジ色に染まります。底近くで餌を探すので沈下性の餌も与えます。')],
'kr_microphysogobio':[SAND,('한국 고유종으로, 물살이 있는 모래·자갈 바닥에서 지냅니다. 맑고 산소가 풍부한 물을 유지합니다.','A Korean endemic of sandy or gravelly beds with some current. Keep the water clear and well oxygenated.','韓国固有種で、流れのある砂や小石の底で暮らします。澄んで酸素の多い水を保ちます。')],
'kr_koreocobitis':[COLD,('한국 고유종으로, 주둥이가 길고 몸이 노란빛을 띱니다. 돌 사이의 강한 물살을 좋아해 수류 펌프나 강한 여과가 잘 맞습니다.','A Korean endemic with a long snout and yellowish body. It likes strong flow between stones, so a flow pump or strong filter suits it.','韓国固有種で、口先が長く体は黄色みを帯びます。石の間の強い流れを好むので、水流ポンプや強いろ過が向いています。'),('같은 속의 얼룩새코미꾸리는 멸종위기 야생생물이라 채집·사육할 수 없습니다. 구별이 어렵다면 데려오지 않습니다.','Its relative, the spotted long-nosed loach, is an endangered species that cannot be collected or kept. If you cannot tell them apart, do not take it.','同属のオルルクセコミクリは絶滅危惧種で採集・飼育できません。見分けがつかない場合は持ち帰らないようにします。')],
'kr_longbody_loach':[SAND,('한국 고유종으로, 참종개보다 몸이 길고 크게 자랍니다. 은신처가 될 돌이나 유목을 여러 곳에 놓아 줍니다.','A Korean endemic, longer and larger than the Korean stone loach. Provide several stones or pieces of wood to hide under.','韓国固有種で、コウライシマドジョウより体が長く大きく育ちます。隠れ家になる石や流木を何か所かに置きます。')],
'kr_niwaella':[COLD,('한국 고유종으로, 몸에 굵은 띠무늬가 있습니다. 계곡의 자갈 바닥에 사는 종이라 고수온과 탁한 물에 특히 약합니다.','A Korean endemic with bold bands. It lives on gravel in mountain streams and is especially sensitive to warm or cloudy water.','韓国固有種で、体に太い帯模様があります。渓流の砂利底にすむため、高水温や濁った水に特に弱い種類です。')],
'kr_spotted_sleeper':[('한국 고유종인 매복형 육식어입니다. 돌 틈이나 동굴 같은 은신처가 꼭 필요하고, 입에 들어가는 물고기나 새우와는 함께 기를 수 없습니다.','A Korean endemic ambush predator. It needs a cave or crevice and cannot be kept with fish or shrimp that fit in its mouth.','韓国固有の待ち伏せ型の肉食魚です。石のすき間や土管などの隠れ家が欠かせず、口に入る魚やエビとは一緒に飼えません。')],
'kr_yellowhead_catfish':[('가슴·등지느러미에 단단한 가시가 있어 뜰채에 잘 걸리고 찔리면 아픕니다. 옮길 때는 통이나 컵을 씁니다.','Its pectoral and dorsal spines snag in nets and can give a painful jab. Move it with a container or cup.','胸ビレと背ビレに硬いトゲがあり、網に引っかかりやすく刺されると痛みます。移すときは容器やカップを使います。'),('밤에 활발하고 자라면 20cm가 넘으므로, 넉넉한 수조에서 작은 물고기와 따로 기릅니다. 가시를 비비며 "빠각" 소리를 냅니다.','Active at night and grows past 20 cm, so keep it in a roomy tank away from small fish. It makes a creaking sound with its spines.','夜に活発で20cmを超えるので、広い水槽で小さな魚とは分けて飼います。トゲをこすって「ギギ」と音を出します。')],
'kr_dark_goby':[('바닥의 돌 틈을 자기 자리로 삼고 지키는 습성이 있습니다. 은신처를 마리 수보다 많이 놓아 다툼을 줄입니다.','It claims and guards a crevice on the bottom. Provide more hiding places than there are fish to reduce fights.','底の石のすき間を自分の場所として守る習性があります。隠れ家を匹数より多く置いて争いを減らします。'),('작은 새우나 치어는 잡아먹을 수 있습니다.','It may eat small shrimp and fry.','小さなエビや稚魚は食べてしまうことがあります。')],
'sh_kr_palaemon':[('하천과 저수지에 흔한 토종 새우입니다. 잡식성이 강해 작은 새우나 치어, 약한 물고기를 공격할 수 있어 생이새우와는 따로 기르는 것이 안전합니다.','A common native prawn of rivers and reservoirs. It is quite predatory and may attack small shrimp, fry or weak fish, so keep it apart from small shrimp.','川やため池に多い在来のエビです。雑食性が強く、小さなエビや稚魚、弱った魚を襲うことがあるため、ヌマエビ類とは分けて飼うのが安全です。')],
'sh_kr_mud_snail':[('논과 수로에 사는 토종 우렁이로, 새끼를 낳는 난태생입니다. 수가 늘 수 있으므로 개체 수를 지켜봅니다.','A native mystery snail of rice paddies and ditches that gives birth to live young, so keep an eye on numbers.','田んぼや水路にすむ在来のタニシで、子を産む卵胎生です。数が増えることがあるので様子を見ます。'),('물속 유기물과 이끼를 걸러 먹어 수질 정화에 도움이 됩니다. 외래종인 왕우렁이(애플스네일)와는 다른 종입니다.','It filters organic matter and grazes algae, helping keep water clean. It is a different species from the introduced apple snail.','水中の有機物を濾し取ったりコケを食べたりして水質浄化に役立ちます。外来種のスクミリンゴガイとは別の種類です。')],
'tt_map_turtle':[('등껍질 가운데에 톱니 같은 돌기가 있고 머리에 노란 무늬가 있습니다. 헤엄을 잘 치고 깨끗한 물을 좋아하므로 수위를 깊게 하고 여과를 강하게 합니다.','It has a saw-like keel down the shell and yellow head markings. A strong swimmer that likes clean water, so keep the water deep and the filter strong.','甲羅の中央にのこぎり状の突起があり、頭に黄色い模様があります。泳ぎが得意できれいな水を好むので、水位を深くし、ろ過を強めにします。'),LEGAL_T],
'tt_pink_belly':[('목을 옆으로 접어 넣는 곡경거북입니다. 배딱지가 분홍빛을 띠며, 따뜻한 물과 넓은 수영 공간을 좋아합니다.','A side-necked turtle that folds its neck sideways. Its plastron is pinkish, and it likes warm water and room to swim.','首を横に曲げてしまう曲頸類のカメです。腹甲がピンク色を帯び、温かい水と広い遊泳スペースを好みます。'),LEGAL_T],
'tt_softshell':[('등껍질이 부드러운 가죽으로 덮여 있어 날카로운 돌이나 거친 바닥에 쉽게 다칩니다. 고운 모래를 깔아 몸을 묻을 수 있게 합니다.','Its shell is covered with soft skin that is easily injured by sharp stones or rough floors. Use fine sand so it can bury itself.','甲羅がやわらかい皮膚で覆われ、角のある石や荒い底で傷つきやすいので、体を潜らせられる細かい砂を敷きます。'),('성격이 사납고 목이 길어 물리면 크게 다칠 수 있습니다. 손을 조심하고 다른 생물과 합사하지 않습니다.','It is aggressive with a long reach, and a bite can cause serious injury. Keep hands clear and do not mix it with other animals.','気性が荒く首が長いので、かまれると大けがになることがあります。手に注意し、ほかの生き物とは混泳させません。')],
}
BOTTOM={'kr_microphysogobio','kr_koreocobitis','kr_longbody_loach','kr_niwaella','kr_spotted_sleeper','kr_yellowhead_catfish','kr_dark_goby','sh_kr_palaemon','sh_kr_mud_snail'}
FLOW={'low':('약한 수류','Gentle','弱い水流'),'low_med':('약~보통 수류','Gentle–moderate','弱〜普通の水流'),'med_high':('보통~강한 수류','Moderate–strong','普通〜強い水流'),'high':('강한 수류','Strong','強い水流')}
DIET={'omnivore':('잡식','Omnivore','雑食'),'carnivore':('육식','Carnivore','肉食'),'herbivore':('초식','Herbivore','草食')}
CAT={'native':('한국 토종어','Korean natives','韓国の在来魚'),'shrimp':('새우·가재·달팽이','Shrimp, crayfish & snails','エビ・ザリガニ・貝'),'turtle':('거북이','Turtles','カメ')}
IMG="loading=\"lazy\" decoding=\"async\" onerror=\"this.onerror=null;this.classList.add('noimg');this.alt='';this.src='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEAAAAALAAAAAABAAEAAAIBRAA7'\""
def f1(x): return ('%.1f'%x).rstrip('0').rstrip('.')
def card(i,L):
    t=obj(i); ko,en,ja=nm(t); li=['ko','en','ja'].index(L)
    cat=re.search(r"cat: '(\w+)'",t).group(1)
    size=float(re.search(r'sizeCm: ([\d.]+)',t).group(1)); tmin,tmax=map(int,re.search(r'temp: \[(\d+), (\d+)\]',t).groups())
    pa,pb=re.search(r'ph: \[([\d.]+), ([\d.]+)\]',t).groups(); flow=re.search(r"flowPref: '(\w+)'",t).group(1); diet=re.search(r"diet: '(\w+)'",t).group(1); school='schooling: true' in t
    layer=('바닥층','Bottom','底層') if i in BOTTOM else ('중층','Middle','中層')
    tags=[layer[li],DIET[diet][li]]+([('무리 생활','Schooling','群れで生活')[li]] if school else [])
    tips=[]
    if tmin>=22: tips.append([f'적정 수온 하한이 {tmin}°C라 한국 실내 겨울 기준으로는 히터가 사실상 필요합니다.',f'Its minimum is {tmin}°C, so a heater is effectively required in an unheated room in winter.',f'適正水温の下限が{tmin}°Cのため、韓国の室内の冬はヒーターが事実上必要です。'][li])
    elif tmax<=24: tips.append([f'적정 수온 상한이 {tmax}°C로 고수온에 약한 편입니다. 여름철에는 냉각팬 등으로 수온 관리가 필요할 수 있습니다.',f'Its maximum is {tmax}°C, so it is sensitive to heat and may need a cooling fan in summer.',f'適正水温の上限が{tmax}°Cと高水温に弱いため、夏は冷却ファンなどで水温管理が必要になることがあります。'][li])
    else: tips.append([f'{tmin}~{tmax}°C로 범위가 넓은 편이라 히터 유무와 관계없이 맞추기 쉽습니다.',f'A wide {tmin}–{tmax}°C range makes it easy to keep with or without a heater.',f'{tmin}〜{tmax}°Cと範囲が広く、ヒーターの有無にかかわらず合わせやすい種類です。'][li])
    tips.append([f'pH {pa}~{pb}로 중성 부근의 폭넓은 수질에 적응합니다.',f'Adapts to a broad pH {pa}–{pb} range around neutral.',f'pH {pa}〜{pb}と中性付近の幅広い水質に適応します。'][li])
    if diet=='carnivore' and cat!='turtle': tips.append(['육식성이라 입에 들어가는 작은 물고기나 새우는 먹이로 볼 수 있어 합사에 주의해야 합니다.','Carnivorous: small fish or shrimp that fit in its mouth may be eaten, so choose tankmates carefully.','肉食性のため、口に入る小さな魚やエビは餌として見ることがあり、混泳には注意が必要です。'][li])
    if school: tips.append(['무리 생활을 하는 종이라 6마리 이상 함께 기르는 것을 권장합니다.','A schooling species: keeping six or more together is recommended.','群れで生活する種類なので、6匹以上で飼うことがすすめられます。'][li])
    if cat=='turtle': tips.append(['일광욕을 하는 종이라 수면 위로 올라올 수 있는 육지와 스팟·UVB 램프가 필요하고, 배설물이 많아 여과를 넉넉히 해야 합니다.','A basking species: it needs land above the waterline plus a heat and UVB lamp, and it is messy, so filtration must be generous.','甲羅干しをする種類なので、水面から上がれる陸場とスポット・UVBランプが必要で、汚れやすいためろ過を十分にします。'][li])
    tips+=[n[li] for n in NOTE[i]]
    title=[ko,en,ja][li]; pre='' if L=='ko' else '../'
    sub={'ko':f'{en} · {CAT[cat][0]}','en':CAT[cat][1],'ja':f'{en} · {CAT[cat][2]}'}[L]
    alt={'ko':f'{ko} 일러스트','en':f'{en} illustration','ja':f'{ja} イラスト'}[L]
    dl={'ko':('크기','약 ','수온','수류'),'en':('Size','~','Temp','Flow'),'ja':('大きさ','約','水温','水流')}[L]
    summ={'ko':'사육 포인트','en':'Care notes','ja':'飼育のポイント'}[L]
    q=f'{ko} {en.lower()} {ja}'
    return (f'<article class="card g" id="{i}" data-cat="{cat}" data-q="{html.escape(q)}">\n<img src="{pre}img/{i}.jpg" width="480" height="300" {IMG} alt="{html.escape(alt)}">\n'
      f'<h3>{html.escape(title)}</h3><div class="en">{html.escape(sub)}</div>\n'+''.join(f'<span class="tag">{x}</span>' for x in tags)+'\n'
      f'<dl><dt>{dl[0]}</dt><dd>{dl[1]}{f1(size)}cm</dd><dt>{dl[2]}</dt><dd>{tmin}~{tmax}°C</dd><dt>pH</dt><dd>{pa}~{pb}</dd><dt>{dl[3]}</dt><dd>{FLOW[flow][li]}</dd></dl>\n'
      f'<details class="tips"><summary>{summ}</summary><ul>'+''.join(f'<li>{html.escape(x)}</li>' for x in tips)+'</ul></details>\n</article>')
GROUPS=[('kr_torrent_catfish',[k for k in NOTE if k.startswith('kr_')],'native',13),('sh_kr_snail',['sh_kr_palaemon','sh_kr_mud_snail'],'shrimp',2),('tt_terrapin',['tt_map_turtle','tt_pink_belly','tt_softshell'],'turtle',3)]
for L,f in [('ko','guide.html'),('en','en/guide.html'),('ja','ja/guide.html')]:
    g=open(R+f,encoding='utf-8').read()
    if 'id="kr_big_bitterling"' in g: print('skip',f); continue
    for anchor,ids,cat,n in GROUPS:
        a=g.find(f'<article class="card g" id="{anchor}"'); b=g.find('</article>',a)+len('</article>')
        g=g[:b]+'\n'+'\n'.join(card(i,L) for i in ids)+g[b:]
        g=re.sub(r'(data-cat="'+cat+r'">[^<]*<small>)(\d+)(</small>)',lambda m:m.group(1)+str(int(m.group(2))+n)+m.group(3),g,1)
    g=re.sub(r'(data-cat="all">[^<]*<small>)(\d+)(</small>)',lambda m:m.group(1)+str(int(m.group(2))+18)+m.group(3),g,1)
    g=g.replace('129종','147종').replace('129 animals','147 animals').replace('129種','147種')
    # 기름종개 is a bottom loach
    a=g.find('id="kr_oil_shiner"'); b=g.find('</article>',a)
    blk=g[a:b].replace('<span class="tag">중층</span>','<span class="tag">바닥층</span>').replace('<span class="tag">Middle</span>','<span class="tag">Bottom</span>').replace('<span class="tag">中層</span>','<span class="tag">底層</span>')
    g=g[:a]+blk+g[b:]
    open(R+f,'w',encoding='utf-8').write(g); print('ok',f,g.count('class="card g"'))
