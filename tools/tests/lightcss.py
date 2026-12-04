"""Generate a [data-theme="light"] override stylesheet from a dark-theme CSS text.
Text colours that are light become dark (same hue), dark surfaces become light,
borders/shadows are adapted. Saturated accent fills (and the text sitting on them) are kept."""
import re, colorsys

P = ':root[data-theme="light"]'
COLOR_RE = re.compile(r'#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b|rgba?\([^()]*\)')

def parse(c):
    c = c.strip()
    if c.startswith('#'):
        h = c[1:]
        if len(h) == 3: h = ''.join(ch * 2 for ch in h)
        r, g, b = int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)
        a = int(h[6:8], 16) / 255 if len(h) == 8 else 1.0
        return r, g, b, a
    nums = re.findall(r'[\d.]+%?', c)
    r, g, b = (float(x) for x in nums[:3])
    a = float(nums[3]) if len(nums) > 3 else 1.0
    return r, g, b, a

def fmt(r, g, b, a):
    r, g, b = (max(0, min(255, round(x))) for x in (r, g, b))
    if a >= 0.999: return '#%02x%02x%02x' % (r, g, b)
    return 'rgba(%d, %d, %d, %s)' % (r, g, b, ('%.3f' % a).rstrip('0').rstrip('.'))

def hls(r, g, b): return colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
def from_hls(h, l, s): r, g, b = colorsys.hls_to_rgb(h, l, s); return r * 255, g * 255, b * 255

def rel_lum(r, g, b):
    f = lambda v: (v / 255) / 12.92 if v / 255 <= 0.03928 else (((v / 255) + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)

def text_col(c):
    r, g, b, a = parse(c); h, l, s = hls(r, g, b)
    if l <= 0.5 and rel_lum(r, g, b) <= 0.13: return c
    nl = min(l, 1.02 - l) if l > 0.5 else l
    while nl > 0.05 and rel_lum(*from_hls(h, nl, s)) > 0.11: nl -= 0.01
    return fmt(*from_hls(h, nl, s), max(a, 0.92))

def bg_col(c):
    r, g, b, a = parse(c); h, l, s = hls(r, g, b)
    if l < 0.3 or (l < 0.5 and s < 0.45):
        return fmt(*from_hls(h, 1 - l * 0.32, min(s, 0.55)), a)
    return c

def border_col(c):
    r, g, b, a = parse(c); h, l, s = hls(r, g, b)
    if l > 0.55: return fmt(*from_hls(h, max(0.3, 1 - l), s), min(1, a * 1.7))
    if l < 0.3: return fmt(*from_hls(h, 0.82, min(s, 0.4)), a)
    return c

def shadow_col(c):
    r, g, b, a = parse(c); h, l, s = hls(r, g, b)
    if l < 0.3: return fmt(15, 23, 42, round(a * 0.28, 3))
    return c

def is_accent_fill(c):
    r, g, b, a = parse(c); h, l, s = hls(r, g, b)
    return a >= 0.6 and s >= 0.45 and 0.25 <= l <= 0.75

def conv_value(prop, val, keep_text):
    p = prop.lower()
    if p.startswith('--'): return None
    if p in ('color', 'fill', 'stroke', 'caret-color', '-webkit-text-fill-color', 'text-decoration-color'):
        if keep_text: return None
        f = text_col
    elif p.startswith('background'):
        f = bg_col
    elif p.startswith('border') or p.startswith('outline') or p == 'column-rule':
        f = border_col
    elif 'shadow' in p or p == 'filter':
        f = shadow_col
    else:
        return None
    new = COLOR_RE.sub(lambda m: f(m.group(0)), val)
    return new if new != val else None

def split_decls(body):
    out, depth, cur = [], 0, ''
    for ch in body:
        if ch == '(': depth += 1
        elif ch == ')': depth -= 1
        if ch == ';' and depth == 0: out.append(cur); cur = ''
        else: cur += ch
    if cur.strip(): out.append(cur)
    return [d for d in out if ':' in d]

def prefix_sel(sel):
    res = []
    for s in sel.split(','):
        s = s.strip()
        if not s: continue
        if s in ('html', ':root'): res.append(P)
        elif s == 'body': res.append(P + ' body')
        elif s.startswith('html ') : res.append(P + s[4:])
        else: res.append(P + ' ' + s)
    return ', '.join(res)

def transform(css):
    out = []
    i, n = 0, len(css)
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
    n = len(css)
    while i < n:
        j = css.find('{', i)
        if j < 0: break
        head = css[i:j].strip()
        # find matching brace
        depth, k = 0, j
        while k < n:
            if css[k] == '{': depth += 1
            elif css[k] == '}':
                depth -= 1
                if depth == 0: break
            k += 1
        block = css[j + 1:k]
        i = k + 1
        if head.startswith('@keyframes') or head.startswith('@font-face'):
            continue
        if head.startswith('@media') or head.startswith('@supports'):
            inner = transform(block)
            if inner.strip(): out.append(head + ' {\n' + inner + '}\n')
            continue
        if head.startswith('@'): continue
        if head.strip() == ':root': continue      # variables are written by hand
        decls = split_decls(block)
        bgvals = [v for d in decls for (pp, v) in [d.split(':', 1)] if pp.strip().lower() in ('background', 'background-color')]
        keep_text = any(is_accent_fill(m.group(0)) for v in bgvals for m in COLOR_RE.finditer(v))
        new = []
        for d in decls:
            prop, val = d.split(':', 1)
            nv = conv_value(prop.strip(), val.strip(), keep_text)
            if nv is not None: new.append('%s: %s' % (prop.strip(), nv))
            elif COLOR_RE.search(val) and not prop.strip().startswith('--') and re.match(r'(color|background|border|outline|fill|stroke|box-shadow)', prop.strip().lower()):
                # unchanged colours are repeated with the same prefix so state rules (.on, :hover) keep beating base rules
                new.append('%s: %s' % (prop.strip(), val.strip()))
        if new:
            out.append('%s { %s; }\n' % (prefix_sel(head), '; '.join(new)))
    return ''.join(out)

if __name__ == '__main__':
    import sys
    print(transform(open(sys.argv[1], encoding='utf-8').read()))
