const { chromium } = require('playwright');
const out=process.argv[2];
(async()=>{const b=await chromium.launch();const errs=[];const R=[];const ok=(name,cond,info='')=>{R.push(`${cond?'PASS':'FAIL'} ${name} ${info}`);};
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,userAgent:'Mozilla/5.0 Chrome/131 Mobile'});
await c.addInitScript(()=>{sessionStorage.setItem('aq_intro_seen','1');localStorage.setItem('aq_theme','dark');localStorage.setItem('aq_autosave','1')});
const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='warning'&&/frame skipped/.test(m.text()))errs.push(m.text())});
await p.goto('file://'+out+'/site3/index.html?lang=ko');await p.waitForTimeout(800);
await p.locator('[data-start="fish"]').click();await p.locator('#presetModal button:visible').filter({hasText:/적용/}).nth(2).click();await p.waitForTimeout(600);
const setup=async(stock,extra)=>p.evaluate(([st,ex])=>{__S.stockCounts={};__R();Object.assign(__S,{fishSex:{},fishBorn:{},fishSick:{},fishPreg:{}});__S.stockCounts=st;__S.fishAge={};__R();Object.keys(__S.fishAge).forEach(k=>__S.fishAge[k]=400);Object.assign(__S,{breeding:true,realMode:false,ammonia:0,nitrite:0,nitrate:5,detritus:0,filterClog:0,cycleMaturity:100},ex||{});__R();},[stock,extra]);
const day=`(n)=>{for(let i=0;i<n;i++){__run(24);__S.ammonia=0;__S.nitrite=0;__S.nitrate=5;__S.detritus=0;__S.filterClog=0;}}`;
const def=async()=>p.evaluate(`window.__day=${day}`);await def();
// S1 a female conceives, carries, then gives birth
await setup({tr_guppy:2});
const s1=await p.evaluate(()=>{let conceived=null,maxP=0,birthDay=null,trail=[];for(let d=0;d<120;d++){__day(1);const pr=__S.fishPreg['tr_guppy_0']??__S.fishPreg['tr_guppy_1'];if(pr!=null){if(conceived==null)conceived=__S.simDay;maxP=Math.max(maxP,pr);trail.push(pr)}if(conceived!=null&&__S.stockCounts.tr_guppy>2){birthDay=__S.simDay;break}}return {conceived,maxP,birthDay,n:__S.stockCounts.tr_guppy,mono:trail.every((v,i)=>i==0||v===trail[i-1]+1||v===0)}});
ok('S1 conceives → carries ~22 days → gives birth',s1.conceived&&s1.birthDay&&s1.maxP>=20&&s1.maxP<=23&&s1.mono,JSON.stringify(s1));
const femKey=await p.evaluate(()=>Object.keys(__S.fishSex).find(k=>k.startsWith('tr_guppy_')&&__S.fishSex[k]==='f'&&!(k in __S.fishBorn)));
// S5 selection bar shows pregnancy
await p.evaluate((k)=>{__S.fishPreg[k]=10;__S.selectedFishId='tr_guppy';__S.selectedFishKey=k;__R();},femKey);
const bar=await p.evaluate(()=>document.getElementById('selBar').textContent.replace(/\s+/g,' '));
ok('S5 bar shows pregnant + days left',/임신 중, 약 1[12]일 후 출산/.test(bar),bar.slice(0,160));
// S8 looks: adult male smaller & different from female; pregnant look differs
const looks=await p.evaluate((k)=>{const sp=SPECIES.find(s=>s.id==='tr_guppy');const m=Object.keys(__S.fishSex).find(x=>x.startsWith('tr_guppy_')&&__S.fishSex[x]==='m'&&!(x in __S.fishBorn));const lm=__look({sp,key:m},400),lf=__look({sp,key:k},400);delete __S.fishPreg[k];const lf0=__look({sp,key:k},400);const again=__look({sp,key:k},400);const juvM=__look({sp,key:m},10);
 return {ms:lm.scale,fs:lf.scale,gono:!!lm.sp._marks?.gono,fGrav:lf.sp._marks?.gravid,f0Grav:lf0.sp._marks?.gravid,cached:again===lf0,juvPlain:juvM.sp._plain&&!juvM.sp._marks}},femKey);
ok('S8 male guppy: smaller, gonopodium',looks.ms<looks.fs&&looks.gono,JSON.stringify(looks));
ok('S8 pregnant female shows gravid spot',looks.fGrav>0&&looks.f0Grav==null,JSON.stringify(looks));
ok('S8 young males look plain until mature',looks.juvPlain,JSON.stringify(looks));
ok('S8 looks are cached',looks.cached);
// S2 a lone pregnant female still gives birth
await setup({tr_platy:2});
const s2=await p.evaluate(()=>{const f=Object.keys(__S.fishSex).find(k=>__S.fishSex[k]==='f');const m=Object.keys(__S.fishSex).find(k=>__S.fishSex[k]==='m');__S.fishPreg[f]=15;__S.selectedFishId='tr_platy';__S.selectedFishKey=m;__R();document.querySelector('#selBar [data-sel-fish="-1"]').click();const after=Object.keys(__S.fishPreg);__day(12);return {after,n:__S.stockCounts.tr_platy,preg:Object.keys(__S.fishPreg).length}});
ok('S6 removing the male keeps the female\'s pregnancy (record moved)',s2.after.length===1&&s2.after[0]==='tr_platy_0',JSON.stringify(s2));
ok('S2 lone pregnant female gives birth',s2.n>1&&s2.preg===0,JSON.stringify(s2));
// S3 breeding off clears pregnancies
await setup({tr_guppy:4});
const s3=await p.evaluate(()=>{const fs=Object.keys(__S.fishSex).filter(k=>__S.fishSex[k]==='f');fs.forEach(k=>__S.fishPreg[k]=5);document.getElementById('btnBreeding').click();const n=Object.keys(__S.fishPreg).length;__day(30);return {n,count:__S.stockCounts.tr_guppy}});
ok('S3 breeding off clears pregnancies, no births',s3.n===0&&s3.count===4,JSON.stringify(s3));
await p.evaluate(()=>{document.getElementById('btnBreeding').click()});
// S4 shrimp drop eggs in bad water
await setup({sh_cherry:20});
const s4=await p.evaluate(()=>{const fs=Object.keys(__S.fishSex).filter(k=>__S.fishSex[k]==='f');fs.forEach(k=>__S.fishPreg[k]=3);const n0=fs.length;for(let d=0;d<14;d++){__run(23);__S.ammonia=1;__S.nitrite=0.8;__run(1);}return {n0,left:Object.keys(__S.fishPreg).length,count:__S.stockCounts.sh_cherry}});
ok('S4 stressed shrimp drop their eggs',s4.left<s4.n0*0.3,JSON.stringify(s4));
// S7 save/load + Day 1
await setup({tr_guppy:2});
await p.evaluate(()=>{const f=Object.keys(__S.fishSex).find(k=>__S.fishSex[k]==='f');__S.fishPreg={[f]:7};});await p.waitForTimeout(4500);
const snap=await p.evaluate(()=>JSON.stringify(__S.fishPreg));await p.reload();await p.waitForTimeout(1200);await def();
ok('S7 save/load keeps pregnancy',await p.evaluate(()=>JSON.stringify(__S.fishPreg))===snap,snap);
ok('S7 Day 1 clears pregnancy',await p.evaluate(()=>{document.getElementById('btnResetDay').click();return Object.keys(__S.fishPreg).length})===0);
// S10 every species, both sexes, adult/young/pregnant, in the tank: no drawing errors
const all=await p.evaluate(()=>SPECIES.filter(s=>s.shape).map(s=>s.id));
for(let i=0;i<all.length;i+=24){const chunk=all.slice(i,i+24);
 await p.evaluate((ids)=>{__S.stockCounts={};__R();__S.fishSex={};__S.fishPreg={};const st={};ids.forEach(id=>st[id]=3);__S.stockCounts=st;__S.fishAge={};__R();ids.forEach(id=>{__S.fishSex[id+'_0']='m';__S.fishSex[id+'_1']='f';__S.fishSex[id+'_2']='f';__S.fishAge[id+'_0']=400;__S.fishAge[id+'_1']=400;__S.fishAge[id+'_2']=-10;__S.fishPreg[id+'_1']=10;});__R();},chunk);
 await p.waitForTimeout(700);}
ok('S10 every species × sex × stage draws without errors',errs.length===0,`${all.length} species; ${errs.slice(0,2).join(' | ')}`);
await p.locator('#aquariumCanvas').screenshot({path:out+'/sx_all.png'});
ok('no page errors',errs.length===0,errs.join(' | '));
console.log(R.join('\n'));await b.close();})();
