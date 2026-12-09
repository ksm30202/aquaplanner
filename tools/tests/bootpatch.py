s = open('index.html').read()
boot = '''<body>
  <!-- Boot cover: until the app has drawn its first frame, keep the page hidden (layout kept, so nothing moves when it shows) -->
  <style>
    html.sj-boot .top-header-shell, html.sj-boot .app-split, html.sj-boot .app-footer { visibility: hidden; }
    html.sj-boot body::before { content: ''; position: fixed; left: 50%; top: 42%; width: 34px; height: 34px; margin: -17px 0 0 -17px; border-radius: 50%; border: 3px solid rgba(56, 189, 248, 0.22); border-top-color: #38bdf8; animation: sjBootSpin 0.9s linear infinite; z-index: 5; }
    @keyframes sjBootSpin { to { transform: rotate(360deg); } }
    @media (prefers-reduced-motion: reduce) { html.sj-boot body::before { animation-duration: 2.4s; } }
  </style>
  <script>
    (function () {
      var d = document.documentElement; d.classList.add('sj-boot');
      var show = function () { if (!d.classList.contains('sj-boot')) return; d.classList.remove('sj-boot'); try { window.dispatchEvent(new Event('sj-ready')); } catch (e) {} };
      window.__sjReveal = show;
      window.addEventListener('load', function () { setTimeout(show, 4000); });   // if start-up fails, never leave the page hidden
      setTimeout(show, 20000);
    })();
  </script>'''
assert s.count('<body>') == 1
s = s.replace('<body>', boot, 1)
old = "      setTimeout(end, reduce ? 1400 : 4200);\n"
assert s.count(old) == 1
s = s.replace(old, '''      // end after the animation AND once the app is ready underneath, so a slow connection never shows a half-built page
      var minDone = false, ready = !document.documentElement.classList.contains('sj-boot');
      var check = function () { if (minDone && ready) end(); };
      setTimeout(function () { minDone = true; check(); }, reduce ? 1400 : 4200);
      window.addEventListener('sj-ready', function () { ready = true; check(); });
      setTimeout(end, 15000);
''')
old = "        requestAnimationFrame(mainLoop);\n      });\n    })();\n  </script>\n</body>"
assert s.count(old) == 1
s = s.replace(old, "        requestAnimationFrame(mainLoop);\n        requestAnimationFrame(() => window.__sjReveal?.());   // after the first tank frame is drawn\n      });\n    })();\n  </script>\n</body>")
open('index.html', 'w').write(s)
print('ok')
