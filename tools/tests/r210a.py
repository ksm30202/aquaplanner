import json,sys
S=sys.argv[1]; p='/home/user/aquaplanner/index.html'; s=open(p,encoding='utf8').read()
rows=json.load(open(S+'/audit/depth_all.json'))
items=[]
for r in rows:
    id,shape,cur,bd=r[0],r[1],r[2],r[3]
    if not r[9] or shape=='pleco' or cur is None: continue
    if id=='tr_discus': bd=0.82
    if abs(bd-cur)/cur>0.06: items.append((id,round(bd,3)))
extra={'kr_amur_minnow':0.21,'tr_leopard_danio':0.22,'wn_jp_medaka_youkihi':0.21,'tr_endlers_guppy':0.25,'tr_ram_electric_blue':0.42,'tr_acei':0.29,'tr_dalmatian_molly':0.32,'tr_cory_albino':0.35,'tr_discus_blue':0.82}
for g in 'fancy full_black albino_red blue_grass red_grass yellow_grass blue_mosaic red_mosaic tuxedo tuxedo_blue cobra koi japan_blue moscow platinum dumbo_red leopard pairi'.split(): extra['tr_guppy_'+g]=0.24
items+=list(extra.items())
lines=[]; row=[]
for id,d in items:
    row.append(f"{id}: {d}")
    if len(row)==6: lines.append('        '+', '.join(row)); row=[]
if row: lines.append('        '+', '.join(row))
block = """      // Body depth measured on reference photos (depth / standard length). A template has one depth, which made
      // slender species look as stout as the stoutest member of the group.
      const FISH_DEPTH = {
""" + ',\n'.join(lines) + """
      };
      SPECIES.forEach(sp => {
        const d = FISH_DEPTH[sp.id]; if (!d) return;
        const base = Object.assign({}, FISH_PROFILES[sp.shape] || FISH_PROFILES.tetra, sp.prof || {});
        const k = Math.max(0.8, Math.min(1.3, Math.sqrt(base.depth / d)));   // fins are sized from the depth: keep them from shrinking or growing with it
        sp.prof = Object.assign({}, sp.prof || {}, { depth: d, dorsal: +((base.dorsal || 0) * k).toFixed(3), anal: +((base.anal || 0) * k).toFixed(3) });
      });

"""
anchor="      // =========================================================================\n"
i=s.index("        if (t.pat !== undefined) FISH_PATTERN[sp.id] = t.pat;\n      });\n")
j=s.index(anchor,i)
s=s[:j]+block+s[j:]
open(p,'w',encoding='utf8').write(s); print(len(items))
