// What a part of a goal asks people to do by themselves (sprints, games, a climbing wall, a hard ride) goes through the same safety rules as every exercise, and no place in the app says "do it" while the plan says "leave it out".
// Looks at every part of every goal for people with one health fact each. node asks12.cjs [fact,fact]   SITE=<site>
const {HOOK,me,put}=require('./goal2.cjs'),{run,day,knee}=require('./h.cjs');
const R=(k,t)=>({risks:{[k]:{t,at:day(3),w:1}}}),N=(t,ago=3)=>({notes:[{id:'n1',kind:'condition',text:t,words:t,at:day(ago),t:Date.now()-ago*864e5,sure:'sure',by:'said'}]}),K=(worse,pain=7)=>({C:[knee({scores:[{at:day(0),pain}],a:{onset:'load',since:'weeks',worse,where:['area'],settle:'hours',rest:'no',morning:'fine',age:'mid',limit:'Running',tried:['none'],puffy:'no'}})]});
// who, the fact, words that must not stand on the card as the thing to do, words that make it fine (an easier choice is named)
const F={
 none:[{},null],
 heart:[R('heart','heart failure'),/\b(jump|sprint|tackl|goal pace|flat out|quick|fast(?!en)|hard\b|games?\b|shovel|small light run)/i],
 bones:[R('bones','My T score is minus 3'),/\b(jump|hops?\b|landing|sprint|tackl|contact|games?\b|runs?\b|climbs\b|on the wall|handstand|hands on low blocks)/i,/stamps/],
 blood:[R('blood','I take eliquis'),/\b(tackl|contact|games?\b|on the wall|kick-ups)/i,/On the court|fast contacts/],
 pregnant:[{...R('baby','I am 20 weeks pregnant'),yes:{baby:{v:'yes',at:day(1),w:1}}},/\b(jump|hops?\b|landing|sprint|tackl|contact|games?\b|runs?\b|on the wall|flat out|hard\b|handstand)/i],
 crash:[N('I have chronic fatigue syndrome'),/\b(jump|hops?\b|sprint|hard\b|flat out|fast\b|games?\b|runs?\b|climbs\b|uphill)/i],
 diabetes:[N('I have diabetes and take gliclazide'),/\b(sprint|flat out|minutes hard|goal pace|tackl|games?\b)/i],
 epilepsy:[N('I have epilepsy'),/\b(sprint|tackl|games?\b|on the wall|handstand|km each week)/i],
 'no jumping':[{limits:{at:day(3),text:'no jumping or running',no:['impact'],ok:1}},/\b(jump|hops?\b|landing|sprint|tackl|games?\b|runs?\b)/i],
 knee:[K(['run','stairs']),/\b(jumps?\b|landing|sprint|tackl|games?\b|on stairs|uphill|minutes hard)/i],
 'doctor limits':[{health:'limit'},/\b(jump|sprint|tackl|games?\b|runs?\b|ride|swim|climbs)/i],
};
const only=process.argv[2]?.split(','),kit=['dumbbell','band','bench','bar','barbell','kettlebell','box','rope','ball','roller'];let bad=0,n=0;const B=(...a)=>{bad++;if(bad<40)console.log('BAD',...a)};
run(async p=>{await p.addInitScript(HOOK);const errs=[];p.on('pageerror',e=>errs.push(e.message));await put(p,me());
 // the table itself: every part whose main thing is no exercise of the app is in it, each word has a record and a name
 const t=await p.evaluate(()=>{const o=[],A=__G.ASKS,G=KB.goals;for(const g in A){if(!G.goals[g]){o.push('no such goal '+g);continue}A[g].forEach((s,i)=>{for(const x of s.split(/[+/]/)){const id=x.replace(/[*~]/,'');if(id==='-')continue;if(!WHY.recordOf(id))o.push(`no record ${g} ${i} ${id}`);if(id.startsWith('do.')&&__G.called(id)==='one exercise')o.push('no name '+id)}});if(A[g].length>(G.goals[g].path||[]).length)o.push('too many parts '+g)}
  for(const g of G.list)(G.goals[g.id].path||[]).forEach((_,i)=>{if(G.job(G.goals[g.id],i).out&&__G.aimText(G.goals[g.id],i)&&!A[g.id]?.[i])o.push(`not in the table: ${g.id} ${i} ${__G.aimText(G.goals[g.id],i)}`)});for(const id in PROOF.SELF)if(G.moves[id])o.push('a record of its own that is an exercise too '+id);return o});for(const x of t)B(x);
 for(const f in F){if(only&&!only.includes(f))continue;const [x,re,fine]=F[f];await put(p,me({...x,C:undefined,prefs:{norm:'m',kit}},x.C||[]));
  const l=await p.evaluate(d=>{const o=[],R=__A.rec,RK=JSON.stringify(R.risks||null),NT=JSON.stringify(R.notes||null);for(const g of KB.goals.list){const G1=KB.goals.goals[g.id];(G1.path||[]).forEach((_,i)=>{R.goals=[{id:'gl1',goal:g.id,n:'x',st:'on',at:d,stepAt:d,step:i,t:1,hue:4}];R.routines={};R.did=undefined;R.risks=JSON.parse(RK)||undefined;R.notes=JSON.parse(NT)||undefined;let e='';try{__A.openRoom?.('gl1');__A.go('routine','gl1')}catch(x){e=x.message}
    const c=document.querySelector('.card.aim'),aim=[...c?.children||[]].map(z=>z.innerText);let say='',row='',tell='',items=[];try{[...document.querySelectorAll('#routine button')].find(b=>/Make this my plan/.test(b.innerText))?.click();const gg=R.goals[0],r=R.routines.gl1;if(r){items=r.items.map(z=>z.id);say=__G.step(gg).say||'';row=__G.aimRow(gg)?.innerText||'';tell=__G.told(gg).main_thing_now||''}}catch(x){e+=' '+x.message}
    o.push({g:g.id,i,aim,say,row,tell,e,items,t:__G.aimText(G1,i)})})}return o},day(20));
  let held=0,cards=0,part=0;for(const x of l){n++;const a=x.aim.join(' | '),h=/really about/.test(a);if(x.e)B(f,x.g,x.i,'error',x.e);if(!x.aim.length)continue;cards++;if(h)held++;else if(/\| Not .* for now\./.test(a))part++;
   if(h&&(/main thing today/i.test(x.say)||x.row||x.tell&&!/^waits/.test(x.tell)))B(f,x.g,x.i,'the plan leaves it out, another place asks for it |',x.say,'|',x.row,'|',x.tell);
   if(h&&x.items.length===1&&/and the rest of this list/.test(a))B(f,x.g,x.i,'"the rest of this list" with one exercise');
   if(f==='none'&&h)B('nobody has a reason to wait here',x.g,x.i,a.slice(0,200));
   if(re&&!h&&re.test(x.t)&&!fine?.test(x.t)&&!/Squeeze before a cough|bike or swim for fitness/.test(x.t)&&!/Not .* for now\./.test(a)&&!/It needs|Until you have|This needs/.test(a))B(f,x.g,x.i,x.t)}
  console.log(f.padEnd(14),'cards',cards,'wait',held,'one of the choices is left out',part)}
 for(const e of new Set(errs))B('ERR',e.slice(0,300));console.log(`asks12: ${n} parts, bad ${bad}`)}).then(e=>e?.length&&console.log('ERR',e.slice(0,3)));
