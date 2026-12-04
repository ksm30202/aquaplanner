import sys
p='/home/user/aquaplanner/index.html';s=open(p,encoding='utf-8').read()
def rep(a,b):
    global s
    if s.count(a)!=1: sys.exit(f'{s.count(a)}: {a[:70]}')
    s=s.replace(a,b)
rep("          if (window.__dbgAttach && rested) {","          if (item.uid === state.draggingUid && ATTACHED_PLANTS.has(def.id) && def.zone !== 'fl') state._dragTie = { uid: item.uid, tied: !!rested };   // shown beside the plant while it is dragged\n          if (window.__dbgAttach && rested) {")
rep("""          ctx.fillText(txt, p.x + 16 / z, p.y + 4 / z);
          ctx.restore();
        }
      }
""","""          ctx.fillText(txt, p.x + 16 / z, p.y + 4 / z);
          ctx.restore();
        }
        // a rhizome plant being dragged: say whether letting go here ties it onto the stone / wood or leaves it on the floor
        const dt = state._dragTie;
        if (dt && dt.uid === b.uid && state.draggingUid === b.uid && !state.rotatingUid) {
          ctx.save();
          ctx.font = `800 ${11 / z}px system-ui, sans-serif`;
          const txt = dt.tied ? L('🪢 여기에 활착', '🪢 Ties on here', '🪢 ここに活着') : L('바닥 · 돌·유목 위로 끌면 활착', 'On the floor · drag onto stone or wood to tie', '底床 · 石や流木の上へドラッグで活着');
          const tw = ctx.measureText(txt).width, bw = tw + 12 / z, bh = 18 / z;
          const T = get2DTankBounds({ width: ctx.canvas.offsetWidth, height: ctx.canvas.offsetHeight });
          const lx = Math.max(T.x + 2 / z, Math.min(T.x + T.w - bw - 2 / z, b.baseX - bw / 2)), ly = Math.max(T.y + 2 / z, b.y - bh - 34 / z);
          ctx.fillStyle = dt.tied ? 'rgba(6, 78, 59, 0.94)' : 'rgba(4, 10, 22, 0.9)';
          ctx.beginPath(); ctx.roundRect(lx, ly, bw, bh, 5 / z); ctx.fill();
          ctx.strokeStyle = dt.tied ? '#34d399' : 'rgba(148, 163, 184, 0.7)'; ctx.lineWidth = 1 / z; ctx.stroke();
          ctx.fillStyle = dt.tied ? '#a7f3d0' : '#cbd5e1';
          ctx.textBaseline = 'middle';
          ctx.fillText(txt, lx + 6 / z, ly + bh / 2 + 0.5 / z);
          if (dt.tied) { ctx.strokeStyle = '#34d399'; ctx.lineWidth = 2 / z; ctx.beginPath(); ctx.arc(b.baseX, b.baseY, 7 / z, 0, Math.PI * 2); ctx.stroke(); }
          ctx.restore();
        }
      }
""")
open(p,'w',encoding='utf-8').write(s); print('ok')
