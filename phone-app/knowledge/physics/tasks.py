from solve import *
FR=['heel_r','ballin_r','ballout_r']; FL=['heel_l','ballin_l','ballout_l']; BOTH=FR+FL+['toe_r','toe_l']
two=lambda **k:{**{j+'_r':v for j,v in k.items()},**{j+'_l':v for j,v in k.items()}}
SIDE={'subtalar_angle_r':-1,'hip_adduction_r':1}
def mk(name,q,flat,over,sup,knobs,load=(),g=1.,arms=False):
    q,e=hang(q,flat,over,knobs) if arms else balance(q,flat,over,knobs) if knobs else (q,np.zeros(2)); T=place(q,flat); L=[(p,f(T) if callable(f) else f) for p,f in load]; t=Task(name,T,sup,L,g); t.off=e; t.q=q; return t
SQ={**two(hip_flexion=1,ankle_angle=.35),'flex_extension':-.45}
def hang(q,flat,over,knobs):
    """arms hang straight down whatever the trunk does"""
    for _ in range(6):
        q,e=balance(q,flat,over,knobs)
        v=d.xpos[B('thirdmc_r')]-d.xpos[B('humerus_r')]; a=np.degrees(np.arctan2(-v[1]*np.sign(1),-v[2])); u=d.xpos[B('head')]-d.xpos[B('pelvis')]
        for s in 'rl': q['shoulder_elv_'+s]=np.clip(q['shoulder_elv_'+s]+a*(-1),0,120)
        if abs(a)<2: break
    return q,e
def lying(name,q,flat,sup,load=(),g=1.):
    T=place(q,flat); t=Task(name,T,sup,load,g); t.off=np.zeros(2); t.q=q; return t
W=9.81
def build():
    X=[]
    X.append(mk('standing',{},FR,FR+FL,BOTH,['ankle_angle_r'] and [two(ankle_angle=1)]))
    X.append(mk('standing on one leg',{'knee_angle_l':50,'hip_flexion_l':15},FR,FR,FR,['ankle_angle_r',SIDE]))
    X.append(mk('walking, one foot down',{'knee_angle_l':50,'hip_flexion_l':15,'knee_angle_r':12},FR,FR,FR,['ankle_angle_r',SIDE],g=1.1))
    X.append(mk('running, one foot down',{'knee_angle_l':90,'hip_flexion_l':5,'knee_angle_r':40,'hip_flexion_r':30,'ankle_angle_r':20,'flex_extension':-8},FR,['ballin_r','ballout_r','heel_r'],FR+['toe_r'],['ankle_angle_r',SIDE],g=2.2))
    X.append(mk('stairs, pushing up',{'knee_angle_l':20,'hip_flexion_l':-5,'knee_angle_r':60,'hip_flexion_r':60,'ankle_angle_r':18,'flex_extension':-10},FR,FR,FR,[{'hip_flexion_r':1,'hip_flexion_l':1,'ankle_angle_r':.3},SIDE],g=1.05))
    X.append(mk('chair, getting up',{**two(knee_angle=80,hip_flexion=90,ankle_angle=20),'flex_extension':-20},FR,FR+FL,BOTH,[SQ]))
    X.append(mk('squat',{**two(knee_angle=95,hip_flexion=95,ankle_angle=25,shoulder_elv=70,elv_angle=85),'flex_extension':-10},FR,FR+FL,BOTH,[SQ]))
    X.append(mk('squat with 30 kg',{**two(knee_angle=100,hip_flexion=95,ankle_angle=25),'flex_extension':-5},FR,FR+FL,BOTH,[SQ],[('blade_r',(0,0,-15*W)),('blade_l',(0,0,-15*W))]))
    X.append(mk('lifting 30 kg from the floor',{**two(knee_angle=60,hip_flexion=95,ankle_angle=8,shoulder_elv=70,elv_angle=80),'flex_extension':-10},FR,FR+FL,BOTH,[SQ],[('palm_r',(0,0,-15*W)),('palm_l',(0,0,-15*W))],arms=True))
    X.append(mk('hinge with straight legs, 20 kg',{**two(knee_angle=15,hip_flexion=80,ankle_angle=-5,shoulder_elv=75,elv_angle=85),'flex_extension':-10},FR,FR+FL,BOTH,[two(hip_flexion=.3,ankle_angle=-1)],[('palm_r',(0,0,-10*W)),('palm_l',(0,0,-10*W))],arms=True))
    X.append(mk('bending over a sink',{**two(knee_angle=5,hip_flexion=35,shoulder_elv=50,elv_angle=80),'flex_extension':-30},FR,FR+FL,BOTH,[two(ankle_angle=1)]))
    X.append(mk('carrying 20 kg in one hand',{},FR,FR+FL,BOTH,[two(ankle_angle=1)],[('palm_r',(0,0,-20*W))]))
    X.append(mk('heel raise on one leg',{'knee_angle_l':50,'hip_flexion_l':15},FR,['ballin_r','ballout_r'],['ballin_r','ballout_r','toe_r'],['ankle_angle_r',SIDE]))
    q={**two(knee_angle=90,hip_flexion=45,ankle_angle=0),'shoulder_elv_r':20,'shoulder_elv_l':20}
    X.append(lying('bridge',{**two(knee_angle=80,hip_flexion=0,ankle_angle=-5)},['blade_r','blade_l','heel_r'],['blade_r','blade_l','head']+FR+FL))
    X.append(lying('bridge on one leg',{'knee_angle_r':80,'hip_flexion_r':0,'knee_angle_l':10,'hip_flexion_l':5,'ankle_angle_r':-5},['blade_r','blade_l','heel_r'],['blade_r','blade_l','head']+FR))
    X.append(lying('plank',{**two(shoulder_elv=85,elv_angle=90,elbow_flexion=90,ankle_angle=10)},['elbow_r','elbow_l','toe_r'],['elbow_r','elbow_l','palm_r','palm_l','toe_r','toe_l','ballin_r','ballin_l','ballout_r','ballout_l']))
    X.append(lying('push-up',{**two(shoulder_elv=70,elv_angle=60,elbow_flexion=80,ankle_angle=20,shoulder_rot=0)},['palm_r','palm_l','toe_r'],['palm_r','palm_l','toe_r','toe_l','ballin_r','ballin_l','ballout_r','ballout_l']))
    X.append(mk('reaching overhead with 3 kg',{'shoulder_elv_r':130,'elv_angle_r':60,'elbow_flexion_r':15},FR,FR+FL,BOTH,[two(ankle_angle=1)],[('palm_r',(0,0,-3*W))]))
    X.append(mk('arm out to the side with 3 kg',{'shoulder_elv_r':85,'elv_angle_r':20,'elbow_flexion_r':5},FR,FR+FL,BOTH,[two(ankle_angle=1)],[('palm_r',(0,0,-3*W))]))
    X.append(mk('curl with 8 kg',{'elbow_flexion_r':80,'pro_sup_r':-60},FR,FR+FL,BOTH,[two(ankle_angle=1)],[('palm_r',(0,0,-8*W))]))
    X.append(mk('row, 20 kg pull',{**two(knee_angle=20,hip_flexion=20),'shoulder_elv_r':25,'elv_angle_r':30,'elbow_flexion_r':90},FR,FR+FL,BOTH+[('chest',(0,1,0)),('front',(0,1,0))],[two(ankle_angle=1)],[('palm_r',(0,-20*W,0))]))
    X.append(mk('pushing 20 kg away',{**two(knee_angle=10,hip_flexion=5),'shoulder_elv_r':60,'elv_angle_r':70,'elbow_flexion_r':60},FR,FR+FL,BOTH+[('blade_r',(0,-1,0)),('blade_l',(0,-1,0)),('sit_r',(0,-1,0))],[two(ankle_angle=1)],[('palm_r',(0,20*W,0))]))
    X.append(mk('pulling 20 kg down',{**two(knee_angle=10),'shoulder_elv_r':120,'elv_angle_r':50,'elbow_flexion_r':50},FR,FR+FL,BOTH,[two(ankle_angle=1)],[('palm_r',(0,0,20*W))]))
    X.append(mk('desk, arms forward',{**two(knee_angle=5,shoulder_elv=35,elv_angle=80,elbow_flexion=80),'flex_extension':-15},FR,FR+FL,BOTH,[two(ankle_angle=1)]))
    return X
