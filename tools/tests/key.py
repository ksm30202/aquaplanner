import numpy as np, sys
from PIL import Image
def key(src, dst, prev):
    im = np.asarray(Image.open(src).convert('RGB')).astype(np.float32)
    H, W, _ = im.shape
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    # background colour from the corners
    pts = np.concatenate([im[:40, :40].reshape(-1, 3), im[:40, -40:].reshape(-1, 3), im[-40:, :40].reshape(-1, 3)])
    B = np.median(pts, 0)
    gr = g - np.maximum(r, b)
    bgr = B[1] - max(B[0], B[2])
    a = np.clip((bgr * 0.78 - gr) / (bgr * 0.55), 0, 1)
    # watermark corner (generator sparkle) is not part of the fish
    a[int(H * 0.86):, int(W * 0.9):] = 0
    # un-mix the green from partly transparent pixels, then kill the remaining spill
    am = np.maximum(a, 1e-3)[..., None]
    F = (im - (1 - am) * B) / am
    F = np.clip(F, 0, 255)
    F[..., 1] = np.minimum(F[..., 1], np.maximum(F[..., 0], F[..., 2]) * 1.02 + 6)
    edge = a < 0.92
    F[..., 1] = np.where(edge, np.minimum(F[..., 1], np.maximum(F[..., 0], F[..., 2]) * 0.82), F[..., 1])
    a[a < 0.04] = 0
    ys, xs = np.where(a > 0.3)
    x0, x1, y0, y1 = xs.min(), xs.max(), ys.min(), ys.max()
    pad = 6
    x0, y0 = max(0, x0 - pad), max(0, y0 - pad); x1, y1 = min(W - 1, x1 + pad), min(H - 1, y1 + pad)
    out = np.dstack([F, a[..., None] * 255]).astype(np.uint8)[y0:y1 + 1, x0:x1 + 1]
    img = Image.fromarray(out, 'RGBA')
    w = 560; img = img.resize((w, round(img.height * w / img.width)), Image.LANCZOS)
    img.save(dst, 'WEBP', quality=88, method=6)
    # preview on a dark tank-like background
    bg = Image.new('RGBA', img.size, (14, 60, 90, 255)); bg.alpha_composite(img); bg.convert('RGB').save(prev)
    print(dst, img.size, 'bg', B, 'bbox', x0, y0, x1, y1)
U='/root/.claude/uploads/707a3363-6f66-505b-88e5-6ccceb36aa0a/'
key(U+'e400b05c-image.png', '__TESTDIR__/base_m.webp', sys.argv[1]+'/key_m.png')
key(U+'7199f14d-image.png', '__TESTDIR__/base_f.webp', sys.argv[1]+'/key_f.png')
