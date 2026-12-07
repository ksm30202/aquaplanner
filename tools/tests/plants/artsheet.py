import os
from PIL import Image,ImageDraw
done=[l.split()[0] for l in open('dl2.log') if l.startswith('pl_')]
ids=[f[:-4] for f in sorted(os.listdir('art')) if f[:-4] not in done]
W=216; im=Image.new('RGB',(W*6,W*((len(ids)+5)//6)),'white'); d=ImageDraw.Draw(im)
for k,i in enumerate(ids):
    x,y=(k%6)*W,(k//6)*W; im.paste(Image.open(f'art/{i}.png').convert('RGB').resize((W,W)),(x,y)); d.rectangle((x,y,x+150,y+13),fill='black'); d.text((x+2,y+1),i,fill='yellow')
im.save('rest.jpg',quality=85); print(ids)
