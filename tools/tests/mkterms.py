import re, glob, os
R = '/home/user/aquaplanner'
MAIL = '<a href="mailto:ksm30202@naver.com">ksm30202@naver.com</a>'
T = {
 'ko': dict(dir='', title='이용약관', priv='개인정보처리방침', desc='수조다 어항 시뮬레이터 이용약관 — 이용 조건, 정보의 성격과 책임의 한계, 저장 데이터, 저작권 안내.',
  body=f'''<h1>이용약관</h1>
<p class="muted">시행일: 2026년 12월 9일</p>
<p>이 약관은 수조다 어항 레이아웃 &amp; 물고기 생태 시뮬레이터(이하 '사이트')를 이용하는 조건을 정합니다. 사이트를 이용하면 이 약관에 동의한 것으로 봅니다.</p>
<h2>1. 서비스</h2>
<p>사이트는 어항 레이아웃 배치, 생물 합사 확인, 장비·전기세 계산, 수질 변화 시뮬레이션과 사육 가이드를 무료로 제공합니다. 회원가입 없이 누구나 이용할 수 있으며, 운영비는 광고로 충당합니다.</p>
<h2>2. 정보의 성격과 책임의 한계</h2>
<ul>
<li>시뮬레이션 결과, 생물·수초 정보, 전기세, 법 규정 안내는 일반적으로 알려진 자료를 바탕으로 한 <b>참고용 추정치</b>이며 실제와 다를 수 있습니다.</li>
<li>실제 어항은 수돗물 성질, 생물의 개체 상태, 관리 습관에 따라 달라집니다. 생물을 들이거나 장비를 설치하기 전에는 수질 측정과 제조사 설명서, 판매처 안내를 함께 확인해 주세요.</li>
<li>운영자는 법령이 허용하는 범위에서, 사이트 정보를 따른 결과로 생긴 생물의 질병·폐사, 장비 고장·누수·감전 등 사고, 그 밖의 손해에 대해 책임지지 않습니다. 다만 운영자의 고의 또는 중대한 과실로 생긴 손해는 그렇지 않습니다.</li>
</ul>
<h2>3. 저장한 어항</h2>
<p>저장한 어항 구성은 이용자의 브라우저 저장소에만 보관되며 서버에는 남지 않습니다. 브라우저 데이터를 지우거나 다른 기기·브라우저를 쓰면 불러올 수 없고, 운영자가 복구해 드릴 수 없습니다. 중요한 구성은 공유 링크를 따로 보관해 두세요.</p>
<h2>4. 이용 시 지켜 주실 것</h2>
<ul>
<li>프로그램을 이용해 사이트의 글·그림·데이터를 대량으로 자동 수집하는 행위</li>
<li>사이트 운영을 방해하거나 다른 이용자에게 피해를 주는 행위</li>
<li>사이트의 콘텐츠를 운영자의 허락 없이 복제해 다른 곳에 게시·판매하는 행위</li>
</ul>
<p>위와 같은 행위는 금지되며, 확인되는 경우 접근을 제한할 수 있습니다.</p>
<h2>5. 저작권</h2>
<p>사이트의 글, 그림, 화면 구성과 프로그램의 저작권은 운영자에게 있습니다. 이용자가 만든 어항 화면이나 공유 이미지는 개인적인 기록이나 SNS·커뮤니티 공유 목적으로 자유롭게 쓸 수 있습니다. 상표와 제품명은 각 권리자의 것이며, 사이트에서는 비교와 안내 목적으로만 씁니다.</p>
<h2>6. 외부 링크와 광고</h2>
<p>구매처 검색, 참고 자료 링크, 광고를 통해 연결되는 외부 사이트의 내용과 거래에 대해서는 해당 사이트의 정책이 적용되며 운영자는 책임지지 않습니다. 광고와 쿠키에 관한 내용은 <a href="privacy.html">개인정보처리방침</a>을 확인해 주세요.</p>
<h2>7. 서비스와 약관의 변경</h2>
<p>사이트의 기능과 내용은 개선을 위해 바뀌거나 중단될 수 있습니다. 약관이 바뀌는 경우 이 페이지에 시행일과 함께 게시합니다.</p>
<h2>8. 문의</h2>
<p>약관에 관한 문의: Seongmin Kim · {MAIL}</p>'''),
 'en': dict(dir='en/', title='Terms of Use', priv='Privacy Policy', desc='Terms of use for the Sujoda aquarium simulator — conditions of use, the nature of the information and limits of liability, saved data and copyright.',
  body=f'''<h1>Terms of Use</h1>
<p class="muted">Effective date: December 9, 2026</p>
<p>These terms set the conditions for using the Sujoda aquarium layout &amp; fish ecosystem simulator (the "site"). By using the site you agree to them.</p>
<h2>1. The service</h2>
<p>The site offers free tools for laying out a tank, checking which animals can live together, working out equipment and electricity costs, simulating water quality, and keeping guides. Anyone can use it without an account; it is paid for by advertising.</p>
<h2>2. The nature of the information and limits of liability</h2>
<ul>
<li>Simulation results, species and plant information, electricity costs and notes on regulations are <b>estimates for reference</b> based on commonly known information, and may differ from reality.</li>
<li>A real tank depends on your tap water, the condition of each animal and how it is kept. Before adding animals or installing equipment, please also test your water and check the manufacturer's instructions and your retailer's advice.</li>
<li>To the extent permitted by law, the operator is not liable for illness or death of animals, equipment failure, leaks, electric shock or other loss arising from following information on the site, except for loss caused by the operator's intent or gross negligence.</li>
</ul>
<h2>3. Saved tanks</h2>
<p>Saved tanks are kept only in your browser's storage, not on a server. They cannot be loaded after you clear your browser data or on another device or browser, and the operator cannot recover them. Keep a share link for any setup that matters to you.</p>
<h2>4. What we ask of you</h2>
<ul>
<li>Do not collect the site's text, pictures or data in bulk with automated programs.</li>
<li>Do not interfere with the running of the site or harm other visitors.</li>
<li>Do not copy the site's content to publish or sell elsewhere without the operator's permission.</li>
</ul>
<p>Access may be restricted where such use is found.</p>
<h2>5. Copyright</h2>
<p>The text, pictures, page design and program of the site belong to the operator. Tank views and share images you create are yours to use freely for personal records and for sharing on social media and communities. Trademarks and product names belong to their owners and are used on the site only for comparison and guidance.</p>
<h2>6. External links and advertising</h2>
<p>External sites reached through shop searches, reference links or ads are governed by their own policies, and the operator is not responsible for their content or for transactions there. For advertising and cookies, see the <a href="privacy.html">Privacy Policy</a>.</p>
<h2>7. Changes to the service and these terms</h2>
<p>Features and content may change or be discontinued as the site improves. Changes to these terms will be posted on this page with their effective date.</p>
<h2>8. Contact</h2>
<p>Questions about these terms: Seongmin Kim · {MAIL}</p>'''),
 'ja': dict(dir='ja/', title='利用規約', priv='プライバシーポリシー', desc='水槽シミュレーター「スジョダ」の利用規約 — 利用条件、情報の性質と責任の範囲、保存データ、著作権について。',
  body=f'''<h1>利用規約</h1>
<p class="muted">施行日：2026年12月9日</p>
<p>この規約は、スジョダ 水槽レイアウト＆魚の生態シミュレーター（以下「サイト」）の利用条件を定めるものです。サイトを利用することで、この規約に同意したものとみなします。</p>
<h2>1. サービス</h2>
<p>サイトは、水槽レイアウトの配置、混泳相性の確認、機材・電気代の計算、水質変化のシミュレーション、飼育ガイドを無料で提供します。会員登録なしで誰でも利用でき、運営費は広告でまかなっています。</p>
<h2>2. 情報の性質と責任の範囲</h2>
<ul>
<li>シミュレーション結果、生体・水草の情報、電気代、法規制の案内は、一般に知られている情報をもとにした<b>参考用の推定値</b>であり、実際とは異なる場合があります。</li>
<li>実際の水槽は、水道水の性質、生体の個体差、管理の仕方によって変わります。生体の導入や機材の設置の前には、水質の測定とメーカーの説明書、販売店の案内もあわせてご確認ください。</li>
<li>運営者は、法令で認められる範囲において、サイトの情報に従った結果として生じた生体の病気・死亡、機材の故障・水漏れ・感電などの事故、その他の損害について責任を負いません。ただし、運営者の故意または重大な過失による損害はこの限りではありません。</li>
</ul>
<h2>3. 保存した水槽</h2>
<p>保存した水槽の構成は利用者のブラウザのストレージにのみ保管され、サーバーには残りません。ブラウザのデータを消去した場合や別の端末・ブラウザでは読み込めず、運営者が復元することもできません。大切な構成は共有リンクを保管しておいてください。</p>
<h2>4. ご利用にあたってのお願い</h2>
<ul>
<li>プログラムを使ってサイトの文章・画像・データを大量に自動収集すること</li>
<li>サイトの運営を妨げたり、他の利用者に迷惑をかけたりすること</li>
<li>サイトのコンテンツを運営者の許可なく複製し、他の場所に掲載・販売すること</li>
</ul>
<p>上記の行為は禁止します。確認された場合はアクセスを制限することがあります。</p>
<h2>5. 著作権</h2>
<p>サイトの文章、画像、画面構成、プログラムの著作権は運営者に帰属します。利用者が作成した水槽の画面や共有画像は、個人的な記録やSNS・コミュニティでの共有のために自由に使えます。商標と製品名は各権利者に帰属し、サイトでは比較と案内の目的でのみ使用しています。</p>
<h2>6. 外部リンクと広告</h2>
<p>購入先検索、参考資料のリンク、広告から移動する外部サイトの内容や取引には、そのサイトのポリシーが適用され、運営者は責任を負いません。広告とCookieについては<a href="privacy.html">プライバシーポリシー</a>をご確認ください。</p>
<h2>7. サービスと規約の変更</h2>
<p>サイトの機能や内容は、改善のために変更または終了することがあります。規約を変更する場合は、このページに施行日とともに掲載します。</p>
<h2>8. お問い合わせ</h2>
<p>規約に関するお問い合わせ：Seongmin Kim · {MAIL}</p>'''),
}
# 1. terms pages, built on each language's privacy page
for lg, d in T.items():
    src = open(f"{R}/{d['dir']}privacy.html", encoding='utf-8').read()
    s = src
    s = re.sub(r'<title>[^<]*</title>', f"<title>{d['title']} | " + re.search(r'<title>[^|]*\| ([^<]*)</title>', src).group(1) + '</title>', s, 1)
    s = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + d['desc'], s, 1)
    s = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m: m.group(1) + d['desc'], s, 1)
    s = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m: m.group(1) + d['title'], s, 1)
    s = s.replace('privacy.html" />', 'terms.html" />')   # canonical, og:url, hreflang alternates
    s = re.sub(r'(<a href="[^"]*)privacy\.html(" hreflang=)', r'\1terms.html\2', s)   # language switch
    a, b = s.index('<main>') + len('<main>'), s.index('</main>')
    s = s[:a] + '\n\n' + d['body'] + '\n' + s[b:]
    s = s.replace('<a href="privacy.html" class="on">', '<a href="privacy.html">')
    assert 'privacy.html" />' not in s and s.count('terms.html') >= 5, lg
    open(f"{R}/{d['dir']}terms.html", 'w', encoding='utf-8').write(s)
# 2. a terms link right after every privacy link in the menus and footers (static pages)
n = 0
for f in sorted(glob.glob(R + '/*.html') + glob.glob(R + '/en/*.html') + glob.glob(R + '/ja/*.html')):
    lg = 'en' if '/en/' in f else 'ja' if '/ja/' in f else 'ko'
    if f.endswith('/index.html') or f.endswith('google1d095797826fff9a.html'): continue
    s = open(f, encoding='utf-8').read(); o = s
    me = f.endswith('/terms.html')
    def add(m):
        return m.group(0) + f'<a href="terms.html"{" class=\"on\"" if me else ""}>{T[lg]["title"]}</a>'
    if 'href="terms.html">' + T[lg]['title'] not in s and 'href="terms.html" class="on">' not in s:
        s = re.sub(r'<a href="privacy\.html"( class="on")?>[^<]*</a>', add, s)
    if s != o: open(f, 'w', encoding='utf-8').write(s); n += 1
print('pages linked', n)
