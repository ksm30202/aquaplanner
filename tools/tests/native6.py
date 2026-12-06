# r160: 12 more Korean native fish — species rows, silhouettes, guide cards, counts
import re, sys
SP='__TESTDIR__/'
R='/home/user/aquaplanner/'
ROWS=[
 ('kr_longnose_barbel','cory','참마자','Long-nosed Barbel','ズナガニゴイ',18.0,4.6,[8,26],[6.5,7.8],'med_high','omnivore',False,'#cbd5e1','#94a3b8'),
 ('kr_barbel_steed','cory','누치 (유어)','Barbel Steed (juvenile)','コウライニゴイ（幼魚）',25.0,7.0,[6,27],[6.5,8.0],'med_high','omnivore',False,'#d1d5db','#9ca3af'),
 ('kr_jeoni_gudgeon','cory','됭경모치','Doenggyeong Gudgeon','カマツカ類（トェンギョンモチ）',8.0,2.0,[8,25],[6.5,7.8],'med_high','omnivore',False,'#e7e5e4','#a8a29e'),
 ('kr_rainbow_gudgeon','danio','중고기','Rainbow Gudgeon','ヒガイ類（チュンゴギ）',12.0,3.0,[8,26],[6.5,7.8],'low_med','omnivore',True,'#b8c4a8','#57534e'),
 ('kr_spiny_bitterling','bitterling','가시납지리','Khanka Spiny Bitterling','トゲタナゴ類（カシナプチリ）',10.0,2.7,[8,27],[6.5,8.0],'low_med','omnivore',True,'#d4dbe6','#facc15'),
 ('kr_abbottina','cory','왜매치','Korean Dwarf Gudgeon','ツチフキ類（ウェメチ）',8.0,2.0,[8,26],[6.5,7.8],'low_med','omnivore',False,'#d6d3d1','#78716c'),
 ('kr_floating_goby','cory','꾹저구','Floating Goby','ウキゴリ',12.0,3.2,[6,25],[6.5,8.0],'low_med','carnivore',False,'#a8a29e','#57534e'),
 ('kr_longfin_gudgeon','cory','배가사리','Long-finned Gudgeon','カマツカ類（ペガサリ）',11.0,2.7,[8,24],[6.5,7.8],'med_high','omnivore',False,'#d6d3d1','#f97316'),
 ('kr_kumgang_minnow','danio','금강모치','Kumgang Fat Minnow','クムガンモチ（ヒメハヤ類）',8.0,2.0,[4,20],[6.5,7.6],'high','omnivore',True,'#b6a77c','#f59e0b'),
 ('kr_spotline_loach','cory','점줄종개','Spot-lined Spined Loach','シマドジョウ類（チョムジュルチョンゲ）',9.0,2.0,[8,26],[6.5,7.8],'low_med','omnivore',False,'#fef3c7','#78350f'),
 ('kr_korean_bullhead','catfish','눈동자개','Korean Bullhead','コウライギギ類（ヌンドンジャゲ）',16.0,4.4,[8,26],[6.5,7.8],'med_high','carnivore',False,'#a16207','#451a03'),
 ('kr_south_torrent_catfish','catfish','자가사리','Southern Torrent Catfish','アカザ類（チャガサリ）',10.0,2.6,[8,22],[6.5,7.8],'high','carnivore',False,'#b45309','#fde68a'),
]
FIX={'kr_longnose_barbel':'gudgeon','kr_barbel_steed':'gudgeon','kr_jeoni_gudgeon':'gudgeon','kr_abbottina':'gudgeon','kr_floating_goby':'goby','kr_longfin_gudgeon':'gudgeon','kr_spotline_loach':'weatherloach'}
PAT={'kr_spotline_loach':'cobitis','kr_jeoni_gudgeon':'cobitis','kr_abbottina':'cobitis','kr_longnose_barbel':'spots_dark','kr_rainbow_gudgeon':'darkstripe','kr_kumgang_minnow':'lateral'}
IDS=[r[0] for r in ROWS]; n=len(IDS)

s=open(R+'index.html',encoding='utf-8').read()
if "id: 'kr_longnose_barbel'" not in s:
    def row(r):
        i,sh,ko,en,ja,sz,bl,t,p,fl,d,sc,c,fc=r
        return ("        { id: '%s', cat: 'native', shape: '%s', name: { ko: '%s', en: '%s', ja: '%s' }, sizeCm: %.1f, bioLoad: %.1f, temp: [%d, %d], ph: [%.1f, %.1f], flowPref: '%s', diet: '%s', schooling: %s, color: '%s', finColor: '%s' },\n"
                % (i,sh,ko,en,ja,sz,bl,t[0],t[1],p[0],p[1],fl,d,'true' if sc else 'false',c,fc))
    m=re.search(r"        \{ id: 'kr_dark_goby'.*?\},\n",s); assert m
    s=s[:m.end()]+''.join(row(r) for r in ROWS)+s[m.end():]
    a="kr_spotted_sleeper: 'sleeper', kr_dark_goby: 'goby',\n"; assert s.count(a)==1
    s=s.replace(a,a+'        '+', '.join("%s: '%s'"%kv for kv in FIX.items())+',\n')
    a="        wn_us_flagfish: 'flag',"; assert s.count(a)==1
    s=s.replace(a,'        '+', '.join("%s: '%s'"%kv for kv in PAT.items())+',\n'+a)
    open(R+'index.html','w',encoding='utf-8').write(s); print('index ok')

src=open(SP+'guide_add3.py',encoding='utf-8').read().split('GROUPS=')[0]
ns={}; exec(src,ns); ns['s']=open(R+'index.html',encoding='utf-8').read()
BIT,COLD,SAND=ns['BIT'],ns['COLD'],ns['SAND']
SPINE=('가슴·등지느러미에 단단한 가시가 있어 뜰채에 걸리고 찔리면 아픕니다. 옮길 때는 통이나 컵을 씁니다.','Its pectoral and dorsal spines snag in nets and can give a painful jab. Move it with a container or cup.','胸ビレと背ビレに硬いトゲがあり、網に引っかかり、刺されると痛みます。移すときは容器やカップを使います。')
NOTE={
'kr_longnose_barbel':[SAND,('주둥이가 길고 몸 옆에 검은 점이 줄지어 있습니다. 물이 맑고 흐름이 있는 모래·자갈 바닥에 살며, 15cm를 넘게 자라므로 90cm 이상 수조가 알맞습니다.','It has a long snout and a row of dark spots along the side. It lives over sand and gravel in clear running water and passes 15 cm, so a 90 cm or larger tank suits it.','口先が長く、体側に黒い点が並びます。澄んだ流れのある砂や小石の底にすみ、15cmを超えるので90cm以上の水槽が適しています。')],
'kr_barbel_steed':[('강에서는 40cm가 넘게 자라는 대형종입니다. 어린 개체만 한동안 기를 수 있고, 계속 기르려면 150cm 이상의 수조가 필요하니 데려오기 전에 끝까지 기를 수 있는지 생각합니다.','A large river fish that passes 40 cm in the wild. Only young fish can be kept for a while; keeping it for life takes a tank of 150 cm or more, so think it through before taking one home.','川では40cmを超える大型種です。飼えるのは幼魚のうちだけで、飼い続けるには150cm以上の水槽が必要です。迎える前に最後まで飼えるか考えましょう。'),('아래로 향한 입으로 모래를 뒤져 먹이를 찾습니다. 산소가 넉넉하고 흐름이 있는 물을 좋아하며, 놀라면 세게 튀므로 뚜껑을 덮습니다.','It sifts sand with its down-turned mouth. It likes well-oxygenated moving water and bolts hard when startled, so keep a lid on.','下向きの口で砂をかき回して餌を探します。酸素が多く流れのある水を好み、驚くと強く跳ねるのでフタをします。')],
'kr_jeoni_gudgeon':[SAND,('한국 고유종으로, 돌마자와 닮았지만 몸이 더 가늘고 깁니다. 온순해서 작은 토종어와 잘 어울립니다.','A Korean endemic that looks like the stone gudgeon but is slimmer and longer. Peaceful, it mixes well with small natives.','韓国固有種で、トルマジャに似ていますが体がより細長い種類です。おとなしく、小型の在来魚とよく合います。')],
'kr_rainbow_gudgeon':[('번식할 때 민물조개 안에 알을 낳는 습성이 납자루류와 같습니다. 번식기 수컷은 몸이 검어지고 지느러미가 짙게 물듭니다.','Like bitterlings, it lays its eggs inside freshwater mussels. Breeding males darken and their fins deepen in colour.','タナゴ類と同じく、淡水二枚貝の中に卵を産みます。繁殖期のオスは体が黒ずみ、ヒレが濃く色づきます。'),('물살이 느리고 수초가 있는 곳을 좋아합니다. 겁이 많아 숨을 곳이 있어야 앞으로 잘 나옵니다.','It likes slow water with plants. It is shy and comes out more when it has cover.','流れが緩く水草のある場所を好みます。臆病なので、隠れ場所があるとよく前に出てきます。')],
'kr_spiny_bitterling':[BIT,('등지느러미와 뒷지느러미 앞쪽에 단단한 가시가 있어 이름이 붙었습니다. 물살이 느린 큰 강과 저수지에 살며, 봄에 산란합니다.','Named for the stiff spines at the front of its dorsal and anal fins. It lives in slow large rivers and reservoirs and spawns in spring.','背ビレと尻ビレの前に硬いトゲがあるのが名前の由来です。流れの緩い大きな川やため池にすみ、春に産卵します。')],
'kr_abbottina':[SAND,('한국 고유종으로, 버들매치보다 작고 주둥이가 짧습니다. 물살이 느린 모래 바닥에 살며 온순합니다.','A Korean endemic, smaller and shorter-snouted than the false gudgeon. It lives on sandy beds in slow water and is peaceful.','韓国固有種で、ツチフキより小さく口先が短い種類です。流れの緩い砂底にすみ、おとなしい性格です。')],
'kr_floating_goby':[('바닥에 붙어 있기보다 물 중간에 떠 있기를 좋아하는 망둑어입니다. 입이 커서 작은 물고기와 새우를 잘 잡아먹습니다.','A goby that hovers in midwater rather than sitting on the bottom. Its large mouth takes small fish and shrimp easily.','底に張り付くより水の中層に浮いていることが多いハゼです。口が大きく、小さな魚やエビをよく食べます。'),('돌 밑에 알을 붙이고 수컷이 지킵니다. 은신처를 마리 수보다 많이 놓아 다툼을 줄입니다.','Eggs are stuck under stones and guarded by the male. Give more hiding places than fish to reduce fights.','石の下に卵を付けてオスが守ります。隠れ家を匹数より多く置いて争いを減らします。')],
'kr_longfin_gudgeon':[SAND,('한국 고유종으로, 등지느러미가 크고 높습니다. 번식기 수컷은 몸이 검어지고 지느러미가 주황빛으로 물듭니다. 돌에 붙은 이끼를 갉아 먹으므로 물살과 밝은 조명이 있는 수조가 잘 맞습니다.','A Korean endemic with a tall dorsal fin. Breeding males darken and their fins turn orange. It grazes algae off stones, so a tank with current and bright light suits it.','韓国固有種で、背ビレが大きく高い種類です。繁殖期のオスは体が黒ずみ、ヒレがオレンジ色に染まります。石に付いたコケをかじるので、流れと明るい照明のある水槽が向いています。')],
'kr_kumgang_minnow':[COLD,('한국 고유종으로, 산간 계곡의 맨 위쪽에 삽니다. 몸 옆에 주황색 줄이 두 줄 있고, 토종어 가운데서도 고수온에 가장 약한 편이라 쿨러 없이는 여름을 넘기기 어렵습니다.','A Korean endemic of the highest mountain streams, with two orange lines along the side. It is among the least heat-tolerant natives and is hard to carry through summer without a chiller.','韓国固有種で、山あいの渓流の最上流にすみます。体側にオレンジ色の線が2本あり、在来魚の中でも高水温に特に弱く、クーラーなしで夏を越すのは困難です。')],
'kr_spotline_loach':[SAND,('한국 고유종으로, 몸 옆에 점이 줄지어 이어진 무늬가 있습니다. 모래 속에 몸을 묻고 눈만 내놓는 모습을 볼 수 있습니다.','A Korean endemic with a line of joined spots along the side. You will see it buried in the sand with only its eyes showing.','韓国固有種で、体側に点がつながった線模様があります。砂に潜って目だけ出している姿が見られます。')],
'kr_korean_bullhead':[SPINE,('한국 고유종으로, 동자개보다 몸이 가늘고 길며 물이 맑은 하천 중상류의 돌 틈에 삽니다. 밤에 활발하므로 낮에 숨을 돌 틈이나 토관을 놓아 줍니다.','A Korean endemic, slimmer and longer than the yellowhead catfish, living among stones in clear upper and middle reaches. Active at night, so give it crevices or pipes to hide in by day.','韓国固有種で、コウライギギより体が細長く、澄んだ川の中・上流の石のすき間にすみます。夜に活発なので、昼に隠れる石のすき間や土管を置きます。')],
'kr_south_torrent_catfish':[COLD,('한국 고유종으로, 남부 지방 하천 상류의 돌 밑에 삽니다. 가슴지느러미 가시에 찔리면 아프니 손으로 잡지 않습니다.','A Korean endemic living under stones in the upper streams of the south. The pectoral spine gives a painful jab, so do not hold it by hand.','韓国固有種で、南部の川の上流の石の下にすみます。胸ビレのトゲに刺されると痛いので、手でつかまないようにします。'),('같은 속의 퉁사리는 멸종위기 야생생물이라 채집·사육할 수 없습니다. 구별이 어렵다면 데려오지 않습니다.','Its relative the Korean stumpy bullhead (Tungsari) is an endangered species that cannot be collected or kept. If you cannot tell them apart, do not take it.','同属のトゥンサリは絶滅危惧種で採集・飼育できません。見分けがつかない場合は持ち帰らないでください。')],
}
assert set(NOTE)==set(IDS)
ns['NOTE'].update(NOTE)
ns['BOTTOM'].update(i for i in IDS if i not in ('kr_rainbow_gudgeon','kr_spiny_bitterling','kr_kumgang_minnow','kr_floating_goby'))
for L,f in [('ko','guide.html'),('en','en/guide.html'),('ja','ja/guide.html')]:
    g=open(R+f,encoding='utf-8').read()
    if 'id="kr_longnose_barbel"' in g: print('skip',f); continue
    a=g.find('<article class="card g" id="kr_dark_goby"'); assert a>0
    b=g.find('</article>',a)+len('</article>')
    g=g[:b]+'\n'+'\n'.join(ns['card'](i,L) for i in IDS)+g[b:]
    g,c1=re.subn(r'(data-cat="native">[^<]*<small>)49(</small>)',r'\g<1>%d\2'%(49+n),g); g,c2=re.subn(r'(data-cat="all">[^<]*<small>)266(</small>)',r'\g<1>%d\2'%(266+n),g)
    assert c1==1 and c2==1
    k=g.count('182종')+g.count('182 animals')+g.count('182種'); assert k>=1,(f,k)
    g=g.replace('182종','%d종'%(182+n)).replace('182 animals','%d animals'%(182+n)).replace('182種','%d種'%(182+n))
    open(R+f,'w',encoding='utf-8').write(g); print('ok',f,g.count('class="card g"'),k)
for f in ['about.html','en/about.html','ja/about.html']:
    g=open(R+f,encoding='utf-8').read(); h=g.replace('182종의 수온','%d종의 수온'%(182+n)).replace('182 species of','%d species of'%(182+n)).replace('など182種','など%d種'%(182+n))
    assert h!=g,f; open(R+f,'w',encoding='utf-8').write(h)
print('done')
