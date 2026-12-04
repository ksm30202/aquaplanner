import glob,re,os
os.chdir('/home/user/aquaplanner')
BOT='bot|crawl|spider|slurp|mediapartners|adsbot|google-|lighthouse|headless'
SNIP='''<script>
/* 언어 기본값: 저장된 선택 > 브라우저 언어(ko/ja/en, 그 외 en). 검색·광고 로봇은 제외 */
(function(){var K='aq_lang',page=(document.documentElement.lang||'ko').slice(0,2);
function get(){try{return localStorage.getItem(K)}catch(e){return null}}
function set(v){try{localStorage.setItem(K,v)}catch(e){}}
document.querySelectorAll('.langsw a[hreflang]').forEach(function(a){a.addEventListener('click',function(){set(a.getAttribute('hreflang'))})});
if(/BOT/i.test(navigator.userAgent||''))return;
var pref=get();if(!/^(ko|en|ja)$/.test(pref||'')){pref=null;var L=(navigator.languages&&navigator.languages.length)?navigator.languages:[navigator.language||''];
for(var i=0;i<L.length&&!pref;i++){var c=String(L[i]).toLowerCase().slice(0,2);if(c==='ko'||c==='en'||c==='ja')pref=c}pref=pref||'en'}
if(pref===page)return;var a=document.querySelector('.langsw a[hreflang="'+pref+'"]');if(!a)return;
var msg={ko:'이 페이지를 한국어로 보기',en:'View this page in English',ja:'このページを日本語で見る'}[pref];
var bar=document.createElement('div');bar.setAttribute('role','note');
bar.style.cssText='max-width:880px;margin:10px auto 0;padding:8px 12px;display:flex;align-items:center;gap:10px;border:1px solid rgba(125,211,252,.35);border-radius:12px;background:#0d1628;font-size:14px;box-sizing:border-box;width:calc(100% - 32px)';
var go=document.createElement('a');go.href=a.getAttribute('href');go.textContent='\\uD83C\\uDF10 '+msg+' \\u2192';go.style.cssText='flex:1;color:#7dd3fc;text-decoration:none;font-weight:700';
go.addEventListener('click',function(){set(pref)});
var x=document.createElement('button');x.type='button';x.setAttribute('aria-label','close');x.textContent='\\u00D7';
x.style.cssText='border:0;background:none;color:#94a3b8;font-size:20px;line-height:1;cursor:pointer;padding:0 4px';
x.addEventListener('click',function(){set(page);bar.remove()});
bar.appendChild(go);bar.appendChild(x);var h=document.querySelector('header.site');(h&&h.parentNode?h.parentNode.insertBefore(bar,h.nextSibling):document.body.prepend(bar));})();
</script>
'''.replace('BOT',BOT)
files=[f for f in glob.glob('*.html')+glob.glob('en/*.html')+glob.glob('ja/*.html') if os.path.basename(f) not in ('index.html','404.html') and not f.startswith('google')]
n=0
for f in files:
    s=open(f,encoding='utf-8').read()
    s=re.sub(r'<script>\n/\* 언어 기본값.*?</script>\n','',s,flags=re.S)
    if 'class="langsw"' not in s: print('no langsw',f); continue
    if f.startswith('en/'): s=s.replace(".ad-slot::before{content:'광고'",".ad-slot::before{content:'Ad'")
    if f.startswith('ja/'): s=s.replace(".ad-slot::before{content:'광고'",".ad-slot::before{content:'広告'")
    i=s.rfind('</body>'); s=s[:i]+SNIP+s[i:]; open(f,'w',encoding='utf-8').write(s); n+=1
print('pages',n,'of',len(files))

# index.html
p='index.html'; s=open(p,encoding='utf-8').read()
old="lang: (() => { try { const q = new URLSearchParams(location.search).get('lang'); return ['ko', 'en', 'ja'].includes(q) ? q : 'ko'; } catch (_) { return 'ko'; } })(),"
new=("lang: (() => { try {\n"
"          // 언어 기본값: ?lang= > 직접 고른 언어(aq_lang) > 브라우저 언어(ko/ja/en, 그 외 en). 검색·광고 로봇은 한국어\n"
"          const ok = (v) => ['ko', 'en', 'ja'].includes(v);\n"
"          const q = new URLSearchParams(location.search).get('lang'); if (ok(q)) return q;\n"
"          let p = null; try { p = localStorage.getItem('aq_lang'); } catch (_) {} if (ok(p)) return p;\n"
f"          if (/{BOT}/i.test(navigator.userAgent || '')) return 'ko';\n"
"          for (const l of (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''])) { const c = String(l).toLowerCase().slice(0, 2); if (ok(c)) return c; }\n"
"          return 'en';\n"
"        } catch (_) { return 'ko'; } })(),")
assert s.count(old)==1; s=s.replace(old,new)
old2="if (['ko', 'en', 'ja'].includes(urlLang)) delete data.lang;"
new2="let prefLang = null; try { prefLang = localStorage.getItem('aq_lang'); } catch (_) {}\n          if (['ko', 'en', 'ja'].includes(urlLang) || ['ko', 'en', 'ja'].includes(prefLang)) delete data.lang;"
assert s.count(old2)==1; s=s.replace(old2,new2)
old3="          state.lang = e.target.value;\n          recalcAndRenderAll(true);"
new3="          state.lang = e.target.value;\n          try { localStorage.setItem('aq_lang', state.lang); } catch (_) {}\n          recalcAndRenderAll(true);"
assert s.count(old3)==1; s=s.replace(old3,new3)
open(p,'w',encoding='utf-8').write(s); print('index ok')
