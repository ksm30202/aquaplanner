import json
S='__TESTDIR__/'
E={'ko':{'tr_goldfish':(0,'다 자란 크기를 기준으로 어항을 넉넉하게 잡고(아래 표 참고), 여과기는 한 단계 큰 것을 쓰세요.'),'tr_ramirezi':(1,'60cm 이하 어항에서는 암수 한 쌍만 기르고, 평평한 돌과 수초로 영역을 나눠 주세요. 아래 표의 마릿수는 수질 부담 기준이며, 여러 쌍은 영역을 나눌 수 있는 넓은 어항에서만 가능합니다.'),'tr_dwarf_gourami':(0,'수컷은 한 마리만 두거나, 넓은 어항에서 암컷과 함께 기르세요. 아래 표의 마릿수는 수질 부담 기준이며 수컷 수가 아닙니다.')},
'en':{'tr_goldfish':(0,'Size the tank generously for the adult fish (see the table below) and choose a filter one size up.'),'tr_ramirezi':(1,'In tanks of 60 cm or less keep a single pair and divide the space with flat stones and plants. The numbers in the table below reflect water-quality load; several pairs need a large tank where territories can be separated.'),'tr_dwarf_gourami':(0,'Keep a single male, or a male with females in a roomy tank. The numbers in the table below reflect water-quality load, not how many males can share a tank.')},
'ja':{'tr_goldfish':(0,'成魚の大きさを基準に水槽は余裕をもって選び（下の表を参照）、フィルターはひとまわり大きなものを使います。'),'tr_ramirezi':(1,'60cm以下の水槽ではペア1組だけにし、平らな石や水草で縄張りを分けます。下の表の匹数は水質への負担を基準にしたもので、複数ペアは縄張りを分けられる広い水槽に限ります。'),'tr_dwarf_gourami':(0,'オスは1匹だけにするか、広い水槽でメスと一緒に飼います。下の表の匹数は水質への負担を基準にしたもので、オスの数ではありません。')}}
for l,e in E.items():
    p=S+'fishnotes.%s.json'%l; d=json.load(open(p,encoding='utf8'))
    for i,(k,v) in e.items(): d[i]['care'][k]=v
    json.dump(d,open(p,'w',encoding='utf8'),ensure_ascii=False,indent=1)
