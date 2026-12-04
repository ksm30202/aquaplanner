import sys
R = '/home/user/aquaplanner/'


def patch(f, pairs):
    s = open(R + f, encoding='utf-8').read()
    for old, new in pairs:
        if s.count(old) != 1:
            sys.exit(f'{f}: {s.count(old)} : {old[:50]}')
        s = s.replace(old, new)
    open(R + f, 'w', encoding='utf-8').write(s)


patch('en/article-electricity.html', [
    ("roughly as follows.</p>", "roughly as follows. The cost column assumes $0.17 per kWh, about the US average; use the rate on your own bill.</p>"),
    ("<th>Average heater power</th><th>Per month</th>", "<th>Average heater power</th><th>Per month</th><th>Cost per month</th>"),
    ("<td>~17kWh</td>", "<td>~17kWh</td><td>~$2.90</td>"),
    ("<td>~40kWh</td>", "<td>~40kWh</td><td>~$6.80</td>"),
    ("<td>~57kWh</td>", "<td>~57kWh</td><td>~$9.80</td>"),
])
patch('ja/article-electricity.html', [
    ("おおよそ次のように変わります。</p>", "おおよそ次のように変わります。料金は1kWhあたり31円で計算しました。</p>"),
    ("<th>1か月の電力量</th>", "<th>1か月の電力量</th><th>1か月の料金</th>"),
    ("<td>約17kWh</td>", "<td>約17kWh</td><td>約530円</td>"),
    ("<td>約40kWh</td>", "<td>約40kWh</td><td>約1,250円</td>"),
    ("<td>約57kWh</td>", "<td>約57kWh</td><td>約1,780円</td>"),
])
print('ok')
