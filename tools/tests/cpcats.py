# category keys the shopping list uses for Coupang Partners links, with the Coupang search words for each
import csv, sys, urllib.parse
CATS = [
 ('tank','수조','어항 수조'),
 ('substrate','바닥재(소일·모래·자갈)','어항 바닥재'),
 ('filter_canister','외부여과기','어항 외부여과기'),
 ('filter_hob','걸이식 여과기','어항 걸이식 여과기'),
 ('filter_internal','내부 여과기','어항 내부여과기'),
 ('filter_overhead','상면 여과기','어항 상면여과기'),
 ('filter_sponge','스펀지 여과기','어항 스펀지여과기'),
 ('filter_sump','섬프 여과','어항 섬프'),
 ('heater','히터','어항 히터'),
 ('chiller','냉각팬·칠러','어항 냉각팬'),
 ('light','조명','어항 LED 조명'),
 ('co2','CO₂ 장비','어항 CO2 솔레노이드'),
 ('air','에어펌프','어항 에어펌프'),
 ('bask','거북 일광욕 램프','거북이 일광욕 램프'),
 ('wave','수류 펌프','어항 수류펌프'),
 ('hs_wood','유목','어항 유목'),
 ('hs_stone','수석·돌','어항 수석'),
 ('hs_bio','알몬드 잎·보타니컬','어항 알몬드잎'),
 ('hs_decor','은신처·장식','어항 은신처'),
 ('hs_turtle','거북 육지·섬','거북이 육지'),
 ('plant','수초','어항 수초'),
]
w = csv.writer(open(sys.argv[1], 'w', encoding='utf-8-sig', newline=''))
w.writerow(['키(바꾸지 마세요)', '품목', '쿠팡 검색어', '쿠팡 검색 주소(파트너스 링크 생성에 붙여 넣기)', '파트너스 링크(https://link.coupang.com/a/…)'])
for k, d, q in CATS: w.writerow([k, d, q, 'https://www.coupang.com/np/search?q=' + urllib.parse.quote(q), ''])
print(len(CATS))
