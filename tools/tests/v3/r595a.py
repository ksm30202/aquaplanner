# every species and plant card in the guides against the data: names (3 languages), light, CO2. python3 r595a.py life.json
import json,re,html,sys
L=json.load(open(sys.argv[1])); B='/home/user/aquaplanner/'; bad=0
strip=lambda t:re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>','',t))).strip()
for d,l in(('','ko'),('en/','en'),('ja/','ja')):
    s=open(B+d+'guide.html',encoding='utf8').read()
    for k in('s','p','h'):
        for x in L[k]:
            a=s.find(f'id="{x["id"]}"')
            if a<0: print('no card',l,x['id'],x['name'][l]); continue
            n=s.find('<article',a+5); c=s[a:n if n>0 else a+3500]
            h=strip(re.search(r'<h[23][^>]*>(.*?)</h[23]>',c,re.S)[1]); t=strip(re.sub('<',' <',c))
            if h!=x['name'][l]: bad+=1; print('NAME',l,x['id'],'guide:',h,'| app:',x['name'][l])
            if l!='en' and x['name']['en'] not in t: print('EN',l,x['id'],x['name']['en'])
            if k=='p':
                for f in('lightNeed','co2Need','desc'):
                    if x[f][l] not in t: bad+=1; print(f,l,x['id'],'app:',x[f][l],'| guide:',t[:260])
print('bad',bad)
