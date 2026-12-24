import sys
from PIL import Image
o,pref=sys.argv[1:3]; rows=[]
for p in sys.argv[3:]:
    a=Image.open(f'{pref}_{p}_2d.png').convert('RGB'); w,h=a.size; A=a.crop((int(w*.3),0,int(w*.7),h)); I=[A]
    for q in (pref,):
        I.append(Image.open(f'{q}_{p}_3d.png').convert('RGB').crop((120,60,870,600)))
    H=430; I=[i.resize((i.width*H//i.height,H)) for i in I]; r=Image.new('RGB',(sum(i.width+6 for i in I),H)); x=0
    for i in I: r.paste(i,(x,0)); x+=i.width+6
    rows.append(r)
O=Image.new('RGB',(max(r.width for r in rows),sum(r.height+6 for r in rows))); y=0
for r in rows: O.paste(r,(0,y)); y+=r.height+6
O.save(o)
