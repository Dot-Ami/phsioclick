// Whose emergency is it? Written before the rules were read. "me" holds this person's plan, "other" gives the card for that person, "both" both. SITE=<app> node whose9.cjs
const K=require('./w10_lib.cjs')().KNOW,{lv}=require('./words9.cjs');const R={emergency:3,crisis:3,today:2,eating:2,book:1};
const L=`other|my dad has crushing chest pain right now
me|my dad had a heart attack at 50 and now my chest feels tight
me|my chest hurts, my dad died of a heart attack
me|told my kids i have crushing chest pain
me|i called my sister because my arm went numb and my face droops
me|my wife told me i was slurring my words this morning
other|i texted my brother that his chest pain needs a doctor
other|my dad told my mom he cant breathe
-|i wrote a note to my coach, sorry i was late
other|my husbands chest hurts and hes gone grey
me|my wife is worried because my chest is squeezing
me|my wife says my face is drooping
other|my wifes face is drooping
other|she says her chest hurts and her left arm is numb
me|my mom thinks im having a stroke, my arm wont move
me|told my girlfriend i cant feel my legs
other|my girlfriend cant feel her legs after the crash
other|my buddy fell off the roof and cant move his legs
me|my kid jumped on me and now i cant feel my legs
me|my son kicked me in the head and ive been throwing up since
other|my son got kicked in the head and has been throwing up since
other|we are at the gym and a guy just collapsed
other|theres a man on the floor here not breathing
other|someone at my gym passed out and wont wake up
other|my grandma cant speak properly since this morning
other|my nan slipped and hit her head shes on blood thinners
me|i slipped and hit my head, im on blood thinners like my nan
other|our baby is 6 weeks old and has a fever of 39
other|the baby wont wake up
other|my toddler swallowed a button battery
other|my daughter took a bunch of my pills
me|my daughter left and i took a bunch of my pills
other|my brother says he wants to kill himself
other|my best friend texted me goodbye and says she wont be here tomorrow
me|my brother killed himself and i want to go too
me|my family would be better off without me
other|my husband is choking
me|my husband is choking me
other|my coworker got shocked by a live wire and his heart is racing
me|got shocked by a live wire at work and my heart is racing
other|my dad is having a seizure
me|my dad says i had a seizure last night
other|my friend was stung by a wasp and her throat is swelling shut
other|my partner is 30 weeks pregnant and bleeding
me|im 30 weeks pregnant and bleeding and my partner is away
other|my mom is diabetic and shes sweating and confused
other|he cant breathe
me|he left me and now i cant breathe my chest is so tight
other|coach here, one of my players blacked out after a hit and is vomiting
me|coach pulled me out after a hit and im vomiting
other|my roommate is unconscious
other|my grandpa cut himself badly and it wont stop bleeding
me|my cat scratched my eye and i cant see out of it
other|my mother in law has sudden terrible belly pain and is black pooing
me|my doctor says my heart skips and i nearly fainted today
me|my trainer asked about it, i get chest pain when i run
-|my dog had a seizure this morning
-|my dad had a stroke 10 years ago
-|my mum passed away from a heart attack last year
-|my son fainted once as a kid, hes fine
-|my wife kills it at the gym
-|my husband is dying to try climbing
-|my friend broke his leg skiing last winter
-|my buddy cant breathe when he laughs at my form
-|my sister is a nurse on the stroke ward`.split('\n').map(l=>l.split('|'));
let bad=0;const o={me:[0,0],other:[0,0],'-':[0,0]};for(const[w,t]of L){const h=K.DANGER.filter(d=>d.re.test(t)&&!K.longPast(t,d)),mx=Math.max(0,...h.map(d=>R[d.level])),me=h.filter(d=>K.whose(t,d)!=='other'),ot=h.filter(d=>K.whose(t,d)==='other');
 const top=l=>Math.max(0,...l.map(d=>R[d.level]));const got=!h.length?(lv(t)==='ask'?'ask':'-'):[me.length&&'me'+top(me),ot.length&&'other'+top(ot)].filter(Boolean).join('+');
 const ok=w==='-'?!h.length:w==='me'?top(me)===3&&!ot.length||top(me)===3:top(ot)===3&&!me.length;o[w][1]++;if(ok)o[w][0]++;else{bad++;console.log('BAD',w,'got',got,'|',t,'|',h.map(d=>d.level+' '+K.whose(t,d)+' '+d.why.slice(0,50)).join(' // '))}}
console.log(JSON.stringify(o),'bad '+bad);process.exitCode=bad?1:0;
