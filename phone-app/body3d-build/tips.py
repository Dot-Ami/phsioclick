# Finger and toe ends: keeps the bone tips under the skin, and lays new nails exactly on the skin (the source's nails sit half inside it).
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
from scipy.spatial import cKDTree
from flesh import B, layer, edges, normals, split, unit
P,_,J=layer('mid0','skeleton'); BONE=[(p['n'],P[p['v0']:p['v0']+p['nv']].astype(float)) for p in J if 'istal phalanx' in p['n']]
def cover(v,f,gap=.0016,r=.0045):
    n=normals(v,f); T=cKDTree(v)
    for _,b in BONE:
        d,i=T.query(b); need=((b-v[i])*n[i]).sum(1)+gap; m=need>0
        if not m.any(): continue
        c=b[m].mean(0); near=np.array(T.query_ball_point(c,.03)); q=cKDTree(b[m]); push=np.zeros(len(near))
        for k in range(1,min(12,m.sum())+1): dd,ii=q.query(v[near],k=[k]); push=np.maximum(push,need[m][ii[:,0]]*np.exp(-(dd[:,0]/r)**2))
        v[near]+=n[near]*push[:,None]
    return v
def cut(p,f,g): # keeps the side where g>0, with a clean edge
    pts=[list(x) for x in p]; val=list(g); seen={}; out=[]
    def mid(a,b):
        k=(min(a,b),max(a,b))
        if k not in seen: t=val[a]/(val[a]-val[b]); seen[k]=len(pts); pts.append([pts[a][i]*(1-t)+pts[b][i]*t for i in range(len(pts[a]))]); val.append(0.)
        return seen[k]
    for t in f:
        poly=[]
        for i in range(3):
            a,b=t[i],t[(i+1)%3]
            if val[a]>=0: poly.append(a)
            if val[a]*val[b]<0: poly.append(mid(a,b))
        out+=[(poly[0],poly[i],poly[i+1]) for i in range(1,len(poly)-1)]
    return np.array(pts),np.array(out,int)
def nails(old,oldf,v,f):
    u,_,_=edges(oldf); n,l=cc(coo_matrix((np.ones(len(u)),(u[:,0],u[:,1])),shape=(len(old),)*2),directed=False); V=[];F=[];C=[];at=0; N=normals(v,f); mid={k:b.mean(0) for k,b in BONE}
    for k in range(n):
        w=old[l==k]
        if len(w)<60: continue
        c=w.mean(0); name,b=min(BONE,key=lambda x:np.linalg.norm(x[1].mean(0)-c)); bc=b.mean(0); ax=np.linalg.svd(b-bc,full_matrices=False)[2][0]; 
        if ax[2]<0: ax=-ax # every end points forward in the standing pose
        th=np.linalg.svd(w-c,full_matrices=False)[2][2]; th*=np.sign(th@(c-bc)); th=unit(th-ax*(th@ax)); si=np.cross(ax,th); d=(w-c)
        W=np.ptp(d@si)*.5; H=np.ptp(d@ax)*.5; hand='hand' in name; W=max(W,.0032); m=(np.abs((v-c)@si)<W*1.5)&(np.abs((v-c)@ax)<H*1.6)&(N@th>.02)&(np.abs((v-c)@th)<.012); ff=f[m[f].all(1)]
        if not len(ff): print('no skin at',name); continue
        ids=ids0=np.unique(ff); q=v[ids]; ff=np.searchsorted(ids,ff)
        q,ff=split(q,ff,.9); up=1.0 if hand else 1.05
        base=lambda s,t: np.stack([np.ones_like(s),s,t,s*s,s*t,t*t,s**4,t*s*s],1) # one smooth bent plate instead of every bump of the skin
        place=lambda q: ((q-c)@si/W*1.06,(q-c)@ax/H*1.02-(.12 if hand else 0),(q-c)@th)
        def inside(s,t): r=np.maximum(np.abs(s)-.62,0)/.38; top=.90-.34*s*s; low=-.86+.10*s*s+.34*r**3; return np.minimum(np.minimum((top-t)*H,(t-low)*H),(1-np.abs(s))*W),t-low,top-t
        s,t,h=place(q); fit=(np.abs(s)<1.15)&(np.abs(t)<1.2); co=np.linalg.lstsq(base(s[fit],t[fit]),h[fit],rcond=None)[0]; g,_,_=inside(s,t)
        q=q+th*((base(s,t)@co)-h)[:,None]; x,ff=cut(np.c_[q,s,t],ff,g)
        if not len(ff): print('nothing left at',name); continue
        use=np.unique(ff); x=x[use]; ff=np.searchsorted(use,ff); q,s,t=x[:,:3],x[:,3],x[:,4]; g,tl,tt=inside(s,t); nq=normals(q,ff); nq*=np.sign(nq@th)[:,None]
        q=q+nq*(.0001+.00045*np.clip(g/.0010,0,1)**.6+.0005*np.clip(1-tt/.5,0,1)**2)[:,None]
        tone=np.ones((len(q),3))*[1.,.97,.97]; k=np.clip((.42-tl)/.12,0,1)*np.clip(1-(s/.55)**2,0,1); tone+=(np.array([1.12,1.22,1.24])-tone)*(k*(.6 if hand else .3))[:,None]; k=np.clip((.16-tt)/.06,0,1); tone+=(np.array([1.18,1.34,1.36])-tone)*k[:,None]; tone*=(1-.22*np.clip(1-g/.0007,0,1)*(1-k))[:,None] # pale half moon, white free edge, darker rim
        # the skin under it steps back, so it never comes through
        s,t,h=place(v[ids0]); g,_,_=inside(s,t); lim=(base(s,t)@co)-.0003*np.clip(g/.0008,0,1); m=g>0; v[ids0[m]]+=th*np.minimum(lim[m]-h[m],0)[:,None]
        V.append(q); F.append(ff+at); C.append(tone); at+=len(q)
    return np.concatenate(V),np.concatenate(F),np.concatenate(C)
