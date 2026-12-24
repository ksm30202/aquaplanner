import sys, numpy as np
from PIL import Image
# regions in the cropped view of colz.py terms → original pixels: (name, preset, 2D box, 3D box) as fractions
R=[('vallis','beginner',(.31,.2,.375,.75),(.33,.22,.45,.42)),('rotala R','beginner',(.62,.25,.69,.85),(.72,.2,.85,.5)),
('bacopa','beginner',(.49,.3,.6,.7),(.55,.28,.68,.5)),('pink L','intermediate',(.345,.35,.41,.8),(.37,.35,.47,.55)),('limno','intermediate',(.48,.25,.57,.55),(.5,.3,.66,.45)),('red R','intermediate',(.6,.4,.655,.85),(.67,.35,.8,.6))]
def m(f,b):
    a=np.asarray(Image.open(f).convert('RGB')).astype(float); h,w,_=a.shape; c=a[int(b[1]*h):int(b[3]*h),int(b[0]*w):int(b[2]*w)].reshape(-1,3)
    k=(c.max(1)-c.min(1)>28)&(c.max(1)>70)&(c[:,2]<c.max(1)-15); c=c[k]; l=c.sum(1); c=c[l>np.percentile(l,30)]; return c.mean(0).round().astype(int), k.mean().round(2)
for n,p,b2,b3 in R:
    o=[n.ljust(9)]
    o.append('2D %s'%(m(f'col_{p}_2d.png',b2)[0]))
    for q in sys.argv[1:]: v=m(f'{q}_{p}_3d.png',b3); o.append(f'{q} {v[0]}')
    print('  '.join(o))
