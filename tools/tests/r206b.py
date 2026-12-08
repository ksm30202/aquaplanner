import re,sys
S=sys.argv[1]; R='/home/user/aquaplanner/'
rec={}
for l in open(S+'/verify/sfreport.txt',encoding='utf8'):
    m=re.match(r'(\w+) \|.*\| SF (\d+) × \d+ cm',l)
    if m: rec[m.group(1)]=int(m.group(2))
V={'tr_guppy':['tr_guppy_fancy','tr_guppy_full_black','tr_guppy_albino_red','tr_guppy_blue_grass','tr_guppy_red_grass','tr_guppy_yellow_grass','tr_guppy_blue_mosaic','tr_guppy_red_mosaic','tr_guppy_tuxedo','tr_guppy_tuxedo_blue','tr_guppy_cobra','tr_guppy_koi','tr_guppy_japan_blue','tr_guppy_moscow','tr_guppy_platinum','tr_guppy_dumbo_red','tr_guppy_leopard','tr_guppy_monkey_banana','tr_guppy_pairi'],
 'tr_betta':['tr_betta_plakat'],'tr_ramirezi':['tr_ram_electric_blue'],'tr_discus':['tr_discus_blue'],'tr_zebra_danio':['tr_leopard_danio'],'tr_cory_bronze':['tr_cory_albino'],'tr_black_molly':['tr_dalmatian_molly']}
p=R+'index.html'; s=open(p,encoding='utf8').read()
ids=set(re.findall(r"\{ id: '([a-z0-9_]+)', cat:",s))
for k,vs in V.items():
    if k in rec:
        for v in vs:
            assert v in ids,v; rec[v]=rec[k]
assert all(k in ids for k in rec),[k for k in rec if k not in ids]
tbl=', '.join('%s: %d'%(k,rec[k]) for k in sorted(rec))
a="""        const minW = Math.round(sp.sizeCm * (isTurtleSp(sp) ? 4 : 3.5));
        if (dims.w < minW) {
          add(dims.w < minW * 0.7 ? 'bad' : 'warn', L(`수조가 작음 (가로 ${minW}cm 이상 권장)`, `Tank too small (${minW}cm+ wide)`, `水槽が小さい（幅${minW}cm以上推奨）`));
        }"""
b="""        // tank length: where a recommended minimum is known for the species (FISH_MIN_W), a tank under three quarters of it is a caution and under half of it too small;
        // otherwise the old rule of thumb from body length
        const recW = FISH_MIN_W[sp.id], minW = Math.round(sp.sizeCm * (isTurtleSp(sp) ? 4 : 3.5));
        if (recW && dims.w < recW * 0.75) {
          add(dims.w < recW * 0.5 ? 'bad' : 'warn', L(`수조가 작음 (이 종은 가로 ${recW}cm 이상 권장)`, `Tank too small (${recW}cm+ wide recommended for this species)`, `水槽が小さい（この種は幅${recW}cm以上推奨）`));
        } else if (dims.w < minW) {
          add(dims.w < minW * 0.7 ? 'bad' : 'warn', L(`수조가 작음 (가로 ${minW}cm 이상 권장)`, `Tank too small (${minW}cm+ wide)`, `水槽が小さい（幅${minW}cm以上推奨）`));
        }"""
assert s.count(a)==1; s=s.replace(a,b)
a="      const FIND_TRAIT = {"; assert s.count(a)==1
m=re.search(r"\n( *)function getSpeciesCompat|\n( *)const isTurtleSp = ",s); assert m
i=m.start()
s=s[:i]+"\n"+(m.group(1) or m.group(2))+"// recommended minimum tank length (cm) per species, checked against the Seriously Fish profiles (2026-12); colour forms share their species' figure\n"+(m.group(1) or m.group(2))+"const FISH_MIN_W = { "+tbl+" };"+s[i:]
SIZE={'tr_penguin':(6.0,4.5),'tr_cory_habrosus':(2.5,3.0),'tr_blueeye':(4.0,5.0),'tr_clown_loach':(20.0,25.0),'tr_yoyo':(10.0,12.0)}
for i2,(x,y) in SIZE.items():
    mm=re.search(r"\{ id: '%s',[^\n]*"%i2,s); l=mm.group(0); assert 'sizeCm: %s,'%x in l,i2; s=s.replace(l,l.replace('sizeCm: %s,'%x,'sizeCm: %s,'%y,1),1)
open(p,'w',encoding='utf8').write(s)
for f,fm in {'guide.html':'약 %scm','en/guide.html':'~%scm','ja/guide.html':'約%scm'}.items():
    g=open(R+f,encoding='utf8').read()
    for i2,(x,y) in SIZE.items():
        k=g.find('id="%s"'%i2); assert k>0; e=g.find('</article>',k); bk=g[k:e]; assert bk.count(fm%('%g'%x))==1,(f,i2)
        g=g[:k]+bk.replace(fm%('%g'%x),fm%('%g'%y))+g[e:]
    open(R+f,'w',encoding='utf8').write(g)
print(len(rec),'species'); print(tbl[:300])
