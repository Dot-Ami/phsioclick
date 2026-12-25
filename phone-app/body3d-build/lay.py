import numpy as np, json
R='./raw/'
class Layer:
    def __init__(s,n):
        s.n=n; s.P=np.fromfile(R+n+'.pos',np.float32).reshape(-1,3); s.I=np.fromfile(R+n+'.idx',np.uint32); s.parts=json.load(open(R+n+'.json'))
        s.C=np.fromfile(R+n+'.col',np.uint8).reshape(-1,3) if n=='skin' else None
        s.by={}
        for p in s.parts: s.by.setdefault(p['name'],[]).append(p)
    def v(s,name): return np.concatenate([s.P[p['v0']:p['v0']+p['nv']] for p in s.by[name]])
