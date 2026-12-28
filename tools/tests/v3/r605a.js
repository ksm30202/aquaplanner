// recommended sets and "most animals" table of the two size guides, put in the simulator. node r605a.js
const {chromium}=require('playwright');const attach=require('./serve.js');(async()=>{const b=await chromium.launch();const c=await b.newContext({serviceWorkers:'block',locale:'ko-KR'});await attach(c);const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://sj.test/');await p.waitForTimeout(1300);
console.log(await p.evaluate(()=>{const J=__SJ,s=J.state,o=[];const id=n=>{const x=J.SPECIES.find(q=>q.id===n)||J.SPECIES.find(q=>q.name.ko.startsWith(n));if(!x)throw new Error('no '+n);return x.id};
J.applySetupPreset('beginner',true);
const run=(tag,w,d,h,f,heat,fish)=>{s.tankPresetId='custom';s.customW=w;s.customD=d;s.customH=h;s.hardscapeItems=[];s.plantItems=[];s.filterId=f;s.extraFilterId='none';s.heaterId=heat;s.substrateId='river_sand';s.substrateDepthCm=4;s.waterLevel=1;s.cycleMaturity=100;s.ammonia=0;s.nitrite=0;s.nitrate=5;s.co2Mode='none';s.roomTemp=heat==='none'?20:22;s.stockCounts={};for(const[k,n]of Object.entries(fish))s.stockCounts[id(k)]=n;J.recalcAndRenderAll(true);const C=s.computed;const w2=(C.diagnostics||C.alerts||C.warnings||[]).filter(x=>/bad|danger|warn/.test(x.level||x.type||x.sev||''));o.push(tag+' | '+C.stockingPct+'% adult '+C.stockingPctAdult+'% | '+w2.map(x=>(x.level||x.type||x.sev)+':'+(x.title||x.msg||x.text||'').replace(/<[^>]*>/g,'').slice(0,70)).join(' / '))};
const H='heater_25';
run('30 ember8+cherry5',30,30,30,'hob_filter',H,{'엠버':8,sh_cherry:5});run('30 guppy6',30,30,30,'hob_filter',H,{'고정 구피':6});
run('45x30 neon10+panda3',45,30,30,'hob_filter',H,{'네온 테트라':10,'팬더':3});run('45 guppy10',45,30,30,'hob_filter',H,{'고정 구피':10});
run('60 neon15+panda4+oto2',60,30,36,'hob_filter',H,{'네온 테트라':15,'팬더':4,'오토싱':2});
run('60w cardinal20+cory6',60,45,45,'hob_filter',H,{'카디널':20,'팬더':6});
run('90 angel4+sterbai6',90,45,45,'canister_mid',H,{'엔젤피쉬':4,'스터바이':6});run('90 cardinal40+cory8',90,45,45,'canister_mid',H,{'카디널':40,'팬더':8});
run('45 guppy6+panda3',45,27,30,'hob_filter',H,{'고정 구피':6,'팬더':3});run('60 harl10+panda4+honey2',60,30,36,'hob_filter',H,{'할리퀸':10,'팬더':4,'허니':2});run('60 none danio8+cherry10',60,30,36,'hob_filter','none',{'제브라 다니오':8,sh_cherry:10});
run('1ja betta',30,20,25,'sponge_twin','heater_27',{'베타 (하프문':1});run('20 cherry5',20,20,20,'sponge_twin',H,{sh_cherry:5});
for(const[n,a,b2]of[['고정 구피',12,20],['미키마우스',11,18],['제브라 다니오',0,23],['네온 테트라',22,35],['블랙 네온',0,28],['할리퀸',16,25],['팬더',11,17],['허니',11,18],['체리새우',51,81]]){if(a)run('max45 '+n+a,45,27,30,'sponge_twin',H,{[n]:a});if(a)run('max45+1 '+n,45,27,30,'sponge_twin',H,{[n]:a+1});run('max60 '+n+b2,60,30,36,'hob_filter',H,{[n]:b2});run('max60+1 '+n,60,30,36,'hob_filter',H,{[n]:b2+1})}
o.push('species '+J.SPECIES.length+' native '+J.SPECIES.filter(x=>x.cat==='native').length+' keys '+Object.keys(s.computed).filter(k=>Array.isArray(s.computed[k])).join());return o.join('\n')}));await b.close()})();
