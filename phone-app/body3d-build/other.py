# Bones, organs, nerves, vessels, skin and the fascia sleeve: rounder meshes and good slopes. python other.py [layer ...]  mid0 -> mid
import sys, json, re, numpy as np
from flesh import B, layer, refine, normals, edges, smooth, split
from mend import mend, rim
from scipy.sparse import coo_matrix, diags
from scipy.sparse.csgraph import connected_components as cc
from tips import cover, nails
def calm(v,f,n): # an open edge (hem, wrist of a glove-like piece) is smoothed along itself only, or it frays
    if calm.f is not f: u,_,c=edges(f); A=coo_matrix((np.ones(len(u)*2),(np.r_[u[:,0],u[:,1]],np.r_[u[:,1],u[:,0]])),shape=(len(v),)*2).tocsr(); calm.f,calm.D,calm.h=f,diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A,u[c==1]
    h,w=calm.h,v
    for _ in range(n):
        for q in (.5,-.53): w=w+q*(calm.D@w-w)
    if len(h)>8: b=np.unique(h); q=v.copy(); s=np.zeros_like(v); c=np.zeros(len(v)); [np.add.at(s,h[:,k],q[h[:,1-k]]) for k in (0,1)]; [np.add.at(c,h[:,k],1) for k in (0,1)]; w[b]=np.where(c[b,None]==2,.5*q[b]+.5*s[b]/np.maximum(c[b,None],1),q[b])
    return w
calm.f=None
SET={'skeleton':(.0045,1,1),'organs':(.0045,1,2),'nerves':(.0030,1,1),'arteries':(.0030,1,1),'veins':(.0030,1,1),'skin':(.0035,1,1),'sheath':(.02,0,2)}
for L in sys.argv[1:] or SET:
    P,I,J=layer('mid0',L); C=np.fromfile(f'{B}mid0/{L}.col',np.uint8).reshape(-1,3); edge,most,rounds=SET[L]; out=[]; js=[]; v0=i0=0
    for p in J:
        v=P[p['v0']:p['v0']+p['nv']].astype(float); f=I[p['i0']:p['i0']+p['ni']].reshape(-1,3).astype(int); c=C[p['v0']:p['v0']+p['nv']].astype(float); 
        if p['n']=='Skin': v,f,u=mend(v,f,say='skin'); c=c[u]
        if p['n']=='Stomach': v,f,u=mend(v,f,most=900,per=.6,say='stomach'); c=c[u]
        u,_,_=edges(f); n0=len(v); med=np.median(np.linalg.norm(v[u[:,0]]-v[u[:,1]],axis=1)); m=0 if p['n'] in('Hair','Nails','Shorts') else most
        if m and med>edge: v,f=split(v,f,.6); c=np.concatenate([c,(c[u[:,0]]+c[u[:,1]])/2])
        if p['m']=='cloth': # cloth spans the groin instead of following it: every level is pulled out to its hull
            from scipy.spatial import ConvexHull
            q=v.copy(); real=np.zeros(len(v),bool); real[f.reshape(-1)]=True
            for y in np.arange(.70,.985,.006):
                m=real&(np.abs(v[:,1]-y)<.012); w=v[m][:,[0,2]]
                if len(w)<20: continue
                H=w[ConvexHull(w).vertices]; o=H.mean(0); on=np.flatnonzero(real&(np.abs(v[:,1]-y)<=.0031)); d=v[on][:,[0,2]]-o; ln=np.linalg.norm(d,axis=1); d/=ln[:,None]; A=H-o; Bb=np.roll(H,-1,0)-o; E=Bb-A; k=np.full(len(on),1e9); 
                for a,e in zip(A,E): D=d[:,0]*-e[1]+d[:,1]*e[0]; t=(a[0]*-e[1]+a[1]*e[0])/np.where(np.abs(D)<1e-12,1e-12,D); u_=(d[:,0]*a[1]-d[:,1]*a[0])/np.where(np.abs(D)<1e-12,1e-12,D); ok=(t>0)&(u_>=-1e-6)&(u_<=1+1e-6); k=np.where(ok&(t<k),t,k)
                k=np.where(k<1e8,k,ln); g=np.clip((y-.70)/.14,0,1)**1.3*.95*np.clip((.985-y)/.03,0,1)*(ln>.6*k); q[on]=np.c_[o[0]+d[:,0]*(ln+(k-ln)*g),v[on][:,1],o[1]+d[:,1]*(ln+(k-ln)*g)]
            v=q
        if p['m'] not in('hair','tooth','nail') : v=calm(v,f,45 if p['m']=='cloth' else rounds)
        if p['n']=='Skin': # the face came with large facets: more rounds there, the lids and lips stay
            w=np.clip((v[:,1]-1.47)/.03,0,1)*np.clip((v[:,2]+.02)/.03,0,1)*(1-.75*np.exp(-((np.abs(v[:,0])-.031)/.016)**2-((v[:,1]-1.591)/.010)**2))*(1-.8*np.exp(-(v[:,0]/.026)**4-((v[:,1]-1.532)/.007)**2)); q=v
            for _ in range(9): q=calm(q,f,1)
            v=v+(q-v)*w[:,None]
            q=v; h=np.clip((v[:,1]-1.47)/.03,0,1)[:,None]*0+np.clip((.9-v[:,1])/.05,0,1)[:,None]
            for _ in range(3): q=calm(q,f,1)
            v=v+(q-v)*h
        if p['n'].startswith('Iris'): # the hole in the middle gets a lid: the pupil is drawn there
            o=v.mean(0); t=np.linspace(0,2*np.pi,25)[:-1]; n1=len(v); v=np.concatenate([v,np.c_[o[0]+.0034*np.cos(t),o[1]+.0034*np.sin(t),np.full(24,v[:,2].max()-.0008)],[[o[0],o[1],v[:,2].max()-.0004]]]); c=np.concatenate([c,np.repeat(c[:1],25,0)]); f=np.concatenate([f,[(n1+k,n1+(k+1)%24,n1+24) for k in range(24)]])
        if p['n']=='Hair': # brows are drawn on the skin now
            n_,l_=cc(coo_matrix((np.ones(len(u)),(u[:,0],u[:,1])),shape=(len(v),)*2),directed=False); m_=np.array([abs(v[l_==k].mean(0)[1]-1.612)<.004 and v[l_==k].mean(0)[2]>.07 for k in range(n_)]); f=f[~m_[l_[f[:,0]]]]
        if p['n']=='Skin': v=cover(v,f); skin=(v,f)
        if p['n']=='Nails': v,f,c=nails(v,f,*skin); c=c*128; o=out[-1]; out[-1]=(skin[0].astype(np.float32),o[1],normals(*skin).astype(np.float32),o[3])
        nn=normals(v,f)
        if p['m']=='cloth': # its slopes are calmer than its shape
            calm(v,f,0); q=nn
            for _ in range(40): q=.4*q+.6*(calm.D@q)
            nn=nn*.35+q/np.maximum(np.linalg.norm(q,axis=1,keepdims=True),1e-9)*.65; nn[:,1]*=.4; nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9)
        out.append((v.astype(np.float32),f.astype(np.uint32),nn.astype(np.float32),c.round().astype(np.uint8))); js.append({'n':p['n'],'m':p['m'],'v0':v0,'nv':len(v),'i0':i0,'ni':int(f.size)}); v0+=len(v); i0+=f.size
    for k,e in enumerate(('pos','idx','nor','col')): np.concatenate([o[k].reshape(-1) for o in out]).tofile(f'{B}mid/{L}.{e}')
    np.zeros(v0,np.uint8).tofile(f'{B}mid/{L}.ten'); json.dump(js,open(f'{B}mid/{L}.json','w')); print(L,len(js),v0,i0//3)
