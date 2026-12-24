// How often does the pattern finder see a link that is not there, and how often does it find a real one? Made-up people.
const fs=require('fs'),vm=require('vm');global.window={};for(const f of ['knowledge.js','memory.js','patterns.js'])vm.runInThisContext(fs.readFileSync(__dirname+'/../site/'+f,'utf8'));
const P=window.PAT;let s=+process.argv[2]||1;const R=()=>{s=(s*1664525+1013904223)%4294967296;return s/4294967296},N=()=>Math.sqrt(-2*Math.log(R()+1e-12))*Math.cos(6.28318*R());
const N0=+process.argv[3]||300,days=+process.argv[4]||90,eff=+process.argv[5]||0,nc=+process.argv[6]||2;
let clue=0,holds=0,hit=0,hitH=0,ever=0,when=[];
for(let i=0;i<N0;i++){const rec={complaints:[...Array(nc)].map((_,j)=>({id:'c'+j,title:'Spot '+j,region:'knee',status:'active',scores:[]})),notes:[],days:{}};
 let e=[...Array(nc)].map(()=>N()*1.3),sl=N(),st=N(),base=[...Array(nc)].map(()=>3+R()*3),slope=[...Array(nc)].map(()=>-R()*.03);let first=null;
 for(let d=0;d<days;d++){const key=new Date(2026,0,1+d).toISOString().slice(0,10);sl=.4*sl+.92*N();st=.5*st+.87*N();const v={sl:sl<-.75?1:sl<.5?2:3,st:st>.9?3:st>0?2:1,ld:Math.min(3,Math.floor(R()*4)),tg:['sit','stand','lifted','travel','drink','newmove'].filter((_,k)=>R()<[.5,.2,.25,.08,.2,.12][k]),p:{}};
  for(let j=0;j<nc;j++){e[j]=.5*e[j]+1.3*N();v.p['c'+j]=Math.max(0,Math.min(10,Math.round(base[j]+slope[j]*d+e[j]+(j===0&&v.sl===1?eff:0))))}
  rec.days[key]=v;if(R()<.12)delete rec.days[key];P.look(rec);const L=Object.entries(rec.links||{}).filter(([k,x])=>k.includes('>'));if(!first&&L.some(([k])=>k==='sleep>c0'))first=d+1}
 const L=Object.entries(rec.links||{}).filter(([k,x])=>k.includes('>')),fake=L.filter(([k])=>!(eff&&k==='sleep>c0'));if(fake.length)clue++;if(fake.some(([,x])=>x.st==='holds'))holds++;const t=rec.links?.['sleep>c0'];if(eff&&t)hit++;if(eff&&t?.st==='holds')hitH++;if(first)when.push(first)}
console.log(`people ${N0}, ${days} days, ${nc} problems, real effect ${eff}: a false clue in ${(100*clue/N0).toFixed(1)}%, a false "holds" in ${(100*holds/N0).toFixed(1)}%`+(eff?`; real one found in ${(100*hit/N0).toFixed(0)}% (median day ${when.sort((a,b)=>a-b)[when.length>>1]}), confirmed in ${(100*hitH/N0).toFixed(0)}%`:''));
