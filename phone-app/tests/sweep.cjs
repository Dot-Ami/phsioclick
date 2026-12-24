// Thousands of invented people: does every plan hold together?
const w=require('./lib.cjs')(),K=w.KNOW,W=w.WHY,P=w.PROOF;let seed=+process.argv[2]||7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
const bad={},hit=(k,x)=>{(bad[k]||=[]).push(x)},cnt={q:[],left:0,main:{},touch:{},empty:{},pat:{},sizes:{},see:0,tip:0};const zones=Object.entries(K.ZONES||{});
const txt=(k,s,ctx)=>{if(typeof s!=='string'||!s.trim())return hit('blank '+k,ctx);if(/undefined|null|NaN|\[object|  |\bload\b.*\bload\b$|\.\.|,\./.test(s)&&!/…/.test(s))hit('odd text '+k,s)};
const REG=Object.keys(K.REGIONS);
for(let i=0;i<(+process.argv[3]||6000);i++){
 const region=pick(REG),rec={complaints:[],tests:[],notes:[],tries:[],sessions:[],safety:{},nopress:rnd()<.1?'yes':'no',health:rnd()<.05?'limit':'ok'};
 const c={id:'c1',title:'x',region,side:pick(['left','right','both','']),status:'active',a:{},zones:rnd()<.5&&region==='neck'?['trapezius|left']:[],scores:[{pain:1+Math.floor(rnd()*9)}],feel:[pick(K.FEELS).toLowerCase(),pick(K.FEELS).toLowerCase()]};rec.complaints.push(c);let n=0,prev=99;
 for(;;){const q=W.nextQ(c,rec);if(!q)break;if(++n>16){hit('too many questions',region);break}const o=(typeof q.q.o==='function'?q.q.o(c.region):q.q.o)||[];txt('question',K.askText(q.q,c),q.q.k);if(!q.why)hit('no reason for question',q.q.k);if(q.left<1)hit('left<1',q.q.k);if(q.left>prev+1)cnt.left++;prev=q.left;
  const v=rnd()<.08?'skip':o.length?pick(o).v:'Running';if(q.q.k==='which'&&v!=='skip')c.region=v==='arm'?'shoulder':'neck';c.a[q.q.k]=q.q.many&&v!=='skip'?[...new Set([v,...(rnd()<.4&&o.length?[pick(o).v]:[])])]:v;}
 cnt.q.push(n);
 if(rnd()<.6)for(let t=0;t<1+rnd()*2;t++){const T={id:'t'+t,cid:'c1',region:c.region,way:pick(W.TRYWAYS)};let g=0;for(let k;(k=W.tryNext(T))&&g++<8;){const o=W.TRYQ[k].o(T);if(!o?.length){hit('try question without answers',T.way+' '+k);T[k]='skip';continue}T[k]=rnd()<.1?'skip':pick(o).v}if(g>5)hit('too many follow-ups',JSON.stringify(T));rec.tries.push(T);const v=W.verdict(T);txt('verdict',v.text,JSON.stringify(T));txt('tag',v.tag,JSON.stringify(T));txt('tryLine',W.tryLine(T),JSON.stringify(T))}
 const x=W.choose(c,rec),g=x.w,has=K.clues(c,rec);cnt.touch[g.t]=(cnt.touch[g.t]||0)+1;cnt.main[g.main]=(cnt.main[g.main]||0)+1;if(g.pats[0])cnt.pat[g.pats[0].p.id]=(cnt.pat[g.pats[0].p.id]||0)+1;if(g.see)cnt.see++;if(g.tip)cnt.tip++;
 cnt.sizes[x.picked.length]=(cnt.sizes[x.picked.length]||0)+1;if(!x.picked.length)cnt.empty[c.region]=(cnt.empty[c.region]||0)+1;
 txt('headline',W.headline(g),region);for(const r of W.trail(c,rec,g)){txt('trail',r.so,JSON.stringify(r));for(const f of r.facts)txt('fact',f.t,JSON.stringify(f))}
 for(const e of g.list)for(const r of e.why){txt('reason',r.say,e.id);for(const id of r.facts||[])txt('told',W.told(c,rec,id).t,id);if(r.study&&!W.STUDY[r.study])hit('missing study',r.study)}
 for(const f of W.flips(c,rec))txt('flip',f.then,JSON.stringify(f));
 const nerve=['where.tingle','where.far','feel.tingling or numb'].some(k=>has.has(k)),fresh=has.has('onset.sudden')&&has.has('since.new');
 for(const p of x.picked){const m=K.MOVES[p.id];for(const y of p.why)txt('move why',y,p.id);if(m.press&&rec.nopress==='yes')hit('press though not allowed',p.id);if(rec.health!=="limit"&&["skip","later"].includes(g.by[p.way].role))hit('picked from a skipped kind',p.id);if(nerve&&['press','stretch'].includes(p.way))hit('press or stretch with nerve signs',p.id+' '+g.pats[0]?.p.id);if(fresh&&['press','stretch'].includes(p.way))hit('press or stretch on fresh strain',p.id);if(g.t==='high'&&p.hard>1)hit('hard move while touchy',p.id);if(rec.health==="limit"&&p.id!=="walk")hit('limit',p.id);if(g.by.stretch.role!=='skip'&&0)hit('')}
 if(has.has('where.heelback')&&x.picked.some(p=>p.id==='calf_stretch'))hit('calf stretch on low achilles',JSON.stringify(c.a.where));if(has.has('where.sitbone')&&g.pats[0]?.p.id==='sitbone'&&x.picked.some(p=>p.id==='hamstring_stretch'))hit('hamstring stretch on sitbone','');
 for(const y of x.gone)txt('gone',y.say,y.id);
}
console.log('questions avg',(cnt.q.reduce((a,b)=>a+b)/cnt.q.length).toFixed(1),'max',Math.max(...cnt.q));console.log(JSON.stringify({...cnt,q:0}));for(const[k,v]of Object.entries(bad))console.log('!!',k,v.length,[...new Set(v)].slice(0,6));
