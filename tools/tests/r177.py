# r177: fish features corrected against references; outlet height for internal filters and sump returns
R='/home/user/aquaplanner/'; s=open(R+'index.html',encoding='utf-8').read()
def rep(a,b,n=1):
    global s; assert s.count(a)==n,(a[:80],s.count(a)); s=s.replace(a,b)
rep("kr_bitterling:         { upperIris: '#ef4444', dorsalEdge: '#111827' },","kr_bitterling:         { dorsalEdge: '#ef4444', analEdge: '#ef4444' },   // breeding males: bright red fin edges")
rep("        kr_korean_bitterling:  { upperIris: '#ef4444' },\n","")
rep("        kr_rosy_bitterling:    { upperIris: '#ef4444', dorsalEdge: '#f8fafc' },\n","")
rep("wn_jp_tanago:          { upperIris: '#ef4444', dorsalEdge: '#ef4444' },","wn_jp_tanago:          { dorsalEdge: '#ef4444' },")
rep("kr_striped_shiner:     { analEdge: '#f8fafc', dorsalEdge: '#f8fafc' },","kr_striped_shiner:     { analEdge: '#f8fafc' },")
rep("        kr_lanceolate_bitterling: { dorsalEdge: '#fb923c', analEdge: '#fb923c' },\n","")
rep("        kr_spiny_bitterling:   { dorsalEdge: '#facc15' },\n","")
rep("kr_goby_rhinogobius:   { eye: 'stern', cheek: '#38bdf8' },","kr_goby_rhinogobius:   { eye: 'stern' },")
rep("        kr_sarcocheilichthys:  { dorsalSpot: true },\n","")
# outlet height: internal filter and sump return
rep("add({ fid, nx: l ? 0.04 : 0.96, ny: 0.2, dx: l ? 1 : -1, lph, reachCm: jet });","add({ fid, nx: l ? 0.04 : 0.96, ny: (CANISTER_OUT_NY[P.internal_h] || 0.14) + 0.06, dx: l ? 1 : -1, lph, reachCm: jet });")
rep("add({ fid, nx: r ? 0.96 : 0.04, ny: 0.16, dx: r ? -1 : 1, lph, reachCm: jet });","add({ fid, nx: r ? 0.96 : 0.04, ny: (CANISTER_OUT_NY[P.sump_h] || 0.14) + 0.02, dx: r ? -1 : 1, lph, reachCm: jet });")
rep("const iy = Math.max(tank.y + tank.h * 0.16, waveY + 6);","const iy = Math.max(waveY + 6, Math.min(tank.y + tank.h * (state._floorNy ?? 0.9) - 56, Math.max(tank.y + tank.h * ((CANISTER_OUT_NY[state.filterPositions.internal_h] || 0.14) + 0.02), waveY + 6)));")
rep("const ry = Math.max(comb + 8, waveY + Math.max(8, tank.h * 0.05));","const ry = Math.min(Math.max(comb + 8, tank.y + tank.h * (state._floorNy ?? 0.9) - 18), Math.max(comb + 8, waveY + Math.max(8, tank.h * 0.05)) + tank.h * ({ mid: 0.24, low: 0.48 }[state.filterPositions.sump_h] || 0));")
HSEL = lambda idn, key: """<div class="field"><label>${isEn ? 'Outlet height' : (isJa ? '排水口の高さ' : '출수구 높이')}</label><select id="%s">${[['top', L('수면 가까이', 'Near the surface', '水面近く')], ['mid', L('중간', 'Mid-water', '中層')], ['low', L('아래쪽', 'Low', '下層')]].map(([id, lb]) => `<option value="${id}" ${(state.filterPositions.%s || 'top') === id ? 'selected' : ''}>${lb}</option>`).join('')}</select></div>""" % (idn, key)
a = s.index('<select id="selInternalPos">'); b = s.index("</div>", s.index("</select>", a)) + len("</div>")
s = s[:b] + "\n                      " + HSEL('selInternalH', 'internal_h') + s[b:]
a = s.index('<select id="selSumpOut">'); b = s.index("</select></div>", a) + len("</select></div>")
s = s[:b] + "\n                        " + HSEL('selSumpH', 'sump_h') + s[b:]
rep("          if (e.target.id === 'selSumpOut') {","          if (e.target.id === 'selInternalH') { state.filterPositions.internal_h = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }\n          if (e.target.id === 'selSumpH') { state.filterPositions.sump_h = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }\n          if (e.target.id === 'selSumpOut') {")
open(R+'index.html','w',encoding='utf-8').write(s); print('ok')
