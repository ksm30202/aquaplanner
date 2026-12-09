# test copies only: the pictures as data: URLs, so canvases stay readable when the page is opened from a file
import base64, re, sys
R='/home/user/aquaplanner/img/'
enc=lambda p: "data:image/webp;base64," + base64.b64encode(open(R + p, 'rb').read()).decode()
for f in sys.argv[1:]:
    s = open(f, encoding='utf-8').read()
    s = re.sub(r"'img/(wood|stone|art)/(\w+)\.webp'", lambda m: "'" + enc(m.group(1) + '/' + m.group(2) + '.webp') + "'", s)
    # plant pictures are named by a function: swap it for a lookup table of every file in img/plant
    import glob, os
    tab = '{' + ','.join("'%s':'%s'" % (os.path.basename(p)[:-5], enc('plant/' + os.path.basename(p))) for p in sorted(glob.glob(R + 'plant/*.webp'))) + '}'
    a = "const plantPicUrl = (name) => `img/plant/${name}.webp`;"
    if a not in s: open(f, "w", encoding="utf-8").write(s); continue
    s = s.replace(a, "const __PPT = %s; const plantPicUrl = (name) => __PPT[name];" % tab)
    open(f, 'w', encoding='utf-8').write(s)
