import sys
from PIL import Image
out, cols, files = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
ims = [Image.open(f).convert('RGB') for f in files]; w, h = ims[0].size; rows = -(-len(ims) // cols)
W = Image.new('RGB', (w * cols, h * rows))
for i, im in enumerate(ims): W.paste(im, ((i % cols) * w, (i // cols) * h))
sc = min(1.0, 1900 / W.width); W.resize((int(W.width * sc), int(W.height * sc))).save(out)
