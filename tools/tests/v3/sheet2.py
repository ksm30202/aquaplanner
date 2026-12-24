import sys
from PIL import Image
P=sys.argv[1].split(',');n=len(P);c=Image.new('RGB',(n*400 if n<6 else (n+1)//2*400,600 if n<6 else 1200))
w=n if n<6 else (n+1)//2
for i,q in enumerate(P):
  for j in (2,3): c.paste(Image.open(f'ux/p{j}_{q}.png').convert('RGB').resize((400,300)),(i%w*400,(i//w*2+j-2)*300))
c.save('ux/m1.png')
