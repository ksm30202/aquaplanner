p='/home/user/aquaplanner/index.html'; s=open(p,encoding='utf8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
# --- css: rotate handle
rep(""".find-box i:nth-child(4) { right: -8px; bottom: -8px; }""",
""".find-box i:nth-child(4) { right: -8px; bottom: -8px; }
    .find-box i.rot { right: -30px; top: 50%; margin-top: -9px; width: 18px; height: 18px; background: #fff; border: 2px solid #fbbf24; box-sizing: border-box; }
    .find-box i.rot::before { content: ''; position: absolute; right: 100%; top: 50%; width: 14px; border-top: 2px dashed #fbbf24; }""")
# --- analysis: turned frame, loose frame, fitted frame
rep("""      function findAnalyze(src, box) {
        const W0 = src.naturalWidth || src.width, H0 = src.naturalHeight || src.height; if (!W0 || !H0) return { ok: false };""",
"""      function findAnalyze(src, box, loose) {
        const W0 = src.naturalWidth || src.width, H0 = src.naturalHeight || src.height; if (!W0 || !H0) return { ok: false };
        // a turned frame (fish photographed at a slant): the picture is turned back about the frame's centre, then measured as usual
        if (box && box.a) { try { const s = Math.min(1, 1200 / Math.max(W0, H0)), w = Math.max(8, Math.round(W0 * s)), h = Math.max(8, Math.round(H0 * s)), tc = document.createElement('canvas'); tc.width = w; tc.height = h;
          const t = tc.getContext('2d'), px = (box.x0 + box.x1) / 2 * w, py = (box.y0 + box.y1) / 2 * h; t.translate(px, py); t.rotate(-box.a); t.translate(-px, -py); t.drawImage(src, 0, 0, w, h);
          return { ...findAnalyze(tc, { x0: box.x0, y0: box.y0, x1: box.x1, y1: box.y1 }, false), bb: null, fit: null }; } catch (_) { return { ok: false, box: true }; } }""")
rep("""        if (bx && len < 0.6 * Math.max(bx.x1 - bx.x0, bx.y1 - bx.y0)) return byBox({ ok: false });""",
"""        // a frame the visitor fitted must be mostly filled by the fish; one just dropped on the photo by a touch may be loose
        if (bx && len < (loose ? 0.25 : 0.6) * Math.max(bx.x1 - bx.x0, bx.y1 - bx.y0)) return byBox({ ok: false });""")
rep("""        return { ok: true, ratio, ...findPattern(us, vs, ls, bestN, u0, len, v0, dep), box: !!bx, bb };""",
"""        // the frame that fits the fish found, turned along its long axis (used to place or tighten the yellow frame)
        const ta = Math.abs(th) < 0.07 ? 0 : th, fc = Math.cos(ta), fs = Math.sin(ta); let f0 = 1e9, f1 = -1e9, g0 = 1e9, g1 = -1e9;
        for (let i = 0; i < N; i++) if (lab[i] === best) { const x = i % W - mx, y = ((i / W) | 0) - my, u = x * fc + y * fs, v = -x * fs + y * fc; if (u < f0) f0 = u; if (u > f1) f1 = u; if (v < g0) g0 = v; if (v > g1) g1 = v; }
        const kx = CW / W, ky = CH / H, uc = (f0 + f1) / 2, vc = (g0 + g1) / 2, fx = X0 + (mx + 0.5 + uc * fc - vc * fs) * kx, fy = Y0 + (my + 0.5 + uc * fs + vc * fc) * ky, fw = ((f1 - f0) / 2 + 1.5) * kx, fh = ((g1 - g0) / 2 + 1.5) * ky;
        const fit = { x0: (fx - fw) / W0, y0: (fy - fh) / H0, x1: (fx + fw) / W0, y1: (fy + fh) / H0, ...(ta ? { a: ta } : {}) };
        return { ok: true, ratio, ...findPattern(us, vs, ls, bestN, u0, len, v0, dep), box: !!bx, bb, fit };""")
# --- render: frame with rotation + handle
rep("""height:${((bxs.y1 - bxs.y0) * 100).toFixed(2)}%"><i></i><i></i><i></i><i></i></div>` : ''}</div>` : ''}""",
"""height:${((bxs.y1 - bxs.y0) * 100).toFixed(2)}%;transform:rotate(${(bxs.a || 0).toFixed(4)}rad)"><i></i><i></i><i></i><i></i><i class="rot"></i></div>` : ''}</div>` : ''}""")
rep("""L('노란 틀 안만 측정해요. 모서리를 끌어 물고기의 머리끝부터 꼬리끝까지 딱 맞추고, 틀 안쪽을 끌면 옮길 수 있어요.', 'Only the inside of the yellow frame is measured. Drag its corners to fit the fish from snout to tail tip; drag inside it to move it.', '黄色い枠の中だけを測ります。角をドラッグして頭の先から尾の先までぴったり合わせ、枠の中をドラッグすると動かせます。')""",
"""L('노란 틀 안만 측정해요. 틀이 물고기와 어긋나면 모서리를 끌어 맞추고, 비스듬히 찍힌 물고기는 오른쪽 둥근 손잡이를 끌어 틀을 돌리세요. 틀 안쪽을 끌면 옮길 수 있어요.', 'Only the inside of the yellow frame is measured. If it is off, drag its corners to fit; for a fish photographed at a slant, drag the round handle on the right to turn the frame. Drag inside it to move it.', '黄色い枠の中だけを測ります。ずれていたら角をドラッグして合わせ、斜めに写った魚は右の丸いつまみをドラッグして枠を回してください。枠の中をドラッグすると動かせます。')""")
rep("""L('사진에서 물고기를 터치하면 노란 틀이 생겨요. 틀의 모서리를 끌어 물고기에 딱 맞추면 더 정확해요.', 'Touch the fish in the photo and a yellow frame appears. Drag its corners to fit the fish for a more accurate reading.', '写真の魚をタッチすると黄色い枠が出ます。枠の角をドラッグして魚にぴったり合わせると、より正確になります。')""",
"""L('사진에서 물고기를 터치하면 노란 틀이 물고기에 맞춰 생겨요(비스듬한 물고기는 틀도 기울어져요). 어긋나면 모서리와 둥근 손잡이로 고칠 수 있어요.', 'Touch the fish in the photo and a yellow frame is fitted to it (turned to match a slanted fish). If it is off, adjust it with the corners and the round handle.', '写真の魚をタッチすると、黄色い枠が魚に合わせて出ます（斜めの魚には枠も傾きます）。ずれていたら角と丸いつまみで直せます。')""")
rep("""L('노란 틀이 물고기 모양(길쭉한 모양)이 아니에요. 모서리를 끌어 물고기의 머리끝부터 꼬리끝까지, 등에서 배까지 딱 맞춰 주세요. 아래 질문은 직접 고를 수 있어요.', 'The yellow frame is not fish-shaped (longer than deep). Drag its corners so it fits the fish from snout to tail tip and from back to belly. You can still answer the questions below.', '黄色い枠が魚の形（細長い形）ではありません。角をドラッグして、頭の先から尾の先まで、背から腹までぴったり合わせてください。下の質問は自分で選べます。')""",
"""L('노란 틀이 물고기 모양(길쭉한 모양)이 아니에요. 모서리를 끌어 물고기의 머리끝부터 꼬리끝까지, 등에서 배까지 맞추고, 비스듬한 물고기는 둥근 손잡이로 틀을 돌려 주세요. 아래 질문은 직접 고를 수 있어요.', 'The yellow frame is not fish-shaped (longer than deep). Drag its corners so it fits the fish from snout to tail tip and from back to belly, and turn it with the round handle for a slanted fish. You can still answer the questions below.', '黄色い枠が魚の形（細長い形）ではありません。角をドラッグして、頭の先から尾の先まで、背から腹まで合わせ、斜めの魚は丸いつまみで枠を回してください。下の質問は自分で選べます。')""")
rep("""L('물고기 윤곽을 가려내지 못해 노란 틀의 가로세로 비율로 쟀어요: ', 'the outline could not be picked out, so the yellow frame itself was measured: ', '輪郭を見分けられなかったため、黄色い枠の縦横比で測りました：')""",
"""L('물고기 윤곽을 가려내지 못해 노란 틀의 가로세로 비율로 쟀어요(틀을 물고기에 맞추면 정확해져요): ', 'the outline could not be picked out, so the yellow frame itself was measured (fit the frame to the fish for a better reading): ', '輪郭を見分けられなかったため、黄色い枠の縦横比で測りました（枠を魚に合わせると正確になります）：')""")
# --- run: a frame just dropped by a touch is tightened onto the fish found inside it
rep("""let a = { ok: false }; try { a = findAnalyze(im, findState.box); } catch (_) {}""",
"""let a = { ok: false }; try { a = findAnalyze(im, findState.box, !!findState.loose); } catch (_) {}
            if (findState.loose && a.ok && !a.byBox && a.fit) findState.box = a.fit; findState.loose = false;""")
# --- layout without a photo: the photo comes first, the choices are folded until asked for
rep("""        const moreOpen = findState.more !== undefined ? findState.more : (!!an && an.url === findState.url && !byPhoto);""",
"""        const moreOpen = findState.more !== undefined ? findState.more : photo ? (!!an && an.url === findState.url && !byPhoto) : !!(g || nAns);""")
rep("""L('모양과 특징을 골라 비슷한 종을 직접 찾아보세요', 'Pick a shape and traits to look for similar fishes yourself', '形と特徴を選んで、似た種を自分でさがしましょう')}</summary>${pick}</details>` : pick + list}""",
"""L('모양과 특징을 골라 비슷한 종을 직접 찾아보세요', 'Pick a shape and traits to look for similar fishes yourself', '形と特徴を選んで、似た種を自分でさがしましょう')}</summary>${pick}</details>` : `<details class="find-more" id="findMore" ${moreOpen ? 'open' : ''}><summary>🔍 ${L('사진이 없나요? 모양·무늬·수계를 골라 찾아보세요', 'No photo? Pick a shape, pattern and river system instead', '写真がありませんか？形・模様・水系を選んでさがしましょう')}</summary>${pick}</details>` + list}""")
rep("""비교 도우미예요. 사진을 올리면 이 기기 안에서 체형과 무늬를 자동으로 읽어 후보를 정렬해요(추정이라 틀릴 수 있어요). 사진은 기기 밖으로 보내지 않아요. 수염·무늬·수계 같은 특징을 고르면 더 정확해져요.'""",
"""비교 도우미예요. 먼저 사진을 올리면 이 기기 안에서 체형과 무늬를 자동으로 읽어 후보를 정렬해요(추정이라 틀릴 수 있어요). 사진은 기기 밖으로 보내지 않아요. 찾는 물고기가 안 나오면 그때 수염·무늬·수계 같은 특징을 골라 좁혀 보세요.'""")
rep("""Your photo never leaves this device. Picking traits such as barbels, pattern and river system makes it more accurate.'""",
"""Your photo never leaves this device. If your fish does not come up, narrow it down then with traits such as barbels, pattern and river system.'""")
rep("""写真はこの端末の外へ送りません。ひげ・模様・水系などの特徴を選ぶと、より正確になります。'""",
"""写真はこの端末の外へ送りません。目当ての魚が出てこないときは、ひげ・模様・水系などの特徴を選んでしぼり込んでください。'""")
rep("""L('📷 사진 올리고 자동 분석', '📷 Add a photo to analyse', '📷 写真を選んで自動分析')""",
"""L('📷 사진 올려서 찾기', '📷 Find with a photo', '📷 写真でさがす')""")
# --- interaction: turned frames
rep("""el.innerHTML = '<i></i><i></i><i></i><i></i>'; w.appendChild(el); }
          el.style.left = b.x0 * 100 + '%'; el.style.top = b.y0 * 100 + '%'; el.style.width = (b.x1 - b.x0) * 100 + '%'; el.style.height = (b.y1 - b.y0) * 100 + '%'; };""",
"""el.innerHTML = '<i></i><i></i><i></i><i></i><i class="rot"></i>'; w.appendChild(el); }
          el.style.left = b.x0 * 100 + '%'; el.style.top = b.y0 * 100 + '%'; el.style.width = (b.x1 - b.x0) * 100 + '%'; el.style.height = (b.y1 - b.y0) * 100 + '%'; el.style.transform = 'rotate(' + (b.a || 0) + 'rad)'; };
        // the frame in screen pixels, and a point seen from the (possibly turned) frame
        const geo = (b, r) => ({ cx: (b.x0 + b.x1) / 2 * r.width, cy: (b.y0 + b.y1) / 2 * r.height, hw: (b.x1 - b.x0) / 2 * r.width, hh: (b.y1 - b.y0) / 2 * r.height, a: b.a || 0 });
        const loc2 = (G, px, py) => { const dx = px - G.cx, dy = py - G.cy, c = Math.cos(G.a), s2 = Math.sin(G.a); return [dx * c + dy * s2, -dx * s2 + dy * c]; };""")
rep("""          if (!b) { made = true; const a = findState.an, bb = a && a.url === findState.url && a.ok && a.bb;
            if (bb && x >= bb.x0 && x <= bb.x1 && y >= bb.y0 && y <= bb.y1) b = { ...bb };
            else {""",
"""          let loose = false;
          if (!b) { made = true; const a = findState.an, bb = a && a.url === findState.url && a.ok && a.bb;
            if (bb && x >= bb.x0 && x <= bb.x1 && y >= bb.y0 && y <= bb.y1) b = a.fit && a.fit.a ? { ...a.fit } : { ...bb };
            else { loose = true;""")
rep("""          else { const cs = { nw: [b.x0, b.y0], ne: [b.x1, b.y0], sw: [b.x0, b.y1], se: [b.x1, b.y1] }, d = (k) => Math.hypot((x - cs[k][0]) * r.width, (y - cs[k][1]) * r.height), near = Object.keys(cs).sort((p, q) => d(p) - d(q))[0];
            const inside = x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1; mode = d(near) < 26 || !inside ? near : 'move'; }
          fd = { w, id: e.pointerId, x, y, mode, made, b0: { ...b }, b: { ...b }, moved: false };""",
"""          else { const G = geo(b, r), [lx, ly] = loc2(G, x * r.width, y * r.height), cs = { nw: [-G.hw, -G.hh], ne: [G.hw, -G.hh], sw: [-G.hw, G.hh], se: [G.hw, G.hh] }, d = (k) => Math.hypot(lx - cs[k][0], ly - cs[k][1]), near = Object.keys(cs).sort((p, q) => d(p) - d(q))[0];
            const inside = Math.abs(lx) < G.hw && Math.abs(ly) < G.hh; mode = Math.hypot(lx - (G.hw + 21), ly) < 22 ? 'rot' : d(near) < 26 || !inside ? near : 'move'; }
          fd = { w, id: e.pointerId, x, y, mode, made, loose, b0: { ...b }, b: { ...b }, moved: false };""")
rep("""          let { x0, y0, x1, y1 } = o;
          if (fd.mode === 'move') { const ax = Math.max(-o.x0, Math.min(1 - o.x1, dx)), ay = Math.max(-o.y0, Math.min(1 - o.y1, dy)); x0 += ax; x1 += ax; y0 += ay; y1 += ay; }
          else {""",
"""          let { x0, y0, x1, y1 } = o, a = o.a || 0;
          if (fd.mode === 'rot') { const G = geo(o, r); a = Math.atan2(y * r.height - G.cy, x * r.width - G.cx); if (Math.abs(a) < 0.06) a = 0; }
          else if (fd.mode === 'move') { const mx0 = a ? -(o.x0 + o.x1) / 2 : -o.x0, mx1 = a ? 1 - (o.x0 + o.x1) / 2 : 1 - o.x1, my0 = a ? -(o.y0 + o.y1) / 2 : -o.y0, my1 = a ? 1 - (o.y0 + o.y1) / 2 : 1 - o.y1;
            const ax = Math.max(mx0, Math.min(mx1, dx)), ay = Math.max(my0, Math.min(my1, dy)); x0 += ax; x1 += ax; y0 += ay; y1 += ay; }
          else if (a) { // a corner of a turned frame: the opposite corner stays where it is
            const G = geo(o, r), c = Math.cos(a), s2 = Math.sin(a), sx = fd.mode[1] === 'w' ? -1 : 1, sy = fd.mode[0] === 'n' ? -1 : 1, ox = G.cx + (-sx * G.hw) * c - (-sy * G.hh) * s2, oy = G.cy + (-sx * G.hw) * s2 + (-sy * G.hh) * c;
            const qx = x * r.width - ox, qy = y * r.height - oy, w2 = Math.max(mw * r.width, sx * (qx * c + qy * s2)), h2 = Math.max(mh * r.height, sy * (-qx * s2 + qy * c)), ncx = ox + (sx * w2 / 2) * c - (sy * h2 / 2) * s2, ncy = oy + (sx * w2 / 2) * s2 + (sy * h2 / 2) * c;
            x0 = (ncx - w2 / 2) / r.width; x1 = (ncx + w2 / 2) / r.width; y0 = (ncy - h2 / 2) / r.height; y1 = (ncy + h2 / 2) / r.height; }
          else {""")
rep("""          fd.b = { x0, y0, x1, y1 }; if (Math.hypot(dx * r.width, dy * r.height) > 3) fd.moved = true; showBox(fd.w, fd.b); });""",
"""          fd.b = a ? { x0, y0, x1, y1, a } : { x0, y0, x1, y1 }; if (Math.hypot(dx * r.width, dy * r.height) > 3) fd.moved = true; showBox(fd.w, fd.b); });""")
rep("""          findState.box = f.b; findState.an = null; window.sjTrack?.('find_box'); renderFind(); };""",
"""          findState.box = f.b; findState.loose = !!(f.loose && !f.moved); findState.an = null; window.sjTrack?.('find_box'); renderFind(); };""")
open(p,'w',encoding='utf8').write(s); print('ok')
