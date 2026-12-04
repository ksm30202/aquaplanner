# user-made driftwood pictures (green screen) -> trimmed transparent WebP + an outline polygon for each
import sys, json, numpy as np
from PIL import Image, ImageFilter
U='/root/.claude/uploads/707a3363-6f66-505b-88e5-6ccceb36aa0a/'
SRC={'st_seiryu':'16c12eb7','st_ohko':'c96d9ceb','st_lava':'1771c53e','st_unam':'a6665c81','st_mountain':'949def64','st_river':'71b3585d','st_white':'56e23ecc','st_slate':'abe70033','dc_shrimp_tube':'260e08fc','dc_pleco_cave':'a8b6157b'}
OUT=sys.argv[1]
def trace(mask):
    # keep the largest blob, close 1-px gaps, then Moore-neighbour tracing of its outer boundary
    H,W=mask.shape; lab=np.zeros((H,W),int); best=(0,0); n=0
    for y in range(H):
        for x in range(W):
            if mask[y,x] and not lab[y,x]:
                n+=1; st=[(y,x)]; lab[y,x]=n; c=0
                while st:
                    cy,cx=st.pop(); c+=1
                    for dy in (-1,0,1):
                        for dx in (-1,0,1):
                            ny,nx=cy+dy,cx+dx
                            if 0<=ny<H and 0<=nx<W and mask[ny,nx] and not lab[ny,nx]: lab[ny,nx]=n; st.append((ny,nx))
                if c>best[0]: best=(c,n)
    mask=lab==best[1]
    ys,xs=np.nonzero(mask); i=np.lexsort((xs,ys))[0]; sy,sx=int(ys[i]),int(xs[i])
    nb=[(0,-1),(-1,-1),(-1,0),(-1,1),(0,1),(1,1),(1,0),(1,-1)]   # (dy,dx) clockwise from west
    pts=[(sx,sy)]; cy,cx=sy,sx; d=0
    for _ in range(100000):
        for k in range(8):
            dd=(d+k)%8; ny,nx=cy+nb[dd][0],cx+nb[dd][1]
            if 0<=ny<H and 0<=nx<W and mask[ny,nx]:
                cy,cx=ny,nx; d=(dd+5)%8; break
        else: break
        if (cx,cy)==(sx,sy) and len(pts)>3: break
        pts.append((cx,cy))
    return pts
def simplify(p,eps):
    if len(p)<3: return p
    a,b=np.array(p[0],float),np.array(p[-1],float); ab=b-a; L=np.hypot(*ab) or 1
    d=[abs(ab[0]*(a[1]-q[1])-ab[1]*(a[0]-q[0]))/L for q in p[1:-1]]
    if not d or max(d)<eps: return [p[0],p[-1]]
    i=int(np.argmax(d))+1
    return simplify(p[:i+1],eps)[:-1]+simplify(p[i:],eps)
meta={}
for name,f in SRC.items():
    im=np.asarray(Image.open(U+f+'-image.png').convert('RGB')).astype(np.float32); H,W,_=im.shape
    r,g,b=im[...,0],im[...,1],im[...,2]; dom=g-np.maximum(r,b)
    a=np.clip((165-dom)/45,0,1)
    # the generator's sparkle in the bottom-right corner sits on the background: anything still greenish there is background
    sy,sx=int(H*0.83),int(W*0.83); box=np.zeros_like(a,bool); box[sy:,sx:]=True
    a[box&(dom>35)]=0
    # anything that is not joined to a big piece (a caption or mark on the background) goes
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
    A=Image.fromarray((a*255).astype(np.uint8)); A=A.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(3))
    a=np.minimum(a,np.asarray(A)/255.0)
    # despill: edge pixels lose the green cast
    part=(a<0.98)&(a>0); g2=g.copy(); g2[part]=np.minimum(g[part],np.maximum(r[part],b[part])*1.05+4)
    rgba=np.dstack([r,g2,b,a*255]).astype(np.uint8)
    ys,xs=np.nonzero(a>0.2); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    out=Image.fromarray(rgba).crop((x0,y0,x1,y1)); k=640/max(out.size); out=out.resize((round(out.width*k),round(out.height*k)),Image.LANCZOS)
    out.save(f'{OUT}/{name}.webp',quality=86,method=6)
    out.save(f'{name}.png')
    # outline at low resolution
    m=out.getchannel('A').resize((max(2,round(out.width/4)),max(2,round(out.height/4))),Image.BOX); M=np.pad(np.asarray(m)>70,1)
    P=trace(M); far=int(np.argmax([(q[0]-P[0][0])**2+(q[1]-P[0][1])**2 for q in P])); P=simplify(P[:far+1],0.75)[:-1]+simplify(P[far:]+[P[0]],0.75)[:-1]
    poly=[[round((x-1+0.5)/m.width,3),round((y-1+0.5)/m.height,3)] for x,y in P]
    meta[name]={'ar':round(out.width/out.height,3),'poly':poly}
    import os; print(name,out.size,os.path.getsize(f'{OUT}/{name}.webp')//1024,'KB',len(poly),'pts')
json.dump(meta,open('meta.json','w'),separators=(',',':'))
