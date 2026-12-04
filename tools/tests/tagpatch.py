import glob,sys
R='/home/user/aquaplanner/'
s=open(R+'index.html',encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    if s.count(a)!=n: sys.exit(f'{s.count(a)}!={n}: {a[:60]}')
    s=s.replace(a,b)
rep('<span id="txtBrandMeaning">수조(어항)를 다 담다</span>','<span id="txtBrandMeaning">수조를 다 담다</span>')
rep("L('수조(어항)를 다 담다', '“All of the tank”', '「水槽をまるごと」')","L('수조를 다 담다', 'all-in-one tank', '水槽をまるごと')")
rep('<span id="txtFooter">어항 레이아웃 & 물고기 생태 시뮬레이터</span>','<span id="txtFooter">어항 시뮬레이터</span>')
rep("footer: '어항 레이아웃 & 물고기 생태 시뮬레이터',","footer: '어항 시뮬레이터',")
rep("footer: 'Aquarium Layout & Fish Ecosystem Simulator',","footer: 'Aquarium Simulator',")
rep("footer: '水槽レイアウト＆魚類生態シミュレーター',","footer: '水槽シミュレーター',")
open(R+'index.html','w',encoding='utf-8').write(s)
pairs=[('<b>수조다</b> — 수조(어항)를 다 담다 · 수조를 디자인하다 · 어항 레이아웃 &amp; 물고기 생태 시뮬레이터 · Designed','<b>수조다</b> — 어항 시뮬레이터 · Designed'),
('<b>Sujoda</b> — Korean for “all of the tank”: plan and design your aquarium · Aquarium Layout &amp; Fish Ecosystem Simulator · Designed','<b>Sujoda</b> — Aquarium Simulator · Designed'),
('<b>Sujoda（スジョダ）</b> — 韓国語で「水槽をまるごと詰め込む・水槽をデザインする」 · 水槽レイアウト＆魚類生態シミュレーター · Designed','<b>Sujoda（スジョダ）</b> — 水槽シミュレーター · Designed')]
n=0
for f in glob.glob(R+'**/*.html',recursive=True):
    t=open(f,encoding='utf-8').read(); u=t
    for a,b in pairs: u=u.replace(a,b)
    if u!=t: open(f,'w',encoding='utf-8').write(u); n+=1
print('ok',n)
