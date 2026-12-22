# Remove the pale halo a cut-out leaves round an animal: edge pixels much whiter than the animal just inside them are
# given the inside colour (shape kept), the outermost ring is softened, and tiny detached specks are dropped.
# usage: defringe.py <src dir> <dst dir> [--write]   (prints: file, share of edge pixels changed, specks removed)
import sys, os
import numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
def dist_in(mask, n=8):
    d = np.zeros(mask.shape, np.int16); cur = mask.copy()
    for k in range(1, n + 1):
        d[cur] = k
        p = np.pad(cur, 1, constant_values=False)
        cur = cur & p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:]
        if not cur.any(): break
    return d
def box(a, r):
    p = np.pad(a, ((r + 1, r), (r + 1, r)) + ((0, 0),) * (a.ndim - 2)); c = p.cumsum(0).cumsum(1); k = 2 * r + 1
    return c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]
def specks(mask, lim):
    h, w = mask.shape; seen = np.zeros(mask.shape, bool); kill = np.zeros(mask.shape, bool); n = 0
    ys, xs = np.nonzero(mask)
    for y0, x0 in zip(ys, xs):
        if seen[y0, x0]: continue
        st = [(y0, x0)]; seen[y0, x0] = True; comp = []
        while st:
            y, x = st.pop(); comp.append((y, x))
            for yy in (y - 1, y, y + 1):
                for xx in (x - 1, x, x + 1):
                    if 0 <= yy < h and 0 <= xx < w and mask[yy, xx] and not seen[yy, xx]: seen[yy, xx] = True; st.append((yy, xx))
        if len(comp) < lim:
            n += 1
            for y, x in comp: kill[y, x] = True
    return kill, n
for f in sorted(os.listdir(src)):
    if not f.endswith('.webp'): continue
    im = Image.open(os.path.join(src, f)).convert('RGBA'); a = np.asarray(im).astype(np.float32); rgb = a[..., :3].copy(); al = a[..., 3].copy()
    mask = al > 24; area = int(mask.sum())
    if not area: continue
    kill, ns = specks(mask, max(6, area * 0.0015)); al[kill] = 0; mask &= ~kill
    d = dist_in(mask); luma = rgb @ np.array([0.299, 0.587, 0.114], np.float32); changed = np.zeros(mask.shape, bool)
    for dd in range(1, 6):
        ring = mask & (d == dd) & ~changed
        if not ring.any(): continue
        ref = None
        for k, r in ((dd + 3, 5), (dd + 2, 4), (dd + 1, 3)):
            ok = (mask & (d >= k)).astype(np.float32); wsum = box(ok, r)
            if (wsum[ring] > 0).mean() < 0.02: continue
            csum = box(rgb * ok[..., None], r); have = wsum > 0
            rc = np.where(have[..., None], csum / np.maximum(wsum, 1)[..., None], 0); 
            if ref is None: ref, refok = rc, have
            else: ref = np.where(refok[..., None], ref, rc); refok = refok | have
        if ref is None: continue
        rl = ref @ np.array([0.299, 0.587, 0.114], np.float32)
        mn = rgb.min(-1); sat = rgb.max(-1) - mn
        pale = ring & refok & (mn > 150) & (sat < 60) & (luma - rl > 38)
        rgb[pale] = ref[pale] * 0.85 + rgb[pale] * 0.15; changed |= pale
        if dd == 1: al[pale] *= 0.6
    edge = int((mask & (d <= 5)).sum()); share = changed.sum() / max(1, edge)
    print(f'{f}\t{share:.3f}\t{ns}')
    if '--write' in sys.argv and (share > 0.004 or ns):
        out = np.dstack([rgb, al]).clip(0, 255).astype(np.uint8)
        Image.fromarray(out, 'RGBA').save(os.path.join(dst, f), 'WEBP', quality=92, method=6, exact=True)
