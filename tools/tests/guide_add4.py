import re, html, sys
sys.path.insert(0,'__TESTDIR__')
import importlib.util
spec=importlib.util.spec_from_file_location('g3','__TESTDIR__/guide_add3.py')
# reuse card() from guide_add3 without running its main loop: exec only definitions
src=open(spec.origin,encoding='utf-8').read().split('GROUPS=')[0]
ns={}; exec(src,ns)
R='/home/user/aquaplanner/'
ns['s']=open(R+'index.html',encoding='utf-8').read()
ns['CAT']['tropical']=('열대어','Tropical fish','熱帯魚')
NOTE={
'tr_cory_hastatus':[('코리도라스 중 가장 작은 종 가운데 하나로, 다른 코리와 달리 바닥보다 중층에 무리 지어 떠서 헤엄치는 시간이 깁니다.','One of the smallest corydoras. Unlike most cories it spends much of its time hovering in midwater in a group.','コリドラスの中でも特に小さな種類で、ほかのコリと違い中層に群れで浮かんで泳ぐ時間が長いのが特徴です。'),('입이 작아 고운 가루 사료나 브라인 쉬림프가 잘 맞고, 큰 물고기와는 합사하지 않습니다.','Its mouth is tiny, so fine powdered food or baby brine shrimp suit it; avoid large tankmates.','口が小さいので細かいパウダー状の餌やブラインシュリンプが向いており、大きな魚とは混泳させません。')],
'tr_cory_habrosus':[('하스타투스·피그미와 함께 3대 소형 코리도라스로 불립니다. 바닥 생활을 주로 하며 고운 모래 바닥을 좋아합니다.','One of the three popular dwarf cories with the hastatus and pygmy. It stays mainly on the bottom and likes fine sand.','ハステータス・ピグミーと並ぶ小型コリドラスの代表種です。主に底で暮らし、細かい砂底を好みます。')],
'tr_cory_albino':[('브론즈 코리도라스의 알비노 품종으로 튼튼하고 수질 적응 폭이 넓어 입문용으로 많이 기릅니다.','An albino form of the bronze cory: hardy, adaptable and a common beginner choice.','アエネウスのアルビノ品種で丈夫、水質への適応範囲も広く、入門種として人気です。'),('여러 마리가 모여 바닥을 훑으며 남은 먹이를 먹으므로 가라앉는 먹이를 따로 챙겨 줍니다.','Groups sift the bottom for leftovers, so give sinking food as well.','群れで底をつつきながら食べ残しを食べるので、沈下性の餌も与えます。')],
'tr_cory_peppered':[('조금 낮은 수온에도 강해 히터 설정을 낮게 두는 어항에도 어울립니다. 몸의 후추 같은 반점이 이름의 유래입니다.','Tolerates slightly cooler water, so it suits tanks kept at lower temperatures. The pepper-like spots give it its name.','やや低めの水温にも強く、ヒーター設定を低めにした水槽にも合います。こしょうのような斑点が名前の由来です。')],
'tr_penguin':[('몸 가운데에서 꼬리 아래쪽까지 이어지는 검은 줄이 하키 스틱처럼 보입니다. 비스듬히 머리를 든 자세로 헤엄치는 모습이 특징입니다.','A black stripe runs from mid-body into the lower tail lobe like a hockey stick, and it swims with its head slightly raised.','体の中央から尾びれの下まで続く黒いラインがホッケースティックのように見え、頭を少し上げた姿勢で泳ぎます。')],
'tr_diamond_tetra':[('자라면서 비늘이 다이아몬드처럼 반짝이고 수컷의 지느러미가 길어집니다. 약산성 물과 어두운 바닥에서 색이 잘 올라옵니다.','As it matures its scales sparkle like diamonds and males grow longer fins. Colors show best over soft, slightly acidic water and a dark floor.','成長するとうろこがダイヤモンドのように輝き、オスはヒレが長くなります。弱酸性の水と暗めの底床で色が映えます。')],
'tr_headtail':[('눈 위와 꼬리 밑동의 주황빛 점이 빛을 받으면 반사되어 반짝입니다. 튼튼하고 무리 지어 헤엄쳐 입문용으로 좋습니다.','Orange spots above the eye and at the tail base reflect light like lamps. Hardy and a good schooling fish for beginners.','目の上と尾の付け根のオレンジの点が光を反射して輝きます。丈夫で群れで泳ぐので入門向きです。')],
'tr_black_skirt':[('튼튼하고 수온 적응 범위가 넓지만, 지느러미를 뜯는 습성이 있어 베타·구피·엔젤처럼 지느러미가 긴 물고기와는 합사하지 않습니다.','Hardy and tolerant of a wide range of temperatures, but it can nip fins, so do not keep it with long-finned fish such as bettas, guppies or angelfish.','丈夫で水温の適応範囲も広いものの、ヒレをかじる習性があるので、ベタ・グッピー・エンゼルなどヒレの長い魚とは混泳させません。')],
'tr_threadfin':[('수컷의 등·뒷지느러미에 실처럼 긴 줄기가 뻗습니다. 몸이 작고 입도 작아 고운 먹이를 주고, 활발한 대형어와는 따로 기릅니다.','Males grow long thread-like rays on the dorsal and anal fins. It is small with a tiny mouth, so feed fine food and keep it away from boisterous large fish.','オスの背ビレと尻ビレに糸のような長い軟条が伸びます。体も口も小さいので細かい餌を与え、活発な大型魚とは分けて飼います。')],
'tr_blueeye':[('눈 위쪽이 파랗게 빛나는 작은 레인보우피시입니다. 약알칼리성 경수를 좋아하고 수면 가까이에서 무리 지어 헤엄칩니다.','A small rainbowfish whose eyes shine blue on top. It likes slightly alkaline, harder water and schools near the surface.','目の上が青く光る小型のレインボーフィッシュです。弱アルカリ性の硬めの水を好み、水面近くを群れで泳ぎます。')],
'tr_apisto_agassizii':[('약산성 연수를 좋아하는 소형 시클리드입니다. 번식기에는 영역을 지키므로 동굴이나 유목 은신처를 여러 개 둡니다.','A small cichlid that likes soft, acidic water. It defends a territory when breeding, so provide several caves or driftwood hides.','弱酸性の軟水を好む小型シクリッドです。繁殖期には縄張りを守るので、土管や流木の隠れ家をいくつか置きます。'),('수컷 한 마리에 암컷 여러 마리로 기르는 것이 안정적입니다.','One male with several females is the most stable setup.','オス1匹にメス複数で飼うと安定します。')],
'tr_redtail_shark':[('바닥 근처에 영역을 정하고 같은 종이나 비슷한 모양의 물고기를 쫓아다닙니다. 한 마리만 기르고, 은신처를 넉넉히 둡니다.','It claims a territory near the bottom and chases its own kind and similar-looking fish. Keep only one and provide plenty of cover.','底近くに縄張りを持ち、同種や似た形の魚を追い回します。1匹だけ飼い、隠れ家を十分に用意します。'),('자라면 12cm 안팎이 되므로 90cm 이상 수조가 알맞습니다.','It grows to around 12 cm, so a 90 cm or larger tank suits it.','成長すると12cm前後になるので、90cm以上の水槽が適しています。')],
'tr_yoyo':[('몸의 무늬가 "YOYO" 글자처럼 보여 붙은 이름입니다. 무리 지어 지내야 안정되고, 달팽이를 잡아먹으므로 달팽이 수를 줄이는 데 쓰이기도 합니다.','Named for markings that can read like "YOYO". It settles best in a group and eats snails, so it is sometimes used to control them.','体の模様が「YOYO」の文字のように見えることから名付けられました。群れで飼うと落ち着き、貝を食べるので貝の駆除に使われることもあります。'),('낮에는 숨어 있다가 저녁에 활발해지므로 은신처와 고운 모래 바닥을 마련해 줍니다.','It hides by day and becomes active in the evening, so provide hiding places and fine sand.','昼は隠れていて夕方から活発になるので、隠れ家と細かい砂底を用意します。')],
}
ns['NOTE'].update(NOTE)
ns['BOTTOM'].update({'tr_cory_habrosus','tr_cory_albino','tr_cory_peppered','tr_yoyo','tr_redtail_shark'})
IDS=list(NOTE)
for L,f in [('ko','guide.html'),('en','en/guide.html'),('ja','ja/guide.html')]:
    g=open(R+f,encoding='utf-8').read()
    if 'id="tr_cory_hastatus"' in g: print('skip',f); continue
    a=g.find('<article class="card g" id="tr_ranchu"'); b=g.find('</article>',a)+len('</article>')
    g=g[:b]+'\n'+'\n'.join(ns['card'](i,L) for i in IDS)+g[b:]
    g=re.sub(r'(data-cat="tropical">[^<]*<small>)63(</small>)',r'\g<1>76\2',g); g=re.sub(r'(data-cat="all">[^<]*<small>)230(</small>)',r'\g<1>243\2',g)
    g=g.replace('146종','159종').replace('146 animals','159 animals').replace('146種','159種')
    open(R+f,'w',encoding='utf-8').write(g); print('ok',f,g.count('class="card g"'))
for f in ['about.html','en/about.html','ja/about.html']:
    g=open(R+f,encoding='utf-8').read().replace('146종의 수온','159종의 수온').replace('146 species of','159 species of').replace('など146種','など159種'); open(R+f,'w',encoding='utf-8').write(g)
