from mdl import *
from mgroups import group,side
from scipy.optimize import nnls,lsq_linear
import time
G=[group(a) for a in AN]; SD=[side(a) for a in AN]
# the model's trunk is weak and stiff at rest: real adults extend the trunk with about 250 Nm, and standing needs almost nothing
TR=np.array([g in('low_back','mid_back','side_low_back','abs','obliques') or a.startswith('Ps_') for g,a in zip(G,AN)]); CAL={'low_back':2.,'mid_back':2.,'side_low_back':2.,'abs':2.,'obliques':2.,'front_thigh':.7,'calf_big':.6,'calf_deep':.6,'front_deltoid':1.5,'side_deltoid':1.5,'rear_deltoid':1.5,'triceps':1.5}; BOOST=np.array([CAL.get(g,1.) for g in G])  # set against measured strength of ordinary adults
B=lambda n:m.body(n).id
pose({}); mujoco.mj_forward(m,d)
def loc(body,world): b=B(body); return d.xmat[b].reshape(3,3).T@(np.array(world)-d.xpos[b])
def tip(name):
    pass
Z0=.055
PT={}
for s,sg in(('r',-1),('l',1)):
    x=-.025+sg*.085
    PT['heel_'+s]=('calcn_'+s,loc('calcn_'+s,[x-.0*sg,.235,Z0])); PT['ballin_'+s]=('calcn_'+s,loc('calcn_'+s,[x-sg*.03,.035,Z0])); PT['ballout_'+s]=('calcn_'+s,loc('calcn_'+s,[x+sg*.045,.05,Z0])); PT['toe_'+s]=('toes_'+s,loc('toes_'+s,[x,-.02,Z0]))
    PT['knee_'+s]=('tibia_'+s,loc('tibia_'+s,d.xpos[B('tibia_'+s)]+[0,-.05,-.04]))
    PT['sit_'+s]=('pelvis',loc('pelvis',[-.025+sg*.06,.20,.88]))
    PT['blade_'+s]=('torso',loc('torso',[-.025+sg*.08,.30,1.42])); PT['palm_'+s]=('thirdmc_'+s,np.zeros(3)); PT['elbow_'+s]=('ulna_'+s,np.zeros(3)); PT['hipout_'+s]=('femur_'+s,loc('femur_'+s,d.xpos[B('femur_'+s)]+[sg*.09,0,-.03]))
PT['chest']=('torso',loc('torso',[-.025,.08,1.35])); PT['head']=('head',np.zeros(3)); PT['front']=('pelvis',loc('pelvis',[-.025,0.0,.95]))
def world(p): b,l=PT[p]; b=B(b); return d.xpos[b]+d.xmat[b].reshape(3,3)@l
def place(q,flat=None,root=None):
    """put the body so that three points lie on the floor (flat = names of three points), or with the root given"""
    T=pose(q,root); mujoco.mj_forward(m,d)
    if flat:
        P=np.array([world(p) for p in flat]); n=np.cross(P[1]-P[0],P[2]-P[0]); n/=np.linalg.norm(n)
        if n@(d.subtree_com[1]-P[0])<0: n=-n
        z=np.array([0,0,1.]); v=np.cross(n,z); c=n@z; K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); Rm=np.eye(3)+K+K@K/(1+c) if c>-.999 else np.diag([1,-1,-1.])
        R0=np.zeros(9); mujoco.mju_quat2Mat(R0,d.qpos[3:7]); R1=Rm@R0.reshape(3,3); p1=Rm@(d.qpos[:3]-P[0]); q4=np.zeros(4); mujoco.mju_mat2Quat(q4,R1.reshape(-1)); r=np.concatenate([p1,q4]); T=pose(q,r); mujoco.mj_forward(m,d)
    return T
kn=lambda k:[(k,1)] if isinstance(k,str) else list(k.items())
def balance(q,flat,over,knobs,it=25):
    """turn the knob joints until the centre of mass is over the middle of the support points"""
    q=dict(q)
    for _ in range(it):
        place(q,flat); e=d.subtree_com[1][:2]-np.mean([world(p)[:2] for p in over],0)
        if np.linalg.norm(e)<.004: break
        J=[]
        for k in knobs:
            q2=dict(q)
            for j,c in kn(k): q2[j]=q2.get(j,0)+c
            place(q2,flat); e2=d.subtree_com[1][:2]-np.mean([world(p)[:2] for p in over],0); J.append(e2-e)
        st=np.linalg.lstsq(np.array(J).T,-e,rcond=None)[0]; st=np.clip(st,-8,8)
        for k,s in zip(knobs,st):
            for j,c in kn(k): q[j]=q.get(j,0)+c*s
    place(q,flat); return q,d.subtree_com[1][:2]-np.mean([world(p)[:2] for p in over],0)
DIR=[(.6,0,1),(-.6,0,1),(0,.6,1),(0,-.6,1),(0,0,1)]
class Task:
    def __init__(s,name,T,sup,load=(),g=1.,frames=None):
        """sup: contact points on the floor (or [point, normal]); load: [point, force vector N]"""
        s.name=name; A,F,P=muscles(); F=F*BOOST; P=P*(1-TR); s.F=F; s.P=P
        bias=d.qfrc_bias.copy()*g; b=T.T@(bias-A.T@P); cols=[]
        for c in sup:
            p,n=(c,(0,0,1)) if isinstance(c,str) else c; Jp=np.zeros((3,m.nv)); mujoco.mj_jac(m,d,Jp,None,world(p),B(PT[p][0])); n=np.array(n,float)/np.linalg.norm(n); u=np.cross(n,[.3,.9,.2]); u/=np.linalg.norm(u); v=np.cross(n,u)
            mu=1. if n[2]>.7 else .3   # walls and chair backs give little grip
            for dx,dy,dz in DIR: cols.append(T.T@(Jp.T@(u*dx*mu+v*dy*mu+n*dz)))
        for p,f in load:
            Jp=np.zeros((3,m.nv)); mujoco.mj_jac(m,d,Jp,None,world(p),B(PT[p][0])); b-=T.T@(Jp.T@np.array(f,float))
        s.A=(T.T@A.T); s.C=np.array(cols).T*100 if cols else np.zeros((len(b),0)); s.b=b; s.w=np.ones(len(b)); s.w[:3]=.3
        s.keep=[i for i in range(len(b)) if i<6 or not any(x in FREE[i-6] for x in('mcp','pm2','pm3','pm4','pm5','md','cmc','mtp')) and not FREE[i-6].startswith(('ip_','mp_'))]
    def solve(s,scale=None,eps=.05):
        F=s.F*(scale if scale is not None else 1); k=s.keep; M=np.hstack([s.A[k]*F,s.C[k]])*s.w[k][:,None]; n=len(F); e=np.sqrt(eps); R=np.zeros((n+s.C.shape[1],)); R[:n]=e; R[n:]=.02
        H=np.vstack([M,np.diag(R)]); y=np.concatenate([s.b[k]*s.w[k],np.zeros(len(R))]); x=np.zeros(len(R)); full=np.zeros(len(R),bool)
        for _ in range(12):   # never below 0; those that hit their most stay there
            fr=~full; x[:]=0; x[full]=1; x[fr]=nnls(H[:,fr],y-H[:,full].sum(1),maxiter=6000)[0]; o=np.where(x[:n]>1.0001)[0]
            if not len(o): break
            full[o]=True
        res=M@x-y[:len(k)]
        return x[:n],x[n:]*100,res
def bygroup(a,F,per='act'):
    """effort of each group on each side: strength-weighted mean activation"""
    o={}
    for i,g in enumerate(G):
        if F[i]<1: continue
        k=g+'.'+SD[i]; u=o.setdefault(k,[0,0]); u[0]+=a[i]*F[i]; u[1]+=F[i]
    return {k:v[0]/v[1] for k,v in o.items()}
