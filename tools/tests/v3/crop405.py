from PIL import Image
a=Image.open('d405_beginner_shrimp.png').convert('RGB')
o=Image.new('RGB',(1432,1900),(255,0,120)); o.paste(a.crop((0,100,1432,520)),(0,0)); o.paste(a.crop((700,650,1432,1000)).resize((1432,684)),(0,430)); o.paste(Image.open('d405_n_pond.png').convert('RGB').crop((0,100,1432,480)),(0,1120)); o.paste(Image.open('d405_w_pygmy.png').convert('RGB').crop((0,100,1432,480)),(0,1510)); o.save('d405.png')
