// Any recent operation is heard, whatever it is called. A look with a camera, a drug or a word that only sounds like one is none. SITE=<app> node w10_ops.cjs
const w=require('./lib.cjs')();const R=(w.HONEST||w.HON||{}).RISKS||w.RISKS;const re=(R.op.re||R.op.find||R.op.op||Object.values(R.op).find(x=>x instanceof RegExp||x&&x.test)||R.op);let bad=0;const yes=`hysterectomy six weeks ago
had a hysterectomy last month
i had a mastectomy in october
lumpectomy two weeks ago
splenectomy a month ago
tonsillectomy last week
i had a discectomy 3 weeks ago
vasectomy on friday
prostatectomy last month
gallbladder out last week
rhinoplasty two weeks ago
abdominoplasty last month
i had an osteotomy on my shin
hip arthroplasty in september
laparotomy last month
tracheostomy was closed last week
laparoscopy on tuesday
knee arthroscopy last week
keyhole surgery on my shoulder
rotator cuff repair 5 weeks ago
hernia repair last month
carpal tunnel release two weeks ago
trigger finger release last week
fixation of my ankle last month
they removed a kidney last month
had a cyst removed from my back last week
got a mole cut out on my shoulder yesterday
breast reduction 5 weeks ago
tummy tuck two weeks ago
liver transplant this spring
c section 7 weeks ago
caesarean 5 weeks ago
i got 12 stitches in my knee on sunday
staples in my scalp
they put pins in my wrist last week
had my wisdom teeth out on monday
my detached retina was fixed two weeks ago
retina surgery last month
gastric sleeve last month
liposuction 2 weeks ago
donated a kidney in the summer
skin graft on my arm last month
my appendix came out last week
i got my tubes tied last month
spinal fusion in august
i had my meniscus trimmed
the surgeon reattached my tendon
a biopsy on my thigh yesterday
heart ablation last week
i was under general anesthetic on monday`.split('\n'),no=`i want fat reduction
tension release in my neck
myofascial release every week
stress reduction is my goal
pain reduction
colonoscopy tomorrow
i have a colonoscopy booked
i got a stitch in my side while running
i want to remove belly fat
take the chair out of the plan
i removed squats from my routine
hip flexor release with a ball
foam roll release for calves
my trainer is a repair man
tuck your chin
tuck jumps are fun
i tried posture correction
anatomy class
i like the custom routine
i did a biceps workout
transplanted my tomatoes`.split('\n');
const hit=t=>{const x=t.toLowerCase();return re.test?re.test(x):false};for(const t of yes)if(!hit(t)){bad++;console.log('NOT HEARD',t)}for(const t of no)if(hit(t)){bad++;console.log('WRONG',t)}console.log('operations',yes.length,'others',no.length,'bad',bad);process.exitCode=bad?1:0;
