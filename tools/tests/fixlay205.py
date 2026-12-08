import sys
p=sys.argv[1]+'/findlayouttest.js'; s=open(p,encoding='utf8').read()
a="ok('without a photo the shape groups and questions are shown as before, not folded', !a.more && a.groupsVis && a.chipsVis && a.cards === 0, JSON.stringify(a));"
assert s.count(a)==1
s=s.replace(a,"ok('without a photo the photo button leads and the shape groups and questions are folded under \"no photo?\"', a.more && a.open === false && /사진이 없나요/.test(a.sum) && a.cards === 0, JSON.stringify(a));")
open(p,'w',encoding='utf8').write(s)
