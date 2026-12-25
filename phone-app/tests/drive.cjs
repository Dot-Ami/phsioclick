// Drives the real page: answers whatever card is last, by question key. ans[k] = label start(s).
const run=require('./run.cjs');
async function drive(p,ans,{until='plan',log=false,max=60}={}){const seen=[];
 for(let i=0;i<max;i++){const m=await p.evaluate(()=>{const {chat,rec,busy}=__s();const m=chat.at(-1);return m&&{who:m.who,k:m.tk||m.k||'',done:m.done||null,busy:!!busy,id:m.id,way:m.tid&&rec.tries.find(t=>t.id===m.tid)?.way}});
  if(!m||m.busy){await p.waitForTimeout(60);continue}
  if(m.who===until&&!m.done)break;const card=p.locator('#log .card').last();
  const bs=await card.locator('button').allTextContents();const pick=async l=>{const b=bs.find(b=>b.toLowerCase().startsWith(l.toLowerCase()));if(!b)throw Error(`no "${l}" in ${m.who}.${m.k}: ${bs.join(' / ')}`);await card.locator('button').nth(bs.indexOf(b)).click()};
  if(['safety'].includes(m.who)){await p.locator('#log button:has-text("None of these")').last().click()}
  else if(m.who==='health'){await pick('No, none')}else if(m.who==='presschk'){await pick(ans.presschk||'None of these')}
  else if(m.who==='q'){const a=[].concat(ans[m.k]??'Skip');for(const x of a)await pick(x);if(bs.includes('Next')&&a[0]!=='Skip')await pick('Next');seen.push(m.k)}
  else if(m.who==='try'){await pick(ans[m.way+'.'+m.k]||ans['try.'+m.k]||'Skip');seen.push(m.way+'.'+m.k)}
  else if(m.who==='test'){const a=ans['t.'+m.id]||'Skip';await pick(a)}
  else if(m.who==='yn'&&m.done==null&&(await card.locator('details.more input[type=checkbox]').count())){await card.locator('button.go:not(.alt)').click();seen.push('limok')}
  else if(m.who==='next'){const l=p.locator('#log button.go:not(.alt)').last();seen.push('['+await l.textContent()+']');await l.click()}
  else {await p.waitForTimeout(80);if(log)console.log('waiting on',m.who)}
  await p.waitForTimeout(50)}
 return seen}
async function tapBody(p,x,y,feels=['Tight'],pain=5){await p.click('text=Got it',{timeout:1500}).catch(()=>{});if(!await p.locator('#map').isVisible()){await p.click('nav [data-go=body]');await p.waitForTimeout(150)}const m=await p.locator('#map').boundingBox();await p.mouse.click(m.x+m.width*x,m.y+m.height*y);await p.waitForTimeout(350);for(const f of feels)await p.click(`.sheet button:has-text("${f}")`);await p.fill('#pain',String(pain)).catch(()=>{});await p.click('text=Ask my coach about it');await p.waitForTimeout(200)}
module.exports={run,drive,tapBody,shot:(p,n,o)=>p.screenshot({path:`${__dirname}/s_${n}.png`,...o})};
