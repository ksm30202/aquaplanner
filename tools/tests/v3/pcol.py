import json,sys,glob
from PIL import Image
import numpy as np
A='../aud11/'; rows=[]
def lum(c): return 0.3*c[0]+0.59*c[1]+0.11*c[2]
for k in range(4):
    try: m=json.load(open(f'{A}pc_n_{k}.json'))
    except Exception: continue
    for g,st in m.items():
        e=np.asarray(Image.open(f'{A}pc_n_{g}_1.png').convert('RGB')).astype(float); f=np.asarray(Image.open(f'{A}pc_n_{g}_0.png').convert('RGB')).astype(float)
        d=np.abs(e-f).sum(2)>40; xs=np.where(d.any(0))[0]
        if not len(xs): continue
        # split columns into len(st) clusters by gaps
        cols=d.sum(0); W=d.shape[1]
        for i,(pid,url) in enumerate(st):
            ph=np.asarray(Image.open('/home/user/aquaplanner/'+url).convert('RGBA')).astype(float); a=ph[...,3]>120
            if a.sum()<50: continue
            pm=ph[...,:3][a].mean(0)
            rows.append((pid,g,i,pm))
        # cluster
        on=cols>3; segs=[]; s=None
        for x in range(W):
            if on[x] and s is None: s=x
            if not on[x] and s is not None:
                if x-s>8: segs.append((s,x))
                s=None
        if s is not None: segs.append((s,W))
        # merge segs to count
        n=len(st)
        while len(segs)>n:
            gaps=[segs[j+1][0]-segs[j][1] for j in range(len(segs)-1)]; j=int(np.argmin(gaps)); segs[j]=(segs[j][0],segs[j+1][1]); del segs[j+1]
        if len(segs)!=n: print('group',g,'segs',len(segs),'of',n); continue
        for i,(a0,a1) in enumerate(segs):
            mk=d[:,a0:a1]; c=f[:,a0:a1][mk].mean(0); pid,_,_,pm=[r for r in rows if r[1]==g and r[2]==i][0] if [r for r in rows if r[1]==g and r[2]==i] else (None,)*4
            if pid is None: continue
            print(f"{pid:28s} photo {pm[0]:4.0f} {pm[1]:4.0f} {pm[2]:4.0f}  3D {c[0]:4.0f} {c[1]:4.0f} {c[2]:4.0f}  bright x{lum(c)/lum(pm):.2f}  r/g photo {pm[0]/pm[1]:.2f} 3D {c[0]/c[1]:.2f}")
