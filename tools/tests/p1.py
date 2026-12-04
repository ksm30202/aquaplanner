import re
p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a)
    assert c==n,(c,a[:80])
    s=s.replace(a,b)

rep("""        algaeLevel: 8,

        hardscapeItems: [""","""        algaeLevel: 8,
        detritus: 0,        // fish waste & mulm on the substrate, 0–100

        hardscapeItems: [""")

# sim model
rep("""        const leftoverCount = state.pellets.length;
        const bioLoadVal = Number(state.computed.totalBioLoad) || 0;
        const wasteProduced = (bioLoadVal * 0.014 + leftoverCount * 0.03) * step;
""","""        const leftoverCount = state.pellets.length;
        const bioLoadVal = Number(state.computed.totalBioLoad) || 0;
        // waste on the substrate (mulm): each species by how messy it is, rotting back into ammonia;
        // shrimp & snails pick through it, bottom sifters stir it up into the filter
        const wk = wasteKinetics(step, leftoverCount);
        const wasteProduced = (bioLoadVal * 0.014 + leftoverCount * 0.03 + wk.rot * 0.6) * step;
""")

rep("""        if (state.selectedFilterIds.length) state.filterClog = Math.min(1, (state.filterClog || 0) + step / 24 * (1 / 42) * (0.5 + Math.min(1.5, (state.computed.stockingPct || 0) / 100) + leftoverCount * 0.05));""",
"""        if (state.selectedFilterIds.length) state.filterClog = Math.min(1, (state.filterClog || 0) + step / 24 * (1 / 42) * (0.5 + Math.min(1.5, (state.computed.stockingPct || 0) / 100) + leftoverCount * 0.05) + wk.toFilter * 0.0004);""")

# helper before doWaterChange50
rep("""      function doWaterChange50() {
        state.ammonia = Number((state.ammonia * 0.5).toFixed(3));""","""      // how messy each kind of animal is, per unit of bioload (goldfish & turtles are famously dirty)
      const WASTE_MULT = { turtle: 2.0, goldfish: 1.6, pleco: 1.4, axolotl: 1.3, catfish: 1.2, cichlid: 1.15, snakehead: 1.2, snail: 1.2, crayfish: 1.0, shrimp: 0.6 };
      const wasteMult = sp => WASTE_MULT[sp.shape] ?? (sp.cat === 'turtle' ? 2.0 : 1.0);
      function wasteKinetics(step, leftoverCount) {
        const netL = Math.max(10, state.computed.netL || 10);
        let load = 0, pickers = 0, stirrers = 0;
        Object.entries(state.stockCounts).forEach(([sid, cnt]) => {
          if (!(cnt > 0)) return;
          const sp = SPECIES.find(s => s.id === sid); if (!sp) return;
          for (let i = 0; i < cnt; i++) { const f = fishSizeFrac(sp, state.fishAge?.[`${sid}_${i}`]); load += sp.bioLoad * Math.max(0.25, f * f) * wasteMult(sp); }
          if (sp.shape === 'shrimp' || sp.shape === 'snail') pickers += cnt;
          const h = HABIT_BY_SHAPE[sp.shape];
          if (h === 'cory' || h === 'loach' || h === 'sifter' || h === 'burrower') stirrers += cnt;
        });
        const D = state.detritus || 0;
        const produced = (load / netL) * 0.38 * step + leftoverCount * 0.02 * step;
        const rot = D * 0.004;                                                   // per hour, back into the ammonia pool
        const picked = (pickers / Math.max(1, netL / 30)) * 0.05 * (D / (D + 10)) * step;
        const flowF = Math.min(1.5, (state.computed.turnover || 0) / 6) * (1 + Math.min(1, stirrers * 0.15)) * (1 + (state._wave ? 0.4 : 0));
        const toFilter = D * 0.0015 * flowF * step;
        state.detritus = Number(Math.max(0, Math.min(100, D + produced - rot * step - picked - toFilter)).toFixed(2));
        return { rot, toFilter };
      }

      function doWaterChange50() {
        state.detritus = Number(((state.detritus || 0) * 0.4).toFixed(2));   // siphon the substrate while draining
        state.ammonia = Number((state.ammonia * 0.5).toFixed(3));""")

rep("toastWaterChange: '💧 50% 환수를 진행했습니다.',","toastWaterChange: '💧 50% 환수 + 바닥 사이펀 청소를 진행했습니다.',")
rep("toastWaterChange: '💧 50% water change completed!',","toastWaterChange: '💧 50% water change + gravel siphon done!',")
rep("toastWaterChange: '💧 50%換水を実行しました！',","toastWaterChange: '💧 50%換水＋底砂掃除を実行しました！',")

# diagnostics
rep("""        if (stockingPct > 110) {
          diagnostics.push({""","""        if ((state.detritus || 0) >= 45) {
          diagnostics.push({
            level: state.detritus >= 75 ? 'bad' : 'warn',
            text: L(`바닥에 배설물·찌꺼기가 쌓였습니다(${Math.round(state.detritus)}%). 썩으면서 암모니아가 나옵니다 — 환수 때 사이펀으로 바닥을 청소하세요.`,
              `Fish waste is piling up on the substrate (${Math.round(state.detritus)}%). It rots into ammonia — siphon the gravel during a water change.`,
              `底床にフンや汚れが溜まっています（${Math.round(state.detritus)}%）。腐敗してアンモニアになるので、換水時に底砂を掃除してください。`)
          });
        }

        if (stockingPct > 110) {
          diagnostics.push({""")

rep("""          chem.push(`${L('이끼', 'Algae', 'コケ')} <b class="${lv(state.algaeLevel, 30, 60)}">${Math.round(state.algaeLevel)}%</b>`);
          document.getElementById('chemSummary')""","""          chem.push(`${L('이끼', 'Algae', 'コケ')} <b class="${lv(state.algaeLevel, 30, 60)}">${Math.round(state.algaeLevel)}%</b>`);
          if ((state.detritus || 0) >= 15) chem.push(`${L('찌꺼기', 'Waste', '汚れ')} <b class="${lv(state.detritus, 45, 75)}">${Math.round(state.detritus)}%</b>`);
          document.getElementById('chemSummary')""")

# save
rep("ammonia: state.ammonia, nitrite: state.nitrite, nitrate: state.nitrate, algaeLevel: state.algaeLevel,\n                cycleMaturity",
    "ammonia: state.ammonia, nitrite: state.nitrite, nitrate: state.nitrate, algaeLevel: state.algaeLevel, detritus: state.detritus,\n                cycleMaturity")
# day1
rep("'ammonia', 'nitrite', 'nitrate', 'algaeLevel', 'filterClog'];","'ammonia', 'nitrite', 'nitrate', 'algaeLevel', 'filterClog', 'detritus'];")
rep("state.ammonia = 0; state.nitrite = 0; state.nitrate = 0; state.algaeLevel = 0; state.filterClog = 0;","state.ammonia = 0; state.nitrite = 0; state.nitrate = 0; state.algaeLevel = 0; state.filterClog = 0; state.detritus = 0;")
rep("'stockCounts', 'ammonia', 'nitrite', 'nitrate', 'algaeLevel', 'simDay', 'simHour',","'stockCounts', 'ammonia', 'nitrite', 'nitrate', 'algaeLevel', 'detritus', 'simDay', 'simHour',")
rep("state.ammonia = 0; state.nitrite = 0; state.nitrate = 5; state.algaeLevel = 3;","state.ammonia = 0; state.nitrite = 0; state.nitrate = 5; state.algaeLevel = 3; state.detritus = 0;")
rep("""        state.nitrate = 0;
        state.algaeLevel = 0;
        state.simDay = 1;""","""        state.nitrate = 0;
        state.algaeLevel = 0;
        state.detritus = 0;
        state.simDay = 1;""")
rep("if (empty) { state.ammonia = 0; state.nitrite = 0; state.nitrate = 0; state.algaeLevel = 0;","if (empty) { state.detritus = 0; state.ammonia = 0; state.nitrite = 0; state.nitrate = 0; state.algaeLevel = 0;")
open(p,'w').write(s)
