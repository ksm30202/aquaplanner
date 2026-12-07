P='/home/user/aquaplanner/index.html'; s=open(P,encoding='utf-8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
# penguin tetra: the black line runs along the body and on down the lower lobe of the tail
rep("""            ctx.beginPath(); ctx.moveTo(0.1 * L, 0); ctx.lineTo(pX, 0); ctx.lineTo(pX - 0.2 * L, D * 0.45); ctx.stroke(); ctx.restore();""",
    """            ctx.beginPath(); ctx.moveTo(0.1 * L, -D * 0.02); ctx.lineTo(pX - 0.04 * L, pd * 0.06); ctx.stroke(); ctx.restore();""")
rep("""        if (pattern === 'rummy') {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';""", """        if (pattern === 'hockey') {   // penguin tetra: the body line carries on down the lower lobe, widening toward its tip
          ctx.fillStyle = 'rgba(10, 10, 15, 0.92)';
          ctx.beginPath(); ctx.moveTo(TL * 0.1, -D * 0.02); ctx.lineTo(TL * 0.1, D * 0.14); ctx.lineTo(-TL * 1.02, H * 0.56); ctx.lineTo(-TL * 1.02, H * 0.2); ctx.closePath(); ctx.fill();
        }
        if (pattern === 'rummy') {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';""")
open(P,'w',encoding='utf-8').write(s); print('ok')
