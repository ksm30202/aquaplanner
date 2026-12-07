R='/home/user/aquaplanner/'; s=open(R+'index.html',encoding='utf-8').read()
a="        const f = sizeFactor(size);\n        const r = (v) => Math.round(v * f * 10) / 10;"
assert s.count(a)==1
s=s.replace(a,"        let f = sizeFactor(size);\n        // a small plant is a young one: the taller the kind, the more it is cut back (17 cm and under: as before)\n        if (size === 'S' && id.startsWith('pl_')) f = Math.min(f, (6 + 0.3 * base[1]) / base[1]);\n        const r = (v) => Math.round(v * f * 10) / 10;")
open(R+'index.html','w',encoding='utf-8').write(s)
