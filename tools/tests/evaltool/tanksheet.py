import sys, os
from PIL import Image, ImageDraw, ImageFont
S, tag, ids = sys.argv[1], sys.argv[2], sys.argv[3:]; D = '%s/tankph/out_%s' % (S, tag); W, H = 400, 250
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 14)
sh = Image.new('RGB', (W * 3 * 2, (H + 18) * ((len(ids) + 1) // 2)), (25, 25, 25)); d = ImageDraw.Draw(sh)
for k, i in enumerate(ids):
    for t, nm in enumerate(('crop', 'prop', 'done')):
        fn = '%s/%s_%s.png' % (D, i, nm); x = (k % 2) * W * 3 + t * W; y = (k // 2) * (H + 18)
        if os.path.exists(fn): im = Image.open(fn).convert('RGB'); im.thumbnail((W - 4, H - 2)); sh.paste(im, (x + 2, y + 18))
        d.text((x + 4, y + 1), '%s %s' % (i, ('1 tank area found', '2 what it read', '3 layout made')[t]), fill=(255, 255, 255), font=font)
out = '%s/tankph/sheet_%s_%s.png' % (S, tag, ids[0]); sh.save(out); print(out, sh.size)
