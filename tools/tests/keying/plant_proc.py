# user-made plant pictures (magenta screen) -> trimmed transparent WebP; usage: proc.py OUTDIR
import sys, os, json, numpy as np
from PIL import Image, ImageFilter
U='/root/.claude/uploads/707a3363-6f66-505b-88e5-6ccceb36aa0a/'
SRC=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'src.json')))
OUT=sys.argv[1]; meta={}
for name,f in SRC.items():
    im=np.asarray(Image.open(U+f+'-image.png').convert('RGB')).astype(np.float32); H,W,_=im.shape
    r,g,b=im[...,0],im[...,1],im[...,2]; m=np.minimum(r,b)-g
    a=np.clip((150-m)/60,0,1)
    # pieces not joined to something big (captions, the generator's mark) go
    q=4; small=np.asarray(Image.fromarray((a*255).astype(np.uint8)).resize((W//q,H//q),Image.BOX))>40; lab=np.zeros(small.shape,int); keep=np.zeros(small.shape,bool); n=0
    for y in range(small.shape[0]):
        for x in range(small.shape[1]):
            if small[y,x] and not lab[y,x]:
                n+=1; st=[(y,x)]; lab[y,x]=n; cells=[]
                while st:
                    cy,cx=st.pop(); cells.append((cy,cx))
                    for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
                        ny,nx=cy+dy,cx+dx
                        if 0<=ny<small.shape[0] and 0<=nx<small.shape[1] and small[ny,nx] and not lab[ny,nx]: lab[ny,nx]=n; st.append((ny,nx))
                if len(cells)>small.size*0.004:
                    for cy,cx in cells: keep[cy,cx]=True
    K=np.asarray(Image.fromarray((keep*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).resize((W,H),Image.NEAREST))>0
    a[~K]=0
    # despill: edge pixels lose the magenta cast
    mg=m>0; r2,b2=r.copy(),b.copy(); r2[mg]=np.minimum(r[mg],g[mg]*1.08+6); b2[mg]=np.minimum(b[mg],g[mg]*0.9+6)   # only magenta-ish pixels (red AND blue above green) lose the cast: browns keep their red
    rgba=np.dstack([r2,g,b2,a*255]).astype(np.uint8)
    ys,xs=np.nonzero(a>0.2); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    out=Image.fromarray(rgba).crop((x0,y0,x1,y1)); k=480/max(out.size); out=out.resize((round(out.width*k),round(out.height*k)),Image.LANCZOS)
    out.save(f'{OUT}/{name}.webp',quality=84,method=6); out.save(os.path.join(os.path.dirname(os.path.abspath(__file__)),name+'.png'))
    meta[name]=round(out.width/out.height,3); print(name,out.size,os.path.getsize(f'{OUT}/{name}.webp')//1024,'KB')
json.dump(meta,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'meta.json'),'w'))
