# r163: search-facing title and description say "어항·수조 시뮬레이터" outright
R='/home/user/aquaplanner/'; SP='__TESTDIR__/'
OT='수조다 | 어항 레이아웃·물고기 생태 시뮬레이터'; NT='수조다 | 어항·수조 시뮬레이터 – 레이아웃과 물고기 궁합 미리보기'
OD='수초·유목 배치와 물고기·새우·거북이 궁합, 수온·pH, 여과, 전기세까지 미리 계산하는 무료 어항 설계 도구.'
ND='무료 어항·수조 시뮬레이터. 수초·유목 레이아웃을 꾸미고 물고기·새우·거북이 합사 궁합, 수온·pH, 여과, 전기세를 사기 전에 미리 확인하세요.'
s=open(R+'index.html',encoding='utf-8').read()
assert s.count(OT)==2 and s.count(OD)==3,(s.count(OT),s.count(OD))
s=s.replace(OT,NT).replace(OD,ND)
for a,b in [('class="sr-only">어항 레이아웃 & 물고기 생태 시뮬레이터</span>','class="sr-only">어항·수조 시뮬레이터 – 레이아웃과 물고기 궁합 미리보기</span>'),
            ("brandTitle: '어항 레이아웃 & 물고기 생태 시뮬레이터',","brandTitle: '어항·수조 시뮬레이터 – 레이아웃과 물고기 궁합 미리보기',"),
            ("brandTitle: 'Aquarium Layout & Fish Ecosystem Simulator',","brandTitle: 'Aquarium Simulator & Tank Planner – Layout and Fish Compatibility',"),
            ("brandTitle: '水槽レイアウト＆魚類生態シミュレーター',","brandTitle: '水槽シミュレーター – レイアウトと魚の相性チェック',")]:
    assert s.count(a)==1,a; s=s.replace(a,b)
open(R+'index.html','w',encoding='utf-8').write(s)
m=open(SP+'mklang.py',encoding='utf-8').read()
for a,b in [(OT,NT),(OD,ND),('Sujoda | Aquarium Layout &amp; Fish Ecosystem Simulator','Sujoda | Aquarium Simulator &amp; Tank Planner – Layout and Fish Compatibility'),
            ('A free aquarium planner: lay out plants','A free aquarium simulator and tank planner: lay out plants'),
            ('スジョダ | 水槽レイアウト＆魚類生態シミュレーター','スジョダ | 水槽シミュレーター – レイアウトと魚の相性チェック'),
            ('水草・流木の配置、魚・エビ・カメの相性、水温・pH、ろ過、電気代まで事前に計算できる無料の水槽設計ツール。','無料の水槽シミュレーター。水草・流木のレイアウトを作り、魚・エビ・カメの混泳相性、水温・pH、ろ過、電気代を買う前に確認できます。')]:
    assert m.count(a)==1,a; m=m.replace(a,b)
open(SP+'mklang.py','w',encoding='utf-8').write(m); print('ok')
