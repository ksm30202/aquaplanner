import json
C=['plain','hand','water','stones','drawn']; D={c:[o for o in json.load(open(f'/tmp/claude-0/-home-user-aquaplanner/707a3363-6f66-505b-88e5-6ccceb36aa0a/scratchpad/aud10/rk_{c}.json')) if o['all'][0][1] is not None] for c in C}
def ev(w):
    R={}
    for c in C:
        ks=[]
        for o in D[c]:
            v=[(-(sum(w[k]*y[3].get(k,0) for k in ('ratio','pat','col','fin'))+w['s']*y[1]/100),round(y[2]*20),y[4],y[0]) for y in o['all']]; v.sort(); ks.append([x[3] for x in v].index(o['id'])+1)
        R[c]=ks
    return R
def show(n,w):
    r=ev(w); print(n,' '.join(f"{c}:{'/'.join(str(sum(k<=t for k in r[c])) for t in (1,5,12))}of{len(r[c])}" for c in C)); return r
b=show('now ',dict(ratio=1,pat=1,col=1,fin=1,s=1.4))
show('sim ',dict(ratio=0,pat=0,col=0,fin=0,s=1))
for s in (3,5,8,12): show(f's{s}  ',dict(ratio=1,pat=1,col=1,fin=1,s=s))
for p,c,s in ((.5,.5,5),(.5,.7,5),(.3,.5,5),(.3,.7,4),(.5,.5,8),(.4,1,6)): show(f'p{p}c{c}s{s}',dict(ratio=1,pat=p,col=c,fin=.5 if p<1 else 1,s=s))
import itertools
best=[]
for r,p,c,f,s in itertools.product((0,.5,1),(0,.25,.5,1),(0,.25,.5,1),(0,.5,1),(3,5,8,12)):
    e=ev(dict(ratio=r,pat=p,col=c,fin=f,s=s)); best.append((sum(sum(k<=1 for k in v)+sum(k<=5 for k in v)+sum(k<=12 for k in v) for q,v in e.items() if q!='plain'),r,p,c,f,s))
best.sort(reverse=True); print(best[:8])
n=show('NEW ',dict(ratio=1,pat=.3,col=.5,fin=.5,s=5))
print('fell out of top12:',[(c,o['id'],x,y) for c in C for o,x,y in zip(D[c],b[c],n[c]) if x<=12<y]); print('fell out of top5:',[(c,o['id'],x,y) for c in C for o,x,y in zip(D[c],b[c],n[c]) if x<=5<y]); print('came into 12:',sum(1 for c in C for x,y in zip(b[c],n[c]) if y<=12<x))
print('plain >12',[(o['id'],y) for o,y in zip(D['plain'],n['plain']) if y>12])
