R='/home/user/aquaplanner/'
for f in ['guide.html','en/guide.html','ja/guide.html']:
    g=open(R+f,encoding='utf8').read()
    for i,a,b in [('tr_cory_bronze','<dd>20~26°C</dd>','<dd>20~28°C</dd>'),('tr_boesemani','<dd>24~28°C</dd>','<dd>25~30°C</dd>')]:
        k=g.find('id="%s"'%i); e=g.find('</article>',k); blk=g[k:e]; assert blk.count(a)==1
        g=g[:k]+blk.replace(a,b)+g[e:]
    open(R+f,'w',encoding='utf8').write(g)
