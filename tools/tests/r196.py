# r196: finder — an uploaded photo is analysed on the device (no upload, no AI): body proportion and pattern are read and used to rank the candidates
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a))
    s = s.replace(a, b)

rep("""      const findState = { group: null, url: null, q: {} };
""", """      // ---- photo analysis on the device: finds the fish against the background, measures how long it is for its depth and reads its pattern.
      // Works on a plain background (viewing box, palm, tray). It is an estimate: the visitor can correct or clear it.
      function findAnalyze(src) {
        const W0 = src.naturalWidth || src.width, H0 = src.naturalHeight || src.height; if (!W0 || !H0) return { ok: false };
        const sc = 150 / Math.max(W0, H0), W = Math.max(8, Math.round(W0 * sc)), H = Math.max(8, Math.round(H0 * sc));
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d', { willReadFrequently: true });
        let d; try { cx.drawImage(src, 0, 0, W, H); d = cx.getImageData(0, 0, W, H).data; } catch (_) { return { ok: false }; }
        const N = W * H, dist = (i, c) => Math.hypot(d[i * 4] - c[0], d[i * 4 + 1] - c[1], d[i * 4 + 2] - c[2]);
        // the background is what the edge of the frame looks like — two colours, since a hand or the rim of a box is often in the shot
        const mg = Math.max(2, Math.round(Math.min(W, H) * 0.06)), edge = [];
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < mg || y < mg || x >= W - mg || y >= H - mg) edge.push(y * W + x);
        let lo = edge[0], hi = edge[0]; const lum = (i) => d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
        edge.forEach(i => { if (lum(i) < lum(lo)) lo = i; if (lum(i) > lum(hi)) hi = i; });
        let C = [lo, hi].map(i => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]), spread = [0, 0];
        for (let it = 0; it < 6; it++) {
          const sum = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]];
          edge.forEach(i => { const a = dist(i, C[0]), b = dist(i, C[1]), k = a <= b ? 0 : 1, q = sum[k]; q[0] += d[i * 4]; q[1] += d[i * 4 + 1]; q[2] += d[i * 4 + 2]; q[3]++; q[4] += Math.min(a, b); });
          C = C.map((c, k) => sum[k][3] ? [sum[k][0] / sum[k][3], sum[k][1] / sum[k][3], sum[k][2] / sum[k][3]] : c);
          spread = sum.map(q => q[3] ? q[4] / q[3] : 0);
        }
        const thr = spread.map(v => Math.max(30, v * 3)), mask = new Uint8Array(N);
        for (let i = 0; i < N; i++) if (dist(i, C[0]) > thr[0] && dist(i, C[1]) > thr[1]) mask[i] = 1;
        // the largest connected patch that is not background is taken for the fish
        const lab = new Int32Array(N), stack = new Int32Array(N); let best = 0, bestN = 0, cur = 0;
        for (let i0 = 0; i0 < N; i0++) { if (!mask[i0] || lab[i0]) continue; cur++; let sp = 0, n = 0; stack[sp++] = i0; lab[i0] = cur;
          while (sp) { const i = stack[--sp]; n++; const x = i % W;
            if (x > 0 && mask[i - 1] && !lab[i - 1]) { lab[i - 1] = cur; stack[sp++] = i - 1; }
            if (x < W - 1 && mask[i + 1] && !lab[i + 1]) { lab[i + 1] = cur; stack[sp++] = i + 1; }
            if (i >= W && mask[i - W] && !lab[i - W]) { lab[i - W] = cur; stack[sp++] = i - W; }
            if (i < N - W && mask[i + W] && !lab[i + W]) { lab[i + W] = cur; stack[sp++] = i + W; } }
          if (n > bestN) { bestN = n; best = cur; } }
        if (bestN < N * 0.015 || bestN > N * 0.8) return { ok: false };
        // its long axis, and how long it is for its depth
        let mx = 0, my = 0; for (let i = 0; i < N; i++) if (lab[i] === best) { mx += i % W; my += (i / W) | 0; } mx /= bestN; my /= bestN;
        let sxx = 0, syy = 0, sxy = 0; for (let i = 0; i < N; i++) if (lab[i] === best) { const x = i % W - mx, y = ((i / W) | 0) - my; sxx += x * x; syy += y * y; sxy += x * y; }
        const th = 0.5 * Math.atan2(2 * sxy, sxx - syy), ca = Math.cos(th), sa = Math.sin(th), us = new Float32Array(bestN), vs = new Float32Array(bestN), ls = new Float32Array(bestN); let k = 0;
        for (let i = 0; i < N; i++) if (lab[i] === best) { const x = i % W - mx, y = ((i / W) | 0) - my; us[k] = x * ca + y * sa; vs[k] = -x * sa + y * ca; ls[k] = lum(i); k++; }
        const pct = (a, p) => { const t = Float32Array.from(a).sort(); return t[Math.max(0, Math.min(t.length - 1, Math.round(p * (t.length - 1))))]; };
        const u0 = pct(us, 0.015), u1 = pct(us, 0.985), v0 = pct(vs, 0.03), v1 = pct(vs, 0.97), len = u1 - u0, dep = v1 - v0;
        if (!(len > 6 && dep > 2)) return { ok: false };
        const ratio = len / dep;
        // is it fish-like? a compact spindle (fills most of its own ellipse), not cut off by the frame, neither round nor a thread
        let onEdge = 0; for (let i = 0; i < N; i++) if (lab[i] === best) { const x = i % W, y = (i / W) | 0; if (x < 2 || y < 2 || x >= W - 2 || y >= H - 2) onEdge++; }
        const fill = bestN / (Math.PI / 4 * len * dep);
        if (ratio < 1.5 || ratio > 13 || fill < 0.55 || fill > 1.45 || onEdge > Math.sqrt(bestN) * 0.6) return { ok: false, why: 'shape', ratio, fill: +fill.toFixed(2), onEdge };
        // pattern on the middle of the body (head, tail and fin edges left out): variation along the body = bars, across it = a stripe, patchy = dots
        const U = 22, V = 7, g = Array.from({ length: U }, () => new Float32Array(V)), gn = Array.from({ length: U }, () => new Float32Array(V)); let all = 0, alln = 0;
        const vm = (v0 + v1) / 2;
        for (let j = 0; j < bestN; j++) { const a = (us[j] - (u0 + len * 0.14)) / (len * 0.72), b = (vs[j] - (vm - dep * 0.3)) / (dep * 0.6); if (a < 0 || a >= 1 || b < 0 || b >= 1) continue;
          const iu = (a * U) | 0, iv = (b * V) | 0; g[iu][iv] += ls[j]; gn[iu][iv]++; all += ls[j]; alln++; }
        if (alln < 40) return { ok: true, ratio, pat: null };
        const mean = all / alln; for (let a = 0; a < U; a++) for (let b = 0; b < V; b++) g[a][b] = gn[a][b] ? g[a][b] / gn[a][b] : mean;
        const col = Array.from({ length: U }, (_, a) => g[a].reduce((p, x) => p + x, 0) / V), row = Array.from({ length: V }, (_, b) => g.reduce((p, r) => p + r[b], 0) / U);
        const resid = (arr) => { const n = arr.length, xm = (n - 1) / 2, ym = arr.reduce((p, x) => p + x, 0) / n; let sxy2 = 0, sxx2 = 0; arr.forEach((y, x) => { sxy2 += (x - xm) * (y - ym); sxx2 += (x - xm) * (x - xm); }); const bb = sxy2 / sxx2; return arr.map((y, x) => y - ym - bb * (x - xm)); };
        const sd = (arr) => Math.sqrt(arr.reduce((p, x) => p + x * x, 0) / arr.length);
        const rc = resid(col), rr = resid(row); let flips = 0; for (let a = 1; a < U; a++) if (Math.sign(rc[a]) !== Math.sign(rc[a - 1]) && Math.abs(rc[a] - rc[a - 1]) > 3) flips++;
        const cell = []; for (let a = 0; a < U; a++) for (let b = 0; b < V; b++) cell.push(g[a][b] - col[a] - row[b] + mean);
        const sB = sd(rc), sS = sd(rr), sD = sd(cell);
        // only a clear reading is used; anything in between is left for the visitor to answer
        let pat = null;
        if (Math.max(sB, sS, sD) < 6) pat = 'n';
        else if (sB >= 9 && sB >= sS * 1.3 && sB >= sD * 0.9 && flips >= 4) pat = 'b';
        else if (sS >= 9 && sS >= sB * 1.3 && sS >= sD * 0.9) pat = 's';
        else if (sD >= 13 && sD >= Math.max(sB, sS) * 1.25) pat = 'd';
        return { ok: true, ratio, pat, sB: +sB.toFixed(1), sS: +sS.toFixed(1), sD: +sD.toFixed(1), flips };
      }
      // how long each species is for its depth, measured once from its own drawing with the same routine
      const FIND_RATIO = {};
      function findRatioOf(id) {
        if (FIND_RATIO[id] !== undefined) return FIND_RATIO[id];
        let r = null;
        try { const sp = SPECIES.find(x => x.id === id), c = document.createElement('canvas'); c.width = 300; c.height = 190; const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 300, 190);
          x.save(); x.translate(150, 95); drawFishIllustration(x, sp, 250, 150, 0); x.restore(); const a = findAnalyze(c); if (a.ok) r = a.ratio; } catch (_) {}
        return (FIND_RATIO[id] = r);
      }
      const findState = { group: null, url: null, q: {}, an: null };
""")

rep("""        if (q.sys) { m++; if (!t[3] || t[3].includes(q.sys)) n++; else out = true; }
        return { n, m, out };""", """        if (q.sys) { m++; if (!t[3] || t[3].includes(q.sys)) n++; else out = true; }
        if (q.ratio) { m++; const r0 = findRatioOf(id); if (r0 && Math.abs(Math.log(q.ratio / (r0 * 1.4))) < Math.log(1.3)) n++; }   // the drawings show spread fins, which make them about 1.4 times deeper than the body alone   // body proportion read from the photo
        return { n, m, out };""")

rep("""            <label class="btn btn-sm" style="cursor:pointer">${findState.url ? L('📷 다른 사진', '📷 Another photo', '📷 別の写真') : L('📷 내 사진 올리기 (선택)', '📷 Add my photo (optional)', '📷 写真を選ぶ（任意）')}<input id="findFile" type="file" accept="image/*" hidden></label></div>""", """            <label class="btn btn-sm" style="cursor:pointer">${findState.url ? L('📷 다른 사진', '📷 Another photo', '📷 別の写真') : L('📷 사진 올리고 자동 분석', '📷 Add a photo to analyse', '📷 写真を選んで自動分析')}<input id="findFile" type="file" accept="image/*" hidden></label></div>
          ${an && an.url === findState.url ? `<div id="findAuto" class="find-auto ${an.ok ? '' : 'fail'}">${an.ok
            ? `🔎 <b>${L('사진 자동 분석 (추정)', 'Photo analysis (estimate)', '写真の自動分析（推定）')}</b> — ${L(`몸 길이가 높이의 약 ${an.ratio.toFixed(1)}배`, `body about ${an.ratio.toFixed(1)} times as long as deep`, `体長が体高の約${an.ratio.toFixed(1)}倍`)}${an.pat ? ` · ${L('무늬', 'pattern', '模様')}: ${FIND_QS[1].opts.find(o => o[0] === an.pat)[1]()}` : ''}. ${L('이 값으로 후보를 정렬했어요. 틀렸으면 아래 답을 직접 고치세요.', 'The candidates are sorted with these. If it is wrong, correct the answers below.', 'この値で候補を並べました。違っていたら下の答えを直してください。')} ${findState.q.ratio ? `<button type="button" class="find-chip" data-find-clear-photo="1">${L('분석 지우기', 'Clear analysis', '分析を消す')}</button>` : ''}`
            : `🔎 ${L('사진에서 물고기를 가려내지 못했어요. 관찰통·손바닥·흰 통처럼 배경이 단순한 곳에서 물고기가 가운데 오게 찍으면 잘 돼요. 아래 질문은 직접 고를 수 있어요.', 'The fish could not be told from the background. A plain background (viewing box, palm, white tray) with the fish in the middle works best. You can still answer the questions below.', '写真から魚を見分けられませんでした。観察ケース・手のひら・白い容器など単純な背景で、魚が中央に来るように撮るとうまくいきます。下の質問は自分で選べます。')}`}</div>` : ''}""")

rep("""        const nAns = Object.keys(findState.q).length;""", """        const nAns = Object.keys(findState.q).length, an = findState.an;""")

rep("""비교 도우미예요. 사진은 이 기기 밖으로 보내지 않아요. 수염·무늬·수계 같은 특징을 고르면 잘 맞는 순서로 보여드려요.'""", """비교 도우미예요. 사진을 올리면 이 기기 안에서 체형과 무늬를 자동으로 읽어 후보를 정렬해요(추정이라 틀릴 수 있어요). 사진은 기기 밖으로 보내지 않아요. 수염·무늬·수계 같은 특징을 고르면 더 정확해져요.'""")
rep("""Your photo never leaves this device. Pick traits such as barbels, pattern and river system to sort the candidates by fit.'""", """Add a photo and its body shape and pattern are read on this device to sort the candidates (an estimate that can be wrong). Your photo never leaves this device. Picking traits such as barbels, pattern and river system makes it more accurate.'""")
rep("""写真はこの端末の外へ送りません。ひげ・模様・水系などの特徴を選ぶと、合う順に並べます。'""", """写真を選ぶと、この端末の中で体形と模様を自動で読み取り候補を並べます（推定なので外れることがあります）。写真はこの端末の外へ送りません。ひげ・模様・水系などの特徴を選ぶと、より正確になります。'""")

rep("""        drawAllThumbnails(body);
      }
      function initFind() {""", """        drawAllThumbnails(body);
        // a new photo: analyse it once it has loaded, fill in what the visitor has not answered, and sort again
        const im = document.getElementById('findImg');
        if (im && (!findState.an || findState.an.url !== findState.url)) {
          const url = findState.url, run = () => { if (findState.url !== url || (findState.an && findState.an.url === url)) return;
            let a = { ok: false }; try { a = findAnalyze(im); } catch (_) {}
            findState.an = { ...a, url };
            if (a.ok) { findState.q.ratio = a.ratio; if (a.pat && (!findState.q.pat || findState.autoPat)) { findState.q.pat = a.pat; findState.autoPat = true; } } else delete findState.q.ratio;
            window.sjTrack?.('find_photo', { ok: a.ok ? 1 : 0 }); renderFind(); };
          if (im.complete && im.naturalWidth) run(); else im.addEventListener('load', run, { once: true });
        }
      }
      function initFind() {""")

rep("""          const qb = e.target.closest('[data-find-q]');
          if (qb) { const k = qb.dataset.findQ, v = qb.dataset.findV; if (findState.q[k] === v) delete findState.q[k]; else findState.q[k] = v;""", """          if (e.target.closest('[data-find-clear-photo]')) { delete findState.q.ratio; if (findState.autoPat) { delete findState.q.pat; findState.autoPat = false; } renderFind(); return; }
          const qb = e.target.closest('[data-find-q]');
          if (qb) { const k = qb.dataset.findQ, v = qb.dataset.findV; if (k === 'pat') findState.autoPat = false; if (findState.q[k] === v) delete findState.q[k]; else findState.q[k] = v;""")

rep("""          if (findState.url) URL.revokeObjectURL(findState.url); findState.url = URL.createObjectURL(f); renderFind(); });""", """          if (findState.url) URL.revokeObjectURL(findState.url); findState.url = URL.createObjectURL(f); findState.an = null; delete findState.q.ratio; if (findState.autoPat) { delete findState.q.pat; findState.autoPat = false; } renderFind(); });""")

rep("""    .find-qs { display: grid;""", """    .find-auto { border-radius: 10px; padding: 8px 10px; font-size: 12.5px; line-height: 1.55; background: rgba(45, 212, 191, 0.12); border: 1px solid rgba(45, 212, 191, 0.45); margin: 6px 0 10px; }
    .find-auto.fail { background: rgba(148, 163, 184, 0.12); border-color: rgba(148, 163, 184, 0.4); }
    .find-qs { display: grid;""")
open(R + 'index.html', 'w', encoding='utf-8').write(s)
print('ok')
