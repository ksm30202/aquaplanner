// app/features/ui.js — Sujoda runtime module
(function (SJ) {
  'use strict';
  const {
    state, L, t, updateHistoryButtons, getLight, loc, CARE_PANELS, plantsNeedingTrim, syncPhoto, PHOTO_LEN, localTZ, sickCount, getTankDims, monthlyCostText, tankClock, renderFsHud, renderEvents, drawFlowBlueprintDiagram, renderGearGaps, SPECIES, sexCounts, sexDiffers, sexHintText, renderCompatDetailHTML, drawFishIllustration, sexTraits, HARDSCAPES, PLANTS, renderFitDetailHTML, drawHardscapeIllustration, drawPlantIllustration, BASK_IDS, FILTERS, getWavePump, getAirPump, getBaskLamp, renderShopChrome, syncWiringAuto, renderTankSizeHTML, renderTankAdviceHTML, renderSubstrateHTML, drawSubstrateSwatches, renderFiltrationCheckHTML, ensureCanisterPosKey, CANISTER_INTAKE_OPTS, CANISTER_OUTFLOW_OPTS, renderWavePumpHTML, renderAirPumpHTML, renderHeaterCardsHTML, roomTempC, ROOM_CHIPS, renderHeatHTML, LIGHTS, LIGHT_SPOTS_MAX, lightLevelFor, plantLightNeed, lightHintHTML, BASK_LAMPS, renderWiringGuideHTML, renderCompHTML, renderLayoutSpaceHTML, findPlacedItem, checkItemFit, FIT_LABEL, checkSpeciesCompat, COMPAT_LABEL, SCAPE_TPL, terrainProfile, getItemCm, sexLook, fishAgeOf, FIRST_LOOK, FISH_PROFILES, photo, showToast, applySetupPreset, markSetup, openPresetModal, historyCheckpoint, openShop, trackStockEvents, syncEntitiesWithStock, calculateEcosystem, renderTankSizeSection, renderSelectionBar, get2DTankBounds, powerRate, money, fmtVol, fmtTemp, fmtKg, heaterHours, heaterDutyLabel, getPowerDevices, rateNote, getSubstrate, substrateCalc, getHeater, heatCalc, renderPhotoBar, historyStep, confirmReplace, renderPresetModalHTML, drawAquarium2DScene, compAdvice, applyScapeTemplate, openPhotoGuide, loadPhotoFile, handlePhotoAction, bindCropEvents, renderProposalSheet, goHome, fsScrollTo, pinnedHeight, revealCare, toolsLoose, applySpeciesFix, applyGearAction, applyWiringClass, TANK_PRESETS, scrollUnderPinned, nextUid, findFreeNx, FLOAT_IDS, notifyLayoutChange, addIndividual, notifyFishChange, SUB_SHAPES, renderSubstrateCalcHTML, openCarePanel, reanchorClock, compactSpecies, evSnap, advanceSimulationHours, trackOnce, doWaterChange50, addLog, feedFish, scrapeAlgae, addEvent, trimPlants, fsEnter, fsExit, fsLayout, fsClose, fsOpen, fsInfoOpen, toItemLocal, FS_PAN, selectionKnobPos, ATTACHED_PLANTS, FLOAT_DRIFT, fsPanPhase, normDeg, endMultiSelect, handleSelectionBarClick, nudgeSelected, COMPACT_HOME, realTimeTick, updateEntities, syncHeldPoops, nvQualityTick, PRESET_GROUPS, previewPlants, floatingCover, plantDef, plantGrowthPerDay, GROW_BASE, growClass, stockingAt, handleGuideClick, catchUpRealTime
  } = SJ;

  // =========================================================================
  // 11. UI RENDERING, DETAIL MODAL & LANGUAGE SYNC
  // =========================================================================
  const PAGE_LANG = (typeof document !== 'undefined' && (document.documentElement.lang || 'ko').slice(0, 2).toLowerCase()) || 'ko';
  // Minimal 1.75px monochrome line SVG icons for UI chrome (keeps emoji reserved for biological/nature content)
  const IC_PATH = {
    layers: '<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.3 10.9 7.4-4.3M8.3 13.1l7.4 4.3"/>',
    save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4"/><path d="M8 20v-6h8v6"/>',
    folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Z"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    refresh: '<path d="M21 12a9 9 0 0 0-15.5-6.3L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 15.5 6.3L21 16"/><path d="M16 16h5v5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a6.5 6.5 0 0 0 11 11Z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    camera: '<path d="M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z"/><circle cx="12" cy="13" r="3.5"/>',
    grid: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    minus: '<path d="M5 12h14"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    waves: '<path d="M3 9c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
    expand: '<path d="M8 3H4v4M16 3h4v4M4 16v4h4M20 16v4h-4"/>',
    cube: '<path d="M12 2.8 20 7.2v9.6L12 21.2 4 16.8V7.2Z"/><path d="M4 7.2 12 11.6l8-4.4M12 11.6v9.6"/>',
    keys: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M10 13h.01M14 13h.01M18 13h.01M8 16h8"/>',
    up: '<path d="m18 15-6-6-6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h12v17H6a2 2 0 0 1-2-2V5Z"/><path d="M4 17a2 2 0 0 1 2-2h12"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    download: '<path d="M12 3v12m0 0-4-4m4 4 4-4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
    upload: '<path d="M12 15V3m0 0-4 4m4-4 4 4"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>'
  };
  function ic(name) {
    return `<svg class="sj-ic" viewBox="0 0 24 24" aria-hidden="true">${IC_PATH[name] || ''}</svg>`;
  }

  function applyLanguageStaticLabels() {
    document.documentElement.lang = state.lang;
    const hi = document.getElementById('homeIntro');
    if (hi) hi.hidden = state.lang !== PAGE_LANG;
    if (SJ.renderCare._l !== state.lang) { const first = !SJ.renderCare._l; SJ.renderCare._l = state.lang; if (first) { SJ.initCare(); SJ.initFind?.(); } else { SJ.renderCare(); if (document.getElementById('findModal').classList.contains('open')) SJ.renderFind(); } }
    document.getElementById('selLang').value = state.lang;
    document.querySelectorAll('[data-lang-pick]').forEach(b => { const on = b.dataset.langPick === state.lang; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    document.getElementById('txtBrandTitle').textContent = t('brandTitle');
    document.getElementById('txtBrandSub').textContent = t('brandSub');
    SJ.updateSlotsButton();
    { const hs = document.getElementById('btnHdrShare'); if (hs) hs.innerHTML = `${ic('share')}<span>${L('공유', 'Share', '共有')}</span>`; }
    { const hm = document.getElementById('btnHdrMenu'); if (hm) hm.innerHTML = ic('menu'); }
    document.getElementById('btnSaveLocal').innerHTML = `${ic('save')}<span>${L('빠른 저장', 'Quick Save', '保存')}</span>`;
    document.getElementById('btnSaveLocal').title = L('현재 어항을 브라우저에 임시 저장 (다어항 관리는 [내 어항] 슬롯 사용)', 'Quick-save current tank in this browser (use My Tanks for up to 6 slots)', '現在の水槽をブラウザに一時保存（複数管理はマイ水槽へ）');
    document.getElementById('btnLoadLocal').innerHTML = `${ic('folder')}<span>${L('불러오기', 'Load', '読込')}</span>`;
    document.getElementById('btnLoadLocal').title = L('마지막으로 빠른 저장한 어항 불러오기', 'Load the last quick-saved tank', '最後に保存した水槽を読み込む');
    // wider screens: just the icon (the name shows on hover); the phone ☰ menu shows the words too
    document.getElementById('btnBackupOut').innerHTML = `${ic('download')}<span class="bk-txt"> ${L('백업 저장', 'Backup', 'バックアップ')}</span>`;
    document.getElementById('btnBackupIn').innerHTML = `${ic('upload')}<span class="bk-txt"> ${L('백업 열기', 'Restore', '復元')}</span>`;
    document.getElementById('lnkBackupOut').textContent = L('📤 백업 저장', '📤 Backup', '📤 バックアップ');
    document.getElementById('lnkBackupIn').textContent = L('📥 백업 열기', '📥 Restore', '📥 復元');
    ['btnBackupOut', 'btnBackupIn'].forEach((id, i) => { const t = i ? L('백업 파일 열기', 'Open a backup file', 'バックアップファイルを開く') : L('백업 파일로 저장', 'Save a backup file', 'バックアップファイルを保存'); const e = document.getElementById(id); e.title = t; e.setAttribute('aria-label', t); });
    document.getElementById('btnResetTank').innerHTML = `${ic('reset')}<span>${L('초기화', 'Reset', '初期化')}</span>`;
    document.getElementById('txtStageTitle').textContent = t('stageTitle');
    const colBtn = document.getElementById('btnCollapseTank');
    const colLbl = state.tankCollapsed ? L('수조 펼치기', 'Show tank', '水槽を表示') : L('수조 접기', 'Hide tank', '水槽を隠す');
    colBtn.innerHTML = state.tankCollapsed ? `${ic('down')}<span>${colLbl}</span>` : `${ic('up')}<span>${colLbl}</span>`;
    colBtn.title = colLbl;
    colBtn.setAttribute('aria-label', colLbl);
    colBtn.setAttribute('aria-expanded', state.tankCollapsed ? 'false' : 'true');
    // footer links open the content pages in the current language (KO at the root, EN/JA in sub-folders)
    const pageDir = state.lang === 'ko' ? '' : `${state.lang}/`;
    [['lnkGuide', 'guide.html', '생물·수초 도감', 'Species & Plant Guide', '生体・水草図鑑'],
     ['lnkArticles', 'articles.html', '어항 가이드', 'Aquarium Guides', '水槽ガイド'],
     ['lnkAbout', 'about.html', '소개·문의', 'About & Contact', '紹介・お問い合わせ'],
     ['lnkPrivacy', 'privacy.html', '개인정보처리방침', 'Privacy Policy', 'プライバシーポリシー'],
     ['lnkTerms', 'terms.html', '이용약관', 'Terms of Use', '利用規約'],
     ['lnkHdrGuide', 'guide.html', '📖 생물·수초 도감', '📖 Species & Plant Guide', '📖 生体・水草図鑑'],
     ['lnkHdrArticles', 'articles.html', '📚 어항 가이드', '📚 Aquarium Guides', '📚 水槽ガイド'],
     ['lnkHdrAbout', 'about.html', 'ℹ️ 소개·문의', 'ℹ️ About & Contact', 'ℹ️ 紹介・お問い合わせ']].forEach(([id, file, k, e, j]) => {
      const a = document.getElementById(id);
      a.textContent = L(k, e, j);
      a.href = pageDir + file;
      a.hreflang = state.lang;
    });
    document.documentElement.lang = state.lang;
    document.getElementById('txtHomePreset').textContent = L('🎯 처음이라 막막하다면? 열대어·토종어·비오톱·거북이항 추천 세팅으로 시작해 보세요', '🎯 Not sure where to start? Try a recommended setup by level', '🎯 何から始めるか迷ったら、経験別おすすめセットから');
    document.getElementById('txtHomePresetGo').textContent = L('보기 ›', 'Open ›', '見る ›');
    document.getElementById('txtHomeList').textContent = L('준비물 목록', 'Shopping List', '必要なもの');
    document.getElementById('txtHomeListGo').textContent = L('장비·수초 구매 체크', 'Gear & plant checklist', '機材・水草の購入');
    const th = document.getElementById('txtHomeTools'), thg = document.getElementById('txtHomeToolsGo');
    if (th) th.textContent = L('계산기 · 응급', 'Toolkit & SOS', '計算機・緊急');
    if (thg) thg.textContent = L('합사 추천 · 하중 · 소금욕', 'Tankmates · Load · Dosing', '混泳・重量・塩浴');
    const hf = document.getElementById('txtHomeFind'), hfg = document.getElementById('txtHomeFindGo');
    if (hf) hf.textContent = L('탐어 · 도감 · 보호종', 'Native Fish · Field Log', '採集・図鑑・保護種');
    if (hfg) hfg.textContent = L('종 동정 · 출조 일지 · 64종 도감', 'ID · 64-species dex · protected guide', '種同定・採集日誌・保護種ガイド');
    const hsl = document.getElementById('txtHomeSlots'), hslg = document.getElementById('txtHomeSlotsGo');
    if (hsl) hsl.textContent = L('내 어항 슬롯', 'My Tank Slots', 'マイ水槽スロット');
    if (hslg) hslg.textContent = L('어항 6개 저장 · 전기세 비교', 'Save 6 tanks · compare power', '6個保存・電気代比較');
    const hph = document.getElementById('txtHomePhoto'), hphg = document.getElementById('txtHomePhotoGo');
    if (hph) hph.textContent = L('사진으로 레이아웃', 'Photo → Layout', '写真からレイアウト');
    if (hphg) hphg.textContent = L('내 어항 사진 따라 배치', 'Trace from your tank photo', '水槽写真からなぞり配置');
    const hsh = document.getElementById('txtHomeShare'), hshg = document.getElementById('txtHomeShareGo');
    if (hsh) hsh.textContent = L('공유 · 스펙카드', 'Share & Card', '共有・カード');
    if (hshg) hshg.textContent = L('링크 복사 · 카드 이미지', 'Link & spec card PNG', 'リンク・画像保存');
    { const bp = document.getElementById('btnPhoto'); bp.innerHTML = `${ic('camera')}<span class="vt-lbl">${L('사진', 'Photo', '写真')}</span>`; bp.title = L('사진으로 레이아웃 (밑그림)', 'Photo → layout (tracing)', '写真からレイアウト（下絵）'); bp.setAttribute('aria-label', bp.title); }
    document.getElementById('photoModalTitle').textContent = L('📷 사진으로 레이아웃', '📷 Photo → layout', '📷 写真からレイアウト');
    updateHistoryButtons();
    document.getElementById('txtCanvasHint').textContent = t('canvasHint');
    window.__syncCompact?.();
    document.getElementById('btnFeed').textContent = L('🍖 먹이', '🍖 Feed', '🍖 餌やり');
    document.getElementById('btnScrapeAlgae').textContent = L('🧽 이끼', '🧽 Algae', '🧽 コケ');
    document.getElementById('btnScrapeAlgae').title = L('유리면 이끼 청소', 'Clean algae off the glass', 'ガラス面のコケ掃除');
    document.getElementById('btnTimeOpen').textContent = L('⏱️ 시간', '⏱️ Time', '⏱️ 時間');
    document.getElementById('btnTimeOpen').classList.toggle('active', !document.getElementById('timeBar').hidden);
    {
      const lb = document.getElementById('lightBar'), lt = getLight(), none = lt.id === 'off';
      const badge = document.getElementById('lightStatusBadge');
      badge.classList.toggle('off', none || state.nightMode || !state.computed.isLightActuallyOn);
      badge.classList.toggle('active', !lb.hidden);
      badge.title = L('조명 켜기·끄기, 밝기, 점등 시간', 'Lights on/off, brightness, timer', '照明のオン・オフ、明るさ、点灯時間');
      document.getElementById('txtLightTitle').textContent = L('💡 조명', '💡 Lights', '💡 照明');
      ['lightModeSeg', 'txtLightMode', 'rngLightQuick'].forEach(id => { document.getElementById(id).hidden = none; });
      document.querySelectorAll('#lightBar .lb-row').forEach(r => { r.hidden = none; });
      const mode = state.nightMode ? 'off' : (state.lightForceOn || !state.lightChosen ? 'on' : 'auto');
      const lbl = { auto: L('⏰ 타이머', '⏰ Timer', '⏰ タイマー'), on: L('💡 켜기', '💡 On', '💡 点灯'), off: L('🌙 끄기', '🌙 Off', '🌙 消灯') };
      document.querySelectorAll('#lightModeSeg [data-light-mode]').forEach(b => { const m = b.dataset.lightMode; b.textContent = lbl[m]; b.classList.toggle('on', m === mode); b.setAttribute('aria-checked', m === mode ? 'true' : 'false'); b.setAttribute('role', 'radio'); });
      document.getElementById('txtLightMode').textContent = mode === 'auto'
        ? L(`${SJ.PHOTO_ON}:00–${SJ.PHOTO_OFF}:00에 자동으로 켜지고 꺼져요`, `Turns on at ${SJ.PHOTO_ON}:00 and off at ${SJ.PHOTO_OFF}:00 by itself`, `${SJ.PHOTO_ON}:00–${SJ.PHOTO_OFF}:00に自動で点灯・消灯`)
        : !state.lightChosen ? L(`언제 들어와도 밝게 보여요 · 수초·이끼 계산은 하루 ${SJ.PHOTO_OFF - SJ.PHOTO_ON}시간 점등 기준이에요`, `Shown lit at any hour · plants and algae are worked out for ${SJ.PHOTO_OFF - SJ.PHOTO_ON} hours of light a day`, `いつ開いても明るく表示 · 水草とコケの計算は1日${SJ.PHOTO_OFF - SJ.PHOTO_ON}時間点灯が基準です`)
        : mode === 'on' ? L('점등 시간 밖에도 계속 켜져 있어요 · 감상이 끝나면 ⏰ 타이머로 돌려 주세요', 'Stays on outside the timer · switch back to ⏰ Timer when you are done', '点灯時間外も点いたまま · 見終わったら⏰ タイマーへ')
        : L('다시 바꿀 때까지 꺼져 있어요', 'Stays off until you change it', '変えるまで消灯したまま');
      const rq = document.getElementById('rngLightQuick'); if (document.activeElement !== rq) rq.value = state.lightBrightness;
      document.getElementById('txtLightBright').innerHTML = `☀️ ${L('밝기', 'Brightness', '明るさ')} <b>${state.lightBrightness}%</b>`;
      document.getElementById('txtLightFixture').textContent = none ? L('조명이 설치돼 있지 않아요', 'No light fitted', '照明がありません') : `${loc(lt.name).split(' (')[0].split('（')[0]} · ${lt.watts}W`;
      document.getElementById('btnLightGear').textContent = none ? L('조명 고르기 ›', 'Choose a light ›', '照明を選ぶ ›') : L('조명 바꾸기 ›', 'Change light ›', '照明を変える ›');
    }
    {   // while the time or preview panel is open, the home layer behind it is hidden so scrolling stays on the panel
      const open = CARE_PANELS.some(k => !document.getElementById(k).hidden);
      if (document.body.classList.contains('care-panel') !== open) { document.body.classList.toggle('care-panel', open); if (open) window.scrollTo({ top: 0 }); }
    }
    {
      const nTrim = plantsNeedingTrim().length;
      const bt = document.getElementById('btnTrim');
      bt.textContent = `✂️ ${L('트리밍', 'Trim', 'トリミング')}${nTrim ? ` (${nTrim})` : ''}`;
      bt.classList.toggle('has-trim', nTrim > 0);
      bt.title = L('자란 수초 다듬기', 'Trim grown plants', '伸びた水草を整える');
      bt.hidden = !state.plantItems.length;
      const bp = document.getElementById('btnPreview');
      bp.textContent = `📅 ${L('미리보기', 'Preview', '先を見る')}`;
      bp.title = L('1주~6개월 뒤 모습 미리보기', 'See the tank 1 week to 6 months ahead', '1週間〜6か月後の様子を見る');
      bp.classList.toggle('active', !document.getElementById('previewBar').hidden);
      bp.hidden = isTankEmpty();
    }
    {
      const vt = (id, txt, title, on, html) => { const b = document.getElementById(id); if (html) b.innerHTML = html; else b.textContent = txt; b.title = title; b.setAttribute('aria-label', title); if (on !== undefined) { b.classList.toggle('active', !!on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); } };
      vt('btnToggleGrid', '', state.showGrid ? L('눈금 안내 끄기', 'Hide grid', '目盛りを隠す') : L('눈금 안내 켜기', 'Show grid', '目盛りを表示'), state.showGrid, `${ic('grid')}<span class="vt-txt">${L('눈금', 'Grid', '目盛り')}</span>`);
      vt('btnZoomOut', '', L('축소', 'Zoom out', '縮小'), undefined, ic('minus'));
      vt('btnZoomIn', '', L('확대', 'Zoom in', '拡大'), undefined, ic('plus'));
      vt('btnFullTank', '', L('수조 전체 화면으로 보기', 'View the tank full screen', '水槽を全画面で見る'), undefined, `${ic('expand')}<span class="vt-lbl">${L('전체', 'Full', '全画面')}</span>`);
      vt('btnView3D', '', L('3D로 보기 (미리보기)', '3D view (preview)', '3Dで見る（プレビュー）'), undefined, `${ic('cube')}<span class="vt-lbl">3D</span>`);
      { const lk = document.getElementById('lookSwitch');   // 2D | 3D, on the tank itself
        if (lk) { lk.setAttribute('aria-label', L('화면 보기 방식', 'Tank view', '表示の切り替え'));
          const b3 = document.getElementById('btnLook3D'); if (b3) { b3.title = L('3D로 돌려 보기', 'Look around in 3D', '3Dで見回す'); b3.setAttribute('aria-label', b3.title); } } }
      vt('btnNatural', '', SJ.NATURAL ? L('기본 화면으로 보기', 'Back to the classic view', 'いつもの表示に戻す') : L('자연 라이브뷰로 보기 (햇빛·물결 빛·깊이감)', 'Natural live view (sunlight, rippling light, depth)', 'ナチュラルライブビュー（光・ゆらめき・奥行き）'), SJ.NATURAL, `${ic('waves')}<span class="vt-lbl">${L('자연광', 'Natural', '自然光')}</span>`);
      { const bk = document.getElementById('btnKeysHint'); if (bk) { bk.innerHTML = ic('keys'); bk.title = L('키보드 단축키 (?)', 'Keyboard shortcuts (?)', 'ショートカット (?)'); bk.setAttribute('aria-label', bk.title); } }
      vt('btnNvFull', '🌊', SJ.NATURAL ? L('기본 화면으로 보기', 'Back to the classic view', 'いつもの表示に戻す') : L('자연 라이브뷰로 보기', 'Natural live view', 'ナチュラルライブビュー'), SJ.NATURAL);
      vt('btnFsFill', '🖥️', SJ.FS_FILL ? L('수조 전체 보기', 'Show the whole tank', '水槽全体を表示') : L('화면 가득 채우기 (스크린세이버처럼)', 'Fill the screen (like a screen saver)', '画面いっぱいに表示'), SJ.FS_FILL);
      { const fx = document.getElementById('btnFullExit'); fx.title = L('전체 화면 닫기', 'Exit full screen', '全画面を閉じる'); fx.setAttribute('aria-label', fx.title); }
      vt('btnZoomReset', `${Math.round((state.zoom || 1) * 100)}%`, L('원래 크기', 'Reset zoom', '元の大きさ'));
    }

    document.getElementById('lblKpiVol').textContent = t('kpiVol');
    document.getElementById('lblKpiTempPh').textContent = t('kpiTempPh');
    document.getElementById('lblKpiFlow').textContent = t('kpiFlow');
    document.getElementById('lblKpiDo').textContent = t('kpiDo');
    document.getElementById('lblKpiStock').textContent = t('kpiStock');
    document.getElementById('lblKpiPower').textContent = t('kpiPower');

    document.getElementById('btnStep1').textContent = L('+1시간', '+1 h', '+1時間');
    document.getElementById('btnStep6').textContent = L('+6시간', '+6 h', '+6時間');
    document.getElementById('btnStep24').textContent = L('+1일', '+1 day', '+1日');
    document.getElementById('btnStep168').textContent = L('+7일', '+7 days', '+7日');
    document.getElementById('btnAutoCare').textContent = state.autoCare
      ? L('🤖 자동 관리 켜짐 · 시간이 흐르면 하루 1번 먹이, 7일마다 50% 환수', '🤖 Auto care on · food once a day, a 50% water change every 7 days', '🤖 自動管理 オン · 1日1回給餌、7日ごとに50%換水')
      : L('✋ 자동 관리 꺼짐 · 먹이·환수는 직접 해요', '✋ Auto care off · you feed and change water yourself', '✋ 自動管理 オフ · 給餌・換水は自分で');
    document.getElementById('btnAutoCare').classList.toggle('off', !state.autoCare);
    {
      const b = document.getElementById('btnDoseNH3');
      b.hidden = !(SJ.isCycling() && !Object.values(state.stockCounts).some(n => n > 0));
      b.textContent = L('🧪 암모니아 2ppm 넣기 · 물고기 없는 물잡이 (박테리아 먹이)', '🧪 Dose ammonia to 2 ppm · fishless cycle (feeds the bacteria)', '🧪 アンモニアを2ppm入れる · 魚なし立ち上げ（バクテリアの餌）');
    }
    document.getElementById('btnNewCycle').textContent = !(state.selectedFilterIds || []).length
      ? L('🧫 새 어항 물잡이 체험 · 여과기를 먼저 골라 주세요', '🧫 Try a new-tank cycle · choose a filter first', '🧫 新規水槽の立ち上げ体験 · 先にろ過器を選んでください')
      : SJ.isCycling()
      ? L(`🧫 물잡이 중 · 박테리아 ${Math.round(state.cycleMaturity)}% (보통 3~5주) · 누르면 다 잡힌 어항으로`, `🧫 Cycling · bacteria ${Math.round(state.cycleMaturity)}% (usually 3–5 weeks) · tap for a cycled tank`, `🧫 立ち上げ中 · バクテリア ${Math.round(state.cycleMaturity)}%（通常3〜5週）· タップで立ち上げ済みに`)
      : state.cycleMaturity < 99.5   // a little lost to rinsing the filter: still a cycled tank
      ? L(`🧫 새 어항 물잡이 체험 · 지금 박테리아 ${Math.round(state.cycleMaturity)}% · 누르면 0%부터 시작해요`, `🧫 Try a new-tank cycle · bacteria now ${Math.round(state.cycleMaturity)}% · tap to start from 0%`, `🧫 新規水槽の立ち上げ体験 · 現在バクテリア${Math.round(state.cycleMaturity)}% · 押すと0%から`)
      : L('🧫 새 어항 물잡이 체험 · 박테리아 0%에서 시작해요', '🧫 Try a new-tank cycle · start from 0% bacteria', '🧫 新規水槽の立ち上げ体験 · バクテリア0%から');
    document.getElementById('btnResetDay').textContent = L('Day 1로', 'Day 1', 'Day 1へ');
    document.getElementById('txtTimeTitle').textContent = L('⏱️ 시간', '⏱️ Time', '⏱️ 時間');
    syncPhoto();
    document.getElementById('txtPhotoLabel').textContent = L('⏰ 점등 시간', '⏰ Light timer', '⏰ 点灯時間');
    {
      const sel = document.getElementById('selPhoto');
      const html = [8, 10, 12, 14].map(h => `<option value="${h}" ${SJ.PHOTO_ON === h ? 'selected' : ''}>${String(h).padStart(2, '0')}:00 – ${String(h + PHOTO_LEN).padStart(2, '0')}:00 (${L('8시간', '8 h', '8時間')})</option>`).join('');
      if (sel._h !== html) { sel.innerHTML = html; sel._h = html; }
    }
    document.getElementById('btnRealTime').textContent = state.autoSim && state._rtBack
      ? L('⏩ 빠르게 흐르는 중 · 멈추면 실시간으로 돌아가요', '⏩ Running fast · real time goes on when you stop', '⏩ 早送り中 · 停止するとリアルタイムに戻ります')
      : state.realTime
      ? L('🟢 실시간 켜짐 · 세팅한 때부터 실제로 흐른 시간만큼 어항 시간이 흘러요', '🟢 Real time on · tank time counts real time since you set it up', '🟢 リアルタイム オン · セットしてから実際に経った時間だけ水槽の時間が進みます')
      : L('⏸ 실시간 꺼짐 · 버튼을 누를 때만 시간이 흘러요', '⏸ Real time off · time moves only when you press a button', '⏸ リアルタイム オフ · ボタンを押したときだけ時間が進みます');
    document.getElementById('btnRealTime').classList.toggle('off', !state.realTime);
    document.getElementById('btnBreeding').textContent = state.breeding !== false
      ? L('🐣 번식 켜짐 · 조건이 맞는 암수는 새끼를 낳아요', '🐣 Breeding on · pairs breed when conditions are right', '🐣 繁殖オン · 条件が合うペアは子を産みます')
      : L('🚫 번식 꺼짐 · 마릿수가 늘지 않아요', '🚫 Breeding off · numbers stay as they are', '🚫 繁殖オフ · 数は増えません');
    document.getElementById('btnBreeding').classList.toggle('off', state.breeding === false);
    document.getElementById('btnRealMode').textContent = state.realMode
      ? L('☠️ 현실 모드 켜짐 · 병을 오래 방치하면 죽을 수 있어요', '☠️ Real mode on · fish left sick too long can die', '☠️ リアルモード オン · 病気を放置すると死ぬことがあります')
      : L('🛡️ 현실 모드 꺼짐 · 병이 깊어져도 죽지 않아요', '🛡️ Real mode off · sick fish never die', '🛡️ リアルモード オフ · 病気が重くても死にません');
    document.getElementById('btnRealMode').classList.toggle('off', !state.realMode);
    document.getElementById('txtTimeNote').textContent = L(`🌏 시각은 접속한 기기의 현지 시간${localTZ() ? `(${localTZ()})` : ''} 기준이에요. `, `🌏 Times follow your device's local time${localTZ() ? ` (${localTZ()})` : ''}. `, `🌏 時刻は端末の現地時間${localTZ() ? `（${localTZ()}）` : ''}基準です。`) + L('실시간이 켜져 있으면 창을 닫았다 다시 열어도 그동안 흐른 시간(최대 14일)이 반영돼요. 위 버튼으로 시간을 앞당겨 결과를 미리 볼 수도 있어요.', 'With real time on, the time you were away (up to 14 days) is applied when you come back. The buttons above fast-forward time.', 'リアルタイムがオンなら、閉じていた間の時間（最大14日）が再訪時に反映されます。上のボタンで時間を早送りできます。');
    document.getElementById('btnResetDay').title = L('세팅한 날로: 수초·생물 크기와 수질을 처음 상태로', 'Back to set-up day: plants, animals and water as they started', 'セットした日へ：水草・生体の大きさと水質を最初の状態に');
    document.getElementById('btnAutoSim').textContent = state.autoSim ? L('⏸ 멈춤', '⏸ Stop', '⏸ 停止') : L('▶ 빠르게', '▶ Fast', '▶ 早送り');
    document.getElementById('btnAutoSim').title = L('1초에 1시간씩 빠르게 진행', 'Run 1 hour per second', '1秒に1時間ずつ進める');
    document.getElementById('btnWaterChange').textContent = L('💧 환수', '💧 Water', '💧 換水');
    { const bh = document.getElementById('btnCareHome'); if (bh) bh.textContent = keptExample() ? L('‹ 예시 어항', '‹ Example', '‹ 見本の水槽') : L('‹ 내 어항', '‹ My tank', '‹ マイ水槽'); }
    {
      const selWc = document.getElementById('selWcPct');
      const wcPct = Math.round((Number(selWc?.value) || 0.5) * 100);
      document.getElementById('btnWaterChange').title = L(`물 ${wcPct}% 갈아 주기`, `Change ${wcPct}% of the water`, `水を${wcPct}%換える`);
      if (selWc) selWc.setAttribute('aria-label', L('환수 비율', 'Water change %', '換水割合'));
    }
    document.getElementById('btnBacteria').textContent = L('🧪 박테리아', '🧪 Bacteria', '🧪 バクテリア');
    {
      const bt = document.getElementById('btnTreat'); const n = sickCount();
      bt.hidden = !n;
      bt.textContent = (state.treatUntil || 0) >= state.simDay ? L(`💊 치료 중`, '💊 Treating', '💊 治療中') : L(`💊 치료 ${n}`, `💊 Treat ${n}`, `💊 治療 ${n}`);
      bt.title = L('아픈 물고기 치료하기', 'Treat the sick fish', '病魚を治療する');
    }
    {
      const bf = document.getElementById('btnFilterClean');
      const clog = Math.round((state.filterClog || 0) * 100);
      bf.hidden = !state.selectedFilterIds.length;
      bf.textContent = `🧰 ${L('여과기', 'Filter', 'ろ過器')}${clog >= 45 ? ' ⚠️' : ''}`;
      bf.title = L(`여과재 헹구기 · 지금 막힘 ${clog}%`, `Rinse the filter media · clogged ${clog}%`, `ろ材をすすぐ · 詰まり ${clog}%`);
      bf.classList.toggle('has-trim', clog >= 45);
    }

    document.getElementById('btnTankInfo').textContent = L('📋 상세', '📋 Details', '📋 詳細');
    document.getElementById('txtHomeLayoutTitle').textContent = L('🪴 레이아웃 변경', '🪴 Change Layout', '🪴 レイアウト変更');
    document.getElementById('txtHomeLayoutSub').textContent = L('수조 · 바닥재 · 장비 · 수초·구조물', 'Tank · Substrate · Gear · Plants', '水槽 · 底床 · 機器 · 水草・素材');
    document.getElementById('txtHomeFishTitle').textContent = L('🐟 생물 추가', '🐟 Add Livestock', '🐟 生体を追加');
    document.getElementById('txtHomeFishSub').textContent = L('궁합 확인 · 부족한 장비 안내', 'Compatibility · Missing gear', '相性チェック · 不足機器の案内');
    document.getElementById('btnShopBack').textContent = L('← 홈', '← Home', '← ホーム');
    document.getElementById('btnShopBackBottom').textContent = L('← 홈으로', '← Back to home', '← ホームへ');
    updateAutoSaveButton();
    updateThemeButton();
    document.getElementById('txtBrandName').textContent = L('수조다', 'Sujoda', 'Sujoda');
    document.getElementById('txtBrandMeaning').textContent = L('어항 시뮬레이터', 'aquarium simulator', '水槽シミュレーター');
    document.getElementById('txtBrandMeaning2').textContent = L(' · 수조를 다 담다', ' · all-in-one tank', ' · 水槽をまるごと');
    document.getElementById('txtAutoSaveTitle').textContent = L('⟳ 자동 저장 켜기', '⟳ Turn on auto-save', '⟳ 自動保存をオン');
    document.getElementById('btnAutoSaveCancel').textContent = L('취소', 'Cancel', 'キャンセル');
    document.getElementById('btnAutoSaveOn').textContent = L('주의 사항 확인, 켜기', 'Got it, turn on', '確認してオン');
    ['btnUndo', 'btnRedo', 'btnPhoto'].forEach(id => { const el = document.getElementById(id); if (el && el.title) el.setAttribute('aria-label', el.title); });
    document.getElementById('txtTankInfoTitle').textContent = L('📐 어항 상세 정보', '📐 Tank Details', '📐 水槽の詳細');
    document.getElementById('btnCloseTankInfo').textContent = t('close');
    document.getElementById('txtGearCheckTitle').textContent = L('🧰 장비 점검', '🧰 Equipment Check', '🧰 機器チェック');

    document.getElementById('txtFlowTitle').textContent = t('flowTitle');
    document.getElementById('txtFlowLegend').textContent = t('flowLegend');
    document.getElementById('txtDiagTitle').textContent = t('diagTitle');
    document.getElementById('txtFooter').textContent = t('footer');
    { const el = document.getElementById('txtCopy'); if (el) el.textContent = `© 2026–2027 ${L('수조다', 'Sujoda', 'Sujoda')}`; }
    document.getElementById('txtFooterNote').textContent = L('생물·장비·전기세 수치와 법 규정 안내는 참고용이며 실제와 다를 수 있어요 · 제품명은 비교용으로만 쓰였고 제조사와 무관합니다 · 저장한 세팅은 이 브라우저에만 보관돼요', 'Species, equipment, power-cost and legal notes are for reference only and may differ from reality · Product names are used for comparison only, no affiliation with manufacturers · Saved setups stay in this browser only', '生体・機材・電気代の数値や法規の案内は参考用で、実際と異なる場合があります・製品名は比較目的のみでメーカーとは無関係です・保存した設定はこのブラウザにのみ保存されます');
    document.getElementById('txtSummaryModalTitle').textContent = t('summaryModalTitle');
    document.getElementById('btnCloseSummaryModal').textContent = t('close');
    document.getElementById('btnCopySummary').textContent = t('copy');
    document.getElementById('btnCloseDetailModal').textContent = t('close');
  }

  function updateAllDisplays() {
    applyLanguageStaticLabels();
    const c = state.computed;
    const dims = getTankDims();
    const isEn = state.lang === 'en';
    const isJa = state.lang === 'ja';

    document.getElementById('kpiVolume').textContent = `${fmtVol(c.grossL)} / ${fmtVol(c.netL)}`;
    document.getElementById('kpiDimSub').textContent = isEn
      ? `${dims.w} × ${dims.d} × ${dims.h} cm (${Math.round(dims.w / 2.54)}×${Math.round(dims.d / 2.54)}×${Math.round(dims.h / 2.54)}")`
      : `${dims.w} × ${dims.d} × ${dims.h} cm`;
    document.getElementById('kpiTempPh').textContent = `${fmtTemp(c.temp)} · pH ${c.ph}`;
    document.getElementById('kpiHardness').textContent = `GH ${c.gh} · KH ${c.kh}`;
    [['kpiHardness', 'gh'], ['kpiTurnover', 'flow'], ['kpiStock', 'stock'], ['kpiCycleSub', 'cycle'], ['kpiTempPh', 'ph']].forEach(([id, k]) => { const x = document.getElementById(id); if (x) { x.dataset.term = k; x.tabIndex = 0; x.setAttribute('role', 'button'); } });
    document.getElementById('kpiTurnover').textContent = `${c.turnover}x / h`;
    document.getElementById('kpiFlowSub').textContent = isEn
      ? `Flow ${c.totalFlowLph} L/h · Bio ${c.bioCapacity}`
      : (isJa ? `流量 ${c.totalFlowLph} L/h · ろ過力 ${c.bioCapacity}` : `총 유량 ${c.totalFlowLph} L/h · 여과력 ${c.bioCapacity}`);

    document.getElementById('kpiDo').textContent = `${c.dissolvedO2} mg/L`;
    document.getElementById('kpiDoSub').textContent = isEn
      ? `${c.dissolvedO2 >= 5.5 ? 'O₂ Good' : 'O₂ Low'} · Algae ${Math.round(state.algaeLevel)}%`
      : (isJa ? `${c.dissolvedO2 >= 5.5 ? '酸素良好' : '酸素不足'} · コケ ${Math.round(state.algaeLevel)}%` : `${c.dissolvedO2 >= 5.5 ? '산소 양호' : '산소 부족'} · 이끼 ${Math.round(state.algaeLevel)}%`);

    document.getElementById('kpiStock').textContent = `${SJ.stockingText(c)} (${L(`${c.totalAnimals}마리`, `${c.totalAnimals}`, `${c.totalAnimals}匹`)})`;
    { const sl = SJ.stockLevel(c), sub = document.getElementById('kpiStockSub');
      sub.textContent = `${sl.label} · ${L('80%까지 여유, 100% 넘으면 과밀', 'roomy to 80%, overcrowded above 100%', '80%まで余裕、100%超は過密')}`; sub.classList.toggle('kpi-warn', sl.lv === 'warn' || sl.lv === 'bad'); }

    document.getElementById('kpiPower').textContent = `${L('지금', 'Now', '今')} ${c.totalWatts}W · ${L(`월 ${monthlyCostText()}`, `${monthlyCostText()}/mo`, `月${monthlyCostText()}`)}`;

    document.getElementById('kpiCycleSub').textContent = isEn
      ? `Bio Cycle ${Math.round(state.cycleMaturity)}%`
      : (isJa ? `サイクル成熟度 ${Math.round(state.cycleMaturity)}%` : `물잡이 성숙도 ${Math.round(state.cycleMaturity)}%`);

    {
      const hh = Math.floor(state.simHour), mm = Math.floor((state.simHour - hh) * 60);
      const tc = tankClock();
      document.getElementById('simClock').innerHTML = `<span class="rt-dot ${state.realTime && !isTankEmpty() ? '' : 'off'}"></span>Day ${tc.day} · ${String(tc.hh).padStart(2, '0')}:${String(tc.mm).padStart(2, '0')}`;
      document.getElementById('simClock').title = L(`현지 시각 기준${localTZ() ? ` (${localTZ()})` : ''} · 세팅 후 ${state.simDay - 1}일 ${hh}시간 ${mm}분`, `Your local time${localTZ() ? ` (${localTZ()})` : ''} · ${state.simDay - 1} d ${hh} h ${mm} min since set-up`, `現地時刻${localTZ() ? `（${localTZ()}）` : ''} · セットしてから${state.simDay - 1}日${hh}時間${mm}分`) + ' · ' + (state.realTime ? L('실시간으로 흐르는 중', 'running in real time', 'リアルタイムで進行中') : L('버튼으로만 진행', 'advances with the buttons', 'ボタンで進行'));
      const lv = (v, w, b) => v >= b ? 'bad' : (v >= w ? 'warn' : 'ok');
      const chip = (txt, tone = '') => {
        const go = (tone === 'warn' || tone === 'bad') ? 'report' : 'info';
        const tip = go === 'report' ? L('클릭해서 진단 리포트 보기', 'Click to open tank diagnosis', 'クリックして診断レポートを見る') : L('클릭해서 수조 상세 보기', 'Click to open tank details', 'クリックして水槽の詳細を見る');
        return `<button type="button" class="ts-chip${tone ? ' ' + tone : ''}" data-ts-go="${go}" title="${tip}">${txt}</button>`;
      };
      // color-coded live pills so temperature, pH, stocking, and water quality changes stand out immediately
      const chem = [];
      const activeSp = Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0).map(([id]) => SPECIES.find(x => x.id === id)).filter(Boolean);
      let tempTone = (c.temp < 14 || c.temp > 31) ? 'warn' : 'ok';
      let phTone = (c.ph < 5.5 || c.ph >= 8.6) ? 'warn' : 'ok';
      if (activeSp.length) {
        let tGap = 0, pGap = 0;
        activeSp.forEach(sp => {
          if (sp.temp) tGap = Math.max(tGap, sp.temp[0] - c.temp, c.temp - sp.temp[1]);
          if (sp.ph) pGap = Math.max(pGap, sp.ph[0] - c.ph, c.ph - sp.ph[1]);
        });
        tempTone = tGap > 3 ? 'bad' : (tGap > 0.4 ? 'warn' : 'ok');
        phTone = pGap > 0.8 ? 'bad' : (pGap > 0.15 ? 'warn' : 'ok');
      }
      chem.push(chip(`🌡️ ${fmtTemp(c.temp)}`, tempTone));
      chem.push(chip(`pH ${c.ph}`, phTone));
      if (c.totalAnimals > 0) chem.push(chip(`${L('수용', 'Stock', '収容')} ${c.stockingPctAdult - c.stockingPct >= 5 ? `${c.stockingPct}→${c.stockingPctAdult}` : c.stockingPct}%`, { bad: 'bad', warn: 'warn' }[SJ.stockLevel(c).lv] || 'ok'));
      if (state.ammonia >= 0.05) chem.push(chip(`${L('암모니아', 'Ammonia', 'アンモニア')} ${state.ammonia.toFixed(2)}`, lv(state.ammonia, 0.25, 1)));
      if (state.nitrite >= 0.05) chem.push(chip(`${L('아질산', 'Nitrite', '亜硝酸')} ${state.nitrite.toFixed(2)}`, lv(state.nitrite, 0.25, 1)));
      chem.push(chip(`${L('질산염', 'Nitrate', '硝酸塩')} ${Math.round(state.nitrate)}`, lv(state.nitrate, 40, 80)));
      chem.push(chip(`${L('이끼', 'Algae', 'コケ')} ${Math.round(state.algaeLevel)}%`, lv(state.algaeLevel, 30, 60)));
      { const nS = sickCount(); if (nS) chem.push(chip(`🤒 ${nS}`, Object.values(state.fishSick).some(x => x.sev >= 0.6) ? 'bad' : 'warn')); }
      if ((state.detritus || 0) >= 15) chem.push(chip(`${L('찌꺼기', 'Waste', '汚れ')} ${Math.round(state.detritus)}%`, lv(state.detritus, 45, 75)));
      document.getElementById('chemSummary').innerHTML = chem.join('');
      const dg = state.computed.diagnostics || [];
      const nb = dg.filter(d => d.level === 'bad').length, nw = dg.filter(d => d.level === 'warn').length;
      const rb = document.getElementById('btnReport');
      rb.innerHTML = nb ? `🩺<span class="rp-w"> ${L('위험', 'Alert', '危険')} </span>${nb}` : (nw ? `🩺<span class="rp-w"> ${L('주의', 'Check', '注意')} </span>${nw}` : `🩺 ${L('양호', 'OK', '良好')}`);
      rb.setAttribute('aria-label', rb.textContent.replace(/^🩺\s*/, L('어항 진단: ', 'Tank report: ', '水槽診断：')));
      rb.className = 'ts-report' + (nb ? ' bad' : (nw ? ' warn' : ''));
      rb.title = L('진단 리포트 열기', 'Open the tank report', '診断レポートを開く');
      document.body.classList.toggle('has-alert', nb > 0 || nw > 0);
      document.body.classList.toggle('has-bad', nb > 0);
    }
    renderFsHud();
    document.getElementById('chemNh3').textContent = isEn ? `NH₃: ${state.ammonia.toFixed(2)} ppm` : (isJa ? `NH₃ アンモニア: ${state.ammonia.toFixed(2)} ppm` : `NH₃ 암모니아: ${state.ammonia.toFixed(2)} ppm`);
    document.getElementById('chemNo2').textContent = isEn ? `NO₂: ${state.nitrite.toFixed(2)} ppm` : (isJa ? `NO₂ 亜硝酸: ${state.nitrite.toFixed(2)} ppm` : `NO₂ 아질산: ${state.nitrite.toFixed(2)} ppm`);
    document.getElementById('chemNo3').textContent = isEn ? `NO₃: ${state.nitrate.toFixed(1)} ppm` : (isJa ? `NO₃ 硝酸塩: ${state.nitrate.toFixed(1)} ppm` : `NO₃ 질산염: ${state.nitrate.toFixed(1)} ppm`);
    [['chemNh3', 'n'], ['chemNo2', 'n'], ['chemNo3', 'no3']].forEach(([id, k]) => { const x = document.getElementById(id); x.dataset.term = k; x.tabIndex = 0; x.setAttribute('role', 'button'); });
    document.getElementById('chemAlgae').textContent = isEn ? `🟢 Algae: ${Math.round(state.algaeLevel)}%` : (isJa ? `🟢 コケ: ${Math.round(state.algaeLevel)}%` : `🟢 이끼: ${Math.round(state.algaeLevel)}%`);

    document.getElementById('stageZoomBadge').textContent = t('zoomLabel')(state.zoom);
    document.body.classList.toggle('tank-lit', !!c.isLightActuallyOn);
    document.getElementById('lightStatusBadge').textContent = c.isLightActuallyOn ? (state.lightForceOn ? L(`💡 수동 점등 (${state.lightBrightness}%)`, `💡 On by hand (${state.lightBrightness}%)`, `💡 手動点灯 (${state.lightBrightness}%)`) : t('lightOn')(state.lightBrightness))
      : (getLight().id === 'off' ? L('💡 조명 없음', '💡 No light', '💡 照明なし') : state.nightMode ? L('🌙 조명 꺼짐', '🌙 Lights off', '🌙 消灯中') : (state.realTime && !isTankEmpty() ? L(`🌙 소등 시간 · ${SJ.PHOTO_ON}:00 점등`, `🌙 Lights off · on at ${SJ.PHOTO_ON}:00`, `🌙 消灯中 · ${SJ.PHOTO_ON}:00 点灯`) : t('lightOff')));

    // phones: the row under the tank also holds undo / redo, so the badge has a short form there
    document.getElementById('lightStatusBadge').dataset.short = c.isLightActuallyOn ? `${state.lightForceOn ? '💡' : '☀️'} ${state.lightBrightness}%`
      : (getLight().id === 'off' ? L('💡 없음', '💡 None', '💡 なし') : state.nightMode ? L('🌙 꺼짐', '🌙 Off', '🌙 消灯') : (state.realTime && !isTankEmpty() ? `🌙 → ${SJ.PHOTO_ON}:00` : L('🌙 소등', '🌙 Off', '🌙 消灯')));

    renderDiagnostics();
    renderEvents();
    renderPreviewBar();
    renderHomeStock();
    drawFlowBlueprintDiagram();
    renderGearGaps();
    SJ.renderTankWeightBox?.();
  }

  function renderDiagnostics() {
    const listEl = document.getElementById('diagList');
    const badgeEl = document.getElementById('diagBadge');
    if (!listEl || !badgeEl) return;

    const diags = state.computed.diagnostics;
    const badCount = diags.filter(d => d.level === 'bad').length;
    const warnCount = diags.filter(d => d.level === 'warn').length;
    const isEn = state.lang === 'en';
    const isJa = state.lang === 'ja';

    if (badCount > 0) {
      badgeEl.textContent = isEn ? `Alert ${badCount}` : (isJa ? `危険 ${badCount}件` : `위험 ${badCount}건`);
      badgeEl.style.color = 'var(--red)';
    } else if (warnCount > 0) {
      badgeEl.textContent = isEn ? `Notice ${warnCount}` : (isJa ? `注意 ${warnCount}件` : `주의 ${warnCount}건`);
      badgeEl.style.color = 'var(--amber)';
    } else if (isTankEmpty()) {
      badgeEl.textContent = isEn ? 'Empty tank' : (isJa ? '空の水槽' : '빈 어항');
      badgeEl.style.color = 'var(--muted)';
    } else {
      badgeEl.textContent = isEn ? 'Optimal' : (isJa ? '最適状態' : '최적 상태');
      badgeEl.style.color = 'var(--green)';
    }

    listEl.innerHTML = diags.map(d => `<div class="diag-item ${d.level}">${d.text}${d.more || ''}</div>`).join('');
    // something is wrong: what it is comes right under the numbers, ahead of the trend chart (otherwise it sat a screen further down)
    { const chart = document.getElementById('chemChartBox'); if (chart && typeof chart.before === 'function' && chart.parentNode && chart.parentNode === listEl.parentNode) { if (badCount > 0 || warnCount > 0) chart.before(listEl); else chart.after(listEl); } }
    const actEl = document.getElementById('reportActions');
    if (actEl) {
      const acts = [];
      const gaps = typeof SJ.getTankGearGaps === 'function' ? SJ.getTankGearGaps().filter(g => g && g.action && g.action.kind && g.action.id) : [];
      if (gaps.length) acts.push(`<button type="button" class="btn btn-teal btn-sm" data-report-act="autofix">✨ ${L(`부족 장비 맞추기 (${gaps.length})`, `Auto-fix gear (${gaps.length})`, `不足機材を自動設定 (${gaps.length})`)}</button>`);
      const stockEntries = Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0);
      const isShrimpOnly = stockEntries.length > 0 && stockEntries.every(([id]) => (SPECIES.find(s => s.id === id) || {}).cat === 'shrimp');
      if (state.ammonia >= 0.25 || state.nitrite >= 0.25 || state.nitrate >= 35 || (state.detritus || 0) >= 45) {
        acts.push(`<button type="button" class="btn btn-sm" data-report-act="wc">💧 ${isShrimpOnly ? L('20% 환수 실행 (새우 안전)', '20% Water change (shrimp-safe)', '20%換水を実行（エビ安心）') : L('50% 환수 실행', '50% Water change', '50%換水を実行')}</button>`);
      }
      if ((state.plantItems || []).length === 0 && state.liquidFert) acts.push(`<button type="button" class="btn btn-sm" data-report-act="fertoff">🧪 ${L('액비 끄기', 'Turn fert OFF', '液肥をオフ')}</button>`);
      if ((state.algaeLevel || 0) >= 30) acts.push(`<button type="button" class="btn btn-sm" data-report-act="algae">🧽 ${L('이끼 청소', 'Clean algae', 'コケ掃除')}</button>`);
      if ((state.filterClog || 0) >= 0.45 || state.computed.needsRinse) acts.push(`<button type="button" class="btn btn-sm" data-report-act="filter">🧰 ${L('여과기 청소', 'Rinse filter', 'ろ過器掃除')}</button>`);
      if (plantsNeedingTrim().length > 0) acts.push(`<button type="button" class="btn btn-sm" data-report-act="trim">✂️ ${L('수초 트리밍', 'Trim plants', '水草トリミング')}</button>`);
      if (sickCount() > 0) acts.push(`<button type="button" class="btn btn-sm" data-report-act="treat">💊 ${L('질병 치료', 'Treat fish', '治療を開始')}</button>`);
      if (badCount > 0 || warnCount > 0 || (state.algaeLevel || 0) >= 30 || sickCount() > 0) {
        acts.push(`<button type="button" class="btn btn-sm" data-report-act="symptom">🩺 ${L('응급·이끼 처방 ›', 'Troubleshoot guide ›', '緊急・コケ処方 ›')}</button>`);
      }
      if (!isTankEmpty()) acts.push(`<button type="button" class="btn btn-sm" data-report-act="info">📋 ${L('어항 상세·장비 ›', 'Tank details ›', '水槽の詳細 ›')}</button>`);
      actEl.hidden = !acts.length;
      actEl.innerHTML = acts.join('');
    }
    const chBox = document.getElementById('chemChartBox');
    if (chBox) {
      const parts = [];
      if (typeof SJ.renderChemChartHTML === 'function') parts.push(SJ.renderChemChartHTML());
      if (state.plantItems.length && typeof SJ.renderPlantBalanceHTML === 'function') parts.push(SJ.renderPlantBalanceHTML());
      if (typeof SJ.renderZoneBalanceHTML === 'function') parts.push(SJ.renderZoneBalanceHTML());
      chBox.innerHTML = parts.filter(Boolean).join('');
    }
  }

  function renderLogs() {
    const box = document.getElementById('logBox');
    if (!box) return;
    box.innerHTML = state.logs.map(l => `<div>${typeof l === 'string' ? l : `[${l.s}] ${t(l.k)}`}</div>`).join('');
  }

  function openDetailModal(kind, id, opts) {
    const modal = document.getElementById('detailModal');
    const titleEl = document.getElementById('detailModalTitle');
    const bodyEl = document.getElementById('detailModalBody');
    if (!modal || !titleEl || !bodyEl) return;
    if (opts && 'returnTo' in opts) state._detailReturn = opts.returnTo || null;
    else if (!state.detailOpen || state.detailOpen.kind !== kind || state.detailOpen.id !== id) state._detailReturn = null;
    state.detailOpen = { kind, id };
    const retBtnHTML = state._detailReturn === 'find'
      ? `<button type="button" class="btn btn-sm" data-detail-return="find">← ${L('탐어로 돌아가기', 'Back to Field Guide', '採集ガイドへ戻る')}</button>`
      : (state._detailReturn === 'tools'
        ? `<button type="button" class="btn btn-sm" data-detail-return="tools">← ${L('합사 추천으로 돌아가기', 'Back to Tankmates', '混泳おすすめへ戻る')}</button>`
        : (state._detailReturn === 'preset'
          ? `<button type="button" class="btn btn-sm" data-detail-return="preset">← ${L('추천 세팅으로 돌아가기', 'Back to Setups', 'おすすめセットへ戻る')}</button>`
          : ''));

    const isEn = state.lang === 'en';
    const isJa = state.lang === 'ja';
    const guideHref = `${state.lang === 'ko' ? '' : state.lang + '/'}guide.html#${encodeURIComponent(id)}`;

    if (kind === 'fish') {
      const sp = SPECIES.find(s => s.id === id);
      if (!sp) return;
      const cnt = state.stockCounts[sp.id] || 0;
      const fav = isFav('fish', sp.id);
      titleEl.textContent = `🐟 ${loc(sp.name)}`;
      const flowText = sp.flowPref === 'low'
        ? (isEn ? 'Low / Gentle' : (isJa ? '弱流（穏やか）' : '약한 수류 선호'))
        : (sp.flowPref === 'high'
          ? (isEn ? 'High / Stream' : (isJa ? '強流（渓流）' : '강한 여울 수류 선호'))
          : (isEn ? 'Moderate' : (isJa ? '中程度の水流' : '보통~약한 수류')));
      const dietText = sp.diet === 'carnivore'
        ? (isEn ? 'Carnivore' : (isJa ? '肉食性' : '육식성'))
        : (sp.diet === 'herbivore' ? (isEn ? 'Herbivore / Algae' : (isJa ? '草食・コケ食' : '초식·이끼식')) : (isEn ? 'Omnivore' : (isJa ? '雑食性' : '잡식성')));
      const sizeDisp = isEn ? `${sp.sizeCm} cm (${(sp.sizeCm / 2.54).toFixed(1)}")` : `${sp.sizeCm} cm`;
      const tempDisp = isEn ? `${sp.temp[0]}–${sp.temp[1]}°C (${Math.round(sp.temp[0] * 9 / 5 + 32)}–${Math.round(sp.temp[1] * 9 / 5 + 32)}°F)` : `${sp.temp[0]} ~ ${sp.temp[1]} °C`;

      bodyEl.innerHTML = `
        <div class="detail-hero">
          <canvas id="detailArtCanvas" class="detail-canvas" width="336" height="252" data-thumb-kind="${kind}" data-thumb-id="${id}"></canvas>
          <div>
            <div style="font-size:15px;font-weight:800;">${loc(sp.name)}</div>
            <div style="font-size:12px;color:var(--teal);margin-top:3px;">${isEn ? 'Current in tank' : (isJa ? '現在の導入数' : '현재 수조 입수')}: <strong>${cnt}</strong>${cnt ? (() => { const c = sexCounts(sp.id); const pg = Object.keys(state.fishPreg || {}).filter(k => k.startsWith(sp.id + '_')).length; return ` · <span class="sx-m">♂${c.m}</span> <span class="sx-f">♀${c.f}</span>${c.fry ? ` · ${L('새끼', 'young', '稚魚')} ${c.fry}` : ''}${pg ? ` · ${L('임신·포란', 'carrying', '妊娠・抱卵')} ${pg}` : ''}`; })() : ''}</div>
            <div class="detail-meta-acts">
              <button type="button" class="btn btn-sm ${fav ? 'btn-teal' : ''}" data-modal-fav-group="fish" data-modal-fav-id="${sp.id}">${fav ? '★' : '☆'} ${L('찜', 'Favorite', 'お気に入り')}</button>
              <a class="detail-guide-lnk" href="${guideHref}" target="_blank" rel="noopener">📖 ${L('도감 사육 정보 →', 'Full guide entry →', '図鑑の詳細 →')}</a>
            </div>
          </div>
        </div>
        <div class="detail-sex">
          <div class="detail-sex-title">♂♀ ${L('암수 구별', 'Telling males from females', 'オス・メスの見分け方')}${sexDiffers(sp) ? ` <small>${L('· 차이를 보여 주는 그림', '· drawing to show the difference', '・違いを示すイラスト')}</small>` : ''}</div>
          ${sexDiffers(sp) ? `<div class="detail-sex-art"><figure><canvas id="detailSexM" width="220" height="140"></canvas><figcaption class="sx-m">♂ ${L('수컷', 'Male', 'オス')}</figcaption></figure><figure><canvas id="detailSexF" width="220" height="140"></canvas><figcaption class="sx-f">♀ ${L('암컷', 'Female', 'メス')}</figcaption></figure></div>` : ''}
          <div class="detail-sex-text">${sexHintText(sp)}</div>
        </div>
        <div class="detail-grid">
          <div class="detail-stat"><div class="detail-stat-k">${isEn ? 'Adult Size' : (isJa ? '体長目安' : '성어 크기')}</div><div class="detail-stat-v">${sizeDisp}</div></div>
          <div class="detail-stat"><div class="detail-stat-k">${isEn ? 'Temp Range' : (isJa ? '適正水温' : '적정 수온')}</div><div class="detail-stat-v">${tempDisp}</div></div>
          <div class="detail-stat"><div class="detail-stat-k">${isEn ? 'pH Range' : (isJa ? '適正pH' : '적정 pH')}</div><div class="detail-stat-v">${sp.ph[0]} ~ ${sp.ph[1]}</div></div>
          <div class="detail-stat"><div class="detail-stat-k">${isEn ? 'Flow & Diet' : (isJa ? '水流・食性' : '수류 & 식성')}</div><div class="detail-stat-v">${flowText} · ${dietText}</div></div>
        </div>
        ${renderCompatDetailHTML(sp)}
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;flex-wrap:wrap;align-items:center;">
          ${retBtnHTML ? `<span style="margin-right:auto;">${retBtnHTML}</span>` : ''}
          ${cnt >= 2 ? `<button type="button" class="btn btn-sm" data-modal-fish-zero="${sp.id}" title="${L('이 어종 모두 비우기', 'Clear all of this species', 'すべて外す')}">0</button>` : ''}
          <button type="button" class="btn btn-sm" data-modal-fish-delta="-1" data-modal-fish-id="${sp.id}">－ 1</button>
          <button type="button" class="btn btn-sm sx-m" data-modal-fish-sex="m" data-modal-fish-id="${sp.id}">＋ ♂</button>
          <button type="button" class="btn btn-sm sx-f" data-modal-fish-sex="f" data-modal-fish-id="${sp.id}">＋ ♀</button>
          ${(sp.schooling || sp.cat === 'shrimp' || sp.sizeCm <= 5) ? `<button type="button" class="btn btn-sm sx-bulk" data-modal-fish-delta="5" data-modal-fish-id="${sp.id}">＋ 5</button>` : ''}
          <button type="button" class="btn btn-primary btn-sm" data-modal-fish-delta="1" data-modal-fish-id="${sp.id}">＋ 1</button>
        </div>
      `;
      modal.classList.add('open');
      const dCvs = document.getElementById('detailArtCanvas');
      if (dCvs) {
        const dCtx = dCvs.getContext('2d');
        dCtx.clearRect(0, 0, dCvs.width, dCvs.height);
        dCtx.save();
        dCtx.translate(dCvs.width / 2, dCvs.height / 2);
        drawFishIllustration(dCtx, sp, dCvs.width * 0.78, dCvs.height * 0.78);
        dCtx.restore();
      }
      const drawDetailSex = (sp0) => {
        [['detailSexM', 'm'], ['detailSexF', 'f']].forEach(([cid, sx]) => {   // adult male and female side by side
          const cv = document.getElementById(cid); if (!cv) return;
          const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.save(); g.translate(cv.width / 2, cv.height / 2);
          const T = sexTraits(sp0, sx, true, null);
          const rs = SJ.REAL_SPRITES?.[sp0.id];
          const look = Object.assign({}, sp0, { _sex: sx, _forceVec: !!(rs && rs.m?.url === rs.f?.url), _prof: T.prof || undefined, _marks: T.marks || undefined, _plain: !!T.plain, color: T.color || sp0.color, finColor: T.fin || sp0.finColor });
          const k = Math.min(1.15, T.scale);
          drawFishIllustration(g, look, cv.width * 0.8 * k, cv.height * 0.8 * k);
          g.restore();
        });
      };
      drawDetailSex(sp);
      SJ.redrawDetailArt = () => {
        if (state.detailOpen?.kind !== 'fish' || !document.getElementById('detailModal')?.classList.contains('open')) return;
        const sp0 = SPECIES.find(x => x.id === state.detailOpen.id);
        if (sp0) drawDetailSex(sp0);
      };
    } else {
      const item = kind === 'hardscape' ? HARDSCAPES.find(h => h.id === id) : PLANTS.find(p => p.id === id);
      if (!item) return;
      const cnt = kind === 'hardscape' ? state.hardscapeItems.filter(x => x.id === id).length : (state.plantCounts[id] || 0);
      const fav = isFav('layout', id);
      titleEl.textContent = `${kind === 'hardscape' ? '🪨' : '🌿'} ${loc(item.name)}`;
      bodyEl.innerHTML = `
        <div class="detail-hero">
          <canvas id="detailArtCanvas" class="detail-canvas" width="336" height="252" data-thumb-kind="${kind}" data-thumb-id="${id}"></canvas>
          <div>
            <div style="font-size:15px;font-weight:800;">${loc(item.name)}</div>
            <div style="font-size:12px;color:var(--muted);margin-top:4px;">${loc(item.desc)}</div>
            <div style="font-size:12px;color:var(--teal);margin-top:4px;">${isEn ? 'Placed count' : (isJa ? '配置数' : '현재 배치 수')}: <strong>${cnt}</strong></div>
            <div class="detail-meta-acts">
              <button type="button" class="btn btn-sm ${fav ? 'btn-teal' : ''}" data-modal-fav-group="layout" data-modal-fav-id="${id}">${fav ? '★' : '☆'} ${L('찜', 'Favorite', 'お気に入り')}</button>
              <a class="detail-guide-lnk" href="${guideHref}" target="_blank" rel="noopener">📖 ${L('도감 보기 →', 'Guide entry →', '図鑑を見る →')}</a>
            </div>
          </div>
        </div>
        <div class="detail-grid">
          ${kind === 'hardscape' ? `
            <div class="detail-stat"><div class="detail-stat-k">${isEn ? 'Volume Displacement' : (isJa ? '体積（水量減）' : '수조 부피 점유')}</div><div class="detail-stat-v">${item.volL} L</div></div>
            <div class="detail-stat"><div class="detail-stat-k">${isEn ? 'pH Effect' : (isJa ? 'pH影響' : 'pH 영향')}</div><div class="detail-stat-v">${item.phDelta >= 0 ? '+' : ''}${item.phDelta}</div></div>
          ` : `
            <div class="detail-stat"><div class="detail-stat-k">${isEn ? 'Light Requirement' : (isJa ? '要求光量' : '권장 광량')}</div><div class="detail-stat-v">${loc(item.lightNeed)}</div></div>
            <div class="detail-stat"><div class="detail-stat-k">CO₂</div><div class="detail-stat-v">${loc(item.co2Need)}</div></div>
          `}
        </div>
        ${renderFitDetailHTML(kind, id)}
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;flex-wrap:wrap;align-items:center;">
          ${retBtnHTML ? `<span style="margin-right:auto;">${retBtnHTML}</span>` : ''}
          <button type="button" class="btn btn-sm" data-modal-layout-delta="-1" data-modal-layout-kind="${kind}" data-modal-layout-id="${id}">－ 1</button>
          <button type="button" class="btn btn-primary btn-sm" data-modal-layout-delta="1" data-modal-layout-kind="${kind}" data-modal-layout-id="${id}">＋ 1</button>
        </div>
      `;
      modal.classList.add('open');
      const dCvs = document.getElementById('detailArtCanvas');
      if (dCvs) {
        const dCtx = dCvs.getContext('2d');
        dCtx.clearRect(0, 0, dCvs.width, dCvs.height);
        if (!(SJ.drawRealThumb && SJ.drawRealThumb(dCtx, kind, id, dCvs.width, dCvs.height))) {
          dCtx.save();
          dCtx.translate(dCvs.width / 2, dCvs.height / 2);
          if (kind === 'hardscape') drawHardscapeIllustration(dCtx, id, dCvs.width * 0.72, dCvs.height * 0.72);
          else drawPlantIllustration(dCtx, id, dCvs.width * 0.72, dCvs.height * 0.72);
          dCtx.restore();
        }
      }
    }
  }

  // long equipment lists: chosen + best-fitting items first, the rest behind "show all"
  const GEAR_SHOW = 6;
  function gearVisible(key, list, rank) {
    const isOn = (x) => key === 'filter' ? state.selectedFilterIds.includes(x.id) : (key === 'air' ? state.airPumpId === x.id : (key === 'wave' ? state.wavePumpId === x.id : (key === 'light' ? state.lightId === x.id : false)));
    const sorted = list.map((x, i) => ({ x, i, r: isOn(x) ? -1 : rank(x) })).sort((a, b) => a.r - b.r || a.i - b.i).map(o => o.x);
    return state.gearShowAll?.[key] ? sorted : sorted.slice(0, Math.max(GEAR_SHOW, sorted.filter(isOn).length));
  }
  function gearMoreBtn(key, total) {
    if (total <= GEAR_SHOW) return '';
    const all = !!state.gearShowAll?.[key];
    return `<button type="button" class="gear-more" data-gear-more="${key}">${all ? L('▲ 추천만 보기', '▲ Show recommended only', '▲ おすすめだけ表示') : L(`▼ 전체 보기 (${total}개)`, `▼ Show all (${total})`, `▼ すべて表示（${total}件）`)}</button>`;
  }
  const gearShowBask = () => Object.entries(state.stockCounts).some(([sid, n]) => n > 0 && SPECIES.find(x => x.id === sid)?.cat === 'turtle') || state.hardscapeItems.some(it => BASK_IDS.has(it.id)) || state.baskLampId !== 'none';
  function gearStepList(showBask) {
    const fl = state.selectedFilterIds.map(id => FILTERS.find(f => f.id === id)).filter(Boolean);
    const short = (o) => loc(o?.name).split(' (')[0].split('（')[0];
    const steps = [
      { id: 'filter', label: () => L('🧽 여과', '🧽 Filter', '🧽 ろ過'), sum: () => fl.length ? `${state.computed.turnover}${L('회/h', 'x/h', '回/h')}` : L('선택 전', 'not set', '未選択') },
      { id: 'flow', label: () => L('🌀 수류', '🌀 Flow', '🌀 水流'), sum: () => getWavePump().id === 'none' ? L('없음', 'none', 'なし') : `${state.wavePump.power}%` },
      { id: 'air', label: () => L('🫧 기포', '🫧 Air', '🫧 エア'), sum: () => state.airPumpId === 'none' ? L('없음', 'none', 'なし') : short(getAirPump()) },
      { id: 'heat', label: () => L('🌡️ 수온', '🌡️ Heat', '🌡️ 水温'), sum: () => `${state.computed.temp}°C` },
      { id: 'light', label: () => L('💡 조명', '💡 Light', '💡 照明'), sum: () => state.lightId === 'off' ? L('없음', 'none', 'なし') : `${state.lightBrightness}%` }
    ];
    // CO₂ & fertiliser are for planted tanks: hidden in a turtle set-up unless already in use
    if (!showBask || state.co2Mode !== 'none' || state.liquidFert) steps.push({ id: 'co2', label: () => L('🌿 CO₂', '🌿 CO₂', '🌿 CO₂'), sum: () => state.co2Mode === 'none' ? (state.liquidFert ? L('비료만', 'fert only', '肥料のみ') : L('없음', 'none', 'なし')) : `${state.co2Bps}bps` });
    if (showBask) steps.push({ id: 'bask', label: () => L('🐢 거북 램프', '🐢 Turtle lamp', '🐢 カメ用ランプ'), sum: () => getBaskLamp().id === 'none' ? L('없음', 'none', 'なし') : `${getBaskLamp().watts}W` });
    return steps;
  }

  const fishMoreOpen = new Set();   // animals whose extra buttons are open in the list
  function renderControlTab() {
    const container = document.getElementById('tabContent');
    if (!container) return;
    const chipX = container.querySelector?.('.quick-chips.one-row')?.scrollLeft || 0;   // the chip row keeps its place when the list is drawn again
    if (chipX) setTimeout(() => { const q = container.querySelector('.quick-chips.one-row'); if (q) q.scrollLeft = chipX; }, 0);
    // park the flow card before the tab HTML is replaced, so it isn't destroyed with it
    const flowCard = document.getElementById('flowCard');
    if (flowCard && flowCard.parentElement?.id !== 'flowParking') document.getElementById('flowParking').appendChild(flowCard);
    const isEn = state.lang === 'en';
    const isJa = state.lang === 'ja';

    renderShopChrome();
    syncWiringAuto();

    if (state.mainTab === 'tank') {
      container.innerHTML = renderTankSizeHTML() + renderTankAdviceHTML();
      mountFlowDiagram();
      return;
    }
    if (state.mainTab === 'substrate') {
      container.innerHTML = renderSubstrateHTML();
      drawSubstrateSwatches();
    } else if (state.mainTab === 'gear') {
      // equipment in small steps instead of one long scroll: filter → air → heater → light & CO₂ → (turtle lamp)
      const gSteps = gearStepList(gearShowBask());
      if (!gSteps.some(g => g.id === state.gearStep)) state.gearStep = 'filter';
      const gi = gSteps.findIndex(g => g.id === state.gearStep);
      const gearBar = `<div class="gear-steps n${gSteps.length}" role="tablist">${gSteps.map((g, i) => `<button type="button" role="tab" class="gear-step ${g.id === state.gearStep ? 'on' : ''}" data-gear-step="${g.id}" aria-selected="${g.id === state.gearStep}"><b>${i + 1}</b> ${g.label()}<small>${g.sum()}</small></button>`).join('')}</div>`;
      const gearNext = gi < gSteps.length - 1
        ? `<button type="button" class="gear-next" data-gear-step="${gSteps[gi + 1].id}">${L('다음', 'Next', '次へ')}: ${gSteps[gi + 1].label()} →</button>` : '';
      const SECT = {
        filter: () => `
        ${renderFiltrationCheckHTML()}
        <div class="section-block">
          <div class="section-label">
            <span>${isEn ? 'Filters (Multi-select)' : (isJa ? 'ろ過器選択（複数可）' : '여과기 선택 (복수 조합 가능)')}</span>
            <span>${state.computed.totalFlowLph} L/h</span>
          </div>
          <div class="grid-2">
            ${gearVisible('filter', FILTERS, (f) => { const t = f.lph / Math.max(1, state.computed.netL || 1); return t >= 4 && t <= 10 ? 0 : (t > 10 ? 1 : 2); }).map(f => {
              const active = state.selectedFilterIds.includes(f.id);
              return `
                <button type="button" class="choice-card ${active ? 'active' : ''}" data-filter-id="${f.id}">
                  <span class="choice-title">${active ? '✅ ' : ''}${loc(f.name)}</span>
                  <span class="choice-meta">${f.lph}L/h · Bio ${f.bio} · ${f.watts}W</span>
                  ${(() => { const net = Math.max(1, state.computed.netL || 1), t = f.lph / net;
                    return t >= 4 && t <= 10 ? `<span class="choice-meta" style="color:var(--c-ok)">👍 ${L('이 수조에 알맞음', 'Good fit for this tank', 'この水槽に適合')} · ${t.toFixed(1)}${L('회/h', 'x/h', '回/h')}</span>`
                      : t < 4 ? `<span class="choice-meta" style="color:var(--c-warn)">${L('용량 부족', 'Too small', '容量不足')} · ${t.toFixed(1)}${L('회/h', 'x/h', '回/h')}</span>`
                      : `<span class="choice-meta" style="color:var(--c-info)">${L('물살 강함', 'Strong flow', '水流が強い')} · ${t.toFixed(1)}${L('회/h', 'x/h', '回/h')}</span>`; })()}
                </button>
              `;
            }).join('')}
          </div>

          ${gearMoreBtn('filter', FILTERS.length)}
          ${state.selectedFilterIds.map(fid => {
            const f = FILTERS.find(x => x.id === fid);
            if (!f) return '';
            const fName = loc(f.name);
            if (f.type === 'canister') {
              const pos = ensureCanisterPosKey(fid);
              return `
                <div class="gear-pos-box">
                  <div style="font-size:12px;font-weight:700;color:var(--c-sky);">🔧 ${fName}</div>
                  <div class="grid-2">
                    <div class="field">
                      <label>${isEn ? 'Intake' : (isJa ? '入水口' : '입수구')}</label>
                      <select data-canister-intake="${fid}">
                        ${CANISTER_INTAKE_OPTS.map(o => `<option value="${o.id}" ${pos.intake === o.id ? 'selected' : ''}>${loc(o.label)}</option>`).join('')}
                      </select>
                    </div>
                    <div class="field">
                      <label>${isEn ? 'Outflow' : (isJa ? '排水口' : '출수구')}</label>
                      <select data-canister-outflow="${fid}">
                        ${CANISTER_OUTFLOW_OPTS.map(o => `<option value="${o.id}" ${pos.outflow === o.id ? 'selected' : ''}>${loc(o.label)}</option>`).join('')}
                      </select>
                    </div>
                    <div class="field">
                      <label>${isEn ? 'Outlet height' : (isJa ? '排水口の高さ' : '출수구 높이')}</label>
                      <select data-canister-height="${fid}">
                        ${[['top', L('수면 가까이', 'Near the surface', '水面近く')], ['mid', L('중간', 'Mid-water', '中層')], ['low', L('아래쪽', 'Low', '下層')]].map(([id, lb]) => `<option value="${id}" ${(pos.h || 'top') === id ? 'selected' : ''}>${lb}</option>`).join('')}
                      </select>
                    </div>
                  </div>
                </div>
              `;
            }
            const sameIdx = state.selectedFilterIds.filter(x => FILTERS.find(y => y.id === x)?.type === f.type).indexOf(fid);
            if (f.type === 'sponge') {
              const pKey = 'sponge_pos_' + fid;
              const val = state.filterPositions[pKey] || state.filterPositions.sponge_pos || 'left_rear';
              return `
                <div class="gear-pos-box">
                  <div class="field">
                    <label>🫧 ${fName}</label>
                    <select ${sameIdx === 0 ? 'id="selSpongePos"' : ''} data-filter-pos="${pKey}" data-filter-base="sponge_pos" data-filter-first="${sameIdx === 0 ? '1' : ''}">
                      <option value="left_rear" ${val === 'left_rear' ? 'selected' : ''}>${isEn ? 'Left Rear' : (isJa ? '左奥' : '좌측 후면')}</option>
                      <option value="center_rear" ${val === 'center_rear' ? 'selected' : ''}>${isEn ? 'Center Rear' : (isJa ? '中央奥' : '중앙 후면')}</option>
                      <option value="right_rear" ${val === 'right_rear' ? 'selected' : ''}>${isEn ? 'Right Rear' : (isJa ? '右奥' : '우측 후면')}</option>
                    </select>
                  </div>
                </div>
              `;
            }
            if (f.type === 'hob') {
              const pKey = 'hob_pos_' + fid;
              const val = state.filterPositions[pKey] || state.filterPositions.hob_pos || 'rear_center';
              return `
                <div class="gear-pos-box">
                  <div class="field">
                    <label>💧 ${fName}</label>
                    <select ${sameIdx === 0 ? 'id="selHobPos"' : ''} data-filter-pos="${pKey}" data-filter-base="hob_pos" data-filter-first="${sameIdx === 0 ? '1' : ''}">
                      <option value="rear_center" ${val === 'rear_center' ? 'selected' : ''}>${isEn ? 'Rear Center' : (isJa ? '背面中央' : '뒷면 중앙')}</option>
                      <option value="rear_left" ${val === 'rear_left' ? 'selected' : ''}>${isEn ? 'Rear Left' : (isJa ? '背面左' : '뒷면 좌측')}</option>
                      <option value="rear_right" ${val === 'rear_right' ? 'selected' : ''}>${isEn ? 'Rear Right' : (isJa ? '背面右' : '뒷면 우측')}</option>
                    </select>
                  </div>
                </div>
              `;
            }
            if (f.type === 'internal') {
              const pKey = 'internal_pos_' + fid;
              const val = state.filterPositions[pKey] || state.filterPositions.internal_pos || 'right_to_left';
              return `
                <div class="gear-pos-box">
                  <div class="field">
                    <label>🌊 ${fName}</label>
                    <select ${sameIdx === 0 ? 'id="selInternalPos"' : ''} data-filter-pos="${pKey}" data-filter-base="internal_pos" data-filter-first="${sameIdx === 0 ? '1' : ''}">
                      <option value="right_to_left" ${val === 'right_to_left' ? 'selected' : ''}>${isEn ? 'Right → Left' : (isJa ? '右 → 左' : '우측 → 좌측')}</option>
                      <option value="left_to_right" ${val === 'left_to_right' ? 'selected' : ''}>${isEn ? 'Left → Right' : (isJa ? '左 → 右' : '좌측 → 우측')}</option>
                    </select>
                  </div>
                  <div class="field"><label>${isEn ? 'Outlet height' : (isJa ? '排水口の高さ' : '출수구 높이')}</label><select ${sameIdx === 0 ? 'id="selInternalH"' : ''} data-filter-pos="internal_h_${fid}" data-filter-base="internal_h" data-filter-first="${sameIdx === 0 ? '1' : ''}">${[['top', L('수면 가까이', 'Near the surface', '水面近く')], ['mid', L('중간', 'Mid-water', '中層')], ['low', L('아래쪽', 'Low', '下層')]].map(([id, lb]) => `<option value="${id}" ${(state.filterPositions['internal_h_' + fid] || state.filterPositions.internal_h || 'top') === id ? 'selected' : ''}>${lb}</option>`).join('')}</select></div>
                </div>
              `;
            }
            if (f.type === 'overhead') {
              return `
                <div class="gear-pos-box">
                  <div style="font-size:12px;font-weight:700;color:var(--c-sky);">🏗️ ${fName}</div>
                  <div class="grid-2">
                    <div class="field"><label>${isEn ? 'Intake' : (isJa ? '入水' : '입수')}</label><select ${sameIdx === 0 ? 'id="selOverheadIn"' : ''} data-filter-pos="overhead_intake"><option value="left" ${state.filterPositions.overhead_intake === 'left' ? 'selected' : ''}>${L('좌측', 'Left', '左')}</option><option value="right" ${state.filterPositions.overhead_intake === 'right' ? 'selected' : ''}>${L('우측', 'Right', '右')}</option></select></div>
                    <div class="field"><label>${isEn ? 'Outflow' : (isJa ? '排水' : '출수')}</label><select ${sameIdx === 0 ? 'id="selOverheadOut"' : ''} data-filter-pos="overhead_outflow"><option value="right" ${state.filterPositions.overhead_outflow === 'right' ? 'selected' : ''}>${L('우측', 'Right', '右')}</option><option value="left" ${state.filterPositions.overhead_outflow === 'left' ? 'selected' : ''}>${L('좌측', 'Left', '左')}</option></select></div>
                  </div>
                </div>
              `;
            }
            if (f.type === 'sump') {
              return `
                <div class="gear-pos-box">
                  <div style="font-size:12px;font-weight:700;color:var(--c-sky);">🏛️ ${fName}</div>
                  <div class="grid-2">
                    <div class="field"><label>${isEn ? 'Overflow' : (isJa ? '入水' : '입수')}</label><select ${sameIdx === 0 ? 'id="selSumpIn"' : ''} data-filter-pos="sump_intake"><option value="left" ${state.filterPositions.sump_intake === 'left' ? 'selected' : ''}>${L('좌측', 'Left', '左')}</option><option value="right" ${state.filterPositions.sump_intake === 'right' ? 'selected' : ''}>${L('우측', 'Right', '右')}</option></select></div>
                    <div class="field"><label>${isEn ? 'Return' : (isJa ? '排水' : '출수')}</label><select ${sameIdx === 0 ? 'id="selSumpOut"' : ''} data-filter-pos="sump_outflow"><option value="right" ${state.filterPositions.sump_outflow === 'right' ? 'selected' : ''}>${L('우측', 'Right', '右')}</option><option value="left" ${state.filterPositions.sump_outflow === 'left' ? 'selected' : ''}>${L('좌측', 'Left', '左')}</option></select></div>
                    <div class="field"><label>${isEn ? 'Outlet height' : (isJa ? '排水口の高さ' : '출수구 높이')}</label><select ${sameIdx === 0 ? 'id="selSumpH"' : ''} data-filter-pos="sump_h">${[['top', L('수면 가까이', 'Near the surface', '水面近く')], ['mid', L('중간', 'Mid-water', '中層')], ['low', L('아래쪽', 'Low', '下層')]].map(([id, lb]) => `<option value="${id}" ${(state.filterPositions.sump_h || 'top') === id ? 'selected' : ''}>${lb}</option>`).join('')}</select></div>
                  </div>
                </div>
              `;
            }
            return '';
          }).join('')}
          <div id="flowDiagramSlot" class="flow-diagram-slot"></div>
        </div>
        `,
        flow: () => renderWavePumpHTML(),
        air: () => `
        ${renderAirPumpHTML()}
        `,
        heat: () => `
        <div class="section-block">
          <div class="section-label">
            <span>${isEn ? 'Temperature Control' : (isJa ? '水温コントロール' : '수온 제어 (히터 / 냉각기)')}</span>
            <span id="txtHeatTemp">${fmtTemp(state.computed.temp)}</span>
          </div>
          <div class="grid-2" id="heaterGrid">
            ${renderHeaterCardsHTML()}
          </div>
        </div>
        ${!getHeater().cooling && typeof SJ.renderCoolerCardsHTML === 'function' ? `
        <div class="section-block">
          <div class="section-label">
            <span>❄️ ${L('여름 냉각팬 · 보조 냉각기', 'Summer Cooling Fan / Chiller', '夏の冷却ファン・補助クーラー')}</span>
            <span>${SJ.getCooler && SJ.getCooler().id !== 'none' ? `−${SJ.getCooler().dropC}°C · ${SJ.getCooler().watts}W` : L('없음', 'Off', 'なし')}</span>
          </div>
          <div class="grid-2" id="coolerGrid">
            ${SJ.renderCoolerCardsHTML()}
          </div>
        </div>` : ''}
        <div class="section-block">
          <div class="section-label"><span>🏠 ${L('실내 온도', 'Room temperature', '室温')}</span><span id="txtRoomTemp">${fmtTemp(roomTempC())}</span></div>
          <input id="rngRoomTemp" type="range" min="5" max="35" step="1" value="${roomTempC()}" aria-label="${L('실내 온도', 'Room temperature', '室温')}">
          <div class="room-chips">
            ${(ROOM_CHIPS[state.lang] || ROOM_CHIPS.ko).map((v, i) => `<button type="button" class="room-chip ${roomTempC() === v ? 'active' : ''}" data-room-temp="${v}">${[L('겨울', 'Winter', '冬'), L('봄·가을', 'Spring/autumn', '春・秋'), L('여름', 'Summer', '夏')][i]} ${v}°C${state.lang === 'en' ? ` (${Math.round(v * 9 / 5 + 32)}°F)` : ''}</button>`).join('')}
          </div>
          <div id="heatBox">${renderHeatHTML()}</div>
        </div>
        `,
        light: () => `
        <div class="section-block">
          <div class="section-label">
            <span>💡 ${L('조명', 'Lighting', '照明')}</span>
            <span>${getLight().id === 'off' ? L('없음', 'none', 'なし') : `${getLight().watts}W`}</span>
          </div>
          ${getLight().id !== 'off' ? `
          <label class="gear-slider"><span>☀️ ${L('밝기', 'Brightness', '明るさ')} <b>${state.lightBrightness}%</b></span>
            <input id="rngLightBright" type="range" min="10" max="100" step="5" value="${state.lightBrightness}"></label>` : ''}
          ${getLight().spots ? `
          <div class="gear-slider"><span>💡 ${L('등 개수', 'Number of lamps', '灯数')} <b>${getLight().spots}${L('개', '', '灯')}</b> <span class="gauge-hint">${L(`등 1개 ${Math.round(LIGHTS.find(l => l.id === state.lightId).watts / LIGHTS.find(l => l.id === state.lightId).spots)}W`, `${Math.round(LIGHTS.find(l => l.id === state.lightId).watts / LIGHTS.find(l => l.id === state.lightId).spots)}W each`, `1灯 ${Math.round(LIGHTS.find(l => l.id === state.lightId).watts / LIGHTS.find(l => l.id === state.lightId).spots)}W`)}</span></span>
            <div class="grid-5 spot-count">${Array.from({ length: LIGHT_SPOTS_MAX }, (_, i) => i + 1).map(k => `<button type="button" class="btn btn-sm ${getLight().spots === k ? 'active' : ''}" data-light-spots="${k}">${k}</button>`).join('')}</div></div>` : ''}
          <div class="gear-note">${L('켜기·끄기와 점등 시간은 수조 아래 조명 표시(☀️ 점등 중 · 🌙 소등)를 눌러 바로 바꿀 수 있어요.', 'Turn the lights on/off and set the timer from the light sign (☀️ / 🌙) under the tank.', '点灯・消灯と点灯時間は、水槽の下の照明表示（☀️・🌙）を押すとすぐ変えられます。')}</div>
          <div class="grid-2">
            ${gearVisible('light', LIGHTS, (l) => { if (l.id === 'off') return 3; const lv = lightLevelFor(l), need = plantLightNeed(); return !lv ? 2 : (need ? (lv >= need ? 0 : 1) : (lv <= 2 ? 0 : 1)); }).map(l => (state.lightId === l.id ? getLight() : l)).map(l => `
              <button type="button" class="choice-card ${state.lightId === l.id ? 'active' : ''}" data-light-id="${l.id}">
                <span class="choice-title">${state.lightId === l.id ? '✅ ' : ''}${loc(l.name)}</span>
                <span class="choice-meta">${l.watts}W</span>
                ${lightHintHTML(l)}
              </button>
            `).join('')}
          </div>
          ${gearMoreBtn('light', LIGHTS.length)}
        </div>
        ${typeof SJ.renderPlantBalanceHTML === 'function' ? SJ.renderPlantBalanceHTML() : ''}
        `,
        co2: () => `
        <div class="section-block">
          <div class="section-label">
            <span>🌿 ${L('이탄(CO₂) 공급', 'CO₂ injection', 'CO₂添加')}</span>
            <span>${state.co2Mode === 'none' ? L('없음', 'none', 'なし') : `${state.co2Bps} bps`}</span>
          </div>
          <div class="gear-note">${L('수초가 빛을 쓰려면 CO₂가 필요해요. 고광량 조명·까다로운 수초일수록 이탄이 효과적이고, 물고기만 기르면 없어도 돼요.', 'Plants need CO₂ to use the light. It matters most with strong light and demanding plants; a fish-only tank can skip it.', '水草が光を使うにはCO₂が必要です。強い照明や難しい水草ほど効果的で、魚だけなら不要です。')}</div>
          <div class="grid-3" style="margin-top:4px;">
            <button type="button" class="btn btn-sm ${state.co2Mode === 'none' ? 'active' : ''}" data-co2-mode="none">${isEn ? 'No CO₂' : (isJa ? 'CO₂なし' : 'CO₂ 없음')}</button>
            <button type="button" class="btn btn-sm ${state.co2Mode === 'diy' ? 'active' : ''}" data-co2-mode="diy">${isEn ? 'DIY CO₂' : (isJa ? '発酵式CO₂' : '자작 이탄')}</button>
            <button type="button" class="btn btn-sm ${state.co2Mode === 'pressurized' ? 'active' : ''}" data-co2-mode="pressurized">${isEn ? 'Pressurized' : (isJa ? '添加式CO₂' : '고압 이탄')}</button>
          </div>
          ${state.co2Mode !== 'none' ? `
            <label class="gear-slider"><span>🫧 ${L('초당 이탄 방울 수', 'CO₂ bubbles per second', 'CO₂ 1秒あたりの泡数')} <b>${state.co2Bps} bps</b></span>
              <input id="rngCo2Bps" type="range" min="0.5" max="5.0" step="0.5" value="${state.co2Bps}"></label>
          ` : ''}
          <div id="co2Notes">${SJ.co2NotesHTML()}</div>
        </div>
        <div class="section-block">
          <div class="section-label"><span>🧪 ${L('액체비료', 'Liquid fertiliser', '液体肥料')}</span><span>${state.liquidFert ? 'ON' : 'OFF'}</span></div>
          <button id="btnToggleFert" type="button" class="btn btn-sm ${state.liquidFert ? 'btn-teal active' : ''}" style="margin-top:4px;">
            🧪 ${isEn ? 'Liquid Fertilizer' : (isJa ? '液体肥料' : '종합 액체비료')}: ${state.liquidFert ? 'ON' : 'OFF'}
          </button>
        </div>
        ${typeof SJ.renderPlantBalanceHTML === 'function' ? SJ.renderPlantBalanceHTML() : ''}
        `,
        bask: () => `
        <div class="section-block">
          <div class="section-label">
            <span>🐢 ${L('거북 일광욕·UVB 램프', 'Turtle basking / UVB lamp', 'カメ用バスキング・UVBランプ')}</span>
            <span>${getBaskLamp().watts}W</span>
          </div>
          <div class="grid-2">
            ${BASK_LAMPS.map(b => `
              <button type="button" class="choice-card ${state.baskLampId === b.id ? 'active' : ''}" data-bask-lamp="${b.id}">
                <span class="choice-title">${loc(b.name)}</span>
                <span class="choice-meta">${b.watts}W${b.uvb ? ' · UVB' : ''}</span>
              </button>`).join('')}
          </div>
          <div class="item-spec">${L('거북이는 몸을 말리고 데우는 일광욕과 UVB가 필요해요. 물고기만 키우면 필요 없어요.', 'Turtles need a warm basking spot and UVB. Not needed for fish-only tanks.', 'カメには日光浴の熱とUVBが必要です。魚だけなら不要です。')}</div>
        </div>
        `
      };
      const actionGaps = SJ.fixableGearGaps(state.guided);
      const autoFixHTML = actionGaps.length ? `<div class="gear-autofix-bar"><span>💡 ${L(`부족한 장비 ${actionGaps.length}건이 감지됐어요`, `${actionGaps.length} equipment gap(s) detected`, `不足機材が${actionGaps.length}件あります`)}</span><button type="button" class="btn btn-teal btn-sm" data-gear-autofix="1">✨ ${L('한 번에 맞추기', 'Auto-fix all', '一括で最適化')}</button></div>` : '';
      container.innerHTML = `
        ${autoFixHTML}
        ${gearBar}
        ${SECT[state.gearStep]()}
        ${gearNext}
        ${gi === gSteps.length - 1 ? `<details class="wiring-fold" ${state.wiringOpen ? 'open' : ''}><summary>${L('🔌 배선 보기 (콘센트·전기 정리)', '🔌 Wiring (outlets & power)', '🔌 配線（コンセント・電源）')}</summary>${renderWiringGuideHTML()}</details>` : ''}
      `;
    } else if (state.mainTab === 'layout') {
      const lc = (k) => [...HARDSCAPES.map(h => h.cat), ...PLANTS.map(p => p.zone)].filter(z => z === k).length;
      const cats = [
        { id: 'all', label: `${L('전체', 'All', 'すべて')} (${HARDSCAPES.length + PLANTS.length})` },
        { id: 'plants', label: `🌿 ${L('수초 전체', 'All plants', '水草すべて')} (${PLANTS.length})` },
        { id: 'hard', label: `🪨 ${L('구조물 전체', 'All decor', '素材すべて')} (${HARDSCAPES.length})` },
        { id: 'wood', label: `🪵 ${L('유목', 'Wood', '流木')} (${lc('wood')})` },
        { id: 'stone', label: `🪨 ${L('수석', 'Stone', '石')} (${lc('stone')})` },
        { id: 'decor', label: `🏺 ${L('장식', 'Decor', '装飾')} (${lc('decor')})` },
        { id: 'bio', label: `🍂 ${L('비오톱 재료', 'Biotope materials', 'ビオトープ素材')} (${lc('bio')})` },
        { id: 'fg', label: `🌱 ${L('전경', 'Fore', '前景')} (${lc('fg')})` },
        { id: 'mg', label: `🌿 ${L('중경', 'Mid', '中景')} (${lc('mg')})` },
        { id: 'bg', label: `🌾 ${L('후경', 'Back', '後景')} (${lc('bg')})` },
        { id: 'fl', label: `🪷 ${L('부상', 'Float', '浮草')} (${lc('fl')})` },
        { id: 'turtle', label: `🐢 ${L('거북 육지', 'Turtle', 'カメ用')} (${lc('turtle')})` }
      ].filter(c => ['all', 'plants', 'hard'].includes(c.id) || lc(c.id) > 0);
      const escAttr = (s) => String(s || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
      const isHardCat = ['hard', 'wood', 'stone', 'decor', 'bio', 'turtle'].includes(state.layoutCat);
      container.innerHTML = `
        ${renderCompHTML()}
        <div class="filter-bar">
          <label class="sr-only" for="selLayoutCat">${L('분류', 'Category', '分類')}</label>
          <select id="selLayoutCat" class="filter-select">${cats.map(c => `<option value="${c.id}" ${state.layoutCat === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}</select>
          <button type="button" class="filter-toggle ${state.layoutEasyOnly ? 'on' : ''}" data-layout-easy="1" aria-pressed="${state.layoutEasyOnly ? 'true' : 'false'}">⭐ ${L('초보 추천', 'Beginner', '初心者向け')}</button>
          ${isHardCat ? '' : `<button type="button" class="filter-toggle ${state.plantNoCo2Only ? 'on' : ''}" data-plant-noco2="1" aria-pressed="${state.plantNoCo2Only ? 'true' : 'false'}">${state.plantNoCo2Only ? '✅' : '🌱'} ${L('CO₂ 불필요', 'No CO₂', 'CO₂不要')}</button>
          <button type="button" class="filter-toggle ${state.plantLightOkOnly ? 'on' : ''}" data-plant-lightok="1" aria-pressed="${state.plantLightOkOnly ? 'true' : 'false'}">${state.plantLightOkOnly ? '✅' : '💡'} ${L('내 조명 적합', 'Fits light', '照明に適合')}</button>`}
          <button type="button" class="filter-toggle ${state.layoutFavOnly ? 'on' : ''}" data-layout-fav="1" aria-pressed="${state.layoutFavOnly ? 'true' : 'false'}">${state.layoutFavOnly ? '⭐' : '☆'} ${L('찜', 'Fav', 'お気に入り')}</button>
          <button type="button" class="filter-toggle ${state.layoutInTankOnly ? 'on' : ''}" data-layout-intank="1" aria-pressed="${state.layoutInTankOnly ? 'true' : 'false'}">${state.layoutInTankOnly ? '✅' : '📦'} ${L('배치한 것만', 'In tank', '配置済のみ')}</button>
        </div>
        <div class="search-wrap">
          <input id="inpLayoutSearch" type="text" aria-label="${L('유목·수석·수초 검색', 'Search wood, stone, plants', '流木・石・水草を検索')}" placeholder="${isEn ? '🔍 Search wood, stone, plants...' : (isJa ? '🔍 流木・石・水草を検索...' : '🔍 유목·수석·수초 검색 (초성·약어 지원: 나나, ㅁㅌㅋㄹㄹ)...')}" value="${escAttr(state.layoutSearch)}">
          <button type="button" class="search-clear" data-clear-search="layout" aria-label="Clear" ${state.layoutSearch ? '' : 'hidden'}>✕</button>
        </div>
        ${renderLayoutSpaceHTML()}
        <div id="catalogList" class="catalog-list"></div>
        <nav id="catalogPager" class="cat-pager"></nav>
      `;
      renderCatalogList();
    } else if (state.mainTab === 'fish') {
      const catCount = (cat) => SPECIES.filter(s => s.cat === cat).length;
      const fishTabs = [
        { id: 'all', label: isEn ? `All (${SPECIES.length})` : (isJa ? `すべて (${SPECIES.length})` : `전체 (${SPECIES.length})`) },
        { id: 'native', label: isEn ? `🇰🇷 KR Native (${catCount('native')})` : (isJa ? `🇰🇷 韓国在来 (${catCount('native')})` : `🇰🇷 한국 토종어 (${catCount('native')})`) },
        { id: 'world_native', label: isEn ? `🌍 World Native (${catCount('world_native')})` : (isJa ? `🌍 海外在来 (${catCount('world_native')})` : `🌍 해외 토종어 (${catCount('world_native')})`) },
        { id: 'tropical', label: isEn ? `🐠 Tropical (${catCount('tropical')})` : (isJa ? `🐠 熱帯魚 (${catCount('tropical')})` : `🐠 열대어 (${catCount('tropical')})`) },
        { id: 'axolotl', label: isEn ? `🦎 Axolotl (${catCount('axolotl')})` : (isJa ? `🦎 ウーパールーパー (${catCount('axolotl')})` : `🦎 우파루파 (${catCount('axolotl')})`) },
        { id: 'shrimp', label: isEn ? `🦐 Shrimp/Snail (${catCount('shrimp')})` : (isJa ? `🦐 エビ・貝 (${catCount('shrimp')})` : `🦐 새우·달팽이 (${catCount('shrimp')})`) },
        { id: 'turtle', label: `🐢 ${L('거북이', 'Turtles', 'カメ')} (${catCount('turtle')})` }
      ];
      const fTags = [
        ['beginner', `⭐ ${L('초보 추천', 'Beginner', '初心者向け')}`],
        ['algae', `🧹 ${L('이끼 청소', 'Algae eaters', 'コケ取り')}`],
        ['school', `🐟 ${L('군영 어종', 'Schooling', '群泳')}`],
        ['nano', `🫧 ${L('소형(4cm↓)', 'Nano ≤4cm', '小型4cm以下')}`]
      ];
      const zTags = [
        ['top', `⬆️ ${L('상층', 'Top', '上層')}`],
        ['mid', `↔️ ${L('중층', 'Mid', '中層')}`],
        ['bot', `⬇️ ${L('하층', 'Bottom', '下層')}`]
      ];
      const sortLbl = state.fishSort === 'small'
        ? `📏 ${L('작은 순 ↑', 'Smallest ↑', '小さい順 ↑')}`
        : state.fishSort === 'large'
          ? `📏 ${L('큰 순 ↓', 'Largest ↓', '大きい順 ↓')}`
          : `📏 ${L('크기 정렬', 'Sort size', 'サイズ順')}`;
      const escAttr = (s) => String(s || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
      container.innerHTML = `
        <div class="filter-bar">
          <label class="sr-only" for="selFishCat">${L('분류', 'Category', '分類')}</label>
          <select id="selFishCat" class="filter-select">${fishTabs.map(ft => `<option value="${ft.id}" ${state.fishCat === ft.id ? 'selected' : ''}>${ft.label}</option>`).join('')}</select>
          <button type="button" class="filter-toggle ${state.fishCompatOnly ? 'on' : ''}" data-fish-compat-toggle="1" aria-pressed="${state.fishCompatOnly ? 'true' : 'false'}">${state.fishCompatOnly ? '✅' : '⬜'} ${L('궁합 맞는 것만', 'Compatible only', '相性◎のみ')}</button>
        </div>
        <div class="search-wrap">
          <input id="inpFishSearch" type="text" aria-label="${L('생물 검색', 'Search livestock', '生体を検索')}" placeholder="${isEn ? '🔍 Search fish, shrimp, snail...' : (isJa ? '🔍 生体を検索...' : '🔍 생물·초성·약어 검색 (예: 안시, 코리, ㄴㅇㅌㅌㄹ, 거북이)...')}" value="${escAttr(state.fishSearch)}">
          <button type="button" class="search-clear" data-clear-search="fish" aria-label="Clear" ${state.fishSearch ? '' : 'hidden'}>✕</button>
        </div>
        <div class="quick-chips one-row"><button type="button" class="q-chip q-go" data-tools-open="recommend">✨ ${L('합사 추천', 'Suggest tankmates', '混泳おすすめ')}</button>${fTags.map(([k, lb]) => `<button type="button" class="q-chip ${state.fishTag === k ? 'on' : ''}" data-fish-tag="${k}">${lb}</button>`).join('')}${zTags.map(([k, lb]) => `<button type="button" class="q-chip ${state.fishZone === k ? 'on' : ''}" data-fish-zone="${k}">${lb}</button>`).join('')}<button type="button" class="q-chip ${state.fishSort ? 'on' : ''}" data-fish-sort="1">${sortLbl}</button><button type="button" class="q-chip ${state.fishFavOnly ? 'on' : ''}" data-fish-fav="1">${state.fishFavOnly ? '⭐' : '☆'} ${L('찜한 것만', 'Favorites', 'お気に入り')}</button><button type="button" class="q-chip ${state.fishInTankOnly ? 'on' : ''}" data-fish-intank="1">${state.fishInTankOnly ? '✅' : '🐟'} ${L('담은 생물만', 'In tank', '収容中のみ')}</button></div>
        ${typeof SJ.renderZoneBalanceHTML === 'function' ? SJ.renderZoneBalanceHTML() : ''}
        <div id="catalogList" class="catalog-list"></div>
        <nav id="catalogPager" class="cat-pager"></nav>
      `;
      renderCatalogList();
    }
    mountFlowDiagram();
  }

  // the flow blueprint lives in the gear tab under the filter picks (only once a filter is chosen)
  function mountFlowDiagram() {
    const card = document.getElementById('flowCard');
    const slot = document.getElementById('flowDiagramSlot');
    if (!card) return;
    if (slot && state.selectedFilterIds.length) {
      if (card.parentElement !== slot) slot.appendChild(card);
      requestAnimationFrame(drawFlowBlueprintDiagram);
    } else if (card.parentElement?.id !== 'flowParking') {
      document.getElementById('flowParking').appendChild(card);
    }
  }

  // ---- paging for the long catalogue lists ----
  const CAT_PER = 10;
  let catPage = 1, catPageKey = '', catPageTotal = 0, catPageCount = 0;
  function pageSlice(list, key) {
    if (key !== catPageKey) { catPageKey = key; catPage = 1; }
    catPageCount = list.length;
    catPageTotal = Math.max(1, Math.ceil(list.length / CAT_PER));
    catPage = Math.min(catPage, catPageTotal);
    return list.slice((catPage - 1) * CAT_PER, catPage * CAT_PER);
  }
  function renderCatalogPager() {
    const el = document.getElementById('catalogPager');
    if (!el) return;
    if (catPageTotal <= 1) { el.innerHTML = ''; return; }
    const a = (catPage - 1) * CAT_PER + 1, b = Math.min(catPage * CAT_PER, catPageCount);
    const nums = [];
    for (let i = 1; i <= catPageTotal; i++) {
      if (i === 1 || i === catPageTotal || Math.abs(i - catPage) <= 1) nums.push(i);
      else if (nums[nums.length - 1] !== '…') nums.push('…');
    }
    el.innerHTML = `<button type="button" class="cp-btn" data-cat-page="${catPage - 1}" ${catPage === 1 ? 'disabled' : ''}>‹</button>`
      + nums.map(n => n === '…' ? '<span class="cp-gap">…</span>' : `<button type="button" class="cp-btn ${n === catPage ? 'on' : ''}" data-cat-page="${n}">${n}</button>`).join('')
      + `<button type="button" class="cp-btn" data-cat-page="${catPage + 1}" ${catPage === catPageTotal ? 'disabled' : ''}>›</button>`
      + `<span class="cp-info">${L(`${catPageCount}개 중 ${a}–${b}`, `${a}–${b} of ${catPageCount}`, `${catPageCount}件中 ${a}–${b}`)}</span>`;
  }

  const FAV_KEY = 'aq_favs';
  function favLoad() {
    try {
      const o = JSON.parse(localStorage.getItem(FAV_KEY) || 'null');
      if (o && typeof o === 'object') {
        return {
          fish: Array.isArray(o.fish) ? o.fish.filter(x => typeof x === 'string').slice(0, 150) : [],
          layout: Array.isArray(o.layout) ? o.layout.filter(x => typeof x === 'string').slice(0, 150) : []
        };
      }
    } catch (_) {}
    return { fish: [], layout: [] };
  }
  function favSave(o) {
    try { localStorage.setItem(FAV_KEY, JSON.stringify(o)); return true; } catch (_) { showToast(SJ.saveFailText(L('⚠️ 브라우저 저장 공간이 가득 차서 저장하지 못했어요', '⚠️ Browser storage is full — could not save', '⚠️ 保存容量がいっぱいで保存できませんでした')), 'warn'); return false; }
  }
  function isFav(group, id) { return favLoad()[group === 'fish' ? 'fish' : 'layout'].includes(id); }
  function favToggle(group, id) {
    const k = group === 'fish' ? 'fish' : 'layout', o = favLoad();
    const idx = o[k].indexOf(id);
    if (idx >= 0) o[k].splice(idx, 1); else o[k].unshift(id);
    return favSave(o) ? idx < 0 : null;   // null: could not be kept
  }

  function renderCatalogList() {
    const listEl = document.getElementById('catalogList');
    if (!listEl) return;
    const favs = favLoad();
    const favFishSet = new Set(favs.fish), favLayoutSet = new Set(favs.layout);
    const emptyHTML = `<div class="diag-item" style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span>${L('조건에 맞는 항목이 없습니다.', 'No matching items.', '該当する項目がありません。')}</span><button type="button" class="btn btn-sm" data-reset-filters="1">${L('필터 초기화', 'Reset filters', '条件をリセット')}</button></div>`;
    const BEGINNER_SPECIES = new Set(['tr_neon', 'tr_cardinal', 'tr_ember', 'tr_guppy', 'tr_guppy_fancy', 'tr_platy', 'tr_zebra_danio', 'tr_white_cloud', 'tr_harlequin', 'tr_cory_panda', 'tr_cory_bronze', 'tr_cory_sterbai', 'tr_cherry_barb', 'tr_black_molly', 'tr_betta', 'sh_cherry', 'sh_yellow', 'sh_blue_velvet', 'sh_amano', 'sh_nerite', 'sh_horn_snail', 'kr_medaka', 'wn_jp_medaka_youkihi']);
    // wood and stones that go anywhere, and plants that grow without CO₂ in modest light
    const EASY_LAYOUT = new Set(['dw_branch', 'dw_root', 'dw_log', 'st_lava', 'st_river', 'st_slate', 'dc_shrimp_tube', 'pl_moss', 'pl_christmas_moss', 'pl_anubias', 'pl_anubias_petite', 'pl_anubias_barteri', 'pl_javafern', 'pl_javafern_windelov', 'pl_crypto', 'pl_crypto_green', 'pl_sagittaria', 'pl_vallisneria', 'pl_hygrophila', 'pl_hornwort', 'pl_egeria', 'pl_water_sprite', 'pl_salvinia', 'pl_frogbit']);
    const ALGAE_SPECIES = new Set(['tr_otocinclus', 'tr_ancistrus', 'tr_sae', 'tr_hillstream', 'tr_clown_pleco', 'sh_amano', 'sh_cherry', 'sh_yellow', 'sh_blue_velvet', 'sh_kr_shrimp', 'sh_nerite', 'sh_horn_snail', 'sh_apple_snail', 'sh_kr_snail', 'sh_kr_mud_snail']);

    if (state.mainTab === 'layout') {
      const tankLv = lightLevelFor(getLight(), state.lightBrightness);
      const isHardCat = ['hard', 'wood', 'stone', 'decor', 'bio', 'turtle'].includes(state.layoutCat);
      const allEntries = [
        ...HARDSCAPES.map(h => ({ ...h, kind: 'hardscape', catKey: h.cat })),
        ...PLANTS.map(p => ({ ...p, kind: 'plant', catKey: p.zone }))
      ].filter(item => {
        if (state.layoutCat === 'plants' ? item.kind !== 'plant' : state.layoutCat === 'hard' ? item.kind !== 'hardscape' : (state.layoutCat !== 'all' && item.catKey !== state.layoutCat)) return false;
        if (!isHardCat && state.plantNoCo2Only && (item.kind !== 'plant' || item.co2Need?.en !== 'Optional')) return false;
        if (!isHardCat && state.plantLightOkOnly && (item.kind !== 'plant' || tankLv <= 0 || plantLightNeed(item) > tankLv)) return false;
        if (state.layoutFavOnly && !favLayoutSet.has(item.id)) return false;
        if (state.layoutInTankOnly) {
          const cnt = item.kind === 'hardscape' ? state.hardscapeItems.filter(x => x.id === item.id).length : (state.plantCounts[item.id] || 0);
          if (cnt <= 0) return false;
        }
        if (state.layoutEasyOnly && !EASY_LAYOUT.has(item.id) && !(item.kind === 'hardscape' ? state.hardscapeItems.some(x => x.id === item.id) : state.plantCounts[item.id] > 0)) return false;
        if (state.layoutSearch) {
          const catTag = { wood: '유목 wood 流木', stone: '수석 돌 stone 石', decor: '장식 은신처 decor 装飾', bio: '비오톱 재료 biotope ビオトープ', turtle: '거북이 육지 turtle カメ', fg: '전경 수초 foreground 前景', mg: '중경 수초 midground 中景', bg: '후경 수초 background 後景', fl: '부상 수초 floating 浮草' }[item.catKey] || '';
          const hay = [item.id, catTag, item.name?.ko, item.name?.en, item.name?.ja, item.desc?.ko, item.desc?.en, item.desc?.ja].filter(Boolean).join(' ');
          if (!(SJ.matchSearch ? SJ.matchSearch(hay, state.layoutSearch) : hay.toLowerCase().includes(state.layoutSearch.toLowerCase()))) return false;
        }
        return true;
      });
      if (state.layoutSearch && SJ.searchRank) {   // searching: what is named so comes before what only mentions it
        const fits = new Map(allEntries.map(it => [it, SJ.searchRank([it.name?.ko, it.name?.en, it.name?.ja], state.layoutSearch)]));
        allEntries.sort((a, b) => fits.get(a) - fits.get(b));
      }

      listEl.innerHTML = pageSlice(allEntries, 'layout:' + state.layoutCat + ':' + state.layoutSearch + ':' + !!state.layoutEasyOnly + ':' + !!state.plantNoCo2Only + ':' + !!state.plantLightOkOnly + ':' + !!state.layoutFavOnly + ':' + !!state.layoutInTankOnly).map(item => {
        const count = item.kind === 'hardscape'
          ? state.hardscapeItems.filter(x => x.id === item.id).length
          : (state.plantCounts[item.id] || 0);
        const pick = state.pickSize[item.id] || 'M';
        const isSel = findPlacedItem(state.selectedUid)?.id === item.id;
        const fit = checkItemFit(item.kind, item.id, pick);
        const specText = item.kind === 'hardscape'
          ? `📏 ${pick} ${fit.cm.w}×${fit.cm.h}cm · pH ${item.phDelta >= 0 ? '+' : ''}${item.phDelta} · ${loc(item.desc)}`
          : `📏 ↕${fit.cm.h}cm · ${loc(item.lightNeed)} · CO₂ ${loc(item.co2Need)}`;
        const issue = fit.reasons.find(r => r.level === fit.level) || fit.reasons.find(r => r.level === 'info');
        const fav = favLayoutSet.has(item.id);
        const canBulk3 = item.kind === 'plant' && (item.zone === 'bg' || item.zone === 'fg');
        return `
          <div class="catalog-item ${count > 0 ? 'has-count' : ''} ${fit.level === 'bad' ? 'compat-bad' : ''} ${isSel ? 'is-selected' : ''}" data-detail-kind="${item.kind}" data-detail-id="${item.id}" tabindex="0">
            <div class="item-left">
              <canvas class="item-thumb" width="144" height="114" data-thumb-kind="${item.kind}" data-thumb-id="${item.id}"></canvas>
              <div class="item-info">
                <div class="item-name"><button type="button" class="fav-btn ${fav ? 'on' : ''}" data-fav-group="layout" data-fav-id="${item.id}" aria-pressed="${fav}" title="${L('즐겨찾기(찜)', 'Favorite', 'お気に入り')}">${fav ? '★' : '☆'}</button>${fit.level === 'ok' ? '' : `<span class="compat-badge ${fit.level}">${FIT_LABEL[fit.level](item.kind)}</span>`}${loc(item.name)}</div>
                <div class="item-spec">${specText}</div>
                <div class="cat-sz-row">${['S', 'M', 'L'].map(sz => `<button type="button" class="cat-sz-btn ${pick === sz ? 'on' : ''}" data-layout-pick-size="${sz}" data-layout-id="${item.id}" aria-pressed="${pick === sz}">${sz}</button>`).join('')}${canBulk3 ? `<button type="button" class="cat-sz-btn bulk" data-layout-delta="3" data-layout-kind="${item.kind}" data-layout-id="${item.id}" title="${L('선택 크기로 3포기 한 번에 배치', 'Place 3 clumps at once', '3株まとめて配置')}">+3</button>` : ''}</div>
                ${issue ? `<div class="item-compat ${issue.level}">${issue.text}</div>` : ''}
              </div>
            </div>
            <div class="counter-box">
              <button type="button" class="cnt-btn" data-layout-delta="-1" data-layout-kind="${item.kind}" data-layout-id="${item.id}" aria-label="${loc(item.name)} ${L('1개 빼기', 'remove 1', '1個減らす')}">－</button>
              <span class="cnt-val">${count}</span>
              <button type="button" class="cnt-btn" data-layout-delta="1" data-layout-kind="${item.kind}" data-layout-id="${item.id}" aria-label="${loc(item.name)} ${L('1개 배치', 'place 1', '1個配置')}">＋</button>
            </div>
          </div>
        `;
      }).join('') || emptyHTML;
    } else if (state.mainTab === 'fish') {
      const rows = SPECIES.filter(sp => {
        if (state.fishCat !== 'all' && sp.cat !== state.fishCat) return false;
        if (state.fishTag === 'beginner' && !BEGINNER_SPECIES.has(sp.id) && !(state.stockCounts[sp.id] > 0)) return false;   // what is in the tank stays in the list
        if (state.fishTag === 'algae' && !ALGAE_SPECIES.has(sp.id)) return false;
        if (state.fishTag === 'school' && !sp.schooling) return false;
        if (state.fishTag === 'nano' && sp.sizeCm > 4.0) return false;
        if (state.fishZone && typeof SJ.speciesZone === 'function' && SJ.speciesZone(sp) !== state.fishZone) return false;
        if (state.fishFavOnly && !favFishSet.has(sp.id)) return false;
        if (state.fishInTankOnly && (state.stockCounts[sp.id] || 0) <= 0) return false;
        if (state.fishSearch) {
          const spCatTag = { native: '한국 토종어 민물고기 native 在来魚', world_native: '해외 토종어 world native', tropical: '열대어 tropical 熱帯魚', axolotl: '우파루파 axolotl ウーパールーパー', shrimp: '새우 달팽이 가재 shrimp snail エビ 貝', turtle: '거북이 터틀 turtle カメ' }[sp.cat] || '';
          const hay = [sp.id, spCatTag, sp.name?.ko, sp.name?.en, sp.name?.ja].filter(Boolean).join(' ');
          if (!(SJ.matchSearch ? SJ.matchSearch(hay, state.fishSearch) : hay.toLowerCase().includes(state.fishSearch.toLowerCase()))) return false;
        }
        return true;
      })
        .map(sp => ({ sp, compat: checkSpeciesCompat(sp, { forAdd: !(state.stockCounts[sp.id] > 0) }) }))   // one that is in the tank is judged as it is, not as if one more went in
        .filter(r => !state.fishCompatOnly || r.compat.level === 'ok' || (state.stockCounts[r.sp.id] || 0) > 0);
      // Snapshot stocked IDs & initial compat sort ranks when entering this view/filter so tapping + (0 -> 1) on self-conflicting fish (e.g. Betta/Shark) never teleports the card
      const fishPageKey = 'fish:' + state.fishCat + ':' + state.fishSearch + ':' + state.fishCompatOnly + ':' + (state.fishTag || '') + ':' + (state.fishZone || '') + ':' + (state.fishSort || '') + ':' + !!state.fishFavOnly + ':' + !!state.fishInTankOnly;
      if (state._fishPinKey !== fishPageKey || !state._fishPinnedStock || !state._fishPinnedRank) {
        state._fishPinKey = fishPageKey;
        state._fishPinnedStock = new Set(Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0).map(([id]) => id));
        state._fishPinnedRank = new Map(rows.map(r => [r.sp.id, state._fishPinnedStock.has(r.sp.id) ? 0 : ({ ok: 1, warn: 2, bad: 3 }[r.compat.level] ?? 2)]));
      }
      const isPinned = (id) => state._fishPinnedStock.has(id);
      const rank = (r) => state._fishPinnedRank.has(r.sp.id) ? state._fishPinnedRank.get(r.sp.id) : (isPinned(r.sp.id) ? 0 : ({ ok: 1, warn: 2, bad: 3 }[r.compat.level] ?? 2));
      if (state.fishSort === 'small') rows.sort((a, b) => (isPinned(b.sp.id) - isPinned(a.sp.id)) || (a.sp.sizeCm - b.sp.sizeCm));
      else if (state.fishSort === 'large') rows.sort((a, b) => (isPinned(b.sp.id) - isPinned(a.sp.id)) || (b.sp.sizeCm - a.sp.sizeCm));
      else if (state.fishSearch && SJ.searchRank) {   // searching: the names that fit come first, then how well they suit the tank
        const fits = new Map(rows.map(({ sp }) => { const r = SJ.searchRank([sp.name?.ko, sp.name?.en, sp.name?.ja], state.fishSearch); return [sp.id, r === 2 && sp.shape === 'snail' && SJ.matchSearch('달팽이 고둥 snail 貝', state.fishSearch) ? 1.5 : r]; }));
        rows.sort((a, b) => (fits.get(a.sp.id) - fits.get(b.sp.id)) || (rank(a) - rank(b)));
      } else rows.sort((a, b) => rank(a) - rank(b));

      listEl.innerHTML = pageSlice(rows, fishPageKey).map(({ sp, compat }) => {
        const count = state.stockCounts[sp.id] || 0;
        const issue = compat.reasons.find(r => r.level === compat.level) || compat.reasons.find(r => r.level === 'info');
        const fav = favFishSet.has(sp.id);
        const more = count > 0 && compat.level !== 'bad' ? checkSpeciesCompat(sp).reasons.find(r => r.level === 'bad') : null;   // what one more would bring
        return `
          <div class="catalog-item ${count > 0 ? 'has-count' : ''} ${compat.level === 'bad' ? 'compat-bad' : ''}" data-detail-kind="fish" data-detail-id="${sp.id}" tabindex="0">
            <div class="item-left">
              <canvas class="item-thumb" width="144" height="114" data-thumb-kind="fish" data-thumb-id="${sp.id}"></canvas>
              <div class="item-info">
                <div class="item-name"><button type="button" class="fav-btn ${fav ? 'on' : ''}" data-fav-group="fish" data-fav-id="${sp.id}" aria-pressed="${fav}" title="${L('즐겨찾기(찜)', 'Favorite', 'お気に入り')}">${fav ? '★' : '☆'}</button><span class="compat-badge ${compat.level}">${COMPAT_LABEL[compat.level]()}</span>${loc(sp.name)}</div>
                <div class="item-spec">${sp.sizeCm}cm · ${sp.temp[0]}~${sp.temp[1]}°C · pH ${sp.ph[0]}~${sp.ph[1]}</div>
                ${issue ? `<div class="item-compat ${issue.level}">${issue.text}</div>` : ''}
                ${more ? `<div class="item-compat info">${L('더 넣으면', 'If you add more', 'さらに入れると')}: ${more.text}</div>` : ''}
              </div>
            </div>
            <div class="counter-col">
              <div class="counter-box">
                <button type="button" class="cnt-btn" data-fish-delta="-1" data-fish-id="${sp.id}" aria-label="${L('하나 빼기', 'Remove one', '1匹減らす')}">－</button>
                <span class="cnt-val">${count}</span>
                <button type="button" class="cnt-btn" data-fish-delta="1" data-fish-id="${sp.id}" aria-label="${L('하나 더하기', 'Add one', '1匹増やす')}">＋</button>
              </div>
              <button type="button" class="cnt-more" data-fish-more="${sp.id}" aria-expanded="${fishMoreOpen.has(sp.id)}" aria-label="${L('암수 골라 더하기 · 한 번에 여러 마리', 'Add by sex, or several at once', '雌雄を選ぶ・まとめて追加')}">${count ? (() => { const c = sexCounts(sp.id); return `<span class="sx-m">♂${c.m}</span> <span class="sx-f">♀${c.f}</span>`; })() : `♂♀${(sp.schooling || sp.cat === 'shrimp') ? ' · +5' : ''}`} <i aria-hidden="true">▾</i></button>
              <div class="counter-sex"${fishMoreOpen.has(sp.id) ? '' : ' hidden'}>
                <button type="button" class="cnt-btn sx-btn sx-m" data-fish-sex="m" data-fish-id="${sp.id}" title="${L('수컷 1마리 더하기', 'Add a male', 'オスを1匹増やす')}">+♂</button>
                <button type="button" class="cnt-btn sx-btn sx-f" data-fish-sex="f" data-fish-id="${sp.id}" title="${L('암컷 1마리 더하기', 'Add a female', 'メスを1匹増やす')}">+♀</button>
                ${(sp.schooling || sp.cat === 'shrimp') ? `<button type="button" class="cnt-btn sx-btn sx-bulk" data-fish-delta="5" data-fish-id="${sp.id}" title="${L('5마리 한 번에 추가', 'Add 5 at once', '5匹まとめて追加')}">+5</button>` : ''}
                ${count >= 2 ? `<button type="button" class="cnt-btn sx-btn sx-zero" data-fish-zero="${sp.id}" title="${L('이 어종 모두 비우기 (0)', 'Clear all of this species', 'すべて外す (0)')}" aria-label="${L('이 어종 모두 비우기', 'Clear species', 'すべて外す')}">0</button>` : ''}
              </div>
            </div>
          </div>
        `;
      }).join('') || emptyHTML;
    }
    renderCatalogPager();
    drawAllThumbnails();
  }

  // thumbnails are drawn when they are on (or near) the screen: a list that is closed or scrolled away costs nothing,
  // and a picture piece's file is only fetched once its thumbnail or the piece itself is actually shown
  let _thumbIO = null;
  function drawAllThumbnails(root = document) {
    const vh = window.innerHeight || 800, vw = window.innerWidth || 800;
    if (!_thumbIO && 'IntersectionObserver' in window) _thumbIO = new IntersectionObserver((es) => es.forEach(e => { if (e.isIntersecting) { _thumbIO.unobserve(e.target); drawThumb(e.target); } }), { rootMargin: '300px' });
    root.querySelectorAll('canvas[data-thumb-id]').forEach(cvs => {
      if (!_thumbIO) { drawThumb(cvs); return; }
      const r = cvs.getBoundingClientRect();
      if (r.width > 0 && r.bottom > -300 && r.top < vh + 300 && r.right > -300 && r.left < vw + 300) { _thumbIO.unobserve(cvs); drawThumb(cvs); }
      else _thumbIO.observe(cvs);
    });
  }
  // a style template as it would look in a 60 × 30 cm front view: floor shape, then plants at the back, stones and wood, low plants in front
  function drawScapeThumb(ctx, id, W, H) {
    const t = SCAPE_TPL.find(x => x.id === id);
    if (!t) return;
    const CM = 60, k = W / CM, floor0 = H * 0.86;   // 1 cm = k px; the flat floor line
    const floorY = (nx) => floor0 - terrainProfile(t.shape[0], Math.max(0, Math.min(1, nx))) * t.shape[1] * k * (t.shape[0] === 'flat' ? 0 : 1);
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2f86b8'); g.addColorStop(1, '#0d3358');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const bgIm = SJ.REAL_FX && SJ.REAL_BG && SJ.realImg ? SJ.realImg(SJ.REAL_BG) : null;
    if (bgIm) { ctx.save(); ctx.globalAlpha = 0.55; ctx.drawImage(bgIm, 0, 0, W, H); ctx.restore(); }
    const item = (kind, pid, size, nx, front) => {
      const cm = getItemCm(pid, size), w = cm.w * k, h = Math.min(cm.h * k, floor0 - 4);
      const fl = kind === 'plant' && (PLANTS.find(p => p.id === pid) || {}).zone === 'fl';
      ctx.save();
      ctx.translate(nx * W, fl ? 4 + h * 0.5 : floorY(nx) + (front ? 2 : 0) - h * 0.45);
      if (kind === 'plant') drawPlantIllustration(ctx, pid, w, h, `${id}${nx}`); else drawHardscapeIllustration(ctx, pid, w, h);
      ctx.restore();
    };
    const rows = [];
    t.plants.forEach(([pid, size, a, b]) => {
      const step = Math.max(0.04, getItemCm(pid, size).w * 0.9 / CM), n = Math.max(1, Math.round((b - a) / step) + 1);
      for (let i = 0; i < n; i++) rows.push([pid, size, n === 1 ? (a + b) / 2 : a + (b - a) * i / (n - 1)]);
    });
    const tall = (r) => getItemCm(r[0], r[1]).h >= 14;
    rows.filter(tall).forEach(r => item('plant', r[0], r[1], r[2], false));
    t.hard.forEach(([hid, size, nx]) => item('hard', hid, size, nx, false));
    // the floor, drawn over the feet of what stands on it
    ctx.save();
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let i = 0; i <= 40; i++) ctx.lineTo(i / 40 * W, floorY(i / 40));
    ctx.lineTo(W, H); ctx.closePath();
    const subUrl = SJ.REAL_FX && SJ.REAL_SUB ? (SJ.REAL_SUB[state.substrateId] || SJ.REAL_SUB.aqua_soil) : '';
    const subIm = subUrl && SJ.realImg ? SJ.realImg(subUrl) : null;
    if (subIm) {
      ctx.clip();
      const sh = Math.max(24, H * 0.24), sw = sh * subIm.naturalWidth / subIm.naturalHeight;
      for (let y = H; y > H * 0.35; y -= sh * 0.72) {
        for (let x = 0; x < W; x += sw - 0.5) ctx.drawImage(subIm, x, y - sh, sw, sh);
      }
    } else {
      ctx.fillStyle = '#3b3f4a'; ctx.fill();
    }
    ctx.restore();
    rows.filter(r => !tall(r)).forEach(r => item('plant', r[0], r[1], r[2], true));
  }
  function drawThumb(cvs) {
    {
      const ctx = cvs.getContext('2d');
      const kind = cvs.dataset.thumbKind;
      const id = cvs.dataset.thumbId;
      ctx.clearRect(0, 0, cvs.width, cvs.height);
      if (kind === 'scape') { drawScapeThumb(ctx, id, cvs.width, cvs.height); return; }
      if ((kind === 'hardscape' || kind === 'plant' || (kind === 'fish' && !cvs.dataset.thumbKey)) && SJ.drawRealThumb && SJ.drawRealThumb(ctx, kind, id, cvs.width, cvs.height)) return;
      ctx.save();
      ctx.translate(cvs.width / 2, cvs.height / 2);
      if (kind === 'hardscape') {
        drawHardscapeIllustration(ctx, id, cvs.width * 0.72, cvs.height * 0.72);
      } else if (kind === 'plant') {
        drawPlantIllustration(ctx, id, cvs.width * 0.72, cvs.height * 0.72);
      } else if (kind === 'fish') {
        const sp = SPECIES.find(s => s.id === id);
        const key = cvs.dataset.thumbKey;   // one particular animal: draw it as it looks (sex, age, pregnancy)
        if (sp) drawFishIllustration(ctx, key ? sexLook({ sp, key }, fishAgeOf(key, 0)).sp : sp, cvs.width * 0.78, cvs.height * 0.76);
      }
      ctx.restore();
    }
  }

  // =========================================================================
  // 12. INTERACTION & EVENT BINDINGS
  // =========================================================================
  // a completely empty, unequipped tank (first visit and 초기화 share this)
  function setEmptyTank() {
    state.hardscapeItems = [];
    state.plantCounts = {};
    state.plantItems = [];
    state.stockCounts = {};
    state.fishAge = {}; state.fishSex = {}; state.fishBorn = {}; state.fishSick = {}; state.fishPreg = {}; state.treatUntil = 0;
    state.events = []; state._evCounts = {};
    state.filterClog = 0;
    state.pellets = []; state._poops = [];
    state.ammonia = 0;
    state.nitrite = 0;
    state.nitrate = 0;
    state.algaeLevel = 0;
    state.detritus = 0;
    state.simDay = 1;
    state.simHour = 0;
    state.cycleMaturity = 100;
    state.tankPresetId = 'tank60';
    state.tankGroup = 'std';
    state.customW = 60; state.customD = 30; state.customH = 36;
    state.substrateId = 'bare';
    state.substrateDepthCm = 5;
    state.substrateSlopeCm = 0;
    state.substrateShape = 'flat';
    state.substrateShapeCm = 0;
    state.prevSubstrateId = null;
    state.selectedFilterIds = [];
    state.filterPositions = {};
    SJ.setFast(false);
    state.heaterId = 'none';
    state.coolerId = 'none';
    state.lightId = 'off';
    state.lightBrightness = 80;
    state.co2Mode = 'none';
    state.co2Bps = 1.5;
    state.airPumpId = 'none';
    state.wavePumpId = 'none';
    state.wavePump = { side: 'left', depth: 0.35, aim: 10, power: 70 };
    state.baskLampId = 'none';
    state.lightSpots = null; state.airStone = 'round';
    state.waterLevel = 1;
    state.roomTemp = 21;
    state.liquidFert = false; state.setupId = '';
    state.nightMode = false; state.lightForceOn = false; state.lightChosen = !FIRST_LOOK;
    state.wiringMode = 'off';
    state.wiringAuto = false;
    state._tankEpoch = (state._tankEpoch || 0) + 1;
    state.wiringUserOff = false;
    state.selectedUid = null; state.selectedFishId = null; state.selectedFishKey = null;
    state.draggingUid = null; state._multi = false; state.groupUids = [];
    state.zoom = 1.0; state.panX = state.panY = 0;
    state.tankCollapsed = false;
    document.getElementById('pinnedTankBand')?.classList.remove('collapsed');
    if (photo.proposal) { photo.proposal = null; photo.showProposal = false; SJ.renderProposalSheet?.(); SJ.renderPhotoBar?.(); }
    const rs = document.getElementById('reportSheet'); if (rs) rs.hidden = true;
    CARE_PANELS.forEach(k => { const el = document.getElementById(k); if (el) el.hidden = true; });
    state.previewDays = 0;
    state.chemHistory = [];
  }

  // start guide over an empty tank: recommended setup / photo / build it yourself
  let startDismissed = false;
  // (find.js, care.js, slots.js, share-buy.js extracted into dedicated app/features/*.js modules)
  function isTankEmpty() {
    return !state.hardscapeItems.length && !state.plantItems.length && !Object.values(state.stockCounts || {}).some(n => n > 0);
  }
  // nothing planted or swimming yet, but a size, substrate or device has been chosen: someone is building it
  function tankBegun() {
    return !isTankEmpty() || state.tankPresetId !== 'tank60' || state.substrateId !== 'bare' || (state.selectedFilterIds || []).length > 0
      || ['heaterId', 'coolerId', 'airPumpId', 'wavePumpId', 'baskLampId'].some(k => state[k] && state[k] !== 'none') || (state.lightId && state.lightId !== 'off');
  }
  function updateStartOverlay() {
    const el = document.getElementById('startOverlay');
    if (!el) return;
    const show = !startDismissed && isTankEmpty() && !simpleOn();   // (the simple home's card asks the same thing below the tank)
    // while the start card waits for a choice, the controls below the tank stay out of the way
    document.body.classList.toggle('start-pending', show);
    if (!show) { if (!el.hidden) el.hidden = true; return; }
    if (el.dataset.lang !== state.lang || el.hidden) {
      el.dataset.lang = state.lang;
      el.innerHTML = `<div class="start-card" role="dialog" aria-label="${L('시작하기', 'Get started', 'はじめる')}">
        <button type="button" class="start-close" data-start="close" aria-label="${L('닫기', 'Close', '閉じる')}">×</button>
        <h3>🐠 ${L('빈 어항에서 시작해요', 'Start with an empty tank', '空の水槽から始めましょう')}</h3>
        <p>${L('처음이라면 추천 세팅으로, 익숙하다면 직접 꾸며 보세요.', 'New? Pick a recommended setup or build your own.', '初めてならおすすめセット、慣れていれば自由にレイアウト。')}</p>
        <div class="start-grid">
          <button type="button" class="start-btn primary" data-start="fish">🐟 ${L('추천 세팅', 'Fish setups', 'おすすめセット')}<small>${L('입문·초보·중수·고수', 'Starter to advanced', '入門〜上級')}</small></button>
          <button type="button" class="start-btn primary" data-start="turtle">🐢 ${L('거북이항 추천', 'Turtle setups', 'カメ水槽セット')}<small>${L('머스크·레이저백·테라핀', 'Musk · razorback · terrapin', 'ニオイガメ・カブト・テラピン')}</small></button>
          <button type="button" class="start-btn" data-start="diy">🌿 ${L('직접 꾸미기', 'Build my own', '自分で作る')}<small>${L('수조 → 바닥재 → 장비 → 수초 → 생물', 'Tank → substrate → gear → plants → fish', '水槽→底床→機器→水草→生体')}</small></button>
          <button type="button" class="start-btn" data-start="photo">📷 ${L('사진으로 시작', 'Start from a photo', '写真から始める')}<small>${L('내 어항 사진 불러오기', 'Use a photo of my tank', '水槽の写真を使う')}</small></button>
        </div>
        <button type="button" class="start-demo" data-start="demo">✨ ${L('인기 초보 어항 바로 구경하기 (1탭 미리보기)', 'Preview a popular beginner tank in 1 tap', '人気の初心者水槽をすぐ見る（1タップ）')}</button>
      </div>`;
    }
    el.hidden = false;
  }
  // First visit (nothing saved): instead of an empty tank and a card to choose from, a finished example tank is shown at once.
  // It stays "the example" — not auto-saved, with a line under the tank for swapping it — until the visitor changes something in it.
  let exampleSig = null;
  // what the untouched example looked like: undo that walks all the way back to it is back at the start, not at a "my tank" nobody chose.
  // Kept for the tab (undo also survives a reload); dropped once the example itself is taken as their own tank
  let exampleSig0 = null; try { exampleSig0 = sessionStorage.getItem('sj_ex0') || null; } catch (_) {}
  const ownExample = () => { exampleSig = null; if (exampleSig0 && exampleSig0 === exampleSigNow()) { exampleSig0 = null; try { sessionStorage.removeItem('sj_ex0'); } catch (_) {} } };
  let exKept = null; try { exKept = localStorage.getItem('aq_ex_kept') || null; } catch (_) {}   // "look at the example first" was chosen: how that tank was
  // the kept example, also after days have passed in it: plants that spread and young that were born are not the visitor's own changes
  function tankName() {
    const slot = SJ.activeSlotKept?.(); if (slot) return slot.name;
    const p = state.setupId && SJ.SETUP_PRESETS.find(x => x.id === state.setupId); if (!p) return '';
    const main = Object.entries(p.fish || {}).sort((a, b) => b[1] - a[1])[0];   // a guppy tank is one while its guppies are in it
    return !main || state.stockCounts[main[0]] > 0 ? loc(p.title).split(' — ')[0] : '';
  }
  function keptExample() {
    if (!exKept || state.setupId) return false;   // a setup they picked is theirs, by button or by link, even the one the example shows
    const now = exampleSigNow();
    if (exKept === now) return true;
    try {
      const a = JSON.parse(exKept), b = JSON.parse(now), n = a.length, plants = a[n - 2].map(x => JSON.stringify(x)), kinds = new Set(a[n - 2].map(x => x[0]));
      if (JSON.stringify(a.slice(0, n - 2)) !== JSON.stringify(b.slice(0, n - 2))) return false;
      for (const x of b[n - 2]) { const i = plants.indexOf(JSON.stringify(x)); if (i >= 0) plants.splice(i, 1); else if (!kinds.has(x[0])) return false; }
      if (plants.length) return false;
      if (b[n - 2].length > a[n - 2].length && !(state.simDay > 1)) return false;
      const born = {}; Object.keys(state.fishBorn || {}).forEach(k => { const id = k.replace(/_\d+$/, ''); born[id] = (born[id] || 0) + 1; });
      return [...new Set([...Object.keys(a[n - 1]), ...Object.keys(b[n - 1])])].every(id => (a[n - 1][id] || 0) === (b[n - 1][id] || 0) - (born[id] || 0));
    } catch (_) { return false; }
  }
  // building from nothing: the long lists open on the beginner picks. Another category, a search or a tap on the chip shows everything
  function easyStart() { state.fishCat = 'all'; state.layoutCat = 'all'; state.fishTag = 'beginner'; state.layoutEasyOnly = true; state._autoEasy = true; }
  function easyOver() {
    if (!state._autoEasy) return;
    state._autoEasy = false; state.fishTag = ''; state.layoutEasyOnly = false;
    document.querySelectorAll('[data-fish-tag="beginner"], [data-layout-easy]').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
  }
  SJ.easyOver = easyOver;
  SJ.clearExampleFlag = () => { ownExample(); };
  SJ.isExampleTank = () => isExampleTank();
  function exampleSigNow() {
    return JSON.stringify([
      state.tankPresetId, state.customW, state.customD, state.customH,
      state.substrateId, state.substrateDepthCm, state.substrateSlopeCm, state.substrateShape, state.substrateShapeCm,
      state.selectedFilterIds, state.filterPositions, state.heaterId, state.coolerId,
      state.lightId, state.lightSpots, state.lightChosen, state.nightMode, state.lightForceOn, state.lightBrightness,
      state.co2Mode, state.co2Bps, state.airPumpId, state.airStone, state.wavePumpId, state.wavePump,
      state.baskLampId, state.waterLevel, state.roomTemp, state.liquidFert,
      state.hardscapeItems.map(i => [i.id, i.size, i.nx, i.ny, i.rot || 0, i.flip ? 1 : 0, i.z || 0]),
      state.plantItems.map(i => [i.id, i.size, i.nx, i.ny, i.rot || 0, i.flip ? 1 : 0, i.z || 0]),
      state.stockCounts
    ]);
  }
  function isExampleTank() {
    if (exampleSig && exampleSig !== exampleSigNow()) exampleSig = null;
    if (!exampleSig && exampleSig0 && exampleSig0 === exampleSigNow()) exampleSig = exampleSig0;
    return !!exampleSig;
  }
  function showExampleTank() {
    applySetupPreset('starter', true);
    markSetup();   // set up "now": its clock follows the wall clock, as when a setup is applied by hand
    recalcAndRenderAll(true);
    exampleSig = exampleSig0 = exampleSigNow();
    try { sessionStorage.setItem('sj_ex0', exampleSig0); } catch (_) {}
  }
  // a tank begun by hand and left before any animals went in: home offers the way back to the step that comes next
  function updateResume() {
    const el = document.getElementById('btnResumeGuide');
    if (!el) return;
    const on = tankBegun() && !isExampleTank() && !Object.values(state.stockCounts || {}).some(n => n > 0);
    document.body.classList.toggle('can-resume', on);
    if (el.hidden === on) el.hidden = !on;
    if (!on) return;
    const i = SJ.guideResumeStep(), key = state.lang + i;
    if (el.dataset.k === key) return;
    el.dataset.k = key; el.dataset.step = i;
    el.innerHTML = `<span>🌿 ${L('꾸미던 어항 이어 하기', 'Carry on building your tank', '水槽づくりを続ける')}</span><b>${['①', '②', '③', '④', '⑤'][i]} ${SJ.GUIDE_STEPS[i].label()} ›</b>`;
  }
  // ---- simple home: a first visitor saw 23 things to press around the example tank. Now home is the tank and one card:
  // how to begin (a setup, or build it step by step) → the steps → the finished tank with a few buttons. Everything else is one tap away ("all features"), and that choice is kept.
  // The simple home is the default. ?home=old keeps the earlier all-on-one-screen home (remembered); ?home=new comes back and shows the tours again.
  const TOUR_KEYS = ['done', 'sim', 'shop', 'more', 'prep', 'find', 'save', 'preset', 'list', 'tools', 'findm', 'slots', 'share', 'full', 'v3', 'tab_tank', 'tab_substrate', 'tab_gear', 'tab_layout', 'tab_fish'];
  const SIMPLE_DEFAULT = true;   // r472: the simple home is the home; ?home=old (or "everything on one screen") keeps the earlier one
  try {
    const hm = new URLSearchParams(location.search).get('home');
    if (hm === 'new') { localStorage.setItem('aq_home', 'simple'); TOUR_KEYS.forEach(k => localStorage.removeItem('aq_tour_' + k)); }
    else if (hm === 'old') localStorage.setItem('aq_home', 'full');
  } catch (_) {}
  const homeChoice = () => { try { return localStorage.getItem('aq_home'); } catch (_) { return null; } };
  let shView = '';   // which category of the simple home is open ('' = the tank and the menu)
  const SH_CATS = () => [
    { id: 'sim', ico: '🧪', name: L('시뮬레이션', 'Simulation', 'シミュレーション'), sub: L('먹이·환수·시간 흐름', 'Feed, water change, time', 'エサ・水換え・時間') },
    { id: 'prep', ico: '🧰', name: L('준비·계산', 'Shopping & calculators', '準備・計算'), sub: L('준비물 목록·계산기·사진 따라 배치', 'Shopping list, calculators, layout from a photo', '買い物リスト・計算機・写真から配置'), items: ['btnHomeList', 'btnHomeTools', 'btnHomePhoto'] },
    { id: 'find', ico: '🔍', name: L('탐어·도감', 'Field guide', '採集・図鑑'), sub: L('잡은 물고기 찾기·도감·가이드', 'Identify a catch, species guide, articles', '採集魚の同定・図鑑・ガイド'), items: ['btnHomeFind', 'lnkHdrGuide', 'lnkHdrArticles'] },
    { id: 'save', ico: '💾', name: L('저장·공유', 'Save & share', '保存・共有'), sub: L('어항 슬롯·링크·스펙카드', 'Tank slots, link, spec card', '水槽スロット・リンク・スペックカード'), items: ['btnHomeSlots', 'btnHomeShare'] },
  ];
  SJ.shViewBack = () => { if (!shView) return false; setShView(['prep', 'find', 'save'].includes(shView) ? 'more' : ''); return true; };
  function setShView(v) { shView = v || ''; if (shView !== 'sim' && document.body.classList.contains('care-panel')) SJ.openCarePanel?.(null);   /* the time / light panel belongs to the simulation */ document.body.classList.toggle('tools-open', shView === 'sim'); updateSimpleHome(); window.__syncCompact?.(); window.dispatchEvent(new Event('resize')); window.scrollTo({ top: 0 }); }
  const simpleOn = () => { const v = homeChoice(); return v === 'simple' || (v !== 'full' && SIMPLE_DEFAULT); };
  function setSimpleHome(on) { try { localStorage.setItem('aq_home', on ? 'simple' : 'full'); } catch (_) {} updateSimpleHome(); updateStartOverlay(); window.__syncCompact?.(); }
  SJ.refreshHomeCard = () => updateSimpleHome();
  function updateSimpleHome() {
    const el = document.getElementById('simpleCard'), back = document.getElementById('btnSimpleHome');
    if (!el) return;
    const on = simpleOn();
    document.body.classList.toggle('sh-on', on);
    if (back) back.hidden = !SIMPLE_DEFAULT && !homeChoice();   // (preview: visitors who never asked for the new home see no trace of it)
    if (back) { const tx = '🧘 ' + L('간단히 보기 (어항만)', 'Simple view (just the tank)', 'シンプル表示（水槽だけ）'); if (back.textContent !== tx) back.textContent = tx; }
    if (!on) { shView = ''; document.body.classList.remove('sh-start', 'sh-sim', 'sh-view', 'sh-view2'); if (!el.hidden) el.hidden = true; return; }
    const example = isExampleTank(), empty = isTankEmpty(), fish = Object.values(state.stockCounts || {}).reduce((a, n) => a + (n > 0 ? n : 0), 0);
    const mode = example || (empty && !tankBegun()) ? 'start' : (!fish ? 'build' : 'done');
    const wasStart = document.body.classList.contains('sh-start');
    if (mode !== 'done') shView = '';
    document.body.classList.toggle('sh-sim', shView === 'sim');
    document.body.classList.toggle('sh-view', !!shView); document.body.classList.toggle('sh-view2', ['prep', 'find', 'save'].includes(shView));   // (the back button reads these: one step per level)
    document.body.classList.toggle('sh-start', mode === 'start');   // the start screen is the three choices alone: no tank yet
    if (wasStart && mode !== 'start') setTimeout(() => window.dispatchEvent(new Event('resize')), 0);   // the tank was hidden: let it take its size
    const step = mode === 'build' ? SJ.guideResumeStep() : 0;
    const miss = mode === 'done' ? (SJ.guideMissing?.() || []) : [];   // a filter or a light still not chosen: said on the card, as the status row is put away here
    const sample = mode === 'done' && keptExample();   // the example, looked at but not changed yet: called what it is
    const name = mode === 'done' && !sample && !shView ? tankName() : '';   // which tank this is: its slot's name, or the setup it was started from
    const key = [state.lang, mode, sample, step, fish, state.plantItems.length, state.hardscapeItems.length, example, shView, name, miss.map(m => m.step).join()].join('|');
    if (el.dataset.k !== key) {
      el.dataset.k = key;
      const nums = ['①', '②', '③', '④', '⑤'];
      const flow = `<small>${SJ.GUIDE_STEPS.map((s, i) => nums[i] + ' ' + s.label()).join(' → ')}</small>`;
      if (mode === 'start') el.innerHTML = `<h2>${L('수조다에 오신 걸 환영해요', 'Welcome to Sujoda', 'スジョダへようこそ')} <small>${L('어떻게 시작할까요?', 'How would you like to start?', 'どう始めますか？')}</small></h2>
        <div class="sh-grid">
          <button type="button" class="sh-btn primary" data-sh="lv1"><b>🎯 ${L('추천 세팅으로 시작', 'Start from a ready-made setup', 'おすすめセットで始める')}</b><small>${L('고르기만 하면 어항이 완성돼요', 'Just pick one and the tank is done', '選ぶだけで水槽が完成')}</small></button>
          <button type="button" class="sh-btn" data-sh="lv2"><b>🌿 ${L('직접 꾸미기', 'Build it myself', '自分で作る')}</b>${flow}</button>
        </div>
        <button type="button" class="sh-link" data-sh="keep">${L('예시 어항 먼저 구경하기 ›', 'Look at an example tank first ›', 'まず見本の水槽を見る ›')}</button>`;
      else if (mode === 'build') el.innerHTML = `<h2>${L('어항을 꾸미는 중이에요', 'Your tank is under way', '水槽を作っている途中です')}</h2>
        <div class="sh-grid">
          <button type="button" class="sh-btn primary" data-sh="resume" data-step="${step}"><b>🌿 ${L('이어서 꾸미기', 'Carry on', '続きから作る')} · ${nums[step]} ${SJ.GUIDE_STEPS[step].label()}</b>${flow}</button>
          <button type="button" class="sh-btn" data-sh="presets"><b>🎯 ${L('추천 세팅으로 바꾸기', 'Use a ready-made setup instead', 'おすすめセットに替える')}</b><small>${L('종류·난이도만 고르면 어항이 완성돼요', 'Choose a kind and a level, and the tank is done', '種類とレベルを選ぶだけで完成')}</small></button>
        </div>`;
      else if (shView === 'new') el.innerHTML = `<div class="sh-head"><button type="button" class="btn btn-sm" data-sh="home">‹ ${sample ? L('예시 어항', 'Example', '見本の水槽') : L('내 어항', 'My tank', 'マイ水槽')}</button><h2>➕ ${L('새 어항 만들기', 'Start a new tank', '新しい水槽を作る')}</h2></div>
        <div class="sh-grid">
          <button type="button" class="sh-btn primary" data-sh="lv1"><b>🎯 ${L('추천 세팅으로 시작', 'Start from a ready-made setup', 'おすすめセットで始める')}</b><small>${L('고르기만 하면 어항이 완성돼요', 'Just pick one and the tank is done', '選ぶだけで水槽が完成')}</small></button>
          <button type="button" class="sh-btn" data-sh="lv2"><b>🌿 ${L('직접 꾸미기', 'Build it myself', '自分で作る')}</b>${flow}</button>
        </div>`;
      else if (!shView) el.innerHTML = `<h2>${sample ? `👀 ${L('예시 어항', 'Example tank', '見本の水槽')}` : `🐠 ${L('내 어항', 'My tank', 'マイ水槽')}`} <small>${name ? `<b class="sh-name">${String(name).replace(/[&<>"]/g, x => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[x]))}</b> · ` : ''}${L(`생물 ${fish} · 수초 ${state.plantItems.length} · 구조물 ${state.hardscapeItems.length}`, `${fish} animal${fish === 1 ? '' : 's'} · ${state.plantItems.length} plant${state.plantItems.length === 1 ? '' : 's'} · ${state.hardscapeItems.length} decor`, `生体${fish}・水草${state.plantItems.length}・素材${state.hardscapeItems.length}`)}</small></h2>
        <div class="sh-grid three">
          <button type="button" class="sh-btn" data-sh="layout"><b>✏️ ${L('꾸미기', 'Edit', '編集')}</b></button>
          <button type="button" class="sh-btn" data-sh="view" data-view="sim"><b>🧪 ${L('시뮬레이션', 'Simulation', 'シミュレーション')}</b></button>
          <button type="button" class="sh-btn" data-sh="view" data-view="more"><b>☰ ${L('더 보기', 'More', 'その他')}</b></button>
        </div>
        <div class="sh-facts"><button type="button" class="sh-fact" data-sh="power">⚡ <span id="shPower"></span> ›</button><button type="button" class="sh-fact" data-sh="cycle">🧫 <span id="shCycle"></span> ›</button></div>
        <button type="button" class="sh-opt sh-new" data-sh="view" data-view="new"><span><b>➕ ${L('새 어항 만들기', 'Start a new tank', '新しい水槽を作る')}</b><small>${sample ? L('지금 보이는 건 예시예요. 추천 세팅을 고르거나 직접 꾸며 보세요', 'This one is an example. Pick a setup or build your own', '今のは見本です。おすすめを選ぶか自分で作ってみましょう') : L('추천 세팅을 고르거나 처음부터 꾸며요', 'Pick a setup or build one from scratch', 'おすすめを選ぶか、最初から作ります')}</small></span><i aria-hidden="true">›</i></button>${miss.length ? `<div class="sh-opt sh-miss"><span><b>⚙️ ${(t => L(`${t}${miss[miss.length - 1].step === 'light' ? '이' : '가'} 아직 없어요`, `No ${t} yet`, `${t}がまだありません`))(miss.map(m => m.label).join(L('·', ' or ', '・')))}</b><small>${miss[0].step === 'filter' ? L('여과기가 없으면 생물이 오래 살기 어려워요', 'Without a filter animals do not do well for long', 'ろ過器がないと生体は長く暮らせません') : L('조명이 없으면 어항이 어둡고 수초가 자라지 못해요', 'Without a light the tank is dark and plants cannot grow', '照明がないと水槽が暗く、水草が育ちません')}</small></span><button type="button" class="btn btn-sm btn-teal" data-sh="gear" data-step="${miss[0].step}">${L('고르기', 'Choose', '選ぶ')}</button></div>` : ''}`;
      else if (shView === 'more') el.innerHTML = `<div class="sh-head"><button type="button" class="btn btn-sm" data-sh="home">‹ ${sample ? L('예시 어항', 'Example', '見本の水槽') : L('내 어항', 'My tank', 'マイ水槽')}</button><h2>☰ ${L('더 보기', 'More', 'その他')}</h2></div>
        <div class="sh-grid">${SH_CATS().filter(c => c.id !== 'sim').map(c => `<button type="button" class="sh-btn" data-sh="view" data-view="${c.id}"><b>${c.ico} ${c.name}</b><small>${c.sub}</small></button>`).join('')}</div>
        <button type="button" class="sh-link" data-sh="replay">❓ ${L('버튼 안내 다시 보기', 'Show the button tour again', 'ボタンの案内をもう一度見る')}</button>
        <button type="button" class="sh-link" data-sh="full">${L('예전처럼 모든 기능을 한 화면에 보기 ›', 'Show everything on one screen, as before ›', '以前のように全機能を1画面に表示 ›')}</button>`;
      else {
        const c = SH_CATS().find(x => x.id === shView);
        const escapeHTML = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
        const item = (id) => { const t = document.getElementById(id); if (!t) return ''; const ic = { btnHomeList: '🛒 ', btnHomeTools: '🧮 ', btnHomePhoto: '📷 ', btnHomeFind: '🔍 ', btnHomeSlots: '📦 ', btnHomeShare: '🔗 ' }[id] || ''; const tx = ic + (t.querySelector('b')?.textContent || t.textContent), sm = t.querySelector('small')?.textContent || ''; return t.tagName === 'A' ? `<a class="sh-btn" data-lk="${id}" href="${t.getAttribute('href')}"><b>${escapeHTML(tx.trim())}</b></a>` : `<button type="button" class="sh-btn" data-sh="go" data-go="${id}"><b>${escapeHTML(tx.trim())}</b><small>${escapeHTML(sm)}</small></button>`; };
        el.innerHTML = `<div class="sh-head"><button type="button" class="btn btn-sm" data-sh="${c.id === 'sim' ? 'home' : 'more'}">‹ ${c.id === 'sim' ? (sample ? L('예시 어항', 'Example', '見本の水槽') : L('내 어항', 'My tank', 'マイ水槽')) : L('더 보기', 'More', 'その他')}</button><h2>${c.ico} ${c.name}</h2></div>` + (c.id === 'sim' ? `<p class="sh-note">${L('어항 아래 버튼으로 먹이·환수·시간을 조작해 보세요. 아래 관리 수첩에 기록이 남아요.', 'Use the buttons under the tank to feed, change water and move time. The care log below keeps a record.', '水槽の下のボタンでエサ・水換え・時間を操作できます。下の管理ノートに記録が残ります。')}</p>` : `<div class="sh-grid">${c.items.map(item).join('')}</div>`);
      }
    }
    if (el.hidden) el.hidden = false;
    if (mode === 'done' && !shView) {   // the two things people come looking for, on the first screen (kept up to date without redrawing the card)
      const put = (id, tx) => { const x = document.getElementById(id); if (x && x.textContent !== tx) x.textContent = tx; };
      put('shPower', L(`전기세 월 ${monthlyCostText()}`, `Power ${monthlyCostText()}/mo`, `電気代 月${monthlyCostText()}`));
      put('shCycle', SJ.isCycling() ? L(`물잡이 중 ${Math.round(state.cycleMaturity)}%`, `Cycling ${Math.round(state.cycleMaturity)}%`, `立ち上げ中 ${Math.round(state.cycleMaturity)}%`) : L('물잡이 해 보기', 'Try cycling', '立ち上げを試す'));
    }
    if (mode === 'done') tourMaybeDone();
  }
  // watching the tank in fullscreen or 3D, or a running acclimation timer: the phone keeps its screen on. It is let go of when the view is left; the browser lets go of it itself
  // when the page is out of sight (asked for again on return), and may refuse (battery low, no touch yet): then the next touch asks again
  function keepScreenOn() {
    const wl = navigator.wakeLock; if (!wl?.request) return;
    let lock = null, asking = false;
    const wanted = () => !document.hidden && (document.body.classList.contains('tank-full') || document.body.classList.contains('v3-open') || document.body.classList.contains('acclim-on'));
    const sync = async () => {
      if (!wanted()) { const l = lock; lock = null; l?.release().catch(() => {}); return; }
      if (lock || asking) return;
      asking = true;
      try {
        const l = await wl.request('screen');
        if (wanted()) { lock = l; l.addEventListener('release', () => { if (lock === l) lock = null; }); } else l.release().catch(() => {});   // left meanwhile
      } catch (_) {}
      asking = false;
    };
    new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', sync);
    document.addEventListener('pointerup', sync, true);
  }
  function handleSimpleCardClick(e) {
    const b = e.target.closest('[data-sh]');
    if (!b) return;
    const act = b.dataset.sh;
    window.sjTrack?.('simple_home', { act });
    if (act === 'presets' || act === 'lv1') { if (shView) setShView(''); SJ.presetGroup = 'fish'; SJ.presetQuery = ''; SJ.presetLevel = 0; SJ.presetSize = 'all'; openPresetModal(); return; }
    if (act === 'lv2') {
      if (shView === 'new') {   // a tank is there already: asked first (with the offer to keep it in a slot), and ↶ brings it back
        const go = () => {
          SJ.detachActiveSlot?.(); setEmptyTank(); state.cycleMaturity = 100; syncWiringAuto();
          startDismissed = true; shView = ''; document.body.classList.remove('tools-open'); easyStart(); renderSelectionBar(); recalcAndRenderAll(true); historyCheckpoint();
          state.guided = true; openShop('layout', 'tank'); tourSoon('shop', 700);
        };
        if (keptExample()) go(); else SJ.confirmReplace('reset', go);
        return;
      }
      easyStart();
      if (!isTankEmpty()) { historyCheckpoint(); setEmptyTank(); state.cycleMaturity = 100; if (typeof syncWiringAuto === 'function') syncWiringAuto(); }
      exampleSig = null; startDismissed = true; recalcAndRenderAll(true); historyCheckpoint();
      state.guided = true; openShop('layout', 'tank'); tourSoon('shop', 700); return;
    }
    if (act === 'keep') { if (isTankEmpty()) { try { showExampleTank(); } catch (_) {} } ownExample(); exKept = exampleSigNow(); try { localStorage.setItem('aq_ex_kept', exKept); } catch (_) {} recalcAndRenderAll(true); return; }
    if (act === 'power') { document.getElementById('btnTankInfo')?.click(); setTimeout(() => document.getElementById('txtPowerTitle')?.scrollIntoView({ block: 'start' }), 120); /* an opening window goes to its top first */ return; }
    if (act === 'cycle') { setShView('sim'); SJ.openCarePanel('timeBar'); const b2 = document.getElementById('btnNewCycle'); b2?.scrollIntoView({ block: 'center' }); b2?.classList.add('look-here'); setTimeout(() => b2?.classList.remove('look-here'), 4000); return; }
    if (act === 'resume') { const st = SJ.GUIDE_STEPS[+b.dataset.step || 0]; state.guided = true; openShop(st.mode, st.tab); tourSoon('shop', 700); return; }
    if (act === 'layout') { openShop('layout', 'layout'); tourSoon('shop', 700); return; }
    if (act === 'gear') { SJ.openGearFor?.(b.dataset.step); tourSoon('shop', 700); return; }
    if (act === 'view') { const v = e.target.closest('[data-view]').dataset.view; setShView(v); tourSoon(v); return; }
    if (act === 'home') { setShView(''); return; }
    if (act === 'more') { setShView('more'); return; }
    if (act === 'replay') { tourHush = false; try { TOUR_KEYS.forEach(k => localStorage.removeItem('aq_tour_' + k)); } catch (_) {} setShView(''); tourMaybeDone(); return; }
    if (act === 'go') { document.getElementById(e.target.closest('[data-go]').dataset.go)?.click(); return; }
    if (act === 'full') { setSimpleHome(false); }
  }
  // ---- first-time tour (r469): a finger on each button in turn, with a line on what it does. Shown once per tour.
  let tour = null;
  const tourSeen = (key) => { try { return !!localStorage.getItem('aq_tour_' + key); } catch (_) { return true; } };
  const TOUR_MODALS = { presetModal: 'preset', listModal: 'list', toolsModal: 'tools', findModal: 'findm', slotsModal: 'slots', shareModal: 'share' };
  function tourContext() {   // which screen is in front right now (the tour of a screen runs only while it is)
    const c = document.body.classList;
    if (document.querySelector('.rc-bd')) return '';
    const m = [...document.querySelectorAll('.modal-backdrop.open, [id$="Modal"].open')];
    if (m.length) return m.length === 1 ? (TOUR_MODALS[m[0].id] || '') : '';
    if (c.contains('v3-open')) return 'v3';
    if (c.contains('tank-full')) return 'full';
    if (c.contains('in-shop')) { const t = 'tab_' + state.mainTab; return !tourSeen('shop') || !TOURS[t] ? 'shop' : t; }   // the shop as a whole first, then each tab the first time it is opened
    if (!c.contains('sh-on') || c.contains('sh-start')) return '';
    if (shView === 'sim' && ['timeBar', 'previewBar', 'lightBar'].some(id => document.getElementById(id)?.hidden === false)) return '';   // a panel is being used: not over it
    return shView || (document.querySelector('#simpleCard [data-view="sim"]') ? 'done' : '');
  }
  const tourBusy = (key) => tourContext() !== key;
  const tourFind = (sel) => [...document.querySelectorAll(sel)].find(t => t.getClientRects().length && getComputedStyle(t).visibility !== 'hidden' && !(t.parentElement?.closest('details:not([open])') && !t.closest('summary'))) || null;   // the first one actually on screen
  function tourEnd() {
    if (!tour) return;
    if (tour.key) { try { localStorage.setItem('aq_tour_' + tour.key, '1'); } catch (_) {} }
    clearInterval(tour.watch); tour.el.remove(); tour.veil.remove(); tour.target?.classList.remove('tour-on');
    window.removeEventListener('resize', tourPlace); window.removeEventListener('scroll', tourPlace, true); document.removeEventListener('keydown', tourKey, true);
    tour = null;
  }
  function tourKey(e) { if (!tour) return; if (e.key === 'Escape') { e.stopPropagation(); tourEnd(); tourHush = true; }
    else if (e.key === 'Tab') {   // the keyboard stays inside the tip too: what is behind the veil cannot be tapped, so it is not to be tabbed to either
      const bs = [...tour.el.querySelectorAll('button, a[href]')].filter(x => x.getClientRects().length); if (!bs.length) return;
      e.preventDefault(); e.stopPropagation(); const i = bs.indexOf(document.activeElement); bs[(i + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus(); } }
  function tourPlace() {
    if (!tour) return;
    const t = tour.target; if (!t || !t.isConnected || !t.getClientRects().length) { if (tourContext() !== tour.ctx) { tour.key = ''; tourEnd(); } else tourShow(tour.i);   /* screen gone: leave, unseen; button redrawn: find it again */
      return; }
    const r = t.getBoundingClientRect(), el = tour.el, vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const c = document.body.classList, rot = (c.contains('tank-full') && c.contains('tank-rot')) || c.contains('v3-turned');   // the screen is drawn turned on its side: the tip turns with it
    const bw = Math.min(300, (rot ? vh : vw) - 16); el.style.width = bw + 'px';
    const bh = el.offsetHeight, hand = el.querySelector('.tour-hand');
    if (rot) {
      const left = r.left > bh + 44;   // "below" on the turned screen is to the left
      el.classList.toggle('up', !left);
      const cx = left ? r.left - 34 - bh / 2 : r.right + 34 + bh / 2, cy = Math.max(bw / 2 + 8, Math.min(vh - bw / 2 - 8, r.top + r.height / 2));
      el.style.left = (cx - bw / 2) + 'px'; el.style.top = (cy - bh / 2) + 'px'; el.style.transform = 'rotate(90deg)';
      hand.style.left = Math.max(10, Math.min(bw - 34, r.top + r.height / 2 - cy + bw / 2 - 12)) + 'px';
      return;
    }
    el.style.transform = '';
    const below = r.bottom + bh + 44 < vh || r.top < bh + 44;
    el.classList.toggle('up', !below);
    const left = Math.max(8, Math.min(vw - bw - 8, r.left + r.width / 2 - bw / 2));
    el.style.left = left + 'px'; el.style.top = Math.max(8, Math.min(vh - bh - 8, below ? r.bottom + 34 : r.top - bh - 34)) + 'px';
    hand.style.left = Math.max(10, Math.min(bw - 34, r.left + r.width / 2 - left - 12)) + 'px';
  }
  function tourShow(i) {
    if (!tour) return;
    tour.target?.classList.remove('tour-on');
    let step = null;
    for (; i < tour.steps.length; i++) { const t = tourFind(tour.steps[i][0]); if (t) { step = tour.steps[i]; tour.target = t; break; } }
    if (!step) { if (!tour.shown) tour.key = '';   /* nothing to point at yet: not counted as seen */
      tourEnd(); return; }
    tour.shown = true;
    tour.i = i;
    const last = !tour.steps.slice(i + 1).some(s => tourFind(s[0]));
    tour.target.classList.add('tour-on');
    tour.el.querySelector('.tour-text').textContent = step[1];
    tour.el.querySelector('.tour-n').textContent = `${i + 1} / ${tour.steps.length}`;
    tour.el.querySelector('[data-tour="next"]').textContent = last ? L('알겠어요', 'Got it', 'わかりました') : L('다음 ›', 'Next ›', '次へ ›');
    tour.el.querySelector('[data-tour="skip"]').hidden = last;
    try { tour.target.scrollIntoView({ block: 'center', behavior: 'auto' });
      // on a low screen the middle is behind the tank, which stays at the top: the button is brought out from under it
      // (what stays: the tank as one piece, or, with the simulation tools open, the picture and its row of buttons each by itself)
      const rt = tour.target.getBoundingClientRect(); let over = 0;
      for (const x of document.querySelectorAll('.top-pinned-shell, .canvas-shell, .view-tools')) { const rs = x.getBoundingClientRect();
        if (getComputedStyle(x).position === 'sticky' && rs.height && !x.contains(tour.target) && rt.left < rs.right && rt.right > rs.left) over = Math.max(over, rs.bottom + 14 - rt.top); }   // on a wide screen the tank is beside it, not above
      if (over > 0) window.scrollBy({ top: -over, behavior: 'instant' });
    } catch (_) {}
    tourPlace();
  }
  let tourHush = false;   // one "skip" is meant for all of them, for as long as this page is open: no next tip right behind it
  function startTour(key, steps) {
    if (tour || !simpleOn() || tourSeen(key) || tourHush || tourBusy(key) || !steps) return false;
    const el = document.createElement('div'); el.className = 'tour-tip'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-live', 'polite');
    el.innerHTML = `<span class="tour-hand" aria-hidden="true">👆</span><div class="tour-text"></div><div class="tour-foot"><span class="tour-n"></span><button type="button" class="tour-skip" data-tour="skip">${L('건너뛰기', 'Skip', 'スキップ')}</button><button type="button" class="btn btn-teal btn-sm" data-tour="next"></button></div>`;
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-tour]'); if (!b || !tour) return; if (b.dataset.tour !== 'skip') { tourShow(tour.i + 1); return; }
      tourEnd(); tourHush = true;
      if (TOUR_KEYS.some(k => !tourSeen(k))) showToast(L('지금은 안내를 그만 보여 드릴게요', 'No more tips for now', '今は案内を表示しません'), '', { label: L('안내 모두 끄기', 'Turn off all tips', '案内をすべてオフ'), epoch: false,
        fn: () => { tourEnd(); try { TOUR_KEYS.forEach(k => localStorage.setItem('aq_tour_' + k, '1')); } catch (_) {} showToast(L('안내를 껐어요 · [더 보기]에서 다시 볼 수 있어요', 'Tips are off · see them again under More', '案内をオフにしました ·「その他」からもう一度見られます'), 'ok'); } });
    });
    // a see-through sheet under the tip: while the tour is up, taps elsewhere do nothing, so it ends only by Next / Skip / Esc
    const veil = document.createElement('div'); veil.className = 'tour-veil';
    veil.addEventListener('click', () => { el.classList.remove('nudge'); void el.offsetWidth; el.classList.add('nudge'); });
    document.body.appendChild(veil); document.body.appendChild(el);
    tour = { key, ctx: key, steps, el, veil, i: 0, target: null };
    tour.watch = setInterval(() => { if (!tour) return; if (tourContext() !== tour.ctx) { tour.key = ''; tourEnd(); } else if (!tour.target?.isConnected) tourShow(tour.i); else tourPlace(); }, 400);   // its screen went away under it (back button): leave, to be shown another time
    window.addEventListener('resize', tourPlace); window.addEventListener('scroll', tourPlace, true); document.addEventListener('keydown', tourKey, true);
    tourShow(0);
    return !!tour;
  }
  const TOURS = {
    done: () => [
      ['[data-sh="layout"]', L('수조·바닥재·장비·수초·생물을 바꾸거나 더 넣어요', 'Change or add the tank, substrate, gear, plants and animals', '水槽・底床・機器・水草・生体を変えたり追加します')],
      ['[data-view="sim"]', L('먹이·환수·시간 흐름으로 수질 변화를 해 봐요', 'Feed, change water and let time pass to see the water change', 'エサ・水換え・時間経過で水質の変化を試せます')],
      ['[data-view="more"]', L('준비물·계산기·도감·저장·공유는 여기 있어요', 'Shopping list, calculators, guides, saving and sharing are here', '買い物リスト・計算機・図鑑・保存・共有はここにあります')],
      ['#lookSwitch', L('2D 그림과 3D 화면을 바꿔 볼 수 있어요', 'Switch between the 2D picture and the 3D view', '2Dの絵と3D表示を切り替えられます')],
      ['#btnFullTank', L('어항을 화면 가득 크게 봐요', 'See the tank on the whole screen', '水槽を画面いっぱいに表示します')],
    ],
    sim: () => [
      ['#btnFeed', L('먹이를 줘요. 너무 많이 주면 수질이 나빠져요', 'Feed the fish. Too much spoils the water', 'エサをあげます。あげすぎると水が汚れます')],
      ['#btnWaterChange', L('물을 갈아 줘요. 옆에서 비율을 고를 수 있어요', 'Change some water. Pick how much next to it', '水換えをします。となりで割合を選べます')],
      ['#btnTimeOpen', L('시간을 흘려서 며칠 뒤 수질과 성장을 봐요', 'Let time pass to see the water and the growth days later', '時間を進めて、数日後の水質と成長を見ます')],
      ['#btnTrim', L('자란 수초를 다듬어요', 'Trim plants that have grown', '伸びた水草をトリミングします')],
      ['.tank-status', L('수온·pH·수용률·이끼 같은 지금 어항 상태예요. 누르면 설명이 나와요', 'The tank right now: temperature, pH, stocking, algae. Tap one for an explanation', '水温・pH・収容率・コケなど今の状態です。押すと説明が出ます')],
      ['[data-sh="home"]', L('여기를 누르면 내 어항 화면으로 돌아가요', 'This takes you back to your tank', 'ここを押すとマイ水槽に戻ります')],
    ],
    shop: () => [
      ['#shopTabs', L('탭을 눌러 수조·바닥재·장비·수초를 차례로 골라요', 'Tap a tab to choose the tank, substrate, gear and plants in turn', 'タブを押して水槽・底床・機器・水草を順に選びます')],
      ['.canvas-shell', L('고른 것은 위 어항에 바로 보여요. 수초·돌은 끌어서 옮길 수 있어요', 'What you pick shows in the tank at once. Drag plants and rocks to move them', '選んだものはすぐ水槽に表示。水草や石はドラッグで動かせます')],
      ['#btnShopSwitch', L('여기서 물고기·새우 고르기와 레이아웃을 오가요', 'Switch between choosing animals and the layout here', 'ここで生体選びとレイアウトを切り替えます')],
      ['#btnUndo', L('잘못 넣었으면 되돌리기를 눌러요', 'Undo if something went in by mistake', '間違えたら元に戻せます')],
      ['#btnShopBack', L('다 됐으면 홈으로 돌아가요. 어항은 자동 저장돼요', 'Go home when you are done. The tank is saved by itself', '終わったらホームへ。水槽は自動保存されます')],
    ],
    more: () => [
      ['[data-view="prep"]', L('살 것 정리와 각종 계산은 여기예요', 'Shopping list and calculators are here', '買い物の整理と計算はここ')],
      ['[data-view="find"]', L('잡은 물고기 찾기와 도감·가이드는 여기예요', 'Identifying a catch, the species guide and articles are here', '採集魚の同定と図鑑・ガイドはここ')],
      ['[data-view="save"]', L('어항을 여러 개 저장하거나 공유할 때 여기예요', 'Saving several tanks and sharing are here', '水槽の保存と共有はここ')],
      ['[data-sh="replay"]', L('버튼 안내를 다시 보고 싶으면 여기를 눌러요', 'Press this to see the button tour again', 'ボタンの案内をもう一度見たいときはここ')],
    ],
    prep: () => [
      ['[data-go="btnHomeList"]', L('지금 어항에 필요한 장비·수초를 구매 목록으로 보여 줘요', 'A shopping list of the gear and plants this tank needs', 'この水槽に必要な機器・水草を買い物リストで表示')],
      ['[data-go="btnHomeTools"]', L('합사 추천, 어항 무게, 소금욕·약 용량 같은 계산을 해요', 'Tankmate suggestions, tank weight, salt bath and dosing calculators', '混泳おすすめ、水槽の重さ、塩浴・薬の量などの計算')],
      ['[data-go="btnHomePhoto"]', L('내 어항 사진을 올리면 그 위에 따라 배치할 수 있어요', 'Upload a photo of your tank and lay things out over it', '水槽の写真を下絵にして配置できます')],
    ],
    find: () => [
      ['[data-go="btnHomeFind"]', L('잡아 온 물고기를 모양·무늬로 찾고 보호종인지 확인해요', 'Find a fish you caught by shape and pattern, and check whether it is protected', '採集した魚を形や模様で探し、保護種か確認できます')],
      ['[data-lk="lnkHdrGuide"]', L('생물·수초별 적정 수온·크기·기르는 요령을 볼 수 있어요', 'Temperature, size and care notes for each animal and plant', '生体・水草ごとの適温・サイズ・飼育のコツ')],
      ['[data-lk="lnkHdrArticles"]', L('물잡이·환수 같은 관리 방법을 정리한 글이에요', 'Articles on cycling, water changes and other care', '立ち上げ・水換えなど管理方法の記事です')],
    ],
    save: () => [
      ['[data-go="btnHomeSlots"]', L('어항을 6개까지 따로 저장해 두고 바꿔 가며 볼 수 있어요', 'Keep up to 6 tanks and switch between them', '水槽を6つまで保存して切り替えられます')],
      ['[data-go="btnHomeShare"]', L('이 어항을 링크나 카드 이미지로 보내요', 'Send this tank as a link or a card image', 'この水槽をリンクやカード画像で送れます')],
    ],
    tab_tank: () => [
      ['#selTankGroup', L('① 수조: 큐브·표준·대형 같은 수조 종류를 먼저 골라요', '① Tank: first choose the kind — cube, standard, large…', '① 水槽：まずキューブ・標準・大型など種類を選びます')],
      ['#tabContent .tank-card', L('크기를 누르면 위 어항이 바로 그 크기로 바뀌어요', 'Tap a size and the tank above changes at once', 'サイズを押すと上の水槽がすぐ変わります')],
      ['#rngWaterLevel', L('물 높이도 여기서 조절해요', 'Set the water level here', '水位もここで調整します')],
      ['#guideNext', L('정했으면 여기를 눌러 다음 단계(바닥재)로 넘어가요', 'When it is set, press here for the next step (substrate)', '決まったらここを押して次（底床）へ進みます')],
    ],
    tab_substrate: () => [
      ['#tabContent [data-substrate]:not(.active)', L('② 바닥재: 누르면 어항 바닥에 깔려요. 수초를 심을 거면 소일이나 흑사가 좋아요', '② Substrate: tap one to lay it. For plants, soil or dark sand works well', '② 底床：押すと敷かれます。水草を植えるならソイルや黒砂がおすすめ')],
      ['#guideNext', L('골랐으면 다음 단계(장비)로 넘어가요', 'Then go on to the next step (gear)', '選んだら次（機器）へ進みます')],
    ],
    tab_gear: () => [
      ['[data-gear-autofix]', L('③ 장비: 잘 모르겠으면 이 버튼 하나로 수조에 맞는 장비를 한 번에 골라 줘요', '③ Gear: not sure? This one button picks gear that fits the tank', '③ 機器：迷ったらこのボタン1つで水槽に合う機器をまとめて選びます')],
      ['#tabContent .gear-step.on', L('직접 고를 땐 여과 → 수류 → 히터 → 조명 순서로 하나씩 골라요', 'Or choose one by one: filter → flow → heater → light', '自分で選ぶなら、ろ過→水流→ヒーター→照明の順に')],
      ['#tabContent [data-filter-id]', L('카드를 누르면 그 장비가 어항에 달려요', 'Tap a card and that gear is fitted to the tank', 'カードを押すとその機器が水槽に付きます')],
      ['#tabContent .gear-next', L('이 버튼으로 다음 장비로 넘어가요', 'This button goes on to the next kind of gear', 'このボタンで次の機器へ進みます')],
    ],
    tab_layout: () => [
      ['#selLayoutCat', L('④ 수초·구조물: 유목·돌·수초 중 종류를 골라요. 유목과 돌을 먼저 놓으면 꾸미기 쉬워요', '④ Plants & rocks: choose wood, stone or plants. Wood and stones first makes it easier', '④ 水草・素材：流木・石・水草から選びます。流木と石を先に置くと作りやすいです')],
      ['#tabContent [data-layout-delta="1"]', L('＋를 누르면 어항에 놓여요', 'Press ＋ to put it in the tank', '＋を押すと水槽に置かれます')],
      ['#tabContent .cat-sz-btn', L('놓기 전에 S·M·L로 크기를 정할 수 있어요', 'Pick S, M or L before you place it', '置く前にS・M・Lでサイズを決められます')],
      ['.canvas-shell', L('놓인 것은 어항에서 끌어서 옮기고, 눌러서 돌리거나 지워요', 'Drag what you placed to move it; tap it to turn or remove it', '置いたものはドラッグで移動、タップで回転・削除できます')],
      ['#tabContent .comp-fold > summary', L('구도가 막막하면 여기를 열어 스타일 템플릿을 골라요. 한 번에 배치돼요', 'Stuck on the composition? Open this and pick a style template: it is laid out in one go', '構図に迷ったらここを開いてスタイルテンプレートを選びます。一気に配置できます')],
      ['#guideNext', L('다 꾸몄으면 마지막 단계(생물)로 넘어가요', 'When the layout is done, go on to the last step (livestock)', 'できたら最後（生体）へ進みます')],
    ],
    tab_fish: () => [
      ['#shopNotice', L('⑤ 생물: 지금 어항의 수온·pH예요. 여기에 맞는 생물을 고르면 돼요', '⑤ Livestock: this is your tank\'s temperature and pH — choose animals that fit', '⑤ 生体：今の水槽の水温・pHです。これに合う生体を選びます')],
      ['#tabContent [data-fish-compat-toggle]', L('켜면 지금 어항과 궁합이 맞는 생물만 보여요', 'Turn this on to see only animals that suit this tank', 'オンにすると今の水槽に合う生体だけ表示します')],
      ['#tabContent [data-fish-tag]', L('처음이면 초보 추천부터 보세요', 'New to this? Start with the beginner picks', '初めてなら初心者おすすめから')],
      ['#tabContent [data-fish-delta="1"]', L('＋로 마릿수를 넣어요. 안 맞는 조합이면 바로 알려 줘요', 'Press ＋ to add. You are told at once if a mix does not work', '＋で数を入れます。合わない組み合わせはすぐ知らせます')],
      ['#guideNext', L('다 넣었으면 여기를 눌러 완성해요', 'When they are in, press here to finish', '入れ終わったらここを押して完成')],
    ],
    preset: () => [
      ['#presetModal .ps-combo-btn', L('열대어·토종어·새우·거북이 등 어항 종류를 골라요', 'Choose the kind of tank: tropical, native, shrimp, turtle…', '熱帯魚・日本淡水魚・エビ・カメなど水槽の種類を選びます')],
      ['#presetModal [data-preset-level="1"]', L('난이도로 좁혀요. 처음이면 입문부터 보세요', 'Narrow by level. If this is your first tank, start with the easiest', 'レベルで絞り込み。初めてなら入門から')],
      ['#presetModal [data-preset-apply]', L('마음에 드는 세팅의 적용 버튼을 누르면 어항이 완성돼요', 'Press Apply on the setup you like and the tank is done', '気に入ったセットの適用ボタンを押すと水槽が完成')],
    ],
    list: () => [
      ['#listModal .buy-chk', L('산 것은 체크해 두면 남은 것만 보기 쉬워요', 'Tick what you have bought to see what is left', '買ったものにチェックすると残りが分かります')],
      ['#listModal [data-buy-kind]', L('검색을 누르면 그 제품을 쇼핑몰에서 찾아봐요', 'Search opens that product in a shop', '検索を押すとその商品をショップで探します')],
    ],
    tools: () => [
      ['#toolsModal [data-tools-tab="recommend"]', L('지금 어항에 같이 넣기 좋은 생물을 추천해요', 'Suggests animals that go well with this tank', 'この水槽に合う生体をおすすめします')],
      ['#toolsModal [data-tools-tab="weight"]', L('물·바닥재·수조를 합친 무게로 받침대가 버티는지 봐요', 'Total weight of water, substrate and tank — will the stand hold?', '水・底床・水槽の総重量で台が耐えられるか確認')],
      ['#toolsModal [data-tools-tab="calc"]', L('소금욕·약 용량을 물 양에 맞춰 계산해요', 'Salt bath and medicine doses for your water volume', '塩浴・薬の量を水量に合わせて計算')],
      ['#toolsModal [data-tools-tab="acclimate"]', L('새 물고기 물맞댐 시간을 타이머로 재요', 'A timer for acclimating new fish', '新しい魚の水合わせをタイマーで計ります')],
      ['#toolsModal [data-tools-tab="symptom"]', L('아픈 증상이나 이끼 종류를 골라 대처법을 봐요', 'Pick a symptom or an algae type to see what to do', '症状やコケの種類を選んで対処法を見ます')],
    ],
    findm: () => [
      ['#findModal [data-find-tab="id"]', L('잡은 곳·모양·무늬를 골라 어떤 물고기인지 좁혀요', 'Narrow down a catch by place, shape and pattern', '採集場所・形・模様から魚を絞り込みます')],
      ['#findModal [data-find-tab="log"]', L('언제 어디서 무엇을 잡았는지 일지로 남겨요', 'Keep a log of what you caught, where and when', 'いつどこで何を採ったか記録できます')],
      ['#findModal [data-find-tab="guide"]', L('잡으면 안 되는 보호종과 금지 사항을 확인해요', 'Protected species and what is not allowed', '採ってはいけない保護種と禁止事項を確認')],
      ['#findModal [data-find-tab="prep"]', L('탐어 갈 때 준비물과 옮기는 요령이에요', 'What to bring and how to carry fish home', '採集の持ち物と運び方のコツ')],
    ],
    slots: () => [
      ['#inpSlotName', L('이름을 적고 저장하면 지금 어항이 슬롯에 남아요', 'Type a name and save to keep this tank in a slot', '名前を入れて保存すると今の水槽がスロットに残ります')],
      ['#slotsModal [data-slot-act="bk-out"]', L('모든 어항을 파일로 내려받아 다른 기기로 옮길 수 있어요', 'Download all tanks as a file to move to another device', '全水槽をファイルに保存して他の端末へ移せます')],
      ['#slotsModal [data-slot-act="bk-in"]', L('내려받은 백업 파일을 다시 열어요', 'Open a backup file you saved', '保存したバックアップを開きます')],
    ],
    share: () => [
      ['#shareModal [data-share-act="copy"]', L('링크를 복사해 보내면 받는 사람이 이 어항을 그대로 열어요', 'Copy the link — whoever opens it sees this same tank', 'リンクをコピーして送ると、同じ水槽を開けます')],
      ['#shareModal [data-share-act="image"]', L('어항 사진과 스펙이 담긴 카드 이미지를 만들어요', 'Makes a card image with the tank and its specs', '水槽とスペック入りのカード画像を作ります')],
      ['#shareModal [data-share-act="text"]', L('카페·커뮤니티에 붙여 넣을 스펙 글을 만들어요', 'Makes a spec text to paste into a forum post', 'コミュニティに貼れるスペック文を作ります')],
    ],
    full: () => [
      ['.fs-tab[data-fs-tab="fish"]', L('크게 본 채로 생물·수초·장식을 바로 넣을 수 있어요', 'Add animals, plants and decor without leaving full screen', '全画面のまま生体・水草・飾りを追加できます')],
      ['[data-fs-act="time"]', L('날짜를 누르면 시간을 흘려 볼 수 있어요', 'Tap the day to let time pass', '日付を押すと時間を進められます')],
      ['[data-fs-act="report"]', L('수질 숫자를 누르면 자세한 상태가 나와요', 'Tap a water value for the detailed state', '水質の数値を押すと詳しい状態が出ます')],
      ['[data-fs-act="edit"]', L('편집을 켜면 수초·돌을 끌어서 옮겨요', 'Turn on Edit to drag plants and rocks', '編集をオンにすると水草や石をドラッグできます')],
      ['#btnFullExit', L('✕ 를 누르면 원래 화면으로 돌아가요', '✕ takes you back', '✕ で元の画面に戻ります')],
    ],
    v3: () => [
      ['.v3-move', L('배치를 켜면 3D에서 수초·돌을 옮길 수 있어요. 끄면 화면을 돌려 봐요', 'Turn on Arrange to move plants and rocks in 3D; off, drag to look around', '配置をオンにすると3Dで動かせます。オフなら視点を回せます')],
      ['.v3-feed', L('먹이를 주면 물고기가 모여들어요', 'Feed and the fish gather', 'エサをあげると魚が集まります')],
      ['.v3-light', L('조명을 켜고 꺼 봐요', 'Turn the light on and off', '照明をオン・オフできます')],
      ['.v3-ride', L('물고기 눈으로 어항 안을 헤엄쳐 봐요', 'Swim through the tank as a fish', '魚の目線で水槽の中を泳げます')],
      ['.v3-shot', L('지금 장면을 사진으로 저장해요', 'Save this scene as a picture', 'この場面を写真で保存します')],
      ['.v3-close', L('✕ 를 누르면 2D 화면으로 돌아가요', '✕ goes back to the 2D view', '✕ で2D画面に戻ります')],
    ],
  };
  const tourSoon = (key, ms = 500) => setTimeout(() => startTour(key, TOURS[key]?.()), ms);
  let tourAutoT = 0;
  function tourAuto() {   // after any tap: if the screen now in front has a tour not seen yet, run it
    if (tour || !simpleOn()) return;
    clearTimeout(tourAutoT);
    let tries = 0;
    const go = () => { if (tour) return; const k = tourContext(); if (!k || !TOURS[k] || tourSeen(k)) return; if (!startTour(k, TOURS[k]()) && ++tries < 6) tourAutoT = setTimeout(go, 1000);   /* (3D takes a moment to put its buttons up) */ };
    tourAutoT = setTimeout(go, 750);
  }
  let tourWait = 0;
  function tourMaybeDone() {   // the finished tank is on the simple home for the first time
    if (tour || tourWait || tourSeen('done')) return;
    tourWait = setTimeout(() => { tourWait = 0; if (document.body.classList.contains('sh-on') && !document.body.classList.contains('sh-start') && document.querySelector('#simpleCard [data-view="sim"]')?.offsetParent) startTour('done', TOURS.done()); }, 500);
  }
  function updateExampleBar() {
    updateResume();
    updateSimpleHome();
    const el = document.getElementById('exampleBar');
    if (!el) return;
    const show = isExampleTank();
    for (const id of ['btnHomePreset', 'btnShopPreset']) {   // the example bar already offers 🎯 setups — no second banner under it (home or layout list)
      const hp = document.getElementById(id); if (hp) hp.classList.toggle('ex-dup', show);
    }
    if (!show) { if (!el.hidden) el.hidden = true; return; }
    if (el.dataset.lang !== state.lang || el.hidden) {
      el.dataset.lang = state.lang;
      el.innerHTML = `<span class="ex-label">✨ ${L('예시 어항이에요', 'This is an example tank', 'これは見本の水槽です')} <small>${L('· 마음껏 만져 보고, 내 어항으로 바꿔 보세요', '· play with it, then make it yours', '· 自由に触って、自分の水槽にしてみましょう')}</small></span>
        <button type="button" class="primary" data-ex="presets">🎯 ${L('다른 추천', 'Setups', 'おすすめ')}</button>
        <button type="button" data-ex="diy">🌿 ${L('직접 꾸미기', 'Build my own', '自分で作る')}</button>`;
    }
    el.hidden = false;
  }
  // touch: icon-only buttons (⟲ ⟳ ⇋ ☑ ✥ ⧉ ↶ ↷ …) carry their meaning in title=, which a finger never sees — show it for a moment on tap
  (function () {
    let tip = null, tmr = 0;
    document.addEventListener('pointerup', (e) => {
      if (e.pointerType !== 'touch') return;
      const b = e.target.closest && e.target.closest('button[title]');
      if (!b || b.disabled || !b.title || b.hasAttribute('aria-expanded')) return;   // (a menu button shows its meaning by opening)
      if ([...(b.textContent || '').replace(/\s+/g, '')].length > 2) return;   // a button with words explains itself
      if (!tip) { tip = document.createElement('div'); tip.className = 'touch-tip'; tip.setAttribute('aria-hidden', 'true'); document.body.appendChild(tip); }
      tip.textContent = b.title;
      const r = b.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      let top = r.top - h - 6; if (top < 4) top = r.bottom + 6;
      tip.style.top = top + 'px';
      tip.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.left + r.width / 2 - w / 2)) + 'px';
      tip.classList.add('on'); clearTimeout(tmr); tmr = setTimeout(() => tip.classList.remove('on'), 1500);
    }, { passive: true });
  })();
  function handleExampleBarClick(e) {
    const b = e.target.closest('[data-ex]');
    if (!b) return;
    const act = b.dataset.ex;
    window.sjTrack?.('start_choice', { how: act, from: 'example' });   // what people do with the example tank
    if (act === 'presets') { SJ.presetGroup = 'fish'; SJ.presetQuery = ''; SJ.presetLevel = 0; SJ.presetSize = 'all'; openPresetModal(); return; }
    historyCheckpoint();
    setEmptyTank(); state.cycleMaturity = 100;
    exampleSig = null; startDismissed = true;
    if (typeof syncWiringAuto === 'function') syncWiringAuto();
    recalcAndRenderAll(true);
    historyCheckpoint();
    if (act === 'diy') { state.guided = true; openShop('layout', 'tank'); }
    else if (act === 'demo') { applySetupPreset('beginner'); }
  }
  function handleStartOverlayClick(e) {
    const b = e.target.closest('[data-start]');
    if (!b) return;
    const act = b.dataset.start;
    if (act !== 'close') window.sjTrack?.('start_choice', { how: act, from: 'card' });   // how people begin from an empty tank
    if (act === 'fish' || act === 'turtle') { SJ.presetGroup = act; SJ.presetQuery = ''; SJ.presetLevel = 0; SJ.presetSize = 'all'; openPresetModal(); return; }
    startDismissed = true;
    updateStartOverlay();
    if (act === 'diy') { state.guided = true; openShop('layout', 'tank'); }
    else if (act === 'demo') { applySetupPreset('beginner'); }
    else if (act === 'photo') document.getElementById('btnPhoto').click();
  }

  // 🎣 the fish finder (a tenth of all the code) comes in after the tank is up, or at the first press if that is sooner
  let findWait = null;
  function needFind() {
    if (SJ.initFind) return Promise.resolve();
    return findWait || (findWait = lateScript(document.getElementById('lazyFind').dataset.src).then(() => { SJ.initFind(); }).catch((e) => { findWait = null; throw e; }));
  }
  // a file fetched only when it is needed. One that hangs gives no error: after half a minute it counts as lost, so that the next press can ask again
  const lateLost = {};   // the next try goes to a new address: at the same one the browser would only wait in line behind the one that hangs
  function lateScript(src) {
    return new Promise((ok, no) => {
      const sc = document.createElement('script'), n = lateLost[src] || 0, lost = () => { lateLost[src] = n + 1; clearTimeout(t); sc.remove(); no(new Error('not loaded: ' + src.split('?')[0])); }, t = setTimeout(lost, 30000);
      sc.src = new URL(src, document.baseURI).href + (n ? '&again=' + n : ''); sc.onload = () => { clearTimeout(t); ok(); }; sc.onerror = lost;
      document.head.appendChild(sc);
    });
  }
  // the small line in the middle of the screen while such a file is on its way; on a slow line it says so
  function lateNote(id, text) {
    const w = document.createElement('div'); w.id = id; w.className = 'late-fetch'; w.setAttribute('role', 'status'); w.textContent = text; document.body.appendChild(w);
    const t = setTimeout(() => { w.textContent = text + L(' 인터넷이 느려요', ' Your connection is slow', ' 通信が遅いようです'); }, 8000);
    return () => { clearTimeout(t); w.remove(); };
  }
  function setupLazyFind() {
    if (SJ.initFind) return;
    document.addEventListener('click', (e) => { if (SJ.initFind || !e.target.closest?.('[data-find-open]')) return;
      if (document.getElementById('findFetch')) return;
      const done = lateNote('findFetch', L('🎣 탐어 도구를 불러오고 있어요…', '🎣 Loading the fish finder…', '🎣 採集ツールを読み込んでいます…'));
      needFind().finally(done).then(() => { window.sjTrack?.('find_open'); SJ.renderFind(); document.getElementById('findModal')?.classList.add('open'); })
        .catch(() => showToast(L('탐어 도구를 불러오지 못했어요. 연결을 확인해 주세요', 'Could not load the fish finder. Check your connection', '採集ツールを読み込めませんでした。接続を確認してください'), 'warn')); });
    const later = () => setTimeout(() => needFind().catch(() => {}), 1500);
    if (document.readyState === 'complete') later(); else window.addEventListener('load', later);
  }
  function recalcAndRenderAll(rerenderTab = false) {
    trackStockEvents();
    const emptyNow = isTankEmpty();
    if (state._wasEmpty === true && !emptyNow) markSetup();
    state._wasEmpty = emptyNow;
    state._pvVer = (state._pvVer || 0) + 1;
    syncEntitiesWithStock();
    calculateEcosystem();
    updateAllDisplays();
    if (rerenderTab) {
      renderControlTab();
      renderTankSizeSection();
    }
    renderSelectionBar();
    updateStartOverlay();
    updateExampleBar();
    document.body.classList.toggle('tank-empty', emptyNow);
    const introMore = document.querySelector('#homeIntro .intro-more');
    if (introMore && !introMore.dataset.userToggled) {   // a first visit reads the whole text, whoever is reading; it folds once there is a tank of one's own
      introMore.open = emptyNow || isExampleTank();
    }
    renderHomeStock();
    if (document.getElementById('careCard')?.open) SJ.renderCare?.();
  }

  // 🗂️ home: everything in the tank as chips — tap to select it in the tank, −/+ to change counts right here
  function renderHomeStock(force) {
    const box = document.getElementById('homeStock');
    if (!box) return;
    const short = (o) => loc(o?.name).split(' (')[0].split('（')[0];
    const group = (arr) => { const m = {}; arr.forEach(x => { m[x.id] = (m[x.id] || 0) + 1; }); return Object.entries(m); };
    const fish = Object.entries(state.stockCounts).filter(([, n]) => n > 0);
    const plants = group(state.plantItems), hard = group(state.hardscapeItems);
    const selItem = state.selectedUid ? findPlacedItem(state.selectedUid) : null;
    const sexSig = fish.map(([id]) => { const c = sexCounts(id); return `${c.m}/${c.f}/${c.fry}`; });
    const sig = JSON.stringify([state.lang, fish, sexSig, plants, hard, state.selectedFishId, selItem?.id]);
    if (!force && box._sig === sig) return;
    box._sig = sig;
    if (!fish.length && !plants.length && !hard.length) { box.hidden = true; box.innerHTML = ''; return; }
    const chip = (kind, id, name, n, clr) => {
      const sel = kind === 'fish' ? state.selectedFishId === id : selItem?.id === id;
      const dAttr = (d) => kind === 'fish' ? `data-fish-delta="${d}" data-fish-id="${id}"` : `data-layout-delta="${d}" data-layout-kind="${kind}" data-layout-id="${id}"`;
      return `<span class="pa-fish"><button type="button" class="pa-chip on hs-pick ${sel ? 'sel' : ''}" style="--pa:${clr}" data-hs-pick="${kind}:${id}" title="${L('수조에서 선택', 'Select in the tank', '水槽で選択')}"><canvas class="pa-thumb" width="102" height="81" data-thumb-kind="${kind}" data-thumb-id="${id}"></canvas>${name} <small>×${n}${kind === 'fish' ? (() => { const c = sexCounts(id); return ` ♂${c.m}♀${c.f}${c.fry ? ` 🐣${c.fry}` : ''}`; })() : ''}</small></button><button type="button" class="pa-cnt" ${dAttr(-1)} aria-label="${L('하나 빼기', 'Remove one', '1つ減らす')}">−</button><button type="button" class="pa-cnt" ${dAttr(1)} aria-label="${L('하나 더하기', 'Add one', '1つ増やす')}">+</button></span>`;
    };
    const sec = (label, html) => html ? `<div class="hs-sec">${label}</div><div class="pa-list">${html}</div>` : '';
    const nFish = fish.reduce((a, [, n]) => a + n, 0);
    box.hidden = false;
    const sum = [fish.length ? `🐟 ${nFish}` : '', plants.length ? `🌿 ${state.plantItems.length}` : '', hard.length ? `🪨 ${state.hardscapeItems.length}` : ''].filter(Boolean).join(' · ');
    const open = document.body.classList.contains('stock-open');
    box.innerHTML = `<div class="hs-head hs-top"><button type="button" class="hs-toggle" data-hs-toggle="1" aria-expanded="${open}"><b>🗂️ ${L('내 어항 구성', 'In my tank', 'わたしの水槽')}</b><span class="hs-sum">${sum}</span><span class="hs-caret" aria-hidden="true">${open ? '▴' : '▾'}</span></button><button type="button" class="hs-share" data-hs-info="1">📋 ${L('상세', 'Specs', '詳細')}</button></div>
      <div class="hs-head"><span>${L('이름을 누르면 수조에서 선택 · −/+로 바로 조절', 'Tap a name to select it in the tank · −/+ to adjust', '名前をタップで水槽内を選択 · −/+で調整')}</span></div>
      ${sec(`🐟 ${L(`생물 ${nFish}마리`, `Livestock ${nFish}`, `生体 ${nFish}匹`)}`, fish.map(([id, n]) => chip('fish', id, short(SPECIES.find(s => s.id === id)), n, '#38bdf8')).join(''))}
      ${sec(`🌿 ${L(`수초 ${state.plantItems.length}포기`, `Plants ${state.plantItems.length}`, `水草 ${state.plantItems.length}株`)}`, plants.map(([id, n]) => chip('plant', id, short(PLANTS.find(p => p.id === id)), n, '#4ade80')).join(''))}
      ${sec(`🪨 ${L(`구조물 ${state.hardscapeItems.length}개`, `Hardscape ${state.hardscapeItems.length}`, `素材 ${state.hardscapeItems.length}個`)}`, hard.map(([id, n]) => chip('hardscape', id, short(HARDSCAPES.find(h => h.id === id)), n, '#d6a36b')).join(''))}`;
    drawAllThumbnails();
  }

  // the view moved with two fingers while zoomed in, held so the tank never leaves the screen (no move at 100% or less)
  function stagePan(W, H) {
    const z = state.zoom || 1, mx = Math.max(0, (z - 1) * W / 2), my = Math.max(0, (z - 1) * H / 2);
    state.panX = Math.max(-mx, Math.min(mx, state.panX || 0)); state.panY = Math.max(-my, Math.min(my, state.panY || 0));
    return { x: state.panX, y: state.panY };
  }
  // a touch or click on the tank canvas, in the canvas's own (unturned, unzoomed-screen) pixels
  function stageLocal(src) {
    const canvas = document.getElementById('aquariumCanvas'), r = canvas.getBoundingClientRect();
    if (document.body.classList.contains('tank-rot-ccw')) return { x: r.bottom - src.clientY, y: src.clientX - r.left };   // tank turned −90° on a sideways phone
    if (document.body.classList.contains('tank-rot')) return { x: src.clientY - r.top, y: r.right - src.clientX };         // tank turned +90° on an upright phone
    return { x: src.clientX - r.left, y: src.clientY - r.top };
  }
  // … and the same point in the drawing (zoom and view move taken off)
  function stageXY(e) {
    const canvas = document.getElementById('aquariumCanvas'), w = canvas.offsetWidth, h = canvas.offsetHeight, q = stageLocal(e.touches ? e.touches[0] : e), pn = stagePan(w, h), z = state.zoom || 1;
    return { x: (q.x - w / 2 - pn.x) / z + w / 2, y: (q.y - h / 2 - pn.y) / z + h / 2 };
  }
  function getNormalizedPointFromEvent(e) {
    const canvas = document.getElementById('aquariumCanvas');
    const { x: unzoomedX, y: unzoomedY } = stageXY(e);
    const tank = get2DTankBounds({ width: canvas.offsetWidth, height: canvas.offsetHeight });

    return {
      nx: Math.max(0.01, Math.min(0.99, (unzoomedX - tank.x) / tank.w)),
      ny: Math.max(0.10, Math.min(0.97, (unzoomedY - tank.y) / tank.h))
    };
  }

  function renderPowerHTML() {
    const c = state.computed;
    const hc = heatCalc();
    const RATE = powerRate(), won = money;
    const hoursOf = (d) => d.key === 'cooler' ? (SJ.coolerHours ? SJ.coolerHours(hc) : (hc.coolWatts ? 24 * (hc.coolAvgW || 0) / hc.coolWatts : 0))
      : (d.type === 'heater' || d.type === 'chiller' ? heaterHours() : d.type === 'bask' ? 10 : d.type === 'light' ? 8 * (state.lightBrightness / 100) : d.type === 'co2' ? 8 : 24);
    const hoursLabel = (d) => d.key === 'cooler' ? (SJ.coolerDutyLabel ? SJ.coolerDutyLabel(hc) : L(`실내 ${hc.room}°C 기준 평균 ${Math.round(hc.coolAvgW || 0)}W`, `avg ${Math.round(hc.coolAvgW || 0)}W at ${hc.room}°C`, `室温${hc.room}°Cで平均 ${Math.round(hc.coolAvgW || 0)}W`))
      : (d.type === 'heater' || d.type === 'chiller' ? heaterDutyLabel() : d.type === 'bask' ? L('하루 약 10시간', '~10 h/day', '1日約10時間')
      : d.type === 'light' ? L(`하루 8시간 · 밝기 ${state.lightBrightness}%`, `8 h/day · ${state.lightBrightness}%`, `1日8時間・明るさ${state.lightBrightness}%`)
      : d.type === 'co2' ? L('하루 8시간', '8 h/day', '1日8時間') : L('24시간', '24 h/day', '24時間'));
    const icon = { filter: '🧽', heater: '🌡️', chiller: '❄️', light: '💡', co2: '🫧', air: '💨', bask: '☀️', wave: '🌊' };
    const devs = getPowerDevices().map(d => { const kwh = d.watts * hoursOf(d) * 30 / 1000; return { ...d, kwh, cost: kwh * RATE }; });
    const total = devs.reduce((a, d) => a + d.cost, 0) || 1;
    const short = (n) => n.split(' (')[0].split('（')[0];
    return `<div class="pw-box">
      <div class="pw-head">
        <div><span>${L('한 달 예상', 'Per month, estimated', '1か月の目安')}</span><b>${L('약 ', '≈ ', '約')}${monthlyCostText()}</b></div>
        <div class="pw-side"><span>${L('지금', 'Now', '今')} ${c.totalWatts}W</span><span>${c.monthlyKwh ?? '-'}kWh/${L('월', 'mo', '月')}</span></div>
      </div>
      ${devs.length ? devs.sort((a, b) => b.cost - a.cost).map(d => `
        <div class="pw-row">
          <div class="pw-top"><span>${icon[d.type] || '🔌'} ${short(d.name)}</span><b>${won(d.cost)}</b></div>
          <div class="pw-bar"><i style="width:${Math.max(3, d.cost / total * 100).toFixed(0)}%"></i></div>
          <div class="pw-meta">${d.watts}W · ${hoursLabel(d)} · ${d.kwh.toFixed(1)}kWh</div>
        </div>`).join('') : `<div class="pw-meta">${L('전기를 쓰는 장비가 없어요', 'No powered gear', '電気を使う機器はありません')}</div>`}
      <div class="pw-note">※ ${rateNote()}</div>
    </div>`;
  }

  function buildSummaryText() {
    const dims = getTankDims();
    const sub = getSubstrate();
    const c = state.computed;
    const won = money;
    const filterNames = state.selectedFilterIds.map(id => loc(FILTERS.find(f => f.id === id)?.name)).filter(Boolean).join(', ') || L('없음', 'None', 'なし');
    const stockLines = Object.entries(state.stockCounts)
      .filter(([, cnt]) => cnt > 0)
      .map(([id, cnt]) => `  - ${loc(SPECIES.find(s => s.id === id)?.name)}: ${cnt}${L('마리', '', '匹')}`)
      .join('\n') || `  - ${L('없음', 'None', 'なし')}`;

    // same assumptions as the KPI estimate: pumps 24h, heater ~10h/day duty, light × brightness × 8h, CO₂ valve 8h
    const RATE = powerRate();
    const cooler = SJ.getCooler ? SJ.getCooler() : { id: 'none' };
    const hc = heatCalc();
    const hoursOf = (d) => d.key === 'cooler' ? (SJ.coolerHours ? SJ.coolerHours(hc) : (hc.coolWatts ? 24 * (hc.coolAvgW || 0) / hc.coolWatts : 0))
      : (d.type === 'heater' || d.type === 'chiller' ? heaterHours() : d.type === 'bask' ? 10 : d.type === 'light' ? 8 * (state.lightBrightness / 100) : d.type === 'co2' ? 8 : 24);
    const hoursLabel = (d) => d.key === 'cooler' ? (SJ.coolerDutyLabel ? SJ.coolerDutyLabel(hc) : L(`실내 ${hc.room}°C 기준 평균 ${Math.round(hc.coolAvgW || 0)}W`, `avg ${Math.round(hc.coolAvgW || 0)}W at ${hc.room}°C`, `室温${hc.room}°Cで平均 ${Math.round(hc.coolAvgW || 0)}W`))
      : (d.type === 'heater' || d.type === 'chiller' ? heaterDutyLabel() : d.type === 'bask' ? L('하루 약 10시간 가동', '~10 h/day', '1日約10時間')
      : d.type === 'light' ? L(`하루 8시간 · 밝기 ${state.lightBrightness}%`, `8 h/day · ${state.lightBrightness}%`, `1日8時間・明るさ${state.lightBrightness}%`)
      : d.type === 'co2' ? L('하루 8시간', '8 h/day', '1日8時間') : L('24시간', '24 h', '24時間'));
    const devs = getPowerDevices();
    const powerLines = devs.length
      ? devs.map(d => {
          const kwh = d.watts * hoursOf(d) * 30 / 1000;
          return `  - ${d.name}: ${d.watts}W (${hoursLabel(d)}) → ${kwh.toFixed(1)}kWh · ${won(kwh * RATE)}`;
        }).join('\n')
      : `  - ${L('전기 장비 없음', 'No powered gear', '電気機器なし')}`;
    const LINE = '──────────────────────';
    const coolDropC = hc.actualDrop > 0 ? hc.actualDrop : 0;
    const ht = getHeater();
    const wv = getWavePump();
    const bl = getBaskLamp();
    const grpLines = (arr, cat) => {
      const m = {};
      (arr || []).forEach(x => { m[x.id] = (m[x.id] || 0) + 1; });
      return Object.entries(m).map(([id, cnt]) => `  - ${loc(cat.find(o => o.id === id)?.name) || id}: ×${cnt}`).join('\n');
    };
    const plantLines = grpLines(state.plantItems, PLANTS);
    const hardLines = grpLines(state.hardscapeItems, HARDSCAPES);
    const dimText = state.lang === 'en'
      ? `${dims.w} × ${dims.d} × ${dims.h} cm (${Math.round(dims.w / 2.54)}×${Math.round(dims.d / 2.54)}×${Math.round(dims.h / 2.54)}")`
      : `${dims.w} × ${dims.d} × ${dims.h} cm`;
    const wlNote = (state.waterLevel || 1) < 0.99 ? ` · ${L('수위', 'water', '水位')} ${Math.round((state.waterLevel || 1) * 100)}%` : '';
    const co2Label = state.co2Mode === 'pressurized' ? L(`고압 CO₂ (${state.co2Bps} BPS)`, `Pressurized CO₂ (${state.co2Bps} BPS)`, `高圧CO₂（${state.co2Bps} BPS）`)
      : state.co2Mode === 'diy' ? L('자작 CO₂', 'DIY CO₂', '発酵式CO₂') : '';

    return [
      `${L('수조', 'Tank', '水槽')}: ${dimText} (${L('실수량', 'net', '実水量')} ${fmtVol(c.netL)}${wlNote})`,
      (() => { const sc = substrateCalc(); return `${L('바닥재', 'Substrate', '底床')}: ${loc(sub.name)}${state.substrateId === 'bare' ? '' : ` (${state.substrateSlopeCm ? `${L('앞', 'front', '前')} ${sc ? Math.round(sc.front * 10) / 10 : ''}~${L('뒤', 'back', '奥')} ${sc ? Math.round(sc.back * 10) / 10 : ''}` : state.substrateDepthCm}cm)`}${sc ? ` · ${L('필요량', 'need', '必要量')} ${fmtVol(Math.round(sc.needL * 10) / 10)} ≈ ${fmtKg(Math.round(sc.kg * 10) / 10)}${sc.plan ? ` (${sc.plan.plan.map(([sz, n]) => `${sz}${sc.cfg.unit}×${n}`).join(' + ')})` : ''}` : ''}`; })(),
      `${L('여과기', 'Filter', 'ろ過')}: ${filterNames} (${c.totalFlowLph}L/h${state.lang === 'en' ? ` / ${Math.round(c.totalFlowLph / 3.785)} GPH` : ''} · ${c.turnover}${L('회/h', 'x/h', '回/h')})`,
      `${L('히터', 'Heater', 'ヒーター')}: ${loc(ht.name)}${ht.watts ? ` · ${hc.watts}W` : ''} (${L('실내', 'room', '室温')} ${fmtTemp(roomTempC())})`,
      cooler.id !== 'none' && !ht.cooling ? `${L('냉각팬·쿨러', 'Cooler', '冷却')}: ${loc(cooler.name)} (${coolDropC > 0 ? (state.lang === 'en' ? `−${(coolDropC * 1.8).toFixed(1)}°F` : `−${coolDropC}°C`) : L('대기', 'standby', '待機')} · ${cooler.watts}W · ${L('예상 증발', 'evap', '蒸発')} ~${fmtVol(hc.evapLPerDay ?? 0)}/${L('일', 'day', '日')})` : '',
      `${L('조명', 'Light', '照明')}: ${loc(getLight().name)}${getLight().id !== 'off' ? ` (${state.lightBrightness}%)` : ''}`,
      co2Label ? `CO₂: ${co2Label}` : '',
      `${L('기포기', 'Air', 'エア')}: ${loc(getAirPump().name)}`,
      wv.id !== 'none' ? `${L('수류모터', 'Wave pump', '水流ポンプ')}: ${loc(wv.name)} (${state.wavePump?.power ?? 70}%)` : '',
      bl.watts > 0 ? `${L('일광욕등', 'Basking lamp', 'バスキングライト')}: ${loc(bl.name)} (${bl.watts}W)` : '',
      `${L('수질', 'Water', '水質')}: ${fmtTemp(c.temp)} · pH ${c.ph} · GH ${c.gh} · DO ${c.dissolvedO2}mg/L`,
      LINE,
      `⚡ ${L('전기세', 'Electricity', '電気代')}`,
      `${L('현재 소비전력', 'Current draw', '現在の消費電力')}: ${c.totalWatts}W`,
      `${L('예상 월 사용량', 'Est. monthly use', '月間使用量')}: ${c.monthlyKwh ?? '-'}kWh`,
      `${L('예상 월 전기세', 'Est. monthly cost', '月額電気代')}: ${L('약 ', '≈ ', '約')}${monthlyCostText()}`,
      powerLines,
      `  ※ ${rateNote()}`,
      LINE,
      `🐟 ${L('생물', 'Livestock', '生体')}`,
      stockLines,
      plantLines ? `${LINE}\n🌿 ${L('수초', 'Plants', '水草')}\n${plantLines}` : '',
      hardLines ? `${LINE}\n🪨 ${L('구조물', 'Hardscape', '素材')}\n${hardLines}` : ''
    ].filter(Boolean).join('\n');
  }

  // /en/ and /ja/ open in their own language, so another one chosen there moves the address along with it, or a reload would undo the choice.
  // "/" follows the choice by itself and stays as it is (its files are found from the address it was opened at)
  let langPicked = false;
  function langToAddress() {
    // a window open meanwhile keeps the address from before in the step it goes back to: that step is put right when it comes up
    if (!langPicked) { langPicked = true; window.addEventListener('popstate', langToAddress); }
    try {
      const u = new URL(location.href), was = u.pathname + u.search;
      u.searchParams.delete('lang');
      if (/^\/(en|ja)\/(index\.html)?$/.test(u.pathname)) u.pathname = state.lang === 'ko' ? '/' : `/${state.lang}/`;
      if (u.pathname + u.search !== was) history.replaceState(history.state, '', u.pathname + u.search + u.hash);
    } catch (_) {}
  }

  function bindEvents() {
    document.getElementById('selLang').addEventListener('change', (e) => {
      setTimeout(renderPhotoBar, 0);
      state.lang = e.target.value;
      try { localStorage.setItem('aq_lang', state.lang); } catch (_) {}
      langToAddress();
      const hi = document.getElementById('homeIntro');
      if (hi) hi.hidden = state.lang !== PAGE_LANG;
      recalcAndRenderAll(true);
      renderLogs();
      SJ.syncScrollFabLabels?.();
      SJ.updateAcclimPill?.();
      SJ.syncRealBadge?.();
      if (document.getElementById('findModal')?.classList.contains('open')) SJ.renderFind?.();
      if (document.getElementById('toolsModal')?.classList.contains('open')) (SJ.renderToolsModal || SJ.openToolsModal)?.();
      if (document.getElementById('presetModal')?.classList.contains('open')) openPresetModal();
      if (document.getElementById('slotsModal')?.classList.contains('open')) SJ.openSlotsModal?.();
      if (document.getElementById('listModal')?.classList.contains('open')) SJ.openListModal?.();
      if (document.getElementById('detailModal')?.classList.contains('open') && state.detailOpen) openDetailModal(state.detailOpen.kind, state.detailOpen.id);
      const sm = document.getElementById('shareModal');
      if (sm?.classList.contains('open')) {
        if (sm.dataset.mode === 'in' && sm._payload && typeof SJ.openImportModal === 'function') SJ.openImportModal(sm._payload);
        else SJ.openShareModal?.();
      }
      if (document.getElementById('summaryModal')?.classList.contains('open')) {
        const sb = document.getElementById('summaryPre');
        if (sb) sb.textContent = buildSummaryText();
      }
      if (photo.proposal) SJ.renderProposalSheet?.();
      if (document.getElementById('keysHintPop')) { document.getElementById('keysHintPop').remove(); toggleKeysHint(); }
      if (document.getElementById('autoSaveModal')?.classList.contains('open')) document.getElementById('btnAutoSave')?.click();
      document.title = L('수조다 — 어항 레이아웃·물고기 합사·수질 시뮬레이터', 'Sujoda — Aquarium Layout, Compatibility & Ecosystem Simulator', 'Sujoda — 水槽レイアウト・混泳・水質シミュレーター');
    });

    // undo / redo
    document.getElementById('btnUndo').addEventListener('click', () => historyStep(-1));
    document.getElementById('btnRedo').addEventListener('click', () => historyStep(1));
    // any click / committed input may have changed the layout → record a checkpoint afterwards
    document.addEventListener('click', (e) => { if (e.target.closest?.('[data-sel-nudge]')) return; setTimeout(historyCheckpoint, 0); }, true);   // (a run of ✥ steps is one undo)
    document.addEventListener('change', () => setTimeout(historyCheckpoint, 0), true);
    // a list box is drawn anew as soon as it is used, so its 'change' may never get here: its 'input' does
    document.addEventListener('input', (e) => { if (e.target.tagName === 'SELECT') setTimeout(historyCheckpoint, 0); }, true);
    // Esc closes strictly ONE top-most open layer at a time (shortcut pop > top modal > photo sheet > report sheet)
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const kp = document.getElementById('keysHintPop');
      if (kp && kp.parentNode) {
        const prev = kp._prevFocus;
        if (kp._onDocClick) document.removeEventListener('click', kp._onDocClick, true);
        kp.remove();
        if (prev && prev.isConnected && typeof prev.focus === 'function') prev.focus({ preventScroll: true });
        return;
      }
      const open = [...document.querySelectorAll('.modal-backdrop.open')];
      if (open.length) {
        const top = open.find(m => m.classList.contains('on-top')) || open[open.length - 1];
        if (top.id === 'presetModal') {
          const psDrop = top.querySelector?.('.ps-groups.open');
          if (psDrop) { psDrop.classList.remove('open'); psDrop.querySelector?.('[data-ps-combo]')?.setAttribute('aria-expanded', 'false'); return; }
        }
        if (top.id === 'cropModal') { document.getElementById('btnCropCancel')?.click(); return; }
        top.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        return;
      }
      const pa = document.getElementById('paSheet');
      if (pa && !pa.hidden && (photo.proposal || pa.innerHTML)) {
        const prev = pa._prevFocus;
        if (photo.proposal) handlePhotoAction('pa-cancel');
        else pa.hidden = true;
        if (prev && prev.isConnected && typeof prev.focus === 'function') prev.focus({ preventScroll: true });
        return;
      }
      const rs = document.getElementById('reportSheet');
      if (rs && !rs.hidden) {
        rs.hidden = true;
        const prev = rs._prevFocus;
        if (prev && prev.isConnected && typeof prev.focus === 'function') prev.focus({ preventScroll: true });
        return;
      }
      const openCare = CARE_PANELS.map(id => document.getElementById(id)).find(el => el && !el.hidden);
      if (openCare) {
        const prev = openCare._prevFocus;
        openCarePanel(null);
        if (prev && prev.isConnected && typeof prev.focus === 'function') prev.focus({ preventScroll: true });
        return;
      }
      const so = document.getElementById('startOverlay');
      if (so && !so.hidden) { startDismissed = true; updateStartOverlay(); return; }
      if (state._multi) { endMultiSelect(); renderSelectionBar(); return; }
      if (state.selectedUid || state.selectedFishId) {
        state.selectedUid = null; state.selectedFishId = null; state.selectedFishKey = null;
        renderSelectionBar(); renderHomeStock(true);
      }
    });
    // the letter a shortcut goes by: with the Korean or Japanese keyboard on, F arrives as "ㄹ" or "Process", so the key's place says which it is
    SJ.shortcutKey = (e) => {
      const k = String(e.key || '');
      if (/^[ -~]$/.test(k) || (k.length > 1 && k !== 'Process' && k !== 'Unidentified')) return k.toLowerCase();
      const m = /^(?:Key([A-Z])|Digit(\d))$/.exec(e.code || '');
      if (m) return (m[1] || m[2]).toLowerCase();
      return { BracketLeft: '[', BracketRight: ']', Slash: e.shiftKey ? '?' : '/' }[e.code] || k.toLowerCase();
    };
    document.addEventListener('keydown', (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '') || document.activeElement?.isContentEditable) return;
      if (document.querySelector('#view3d, #replaceConfirm, .modal-backdrop.open, .report-sheet:not([hidden]), .pa-sheet:not([hidden]), #keysHintPop:not([hidden])')) return;
      const k = SJ.shortcutKey(e);
      const fsWatch = document.body.classList.contains('tank-full') && !state._fsEdit && !SJ.fsTab;
      if (e.ctrlKey || e.metaKey) {
        if (k === 'z') { e.preventDefault(); historyStep(e.shiftKey ? 1 : -1); return; }
        if (k === 'y') { e.preventDefault(); historyStep(1); return; }
        if (k === 'd' && !fsWatch && !state.tankCollapsed && state.selectedUid && typeof SJ.duplicateSelectedItem === 'function') { e.preventDefault(); SJ.duplicateSelectedItem(); return; }
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && !fsWatch && !state.tankCollapsed && (state.selectedUid || state.selectedFishId) && typeof SJ.deleteSelectedItem === 'function') {
        e.preventDefault();
        SJ.deleteSelectedItem();
      } else if (!e.ctrlKey && !e.metaKey && !e.altKey && !fsWatch && !state.tankCollapsed && state.selectedUid && !state._multi) {
        if (k === 'f') { e.preventDefault(); SJ.flipSelectedItem?.(); }
        else if (k === 'q') { e.preventDefault(); SJ.rotateSelectedItem?.(-15); }
        else if (k === 'e') { e.preventDefault(); SJ.rotateSelectedItem?.(15); }
        else if (k === '[') { e.preventDefault(); SJ.layerSelectedItem?.('zbwd'); }
        else if (k === ']') { e.preventDefault(); SJ.layerSelectedItem?.('zfwd'); }
        else if (k === '1') { e.preventDefault(); SJ.resizeSelectedItem?.('S'); }
        else if (k === '2') { e.preventDefault(); SJ.resizeSelectedItem?.('M'); }
        else if (k === '3') { e.preventDefault(); SJ.resizeSelectedItem?.('L'); }
        else if (k === '?') { e.preventDefault(); toggleKeysHint(); }
      } else if (k === '?' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        toggleKeysHint();
      }
    });

    function toggleKeysHint() {
      const old = document.getElementById('keysHintPop');
      if (old) {
        const prev = old._prevFocus;
        if (old._onDocClick) document.removeEventListener('click', old._onDocClick, true);
        old.remove();
        if (prev && prev.isConnected && typeof prev.focus === 'function') prev.focus({ preventScroll: true });
        return;
      }
      const pop = document.createElement('div');
      pop.id = 'keysHintPop';
      pop.className = 'keys-pop';
      pop._prevFocus = document.activeElement;
      pop.setAttribute('role', 'dialog');
      pop.setAttribute('aria-label', L('키보드 단축키', 'Keyboard shortcuts', 'キーボードショートカット'));
      const rows = [
        ['Ctrl+Z / Ctrl+Y', L('실행 취소 / 다시 실행', 'Undo / Redo', '元に戻す / やり直し')],
        ['Ctrl+D', L('선택한 수초·유목 복제', 'Duplicate selected item', '選択アイテムを複製')],
        ['1 / 2 / 3', L('선택 크기 S / M / L 변경', 'Resize selected S / M / L', '選択サイズ S / M / L')],
        ['F · Q / E', L('좌우 반전 · ±15° 회전', 'Mirror · Rotate ±15°', '左右反転 · ±15°回転')],
        ['[ / ]', L('앞/뒤 레이어 순서 이동', 'Move layer back / forward', '前後レイヤー順序移動')],
        ['Delete / Backspace', L('선택한 개체 삭제', 'Remove selected item', '選択アイテムを削除')],
        ['← ↑ ↓ → (Shift)', L('1cm (5cm) 미세 이동', 'Nudge 1cm (5cm)', '1cm（5cm）微移動')],
        ['Esc', L('열린 팝업·모달 닫기', 'Close open popup', 'ポップアップを閉じる')],
        ['?', L('이 단축키 안내 열기/닫기', 'Toggle this cheat sheet', 'この案内を開閉')]
      ];
      pop.innerHTML = `<div class="keys-pop-head"><b>⌨️ ${L('PC 편집 단축키', 'Keyboard shortcuts', 'PC編集ショートカット')}</b><button type="button" class="sel-btn" data-keys-close="1" aria-label="close">✕</button></div>
        <div class="keys-pop-list">${rows.map(([k, d]) => `<div><kbd>${k}</kbd><span>${d}</span></div>`).join('')}</div>`;
      pop.addEventListener('click', (ev) => {
        if (ev.target.closest('[data-keys-close]')) {
          const prev = pop._prevFocus;
          if (pop._onDocClick) document.removeEventListener('click', pop._onDocClick, true);
          pop.remove();
          if (prev && prev.isConnected && typeof prev.focus === 'function') prev.focus({ preventScroll: true });
        }
      });
      document.body.appendChild(pop);
      const onDocClick = (ev) => {
        if (!pop.isConnected) { document.removeEventListener('click', onDocClick, true); return; }
        if (pop.contains(ev.target) || ev.target.closest?.('#btnKeysHint')) return;
        document.removeEventListener('click', onDocClick, true);
        pop.remove();
      };
      pop._onDocClick = onDocClick;
      setTimeout(() => { if (pop.isConnected) document.addEventListener('click', onDocClick, true); }, 0);
      pop.querySelector('[data-keys-close]')?.focus?.({ preventScroll: true });
    }
    document.getElementById('btnKeysHint')?.addEventListener('click', toggleKeysHint);
    document.querySelector('#homeIntro .intro-more')?.addEventListener('toggle', (ev) => {
      if (ev.isTrusted) ev.target.dataset.userToggled = '1';
    });

    // Clickable live status chips jump straight to diagnosis (warn/bad) or full tank details (ok)
    document.getElementById('chemSummary')?.addEventListener('click', (e) => {
      const ch = e.target.closest('[data-ts-go]'); if (!ch) return;
      if (ch.dataset.tsGo === 'report') document.getElementById('btnReport')?.click();
      else document.getElementById('btnTankInfo')?.click();
    });

    // photo → layout
    const pickPhoto = () => { const inp = document.getElementById('inpPhoto'); inp.value = ''; inp.click(); };
    document.getElementById('presetModal').addEventListener('click', (e) => {
      const a = e.target.closest('[data-preset-apply]');
      if (a) { const pid = a.dataset.presetApply; confirmReplace('tank', () => { applySetupPreset(pid); ownExample(); if (keptExample()) { exKept = null; try { localStorage.removeItem('aq_ex_kept'); } catch (_) {} recalcAndRenderAll(true); } /* the very setup the example shows, picked by hand: theirs now */ updateExampleBar(); }); return; }   // chosen by hand: it is their tank now, even if it is the one the example showed
      const det = e.target.closest('[data-detail-kind]');
      if (det) {
        document.getElementById('presetModal').classList.remove('open');
        openDetailModal(det.dataset.detailKind, det.dataset.detailId, { returnTo: 'preset' });
        return;
      }
      const gb = e.target.closest('[data-preset-group]');
      const cb = e.target.closest('[data-ps-combo]');
      if (cb) { const w = cb.parentElement, o = !w.classList.contains('open'); w.classList.toggle('open', o); cb.setAttribute('aria-expanded', String(o)); return; }
      if (e.target.closest('[data-preset-clear-q]')) {
        SJ.presetQuery = ''; SJ.presetSize = 'all';
        const inp = document.getElementById('psSearch'); if (inp && inp.parentNode) { inp.value = ''; inp.focus(); }
        const clr = document.querySelector('#presetBody [data-preset-clear-q]'); if (clr) clr.hidden = true;
        const res = document.getElementById('psResults');
        if (res && res.parentNode && typeof SJ.renderPresetResultsHTML === 'function') { res.innerHTML = SJ.renderPresetResultsHTML(); drawAllThumbnails(res); }
        else { document.getElementById('presetBody').innerHTML = renderPresetModalHTML(); drawAllThumbnails(); }
        return;
      }
      if (gb) { SJ.presetGroup = gb.dataset.presetGroup; SJ.presetQuery = ''; SJ.presetSize = 'all'; document.getElementById('presetBody').innerHTML = renderPresetModalHTML(); drawAllThumbnails(); document.querySelector('#presetBody [data-ps-combo]')?.focus?.({ preventScroll: true }); return; }
      { const w = document.querySelector('#presetBody .ps-groups.open'); if (w) { w.classList.remove('open'); w.querySelector('[data-ps-combo]')?.setAttribute('aria-expanded', 'false'); } }
      const szb = e.target.closest('[data-preset-size]');
      if (szb) { SJ.presetSize = szb.dataset.presetSize; const res = document.getElementById('psResults'); if (res && res.parentNode && typeof SJ.renderPresetResultsHTML === 'function') { res.innerHTML = SJ.renderPresetResultsHTML(); drawAllThumbnails(res); } else { document.getElementById('presetBody').innerHTML = renderPresetModalHTML(); drawAllThumbnails(); } document.querySelector(`#presetBody [data-preset-size="${SJ.presetSize}"]`)?.focus?.({ preventScroll: true }); return; }
      const lvb = e.target.closest('[data-preset-level]');
      if (lvb) { SJ.presetLevel = Number(lvb.dataset.presetLevel); const res = document.getElementById('psResults'); if (res && res.parentNode && typeof SJ.renderPresetResultsHTML === 'function') { res.innerHTML = SJ.renderPresetResultsHTML(); drawAllThumbnails(res); } else { document.getElementById('presetBody').innerHTML = renderPresetModalHTML(); drawAllThumbnails(); } document.querySelector(`#presetBody [data-preset-level="${SJ.presetLevel}"]`)?.focus?.({ preventScroll: true }); return; }
      if (e.target.closest('[data-preset-close]')) document.getElementById('presetModal').classList.remove('open');
    });
    document.getElementById('presetModal').addEventListener('input', (e) => {
      if (e.target.id !== 'psSearch') return;
      SJ.presetQuery = e.target.value;
      const clr = document.querySelector('#presetBody [data-preset-clear-q]');
      if (clr) clr.hidden = !e.target.value.trim();
      const res = document.getElementById('psResults');
      if (res && res.parentNode && typeof SJ.renderPresetResultsHTML === 'function') {
        res.innerHTML = SJ.renderPresetResultsHTML();
        drawAllThumbnails(res);
      } else {
        document.getElementById('presetBody').innerHTML = renderPresetModalHTML();
        drawAllThumbnails();
      }
    });
    document.getElementById('presetModal').addEventListener('change', (e) => {
      const sel = e.target.closest('[data-preset-size-sel]');
      if (!sel) return;
      SJ.presetSize = sel.value || 'all';
      const res = document.getElementById('psResults');
      if (res && res.parentNode && typeof SJ.renderPresetResultsHTML === 'function') { res.innerHTML = SJ.renderPresetResultsHTML(); drawAllThumbnails(res); }
      else { document.getElementById('presetBody').innerHTML = renderPresetModalHTML(); drawAllThumbnails(); }
      document.querySelector('#presetBody [data-preset-size-sel]')?.focus?.({ preventScroll: true });
    });
    document.addEventListener('click', (e) => { if (e.target.closest('[data-preset-open]')) openPresetModal(); });
    document.addEventListener('toggle', (e) => { if (e.target.classList && e.target.classList.contains('comp-fold')) state._compOpen = e.target.open; }, true);
    document.addEventListener('click', (e) => {
      const cb = e.target.closest('[data-comp]'), sn = e.target.closest('[data-comp-snap]'), tp = e.target.closest('[data-scape-tpl]');
      if (cb) {
        SJ.COMP_GUIDE = cb.dataset.comp;
        try { localStorage.setItem('aq_comp', SJ.COMP_GUIDE); } catch (err) {}
        renderControlTab(); drawAquarium2DScene();
      } else if (sn) {
        const adv = compAdvice();
        if (!adv.it || adv.line == null) return;
        historyCheckpoint();
        adv.it.nx = adv.line;
        state.selectedUid = adv.it.uid;
        recalcAndRenderAll(true); renderSelectionBar(); historyCheckpoint();
      } else if (tp) { const tid = tp.dataset.scapeTpl; confirmReplace('layout', () => applyScapeTemplate(tid)); }
    });
    document.getElementById('btnPhoto').addEventListener('click', () => {
      let skip = false;
      try { skip = localStorage.getItem('aq_photo_guide_hide') === '1'; } catch (_) {}
      if (skip) pickPhoto(); else openPhotoGuide();
    });
    document.getElementById('photoGuideModal').addEventListener('click', (e) => {
      const b = e.target.closest('[data-pg-act]');
      if (!b && e.target.id !== 'photoGuideModal') return;
      const act = b ? b.dataset.pgAct : 'close';
      const hideChk = document.getElementById('pgHide');
      if (hideChk) {
        try {
          if (hideChk.checked) localStorage.setItem('aq_photo_guide_hide', '1');
          else localStorage.removeItem('aq_photo_guide_hide');
        } catch (_) {}
      }
      document.getElementById('photoGuideModal').classList.remove('open');
      if (act === 'pick') pickPhoto();
    });
    document.getElementById('inpPhoto').addEventListener('change', (e) => loadPhotoFile(e.target.files && e.target.files[0]));
    document.getElementById('photoModal').addEventListener('click', (e) => {
      const b = e.target.closest('[data-photo-act]');
      if (b) handlePhotoAction(b.dataset.photoAct);
      else if (e.target.id === 'photoModal') handlePhotoAction('cancel');
    });
    document.getElementById('photoBar').addEventListener('click', (e) => {
      const b = e.target.closest('[data-photo-act]');
      if (b) handlePhotoAction(b.dataset.photoAct);
    });
    bindCropEvents();
    document.getElementById('paSheet').addEventListener('click', (e) => {
      const b = e.target.closest('[data-photo-act]');
      if (b) handlePhotoAction(b.dataset.photoAct);
    });
    document.getElementById('paSheet').addEventListener('change', (e) => {
      const pr = photo.proposal;
      if (!pr) return;
      if (e.target.dataset.paGroup) e.target.dataset.paGroup.split(',').forEach(i => { pr.on[+i] = e.target.checked; });
      else if (e.target.dataset.paFish !== undefined) pr.fishOn[+e.target.dataset.paFish] = e.target.checked;
      else if (e.target.dataset.paSub) pr.useSub = e.target.checked;
      renderProposalSheet();
    });
    document.getElementById('photoBar').addEventListener('change', (e) => {
      const pr = photo.proposal;
      if (!pr) return;
      if (e.target.dataset.paGroup) {
        e.target.dataset.paGroup.split(',').forEach(i => { pr.on[+i] = e.target.checked; });
        renderPhotoBar();
      } else if (e.target.dataset.paSub) {
        pr.useSub = e.target.checked;
        renderPhotoBar();
      }
    });
    document.getElementById('photoBar').addEventListener('input', (e) => {
      const k = e.target.dataset.photoRng;
      if (!k) return;
      const v = Number(e.target.value) / 100;
      photo[k] = v;
      if (photo.proposal && (k === 'zoom' || k === 'ox' || k === 'oy')) {
        photo.proposal = null; photo.showProposal = false;
        photo._barNeedsRefresh = true;
        renderProposalSheet();
      }
    });
    document.getElementById('photoBar').addEventListener('change', (e) => {
      if (e.target.dataset.photoRng && photo._barNeedsRefresh) {
        photo._barNeedsRefresh = false;
        renderPhotoBar();
      }
    });

    document.getElementById('btnCollapseTank').addEventListener('click', () => {
      state.tankCollapsed = !state.tankCollapsed;
      document.getElementById('pinnedTankBand').classList.toggle('collapsed', state.tankCollapsed);
      updateAllDisplays();
      SJ.placeSelDock?.();
      if (!state.tankCollapsed) setTimeout(() => SJ.placeSelDock?.(), 220);
    });

    // Home ↔ Shop navigation
    document.getElementById('btnOpenLayoutShop').addEventListener('click', () => openShop('layout'));
    document.getElementById('btnOpenFishShop').addEventListener('click', () => openShop('fish', 'fish'));
    document.getElementById('btnShopBack').addEventListener('click', goHome);
    document.getElementById('btnShopBackBottom').addEventListener('click', goHome);
    document.getElementById('btnShopSwitch')?.addEventListener('click', () => {
      if (state.shopMode === 'fish') {
        const hasGaps = typeof SJ.getTankGearGaps === 'function' && SJ.getTankGearGaps().some(g => g.level !== 'ok');
        openShop('layout', hasGaps ? 'gear' : 'layout');
      } else {
        openShop('fish', 'fish');
      }
    });
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat-page]');
      if (!b || b.disabled) return;
      catPage = Math.max(1, Math.min(catPageTotal, Number(b.dataset.catPage)));
      renderCatalogList();
      const list = document.getElementById('catalogList');
      if (list && !fsScrollTo(list, true)) window.scrollTo({ top: list.getBoundingClientRect().top + window.scrollY - pinnedHeight() - 60, behavior: 'smooth' });
    });
    document.getElementById('shopTabs').addEventListener('click', (e) => {
      const b = e.target.closest('[data-shop-tab]');
      if (!b) return;
      state.mainTab = b.dataset.shopTab;
      if (['tank', 'substrate', 'gear', 'layout'].includes(state.mainTab)) state._lastLayoutTab = state.mainTab;
      if (state.mainTab === 'fish' && state.selectedUid) { state.selectedUid = null; renderSelectionBar(); }
      renderControlTab();
    });
    document.getElementById('btnHomePhoto')?.addEventListener('click', () => document.getElementById('btnPhoto')?.click());

    // Tank detail modal (📐 button on the tank)
    document.getElementById('btnTankInfo').addEventListener('click', () => {
      document.getElementById('tankInfoModal').classList.add('open');
      renderTankSizeSection();
      renderGearGaps();
      { const th = document.getElementById('infoTerms'); if (th) th.innerHTML = SJ.renderTermHelp(); }
    });
    document.getElementById('btnCloseTankInfo').addEventListener('click', () => {
      document.getElementById('tankInfoModal').classList.remove('open');
    });
    // One-tap "apply recommended gear" buttons (modal, shop notice, item detail)
    document.addEventListener('click', (e) => {
      const fx = e.target.closest('[data-fix-species]');
      if (fx) { applySpeciesFix(fx.dataset.fixSpecies, fx.dataset.fixMode); return; }
      const b = e.target.closest('[data-apply-kind]');
      if (b) applyGearAction(b.dataset.applyKind, b.dataset.applyId);
      const out = e.target.closest('#shopNotice [data-fish-zero]');
      if (out) removeAllOf(out.dataset.fishZero);
    });

    // Tap outside a modal to close it (cropModal excluded so dragging handles outside never accidentally dismisses)
    document.querySelectorAll('.modal-backdrop').forEach(m => {
      m.addEventListener('click', (e) => {
        if (e.target !== m || m.id === 'cropModal') return;
        m.classList.remove('open');
        if (m.id === 'detailModal') state.detailOpen = null;
      });
    });


    const tabContent = document.getElementById('tabContent');
    const tankOverview = document.getElementById('tankOverview');
    const handlePanelClick = (e) => {
      const airBtn = e.target.closest('[data-air-pump]');
      if (airBtn) { state.airPumpId = airBtn.dataset.airPump; recalcAndRenderAll(true); return; }
      const wiringBtn = e.target.closest('[data-wiring-mode]');
      if (wiringBtn) {
        state.wiringMode = wiringBtn.dataset.wiringMode;
        state.wiringAuto = false;
        state.wiringUserOff = state.wiringMode === 'off';
        applyWiringClass();
        renderControlTab();
        return;
      }
      if (e.target.closest('[data-gear-autofix]')) { SJ.autoFixAllGearGaps?.(); return; }
      const favBtn = e.target.closest('[data-fav-group]');
      if (favBtn) {
        e.stopPropagation();
        const added = favToggle(favBtn.dataset.favGroup, favBtn.dataset.favId);
        renderCatalogList();
        if (added !== null) showToast(added ? L('⭐ 찜 목록에 추가했어요', '⭐ Added to favorites', '⭐ お気に入りに追加しました') : L('☆ 찜에서 해제했어요', '☆ Removed from favorites', '☆ お気に入りから外しました'));
        return;
      }
      const compatToggle = e.target.closest('[data-fish-compat-toggle]');
      if (compatToggle) { state.fishCompatOnly = !state.fishCompatOnly; renderControlTab(); return; }
      if (e.target.closest('[data-layout-easy]')) { state.layoutEasyOnly = !state.layoutEasyOnly; state._autoEasy = false; renderControlTab(); return; }
      if (e.target.closest('[data-plant-noco2]')) { state.plantNoCo2Only = !state.plantNoCo2Only; renderControlTab(); return; }
      if (e.target.closest('[data-plant-lightok]')) { state.plantLightOkOnly = !state.plantLightOkOnly; renderControlTab(); return; }
      if (e.target.closest('[data-layout-fav]')) { easyOver(); state.layoutFavOnly = !state.layoutFavOnly; renderControlTab(); return; }
      if (e.target.closest('[data-layout-intank]')) { state.layoutInTankOnly = !state.layoutInTankOnly; renderControlTab(); return; }
      if (e.target.closest('[data-fish-fav]')) { easyOver(); state.fishFavOnly = !state.fishFavOnly; renderControlTab(); return; }
      if (e.target.closest('[data-fish-intank]')) { state.fishInTankOnly = !state.fishInTankOnly; renderControlTab(); return; }
      const fTag = e.target.closest('[data-fish-tag]');
      if (fTag) { state._autoEasy = false; state.fishTag = state.fishTag === fTag.dataset.fishTag ? '' : fTag.dataset.fishTag; renderControlTab(); return; }
      const fZone = e.target.closest('[data-fish-zone]');
      if (fZone) { state.fishZone = state.fishZone === fZone.dataset.fishZone ? '' : fZone.dataset.fishZone; renderControlTab(); return; }
      if (e.target.closest('[data-fish-sort]')) {
        state.fishSort = state.fishSort === 'small' ? 'large' : (state.fishSort === 'large' ? '' : 'small');
        renderControlTab(); return;
      }
      const clr = e.target.closest('[data-clear-search]');
      if (clr) {
        const isLay = clr.dataset.clearSearch === 'layout';
        if (isLay) state.layoutSearch = '';
        else state.fishSearch = '';
        renderControlTab();
        document.getElementById(isLay ? 'inpLayoutSearch' : 'inpFishSearch')?.focus?.();
        return;
      }
      if (e.target.closest('[data-reset-filters]')) {
        if (state.mainTab === 'fish') {
          state.fishCat = 'all'; state.fishSearch = ''; state.fishCompatOnly = false; state.fishTag = ''; state.fishZone = ''; state.fishSort = ''; state.fishFavOnly = false; state.fishInTankOnly = false;
        } else {
          state.layoutCat = 'all'; state.layoutSearch = ''; state.layoutEasyOnly = false; state.plantNoCo2Only = false; state.plantLightOkOnly = false; state.layoutFavOnly = false; state.layoutInTankOnly = false;
        }
        renderControlTab();
        return;
      }

      const tankGrpBtn = e.target.closest('[data-tank-group]');
      if (tankGrpBtn) {
        state.tankGroup = tankGrpBtn.dataset.tankGroup;
        if (state.tankGroup === 'custom') { state.tankPresetId = 'custom'; recalcAndRenderAll(true); } else renderControlTab();
        return;
      }
      const tankBtn = e.target.closest('[data-tank-preset]');
      if (tankBtn) { state.tankPresetId = tankBtn.dataset.tankPreset; state.tankGroup = TANK_PRESETS.find(x => x.id === state.tankPresetId)?.group || null; recalcAndRenderAll(true); return; }

      const subBtn = e.target.closest('[data-substrate]');
      if (subBtn) {
        const nextSub = subBtn.dataset.substrate;
        if (nextSub !== state.substrateId) state.prevSubstrateId = state.substrateId;
        state.substrateId = nextSub;
        recalcAndRenderAll(true);
        return;
      }

      const filterBtn = e.target.closest('[data-filter-id]');
      if (filterBtn) {
        const fid = filterBtn.dataset.filterId;
        if (state.selectedFilterIds.includes(fid)) state.selectedFilterIds = state.selectedFilterIds.filter(x => x !== fid);
        else state.selectedFilterIds.push(fid);
        recalcAndRenderAll(true);
        return;
      }

      const baskBtn = e.target.closest('[data-bask-lamp]');
      if (baskBtn) { state.baskLampId = baskBtn.dataset.baskLamp; recalcAndRenderAll(true); return; }

      const roomBtn = e.target.closest('[data-room-temp]');
      if (roomBtn) { state.roomTemp = Number(roomBtn.dataset.roomTemp); recalcAndRenderAll(true); return; }
      const heaterBtn = e.target.closest('[data-heater-id]');
      if (heaterBtn) {
        state.heaterId = heaterBtn.dataset.heaterId;
        if (getHeater().cooling) state.coolerId = 'none';
        recalcAndRenderAll(true); return;
      }
      const coolerBtn = e.target.closest('[data-cooler-id]');
      if (coolerBtn) { state.coolerId = coolerBtn.dataset.coolerId; recalcAndRenderAll(true); return; }

      const lightBtn = e.target.closest('[data-light-id]');
      if (lightBtn) { state.lightId = lightBtn.dataset.lightId; state.lightSpots = null; recalcAndRenderAll(true); return; }
      const spotBtn = e.target.closest('[data-light-spots]');
      if (spotBtn) { state.lightSpots = Number(spotBtn.dataset.lightSpots); recalcAndRenderAll(true); return; }
      const stoneBtn = e.target.closest('[data-air-stone]');
      if (stoneBtn) { state.airStone = stoneBtn.dataset.airStone === 'bar' ? 'bar' : 'round'; recalcAndRenderAll(true); return; }

      const co2Btn = e.target.closest('[data-co2-mode]');
      if (co2Btn) { state.co2Mode = co2Btn.dataset.co2Mode; recalcAndRenderAll(true); return; }

      if (e.target.closest('#btnToggleFert')) { state.liquidFert = !state.liquidFert; recalcAndRenderAll(true); return; }

      const waveBtn = e.target.closest('[data-wave-pump]');
      if (waveBtn) { state.wavePumpId = waveBtn.dataset.wavePump; recalcAndRenderAll(true); return; }
      const gearStepBtn = e.target.closest('[data-gear-step]');
      if (gearStepBtn) { state.gearStep = gearStepBtn.dataset.gearStep; renderControlTab(); requestAnimationFrame(() => scrollUnderPinned(document.querySelector('#tabContent .gear-steps'))); return; }
      const gearMore = e.target.closest('[data-gear-more]');
      if (gearMore) { state.gearShowAll = Object.assign({}, state.gearShowAll, { [gearMore.dataset.gearMore]: !state.gearShowAll?.[gearMore.dataset.gearMore] }); renderControlTab(); return; }
      const layoutCatBtn = e.target.closest('[data-layout-cat]');
      if (layoutCatBtn) { state.layoutCat = layoutCatBtn.dataset.layoutCat; renderControlTab(); return; }

      const fishCatBtn = e.target.closest('[data-fish-cat]');
      if (fishCatBtn) { state.fishCat = fishCatBtn.dataset.fishCat; renderControlTab(); return; }

      const pickSzBtn = e.target.closest('[data-layout-pick-size]');
      if (pickSzBtn) {
        e.stopPropagation();
        state.pickSize[pickSzBtn.dataset.layoutId] = pickSzBtn.dataset.layoutPickSize;
        renderCatalogList();
        return;
      }

      const layoutDeltaBtn = e.target.closest('[data-layout-delta]');
      if (layoutDeltaBtn) {
        e.stopPropagation();
        const delta = Number(layoutDeltaBtn.dataset.layoutDelta);
        const kind = layoutDeltaBtn.dataset.layoutKind;
        const id = layoutDeltaBtn.dataset.layoutId;
        const beforeN = state.hardscapeItems.length + state.plantItems.length;

        if (kind === 'hardscape') {
          if (delta > 0) {
            for (let k = 0; k < delta; k++) {
              state.hardscapeItems.push({ uid: nextUid('hs'), id, size: state.pickSize[id] || 'M', nx: findFreeNx('hardscape', id, state.pickSize[id] || 'M'), ny: FLOAT_IDS.has(id) ? 0.15 : 0.85 });
            }
            state.selectedUid = state.hardscapeItems[state.hardscapeItems.length - 1].uid;
          } else {
            const idx = state.hardscapeItems.findLastIndex(x => x.id === id);
            if (idx >= 0) state.hardscapeItems.splice(idx, 1);
          }
        } else {
          const cur = state.plantCounts[id] || 0;
          const next = Math.max(0, cur + delta);
          state.plantCounts[id] = next;
          if (delta > 0) {
            const def = PLANTS.find(p => p.id === id);
            for (let k = 0; k < delta; k++) {
              state.plantItems.push({ uid: nextUid('pl'), id, size: state.pickSize[id] || 'M', nx: findFreeNx('plant', id, state.pickSize[id] || 'M'), ny: def?.zone === 'fl' ? 0.12 : 0.88 });
            }
            state.selectedUid = state.plantItems[state.plantItems.length - 1].uid;
          } else if (delta < 0 && cur > 0) {
            const idx = state.plantItems.findLastIndex(x => x.id === id);
            if (idx >= 0) state.plantItems.splice(idx, 1);
          }
        }
        recalcAndRenderAll(true);
        if (state.hardscapeItems.length + state.plantItems.length !== beforeN) notifyLayoutChange(kind, id, delta);
        return;
      }

      const moreBtn = e.target.closest('[data-fish-more]');   // the sex / +5 / clear buttons of one animal open on demand
      if (moreBtn) {
        const id = moreBtn.dataset.fishMore, open = !fishMoreOpen.has(id);
        if (open) fishMoreOpen.add(id); else fishMoreOpen.delete(id);
        moreBtn.setAttribute('aria-expanded', String(open));
        const row = moreBtn.parentElement?.querySelector('.counter-sex'); if (row) row.hidden = !open;
        return;
      }
      const fishSexBtn = e.target.closest('[data-fish-sex]');
      if (fishSexBtn) {
        e.stopPropagation();
        const id = fishSexBtn.dataset.fishId;
        addIndividual(id, fishSexBtn.dataset.fishSex, 0);
        recalcAndRenderAll(true);
        notifyFishChange(id, 1);
        return;
      }
      const fishZeroBtn = e.target.closest('[data-fish-zero]');
      if (fishZeroBtn) { e.stopPropagation(); removeAllOf(fishZeroBtn.dataset.fishZero); return; }
      const fishDeltaBtn = e.target.closest('[data-fish-delta]');
      if (fishDeltaBtn) {
        e.stopPropagation();
        const delta = Number(fishDeltaBtn.dataset.fishDelta);
        const id = fishDeltaBtn.dataset.fishId;
        const before = state.stockCounts[id] || 0;
        state.stockCounts[id] = Math.max(0, before + delta);
        recalcAndRenderAll(true);
        if (state.stockCounts[id] !== before) notifyFishChange(id, delta);
        return;
      }

      const detailCard = e.target.closest('[data-detail-kind]');
      if (detailCard) {
        openDetailModal(detailCard.dataset.detailKind, detailCard.dataset.detailId);
      }
    };
    tabContent.addEventListener('click', handlePanelClick);
    document.getElementById('homeStock').addEventListener('click', (e) => {
      if (e.target.closest('[data-hs-info]')) {
        document.getElementById('btnTankInfo')?.click();
        return;
      }
      if (e.target.closest('[data-hs-toggle]')) {   // phones: the list of what is in the tank opens and closes on tap (remembered)
        const o = document.body.classList.toggle('stock-open');
        try { localStorage.setItem('aq_stock_open', o ? '1' : '0'); } catch (err) {}
        renderHomeStock(true); return;
      }
      const pick = e.target.closest('[data-hs-pick]');
      if (pick) {
        if (state.tankCollapsed) {
          state.tankCollapsed = false;
          document.getElementById('pinnedTankBand')?.classList.remove('collapsed');
          updateAllDisplays();
        }
        const [kind, id] = pick.dataset.hsPick.split(':');
        if (kind === 'fish') { state.selectedUid = null; state.selectedFishKey = null; state.selectedFishId = state.selectedFishId === id ? null : id; }
        else {
          const list = kind === 'hardscape' ? state.hardscapeItems : state.plantItems;
          const cur = findPlacedItem(state.selectedUid);
          const same = list.filter(x => x.id === id);
          // tapping again steps through items of the same kind
          const i = cur && cur.id === id ? (same.indexOf(cur) + 1) % same.length : same.length - 1;
          state.selectedFishId = null; state.selectedUid = same[i]?.uid || null;
        }
        renderSelectionBar(); renderHomeStock(true);
        if (window.matchMedia('(min-width: 1100px)').matches === false) document.getElementById('pinnedTankBand')?.scrollIntoView?.({ block: 'nearest' });
        return;
      }
      handlePanelClick(e);
    });
    tankOverview.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ov-go]');
      if (!b) return;   // (the 🔗 share button is handled by the document-level listener)
      document.getElementById('tankInfoModal').classList.remove('open');
      if (document.body.classList.contains('tank-full')) {
        const dest = b.dataset.ovGo;
        const fsDest = dest === 'fish' ? 'fish'
          : (dest === 'hardscape' ? 'decor'
            : (['substrate', 'gear', 'plants', 'decor'].includes(dest) ? dest : 'plants'));
        fsOpen(fsDest);
        return;
      }
      if (b.dataset.ovGo === 'fish') openShop('fish', 'fish'); else openShop('layout', b.dataset.ovGo);
    });

    // Detail modal quantity buttons
    document.getElementById('detailModalBody').addEventListener('click', (e) => {
      const retBtn = e.target.closest('[data-detail-return]');
      if (retBtn) {
        const dest = retBtn.dataset.detailReturn;
        state.detailOpen = null;
        state._detailReturn = null;
        document.getElementById('detailModal').classList.remove('open');
        if (dest === 'find') SJ.needFind().then(() => { SJ.renderFind(); document.getElementById('findModal')?.classList.add('open'); }).catch(() => {});
        else if (dest === 'tools') { SJ.openToolsModal?.('recommend'); }
        else if (dest === 'preset') { openPresetModal(); }
        return;
      }
      const refocusDetail = (sel) => { if (sel) document.querySelector('#detailModal ' + sel)?.focus?.({ preventScroll: true }); };
      const pickBtn = e.target.closest('[data-pick-size]');
      if (pickBtn) {
        const sz = pickBtn.dataset.pickSize, pid = pickBtn.dataset.pickId;
        state.pickSize[pid] = sz;
        openDetailModal(pickBtn.dataset.pickKind || 'hardscape', pid);
        renderCatalogList();
        refocusDetail(`[data-pick-size="${sz}"][data-pick-id="${pid}"]`);
        return;
      }
      const mSex = e.target.closest('[data-modal-fish-sex]');
      if (mSex) {
        const id = mSex.dataset.modalFishId, sx = mSex.dataset.modalFishSex;
        addIndividual(id, sx, 0);
        recalcAndRenderAll(true);
        openDetailModal('fish', id);
        notifyFishChange(id, 1);
        refocusDetail(`[data-modal-fish-sex="${sx}"][data-modal-fish-id="${id}"]`);
        return;
      }
      const mFav = e.target.closest('[data-modal-fav-group]');
      if (mFav) {
        const grp = mFav.dataset.modalFavGroup, fid = mFav.dataset.modalFavId;
        const added = favToggle(grp, fid);
        renderCatalogList();
        if (state.detailOpen) openDetailModal(state.detailOpen.kind, state.detailOpen.id);
        refocusDetail(`[data-modal-fav-group="${grp}"][data-modal-fav-id="${fid}"]`);
        if (added !== null) showToast(added ? L('⭐ 찜 목록에 추가했어요', '⭐ Added to favorites', '⭐ お気に入りに追加しました') : L('☆ 찜에서 해제했어요', '☆ Removed from favorites', '☆ お気に入りから外しました'));
        return;
      }
      const mFishZero = e.target.closest('[data-modal-fish-zero]');
      if (mFishZero) {
        const id = mFishZero.dataset.modalFishZero;
        const before = state.stockCounts[id] || 0;
        if (before > 0) {
          const snapMeta = (obj) => {
            const out = {};
            Object.entries(obj || {}).forEach(([k, v]) => {
              if (k === id || (k.startsWith(id + '_') && /^\d+$/.test(k.slice(id.length + 1)))) out[k] = JSON.parse(JSON.stringify(v));
            });
            return out;
          };
          const prevMeta = {
            fishSex: snapMeta(state.fishSex), fishAge: snapMeta(state.fishAge), fishBorn: snapMeta(state.fishBorn),
            fishSick: snapMeta(state.fishSick), fishPreg: snapMeta(state.fishPreg)
          };
          state.stockCounts[id] = 0;
          if (state.selectedFishId === id) { state.selectedFishId = null; state.selectedFishKey = null; }
          recalcAndRenderAll(true);
          openDetailModal('fish', id);
          refocusDetail(`[data-modal-fish-delta="1"][data-modal-fish-id="${id}"]`);
          const sp = SPECIES.find(x => x.id === id);
          const ep = state._tankEpoch || 0;
          showToast(L(`🗑 ${loc(sp?.name)} ${before}마리를 모두 뺐어요`, `🗑 Removed all ${before} ${loc(sp?.name)}`, `🗑 ${loc(sp?.name)} ${before}匹をすべて外しました`), '', {
            label: L('되돌리기', 'Undo', '元に戻す'),
            fn: () => {
              if ((state._tankEpoch || 0) !== ep) {
                showToast(L('다른 어항으로 전환되어 되돌리기를 취소했어요', 'Switched tanks — undo cancelled', '別の水槽に切り替わったため元に戻すを中止しました'), 'warn');
                return;
              }
              state.stockCounts[id] = before; SJ.undoStockEvents();
              Object.entries(prevMeta).forEach(([k, m]) => { state[k] = Object.assign(state[k] || {}, m); });
              recalcAndRenderAll(true);
              if (state.detailOpen?.id === id) openDetailModal('fish', id);
              showToast(L('↩ 되돌렸습니다', '↩ Restored', '↩ 元に戻しました'), 'ok');
            }
          });
        }
        return;
      }
      const mFish = e.target.closest('[data-modal-fish-delta]');
      if (mFish) {
        const delta = Number(mFish.dataset.modalFishDelta);
        const id = mFish.dataset.modalFishId;
        const before = state.stockCounts[id] || 0;
        state.stockCounts[id] = Math.max(0, before + delta);
        recalcAndRenderAll(true);
        openDetailModal('fish', id);
        refocusDetail(`[data-modal-fish-delta="${delta}"][data-modal-fish-id="${id}"]`);
        if (state.stockCounts[id] !== before) notifyFishChange(id, delta);
        return;
      }
      const mLay = e.target.closest('[data-modal-layout-delta]');
      if (mLay) {
        const delta = Number(mLay.dataset.modalLayoutDelta);
        const kind = mLay.dataset.modalLayoutKind;
        const id = mLay.dataset.modalLayoutId;
        const beforeN = state.hardscapeItems.length + state.plantItems.length;
        if (kind === 'hardscape') {
          if (delta > 0) { state.hardscapeItems.push({ uid: nextUid('hs'), id, size: state.pickSize[id] || 'M', nx: findFreeNx('hardscape', id, state.pickSize[id] || 'M'), ny: FLOAT_IDS.has(id) ? 0.15 : 0.85 }); state.selectedUid = state.hardscapeItems[state.hardscapeItems.length - 1].uid; }
          else {
            const idx = state.hardscapeItems.findLastIndex(x => x.id === id);
            if (idx >= 0) state.hardscapeItems.splice(idx, 1);
          }
        } else {
          const cur = state.plantCounts[id] || 0;
          const next = Math.max(0, cur + delta);
          state.plantCounts[id] = next;
          if (delta > 0) {
            const def = PLANTS.find(p => p.id === id);
            state.plantItems.push({ uid: nextUid('pl'), id, size: state.pickSize[id] || 'M', nx: findFreeNx('plant', id, state.pickSize[id] || 'M'), ny: def?.zone === 'fl' ? 0.12 : 0.88 }); state.selectedUid = state.plantItems[state.plantItems.length - 1].uid;
          } else if (delta < 0 && cur > 0) {
            const idx = state.plantItems.findLastIndex(x => x.id === id);
            if (idx >= 0) state.plantItems.splice(idx, 1);
          }
        }
        recalcAndRenderAll(true);
        openDetailModal(kind, id);
        refocusDetail(`[data-modal-layout-delta="${delta}"][data-modal-layout-id="${id}"]`);
        if (state.hardscapeItems.length + state.plantItems.length !== beforeN) notifyLayoutChange(kind, id, delta);
      }
    });

    document.getElementById('btnCloseDetailModal').addEventListener('click', () => {
      state.detailOpen = null;
      document.getElementById('detailModal').classList.remove('open');
    });

    const handlePanelInput = (e) => {
      const wpKey = { selWaveSide: 'side', selWaveDepth: 'depth', selWaveAim: 'aim', rngWavePower: 'power' }[e.target.id];
      if (wpKey) {
        const fid = e.target.id;
        state.wavePump = Object.assign({}, state.wavePump, { [wpKey]: wpKey === 'side' ? e.target.value : Number(e.target.value) });
        if (wpKey === 'power') { const t = document.getElementById('txtWavePower'); if (t) t.textContent = `${state.wavePump.power}%`; calculateEcosystem(); updateAllDisplays(); SJ.refreshWaveFit(); }
        else { recalcAndRenderAll(true); if (fid) document.getElementById(fid)?.focus?.({ preventScroll: true }); }
        return;
      }
      if (e.target.id === 'selTankGroup') {
        state.tankGroup = e.target.value;
        if (state.tankGroup === 'custom') { state.tankPresetId = 'custom'; recalcAndRenderAll(true); } else renderControlTab();
        document.getElementById('selTankGroup')?.focus?.({ preventScroll: true });
        return;
      }
      if (e.target.id === 'selTankSize' && e.target.value) {
        state.tankPresetId = e.target.value; state.tankGroup = TANK_PRESETS.find(x => x.id === state.tankPresetId)?.group || null;
        recalcAndRenderAll(true);
        document.getElementById('selTankSize')?.focus?.({ preventScroll: true });
        return;
      }
      if (e.target.id === 'selFishCat') { easyOver(); state.fishCat = e.target.value; renderControlTab(); document.getElementById('selFishCat')?.focus?.({ preventScroll: true }); return; }
      if (e.target.id === 'selLayoutCat') { easyOver(); state.layoutCat = e.target.value; renderControlTab(); document.getElementById('selLayoutCat')?.focus?.({ preventScroll: true }); return; }
      if (['inpCustomW', 'inpCustomD', 'inpCustomH'].includes(e.target.id)) {
        const raw = String(e.target.value ?? '').trim();
        const num = Number(raw);
        const [minV, maxV, key] = e.target.id === 'inpCustomW' ? [20, 200, 'customW'] : (e.target.id === 'inpCustomD' ? [15, 100, 'customD'] : [20, 100, 'customH']);
        if (raw === '' || !Number.isFinite(num) || num < minV) return;
        state[key] = Math.max(minV, Math.min(maxV, num));
        recalcAndRenderAll(false);
        document.querySelectorAll('[data-tank-netl]').forEach(el => { el.textContent = fmtVol(state.computed.netL); });
        if (typeof SJ.calcTankWeight === 'function') {
          const wt = SJ.calcTankWeight();
          document.querySelectorAll('[data-tank-wt]').forEach(el => { el.textContent = fmtKg(wt.totalKg); });
        }
        const adv = document.querySelector('.tank-advice');
        if (adv) adv.outerHTML = renderTankAdviceHTML();
      }
      // Sliders: recalc only while dragging (re-rendering would kill the drag on mobile); full re-render on 'change'
      if (e.target.id === 'selSubShape') {
        state.substrateShape = SUB_SHAPES.includes(e.target.value) ? e.target.value : 'flat';
        if (state.substrateShape !== 'flat' && !(state.substrateShapeCm > 0)) state.substrateShapeCm = 4;
        recalcAndRenderAll(true);
        document.getElementById('selSubShape')?.focus?.({ preventScroll: true });
        return;
      }
      if (e.target.id === 'rngSubDepth' || e.target.id === 'rngSubSlope' || e.target.id === 'rngSubShape') {
        if (e.target.id === 'rngSubDepth') state.substrateDepthCm = Number(e.target.value); else if (e.target.id === 'rngSubShape') state.substrateShapeCm = Number(e.target.value); else state.substrateSlopeCm = Number(e.target.value);
        recalcAndRenderAll(false);
        const box = document.querySelector('.sub-calc');
        if (box) box.outerHTML = renderSubstrateCalcHTML();
        const lab = e.target.previousElementSibling?.lastElementChild;
        if (lab) lab.textContent = `${e.target.value} cm`;
      }
      if (e.target.id === 'rngWaterLevel' || e.target.dataset?.waterLevelInput) {
        state.waterLevel = Number(e.target.value) / 100;
        recalcAndRenderAll(false);
        document.querySelectorAll('[data-water-level-txt], #txtWaterLevel').forEach(el => { el.textContent = `${e.target.value}%`; });
        document.querySelectorAll('[data-water-level-input]').forEach(el => { if (el !== e.target) el.value = e.target.value; });
        document.querySelectorAll('[data-tank-netl]').forEach(el => { el.textContent = fmtVol(state.computed.netL); });
        if (typeof SJ.calcTankWeight === 'function') {
          const wt = SJ.calcTankWeight();
          document.querySelectorAll('[data-tank-wt]').forEach(el => { el.textContent = fmtKg(wt.totalKg); });
        }
      }
      if (e.target.id === 'rngRoomTemp') {
        state.roomTemp = Number(e.target.value);
        recalcAndRenderAll(false);
        const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
        set('txtRoomTemp', fmtTemp(roomTempC())); set('txtHeatTemp', fmtTemp(state.computed.temp));
        set('heaterGrid', renderHeaterCardsHTML()); set('heatBox', renderHeatHTML());
        if (SJ.renderCoolerCardsHTML) set('coolerGrid', SJ.renderCoolerCardsHTML());
        document.querySelectorAll('.room-chip').forEach(b => b.classList.toggle('active', Number(b.dataset.roomTemp) === roomTempC()));
      }
      if (e.target.id === 'rngLightBright') {
        state.lightBrightness = Number(e.target.value);
        recalcAndRenderAll(false);
        const b = e.target.previousElementSibling?.querySelector?.('b'); if (b) b.textContent = `${state.lightBrightness}%`;
        const pb = document.querySelector('#tabContent .pb-card'); if (pb && SJ.renderPlantBalanceHTML) pb.outerHTML = SJ.renderPlantBalanceHTML();
      }
      if (e.target.id === 'rngCo2Bps') {
        state.co2Bps = Number(e.target.value);
        recalcAndRenderAll(false);
        const b = e.target.previousElementSibling?.querySelector?.('b'); if (b) b.textContent = `${state.co2Bps} bps`;
        const pb = document.querySelector('#tabContent .pb-card'); if (pb && SJ.renderPlantBalanceHTML) pb.outerHTML = SJ.renderPlantBalanceHTML();
        const cn = document.getElementById('co2Notes'); if (cn) cn.innerHTML = SJ.co2NotesHTML();
      }
      // Search: only refresh the list so the input keeps focus (and Korean IME composition)
      if (e.target.id === 'inpLayoutSearch') { easyOver(); state.layoutSearch = e.target.value; const cb = e.target.parentElement?.querySelector('.search-clear'); if (cb) cb.hidden = !e.target.value; renderCatalogList(); }
      if (e.target.id === 'inpFishSearch') { easyOver(); state.fishSearch = e.target.value; const cb = e.target.parentElement?.querySelector('.search-clear'); if (cb) cb.hidden = !e.target.value; renderCatalogList(); }
    };
    tabContent.addEventListener('input', handlePanelInput);

    tabContent.addEventListener('change', (e) => {
      const selFocusAttr = e.target.dataset.filterPos ? `[data-filter-pos="${e.target.dataset.filterPos}"]`
        : e.target.dataset.canisterIntake ? `[data-canister-intake="${e.target.dataset.canisterIntake}"]`
        : e.target.dataset.canisterHeight ? `[data-canister-height="${e.target.dataset.canisterHeight}"]`
        : e.target.dataset.canisterOutflow ? `[data-canister-outflow="${e.target.dataset.canisterOutflow}"]`
        : (e.target.tagName === 'SELECT' && e.target.id ? `#${e.target.id}` : null);
      if (e.target.dataset.canisterIntake) { ensureCanisterPosKey(e.target.dataset.canisterIntake).intake = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
      if (e.target.dataset.canisterHeight) { ensureCanisterPosKey(e.target.dataset.canisterHeight).h = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
      if (e.target.dataset.canisterOutflow) { ensureCanisterPosKey(e.target.dataset.canisterOutflow).outflow = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
      if (e.target.dataset.filterPos) {
        state.filterPositions[e.target.dataset.filterPos] = e.target.value;
        if (e.target.dataset.filterPos.includes('_pos_')) delete state.filterPositions[e.target.dataset.filterPos.replace('_pos_', '_x_')];   // a place picked here replaces one it was slid to in the 3D view
        if (e.target.dataset.filterFirst && e.target.dataset.filterBase) state.filterPositions[e.target.dataset.filterBase] = e.target.value;
        recalcAndRenderAll(true); drawFlowBlueprintDiagram();
      } else {
        if (e.target.id === 'selSpongePos') { state.filterPositions.sponge_pos = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
        if (e.target.id === 'selHobPos') { state.filterPositions.hob_pos = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
        if (e.target.id === 'selInternalPos') { state.filterPositions.internal_pos = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
        if (e.target.id === 'selOverheadIn') { state.filterPositions.overhead_intake = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
        if (e.target.id === 'selOverheadOut') { state.filterPositions.overhead_outflow = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
        if (e.target.id === 'selSumpIn') { state.filterPositions.sump_intake = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
        if (e.target.id === 'selInternalH') { state.filterPositions.internal_h = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
        if (e.target.id === 'selSumpH') { state.filterPositions.sump_h = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
        if (e.target.id === 'selSumpOut') { state.filterPositions.sump_outflow = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
      }
      if (selFocusAttr) tabContent.querySelector(selFocusAttr)?.focus?.({ preventScroll: true });
      if (['rngSubDepth', 'rngSubSlope', 'rngSubShape', 'rngWaterLevel', 'inpCustomW', 'inpCustomD', 'inpCustomH', 'rngLightBright', 'rngCo2Bps', 'rngRoomTemp'].includes(e.target.id)) {
        const cust = { inpCustomW: ['customW', 20, 200], inpCustomD: ['customD', 15, 100], inpCustomH: ['customH', 20, 100] }[e.target.id];
        if (cust) {
          const [key, lo, hi] = cust, raw = String(e.target.value ?? '').trim(), num = Number(raw);
          if (raw !== '' && Number.isFinite(num)) {   // left empty: the size stays as it was
            state[key] = Math.max(lo, Math.min(hi, num));
            if (state[key] !== num) showToast(L(`📏 ${lo}~${hi}cm까지 넣을 수 있어 ${state[key]}cm로 맞췄어요`, `📏 ${lo}–${hi} cm is possible here, so it is set to ${state[key]} cm`, `📏 入力できるのは${lo}〜${hi}cmのため、${state[key]}cmにしました`), 'warn');
          }
          recalcAndRenderAll(false);
        }
        const ae = document.activeElement;
        const refocusId = (ae && tabContent.contains(ae) && ae.id) ? ae.id : null;
        renderControlTab();
        if (refocusId) document.getElementById(refocusId)?.focus?.({ preventScroll: true });
      }
    });

    const toggleTimeBar = (open) => {
      const tb = document.getElementById('timeBar');
      openCarePanel((open === undefined ? tb.hidden : open) ? 'timeBar' : null);
    };
    document.getElementById('btnTimeOpen').addEventListener('click', () => toggleTimeBar());
    document.getElementById('simClock').addEventListener('click', () => toggleTimeBar(true));
    document.getElementById('timeBar').addEventListener('click', (e) => { if (e.target.closest('[data-time-close]')) toggleTimeBar(false); });
    document.getElementById('selPhoto').addEventListener('change', (e) => {
      state.photoStart = Number(e.target.value);
      syncPhoto();
      calculateEcosystem();
      updateAllDisplays();
      showToast(L(`💡 조명이 ${SJ.PHOTO_ON}:00에 켜지고 ${SJ.PHOTO_OFF}:00에 꺼져요`, `💡 Lights on at ${SJ.PHOTO_ON}:00, off at ${SJ.PHOTO_OFF}:00`, `💡 照明は${SJ.PHOTO_ON}:00に点灯、${SJ.PHOTO_OFF}:00に消灯します`), 'ok');
    });
    document.getElementById('btnRealTime').addEventListener('click', () => {
      state.realTime = !state.realTime;
      state.lastRealTs = Date.now();
      state._rtBack = false;
      if (state.realTime) { state.autoSim = false; reanchorClock(); }
      calculateEcosystem();
      updateAllDisplays();
      showToast(state.realTime ? L('🟢 실시간을 켰어요. 시계에 맞춰 어항 시간이 흘러요', '🟢 Real time on. Tank time now follows the clock', '🟢 リアルタイムをオンにしました') : L('⏸ 실시간을 껐어요. 버튼을 누를 때만 시간이 흘러요', '⏸ Real time off. Time moves only with the buttons', '⏸ リアルタイムをオフにしました'), 'ok');
    });
    document.getElementById('btnAutoCare').addEventListener('click', () => {
      state.autoCare = !state.autoCare;
      calculateEcosystem(); updateAllDisplays();
      showToast(state.autoCare ? L('🤖 자동 관리를 켰어요. 시간을 넘기면 하루 1번 먹이를 주고 7일마다 물을 절반 갈아요', '🤖 Auto care on. Fast-forwarding feeds once a day and changes half the water every 7 days', '🤖 自動管理をオンにしました。時間を進めると1日1回給餌し、7日ごとに半分換水します') : L('✋ 자동 관리를 껐어요', '✋ Auto care off', '✋ 自動管理をオフにしました'), 'ok');
    });
    document.getElementById('btnDoseNH3').addEventListener('click', () => {
      const prev = { ammonia: state.ammonia };
      state.ammonia = Math.max(state.ammonia, 2);
      calculateEcosystem(); updateAllDisplays();
      showToast(L('🧪 암모니아를 2ppm으로 맞췄어요. +1일로 넘기며 줄어드는 걸 보세요. 하루 만에 NH₃·NO₂가 모두 0이 되면 물잡이 끝이에요', '🧪 Ammonia set to 2 ppm. Step +1 day and watch it drop. When NH₃ and NO₂ both reach 0 within a day, the tank is cycled', '🧪 アンモニアを2ppmにしました。+1日で進めて減り方を見てください。1日でNH₃・NO₂が両方0になれば立ち上げ完了です'), 'ok', {
        label: L('되돌리기', 'Undo', '元に戻す'), fn: () => { Object.assign(state, prev); calculateEcosystem(); updateAllDisplays(); }
      });
    });
    const askFilterFirst = () => {   // nothing for the bacteria to live in yet
      showToast(L('🧽 여과 박테리아는 여과기에 자리 잡아요. 여과기를 먼저 골라 주세요', '🧽 Beneficial bacteria live in the filter. Choose a filter first', '🧽 バクテリアはろ過器に住み着きます。先にろ過器を選んでください'), 'warn', {
        label: L('여과기 고르기', 'Choose a filter', 'ろ過器を選ぶ'), fn: () => { openShop('layout', 'gear'); state.gearStep = 'filter'; renderControlTab(); }
      });
    };
    document.getElementById('btnNewCycle').addEventListener('click', () => {
      if (!(state.selectedFilterIds || []).length) { askFilterFirst(); return; }
      const prev = { cycleMaturity: state.cycleMaturity, ammonia: state.ammonia, nitrite: state.nitrite, nitrate: state.nitrate, detritus: state.detritus, filterClog: state.filterClog };
      const fresh = !SJ.isCycling();
      if (fresh) Object.assign(state, { cycleMaturity: 0, ammonia: 0, nitrite: 0, nitrate: 0, detritus: 0, filterClog: 0 });
      else state.cycleMaturity = 100;
      calculateEcosystem(); updateAllDisplays();
      showToast(fresh ? L('🧫 막 세팅한 새 어항이 됐어요 (박테리아 0%). +1일·+7일로 넘기며 암모니아→아질산→질산염이 차례로 오르내리는 걸 보세요. 실제로는 물고기를 넣기 전에 물잡이를 끝내는 게 안전해요', '🧫 This is now a brand-new tank (0% bacteria). Step +1 / +7 days to watch ammonia, then nitrite, then nitrate rise and fall. In a real tank, finish cycling before adding fish', '🧫 立ち上げたばかりの新しい水槽になりました（バクテリア0%）。+1日・+7日で進めて、アンモニア→亜硝酸→硝酸塩の推移を見てください。実際は魚を入れる前に立ち上げを終えるのが安全です') : L('✅ 물잡이가 끝난 어항으로 돌렸어요', '✅ Back to a fully cycled tank', '✅ 立ち上げ済みの水槽に戻しました'), fresh ? 'warn' : 'ok', {
        label: L('되돌리기', 'Undo', '元に戻す'), fn: () => { Object.assign(state, prev); calculateEcosystem(); updateAllDisplays(); }
      });
    });
    document.getElementById('btnRealMode').addEventListener('click', () => {
      state.realMode = !state.realMode;
      calculateEcosystem(); updateAllDisplays();
      showToast(state.realMode ? L('☠️ 현실 모드를 켰어요. 아픈 물고기를 오래 두면 죽을 수 있어요 (꺼 두면 죽지 않아요)', '☠️ Real mode on. Sick fish left untreated can die (turn it off and they never do)', '☠️ リアルモードをオンにしました。病気を放置すると死ぬことがあります') : L('🛡️ 현실 모드를 껐어요. 병이 깊어져도 죽지 않아요', '🛡️ Real mode off. Sick fish won\'t die', '🛡️ リアルモードをオフにしました。死ぬことはありません'), state.realMode ? 'warn' : 'ok');
    });
    document.getElementById('btnBreeding').addEventListener('click', () => {
      state.breeding = state.breeding === false;
      if (!state.breeding) state.fishPreg = {};
      calculateEcosystem(); updateAllDisplays();
      showToast(state.breeding ? L('🐣 번식을 켰어요. 리포트에서 종별 번식 조건을 볼 수 있어요', '🐣 Breeding on. See each species\' conditions in the report', '🐣 繁殖をオンにしました。種ごとの条件はレポートで確認できます') : L('🚫 번식을 껐어요', '🚫 Breeding off', '🚫 繁殖をオフにしました'), 'ok');
    });
    const reportSheet = document.getElementById('reportSheet');
    document.getElementById('btnReport').addEventListener('click', () => {
      const opening = reportSheet.hidden;
      if (opening) reportSheet._prevFocus = document.activeElement;
      reportSheet.hidden = !opening;
    });
    reportSheet.addEventListener('click', (e) => {
      if (e.target.closest('[data-report-close]')) {
        reportSheet.hidden = true;
        const prev = reportSheet._prevFocus;
        if (prev && prev.isConnected && typeof prev.focus === 'function') prev.focus({ preventScroll: true });
      }
      if (e.target.closest('[data-ev-more]')) { state._evShow = (state._evShow || 30) + 50; renderEvents(); }
      const dAct = e.target.closest('[data-diag-act]')?.dataset.diagAct;
      if (dAct === 'dose_nh3') { document.getElementById('btnDoseNH3')?.click(); return; }
      if (dAct === 'autocare') {
        state.autoCare = true;
        calculateEcosystem(); updateAllDisplays();
        showToast(L('🤖 자동 관리를 켰어요 (매일 암모니아 보충 및 관리)', '🤖 Auto-Care enabled', '🤖 自動管理をオンにしました'), 'ok');
        return;
      }
      const dRoom = e.target.closest('[data-diag-room]')?.dataset.diagRoom;
      if (dRoom) {
        const prevR = state.roomTemp, was = SJ.roomTest(), back = dRoom === 'back' && was;
        state.roomTemp = back ? was.was : Number(dRoom) || prevR;
        // remembered beside the tank: the message goes in a few seconds, but the tested temperature stays saved
        try { if (back) localStorage.removeItem('aq_room_test'); else localStorage.setItem('aq_room_test', JSON.stringify({ was: was ? was.was : prevR, test: state.roomTemp })); } catch (_) {}
        recalcAndRenderAll(true);
        if (back) { showToast(L(`🌡️ 실내 온도를 원래대로 ${state.roomTemp}°C로 돌렸어요`, `🌡️ Room temperature back to ${fmtTemp(state.roomTemp)}`, `🌡️ 室温を元の${state.roomTemp}°Cに戻しました`), 'ok'); return; }
        showToast(L(`🌡️ 실내 온도를 ${state.roomTemp}°C로 시뮬레이션 중이에요`, `🌡️ Testing room temperature at ${fmtTemp(state.roomTemp)}`, `🌡️ 室温${state.roomTemp}°Cでテスト中`), 'ok', {
          label: L('되돌리기', 'Undo', '元に戻す'),
          fn: () => { state.roomTemp = prevR; recalcAndRenderAll(true); }
        });
        return;
      }
      const zb = e.target.closest('[data-fish-zone]');
      if (zb) {
        const z = zb.dataset.fishZone || '';
        state.fishZone = state.fishZone === z ? '' : z;
        reportSheet.hidden = true;
        if (document.body.classList.contains('tank-full')) fsOpen('fish');
        else openShop('fish', 'fish');
        return;
      }
      const ra = e.target.closest('[data-report-act]');
      if (ra) {
        const act = ra.dataset.reportAct;
        if (act === 'autofix') { SJ.autoFixAllGearGaps?.(); }
        else if (act === 'wc') {
          const shrimpOnly = typeof SJ.isShrimpOnlyTank === 'function'
            ? SJ.isShrimpOnlyTank()
            : (() => {
                const stEntries = Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0);
                return stEntries.length > 0 && stEntries.every(([id]) => { const sp0 = SPECIES.find(s => s.id === id); return sp0 && (sp0.shape === 'shrimp' || sp0.shape === 'snail'); });
              })();
          if (shrimpOnly && typeof SJ.doWaterChange === 'function') SJ.doWaterChange(0.2);
          else doWaterChange50();
        }
        else if (act === 'fertoff') {
          SJ.historyCheckpoint?.();
          state.liquidFert = false;
          recalcAndRenderAll(true);
          SJ.historyCheckpoint?.();
          showToast(L('🧪 수초 액비 투여를 껐어요', '🧪 Liquid fertilizer turned OFF', '🧪 液肥をオフにしました'), 'ok');
        }
        else if (act === 'algae') { scrapeAlgae(); }
        else if (act === 'filter') { document.getElementById('btnFilterClean')?.click(); }
        else if (act === 'trim') { document.getElementById('btnTrim')?.click(); }
        else if (act === 'treat') { document.getElementById('btnTreat')?.click(); }
        else if (act === 'symptom') { reportSheet.hidden = true; SJ.openToolsModal?.('symptom'); }
        else if (act === 'info') { reportSheet.hidden = true; document.getElementById('btnTankInfo')?.click(); }
      }
    });
    // Plant Balance 1-click fixes work both in Report sheet and Gear -> Light & CO2
    document.addEventListener('click', (e) => {
      const pbFix = e.target.closest('[data-pb-fix]')?.dataset.pbFix;
      if (!pbFix) return;
      const [fk, fv] = pbFix.split(':');
      SJ.historyCheckpoint?.();
      if (fk === 'dim') state.lightBrightness = Math.max(20, Math.min(100, Number(fv) || 60));
      else if (fk === 'co2') state.co2Mode = fv || 'pressurized';
      else if (fk === 'fert') state.liquidFert = fv === '1';
      else if (fk === 'light') {
        state.lightId = fv || 'wrgb_plant'; state.lightSpots = null;
        // a plant light at full power over a small tank without CO₂ went straight to "algae danger": only as bright as this tank can use
        SJ.calculateEcosystem();
        while (state.lightBrightness > 20 && SJ.calcPlantBalance().risk === 'bba') state.lightBrightness = Math.max(20, state.lightBrightness - 5);
      }
      recalcAndRenderAll(true);
      SJ.historyCheckpoint?.();
      showToast(L('🌿 수초 밸런스 권장 조정을 적용했어요 · ↶ 로 되돌리기', '🌿 Applied Plant Balance fix · ↶ to undo', '🌿 水草バランス調整を適用しました · ↶で戻す'), 'ok');
    });
    document.getElementById('btnResetDay').addEventListener('click', () => {
      const KEYS = ['simDay', 'simHour', 'setupClockH', 'lastRealTs', 'plantItems', 'plantCounts', 'fishAge', 'ammonia', 'nitrite', 'nitrate', 'algaeLevel', 'filterClog', 'detritus', 'stockCounts', 'fishSex', 'fishBorn', 'fishSick', 'fishPreg', 'treatUntil', 'events', 'chemHistory'];
      const prev = JSON.parse(JSON.stringify(Object.fromEntries(KEYS.map(k => [k, state[k]]))));
      SJ.historyNewTank?.(SJ.slotsLoad?.().activeId);   // so that ↶ brings the day and the water back too
      // back to the day the tank was set up: plants to planting size (runner plantlets removed), animals young again, fresh water
      state.plantItems = state.plantItems.filter(it => !it.kid).map(it => Object.assign(it, { gr: 1, rd: 0 }));
      state.plantCounts = {}; state.plantItems.forEach(it => { state.plantCounts[it.id] = (state.plantCounts[it.id] || 0) + 1; });
      Object.keys(state.stockCounts).forEach(sid => compactSpecies(sid, (i, k) => !(k in (state.fishBorn || {}))));   // young born here weren't there on day 1
      state.fishBorn = {}; state.fishSick = {}; state.fishPreg = {}; state.treatUntil = 0;
      state.events = []; state._evCounts = {};   // back to set-up day: the record starts over (undo brings it back)
      const lived = Math.max(0, prev.simDay - 1 + (prev.simHour || 0) / 24);   // only the days lived here are taken back: a tank set up with grown animals gets them back grown
      Object.keys(state.fishAge || {}).forEach(k => { const a = state.fishAge[k]; if (a < 99999) state.fishAge[k] = Math.max(0, Math.round((a - lived) * 1000) / 1000); });
      state.ammonia = 0; state.nitrite = 0; state.nitrate = 0; state.algaeLevel = 0; state.filterClog = 0; state.detritus = 0; state.chemHistory = [];
      markSetup();
      recalcAndRenderAll(true);
      const ep = state._tankEpoch || 0;
      showToast(L('📅 세팅한 날(Day 1)로 돌렸어요 · 수초·생물은 처음 크기로, 수질은 새 물로', '📅 Back to set-up day (Day 1) · plants and animals at starting size, fresh water', '📅 セットした日（Day 1）に戻しました · 水草・生体は最初の大きさ、水質は新しい水に'), 'ok', {
        label: L('되돌리기', 'Undo', '元に戻す'),
        fn: () => {
          if ((state._tankEpoch || 0) !== ep) {
            showToast(L('다른 어항으로 전환되어 되돌리기를 취소했어요', 'Switched tanks — undo cancelled', '別の水槽に切り替わったため元に戻すを中止しました'), 'warn');
            return;
          }
          Object.assign(state, prev); evSnap(); recalcAndRenderAll(true);
        }
      });
    });
    // a day or a week at once: say what happened meanwhile, and what now needs doing
    const stepWithReport = (h) => {
      const levels = () => { const d = state.computed.diagnostics || []; return [d.filter(x => x.level === 'bad').length, d.filter(x => x.level === 'warn').length]; };
      const was = { algae: state.algaeLevel || 0, no3: state.nitrate || 0, lv: levels() }, days = Math.round(h / 24);
      const news = advanceSimulationHours(h, true);
      const lines = [L(`⏩ ${days}일이 지났어요 · Day ${tankClock().day}`, `⏩ ${days} day${days > 1 ? 's' : ''} passed · Day ${tankClock().day}`, `⏩ ${days}日たちました · Day ${tankClock().day}`)];
      if (isTankEmpty()) { showToast(lines[0], 'ok'); return; }
      const r = Math.round, arrow = (a, b) => (r(a) === r(b) ? r(b) : `${r(a)}→${r(b)}`);
      const water = [`${L('이끼', 'Algae', 'コケ')} ${arrow(was.algae, state.algaeLevel)}%`, `NO₃ ${arrow(was.no3, state.nitrate)}`];
      if (state.ammonia >= 0.05) water.push(`NH₃ ${state.ammonia.toFixed(2)}`);
      if (state.nitrite >= 0.05) water.push(`NO₂ ${state.nitrite.toFixed(2)}`);
      lines.push(water.join(' · '), ...news);
      const todo = [], trim = plantsNeedingTrim().length;
      if (state.nitrate >= 40 || state.ammonia >= 0.25 || state.nitrite >= 0.25) todo.push(L('💧 환수', '💧 water change', '💧 換水'));
      if (state.selectedFilterIds.length && ((state.filterClog || 0) >= 0.45 || state.computed.needsRinse)) todo.push(L('🧰 여과기 청소', '🧰 rinse the filter', '🧰 ろ過器の掃除'));
      if (state.algaeLevel >= 30) todo.push(L('🧽 이끼 닦기', '🧽 wipe the algae', '🧽 コケ取り'));
      if (trim) todo.push(L('✂️ 수초 트리밍', '✂️ trim the plants', '✂️ 水草のトリミング'));
      if (todo.length) lines.push(L('할 일: ', 'To do: ', 'やること: ') + todo.join(', '));
      const [b, w] = levels(), worse = b > was.lv[0] || (b === was.lv[0] && w > was.lv[1]);
      const auto = !state.autoCare && was.algae < 45 && state.algaeLevel >= 45;   // nobody looked after the tank: offer to have it done
      const act = auto ? { label: L('🤖 자동 관리 켜기', '🤖 Turn on auto care', '🤖 自動管理をオン'), epoch: false, fn: () => { if (!state.autoCare) document.getElementById('btnAutoCare').click(); } }
        : (worse ? { label: L('🩺 진단 보기', '🩺 See the report', '🩺 診断を見る'), epoch: false, fn: () => { if (document.getElementById('reportSheet').hidden) document.getElementById('btnReport').click(); } } : undefined);
      showToast(lines.join('\n'), auto || worse ? 'warn' : 'ok', act);
      document.getElementById('toast').classList.add('at-top');   // the step buttons stay free for the next press
    };
    document.querySelectorAll('[data-step]').forEach(btn => {
      btn.addEventListener('click', () => {
        const h = Number(btn.dataset.step);
        if (h >= 24) stepWithReport(h); else advanceSimulationHours(h);
      });
    });

    document.getElementById('btnAutoSim').addEventListener('click', () => {
      SJ.setFast(!state.autoSim);
      if (state.autoSim) trackOnce('sim_run', {});
      showToast(state.autoSim ? L('⏩ 1초에 약 1시간씩 흘러요 · 다시 누르면 멈춰요', '⏩ About 1 hour passes every second · press again to stop', '⏩ 1秒に約1時間ずつ進みます · もう一度押すと止まります')
        : (state.realTime ? L('🟢 멈췄어요 · 이제 실시간으로 흘러요', '🟢 Stopped · back to real time', '🟢 停止しました · リアルタイムに戻りました') : L('⏸ 멈췄어요 · 버튼을 누를 때만 시간이 흘러요', '⏸ Stopped · time moves only when you press a button', '⏸ 停止しました · ボタンを押したときだけ時間が進みます')), 'ok');
      updateAllDisplays();
    });

    document.getElementById('btnWaterChange').addEventListener('click', () => {
      const sel = document.getElementById('selWcPct');
      const pct = sel ? Number(sel.value) || 0.5 : 0.5;
      if (typeof SJ.doWaterChange === 'function') SJ.doWaterChange(pct); else doWaterChange50();
    });
    document.getElementById('selWcPct')?.addEventListener('change', (e) => {
      const wcPct = Math.round((Number(e.target.value) || 0.5) * 100);
      const bw = document.getElementById('btnWaterChange');
      if (bw) bw.title = L(`물 ${wcPct}% 갈아 주기`, `Change ${wcPct}% of the water`, `水を${wcPct}%換える`);
    });
    document.getElementById('btnBacteria').addEventListener('click', () => {
      const before = Math.round(state.cycleMaturity || 0);
      if (before >= 100 && !(state.selectedFilterIds || []).length) {
        askFilterFirst();
        return;
      }
      if (before >= 100 && !Object.values(state.stockCounts || {}).some(n => n > 0)) {   // set up but not stocked: say what 100% stands for here
        showToast(L('ℹ️ 여기서는 물잡이가 끝난 어항으로 계산하고 있어요. 실제 새 어항은 물고기를 넣기 전에 3~5주 물잡이가 필요해요', 'ℹ️ This tank is worked out as already cycled. A real new tank needs 3–5 weeks of cycling before fish go in', 'ℹ️ ここでは立ち上げ済みの水槽として計算しています。実際の新しい水槽は魚を入れる前に3〜5週間の立ち上げが必要です'), 'ok', {
          label: L('0%부터 해 보기', 'Start from 0%', '0%から試す'), fn: () => { document.getElementById('btnNewCycle').click(); }
        });
        return;
      }
      if (before >= 100 && (state.ammonia || 0) < 0.01 && (state.nitrite || 0) < 0.01) {
        showToast(L('✅ 이미 여과 박테리아가 100% 완성되어 수질이 안정적이에요', '✅ Beneficial bacteria are already at 100% and water is fully cycled', '✅ ろ過バクテリアはすでに100%立ち上がっています'), 'ok');
        return;
      }
      state.cycleMaturity = Math.min(100, state.cycleMaturity + 35);
      state.ammonia = Number((state.ammonia * 0.65).toFixed(3));
      state.nitrite = Number((state.nitrite * 0.65).toFixed(3));
      const after = Math.round(state.cycleMaturity);
      recalcAndRenderAll(false);
      addLog(t('toastBacteria'), 'toastBacteria');
      showToast(L(`🧪 박테리아제를 투입했어요 (물잡이 ${before}% → ${after}% · NH₃/NO₂ 35% 감소)`, `🧪 Dosed bacteria (cycle ${before}% → ${after}% · NH₃/NO₂ −35%)`, `🧪 バクテリア剤を添加しました（立ち上げ ${before}% → ${after}%・NH₃/NO₂ −35%）`), 'ok');
    });

    document.getElementById('btnFeed').addEventListener('click', feedFish);
    document.getElementById('btnScrapeAlgae').addEventListener('click', scrapeAlgae);
    document.getElementById('btnTreat').addEventListener('click', () => {
      const S = state.fishSick || {}; const types = [...new Set(Object.values(S).map(x => x.t))];
      if (!types.length) return;
      if ((state.treatUntil || 0) >= state.simDay) {
        const rem = Math.max(1, Math.ceil(state.treatUntil - state.simDay));
        showToast(L(`💊 이미 치료가 진행 중이에요 (앞으로 약 ${rem}일 남음 · 수질과 수온을 유지해 주세요)`, `💊 Treatment is already active (~${rem} d remaining — keep water clean & temp steady)`, `💊 すでに治療中です（残り約${rem}日・水質と水温を保ってください）`), 'ok');
        return;
      }
      const prev = { treatUntil: state.treatUntil };
      state.treatUntil = state.simDay + 7;
      addEvent('treat');
      calculateEcosystem(); updateAllDisplays();
      const hasColdFish = Object.entries(state.stockCounts || {}).some(([sid, n]) => n > 0 && (SPECIES.find(s => s.id === sid)?.temp?.[1] ?? 30) < 28);
      const steps = types.map(tp => ({ ich: hasColdFish ? L('백점병: 높은 수온에 약한 종 포함 — 고온 가열 대신 서서히 적정 상한까지만 유지하고 백점병 약욕', 'white spot: species that dislike heat are present — keep within safe max temp instead of overheating, plus remedy', '白点病：高水温に弱い種あり — 高温にせず適正上限内で白点病薬浴') : L('백점병: 수온을 천천히 28–30°C로 올리고 약을 넣음', 'white spot: heat raised slowly to 28–30°C plus remedy', '白点病：水温をゆっくり28–30°Cに上げて投薬'), fin: L('지느러미 썩음병: 환수 후 항균제 약욕', 'fin rot: water change, then antibacterial bath', '尾ぐされ病：換水後に抗菌剤で薬浴'), fungus: L('솜털병: 격리 후 수생균 약욕', 'fungus: isolated and treated for fungus', '水カビ病：隔離して薬浴') }[tp]));
      showToast(L(`💊 7일 동안 치료해요 · ${steps.join(' / ')}. 실제로는 약 설명서를 따르고, 새우·달팽이·수초가 있으면 격리 수조에서 하세요. (게임용 단순 모델이며 진단이 아니에요)`,
        `💊 Treating for 7 days · ${steps.join(' / ')}. In a real tank follow the label, and treat in a hospital tank if you keep shrimp, snails or plants. (A simple game model, not a diagnosis)`,
        `💊 7日間治療します · ${steps.join(' / ')}。実際は薬の説明書に従い、エビ・貝・水草がいる場合は隔離水槽で。（ゲーム用の簡易モデルで診断ではありません）`), 'ok', { label: L('되돌리기', 'Undo', '元に戻す'), fn: () => { Object.assign(state, prev); SJ.undoEvent('treat'); calculateEcosystem(); updateAllDisplays(); } });
    });
    document.getElementById('btnFilterClean').addEventListener('click', () => {
      if (!(state.selectedFilterIds || []).length) {
        showToast(L('여과기가 설치되어 있지 않아요', 'No filter is installed', 'ろ過器が設置されていません'), 'warn');
        return;
      }
      const clog = Math.round((state.filterClog || 0) * 100);
      if (clog < 5 && !state.computed.needsRinse) {
        showToast(L(`✨ 여과재가 아직 깨끗해요 (막힘 ${clog}%) — 굳이 헹구지 않아도 됩니다`, `✨ Filter media is still clean (${clog}% clog) — no rinse needed yet`, `✨ ろ材はまだきれいです（詰まり${clog}%）— 今はすすがなくて大丈夫です`), 'ok');
        return;
      }
      const prev = { filterClog: state.filterClog, cycleMaturity: state.cycleMaturity };
      state.filterClog = 0;
      state.cycleMaturity = Math.max(0, state.cycleMaturity - (clog >= 30 ? 4 : 1));   // rinsing in tank water keeps most of the bacteria
      calculateEcosystem(); updateAllDisplays();
      showToast(L(`🧰 여과재를 어항 물로 헹궜어요 · 막힘 ${clog}% → 0%, 출수량이 원래대로 돌아왔어요 (수돗물로 헹구면 박테리아가 죽으니 꼭 어항 물로!)`, `🧰 Rinsed the media in tank water · clog ${clog}% → 0%, flow restored (never rinse in tap water — it kills the bacteria)`, `🧰 ろ材を飼育水ですすぎました · 詰まり ${clog}% → 0%、流量が戻りました（水道水ですすぐとバクテリアが死ぬので必ず飼育水で）`), 'ok', {
        label: L('되돌리기', 'Undo', '元に戻す'), fn: () => { Object.assign(state, prev); calculateEcosystem(); updateAllDisplays(); }
      });
    });
    document.getElementById('btnTrim').addEventListener('click', () => {
      const list = plantsNeedingTrim();
      if (!list.length) {
        const grown = state.plantItems.filter(it => (it.gr || 1) > 1.05);
        showToast(grown.length ? L('아직 다듬을 만큼 자란 수초는 없어요. 수초를 탭하면 하나씩 다듬을 수 있어요', 'Nothing needs trimming yet. Tap a plant to trim it individually', 'まだトリミングが必要な水草はありません。水草をタップすると個別に整えられます')
                               : L('아직 다듬을 수초가 없어요. 시간이 지나면 수초가 자라요', 'Nothing to trim yet. Plants grow as time passes', 'まだトリミングする水草はありません。時間がたつと水草が育ちます'));
        return;
      }
      const snap = trimPlants(list);
      recalcAndRenderAll(false);
      showToast(L(`✂️ 수초 ${list.length}포기를 심었을 때 크기로 다듬었어요`, `✂️ Trimmed ${list.length} plant${list.length === 1 ? '' : 's'} back to planting size`, `✂️ 水草${list.length}株を植えたときの大きさに整えました`), 'ok', {
        label: L('되돌리기', 'Undo', '元に戻す'),
        fn: () => { snap.forEach(([it, g]) => { it.gr = g; }); recalcAndRenderAll(false); }
      });
    });
    document.getElementById('btnPreview').addEventListener('click', () => {
      const bar = document.getElementById('previewBar');
      openCarePanel(bar.hidden ? 'previewBar' : null);
    });
    document.getElementById('previewBar').addEventListener('click', (e) => {
      const b = e.target.closest('[data-pv-days]');
      if (b) { state.previewDays = Number(b.dataset.pvDays); renderPreviewBar(); return; }
      const go = e.target.closest('[data-pv-go]');
      if (go) {
        const dest = go.dataset.pvGo;
        openCarePanel(null); state.previewDays = 0;
        const inFs = document.body.classList.contains('tank-full');
        if (dest === 'light' || dest === 'co2') {
          state.gearStep = dest;
          if (inFs) { fsOpen('gear'); renderControlTab(); }
          else { openShop('layout', 'gear'); renderControlTab(); }
        } else if (dest === 'tank') {
          if (inFs) setTankFull(false);
          openShop('layout', 'tank');
        }
        updateAllDisplays();
        return;
      }
      if (e.target.closest('[data-pv-close]')) { document.getElementById('previewBar').hidden = true; state.previewDays = 0; updateAllDisplays(); }
    });

    // watching in full screen: after a few quiet seconds the chips and buttons fade away; any touch or key brings them back
    let fsQuietT = 0;
    const fsWake = () => {
      document.body.classList.remove('fs-quiet');
      clearTimeout(fsQuietT);
      fsQuietT = setTimeout(() => {
        if (!document.body.classList.contains('tank-full') || state._fsEdit || SJ.fsTab || state._fsPanDrag) return;
        if (!document.getElementById('startOverlay').hidden) return;
        if (document.querySelector('#replaceConfirm, .modal-backdrop.open, .report-sheet:not([hidden]), .pa-sheet:not([hidden]), #keysHintPop:not([hidden])')) return;
        document.body.classList.add('fs-quiet');
      }, 5000);
    };
    ['mousemove', 'mousedown', 'touchstart', 'keydown', 'wheel'].forEach(ev => window.addEventListener(ev, () => { if (document.body.classList.contains('tank-full')) fsWake(); }, { passive: true, capture: true }));
    // ---- ⛶ full-screen tank view (real full screen where the browser allows it, otherwise a fixed overlay)
    const setTankFull = (on) => {
      if (document.body.classList.contains('tank-full') === on) return;
      const cvEl = document.getElementById('aquariumCanvas');
      let restoreTrans = null;
      if (on) {
        if (state.tankCollapsed || document.getElementById('pinnedTankBand')?.classList.contains('collapsed')) {
          state._preFsCollapsed = true;
          state.tankCollapsed = false;
          if (cvEl) { restoreTrans = cvEl.style.transition; cvEl.style.transition = 'none'; }
          document.getElementById('pinnedTankBand')?.classList.remove('collapsed');
        }
        state._preFsZoom = { zoom: state.zoom || 1, panX: state.panX || 0, panY: state.panY || 0 };
        state.zoom = 1; state.panX = 0; state.panY = 0;
        openCarePanel(null);
        const pa = document.getElementById('paSheet'); if (pa) pa.hidden = true;
        const rs = document.getElementById('reportSheet'); if (rs) rs.hidden = true;
      } else {
        if (state._preFsZoom) {
          state.zoom = state._preFsZoom.zoom; state.panX = state._preFsZoom.panX; state.panY = state._preFsZoom.panY;
          state._preFsZoom = null;
        }
        if (state._preFsCollapsed) {
          state._preFsCollapsed = false;
          state.tankCollapsed = true;
          document.getElementById('pinnedTankBand')?.classList.add('collapsed');
        }
      }
      document.body.classList.toggle('tank-full', on);
      if (!on && photo.proposal) SJ.renderProposalSheet?.();
      if (restoreTrans !== null && cvEl) { void cvEl.offsetHeight; drawAquarium2DScene(); cvEl.style.transition = restoreTrans; }
      state._fullOrient = on ? fullOrient() : null;
      state._fsEdit = false;   // full screen opens for watching; opening a tab's sheet shows the whole tank for setting up
      fsWake();
      document.getElementById('btnFullExit').hidden = !on;
      document.getElementById('btnNvFull').hidden = !on;
      document.getElementById('btnFsFill').hidden = !on;
      if (on) fsEnter(); else fsExit();
      state.selectedUid = null; state.selectedFishId = null; state.selectedFishKey = null; renderSelectionBar();
      const zb = document.getElementById('stageZoomBadge'); if (zb) zb.textContent = t('zoomLabel')(state.zoom);
      const zr = document.getElementById('btnZoomReset'); if (zr) zr.textContent = `${Math.round(state.zoom * 100)}%`;
      try {
        if (on && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen({ navigationUI: 'hide' })
          .then(() => screen.orientation?.lock?.(state._fullOrient || 'landscape')).then(() => { state._portraitLocked = true; updateTankRot(); }).catch(() => {});
        if (!on) { state._portraitLocked = false; try { screen.orientation?.unlock?.(); } catch (_) {} }
        if (!on && document.fullscreenElement) { state._fsOwnExit = true; document.exitFullscreen().catch(() => { state._fsOwnExit = false; }); }
      } catch (_) {}
      updateTankRot();
    };
    // full screen is viewed wide (landscape): lock the screen where the browser allows it, otherwise a phone held
    // upright shows the tank turned sideways to fill the tall screen (taps are mapped through the turn)
    const fullOrient = () => 'landscape';   // full screen is always viewed wide, whatever the tank's shape
    const updateTankRot = () => {
      const full = document.body.classList.contains('tank-full');
      const phone = window.matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) <= 600;
      const want = full ? (state._fullOrient || fullOrient()) : null;
      const portraitScreen = innerHeight > innerWidth;
      // if the browser locked the screen, it is already the right way round and nothing turns
      document.body.classList.toggle('tank-rot', !!(full && phone && want === 'landscape' && portraitScreen));
      document.body.classList.toggle('tank-rot-ccw', !!(full && phone && want === 'portrait' && !portraitScreen));
      fsLayout(); renderFsHud();
    };
    window.addEventListener('resize', updateTankRot);
    window.addEventListener('orientationchange', () => setTimeout(updateTankRot, 150));
    document.getElementById('btnFullTank').addEventListener('click', () => { window.sjTrack?.('full_screen'); setTankFull(true); });
    // 🧊 3D view: its code (and Three.js) load only on the first press
    document.getElementById('btnLook3D')?.addEventListener('click', () => document.getElementById('btnView3D').click());
    document.getElementById('btnView3D').addEventListener('click', () => {
      if (SJ.open3D) { SJ.open3D(); return; }
      if (document.getElementById('v3Fetch')) return;   // already on its way: a second press must not open a second view
      const done = lateNote('v3Fetch', L('🧊 3D 화면을 불러오고 있어요…', '🧊 Loading the 3D view…', '🧊 3D表示を読み込んでいます…'));
      // the 3D view's files, in order: fish movement, wood and stone bodies, plant builders, where things stand, the equipment, then the view itself
      const fail = () => { done(); showToast(L('3D 화면을 불러오지 못했어요. 연결을 확인해 주세요', 'Could not load the 3D view. Check your connection', '3D表示を読み込めませんでした。接続を確認してください'), 'warn'); };
      const files = ['view3d-fish', 'view3d-fishmodel', 'view3d-wood', 'view3d-plants', 'view3d-place', 'view3d-gear', 'view3d'];
      const next = (i) => (i < files.length ? lateScript(`app/features/${files[i]}.js?v=${encodeURIComponent(window.APP_VERSION || '')}`).then(() => next(i + 1), fail) : (done(), SJ.open3D && SJ.open3D()));
      next(0);
    });
    // 🌊 natural live view: only how the tank looks changes (remembered on this device)
    const toggleNatural = () => {
      SJ.NATURAL = !SJ.NATURAL;
      try { localStorage.setItem('aq_view', SJ.NATURAL ? 'natural' : 'classic'); } catch (_) {}
      ['btnNatural', 'btnNvFull'].forEach(id => { const b = document.getElementById(id); b.classList.toggle('active', SJ.NATURAL); b.setAttribute('aria-pressed', SJ.NATURAL ? 'true' : 'false'); });
      showToast(SJ.NATURAL ? L('🌊 자연 라이브뷰 — 햇빛과 물결 빛, 깊이감을 더해 보여줘요', '🌊 Natural live view — sunlight, rippling light and depth', '🌊 ナチュラルライブビュー — 光とゆらめき、奥行きを加えて表示')
                        : L('기본 화면으로 돌아왔어요', 'Back to the classic view', 'いつもの表示に戻しました'));
      updateAllDisplays();
    };
    document.getElementById('btnNatural').addEventListener('click', toggleNatural);
    document.getElementById('btnNvFull').addEventListener('click', toggleNatural);
    document.getElementById('btnFsFill').addEventListener('click', () => {
      SJ.FS_FILL = !SJ.FS_FILL;
      try { localStorage.setItem('aq_fsfill2', SJ.FS_FILL ? '1' : '0'); } catch (_) {}
      showToast(SJ.FS_FILL ? L('🖥️ 화면 가득 채우기 — 수조를 화면에 꽉 차게 키워요 (넘치는 부분은 잘려요)', '🖥️ Fill the screen — the tank is enlarged to cover the screen (what does not fit is cut off)', '🖥️ 画面いっぱい — 水槽を画面全体に広げます(はみ出す部分は切れます)')
                        : L('수조 전체가 보이게 돌아왔어요', 'Back to showing the whole tank', '水槽全体の表示に戻しました'));
      fsLayout(); updateAllDisplays();
    });
    document.getElementById('btnFullExit').addEventListener('click', () => setTankFull(false));
    // the browser left full screen: close the view — unless that exit is the one this page asked for itself
    // (leaving and coming straight back: the old exit is reported late and must not close the new view)
    document.addEventListener('fullscreenchange', () => {
      if (document.fullscreenElement) { state._fsOwnExit = false; return; }
      if (state._fsOwnExit) { state._fsOwnExit = false; return; }
      setTankFull(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !document.body.classList.contains('tank-full') || document.querySelector('#replaceConfirm, #keysHintPop, #startOverlay:not([hidden]), .modal-backdrop.open, .report-sheet:not([hidden]), .pa-sheet:not([hidden])')) return;
      if (state._multi || state.selectedUid || state.selectedFishId || document.body.classList.contains('care-panel')) return;
      e.stopImmediatePropagation();
      if (SJ.fsTab) fsClose(); else setTankFull(false);
    }, true);   // capture: decide before a popup's own Esc handler closes it
    document.getElementById('fsHud').addEventListener('click', (e) => {
      const tb = e.target.closest('[data-fs-tab]');
      if (tb) { fsOpen(tb.dataset.fsTab, { toggle: true }); return; }
      const a = e.target.closest('[data-fs-act]');
      if (!a) return;
      const k = a.dataset.fsAct;
      if (k === 'close') fsClose();
      else if (k === 'edit') {
        state._fsEdit = !state._fsEdit;
        if (state._fsEdit) document.body.classList.remove('fs-quiet');
        else {
          state.selectedUid = null; state.selectedFishId = null; state.selectedFishKey = null;
          state.zoom = 1; state.panX = 0; state.panY = 0;
          const zb = document.getElementById('stageZoomBadge'); if (zb) zb.textContent = t('zoomLabel')(1);
        }
        SJ.fsLayout?.();
        renderFsHud(); renderSelectionBar();
        showToast(state._fsEdit ? L('✏️ 전체화면 직접 편집 모드 — 돌·수초를 바로 드래그하거나 탭해 조절하세요', '✏️ Fullscreen direct edit ON — drag or tap items directly', '✏️ 全画面直接編集オン — 石・水草をそのままドラッグできます') : L('👁 감상 모드로 돌아왔어요', '👁 Back to Watch mode', '👁 鑑賞モードに戻しました'), 'ok');
      }
      else if (k === 'report') document.getElementById('btnReport').click();
      else if (k === 'time' || k === 'light') { if (SJ.fsTab !== 'care') fsOpen('care'); openCarePanel(k === 'time' ? 'timeBar' : 'lightBar'); }
      else if (k === 'info') { state._fsInfo = !fsInfoOpen(); renderFsHud(); }
      else if (k === 'detail') document.getElementById('btnTankInfo').click();
      else if (k === 'fast') document.getElementById('btnAutoSim').click();
      else if (k === 'pause') {
        if (state.autoSim || (state.realTime && !isTankEmpty())) {
          state._rtBack = false;   // paused: the live clock stays off too
          if (state.autoSim) state.autoSim = false;
          if (state.realTime) document.getElementById('btnRealTime').click(); else updateAllDisplays();
        } else document.getElementById('btnRealTime').click();
      }
    });

    // ---- 💡 light quick panel: on/off, brightness and timer right under the tank
    document.getElementById('lightStatusBadge').addEventListener('click', () => {
      if (document.body.classList.contains('in-shop')) {   // while setting up: jump to the light step instead
        openShop('layout', 'gear'); state.gearStep = 'light'; renderControlTab();
        requestAnimationFrame(() => scrollUnderPinned(document.querySelector('#tabContent .gear-steps')));
        return;
      }
      const lb = document.getElementById('lightBar');
      openCarePanel(lb && !lb.hidden ? null : 'lightBar');
    });
    document.getElementById('lightBar').addEventListener('click', (e) => {
      if (e.target.closest('[data-light-close]')) openCarePanel(null);
    });
    document.getElementById('lightModeSeg').addEventListener('click', (e) => {
      const m = e.target.closest('[data-light-mode]')?.dataset.lightMode; if (!m) return;
      state.lightForceOn = m === 'on'; state.nightMode = m === 'off'; state.lightChosen = true;
      recalcAndRenderAll(false);
      renderFsHud();   // fullscreen: the chip at the top went on saying the lights were on
      showToast(m === 'on' ? L('💡 조명을 직접 켰어요 · 점등 시간과 상관없이 켜져 있어요 (오래 켜 두면 이끼가 늘어요)', '💡 Lights on by hand · they stay on outside the timer (long hours grow algae)', '💡 手動で点灯 · 点灯時間に関係なく点いています（長時間はコケが増えます）')
        : m === 'off' ? L('🌙 조명을 직접 껐어요 · 다시 켤 때까지 꺼져 있어요', '🌙 Lights off by hand · they stay off until you change it', '🌙 手動で消灯 · 変えるまで消えています')
        : L(`⏰ 타이머로 돌아갔어요 · ${SJ.PHOTO_ON}:00에 켜지고 ${SJ.PHOTO_OFF}:00에 꺼져요`, `⏰ Back on the timer · on at ${SJ.PHOTO_ON}:00, off at ${SJ.PHOTO_OFF}:00`, `⏰ タイマーに戻しました · ${SJ.PHOTO_ON}:00点灯、${SJ.PHOTO_OFF}:00消灯`), 'ok');
    });
    document.getElementById('rngLightQuick').addEventListener('input', (e) => {
      state.lightBrightness = Number(e.target.value);
      state._pvVer = (state._pvVer || 0) + 1;
      calculateEcosystem(); updateAllDisplays(); renderFsHud();
    });
    // remember whether the wiring guide is unfolded (toggle events don't bubble, so listen in the capture phase)
    document.getElementById('tabContent').addEventListener('toggle', (e) => { if (e.target.classList?.contains('wiring-fold')) state.wiringOpen = e.target.open; }, true);
    document.getElementById('btnLightGear').addEventListener('click', () => {
      openCarePanel(null);
      state.gearStep = 'light';
      if (document.body.classList.contains('tank-full')) { fsOpen('gear'); renderControlTab(); }
      else { openShop('layout', 'gear'); renderControlTab(); }
    });

    document.getElementById('btnToggleGrid').addEventListener('click', (e) => {
      state.showGrid = !state.showGrid;
      e.target.classList.toggle('active', state.showGrid);
      updateAllDisplays();
    });

    document.getElementById('btnZoomIn').addEventListener('click', () => { state.zoom = Math.min(2.5, Number((state.zoom + 0.15).toFixed(2))); updateAllDisplays(); requestAnimationFrame(() => SJ.placeSelDock?.()); });
    document.getElementById('btnZoomOut').addEventListener('click', () => { state.zoom = Math.max(0.75, Number((state.zoom - 0.15).toFixed(2))); updateAllDisplays(); requestAnimationFrame(() => SJ.placeSelDock?.()); });
    document.getElementById('btnZoomReset').addEventListener('click', () => { state.zoom = 1.0; state.panX = state.panY = 0; updateAllDisplays(); requestAnimationFrame(() => SJ.placeSelDock?.()); });

    const canvas = document.getElementById('aquariumCanvas');
    const getCanvasXY = stageXY;
    // everything under a point, smallest first (the smallest is what a first tap picks)
    const itemsAt = (x, y) => {
      const hits = [];
      (state._itemBounds || []).forEach(bd => {
        const padX = Math.max(6, (20 - bd.w) / 2), padY = Math.max(6, (20 - bd.h) / 2);
        const q = toItemLocal(bd, x, y);
        if (q.x >= bd.x - padX && q.x <= bd.x + bd.w + padX && q.y >= bd.y - padY && q.y <= bd.y + bd.h + padY) hits.push({ uid: bd.uid, area: bd.w * bd.h, dr: bd.drifted ? 1 : 0 });
      });
      return hits.sort((a, b) => (a.dr - b.dr) || (a.area - b.area)).map(h => h.uid);   // a floating plant the current carried here comes after what was placed here
    };
    const findItemAt = (x, y) => itemsAt(x, y)[0] || null;

    const findFishAt = (x, y) => {
      let best = null;
      (state._fishHits || []).forEach(h => {
        const d = Math.hypot(x - h.x, y - h.y);
        if (d <= h.r && (!best || d < best.d)) best = { id: h.id, key: h.key, d };
      });
      findFishAt.key = best ? best.key : null;
      return best ? best.id : null;
    };

    const startDrag = (e, dragging) => {
      if (state.tankCollapsed) return;
      // a finger tap is followed by a made-up mouse press at the same spot: without this it would be handled twice (select, then step on / take out again)
      if (e.type === 'touchstart') state._touchTs = Date.now();
      else if (e.type === 'mousedown' && Date.now() - (state._touchTs || 0) < 800) return;
      const { x, y } = getCanvasXY(e);
      if (document.body.classList.contains('tank-full') && !state._fsEdit && !SJ.fsTab) {
        // watching: a tap on an animal shows who it is; a drag looks around the filled view. Nothing in the tank is moved
        const fid = findFishAt(x, y);
        state._fsPanDrag = { x, y, px: FS_PAN.x, py: FS_PAN.y, fid, key: fid ? findFishAt.key : null, moved: 0 };
        if (e.cancelable && e.touches) e.preventDefault();
        return;
      }
      if (state._multi) {
        state._tapCycle = null;
        const uid = findItemAt(x, y);
        if (!uid) return;
        const G = state.groupUids, was = G.includes(uid);
        if (!was) G.push(uid);
        state.selectedUid = uid;
        const tkGrp = get2DTankBounds({ width: canvas.offsetWidth, height: canvas.offsetHeight });
        state._grpDrag = {
          uid, was, x, y, moved: 0, pt: getNormalizedPointFromEvent(e),
          base: G.map(u => {
            const it = findPlacedItem(u); if (!it) return null;
            const origNx = it.nx, origNy = it.ny, origFall = it.fall;
            let nx = it.nx, ny = it.ny;
            const bd = (state._itemBounds || []).find(b => b.uid === u);
            if (bd && state.plantItems.includes(it)) {
              if (ATTACHED_PLANTS.has(it.id) && !it.fall) {
                nx = Math.max(0.06, Math.min(0.94, (bd.baseX - tkGrp.x) / tkGrp.w));
                ny = Math.max(0.10, Math.min(0.97, (bd.baseY - tkGrp.y) / tkGrp.h - 0.03));
              } else if (FLOAT_DRIFT.has(u)) {
                nx = Math.max(0.03, Math.min(0.97, (bd.baseX - tkGrp.x) / tkGrp.w));
              }
            }
            return { it, nx, ny, origNx, origNy, origFall };
          }).filter(Boolean)
        };
        if (e.cancelable && e.touches) e.preventDefault();
        renderSelectionBar();
        return;
      }
      // rotate knob of the current selection takes priority (skip side-mounted locked pieces)
      if (state.selectedUid) {
        const bd = (state._itemBounds || []).find(b => b.uid === state.selectedUid);
        if (bd && !bd.noRot) {
          const kp = selectionKnobPos(bd);
          const hitR = 16 / (state.zoom || 1);
          if (Math.hypot(x - kp.x, y - kp.y) <= hitR) {
            state.rotatingUid = bd.uid;
            state.draggingUid = null;
            state._rotPivot = { x: bd.pivotX, y: bd.pivotY, a0: Math.atan2(kp.x - bd.pivotX, -(kp.y - bd.pivotY)) - (bd.rot || 0) };
            if (e.cancelable) e.preventDefault();
            return;
          }
        }
      }
      const uid0 = findItemAt(x, y);
      // a fish under the finger wins (not when a drag has begun: a fish cannot be dragged, what lies behind it can), unless the tap is on the item that is already selected (so it can still be dragged)
      const fishId = (uid0 && (uid0 === state.selectedUid || dragging === true)) ? null : findFishAt(x, y);
      if (fishId) {
        state.selectedUid = null; state.draggingUid = null; state.selectedFishId = fishId; state.selectedFishKey = findFishAt.key;
        renderSelectionBar(); renderHomeStock(true);
        return;
      }
      let uid = uid0;
      // pressing where the selected thing lies keeps it (so it can be dragged) even when something smaller sits on top;
      // a tap there without moving it steps on to the next thing under the finger (see endDrag)
      state._tapCycle = null;
      if (state.selectedUid && !e.target?.closest?.('#selBar')) {
        const under = itemsAt(x, y);
        if (under.length > 1 && under.includes(state.selectedUid)) {
          uid = state.selectedUid;
          state._tapCycle = { uid, under, x, y, moved: 0 };
        }
      }
      if (state.selectedFishId) { state.selectedFishId = null; state.selectedFishKey = null; if (!uid) renderSelectionBar(); renderHomeStock(true); }
      if (uid !== state.selectedUid) {
        state.selectedUid = uid;
        renderSelectionBar();
        // first time something is picked where things overlap: say once how to reach what lies underneath
        if (uid && itemsAt(x, y).length > 1) {
          let seen = true;
          try { seen = !!localStorage.getItem('aq_hint_overlap'); if (!seen) localStorage.setItem('aq_hint_overlap', '1'); } catch (err) {}
          if (!seen) showToast(L('💡 겹친 곳은 한 번 더 탭하면 아래 것이 선택돼요 · ⧉ 로 앞뒤 순서를 바꿀 수 있어요', '💡 Tap again to pick what lies underneath · ⧉ changes front / back order', '💡 もう一度タップで下のものを選択 · ⧉ で前後の順番を変更'));
        }
      }
      state.draggingUid = uid;
      if (uid) {
        if (e.cancelable && e.touches) e.preventDefault();
        const pt = getNormalizedPointFromEvent(e);
        const q0 = getCanvasXY(e);
        const it = findPlacedItem(uid);
        let baseNx = it.nx, baseNy = it.ny, clearDrift = false;
        if (it && ATTACHED_PLANTS.has(it.id) && state.plantItems.includes(it)) {
          // defer mutating it.nx/it.ny until pointer actually drags >=3px so pure clicks never create phantom Undo/dirty state
          const bd = (state._itemBounds || []).find(b => b.uid === uid);
          const tk = get2DTankBounds({ width: canvas.offsetWidth, height: canvas.offsetHeight });
          if (bd) {
            baseNx = Math.max(0.06, Math.min(0.94, (bd.baseX - tk.x) / tk.w));
            baseNy = Math.max(0.10, Math.min(0.97, (bd.baseY - tk.y) / tk.h - 0.03));
          }
        }
        if (it && state.plantItems.includes(it) && FLOAT_DRIFT.has(uid)) {
          const bd = (state._itemBounds || []).find(b => b.uid === uid), tk = get2DTankBounds({ width: canvas.offsetWidth, height: canvas.offsetHeight });
          if (bd) baseNx = Math.max(0.03, Math.min(0.97, (bd.baseX - tk.x) / tk.w));
          clearDrift = true;
        }
        state._dragStart = { x: q0.x, y: q0.y, moved: false, clearDrift };
        state.dragOffset = { dx: baseNx - pt.nx, dy: baseNy - pt.ny };
      } else if ((!e.touches || e.touches.length === 1) && (state.zoom || 1) > 1.01) {
        const tPt = e.touches ? e.touches[0] : e;
        if (!tPt) return;
        const q = stageLocal(tPt);
        if (!Number.isFinite(q.x) || !Number.isFinite(q.y)) return;
        state._zoomPanDrag = { x: q.x, y: q.y, px: state.panX || 0, py: state.panY || 0 };
        canvas.style.cursor = 'grabbing';
        if (e.cancelable) e.preventDefault();
      }
    };

    const moveDrag = (e) => {
      if (state._zoomPanDrag) {
        if (e.cancelable) e.preventDefault();
        const tPt = e.touches ? e.touches[0] : e;
        if (!tPt) return;
        const q = stageLocal(tPt), g = state._zoomPanDrag;
        if (!Number.isFinite(q.x) || !Number.isFinite(q.y)) return;
        state.panX = g.px + (q.x - g.x);
        state.panY = g.py + (q.y - g.y);
        stagePan(canvas.offsetWidth, canvas.offsetHeight);
        return;
      }
      if (state._tapCycle) { const q = getCanvasXY(e), t = state._tapCycle; t.moved = Math.max(t.moved, Math.hypot(q.x - t.x, q.y - t.y)); }
      if (state._fsPanDrag) {
        if (e.cancelable) e.preventDefault();
        const g = state._fsPanDrag, { x, y } = getCanvasXY(e);
        g.moved = Math.max(g.moved, Math.hypot(x - g.x, y - g.y));
        if (g.moved < 5) return;
        const tk = get2DTankBounds({ width: canvas.offsetWidth, height: canvas.offsetHeight });
        if (tk.overX > 2) FS_PAN.x = Math.max(0, Math.min(1, g.px - (x - g.x) / tk.overX));
        if (tk.overY > 2) FS_PAN.y = Math.max(0, Math.min(1, g.py - (y - g.y) / tk.overY));
        if (tk.overX > 2 || tk.overY > 2) { fsPanPhase(); FS_PAN.hold = performance.now() + 6000; }   // (the whole-tank view has nothing to look around)
        return;
      }
      if (state._grpDrag) {
        if (e.cancelable) e.preventDefault();
        const g = state._grpDrag, q = getCanvasXY(e), pt = getNormalizedPointFromEvent(e);
        g.moved = Math.max(g.moved, Math.hypot(q.x - g.x, q.y - g.y));
        if (g.moved < 4) return;
        // one shift for all, stopped where the first member would leave the tank; surface-locked items stay at water surface
        const isSurfLock = (it) => !!(it && (FLOAT_IDS.has(it.id) || SJ.TOP_IDS?.has(it.id) || it.id === 'tt_cork' || PLANTS.find(p => p.id === it.id)?.zone === 'fl'));
        let dx = pt.nx - g.pt.nx, dy = pt.ny - g.pt.ny;
        g.base.forEach(b => {
          dx = Math.max(Math.min(0.01, b.nx) - b.nx, Math.min(Math.max(0.99, b.nx) - b.nx, dx));
          if (!isSurfLock(b.it)) dy = Math.max(Math.min(0.10, b.ny) - b.ny, Math.min(Math.max(0.97, b.ny) - b.ny, dy));
        });
        g.base.forEach(b => {
          b.it.nx = b.nx + dx;
          if (!isSurfLock(b.it)) b.it.ny = b.ny + dy;
          if (ATTACHED_PLANTS.has(b.it.id)) b.it.fall = true;
          FLOAT_DRIFT.delete(b.it.uid);
        });
        return;
      }
      if (state.rotatingUid) {
        if (e.cancelable) e.preventDefault();
        const it = findPlacedItem(state.rotatingUid);
        const pv = state._rotPivot;
        if (!it || !pv) return;
        const { x, y } = getCanvasXY(e);
        let deg = (Math.atan2(x - pv.x, -(y - pv.y)) - pv.a0) * 180 / Math.PI;
        deg = normDeg(deg);
        if (Math.abs(deg) <= 4) deg = 0;                // snap upright
        else if (Math.abs(deg % 45) <= 3 || Math.abs(deg % 45) >= 42) deg = Math.round(deg / 45) * 45;  // soft snap to 45°
        it.rot = deg;
        return;
      }
      if (!state.draggingUid) {
        if (!e.touches && e.target === canvas && !state.tankCollapsed) {
          const { x, y } = getCanvasXY(e);
          const selBd = state.selectedUid ? (state._itemBounds || []).find(b => b.uid === state.selectedUid) : null;
          let onKnob = false;
          if (selBd && !selBd.noRot) {
            const kp = selectionKnobPos(selBd);
            onKnob = Math.hypot(x - kp.x, y - kp.y) <= 16 / (state.zoom || 1);
          }
          const hitItem = !onKnob && findItemAt(x, y);
          canvas.style.cursor = onKnob ? 'grab' : (hitItem ? 'grab' : (findFishAt(x, y) ? 'pointer' : ((state.zoom || 1) > 1.01 ? 'grab' : '')));
        }
        return;
      }
      canvas.style.cursor = 'grabbing';
      if (e.cancelable) e.preventDefault();
      const ds = state._dragStart;
      if (ds && !ds.moved) {
        const q = getCanvasXY(e);
        if (Math.hypot(q.x - ds.x, q.y - ds.y) < 3) return;
        ds.moved = true;
        if (ds.clearDrift) FLOAT_DRIFT.delete(state.draggingUid);
      }
      const pt = getNormalizedPointFromEvent(e);
      const target = findPlacedItem(state.draggingUid);
      const off = state.dragOffset || { dx: 0, dy: 0 };
      if (target) {
        target.nx = Math.max(0.01, Math.min(0.99, pt.nx + off.dx));
        target.ny = Math.max(0.10, Math.min(0.97, pt.ny + off.dy));
        if (ATTACHED_PLANTS.has(target.id) && state.plantItems.includes(target)) target.fall = true;   // placed by hand: lands on the surface under it
      }
    };

    const endDrag = () => {
      if (state._zoomPanDrag) { state._zoomPanDrag = null; canvas.style.cursor = ''; requestAnimationFrame(() => SJ.placeSelDock?.()); return; }
      if (state._fsPanDrag) {
        const g = state._fsPanDrag;
        state._fsPanDrag = null;
        if (g.moved < 5) {   // a tap, not a drag: on an animal it shows who it is, elsewhere it puts the card away
          if (g.fid) { state.selectedUid = null; state.selectedFishId = g.fid; state.selectedFishKey = g.key; renderSelectionBar(); renderHomeStock(true); }
          else if (state.selectedFishId || state.selectedUid) { state.selectedFishId = null; state.selectedFishKey = null; state.selectedUid = null; renderSelectionBar(); renderHomeStock(true); }
        } else if (state._fsPad && state._fsPad.fill) FS_PAN.hold = performance.now() + 6000;
        return;
      }
      if (state._grpDrag) {
        const g = state._grpDrag; state._grpDrag = null;
        if (g.moved < 4) {
          if (g.was) {   // a tap on a member takes it out again
            state.groupUids = state.groupUids.filter(u => u !== g.uid);
            state.selectedUid = state.groupUids[state.groupUids.length - 1] || g.uid;
            if (!state.groupUids.length) endMultiSelect();
          }
        } else { g.base.forEach(b => { b.it.nx = Math.round(b.it.nx * 1000) / 1000; b.it.ny = Math.round(b.it.ny * 1000) / 1000; }); setTimeout(historyCheckpoint, 0); }
        renderSelectionBar();
        return;
      }
      const didMutate = !!(state.rotatingUid || (state.draggingUid && state._dragStart?.moved));
      state._dragStart = null;
      if (didMutate) setTimeout(historyCheckpoint, 0);
      if (state.rotatingUid) {
        state.rotatingUid = null;
        state._rotPivot = null;
        renderSelectionBar();
      }
      const cf = document.querySelector('.comp-fold');   // the composition advice follows the main subject
      if (state.draggingUid && didMutate && cf) { cf.outerHTML = renderCompHTML(); drawAllThumbnails(document.querySelector('.comp-fold')); }
      const tc = state._tapCycle;
      state._tapCycle = null;
      if (tc && state.draggingUid === tc.uid && state.selectedUid === tc.uid) {   // a tap on overlapping things: the next one under the finger
        if (tc.moved < 4) {
          state.selectedUid = tc.under[(tc.under.indexOf(tc.uid) + 1) % tc.under.length];
          renderSelectionBar();
        }
      }
      const wasDragging = !!state.draggingUid;
      state.draggingUid = null;
      canvas.style.cursor = '';
      if (wasDragging && didMutate) requestAnimationFrame(() => SJ.placeSelDock?.());
    };

    canvas.addEventListener('mousedown', startDrag);
    document.getElementById('selBar').addEventListener('click', handleSelectionBarClick);
    {
      const sb = document.getElementById('selBar');
      let hold = null;
      const stop = () => { if (hold) { clearTimeout(hold.t); clearInterval(hold.i); hold = null; } };
      sb.addEventListener('pointerdown', (e) => {
        const nb = e.target.closest('[data-sel-nudge]');
        if (!nb || (e.pointerType === 'mouse' && e.button !== 0)) return;
        e.preventDefault();
        stop();
        const [dx, dy] = nb.dataset.selNudge.split(',').map(Number), big = e.shiftKey;
        nudgeSelected(dx, dy, big);
        hold = { t: setTimeout(() => { if (hold) hold.i = setInterval(() => nudgeSelected(dx, dy, big), 70); }, 380) };
      });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => sb.addEventListener(n, stop));
      window.addEventListener('blur', stop);
      document.addEventListener('keydown', (e) => {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        const fsWatchArrow = document.body.classList.contains('tank-full') && !state._fsEdit && !SJ.fsTab;
        if (!d || e.ctrlKey || e.metaKey || e.altKey || fsWatchArrow || state.tankCollapsed || !state.selectedUid) return;
        const ae = document.activeElement;
        if (/^(INPUT|TEXTAREA|SELECT)$/.test(ae?.tagName || '') || ae?.isContentEditable) return;
        if (document.querySelector('#view3d, #replaceConfirm, .modal-backdrop.open, .report-sheet:not([hidden]), .pa-sheet:not([hidden]), #keysHintPop:not([hidden])')) return;
        if (nudgeSelected(d[0], d[1], e.shiftKey)) e.preventDefault();
      });
    }
    window.addEventListener('mousemove', moveDrag);
    window.addEventListener('mouseup', endDrag);
    // two fingers: pinch to zoom (75–250%) about the point between them and move the view; whatever the first finger had begun (a drag, a turn) is put back
    let pinch = null;
    // on the page a finger on the tank may be the start of a scroll: nothing is picked or moved until it lifts (a tap) or goes sideways (a drag).
    // up and down moves the page, unless it starts on the thing already picked
    let tapWait = null;
    const mayScroll = (e) => {
      if (e.touches.length !== 1 || document.body.classList.contains('tank-full') || state._multi || state.tankCollapsed || (state.zoom || 1) > 1.01) return false;
      if (!state.selectedUid) return true;
      const { x, y } = getCanvasXY(e), bd = (state._itemBounds || []).find(b => b.uid === state.selectedUid);
      if (bd && !bd.noRot) { const kp = selectionKnobPos(bd); if (Math.hypot(x - kp.x, y - kp.y) <= 16) return false; }
      return !itemsAt(x, y).includes(state.selectedUid);
    };
    const noteDragStart = (e) => {   // where a one-finger drag or turn began, for a second finger to put it back
      const u = e.touches.length === 1 && (state.draggingUid || state.rotatingUid), it = u && findPlacedItem(u);
      state._pinchStart = it ? { it, nx: it.nx, ny: it.ny, rot: it.rot, fall: it.fall } : null;
    };
    const touchDown = (e) => {
      tapWait = null; state._pinchStart = null;
      if (mayScroll(e)) { state._touchTs = Date.now(); tapWait = { e, x: e.touches[0].clientX, y: e.touches[0].clientY }; return; }
      startDrag(e); noteDragStart(e);
    };
    const touchMove = (e) => {
      if (!tapWait) { moveDrag(e); return; }
      const w = tapWait, q = e.touches[0], dx = Math.abs(q.clientX - w.x), dy = Math.abs(q.clientY - w.y);
      if (Math.hypot(dx, dy) < 6) return;
      tapWait = null;
      if (dy >= dx) {
        const p0 = getCanvasXY(w.e);
        let seen = true;
        if (state.view === 'shop' && state.mainTab === 'layout' && findItemAt(p0.x, p0.y)) { try { seen = !!localStorage.getItem('aq_hint_updown'); if (!seen) localStorage.setItem('aq_hint_updown', '1'); } catch (_) {} }
        if (!seen) showToast(L('💡 위아래로 옮기려면 먼저 한 번 눌러 고른 뒤 끌어 주세요', '💡 To move something up or down, tap it first, then drag', '💡 上下に動かすには、一度タップして選んでからドラッグしてください'));
        return;
      }
      startDrag(w.e, true); noteDragStart(w.e); moveDrag(e);
    };
    const touchUp = (e) => {
      if (tapWait) { const w = tapWait; tapWait = null; startDrag(w.e); if (state.draggingUid && e.cancelable) e.preventDefault(); }
      endDrag();
    };
    const pinchOff = () => document.body.classList.contains('tank-full') && !state._fsEdit && !SJ.fsTab;   // (the filled watching view looks around on its own)
    // (listened for on the whole page: the first finger may already have picked something, and the card that opens above the tank moves it from under the fingers)
    const overTank = (e) => [...e.touches].some(q => q.target === canvas);
    document.addEventListener('touchstart', (e) => {
      if (e.touches.length < 2 || state.tankCollapsed || pinchOff() || (!pinch && !overTank(e))) return;
      if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation();
      if (pinch) return;   // a third finger
      tapWait = null;
      const s0 = state._pinchStart; state._pinchStart = null; state._dragStart = null;
      if (s0 && s0.it) { s0.it.nx = s0.nx; s0.it.ny = s0.ny; s0.it.rot = s0.rot; if (s0.fall === undefined) delete s0.it.fall; else s0.it.fall = s0.fall; }
      if (state._grpDrag) state._grpDrag.base.forEach(b => { b.it.nx = b.origNx ?? b.nx; b.it.ny = b.origNy ?? b.ny; if (b.origFall === undefined) delete b.it.fall; else b.it.fall = b.origFall; });
      const sb0 = state._selBefore; state._selBefore = null;   // what the first finger picked is let go again (it was the start of a pinch, not a tap)
      const prevGrp = Array.isArray(sb0?.g) ? sb0.g : null;
      const grpChanged = prevGrp && JSON.stringify(prevGrp) !== JSON.stringify(state.groupUids || []);
      if (sb0 && (sb0.u !== state.selectedUid || sb0.f !== state.selectedFishId || grpChanged)) {
        state.selectedUid = sb0.u; state.selectedFishId = sb0.f; state.selectedFishKey = sb0.k;
        if (prevGrp) state.groupUids = [...prevGrp];
        renderSelectionBar(); renderHomeStock(true);
      }
      state.draggingUid = null; state.rotatingUid = null; state._rotPivot = null; state._grpDrag = null; state._tapCycle = null; state._fsPanDrag = null; state._zoomPanDrag = null;
      const a = stageLocal(e.touches[0]), b = stageLocal(e.touches[1]), W = canvas.offsetWidth, H = canvas.offsetHeight, z = state.zoom || 1, pn = stagePan(W, H), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      pinch = { d0: Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)), z0: z, wx: (mx - W / 2 - pn.x) / z + W / 2, wy: (my - H / 2 - pn.y) / z + H / 2 };
    }, { passive: false, capture: true });
    document.addEventListener('touchmove', (e) => {
      if (!pinch) return;
      if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation();
      if (e.touches.length < 2) return;
      const a = stageLocal(e.touches[0]), b = stageLocal(e.touches[1]), W = canvas.offsetWidth, H = canvas.offsetHeight, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      state.zoom = Math.round(Math.max(0.75, Math.min(2.5, pinch.z0 * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d0)) * 100) / 100;
      state.panX = mx - W / 2 - (pinch.wx - W / 2) * state.zoom; state.panY = my - H / 2 - (pinch.wy - H / 2) * state.zoom; stagePan(W, H);
      const zb = document.getElementById('stageZoomBadge'); if (zb) zb.textContent = t('zoomLabel')(state.zoom);
    }, { passive: false, capture: true });
    document.addEventListener('touchend', (e) => { if (pinch && e.touches.length < 2) { pinch = null; updateAllDisplays(); SJ.placeSelDock?.(); } }, true);
    document.addEventListener('touchcancel', () => { if (pinch) { pinch = null; updateAllDisplays(); SJ.placeSelDock?.(); } }, true);
    canvas.addEventListener('touchstart', (e) => { if (e.touches.length === 1) state._selBefore = { u: state.selectedUid, f: state.selectedFishId, k: state.selectedFishKey, g: [...(state.groupUids || [])] }; }, { passive: true });
    canvas.addEventListener('touchstart', touchDown, { passive: false });
    canvas.addEventListener('touchmove', touchMove, { passive: false });
    canvas.addEventListener('touchend', touchUp);
    canvas.addEventListener('touchcancel', () => { tapWait = null; endDrag(); });
    canvas.addEventListener('touchend', () => { state._touchTs = Date.now(); });
    canvas.addEventListener('wheel', (e) => {
      if (pinchOff()) return;
      const turn = SJ.wheelTurn(e);
      if (!turn) return;   // a sideways swipe is not a zoom
      e.preventDefault();
      // about the pointer: the spot under it stays put
      const W = canvas.offsetWidth, H = canvas.offsetHeight, q = stageLocal(e), z0 = state.zoom || 1, pn = stagePan(W, H), wx = (q.x - W / 2 - pn.x) / z0 + W / 2, wy = (q.y - H / 2 - pn.y) / z0 + H / 2;
      state.zoom = Math.max(0.75, Math.min(2.5, Number((z0 - turn * 0.1).toFixed(4))));
      state.panX = q.x - W / 2 - (wx - W / 2) * state.zoom; state.panY = q.y - H / 2 - (wy - H / 2) * state.zoom; stagePan(W, H);
      const zb = document.getElementById('stageZoomBadge'); if (zb) zb.textContent = t('zoomLabel')(state.zoom);
      const zr = document.getElementById('btnZoomReset'); if (zr) zr.textContent = `${Math.round(state.zoom * 100)}%`;
      requestAnimationFrame(() => SJ.placeSelDock?.());
    }, { passive: false });

    document.querySelector('.header-actions')?.addEventListener('click', (e) => {
      if (document.body.classList.contains('hdr-open') && e.target.closest('button')) {
        document.body.classList.remove('hdr-open'); window.__syncCompact?.();
      }
    });
    document.getElementById('btnBackupOut').addEventListener('click', () => { exportBackup(); });
    document.getElementById('btnBackupIn').addEventListener('click', () => { const f = document.getElementById('backupFile'); f.value = ''; f.click(); });
    document.getElementById('lnkBackupOut').addEventListener('click', () => document.getElementById('btnBackupOut').click());
    document.getElementById('lnkBackupIn').addEventListener('click', () => document.getElementById('btnBackupIn').click());
    document.getElementById('backupFile').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      if (f.size > 10 * 1024 * 1024) {
        showToast(L('⚠️ 백업 파일이 10MB를 초과해요', '⚠️ Backup file exceeds the 10 MB limit', '⚠️ バックアップファイルが10MBを超えています'), 'warn');
        return;
      }
      f.text().then((txt) => {
        let parsed = null;
        try { parsed = JSON.parse(String(txt || '')); } catch (_) {}
        if (!parsed || typeof parsed !== 'object' || parsed.app !== 'sujoda' || !SJ.backupDataOk?.(parsed.data)) {
          importBackupText(txt);
          return;
        }
        const hasExisting = (!isTankEmpty() && !isExampleTank()) || (SJ.slotsLoad?.().slots?.length || 0) > 0;
        if (hasExisting && typeof confirmReplace === 'function') {
          confirmReplace('backup', () => importBackupText(txt));
          return;
        }
        importBackupText(txt);
      }).catch(() => importBackupText(''));
      document.body.classList.remove('hdr-open'); window.__syncCompact?.();
    });
    document.getElementById('btnSaveLocal').addEventListener('click', () => {
      if (saveSetupNow()) {
        let activeName = '';
        if (typeof SJ.slotsLoad === 'function' && typeof SJ.saveToSlot === 'function') {
          const st = SJ.slotsLoad();
          const hit = st.slots.find(s => s.id === st.activeId);
          if (hit) { SJ.saveToSlot(hit.name, hit.id); activeName = hit.name; }
        }
        showToast(activeName
          ? L(`💾 저장 완료 · "${activeName}" 슬롯도 함께 갱신했어요`, `💾 Saved · "${activeName}" slot updated too`, `💾 保存完了・「${activeName}」スロットも更新しました`)
          : t('toastSaved'), 'ok');
        window.sjTrack?.('tank_save');
      }
    });
    // auto-save: on/off per browser; while on, changes are written to the same slot as 💾 Save
    document.getElementById('btnAutoSave').addEventListener('click', () => {
      if (autoSaveOn()) {
        setAutoSave(false);
        showToast(L('⟳ 자동 저장을 껐어요. 마지막으로 저장된 세팅은 그대로 남아요', '⟳ Auto-save is off. Your last saved setup stays as it is', '⟳ 自動保存をオフにしました。最後に保存したセットはそのまま残ります'));
      } else {
        document.getElementById('autoSaveBody').innerHTML = autoSaveNotesHTML();
        document.getElementById('autoSaveModal').classList.add('open');
      }
    });
    document.querySelectorAll('[data-lang-pick]').forEach(b => b.addEventListener('click', () => {
      const sel = document.getElementById('selLang');
      if (sel.value === b.dataset.langPick) return;
      sel.value = b.dataset.langPick;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }));
    document.getElementById('btnTheme').addEventListener('click', () => setTheme(currentTheme() === 'light' ? 'dark' : 'light', true));
    // phones: save / load sit behind ☰, care and view tools behind "시뮬레이션" (the tools choice is remembered)
    if (FIRST_LOOK) document.body.classList.add('autosave-only');
    if (COMPACT_HOME) {
      document.body.classList.add('compact');
      try { if (localStorage.getItem('aq_tools_open') === '1') document.body.classList.add('tools-open'); } catch (err) {}
      try { if (localStorage.getItem('aq_stock_open') === '1') document.body.classList.add('stock-open'); } catch (err) {}
    }
    const syncCompact = () => {
      placeReport();
      const h = document.body.classList.contains('hdr-open'), o = document.body.classList.contains('tools-open');
      const bh = document.getElementById('btnHdrMenu'), bt = document.getElementById('btnMoreTools');
      bh.innerHTML = h ? '✕' : ic('menu'); bh.setAttribute('aria-expanded', h); bh.title = FIRST_LOOK ? L('메뉴 · 백업 · 초기화 · 도감', 'Menu · Backup · Reset · Guides', 'メニュー・バックアップ・リセット・図鑑') : L('내 어항 · 저장 · 백업 · 초기화', 'My Tanks · Save · Backup · Reset', 'マイ水槽・保存・バックアップ・リセット'); bh.setAttribute('aria-label', bh.title);
      bt.innerHTML = `🧪 <span class="mt-txt">${L('시뮬레이션', 'Simulate', 'シミュ')} </span>${o ? '▴' : '▾'}`; bt.setAttribute('aria-label', L('시뮬레이션', 'Simulate', 'シミュレーション')); bt.setAttribute('aria-expanded', o); bt.title = L('먹이 · 환수 · 시간 · 보기 도구', 'Feed · water change · time · view tools', '餌・換水・時間・表示ツール');
    };
    // phones, tools folded: the health badge stands in the row under the tank instead of taking a line of its own
    const phoneMq = COMPACT_HOME && window.matchMedia ? window.matchMedia('(max-width: 640px)') : null;
    const placeReport = () => {
      const rb = document.getElementById('btnReport'), up = !!phoneMq && phoneMq.matches && !document.body.classList.contains('tools-open'), to = up ? document.getElementById('btnFullTank') : document.getElementById('btnTankInfo');
      if (to && to.parentNode && rb.nextElementSibling !== to) to.parentNode.insertBefore(rb, to);
    };
    if (phoneMq && phoneMq.addEventListener) phoneMq.addEventListener('change', placeReport);
    window.__syncCompact = syncCompact;
    // phones: undo / redo / collapse move into the row under the tank, photo joins the folded tools; a wide window gets them back above the tank
    if (COMPACT_HOME && window.matchMedia) {
      const mq = window.matchMedia('(max-width: 640px)');
      const place = () => {
        const vt = document.querySelector('.view-tools'), ht = document.querySelector('.head-tools'), g = (id) => document.getElementById(id);
        const keep = ['btnUndo', 'btnRedo', 'btnCollapseTank'].map(g), photo = g('btnPhoto');
        if (mq.matches) {
          keep.forEach(el => { el.classList.add('vt-btn', 'vt-keep'); vt.insertBefore(el, vt.querySelector('.canvas-hint')); });
          photo.classList.add('vt-btn'); vt.insertBefore(photo, g('btnFullTank'));
        } else {
          [g('btnUndo'), g('btnRedo'), photo, g('btnCollapseTank')].forEach(el => { el.classList.remove('vt-btn', 'vt-keep'); ht.appendChild(el); });
        }
      };
      place(); (mq.addEventListener ? mq.addEventListener('change', place) : mq.addListener(place));
    }
    document.getElementById('btnHdrMenu').addEventListener('click', () => { document.body.classList.toggle('hdr-open'); syncCompact(); });
    document.getElementById('btnMoreTools').addEventListener('click', () => {
      const o = document.body.classList.toggle('tools-open');
      try { localStorage.setItem('aq_tools_open', o ? '1' : '0'); } catch (err) {}
      syncCompact(); window.dispatchEvent(new Event('resize'));
      if (o && toolsLoose()) revealCare(document.querySelector('.tank-actions'));   // opened from further down the page: bring the tools into view
    });
    const stageEl = document.querySelector('.canvas-shell');   // the row of buttons is pinned right under the tank, whatever its height
    if (stageEl && window.ResizeObserver) new ResizeObserver(() => { if (stageEl.offsetHeight) document.documentElement.style.setProperty('--stage-h', stageEl.offsetHeight + 'px'); }).observe(stageEl);
    syncCompact();
    try {   // follow the device while the user has not picked a theme
      matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
        let saved = null; try { saved = localStorage.getItem('aq_theme'); } catch (_) {}
        if (saved !== 'light' && saved !== 'dark') setTheme(e.matches ? 'light' : 'dark', false);
      });
    } catch (_) {}
    document.getElementById('btnAutoSaveCancel').addEventListener('click', () => document.getElementById('autoSaveModal').classList.remove('open'));
    document.getElementById('btnAutoSaveOn').addEventListener('click', () => {
      document.getElementById('autoSaveModal').classList.remove('open');
      setAutoSave(true);
      saveSetupNow();
      showToast(L('⟳ 자동 저장을 켰어요. 바꿀 때마다 이 브라우저에 저장돼요', '⟳ Auto-save is on. Changes are saved in this browser as you go', '⟳ 自動保存をオンにしました。変更するたびにこのブラウザに保存されます'), 'ok');
    });
    setInterval(autoSaveTick, 4000);
    window.addEventListener('pagehide', autoSaveTick);
    document.addEventListener('visibilitychange', () => { if (document.hidden) autoSaveTick(); else if (autoSaveOn()) takeOtherTab(); });
    window.addEventListener('storage', (e) => { if (e.key === SAVE_KEY && autoSaveOn()) takeOtherTab(); });
    // a new release went live while this page stayed open: say so and offer a reload (never reload by itself)
    (function () {
      let last = 0, shown = false;
      const show = (v) => {
        const num = (x) => +((/r(\d+)$/.exec(x || '') || [])[1] || 0);
        if (shown || num(v) <= num(window.APP_VERSION)) return; shown = true;   // only a newer one
        const bar = document.createElement('div'); bar.id = 'updateBar'; bar.setAttribute('role', 'status');
        bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:14px;margin:0 auto;width:fit-content;z-index:9000;display:flex;align-items:center;gap:10px;max-width:min(560px, calc(100vw - 24px));box-sizing:border-box;word-break:keep-all;padding:10px 12px;border-radius:14px;background:#0f172a;color:#f8fafc;font-size:14px;line-height:1.35;box-shadow:0 8px 24px rgba(0,0,0,.35)';
        const t = document.createElement('span'); t.textContent = L('🔄 새 버전이 나왔어요 (수조는 자동 저장돼 있어요)', '🔄 A new version is out (your tank is auto-saved)', '🔄 新しいバージョンが出ました（水槽は自動保存済み）');
        const go = document.createElement('button'); go.type = 'button'; go.id = 'updateReload'; go.textContent = L('새로고침', 'Reload', '再読み込み');
        go.style.cssText = 'flex:none;border:0;border-radius:10px;padding:8px 12px;background:#22c55e;color:#052e16;font-weight:700;font-size:14px;cursor:pointer';
        go.addEventListener('click', () => { try { autoSaveTick(); } catch (_) {} location.reload(); });
        const x = document.createElement('button'); x.type = 'button'; x.id = 'updateLater'; x.textContent = '✕'; x.setAttribute('aria-label', L('나중에', 'Later', 'あとで'));
        x.style.cssText = 'flex:none;border:0;background:transparent;color:#cbd5e1;font-size:16px;cursor:pointer;padding:6px';
        x.addEventListener('click', () => bar.remove());
        bar.append(t, go, x); document.body.appendChild(bar);
      };
      const check = () => {
        if (shown || !/^https?:$/.test(location.protocol) || Date.now() - last < 120000) return; last = Date.now();
        fetch('/version.json?t=' + last, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { if (j && typeof j.v === 'string') show(j.v); }).catch(() => {});
      };
      window.__updShow = show; window.__updCheck = () => { last = 0; check(); };
      setInterval(check, 600000);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
      setTimeout(check, 30000);
    })();

    document.getElementById('btnLoadLocal').addEventListener('click', () => {
      try {
        const raw = localStorage.getItem('aquarium_sim_save_v2');
        if (!raw) { showToast(t('toastNoSave')); return; }
        const prev = JSON.parse(JSON.stringify(setupData()));
        const prevActiveId = SJ.slotsLoad?.().activeId || null;
        const loaded = JSON.parse(raw);
        if (loaded && typeof loaded === 'object') delete loaded.lang;
        SJ.detachActiveSlot?.();
        applySavedData(loaded);
        evSnap(); state._wasEmpty = false;
        state.pellets = []; state._poops = [];
        recalcAndRenderAll(true);
        renderLogs();
        showToast(t('toastLoaded'), 'ok', {
          label: L('되돌리기', 'Undo', '元に戻す'),
          fn: () => {
            delete prev.lang;
            applySavedData(prev);
            if (prevActiveId && SJ.slotsLoad && SJ.slotsSave) {
              const st = SJ.slotsLoad();
              if (st.slots.some(x => x.id === prevActiveId)) { st.activeId = prevActiveId; SJ.slotsSave(st); SJ.setCareSlot?.(prevActiveId); }
            }
            evSnap(); state._wasEmpty = false; state.pellets = []; state._poops = [];
            recalcAndRenderAll(true);
            renderLogs();
            showToast(L('↩ 불러오기 전 어항으로 되돌렸어요', '↩ Restored tank before loading', '↩ 読み込み前の水槽に戻しました'), 'ok');
          }
        });
      } catch (_) {}
    });


    document.addEventListener('click', (e) => {
      if (!e.target.closest('[data-summary-open]')) return;
      document.getElementById('tankInfoModal')?.classList.remove('open');
      const pre = document.getElementById('summaryPre');
      if (pre) pre.textContent = buildSummaryText();
      document.getElementById('summaryModal')?.classList.add('open');
    });
    document.getElementById('btnCloseSummaryModal').addEventListener('click', () => {
      document.getElementById('summaryModal').classList.remove('open');
    });

    document.getElementById('btnCopySummary').addEventListener('click', () => {
      const txt = document.getElementById('summaryPre')?.textContent || '';
      const fallback = () => {
        const ta = document.createElement('textarea');
        ta.value = txt; ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(ta); ta.select();
        let ok = false; try { ok = document.execCommand('copy'); } catch (_) {}
        document.body.removeChild(ta);
        showToast(ok ? t('toastCopied') : L('복사에 실패했어요', 'Copy failed', 'コピーに失敗しました'), ok ? 'ok' : 'warn');
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(() => showToast(t('toastCopied'), 'ok')).catch(fallback);
      } else {
        fallback();
      }
    });

    document.getElementById('btnResetTank').addEventListener('click', () => {
      const doReset = () => {
        const RESET_KEYS = ['setupId', 'hardscapeItems', 'plantCounts', 'plantItems', 'stockCounts', 'fishAge', 'fishSex', 'fishBorn', 'fishSick', 'fishPreg', 'treatUntil', 'events', 'ammonia', 'nitrite', 'nitrate', 'algaeLevel', 'detritus', 'filterClog', 'chemHistory', 'cycleMaturity', 'simDay', 'simHour',
          'tankPresetId', 'tankGroup', 'customW', 'customD', 'customH', 'substrateId', 'substrateDepthCm', 'substrateSlopeCm', 'substrateShape', 'substrateShapeCm', 'selectedFilterIds', 'filterPositions', 'heaterId', 'coolerId', 'lightId',
          'lightBrightness', 'lightSpots', 'airStone', 'co2Mode', 'co2Bps', 'airPumpId', 'baskLampId', 'waterLevel', 'roomTemp', 'liquidFert', 'nightMode', 'lightForceOn', 'lightChosen', 'zoom', 'wavePumpId', 'wavePump'];
        const snap = JSON.parse(JSON.stringify(Object.fromEntries(RESET_KEYS.map(k => [k, state[k]]))));
        const prevActiveId = SJ.slotsLoad?.().activeId || null;
        SJ.detachActiveSlot?.();
        setEmptyTank();
        startDismissed = false;
        syncWiringAuto();
        renderSelectionBar();
        recalcAndRenderAll(true);
        addLog(t('toastReset'), 'toastReset');
        showToast(t('toastReset'), '', {
          label: L('되돌리기', 'Undo', '元に戻す'),
          fn: () => {
            Object.assign(state, snap);
            if (prevActiveId && typeof SJ.slotsLoad === 'function' && typeof SJ.slotsSave === 'function') {
              const st = SJ.slotsLoad();
              if (st.slots.some(s => s.id === prevActiveId)) { st.activeId = prevActiveId; SJ.slotsSave(st); SJ.setCareSlot?.(prevActiveId); }
            }
            evSnap(); state._wasEmpty = false;   // an undone reset is the same tank, not a new set-up (keeps its day and record)
            state.pellets = []; state._poops = [];
            recalcAndRenderAll(true);
            renderSelectionBar();
            showToast(L('↩ 초기화 전 상태로 되돌렸습니다', '↩ Tank restored', '↩ リセット前に戻しました'), 'ok');
          }
        });
      };
      if (!isTankEmpty() && typeof confirmReplace === 'function') confirmReplace('reset', doReset);
      else doReset();
    });

    window.addEventListener('resize', () => {
      drawFlowBlueprintDiagram();
    });
  }

  // =========================================================================
  // 13. MAIN ANIMATION LOOP & BOOTSTRAP
  // =========================================================================
  let lastTime = 0;
  // battery / slow phones: no drawing while the tank is out of sight (folded, scrolled away), and 30 frames a second
  // on a phone that can't draw a frame in time — fish move by elapsed time, so they swim at the same speed either way
  SJ.FRAME_DT = 1;   // elapsed time of the frame being drawn, in 60 fps frames (drawing-side smoothing uses it)
  const FC = { seen: true, cap: false, flips: 0, ema: 0, n: 0, last: 0, held: false, off: 0, drawn: 0 };
  window.__FC = FC;
  try {
    const cv0 = document.getElementById('aquariumCanvas');
    if (cv0 && 'IntersectionObserver' in window) new IntersectionObserver((es) => { FC.seen = es[es.length - 1].isIntersecting; }, { rootMargin: '60px' }).observe(cv0);
  } catch (_) {}
  document.addEventListener('pointerdown', () => { FC.held = true; }, { passive: true, capture: true });   // dragging something: every frame, so it follows the finger
  const fcUp = () => { FC.held = false; };
  document.addEventListener('pointerup', fcUp, { passive: true, capture: true }); document.addEventListener('pointercancel', fcUp, { passive: true, capture: true });
  function fcTick(ms) {
    FC.ema = FC.n++ ? FC.ema * 0.95 + ms * 0.05 : ms;
    if (FC.n < 90 || FC.flips >= 2) return;   // decide on a steady average, and never flip back and forth
    if (!FC.cap && FC.ema > 13) { FC.cap = true; FC.n = 0; FC.flips++; }
    else if (FC.cap && FC.ema < 5) { FC.cap = false; FC.n = 0; FC.flips++; }
  }
  // The time above is only our own share: a phone's graphics can fall behind while it looks small. So the frames that really come are
  // watched too, and the picture is made lighter a step at a time: 1 fewer dots, 2 thirty frames a second, 3 fewer still and simpler light.
  // Full screen is judged apart from the page, and nothing is judged while pictures load or something covers the tank.
  // after a good while without trouble one step is given back, a few times at most: a passing slow spell does not blur the tank for good
  const LV = { page: 0, full: 0 }, lvGood = { page: 0, full: 0 }, lvTry = { page: 0, full: 0 }; let lvD = [], lvWait = 0, lvMode = 'page';
  const lvHold = (ms) => { lvD = []; lvWait = Math.max(lvWait, performance.now() + ms); };
  function lvTick(gap, now) {
    const mode = document.body.classList.contains('tank-full') ? 'full' : 'page';
    if (mode !== lvMode) { lvMode = mode; lvHold(1500); }
    SJ.FRAME_LV = LV[mode];
    if (now < lvWait || SJ.realImgsPending?.()) { lvD = []; return; }
    if (!(gap > 0 && gap < 400)) return;
    lvD.push(gap); if (lvD.length < 45) return;
    const mid = lvD.slice().sort((a, b) => a - b)[22]; lvD = [];
    if (LV[mode] < 3 && mid > (LV[mode] >= 2 ? 45 : 23)) { LV[mode]++; SJ.FRAME_LV = LV[mode]; lvGood[mode] = 0; lvHold(1200); return; }
    if (LV[mode] && lvTry[mode] < 5 && mid < (LV[mode] >= 2 ? 37 : 19)) {
      lvGood[mode] += mid * 45;
      if (lvGood[mode] > 12000 * (1 + lvTry[mode])) { LV[mode]--; lvTry[mode]++; SJ.FRAME_LV = LV[mode]; lvGood[mode] = 0; lvHold(1200); }
    }
  }
  let autoSimAccum = 0;

  function mainLoop(now) {
    if (!lastTime) lastTime = now;
    const dt = Math.min(3, (now - lastTime) / 16.67);
    lastTime = now;

    if (!mainLoop._rt || now - mainLoop._rt > 15000) { mainLoop._rt = now; try { realTimeTick(); } catch (_) {} }
    if (state.autoSim) {
      autoSimAccum += now - (now - dt * 16.67);
      if (autoSimAccum >= 1200) {
        autoSimAccum = 0;
        advanceSimulationHours(1);
      }
    }

    // schedule first so a single bad frame can never stop the animation
    requestAnimationFrame(mainLoop);
    // 3D view open: the fish keep swimming (whether or not the 2D tank is in view), but the 2D picture is not drawn under it
    if (SJ._view3dOn) {
      const edt = FC.last ? Math.min(3, (now - FC.last) / 16.67) : dt;
      FC.last = now; SJ.FRAME_DT = edt;
      try { updateEntities(edt); } catch (_) {}
      return;
    }
    if (!FC.seen || state.tankCollapsed) { FC.off++; return; }   // folded: the canvas shrinks to nothing, which still counts as 'in view'   // nothing to see: the simulation above still runs, the drawing waits
    const covered = !!document.querySelector('.modal-backdrop.open, .intro:not(.out):not([hidden])');
    if (covered) { lvHold(600); if (FC.last && now - FC.last < 150) return; }   // a window lies over the tank: a slow stir behind it is enough
    if ((FC.cap || SJ.FRAME_LV >= 2) && !FC.held && FC.last && now - FC.last < 28) return;
    if (!covered) lvTick(FC.last ? now - FC.last : 0, now);
    const edt = FC.last ? Math.min(3, (now - FC.last) / 16.67) : dt;
    FC.last = now; FC.drawn++; SJ.FRAME_DT = edt; SJ.FRAME_NO = FC.drawn;
    try {
      const e0 = performance.now();
      updateEntities(edt);
      syncHeldPoops();
      const f0 = performance.now();
      drawAquarium2DScene();
      const f1 = performance.now();
      if (SJ.NATURAL) nvQualityTick(f1 - f0);
      fcTick(f1 - e0);
    } catch (err) {
      if (!mainLoop._warned) { mainLoop._warned = true; console.warn('frame skipped:', err); const m = String(err && err.stack || '').match(/:(\d+):(\d+)/); window.__sjErr && window.__sjErr('frame', err && err.message, '', m ? +m[1] : 0, m ? +m[2] : 0); }
    }
  }

  // Google AdSense: only on a real http(s) site with a configured publisher ID
  function initAds() {
    const client = String(window.ADSENSE_CLIENT || '');
    const slots = window.ADSENSE_SLOTS || {};
    if (!/^ca-pub-\d{10,}$/.test(client) || !/^https?:$/.test(location.protocol)) return;
    if (!document.querySelector('script[src*="adsbygoogle.js"]')) {
      const sc = document.createElement('script');
      sc.async = true;
      sc.crossOrigin = 'anonymous';
      sc.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
      document.head.appendChild(sc);
    }
    document.querySelectorAll('.ad-slot[data-ad-key]').forEach(box => {
      const slot = String(slots[box.dataset.adKey] || '');
      if (!/^\d{6,}$/.test(slot)) return;
      box.hidden = false;
      box.innerHTML = `<ins class="adsbygoogle" style="display:block" data-ad-client="${client}" data-ad-slot="${slot}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (_) {}
    });
  }

  // keep the most recently opened modal above any other open one + move/trap/restore keyboard focus
  const FOCUSABLE_SEL = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const getModalFocusables = (bd) => Array.from(bd.querySelectorAll?.(FOCUSABLE_SEL) || []).filter(el => !el.hidden && el.offsetParent !== null);
  new MutationObserver(muts => {
    let handedOffFocus = null;
    muts.forEach(m => {
      const el = m.target;
      if (!el.classList || !el.classList.contains('modal-backdrop')) return;
      const wasOpen = (m.oldValue || '').split(' ').includes('open');
      if (wasOpen && !el.classList.contains('open') && el._prevFocus) handedOffFocus = el._prevFocus;
    });
    muts.forEach(m => {
      const el = m.target;
      if (!el.classList || !el.classList.contains('modal-backdrop')) return;
      const wasOpen = (m.oldValue || '').split(' ').includes('open');
      const isOpen = el.classList.contains('open');
      if (isOpen && !wasOpen) {
        document.querySelectorAll('.modal-backdrop.on-top').forEach(x => x.classList.remove('on-top'));
        el.classList.add('on-top');
        const active = document.activeElement;
        const activeInClosedModal = active && active.closest?.('.modal-backdrop:not(.open)');
        el._prevFocus = (activeInClosedModal && handedOffFocus)
          ? handedOffFocus
          : ((active && active !== document.body && !el.contains(active) && !activeInClosedModal) ? active : (handedOffFocus || null));
        const card = el.querySelector?.('.modal-card');
        if (card) card.scrollTop = 0;
        setTimeout(() => {
          if (!el.classList.contains('open')) return;
          const focusables = getModalFocusables(el);
          if (focusables.length) focusables[0].focus?.({ preventScroll: true });
          else if (card) { card.setAttribute('tabindex', '-1'); card.focus?.({ preventScroll: true }); }
        }, 0);
      } else if (!isOpen && wasOpen) {
        el.classList.remove('on-top');
        const prev = el._prevFocus;
        el._prevFocus = null;
        const remaining = Array.from(document.querySelectorAll('.modal-backdrop.open'));
        if (remaining.length) remaining[remaining.length - 1].classList.add('on-top');
        else if (prev && prev.isConnected && typeof prev.focus === 'function') prev.focus({ preventScroll: true });
      }
    });
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      const rc = document.getElementById('replaceConfirm');
      const openModals = Array.from(document.querySelectorAll('.modal-backdrop.open'));
      const topModal = rc || openModals.find(x => x.classList.contains('on-top')) || openModals[openModals.length - 1];
      if (!topModal) return;
      const focusables = getModalFocusables(topModal);
      if (!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || !topModal.contains(document.activeElement)) { e.preventDefault(); last.focus(); }
      } else if (document.activeElement === last || !topModal.contains(document.activeElement)) {
        e.preventDefault(); first.focus();
      }
      return;
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.nodeType === 1) {
      if (e.target.closest('button, a, input, select, textarea, label, summary')) return;
      const activator = e.target.closest('[role="button"][tabindex="0"], .catalog-item[data-detail-kind]');
      if (activator && activator === e.target) {
        e.preventDefault();
        activator.click();
      }
    }
  });

  // open with the last saved setup (a ?lang= in the address still wins for the language)
  const SAVE_KEY = 'aquarium_sim_save_v2';
  let lastSavedJson = null;
  function setupData() {
    return {
            lang: state.lang, setupId: state.setupId || '', tankPresetId: state.tankPresetId, customW: state.customW, customD: state.customD, customH: state.customH,
            substrateId: state.substrateId, substrateDepthCm: state.substrateDepthCm, substrateSlopeCm: state.substrateSlopeCm, substrateShape: state.substrateShape, substrateShapeCm: state.substrateShapeCm, selectedFilterIds: state.selectedFilterIds,
            filterPositions: state.filterPositions, heaterId: state.heaterId, coolerId: state.coolerId, lightId: state.lightId, lightBrightness: state.lightBrightness,
            co2Mode: state.co2Mode, co2Bps: state.co2Bps, airPumpId: state.airPumpId, airStone: state.airStone, lightSpots: state.lightSpots, baskLampId: state.baskLampId, waterLevel: state.waterLevel, roomTemp: state.roomTemp, liquidFert: state.liquidFert, hardscapeItems: state.hardscapeItems,
            plantCounts: state.plantCounts, plantItems: state.plantItems, stockCounts: state.stockCounts, fishAge: state.fishAge, fishSex: state.fishSex, fishBorn: state.fishBorn, breeding: state.breeding, fishSick: state.fishSick, fishPreg: state.fishPreg, events: state.events, nightMode: state.nightMode, lightChosen: state.lightChosen, lightForceOn: state.lightForceOn, realMode: state.realMode, autoCare: state.autoCare, treatUntil: state.treatUntil, realTime: state.realTime || !!state._rtBack, lastRealTs: state.lastRealTs, photoStart: state.photoStart, setupClockH: state._rtBack ? SJ.anchorHour() : state.setupClockH, filterClog: state.filterClog, wavePumpId: state.wavePumpId, wavePump: state.wavePump,
            ammonia: state.ammonia, nitrite: state.nitrite, nitrate: state.nitrate, algaeLevel: state.algaeLevel, detritus: state.detritus,
            cycleMaturity: state.cycleMaturity, simDay: state.simDay, simHour: state.simHour,
            chemHistory: Array.isArray(state.chemHistory) ? state.chemHistory.slice(-30) : []
          };
  }
  function saveSetupNow() {
    if (!mayKeep()) return false;
    ownExample();   // saved by hand: it is theirs now
    try {
      const json = JSON.stringify(setupData());
      if (json === lastSavedJson) return true;
      localStorage.setItem(SAVE_KEY, json);
      lastSavedJson = seenRaw = json;
      return true;
    } catch (_) { return false; }
  }
  // the same tank open in two tabs: a tab never writes over what another one has saved since. It takes that over first, when it is looked at
  let seenRaw = null;   // the saved tank as this tab last read or wrote it
  function otherTabSaved() {
    try { const raw = localStorage.getItem(SAVE_KEY); return raw && raw !== seenRaw ? raw : null; } catch (_) { return null; }
  }
  // every animal of one kind out of the tank, with a way back
  function removeAllOf(id) {
    const before = state.stockCounts[id] || 0;
    if (before > 0) {
      const snapMeta = (obj) => {
        const out = {};
        Object.entries(obj || {}).forEach(([k, v]) => {
          if (k === id || (k.startsWith(id + '_') && /^\d+$/.test(k.slice(id.length + 1)))) out[k] = JSON.parse(JSON.stringify(v));
        });
        return out;
      };
      const prevMeta = {
        fishSex: snapMeta(state.fishSex), fishAge: snapMeta(state.fishAge), fishBorn: snapMeta(state.fishBorn),
        fishSick: snapMeta(state.fishSick), fishPreg: snapMeta(state.fishPreg)
      };
      state.stockCounts[id] = 0;
      if (state.selectedFishId === id) { state.selectedFishId = null; state.selectedFishKey = null; }
      recalcAndRenderAll(true);
      const sp = SPECIES.find(x => x.id === id);
      showToast(L(`🗑 ${loc(sp?.name)} ${before}마리를 모두 뺐어요`, `🗑 Removed all ${before} ${loc(sp?.name)}`, `🗑 ${loc(sp?.name)} ${before}匹をすべて外しました`), '', {
        label: L('되돌리기', 'Undo', '元に戻す'),
        fn: () => {
          state.stockCounts[id] = before; SJ.undoStockEvents();
          Object.entries(prevMeta).forEach(([k, m]) => { state[k] = Object.assign(state[k] || {}, m); });
          recalcAndRenderAll(true);
          showToast(L('↩ 되돌렸습니다', '↩ Restored', '↩ 元に戻しました'), 'ok');
        }
      });
    }
  }
  function takeOtherTab() {
    const raw = otherTabSaved();
    if (!raw || document.hidden || document.getElementById('view3d')) return;
    const look = (d) => JSON.stringify([d.tankPresetId, d.customW, d.customD, d.customH, d.substrateId, d.selectedFilterIds, d.heaterId, d.lightId, d.stockCounts, (d.plantItems || []).map(i => [i.id, i.nx, i.ny]), (d.hardscapeItems || []).map(i => [i.id, i.nx, i.ny])]);
    try {
      const prev = JSON.parse(JSON.stringify(setupData())), data = JSON.parse(raw);
      delete data.lang; delete prev.lang;
      const show = (d) => { applySavedData(d); evSnap(); state._wasEmpty = false; state.pellets = []; state._poops = []; recalcAndRenderAll(true); renderLogs(); };
      show(data);
      exampleSig = null; seenRaw = raw; lastSavedJson = JSON.stringify(setupData());
      if (look(prev) !== look(setupData())) showToast(L('🔄 다른 탭에서 바꾼 어항을 불러왔어요', '🔄 Loaded the tank as changed in another tab', '🔄 別のタブで変更した水槽を読み込みました'), 'ok', {
        label: L('이 탭 것으로', 'Keep this one', 'このタブのまま'), epoch: false, fn: () => { show(prev); saveSetupNow(); }
      });
    } catch (_) { seenRaw = raw; }
  }
  // ---- backup file: the saved setup (+ real-tank care notebook + tank slots + tameo field log) written to (and read back from) a file, so a tank survives cleared browser data or a new device
  function buildBackupPayload() {
    const d = new Date();
    const care = SJ.careLoad('default');
    const slots = SJ.slotsLoad();
    // (the field log belongs to the fish finder; if that has not arrived yet, its saved records are taken as they are)
    let tameo = null; if (SJ.tameoLoad) tameo = SJ.tameoLoad(); else { try { const q = JSON.parse(localStorage.getItem('aq_tameo_v1') || 'null'); if (q && Array.isArray(q.trips)) tameo = { trips: q.trips, dex: Array.isArray(q.dex) ? q.dex : [] }; } catch (_) {} }
    const payload = { app: 'sujoda', kind: 'tank-backup', format: 1, appVersion: window.APP_VERSION, savedAt: d.toISOString(), data: setupData() };
    if (care.log.length || Object.keys(care.every).length) payload.care = care;
    if (slots.slots.length) {
      payload.slots = slots;
      const careBySlot = {};
      for (const s of slots.slots) {
        const sc = SJ.careLoad(s.id);
        if (sc.log.length || Object.keys(sc.every).length) careBySlot[s.id] = sc;
      }
      if (Object.keys(careBySlot).length) payload.careBySlot = careBySlot;
    }
    if (tameo && (tameo.trips.length || tameo.dex.length)) payload.tameo = tameo;
    const buyOwned = SJ.buyOwnedExportAll ? SJ.buyOwnedExportAll() : null;
    if (buyOwned && Object.keys(buyOwned).length) payload.buyOwned = buyOwned;
    const favs = favLoad();
    if (favs.fish.length || favs.layout.length) payload.favs = favs;
    return payload;
  }
  // Inside KakaoTalk, Naver, Instagram and other apps the built-in browser drops downloads without a word. A picture is
  // shown full size to be kept with a long press; other files need a real browser, and that is said instead of "saved".
  // Threads calls itself Barcelona; an app that is not on the list is told by "; wv)" on Android, and on an iPhone by the
  // missing "Safari/" (the installed web app has none either, but that one says it stands alone).
  const inApp = () => { const ua = navigator.userAgent || '';
    return /KAKAOTALK|NAVER\(inapp|DaumApps|Instagram|Barcelona|FBAN|FBAV|\bLine\/|BAND\//i.test(ua) || /Android.*; wv\)/.test(ua) || (/iPhone|iPad|iPod/.test(ua) && !/Safari\//.test(ua) && navigator.standalone !== true); };
  // what was made here lives in this app's own storage: another browser would open without it, so that is said too
  function noFilesHere(what) {
    if (!inApp()) return false;
    showToast(what === 'care'
      ? L('이 앱 안에서는 파일을 저장할 수 없어요. 수첩은 크롬·사파리에서 sujoda.kr을 열어 쓰면 캘린더로 내보낼 수 있어요 (여기 적은 기록은 옮겨지지 않아요)', 'Files cannot be saved inside this app. Keep your log at sujoda.kr in Chrome or Safari to export it (entries made here do not carry over)', 'このアプリ内ではファイルを保存できません。ChromeやSafariでsujoda.krを開いて手帳を使うと書き出せます（ここの記録は引き継がれません）')
      : L('이 앱 안에서는 파일을 저장할 수 없어요. 공유 화면에서 링크를 복사해 크롬·사파리에 붙여 넣으면 이 어항이 그대로 열려요', 'Files cannot be saved inside this app. Copy the link from the Share screen and paste it into Chrome or Safari to open this same tank there', 'このアプリ内ではファイルを保存できません。共有画面のリンクをコピーしてChromeやSafariに貼り付けると、この水槽がそのまま開きます'), 'warn');
    return true;
  }
  function showToKeep(blob) {
    if (!inApp()) return false;
    const rd = new FileReader(), back = document.activeElement;
    rd.onload = () => {
      const ov = document.createElement('div'); ov.className = 'keep-pic'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', L('사진 저장', 'Save the picture', '画像を保存'));
      const p = document.createElement('p'), im = document.createElement('img'), b = document.createElement('button');
      p.textContent = L('사진을 길게 눌러 저장하세요', 'Long-press the picture to save it', '画像を長押しして保存してください'); im.src = rd.result; im.alt = L('내 어항 사진', 'Picture of my tank', '私の水槽の画像'); b.type = 'button'; b.textContent = L('닫기', 'Close', '閉じる');
      const close = () => { ov.remove(); document.removeEventListener('keydown', key, true); back?.focus?.({ preventScroll: true }); }, key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === 'Tab') { e.preventDefault(); b.focus(); } };
      b.addEventListener('click', close); ov.addEventListener('click', (e) => { if (e.target === ov) close(); }); document.addEventListener('keydown', key, true);
      ov.append(p, im, b); document.body.appendChild(ov); b.focus({ preventScroll: true });
    };
    rd.readAsDataURL(blob); return true;
  }
  function exportBackup() {
    if (noFilesHere()) return;
    const d = new Date(), p2 = (n) => String(n).padStart(2, '0');
    let body = ''; try { body = JSON.stringify(buildBackupPayload()); } catch (e) { console.warn(e); showToast(L('⚠️ 백업 파일을 만들지 못했어요. 새로고침한 뒤 다시 시도해 주세요', '⚠️ The backup file could not be made. Reload the page and try again', '⚠️ バックアップファイルを作れませんでした。再読み込みしてもう一度お試しください'), 'bad'); return; }
    const url = URL.createObjectURL(new Blob([body], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = `sujoda-tank-${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
    showToast(L('📤 백업 파일을 저장했어요 — 다운로드 폴더에 있어요', '📤 Backup file saved — look in your downloads', '📤 バックアップファイルを保存しました — ダウンロードフォルダにあります'), 'ok');
    window.sjTrack?.('tank_backup');
  }
  // a file from anywhere is checked strictly before it touches the tank: only the fields Save writes, plain short values, nothing that could carry markup or reach an object's prototype
  function backupDataOk(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) return false;
    const keys = Object.keys(data), allowed = new Set(Object.keys(setupData()));
    if (!keys.length || !keys.every(k => allowed.has(k)) || typeof data.tankPresetId !== 'string') return false;
    if (data.tankPresetId !== 'custom' && !TANK_PRESETS.some(t => t.id === data.tankPresetId)) return false;
    const KEY = /^[A-Za-z0-9_.-]{1,64}$/, STR = /^[A-Za-z0-9_ .:+#%,()\/-]{0,80}$/, BAD = new Set(['__proto__', 'constructor', 'prototype']);
    let count = 0;
    const ok = (v, depth) => {
      if (++count > 200000 || depth > 6) return false;   // (far above any real tank; each animal has a few entries of its own, and a tank may hold thousands)
      if (v === null || typeof v === 'boolean') return true;
      if (typeof v === 'number') return Number.isFinite(v);
      if (typeof v === 'string') return STR.test(v);
      if (Array.isArray(v)) return v.length <= 1000 && v.every(x => ok(x, depth + 1));
      if (typeof v === 'object') { const ks = Object.keys(v); return ks.length <= 20000 && ks.every(k => KEY.test(k) && !BAD.has(k) && ok(v[k], depth + 1)); }
      return false;
    };
    return keys.every(k => !BAD.has(k) && ok(data[k], 0));
  }
  function importBackupText(text) {
    let o = null; try { o = JSON.parse(text); } catch (_) {}
    const data = o && typeof o === 'object' && o.app === 'sujoda' && o.kind === 'tank-backup' ? o.data : null;
    if (!backupDataOk(data)) { showToast(L('⚠️ 수조다 백업 파일이 아니거나 손상된 파일이에요', '⚠️ This is not a Sujoda backup file, or it is damaged', '⚠️ スジョダのバックアップファイルではないか、破損しています'), 'bad'); return false; }
    if (o.tameo !== undefined && !SJ.tameoDataOk) {   // a field log in the file needs the fish finder to check it: fetch that first, never restore without it
      needFind().then(() => importBackupText(text)).catch(() => showToast(L('⚠️ 탐어 일지를 읽을 도구를 불러오지 못해 복원하지 않았어요. 연결을 확인하고 다시 시도해 주세요', '⚠️ Nothing was restored: the field log tool could not be loaded. Check your connection and try again', '⚠️ 採集日誌のツールを読み込めず、復元しませんでした。接続を確認してもう一度お試しください'), 'warn'));
      return;
    }
    const hasCare = o.care !== undefined && SJ.careDataOk(o.care);
    const hasSlots = o.slots !== undefined && SJ.slotsDataOk(o.slots);
    const hasTameo = o.tameo !== undefined && SJ.tameoDataOk && SJ.tameoDataOk(o.tameo);
    const hasBuyOwned = o.buyOwned && typeof o.buyOwned === 'object' && !Array.isArray(o.buyOwned) && typeof SJ.buyOwnedImportAll === 'function';
    const hasFavs = o.favs && typeof o.favs === 'object' && !Array.isArray(o.favs) && (Array.isArray(o.favs.fish) || Array.isArray(o.favs.layout));
    const cleanFavs = hasFavs ? {
      fish: (Array.isArray(o.favs.fish) ? o.favs.fish : []).filter(x => typeof x === 'string' && /^[A-Za-z0-9_-]{1,48}$/.test(x)).slice(0, 150),
      layout: (Array.isArray(o.favs.layout) ? o.favs.layout : []).filter(x => typeof x === 'string' && /^[A-Za-z0-9_-]{1,48}$/.test(x)).slice(0, 150)
    } : null;
    const validCareBySlot = {};
    if (o.careBySlot && typeof o.careBySlot === 'object' && !Array.isArray(o.careBySlot)) {
      const BAD_K = new Set(['__proto__', 'constructor', 'prototype']);
      for (const [sid, sc] of Object.entries(o.careBySlot)) {
        if (!BAD_K.has(sid) && /^[A-Za-z0-9_-]{1,40}$/.test(sid) && SJ.careDataOk(sc)) validCareBySlot[sid] = sc;
      }
    }
    const hasCareBySlot = Object.keys(validCareBySlot).length > 0;
    const snap = JSON.parse(JSON.stringify(setupData()));
    const prevCare = hasCare ? SJ.careLoad('default') : null;
    const prevSlots = hasSlots ? SJ.slotsLoad() : null;
    const prevActiveSlotId = !hasSlots ? (SJ.slotsLoad?.().activeId || null) : null;
    const prevCareSlotId = SJ.getCareSlot ? SJ.getCareSlot() : 'default';
    const prevCareBySlot = hasCareBySlot ? Object.fromEntries(Object.keys(validCareBySlot).map(sid => [sid, SJ.careLoad(sid)])) : null;
    const prevTameo = hasTameo && SJ.tameoLoad ? SJ.tameoLoad() : null;
    const prevBuyOwned = hasBuyOwned && SJ.buyOwnedExportAll ? SJ.buyOwnedExportAll() : null;
    const prevFavs = hasFavs ? favLoad() : null;
    // parts of the file that did not pass their check are left out, and the visitor is told which
    const lost = [];
    if (o.slots !== undefined && !hasSlots) lost.push(L('어항 슬롯', 'tank slots', '水槽スロット'));
    if ((o.care !== undefined && !hasCare) || (o.careBySlot !== undefined && Object.keys(o.careBySlot || {}).length !== Object.keys(validCareBySlot).length)) lost.push(L('관리 수첩', 'care notebook', 'お世話ノート'));
    if (o.tameo !== undefined && !hasTameo) lost.push(L('탐어 일지', 'field log', '採集日誌'));
    delete data.lang;   // the language stays as the visitor has it now
    if (!hasSlots) SJ.detachActiveSlot?.(); else SJ.historyNewTank?.(SJ.slotsLoad?.().activeId);
    applySavedData(data);
    const full = [], put = (ok, what) => { if (ok === false && !full.includes(what)) full.push(what); return ok !== false; };   // what the browser had no room to keep
    const nmSlots = L('어항 슬롯', 'tank slots', '水槽スロット'), nmCare = L('관리 수첩', 'care notebook', 'お世話ノート'), nmLog = L('탐어 일지', 'field log', '採集日誌'), nmBuy = L('준비물 체크', 'shopping checks', '準備品チェック'), nmFav = L('찜 목록', 'favorites', 'お気に入り');
    if (hasSlots && put(SJ.slotsSave(o.slots), nmSlots)) SJ.setCareSlot?.(o.slots.activeId || 'default');
    if (hasCare) { put(SJ.careSave({ log: o.care.log, every: o.care.every || {} }, 'default'), nmCare); }
    if (hasCareBySlot) {
      for (const [sid, sc] of Object.entries(validCareBySlot)) put(SJ.careSave({ log: sc.log, every: sc.every || {} }, sid), nmCare);
    }
    if (hasCare || hasCareBySlot || hasSlots) SJ.renderCare();
    if (hasTameo && SJ.tameoSave) { put(SJ.tameoSave(o.tameo), nmLog); SJ.renderFind?.(); }
    if (hasBuyOwned) put(SJ.buyOwnedImportAll(o.buyOwned), nmBuy);
    if (cleanFavs) put(favSave(cleanFavs), nmFav);
    evSnap(); state._wasEmpty = false;   // an existing tank with its own day and record, not a new set-up
    state.pellets = []; state._poops = [];
    recalcAndRenderAll(true); renderSelectionBar(); renderLogs();
    try { historyCheckpoint(); } catch (_) {}
    if (autoSaveOn()) saveSetupNow();
    const hurt = lost.join(' · ');
    const goBack = () => {
      full.length = 0;
      delete snap.lang; applySavedData(snap);
      if (prevSlots) { put(SJ.slotsSave(prevSlots), nmSlots); SJ.setCareSlot?.(prevSlots.activeId || 'default'); }
      else if (prevActiveSlotId && SJ.slotsLoad && SJ.slotsSave) {
        const st = SJ.slotsLoad();
        if (st.slots.some(x => x.id === prevActiveSlotId)) { st.activeId = prevActiveSlotId; put(SJ.slotsSave(st), nmSlots); }
        SJ.setCareSlot?.(prevCareSlotId);
      }
      if (prevCare) put(SJ.careSave(prevCare, 'default'), nmCare);
      if (prevCareBySlot) {
        for (const [sid, sc] of Object.entries(prevCareBySlot)) put(SJ.careSave(sc, sid), nmCare);
      }
      if (prevCare || prevCareBySlot || prevSlots) SJ.renderCare();
      if (prevTameo && SJ.tameoSave) { put(SJ.tameoSave(prevTameo), nmLog); SJ.renderFind?.(); }
      if (prevBuyOwned && SJ.buyOwnedImportAll) put(SJ.buyOwnedImportAll(prevBuyOwned), nmBuy);
      if (prevFavs) put(favSave(prevFavs), nmFav);
      evSnap(); state._wasEmpty = false; state.pellets = []; state._poops = [];
      recalcAndRenderAll(true); renderSelectionBar(); renderLogs();
      if (autoSaveOn()) saveSetupNow();
      if (full.length) {   // some of what was here did not fit: say which, and keep the way back open
        showToast(SJ.saveFailText(L(`⚠️ 브라우저 저장 공간이 부족해 ${full.join(' · ')}은(는) 되돌리지 못했어요. 공간을 비운 뒤 다시 눌러 주세요`, `⚠️ Browser storage is full: ${full.join(' · ')} could not be put back. Free some space, then press Undo again`, `⚠️ ブラウザの保存容量が足りず、${full.join('・')}を元に戻せませんでした。容量を空けてからもう一度押してください`)), 'bad', { label: L('되돌리기', 'Undo', '元に戻す'), fn: goBack });
        return;
      }
      showToast(L('↩ 불러오기 전 수조로 되돌렸어요', '↩ Back to the tank you had', '↩ 読み込む前の水槽に戻しました'), 'ok');
    };
    showToast(full.length ? SJ.saveFailText(L(`⚠️ 브라우저 저장 공간이 부족해 ${full.join(' · ')}은(는) 저장하지 못했어요. 탐어 사진을 정리한 뒤 다시 불러와 주세요`, `⚠️ Browser storage is full: ${full.join(' · ')} could not be saved. Clear some field photos, then load the file again`, `⚠️ ブラウザの保存容量が足りず、${full.join(' · ')}は保存できませんでした。採集写真を整理してからもう一度読み込んでください`), state.lang) : lost.length ? L(`⚠️ 백업 파일 일부가 손상돼 ${hurt}은(는) 불러오지 못했어요. 나머지는 불러왔어요`, `⚠️ Part of the backup file is damaged: ${hurt} could not be loaded. The rest was`, `⚠️ バックアップファイルの一部が破損しており、${hurt}は読み込めませんでした。残りは読み込みました`) : L((hasCare || hasCareBySlot) ? '📥 백업 파일의 수조와 관리 수첩을 불러왔어요' : '📥 백업 파일의 수조를 불러왔어요', (hasCare || hasCareBySlot) ? '📥 Tank and care notebook loaded from the backup file' : '📥 Tank loaded from the backup file', (hasCare || hasCareBySlot) ? '📥 バックアップファイルの水槽とお世話ノートを読み込みました' : '📥 バックアップファイルの水槽を読み込みました'), full.length || lost.length ? 'warn' : 'ok', {
      label: L('되돌리기', 'Undo', '元に戻す'),
      fn: goBack
    });
    window.sjTrack?.('tank_restore');
    return true;
  }
  window.__importBackup = importBackupText; window.__bk = setupData;   // (test hooks)
  function currentTheme() { return document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function updateThemeButton() {
    const b = document.getElementById('btnTheme');
    if (!b) return;
    const light = currentTheme() === 'light';
    b.innerHTML = light ? ic('moon') : ic('sun');
    b.title = light ? L('어두운 화면으로', 'Switch to dark theme', 'ダークテーマに切り替え') : L('밝은 화면으로', 'Switch to light theme', 'ライトテーマに切り替え');
    b.setAttribute('aria-label', light ? L('어두운 화면으로', 'Switch to dark theme', 'ダークテーマに切り替え') : L('밝은 화면으로', 'Switch to light theme', 'ライトテーマに切り替え'));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', light ? '#eef3f8' : '#040914');
  }
  function setTheme(t, remember) {
    document.documentElement.setAttribute('data-theme', t);
    if (remember) { try { localStorage.setItem('aq_theme', t); } catch (_) {} }
    updateThemeButton();
    try { drawAllThumbnails(); } catch (_) {}
  }
  // auto-save is on by default for a browser that has nothing saved yet; one that already holds a hand-saved setup keeps it off
  // (so that setup is never overwritten without being asked). '1' / '0' is the stored choice.
  function autoSaveOn() {
    if (FIRST_LOOK) return true;   // one tank, always kept: the save / load / auto-save buttons are gone until there are several tanks to keep
    try {
      let v = localStorage.getItem('aq_autosave');
      if (v !== '1' && v !== '0') {
        v = localStorage.getItem('aquarium_sim_save_v2') ? '0' : '1';
        localStorage.setItem('aq_autosave', v);
        if (v === '1') localStorage.setItem('aq_autosave_auto', '1');   // turned on by default: say so once (see autoSaveTick)
      }
      return v === '1';
    } catch (_) { return false; }
  }
  let _noSaveTold = false;   // said once a visit
  let bootDone = false;   // nothing is written over the kept tank until the page has opened whole: with one of its files missing, the tank on screen is empty, not the visitor's
  const mayKeep = () => bootDone && !window.__sjMiss;
  function autoSaveTick() {
    if (!mayKeep()) return;
    if (!autoSaveOn()) return;
    if (otherTabSaved()) { takeOtherTab(); return; }
    if (isExampleTank()) return;   // the untouched example of a first visit is not the visitor's tank yet
    let has = false; try { has = !!localStorage.getItem('aquarium_sim_save_v2'); } catch (_) {}
    if (!tankBegun() && !has) return;   // nothing worth keeping yet
    if (!saveSetupNow()) { if (!_noSaveTold && !document.querySelector('#toast.show')) { _noSaveTold = true; showToast(SJ.saveFailText(L('⚠️ 브라우저 저장 공간이 가득 차서 어항이 저장되지 않고 있어요', '⚠️ Browser storage is full, so this tank is not being saved', '⚠️ ブラウザの保存容量がいっぱいで、水槽が保存されていません'), state.lang), 'warn'); } return; }
    try {
      const busy = !!document.querySelector('#toast.show');   // never push away another message (an Undo button, what the last days brought): say it on a later tick
      if (!busy && tankBegun() && (FIRST_LOOK || localStorage.getItem('aq_autosave_auto') === '1') && !localStorage.getItem('aq_autosave_told')) {
        localStorage.setItem('aq_autosave_told', '1');
        if (FIRST_LOOK || document.body.classList.contains('sh-on')) showToast(L('⟳ 자동 저장돼요 · 다음에 열면 이어져요', '⟳ Saved by itself · opens as you left it', '⟳ 自動保存 · 次回はこの続きから'), 'note');
        else showToast(L('⟳ 자동 저장 중이에요 · 이 브라우저에만 저장되고, "자동저장" 버튼으로 끌 수 있어요', '⟳ Auto-saving in this browser only · the "Auto" button turns it off', '⟳ 自動保存中 · このブラウザにだけ保存され、「自動」ボタンでオフにできます'));
      }
    } catch (_) {}
  }
  function setAutoSave(on) {
    try { localStorage.setItem('aq_autosave', on ? '1' : '0'); if (!on) localStorage.removeItem('aq_autosave_auto'); } catch (_) {}
    updateAutoSaveButton();
  }
  function updateAutoSaveButton() {
    const b = document.getElementById('btnAutoSave');
    if (!b) return;
    const on = autoSaveOn();
    b.innerHTML = `${ic('refresh')}<span>${on ? L('자동저장 켬', 'Auto: on', '自動: オン') : L('자동저장 끔', 'Auto: off', '自動: オフ')}</span>`;
    b.title = L('자동 저장 (켜두면 변경 시 자동 보관)', 'Auto-save (automatically keeps changes in this browser)', '自動保存（オンで変更を自動保存）');
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    document.body.classList.toggle('autosave-on', on);
    const sv = document.getElementById('btnSaveLocal'), ld = document.getElementById('btnLoadLocal');
    if (sv) sv.title = on ? L('자동저장 켜짐 · 수동 덮어쓰기 (여러 어항은 "내 어항" 이용)', 'Auto-save is on · Manual overwrite (use "My tanks" for multiple tanks)', '自動保存オン · 手動上書き（複数管理は「マイ水槽」）') : L('현재 어항을 이 브라우저에 수동 저장', 'Save current tank manually', '現在の水槽を手動保存');
    if (ld) ld.title = L('마지막으로 저장한 어항 불러오기', 'Load last saved tank', '前回保存した水槽を読み込む');
  }
  function autoSaveNotesHTML() {
    const notes = [
      L('바꿀 때마다 <b>💾 저장과 같은 칸</b>에 덮어써요. 켜기 전에 저장해 둔 세팅은 지금 상태로 바뀌어요.', 'Every change overwrites <b>the same slot as 💾 Save</b>. A setup you saved before turning this on will be replaced by the current one.', '変更のたびに<b>💾 保存と同じ枠</b>に上書きします。オンにする前に保存したセットは今の状態に置き換わります。'),
      L('<b>🔄 초기화</b>를 하면 빈 어항도 그대로 저장돼요. 실수했다면 초기화 직후 뜨는 <b>되돌리기</b>를 눌러 주세요.', '<b>🔄 Reset</b> also saves the empty tank. If it was a mistake, tap <b>Undo</b> on the message that appears right after.', '<b>🔄 初期化</b>すると空の水槽もそのまま保存されます。間違えた場合は直後に出る<b>元に戻す</b>を押してください。'),
      L('<b>이 브라우저에만</b> 저장돼요. 다른 기기·다른 브라우저와는 공유되지 않아요.', 'It is stored <b>only in this browser</b>, not shared with other devices or browsers.', '<b>このブラウザにだけ</b>保存されます。ほかの端末やブラウザとは共有されません。'),
      L('<b>시크릿(비공개) 창</b>이나 <b>방문 기록·사이트 데이터 삭제</b>를 하면 저장한 세팅도 함께 지워져요.', '<b>Private windows</b> and <b>clearing browsing or site data</b> also erase the saved setup.', '<b>シークレットウィンドウ</b>や<b>閲覧履歴・サイトデータの削除</b>で、保存したセットも消えます。'),
      L('다음에 열면 저장된 세팅으로 바로 이어져요. 끄면 그 뒤로는 저장하지 않고, 마지막 저장본은 남아요.', 'Next time, the site opens your saved setup. Turning it off stops saving; the last saved setup stays.', '次に開くと保存したセットから続きます。オフにするとそれ以降は保存せず、最後の保存データは残ります。')
    ];
    return `<ul class="autosave-notes">${notes.map(n => `<li>${n}</li>`).join('')}</ul>`;
  }

  // older saves had no water values: an empty tank then starts clean instead of inheriting the demo defaults
  // 📅 future preview: shows the tank N days ahead with the current light / CO₂ / fertiliser, without changing anything
  function renderPreviewBar() {
    const bar = document.getElementById('previewBar');
    if (!bar || bar.hidden) return;
    const d = state.previewDays || 0;
    const steps = [[0, L('지금', 'Now', '今')], [7, L('1주', '1 wk', '1週')], [30, L('1개월', '1 mo', '1か月')], [90, L('3개월', '3 mo', '3か月')], [180, L('6개월', '6 mo', '6か月')]];
    const plants = state.plantItems.length;
    const pl = d ? previewPlants(d) : state.plantItems;
    const orig = pl.filter(it => !String(it.uid).startsWith('pv_'));
    const avg = plants ? Math.round(orig.reduce((a, it) => a + (it.gr || 1), 0) / Math.max(1, orig.length) * 100) : 0;
    const trim = plantsNeedingTrim(pl).length;
    const cover = Math.round(floatingCover(pl) * 100);
    const newKids = pl.length - state.plantItems.length;
    const hasFloat = state.plantItems.some(it => plantDef(it.id)?.zone === 'fl');
    const slow = state.plantItems.filter(it => plantGrowthPerDay(plantDef(it.id), 0) < GROW_BASE[growClass(it.id)] * 0.45).length;
    const lines = [];
    if (plants) lines.push(`🌿 ${L(`수초 평균 크기 ${avg}% (심었을 때 100%)`, `Average plant size ${avg}% (100% = as planted)`, `水草の平均サイズ ${avg}%（植えたとき100%）`)}`);
    if (newKids > 0) lines.push(`🌱 ${L(`런너로 새로 생긴 포기 ${newKids}개`, `${newKids} new plantlets from runners`, `ランナーで増えた株 ${newKids}株`)}`);
    if (plants) lines.push(trim ? `✂️ ${L(`트리밍이 필요한 수초 ${trim}포기`, `${trim} plant${trim === 1 ? '' : 's'} will need trimming`, `トリミングが必要な水草 ${trim}株`)}` : `✅ ${L('트리밍이 필요한 수초 없음', 'No plants need trimming', 'トリミングが必要な水草なし')}`);
    if (hasFloat) lines.push(`🪷 ${L(`부상 수초가 수면의 ${cover}%를 덮음`, `Floating plants cover ${cover}% of the surface`, `浮き草が水面の${cover}%を覆う`)}${cover > 60 ? L(' → 아래 수초가 그늘져 덜 자라요', ' → plants below get shaded', ' → 下の水草が日陰になります') : ''}`);
    if (slow) lines.push(`🐢 ${L(`빛·CO₂가 부족해 거의 자라지 않는 수초 ${slow}포기`, `${slow} plant${slow === 1 ? ' barely grows' : 's barely grow'} (light or CO₂ too low)`, `光やCO₂不足でほとんど育たない水草 ${slow}株`)}`);
    if (Object.values(state.stockCounts).some(n => n > 0)) {
      const now = state.computed.stockingPct, then = stockingAt(d), adult = state.computed.stockingPctAdult;
      lines.push(`🐟 ${L(`수용률 지금 ${now}%`, `Stocking now ${now}%`, `収容率 今 ${now}%`)}${d ? ` → ${then}%` : ''} · ${L(`다 자라면 ${adult}%`, `full-grown ${adult}%`, `成長後 ${adult}%`)}${adult > 100 ? ' ⚠️' : ''}`);
    }
    if (!plants && !lines.length) lines.push(L('수초나 생물을 넣으면 자라는 모습을 미리 볼 수 있어요.', 'Add plants or livestock to see how they grow.', '水草や生体を入れると育つ様子を確認できます。'));
    const pvActs = [];
    if (slow > 0) {
      pvActs.push(`<button type="button" class="btn btn-sm btn-teal" data-pv-go="light">💡 ${L('조명 밝기·등급 조정 ›', 'Adjust lighting ›', '照明を調整 ›')}</button>`);
      pvActs.push(`<button type="button" class="btn btn-sm" data-pv-go="co2">🫧 ${L('CO₂·액비 확인 ›', 'Check CO₂ & fert ›', 'CO₂・液肥を確認 ›')}</button>`);
    }
    if ((state.computed?.stockingPctAdult || 0) > 100) {
      pvActs.push(`<button type="button" class="btn btn-sm" data-pv-go="tank">📏 ${L('수조 크기 키우기 ›', 'Check larger tank ›', '大きい水槽を見る ›')}</button>`);
    }
    bar.innerHTML = `<div class="photo-bar-head"><b>📅 ${L('미래 미리보기', 'Future preview', '未来プレビュー')}${d ? ` · ${steps.find(x => x[0] === d)?.[1]} ${L('후', 'later', '後')}` : ''}</b><button type="button" class="sel-btn" data-pv-close="1" aria-label="close">✕</button></div>
      <div class="pv-steps">${steps.map(([n, lb]) => `<button type="button" data-pv-days="${n}" class="${n === d ? 'on' : ''}">${lb}</button>`).join('')}</div>
      <div class="pv-sum">${lines.join('<br>')}</div>
      ${pvActs.length ? `<div class="tl-foot-links" style="margin:6px 0 4px;">${pvActs.join('')}</div>` : ''}
      <div class="pv-note">${L('지금의 조명·CO₂·비료를 그대로 둘 때의 추정이에요. 미리보기는 실제 어항을 바꾸지 않아요.', 'An estimate with the current light, CO₂ and fertiliser. Previewing does not change your tank.', '今の照明・CO₂・肥料のままの場合の推定です。プレビューは実際の水槽を変えません。')}</div>`;
  }

  // a saved tank whose numbers were damaged (a cut-off save, an edited backup) could freeze the page at start: a huge substrate depth, hour or count ran loops for ever.
  // Numbers outside what the app itself can produce are pulled back in; ones that are no number at all are dropped, so the usual start value stands.
  const SAVED_RANGE = {
    customW: [15, 250], customD: [15, 120], customH: [15, 120], substrateDepthCm: [0, 40], substrateSlopeCm: [0, 40], substrateShapeCm: [0, 40],
    lightBrightness: [0, 100], co2Bps: [0, 10], waterLevel: [0.4, 1], roomTemp: [-10, 45], treatUntil: [0, 1e7], setupClockH: [0, 1e7], filterClog: [0, 1],
    ammonia: [0, 100], nitrite: [0, 100], nitrate: [0, 1000], algaeLevel: [0, 100], detritus: [0, 1e4], cycleMaturity: [0, 100], simDay: [1, 1e6], simHour: [0, 23.999]
  };
  function cleanSavedData(data) {
    const d = Object.assign({}, data);
    for (const [k, [lo, hi]] of Object.entries(SAVED_RANGE)) {
      if (!(k in d)) continue;
      if (typeof d[k] !== 'number' || !Number.isFinite(d[k])) delete d[k];
      else d[k] = Math.max(lo, Math.min(hi, d[k]));
    }
    if ('lastRealTs' in d && !(typeof d.lastRealTs === 'number' && d.lastRealTs >= 0)) delete d.lastRealTs;
    const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
    for (const k of ['filterPositions', 'fishAge', 'fishSex', 'fishBorn', 'fishSick', 'fishPreg', 'wavePump']) if (k in d && !plain(d[k])) delete d[k];
    if ('lightSpots' in d && !(Number.isInteger(d.lightSpots) && d.lightSpots >= 1 && d.lightSpots <= 20)) d.lightSpots = null;   // how many ceiling lamps; null = as many as the set comes with
    if ('plantCounts' in d && !plain(d.plantCounts)) d.plantCounts = {};
    // what lies inside the lists: a placed plant or stone with a damaged place, size or growth (a huge growth froze the start), a record line that is not one of ours (its text went on the page as markup)
    const word = v => typeof v === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(v), fin = v => typeof v === 'number' && Number.isFinite(v);
    const ITEM_RANGE = { nx: [0, 1], ny: [0, 1.1], nz: [0, 1], gr: [0.2, 3], rot: [-180, 180] };
    const items = (list, db, prefix) => (Array.isArray(list) ? list : []).filter(it => plain(it) && db.some(x => x.id === it.id)).slice(0, 1000).map((it, i) => {
      const o = Object.assign({}, it);
      if (!word(o.uid)) o.uid = prefix + '_fix' + i;
      if (!['S', 'M', 'L'].includes(o.size)) o.size = 'M';
      for (const k of Object.keys(o)) {
        if (k === 'nx' || k === 'ny') { o[k] = fin(o[k]) ? Math.max(ITEM_RANGE[k][0], Math.min(ITEM_RANGE[k][1], o[k])) : (k === 'nx' ? 0.5 : 0.85); continue; }
        if (typeof o[k] === 'number' || k in ITEM_RANGE) { const r = ITEM_RANGE[k] || [-1e4, 1e4]; if (!fin(o[k])) delete o[k]; else o[k] = Math.max(r[0], Math.min(r[1], o[k])); }
      }
      if (!('nx' in o)) o.nx = 0.5;
      if (!('ny' in o)) o.ny = 0.85;
      return o;
    });
    if ('plantItems' in d) d.plantItems = items(d.plantItems, PLANTS, 'pl');
    if ('hardscapeItems' in d) d.hardscapeItems = items(d.hardscapeItems, HARDSCAPES, 'hs');
    if ('events' in d) d.events = (Array.isArray(d.events) ? d.events : []).filter(e => plain(e) && fin(e.d) && word(e.type) && (e.id == null || word(e.id)) && (e.t == null || word(e.t))).slice(0, 2000)
      .map(e => Object.assign({}, e, { d: Math.max(1, Math.min(1e6, Math.round(e.d))), h: fin(e.h) ? Math.max(0, Math.min(23, Math.round(e.h))) : 0, n: fin(e.n) ? Math.max(1, Math.min(1e6, Math.round(e.n))) : 1 }));
    if ('chemHistory' in d) d.chemHistory = (Array.isArray(d.chemHistory) ? d.chemHistory : []).filter(c => plain(c) && Object.values(c).every(v => fin(v) && Math.abs(v) <= 1e6)).slice(-2000);
    const numMap = (k, lo, hi) => { if (plain(d[k])) d[k] = Object.fromEntries(Object.entries(d[k]).filter(([id, v]) => word(id) && fin(v)).map(([id, v]) => [id, Math.max(lo, Math.min(hi, v))])); };
    numMap('fishAge', -1e4, 1e5);   /* (below zero is real: fry still to come) */ numMap('plantCounts', 0, 2000);
    if (plain(d.wavePump)) { const w = d.wavePump = Object.assign({}, d.wavePump), R = { depth: [0, 1], aim: [-90, 90], power: [0, 100] }; for (const k of Object.keys(w)) if (typeof w[k] === 'number' || k in R) { if (!fin(w[k])) delete w[k]; else if (R[k]) w[k] = Math.max(R[k][0], Math.min(R[k][1], w[k])); } if ('side' in w && w.side !== 'left' && w.side !== 'right') delete w.side; }
    if ('stockCounts' in d) {
      const sc = d.stockCounts, out = {};
      if (sc && typeof sc === 'object' && !Array.isArray(sc)) for (const [id, n] of Object.entries(sc)) { const v = Math.round(Number(n)); if (v > 0 && SPECIES.some(s => s.id === id)) out[id] = Math.min(500, v); }
      d.stockCounts = out;
    }
    return d;
  }
  function applySavedData(data) {
    if (!data || typeof data !== 'object') throw new Error('no saved data');
    data = cleanSavedData(data);
    Object.assign(state, {
      coolerId: 'none', wavePumpId: 'none', wavePump: { side: 'left', depth: 0.35, aim: 10, power: 70 },
      baskLampId: 'none', filterPositions: {},
      lightSpots: null, airStone: 'round', roomTemp: 22, liquidFert: false, setupId: '',
      nightMode: false, lightForceOn: false, photoStart: 10, breeding: true,
      filterClog: 0, treatUntil: 0, fishSex: {}, fishBorn: {}, fishSick: {}, fishPreg: {},
      substrateShape: 'flat', substrateShapeCm: 0, substrateSlopeCm: 0,
      waterLevel: 1, previewDays: 0, zoom: 1, panX: 0, panY: 0, tankCollapsed: false, autoSim: false, _rtBack: false,   // (the clock is the opened tank's own, not the one that was fast-forwarded)
      selectedUid: null, selectedFishId: null, selectedFishKey: null, draggingUid: null, _multi: false, groupUids: []
    }, data);
    if (data && data.wavePump && typeof data.wavePump === 'object') {
      state.wavePump = Object.assign({ side: 'left', depth: 0.35, aim: 10, power: 70 }, data.wavePump);
    }
    state._tankEpoch = (state._tankEpoch || 0) + 1;
    state.tankGroup = state.tankPresetId === 'custom' ? 'custom' : (TANK_PRESETS.find(x => x.id === state.tankPresetId)?.group || null);
    if (typeof openCarePanel === 'function') openCarePanel(null);
    const rs = document.getElementById('reportSheet'); if (rs) rs.hidden = true;
    if (photo.proposal) { photo.proposal = null; photo.showProposal = false; SJ.renderProposalSheet?.(); SJ.renderPhotoBar?.(); }
    document.getElementById('pinnedTankBand')?.classList.toggle('collapsed', !!state.tankCollapsed);
    if (!Array.isArray(state.chemHistory)) state.chemHistory = [];
    if (!data.fishAge) { state.fishAge = {}; state._legacyAdult = true; }
    if (data.setupClockH == null) state.setupClockH = 0;   // older saves: tank hour = light hour
    if (data.lightChosen == null) state.lightChosen = !FIRST_LOOK || !!(data.nightMode || data.lightForceOn);   // older saves: on / off by hand counts as chosen, the timer does not
    syncPhoto();   // saves from before growth: keep those animals full-grown
    if (!('nitrate' in data)) {
      const empty = !(data.hardscapeItems || []).length && !(data.plantItems || []).length && !Object.values(data.stockCounts || {}).some(n => n > 0);
      if (empty) { state.detritus = 0; state.ammonia = 0; state.nitrite = 0; state.nitrate = 0; state.algaeLevel = 0; state.cycleMaturity = 100; state.simDay = 1; state.simHour = 0; }
    }
  }
  function restoreSavedSetup() {
    try {
      const raw = localStorage.getItem('aquarium_sim_save_v2');
      if (!raw) return false;
      seenRaw = raw;
      const data = JSON.parse(raw);
      const pathLang = /^\/(en|ja)(\/|$)/.test(location.pathname) ? location.pathname.slice(1, 3) : null;
      const urlLang = new URLSearchParams(location.search).get('lang');
      let prefLang = null; try { prefLang = localStorage.getItem('aq_lang'); } catch (_) {}
      if (pathLang || ['ko', 'en', 'ja'].includes(urlLang) || ['ko', 'en', 'ja'].includes(prefLang)) delete data.lang;
      applySavedData(data);
      return true;
    } catch (_) { return false; }
  }

  // the phone's back button closes what is open (a window, a sheet, 3D, full screen, the item lists) instead of leaving the site:
  // one step of browser history stands for each open layer, and steps are taken back when a layer is closed some other way
  function initBackButton() {
    if (typeof history === 'undefined' || !history.pushState || typeof MutationObserver === 'undefined') return;
    const LAYERS = '#replaceConfirm, .modal-backdrop.open, #view3d, #reportSheet:not([hidden]), #paSheet:not([hidden])';
    const cl = document.body.classList;
    const depth = () => new Set(document.querySelectorAll(LAYERS)).size
      + (cl.contains('tank-full') ? 1 + (SJ.fsTab ? 1 : 0) + (state._preFsView === 'shop' ? 1 : 0) : (cl.contains('in-shop') ? 1 : 0))
      + (cl.contains('sh-view') ? 1 : 0) + (cl.contains('sh-view2') ? 1 : 0);   // simple home: a category, and More above it
    let steps = 0, own = false, queued = false, y = 0, goes = 0;
    if (history.state && history.state.sjLayer) { try { history.replaceState(null, ''); } catch (_) {} }   // came back to this page from another one: nothing is open yet
    const esc = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    const sync = () => {
      queued = false;
      if (own) return;   // our own step back is still under way; its popstate comes here again
      const d = depth();
      try {
        if (d > steps) { history.scrollRestoration = 'manual'; while (steps < d) { history.pushState({ sjLayer: steps + 1 }, ''); steps++; } }
        else if (d < steps) { own = true; y = window.scrollY; history.go(d - steps); steps = d; const n = ++goes; setTimeout(() => { if (own && n === goes) { own = false; later(); } }, 2000); }   // (never wait for ever on a step the browser dropped)
      } catch (_) { own = false; }
    };
    // a layer that opens is noted at once (back may be pressed right away); one that closes waits a moment, as another often opens in its place
    const later = () => {
      if (!own && depth() > steps) { sync(); return; }
      if (!queued) { queued = true; setTimeout(sync, 60); }
    };
    window.addEventListener('popstate', () => {
      if (own) { own = false; if (Math.abs(window.scrollY - y) > 2 && !cl.contains('tank-full')) window.scrollTo(0, y); if (!steps) history.scrollRestoration = 'auto'; later(); return; }
      if (!steps) return;
      steps--;
      if (document.querySelector(LAYERS)) esc();
      else if (cl.contains('tank-full')) { if (SJ.fsTab) fsClose(); else document.getElementById('btnFullExit').click(); }
      else if (cl.contains('in-shop')) SJ.goHome();
      else if (cl.contains('sh-view')) SJ.shViewBack();
      if (!steps) history.scrollRestoration = 'auto';
      later();
    });
    const mo = new MutationObserver(later);
    mo.observe(document.body, { attributes: true, attributeFilter: ['class'], childList: true });
    document.querySelectorAll('.modal-backdrop').forEach(m => mo.observe(m, { attributes: true, attributeFilter: ['class'] }));
    ['reportSheet', 'paSheet'].forEach(id => { const el = document.getElementById(id); if (el) mo.observe(el, { attributes: true, attributeFilter: ['hidden'] }); });
    const hud = document.getElementById('fsHud'); if (hud) mo.observe(hud, { attributes: true, attributeFilter: ['class'] });
  }

  function initScrollHelpers() {
    // Global top-right ✕ button & unified backdrop-click close handler for every modal
    document.addEventListener('click', (e) => {
      const btn = e.target.closest?.('[data-modal-close]');
      if (btn) { btn.closest?.('.modal-backdrop')?.classList.remove('open'); return; }
      if (e.target?.classList?.contains('modal-backdrop') && e.target.id !== 'cropModal') {
        e.target.classList.remove('open');
      }
    });

    const smoothTo = (el, top) => {
      try {
        if (el === window) {
          if (typeof window.scrollTo === 'function') window.scrollTo({ top, behavior: 'smooth' });
          else document.documentElement.scrollTop = top;
        } else if (typeof el.scrollTo === 'function') {
          el.scrollTo({ top, behavior: 'smooth' });
        } else {
          el.scrollTop = top;
        }
      } catch (_) {
        if (el !== window) el.scrollTop = top;
      }
    };

    const modalFabs = [];
    const makeFab = (cls) => {
      const wrap = document.createElement('div');
      wrap.className = cls;
      wrap.setAttribute('aria-label', L('스크롤 이동', 'Quick scroll', 'スクロール移動'));
      const bTop = document.createElement('button');
      bTop.type = 'button'; bTop.className = 'sfab-btn'; bTop.dataset.scrollDir = 'top';
      bTop.textContent = '↑'; bTop.title = L('맨 위로', 'Scroll to top', '一番上へ'); bTop.setAttribute('aria-label', bTop.title);
      const bBot = document.createElement('button');
      bBot.type = 'button'; bBot.className = 'sfab-btn'; bBot.dataset.scrollDir = 'bot';
      bBot.textContent = '↓'; bBot.title = L('맨 아래로', 'Scroll to bottom', '一番下へ'); bBot.setAttribute('aria-label', bBot.title);
      wrap.appendChild(bTop); wrap.appendChild(bBot);
      return { wrap, bTop, bBot };
    };

    const syncOne = (card, fab) => {
      if (!card || card.hidden || card.offsetParent === null) return;
      const sh = card.scrollHeight || 0, ch = card.clientHeight || 0, st = card.scrollTop || 0;
      const canScroll = sh > ch + 90;
      fab.wrap.classList.toggle('show', canScroll);
      card.classList.toggle('has-scroll-fab', canScroll);
      if (canScroll) {
        fab.bTop.disabled = st <= 20;
        fab.bBot.disabled = st + ch >= sh - 20;
      }
    };

    const containers = Array.from(document.querySelectorAll?.('.modal-card, #reportSheet') || []);
    containers.forEach((card) => {
      if (!card || card._scrollFab) return;
      const fab = makeFab('modal-scroll-fab');
      card._scrollFab = fab;
      card.appendChild(fab.wrap);
      fab.bTop.addEventListener('click', () => smoothTo(card, 0));
      fab.bBot.addEventListener('click', () => smoothTo(card, card.scrollHeight || 99999));
      let restT = 0;
      const rest = () => { clearTimeout(restT); fab.wrap.classList.remove('rest'); restT = setTimeout(() => fab.wrap.classList.add('rest'), 1600); };   // they lie over what the window shows: there while it scrolls, then out of the way
      fab.wrap.classList.add('rest');
      card.addEventListener('scroll', () => { syncOne(card, fab); rest(); }, { passive: true });
      modalFabs.push([card, fab]);
      if (typeof MutationObserver === 'function') {
        try {
          const mo = new MutationObserver(() => {
            if (card.lastElementChild !== fab.wrap) card.appendChild(fab.wrap);
            syncOne(card, fab);
          });
          mo.observe(card, { childList: true, subtree: true });
        } catch (_) {}
      }
    });

    // Floating top/bottom quick-scroll control for the main page
    let pageFab = null;
    const prevFab = document.getElementById('pageScrollFab');
    if (document.body && !(prevFab && prevFab.parentNode)) {
      pageFab = makeFab('page-scroll-fab');
      pageFab.wrap.id = 'pageScrollFab';
      document.body.appendChild(pageFab.wrap);
      pageFab.bTop.addEventListener('click', () => smoothTo(window, 0));
      pageFab.bBot.addEventListener('click', () => smoothTo(window, (document.documentElement?.scrollHeight || 99999)));
    }

    const syncScrollFabs = () => {
      modalFabs.forEach(([card, fab]) => syncOne(card, fab));
      if (pageFab) {
        const docEl = document.documentElement || {};
        const sh = docEl.scrollHeight || 0, ch = window.innerHeight || 0;
        const sy = window.scrollY ?? docEl.scrollTop ?? 0;
        const modalOpen = !!document.querySelector?.('#replaceConfirm, .modal-backdrop.open');
        const full = document.body?.classList?.contains('tank-full');
        const show = !modalOpen && !full && sh > ch + 260 && sy > 180;
        pageFab.wrap.classList.toggle('show', show);
        if (show) {
          pageFab.bTop.disabled = sy <= 24;
          pageFab.bBot.disabled = sy + ch >= sh - 24;
        }
      }
    };

    window.addEventListener('scroll', syncScrollFabs, { passive: true });
    // the page's up / down buttons lie over the list's own + and - buttons: they show while scrolling and step back when it stops
    let fabIdle = 0;
    window.addEventListener('scroll', () => {
      if (!pageFab) return;
      pageFab.wrap.classList.remove('idle'); clearTimeout(fabIdle);
      fabIdle = setTimeout(() => pageFab.wrap.classList.add('idle'), 1800);
    }, { passive: true });
    window.addEventListener('resize', syncScrollFabs, { passive: true });
    document.addEventListener('click', () => setTimeout(syncScrollFabs, 60));
    // Reset modal scroll position to top whenever any modal backdrop transitions to .open
    if (typeof MutationObserver === 'function') {
      try {
        Array.from(document.querySelectorAll?.('.modal-backdrop') || []).forEach(bd => {
          let wasOpen = bd.classList.contains('open');
          const mo = new MutationObserver(() => {
            const isOpen = bd.classList.contains('open');
            if (isOpen && !wasOpen) {
              const card = bd.querySelector?.('.modal-card');
              if (card) card.scrollTop = 0;
              setTimeout(syncScrollFabs, 40);
            }
            wasOpen = isOpen;
          });
          mo.observe(bd, { attributes: true, attributeFilter: ['class'] });
        });
      } catch (_) {}
    }
    syncScrollFabs();
    const syncScrollFabLabels = () => {
      const topLbl = L('맨 위로', 'Scroll to top', '一番上へ');
      const botLbl = L('맨 아래로', 'Scroll to bottom', '一番下へ');
      const navLbl = L('스크롤 이동', 'Quick scroll', 'スクロール移動');
      const allFabs = [...modalFabs.map(([, f]) => f), ...(pageFab ? [pageFab] : [])];
      allFabs.forEach(f => {
        f.wrap.setAttribute('aria-label', navLbl);
        f.bTop.title = topLbl; f.bTop.setAttribute('aria-label', topLbl);
        f.bBot.title = botLbl; f.bBot.setAttribute('aria-label', botLbl);
      });
    };
    SJ.syncScrollFabs = syncScrollFabs;
    SJ.syncScrollFabLabels = syncScrollFabLabels;
    SJ.buildSummaryText = buildSummaryText;
  }

  let _booted = false;
  // the phone's keyboard takes the lower half of the screen: the tank pinned at the top then left the field being typed in behind it, and no room for what it finds.
  // While one types, the tank scrolls with the page and the field goes to the top; in a window, the field comes out from behind its row of buttons
  function initTyping() {
    const vv = window.visualViewport, cl = document.body.classList; let field = null, least = 0, full = 0, wide = 0, t = 0, since = 0;
    const height = () => (vv ? vv.height : window.innerHeight);
    const shell = () => { const s = document.querySelector('.top-pinned-shell'); return s && s.getBoundingClientRect().height ? s : document.querySelector('.canvas-shell'); };   // (with the simulation tools open the picture is pinned by itself)
    const over = (a, c) => a.left < c.right && a.right > c.left;
    const end = () => {
      if (!cl.contains('typing')) return;
      const s = shell(), was = s ? Math.max(0, s.getBoundingClientRect().bottom) : 0;
      cl.remove('typing');
      if (s && !document.querySelector('.modal-backdrop.open') && !cl.contains('tank-full')) { const c = s.getBoundingClientRect(); if (c.width > window.innerWidth * 0.7 && c.bottom > was) window.scrollBy({ top: was - c.bottom, behavior: 'instant' }); }   // what was in sight stays in sight, under the tank that comes back
    };
    const fit = () => {
      if (!field || !field.isConnected || document.activeElement !== field) return;
      const h = height(), a = field.getBoundingClientRect(), top = vv ? vv.offsetTop : 0, smaller = h < least - 40; least = Math.min(least, h);
      if (h > least + 80 && (h > full - 60 || window.innerWidth !== wide)) { least = full = h; wide = window.innerWidth; end(); return; }   // the keyboard was put away (maybe with the phone turned meanwhile), the field still has the focus
      if (field.closest('.modal-backdrop')) {
        if (!smaller && Date.now() - since > 1000) return;
        const q = document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2);
        if (a.bottom > top + h || q !== field) field.scrollIntoView({ block: 'center', behavior: 'instant' });
        return;
      }
      const s = shell(); if (!s || s.contains(field) || cl.contains('tank-full')) return;
      if (cl.contains('typing') && !smaller) return;   // placed already: the page is the reader's to scroll (the address bar folding away changes the height too)
      if (!cl.contains('typing')) { const c = s.getBoundingClientRect(); if (!over(a, c) || h - c.height > 260) return; cl.add('typing'); }   // room enough for both
      const d = field.getBoundingClientRect().top - top - 12; if (Math.abs(d) > 4) window.scrollBy({ top: d, behavior: 'instant' });
    };
    const soon = () => { clearTimeout(t); t = setTimeout(fit, 80); };
    document.addEventListener('focusin', (e) => {
      const f = e.target; if (!f.matches?.('textarea, input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=file]):not([type=color])') || !window.matchMedia?.('(pointer: coarse)').matches) return;
      if (field !== f) { field = f; least = full = window.innerWidth === wide ? Math.max(full, height()) : height(); wide = window.innerWidth; }
      since = Date.now();
      soon(); setTimeout(fit, 400);
    });
    document.addEventListener('focusout', () => setTimeout(() => { if (document.activeElement !== field) { end(); field = null; } }, 200));   // (a list drawn anew may take the focus away and give it back)
    (vv || window).addEventListener('resize', soon);
  }
  function bootApp() {
    if (_booted || window.__sjMiss) return;   // a file of the page is missing: it loads again or says so (index.html). Opening half of it would put the example over the visitor's own tank
    _booted = true;
    const restored = restoreSavedSetup();
    if (restored && isTankEmpty() && tankBegun()) startDismissed = true;   // back to a tank half built: straight on with it, no start card
    if (!restored) { setEmptyTank(); state.cycleMaturity = 100; }
    bindEvents();
    SJ.bindShare(); SJ.bindList(); SJ.bindSlots(); SJ.bindTools?.();
    initScrollHelpers(); initTyping();
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      try {
        const hadCtrl = !!navigator.serviceWorker.controller;
        navigator.serviceWorker.register('/sw.js').catch(() => {});
        if (hadCtrl) {
          let swNotified = false;
          navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (swNotified) return;
            swNotified = true;
            window.__updCheck?.();   // the saved files were swapped; the page itself nearly always came fresh already, so only an old one is told
          });
        }
      } catch (_) {}
    }
    const syncNet = (silent) => {
      const off = navigator.onLine === false;
      document.body.classList.toggle('is-offline', off);
      if (silent) return;
      showToast(off
        ? L('📡 오프라인 모드예요 — 쇼핑 링크 외 시뮬레이션·계산기·관리 수첩은 그대로 쓸 수 있어요', '📡 You are offline — simulation, calculators and care notebook still work', '📡 オフラインです — シミュレーション・計算機・お世話ノートはそのまま使えます')
        : L('🌐 온라인으로 다시 연결됐어요', '🌐 Back online', '🌐 オンラインに復帰しました'), off ? 'warn' : 'ok');
    };
    window.addEventListener('offline', () => syncNet(false));
    window.addEventListener('online', () => syncNet(false));
    syncNet(true);
    setupLazyFind();
    document.getElementById('startOverlay').addEventListener('click', handleStartOverlayClick);
    document.getElementById('exampleBar').addEventListener('click', handleExampleBarClick);
    document.getElementById('simpleCard')?.addEventListener('click', handleSimpleCardClick);
    keepScreenOn();
    document.getElementById('btnCareHome')?.addEventListener('click', () => { setShView(''); document.querySelector('#simpleCard [data-view="sim"]')?.focus({ preventScroll: true }); });
    document.addEventListener('click', tourAuto);
    document.getElementById('btnSimpleHome')?.addEventListener('click', () => { window.sjTrack?.('simple_home', { act: 'back' }); setSimpleHome(true); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    if (FIRST_LOOK && !restored && !/[#&]s=/.test(location.hash || '')) { try { showExampleTank(); } catch (_) {} }   // (the simple home keeps it out of sight until a way to start is chosen)
    document.getElementById('shopView').addEventListener('click', handleGuideClick);
    document.getElementById('btnResumeGuide')?.addEventListener('click', (e) => { const st = SJ.GUIDE_STEPS[+e.currentTarget.dataset.step || 0]; state.guided = true; openShop(st.mode, st.tab); });
    initBackButton();
    recalcAndRenderAll(true);
    renderLogs();
    if (restored) { try { catchUpRealTime(); recalcAndRenderAll(false); } catch (_) {} }
    SJ.historyReset();   // the tank on screen is where undo starts: nothing has been done by hand yet
    bootDone = true;
    const shared = /[#&]s=/.test(location.hash || '');
    SJ.bindSharedLinks();
    if (shared) SJ.handleSharedLinkOnLoad();
    else setTimeout(() => SJ.handleFishLinkOnLoad(), 0);
    if (restored && !shared) setTimeout(() => showToast(L('📂 저장해 둔 세팅으로 열었어요', '📂 Opened your saved setup', '📂 保存した設定で開きました'), 'ok'), 400);
    requestAnimationFrame(mainLoop);
    // after the first tank frame is drawn; the photo look waits a moment for its pictures, so the drawn stand-ins do not flash first
    const revealBy = Date.now() + 1200;
    const reveal = () => { if (SJ.REAL_FX && SJ.realImgsPending?.() && Date.now() < revealBy) setTimeout(reveal, 50); else requestAnimationFrame(() => window.__sjReveal?.()); };
    requestAnimationFrame(reveal);
    const startAds = () => { try { initAds(); } catch (_) {} };
    if (typeof requestIdleCallback === 'function') requestIdleCallback(startAds, { timeout: 1500 });
    else setTimeout(startAds, 600);
  }
  Object.assign(SJ, {
    updateAllDisplays, renderLogs, openDetailModal, gearVisible, gearMoreBtn, gearShowBask, gearStepList,
    renderControlTab, renderCatalogList, drawAllThumbnails, setEmptyTank, isTankEmpty, needFind, recalcAndRenderAll,
    renderHomeStock, stagePan, renderPowerHTML, setupData, autoSaveOn, saveSetupNow, exportBackup, noFilesHere, showToKeep,
    buildBackupPayload, backupDataOk, importBackupText, renderPreviewBar, applySavedData, ownTank: () => { ownExample(); updateExampleBar(); }, favLoad, favSave, favToggle, isFav, ic
  });

  if (document.readyState && document.readyState !== 'loading') bootApp();
  else document.addEventListener('DOMContentLoaded', bootApp, { once: true });
  window.addEventListener('load', bootApp, { once: true });
})(typeof window !== 'undefined' ? (window.__SJ = window.__SJ || {}) : (globalThis.__SJ = globalThis.__SJ || {}));
