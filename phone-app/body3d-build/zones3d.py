# For every small block of the body: which of the app's tap zones it belongs to.
import sys; sys.path.insert(0,'.')
import numpy as np, json, re, zlib, base64
from scipy.spatial import cKDTree
O='./'; P=np.fromfile(O+'mid/muscles.pos',np.float32).reshape(-1,3); J=json.load(open(O+'mid/muscles.json')); rig=json.load(open(O+'raw/rig.json')); F=np.load(O+'raw/field.npy').astype(np.float32); seg=F.argmax(-1); B=rig['bones']; lo=np.array(rig['lo']); H=rig['H']; dim=rig['dim']
Z=['','head','neck:front','neck:back','trapezius','trap-upper','trap-middle','trap-lower','deltoid-anterior','deltoid-lateral','deltoid-posterior','back-infraspinatus','back-teres-major','back-lats','chest-upper','chest-lower','obliques','abs','biceps','triceps','forearm','hands','lower-back','gluteal-medius','gluteal-maximus','adductors','quad-rectus-femoris','quad-vastus-lateralis','quad-vastus-medialis','knees','hamstring-biceps-femoris','hamstring-semitendinosus','hamstring-semimembranosus','tibialis','calves','ankles','feet']; z={k:i for i,k in enumerate(Z)}
def zone(n,x,y,zz):
    b=n[:-2] if n.endswith(('.l','.r')) else n; X=abs(x)
    def h(*a): return any(k in b for k in a)
    if h('Descending part of trapezius'): return 'neck:back' if y>1.475 or X<.035 else 'trapezius'
    if h('Transverse part of trapezius','Rhomboid','Levator scapulae','posterior superior'): return ('neck:back' if y>1.46 else 'trap-upper' if y>1.40 else 'trap-middle')
    if h('Ascending part of trapezius'): return 'trap-lower' if y<1.30 else 'trap-middle'
    if h('Clavicular part of deltoid'): return 'deltoid-anterior'
    if h('Acromial part of deltoid'): return 'deltoid-lateral'
    if h('Scapular spinal part'): return 'deltoid-posterior'
    if h('Infraspinatus','Teres minor','Supraspinatus','Subscapularis'): return 'back-infraspinatus'
    if h('Teres major'): return 'back-teres-major'
    if h('Latissimus'): return 'lower-back' if y<1.14 and X<.11 else 'back-lats'
    if h('Clavicular head of pect','Subclavius'): return 'chest-upper'
    if h('Sternocostal','Abdominal part of pect','Pectoralis minor','Serratus anterior','ntercostal'): return ('chest-upper' if y>1.355 else 'chest-lower') if zz>-.02 else 'back-lats'
    if h('Rectus abdominis','Linea alba','Pyramidalis'): return 'abs'
    if h('oblique muscle','Transversus abdominis','Diaphragm'): return 'lower-back' if zz<-.045 else 'obliques'
    if h('biceps brachii','Brachialis','Coracobrachialis'): return 'biceps'
    if h('triceps brachii','Anconeus'): return 'triceps'
    if h('Sternocleido','Platysma','hyoid','Longus','Rectus anterior','Rectus lateralis','Scalenus'): return 'neck:front'
    if h('capitis','colli','cervicis') : return 'neck:back' if y>1.44 else 'trap-upper' if y>1.4 else 'trap-middle'
    if h('Iliocostalis','Longissimus','Spinalis','Multifidus','Semispinalis','Rotatores','Interspinales','Quadratus lumborum','Serratus posterior','intertransv'): return 'lower-back' if y<1.17 else 'trap-lower' if y<1.31 else 'trap-middle' if y<1.41 else 'trap-upper'
    if h('Gluteus maximus'): return 'gluteal-maximus'
    if h('Gluteus','Tensor','Piriformis','gemellus','Obturator internus','Quadratus femoris'): return 'gluteal-medius' if X>.09 or zz>-.03 else 'gluteal-maximus'
    if h('Iliotibial','Vastus lateralis'): return 'quad-vastus-lateralis'
    if h('Vastus medialis'): return 'quad-vastus-medialis' if y<.60 else 'adductors' if X<.05 else 'quad-rectus-femoris'
    if h('Rectus femoris','Vastus intermedius'): return 'quad-rectus-femoris'
    if h('Sartorius'): return 'quad-rectus-femoris' if y>.75 else 'adductors' if y>.60 else 'quad-vastus-medialis'
    if h('dductor','Gracilis','Pectineus','Obturator externus','Iliacus','Psoas','Inguinal','Iliopectineal'): return 'adductors'
    if h('biceps femoris'): return 'hamstring-biceps-femoris'
    if h('Semitendinosus'): return 'hamstring-semitendinosus'
    if h('Semimembranosus'): return 'hamstring-semimembranosus'
    if h('gastrocnemius','Soleus','Plantaris','Calcaneal','Popliteus','Flexor digitorum longus','Flexor hallucis longus','Tibialis posterior'): return 'calves'
    if h('Tibialis anterior','Extensor digitorum longus','Extensor hallucis longus','Fibularis','extensor retinaculum of ankle'): return 'tibialis'
    if h('masseter','Temporalis'): return 'head'
    return None
pts=[];lab=[];cnt={}
import random
for p in J:
    v=P[p['v0']:p['v0']+p['nv']][::3]
    for q in v:
        r=zone(p['n'],*q)
        if r: pts.append(q); lab.append(z[r]); cnt[r]=cnt.get(r,0)+1
T=cKDTree(np.array(pts)); lab=np.array(lab); g=np.indices(dim).reshape(3,-1).T; C=lo+(g+.5)*H; body=np.fromfile(O+'mid/skin.pos',np.float32).reshape(-1,3); near=cKDTree(np.concatenate([body,P[::4]])).query(C,distance_upper_bound=.03,workers=4)[0]<9; out=np.zeros(len(C),np.uint8); ii=np.where(near)[0]; out[ii]=lab[T.query(C[ii],workers=4)[1]]
s=np.array(B)[seg.reshape(-1)[ii]]; c=C[ii]; o=out[ii]; base=np.array([k.split('.')[0] for k in s]); X=np.abs(c[:,0])
def put(m,k): o[m]=z[k]
put(np.isin(base,['hand','f1','f2','th1','th2'])|((X>.2)&(c[:,1]<.862)),'hands'); m=np.isin(base,['farm','rad'])&(c[:,1]<1.10)&~((X>.2)&(c[:,1]<.862)); put(m,'forearm')
put(np.isin(base,['foot','toe'])&(c[:,1]<.062),'feet'); put(((c[:,1]<.115)&(c[:,1]>=.062)&(X<.2))|((c[:,1]<.115)&(c[:,1]>.02)&(c[:,2]<-.062)&(X<.2)),'ankles'); put((np.abs(c[:,0])<.068)&(c[:,1]>.885)&(c[:,1]<1.165)&(c[:,2]>.02),'abs'); put((c[:,1]>1.45)&(c[:,1]<1.56)&(c[:,2]<-.03)&(X<.09),'neck:back'); put((c[:,1]>1.10)&(c[:,1]<1.30)&(X<.075)&(c[:,2]<-.05),'trap-lower'); put((c[:,1]>.405)&(c[:,1]<.488)&(X<.2),'knees')
hd=(c[:,1]>1.555)|((c[:,1]>1.515)&(c[:,2]>.02)); put(hd,'head'); m=(o==z['head'])&~hd; o[m&(c[:,2]>-.02)]=z['neck:front']; o[m&(c[:,2]<=-.02)]=z['neck:back']
out[ii]=o; G=out.reshape(dim); print({Z[k]:int(v) for k,v in zip(*np.unique(G,return_counts=True))}); G.tofile(O+'raw/zones.u8')
# centre of each zone on the skin, for pins and glow
K=json.load(open(O+'mid/skin.json')); sk=[p for p in K if p['n'] in('Skin','Shorts')]; V=np.concatenate([body[p['v0']:p['v0']+p['nv']] for p in sk]); q=np.clip(((V-lo)/H).astype(int),0,np.array(dim)-1); zz=G[tuple(q.T)]; A={}
for k,i in z.items():
    for d,sg in(('left',1),('right',-1)):
        m=(zz==i)&(V[:,0]*sg>0)
        if i and m.sum()>5: v=V[m]; mean=v.mean(0); mean=np.median(v,0); w=v[np.argsort(np.linalg.norm(v-mean,axis=1))[:12]].mean(0); r=np.percentile(np.linalg.norm(v-mean,axis=1),70); A[k+'|'+d]=[round(float(t),3) for t in w]+[round(float(r),3)]
json.dump({'zones':Z,'at':A},open(O+'raw/zones3d.json','w')); print(len(A),{k:v for k,v in A.items() if k.endswith('left')})
