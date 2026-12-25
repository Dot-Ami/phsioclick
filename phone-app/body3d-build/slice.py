import sys; sys.path.insert(0,'.')
import numpy as np, json
from PIL import Image, ImageDraw
O='./mid/'
def lay(n): P=np.fromfile(O+n+'.pos',np.float32).reshape(-1,3); I=np.fromfile(O+n+'.idx',np.uint32); return P,I,json.load(open(O+n+'.json'))
S=lay('skin'); M=lay('muscles'); B=lay('skeleton')
def segs(L,y,f=None):
    P,I,ps=L; out=[]
    for p in ps:
        if f and not f(p['n']): continue
        t=P[p['v0']:p['v0']+p['nv']][I[p['i0']:p['i0']+p['ni']].reshape(-1,3)]; s=t[...,1]-y; m=(s.min(1)<0)&(s.max(1)>=0)&(t[...,0].max(1)>0); t=t[m]; s=s[m]
        for a,b in zip(t,s):
            q=[]
            for i in range(3):
                j=(i+1)%3
                if (b[i]<0)!=(b[j]<0): k=b[i]/(b[i]-b[j]); q.append(a[i]*(1-k)+a[j]*k)
            if len(q)==2: out.append((q[0][[0,2]],q[1][[0,2]]))
    return out
ys=[1.05,1.12,1.18,1.21,1.24,1.26,1.28,1.30,1.32,1.34,1.36,1.38]; Z=2200; im=Image.new('RGB',(4*430,3*430),'white'); d=ImageDraw.Draw(im)
arm=('biceps brachii','triceps brachii','Brachialis','Coracobrachialis')
for i,y in enumerate(ys):
    ox,oy=(i%4)*430+10,(i//4)*430+250
    for L,c,f in ((M,'#e8a0a0',lambda n:not any(a in n for a in arm)),(M,'#c02020',lambda n:any(a in n for a in arm)),(B,'#888888',None),(S,'#0030ff',lambda n:n=='Skin')):
        for a,b in segs(L,y,f): d.line([(ox+(a[0]-.08)*Z,oy+a[1]*Z),(ox+(b[0]-.08)*Z,oy+b[1]*Z)],fill=c,width=1)
    d.text((ox,oy-240),f'y={y}',fill='black'); 
    for g in (.1,.15,.2,.25): d.line([(ox+(g-.08)*Z,oy+160),(ox+(g-.08)*Z,oy+175)],fill='black'); d.text((ox+(g-.08)*Z,oy+163),f'{g}',fill='black')
    for g in (-.1,0,.05): d.text((ox-8,oy+g*Z),f'z{g}',fill='green')
im.save('pics/old/slice.png')
