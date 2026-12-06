# r175: flow follow-ups — bigger sponge filter and sump (setups that were short of turnover), flow verdict in the main health check,
# stream fish judged by the felt turnover, outlet height for canister filters
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
assert "id: 'sponge_large'" not in s
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:80], s.count(a))
    s = s.replace(a, b)
import re
# 1. two more filters
m = re.search(r"        \{ id: 'sponge_twin', type: 'sponge'.*?\n", s); assert m
s = s[:m.end()] + "        { id: 'sponge_large', type: 'sponge', name: { ko: '대형 쌍기 스펀지 여과기 (+기포기)', en: 'Large Twin Sponge Filter (+Air)', ja: '大型ツインスポンジフィルター（エア付）' }, lph: 320, bio: 26, watts: 5, desc: { ko: '45~60cm 수조용 · 치어·새우 안전, 물살은 순하게', en: 'For 45–60 cm tanks · fry/shrimp safe, gentle current', ja: '45〜60cm水槽向け・稚魚やエビに安全、水流は穏やか' } },\n" + s[m.end():]
m = re.search(r"        \{ id: 'sump_system', type: 'sump'.*?\} \}\n", s); assert m
old = m.group(0)
s = s.replace(old, old.rstrip('\n') + ",\n        { id: 'sump_large', type: 'sump', name: { ko: '대형 섬프 여과 시스템 (150cm 이상)', en: 'Large Sump System (150 cm+ tanks)', ja: '大型サンプシステム（150cm以上）' }, lph: 3600, bio: 190, watts: 65, desc: { ko: '초대형 수조용 · 큰 리턴 펌프로 수조 전체를 돌려요', en: 'For very large tanks · a big return pump turns the whole tank over', ja: '超大型水槽向け・大きなリターンポンプで水槽全体を回します' } }\n")
rep("hasPoweredFilter && !state.selectedFilterIds.includes('sponge_twin')", "hasPoweredFilter && !state.selectedFilterIds.some(id => (FILTERS.find(f => f.id === id) || {}).type === 'sponge')")
# 2. setups that were short of turnover
for pid, old, new in [('starter_live', 'sponge_twin', 'sponge_large'), ('beginner_betta', 'sponge_twin', 'sponge_large'), ('advanced_apisto', 'sponge_twin', 'sponge_large'), ('advanced_monster', 'sump_system', 'sump_large')]:
    a = s.index("id: '%s', icon:" % pid); b = s.index("selectedFilterIds: ['%s']" % old, a); assert b - a < 6000, pid
    s = s[:b] + "selectedFilterIds: ['%s']" % new + s[b + len("selectedFilterIds: ['%s']" % old):]
# 3. the main health check speaks about colliding streams and still water
a = "        if (state.selectedFilterIds.length && (state.filterClog || 0) >= 0.45) {\n"
rep(a, """        if (flowPat.loop === 'clash') {
          diagnostics.push({ level: 'warn', text: L(`🌊 마주 보는 물줄기가 수조 가운데에서 부딪혀 순환이 약해져요 (합계 ${circTurnover.toFixed(1)}회/h → 체감 약 ${(circTurnover * flowPat.eff).toFixed(1)}회/h). 출수 방향을 한쪽으로 맞추거나 높이를 다르게 해 보세요.`, `🌊 Opposing streams collide mid-tank and weaken the circulation (total ${circTurnover.toFixed(1)}x/h → felt ≈ ${(circTurnover * flowPat.eff).toFixed(1)}x/h). Aim the outlets the same way round, or set them at different heights.`, `🌊 向かい合う水流が水槽の中央でぶつかり、循環が弱まります（合計 ${circTurnover.toFixed(1)}回/h → 体感 約${(circTurnover * flowPat.eff).toFixed(1)}回/h）。吐出の向きをそろえるか、高さを変えてみてください。`) });
        } else if (flowPat.dead >= 0.35) {
          diagnostics.push({ level: 'warn', text: L(`🌊 물줄기가 수조 길이의 약 ${Math.round(flowPat.dead * 100)}%에 닿지 않아 그쪽에 찌꺼기가 쌓여요. 출수구를 긴 쪽으로 향하게 하거나 수류 모터를 더해 보세요.`, `🌊 The streams do not reach about ${Math.round(flowPat.dead * 100)}% of the tank's length, so debris settles there. Aim the outlet along the tank or add a circulation pump.`, `🌊 水流が水槽の長さの約${Math.round(flowPat.dead * 100)}%に届かず、そこにゴミがたまります。吐出を長辺方向へ向けるか、水流ポンプを追加してみてください。`) });
        }
""" + a)
# 4. stream fish: what counts is the turnover they feel
rep("if (sp.flowPref === 'high' && (c.circTurnover ?? c.turnover) < 6) {", "if (sp.flowPref === 'high' && (c.effTurnover ?? c.circTurnover ?? c.turnover) < 6) {")
rep("(sp.flowPref === 'high' && (c.circTurnover ?? c.turnover) < 6)) {", "(sp.flowPref === 'high' && (c.effTurnover ?? c.circTurnover ?? c.turnover) < 6)) {")
rep("`계류성 어종 · 수류 부족 (${c.circTurnover ?? c.turnover}회/h, 권장 6회 이상 · 수류 모터로 보충 가능)`, `Stream fish · flow too weak (${c.circTurnover ?? c.turnover}x/h, 6x+ ideal · a circulation pump can help)`, `渓流魚 · 水流不足（${c.turnover}回/h、6回以上推奨）`",
    "`계류성 어종 · 수류 부족 (체감 ${c.effTurnover ?? c.circTurnover ?? c.turnover}회/h, 권장 6회 이상 · 수류 모터로 보충 가능)`, `Stream fish · flow too weak (felt ${c.effTurnover ?? c.circTurnover ?? c.turnover}x/h, 6x+ ideal · a circulation pump can help)`, `渓流魚 · 水流不足（体感 ${c.effTurnover ?? c.circTurnover ?? c.turnover}回/h、6回以上推奨）`")
# 5. canister outlet height
rep("ny: 0.14, dx: pos.outflow === 'left_to_right' ? 1 : -1, lph, reachCm: jet });", "ny: CANISTER_OUT_NY[pos.h] || 0.14, dx: pos.outflow === 'left_to_right' ? 1 : -1, lph, reachCm: jet });")
rep("      function flowJets(netL, clogF) {", "      const CANISTER_OUT_NY = { top: 0.14, mid: 0.4, low: 0.64 };   // outlet height as a share of the tank's height\n      function flowJets(netL, clogF) {")
rep("            const ny = tank.y + tank.h * 0.14;\n", "            const ny = Math.min(tank.y + tank.h * (state._floorNy ?? 0.9) - 16, tank.y + tank.h * (CANISTER_OUT_NY[pos.h] || 0.14));   // outlet height: near the surface, mid-water or low\n")
rep("""                          <select data-canister-outflow="${fid}">
                            ${CANISTER_OUTFLOW_OPTS.map(o => `<option value="${o.id}" ${pos.outflow === o.id ? 'selected' : ''}>${loc(o.label)}</option>`).join('')}
                          </select>
                        </div>
""", """                          <select data-canister-outflow="${fid}">
                            ${CANISTER_OUTFLOW_OPTS.map(o => `<option value="${o.id}" ${pos.outflow === o.id ? 'selected' : ''}>${loc(o.label)}</option>`).join('')}
                          </select>
                        </div>
                        <div class="field">
                          <label>${isEn ? 'Outlet height' : (isJa ? '排水口の高さ' : '출수구 높이')}</label>
                          <select data-canister-height="${fid}">
                            ${[['top', L('수면 가까이', 'Near the surface', '水面近く')], ['mid', L('중간', 'Mid-water', '中層')], ['low', L('아래쪽', 'Low', '下層')]].map(([id, lb]) => `<option value="${id}" ${(pos.h || 'top') === id ? 'selected' : ''}>${lb}</option>`).join('')}
                          </select>
                        </div>
""")
rep("          if (e.target.dataset.canisterOutflow) {", "          if (e.target.dataset.canisterHeight) { ensureCanisterPosKey(e.target.dataset.canisterHeight).h = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }\n          if (e.target.dataset.canisterOutflow) {")
open(R + 'index.html', 'w', encoding='utf-8').write(s); print('ok')
