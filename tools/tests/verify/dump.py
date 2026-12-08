import re,json,sys
t=open('/home/user/aquaplanner/index.html',encoding='utf8').read()
out=[]
for m in re.finditer(r"\{ id: '([a-z0-9_]+)', cat: '(\w+)'.*?name: \{ ko: '([^']*)', en: '((?:[^'\\]|\\.)*)'.*?sizeCm: ([\d.]+).*?temp: \[([\d.]+), ([\d.]+)\], ph: \[([\d.]+), ([\d.]+)\]",t):
    out.append(dict(id=m[1],cat=m[2],ko=m[3],en=m[4],size=float(m[5]),t=[float(m[6]),float(m[7])],ph=[float(m[8]),float(m[9])]))
json.dump(out,open(sys.argv[1],'w'),ensure_ascii=False,indent=0)
print(len(out))
for o in out: print(o['id'],'|',o['ko'],'|',o['en'],'|',o['size'],o['t'],o['ph'])
