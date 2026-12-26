import json,sys,glob
S=sys.argv[1]; tag=sys.argv[2]
gt=json.load(open(S+'/evalph/gt.json')); rows={}
for f in glob.glob(S+'/evalph/%s_*.json'%tag):
    for r in json.load(open(f)): rows[r['f']]=r
def iou(a,b):
    ix=max(0,min(a[2],b[2])-max(a[0],b[0])); iy=max(0,min(a[3],b[3])-max(a[1],b[1])); i=ix*iy
    u=(a[2]-a[0])*(a[3]-a[1])+(b[2]-b[0])*(b[3]-b[1])-i; return i/u if u>0 else 0
good=fail=wrong=0; lst=[]
for f,g in sorted(gt.items()):
    r=rows.get(f)
    if not r or not r.get('ok') or not r.get('bb'): fail+=1; lst.append((f,'FAIL')); continue
    b=r['bb']; v=iou(g,[b['x0'],b['y0'],b['x1'],b['y1']])
    if v>=0.5: good+=1; lst.append((f,'ok %.2f'%v))
    else: wrong+=1; lst.append((f,'WRONG %.2f'%v))
n=len(gt); print(tag,'of',n,': right place',good,'(%d%%)'%(100*good/n),'| wrong place',wrong,'| gave up',fail)
allr=list(rows.values()); ok=[r for r in allr if r.get('ok')]
print(' all photos',len(allr),'analysed',len(ok))
if len(sys.argv)>3: print('\n'.join('%s %s'%x for x in lst))
