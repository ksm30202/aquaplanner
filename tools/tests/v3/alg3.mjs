import { bootAppInVm } from '/home/user/aquaplanner/tests/helpers/runtime-harness.mjs';
const [i,n]=process.argv.slice(2).map(Number);const {SJ}=bootAppInVm({lang:'ko'});const s=SJ.state,sp=id=>SJ.SPECIES.find(x=>x.id===id);
const A=SJ.SETUP_PRESETS?.map(p=>p.id)||['starter','beginner','w_japan','w_pygmy','w_creek','w_europe','w_australia','b_amazon','b_peat','b_wafrica','b_malawi'];
const C=[...A.map(p=>[p]),['w_creek','sh_nerite',2],['w_creek','sh_nerite',1],['w_creek','sh_kr_snail',2],['w_europe','sh_nerite',2],['w_europe','sh_kr_snail',2],['b_peat','tr_otocinclus',2],['b_malawi','sh_nerite',2]];
C.filter((_,k)=>k%n===i).forEach(([p,id,c])=>{SJ.applySetupPreset(p,true);s.autoCare=false;if(id){s.stockCounts[id]=c;SJ.syncEntitiesWithStock();SJ.recalcAndRenderAll(true);}
const bad=[];for(const k in s.stockCounts)if(s.stockCounts[k]>0){const r=SJ.checkSpeciesCompat(sp(k),{forAdd:false});if(r.level!=='ok')bad.push(k+':'+r.reasons.filter(x=>x.level!=='ok').map(x=>x.level+' '+x.text.slice(0,40)).join(';'));}
const ad=s.computed.stockingPctAdult;let m=0;for(let d=1;d<=28;d++)SJ.advanceSimulationHours(24);console.log(p,id||'-',c||'',Math.round(s.algaeLevel)+'%','stock',ad,bad.join(' , '));});
