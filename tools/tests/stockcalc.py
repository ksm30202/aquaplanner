import re
s=open('/home/user/aquaplanner/index.html',encoding='utf-8').read()
sp={m.group(1):(float(m.group(2)),float(m.group(3))) for m in re.finditer(r"\{ id: '(\w+)', cat: '\w+', shape: '\w+', name: \{[^}]*\}, sizeCm: ([\d.]+), bioLoad: ([\d.]+)",s)}
def cap(n): return n*0.38*max(0.55,min(1,0.55+n/90))+n*0.3
def capw(n): return n*0.38*max(0.55,min(1,0.55+n/90))
ids=['tr_neon','tr_cardinal','tr_guppy','tr_betta','tr_cory_panda','tr_angelfish','tr_discus','tr_oscar','tr_goldfish','tr_ranchu','sh_cherry','tr_ancistrus','tr_tiger_barb','tr_zebra_danio','kr_bitterling','kr_pale_chub','tr_pea_puffer','tr_clown_loach','tr_dwarf_gourami','tr_ramirezi']
print('id size load |', ' '.join(f'{n}L' for n in [20,35,55,100,160,240]))
for i in ids:
    if i not in sp: print(i,'missing'); continue
    z,b=sp[i]; print(f'{i:18s}{z:5.1f}{b:5.1f} |',' '.join(f'{cap(n)/b:5.1f}/{capw(n)/b:4.1f}' for n in [20,35,55,100,160,240]))
