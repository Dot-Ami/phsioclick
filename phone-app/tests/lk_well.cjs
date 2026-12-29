// Sixty lines at random that are shown as "Well shown", each with the study titles that the page prints under it. node lk_well.cjs [seed] [n]
const X=require('./kbn.cjs')(),{SYS,D}=X;let s=+process.argv[2]||7;const rnd=()=>(s=(s*1103515245+12345)%2147483648)/2147483648;
const all=[...SYS.nodes.keys()].flatMap(i=>SYS.out(i)),src=n=>(n?.src||[]).filter(x=>x?.[1]),MED=new Set(['watch','emergency','doctor']);
const w=all.filter(e=>e.ev==='strong'&&!['train','nerve','phys'].includes(e.from)&&!MED.has(e.a));const l=[];while(l.length<(+process.argv[3]||60)){const e=w[Math.floor(rnd()*w.length)];if(!l.includes(e))l.push(e)}
const shown=e=>e.src?.[1]?['own',[e.src]]:['helps','list'].includes(e.from)?['about this problem',src(SYS.get(e.from==='helps'?e.b:e.a)).slice(0,2)]:e.main?['about this goal',src(SYS.get(e.b)).slice(0,1)]:['none',[]];
l.forEach((e,i)=>{const[t,q]=shown(e);console.log(`${i+1}. ${SYS.get(e.a).n} ${e.g>0?'+':'-'}> ${SYS.get(e.b).n} [${e.from}]\n     ${t}: ${q.map(x=>x[0].slice(0,150)).join(' || ')||'NOTHING'}`)})
