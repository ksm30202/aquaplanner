# r178: native fish body and fin colours retuned against field photographs (naturing.net "한국의 민물고기" records)
import re
R='/home/user/aquaplanner/'; s=open(R+'index.html',encoding='utf-8').read()
def rep(a,b,n=1):
    global s; assert s.count(a)==n,(a[:80],s.count(a)); s=s.replace(a,b)
C={'bitterling':('#cbbfa6','#f59e0b'),'dark_chub':('#a8a892','#eab308'),'mandarin':('#8a6f3c','#c9a646'),'shiri':('#d9d3b8','#f5e7a0'),'loach':('#8f7a45','#d6c58a'),
'crucian':('#b5ad8e','#8f8a78'),'striped_shiner':('#8fa3a8','#e8a5a0'),'dace':('#b89a62','#d9c27a'),'goby':('#7a6243','#c9a23f'),'medaka':('#c9c7a8','#e7e5d0'),
'mud_minnow':('#b08d4a','#d9c9a0'),'gudgeon':('#8a7355','#e0a030'),'oil_shiner':('#d9c38e','#e8d9a8'),'korean_bitterling':('#b9c0c4','#f59e42'),'false_dace':('#b8b49a','#9a9684'),
'goby_rhinogobius':('#7c6a4a','#b89b5a'),'sand_loach':('#d1bf8f','#bfae84'),'nakdong_bitterling':('#b3a05a','#e88a2e'),'sword_bitterling':('#96805a','#e2622a'),'catfish':('#5f5a3c','#7d7654'),
'paradise_fish':('#5f8a8f','#c96a3a'),'snakehead':('#8a7a55','#4a4030'),'lanceolate_bitterling':('#c3c7c2','#e8a070'),'rosy_bitterling':('#d5c3cf','#f0b8b0'),'rhombic_bitterling':('#b9b7b0','#e8a0a0'),
'slender_gudgeon':('#c2b48c','#d9d0b0'),'striped_gudgeon':('#c9b866','#d6c88a'),'dwarf_minnow':('#cfc9b4','#e3d9a8'),'false_gudgeon':('#b3a47a','#cdbf95'),'spined_loach':('#d9b25c','#b98a3a'),
'eight_barbel_loach':('#7a6a4a','#b8a888'),'muddy_loach':('#9a7f4a','#c2ad7a'),'dark_sleeper':('#7a5f3a','#a88a55'),'big_bitterling':('#c9c6c0','#e0a8a0'),'squalidus':('#cfcdb8','#d6d0b8'),
'korean_chub':('#a8ad9a','#f0b429'),'amur_minnow':('#a8905e','#cdb880'),'sarcocheilichthys':('#9c8450','#f08a2e'),'microphysogobio':('#b89a5c','#d1bd88'),'koreocobitis':('#a8802e','#d99a2e'),
'longbody_loach':('#c9a35c','#b08a4a'),'niwaella':('#d1b24a','#451a03'),'spotted_sleeper':('#6e5a3e','#a08a5a'),'dark_goby':('#6b5a3a','#c9a23a'),'longnose_barbel':('#b8a47a','#cbb98a'),
'barbel_steed':('#bdbba6','#c9b070'),'jeoni_gudgeon':('#c9a868','#d6c090'),'rainbow_gudgeon':('#9a8a50','#f0942e'),'spiny_bitterling':('#c9c9c4','#d9cf9a'),'abbottina':('#c4b890','#a89c78'),
'floating_goby':('#a8873e','#c9b070'),'longfin_gudgeon':('#a8905a','#c98a4a'),'spotline_loach':('#e3c98a','#b08a4a'),'korean_bullhead':('#8a6a2e','#5a4520'),'south_torrent_catfish':('#96702a','#c9a040')}
for k,(c,f) in C.items():
    m=re.search(r"(\{ id: 'kr_%s', [^\n]*?)color: '#[0-9a-f]{6}', finColor: '#[0-9a-f]{6}'"%k,s); assert m,k
    s=s[:m.start()]+m.group(1)+"color: '%s', finColor: '%s'"%(c,f)+s[m.end():]
# patterns
rep("rect(nx, pX, -D * 0.22, -D * 0.1, 'rgba(249, 115, 22, 0.9)');","rect(nx, pX, -D * 0.22, -D * 0.1, 'rgba(245, 178, 35, 0.92)');")
rep("rect(nx, pX, -D * 0.34, -D * 0.22, 'rgba(15, 23, 42, 0.85)');","rect(nx, pX, -D, -D * 0.22, 'rgba(92, 84, 40, 0.8)');")
rep("kr_longbody_loach: 'cobitis',","kr_longbody_loach: 'bands',")
rep("kr_spotted_sleeper: 'saddle'","kr_spotted_sleeper: 'mottled'")
rep("kr_dark_sleeper: 'mottled'","kr_dark_sleeper: 'saddle'")
rep("kr_gudgeon: 'darkstripe',","kr_gudgeon: 'darkstripe', kr_sarcocheilichthys: 'darkstripe', kr_catfish: 'mottled', kr_goby: 'mottled', kr_dark_goby: 'mottled',")
# traits seen in the photographs
rep("kr_shiri:              { iris: '#fde047' },","kr_shiri:              { iris: '#fde047', tailSpots: '#1c1917' },")
m=re.search(r"        kr_dark_goby: *\{[^\n]*\n",s)
if m: print('dark_goby trait:',m.group(0).strip())
a="        kr_bitterling:         { dorsalEdge"
rep(a,"        kr_sarcocheilichthys:  { dorsalSpot: true },   // dark band across the dorsal fin\n"+a)
open(R+'index.html','w',encoding='utf-8').write(s); print('ok')
