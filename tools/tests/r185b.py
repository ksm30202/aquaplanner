R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
a = "L('🔄 새 버전이 나왔어요. 새로고침하면 적용돼요 (지금 수조는 자동 저장돼 있어요).', '🔄 A new version is out. Reload to get it (your tank is auto-saved).', '🔄 新しいバージョンが出ました。再読み込みで反映されます（水槽は自動保存済みです）。')"
assert s.count(a) == 1
s = s.replace(a, "L('🔄 새 버전이 나왔어요 (수조는 자동 저장돼 있어요)', '🔄 A new version is out (your tank is auto-saved)', '🔄 新しいバージョンが出ました（水槽は自動保存済み）')")
open(R + 'index.html', 'w', encoding='utf-8').write(s); print('ok')
