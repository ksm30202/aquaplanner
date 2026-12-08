import sys
S=sys.argv[1]; p=S+'/findboxtest.js'; s=open(p,encoding='utf8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:70]; s=s.replace(a,b)
rep("with four corner handles around that point, wholly inside the photo', a.box && a.handles === 4 &&","with four corner handles and a turn handle around that point, wholly inside the photo', a.box && a.handles === 5 &&")
rep("a = await up(await make('tilt', { fish: [tl], bg: '#dfe6e2' })); a = await fit(0.2, 0.22, 0.8, 0.78);\n  ok('a tilted fish inside a roomy frame: the fish outline is measured (about 6), not the frame (about 1.4)',",
    "a = await up(await make('tilt', { fish: [tl], bg: '#dfe6e2' })); a = await gest(0.5, 0.5, 0.5, 0.5);\n  ok('a tilted fish: the touch puts a turned frame on it and the fish outline is measured (about 6), not the frame',")
rep("  a = await fit(0.18, 0.2, 0.82, 0.8);\n  ok('an answer the visitor chose is kept when the frame changes'",
    "  a = await gest(0.5, 0.5, 0.52, 0.51);\n  ok('an answer the visitor chose is kept when the frame changes'")
rep("  const bf = a.box; await p.evaluate(() => { document.getElementById('findImg').scrollIntoView",
    "  a = await up(await make('clutter', { clutter: true, fish: [fa] })); a = await gest(0.5, 0.52, 0.5, 0.52);\n  const bf = a.box; await p.evaluate(() => { document.getElementById('findImg').scrollIntoView")
open(p,'w',encoding='utf8').write(s)
p=S+'/findlayouttest.js'; s=open(p,encoding='utf8').read()
i=s.index("without a photo the shape groups and questions are shown as before, not folded"); print(s[s.rfind('\n',0,i)-400:s.find('\n',i)][:1500])
