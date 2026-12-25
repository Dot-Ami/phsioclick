# Soft shadow in the creases, stored per point, so the figure looks solid on a phone without costly light effects.
import sys; sys.path.insert(0,'.')
import numpy as np, json, scipy.ndimage as nd
from concurrent.futures import ThreadPoolExecutor
O='./mid/'; h=.004
def load(L): return np.fromfile(O+L+'.pos',np.float32).reshape(-1,3),np.fromfile(O+L+'.idx',np.uint32),json.load(open(O+L+'.json'))
def tris(L): P,I,J=load(L); return np.concatenate([P[p['v0']:p['v0']+p['nv']][I[p['i0']:p['i0']+p['ni']].reshape(-1,3)] for p in J])
lo=np.array([-.40,-.05,-.2]); dim=np.array([200,460,95])
def solid(Ls,fill=True):
    W=np.zeros(dim,bool)
    for L in Ls:
        t=tris(L)
        for u in np.linspace(0,1,6):
            for w in np.linspace(0,1-u,6): q=np.floor((t[:,0]*(1-u-w)+t[:,1]*u+t[:,2]*w-lo)/h).astype(int); W[tuple(np.clip(q,0,dim-1).T)]=1
    if fill: lab=nd.label(~W)[0]; W=lab!=lab[0,0,0]
    return W.astype(np.float32)
def run(a):
    L,Ls,k1,k2=a; P,I,J=load(L); N=np.zeros_like(P)
    for p in J:
        v=P[p['v0']:p['v0']+p['nv']]; f=I[p['i0']:p['i0']+p['ni']].reshape(-1,3); c=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); n=np.zeros_like(v)
        for k in range(3): np.add.at(n,f[:,k],c)
        N[p['v0']:p['v0']+p['nv']]=n
    N/=np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9); S=solid(Ls); a=np.ones(len(P))
    for s,k in ((.007,k1),(.022,k2)):
        G=nd.gaussian_filter(S,s/h); d=nd.map_coordinates(G,((P+N*s*1.1-lo)/h-.5).T,order=1,mode='nearest'); a*=np.clip(1-np.maximum(d-.14,0)*k,.12,1)
    (a*255).astype(np.uint8).tofile(O+L+'.ao'); return L,a.mean().round(2),np.percentile(a,[5,50]).round(2)
with ThreadPoolExecutor(3) as ex:
    for r in ex.map(run,[('skin',['skin'],.7,.75),('muscles',['muscles','skeleton'],1.1,.7),('skeleton',['skeleton'],1.1,.6),('organs',['organs'],1.1,.6),('nerves',['nerves'],.8,.2),('arteries',['arteries'],.6,.2),('veins',['veins'],.6,.2),('sheath',['sheath'],.7,.75)]): print(*r)
