// the converter itself: what it adds, and what it must leave alone
const fs = require('fs'); global.window = {}; global.document = { documentElement: { lang: 'en' }, body: null, addEventListener() {} };
eval(fs.readFileSync(process.argv[2] + '/units.js', 'utf8')); const cv = window.sjUnits.convert; const R = [];
const eq = (a, b) => R.push(`${cv(a) === b ? 'PASS' : 'FAIL'} ${a}  →  ${cv(a)}${cv(a) === b ? '' : '   (want ' + b + ')'}`);
eq('25°C', '25°C (77°F)'); eq('22~27°C', '22~27°C (72–81°F)'); eq('10–21°C', '10–21°C (50–70°F)'); eq('Room 18°C → water about 25°C', 'Room 18°C (64°F) → water about 25°C (77°F)');
eq('a room 3°C colder keeps', 'a room 3°C (5.4°F) colder keeps'); eq('lower it by 1–2°C', 'lower it by 1–2°C (1.8–3.6°F)'); eq('within 2°C of the tank', 'within 2°C (3.6°F) of the tank');
eq('60 × 30 × 36 cm', '60 × 30 × 36 cm (24 × 12 × 14 in)'); eq('60×30×36cm', '60×30×36cm (24 × 12 × 14 in)'); eq('~9cm', '~9cm (3.5 in)'); eq('3~5cm deep', '3~5cm (1.2–2 in) deep'); eq('60cm tank', '60cm (24 in) tank');
eq('57L', '57L (15 gal)'); eq('net 49.9L', 'net 49.9L (13 gal)'); eq('600 L/h', '600 L/h (159 GPH)'); eq('1,200L/h · 5x/h', '1,200L/h (317 GPH) · 5x/h'); eq('about 9 kg of soil', 'about 9 kg (20 lb) of soil'); eq('9 liters', '9 liters (2.4 gal)');
eq('8.3 mg/L', '8.3 mg/L'); eq('pH 6.5~7.5', 'pH 6.5~7.5'); eq('45.8kWh/mo', '45.8kWh/mo'); eq('100W', '100W'); eq('25°C (77°F)', '25°C (77°F)'); eq('size L', 'size L'); eq('60 × 30 × 36 cm (24 × 12 × 14 in)', '60 × 30 × 36 cm (24 × 12 × 14 in)'); eq('Day 3 · 13:37', 'Day 3 · 13:37');
console.log(R.join('\n'));
