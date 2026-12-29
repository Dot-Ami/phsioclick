// GL=1 node screens.cjs light|dark prefix screens(comma): pictures of whole screens of the app at 390 x 844. screens: body issues today links space ex:<Exercise name>
process.env.GL='1';const {run,seed}=require('../tests/h.cjs'),{three,chats}=require('../tests/three.cjs');const [,,mode='light',pre='s',list='body,issues,today,links']=process.argv,W=+process.env.W||390,Hh=+process.env.H||844;
(async()=>{const e=await run(async p=>{p.setDefaultTimeout(20000);await p.emulateMedia({colorScheme:mode});await seed(p,{rec:three(),chat:undefined,chats:chats()});await p.evaluate(v=>{HUMAN.sharp=v},+(process.env.SHARP??1));await p.waitForFunction(()=>document.querySelector('#body.d3'),{timeout:20000});await p.waitForTimeout(2500);
 for(const s of list.split(',')){const f=`${__dirname}/../pics/${pre}_${mode[0]}_${s.replace(/\W+/g,'_')}.png`;try{
  if(s==='body'){await p.click('nav [data-go=body]');await p.waitForTimeout(3500)}
  else if(s.startsWith('ex:')){await p.click('nav [data-go=learn]');await p.click('.tabs button:has-text("Exercises")');await p.fill('#learn input[type=search]',s.slice(3));await p.waitForTimeout(300);await p.locator('#learn .item').first().click();await p.waitForTimeout(6000)}
  else if(s==='space'){await p.click('nav [data-go=issues]');await p.locator('#issues .ihead').first().click();await p.waitForTimeout(3500)}
  else if(s==='session'){await p.click('nav [data-go=today]');await p.locator('#today button:has-text("Start")').first().click();await p.waitForTimeout(7000)}
  else if(s==='list'){await p.click('nav [data-go=learn]');await p.click('.tabs button:has-text("Exercises")');await p.waitForTimeout(6000)}
  else if(s==='routine'){await p.click('nav [data-go=issues]');await p.locator('#issues .ihead:has-text("shoulder")').first().click();await p.locator('button:has-text("Routine")').first().click();await p.waitForTimeout(6000)}
  else{await p.click(`nav [data-go=${s}]`);await p.waitForTimeout(5000)}
  await p.screenshot({path:f});console.log(f)}catch(x){console.log('FAIL',s,x.message.slice(0,200));await p.screenshot({path:f})}
  if(s.startsWith('ex:'))await p.keyboard.press('Escape').catch(()=>{}),await p.evaluate(()=>history.back()).catch(()=>{}),await p.waitForTimeout(300)}
},{w:W,h:Hh});console.log(e.length?e:'no errors')})();
