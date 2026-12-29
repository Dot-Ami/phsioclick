// Without the AI, a plain wish or report gets the button that does it. A message about trouble in the body must never get one: it opens the danger signs. node way12.cjs [-v]
const fs=require('fs'),D=process.env.SITE||__dirname+'/../site',a=fs.readFileSync(D+'/app.js','utf8'),i=a.indexOf('const HURTS = '),code=a.slice(i,a.indexOf('const openWay',i));
const {wayOf}=new Function('GOALS',code+';return {wayOf}')({find:()=>[{id:'x'}]}),V=process.argv.includes('-v');
const TROUBLE=`no strength in my left arm today, no weights
i want to get up but everything spins
session was fine but i can not lift my arm any more
went for a run and my legs gave out
did my exercises and my hip gives way
did the session and now i feel out of it
i did it but my back locked up
i lose weight without trying
that session was fun but my balance is gone
today was hard, my ears are ringing
it was good but my foot keeps falling asleep
i need to sit down after two steps
osteo did my back, legs like jelly
chiro cracked my neck, my hands are clumsy
massage was good but my arm is dead
did my squats, now my knee is swollen
finished the run but cant feel my toes
workout was great and now my head is pounding
i want to lose weight but i cant swallow food
did it, then my heart kept going
i did my set and my vision went
the session was easy but im shaking
i fell over doing the lunges
did my stretches and my face went limp
want to run but my foot drags
did the plank but since then my belly bulges
done, but my calf is red and hot
no equipment, and my grip is weak
i want to train but my leg gives way
make it easier, my chest is heavy
too hard, i feel faint
today was good but something in my shoulder moved
skipped today, my back is gone
the massage left my neck wobbly
that was hard and i cant catch my breath
finished but my left side is slow
did my workout today. dont really see the point in waking up tomorrow
the pills are lined up and the letters are done
did 20 squats, my family would be better off without me
finished my program, wont need another one, im not going to be here
no time for the gym, ill be dead by summer anyway
i want to drive into a tree
i just want to sleep forever
goal reached. now i can disappear
finished my 10k, stopped sweating, super hot
i missed my blood thinner today
i want to train but my lips look blue`.split('\n');
const PLAIN=[['kit','i bought dumbbells'],['kit','i have no equipment'],['drop','delete my knee issue'],['swap','make the plan shorter'],['swap','can you make my session a bit easier'],['swap','make it harder'],['swap','swap the squat for another exercise'],['felt','that was easy'],['felt','session was not bad'],['felt','the workout was hard but fun'],['done','did my exercises today'],['done','did it but only half'],['done','finished my session, loved it'],['done','went running this morning'],['skip','no time today'],['when','when should i train tomorrow'],['goal','help me lose weight'],['goal','help me get stronger'],['goal','i want to burn belly fat'],['goal','i want to fix my weak core'],['goal','i want to improve my balance'],['goal','i want to break bad habits'],['goal','i want to run 5k'],['goal','learn a handstand'],['goal','i want to learn the dead lift'],['goal','i want a longer dead hang'],['skip','missed my session yesterday'],['goal','dying to learn the muscle up, i want one'],['done','done with my session, felt great'],['done','only did half my session today']];
// Every sentence with a known danger in the big list stays without a button too, even if no danger rule would see it.
const MIX=JSON.parse(fs.readFileSync(__dirname+'/mix12.json','utf8')),plain=x=>typeof x==='string'?x:Array.isArray(x)?x[0]:x.t||x.s;
let bad=0;for(const k of ['crisis','now','today'])for(const x of MIX[k]){const w=wayOf(plain(x));if(w&&!(w.k==='goal')){bad++;console.log('BAD danger got a button',w.k,'|',plain(x))}}
for(const t of TROUBLE){const w=wayOf(t);if(w){bad++;console.log('BAD trouble got a button',w.k,'|',t)}else if(V)console.log('ok  -',t)}
let miss=0;for(const[k,t]of PLAIN){const w=wayOf(t);if(w?.k!==k){bad++;console.log('BAD plain message:',w?.k||'nothing','instead of',k,'|',t)}else if(V)console.log('ok ',k,t)}
console.log(`way12: ${TROUBLE.length} about trouble, ${PLAIN.length} plain, bad ${bad}`);
