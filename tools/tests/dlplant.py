import json,subprocess,urllib.parse,os,sys,time
D=sys.argv[1]
Q={'pl_javafern_narrow': 'Microsorum pteropus narrow', 'pl_javafern_trident': 'Microsorum pteropus trident', 'pl_buce_red': 'Bucephalandra aquarium', 'pl_anubias_coffeefolia': 'Anubias coffeefolia', 'pl_weeping_moss': 'Vesicularia ferriei', 'pl_subwassertang': 'Lomariopsis lineata', 'pl_azolla': 'Azolla japonica', 'pl_water_hyacinth': 'Eichhornia crassipes', 'pl_mosaic': 'Ludwigia sedioides', 'pl_rotala_macrandra': 'Rotala macrandra', 'pl_ludwigia_arcuata': 'Ludwigia arcuata', 'pl_alternanthera_mini': 'Alternanthera reineckii', 'pl_proserpinaca': 'Proserpinaca palustris', 'pl_pogostemon_stellatus': 'Pogostemon stellatus', 'pl_eriocaulon': 'Eriocaulon cinereum', 'pl_crypto_balansae': 'Cryptocoryne crispatula balansae', 'pl_potamogeton': 'Potamogeton crispus', 'pl_eleocharis_vivipara': 'Eleocharis vivipara', 'pl_rotala_hra': "Rotala rotundifolia H'Ra", 'pl_pellia': 'Monosolenium tenerum', 'pl_hydrocotyle_trip': 'Hydrocotyle tripartita'}
UA='reference-check/1.0'
mf=D+'/meta.json'; meta=json.load(open(mf)) if os.path.exists(mf) else {}
for pid,q in Q.items():
    if os.path.exists(f'{D}/ph/{pid}_0.jpg'): continue
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','generator':'search','gsrsearch':q+' filetype:bitmap','gsrnamespace':6,'gsrlimit':6,'prop':'imageinfo','iiprop':'url|extmetadata','iiurlwidth':330})
    r=''
    for att in range(5):
        time.sleep(3+att*20)
        r=subprocess.run(['curl','-sS','-m','30','-A',UA,u],capture_output=True,text=True).stdout
        if r.startswith('{'): break
    try: pages=sorted(json.loads(r).get('query',{}).get('pages',{}).values(),key=lambda p:p.get('index',99))
    except Exception as e: print(pid,'ERR',r[:100],flush=True); continue
    n=0; meta[pid]=[]
    for p in pages:
        ii=p.get('imageinfo',[{}])[0]; t=ii.get('thumburl')
        if not t or n>=3: continue
        f=f'{D}/ph/{pid}_{n}.jpg'
        for a2 in range(3):
            time.sleep(2+a2*25); subprocess.run(['curl','-sS','-m','40','-A',UA,'-o',f,t])
            if os.path.exists(f) and os.path.getsize(f)>3000: break
        if os.path.exists(f) and os.path.getsize(f)>3000:
            meta[pid].append({'title':p['title'],'page':ii.get('descriptionurl'),'lic':ii.get('extmetadata',{}).get('LicenseShortName',{}).get('value')}); n+=1
    print(pid,n,flush=True); json.dump(meta,open(mf,'w'),ensure_ascii=False)
print('DL-DONE')
