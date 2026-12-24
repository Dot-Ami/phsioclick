// shared helpers for page walks (first lines copied from ../r4.cjs)
const {run,drive}=require('./drive.cjs');const day=d=>new Date(Date.now()-(d||0)*864e5).toISOString().slice(0,10);
const seed=async(p,o)=>{await p.evaluate(d=>localStorage.setItem('dot-body-trial-1',JSON.stringify(d)),{at:Date.now(),chat:[],...o});await p.reload();await p.waitForTimeout(350)};
const st=p=>p.evaluate(()=>{const {chat,rec,busy}=__s();return JSON.parse(JSON.stringify({chat,rec,busy:!!busy}))});const txt=p=>p.locator('#log').innerText();
const nav=(p,n)=>p.click(`nav button:has-text("${n}")`).then(()=>p.waitForTimeout(150));
const say=async(p,t)=>{await nav(p,'Coach');await p.fill('#box',t);await p.click('#sendb');await p.waitForTimeout(500)};
const card=(p,t)=>p.locator('#log .card').last().locator(`button:has-text("${t}")`).first().click().then(()=>p.waitForTimeout(150));
const rec=(c,o={})=>({v:1,hello:day(5),complaints:[].concat(c),tests:[],notes:[],tries:[],prefs:{},nopress:'no',health:'ok',safety:Object.fromEntries([].concat(c).map(c=>[c.region,{at:day(),for:[].concat(o.complaints||c).map(x=>x.id),none:true}])),sessions:[],...o});
const knee=(o={})=>({id:'c1',title:'Left knee, aches',region:'knee',side:'left',zones:['knees|left'],status:'active',feel:['aches'],a:{onset:'load',since:'weeks',worse:['stairs'],where:['area'],settle:'hours',rest:'no',morning:'fine',age:'mid',limit:'Stairs',tried:['none'],puffy:'no'},scores:[{at:day(3),pain:5}],judged:day(),offered:day(),at:day(3),limit:'Stairs',...o});
const shin=(o={})=>knee({id:'s1',title:'Left shin, aches',region:'shin',side:'left',zones:['tibialis|left'],a:{onset:'load',since:'weeks',worse:['run'],where:['finger','shin'],settle:'hours',rest:'no',morning:'fine',age:'u45',limit:'Running',tried:['none']},limit:'Running',...o});
const rt=(o={})=>({id:'r1',cid:'c1',title:'Left knee routine',items:[{id:'split_squat',sets:3,reps:10,side:'each'},{id:'step_up',sets:3,reps:10,side:'each'},{id:'glute_bridge',sets:3,reps:10}],days:'3 days a week',touch:'low',cap:5,at:day(20),keep:'',recheck:{test:null,days:14},main:'load',from:3,lvl:3,...o});
const ses=(l,o={})=>l.map(d=>({at:day(d)+'T10:00:00Z',rid:'r1',cid:'c1',res:[{id:'glute_bridge',felt:'fine'}],next:'fine',...o}));
// answers cards until a plan, stop, or nothing to click. ans: question key -> label
const walk=async(p,ans={},n=20,stop=['stop'])=>{const seen=[];for(let i=0;i<n;i++){const m=(await st(p)).chat.at(-1);if(!m||stop.includes(m.who)||m.who==='plan')break;
  if(m.who==='safety'&&!m.done){const L=p.locator('#log .card').last();for(const t of ans.safety||[]){const lab=L.locator('label',{hasText:t});if(await lab.count())await lab.first().click()}await L.locator('button.go').click()}
  else if(m.who==='q'){if(m.k==='pain'&&ans.pain==null)ans={...ans,pain:2};const a=[].concat(ans[m.k]??'Skip');const L=p.locator('#log .card').last();if(m.k==='pain'&&ans.pain!=null)await L.locator('button').filter({hasText:new RegExp('^'+ans.pain+'$')}).click();else{for(const x of a)await L.locator(`button:has-text("${x}")`).first().click();const nx=L.locator('button:has-text("Next")');if(a[0]!=='Skip'&&await nx.count()&&await nx.isEnabled())await nx.click()}seen.push(m.k+'='+(m.k==='pain'?ans.pain:a.join('+')))}
  else if(m.who==='yn'&&m.ask==='limok'&&!m.done){await p.locator('#log .card').last().locator('button.go:not(.alt)').click();seen.push('limok')}else if(m.who==='test')await card(p,'Skip');else if(m.who==='health')await card(p,'No, none');else if(m.who==='presschk'||m.who==='worry')await card(p,'None of these');else if(m.who==='next')await p.locator('#log button.go:not(.alt)').last().click();else break;await p.waitForTimeout(170)}return seen};
const plans=s=>s.chat.filter(m=>m.who==='plan').map(m=>({title:m.plan.title,lvl:m.plan.lvl,items:m.plan.items.map(x=>`${x.id} ${x.sets}x${x.reps||x.secs+'s'}`).join(', '),cap:m.plan.cap,keep:m.plan.keep,done:m.done}));
const playing=async p=>await p.locator('#play').count()?(await p.locator('#play h1').innerText()):null;
const says=s=>s.chat.filter(m=>['app','stop','sys'].includes(m.who)).map(m=>m.who+': '+(m.text||m.why));
const routine=async p=>{await nav(p,'Routine');return (await p.locator('#routine').innerText()).replace(/\n+/g,' | ')};
module.exports={run,drive,day,seed,st,txt,nav,say,card,rec,knee,shin,rt,ses,walk,plans,playing,says,routine};
