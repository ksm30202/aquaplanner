P='/home/user/aquaplanner/index.html'; s=open(P,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
rep("""    .care-row .care-last label {""", """    .care-sug { grid-column: 1 / -1; font-size: 12px; line-height: 1.5; color: var(--muted); display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
    .care-row .care-last label {""")
rep("""      function renderCare() {
        const el = document.getElementById('careCard'); if (!el) return;""", """      // a suggested interval from the tank laid out on screen: the fuller it is once the animals are grown, the shorter the interval
      function careSuggest(k) {
        const p = isTankEmpty() ? 0 : Number((state.computed || {}).stockingPctAdult);
        if (!(p > 0)) return null;
        return { pct: Math.round(p), every: k === 'wc' ? (p > 100 ? 3 : p > 80 ? 5 : p > 40 ? 7 : 10) : (p > 100 ? 21 : p > 50 ? 30 : 45) };
      }
      function renderCare() {
        const el = document.getElementById('careCard'); if (!el) return;""")
rep("""</select></label></div></div>`).join('')}""", """</select></label></div>
              ${(() => { const g = careSuggest(t.k); return g && g.every !== x.every ? `<div class="care-sug" data-care-sug-row="${t.k}">💡 ${L(`화면의 어항과 같다면(다 자랐을 때 수용률 ${g.pct}%) ${g.every}일마다를 추천해요`, `If your tank is like the one on screen (${g.pct}% stocked when grown), every ${g.every} d is suggested`, `画面の水槽と同じなら（成長時の収容率${g.pct}%）${g.every}日ごとがおすすめです`)} <button type="button" class="care-btn" data-care-sug="${t.k}" data-v="${g.every}">${L('적용', 'Use', '適用')}</button></div>` : ''; })()}</div>`).join('')}""")
rep("""          else if (e.target.closest('[data-care-all]')) { el.dataset.all = '1'; renderCare(); }""", """          else if (e.target.closest('[data-care-all]')) { el.dataset.all = '1'; renderCare(); }
          else if (e.target.closest('[data-care-sug]')) { const b = e.target.closest('[data-care-sug]'), c = careLoad(); c.every[b.dataset.careSug] = Number(b.dataset.v); careSave(c); window.sjTrack?.('care_suggest', { kind: b.dataset.careSug }); renderCare(); }""")
rep("""        el.addEventListener('submit', (e) => { e.preventDefault(); const inp = document.getElementById('careNote')""", """        el.addEventListener('toggle', () => { if (el.open) renderCare(); });   // the tank on screen may have changed since the notebook was last drawn
        el.addEventListener('submit', (e) => { e.preventDefault(); const inp = document.getElementById('careNote')""")
open(P,'w',encoding='utf-8').write(s); print('ok')
