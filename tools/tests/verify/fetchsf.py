import sys,os,time,subprocess,importlib.util
V=sys.argv[1]
spec=importlib.util.spec_from_file_location('names',V+'/names.py'); m=importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
for sid,n in m.NAMES.items():
    if not sid.startswith(('tr_','wn_')): continue
    f=V+'/sf/'+n.replace(' ','-')+'.html'
    if os.path.exists(f) and os.path.getsize(f)>5000: continue
    subprocess.run(['curl','-s','-L','-m','40','-o',f,'https://www.seriouslyfish.com/species/'+n.lower().replace(' ','-')+'/'])
    time.sleep(1.5)
print('SF-DONE')
