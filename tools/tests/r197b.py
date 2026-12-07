# r197b: with a photo, the result comes straight under it; the shape/trait choices fold away under "not there? look for similar ones"
P='/home/user/aquaplanner/index.html'; s=open(P,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (s.count(a), a[:80]); s=s.replace(a,b)
rep("""    .find-photo.has { position: sticky; top: -18px; z-index: 2; background: inherit; padding: 6px 0; justify-content: center; }
""", """    .find-photo.has { justify-content: center; }
    .find-more { margin: 12px 0; border: 1px solid rgba(56, 189, 248, 0.3); border-radius: 12px; padding: 9px 10px; }
    .find-more > summary { cursor: pointer; font-weight: 700; font-size: 13.5px; line-height: 1.45; }
    .find-more[open] > summary { margin-bottom: 8px; }
""")
A="          <b>${L('1. 어떤 모양에 가까운가요?'"; B="          ${g || nAns ? `<b id=\"findListHead\">"; C="          <div class=\"photo-actions\"><button type=\"button\" class=\"btn btn-sm\" data-find-close"
ia=s.index(A); ib=s.index(B); ic=s.index(C); assert ia<ib<ic and s.count(A)==s.count(B)==1
pick=s[ia:ib].rstrip('\n'); lst=s[ib:ic].rstrip('\n')
lst=lst.replace("L(`3. ${g.name()} 후보","L(`${no}${g.name()} 후보").replace("`3. ${g.name()}: ${ranked.length} candidates`","`${no}${g.name()}: ${ranked.length} candidates`").replace("`3. ${g.name()} の候補","`${no}${g.name()} の候補").replace("L(`3. 64종 가운데","L(`${no}64종 가운데").replace("`3. The ${ranked.length} best fits","`${no}The ${ranked.length} best fits").replace("`3. 64種のうち","`${no}64種のうち")
assert lst.count('${no}')==6
s=s[:ia]+"          ${photo ? list + `<details class=\"find-more\" id=\"findMore\" ${moreOpen ? 'open' : ''}><summary>🔍 ${byPhoto ? L('찾는 물고기가 없나요? 모양과 특징을 골라 비슷한 종을 찾아보세요', 'Not there? Pick a shape and traits to look for similar fishes', '見つかりませんか？形と特徴を選んで似た種をさがしましょう') : L('모양과 특징을 골라 비슷한 종을 직접 찾아보세요', 'Pick a shape and traits to look for similar fishes yourself', '形と特徴を選んで、似た種を自分でさがしましょう')}</summary>${pick}</details>` : pick + list}\n"+s[ic:]
rep("        body.innerHTML = `\n          <div class=\"find-note\">${L('한국 토종 민물고기 64종 가운데", """        // with a photo the result comes straight under it; the shape and trait choices fold away, and open by themselves when the photo gave nothing
        const photo = !!findState.url, byPhoto = !!(an && an.url === findState.url && an.ok && findState.q.ratio), no = photo ? '' : '3. ';
        const moreOpen = findState.more !== undefined ? findState.more : (!!an && an.url === findState.url && !byPhoto);
        const pick = `
"""+pick+"""`;
        const list = `
"""+lst+"""`;
        body.innerHTML = `
          <div class="find-note">${L('한국 토종 민물고기 64종 가운데""")
rep("findState.url = URL.createObjectURL(f); findState.an = null; findState.box = null;", "findState.url = URL.createObjectURL(f); findState.an = null; findState.box = null; findState.more = undefined;")
rep("        m.addEventListener('pointerup', fend);", "        m.addEventListener('toggle', (e) => { if (e.target.id === 'findMore') findState.more = e.target.open; }, true);\n        m.addEventListener('pointerup', fend);")
open(P,'w',encoding='utf-8').write(s); print('ok')
