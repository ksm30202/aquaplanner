import sys,os,re,html,json,importlib.util
V=sys.argv[1]
spec=importlib.util.spec_from_file_location('names',V+'/names.py'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
sp={o['id']:o for o in json.load(open(V+'/species.json',encoding='utf8'))}
n0=n1=0
for sid,n in m.NAMES.items():
    if not sid.startswith(('tr_','wn_')): continue
    f=V+'/sf/'+n.replace(' ','-')+'.html'; o=sp.get(sid)
    if not o or not os.path.exists(f) or os.path.getsize(f)<5000: print(sid,n,'NOPAGE'); n0+=1; continue
    t=open(f,encoding='utf8',errors='replace').read()
    x=re.sub(r'<script.*?</script>|<style.*?</style>','',t,flags=re.S); x=html.unescape(re.sub(r'<[^>]+>',' ',x)); x=re.sub(r'\s+',' ',x)
    i=x.find('Quick facts')
    if i<0: print(sid,n,'NOFIELDS',x[:60]); n0+=1; continue
    q=x[i:i+400]; n1+=1
    ms=re.search(r'Max size (\d+(?:\.\d+)?)(?:[–-](\d+(?:\.\d+)?))? mm (\w+)',q); aq=re.search(r'Aquarium size (\d+) × (\d+) cm',q)
    tc=re.search(r'Temp (\d+(?:\.\d+)?)[–-](\d+(?:\.\d+)?) °C',q); pc=re.search(r'pH (\d(?:\.\d+)?)[–-](\d(?:\.\d+)?)',q)
    tl=None
    if ms: tl=float(ms.group(2) or ms.group(1))/10*(1.2 if ms.group(3)=='SL' else 1)
    need=o['size']*4.5; appw=next((w for w in (30,45,60,90,120) if w>=need),999)
    fl=[]
    if tl and (o['size']>tl*1.25 or o['size']<tl*0.6): fl.append('SIZE')
    if tc:
        a,b=float(tc.group(1)),float(tc.group(2))
        if o['t'][0]>b or o['t'][1]<a: fl.append('TEMP!!')
        elif o['t'][0]<a-2.5 or o['t'][1]>b+2.5: fl.append('temp')
    if pc:
        a,b=float(pc.group(1)),float(pc.group(2))
        if o['ph'][0]>b or o['ph'][1]<a: fl.append('PH!!')
        elif o['ph'][0]<a-0.8 or o['ph'][1]>b+0.8: fl.append('ph')
    if aq:
        w=int(aq.group(1))
        if appw<w*0.7: fl.append('TANK-app-smaller')
        elif appw>w*1.6: fl.append('tank-app-bigger')
    print(' | '.join(str(v) for v in [sid,o['ko'][:14],o['size'],'SF~%.1fTL'%tl if tl else '-',o['t'],tc.group(0)[5:] if tc else '-',o['ph'],pc.group(0)[3:] if pc else '-','app>=%d'%appw,'SF '+aq.group(0)[14:] if aq else '-',','.join(fl)]))
print('pages',n1,'missing',n0)
