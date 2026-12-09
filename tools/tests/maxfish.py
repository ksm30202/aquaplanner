import re
R='/home/user/aquaplanner/'
MAX=[(12,20),(11,18),(None,23),(22,35),(17,28),(16,25),(11,17),(11,18),'B',(51,81)]
L={
'ko':dict(f='article-beginner-fish.html', th=('<th>최소 마릿수</th>','<th>최대 마릿수<br><small>45cm / 60cm</small></th>'),
  cell=lambda m: '1마리 (수컷 단독)' if m=='B' else f"{'—' if m[0] is None else m[0]} / {m[1]}마리",
  meta=('최소 마릿수','최대 마릿수'),
  note='<p class="muted">최대 마릿수는 <a href="index.html">수조다 시뮬레이터</a>에서 그 종만 넣었을 때, 다 자란 크기 기준 수용률이 100%를 넘지 않는 숫자입니다 (45cm는 스펀지 여과기, 60cm는 걸이식 여과기 기준). 여러 종을 함께 기르면 종마다 비율을 나눠 줄여야 하고, 처음에는 이 숫자의 절반 정도로 시작해 몇 주에 걸쳐 늘리는 것이 안전합니다. —는 그 수조가 너무 작다는 뜻이고, 베타는 수컷끼리 싸우므로 수조 크기와 관계없이 한 마리입니다.</p>',
  add={3:' 무리 지어 사는 종이라 6마리 이상 함께 넣습니다.',5:' 6마리 이상 무리로 넣어야 안정됩니다.',6:' 6마리 이상 무리로 넣습니다.',8:' 수컷끼리는 가끔 다투므로 수컷은 한 마리에 암컷을 여럿 두는 편이 좋습니다.',10:' 처음에 5마리 이상 넣어야 짝을 찾아 번식합니다.'}),
'en':dict(f='en/article-beginner-fish.html', th=('<th>Minimum group</th>','<th>Maximum<br><small>45 cm / 60 cm</small></th>'),
  cell=lambda m: '1 (male alone)' if m=='B' else f"{'—' if m[0] is None else m[0]} / {m[1]}",
  meta=('temperature, size and group size','temperature, size and the most you can keep'),
  note='<p class="muted">The maximum is the number at which the <a href="../index.html?lang=en">Sujoda simulator</a> keeps stocking at or under 100% for fully grown fish, with that species alone (a sponge filter on the 45 cm tank, a hang-on-back filter on the 60 cm tank). When you mix species, share the room between them, and it is safer to start with about half and add more over a few weeks. — means the tank is too small; a betta is one fish whatever the tank size, because males fight.</p>',
  add={3:' It lives in groups, so keep six or more together.',5:' Keep a group of six or more so they settle.',6:' Keep a group of six or more.',8:' Males sometimes squabble, so one male with several females works best.',10:' Start with five or more so they can find mates and breed.'}),
'ja':dict(f='ja/article-beginner-fish.html', th=('<th>最低匹数</th>','<th>最大匹数<br><small>45cm / 60cm</small></th>'),
  cell=lambda m: '1匹（オス単独）' if m=='B' else f"{'—' if m[0] is None else m[0]} / {m[1]}匹",
  meta=('最低匹数','最大匹数'),
  note='<p class="muted">最大匹数は、<a href="../index.html?lang=ja">スジョダ シミュレーター</a>でその種だけを入れたとき、成魚の大きさで収容率が100%を超えない数です（45cmはスポンジフィルター、60cmは外掛けフィルターの場合）。複数の種を混ぜるときは種ごとに割り振って減らし、最初はこの数の半分ほどから始めて数週間かけて増やすと安全です。—はその水槽では小さすぎるという意味で、ベタはオス同士が争うため水槽の大きさにかかわらず1匹です。</p>',
  add={3:' 群れで暮らす魚なので6匹以上で入れます。',5:' 6匹以上の群れで入れると落ち着きます。',6:' 6匹以上の群れで入れます。',8:' オス同士はときどき争うので、オス1匹にメスを数匹にするのがおすすめです。',10:' 最初に5匹以上入れると相手を見つけて繁殖します。'}),
}
for lg,d in L.items():
    p=R+d['f']; s=open(p,encoding='utf-8').read()
    assert s.count(d['th'][0])==1, lg; s=s.replace(*d['th'])
    a=s.index(d['th'][1]); b=s.index('</tbody></table>',a)
    rows=s[a:b].split('<tr>')
    k=0
    for i,r in enumerate(rows):
        if r.startswith('<td>'):
            cells=r.split('</td>')
            cells[3]='<td>'+d['cell'](MAX[k]); k+=1
            rows[i]='</td>'.join(cells)
    assert k==10,(lg,k)
    s=s[:a]+'<tr>'.join(rows)+s[b:]
    s=s.replace('</tbody></table>','</tbody></table>\n'+d['note'],1)
    n0=s.count(d['meta'][0]); assert n0>=3,(lg,n0); s=s.replace(*d['meta'])
    for num,txt in d['add'].items():
        h=s.index(f'<h3>{num}. '); pe=s.index('</p>',s.index('<p>',h))
        s=s[:pe]+txt+s[pe:]
    open(p,'w',encoding='utf-8').write(s)
print('ok')
