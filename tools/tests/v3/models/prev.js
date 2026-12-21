const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const S = process.env.S, files = fs.readdirSync(S + '/phout').filter(f => f.endsWith('.s.glb'));
(async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1200, height: 600 } }); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log(m.text()));
  await p.route('http://x.test/**', r => { const u = new URL(r.request().url()).pathname; let f;
    if (u.startsWith('/m/')) f = S + '/phout/' + u.slice(3); else if (u.startsWith('/three/')) f = __dirname + '/node_modules/three/' + u.slice(7); else return r.fulfill({ body: '<html><body style="margin:0"></body></html>', contentType: 'text/html' });
    r.fulfill({ body: fs.readFileSync(f), contentType: f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); });
  await p.goto('http://x.test/');
  await p.addScriptTag({ type: 'importmap', content: JSON.stringify({ imports: { three: '/three/build/three.module.js', 'three/addons/': '/three/examples/jsm/' } }) });
  await p.addScriptTag({ type: 'module', content: `
    import * as THREE from 'three'; import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
    const files = ${JSON.stringify(files)}; const r = new THREE.WebGLRenderer({ antialias: true }); r.setSize(1200, 600); document.body.appendChild(r.domElement);
    const sc = new THREE.Scene(); sc.background = new THREE.Color(0x1d3a4a); sc.add(new THREE.AmbientLight(0xffffff, 1.6)); const dl = new THREE.DirectionalLight(0xffffff, 2.2); dl.position.set(2, 4, 3); sc.add(dl);
    const cam = new THREE.PerspectiveCamera(30, 2, 0.1, 100); cam.position.set(0, 2.2, 14); cam.lookAt(0, 0.6, 0);
    const ld = new GLTFLoader(); let i = 0;
    for (const f of files) { const g = await ld.loadAsync('/m/' + f); const o = g.scene; const bb = new THREE.Box3().setFromObject(o), sz = bb.getSize(new THREE.Vector3()), s = 1.9 / Math.max(sz.x, sz.y, sz.z);
      o.scale.setScalar(s); const c = bb.getCenter(new THREE.Vector3()); o.position.set(-6.3 + (i % 4) * 4.2 - c.x * s, (i < 4 ? 2.3 : -0.4) - bb.min.y * s, -c.z * s); sc.add(o);
      let tri = 0; o.traverse(m => { if (m.isMesh) tri += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; });
      console.log(i, f, Math.round(tri), 'tris', sz.toArray().map(v => v.toFixed(2)).join('x')); i++; }
    r.render(sc, cam); window.done = true;` });
  await p.waitForFunction(() => window.done, null, { timeout: 60000 }); await p.screenshot({ path: S + '/phout/prev.png' }); await b.close(); })();
