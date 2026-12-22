# second pass for backdrop bits a shape test cannot tell from fins: clear pale / faint pixels inside a hand-set box
# dewhite_box.py <src> <dst> x0 y0 x1 y1   (fractions of the opaque bounding box)
import sys
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi
src, dst = sys.argv[1], sys.argv[2]; fx0, fy0, fx1, fy1 = map(float, sys.argv[3:7]); THR = int(sys.argv[7]) if len(sys.argv) > 7 else 190; NEU = int(sys.argv[8]) if len(sys.argv) > 8 else 30
a = np.array(Image.open(src).convert('RGBA')).astype(np.int32); r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
mn = np.minimum(np.minimum(r, g), b); mx = np.maximum(np.maximum(r, g), b); op = al > 8
ys = np.where(op.any(1))[0]; xs = np.where(op.any(0))[0]; X0, X1, Y0, Y1 = xs[0], xs[-1], ys[0], ys[-1]
box = np.zeros_like(op); box[int(Y0 + (Y1 - Y0) * fy0):int(Y0 + (Y1 - Y0) * fy1) + 1, int(X0 + (X1 - X0) * fx0):int(X0 + (X1 - X0) * fx1) + 1] = True
kill = box & op & (((mn >= THR) & (mx - mn <= NEU)) | (al < 120))
kill = ndi.binary_dilation(kill, iterations=1) & box & op & (mn >= THR - 30) & (mx - mn <= NEU + 10) | kill
print(src.split('/')[-1], 'removed', int(kill.sum()))
out = a.copy(); out[..., 3] = np.where(kill, 0, al)
soft = np.array(Image.fromarray(out[..., 3].astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))); out[..., 3] = np.minimum(out[..., 3], soft)
Image.fromarray(out.astype(np.uint8)).save(dst, 'WEBP', quality=92, method=6)
