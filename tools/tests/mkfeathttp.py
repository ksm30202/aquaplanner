# feathttp.js = feattest.js served over http from inside the test. Opened as a file, headless Chromium sometimes drops the
# saved tank on reload (7 of 25 runs; over http 0 of 26), so the save-and-reload check is only meaningful over http.
s=open('feattest.js').read()
a="'file://'+out+'/site3/index.html?lang=ko'"; assert s.count(a)==1
s=s.replace(a,"(global.__BASE+'/?lang=ko')")
pre="""const __http=require('http'),__fs=require('fs');const __srv=__http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(q.url.startsWith('/blank')?'<!doctype html><title>blank</title>':__fs.readFileSync(process.argv[2]+'/site3/index.html'));}).listen(0);global.__BASE='http://127.0.0.1:'+__srv.address().port;process.env.LSBLANK=global.__BASE+'/blank';
"""
a="if(m.type()==='error')errs.push(m.text())"; assert a in s
s=s.replace(a,"if(m.type()==='error'&&!/ERR_TUNNEL|ERR_NAME|ERR_CONNECTION|ERR_INTERNET/.test(m.text()))errs.push(m.text())")   # outside resources are not reachable from here
assert "await b.close()" in s
open('feathttp.js','w').write(pre+s.replace("await b.close()","await b.close();__srv.close()"))
