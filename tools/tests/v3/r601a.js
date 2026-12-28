// tankmate lists and headcount tables of the 36 fish pages x 3 languages vs the simulator. node r601a.js
const fs=require('fs'),path=require('path');const R='/home/user/aquaplanner/';const {chromium}=require('playwright');const attach=require('./serve.js');
const files=fs.readdirSync(R).filter(f=>/^fish-.*\.html$/.test(f));const idOf={};const pages=[];
for(const l of ['','en/','ja/'])for(const f of files){const s=fs.readFileSync(R+l+f,'utf8');const id=s.match(/index\.html\?fish=([a-z_0-9]+)/)?.[1];idOf[f]=id;pages.push({l,f,id,s})}
const one=h=>{const m=h.match(/href="([^"]+)"/)?.[1]||'';return m.includes('#')?m.split('#')[1]:idOf[path.basename(m)]};
const data=pages.map(p=>{const uls=p.s.split(/(?=<h2)/).slice(1).map(x=>[x,x.match(/<h2[^>]*>([^<]*)/)[1],x.match(/<ul>([^]*?)<\/ul>/)?.[1]||'',x]);const li=u=>[...u.matchAll(/<li>([^]*?)<\/li>/g)].map(x=>({id:one(x[1]),t:x[1].replace(/<[^>]*>/g,'')}));
 const g=uls.find(u=>/함께 기르기 좋은|Good tank|good companions|混泳に向く|相性の良|一緒に飼(える|い)/i.test(u[1])),b=uls.find(u=>/두면 안 되는|avoid|not.*(together|with|keep)|避け|しないほうがよい|いけない|一緒に.*ない/i.test(u[1]));
 const tb=[...(p.s.match(/<table class="ft">[^]*?<\/table>/)?.[0]||'').matchAll(/<tr><td>(\d+)[×x](\d+)[×x](\d+)[^<]*<\/td><td>[^<]*<\/td><td>([^<]*)<\/td>/g)].map(x=>[+x[1],+x[2],+x[3],x[4]]);
 return {l:p.l,f:p.f,id:p.id,h:uls.map(u=>u[1]),good:g?li(g[2]):[],bad:b?li(b[2]):[],tb}});
(async()=>{const b=await chromium.launch();const c=await b.newContext({serviceWorkers:'block',locale:'ko-KR'});await attach(c);const p=await c.newPage();await p.goto('http://sj.test/');await p.waitForTimeout(1300);
const r=await p.evaluate(data=>{const J=__SJ,s=J.state,S=id=>J.SPECIES.find(x=>x.id===id),out=[];J.applySetupPreset('advanced',true);s.tankPresetId='tank120';s.fishBorn={};const base={...s.stockCounts};
 const chk=(a,b)=>{const A=S(a),B=S(b);const t=(Math.max(A.temp[0],B.temp[0])+Math.min(A.temp[1],B.temp[1]))/2;s.stockCounts={[a]:A.schooling?6:1};J.calculateEcosystem();const c=J.checkSpeciesCompat(B);return c.reasons.filter(r=>r.level==='bad'||r.level==='warn').map(r=>r.text)};
 const skip=/수온|pH|여과|수류|순환|조명|히터|수조가|무리|산소|물잡이|과밀|수용|냉각|칠러|바닥재|소일/;
 for(const d of data){if(!d.id||!S(d.id)){out.push([d.l+d.f,'no id']);continue}if(!d.good.length&&!d.bad.length)out.push([d.l+d.f,'no lists',d.h.join('|')]);
  for(const g of d.good){const G=S(g.id);if(!G){out.push([d.l+d.f,'?good',g.t]);continue}const A=S(d.id),t=[Math.max(A.temp[0],G.temp[0]),Math.min(A.temp[1],G.temp[1])],q=[Math.max(A.ph[0],G.ph[0]),Math.min(A.ph[1],G.ph[1])];
   const n=(g.t.match(/\d+(\.\d+)?/g)||[]).map(Number);for(const v of [...t,...q])if(!n.includes(v))out.push([d.l+d.f,'number',g.t,JSON.stringify([t,q])]);
   const w=[...chk(d.id,g.id),...chk(g.id,d.id)].filter(x=>!skip.test(x));if(w.length)out.push([d.l+d.f,'GOOD but',g.t,w.join(' / ')])}
  for(const g of d.bad){const G=S(g.id);if(!G){out.push([d.l+d.f,'?bad',g.t]);continue}const A=S(d.id);const no=Math.max(A.temp[0],G.temp[0])>=Math.min(A.temp[1],G.temp[1])||Math.max(A.ph[0],G.ph[0])>=Math.min(A.ph[1],G.ph[1]);const w=[...chk(d.id,g.id),...chk(g.id,d.id)].filter(x=>!skip.test(x));if(!w.length&&!no)out.push([d.l+d.f,'BAD but fine',g.t])}}
 return out},data);
console.log(data.length,'pages',data.reduce((a,d)=>a+d.good.length,0),'good',data.reduce((a,d)=>a+d.bad.length,0),'bad',data.reduce((a,d)=>a+d.tb.length,0),'rows');const by={};r.forEach(x=>{(by[x[1]]??=[]).push(x)});for(const k in by){console.log('==',k,by[k].length);by[k].slice(0,25).forEach(x=>console.log(x.join(' | ').slice(0,260)))}
await b.close()})();
