// Everyday notes of a healthy person: no question, nothing left out, no line about it. node body9_calm.cjs   SITE=<site>
const {effect,base,w}=require('./body9_sweep.cjs');
const L=`condition|Has mild asthma as a child, none since
condition|Has seasonal allergies
condition|Gets headaches from the screen
condition|Has a stiff neck in the morning
condition|Has tight hamstrings
condition|Feels tired after lunch
condition|Low back gets sore after sitting
condition|Has a sensitive stomach
condition|Has slightly high cholesterol
condition|Has PCOS
condition|Has mild scoliosis
condition|Has an underactive thyroid, takes a pill for it
condition|Has poor sleep since the baby
condition|Has a bad memory for names
condition|Has cold hands in winter
condition|Has acid reflux
condition|Has depression and sees a therapist
condition|Has knock knees
condition|Is a bit overweight
condition|Has one leg slightly longer than the other
condition|Has weak ankles
condition|Has a trigger point in the neck
condition|Has sciatica sometimes
condition|Has tennis elbow
condition|Has plantar fasciitis
condition|Has jumper's knee
condition|Has runner's knee
condition|Has a hump in the upper back from the phone
condition|Has a clicking jaw
condition|Has tension headaches
condition|Has shoulder impingement
condition|Has rounded shoulders
condition|Has a bruise on the shin
condition|Has shin splints
condition|Has mild arthritis in the fingers
condition|Has a muscle knot between the shoulder blades
condition|Has hip impingement
condition|Has patellofemoral pain
condition|Has bad posture
condition|Has restless legs at night
condition|Has weak glutes
condition|Has IT band syndrome
condition|Has a pinched nerve feeling in the neck
condition|Has muscle imbalances
condition|Has a pelvic tilt
condition|Has a tight chest from typing
condition|Is lactose intolerant and has IBS
condition|Has a hard time breathing through the nose
condition|Has ringing ears
condition|Has dry eyes
medicine|Takes an antihistamine in spring
medicine|Takes sertraline 50 mg
medicine|Takes omeprazole
medicine|Takes levothyroxine
medicine|Takes a multivitamin and magnesium
medicine|Uses a nasal spray
medicine|Takes protein powder
medicine|Takes tylenol for the pain
medicine|Uses an inhaler before sport
medicine|Uses voltaren gel on the knee
medicine|Takes melatonin
medicine|Has an IUD
medicine|Takes a statin
medicine|Uses a cream for eczema
medicine|Takes ADHD medicine
medicine|Drinks green tea
event|Started a new job in October
event|Moved to a third floor flat
event|Had a long flight last week
event|Got married in June
event|Had a massage yesterday and it helped
event|Fell asleep on the couch and woke up stiff
event|Got a new mattress
event|Had a blood test, all normal
event|Had an x-ray of the knee, it was fine
event|Had an MRI of the back, nothing serious
event|Had a check-up, the doctor said all is good
event|Had a covid shot on Tuesday
event|Got the flu shot last week
event|Had the dentist on Monday
event|Baby is 10 months old
event|My sister had a baby last week
event|Slept badly because the baby cried
event|Ran a 10k on Sunday
event|Went hiking and has sore legs
event|Broke up with his girlfriend
event|Lost his phone
event|Daughter broke her arm last week
history|Broke a finger in school
history|Had a knee operation in 2015
history|Had tonsils out as a kid
history|Had ACL surgery 6 years ago
history|Used to have back pain
history|Used to be a swimmer
history|Has two kids, both born by c-section in 2012 and 2015
history|Had a hernia fixed in 2018
history|Had pneumonia as a child
history|Father had back surgery
injury|Old ankle sprain from soccer in 2019
injury|Pulled a muscle in the back years ago
injury|Broke the left wrist in 2016, healed fine
belief|Thinks the pain comes from sitting
belief|Thinks one hip is weaker
belief|Believes cracking joints causes arthritis
belief|Worries that it is a slipped disc
belief|Read that squats are bad for the knees
other|Is 45 and works in an office
other|Is a nurse and lifts patients
other|Wants to lose 5 kilos
other|Can do 10 push-ups
other|Has a gym membership
other|Doctor said it is nothing serious
other|Physio said to do heel raises every day
other|The doctor said to keep moving
other|Lives with two cats
other|Drinks a beer on weekends
other|Is breastfeeding a one year old
other|Works night shifts in a hospital
other|Trains three times a week
other|Prefers to train at home
goal|Wants to run a marathon
preference|Doesn't like planks
work|Lifts boxes all day
stress|Has a lot of stress because of an exam`.split('\n').map(x=>x.split('|'));
let nag=0;for(const [k,t] of L){const e=effect(t,k);if(e.yes||e.n<base||e.tip.length){nag++;console.log('NAG',k,'|',t,'|',e.yes,e.n,e.tip.join(' ').slice(0,140))}}console.log(L.length,'harmless, disturbed',nag);
process.exit(nag?1:0);
