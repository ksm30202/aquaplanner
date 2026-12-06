import json,re
S='__TESTDIR__/'
R='/home/user/aquaplanner/'
d=json.load(open(S+'fishnotes.ko.json',encoding='utf-8'))
slug={'tr_neon':'neon-tetra','tr_cardinal':'cardinal-tetra','tr_guppy':'guppy','tr_cory_panda':'panda-corydoras','tr_cory_sterbai':'sterbai-corydoras','tr_otocinclus':'otocinclus','tr_betta':'betta','tr_platy':'platy','tr_zebra_danio':'zebra-danio','tr_angelfish':'angelfish','tr_honey_gourami':'honey-gourami','sh_cherry':'cherry-shrimp'}
o=['# 종별 키우기 페이지 원고 (한국어, 12종)\n','직접 쓴 설명과, 앱 데이터로 자동 계산한 표·목록을 함께 실었습니다. 영어·일본어 페이지는 같은 내용의 번역입니다.\n']
for i,s in slug.items():
    h=open(R+f'fish-{s}.html',encoding='utf-8').read()
    m=re.search(r'<main>.*</main>',h,re.S).group(0)
    t=re.search(r'<h1>(.*?)</h1>',m).group(1)
    v=d[i]
    o.append(f'\n## {t}  (`fish-{s}.html`)\n')
    o.append(f'**첫 문단**: {v["lead"]}\n')
    o.append('**어떤 생물인가요**\n'); o+=[f'- {x}' for x in v['about']]
    o.append('\n**사육 포인트 (직접 쓴 것)**\n'); o+=[f'- {x}' for x in v['care']]
    rows=re.findall(r'<tr><td>(.*?)</td><td>(.*?)</td><td>(.*?)</td></tr>',m)
    o.append('\n**권장 마릿수 (자동 계산)**: '+' / '.join(f'{a.split("×")[0]}cm {c}' for a,b,c in rows)+(('  \n'+v['tankNote']) if v.get('tankNote') else ''))
    uls=re.findall(r'<ul>(.*?)</ul>',m,re.S)
    o.append('\n**함께 기르기 좋은 종 (자동)**: '+', '.join(re.findall(r'<b><a[^>]*>(.*?)</a>',uls[1]))+(('  \n'+v['goodNote']) if v.get('goodNote') else ''))
    o.append('\n**함께 두면 안 되는 종 (자동)**: '+('; '.join(re.sub(r'<[^>]+>','',x) for x in re.findall(r'<li>(.*?)</li>',uls[2])) if len(uls)>2 else '해당 없음 안내 문구 표시'))
open(S+'fish-pages-manuscript-ko.md','w',encoding='utf-8').write('\n'.join(o)+'\n')
