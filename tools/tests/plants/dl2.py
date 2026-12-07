import json,subprocess,urllib.parse,os,sys,time
Q={'pl_hairgrass':'Eleocharis acicularis aquarium','pl_cuba':'Hemianthus callitrichoides','pl_monte':'Micranthemum tweediei','pl_glosso':'Glossostigma elatinoides','pl_moss':'Taxiphyllum barbieri','pl_anubias':'Anubias barteri var. nana','pl_buce':'Bucephalandra','pl_javafern':'Microsorum pteropus','pl_crypto':'Cryptocoryne wendtii','pl_bolbitis':'Bolbitis heudelotii','pl_ludwigia':'Ludwigia palustris red aquarium','pl_vallisneria':'Vallisneria americana aquarium','pl_sword':'Echinodorus amazonicus','pl_hygrophila':'Hygrophila polysperma','pl_hornwort':'Ceratophyllum demersum','pl_frogbit':'Limnobium laevigatum','pl_salvinia':'Salvinia minima','pl_redroot':'Phyllanthus fluitans','pl_waterlettuce':'Pistia stratiotes','pl_dwarf_sag':'Sagittaria subulata','pl_marsilea':'Marsilea crenata','pl_staurogyne':'Staurogyne repens','pl_riccia':'Riccia fluitans','pl_crypto_parva':'Cryptocoryne parva','pl_pogostemon':'Pogostemon helferi','pl_christmas_moss':'Vesicularia montagnei','pl_anubias_barteri':'Anubias barteri','pl_javafern_windelov':'Microsorum pteropus Windelov','pl_crypto_green':'Cryptocoryne wendtii green','pl_sagittaria':'Sagittaria subulata aquarium','pl_blyxa':'Blyxa japonica','pl_alternanthera':'Alternanthera reineckii','pl_tiger_lotus':'Nymphaea lotus aquarium','pl_echinodorus_ozelot':'Echinodorus Ozelot','pl_pearlweed':'Hemianthus micranthemoides','pl_ludwigia_repens':'Ludwigia repens','pl_rotala_rotundifolia':'Rotala rotundifolia','pl_rotala_wallichii':'Rotala wallichii','pl_limnophila':'Limnophila sessiliflora','pl_cabomba':'Cabomba caroliniana','pl_bacopa':'Bacopa caroliniana','pl_water_wisteria':'Hygrophila difformis','pl_vallisneria_spiralis':'Vallisneria spiralis','pl_crinum':'Crinum calamistratum','pl_aponogeton':'Aponogeton crispus','pl_hydrilla':'Hydrilla verticillata','pl_myriophyllum':'Myriophyllum verticillatum','pl_duckweed':'Spirodela polyrhiza','pl_trapa':'Trapa japonica','pl_egeria':'Egeria densa','pl_water_sprite':'Ceratopteris thalictroides','pl_hydrocotyle_trip':'Hydrocotyle tripartita','pl_pennywort':'Hydrocotyle leucocephala','pl_heteranthera':'Heteranthera zosterifolia','pl_ammannia':'Ammannia gracilis','pl_ludwigia_palustris':'Ludwigia palustris','pl_hygro_pinnatifida':'Hygrophila pinnatifida','pl_anubias_petite':'Anubias nana petite','pl_pellia':'Monosolenium tenerum','pl_fissidens':'Fissidens fontanus','pl_flame_moss':'Taxiphyllum Flame moss'}
UA='reference-check/1.0'
meta=json.load(open('meta2.json')) if os.path.exists('meta2.json') else {}
for pid,q in Q.items():
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode({'action':'query','format':'json','generator':'search','gsrsearch':q+' filetype:bitmap','gsrnamespace':6,'gsrlimit':6,'prop':'imageinfo','iiprop':'url|extmetadata','iiurlwidth':400})
    if os.path.exists(f'ph2/{pid}_0.jpg'): continue
    for att in range(6):
        time.sleep(4+att*20)
        r=subprocess.run(['curl','-sS','-m','30','-A',UA,u],capture_output=True,text=True).stdout
        if r.startswith('{'): break
    try: pages=sorted(json.loads(r).get('query',{}).get('pages',{}).values(),key=lambda p:p.get('index',99))
    except Exception as e: print(pid,'ERR',r[:100]); continue
    n=0; meta[pid]=[]
    for p in pages:
        ii=p.get('imageinfo',[{}])[0]; t=ii.get('thumburl')
        if not t or n>=4: continue
        f=f'ph2/{pid}_{n}.jpg'
        for a2 in range(3):
            time.sleep(3+a2*25); subprocess.run(['curl','-sS','-m','40','-A',UA,'-o',f,t])
            if os.path.exists(f) and os.path.getsize(f)>3000: break
        if os.path.exists(f) and os.path.getsize(f)>3000:
            meta[pid].append({'title':p['title'],'page':ii.get('descriptionurl'),'lic':ii.get('extmetadata',{}).get('LicenseShortName',{}).get('value')}); n+=1
    print(pid,n,flush=True); json.dump(meta,open('meta2.json','w'),ensure_ascii=False)
json.dump(meta,open('meta2.json','w'),ensure_ascii=False)
