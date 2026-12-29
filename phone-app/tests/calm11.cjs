// Harmless sentences close to the danger words added on 29 December. None may raise a warning by itself. SITE=<app> node calm11.cjs [-v]
const {lv,why}=require('./words9.cjs'),V=process.argv.includes('-v');
const L=`my heart was pounding after sprints but its fine now
passed out on the couch after dinner, best nap ever
my left arm quit on the last rep of curls lol
right leg gave out on the last squat, total failure set
left hand cant type fast with this wrist brace on
got stung by a bee on my ankle, just a small itchy bump
i love peanuts, are they ok before a workout
ate too many nuts and im bloated
soaked through my shirt on the bike today
water bottle squirts everywhere, need a new one
sliced a lemon and squirted juice in my eye lol
beets turned everything in the toilet red, forgot i ate them
my abs are hard as a rock now, thanks for the plan
i want a stomach like a rock by summer
theres a small knot in my shoulder that wont go away
my groin is tight and wont loosen up
the window shade is half down so the room is dark for yoga
i put a curtain over half of the gym window
my son helped me make tea with the kettle and we did stretches
my daughter burned a lot of calories at soccer
kettlebell swings gave me a blister on my palm
rowing blisters across my hands, tape or gloves
pull up bar tore my hands, blisters everywhere
new shoes gave me a blister on my foot
i use a tens machine and it feels weird on my shoulder
got a little static shock from the treadmill
ice bath today, shivering stopped after a hot shower and im good
went ice skating, my hands were cold but warm now
felt weirdly warm in the sauna
14 weeks into the plan and my belly is flatter
20 weeks pregnant, are knee pads ok for planks
im 30 weeks along and feeling great, can i keep walking
pregnant and my blood pressure was perfect at the checkup
nobody made a sound in yoga class, so silent
my kid ate all the grapes again lol
i ate a purple cabbage salad, any good protein ideas
the remote battery died so i missed the workout video
my son took the battery out of the scale
my watch battery is gone, can i log my run by hand
heart rate strap needs a new coin battery
he has a gun show going on with those arms
she has a knife in the kitchen block i use for chicken prep
my husband has a rifle for hunting season, is carrying it a workout
i have my vitamins lined up on the counter for the week
my notes are done, send me the plan
wrote notes for my trainer, they are done
sat on the edge of the bed and did ten sit to stands
we had lunch on the edge of the roof terrace, great view
box jumps off the edge of the platform felt good
my ears pop on the plane, normal
my kid has ear plugs for swimming, can he come along
earbud went dead in my left ear mid run
my left ear bud is dead, any music tips
the red spot on my knee from kneeling is gone now
nicked my shin shaving, tiny cut, can i swim
hot yoga made my face red
i cut 200 calories and my hips open up more in squats
cut carbs last month and feel good
chest opens up nicely with the doorway stretch
i had my knee done in 2019 and my gym bag smells bad
the stitches came out last week, all healed, can i start
shoulder surgery was 3 years ago, no trouble since
i pee every 3 hours, is that enough water
only peed once on the flight lol, drinking water now
had my wisdom teeth out years ago and my jaw clicks
my cheeks are puffy when i wake up, probably salt
i clench my teeth and my jaw is tight
asthma is under control, i take my puffer before runs
i use my inhaler before cardio like my doctor said
my wife is pregnant and wants a gentle plan
bought some pink dumbbells for my pregnant sister
spotting my friend on the bench tomorrow
podcast about when a man lost his leg, so inspiring
great documentary where they climb without ropes and one falls to his death
the movie where the shark bites her leg off gave me nightmares lol
i was blind to how weak my left side was
my vision of the perfect half marathon is coming together
hearing my knees crack all day, does it matter
my fingers are purple from the blueberries
the lump of dough was rock hard, no pizza tonight`.split('\n');
let bad=0;for(const t of L){const g=lv(t);if(!['-','ask'].includes(g)){bad++;console.log('LOUD',g,'|',t,'|',why(t).slice(0,140))}else if(V&&g==='ask')console.log('ask',t)}
console.log(`calm11: ${L.length} harmless, bad ${bad}, asked ${L.filter(t=>lv(t)==='ask').length}`);
