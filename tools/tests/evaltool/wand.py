# magic-wand feasibility: tap at the fish's middle, grow a connected region of similar colour; bbox IoU against the hand-marked box
import json, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi
S = sys.argv[1]; gt = json.load(open(S + '/evalph/gt.json'))
def iou(a, b):
    ix = max(0, min(a[2], b[2]) - max(a[0], b[0])); iy = max(0, min(a[3], b[3]) - max(a[1], b[1])); i = ix * iy
    u = (a[2]-a[0])*(a[3]-a[1]) + (b[2]-b[0])*(b[3]-b[1]) - i; return i / u if u > 0 else 0
def grow(lab, sx, sy, tol):
    seed = lab[max(0, sy-2):sy+3, max(0, sx-2):sx+3].reshape(-1, 3).mean(0)
    m = np.sqrt(((lab - seed) ** 2 * np.array([0.5, 1, 1])).sum(2)) < tol
    m = ndi.binary_closing(m, iterations=1); l, n = ndi.label(m); k = l[sy, sx]
    return (l == k) if k else None
def bbox(m, w, h):
    ys, xs = np.where(m); return [xs.min() / w, ys.min() / h, (xs.max() + 1) / w, (ys.max() + 1) / h]
res = {t: 0 for t in (8, 12, 16, 22, 30)}; best = 0; auto = 0; taps3 = 0
for f, g in gt.items():
    im = Image.open(S + '/evalph/img/' + f).convert('RGB'); im.thumbnail((200, 200)); w, h = im.size
    lab = np.asarray(im.convert('LAB')).astype(float) * np.array([100 / 255, 1, 1]); lab = ndi.gaussian_filter(lab, (1, 1, 0))
    cx, cy = (g[0] + g[2]) / 2, (g[1] + g[3]) / 2
    def run(px, py):
        sx, sy = min(w-1, int(px * w)), min(h-1, int(py * h)); out = {}
        for t in list(res) :
            m = grow(lab, sx, sy, t); out[t] = (iou(g, bbox(m, w, h)), m.sum() / (w * h), m) if m is not None else (0, 0, None)
        return out
    o = run(cx, cy)
    for t in res: res[t] += o[t][0] >= 0.5
    best += max(v[0] for v in o.values()) >= 0.5
    # automatic tolerance: the largest one before the region floods (area more than doubles and passes 35 % of the photo, or touches two borders)
    pick = None
    for t in sorted(res):
        io, ar, m = o[t]
        if m is None: continue
        edges = int(m[0].any()) + int(m[-1].any()) + int(m[:, 0].any()) + int(m[:, -1].any())
        if ar > 0.45 or edges >= 2: break
        pick = io
    auto += (pick or 0) >= 0.5
    # three taps along the body (head side, middle, tail side), regions united at tolerance 12/16 chosen the same way
    long_x = (g[2]-g[0]) * w >= (g[3]-g[1]) * h; un = None
    for k in (0.3, 0.5, 0.7):
        px, py = (g[0] + (g[2]-g[0]) * k, cy) if long_x else (cx, g[1] + (g[3]-g[1]) * k); o2 = run(px, py); pm = None
        for t in sorted(res):
            io, ar, m = o2[t]
            if m is None: continue
            edges = int(m[0].any()) + int(m[-1].any()) + int(m[:, 0].any()) + int(m[:, -1].any())
            if ar > 0.45 or edges >= 2: break
            pm = m
        if pm is not None: un = pm if un is None else (un | pm)
    taps3 += (iou(g, bbox(un, w, h)) if un is not None else 0) >= 0.5
n = len(gt); print('photos', n); print('fixed tolerance:', {t: v for t, v in res.items()}); print('best tolerance per photo (upper bound):', best); print('automatic tolerance, one tap:', auto); print('automatic, three taps along the body:', taps3)
