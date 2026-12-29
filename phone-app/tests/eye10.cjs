// Pictures of the main screens with goals and issues together: GL=1 WAIT=15000 node eye10.cjs <light|dark> <out dir>
const {run,seed,st,rec,knee,shin,rt,ses,day,issue}=require('./h.cjs');const [scheme='light',out=__dirname+'/out/eye']=process.argv.slice(2);require('fs').mkdirSync(out,{recursive:true});
run(async p=>{p.setDefaultTimeout(15000);const W=t=>p.waitForTimeout(t),shot=async n=>{await W(process.env.GL?1500:300);await p.screenshot({path:`${out}/${scheme[0]}_${n}.png`})};
 const R=rec([knee(),shin()],{age:55,prefs:{norm:'m',band:'mid',kit:['band','dumbbell'],ageKey:'a50',level:'beginner'},risks:{bones:{t:'My T score is minus 3',at:day(3),w:1}},goals:[{id:'g1',goal:'g_pushup_first',at:day(3),st:'on',step:0},{id:'g2',goal:'g_run_5k_first',at:day(3),st:'on',step:0}],marks:[],routines:{c1:rt()},sessions:ses([5,3])});
 await seed(p,{rec:R,chat:undefined,chats:{gen:[],c1:[],g1:[]}});await W(process.env.GL?6000:300);await shot('body');
 for(const s of ['today','goals','issues','links','learn']){const b=p.locator(`nav [data-go=${s}]`);if(!await b.count())continue;await b.click();await shot(s)}
 await p.evaluate(()=>document.querySelector('nav [data-go=goals]').click());await W(300);const g=p.locator('#goals .ihead, #goals .iss').first();if(await g.count()){await g.click();await shot('goal');const t=p.locator('.itabs button:has-text("Plan")');if(await t.count()){await t.first().click();await shot('plan')}}
 await issue(p,'knee','Chat');await p.fill('#box','the chiro cracked my neck this morning and now i have the worst headache ever');await p.locator('#go, .say form button[type=submit], .say form button').last().click();await W(900);await shot('warn');
},{w:390,h:844,scheme}).then(e=>{console.log(e.length?e:'no errors');process.exit(0)});
