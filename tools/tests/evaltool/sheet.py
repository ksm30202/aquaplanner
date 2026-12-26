import json,sys,glob
from PIL import Image, ImageDraw
S=sys.argv[1]; tag=sys.argv[2]; only=sys.argv[3] if len(sys.argv)>3 else 'bad'
gt=json.load(open(S+'/evalph/gt.json')); rows={}
for f in glob.glob(S+'/evalph/%s_*.json'%tag):
    for r in json.load(open(f)): rows[r['f']]=r
def iou(a,b):
    ix=max(0,min(a[2],b[2])-max(a[0],b[0])); iy=max(0,min(a[3],b[3])-max(a[1],b[1])); i=ix*iy
    u=(a[2]-a[0])*(a[3]-a[1])+(b[2]-b[0])*(b[3]-b[1])-i; return i/u if u>0 else 0
items=[]
for f,g in sorted(gt.items()):
    r=rows.get(f,{}); b=r.get('bb') or r.get('rbb'); v=iou(g,[b['x0'],b['y0'],b['x1'],b['y1']]) if b else 0
    good=r.get('ok') and v>=0.5
    if only=='all' or not good: items.append((f,g,b,r,v))
W,H=320,240; cols=6; rowsN=(len(items)+cols-1)//cols; sheet=Image.new('RGB',(W*cols,H*rowsN),(30,30,30)); d=ImageDraw.Draw(sheet)
for k,(f,g,b,r,v) in enumerate(items):
    im=Image.open(S+'/evalph/img/'+f).convert('RGB').resize((W-6,H-20)); x=(k%cols)*W+3; y=(k//cols)*H+2; sheet.paste(im,(x,y)); w,h=im.size
    d.rectangle([x+g[0]*w,y+g[1]*h,x+g[2]*w,y+g[3]*h],outline=(0,255,0),width=2)
    if b: d.rectangle([x+b['x0']*w,y+b['y0']*h,x+b['x1']*w,y+b['y1']*h],outline=(255,40,40) if r.get('ok') else (255,160,0),width=2)
    d.text((x,y+h+2),'%s %s %.2f %s'%(f[3:-4][:18],'ok' if r.get('ok') else 'FAIL:'+str(r.get('why')),v,('f%.2f'%r['fish']) if r.get('fish') is not None else ''),fill=(255,255,255))
sheet.save(S+'/evalph/dbg_%s.png'%tag); print(len(items),sheet.size)
