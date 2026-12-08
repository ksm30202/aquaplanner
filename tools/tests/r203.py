import re
R='/home/user/aquaplanner/'
p=R+'index.html'; s=open(p,encoding='utf8').read()
SIZE={'kr_korean_bitterling':(5.5,5.0,None),'kr_sword_bitterling':(10.0,8.5,(2.8,2.5)),'kr_mud_minnow':(7.0,10.0,(2.0,2.8)),'tr_cardinal':(4.5,4.0,(1.1,1.0)),
'tr_betta_albimarginata':(4.5,4.0,None),'tr_otocinclus':(4.0,3.5,(1.1,1.0)),'tr_green_neon':(3.0,2.5,(0.8,0.7)),'tr_neon':(3.5,3.0,(0.9,0.8))}
for i,(a,b,bl) in SIZE.items():
    m=re.search(r"\{ id: '%s',[^\n]*"%i,s); assert m,i
    l=m.group(0); assert 'sizeCm: %s,'%a in l,(i,l[:200])
    n=l.replace('sizeCm: %s,'%a,'sizeCm: %s,'%b,1)
    if bl: assert 'bioLoad: %s,'%bl[0] in n,i; n=n.replace('bioLoad: %s,'%bl[0],'bioLoad: %s,'%bl[1],1)
    s=s.replace(l,n,1)
for i,a,b in [('tr_cory_bronze','temp: [20, 26]','temp: [20, 28]'),('tr_boesemani','temp: [24, 28]','temp: [25, 30]')]:
    m=re.search(r"\{ id: '%s',[^\n]*"%i,s); l=m.group(0); assert a in l,i; s=s.replace(l,l.replace(a,b,1),1)
for a,b in [("kr_torrent_catfish: ['2', 'n', 'r', 'hg']","kr_torrent_catfish: ['2', 'n', 'r', 'he']"),
 ("위턱과 아래턱 길이가 같음, 한강·금강 수계","위턱과 아래턱 길이가 같음, 한강·임진강 수계와 강원 동해안 하천"),
 ("Upper and lower jaws equal; Han and Geum river systems","Upper and lower jaws equal; Han and Imjin river systems and east-coast streams of Gangwon"),
 ("上あごと下あごが同じ長さ、漢江・錦江水系","上あごと下あごが同じ長さ、漢江・臨津江水系と江原道の東海岸の川")]:
    assert s.count(a)==1,a; s=s.replace(a,b)
open(p,'w',encoding='utf8').write(s)
fmt=lambda v:('%g'%v)
G={'guide.html':('약 %scm','약 %scm'),'en/guide.html':('~%scm','~%scm'),'ja/guide.html':('約%scm','約%scm')}
for f,(fa,fb) in G.items():
    g=open(R+f,encoding='utf8').read()
    for i,(a,b,_) in SIZE.items():
        k=g.find('id="%s"'%i); assert k>0,(f,i); e=g.find('</article>',k); blk=g[k:e]
        assert blk.count(fa%fmt(a))==1,(f,i,fmt(a)); g=g[:k]+blk.replace(fa%fmt(a),fb%fmt(b))+g[e:]
    for i,a,b in [('tr_cory_bronze','20','28'),('tr_boesemani','24','30')]:
        k=g.find('id="%s"'%i); e=g.find('</article>',k); print(f,i,re.findall(r'<dd>[^<]*°C[^<]*</dd>',g[k:e]))
    open(R+f,'w',encoding='utf8').write(g)
print('ok')
