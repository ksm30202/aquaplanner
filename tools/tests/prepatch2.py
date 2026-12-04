import sys
p='/home/user/aquaplanner/index.html';s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    if s.count(a)!=1: sys.exit(f'{s.count(a)}: {a[:70]}')
    s=s.replace(a,b)
# betta: after three months the crypts covered the breeding cave again -> cave to the open left side, the slow anubias beside the crypts
rep("hard: [['dw_root', 'M', 0.382], ['dc_pleco_cave', 'M', 0.67]],\n          plants: [['pl_anubias', 'M', 0.18],","hard: [['dw_root', 'M', 0.382], ['dc_pleco_cave', 'M', 0.15]],\n          plants: [['pl_anubias', 'M', 0.7],")
# angel: the tiger lotus swallowed the branch wood as it grew -> branch out to the left in front of the vallisneria, lotus in the open
rep("hard: [['dw_root', 'L', 0.618], ['dw_branch', 'M', 0.3]],","hard: [['dw_root', 'L', 0.618], ['dw_branch', 'M', 0.13]],")
rep("['pl_tiger_lotus', 'M', 0.17], ['pl_crypto', 'M', 0.34, 0.52],","['pl_tiger_lotus', 'S', 0.33], ['pl_crypto', 'M', 0.42, 0.54],")
# discus: the small anubias ended up under the grown sword
rep("['pl_echinodorus_ozelot', 'M', 0.24], ['pl_anubias', 'M', 0.38],","['pl_echinodorus_ozelot', 'M', 0.2], ['pl_anubias', 'M', 0.41],")
open(p,'w',encoding='utf-8').write(s); print('ok')
