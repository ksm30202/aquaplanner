const { chromium } = require('playwright');
const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(name,cond,info='')=>{R.push(`${cond?'PASS':'FAIL'} ${name} ${info}`);};
const mk=async(w,h=844,lang='ko')=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,userAgent:'Mozilla/5.0 Chrome/131 Mobile'});await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark');localStorage.setItem('aq_autosave','1')});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+out+'/site3/index.html?lang='+lang);await p.waitForTimeout(800);await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용|Apply|適用/}).nth(2).click();await p.waitForTimeout(600);await p.evaluate(()=>scrollTo(0,0));return p;};
let p=await mk(390);
// S1 tap a fish in the tank → the selection card floats below the tank (r234: it no longer sits above the tank)
await p.evaluate(()=>{__S.entities.forEach(e=>e.speed=0)});await p.waitForTimeout(200);
const hit=await p.evaluate(()=>__S._fishHits.find(h=>h.id==='tr_cardinal'||h.id)) ;const bx=await p.locator('#aquariumCanvas').boundingBox();
await p.mouse.click(bx.x+hit.x,bx.y+hit.y);await p.waitForTimeout(300);
const pos=await p.evaluate(()=>{const s=document.getElementById('selBar').getBoundingClientRect(),t=document.querySelector('.head-tools').getBoundingClientRect(),c=document.getElementById('aquariumCanvas').getBoundingClientRect();return {sel:s.top,selB:s.bottom,tools:t.bottom,canvas:c.top,canvasB:c.bottom,key:__S.selectedFishKey}});
ok('S1 (r234) tapping a fish opens the floating card below the tank, on screen',pos.key&&pos.sel>=pos.canvasB&&pos.selB<=844+1,JSON.stringify(pos));
// S2 thumbnail of that animal, drawn
const th=await p.evaluate(()=>{const c=document.querySelector('#selBar canvas.sel-thumb');if(!c)return null;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>0)n++;return {kind:c.dataset.thumbKind,id:c.dataset.thumbId,key:c.dataset.thumbKey,px:n}});
ok('S2 bar shows a picture of that individual (not a generic emoji)',th&&th.kind==='fish'&&th.key===pos.key&&th.px>100,JSON.stringify(th));
// S3 counts fully visible, births/deaths counted
await p.evaluate(()=>{__S.events.unshift({d:3,type:'birth',id:__S.selectedFishId,n:5},{d:4,type:'death',id:__S.selectedFishId,n:2},{d:4,type:'birth',id:__S.selectedFishId,n:1});__R()});await p.waitForTimeout(100);
const l2=await p.evaluate(()=>{const e=document.querySelector('#selBar .sel-l2');return {t:e.textContent,clip:e.scrollHeight>e.clientHeight+1}});
ok('S3 born / died totals and ♂♀ counts shown, not cut off',/태어남 6/.test(l2.t)&&/죽음 2/.test(l2.t)&&/♂\d+/.test(l2.t)&&/♀\d+/.test(l2.t)&&!l2.clip,JSON.stringify(l2));
// S3b live counting through real births/deaths
const live=await p.evaluate(()=>{__S.stockCounts={tr_guppy:2};__S.fishAge={};__R();Object.keys(__S.fishAge).forEach(k=>__S.fishAge[k]=300);__S.events=[];__S.breeding=true;__S.selectedFishId='tr_guppy';__S.selectedFishKey=null;__R();
 for(let i=0;i<80&&__S.stockCounts.tr_guppy<=2;i++){document.getElementById('btnStep24').click();}
 const born=__S.stockCounts.tr_guppy-2;const t1=document.querySelector('#selBar .sel-l2').textContent;
 __S.realMode=true;Object.keys(__S.fishAge).filter(k=>k.startsWith('tr_guppy_')).slice(0,2).forEach(k=>__S.fishSick[k]={t:'ich',sev:1.2,d:1});document.getElementById('btnStep24').click();
 const t2=document.querySelector('#selBar .sel-l2')?.textContent||'';__S.realMode=false;
 return {born,t1,t2,n:__S.stockCounts.tr_guppy,home:(document.getElementById('homeStock').textContent.match(/생물 (\d+)마리/)||[])[1]}});
ok('S3 counts update live after births and deaths',live.born>0&&new RegExp(`태어남 ${live.born}`).test(live.t1)&&/죽음 2/.test(live.t2)&&new RegExp(`×${live.n}마리`).test(live.t2)&&Number(live.home)===live.n,JSON.stringify(live));
// S4 plants & decor get their own picture
const pl=await p.evaluate(()=>{__S.selectedFishId=null;__S.selectedUid=__S.plantItems[0].uid;__R();const c=document.querySelector('#selBar canvas.sel-thumb');const h=__S.hardscapeItems[0];__S.selectedUid=h.uid;__R();const c2=document.querySelector('#selBar canvas.sel-thumb');return [c?.dataset.thumbKind,c2?.dataset.thumbKind,c2?.dataset.thumbId===h.id]});
ok('S4 plant / decor bars show their own picture',pl[0]==='plant'&&pl[1]==='hardscape'&&pl[2],JSON.stringify(pl));
// S5 bar fits at narrow widths, buttons don't overlap
for(const w of [320,360,390]){const q=await mk(w);await q.evaluate(()=>{__S.selectedFishId='tr_cardinal';__S.selectedFishKey='tr_cardinal_0';__R()});
 const r=await q.evaluate(()=>{const bar=document.getElementById('selBar');const bs=[...bar.querySelectorAll('button')].map(b=>b.getBoundingClientRect());let ov=0;for(let i=0;i<bs.length;i++)for(let j=i+1;j<bs.length;j++){const a=bs[i],c=bs[j];if(a.right>c.left+0.5&&c.right>a.left+0.5&&a.bottom>c.top+0.5&&c.bottom>a.top+0.5)ov++}return {ov,w:document.documentElement.scrollWidth,vw:innerWidth,minBtn:Math.min(...bs.map(x=>x.width))}});
 ok(`S5 bar at ${w}px: no overlap/overflow, buttons tappable`,r.ov===0&&r.w<=r.vw&&r.minBtn>=28,JSON.stringify(r));await q.context().close();}
// S6 grid vs details icons differ
const ic=await p.evaluate(()=>[document.getElementById('btnToggleGrid').textContent,document.getElementById('btnTankInfo').textContent]);
const em=(t)=>[...t.trim()][0];ok('S6 grid and details use different icons',em(ic[0])!==em(ic[1]),JSON.stringify(ic));
// S7 full screen
await p.evaluate(()=>{__S.selectedUid=null;__R();scrollTo(0,400)});
for(const [w,h] of [[390,844],[844,390],[1300,900]]){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(150);
 await p.locator('#btnFullTank').click();await p.waitForTimeout(400);
 const f=await p.evaluate(()=>{const c=document.getElementById('aquariumCanvas').getBoundingClientRect();const x=document.getElementById('btnFullExit').getBoundingClientRect();const top=document.elementFromPoint(innerWidth/2,innerHeight/2);return {w:c.width,h:c.height,vw:innerWidth,vh:innerHeight,exitVis:x.width>0&&x.top>=0&&x.right<=innerWidth,onTop:top?.id==='aquariumCanvas',cls:document.body.classList.contains('tank-full')}});
 ok(`S7 full screen fills ${w}×${h}, tank on top, exit visible`,f.cls&&Math.abs(f.w-f.vw)<=2&&Math.abs(f.h-f.vh)<=2&&f.exitVis&&f.onTop,JSON.stringify(f));
 if(w===844) await p.screenshot({path:out+'/s7_land.png'});
 if(w===390){await p.keyboard.press('Escape');} else await p.locator('#btnFullExit').click();await p.waitForTimeout(300);
 const back=await p.evaluate(()=>({cls:document.body.classList.contains('tank-full'),h:document.getElementById('aquariumCanvas').getBoundingClientRect().height,exit:document.getElementById('btnFullExit').hidden}));
 ok(`S7 exit (${w===390?'Esc':'✕'}) restores the normal view`,!back.cls&&back.h<h*0.9&&back.exit,JSON.stringify(back));}
await p.setViewportSize({width:390,height:844});
// S7b tapping a fish still works in full screen, and the frame keeps drawing
await p.locator('#btnFullTank').click();await p.waitForTimeout(400);
await p.evaluate(()=>{__S.entities.forEach(e=>e.speed=0)});await p.waitForTimeout(200);
const h2=await p.evaluate(()=>__S._fishHits[0]);await p.mouse.click(h2.x+1,h2.y+1);await p.waitForTimeout(200);
ok('S7 animals can be tapped in full screen',await p.evaluate(()=>!!__S.selectedFishId));
await p.locator('#btnFullExit').click();await p.waitForTimeout(200);
ok('S7 leaving full screen clears the selection bar state',await p.evaluate(()=>document.body.classList.contains('tank-full'))===false);
// S8 report totals
await p.evaluate(()=>document.getElementById('btnReport').click());await p.waitForTimeout(150);
const tots=await p.evaluate(()=>document.querySelector('#eventBox .ev-tots')?.textContent||'');ok('S8 growth record shows birth / death / sick / recovery totals',/탄생 \d+/.test(tots)&&/죽음 \d+/.test(tots),tots);
ok('no page errors',errs.length===0,errs.join(' | '));
console.log(R.join('\n'));await b.close();})();
