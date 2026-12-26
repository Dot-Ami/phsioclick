// A first walk through the goals, with pictures. node goal_walk.cjs
const {seed,run,st,day,knee,rec,through}=require('./h.cjs'),{three,chats}=require('./three.cjs');const W=(p,t=250)=>p.waitForTimeout(t),D='out/goal/';
const shot=async(p,n)=>{await W(p,process.env.GL?2500:300);await p.screenshot({path:D+n+'.png'})};
run(async p=>{p.on('pageerror',e=>console.log('pageerror',e.message,(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|Failed to load/.test(m.text()))console.log('console',m.text().slice(0,300))});
 await seed(p,{rec:three({age:'u45',safety:{shoulder:{at:day(),for:['sh'],none:true},back:{at:day(),for:['bk'],none:true}}}),chat:undefined,chats:chats()});
 await p.click('nav [data-go=goals]');await shot(p,'1_empty');await p.click('#goals button:has-text("Pick a goal")');await shot(p,'2_pick');
 await p.fill('.page input[type=search]','push-up').catch(async()=>{console.log('no search field',await p.locator('body').innerText().then(t=>t.slice(0,300)))});await shot(p,'3_find');
 await p.locator('.goalrow').first().click();await shot(p,'4_about');console.log((await p.locator('.goalrow, .pbody').last().innerText()).slice(0,900));
 await p.click('button:has-text("Make this my goal")');await shot(p,'5_setup');
 for(const t of ['Women','Dumbbells'])await p.locator(`button.chip:text-is("${t}")`).click().catch(e=>console.log('chip',t,e.message.slice(0,80)));await p.click('button:text-is("Done")');await shot(p,'6_over');console.log((await p.locator('#space').innerText()).slice(0,1500));
 await p.click('.itabs button:has-text("Plan")');await shot(p,'7_plan');console.log((await p.locator('#routine').innerText()).slice(0,1500));
 await p.click('#routine button:has-text("Make this my plan")').catch(e=>console.log('no plan button'));await shot(p,'8_plan2');await p.click('.itabs button:has-text("Progress")');await shot(p,'9_prog');await p.click('.itabs button:has-text("Chat")');await shot(p,'10_chat');await p.click('nav [data-go=today]');await shot(p,'11_today');await p.click('nav [data-go=goals]');await shot(p,'12_goals');const s=await st(p);console.log(JSON.stringify(s.rec.goals),JSON.stringify(s.rec.routines[s.rec.goals[0].id]).slice(0,900),s.room);
},{});
