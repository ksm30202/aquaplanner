p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:100]); s=s.replace(a,b)

# periodic fin motions (so 12 cached frames loop seamlessly)
rep("ctx.rotate(0.5 + Math.sin(phase * 1.7) * 0.2);","ctx.rotate(0.5 + Math.sin(phase * 2) * (0.2 + 0.25 * (SWIM.idle || 0)));   // pectorals scull faster-looking while hovering")
rep("const ang = -0.6 - f * 0.6 + Math.sin(phase * 0.8 + k) * 0.08;","const ang = -0.6 - f * 0.6 + Math.sin(phase + k) * 0.08;")
rep("const sw = Math.sin(phase * 1.3) * 0.04 * L;","const sw = Math.sin(phase) * 0.04 * L;")
rep("const tx = 0.16 * L - k * 0.09 * L + Math.sin(phase * 1.5 + k) * 0.015 * L;","const tx = 0.16 * L - k * 0.09 * L + Math.sin(phase * 2 + k) * 0.015 * L;")
# tail: when the whole body is bent by the swim wave, the tail only flutters on top of it
rep("        const sway = Math.sin(phase) * 0.16;\n","        const sway = Math.sin(phase) * (SWIM.warp ? 0.05 : 0.16);\n")
# dorsal / anal fin tips ripple a little behind the beat
rep("""        // ---- dorsal / anal / pelvic fins ----
        ctx.beginPath();
        if (prof.dorsalLong) {""","""        // ---- dorsal / anal / pelvic fins ---- (their tips ripple a little behind the tail beat)
        const rip = Math.sin(phase - 0.9) * 0.05;
        ctx.save(); ctx.transform(1, 0, rip * 0.6, 1, 0, 0);
        ctx.beginPath();
        if (prof.dorsalLong) {""")
rep("""        ctx.closePath();
        fillFin(0.8);

        ctx.beginPath();
        if (prof.analLong) {""","""        ctx.closePath();
        fillFin(0.8);
        ctx.restore();

        ctx.save(); ctx.transform(1, 0, -rip * 0.6, 1, 0, 0);
        ctx.beginPath();
        if (prof.analLong) {""")
rep("""          ctx.lineTo(pX + 0.12 * L, pd * 0.6);
        }
        ctx.closePath();
        fillFin(0.75);
""","""          ctx.lineTo(pX + 0.12 * L, pd * 0.6);
        }
        ctx.closePath();
        fillFin(0.75);
        ctx.restore();
""")

# ---- the swimming renderer
rep("""      function drawFishIllustration(ctx, sp, w, h, phase = 0) {""","""      // ---- swimming: a fish is drawn once per fin-beat frame into a small cached sprite, then laid down in thin
      // vertical strips that follow a travelling body wave (head steady, tail swinging), so the whole body bends
      // like a real fish instead of a stiff cut-out. The wave's size and speed follow how fast the fish is going.
      const SWIM = { warp: false, idle: 0 };
      const SWIM_FRAMES = 12;
      const _swimCache = new Map();
      function swimStyle(sp) {
        const sh = sp.shape;
        if (['turtle', 'shrimp', 'crayfish', 'snail', 'stingray', 'eel'].includes(sh)) return null;   // these move by their own drawing
        if (sh === 'weatherloach' || sh === 'loach') return { amp: 0.075, k: 1.25, pow: 1.0, start: 0.12, beat: 1.1 };   // snake-like loaches
        if (sh === 'axolotl') return { amp: 0.05, k: 0.7, pow: 1.2, start: 0.35, beat: 0.6 };
        if (sh === 'angel' || sh === 'discus') return { amp: 0.018, k: 0.6, pow: 2.2, start: 0.35, beat: 0.6 };      // tall bodies glide on their fins
        if (sh === 'pleco' || sh === 'cory' || sh === 'puffer') return { amp: 0.035, k: 0.8, pow: 2.0, start: 0.3, beat: 0.9 };
        if (sh === 'goldfish' || sh === 'betta' || sh === 'gourami') return { amp: 0.045, k: 0.65, pow: 1.7, start: 0.3, beat: 0.65 };   // slow, flowing
        if (sh === 'catfish' || sh === 'snakehead' || sh === 'arowana' || sh === 'goby' || sh === 'sleeper' || sh === 'gudgeon') return { amp: 0.05, k: 0.95, pow: 1.4, start: 0.2, beat: 0.8 };
        return { amp: 0.055, k: 0.85, pow: 2.2, start: 0.28, beat: 1.0 };   // ordinary fish: the back third does most of the work
      }
      function swimSprite(lookSp, len, S, frame, ent, sick) {
        const key = `${lookSp.id}|${lookSp._sex || ''}|${lookSp._marks ? JSON.stringify(lookSp._marks) : ''}|${lookSp.color}|${Math.round(len * S / 2)}|${frame}|${sick ? ent.key + sick.t + Math.round(sick.sev * 4) : ''}`;
        let c = _swimCache.get(key);
        if (c) { _swimCache.delete(key); _swimCache.set(key, c); return c; }
        const OW = Math.max(8, Math.ceil(len * 2.2 * S)), OH = Math.max(8, Math.ceil(len * 2.4 * S));
        c = document.createElement('canvas'); c.width = OW; c.height = OH;
        const g = c.getContext('2d');
        g.setTransform(S, 0, 0, S, OW / 2, OH / 2);
        SWIM.warp = true;
        try { drawFishIllustration(g, lookSp, len, len * 3, (frame / SWIM_FRAMES) * Math.PI * 2); if (sick) drawSickMarks(g, ent.key, len, sick); }
        finally { SWIM.warp = false; }
        _swimCache.set(key, c);
        while (_swimCache.size > 420) _swimCache.delete(_swimCache.keys().next().value);
        return c;
      }
      // lay the sprite down in strips displaced by the body wave (in the fish's own facing-right frame)
      function drawSwimming(ctx, ent, lookSp, len, st, sick) {
        const m = ctx.getTransform(); const S = Math.max(0.5, Math.hypot(m.a, m.b));
        const ph = ((ent.phase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        const frame = Math.round(ph / (Math.PI * 2) * SWIM_FRAMES) % SWIM_FRAMES;
        SWIM.idle = Math.max(0, 1 - (ent._sn || 0) * 2);
        const spr = swimSprite(lookSp, len, S, frame, ent, sick);
        const OW = spr.width, OH = spr.height, w = OW / S, h = OH / S;
        const act = 0.3 + 0.7 * Math.min(1.4, ent._sn || 0);          // faster = bigger swings
        const amp = st.amp * len * act;
        const bend = ent._bend || 0;                                     // C-shape while turning
        const N = Math.max(6, Math.min(28, Math.round(OW / 4)));
        const head = 0.5 * len, span = len * 1.25;
        for (let i = 0; i < N; i++) {
          const sx0 = Math.floor(i * OW / N), sx1 = Math.floor((i + 1) * OW / N);
          const xl = -w / 2 + (sx0 + sx1) / 2 / S;                       // strip centre, fish frame
          const t = Math.max(0, Math.min(1, (head - xl) / span));        // 0 at the nose → 1 at the tail tip
          const e = Math.pow(Math.max(0, (t - st.start) / (1 - st.start)), st.pow);
          const dy = amp * e * Math.sin(Math.PI * 2 * st.k * t - ent.phase) + bend * len * 0.16 * t * t;
          ctx.drawImage(spr, sx0, 0, sx1 - sx0 + 1, OH, -w / 2 + sx0 / S, -h / 2 + dy, (sx1 - sx0 + 1) / S, h);
        }
      }

      function drawFishIllustration(ctx, sp, w, h, phase = 0) {""")

# ---- drawEnt: speed, smooth turning, swimming renderer
rep("""          const tilt = ent.tilt || 0;
          const face = ent.facing < 0 ? -1 : 1;
          const bx = -Math.sin(tilt) * face, by = Math.cos(tilt);

          ctx.save();
          ctx.globalAlpha = ent.alpha ?? 1;
          ctx.translate(px - bx * lift, py - by * lift);
          if (face < 0) ctx.scale(-1, 1);
          if (tilt) ctx.rotate(tilt);
          if (ent.squash && ent.squash !== 1) ctx.scale(1, ent.squash);
          if (ageNow != null && ageNow < 0) ctx.globalAlpha *= 0.85;                      // fry are see-through
          drawFishIllustration(ctx, look.sp, fishLen, fishLen * 3, ent.phase);
          { const sk = state.fishSick?.[ent.key]; if (sk) drawSickMarks(ctx, ent.key, fishLen, sk); }
          ctx.restore();""","""          const tilt = ent.tilt || 0;
          const face = ent.facing < 0 ? -1 : 1;
          const bx = -Math.sin(tilt) * face, by = Math.cos(tilt);
          // how fast it is going (body lengths per second-ish), smoothed: drives the tail beat
          if (ent._px != null) { const v = Math.hypot((ent.nx - ent._px) * tank.w, (ent.ny - ent._py) * tank.h) / Math.max(1, fishLen); ent._sn = (ent._sn || 0) * 0.88 + Math.min(0.12, v) * 8.3 * 0.12; }
          ent._px = ent.nx; ent._py = ent.ny;
          // turning: the fish swings round through a narrow, C-bent profile instead of flipping in one frame
          ent._fv = ent._fv == null ? face : ent._fv + (face - ent._fv) * 0.2;
          if (Math.abs(face - ent._fv) < 0.01) ent._fv = face;
          ent._bend = (1 - Math.abs(ent._fv)) * (face > 0 ? -1 : 1);
          const st = swimStyle(ent.sp);
          const fv = Math.sign(ent._fv || face) * Math.max(0.14, Math.abs(ent._fv));

          ctx.save();
          ctx.globalAlpha = ent.alpha ?? 1;
          ctx.translate(px - bx * lift, py - by * lift);
          ctx.scale(st ? fv : face, 1);
          if (tilt) ctx.rotate(tilt);
          if (ent.squash && ent.squash !== 1) ctx.scale(1, ent.squash);
          if (ageNow != null && ageNow < 0) ctx.globalAlpha *= 0.85;                      // fry are see-through
          const sk = state.fishSick?.[ent.key];
          if (st && SWIM_ON) drawSwimming(ctx, ent, look.sp, fishLen, st, sk);
          else { drawFishIllustration(ctx, look.sp, fishLen, fishLen * 3, ent.phase); if (sk) drawSickMarks(ctx, ent.key, fishLen, sk); }
          ctx.restore();""")
rep("""      const SWIM = { warp: false, idle: 0 };""","""      const SWIM = { warp: false, idle: 0 };
      let SWIM_ON = true;   // body-wave swimming (can be switched off for comparison)""")

# ---- motion: tail-beat speed follows swimming speed; pitch with vertical travel
rep("""          ent.phase += 0.09 * dt * (ent.phaseRate ?? 1) * (ent.wiggle ?? 1);""","""          const stl = swimStyle(sp);
          ent.phase += 0.09 * dt * (ent.phaseRate ?? 1) * (ent.wiggle ?? 1) * (stl ? stl.beat * (0.55 + 0.9 * Math.min(1.4, ent._sn || 0)) : 1);""")
rep("""          ent.alpha = 1;
          ent.tilt = 0;
          ent.squash = 1;
          ent.phaseRate = 1;
          const nightSlow = env.lit ? 1 : 0.45;""","""          ent.alpha = 1;
          ent.squash = 1;
          ent.phaseRate = 1;
          const nightSlow = env.lit ? 1 : 0.45;""")
rep("""          if (Math.abs(vx) > 0.00005) ent.facing = vx >= 0 ? 1 : -1;
        });
      }""","""          if (Math.abs(vx) > 0.00005) ent.facing = vx >= 0 ? 1 : -1;
          // nose follows the direction of travel: up when rising, down when diving
          const pitch = Math.max(-0.4, Math.min(0.4, Math.atan2(vy * 0.8, Math.abs(vx) + 1e-6)));
          ent.tilt = (ent.tilt || 0) + (pitch - (ent.tilt || 0)) * Math.min(1, 0.08 * dt);
        });
      }""")
open(p,'w').write(s)
print('ok')
