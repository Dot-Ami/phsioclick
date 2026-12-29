// The card "The main thing now" never tells somebody to do an exercise that a rule leaves out for them, and one plan says "leans on it most" once. All goals, first and second part. node aim10.cjs [from] [to]  SITE=<site>
const {HOOK,go,mk,me,put}=require('./goal2.cjs'),{run,day}=require('./h.cjs');const [a=0,b=999]=process.argv.slice(2),risk=(k,t)=>({[k]:{t,at:day(3),w:1}}),STEPS=[0,1,2,3];
run(async p=>{await p.addInitScript(HOOK);const errs=[];p.on('pageerror',e=>errs.push(e.message));await put(p,me());const ids=await p.evaluate(()=>KB.goals.list.map(g=>g.id));let n=0,bad=0,held=0;const seen=[];
 for(const [who,risks,re] of [['weak bones',risk('bones','My T score is minus 3'),/\b(jump|hop|sprint|tackl|contact|run)/i],['blood thinner',risk('blood','I take eliquis'),/\b(tackl|contact|sparring)/i],['heart failure',risk('heart','heart failure'),/\b(jump|sprint|tackl|goal pace|hard\b)/i],['fit',null,null]])for(const id of ids.slice(+a,+b))for(const step of STEPS){if(!await p.evaluate(([id,s])=>!!KB.goals.goals[id].path?.[s],[id,step]))continue;
  await p.evaluate(([id,step,risks,d])=>{const r=__A.rec;r.goals=[{id:'gl1',goal:id,n:'x',st:'on',at:d,stepAt:d,step,t:1,hue:4}];r.routines={};if(risks)r.risks=risks;else delete r.risks;__A.save();__A.openRoom?.('gl1');__A.go('routine','gl1')},[id,step,risks,day(20)]).catch(e=>errs.push(id+' '+e.message.slice(0,200)));await p.waitForTimeout(25);
  const x=await p.evaluate(()=>{const c=document.querySelector('.card.aim');return{aim:[...c?.children||[]].slice(0,5).map(e=>e.innerText).join('\n'),page:document.querySelector('#routine')?.innerText||''}});n++;
  const most=(x.page.match(/This goal leans on it most/g)||[]).length;if(most>1){bad++;console.log('BAD twice',who,id,step)}
  const wait=/really about/.test(x.aim),line=x.aim.replace(/\n+/g,' | ');if(wait){held++;if(seen.length<+(process.env.SHOW||3))seen.push(`${who} ${id} ${step}: ${line}`)}
  if(re&&!wait&&re.test(x.aim)&&!/\bNot .* for now\./.test(x.aim)&&!/Squeeze before a cough/.test(x.aim)&&!/It needs|Until you have|This needs/.test(x.aim)){bad++;console.log('BAD',who,id,step,line.slice(0,260))}
  if(who==='fit'&&wait){console.log('LOOK fit',id,step,x.aim.replace(/\n+/g,' | ').slice(0,200))}
 }
 console.log(seen.join('\n'));for(const e of new Set(errs)){bad++;console.log('ERR',e.slice(0,300))}console.log(`aim10: ${n} pages, waits ${held}, bad ${bad}`)});
