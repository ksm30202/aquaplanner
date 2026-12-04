import sys
p='/home/user/aquaplanner/index.html';s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    if s.count(a)!=1: sys.exit(f'{s.count(a)}: {a[:70]}')
    s=s.replace(a,b)
# starter: the marimo sat under the fern; stones were buried under two tied plants
rep("hard: [['st_river', 'M', 0.618], ['st_river', 'S', 0.71], ['dc_moss_ball', 'S', 0.52]],\n          plants: [['pl_hornwort', 'M', 0.06], ['pl_javafern', 'M', 0.56], ['pl_anubias', 'M', 0.68],",
    "hard: [['st_river', 'M', 0.618], ['st_river', 'S', 0.73], ['dc_moss_ball', 'S', 0.4]],\n          plants: [['pl_hornwort', 'M', 0.06], ['pl_javafern', 'M', 0.6], ['pl_anubias', 'M', 0.75],")
# beginner: crypt hid the trunk and a stone; dwarf sag grew through the other stone
rep("plants: [['pl_crypto', 'M', 0.27], ['pl_anubias_barteri', 'M', 0.4], ['pl_dwarf_sag', 'S', 0.54, 0.8],","plants: [['pl_crypto', 'M', 0.21], ['pl_anubias_barteri', 'M', 0.4], ['pl_dwarf_sag', 'S', 0.56, 0.8],")
# betta: the breeding cave was hidden behind the crypts
rep("hard: [['dw_root', 'M', 0.382], ['dc_pleco_cave', 'M', 0.68]],","hard: [['dw_root', 'M', 0.382], ['dc_pleco_cave', 'M', 0.67]],")
rep("['pl_crypto', 'M', 0.78, 0.86], ['pl_water_sprite', 'M', 0.95], ['pl_frogbit', 'S', 0.4]","['pl_crypto', 'M', 0.82, 0.9], ['pl_water_sprite', 'M', 0.95], ['pl_frogbit', 'S', 0.4]")
# angel: tiger lotus grew through the branch wood
rep("['pl_sword', 'L', 0.4], ['pl_tiger_lotus', 'M', 0.22], ['pl_crypto', 'M', 0.3, 0.5],","['pl_sword', 'L', 0.4], ['pl_tiger_lotus', 'M', 0.17], ['pl_crypto', 'M', 0.34, 0.52],")
rep("hard: [['dw_root', 'L', 0.618], ['dw_branch', 'M', 0.29]],","hard: [['dw_root', 'L', 0.618], ['dw_branch', 'M', 0.3]],")
# apisto: the cave was hidden behind the row of small crypts
rep("['pl_crypto_parva', 'S', 0.44, 0.62], ['pl_bolbitis', 'M', 0.88], ['pl_frogbit', 'S', 0.3], ['pl_salvinia', 'S', 0.5]],","['pl_crypto_parva', 'S', 0.28, 0.44], ['pl_bolbitis', 'M', 0.88], ['pl_frogbit', 'S', 0.3], ['pl_salvinia', 'S', 0.5]],")
open(p,'w',encoding='utf-8').write(s)
print('ok')
