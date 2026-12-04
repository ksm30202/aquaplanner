import sys
R = '/home/user/aquaplanner/'


def patch(f, old, new):
    s = open(R + f, encoding='utf-8').read()
    if s.count(old) != 1:
        sys.exit(f'{f}: {s.count(old)} : {old[:50]}')
    open(R + f, 'w', encoding='utf-8').write(s.replace(old, new))


EN = "Rules differ by country. In the EU, pond sliders (Trachemys scripta, including red-eared sliders) are a listed invasive species, with restrictions on sale, keeping, breeding and release, and other places restrict sliders or snapping turtles too. Check your local rules before getting a turtle, and never release any turtle."
JA = "日本ではアカミミガメは条件付特定外来生物です。今飼っている個体は飼い続けられますが、販売・購入・輸入・野外への放出は禁止されています。カミツキガメは特定外来生物で、飼育は原則として禁止です。どのカメも野外に放さないでください。"
patch('index.html',
      "'In Korea, all Trachemys sliders, river cooters, Chinese stripe-necked, Florida red-bellied, snapping and alligator snapping turtles are designated invasive — no new purchase or sale. Never release any turtle.', '韓国ではアカミミガメ属全種、リバークーター、ハナガメ、フロリダアカハラガメ、カミツキガメ・ワニガメは生態系撹乱生物で新規購入・販売不可。どのカメも放流は禁止です。'",
      "'" + EN + "', '" + JA + "'")
patch('en/article-turtle.html',
      "<p>In Korea, all Trachemys sliders and several other turtles are designated invasive species and can't be newly bought or sold. Check local regulations before getting a turtle, and <b>never release any turtle into the wild</b>.</p>",
      "<p>Rules differ by country. In the EU, pond sliders (<i>Trachemys scripta</i>, including red-eared sliders) are a listed invasive species, with restrictions on sale, keeping, breeding and release, and other places restrict sliders or snapping turtles too. Check your local regulations before getting a turtle, and <b>never release any turtle into the wild</b>.</p>")
patch('ja/article-turtle.html',
      "<p>韓国ではアカミミガメ属の全種など一部のカメが生態系撹乱生物に指定され、新たに購入・販売することができません。お住まいの地域の規制も事前に確認しましょう。飼っているカメであっても、<b>どの種でも自然に放してはいけません</b>。</p>",
      "<p>日本ではアカミミガメが条件付特定外来生物に指定されています(2023年6月1日施行)。今飼っている個体は申請なしで飼い続けられますが、販売・購入・輸入・野外への放出は禁止されています。カミツキガメは特定外来生物で、飼育は原則として禁止です。迎える前に環境省や自治体の案内で対象種を確認しましょう。飼っているカメであっても、<b>どの種でも自然に放してはいけません</b>。</p>")
print('ok')
