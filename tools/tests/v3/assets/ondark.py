import sys
from PIL import Image
out, cols, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
cell = 360; rows = -(-len(files) // cols); sheet = Image.new('RGB', (cols * cell, rows * cell), (10, 40, 60))
for k, f in enumerate(files):
    im = Image.open(f).convert('RGBA'); bb = im.getbbox() or (0, 0, im.width, im.height); im = im.crop(bb)
    s = min((cell - 16) / im.width, (cell - 16) / im.height); im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.LANCZOS)
    sheet.paste(im, ((k % cols) * cell + (cell - im.width) // 2, (k // cols) * cell + (cell - im.height) // 2), im)
sheet.save(out)
