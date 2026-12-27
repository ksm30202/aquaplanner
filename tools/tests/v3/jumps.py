import sys,math
last={};n=0;back={}
for l in open(sys.argv[1]):
    a=l.split()
    if ' yaw ' not in l or 'nx' not in a: continue
    k=a[0]; x,y,z,yaw=map(float,(a[2],a[3],a[4],a[6])); p=last.get(k); last[k]=(x,y,z,l.strip())
    if not p: continue
    dx,dy,dz=x-p[0],y-p[1],z-p[2]; d=math.sqrt(dx*dx+dy*dy+dz*dz)
    if d>float(sys.argv[2]) and n<14: n+=1; print(p[3],'\n  ->',l.strip())
    hs=math.hypot(dx,dz)
    if hs>float(sys.argv[3]) and (dx*math.cos(yaw)-dz*math.sin(yaw))<-0.5*hs: m=a[a.index('ny')+2]+'/'+a[a.index('ny')+3]; back[m]=back.get(m,0)+1; back.setdefault('ex_'+m,l.strip())
print(back)
