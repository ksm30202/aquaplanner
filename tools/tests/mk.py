import json, csv, math
S = '__TESTDIR__/artspec'
items = json.load(open(S + '/items.json'))
PXCM = 40
GROUP_KO = {'wood': '유목', 'stone': '돌', 'decor': '장식', 'bio': '비오톱 재료', 'turtle': '거북이용', 'fg': '전경 수초', 'mg': '중경 수초', 'bg': '후경 수초', 'fl': '부상 수초'}
def kind_rule(x):
    g, i = x['group'], x['id']
    if g == 'fl': return '부상: 수면선=위에서 20% · 잎은 수면에 납작하게, 뿌리는 아래로'
    if i == 'tt_topper': return '수조 위 테두리에 걸치는 일광욕대 · 위쪽이 수면 밖'
    if i in ('tt_float_dock', 'tt_cork'): return '수면에 뜨는 일광욕대 · 수면선=위에서 35%'
    if i == 'bio_reed': return '정수식물 · 위쪽 일부가 수면 밖으로 나옴'
    if x['attached']: return '활착: 바닥 없이 뿌리줄기(리좀)가 아래 가운데'
    if x['cave']: return '은신처: 앞쪽에 구멍(입구)이 보이게'
    if g in ('fg',): return '전경: 낮고 넓게, 바닥면에 닿음'
    return '바닥에 놓임: 아래 끝=바닥 닿는 선'
def prompt(x):
    g = x['group']; name = x['en']; d = x['desc_en']
    if x['kind'] == 'plant':
        if g == 'fl': view = 'floating aquarium plant seen from the front at water level, leaves lying flat on the surface line, roots hanging down'
        elif x['attached']: view = 'epiphyte aquarium plant seen from the front, rhizome at the bottom centre, no soil, no rock, no wood'
        else: view = 'rooted aquarium plant seen from the front, base at the bottom edge, no soil, no pot'
    else:
        if g == 'wood': view = 'single piece of aquarium driftwood seen from the front'
        elif g == 'stone': view = 'single aquarium hardscape stone seen from the front, resting on its flat base'
        elif g == 'turtle': view = 'turtle tank basking accessory seen from the front'
        elif g == 'bio': view = 'natural biotope material for an aquarium, seen from the front'
        else: view = 'aquarium decoration seen from the front'
        if x['cave']: view += ', with a visible hiding hole facing the viewer'
    return f"{{STYLE}}, {view}: {name} ({d}). Straight-on orthographic front view, eye level, no perspective. Even soft light from directly above, no cast shadow, no water, no bubbles, no fish, no background objects, no text, no logo. Whole object visible, not cropped. Transparent background."
rows = []
for x in items:
    w, h = x['cm'][0], x['cm'][1]; d = x['cm'][2] if len(x['cm']) > 2 else ''
    longcm = max(w, h); px = min(2048, max(512, round(longcm * PXCM)))
    if w >= h: pw, ph = px, max(64, round(px * h / w))
    else: ph, pw = px, max(64, round(px * w / h))
    r = w / h; ratio = f"{w:g}:{h:g}" ; near = min([(1,1),(4,3),(3,4),(3,2),(2,3),(16,9),(9,16),(21,9),(9,21)], key=lambda t: abs(math.log((t[0]/t[1]) / r)))
    rows.append({'순서': len(rows) + 1, '파일명': x['id'] + '.png', '분류': GROUP_KO.get(x['group'], x['group']), '이름(한)': x['ko'], 'Name(EN)': x['en'],
      '실제 크기 M (가로×높이×깊이 cm)': f"{w:g}×{h:g}" + (f"×{d:g}" if d != '' else ''), '최종 가로:세로': f"{r:.2f}", 'AI 생성 비율': f"{near[0]}:{near[1]}" + ('' if abs(math.log((near[0]/near[1]) / r)) < 0.25 else ' (만든 뒤 잘라냄)'),
      '최종 픽셀 (가로×세로)': f"{pw}×{ph}", '배치 규칙': kind_rule(x), '생김새(현재 설명)': x['desc_ko'], 'AI 프롬프트(영문)': prompt(x)})
with open(S + '/sujoda_objects_spec.csv', 'w', newline='', encoding='utf-8-sig') as f:
    wr = csv.DictWriter(f, fieldnames=list(rows[0].keys())); wr.writeheader(); wr.writerows(rows)
json.dump(rows, open(S + '/rows.json', 'w'), ensure_ascii=False, indent=1)
from collections import Counter
print(len(rows), Counter(r['분류'] for r in rows))
print(rows[0]); print([r for r in rows if r['파일명'].startswith('pl_frogbit')][0]['최종 픽셀 (가로×세로)'])
