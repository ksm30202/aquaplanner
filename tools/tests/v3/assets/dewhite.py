# remove the leftover pale backdrop/shadow slab under a cut-out fish: dewhite.py <src> <dst> [--write]
# pale grey-white patches are taken as whole connected pieces; a piece goes only if it is a real patch, lies in the lower
# part of the animal, is long and flat (a ground shadow, not a fin), and reaches the outline
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
src, dst = sys.argv[1], sys.argv[2]; write = '--write' in sys.argv
im = Image.open(src).convert('RGBA'); a = np.array(im).astype(np.int32); r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
mn = np.minimum(np.minimum(r, g), b); mx = np.maximum(np.maximum(r, g), b); op = al > 24
ys = np.where(op.any(axis=1))[0]; y0, y1 = ys[0], ys[-1]; mid = y0 + (y1 - y0) * 0.5
pale = op & (mn >= 185) & (mx - mn <= 26)
lab, n = ndi.label(pale); edge = op & ~ndi.binary_erosion(op, iterations=2)
kill = np.zeros_like(op); tot = op.sum(); rep = []
for i, sl in enumerate(ndi.find_objects(lab), 1):
    m = lab[sl] == i; area = m.sum(); h = sl[0].stop - sl[0].start; w = sl[1].stop - sl[1].start
    cy = sl[0].start + ndi.center_of_mass(m)[0]
    if area < tot * 0.0025 or cy < mid or w < h * 2.2 or not (edge[sl] & m).any(): continue
    kill[sl] |= m; rep.append(f'{w}x{h}')
print(f'{src.split("/")[-1]} removed {kill.sum()} ({kill.sum() / max(1, tot) * 100:.1f}%) pieces {" ".join(rep)}')
if write and kill.any():
    # take the pale rim around each removed piece with it, then soften the new edge
    grown = ndi.binary_dilation(kill, iterations=3) & op & (mn >= 150) & (mx - mn <= 40)
    out = a.copy(); out[..., 3] = np.where(kill | grown, 0, al)
    soft = np.array(Image.fromarray(out[..., 3].astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))); out[..., 3] = np.minimum(out[..., 3], soft)
    Image.fromarray(out.astype(np.uint8)).save(dst, 'WEBP', quality=92, method=6)
