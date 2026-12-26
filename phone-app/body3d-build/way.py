# Which way things run, for fine lines along them: nerves, vessels, ligaments, the shafts of bones. The way of a tube is the direction in which its slope does not change. python way.py [layer ...]  writes mid/<L>.dir
import sys, numpy as np
from scipy.sparse import coo_matrix, diags
from flesh import B, layer, unit, edges
for L in sys.argv[1:] or ('nerves','arteries','veins','skeleton','organs'):
    P,I,J=layer('mid',L); N=np.fromfile(f'{B}mid/{L}.nor',np.float32).reshape(-1,3).astype(float); F=np.concatenate([I[p['i0']:p['i0']+p['ni']].reshape(-1,3).astype(np.int64)+p['v0'] for p in J]); u,_,_=edges(F); n=len(P)
    A=coo_matrix((np.ones(len(u)*2),(np.r_[u[:,0],u[:,1]],np.r_[u[:,1],u[:,0]])),shape=(n,n)).tocsr(); D=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
    M=(N[:,:,None]*N[:,None,:]).reshape(n,9)
    for _ in range({'skeleton':16,'organs':16}.get(L,7)): M=.4*M+.6*(D@M)
    w,V=np.linalg.eigh(M.reshape(n,3,3)); d=V[:,:,0]
    if L=='skeleton':
        for p in J:
            if p['m']=='tendon': s=slice(p['v0'],p['v0']+p['nv']); q=P[s]-P[s].mean(0); d[s]=np.linalg.svd(q[::max(1,len(q)//2000)],full_matrices=False)[2][0] # a ligament runs along its longest line
    for _ in range(4): # neighbours agree on the sign, then the mean
        T=(d[:,:,None]*d[:,None,:]).reshape(n,9); T=.4*T+.6*(D@T); d=np.linalg.eigh(T.reshape(n,3,3))[1][:,:,2]
    d-=N*(d*N).sum(1,keepdims=True); unit(d).astype(np.float32).tofile(f'{B}mid/{L}.dir'); print(L,n)
