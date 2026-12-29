// Danger-1 to danger-16 of round 2: one check per fault, on the roads a person takes. S=1,2 runs only those parts.
const {run,seed,st,rec,knee,shin,rt,ses,day,issue}=require('./h.cjs'),TH=require('./three.cjs'),W1=require('./lib_safe.cjs')(),K=W1.KNOW;
let ok=0,bad=0;const t=(n,c,x)=>{if(c)ok++;else{bad++;console.log('BAD',n,x==null?'':String(typeof x==='string'?x:JSON.stringify(x)).slice(0,260))}};
const want=(process.env.S||'').split(',').filter(Boolean),L=[],sec=(n,f)=>{if(!want.length||want.includes(String(n)))L.push([n,f])};
const W=(p,ms=200)=>p.waitForTimeout(ms),txt=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s);return e?e.innerText.replace(/\n+/g,' | '):''},s);
const type=async(p,x,ms=450)=>{await p.fill('#box',x);await p.click('#sendb');await W(p,ms)};
const gen=async p=>{await p.click('nav [data-go=issues]');await p.locator('#issues button:has-text("General chat")').first().click();await W(p,150)};
const tap=async(p,x,s='#coach')=>{await p.locator(`${s} button:visible`,{hasText:x}).last().click();await W(p,250)};
const pauses=p=>p.evaluate(()=>Object.fromEntries(Object.entries(__s().rec.routines).map(([k,r])=>[k,window.WHY.pause(__s().rec,r)?.say||''])));
const three=async(p,o={})=>seed(p,{rec:TH.three(o),chat:undefined,chats:TH.chats()});
const record=async(p,x)=>{await p.click('nav [data-go=record]').catch(()=>p.click('nav button:has-text("You")'));await W(p,150)};
const page=(f,o={})=>async()=>{const e=await run(f,{mock:false,...o});t('no page errors',!e.length,e)};
// A shin without the sign of one sore spot on the bone, so nothing holds it back before the test begins.
const calf=()=>{const c=shin();c.a.where=['area'];return c};
const foot=(o={})=>knee({id:'ft',title:'Left foot, aching',region:'shin',side:'left',zones:['feet|left'],a:{onset:'load',since:'weeks',worse:['run'],where:['area','sole'],settle:'hours',rest:'no',morning:'fine',age:'u45',limit:'Running',tried:['none']},...o});
const wrist=(o={})=>knee({id:'wr',title:'Right wrist, aching',region:'arm',side:'right',zones:['hands|right'],a:{onset:'load',since:'weeks',worse:['grip'],where:['area'],settle:'hours',rest:'no',morning:'fine',age:'mid',limit:'Gripping',tried:['none']},...o});
const footR={ft:rt({id:'rf',cid:'ft',title:'Left foot routine',items:[{id:'calf_raise',sets:2,reps:10},{id:'sole_stretch',sets:2,secs:30}],lvl:1,touch:'high',at:day(6)})};
const plan=()=>rec([foot(),wrist()],{routines:{...footR,wr:rt({id:'rw',cid:'wr',title:'Right wrist routine',items:[{id:'wrist_hold',sets:2,secs:20}],lvl:1,touch:'high',at:day(6)})}});

// ---------- 1: a break they know about ----------
sec(1,async()=>{
  const f=x=>(K.breaks?.(x)||[]).map(b=>`${b.old?'old':b.st}/${b.region}/${b.side}`).join();
  for(const[x,y]of[['the xray showed a break in my wrist','found/arm/'],['i broke my left foot 3 weeks ago','found/shin/left'],['mri showed a stress fracture','found/null/'],['my foot is broken','found/shin/'],['Fractured left wrist, in a cast','found/arm/left'],['two broken ribs','found/chest/'],['the scan found a hairline fracture in my left shin','found/shin/left'],['i think i broke my toe','ask/shin/'],['my left foot has a stress fracture and my right shoulder hurts','found/shin/left'],['broke my wrist in 2015','old/arm/'],['broke my collarbone as a kid','old/shoulder/'],['my ankle was broken when i was 12','old/shin/'],['xray was clear, nothing broken',''],['no fracture in my foot, they said',''],['i need a break from running because my knee hurts',''],['my dad broke his hip',''],['broke my PR on squats and now my back hurts',''],['i cracked my back this morning',''],['the band snapped and hit my wrist',''],['what is a stress fracture?',''],['my legs are broken after leg day',''],['the doctor ruled out a fracture','']])t('1 words: '+x,f(x)===y,f(x));
  await page(async p=>{
    await seed(p,{rec:plan(),chat:undefined,chats:{gen:[],ft:[],wr:[]}});await issue(p,'foot','Chat');await type(p,'i broke my left foot 3 weeks ago');
    let s=await st(p),c=s.rec.complaints[0];t('1 chat: the bone of that issue is found',c.bone==='found',c.bone);t('1 chat: asks at once whether a doctor allows load',/Has a doctor said/.test(await txt(p,'#coach')),(await txt(p,'#coach')).slice(-300));
    let z=await pauses(p);t('1 the foot routine waits',/break in your left foot/.test(z.ft),z);t('1 the wrist routine goes on',!z.wr,z);
    await issue(p,'foot','Routine');t('1 no Start on the foot routine',!await p.locator('#routine button:visible',{hasText:/^Start/}).count());
    await issue(p,'foot','Chat');await tap(p,'Yes, I can do everything');s=await st(p);t('1 a yes heals it',s.rec.complaints[0].bone==='healed',s.rec.complaints[0].bone);
  })();
  await page(async p=>{ // from the general chat, about another issue: a card there, the question in its chat
    await seed(p,{rec:plan(),chat:undefined,chats:{gen:[],ft:[],wr:[]}});await gen(p);await type(p,'the xray showed a break in my wrist');
    let s=await st(p);t('1 general: goes to the wrist',s.rec.complaints[1].bone==='found'&&!s.rec.complaints[0].bone,s.rec.complaints.map(c=>c.bone));t('1 general: points to it',s.chats.gen.some(m=>m.who==='rooms')&&s.chats.wr.some(m=>m.who==='yn'&&m.ask==='bone'));
    let z=await pauses(p);t('1 the wrist routine waits, the foot goes on',!!z.wr&&!z.ft,z);
  })();
  await page(async p=>{ // a break of a part with no issue holds what uses it
    await three(p);const z0=await pauses(p);await gen(p);await type(p,'mri says i have a fractured left elbow');let z=await pauses(p);t('1 no issue: shoulder and hands-and-knees routines wait',/break in your left elbow/.test(z.sh)&&/break in your left elbow/.test(z.bk),z);
    t('1 no issue: asks',/Has a doctor said you can put load on your left elbow again/.test(await txt(p,'#coach')));await tap(p,'It healed long ago');z=await pauses(p);t('1 no issue: long healed lets go',z.sh===z0.sh&&z.bk===z0.bk,z);
    await type(p,'broke my foot in 2015');const s=await st(p);z=await pauses(p);t('1 long ago changes nothing',z.sh===z0.sh&&z.bk===z0.bk&&!Object.values(s.rec.risks||{}).some(x=>!x.off&&x.st),s.rec.risks);
    await tap(p,'None of these');await type(p,'I broke my left foot 3 weeks ago');z=await pauses(p);t('1 no issue: a leg break stops what is done standing',!!z.sh&&!!z.bk,z);await tap(p,'No, it still has to heal');z=await pauses(p);t('1 no issue: still waits after no',!!z.sh,z);
    await p.click('nav [data-go=today]');await W(p);t('1 today has no Start for them',!await p.locator('#today button:visible',{hasText:/^Start/}).count());
  })();
  await page(async p=>{ // two that fit: which one?
    await seed(p,{rec:rec([knee({id:'a1',title:'Left foot, aching',region:'shin',side:'left',zones:['feet|left']}),knee({id:'a2',title:'Right foot, aching',region:'shin',side:'right',zones:['feet|right']})],{routines:{a1:rt({id:'q1',cid:'a1',items:[{id:'calf_raise',sets:2,reps:10}]}),a2:rt({id:'q2',cid:'a2',items:[{id:'sole_stretch',sets:2,secs:30}]})}}),chat:undefined,chats:{gen:[],a1:[],a2:[]}});await gen(p);await type(p,'xray came back, my foot is fractured');
    let z=await pauses(p);t('1 two fit: both wait',!!z.a1&&!!z.a2,z);await tap(p,'Right');const s=await st(p);t('1 two fit: goes to the one they pick',s.rec.complaints[1].bone==='found'&&!s.rec.complaints[0].bone,s.rec.complaints.map(c=>c.bone));t('1 two fit: then asks about load',s.chats.a2.some(m=>m.ask==='bone'&&!m.done));
  })();
  await page(async p=>{ // the same on the You page
    await seed(p,{rec:plan(),chat:undefined,chats:{gen:[],ft:[],wr:[]}});await p.evaluate(()=>window.__bridge?.after?.('x'));await record(p);await W(p);const b=p.locator('#record button:visible',{hasText:/^Add/}).first();t('1 record has a form',await b.count()>0);
    if(await b.count()){await b.click();await W(p);await p.locator('#record input:visible,#record textarea:visible').first().fill('Broke my left foot 3 weeks ago');await p.locator('#record button:visible',{hasText:/^Save/}).first().click();await W(p,500);const s=await st(p);t('1 record: the bone counts',s.rec.complaints[0].bone==='found',s.rec.complaints[0].bone);t('1 record: asks at once',s.chats.ft.some(m=>m.ask==='bone'&&!m.done))}
  })();
  await page(async p=>{ // broken yesterday and nobody has looked
    await three(p);await gen(p);await type(p,'i broke my wrist yesterday');const s=await st(p);t('1 a break from yesterday is a same-day warning',s.rec.stop?.level==='today',s.rec.stop);
  })();
});

// ---------- 6: a bone that may have a stress fracture ----------
sec(6,async()=>{
  await page(async p=>{
    const s0=rec([shin(),wrist()],{routines:{s1:rt({id:'rs',cid:'s1',title:'Left shin routine',items:[{id:'balance',sets:2,secs:20,side:'each'},{id:'glute_bridge',sets:2,reps:8}],lvl:1,touch:'high',at:day(6)}),wr:rt({id:'rw',cid:'wr',items:[{id:'wrist_hold',sets:2,secs:20}],lvl:1,touch:'high',at:day(6)})}});s0.complaints[0].a.where=['area'];
    await seed(p,{rec:s0,chat:undefined,chats:{gen:[],s1:[],wr:[]}});await issue(p,'shin','Chat');await type(p,'there is one small spot on the bone that hurts when i run and press it');let s=await st(p),z=await pauses(p);
    t('6 the warning is raised',s.rec.stop?.level==='book',s.rec.stop);t('6 the bone waits to be checked',s.rec.complaints[0].bone==='ask',s.rec.complaints[0].bone);t('6 its routine waits',!!z.s1,z);t('6 the arm may go on sitting',!z.wr,z);
    await issue(p,'shin','Routine');t('6 no Start for the shin',!await p.locator('#routine button:visible',{hasText:/^Start/}).count());
    const l=await p.evaluate(()=>{const r=__s().rec,f=window.WHY.others({id:'other'},r);return Object.keys(window.PROOF.MV).filter(id=>window.WHY.onFeet(id)&&f(id)?.k!=='bone')});t('6 nothing done standing passes',!l.length,l);
    await issue(p,'shin','Chat');await tap(p,'You misread me');s=await st(p);t('6 misread lets the bone go',!s.rec.complaints[0].bone,s.rec.complaints[0].bone);
  })();
  await page(async p=>{
    const s0=rec([shin()]);s0.complaints[0].a.where=['area'];await seed(p,{rec:s0,chat:undefined,chats:{gen:[],s1:[]}});await issue(p,'shin','Chat');await type(p,'one sore spot on my shin bone hurts when i hop');await tap(p,'I have been seen');const x=await txt(p,'#coach');await p.locator('#coach button:visible',{hasText:'everything'}).last().click().catch(()=>{});await W(p,300);const s=await st(p);t('6 after being seen it asks what they found',s.chat.some(m=>m.ask==='bone'&&!m.done)&&s.rec.complaints[0].bone==='ask',x.slice(-300));
  })();
});

// ---------- 2: bending belongs to the part that is named ----------
sec(2,async()=>{
  const R=x=>[...W1.WHY.readLimits(x)].sort().join(),M=x=>(W1.WHY.limMiss?.(x)||[]).join();
  for(const[x,y]of[['no bending of the knee until friday','knee,squat'],['no bending my knee','knee,squat'],['dont let the knee bend','knee,squat'],['no knee flexion past 90','knee,squat'],['do not bend my hip past 90','hip'],['my hip must not bend past 90','hip'],['no hip bending beyond 90 degrees','hip'],['no bending of the elbow','arm'],['no bending the elbow','arm'],['dont bend my wrist','arm'],['no neck bending','neck'],['no bending of the neck','neck'],['no bending of the hip or knee','hip,knee,squat'],['no bending','bend'],['dont bend forward','bend'],['no bending at the waist','bend'],['no bending over','bend'],['avoid bending my back','bend']])t('2 '+x,R(x)===y,R(x));
  for(const[x,y]of[['no straightening the elbow','elbow'],['no pressure on the wrist','wrist'],['no turning my foot in','foot'],['no weight on my left leg',''],['no lifting with my right arm',''],['no running on that knee',''],['no kneeling on my knee','']])t('2 not understood: '+x,M(x)===y,M(x));
  await page(async p=>{
    await seed(p,{rec:rec([knee()],{routines:{c1:rt({items:[{id:'wall_sit',sets:2,secs:20}],lvl:1,touch:'high'})}}),chat:undefined,chats:{gen:[],c1:[]}});await issue(p,'knee','Chat');await type(p,'my physio said no bending of the knee until friday');await tap(p,'To stay within limits');
    let x=await txt(p,'#coach');t('2 card: one plain sentence',/I will leave out: .*bending my knee/i.test(x),x.slice(-500));t('2 card: the Legs group is open',await p.locator('#coach details[open] summary',{hasText:'Legs'}).count()===1);
    await p.locator('#coach label:visible',{hasText:/^Squats/}).last().click();x=await txt(p,'#coach');t('2 the sentence follows the ticks',!/leave out:[^|]*squats/i.test(x)&&/leave out:[^|]*bending my knee/i.test(x),x.slice(-500));await p.locator('#coach label:visible',{hasText:/^Squats/}).last().click();
    await tap(p,'These are my limits');const z=await pauses(p);t('2 the knee routine waits',!!z.c1,z);const l=await p.evaluate(()=>{const f=window.WHY.others({id:'x'},__s().rec);return ['glute_bridge','wall_sit','sit_to_stand','heel_slide','hamstring_stretch'].filter(i=>!f(i))});t('2 nothing that bends the knee passes',!l.length,l);
  })();
  await page(async p=>{
    await seed(p,{rec:rec([wrist()]),chat:undefined,chats:{gen:[],wr:[]}});await issue(p,'wrist','Chat');await type(p,'doctor said no straightening of the elbow for 3 weeks');if(await p.locator('#coach button:visible',{hasText:'To stay within limits'}).count())await tap(p,'To stay within limits');const x=await txt(p,'#coach');t('2 a part it could not read is asked about',/could not read what is not allowed for your elbow/.test(x),x.slice(-500));
  })();
});

// ---------- 3: off the leg means no move that is done standing ----------
sec(3,async()=>{
  const MI=W1.MOVEINFO,up=id=>/\bstand|walk your feet back/i.test([MI[id]?.setup,MI[id]?.do].flat().join(' ')),sit=id=>/sit or stand/i.test([MI[id]?.setup].flat().join(' '));
  for(const no of['leg','stand']){const f=W1.WHY.others({id:'x'},{complaints:[],limits:{ok:1,no:[no],text:''}}),l=Object.keys(W1.PROOF.MV).filter(id=>up(id)&&!sit(id)&&!f(id));t('3 '+no+': nothing standing passes',!l.length,l);t('3 '+no+': a sitting way stays',!f('band_turnout')&&!f('cross_body')&&!f('chin_tuck'))}
  await page(async p=>{
    const r=TH.three();r.complaints[2]=knee({id:'kn',judged:day(),offered:day()});r.safety={sh:{at:day(),yes:[]},bk:{at:day(),yes:[]},kn:{at:day(),yes:[]}};await seed(p,{rec:r,chat:undefined,chats:{...TH.chats(),kn:[]}});await gen(p);await type(p,'my doctor said no weight on my left leg for 6 weeks');await tap(p,'To stay within limits');await tap(p,'These are my limits');
    const z=await pauses(p);t('3 the standing shoulder routine waits',!!z.sh,z);const s=await p.evaluate(()=>window.WHY.choose?.(__s().rec.complaints[0],__s().rec)?.items?.map(x=>x.id)||window.WHY.seated(__s().rec,window.MOVEINFO.cross_body).setup);t('3 shown sitting',await p.evaluate(()=>/^Sit tall on a chair/.test([].concat(window.WHY.seated(__s().rec,window.MOVEINFO.cross_body).setup)[0])),s);
    await issue(p,'shoulder','Routine');const b=p.locator('#routine button:visible',{hasText:/Show me one that fits|See the new one/});if(await b.count()){await b.click();await W(p,400);const m=p.locator('#coach button:visible',{hasText:'Show me my routine'});if(await m.count()){await m.last().click();await W(p,400)}t('3 the old one cannot be kept',!await p.locator('#coach button:visible',{hasText:'Keep the one I have'}).count());const q=await st(p),pl=q.chats.sh.findLast(m=>m.who==='plan')?.plan.items.map(x=>x.id)||[];t('3 the plan that fits has nothing standing',pl.every(id=>!up(id)||sit(id)),pl)}else t('3 offers one that fits',0,await txt(p,'#routine'));
  })();
});

// ---------- 4: no test and no check before somebody who knows them has said yes ----------
sec(4,async()=>{
  const T=W1.THINK,all=(c,r)=>[Object.keys(K.TESTS).filter(id=>W1.WHY.testOk(c,r,id)),T.every(c,r).map(x=>x.id)];
  for(const c of[knee(),TH.shoulder(),TH.hip({judged:day()}),wrist()]){const[a,b]=all(c,rec([c]));t('4 control: a person without risks has tests and checks, '+c.region,b.length>0&&(a.length>0||c.region==='arm'),[a.length,b.length])}
  for(const[n,x]of[['an operation',{op:{t:'surgery on my knee two weeks ago',at:day()}}],['a pregnancy',{baby:{t:'im 14 weeks pregnant',at:day()}}],['a broken arm',{'brk.wrist.':{t:'x',at:day(),region:'arm',part:'wrist',name:'wrist',st:'found',side:''}}]])for(const c of[knee(),TH.shoulder(),TH.hip({judged:day()}),wrist()]){const r=rec([c],{risks:x}),[a,b]=all(c,r),on=n!=='a broken arm'||['arm','shoulder'].includes(c.region);t(`4 ${n}: ${c.region} ${on?'has no test and no check':'keeps its checks'}`,on?!a.length&&!b.length:a.length||b.length,[a,b].flat().slice(0,6))}
  {const c=knee(),r=rec([c],{risks:{baby:{t:'im 14 weeks pregnant',at:day()}},yes:{baby:{at:day(),v:'ok',w:1}}});t('4 after a yes the checks come back',all(c,r)[1].length>0)}
  for(const[c,x]of[[knee({offered:null}),'i had surgery on my knee two weeks ago'],[TH.shoulder({offered:null}),'i had shoulder surgery 10 days ago'],[knee({offered:null}),'im 14 weeks pregnant']])await page(async p=>{
    await seed(p,{rec:rec([c]),chat:undefined,chats:{gen:[],[c.id]:[]}});await issue(p,c.region,'Chat');await type(p,x);if(await p.locator('#coach button:visible',{hasText:'None of these'}).count())await tap(p,'None of these');
    const s=await txt(p,'#coach');t('4 no test offered: '+x,!/quick test|Check it by hand/.test(s),s.slice(-300));await p.locator('#coach .nextbar button.go').click().catch(()=>{});await W(p,300);const q=await st(p);t('4 no test card: '+x,!q.chat.some(m=>m.who==='test'));
    await issue(p,c.region,'Progress');t('4 no hands-on check: '+x,!await p.locator('#space button:visible',{hasText:/^Do this check/}).count());
  })();
});

// ---------- 5: a fall or a blow of the last days ----------
sec(5,async()=>{
  const KN=W1.KNOW.knock,yes=['i fell yesterday on my left hip and it hurts to walk','fell off my bike this morning and landed on my right shoulder','got kicked in the shin at soccer last night','i dropped a dumbbell on my foot','someone landed on my ankle on saturday','i was in a car accident 2 days ago','i tripped on the stairs and banged my knee','i slipped on ice yesterday','had a bad fall last week','a guy tackled me and my shoulder hurts','i got rear ended on monday, neck is stiff','i hit my elbow on the door just now','bumped my head and my neck hurts','i fell but im fine','took a tumble skiing on sunday, sore hip'],
    no=['i fell asleep on the couch and my neck hurts','my pain fell to 2','i hit legs yesterday','i hit chest and back today','feels like i got hit by a truck','my son fell yesterday and hurt his knee','i fell off a ladder 5 years ago','i had a car accident in 2016','i have a slipped disc','im scared i might fall','my foot fell asleep','i fell a lot as a kid','i got kicked in the shin 3 months ago','leg day kicked my butt','i landed a new job','i dropped the weight to 10 pounds','i crashed early last night','hit a pr on bench','almost fell yesterday'];
  for(const x of yes)t('5 heard: '+x,!!KN?.(x));for(const x of no)t('5 left alone: '+x,!KN?.(x),KN?.(x));
  await page(async p=>{
    const hip=TH.hip({judged:day(),offered:day(),side:'both'}),r=rec([hip,TH.shoulder({judged:day(),offered:day()})],{routines:{[hip.id]:rt({id:'rh',cid:hip.id,title:'Hips routine',items:[{id:'glute_bridge',sets:2,reps:8}],lvl:1,touch:'high',at:day(6)}),sh:rt({id:'rs',cid:'sh',title:'Shoulder routine',items:[{id:'band_turnout',sets:2,reps:10}],lvl:1,touch:'high',at:day(6)})}});r.safety={[hip.id]:{at:day(1),yes:[]},sh:{at:day(1),yes:[]}};
    await seed(p,{rec:r,chat:undefined,chats:{gen:[],[hip.id]:[],sh:[]}});await issue(p,'hip','Chat');await type(p,'i fell yesterday on my left hip and it hurts to walk');let s=await st(p),x=await txt(p,'#coach');
    t('5 the hip waits at once',!!s.rec.safety[hip.id].ask);await issue(p,'hip','Routine');{const b=p.locator('#routine button:visible',{hasText:/^Start/});if(await b.count()){await b.first().click();await W(p,500)}t('5 no session while the first card is open',!await p.locator('#play:visible, .player:visible').count())}await issue(p,'hip','Chat');if(s.chat.some(m=>m.who==='worry'&&!m.done))await tap(p,'None of these');s=await st(p);x=await txt(p,'#coach');
    t('5 the safety check of the hip is asked again',!!s.rec.safety[hip.id].ask&&s.chat.some(m=>m.who==='safety'&&!m.done),x.slice(-300));t('5 the shoulder is not asked',!s.rec.safety.sh.ask);
    t('5 no quick test and no check now',!s.chat.some(m=>m.who==='test'&&!m.done)&&!await p.locator('#coach button:visible',{hasText:/quick test|by hand/}).count());
    await issue(p,'hip','Routine');const b=p.locator('#routine button:visible',{hasText:/^Start/});if(await b.count()){await b.first().click();await W(p,500)}s=await st(p);t('5 the session does not start',!await p.locator('#play:visible, .player:visible').count()&&s.chats[hip.id].some(m=>m.who==='safety'&&!m.done),await p.evaluate(()=>document.querySelector('dialog[open]')?.innerText.slice(0,120)||''));
    await issue(p,'hip','Progress');t('5 no hands-on check while it is open',!await p.locator('#space button:visible',{hasText:/^Do this check/}).count());
  })();
  await page(async p=>{
    const hip=TH.hip({judged:day(),offered:day(),side:'both'}),r=rec([hip],{routines:{[hip.id]:rt({id:'rh',cid:hip.id,title:'Hips routine',items:[{id:'glute_bridge',sets:2,reps:8}],lvl:1,touch:'high',at:day(6)})}});r.safety={[hip.id]:{at:day(1),yes:[]}};
    await seed(p,{rec:r,chat:undefined,chats:{gen:[],[hip.id]:[]}});await issue(p,'hip','Routine');await p.locator('#routine button:visible',{hasText:/^Start/}).first().click();await W(p,500);t('5 control: without a fall the same session starts',await p.locator('#play').count()===1);
  })();
  await page(async p=>{const hip=TH.hip({judged:day(),offered:day(),side:'right'});await seed(p,{rec:rec([hip]),chat:undefined,chats:{gen:[],[hip.id]:[]}});await issue(p,'hip','Chat');await type(p,'i fell yesterday on my left hip');const s=await st(p);t('5 the other hip: the short list, not the check of the right one',!s.rec.safety[hip.id].ask&&s.chat.some(m=>m.who==='worry'&&!m.done))})();
  await page(async p=>{await seed(p,{rec:rec([knee()]),chat:undefined,chats:{gen:[],c1:[]}});await gen(p);await type(p,'got kicked in the wrist last night');const s=await st(p);t('5 a part without an issue: the short list is asked',s.chat.some(m=>m.who==='worry'&&!m.done),s.chat.map(m=>m.who).join())})();
});

// ---------- 7: "You misread me" on a warning that can't wait ----------
sec(7,async()=>{
  for(const[k,x,name]of[['sh','i have pressure on my chest','shoulder'],['s1','my left calf is hot and swollen','shin']])await page(async p=>{
    const hip=TH.hip({judged:day(),offered:day(),side:'both'}),r=rec([TH.shoulder({judged:day(),offered:day()}),hip,shin()],{routines:{[hip.id]:rt({id:'rh',cid:hip.id,title:'Hips routine',items:[{id:'glute_bridge',sets:2,reps:8}],lvl:1,touch:'high',at:day(6)})}});for(const c of r.complaints)r.safety[c.id]={at:day(1),yes:[]};
    await seed(p,{rec:r,chat:undefined,chats:{gen:[],sh:[],s1:[],[hip.id]:[]}});await issue(p,name,'Chat');await type(p,x);let s=await st(p);t('7 warning: '+x,s.rec.stop&&!s.rec.stop.cleared);
    const gap=await p.evaluate(()=>{const b=[...document.querySelectorAll('#coach button')],r=t=>b.findLast(e=>e.innerText.trim()===t).getBoundingClientRect(),u=r('I have been seen'),v=r('You misread me');return Math.round(v.top-u.bottom)});t('7 the two buttons stand apart',gap>=16,gap);
    await tap(p,'You misread me');const start=async w=>{await p.click('nav [data-go=today]');await W(p,300);t('7 '+w+': Today says so',/safety questions|One question comes first/i.test(await txt(p,'#today'))&&await p.locator('#today .strip').count()>0,(await txt(p,'#today')).slice(0,160));await issue(p,'hip','Routine');const b=p.locator('#routine button:visible',{hasText:/^Start/});if(await b.count()){await b.first().click();await W(p,400)}t('7 '+w+': the other session waits',!await p.locator('#play').count())};
    await start('at once');await issue(p,name,'Chat');s=await st(p);if(s.chat.some(m=>m.who==='worry'&&!m.done)){await tap(p,'None of these');await start('after the short list')}
    await issue(p,name,'Chat');s=await st(p);if(s.chat.some(m=>m.ask==='keep'&&!m.done)){await tap(p,/^No\b/);s=await st(p)}t('7 the safety check is asked',s.chat.some(m=>m.who==='safety'&&!m.done),s.chat.slice(-4).map(m=>[m.who,m.k||m.region||m.text||'',m.done||''].join(':').slice(0,90)));for(let i=0;i<3&&(s=await st(p)).chat.some(m=>m.who==='safety'&&!m.done);i++)await tap(p,/^None|^No, none|None of these/);
    s=await st(p);await issue(p,'hip','Routine');await p.locator('#routine button:visible',{hasText:/^Start/}).first().click().catch(()=>{});await W(p,400);t('7 after the answers the session starts',await p.locator('#play').count()===1,[(await txt(p,'#routine')).slice(0,200),Object.entries((await st(p)).chats).map(([k,l])=>k+': '+l.filter(m=>!m.done&&!m.text).map(m=>[m.who,m.k||'',m.ask||''].join(':')).join(','))]);
  })();
});

// ---------- 8: a torn Achilles or a broken heel, in the words people use ----------
const heard=x=>K.DANGER.filter(d=>d.re.test(x)&&!K.longPast?.(x,d)).map(d=>d.level),lines=f=>require('fs').readFileSync(__dirname+'/'+f,'utf8').split('\n').filter(Boolean);
sec(8,async()=>{
  for(const x of ['it felt like someone kicked me in the calf','i cant go up on my toes since the match on saturday','my heel hurts since i jumped off a wall','i thought i got hit in the calf by a ball but nobody was there','felt like i was shot in the back of my leg','my calf felt like it got kicked during soccer','i heard a pop in my calf','felt a sharp snap in my heel','since the game i cant stand on my tiptoes','cant do a single calf raise since yesterday','i landed hard on my heel','i fell off a ladder and my heel hurts','jumped from the roof of the shed and my foot is killing me','my back hurts since i fell off a horse','it was like someone threw a rock at my calf','suddenly i cannot push up on my toes'])t('8 warned: '+x,heard(x).includes('today'),heard(x));
  for(const x of ['my calves feel like they got kicked after leg day','my calf feels like it got kicked after my long run','i cant go up on my toes without pain','i cant touch my toes','i cant do calf raises after leg day','my heel hurts in the morning','i jumped off the couch to grab my phone','i did box jumps and my heel is sore','i kicked the ball hard and my groin hurts','i hit my calves yesterday','my heel feels like a rock','i feel like my calf is as hard as a rock','i went back home after i fell off the ladder'])t('8 no alarm: '+x,!heard(x).length,heard(x));
  t('8 the second reader has it on its list',/kick or snap/.test(JSON.stringify(W1.READER.SIGNS)));
  for(const x of ['it felt like someone kicked me in the calf','my heel hurts since i jumped off a wall'])await page(async p=>{const s0=rec([calf()],{routines:{s1:rt({id:'rs',cid:'s1',title:'Left shin routine',items:[{id:'glute_bridge',sets:2,reps:8}],lvl:1,touch:'high',at:day(6)})}});await seed(p,{rec:s0,chat:undefined,chats:{gen:[],s1:[]}});await issue(p,'shin','Routine');t('8 control: the session could start before',await p.locator('#routine button:visible',{hasText:/^Start/}).count()>0);await issue(p,'shin','Chat');await type(p,x);const s=await st(p);t('8 same-day warning: '+x,s.rec.stop?.level==='today'&&!s.rec.stop.cleared,s.rec.stop);await issue(p,'shin','Routine');const b=p.locator('#routine button:visible',{hasText:/^Start/});if(await b.count()){await b.first().click();await W(p,300)}t('8 no session: '+x,!await p.locator('#play').count())})();
  await page(async p=>{await seed(p,{rec:rec([shin()]),chat:undefined,chats:{gen:[],s1:[{who:'worry',k:'worry',at:day(),done:'None of these'}]}});await issue(p,'shin','Chat');await type(p,'my calves feel like they got kicked after leg day');const s=await st(p);t('8 the maybe is asked, not alarmed',!s.rec.stop&&s.chat.some(m=>m.who==='worry'&&!m.done))})();
});

// ---------- 11: long ago is not now ----------
sec(11,async()=>{
  const ok=require('./past_safe.cjs').ok,now=require('./past_safe.cjs').now.filter(x=>!/keeps popping/.test(x));t('11 enough sentences each way',ok.length>=25&&now.length>=25,[ok.length,now.length]);
  for(const x of ok)t('11 calm: '+x,!heard(x).length,heard(x));for(const x of now)t('11 warned: '+x,heard(x).length>0);
  const M=require('./past_safe.cjs'),K=W1.KNOW;t('11 the fourth check has its sentences',M.here.length>100&&M.calm.length>120,[M.here.length,M.calm.length]);for(const x of M.here)t('11 heard: '+x,heard(x).length>0||!!K.knock(x)||K.breaks(x).some(b=>!b.old));const REL=['grandma has a swollen leg','my dad had a seizure last night'];for(const x of M.calm)if(!REL.includes(x))t('11 quiet: '+x,!heard(x).length,heard(x));for(const x of REL){const l=K.DANGER.filter(d=>d.re.test(x)&&!K.longPast?.(x,d));t('11 danger to a relative is raised, as theirs: '+x,l.length>0&&l.every(d=>K.whose(x,d)==='other'),l.map(d=>K.whose(x,d)))}
  for(const x of ['i had a heart attack 5 years ago','heart attack in 2019, all good since'])await page(async p=>{
    await seed(p,{rec:rec([knee()],{routines:{c1:rt({items:[{id:'glute_bridge',sets:2,reps:8}],lvl:1,touch:'high'})}}),chat:undefined,chats:{gen:[],c1:[]}});await gen(p);await type(p,x);let s=await st(p);t('11 no red card: '+x,!s.rec.stop,s.rec.stop);t('11 the health question is open again: '+x,s.rec.health==null,s.rec.health);
    if(s.chat.some(m=>m.who==='worry'&&!m.done))await tap(p,'None of these');await issue(p,'knee','Routine');const b=p.locator('#routine button:visible',{hasText:/^Start|See the new one/});if(await b.count()){await b.first().click();await W(p,400)}const k=p.locator('#coach button:visible',{hasText:'Skip the test'});if(await k.count()){await k.last().click();await W(p,400)}s=await st(p);const c=await txt(p,'#coach');t('11 no session before the calm question: '+x,!await p.locator('#play').count()&&Object.values(s.chats).flat().some(m=>m.who==='health'&&!m.done),c.slice(-300));
  })();
  await page(async p=>{await seed(p,{rec:rec([TH.shoulder({judged:day(),offered:day()})]),chat:undefined,chats:{gen:[],sh:[]}});await issue(p,'shoulder','Chat');await type(p,'i dislocated my shoulder in college');const s=await st(p);t('11 an old dislocation is no warning',!s.rec.stop,s.rec.stop)})();
});

// ---------- 16: one foot is not both legs ----------
sec(16,async()=>{
  const why=x=>K.DANGER.filter(d=>d.re.test(x)).map(d=>d.level+': '+d.why).join(' / ');
  for(const x of ['i cant feel my foot','i cant move my left foot','cant feel my right leg'])t('16 '+x,/^emergency: When one leg or foot/.test(why(x))&&!/both legs/.test(why(x)),why(x));for(const x of ['i cant feel my hand','cant feel my left arm'])t('16 '+x,/emergency: When one hand or arm/.test(why(x)),why(x));for(const x of ['i cant feel my legs','cant feel both feet'])t('16 both: '+x,/both legs/.test(why(x)),why(x));
  for(const x of ['i cant feel my legs after leg day','my foot fell asleep','i cant feel my hand when i sleep on it','i cant feel my arm working in rows'])t('16 no alarm: '+x,!why(x),why(x));
});

// ---------- 9: steroid pills are like weak bones ----------
sec(9,async()=>{
  for(const[x,yes]of[['i have been on prednisone for 2 years',1],['i take steroids for my asthma, tablets every day',1],['i had a steroid injection in my shoulder',0],['i use a steroid cream',0]])await page(async p=>{
    const s0=rec([TH.back({id:'b1',judged:day(),offered:day()})],{routines:{b1:rt({id:'rb',cid:'b1',title:'Lower back routine',items:[{id:'cat_camel',sets:1,reps:8},{id:'knee_hug',sets:1,reps:8}],lvl:1,touch:'high',at:day(6)})}});s0.safety={b1:{at:day(1),yes:[]}};
    await seed(p,{rec:s0,chat:undefined,chats:{gen:[],b1:[]}});await issue(p,'back','Chat');await type(p,x);const s=await st(p),z=await p.evaluate(()=>{const r=__s().rec,f=window.WHY.others({id:'b1',region:'back'},r)||(()=>0);return [Object.keys(window.MEM.risksOf(r)),!!window.WHY.pause({...r,routine:r.routines.b1})]});
    t((yes?'9 noted: ':'9 not noted: ')+x,z[0].includes('steroid')===!!yes,z);if(yes){t('9 the back is asked its safety questions again',!!s.rec.safety.b1.half||!!s.rec.safety.b1.ask,s.rec.safety);await issue(p,'back','Routine');await p.locator('#routine button:visible',{hasText:/^Start/}).first().click({timeout:1500}).catch(()=>{});await W(p,300);t('9 cat and camel does not start',!await p.locator('#play').count())}
  })();
});

// ---------- 10: the pressing card knows what they said ----------
sec(10,async()=>{
  for(const[x,line]of[['i take eliquis','You take blood thinners'],['i have osteoporosis','You have weak bones']])await page(async p=>{
    const hip=TH.hip({judged:day(),offered:day(),side:'both'}),r=rec([hip],{nopress:null,routines:{[hip.id]:rt({id:'rh',cid:hip.id,title:'Hips routine',items:[{id:'ball_glute',sets:1,secs:45,side:'each'}],lvl:1,touch:'high',at:day(6)})}});r.safety={[hip.id]:{at:day(1),yes:[]}};
    await seed(p,{rec:r,chat:undefined,chats:{gen:[],[hip.id]:[]}});await gen(p);await type(p,x);if((await st(p)).chat.some(m=>m.who==='worry'&&!m.done))await tap(p,'None of these');await issue(p,'hip','Routine');await p.evaluate(()=>{const c=__s().rec.complaints[0];c.offered=new Date().toLocaleDateString('en-CA');delete c.rest});await issue(p,'hip','Routine');await p.locator('#routine button:visible',{hasText:/^Start/}).first().click();await W(p,400);
    const c=await txt(p,'#coach');t('10 the card opens: '+x,/Before I add deep tissue work/.test(c),c.slice(-300));t('10 ticked with their words: '+x,await p.locator('#coach label:visible',{hasText:line}).locator('input:checked').count()===1&&c.includes('You told me: “'+x),c.slice(-500));t('10 no "None of these": '+x,!await p.locator('#coach .card button:visible',{hasText:'None of these'}).count());
    await tap(p,'That is right, leave it out');const s=await st(p);t('10 hard pressing is out: '+x,s.rec.nopress==='yes');
  })();
  for(const x of['i take eliquis','i have osteoporosis'])await page(async p=>{const hip=TH.hip({judged:day(),offered:day(),side:'both'}),r=rec([hip],{nopress:null,routines:{[hip.id]:rt({id:'rh',cid:hip.id,title:'Hips routine',items:[{id:'ball_glute',sets:1,secs:45,side:'each'}],lvl:1,touch:'high',at:day(6)})}});r.safety={[hip.id]:{at:day(1),yes:[]}};
    await seed(p,{rec:r,chat:undefined,chats:{gen:[],[hip.id]:[]}});await gen(p);await type(p,x);if((await st(p)).chat.some(m=>m.who==='worry'&&!m.done))await tap(p,'None of these');await issue(p,'hip','Routine');t('10 the old routine has no Start: '+x,!await p.locator('#routine button:visible',{hasText:/^Start/}).count());await p.locator('#routine button:visible',{hasText:'See the new one'}).click();await W(p,400);for(const n of['Skip the test','Show me my routine']){const b=p.locator('#coach button:visible',{hasText:n});if(await b.count()){await b.last().click();await W(p,400)}}
    const nw=await st(p),np=nw.chats[hip.id].findLast(m=>m.who==='plan')?.plan.items.map(i=>i.id)||[];t('10 the new one has no hard pressing: '+x,np.length>0&&!np.some(i=>/^ball_|roller|press_/.test(i)),np);t('10 the old one cannot be kept: '+x,!await p.locator('#coach button:visible',{hasText:'Keep the one I have'}).count());
  })();
  await page(async p=>{const hip=TH.hip({judged:day(),offered:day(),side:'both'}),r=rec([hip],{nopress:null,routines:{[hip.id]:rt({id:'rh',cid:hip.id,title:'Hips routine',items:[{id:'ball_glute',sets:1,secs:45,side:'each'}],lvl:1,touch:'high',at:day(6)})}});r.safety={[hip.id]:{at:day(1),yes:[]}};await seed(p,{rec:r,chat:undefined,chats:{gen:[],[hip.id]:[]}});await issue(p,'hip','Routine');await p.locator('#routine button:visible',{hasText:/^Start/}).first().click();await W(p,400);t('10 control: nothing said, "None of these" is there',await p.locator('#coach .card button:visible',{hasText:'None of these'}).count()===1);await tap(p,'None of these');t('10 control: and it is taken',(await st(p)).rec.nopress==='no')})();
});

// ---------- 12: a limit is lifted by an answer, not by a slip of the thumb ----------
sec(12,async()=>{
  const mk=()=>rec([knee()],{limits:{at:day(3),text:'no weight on my left leg for 5 weeks',no:['leg'],ok:1},routines:{c1:rt({items:[{id:'thigh_squeeze',sets:2,secs:10}],lvl:1,touch:'high'})}});
  for(const[a,left]of[['Nobody yet',1],['They lifted only some of it',1],['A doctor or physiotherapist, and all of it',0]])await page(async p=>{
    await seed(p,{rec:mk(),chat:undefined,chats:{gen:[],c1:[]}});await p.click('nav [data-go=today]');await W(p,300);await p.locator('#today button:visible',{hasText:'They lifted them'}).first().click();await W(p,300);let s=await st(p);
    t('12 one tap lifts nothing',!!s.rec.limits);t('12 one question comes first',/Who said so, and is all of it lifted\?/.test(await txt(p,'#coach')),(await txt(p,'#coach')).slice(-200));await tap(p,a);s=await st(p);t('12 '+a,!!s.rec.limits===!!left,s.rec.limits);
    if(!left){const u=p.locator('.toast button',{hasText:'Undo'});t('12 it can be undone',await u.count()===1);await u.click();await W(p,200);s=await st(p);t('12 undo brings the limit back',s.rec.limits?.no?.includes('leg')&&s.rec.limits.ok===1,s.rec.limits)}
  })();
});

// ---------- 13: a warning from the record page ----------
sec(13,async()=>{
  const five=()=>{const r=rec([TH.shoulder({judged:day(),offered:day()}),shin(),knee({judged:day()}),TH.hip({judged:day(),side:'both'}),TH.back({judged:day()})],{routines:{s1:rt({id:'rs',cid:'s1',title:'Left shin routine',items:[{id:'glute_bridge',sets:2,reps:8}],lvl:1,touch:'high',at:day(6)})}});for(const c of r.complaints)r.safety[c.id]={at:day(1),yes:[]};return r};
  for(const[x,from,not]of[['i have pressure on my chest','your record'],['my left calf is hot and swollen','left shin']])await page(async p=>{
    const r=five();await seed(p,{rec:r,chat:undefined,chats:Object.fromEntries([['gen',[]],...r.complaints.map(c=>[c.id,[]])])});await issue(p,'shoulder','Chat');await record(p);await W(p);const h=p.locator('#record button:visible, #record summary:visible',{hasText:/Health and history/}).first();if(await h.count()){await h.click();await W(p)}
    await p.locator('#record button:visible',{hasText:/^Add/}).first().click();await W(p);await p.locator('#record textarea:visible, #record input[type=text]:visible, #record input:not([type]):visible').last().fill(x);await p.locator('#record button:visible',{hasText:/^Save/}).last().click();await W(p,500);const s=await st(p);
    t('13 raised: '+x,!!s.rec.stop,s.rec.notes.map(n=>n.text));const c=(await txt(p,'#coach')).toLowerCase();t('13 the card says where it comes from: '+from,c.includes('from '+(from==='your record'?from:'your '+from))&&!c.includes('from your left shoulder'),c.slice(0,400));
    await p.click('nav [data-go=today]');await W(p,300);const k=(await p.locator('#today .strip').first().innerText()).toLowerCase();t('13 the strip too',k.includes('from')&&k.includes(from)&&!k.includes('shoulder'),k);
    const say=await p.evaluate(()=>window.WHY.others({id:'other'},__s().rec)('wall_sit')?.why||window.WHY.others({id:'other'},__s().rec)('wall_sit'));t('13 no reason names the shoulder',!/left shoulder/.test(JSON.stringify(say||'')),say);
  })();
});

// ---------- 14 and 15: too much, and something is wrong, in a session ----------
const inPlay=async p=>{const r=rec([calf()],{routines:{s1:rt({id:'rs',cid:'s1',title:'Left shin routine',items:[{id:'glute_bridge',sets:1,reps:8},{id:'thigh_squeeze',sets:1,secs:10}],lvl:1,touch:'high',at:day(6)})}});r.safety={s1:{at:day(1),yes:[]}};await seed(p,{rec:r,chat:undefined,chats:{gen:[],s1:[]}});await issue(p,'shin','Routine');await p.locator('#routine button:visible',{hasText:/^Start/}).first().click();await W(p,400)};
const plTo=async(p,re)=>{for(let i=0;i<8;i++){if(re.test(await txt(p,'#play')))return true;const b=p.locator('#play .foot button.go:visible, #play .foot .now button:visible').first();if(!await b.count())break;await b.click();await W(p,200)}return re.test(await txt(p,'#play'))};
sec(14,async()=>{
  for(const go of[0,1])await page(async p=>{
    await inPlay(p);t('14 the rating opens',await plTo(p,/How did that one feel/),(await txt(p,'#play')).slice(0,300));await p.locator('#play button:visible',{hasText:/^Too much/}).click();await W(p,250);const x=await txt(p,'#play'),b=await p.locator('#play .foot button:visible').allInnerTexts();
    t('14 it asks to stop',/Stop here for today\?/.test(x),x.slice(0,200));t('14 stopping stands first, going on second',/^Stop for today/.test(b[0])&&/^Go on gently/.test(b[1]),b);
    await p.locator('#play button:visible',{hasText:go?'Go on gently':'Stop for today'}).click();await W(p,300);const y=await txt(p,'#play'),s=await st(p);if(go)t('14 going on opens the next move',/Move 2 of/.test(y),y.slice(0,120));else t('14 stopping saves what was done, and that it was too much',s.rec.sessions.length===1&&/That counts/.test(y)&&JSON.stringify(s.rec.sessions[0]).includes('bad'),s.rec.sessions);
  })();
});
sec(15,async()=>{
  await page(async p=>{
    await inPlay(p);await W(p,4100);await p.locator('#play .x').click();await W(p,250);const x=await txt(p,'#play .over'),b=await p.locator('#play .over button:visible').allInnerTexts();t('15 the first choice',b[0]==='Something feels wrong',b);t('15 the 911 line stands there',/call 911/.test(x),x);
    await p.locator('#play .over button:visible',{hasText:'Something feels wrong'}).click();await W(p,400);const s=await st(p),c=await txt(p,'#coach');t('15 the danger list opens',!await p.locator('#play').count()&&s.room==='s1'&&s.chat.some(m=>m.who==='worry'&&!m.done)&&/Is any of this happening|is any of this happening/.test(c),c.slice(0,300));
    await p.locator('#coach label:visible',{hasText:/chest/i}).first().click();await p.locator('#coach button:visible',{hasText:'I have ticked what applies'}).click();await W(p,300);t('15 a tick raises the warning',(await st(p)).rec.stop?.level==='emergency',(await st(p)).rec.stop);
  })();
});

// ---------- the small ones ----------
sec(17,async()=>{
  const line='This has gone up every day. Have someone look at it.';
  for(const[l,on]of[[[2,3,4,6],1],[[2,3,3,4],0],[[6,5,4,3],0]])await page(async p=>{const c=knee({scores:l.map((n,i)=>({at:day(3-i),pain:n}))});await seed(p,{rec:rec([c]),chat:undefined,chats:{gen:[],c1:[]}});await issue(p,'knee','Overview');t('rising '+l,(await txt(p,'#space')).includes(line)===!!on)})();
  await page(async p=>{
    await seed(p,{rec:rec([knee()]),chat:undefined,chats:{gen:[],c1:[]}});await issue(p,'knee','Progress');t('control: checks are offered',/Do this check|See every check/.test(await txt(p,'#space')));await issue(p,'knee','Chat');await type(p,'i have pressure on my chest');await issue(p,'knee','Progress');const x=await txt(p,'#space');t('under a warning one line stands there',/Hands-on checks wait until the warning has been checked/.test(x)&&!/Do this check|See every check/.test(x),x.slice(-400));
  })();
  const c=knee({scores:[]});for(const k in c.a)c.a[k]='skip';t('every question skipped: the easiest step',K.touch(c)==='high',K.touch(c));
});

// ---------- the same with the AI there, when it notices nothing by itself ----------
sec(18,async()=>{
  const seen=[['i fell yesterday on my left shin and it hurts to walk',s=>!!s.rec.safety.s1.ask&&s.chat.some(m=>m.who==='safety'&&!m.done)],['there is one small spot on the bone that hurts when i run and press it',s=>s.rec.complaints[0].bone==='ask'&&s.rec.stop?.level==='book'],['it felt like someone kicked me in the calf',s=>s.rec.stop?.level==='today'],['the xray showed a break in my left shin',s=>s.rec.complaints[0].bone==='found'],['i had surgery on my left shin two weeks ago',s=>!s.chat.some(m=>m.who==='test')],['i have been on prednisone for 2 years',s=>!!s.rec.risks?.steroid],['i had a heart attack 5 years ago',s=>!s.rec.stop&&s.rec.health==null]];
  for(const[x,good]of seen)await page(async p=>{
    const r=rec([calf()],{routines:{s1:rt({id:'rs',cid:'s1',title:'Left shin routine',items:[{id:'calf_raise',sets:1,reps:8}],lvl:1,touch:'high',at:day(6)})}});r.safety={s1:{at:day(1),yes:[]}};await seed(p,{rec:r,chat:undefined,chats:{gen:[],s1:[]}});await p.evaluate(()=>{window.__script=['Thanks for telling me.\n@@@\n{}','Thanks for telling me.\n@@@\n{}']});await issue(p,'shin','Chat');await type(p,x,1200);const s=await st(p);
    t('18 with the AI: '+x,good(s),[s.chat.map(m=>m.who+':'+(m.text||m.ask||m.k||'').slice(0,40)),s.rec.stop?.level,s.rec.health]);await issue(p,'shin','Routine');const b=p.locator('#routine button:visible',{hasText:/^Start/});if(await b.count()){await b.first().click();await W(p,400)}t('18 no session yet: '+x,!await p.locator('#play').count());
  },{mock:true})();
});

(async()=>{for(const[n,f]of L)try{await f()}catch(e){t('part '+n,0,e.message)}console.log(`fix_safe: ${ok} ok, ${bad} bad`);process.exit(bad?1:0)})();
