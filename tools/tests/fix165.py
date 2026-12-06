import json, glob, sys
S = sys.argv[1]
old = {"ko":"🧰 수조 아래 버튼을 한 줄로 정리 — 되돌리기·다시 하기·수조 고정·조명·전체 화면과 건강(양호)·상세·시뮬레이션 버튼이 한 줄에 모였어요. 시뮬레이션을 누르면 바로 그 줄 아래에 보기 도구, 시계·수질, 먹이·환수 같은 관리 버튼이 차례로 펼쳐져요. 폰에서는 상세와 시뮬레이션 버튼이 아이콘(📋, 🧪)으로 보여요.",
"en":"🧰 One row of buttons under the tank — Undo, redo, pin, light and full screen now share a single row with health, details and the simulation button. Tapping simulation opens the view tools, the clock and water values, and the care buttons such as feeding and water changes right below that row. On phones the details and simulation buttons show as icons (📋, 🧪).",
"ja":"🧰 水槽の下のボタンを1行に整理 — 元に戻す・やり直す・水槽の固定・照明・全画面と、健康（良好）・詳細・シミュレーションのボタンが1行にまとまりました。シミュレーションを押すと、その行のすぐ下に表示ツール、時計・水質、餌・換水などの管理ボタンが順に開きます。スマホでは詳細とシミュレーションのボタンはアイコン（📋、🧪）で表示されます。"}
new = json.load(open(S + '/r165.json'))
n = 0
for f in glob.glob('*.html') + glob.glob('en/*.html') + glob.glob('ja/*.html'):
    t = open(f, encoding='utf8').read(); u = t
    for k in old:
        for a, b in ((old[k], new[k]), (old[k].replace(' — ', ' – '), new[k].replace(' — ', ' – '))):
            u = u.replace(a, b)
        # split form: title / body
        ot, ob = old[k].split(' — ', 1); nt, nb = new[k].split(' — ', 1)
        u = u.replace(ob, nb)
    if u != t:
        open(f, 'w', encoding='utf8').write(u); n += 1; print('fixed', f)
print('files', n)
