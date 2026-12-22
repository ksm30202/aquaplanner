import sys, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
ids = sorted({f.rsplit('_', 1)[0] for f in os.listdir(d) if f.endswith('_side.png')})
per, cols, cw, ch = 40, 4, 360, 108
for s in range(0, len(ids), per):
    part = ids[s:s + per]; rows = -(-len(part) // cols); sh = Image.new('RGB', (cols * cw, rows * (ch + 12)), (0, 0, 0)); dr = ImageDraw.Draw(sh)
    for k, i in enumerate(part):
        x, y = (k % cols) * cw, (k // cols) * (ch + 12)
        for j, v in enumerate(('side', 'quarter')):
            p = os.path.join(d, f'{i}_{v}.png')
            if os.path.exists(p): sh.paste(Image.open(p).convert('RGB').resize((180, 108), Image.LANCZOS), (x + j * 180, y + 12))
        dr.text((x + 2, y), i, fill=(255, 255, 0))
    sh.save(f'{out}_{s // per}.png')
print(len(ids))
