p='/home/user/aquaplanner/index.html'; s=open(p).read()
def rep(old,new,cnt=1):
    global s
    assert s.count(old)==cnt, (s.count(old), old[:90])
    s=s.replace(old,new)
rep("""      const CABLE_COLORS = { wave: '#22d3ee', filter: '#38bdf8', heater: '#f97316', chiller: '#60a5fa', light: '#facc15', co2: '#a78bfa', air: '#e2e8f0' };
      const cableColor = (d) => (d.ftype === 'sponge' ? '#2dd4bf' : (CABLE_COLORS[d.type] || '#94a3b8'));""",
"""      // one clearly different colour per kind of device (heat = red, light = yellow …); a second or third filter gets its own shade,
      // and every cable carries a small tag with the device's icon at both ends
      const CABLE_COLORS = { light: '#facc15', heater: '#ef4444', chiller: '#38bdf8', filter: '#2563eb', co2: '#a855f7', air: '#f8fafc', wave: '#14b8a6', bask: '#f472b6' };
      const FILTER_SHADES = ['#2563eb', '#4f46e5', '#0891b2'];
      const CABLE_ICONS = { light: '💡', heater: '🔥', chiller: '❄️', filter: '🌀', co2: '🌿', air: '🫧', wave: '🌊', bask: '☀️' };
      const cableColor = (d) => (d.ftype === 'sponge' ? '#22c55e' : (d.type === 'filter' ? FILTER_SHADES[(d.fi || 0) % FILTER_SHADES.length] : (CABLE_COLORS[d.type] || '#94a3b8')));
      const cableIcon = (d) => (d.ftype === 'sponge' ? '🧽' : (CABLE_ICONS[d.type] || '🔌'));""")
rep("""        state.selectedFilterIds.forEach(fid => {
          const f = FILTERS.find(x => x.id === fid);
          if (!f) return;
          list.push({ key: fid, type: 'filter', ftype: f.type,""","""        let fi = 0;
        state.selectedFilterIds.forEach(fid => {
          const f = FILTERS.find(x => x.id === fid);
          if (!f) return;
          list.push({ key: fid, type: 'filter', fi: f.type === 'sponge' ? 0 : fi++, ftype: f.type,""")
# tags: device end + plug end
rep("""          ctx.stroke();
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(sx - 3.5, stripY + 1, 7, 9);
          ctx.fillStyle = col;
          ctx.fillRect(sx - 3.5, stripY + 7, 7, 3);
          ctx.restore();
        });""","""          ctx.stroke();
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(sx - 3.5, stripY + 1, 7, 9);
          ctx.fillStyle = col;
          ctx.fillRect(sx - 3.5, stripY + 7, 7, 3);
          ctx.restore();
          tags.push({ x: src.x, y: src.y, col, icon: cableIcon(d) }, { x: sx, y: stripY + stripH + 9, col, icon: cableIcon(d), plug: true });
        });
        // cable tags: a coloured label with the device's icon where the cable meets the device and under its plug
        ctx.save();
        ctx.font = '8px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        tags.forEach(g => {
          const w = 13, h = 11, x = g.x - w / 2, y = g.plug ? g.y - h / 2 : g.y - h - 3;
          ctx.fillStyle = 'rgba(2, 6, 23, 0.85)'; ctx.beginPath(); ctx.roundRect(x - 1, y - 1, w + 2, h + 2, 3); ctx.fill();
          ctx.fillStyle = g.col; ctx.beginPath(); ctx.roundRect(x, y, w, h, 2.5); ctx.fill();
          ctx.fillStyle = '#0f172a'; ctx.fillText(g.icon, x + w / 2, y + h / 2 + 0.5);
        });
        ctx.restore();""")
rep("""        // ---- cables ----
        const rnd = (i, k) =>""","""        // ---- cables ----
        const tags = [];
        const rnd = (i, k) =>""")
open(p,'w').write(s); print('ok')
