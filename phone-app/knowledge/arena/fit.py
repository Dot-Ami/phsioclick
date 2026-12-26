# learns how much each kind of clue should count, on the tuning half only: conditional logit with a pull toward the hand-set weights, checked by leaving patients out
import json,sys
import numpy as np
from scipy.optimize import minimize
D=json.load(open('feats_tune.json')); N=D['names']; X=[np.array(c['rows']) for c in D['cases']]; F=[c['full'] for c in D['cases']]; H=[c['half'] for c in D['cases']]
w0=np.array([1,1,1]+[.75]*9+[.75]*9)
def nll(w,idx,lam):
    s=0;g=np.zeros_like(w)
    for i in idx:
        z=X[i]@w; z-=z.max(); p=np.exp(z); p/=p.sum(); t=np.zeros(len(p)); t[F[i]]=1; t[H[i]]=np.maximum(t[H[i]],.35)
        q=p*t; Q=q.sum()+1e-12; s-=np.log(Q); g-=X[i].T@(q/Q-p)
    d=w-w0; return s+lam*(d@d), g+2*lam*d
def fit(idx,lam): return minimize(nll,w0,args=(idx,lam),jac=True,method='L-BFGS-B',bounds=[(.05,2.5)]*len(w0)).x
def score(w,idx):
    a=b=c=l=0
    for i in idx:
        z=X[i]@w; o=np.argsort(-z); f=set(F[i]); h=set(H[i])|f; a+=o[0] in f; b+=bool(f&set(o[:3])); c+=bool(h&set(o[:3])); z=z-z.max(); p=np.exp(z)/np.exp(z).sum(); l-=np.log(p[list(f)].sum()+1e-9)
    n=len(idx); return np.array([a/n,b/n,c/n,l/n])
A=list(range(len(X))); print('hand-set',score(w0,A).round(3)); rng=np.random.RandomState(1); 
best=None
for lam in (1,3,10,30,100):
    r=[]
    for rep in range(3):
        P=rng.permutation(A)
        for k in range(6):
            te=P[k::6]; tr=[i for i in A if i not in set(te)]; r.append(score(fit(tr,lam),te)*len(te))
    m=np.sum(r,0)/(3*len(A)); print('lam',lam,'left out:',m.round(3)); 
    if best is None or m[3]<best[0]: best=(m[3],lam)
w=fit(A,best[1]); print('lam',best[1],dict(zip(N,w.round(2).tolist())),'on itself',score(w,A).round(3))
G=[n[2:] for n in N[3:12]]
json.dump({'prior':round(w[0],3),'who':round(w[1],3),'where':round(w[2],3),'far':.02,'near':.06,'yes':dict(zip(G,w[3:12].round(3).tolist())),'no':dict(zip(G,w[12:].round(3).tolist()))},open('weights.json','w'))
