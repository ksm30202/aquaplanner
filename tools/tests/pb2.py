p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:90]); s=s.replace(a,b)

rep("""        Object.entries(state.stockCounts).forEach(([sid, cnt]) => {
          if (!(cnt >= 2)) return;
          const sp = SPECIES.find(s => s.id === sid); if (!sp) return;
          const rule = breedRule(sp);
          const need""","""        Object.entries(state.stockCounts).forEach(([sid, cnt]) => {
          if (!(cnt >= 1)) return;   // a lone pregnant livebearer still gives birth
          const sp = SPECIES.find(s => s.id === sid); if (!sp) return;
          const rule = breedRule(sp);
          const need""")
rep("""          state.breeding = state.breeding === false;
""","""          state.breeding = state.breeding === false;
          if (!state.breeding) state.fishPreg = {};
""")

# ---------- look per sex: profile overrides, colours, marks and size
rep("""      // females of the showy species are plainer (guppy, betta, gourami, swordtail, paradise fish, bitterling in colour)""","""      // ---- what tells male from female, species by species (adult features fade in as the fish matures)
      function mixHex(a, b, k) {
        const pa = /^#?([0-9a-f]{6})$/i.exec(a || ''), pb = /^#?([0-9a-f]{6})$/i.exec(b || ''); if (!pa || !pb) return a;
        const x = parseInt(pa[1], 16), y = parseInt(pb[1], 16);
        const c = (sh) => Math.round(((x >> sh) & 255) * (1 - k) + ((y >> sh) & 255) * k).toString(16).padStart(2, '0');
        return '#' + c(16) + c(8) + c(0);
      }
      function sexTraits(sp, sex, adult, preg) {
        const f = sex === 'f', id = sp.id, sh = sp.shape;
        const T = { prof: null, color: null, fin: null, marks: null, scale: 1, male: !f && adult };
        const base = FISH_PROFILES[sh];
        const P = (o) => { T.prof = Object.assign({}, base, o); };
        const gravid = f && preg != null ? preg : null;
        if (!adult) {                                   // young of the showy species are all plain like females
          if (sh === 'guppy' && id !== 'kr_medaka') { P({ depth: 0.3, tail: 'round', tailLen: 0.26, dorsal: 0.35 }); T.color = mixGrey(sp.color, 0.65); T.fin = mixGrey(sp.finColor, 0.5); }
          else if (sh === 'betta') { P({ tail: 'round', tailLen: 0.3, dorsal: 0.45, anal: 0.5, dorsalLong: false }); T.color = mixGrey(sp.color, 0.35); }
          return T;
        }
        if (sh === 'guppy' && id !== 'kr_medaka') {
          if (f) { P({ depth: 0.34, belly: 1.15 + (gravid || 0) * 0.15, tail: 'round', tailLen: 0.26, dorsal: 0.35, anal: 0.25 }); T.color = mixGrey(sp.color, 0.7); T.fin = mixHex(mixGrey(sp.finColor, 0.3), sp.color, 0.2); T.scale = 1.2; T.marks = { gravid }; }
          else { T.scale = 0.85; T.marks = { gono: true }; }
        } else if (id === 'kr_medaka') {
          if (f) { P({ anal: 0.22, belly: 1.1 }); } else P({ anal: 0.45, dorsal: 0.6, analLong: true });
        } else if (sh === 'platy' || sh === 'swordtail') {
          if (f) { P({ depth: base.depth + 0.05, belly: 1.15 + (gravid || 0) * 0.15, tail: 'round' }); T.scale = 1.1; T.marks = { gravid }; }
          else T.marks = { gono: true };
        } else if (sh === 'betta') {
          if (f) { P({ tail: 'round', tailLen: 0.3, dorsal: 0.45, anal: 0.55, dorsalLong: false, analLong: true }); T.color = mixGrey(sp.color, 0.3); T.fin = mixGrey(sp.finColor, 0.3); T.marks = { eggSpot: true }; }
        } else if (sh === 'gourami') {
          if (f) { T.color = mixGrey(sp.color, id === 'tr_dwarf_gourami' ? 0.7 : 0.45); T.fin = mixGrey(sp.finColor, 0.45); P({ dorsal: base.dorsal * 0.8 }); }
          else { T.marks = { throat: id === 'tr_pearl_gourami' ? '#ea580c' : (id === 'tr_honey_gourami' ? '#1c1917' : null) }; P({ dorsal: base.dorsal * 1.25 }); }
        } else if (id === 'tr_apisto_cacatuoides' || id === 'tr_apisto_agassizii') {
          if (f) { T.color = mixHex(sp.color, '#facc15', 0.55); T.fin = mixHex(sp.finColor, '#fde047', 0.5); T.scale = 0.8; if (base) P({ dorsal: base.dorsal * 0.8 }); }
          else { T.scale = 1.2; if (base) P({ dorsal: base.dorsal * 1.35, tailLen: base.tailLen * 1.25 }); }
        } else if (id === 'tr_ramirezi' || id === 'tr_bolivian_ram') {
          if (f) { T.scale = 0.9; T.marks = { belly: '#f472b6' }; } else if (base) P({ dorsal: base.dorsal * 1.25 });
        } else if (id === 'tr_kribensis') {
          if (f) { T.scale = 0.85; T.marks = { belly: '#c026d3' }; } else { T.scale = 1.1; P({ dorsal: base.dorsal * 1.2, tailLen: base.tailLen * 1.15 }); }
        } else if (sh === 'cory') {
          if (f) { T.scale = 1.12; P({ depth: base.depth + 0.04, belly: 0.85 }); } else T.scale = 0.92;
        } else if (sh === 'bitterling') {
          if (f) { T.color = mixGrey(sp.color, 0.55); T.fin = mixGrey(sp.finColor, 0.55); T.marks = { ovi: 0.6 }; }
        } else if (sh === 'goldfish') {
          if (f) P({ belly: 1.2 }); else T.marks = { tubercles: true };
        } else if (sh === 'tetra' || sh === 'barb' || sh === 'danio') {
          if (f) { P({ depth: base.depth + 0.05, belly: 1.12 }); T.color = mixGrey(sp.color, 0.15); T.fin = mixGrey(sp.finColor, 0.3); }
          else { T.scale = 0.95; if (sp.cat === 'native') P({ anal: base.anal + 0.2 }); }   // stream minnows: males grow a long anal fin
        } else if (id === 'tr_ancistrus') {
          T.marks = { bristles: f ? 'few' : 'full' }; if (f) T.scale = 0.9;
        } else if (sh === 'shrimp') {
          if (f) { T.scale = 1.12; T.marks = { saddle: gravid == null && id !== 'sh_amano' && id !== 'sh_kr_palaemon', eggs: gravid }; }
          else { T.scale = 0.85; T.color = mixHex(sp.color, '#e2e8f0', id === 'sh_amano' || id === 'sh_kr_palaemon' ? 0 : 0.45); }
        } else if (sh === 'crayfish') {
          if (f) T.marks = { eggs: gravid }; else T.scale = 1.05;
        } else if (sp.cat === 'turtle') {
          if (f) T.scale = id === 'tt_map_turtle' || id === 'tt_terrapin' ? 1.25 : 1.05;
          else T.marks = { longTail: true, claws: id === 'tt_map_turtle' || id === 'tt_pink_belly' };
        }
        return T;
      }
      const _sexLook = new Map();
      function sexLook(ent, ageNow) {
        const sp = ent.sp, sex = sexOf(ent.key);
        if (!sex) return { sp, scale: 1 };
        const mat = fishMatureDays(sp);
        const adult = ageNow == null || ageNow >= mat * 0.4;
        const pr = state.fishPreg?.[ent.key];
        const rule = pr != null ? breedRule(sp) : null;
        const pf = pr != null ? Math.min(1, Math.round((pr + 1) / gestDays(rule) * 4) / 4) : null;   // in quarters, so the look is cached
        const ck = `${sp.id}|${sex}|${adult ? 1 : 0}|${pf}`;
        if (!_sexLook.has(ck)) {
          const T = sexTraits(sp, sex, adult, pf);
          const o = (T.prof || T.color || T.fin || T.marks) ? Object.assign({}, sp, { _prof: T.prof || undefined, _marks: T.marks || undefined, color: T.color || sp.color, finColor: T.fin || sp.finColor }) : sp;
          _sexLook.set(ck, { sp: o, scale: T.scale });
        }
        return _sexLook.get(ck);
      }
      // marks drawn on a bony fish in its own frame (nose +x at 0.5L, tail base −0.5L, belly +y)
      function drawSexMarks(ctx, m, g) {
        const { L, D, b, lw, bodyPath, fin, body } = g;
        if (m.throat || m.belly) {
          ctx.save(); bodyPath(); ctx.clip();
          const x = m.throat ? 0.24 * L : 0.02 * L, y = D * 0.3;
          const rg = ctx.createRadialGradient(x, y, 0, x, y, 0.22 * L);
          const c = m.throat || m.belly;
          rg.addColorStop(0, mixColor(c, c, 0, 0.85)); rg.addColorStop(1, mixColor(c, c, 0, 0));
          ctx.fillStyle = rg; ctx.fillRect(x - 0.25 * L, y - 0.25 * L, 0.5 * L, 0.5 * L);
          ctx.restore();
        }
        if (m.gravid != null) {           // the dark "gravid spot" behind the belly grows as birth nears
          const k = m.gravid;
          ctx.save(); bodyPath(); ctx.clip();
          ctx.fillStyle = `rgba(24, 18, 16, ${0.35 + k * 0.45})`;
          ctx.beginPath(); ctx.ellipse(-0.14 * L, D * 0.3, L * (0.04 + k * 0.05), D * (0.1 + k * 0.1), 0, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
        if (m.gono) {                     // male livebearer: the anal fin is a slim pointed rod
          ctx.strokeStyle = mixColor(fin, body, 0.3, 0.9); ctx.lineWidth = Math.max(0.8, lw * 1.8); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-0.02 * L, D * 0.46 * b); ctx.lineTo(-0.2 * L, D * 0.66 * b); ctx.stroke();
        }
        if (m.eggSpot) { ctx.fillStyle = 'rgba(248, 250, 252, 0.9)'; ctx.beginPath(); ctx.arc(0.02 * L, D * 0.48 * b, Math.max(0.6, L * 0.022), 0, Math.PI * 2); ctx.fill(); }
        if (m.ovi) {                      // female bitterling: the egg-laying tube trailing from the vent
          ctx.strokeStyle = 'rgba(253, 164, 175, 0.85)'; ctx.lineWidth = Math.max(0.7, lw * 1.3); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-0.04 * L, D * 0.48 * b); ctx.quadraticCurveTo(-0.15 * L, D * 0.62, -0.04 * L - 0.32 * L * m.ovi, D * (0.6 + 0.12 * m.ovi)); ctx.stroke();
        }
        if (m.tubercles) {                // breeding stars on a male goldfish's gill cover
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(0.26 * L + (i % 3) * 0.025 * L, -D * 0.05 + Math.floor(i / 3) * D * 0.1, Math.max(0.5, L * 0.012), 0, Math.PI * 2); ctx.fill(); }
        }
      }
      function drawCrustMarks(ctx, m, P, TH, L) {
        if (m.saddle) {                   // ovaries showing through the back as a yellow saddle
          const p = P(0.22);
          ctx.fillStyle = 'rgba(250, 204, 21, 0.75)';
          ctx.beginPath(); ctx.ellipse(p.x, p.y - TH(0.22) * 0.35, 0.08 * L, TH(0.22) * 0.3, 0, 0, Math.PI * 2); ctx.fill();
        }
        if (m.eggs != null) {             // berried: a clutch under the tail, darker as the eggs develop eyes
          const k = m.eggs;
          ctx.fillStyle = k > 0.7 ? 'rgba(120, 113, 108, 0.95)' : 'rgba(234, 179, 8, 0.95)';
          for (let i = 0; i < 9; i++) {
            const p = P(0.42 + (i % 5) * 0.045);
            ctx.beginPath(); ctx.arc(p.x, p.y + TH(0.42) * (0.95 + Math.floor(i / 5) * 0.35), Math.max(0.6, L * 0.022), 0, Math.PI * 2); ctx.fill();
          }
        }
      }

      // females of the showy species are plainer (guppy, betta, gourami, swordtail, paradise fish, bitterling in colour)""")

# bony fish: per-individual profile + marks
rep("""        const prof = FISH_PROFILES[sp.shape] || FISH_PROFILES.tetra;
        const tailH""","""        const prof = sp._prof || FISH_PROFILES[sp.shape] || FISH_PROFILES.tetra;
        const tailH""")
rep("""        bodyPath();
        ctx.strokeStyle = shade(body, -0.5, 0.45);
        ctx.lineWidth = lw;
        ctx.stroke();

        // ---- head details ----""","""        bodyPath();
        ctx.strokeStyle = shade(body, -0.5, 0.45);
        ctx.lineWidth = lw;
        ctx.stroke();
        if (sp._marks) drawSexMarks(ctx, sp._marks, { L, D, b, lw, bodyPath, fin, body });

        // ---- head details ----""")
# gonopodium replaces the fan anal fin: skip the normal one
rep("""        } else if (prof.anal > 0) {
          ctx.moveTo(-0.02 * L, D * 0.47 * b);""","""        } else if (prof.anal > 0 && !sp._marks?.gono) {
          ctx.moveTo(-0.02 * L, D * 0.47 * b);""")
# ancistrus bristles by sex
rep("""        if (longfin) {
          ctx.strokeStyle = shade(body, -0.05, 0.95);
          ctx.fillStyle = shade(body, 0.2, 0.95);
          ctx.lineWidth = lw * 1.2;
          for (let k = 0; k < 7; k++) {""","""        if (longfin) {
          ctx.strokeStyle = shade(body, -0.05, 0.95);
          ctx.fillStyle = shade(body, 0.2, 0.95);
          ctx.lineWidth = lw * 1.2;
          const few = sp._marks?.bristles === 'few';   // females: a short fringe on the snout edge only
          for (let k = 0; k < (few ? 3 : 7); k++) {""")
rep("""            const len = (0.04 + rnd() * 0.035) * L;
            const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;""","""            const len = (0.04 + rnd() * 0.035) * L * (few ? 0.45 : (sp._marks?.bristles === 'full' ? 1.25 : 1));
            const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;""")
# crustacean marks before the eye
rep("""        drawFishEye(ctx, head.x - 0.02 * L, head.y - TH(0) * 0.25""","""        if (sp._marks) drawCrustMarks(ctx, sp._marks, P, TH, L);
        drawFishEye(ctx, head.x - 0.02 * L, head.y - TH(0) * 0.25""")
# turtle: male long tail and front claws
rep("""        ctx.beginPath(); ctx.moveTo(cx - S * 0.48, dome * 0.05); ctx.lineTo(cx - S * 0.62, dome * 0.18); ctx.lineTo(cx - S * 0.46, dome * 0.16); ctx.closePath(); ctx.fill();""","""        if (sp._marks?.longTail) { ctx.beginPath(); ctx.moveTo(cx - S * 0.47, dome * 0.0); ctx.quadraticCurveTo(cx - S * 0.66, dome * 0.08, cx - S * 0.8, dome * 0.24); ctx.lineTo(cx - S * 0.45, dome * 0.2); ctx.closePath(); ctx.fill(); }   // males: long, thick tail
        else { ctx.beginPath(); ctx.moveTo(cx - S * 0.48, dome * 0.05); ctx.lineTo(cx - S * 0.62, dome * 0.18); ctx.lineTo(cx - S * 0.46, dome * 0.16); ctx.closePath(); ctx.fill(); }""")
rep("""        limb(cx + S * 0.3, dome * 0.12, L * (sp.flippers ? 0.24 : 0.17), 0.9 - paddle, sp.flippers);""","""        limb(cx + S * 0.3, dome * 0.12, L * (sp.flippers ? 0.24 : 0.17), 0.9 - paddle, sp.flippers);
        if (sp._marks?.claws) {   // males of some species: long front claws for courtship
          const a = 0.9 - paddle, len = L * 0.17, ex = cx + S * 0.3 + Math.cos(a) * len * 0.95, ey = dome * 0.12 + Math.sin(a) * len * 0.95;
          ctx.strokeStyle = '#f5f5f4'; ctx.lineWidth = Math.max(0.5, L * 0.008); ctx.lineCap = 'round';
          for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(ex + Math.cos(a + i * 0.25) * L * 0.07, ey + Math.sin(a + i * 0.25) * L * 0.07); ctx.stroke(); }
        }""")

# drawEnt: per-individual look & size (replaces the old female tint)
rep("""          const fishLen = Math.max(ent.sp.cat === 'turtle' ? 16 : (ageNow != null && ageNow < 0 ? 3 : 7), (ent.sp.sizeCm * fishSizeFrac(ent.sp, ageNow) / tankDimsCm.w) * tank.w);""","""          const look = sexLook(ent, ageNow);
          const fishLen = Math.max(ent.sp.cat === 'turtle' ? 16 : (ageNow != null && ageNow < 0 ? 3 : 7), (ent.sp.sizeCm * fishSizeFrac(ent.sp, ageNow) * look.scale / tankDimsCm.w) * tank.w);""")
rep("""          const fem = sexOf(ent.key) === 'f';
          if (fem && !isInvert(ent.sp) && ent.sp.cat !== 'turtle') ctx.scale(0.96, 1.1);   // females are fuller-bodied
          if (ageNow != null && ageNow < 0) ctx.globalAlpha *= 0.85;                      // fry are see-through
          drawFishIllustration(ctx, fem ? femaleLook(ent.sp) : ent.sp, fishLen, fishLen * 3, ent.phase);""","""          if (ageNow != null && ageNow < 0) ctx.globalAlpha *= 0.85;                      // fry are see-through
          drawFishIllustration(ctx, look.sp, fishLen, fishLen * 3, ent.phase);""")

# selection text: pregnant
rep("""${me in (state.fishBorn || {}) ? ' 🐣' : ''}` : '';""","""${me in (state.fishBorn || {}) ? ' 🐣' : ''}${(() => { const pr = state.fishPreg?.[me]; if (pr == null) return ''; const r = breedRule(fsp); const left = Math.max(1, gestDays(r) - pr); return r.mode === 'live' ? L(` · 임신 중, 약 ${left}일 후 출산`, ` · pregnant, due in ~${left} d`, ` · 妊娠中、約${left}日後に出産`) : L(` · 포란 중, 약 ${left}일 후 부화`, ` · carrying eggs, hatch in ~${left} d`, ` · 抱卵中、約${left}日後に孵化`); })()}` : '';""")

# save / day1 / resets
rep("fishSick: state.fishSick, realMode:","fishSick: state.fishSick, fishPreg: state.fishPreg, realMode:")
rep("""'fishSex', 'fishBorn', 'fishSick', 'treatUntil'];""","""'fishSex', 'fishBorn', 'fishSick', 'fishPreg', 'treatUntil'];""")
rep("""          state.fishBorn = {}; state.fishSick = {}; state.treatUntil = 0;
          Object.keys""","""          state.fishBorn = {}; state.fishSick = {}; state.fishPreg = {}; state.treatUntil = 0;
          Object.keys""")
rep("""        state.fishAge = {}; state.fishSex = {}; state.fishBorn = {}; state.fishSick = {}; state.treatUntil = 0;""","""        state.fishAge = {}; state.fishSex = {}; state.fishBorn = {}; state.fishSick = {}; state.fishPreg = {}; state.treatUntil = 0;""")
rep("""        state.fishSex = {}; state.fishBorn = {}; state.fishSick = {}; state.treatUntil = 0;
""","""        state.fishSex = {}; state.fishBorn = {}; state.fishSick = {}; state.fishPreg = {}; state.treatUntil = 0;
""")
rep("""'fishSex', 'fishBorn', 'fishSick', 'treatUntil',""","""'fishSex', 'fishBorn', 'fishSick', 'fishPreg', 'treatUntil',""")
open(p,'w').write(s)
print('ok2')
