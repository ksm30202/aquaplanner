const http=require('http'),fs=require('fs'),path=require('path'),zlib=require('zlib');const R=process.argv[2],P=+process.argv[3];
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.json':'application/json','.xml':'application/xml','.txt':'text/plain'};
http.createServer((q,s)=>{let u=decodeURIComponent(q.url.split('?')[0]);let f=path.join(R,u);if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f)){s.writeHead(404);return s.end();}
const ext=path.extname(f),b=fs.readFileSync(f),h={'Content-Type':T[ext]||'application/octet-stream','Cache-Control':'max-age=600'};
if(/html|js|css|svg|json|xml|txt/.test(ext)&&/gzip/.test(q.headers['accept-encoding']||'')){h['Content-Encoding']='gzip';s.writeHead(200,h);return s.end(zlib.gzipSync(b));}s.writeHead(200,h);s.end(b);}).listen(P);
