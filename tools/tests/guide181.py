import re, html
R='/home/user/aquaplanner/'
s=open(R+'index.html',encoding='utf-8').read()
PL=['pl_javafern_narrow','pl_javafern_trident','pl_buce_red','pl_anubias_coffeefolia','pl_weeping_moss','pl_subwassertang','pl_azolla','pl_water_hyacinth','pl_mosaic','pl_rotala_hra','pl_rotala_macrandra','pl_ludwigia_arcuata','pl_alternanthera_mini','pl_proserpinaca','pl_pogostemon_stellatus','pl_eriocaulon','pl_crypto_balansae','pl_potamogeton','pl_eleocharis_vivipara']
def obj(i): return re.search(r"\{ id: '"+i+r"'.*?\},?\n",s).group(0)
def nm(t,key='name'):
    m=re.search(key+r": \{ ko: '((?:[^'\\]|\\.)*)', en: '((?:[^'\\]|\\.)*)', ja: '((?:[^'\\]|\\.)*)' \}",t); return tuple(x.replace("\\'","'") for x in m.groups())
ZONE={'fg':('전경','Foreground','前景'),'mg':('중경','Midground','中景'),'bg':('후경','Background','後景'),'fl':('부상','Floating','浮き草')}
IMG="loading=\"lazy\" decoding=\"async\" onerror=\"this.onerror=null;this.classList.add('noimg');this.alt='';this.src='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEAAAAALAAAAAABAAEAAAIBRAA7'\""
def card(i,L):
    t=obj(i); ko,en,ja=nm(t); li=['ko','en','ja'].index(L)
    zone=re.search(r"zone: '(\w+)'",t).group(1); co2=nm(t,'co2Need')[li]; lt=nm(t,'lightNeed')[li]; d=nm(t,'desc')[li]
    title=[ko,en,ja][li]; pre='' if L=='ko' else '../'
    sub={'ko':f'{en} · 수초','en':'Plants','ja':f'{en} · 水草'}[L]; alt={'ko':f'{ko} 일러스트','en':f'{en} illustration','ja':f'{ja} イラスト'}[L]; lab={'ko':'조명','en':'Light','ja':'照明'}[L]
    q=f'{ko} {en.lower()} {ja}'
    return (f'<article class="card g" id="{i}" data-cat="plant" data-q="{html.escape(q)}">\n<img src="{pre}img/{i}.jpg" width="480" height="300" {IMG} alt="{html.escape(alt)}">\n'
      f'<h3>{html.escape(title)}</h3><div class="en">{html.escape(sub)}</div>\n<span class="tag">{ZONE[zone][li]}</span><dl><dt>CO₂</dt><dd>{co2}</dd><dt>{lab}</dt><dd>{lt}</dd></dl><p class="muted" style="margin:4px 0 0">{html.escape(d)}</p></article>')
for L,f in [('ko','guide.html'),('en','en/guide.html'),('ja','ja/guide.html')]:
    g=open(R+f,encoding='utf-8').read(); assert 'id="pl_rotala_hra"' not in g
    ref=g[g.find('<article class="card g" id="pl_flame_moss"'):]; ref=ref[:ref.find('</article>')+10]
    mine=card('pl_flame_moss',L); assert ref==mine,(ref,mine)   # same markup as the existing cards
    a=g.find('<article class="card g" id="pl_flame_moss"'); b=g.find('</article>',a)+len('</article>')
    g=g[:b]+'\n'+'\n'.join(card(i,L) for i in PL)+g[b:]
    for x,y in [('수초 62종','수초 81종'),('62 plants','81 plants'),('水草62種','水草81種'),('<small>284</small>','<small>303</small>'),('<small>62</small>','<small>81</small>')]: g=g.replace(x,y)
    open(R+f,'w',encoding='utf-8').write(g); print('ok',f,g.count('data-cat="plant"'),g.count('class="card g"'))
