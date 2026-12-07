# r193b: a floating plant that drifted in does not steal the grab of what stands there; grabbing a drifted plant starts from where it is shown; gentler drift
R = '/home/user/aquaplanner/'
s = open(R + 'index.html', encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, (a[:80], s.count(a))
    s = s.replace(a, b)
rep("f = Math.min(0.5, Math.abs(fv) * 1.8);", "f = Math.min(0.35, Math.abs(fv) * 1.3);")
rep("""pivotX: px, pivotY, rot,
            label: `${loc(def.name)} · ${item.size""", """pivotX: px, pivotY, rot, drifted: def.zone === 'fl' && Math.abs(px - (tank.x + item.nx * tank.w)) > 0.2,
            label: `${loc(def.name)} · ${item.size""")
rep("""hits.push({ uid: bd.uid, area: bd.w * bd.h });
          });
          return hits.sort((a, b) => a.area - b.area).map(h => h.uid);""", """hits.push({ uid: bd.uid, area: bd.w * bd.h, dr: bd.drifted ? 1 : 0 });
          });
          return hits.sort((a, b) => (a.dr - b.dr) || (a.area - b.area)).map(h => h.uid);   // a floating plant the current carried here comes after what was placed here""")
rep("""            state.dragOffset = { dx: it.nx - pt.nx, dy: it.ny - pt.ny };
          }
        };""", """            if (it && state.plantItems.includes(it) && FLOAT_DRIFT.has(uid)) {
              // a floating plant the current has carried: pick it up from where it is shown
              const bd = (state._itemBounds || []).find(b => b.uid === uid), tk = get2DTankBounds({ width: canvas.offsetWidth, height: canvas.offsetHeight });
              if (bd) it.nx = Math.max(0.03, Math.min(0.97, (bd.baseX - tk.x) / tk.w));
              FLOAT_DRIFT.delete(uid);
            }
            state.dragOffset = { dx: it.nx - pt.nx, dy: it.ny - pt.ny };
          }
        };""")
open(R + 'index.html', 'w', encoding='utf-8').write(s)
print('ok')
