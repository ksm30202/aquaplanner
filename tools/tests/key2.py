import numpy as np, sys
from PIL import Image
U='/root/.claude/uploads/707a3363-6f66-505b-88e5-6ccceb36aa0a/'
O='__TESTDIR__/real2/'
def key(src, plant, cut=None, lo=0.78, rng=0.55):
    im = np.asarray(Image.open(U+src).convert('RGB')).astype(np.float32)
    H, W, _ = im.shape
    s = max(8, W//40)
    pts = np.concatenate([im[:s,:s].reshape(-1,3), im[:s,-s:].reshape(-1,3), im[-s:,:s].reshape(-1,3)])
    B = np.median(pts, 0)
    r, g, b = im[...,0], im[...,1], im[...,2]
    gr = g - np.maximum(r, b); bgr = B[1] - max(B[0], B[2])
    a = np.clip((bgr*lo - gr) / (bgr*rng), 0, 1)
    a[int(H*0.80):, int(W*0.84):] = 0          # generator sparkle
    if cut: y0c, y1c = cut; a[:int(H*y0c)] = 0; a[int(H*y1c):] = 0
    am = np.maximum(a, 1e-3)[..., None]
    F = np.clip((im - (1-am)*B) / am, 0, 255)
    if plant:   # green is real here: only tame the fringe
        edge = a < 0.85
        F[...,1] = np.where(edge, np.minimum(F[...,1], np.maximum(F[...,0], F[...,2])*1.6 + 30), F[...,1])
    else:
        F[...,1] = np.minimum(F[...,1], np.maximum(F[...,0], F[...,2])*1.02 + 6)
        F[...,1] = np.where(a < 0.92, np.minimum(F[...,1], np.maximum(F[...,0], F[...,2])*0.82), F[...,1])
    a[a < 0.04] = 0
    return np.dstack([F, a[...,None]*255])
def crop(A, pad=4):
    ys, xs = np.where(A[...,3] > 70)
    x0,x1,y0,y1 = xs.min(),xs.max(),ys.min(),ys.max()
    return A[max(0,y0-pad):y1+pad+1, max(0,x0-pad):x1+pad+1]
def save(A, name, w=None, h=None):
    img = Image.fromarray(A.clip(0,255).astype(np.uint8), 'RGBA')
    if w: img = img.resize((w, round(img.height*w/img.width)), Image.LANCZOS)
    if h: img = img.resize((round(img.width*h/img.height), h), Image.LANCZOS)
    img.save(O+name+'.webp', 'WEBP', quality=86, method=6)
    bg = Image.new('RGBA', img.size, (14,60,90,255)); bg.alpha_composite(img); bg.convert('RGB').save(O+'prev_'+name+'.png')
    print(name, img.size)
    return img
oto = crop(key('f1b50b73-image.png', False)); save(oto, 'oto_base', w=560)
moss = crop(key('8bbdf300-image.png', True, cut=(0, 0.728))); save(moss, 'moss', w=480)
hw = key('1e47cfa1-image.png', True); Wd = hw.shape[1]
save(crop(hw[:, :int(Wd*0.505)]), 'hornwort_a', h=640); save(crop(hw[:, int(Wd*0.505):]), 'hornwort_b', h=640)
sal = crop(key('1fcfc6c2-image.png', True)); save(sal, 'salvinia', w=480)
ball = crop(key('bdc8b715-image.png', True, cut=(0, 0.785))); save(ball, 'mossball', w=256)
# black sand: the band itself, its grainy top edge keyed out, made to repeat sideways (ends cross-faded)
sd = key('fdb65cd5-image.png', False)[150:272]
F = 128; Wd = sd.shape[1]; t = (np.arange(F) / F)[None, :, None]
tile = sd[:, :Wd - F].copy(); tile[:, :F] = sd[:, Wd - F:] * (1 - t) + sd[:, :F] * t
save(tile, 'sand', h=96)
