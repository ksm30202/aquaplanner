# r188: ask before a recommended setup or a layout template replaces a tank the visitor has changed
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a))
    s = s.replace(a, b)
rep("      function applySetupPreset(id, quiet) {", """      // what the tank holds, in short: used to tell whether the visitor changed anything since a setup or template was applied
      function tankSig() {
        const it = (a) => (a || []).map(x => [x.id, x.size, Math.round((x.nx || 0) * 100)].join(':')).sort().join(',');
        return [state.tankPresetId, state.substrateId, (state.selectedFilterIds || []).join('+'), Object.entries(state.stockCounts || {}).filter(([, n]) => n > 0).map(([k, n]) => k + n).sort().join(','), it(state.plantItems), it(state.hardscapeItems)].join('|');
      }
      // a recommended setup / layout template replaces the tank (and so the auto-saved one): ask first when it holds the visitor's own work
      function confirmReplace(kind, go) {
        const own = kind === 'layout' ? (state.plantItems.length || state.hardscapeItems.length) : !isTankEmpty();
        if (!own || state._presetSig === tankSig()) { go(); return; }
        const old = document.getElementById('replaceConfirm'); if (old) old.remove();
        const bd = document.createElement('div'); bd.id = 'replaceConfirm'; bd.setAttribute('role', 'alertdialog'); bd.setAttribute('aria-modal', 'true');
        bd.style.cssText = 'position:fixed;inset:0;z-index:9500;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(2,6,23,.55)';
        const card = document.createElement('div');
        card.style.cssText = 'max-width:420px;width:100%;box-sizing:border-box;padding:18px 16px 14px;border-radius:16px;background:#0f172a;color:#f8fafc;font-size:15px;line-height:1.5;box-shadow:0 12px 36px rgba(0,0,0,.45);word-break:keep-all';
        const h = document.createElement('div'); h.style.cssText = 'font-weight:800;font-size:16px;margin-bottom:6px';
        h.textContent = kind === 'layout' ? L('⚠️ 지금 레이아웃이 바뀌어요', '⚠️ This replaces your layout', '⚠️ 今のレイアウトが置き換わります') : L('⚠️ 지금 어항이 바뀌어요', '⚠️ This replaces your tank', '⚠️ 今の水槽が置き換わります');
        const t = document.createElement('div'); t.id = 'replaceConfirmText';
        t.textContent = kind === 'layout'
          ? L('지금 심어 둔 수초와 돌·유목 배치가 이 구도로 바뀌고, 자동 저장된 어항도 함께 바뀌어요. 물고기와 장비는 그대로예요. 적용한 뒤 ↶ 로 되돌릴 수 있어요.', 'The plants, rocks and wood you placed are replaced by this layout, and so is the auto-saved tank. Fish and equipment stay. You can undo with ↶ afterwards.', '植えた水草と石・流木の配置がこの構図に置き換わり、自動保存された水槽も一緒に変わります。魚と機材はそのままです。適用後は ↶ で元に戻せます。')
          : L('지금 어항의 레이아웃·생물·장비가 이 추천 세팅으로 모두 바뀌고, 자동 저장된 어항도 함께 바뀌어요. 적용한 뒤 ↶ 로 되돌릴 수 있지만, 페이지를 닫으면 이전 어항은 복구할 수 없어요.', 'The layout, livestock and equipment of your tank are all replaced by this setup, and so is the auto-saved tank. You can undo with ↶ afterwards, but once the page is closed the previous tank cannot be recovered.', '今の水槽のレイアウト・生体・機材がすべてこのおすすめセットに置き換わり、自動保存された水槽も一緒に変わります。適用後は ↶ で元に戻せますが、ページを閉じると以前の水槽は復元できません。');
        const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:8px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap';
        const no = document.createElement('button'); no.type = 'button'; no.dataset.rc = 'no'; no.textContent = L('취소', 'Cancel', 'キャンセル');
        no.style.cssText = 'border:1px solid #475569;border-radius:10px;padding:9px 14px;background:transparent;color:#e2e8f0;font-size:14px;font-weight:700;cursor:pointer';
        const yes = document.createElement('button'); yes.type = 'button'; yes.dataset.rc = 'yes'; yes.textContent = L('바꾸기', 'Replace', '置き換える');
        yes.style.cssText = 'border:0;border-radius:10px;padding:9px 14px;background:#f59e0b;color:#1c1917;font-size:14px;font-weight:800;cursor:pointer';
        const close = () => { bd.remove(); document.removeEventListener('keydown', onKey, true); };
        const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } };
        no.addEventListener('click', close); yes.addEventListener('click', () => { close(); go(); });
        bd.addEventListener('click', (e) => { if (e.target === bd) close(); });
        document.addEventListener('keydown', onKey, true);
        row.append(no, yes); card.append(h, t, row); bd.appendChild(card); document.body.appendChild(bd); no.focus();
      }
      function applySetupPreset(id, quiet) {""")
rep("""        historyCheckpoint();
        document.getElementById('presetModal').classList.remove('open');
        if (quiet) return;   // the example tank of a first visit""", """        historyCheckpoint();
        state._presetSig = tankSig();
        document.getElementById('presetModal').classList.remove('open');
        if (quiet) return;   // the example tank of a first visit""")
rep("""        historyCheckpoint();
        addLog(L(`${t.icon} ${t.name()} 템플릿 적용`""", """        historyCheckpoint();
        state._presetSig = tankSig();
        addLog(L(`${t.icon} ${t.name()} 템플릿 적용`""")
rep("if (a) { applySetupPreset(a.dataset.presetApply); return; }", "if (a) { const pid = a.dataset.presetApply; confirmReplace('tank', () => applySetupPreset(pid)); return; }")
rep("} else if (tp) applyScapeTemplate(tp.dataset.scapeTpl);", "} else if (tp) { const tid = tp.dataset.scapeTpl; confirmReplace('layout', () => applyScapeTemplate(tid)); }")
open(R + 'index.html', 'w', encoding='utf-8').write(s); print('ok')
