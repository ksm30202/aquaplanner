import json
A='/tmp/claude-0/-home-user-aquaplanner/707a3363-6f66-505b-88e5-6ccceb36aa0a/scratchpad/aud10/'; W=dict(ratio=1,pat=.3,col=.5,fin=.5); C=['ffffff','4a5a52','2f6f9f','plain','hand','water','stones','drawn']
def ranks(p,first):
    R={}
    for c in C:
        for o in json.load(open(A+p+f'rk_{c}.json')):
            if first: v=[(-(sum(y[3].values())+1.4*(y[1] or 0)/100),round(y[2]*20),y[4],y[0]) for y in o['all']]
            else: v=[(-(sum(W[k]*x for k,x in y[3].items())+5*(y[1] or 0)/100) if y[1] is not None else -sum(y[3].values()),round(y[2]*20),y[4],y[0]) for y in o['all']]
            v.sort(); R[c,o['id']]=[x[3] for x in v].index(o['id'])+1 if o['ok'] else 99
    return R
a,b,n=ranks('rkold/',1),ranks('rkold/',0),ranks('',0)
for l,r in (('r390',a),('r391',b),('new',n)): print(l,*[f"{c}:{'/'.join(str(sum(r[k]<=t for k in r if k[0]==c)) for t in (1,5,12))}" for c in C],'| all','/'.join(str(sum(v<=t for v in r.values())) for t in (1,5,12)))
print('new out of 12 vs r391',[(k,b[k],n[k]) for k in n if b[k]<=12<n[k]]); print('vs r390',[(k,a[k],n[k]) for k in n if a[k]<=12<n[k]]); print('still >12',[(k,n[k]) for k in n if n[k]>12 and k[0] not in('drawn','stones')])
