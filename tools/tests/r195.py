# r195: stocking advice counts big animals for what they really need (waste grows much faster than length); the water model keeps its own scale
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a))
    s = s.replace(a, b)
rep("""      function stockRoomWater(netL) {""", """      // room an animal takes in the stocking advice: a 14 cm goldfish dirties the water far more than four 3.5 cm tetras, so load grows faster than length (up to x7.5)
      function stockLoad(sp) { return sp.bioLoad * Math.max(1, Math.min(7.5, Math.pow((sp.sizeCm || 0) / 8, 1.9))) * (sp.shape === 'goldfish' ? 1.6 : 1); }   // goldfish and crucians are especially messy
      function stockRoomWater(netL) {""")
rep("""        let totalBioLoadAdult = 0;
""", """        let totalBioLoadAdult = 0;
        let stockNow = 0, stockAdult = 0;   // the same animals on the stocking-advice scale
""")
rep("""totalBioLoad += sp.bioLoad * Math.max(0.03, f * f); }
          totalBioLoadAdult += sp.bioLoad * count;""", """totalBioLoad += sp.bioLoad * Math.max(0.03, f * f); stockNow += stockLoad(sp) * Math.max(0.03, f * f); }
          totalBioLoadAdult += sp.bioLoad * count; stockAdult += stockLoad(sp) * count;""")
rep("const stockingPct = Math.round((totalBioLoad / effectiveCapacity) * 100);", "const stockingPct = Math.round((stockNow / effectiveCapacity) * 100);")
rep("const stockingPctAdult = Math.round((totalBioLoadAdult / effectiveCapacity) * 100);", "const stockingPctAdult = Math.round((stockAdult / effectiveCapacity) * 100);")
rep("""          totalBioLoad: Number(totalBioLoad.toFixed(2)),
          stockingPct,""", """          totalBioLoad: Number(totalBioLoad.toFixed(2)),
          stockLoad: Number(stockNow.toFixed(2)),
          stockingPct,""")
rep("const after = Math.round(((c.totalBioLoad + sp.bioLoad) / cap) * 100);", "const after = Math.round((((c.stockLoad ?? c.totalBioLoad) + stockLoad(sp)) / cap) * 100);")
rep("if ((c.totalBioLoad + sp.bioLoad) / (c.effectiveCapacity || 1) > 1.0) needs.push(bioNeed(c.totalBioLoad + sp.bioLoad, 'warn'));", "if (((c.stockLoad ?? c.totalBioLoad) + stockLoad(sp)) / (c.effectiveCapacity || 1) > 1.0) needs.push(bioNeed((c.stockLoad ?? c.totalBioLoad) + stockLoad(sp), 'warn'));")
rep("if (c.stockingPct > 100) gaps.push(bioNeed(c.totalBioLoad, 'bad'));", "if (c.stockingPct > 100) gaps.push(bioNeed(c.stockLoad ?? c.totalBioLoad, 'bad'));")
rep("            load += sp.bioLoad * Math.max(0.25, f * f);", "            load += stockLoad(sp) * Math.max(0.25, f * f);")
open(R + 'index.html', 'w', encoding='utf-8').write(s)
print('ok')
