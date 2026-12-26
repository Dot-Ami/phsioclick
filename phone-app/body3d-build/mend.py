# Closes the skin before it is made finer: joins points that belong together, puts points that lie on a neighbour's edge into that edge, fills small holes. The source has torn rows at the fingers and toes.
import numpy as np
from flesh import edges
def half(f): h=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); return h,np.tile(np.arange(len(f)),3),np.repeat(np.arange(3),len(f))
def rim(f): # open half-edges with their triangle and corner
    h,t,k=half(f); s=np.sort(h,1); _,inv,c=np.unique(s,axis=0,return_inverse=True,return_counts=True); m=c[inv.reshape(-1)]==1; return h[m],t[m],k[m]
def clean(f): f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,2]!=f[:,0])]; _,i=np.unique(np.sort(f,1),axis=0,return_index=True); return f[np.sort(i)]
def mend(v,f,near=.0006,on=.0011,most=60,per=.16,say=''):
    v=v.copy(); a0=len(rim(f)[0])
    for step in range(6):
        h,t,k=rim(f); b=np.unique(h); D=np.linalg.norm(v[b][:,None]-v[b][None],axis=2); to=np.arange(len(v)); i,j=np.where(np.triu(D<near*(1+step*.4),1)); 
        for x,y in zip(b[i],b[j]):
            while to[x]!=x: x=to[x]
            while to[y]!=y: y=to[y]
            to[max(x,y)]=min(x,y)
        for x in b:
            r=x
            while to[r]!=r: r=to[r]
            to[x]=r
        f=clean(to[f]); h,t,k=rim(f); b=np.unique(h); cut={}
        for (x,y),tr,co in zip(h,t,k):
            d=v[y]-v[x]; L=d@d; q=b[(b!=x)&(b!=y)]; s=((v[q]-v[x])@d)/L; r=np.linalg.norm(v[x]+s[:,None]*d-v[q],axis=1); m=(s>.02)&(s<.98)&(r<on*(1+step*.5))&(r<.3*np.sqrt(L)); m&=~np.isin(q,f[tr])
            if m.any() and tr not in cut: cut[tr]=(co,q[m][np.argsort(s[m])])
        if not cut and step>1: break
        add=[]
        for tr,(co,q) in cut.items(): x,y,z=f[tr][co],f[tr][(co+1)%3],f[tr][(co+2)%3]; c=[x,*q,y]; add+=[(c[i],c[i+1],z) for i in range(len(c)-1)]
        keep=np.ones(len(f),bool); keep[list(cut)]=False; f=clean(np.concatenate([f[keep],np.array(add,int).reshape(-1,3)]))
    a1=len(rim(f)[0]); done=0
    for _ in range(4):
        h,_,_=rim(f); nx={}; 
        for x,y in h: nx.setdefault(y,[]).append(x)
        add=[]
        while nx:
            s=next(iter(nx)); path=[s]; seen={s:0}; 
            while path[-1] in nx:
                y=path[-1]; x=nx[y].pop(); 
                if not nx[y]: del nx[y]
                if x in seen: # a closed ring
                    ring=path[seen[x]:]; path=path[:seen[x]+1]; seen={q:i for i,q in enumerate(path)}
                    P=v[ring]; long=np.linalg.norm(P-np.roll(P,1,0),axis=1).sum()
                    o=P.mean(0); eye=.018<abs(o[0])<.045 and abs(o[1]-1.591)<.02 and o[2]>.04
                    if len(ring)<=most and long<per and not eye:
                        r=list(ring)
                        while len(r)>3: # clip the sharpest corner first
                            p=v[r]; e1=np.roll(p,1,0)-p; e2=np.roll(p,-1,0)-p; c=(e1*e2).sum(1)/np.maximum(np.linalg.norm(e1,axis=1)*np.linalg.norm(e2,axis=1),1e-12); g=np.linalg.norm(np.roll(p,1,0)-np.roll(p,-1,0),axis=1); i=int(np.argmin(g*(1.3-c))); add.append((r[i-1],r[i],r[(i+1)%len(r)])); r.pop(i)
                        if len(r)==3: add.append(tuple(r)); done+=1
                else: seen[x]=len(path); path.append(x)
        if not add: break
        f=clean(np.concatenate([f,np.array(add,int)]))
    use=np.zeros(len(v),bool); use[f.reshape(-1)]=True; new=np.cumsum(use)-1
    if say: print(say,'open edges',a0,'->',a1,'->',len(rim(f)[0]),'holes filled',done)
    return v[use],new[f],use
