import json
from PIL import Image
import numpy as np
A='../aud11/'
def lum(c): return 0.3*c[0]+0.59*c[1]+0.11*c[2]
tot=[]
for k in range(4):
    m=json.load(open(f'{A}pc_n_{k}.json'))
    for g,st in sorted(m.items(),key=lambda x:int(x[0])):
        e=np.asarray(Image.open(f'{A}pc_n_{g}_1.png').convert('RGB')).astype(float)+1; f=np.asarray(Image.open(f'{A}pc_n_{g}_0.png').convert('RGB')).astype(float)+1
        d=np.abs(e-f).sum(2)>45; r=f/e; shadow=(r.max(2)-r.min(2))<0.1; mk=d&~shadow; mk[:300]=False
        c=f[mk].mean(0); ps=[]
        for pid,url in st:
            ph=np.asarray(Image.open('/home/user/aquaplanner/'+url).convert('RGBA')).astype(float); a=ph[...,3]>120; ps.append(ph[...,:3][a].mean(0))
        pm=np.mean(ps,0); tot.append(lum(c)/lum(pm))
        print(f"group {g:>2} {','.join(p[0][3:14] for p in st)[:70]:70s} photo {pm[0]:4.0f}{pm[1]:4.0f}{pm[2]:4.0f} 3D {c[0]:4.0f}{c[1]:4.0f}{c[2]:4.0f} bright x{lum(c)/lum(pm):.2f} px {mk.sum()}")
print('mean x%.2f'%np.mean(tot))
