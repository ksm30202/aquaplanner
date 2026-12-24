import glob,sys
from PIL import Image,ImageDraw
for k in sys.argv[1:]:
    f=sorted(glob.glob(f'ux/s{k}[0-9][0-9].png')); pc=k=='f'; w,h=(660,371) if pc else (290,580); n=3 if pc else 7
    c=Image.new('RGB',(n*(w+4),((len(f)+n-1)//n)*(h+4)))
    for i,q in enumerate(f):
        im=Image.open(q).convert('RGB').resize((w,h)); ImageDraw.Draw(im).text((3,3),k+q[-6:-4],fill=(255,0,0)); c.paste(im,((i%n)*(w+4),(i//n)*(h+4)))
    c.save(f'ux/sheet_{k}.png')
