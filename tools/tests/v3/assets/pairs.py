import sys
from PIL import Image, ImageDraw
out, tag, ids = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
o = Image.new('RGB', (360 * len(ids), 740), (255, 255, 255)); d = ImageDraw.Draw(o)
for k, pr in enumerate(ids):
    a = Image.open(f'ux/{tag}_{pr}_2d.png').convert('RGB'); b = Image.open(f'ux/{tag}_{pr}_3d.png').convert('RGB').crop((0, 140, 400, 700))
    a = a.resize((360, int(a.height * 360 / a.width))); b = b.resize((360, 504))
    o.paste(a, (k * 360, 14)); o.paste(b, (k * 360, 236)); d.text((k * 360 + 4, 1), pr, fill=(0, 0, 0))
o.save(out)
