// Pictures of the pages of this part. node lk_look.cjs [w] [scheme] [font] [tag]
const run=require('./run.cjs'),{seed,rec,knee,day}=require('./h.cjs');const[w=390,scheme='light',font='',tag='']=process.argv.slice(2),O=__dirname+'/lk/p/',T=`${w}${scheme[0]}${font?'x':''}${tag}_`;
const big=async p=>{if(font){await p.evaluate(f=>{document.documentElement.style.fontSize=f+'px'},font);await p.waitForTimeout(250)}};
(async()=>{const e=await run(async p=>{let n=0;const only=process.env.ONLY?.split(',');const shot=async(name,full=1)=>{await big(p);await p.waitForTimeout(250);if(only&&!only.includes(name))return;
   // the whole page in one picture: the scrolling box is made as high as its content
   const el=await p.evaluate(()=>{const c=[...document.querySelectorAll('.page .pbody, #links, #goals, #space, #body')].filter(x=>x.offsetParent&&x.scrollHeight>200).pop();return c?[c.className||c.id,c.scrollHeight,c.clientHeight]:null});
   await p.screenshot({path:O+T+name+'.png'});if(full&&el){const H=Math.min(3600,el[1]+200);await p.setViewportSize({width:+w,height:H});await p.waitForTimeout(350);await p.screenshot({path:O+T+name+'_full.png'});await p.setViewportSize({width:+w,height:844});await p.waitForTimeout(150)}
   const sw=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);if(sw[0]>sw[1])console.log('SIDEWAYS',name,sw)};
  const R0=rec([],{prefs:{kit:['band','bar']}}),R1=rec([knee()],{age:34,prefs:{norm:'m',kit:['band','bar']},goals:[{id:'g1',goal:'g_pullup_first',at:day(3),st:'on',step:0}],routines:{}});
  const links=async()=>{await p.click('nav [data-go=links]');await p.waitForTimeout(500)},sys=async()=>{await links();await p.click('.sytabs button:last-child');await p.waitForSelector('.syask',{timeout:20000});await p.waitForTimeout(500)};
  await seed(p,{rec:R0});await links();await shot('links_empty');await sys();await shot('sys_empty');
  await p.evaluate(()=>__A.sys.open('m:side_glutes'));await p.waitForTimeout(500);await shot('muscle');await p.evaluate(()=>__A.sys.open('nrv:sciatic'));await p.waitForTimeout(700);await shot('nerve');await p.evaluate(()=>__A.sys.open('nrv:sural'));await p.waitForTimeout(700);await shot('skinnerve');
  const lib=await p.evaluate(()=>!!(__A.lib||__A.big));if(lib){await p.evaluate(()=>(__A.lib||__A.big).open('hd_migraine'));await p.waitForTimeout(900);await shot('prob')}else console.log('no library handle');
  await seed(p,{rec:R0});await sys();await p.evaluate(()=>{const d=__A.sys.answerFor('antiinf','hd_migraine'),b=document.querySelector('#links');b.replaceChildren(d);b.scrollTop=0});await shot('ans');
  await seed(p,{rec:R1});await sys();await shot('sys_own');
  await seed(p,{rec:R0});await p.click('nav [data-go=goals]');await p.waitForTimeout(300);await shot('goals_empty');
  await p.evaluate(()=>__A.goals.about(GOALDATA.goals.find(g=>g.id==='g_pullup_first')));await p.waitForTimeout(400);await shot('goal_before');
  await seed(p,{rec:R1});await p.click('nav [data-go=goals]');await p.locator('#goals .ihead').first().click();await p.waitForTimeout(400);await shot('goal_after');await p.locator('.card.next .go').first().click();await p.waitForTimeout(400);await shot('test');
 },{w:+w,h:w<370?740:844,scheme});console.log('errors',e)})();
