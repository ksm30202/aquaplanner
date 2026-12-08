import re
R='/home/user/aquaplanner/'
p=R+'index.html'; s=open(p,encoding='utf8').read()
i0=s.index('const FIND_TRAIT = {'); i1=s.index('};',i0); blk=s[i0:i1]
SYS={'kr_bitterling':'hgns','kr_striped_shiner':'hgns','kr_dark_chub':'gns','kr_sarcocheilichthys':'hgns','kr_abbottina':'hgns','kr_microphysogobio':'hgns','kr_jeoni_gudgeon':'hgn',
 'kr_mud_minnow':'','kr_spotline_loach':'hgns','kr_spined_loach':'hge','kr_floating_goby':'ens','kr_korean_bullhead':'hgns','kr_south_torrent_catfish':'gnse'}
for k,v in SYS.items():
    m=re.search(r"(%s: \['[^']*', '[^']*', '[^']*', ')([a-z]*)('\])"%k,blk); assert m,k
    blk=blk.replace(m.group(0),m.group(1)+v+m.group(3),1)
s=s[:i0]+blk+s[i1:]
def rep(a,b):
    global s
    assert s.count(a)==1,a; s=s.replace(a,b)
rep("남부(섬진강·낙동강) 수계', 'Like the torrent catfish but the upper jaw is longer. Southern rivers (Seomjin, Nakdong)', 'トゥンガリに似るが上あごが下あごより長い。南部（蟾津江・洛東江）水系'",
    "금강·낙동강·섬진강 등 남부와 울진까지의 동해안 하천', 'Like the torrent catfish but the upper jaw is longer. Geum, Nakdong and Seomjin systems and east-coast streams as far north as Uljin', 'トゥンガリに似るが上あごが下あごより長い。錦江・洛東江・蟾津江など南部と、蔚珍までの東海岸の川'")
rep("'6~8cm로 작고 통통함.","'5~6cm로 작고 통통함."); rep("'6–8 cm, small and stout.","'5–6 cm, small and stout."); rep("'6〜8cmで小さく太い。","'5〜6cmで小さく太い。")
SIZE={'kr_abbottina':(8.0,6.0,(2.0,1.6)),'kr_sarcocheilichthys':(11.0,10.0,None),'kr_shiri':(9.0,10.0,None),'kr_mandarin':(14.0,15.0,None)}
for i,(a,b,bl) in SIZE.items():
    m=re.search(r"\{ id: '%s',[^\n]*"%i,s); l=m.group(0); assert 'sizeCm: %s,'%a in l,i
    n=l.replace('sizeCm: %s,'%a,'sizeCm: %s,'%b,1)
    if bl: assert 'bioLoad: %s,'%bl[0] in n; n=n.replace('bioLoad: %s,'%bl[0],'bioLoad: %s,'%bl[1],1)
    s=s.replace(l,n,1)
open(p,'w',encoding='utf8').write(s)
for f,fm in {'guide.html':'약 %scm','en/guide.html':'~%scm','ja/guide.html':'約%scm'}.items():
    g=open(R+f,encoding='utf8').read()
    for i,(a,b,_) in SIZE.items():
        k=g.find('id="%s"'%i); assert k>0; e=g.find('</article>',k); bk=g[k:e]; assert bk.count(fm%('%g'%a))==1,(f,i)
        g=g[:k]+bk.replace(fm%('%g'%a),fm%('%g'%b))+g[e:]
    open(R+f,'w',encoding='utf8').write(g)
print('ok')
