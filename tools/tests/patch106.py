p='/home/user/aquaplanner/index.html'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (a[:70], s.count(a)); s=s.replace(a,b)
rep("""      const REAL_SPRITES = { tr_guppy: REAL_GUPPY, tr_guppy_albino_red: REAL_GUPPY, tr_guppy_dumbo_red: REAL_GUPPY, tr_guppy_fancy: REAL_GUPPY };""",
"""      // otocinclus: one photo for both sexes; a calm fish, so its fins move less (amp)
      const REAL_OTO_CFG = { url: 'img/sprite/tr_otocinclus_fins.webp', tail: 0.19, mid: 0.6, dorsal: [[0.45, 0.37], [0.6, 0.29]], ventral: [[0.33, 0.8], [0.62, 0.86]], pect: [0.8, 0.75], dU: [0.42, 0.64], vU: [0.32, 0.64], amp: 0.7 };
      const REAL_SPRITES = { tr_guppy: REAL_GUPPY, tr_guppy_albino_red: REAL_GUPPY, tr_guppy_dumbo_red: REAL_GUPPY, tr_guppy_fancy: REAL_GUPPY, tr_otocinclus: { m: REAL_OTO_CFG, f: REAL_OTO_CFG } };
      // the guppy set-up's plants, moss ball and black sand as photos too
      const REAL_PLANTS = {
        pl_moss: { kind: 'mound', urls: ['img/sprite/pl_moss_real.webp'] },
        pl_hornwort: { kind: 'stem', urls: ['img/sprite/pl_hornwort_a_real.webp', 'img/sprite/pl_hornwort_b_real.webp'] },
        pl_salvinia: { kind: 'float', urls: ['img/sprite/pl_salvinia_real.webp'], pad: 0.2 }
      };
      const REAL_HARD = { dc_moss_ball: 'img/sprite/dc_moss_ball_real.webp' };
      const REAL_SUB = { black_sand: 'img/sprite/sub_black_sand_real.webp' };
      function realImg(url, onload) {   // null until loaded; redraws whatever caches the drawn look
        let im = _realImg[url];
        if (!im) { im = _realImg[url] = new Image(); im.onload = () => { _swimCache.clear(); try { HARDSCAPE_CACHE.clear(); } catch (_) {} }; im.src = url; }
        return im.complete && im.naturalWidth ? im : null;
      }
      // a photo plant: cut into thin rows that bend with the current, the base stays put (a floating plant hangs from its leaves)
      function drawRealPlant(ctx, id, w, h, seed, time) {
        const P = REAL_FX && REAL_PLANTS[id];
        if (!P) return false;
        const ims = P.urls.map(u => realImg(u));
        if (ims.some(im => !im)) return false;
        const rnd = seededRandom(`${id}|${seed}|real`), base = h * 0.46, H = h * 0.92;
        const flow = PLANT_FLOW.s, bias = PLANT_FLOW.bias;
        const rows = (im, dx0, dy0, dw, dh, N, off) => {   // off(f) → sideways shift of the row at height fraction f (0 top … 1 bottom)
          const IW = im.naturalWidth, IH = im.naturalHeight;
          for (let i = 0; i < N; i++) {
            const a = i / N, b = (i + 1) / N;
            ctx.drawImage(im, 0, a * IH, IW, (b - a) * IH + 0.5, dx0 + off((a + b) / 2), dy0 + a * dh, dw, (b - a) * dh + 0.6);
          }
        };
        if (P.kind === 'stem') {
          const n = 3;
          for (let i = 0; i < n; i++) {
            const im = ims[Math.floor(rnd() * ims.length) % ims.length];
            const hh = H * (0.72 + rnd() * 0.28), ww = hh * im.naturalWidth / im.naturalHeight;
            const x = (i - (n - 1) / 2) * w * 0.24 + (rnd() - 0.5) * w * 0.08, ph = rnd() * 6;
            ctx.save();
            if (rnd() < 0.5) { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.translate(-x, 0); }
            rows(im, x - ww / 2, base - hh + hh * 0.01, ww, hh, 40, (f) => {
              const up = Math.pow(1 - f, 1.6);   // 1 at the tip … 0 at the root
              return up * hh * (0.05 * (1 + 2 * flow) * Math.sin(time * (1.1 + flow) + ph - (1 - f) * 1.3) + bias * 0.5);
            });
            ctx.restore();
          }
        } else if (P.kind === 'mound') {
          const im = ims[0], asp = im.naturalWidth / im.naturalHeight;
          let dw = w * 1.04, dh = dw / asp;
          if (dh > H * 1.3) { dh = H * 1.3; dw = dh * asp; }
          const ph = rnd() * 6;
          rows(im, -dw / 2, base - dh * 0.97, dw, dh, 16, (f) => Math.pow(1 - f, 2) * dh * (0.06 * (1 + 2 * flow) * Math.sin(time * 1.3 + ph) + bias * 0.4));
        } else {
          const im = ims[0], dw = w * 1.05, dh = dw * im.naturalHeight / im.naturalWidth, ph = rnd() * 6;
          const top = -h * 0.2 - dh * P.pad + Math.sin(time * 1.2 + ph) * dh * 0.012;
          rows(im, -dw / 2, top, dw, dh, 24, (f) => { const r = Math.max(0, (f - 0.3) / 0.7); return r * dw * (0.03 * Math.sin(time * 0.9 + ph + f * 2) + bias * 0.12); });
        }
        return true;
      }""")
# fin ranges from the cfg
rep("""        finRow(2, cfg.dorsal, 0.24, 0.4, cfg.tail - 0.03, 0.64, 0.75);   // a clamped dorsal folds down flat
        finRow(3, cfg.ventral, 0.22, 1.6, 0.4, 0.76, 0.35);""",
"""        const fa = cfg.amp ?? 1, dU = cfg.dU || [cfg.tail - 0.03, 0.64], vU = cfg.vU || [0.4, 0.76];
        finRow(2, cfg.dorsal, 0.24 * fa, 0.4, dU[0], dU[1], 0.75);   // a clamped dorsal folds down flat
        finRow(3, cfg.ventral, 0.22 * fa, 1.6, vU[0], vU[1], 0.35);""")
rep("""        let im = _realImg[cfg.url];
        if (!im) { im = _realImg[cfg.url] = new Image(); im.onload = () => _swimCache.clear(); im.src = cfg.url; }
        return im.complete && im.naturalWidth ? { im, cfg } : null;""",
"""        const im = realImg(cfg.url);
        return im ? { im, cfg } : null;""")
rep("""L('🧪 실사 실험 모드 — 붉은 구피(풀레드·알비노·덤보·막구피)가 실사 이미지로 헤엄쳐요', '🧪 Photo-real experiment — red guppies (full red, albino, dumbo, mixed) swim as photo-real images', '🧪 実写化の実験モード — 赤いグッピー（フルレッド・アルビノ・ダンボ・ミックス）が実写風で泳ぎます')""",
"""L('🧪 실사 실험 모드 — 붉은 구피·오토싱, 모스·붕어마름·살비니아·마리모, 흑사가 실사 이미지로 보여요 (추천 세팅 \\'구피 세팅\\')', '🧪 Photo-real experiment — red guppies, otocinclus, moss, hornwort, salvinia, marimo and black sand are photo-real (try the guppy preset)', '🧪 実写化の実験モード — 赤いグッピー・オトシン、モス・マツモ・サルビニア・マリモ、ブラックサンドが実写風です（グッピーのおすすめ水槽で）')""")
# plant hook
rep("""      function drawPlantIllustration(ctx, id, w, h, seed = id, time = 0) {
        ctx.save();""",
"""      function drawPlantIllustration(ctx, id, w, h, seed = id, time = 0) {
        if (REAL_FX && REAL_PLANTS[id]) { ctx.save(); const ok = drawRealPlant(ctx, id, w, h, seed, time); ctx.restore(); if (ok) return; }
        ctx.save();""")
# moss ball
rep("""        } else {
          contactShadow(ctx, w, h);
          const r = Math.min(w, h) * 0.36;
          const cy = base - r;""",
"""        } else if (REAL_FX && REAL_HARD[id] && realImg(REAL_HARD[id])) {
          contactShadow(ctx, w, h);
          const im = realImg(REAL_HARD[id]), r = Math.min(w, h) * 0.4, dh = 2 * r * im.naturalHeight / im.naturalWidth;
          ctx.drawImage(im, -r, base - dh + r * 0.04, 2 * r, dh);
        } else {
          contactShadow(ctx, w, h);
          const r = Math.min(w, h) * 0.36;
          const cy = base - r;""")
rep("""const key = `${id}|${seed}|${Math.round(w)}|${Math.round(h)}|${scale.toFixed(2)}${NATURAL ? '|nv' : ''}`;""",
"""const key = `${id}|${seed}|${Math.round(w)}|${Math.round(h)}|${scale.toFixed(2)}${NATURAL ? '|nv' : ''}${REAL_FX && REAL_HARD[id] && realImg(REAL_HARD[id]) ? '|real' : ''}`;""")
# substrate
rep("""          state._floorNy = (subY - tank.y) / tank.h + 0.008;
          if (NATURAL) {""",
"""          state._floorNy = (subY - tank.y) / tank.h + 0.008;
          const subIm = REAL_FX && REAL_SUB[sub.id] ? realImg(REAL_SUB[sub.id]) : null;
          if (subIm) {   // photo sand, repeated sideways; its grainy top edge rises a little above the floor line
            const th = subH * 1.12, tw = th * subIm.naturalWidth / subIm.naturalHeight;
            ctx.save(); ctx.beginPath(); ctx.rect(tank.x, subY - subH * 0.2, tank.w, subH * 1.2); ctx.clip();
            for (let x = tank.x; x < tank.x + tank.w; x += tw - 0.5) ctx.drawImage(subIm, x, tank.y + tank.h - th, tw, th);
            ctx.restore();
            if (NATURAL && isLit) nvCaustics(ctx, tank, subY - 2, tank.y + tank.h, 0.12 + (state.lightBrightness / 100) * 0.16, nvT, nvAg, nvL);
          } else if (NATURAL) {""")
open(p,'w').write(s); print('ok')
