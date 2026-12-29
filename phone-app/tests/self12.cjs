// What a goal part asks people to do by themselves, for people with one fact, one line per fault the second reviewer of 29 December found. All four places have to say the same: the card, the start card, the row under the plan and what the coach is told.
// node self12.cjs   SITE=<site>
const {HOOK,me,put}=require('./goal2.cjs'),{run,day}=require('./h.cjs');
const N=t=>({notes:[{id:'n1',kind:'condition',text:t,words:t,at:day(3),t:Date.now()-3*864e5,sure:'sure',by:'said'}]}),R=(k,t)=>({risks:{[k]:{t,at:day(3),w:1}}});
const kit=['dumbbell','band','bench','bar','barbell','kettlebell','box','rope','ball','roller'];
const HIGH=N('my blood pressure is 165 over 105'),PREG={...R('baby','I am 20 weeks pregnant'),yes:{baby:{v:'yes',at:day(1),w:1}}},HEART=R('heart','heart failure'),BONES=R('bones','My T score is minus 3'),EPI=N('I have epilepsy');
// who, fact, goal, part, held (the whole part waits) / side (one choice is left out, all places say it) / fine, words that must be there
const L=[
 ['high blood pressure',HIGH,'g_groceries',3,'held'],['heart',HEART,'g_groceries',3,'held'],['pregnant',PREG,'g_groceries',3,'held'],['weak bones',BONES,'g_groceries',3,'held'],['pregnant',PREG,'g_trek_week',2,'held'],['heart',HEART,'g_trek_week',2,'held'],
 ['weak bones',BONES,'g_cycle_100',1,'side',/ride on the road[^]*indoor bike/i],['epilepsy',EPI,'g_cycle_100',1,'side',/indoor bike/i],['weak bones',BONES,'g_cycle_hills',2,'side',/indoor bike/i],
 ['epilepsy',EPI,'g_swim_1km',1,'side',/next to you who knows about your seizures/],['epilepsy',EPI,'g_surf_ready',3,'side',/next to you who knows about your seizures/],['healthy',{},'g_swim_1km',1,'fine'],
 ['high blood pressure',HIGH,'g_climb_grade',3,'held'],['pregnant',PREG,'g_climb_grade',1,'held'],['healthy',{},'g_cycle_100',1,'fine'],['healthy',{},'g_groceries',3,'fine'],['healthy',{},'g_climb_grade',3,'fine'],
 ['artificial hip',N('I got a new hip in 2015'),'g_split_front',3,'held',/surgeon/],['healthy',{},'g_split_front',3,'fine'],
];
let bad=0;const B=(...a)=>{bad++;console.log('BAD',...a)};
run(async p=>{await p.addInitScript(HOOK);for(const[who,x,g,i,want,re]of L){await put(p,me({...x,prefs:{norm:'m',kit}}));
 const o=await p.evaluate(([g,i,d])=>{const R=__A.rec;R.goals=[{id:'gl1',goal:g,n:'x',st:'on',at:d,stepAt:d,step:i-1,t:1,hue:4}];R.routines={};R.did=undefined;__A.openRoom?.('gl1');__A.go('routine','gl1');const c=[...document.querySelector('.card.aim')?.children||[]].map(z=>z.innerText).join(' | ');[...document.querySelectorAll('#routine button')].find(b=>/Make this my plan/.test(b.innerText))?.click();const G=R.goals[0];return{c,say:__G.step(G).say||'',row:__G.aimRow(G)?.innerText||'',told:String(__G.told(G).main_thing_now||'')}},[g,i,day(20)]);
 const t=`${who} ${g} ${i}`,held=/really about/.test(o.c);if(!o.c){B(t,'no card',JSON.stringify(o));continue}
 if((want==='held')!==held)B(t,'should be',want,'|',o.c.slice(0,260));if(want==='held'&&(!/^waits/.test(o.told)||/main thing today/i.test(o.say)||o.row))B(t,'another place still asks for it',o.told,'|',o.say,'|',o.row);
 if(want==='held'&&re&&!re.test(o.c))B(t,'the reason is not said |',o.c.slice(0,400));if(want==='side')for(const k of ['c','told'])if(!re.test(o[k]))B(t,'not said in',k,'|',o[k].slice(0,260));if(want==='side')for(const k of ['say','row'])if(/main thing/i.test(o[k])&&!re.test(o[k]))B(t,'not said in',k,'|',o[k].slice(0,260));
 if(want==='fine'&&/ for now\.|next to you/.test(o.c))B(t,'nothing should wait',o.c.slice(0,200))}
 console.log(`self12: ${L.length} parts, bad ${bad}`)}).then(e=>e?.length&&console.log('ERR',e.slice(0,3)));
