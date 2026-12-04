import re, sys
SP='__TESTDIR__/'
src=open(SP+'guide_add3.py',encoding='utf-8').read().split('GROUPS=')[0]
ns={}; exec(src,ns)
R='/home/user/aquaplanner/'
ns['s']=open(R+'index.html',encoding='utf-8').read()
ns['CAT']['tropical']=('열대어','Tropical fish','熱帯魚')
C=('구피는 성격이 온순하고 번식이 쉬워 입문용으로 많이 기르지만, 금방 늘어나므로 수컷만 기르거나 암수 비율(수컷 1 : 암컷 2~3)을 맞추고 개체 수를 관리합니다.','Guppies are gentle and breed easily, which makes them a favourite first fish; they multiply fast, so keep males only or about one male to two or three females and manage numbers.','グッピーはおとなしく繁殖も簡単で入門魚として人気ですが、すぐ増えるのでオスだけにするか、オス1：メス2〜3の比率で数を管理します。')
NOTE={
'tr_guppy_full_black':[('몸과 지느러미가 모두 검은 품종입니다. 어두운 바닥재·배경에서는 잘 안 보이므로 밝은 모래나 수초 앞에서 돋보입니다.','Body and fins are black all over; it stands out best against light sand or green plants rather than a dark background.','体もヒレも黒一色の品種です。暗い底床では目立たないので、明るい砂や水草の前で映えます。'),C],
'tr_guppy_albino_red':[('색소가 빠진 알비노라 눈이 붉습니다. 강한 빛을 눈부셔하는 편이라 은신처가 되는 수초를 넉넉히 두면 좋습니다.','An albino strain with red eyes; it tends to dislike very strong light, so give it plenty of plant cover.','色素が抜けたアルビノで目が赤い品種です。強い光をまぶしがるので、隠れ家になる水草を多めに。'),C],
'tr_guppy_blue_grass':[('꼬리에 풀씨를 뿌린 듯한 잔점이 있는 "그라스" 무늬의 파란 계통입니다.','A blue strain with the "grass" tail: fine speckles scattered like grass seed.','尾に草の種をまいたような細かい点がある「グラス」柄の青い系統です。'),C],
'tr_guppy_red_grass':[('은회색 몸에 붉은 그라스 꼬리가 대비되는 계통입니다.','A silvery body set off by a red, finely speckled grass tail.','銀灰色の体に赤いグラスの尾が映える系統です。'),C],
'tr_guppy_yellow_grass':[('노란 그라스 꼬리를 가진 계통으로, 밝은 조명 아래에서 꼬리 색이 잘 드러납니다.','A yellow grass-tail strain whose colour shows best under bright light.','黄色いグラスの尾を持つ系統で、明るい照明の下で色がよく出ます。'),C],
'tr_guppy_blue_mosaic':[('꼬리 밑동에 검은 얼룩이 그물처럼 번지는 "모자이크" 무늬의 파란 계통입니다.','A blue strain with the "mosaic" tail: dark blotches spreading like a net from the base.','尾の付け根に黒い斑がまだらに広がる「モザイク」柄の青い系統です。'),C],
'tr_guppy_red_mosaic':[('붉은 꼬리에 검은 모자이크 무늬가 들어간 계통입니다.','A red tail with the dark mosaic pattern.','赤い尾に黒いモザイク柄が入る系統です。'),C],
'tr_guppy_tuxedo':[('몸 뒤쪽 절반이 검은 "하프블랙(턱시도)"에 붉은 꼬리를 가진 계통으로, 암컷도 몸 뒤쪽이 검게 나타납니다.','A "half black" (tuxedo) strain: the back half of the body is black, with a red tail; females show the black half too.','体の後ろ半分が黒い「ハーフブラック（タキシード）」に赤い尾の系統で、メスにも黒い部分が出ます。'),C],
'tr_guppy_tuxedo_blue':[('하프블랙 몸에 파란 꼬리가 들어간 계통입니다.','A half-black body with a blue tail.','ハーフブラックの体に青い尾の系統です。'),C],
'tr_guppy_cobra':[('몸과 꼬리에 뱀 비늘 같은 물결무늬가 있는 "코브라(스네이크스킨)" 계통입니다.','A "cobra" (snakeskin) strain with wavy, snake-like markings over body and tail.','体と尾に蛇のうろこのような波模様がある「コブラ（スネークスキン）」系統です。'),C],
'tr_guppy_koi':[('흰 몸에 붉은 머리와 꼬리가 비단잉어처럼 보이는 계통입니다.','White body with a red head and tail, like a koi carp.','白い体に赤い頭と尾が錦鯉のように見える系統です。'),C],
'tr_guppy_japan_blue':[('몸 앞쪽에 푸른 금속광택이 도는 계통입니다.','A strain with a metallic blue sheen over the front of the body.','体の前半に青い金属光沢が出る系統です。'),C],
'tr_guppy_moscow':[('몸 전체가 짙은 남색인 계통으로, 꼬리까지 같은 색이 이어집니다.','Deep navy blue all over, tail included.','全身が濃い紺色で、尾まで同じ色が続く系統です。'),C],
'tr_guppy_platinum':[('몸 전체가 흰빛 금속광택을 띠는 계통입니다.','A strain with a white, platinum-like sheen all over.','全身が白い金属光沢を帯びる系統です。'),C],
'tr_guppy_dumbo_red':[('가슴지느러미가 코끼리 귀처럼 크게 자라는 "덤보 이어" 계통입니다. 큰 지느러미가 뜯기지 않도록 지느러미를 뜯는 물고기와는 합사하지 않습니다.','A "dumbo ear" strain whose pectoral fins grow large like elephant ears; keep away from fin-nipping fish.','胸ビレが象の耳のように大きくなる「ダンボイヤー」系統です。ヒレをかじる魚とは混泳させません。'),C],
'tr_guppy_leopard':[('노란 몸과 꼬리에 표범 같은 굵은 검은 점이 있는 계통입니다.','Yellow body and tail with bold, leopard-like dark spots.','黄色い体と尾にヒョウのような太い黒点がある系統です。'),C],
'tr_guppy_monkey_banana':[('노란 몸에 배가 투명하게 비치는 짧은 몸(숏바디)의 계통으로, 국내에서는 "피카츄", "골든 글라스벨리 숏바디"로도 불립니다. 사육 난이도는 일반 구피와 같습니다.','A yellow, short-bodied strain with a see-through belly, also sold in Korea as "Pikachu" or "golden glass-belly short body"; as easy to keep as any guppy.','黄色い体でお腹が透ける短い体型（ショートボディ）の系統で、韓国では「ピカチュウ」「ゴールデン・グラスベリー・ショートボディ」とも呼ばれます。飼育は普通のグッピーと同じです。'),C],
'tr_guppy_pairi':[('국내 쇼핑몰에서 쓰이는 유통명입니다. 판매처마다 같은 이름으로 다른 계통을 팔 수 있으니 구입 전 사진으로 색과 무늬를 확인하세요.','A trade name used by Korean shops; the same name can be used for different strains, so check photos of the colour and pattern before buying.','韓国のショップで使われる流通名です。同じ名前で別の系統が売られることもあるので、購入前に写真で色と柄を確認してください。'),C],
}
ns['NOTE'].update(NOTE)
IDS=list(NOTE)
n=len(IDS)
for L,f in [('ko','guide.html'),('en','en/guide.html'),('ja','ja/guide.html')]:
    g=open(R+f,encoding='utf-8').read()
    if 'id="tr_guppy_full_black"' in g: print('skip',f); continue
    a=g.find('<article class="card g" id="tr_guppy"'); assert a>0,f
    b=g.find('</article>',a)+len('</article>')
    g=g[:b]+'\n'+'\n'.join(ns['card'](i,L) for i in IDS)+g[b:]
    g=re.sub(r'(data-cat="tropical">[^<]*<small>)76(</small>)',r'\g<1>%d\2'%(76+n),g); g=re.sub(r'(data-cat="all">[^<]*<small>)243(</small>)',r'\g<1>%d\2'%(243+n),g)
    g=g.replace('159종','%d종'%(159+n)).replace('159 animals','%d animals'%(159+n)).replace('159種','%d種'%(159+n))
    open(R+f,'w',encoding='utf-8').write(g); print('ok',f,g.count('class="card g"'))
for f in ['about.html','en/about.html','ja/about.html']:
    g=open(R+f,encoding='utf-8').read().replace('159종의 수온','%d종의 수온'%(159+n)).replace('159 species of','%d species of'%(159+n)).replace('など159種','など%d種'%(159+n)); open(R+f,'w',encoding='utf-8').write(g)
print(n)
