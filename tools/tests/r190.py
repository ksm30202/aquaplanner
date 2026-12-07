# r190: tropical fish checked against reference photos — clear fins for the neon group, body colours, chili rasbora stripe, white fin margins
import re
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a))
    s = s.replace(a, b)
def trait(i, add):
    global s
    m = re.search(r"\n        %s:\s+\{ " % i, s)
    if m: s = s[:m.end()] + add + ', ' + s[m.end():]
    else:
        a = "        tr_neon:               { "; assert s.count(a) == 1
        s = s.replace(a, "        %s: { %s },\n" % (i, add) + a)
def col(i, c=None, f=None):
    global s
    m = re.search(r"\{ id: '%s',.*?color: '(#[0-9a-f]+)', finColor: '(#[0-9a-f]+)'" % i, s); assert m, i
    row = m.group(0)
    new = row.replace("color: '%s', finColor: '%s'" % (m.group(1), m.group(2)), "color: '%s', finColor: '%s'" % (c or m.group(1), f or m.group(2)))
    s = s.replace(row, new)
rep("const finStyle = (a = 0.78, c = fin) => mixColor(c, body, 0.12, a);", "const finStyle = (a = 0.78, c = fin) => tr.clearFins ? mixColor('#e2e8f0', body, 0.12, a * 0.45) : mixColor(c, body, 0.12, a);   // clearFins: glassy, colourless fins (neon tetras and their kin)")
for i in ['tr_neon', 'tr_cardinal', 'tr_green_neon', 'tr_rummynose', 'tr_glowlight', 'tr_black_neon']: trait(i, 'clearFins: true')
col('tr_neon', '#8fb7c9'); col('tr_cardinal', '#7fb0cc'); col('tr_green_neon', '#7fb3a6')
col('tr_cory_sterbai', '#5b5148'); col('tr_cory_peppered', '#a39b84', '#d6d3c4'); col('tr_cory_panda', '#f3e9dc')
col('tr_hillstream', '#3f3a34', '#a8a29e'); col('tr_angelfish', None, '#cbd5e1'); col('tr_betta_albimarginata', None, '#3b1d0f')
rep("fins: { dorsal: '#94a3b8', tail: '#94a3b8', anal: '#94a3b8', pec: '#f97316' }", "fins: { dorsal: '#8a7f73', tail: '#8a7f73', anal: '#8a7f73', pec: '#f97316' }")
trait('tr_betta_albimarginata', "tailEdge: '#f8fafc', dorsalEdge: '#f8fafc', analEdge: '#f8fafc'")
rep("""            ctx.beginPath(); ctx.ellipse(0.0, 0, 0.08 * L, D * 0.18, 0, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(69, 10, 10, 0.85)'; ctx.fill();
            break;""", """            rect(0.3 * L, pX, -D * 0.2, -D * 0.06, 'rgba(252, 165, 165, 0.9)');   // bright red line over a dark one, from the gill to the tail
            rect(0.3 * L, pX, -D * 0.06, D * 0.12, 'rgba(48, 12, 12, 0.85)');
            break;""")
a = "            ctx.fillStyle = 'rgba(248, 250, 252, 0.7)';"
assert s.count(a) == 1
s = s.replace(a, "            ctx.fillStyle = sp.id === 'tr_hillstream' ? 'rgba(253, 224, 130, 0.85)' : 'rgba(248, 250, 252, 0.7)';   // hillstream loach: yellow dots on a dark body")
open(R + 'index.html', 'w', encoding='utf-8').write(s); print('ok')
