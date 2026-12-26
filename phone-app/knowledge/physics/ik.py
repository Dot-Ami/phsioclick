# puts the research body into every exercise pose of the app, then asks which muscles hold it there and which are long
from solve import *
import json,sys,re
D=json.load(open(sys.argv[1] if len(sys.argv)>1 else 'poses_out.json')); only=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2] else None
KG={'light_raise':1.5,'hip_hinge':8,'overhead_press':6,'wrist_lower':3,'thumb_traps':0}; BAND=60.; PUSH={}
cv=lambda p:np.array([p[0],-p[2],p[1]])
MK=[('thigh','femur',3),('shin','tibia',3),('foot','talus',2),('toe','toes',2),('uarm','humerus',2),('farm','ulna',3),('hand','lunate',3),('f1','3proxph',2),('th1','proximal_thumb',.5)]
nj=len(FREE); lo=np.array([rng[n][0] for n in FREE]); hi=np.array([rng[n][1] for n in FREE]); CEN=np.zeros(nj)
def ik(P,q0=None,it=70):
    tg=[(B(b+'_'+s),cv(P[a+'.'+s]),w) for a,b,w in MK for s in 'rl']+[(B('head'),cv(P['head'])+0,1.)]
    hipm=(cv(P['thigh.r'])+cv(P['thigh.l']))/2; up=cv(P['sp1'])-cv(P['pelvis']); lat=cv(P['thigh.l'])-cv(P['thigh.r']); lat/=np.linalg.norm(lat); 
    sh=(cv(P['uarm.r'])+cv(P['uarm.l']))/2; u=(sh-hipm)*.5+cv(P['sp2'])-cv(P['pelvis']); u-=u@lat*lat; u/=np.linalg.norm(u); fw=np.cross(u,lat); R=np.stack([lat,-fw if False else np.cross(u,lat),u],1)
    if np.linalg.det(R)<0: R[:,1]*=-1
    qt=np.zeros(4); mujoco.mju_mat2Quat(qt,R.reshape(-1)); q=np.zeros(nj) if q0 is None else q0.copy()
    for n,v in (('knee_angle',30),('elbow_flexion',30),('shoulder_elv',40),('hip_flexion',20)):
        for s in 'rl': q[FREE.index(n+'_'+s)]=np.radians(v)
    root=np.concatenate([[0,0,0],qt]); pose(dict(zip(FREE,np.degrees(q))),root); mujoco.mj_forward(m,d); root[:3]=hipm-(d.xpos[B('femur_r')]+d.xpos[B('femur_l')])/2+root[:3]
    lam=1e-3
    for k in range(it):
        T=pose(dict(zip(FREE,np.degrees(q))),root); mujoco.mj_kinematics(m,d); mujoco.mj_comPos(m,d); rows=[];e=[]
        for b,t,w in tg:
            J=np.zeros((3,m.nv)); mujoco.mj_jacBody(m,d,J,None,b); rows.append(w*(J@T)); e.append(w*(t-d.xpos[b]))
        J=np.vstack(rows); e=np.concatenate(e); reg=np.full(6+nj,.004); reg[:6]=0; H=J.T@J+np.diag(reg+lam); g=J.T@e-np.concatenate([np.zeros(6),reg[6:]*q]); dx=np.linalg.solve(H,g); s=min(1,.35/max(1e-9,np.abs(dx).max())); dx*=s
        root[:3]+=dx[:3]; dq=np.zeros(4); mujoco.mju_axisAngle2Quat(dq,dx[3:6]/max(1e-12,np.linalg.norm(dx[3:6])),np.linalg.norm(dx[3:6])); nq=np.zeros(4); mujoco.mju_mulQuat(nq,root[3:],dq); root[3:]=nq/np.linalg.norm(nq); q=np.clip(q+dx[6:],lo,hi)
        if np.abs(dx).max()<1e-3: break
    T=pose(dict(zip(FREE,np.degrees(q))),root); mujoco.mj_forward(m,d); err=max(np.linalg.norm(t-d.xpos[b]) for b,t,w in tg if w>=2); return T,q,root,err
CP=[k for k in PT]
def contacts(P,props,tol=.05):
    out=[]
    for k in CP:
        w=world(k); best=None
        r={'palm':.03,'elbow':.04,'knee':.03,'head':.1,'blade':.03,'sit':.03,'chest':.04,'front':.04,'hipout':.03}.get(k.split('_')[0],.0)
        if w[2]-r<tol: best=(k,(0,0,1))
        for q in props:
            if q['a']==0 or q.get('body'): continue
            c=cv(q['p']); 
            if q['s']=='ball':
                v=w-c; L=np.linalg.norm(v)
                if L-q['k'][0]/2-r<tol: best=best or (k,tuple(v/L))
                continue
            if q['s']!='box': continue
            Q=np.array(q['q'] or [0,0,0,1.]); 
            def rot(v,inv=False):
                x=Q[:3]*(-1 if inv else 1); t=2*np.cross(x,v); return v+Q[3]*t+np.cross(x,t)
            pa=np.array([w[0],w[2],-w[1]]); l=rot(pa-np.array(q['p']),True); h=np.array(q['k'])/2; o=np.abs(l)-h
            if (o-r<tol).all() and (o>-.09).any():
                i=int(np.argmax(o)); n=np.zeros(3); n[i]=np.sign(l[i]); n=rot(n); best=best or (k,(n[0],-n[2],n[1]))
        if best: out.append(best)
    ks={x[0] for x in out}
    if ('blade_r' in ks or 'blade_l' in ks) and ('heel_r' in ks or 'heel_l' in ks) and min(world('blade_r')[2],world('blade_l')[2])<.12: out=[x for x in out if not x[0].startswith(('ball','toe'))]
    if 'blade_r' in ks or 'blade_l' in ks or 'chest' in ks: out=[x for x in out if not x[0].startswith(('palm','elbow'))]
    return out
def loads(id,mv,j,P):
    L=[]; raw=mv['raw']
    for p in raw:
        if p.get('tube') and p.get('c','').lower()=='#ff7a45':
            pts=[]
            for t in p['tube']:
                if isinstance(t,list): pts.append((None,cv(t)))
                else: pts.append((t['on'],None))
            for a,b in zip(pts,pts[1:]):
                for (on,_),(on2,w2) in ((a,b),(b,a)):
                    if on and on.split('.')[0] in('hand','f1','rad','farm'):
                        h='palm_'+on[-1]; o=world(h); t=w2 if on2 is None else (world('palm_'+on2[-1]) if on2.startswith('hand') else cv(P[on2])); v=t-o; n=np.linalg.norm(v)
                        if n>.05: L.append((h,v/n*BAND))
        elif p.get('push') and j==p.get('pose',1):   # a push against something that does not move: the thing pushes back
            f=p.get('from'); on=f.get('on') if isinstance(f,dict) else None; dr=cv(p['push']); dr=dr/np.linalg.norm(dr); o=cv(P[on]) if on else cv(f)
            h=min((c for c in CP if c.split('_')[0] in('palm','heel','ballin','knee','hipout','elbow','head')),key=lambda c:np.linalg.norm(world(c)-o)); L.append((h,-dr*PUSH.get(id,70.)))
        elif p.get('on','').startswith('hand') and p.get('s')=='cyl' and id in KG and KG[id]: 
            h='palm_'+p['on'][-1]
            if not any(x[0]==h for x in L): L.append((h,np.array([0,0,-9.81*KG[id]])))
    return L
if __name__=='__main__':
    import os; K,NN=int(os.environ.get("K",0)),int(os.environ.get("NN",1)); D=dict(list(D.items())[K::NN]); out={}
    for id,mv in D.items():
        if only and id not in only: continue
        q=None; R=[]
        for j,k in enumerate(mv['k']):
            T,q,root,err=ik(k['P']); lens=d.actuator_length.copy(); cs=contacts(k['P'],k['pr']); ld=loads(id,mv,j,k['P'])
            t=Task(id,T,cs or [('palm_r',(0,0,1))],ld); a,c,r=t.solve(); R.append({'err':round(float(err),3),'res':round(float(np.abs(r).max()),1),'cs':[x[0] for x in cs],'ld':len(ld),'eff':{x:round(v,3) for x,v in bygroup(a,t.F).items() if v>.03},'len':lens.round(4).tolist(),'q':{n:round(float(np.degrees(v)),1) for n,v in zip(FREE,q) if abs(v)>.05 and not any(x in n for x in('mcp','pm','md','cmc','ip_','mtp')) or n.startswith('hip')}})
        out[id]={'side':mv['side'],'main':mv['main'],'says':mv['says'],'k':R}; o=R[mv['main']]
        print(f"{id:20s} fit {max(x['err'] for x in R):.3f} res {[x['res'] for x in R]} on {','.join(o['cs'])[:60]} load {o['ld']} | "+' '.join(f'{x}:{v*100:.0f}' for x,v in sorted(o['eff'].items(),key=lambda z:-z[1])[:7]),flush=True)
    json.dump(out,open("eff_%d.json"%K if not only else 'eff_part.json','w'))
