import os,sys,re
from PIL import Image,ImageDraw
ids=[l.split()[0] for l in open('dl2.log') if l.startswith('pl_')]
a,b=int(sys.argv[1]),int(sys.argv[2]); ids=ids[a:b]; W=260
im=Image.new('RGB',(W*5,W*len(ids)),'white'); d=ImageDraw.Draw(im)
for r,i in enumerate(ids):
    ap=Image.open(f'art/{i}.png').convert('RGB').resize((W,W)); im.paste(ap,(0,r*W))
    for j in range(4):
        f=f'ph2/{i}_{j}.jpg'
        if os.path.exists(f):
            try:
                p=Image.open(f).convert('RGB'); s=min(p.size); p=p.crop(((p.width-s)//2,(p.height-s)//2,(p.width+s)//2,(p.height+s)//2)).resize((W,W)); im.paste(p,(W*(j+1),r*W))
            except Exception as e: pass
    d.rectangle((0,r*W,170,r*W+13),fill='black'); d.text((2,r*W+1),i,fill='yellow')
im.save(f'ps{a}.jpg',quality=82); print(ids)
