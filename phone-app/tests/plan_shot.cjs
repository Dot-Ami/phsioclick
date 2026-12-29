// Pictures of goal plans. node plan_shot.cjs <out folder> [names]   SITE=<site> W=390 DARK=1 BIG=1
const {HOOK,go,mk,me,put,W,open}=require('./goal2.cjs'),{run,day}=require('./h.cjs');const [out,...only]=process.argv.slice(2),w=+process.env.W||390,tag=w+(process.env.DARK?'d':'')+(process.env.BIG?'b':'');
const G=(id,n,o={},r={})=>me({goals:[go({goal:id,n,at:day(1),stepAt:day(1),...o})],prefs:{norm:'m',kit:['dumbbell','band']},...r});
const S={
 async pull(p){await put(p,G('g_pullup_first','Do my first pull-up'));await open(p,'Plan')},
 async pull2(p){await S.pull(p);await p.click('#routine button:has-text("Make this my plan")');await W(p)},
 async run5(p){await put(p,G('g_run_5k_first','Run my first 5 km'));await open(p,'Plan');await p.click('#routine button:has-text("Make this my plan")');await W(p)},
 async mara(p){await put(p,G('g_marathon_first','Run my first marathon',{step:1,did:[{at:day(8),p:1,n:1,km:9}]},{prefs:{norm:'m',kit:['dumbbell','band'],runs:{m:45,at:day(1)}}}));await open(p,'Plan');await p.click('#routine button:has-text("Make this my plan")');await W(p)},
 async sleep(p){await put(p,G('g_sleep_better','Sleep better'));await open(p,'Plan');await p.click('#routine button:has-text("Make this my plan")');await W(p)},
 async today(p){await S.sleep(p);await p.click('nav [data-go=today]');await W(p)},
 async goals(p){await S.sleep(p);await p.click('nav [data-go=goals]');await W(p)},
 async over(p){await S.pull2(p);await p.click('.itabs button:has-text("Overview")');await W(p)},
 async play(p){await S.run5(p);await p.locator('#routine button:has-text("Start")').first().click();await W(p,700)},
 async can(p){await S.pull(p);await p.click('#routine button:has-text("Make this my plan")');await W(p);await p.evaluate(d=>{const g=__A.rec.goals[0],r=__A.rec.routines.gl1;g.goal='g_plank_minute';g.n='Hold a plank for one minute';g.step=2;g.stepAt=d;delete __A.rec.routines.gl1;const b=__G.build(g);__A.rec.routines.gl1={...b,id:'r1',at:d};for(const x of b.items)if(x.id==='plank'){x.secs=x.hi=60;x.ok=1}__A.save()},day(40));await open(p,'Plan')}
};
run(async p=>{p.on('pageerror',e=>console.log('ERR',e.message));await p.setViewportSize({width:w,height:844});if(process.env.DARK)await p.emulateMedia({colorScheme:'dark'});await p.addInitScript(HOOK);if(process.env.BIG)await p.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{document.documentElement.style.fontSize='130%'}));
 for(const k of only.length?only:Object.keys(S)){await S[k](p);const h=await p.evaluate(()=>{const s=document.querySelector('#play,.screen.on,main')||document.body;return {w:document.documentElement.scrollWidth,h:Math.max(document.documentElement.scrollHeight,s.scrollHeight)}});if(h.w>w)console.log('SIDEWAYS',k,h.w);await p.setViewportSize({width:w,height:+process.env.H||Math.min(3200,Math.max(844,h.h+80))});await W(p,300);await p.screenshot({path:`${out}/${k}_${tag}.png`});await p.setViewportSize({width:w,height:844})}},{}).then(e=>e?.length&&console.log('errs',e));
