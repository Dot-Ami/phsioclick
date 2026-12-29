// An order from any health profession is heard, whatever they are called, and so is "I have to wear a sling" and "not below 90". A plain wish is none. SITE=<app> node w10_told.cjs
const K=require('./lib.cjs')().KNOW;let bad=0;const yes=`my gynecologist said no lifting for 6 weeks
my gynaecologist told me not to do crunches
the dentist said no exercise for three days
my eye doctor told me not to lift anything heavy
the ophthalmologist said keep my head up and no bending over
my cardiologist wants my heart rate under 110
the neurologist said no running for now
my urologist told me to avoid cycling
the midwife said i should stop lying on my back
a nurse told me to stay off it for a week
the nurse at 811 said rest it for two days
811 told me not to put weight on it
my chiropractor said no deadlifts for a month
my podiatrist says i cant run until the boot is off
the rheumatologist said nothing heavy
my oncologist said go easy and no impact
the dermatologist said no sweating until the stitches are out
the wound clinic doesnt want me sweating
my optometrist told me not to do inversions
the anesthetist said no training for 24 hours
the paramedics told me to rest today
my endocrinologist said not to lift over 20 pounds
the kinesiologist said dont go below parallel
the pharmacist said avoid the sun and hard training on this antibiotic
the walk in clinic said dont lift with that arm
i have to wear a sling for 4 weeks
i have to wear a boot for six weeks
i need to wear a brace day and night
im supposed to wear a splint for another month
they put me in a walking boot yesterday
i am in a sling
wearing a cast on my left wrist
got to keep my leg elevated for 3 days
i must not lift anything over 5 kg
i mustnt twist my back
i may not drive or lift
the surgeon said not below 90 degrees
the hospital told me not above shoulder height
my physio said nothing past 90
doctor says keep my heart rate below 120
the doc said no higher than shoulder level
my neurosurgeon told me not to bend or twist
the discharge papers say no stairs for a week
physio wants me to keep it straight for now`.split('\n'),no=`i must not forget to stretch
i wear a knee brace when i squat
i have to keep going
my friend said no pain no gain
my gynecologist said i can train again
the dentist said my teeth are great
i want to go below parallel in my squat
my cardiologist said everything is fine
i have to wear glasses
i keep my back straight when i lift
my trainer said keep your chest up
i cannot get above 100 kg on bench
the eye doctor cleared me to run
i have to wear a suit at work and my back is stiff
i got new running shoes, they are not too heavy
the boot camp class was fun
i want to lift more than 50 kg
my mom is a nurse
keep me under 30 minutes please
i used to wear a brace years ago`.split('\n');
for(const t of yes)if(!K.toldLimit(t)){bad++;console.log('NOT HEARD',t)}for(const t of no)if(K.toldLimit(t)){bad++;console.log('WRONG',t)}console.log('orders',yes.length,'plain',no.length,'bad',bad);process.exitCode=bad?1:0;
