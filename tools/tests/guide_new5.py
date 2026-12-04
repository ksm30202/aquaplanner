import re
SP='__TESTDIR__/'
src=open(SP+'guide_add3.py',encoding='utf-8').read().split('GROUPS=')[0]
ns={}; exec(src,ns)
R='/home/user/aquaplanner/'
ns['s']=open(R+'index.html',encoding='utf-8').read()
ns['CAT']['tropical']=('열대어','Tropical fish','熱帯魚')
NOTE={
'tr_guppy_fancy':[('여러 품종이 섞여 태어난 구피로, 고정구피보다 튼튼하고 수온·수질 적응 폭이 넓어 첫 어항에 잘 맞습니다.','Guppies of mixed strains: hardier than fixed strains and more tolerant of temperature and water, so a good first fish.','いろいろな品種が混ざって生まれたグッピーで、固定品種より丈夫で水温・水質の適応幅が広く、最初の水槽に向きます。'),('번식이 매우 쉬워 금방 늘어나므로 수컷만 기르거나 암수 비율을 맞추고, 새끼가 숨을 수초를 넉넉히 둡니다.','They breed very easily and multiply fast — keep males only or balance the sexes, and give fry plenty of plants to hide in.','繁殖がとても簡単ですぐ増えるので、オスだけにするか雌雄の比率を整え、稚魚が隠れる水草を多めに。')],
'tr_ram_electric_blue':[('저먼 블루 라미레지의 온몸이 파랗게 발색하는 개량 품종입니다. 수질 악화와 급격한 변화에 민감해 약산성의 깨끗한 물과 은신처가 필요합니다.','A selectively bred ram coloured electric blue all over. Sensitive to dirty water and sudden changes; needs clean, slightly acidic water and hiding places.','ジャーマン・ラミレジィの全身が青く発色する改良品種。水質悪化や急変に敏感で、弱酸性のきれいな水と隠れ家が必要です。'),('26~30°C의 다소 높은 수온을 좋아하므로 함께 기를 물고기도 고수온에 맞는 종으로 고릅니다.','Likes it warm (26–30°C), so choose tankmates that like warm water too.','26〜30°Cのやや高めの水温を好むので、混泳魚も高水温に合う種を選びます。')],
'tr_betta_albimarginata':[('수컷이 알을 입에 품어 부화시키는 마우스브리더 원종 베타입니다. 수컷은 지느러미 가장자리가 흰빛으로 빛나고, 개량 베타보다 지느러미가 짧습니다.','A wild mouthbrooding betta: the male carries the eggs in his mouth until they hatch. Males show white-edged fins; fins are shorter than show bettas.','オスが卵を口に含んで孵化させるマウスブルーダーの原種ベタ。オスはヒレの縁が白く輝き、改良ベタよりヒレが短いです。'),('낮은 pH의 연수(블랙워터)와 어두운 조명, 부상초 그늘을 좋아합니다. 뛰어오르므로 뚜껑을 덮습니다.','Prefers soft, low-pH (blackwater) conditions, dim light and shade from floating plants. Keep a lid on — it jumps.','低pHの軟水（ブラックウォーター）、暗めの照明、浮草の日陰を好みます。飛び出すのでフタを。')],
'tr_silver_arowana':[('수면 가까이를 유유히 헤엄치는 대형 육식어로, 다 자라면 90cm 가까이 커져 수 미터 규모의 대형 수조가 필요합니다.','A large carnivore that cruises near the surface; it can reach about 90cm and needs a tank several metres long.','水面近くを悠々と泳ぐ大型肉食魚で、成長すると90cm近くになり数メートル級の大型水槽が必要です。'),('먹이를 향해 수면 위로 뛰어오르므로 무거운 뚜껑이 필수이고, 입에 들어가는 작은 물고기는 잡아먹습니다.','It leaps for food, so a heavy lid is essential, and it eats any fish that fits in its mouth.','餌に向かって水面から跳ねるので重いフタが必須で、口に入る小魚は食べてしまいます。')],
'tr_motoro_ray':[('등의 주황색 눈 무늬가 특징인 담수 가오리로, 바닥을 기듯 헤엄칩니다. 최소 4자, 다 자라면 6자 이상의 수조와 강력한 여과가 필요합니다.','A freshwater stingray with orange eyespots on its back that glides over the bottom. Needs at least 120cm, 180cm+ once grown, and strong filtration.','背中のオレンジの目玉模様が特徴の淡水エイで、底を這うように泳ぎます。最低120cm、成長後は180cm以上の水槽と強力なろ過が必要です。'),('꼬리 가시에 독이 있어 손을 넣을 때 조심하고, 바닥은 고운 모래로 깔아 배가 다치지 않게 합니다.','The tail spine is venomous — take care with your hands — and use fine sand so its belly is not scratched.','尾の棘に毒があるので手を入れる時は注意し、お腹を傷つけないよう底は細かい砂に。')],
}
ns['NOTE'].update(NOTE)
ns['BOTTOM'].add('tr_motoro_ray')
IDS=list(NOTE); n=len(IDS)
for L,f in [('ko','guide.html'),('en','en/guide.html'),('ja','ja/guide.html')]:
    g=open(R+f,encoding='utf-8').read()
    if 'id="tr_motoro_ray"' in g: print('skip',f); continue
    a=g.find('<article class="card g" id="tr_guppy_pairi"'); assert a>0
    b=g.find('</article>',a)+len('</article>')
    g=g[:b]+'\n'+'\n'.join(ns['card'](i,L) for i in IDS)+g[b:]
    g=re.sub(r'(data-cat="tropical">[^<]*<small>)94(</small>)',r'\g<1>%d\2'%(94+n),g); g=re.sub(r'(data-cat="all">[^<]*<small>)261(</small>)',r'\g<1>%d\2'%(261+n),g)
    g=g.replace('177종','%d종'%(177+n)).replace('177 animals','%d animals'%(177+n)).replace('177種','%d種'%(177+n))
    open(R+f,'w',encoding='utf-8').write(g); print('ok',f,g.count('class="card g"'))
for f in ['about.html','en/about.html','ja/about.html']:
    g=open(R+f,encoding='utf-8').read().replace('177종의 수온','%d종의 수온'%(177+n)).replace('177 species of','%d species of'%(177+n)).replace('など177種','など%d種'%(177+n)); open(R+f,'w',encoding='utf-8').write(g)
