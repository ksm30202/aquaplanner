import re,sys
f='/home/user/aquaplanner/app/features/view3d-wood.js'; s=open(f).read()
lin=lambda v:(lambda v: v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4)(v/255)
for g in range(1,5):
  for l in open(f'tn_{g}.txt'):
    m=re.match(r'(\w+)\s+2D (\S+)\s+3D (\S+)',l)
    if not m: continue
    id=m[1]; a=[lin(float(x)) for x in m[2].split(',')]; b=[lin(float(x)) for x in m[3].split(',')]
    q=re.search(r'(\b'+id+r': \{[^\n]*?tint: \[)([^\]]+)(\])',s)
    if not q: continue
    t=[float(x) for x in q[2].split(',')]; n=[round(min(2.6,max(.04,t[k]*max(.35,min(2.2,(a[k]/b[k])**1.25)))),2) for k in range(3)]
    s=s[:q.start(2)]+', '.join(map(str,n))+s[q.end(2):]; print(l.strip(),t,'->',n)
open(f,'w').write(s)
