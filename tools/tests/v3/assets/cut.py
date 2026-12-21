import sys
from PIL import Image, ImageFilter, ImageDraw
import numpy as np
U, OUT = sys.argv[1], sys.argv[2]
# id: (file, min brightness of background, max chroma of background, body-only trim of thin antennae)
C = {'ax_leucistic':('12038486',246,7,250),'ax_golden':('dfdf89e9',158,13,246),'ax_melanoid':('13c990fd',112,20,225),'ax_wild':('93fdbda2',240,10,248),
     'sh_yellow':('ca05c211',195,75,246),'sh_blue_velvet':('c3016868',170,9,244),'sh_crs':('b4cabc0a',165,8,247),'sh_blue_bolt':('f13c7003',172,5,249),'sh_cpo':('7d6f6bf0',175,88,246)}
BAND = {'ax_golden': ([(0, 1022), (760, 1022), (1100, 1046), (1700, 1046), (1800, 1030), (2600, 1030)], 90, 56, 30), 'sh_crs': (985, 178, 46, 26), 'sh_blue_bolt': (1000, 172, 21, 30)}
def comps(m):
    h, w = m.shape; lab = np.zeros((h, w), np.int32); out = []; n = 0
    for sy in range(h):
        for sx in range(w):
            if m[sy, sx] and not lab[sy, sx]:
                n += 1; st = [(sy, sx)]; lab[sy, sx] = n; px = []; edge = False
                while st:
                    y, x = st.pop(); px.append((y, x))
                    if y == 0 or x == 0 or y == h - 1 or x == w - 1: edge = True
                    for yy, xx in ((y+1,x),(y-1,x),(y,x+1),(y,x-1)):
                        if 0 <= yy < h and 0 <= xx < w and m[yy, xx] and not lab[yy, xx]: lab[yy, xx] = n; st.append((yy, xx))
                out.append((n, len(px), edge))
    return lab, out
for sid, (f, lt, ct, hole) in C.items():
    im = Image.open(f'{U}/{f}-image.jpg').convert('RGB'); a = np.asarray(im).astype(int)
    mn, mx = a.min(2), a.max(2)
    cand = (mx >= lt) & ((mx - mn) <= ct)
    B = BAND.get(sid)
    if B:   # under the belly only thin legs remain: wide pale runs there are the tinted floor shadow
        loose = (mx >= B[1]) & ((mx - mn) <= B[2]); 
        if isinstance(B[0], int): loose[:B[0]] = False
        else:
            xs_ = np.arange(loose.shape[1]); y0 = np.interp(xs_, [q_[0] for q_ in B[0]], [q_[1] for q_ in B[0]]); loose &= np.arange(loose.shape[0])[:, None] >= y0[None, :]
        k = B[3]; c = np.cumsum(np.pad(loose, ((0, 0), (1, 0))), 1); full = (c[:, k:] - c[:, :-k]) == k
        wide = np.zeros_like(loose)
        for i in range(k): wide[:, i:i + full.shape[1]] |= full
        cand |= wide
    q = 4; H, Wd = cand.shape[0] // q * q, cand.shape[1] // q * q
    cq = cand[:H, :Wd].reshape(H // q, q, Wd // q, q).all((1, 3)); mq = mn[:H, :Wd].reshape(H // q, q, Wd // q, q).min((1, 3))
    lab, cs = comps(cq); keepq = np.zeros_like(cq)
    for n, area, edge in cs:
        if edge or (area >= 40 and np.median(mq[lab == n]) >= hole): keepq |= lab == n
    kq = Image.fromarray((keepq * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).resize((Wd, H), Image.NEAREST)
    bg = np.zeros_like(cand); bg[:H, :Wd] = cand[:H, :Wd] & (np.asarray(kq) > 0)
    fq = ~bg[:H, :Wd].reshape(H // q, q, Wd // q, q).any((1, 3)); lab2, c2 = comps(fq); big = max(c2, key=lambda c: c[1])[0]
    kb = Image.fromarray(((lab2 == big) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).resize((Wd, H), Image.NEAREST)
    bg[:H, :Wd] |= ~(np.asarray(kb) > 0)
    al = Image.fromarray((~bg * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.GaussianBlur(1.2))
    # crop to the body: thin antennae running far out would shrink the animal
    solid = np.asarray(al.filter(ImageFilter.MinFilter(21))) > 128
    ys, xs = np.where(solid); pad = 46
    box = (max(0, xs.min() - pad), max(0, ys.min() - pad), min(im.width, xs.max() + pad + 60), min(im.height, ys.max() + pad))
    A = np.asarray(al).astype(np.float32)[box[1]:box[3], box[0]:box[2]].copy()
    w = A.shape[1]; fade = 50; A[:, -fade:] *= np.linspace(1, 0, fade)[None, :]; A[:, :8] *= np.linspace(0, 1, 8)[None, :]
    rgb = np.asarray(im).astype(np.float32)[box[1]:box[3], box[0]:box[2]]
    out = Image.fromarray(np.dstack([rgb, A]).astype(np.uint8), 'RGBA')
    bb = out.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox(); out = out.crop(bb)
    W = 472; out = out.resize((W, round(out.height * W / out.width)), Image.LANCZOS)
    fin = Image.new('RGBA', (W + 8, out.height + 8), (0, 0, 0, 0)); fin.paste(out, (4, 4))
    fin.save(f'{OUT}/{sid}_real.webp', quality=86, method=6); print(sid, fin.size)
import os
fs = sorted(f for f in os.listdir(OUT) if f.endswith('.webp')); W = Image.new('RGB', (3 * 500, 3 * 260), (60, 90, 120))
for i, f in enumerate(fs):
    t = Image.open(f'{OUT}/{f}'); W.paste(t, ((i % 3) * 500 + 10, (i // 3) * 260 + 10), t)
W.save(OUT + '/sheet.png')
