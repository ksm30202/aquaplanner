import sys
p=sys.argv[1];s=open(p).read()
s=s.replace("window.__H=HABIT_BY_SHAPE;","window.__H=HABIT_BY_SHAPE; window.__dhi=drawHardscapeIllustration; window.__dpi=drawPlantIllustration;",1)
open(p,'w').write(s)
