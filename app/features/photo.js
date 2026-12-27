// app/features/photo.js — Sujoda runtime module
(function (SJ) {
  'use strict';
  const {
    showToast, L, photo, SUBSTRATES, loc, state, t, historyCheckpoint, getSubstrate, getTankDims, getItemCm, PLANTS, SPECIES, drawFishIllustration, drawPlantIllustration, drawHardscapeIllustration, HARDSCAPES, nextUid, trackOnce, TANK_PRESETS, drawSubstrateSwatches, findPlacedItem, sexCounts, sexOf, breedRule, gestDays, fishSizeFrac, fishAgeOf, placedKind, SIZE_VARIANTS, checkItemFit, FLOAT_IDS, ATTACHED_PLANTS, renderCompHTML, addIndividual, removeIndividual, notifyFishChange, normDeg, reorderPlaced
  } = SJ;

  // =========================================================================
  // 10-F. PHOTO → LAYOUT & AUTO LAYOUT (on-device colour analysis)
  // =========================================================================
  function rgbToHsv(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    let h = 0;
    if (d) {
      if (mx === r) h = ((g - b) / d) % 6;
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60; if (h < 0) h += 360;
    }
    return [h, mx ? d / mx : 0, mx];
  }

  // Colour-distribution heuristic. Not image recognition: it looks for the water-blue / plant-green
  // share that almost every planted or community tank photo has, and for signs of documents/screens.
  function guessSubstrate(r, g, b) {
    const [bh, bs, bv] = rgbToHsv(r, g, b);
    if (bv < 0.22) return 'aqua_soil';
    if (bv < 0.36 && bs < 0.25) return 'black_sand';
    if (bh >= 20 && bh <= 55 && bv >= 0.45 && bs <= 0.55) return bv > 0.75 && bs < 0.2 ? 'coral_sand' : 'river_sand';
    if (bs < 0.2 && bv >= 0.36) return 'gravel';
    if (bv < 0.4) return 'aqua_soil';
    return null;
  }

  function analyzeAquariumPhoto(img) {
    const S = 96;
    const c = document.createElement('canvas');
    const ar = img.width / img.height;
    c.width = ar >= 1 ? S : Math.max(8, Math.round(S * ar));
    c.height = ar >= 1 ? Math.max(8, Math.round(S / ar)) : S;
    const cx = c.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0, c.width, c.height);
    const d = cx.getImageData(0, 0, c.width, c.height).data;
    let n = 0, water = 0, plant = 0, paper = 0, skinOrWarm = 0, sat = 0, sumV = 0, redLeaf = 0;
    const bottom = { r: 0, g: 0, b: 0, n: 0 };
    for (let y = 0; y < c.height; y++) {
      for (let x = 0; x < c.width; x++) {
        const i = (y * c.width + x) * 4;
        const [h, s, v] = rgbToHsv(d[i], d[i + 1], d[i + 2]);
        n++;
        sat += s;
        sumV += v;
        if (h >= 165 && h <= 240 && s >= 0.2 && v >= 0.22) water++;
        else if (h >= 65 && h < 165 && s >= 0.22 && v >= 0.18) plant++;
        else if (h >= 42 && h < 65 && s >= 0.35 && v >= 0.3) plant++;                    // yellow-green leaves under warm light
        else if ((h >= 330 || h <= 15) && s >= 0.45 && v >= 0.25) redLeaf++;
        if (s < 0.08 && v > 0.86) paper++;
        if (h >= 8 && h <= 45 && s >= 0.2 && s <= 0.7 && v > 0.35) skinOrWarm++;
        if (y >= c.height * 0.82) { bottom.r += d[i]; bottom.g += d[i + 1]; bottom.b += d[i + 2]; bottom.n++; }
      }
    }
    const wr = water / n, pr = plant / n, paperR = paper / n, warmR = skinOrWarm / n;
    let score = wr + 0.75 * pr + (pr >= 0.05 ? 0.35 * Math.min(0.3, redLeaf / n) : 0);   // red stems count only beside green ones (alone they are a brick wall or a sofa)
    if (paperR > 0.45) score -= 0.25;          // documents, screenshots, white walls
    if (warmR > 0.45 && wr < 0.1) score -= 0.1; // faces, food, wood rooms
    let verdict = score >= 0.26 ? 'likely' : (score >= 0.12 ? 'maybe' : 'unlikely');
    // very dark shots (lights off) hide water colour, so don't call them "not a tank"
    if (verdict === 'unlikely' && sumV / n < 0.22 && paperR < 0.2) verdict = 'maybe';
    // substrate guess from the bottom strip
    const subGuess = bottom.n ? guessSubstrate(bottom.r / bottom.n, bottom.g / bottom.n, bottom.b / bottom.n) : null;
    return { verdict, score, water: wr, plant: pr, paper: paperR, subGuess, avgSat: sat / n };
  }

  function loadPhotoFile(file) {
    if (!file) return;
    if (!/^image\//.test(file.type || '') && !/\.(jpe?g|png|webp|heic|heif|gif|bmp)$/i.test(file.name || '')) {
      showToast(L('⚠️ 사진(이미지) 파일만 사용할 수 있어요', '⚠️ Please choose an image file', '⚠️ 画像ファイルを選んでください'), 'warn');
      return;
    }
    if (file.size > 30 * 1024 * 1024) {
      showToast(L('⚠️ 사진이 너무 큽니다 (30MB 이하)', '⚠️ Image too large (max 30MB)', '⚠️ 画像が大きすぎます（30MB以下）'), 'warn');
      return;
    }
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => {
      URL.revokeObjectURL(url);
      if (im.width < 120 || im.height < 80) {
        showToast(L('⚠️ 사진 해상도가 너무 낮아요', '⚠️ Image resolution too low', '⚠️ 解像度が低すぎます'), 'warn');
        return;
      }
      // downscale once so drawing every frame stays cheap
      const MAX = 1400;
      const k = Math.min(1, MAX / Math.max(im.width, im.height));
      const c = document.createElement('canvas');
      c.width = Math.round(im.width * k);
      c.height = Math.round(im.height * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      photo.pending = c;
      photo.analysis = analyzeAquariumPhoto(c);
      openPhotoModal();
    };
    im.onerror = () => {
      URL.revokeObjectURL(url);
      showToast(L('⚠️ 이 사진을 열 수 없어요 (HEIC는 JPG로 변환 후 시도)', '⚠️ Could not open this image (convert HEIC to JPG)', '⚠️ 画像を開けません（HEICはJPGに変換）'), 'warn');
    };
    im.src = url;
  }

  function openPhotoModal() {
    const a = photo.analysis;
    const body = document.getElementById('photoModalBody');
    const pct = (v) => Math.round(v * 100);
    const V = {
      likely: { icon: '✅', cls: 'ok', title: L('어항 사진으로 보여요', 'Looks like an aquarium', '水槽の写真のようです'),
        text: L('이 사진을 수조 밑그림으로 깔고, 그 위에 수초·구조물을 따라 배치하면 됩니다.', 'Use it as a tracing background and place plants and hardscape over it.', '写真を下絵にして、その上に水草・レイアウト素材を配置できます。') },
      maybe: { icon: '🤔', cls: 'warn', title: L('어항인지 확실하지 않아요', 'Not sure this is an aquarium', '水槽かどうか判別できません'),
        text: L('물·수초 색이 적게 보입니다. 어두운 수조, 조명 꺼진 사진, 수초 없는 수조라면 그대로 써도 괜찮아요.', 'Little water/plant colour found. Fine for dark, unlit or unplanted tanks.', '水・水草の色が少なめです。暗い水槽や照明オフの写真なら問題ありません。') },
      unlikely: { icon: '⚠️', cls: 'bad', title: L('어항 사진이 아닌 것 같아요', 'This doesn\'t look like an aquarium', '水槽の写真ではないようです'),
        text: L('밑그림으로 쓰면 배치 기준이 맞지 않을 수 있어요. 수조 정면이 나오게 다시 찍은 사진을 추천합니다.', 'Tracing over it may not help. A straight-on photo of the tank front works best.', '下絵として合わない可能性があります。水槽を正面から撮った写真がおすすめです。') }
    }[a.verdict];
    const subDef = a.subGuess ? SUBSTRATES.find(s => s.id === a.subGuess) : null;
    body.innerHTML = `
      <div class="photo-preview"><img alt="" src="${photo.pending.toDataURL('image/jpeg', 0.7)}"></div>
      <div class="photo-verdict ${V.cls}"><b>${V.icon} ${V.title}</b><span>${V.text}</span></div>
      <div class="photo-stats">
        <span>${L('물빛', 'Water tones', '水の色')} ${pct(a.water)}%</span>
        <span>${L('수초빛', 'Plant tones', '水草の色')} ${pct(a.plant)}%</span>
        ${a.paper > 0.3 ? `<span>${L('흰 배경', 'White area', '白い領域')} ${pct(a.paper)}%</span>` : ''}
        ${subDef && a.verdict !== 'unlikely' ? `<span>${L('바닥 추정', 'Floor guess', '底床推定')}: ${loc(subDef.name).split(' (')[0]}</span>` : ''}
      </div>
      <p class="photo-note">${L('※ 사진 속 색 분포로만 판단하므로 틀릴 수 있어요. 사진은 이 기기 안에서만 쓰이고 저장되지 않습니다.', '※ Judged from colour distribution only, so it can be wrong. The photo stays on this device and is not saved.', '※ 色の分布だけで判定するため誤ることがあります。写真は端末内でのみ使用し保存しません。')}</p>
      <div class="photo-actions">
        ${a.verdict === 'likely'
          ? `<button type="button" class="btn btn-teal" data-photo-act="use">🖼️ ${L('밑그림으로 사용', 'Use as background', '下絵に使う')}</button>
             <button type="button" class="btn" data-photo-act="again">📷 ${L('다른 사진', 'Another photo', '別の写真')}</button>`
          : `<button type="button" class="btn btn-teal" data-photo-act="again">📷 ${L('다른 사진 선택', 'Choose another photo', '別の写真を選ぶ')}</button>
             <button type="button" class="btn" data-photo-act="use">${L('그래도 사용', 'Use anyway', 'それでも使う')}</button>`}
        <button type="button" class="btn" data-photo-act="cancel">${L('취소', 'Cancel', 'キャンセル')}</button>
      </div>`;
    document.getElementById('photoModal').classList.add('open');
  }

  function openPhotoGuide() {
    const box = document.getElementById('photoGuideBody');
    box.innerHTML = `
      <div class="pg-section">${L('이렇게 찍으면 잘 인식해요', 'Photos that work best', 'うまく認識できる写真')}</div>
      <div class="pg-grid">
        <div class="pg-card ok"><b>✅ ${L('정면에서', 'Straight-on', '正面から')}</b><span>${L('유리와 수평으로, 수조 앞쪽 정면', 'Level with the glass, from the front', 'ガラスと水平に正面から')}</span></div>
        <div class="pg-card ok"><b>✅ ${L('조명 켠 상태', 'Light on', '照明オン')}</b><span>${L('수조 조명을 켜고 방 불은 끄면 더 좋아요', 'Tank light on; room light off is even better', '水槽照明オン、部屋の照明オフがおすすめ')}</span></div>
        <div class="pg-card ok"><b>✅ ${L('수조가 꽉 차게', 'Tank fills the frame', '水槽を画面いっぱいに')}</b><span>${L('방 배경은 적게, 바닥재까지 나오게', 'Little room around it, substrate visible', '背景は少なく、底床まで写す')}</span></div>
        <div class="pg-card bad"><b>⚠️ ${L('피해 주세요', 'Avoid', '避けたい写真')}</b><span>${L('비스듬한 각도 · 유리 반사 · 강한 빛줄기 · 어두운 사진', 'Angled shots · glass reflections · strong light beams · dark photos', '斜めの角度・ガラスの反射・強い光の筋・暗い写真')}</span></div>
      </div>
      <div class="pg-section">${L('진행 순서', 'Steps', '手順')}</div>
      <ol class="pg-steps">
        <li><b>${L('사진 선택', 'Choose a photo', '写真を選ぶ')}</b> — ${L('어항 사진인지 먼저 확인해요', 'we first check it looks like a tank', 'まず水槽の写真か確認します')}</li>
        <li><b>${L('수조 영역 지정', 'Mark the tank area', '水槽範囲を指定')}</b> — ${L('노란 상자를 물 부분(유리 안쪽·바닥재 포함)에 맞춰요', 'fit the yellow box to the water area, substrate included', '黄色い枠を水の部分（底床を含む）に合わせます')}</li>
        <li><b>${L('🤖 사진 분석', '🤖 Analyse', '🤖 写真を分析')}</b> — ${L('수초·유목·돌·바닥재를 찾아 점선 상자로 보여 줘요', 'plants, wood, stones and substrate are outlined', '水草・流木・石・底床を点線で表示します')}</li>
        <li><b>${L('확인 후 적용', 'Review & apply', '確認して適用')}</b> — ${L('필요 없는 건 체크 해제 → 적용 · ↶ 로 되돌리기 가능', 'untick what you don\'t want → apply · ↶ to undo', '不要なものはチェックを外して適用 · ↶ で戻せます')}</li>
      </ol>
      <p class="pg-note">${L('※ 사진은 이 기기 안에서만 분석되고 저장·전송되지 않아요. 수초·구조물과 물고기 종류·마릿수는 색과 모양으로 추정한 값이라 실제와 다를 수 있으니, 적용 전에 확인하고 고쳐 주세요.', '※ The photo is analysed on this device only and is never uploaded. Plants, hardscape and fish species and counts are estimated from colour and shape and may differ from your tank, so check and adjust them before applying.', '※ 写真はこの端末内でのみ分析され、保存・送信されません。水草・レイアウト素材と魚の種類・数は色と形から推定した値のため実際と異なることがあります。適用前に確認して修正してください。')}</p>
      <label class="pg-hide"><input type="checkbox" id="pgHide" ${(() => { try { return localStorage.getItem('aq_photo_guide_hide') === '1' ? 'checked' : ''; } catch (_) { return ''; } })()}> ${L('다음부터 이 안내 보지 않기', "Don't show this again", '次回から表示しない')}</label>
      <div class="photo-actions">
        <button type="button" class="btn btn-teal" data-pg-act="pick">📷 ${L('사진 선택', 'Choose photo', '写真を選ぶ')}</button>
      </div>`;
    document.getElementById('photoGuideTitle').textContent = L('📷 사진으로 레이아웃 만들기', '📷 Build a layout from a photo', '📷 写真からレイアウトを作る');
    document.getElementById('photoGuideModal').classList.add('open');
  }

  function closePhotoModal() {
    document.getElementById('photoModal').classList.remove('open');
  }

  // the floor colour is read inside the marked tank, not along the bottom of the whole photo (a table or a wall)
  function floorFromCrop() {
    const c = photo.crop, img = photo.img;
    if (!photo.analysis || !img || !c || !(c.w > 8) || !(c.h > 8)) return;
    const cv = document.createElement('canvas'); cv.width = Math.round(c.w); cv.height = Math.round(c.h);
    cv.getContext('2d').drawImage(img, c.x, c.y, c.w, c.h, 0, 0, cv.width, cv.height);
    photo.analysis.subGuess = analyzeAquariumPhoto(cv).subGuess;
  }

  function activatePhoto() {
    photo.img = photo.pending;
    photo.pending = null;
    photo.active = true;
    photo.visible = true;
    photo.opacity = 0.55;
    photo.zoom = 1; photo.ox = 0; photo.oy = 0;
    photo.proposal = null;
    photo.crop = suggestTankRect(photo.img);
    floorFromCrop();
    closePhotoModal();
    renderPhotoBar();
    renderProposalSheet();
    SJ.updateAllDisplays();
    openCropModal();
  }

  function removePhoto() {
    photo.img = null;
    photo.sizeSuggest = null;
    photo.crop = null;
    photo.proposal = null;
    renderProposalSheet();
    photo.active = false;
    renderPhotoBar();
    SJ.updateAllDisplays();
  }

  function renderPhotoBar() {
    const bar = document.getElementById('photoBar');
    if (!bar) return;
    if (!photo.active) { bar.hidden = true; bar.innerHTML = ''; return; }
    const a = photo.analysis || {};
    const subDef = a.subGuess ? SUBSTRATES.find(s => s.id === a.subGuess) : null;
    const showSub = subDef && a.verdict !== 'unlikely' && state.substrateId !== a.subGuess && !photo.proposal;   // (the suggestion sheet has its own)
    bar.hidden = false;
    bar.innerHTML = `
      <div class="photo-bar-head">
        <b>🖼️ ${L('사진 밑그림', 'Photo background', '写真の下絵')}</b>
        <div class="photo-bar-btns">
          <button type="button" class="sel-btn ${photo.visible ? 'active' : ''}" data-photo-act="toggle" title="${photo.visible ? L('밑그림 숨기기', 'Hide background photo', '下絵を隠す') : L('밑그림 보이기', 'Show background photo', '下絵を表示')}" aria-label="${photo.visible ? L('밑그림 숨기기', 'Hide background photo', '下絵を隠す') : L('밑그림 보이기', 'Show background photo', '下絵を表示')}">${photo.visible ? '👁' : '🙈'}</button>
          <button type="button" class="sel-btn" data-photo-act="guide" title="${L('사진 안내', 'Photo guide', '写真ガイド')}" aria-label="${L('사진 안내', 'Photo guide', '写真ガイド')}">❔</button>
          <button type="button" class="sel-btn" data-photo-act="again" title="${L('사진 바꾸기', 'Change photo', '写真を変更')}" aria-label="${L('사진 바꾸기', 'Change photo', '写真を変更')}">📷</button>
          <button type="button" class="sel-btn" data-photo-act="autofit" title="${L('사진에서 수조 영역 지정', 'Mark tank area in photo', '写真の水槽範囲を指定')}" aria-label="${L('사진에서 수조 영역 지정', 'Mark tank area in photo', '写真の水槽範囲を指定')}">📐</button>
          <button type="button" class="sel-btn" data-photo-act="reset" title="${L('위치 초기화', 'Reset fit', '位置リセット')}" aria-label="${L('위치 초기화', 'Reset fit', '位置リセット')}">⟲</button>
          <button type="button" class="sel-btn danger" data-photo-act="remove" title="${L('사진 제거', 'Remove photo', '写真を削除')}" aria-label="${L('사진 제거', 'Remove photo', '写真を削除')}">✕</button>
        </div>
      </div>
      <div class="photo-sliders">
      <label class="photo-slider"><span>${L('투명도', 'Opacity', '不透明度')}</span><input type="range" min="10" max="100" step="5" value="${Math.round(photo.opacity * 100)}" data-photo-rng="opacity"></label>
      <label class="photo-slider"><span>${L('확대', 'Zoom', '拡大')}</span><input type="range" min="50" max="250" step="5" value="${Math.round(photo.zoom * 100)}" data-photo-rng="zoom"></label>
      <label class="photo-slider"><span>${L('좌우', 'Left/Right', '左右')}</span><input type="range" min="-50" max="50" step="1" value="${Math.round(photo.ox * 100)}" data-photo-rng="ox"></label>
      <label class="photo-slider"><span>${L('상하', 'Up/Down', '上下')}</span><input type="range" min="-50" max="50" step="1" value="${Math.round(photo.oy * 100)}" data-photo-rng="oy"></label>
      </div>
      ${showSub ? `<button type="button" class="btn btn-sm photo-sub-btn" data-photo-act="substrate">🪨 ${L(`사진 바닥색 → ${loc(subDef.name).split(' (')[0]} 적용`, `Floor looks like ${loc(subDef.name)} → apply`, `床の色 → ${loc(subDef.name).split('（')[0]} を適用`)}</button>` : ''}
      ${renderSizeSuggestHTML()}
      ${photo.proposal ? `<div class="photo-tip">🤖 ${L('아래 제안 창에서 확인 후 적용하세요', 'Review the suggestion panel below', '下の提案パネルで確認してください')}</div>` : `<button type="button" class="btn btn-primary btn-sm pa-run" data-photo-act="analyze">🤖 ${L('사진 분석 → 자동 배치 제안', 'Analyse photo → suggest layout', '写真を分析 → レイアウト提案')}</button>
      <div class="photo-tip">💡 ${L('📐 로 사진 속 수조 영역을 정확히 지정할수록 결과가 좋아요 · 조명 켠 상태로 정면에서 찍은 사진이 가장 잘 맞습니다', 'Mark the tank area precisely with 📐 · straight-on photos with the light on work best', '📐 で水槽範囲を正確に指定するほど精度が上がります · 照明点灯・正面からの写真が最適です')}</div>`}`;
  }

  // drawn over the simulated background/substrate and under plants, hardscape and fish
  // where the whole photo lands, relative to the tank's top-left corner.
  // With a crop (the tank area the user marked) that area is stretched onto the tank exactly.
  function photoDestRect(t) {
    const img = photo.img;
    if (photo.crop) {
      const c = photo.crop;
      const sx = t.w / c.w * photo.zoom, sy = t.h / c.h * photo.zoom;
      return { x: t.w / 2 - (c.x + c.w / 2) * sx + photo.ox * t.w, y: t.h / 2 - (c.y + c.h / 2) * sy + photo.oy * t.h, w: img.width * sx, h: img.height * sy };
    }
    const cover = Math.max(t.w / img.width, t.h / img.height) * photo.zoom;
    const w = img.width * cover, h = img.height * cover;
    return { x: (t.w - w) / 2 + photo.ox * t.w, y: (t.h - h) / 2 + photo.oy * t.h, w, h };
  }

  function drawPhotoBackground(ctx, tank) {
    if (!photo.active || !photo.visible || !photo.img) return;
    const img = photo.img;
    const r = photoDestRect(tank);
    const x = tank.x + r.x, y = tank.y + r.y, w = r.w, h = r.h;
    ctx.save();
    ctx.beginPath();
    ctx.rect(tank.x, tank.y, tank.w, tank.h);
    ctx.clip();
    ctx.globalAlpha = photo.opacity;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
  }

  function handlePhotoAction(act) {
    const inp = document.getElementById('inpPhoto');
    if (act === 'again') { closePhotoModal(); inp.value = ''; inp.click(); return; }
    if (act === 'use') { activatePhoto(); return; }
    if (act === 'cancel') { photo.pending = null; closePhotoModal(); return; }
    if (act === 'toggle') { photo.visible = !photo.visible; renderPhotoBar(); return; }
    if (act === 'reset') {
      photo.zoom = 1; photo.ox = 0; photo.oy = 0; photo.opacity = 0.55;
      if (photo.proposal) { photo.proposal = null; photo.showProposal = false; renderProposalSheet(); }
      renderPhotoBar(); return;
    }
    if (act === 'autofit') { openCropModal(); return; }
    if (act === 'guide') { openPhotoGuide(); return; }
    if (act.startsWith('size:')) { applyTankSize(act.slice(5)); return; }
    if (act.startsWith('fish-inc:') || act.startsWith('fish-dec:')) {
      const pr = photo.proposal, gi = +act.split(':')[1];
      if (!pr || !pr.fish[gi]) return;
      pr.fish[gi].count = Math.max(1, Math.min(50, pr.fish[gi].count + (act.startsWith('fish-inc') ? 1 : -1)));
      renderProposalSheet();
      document.querySelector(`#paSheet [data-photo-act="${act}"]`)?.focus?.();
      return;
    }
    if (act === 'size-custom') {
      const rawW = Number(document.getElementById('inpPhotoTankW')?.value);
      const sg = photo.sizeSuggest;
      if (!Number.isFinite(rawW) || rawW <= 0 || !sg) return;
      const w = Math.max(20, Math.min(200, rawW));
      SJ.historyCheckpoint?.();
      const wasCustom = state.tankPresetId === 'custom';
      state.tankPresetId = 'custom';
      state.tankGroup = 'custom';
      state.customW = Math.round(w);
      state.customH = Math.max(20, Math.min(100, Math.round(w / sg.ratio)));
      state.customD = Math.max(15, Math.min(100, wasCustom && Number(state.customD) ? Number(state.customD) : Math.round(w * 0.45)));
      if (photo.proposal) { photo.proposal = null; photo.showProposal = false; renderProposalSheet(); }
      SJ.recalcAndRenderAll(true);
      SJ.historyCheckpoint?.();
      renderPhotoBar();
      showToast(L(`📏 ${state.customW}×${state.customD}×${state.customH}cm 로 맞췄어요`, `📏 Tank set to ${state.customW}×${state.customD}×${state.customH} cm`, `📏 ${state.customW}×${state.customD}×${state.customH}cm に合わせました`), 'ok');
      return;
    }
    if (act === 'autofit-legacy') {
      const ok = autoFitPhoto();
      renderPhotoBar();
      showToast(ok ? L('📐 사진 속 수조에 맞췄어요 · 어긋나면 조절바로 다듬으세요', '📐 Fitted to the tank in the photo · fine-tune with the sliders', '📐 写真の水槽に合わせました · ずれはスライダーで調整')
                   : L('📐 수조 영역을 찾지 못했어요 · 조절바로 직접 맞춰 주세요', '📐 Could not find the tank area · align it with the sliders', '📐 水槽の範囲が見つかりません · スライダーで合わせてください'), ok ? 'ok' : 'warn');
      return;
    }
    if (act === 'analyze') { runPhotoAnalysis(); return; }
    if (act === 'pa-replace' || act === 'pa-add') { applyPhotoProposal(act === 'pa-replace'); return; }
    if (act === 'pa-cancel') { photo.proposal = null; photo.showProposal = false; renderPhotoBar(); renderProposalSheet(); return; }
    if (act === 'remove') { removePhoto(); showToast(L('🖼️ 사진 밑그림을 제거했어요', '🖼️ Photo removed', '🖼️ 下絵を削除しました')); return; }
    if (act === 'substrate' && photo.analysis?.subGuess) {
      state.substrateId = photo.analysis.subGuess;
      if (state.substrateId !== 'bare' && !(state.substrateDepthCm > 0)) state.substrateDepthCm = 4;
      SJ.recalcAndRenderAll(true);
      historyCheckpoint();
      renderPhotoBar();
      showToast(L(`🪨 바닥재를 ${loc(getSubstrate().name)}(으)로 바꿨어요`, `🪨 Substrate set to ${loc(getSubstrate().name)}`, `🪨 底床を ${loc(getSubstrate().name)} に変更`), 'ok');
    }
  }

  // =========================================================================
  // 10-G. PHOTO → AUTO LAYOUT (on-device colour analysis, no network)
  // =========================================================================
  const PA_CLR = { plant: '#4ade80', red: '#f87171', wood: '#f59e0b', stone: '#cbd5e1', floor: '#a78bfa' };

  function classifyPx(r, g, b) {
    const [h, s, v] = rgbToHsv(r, g, b);
    if (v < 0.13) return 'dark';
    if (h >= 60 && h < 170 && s >= 0.22 && v >= 0.16) return 'plant';
    // red / orange / yellow foliage (red stem plants, coloured tips) - bright and saturated
    if ((h >= 330 || h <= 22) && s >= 0.45 && v >= 0.28) return 'red';
    if (h > 22 && h < 60 && s >= 0.68 && v >= 0.62) return 'red';
    // grey rock first: low saturation of any hue (blue-grey stones must not read as water)
    if (s < 0.3 && v >= 0.25) return 'stone';
    if (h >= 170 && h <= 260) return 'water';
    if (h > 12 && h <= 60 && s >= 0.25 && v <= 0.75) return 'wood';
    return 'other';
  }

  // Where in the photo is the tank? Look for the bright, colourful block (water/plants/light).
  function autoFitPhoto() {
    const img = photo.img;
    if (!img) return false;
    const t = photo._tank || { w: 600, h: 360 };
    const S = 140;
    const k = S / Math.max(img.width, img.height);
    const cw = Math.max(8, Math.round(img.width * k)), ch = Math.max(8, Math.round(img.height * k));
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const cx = c.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0, cw, ch);
    const d = cx.getImageData(0, 0, cw, ch).data;
    const col = new Float32Array(cw), row = new Float32Array(ch);
    for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
      const i = (y * cw + x) * 4;
      const cl = classifyPx(d[i], d[i + 1], d[i + 2]);
      const on = cl === 'water' || cl === 'plant' || cl === 'red' ? 1 : 0;
      col[x] += on / ch; row[y] += on / cw;
    }
    const run = (arr, thr) => {
      let best = null, s0 = -1;
      for (let i = 0; i <= arr.length; i++) {
        const on = i < arr.length && arr[i] >= thr;
        if (on && s0 < 0) s0 = i;
        if (!on && s0 >= 0) { if (!best || i - s0 > best[1] - best[0]) best = [s0, i]; s0 = -1; }
      }
      return best;
    };
    const cr = run(col, 0.22), rr = run(row, 0.22);
    if (!cr || !rr || cr[1] - cr[0] < cw * 0.25 || rr[1] - rr[0] < ch * 0.2) return false;
    // extend downward a little to include the substrate band under the water
    const y1 = Math.min(ch, rr[1] + Math.round((rr[1] - rr[0]) * 0.12));
    const bx = cr[0] / k, bw = (cr[1] - cr[0]) / k, by = rr[0] / k, bh = (y1 - rr[0]) / k;
    const base = Math.max(t.w / img.width, t.h / img.height);
    const cover = Math.min(t.w / bw, t.h / bh) > 0 ? Math.max(t.w / bw, t.h / bh) : base;
    photo.zoom = Math.max(0.5, Math.min(2.5, cover / base));
    const cov = base * photo.zoom;
    photo.ox = Math.max(-0.5, Math.min(0.5, (t.w / 2 - (bx + bw / 2) * cov - (t.w - img.width * cov) / 2) / t.w));
    photo.oy = Math.max(-0.5, Math.min(0.5, (t.h / 2 - (by + bh / 2) * cov - (t.h - img.height * cov) / 2) / t.h));
    return true;
  }

  // Sample the photo exactly as it is aligned in the tank, classify a grid, and turn regions into catalogue items.
  function analyzePhotoLayout() {
    const img = photo.img;
    if (!img) return null;
    const t = photo._tank || { w: 600, h: 360 };
    const GW = 120, GH = Math.max(30, Math.round(GW * t.h / t.w));
    const kk = GW / t.w, kky = GH / t.h;
    const dr = photoDestRect(t);
    const c = document.createElement('canvas'); c.width = GW; c.height = GH;
    const cx = c.getContext('2d', { willReadFrequently: true });
    cx.imageSmoothingQuality = 'high';
    cx.drawImage(img, dr.x * kk, dr.y * kky, dr.w * kk, dr.h * kky);
    const d = cx.getImageData(0, 0, GW, GH).data;
    normalizePhotoColors(d);
    const bgModel = learnBackground(d, GW, GH);
    const cls = new Array(GW * GH);
    const hsvs = new Array(GW * GH);
    for (let i = 0; i < GW * GH; i++) {
      const p = i * 4;
      if (d[p + 3] < 128) { cls[i] = 'none'; continue; }
      cls[i] = classifyPx(d[p], d[p + 1], d[p + 2]);
      hsvs[i] = rgbToHsv(d[p], d[p + 1], d[p + 2]);
      if (bgModel && cls[i] !== 'plant' && cls[i] !== 'red') {
        const y = (i / GW) | 0;
        const dd = Math.hypot(d[p] - bgModel[0], d[p + 1] - bgModel[1], d[p + 2] - bgModel[2]);
        const bgV = Math.max(bgModel[0], bgModel[1], bgModel[2]);
        if (dd < (bgV < 70 ? 22 : 46) && y < GH * 0.85) cls[i] = 'water';
      }
    }
    // the top band holds the light / water surface glare
    const topSkip = Math.round(GH * 0.06);
    // floor line: lowest stretch of rows dominated by substrate-like cells
    const subLike = (cl) => cl === 'wood' || cl === 'stone' || cl === 'other' || cl === 'dark';
    let floor = GH;
    for (let y = GH - 1; y >= Math.round(GH * 0.55); y--) {
      let n = 0, m = 0;
      for (let x = 0; x < GW; x++) { const cl = cls[y * GW + x]; if (cl === 'none') continue; m++; if (subLike(cl)) n++; }
      if (m && n / m >= 0.72) floor = y; else if (floor < GH && y < floor - 1) break;
    }
    if (GH - floor < 2) floor = GH;          // no visible substrate band (bare bottom)
    let tankSub = null;
    if (floor < GH) {
      let r = 0, g = 0, b = 0, n = 0;
      for (let y = floor; y < GH; y++) for (let x = 0; x < GW; x++) { const p = (y * GW + x) * 4; if (d[p + 3] < 128) continue; r += d[p]; g += d[p + 1]; b += d[p + 2]; n++; }
      if (n) tankSub = guessSubstrate(r / n, g / n, b / n);
    }
    // components per group (8-neighbour, after a 1-cell dilation so leaves/branches join up)
    const groupOf = (cl) => cl === 'plant' || cl === 'red' ? 'plant' : (cl === 'wood' ? 'wood' : (cl === 'stone' ? 'stone' : null));
    const comps = [];
    ['plant', 'wood', 'stone'].forEach(gk => {
      const mask = new Uint8Array(GW * GH);
      for (let y = topSkip; y < floor; y++) for (let x = 0; x < GW; x++) if (groupOf(cls[y * GW + x]) === gk) mask[y * GW + x] = 1;
      if (gk === 'plant') {
        // bridge the darker mid-tone band of red stem plants: wood/other cells with foliage both above and below
        const isP = (x, y) => y >= 0 && y < GH && (cls[y * GW + x] === 'plant' || cls[y * GW + x] === 'red');
        for (let y = topSkip; y < floor; y++) for (let x = 0; x < GW; x++) {
          const cl = cls[y * GW + x];
          if (mask[y * GW + x] || (cl !== 'wood' && cl !== 'other')) continue;
          let up = false, dn = false;
          for (let k4 = 1; k4 <= 4; k4++) { if (isP(x, y - k4)) up = true; if (isP(x, y + k4)) dn = true; }
          if (up && dn) mask[y * GW + x] = 1;
        }
      }
      const dil = new Uint8Array(GW * GH);
      for (let y = topSkip; y < floor; y++) for (let x = 0; x < GW; x++) {
        if (!mask[y * GW + x]) continue;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const yy = y + dy, xx = x + dx;
          if (yy >= topSkip && yy < floor && xx >= 0 && xx < GW) dil[yy * GW + xx] = 1;
        }
      }
      const seen = new Uint8Array(GW * GH);
      for (let i = 0; i < GW * GH; i++) {
        if (!dil[i] || seen[i]) continue;
        const stack = [i]; seen[i] = 1;
        let x0 = GW, x1 = 0, y0 = GH, y1 = 0, area = 0, red = 0, vs = 0, ss = 0, hs = 0;
        const cells = [];
        while (stack.length) {
          const j = stack.pop();
          const x = j % GW, y = (j / GW) | 0;
          if (mask[j]) {
            area++;
            cells.push(j);
            if (cls[j] === 'red') red++;
            const hv = hsvs[j]; if (hv) { hs += hv[0]; ss += hv[1]; vs += hv[2]; }
            if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          }
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx, yy = y + dy;
            if (xx < 0 || xx >= GW || yy < 0 || yy >= GH) continue;
            const q = yy * GW + xx;
            if (dil[q] && !seen[q]) { seen[q] = 1; stack.push(q); }
          }
        }
        // floating plants are small pads near the surface: allow smaller areas up there
        const nearTop = y1 / GH < 0.3;
        const minArea = GW * GH * (gk === 'wood' ? 0.005 : (gk === 'plant' && nearTop ? 0.0012 : 0.004));
        if (area < minArea || x1 < x0) continue;
        const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
        // thin vertical grey things are equipment (heater, intake pipe), huge grey areas are pale water
        if (gk === 'stone' && (bh / bw > 3.2 || area / (GW * GH) > 0.22)) continue;
        comps.push({ g: gk, x0: x0 / GW, x1: (x1 + 1) / GW, y0: y0 / GH, y1: (y1 + 1) / GH, area: area / (GW * GH),
          fill: area / (bw * bh), red: red / area, h: hs / area, s: ss / area, v: vs / area, cells, bx0: x0, bx1: x1 });
      }
    });
    for (let k3 = comps.length - 1; k3 >= 0; k3--) {
      const c = comps[k3];
      if (c.g !== 'wood') continue;
      let n = 0, pl = 0;
      for (let y = Math.floor(c.y0 * GH); y < Math.ceil(c.y1 * GH); y++) for (let x = Math.floor(c.x0 * GW); x < Math.ceil(c.x1 * GW); x++) {
        const cl = cls[y * GW + x]; n++; if (cl === 'plant' || cl === 'red') pl++;
      }
      if (n && pl / n > 0.3) comps.splice(k3, 1);
    }
    comps.forEach(c => {
      if (c.g !== 'wood') return;
      const ar = (c.y1 - c.y0) / (c.x1 - c.x0);
      const onFloor = c.y1 >= floor / GH - 0.06;
      // compact lumps, or lighter tan lumps resting on the floor, are stones (dragon stone etc.); driftwood is darker or branchy
      let base = 0;
      if (c.cells && c.cells.length) {
        const by0 = Math.floor(c.y0 * GH), by1 = Math.ceil(c.y1 * GH), lim = by1 - Math.max(1, (by1 - by0) * 0.2);
        const cols = new Set();
        c.cells.forEach(j => { if (((j / GW) | 0) >= lim) cols.add(j % GW); });
        base = cols.size / Math.max(1, Math.round((c.x1 - c.x0) * GW));
      }
      if ((c.fill >= 0.38 && ar > 0.45) || (onFloor && c.v >= 0.42 && c.fill >= 0.3 && ar > 0.45 && ar < 2.5) || (onFloor && base > 0.55 && ar < 1.6)) c.g = 'stone';
    });
    for (let k5 = comps.length - 1; k5 >= 0; k5--) {
      const c = comps[k5];
      if (c.g === 'stone' && c.y1 < floor / GH - 0.12) comps.splice(k5, 1);
      else if (c.g === 'wood' && (c.v < 0.22 || (c.x1 - c.x0) < 0.08)) comps.splice(k5, 1);
    }
    const split = [];
    comps.forEach(c => {
      if (c.g !== 'plant' || !c.cells.length) { split.push(c); return; }
      const top = new Array(GW).fill(null), bot = new Array(GW).fill(null);
      const colCells = {};
      c.cells.forEach(j => {
        const x = j % GW, y = (j / GW) | 0;
        if (top[x] === null || y < top[x]) top[x] = y;
        if (bot[x] === null || y > bot[x]) bot[x] = y;
        (colCells[x] = colCells[x] || []).push(j);
      });
      const sm = top.map((v, x) => {
        const w3 = [top[x - 1], v, top[x + 1]].filter(q => q !== null && q !== undefined).sort((a, b) => a - b);
        return w3.length ? w3[(w3.length / 2) | 0] : null;
      });
      const segs = [];
      let cur = null, gap = 0;
      for (let x = c.bx0; x <= c.bx1 + 1; x++) {
        const t2 = x <= c.bx1 ? sm[x] : null;
        if (t2 === null) {
          gap++;
          if (cur && gap >= 2) { segs.push(cur); cur = null; }
          continue;
        }
        gap = 0;
        if (cur && Math.abs(t2 - cur.lastTop) > GH * 0.09) { segs.push(cur); cur = null; }
        if (!cur) cur = { xs: [], lastTop: t2 };
        cur.xs.push(x); cur.lastTop = cur.lastTop * 0.6 + t2 * 0.4;
      }
      if (cur) segs.push(cur);
      const agg = (xs) => {
        let y0 = GH, y1 = 0, area = 0, red = 0, vs = 0, ss2 = 0, hs2 = 0;
        xs.forEach(x => (colCells[x] || []).forEach(j => {
          const y = (j / GW) | 0;
          if (y < y0) y0 = y; if (y > y1) y1 = y;
          area++; if (cls[j] === 'red') red++; vs += hsvs[j] ? hsvs[j][2] : 0; ss2 += hsvs[j] ? hsvs[j][1] : 0; hs2 += hsvs[j] ? hsvs[j][0] : 0;
        }));
        const hN = (y1 + 1 - y0) / GH;
        const cat = (y0 / GH) < 0.3 && (y1 / GH) < 0.3 ? 'fl' : (hN >= 0.42 ? 'bg' : (hN < 0.22 && (y1 + 1) / GH >= floor / GH - 0.08 ? 'fg' : 'mg'));
        return { xs, y0, y1, area, red, vs, ss: ss2, hs: hs2, cat };
      };
      const parts = segs.filter(sg => sg.xs.length >= 2).map(sg => agg(sg.xs));
      const merged = [];
      const stemLike = (a) => a.cat === 'bg' || (a.cat === 'mg' && (a.y1 + 1 - a.y0) / GH >= 0.25);
      parts.forEach(pt => {
        const last = merged[merged.length - 1];
        const near = last && pt.xs[0] - last.xs[last.xs.length - 1] <= 3;
        if (near && (last.cat === pt.cat || ((last.cat === 'bg' || pt.cat === 'bg') && stemLike(last) && stemLike(pt)))) {
          const m2 = agg(last.xs.concat(pt.xs));
          if (last.cat === 'bg' || pt.cat === 'bg') m2.cat = 'bg';
          merged[merged.length - 1] = m2;
        } else merged.push(pt);
      });
      // one wide stand of plants is rarely one species: cut it where the leaves change colour (red / lime / dark green) or the canopy steps up or down,
      // so the layout gets tall plants where the photo has them, red ones where it is red, and so on
      const cut = [];
      merged.forEach(pt => {
        const W8 = Math.max(5, Math.round(GW * 0.07)); if (pt.xs.length < W8 * 2 || pt.cat === 'fl') { cut.push(pt); return; }
        const chunks = []; for (let k9 = 0; k9 < pt.xs.length; k9 += W8) chunks.push(pt.xs.slice(k9, k9 + W8));
        if (chunks.length > 1 && chunks[chunks.length - 1].length < W8 / 2) chunks[chunks.length - 2] = chunks[chunks.length - 2].concat(chunks.pop());
        const sig = (a) => { if (!a.area) return 'x'; const r = a.red / a.area, v = a.vs / a.area, h = a.hs / a.area; return (r > 0.3 ? 'R' : r > 0.1 ? 'r' : (h < 88 && v > 0.5 ? 'L' : v < 0.34 ? 'D' : 'G')) + Math.round((a.y0 / GH) / 0.17) + (a.cat === 'fg' ? 'f' : ''); };
        let run = null; chunks.forEach(xs => { const a = agg(xs), s9 = sig(a); if (run && run.s === s9) run.xs = run.xs.concat(xs); else { if (run) cut.push(agg(run.xs)); run = { s: s9, xs }; } }); if (run) cut.push(agg(run.xs));
      });
      cut.forEach(pt => {
        if (pt.area < GW * GH * 0.0012) return;
        {
          const hN2 = (pt.y1 + 1 - pt.y0) / GH, top2 = pt.y0 / GH, bot2 = (pt.y1 + 1) / GH;
          const fill2 = pt.area / ((pt.xs[pt.xs.length - 1] - pt.xs[0] + 1) * (pt.y1 - pt.y0 + 1));
          const floating = top2 < 0.3 && bot2 < 0.3;
          // long sparse leaves hanging in mid-water belong to a plant rooted elsewhere (e.g. arching vallisneria)
          if (!floating && bot2 < floor / GH - 0.1 && fill2 < 0.3 && hN2 > 0.25) return;
        }
        const sx0 = pt.xs[0], sx1 = pt.xs[pt.xs.length - 1];
        const seg = { g: 'plant', x0: sx0 / GW, x1: (sx1 + 1) / GW, y0: pt.y0 / GH, y1: (pt.y1 + 1) / GH, area: pt.area / (GW * GH),
          fill: pt.area / ((sx1 - sx0 + 1) * (pt.y1 - pt.y0 + 1)), red: pt.red / pt.area, v: pt.vs / pt.area, s: pt.ss / pt.area, h: pt.hs / pt.area };
        // a compact, low, wide green lump sitting on the floor is a moss-covered stone, not a plant
        const sh = seg.y1 - seg.y0, sw = seg.x1 - seg.x0;
        if (seg.fill >= 0.5 && sh >= 0.1 && sh <= 0.4 && sw >= sh * 1.1 && seg.y1 >= floor / GH - 0.06 && seg.red < 0.15) { seg.g = 'stone'; seg.moss = true; }
        split.push(seg);
      });
    });
    comps.length = 0;
    split.forEach(c => comps.push(c));
    const floorN = floor / GH;
    const dims = getTankDims();
    const bestSize = (id, wantHcm, wantWcm) => {
      let best = 'M', err = Infinity;
      ['S', 'M', 'L'].forEach(sz => {
        const cm = getItemCm(id, sz);
        const e = wantHcm != null ? Math.abs(cm.h - wantHcm) : Math.abs(cm.w - wantWcm);
        if (e < err) { err = e; best = sz; }
      });
      return best;
    };
    const items = [];
    const pushSpread = (kind, id, c, ny, n, size) => {
      for (let k2 = 0; k2 < n; k2++) {
        const nx = c.x0 + (c.x1 - c.x0) * ((k2 + 0.5) / n);
        items.push({ kind, id, size, nx: Math.round(Math.max(0.04, Math.min(0.96, nx)) * 1000) / 1000, ny, box: [c.x0, c.y0, c.x1, c.y1], g: c.g === 'plant' && c.red > 0.3 ? 'red' : c.g });
      }
    };
    comps.sort((a, b) => b.area - a.area).slice(0, 16).forEach(c => {
      const hN = c.y1 - c.y0, wN = c.x1 - c.x0;
      const hCm = hN * dims.h, wCm = wN * dims.w;
      if (c.g === 'plant') {
        const id = choosePlantId(c, hN, wN, wCm, floorN);
        const fl = PLANTS.find(p => p.id === id)?.zone === 'fl';
        const size = fl ? 'M' : bestSize(id, hCm);
        const per = getItemCm(id, size).w;
        const zone = PLANTS.find(p => p.id === id)?.zone;
        const grass = ['pl_vallisneria', 'pl_vallisneria_spiralis', 'pl_crinum', 'pl_sagittaria', 'pl_blyxa', 'pl_dwarf_sag'].includes(id);
        const spacing = grass ? 2.4 : (zone === 'mg' ? 1.6 : (zone === 'fg' ? 1 : 0.9));
        const cap = grass ? 3 : (zone === 'mg' ? 3 : (fl ? 5 : 6));
        const n = Math.max(1, Math.min(cap, Math.round(wCm / Math.max(3, per * spacing))));
        pushSpread('plant', id, c, fl ? 0.12 : 0.88, n, size);
      } else if (c.g === 'wood') {
        const id = c.fill > 0.6 && hN < 0.3 ? 'dw_log' : (c.fill < 0.32 && c.y1 < floorN - 0.04 ? 'dw_branch' : (hN / wN > 0.9 ? 'dw_root' : 'dw_branch'));
        pushSpread('hardscape', id, c, 0.85, 1, bestSize(id, null, wCm));
      } else {
        const isBrown = c.h > 15 && c.h < 50 && c.s > 0.14;
        const id = c.moss ? (hN / wN < 0.45 ? 'st_river' : 'st_seiryu') : (hN / wN < 0.45 ? 'st_slate' : (c.v < 0.35 ? 'st_unam' : (c.v > 0.72 ? 'st_white' : (isBrown ? 'st_ohko' : 'st_seiryu'))));
        pushSpread('hardscape', id, c, 0.85, 1, bestSize(id, hCm));
      }
    });
    return { items: items.slice(0, 28), floor: floorN, subGuess: tankSub, comps: comps.length };
  }

  // ---- fish estimate: small blobs in open water that stand out from the background ----
  function detectFishInPhoto(floorN, hardBoxes = []) {
    const img = photo.img;
    if (!img) return [];
    const t = photo._tank || { w: 600, h: 360 };
    const FW = 220, FH = Math.max(40, Math.round(FW * t.h / t.w));
    const dr = photoDestRect(t);
    const c = document.createElement('canvas'); c.width = FW; c.height = FH;
    const cx = c.getContext('2d', { willReadFrequently: true });
    cx.imageSmoothingQuality = 'high';
    cx.drawImage(img, dr.x * FW / t.w, dr.y * FH / t.h, dr.w * FW / t.w, dr.h * FH / t.h);
    const d = cx.getImageData(0, 0, FW, FH).data;
    const raw = new Uint8ClampedArray(d);   // white balance turns brown bodies grey-blue, so judge "brown" on the original colours
    normalizePhotoColors(d);
    const bg = learnBackground(d, FW, FH);
    const bgV = bg ? Math.max(bg[0], bg[1], bg[2]) / 255 : 0.25;
    const yMax = Math.min(FH, Math.round(FH * Math.min(0.97, floorN - 0.02)));
    const yMaxLow = Math.min(FH, Math.round(FH * Math.min(0.99, floorN + 0.04)));   // loaches lie on the substrate line
    const cand = new Uint8Array(FW * FH), candB = new Uint8Array(FW * FH), hsv = new Array(FW * FH), brownPx = new Uint8Array(FW * FH), leafPx = new Uint8Array(FW * FH);
    // substrate colour (just below the floor line): brown pixels that match it are sand/soil, not a fish
    let subRGB = null;
    { let n = 0, sr = 0, sg = 0, sb = 0;
      for (let y = Math.round(FH * Math.min(0.98, floorN + 0.04)); y < Math.min(FH, Math.round(FH * Math.min(1, floorN + 0.1))); y++)
        for (let x = 0; x < FW; x += 2) { const p = (y * FW + x) * 4; sr += raw[p]; sg += raw[p + 1]; sb += raw[p + 2]; n++; }
      if (n) subRGB = [sr / n, sg / n, sb / n]; }
    const isBrown = (q) => q[0] >= 15 && q[0] <= 48 && q[1] >= 0.3 && q[1] <= 0.75 && q[2] >= 0.22 && q[2] <= 0.68;
    // local surroundings (box mean, radius ~6 cells) so light beams and gradients don't count as fish
    const IW = FW + 1, ir = new Float64Array(IW * (FH + 1)), ig = new Float64Array(IW * (FH + 1)), ib = new Float64Array(IW * (FH + 1));
    for (let y = 0; y < FH; y++) {
      let sr = 0, sg = 0, sb = 0;
      for (let x = 0; x < FW; x++) {
        const p = (y * FW + x) * 4;
        sr += d[p]; sg += d[p + 1]; sb += d[p + 2];
        const q = (y + 1) * IW + x + 1;
        ir[q] = ir[q - IW] + sr; ig[q] = ig[q - IW] + sg; ib[q] = ib[q - IW] + sb;
      }
    }
    const R = 9;
    const localMean = (x, y) => {
      const xa = Math.max(0, x - R), xb = Math.min(FW, x + R + 1), ya = Math.max(0, y - R), yb = Math.min(FH, y + R + 1);
      const n = (xb - xa) * (yb - ya);
      const box = (A) => (A[yb * IW + xb] - A[ya * IW + xb] - A[yb * IW + xa] + A[ya * IW + xa]) / n;
      return [box(ir), box(ig), box(ib)];
    };
    for (let y = Math.round(FH * 0.05); y < yMaxLow; y++) for (let x = 0; x < FW; x++) {
      const i = y * FW + x, p = i * 4;
      if (d[p + 3] < 128) continue;
      const hv = rgbToHsv(d[p], d[p + 1], d[p + 2]);
      hsv[i] = hv;
      const cl = classifyPx(d[p], d[p + 1], d[p + 2]);
      if (cl === 'plant') leafPx[i] = 1; else if (cl === 'red') leafPx[i] = 2;
      // leaves are excluded, but pale bright bodies lit by yellow-green light can read as "plant"
      if (cl === 'plant' && !(hv[2] > 0.6 && hv[1] < 0.45)) continue;
      const dist = bg ? Math.hypot(d[p] - bg[0], d[p + 1] - bg[1], d[p + 2] - bg[2]) : 999;
      const lm = localMean(x, y);
      const lmV = Math.max(lm[0], lm[1], lm[2]) / 255;
      const dLocal = Math.hypot(d[p] - lm[0], d[p + 1] - lm[1], d[p + 2] - lm[2]);
      const bright = hv[2] > 0.35 && hv[2] - lmV > 0.12;
      const vivid = hv[1] > 0.45 && hv[2] > 0.3 && (cl === 'red' || (hv[0] >= 170 && hv[0] <= 260) || (hv[0] >= 35 && hv[0] < 65)) && dLocal > 32;
      // brown bodies (loaches, gobies, crucian carp) are darker than the water, so test them separately,
      // skipping areas already read as driftwood/stone
      const rawHv = rgbToHsv(raw[p], raw[p + 1], raw[p + 2]);
      if (isBrown(hv) || isBrown(rawHv)) brownPx[i] = 1;
      const earthy = brownPx[i] && dLocal > 26 && !(subRGB && Math.hypot(raw[p] - subRGB[0], raw[p + 1] - subRGB[1], raw[p + 2] - subRGB[2]) < 30)
        && !hardBoxes.some(bx => bx && x / FW >= bx[0] && x / FW <= bx[2] && y / FH >= bx[1] && y / FH <= bx[3]);
      if (y < yMax && (bright || vivid) && dist > 40) cand[i] = 1;
      else if (earthy) candB[i] = 1;
    }
    let redShare = 0; for (let i = 0; i < FW * FH; i++) if (leafPx[i] === 2) redShare++; redShare /= FW * FH;   // a tank full of red leaves or red wood: red specks need clear water around them to count
    const dims = getTankDims();
    const seen = new Uint8Array(FW * FH);
    const blobs = [];
    for (let i = 0; i < FW * FH; i++) {
      if (!cand[i] || seen[i]) continue;
      const st = [i]; seen[i] = 1;
      let x0 = FW, x1 = 0, y0 = FH, y1 = 0, n = 0, white = 0, blue = 0, red = 0, orange = 0, yellow = 0, grey = 0;
      while (st.length) {
        const j = st.pop(), x = j % FW, y = (j / FW) | 0;
        n++;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        const [h, s, v] = hsv[j];
        if (s < 0.28 && v > 0.55) white++;
        else if (s < 0.28 && v > 0.3) grey++;
        else if (h >= 175 && h <= 255 && s > 0.35) blue++;
        else if ((h <= 20 || h >= 335) && s > 0.45) red++;
        else if (h > 20 && h <= 40 && s > 0.45) orange++;
        else if (h > 40 && h < 65 && s > 0.4) yellow++;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -3; dx <= 3; dx++) {   // bridge small gaps (fins, stripe and tail of one fish)
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || xx >= FW || yy < 0 || yy >= FH) continue;
          const q = yy * FW + xx;
          if (cand[q] && !seen[q]) { seen[q] = 1; st.push(q); }
        }
      }
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
      if (n < 3 || n > FW * FH * 0.02 || bw > FW * 0.22 || bh > FH * 0.3) continue;
      const wCm = bw / FW * dims.w, hCm = bh / FH * dims.h, lenCm = Math.max(wCm, hCm);
      const f = (k) => k / n;
      const tall = hCm / Math.max(0.5, wCm);
      // pipes / heaters (long vertical) and very flat streaks (glare, leaf edges) are not fish
      if (tall > 2.6 || tall < 0.22) continue;
      // tiny round white dots are bubbles
      if (n < 7 && f(white) > 0.6 && Math.abs(bw - bh) <= 1) continue;
      const pale = f(white) + f(yellow) * 0.6;
      const cyN = (y0 + bh / 2) / FH;
      // what lies around it: a glint on a leaf sits in the middle of leaves, a fish mostly has water around it
      { const m = Math.max(3, Math.round(Math.max(bw, bh) * 0.6)); let tot = 0, green = 0, redL = 0, busy = 0;
        for (let yy = Math.max(0, y0 - m); yy <= Math.min(FH - 1, y1 + m); yy++) for (let xx = Math.max(0, x0 - m); xx <= Math.min(FW - 1, x1 + m); xx++) {
          if (xx >= x0 && xx <= x1 && yy >= y0 && yy <= y1) continue; tot++; const lf = leafPx[yy * FW + xx]; if (lf === 1) green++; else if (lf === 2) redL++; if (cand[yy * FW + xx]) busy++; }
        const leafy = tot ? (green + redL) / tot : 0, colourful = f(blue) >= 0.15 || f(red) + f(orange) >= 0.4;
        if (leafy > (colourful ? 0.62 : 0.3)) continue;                       // pale or yellow speck among leaves: a lit leaf
        if (redShare > 0.08 && f(red) + f(orange) >= 0.3 && f(blue) < 0.1 && (leafy > 0.15 || busy / tot > 0.06)) continue;
        if (tot && busy / tot > 0.22 && f(blue) < 0.15) continue;             // more of the same all around it: gravel, bark or a patterned backdrop, not one fish
        if (tot && redL / tot > 0.1 && f(red) + f(orange) >= 0.3 && f(blue) < 0.1) continue;   // red speck beside red leaves: a leaf tip
      }
      // the bright band at the water surface / light reflection is not a fish
      if (cyN < 0.15 && tall < 0.45) continue;
      let id = null;
      if (f(blue) >= 0.15 && f(red) >= 0.12) id = f(red) >= 0.35 ? 'tr_cardinal' : 'tr_neon';
      else if (f(blue) >= 0.4 && f(red) >= 0.04 && tall < 0.6) id = 'tr_neon';           // slim blue fish with a red tail
      else if (f(white) >= 0.45 && cyN > floorN - 0.14 && tall < 0.7) id = 'tr_cory_panda'; // pale fish on the bottom
      else if (pale >= 0.4 && tall >= 0.75 && lenCm >= 3.5) id = 'tr_angelfish';   // tall, flat, pale body with long fins
      else if (f(white) + f(grey) + f(red) + f(orange) >= 0.55 && tall >= 0.4 && tall < 0.75 && lenCm >= 4 && lenCm < 11)
        id = lenCm < 7 ? 'kr_rosy_bitterling' : 'kr_lanceolate_bitterling';                 // deep, flat silvery body (bitterlings)
      else if (f(white) + f(grey) >= 0.55 && tall < 0.45 && lenCm >= 4.5)                      // slim silver Korean minnows
        id = lenCm < 6 ? 'kr_dwarf_minnow' : (lenCm < 9.5 ? 'kr_slender_gudgeon' : 'kr_pale_chub');
      else if (f(white) >= 0.45) id = lenCm < 5 ? 'tr_white_cloud' : 'kr_pale_chub';
      else if (f(red) >= 0.4) id = lenCm < 6 ? 'tr_cherry_barb' : 'tr_swordtail';
      else if (f(orange) >= 0.35) id = lenCm < 3.5 ? 'tr_ember' : (lenCm < 9 ? 'tr_platy' : 'tr_goldfish');
      else if (f(yellow) >= 0.35) id = lenCm < 6 ? 'tr_lemon_tetra' : 'tr_honey_gourami';
      else if (f(blue) >= 0.35 && n >= 8 && tall >= 0.25 && tall < 0.7) id = lenCm < 4 ? 'tr_green_neon' : 'tr_dwarf_gourami';
      if (!id || !SPECIES.find(sp => sp.id === id)) continue;
      blobs.push({ id, n, x: (x0 + bw / 2) / FW, y: (y0 + bh / 2) / FH });
    }
    // second pass: brown bodies only (kept apart so they don't merge with bright blobs, sand edges or wood)
    for (let i = 0; i < FW * FH; i++) {
      if (!candB[i] || seen[i]) continue;
      const st = [i]; seen[i] = 1;
      let x0 = FW, x1 = 0, y0 = FH, y1 = 0, n = 0;
      while (st.length) {
        const j = st.pop(), x = j % FW, y = (j / FW) | 0;
        n++;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -2; dx <= 2; dx++) {
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || xx >= FW || yy < 0 || yy >= FH) continue;
          const q = yy * FW + xx;
          if (candB[q] && !seen[q]) { seen[q] = 1; st.push(q); }
        }
      }
      const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
      const wCm = bw / FW * dims.w, hCm = bh / FH * dims.h, cyN = (y0 + bh / 2) / FH;
      // loaches resting side by side on the bottom merge into one long, thin strip: split it by a typical body length
      const pieces = cyN > floorN - 0.2 && hCm < 3.2 && wCm > 14 ? Math.min(8, Math.round(wCm / 9)) : 1;
      if (n < 5 || bw / pieces > FW * 0.2 || bh > FH * 0.25 || n / (bw * bh) < 0.35) continue;   // thin twigs and big wood areas are not fish
      // the visible edge of a bigger brown object (rock, wood, leaf litter) has more brown right above it; a fish has water there
      { let above = 0, tot = 0;
        for (let yy = Math.max(0, y0 - 3); yy < y0; yy++) for (let xx = x0; xx <= x1; xx++) { tot++; if (brownPx[yy * FW + xx]) above++; }
        if (tot && above / tot > 0.4) continue; }
      const lenCm = Math.max(wCm / pieces, hCm);
      const tall = hCm / Math.max(0.5, wCm / pieces);
      let id = null;
      if (cyN > floorN - 0.2 && tall >= 0.08 && tall < 0.32 && lenCm >= 4 && lenCm < 20)          // brown, slim, on the bottom
        id = lenCm < 7 ? 'kr_eight_barbel_loach' : (lenCm < 12 ? 'kr_spined_loach' : 'kr_loach');
      else if (tall >= 0.35 && tall < 0.75 && lenCm >= 7 && lenCm < 25 && n >= 12) id = 'kr_crucian';
      if (!id || !SPECIES.find(sp => sp.id === id)) continue;
      for (let k = 0; k < pieces; k++) blobs.push({ id, n: n / pieces, x: (x0 + bw * (k + 0.5) / pieces) / FW, y: (y0 + bh / 2) / FH });
    }
    // fish swimming close together merge into one blob: estimate how many by size vs. a typical single fish
    const groups = {};
    blobs.slice(0, 80).forEach(b => { (groups[b.id] = groups[b.id] || { id: b.id, count: 0, pts: [], ns: [] }); groups[b.id].ns.push(b.n); groups[b.id].pts.push([b.x, b.y]); });
    Object.values(groups).forEach(g => {
      const sorted = [...g.ns].sort((a, b) => a - b);
      const typical = sorted[Math.floor(sorted.length * 0.35)] || sorted[0];
      g.count = g.ns.reduce((a, n) => a + Math.max(1, Math.min(6, Math.round(n / Math.max(3, typical)))), 0);
      delete g.ns;
    });
    return Object.values(groups).map(g => ({ ...g, count: Math.min(30, g.count) })).sort((a, b) => b.count - a.count);
  }

  // pick the closest catalogue plant from colour (hue/brightness/red share), density (fill) and shape
  function choosePlantId(c, hN, wN, wCm, floorN) {
    const hue = c.h || 100, v = c.v || 0.4, fill = c.fill || 0.4, red = c.red || 0;
    const lime = hue < 88 && v > 0.5;
    const grassy = fill < 0.3 || wN / Math.max(0.01, hN) < 0.22;
    // floating: near the surface
    if (c.y1 < 0.3 && hN < 0.2) {
      if (red > 0.2) return 'pl_redroot';
      if (c.area < 0.004) return 'pl_duckweed';
      return (c.s || 0.4) > 0.5 ? 'pl_salvinia' : 'pl_frogbit';
    }
    // foreground: low, on the floor
    if (c.y1 >= floorN - 0.08 && hN < 0.22) {
      if (grassy) return hN > 0.12 ? 'pl_dwarf_sag' : 'pl_hairgrass';
      if (fill > 0.55) return lime ? 'pl_riccia' : (v > 0.5 ? 'pl_monte' : 'pl_marsilea');
      return lime ? 'pl_cuba' : 'pl_staurogyne';
    }
    // background: tall
    if (hN >= 0.42) {
      if (red > 0.45) return wN > 0.12 ? 'pl_ludwigia' : 'pl_rotala_wallichii';
      if (red > 0.2) return v > 0.55 ? 'pl_rotala_rotundifolia' : 'pl_rotala';
      if (red > 0.08) return 'pl_ludwigia_repens';
      if (grassy) return hN > 0.75 ? 'pl_crinum' : (v < 0.35 ? 'pl_vallisneria_spiralis' : 'pl_vallisneria');
      if (fill >= 0.5 && wN / hN > 0.55) return wCm > 18 ? 'pl_sword' : 'pl_water_wisteria';
      if (v < 0.32) return 'pl_hydrilla';
      if (lime) return fill < 0.42 ? 'pl_limnophila' : 'pl_pearlweed';
      if (fill < 0.4) return hue > 120 ? 'pl_cabomba' : 'pl_myriophyllum';
      return fill > 0.55 ? 'pl_bacopa' : 'pl_hygrophila';
    }
    // midground
    if (red > 0.4) return 'pl_alternanthera';
    if (red > 0.25) return 'pl_crypto';
    if (grassy) return fill < 0.2 ? 'pl_blyxa' : 'pl_sagittaria';
    if (fill >= 0.45 && v < 0.38) return wCm > 12 ? 'pl_anubias_barteri' : 'pl_anubias';
    if (fill >= 0.45 && v >= 0.38) return lime ? 'pl_pearlweed' : 'pl_crypto_green';
    return v < 0.42 ? 'pl_javafern' : 'pl_bolbitis';
  }

  // small pictures of each species / plant / hardscape, cached so the overlay can draw them every frame
  const OV_ICON = new Map();
  function overlayIcon(kind, id) {
    const key = kind + ':' + id;
    if (OV_ICON.has(key)) return OV_ICON.get(key);
    const c = document.createElement('canvas');
    c.width = 96; c.height = 72;
    const g = c.getContext('2d');
    g.translate(48, 36);
    try {
      if (kind === 'fish') { const sp = SPECIES.find(s => s.id === id); if (sp) drawFishIllustration(g, sp, 96 * 0.86, 72 * 0.86); }
      else if (kind === 'plant') drawPlantIllustration(g, id, 96 * 0.8, 72 * 0.84);
      else drawHardscapeIllustration(g, id, 96 * 0.8, 72 * 0.8);
    } catch (_) {}
    OV_ICON.set(key, c);
    return c;
  }

  function drawProposalOverlay(ctx, tank) {
    const pr = photo.proposal;
    if (!pr || !photo.showProposal || !photo.visible) return;
    const z = state.zoom || 1;
    ctx.save();
    ctx.beginPath(); ctx.rect(tank.x, tank.y, tank.w, tank.h); ctx.clip();
    ctx.lineWidth = 1.6 / z;
    ctx.font = `700 ${10 / z}px system-ui, sans-serif`;
    const LH = 14 / z, IW = 17 / z, PAD = 3 / z;
    const placed = [{ x: tank.x, y: tank.y, w: tank.w * 0.62, h: 22 / z }];   // keep the tank-size caption readable
    // label = [icon][text] in a dark pill; nudged down/up so labels never sit on top of each other
    const label = (kind, id, text, x, y, color) => {
      const w = IW + ctx.measureText(text).width + PAD * 3;
      x = Math.max(tank.x, Math.min(tank.x + tank.w - w, x));
      y = Math.max(tank.y, Math.min(tank.y + tank.h - LH, y));
      const hit = (yy) => placed.some(r => x < r.x + r.w && x + w > r.x && yy < r.y + r.h && yy + LH > r.y);
      let yy = y;
      for (let k = 1; k < 12 && hit(yy); k++) yy = y + Math.ceil(k / 2) * (LH + 1 / z) * (k % 2 ? 1 : -1);
      yy = Math.max(tank.y, Math.min(tank.y + tank.h - LH, yy));
      placed.push({ x, y: yy, w, h: LH });
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.84)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(x, yy, w, LH, 4 / z); else ctx.rect(x, yy, w, LH);
      ctx.fill();
      ctx.drawImage(overlayIcon(kind, id), x + PAD * 0.6, yy + 0.8 / z, IW, LH - 1.6 / z);
      ctx.fillStyle = color;
      ctx.fillText(text, x + IW + PAD * 1.6, yy + LH * 0.74);
      return yy;
    };
    const done = new Set();
    ctx.setLineDash([5 / z, 4 / z]);
    pr.items.forEach((it, i) => {
      if (!pr.on[i]) return;
      const key = it.box.join(',');
      if (done.has(key)) return;
      done.add(key);
      const [x0, y0, x1, y1] = it.box;
      const X = tank.x + x0 * tank.w, Y = tank.y + y0 * tank.h, W = (x1 - x0) * tank.w, H = (y1 - y0) * tank.h;
      ctx.strokeStyle = PA_CLR[it.g] || '#fff';
      ctx.setLineDash([5 / z, 4 / z]);
      ctx.strokeRect(X, Y, W, H);
    });
    done.clear();
    pr.items.forEach((it, i) => {
      if (!pr.on[i]) return;
      const key = it.box.join(',');
      if (done.has(key)) return;
      done.add(key);
      const [x0, y0] = it.box;
      const def = it.kind === 'plant' ? PLANTS.find(p => p.id === it.id) : HARDSCAPES.find(p => p.id === it.id);
      const n = pr.items.filter((o, j) => pr.on[j] && o.box.join(',') === key).length;
      const text = `${loc(def?.name).split(' (')[0].split('（')[0]}${n > 1 ? ' ×' + n : ''}`;
      label(it.kind, it.id, text, tank.x + x0 * tank.w, tank.y + y0 * tank.h - LH - 1 / z, PA_CLR[it.g] || '#fff');
    });
    (pr.fish || []).forEach((f, gi) => {
      if (!pr.fishOn || !pr.fishOn[gi]) return;
      ctx.setLineDash([]);
      ctx.strokeStyle = '#38bdf8';
      f.pts.forEach(([fx, fy]) => { ctx.beginPath(); ctx.arc(tank.x + fx * tank.w, tank.y + fy * tank.h, 5 / z, 0, Math.PI * 2); ctx.stroke(); });
      const [lx, ly] = f.pts[0];
      const sp = SPECIES.find(x => x.id === f.id);
      const text = `${loc(sp?.name).split(' (')[0].split('（')[0]} ×${f.count}`;
      label('fish', f.id, text, tank.x + lx * tank.w + 7 / z, tank.y + ly * tank.h - LH / 2, '#7dd3fc');
    });
    if (pr.floor < 0.995) {
      ctx.strokeStyle = PA_CLR.floor;
      ctx.setLineDash([2 / z, 3 / z]);
      const fy = tank.y + pr.floor * tank.h;
      ctx.beginPath(); ctx.moveTo(tank.x, fy); ctx.lineTo(tank.x + tank.w, fy); ctx.stroke();
    }
    ctx.restore();
  }

  function renderProposalHTML() {
    const pr = photo.proposal;
    if (!pr) return '';
    if (!pr.items.length && !(pr.fish && pr.fish.length)) {
      return `<div class="pa-box"><b>🤖 ${L('자동 배치 분석', 'Auto layout', '自動レイアウト')}</b>
        <div class="pa-empty">${L('사진에서 수초·유목·돌을 찾지 못했어요. 📐 자동 맞춤이나 확대·위치를 조절해 사진 속 수조를 화면 수조에 맞춘 뒤 다시 시도해 보세요.', 'No plants, wood or stones found. Align the photo with 📐 Auto-fit or the sliders and try again.', '水草・流木・石が見つかりませんでした。📐 自動フィットやスライダーで写真の水槽を合わせてから再試行してください。')}</div>
        <div class="pa-actions"><button type="button" class="btn btn-sm" data-photo-act="pa-cancel">${L('닫기', 'Close', '閉じる')}</button></div></div>`;
    }
    // group identical items for a compact list
    const groups = [];
    pr.items.forEach((it, i) => {
      let gObj = groups.find(gg => gg.id === it.id && gg.size === it.size);
      if (!gObj) { gObj = { id: it.id, kind: it.kind, size: it.size, g: it.g, idx: [] }; groups.push(gObj); }
      gObj.idx.push(i);
    });
    const sub = pr.subGuess ? SUBSTRATES.find(s => s.id === pr.subGuess) : null;
    const nOn = pr.on.filter(Boolean).length + (pr.fishOn || []).filter(Boolean).length + (sub && pr.useSub ? 1 : 0);
    const fishChips = (pr.fish || []).map((f, i) => {
      const sp = SPECIES.find(x => x.id === f.id);
      return `<span class="pa-fish"><label class="pa-chip ${pr.fishOn[i] ? 'on' : ''}" style="--pa:#38bdf8"><input type="checkbox" data-pa-fish="${i}" ${pr.fishOn[i] ? 'checked' : ''}><canvas class="pa-thumb" width="102" height="81" data-thumb-kind="fish" data-thumb-id="${f.id}"></canvas>${loc(sp?.name).split(' (')[0].split('（')[0]} <small>×${f.count}</small></label><button type="button" class="pa-cnt" data-photo-act="fish-dec:${i}" aria-label="-1">−</button><button type="button" class="pa-cnt" data-photo-act="fish-inc:${i}" aria-label="+1">+</button></span>`;
    }).join('');
    return `<div class="pa-box">
      <div class="pa-head"><b>🤖 ${L('자동 배치 제안', 'Suggested layout', '自動レイアウト提案')}</b><span>${L(`${nOn}개 선택`, `${nOn} selected`, `${nOn}個選択`)}</span></div>
      <div class="pa-list">
        ${groups.map(gg => {
          const def = gg.kind === 'plant' ? PLANTS.find(p => p.id === gg.id) : HARDSCAPES.find(p => p.id === gg.id);
          const on = gg.idx.some(i => pr.on[i]);
          return `<label class="pa-chip ${on ? 'on' : ''}" style="--pa:${PA_CLR[gg.g]}"><input type="checkbox" data-pa-group="${gg.idx.join(',')}" ${on ? 'checked' : ''}><canvas class="pa-thumb" width="102" height="81" data-thumb-kind="${gg.kind}" data-thumb-id="${gg.id}"></canvas>${loc(def?.name).split(' (')[0].split('（')[0]} <small>${gg.size}${gg.idx.length > 1 ? ' ×' + gg.idx.length : ''}</small></label>`;
        }).join('')}
        ${fishChips}
        ${sub ? `<label class="pa-chip ${pr.useSub ? 'on' : ''}" style="--pa:${PA_CLR.floor}"><input type="checkbox" data-pa-sub="1" ${pr.useSub ? 'checked' : ''}><canvas class="pa-thumb sub" width="120" height="70" data-swatch-id="${sub.id}"></canvas>${loc(sub.name).split(' (')[0]}</label>` : ''}
      </div>
      <div class="pa-note">${L('※ 사진 색·모양으로 추정한 결과예요. 수초·물고기 종류는 비슷한 것으로 대신하고, 물고기 수는 겹치거나 가려지면 달라질 수 있어요. 적용 후 드래그·크기·회전으로 다듬으세요.', '※ Estimated from colour and shape. Plant and fish species are approximations; fish counts can be off when fish overlap or hide. Fine-tune after applying.', '※ 色と形から推定した結果です。水草・魚の種類は近いもので代用し、魚の数は重なりや隠れで変わることがあります。適用後に調整してください。')}</div>
      <div class="pa-actions">
        <button type="button" class="btn btn-teal btn-sm" data-photo-act="pa-replace" ${nOn ? '' : 'disabled'}>${(pr.fish || []).some((_, i) => pr.fishOn && pr.fishOn[i]) ? L('기존 배치·생물 바꾸기', 'Replace layout & fish', '配置・生体を置き換える') : L('기존 배치 바꾸기', 'Replace layout', '置き換える')}</button>
        <button type="button" class="btn btn-sm" data-photo-act="pa-add" ${nOn ? '' : 'disabled'}>${L('기존에 추가', 'Add to layout', '追加する')}</button>
        <button type="button" class="btn btn-sm" data-photo-act="pa-cancel">${L('취소', 'Cancel', 'キャンセル')}</button>
      </div>
    </div>`;
  }

  function runPhotoAnalysis() {
    const pr = analyzePhotoLayout();
    if (!pr) return;
    pr.on = pr.items.map(() => true);
    try { pr.fish = detectFishInPhoto(pr.floor, pr.items.filter(it => it.kind === 'hardscape').map(it => it.box)); } catch (_) { pr.fish = []; }
    pr.fishOn = pr.fish.map(() => true);
    if (pr.subGuess && photo.analysis) photo.analysis.subGuess = pr.subGuess;   // the closer look counts: never two different floors suggested at once
    pr.useSub = !!pr.subGuess && pr.subGuess !== state.substrateId;
    photo.proposal = pr;
    photo.showProposal = true;
    renderPhotoBar();
    renderProposalSheet();
    if (pr.items.length || pr.fish.length) {
      const cnt = (g) => pr.items.filter(i => (g === 'plant' ? i.kind === 'plant' : i.g === g)).length;
      const fishN = pr.fish.reduce((a, f) => a + f.count, 0);
      showToast(L(`🤖 수초 ${cnt('plant')} · 유목 ${cnt('wood')} · 돌 ${cnt('stone')} · 물고기 약 ${fishN}마리\n아래에서 확인 후 적용하세요`,
                  `🤖 ${cnt('plant')} plants · ${cnt('wood')} wood · ${cnt('stone')} stones · ~${fishN} fish\nReview below, then apply`,
                  `🤖 水草${cnt('plant')}・流木${cnt('wood')}・石${cnt('stone')}・魚 約${fishN}匹\n下で確認して適用してください`), 'ok');
      document.getElementById('toast')?.classList.add('at-top');   // the buttons of the sheet below stay free
    }
  }

  function applyPhotoProposal(replace) {
    const pr = photo.proposal;
    if (!pr) return;
    SJ.historyCheckpoint?.();
    const picked = pr.items.filter((_, i) => pr.on[i]);
    if (replace && picked.length) {
      state.hardscapeItems = [];
      state.plantItems = [];
      state.plantCounts = {};
    }
    picked.forEach(it => {
      if (it.kind === 'plant') {
        state.plantItems.push({ uid: nextUid('pl'), id: it.id, size: it.size, nx: it.nx, ny: it.ny });
        state.plantCounts[it.id] = (state.plantCounts[it.id] || 0) + 1;
      } else {
        state.hardscapeItems.push({ uid: nextUid('hs'), id: it.id, size: it.size, nx: it.nx, ny: it.ny });
      }
    });
    if (pr.useSub && pr.subGuess) {
      state.substrateId = pr.subGuess;
      if (pr.subGuess !== 'bare' && !(state.substrateDepthCm > 0)) state.substrateDepthCm = 4;
    }
    const fishPicked = (pr.fish || []).filter((_, i) => pr.fishOn && pr.fishOn[i]);
    if (fishPicked.length) {
      if (replace) { state.stockCounts = {}; state.fishAge = {}; state.fishSex = {}; state.fishBorn = {}; state.fishSick = {}; state.fishPreg = {}; state.selectedFishId = null; state.selectedFishKey = null; }
      fishPicked.forEach(f => { state.stockCounts[f.id] = (state.stockCounts[f.id] || 0) + f.count; });
    }
    state.selectedUid = null;
    endMultiSelect();
    photo.proposal = null;
    photo.showProposal = false;
    photo.opacity = Math.min(photo.opacity, 0.35);   // keep the photo faintly visible for comparison
    SJ.recalcAndRenderAll(true);
    SJ.historyCheckpoint?.();
    renderSelectionBar();
    renderPhotoBar();
    renderProposalSheet();
    const fishN = fishPicked.reduce((a, f) => a + f.count, 0);
    showToast(L(`✅ ${picked.length}개 배치${fishN ? ` · 물고기 ${fishN}마리 입수` : ''} · ↶ 로 되돌릴 수 있어요`, `✅ Placed ${picked.length} items${fishN ? ` · added ${fishN} fish` : ''} · ↶ to undo`, `✅ ${picked.length}個配置${fishN ? `・魚${fishN}匹を追加` : ''} · ↶ で元に戻せます`), 'ok', {
      label: L('되돌리기', 'Undo', '元に戻す'),
      fn: SJ.historyUndoer()
    });
  }

  // white balance (grey-world) + brightness stretch, in place, so warm/dim photos classify like neutral ones
  function normalizePhotoColors(d) {
    let r = 0, g = 0, b = 0, n = 0;
    const lum = [];
    for (let p = 0; p < d.length; p += 4) {
      if (d[p + 3] < 128) continue;
      const mx = Math.max(d[p], d[p + 1], d[p + 2]);
      lum.push(mx);
      if (mx < 20 || mx > 250) continue;
      r += d[p]; g += d[p + 1]; b += d[p + 2]; n++;
    }
    if (!n) return;
    const avg = (r + g + b) / (3 * n);
    // only undo warm / yellow lighting casts; blue-green water is the subject, not a cast
    const warm = (r + g) / 2 > b * 1.3;
    const gr = warm ? Math.min(1.4, Math.max(0.75, avg / (r / n))) : 1, gg = warm ? Math.min(1.4, Math.max(0.75, avg / (g / n))) : 1, gb = warm ? Math.min(1.4, Math.max(0.75, avg / (b / n))) : 1;
    lum.sort((a, c) => a - c);
    const p92 = lum[Math.floor(lum.length * 0.92)] || 255;
    const gain = Math.min(3.5, Math.max(1, 225 / Math.max(1, p92)));
    for (let p = 0; p < d.length; p += 4) {
      d[p] = Math.min(255, d[p] * gr * gain);
      d[p + 1] = Math.min(255, d[p + 1] * gg * gain);
      d[p + 2] = Math.min(255, d[p + 2] * gb * gain);
    }
  }

  // the most common colour in the open upper-middle water area = this photo's "water/background"
  function learnBackground(d, GW, GH) {
    const bins = new Map();
    for (let y = Math.round(GH * 0.12); y < Math.round(GH * 0.55); y++) for (let x = 0; x < GW; x++) {
      const p = (y * GW + x) * 4;
      if (d[p + 3] < 128) continue;
      const key = (d[p] >> 5) * 64 + (d[p + 1] >> 5) * 8 + (d[p + 2] >> 5);
      const e = bins.get(key) || { n: 0, r: 0, g: 0, b: 0 };
      e.n++; e.r += d[p]; e.g += d[p + 1]; e.b += d[p + 2];
      bins.set(key, e);
    }
    let best = null, total = 0;
    bins.forEach(e => { total += e.n; if (!best || e.n > best.n) best = e; });
    if (!best || best.n < total * 0.12) return null;
    const col = [best.r / best.n, best.g / best.n, best.b / best.n];
    const k = classifyPx(col[0], col[1], col[2]);
    if (k === 'plant' || k === 'red') return null;      // a densely planted top band is not background
    return col;
  }

  // best guess of the tank rectangle in the photo (image pixels): colour first, then brightness
  function suggestTankRect(img) {
    const S = 160;
    const k = S / Math.max(img.width, img.height);
    const cw = Math.max(8, Math.round(img.width * k)), ch = Math.max(8, Math.round(img.height * k));
    const c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const cx = c.getContext('2d', { willReadFrequently: true });
    cx.drawImage(img, 0, 0, cw, ch);
    const d = cx.getImageData(0, 0, cw, ch).data;
    const run = (arr, thr) => {
      let best = null, s0 = -1;
      for (let i = 0; i <= arr.length; i++) {
        const on = i < arr.length && arr[i] >= thr;
        if (on && s0 < 0) s0 = i;
        if (!on && s0 >= 0) { if (!best || i - s0 > best[1] - best[0]) best = [s0, i]; s0 = -1; }
      }
      return best;
    };
    const tryMask = (fn, thrR, thrC) => {
      const row = new Float32Array(ch);
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const p = (y * cw + x) * 4; if (fn(d[p], d[p + 1], d[p + 2])) row[y] += 1 / cw; }
      const rr = run(row, thrR);
      if (!rr || rr[1] - rr[0] < ch * 0.18) return null;
      const col = new Float32Array(cw);
      for (let y = rr[0]; y < rr[1]; y++) for (let x = 0; x < cw; x++) { const p = (y * cw + x) * 4; if (fn(d[p], d[p + 1], d[p + 2])) col[x] += 1 / (rr[1] - rr[0]); }
      const cr = run(col, thrC);
      if (!cr || cr[1] - cr[0] < cw * 0.3) return null;
      return { x: cr[0] / k, y: rr[0] / k, w: (cr[1] - cr[0]) / k, h: Math.min(ch - rr[0], (rr[1] - rr[0]) * 1.1) / k };
    };
    // the block of the photo that is most "tank" and least "room": every cell votes for (water, leaves) or against (walls, furniture, floor), dark cells hardly at all,
    // and the rectangle with the best total is taken. Unlike the longest run of coloured rows/columns it is not cut in two by a rock or a dark corner inside the tank.
    const best = (() => {
      const sc = new Float32Array(cw * ch); let pos = 0;
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const p = (y * cw + x) * 4, cl = classifyPx(d[p], d[p + 1], d[p + 2]), hv = rgbToHsv(d[p], d[p + 1], d[p + 2]);
        const leafy = cl === 'water' || cl === 'plant' || cl === 'red' || (hv[0] >= 42 && hv[0] < 60 && hv[1] >= 0.35 && hv[2] >= 0.3);
        sc[y * cw + x] = leafy ? 1 : (cl === 'dark' ? -0.12 : -0.55); if (leafy) pos++; }
      if (pos < cw * ch * 0.05) return null;
      let top = -1e9, rect = null; const col = new Float32Array(cw);
      for (let y0 = 0; y0 < ch; y0++) { col.fill(0);
        for (let y1 = y0; y1 < ch; y1++) { for (let x = 0; x < cw; x++) col[x] += sc[y1 * cw + x];
          let cur = 0, xs = 0; for (let x = 0; x < cw; x++) { if (cur <= 0) { cur = col[x]; xs = x; } else cur += col[x]; if (cur > top) { top = cur; rect = [xs, y0, x + 1, y1 + 1]; } } } }
      if (!rect || rect[2] - rect[0] < cw * 0.25 || rect[3] - rect[1] < ch * 0.15) return null;
      let [x0, y0, x1, y1] = rect;
      // the substrate under the leaves and water is part of the tank: go down while the rows below are still earth-like (not wall-white, not black)
      const maxDown = Math.round((y1 - y0) * 0.22); let down = 0;
      for (let y = y1; y < ch && down < maxDown; y++) { let n = 0; for (let x = x0; x < x1; x++) { const p = (y * cw + x) * 4, hv = rgbToHsv(d[p], d[p + 1], d[p + 2]); if (hv[2] >= 0.1 && hv[2] <= 0.8 && !(hv[1] < 0.06 && hv[2] > 0.7)) n++; } if (n / (x1 - x0) < 0.7) break; down++; }
      y1 += down;
      // nearly the whole photo: it was framed on the tank, so take the edges as they are
      const sx = cw * 0.06, sy = ch * 0.06; if (x0 < sx) x0 = 0; if (cw - x1 < sx) x1 = cw; if (y0 < sy) y0 = 0; if (ch - y1 < sy) y1 = ch;
      return { x: x0 / k, y: y0 / k, w: (x1 - x0) / k, h: (y1 - y0) / k };
    })();
    if (best) return { ...best, src: 'colour' };
    const colour = tryMask((r, g, b) => { const cl = classifyPx(r, g, b); return cl === 'water' || cl === 'plant' || cl === 'red'; }, 0.22, 0.22);
    if (colour) return { ...colour, src: 'colour' };
    const bright = tryMask((r, g, b) => Math.max(r, g, b) > 40, 0.5, 0.45);
    if (bright) return { ...bright, src: 'bright' };
    return { x: img.width * 0.05, y: img.height * 0.1, w: img.width * 0.9, h: img.height * 0.8, src: 'fallback' };
  }

  // ---------- tank-area picker (drag a box over the tank in the photo) ----------
  const crop = { rect: null, drag: null, scale: 1 };
  function openCropModal() {
    if (!photo.img) return;
    crop.rect = photo.crop ? { ...photo.crop } : suggestTankRect(photo.img);
    crop.touched = false;
    document.getElementById('cropModal').classList.add('open');
    document.getElementById('cropTitle').textContent = L('📐 사진에서 수조 영역 지정', '📐 Mark the tank in the photo', '📐 写真の水槽範囲を指定');
    document.getElementById('cropHint').textContent = L('노란 상자를 끌어 사진 속 수조의 물 부분(유리 안쪽, 바닥재 포함)에 맞추세요. 모서리를 끌면 크기가 바뀝니다.', 'Drag the yellow box over the water area of the tank (inside the glass, including the substrate). Drag corners to resize.', '黄色い枠をドラッグして、写真の水槽の水の部分（ガラスの内側・底床を含む）に合わせてください。角をドラッグでサイズ変更。');
    document.getElementById('btnCropAuto').textContent = L('🔍 자동 찾기', '🔍 Auto-detect', '🔍 自動検出');
    document.getElementById('btnCropFull').textContent = L('⬜ 전체', '⬜ Whole photo', '⬜ 全体');
    document.getElementById('btnCropOk').textContent = L('✅ 이 영역으로 맞추기', '✅ Use this area', '✅ この範囲で合わせる');
    document.getElementById('btnCropCancel').textContent = L('취소', 'Cancel', 'キャンセル');
    requestAnimationFrame(drawCropCanvas);
  }
  function closeCropModal() { crop.drag = null; document.getElementById('cropModal').classList.remove('open'); }
  function drawCropCanvas() {
    const cv = document.getElementById('cropCanvas');
    const img = photo.img;
    if (!cv || !img) return;
    const maxW = Math.min(cv.parentElement.clientWidth || 340, 640);
    const sc = Math.min(maxW / img.width, (window.innerHeight * 0.55) / img.height);
    crop.scale = sc;
    const dpr = window.devicePixelRatio || 1;
    cv.style.width = `${img.width * sc}px`; cv.style.height = `${img.height * sc}px`;
    cv.width = Math.round(img.width * sc * dpr); cv.height = Math.round(img.height * sc * dpr);
    const ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.drawImage(img, 0, 0, img.width * sc, img.height * sc);
    const r = crop.rect;
    const X = r.x * sc, Y = r.y * sc, W = r.w * sc, H = r.h * sc;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, 0, img.width * sc, Y);
    ctx.fillRect(0, Y + H, img.width * sc, img.height * sc - Y - H);
    ctx.fillRect(0, Y, X, H);
    ctx.fillRect(X + W, Y, img.width * sc - X - W, H);
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
    ctx.strokeRect(X, Y, W, H); ctx.setLineDash([]);
    ctx.fillStyle = '#fbbf24';
    const cw = img.width * sc, ch = img.height * sc, pad = 7;
    [[X, Y], [X + W, Y], [X, Y + H], [X + W, Y + H]].forEach(([hx, hy]) => {
      const cx = Math.max(pad, Math.min(cw - pad, hx));
      const cy = Math.max(pad, Math.min(ch - pad, hy));
      ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
    });
  }
  function cropPointer(e) {
    const cv = document.getElementById('cropCanvas');
    const b = cv.getBoundingClientRect();
    const pt = e.touches ? e.touches[0] : e;
    return { x: (pt.clientX - b.left) / crop.scale, y: (pt.clientY - b.top) / crop.scale };
  }
  function bindCropEvents() {
    const cv = document.getElementById('cropCanvas');
    const wrap = cv?.closest?.('.crop-wrap') || cv;
    const hitMode = (p, r) => {
      const tol = 24 / crop.scale;
      const corners = [['nw', r.x, r.y], ['ne', r.x + r.w, r.y], ['sw', r.x, r.y + r.h], ['se', r.x + r.w, r.y + r.h]];
      let best = null, bestD = tol;
      for (const [k, cx, cy] of corners) {
        const d = Math.hypot(p.x - cx, p.y - cy);
        if (d < bestD) { bestD = d; best = k; }
      }
      if (best) return best;
      return (p.x > r.x && p.x < r.x + r.w && p.y > r.y && p.y < r.y + r.h) ? 'move' : null;
    };
    const start = (e) => {
      if (!photo.img || !crop.rect || !crop.scale) return;
      const p = cropPointer(e), mode = hitMode(p, crop.rect);
      if (!mode) return;
      crop.drag = { mode, p0: p, r0: { ...crop.rect } };
      if (e.cancelable) e.preventDefault();
    };
    const move = (e) => {
      if (!photo.img || !crop.scale) return;
      if (!crop.drag) {
        if (e.target === cv && crop.rect) {
          const hm = hitMode(cropPointer(e), crop.rect);
          cv.style.cursor = hm === 'nw' || hm === 'se' ? 'nwse-resize' : (hm === 'ne' || hm === 'sw' ? 'nesw-resize' : (hm === 'move' ? 'move' : 'default'));
        }
        return;
      }
      if (e.cancelable) e.preventDefault();
      const p = cropPointer(e), { mode, p0, r0 } = crop.drag, img = photo.img;
      const dx = p.x - p0.x, dy = p.y - p0.y, MIN = Math.min(img.width, img.height) * 0.08;
      let { x, y, w, h } = r0;
      if (mode === 'move') { x = Math.max(0, Math.min(img.width - w, x + dx)); y = Math.max(0, Math.min(img.height - h, y + dy)); }
      else {
        if (mode.includes('w')) { const nx = Math.max(0, Math.min(x + w - MIN, x + dx)); w += x - nx; x = nx; }
        if (mode.includes('e')) w = Math.max(MIN, Math.min(img.width - x, w + dx));
        if (mode.includes('n')) { const ny = Math.max(0, Math.min(y + h - MIN, y + dy)); h += y - ny; y = ny; }
        if (mode.includes('s')) h = Math.max(MIN, Math.min(img.height - y, h + dy));
      }
      crop.rect = { x, y, w, h };
      crop.touched = true;
      drawCropCanvas();
    };
    const end = () => { crop.drag = null; };
    wrap.addEventListener('mousedown', start); window.addEventListener('mousemove', move); window.addEventListener('mouseup', end);
    wrap.addEventListener('touchstart', start, { passive: false }); wrap.addEventListener('touchmove', move, { passive: false }); wrap.addEventListener('touchend', end); wrap.addEventListener('touchcancel', end);
    window.addEventListener('resize', () => { if (document.getElementById('cropModal')?.classList.contains('open')) drawCropCanvas(); });
    document.getElementById('btnCropAuto').addEventListener('click', () => { crop.rect = suggestTankRect(photo.img); crop.touched = false; drawCropCanvas(); });
    document.getElementById('btnCropFull').addEventListener('click', () => { crop.rect = { x: 0, y: 0, w: photo.img.width, h: photo.img.height, src: 'full' }; crop.touched = false; drawCropCanvas(); });
    document.getElementById('btnCropCancel').addEventListener('click', closeCropModal);
    document.querySelector('#cropModal [data-crop-close]')?.addEventListener('click', closeCropModal);
    document.getElementById('btnCropOk').addEventListener('click', () => {
      trackOnce('photo_tank', {});
      photo.crop = { ...crop.rect };
      floorFromCrop();
      photo.zoom = 1; photo.ox = 0; photo.oy = 0;
      photo.proposal = null;
      closeCropModal();
      const sg = inferTankFromCrop();
      photo.sizeSuggest = sg;
      let msg = L('📐 수조 영역을 맞췄어요 · 이제 🤖 사진 분석을 눌러 보세요', '📐 Tank area set · now try 🤖 Analyse photo', '📐 水槽範囲を合わせました · 🤖 写真を分析 を押してください');
      const img = photo.img, cr = crop.rect;
      const coverage = (cr.w * cr.h) / (img.width * img.height);
      // only trust the ratio when the box was adjusted by hand or clearly detected (not the whole frame)
      const trusted = crop.touched || (cr.src === 'colour' && coverage < 0.85);
      if (sg) sg.trusted = trusted;
      if (sg && !trusted) msg = L('📐 수조 영역을 정했어요 · 노란 상자를 수조에 맞추면 어항 크기도 자동으로 맞춰요', '📐 Area set · fit the yellow box to the tank and the tank size is matched too', '📐 範囲を設定しました · 枠を水槽に合わせるとサイズも自動で合わせます');
      if (sg && trusted && sg.ranked[0].err < 0.4) {
        const best = TANK_PRESETS.find(t => t.id === sg.ranked[0].id);
        if (state.tankPresetId !== best.id) applyTankSize(best.id, true);
        msg = L(`📏 사진 비율로 보아 ${loc(best.name)} 로 맞췄어요\n다르면 아래에서 바꾸세요 · 다음: 🤖 사진 분석`, `📏 Looks like ${loc(best.name)} from the photo ratio\nChange it below if needed · next: 🤖 Analyse`, `📏 写真の比率から ${loc(best.name)} に合わせました\n違う場合は下で変更 · 次は 🤖 写真を分析`);
      }
      renderPhotoBar(); renderProposalSheet();
      showToast(msg, 'ok');
    });
  }

  // The marked area is the water area (inside the glass, substrate included). Its width:height ratio
  // (water usually sits ~10% below the rim) points to the closest standard tank.
  function inferTankFromCrop() {
    const c = photo.crop;
    if (!c || !c.h) return null;
    const ratio = (c.w / c.h) * 0.9;
    const ranked = TANK_PRESETS.filter(t => t.id !== 'custom')
      .map(t => ({ id: t.id, w: t.w, d: t.d, h: t.h, r: t.w / t.h, err: Math.abs(Math.log((t.w / t.h) / ratio)) }))
      .sort((a, b) => a.err - b.err);
    return { ratio, ranked };
  }
  function applyTankSize(id, quiet) {
    SJ.historyCheckpoint?.();
    state.tankPresetId = id;
    state.tankGroup = id === 'custom' ? 'custom' : (TANK_PRESETS.find(t => t.id === id)?.group || null);
    if (photo.proposal) { photo.proposal = null; photo.showProposal = false; renderProposalSheet(); }
    SJ.recalcAndRenderAll(true);
    SJ.historyCheckpoint?.();
    renderPhotoBar();
    if (!quiet) { const tp = TANK_PRESETS.find(t => t.id === id); showToast(L(`📏 ${loc(tp.name)} 로 바꿨어요`, `📏 Tank set to ${loc(tp.name)}`, `📏 ${loc(tp.name)} に変更しました`), 'ok'); }
  }
  function renderSizeSuggestHTML() {
    const sg = photo.sizeSuggest;
    if (!sg) return '';
    const top = sg.ranked.slice(0, 3);
    const curW = getTankDims().w;
    return `<div class="sz-box">
      <div class="sz-head">📏 ${L(`사진 비율 가로:세로 ≈ ${sg.ratio.toFixed(1)} : 1`, `Photo ratio W:H ≈ ${sg.ratio.toFixed(1)} : 1`, `写真の比率 横:縦 ≈ ${sg.ratio.toFixed(1)} : 1`)}${sg.trusted ? '' : ` <small>${L('(수조 영역을 맞추면 정확해져요)', '(fit the tank area for accuracy)', '（範囲を合わせると正確になります）')}</small>`}</div>
      <div class="sz-chips">${top.map(t => `<button type="button" class="sz-chip ${state.tankPresetId === t.id ? 'on' : ''}" data-photo-act="size:${t.id}">${t.w}×${t.d}×${t.h}${t === sg.ranked[0] ? ' ★' : ''}</button>`).join('')}</div>
      <div class="sz-custom">
        <span>${L('실제 가로', 'Actual width', '実際の横幅')}</span>
        <input type="number" id="inpPhotoTankW" min="20" max="200" step="1" value="${curW}" inputmode="numeric" aria-label="${L('실제 수조 가로 길이 (cm)', 'Actual tank width (cm)', '実際の水槽横幅 (cm)')}">
        <span>cm${state.lang === 'en' ? ` (≈${Math.round(curW / 2.54)}")` : ''}</span>
        <button type="button" class="btn btn-sm" data-photo-act="size-custom">${L('높이 자동 적용', 'Apply (height auto)', '高さ自動で適用')}</button>
      </div>
      <div class="sz-note">${L('※ 사진만으로는 실제 크기를 알 수 없어 비율이 가장 가까운 규격을 골랐어요. 정확한 가로 길이를 알면 입력하세요.', '※ A photo shows proportions, not real size; the closest standard tank was picked. Enter the real width if you know it.', '※ 写真だけでは実寸は分からないため、比率が最も近い規格を選びました。実際の横幅が分かれば入力してください。')}</div>
    </div>`;
  }

  // proposal lives in a bottom sheet so it is never cut off under the pinned tank
  function renderProposalSheet() {
    const sh = document.getElementById('paSheet');
    if (!sh) return;
    if (!photo.proposal) { sh.hidden = true; sh.innerHTML = ''; return; }
    const wasHidden = sh.hidden;
    const ae = document.activeElement;
    if (wasHidden && ae && !sh.contains(ae)) sh._prevFocus = ae;
    let focusSel = null;
    if (ae && sh.contains(ae)) {
      if (ae.dataset.paGroup != null) focusSel = `[data-pa-group="${ae.dataset.paGroup}"]`;
      else if (ae.dataset.paFish != null) focusSel = `[data-pa-fish="${ae.dataset.paFish}"]`;
      else if (ae.dataset.paSub != null) focusSel = '[data-pa-sub]';
      else if (ae.dataset.photoAct) focusSel = `[data-photo-act="${ae.dataset.photoAct}"]`;
    }
    const prevScroll = sh.scrollTop || 0;
    sh.hidden = false;
    sh.innerHTML = renderProposalHTML();
    sh.scrollTop = prevScroll;
    if (focusSel) sh.querySelector(focusSel)?.focus?.({ preventScroll: true });
    SJ.drawAllThumbnails();
    drawSubstrateSwatches();
  }

  function renderSelectionBar() {
    if (!state.selectedUid || (state._selLastUid && state._selLastUid !== state.selectedUid)) {
      state._selMore = false; state._selLayer = false; state._selNudge = false;
    }
    state._selLastUid = state.selectedUid || null;
    renderSelectionBarBody(); placeSelDock();
    // something picked on the tank while the light, time or preview panel is open: on a phone its dock lay over the panel, so the panel closes
    if (document.body.classList.contains('care-panel') && !document.body.classList.contains('tank-full')) {
      const bar = document.getElementById('selBar'), pn = (SJ.CARE_PANELS || []).map(k => document.getElementById(k)).find(e => e && !e.hidden);
      if (bar && pn && bar.offsetParent && !bar.hidden) { const a = bar.getBoundingClientRect(), z = pn.getBoundingClientRect(); if (Math.min(a.bottom, z.bottom) - Math.max(a.top, z.top) > 4 && Math.min(a.right, z.right) - Math.max(a.left, z.left) > 4) SJ.openCarePanel?.(null); }
    }
  }
  // the card floats over the page: across the tank's column, at the bottom of the screen — or at the top when the tank
  // reaches down that far and the picked thing would sit under the card
  function placeSelDock() {
    const dock = document.getElementById('selDock'), bar = document.getElementById('selBar');
    if (!dock || !bar) return;
    const on = !bar.hidden && bar.parentElement === dock && !state.tankCollapsed;
    document.body.classList.toggle('sel-docked', on);
    if (!on) { dock.classList.remove('top'); return; }
    const vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const br = document.getElementById('pinnedTankBand')?.getBoundingClientRect();
    const w = Math.max(200, Math.min(br && br.width > 0 ? br.width : vw - 16, 720, vw - 16));
    let l = br && br.width > 0 ? br.left + (br.width - w) / 2 : (vw - w) / 2;
    l = Math.max(8, Math.min(l, vw - 8 - w));
    dock.style.setProperty('--sel-l', Math.round(l) + 'px'); dock.style.setProperty('--sel-w', Math.round(w) + 'px');
    const h = bar.offsetHeight || 90; document.body.style.setProperty('--sel-h', h + 'px');
    let top = false;
    const cv = document.getElementById('aquariumCanvas'), r = cv?.getBoundingClientRect();
    const cardTop = vh - h - 10;
    if (r && r.height > 0 && r.bottom > cardTop) {
      const W = cv.offsetWidth, H = cv.offsetHeight, z = state.zoom || 1, pn = SJ.stagePan(W, H), k = r.height / (H || 1);
      const sy = (y) => r.top + (H / 2 + pn.y + (y - H / 2) * z) * k;
      let y0 = null, y1 = null;
      if (state.selectedUid) {
        const b = (state._itemBounds || []).find(x => x.uid === state.selectedUid);
        if (b) { y0 = sy(b.y); y1 = sy(b.y + b.h); }
      }
      if (y1 == null) { y0 = r.top; y1 = r.bottom; }   // a fish swims about: keep the whole tank in view where that helps
      if (y1 > cardTop - 6 && y0 > h + 24) top = true;
    }
    dock.classList.toggle('top', top);
  }
  let _selDockRaf = 0;
  const selDockLater = () => { if (!document.body.classList.contains('sel-docked') || _selDockRaf) return; _selDockRaf = requestAnimationFrame(() => { _selDockRaf = 0; placeSelDock(); }); };
  window.addEventListener('resize', selDockLater); window.addEventListener('scroll', selDockLater, { passive: true });
  function renderSelectionBarBody() {
    const bar = document.getElementById('selBar');
    if (!bar) return;
    const it = state.selectedUid ? findPlacedItem(state.selectedUid) : null;
    if (it) state.selectedFishId = null;
    if (state.selectedFishId && !(state.stockCounts[state.selectedFishId] > 0)) state.selectedFishId = null;
    const fsp = !it && state.selectedFishId ? SPECIES.find(x => x.id === state.selectedFishId) : null;
    bar.parentElement?.classList.toggle('has-sel', !!(it || fsp));
    if (state._multi) {   // ☑ several things picked to move together
      state.groupUids = (state.groupUids || []).filter(u => findPlacedItem(u));
      if (!state.groupUids.length || !state.groupUids.includes(state.selectedUid)) { state._multi = false; state.groupUids = []; }   // emptied, or something else was picked elsewhere
      else {
        const n = state.groupUids.length;
        const firstIt = findPlacedItem(state.selectedUid);
        const sameCnt = firstIt ? [...state.hardscapeItems, ...state.plantItems].filter(x => x.id === firstIt.id).length : 0;
        bar.parentElement?.classList.add('has-sel');
        bar.hidden = false;
        bar.innerHTML = `
          <span class="sel-name sel-multi"><span class="sel-txt"><span class="sel-l1">☑ ${L(`${n}개 선택`, `${n} selected`, `${n}個を選択`)}</span><small class="sel-l2">${L('탭: 추가·빼기 · 끌기: 같이 이동', 'Tap: add / remove · Drag: move together', 'タップ: 追加・解除 · ドラッグ: まとめて移動')}</small></span></span>
          <button type="button" class="sel-btn danger" data-sel-act="mdel" title="${L('선택한 것 모두 삭제', 'Remove all selected', '選択したものをすべて削除')}" aria-label="${L('선택한 것 모두 삭제', 'Remove all selected', '選択したものをすべて削除')}">🗑</button>
          <button type="button" class="sel-btn sel-done" data-sel-act="mdone">✓ ${L('완료', 'Done', '完了')}</button>
          <span class="sel-adv">
            ${sameCnt > 1 ? `<button type="button" class="sel-btn" data-sel-act="msame" title="${L('같은 종류 모두 선택', 'Select all of same kind', '同じ種類をすべて選択')}">✦ ${L(`같은종(${sameCnt})`, `Same(${sameCnt})`, `同種(${sameCnt})`)}</button>` : ''}
            ${SIZE_VARIANTS.map(v => `<button type="button" class="sel-btn" data-sel-msize="${v.id}" title="${L(`선택 항목 모두 ${v.id} 크기로`, `Resize all to ${v.id}`, `選択項目をすべて${v.id}に`)}">${v.id}</button>`).join('')}
            <button type="button" class="sel-btn" data-sel-act="mdup" title="${L('선택 그룹 그대로 복제', 'Duplicate selected group', '選択グループを複製')}">+1 ${L('복제', 'Copy', '複製')}</button>
            <button type="button" class="sel-btn" data-sel-act="mfront" title="${L('모두 맨 앞으로', 'Bring all to front', 'すべて最前面へ')}">⤒ ${L('맨앞', 'Front', '前面')}</button>
            <button type="button" class="sel-btn" data-sel-act="mback" title="${L('모두 맨 뒤로', 'Send all to back', 'すべて最背面へ')}">⤓ ${L('맨뒤', 'Back', '背面')}</button>
          </span>
          ${nudgeRowHTML(null)}`;
        return;
      }
    }
    if (fsp) {
      const n = state.stockCounts[fsp.id] || 0;
      const unit = L('마리', '', '匹');
      if (state.selectedFishKey && !state.selectedFishKey.startsWith(fsp.id + '_') || state.selectedFishKey && Number(state.selectedFishKey.slice(fsp.id.length + 1)) >= n) state.selectedFishKey = null;
      const sc = sexCounts(fsp.id);
      const me = state.selectedFishKey;
      const meAge = me ? state.fishAge?.[me] : null;
      const meTxt = me ? ` · ${L('이 개체', 'this one', 'この個体')} ${sexOf(me) === 'm' ? '♂' : '♀'}${meAge != null ? (meAge < 0 ? L(' 갓 태어난 새끼', ' newborn', ' 生まれたて') : ` ${Math.floor(meAge)}${L('일째', 'd', '日目')}`) : ''}${me in (state.fishBorn || {}) ? ' 🐣' : ''}${(() => { const pr = state.fishPreg?.[me]; if (pr == null) return ''; const r = breedRule(fsp); const left = Math.max(1, gestDays(r) - pr); return r.mode === 'live' ? L(` · 임신 중, 약 ${left}일 후 출산`, ` · pregnant, due in ~${left} d`, ` · 妊娠中、約${left}日後に出産`) : L(` · 포란 중, 약 ${left}일 후 부화`, ` · carrying eggs, hatch in ~${left} d`, ` · 抱卵中、約${left}日後に孵化`); })()}` : '';
      bar.hidden = false;
      bar.innerHTML = `
        <span class="sel-name" title="${loc(fsp.name)}"><canvas class="sel-thumb" width="80" height="60" data-thumb-kind="fish" data-thumb-id="${fsp.id}" ${me ? `data-thumb-key="${me}"` : ''}></canvas><span class="sel-txt"><span class="sel-l1">${me ? (sexOf(me) === 'm' ? '<b class="sx-m">♂</b> ' : '<b class="sx-f">♀</b> ') : ''}${loc(fsp.name)}</span><small class="sel-l2">×${n}${unit} <span class="sx-m">♂${sc.m}</span> <span class="sx-f">♀${sc.f}</span>${sc.fry ? ` · ${L('새끼', 'young', '稚魚')} ${sc.fry}` : ''}${(() => { const ev = (t) => (state.events || []).filter(e => e.type === t && e.id === fsp.id).reduce((a, e) => a + (e.n || 1), 0); const bn = ev('birth'), dd = ev('death'); return (bn ? ` · 🐣${L('태어남', 'born', '誕生')} ${bn}` : '') + (dd ? ` · 🪦${L('죽음', 'died', '死亡')} ${dd}` : ''); })()} · ${(() => { let sum = 0; for (let i = 0; i < n; i++) sum += fishSizeFrac(fsp, fishAgeOf(`${fsp.id}_${i}`)); const cm = Math.round(fsp.sizeCm * sum / Math.max(1, n) * 10) / 10; return cm < fsp.sizeCm - 0.2 ? `${cm}/${fsp.sizeCm}cm` : `${fsp.sizeCm}cm`; })()}${meTxt}</small></span></span>
        <button type="button" class="sel-btn" data-sel-fish="-1" title="${me ? L('이 개체 빼기', 'Remove this one', 'この個体を減らす') : L('1마리 빼기', 'Remove one', '1匹減らす')}">−1</button>
        <button type="button" class="sel-btn sx-m" data-sel-sex="m" title="${L('수컷 1마리 더하기', 'Add a male', 'オスを1匹増やす')}">+♂</button>
        <button type="button" class="sel-btn sx-f" data-sel-sex="f" title="${L('암컷 1마리 더하기', 'Add a female', 'メスを1匹増やす')}">+♀</button>
        <button type="button" class="sel-btn" data-sel-act="info" title="${L('상세', 'Details', '詳細')}" aria-label="${L('상세', 'Details', '詳細')}">ⓘ</button>
        <button type="button" class="sel-btn danger" data-sel-act="delete" title="${L('이 종 모두 빼기', 'Remove all of this species', 'この種をすべて外す')}" aria-label="${L('이 종 모두 빼기', 'Remove all of this species', 'この種をすべて外す')}">🗑</button>
        <button type="button" class="sel-btn" data-sel-act="close" title="${L('선택 해제', 'Deselect', '選択解除')}" aria-label="${L('선택 해제', 'Deselect', '選択解除')}">✕</button>`;
    } else if (!it) {
      state.selectedUid = null;
      bar.hidden = true;
      bar.innerHTML = '';
    } else {
      const kind = placedKind(it);
      const def = kind === 'hardscape' ? HARDSCAPES.find(h => h.id === it.id) : PLANTS.find(p => p.id === it.id);
      const size = it.size || 'M';
      const isSide = SJ.SIDE_IDS?.has(it.id);
      const noRot = isSide || SJ.TOP_IDS?.has(it.id) || it.id === 'tt_cork';
      const moreOpen = !!(state._selMore || state._selLayer || state._selNudge || state._selSwap === it.uid);
      bar.hidden = false;
      bar.innerHTML = `
        <span class="sel-name" title="${loc(def?.name)}"><canvas class="sel-thumb" width="80" height="60" data-thumb-kind="${kind === 'hardscape' ? 'hardscape' : 'plant'}" data-thumb-id="${it.id}"></canvas><span class="sel-txt"><span class="sel-l1">${loc(def?.name)}</span><small class="sel-l2">${size} ${getItemCm(it.id, size).w}×${getItemCm(it.id, size).h}cm${!noRot && it.rot ? ` · ${it.rot}°` : ''}${kind !== 'hardscape' && (it.gr || 1) > 1.02 ? ` · 🌱${Math.round((it.gr || 1) * 100)}%` : ''}</small></span></span>
        ${SIZE_VARIANTS.map(v => {
          const f = checkItemFit(kind, it.id, v.id);
          return `<button type="button" class="sel-btn ${size === v.id ? 'active' : ''} ${f.level === 'bad' ? 'bad' : ''}" data-sel-size="${v.id}" title="${f.cm.w}×${f.cm.h}cm">${v.id}</button>`;
        }).join('')}
        ${isSide ? '' : `<button type="button" class="sel-btn ${it.flip ? 'active' : ''}" data-sel-act="flip" title="${L('좌우 반전', 'Mirror', '左右反転')}" aria-label="${L('좌우 반전', 'Mirror', '左右反転')}">⇋</button>`}
        <button type="button" class="sel-btn" data-sel-act="dup" title="${L('하나 더 (같은 크기·방향으로 옆에)', 'One more (same size and angle, beside it)', 'もう1つ（同じサイズ・向きで隣に）')}">+1</button>
        ${kind !== 'hardscape' && (it.gr || 1) > 1.05 ? `<button type="button" class="sel-btn" data-sel-act="trim" title="${L('트리밍 (심었을 때 크기로)', 'Trim back to planting size', 'トリミング（植えたときの大きさへ）')}" aria-label="${L('트리밍', 'Trim', 'トリミング')}">✂️</button>` : ''}
        <button type="button" class="sel-btn sel-more-btn ${moreOpen ? 'active' : ''}" data-sel-act="more" aria-expanded="${moreOpen}" title="${L('회전·교체·순서 등 세부 편집', 'More edit options (rotate, swap, layer)', '回転・入替・順序など詳細編集')}">⋯ ${L('편집', 'Edit', '編集')}</button>
        <button type="button" class="sel-btn" data-sel-act="info" title="${L('상세', 'Details', '詳細')}" aria-label="${L('상세', 'Details', '詳細')}">ⓘ</button>
        <button type="button" class="sel-btn danger" data-sel-act="delete" title="${L('삭제', 'Remove', '削除')}" aria-label="${L('삭제', 'Remove', '削除')}">🗑</button>
        <button type="button" class="sel-btn" data-sel-act="close" title="${L('선택 해제', 'Deselect', '選択解除')}" aria-label="${L('선택 해제', 'Deselect', '選択解除')}">✕</button>
        ${moreOpen ? `<span class="sel-adv">
          ${noRot ? '' : `<button type="button" class="sel-btn" data-sel-act="rotl" title="${L('왼쪽으로 15° 회전', 'Rotate 15° left', '左に15°回転')}">⟲ -15°</button>
          <button type="button" class="sel-btn" data-sel-act="rotr" title="${L('오른쪽으로 15° 회전', 'Rotate 15° right', '右に15°回転')}">⟳ +15°</button>
          ${it.rot ? `<button type="button" class="sel-btn" data-sel-act="rot0" title="${L('회전 각도를 0°로 초기화', 'Reset rotation to 0°', '角度を0°に戻す')}">↺ 0°</button>` : ''}`}
          <button type="button" class="sel-btn ${state._selSwap === it.uid ? 'active' : ''}" data-sel-act="swap">🔁 ${L('교체', 'Swap', '入替')}</button>
          <button type="button" class="sel-btn ${state._selNudge ? 'active' : ''}" data-sel-act="nudge">✥ ${L('1cm이동', 'Nudge', '微調整')}</button>
          <button type="button" class="sel-btn ${state._selLayer ? 'active' : ''}" data-sel-act="layer">⧉ ${L('앞뒤순서', 'Layer', '前後順')}</button>
          <button type="button" class="sel-btn" data-sel-act="multi">☑ ${L('다중선택', 'Multi', '複数')}</button>
        </span>` : ''}
        ${state._selLayer ? `<span class="sel-layer">
          <button type="button" class="sel-btn" data-sel-act="zfront">⤒ ${L('맨 앞', 'To front', '最前面')}</button>
          <button type="button" class="sel-btn" data-sel-act="zfwd">↑ ${L('앞으로', 'Forward', '前へ')}</button>
          <button type="button" class="sel-btn" data-sel-act="zbwd">↓ ${L('뒤로', 'Backward', '後ろへ')}</button>
          <button type="button" class="sel-btn" data-sel-act="zback">⤓ ${L('맨 뒤', 'To back', '最背面')}</button>
          ${typeof it.z === 'number' ? `<button type="button" class="sel-btn" data-sel-act="zreset" title="${L('기본 순서로', 'Usual order', '元の順番に')}" aria-label="${L('기본 순서로', 'Usual order', '元の順番に')}">↺</button>` : ''}</span>` : ''}
        ${state._selNudge ? nudgeRowHTML(it) : ''}
        ${state._selSwap === it.uid ? `<span class="sel-swap" role="listbox" aria-label="${L('바꿀 대상', 'Swap for', '替える候補')}">${swapChoices(kind, it).map(d =>
          `<button type="button" class="sel-swap-btn" data-sel-swap="${d.id}" title="${loc(d.name)}"><canvas class="sel-thumb" width="80" height="60" data-thumb-kind="${kind === 'hardscape' ? 'hardscape' : 'plant'}" data-thumb-id="${d.id}"></canvas><span>${loc(d.name).split(' (')[0].split('（')[0]}</span></button>`).join('')}</span>` : ''}`;
      const sw = bar.querySelector('.sel-swap');
      if (sw && state._selSwapScroll) sw.scrollLeft = state._selSwapScroll;
    }
    if (!bar.hidden) SJ.drawAllThumbnails(bar);
    if (state.view === 'shop' && state.mainTab === 'layout') SJ.renderCatalogList();
  }

  // what a placed item can be swapped for: everything of its kind, with its own zone (plants) or material (hardscape) first
  function swapChoices(kind, it) {
    const all = kind === 'hardscape' ? HARDSCAPES : PLANTS, me = all.find(d => d.id === it.id), key = kind === 'hardscape' ? 'cat' : 'zone';
    const rest = all.filter(d => d.id !== it.id);
    return [...rest.filter(d => me && d[key] === me[key]), ...rest.filter(d => !me || d[key] !== me[key])];
  }
  // ➕ one more of the selected item, right beside it: same size, rotation and mirror
  function duplicatePlaced(it, kind) {
    const dims = getTankDims(), wN = Math.min(0.9, getItemCm(it.id, it.size || 'M').w / dims.w), step = Math.max(0.04, wN * 0.8);
    const lo = 0.04, hi = 0.96, list = kind === 'hardscape' ? state.hardscapeItems : state.plantItems;
    const taken = (x, tol) => list.some(o => o.id === it.id && Math.abs(o.nx - x) < tol && Math.abs((o.ny ?? 0) - (it.ny ?? 0)) < 0.08);
    let srcNx = it.nx;
    if (kind !== 'hardscape' && SJ.FLOAT_DRIFT?.has(it.uid)) {
      const cvD = document.getElementById('aquariumCanvas');
      const tkD = cvD && typeof SJ.get2DTankBounds === 'function' ? SJ.get2DTankBounds({ width: cvD.offsetWidth, height: cvD.offsetHeight }) : null;
      const bdD = (state._itemBounds || []).find(x => x.uid === it.uid);
      if (tkD && tkD.w > 0 && bdD) srcNx = Math.max(lo, Math.min(hi, (bdD.baseX - tkD.x) / tkD.w));
    }
    let nx = null;
    // nearest free spot, right first; when the row is full, tuck it in between at half, then quarter spacing
    for (const div of [1, 2, 4]) { const st = step / div; for (let k = 1; k <= 12 * div && nx == null; k++) for (const d of [1, -1]) { const x = srcNx + d * st * k; if (x >= lo && x <= hi && !taken(x, st * 0.5)) { nx = x; break; } } if (nx != null) break; }
    if (nx == null) nx = Math.min(hi, Math.max(lo, srcNx + (srcNx < 0.5 ? step : -step) * 0.37));
    historyCheckpoint();
    const copy = { uid: nextUid(kind === 'hardscape' ? 'hs' : 'pl'), id: it.id, size: it.size || 'M', nx: Math.round(nx * 1000) / 1000, ny: it.ny };
    if (it.rot) copy.rot = it.rot;
    if (it.flip) copy.flip = it.flip;
    if (it.fall) copy.fall = true;
    if (typeof it.z === 'number') copy.z = it.z;
    list.push(copy);
    if (kind !== 'hardscape') state.plantCounts[it.id] = (state.plantCounts[it.id] || 0) + 1;
    state.selectedUid = copy.uid; state._selSwap = null;
    SJ.recalcAndRenderAll(true); historyCheckpoint();
    const def = (kind === 'hardscape' ? HARDSCAPES : PLANTS).find(d => d.id === it.id), n = list.filter(o => o.id === it.id).length;
    const fit = checkItemFit(kind, it.id, copy.size), bad = fit.reasons.find(r => r.level === 'bad'), nm = loc(def?.name).split(' (')[0].split('（')[0];
    showToast(bad ? `⛔ ${bad.text}` : L(`➕ ${nm} 하나 더 (${n}개)`, `➕ One more ${nm} (${n})`, `➕ ${nm} をもう1つ（${n}個）`));
    return copy;
  }
  function swapPlaced(it, kind, id) {
    const all = kind === 'hardscape' ? HARDSCAPES : PLANTS, from = all.find(d => d.id === it.id), to = all.find(d => d.id === id);
    if (!to) return false;
    const floats = (d) => kind === 'hardscape' ? FLOAT_IDS.has(d.id) : d.zone === 'fl';
    historyCheckpoint();
    if (from && floats(from) !== floats(to)) it.ny = kind === 'hardscape' ? (floats(to) ? 0.15 : 0.85) : (floats(to) ? 0.12 : 0.88);   // surface <-> floor
    if (kind !== 'hardscape') { state.plantCounts[it.id] = Math.max(0, (state.plantCounts[it.id] || 0) - 1); state.plantCounts[id] = (state.plantCounts[id] || 0) + 1; }
    it.id = id; delete it.gr;   // the newcomer starts at planting size
    if (SJ.SIDE_IDS?.has(id) || SJ.TOP_IDS?.has(id) || id === 'tt_cork') delete it.rot;
    state._flash = { uid: it.uid, t0: performance.now() };
    SJ.recalcAndRenderAll(true); historyCheckpoint();
    const fit = checkItemFit(kind, id, it.size || 'M'), bad = fit.reasons.find(r => r.level === 'bad');
    showToast(bad ? `⛔ ${bad.text}` : L(`🔁 ${loc(from?.name).split(' (')[0]} → ${loc(to.name).split(' (')[0]}`, `🔁 ${loc(from?.name).split(' (')[0]} → ${loc(to.name).split(' (')[0]}`, `🔁 ${loc(from?.name).split('（')[0]} → ${loc(to.name).split('（')[0]}`));
    return true;
  }

  // ✥ fine move: one step is 1 cm of the tank (Shift or a held button: 5 cm). Works on the one selected thing or on the whole ☑ group
  const isSurfaceLocked = (x) => !!(x && (FLOAT_IDS.has(x.id) || SJ.TOP_IDS?.has(x.id) || PLANTS.find(p => p.id === x.id)?.zone === 'fl'));
  function nudgePosText(it) {
    const t = getTankDims();
    const xCm = Math.round((it.nx || 0) * t.w);
    if (isSurfaceLocked(it)) {
      return L(`왼쪽에서 ${xCm}cm · 수면 고정`, `${xCm} cm from left · Surface`, `左から${xCm}cm · 水面固定`);
    }
    const hCm = Math.max(0, Math.round((1 - (it.ny || 0)) * t.h));
    return L(`왼쪽에서 ${xCm}cm · 바닥에서 ${hCm}cm`, `${xCm} cm from left · ${hCm} cm from bottom`, `左から${xCm}cm · 底から${hCm}cm`);
  }
  function nudgeRowHTML(it) {
    const lockY = !state._multi && isSurfaceLocked(it);
    const b = (dx, dy, ch, ko, en, ja, dis = false) => `<button type="button" class="sel-btn" data-sel-nudge="${dx},${dy}" aria-label="${L(ko, en, ja)}" title="${L(ko, en, ja)} 1cm"${dis ? ' disabled style="opacity:.35;pointer-events:none"' : ''}>${ch}</button>`;
    return `<span class="sel-nudge">${b(-1, 0, '◀', '왼쪽으로', 'Left', '左へ')}${b(0, -1, '▲', '위로', 'Up', '上へ', lockY)}${b(0, 1, '▼', '아래로', 'Down', '下へ', lockY)}${b(1, 0, '▶', '오른쪽으로', 'Right', '右へ')}<small class="sel-nudge-pos" id="selNudgePos">${it ? nudgePosText(it) : L('1cm씩 · 길게 누르면 계속', '1 cm each · hold to keep going', '1cmずつ · 長押しで連続')}</small></span>`;
  }
  function nudgeSelected(dx, dy, big) {
    const it = state.selectedUid ? findPlacedItem(state.selectedUid) : null;
    if (!it) return false;
    const t = getTankDims(), k = big ? 5 : 1;
    const list = state._multi && (state.groupUids || []).length ? state.groupUids.map(u => findPlacedItem(u)).filter(Boolean) : [it];
    const allLockY = list.every(isSurfaceLocked);
    if (allLockY && dx === 0 && dy !== 0) return true;
    const cv = document.getElementById('aquariumCanvas');
    const tk = cv && typeof SJ.get2DTankBounds === 'function' ? SJ.get2DTankBounds({ width: cv.offsetWidth, height: cv.offsetHeight }) : null;
    if (tk && tk.w > 0 && tk.h > 0) {
      list.forEach(b => {
        if (!state.plantItems.includes(b)) return;
        const bd = (state._itemBounds || []).find(x => x.uid === b.uid);
        if (!bd) return;
        if (ATTACHED_PLANTS.has(b.id) && !b.fall) {
          b.nx = Math.max(0.06, Math.min(0.94, (bd.baseX - tk.x) / tk.w));
          b.ny = Math.max(0.10, Math.min(0.97, (bd.baseY - tk.y) / tk.h - 0.03));
        } else if (SJ.FLOAT_DRIFT?.has(b.uid)) {
          b.nx = Math.max(0.03, Math.min(0.97, (bd.baseX - tk.x) / tk.w));
        }
      });
    }
    let mx = dx * k / t.w, my = allLockY ? 0 : (dy * k / t.h);
    list.forEach(b => {
      mx = Math.max(Math.min(0.01, b.nx) - b.nx, Math.min(Math.max(0.99, b.nx) - b.nx, mx));
      if (!isSurfaceLocked(b)) my = Math.max(Math.min(0.10, b.ny) - b.ny, Math.min(Math.max(0.97, b.ny) - b.ny, my));
    });
    if (Math.abs(mx) < 1e-6 && Math.abs(my) < 1e-6) return true;   // against the glass
    list.forEach(b => {
      b.nx = Math.round((b.nx + mx) * 10000) / 10000;
      if (!isSurfaceLocked(b)) b.ny = Math.round((b.ny + my) * 10000) / 10000;
      if (ATTACHED_PLANTS.has(b.id) && state.plantItems.includes(b)) b.fall = true;
      SJ.FLOAT_DRIFT?.delete(b.uid);
    });
    const lab = document.getElementById('selNudgePos');
    if (lab && !state._multi) lab.textContent = nudgePosText(it);
    clearTimeout(nudgeSelected._t);
    nudgeSelected._t = setTimeout(() => { historyCheckpoint(); placeSelDock(); const cf = document.querySelector('.comp-fold'); if (cf) { cf.outerHTML = renderCompHTML(); SJ.drawAllThumbnails(document.querySelector('.comp-fold')); } }, 500);
    return true;
  }
  function endMultiSelect() { state._multi = false; state.groupUids = []; state._grpDrag = null; }
  function handleSelectionBarClick(e) {
    const nb = e.target.closest('[data-sel-nudge]');
    if (nb) { if (e.detail === 0) { const [dx, dy] = nb.dataset.selNudge.split(',').map(Number); nudgeSelected(dx, dy, e.shiftKey); } return; }   // pointer presses are handled on pointerdown (hold repeats)
    if (state._multi) {
      const msz = e.target.closest('[data-sel-msize]')?.dataset.selMsize;
      if (msz) {
        const G = new Set(state.groupUids);
        historyCheckpoint();
        [...state.hardscapeItems, ...state.plantItems].forEach(x => { if (G.has(x.uid)) x.size = msz; });
        SJ.recalcAndRenderAll(true); renderSelectionBar(); historyCheckpoint();
        showToast(L(`📐 ${G.size}개를 ${msz} 크기로 바꿨어요`, `📐 Resized ${G.size} items to ${msz}`, `📐 ${G.size}個を${msz}サイズに変更しました`), 'ok');
        return;
      }
      const mact = e.target.closest('[data-sel-act]')?.dataset.selAct;
      if (mact === 'mdone') { endMultiSelect(); renderSelectionBar(); }
      else if (mact === 'msame') {
        const cur = findPlacedItem(state.selectedUid);
        if (cur) {
          const allSame = [...state.hardscapeItems, ...state.plantItems].filter(x => x.id === cur.id).map(x => x.uid);
          state.groupUids = [...new Set([...state.groupUids, ...allSame])];
          renderSelectionBar();
          showToast(L(`✦ 같은 종류 ${allSame.length}개를 모두 선택했어요`, `✦ Selected all ${allSame.length} of this kind`, `✦ 同じ種類${allSame.length}個をすべて選択しました`), 'ok');
        }
      } else if (mact === 'mdup') {
        const G = new Set(state.groupUids);
        const src = [...state.hardscapeItems, ...state.plantItems].filter(x => G.has(x.uid));
        if (src.length) {
          historyCheckpoint();
          const newUids = [];
          const dx = src.every(x => x.nx + 0.06 <= 0.96) ? 0.06 : -0.06;
          src.forEach(x => {
            const isH = state.hardscapeItems.includes(x);
            const copy = { ...x, uid: nextUid(isH ? 'hs' : 'pl'), nx: Math.max(0.03, Math.min(0.97, Number((x.nx + dx).toFixed(4)))) };
            if (isH) state.hardscapeItems.push(copy);
            else { state.plantItems.push(copy); state.plantCounts[copy.id] = (state.plantCounts[copy.id] || 0) + 1; }
            newUids.push(copy.uid);
          });
          state.groupUids = newUids;
          state.selectedUid = newUids[0];
          SJ.recalcAndRenderAll(true); renderSelectionBar(); historyCheckpoint();
          showToast(L(`➕ ${newUids.length}개를 그대로 복제했어요`, `➕ Duplicated ${newUids.length} items`, `➕ ${newUids.length}個を複製しました`), 'ok');
        }
      } else if (mact === 'mfront' || mact === 'mback') {
        const G = new Set(state.groupUids);
        const all = [...state.hardscapeItems, ...state.plantItems];
        const seq = Array.isArray(state._drawSeq) && state._drawSeq.length ? state._drawSeq : [];
        const seqKeys = seq.map(e => e.key).filter(Number.isFinite);
        const curZs = all.map(x => typeof x.z === 'number' ? x.z : null).filter(v => v !== null);
        const maxKey = Math.max(3000, ...seqKeys, ...curZs);
        const minKey = Math.min(1000, ...seqKeys, ...curZs);
        const baseZ = mact === 'mfront' ? maxKey + 1 : minKey - 1;
        historyCheckpoint();
        let ord = 0;
        const ordered = mact === 'mback' ? [...all].reverse() : all;
        ordered.forEach((x) => { if (G.has(x.uid)) { x.z = baseZ + (mact === 'mfront' ? ord * 0.01 : -ord * 0.01); ord++; SJ.depthFollow(x, mact === 'mfront'); } });
        SJ.recalcAndRenderAll(true); historyCheckpoint();
        showToast(mact === 'mfront' ? L(`⤒ ${G.size}개를 맨 앞으로 보냈어요`, `⤒ Brought ${G.size} to front`, `⤒ ${G.size}個を最前面へ`) : L(`⤓ ${G.size}개를 맨 뒤로 보냈어요`, `⤓ Sent ${G.size} to back`, `⤓ ${G.size}個を最背面へ`), 'ok');
      } else if (mact === 'mdel') {
        const G = new Set(state.groupUids), n = G.size;
        historyCheckpoint();
        state.plantItems.filter(x => G.has(x.uid)).forEach(x => { state.plantCounts[x.id] = Math.max(0, (state.plantCounts[x.id] || 0) - 1); });
        state.plantItems = state.plantItems.filter(x => !G.has(x.uid));
        state.hardscapeItems = state.hardscapeItems.filter(x => !G.has(x.uid));
        state.selectedUid = null; endMultiSelect();
        SJ.recalcAndRenderAll(true); historyCheckpoint();
        showToast(L(`🗑 ${n}개를 뺐어요 · ↶로 되돌리기`, `🗑 Removed ${n} · ↶ to undo`, `🗑 ${n}個を外しました · ↶で元に戻す`), '', {
          label: L('되돌리기', 'Undo', '元に戻す'),
          fn: SJ.historyUndoer()
        });
      }
      return;
    }
    const it = findPlacedItem(state.selectedUid);
    if (!it && state.selectedFishId) {
      const id = state.selectedFishId;
      const sp = SPECIES.find(x => x.id === id);
      const fd = e.target.closest('[data-sel-fish]');
      const act = e.target.closest('[data-sel-act]')?.dataset.selAct;
      const before = state.stockCounts[id] || 0;
      const sx = e.target.closest('[data-sel-sex]')?.dataset.selSex;
      if (fd || sx) {
        const delta = sx ? 1 : Number(fd.dataset.selFish);
        if (sx) state.selectedFishKey = addIndividual(id, sx, 0);
        else if (delta < 0 && state.selectedFishKey && state.selectedFishKey.startsWith(id + '_')) { removeIndividual(state.selectedFishKey); state.selectedFishKey = null; }
        else state.stockCounts[id] = Math.max(0, before + delta);
        if (!state.stockCounts[id]) state.selectedFishId = null;
        SJ.recalcAndRenderAll(true);
        if (state.stockCounts[id] !== before) notifyFishChange(id, delta);
      } else if (act === 'info') {
        SJ.openDetailModal('fish', id);
      } else if (act === 'delete') {
        historyCheckpoint();
        const metaMaps = ['fishAge', 'fishSex', 'fishBorn', 'fishSick', 'fishPreg'];
        const snapMeta = {};
        metaMaps.forEach(m => {
          snapMeta[m] = {};
          const src = state[m];
          if (src && typeof src === 'object') Object.keys(src).forEach(k => { if (k.startsWith(id + '_')) snapMeta[m][k] = JSON.parse(JSON.stringify(src[k])); });
        });
        state.stockCounts[id] = 0; state.selectedFishId = null; state.selectedFishKey = null;
        SJ.recalcAndRenderAll(true);
        historyCheckpoint();
        const ep = state._tankEpoch || 0;
        showToast(L(`🗑 ${loc(sp?.name)} ${before}마리 모두 뺐어요`, `🗑 Removed all ${before} ${loc(sp?.name)}`, `🗑 ${loc(sp?.name)} ${before}匹をすべて外しました`), '', {
          label: L('되돌리기', 'Undo', '元に戻す'),
          fn: () => {
            if ((state._tankEpoch || 0) !== ep) {
              showToast(L('다른 어항으로 전환되어 되돌리기를 취소했어요', 'Switched tanks — undo cancelled', '別の水槽に切り替わったため元に戻すを中止しました'), 'warn');
              return;
            }
            state.stockCounts[id] = before;
            metaMaps.forEach(m => { if (!state[m]) state[m] = {}; Object.assign(state[m], snapMeta[m]); });
            state.selectedFishId = id;
            SJ.recalcAndRenderAll(true);
            historyCheckpoint();
            showToast(L('↩ 되돌렸습니다', '↩ Restored', '↩ 元に戻しました'), 'ok');
          }
        });
      } else if (act === 'close') {
        state.selectedFishId = null;
        renderSelectionBar(); SJ.renderHomeStock(true);
      }
      return;
    }
    if (!it) return;
    const kind = placedKind(it);
    const sizeBtn = e.target.closest('[data-sel-size]');
    if (sizeBtn) {
      historyCheckpoint();
      it.size = sizeBtn.dataset.selSize;
      const fit = checkItemFit(kind, it.id, it.size);
      SJ.recalcAndRenderAll(true);
      historyCheckpoint();
      const bad = fit.reasons.find(r => r.level === 'bad');
      showToast(bad ? `⛔ ${bad.text}` : L(`📏 크기 ${it.size} · ${fit.cm.w}×${fit.cm.h}cm`, `📏 Size ${it.size} · ${fit.cm.w}×${fit.cm.h}cm`, `📏 サイズ ${it.size} · ${fit.cm.w}×${fit.cm.h}cm`));
      return;
    }
    const act = e.target.closest('[data-sel-act]')?.dataset.selAct;
    if (act === 'rotl' || act === 'rotr' || act === 'rot0') {
      historyCheckpoint();
      if (act === 'rot0') {
        it.rot = 0;
        renderSelectionBar();
        historyCheckpoint();
        showToast(L('↺ 회전 0°로 맞췄어요', '↺ Rotation reset to 0°', '↺ 回転を0°に戻しました'));
        return;
      }
      let d = (it.rot || 0) + (act === 'rotl' ? -15 : 15);
      d = Math.round(d / 15) * 15;
      it.rot = normDeg(d);
      renderSelectionBar();
      historyCheckpoint();
      showToast(L(`↻ 회전 ${it.rot}°`, `↻ Rotation ${it.rot}°`, `↻ 回転 ${it.rot}°`));
      return;
    }
    const swapBtn = e.target.closest('[data-sel-swap]');
    if (swapBtn) { state._selSwapScroll = swapBtn.parentElement.scrollLeft; swapPlaced(it, kind, swapBtn.dataset.selSwap); return; }
    if (act === 'more') {
      const next = !(state._selMore || state._selLayer || state._selNudge || state._selSwap === it.uid);
      state._selMore = next;
      if (!next) { state._selLayer = false; state._selNudge = false; state._selSwap = null; }
      renderSelectionBar();
      return;
    }
    if (act === 'dup') { duplicatePlaced(it, kind); return; }
    if (act === 'multi') {
      state._multi = true; state.groupUids = [it.uid]; state._selSwap = null; state._selLayer = false;
      renderSelectionBar();
      showToast(L('☑ 같이 옮길 것을 수조에서 탭해 추가하세요', '☑ Tap more things in the tank to add them', '☑ 一緒に動かすものを水槽でタップして追加'));
      return;
    }
    if (act === 'swap') { state._selSwap = state._selSwap === it.uid ? null : it.uid; state._selSwapScroll = 0; if (state._selSwap) { state._selLayer = false; state._selNudge = false; } renderSelectionBar(); return; }
    if (act === 'layer') { state._selLayer = !state._selLayer; if (state._selLayer) { state._selSwap = null; state._selNudge = false; } renderSelectionBar(); return; }
    if (act === 'nudge') { state._selNudge = !state._selNudge; if (state._selNudge) { state._selSwap = null; state._selLayer = false; } renderSelectionBar(); return; }
    if (act === 'zreset') {
      historyCheckpoint(); delete it.z; SJ.depthReset(it); SJ.recalcAndRenderAll(false); historyCheckpoint(); renderSelectionBar();
      showToast(L('↺ 기본 순서로 돌렸어요', '↺ Back to the usual order', '↺ 元の順番に戻しました'));
      return;
    }
    if (act === 'zfront' || act === 'zfwd' || act === 'zbwd' || act === 'zback') {
      historyCheckpoint();
      const how = act.slice(1), moved = reorderPlaced(it, how);
      const fwd = how === 'front' || how === 'fwd';
      showToast(moved
        ? { front: L('⤒ 맨 앞으로 보냈어요', '⤒ Brought to the front', '⤒ 最前面に移動しました'), fwd: L('↑ 한 단계 앞으로 보냈어요', '↑ Moved one step forward', '↑ ひとつ前に移動しました'), bwd: L('↓ 한 단계 뒤로 보냈어요', '↓ Moved one step back', '↓ ひとつ後ろに移動しました'), back: L('⤓ 맨 뒤로 보냈어요', '⤓ Sent to the back', '⤓ 最背面に移動しました') }[how]
        : (how === 'front' || how === 'back'
          ? (fwd ? L('이미 맨 앞이에요', 'Already at the front', 'すでに最前面です') : L('이미 맨 뒤예요', 'Already at the back', 'すでに最背面です'))
          : (fwd ? L('겹친 것 중에서는 이미 맨 앞이에요', 'Already in front of everything it overlaps', '重なっている中ではすでに一番前です') : L('겹친 것 중에서는 이미 맨 뒤예요', 'Already behind everything it overlaps', '重なっている中ではすでに一番後ろです'))));
      if (moved) { SJ.recalcAndRenderAll(false); historyCheckpoint(); renderSelectionBar(); }
      return;
    }
    if (act === 'flip') {
      historyCheckpoint();
      it.flip = !it.flip;
      renderSelectionBar();
      historyCheckpoint();
      showToast(L('⇋ 좌우 반전했어요', '⇋ Flipped horizontally', '⇋ 左右反転しました'));
      return;
    }
    if (act === 'trim') {
      const g = it.gr || 1;
      it.gr = 1;
      SJ.recalcAndRenderAll(false);
      showToast(L('✂️ 심었을 때 크기로 다듬었어요', '✂️ Trimmed back to planting size', '✂️ 植えたときの大きさに整えました'), 'ok', { label: L('되돌리기', 'Undo', '元に戻す'), fn: () => { it.gr = g; SJ.recalcAndRenderAll(false); } });
      return;
    }
    if (act === 'info') {
      SJ.openDetailModal(kind, it.id);
    } else if (act === 'delete') {
      historyCheckpoint();
      const list = kind === 'hardscape' ? state.hardscapeItems : state.plantItems;
      const pos = list.indexOf(it);
      const def = kind === 'hardscape' ? HARDSCAPES.find(h => h.id === it.id) : PLANTS.find(p => p.id === it.id);
      if (kind === 'hardscape') {
        state.hardscapeItems = state.hardscapeItems.filter(x => x !== it);
      } else {
        state.plantItems = state.plantItems.filter(x => x !== it);
        state.plantCounts[it.id] = Math.max(0, (state.plantCounts[it.id] || 0) - 1);
      }
      state.selectedUid = null;
      SJ.recalcAndRenderAll(true);
      historyCheckpoint();
      showToast(L(`🗑 ${loc(def?.name)} 삭제됨`, `🗑 Removed ${loc(def?.name)}`, `🗑 ${loc(def?.name)} を削除`), '', {
        label: L('되돌리기', 'Undo', '元に戻す'),
        fn: () => {
          const target = kind === 'hardscape' ? state.hardscapeItems : state.plantItems;
          if (!target.some(x => x.uid === it.uid)) {
            target.splice(Math.min(pos, target.length), 0, it);
            if (kind !== 'hardscape') state.plantCounts[it.id] = (state.plantCounts[it.id] || 0) + 1;
          }
          state.selectedUid = it.uid;
          SJ.recalcAndRenderAll(true);
          renderSelectionBar();
          historyCheckpoint();
          showToast(L('↩ 되돌렸습니다', '↩ Restored', '↩ 元に戻しました'), 'ok');
        }
      });
    } else if (act === 'close') {
      state.selectedUid = null;
      renderSelectionBar();
    }
  }


  function duplicateSelectedItem() {
    if (state._multi && (state.groupUids || []).length) {
      const fakeBtn = { dataset: { selAct: 'mdup' }, closest: (sel) => sel === '[data-sel-act]' ? fakeBtn : null };
      handleSelectionBarClick({ target: fakeBtn });
      return state.groupUids;
    }
    const it = state.selectedUid ? findPlacedItem(state.selectedUid) : null;
    if (!it) return null;
    return duplicatePlaced(it, placedKind(it));
  }
  function deleteSelectedItem() {
    if (!state.selectedUid && !state.selectedFishId && !(state._multi && (state.groupUids || []).length)) return false;
    const act = state._multi ? 'mdel' : 'delete';
    const fakeBtn = { dataset: { selAct: act }, closest: (sel) => sel === '[data-sel-act]' ? fakeBtn : null };
    handleSelectionBarClick({ target: fakeBtn });
    return true;
  }

  function triggerSelAction(act, extra) {
    if (!state.selectedUid) return false;
    const fakeBtn = { dataset: { ...(extra || {}), ...(act ? { selAct: act } : {}) }, closest: (sel) => (sel === '[data-sel-act]' && act) || (sel === '[data-sel-size]' && extra?.selSize) ? fakeBtn : null };
    handleSelectionBarClick({ target: fakeBtn });
    return true;
  }
  function flipSelectedItem() {
    const it = state.selectedUid ? findPlacedItem(state.selectedUid) : null;
    if (!it || SJ.SIDE_IDS?.has(it.id)) return false;
    return triggerSelAction('flip');
  }
  function rotateSelectedItem(deg) {
    const it = state.selectedUid ? findPlacedItem(state.selectedUid) : null;
    if (!it || SJ.SIDE_IDS?.has(it.id) || SJ.TOP_IDS?.has(it.id) || it.id === 'tt_cork') return false;
    return triggerSelAction(deg < 0 ? 'rotl' : 'rotr');
  }
  function layerSelectedItem(act) {
    if (!state.selectedUid) return false;
    return triggerSelAction(act);
  }
  function resizeSelectedItem(sz) {
    if (!state.selectedUid || !['S', 'M', 'L'].includes(sz)) return false;
    return triggerSelAction(null, { selSize: sz });
  }

  Object.assign(SJ, {
    loadPhotoFile, openPhotoGuide, renderPhotoBar, drawPhotoBackground, handlePhotoAction, drawProposalOverlay, bindCropEvents, renderProposalSheet, renderSelectionBar, placeSelDock, nudgeSelected, endMultiSelect, handleSelectionBarClick, duplicateSelectedItem, deleteSelectedItem, flipSelectedItem, rotateSelectedItem, layerSelectedItem, resizeSelectedItem
  });
})(typeof window !== 'undefined' ? (window.__SJ = window.__SJ || {}) : (globalThis.__SJ = globalThis.__SJ || {}));
