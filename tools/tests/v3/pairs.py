import sys
from PIL import Image, ImageDraw
o,pref,ncol=sys.argv[1],sys.argv[2],int(sys.argv[3]); cells=[]
for p in sys.argv[4:]:
    a=Image.open(f'{pref}_{p}_2d.png').convert('RGB'); b=Image.open(f'{pref}_{p}_3d.png').convert('RGB').crop((60,40,940,610))
    bb=a.convert('L').point(lambda v:255 if v<150 else 0).getbbox(); a=a.crop(bb)
    H=330; a.thumbnail((560,H)); b=b.resize((b.width*H//b.height,H)); c=Image.new('RGB',(1080,H+6)); c.paste(a,(0,0)); c.paste(b,(566,0)); ImageDraw.Draw(c).text((4,4),p,fill=(255,0,0)); cells.append(c)
R=(len(cells)+ncol-1)//ncol; O=Image.new('RGB',(1086*ncol,336*R))
for i,c in enumerate(cells): O.paste(c,((i%ncol)*1086,(i//ncol)*336))
O.save(o)
