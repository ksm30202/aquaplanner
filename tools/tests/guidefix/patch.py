# guide cards: drop the auto-generated care sentences that only restate the numbers above them (pH, temperature range, group, flow);
# the facts they add (heater, summer cooling, eats small tankmates, eats soft plants) become short tags.  Hand-written notes stay.
import re, sys, json, os, html as H
N = r'[\d.]+'
P = {  # lang: [(regex, tag or None)]
 'ko': [(rf'적정 수온 하한이 {N}°C라 한국 실내 겨울 기준으로는 히터가 사실상 필요합니다\.', '히터 필요'),
        (rf'적정 수온 상한이 {N}°C로 고수온에 약한 편입니다\. 여름철에는 냉각팬 등으로 수온 관리가 필요할 수 있습니다\.', '여름 냉각 필요'),
        (rf'{N}~{N}°C로 범위가 넓은 편이라 히터 유무와 관계없이 맞추기 쉽습니다\.', None),
        (rf'pH {N}~{N}로 중성 부근의 폭넓은 수질에 적응합니다\.', None),
        (r'육식성이라 입에 들어가는 작은 물고기나 새우는 먹이로 볼 수 있어 합사에 주의해야 합니다\.', '작은 생물을 먹음'),
        (r'무리 생활을 하는 종이라 6마리 이상 함께 기르는 것을 권장합니다\.', None),
        (r'강한 수류를 싫어하므로 출수구 방향을 벽면 쪽으로 돌리거나 유량을 줄여 주세요\.', None),
        (r'초식성 비중이 높아 이끼나 채소성 먹이를 함께 급여하는 것이 좋고, 부드러운 수초를 먹을 수 있습니다\.', '수초를 뜯기도 함')],
 'en': [(rf'Its minimum is {N}°C, so a heater is effectively required in an unheated room in winter\.', 'Needs a heater'),
        (rf'Its maximum is {N}°C, so it is sensitive to heat and may need a cooling fan in summer\.', 'Summer cooling'),
        (rf'A wide {N}–{N}°C range makes it easy to keep with or without a heater\.', None),
        (rf'Adapts to a broad pH {N}–{N} range around neutral\.', None),
        (r'Carnivorous: small fish or shrimp that fit in its mouth may be eaten, so choose tankmates carefully\.', 'Eats small tankmates'),
        (r'A schooling species: keeping six or more together is recommended\.', None),
        (r'Dislikes strong current: aim the outlet at the glass or reduce the flow\.', None),
        (r'Mostly herbivorous: offer algae or vegetable-based food, and it may eat soft plants\.', 'May eat soft plants')],
 'ja': [(rf'適正水温の下限が{N}°Cのため、(?:韓国の室内の冬はヒーターが事実上|冬の室内ではヒーターが実質的に)必要です。', 'ヒーター必要'),
        (rf'適正水温の上限が{N}°Cと高水温に弱いため、夏は冷却ファンなどで水温管理が必要になることがあります。', '夏は冷却が必要'),
        (rf'{N}〜{N}°Cと範囲が広く、ヒーターの有無にかかわらず合わせやすい種類です。', None),
        (rf'pH {N}〜{N}と中性付近の幅広い水質に適応します。', None),
        (r'肉食性のため、口に入る小さな魚やエビは餌として見ることがあり、混泳には注意が必要です。', '小さな生体を食べる'),
        (r'群れで生活する種類なので、6匹以上で飼うことがすすめられます。', None),
        (r'強い水流が苦手なので、吐出口を壁面に向けるか流量を下げてください。', None),
        (r'草食性が強いため、コケや植物性の餌もあわせて与え、柔らかい水草は食べることがあります。', '柔らかい水草を食べる')]}
lang, src, dst = sys.argv[1:4]
NEW = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), lang + '.json'), encoding='utf-8'))
SUMM = {'ko': '사육 포인트', 'en': 'Care notes', 'ja': '飼育のポイント'}[lang]
g = open(src, encoding='utf-8').read(); stat = {'removed': 0, 'tags': 0, 'emptied': 0}
def fix(m):
    card = m.group(0); tags = []
    def li(mm):
        t = mm.group(1)
        for rx, tag in P[lang]:
            if re.fullmatch(rx, t):
                stat['removed'] += 1
                if tag: tags.append(tag)
                return ''
        return mm.group(0)
    card = re.sub(r'<li>(.*?)</li>', li, card)
    cid = re.match(r'<article class="card g" id="([^"]+)"', card).group(1)
    if cid in NEW:
        add = ''.join(f'<li>{H.escape(x, quote=False)}</li>' for x in NEW[cid] if H.escape(x, quote=False) not in card)
        if add:
            if '<details class="tips">' in card: card = card.replace('</summary><ul>', '</summary><ul>' + add, 1)
            else: k = card.index('</dl>') + 5; card = card[:k] + f'\n<details class="tips"><summary>{SUMM}</summary><ul>{add}</ul></details>' + card[k:]
            stat['added'] = stat.get('added', 0) + 1
    if re.search(r'<details class="tips"><summary>[^<]*</summary><ul></ul></details>\n?', card):
        card = re.sub(r'<details class="tips"><summary>[^<]*</summary><ul></ul></details>\n?', '', card); stat['emptied'] += 1
    new = [t for t in tags if f'<span class="tag">{t}</span>' not in card]
    if new:
        k = card.index('\n<dl>'); card = card[:k] + ''.join(f'<span class="tag">{t}</span>' for t in new) + card[k:]; stat['tags'] += len(new)
    return card
g = re.sub(r'<article class="card g"[\s\S]*?</article>', fix, g)
open(dst, 'w', encoding='utf-8').write(g); print(lang, stat)
