# who works harder when one muscle group is half as strong
from tasks import *
import sys,json,time
k,n=int(sys.argv[1]),int(sys.argv[2]); X=build()[k::n]; out={}
def eff(t,sc=None):
    a,c,r=t.solve(sc,eps=.05); F=t.F*(sc if sc is not None else 1); return bygroup(a,F),float(np.abs(r).max()),a
for t in X:
    b,r0,a0=eff(t); o={'base':{k:round(v,3) for k,v in b.items() if v>.02},'res':round(r0,1),'off':round(float(np.abs(t.off).max()),3),'weak':{}}
    for gx in sorted(set(G)):
        if max(b.get(gx+'.r',0),b.get(gx+'.l',0))<.08: continue
        sc=np.array([.5 if g==gx else 1. for g in G]); w,r1,_=eff(t,sc)
        o['weak'][gx]={'res':round(r1,1),'d':{k:round(w[k]-b[k],3) for k in w if abs(w[k]-b[k])>.01}}
    out[t.name]=o; json.dump(out,open(f'weak_{k}.json','w')); print(t.name,flush=True)
