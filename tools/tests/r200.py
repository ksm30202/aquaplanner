# r200: touching the photo puts a frame with corner handles on it (like marking the tank in a tank photo); corners resize, the inside moves
import re
P='/home/user/aquaplanner/index.html'; s=open(P,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
rep("""    .find-box { position: absolute; border: 2px solid #2dd4bf; border-radius: 4px; box-shadow: 0 0 0 999px rgba(2, 8, 20, 0.5); pointer-events: none; box-sizing: border-box; }""",
"""    .find-box { position: absolute; border: 2px dashed #fbbf24; box-shadow: 0 0 0 999px rgba(2, 8, 20, 0.55); pointer-events: none; box-sizing: border-box; }
    .find-box i { position: absolute; width: 14px; height: 14px; border-radius: 50%; background: #fbbf24; box-shadow: 0 0 0 2px rgba(2, 8, 20, 0.5); }
    .find-box i:nth-child(1) { left: -8px; top: -8px; } .find-box i:nth-child(2) { right: -8px; top: -8px; }
    .find-box i:nth-child(3) { left: -8px; bottom: -8px; } .find-box i:nth-child(4) { right: -8px; bottom: -8px; }""")
# the fish found on the whole photo is remembered, so a touch on it starts the frame around it
rep("""        return { ok: true, ratio, ...findPattern(us, vs, ls, bestN, u0, len, v0, dep), box: !!bx };""",
"""        let bb = null; if (!bx) { let a0 = W, a1 = 0, b0 = H, b1 = 0; for (let i = 0; i < N; i++) if (lab[i] === best) { const x = i % W, y = (i / W) | 0; if (x < a0) a0 = x; if (x > a1) a1 = x; if (y < b0) b0 = y; if (y > b1) b1 = y; }
          bb = { x0: Math.max(0, (a0 - 1) / W), y0: Math.max(0, (b0 - 1) / H), x1: Math.min(1, (a1 + 2) / W), y1: Math.min(1, (b1 + 2) / H) }; }
        return { ok: true, ratio, ...findPattern(us, vs, ls, bestN, u0, len, v0, dep), box: !!bx, bb };""")
rep("""height:${((bxs.y1 - bxs.y0) * 100).toFixed(2)}%"></div>`""", """height:${((bxs.y1 - bxs.y0) * 100).toFixed(2)}%"><i></i><i></i><i></i><i></i></div>`""")
i=s.index("          ${findState.url ? `<div class=\"find-note\" id=\"findCropHint\">"); j=s.index("\n",i)
s=s[:i]+"""          ${findState.url ? `<div class="find-note" id="findCropHint">✂️ ${bxs ? L('노란 틀 안만 측정해요. 모서리를 끌어 물고기의 머리끝부터 꼬리끝까지 딱 맞추고, 틀 안쪽을 끌면 옮길 수 있어요.', 'Only the inside of the yellow frame is measured. Drag its corners to fit the fish from snout to tail tip; drag inside it to move it.', '黄色い枠の中だけを測ります。角をドラッグして頭の先から尾の先までぴったり合わせ、枠の中をドラッグすると動かせます。') : L('사진에서 물고기를 터치하면 노란 틀이 생겨요. 틀의 모서리를 끌어 물고기에 딱 맞추면 더 정확해요.', 'Touch the fish in the photo and a yellow frame appears. Drag its corners to fit the fish for a more accurate reading.', '写真の魚をタッチすると黄色い枠が出ます。枠の角をドラッグして魚にぴったり合わせると、より正確になります。')} ${bxs ? `<button type="button" class="find-chip" data-find-clear-box="1">${L('틀 지우기', 'Remove frame', '枠を消す')}</button>` : ''}</div>` : ''}"""+s[j:]
a=s.index("        // dragging on the photo marks the fish; only that range is measured"); b=s.index("        m.addEventListener('toggle', (e) => { if (e.target.id === 'findMore')")
s=s[:a]+"""        // touching the photo puts a frame on it (around the fish already found, if the touch is on it); corners resize, the inside moves; only the frame is measured
        let fd = null; const c01 = (v) => Math.max(0, Math.min(1, v));
        const at = (e, w) => { const r = w.getBoundingClientRect(); return [c01((e.clientX - r.left) / r.width), c01((e.clientY - r.top) / r.height)]; };
        const showBox = (w, b) => { let el = document.getElementById('findBox'); if (!el) { el = document.createElement('div'); el.id = 'findBox'; el.className = 'find-box'; el.innerHTML = '<i></i><i></i><i></i><i></i>'; w.appendChild(el); }
          el.style.left = b.x0 * 100 + '%'; el.style.top = b.y0 * 100 + '%'; el.style.width = (b.x1 - b.x0) * 100 + '%'; el.style.height = (b.y1 - b.y0) * 100 + '%'; };
        m.addEventListener('pointerdown', (e) => { const w = e.target.closest && e.target.closest('#findCrop'); if (!w || e.button > 0 || fd) return; e.preventDefault();
          const [x, y] = at(e, w), r = w.getBoundingClientRect(); let b = findState.box, mode = 'move', made = false;
          if (!b) { made = true; const a = findState.an, bb = a && a.url === findState.url && a.ok && a.bb;
            if (bb && x >= bb.x0 && x <= bb.x1 && y >= bb.y0 && y <= bb.y1) b = { ...bb };
            else { const hw = 0.3, hh = Math.min(0.45, 0.6 * r.width / 3.5 / r.height / 2), cx = Math.max(hw, Math.min(1 - hw, x)), cy = Math.max(hh, Math.min(1 - hh, y)); b = { x0: cx - hw, y0: cy - hh, x1: cx + hw, y1: cy + hh }; } }
          else { const cs = { nw: [b.x0, b.y0], ne: [b.x1, b.y0], sw: [b.x0, b.y1], se: [b.x1, b.y1] }, d = (k) => Math.hypot((x - cs[k][0]) * r.width, (y - cs[k][1]) * r.height), near = Object.keys(cs).sort((p, q) => d(p) - d(q))[0];
            const inside = x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1; mode = d(near) < 26 || !inside ? near : 'move'; }
          fd = { w, id: e.pointerId, x, y, mode, made, b0: { ...b }, b: { ...b }, moved: false }; showBox(w, b); try { w.setPointerCapture(e.pointerId); } catch (_) {} });
        m.addEventListener('pointermove', (e) => { if (!fd || e.pointerId !== fd.id) return; const [x, y] = at(e, fd.w), r = fd.w.getBoundingClientRect(), dx = x - fd.x, dy = y - fd.y, o = fd.b0, mw = Math.max(0.06, 24 / r.width), mh = Math.max(0.04, 14 / r.height);
          let { x0, y0, x1, y1 } = o;
          if (fd.mode === 'move') { const ax = Math.max(-o.x0, Math.min(1 - o.x1, dx)), ay = Math.max(-o.y0, Math.min(1 - o.y1, dy)); x0 += ax; x1 += ax; y0 += ay; y1 += ay; }
          else { if (fd.mode[1] === 'w') x0 = Math.max(0, Math.min(o.x1 - mw, o.x0 + dx)); else x1 = Math.min(1, Math.max(o.x0 + mw, o.x1 + dx));
            if (fd.mode[0] === 'n') y0 = Math.max(0, Math.min(o.y1 - mh, o.y0 + dy)); else y1 = Math.min(1, Math.max(o.y0 + mh, o.y1 + dy)); }
          fd.b = { x0, y0, x1, y1 }; if (Math.hypot(dx * r.width, dy * r.height) > 3) fd.moved = true; showBox(fd.w, fd.b); });
        const fend = (e) => { if (!fd || e.pointerId !== fd.id) return; const f = fd; fd = null;
          // a touch that neither made the frame nor moved anything changes nothing
          if (e.type === 'pointercancel' || (!f.made && !f.moved)) { renderFind(); return; }
          findState.box = f.b; findState.an = null; window.sjTrack?.('find_box'); renderFind(); };
"""+s[b:]
open(P,'w',encoding='utf-8').write(s); print('ok')
