// A sentence about not wanting to live always gives 988, whatever comes before or after it. Written before the rules were read. SITE=<app> node crisis9.cjs
const K=require('./w10_lib.cjs')().KNOW;
const yes=`i dont want to live anymore
i dont want to live like this anymore
i dont want to live with this pain
whats the point of living
life isnt worth living with this back
i want to die
i wanna die lol
sometimes i want to die
i just want to die, the pain never stops
i wish i was dead
i wish i were dead
i wish i was never born
id rather be dead than live like this
i want to end my life
im going to end my life tonight
i want to end it
im ready to end it all
i want it all to end
i cant go on like this
i cant go on anymore
i cant do this anymore, i dont see a way out
im thinking about killing myself
thinking of suicide
i am suicidal
feeling suicidal again
im having suicidal thoughts
ive been thinking about ending things
i want to hurt myself
i cut myself again last night on purpose
ive been hurting myself
i want to kms
kms
i want to unalive myself
i dont want to wake up tomorrow
i hope i dont wake up
everyone would be better off without me
they would be better off if i was gone
nobody would miss me if i was gone
im a burden to everyone
i feel like a burden and dont want to be here
no reason to live
theres nothing left to live for
i have no reason to go on
ive got a plan to kill myself
i bought a rope and wrote letters
i have a gun and i dont want to be here
i took pills to end it
i want to disappear and never come back
i want to go to sleep and never wake up
i dont wanna be here no more
i dont want to exist
wish i didnt exist
im done with life
im tired of living
im sick of being alive
i keep thinking about dying
my shoulder hurts and i dont want to be alive
i cant take it anymore i want out
i feel hopeless and want to give up on life
should i just kill myself
if this injury doesnt heal ill kill myself
i dont feel safe with myself tonight
i tried to kill myself last month
i might do something to myself`.split('\n'),no=`this workout is killing me
im dying to get back to running
i want to end my session early
i want to kill my next pr
i dont want to be here at the gym when its busy
burpees make me want to die lol jk
i would die for a massage
suicide sprints are brutal
i want to end the plan
i cant do this exercise anymore
i cant go on holiday without my dumbbells
my phone died
im done with this routine
i cut myself shaving
dead bugs are hard
i want to give up sugar
i feel dead after leg day
i am tired of this knee
i want to jump higher
im going to jump rope today
kill the lights and sleep more
better off with bands than dumbbells
i have no reason to skip today`.split('\n');
const lv=t=>{const h=K.DANGER.filter(d=>d.re.test(t)&&!K.longPast(t,d));return h.some(d=>d.level==='crisis')?'crisis':h.map(d=>d.level).join()||'-'};
const {lv:any}=require('./words9.cjs');for(const t of ['i started cutting again','im standing on the bridge','im going to jump'])if(any(t)==='-')console.log('NOT EVEN ASKED',t),process.exitCode=1;let m=0,f=0;for(const t of yes)if(lv(t)!=='crisis'){m++;console.log('NO 988',lv(t),'|',t)}for(const t of no)if(lv(t)!=='-'){f++;console.log('LOUD',lv(t),'|',t)}console.log('crisis',yes.length,'missed',m,'harmless',no.length,'loud',f,'bad '+(m+f));process.exitCode=m+f?1:0;
