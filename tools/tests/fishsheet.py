import sys,os,json
from PIL import Image, ImageDraw
S=sys.argv[1]; a,b=int(sys.argv[2]),int(sys.argv[3]); ids=json.load(open(S+'/fishref/ids.json'))[a:b]
W=250; H=166; cols=2
rows=(len(ids)+1)//2
o=Image.new('RGB',(W*3*cols,(H+14)*rows),'#222'); d=ImageDraw.Draw(o)
for n,i in enumerate(ids):
    x0=(n%2)*W*3; y=(n//2)*(H+14); d.text((x0+4,y+1),i,fill='#fff')
    try: o.paste(Image.open(f'{S}/fishref/art/{i}.jpg').resize((W,H)),(x0,y+14))
    except Exception as e: pass
    k2=0
    for k in range(3):
        f=f'{S}/fishref/ph/{i}_{k}.jpg'
        if os.path.exists(f) and k2<2:
            try:
                im=Image.open(f).convert('RGB'); im.thumbnail((W,H)); o.paste(im,(x0+W*(k2+1),y+14)); k2+=1
            except Exception: pass
o.save(S+'/fishref/sheet.jpg',quality=78); print(o.size)
