import sys,os,re,html,json,importlib.util
V=sys.argv[1]
spec=importlib.util.spec_from_file_location('names',V+'/names.py'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
sp={o['id']:o for o in json.load(open(V+'/species.json',encoding='utf8'))}
rows=[]
for sid,n in m.NAMES.items():
    f=V+'/fb/'+n.replace(' ','-')+'.html'; o=sp.get(sid)
    if not o: print('NOAPP',sid); continue
    if not os.path.exists(f) or os.path.getsize(f)<5000: rows.append((sid,o['ko'],n,'NOPAGE')); continue
    t=open(f,encoding='utf8',errors='replace').read()
    x=re.sub(r'<script.*?</script>|<style.*?</style>','',t,flags=re.S); x=html.unescape(re.sub(r'<[^>]+>',' ',x)); x=re.sub(r'\s+',' ',x)
    ti=re.search(r'<title>(.*?)</title>',t,re.S); ti=ti.group(1).strip()[:60] if ti else ''
    ml=re.search(r'Max length : ([\d.]+) cm (\w+)',x); cl=re.search(r'common length : ([\d.]+) cm (\w+)',x)
    tp=re.search(r'(-?[\d.]+)°C - ([\d.]+)°C',x); ph=re.search(r'pH range: ([\d.]+) - ([\d.]+)',x)
    di=re.search(r'Faunafri (.*?) Size / Weight',x)
    fl=[]
    if ml:
        mx=float(ml.group(1))
        if o['size']>mx*1.05: fl.append('SIZE>MAX')
        elif o['size']<mx*0.4: fl.append('size<40%max')
    if tp:
        a,b=float(tp.group(1)),float(tp.group(2))
        if o['t'][0]>b or o['t'][1]<a: fl.append('TEMP-DISJOINT')
        elif o['t'][0]<a-4 or o['t'][1]>b+4: fl.append('temp±4')
    if ph:
        a,b=float(ph.group(1)),float(ph.group(2))
        if o['ph'][0]>b or o['ph'][1]<a: fl.append('PH-DISJOINT')
        elif o['ph'][0]<a-0.7 or o['ph'][1]>b+0.7: fl.append('ph±0.7')
    rows.append((sid,o['ko'],n,ti,o['size'],ml.group(1)+ml.group(2) if ml else '-',cl.group(1) if cl else '-',o['t'],tp.group(0) if tp else '-',o['ph'],ph.group(0)[10:] if ph else '-',','.join(fl),(di.group(1)[:110] if di else '')))
for r in rows: print(' | '.join(str(c) for c in r))
