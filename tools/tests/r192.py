# r192: finder — optional trait questions rank the candidates (no AI, all on the device)
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a))
    s = s.replace(a, b)

rep("""    .find-tag { display: inline-block;""", """    .find-qs { display: grid; gap: 8px; margin: 8px 0 12px; }
    .find-q > span { display: block; font-size: 12.5px; font-weight: 700; margin-bottom: 4px; }
    .find-chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .find-chip { padding: 5px 10px; border-radius: 999px; border: 1px solid rgba(56, 189, 248, 0.35); background: rgba(148, 163, 184, 0.08); color: inherit; font: inherit; font-size: 12.5px; cursor: pointer; word-break: keep-all; }
    .find-chip.on { border-color: #2dd4bf; background: rgba(45, 212, 191, 0.22); font-weight: 700; }
    .find-score { display: inline-block; padding: 1px 7px; border-radius: 999px; font-size: 11px; font-weight: 700; background: rgba(56, 189, 248, 0.2); color: #7dd3fc; }
    .find-score.full { background: rgba(45, 212, 191, 0.28); color: #5eead4; }
    .find-out { display: inline-block; padding: 1px 7px; border-radius: 999px; font-size: 11px; font-weight: 700; background: rgba(245, 158, 11, 0.2); color: #fcd34d; }
    .find-card.out { opacity: 0.72; }
    :root[data-theme="light"] .find-score { color: #075985; }
    :root[data-theme="light"] .find-score.full { color: #115e59; }
    :root[data-theme="light"] .find-out { color: #92400e; }
    .find-tag { display: inline-block;""")

rep("""      const findState = { group: null, url: null };
""", """      // [barbels accepted: 0 none / 1 one pair / 2 two pairs or more, pattern: s stripe head→tail / b bars back→belly / d dots·blotches / n plain,
      //  where: r riffle / p pool·slow water / w weedy still water·ditch, river systems (h Han·Imjin, g Geum·Mangyeong, n Nakdong, s Seomjin·Yeongsan, e east coast); '' = widespread]
      const FIND_TRAIT = {
        kr_bitterling: ['0', 'sn', 'pw', ''], kr_korean_bitterling: ['0', 'sn', 'pw', ''], kr_rosy_bitterling: ['0', 'sn', 'pw', ''], kr_lanceolate_bitterling: ['1', 'n', 'p', ''],
        kr_striped_shiner: ['1', 's', 'p', ''], kr_sword_bitterling: ['1', 'n', 'p', 'gs'], kr_nakdong_bitterling: ['1', 'n', 'p', 'n'], kr_rhombic_bitterling: ['01', 'sn', 'pw', ''],
        kr_big_bitterling: ['01', 'sn', 'pw', ''], kr_spiny_bitterling: ['0', 'sn', 'pw', ''], kr_crucian: ['0', 'n', 'pw', ''],
        kr_pale_chub: ['0', 'b', 'rp', ''], kr_dark_chub: ['0', 's', 'p', ''], kr_korean_chub: ['0', 's', 'rp', ''], kr_opsariichthys: ['0', 'bn', 'p', ''], kr_dace: ['0', 'dn', 'rp', ''],
        kr_amur_minnow: ['0', 'sn', 'rp', ''], kr_kumgang_minnow: ['0', 's', 'r', 'hg'],
        kr_gudgeon: ['1', 's', 'rp', ''], kr_false_dace: ['0', 'sn', 'pw', ''], kr_shiri: ['0', 's', 'r', ''], kr_squalidus: ['1', 'ds', 'pw', ''], kr_slender_gudgeon: ['1', 's', 'pw', ''],
        kr_striped_gudgeon: ['1', 's', 'pw', ''], kr_dwarf_minnow: ['0', 'n', 'w', ''], kr_sarcocheilichthys: ['1', 'd', 'rp', ''], kr_rainbow_gudgeon: ['1', 'dn', 'p', ''],
        kr_sand_loach: ['1', 'd', 'rp', ''], kr_false_gudgeon: ['1', 'd', 'pw', ''], kr_abbottina: ['1', 'd', 'p', ''], kr_microphysogobio: ['1', 'd', 'r', ''], kr_longfin_gudgeon: ['1', 'd', 'r', 'hg'],
        kr_jeoni_gudgeon: ['1', 'd', 'rp', ''], kr_longnose_barbel: ['1', 'd', 'rp', ''], kr_barbel_steed: ['1', 'dn', 'p', ''],
        kr_loach: ['2', 'dn', 'w', ''], kr_muddy_loach: ['2', 'dn', 'w', ''], kr_eight_barbel_loach: ['2', 's', 'w', ''], kr_mud_minnow: ['2', 'd', 'rp', 'eh'], kr_oil_shiner: ['2', 's', 'rp', 'ne'],
        kr_spotline_loach: ['2', 'd', 'p', 'gs'], kr_spined_loach: ['2', 'b', 'r', 'hg'], kr_longbody_loach: ['2', 'b', 'r', 'ns'], kr_koreocobitis: ['2', 'd', 'r', 'h'], kr_niwaella: ['2', 'b', 'r', 'n'],
        kr_goby: ['0', 'd', 'rp', ''], kr_goby_rhinogobius: ['0', 'd', 'p', ''], kr_dark_goby: ['0', 'n', 'p', ''], kr_floating_goby: ['0', 'b', 'p', ''], kr_dark_sleeper: ['0', 'b', 'rp', ''],
        kr_spotted_sleeper: ['0', 'd', 'p', 'hgs'],
        kr_catfish: ['2', 'dn', 'pw', ''], kr_yellowhead_catfish: ['2', 'd', 'p', ''], kr_korean_bullhead: ['2', 'n', 'rp', ''], kr_torrent_catfish: ['2', 'n', 'r', 'hg'], kr_south_torrent_catfish: ['2', 'n', 'r', 'gns'],
        kr_mandarin: ['0', 'b', 'r', ''], kr_ssogari: ['0', 'd', 'rp', ''], kr_snakehead: ['0', 'd', 'w', ''], kr_paradise_fish: ['0', 'b', 'w', ''], kr_medaka: ['0', 'n', 'w', '']
      };
      const FIND_QS = [
        { k: 'barb', name: () => L('입수염', 'Barbels (whiskers)', '口ひげ'), opts: [['0', () => L('없음', 'None', 'なし')], ['1', () => L('1쌍', 'One pair', '1対')], ['2', () => L('2쌍 이상', 'Two pairs or more', '2対以上')]] },
        { k: 'pat', name: () => L('몸 무늬', 'Body pattern', '体の模様'), opts: [['s', () => L('머리→꼬리 줄', 'Stripe, head to tail', '頭→尾の縦線')], ['b', () => L('등→배 띠', 'Bars, back to belly', '背→腹の横帯')], ['d', () => L('점·얼룩', 'Dots or blotches', '点・まだら')], ['n', () => L('무늬 없음', 'Plain', '模様なし')]] },
        { k: 'size', name: () => L('잡은 크기', 'Size caught', '採れた大きさ'), opts: [['s', () => L('6cm 이하', 'Up to 6 cm', '6cm以下')], ['m', () => '6–12cm'], ['l', () => L('12cm 이상', '12 cm or more', '12cm以上')]] },
        { k: 'hab', name: () => L('잡은 곳', 'Where caught', '採れた場所'), opts: [['r', () => L('물살 빠른 여울', 'Fast riffle', '流れの速い瀬')], ['p', () => L('소·느린 물', 'Pool or slow water', '淵・ゆるい流れ')], ['w', () => L('수초 많은 고인 물·수로', 'Weedy still water, ditch', '水草の多い止水・水路')]] },
        { k: 'sys', name: () => L('수계', 'River system', '水系'), opts: [['h', () => L('한강·임진강', 'Han, Imjin', '漢江・臨津江')], ['g', () => L('금강·만경강', 'Geum, Mangyeong', '錦江・万頃江')], ['n', () => L('낙동강', 'Nakdong', '洛東江')], ['s', () => L('섬진강·영산강', 'Seomjin, Yeongsan', '蟾津江・栄山江')], ['e', () => L('동해로 흐르는 하천', 'East-coast streams', '東海へ流れる川')]] }
      ];
      // how well a species fits the answers: one point per answered question that fits; "out" = not known from the chosen river system
      function findScore(id, q) {
        const t = FIND_TRAIT[id] || ['', '', '', ''], sp = SPECIES.find(x => x.id === id) || {}; let n = 0, m = 0, out = false;
        if (q.barb) { m++; if (t[0].includes(q.barb)) n++; }
        if (q.pat) { m++; if (t[1].includes(q.pat)) n++; }
        if (q.hab) { m++; if (t[2].includes(q.hab)) n++; }
        if (q.size) { m++; const z = sp.sizeCm || 10, lo = { s: 0, m: 5.4, l: 10.8 }[q.size], hi = { s: 15, m: 30, l: 999 }[q.size]; if (z >= lo && z <= hi) n++; }
        if (q.sys) { m++; if (!t[3] || t[3].includes(q.sys)) n++; else out = true; }
        return { n, m, out };
      }
      const findState = { group: null, url: null, q: {} };
""")

rep("""          ${g ? `<b id="findListHead">${L(`2. ${g.name()} 후보 ${g.ids.length}종`, `2. ${g.name()}: ${g.ids.length} candidates`, `2. ${g.name()} の候補 ${g.ids.length}種`)}</b>
            <div class="find-warn">⚠️ ${g.warn()}</div>
            <div class="find-list">${g.ids.map(id => { const k = FIND_KEY[id] || [], sp = SPECIES.find(x => x.id === id) || {}; const ko = (sp.name || {}).ko || '';
              return `<div class="find-card" data-find-id="${id}"><canvas width="224" height="144" data-thumb-kind="fish" data-thumb-id="${id}" aria-hidden="true"></canvas><div><b>${nameOf(id)}</b> ${k[3] ? `<span class="find-tag">${L('한국 고유종', 'Korean endemic', '韓国固有種')}</span>` : ''}
""", """          <b>${L('2. 아는 것만 골라 주세요 (선택)', '2. Pick what you know (optional)', '2. 分かるものだけ選んでください（任意）')}</b>
          <div class="find-note">${L('고른 답과 맞는 순서로 후보를 정렬해요. 모르는 항목은 비워 두세요. 한 번 더 누르면 지워져요.', 'Candidates are sorted by how well they fit your answers. Leave blank what you do not know; tap again to clear.', '選んだ答えに合う順に候補を並べます。分からない項目は空のままで。もう一度押すと消えます。')}</div>
          <div class="find-qs">${FIND_QS.map(x => `<div class="find-q"><span>${x.name()}</span><div class="find-chips">${x.opts.map(o => `<button type="button" class="find-chip ${findState.q[x.k] === o[0] ? 'on' : ''}" data-find-q="${x.k}" data-find-v="${o[0]}" aria-pressed="${findState.q[x.k] === o[0]}">${o[1]()}</button>`).join('')}</div></div>`).join('')}</div>
          ${g || nAns ? `<b id="findListHead">${g ? L(`3. ${g.name()} 후보 ${ranked.length}종`, `3. ${g.name()}: ${ranked.length} candidates`, `3. ${g.name()} の候補 ${ranked.length}種`) : L(`3. 61종 가운데 잘 맞는 ${ranked.length}종`, `3. The ${ranked.length} best fits among all 61`, `3. 61種のうちよく合う${ranked.length}種`)}</b>
            ${g ? `<div class="find-warn">⚠️ ${g.warn()}</div>` : `<div class="find-note">${L('모양 무리를 고르면 닮은 보호종 주의도 함께 보여요.', 'Pick a shape group to also see the protected look-alikes.', '形のグループを選ぶと、似た保護種の注意も表示されます。')}</div>`}
            <div class="find-list">${ranked.map(r => { const id = r.id, k = FIND_KEY[id] || [], sp = SPECIES.find(x => x.id === id) || {}; const ko = (sp.name || {}).ko || '';
              return `<div class="find-card ${r.out ? 'out' : ''}" data-find-id="${id}" data-find-n="${r.n}"><canvas width="224" height="144" data-thumb-kind="fish" data-thumb-id="${id}" aria-hidden="true"></canvas><div><b>${nameOf(id)}</b> ${r.m ? `<span class="find-score ${r.n === r.m ? 'full' : ''}">${L('일치', 'Fits', '一致')} ${r.n}/${r.m}</span>` : ''} ${r.out ? `<span class="find-out">${L('이 수계에는 없는 것으로 알려짐', 'Not known from this river system', 'この水系には分布しないとされる')}</span>` : ''} ${k[3] ? `<span class="find-tag">${L('한국 고유종', 'Korean endemic', '韓国固有種')}</span>` : ''}
""")

rep("""        const li = state.lang === 'en' ? 1 : state.lang === 'ja' ? 2 : 0;
        body.innerHTML = `
          <div class="find-note">""", """        const li = state.lang === 'en' ? 1 : state.lang === 'ja' ? 2 : 0;
        const nAns = Object.keys(findState.q).length;
        // candidates: the chosen group, or all 61 when only questions were answered (then the best twelve); in-range first, then by fit, then the usual order
        let ranked = (g ? g.ids : FIND_GROUPS.flatMap(x => x.ids)).map((id, i) => ({ id, i, ...findScore(id, findState.q) }));
        if (nAns) ranked.sort((a, b) => (a.out - b.out) || (b.n - a.n) || (a.i - b.i));
        if (!g) ranked = ranked.slice(0, 12);
        body.innerHTML = `
          <div class="find-note">""")

rep("""비교 도우미예요. 사진은 이 기기 밖으로 보내지 않아요.'""", """비교 도우미예요. 사진은 이 기기 밖으로 보내지 않아요. 수염·무늬·수계 같은 특징을 고르면 잘 맞는 순서로 보여드려요.'""")
rep("""This is a comparison aid, not automatic identification. Your photo never leaves this device.'""", """This is a comparison aid, not automatic identification. Your photo never leaves this device. Pick traits such as barbels, pattern and river system to sort the candidates by fit.'""")
rep("""自動判定ではなく比較の手助けです。写真はこの端末の外へ送りません。'""", """自動判定ではなく比較の手助けです。写真はこの端末の外へ送りません。ひげ・模様・水系などの特徴を選ぶと、合う順に並べます。'""")

rep("""          if (e.target.closest('[data-find-close]') || e.target === m) m.classList.remove('open');
        });""", """          const qb = e.target.closest('[data-find-q]');
          if (qb) { const k = qb.dataset.findQ, v = qb.dataset.findV; if (findState.q[k] === v) delete findState.q[k]; else findState.q[k] = v; window.sjTrack?.('find_q', { q: k }); renderFind(); return; }
          if (e.target.closest('[data-find-close]') || e.target === m) m.classList.remove('open');
        });""")
open(R + 'index.html', 'w', encoding='utf-8').write(s)
print('ok')
