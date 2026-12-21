# round 2: leaf sheets, whorls / floaters seen from above, side-view tufts, surface textures
import sys, json, os
from PIL import Image
import numpy as np
U, OUT = sys.argv[1], sys.argv[2]
LEAF = {'echinodorus_ozelot':'b43a1ccc','crinum':'15ac71a7','aponogeton':'efb2cd02','crypto_parva':'417167c2','crypto_balansae':'3d9665d9','blyxa':'89a8ded0','rotala_macrandra':'6f073077','pennywort':'a6f500bb','water_wisteria':'7da244a3','crypto_green':'0e3e7645','sagittaria':'a76635cb','vallisneria':'9ea90f74','buce_red':'1c544c21','javafern_trident':'36d71b2c','javafern_windelov':'5226b57f','proserpinaca':'576e281a','potamogeton':'736297bc','pogostemon':'a7e9640c','hygro_pinnatifida':'c93e5d4a','pearlweed':'df45a407','eriocaulon':'ec272be1','heteranthera':'b5a8d884'}
TOP = {'top_water_hyacinth':'5e477afd','top_mosaic':'a2b84e19','top_trapa':'e2937dcd','top_azolla':'04f6268a','top_redroot':'b95d1a1e','whorl_rotala_wallichii':'032076e3','whorl_egeria':'40068937','whorl_limnophila':'0d25cdc8','whorl_hornwort':'fd6793cb'}
TUFT = {'hairgrass':'1ab961ff','flame_moss':'992dde97'}
TEX = {'marsilea':'a5df31ae','pellia':'7aa09205','riccia':'ffd5724b','fissidens':'ec13cb7b','hydrocotyle':'b15bbd84'}
def key(im, lo=12, hi=48):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    d = b - np.maximum(r, g)
    al = np.clip((hi - d) / (hi - lo), 0, 1)
    b2 = np.where(al < 1, np.minimum(b, np.maximum(r, g)), b)
    return Image.fromarray(np.dstack([r, g, b2, al * 255]).astype(np.uint8), 'RGBA')
def runs(m, minlen):
    out, s = [], None
    for i, v in enumerate(m):
        if v and s is None: s = i
        if not v and s is not None:
            if i - s >= minlen: out.append((s, i))
            s = None
    if s is not None and len(m) - s >= minlen: out.append((s, len(m)))
    return out
def bleed(im):
    a = np.asarray(im).astype(np.float32); w = a[..., 3:4] / 255
    mean = (a[..., :3] * w).reshape(-1, 3).sum(0) / max(1, w.sum())
    a[..., :3] = np.where(a[..., 3:4] > 8, a[..., :3], mean)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')
meta = {}
for name, f in LEAF.items():
    im = key(Image.open(f'{U}/{f}-image.jpg')); al = np.asarray(im)[..., 3] > 128
    rows = sorted(runs(al.sum(1) > 6, 12), key=lambda r: r[0] - r[1])[:3]; rows.sort()
    N = 512; ch = N // 3; atlas = Image.new('RGBA', (N, N), (0, 0, 0, 0)); asp = []
    for i, (y0, y1) in enumerate(rows):
        cols = np.where(al[y0:y1].sum(0) > 1)[0]; x0, x1 = cols[0], cols[-1] + 1
        asp.append(round((y1 - y0) / (x1 - x0), 3))
        atlas.paste(im.crop((x0, y0, x1, y1)).resize((N - 8, ch - 8), Image.LANCZOS), (4, i * ch + 4))
    bleed(atlas).save(f'{OUT}/leaf_{name}.webp', quality=82, method=4, exact=True)
    meta[name] = {'rows': len(rows), 'asp': asp}
for name, f in TOP.items():
    im = key(Image.open(f'{U}/{f}-image.jpg'), 10, 36); al = np.asarray(im)[..., 3] > 128
    ys, xs = np.where(al); c = ((xs.min() + xs.max()) // 2, (ys.min() + ys.max()) // 2); h = max(xs.max() - xs.min(), ys.max() - ys.min()) // 2 + 8
    bleed(im.crop((c[0] - h, c[1] - h, c[0] + h, c[1] + h)).resize((384, 384), Image.LANCZOS)).save(f'{OUT}/{name}.webp', quality=82, method=4, exact=True)
for name, f in TUFT.items():
    im = key(Image.open(f'{U}/{f}-image.jpg'), 10, 40); al = np.asarray(im)[..., 3] > 128
    ys, xs = np.where(al); x0, x1, y0, y1 = xs.min() - 6, xs.max() + 7, ys.min() - 6, ys.max() + 2
    bx = np.where(al[y1 - 30:y1].sum(0) > 0)[0]; bc = (bx.min() + bx.max()) // 2; hw = max(bc - x0, x1 - bc)   # base centred
    t = im.crop((bc - hw, y0, bc + hw, y1)); w = round(384 * t.width / t.height)
    bleed(t.resize((w, 384), Image.LANCZOS)).save(f'{OUT}/tuft_{name}.webp', quality=84, method=4, exact=True)
    meta['tuft_' + name] = round(t.width / t.height, 3)
for name, f in TEX.items():
    Image.open(f'{U}/{f}-image.jpg').convert('RGB').resize((512, 512), Image.LANCZOS).save(f'{OUT}/tex_{name}.webp', quality=72, method=4)
print(json.dumps(meta))
fs = sorted(os.listdir(OUT)); W = Image.new('RGB', (8 * 200, ((len(fs) + 7) // 8) * 200), (70, 60, 90))
for i, f in enumerate(fs):
    t = Image.open(f'{OUT}/{f}').convert('RGBA').resize((192, 192)); W.paste(t, ((i % 8) * 200 + 4, (i // 8) * 200 + 4), t)
W.save(OUT + '/../sheet.png')
