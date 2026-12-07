# r201: the finished tank as one picture to save or send (tank view + size, animals, plants, site name)
P='/home/user/aquaplanner/index.html'; s=open(P,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
rep("""    .share-note { font-size: 12px;""", """    .share-img { display: block; max-width: 100%; max-height: 300px; margin: 8px auto 0; border-radius: 10px; }
    .share-note { font-size: 12px;""")
rep("""      async function openShareModal() {""", """      // the tank as one picture: the view as it is now, then size, animals and plants in words, and the site's name
      function buildShareImage() {
        const src = document.getElementById('aquariumCanvas'); if (!src || !src.width || !src.height) return null;
        const W = 1080, P = 44, tw = W - 2 * P, th = Math.round(tw * src.height / src.width), d = getTankDims();
        const short = (id) => loc(SPECIES.find(x => x.id === id)?.name || {}).split(' (')[0].split('（')[0];
        const fish = Object.entries(state.stockCounts || {}).filter(([id, n]) => n > 0 && SPECIES.some(x => x.id === id)).sort((a, b) => b[1] - a[1]);
        const nFish = fish.reduce((a, [, n]) => a + n, 0), shown = fish.slice(0, 10), more = fish.length - shown.length;
        const rows = Math.ceil((shown.length + (more > 0 ? 1 : 0)) / 2);
        const H = P + 70 + 18 + th + 34 + 46 + (rows ? 22 + rows * 46 : 0) + 34 + 40 + P;
        const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
        const F = (px, w = 700) => `${w} ${px}px system-ui, -apple-system, 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', 'Hiragino Sans', 'Yu Gothic', sans-serif`;
        const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0b1730'); bg.addColorStop(1, '#0a2238'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
        let y = P; x.textBaseline = 'top';
        x.fillStyle = '#f1f5f9'; x.font = F(46, 800); x.fillText(L('나의 어항', 'My aquarium', 'わたしの水槽'), P, y);
        const lit = Math.round(d.w * d.d * d.h / 1000);
        x.fillStyle = '#93c5fd'; x.font = F(30, 600); x.textAlign = 'right'; x.fillText(`${d.w}×${d.d}×${d.h}cm · ${lit}L`, W - P, y + 12); x.textAlign = 'left';
        y += 70 + 18;
        x.save(); const r = 22; x.beginPath(); x.moveTo(P + r, y); x.arcTo(P + tw, y, P + tw, y + th, r); x.arcTo(P + tw, y + th, P, y + th, r); x.arcTo(P, y + th, P, y, r); x.arcTo(P, y, P + tw, y, r); x.closePath(); x.clip();
        x.fillStyle = '#123a5c'; x.fillRect(P, y, tw, th); x.imageSmoothingQuality = 'high'; x.drawImage(src, P, y, tw, th); x.restore();
        y += th + 34;
        x.fillStyle = '#e2e8f0'; x.font = F(32, 700);
        x.fillText(`${L(`생물 ${nFish}마리`, `${nFish} animals`, `生体 ${nFish}匹`)}  ·  ${L(`수초 ${state.plantItems.length}포기`, `${state.plantItems.length} plants`, `水草 ${state.plantItems.length}株`)}  ·  ${L(`유목·돌 ${state.hardscapeItems.length}개`, `${state.hardscapeItems.length} wood & stone`, `流木・石 ${state.hardscapeItems.length}個`)}`, P, y);
        y += 46;
        if (rows) { y += 22; x.font = F(30, 500); const cw = (W - 2 * P) / 2;
          const cell = (i, name, n) => { const cx = P + (i % 2) * cw, cy = y + Math.floor(i / 2) * 46; x.fillStyle = '#2dd4bf'; x.beginPath(); x.arc(cx + 9, cy + 18, 6, 0, Math.PI * 2); x.fill();
            x.fillStyle = '#cbd5e1'; let t = name; const tail = n ? ` ×${n}` : ''; while (t.length > 2 && x.measureText(t + tail).width > cw - 50) t = t.slice(0, -2) + '…'; x.fillText(t + tail, cx + 28, cy); };
          shown.forEach(([id, n], i) => cell(i, short(id), n)); if (more > 0) cell(shown.length, L(`그 밖에 ${more}종`, `and ${more} more`, `ほか${more}種`), 0);
          y += rows * 46; }
        y += 34;
        x.fillStyle = '#64748b'; x.font = F(26, 600); x.fillText(L('수조다 · 어항 레이아웃 시뮬레이터', 'Sujoda · aquarium layout simulator', 'スジョダ · 水槽レイアウトシミュレーター'), P, y);
        x.fillStyle = '#38bdf8'; x.textAlign = 'right'; x.font = F(28, 800); x.fillText('sujoda.kr', W - P, y - 1); x.textAlign = 'left';
        return c;
      }
      async function openShareModal() {""")
rep("""        body.innerHTML = `<div class="share-sum">${shareSummary(payload)}</div>
          <input class="share-url" id="shareUrl" readonly value="${url}">""", """        let pic = ''; try { const ic = buildShareImage(); if (ic) pic = ic.toDataURL('image/jpeg', 0.82); } catch (_) {}
        body.innerHTML = `${pic ? `<img class="share-img" id="shareImg" alt="${L('내 어항 이미지', 'Picture of my aquarium', '水槽の画像')}" src="${pic}">` : ''}<div class="share-sum">${shareSummary(payload)}</div>
          <input class="share-url" id="shareUrl" readonly value="${url}">""")
rep("""          <button type="button" class="btn btn-teal btn-sm" data-share-act="copy">📋 ${L('링크 복사', 'Copy link', 'リンクをコピー')}</button>`;
        m.dataset.mode = 'out'; m._url = url;""", """          ${pic ? `<button type="button" class="btn btn-sm" data-share-act="image">🖼️ ${L('이미지 저장', 'Save picture', '画像を保存')}</button>` : ''}
          <button type="button" class="btn btn-teal btn-sm" data-share-act="copy">📋 ${L('링크 복사', 'Copy link', 'リンクをコピー')}</button>`;
        m.dataset.mode = 'out'; m._url = url;""")
rep("""          else if (act === 'copy') {
            let ok = false;
            try { await navigator.clipboard.writeText(m._url); ok = true; } catch (_) {}""", """          else if (act === 'image') {
            // a phone hands the picture to its share sheet (save to photos, send to an app); elsewhere it is downloaded
            let c = null; try { c = buildShareImage(); } catch (_) {}
            const blob = c ? await new Promise(res => { try { c.toBlob(res, 'image/png'); } catch (_) { res(null); } }) : null;
            if (!blob) { showToast(L('이미지를 만들지 못했어요. 위 그림을 길게 눌러 저장해 주세요', 'Could not make the picture. Long-press the image above to save it', '画像を作れませんでした。上の画像を長押しして保存してください'), 'warn'); return; }
            let sent = false;
            try { const f = new File([blob], 'sujoda-aquarium.png', { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer: coarse)').matches) { await navigator.share({ files: [f], title: L('수조다 어항', 'Sujoda aquarium', 'スジョダの水槽') }); sent = true; } } catch (err) { if (err && err.name === 'AbortError') return; }
            if (!sent) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = 'sujoda-aquarium.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
              showToast(L('🖼️ 이미지를 저장했어요', '🖼️ Picture saved', '🖼️ 画像を保存しました'), 'ok'); }
          }
          else if (act === 'copy') {
            let ok = false;
            try { await navigator.clipboard.writeText(m._url); ok = true; } catch (_) {}""")
open(P,'w',encoding='utf-8').write(s); print('ok')
