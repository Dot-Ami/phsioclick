# which muscles do each joint action, in percent, averaged over the range people use
from solve import *
import json
s='_r'; A=[('hip_ext','Hip straightening','hip_flexion_r',-1,[{'hip_flexion_r':h,'knee_angle_r':k} for h,k in((0,10),(30,30),(60,60),(90,90))]),('hip_flex','Knee lift','hip_flexion_r',1,[{'hip_flexion_r':h,'knee_angle_r':h} for h in(0,30,60,90)]),
('hip_abd','Leg out to the side','hip_adduction_r',-1,[{'hip_adduction_r':h} for h in(5,-10,-25)]),('hip_add','Leg in to the middle','hip_adduction_r',1,[{'hip_adduction_r':h,'hip_flexion_r':f} for h in(-20,0) for f in (0,30)]),('hip_out','Hip turning out','hip_rotation_r',-1,[{'hip_flexion_r':f} for f in(0,30)]),('hip_in','Hip turning in','hip_rotation_r',1,[{'hip_flexion_r':f} for f in(0,45,90)]),
('knee_ext','Knee straightening','knee_angle_r',-1,[{'knee_angle_r':k,'hip_flexion_r':h} for k,h in((20,20),(60,60),(90,80))]),('knee_flex','Knee bending','knee_angle_r',1,[{'knee_angle_r':k,'hip_flexion_r':h} for k,h in((10,10),(50,20),(80,30))]),('ankle_down','Heel raise','ankle_angle_r',-1,[{'ankle_angle_r':a,'knee_angle_r':k} for a in(10,-10) for k in (5,60)]),('ankle_up','Toes up','ankle_angle_r',1,[{'ankle_angle_r':a} for a in(0,-20)]),('foot_in','Sole turning in','subtalar_angle_r',1,[{}]),('foot_out','Sole turning out','subtalar_angle_r',-1,[{}]),
('trunk_ext','Trunk straightening up','flex_extension',1,[{'flex_extension':f} for f in(0,-20,-40)]),('trunk_flex','Trunk curling','flex_extension',-1,[{'flex_extension':f} for f in(0,-20)]),('trunk_side','Trunk side bend','lat_bending',1,[{}]),('trunk_turn','Trunk turning','axial_rotation',1,[{}]),
('elb_flex','Elbow bending','elbow_flexion_r',1,[{'elbow_flexion_r':e,'pro_sup_r':-40} for e in(30,60,90)]),('elb_ext','Elbow straightening','elbow_flexion_r',-1,[{'elbow_flexion_r':e} for e in(30,60,90)]),('wr_ext','Wrist bending back','flexion_r',-1,[{'elbow_flexion_r':80}]),('wr_flex','Wrist bending forward','flexion_r',1,[{'elbow_flexion_r':80}]),('palm_up','Palm turning up','pro_sup_r',-1,[{'elbow_flexion_r':80}]),('palm_down','Palm turning down','pro_sup_r',1,[{'elbow_flexion_r':80}]),
('sh_side','Arm out to the side','shoulder_elv_r',1,[{'shoulder_elv_r':e,'elv_angle_r':20} for e in(45,75,100)]),('sh_front','Arm forward and up','shoulder_elv_r',1,[{'shoulder_elv_r':e,'elv_angle_r':80} for e in(45,75,100)]),('sh_down','Arm pulling down','shoulder_elv_r',-1,[{'shoulder_elv_r':e,'elv_angle_r':40} for e in(60,90,120)]),('sh_out','Arm turning out','shoulder_rot_r',-1,[{'shoulder_elv_r':e,'elv_angle_r':20} for e in(20,60)]),('sh_in','Arm turning in','shoulder_rot_r',1,[{'shoulder_elv_r':e,'elv_angle_r':20} for e in(20,60)])]
out={}
for id,n,j,sg,Q in A:
    S=np.zeros(m.nu); N=[]
    for q in Q:
        T=pose(q); a,F,P=muscles(); F=F*BOOST; t=np.maximum((a@T)[:,6+FREE.index(j)]*sg*F,0); S+=t/t.sum(); N.append(t.sum())
    S/=len(Q); g={}; mu={}
    for i,v in enumerate(S):
        if v>.001: g[G[i]]=g.get(G[i],0)+v; mu[AN[i]]=round(float(v),3)
    out[id]={'n':n,'nm':round(float(np.mean(N))),'g':{k:round(float(v),3) for k,v in sorted(g.items(),key=lambda x:-x[1]) if v>.015},'m':{k:v for k,v in sorted(mu.items(),key=lambda x:-x[1])[:14]}}
    print(f"{n:26s} {np.mean(N):4.0f} Nm  "+' '.join(f'{k}:{v*100:.0f}' for k,v in list(out[id]['g'].items())[:7]))
json.dump(out,open('shares.json','w'))
