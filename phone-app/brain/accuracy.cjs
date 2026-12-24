// How often does the rule engine point at the right cause? 100 invented cases written without seeing the scoring.
// half: all | tune (even) | held (odd). SITE picks the app version.
const fs=require('fs'),path=require('path');const lib=require('./lib2.cjs');const day=d=>new Date(Date.now()-d*864e5).toISOString().slice(0,10);
const SITE=process.env.SITE||path.join(__dirname,'../site'),half=process.argv[2]||'all',show=process.argv[3];const w=lib(SITE),K=w.KNOW,T=w.THINK;
const cs=['cases_upper.json','cases_lower.json'].flatMap(f=>JSON.parse(fs.readFileSync(path.join(__dirname,f)))).filter((_,i)=>half==='all'||(half==='tune')===(i%2===0));
const NN=new Set(['neckarm','necknerve','handnerve']),BB=new Set(['sciatica','hipnerve','thighnerve']);
const same=(a,x)=>a===x.truth||x.from!==x.region&&(NN.has(a)&&NN.has(x.truth)||BB.has(a)&&BB.has(x.truth))||x.from==='back'&&BB.has(a)&&BB.has(x.truth);
const G={};const add=(g,k)=>{(G[g]||={n:0,first:0,top3:0,none:0})[k]++};
for(const x of cs){const a={...x.a};for(const k of ['side','feel','pain'])delete a[k];a.age||=x.age;const c={id:'c',title:x.id,region:x.region,side:x.side,zones:(x.zones||[]).map(z=>z.includes('|')?z:z+'|'+(x.side==='both'?'left':x.side)),feel:x.feel.map(f=>f.toLowerCase()),a,status:'active',at:day(3),judged:day(0),scores:[{at:day(0),pain:x.pain}]},rec={complaints:[c],tests:[],notes:[],tries:[],sessions:[],safety:{},hands:[],days:{},prefs:{}};
 let ids;if(T&&!process.env.OLD){const b=T.board(c,rec);ids=b.lost?[]:b.list.map(l=>l.p.id);}else ids=K.judge(c,rec).map(j=>j.p.id);
 const how=T&&!process.env.OLD&&ids.length?T.board(c,rec).list[0].how:null;const first=same(ids[0],x),t3=ids.slice(0,3).some(i=>same(i,x)),none=!ids.length;
 const grp=x.truth==='other'?'other (none of mine)':/r$/.test(x.id)||x.from!==x.region&&x.region!=='hip'?'felt next door':'at home';for(const g of [grp,x.truth==='other'?null:x.hard,x.truth==='other'?null:'ALL with a listed cause'].filter(Boolean)){add(g,'n');if(first)add(g,'first');if(t3)add(g,'top3');if(none)add(g,'none')}
 if(how){add('said: '+how,'n');if(first)add('said: '+how,'first');if(t3)add('said: '+how,'top3')}
 if(show&&!first)console.log(x.id,x.region,x.hard,'truth',x.truth,'got',ids.join(',')||'-');}
for(const [g,v] of Object.entries(G))console.log(g.padEnd(26),`n=${v.n} first ${v.first} (${Math.round(100*v.first/v.n)}%) in top 3 ${v.top3} (${Math.round(100*v.top3/v.n)}%) can't tell ${v.none}`);
