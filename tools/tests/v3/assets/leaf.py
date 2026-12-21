import sys, json
from PIL import Image, ImageFilter
import numpy as np
U, OUT = sys.argv[1], sys.argv[2]
LEAF = {'sword':'a301868a','crypto':'b1a8cffc','bolbitis':'d21c4b4d','anubias':'d734f6ca','javafern':'5593bab0','tiger_lotus':'88ffe037','buce':'5edbd2f0','hygrophila':'ceba7745','ludwigia':'8aff360e','rotala_rotundifolia':'e3f0efd6','alternanthera':'f0e7a189','bacopa':'0795f963'}
TOP = {'salvinia':'9a657226','frogbit':'012f41f6','waterlettuce':'ffc94d33','duckweed':'f6aef70c'}
TEX = {'bark_red':'d7be0c6f','bark_dark':'39e23a12','montecarlo':'37100323','moss':'c7d8f693'}
def key(im, lo=12, hi=48):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = b - np.maximum(r, g)
    al = np.clip((hi - d) / (hi - lo), 0, 1)
    b2 = np.where(al < 1, np.minimum(b, np.maximum(r, g)), b)   # despill the fringe
    out = np.dstack([r, g, b2, al * 255]).astype(np.uint8)
    return Image.fromarray(out, 'RGBA')
def runs(mask1d, minlen):
    out, s = [], None
    for i, v in enumerate(mask1d):
        if v and s is None: s = i
        if not v and s is not None:
            if i - s >= minlen: out.append((s, i))
            s = None
    if s is not None and len(mask1d) - s >= minlen: out.append((s, len(mask1d)))
    return out
meta = {}
for name, f in LEAF.items():
    im = key(Image.open(f'{U}/{f}-image.jpg'))
    al = np.asarray(im)[..., 3] > 128
    rows = runs(al.sum(1) > 6, 40)
    rows = sorted(rows, key=lambda r: r[0] - r[1])[:3]; rows.sort()
    N = 512; ch = N // 3
    atlas = Image.new('RGBA', (N, N), (0, 0, 0, 0)); asp = []
    for i, (y0, y1) in enumerate(rows):
        cols = np.where(al[y0:y1].sum(0) > 2)[0]; x0, x1 = cols[0], cols[-1] + 1
        leaf = im.crop((x0, y0, x1, y1)); asp.append(round((y1 - y0) / (x1 - x0), 3))
        leaf = leaf.resize((N - 8, ch - 8), Image.LANCZOS)
        atlas.paste(leaf, (4, i * ch + 4))
    # bleed leaf colour into the transparent surround so mip-mapping does not pull in black
    a = np.asarray(atlas).astype(np.float32); rgb = a[..., :3] * (a[..., 3:4] / 255)
    mean = rgb.reshape(-1, 3).sum(0) / max(1, (a[..., 3] / 255).sum())
    a[..., :3] = np.where(a[..., 3:4] > 8, a[..., :3], mean)
    Image.fromarray(a.astype(np.uint8), 'RGBA').save(f'{OUT}/leaf_{name}.webp', quality=82, method=6, exact=True)
    meta[name] = {'rows': len(rows), 'asp': asp}
for name, f in TOP.items():
    src = Image.open(f'{U}/{f}-image.jpg').convert('RGB'); a = np.asarray(src).astype(int)
    blue = (a[..., 2] - np.maximum(a[..., 0], a[..., 1])) > 90
    ys, xs = np.where(blue); src = src.crop((xs.min() + 6, ys.min() + 6, xs.max() - 5, ys.max() - 5))
    im = key(src, 10, 36); al = np.asarray(im)[..., 3] > 128
    ys, xs = np.where(al); c = ((xs.min() + xs.max()) // 2, (ys.min() + ys.max()) // 2); h = max(xs.max() - xs.min(), ys.max() - ys.min()) // 2 + 8
    im = im.crop((c[0] - h, c[1] - h, c[0] + h, c[1] + h)).resize((384, 384), Image.LANCZOS)
    a = np.asarray(im).astype(np.float32); m = a[..., 3] > 128; mean = a[..., :3][m].mean(0)
    a[..., :3] = np.where(a[..., 3:4] > 8, a[..., :3], mean)
    Image.fromarray(a.astype(np.uint8), 'RGBA').save(f'{OUT}/top_{name}.webp', quality=82, method=6, exact=True)
for name, f in TEX.items():
    Image.open(f'{U}/{f}-image.jpg').convert('RGB').resize((512, 512), Image.LANCZOS).save(f'{OUT}/tex_{name}.webp', quality=72, method=6)
print(json.dumps(meta))
# contact sheet
import os
fs = sorted(os.listdir(OUT)); W = Image.new('RGB', (5 * 260, ((len(fs) + 4) // 5) * 260), (70, 60, 90))
for i, f in enumerate(fs):
    t = Image.open(f'{OUT}/{f}').convert('RGBA').resize((250, 250)); W.paste(t, ((i % 5) * 260 + 5, (i // 5) * 260 + 5), t)
W.save(OUT + '/../sheet.png')
