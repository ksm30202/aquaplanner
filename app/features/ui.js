// app/features/ui.js — Sujoda runtime module
(function (SJ) {
  'use strict';
  const {
    state, L, t, updateHistoryButtons, getLight, loc, CARE_PANELS, plantsNeedingTrim, syncPhoto, PHOTO_LEN, localTZ, sickCount, getTankDims, monthlyCostText, tankClock, renderFsHud, renderEvents, drawFlowBlueprintDiagram, renderGearGaps, SPECIES, sexCounts, sexDiffers, sexHintText, renderCompatDetailHTML, drawFishIllustration, sexTraits, HARDSCAPES, PLANTS, renderFitDetailHTML, drawHardscapeIllustration, drawPlantIllustration, BASK_IDS, FILTERS, getWavePump, getAirPump, getBaskLamp, renderShopChrome, syncWiringAuto, renderTankSizeHTML, renderTankAdviceHTML, renderSubstrateHTML, drawSubstrateSwatches, renderFiltrationCheckHTML, ensureCanisterPosKey, CANISTER_INTAKE_OPTS, CANISTER_OUTFLOW_OPTS, renderWavePumpHTML, renderAirPumpHTML, renderHeaterCardsHTML, roomTempC, ROOM_CHIPS, renderHeatHTML, LIGHTS, LIGHT_SPOTS_MAX, lightLevelFor, plantLightNeed, lightHintHTML, BASK_LAMPS, renderWiringGuideHTML, renderCompHTML, renderLayoutSpaceHTML, findPlacedItem, checkItemFit, FIT_LABEL, checkSpeciesCompat, COMPAT_LABEL, SCAPE_TPL, terrainProfile, getItemCm, sexLook, fishAgeOf, FIRST_LOOK, FISH_PROFILES, photo, showToast, applySetupPreset, markSetup, openPresetModal, historyCheckpoint, openShop, trackStockEvents, syncEntitiesWithStock, calculateEcosystem, renderTankSizeSection, renderSelectionBar, get2DTankBounds, powerRate, money, fmtVol, fmtTemp, fmtKg, heaterHours, heaterDutyLabel, getPowerDevices, rateNote, getSubstrate, substrateCalc, getHeater, heatCalc, renderPhotoBar, historyStep, confirmReplace, renderPresetModalHTML, drawAquarium2DScene, compAdvice, applyScapeTemplate, openPhotoGuide, loadPhotoFile, handlePhotoAction, bindCropEvents, renderProposalSheet, goHome, fsScrollTo, isSplitLayout, applySpeciesFix, applyGearAction, applyWiringClass, TANK_PRESETS, scrollUnderPinned, nextUid, findFreeNx, FLOAT_IDS, notifyLayoutChange, addIndividual, notifyFishChange, SUB_SHAPES, renderSubstrateCalcHTML, openCarePanel, reanchorClock, compactSpecies, evSnap, advanceSimulationHours, trackOnce, doWaterChange50, addLog, feedFish, scrapeAlgae, addEvent, trimPlants, fsEnter, fsExit, fsLayout, fsClose, fsOpen, fsInfoOpen, toItemLocal, FS_PAN, selectionKnobPos, ATTACHED_PLANTS, FLOAT_DRIFT, fsPanPhase, normDeg, endMultiSelect, handleSelectionBarClick, nudgeSelected, COMPACT_HOME, realTimeTick, updateEntities, syncHeldPoops, nvQualityTick, PRESET_GROUPS, previewPlants, floatingCover, plantDef, plantGrowthPerDay, GROW_BASE, growClass, stockingAt, handleGuideClick, catchUpRealTime
  } = SJ;

  // =========================================================================
  // 11. UI RENDERING, DETAIL MODAL & LANGUAGE SYNC
  // =========================================================================
  function applyLanguageStaticLabels() {
    document.documentElement.lang = state.lang;
    if (renderCare._l !== state.lang) { const first = !renderCare._l; renderCare._l = state.lang; if (first) { initCare(); initFind(); } else { renderCare(); if (document.getElementById('findModal').classList.contains('open')) renderFind(); } }
    document.getElementById('selLang').value = state.lang;
    document.querySelectorAll('[data-lang-pick]').forEach(b => { const on = b.dataset.langPick === state.lang; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    document.getElementById('txtBrandTitle').textContent = t('brandTitle');
    document.getElementById('txtBrandSub').textContent = t('brandSub');
    updateSlotsButton();
    { const hs = document.getElementById('btnHdrShare'); if (hs) hs.textContent = `🔗 ${L('공유', 'Share', '共有')}`; }
    document.getElementById('btnSaveLocal').textContent = t('save');
    document.getElementById('btnLoadLocal').textContent = t('load');
    // wider screens: just the icon (the name shows on hover); the phone ☰ menu shows the words too
    document.getElementById('btnBackupOut').innerHTML = `📤<span class="bk-txt"> ${L('백업 저장', 'Backup', 'バックアップ')}</span>`;
    document.getElementById('btnBackupIn').innerHTML = `📥<span class="bk-txt"> ${L('백업 열기', 'Restore', '復元')}</span>`;
    document.getElementById('lnkBackupOut').textContent = L('📤 백업 저장', '📤 Backup', '📤 バックアップ');
    document.getElementById('lnkBackupIn').textContent = L('📥 백업 열기', '📥 Restore', '📥 復元');
    ['btnBackupOut', 'btnBackupIn'].forEach((id, i) => { const t = i ? L('백업 파일 열기', 'Open a backup file', 'バックアップファイルを開く') : L('백업 파일로 저장', 'Save a backup file', 'バックアップファイルを保存'); const e = document.getElementById(id); e.title = t; e.setAttribute('aria-label', t); });
    document.getElementById('btnResetTank').textContent = t('reset');
    document.getElementById('txtStageTitle').textContent = t('stageTitle');
    document.getElementById('btnCollapseTank').textContent = state.tankCollapsed ? t('collapseOff') : t('collapseOn');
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
    if (hf) hf.textContent = L('탐어 물고기 찾기', 'Native Fish ID', '採集魚しらべ');
    if (hfg) hfg.textContent = L('채집한 토종어 종 판별', 'Identify caught species', '捕まえた魚を判別');
    const hsh = document.getElementById('txtHomeShare'), hshg = document.getElementById('txtHomeShareGo');
    if (hsh) hsh.textContent = L('공유 · 스펙카드', 'Share & Card', '共有・カード');
    if (hshg) hshg.textContent = L('링크 복사 · 카드 이미지', 'Link & spec card PNG', 'リンク・画像保存');
    { const bp = document.getElementById('btnPhoto'); bp.innerHTML = `📷<span class="vt-lbl">${L('사진', 'Photo', '写真')}</span>`; bp.title = L('사진으로 레이아웃 (밑그림)', 'Photo → layout (tracing)', '写真からレイアウト（下絵）'); bp.setAttribute('aria-label', bp.title); }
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
      vt('btnToggleGrid', '', state.showGrid ? L('눈금 안내 끄기', 'Hide grid', '目盛りを隠す') : L('눈금 안내 켜기', 'Show grid', '目盛りを表示'), state.showGrid, `📐<span class="vt-txt"> ${L('눈금', 'Grid', '目盛り')}</span>`);
      vt('btnZoomOut', '➖', L('축소', 'Zoom out', '縮小'));
      vt('btnZoomIn', '➕', L('확대', 'Zoom in', '拡大'));
      vt('btnFullTank', '', L('수조 전체 화면으로 보기', 'View the tank full screen', '水槽を全画面で見る'), undefined, `⛶<span class="vt-lbl">${L('전체', 'Full', '全画面')}</span>`);
      vt('btnNatural', '', SJ.NATURAL ? L('기본 화면으로 보기', 'Back to the classic view', 'いつもの表示に戻す') : L('자연 라이브뷰로 보기 (햇빛·물결 빛·깊이감)', 'Natural live view (sunlight, rippling light, depth)', 'ナチュラルライブビュー（光・ゆらめき・奥行き）'), SJ.NATURAL, `🌊<span class="vt-lbl">${L('자연광', 'Natural', '自然光')}</span>`);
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
      b.hidden = !(state.cycleMaturity < 100 && !Object.values(state.stockCounts).some(n => n > 0));
      b.textContent = L('🧪 암모니아 2ppm 넣기 · 물고기 없는 물잡이 (박테리아 먹이)', '🧪 Dose ammonia to 2 ppm · fishless cycle (feeds the bacteria)', '🧪 アンモニアを2ppm入れる · 魚なし立ち上げ（バクテリアの餌）');
    }
    document.getElementById('btnNewCycle').textContent = state.cycleMaturity < 100
      ? L(`🧫 물잡이 중 · 박테리아 ${Math.round(state.cycleMaturity)}% (보통 3~5주) · 누르면 다 잡힌 어항으로`, `🧫 Cycling · bacteria ${Math.round(state.cycleMaturity)}% (usually 3–5 weeks) · tap for a cycled tank`, `🧫 立ち上げ中 · バクテリア ${Math.round(state.cycleMaturity)}%（通常3〜5週）· タップで立ち上げ済みに`)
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
    document.getElementById('btnRealTime').textContent = state.realTime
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
    document.getElementById('btnWaterChange').title = L('물 50% 갈아 주기', 'Change 50% of the water', '水を50%換える');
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
    document.getElementById('btnPhoto').textContent = L('📷 사진', '📷 Photo', '📷 写真');
    ['btnUndo', 'btnRedo', 'btnPhoto'].forEach(id => { const el = document.getElementById(id); if (el && el.title) el.setAttribute('aria-label', el.title); });
    document.getElementById('txtTankInfoTitle').textContent = L('📐 어항 상세 정보', '📐 Tank Details', '📐 水槽の詳細');
    document.getElementById('btnCloseTankInfo').textContent = t('close');
    document.getElementById('txtGearCheckTitle').textContent = L('🧰 장비 점검', '🧰 Equipment Check', '🧰 機器チェック');

    document.getElementById('txtFlowTitle').textContent = t('flowTitle');
    document.getElementById('txtFlowLegend').textContent = t('flowLegend');
    document.getElementById('txtDiagTitle').textContent = t('diagTitle');
    document.getElementById('txtFooter').textContent = t('footer');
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
    document.getElementById('kpiTurnover').textContent = `${c.turnover}x / h`;
    document.getElementById('kpiFlowSub').textContent = isEn
      ? `Flow ${c.totalFlowLph} L/h · Bio ${c.bioCapacity}`
      : (isJa ? `流量 ${c.totalFlowLph} L/h · ろ過力 ${c.bioCapacity}` : `총 유량 ${c.totalFlowLph} L/h · 여과력 ${c.bioCapacity}`);

    document.getElementById('kpiDo').textContent = `${c.dissolvedO2} mg/L`;
    document.getElementById('kpiDoSub').textContent = isEn
      ? `${c.dissolvedO2 >= 5.5 ? 'O₂ Good' : 'O₂ Low'} · Algae ${Math.round(state.algaeLevel)}%`
      : (isJa ? `${c.dissolvedO2 >= 5.5 ? '酸素良好' : '酸素不足'} · コケ ${Math.round(state.algaeLevel)}%` : `${c.dissolvedO2 >= 5.5 ? '산소 양호' : '산소 부족'} · 이끼 ${Math.round(state.algaeLevel)}%`);

    document.getElementById('kpiStock').textContent = isEn
      ? `${c.stockingPct}% (${c.totalAnimals})`
      : (isJa ? `${c.stockingPct}% (${c.totalAnimals}匹)` : `${c.stockingPct}% (${c.totalAnimals}마리)`);

    document.getElementById('kpiStockSub').textContent = c.stockingPct > 100
      ? (isEn ? 'Overstocked' : (isJa ? '過密注意' : '과밀 주의'))
      : (c.stockingPct > 75
        ? (isEn ? 'Near limit' : (isJa ? '適正上限' : '적정 상한'))
        : (isEn ? 'Comfortable density' : (isJa ? 'ゆとりある生体密度' : '여유로운 생태 밀도')));

    document.getElementById('kpiPower').textContent = `${c.totalWatts}W · ${monthlyCostText()}`;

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
      chem.push(chip(`🌡️ ${fmtTemp(c.temp)}`, (c.temp < 14 || c.temp > 31) ? 'warn' : 'ok'));
      chem.push(chip(`pH ${c.ph}`, (c.ph < 5.5 || c.ph > 8.6) ? 'warn' : 'ok'));
      if (c.totalFish > 0) chem.push(chip(`${L('수용', 'Stock', '収容')} ${c.stockingPct}%`, lv(c.stockingPct, 80, 105)));
      if (state.ammonia >= 0.05) chem.push(chip(`NH₃ ${state.ammonia.toFixed(2)}`, lv(state.ammonia, 0.25, 1)));
      if (state.nitrite >= 0.05) chem.push(chip(`NO₂ ${state.nitrite.toFixed(2)}`, lv(state.nitrite, 0.25, 1)));
      chem.push(chip(`NO₃ ${Math.round(state.nitrate)}`, lv(state.nitrate, 40, 80)));
      chem.push(chip(`${L('이끼', 'Algae', 'コケ')} ${Math.round(state.algaeLevel)}%`, lv(state.algaeLevel, 30, 60)));
      { const nS = sickCount(); if (nS) chem.push(chip(`🤒 ${nS}`, Object.values(state.fishSick).some(x => x.sev >= 0.6) ? 'bad' : 'warn')); }
      if ((state.detritus || 0) >= 15) chem.push(chip(`${L('찌꺼기', 'Waste', '汚れ')} ${Math.round(state.detritus)}%`, lv(state.detritus, 45, 75)));
      document.getElementById('chemSummary').innerHTML = chem.join('');
      const dg = state.computed.diagnostics || [];
      const nb = dg.filter(d => d.level === 'bad').length, nw = dg.filter(d => d.level === 'warn').length;
      const rb = document.getElementById('btnReport');
      rb.textContent = nb ? `🩺 ${L('위험', 'Alert', '危険')} ${nb}` : (nw ? `🩺 ${L('주의', 'Check', '注意')} ${nw}` : `🩺 ${L('양호', 'OK', '良好')}`);
      rb.className = 'ts-report' + (nb ? ' bad' : (nw ? ' warn' : ''));
      rb.title = L('진단 리포트 열기', 'Open the tank report', '診断レポートを開く');
      document.body.classList.toggle('has-alert', nb > 0 || nw > 0);
      document.body.classList.toggle('has-bad', nb > 0);
    }
    renderFsHud();
    document.getElementById('chemNh3').textContent = isEn ? `NH₃: ${state.ammonia.toFixed(2)} ppm` : (isJa ? `NH₃ アンモニア: ${state.ammonia.toFixed(2)} ppm` : `NH₃ 암모니아: ${state.ammonia.toFixed(2)} ppm`);
    document.getElementById('chemNo2').textContent = isEn ? `NO₂: ${state.nitrite.toFixed(2)} ppm` : (isJa ? `NO₂ 亜硝酸: ${state.nitrite.toFixed(2)} ppm` : `NO₂ 아질산: ${state.nitrite.toFixed(2)} ppm`);
    document.getElementById('chemNo3').textContent = isEn ? `NO₃: ${state.nitrate.toFixed(1)} ppm` : (isJa ? `NO₃ 硝酸塩: ${state.nitrate.toFixed(1)} ppm` : `NO₃ 질산염: ${state.nitrate.toFixed(1)} ppm`);
    document.getElementById('chemAlgae').textContent = isEn ? `🟢 Algae: ${Math.round(state.algaeLevel)}%` : (isJa ? `🟢 コケ: ${Math.round(state.algaeLevel)}%` : `🟢 이끼: ${Math.round(state.algaeLevel)}%`);

    document.getElementById('stageZoomBadge').textContent = t('zoomLabel')(state.zoom);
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
  }

  function renderLogs() {
    const box = document.getElementById('logBox');
    if (!box) return;
    box.innerHTML = state.logs.map(l => `<div>${typeof l === 'string' ? l : `[${l.s}] ${t(l.k)}`}</div>`).join('');
  }

  function openDetailModal(kind, id) {
    const modal = document.getElementById('detailModal');
    const titleEl = document.getElementById('detailModalTitle');
    const bodyEl = document.getElementById('detailModalBody');
    if (!modal || !titleEl || !bodyEl) return;
    state.detailOpen = { kind, id };

    const isEn = state.lang === 'en';
    const isJa = state.lang === 'ja';

    if (kind === 'fish') {
      const sp = SPECIES.find(s => s.id === id);
      if (!sp) return;
      const cnt = state.stockCounts[sp.id] || 0;
      titleEl.textContent = `🐟 ${loc(sp.name)}`;
      const flowText = sp.flowPref === 'low'
        ? (isEn ? 'Low / Gentle' : (isJa ? '弱流（穏やか）' : '약한 수류 선호'))
        : (sp.flowPref === 'high'
          ? (isEn ? 'High / Stream' : (isJa ? '強流（渓流）' : '강한 여울 수류 선호'))
          : (isEn ? 'Moderate' : (isJa ? '中程度の水流' : '보통~약한 수류')));
      const dietText = sp.diet === 'carnivore'
        ? (isEn ? 'Carnivore' : (isJa ? '肉食性' : '육식성'))
        : (sp.diet === 'herbivore' ? (isEn ? 'Herbivore / Algae' : (isJa ? '草食・コケ食' : '초식·이끼식')) : (isEn ? 'Omnivore' : (isJa ? '雑食性' : '잡식성')));

      bodyEl.innerHTML = `
        <div class="detail-hero">
          <canvas id="detailArtCanvas" class="detail-canvas" width="336" height="252"></canvas>
          <div>
            <div style="font-size:15px;font-weight:800;">${loc(sp.name)}</div>
            <div style="font-size:12px;color:var(--teal);margin-top:3px;">${isEn ? 'Current in tank' : (isJa ? '現在の導入数' : '현재 수조 입수')}: <strong>${cnt}</strong>${cnt ? (() => { const c = sexCounts(sp.id); const pg = Object.keys(state.fishPreg || {}).filter(k => k.startsWith(sp.id + '_')).length; return ` · <span class="sx-m">♂${c.m}</span> <span class="sx-f">♀${c.f}</span>${c.fry ? ` · ${L('새끼', 'young', '稚魚')} ${c.fry}` : ''}${pg ? ` · ${L('임신·포란', 'carrying', '妊娠・抱卵')} ${pg}` : ''}`; })() : ''}</div>
          </div>
        </div>
        <div class="detail-sex">
          <div class="detail-sex-title">♂♀ ${L('암수 구별', 'Telling males from females', 'オス・メスの見分け方')}</div>
          ${sexDiffers(sp) ? `<div class="detail-sex-art"><figure><canvas id="detailSexM" width="220" height="140"></canvas><figcaption class="sx-m">♂ ${L('수컷', 'Male', 'オス')}</figcaption></figure><figure><canvas id="detailSexF" width="220" height="140"></canvas><figcaption class="sx-f">♀ ${L('암컷', 'Female', 'メス')}</figcaption></figure></div>` : ''}
          <div class="detail-sex-text">${sexHintText(sp)}</div>
        </div>
        <div class="detail-grid">
          <div class="detail-stat"><div class="detail-stat-k">${isEn ? 'Adult Size' : (isJa ? '体長目安' : '성어 크기')}</div><div class="detail-stat-v">${sp.sizeCm} cm</div></div>
          <div class="detail-stat"><div class="detail-stat-k">${isEn ? 'Temp Range' : (isJa ? '適正水温' : '적정 수온')}</div><div class="detail-stat-v">${sp.temp[0]} ~ ${sp.temp[1]} °C</div></div>
          <div class="detail-stat"><div class="detail-stat-k">${isEn ? 'pH Range' : (isJa ? '適正pH' : '적정 pH')}</div><div class="detail-stat-v">${sp.ph[0]} ~ ${sp.ph[1]}</div></div>
          <div class="detail-stat"><div class="detail-stat-k">${isEn ? 'Flow & Diet' : (isJa ? '水流・食性' : '수류 & 식성')}</div><div class="detail-stat-v">${flowText} · ${dietText}</div></div>
        </div>
        ${renderCompatDetailHTML(sp)}
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;">
          <button type="button" class="btn btn-sm" data-modal-fish-delta="-1" data-modal-fish-id="${sp.id}">－ 1</button>
          <button type="button" class="btn btn-sm sx-m" data-modal-fish-sex="m" data-modal-fish-id="${sp.id}">＋ ♂</button>
          <button type="button" class="btn btn-sm sx-f" data-modal-fish-sex="f" data-modal-fish-id="${sp.id}">＋ ♀</button>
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
      [['detailSexM', 'm'], ['detailSexF', 'f']].forEach(([cid, sx]) => {   // adult male and female side by side
        const cv = document.getElementById(cid); if (!cv) return;
        const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.save(); g.translate(cv.width / 2, cv.height / 2);
        const T = sexTraits(sp, sx, true, null);
        const look = Object.assign({}, sp, { _prof: T.prof || undefined, _marks: T.marks || undefined, _plain: !!T.plain, color: T.color || sp.color, finColor: T.fin || sp.finColor });
        const k = Math.min(1.15, T.scale);
        drawFishIllustration(g, look, cv.width * 0.8 * k, cv.height * 0.8 * k);
        g.restore();
      });
    } else {
      const item = kind === 'hardscape' ? HARDSCAPES.find(h => h.id === id) : PLANTS.find(p => p.id === id);
      if (!item) return;
      const cnt = kind === 'hardscape' ? state.hardscapeItems.filter(x => x.id === id).length : (state.plantCounts[id] || 0);
      titleEl.textContent = `${kind === 'hardscape' ? '🪨' : '🌿'} ${loc(item.name)}`;
      bodyEl.innerHTML = `
        <div class="detail-hero">
          <canvas id="detailArtCanvas" class="detail-canvas" width="336" height="252"></canvas>
          <div>
            <div style="font-size:15px;font-weight:800;">${loc(item.name)}</div>
            <div style="font-size:12px;color:var(--muted);margin-top:4px;">${loc(item.desc)}</div>
            <div style="font-size:12px;color:var(--teal);margin-top:4px;">${isEn ? 'Placed count' : (isJa ? '配置数' : '현재 배치 수')}: <strong>${cnt}</strong></div>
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
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:4px;">
          <button type="button" class="btn btn-sm" data-modal-layout-delta="-1" data-modal-layout-kind="${kind}" data-modal-layout-id="${id}">－ 1</button>
          <button type="button" class="btn btn-primary btn-sm" data-modal-layout-delta="1" data-modal-layout-kind="${kind}" data-modal-layout-id="${id}">＋ 1</button>
        </div>
      `;
      modal.classList.add('open');
      const dCvs = document.getElementById('detailArtCanvas');
      if (dCvs) {
        const dCtx = dCvs.getContext('2d');
        dCtx.clearRect(0, 0, dCvs.width, dCvs.height);
        dCtx.save();
        dCtx.translate(dCvs.width / 2, dCvs.height / 2);
        if (kind === 'hardscape') drawHardscapeIllustration(dCtx, id, dCvs.width * 0.72, dCvs.height * 0.72);
        else drawPlantIllustration(dCtx, id, dCvs.width * 0.72, dCvs.height * 0.72);
        dCtx.restore();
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

  function renderControlTab() {
    const container = document.getElementById('tabContent');
    if (!container) return;
    // park the flow card before the tab HTML is replaced, so it isn't destroyed with it
    const flowCard = document.getElementById('flowCard');
    if (flowCard && flowCard.parentElement?.id !== 'flowParking') document.getElementById('flowParking').appendChild(flowCard);
    const isEn = state.lang === 'en';
    const isJa = state.lang === 'ja';

    renderShopChrome();
    syncWiringAuto();

    if (state.mainTab === 'tank') {
      container.innerHTML = renderTankSizeHTML() + `
        <div class="section-block">
          <div class="section-label"><span>💧 ${L('물 높이 (수위)', 'Water level', '水位')}</span><span id="txtWaterLevel">${Math.round((state.waterLevel ?? 1) * 100)}%</span></div>
          <input id="rngWaterLevel" type="range" min="40" max="100" step="5" value="${Math.round((state.waterLevel ?? 1) * 100)}">
          <div class="item-spec">${L('물고기 수조는 보통 가득(100%), 거북이 수조는 육지를 물 위로 내고 탈출을 막으려고 60~75% 정도로 채워요.', 'Fish tanks are usually full; turtle tanks are often filled 60–75% so the land sits above water and turtles cannot climb out.', '魚の水槽は満水、カメの水槽は陸地を水上に出し脱走を防ぐため60〜75%程度。')}</div>
        </div>` + renderTankAdviceHTML();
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
            if (f.type === 'sponge') {
              return `
                <div class="gear-pos-box">
                  <div class="field">
                    <label>🫧 ${fName}</label>
                    <select id="selSpongePos">
                      <option value="left_rear" ${state.filterPositions.sponge_pos === 'left_rear' ? 'selected' : ''}>${isEn ? 'Left Rear' : (isJa ? '左奥' : '좌측 후면')}</option>
                      <option value="center_rear" ${state.filterPositions.sponge_pos === 'center_rear' ? 'selected' : ''}>${isEn ? 'Center Rear' : (isJa ? '中央奥' : '중앙 후면')}</option>
                      <option value="right_rear" ${state.filterPositions.sponge_pos === 'right_rear' ? 'selected' : ''}>${isEn ? 'Right Rear' : (isJa ? '右奥' : '우측 후면')}</option>
                    </select>
                  </div>
                </div>
              `;
            }
            if (f.type === 'hob') {
              return `
                <div class="gear-pos-box">
                  <div class="field">
                    <label>💧 ${fName}</label>
                    <select id="selHobPos">
                      <option value="rear_center" ${state.filterPositions.hob_pos === 'rear_center' ? 'selected' : ''}>${isEn ? 'Rear Center' : (isJa ? '背面中央' : '뒷면 중앙')}</option>
                      <option value="rear_left" ${state.filterPositions.hob_pos === 'rear_left' ? 'selected' : ''}>${isEn ? 'Rear Left' : (isJa ? '背面左' : '뒷면 좌측')}</option>
                      <option value="rear_right" ${state.filterPositions.hob_pos === 'rear_right' ? 'selected' : ''}>${isEn ? 'Rear Right' : (isJa ? '背面右' : '뒷면 우측')}</option>
                    </select>
                  </div>
                </div>
              `;
            }
            if (f.type === 'internal') {
              return `
                <div class="gear-pos-box">
                  <div class="field">
                    <label>🌊 ${fName}</label>
                    <select id="selInternalPos">
                      <option value="right_to_left" ${state.filterPositions.internal_pos === 'right_to_left' ? 'selected' : ''}>${isEn ? 'Right → Left' : (isJa ? '右 → 左' : '우측 → 좌측')}</option>
                      <option value="left_to_right" ${state.filterPositions.internal_pos === 'left_to_right' ? 'selected' : ''}>${isEn ? 'Left → Right' : (isJa ? '左 → 右' : '좌측 → 우측')}</option>
                    </select>
                  </div>
                  <div class="field"><label>${isEn ? 'Outlet height' : (isJa ? '排水口の高さ' : '출수구 높이')}</label><select id="selInternalH">${[['top', L('수면 가까이', 'Near the surface', '水面近く')], ['mid', L('중간', 'Mid-water', '中層')], ['low', L('아래쪽', 'Low', '下層')]].map(([id, lb]) => `<option value="${id}" ${(state.filterPositions.internal_h || 'top') === id ? 'selected' : ''}>${lb}</option>`).join('')}</select></div>
                </div>
              `;
            }
            if (f.type === 'overhead') {
              return `
                <div class="gear-pos-box">
                  <div style="font-size:12px;font-weight:700;color:var(--c-sky);">🏗️ ${fName}</div>
                  <div class="grid-2">
                    <div class="field"><label>${isEn ? 'Intake' : (isJa ? '入水' : '입수')}</label><select id="selOverheadIn"><option value="left" ${state.filterPositions.overhead_intake === 'left' ? 'selected' : ''}>Left / 左 / 좌</option><option value="right" ${state.filterPositions.overhead_intake === 'right' ? 'selected' : ''}>Right / 右 / 우</option></select></div>
                    <div class="field"><label>${isEn ? 'Outflow' : (isJa ? '排水' : '출수')}</label><select id="selOverheadOut"><option value="right" ${state.filterPositions.overhead_outflow === 'right' ? 'selected' : ''}>Right / 右 / 우</option><option value="left" ${state.filterPositions.overhead_outflow === 'left' ? 'selected' : ''}>Left / 左 / 좌</option></select></div>
                  </div>
                </div>
              `;
            }
            if (f.type === 'sump') {
              return `
                <div class="gear-pos-box">
                  <div style="font-size:12px;font-weight:700;color:var(--c-sky);">🏛️ ${fName}</div>
                  <div class="grid-2">
                    <div class="field"><label>${isEn ? 'Overflow' : (isJa ? '入水' : '입수')}</label><select id="selSumpIn"><option value="left" ${state.filterPositions.sump_intake === 'left' ? 'selected' : ''}>Left / 左 / 좌</option><option value="right" ${state.filterPositions.sump_intake === 'right' ? 'selected' : ''}>Right / 右 / 우</option></select></div>
                    <div class="field"><label>${isEn ? 'Return' : (isJa ? '排水' : '출수')}</label><select id="selSumpOut"><option value="right" ${state.filterPositions.sump_outflow === 'right' ? 'selected' : ''}>Right / 右 / 우</option><option value="left" ${state.filterPositions.sump_outflow === 'left' ? 'selected' : ''}>Left / 左 / 좌</option></select></div>
                    <div class="field"><label>${isEn ? 'Outlet height' : (isJa ? '排水口の高さ' : '출수구 높이')}</label><select id="selSumpH">${[['top', L('수면 가까이', 'Near the surface', '水面近く')], ['mid', L('중간', 'Mid-water', '中層')], ['low', L('아래쪽', 'Low', '下層')]].map(([id, lb]) => `<option value="${id}" ${(state.filterPositions.sump_h || 'top') === id ? 'selected' : ''}>${lb}</option>`).join('')}</select></div>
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
            <span id="txtHeatTemp">${state.computed.temp}°C</span>
          </div>
          <div class="grid-2" id="heaterGrid">
            ${renderHeaterCardsHTML()}
          </div>
        </div>
        <div class="section-block">
          <div class="section-label"><span>🏠 ${L('실내 온도', 'Room temperature', '室温')}</span><span id="txtRoomTemp">${roomTempC()}°C</span></div>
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
          <div class="gear-note">${L('켜기·끄기와 점등 시간은 수조 아래 💡 버튼에서 바로 바꿀 수 있어요.', 'Turn the lights on/off and set the timer from the 💡 button under the tank.', '点灯・消灯と点灯時間は水槽下の💡ボタンからすぐ変えられます。')}</div>
          <div class="grid-2">
            ${gearVisible('light', LIGHTS, (l) => { if (l.id === 'off') return 3; const lv = lightLevelFor(l), need = plantLightNeed(); return !lv ? 2 : (need ? (lv >= need ? 0 : 1) : (lv <= 2 ? 0 : 1)); }).map(l => `
              <button type="button" class="choice-card ${state.lightId === l.id ? 'active' : ''}" data-light-id="${l.id}">
                <span class="choice-title">${state.lightId === l.id ? '✅ ' : ''}${loc(l.name)}</span>
                <span class="choice-meta">${l.watts}W</span>
                ${lightHintHTML(l)}
              </button>
            `).join('')}
          </div>
          ${gearMoreBtn('light', LIGHTS.length)}
        </div>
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
        </div>
        <div class="section-block">
          <div class="section-label"><span>🧪 ${L('액체비료', 'Liquid fertiliser', '液体肥料')}</span><span>${state.liquidFert ? 'ON' : 'OFF'}</span></div>
          <button id="btnToggleFert" type="button" class="btn btn-sm ${state.liquidFert ? 'btn-teal active' : ''}" style="margin-top:4px;">
            🧪 ${isEn ? 'Liquid Fertilizer' : (isJa ? '液体肥料' : '종합 액체비료')}: ${state.liquidFert ? 'ON' : 'OFF'}
          </button>
        </div>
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
      container.innerHTML = `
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
        { id: 'hard', label: `🪨 ${L('유목·돌·장식·비오톱 전체', 'All wood, stone, decor & biotope', '流木・石・装飾・ビオトープすべて')} (${HARDSCAPES.length})` },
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
      container.innerHTML = `
        ${renderCompHTML()}
        <div class="filter-bar">
          <label class="sr-only" for="selLayoutCat">${L('분류', 'Category', '分類')}</label>
          <select id="selLayoutCat" class="filter-select">${cats.map(c => `<option value="${c.id}" ${state.layoutCat === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}</select>
          <button type="button" class="filter-toggle ${state.plantNoCo2Only ? 'on' : ''}" data-plant-noco2="1" aria-pressed="${state.plantNoCo2Only ? 'true' : 'false'}">${state.plantNoCo2Only ? '✅' : '🌱'} ${L('CO₂ 불필요', 'No CO₂', 'CO₂不要')}</button>
          <button type="button" class="filter-toggle ${state.plantLightOkOnly ? 'on' : ''}" data-plant-lightok="1" aria-pressed="${state.plantLightOkOnly ? 'true' : 'false'}">${state.plantLightOkOnly ? '✅' : '💡'} ${L('내 조명 적합', 'Fits light', '照明に適合')}</button>
        </div>
        ${renderLayoutSpaceHTML()}
        <div class="search-wrap">
          <input id="inpLayoutSearch" type="text" placeholder="${isEn ? '🔍 Search wood, stone, plants...' : (isJa ? '🔍 流木・石・水草を検索...' : '🔍 유목 · 수석 · 수초 이름 검색...')}" value="${escAttr(state.layoutSearch)}">
          <button type="button" class="search-clear" data-clear-search="layout" aria-label="Clear" ${state.layoutSearch ? '' : 'hidden'}>✕</button>
        </div>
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
      const escAttr = (s) => String(s || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
      container.innerHTML = `
        <div class="filter-bar">
          <label class="sr-only" for="selFishCat">${L('분류', 'Category', '分類')}</label>
          <select id="selFishCat" class="filter-select">${fishTabs.map(ft => `<option value="${ft.id}" ${state.fishCat === ft.id ? 'selected' : ''}>${ft.label}</option>`).join('')}</select>
          <button type="button" class="filter-toggle ${state.fishCompatOnly ? 'on' : ''}" data-fish-compat-toggle="1" aria-pressed="${state.fishCompatOnly ? 'true' : 'false'}">${state.fishCompatOnly ? '✅' : '⬜'} ${L('궁합 맞는 것만', 'Compatible only', '相性◎のみ')}</button>
          <button type="button" class="filter-toggle on" data-tools-open="recommend">✨ ${L('합사 추천', 'Suggest tankmates', '混泳おすすめ')}</button>
        </div>
        <div class="quick-chips">${fTags.map(([k, lb]) => `<button type="button" class="q-chip ${state.fishTag === k ? 'on' : ''}" data-fish-tag="${k}">${lb}</button>`).join('')}</div>
        <div class="search-wrap">
          <input id="inpFishSearch" type="text" placeholder="${isEn ? '🔍 Search fish, shrimp, snail...' : (isJa ? '🔍 生体を検索...' : '🔍 한국 민물고기 · 열대어 · 새우 검색...')}" value="${escAttr(state.fishSearch)}">
          <button type="button" class="search-clear" data-clear-search="fish" aria-label="Clear" ${state.fishSearch ? '' : 'hidden'}>✕</button>
        </div>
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

  function renderCatalogList() {
    const listEl = document.getElementById('catalogList');
    if (!listEl) return;
    const emptyHTML = `<div class="diag-item" style="display:flex;align-items:center;justify-content:space-between;gap:8px;"><span>${L('조건에 맞는 항목이 없습니다.', 'No matching items.', '該当する項目がありません。')}</span><button type="button" class="btn btn-sm" data-reset-filters="1">${L('필터 초기화', 'Reset filters', '条件をリセット')}</button></div>`;
    const BEGINNER_SPECIES = new Set(['tr_neon', 'tr_cardinal', 'tr_ember', 'tr_guppy', 'tr_guppy_fancy', 'tr_platy', 'tr_zebra_danio', 'tr_white_cloud', 'tr_harlequin', 'tr_cory_panda', 'tr_cory_bronze', 'tr_cory_sterbai', 'tr_otocinclus', 'tr_cherry_barb', 'tr_black_molly', 'tr_betta', 'sh_cherry', 'sh_yellow', 'sh_blue_velvet', 'sh_amano', 'sh_nerite', 'sh_horn_snail', 'kr_medaka', 'wn_jp_medaka_youkihi']);
    const ALGAE_SPECIES = new Set(['tr_otocinclus', 'tr_ancistrus', 'tr_sae', 'tr_hillstream', 'tr_clown_pleco', 'sh_amano', 'sh_cherry', 'sh_yellow', 'sh_blue_velvet', 'sh_kr_shrimp', 'sh_nerite', 'sh_horn_snail', 'sh_apple_snail', 'sh_kr_snail', 'sh_kr_mud_snail']);

    if (state.mainTab === 'layout') {
      const tankLv = lightLevelFor(getLight(), state.lightBrightness);
      const allEntries = [
        ...HARDSCAPES.map(h => ({ ...h, kind: 'hardscape', catKey: h.cat })),
        ...PLANTS.map(p => ({ ...p, kind: 'plant', catKey: p.zone }))
      ].filter(item => {
        if (state.layoutCat === 'plants' ? item.kind !== 'plant' : state.layoutCat === 'hard' ? item.kind !== 'hardscape' : (state.layoutCat !== 'all' && item.catKey !== state.layoutCat)) return false;
        if (state.plantNoCo2Only && (item.kind !== 'plant' || item.co2Need?.en !== 'Optional')) return false;
        if (state.plantLightOkOnly && (item.kind !== 'plant' || plantLightNeed(item) > tankLv)) return false;
        if (state.layoutSearch) {
          const q = state.layoutSearch.toLowerCase();
          const matchAny = [item.name?.ko, item.name?.en, item.name?.ja, item.desc?.ko, item.desc?.en, item.desc?.ja]
            .some(str => (str || '').toLowerCase().includes(q));
          if (!matchAny) return false;
        }
        return true;
      });

      listEl.innerHTML = pageSlice(allEntries, 'layout:' + state.layoutCat + ':' + state.layoutSearch + ':' + !!state.plantNoCo2Only + ':' + !!state.plantLightOkOnly).map(item => {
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
        return `
          <div class="catalog-item ${count > 0 ? 'has-count' : ''} ${fit.level === 'bad' ? 'compat-bad' : ''} ${isSel ? 'is-selected' : ''}" data-detail-kind="${item.kind}" data-detail-id="${item.id}">
            <div class="item-left">
              <canvas class="item-thumb" width="144" height="114" data-thumb-kind="${item.kind}" data-thumb-id="${item.id}"></canvas>
              <div class="item-info">
                <div class="item-name">${fit.level === 'ok' ? '' : `<span class="compat-badge ${fit.level}">${FIT_LABEL[fit.level](item.kind)}</span>`}${loc(item.name)}</div>
                <div class="item-spec">${specText}</div>
                ${issue ? `<div class="item-compat ${issue.level}">${issue.text}</div>` : ''}
              </div>
            </div>
            <div class="counter-box">
              <button type="button" class="cnt-btn" data-layout-delta="-1" data-layout-kind="${item.kind}" data-layout-id="${item.id}">－</button>
              <span class="cnt-val">${count}</span>
              <button type="button" class="cnt-btn" data-layout-delta="1" data-layout-kind="${item.kind}" data-layout-id="${item.id}">＋</button>
            </div>
          </div>
        `;
      }).join('') || emptyHTML;
    } else if (state.mainTab === 'fish') {
      const rows = SPECIES.filter(sp => {
        if (state.fishCat !== 'all' && sp.cat !== state.fishCat) return false;
        if (state.fishTag === 'beginner' && !BEGINNER_SPECIES.has(sp.id)) return false;
        if (state.fishTag === 'algae' && !ALGAE_SPECIES.has(sp.id)) return false;
        if (state.fishTag === 'school' && !sp.schooling) return false;
        if (state.fishTag === 'nano' && sp.sizeCm > 4.0) return false;
        if (state.fishSearch) {
          const q = state.fishSearch.toLowerCase();
          const matchAny = [sp.name?.ko, sp.name?.en, sp.name?.ja].some(str => (str || '').toLowerCase().includes(q));
          if (!matchAny) return false;
        }
        return true;
      })
        .map(sp => ({ sp, compat: checkSpeciesCompat(sp) }))
        .filter(r => !state.fishCompatOnly || r.compat.level === 'ok' || (state.stockCounts[r.sp.id] || 0) > 0);
      // already in the tank first, then good matches, then the ones to be careful with, the not-recommended last (each keeps the usual order)
      const rank = (r) => (state.stockCounts[r.sp.id] || 0) > 0 ? 0 : ({ ok: 1, warn: 2, bad: 3 }[r.compat.level] ?? 2);
      rows.sort((a, b) => rank(a) - rank(b));

      listEl.innerHTML = pageSlice(rows, 'fish:' + state.fishCat + ':' + state.fishSearch + ':' + state.fishCompatOnly + ':' + (state.fishTag || '')).map(({ sp, compat }) => {
        const count = state.stockCounts[sp.id] || 0;
        const issue = compat.reasons.find(r => r.level === compat.level) || compat.reasons.find(r => r.level === 'info');
        return `
          <div class="catalog-item ${count > 0 ? 'has-count' : ''} ${compat.level === 'bad' ? 'compat-bad' : ''}" data-detail-kind="fish" data-detail-id="${sp.id}">
            <div class="item-left">
              <canvas class="item-thumb" width="144" height="114" data-thumb-kind="fish" data-thumb-id="${sp.id}"></canvas>
              <div class="item-info">
                <div class="item-name"><span class="compat-badge ${compat.level}">${COMPAT_LABEL[compat.level]()}</span>${loc(sp.name)}</div>
                <div class="item-spec">${sp.sizeCm}cm · ${sp.temp[0]}~${sp.temp[1]}°C · pH ${sp.ph[0]}~${sp.ph[1]}</div>
                ${issue ? `<div class="item-compat ${issue.level}">${issue.text}</div>` : ''}
              </div>
            </div>
            <div class="counter-col">
              <div class="counter-box">
                <button type="button" class="cnt-btn" data-fish-delta="-1" data-fish-id="${sp.id}" aria-label="${L('하나 빼기', 'Remove one', '1匹減らす')}">－</button>
                <span class="cnt-val">${count}</span>
                <button type="button" class="cnt-btn" data-fish-delta="1" data-fish-id="${sp.id}" aria-label="${L('하나 더하기', 'Add one', '1匹増やす')}">＋</button>
              </div>
              <div class="counter-sex">
                <button type="button" class="cnt-btn sx-btn sx-m" data-fish-sex="m" data-fish-id="${sp.id}" title="${L('수컷 1마리 더하기', 'Add a male', 'オスを1匹増やす')}">+♂</button>
                <button type="button" class="cnt-btn sx-btn sx-f" data-fish-sex="f" data-fish-id="${sp.id}" title="${L('암컷 1마리 더하기', 'Add a female', 'メスを1匹増やす')}">+♀</button>
                ${(sp.schooling || sp.cat === 'shrimp') ? `<button type="button" class="cnt-btn sx-btn sx-bulk" data-fish-delta="5" data-fish-id="${sp.id}" title="${L('5마리 한 번에 추가', 'Add 5 at once', '5匹まとめて追加')}">+5</button>` : ''}
              </div>
              ${count ? (() => { const c = sexCounts(sp.id); return `<div class="counter-sexn"><span class="sx-m">♂${c.m}</span> <span class="sx-f">♀${c.f}</span></div>`; })() : ''}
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
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let i = 0; i <= 40; i++) ctx.lineTo(i / 40 * W, floorY(i / 40));
    ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = '#3b3f4a'; ctx.fill();
    rows.filter(r => !tall(r)).forEach(r => item('plant', r[0], r[1], r[2], true));
  }
  function drawThumb(cvs) {
    {
      const ctx = cvs.getContext('2d');
      const kind = cvs.dataset.thumbKind;
      const id = cvs.dataset.thumbId;
      ctx.clearRect(0, 0, cvs.width, cvs.height);
      if (kind === 'scape') { drawScapeThumb(ctx, id, cvs.width, cvs.height); return; }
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
    state.tankPresetId = 'tank60';
    state.customW = 60; state.customD = 30; state.customH = 36;
    state.substrateId = 'bare';
    state.prevSubstrateId = null;
    state.selectedFilterIds = [];
    state.heaterId = 'none';
    state.lightId = 'off';
    state.lightBrightness = 80;
    state.co2Mode = 'none';
    state.co2Bps = 1.5;
    state.airPumpId = 'none';
    state.wavePumpId = 'none';
    state.baskLampId = 'none';
    state.lightSpots = null; state.airStone = 'round';
    state.waterLevel = 1;
    state.roomTemp = 21;
    state.liquidFert = false;
    state.nightMode = false; state.lightForceOn = false; state.lightChosen = !FIRST_LOOK;
    state.wiringMode = 'off';
    state.wiringAuto = false;
    state.wiringUserOff = false;
    state.selectedUid = null; state.selectedFishId = null;
    state.draggingUid = null;
    state.zoom = 1.0; state.panX = state.panY = 0;
  }

  // start guide over an empty tank: recommended setup / photo / build it yourself
  let startDismissed = false;
  // ---- 🎣 "which fish did I catch?": the visitor's photo beside the candidates of a group, with the points that tell them apart.
  // The photo never leaves the device. Protected look-alikes and invasive species are named for each group.
  const FIND_GROUPS = [
    { k: 'bitter', rep: 'kr_lanceolate_bitterling', name: () => L('납자루·붕어류', 'Bitterlings & crucian', 'タナゴ・フナ類'), hint: () => L('옆으로 납작하고 체고가 높음', 'flat-sided, deep body', '側扁して体高が高い'),
      ids: ['kr_bitterling', 'kr_korean_bitterling', 'kr_rosy_bitterling', 'kr_lanceolate_bitterling', 'kr_striped_shiner', 'kr_sword_bitterling', 'kr_nakdong_bitterling', 'kr_rhombic_bitterling', 'kr_big_bitterling', 'kr_spiny_bitterling', 'kr_crucian'],
      warn: () => L('묵납자루·임실납자루·큰줄납자루·한강납줄개는 멸종위기 보호종이에요. 납자루류는 서로 매우 비슷하니 확실하지 않으면 그 자리에서 놓아주세요.', 'Several bitterlings (Acheilognathus signifer, A. somjinensis, A. majusculus, Rhodeus pseudosericeus) are protected endangered species. Bitterlings look very alike: if unsure, release it where you caught it.', 'ムクナプチャルなど数種のタナゴ類は絶滅危惧の保護種です。タナゴ類は互いによく似ているので、確信がなければその場で放してください。') },
    { k: 'chub', rep: 'kr_pale_chub', name: () => L('피라미·갈겨니·버들치류', 'Chubs & minnows', 'オイカワ・カワムツ類'), hint: () => L('날씬한 은빛 몸, 물 중층을 빠르게 헤엄', 'slim silvery body, fast mid-water swimmer', '細身の銀色、中層を速く泳ぐ'),
      ids: ['kr_pale_chub', 'kr_dark_chub', 'kr_korean_chub', 'kr_opsariichthys', 'kr_dace', 'kr_amur_minnow', 'kr_kumgang_minnow'],
      warn: () => L('버들가지·연준모치·열목어·어름치는 보호종이에요. 강원도 차가운 계곡에서 잡았다면 특히 주의하세요.', 'Rhynchocypris semotilus, Phoxinus phoxinus, lenok (Brachymystax) and Hemibarbus mylodon are protected. Take extra care in cold mountain streams.', 'ボドゥルガジ、ヨンジュンモチ、コクチマス、オルムチは保護種です。冷たい渓流では特に注意してください。') },
    { k: 'gudgeon', rep: 'kr_gudgeon', name: () => L('돌고기·몰개·쉬리류', 'Gudgeons, shiners & shiri', 'ムギツク・モロコ類'), hint: () => L('작고 몸 옆에 줄무늬나 띠가 있음', 'small, with a stripe or band along the side', '小型で体側に縦帯がある'),
      ids: ['kr_gudgeon', 'kr_false_dace', 'kr_shiri', 'kr_true_shiri', 'kr_squalidus', 'kr_true_squalidus', 'kr_slender_gudgeon', 'kr_striped_gudgeon', 'kr_dwarf_minnow', 'kr_sarcocheilichthys', 'kr_rainbow_gudgeon'],
      warn: () => L('감돌고기(멸종위기 I급)와 가는돌고기(II급)는 돌고기와 아주 비슷해요. 지느러미에 검은 띠가 있거나 몸이 유난히 가늘면 놓아주세요.', 'Pseudopungtungia nigra (endangered, class I) and P. tenuicorpa (class II) look very like the striped gudgeon: black bands on the fins or a notably slender body mean release it.', 'カムドルコギ（絶滅危惧I級）とカヌンドルコギ（II級）はムギツクによく似ています。ひれに黒い帯がある、または体が特に細い場合は放してください。') },
    { k: 'sand', rep: 'kr_sand_loach', name: () => L('모래무지·마자류', 'Sand gudgeons', 'カマツカ類'), hint: () => L('바닥에 붙어 지내고 입이 아래로 향함', 'lives on the bottom, mouth points down', '底にいて口が下向き'),
      ids: ['kr_sand_loach', 'kr_false_gudgeon', 'kr_abbottina', 'kr_microphysogobio', 'kr_longfin_gudgeon', 'kr_jeoni_gudgeon', 'kr_longnose_barbel', 'kr_barbel_steed'],
      warn: () => L('꾸구리·돌상어·흰수마자·여울마자·모래주사는 보호종이에요. 여울의 자갈 바닥에서 잡은 작은 모래무지류는 특히 조심하세요.', 'Gobiobotia macrocephala, G. brevibarba, G. naktongensis, Microphysogobio rapidus and M. koreensis are protected: take care with small bottom gudgeons from gravel riffles.', 'クグリ、トルサンオ、フィンスマジャなどは保護種です。瀬の砂利底で採れた小型のカマツカ類は特に注意してください。') },
    { k: 'loach', rep: 'kr_spined_loach', name: () => L('미꾸리·종개류', 'Loaches', 'ドジョウ類'), hint: () => L('길쭉한 몸에 입수염', 'long body with barbels', '細長い体に口ひげ'),
      ids: ['kr_loach', 'kr_muddy_loach', 'kr_eight_barbel_loach', 'kr_mud_minnow', 'kr_oil_shiner', 'kr_spotline_loach', 'kr_spined_loach', 'kr_south_loach', 'kr_longbody_loach', 'kr_koreocobitis', 'kr_niwaella'],
      warn: () => L('미호종개·부안종개·좀수수치·얼룩새코미꾸리는 보호종이에요. 종개류는 무늬가 지역마다 달라 구별이 어려우니 잡은 수계를 함께 확인하세요.', 'Cobitis choii, Iksookimia pumila, Kichulchoia brevifasciata and Koreocobitis naktongensis are protected. Spined loaches differ by river system, so check where it was caught.', 'ミホジョンゲ、プアンジョンゲなどは保護種です。シマドジョウ類は水系ごとに模様が違うので、採集した水系も確認してください。') },
    { k: 'goby', rep: 'kr_goby', name: () => L('망둑·동사리류', 'Gobies & sleepers', 'ハゼ・ドンコ類'), hint: () => L('머리가 크고 바닥이나 돌에 붙음', 'big head, sits on the bottom or on stones', '頭が大きく底や石に付く'),
      ids: ['kr_goby', 'kr_goby_rhinogobius', 'kr_dark_goby', 'kr_floating_goby', 'kr_dark_sleeper', 'kr_spotted_sleeper'],
      warn: () => L('남방동사리(거제도, 멸종위기 I급)와 한둑중개·둑중개류는 보호 대상이에요.', 'Odontobutis obscura (Geoje island, endangered class I) and the freshwater sculpins (Cottus) are protected.', 'ナンバンドンサリ（巨済島、絶滅危惧I級）とカジカ類は保護対象です。') },
    { k: 'cat', rep: 'kr_yellowhead_catfish', name: () => L('메기·동자개·퉁가리류', 'Catfishes', 'ナマズ・ギギ類'), hint: () => L('비늘이 없고 수염이 길다', 'no scales, long barbels', 'うろこがなく、ひげが長い'),
      ids: ['kr_catfish', 'kr_yellowhead_catfish', 'kr_korean_bullhead', 'kr_torrent_catfish', 'kr_south_torrent_catfish'],
      warn: () => L('꼬치동자개와 퉁사리는 멸종위기 I급이에요. 동자개·퉁가리류는 가슴지느러미 가시에 찔리면 매우 아프니 맨손으로 잡지 마세요.', 'Pseudobagrus brevicorpus and Liobagrus obesus are endangered (class I). The pectoral spines of these catfishes sting badly: do not hold them bare-handed.', 'コチドンジャゲとトゥンサリは絶滅危惧I級です。ギギ・アカザ類は胸びれのとげに刺されるととても痛いので、素手でつかまないでください。') },
    { k: 'pred', rep: 'kr_mandarin', name: () => L('꺽지·쏘가리·가물치·기타', 'Perch-like predators & others', 'コウライケツギョ類・その他'), hint: () => L('큰 입의 육식어, 또는 송사리·버들붕어', 'big-mouthed predators, or medaka and paradise fish', '大きな口の肉食魚、またはメダカ・チョウセンブナ'),
      ids: ['kr_mandarin', 'kr_ssogari', 'kr_snakehead', 'kr_paradise_fish', 'kr_medaka'],
      warn: () => L('꺽저기는 보호종이에요(꺽지보다 작고 아가미뚜껑에 청록색 점). 큰입배스·블루길은 생태계교란 생물이라 살아 있는 채로 옮기거나 다시 놓아주면 안 돼요.', 'Coreoperca kawamebari is protected (smaller than the Korean perch, a blue-green spot on the gill cover). Largemouth bass and bluegill are designated invasive species: they must not be carried alive or released again.', 'コッチョギは保護種です（コクチより小さく、えらぶたに青緑の点）。オオクチバスとブルーギルは生態系かく乱生物で、生きたまま運んだり再放流したりしてはいけません。') }
  ];
  // [telling point ko, en, ja, endemic to Korea?]
  const FIND_KEY = {
    kr_bitterling: ['5cm 안팎의 가장 작은 납자루류. 꼬리자루에 청색 세로줄, 수컷은 꼬리·뒷지느러미가 주황색', 'The smallest, about 5 cm. Blue line on the tail stalk; males have orange tail and anal fins', '5cmほどの最小種。尾柄に青い縦線、オスは尾・しりびれが橙色', 1],
    kr_korean_bitterling: ['어깨에 뚜렷한 점이 없고 등지느러미 앞쪽에 검은 점. 수컷은 뒷지느러미 가장자리가 검고 그 안쪽이 붉음', 'No clear shoulder spot, a dark spot at the front of the dorsal fin. Male anal fin edged black with red inside', '肩に明瞭な斑がなく、背びれ前部に黒点。オスはしりびれの縁が黒く内側が赤い', 0],
    kr_rosy_bitterling: ['배지느러미 앞가장자리에 흰 줄. 체고가 높고 꼬리자루에 청록색 줄', 'White leading edge on the pelvic fins. Deep body, blue-green line on the tail stalk', '腹びれ前縁に白い線。体高が高く、尾柄に青緑の線', 0],
    kr_lanceolate_bitterling: ['입수염 1쌍이 뚜렷하고 몸이 길쭉한 편. 수컷은 등·뒷지느러미 가장자리가 붉음. 물살이 있는 얕은 자갈 바닥에 삶', 'One clear pair of barbels and a rather long body. Male dorsal and anal fins edged red. Lives over shallow gravel with some current', '口ひげ1対が明瞭で体はやや細長い。オスは背・しりびれの縁が赤い。流れのある浅い砂利底にすむ', 0],
    kr_striped_shiner: ['몸 옆에 청록색 세로줄이 여러 줄. 뒷지느러미에 흰색·검은색 줄무늬', 'Several blue-green lines along the side. White and dark bands on the anal fin', '体側に青緑の縦線が数本。しりびれに白と黒の帯', 1],
    kr_sword_bitterling: ['체고가 낮고 길쭉하며 전체가 어두운 갈색. 등·뒷지느러미 가장자리에 넓은 노란(주황) 띠', 'Low, long body, dark brown overall. Broad yellow-orange margin on the dorsal and anal fins', '体高が低く細長い、全体に暗褐色。背・しりびれの縁に幅広い黄橙色の帯', 1],
    kr_nakdong_bitterling: ['낙동강 수계에만 삶. 몸이 갈색빛이고, 수컷 뒷지느러미 끝의 검은 테두리가 칼납자루보다 넓어 지느러미 중간까지 이어짐', 'Found only in the Nakdong river system. Brownish body; the black edge of the male\'s anal fin is wider than in the sword bitterling, running back to the middle of the fin', '洛東江水系だけにすむ。体は褐色がかり、雄のしりびれ先端の黒い縁がカルナプチャルより広く、ひれの中ほどまで続く', 1],
    kr_rhombic_bitterling: ['체고가 매우 높은 마름모꼴. 어깨에 청록색 점, 입수염이 아주 짧음', 'Very deep, diamond-shaped. Blue-green shoulder spot, very short barbels', '体高がとても高いひし形。肩に青緑の斑、口ひげはごく短い', 0],
    kr_big_bitterling: ['납자루류 중 가장 큼(10cm 이상). 등지느러미가 길고 어깨에 푸른 점', 'The largest bitterling (over 10 cm). Long dorsal fin, bluish shoulder spot', 'タナゴ類で最大（10cm以上）。背びれが長く、肩に青い斑', 0],
    kr_spiny_bitterling: ['등·뒷지느러미 앞쪽 가시가 단단함. 은백색 몸에 꼬리자루의 푸른 줄', 'Stiff spines at the front of the dorsal and anal fins. Silvery body, blue line on the tail stalk', '背・しりびれ前部のとげが硬い。銀白色の体、尾柄に青い線', 1],
    kr_crucian: ['입수염이 없음(잉어는 2쌍). 등지느러미가 길고 체색은 황갈색~은회색', 'No barbels (a carp has two pairs). Long dorsal fin, yellow-brown to silver-grey', '口ひげがない（コイは2対）。背びれが長く、体色は黄褐色〜銀灰色', 0],
    kr_pale_chub: ['몸 옆에 푸른 가로띠 10여 개. 수컷은 뒷지느러미가 매우 길고 혼인색이 화려', 'About ten bluish vertical bars on the side. Males have a very long anal fin and bright breeding colours', '体側に青い横帯が10本ほど。オスはしりびれがとても長く、婚姻色が鮮やか', 0],
    kr_dark_chub: ['몸 옆에 굵은 검은 세로띠 하나. 눈이 크고 눈 위쪽에 붉은 반점이 있음', 'One broad dark stripe along the side. Large eye with a red patch on its upper part', '体側に太い黒い縦帯が1本。目が大きく、目の上部に赤い斑がある', 0],
    kr_korean_chub: ['갈겨니와 비슷하나 눈에 붉은 반점이 없고, 수컷 배가 노란~주황색', 'Like the dark chub but with no red patch in the eye; male belly yellow to orange', 'カルギョニに似るが目に赤い斑がなく、オスの腹が黄〜橙色', 1],
    kr_opsariichthys: ['입이 크고 턱이 갈고리처럼 굽음(ㅅ자 모양). 20cm 이상 자라는 육식성', 'Large mouth with hooked, notched jaws. A predator growing over 20 cm', '口が大きく、あごが鉤状に曲がる。20cm以上になる肉食性', 0],
    kr_dace: ['비늘이 아주 잘고 몸이 황갈색. 등과 옆에 작은 검은 점이 흩어짐', 'Very fine scales, yellow-brown body, small dark specks scattered on the back and sides', 'うろこがとても細かく体は黄褐色。背と体側に小さな黒点が散る', 0],
    kr_amur_minnow: ['버들치와 비슷하나 꼬리자루가 굵고 몸 옆의 어두운 세로띠가 더 뚜렷', 'Like the Chinese minnow but with a thicker tail stalk and a clearer dark side stripe', 'ボドゥルチに似るが尾柄が太く、体側の暗い縦帯がより明瞭', 0],
    kr_kumgang_minnow: ['몸 옆에 주황색 세로띠 두 줄(산란기 수컷에서 뚜렷). 등지느러미 앞에 검은 점, 차가운 계곡 상류에 삶', 'Two orange stripes along the side (clearest in breeding males). Dark spot at the front of the dorsal fin; lives in cold headwaters', '体側に橙色の縦帯が2本（繁殖期のオスで明瞭）。背びれ前部に黒点、冷たい源流域にすむ', 1],
    kr_gudgeon: ['주둥이 끝에서 꼬리까지 굵은 검은 세로띠. 입이 작고 주둥이가 돼지코처럼 뾰족', 'A broad black stripe from snout to tail. Small mouth on a pointed, pig-like snout', '吻端から尾まで太い黒い縦帯。口が小さく、吻がとがる', 0],
    kr_false_dace: ['입이 작고 위를 향함. 비늘마다 가장자리가 어두워 그물무늬처럼 보임', 'Small upturned mouth. Each scale dark-edged, giving a net-like look', '口が小さく上向き。うろこの縁が暗く、網目模様に見える', 0],
    kr_shiri: ['몸 옆에 주황·보라·검정 띠가 나란히. 꼬리·등지느러미에 검은 줄무늬, 여울에 삶', 'Orange, violet and black bands side by side. Black bars on the tail and dorsal fins; lives in riffles', '体側に橙・紫・黒の帯が並ぶ。尾・背びれに黒い縞、瀬にすむ', 1],
    kr_true_shiri: ['쉬리와 매우 비슷하나 낙동강·섬진강 수계에 삶. 꼬리지느러미의 검은 띠가 굵고 적으며(쉬리는 가는 띠가 여러 줄), 등·뒷지느러미 띠는 더 가늘다', 'Very like the shiri, but of the Nakdong and Seomjin rivers. The black bands on the tail are few and thick (the shiri has many thin ones); the bands on the dorsal and anal fins are thinner', 'シュリによく似るが洛東江・蟾津江水系にすむ。尾びれの黒い帯は太く本数が少なく（シュリは細い帯が多い）、背・しりびれの帯はより細い', 1],
    kr_true_squalidus: ['몰개보다 눈이 크고 입수염이 더 김(눈동자 지름 정도). 옆줄 위쪽의 검은 점줄이 뚜렷', 'Larger eye and longer barbels (about the pupil width) than the shiner gudgeon. A clear row of dark dots above the lateral line', 'モルゲより目が大きく口ひげが長い（瞳の直径ほど）。側線の上の黒点列が明瞭', 1],
    kr_squalidus: ['은빛 몸 가운데에 어두운 세로줄(검은 점 없음). 몸이 짧고 높으며 입수염 1쌍이 눈동자보다 짧음', 'Silvery, with a dark stripe along the middle (no black dots). Short, fairly deep body; one pair of barbels shorter than the pupil', '銀色の体の中央に暗い縦線（黒点なし）。体は短く高め、口ひげ1対は瞳より短い', 0],
    kr_slender_gudgeon: ['몰개보다 몸이 가늘고 길며 입수염이 더 김(눈 지름 정도)', 'Slimmer and longer than the shiner gudgeon, with longer barbels (about the eye width)', 'モルゲより細長く、口ひげが長い（目の直径ほど）', 1],
    kr_striped_gudgeon: ['몸 옆 가운데에 뚜렷한 검은 세로줄 하나, 그 위아래로 가는 줄', 'One clear dark stripe along the middle of the side, with fine lines above and below', '体側中央に明瞭な黒い縦線が1本、その上下に細い線', 0],
    kr_dwarf_minnow: ['5cm 안팎으로 작고 입수염이 없음. 옆줄이 몸 앞쪽에만 있음', 'About 5 cm, no barbels. The lateral line runs only on the front of the body', '5cmほどで口ひげがない。側線は体の前半だけ', 0],
    kr_sarcocheilichthys: ['등지느러미에만 굵은 검은 띠. 몸 옆에 불규칙한 검은 얼룩(어린 것은 넓은 암갈색 세로줄), 아가미 뒤가 주황색', 'A broad black band on the dorsal fin only. Irregular black blotches on the side (a broad dark-brown stripe when young), orange behind the gill', '背びれだけに太い黒い帯。体側に不規則な黒いまだら（幼魚は太い暗褐色の縦帯）、えらの後ろが橙色', 1],
    kr_rainbow_gudgeon: ['참중고기와 비슷하나 등지느러미 띠가 흐리고 몸이 더 통통함', 'Like the Korean oily shinner but with a fainter dorsal band and a stouter body', 'チャムジュンゴギに似るが背びれの帯が薄く、体がより太い', 0],
    kr_sand_loach: ['주둥이가 길고 뾰족함. 몸 옆에 큰 검은 반점 8~9개가 줄지어 있고 모래 속으로 파고듦', 'Long pointed snout. Eight or nine large dark blotches in a row on the side; dives into sand', '吻が長くとがる。体側に大きな黒斑が8〜9個並び、砂に潜る', 0],
    kr_false_gudgeon: ['모래무지보다 주둥이가 짧고 뭉툭함. 등·꼬리지느러미에 작은 점 줄무늬', 'Shorter, blunter snout than the sand gudgeon. Rows of small dots on the dorsal and tail fins', 'モレムジより吻が短く丸い。背・尾びれに小点の列', 0],
    kr_abbottina: ['5~6cm로 작고 통통함. 버들매치와 비슷하나 주둥이가 더 짧고 등이 솟음', '5–6 cm, small and stout. Like the false gudgeon but with a shorter snout and a humped back', '5〜6cmで小さく太い。ボドゥルメチに似るが吻がより短く背が盛り上がる', 1],
    kr_microphysogobio: ['입술에 돌기가 발달. 몸 옆에 검은 점이 줄지어 있고 여울의 자갈 위에 붙어 있음', 'Papillae on the lips. A row of dark spots on the side; clings to gravel in riffles', '唇に突起が発達。体側に黒点が並び、瀬の砂利に付いている', 1],
    kr_longfin_gudgeon: ['등지느러미가 크고 가장자리가 둥글게 넓음. 수컷은 혼인색 때 등지느러미가 붉어짐', 'Large dorsal fin with a broad rounded edge, turning red in breeding males', '背びれが大きく、縁が丸く広い。オスは婚姻色で背びれが赤くなる', 1],
    kr_jeoni_gudgeon: ['은빛 몸에 옆줄 위로 검은 점줄. 돌마자보다 몸이 길고 주둥이가 둥금', 'Silvery with a row of dark dots above the lateral line. Longer than Microphysogobio, with a rounded snout', '銀色の体、側線の上に黒点列。トルマジャより細長く吻が丸い', 1],
    kr_longnose_barbel: ['주둥이가 매우 길고 입수염 1쌍. 몸 옆에 작은 검은 점이 여러 줄로 흩어짐', 'Very long snout, one pair of barbels. Small dark dots in several rows on the side', '吻がとても長く口ひげ1対。体側に小さな黒点が数列に散る', 0],
    kr_barbel_steed: ['참마자와 비슷하나 몸에 점이 거의 없고(유어는 큰 점 한 줄) 입술이 두꺼움', 'Like the long-nosed barbel but nearly unspotted (young have one row of large blotches) with thick lips', 'チャムマジャに似るが斑点がほとんどなく（幼魚は大きな斑が1列）、唇が厚い', 0],
    kr_loach: ['입수염 5쌍, 몸이 원통형. 꼬리지느러미 기부 위쪽에 작은 검은 점', 'Five pairs of barbels, round body. A small dark spot at the top of the tail base', '口ひげ5対、体は円筒形。尾びれ基部の上に小さな黒点', 0],
    kr_muddy_loach: ['미꾸리보다 옆으로 납작하고 수염이 더 김. 꼬리자루 위아래가 얇게 솟음', 'Flatter-sided than the pond loach, with longer barbels. Thin keels above and below the tail stalk', 'ミクリより側扁し、ひげが長い。尾柄の上下が薄く張り出す', 0],
    kr_eight_barbel_loach: ['5~6cm로 작고 입수염 4쌍. 몸 옆에 어두운 세로띠, 물풀 많은 얕은 곳에 삶', '5–6 cm, four pairs of barbels. Dark stripe along the side; lives in weedy shallows', '5〜6cmで口ひげ4対。体側に暗い縦帯、水草の多い浅場にすむ', 0],
    kr_mud_minnow: ['몸이 원통형이고 구름무늬 반점. 꼬리지느러미 끝이 거의 직선, 차가운 물에 삶', 'Round body with cloudy mottling. Nearly straight-edged tail; lives in cold water', '体は円筒形で雲状斑。尾びれの後縁がほぼ直線、冷たい水にすむ', 0],
    kr_oil_shiner: ['몸 옆에 타원형~네모꼴 갈색 반점 9~12개(산란기 수컷은 넓은 세로줄). 눈 아래에 작은 가시', 'Nine to twelve oval or squarish brown blotches along the side (a broad stripe in breeding males). A small spine under the eye', '体側に楕円〜四角の褐色斑が9〜12個（繁殖期のオスは太い縦帯）。目の下に小さなとげ', 0],
    kr_spotline_loach: ['몸 옆에 둥근 점이 한 줄로 늘어섬. 그 위로 가는 점줄', 'Round spots in a single row along the side, with a finer row of dots above', '体側に丸い斑が1列に並ぶ。その上に細かい点列', 0],
    kr_spined_loach: ['몸 옆에 세로로 긴 가로무늬(역삼각형)가 10여 개. 한강·금강 수계', 'About ten tall bar-like marks (inverted triangles) on the side. Han and Geum river systems', '体側に縦長の横斑（逆三角形）が10個ほど。漢江・錦江水系', 1],
    kr_south_loach: ['참종개와 비슷한 세로로 긴 가로무늬. 영산강·탐진강 등 전남 서남부 하천에만 삶', 'Tall bar-like marks like the Korean spined loach. Only in rivers of the south-west (Yeongsan, Tamjin)', 'チャムジョンゲに似た縦長の横斑。栄山江・耽津江など全羅南道南西部の川だけにすむ', 1],
    kr_longbody_loach: ['참종개보다 크고(10~15cm) 가로무늬가 더 굵음. 첫 무늬가 특히 진함', 'Larger than the Korean spined loach (10–15 cm) with thicker bars; the first one is darkest', 'チャムジョンゲより大きく（10〜15cm）、横斑が太い。最初の斑が特に濃い', 1],
    kr_koreocobitis: ['주둥이가 붉은빛을 띠고 몸에 구름무늬. 15cm 이상 자라며 큰 돌 밑에 삶', 'Reddish snout and cloudy mottling. Grows over 15 cm; lives under large stones', '吻が赤みを帯び、体に雲状斑。15cm以上になり、大きな石の下にすむ', 1],
    kr_niwaella: ['노란 바탕에 검은 가로띠가 촘촘함. 몸이 가늘고 길며 여울의 자갈 틈에 삶', 'Close-set black bars on yellow. Thin and long; lives among gravel in riffles', '黄色地に黒い横帯が密に並ぶ。細長く、瀬の砂利のすき間にすむ', 1],
    kr_goby: ['빨판 모양 배지느러미. 눈 앞에서 주둥이 쪽으로 붉은 갈색 V자 줄, 5~8cm', 'Pelvic fins form a sucker. A red-brown V of lines from the eyes over the snout; 5–8 cm', '吸盤状の腹びれ。目の前から吻にかけて赤褐色のV字の線、5〜8cm', 0],
    kr_goby_rhinogobius: ['밀어와 비슷하나 머리 전체에 갈색 구름무늬, 아가미뚜껑 위 뒤쪽에 검은 점. 몸 옆에 어두운 반점 5~6개', 'Like the common freshwater goby, but with brown cloud-like marks all over the head and a black spot at the upper rear of the gill cover; five or six dark blotches on the side', 'ミロに似るが、頭全体に褐色の雲状斑、えらぶた上後方に黒点。体側に暗斑5〜6個', 0],
    kr_dark_goby: ['전체가 검은 편, 가슴지느러미 기부에 황백색 띠. 성숙한 수컷은 첫째 등지느러미가 길게 뻗음', 'Dark overall, with a yellowish-white band at the base of the pectoral fin. Mature males have a long first dorsal fin', '全体に黒っぽく、胸びれの付け根に黄白色の帯。成熟したオスは第一背びれが長く伸びる', 0],
    kr_floating_goby: ['머리가 크고 납작하며 입이 큼. 몸 옆에 굵은 갈색 가로띠', 'Large flat head and big mouth. Broad brown bars on the side', '頭が大きく平たく、口が大きい。体側に太い褐色の横帯', 0],
    kr_dark_sleeper: ['배지느러미가 빨판이 아니라 둘로 갈라짐. 몸에 굵은 검은 띠 3개', 'Pelvic fins separate, not a sucker. Three broad dark saddles on the body', '腹びれは吸盤でなく左右に分かれる。体に太い黒い帯が3本', 1],
    kr_spotted_sleeper: ['동사리와 비슷하나 몸 옆 무늬가 구름처럼 얼룩지고 가슴지느러미 기부에 점', 'Like the dark sleeper but with cloudy blotches on the side and a spot at the pectoral base', 'ドンサリに似るが体側の模様が雲状で、胸びれ基部に斑点', 1],
    kr_catfish: ['입수염 2쌍(어릴 때 3쌍), 등지느러미가 아주 작음. 뒷지느러미가 꼬리까지 이어짐', 'Two pairs of barbels (three when young), a tiny dorsal fin. The anal fin runs to the tail', '口ひげ2対（幼魚は3対）、背びれがとても小さい。しりびれが尾まで続く', 0],
    kr_yellowhead_catfish: ['노란 바탕에 검은 큰 무늬. 수염 4쌍, 잡으면 "빠각빠각" 소리를 냄', 'Large dark blotches on yellow. Four pairs of barbels; makes a creaking sound when caught', '黄色地に大きな黒斑。ひげ4対、つかむと「ギギ」と音を出す', 0],
    kr_korean_bullhead: ['동자개보다 몸이 가늘고 길며 전체가 어두운 갈색으로 무늬가 흐림', 'Slimmer and longer than the yellow catfish, dark brown overall with faint markings', 'トンジャゲより細長く、全体に暗褐色で模様が薄い', 1],
    kr_torrent_catfish: ['10cm 안팎, 황갈색 몸에 무늬 없음. 위턱과 아래턱 길이가 같음, 한강·임진강 수계와 강원 동해안 하천', 'About 10 cm, plain yellow-brown. Upper and lower jaws equal; Han and Imjin river systems and east-coast streams of Gangwon', '10cmほど、黄褐色で無地。上あごと下あごが同じ長さ、漢江・臨津江水系と江原道の東海岸の川', 1],
    kr_south_torrent_catfish: ['퉁가리와 비슷하나 위턱이 아래턱보다 김. 금강·낙동강·섬진강 등 남부와 울진까지의 동해안 하천', 'Like the torrent catfish but the upper jaw is longer. Geum, Nakdong and Seomjin systems and east-coast streams as far north as Uljin', 'トゥンガリに似るが上あごが下あごより長い。錦江・洛東江・蟾津江など南部と、蔚珍までの東海岸の川', 1],
    kr_mandarin: ['아가미뚜껑에 청록색 눈 모양 점. 몸에 어두운 가로띠, 15~20cm', 'A blue-green eye-like spot on the gill cover. Dark bars on the body; 15–20 cm', 'えらぶたに青緑の眼状斑。体に暗い横帯、15〜20cm', 1],
    kr_ssogari: ['노란 바탕에 표범 같은 검은 무늬. 주둥이가 뾰족하고 30cm 이상 자람', 'Leopard-like black markings on yellow. Pointed snout; grows over 30 cm', '黄色地にヒョウ柄の黒斑。吻がとがり、30cm以上になる', 0],
    kr_snakehead: ['뱀 같은 머리와 긴 등·뒷지느러미. 몸 옆에 큰 검은 무늬가 두 줄', 'Snake-like head, long dorsal and anal fins. Two rows of large dark blotches', 'ヘビのような頭、長い背・しりびれ。体側に大きな黒斑が2列', 0],
    kr_paradise_fish: ['아가미뚜껑에 청록색 점. 수컷은 등·뒷지느러미가 길게 뻗음, 논 수로와 연못에 삶', 'Blue-green spot on the gill cover. Males have long trailing dorsal and anal fins; lives in ditches and ponds', 'えらぶたに青緑の斑。オスは背・しりびれが長く伸びる、用水路や池にすむ', 0],
    kr_medaka: ['3~4cm, 눈이 크고 위쪽에 붙음. 등지느러미가 몸 뒤쪽에 있고 수면 가까이 헤엄', '3–4 cm, large eyes set high. Dorsal fin far back; swims just under the surface', '3〜4cm、目が大きく上寄り。背びれが体の後方にあり、水面近くを泳ぐ', 0]
  };
  // [barbels accepted: 0 none / 1 one pair / 2 two pairs or more, pattern: s stripe head→tail / b bars back→belly / d dots·blotches / n plain,
  //  where: r riffle / p pool·slow water / w weedy still water·ditch, river systems (h Han·Imjin, g Geum·Mangyeong, n Nakdong, s Seomjin·Yeongsan, e east coast); '' = widespread]
  const FIND_TRAIT = {
    kr_bitterling: ['0', 'sn', 'pw', 'hgns'], kr_korean_bitterling: ['0', 'sn', 'pw', 'hgns'], kr_rosy_bitterling: ['0', 'sn', 'pw', 'hgns'], kr_lanceolate_bitterling: ['1', 'sn', 'rp', 'hgns'],
    kr_striped_shiner: ['1', 's', 'pw', 'hgns'], kr_sword_bitterling: ['1', 'n', 'pw', 'gs'], kr_nakdong_bitterling: ['1', 'n', 'rp', 'n'], kr_rhombic_bitterling: ['01', 'sn', 'pw', 'hgns'],
    kr_big_bitterling: ['01', 'sn', 'pw', ''], kr_spiny_bitterling: ['01', 'sn', 'pw', 'hgns'], kr_crucian: ['0', 'n', 'pw', ''],
    kr_pale_chub: ['0', 'bn', 'rp', ''], kr_dark_chub: ['0', 's', 'p', 'gns'], kr_korean_chub: ['0', 's', 'rp', ''], kr_opsariichthys: ['0', 'bn', 'p', ''], kr_dace: ['0', 'sdn', 'rp', ''],
    kr_amur_minnow: ['0', 'sn', 'rp', ''], kr_kumgang_minnow: ['0', 'sn', 'r', 'hg'],
    kr_gudgeon: ['1', 's', 'rp', ''], kr_false_dace: ['0', 'sn', 'pw', ''], kr_shiri: ['0', 's', 'r', 'hge'], kr_true_shiri: ['0', 's', 'r', 'ns'], kr_true_squalidus: ['1', 'ds', 'pw', 'hgns'], kr_squalidus: ['1', 'sn', 'pw', ''], kr_slender_gudgeon: ['1', 'sd', 'pw', ''],
    kr_striped_gudgeon: ['1', 's', 'pw', 'hgs'], kr_dwarf_minnow: ['0', 'sn', 'w', ''], kr_sarcocheilichthys: ['01', 'sd', 'rp', 'hgns'], kr_rainbow_gudgeon: ['01', 'dn', 'pw', ''],
    kr_sand_loach: ['1', 'd', 'rp', ''], kr_false_gudgeon: ['1', 'd', 'pw', ''], kr_abbottina: ['1', 'd', 'rp', 'hgns'], kr_microphysogobio: ['1', 'd', 'rp', 'hgns'], kr_longfin_gudgeon: ['1', 'ds', 'r', 'hg'],
    kr_jeoni_gudgeon: ['1', 'd', 'rp', 'hgn'], kr_longnose_barbel: ['1', 'd', 'rp', 'hgns'], kr_barbel_steed: ['1', 'dn', 'p', 'hgns'],
    kr_loach: ['2', 'dn', 'w', ''], kr_muddy_loach: ['2', 'dn', 'pw', ''], kr_eight_barbel_loach: ['2', 'sd', 'w', ''], kr_mud_minnow: ['2', 'd', 'rp', ''], kr_oil_shiner: ['2', 'ds', 'rp', 'ne'],
    kr_spotline_loach: ['2', 'ds', 'p', 'hgns'], kr_spined_loach: ['2', 'b', 'r', 'hge'], kr_south_loach: ['2', 'b', 'rp', 's'], kr_longbody_loach: ['2', 'b', 'r', 'nse'], kr_koreocobitis: ['2', 'd', 'r', 'h'], kr_niwaella: ['2', 'bd', 'r', 'n'],
    kr_goby: ['0', 'd', 'rp', ''], kr_goby_rhinogobius: ['0', 'd', 'p', ''], kr_dark_goby: ['0', 'n', 'p', ''], kr_floating_goby: ['0', 'b', 'p', 'ens'], kr_dark_sleeper: ['0', 'b', 'rp', ''],
    kr_spotted_sleeper: ['0', 'd', 'p', 'hgs'],
    kr_catfish: ['2', 'dn', 'pw', ''], kr_yellowhead_catfish: ['2', 'd', 'p', ''], kr_korean_bullhead: ['2', 'n', 'rp', 'hgns'], kr_torrent_catfish: ['2', 'n', 'r', 'he'], kr_south_torrent_catfish: ['2', 'n', 'r', 'gnse'],
    kr_mandarin: ['0', 'b', 'r', ''], kr_ssogari: ['0', 'd', 'rp', ''], kr_snakehead: ['0', 'd', 'w', ''], kr_paradise_fish: ['0', 'b', 'w', ''], kr_medaka: ['0', 'n', 'w', '']
  };
  const FIND_QS = [
    { k: 'barb', name: () => L('입수염', 'Barbels (whiskers)', '口ひげ'), opts: [['0', () => L('없음', 'None', 'なし')], ['1', () => L('1쌍', 'One pair', '1対')], ['2', () => L('2쌍 이상', 'Two pairs or more', '2対以上')]] },
    { k: 'pat', name: () => L('몸 무늬', 'Body pattern', '体の模様'), opts: [['s', () => L('머리→꼬리 줄', 'Stripe, head to tail', '頭→尾の縦線')], ['b', () => L('등→배 띠', 'Bars, back to belly', '背→腹の横帯')], ['d', () => L('점·얼룩', 'Dots or blotches', '点・まだら')], ['n', () => L('무늬 없음', 'Plain', '模様なし')]] },
    { k: 'col', name: () => L('몸 색', 'Body colour', '体の色'), opts: [['s', () => L('은빛·흰빛', 'Silvery, pale', '銀色・白っぽい')], ['y', () => L('누런빛·갈색', 'Yellowish, brown', '黄色っぽい・茶色')], ['k', () => L('검은빛·어두운 색', 'Dark, blackish', '黒っぽい・暗い色')]] },
    { k: 'size', name: () => L('잡은 크기', 'Size caught', '採れた大きさ'), opts: [['s', () => L('6cm 이하', 'Up to 6 cm', '6cm以下')], ['m', () => '6–12cm'], ['l', () => L('12cm 이상', '12 cm or more', '12cm以上')]] },
    { k: 'hab', name: () => L('잡은 곳', 'Where caught', '採れた場所'), opts: [['r', () => L('물살 빠른 여울', 'Fast riffle', '流れの速い瀬')], ['p', () => L('소·느린 물', 'Pool or slow water', '淵・ゆるい流れ')], ['w', () => L('수초 많은 고인 물·수로', 'Weedy still water, ditch', '水草の多い止水・水路')]] },
    { k: 'sys', name: () => L('수계', 'River system', '水系'), opts: [['h', () => L('한강·임진강', 'Han, Imjin', '漢江・臨津江')], ['g', () => L('금강·만경강', 'Geum, Mangyeong', '錦江・万頃江')], ['n', () => L('낙동강', 'Nakdong', '洛東江')], ['s', () => L('섬진강·영산강', 'Seomjin, Yeongsan', '蟾津江・栄山江')], ['e', () => L('동해로 흐르는 하천', 'East-coast streams', '東海へ流れる川')]] }
  ];
  // species whose fins can show strong orange or red (mostly breeding males: NIBR descriptions and FishBase, checked against our drawings). Used one way only:
  // orange fins seen in a photo count against the others; none seen says nothing, as females and young are plain
  const FIND_WARMFIN = ['kr_bitterling', 'kr_korean_bitterling', 'kr_rosy_bitterling', 'kr_lanceolate_bitterling', 'kr_striped_shiner', 'kr_sword_bitterling', 'kr_nakdong_bitterling',
    'kr_rhombic_bitterling', 'kr_big_bitterling', 'kr_pale_chub', 'kr_dark_chub', 'kr_korean_chub', 'kr_opsariichthys', 'kr_kumgang_minnow', 'kr_sarcocheilichthys', 'kr_rainbow_gudgeon',
    'kr_longnose_barbel', 'kr_longfin_gudgeon', 'kr_paradise_fish', 'kr_goby_rhinogobius', 'kr_goby', 'kr_koreocobitis'];
  // size reached in the wild (NIBR descriptions) where it differs clearly from the aquarium size used for planning
  const FIND_SIZE = { kr_bitterling: 5.5, kr_big_bitterling: 15, kr_opsariichthys: 25, kr_sand_loach: 15, kr_mud_minnow: 15, kr_korean_bullhead: 20 };
  // how well a species fits the answers: one point per answered question that fits; "out" = not known from the chosen river system
  function findScore(id, q) {
    const t = FIND_TRAIT[id] || ['', '', '', ''], sp = SPECIES.find(x => x.id === id) || {}; let n = 0, m = 0, out = false, rd = 0; const why = [];
    const add = (k, ok) => { m++; if (ok) n++; why.push([k, ok]); };
    // body proportion read from the photo against the species' own (measured body depth where there is one)
    if (q.ratio) { const r0 = findRatioOf(id); rd = r0 ? Math.abs(Math.log(q.ratio / r0)) : 9; add('ratio', rd < Math.log(1.3)); }
    if (q.pat) add('pat', t[1].includes(q.pat));
    if (q.col) { const ts = findTonesOf(id); add('col', !ts || ts.includes(q.col)); }
    if (q.barb) add('barb', t[0].includes(q.barb));
    if (q.size) { const z = FIND_SIZE[id] || sp.sizeCm || 10, lo = { s: 0, m: 5.4, l: 10.8 }[q.size], hi = { s: 15, m: 30, l: 999 }[q.size]; add('size', z >= lo && z <= hi); }
    if (q.hab) add('hab', t[2].includes(q.hab));
    if (q.fin) add('fin', FIND_WARMFIN.includes(id));
    if (q.sys) { const ok = !t[3] || t[3].includes(q.sys); add('sys', ok); if (!ok) out = true; }
    return { n, m, out, why, rd };
  }
  const FIND_WHY = { ratio: () => L('체형', 'Shape', '体形'), pat: () => L('무늬', 'Pattern', '模様'), col: () => L('몸 색', 'Colour', '体色'), barb: () => L('수염', 'Barbels', 'ひげ'), size: () => L('크기', 'Size', '大きさ'), fin: () => L('지느러미 색', 'Fin colour', 'ひれの色'), hab: () => L('잡은 곳', 'Habitat', '場所'), sys: () => L('수계', 'River', '水系') };
  // ---- photo analysis on the device: finds the fish against the background, measures how long it is for its depth and reads its pattern.
  // Works on a plain background (viewing box, palm, tray). It is an estimate: the visitor can correct or clear it.
  function findAnalyze(src, box, loose) {
    const W0 = src.naturalWidth || src.width, H0 = src.naturalHeight || src.height; if (!W0 || !H0) return { ok: false };
    // a turned frame (fish photographed at a slant): the picture is turned back about the frame's centre, then measured as usual
    if (box && box.a) { try { const s = Math.min(1, 1200 / Math.max(W0, H0)), w = Math.max(8, Math.round(W0 * s)), h = Math.max(8, Math.round(H0 * s)), tc = document.createElement('canvas'); tc.width = w; tc.height = h;
      const t = tc.getContext('2d'), px = (box.x0 + box.x1) / 2 * w, py = (box.y0 + box.y1) / 2 * h; t.translate(px, py); t.rotate(-box.a); t.translate(-px, -py); t.drawImage(src, 0, 0, w, h);
      return { ...findAnalyze(tc, { x0: box.x0, y0: box.y0, x1: box.x1, y1: box.y1 }, false), bb: null, fit: null }; } catch (_) { return { ok: false, box: true }; } }
    // a range marked by the visitor: only that part is looked at, with a little margin kept around it so the background right next to the fish can be sampled
    let X0 = 0, Y0 = 0, CW = W0, CH = H0;
    if (box) { const bw = (box.x1 - box.x0) * W0, bh = (box.y1 - box.y0) * H0, m = 0.08 * Math.max(bw, bh) + 0.1 * Math.min(bw, bh);
      X0 = Math.max(0, box.x0 * W0 - m); Y0 = Math.max(0, box.y0 * H0 - m); CW = Math.min(W0, box.x1 * W0 + m) - X0; CH = Math.min(H0, box.y1 * H0 + m) - Y0; if (!(CW > 4 && CH > 4)) return { ok: false, why: 'box', box: true }; }
    const sc = 150 / Math.max(CW, CH), W = Math.max(8, Math.round(CW * sc)), H = Math.max(8, Math.round(CH * sc));
    const bx = box ? { x0: (box.x0 * W0 - X0) * W / CW, x1: (box.x1 * W0 - X0) * W / CW, y0: (box.y0 * H0 - Y0) * H / CH, y1: (box.y1 * H0 - Y0) * H / CH } : null;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const cx = cv.getContext('2d', { willReadFrequently: true });
    let d; try { cx.drawImage(src, X0, Y0, CW, CH, 0, 0, W, H); d = cx.getImageData(0, 0, W, H).data; } catch (_) { return { ok: false }; }
    const N = W * H, dist = (i, c) => Math.hypot(d[i * 4] - c[0], d[i * 4 + 1] - c[1], d[i * 4 + 2] - c[2]);
    // the background is what the edge of the frame looks like — two colours, since a hand or the rim of a box is often in the shot
    const mg = Math.max(2, Math.round(Math.min(W, H) * 0.06)), edge = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < mg || y < mg || x >= W - mg || y >= H - mg) edge.push(y * W + x);
    let lo = edge[0], hi = edge[0]; const lum = (i) => d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
    edge.forEach(i => { if (lum(i) < lum(lo)) lo = i; if (lum(i) > lum(hi)) hi = i; });
    // when the outline cannot be told apart inside a marked range, the range itself is taken for the fish: its long side over its short side, pattern from the oval inside it
    const byBox = (r) => { if (!bx) return r;
      const bw = bx.x1 - bx.x0, bh = bx.y1 - bx.y0, hz = bw >= bh, L2 = hz ? bw : bh, D2 = hz ? bh : bw, ratio = L2 / D2;
      if (!(ratio >= 1.5 && ratio <= 13) || D2 < 3) return { ok: false, why: 'box', box: true };
      const xm = (bx.x0 + bx.x1) / 2, ym = (bx.y0 + bx.y1) / 2; let us = [], vs = [], ls = [], ci = [];
      const pick = (skipBg) => { us = []; vs = []; ls = []; ci = [];
        for (let y = Math.max(0, Math.floor(bx.y0)); y < Math.min(H, Math.ceil(bx.y1)); y++) for (let x = Math.max(0, Math.floor(bx.x0)); x < Math.min(W, Math.ceil(bx.x1)); x++) {
          const ex = (x + 0.5 - xm) / (bw / 2), ey = (y + 0.5 - ym) / (bh / 2); if (ex * ex + ey * ey > 1) continue;
          const i = y * W + x; if (skipBg && (dist(i, C[0]) <= thr[0] * 0.6 || dist(i, C[1]) <= thr[1] * 0.6)) continue;
          us.push(hz ? x - xm : y - ym); vs.push(hz ? y - ym : x - xm); ls.push(lum(i));
          if (ex * ex + ey * ey < 0.3) ci.push(i); } return us.length; };
      const all = pick(false); if (pick(true) < all * 0.45) pick(false);   // keep the background colour out unless that leaves too little
      const col = findBodyCol(d, ci);
      const seg = segBox(); if (seg) return seg;
      // the oval alone cannot tell spots from a hand or a shine showing round the fish, so a spotted reading is not used here
      const pt = findPattern(us, vs, ls, us.length, -L2 / 2, L2, -D2 / 2, D2); if (pt.pat === 'd') pt.pat = null;
      return { ok: true, ratio, ...pt, col, tone: findTone(col), box: true, byBox: true }; };
    // a fish held in a hand inside a tight frame: split the frame by colour — the fish's own colour from its centre, the hand's from the frame's rim
    const segBox = () => {
      const xa = Math.max(0, Math.floor(bx.x0)), xb = Math.min(W, Math.ceil(bx.x1)), ya = Math.max(0, Math.floor(bx.y0)), yb = Math.min(H, Math.ceil(bx.y1)), bw = xb - xa, bh = yb - ya;
      if (bw < 8 || bh < 8) return null;
      const xm = (xa + xb) / 2, ym = (ya + yb) / 2, rim = [], mid = [], px = [];
      for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) { const i = y * W + x, ex = (x + 0.5 - xm) / (bw / 2), ey = (y + 0.5 - ym) / (bh / 2); px.push(i);
        if (Math.abs(ex) > 0.86 || Math.abs(ey) > 0.92) rim.push(i); else if (ex * ex + ey * ey < 0.12) mid.push(i); }
      const avg = (a) => { const c = [0, 0, 0]; a.forEach(i => { c[0] += d[i * 4]; c[1] += d[i * 4 + 1]; c[2] += d[i * 4 + 2]; }); return c.map(v => v / Math.max(1, a.length)); };
      let F = avg(mid), B = avg(rim); if (Math.hypot(F[0] - B[0], F[1] - B[1], F[2] - B[2]) < 30) return null;
      const m2 = new Uint8Array(N);
      for (let it = 0; it < 5; it++) { const sf = [0, 0, 0, 0], sb = [0, 0, 0, 0];
        px.forEach(i => { const f = dist(i, F) < dist(i, B), q = f ? sf : sb; m2[i] = f ? 1 : 0; q[0] += d[i * 4]; q[1] += d[i * 4 + 1]; q[2] += d[i * 4 + 2]; q[3]++; });
        if (sf[3]) F = sf.slice(0, 3).map(v => v / sf[3]); if (sb[3]) B = sb.slice(0, 3).map(v => v / sb[3]); }
      // the patch of fish colour that holds the frame's centre
      const lab2 = new Uint8Array(N), st = []; let n = 0; const c0 = (Math.round(ym) * W + Math.round(xm)); let seed = -1;
      for (let rr = 0; rr < 6 && seed < 0; rr++) for (let dy = -rr; dy <= rr && seed < 0; dy++) for (let dx = -rr; dx <= rr; dx++) { const i = c0 + dy * W + dx; if (i >= 0 && i < N && m2[i]) { seed = i; break; } }
      if (seed < 0) return null; st.push(seed); lab2[seed] = 1;
      while (st.length) { const i = st.pop(), x = i % W, y = (i / W) | 0; n++;
        [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].forEach(([x2, y2]) => { if (x2 < xa || x2 >= xb || y2 < ya || y2 >= yb) return; const j = y2 * W + x2; if (m2[j] && !lab2[j]) { lab2[j] = 1; st.push(j); } }); }
      if (n < bw * bh * 0.15 || n > bw * bh * 0.85) return null;
      let mx2 = 0, my2 = 0; px.forEach(i => { if (lab2[i]) { mx2 += i % W; my2 += (i / W) | 0; } }); mx2 /= n; my2 /= n;
      let sxx = 0, syy = 0, sxy = 0; px.forEach(i => { if (lab2[i]) { const x = i % W - mx2, y = ((i / W) | 0) - my2; sxx += x * x; syy += y * y; sxy += x * y; } });
      const th = 0.5 * Math.atan2(2 * sxy, sxx - syy), ca = Math.cos(th), sa = Math.sin(th), us = new Float32Array(n), vs = new Float32Array(n), ls = new Float32Array(n), ci = []; let k = 0;
      px.forEach(i => { if (lab2[i]) { const x = i % W - mx2, y = ((i / W) | 0) - my2; us[k] = x * ca + y * sa; vs[k] = -x * sa + y * ca; ls[k] = lum(i); k++; } });
      const pc = (a, p) => { const t = Float32Array.from(a).sort(); return t[Math.max(0, Math.min(t.length - 1, Math.round(p * (t.length - 1))))]; };
      const u0 = pc(us, 0.015), u1 = pc(us, 0.985), v0 = pc(vs, 0.03), v1 = pc(vs, 0.97), len = u1 - u0, dep = v1 - v0;
      if (!(len > 6 && dep > 2)) return null;
      const ratio = len / dep, fill = n / (Math.PI / 4 * len * dep);
      if (ratio < 1.5 || ratio > 13 || fill < 0.55 || fill > 1.3 || len < 0.6 * Math.max(bw, bh)) return null;
      k = 0; const vm2 = (v0 + v1) / 2; px.forEach(i => { if (lab2[i]) { const u = us[k], v = vs[k]; k++; if (u >= u0 + len * 0.2 && u <= u0 + len * 0.8 && Math.abs(v - vm2) <= dep * 0.28) ci.push(i); } });
      const col = findBodyCol(d, ci), fp = []; px.forEach(i => { if (lab2[i]) fp.push(i); });
      return { ok: true, ratio, ...findPattern(us, vs, ls, n, u0, len, v0, dep), col, tone: findTone(col), fin: findWarmFin(d, fp, us, vs, u0, len, v0, dep, [B], col), box: true, bySeg: true };
    };
    let C = [lo, hi].map(i => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]), spread = [0, 0];
    for (let it = 0; it < 6; it++) {
      const sum = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0]];
      edge.forEach(i => { const a = dist(i, C[0]), b = dist(i, C[1]), k = a <= b ? 0 : 1, q = sum[k]; q[0] += d[i * 4]; q[1] += d[i * 4 + 1]; q[2] += d[i * 4 + 2]; q[3]++; q[4] += Math.min(a, b); });
      C = C.map((c, k) => sum[k][3] ? [sum[k][0] / sum[k][3], sum[k][1] / sum[k][3], sum[k][2] / sum[k][3]] : c);
      spread = sum.map(q => q[3] ? q[4] / q[3] : 0);
    }
    const thr = spread.map(v => Math.max(30, v * 3)), mask = new Uint8Array(N);
    for (let i = 0; i < N; i++) if (dist(i, C[0]) > thr[0] && dist(i, C[1]) > thr[1]) mask[i] = 1;
    if (bx) for (let i = 0; i < N; i++) { const x = i % W, y = (i / W) | 0; if (x < bx.x0 || x >= bx.x1 || y < bx.y0 || y >= bx.y1) mask[i] = 0; }
    // the largest connected patch that is not background is taken for the fish
    const lab = new Int32Array(N), stack = new Int32Array(N); let best = 0, bestN = 0, cur = 0;
    for (let i0 = 0; i0 < N; i0++) { if (!mask[i0] || lab[i0]) continue; cur++; let sp = 0, n = 0; stack[sp++] = i0; lab[i0] = cur;
      while (sp) { const i = stack[--sp]; n++; const x = i % W;
        if (x > 0 && mask[i - 1] && !lab[i - 1]) { lab[i - 1] = cur; stack[sp++] = i - 1; }
        if (x < W - 1 && mask[i + 1] && !lab[i + 1]) { lab[i + 1] = cur; stack[sp++] = i + 1; }
        if (i >= W && mask[i - W] && !lab[i - W]) { lab[i - W] = cur; stack[sp++] = i - W; }
        if (i < N - W && mask[i + W] && !lab[i + W]) { lab[i + W] = cur; stack[sp++] = i + W; } }
      if (n > bestN) { bestN = n; best = cur; } }
    if (bestN < N * 0.015 || bestN > N * 0.8) return byBox({ ok: false });
    // its long axis, and how long it is for its depth
    let mx = 0, my = 0; for (let i = 0; i < N; i++) if (lab[i] === best) { mx += i % W; my += (i / W) | 0; } mx /= bestN; my /= bestN;
    let sxx = 0, syy = 0, sxy = 0; for (let i = 0; i < N; i++) if (lab[i] === best) { const x = i % W - mx, y = ((i / W) | 0) - my; sxx += x * x; syy += y * y; sxy += x * y; }
    const th = 0.5 * Math.atan2(2 * sxy, sxx - syy), ca = Math.cos(th), sa = Math.sin(th), us = new Float32Array(bestN), vs = new Float32Array(bestN), ls = new Float32Array(bestN); let k = 0;
    for (let i = 0; i < N; i++) if (lab[i] === best) { const x = i % W - mx, y = ((i / W) | 0) - my; us[k] = x * ca + y * sa; vs[k] = -x * sa + y * ca; ls[k] = lum(i); k++; }
    const pct = (a, p) => { const t = Float32Array.from(a).sort(); return t[Math.max(0, Math.min(t.length - 1, Math.round(p * (t.length - 1))))]; };
    const u0 = pct(us, 0.015), u1 = pct(us, 0.985), v0 = pct(vs, 0.03), v1 = pct(vs, 0.97), len = u1 - u0, dep = v1 - v0;
    if (!(len > 6 && dep > 2)) return byBox({ ok: false });
    const ratio = len / dep;
    // a frame the visitor fitted must be mostly filled by the fish; one just dropped on the photo by a touch may be loose
    if (bx && len < (loose ? 0.25 : 0.6) * Math.max(bx.x1 - bx.x0, bx.y1 - bx.y0)) return byBox({ ok: false });
    // is it fish-like? a compact spindle (fills most of its own ellipse), not cut off by the frame, neither round nor a thread
    let onEdge = 0; for (let i = 0; i < N; i++) if (lab[i] === best) { const x = i % W, y = (i / W) | 0; if (bx ? (x < bx.x0 + 2 || y < bx.y0 + 2 || x >= bx.x1 - 2 || y >= bx.y1 - 2) : (x < 2 || y < 2 || x >= W - 2 || y >= H - 2)) onEdge++; }
    const fill = bestN / (Math.PI / 4 * len * dep);
    if (ratio < 1.5 || ratio > 13 || fill < 0.55 || fill > 1.45 || onEdge > Math.sqrt(bestN) * (bx ? 1.5 : 0.6)) return byBox({ ok: false, why: 'shape', ratio, fill: +fill.toFixed(2), onEdge });
    // with a frame set, the colour split anchored at the frame's centre (where the visitor put the fish) is the check: when they disagree a lot, a hand or shadow got joined to the outline
    if (bx) { const sg = segBox(); if (sg && Math.abs(Math.log(sg.ratio / ratio)) > Math.log(1.25)) return sg; }
    let bb = null; if (!bx) { let a0 = W, a1 = 0, b0 = H, b1 = 0; for (let i = 0; i < N; i++) if (lab[i] === best) { const x = i % W, y = (i / W) | 0; if (x < a0) a0 = x; if (x > a1) a1 = x; if (y < b0) b0 = y; if (y > b1) b1 = y; }
      bb = { x0: Math.max(0, (a0 - 1) / W), y0: Math.max(0, (b0 - 1) / H), x1: Math.min(1, (a1 + 2) / W), y1: Math.min(1, (b1 + 2) / H) }; }
    // the frame that fits the fish found, turned along its long axis (used to place or tighten the yellow frame)
    const ta = Math.abs(th) < 0.07 ? 0 : th, fc = Math.cos(ta), fs = Math.sin(ta); let f0 = 1e9, f1 = -1e9, g0 = 1e9, g1 = -1e9;
    for (let i = 0; i < N; i++) if (lab[i] === best) { const x = i % W - mx, y = ((i / W) | 0) - my, u = x * fc + y * fs, v = -x * fs + y * fc; if (u < f0) f0 = u; if (u > f1) f1 = u; if (v < g0) g0 = v; if (v > g1) g1 = v; }
    const kx = CW / W, ky = CH / H, uc = (f0 + f1) / 2, vc = (g0 + g1) / 2, fx = X0 + (mx + 0.5 + uc * fc - vc * fs) * kx, fy = Y0 + (my + 0.5 + uc * fs + vc * fc) * ky, fw = ((f1 - f0) / 2 + 1.5) * kx, fh = ((g1 - g0) / 2 + 1.5) * ky;
    const fit = { x0: (fx - fw) / W0, y0: (fy - fh) / H0, x1: (fx + fw) / W0, y1: (fy + fh) / H0, ...(ta ? { a: ta } : {}) };
    // body colour: the middle of the flank (head, tail and fin edges left out)
    const ci = [], vm2 = (v0 + v1) / 2; k = 0;
    for (let i = 0; i < N; i++) if (lab[i] === best) { const u = us[k], v = vs[k]; k++; if (u >= u0 + len * 0.2 && u <= u0 + len * 0.8 && Math.abs(v - vm2) <= dep * 0.28) ci.push(i); }
    const col = findBodyCol(d, ci), fp = []; for (let i = 0; i < N; i++) if (lab[i] === best) fp.push(i);
    return { ok: true, ratio, ...findPattern(us, vs, ls, bestN, u0, len, v0, dep), col, tone: findTone(col), fin: findWarmFin(d, fp, us, vs, u0, len, v0, dep, C, col), box: !!bx, bb, fit };
  }
  // body colour in three plain words. A photo gets one word, and only when the reading is clear (light and white balance differ a lot);
  // a drawing gets every word it could pass for, so an in-between species is never counted as a miss.
  // the ground colour of the flank: the lighter half of the pixels, so dark bars, stripes and dots do not darken the reading
  function findBodyCol(d, idx) {
    if (idx.length < 20) return null;
    const lu = (i) => d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11, med = idx.map(lu).sort((a, b) => a - b)[idx.length >> 1], c = [0, 0, 0, 0];
    idx.forEach(i => { if (lu(i) >= med) { c[0] += d[i * 4]; c[1] += d[i * 4 + 1]; c[2] += d[i * 4 + 2]; c[3]++; } });
    return [Math.round(c[0] / c[3]), Math.round(c[1] / c[3]), Math.round(c[2] / c[3])];
  }
  function findHsl(c) {
    const [r, g, b] = c, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = r * 0.3 + g * 0.59 + b * 0.11, sat = mx ? (mx - mn) / mx : 0;
    let h = 0; if (mx > mn) { h = (mx === r ? ((g - b) / (mx - mn)) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4) * 60; if (h < 0) h += 360; }
    return { h, sat, l, warm: h >= 10 && h <= 80 };
  }
  function findTone(c) {
    if (!c) return null;
    const { sat, l, warm } = findHsl(c);
    if (sat >= 0.33 && warm && l >= 60) return 'y';
    if (l < 90) return 'k';
    if (sat < 0.13 && l >= 120) return 's';
    return null;
  }
  function findToneSet(c) {
    if (!c) return '';
    const { sat, l, warm } = findHsl(c);
    return (sat < 0.17 && l >= 130 ? 's' : '') + (sat >= 0.27 && warm ? 'y' : '') + (l < 125 ? 'k' : '');
  }
  // strong orange or red on the fins (the rim of the outline, away from the middle of the body). Read only on a plain background that is not itself warm
  // (a palm or a wooden board is), and only when the body is not orange: then true or false; otherwise null (not read)
  function findWarmFin(d, idx, us, vs, u0, len, v0, dep, bgs, col) {
    if (!col || idx.length < 60 || bgs.some(c => { const { h, sat } = findHsl(c); return sat >= 0.15 && (h <= 60 || h >= 330); })) return null;
    { const { h, sat } = findHsl(col); if (sat >= 0.35 && (h <= 40 || h >= 340)) return null; }
    const warm = (i) => { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      if (mx !== r || mx < 130 || (mx - mn) / mx < 0.5) return false; const hh = (g - b) / (mx - mn) * 60;   // golden brown (loaches, catfish) is left out: amber only when bright and vivid
      return hh >= -20 && (hh <= 30 || (hh <= 40 && mx >= 200 && (mx - mn) / mx >= 0.7)); };
    const vm = v0 + dep / 2; let cN = 0, cW = 0, fN = 0, fW = 0;
    idx.forEach((i, k) => { const u = (us[k] - u0) / len, v = Math.abs(vs[k] - vm) / dep, w = warm(i);
      if (u > 0.25 && u < 0.75 && v < 0.2) { cN++; if (w) cW++; } else if (v > 0.3 || u < 0.1 || u > 0.85) { fN++; if (w) fW++; } });
    if (cN < 20 || fN < 30 || cW > cN * 0.15) return null;
    return fW >= Math.max(6, fN * 0.03);
  }
  function findPattern(us, vs, ls0, bestN, u0, len, v0, dep) {
    const v1 = v0 + dep;
    // shine on the scales is the brightest part of a body: capping brightness there keeps a glint or reflection from reading as a pattern (dark marks are untouched)
    const cap = (() => { const t = Float32Array.from(ls0.slice ? ls0.slice(0, bestN) : ls0).sort(); return t[Math.round(0.7 * (t.length - 1))]; })(), ls = Float32Array.from(ls0, x => Math.min(x, cap));
    // pattern on the middle of the body (head, tail and fin edges left out): variation along the body = bars, across it = a stripe, patchy = dots
    const U = 22, V = 7, g = Array.from({ length: U }, () => new Float32Array(V)), gn = Array.from({ length: U }, () => new Float32Array(V)); let all = 0, alln = 0;
    const vm = (v0 + v1) / 2;
    for (let j = 0; j < bestN; j++) { const a = (us[j] - (u0 + len * 0.14)) / (len * 0.72), b = (vs[j] - (vm - dep * 0.3)) / (dep * 0.6); if (a < 0 || a >= 1 || b < 0 || b >= 1) continue;
      const iu = (a * U) | 0, iv = (b * V) | 0; g[iu][iv] += ls[j]; gn[iu][iv]++; all += ls[j]; alln++; }
    if (alln < 40) return { pat: null };
    const mean = all / alln; for (let a = 0; a < U; a++) for (let b = 0; b < V; b++) g[a][b] = gn[a][b] ? g[a][b] / gn[a][b] : mean;
    const col = Array.from({ length: U }, (_, a) => g[a].reduce((p, x) => p + x, 0) / V), row = Array.from({ length: V }, (_, b) => g.reduce((p, r) => p + r[b], 0) / U);
    const resid = (arr) => { const n = arr.length, xm = (n - 1) / 2, ym = arr.reduce((p, x) => p + x, 0) / n; let sxy2 = 0, sxx2 = 0; arr.forEach((y, x) => { sxy2 += (x - xm) * (y - ym); sxx2 += (x - xm) * (x - xm); }); const bb = sxy2 / sxx2; return arr.map((y, x) => y - ym - bb * (x - xm)); };
    const sd = (arr) => Math.sqrt(arr.reduce((p, x) => p + x * x, 0) / arr.length);
    const rc = resid(col), rr = resid(row); let flips = 0; for (let a = 1; a < U; a++) if (Math.sign(rc[a]) !== Math.sign(rc[a - 1]) && Math.abs(rc[a] - rc[a - 1]) > 3) flips++;
    const cell = []; for (let a = 0; a < U; a++) for (let b = 0; b < V; b++) cell.push(g[a][b] - col[a] - row[b] + mean);
    const sB = sd(rc), sS = sd(rr), sD = sd(cell);
    let acN = 0, acD = 0; for (let a = 0; a < U; a++) for (let b = 0; b < V; b++) { const c0 = cell[a * V + b]; acD += c0 * c0; if (a + 1 < U) acN += c0 * cell[(a + 1) * V + b]; if (b + 1 < V) acN += c0 * cell[a * V + b + 1]; }
    const ac = acD ? acN / acD / 2 : 0;
    const sk = (() => { const m3 = cell.reduce((p, x) => p + x * x * x, 0) / cell.length, s2 = sd(cell); return s2 ? m3 / (s2 * s2 * s2) : 0; })();   // below 0: a few strongly dark spots; above 0: a few strongly light patches (a shine)   // neighbour likeness of the leftover patchiness: about 0 for speckle, higher for real blotches
    // separate dark spots: real dots or blotches make several small dark clumps; a shine or shadow across the body makes one or two big ones
    let nDark = 0, bigDark = 0; { const sdv = sd(cell), seen = new Uint8Array(U * V), dk = (k) => cell[k] < -0.7 * sdv;
      for (let k0 = 0; k0 < U * V; k0++) { if (seen[k0] || !dk(k0)) continue; let n = 0; const st = [k0]; seen[k0] = 1;
        while (st.length) { const k = st.pop(), a = (k / V) | 0, b = k % V; n++;
          [[a - 1, b], [a + 1, b], [a, b - 1], [a, b + 1]].forEach(([a2, b2]) => { if (a2 < 0 || a2 >= U || b2 < 0 || b2 >= V) return; const k2 = a2 * V + b2; if (!seen[k2] && dk(k2)) { seen[k2] = 1; st.push(k2); } }); }
        if (n <= U * V * 0.12) nDark++; else bigDark++; } }
    // only a clear reading is used; anything in between is left for the visitor to answer
    let pat = null;
    if (Math.max(sB, sS, sD) < 6) pat = 'n';
    else if (sB >= 9 && sB >= sS * 1.3 && sB >= sD * 0.9 && flips >= 4) pat = 'b';
    else if (sS >= 9 && sS >= sB * 1.3 && sS >= sD * 0.9) pat = 's';
    else if (sD >= 13 && sD >= Math.max(sB, sS) * 1.25 && ac >= 0.15 && nDark >= 4 && nDark > bigDark * 3) pat = 'd';
    return { pat, sB: +sB.toFixed(1), sS: +sS.toFixed(1), sD: +sD.toFixed(1), flips, ac: +ac.toFixed(2), nDark, bigDark, sk: +sk.toFixed(2) };
  }
  // how long each species is for its depth, measured once from its own drawing with the same routine
  const FIND_RATIO = {}, FIND_TONES = {};
  const findTonesOf = (id) => { findRatioOf(id); return FIND_TONES[id] || ''; };
  function findRatioOf(id) {
    if (FIND_RATIO[id] !== undefined) return FIND_RATIO[id];
    let r = null;
    try { const sp = SPECIES.find(x => x.id === id), c = document.createElement('canvas'); c.width = 300; c.height = 190; const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, 300, 190);
      x.save(); x.translate(150, 95); drawFishIllustration(x, sp, 250, 150, 0); x.restore(); const a = findAnalyze(c); if (a.ok) { r = a.ratio * 1.4; FIND_TONES[id] = findToneSet(a.col); }   // drawings show spread fins, which make them look about 1.4 times deeper than the body alone
      // better than the drawing: total length over body depth from the measured body depth (reference photos), with a little allowance for folded fins
      const pf = sp.shape !== 'pleco' && FISH_PROFILES[sp.shape] ? Object.assign({}, FISH_PROFILES[sp.shape], sp.prof || {}) : null;
      if (pf && pf.depth && pf.tail !== 'sword') r = (1 + (pf.tailLen || 0.2) * 0.95) / (pf.depth * 1.08); } catch (_) {}
    return (FIND_RATIO[id] = r);
  }
  const findState = { group: null, url: null, q: {}, an: null, box: null };
  function renderFind() {
    const body = document.getElementById('findBody'); if (!body) return;
    document.getElementById('findTitle').textContent = L('🎣 채집한 물고기 찾기', '🎣 Which fish did I catch?', '🎣 採集した魚をさがす');
    const g = FIND_GROUPS.find(x => x.k === findState.group);
    const nameOf = (id) => loc((SPECIES.find(x => x.id === id) || {}).name || {});
    const li = state.lang === 'en' ? 1 : state.lang === 'ja' ? 2 : 0;
    const nAns = Object.keys(findState.q).length, an = findState.an, bxs = findState.box;
    // candidates: the chosen group, or all 61 when only questions were answered (then the best twelve); in-range first, then by fit, then the usual order
    let ranked = (g ? g.ids : FIND_GROUPS.flatMap(x => x.ids)).map((id, i) => ({ id, i, ...findScore(id, findState.q) }));
    if (nAns) ranked.sort((a, b) => (a.out - b.out) || (b.n - a.n) || (Math.round(a.rd * 20) - Math.round(b.rd * 20)) || (a.i - b.i));   // equal fits: the closer body proportion first
    if (!g) ranked = ranked.slice(0, 12);
    // with a photo the result comes straight under it; the shape and trait choices fold away, and open by themselves when the photo gave nothing
    const photo = !!findState.url, byPhoto = !!(an && an.url === findState.url && an.ok && findState.q.ratio), no = photo ? '' : '3. ';
    const moreOpen = findState.more !== undefined ? findState.more : photo ? (!!an && an.url === findState.url && !byPhoto) : !!(g || nAns);
    const pick = `
      <b>${L('1. 어떤 모양에 가까운가요?', '1. Which shape is it closest to?', '1. どの形に近いですか？')}</b>
      <div class="find-groups">${FIND_GROUPS.map(x => `<button type="button" class="find-group ${x.k === findState.group ? 'on' : ''}" data-find-group="${x.k}"><canvas width="204" height="132" data-thumb-kind="fish" data-thumb-id="${x.rep}" aria-hidden="true"></canvas><span>${x.name()}</span><small>${x.hint()}</small></button>`).join('')}</div>
      <b>${L('2. 아는 것만 골라 주세요 (선택)', '2. Pick what you know (optional)', '2. 分かるものだけ選んでください（任意）')}</b>
      <div class="find-note">${L('고른 답과 맞는 순서로 후보를 정렬해요. 모르는 항목은 비워 두세요. 한 번 더 누르면 지워져요.', 'Candidates are sorted by how well they fit your answers. Leave blank what you do not know; tap again to clear.', '選んだ答えに合う順に候補を並べます。分からない項目は空のままで。もう一度押すと消えます。')}</div>
      <div class="find-qs">${FIND_QS.map(x => `<div class="find-q"><span>${x.name()}</span><div class="find-chips">${x.opts.map(o => `<button type="button" class="find-chip ${findState.q[x.k] === o[0] ? 'on' : ''}" data-find-q="${x.k}" data-find-v="${o[0]}" aria-pressed="${findState.q[x.k] === o[0]}">${o[1]()}</button>`).join('')}</div></div>`).join('')}</div>`;
    const list = `
      ${g || nAns ? `<b id="findListHead">${g ? L(`${no}${g.name()} 후보 ${ranked.length}종`, `${no}${g.name()}: ${ranked.length} candidates`, `${no}${g.name()} の候補 ${ranked.length}種`) : L(`${no}64종 가운데 잘 맞는 ${ranked.length}종`, `${no}The ${ranked.length} best fits among all 64`, `${no}64種のうちよく合う${ranked.length}種`)}</b>
        ${g ? `<div class="find-warn">⚠️ ${g.warn()}</div>` : `<div class="find-note">${L('모양 무리를 고르면 닮은 보호종 주의도 함께 보여요.', 'Pick a shape group to also see the protected look-alikes.', '形のグループを選ぶと、似た保護種の注意も表示されます。')}</div>`}
        <div class="find-list">${ranked.map(r => { const id = r.id, k = FIND_KEY[id] || [], sp = SPECIES.find(x => x.id === id) || {}; const ko = (sp.name || {}).ko || '';
          return `<div class="find-card ${r.out ? 'out' : ''}" data-find-id="${id}" data-find-n="${r.n}"><canvas width="224" height="144" data-thumb-kind="fish" data-thumb-id="${id}" aria-hidden="true"></canvas><div><b>${nameOf(id)}</b> ${r.m ? `<span class="find-score ${r.n === r.m ? 'full' : ''}">${L('일치', 'Fits', '一致')} ${r.n}/${r.m}</span>` : ''} ${r.out ? `<span class="find-out">${L('이 수계에는 없는 것으로 알려짐', 'Not known from this river system', 'この水系には分布しないとされる')}</span>` : ''} ${k[3] ? `<span class="find-tag">${L('한국 고유종', 'Korean endemic', '韓国固有種')}</span>` : ''}
            ${r.m ? `<div class="fc-why" aria-label="${L('맞는 항목과 다른 항목', 'What fits and what does not', '合う項目と違う項目')}">${r.why.map(([wk, ok]) => `<span class="${ok ? 'ok' : 'no'}" data-why="${wk}">${ok ? '✓' : '✗'} ${FIND_WHY[wk]()}</span>`).join('')}</div>` : ''}
            <div class="fc-key">${k[li] || ''}</div><div class="fc-meta"><span>${L('다 자라면', 'Adult', '成魚')} ${sp.sizeCm || '?'}cm</span><a href="https://www.naturing.net/o/card?observation_name=${encodeURIComponent(id === 'kr_medaka' ? '송사리' : ko.replace(/\s*\(.*$/, '').replace(/^토종\s*/, '').replace(/^한국산\s*/, ''))}" target="_blank" rel="noopener noreferrer">${L('네이처링에서 실제 사진 보기 ↗', 'Real photos on Naturing ↗', 'ネイチャリングで実物写真を見る ↗')}</a><button type="button" class="find-chip" data-find-try="${id}">${L('내 수조에 넣으면? ›', 'In my tank? ›', '自分の水槽に入れると？ ›')}</button></div></div></div>`; }).join('')}</div>
        <div class="find-note">${L('보호종 여부는 환경부 멸종위기 야생생물 목록이 기준이며 바뀔 수 있어요. 확실하지 않은 물고기는 잡은 자리에서 바로 놓아주세요.', 'Protected status follows the Ministry of Environment list of endangered wildlife and can change. If you are not sure, release the fish where you caught it.', '保護種かどうかは環境部の絶滅危惧野生生物リストが基準で、変わることがあります。確信が持てない魚は採った場所ですぐ放してください。')}</div>` : ''}`;
    body.innerHTML = `
      <div class="find-note">${L('한국 토종 민물고기 64종 가운데 후보를 좁혀, 내 사진과 그림·구별 포인트를 나란히 비교해요. 자동 판별이 아니라 비교 도우미예요. 먼저 사진을 올리면 이 기기 안에서 체형·무늬·몸 색을 자동으로 읽어 후보를 정렬해요(추정이라 틀릴 수 있어요). 사진은 기기 밖으로 보내지 않아요. 찾는 물고기가 안 나오면 그때 수염·무늬·수계 같은 특징을 골라 좁혀 보세요.', 'Narrow down among 64 Korean native freshwater fishes and compare your photo with the drawings and telling points. This is a comparison aid, not automatic identification. Add a photo and its body shape, pattern and colour are read on this device to sort the candidates (an estimate that can be wrong). Your photo never leaves this device. If your fish does not come up, narrow it down then with traits such as barbels, pattern and river system.', '韓国の在来淡水魚64種から候補をしぼり、自分の写真と絵・見分けポイントを並べて比べます。自動判定ではなく比較の手助けです。写真を選ぶと、この端末の中で体形・模様・体色を自動で読み取り候補を並べます（推定なので外れることがあります）。写真はこの端末の外へ送りません。目当ての魚が出てこないときは、ひげ・模様・水系などの特徴を選んでしぼり込んでください。')}</div>
      <div class="find-photo ${findState.url ? 'has' : ''}">${findState.url ? `<div class="find-crop" id="findCrop"><img id="findImg" src="${findState.url}" alt="" draggable="false">${bxs ? `<div id="findBox" class="find-box" style="left:${(bxs.x0 * 100).toFixed(2)}%;top:${(bxs.y0 * 100).toFixed(2)}%;width:${((bxs.x1 - bxs.x0) * 100).toFixed(2)}%;height:${((bxs.y1 - bxs.y0) * 100).toFixed(2)}%;transform:rotate(${(bxs.a || 0).toFixed(4)}rad)"><i></i><i></i><i></i><i></i><i class="rot"></i></div>` : ''}</div>` : ''}
        <label class="btn btn-sm" style="cursor:pointer">${findState.url ? L('📷 다른 사진', '📷 Another photo', '📷 別の写真') : L('📷 사진 올려서 찾기', '📷 Find with a photo', '📷 写真でさがす')}<input id="findFile" type="file" accept="image/*" hidden></label></div>
      ${findState.url ? `<div class="find-note" id="findCropHint">✂️ ${bxs ? L('노란 틀 안만 측정해요. 틀이 물고기와 어긋나면 모서리를 끌어 맞추고, 비스듬히 찍힌 물고기는 오른쪽 둥근 손잡이를 끌어 틀을 돌리세요. 틀 안쪽을 끌면 옮길 수 있어요.', 'Only the inside of the yellow frame is measured. If it is off, drag its corners to fit; for a fish photographed at a slant, drag the round handle on the right to turn the frame. Drag inside it to move it.', '黄色い枠の中だけを測ります。ずれていたら角をドラッグして合わせ、斜めに写った魚は右の丸いつまみをドラッグして枠を回してください。枠の中をドラッグすると動かせます。') : L('사진에서 물고기를 터치하면 노란 틀이 물고기에 맞춰 생겨요(비스듬한 물고기는 틀도 기울어져요). 어긋나면 모서리와 둥근 손잡이로 고칠 수 있어요.', 'Touch the fish in the photo and a yellow frame is fitted to it (turned to match a slanted fish). If it is off, adjust it with the corners and the round handle.', '写真の魚をタッチすると、黄色い枠が魚に合わせて出ます（斜めの魚には枠も傾きます）。ずれていたら角と丸いつまみで直せます。')} ${bxs ? `<button type="button" class="find-chip" data-find-clear-box="1">${L('틀 지우기', 'Remove frame', '枠を消す')}</button>` : ''}</div>` : ''}
      ${an && an.url === findState.url ? `<div id="findAuto" class="find-auto ${an.ok ? '' : 'fail'}">${an.ok
        ? `🔎 <b>${L('사진 자동 분석 (추정)', 'Photo analysis (estimate)', '写真の自動分析（推定）')}</b> — ${an.byBox ? L('물고기 윤곽을 가려내지 못해 노란 틀의 가로세로 비율로 쟀어요(틀을 물고기에 맞추면 정확해져요): ', 'the outline could not be picked out, so the yellow frame itself was measured (fit the frame to the fish for a better reading): ', '輪郭を見分けられなかったため、黄色い枠の縦横比で測りました（枠を魚に合わせると正確になります）：') : an.box ? L('노란 틀 안에서: ', 'inside the yellow frame: ', '黄色い枠の中で：') : ''}${L(`몸 길이가 높이의 약 ${an.ratio.toFixed(1)}배`, `body about ${an.ratio.toFixed(1)} times as long as deep`, `体長が体高の約${an.ratio.toFixed(1)}倍`)}${an.pat ? ` · ${L('무늬', 'pattern', '模様')}: ${FIND_QS.find(x => x.k === 'pat').opts.find(o => o[0] === an.pat)[1]()}` : ''}${an.tone ? ` · ${L('몸 색', 'colour', '体色')}: ${FIND_QS.find(x => x.k === 'col').opts.find(o => o[0] === an.tone)[1]()}` : ''}${an.fin ? ` · ${L('지느러미: 주황·빨강', 'fins: orange or red', 'ひれ：オレンジ・赤')}` : ''}. ${L('이 값으로 후보를 정렬했어요. 틀렸으면 아래 답을 직접 고치세요.', 'The candidates are sorted with these. If it is wrong, correct the answers below.', 'この値で候補を並べました。違っていたら下の答えを直してください。')} ${findState.q.ratio ? `<button type="button" class="find-chip" data-find-clear-photo="1">${L('분석 지우기', 'Clear analysis', '分析を消す')}</button>` : ''}`
        : an.box ? `🔎 ${L('노란 틀이 물고기 모양(길쭉한 모양)이 아니에요. 모서리를 끌어 물고기의 머리끝부터 꼬리끝까지, 등에서 배까지 맞추고, 비스듬한 물고기는 둥근 손잡이로 틀을 돌려 주세요. 아래 질문은 직접 고를 수 있어요.', 'The yellow frame is not fish-shaped (longer than deep). Drag its corners so it fits the fish from snout to tail tip and from back to belly, and turn it with the round handle for a slanted fish. You can still answer the questions below.', '黄色い枠が魚の形（細長い形）ではありません。角をドラッグして、頭の先から尾の先まで、背から腹まで合わせ、斜めの魚は丸いつまみで枠を回してください。下の質問は自分で選べます。')}`
        : `🔎 ${L('사진에서 물고기를 가려내지 못했어요. 사진에서 물고기를 터치해 노란 틀로 직접 지정해 보세요.', 'The fish could not be told from the background. Try touching the fish in the photo and fitting the yellow frame to it yourself.', '写真から魚を見分けられませんでした。写真の魚をタッチして、黄色い枠で範囲を指定してみてください。')} ${L(' 관찰통·손바닥·흰 통처럼 배경이 단순한 곳에서 물고기가 가운데 오게 찍으면 잘 돼요. 아래 질문은 직접 고를 수 있어요.', 'A plain background (viewing box, palm, white tray) with the fish in the middle works best. You can still answer the questions below.', '観察ケース・手のひら・白い容器など単純な背景で、魚が中央に来るように撮るとうまくいきます。下の質問は自分で選べます。')}`}</div>` : ''}
      ${photo ? list + `<details class="find-more" id="findMore" ${moreOpen ? 'open' : ''}><summary>🔍 ${byPhoto ? L('찾는 물고기가 없나요? 모양과 특징을 골라 비슷한 종을 찾아보세요', 'Not there? Pick a shape and traits to look for similar fishes', '見つかりませんか？形と特徴を選んで似た種をさがしましょう') : L('모양과 특징을 골라 비슷한 종을 직접 찾아보세요', 'Pick a shape and traits to look for similar fishes yourself', '形と特徴を選んで、似た種を自分でさがしましょう')}</summary>${pick}</details>` : `<details class="find-more" id="findMore" ${moreOpen ? 'open' : ''}><summary>🔍 ${L('사진이 없나요? 모양·무늬·수계를 골라 찾아보세요', 'No photo? Pick a shape, pattern and river system instead', '写真がありませんか？形・模様・水系を選んでさがしましょう')}</summary>${pick}</details>` + list}
      <div class="photo-actions"><button type="button" class="btn btn-sm" data-find-close="1">${L('닫기', 'Close', '閉じる')}</button></div>`;
    drawAllThumbnails(body);
    // a new photo: analyse it once it has loaded, fill in what the visitor has not answered, and sort again
    const im = document.getElementById('findImg');
    if (im && (!findState.an || findState.an.url !== findState.url)) {
      const url = findState.url, run = () => { if (findState.url !== url || (findState.an && findState.an.url === url)) return;
        let a = { ok: false }; try { a = findAnalyze(im, findState.box, !!findState.loose); } catch (_) {}
        if (findState.loose && a.ok && !a.byBox && a.fit) findState.box = a.fit; findState.loose = false;
        findState.an = { ...a, url };
        if (findState.autoPat) { delete findState.q.pat; findState.autoPat = false; }   // what an earlier reading filled in does not outlive it
        if (findState.autoCol) { delete findState.q.col; findState.autoCol = false; }
        delete findState.q.fin;
        if (a.ok) { if (a.fin) findState.q.fin = 'w'; findState.q.ratio = a.ratio; if (a.pat && !findState.q.pat) { findState.q.pat = a.pat; findState.autoPat = true; } if (a.tone && !findState.q.col) { findState.q.col = a.tone; findState.autoCol = true; } } else delete findState.q.ratio;
        window.sjTrack?.('find_photo', { ok: a.ok ? 1 : 0, box: findState.box ? 1 : 0 }); renderFind(); };
      if (im.complete && im.naturalWidth) run(); else im.addEventListener('load', run, { once: true });
    }
  }
  function initFind() {
    const m = document.getElementById('findModal'); if (!m) return;
    document.addEventListener('click', (e) => { if (e.target.closest('[data-find-open]')) { window.sjTrack?.('find_open'); renderFind(); m.classList.add('open'); } });
    m.addEventListener('click', (e) => {
      const gb = e.target.closest('[data-find-group]');
      if (gb) { findState.group = gb.dataset.findGroup; window.sjTrack?.('find_group', { group: findState.group }); renderFind(); const h = document.getElementById('findListHead'); if (h) h.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); return; }
      const tb = e.target.closest('[data-find-try]');
      if (tb) { window.sjTrack?.('find_try', { id: tb.dataset.findTry }); m.classList.remove('open'); openDetailModal('fish', tb.dataset.findTry); return; }
      if (e.target.closest('[data-find-clear-box]')) { findState.box = null; findState.an = null; renderFind(); return; }
      if (e.target.closest('[data-find-clear-photo]')) { delete findState.q.ratio; delete findState.q.fin; if (findState.autoPat) { delete findState.q.pat; findState.autoPat = false; } if (findState.autoCol) { delete findState.q.col; findState.autoCol = false; } renderFind(); return; }
      const qb = e.target.closest('[data-find-q]');
      if (qb) { const k = qb.dataset.findQ, v = qb.dataset.findV; if (k === 'pat') findState.autoPat = false; if (k === 'col') findState.autoCol = false; if (findState.q[k] === v) delete findState.q[k]; else findState.q[k] = v; window.sjTrack?.('find_q', { q: k }); renderFind(); return; }
      if (e.target.closest('[data-find-close]') || e.target === m) m.classList.remove('open');
    });
    // touching the photo puts a frame on it (around the fish already found, if the touch is on it); corners resize, the inside moves; only the frame is measured
    let fd = null; const c01 = (v) => Math.max(0, Math.min(1, v));
    const at = (e, w) => { const r = w.getBoundingClientRect(); return [c01((e.clientX - r.left) / r.width), c01((e.clientY - r.top) / r.height)]; };
    const showBox = (w, b) => { let el = document.getElementById('findBox'); if (!el) { el = document.createElement('div'); el.id = 'findBox'; el.className = 'find-box'; el.innerHTML = '<i></i><i></i><i></i><i></i><i class="rot"></i>'; w.appendChild(el); }
      el.style.left = b.x0 * 100 + '%'; el.style.top = b.y0 * 100 + '%'; el.style.width = (b.x1 - b.x0) * 100 + '%'; el.style.height = (b.y1 - b.y0) * 100 + '%'; el.style.transform = 'rotate(' + (b.a || 0) + 'rad)'; };
    // the frame in screen pixels, and a point seen from the (possibly turned) frame
    const geo = (b, r) => ({ cx: (b.x0 + b.x1) / 2 * r.width, cy: (b.y0 + b.y1) / 2 * r.height, hw: (b.x1 - b.x0) / 2 * r.width, hh: (b.y1 - b.y0) / 2 * r.height, a: b.a || 0 });
    const loc2 = (G, px, py) => { const dx = px - G.cx, dy = py - G.cy, c = Math.cos(G.a), s2 = Math.sin(G.a); return [dx * c + dy * s2, -dx * s2 + dy * c]; };
    m.addEventListener('pointerdown', (e) => { const w = e.target.closest && e.target.closest('#findCrop'); if (!w || e.button > 0 || fd) return; e.preventDefault();
      const [x, y] = at(e, w), r = w.getBoundingClientRect(); let b = findState.box, mode = 'move', made = false;
      let loose = false;
      if (!b) { made = true; const a = findState.an, bb = a && a.url === findState.url && a.ok && a.bb;
        if (bb && x >= bb.x0 && x <= bb.x1 && y >= bb.y0 && y <= bb.y1) b = a.fit && a.fit.a ? { ...a.fit } : { ...bb };
        else { loose = true; const hw = 0.3, hh = Math.min(0.45, 0.6 * r.width / 3.5 / r.height / 2), cx = Math.max(hw, Math.min(1 - hw, x)), cy = Math.max(hh, Math.min(1 - hh, y)); b = { x0: cx - hw, y0: cy - hh, x1: cx + hw, y1: cy + hh }; } }
      else { const G = geo(b, r), [lx, ly] = loc2(G, x * r.width, y * r.height), cs = { nw: [-G.hw, -G.hh], ne: [G.hw, -G.hh], sw: [-G.hw, G.hh], se: [G.hw, G.hh] }, d = (k) => Math.hypot(lx - cs[k][0], ly - cs[k][1]), near = Object.keys(cs).sort((p, q) => d(p) - d(q))[0];
        const inside = Math.abs(lx) < G.hw && Math.abs(ly) < G.hh; mode = Math.hypot(lx - (G.hw + 21), ly) < 22 ? 'rot' : d(near) < 26 || !inside ? near : 'move'; }
      fd = { w, id: e.pointerId, x, y, mode, made, loose, b0: { ...b }, b: { ...b }, moved: false }; showBox(w, b); try { w.setPointerCapture(e.pointerId); } catch (_) {} });
    m.addEventListener('pointermove', (e) => { if (!fd || e.pointerId !== fd.id) return; const [x, y] = at(e, fd.w), r = fd.w.getBoundingClientRect(), dx = x - fd.x, dy = y - fd.y, o = fd.b0, mw = Math.max(0.06, 24 / r.width), mh = Math.max(0.04, 14 / r.height);
      let { x0, y0, x1, y1 } = o, a = o.a || 0;
      if (fd.mode === 'rot') { const G = geo(o, r); a = Math.atan2(y * r.height - G.cy, x * r.width - G.cx); if (Math.abs(a) < 0.06) a = 0; }
      else if (fd.mode === 'move') { const mx0 = a ? -(o.x0 + o.x1) / 2 : -o.x0, mx1 = a ? 1 - (o.x0 + o.x1) / 2 : 1 - o.x1, my0 = a ? -(o.y0 + o.y1) / 2 : -o.y0, my1 = a ? 1 - (o.y0 + o.y1) / 2 : 1 - o.y1;
        const ax = Math.max(mx0, Math.min(mx1, dx)), ay = Math.max(my0, Math.min(my1, dy)); x0 += ax; x1 += ax; y0 += ay; y1 += ay; }
      else if (a) { // a corner of a turned frame: the opposite corner stays where it is
        const G = geo(o, r), c = Math.cos(a), s2 = Math.sin(a), sx = fd.mode[1] === 'w' ? -1 : 1, sy = fd.mode[0] === 'n' ? -1 : 1, ox = G.cx + (-sx * G.hw) * c - (-sy * G.hh) * s2, oy = G.cy + (-sx * G.hw) * s2 + (-sy * G.hh) * c;
        const qx = x * r.width - ox, qy = y * r.height - oy, w2 = Math.max(mw * r.width, sx * (qx * c + qy * s2)), h2 = Math.max(mh * r.height, sy * (-qx * s2 + qy * c)), ncx = ox + (sx * w2 / 2) * c - (sy * h2 / 2) * s2, ncy = oy + (sx * w2 / 2) * s2 + (sy * h2 / 2) * c;
        x0 = (ncx - w2 / 2) / r.width; x1 = (ncx + w2 / 2) / r.width; y0 = (ncy - h2 / 2) / r.height; y1 = (ncy + h2 / 2) / r.height; }
      else { if (fd.mode[1] === 'w') x0 = Math.max(0, Math.min(o.x1 - mw, o.x0 + dx)); else x1 = Math.min(1, Math.max(o.x0 + mw, o.x1 + dx));
        if (fd.mode[0] === 'n') y0 = Math.max(0, Math.min(o.y1 - mh, o.y0 + dy)); else y1 = Math.min(1, Math.max(o.y0 + mh, o.y1 + dy)); }
      fd.b = a ? { x0, y0, x1, y1, a } : { x0, y0, x1, y1 }; if (Math.hypot(dx * r.width, dy * r.height) > 3) fd.moved = true; showBox(fd.w, fd.b); });
    const fend = (e) => { if (!fd || e.pointerId !== fd.id) return; const f = fd; fd = null;
      // a touch that neither made the frame nor moved anything changes nothing
      if (e.type === 'pointercancel' || (!f.made && !f.moved)) { renderFind(); return; }
      findState.box = f.b; findState.loose = !!(f.loose && !f.moved); findState.an = null; window.sjTrack?.('find_box'); renderFind(); };
    m.addEventListener('toggle', (e) => { if (e.target.id === 'findMore') findState.more = e.target.open; }, true);
    m.addEventListener('pointerup', fend); m.addEventListener('pointercancel', fend);
    m.addEventListener('change', (e) => { if (e.target.id !== 'findFile') return; const f = e.target.files && e.target.files[0]; if (!f || !/^image\//.test(f.type)) return;
      if (findState.url) URL.revokeObjectURL(findState.url); findState.url = URL.createObjectURL(f); findState.an = null; findState.box = null; findState.more = undefined; delete findState.q.ratio; if (findState.autoPat) { delete findState.q.pat; findState.autoPat = false; } if (findState.autoCol) { delete findState.q.col; findState.autoCol = false; } renderFind(); });
  }
  // ---- 📒 care notebook for the visitor's REAL tank: kept on this device under its own key, so applying a setup never touches it
  const CARE_KEY = 'aq_care';
  const CARE_TASKS = [
    { k: 'wc', icon: '💧', name: () => L('환수', 'Water change', '水換え'), every: 7, opts: [3, 5, 7, 10, 14, 21] },
    { k: 'filter', icon: '🧰', name: () => L('여과기 청소', 'Filter cleaning', 'フィルター掃除'), every: 30, opts: [14, 21, 30, 45, 60, 90] },
    { k: 'fert', icon: '🧪', name: () => L('액비 투여', 'Liquid fertilizer', '液肥投与'), every: 3, opts: [1, 2, 3, 5, 7, 14] },
    { k: 'trim', icon: '✂️', name: () => L('수초 트리밍', 'Plant trimming', '水草トリミング'), every: 14, opts: [7, 14, 21, 30, 45] }
  ];
  function careLoad() {
    try { const o = JSON.parse(localStorage.getItem(CARE_KEY) || 'null'); if (o && Array.isArray(o.log)) return { log: o.log.filter(e => e && typeof e.d === 'string' && typeof e.k === 'string').slice(0, 200), every: (o.every && typeof o.every === 'object') ? o.every : {} }; } catch (_) {}
    return { log: [], every: {} };
  }
  function careSave(c) { try { localStorage.setItem(CARE_KEY, JSON.stringify(c)); } catch (_) {} }
  const careToday = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const careDays = (a, b) => Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / 86400000);
  function careAddDays(ymd, days) {
    const dt = new Date(Date.parse(ymd + 'T12:00:00') + days * 86400000);
    return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
  }
  function careStatus(c, task) {
    const store = (c && typeof c === 'object') ? c : careLoad();
    const every = Number(store.every?.[task.k]) || task.every, last = (Array.isArray(store.log) ? store.log : []).find(e => e.k === task.k);
    if (!last) return { every, last: null };
    const ago = Math.max(0, careDays(last.d, careToday())), left = every - ago;
    return { every, last: last.d, ago, left, tone: left < 0 ? 'late' : left <= 1 ? 'due' : 'ok',
      chip: left < 0 ? L(`${-left}일 지남`, `${-left} d overdue`, `${-left}日超過`) : left === 0 ? L('오늘 할 날', 'due today', '今日が予定日') : L(`${left}일 남음`, `${left} d left`, `あと${left}日`) };
  }
  // a suggested interval from the tank laid out on screen: the fuller it is once the animals are grown, the shorter the interval
  function careSuggest(k) {
    if (k !== 'wc' && k !== 'filter') return null;
    const p = isTankEmpty() ? 0 : Number((state.computed || {}).stockingPctAdult);
    if (!(p > 0)) return null;
    return { pct: Math.round(p), every: k === 'wc' ? (p > 100 ? 3 : p > 80 ? 5 : p > 40 ? 7 : 10) : (p > 100 ? 21 : p > 50 ? 30 : 45) };
  }
  function buildCareSparklines(log) {
    const metrics = [
      { key: 'ph', label: 'pH', unit: '', color: '#38bdf8' },
      { key: 'no3', label: 'NO₃', unit: 'ppm', color: '#f59e0b' },
      { key: 'tds', label: 'TDS', unit: 'ppm', color: '#a78bfa' },
      { key: 'temp', label: L('수온', 'Temp', '水温'), unit: '°C', color: '#34d399' }
    ];
    const cards = [];
    for (const m of metrics) {
      const pts = log.filter(e => typeof e[m.key] === 'number' && Number.isFinite(e[m.key])).slice(0, 14).reverse();
      if (pts.length < 2) continue;
      const vals = pts.map(p => p[m.key]);
      const mn = Math.min(...vals), mx = Math.max(...vals), span = Math.max(0.1, mx - mn);
      const W = 120, H = 26;
      const poly = vals.map((v, i) => `${(i / (vals.length - 1) * W).toFixed(1)},${(H - ((v - mn) / span) * (H - 4) - 2).toFixed(1)}`).join(' ');
      const last = vals[vals.length - 1];
      cards.push(`<div class="care-spark"><div class="care-spark-head"><span>${m.label}</span><b>${last}${m.unit}</b></div><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><polyline fill="none" stroke="${m.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${poly}"/></svg></div>`);
    }
    return cards.length ? `<div class="care-spark-wrap">${cards.join('')}</div>` : '';
  }
  function buildCareIcs(c = careLoad()) {
    const today = careToday();
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sujoda//Aquarium Care//EN', 'CALSCALE:GREGORIAN'];
    for (const task of CARE_TASKS.slice(0, 2)) {
      const st = careStatus(c, task);
      const nextYmd = st.last ? careAddDays(st.last, st.every) : careAddDays(today, st.every);
      const dtStart = nextYmd.replace(/-/g, '') + 'T090000';
      const dtEnd = nextYmd.replace(/-/g, '') + 'T093000';
      const title = `[${L('수조다', 'Sujoda', 'スジョダ')}] ${task.icon} ${task.name()}`;
      lines.push(
        'BEGIN:VEVENT',
        `UID:sujoda-${task.k}-${nextYmd}@sujoda.kr`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${dtStart}`,
        `DTEND:${dtEnd}`,
        `RRULE:FREQ=DAILY;INTERVAL=${st.every}`,
        `SUMMARY:${title}`,
        `DESCRIPTION:${L('수조다 실제 어항 관리 수첩에서 생성된 반복 일정 (https://sujoda.kr)', 'Recurring schedule from Sujoda Care Notebook (https://sujoda.kr)', 'スジョダお世話ノートから作成された定期予定 (https://sujoda.kr)')}`,
        'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, 'END:VALARM',
        'END:VEVENT'
      );
    }
    lines.push('END:VCALENDAR');
    return lines.join('\r\n') + '\r\n';
  }
  function renderCare() {
    const el = document.getElementById('careCard'); if (!el) return;
    const c = careLoad(), esc = (t) => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    const st = CARE_TASKS.map(t => [t, careStatus(c, t)]);
    const ago = (n) => n === 0 ? L('오늘', 'today', '今日') : L(`${n}일 전`, `${n} d ago`, `${n}日前`);
    const sum = st.some(([, x]) => x.last) ? st.filter(([, x]) => x.last).slice(0, 2).map(([t, x]) => `<span class="care-chip ${x.tone}">${t.icon} ${x.chip}</span>`).join('') : L('환수·청소·수질 기록하고 다음 할 날 알림받기', 'log water changes & tests, see what is due', '水換え・掃除・水質を記録して予定を確認');
    const kindName = { wc: L('💧 환수', '💧 Water change', '💧 水換え'), filter: L('🧰 여과기 청소', '🧰 Filter cleaning', '🧰 フィルター掃除'), fert: L('🧪 액비 투여', '🧪 Liquid fert', '🧪 液肥投与'), trim: L('✂️ 수초 트리밍', '✂️ Trimming', '✂️ トリミング'), note: '📝' };
    const fmtEntry = (e) => {
      if (e.k !== 'note') return kindName[e.k] || esc(e.k);
      const nums = [];
      if (Number.isFinite(e.ph)) nums.push(`pH ${e.ph}`);
      if (Number.isFinite(e.no3)) nums.push(`NO₃ ${e.no3}`);
      if (Number.isFinite(e.tds)) nums.push(`TDS ${e.tds}`);
      if (Number.isFinite(e.temp)) nums.push(`${e.temp}°C`);
      const parts = [nums.length ? `🧪 ${nums.join(' · ')}` : '', e.v ? esc(e.v) : ''].filter(Boolean);
      return parts.length ? parts.join(' — ') : '📝';
    };
    const shown = el.dataset.all === '1' ? c.log : c.log.slice(0, 6);
    const sparks = buildCareSparklines(c.log);
    el.innerHTML = `<summary><b>${L('📒 실제 어항 관리 수첩', '📒 Care notebook for your real tank', '📒 実際の水槽のお世話ノート')}</b><span class="care-sum">${sum}</span></summary>
      <div class="care-body">
        <div class="care-note">${L('실제 어항에서 한 일과 수질(pH·NO₃·TDS·수온)을 기록하면 다음 할 날과 추이를 보여드려요. 이 기기에만 저장되고 추천 세팅을 바꿔도 지워지지 않아요.', 'Log maintenance and water tests (pH, NO₃, TDS, temp) to see due dates and trends. Saved locally; switching layouts never erases it.', '実際の水槽のお世話や水質（pH・NO₃・TDS・水温）を記録すると予定日と推移を表示します。端末に保存され設定変更でも消えません。')}</div>
        ${st.map(([t, x]) => `<div class="care-row" data-care-task="${t.k}"><b>${t.icon} ${t.name()}</b><button type="button" class="care-btn" data-care-done="${t.k}">${L('오늘 했어요', 'Done today', '今日やりました')}</button>
          <div class="care-last">${x.last ? `<span>${L('마지막', 'Last', '前回')}: ${ago(x.ago)} (${x.last.slice(5).replace('-', '/')})</span><span class="care-chip ${x.tone}">${x.chip}</span>` : `<span>${L('아직 기록이 없어요', 'No record yet', 'まだ記録がありません')}</span>`}
            <label>${L('주기', 'Every', '間隔')} <select data-care-every="${t.k}">${t.opts.map(n => `<option value="${n}" ${n === x.every ? 'selected' : ''}>${L(`${n}일`, `${n} d`, `${n}日`)}</option>`).join('')}</select></label></div>
          ${(() => { const g = careSuggest(t.k); return g && g.every !== x.every ? `<div class="care-sug" data-care-sug-row="${t.k}">💡 ${L(`화면의 어항과 같다면(다 자랐을 때 수용률 ${g.pct}%) ${g.every}일마다를 추천해요`, `If your tank is like the one on screen (${g.pct}% stocked when grown), every ${g.every} d is suggested`, `画面の水槽と同じなら（成長時の収容率${g.pct}%）${g.every}日ごとがおすすめです`)} <button type="button" class="care-btn" data-care-sug="${t.k}" data-v="${g.every}">${L('적용', 'Use', '適用')}</button></div>` : ''; })()}</div>`).join('')}
        ${sparks}
        <form data-care-form="1">
          <div class="care-water-grid">
            <input id="carePh" type="number" step="0.1" min="4" max="10" placeholder="pH" aria-label="pH">
            <input id="careNo3" type="number" step="1" min="0" max="200" placeholder="NO₃ ppm" aria-label="NO3">
            <input id="careTds" type="number" step="1" min="0" max="2000" placeholder="TDS ppm" aria-label="TDS">
            <input id="careTemp" type="number" step="0.1" min="5" max="40" placeholder="${L('수온 °C', 'Temp °C', '水温 °C')}" aria-label="Temp">
          </div>
          <div class="care-add" style="margin-top:6px;"><input id="careNote" type="text" maxlength="80" placeholder="${L('메모 (예: 환수 30%, 모스 트리밍)', 'Note (e.g. 30% WC, moss trim)', 'メモ（例: 30%換水・トリミング）')}" aria-label="${L('메모', 'Note', 'メモ')}"><button type="submit" class="care-btn">${L('기록', 'Add', '記録')}</button></div>
        </form>
        ${c.log.length ? `<div class="care-log">${shown.map((e) => `<div><time>${esc(e.d.slice(5).replace('-', '/'))}</time><span>${fmtEntry(e)}</span><button type="button" data-care-del="${c.log.indexOf(e)}" aria-label="${L('삭제', 'Delete', '削除')}">✕</button></div>`).join('')}</div>` : ''}
        ${c.log.length > 6 && el.dataset.all !== '1' ? `<button type="button" class="care-btn" data-care-all="1" style="justify-self:start">${L(`기록 ${c.log.length}개 모두 보기`, `Show all ${c.log.length} entries`, `記録${c.log.length}件をすべて表示`)}</button>` : ''}
        <div class="care-ics-bar"><span>📅 ${L('환수·여과기 청소 반복 알림을 폰 캘린더에 등록', 'Add recurring water-change & filter reminders to your calendar', '水換え・掃除の定期リマインダーをカレンダーに登録')}</span><button type="button" class="care-btn" data-care-ics="1">📅 ${L('캘린더(.ics)', 'Calendar (.ics)', 'カレンダー(.ics)')}</button></div>
      </div>`;
  }
  function initCare() {
    const el = document.getElementById('careCard'); if (!el) return;
    const add = (entry) => { const c = careLoad(); c.log.unshift(entry); c.log.length = Math.min(c.log.length, 200); careSave(c); renderCare(); };
    el.addEventListener('click', (e) => {
      const done = e.target.closest('[data-care-done]'), del = e.target.closest('[data-care-del]');
      if (done) { const k = done.dataset.careDone, c = careLoad(); if (c.log.some(x => x.k === k && x.d === careToday())) { showToast(L('오늘은 이미 기록했어요', 'Already logged today', '今日はすでに記録済みです')); return; } add({ d: careToday(), k }); window.sjTrack?.('care_log', { kind: k }); showToast(L('✅ 기록했어요', '✅ Logged', '✅ 記録しました'), 'ok'); }
      else if (del) { const c = careLoad(); c.log.splice(Number(del.dataset.careDel), 1); careSave(c); renderCare(); }
      else if (e.target.closest('[data-care-all]')) { el.dataset.all = '1'; renderCare(); }
      else if (e.target.closest('[data-care-sug]')) { const b = e.target.closest('[data-care-sug]'), c = careLoad(); c.every[b.dataset.careSug] = Number(b.dataset.v); careSave(c); window.sjTrack?.('care_suggest', { kind: b.dataset.careSug }); renderCare(); }
      else if (e.target.closest('[data-care-ics]')) {
        const ics = buildCareIcs(careLoad());
        const u = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }));
        const a = document.createElement('a'); a.href = u; a.download = 'sujoda-care.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
        showToast(L('📅 캘린더 파일(.ics)을 저장했어요 — 열면 폰 캘린더에 등록돼요', '📅 Saved sujoda-care.ics — open it to add reminders', '📅 カレンダーファイル(.ics)を保存しました'), 'ok');
        window.sjTrack?.('care_ics');
      }
    });
    el.addEventListener('change', (e) => { const k = e.target.dataset && e.target.dataset.careEvery; if (!k) return; const c = careLoad(); c.every[k] = Number(e.target.value); careSave(c); renderCare(); });
    el.addEventListener('toggle', () => { if (el.open) renderCare(); });   // the tank on screen may have changed since the notebook was last drawn
    el.addEventListener('submit', (e) => {
      e.preventDefault();
      const num = (id, lo, hi) => { const raw = document.getElementById(id)?.value; if (raw == null || raw === '') return undefined; const n = Number(raw); return Number.isFinite(n) && n >= lo && n <= hi ? Math.round(n * 10) / 10 : undefined; };
      const ph = num('carePh', 4, 10), no3 = num('careNo3', 0, 200), tds = num('careTds', 0, 2000), temp = num('careTemp', 5, 40);
      const v = (document.getElementById('careNote')?.value || '').trim().replace(/[<>]/g, '').slice(0, 80);
      if (!v && ph === undefined && no3 === undefined && tds === undefined && temp === undefined) return;
      const entry = { d: careToday(), k: 'note' };
      if (v) entry.v = v;
      if (ph !== undefined) entry.ph = ph;
      if (no3 !== undefined) entry.no3 = no3;
      if (tds !== undefined) entry.tds = tds;
      if (temp !== undefined) entry.temp = temp;
      add(entry);
      window.sjTrack?.('care_log', { kind: 'note' });
      showToast(L('✅ 수질·메모를 기록했어요', '✅ Measurement / note logged', '✅ 記録しました'), 'ok');
    });
    renderCare();
  }
  function isTankEmpty() {
    return !state.hardscapeItems.length && !state.plantItems.length && !Object.values(state.stockCounts || {}).some(n => n > 0);
  }
  function updateStartOverlay() {
    const el = document.getElementById('startOverlay');
    if (!el) return;
    const show = !startDismissed && isTankEmpty();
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
  function exampleSigNow() {
    return JSON.stringify([state.tankPresetId, state.customW, state.customD, state.customH, state.substrateId, state.selectedFilterIds, state.heaterId, state.lightId, state.co2Mode, state.lightChosen, state.nightMode, state.lightForceOn, state.lightBrightness, state.waterLevel,
      state.hardscapeItems.map(i => [i.id, i.size, i.nx, i.ny]), state.plantItems.map(i => [i.id, i.nx, i.ny]), state.stockCounts]);
  }
  function isExampleTank() {
    if (exampleSig && exampleSig !== exampleSigNow()) exampleSig = null;
    return !!exampleSig;
  }
  function showExampleTank() {
    applySetupPreset('starter', true);
    markSetup();   // set up "now": its clock follows the wall clock, as when a setup is applied by hand
    recalcAndRenderAll(true);
    exampleSig = exampleSigNow();
  }
  function updateExampleBar() {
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
        <button type="button" data-ex="diy">🌿 ${L('직접 꾸미기', 'Build my own', '自分で作る')}</button>
        <button type="button" data-ex="photo">📷 ${L('사진으로', 'Photo', '写真から')}</button>`;
    }
    el.hidden = false;
  }
  // touch: icon-only buttons (⟲ ⟳ ⇋ ☑ ✥ ⧉ ↶ ↷ …) carry their meaning in title=, which a finger never sees — show it for a moment on tap
  (function () {
    let tip = null, tmr = 0;
    document.addEventListener('pointerup', (e) => {
      if (e.pointerType !== 'touch') return;
      const b = e.target.closest && e.target.closest('button[title]');
      if (!b || b.disabled || !b.title) return;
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
    if (act === 'presets') { SJ.presetGroup = 'fish'; openPresetModal(); return; }
    historyCheckpoint();
    setEmptyTank(); state.cycleMaturity = 100;
    exampleSig = null; startDismissed = true;
    if (typeof syncWiringAuto === 'function') syncWiringAuto();
    recalcAndRenderAll(true);
    historyCheckpoint();
    if (act === 'diy') { state.guided = true; state.tankGroup = 'cube'; openShop('layout', 'tank'); }
    else if (act === 'demo') { applySetupPreset('beginner'); }
    else if (act === 'photo') document.getElementById('btnPhoto').click();
  }
  function handleStartOverlayClick(e) {
    const b = e.target.closest('[data-start]');
    if (!b) return;
    const act = b.dataset.start;
    if (act !== 'close') window.sjTrack?.('start_choice', { how: act, from: 'card' });   // how people begin from an empty tank
    if (act === 'fish' || act === 'turtle') { SJ.presetGroup = act; openPresetModal(); return; }
    startDismissed = true;
    updateStartOverlay();
    if (act === 'diy') { state.guided = true; state.tankGroup = 'cube'; openShop('layout', 'tank'); }
    else if (act === 'demo') { applySetupPreset('beginner'); }
    else if (act === 'photo') document.getElementById('btnPhoto').click();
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
    renderHomeStock();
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
    box.innerHTML = `<div class="hs-head hs-top"><button type="button" class="hs-toggle" data-hs-toggle="1" aria-expanded="${open}"><b>🗂️ ${L('내 어항 구성', 'In my tank', 'わたしの水槽')}</b><span class="hs-sum">${sum}</span><span class="hs-caret" aria-hidden="true">${open ? '▴' : '▾'}</span></button><button type="button" class="hs-share" data-share-open="1">🔗 ${L('세팅 공유', 'Share setup', '設定を共有')}</button></div>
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
      nx: Math.max(0.06, Math.min(0.94, (unzoomedX - tank.x) / tank.w)),
      ny: Math.max(0.10, Math.min(0.94, (unzoomedY - tank.y) / tank.h))
    };
  }

  function renderPowerHTML() {
    const c = state.computed;
    const RATE = powerRate(), won = money;
    const hoursOf = (d) => d.type === 'heater' || d.type === 'chiller' ? heaterHours() : d.type === 'bask' ? 10 : d.type === 'light' ? 8 * (state.lightBrightness / 100) : d.type === 'co2' ? 8 : 24;
    const hoursLabel = (d) => d.type === 'heater' || d.type === 'chiller' ? heaterDutyLabel() : d.type === 'bask' ? L('하루 약 10시간', '~10 h/day', '1日約10時間')
      : d.type === 'light' ? L(`하루 8시간 · 밝기 ${state.lightBrightness}%`, `8 h/day · ${state.lightBrightness}%`, `1日8時間・明るさ${state.lightBrightness}%`)
      : d.type === 'co2' ? L('하루 8시간', '8 h/day', '1日8時間') : L('24시간', '24 h/day', '24時間');
    const icon = { filter: '🧽', heater: '🌡️', chiller: '❄️', light: '💡', co2: '🫧', air: '💨', bask: '☀️' };
    const devs = getPowerDevices().map(d => { const kwh = d.watts * hoursOf(d) * 30 / 1000; return { ...d, kwh, cost: kwh * RATE }; });
    const total = devs.reduce((a, d) => a + d.cost, 0) || 1;
    const short = (n) => n.split(' (')[0].split('（')[0];
    return `<div class="pw-box">
      <div class="pw-head">
        <div><span>⚡ ${L('예상 월 전기세', 'Est. monthly electricity', '月額電気代の目安')}</span><b>${L('약 ', '≈ ', '約')}${monthlyCostText()}</b></div>
        <div class="pw-side"><span>${c.totalWatts}W</span><span>${c.monthlyKwh ?? '-'}kWh/${L('월', 'mo', '月')}</span></div>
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
    const hoursOf = (d) => d.type === 'heater' || d.type === 'chiller' ? heaterHours() : d.type === 'bask' ? 10 : d.type === 'light' ? 8 * (state.lightBrightness / 100) : d.type === 'co2' ? 8 : 24;
    const hoursLabel = (d) => d.type === 'heater' || d.type === 'chiller' ? heaterDutyLabel() : d.type === 'bask' ? L('하루 약 10시간 가동', '~10 h/day', '1日約10時間')
      : d.type === 'light' ? L(`하루 8시간 · 밝기 ${state.lightBrightness}%`, `8 h/day · ${state.lightBrightness}%`, `1日8時間・明るさ${state.lightBrightness}%`)
      : d.type === 'co2' ? L('하루 8시간', '8 h/day', '1日8時間') : L('24시간', '24 h', '24時間');
    const devs = getPowerDevices();
    const powerLines = devs.length
      ? devs.map(d => {
          const kwh = d.watts * hoursOf(d) * 30 / 1000;
          return `  - ${d.name}: ${d.watts}W (${hoursLabel(d)}) → ${kwh.toFixed(1)}kWh · ${won(kwh * RATE)}`;
        }).join('\n')
      : `  - ${L('전기 장비 없음', 'No powered gear', '電気機器なし')}`;
    const LINE = '──────────────────────';

    return [
      `${L('수조', 'Tank', '水槽')}: ${dims.w} × ${dims.d} × ${dims.h} cm (${L('실수량', 'net', '実水量')} ${c.netL}L)`,
      (() => { const sc = substrateCalc(); return `${L('바닥재', 'Substrate', '底床')}: ${loc(sub.name)} (${state.substrateSlopeCm ? `${L('앞', 'front', '前')} ${sc ? Math.round(sc.front * 10) / 10 : ''}~${L('뒤', 'back', '奥')} ${sc ? Math.round(sc.back * 10) / 10 : ''}` : state.substrateDepthCm}cm)${sc ? ` · ${L('필요량', 'need', '必要量')} ${Math.round(sc.needL * 10) / 10}L ≈ ${Math.round(sc.kg * 10) / 10}kg${sc.plan ? ` (${sc.plan.plan.map(([sz, n]) => `${sz}${sc.cfg.unit}×${n}`).join(' + ')})` : ''}` : ''}`; })(),
      `${L('여과기', 'Filter', 'ろ過')}: ${filterNames} (${c.totalFlowLph}L/h · ${c.turnover}${L('회/h', 'x/h', '回/h')})`,
      `${L('히터', 'Heater', 'ヒーター')}: ${loc(getHeater().name)}${getHeater().watts ? ` · ${heatCalc().watts}W` : ''} (${L('실내', 'room', '室温')} ${roomTempC()}°C)`,
      `${L('조명', 'Light', '照明')}: ${loc(getLight().name)}`,
      `${L('기포기', 'Air', 'エア')}: ${loc(getAirPump().name)}`,
      `${L('수질', 'Water', '水質')}: ${c.temp}°C · pH ${c.ph} · GH ${c.gh} · DO ${c.dissolvedO2}mg/L`,
      LINE,
      `⚡ ${L('전기세', 'Electricity', '電気代')}`,
      `${L('현재 소비전력', 'Current draw', '現在の消費電力')}: ${c.totalWatts}W`,
      `${L('예상 월 사용량', 'Est. monthly use', '月間使用量')}: ${c.monthlyKwh ?? '-'}kWh`,
      `${L('예상 월 전기세', 'Est. monthly cost', '月額電気代')}: ${L('약 ', '≈ ', '約')}${monthlyCostText()}`,
      powerLines,
      `  ※ ${rateNote()}`,
      LINE,
      `🐟 ${L('생물', 'Livestock', '生体')}`,
      stockLines
    ].join('\n');
  }

  function bindEvents() {
    document.getElementById('selLang').addEventListener('change', (e) => {
      setTimeout(renderPhotoBar, 0);
      state.lang = e.target.value;
      try { localStorage.setItem('aq_lang', state.lang); } catch (_) {}
      recalcAndRenderAll(true);
      renderLogs();
    });

    // undo / redo
    document.getElementById('btnUndo').addEventListener('click', () => historyStep(-1));
    document.getElementById('btnRedo').addEventListener('click', () => historyStep(1));
    // any click / committed input may have changed the layout → record a checkpoint afterwards
    document.addEventListener('click', (e) => { if (e.target.closest?.('[data-sel-nudge]')) return; setTimeout(historyCheckpoint, 0); }, true);   // (a run of ✥ steps is one undo)
    document.addEventListener('change', () => setTimeout(historyCheckpoint, 0), true);
    // Esc closes the top-most open popup the same way a tap outside it does
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      const open = [...document.querySelectorAll('.modal-backdrop.open')];
      if (!open.length) return;
      const top = open.find(m => m.classList.contains('on-top')) || open[open.length - 1];
      top.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    document.addEventListener('keydown', (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '') || document.activeElement?.isContentEditable) return;
      if (document.querySelector('.modal-backdrop.open')) return;
      const k = (e.key || '').toLowerCase();
      if (e.ctrlKey || e.metaKey) {
        if (k === 'z') { e.preventDefault(); historyStep(e.shiftKey ? 1 : -1); return; }
        if (k === 'y') { e.preventDefault(); historyStep(1); return; }
        if (k === 'd' && state.selectedUid && typeof SJ.duplicateSelectedItem === 'function') { e.preventDefault(); SJ.duplicateSelectedItem(); return; }
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && (state.selectedUid || state.selectedFishId) && typeof SJ.deleteSelectedItem === 'function') {
        e.preventDefault();
        SJ.deleteSelectedItem();
      }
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
      if (a) { const pid = a.dataset.presetApply; confirmReplace('tank', () => applySetupPreset(pid)); return; }
      const gb = e.target.closest('[data-preset-group]');
      const cb = e.target.closest('[data-ps-combo]');
      if (cb) { const w = cb.parentElement, o = !w.classList.contains('open'); w.classList.toggle('open', o); cb.setAttribute('aria-expanded', String(o)); return; }
      if (gb) { SJ.presetGroup = gb.dataset.presetGroup; SJ.presetSize = 'all'; document.getElementById('presetBody').innerHTML = renderPresetModalHTML(); drawAllThumbnails(); return; }
      { const w = document.querySelector('#presetBody .ps-groups.open'); if (w) { w.classList.remove('open'); w.querySelector('[data-ps-combo]')?.setAttribute('aria-expanded', 'false'); } }
      const szb = e.target.closest('[data-preset-size]');
      if (szb) { SJ.presetSize = szb.dataset.presetSize; document.getElementById('presetBody').innerHTML = renderPresetModalHTML(); drawAllThumbnails(); return; }
      const lvb = e.target.closest('[data-preset-level]');
      if (lvb) { SJ.presetLevel = Number(lvb.dataset.presetLevel); document.getElementById('presetBody').innerHTML = renderPresetModalHTML(); drawAllThumbnails(); return; }
      if (e.target.closest('[data-preset-close]')) document.getElementById('presetModal').classList.remove('open');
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
      if (document.getElementById('pgHide').checked) { try { localStorage.setItem('aq_photo_guide_hide', '1'); } catch (_) {} }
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
    });

    document.getElementById('btnCollapseTank').addEventListener('click', () => {
      state.tankCollapsed = !state.tankCollapsed;
      document.getElementById('pinnedTankBand').classList.toggle('collapsed', state.tankCollapsed);
      updateAllDisplays();
    });

    // Home ↔ Shop navigation
    document.getElementById('btnOpenLayoutShop').addEventListener('click', () => openShop('layout'));
    document.getElementById('btnOpenFishShop').addEventListener('click', () => openShop('fish', 'fish'));
    document.getElementById('btnShopBack').addEventListener('click', goHome);
    document.getElementById('btnShopBackBottom').addEventListener('click', goHome);
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-cat-page]');
      if (!b || b.disabled) return;
      catPage = Math.max(1, Math.min(catPageTotal, Number(b.dataset.catPage)));
      renderCatalogList();
      const list = document.getElementById('catalogList');
      const pinned = document.querySelector('.top-pinned-shell');
      if (list && !fsScrollTo(list, true)) window.scrollTo({ top: list.getBoundingClientRect().top + window.scrollY - (pinned && !isSplitLayout() ? pinned.offsetHeight : 0) - 60, behavior: 'smooth' });
    });
    document.getElementById('shopTabs').addEventListener('click', (e) => {
      const b = e.target.closest('[data-shop-tab]');
      if (!b) return;
      state.mainTab = b.dataset.shopTab;
      if (state.mainTab === 'fish' && state.selectedUid) { state.selectedUid = null; renderSelectionBar(); }
      renderControlTab();
    });

    // Tank detail modal (📐 button on the tank)
    document.getElementById('btnTankInfo').addEventListener('click', () => {
      document.getElementById('tankInfoModal').classList.add('open');
      renderTankSizeSection();
      renderGearGaps();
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
    });

    // Tap outside a modal to close it
    document.querySelectorAll('.modal-backdrop').forEach(m => {
      m.addEventListener('click', (e) => {
        if (e.target !== m) return;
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
      const compatToggle = e.target.closest('[data-fish-compat-toggle]');
      if (compatToggle) { state.fishCompatOnly = !state.fishCompatOnly; renderControlTab(); return; }
      if (e.target.closest('[data-plant-noco2]')) { state.plantNoCo2Only = !state.plantNoCo2Only; renderControlTab(); return; }
      if (e.target.closest('[data-plant-lightok]')) { state.plantLightOkOnly = !state.plantLightOkOnly; renderControlTab(); return; }
      const fTag = e.target.closest('[data-fish-tag]');
      if (fTag) { state.fishTag = state.fishTag === fTag.dataset.fishTag ? '' : fTag.dataset.fishTag; renderControlTab(); return; }
      const clr = e.target.closest('[data-clear-search]');
      if (clr) {
        if (clr.dataset.clearSearch === 'layout') state.layoutSearch = '';
        else state.fishSearch = '';
        renderControlTab();
        return;
      }
      if (e.target.closest('[data-reset-filters]')) {
        state.layoutCat = 'all'; state.layoutSearch = ''; state.plantNoCo2Only = false; state.plantLightOkOnly = false;
        state.fishCat = 'all'; state.fishSearch = ''; state.fishCompatOnly = false; state.fishTag = '';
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
      if (heaterBtn) { state.heaterId = heaterBtn.dataset.heaterId; recalcAndRenderAll(true); return; }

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

      const layoutDeltaBtn = e.target.closest('[data-layout-delta]');
      if (layoutDeltaBtn) {
        e.stopPropagation();
        const delta = Number(layoutDeltaBtn.dataset.layoutDelta);
        const kind = layoutDeltaBtn.dataset.layoutKind;
        const id = layoutDeltaBtn.dataset.layoutId;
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
        if (state.hardscapeItems.length + state.plantItems.length !== beforeN) notifyLayoutChange(kind, id, delta);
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
      if (e.target.closest('[data-hs-toggle]')) {   // phones: the list of what is in the tank opens and closes on tap (remembered)
        const o = document.body.classList.toggle('stock-open');
        try { localStorage.setItem('aq_stock_open', o ? '1' : '0'); } catch (err) {}
        renderHomeStock(true); return;
      }
      const pick = e.target.closest('[data-hs-pick]');
      if (pick) {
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
      if (b.dataset.ovGo === 'fish') openShop('fish', 'fish'); else openShop('layout', b.dataset.ovGo);
    });

    // Detail modal quantity buttons
    document.getElementById('detailModalBody').addEventListener('click', (e) => {
      const pickBtn = e.target.closest('[data-pick-size]');
      if (pickBtn) {
        state.pickSize[pickBtn.dataset.pickId] = pickBtn.dataset.pickSize;
        openDetailModal(pickBtn.dataset.pickKind || 'hardscape', pickBtn.dataset.pickId);
        renderCatalogList();
        return;
      }
      const mSex = e.target.closest('[data-modal-fish-sex]');
      if (mSex) {
        const id = mSex.dataset.modalFishId;
        addIndividual(id, mSex.dataset.modalFishSex, 0);
        recalcAndRenderAll(true);
        openDetailModal('fish', id);
        notifyFishChange(id, 1);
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
        state.wavePump = Object.assign({}, state.wavePump, { [wpKey]: wpKey === 'side' ? e.target.value : Number(e.target.value) });
        if (wpKey === 'power') { const t = document.getElementById('txtWavePower'); if (t) t.textContent = `${state.wavePump.power}%`; calculateEcosystem(); updateAllDisplays(); }
        else recalcAndRenderAll(true);
        return;
      }
      if (e.target.id === 'selTankGroup') {
        state.tankGroup = e.target.value;
        if (state.tankGroup === 'custom') { state.tankPresetId = 'custom'; recalcAndRenderAll(true); } else renderControlTab();
        return;
      }
      if (e.target.id === 'selTankSize' && e.target.value) {
        state.tankPresetId = e.target.value; state.tankGroup = TANK_PRESETS.find(x => x.id === state.tankPresetId)?.group || null;
        recalcAndRenderAll(true);
        return;
      }
      if (e.target.id === 'selFishCat') { state.fishCat = e.target.value; renderControlTab(); return; }
      if (e.target.id === 'selLayoutCat') { state.layoutCat = e.target.value; renderControlTab(); return; }
      if (e.target.id === 'inpCustomW') { state.customW = Math.max(10, Number(e.target.value) || 20); recalcAndRenderAll(false); }
      if (e.target.id === 'inpCustomD') { state.customD = Math.max(10, Number(e.target.value) || 15); recalcAndRenderAll(false); }
      if (e.target.id === 'inpCustomH') { state.customH = Math.max(10, Number(e.target.value) || 20); recalcAndRenderAll(false); }
      if (['inpCustomW', 'inpCustomD', 'inpCustomH'].includes(e.target.id)) {
        const adv = document.querySelector('.tank-advice');
        if (adv) adv.outerHTML = renderTankAdviceHTML();
      }
      // Sliders: recalc only while dragging (re-rendering would kill the drag on mobile); full re-render on 'change'
      if (e.target.id === 'selSubShape') {
        state.substrateShape = SUB_SHAPES.includes(e.target.value) ? e.target.value : 'flat';
        if (state.substrateShape !== 'flat' && !(state.substrateShapeCm > 0)) state.substrateShapeCm = 4;
        recalcAndRenderAll(true); return;
      }
      if (e.target.id === 'rngSubDepth' || e.target.id === 'rngSubSlope' || e.target.id === 'rngSubShape') {
        if (e.target.id === 'rngSubDepth') state.substrateDepthCm = Number(e.target.value); else if (e.target.id === 'rngSubShape') state.substrateShapeCm = Number(e.target.value); else state.substrateSlopeCm = Number(e.target.value);
        recalcAndRenderAll(false);
        const box = document.querySelector('.sub-calc');
        if (box) box.outerHTML = renderSubstrateCalcHTML();
        const lab = e.target.previousElementSibling?.lastElementChild;
        if (lab) lab.textContent = `${e.target.value} cm`;
      }
      if (e.target.id === 'rngWaterLevel') {
        state.waterLevel = Number(e.target.value) / 100;
        recalcAndRenderAll(false);
        const lab = document.getElementById('txtWaterLevel'); if (lab) lab.textContent = `${e.target.value}%`;
      }
      if (e.target.id === 'rngRoomTemp') {
        state.roomTemp = Number(e.target.value);
        recalcAndRenderAll(false);
        const set = (id, html) => { const el = document.getElementById(id); if (el) el.innerHTML = html; };
        set('txtRoomTemp', `${roomTempC()}°C`); set('txtHeatTemp', `${state.computed.temp}°C`);
        set('heaterGrid', renderHeaterCardsHTML()); set('heatBox', renderHeatHTML());
        document.querySelectorAll('.room-chip').forEach(b => b.classList.toggle('active', Number(b.dataset.roomTemp) === roomTempC()));
      }
      if (e.target.id === 'rngLightBright') { state.lightBrightness = Number(e.target.value); recalcAndRenderAll(false); }
      if (e.target.id === 'rngCo2Bps') { state.co2Bps = Number(e.target.value); recalcAndRenderAll(false); }
      // Search: only refresh the list so the input keeps focus (and Korean IME composition)
      if (e.target.id === 'inpLayoutSearch') { state.layoutSearch = e.target.value; const cb = e.target.parentElement?.querySelector('.search-clear'); if (cb) cb.hidden = !e.target.value; renderCatalogList(); }
      if (e.target.id === 'inpFishSearch') { state.fishSearch = e.target.value; const cb = e.target.parentElement?.querySelector('.search-clear'); if (cb) cb.hidden = !e.target.value; renderCatalogList(); }
    };
    tabContent.addEventListener('input', handlePanelInput);

    tabContent.addEventListener('change', (e) => {
      if (e.target.dataset.canisterIntake) { ensureCanisterPosKey(e.target.dataset.canisterIntake).intake = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
      if (e.target.dataset.canisterHeight) { ensureCanisterPosKey(e.target.dataset.canisterHeight).h = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
      if (e.target.dataset.canisterOutflow) { ensureCanisterPosKey(e.target.dataset.canisterOutflow).outflow = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
      if (e.target.id === 'selSpongePos') { state.filterPositions.sponge_pos = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
      if (e.target.id === 'selHobPos') { state.filterPositions.hob_pos = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
      if (e.target.id === 'selInternalPos') { state.filterPositions.internal_pos = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
      if (e.target.id === 'selOverheadIn') { state.filterPositions.overhead_intake = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
      if (e.target.id === 'selOverheadOut') { state.filterPositions.overhead_outflow = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
      if (e.target.id === 'selSumpIn') { state.filterPositions.sump_intake = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
      if (e.target.id === 'selInternalH') { state.filterPositions.internal_h = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
      if (e.target.id === 'selSumpH') { state.filterPositions.sump_h = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
      if (e.target.id === 'selSumpOut') { state.filterPositions.sump_outflow = e.target.value; recalcAndRenderAll(true); drawFlowBlueprintDiagram(); }
      if (['rngSubDepth', 'rngSubSlope', 'rngSubShape', 'rngLightBright', 'rngCo2Bps', 'rngRoomTemp'].includes(e.target.id)) renderControlTab();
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
    document.getElementById('btnNewCycle').addEventListener('click', () => {
      const prev = { cycleMaturity: state.cycleMaturity, ammonia: state.ammonia, nitrite: state.nitrite, nitrate: state.nitrate, detritus: state.detritus, filterClog: state.filterClog };
      const fresh = state.cycleMaturity >= 100;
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
    document.getElementById('btnReport').addEventListener('click', () => { reportSheet.hidden = !reportSheet.hidden; });
    reportSheet.addEventListener('click', (e) => {
      if (e.target.closest('[data-report-close]')) reportSheet.hidden = true;
      if (e.target.closest('[data-ev-more]')) { state._evShow = (state._evShow || 30) + 50; renderEvents(); }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!document.querySelector('.modal-backdrop.open') && !reportSheet.hidden) reportSheet.hidden = true;
    });
    document.getElementById('btnResetDay').addEventListener('click', () => {
      const KEYS = ['simDay', 'simHour', 'setupClockH', 'lastRealTs', 'plantItems', 'plantCounts', 'fishAge', 'ammonia', 'nitrite', 'nitrate', 'algaeLevel', 'filterClog', 'detritus', 'stockCounts', 'fishSex', 'fishBorn', 'fishSick', 'fishPreg', 'treatUntil', 'events'];
      const prev = JSON.parse(JSON.stringify(Object.fromEntries(KEYS.map(k => [k, state[k]]))));
      // back to the day the tank was set up: plants to planting size (runner plantlets removed), animals young again, fresh water
      state.plantItems = state.plantItems.filter(it => !it.kid).map(it => Object.assign(it, { gr: 1, rd: 0 }));
      state.plantCounts = {}; state.plantItems.forEach(it => { state.plantCounts[it.id] = (state.plantCounts[it.id] || 0) + 1; });
      Object.keys(state.stockCounts).forEach(sid => compactSpecies(sid, (i, k) => !(k in (state.fishBorn || {}))));   // young born here weren't there on day 1
      state.fishBorn = {}; state.fishSick = {}; state.fishPreg = {}; state.treatUntil = 0;
      state.events = []; state._evCounts = {};   // back to set-up day: the record starts over (undo brings it back)
      Object.keys(state.fishAge || {}).forEach(k => { state.fishAge[k] = 0; });
      state.ammonia = 0; state.nitrite = 0; state.nitrate = 0; state.algaeLevel = 0; state.filterClog = 0; state.detritus = 0;
      markSetup();
      recalcAndRenderAll(true);
      showToast(L('📅 세팅한 날(Day 1)로 돌렸어요 · 수초·생물은 처음 크기로, 수질은 새 물로', '📅 Back to set-up day (Day 1) · plants and animals at starting size, fresh water', '📅 セットした日（Day 1）に戻しました · 水草・生体は最初の大きさ、水質は新しい水に'), 'ok', {
        label: L('되돌리기', 'Undo', '元に戻す'),
        fn: () => { Object.assign(state, prev); evSnap(); recalcAndRenderAll(true); }
      });
    });
    document.querySelectorAll('[data-step]').forEach(btn => {
      btn.addEventListener('click', () => advanceSimulationHours(Number(btn.dataset.step)));
    });

    document.getElementById('btnAutoSim').addEventListener('click', () => {
      state.autoSim = !state.autoSim;
      if (state.autoSim) trackOnce('sim_run', {});
      updateAllDisplays();
    });

    document.getElementById('btnWaterChange').addEventListener('click', doWaterChange50);
    document.getElementById('btnBacteria').addEventListener('click', () => {
      state.cycleMaturity = Math.min(100, state.cycleMaturity + 35);
      state.ammonia = Number((state.ammonia * 0.65).toFixed(3));
      state.nitrite = Number((state.nitrite * 0.65).toFixed(3));
      recalcAndRenderAll(false);
      addLog(t('toastBacteria'), 'toastBacteria');
      showToast(t('toastBacteria'));
    });

    document.getElementById('btnFeed').addEventListener('click', feedFish);
    document.getElementById('btnScrapeAlgae').addEventListener('click', scrapeAlgae);
    document.getElementById('btnTreat').addEventListener('click', () => {
      const S = state.fishSick || {}; const types = [...new Set(Object.values(S).map(x => x.t))];
      if (!types.length) return;
      const prev = { treatUntil: state.treatUntil };
      state.treatUntil = state.simDay + 7;
      addEvent('treat');
      calculateEcosystem(); updateAllDisplays();
      const steps = types.map(tp => ({ ich: L('백점병: 수온을 천천히 28–30°C로 올리고 약을 넣음', 'white spot: heat raised slowly to 28–30°C plus remedy', '白点病：水温をゆっくり28–30°Cに上げて投薬'), fin: L('지느러미 썩음병: 환수 후 항균제 약욕', 'fin rot: water change, then antibacterial bath', '尾ぐされ病：換水後に抗菌剤で薬浴'), fungus: L('솜털병: 격리 후 수생균 약욕', 'fungus: isolated and treated for fungus', '水カビ病：隔離して薬浴') }[tp]));
      showToast(L(`💊 7일 동안 치료해요 · ${steps.join(' / ')}. 실제로는 약 설명서를 따르고, 새우·달팽이·수초가 있으면 격리 수조에서 하세요. (게임용 단순 모델이며 진단이 아니에요)`,
        `💊 Treating for 7 days · ${steps.join(' / ')}. In a real tank follow the label, and treat in a hospital tank if you keep shrimp, snails or plants. (A simple game model, not a diagnosis)`,
        `💊 7日間治療します · ${steps.join(' / ')}。実際は薬の説明書に従い、エビ・貝・水草がいる場合は隔離水槽で。（ゲーム用の簡易モデルで診断ではありません）`), 'ok', { label: L('되돌리기', 'Undo', '元に戻す'), fn: () => { Object.assign(state, prev); calculateEcosystem(); updateAllDisplays(); } });
    });
    document.getElementById('btnFilterClean').addEventListener('click', () => {
      const prev = { filterClog: state.filterClog, cycleMaturity: state.cycleMaturity };
      const clog = Math.round((state.filterClog || 0) * 100);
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
      showToast(L(`✂️ 수초 ${list.length}포기를 심었을 때 크기로 다듬었어요`, `✂️ Trimmed ${list.length} plants back to planting size`, `✂️ 水草${list.length}株を植えたときの大きさに整えました`), 'ok', {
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
        if (document.querySelector('.modal-backdrop.open, .report-sheet:not([hidden]), .pa-sheet:not([hidden])')) return;
        document.body.classList.add('fs-quiet');
      }, 5000);
    };
    ['mousemove', 'mousedown', 'touchstart', 'keydown', 'wheel'].forEach(ev => window.addEventListener(ev, () => { if (document.body.classList.contains('tank-full')) fsWake(); }, { passive: true, capture: true }));
    // ---- ⛶ full-screen tank view (real full screen where the browser allows it, otherwise a fixed overlay)
    const setTankFull = (on) => {
      if (document.body.classList.contains('tank-full') === on) return;
      document.body.classList.toggle('tank-full', on);
      state._fullOrient = on ? fullOrient() : null;
      state._fsEdit = false;   // full screen opens for watching; opening a tab's sheet shows the whole tank for setting up
      fsWake();
      document.getElementById('btnFullExit').hidden = !on;
      document.getElementById('btnNvFull').hidden = !on;
      document.getElementById('btnFsFill').hidden = !on;
      if (on) fsEnter(); else fsExit();
      state.selectedUid = null; state.selectedFishId = null; state.selectedFishKey = null; renderSelectionBar();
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
      if (e.key !== 'Escape' || !document.body.classList.contains('tank-full') || document.querySelector('.modal-backdrop.open, .report-sheet:not([hidden]), .pa-sheet:not([hidden])')) return;
      if (SJ.fsTab) fsClose(); else setTankFull(false);
    }, true);   // capture: decide before a popup's own Esc handler closes it
    document.getElementById('fsHud').addEventListener('click', (e) => {
      const tb = e.target.closest('[data-fs-tab]');
      if (tb) { fsOpen(tb.dataset.fsTab); return; }
      const a = e.target.closest('[data-fs-act]');
      if (!a) return;
      const k = a.dataset.fsAct;
      if (k === 'close') fsClose();
      else if (k === 'report') document.getElementById('btnReport').click();
      else if (k === 'time' || k === 'light') { if (SJ.fsTab !== 'care') fsOpen('care'); openCarePanel(k === 'time' ? 'timeBar' : 'lightBar'); }
      else if (k === 'info') { state._fsInfo = !fsInfoOpen(); renderFsHud(); }
      else if (k === 'detail') document.getElementById('btnTankInfo').click();
      else if (k === 'fast') document.getElementById('btnAutoSim').click();
      else if (k === 'pause') {
        if (state.autoSim || (state.realTime && !isTankEmpty())) {
          if (state.autoSim) state.autoSim = false;
          if (state.realTime) document.getElementById('btnRealTime').click(); else updateAllDisplays();
        } else document.getElementById('btnRealTime').click();
      }
    });

    // ---- 💡 light quick panel: on/off, brightness and timer right under the tank
    document.getElementById('lightStatusBadge').addEventListener('click', () => {
      if (document.body.classList.contains('in-shop')) {   // while setting up: jump to the light step instead
        state.mainTab = 'gear'; state.gearStep = 'light'; renderControlTab();
        requestAnimationFrame(() => scrollUnderPinned(document.querySelector('#tabContent .gear-steps')));
        return;
      }
      openCarePanel('lightBar');
    });
    document.getElementById('lightBar').addEventListener('click', (e) => {
      if (e.target.closest('[data-light-close]')) openCarePanel(null);
    });
    document.getElementById('lightModeSeg').addEventListener('click', (e) => {
      const m = e.target.closest('[data-light-mode]')?.dataset.lightMode; if (!m) return;
      state.lightForceOn = m === 'on'; state.nightMode = m === 'off'; state.lightChosen = true;
      recalcAndRenderAll(false);
      showToast(m === 'on' ? L('💡 조명을 직접 켰어요 · 점등 시간과 상관없이 켜져 있어요 (오래 켜 두면 이끼가 늘어요)', '💡 Lights on by hand · they stay on outside the timer (long hours grow algae)', '💡 手動で点灯 · 点灯時間に関係なく点いています（長時間はコケが増えます）')
        : m === 'off' ? L('🌙 조명을 직접 껐어요 · 다시 켤 때까지 꺼져 있어요', '🌙 Lights off by hand · they stay off until you change it', '🌙 手動で消灯 · 変えるまで消えています')
        : L(`⏰ 타이머로 돌아갔어요 · ${SJ.PHOTO_ON}:00에 켜지고 ${SJ.PHOTO_OFF}:00에 꺼져요`, `⏰ Back on the timer · on at ${SJ.PHOTO_ON}:00, off at ${SJ.PHOTO_OFF}:00`, `⏰ タイマーに戻しました · ${SJ.PHOTO_ON}:00点灯、${SJ.PHOTO_OFF}:00消灯`), 'ok');
    });
    document.getElementById('rngLightQuick').addEventListener('input', (e) => {
      state.lightBrightness = Number(e.target.value);
      calculateEcosystem(); updateAllDisplays();
    });
    // remember whether the wiring guide is unfolded (toggle events don't bubble, so listen in the capture phase)
    document.getElementById('tabContent').addEventListener('toggle', (e) => { if (e.target.classList?.contains('wiring-fold')) state.wiringOpen = e.target.open; }, true);
    document.getElementById('btnLightGear').addEventListener('click', () => { openCarePanel(null); openShop('layout', 'gear'); state.gearStep = 'light'; renderControlTab(); });

    document.getElementById('btnToggleGrid').addEventListener('click', (e) => {
      state.showGrid = !state.showGrid;
      e.target.classList.toggle('active', state.showGrid);
      updateAllDisplays();
    });

    document.getElementById('btnZoomIn').addEventListener('click', () => { state.zoom = Math.min(2.5, Number((state.zoom + 0.15).toFixed(2))); updateAllDisplays(); });
    document.getElementById('btnZoomOut').addEventListener('click', () => { state.zoom = Math.max(0.75, Number((state.zoom - 0.15).toFixed(2))); updateAllDisplays(); });
    document.getElementById('btnZoomReset').addEventListener('click', () => { state.zoom = 1.0; state.panX = state.panY = 0; updateAllDisplays(); });

    const canvas = document.getElementById('aquariumCanvas');
    const getCanvasXY = stageXY;
    // everything under a point, smallest first (the smallest is what a first tap picks)
    const itemsAt = (x, y) => {
      const hits = [];
      (state._itemBounds || []).forEach(bd => {
        const pad = 6;
        const q = toItemLocal(bd, x, y);
        if (q.x >= bd.x - pad && q.x <= bd.x + bd.w + pad && q.y >= bd.y - pad && q.y <= bd.y + bd.h + pad) hits.push({ uid: bd.uid, area: bd.w * bd.h, dr: bd.drifted ? 1 : 0 });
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

    const startDrag = (e) => {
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
        state._grpDrag = { uid, was, x, y, moved: 0, pt: getNormalizedPointFromEvent(e), base: G.map(u => { const it = findPlacedItem(u); return it ? { it, nx: it.nx, ny: it.ny } : null; }).filter(Boolean) };
        renderSelectionBar();
        return;
      }
      // rotate knob of the current selection takes priority
      if (state.selectedUid) {
        const bd = (state._itemBounds || []).find(b => b.uid === state.selectedUid);
        if (bd) {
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
      // a fish under the finger wins, unless the tap is on the item that is already selected (so it can still be dragged)
      const fishId = (uid0 && uid0 === state.selectedUid) ? null : findFishAt(x, y);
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
        const pt = getNormalizedPointFromEvent(e);
        const it = findPlacedItem(uid);
        if (it && ATTACHED_PLANTS.has(it.id) && state.plantItems.includes(it)) {
          // a tied-on plant is drawn on the wood, not at its stored height → drag from where its base really is
          const bd = (state._itemBounds || []).find(b => b.uid === uid);
          const tk = get2DTankBounds({ width: canvas.offsetWidth, height: canvas.offsetHeight });
          if (bd) {   // (a little above the base, so letting go in place lands back on the same limb even on a slope)
            it.nx = Math.max(0.06, Math.min(0.94, (bd.baseX - tk.x) / tk.w));
            it.ny = Math.max(0.10, Math.min(0.97, (bd.baseY - tk.y) / tk.h - 0.03));
          }
        }
        if (it && state.plantItems.includes(it) && FLOAT_DRIFT.has(uid)) {
          // a floating plant the current has carried: pick it up from where it is shown
          const bd = (state._itemBounds || []).find(b => b.uid === uid), tk = get2DTankBounds({ width: canvas.offsetWidth, height: canvas.offsetHeight });
          if (bd) it.nx = Math.max(0.03, Math.min(0.97, (bd.baseX - tk.x) / tk.w));
          FLOAT_DRIFT.delete(uid);
        }
        state.dragOffset = { dx: it.nx - pt.nx, dy: it.ny - pt.ny };
      }
    };

    const moveDrag = (e) => {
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
        // one shift for all, stopped where the first member would leave the tank
        let dx = pt.nx - g.pt.nx, dy = pt.ny - g.pt.ny;
        g.base.forEach(b => { dx = Math.max(Math.min(0.06, b.nx) - b.nx, Math.min(Math.max(0.94, b.nx) - b.nx, dx)); dy = Math.max(Math.min(0.10, b.ny) - b.ny, Math.min(Math.max(0.97, b.ny) - b.ny, dy)); });
        g.base.forEach(b => { b.it.nx = b.nx + dx; b.it.ny = b.ny + dy; });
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
      if (!state.draggingUid) return;
      if (e.cancelable) e.preventDefault();
      const pt = getNormalizedPointFromEvent(e);
      const target = findPlacedItem(state.draggingUid);
      const off = state.dragOffset || { dx: 0, dy: 0 };
      if (target) {
        target.nx = Math.max(0.06, Math.min(0.94, pt.nx + off.dx));
        target.ny = Math.max(0.10, Math.min(0.97, pt.ny + off.dy));
        if (ATTACHED_PLANTS.has(target.id) && state.plantItems.includes(target)) target.fall = true;   // placed by hand: lands on the surface under it
      }
    };

    const endDrag = () => {
      if (state._fsPanDrag) {
        const g = state._fsPanDrag;
        state._fsPanDrag = null;
        if (g.moved < 5) {   // a tap, not a drag: on an animal it shows who it is, elsewhere it puts the card away
          if (g.fid) { state.selectedUid = null; state.selectedFishId = g.fid; state.selectedFishKey = g.key; renderSelectionBar(); renderHomeStock(true); }
          else if (state.selectedFishId) { state.selectedFishId = null; state.selectedFishKey = null; renderSelectionBar(); renderHomeStock(true); }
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
      setTimeout(historyCheckpoint, 0);
      if (state.rotatingUid) {
        state.rotatingUid = null;
        state._rotPivot = null;
        renderSelectionBar();
      }
      const cf = document.querySelector('.comp-fold');   // the composition advice follows the main subject
      if (state.draggingUid && cf) { cf.outerHTML = renderCompHTML(); drawAllThumbnails(document.querySelector('.comp-fold')); }
      const tc = state._tapCycle;
      state._tapCycle = null;
      if (tc && state.draggingUid === tc.uid && state.selectedUid === tc.uid) {   // a tap on overlapping things: the next one under the finger
        if (tc.moved < 4) {
          state.selectedUid = tc.under[(tc.under.indexOf(tc.uid) + 1) % tc.under.length];
          renderSelectionBar();
        }
      }
      state.draggingUid = null;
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
        if (!d || e.ctrlKey || e.metaKey || e.altKey || !state.selectedUid) return;
        const ae = document.activeElement;
        if (/^(INPUT|TEXTAREA|SELECT)$/.test(ae?.tagName || '') || ae?.isContentEditable) return;
        if (document.querySelector('.modal-backdrop.open, .report-sheet:not([hidden]), .pa-sheet:not([hidden])')) return;
        if (nudgeSelected(d[0], d[1], e.shiftKey)) e.preventDefault();
      });
    }
    window.addEventListener('mousemove', moveDrag);
    window.addEventListener('mouseup', endDrag);
    // two fingers: pinch to zoom (75–250%) about the point between them and move the view; whatever the first finger had begun (a drag, a turn) is put back
    let pinch = null;
    const pinchOff = () => document.body.classList.contains('tank-full') && !state._fsEdit && !SJ.fsTab;   // (the filled watching view looks around on its own)
    // (listened for on the whole page: the first finger may already have picked something, and the card that opens above the tank moves it from under the fingers)
    const overTank = (e) => [...e.touches].some(q => q.target === canvas);
    document.addEventListener('touchstart', (e) => {
      if (e.touches.length < 2 || state.tankCollapsed || pinchOff() || (!pinch && !overTank(e))) return;
      if (e.cancelable) e.preventDefault(); e.stopImmediatePropagation();
      if (pinch) return;   // a third finger
      const s0 = state._dragStart; state._dragStart = null;
      if (s0 && s0.it) { s0.it.nx = s0.nx; s0.it.ny = s0.ny; s0.it.rot = s0.rot; if (s0.fall === undefined) delete s0.it.fall; else s0.it.fall = s0.fall; }
      if (state._grpDrag) state._grpDrag.base.forEach(b => { b.it.nx = b.nx; b.it.ny = b.ny; });
      const sb0 = state._selBefore; state._selBefore = null;   // what the first finger picked is let go again (it was the start of a pinch, not a tap)
      if (sb0 && (sb0.u !== state.selectedUid || sb0.f !== state.selectedFishId || sb0.g !== (state.groupUids || []).length)) {
        state.selectedUid = sb0.u; state.selectedFishId = sb0.f; state.selectedFishKey = sb0.k; if (state.groupUids) state.groupUids.length = Math.min(state.groupUids.length, sb0.g);
        renderSelectionBar(); renderHomeStock(true);
      }
      state.draggingUid = null; state.rotatingUid = null; state._rotPivot = null; state._grpDrag = null; state._tapCycle = null; state._fsPanDrag = null;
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
    document.addEventListener('touchend', (e) => { if (pinch && e.touches.length < 2) { pinch = null; updateAllDisplays(); } }, true);
    document.addEventListener('touchcancel', () => { if (pinch) { pinch = null; updateAllDisplays(); } }, true);
    canvas.addEventListener('touchstart', (e) => { if (e.touches.length === 1) state._selBefore = { u: state.selectedUid, f: state.selectedFishId, k: state.selectedFishKey, g: (state.groupUids || []).length }; }, { passive: true });
    canvas.addEventListener('touchstart', startDrag, { passive: false });
    canvas.addEventListener('touchstart', (e) => {   // where a one-finger drag or turn began, for a second finger to put it back
      const u = e.touches.length === 1 && (state.draggingUid || state.rotatingUid), it = u && findPlacedItem(u);
      state._dragStart = it ? { it, nx: it.nx, ny: it.ny, rot: it.rot, fall: it.fall } : null;
    }, { passive: true });
    canvas.addEventListener('touchmove', moveDrag, { passive: false });
    canvas.addEventListener('touchend', endDrag);
    canvas.addEventListener('touchend', () => { state._touchTs = Date.now(); });
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      // about the pointer: the spot under it stays put
      const W = canvas.offsetWidth, H = canvas.offsetHeight, q = stageLocal(e), z0 = state.zoom || 1, pn = stagePan(W, H), wx = (q.x - W / 2 - pn.x) / z0 + W / 2, wy = (q.y - H / 2 - pn.y) / z0 + H / 2;
      state.zoom = Math.max(0.75, Math.min(2.5, Number((z0 + (e.deltaY < 0 ? 0.1 : -0.1)).toFixed(2))));
      state.panX = q.x - W / 2 - (wx - W / 2) * state.zoom; state.panY = q.y - H / 2 - (wy - H / 2) * state.zoom; stagePan(W, H);
      updateAllDisplays();
    }, { passive: false });

    document.getElementById('btnBackupOut').addEventListener('click', () => { try { exportBackup(); } catch (_) {} });
    document.getElementById('btnBackupIn').addEventListener('click', () => { const f = document.getElementById('backupFile'); f.value = ''; f.click(); });
    document.getElementById('lnkBackupOut').addEventListener('click', () => document.getElementById('btnBackupOut').click());
    document.getElementById('lnkBackupIn').addEventListener('click', () => document.getElementById('btnBackupIn').click());
    document.getElementById('backupFile').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      if (f.size > 2 * 1024 * 1024) { importBackupText(''); return; }
      f.text().then(importBackupText).catch(() => importBackupText(''));
      document.body.classList.remove('hdr-open'); window.__syncCompact?.();
    });
    document.getElementById('btnSaveLocal').addEventListener('click', () => {
      if (saveSetupNow()) { showToast(t('toastSaved')); window.sjTrack?.('tank_save'); }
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
      const h = document.body.classList.contains('hdr-open'), o = document.body.classList.contains('tools-open');
      const bh = document.getElementById('btnHdrMenu'), bt = document.getElementById('btnMoreTools');
      bh.textContent = h ? '✕' : '☰'; bh.setAttribute('aria-expanded', h); bh.title = FIRST_LOOK ? L('백업 · 초기화', 'Backup · Reset', 'バックアップ・リセット') : L('저장 · 불러오기 · 백업 · 초기화', 'Save · Load · Backup · Reset', '保存・読み込み・バックアップ・リセット'); bh.setAttribute('aria-label', bh.title);
      bt.innerHTML = `🧪 <span class="mt-txt">${L('시뮬레이션', 'Simulate', 'シミュ')} </span>${o ? '▴' : '▾'}`; bt.setAttribute('aria-label', L('시뮬레이션', 'Simulate', 'シミュレーション')); bt.setAttribute('aria-expanded', o); bt.title = L('먹이 · 환수 · 시간 · 보기 도구', 'Feed · water change · time · view tools', '餌・換水・時間・表示ツール');
    };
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
    });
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
    document.addEventListener('visibilitychange', () => { if (document.hidden) autoSaveTick(); });
    // a new release went live while this page stayed open: say so and offer a reload (never reload by itself)
    (function () {
      let last = 0, shown = false;
      const show = (v) => {
        if (shown || !v || v === window.APP_VERSION) return; shown = true;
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
      window.__updShow = show;
      setInterval(check, 600000);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
      setTimeout(check, 30000);
    })();

    document.getElementById('btnLoadLocal').addEventListener('click', () => {
      try {
        const raw = localStorage.getItem('aquarium_sim_save_v2');
        if (!raw) { showToast(t('toastNoSave')); return; }
        applySavedData(JSON.parse(raw));
        recalcAndRenderAll(true);
        renderLogs();
        showToast(t('toastLoaded'));
      } catch (_) {}
    });


    document.getElementById('btnCloseSummaryModal').addEventListener('click', () => {
      document.getElementById('summaryModal').classList.remove('open');
    });

    document.getElementById('btnCopySummary').addEventListener('click', () => {
      const ta = document.createElement('textarea');
      ta.value = document.getElementById('summaryPre').textContent;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(t('toastCopied'));
    });

    document.getElementById('btnResetTank').addEventListener('click', () => {
      const RESET_KEYS = ['hardscapeItems', 'plantCounts', 'plantItems', 'stockCounts', 'fishAge', 'fishSex', 'fishBorn', 'fishSick', 'fishPreg', 'treatUntil', 'events', 'ammonia', 'nitrite', 'nitrate', 'algaeLevel', 'detritus', 'simDay', 'simHour',
        'tankPresetId', 'customW', 'customD', 'customH', 'substrateId', 'substrateDepthCm', 'substrateSlopeCm', 'substrateShape', 'substrateShapeCm', 'selectedFilterIds', 'filterPositions', 'heaterId', 'lightId',
        'lightBrightness', 'lightSpots', 'airStone', 'co2Mode', 'co2Bps', 'airPumpId', 'baskLampId', 'waterLevel', 'roomTemp', 'liquidFert', 'nightMode', 'lightForceOn', 'lightChosen', 'zoom', 'wavePumpId', 'wavePump'];
      const snap = JSON.parse(JSON.stringify(Object.fromEntries(RESET_KEYS.map(k => [k, state[k]]))));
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
          evSnap(); state._wasEmpty = false;   // an undone reset is the same tank, not a new set-up (keeps its day and record)
          state.pellets = []; state._poops = [];
          recalcAndRenderAll(true);
          renderSelectionBar();
          showToast(L('↩ 초기화 전 상태로 되돌렸습니다', '↩ Tank restored', '↩ リセット前に戻しました'), 'ok');
        }
      });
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
    if (!FC.seen || state.tankCollapsed) { FC.off++; return; }   // folded: the canvas shrinks to nothing, which still counts as 'in view'   // nothing to see: the simulation above still runs, the drawing waits
    if (FC.cap && !FC.held && FC.last && now - FC.last < 28) return;
    const edt = FC.last ? Math.min(3, (now - FC.last) / 16.67) : dt;
    FC.last = now; FC.drawn++; SJ.FRAME_DT = edt;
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

  // keep the most recently opened modal above any other open one
  new MutationObserver(muts => {
    muts.forEach(m => {
      const el = m.target;
      if (el.classList.contains('modal-backdrop') && el.classList.contains('open') && !(m.oldValue || '').split(' ').includes('open')) {
        document.querySelectorAll('.modal-backdrop.on-top').forEach(x => x.classList.remove('on-top'));
        el.classList.add('on-top');
      }
    });
  }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });

  // open with the last saved setup (a ?lang= in the address still wins for the language)
  const SAVE_KEY = 'aquarium_sim_save_v2';
  let lastSavedJson = null;
  function setupData() {
    return {
            lang: state.lang, tankPresetId: state.tankPresetId, customW: state.customW, customD: state.customD, customH: state.customH,
            substrateId: state.substrateId, substrateDepthCm: state.substrateDepthCm, substrateSlopeCm: state.substrateSlopeCm, substrateShape: state.substrateShape, substrateShapeCm: state.substrateShapeCm, selectedFilterIds: state.selectedFilterIds,
            filterPositions: state.filterPositions, heaterId: state.heaterId, lightId: state.lightId, lightBrightness: state.lightBrightness,
            co2Mode: state.co2Mode, co2Bps: state.co2Bps, airPumpId: state.airPumpId, airStone: state.airStone, lightSpots: state.lightSpots, baskLampId: state.baskLampId, waterLevel: state.waterLevel, roomTemp: state.roomTemp, liquidFert: state.liquidFert, hardscapeItems: state.hardscapeItems,
            plantCounts: state.plantCounts, plantItems: state.plantItems, stockCounts: state.stockCounts, fishAge: state.fishAge, fishSex: state.fishSex, fishBorn: state.fishBorn, breeding: state.breeding, fishSick: state.fishSick, fishPreg: state.fishPreg, events: state.events, nightMode: state.nightMode, lightChosen: state.lightChosen, lightForceOn: state.lightForceOn, realMode: state.realMode, autoCare: state.autoCare, treatUntil: state.treatUntil, realTime: state.realTime, lastRealTs: state.lastRealTs, photoStart: state.photoStart, setupClockH: state.setupClockH, filterClog: state.filterClog, wavePumpId: state.wavePumpId, wavePump: state.wavePump,
            ammonia: state.ammonia, nitrite: state.nitrite, nitrate: state.nitrate, algaeLevel: state.algaeLevel, detritus: state.detritus,
            cycleMaturity: state.cycleMaturity, simDay: state.simDay, simHour: state.simHour
          };
  }
  function saveSetupNow() {
    exampleSig = null;   // saved by hand: it is theirs now
    try {
      const json = JSON.stringify(setupData());
      if (json === lastSavedJson) return true;
      localStorage.setItem(SAVE_KEY, json);
      lastSavedJson = json;
      return true;
    } catch (_) { return false; }
  }
  // ---- multi-tank slots: manage up to 6 saved tanks locally (and inside JSON backups) ----
  const SLOTS_KEY = 'aq_tank_slots';
  const MAX_SLOTS = 6;
  function slotsLoad() {
    try {
      const o = JSON.parse(localStorage.getItem(SLOTS_KEY) || 'null');
      if (o && Array.isArray(o.slots)) {
        return { activeId: typeof o.activeId === 'string' ? o.activeId : null, slots: o.slots.filter(s => s && typeof s.id === 'string' && typeof s.name === 'string' && s.data && typeof s.data === 'object').slice(0, MAX_SLOTS) };
      }
    } catch (_) {}
    return { activeId: null, slots: [] };
  }
  function slotsSave(store) {
    try { localStorage.setItem(SLOTS_KEY, JSON.stringify(store)); } catch (_) {}
    updateSlotsButton();
  }
  function slotSummary(data) {
    const preset = TANK_PRESETS.find(t => t.id === data.tankPresetId);
    const dims = (preset && preset.id !== 'custom') ? `${preset.w}×${preset.d}×${preset.h}cm` : `${data.customW || 60}×${data.customD || 30}×${data.customH || 36}cm`;
    const nFish = Object.values(data.stockCounts || {}).reduce((a, n) => a + (Number(n) > 0 ? Number(n) : 0), 0);
    const nPl = (data.plantItems || []).length;
    return `${dims} · ${L(`생물 ${nFish} · 수초 ${nPl}`, `${nFish} animals · ${nPl} plants`, `生体${nFish}・水草${nPl}`)}`;
  }
  function defaultSlotName() {
    const d = getTankDims();
    return L(`${d.w}cm 어항`, `${d.w}cm Tank`, `${d.w}cm水槽`);
  }
  function saveToSlot(name, slotId = null) {
    const store = slotsLoad();
    const cleanName = String(name || '').trim().replace(/[<>]/g, '').slice(0, 32) || defaultSlotName();
    const snap = JSON.parse(JSON.stringify(setupData()));
    const now = new Date().toISOString();
    if (slotId) {
      const hit = store.slots.find(s => s.id === slotId);
      if (hit) { hit.name = cleanName; hit.data = snap; hit.savedAt = now; store.activeId = hit.id; slotsSave(store); return hit; }
    }
    if (store.slots.length >= MAX_SLOTS) return null;
    const item = { id: 'sl_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: cleanName, savedAt: now, data: snap };
    store.slots.unshift(item);
    store.activeId = item.id;
    slotsSave(store);
    return item;
  }
  function switchToSlot(slotId) {
    const store = slotsLoad();
    const target = store.slots.find(s => s.id === slotId);
    if (!target || !backupDataOk(target.data)) return false;
    // Auto-preserve current active slot before switching so edits are never lost
    if (store.activeId && store.activeId !== slotId) {
      const cur = store.slots.find(s => s.id === store.activeId);
      if (cur) { cur.data = JSON.parse(JSON.stringify(setupData())); cur.savedAt = new Date().toISOString(); }
    }
    const clone = JSON.parse(JSON.stringify(target.data));
    delete clone.lang;
    applySavedData(clone);
    evSnap(); state._wasEmpty = false; state.pellets = []; state._poops = [];
    recalcAndRenderAll(true); renderSelectionBar(); renderLogs();
    try { historyCheckpoint(); } catch (_) {}
    if (autoSaveOn()) saveSetupNow();
    store.activeId = target.id;
    slotsSave(store);
    return true;
  }
  function duplicateSlot(slotId) {
    const store = slotsLoad();
    if (store.slots.length >= MAX_SLOTS) return null;
    const src = store.slots.find(s => s.id === slotId);
    if (!src) return null;
    const copy = { id: 'sl_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: (src.name + ' (2)').slice(0, 32), savedAt: new Date().toISOString(), data: JSON.parse(JSON.stringify(src.data)) };
    store.slots.unshift(copy);
    slotsSave(store);
    return copy;
  }
  function deleteSlot(slotId) {
    const store = slotsLoad();
    const next = store.slots.filter(s => s.id !== slotId);
    if (next.length === store.slots.length) return false;
    store.slots = next;
    if (store.activeId === slotId) store.activeId = null;
    slotsSave(store);
    return true;
  }
  function updateSlotsButton() {
    const b = document.getElementById('btnTankSlots');
    if (!b) return;
    const n = slotsLoad().slots.length;
    b.textContent = n ? `🐠 ${L('내 어항', 'My tanks', 'マイ水槽')} (${n})` : `🐠 ${L('내 어항', 'My tanks', 'マイ水槽')}`;
    b.title = L('최대 6개 어항 슬롯 저장·전환·백업', 'Save, switch & back up up to 6 tank slots', '最大6つの水槽スロットを保存・切替・バックアップ');
  }
  let _slotCompareId = null;
  function slotCompareMetrics(data) {
    const preset = TANK_PRESETS.find(t => t.id === data.tankPresetId);
    const w = (preset && preset.id !== 'custom') ? preset.w : (Number(data.customW) || 60);
    const d = (preset && preset.id !== 'custom') ? preset.d : (Number(data.customD) || 30);
    const h = (preset && preset.id !== 'custom') ? preset.h : (Number(data.customH) || 36);
    const wl = Number(data.waterLevel ?? 1);
    const grossL = Math.round((w * d * h) / 1000 * 10) / 10;
    const subCm = data.substrateId === 'bare' ? 0 : (Number(data.substrateDepthCm) || 0);
    const netL = Math.max(1, Math.round((grossL * wl - (w * d * subCm) / 1000) * 10) / 10);
    const glassMm = w >= 120 ? 10 : (w >= 90 ? 8 : (w >= 60 ? 6 : 5));
    const areaM2 = (w * d + 2 * (w * h + d * h)) / 10000;
    const estKg = Math.round((netL + areaM2 * glassMm * 2.5 + (w * d * subCm / 1000) * 1.45 + ((data.hardscapeItems || []).length * 1.1) + 2) * 10) / 10;
    const flts = (data.selectedFilterIds || []).map(id => FILTERS.find(f => f.id === id)).filter(Boolean);
    const lt = LIGHTS.find(l => l.id === data.lightId);
    const ht = SJ.HEATERS?.find(x => x.id === data.heaterId);
    const watts = flts.reduce((a, f) => a + (f.watts || 0), 0) + (lt?.watts || 0) + (ht?.watts ? Math.round((Number(data.heaterWatts) || ht.watts) * 0.28) : 0);
    const kwh = (flts.reduce((a, f) => a + (f.watts || 0), 0) * 24 + (lt?.watts || 0) * 8 + (ht?.watts ? (Number(data.heaterWatts) || ht.watts) * 6 : 0)) * 30 / 1000;
    const cost = money(kwh * powerRate());
    const nFish = Object.values(data.stockCounts || {}).reduce((a, n) => a + (Number(n) > 0 ? Number(n) : 0), 0);
    const nPl = (data.plantItems || []).length;
    const co2 = { none: L('없음', 'None', 'なし'), diy: L('자작', 'DIY', '発酵'), pressurized: L('고압', 'Press.', '添加') }[data.co2Mode || 'none'] || L('없음', 'None', 'なし');
    return {
      dims: `${w}×${d}×${h}cm`, netL, estKg, nFish, nPl, watts, cost,
      gear: [flts[0] ? loc(flts[0].name).split(' (')[0].split('（')[0] : L('여과 없음', 'No filter', 'ろ過なし'), lt ? loc(lt.name).split(' (')[0].split('（')[0] : L('조명 없음', 'No light', '照明なし'), `CO₂ ${co2}`].join(' · ')
    };
  }
  function renderSlotsModal() {
    const body = document.getElementById('slotsBody'); if (!body) return;
    const store = slotsLoad();
    const esc = (s) => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    const active = store.slots.find(s => s.id === store.activeId);
    const cmpSlot = _slotCompareId ? store.slots.find(s => s.id === _slotCompareId) : null;
    if (!cmpSlot) _slotCompareId = null;
    const cmpHTML = (() => {
      if (!cmpSlot) return '';
      const curM = slotCompareMetrics(setupData()), slM = slotCompareMetrics(cmpSlot.data);
      const rows = [
        [L('수조 크기', 'Dimensions', '水槽サイズ'), curM.dims, slM.dims],
        [L('실수량', 'Net water', '実水量'), fmtVol(curM.netL), fmtVol(slM.netL)],
        [L('예상 총 하중', 'Est. weight', '推定総重量'), fmtKg(curM.estKg), fmtKg(slM.estKg)],
        [L('생물 · 수초', 'Fish · Plants', '生体・水草'), `${curM.nFish} · ${curM.nPl}`, `${slM.nFish} · ${slM.nPl}`],
        [L('예상 전력 · 월 전기세', 'Power · Est./mo', '消費電力・月額'), `~${curM.watts}W (${curM.cost})`, `~${slM.watts}W (${slM.cost})`],
        [L('핵심 장비', 'Key gear', '主な機材'), curM.gear, slM.gear]
      ];
      return `<div class="slot-cmp">
        <div class="slot-cmp-head"><b>⚖️ ${L('현재 어항 vs 슬롯 비교', 'Current tank vs Slot', '現在の水槽 vs スロット比較')}</b><button type="button" class="buy-clear" data-slot-act="cmp-close">✕</button></div>
        <table class="slot-cmp-tbl">
          <thead><tr><th></th><th>${L('현재 어항', 'Current', '現在')}</th><th>${esc(cmpSlot.name)}</th></tr></thead>
          <tbody>${rows.map(([k, a, b]) => `<tr><th>${k}</th><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody>
        </table>
      </div>`;
    })();
    document.getElementById('txtSlotsTitle').textContent = L(`🐠 내 어항 슬롯 (${store.slots.length}/${MAX_SLOTS})`, `🐠 My Tank Slots (${store.slots.length}/${MAX_SLOTS})`, `🐠 マイ水槽スロット (${store.slots.length}/${MAX_SLOTS})`);
    body.innerHTML = `<form class="slot-new" data-slot-create="1">
        <input id="inpSlotName" type="text" maxlength="32" value="${esc(defaultSlotName())}" placeholder="${L('어항 이름 (예: 30큐브 새우항)', 'Tank name (e.g. 30cm Shrimp)', '水槽名（例: 30cmエビ水槽）')}" aria-label="${L('어항 이름', 'Tank name', '水槽名')}">
        <button type="submit" class="btn btn-teal btn-sm" ${store.slots.length >= MAX_SLOTS ? 'disabled' : ''}>+ ${L('새 슬롯 저장', 'Save new', '新規保存')}</button>
        ${active ? `<button type="button" class="btn btn-sm" data-slot-act="overwrite" data-slot-id="${esc(active.id)}">💾 ${L('현재 슬롯 갱신', 'Update active', '上書き')}</button>` : ''}
      </form>
      ${cmpHTML}
      <div class="slot-list">
        ${store.slots.length ? store.slots.map(s => `<div class="slot-card${s.id === store.activeId ? ' active' : ''}${s.id === _slotCompareId ? ' comparing' : ''}">
          <div class="slot-head"><span class="slot-name">${esc(s.name)}</span>${s.id === store.activeId ? `<span class="slot-badge">${L('사용 중', 'Active', '使用中')}</span>` : ''}</div>
          <div class="slot-meta">${esc(slotSummary(s.data))} · ${esc((s.savedAt || '').slice(0, 10))}</div>
          <div class="slot-acts">
            <button type="button" class="btn btn-teal btn-sm" data-slot-act="load" data-slot-id="${esc(s.id)}">📂 ${L('열기', 'Open', '開く')}</button>
            <button type="button" class="btn btn-sm" data-slot-act="cmp" data-slot-id="${esc(s.id)}">⚖️ ${s.id === _slotCompareId ? L('비교 닫기', 'Hide', '閉じる') : L('비교', 'Compare', '比較')}</button>
            <button type="button" class="btn btn-sm" data-slot-act="dup" data-slot-id="${esc(s.id)}" ${store.slots.length >= MAX_SLOTS ? 'disabled' : ''}>⧉ ${L('복제', 'Duplicate', '複製')}</button>
            <button type="button" class="btn btn-danger btn-sm" data-slot-act="del" data-slot-id="${esc(s.id)}">✕ ${L('삭제', 'Delete', '削除')}</button>
          </div>
        </div>`).join('') : `<div class="slot-empty">${L('여러 어항을 동시에 관리하거나 견적을 비교할 때, 위 버튼으로 현재 어항을 슬롯에 저장해 보세요 (최대 6개).', 'Save up to 6 different tanks here to switch between real tanks or compare layouts.', '最大6つの水槽を保存して、複数の水槽管理やレイアウト比較ができます。')}</div>`}
      </div>
      <div class="slot-bk-bar">
        <span>💾 ${L('다른 기기 이동·안전 보관 (JSON 백업)', 'Move to another device (JSON backup)', '別端末への移行（JSONバックアップ）')}</span>
        <div class="slot-bk-acts">
          <button type="button" class="btn btn-sm" data-slot-act="bk-out">📤 ${L('백업 저장', 'Backup', '保存')}</button>
          <button type="button" class="btn btn-sm" data-slot-act="bk-in">📥 ${L('백업 열기', 'Restore', '復元')}</button>
        </div>
      </div>`;
  }
  function openSlotsModal() {
    renderSlotsModal();
    document.getElementById('slotsModal')?.classList.add('open');
  }
  function bindSlots() {
    document.getElementById('btnTankSlots')?.addEventListener('click', openSlotsModal);
    document.getElementById('btnHdrShare')?.addEventListener('click', openShareModal);
    const m = document.getElementById('slotsModal'); if (!m) return;
    m.addEventListener('click', (e) => {
      if (e.target === m || e.target.closest('[data-slots-close]')) { m.classList.remove('open'); return; }
      const b = e.target.closest('[data-slot-act]'); if (!b) return;
      const act = b.dataset.slotAct, id = b.dataset.slotId;
      if (act === 'bk-out') { exportBackup(); return; }
      if (act === 'bk-in') { m.classList.remove('open'); document.getElementById('backupFile')?.click(); return; }
      if (act === 'cmp-close') { _slotCompareId = null; renderSlotsModal(); return; }
      if (act === 'cmp') { _slotCompareId = (_slotCompareId === id ? null : id); renderSlotsModal(); return; }
      if (act === 'load') {
        if (switchToSlot(id)) { m.classList.remove('open'); showToast(L('🐠 선택한 어항 슬롯을 열었어요', '🐠 Switched tank slot', '🐠 水槽スロットを切り替えました'), 'ok'); }
      } else if (act === 'overwrite') {
        const hit = slotsLoad().slots.find(s => s.id === id);
        if (hit) { saveToSlot(hit.name, id); renderSlotsModal(); showToast(L('💾 현재 슬롯에 저장했어요', '💾 Active slot updated', '💾 現在のスロットを更新しました'), 'ok'); }
      } else if (act === 'dup') {
        if (duplicateSlot(id)) { renderSlotsModal(); showToast(L('⧉ 슬롯을 복제했어요', '⧉ Slot duplicated', '⧉ スロットを複製しました'), 'ok'); }
      } else if (act === 'del') {
        if (deleteSlot(id)) { renderSlotsModal(); showToast(L('🗑️ 슬롯을 삭제했어요', '🗑️ Slot deleted', '🗑️ スロットを削除しました')); }
      }
    });
    m.addEventListener('submit', (e) => {
      if (!e.target.closest('[data-slot-create]')) return;
      e.preventDefault();
      const nm = document.getElementById('inpSlotName')?.value || '';
      const created = saveToSlot(nm);
      if (created) { renderSlotsModal(); showToast(L(`🐠 "${created.name}" 슬롯에 저장했어요`, `🐠 Saved to "${created.name}"`, `🐠 「${created.name}」に保存しました`), 'ok'); }
      else showToast(L('슬롯은 최대 6개까지 저장할 수 있어요', 'Up to 6 slots allowed', 'スロットは最大6つまでです'), 'warn');
    });
    updateSlotsButton();
  }
  function slotsDataOk(s) {
    if (!s || typeof s !== 'object' || Array.isArray(s)) return false;
    if (!Array.isArray(s.slots) || s.slots.length > MAX_SLOTS) return false;
    return s.slots.every(x => x && typeof x.id === 'string' && x.id.length <= 40 && typeof x.name === 'string' && x.name.length <= 40 && !/[<>]/.test(x.name) && backupDataOk(x.data));
  }
  // ---- backup file: the saved setup (+ real-tank care notebook + tank slots) written to (and read back from) a file, so a tank survives cleared browser data or a new device
  function buildBackupPayload() {
    const d = new Date();
    const care = careLoad();
    const slots = slotsLoad();
    const payload = { app: 'sujoda', kind: 'tank-backup', format: 1, appVersion: window.APP_VERSION, savedAt: d.toISOString(), data: setupData() };
    if (care.log.length || Object.keys(care.every).length) payload.care = care;
    if (slots.slots.length) payload.slots = slots;
    return payload;
  }
  function exportBackup() {
    const d = new Date(), p2 = (n) => String(n).padStart(2, '0');
    const body = JSON.stringify(buildBackupPayload());
    const url = URL.createObjectURL(new Blob([body], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = `sujoda-tank-${d.getFullYear()}${p2(d.getMonth() + 1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000);
    showToast(L('📤 백업 파일을 저장했어요 — 다운로드 폴더에 있어요', '📤 Backup file saved — look in your downloads', '📤 バックアップファイルを保存しました — ダウンロードフォルダにあります'), 'ok');
    window.sjTrack?.('tank_backup');
  }
  function careDataOk(care) {
    if (!care || typeof care !== 'object' || Array.isArray(care)) return false;
    const BAD = new Set(['__proto__', 'constructor', 'prototype']);
    const keys = Object.keys(care);
    if (!keys.every(k => (k === 'log' || k === 'every') && !BAD.has(k))) return false;
    if (!Array.isArray(care.log) || care.log.length > 200) return false;
    const DATE = /^\d{4}-\d{2}-\d{2}$/, KIND = /^(?:wc|filter|fert|trim|note)$/;
    const NUMK = new Set(['ph', 'no3', 'tds', 'temp']);
    for (const e of care.log) {
      if (!e || typeof e !== 'object' || Array.isArray(e)) return false;
      const ek = Object.keys(e);
      if (!ek.every(k => (k === 'd' || k === 'k' || k === 'v' || NUMK.has(k)) && !BAD.has(k))) return false;
      if (typeof e.d !== 'string' || !DATE.test(e.d)) return false;
      if (typeof e.k !== 'string' || !KIND.test(e.k)) return false;
      if (e.v !== undefined && (typeof e.v !== 'string' || e.v.length > 120 || /[<>]/.test(e.v))) return false;
      for (const nk of NUMK) if (e[nk] !== undefined && (typeof e[nk] !== 'number' || !Number.isFinite(e[nk]))) return false;
    }
    if (care.every !== undefined) {
      if (!care.every || typeof care.every !== 'object' || Array.isArray(care.every)) return false;
      for (const [k, v] of Object.entries(care.every)) {
        if (!/^(?:wc|filter|fert|trim)$/.test(k) || BAD.has(k)) return false;
        if (typeof v !== 'number' || !Number.isFinite(v) || v < 1 || v > 365) return false;
      }
    }
    return true;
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
      if (++count > 20000 || depth > 6) return false;
      if (v === null || typeof v === 'boolean') return true;
      if (typeof v === 'number') return Number.isFinite(v);
      if (typeof v === 'string') return STR.test(v);
      if (Array.isArray(v)) return v.length <= 1000 && v.every(x => ok(x, depth + 1));
      if (typeof v === 'object') { const ks = Object.keys(v); return ks.length <= 1000 && ks.every(k => KEY.test(k) && !BAD.has(k) && ok(v[k], depth + 1)); }
      return false;
    };
    return keys.every(k => !BAD.has(k) && ok(data[k], 0));
  }
  function importBackupText(text) {
    let o = null; try { o = JSON.parse(text); } catch (_) {}
    const data = o && typeof o === 'object' && o.app === 'sujoda' && o.kind === 'tank-backup' ? o.data : null;
    if (!backupDataOk(data)) { showToast(L('⚠️ 수조다 백업 파일이 아니거나 손상된 파일이에요', '⚠️ This is not a Sujoda backup file, or it is damaged', '⚠️ スジョダのバックアップファイルではないか、破損しています'), 'bad'); return false; }
    const hasCare = o.care !== undefined && careDataOk(o.care);
    const hasSlots = o.slots !== undefined && slotsDataOk(o.slots);
    const snap = JSON.parse(JSON.stringify(setupData()));
    const prevCare = hasCare ? careLoad() : null;
    const prevSlots = hasSlots ? slotsLoad() : null;
    delete data.lang;   // the language stays as the visitor has it now
    applySavedData(data);
    if (hasCare) { careSave({ log: o.care.log, every: o.care.every || {} }); renderCare(); }
    if (hasSlots) { slotsSave(o.slots); }
    evSnap(); state._wasEmpty = false;   // an existing tank with its own day and record, not a new set-up
    state.pellets = []; state._poops = [];
    recalcAndRenderAll(true); renderSelectionBar(); renderLogs();
    try { historyCheckpoint(); } catch (_) {}
    if (autoSaveOn()) saveSetupNow();
    showToast(L(hasCare ? '📥 백업 파일의 수조와 관리 수첩을 불러왔어요' : '📥 백업 파일의 수조를 불러왔어요', hasCare ? '📥 Tank and care notebook loaded from the backup file' : '📥 Tank loaded from the backup file', hasCare ? '📥 バックアップファイルの水槽とお世話ノートを読み込みました' : '📥 バックアップファイルの水槽を読み込みました'), 'ok', {
      label: L('되돌리기', 'Undo', '元に戻す'),
      fn: () => {
        delete snap.lang; applySavedData(snap);
        if (prevCare) { careSave(prevCare); renderCare(); }
        if (prevSlots) { slotsSave(prevSlots); }
        evSnap(); state._wasEmpty = false; state.pellets = []; state._poops = [];
        recalcAndRenderAll(true); renderSelectionBar(); renderLogs();
        if (autoSaveOn()) saveSetupNow();
        showToast(L('↩ 불러오기 전 수조로 되돌렸어요', '↩ Back to the tank you had', '↩ 読み込む前の水槽に戻しました'), 'ok');
      }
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
    b.textContent = light ? '🌙' : '☀️';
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
  function autoSaveTick() {
    if (!autoSaveOn()) return;
    if (isExampleTank()) return;   // the untouched example of a first visit is not the visitor's tank yet
    let has = false; try { has = !!localStorage.getItem('aquarium_sim_save_v2'); } catch (_) {}
    if (isTankEmpty() && !has) return;   // nothing worth keeping yet
    if (!saveSetupNow()) return;
    try {
      const busy = !!document.querySelector('#toast.show .toast-action');   // never push away a message that has a button (Undo …): say it on a later tick
      if (!busy && !isTankEmpty() && (FIRST_LOOK || localStorage.getItem('aq_autosave_auto') === '1') && !localStorage.getItem('aq_autosave_told')) {
        localStorage.setItem('aq_autosave_told', '1');
        if (FIRST_LOOK) showToast(L('⟳ 바꾼 내용은 이 브라우저에 자동으로 저장돼요 · 다음에 열면 그대로 이어져요', '⟳ Your changes are saved in this browser by themselves · next time it opens as you left it', '⟳ 変更はこのブラウザに自動保存されます · 次に開くとそのまま続きます'), 'ok');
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
    b.textContent = on ? L('⟳ 자동저장 켬', '⟳ Auto: on', '⟳ 自動: オン') : L('⟳ 자동저장 끔', '⟳ Auto: off', '⟳ 自動: オフ');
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
  // =========================================================================
  // 🔗 SHARE LINK — the setup travels in the address (#s=...), nothing is uploaded anywhere
  // =========================================================================
  const SHARE_KEYS = ['tankPresetId', 'customW', 'customD', 'customH', 'substrateId', 'substrateDepthCm', 'substrateSlopeCm', 'substrateShape', 'substrateShapeCm', 'selectedFilterIds', 'filterPositions',
    'heaterId', 'lightId', 'lightBrightness', 'co2Mode', 'co2Bps', 'airPumpId', 'baskLampId', 'waterLevel', 'roomTemp', 'liquidFert', 'stockCounts', 'wavePumpId', 'wavePump', 'lightSpots', 'airStone'];
  const r3 = (v) => Math.round((v || 0) * 1000) / 1000;
  function buildSharePayload() {
    const o = { v: 1 };
    SHARE_KEYS.forEach(k => { if (state[k] !== undefined) o[k] = state[k]; });
    o.stockCounts = Object.fromEntries(Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0));
    const pack = (it) => { const a = [it.id, it.size || 'M', r3(it.nx), r3(it.ny)]; if (it.rot || it.flip || it.fall) { a.push(it.rot || 0); if (it.flip || it.fall) a.push(it.flip ? 1 : 0); if (it.fall) a.push(1); } if (typeof it.z === 'number') { while (a.length < 7) a.push(0); a.push(Math.round(it.z * 1e4) / 1e4); } return a; };   // fall: a tied-on plant placed by hand on a lower limb
    o.h = state.hardscapeItems.map(pack);
    o.p = state.plantItems.map(pack);
    return o;
  }
  const b64u = {
    enc: (bytes) => { let bin = ''; bytes.forEach(b => { bin += String.fromCharCode(b); }); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); },
    dec: (str) => { const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(bin, c => c.charCodeAt(0)); }
  };
  async function streamBytes(bytes, Stream) {
    const out = new Response(new Blob([bytes]).stream().pipeThrough(new Stream('deflate-raw')));
    return new Uint8Array(await out.arrayBuffer());
  }
  async function encodeShare(obj) {
    const raw = new TextEncoder().encode(JSON.stringify(obj));
    if (typeof CompressionStream === 'function') { try { return 'z' + b64u.enc(await streamBytes(raw, CompressionStream)); } catch (_) {} }
    return 'j' + b64u.enc(raw);
  }
  async function decodeShare(code) {
    const kind = code[0], bytes = b64u.dec(code.slice(1));
    const raw = kind === 'z' ? await streamBytes(bytes, DecompressionStream) : bytes;
    return JSON.parse(new TextDecoder().decode(raw));
  }
  function shareLinkBase() { return location.protocol === 'file:' ? location.href.split('#')[0].split('?')[0] : `${location.origin}${location.pathname}`; }
  function shareSummary(o) {
    const fish = Object.entries(o.stockCounts || {}).filter(([, n]) => n > 0);
    const nFish = fish.reduce((a, [, n]) => a + n, 0);
    const names = fish.slice(0, 4).map(([id, n]) => `${loc(SPECIES.find(s => s.id === id)?.name).split(' (')[0].split('（')[0]} ${n}`).join(', ');
    const preset = TANK_PRESETS.find(t => t.id === o.tankPresetId);
    const dims = (preset && preset.id !== 'custom') ? `${preset.w}×${preset.d}×${preset.h}cm` : (o.customW ? `${o.customW}×${o.customD}×${o.customH}cm` : '');
    return `${dims ? `📏 ${dims}<br>` : ''}🌿 ${L(`수초 ${(o.p || []).length}포기`, `${(o.p || []).length} plants`, `水草 ${(o.p || []).length}株`)} · 🪨 ${L(`구조물 ${(o.h || []).length}개`, `${(o.h || []).length} decor`, `素材 ${(o.h || []).length}個`)}<br>🐟 ${L(`생물 ${nFish}마리`, `${nFish} animals`, `生体 ${nFish}匹`)}${names ? ` <small>(${names}${fish.length > 4 ? '…' : ''})</small>` : ''}`;
  }
  function applySharePayload(o) {
    const unpack = (prefix) => (a) => { const it = { uid: nextUid(prefix), id: a[0], size: a[1] || 'M', nx: a[2], ny: a[3] }; if (a[4]) it.rot = a[4]; if (a[5]) it.flip = true; if (a[6]) it.fall = true; if (typeof a[7] === 'number') it.z = a[7]; return it; };
    setEmptyTank();
    SHARE_KEYS.forEach(k => { if (o[k] !== undefined) state[k] = JSON.parse(JSON.stringify(o[k])); });
    state.hardscapeItems = (o.h || []).filter(a => HARDSCAPES.some(h => h.id === a[0])).map(unpack('hs'));
    state.plantItems = (o.p || []).filter(a => PLANTS.some(p => p.id === a[0])).map(unpack('pl'));
    state.plantCounts = {}; state.plantItems.forEach(it => { state.plantCounts[it.id] = (state.plantCounts[it.id] || 0) + 1; });
    state.stockCounts = Object.fromEntries(Object.entries(o.stockCounts || {}).filter(([id, n]) => n > 0 && SPECIES.some(s => s.id === id)));
    state.cycleMaturity = 100;   // a shared setup opens as a settled (cycled) tank
    state.selectedUid = null; state.selectedFishId = null;
    state.pellets = []; state._poops = [];
    recalcAndRenderAll(true);
  }
  // the tank as one picture: the view as it is now, then size, animals and plants in words, and the site's name
  function buildShareImage() {
    const src = document.getElementById('aquariumCanvas'); if (!src || !src.width || !src.height) return null;
    const W = 1080, P = 44, tw = W - 2 * P, th = Math.round(tw * src.height / src.width), d = getTankDims();
    const short = (id) => loc(SPECIES.find(x => x.id === id)?.name || {}).split(' (')[0].split('（')[0];
    const fish = Object.entries(state.stockCounts || {}).filter(([id, n]) => n > 0 && SPECIES.some(x => x.id === id)).sort((a, b) => b[1] - a[1]);
    const nFish = fish.reduce((a, [, n]) => a + n, 0), shown = fish.slice(0, 10), more = fish.length - shown.length;
    const rows = Math.ceil((shown.length + (more > 0 ? 1 : 0)) / 2);
    const plNames = [...new Set((state.plantItems || []).map(it => loc(PLANTS.find(p => p.id === it.id)?.name || {}).split(' (')[0].split('（')[0]).filter(Boolean))];
    const plLine = plNames.length ? `🌿 ${plNames.slice(0, 5).join(' · ')}${plNames.length > 5 ? ` +${plNames.length - 5}` : ''}` : '';
    const subNm = loc(getSubstrate().name).split(' (')[0].split('（')[0];
    const filtNm = (state.selectedFilterIds || []).map(id => loc(FILTERS.find(f => f.id === id)?.name || {}).split(' (')[0].split('（')[0]).filter(Boolean).slice(0, 2).join(' + ') || L('무여과', 'No filter', 'ろ過なし');
    const lightNm = loc(getLight().name).split(' (')[0].split('（')[0];
    const comp = state.computed || {};
    const specLine = `🧰 ${subNm} · ${filtNm} · ${lightNm}`;
    const chemLine = `💧 ${fmtTemp(comp.temp ?? 25)} · pH ${comp.ph ?? 7.0} · GH ${comp.gh ?? 5.0} · ${L('월 전기세', 'Est. power', '電気代')} ${monthlyCostText()}`;
    const H = P + 70 + 18 + th + 30 + 78 + 44 + (rows ? 20 + rows * 44 : 0) + (plLine ? 42 : 0) + 34 + 40 + P;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const F = (px, w = 700) => `${w} ${px}px system-ui, -apple-system, 'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR', 'Hiragino Sans', 'Yu Gothic', sans-serif`;
    const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#0b1730'); bg.addColorStop(1, '#0a2238'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
    let y = P; x.textBaseline = 'top';
    x.fillStyle = '#f1f5f9'; x.font = F(46, 800); x.fillText(L('나의 어항 스펙 카드', 'My Aquarium Spec Card', 'わたしの水槽スペック'), P, y);
    const lit = (state.computed && state.computed.netL) || Math.round(d.w * d.d * d.h / 1000);   // the same water volume the tank's own label shows
    x.fillStyle = '#93c5fd'; x.font = F(30, 600); x.textAlign = 'right'; x.fillText(`${d.w}×${d.d}×${d.h}cm · ${fmtVol(lit)}`, W - P, y + 12); x.textAlign = 'left';
    y += 70 + 18;
    x.save(); const r = 22; x.beginPath(); x.moveTo(P + r, y); x.arcTo(P + tw, y, P + tw, y + th, r); x.arcTo(P + tw, y + th, P, y + th, r); x.arcTo(P, y + th, P, y, r); x.arcTo(P, y, P + tw, y, r); x.closePath(); x.clip();
    x.fillStyle = '#123a5c'; x.fillRect(P, y, tw, th); x.imageSmoothingQuality = 'high'; x.drawImage(src, P, y, tw, th); x.restore();
    y += th + 30;
    const trunc = (txt, maxW) => { let t = txt; while (t.length > 2 && x.measureText(t).width > maxW) t = t.slice(0, -2) + '…'; return t; };
    x.fillStyle = 'rgba(15, 23, 42, 0.72)'; x.beginPath(); x.roundRect(P, y, tw, 72, 14); x.fill();
    x.strokeStyle = 'rgba(56, 189, 248, 0.28)'; x.lineWidth = 1.5; x.stroke();
    x.fillStyle = '#bae6fd'; x.font = F(23, 600); x.fillText(trunc(specLine, tw - 36), P + 18, y + 12);
    x.fillStyle = '#94a3b8'; x.font = F(22, 500); x.fillText(trunc(chemLine, tw - 36), P + 18, y + 42);
    y += 84;
    x.fillStyle = '#e2e8f0'; x.font = F(30, 700);
    x.fillText(`${L(`생물 ${nFish}마리`, `${nFish} animals`, `生体 ${nFish}匹`)}  ·  ${L(`수초 ${state.plantItems.length}포기`, `${state.plantItems.length} plants`, `水草 ${state.plantItems.length}株`)}  ·  ${L(`유목·돌 ${state.hardscapeItems.length}개`, `${state.hardscapeItems.length} wood & stone`, `流木・石 ${state.hardscapeItems.length}個`)}`, P, y);
    y += 42;
    if (rows) { y += 18; x.font = F(28, 500); const cw = (W - 2 * P) / 2;
      const cell = (i, name, n) => { const cx = P + (i % 2) * cw, cy = y + Math.floor(i / 2) * 44; x.fillStyle = '#2dd4bf'; x.beginPath(); x.arc(cx + 9, cy + 16, 6, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#cbd5e1'; let t = name; const tail = n ? ` ×${n}` : ''; while (t.length > 2 && x.measureText(t + tail).width > cw - 50) t = t.slice(0, -2) + '…'; x.fillText(t + tail, cx + 28, cy); };
      shown.forEach(([id, n], i) => cell(i, short(id), n)); if (more > 0) cell(shown.length, L(`그 밖에 ${more}종`, `and ${more} more`, `ほか${more}種`), 0);
      y += rows * 44; }
    if (plLine) { y += 10; x.fillStyle = '#86efac'; x.font = F(24, 500); x.fillText(trunc(plLine, tw), P, y); y += 32; }
    y += 30;
    x.fillStyle = '#64748b'; x.font = F(26, 600); x.fillText(L('수조다 · 어항 레이아웃 시뮬레이터', 'Sujoda · aquarium layout simulator', 'スジョダ · 水槽レイアウトシミュレーター'), P, y);
    x.fillStyle = '#38bdf8'; x.textAlign = 'right'; x.font = F(28, 800); x.fillText('sujoda.kr', W - P, y - 1); x.textAlign = 'left';
    return c;
  }
  async function openShareModal() {
    const m = document.getElementById('shareModal');
    const body = document.getElementById('shareBody'), acts = document.getElementById('shareActions');
    document.getElementById('txtShareTitle').textContent = L('🔗 세팅 공유', '🔗 Share this setup', '🔗 設定を共有');
    const empty = !state.hardscapeItems.length && !state.plantItems.length && !Object.values(state.stockCounts).some(n => n > 0);
    if (empty) { showToast(L('먼저 수초나 생물을 넣어 어항을 꾸며 주세요', 'Add some plants or livestock first', 'まず水草や生体を入れてください'), 'warn'); return; }
    const payload = buildSharePayload();
    const url = `${shareLinkBase()}#s=${await encodeShare(payload)}`;
    let pic = ''; try { const ic = buildShareImage(); if (ic) pic = ic.toDataURL('image/jpeg', 0.82); } catch (_) {}
    body.innerHTML = `${pic ? `<img class="share-img" id="shareImg" alt="${L('내 어항 이미지', 'Picture of my aquarium', '水槽の画像')}" src="${pic}">` : ''}<div class="share-sum">${shareSummary(payload)}</div>
      <input class="share-url" id="shareUrl" readonly value="${String(url).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]))}">
      <p class="share-note">${L('이 링크를 열면 같은 수조·장비·레이아웃·생물 구성이 그대로 열려요. 세팅 정보는 링크 주소 안에만 담기고 서버에 올라가지 않아요. 수질·날짜 같은 진행 상태는 담기지 않아요.', 'Opening this link loads the same tank, equipment, layout and livestock. The setup lives only inside the link and is not uploaded anywhere. Water values and the simulation day are not included.', 'このリンクを開くと、同じ水槽・機材・レイアウト・生体の構成がそのまま開きます。設定はリンクの中だけに入っていて、サーバーには送られません。水質や日付などの進行状況は含まれません。')}</p>`;
    acts.innerHTML = `<button type="button" class="btn btn-sm" data-share-act="close">${L('닫기', 'Close', '閉じる')}</button>
      ${navigator.share ? `<button type="button" class="btn btn-sm" data-share-act="native">📤 ${L('앱으로 보내기', 'Send…', '送る')}</button>` : ''}
      ${pic ? `<button type="button" class="btn btn-sm" data-share-act="image">🖼️ ${L('이미지 저장', 'Save picture', '画像を保存')}</button>` : ''}
      <button type="button" class="btn btn-teal btn-sm" data-share-act="copy">📋 ${L('링크 복사', 'Copy link', 'リンクをコピー')}</button>`;
    m.dataset.mode = 'out'; m._url = url;
    m.classList.add('open');
  }
  function openImportModal(o) {
    const m = document.getElementById('shareModal');
    document.getElementById('txtShareTitle').textContent = L('🔗 공유받은 어항 세팅', '🔗 Shared aquarium setup', '🔗 共有された水槽設定');
    document.getElementById('shareBody').innerHTML = `<div class="share-sum">${shareSummary(o)}</div>
      <p class="share-note">${L('지금 화면의 세팅은 이 세팅으로 바뀌어요. 저장해 둔 세팅은 💾 저장을 누르기 전까지 그대로 남아 있어요.', 'Your current tank on screen will be replaced. Anything you saved stays saved until you press 💾 Save.', '今の画面の設定はこの設定に置き換わります。保存済みの設定は💾保存を押すまでそのまま残ります。')}</p>`;
    document.getElementById('shareActions').innerHTML = `<button type="button" class="btn btn-sm" data-share-act="close">${L('내 세팅 유지', 'Keep mine', '自分の設定のまま')}</button>
      <button type="button" class="btn btn-teal btn-sm" data-share-act="import">${L('이 세팅 열기', 'Open this setup', 'この設定を開く')}</button>`;
    m.dataset.mode = 'in'; m._payload = o;
    m.classList.add('open');
  }
  // a species page links here with ?fish=<id>: show that animal's details (with this tank's compatibility) and leave the tank as it is
  // ?go=native|world|biotope|turtle|fish|find, ?preset=<setupId>, ?tool=recommend|weight|calc|symptom
  function handleGoLinkOnLoad() {
    let sp = null;
    try { sp = new URLSearchParams(location.search); } catch (_) {}
    if (!sp) return false;
    const go = sp.get('go'), preset = sp.get('preset'), tool = sp.get('tool');
    if (!go && !preset && !tool) return false;
    try {
      const u = new URL(location.href);
      u.searchParams.delete('go'); u.searchParams.delete('preset'); u.searchParams.delete('tool');
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    } catch (_) {}
    if (tool && ['recommend', 'weight', 'calc', 'symptom'].includes(tool) && typeof SJ.openToolsModal === 'function') {
      document.querySelector('[data-start="close"]')?.click();
      SJ.openToolsModal(tool);
      return true;
    }
    if (preset && (SJ.SETUP_PRESETS || []).some(p => p.id === preset)) {
      document.querySelector('[data-start="close"]')?.click();
      if (isTankEmpty()) applySetupPreset(preset);
      else confirmReplace('tank', () => applySetupPreset(preset));
      return true;
    }
    if (go === 'find') { document.querySelector('[data-start="close"]')?.click(); window.sjTrack?.('find_open', { from: 'link' }); renderFind(); document.getElementById('findModal')?.classList.add('open'); return true; }
    if (go && PRESET_GROUPS.some(g => g.id === go)) { SJ.presetGroup = go; SJ.presetLevel = 0; SJ.presetSize = 'all'; openPresetModal(); return true; }
    return false;
  }
  function handleFishLinkOnLoad() {
    if (handleGoLinkOnLoad()) return;
    let id = null;
    try { id = new URLSearchParams(location.search).get('fish'); } catch (_) {}
    if (!id || !SPECIES.some(s => s.id === id)) return;
    try { const u = new URL(location.href); u.searchParams.delete('fish'); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (_) {}
    document.querySelector('[data-start="close"]')?.click();
    openDetailModal('fish', id);
  }
  async function handleSharedLinkOnLoad() {
    const mt = (location.hash || '').match(/[#&]s=([A-Za-z0-9_-]+)/);
    if (!mt) return;
    try { history.replaceState(null, '', location.href.split('#')[0]); } catch (_) {}
    let o = null;
    try { o = await decodeShare(mt[1]); } catch (_) {}
    if (!o || typeof o !== 'object') { showToast(L('공유 링크를 읽지 못했어요. 링크가 잘리지 않았는지 확인해 주세요', 'Could not read the shared link. Check that it was copied in full', '共有リンクを読み込めませんでした。リンクが途中で切れていないか確認してください'), 'warn'); return; }
    const empty = !state.hardscapeItems.length && !state.plantItems.length && !Object.values(state.stockCounts).some(n => n > 0);
    if (empty) { applySharePayload(o); historyCheckpoint(); showToast(L('🔗 공유받은 세팅을 열었어요', '🔗 Opened the shared setup', '🔗 共有された設定を開きました'), 'ok'); }
    else openImportModal(o);
  }
  // 🛒 what this tank needs, grouped, each with a shopping search for the visitor's language
  function buyListGroups() {
    const short = (n) => String(n).split(' (')[0].split('（')[0].trim();
    const dims = getTankDims(), sub = getSubstrate(), G = [];
    G.push({ k: 'tank', title: L('수조', 'Tank', '水槽'), rows: [{ name: `${L('수조', 'Aquarium', '水槽')} ${dims.w}×${dims.d}×${dims.h}cm`, q: `${L('어항', 'aquarium tank', '水槽')} ${dims.w}cm`, qty: '', id: state.tankPresetId || 'tank', ck: 'tank' }] });
    if (sub.id !== 'bare') {
      const l = Math.max(1, Math.round(dims.w * dims.d * state.substrateDepthCm / 1000));
      G.push({ k: 'substrate', title: L('바닥재', 'Substrate', '底床'), rows: [{ name: short(loc(sub.name)), q: `${L('어항', 'aquarium', '水槽')} ${short(loc(sub.name))}`, qty: L(`약 ${l}L`, `about ${l} L`, `約${l}L`), id: sub.id, ck: 'substrate' }] });
    }
    const gearId = (d) => d.type === 'filter' ? d.key : d.key === 'heater' ? getHeater().id : d.key === 'light' ? getLight().id : d.key === 'air' ? getAirPump().id : d.key === 'wave' ? getWavePump().id : d.key === 'bask' ? getBaskLamp().id : d.key;
    const gear = getPowerDevices().map(d => ({ name: short(d.name), q: `${L('어항', 'aquarium', '水槽')} ${short(d.name)}`, qty: d.watts ? `${d.watts}W` : '', id: gearId(d), ck: d.type === 'filter' ? 'filter_' + d.ftype : d.type }));
    if (state.co2Mode === 'diy') gear.push({ name: L('자작 CO₂ 세트', 'DIY CO₂ kit', '発酵式CO₂キット'), q: L('어항 자작 CO2 세트', 'aquarium DIY CO2 kit', '水槽 発酵式 CO2 キット'), qty: '', id: 'co2_diy', ck: 'co2' });
    if (gear.length) G.push({ k: 'gear', title: L('장비', 'Equipment', '機材'), rows: gear });
    const count = (items, defs, k, title, word, ckOf = () => k) => {
      const m = new Map(); items.forEach(it => m.set(it.id, (m.get(it.id) || 0) + 1));
      const rows = [...m].map(([id, n]) => { const d = defs.find(x => x.id === id); return d ? { name: short(loc(d.name)), q: `${word} ${short(loc(d.name))}`.trim(), qty: `×${n}`, id, ck: ckOf(d) } : null; }).filter(Boolean);
      if (rows.length) G.push({ k, title, rows });
    };
    const HS_STONE = ['bio_gravel_pile', 'bio_cobble', 'bio_pebbles', 'bio_rock_pile'];
    count(state.hardscapeItems, HARDSCAPES, 'hardscape', L('돌·유목·장식', 'Hardscape', '石・流木・飾り'), L('어항', 'aquarium', '水槽'),
      (d) => 'hs_' + (HS_STONE.includes(d.id) ? 'stone' : d.id === 'bio_coconut' ? 'decor' : d.cat));
    count(state.plantItems, PLANTS, 'plant', L('수초', 'Plants', '水草'), L('수초', 'aquarium plant', '水草'), () => 'plant');
    const supplies = [
      { name: L('물갈이제 (염소제거제)', 'Water conditioner (dechlorinator)', 'カルキ抜き（水質調整剤）'), q: L('어항 물갈이제 염소제거제', 'aquarium water conditioner dechlorinator', '水槽 カルキ抜き 水質調整剤'), qty: '', id: 'sup_dechlor', ck: 'supplies' },
      { name: L('수조 온도계', 'Aquarium thermometer', '水槽用温度計'), q: L('어항 온도계', 'aquarium thermometer', '水槽 温度計'), qty: '', id: 'sup_thermometer', ck: 'supplies' },
      { name: L('수질 테스트킷', 'Water test kit (NH₃·NO₂·NO₃)', '水質検査キット'), q: L('어항 수질 테스트킷', 'aquarium master water test kit', '水槽 水質検査キット'), qty: '', id: 'sup_testkit', ck: 'supplies' },
      { name: L('환수용 사이펀', 'Gravel siphon (water changer)', '水換えサイフォン'), q: L('어항 환수 사이펀', 'aquarium gravel vacuum siphon', '水槽 水換え サイフォン'), qty: '', id: 'sup_siphon', ck: 'supplies' },
    ];
    if (state.liquidFert) supplies.unshift({ name: L('수초 액체 비료', 'Liquid plant fertiliser', '水草用液体肥料'), q: L('어항 수초 액체비료', 'aquarium liquid plant fertilizer', '水槽 水草 液体肥料'), qty: '', id: 'liquid_fert', ck: 'plant' });
    G.push({ k: 'supplies', title: L('필수 관리 용품', 'Care essentials', '必須メンテナンス用品'), rows: supplies });
    const stock = Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0).map(([id, n]) => { const d = SPECIES.find(x => x.id === id); return d ? { name: short(loc(d.name)), q: short(loc(d.name)), qty: L(`${n}마리`, `×${n}`, `${n}匹`) } : null; }).filter(Boolean);
    if (stock.length) G.push({ k: 'stock', title: L('생물', 'Livestock', '生体'), rows: stock });
    return G;
  }
  // AFFILIATE LINKS for the shopping list. Empty = plain shop searches and no disclosure (as before). Fill one in and that
  // language's "Search" links become affiliate links, get rel="sponsored", and the list shows the disclosure the programme requires.
  //   amazonCom / amazonJp: Amazon Associates tracking ID ('xxxx-20' / 'xxxx-22'), added to the search link as &tag=
  //   koTemplate: a search-link template for a Korean partner programme, with {q} where the search words go and {k} for the
  //               list section (e.g. 'https://go.sujoda.kr/c?q={q}&k={k}', the Coupang Partners redirector in tools/coupang-worker).
  //               Live animals (section 'stock') always stay a plain Naver search: they are not sold there.
  //   koNote: the disclosure sentence that programme asks for.
  //   koLinks: Coupang Partners links made by hand in the Partners site (no API needed), as https://link.coupang.com/a/…
  //            item: { <catalogue id>: link } for one product; cat: { <section key>: link } for every item of that kind.
  //            Section keys: tank, substrate, filter_canister, filter_hob, filter_internal, filter_overhead, filter_sponge,
  //            filter_sump, heater, chiller, light, co2, air, bask, wave, hs_wood, hs_stone, hs_bio, hs_decor, hs_turtle, plant.
  //            An item with no link of its own or of its section stays a plain Naver search (no tag, no disclosure for it).
  const _cpData = SJ.COUPANG_LINKS || { cat: {}, item: {} };
  const AFFILIATE = { amazonCom: 'aquarium04e-20', amazonJp: '', koTemplate: '', koNote: _cpData.note || '',
    koLinks: { item: _cpData.item || {}, cat: _cpData.cat || {} } };
  const CP_LINK = /^https:\/\/(?:link\.coupang\.com\/a\/[A-Za-z0-9_-]+|coupa\.ng\/[A-Za-z0-9_-]+)$/;
  const CP_NOTE = '이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.';
  function koItemLinkFor(row) {
    const u = (AFFILIATE.koLinks?.item || {})[row.id];
    return CP_LINK.test(u || '') ? u : '';
  }
  function koLinkFor(row) {
    const m = AFFILIATE.koLinks || {}, u = (m.item || {})[row.id] || (m.cat || {})[row.ck];
    return CP_LINK.test(u || '') ? u : '';
  }
  function buyLinkLabel(kind, row = {}) {
    if (state.lang === 'ko' && buyIsAffiliate(kind, row)) {
      return koItemLinkFor(row) ? '쿠팡 상품 ›' : '쿠팡 ›';
    }
    return L('검색 ›', 'Search ›', '探す ›');
  }
  const AFF_ID = /^[A-Za-z0-9._-]{2,40}$/;
  function buyAffiliate() {
    if (state.lang === 'ko') return /^https:\/\/[^\s]+\{q\}/.test(AFFILIATE.koTemplate || '');
    return AFF_ID.test(state.lang === 'ja' ? AFFILIATE.amazonJp : AFFILIATE.amazonCom);
  }
  // per list row: live animals never; Korean rows use a hand-made Coupang link first, then the redirector template
  function buyIsAffiliate(kind, row = {}) {
    if (state.lang !== 'ko') return buyAffiliate();
    if (kind === 'stock') return false;
    return !!koLinkFor(row) || buyAffiliate();
  }
  function buySearchUrl(q, kind = '', row = {}) {
    const e = encodeURIComponent(q), aff = buyIsAffiliate(kind, row);
    if (state.lang === 'ko') return !aff ? `https://search.shopping.naver.com/search/all?query=${e}` : (koLinkFor(row) || AFFILIATE.koTemplate.split('{q}').join(e).split('{k}').join(encodeURIComponent(kind)));
    if (state.lang === 'ja') return `https://www.amazon.co.jp/s?k=${e}` + (aff ? `&tag=${encodeURIComponent(AFFILIATE.amazonJp)}` : '');
    return `https://www.amazon.com/s?k=${e}` + (aff ? `&tag=${encodeURIComponent(AFFILIATE.amazonCom)}` : '');
  }
  const koHasLinks = () => Object.values(AFFILIATE.koLinks?.item || {}).concat(Object.values(AFFILIATE.koLinks?.cat || {})).some(u => CP_LINK.test(u || ''));
  function buyDisclosure() {
    if (!buyAffiliate() && !(state.lang === 'ko' && koHasLinks())) return '';
    return L(AFFILIATE.koNote || (koHasLinks() ? CP_NOTE : '이 목록의 "검색" 링크는 제휴 링크예요. 링크를 거쳐 구매하면 수조다가 판매처로부터 일정액의 수수료를 받을 수 있어요(구매 가격은 같아요).'),
      'The "Search" links in this list are affiliate links. As an Amazon Associate, sujoda.kr earns from qualifying purchases (your price is the same).',
      'このリストの「探す」リンクはアフィリエイトリンクです。Amazonのアソシエイトとして、sujoda.krは適格販売により収入を得ています（価格は変わりません）。');
  }
  const BUY_OWNED_KEY = 'aq_buy_owned';
  function buyOwnedLoad() {
    try { const arr = JSON.parse(localStorage.getItem(BUY_OWNED_KEY) || '[]'); if (Array.isArray(arr)) return new Set(arr.filter(x => typeof x === 'string' && x.length <= 80).slice(0, 300)); } catch (_) {}
    return new Set();
  }
  function buyOwnedSave(set) {
    try { localStorage.setItem(BUY_OWNED_KEY, JSON.stringify([...set].slice(0, 300))); } catch (_) {}
  }
  const buyRowKey = (gk, r) => `${gk}:${r.id || r.name}`;
  // Rough indicative setup budget (KRW base, converted cleanly for EN/JA), excluding items checked as owned
  function buyBudgetRange(G, owned = new Set()) {
    const dims = getTankDims();
    let krwLo = 0, krwHi = 0;
    const add = (lo, hi) => { krwLo += lo; krwHi += hi; };
    const qtyNum = (r) => { const m = String(r.qty || '').match(/×(\d+)/); return m ? Number(m[1]) : 1; };
    for (const g of G) {
      for (const r of g.rows) {
        if (owned.has(buyRowKey(g.k, r))) continue;
        if (g.k === 'tank') {
          if (dims.w <= 35) add(22000, 42000);
          else if (dims.w <= 50) add(38000, 70000);
          else if (dims.w <= 70) add(60000, 120000);
          else if (dims.w <= 100) add(140000, 260000);
          else add(260000, 480000);
        } else if (g.k === 'substrate') {
          const l = Math.max(1, Math.round(dims.w * dims.d * state.substrateDepthCm / 1000));
          add(Math.max(8000, l * 2500), Math.max(15000, l * 4500));
        } else if (g.k === 'gear') {
          const ck = r.ck || '';
          if (ck.startsWith('filter_canister') || ck.startsWith('filter_sump')) add(70000, 160000);
          else if (ck.startsWith('filter_')) add(10000, 32000);
          else if (ck === 'light') add(20000, 75000);
          else if (ck === 'co2') add(r.id === 'co2_diy' ? 18000 : 95000, r.id === 'co2_diy' ? 35000 : 185000);
          else if (ck === 'heater' || ck === 'chiller') add(15000, 35000);
          else if (ck === 'bask') add(25000, 55000);
          else add(12000, 28000);
        } else if (g.k === 'hardscape') {
          const n = qtyNum(r); add(n * 6000, n * 15000);
        } else if (g.k === 'plant') {
          const n = qtyNum(r); add(n * 3500, n * 7000);
        } else if (g.k === 'supplies') {
          add(6000, 14000);
        }
      }
    }
    const fmt = (lo, hi) => {
      if (hi <= 0) return L('0원 (모두 보유)', '$0 (all owned)', '0円（すべて所持）');
      if (state.lang === 'en') {
        const a = Math.max(5, Math.round(lo / 1350 / 5) * 5), b = Math.max(a + 5, Math.round(hi / 1350 / 5) * 5);
        return `~$${a.toLocaleString()}–$${b.toLocaleString()}`;
      }
      if (state.lang === 'ja') {
        const a = Math.max(1000, Math.round(lo * 0.11 / 1000) * 1000), b = Math.max(a + 1000, Math.round(hi * 0.11 / 1000) * 1000);
        return `約${(a / 10000).toFixed(1)}〜${(b / 10000).toFixed(1)}万円`;
      }
      const a = Math.max(1, Math.round(lo / 10000)), b = Math.max(a + 1, Math.round(hi / 10000));
      return `약 ${a}~${b}만 원`;
    };
    return { krwLo, krwHi, text: fmt(krwLo, krwHi) };
  }
  function renderListModalBody() {
    const m = document.getElementById('listModal'), G = buyListGroups(), esc = (v) => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const owned = buyOwnedLoad();
    const budget = buyBudgetRange(G, owned);
    const hasAff = G.some(g => g.rows.some(r => buyIsAffiliate(g.k, r)));
    let total = 0, checked = 0;
    G.forEach(g => g.rows.forEach(r => { total++; if (owned.has(buyRowKey(g.k, r))) checked++; }));
    const left = total - checked;
    document.getElementById('txtListTitle').textContent = L('🛒 이 수조 준비물 목록', '🛒 What this tank needs', '🛒 この水槽に必要なもの');
    document.getElementById('listBody').innerHTML = `<div class="buy-prog">
        <span>${checked ? L(`✅ 보유 체크 ${checked}/${total} · 남은 준비물 <b>${left}개</b>`, `✅ Owned ${checked}/${total} · <b>${left}</b> left to buy`, `✅ 所持チェック ${checked}/${total} · 残り <b>${left}点</b>`) : L(`총 ${total}개 · 이미 가진 품목을 체크해 보세요`, `${total} items · Check off items you already own`, `全${total}点 · すでにお持ちの品をチェックできます`)}</span>
        ${checked ? `<button type="button" class="buy-clear" data-list-act="clear-owned">${L('체크 해제', 'Uncheck all', 'チェック解除')}</button>` : ''}
      </div>
      <div class="buy-budget"><span>💰 ${checked ? L('남은 예상 예산', 'Est. remaining budget', '残りの推定予算') : L('초기 예상 예산 (참고)', 'Est. setup budget (rough)', '初期予算の目安（参考）')}</span><b>${esc(budget.text)}</b><small>${L('생물 제외 · 브랜드별 차이 큼', 'Excl. livestock · varies by brand', '生体別・ブランドにより変動')}</small></div>
      <div class="buy-list">${G.map(g => `<h4>${g.title}</h4>${g.rows.map(r => {
      const aff = buyIsAffiliate(g.k, r);
      const cpCls = state.lang === 'ko' && aff ? ' class="buy-cp"' : '';
      const key = buyRowKey(g.k, r);
      const isOwned = owned.has(key);
      return `<div class="buy-row${isOwned ? ' owned' : ''}"><label class="buy-chk-lbl"><input type="checkbox" class="buy-chk" data-buy-chk="${esc(key)}" ${isOwned ? 'checked' : ''}><span class="nm">${esc(r.name)}</span></label><span class="qty">${esc(r.qty)}</span><a${cpCls} href="${buySearchUrl(r.q, g.k, r)}" target="_blank" rel="noopener nofollow${aff ? ' sponsored' : ''}" data-buy-kind="${g.k}"${r.ck ? ` data-buy-cat="${r.ck}"` : ''}${r.id ? ` data-buy-id="${esc(r.id)}"` : ''}>${buyLinkLabel(g.k, r)}</a></div>`;
    }).join('')}`).join('')}</div>
      <p class="share-note">${state.lang === 'ko' && hasAff ? '"쿠팡 상품"을 누르면 쿠팡 상품 페이지가, "검색"을 누르면 쇼핑 검색 결과가 새 창으로 열려요. 생물은 가까운 수족관에서 상태를 직접 보고 데려오는 것을 권해요.' : L('"검색"을 누르면 쇼핑 검색 결과가 새 창으로 열려요. 생물은 가까운 수족관에서 상태를 직접 보고 데려오는 것을 권해요.', '"Search" opens shopping results in a new tab. For livestock, we recommend seeing the animals in person at a local fish store.', '「探す」を押すとショッピングの検索結果が新しいタブで開きます。生体はお近くのショップで状態を見て迎えることをおすすめします。')}</p>${hasAff && buyDisclosure() ? `<p class="share-note buy-aff">${esc(buyDisclosure())}</p>` : ''}`;
    document.getElementById('listActions').innerHTML = `<button type="button" class="btn btn-sm" data-list-act="close">${L('닫기', 'Close', '閉じる')}</button>
      ${checked ? `<button type="button" class="btn btn-sm" data-list-act="copy-all">📋 ${L('전체 복사', 'Copy all', 'すべてコピー')}</button>` : ''}
      <button type="button" class="btn btn-teal btn-sm" data-list-act="copy">📋 ${checked ? L(`남은 목록 복사 (${left})`, `Copy remaining (${left})`, `残りだけコピー (${left})`) : L('목록 복사', 'Copy list', 'リストをコピー')}</button>`;
    const fmt = (onlyUnchecked) => G.map(g => {
      const rs = onlyUnchecked ? g.rows.filter(r => !owned.has(buyRowKey(g.k, r))) : g.rows;
      return rs.length ? `[${g.title}]\n${rs.map(r => `- ${r.name}${r.qty ? ' ' + r.qty : ''}`).join('\n')}` : '';
    }).filter(Boolean).join('\n\n');
    m._textAll = fmt(false);
    m._text = checked ? fmt(true) : m._textAll;
  }
  function openListModal() {
    renderListModalBody();
    document.getElementById('listModal').classList.add('open');
    window.sjTrack?.('list_open');
  }
  function bindList() {
    document.addEventListener('click', (e) => { if (e.target.closest('[data-list-open]')) openListModal(); });
    const m = document.getElementById('listModal');
    m.addEventListener('change', (e) => {
      const chk = e.target.closest('[data-buy-chk]'); if (!chk) return;
      const owned = buyOwnedLoad();
      if (chk.checked) owned.add(chk.dataset.buyChk); else owned.delete(chk.dataset.buyChk);
      buyOwnedSave(owned);
      renderListModalBody();
    });
    m.addEventListener('click', async (e) => {
      if (e.target === m) { m.classList.remove('open'); return; }
      const a = e.target.closest('a[data-buy-kind]'); if (a) { window.sjTrack?.('list_search', { kind: a.dataset.buyKind }); return; }
      const act = e.target.closest('[data-list-act]')?.dataset.listAct;
      if (act === 'close') m.classList.remove('open');
      else if (act === 'clear-owned') {
        buyOwnedSave(new Set());
        renderListModalBody();
        showToast(L('보유 체크를 모두 해제했어요', 'Cleared all checkmarks', 'チェックをすべて解除しました'));
      } else if (act === 'copy' || act === 'copy-all') {
        const txt = act === 'copy-all' ? m._textAll : m._text;
        if (!txt) { showToast(L('모든 준비물을 이미 체크했어요!', 'All items are already checked off!', 'すべての品がチェック済みです！'), 'ok'); return; }
        let ok = false;
        try { await navigator.clipboard.writeText(txt); ok = true; } catch (_) {}
        if (ok) window.sjTrack?.('list_copy');
        showToast(ok ? L('📋 목록을 복사했어요', '📋 List copied', '📋 リストをコピーしました') : L('복사하지 못했어요', 'Could not copy', 'コピーできませんでした'), ok ? 'ok' : 'warn');
      }
    });
  }
  function bindShare() {
    document.addEventListener('click', (e) => { if (e.target.closest('[data-share-open]')) { document.getElementById('tankInfoModal')?.classList.remove('open'); openShareModal(); } });
    const m = document.getElementById('shareModal');
    m.addEventListener('click', async (e) => {
      if (e.target === m) { m.classList.remove('open'); return; }
      const act = e.target.closest('[data-share-act]')?.dataset.shareAct;
      if (act) window.sjTrack?.('share', { method: act });
      if (!act) return;
      if (act === 'close') m.classList.remove('open');
      else if (act === 'import') { applySharePayload(m._payload); m.classList.remove('open'); historyCheckpoint(); showToast(L('🔗 공유받은 세팅을 열었어요 · ↶로 되돌릴 수 있어요', '🔗 Opened the shared setup · ↶ to undo', '🔗 共有された設定を開きました · ↶で戻せます'), 'ok'); }
      else if (act === 'native') { try { await navigator.share({ title: L('수조다 어항 세팅', 'Sujoda aquarium setup', 'スジョダの水槽設定'), text: L('내 어항 세팅을 수조다에서 확인해 보세요', 'Have a look at my aquarium setup on Sujoda', 'スジョダで私の水槽設定を見てみてください'), url: m._url }); } catch (_) {} }
      else if (act === 'image') {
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
        try { await navigator.clipboard.writeText(m._url); ok = true; } catch (_) {}
        if (!ok) { const inp = document.getElementById('shareUrl'); inp.select(); try { ok = document.execCommand('copy'); } catch (_) {} }
        showToast(ok ? L('📋 링크를 복사했어요', '📋 Link copied', '📋 リンクをコピーしました') : L('링크를 길게 눌러 직접 복사해 주세요', 'Long-press the link to copy it', 'リンクを長押ししてコピーしてください'), ok ? 'ok' : 'warn');
      }
    });
  }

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
    if (plants) lines.push(trim ? `✂️ ${L(`트리밍이 필요한 수초 ${trim}포기`, `${trim} plants will need trimming`, `トリミングが必要な水草 ${trim}株`)}` : `✅ ${L('트리밍이 필요한 수초 없음', 'No plants need trimming', 'トリミングが必要な水草なし')}`);
    if (hasFloat) lines.push(`🪷 ${L(`부상 수초가 수면의 ${cover}%를 덮음`, `Floating plants cover ${cover}% of the surface`, `浮き草が水面の${cover}%を覆う`)}${cover > 60 ? L(' → 아래 수초가 그늘져 덜 자라요', ' → plants below get shaded', ' → 下の水草が日陰になります') : ''}`);
    if (slow) lines.push(`🐢 ${L(`빛·CO₂가 부족해 거의 자라지 않는 수초 ${slow}포기`, `${slow} plants barely grow (light or CO₂ too low)`, `光やCO₂不足でほとんど育たない水草 ${slow}株`)}`);
    if (Object.values(state.stockCounts).some(n => n > 0)) {
      const now = state.computed.stockingPct, then = stockingAt(d), adult = state.computed.stockingPctAdult;
      lines.push(`🐟 ${L(`수용률 지금 ${now}%`, `Stocking now ${now}%`, `収容率 今 ${now}%`)}${d ? ` → ${then}%` : ''} · ${L(`다 자라면 ${adult}%`, `full-grown ${adult}%`, `成長後 ${adult}%`)}${adult > 100 ? ' ⚠️' : ''}`);
    }
    if (!plants && !lines.length) lines.push(L('수초나 생물을 넣으면 자라는 모습을 미리 볼 수 있어요.', 'Add plants or livestock to see how they grow.', '水草や生体を入れると育つ様子を確認できます。'));
    bar.innerHTML = `<div class="photo-bar-head"><b>📅 ${L('미래 미리보기', 'Future preview', '未来プレビュー')}${d ? ` · ${steps.find(x => x[0] === d)?.[1]} ${L('후', 'later', '後')}` : ''}</b><button type="button" class="sel-btn" data-pv-close="1" aria-label="close">✕</button></div>
      <div class="pv-steps">${steps.map(([n, lb]) => `<button type="button" data-pv-days="${n}" class="${n === d ? 'on' : ''}">${lb}</button>`).join('')}</div>
      <div class="pv-sum">${lines.join('<br>')}</div>
      <div class="pv-note">${L('지금의 조명·CO₂·비료를 그대로 둘 때의 추정이에요. 미리보기는 실제 어항을 바꾸지 않아요.', 'An estimate with the current light, CO₂ and fertiliser. Previewing does not change your tank.', '今の照明・CO₂・肥料のままの場合の推定です。プレビューは実際の水槽を変えません。')}</div>`;
  }

  function applySavedData(data) {
    Object.assign(state, data);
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
      const data = JSON.parse(raw);
      const urlLang = new URLSearchParams(location.search).get('lang');
      let prefLang = null; try { prefLang = localStorage.getItem('aq_lang'); } catch (_) {}
      if (['ko', 'en', 'ja'].includes(urlLang) || ['ko', 'en', 'ja'].includes(prefLang)) delete data.lang;
      applySavedData(data);
      return true;
    } catch (_) { return false; }
  }

  window.addEventListener('load', () => {
    try { initAds(); } catch (_) {}
    const restored = restoreSavedSetup();
    if (!restored) { setEmptyTank(); state.cycleMaturity = 100; }
    bindEvents();
    bindShare(); bindList(); bindSlots(); SJ.bindTools?.();
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      try { navigator.serviceWorker.register('/sw.js').catch(() => {}); } catch (_) {}
    }
    document.getElementById('startOverlay').addEventListener('click', handleStartOverlayClick);
    document.getElementById('exampleBar').addEventListener('click', handleExampleBarClick);
    if (FIRST_LOOK && !restored && !/[#&]s=/.test(location.hash || '')) { try { showExampleTank(); } catch (_) {} }
    document.getElementById('shopView').addEventListener('click', handleGuideClick);
    recalcAndRenderAll(true);
    renderLogs();
    if (restored) { try { catchUpRealTime(); recalcAndRenderAll(false); } catch (_) {} }
    historyCheckpoint();
    const shared = /[#&]s=/.test(location.hash || '');
    if (shared) handleSharedLinkOnLoad();
    else setTimeout(handleFishLinkOnLoad, 0);
    if (restored && !shared) setTimeout(() => showToast(L('📂 저장해 둔 세팅으로 열었어요', '📂 Opened your saved setup', '📂 保存した設定で開きました'), 'ok'), 400);
    requestAnimationFrame(mainLoop);
    requestAnimationFrame(() => window.__sjReveal?.());   // after the first tank frame is drawn
  });

  Object.assign(SJ, {
    updateAllDisplays, renderLogs, openDetailModal, gearVisible, gearMoreBtn, gearShowBask, gearStepList, renderControlTab, renderCatalogList, drawAllThumbnails, setEmptyTank, isTankEmpty, recalcAndRenderAll, renderHomeStock, stagePan, renderPowerHTML, careLoad, careSave, buildCareIcs, slotsLoad, slotsSave, saveToSlot, switchToSlot, duplicateSlot, deleteSlot, openSlotsModal, buildBackupPayload, backupDataOk, careDataOk, slotsDataOk, importBackupText, buildSharePayload, applySharePayload, encodeShare, decodeShare, buildShareImage, buyListGroups, buySearchUrl, buyIsAffiliate, buyLinkLabel, buyDisclosure, buyOwnedLoad, buyOwnedSave, buyBudgetRange, slotCompareMetrics, openListModal, handleGoLinkOnLoad, AFFILIATE, renderPreviewBar, applySavedData
  });
})(typeof window !== 'undefined' ? (window.__SJ = window.__SJ || {}) : (globalThis.__SJ = globalThis.__SJ || {}));
