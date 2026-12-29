import json,glob,numpy as np
from scipy.optimize import minimize
rng0=np.random.RandomState(1)
def run(fn):
    D=json.load(open(fn)); X=[np.array(c['rows']) for c in D['cases']]; F=[c['full'] for c in D['cases']]; H=[c['half'] for c in D['cases']]
    w0=np.array([.6,.9,1.3]+[.75]*18)
    def nll(w,idx,lam):
        s=0;g=np.zeros_like(w)
        for i in idx:
            z=X[i]@w; z-=z.max(); p=np.exp(z); p/=p.sum(); t=np.zeros(len(p)); t[F[i]]=1; t[H[i]]=np.maximum(t[H[i]],.35); q=p*t; Q=q.sum()+1e-12; s-=np.log(Q); g-=X[i].T@(q/Q-p)
        d=w-w0; return s+lam*(d@d), g+2*lam*d
    fit=lambda idx,lam: minimize(nll,w0,args=(idx,lam),jac=True,method='L-BFGS-B',bounds=[(.05,2.5)]*len(w0)).x
    def score(w,idx):
        a=b=c=l=0
        for i in idx:
            z=X[i]@w; o=np.argsort(-z); f=set(F[i]); h=set(H[i])|f; a+=o[0] in f; b+=bool(f&set(o[:3])); c+=bool(h&set(o[:3])); z=z-z.max(); p=np.exp(z)/np.exp(z).sum(); l-=np.log(p[list(f)].sum()+1e-9)
        return np.array([a,b,c,l])
    A=list(range(len(X)))
    for lam in (3,10,30):
        rng=np.random.RandomState(1); r=np.zeros(4)
        for rep in range(3):
            P=rng.permutation(A)
            for k in range(6):
                te=P[k::6]; s=set(te); r+=score(fit([i for i in A if i not in s],lam),te)
        print(D['far'],D['near'],lam,(r/3/len(A)).round(3))
for f in sorted(glob.glob(__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/out/f_*.json')): run(f)
