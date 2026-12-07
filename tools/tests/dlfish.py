import json,subprocess,urllib.parse,os,sys,time
D=sys.argv[1]
Q={'tr_neon':'Paracheirodon innesi','tr_cardinal':'Paracheirodon axelrodi','tr_rummynose':'Hemigrammus bleheri','tr_ember':'Hyphessobrycon amandae','tr_ram_electric_blue':'Mikrogeophagus ramirezi electric blue','tr_betta_albimarginata':'Betta albimarginata','tr_silver_arowana':'Osteoglossum bicirrhosum','tr_motoro_ray':'Potamotrygon motoro','tr_betta':'Betta splendens halfmoon','tr_cory_panda':'Corydoras panda','tr_cory_sterbai':'Corydoras sterbai','tr_otocinclus':'Otocinclus','tr_ancistrus':'Ancistrus longfin','tr_angelfish':'Pterophyllum scalare','tr_ramirezi':'Mikrogeophagus ramirezi','tr_harlequin':'Trigonostigma heteromorpha','tr_zebra_danio':'Danio rerio','tr_platy':'Xiphophorus maculatus mickey mouse','tr_goldfish':'Oranda goldfish','tr_green_neon':'Paracheirodon simulans','tr_apisto_cacatuoides':'Apistogramma cacatuoides','tr_cherry_barb':'Puntius titteya','tr_discus':'Symphysodon pigeon blood','tr_dwarf_gourami':'Trichogaster lalius powder blue','tr_honey_gourami':'Trichogaster chuna','tr_pearl_gourami':'Trichopodus leerii','tr_black_molly':'Black molly Poecilia sphenops','tr_swordtail':'Xiphophorus hellerii red','tr_tiger_barb':'Puntigrus tetrazona','tr_kribensis':'Pelvicachromis pulcher','tr_bolivian_ram':'Mikrogeophagus altispinosus','tr_pygmy_cory':'Corydoras pygmaeus','tr_kuhli':'Pangio kuhlii','tr_clown_loach':'Chromobotia macracanthus','tr_sae':'Crossocheilus oblongus','tr_chili_rasbora':'Boraras brigittae','tr_white_cloud':'Tanichthys albonubes','tr_black_neon':'Hyphessobrycon herbertaxelrodi','tr_lemon_tetra':'Hyphessobrycon pulchripinnis','tr_congo_tetra':'Phenacogrammus interruptus','tr_pea_puffer':'Carinotetraodon travancoricus','tr_glowlight':'Hemigrammus erythrozonus','tr_black_phantom':'Hyphessobrycon megalopterus','tr_bleeding_heart':'Hyphessobrycon erythrostigma','tr_serpae':'Hyphessobrycon eques','tr_xray':'Pristella maxillaris','tr_espei':'Trigonostigma espei','tr_odessa_barb':'Pethia padamya','tr_gold_barb':'Barbodes semifasciolatus gold','tr_rosy_barb':'Pethia conchonius','tr_leopard_danio':'Danio rerio frankei leopard','tr_neon_rainbow':'Melanotaenia praecox','tr_boesemani':'Melanotaenia boesemani','tr_sparkling_gourami':'Trichopsis pumila','tr_killi_gardneri':'Fundulopanchax gardneri','tr_dalmatian_molly':'Dalmatian molly','tr_cory_julii':'Corydoras julii','tr_cory_bronze':'Corydoras aeneus','tr_hillstream':'Sewellia lineolata','tr_glass_catfish':'Kryptopterus vitreolus','tr_electric_yellow':'Labidochromis caeruleus','tr_acei':'Pseudotropheus acei','tr_demasoni':'Pseudotropheus demasoni','tr_red_zebra':'Maylandia estherae','tr_pencilfish':'Nannostomus beckfordi','tr_oscar':'Astronotus ocellatus','tr_flowerhorn':'Flowerhorn cichlid','tr_ryukin':'Ryukin goldfish','tr_ranchu':'Ranchu goldfish','tr_cory_hastatus':'Corydoras hastatus','tr_cory_habrosus':'Corydoras habrosus','tr_cory_albino':'Corydoras aeneus albino','tr_cory_peppered':'Corydoras paleatus','tr_penguin':'Thayeria boehlkei','tr_diamond_tetra':'Moenkhausia pittieri','tr_headtail':'Hemigrammus ocellifer','tr_black_skirt':'Gymnocorymbus ternetzi','tr_threadfin':'Iriatherina werneri','tr_blueeye':'Pseudomugil furcatus','tr_apisto_agassizii':'Apistogramma agassizii','tr_redtail_shark':'Epalzeorhynchos bicolor','tr_yoyo':'Botia almorhae'}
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
