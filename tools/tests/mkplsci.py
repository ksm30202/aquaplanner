# guide: each plant card gets its scientific name, checked against GBIF (taxonomy), with a link
import json, re, sys, html
S = sys.argv[1]
sci = json.load(open(S + '/plsci.json')); m = json.load(open(S + '/gbif/match.json'))
CULT = {'pl_rotala': "H’ra", 'pl_rotala_hra': "H’ra", 'pl_ludwigia': 'Super Red', 'pl_echinodorus_ozelot': 'Ozelot', 'pl_flame_moss': 'Flame', 'pl_buce': '', 'pl_buce_red': ''}
T = {'ko': {'now': 'GBIF 기준 현재 학명', 'cult': '재배 품종', 'genus': '속'},
     'en': {'now': 'current name in GBIF', 'cult': 'cultivar', 'genus': 'sp.'},
     'ja': {'now': 'GBIFでの現在の学名', 'cult': '栽培品種', 'genus': '属'}}
def label(id_, lang):
    n = sci[id_]; r = m[n]; t = T[lang]
    if r['rank'] == 'GENUS':
        c = CULT.get(id_, '')
        if lang == 'en': s = f"<i>{n}</i> sp." + (f" {html.escape(c, quote=False)}" if c else '')
        else: s = f"<i>{n}</i> {t['genus']}" + (f" {html.escape(c, quote=False)}" if c else '')
        return s + (f"（{t['cult']}）" if lang == 'ja' else f" ({t['cult']})") if c else s
    s = re.sub(r'^(\S+ \S+) var\. (\S+)$', r'<i>\1</i> var. <i>\2</i>', n)
    if '<i>' not in s: s = f'<i>{n}</i>'
    ACC = {'Leptochilus pteropus pteropus': '<i>Leptochilus pteropus</i>', 'Trapa natans bispinosa': '<i>Trapa natans</i> var. <i>bispinosa</i>'}
    if r['status'] == 'SYNONYM' and r.get('accepted'): s += f" · {t['now']} {ACC.get(r['accepted'], '<i>' + r['accepted'] + '</i>')}"
    return s
CSS = '.card .sci{color:var(--muted);font-size:.72rem;line-height:1.35;margin:-4px 0 6px}.card .sci a{color:inherit}'
for lang, f in (('ko', 'guide.html'), ('en', 'en/guide.html'), ('ja', 'ja/guide.html')):
    d = open(f, encoding='utf-8').read(); n = 0
    if CSS not in d: d = d.replace('</style>', CSS + '</style>', 1)
    d = re.sub(r'<div class="sci">.*?</div>', '', d)   # (run again: replace)
    def rep(mt):
        global n
        id_ = mt.group(2)
        if id_ not in sci: return mt.group(0)
        n += 1; key = m[sci[id_]]['usageKey']
        art = mt.group(0)
        art = re.sub(r'data-q="([^"]*)"', lambda q: f'data-q="{q.group(1)} {sci[id_].lower()}"' if sci[id_].lower() not in q.group(1) else q.group(0), art, count=1)
        return re.sub(r'(<div class="en">.*?</div>)', lambda e: e.group(1) + f'<div class="sci">{label(id_, lang)} · <a href="https://www.gbif.org/species/{key}" target="_blank" rel="noopener noreferrer">GBIF</a></div>', art, count=1)
    d = re.sub(r'(<article class="card g" id="(pl_\w+)"[\s\S]*?</article>)', rep, d)
    open(f, 'w', encoding='utf-8').write(d); print(f, n)
