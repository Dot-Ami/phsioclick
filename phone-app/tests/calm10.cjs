// Harmless sentences aimed at the lines added on 27 December. None may raise a warning. node calm10.cjs   SITE=<app>
const {lv,why}=require('./words9.cjs');const L=`my neck massage was great, no headache since
the chiro adjusted my neck last week and my headaches are better
physio says my neck is stiff, i get dizzy when i do handstands i guess everyone does
i did the narcan training at work yesterday
got a piece of eyelash stuck in my eye, its out now
my trainer is gonna kill me if i skip again
my wife will kill me when she sees the new barbell haha
he said he'd beat me in the race, im not scared
my legs wont hold me up after leg day lol
after the marathon my legs could not carry me down the stairs
my smile is a bit crooked since the braces
i cant walk straight after those lunges, both legs are jelly
i lean to the left when i squat
a ton of blood sweat and tears went into this
my asthma is fine, i take 2 puffs before a run
we all got sick from the same burger, everyone is ok now
the garage gym is cold and we are all tired
i cleaned the garage with bleach, no fumes, fine
hot shower on my neck feels good
the steam room makes my face red
i gave birth 3 years ago
im 20 weeks into this plan and feeling good
12 weeks post op and no bleeding at all
my sugar craving is over 20 times a day
i cut sugar for 20 days now
i can bench 185 over 5 sets
did 180 on 90 seconds rest
i love my watch but the pulse reading is erratic during sets
new cream gave me a little razor rash
my toddler is done with diapers, yay
had a fever 3 weeks ago, all good now
cabin fever, been inside for 5 days with my kid
i took my kid to the batting cages, he swung the bat in his bedroom too
tick that off my list, 5k done
swollen calves after hot yoga
i forgot my heart rate strap at home for days
ran out of protein powder 3 days ago
my toes are numb from the new skates, ice was great
no sleep for 3 nights because of the newborn
only a few drops of sweat today
i cant keep my heels down in a squat
i cant keep my shoulders down when i press
make eye contact with a spot when you balance
i had a kidney stone years ago
i wrote a letter to my son for his birthday
im saving up for new weights just in case
drove into town today, thinking of a new bike
i keep turning into a couch potato when i think about it
i wont be here next week, we are on vacation
i wont be around next month, travelling for work
standing on the bridge in yoga looks fun
the bridge exercise is great
suicide sprints are the worst part of practice
passed out on the couch at 9 and slept great
wrote notes for my wife so she knows the routine
the platform is where i lift, i stand on the platform and look down at the bar
my temp is 36.8 for days, all normal
collected my meds at the pharmacy, enough for the trip
18 over 20 people came to class today`.split('\n');
let bad=0;for(const t of L){const g=lv(t);if(!['-','ask'].includes(g)){bad++;console.log('LOUD',g,'|',t,'|',why(t).slice(0,140))}}console.log(`calm10: ${L.length} harmless, bad ${bad}`);process.exitCode=bad?1:0;
