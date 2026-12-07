# r197: the visitor can mark the fish on the photo; only that range is measured
import re
P='/home/user/aquaplanner/index.html'; s=open(P,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a[:80]); s=s.replace(a,b)
# --- css
rep("""    .find-photo.has { position: sticky;""", """    .find-crop { position: relative; display: inline-block; max-width: 100%; line-height: 0; border-radius: 12px; overflow: hidden; touch-action: none; cursor: crosshair; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
    .find-crop img { pointer-events: none; -webkit-user-drag: none; }
    .find-box { position: absolute; border: 2px solid #2dd4bf; border-radius: 4px; box-shadow: 0 0 0 999px rgba(2, 8, 20, 0.5); pointer-events: none; box-sizing: border-box; }
    .find-photo.has { position: sticky;""")
# --- analysis: signature + crop
rep("""      function findAnalyze(src) {
        const W0 = src.naturalWidth || src.width, H0 = src.naturalHeight || src.height; if (!W0 || !H0) return { ok: false };
        const sc = 150 / Math.max(W0, H0), W = Math.max(8, Math.round(W0 * sc)), H = Math.max(8, Math.round(H0 * sc));
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d', { willReadFrequently: true });
        let d; try { cx.drawImage(src, 0, 0, W, H); d = cx.getImageData(0, 0, W, H).data; } catch (_) { return { ok: false }; }
""", """      function findAnalyze(src, box) {
        const W0 = src.naturalWidth || src.width, H0 = src.naturalHeight || src.height; if (!W0 || !H0) return { ok: false };
        // a range marked by the visitor: only that part is looked at, with a little margin kept around it so the background right next to the fish can be sampled
        let X0 = 0, Y0 = 0, CW = W0, CH = H0;
        if (box) { const bw = (box.x1 - box.x0) * W0, bh = (box.y1 - box.y0) * H0, m = 0.08 * Math.max(bw, bh) + 0.1 * Math.min(bw, bh);
          X0 = Math.max(0, box.x0 * W0 - m); Y0 = Math.max(0, box.y0 * H0 - m); CW = Math.min(W0, box.x1 * W0 + m) - X0; CH = Math.min(H0, box.y1 * H0 + m) - Y0; if (!(CW > 4 && CH > 4)) return { ok: false, why: 'box', box: true }; }
        const sc = 150 / Math.max(CW, CH), W = Math.max(8, Math.round(CW * sc)), H = Math.max(8, Math.round(CH * sc));
        const bx = box ? { x0: (box.x0 * W0 - X0) * W / CW, x1: (box.x1 * W0 - X0) * W / CW, y0: (box.y0 * H0 - Y0) * H / CH, y1: (box.y1 * H0 - Y0) * H / CH } : null;
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d', { willReadFrequently: true });
        let d; try { cx.drawImage(src, X0, Y0, CW, CH, 0, 0, W, H); d = cx.getImageData(0, 0, W, H).data; } catch (_) { return { ok: false }; }
""")
rep("""        edge.forEach(i => { if (lum(i) < lum(lo)) lo = i; if (lum(i) > lum(hi)) hi = i; });
""", """        edge.forEach(i => { if (lum(i) < lum(lo)) lo = i; if (lum(i) > lum(hi)) hi = i; });
        // when the outline cannot be told apart inside a marked range, the range itself is taken for the fish: its long side over its short side, pattern from the oval inside it
        const byBox = (r) => { if (!bx) return r;
          const bw = bx.x1 - bx.x0, bh = bx.y1 - bx.y0, hz = bw >= bh, L2 = hz ? bw : bh, D2 = hz ? bh : bw, ratio = L2 / D2;
          if (!(ratio >= 1.5 && ratio <= 13) || D2 < 3) return { ok: false, why: 'box', box: true };
          const xm = (bx.x0 + bx.x1) / 2, ym = (bx.y0 + bx.y1) / 2, us = [], vs = [], ls = [];
          for (let y = Math.max(0, Math.floor(bx.y0)); y < Math.min(H, Math.ceil(bx.y1)); y++) for (let x = Math.max(0, Math.floor(bx.x0)); x < Math.min(W, Math.ceil(bx.x1)); x++) {
            const ex = (x + 0.5 - xm) / (bw / 2), ey = (y + 0.5 - ym) / (bh / 2); if (ex * ex + ey * ey > 1) continue;
            us.push(hz ? x - xm : y - ym); vs.push(hz ? y - ym : x - xm); ls.push(lum(y * W + x)); }
          return { ok: true, ratio, ...findPattern(us, vs, ls, us.length, -L2 / 2, L2, -D2 / 2, D2), box: true, byBox: true }; };
""")
rep("""        for (let i = 0; i < N; i++) if (dist(i, C[0]) > thr[0] && dist(i, C[1]) > thr[1]) mask[i] = 1;
""", """        for (let i = 0; i < N; i++) if (dist(i, C[0]) > thr[0] && dist(i, C[1]) > thr[1]) mask[i] = 1;
        if (bx) for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0; if (x < bx.x0 || x >= bx.x1 || y < bx.y0 || y >= bx.y1) mask[i] = 0; }
""")
rep("""        if (bestN < N * 0.015 || bestN > N * 0.8) return { ok: false };""", """        if (bestN < N * 0.015 || bestN > N * 0.8) return byBox({ ok: false });""")
rep("""        if (!(len > 6 && dep > 2)) return { ok: false };
        const ratio = len / dep;""", """        if (!(len > 6 && dep > 2)) return byBox({ ok: false });
        const ratio = len / dep;
        if (bx && len < 0.6 * Math.max(bx.x1 - bx.x0, bx.y1 - bx.y0)) return byBox({ ok: false });""")
rep("""if (x < 2 || y < 2 || x >= W - 2 || y >= H - 2) onEdge++; }""", """if (bx ? (x < bx.x0 + 2 || y < bx.y0 + 2 || x >= bx.x1 - 2 || y >= bx.y1 - 2) : (x < 2 || y < 2 || x >= W - 2 || y >= H - 2)) onEdge++; }""")
rep("""onEdge > Math.sqrt(bestN) * 0.6) return { ok: false, why: 'shape', ratio, fill: +fill.toFixed(2), onEdge };""", """onEdge > Math.sqrt(bestN) * (bx ? 1.5 : 0.6)) return byBox({ ok: false, why: 'shape', ratio, fill: +fill.toFixed(2), onEdge });
        return { ok: true, ratio, ...findPattern(us, vs, ls, bestN, u0, len, v0, dep), box: !!bx };
      }
      function findPattern(us, vs, ls, bestN, u0, len, v0, dep) {
        const v1 = v0 + dep;""")
rep("""        if (alln < 40) return { ok: true, ratio, pat: null };""", """        if (alln < 40) return { pat: null };""")
rep("""        return { ok: true, ratio, pat, sB: +sB.toFixed(1), sS: +sS.toFixed(1), sD: +sD.toFixed(1), flips };""", """        return { pat, sB: +sB.toFixed(1), sS: +sS.toFixed(1), sD: +sD.toFixed(1), flips };""")
# --- render
rep("""${findState.url ? `<img id="findImg" src="${findState.url}" alt="">` : ''}""", """${findState.url ? `<div class="find-crop" id="findCrop"><img id="findImg" src="${findState.url}" alt="" draggable="false">${bxs ? `<div id="findBox" class="find-box" style="left:${(bxs.x0 * 100).toFixed(2)}%;top:${(bxs.y0 * 100).toFixed(2)}%;width:${((bxs.x1 - bxs.x0) * 100).toFixed(2)}%;height:${((bxs.y1 - bxs.y0) * 100).toFixed(2)}%"></div>` : ''}</div>` : ''}""")
rep("""        const nAns = Object.keys(findState.q).length, an = findState.an;""", """        const nAns = Object.keys(findState.q).length, an = findState.an, bxs = findState.box;""")
rep("""<input id="findFile" type="file" accept="image/*" hidden></label></div>
""", """<input id="findFile" type="file" accept="image/*" hidden></label></div>
          ${findState.url ? `<div class="find-note" id="findCropHint">✂️ ${bxs ? L('지정한 범위만 측정해요. 사진 위를 다시 끌면 범위를 바꿀 수 있어요.', 'Only the marked range is measured. Drag on the photo again to change it.', '指定した範囲だけを測ります。写真の上をもう一度ドラッグすると範囲を変えられます。') : L('사진 위를 손가락(마우스)으로 끌어 물고기만 들어가게 범위를 지정하면 더 정확해요. 머리끝부터 꼬리끝까지 딱 맞게 잡아 주세요.', 'Drag on the photo with a finger (or mouse) to mark just the fish, snout to tail tip, for a more accurate reading.', '写真の上を指（マウス）でドラッグして魚だけが入る範囲を指定すると、より正確になります。頭の先から尾の先までぴったり囲んでください。')} ${bxs ? `<button type="button" class="find-chip" data-find-clear-box="1">${L('범위 지우기', 'Clear range', '範囲を消す')}</button>` : ''}</div>` : ''}
""")
rep("""            ? `🔎 <b>${L('사진 자동 분석 (추정)', 'Photo analysis (estimate)', '写真の自動分析（推定）')}</b> — ${L(""", """            ? `🔎 <b>${L('사진 자동 분석 (추정)', 'Photo analysis (estimate)', '写真の自動分析（推定）')}</b> — ${an.byBox ? L('물고기 윤곽을 가려내지 못해 지정한 범위의 가로세로 비율로 쟀어요: ', 'the outline could not be picked out, so the marked range itself was measured: ', '輪郭を見分けられなかったため、指定した範囲の縦横比で測りました：') : an.box ? L('지정한 범위에서: ', 'within the marked range: ', '指定した範囲で：') : ''}${L(""")
rep("""            : `🔎 ${L('사진에서 물고기를 가려내지 못했어요.""", """            : an.box ? `🔎 ${L('지정한 범위가 물고기 모양(옆으로 길쭉한 모양)이 아니에요. 물고기의 머리끝부터 꼬리끝까지, 등에서 배까지 딱 맞게 다시 끌어 주세요. 아래 질문은 직접 고를 수 있어요.', 'The marked range is not fish-shaped (longer than deep). Drag again so it fits the fish from snout to tail tip and from back to belly. You can still answer the questions below.', '指定した範囲が魚の形（横長）ではありません。頭の先から尾の先まで、背から腹までぴったり合うようにもう一度ドラッグしてください。下の質問は自分で選べます。')}`
            : `🔎 ${L('사진에서 물고기를 가려내지 못했어요. 사진 위를 끌어 물고기 범위를 직접 지정해 보세요.', 'The fish could not be told from the background. Try dragging on the photo to mark the fish yourself.', '写真から魚を見分けられませんでした。写真の上をドラッグして魚の範囲を指定してみてください。')} ${L('""")
rep("""'The fish could not be told from the background. A plain background (viewing box""", """'A plain background (viewing box""")
rep("""'写真から魚を見分けられませんでした。観察ケース""", """'観察ケース""")
rep("""a = findAnalyze(im); } catch (_) {}""", """a = findAnalyze(im, findState.box); } catch (_) {}""")
rep("""window.sjTrack?.('find_photo', { ok: a.ok ? 1 : 0 }); renderFind(); };""", """window.sjTrack?.('find_photo', { ok: a.ok ? 1 : 0, box: findState.box ? 1 : 0 }); renderFind(); };""")
rep("""      const findState = { group: null, url: null, q: {}, an: null };""", """      const findState = { group: null, url: null, q: {}, an: null, box: null };""")
# --- events
rep("""          if (e.target.closest('[data-find-clear-photo]')) {""", """          if (e.target.closest('[data-find-clear-box]')) { findState.box = null; findState.an = null; renderFind(); return; }
          if (e.target.closest('[data-find-clear-photo]')) {""")
rep("""findState.url = URL.createObjectURL(f); findState.an = null;""", """findState.url = URL.createObjectURL(f); findState.an = null; findState.box = null;""")
rep("""        m.addEventListener('change', (e) => { if (e.target.id !== 'findFile') return;""", """        // dragging on the photo marks the fish; only that range is measured
        let fd = null; const c01 = (v) => Math.max(0, Math.min(1, v));
        const at = (e, w) => { const r = w.getBoundingClientRect(); return [c01((e.clientX - r.left) / r.width), c01((e.clientY - r.top) / r.height)]; };
        m.addEventListener('pointerdown', (e) => { const w = e.target.closest && e.target.closest('#findCrop'); if (!w || e.button > 0 || fd) return; e.preventDefault();
          const [x, y] = at(e, w); fd = { w, x, y, id: e.pointerId }; try { w.setPointerCapture(e.pointerId); } catch (_) {} });
        m.addEventListener('pointermove', (e) => { if (!fd || e.pointerId !== fd.id) return; const [x, y] = at(e, fd.w); fd.x1 = x; fd.y1 = y;
          let b = document.getElementById('findBox'); if (!b) { b = document.createElement('div'); b.id = 'findBox'; b.className = 'find-box'; fd.w.appendChild(b); }
          b.style.left = Math.min(fd.x, x) * 100 + '%'; b.style.top = Math.min(fd.y, y) * 100 + '%'; b.style.width = Math.abs(x - fd.x) * 100 + '%'; b.style.height = Math.abs(y - fd.y) * 100 + '%'; });
        const fend = (e) => { if (!fd || e.pointerId !== fd.id) return; const f = fd; fd = null; const r = f.w.getBoundingClientRect();
          const x0 = Math.min(f.x, f.x1), x1 = Math.max(f.x, f.x1), y0 = Math.min(f.y, f.y1), y1 = Math.max(f.y, f.y1);
          // a tap or a tiny drag is not a range: the earlier one (if any) stays
          if (e.type === 'pointercancel' || f.x1 === undefined || (x1 - x0) * r.width < 16 || (y1 - y0) * r.height < 8) { renderFind(); return; }
          findState.box = { x0, y0, x1, y1 }; findState.an = null; window.sjTrack?.('find_box'); renderFind(); };
        m.addEventListener('pointerup', fend); m.addEventListener('pointercancel', fend);
        m.addEventListener('change', (e) => { if (e.target.id !== 'findFile') return;""")
open(P,'w',encoding='utf-8').write(s)
print('ok')
