# Skin without the hip band, shorts to cover it, and a thin body sheath for the fascia view.
import sys; sys.path.insert(0,'.')
sys.argv=['x','none']; exec(open('prep.py').read())
import time; t0=time.time()
K=Layer('skin'); h=.005; TOP,BOT=.995,.625
Pall=K.P; lo=Pall.min(0)-.05; dim=np.ceil((Pall.max(0)+.05-lo)/h).astype(int)
def surf(L,names=None):
    pts=[]
    for p in L.parts:
        if p['mat']=='k:hair': continue
        v=L.P[p['v0']:p['v0']+p['nv']]; t=v[L.I[p['i0']:p['i0']+p['ni']].reshape(-1,3)]
        for u in np.linspace(0,1,7):
            for w in np.linspace(0,1-u,7): pts.append(t[:,0]*(1-u-w)+t[:,1]*u+t[:,2]*w)
    return np.concatenate(pts)
W=np.zeros(dim,bool); 
for LL in (K,Layer('muscles'),Layer('skeleton'),Layer('organs')): q=np.floor((surf(LL)-lo)/h).astype(int); W[tuple(q.T)]=1
W=nd.binary_closing(W,iterations=2)
lab,_=nd.label(~W); V=lab!=lab[0,0,0]; print('body litres',V.sum()*h**3*1000,round(time.time()-t0,1))
X,Y,Z=[lo[k]+h*(np.arange(dim[k])+.5) for k in range(3)]
hip=V.copy(); hip[np.abs(X)>.215]=0  # leave the arms out
sl=slice(np.searchsorted(Y,.55),np.searchsorted(Y,1.08)); part=hip[:,sl]; r=8
big=nd.distance_transform_edt(part); op=nd.distance_transform_edt(~(big>r))<=r # opening with a 4 cm ball
Ys=Y[sl]; box=(np.abs(X)[:,None,None]<.075)&((Ys>.70)&(Ys<.92))[None,:,None]&(Z>-.005)[None,None,:]
part=np.where(box,op&part,part); hip[:,sl]=part
body=V.copy(); m=np.abs(X)<=.215; body[np.ix_(m,np.arange(dim[1])[sl],np.arange(dim[2]))]=part[m]
def sdf(v): return (nd.distance_transform_edt(~v)-nd.distance_transform_edt(v))*h
S1=nd.gaussian_filter(sdf(part),2.2); loose=np.interp(Ys,[.62,.80,.99],[.019,.011,.007])[None,:,None]
sv,sf,_,_=measure.marching_cubes(S1-loose,0,spacing=(h,)*3); sv+= [lo[0]+h/2,Ys[0],lo[2]+h/2]; sf=sf[:,::-1]
c=sv[sf]; keep=(c[...,1].max(1)<TOP)&(c[...,1].min(1)>BOT); sf=sf[keep]; sv,sf,_=weld(sv,sf)
def cc(p,f):
    import scipy.sparse as sp; from scipy.sparse.csgraph import connected_components as C
    g=sp.coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(len(p),)*2); n,l=C(g,directed=False); k=np.bincount(l[f[:,0]]).argmax(); return f[l[f[:,0]]==k]
sf=cc(sv,sf); sv,sf,_=weld(sv,sf); sv[:,1]=np.where(sv[:,1]>TOP-.006,TOP,np.where(sv[:,1]<BOT+.006,BOT,sv[:,1]))
F=nd.gaussian_filter(sdf(body),1.0); fv,ff,_,_=measure.marching_cubes(F+.007,0,spacing=(h,)*3); fv+=lo+h/2; ff=cc(fv,ff[:,::-1])
def outw(p,f): t=p[f]; return f if np.einsum('ij,ij->i',t[:,0],np.cross(t[:,1],t[:,2])).sum()>0 else f[:,::-1]
sf=outw(sv-sv.mean(0),sf); ff=outw(fv,ff); parts=[]
def patch(p,f): # closes the small holes in the skin of the armpit and the top of the shoulder, with the smallest patch that fits
    from collections import defaultdict
    e={}; 
    for a,b in np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]): e[(a,b)]=1
    nx=defaultdict(list); [nx[b].append(a) for (a,b) in e if (b,a) not in e]; new=[]; used=set() # border, walked the other way round
    for s0 in list(nx):
        if s0 in used: continue
        L=[s0]; used.add(s0)
        while True:
            c=[q for q in nx[L[-1]] if q not in used]
            if not c: break
            L.append(c[0]); used.add(c[0])
        q=p[L]; m=np.abs(q); 
        if not (3<=len(L)<=60 and m[:,0].min()>.11 and m[:,0].max()<.175 and q[:,1].min()>1.2 and q[:,1].max()<1.42): continue
        n=len(L); ar=lambda i,j,k: np.linalg.norm(np.cross(q[j]-q[i],q[k]-q[i])); W=np.zeros((n,n)); K=np.zeros((n,n),int)
        for d in range(2,n):
            for i in range(n-d): j=i+d; o=[W[i,k]+W[k,j]+ar(i,k,j) for k in range(i+1,j)]; K[i,j]=i+1+int(np.argmin(o)); W[i,j]=min(o)
        st=[(0,n-1)]
        while st:
            i,j=st.pop()
            if j-i<2: continue
            k=K[i,j]; new.append((L[i],L[k],L[j])); st+=[(i,k),(k,j)]
        print('patched a hole of',n,'points at',q.mean(0).round(3))
    return np.array(new,int).reshape(-1,3)
def close(p,f):
    for _ in range(4):
        q=patch(p,f)
        if len(q)==0: break
        f=np.concatenate([f,q])
    return f
def finer(p,f,c,big=.0075): # smaller triangles around the armpit, so the skin can stretch there without corners
    for _ in range(4):
        E=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); u,inv=np.unique(np.sort(E,1),axis=0,return_inverse=True); inv=inv.reshape(3,-1).T; m=(p[u[:,0]]+p[u[:,1]])/2
        near=np.sqrt(((np.abs(m[:,0])-.163)/.06)**2+((m[:,1]-1.25)/.11)**2+((m[:,2]+.04)/.10)**2)<1.25; cut=near&(np.linalg.norm(p[u[:,0]]-p[u[:,1]],axis=1)>big)
        if not cut.any(): break
        nid=np.full(len(u),-1); nid[cut]=len(p)+np.arange(cut.sum()); p=np.concatenate([p,m[cut]]); c=np.concatenate([c,((c[u[cut,0]].astype(int)+c[u[cut,1]])//2).astype(c.dtype)]); out=[]
        for t,k in zip(f,nid[inv]):
            n=(k>=0).sum()
            if n==0: out.append(t); continue
            if n==3: out+=[(t[0],k[0],k[2]),(k[0],t[1],k[1]),(k[2],k[1],t[2]),(k[0],k[1],k[2])]; continue
            r=int(np.argmax(k>=0)) if n==1 else (int(np.argmax(k<0))+1)%3; t=np.roll(t,-r); k=np.roll(k,-r) # first cut edge is now 0-1 (and 1-2)
            out+=[(t[0],k[0],t[2]),(k[0],t[1],t[2])] if n==1 else [(k[0],t[1],k[1]),(t[0],k[0],k[1]),(t[0],k[1],t[2])]
        f=np.array(out,int)
    return p,f,c
for mat,nm in (('skin','Skin'),('nail','Nails'),('hair','Hair')):
    ps=[p for p in K.parts if p['mat'] in ('k:'+mat,)+(('k:tendon',) if mat=='nail' else ())]; P=[];I=[];C=[];k=0
    for p in ps: P.append(K.P[p['v0']:p['v0']+p['nv']]); I.append(K.I[p['i0']:p['i0']+p['ni']].astype(np.int64)+k); C.append(K.C[p['v0']:p['v0']+p['nv']]); k+=p['nv']
    P,I,f=weld(np.concatenate(P),np.concatenate(I)); C=np.concatenate(C)[f]; t=P[I]
    if mat=='hair': I=I[t[...,1].min(1)>1.45]
    else: I=I[~((t[...,1].min(1)>BOT+.02)&(t[...,1].max(1)<TOP-.012)&(np.abs(t[...,0]).max(1)<.19))] # .19: between the hips and the arms
    P,I,f=weld(P,I); I=I if mat!='skin' else close(P,I); C=C[f]; f=np.arange(len(P)); P,I,C=finer(P,I,C) if mat=='skin' else (P,I,C); f=np.arange(len(P)); u=np.unique(I); mp=np.zeros(len(P),int); mp[u]=np.arange(len(u)); parts.append((nm,mat,P[u],mp[I],{'c':C[f][u]})); print(nm,len(u),len(I),C.mean(0).round())
parts.append(('Shorts','cloth',sv,sf,{}))
O=Layer('organs'); 
for n in O.by:
    if re.search(r'Sclera|Iris|Cornea|Lens',n): print(n,O.by[n][0]['mat'],sum(p['ni']//3 for p in O.by[n]),O.v(n).mean(0).round(3))
    if re.match(r'(Sclera|Iris)',n): p,i,_=get(O,n); parts.append((n,'eye' if n[0]=='S' else 'iris',p,i,{}))
emit('skin',parts); emit('sheath',[('Deep fascia','sheath',fv,ff,{})]); print(round(time.time()-t0,1),'s')
