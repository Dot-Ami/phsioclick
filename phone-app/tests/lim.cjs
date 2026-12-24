// reads limits in people's own words. first column: flags that must be there; ! means must NOT be there
const w=require('./lib.cjs')(),R=w.WHY.readLimits;let bad=0;
const T=`none|no exercise at all for two weeks
none|complete rest until friday
none|rest for 2 weeks
none|doctor told me to rest it
none|she said rest
none|no training for a month
none|bed rest
none|dont exercise until the scan
none|not to exercise
none|they told me not to do any exercise
none|no physical activity
!none|no exercise on my left leg
!none|no running for two weeks
!none|nothing over 10 kg
!none|rest between sets
!none|rest day every other day
!none|light exercise only
!none|walking and gentle exercise is fine
leg|no weight on that leg for 6 weeks
leg|doctor said no weight on my left leg for 6 weeks
leg|non weight bearing
leg|nwb 6 weeks
leg|im on crutches
leg|keep my weight off it for a month
leg|not allowed to put weight on my left foot
leg|stay off my feet
leg|partial weight bearing only
leg|the hospital put me in a boot for 4 weeks
leg|no leg day
leg|rest my knee
leg|no exercise on my left leg
leg|dont load the knee
!leg|no weight on my wrist
!leg|no running for two weeks
!leg|no lifting weights
arm|no weight on my wrist
arm|arm in a sling for 3 weeks
arm|cant use my right arm
arm|dont lift with my left arm
arm|no upper body
!arm|no squats
squat|he said no squats till march
squat|no lunges or squats
squat|avoid stairs
squat|no deep bending of my knee
squat|physio said dont bend my knee past 90
squat|no running, jumping or squatting
kneel|no kneeling
squat|physio says i shouldnt squat
squat|no leg press
!squat|squats are fine
!squat|no running. squats are ok
over|no overhead stuff
over|nothing above shoulder height
over|dont lift anything above my head
over|no reaching
push|no push ups
push|no bench or dips
pull|no pull ups
bend|no bending or twisting
twist|no bending or twisting
m:hip_hinge|no deadlifts
stretch|no stretching my hamstring
stretch|not to stretch it
press|dont massage it
press|no foam rolling
press|no deep tissue
core|no sit ups
core|no core work
core|nothing over 5 kg after my hernia operation
grip|no gripping
stand|no standing for long
stand|no walking
lift|no lifting over 5kg
lift|no heavy lifting
lift|nothing heavy`.split('\n');
for(const l of T){const [k,t]=l.split('|'),got=R(t),neg=k[0]==='!',on=got.includes(k.replace('!',''));if(on===neg){bad++;console.log('!!',k,'|',t,'->',got.join())}}
console.log(T.length,'limits, bad',bad);
// what each flag leaves
const MV=w.PROOF.MV;for(const k of ['leg','arm','squat','over','bend','core','stand'])console.log(k.padEnd(6),Object.keys(MV).filter(id=>!w.WHY.limitNo({limits:{no:[k],text:''}},id)).length,'left');
// typed while the limits question is open: do real limits count as limits?
const K=w.KNOW,L=T.filter(l=>!/^!none\|(rest|walking)|are (fine|ok)/.test(l)).map(l=>l.split('|')[1]),miss=[...new Set(L)].filter(t=>!K.likeLimit(t,R(t)));console.log('like a limit:',new Set(L).size-miss.length,'of',new Set(L).size,miss.join(' ; '));
const more=['max 5kg','nothing over 10 pounds','20 minutes only','until march','light stuff only','keep heart rate under 120','for 6 weeks no running','only walking','just physio exercises','no contact sport','5kg max','rest when it hurts','dont push through pain','no weights'];console.log('more missed:',more.filter(t=>!K.likeLimit(t,R(t))).join(' ; '));
