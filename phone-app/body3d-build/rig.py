# Joints and automatic skin weights, worked out from the skeleton. One smooth weight field in space, shared by every layer, so layers move together.
import sys; sys.path.insert(0,'.')
from lay import *
import re, time
import scipy.sparse as sp, scipy.sparse.linalg as sl, scipy.ndimage as nd
S=Layer('skeleton'); 
CENTER=['pelvis','sp1','sp2','sp3','sp4','sp5','nk1','nk2','head']; SIDE=['clav','uarm','farm','rad','hand','f1','f2','th1','th2','thigh','pat','shin','foot','toe']
B=CENTER+[s+'.'+d for d in 'lr' for s in SIDE]; ix={b:i for i,b in enumerate(B)}
def cen(n): v=S.v(n); return (v.min(0)+v.max(0))/2
# ---------- joints
J={}
def sphere(v):
    A=np.c_[2*v,np.ones(len(v))]; b=(v**2).sum(1); x=np.linalg.lstsq(A,b,rcond=None)[0]; return x[:3],np.sqrt(x[3]+(x[:3]**2).sum())
for d,sg in (('l',1),('r',-1)):
    f=S.v('Femur.'+d); m=np.abs(f[:,0]); top=f[(m<0.088)&(f[:,1]>0.845)]; c,r=sphere(top); keep=np.abs(np.linalg.norm(top-c,axis=1)-r)<.003; c,r=sphere(top[keep]); J['thigh.'+d]=c; print('hip',d,c.round(3),round(r,4))
    con=f[f[:,1]<0.462]; c=(con.min(0)+con.max(0))/2; back=con[con[:,2]<c[2]]; cb,rb=(np.array([c[0],0,0]),0); 
    # knee axis: centre of the round back part of the condyles
    yz=back[:,1:]; A=np.c_[2*yz,np.ones(len(yz))]; x=np.linalg.lstsq(A,(yz**2).sum(1),rcond=None)[0]; J['shin.'+d]=np.array([c[0],.450,-.034]); print('knee',d,J['shin.'+d].round(3))
    J['pat.'+d]=J['shin.'+d].copy()
    t=S.v('Talus.'+d); up=t[t[:,1]>t[:,1].max()-.012]; J['foot.'+d]=np.array([up[:,0].mean(),t[:,1].max()-.018,up[:,2].mean()]); print('ankle',d,J['foot.'+d].round(3))
    J['toe.'+d]=np.mean([S.v(f'{o} metatarsal bone.{d}')[np.argsort(-S.v(f'{o} metatarsal bone.{d}')[:,2])[:25]].mean(0) for o in ('First','Second','Third','Fourth','Fifth')],0); print('toe',d,J['toe.'+d].round(3))
    h=S.v('Humerus.'+d); sc=S.v('Scapula.'+d); top=h[h[:,1]>1.365]; med=top[np.abs(top[:,0])<np.abs(top[:,0]).min()+.03]; c,r=sphere(med); keep=np.abs(np.linalg.norm(med-c,axis=1)-r)<.0025; c,r=sphere(med[keep]); J['uarm.'+d]=c; print('shoulder',d,c.round(3),round(r,4))
    lo=h[h[:,1]<1.112]; J['farm.'+d]=np.array([(lo[:,0].min()+lo[:,0].max())/2,1.0985,np.median(lo[:,2])]); print('elbow',d,J['farm.'+d].round(3), lo.min(0).round(3),lo.max(0).round(3))
    ra=S.v('Radius.'+d); ul=S.v('Ulna.'+d); J['rad.'+d]=ra[ra[:,1]>ra[:,1].max()-.012].mean(0); J['radend.'+d]=ul[ul[:,1]<ul[:,1].min()+.012].mean(0); print('radius',J['rad.'+d].round(3),J['radend.'+d].round(3))
    lu=S.v('Lunate bone.'+d); J['hand.'+d]=np.array([*lu.mean(0)])+np.array([0,.004,0]); print('wrist',J['hand.'+d].round(3))
    base=lambda n: (lambda v:v[np.argsort(-v[:,1])[:20]].mean(0))(S.v(n+'.'+d))
    J['f1.'+d]=np.mean([base(f'Proximal phalanx of {o} finger of hand') for o in('second','third','fourth','fifth')],0); J['f2.'+d]=np.mean([base(f'Middle phalanx of {o} finger of hand') for o in('second','third','fourth','fifth')],0)
    J['th1.'+d]=base('First metacarpal bone'); J['th2.'+d]=base('Proximal phalanx of first finger of hand')
    cl=S.v('Clavicle.'+d); J['clav.'+d]=cl[np.argsort(np.abs(cl[:,0]))[:40]].mean(0); print('SC',J['clav.'+d].round(3),'fingers',J['f1.'+d].round(3),J['f2.'+d].round(3),'thumb',J['th1.'+d].round(3),J['th2.'+d].round(3))
disc=lambda n:S.v('Intervertebral disc '+n).mean(0)
J['pelvis']=(J['thigh.l']+J['thigh.r'])/2; J['sp1']=disc('L5-S1'); J['sp2']=disc('L3-L4'); J['sp3']=disc('T12-L1'); J['sp4']=disc('T8-T9'); J['sp5']=disc('T4-T5'); J['nk1']=disc('C7-T1'); J['nk2']=disc('C4-C5'); a=S.v('Atlas (C1)'); J['head']=np.array([0,a[:,1].max(),a[:,2].mean()+.004])
for k in CENTER: J[k][0]=0; print(k,J[k].round(3))
for k in list(J):
    if k.endswith('.l'): # both sides exactly mirrored
        r=k[:-1]+'r'; m=(J[k]+J[r]*[-1,1,1])/2; J[k]=m; J[r]=m*[-1,1,1]
# ---------- which bone each skeleton part belongs to
sy=[J[k][1] for k in ('sp1','sp2','sp3','sp4','sp5','nk1','nk2','head')]
def spine(y): # smooth share between neighbours by height
    c=[J['pelvis'][1]+.06]+[(sy[i]+(sy[i+1] if i<7 else sy[i]+.06))/2 for i in range(8)]; w=np.zeros(len(B)) # centres of pelvis, sp1..head
    y=np.clip(y,c[0],c[-1]); i=min(np.searchsorted(c,y,side='right')-1,7); t=(y-c[i])/(c[i+1]-c[i]); t=t*t*(3-2*t); w[i]=1-t; w[i+1]=t; return w
ORD={'First':1,'Second':2,'Third':3,'Fourth':4,'Fifth':5,'Sixth':6,'Seventh':7,'Eighth':8,'Ninth':9,'Tenth':10,'Eleventh':11,'Twelfth':12}
def one(b): w=np.zeros(len(B)); w[ix[b]]=1; return w
def seg(n):
    d=n[-1] if n.endswith(('.l','.r')) else ''; b=re.sub(r'\.[lr]$','',n); y=S.v(n)[:,1].mean(); x=lambda k: one(f'{k}.{d}')
    if d:
        if 'finger of hand' in b: return x('th2') if 'first' in b else x('f1') if 'Proximal' in b else x('f2')
        if 'finger of foot' in b: return x('toe')
        if b=='First metacarpal bone': return x('th1')
        if 'metacarpal bone' in b or b in[x+' bone' for x in('Capitate','Hamate','Lunate','Pisiform','Scaphoid','Trapezium','Trapezoid','Triquetrum')]: return x('hand')
        if b in('Talus','Calcaneus') or b.startswith(('Navicular','Cuboid')) or 'cuneiform bone' in b or 'metatarsal bone' in b or 'Sesamoid' in b: return x('foot')
        if b in('Tibia','Fibula'): return x('shin')
        if b=='Femur': return x('thigh')
        if b=='Patella': return x('pat')
        if b=='Humerus': return x('uarm')
        if b=='Ulna': return x('farm')
        if b=='Radius': return x('rad')
        if b in('Scapula','Clavicle'): return x('clav')
        if b=='Hip bone': return one('pelvis')
        m=re.match(r'(\w+) rib$',b)
        if m: return spine(S.v(f'Vertebra T{ORD[m[1]]}')[:,1].mean())
    if b.startswith('Vertebra '): return spine(y)
    if b in('Sacrum','Coccyx'): return one('pelvis')
    if b in('Manubrium of sternum','Body of sternum','Xiphoid process'): return spine({'M':sy[5]-.03,'B':sy[4]+.01,'X':sy[4]-.05}[b[0]])
    if y>1.53 and ('bone' in b or b in('Maxilla','Mandible') or 'concha' in b): return one('head')
    if b in('Atlas (C1)','Axis (C2)','Mandible','Vomer'): return one('head')
    return None
rigid={n:w for n in S.by if (w:=seg(n)) is not None}; print(len(rigid),'rigid parts;', [n for n in S.by if n not in rigid and S.by[n][0]['mat']=='k:bone'])
# cartilage, ligaments and discs follow the smooth field, except rib cartilage which follows its rib
for n in S.by:
    m=re.match(r'Costal cartilage of (\w+) rib',n)
    if m: rigid[n]=(spine(S.v(f'Vertebra T{ORD[m[1].capitalize()]}')[:,1].mean())+rigid['Body of sternum'])/2
# ---------- the field
H=.007; allP=np.concatenate([Layer(l).P for l in ('skin','muscles')]); lo=allP.min(0)-.03; dim=np.ceil((allP.max(0)+.03-lo)/H).astype(int); print('grid',dim,dim.prod())
def vox(P): return tuple(np.floor((P-lo)/H).astype(int).T)
def dense(L): # points on the triangles, close enough together to leave no holes
    out=[L.P]
    for p in L.parts:
        v=L.P[p['v0']:p['v0']+p['nv']]; t=v[L.I[p['i0']:p['i0']+p['ni']].reshape(-1,3)]; e=np.max([np.linalg.norm(t[:,i]-t[:,(i+1)%3],axis=1) for i in range(3)],0); big=t[e>H*.6]
        for u in np.linspace(0,1,6):
            for w in np.linspace(0,1-u,6): out.append(big[:,0]*(1-u-w)+big[:,1]*u+big[:,2]*w)
    return np.concatenate(out)
wall=np.zeros(dim,bool); 
for l in('skin','muscles','skeleton'): wall[vox(dense(Layer(l)))]=1
wall=nd.binary_closing(np.pad(wall,2),iterations=1)[2:-2,2:-2,2:-2]
out=nd.label(~wall)[0]; ins=out!=out[0,0,0]; print('inside',ins.sum(), 'litres',ins.sum()*H**3*1000)
bw=np.zeros(tuple(dim)+(1,),np.int32); owner=-np.ones(dim,int); Ws=[]; 
for n,w in rigid.items():
    k=len(Ws); Ws.append(w); q=[Lp for Lp in [S]][0]; 
    for p in S.by[n]:
        v=S.P[p['v0']:p['v0']+p['nv']]; t=v[S.I[p['i0']:p['i0']+p['ni']].reshape(-1,3)]
        for u in(0,.33,.66,1):
            for z in(0,.33,.66,1):
                if u+z<=1: owner[vox(t[:,0]*(1-u-z)+t[:,1]*u+t[:,2]*z)]=k
Ws=np.array(Ws)
for k in range(len(Ws)): # fill hollow bones
    pass
fixed=owner>=0; free=ins&~fixed; idn=-np.ones(dim,int); idn[free]=np.arange(free.sum()); N=free.sum(); print('unknown',N,'fixed',fixed.sum())
rows,cols=[],[]; diag=np.zeros(N); rhs=np.zeros((N,len(B))); X=np.arange(dim[0])*H+lo[0]+H/2; Y=np.arange(dim[1])*H+lo[1]+H/2
crotch=.80
for ax in range(3):
    a=[slice(None)]*3; b=[slice(None)]*3; a[ax]=slice(0,-1); b[ax]=slice(1,None); a=tuple(a); b=tuple(b); ok=ins[a]&ins[b]
    if ax==0: m=(X[:-1]<0)&(X[1:]>=0); cutx=np.zeros(ok.shape,bool); cutx[m,:,:]=True; cutx[:,Y>crotch,:]=False; ok&=~cutx
    if ax==0: # nor do the arm and the side of the trunk below the armpit
        for cx,y0,y1 in((.165,1.0,1.262),(.205,.6,1.0)):
            for sg in(1,-1): m=(X[:-1]<sg*cx)&(X[1:]>=sg*cx); c2=np.zeros(ok.shape,bool); c2[m]=True; c2[:,(Y<y0)|(Y>y1),:]=False; ok&=~c2 # the two legs do not pull on each other
    for p,q in((a,b),(b,a)):
        i=idn[p][ok]; f=i>=0; i=i[f]; j=idn[q][ok][f]; o=owner[q][ok][f]; np.add.at(diag,i,1); g=j>=0; rows.append(i[g]); cols.append(j[g]); np.add.at(rhs,i[~g],Ws[o[~g]])
A=sp.csr_matrix((np.concatenate([-np.ones(sum(map(len,rows))),diag+1e-6]),(np.concatenate(rows+[np.arange(N)]),np.concatenate(cols+[np.arange(N)]))),shape=(N,N)); t0=time.time()
M=sp.diags(1/A.diagonal()); sol=np.zeros_like(rhs)
for k in range(len(B)):
    if rhs[:,k].any(): sol[:,k],info=sl.cg(A,rhs[:,k],rtol=1e-4,maxiter=1500,M=M)
print('solved',round(time.time()-t0,1),'s'); F=np.zeros(tuple(dim)+(len(B),),np.float32); F[free]=np.clip(sol,0,1); F[fixed]=Ws[owner[fixed]]
good=F.sum(-1)>.5; F/=np.maximum(F.sum(-1,keepdims=True),1e-6)
ii=nd.distance_transform_edt(~good,return_distances=False,return_indices=True); F=F[tuple(ii)]
# The arm and the side of the trunk touch below the armpit. Smooth each on its own there, so neither pulls on the other.
def cut(sg): return int(np.argmax((X[:-1]<sg*.165)&(X[1:]>=sg*.165)))+1 # first block past the line between arm and trunk
CT,CB=1.262,.98; ycut=(Y>CB)&(Y<CT); smooth=lambda G:np.stack([nd.gaussian_filter(G[...,k],.6,mode='nearest') for k in range(len(B))],-1)
c1,c2=cut(-1),cut(1); G=smooth(F); parts=[smooth(F[:c1]),smooth(F[c1:c2]),smooth(F[c2:])]; F=np.where(ycut[None,:,None,None],np.concatenate(parts,0),G)
# Spread the change from arm to trunk over a longer stretch of skin around the armpit, again without crossing that line.
def spread(F,sg,rounds=90):
    i0,i1=sorted((int((sg*.07-lo[0])/H),int((sg*.27-lo[0])/H))); j0,j1=int((1.0-lo[1])/H),int((1.42-lo[1])/H); W=F[i0:i1,j0:j1].copy(); I=ins[i0:i1,j0:j1]; x,y,z=np.meshgrid(X[i0:i1],Y[j0:j1],np.arange(dim[2])*H+lo[2]+H/2,indexing='ij')
    d=np.sqrt(((sg*x-.158)/.050)**2+((y-1.235)/.085)**2+((z+.03)/.085)**2); amt=np.clip(1.6-d,0,1)[...,None]*.9; L=[]
    for ax in range(3):
        a=[slice(None)]*3; b=[slice(None)]*3; a[ax]=slice(0,-1); b[ax]=slice(1,None); a,b=tuple(a),tuple(b); k=I[a]&I[b]
        if ax==0: k=k&~(((sg*x[a]-.165)*(sg*x[b]-.165)<=0)&(y[a]<CT))
        L.append((a,b,k[...,None].astype(np.float32)))
    for _ in range(rounds):
        D=np.zeros_like(W); 
        for a,b,k in L: q=(W[b]-W[a])*k; D[a]+=q; D[b]-=q
        W+=D*amt/6
    F[i0:i1,j0:j1]=W
for sg in(1,-1): spread(F,sg)
json.dump({'c1':c1,'c2':c2,'y0':CB,'y1':CT},open('raw/cut.json','w'))
np.save('raw/field.npy',F.astype(np.float16)); json.dump({'lo':lo.tolist(),'H':H,'dim':dim.tolist(),'bones':B,'J':{k:v.tolist() for k,v in J.items()}},open('raw/rig.json','w'))
import pickle; pickle.dump(rigid,open('raw/rigid.pkl','wb')); print('done')
