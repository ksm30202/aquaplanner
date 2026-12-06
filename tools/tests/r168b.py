# r168: (1) the English and Japanese names of 꺽지 and 쏘가리 were swapped — put right everywhere; (2) preset fixes
import glob
R = '/home/user/aquaplanner/'
SW = [('Korean Mandarin Fish', '\x01A'), ('korean mandarin fish', '\x01a'), ('Korean Perch', '\x01B'), ('korean perch', '\x01b'), ('コウライケツギョ', '\x01C'), ('コウライオヤニラミ', '\x01D')]
TO = {'\x01A': 'Korean Aucha Perch', '\x01a': 'korean aucha perch', '\x01B': 'Golden Mandarin Fish', '\x01b': 'golden mandarin fish', '\x01C': 'コウライオヤニラミ', '\x01D': 'コウライケツギョ'}
for f in ['index.html', 'guide.html', 'en/guide.html', 'ja/guide.html']:
    s = open(R + f, encoding='utf-8').read(); t = s
    if f == 'index.html':   # the new preset text already uses the right name: protect it
        t = t.replace("title: { ko: '꺽지 한 마리 — 돌 틈 은신처 어항', en: 'One Korean perch", "title: { ko: '꺽지 한 마리 — 돌 틈 은신처 어항', en: 'One \x02").replace("desc: { ko: '꺽지는 돌 틈에 자리를 잡고 지나가는 먹이를 덮치는 육식어입니다.", "desc: { ko: '\x03")
        t = t.replace('The Korean perch settles', 'The \x04 settles').replace('コウライオヤニラミ1匹', '\x051匹').replace('コウライオヤニラミは石のすき間', '\x05は石のすき間')
    for a, b in SW: t = t.replace(a, b)
    for a, b in TO.items(): t = t.replace(a, b)
    if f == 'index.html':
        t = t.replace('\x02', 'Korean aucha perch').replace('\x03', '꺽지는 돌 틈에 자리를 잡고 지나가는 먹이를 덮치는 육식어입니다.').replace('\x04', 'Korean aucha perch').replace('\x05', 'コウライオヤニラミ')
        # the perch needs cool water (12–22°C): a chiller, and the tip says so
        a = "selectedFilterIds: ['eheim_2213'], heaterId: 'none', lightId: 'basic_led', lightBrightness: 60"; assert t.count(a) == 1; t = t.replace(a, a.replace("heaterId: 'none'", "heaterId: 'chiller_18'"))
        for a, b in [("'여름 수온이 26°C를 넘지 않게 해 주세요'", "'찬물을 좋아해요 — 여름에도 22°C 아래로 지키도록 냉각기를 달았어요'"), ("'Keep summer temperatures under 26°C'", "'It likes cool water — a chiller holds it under 22°C through summer'"), ("'夏の水温が26°Cを超えないようにします'", "'冷たい水を好みます。夏も22°C以下を保つようクーラーを付けました'"),
                     ("<a href=\"${state.lang === 'ko' ? '' : '../'}article-native.html\"", "<a href=\"${/\\/(en|ja)\\//.test(location.pathname) || state.lang === 'ko' ? '' : state.lang + '/'}article-native.html\""),
                     ("ja: 'タナゴと二枚貝 — 貝に卵を産む水槽'", "ja: 'タナゴと二枚貝 — 貝に卵を産む水槽'"), ('カゼトゲタナゴの仲間は、生きた二枚貝', 'カゼトゲタナゴ系のタナゴは、生きた二枚貝')]:
            assert t.count(a) == 1, a; t = t.replace(a, b)
    assert '\x01' not in t
    if t != s: open(R + f, 'w', encoding='utf-8').write(t); print('fixed', f)
