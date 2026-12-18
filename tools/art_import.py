#!/usr/bin/env python3
"""Turn delivered object pictures ({id}.png) into the app's picture pieces.

  python3 art_import.py <folder of pngs> <repo root> [--apply]

For each hardscape picture: key out a solid background if the picture has no transparency
(green #00FF00, or blue #0000FF for plants), trim to the object, shrink to 768 px on the long side,
save as WebP (img/wood, img/stone or img/art), and measure its width/height (ar) and outline
(poly, plus poly2 for a second detached part). The outline is what the layout uses to stack,
tie plants and tap — it never waits for the image.
Without --apply it only reports; with --apply it writes the WebP files and the WOOD_ART entries
in app/render/artwork.js (replacing an existing entry of the same id).
Plants are checked and saved under img/plant/ but not wired in yet (they sway; see the plant step).
"""
import sys, os, re, json
from PIL import Image
import numpy as np

LONG = 768
src, root = sys.argv[1], sys.argv[2]
APPLY = '--apply' in sys.argv

def load_items(root):
    eco = open(os.path.join(root, 'app', 'engine', 'ecosystem.js'), encoding='utf-8').read()
    art = open(os.path.join(root, 'app', 'render', 'artwork.js'), encoding='utf-8').read()
    cm = {}
    i = eco.index('const ITEM_CM'); j = eco.index('};', i)
    for m in re.finditer(r"(\w+): \[([\d.]+), ([\d.]+)(?:, ([\d.]+))?\]", eco[i:j]):
        cm[m.group(1)] = (float(m.group(2)), float(m.group(3)))
    return eco, art, cm

def key_out(im, plant):
    a = np.asarray(im.convert('RGBA')).astype(np.float32)
    if (a[..., 3] < 250).mean() > 0.01:   # it has its own transparency
        return a
    # the background: the colour of the corners (or the colour we asked for)
    corners = np.concatenate([a[:4, :4, :3].reshape(-1, 3), a[:4, -4:, :3].reshape(-1, 3), a[-4:, :4, :3].reshape(-1, 3), a[-4:, -4:, :3].reshape(-1, 3)])
    bg = np.median(corners, 0)
    d = np.sqrt(((a[..., :3] - bg) ** 2).sum(-1))
    alpha = np.clip((d - 40) / 60, 0, 1)   # within 40 of the background: gone; past 100: solid; a soft edge between
    # take the background's tint out of the soft edge (spill)
    k = 1 - alpha[..., None]
    rgb = np.clip((a[..., :3] - bg * k) / np.maximum(alpha[..., None], 1e-3), 0, 255)
    ch = int(np.argmax(bg))   # the keyed channel cannot be brighter than the other two (green/blue fringe)
    o = [c for c in range(3) if c != ch]
    rgb[..., ch] = np.minimum(rgb[..., ch], np.maximum(rgb[..., o[0]], rgb[..., o[1]]) * 1.05 + 4)
    a[..., :3] = rgb; a[..., 3] = alpha * 255
    return a

def trim(a):
    m = a[..., 3] > 24
    ys, xs = np.where(m)
    if not len(xs): return None
    return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

def trace(mask):
    """outer boundary of the largest parts (Moore neighbour tracing), as (x, y) pixel corners"""
    H, W = mask.shape
    lab = np.zeros((H, W), np.int32); parts = []
    n = 0
    for y in range(H):
        for x in range(W):
            if mask[y, x] and not lab[y, x]:
                n += 1; st = [(y, x)]; lab[y, x] = n; cnt = 0; start = (y, x)
                while st:
                    cy, cx = st.pop(); cnt += 1
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        yy, xx = cy + dy, cx + dx
                        if 0 <= yy < H and 0 <= xx < W and mask[yy, xx] and not lab[yy, xx]:
                            lab[yy, xx] = n; st.append((yy, xx))
                parts.append((cnt, n, start))
    parts.sort(reverse=True)
    out = []
    for cnt, n, start in parts[:2]:
        if out and cnt < 0.03 * parts[0][0]: break
        m = lab == n
        dirs = [(0, 1), (1, 1), (1, 0), (1, -1), (0, -1), (-1, -1), (-1, 0), (-1, 1)]   # (dy, dx) clockwise from east
        y0, x0 = start; pts = [(x0, y0)]; cy, cx = y0, x0; d = 6
        for _ in range(H * W * 2):
            found = False
            for k in range(8):
                nd = (d + 6 + k) % 8   # start looking back-left of the way we came
                yy, xx = cy + dirs[nd][0], cx + dirs[nd][1]
                if 0 <= yy < H and 0 <= xx < W and m[yy, xx]:
                    cy, cx, d = yy, xx, nd; found = True; break
            if not found or (cy, cx) == (y0, x0): break
            pts.append((cx, cy))
        out.append(pts)
    return out

def simplify(pts, eps):
    if len(pts) < 3: return pts
    def rdp(P):
        a, b = np.array(P[0], float), np.array(P[-1], float); ab = b - a; L = np.hypot(*ab) or 1
        dmax, idx = 0, 0
        for i in range(1, len(P) - 1):
            d = abs(ab[0] * (P[i][1] - a[1]) - ab[1] * (P[i][0] - a[0])) / L
            if d > dmax: dmax, idx = d, i
        if dmax > eps: return rdp(P[:idx + 1])[:-1] + rdp(P[idx:])
        return [P[0], P[-1]]
    far = max(range(len(pts)), key=lambda i: (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2)
    return rdp(pts[:far + 1])[:-1] + rdp(pts[far:] + [pts[0]])[:-1]

def outline(a):
    H, W = a.shape[:2]; s = 300 / max(H, W)
    small = Image.fromarray(a[..., 3].astype(np.uint8)).resize((max(1, round(W * s)), max(1, round(H * s))), Image.BILINEAR)
    m = np.asarray(small) > 100
    polys = []
    for P in trace(m):
        P = simplify(P, 1.2)
        h, w = m.shape
        polys.append([[round((x + 0.5) / w, 3), round((y + 0.5) / h, 3)] for x, y in P])
    return polys

def main():
    eco, art, cm = load_items(root)
    rep = []; entries = {}
    for f in sorted(os.listdir(src)):
        if not f.lower().endswith('.png'): continue
        id_ = f[:-4]; plant = id_.startswith('pl_')
        if not plant and not re.search(r"\b%s: \[" % re.escape(id_), eco):
            rep.append(f'?? {f}: no such object id'); continue
        a = trim(key_out(Image.open(os.path.join(src, f)), plant))
        if a is None: rep.append(f'!! {f}: empty after removing the background'); continue
        H, W = a.shape[:2]; ar = W / H
        want = cm.get(id_); note = ''
        if want:
            war = want[0] / want[1]; off = ar / war - 1
            note = f'size {want[0]}x{want[1]} cm (w/h {war:.2f}) vs picture {ar:.2f} ({off:+.0%})'
            if abs(off) > 0.10: note += f' -> over 10%: height would become {want[0] / ar:.1f} cm'
        polys = outline(a)
        s = min(1, LONG / max(W, H))
        im = Image.fromarray(a.astype(np.uint8), 'RGBA').resize((max(1, round(W * s)), max(1, round(H * s))), Image.LANCZOS)
        sub = 'plant' if plant else 'wood' if id_.startswith('dw_') else 'stone' if id_.startswith('st_') else 'art'
        rel = f'img/{sub}/{id_}.webp'
        if APPLY:
            os.makedirs(os.path.join(root, 'img', sub), exist_ok=True)
            im.save(os.path.join(root, rel), 'WEBP', quality=86, method=6)
            kb = os.path.getsize(os.path.join(root, rel)) // 1024
        else:
            kb = '-'
        rep.append(f'ok {f}: {im.size[0]}x{im.size[1]} {kb} KB, outline {len(polys[0])} points{" + a second part" if len(polys) > 1 else ""}; {note}')
        if not plant:
            e = {'url': rel, 'ar': round(ar, 3)}
            if id_.startswith('st_'): e['flip'] = 1
            e['soft'] = 0   # new pictures have no heavy outline to soften
            e['poly'] = polys[0]
            if len(polys) > 1: e['poly2'] = polys[1]
            entries[id_] = e
    if APPLY and entries:
        i = art.index('const WOOD_ART = {'); j = art.index('\n  };', i)
        body = art[i:j]
        for id_, e in entries.items():
            js = '{ ' + ', '.join(f"{k}: {json.dumps(v, separators=(',', ':')) if k.startswith('poly') else repr(v) if isinstance(v, str) else v}" for k, v in e.items()) + ' }'
            line = f"    {id_}: {js}"
            m = re.search(r"\n    %s: \{[^\n]*\}(,?)" % re.escape(id_), body)
            if m: body = body[:m.start()] + '\n' + line + m.group(1) + body[m.end():]
            else: body = body.rstrip() + ',\n' + line
        art = art[:i] + body + art[j:]
        open(os.path.join(root, 'app', 'render', 'artwork.js'), 'w', encoding='utf-8').write(art)
    print('\n'.join(rep))
    print(f'{len(entries)} picture entries' + (' written' if APPLY else ' (dry run; add --apply)'))

main()
