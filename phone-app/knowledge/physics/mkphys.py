# Puts the results of the body model into one small file for the app: phys.json
#  J joint actions: share of the turning force per muscle group (percent). est = from anatomy books, because the model has no such muscles.
#  T everyday tasks: how hard each group works (percent of its strength)
#  W who works harder when one group has half its strength: [group, percent harder, in which task]
import json,collections
D={}
for f in ('weak_0.json','weak_1.json'): D.update(json.load(open(f)))
SKIP={'squat with 30 kg','lifting 30 kg from the floor'}
TN={'standing':'standing','walking, one foot down':'each step when you walk','stairs, pushing up':'going up stairs','squat':'squatting','bending over a sink':'bending over a sink','heel raise on one leg':'rising onto your toes on one leg','bridge on one leg':'a bridge on one leg','push-up':'a push-up','arm out to the side with 3 kg':'lifting your arm out to the side','row, 20 kg pull':'pulling something toward you','pulling 20 kg down':'pulling something down','standing on one leg':'standing on one leg','running, one foot down':'each step when you run','chair, getting up':'getting up from a chair','hinge with straight legs, 20 kg':'picking something up with straight legs','carrying 20 kg in one hand':'carrying a heavy bag in one hand','bridge':'a bridge','plank':'a plank','reaching overhead with 3 kg':'reaching overhead','curl with 8 kg':'lifting something with your forearms','pushing 20 kg away':'pushing something away','desk, arms forward':'reaching forward at a desk'}
ONE={'walking, one foot down','stairs, pushing up','heel raise on one leg','bridge on one leg','standing on one leg','running, one foot down','carrying 20 kg in one hand'}
def two(e,one):
    o=collections.defaultdict(list)
    for k,v in e.items(): o[k.rsplit('.',1)[0]].append(v)
    return {g:(max(v,key=abs) if one else sum(v)/2) for g,v in o.items()}
T={};W=collections.defaultdict(dict)
for t,o in D.items():
    if t in SKIP: continue
    b=two(o['base'],t in ONE); T[TN[t]]={g:round(v*100) for g,v in sorted(b.items(),key=lambda x:-x[1]) if v>=.05}
    for x,w in o['weak'].items():
        if b.get(x,0)<.04: continue   # it hardly works here, so losing it says nothing
        for g,v in two(w['d'],t in ONE).items():
            base=b.get(g,0)
            if g!=x and v>.03 and v>W[x].get(g,(0,))[0]: W[x][g]=(v,TN[t],base)
J={k:{'n':v['n'],'g':{g:round(x*100) for g,x in v['g'].items() if x>=.03}} for k,v in json.load(open('shares.json')).items()}
EST={'blade_up':('Turning the shoulder blade up, when the arm lifts',{'serratus_anterior':50,'upper_trap':25,'lower_trap':25}),'blade_back':('Pulling the shoulder blades together',{'middle_trap':60,'lower_trap':20,'upper_trap':10,'lats':10}),'blade_lift':('Shrugging',{'upper_trap':50,'levator_scapulae':35,'middle_trap':15}),'blade_down':('Pulling the shoulder blade down',{'lower_trap':45,'lats':35,'serratus_anterior':20}),'blade_fwd':('Reaching the shoulder blade forward',{'serratus_anterior':80,'chest':20}),'neck_back':('Holding the head up',{'neck':75,'upper_trap':20,'levator_scapulae':5}),'neck_turn':('Turning the head',{'neck':85,'upper_trap':10,'levator_scapulae':5}),'breathe':('Breathing in',{'deep_belly_diaphragm':80,'neck':10,'serratus_anterior':10}),'arch':('Holding up the arch',{'foot_arch':45,'inner_ankle':35,'big_toe':20}),'grip':('Gripping',{'forearm':80,'hand':20})}
for k,(n,g) in EST.items(): J[k]={'n':n,'g':g,'est':1}
# the shoulder blade and neck muscles are not in the model: who steps in is known from studies of nerve injuries
# keep a pair only when both muscles really do one job together (share a movement), or sit next to each other in the chain of a step; the rest is noise of the solver
CHAIN={('front_thigh','glute_max'),('front_thigh','calf_deep'),('calf_deep','front_thigh'),('glute_max','front_thigh'),('triceps','chest'),('triceps','front_deltoid'),('obliques','abs'),('abs','obliques'),('forearm','biceps'),('hamstrings','calf_big')}
def mates(a,b): return (a,b) in CHAIN or any(min(v['g'].get(a,0),v['g'].get(b,0))>=5 for v in J.values())
for x in W: W[x]={g:v for g,v in W[x].items() if mates(x,g) and not (v[2]<.02 and v[0]>.6)}
SEEN={'serratus_anterior':[['upper_trap',30,'lifting your arm'],['lower_trap',20,'lifting your arm']],'lower_trap':[['upper_trap',20,'lifting your arm']],'middle_trap':[['levator_scapulae',20,'pulling something toward you']],'upper_trap':[['levator_scapulae',30,'carrying a heavy bag in one hand']],'deep_belly_diaphragm':[['neck',15,'heavy breathing']],'foot_arch':[['inner_ankle',15,'each step when you walk']]}
# two pairs that come out of the solver but make no sense for that task
for a,b in (('forearm','biceps'),('hip_flexors','inner_thigh')):
    if W[a].get(b,(0,''))[1] in ('a bridge on one leg','a push-up'): del W[a][b]
OUT={x:[[g,round(v[0]*100),v[1]] for g,v in sorted(m.items(),key=lambda z:-z[1][0])[:6] if v[0]>=.05] for x,m in W.items()}
for x,l in SEEN.items(): OUT[x]=[*l]
json.dump({'note':'From a computer model of a body with 416 muscles (MyoSim, Apache 2.0), an average healthy adult. est and the shoulder blade, neck, breathing and foot arch lines are estimates from anatomy books and nerve injury studies, not from the model.','J':J,'T':T,'W':OUT,'E0':sorted(SEEN)},open('phys.json','w'),ensure_ascii=False,separators=(',',':'))
import os; print(os.path.getsize('phys.json')); 
for x in OUT: print(x,OUT[x][:4])
print(T['each step when you walk'],T['standing on one leg'],T['a plank'])
