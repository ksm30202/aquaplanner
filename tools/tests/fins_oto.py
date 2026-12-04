import numpy as np, json
from PIL import Image, ImageDraw, ImageFilter
# fin regions in 0..1 image coords (u right, v down); base = hinge line the fin swings from
REG = {
 'oto': {'tail': 0.19,
       'dorsal': [(0.42,0),(0.64,0),(0.64,0.27),(0.55,0.32),(0.46,0.37),(0.42,0.385)],
       'ventral': [(0.32,0.80),(0.45,0.80),(0.50,0.84),(0.62,0.86),(0.64,1),(0.32,1)],
       'pect': [(0.58,0.80),(0.68,0.735),(0.80,0.70),(0.825,0.78),(0.72,0.865),(0.58,0.92)]},
 'skip': {
 'm': {'tail': 0.29,
       'dorsal': [(0.30,0),(0.62,0),(0.62,0.22),(0.57,0.245),(0.44,0.295),(0.31,0.35),(0.29,0.36)],
       'ventral': [(0.44,0.615),(0.60,0.655),(0.72,0.69),(0.74,1),(0.44,1)],
       'pect': [(0.615,0.43),(0.70,0.40),(0.765,0.44),(0.775,0.56),(0.72,0.62),(0.64,0.60)]},
 'f': {'tail': 0.255,
       'dorsal': [(0.31,0),(0.62,0),(0.62,0.225),(0.57,0.245),(0.45,0.29),(0.33,0.345),(0.30,0.36)],
       'ventral': [(0.42,0.695),(0.58,0.74),(0.685,0.795),(0.70,1),(0.42,1)],
       'pect': [(0.635,0.47),(0.72,0.45),(0.775,0.50),(0.78,0.62),(0.72,0.68),(0.65,0.64)]}}}
for sx, R in [('oto', REG['oto'])]:
    im = Image.open('real2/oto_base.webp').convert('RGBA')
    W, H = im.size
    def poly(pts, blur=2.5):
        m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon([(u*W, v*H) for u, v in pts], fill=255)
        return np.asarray(m.filter(ImageFilter.GaussianBlur(blur))).astype(np.float32) / 255
    xs = np.arange(W)[None, :] / W
    tail = np.clip((R['tail'] + 0.012 - xs) / 0.024, 0, 1) * np.ones((H, 1))
    dors = poly(R['dorsal']) * (1 - tail)
    vent = poly(R['ventral']) * (1 - tail)
    pect = poly(R['pect'], 2.0)
    pect = pect * (1 - tail - dors - vent).clip(0, 1)
    body = np.clip(1 - tail - dors - vent, 0, 1)      # the pectoral stays painted over a filled-in body (see below)
    a = np.asarray(im).astype(np.float32)
    # fill the body under the pectoral fin from its surroundings (diffusion), so a moving fin never shows a hole
    hole = poly(R['pect'], 5.0) > 0.02
    fill = a[..., :3].copy(); known = ~hole
    fill[hole] = fill[known].mean(0)
    for _ in range(700):
        avg = (np.roll(fill, 1, 0) + np.roll(fill, -1, 0) + np.roll(fill, 1, 1) + np.roll(fill, -1, 1)) / 4
        fill[hole] = avg[hole]
    # add back scale texture copied from the body just behind the fin (its fine detail only, over the smooth fill)
    sh = int(0.15 * W)
    tex = np.roll(a[..., :3], sh, 1)
    blur = np.asarray(Image.fromarray(tex.clip(0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(4))).astype(np.float32)
    fill = fill + (tex - blur)
    soft = poly(R['pect'], 3.0)[..., None]
    base = a.copy(); base[..., :3] = a[..., :3] * (1 - soft) + fill * soft
    layers = []
    for m, src in ((body, base), (tail, a), (dors, a), (vent, a), (pect, a)):
        L = src.copy(); L[..., 3] = src[..., 3] * m; layers.append(L)
    atlas = np.concatenate(layers, 0).clip(0, 255).astype(np.uint8)
    Image.fromarray(atlas, 'RGBA').save('/home/user/aquaplanner/img/sprite/tr_otocinclus_fins.webp', 'WEBP', quality=88, method=6)
    # check: colour-coded masks
    vis = np.asarray(im.convert('RGB')).astype(np.float32) * 0.5
    for m, c in ((tail, (255,255,0)), (dors, (0,255,255)), (vent, (255,0,255)), (pect, (0,255,0))):
        vis = vis * (1 - m[..., None] * 0.5) + np.array(c) * m[..., None] * 0.5
    Image.fromarray(vis.clip(0,255).astype(np.uint8)).save('real2/mask_oto.png')
    print(sx, W, H)
