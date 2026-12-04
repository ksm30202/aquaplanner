p='/home/user/aquaplanner/index.html'
s=open(p).read()
def rep(a,b,n=1):
    global s
    c=s.count(a); assert c==n,(c,a[:100]); s=s.replace(a,b)

# ================= 1. lights: timer / on / off
rep("        nightMode: false,","        nightMode: false,       // lights switched off by hand (ignores the timer)\n        lightForceOn: false,    // lights switched on by hand (ignores the timer)")
rep("const isLightActuallyOn = !state.nightMode && !timerOff && light.id !== 'off';","const isLightActuallyOn = !state.nightMode && light.id !== 'off' && (state.lightForceOn || !timerOff);")
rep("const lit = !state.nightMode && getLight().id !== 'off' && midHour >= PHOTO_ON && midHour < PHOTO_OFF;","const lit = !state.nightMode && getLight().id !== 'off' && (state.lightForceOn || (midHour >= PHOTO_ON && midHour < PHOTO_OFF));")
rep("""        document.getElementById('lightStatusBadge').textContent = c.isLightActuallyOn ? t('lightOn')(state.lightBrightness)""","""        document.getElementById('lightStatusBadge').textContent = c.isLightActuallyOn ? (state.lightForceOn ? L(`💡 수동 점등 (${state.lightBrightness}%)`, `💡 On by hand (${state.lightBrightness}%)`, `💡 手動点灯 (${state.lightBrightness}%)`) : t('lightOn')(state.lightBrightness))""")
rep("""        <button id="btnLightPower" class="rt-toggle" type="button"></button>""","""        <div id="lightModeSeg" class="light-seg" role="radiogroup">
          <button type="button" data-light-mode="auto"></button><button type="button" data-light-mode="on"></button><button type="button" data-light-mode="off"></button>
        </div>
        <div id="txtLightMode" class="pv-note"></div>""")
rep("""        document.getElementById('btnLightPower').addEventListener('click', () => {
          state.nightMode = !state.nightMode;
          recalcAndRenderAll(false);
          showToast(state.nightMode ? L('🌙 조명을 껐어요 · 다시 켤 때까지 타이머와 상관없이 꺼져 있어요', '🌙 Lights off · they stay off until you turn them back on', '🌙 照明を消しました · 点けるまでタイマーに関係なく消灯') : L(`💡 조명을 켰어요 · ${PHOTO_ON}:00–${PHOTO_OFF}:00 타이머대로 켜지고 꺼져요`, `💡 Lights on · following the ${PHOTO_ON}:00–${PHOTO_OFF}:00 timer`, `💡 照明を点けました · ${PHOTO_ON}:00–${PHOTO_OFF}:00のタイマー通りに点灯`), 'ok');
        });""","""        document.getElementById('lightModeSeg').addEventListener('click', (e) => {
          const m = e.target.closest('[data-light-mode]')?.dataset.lightMode; if (!m) return;
          state.lightForceOn = m === 'on'; state.nightMode = m === 'off';
          recalcAndRenderAll(false);
          showToast(m === 'on' ? L('💡 조명을 직접 켰어요 · 점등 시간과 상관없이 켜져 있어요 (오래 켜 두면 이끼가 늘어요)', '💡 Lights on by hand · they stay on outside the timer (long hours grow algae)', '💡 手動で点灯 · 点灯時間に関係なく点いています（長時間はコケが増えます）')
            : m === 'off' ? L('🌙 조명을 직접 껐어요 · 다시 켤 때까지 꺼져 있어요', '🌙 Lights off by hand · they stay off until you change it', '🌙 手動で消灯 · 変えるまで消えています')
            : L(`⏰ 타이머로 돌아갔어요 · ${PHOTO_ON}:00에 켜지고 ${PHOTO_OFF}:00에 꺼져요`, `⏰ Back on the timer · on at ${PHOTO_ON}:00, off at ${PHOTO_OFF}:00`, `⏰ タイマーに戻しました · ${PHOTO_ON}:00点灯、${PHOTO_OFF}:00消灯`), 'ok');
        });""")
rep("""          ['btnLightPower', 'rngLightQuick'].forEach(id => { document.getElementById(id).hidden = none; });
          document.querySelectorAll('#lightBar .lb-row').forEach(r => { r.hidden = none; });
          const pw = document.getElementById('btnLightPower');
          pw.textContent = state.nightMode
            ? L('🌙 꺼짐 · 누르면 다시 켜져요', '🌙 Off · tap to turn back on', '🌙 消灯中 · タップで点灯')
            : L(`💡 켜짐 · ${PHOTO_ON}:00–${PHOTO_OFF}:00 타이머대로 켜지고 꺼져요 (누르면 끔)`, `💡 On · follows the ${PHOTO_ON}:00–${PHOTO_OFF}:00 timer (tap to turn off)`, `💡 点灯 · ${PHOTO_ON}:00–${PHOTO_OFF}:00のタイマー通り（タップで消灯）`);
          pw.classList.toggle('off', state.nightMode);""","""          ['lightModeSeg', 'txtLightMode', 'rngLightQuick'].forEach(id => { document.getElementById(id).hidden = none; });
          document.querySelectorAll('#lightBar .lb-row').forEach(r => { r.hidden = none; });
          const mode = state.nightMode ? 'off' : (state.lightForceOn ? 'on' : 'auto');
          const lbl = { auto: L('⏰ 타이머', '⏰ Timer', '⏰ タイマー'), on: L('💡 켜기', '💡 On', '💡 点灯'), off: L('🌙 끄기', '🌙 Off', '🌙 消灯') };
          document.querySelectorAll('#lightModeSeg [data-light-mode]').forEach(b => { const m = b.dataset.lightMode; b.textContent = lbl[m]; b.classList.toggle('on', m === mode); b.setAttribute('aria-checked', m === mode ? 'true' : 'false'); b.setAttribute('role', 'radio'); });
          document.getElementById('txtLightMode').textContent = mode === 'auto'
            ? L(`${PHOTO_ON}:00–${PHOTO_OFF}:00에 자동으로 켜지고 꺼져요`, `Turns on at ${PHOTO_ON}:00 and off at ${PHOTO_OFF}:00 by itself`, `${PHOTO_ON}:00–${PHOTO_OFF}:00に自動で点灯・消灯`)
            : mode === 'on' ? L('점등 시간 밖에도 계속 켜져 있어요 · 감상이 끝나면 ⏰ 타이머로 돌려 주세요', 'Stays on outside the timer · switch back to ⏰ Timer when you are done', '点灯時間外も点いたまま · 見終わったら⏰ タイマーへ')
            : L('다시 바꿀 때까지 꺼져 있어요', 'Stays off until you change it', '変えるまで消灯したまま');""")
rep("""    .light-bar .lb-foot {""","""    .light-seg { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }
    .light-seg button { min-height: 36px; border-radius: 10px; border: 1px solid var(--border); background: transparent; color: inherit; font: inherit; font-size: 12.5px; font-weight: 800; cursor: pointer; }
    .light-seg button.on { border-color: rgba(250, 204, 21, 0.7); background: rgba(250, 204, 21, 0.16); color: #fde68a; }
    .light-bar .lb-foot {""")
rep("fishPreg: state.fishPreg, events: state.events, realMode:","fishPreg: state.fishPreg, events: state.events, nightMode: state.nightMode, lightForceOn: state.lightForceOn, realMode:")
rep("'liquidFert', 'nightMode', 'zoom', 'wavePumpId', 'wavePump'];","'liquidFert', 'nightMode', 'lightForceOn', 'zoom', 'wavePumpId', 'wavePump'];")
rep("        state.nightMode = false;\n","        state.nightMode = false; state.lightForceOn = false;\n")

# ================= 2. livestock list: add a male or a female
rep("""                <div class="counter-box">
                  <button type="button" class="cnt-btn" data-fish-delta="-1" data-fish-id="${sp.id}">－</button>
                  <span class="cnt-val">${count}</span>
                  <button type="button" class="cnt-btn" data-fish-delta="1" data-fish-id="${sp.id}">＋</button>
                </div>""","""                <div class="counter-col">
                  <div class="counter-box">
                    <button type="button" class="cnt-btn" data-fish-delta="-1" data-fish-id="${sp.id}" aria-label="${L('하나 빼기', 'Remove one', '1匹減らす')}">－</button>
                    <span class="cnt-val">${count}</span>
                    <button type="button" class="cnt-btn" data-fish-delta="1" data-fish-id="${sp.id}" aria-label="${L('하나 더하기', 'Add one', '1匹増やす')}">＋</button>
                  </div>
                  <div class="counter-sex">
                    <button type="button" class="cnt-btn sx-btn sx-m" data-fish-sex="m" data-fish-id="${sp.id}" title="${L('수컷 1마리 더하기', 'Add a male', 'オスを1匹増やす')}">+♂</button>
                    <button type="button" class="cnt-btn sx-btn sx-f" data-fish-sex="f" data-fish-id="${sp.id}" title="${L('암컷 1마리 더하기', 'Add a female', 'メスを1匹増やす')}">+♀</button>
                  </div>
                  ${count ? (() => { const c = sexCounts(sp.id); return `<div class="counter-sexn"><span class="sx-m">♂${c.m}</span> <span class="sx-f">♀${c.f}</span></div>`; })() : ''}
                </div>""")
rep("""    .cnt-btn:hover {""","""    .counter-col { display: grid; gap: 4px; justify-items: center; flex-shrink: 0; }
    .counter-sex { display: flex; gap: 6px; }
    .counter-sex .sx-btn { font-size: 12px; }
    .counter-sexn { font-size: 11px; font-weight: 800; }
    .cnt-btn:hover {""")
rep("""          const fishDeltaBtn = e.target.closest('[data-fish-delta]');
          if (fishDeltaBtn) {""","""          const fishSexBtn = e.target.closest('[data-fish-sex]');
          if (fishSexBtn) {
            e.stopPropagation();
            const id = fishSexBtn.dataset.fishId;
            addIndividual(id, fishSexBtn.dataset.fishSex, 0);
            recalcAndRenderAll(true);
            notifyFishChange(id, 1);
            return;
          }
          const fishDeltaBtn = e.target.closest('[data-fish-delta]');
          if (fishDeltaBtn) {""")

# ================= 3. details: sexes in the tank, how to tell them apart, + male / + female
rep("""                <div style="font-size:12px;color:var(--teal);margin-top:3px;">${isEn ? 'Current in tank' : (isJa ? '現在の導入数' : '현재 수조 입수')}: <strong>${cnt}</strong></div>
              </div>
            </div>""","""                <div style="font-size:12px;color:var(--teal);margin-top:3px;">${isEn ? 'Current in tank' : (isJa ? '現在の導入数' : '현재 수조 입수')}: <strong>${cnt}</strong>${cnt ? (() => { const c = sexCounts(sp.id); const pg = Object.keys(state.fishPreg || {}).filter(k => k.startsWith(sp.id + '_')).length; return ` · <span class="sx-m">♂${c.m}</span> <span class="sx-f">♀${c.f}</span>${c.fry ? ` · ${L('새끼', 'young', '稚魚')} ${c.fry}` : ''}${pg ? ` · ${L('임신·포란', 'carrying', '妊娠・抱卵')} ${pg}` : ''}`; })() : ''}</div>
              </div>
            </div>
            <div class="detail-sex">
              <div class="detail-sex-title">♂♀ ${L('암수 구별', 'Telling males from females', 'オス・メスの見分け方')}</div>
              ${sexDiffers(sp) ? `<div class="detail-sex-art"><figure><canvas id="detailSexM" width="220" height="140"></canvas><figcaption class="sx-m">♂ ${L('수컷', 'Male', 'オス')}</figcaption></figure><figure><canvas id="detailSexF" width="220" height="140"></canvas><figcaption class="sx-f">♀ ${L('암컷', 'Female', 'メス')}</figcaption></figure></div>` : ''}
              <div class="detail-sex-text">${sexHintText(sp)}</div>
            </div>""")
rep("""              <button type="button" class="btn btn-sm" data-modal-fish-delta="-1" data-modal-fish-id="${sp.id}">－ 1</button>
              <button type="button" class="btn btn-primary btn-sm" data-modal-fish-delta="1" data-modal-fish-id="${sp.id}">＋ 1</button>""","""              <button type="button" class="btn btn-sm" data-modal-fish-delta="-1" data-modal-fish-id="${sp.id}">－ 1</button>
              <button type="button" class="btn btn-sm sx-m" data-modal-fish-sex="m" data-modal-fish-id="${sp.id}">＋ ♂</button>
              <button type="button" class="btn btn-sm sx-f" data-modal-fish-sex="f" data-modal-fish-id="${sp.id}">＋ ♀</button>
              <button type="button" class="btn btn-primary btn-sm" data-modal-fish-delta="1" data-modal-fish-id="${sp.id}">＋ 1</button>""")
rep("""            drawFishIllustration(dCtx, sp, dCvs.width * 0.78, dCvs.height * 0.78);
            dCtx.restore();
          }""","""            drawFishIllustration(dCtx, sp, dCvs.width * 0.78, dCvs.height * 0.78);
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
          });""")
rep("""          const mFish = e.target.closest('[data-modal-fish-delta]');""","""          const mSex = e.target.closest('[data-modal-fish-sex]');
          if (mSex) {
            const id = mSex.dataset.modalFishId;
            addIndividual(id, mSex.dataset.modalFishSex, 0);
            recalcAndRenderAll(true);
            openDetailModal('fish', id);
            notifyFishChange(id, 1);
            return;
          }
          const mFish = e.target.closest('[data-modal-fish-delta]');""")
rep("""      const _sexLook = new Map();""","""      // do adult males and females look different in this sim? (for the side-by-side pictures in Details)
      function sexDiffers(sp) {
        const a = sexTraits(sp, 'm', true, null), b = sexTraits(sp, 'f', true, null);
        return JSON.stringify([a.prof, a.color, a.fin, a.marks, a.scale, a.plain]) !== JSON.stringify([b.prof, b.color, b.fin, b.marks, b.scale, b.plain]);
      }
      function sexHintText(sp) {
        const id = sp.id, sh = sp.shape;
        if (sh === 'guppy' && id !== 'kr_medaka') return L('수컷은 작고 꼬리가 크고 화려하며, 뒷지느러미가 가늘고 뾰족한 생식지느러미예요. 암컷은 더 크고 수수한 회색빛에 꼬리가 짧고, 임신하면 배 뒤쪽에 검은 임신 반점이 커져요.', 'Males are small with big, showy tails and a slim pointed gonopodium. Females are bigger and plain grey with short tails; a dark gravid spot grows behind the belly when pregnant.', 'オスは小さく尾が大きく派手で、尻ビレが細く尖ったゴノポディウム。メスは大きく地味な灰色で尾が短く、妊娠すると腹の後ろの黒い妊娠斑が大きくなります。');
        if (id === 'kr_medaka') return L('수컷은 등지느러미와 뒷지느러미가 크고 길어요. 암컷은 뒷지느러미가 작고 배가 둥글어요.', 'Males have larger dorsal and anal fins; females have a small anal fin and a rounder belly.', 'オスは背ビレと尻ビレが大きく長く、メスは尻ビレが小さくお腹が丸いです。');
        if (sh === 'platy' || sh === 'swordtail') return L(`수컷은 뒷지느러미가 가늘고 뾰족한 생식지느러미${sh === 'swordtail' ? '이고 꼬리 아래에 칼(소드)이 있어요' : '예요'}. 암컷은 더 크고 배가 둥글며 부채 모양 뒷지느러미, 임신하면 검은 반점이 보여요.`, `Males have a slim pointed gonopodium${sh === 'swordtail' ? ' and a sword on the tail' : ''}. Females are bigger and rounder with a fan-shaped anal fin and a gravid spot when pregnant.`, `オスは細く尖ったゴノポディウム${sh === 'swordtail' ? 'で尾の下に剣があります' : 'です'}。メスは大きく丸く扇形の尻ビレで、妊娠すると黒い斑点が見えます。`);
        if (sh === 'betta') return L('수컷은 지느러미가 길게 늘어지고 색이 진해요. 암컷은 지느러미가 짧고, 배 아래에 흰 산란관 점이 보여요.', 'Males have long flowing fins and deeper colour; females have short fins and a white egg spot under the belly.', 'オスはヒレが長く色が濃く、メスはヒレが短くお腹に白い産卵管の点があります。');
        if (sh === 'gourami') return L(`수컷은 색이 진하고 등지느러미가 길어요${id === 'tr_pearl_gourami' ? '(번식기엔 목이 붉어짐)' : id === 'tr_honey_gourami' ? '(목·배가 검게 짙어짐)' : ''}. 암컷은 은회색으로 수수해요.`, `Males are more colourful with a longer dorsal fin${id === 'tr_pearl_gourami' ? ' (red throat when breeding)' : id === 'tr_honey_gourami' ? ' (dark throat and belly)' : ''}; females are a plain silvery grey.`, `オスは色が濃く背ビレが長い${id === 'tr_pearl_gourami' ? '（繁殖期は喉が赤い）' : id === 'tr_honey_gourami' ? '（喉と腹が黒い）' : ''}。メスは地味な銀灰色です。`);
        if (id === 'tr_apisto_cacatuoides' || id === 'tr_apisto_agassizii') return L('수컷은 훨씬 크고 지느러미가 길고 화려해요. 암컷은 작고 노란빛이에요.', 'Males are much bigger with long, colourful fins; females are small and yellowish.', 'オスはずっと大きくヒレが長く派手、メスは小さく黄色っぽいです。');
        if (id === 'tr_ramirezi' || id === 'tr_bolivian_ram' || id === 'tr_kribensis') return L(`수컷이 더 크고 지느러미가 뾰족해요. 암컷은 배가 ${id === 'tr_kribensis' ? '보라색' : '분홍색'}으로 물들어요.`, `Males are bigger with pointed fins; females have a ${id === 'tr_kribensis' ? 'purple' : 'pink'} belly.`, `オスが大きくヒレが尖り、メスはお腹が${id === 'tr_kribensis' ? '紫' : 'ピンク'}色です。`);
        if (sh === 'cory') return L('암컷이 더 크고 통통해요(위에서 보면 몸이 넓어요). 수컷은 작고 날씬해요.', 'Females are bigger and plumper (wider seen from above); males are small and slim.', 'メスが大きくふっくら（上から見ると幅広）、オスは小さく細身です。');
        if (sh === 'bitterling') return L('번식기 수컷은 분홍·붉은 혼인색을 띠고, 암컷은 배 아래로 긴 산란관이 나와요.', 'Breeding males show pink-red nuptial colours; females grow a long egg-laying tube under the belly.', '繁殖期のオスはピンク・赤の婚姻色、メスはお腹の下に長い産卵管が出ます。');
        if (sh === 'goldfish') return L('번식기 수컷은 아가미 뚜껑에 흰 추성(오톨도톨한 점)이 생기고, 암컷은 배가 둥글게 불러요.', 'Breeding males get white tubercles on the gill covers; females turn round in the belly.', '繁殖期のオスはエラぶたに白い追星、メスはお腹が丸く膨らみます。');
        if (sh === 'tetra' || sh === 'barb' || sh === 'danio') return sp.cat === 'native' ? L('번식기 수컷은 뒷지느러미가 길어지고 혼인색을 띠어요. 암컷은 배가 둥글어요.', 'Breeding males grow a long anal fin and nuptial colours; females are rounder.', '繁殖期のオスは尻ビレが長くなり婚姻色、メスはお腹が丸いです。') : L('암컷은 배가 더 둥글고, 수컷은 날씬하고 색이 선명해요.', 'Females are rounder in the belly; males are slimmer and brighter.', 'メスはお腹が丸く、オスは細身で色が鮮やかです。');
        if (id === 'tr_ancistrus') return L('수컷은 코에 수염(촉수)이 풍성하고, 암컷은 코 가장자리에 짧게만 나요.', 'Males have a full beard of bristles on the snout; females only a short fringe at the edge.', 'オスは鼻に豊かなヒゲ、メスは縁に短く生えるだけです。');
        if (sh === 'shrimp') return L('암컷은 더 크고 색이 진하며 등에 노란 알집(새들)이 비치고, 포란하면 배 아래에 알을 품어요. 수컷은 작고 색이 옅어요.', 'Females are bigger and more coloured with a yellow saddle on the back, and carry eggs under the tail when berried; males are small and pale.', 'メスは大きく色が濃く背に黄色い卵巣が透け、抱卵するとお腹に卵を抱えます。オスは小さく色が淡いです。');
        if (sh === 'crayfish') return L('수컷은 집게가 더 크고, 암컷은 포란하면 꼬리 아래에 알을 품어요.', 'Males have bigger claws; berried females carry eggs under the tail.', 'オスはハサミが大きく、メスは抱卵すると尾の下に卵を抱えます。');
        if (sp.cat === 'turtle') return L(`수컷은 꼬리가 길고 굵어요${id === 'tt_map_turtle' || id === 'tt_pink_belly' ? '(앞발톱도 길어요)' : ''}. 암컷이 더 크게 자라요.`, `Males have a long, thick tail${id === 'tt_map_turtle' || id === 'tt_pink_belly' ? ' and long front claws' : ''}; females grow bigger.`, `オスは尾が長く太い${id === 'tt_map_turtle' || id === 'tt_pink_belly' ? '（前爪も長い）' : ''}。メスの方が大きくなります。`);
        return L('겉모습으로는 암수를 구별하기 어려워요. 수조다는 개체마다 암수를 정해 번식을 계산해요.', 'Hard to sex by looks; Sujoda still gives each animal a sex for breeding.', '見た目では見分けにくい種です。スジョダでは個体ごとに性別を決めて繁殖を計算します。');
      }
      const _sexLook = new Map();""")
rep("""    .light-seg { display: grid;""","""    .detail-sex { border: 1px solid var(--border); border-radius: 12px; padding: 8px 10px; display: grid; gap: 6px; margin: 4px 0; }
    .detail-sex-title { font-weight: 800; font-size: 13px; }
    .detail-sex-art { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    .detail-sex-art figure { margin: 0; display: grid; justify-items: center; gap: 2px; background: rgba(2, 6, 23, 0.55); border-radius: 10px; padding: 4px; }
    .detail-sex-art canvas { width: 100%; max-width: 220px; height: auto; }
    .detail-sex-art figcaption { font-size: 12px; font-weight: 800; }
    .detail-sex-text { font-size: 12px; line-height: 1.55; color: var(--muted); }
    .light-seg { display: grid;""")
open(p,'w').write(s)
print('ok')
