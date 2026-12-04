p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)

# ---------- state / maps
rep("""        fishSick: {},       // key → { t: 'ich' | 'fin' | 'fungus', sev: 0–1, d: day it started }""","""        fishSick: {},       // key → { t: 'ich' | 'fin' | 'fungus', sev: 0–1, d: day it started }
        fishPreg: {},       // female key → days pregnant / carrying eggs""")
rep("const INDIV_MAPS = ['fishAge', 'fishSex', 'fishBorn', 'fishSick'];","const INDIV_MAPS = ['fishAge', 'fishSex', 'fishBorn', 'fishSick', 'fishPreg'];")
rep("['fishSex', 'fishBorn', 'fishSick'].forEach(m =>","['fishSex', 'fishBorn', 'fishSick', 'fishPreg'].forEach(m =>")

# ---------- pregnancy in breedDay
rep("""          let born = 0;
          for (let f = 0; f < females; f++) {
            if (Math.random() >= 1 / rule.period) continue;
            const eggs = rule.brood[0] + Math.floor(Math.random() * (rule.brood[1] - rule.brood[0] + 1));
            const surv = Math.min(0.9, rule.surv * coverF * predF);
            let k = 0; for (let e = 0; e < eggs; e++) if (Math.random() < surv) k++;
            born += k;
          }""","""          let born = 0;
          const brood = () => {
            const eggs = rule.brood[0] + Math.floor(Math.random() * (rule.brood[1] - rule.brood[0] + 1));
            const surv = Math.min(0.9, rule.surv * coverF * predF);
            let k = 0; for (let e = 0; e < eggs; e++) if (Math.random() < surv) k++;
            return k;
          };
          if (CARRY_MODES.has(rule.mode)) {
            // livebearers and egg-carriers: a female conceives, carries for a while (belly / eggs show), then gives birth
            const gest = gestDays(rule);
            for (let i = 0; i < cnt; i++) {
              const k = `${sid}_${i}`; const a = state.fishAge?.[k];
              if (state.fishSex?.[k] !== 'f' || !(a == null || a >= need) || k in state.fishPreg) continue;
              if (Math.random() < 1 / Math.max(2, rule.period - gest)) state.fishPreg[k] = 0;
            }
          } else for (let f = 0; f < females; f++) if (Math.random() < 1 / rule.period) born += brood();""")
rep("""      function breedDay() {
        if (state.breeding === false || state.previewDays) return;""","""      const CARRY_MODES = new Set(['live', 'shrimp', 'berried', 'larvae']);
      const gestDays = (rule) => Math.round(rule.period * 0.8);
      function breedDay() {
        if (state.breeding === false || state.previewDays) return;
        if (!state.fishPreg || typeof state.fishPreg !== 'object') state.fishPreg = {};
        // carried broods move on even on a bad day; if the water turns bad, shrimp drop their eggs
        Object.keys(state.fishPreg).forEach(k => {
          const sid = k.slice(0, k.lastIndexOf('_')); const sp = SPECIES.find(x => x.id === sid);
          if (!sp || Number(k.slice(sid.length + 1)) >= (state.stockCounts[sid] || 0)) { delete state.fishPreg[k]; return; }
          const rule = breedRule(sp);
          state.fishPreg[k] += 1;
          if ((rule.mode === 'shrimp' || rule.mode === 'larvae') && (state.ammonia >= 0.5 || state.nitrite >= 0.5) && Math.random() < 0.3) { delete state.fishPreg[k]; return; }
          if (state.fishPreg[k] < gestDays(rule)) return;
          delete state.fishPreg[k];
          state._dueBirths = state._dueBirths || {}; state._dueBirths[sid] = (state._dueBirths[sid] || 0) + 1;
        });""")
rep("""          born = Math.min(born, Math.max(0, rule.cap - cnt));
          if (!born) return;""","""          const due = state._dueBirths?.[sid] || 0;
          if (due) { delete state._dueBirths[sid]; for (let d = 0; d < due; d++) born += brood(); }
          born = Math.min(born, Math.max(0, rule.cap - cnt));
          if (!born) return;""")
# due births must still happen when the usual checks would skip the species: run those first
rep("""          const rule = breedRule(sp);
          if (rule.mode === 'none' || breedBlockers(sp, rule, env).length) return;
          const need = fishMatureDays(sp) * 0.6;""","""          const rule = breedRule(sp);
          const need = fishMatureDays(sp) * 0.6;
          if (rule.mode === 'none') return;
          if (breedBlockers(sp, rule, env).length && !state._dueBirths?.[sid]) return;
          const blocked = breedBlockers(sp, rule, env).length > 0;""")
rep("""          if (CARRY_MODES.has(rule.mode)) {
            // livebearers""","""          if (blocked) { /* only the broods already carried are born today */ }
          else if (CARRY_MODES.has(rule.mode)) {
            // livebearers""")
rep("""          (state._births = state._births || []).push({ sid, n: born });
        });
      }""","""          (state._births = state._births || []).push({ sid, n: born });
        });
        state._dueBirths = {};
      }""")
rep("""        if (!(cnt >= 2)) return;
          const sp = SPECIES.find(s => s.id === sid); if (!sp) return;
          const rule = breedRule(sp);""","""        if (!(cnt >= 1)) return;
          const sp = SPECIES.find(s => s.id === sid); if (!sp) return;
          const rule = breedRule(sp);""",0) if False else None
open(p,'w').write(s)
print('ok1')
