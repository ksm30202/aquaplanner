import sys
from PIL import Image
o=Image.new('RGB',(1500,450*(len(sys.argv)-2)))
for r,n in enumerate(sys.argv[2:]):
    for c,i in enumerate(('tr_neon','tr_ember')):
        im=Image.open(f'../nachat/cmp/{n}_{i}_any00.jpg'); w,h=im.size; o.paste(im.crop((0,int(h*.55),int(w*.5),int(h*.85))).resize((745,445)),(c*750,r*450))
o.save(sys.argv[1])
