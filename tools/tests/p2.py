p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)

# ---- state defaults
rep("""        detritus: 0,        // fish waste & mulm on the substrate, 0–100
""","""        detritus: 0,        // fish waste & mulm on the substrate, 0–100
        fishSex: {},        // per individual (same keys as fishAge): 'm' | 'f'
        fishBorn: {},       // individuals born in this tank (key → tank day), so Day 1 can take them back out
        breeding: true,     // pairs breed when conditions are right
""")

# ---- size of fry: negative age = born in the tank, smaller than shop juveniles
rep("""      function fishSizeFrac(sp, age) {
        if (age == null) return 1;
        const tt""","""      const FRY_DAYS = 24;   // newborns reach shop-juvenile size in about three and a half weeks
      function fishSizeFrac(sp, age) {
        if (age == null) return 1;
        if (age < 0) return fishStartFrac(sp) * (0.22 + 0.78 * Math.max(0, 1 + age / FRY_DAYS));
        const tt""")
rep("totalBioLoad += sp.bioLoad * Math.max(0.25, f * f); }","totalBioLoad += sp.bioLoad * Math.max(0.03, f * f); }")
rep("load += sp.bioLoad * Math.max(0.25, f * f) * wasteMult(sp); }","load += sp.bioLoad * Math.max(0.03, f * f) * wasteMult(sp); }")

# ---- sync: sex per individual, balanced within the species
rep("""        Object.keys(state.fishAge).forEach(k => { if (!keep.has(k)) delete state.fishAge[k]; });
        state._legacyAdult = false;""","""        Object.keys(state.fishAge).forEach(k => { if (!keep.has(k)) delete state.fishAge[k]; });
        state._legacyAdult = false;
        if (!state.fishSex || typeof state.fishSex !== 'object') state.fishSex = {};
        if (!state.fishBorn || typeof state.fishBorn !== 'object') state.fishBorn = {};
        ['fishSex', 'fishBorn', 'fishSick'].forEach(m => { if (state[m]) Object.keys(state[m]).forEach(k => { if (!keep.has(k)) delete state[m][k]; }); });
        Object.entries(state.stockCounts).forEach(([sid, count]) => {
          let m = 0, f = 0;
          for (let i = 0; i < count; i++) { const x = state.fishSex[`${sid}_${i}`]; if (x === 'm') m++; else if (x === 'f') f++; }
          for (let i = 0; i < count; i++) {
            const k = `${sid}_${i}`;
            if (state.fishSex[k]) continue;
            const x = m < f ? 'm' : (f < m ? 'f' : (i % 2 ? 'm' : 'f'));   // keep each species close to 1:1
            state.fishSex[k] = x; if (x === 'm') m++; else f++;
          }
        });""")

# ---- helpers: per-individual maps, compaction, sex counts, breeding rules
rep("""      // ---- Bottom-dweller behaviour: each benthic species lives the way it does in a real tank ----""","""      // ---- individuals: age / sex / born / sickness live in maps keyed `${sid}_${i}`; removing one shifts the rest down
      const INDIV_MAPS = ['fishAge', 'fishSex', 'fishBorn', 'fishSick'];
      function compactSpecies(sid, keep) {
        const n = state.stockCounts[sid] || 0;
        const kept = [];
        for (let i = 0; i < n; i++) if (keep(i, `${sid}_${i}`)) kept.push(i);
        if (kept.length === n) return 0;
        const snap = {};
        INDIV_MAPS.forEach(m => { const o = state[m]; if (!o) return; snap[m] = {}; for (let i = 0; i < n; i++) { const k = `${sid}_${i}`; if (k in o) snap[m][i] = o[k]; delete o[k]; } });
        const ents = new Map(state.entities.map(e => [e.key, e]));
        kept.forEach((oi, ni) => {
          INDIV_MAPS.forEach(m => { if (snap[m] && oi in snap[m]) state[m][`${sid}_${ni}`] = snap[m][oi]; });
          const e = ents.get(`${sid}_${oi}`); if (e) e._newKey = `${sid}_${ni}`;
        });
        state.entities = state.entities.filter(e => !e.key.startsWith(sid + '_') || e._newKey).map(e => { if (e._newKey) { e.key = e._newKey; delete e._newKey; } return e; });
        state.stockCounts[sid] = kept.length;
        if (state.selectedFishKey?.startsWith(sid + '_')) state.selectedFishKey = null;
        return n - kept.length;
      }
      function removeIndividual(key) {
        const sid = key.slice(0, key.lastIndexOf('_'));
        return compactSpecies(sid, (i, k) => k !== key);
      }
      function addIndividual(sid, sex, age = 0, born = null) {
        const i = state.stockCounts[sid] || 0;
        state.stockCounts[sid] = i + 1;
        const k = `${sid}_${i}`;
        state.fishAge[k] = age;
        if (sex) state.fishSex[k] = sex;
        if (born != null) state.fishBorn[k] = born;
        return k;
      }
      function sexCounts(sid) {
        const n = state.stockCounts[sid] || 0; let m = 0, f = 0, fry = 0;
        for (let i = 0; i < n; i++) { const k = `${sid}_${i}`; if (state.fishSex?.[k] === 'm') m++; else f++; if ((state.fishAge?.[k] ?? 0) < 0) fry++; }
        return { m, f, fry };
      }
      const sexOf = (key) => state.fishSex?.[key] || null;

      // how each kind breeds in a home tank. period = days between broods per female, brood = eggs/young, surv = share that grows up
      // with average cover and tankmates; cap = most the tank will hold of that species from breeding
      function breedRule(sp) {
        const id = sp.id, sh = sp.shape;
        if (['sh_amano', 'sh_pinocchio', 'sh_nerite', 'sh_horn_snail'].includes(id)) return { mode: 'none', why: L('유생이 바닷물(기수)에서만 자라 어항에서는 번식하지 않아요', 'larvae need brackish water, so they don\\'t breed in a freshwater tank', '幼生は汽水でしか育たないため、淡水水槽では繁殖しません') };
        if (sh === 'bitterling') return { mode: 'none', why: L('살아 있는 민물조개 속에 알을 낳아야 해서 조개 없이는 번식하지 않아요', 'they lay eggs inside a live freshwater mussel, so no mussel means no breeding', '生きた淡水二枚貝の中に産卵するため、貝がいないと繁殖しません') };
        if (sh === 'guppy' && id !== 'kr_medaka' || sh === 'platy' || sh === 'swordtail') return { mode: 'live', period: 28, brood: [5, 16], surv: 0.3, cap: 40, eatsOwn: true };
        if (id === 'kr_medaka') return { mode: 'scatter', period: 10, brood: [8, 20], surv: 0.08, cap: 40, eatsOwn: true, plantEggs: true };
        if (sh === 'shrimp') {
          if (id === 'sh_kr_palaemon') return { mode: 'larvae', period: 40, brood: [15, 40], surv: 0.03, cap: 30 };
          return { mode: 'shrimp', period: 32, brood: [10, 25], surv: 0.55, cap: 80, soft: ['sh_crs', 'sh_blue_bolt', 'sh_orange_sunkist'].includes(id) };
        }
        if (sh === 'snail') return id === 'sh_apple_snail' ? { mode: 'eggs_above', period: 30, brood: [30, 80], surv: 0.06, cap: 15 } : { mode: 'live', period: 30, brood: [2, 8], surv: 0.7, cap: 40 };
        if (sh === 'crayfish') return { mode: 'berried', period: 45, brood: [15, 40], surv: 0.15, cap: 12, eatsOwn: true };
        if (sh === 'betta' || sh === 'gourami') return { mode: 'bubble', period: 21, brood: [20, 60], surv: 0.05, cap: 20, eatsOwn: true, calm: true };
        if (sh === 'cory') return { mode: 'scatter', period: 21, brood: [8, 20], surv: 0.06, cap: 30, eatsOwn: true };
        if (id === 'tr_ancistrus') return { mode: 'cave', period: 30, brood: [10, 30], surv: 0.35, cap: 20, cave: true };
        if (id === 'tr_electric_yellow') return { mode: 'mouth', period: 35, brood: [10, 25], surv: 0.45, cap: 25 };
        if (id === 'tr_oscar' || id === 'tr_flowerhorn' || sh === 'discus') return { mode: 'none', why: L('큰 수조와 따로 꾸린 번식 세팅이 필요해 일반 어항에서는 다루지 않아요', 'needs a big, dedicated breeding setup, so it isn\\'t simulated in a community tank', '大型の専用繁殖水槽が必要なため、一般水槽では扱いません') };
        if (sh === 'cichlid' || sh === 'angel') return { mode: 'guard', period: 30, brood: [20, 60], surv: 0.12, cap: 20, cave: id !== 'tr_angelfish' };
        if ((sh === 'tetra' || sh === 'danio' || sh === 'barb' || sh === 'goldfish') && sp.cat !== 'native' || id === 'kr_crucian') return { mode: 'scatter', period: 14, brood: [20, 60], surv: 0.012, cap: 40, eatsOwn: true, plantEggs: true };
        return { mode: 'none', why: sp.cat === 'turtle' ? L('알을 낳을 육지 둥지와 부화 온도 관리가 따로 필요해요', 'needs a land nesting box and egg incubation', '産卵用の陸地と卵の温度管理が別に必要です')
          : sp.cat === 'native' ? L('계절 변화·여울 등 자연 조건이 있어야 해서 어항 번식은 드물어요', 'needs seasonal changes and riffles, so it rarely breeds in a tank', '季節変化や瀬などの自然条件が必要で、水槽での繁殖はまれです')
          : L('어항에서 번식시키기 어려운 종이에요', 'rarely breeds in a home tank', '水槽での繁殖は難しい種です') };
      }
      const BREED_MODE_NAME = {
        live: ['새끼를 낳음(난태생)', 'livebearer', '卵胎生'], scatter: ['알을 흩뿌림', 'egg scatterer', 'ばらまき産卵'], shrimp: ['포란 후 치새우', 'carries eggs, hatches as shrimplets', '抱卵→稚エビ'],
        larvae: ['포란 후 유생', 'carries eggs, larvae drift', '抱卵→浮遊幼生'], eggs_above: ['수면 위 벽에 알덩이', 'egg clutch above the waterline', '水面上に卵塊'], berried: ['배에 알을 품음', 'carries eggs under the tail', '腹に抱卵'],
        bubble: ['거품집 산란', 'bubble-nest builder', '泡巣産卵'], cave: ['동굴 산란·수컷이 지킴', 'cave spawner, male guards', '洞窟産卵・オスが守る'], mouth: ['입에 품어 기름', 'mouthbrooder', 'マウスブルーダー'], guard: ['알·치어를 부부가 지킴', 'pair guards eggs and fry', 'ペアで卵と稚魚を守る']
      };
      // what stops a species from breeding right now (empty = it can)
      function breedBlockers(sp, rule, env) {
        const out = [];
        const n = state.stockCounts[sp.id] || 0;
        let mm = 0, mf = 0;
        const need = fishMatureDays(sp) * 0.6;
        for (let i = 0; i < n; i++) { const k = `${sp.id}_${i}`; const a = state.fishAge?.[k]; const adult = a == null || a >= need; if (!adult) continue; if (state.fishSex?.[k] === 'm') mm++; else mf++; }
        if (!mm || !mf) out.push(L(`다 자란 암수가 필요해요(현재 ♂${mm} ♀${mf})`, `needs an adult male and female (now ♂${mm} ♀${mf})`, `成熟したオスとメスが必要です（現在 ♂${mm} ♀${mf}）`));
        if (env.temp < sp.temp[0] || env.temp > sp.temp[1]) out.push(L(`수온 ${env.temp}°C가 맞지 않아요(${sp.temp[0]}–${sp.temp[1]}°C)`, `water at ${env.temp}°C is outside ${sp.temp[0]}–${sp.temp[1]}°C`, `水温${env.temp}°Cが合いません（${sp.temp[0]}–${sp.temp[1]}°C）`));
        if (state.ammonia >= 0.25 || state.nitrite >= 0.25 || state.nitrate >= 50) out.push(L('수질이 나빠요', 'water quality is poor', '水質が悪いです'));
        if (rule.soft && !getSubstrate().softSoil) out.push(L('약산성 소일이 필요해요', 'needs soft acidic soil', '弱酸性ソイルが必要です'));
        if (rule.calm && (env.turnover > 7 || state._wave)) out.push(L('물살이 세서 거품집이 흩어져요', 'the current breaks up the bubble nest', '水流が強く泡巣が壊れます'));
        if (rule.cave && !(state._hardNorm || []).some(x => x.cave)) out.push(L('알을 낳을 동굴(유목·돌 동굴)이 필요해요', 'needs a cave (wood or stone) to spawn in', '産卵用の洞窟（流木・石）が必要です'));
        if (n >= rule.cap) out.push(L('이미 충분히 늘었어요', 'already at the most this tank holds', '十分に増えています'));
        if ((env.stockingPct || 0) >= 130) out.push(L('수조가 과밀해요', 'the tank is overstocked', '過密です'));
        return out;
      }
      // hiding places for eggs & young: fine-leaved and floating plants, moss, carpets
      function fryCover() {
        let c = 0;
        state.plantItems.forEach(it => {
          const d = PLANTS.find(p => p.id === it.id); if (!d) return;
          const g = Math.min(2, it.gr || 1);
          if (d.zone === 'fl') c += 0.5 * g;
          else if (/moss|모스|riccia|리시아/i.test(d.id + loc(d.name))) c += 0.7 * g;
          else if (d.zone === 'fg') c += 0.25 * g;
          else c += 0.12 * g;
        });
        return c / Math.max(1, (state.computed.netL || 60) / 40);
      }
      function breedDay() {
        if (state.breeding === false || state.previewDays) return;
        const env = { temp: state.computed.temp, turnover: state.computed.turnover, stockingPct: state.computed.stockingPct };
        const cover = fryCover();
        const tw = getTankDims().w;
        Object.entries(state.stockCounts).forEach(([sid, cnt]) => {
          if (!(cnt >= 2)) return;
          const sp = SPECIES.find(s => s.id === sid); if (!sp) return;
          const rule = breedRule(sp);
          if (rule.mode === 'none' || breedBlockers(sp, rule, env).length) return;
          const need = fishMatureDays(sp) * 0.6;
          let females = 0;
          for (let i = 0; i < cnt; i++) { const k = `${sid}_${i}`; const a = state.fishAge?.[k]; if (state.fishSex?.[k] === 'f' && (a == null || a >= need)) females++; }
          // anything in the tank big enough to eat the young (adults of the same species too, for most)
          let preds = 0;
          Object.entries(state.stockCounts).forEach(([oid, oc]) => {
            if (!(oc > 0)) return; const o = SPECIES.find(s => s.id === oid); if (!o || isInvert(o) && o.shape !== 'crayfish') return;
            if (oid === sid && !rule.eatsOwn) return;
            if (o.sizeCm >= sp.sizeCm * 0.6 || o.sizeCm >= 3) preds += oc * Math.min(3, o.sizeCm / 5);
          });
          const predF = 1 / (1 + preds * 0.09 / Math.max(1, (state.computed.netL || 60) / 60));
          const coverF = 1 + Math.min(2.5, cover * (rule.plantEggs || rule.mode === 'live' || rule.mode === 'shrimp' ? 1.2 : 0.5));
          let born = 0;
          for (let f = 0; f < females; f++) {
            if (Math.random() >= 1 / rule.period) continue;
            const eggs = rule.brood[0] + Math.floor(Math.random() * (rule.brood[1] - rule.brood[0] + 1));
            const surv = Math.min(0.9, rule.surv * coverF * predF);
            let k = 0; for (let e = 0; e < eggs; e++) if (Math.random() < surv) k++;
            born += k;
          }
          born = Math.min(born, Math.max(0, rule.cap - cnt));
          if (!born) return;
          for (let b = 0; b < born; b++) addIndividual(sid, Math.random() < 0.5 ? 'm' : 'f', -FRY_DAYS, state.simDay);
          (state._births = state._births || []).push({ sid, n: born });
        });
      }
      function flushBirths(asText) {
        const B = state._births || [];
        state._births = [];
        if (!B.length) return '';
        const m = {}; B.forEach(b => { m[b.sid] = (m[b.sid] || 0) + b.n; });
        const txt = '🐣 ' + Object.entries(m).map(([sid, n]) => { const sp = SPECIES.find(s => s.id === sid); return L(`${loc(sp?.name).split(' (')[0]} 새끼 ${n}마리`, `${n} baby ${loc(sp?.name).split(' (')[0]}`, `${loc(sp?.name).split('（')[0]}の稚魚 ${n}匹`); }).join(', ') + L('가 태어났어요', ' born', 'が生まれました');
        state.logs.unshift(`[Day ${state.simDay}] ${txt}`); if (state.logs.length > 40) state.logs.length = 40;
        syncEntitiesWithStock(); calculateEcosystem(); renderSelectionBar(); renderHomeStock(true);
        if (!asText) showToast(txt, 'ok');
        return txt;
      }

      // ---- Bottom-dweller behaviour: each benthic species lives the way it does in a real tank ----""")

# ---- daily hook
rep("""        state.simDay += extraDays;
        state.simHour = totalHours % 24;
""","""        state.simDay += extraDays;
        state.simHour = totalHours % 24;
        for (let d = 0; d < extraDays; d++) breedDay();
""")
rep("""        if (state.realTime) reanchorClock();
        state._pvVer = (state._pvVer || 0) + 1;
        calculateEcosystem();
        updateAllDisplays();
      }""","""        if (state.realTime) reanchorClock();
        state._pvVer = (state._pvVer || 0) + 1;
        calculateEcosystem();
        updateAllDisplays();
        flushBirths();
      }""")
rep("""        if (state.nitrate >= 40) parts.push(L('💧 환수가 필요해 보여요', '💧 Time for a water change', '💧 換水が必要そうです'));""","""        if (state.nitrate >= 40) parts.push(L('💧 환수가 필요해 보여요', '💧 Time for a water change', '💧 換水が必要そうです'));
        { const bt = flushBirths(true); if (bt) parts.push(bt); }""")
rep("""        runHours(Math.min(dh, 24 * 14));
        updateAllDisplays();
      }""","""        runHours(Math.min(dh, 24 * 14));
        updateAllDisplays();
        flushBirths();
      }""")

# ---- report: breeding notes as info lines (after the balanced/ok line)
rep("""                : '완벽한 생태 밸런스! 수온, pH, 용존산소, 여과 순환 및 생물 합사 조건이 안정적입니다.')
          });
        }
""","""                : '완벽한 생태 밸런스! 수온, pH, 용존산소, 여과 순환 및 생물 합사 조건이 안정적입니다.')
          });
        }
        // breeding: which pairs can breed now, and what is stopping the others
        if (state.breeding !== false) Object.entries(state.stockCounts).forEach(([sid, cnt]) => {
          if (!(cnt > 0)) return;
          const sp = SPECIES.find(x => x.id === sid); if (!sp) return;
          const rule = breedRule(sp); const nm = loc(sp.name).split(' (')[0].split('（')[0];
          if (rule.mode === 'none') { if (cnt >= 2 && !rule.why.includes('어항에서 번식시키기 어려운') && !/rarely breeds in a home|繁殖は難しい種/.test(rule.why)) diagnostics.push({ level: 'info', text: `🐣 ${nm}: ${rule.why}` }); return; }
          const bl = breedBlockers(sp, rule, { temp, turnover, stockingPct });
          const mode = loc({ ko: BREED_MODE_NAME[rule.mode][0], en: BREED_MODE_NAME[rule.mode][1], ja: BREED_MODE_NAME[rule.mode][2] });
          diagnostics.push({ level: 'info', text: bl.length
            ? `🐣 ${nm} (${mode}): ${bl.join(' · ')}`
            : L(`🐣 ${nm} (${mode}): 번식할 수 있어요 · 약 ${rule.period}일마다, 새끼는 숨을 곳(부상초·모스·잎이 촘촘한 수초)이 많고 다른 물고기가 적을수록 많이 살아남아요`,
                `🐣 ${nm} (${mode}): can breed · about every ${rule.period} days; more young survive with cover (floating plants, moss, fine-leaved plants) and fewer tankmates`,
                `🐣 ${nm}（${mode}）：繁殖できます · 約${rule.period}日ごと。隠れ家（浮草・モス・細かい葉の水草）が多く、他の魚が少ないほど稚魚が生き残ります`) });
        });
""")

# ---- save + Day1 + resets
rep("fishAge: state.fishAge, realTime:","fishAge: state.fishAge, fishSex: state.fishSex, fishBorn: state.fishBorn, breeding: state.breeding, realTime:")
rep("""'ammonia', 'nitrite', 'nitrate', 'algaeLevel', 'filterClog', 'detritus'];""","""'ammonia', 'nitrite', 'nitrate', 'algaeLevel', 'filterClog', 'detritus', 'stockCounts', 'fishSex', 'fishBorn'];""")
rep("""          Object.keys(state.fishAge || {}).forEach(k => { state.fishAge[k] = 0; });
          state.ammonia = 0;""","""          Object.keys(state.stockCounts).forEach(sid => compactSpecies(sid, (i, k) => !(k in (state.fishBorn || {}))));   // young born here weren't there on day 1
          state.fishBorn = {};
          Object.keys(state.fishAge || {}).forEach(k => { state.fishAge[k] = 0; });
          state.ammonia = 0;""")
rep("""        state.stockCounts = {};
        state.fishAge = {};
        state.filterClog = 0;""","""        state.stockCounts = {};
        state.fishAge = {}; state.fishSex = {}; state.fishBorn = {};
        state.filterClog = 0;""")
rep("""        state.stockCounts = { ...p.fish };
""","""        state.stockCounts = { ...p.fish };
        state.fishSex = {}; state.fishBorn = {};
""")
rep("""          const RESET_KEYS = ['hardscapeItems', 'plantCounts', 'plantItems', 'stockCounts',""","""          const RESET_KEYS = ['hardscapeItems', 'plantCounts', 'plantItems', 'stockCounts', 'fishAge', 'fishSex', 'fishBorn',""")
open(p,'w').write(s)
print('ok')
