R='/home/user/aquaplanner/'; s=open(R+'index.html',encoding='utf-8').read()
a="        document.addEventListener('visibilitychange', () => { if (document.hidden) autoSaveTick(); });\n"
assert s.count(a)==1
b=a+"""        // a new release went live while this page stayed open: say so and offer a reload (never reload by itself)
        (function () {
          let last = 0, shown = false;
          const show = (v) => {
            if (shown || !v || v === window.APP_VERSION) return; shown = true;
            const bar = document.createElement('div'); bar.id = 'updateBar'; bar.setAttribute('role', 'status');
            bar.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9000;display:flex;align-items:center;gap:10px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:10px 12px;border-radius:14px;background:#0f172a;color:#f8fafc;font-size:14px;line-height:1.35;box-shadow:0 8px 24px rgba(0,0,0,.35)';
            const t = document.createElement('span'); t.textContent = L('🔄 새 버전이 나왔어요. 새로고침하면 적용돼요 (지금 수조는 자동 저장돼 있어요).', '🔄 A new version is out. Reload to get it (your tank is auto-saved).', '🔄 新しいバージョンが出ました。再読み込みで反映されます（水槽は自動保存済みです）。');
            const go = document.createElement('button'); go.type = 'button'; go.id = 'updateReload'; go.textContent = L('새로고침', 'Reload', '再読み込み');
            go.style.cssText = 'flex:none;border:0;border-radius:10px;padding:8px 12px;background:#22c55e;color:#052e16;font-weight:700;font-size:14px;cursor:pointer';
            go.addEventListener('click', () => { try { autoSaveTick(); } catch (_) {} location.reload(); });
            const x = document.createElement('button'); x.type = 'button'; x.id = 'updateLater'; x.textContent = '✕'; x.setAttribute('aria-label', L('나중에', 'Later', 'あとで'));
            x.style.cssText = 'flex:none;border:0;background:transparent;color:#cbd5e1;font-size:16px;cursor:pointer;padding:6px';
            x.addEventListener('click', () => bar.remove());
            bar.append(t, go, x); document.body.appendChild(bar);
          };
          const check = () => {
            if (shown || !/^https?:$/.test(location.protocol) || Date.now() - last < 120000) return; last = Date.now();
            fetch('/version.json?t=' + last, { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { if (j && typeof j.v === 'string') show(j.v); }).catch(() => {});
          };
          window.__updShow = show;
          setInterval(check, 600000);
          document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
          setTimeout(check, 30000);
        })();
"""
s=s.replace(a,b); open(R+'index.html','w',encoding='utf-8').write(s)
S='__TESTDIR__/'
p=open(S+'bump.py').read(); assert 'version.json' not in p
p=p.replace("print('ok')\n","open('version.json','w').write(json.dumps({'v': f'2026.12.02-{n}'}) + '\\n')\nprint('ok')\n",1); open(S+'bump.py','w').write(p); print('ok')
