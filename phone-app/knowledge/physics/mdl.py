# The research body (MyoSim full body, Apache 2.0) with helpers. Independent joints only: linked joints are folded into the joint that drives them.
import sys,warnings; warnings.filterwarnings('ignore'); sys.path.insert(0,'./myo_sim')
import numpy as np, mujoco
from myo_sim.build.compose import build_spec
m=build_spec('myofullbody').compile(); d=mujoco.MjData(m)
JN=[m.joint(i).name for i in range(m.njnt)]; AN=[m.actuator(i).name for i in range(m.nu)]; BN=[m.body(i).name for i in range(m.nbody)]
adr={n:m.joint(n).qposadr[0] for n in JN}; dof={n:m.joint(n).dofadr[0] for n in JN}; rng={n:m.joint(n).range.copy() for n in JN}
# linked joints
LINK={}
for e in range(m.neq):
    if m.eq_type[e]==mujoco.mjtEq.mjEQ_JOINT and m.eq_active0[e]:
        a,b=m.eq_obj1id[e],m.eq_obj2id[e]; LINK[JN[a]]=(JN[b] if b>=0 else None,m.eq_data[e,:5].copy())
FREE=[n for n in JN if n not in LINK and n!='root']
def pose(q=None,root=None):
    """q: free joint -> degrees. root: 7 numbers."""
    d.qpos[:]=m.qpos0; d.qvel[:]=0; q=q or {}
    if root is not None: d.qpos[:7]=root
    val={n:np.radians(q.get(n,0.)) for n in FREE}
    for n in FREE: val[n]=min(max(val[n],rng[n][0]) ,rng[n][1]) if rng[n][1]>rng[n][0] else val[n]; d.qpos[adr[n]]=val[n]
    dv={}
    for n,(p,c) in LINK.items():
        if p is None: d.qpos[adr[n]]=m.qpos0[adr[n]]+c[0]; dv[n]=0; continue
        x=d.qpos[adr[p]]-m.qpos0[adr[p]]; d.qpos[adr[n]]=m.qpos0[adr[n]]+sum(c[k]*x**k for k in range(5)); dv[n]=sum(k*c[k]*x**(k-1) for k in range(1,5))
    T=np.zeros((m.nv,6+len(FREE))); T[:6,:6]=np.eye(6)
    for i,n in enumerate(FREE): T[dof[n],6+i]=1
    for n,(p,c) in LINK.items():
        if p is not None: T[dof[n],6+FREE.index(p)]+=dv[n]
    return T
def muscles():
    """moment arms (nu x nv, metres) and the most each muscle can pull at this length, active and passive (N)."""
    d.ctrl[:]=0; d.act[:]=0; mujoco.mj_forward(m,d); pas=-d.actuator_force.copy()
    d.act[:]=1; d.ctrl[:]=1; mujoco.mj_forward(m,d); full=-d.actuator_force.copy(); d.act[:]=0; d.ctrl[:]=0; mujoco.mj_forward(m,d)
    A=np.zeros((m.nu,m.nv)); mujoco.mju_sparse2dense(A,d.actuator_moment,d.moment_rownnz,d.moment_rowadr,d.moment_colind)
    return -A,np.maximum(full-pas,0),np.maximum(pas,0)   # pulling shortens: torque = -A*F ... sign folded in
