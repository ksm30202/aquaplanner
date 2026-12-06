# symptom drawings for the disease guide: one small SVG per disease, drawn here (no photos, nothing copied)
import random

BODY = 'M38,55 C52,30 98,24 132,40 C142,45 150,50 154,55 C150,60 142,66 132,71 C98,86 52,80 38,55 Z'
TAIL = 'M150,55 L182,32 C178,47 178,63 182,78 Z'
DORSAL = 'M78,33 C88,14 112,16 120,36 Z'
ANAL = 'M92,77 C100,92 116,90 118,73 Z'
PECT = 'M70,60 C78,72 90,72 92,62 Z'

def base(body_fill='#f0a53a', fin_fill='#f6c36b', extra_body='', swollen=False):
    body = BODY if not swollen else 'M38,55 C50,18 104,10 134,38 C144,45 150,50 154,55 C150,60 144,66 134,73 C104,100 50,92 38,55 Z'
    return (f'<path d="{TAIL}" fill="{fin_fill}"/><path d="{DORSAL}" fill="{fin_fill}"/><path d="{ANAL}" fill="{fin_fill}"/>'
            f'<path d="{body}" fill="{body_fill}"/>{extra_body}<path d="{PECT}" fill="{fin_fill}" opacity=".85"/>'
            '<circle cx="54" cy="50" r="5" fill="#fff"/><circle cx="53" cy="50" r="2.6" fill="#111"/><path d="M40,58 q5,3 9,0" fill="none" stroke="#7a4a12" stroke-width="1.2"/>')

def in_body(x, y):
    return ((x - 96) / 58) ** 2 + ((y - 55) / 24) ** 2 < 0.9

def dots(n, r, fill, seed, op=1, fins=True):
    rnd = random.Random(seed); out = []
    while len(out) < n:
        x, y = rnd.uniform(40, 182), rnd.uniform(18, 92)
        ok = in_body(x, y) or (fins and ((150 < x < 180 and abs(y - 55) < (x - 150) * 0.7) or (82 < x < 116 and 20 < y < 34)))
        if ok: out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rnd.uniform(r * .8, r * 1.2):.2f}" fill="{fill}" opacity="{op}"/>')
    return ''.join(out)

def wrap(inner, flip=False, surface=False):
    g = f'<g transform="rotate(180 110 50) translate(0,-14)">{inner}</g>' if flip else f'<g>{inner}</g>'
    surf = '<path d="M0,14 q14,-5 28,0 t28,0 t28,0 t28,0 t28,0 t28,0 t28,0 t28,0" fill="none" stroke="#9bd4ef" stroke-width="1.5" opacity=".8"/>' if surface else ''
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 110" role="img" aria-hidden="true">'
            '<defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b6a8f"/><stop offset="1" stop-color="#0b2f47"/></linearGradient>'
            '<filter id="f" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.1"/></filter></defs>'
            f'<rect width="220" height="110" rx="10" fill="url(#w)"/>{surf}{g}</svg>')

def ich():
    return wrap(base() + dots(34, 1.5, '#fff', 3))
def velvet():
    return wrap(base(body_fill='#d79a3e') + '<path d="' + BODY + '" fill="#f4d35e" opacity=".28"/>' + dots(170, 0.55, '#ffe58a', 5, op=.9))
def finrot():
    tail = 'M150,55 L168,40 L164,46 L172,45 L165,51 L173,53 L166,57 L174,62 L165,63 L170,70 L162,66 Z'
    dors = 'M78,33 L84,24 L88,29 L93,21 L97,28 L103,22 L106,29 L112,26 L114,33 L120,36 Z'
    inner = (f'<path d="{tail}" fill="#f6c36b"/><path d="{tail}" fill="none" stroke="#fff" stroke-width="2.2" opacity=".9" stroke-dasharray="5 3"/>'
             f'<path d="{dors}" fill="#f6c36b"/><path d="M84,24 L88,29 L93,21 L97,28 L103,22 L106,29 L112,26" fill="none" stroke="#fff" stroke-width="1.8" opacity=".9"/>'
             f'<path d="{ANAL}" fill="#f6c36b"/><path d="{BODY}" fill="#f0a53a"/><path d="{PECT}" fill="#f6c36b" opacity=".85"/>'
             '<circle cx="54" cy="50" r="5" fill="#fff"/><circle cx="53" cy="50" r="2.6" fill="#111"/><path d="M40,58 q5,3 9,0" fill="none" stroke="#7a4a12" stroke-width="1.2"/>'
             '<path d="M164,46 l3,2 M165,57 l3,1 M165,63 l2,3" stroke="#c0392b" stroke-width="1.2"/>')
    return wrap(inner)
def tuft(cx, cy, seed, n=16, s=7):
    rnd = random.Random(seed)
    return '<g filter="url(#f)">' + ''.join(f'<circle cx="{cx + rnd.uniform(-s, s):.1f}" cy="{cy + rnd.uniform(-s * .8, s * .8):.1f}" r="{rnd.uniform(2, 4):.1f}" fill="#fff" opacity=".85"/>' for _ in range(n)) + '</g>' + \
        ''.join(f'<path d="M{cx},{cy} l{rnd.uniform(-10, 10):.1f},{rnd.uniform(-10, 10):.1f}" stroke="#fff" stroke-width=".6" opacity=".8"/>' for _ in range(14))
def fungus():
    return wrap(base(extra_body='<ellipse cx="112" cy="52" rx="7" ry="5" fill="#c0392b" opacity=".8"/>') + tuft(112, 52, 7) + tuft(42, 57, 9, n=10, s=5))
def columnaris():
    saddle = '<path d="M84,31 C92,26 110,27 118,34 C114,48 108,56 100,58 C92,56 86,46 84,31 Z" fill="#e8e6dd" opacity=".85"/>'
    mouth = '<ellipse cx="42" cy="56" rx="7" ry="6" fill="#e8e6dd" opacity=".9"/>'
    return wrap(base(extra_body=saddle + mouth) + '<path d="M84,31 C92,26 110,27 118,34" fill="none" stroke="#fff" stroke-width="1" opacity=".7"/>')
def dropsy():
    rnd = random.Random(11); sc = ''
    for _ in range(46):
        x, y = rnd.uniform(60, 136), rnd.uniform(22, 88)
        if ((x - 98) / 46) ** 2 + ((y - 55) / 34) ** 2 < 0.8:
            sc += f'<path d="M{x - 3:.1f},{y - 2:.1f} l3,4 l3,-4" fill="none" stroke="#7a4a12" stroke-width="1.1"/>'
    spikes = ''.join(f'<path d="M{x},{y} l{dx},{dy}" stroke="#f6c36b" stroke-width="2"/>' for x, y, dx, dy in [(70, 24, -2, -5), (86, 16, -1, -6), (104, 14, 1, -6), (122, 22, 3, -5), (72, 87, -2, 5), (90, 94, -1, 6), (108, 95, 1, 6), (124, 88, 3, 5)])
    return wrap(base(swollen=True, extra_body=sc) + spikes)
def swim():
    return wrap(base(), flip=True, surface=True)
def parasite():
    worms = ''.join(f'<path d="M{x},{y} q{dx / 2},{dy / 2 - 4} {dx},{dy}" fill="none" stroke="#f3efe2" stroke-width="1.4"/><path d="M{x + dx},{y + dy} l3,-3 M{x + dx},{y + dy} l3,3" stroke="#f3efe2" stroke-width="1.2"/><circle cx="{x}" cy="{y}" r="2.6" fill="#c0392b" opacity=".85"/>'
                    for x, y, dx, dy in [(88, 44, 12, -16), (112, 62, 14, 12), (130, 50, 15, -8)])
    gill = '<path d="M64,44 q7,11 0,22" fill="none" stroke="#c0392b" stroke-width="2.4"/>'
    return wrap(base(extra_body=gill) + worms)

FIGS = [ich, velvet, finrot, fungus, columnaris, dropsy, swim, parasite]
CAP = {
 'ko': ['몸과 지느러미에 소금 알갱이 같은 흰 점이 흩어져요', '금가루를 뿌린 듯 아주 고운 누런 가루가 몸을 덮어요', '지느러미 끝이 하얗게 녹고 갈라지며 짧아져요', '상처와 입가에 솜뭉치 같은 흰 덩어리가 붙어요', '등에 안장 모양의 회백색 얼룩, 입 주변이 하얗게 변해요', '배가 부풀고 비늘이 솔방울처럼 일어서요', '수면 근처에서 뒤집힌 채 떠 있어요', '몸에 실 같은 기생충과 붉은 상처, 아가미가 붉어져요'],
 'en': ['White grains like salt scattered over the body and fins', 'A very fine yellow dust, like gold powder, covers the body', 'Fin edges turn white, split and grow shorter', 'White cotton-like tufts on a wound and at the mouth', 'A greyish-white saddle across the back; the mouth turns pale', 'The belly swells and the scales stand out like a pine cone', 'Floating upside down near the surface', 'Thread-like parasites with red sores; reddened gills'],
 'ja': ['体とヒレに塩粒のような白い点が散らばります', '金粉をまぶしたような、とても細かい黄色い粉が体を覆います', 'ヒレの先が白く溶け、裂けて短くなります', '傷や口元に綿のような白いかたまりが付きます', '背中に鞍のような灰白色の斑、口のまわりが白くなります', '腹がふくらみ、うろこが松かさのように立ちます', '水面近くでひっくり返って浮いています', '体に糸のような寄生虫と赤い傷、エラが赤くなります'],
}
NOTE = {'ko': '이해를 돕기 위한 그림이에요. 실제 모습은 종과 진행 정도에 따라 달라요.', 'en': 'A drawing to show the idea. The real look varies with the species and how far it has gone.', 'ja': 'イメージを伝えるための図です。実際の見え方は種類や進行度によって異なります。'}

def figure(i, lang):
    svg = FIGS[i]().replace('id="w"', f'id="w{i}"').replace('url(#w)', f'url(#w{i})').replace('id="f"', f'id="f{i}"').replace('url(#f)', f'url(#f{i})')
    return f'<figure class="sym">{svg}<figcaption>{CAP[lang][i]}</figcaption></figure>'
