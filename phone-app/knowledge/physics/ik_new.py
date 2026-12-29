# the same question for the newer exercises: weights in the hands, on the back or hips, a bar to hang from, a bench
import sys; sys.argv=[sys.argv[0],'poses_all.json']
from ik import *
import ik, os
old=set(json.load(open('poses_out.json'))); N={k:v for k,v in D.items() if k not in old and v['says'] and v['says'].get('act')=='work' and not v['flow']}
KGS={'kettlebell':12,'dumbbell':8,'barbell':40}
FORCE={'dead_hang':['palm_r','palm_l'],'pull_up':['palm_r','palm_l'],'inverted_row':['palm_r','palm_l','heel_r','heel_l']}
def boxes(mv,k):
    o=[dict(q) for q in k['pr']]
    for p in mv['raw']:
        if p.get('s')=='bench':
            w,h,l=p['k']; r=np.radians((p.get('rot') or [0,0,0])[1]); q=[0,float(np.sin(r/2)),0,float(np.cos(r/2))]; o.append({'s':'box','p':[p['p'][0],p['p'][1]+h/2,p['p'][2]],'k':[w,h,l],'q':q,'a':1})
    return o
def loads2(id,mv,j,P):
    L=[]
    for p in mv['raw']:
        s,on,kg=p.get('s'),p.get('on'),p.get('kg')
        if s in KGS:
            f=9.81*(kg or KGS[s]); dn=np.array([0,0,-1.])
            if on in('hand.l','hand.r'): L.append(('palm_'+on[-1],dn*f))
            elif on=='hands': L+=[('palm_r',dn*f/2),('palm_l',dn*f/2)]
            elif on=='shoulders': L+=[('blade_r',dn*f/2),('blade_l',dn*f/2)]
            elif on=='hips': L.append(('front',dn*f))
        elif s=='band':
            pts=[p['from'],*p.get('via',[]),p['to']]; w=lambda t: cv(t) if isinstance(t,list) else cv(P[t['on']])
            for a,b in ((pts[0],pts[1]),(pts[-1],pts[-2])):
                if isinstance(a,dict) and a.get('on','').startswith('hand'):
                    h='palm_'+a['on'][-1]; v=w(b)-world(h); n=np.linalg.norm(v)
                    if n>.05: L.append((h,v/n*BAND))
    return L+loads(id,mv,j,P)
K,NN=int(os.environ.get('K',0)),int(os.environ.get('NN',1)); out={}
for id,mv in list(N.items())[K::NN]:
    R=[]
    for j,k in enumerate(mv['k']):
        if j not in (mv['main'],0): R.append(None); continue
        T,q,root,err=ik.ik(k['P']); cs=[(x,(0,0,1)) for x in FORCE[id]] if id in FORCE else contacts(k['P'],boxes(mv,k)); ld=loads2(id,mv,j,k['P'])
        if any(p.get('s') in KGS and p.get('on') in('hand.l','hand.r','hands') for p in mv['raw']) : cs=[c for c in cs if not c[0].startswith('palm')]
        t=Task(id,T,cs or [('palm_r',(0,0,1))],ld); a,c,r=t.solve(); R.append({'err':round(float(err),3),'res':round(float(np.abs(r).max()),1),'cs':[x[0] for x in cs],'ld':len(ld),'eff':{x:round(v,3) for x,v in bygroup(a,t.F).items() if v>.03}})
    out[id]={'side':mv['side'],'main':mv['main'],'says':mv['says'],'k':R}; o=R[mv['main']]
    print(f"{id:22s} fit {o['err']:.3f} res {o['res']} on {','.join(o['cs'])[:70]} load {o['ld']} | "+' '.join(f'{x}:{v*100:.0f}' for x,v in sorted(o['eff'].items(),key=lambda z:-z[1])[:7]),flush=True)
json.dump(out,open(f'effn_{K}.json','w')); print('done')
