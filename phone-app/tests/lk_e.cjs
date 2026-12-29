const X=require('./kbn.cjs')(),{SYS,D,W}=X;const all=[...SYS.nodes.keys()].flatMap(i=>SYS.out(i)),g=W.SYSTEM.graded;const c={};
for(const e of all.filter(e=>['helps'].includes(e.from)&&['strong','moderate'].includes(e.ev)&&!['watch','doctor','emergency'].includes(e.a))){const k=e.ev+' '+(e.src?'study':'none');c[k]=(c[k]||0)+1}console.log(c);
let s=+process.argv[2]||3;const rnd=()=>(s=(s*1103515245+12345)%2147483648)/2147483648;const pick=(l,n)=>[...l].map(x=>[rnd(),x]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1]);
const h=all.filter(e=>e.from==='helps'&&['strong','moderate'].includes(e.ev)&&!['watch','doctor','emergency'].includes(e.a));
console.log('--- with a study');for(const e of pick(h.filter(e=>e.src),+process.argv[3]||40))console.log(`${e.a} > ${SYS.get(e.b).n}: ${e.src[0].slice(0,130)}`);
console.log('--- without');for(const e of pick(h.filter(e=>!e.src),+process.argv[4]||25))console.log(`${e.a} > ${SYS.get(e.b).n}: ${(SYS.get(e.b).src||[]).map(x=>x[0].slice(0,90)).join(' || ')}`);
console.log('--- goals that lost it');for(const x of D.goals){const top=Math.max(...x.needs.map(n=>n[2]));if(['strong','moderate'].includes(x.ev)&&!SYS.in(x.id).some(e=>e.main))console.log(x.id,x.ev,'|',(x.src||[]).map(z=>z[0].slice(0,100)).join(' || '))}
console.log('--- goal lines and their study');for(const e of all.filter(e=>e.from==='goal'&&e.main&&['strong'].includes(e.ev)))console.log(e.a,'>',SYS.get(e.b).n,':',e.src[0].slice(0,110));
