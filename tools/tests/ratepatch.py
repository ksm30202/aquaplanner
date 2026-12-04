import sys
p = '/home/user/aquaplanner/index.html'
s = open(p, encoding='utf-8').read()


def rep(a, b, n=1):
    global s
    if s.count(a) != n:
        sys.exit(f'{s.count(a)} != {n}: {a[:60]}')
    s = s.replace(a, b)


rep("      const HEATER_SIZES = [", """      // electricity price and currency follow the language: Korea 155 KRW, US average about $0.17, Japan's 31 yen guideline — all per kWh
      const POWER_RATE = { ko: 155, en: 0.17, ja: 31 };
      function powerRate() { return POWER_RATE[state.lang] || POWER_RATE.ko; }
      function money(n) { return state.lang === 'en' ? `$${n.toFixed(2)}` : `${Math.round(n).toLocaleString()}${state.lang === 'ja' ? '円' : '원'}`; }
      function monthlyCostText() { return money((state.computed.monthlyCostWon || 0) / POWER_RATE.ko * powerRate()); }
      function rateNote() { return L(`1kWh당 ${POWER_RATE.ko}원 기준 추정치예요 (누진제·기본요금 제외).`, `Estimate at $${POWER_RATE.en}/kWh, about the US average — check your own bill for your rate.`, `1kWh=${POWER_RATE.ja}円換算の目安です（基本料金・燃料費調整などを除く）。`); }
      const ROOM_CHIPS = { ko: [18, 22, 28], en: [20, 22, 26], ja: [16, 22, 28] };   // typical winter / spring-autumn / summer rooms
      const HEATER_SIZES = [""")
rep("const h = getHeater(), hc = heatCalc(h), RATE = 155;\n        const won = (n) => `${Math.round(n).toLocaleString()}${L('원', ' KRW', 'ウォン')}`;",
    "const h = getHeater(), hc = heatCalc(h), RATE = powerRate(), won = money;")
rep("""        document.getElementById('kpiPower').textContent = isEn
          ? `${c.totalWatts}W · ₩${c.monthlyCostWon.toLocaleString()}`
          : (isJa ? `${c.totalWatts}W · ${c.monthlyCostWon.toLocaleString()}ウォン` : `${c.totalWatts}W · ${c.monthlyCostWon.toLocaleString()}원`);""",
    "        document.getElementById('kpiPower').textContent = `${c.totalWatts}W · ${monthlyCostText()}`;")
rep("        const RATE = 155;\n        const won = (n) => `${Math.round(n).toLocaleString()}${L('원', ' KRW', 'ウォン')}`;",
    "        const RATE = powerRate(), won = money;")
rep("        const won = (n) => `${Math.round(n).toLocaleString()}${L('원', ' KRW', 'ウォン')}`;", "        const won = money;")
rep("        const RATE = 155;\n", "        const RATE = powerRate();\n")
rep("${won(c.monthlyCostWon)}", "${monthlyCostText()}", 2)
rep("${L(`1kWh당 ${RATE}원 기준 추정치예요 (누진제·기본요금 제외).`, `Estimate at ${RATE} KRW/kWh (excl. tiers & base fee).`, `1kWh=${RATE}ウォン換算の目安です（累進・基本料金除く）。`)}", "${rateNote()}")
rep("${L(`1kWh당 ${RATE}원 기준 추정치 (누진제·기본요금 제외)`, `Estimate at ${RATE} KRW/kWh (excl. tiers & base fee)`, `1kWh=${RATE}ウォン換算の目安（累進・基本料金除く）`)}", "${rateNote()}")
rep("${[[18, L('겨울', 'Winter', '冬')], [22, L('봄·가을', 'Spring/autumn', '春・秋')], [28, L('여름', 'Summer', '夏')]].map(([v, n]) => `<button type=\"button\" class=\"room-chip ${roomTempC() === v ? 'active' : ''}\" data-room-temp=\"${v}\">${n} ${v}°C</button>`).join('')}",
    "${(ROOM_CHIPS[state.lang] || ROOM_CHIPS.ko).map((v, i) => `<button type=\"button\" class=\"room-chip ${roomTempC() === v ? 'active' : ''}\" data-room-temp=\"${v}\">${[L('겨울', 'Winter', '冬'), L('봄·가을', 'Spring/autumn', '春・秋'), L('여름', 'Summer', '夏')][i]} ${v}°C${state.lang === 'en' ? ` (${Math.round(v * 9 / 5 + 32)}°F)` : ''}</button>`).join('')}")
open(p, 'w', encoding='utf-8').write(s)
print('ok')
