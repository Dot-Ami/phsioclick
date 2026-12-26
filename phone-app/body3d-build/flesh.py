# Muscles: finer, rounder meshes, and for every point the way the fibres run, how close together they lie, where along them it is, and how much of it is tendon.
#   python flesh.py            reads mid0/muscles.*, writes mid/muscles.*  (pos idx nor dir tha den ten + json)
# How: between the two ends of a muscle a smooth field is solved on its surface (a potential, like heat flowing from origin to insertion). Fibres follow its slope, so they fan out and
# close up as the shape does. Its partner across the fibres is found by walking over the triangles; stripes drawn along it never cross. 'tha' is that partner, one turn round the muscle = 1.
import json, re, sys, numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.sparse import coo_matrix, diags
from scipy.sparse.linalg import splu
from scipy.sparse.csgraph import minimum_spanning_tree, breadth_first_order, connected_components, dijkstra
from scipy.spatial import cKDTree
B='./'
def layer(d,L): return np.fromfile(f'{B}{d}/{L}.pos',np.float32).reshape(-1,3),np.fromfile(f'{B}{d}/{L}.idx',np.uint32),json.load(open(f'{B}{d}/{L}.json'))
def unit(v): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
def normals(p,f):
    c=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]); n=np.zeros_like(p)
    for k in range(3): np.add.at(n,f[:,k],c)
    n=unit(n)
    for _ in range(2): # a point whose slope looks the other way than all its neighbours sits in a tiny fold: it takes theirs
        m=np.zeros_like(p); s=n[f].sum(1)
        for k in range(3): np.add.at(m,f[:,k],s-n[f[:,k]])
        m=unit(m); bad=(n*m).sum(1)<-.1; n[bad]=m[bad]
    return n
def edges(f): e=np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]); s=np.sort(e,1); u,inv,c=np.unique(s,axis=0,return_inverse=True,return_counts=True); return u,inv.reshape(3,-1).T,c
# ---------- finer and rounder
def split(p,f,al=.72): # every edge gets a middle point, pushed out to where the round surface would be (Phong)
    n=normals(p,f); u,inv,_=edges(f); a,b=u[:,0],u[:,1]; m=(p[a]+p[b])/2; pa=m-((m-p[a])*n[a]).sum(1,keepdims=True)*n[a]; pb=m-((m-p[b])*n[b]).sum(1,keepdims=True)*n[b]
    bend=np.clip((n[a]*n[b]).sum(1,keepdims=True),0,1); m=m+al*bend*((pa+pb)/2-m); k=inv+len(p); p=np.concatenate([p,m])
    return p,np.concatenate([np.c_[f[:,0],k[:,0],k[:,2]],np.c_[k[:,0],f[:,1],k[:,1]],np.c_[k[:,2],k[:,1],f[:,2]],np.c_[k[:,0],k[:,1],k[:,2]]])
def smooth(p,f,n=3,l=.5,m=-.53): # takes the facets away without shrinking (Taubin)
    u,_,_=edges(f); A=coo_matrix((np.ones(len(u)*2),(np.r_[u[:,0],u[:,1]],np.r_[u[:,1],u[:,0]])),shape=(len(p),)*2).tocsr(); D=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
    for _ in range(n):
        for w in (l,m): p=p+w*(D@p-p)
    return p
def refine(p,f,edge=.0046,most=2,rounds=3):
    p=p.astype(np.float64)
    for _ in range(most):
        u,_,_=edges(f)
        if np.median(np.linalg.norm(p[u[:,0]]-p[u[:,1]],axis=1))<edge: break
        p,f=split(p,f)
    return smooth(p,f,rounds),f
# ---------- where fibres start and end. x points away from the middle of the body on both sides, y up, z to the front.
# two ends: (direction, share of points) at each side, or 'bone names'. 'around': one slope laid round the trunk (along the ring, up). 'ring': circles. pen: how steep fibres run into a middle tendon (degrees), tilt: all to one side.
ENDS=[(r'Gluteus maximus',('Sacrum|Coccyx|Hip bone',.10),((1,-1,.1),.07)),(r'Gluteus (medius|minimus)',((0,1,-.15),.12),((.45,-1,.0),.04)),
(r'Acromial part of delt',((0,1,0),.10),((0,-1,0),.05)),(r'Clavicular part of delt',((-.5,1,.2),.14),((.4,-1,0),.05)),(r'spinal part of delt',((-1,.5,-.3),.14),((.5,-1,.3),.05)),
(r'Sternocostal head',((-1,-.12,0),.10),((1,.12,-.2),.04)),(r'Clavicular head of pect',((-.8,1,0),.12),((1,-.7,-.2),.05)),(r'Pectoralis minor',((-.5,-1,.1),.14),((.5,1,-.3),.05)),
(r'Latissimus',((-1,-.22,-.1),.13),((1,1,.9),.03)),(r'Descending part of trap',((-1,.55,-.2),.10),((1,-.25,.3),.06)),(r'Transverse part of trap',((-1,0,0),.10),((1,0,0),.08)),(r'Ascending part of trap',((-1,-.45,0),.13),((1,.9,0),.05)),
(r'Rhomboid',((-1,.7,0),.10),((1,-.7,0),.12)),(r'Serratus anterior',((.15,-.25,1),.12),((-.4,.2,-1),.10)),(r'Infraspinatus',((-1,-.35,0),.14),((1,.5,.3),.05)),(r'Subscapularis',((-1,-.35,0),.14),((1,.5,.3),.05)),
(r'Diaphragm',((0,-1,0),.2),((0,1,0),.12)),(r'Temporalis',((0,1,-.6),.25),((0,-1,.5),.05)),(r'masseter',((0,1,.4),.12),((0,-1,-.4),.12)),(r'Quadratus femoris',((-1,0,0),.12),((1,0,0),.12)),(r'Pronator quad',((-1,0,0),.12),((1,0,0),.12)),
(r'Serratus posterior sup',((-1,.7,0),.12),((1,-.7,0),.12)),(r'Serratus posterior inf',((-1,-.6,0),.12),((1,.6,0),.12)),(r'Iliacus',((.3,1,-.2),.14),((0,-1,.2),.05)),(r'Obturator (internus|externus)',((-1,-.3,.5),.14),((1,.2,-.5),.04)),(r'Piriformis',((-1,.3,0),.10),((1,-.3,0),.05)),
(r'Pectineus|Adductor (brevis|longus|minimus|magnus)',((-1,1,.3),.07),((1,-.8,-.2),.12)),(r'Transverse head of adductor poll|Transverse head of adductor hall',((-1,0,0),.12),((1,0,0),.08)),(r'Quadratus lumb',((0,1,0),.10),((0,-1,0),.10)),(r'Mylohyoid',((1,0,0),.12),((-1,0,0),.12)),(r'Buccinator|Bucinator|Risorius',((0,0,-1),.10),((0,0,1),.10)),(r'Popliteus',((1,1,0),.07),((-1,-1,0),.12)),(r'Supinator',((0,1,-.4),.12),((0,-1,.4),.12))]
AROUND=[(r'External abdominal oblique',1.,1.),(r'Internal abdominal oblique',-1.,.85),(r'Transversus abdominis',1.,0.),(r'External intercostal',.8,1.),(r'Internal intercostal',-.8,1.)]
LINE=[(r'Frontalis|Occipitalis|Temporoparietalis|Platysma',(0,1,0)),(r'Epicranial',(0,.2,1)),(r'Linea alba',(0,1,0)),(r'Iliotibial',(0,1,0))]
RING=re.compile(r'orbicularis oculi|Orbicularis oris'); PEN=[(r'Rectus femoris',20,0),(r'interossei muscles',24,0),(r'Vastus medialis',0,-24),(r'Vastus lateralis',0,16),(r'gastrocnemius',12,0),(r'Tibialis (anterior|posterior)|digitorum longus|hallucis longus|Fibularis',15,0),(r'Soleus',18,0),(r'Semimembranosus',0,16),(r'Acromial part of delt',16,0),(r'Flexor digitorum prof|Extensor digitorum muscle|Extensor digitorum\.|superficialis',10,0),(r'Subscapularis|Infraspinatus',8,0)]
# tendon length at origin and insertion (metres), on top of what the shape itself tells
TEN=[(r'Long head of biceps br',.05,.045),(r'Short head of biceps br',.05,.045),(r'Rectus femoris',.03,.055),(r'Vastus lateralis',.012,.035),(r'Vastus medialis',.0,.02),(r'gastrocnemius',.012,.02),(r'Tibialis anterior',.0,.11),(r'Fibularis longus',.0,.14),(r'Semitendinosus',.012,.13),(r'Semimembranosus',.07,.05),(r'Long head of biceps fem',.03,.06),(r'Gracilis',.02,.10),(r'Sartorius',.01,.03),(r'Palmaris longus',.01,.15),(r'Flexor carpi radialis',.015,.12),(r'Brachioradialis',.0,.13),(r'Extensor carpi radialis (longus|brevis)',.01,.15),(r'triceps',.02,.06),(r'Sternocleido',.015,.012),(r'Gluteus maximus',.012,.02),(r'Sternocostal head',.012,.022),(r'Clavicular head of pect',.008,.022),(r'(Acromial|Clavicular|spinal) part of delt',.008,.02),(r'Infraspinatus|Teres|Supraspinatus|Subscap',.006,.022),(r'Tensor fasciae',.01,.012),(r'Longissimus thor|Iliocostalis lumb',.05,.01),(r'Latissimus',.0,.02),(r'Extensor digitorum',.01,.05),(r'Adductor longus',.03,.01),(r'Soleus',.01,.05),(r'Plantaris',.0,.25)]
def cot(p,f):
    w=[]
    for k in range(3): a,b,c=p[f[:,k]],p[f[:,(k+1)%3]],p[f[:,(k+2)%3]]; u,v=b-a,c-a; w.append(np.clip((u*v).sum(1)/np.maximum(np.linalg.norm(np.cross(u,v),axis=1),1e-12),.05,8)) # angle at corner k faces the edge k+1,k+2
    return np.stack([w[2],w[0],w[1]],1)/2 # for the edges 01, 12, 20
def solve(p,f,fix,val):
    n=len(p); w=cot(p,f); i=f.reshape(-1); j=f[:,[1,2,0]].reshape(-1); W=coo_matrix((w.reshape(-1),(i,j)),shape=(n,n)).tocsr(); W=W+W.T; Lp=diags(np.asarray(W.sum(1)).ravel()+1e-9)-W; free=~fix; x=np.zeros(n); x[fix]=val[fix]
    if free.any(): x[free]=splu(Lp[free][:,free].tocsc()).solve(-(Lp[free][:,fix]@x[fix]))
    return x,W
def partner(p,f,phi,W,sharp): # the field across: one value for each triangle, stepping over every edge by the flow that crosses it. Returns values and the size of one turn round the muscle
    nf=len(f); u,inv,c=edges(f); ok=c==2; fe=inv.reshape(-1); face=np.repeat(np.arange(nf),3); o=np.argsort(fe,kind='stable'); st=np.searchsorted(fe[o],np.arange(len(u))); e=np.flatnonzero(ok); A=face[o[st[e]]]; Bf=face[o[st[e]+1]]
    a,b=u[e,0],u[e,1]; fl=np.asarray(W[a,b]).ravel()*(phi[a]-phi[b]) # sign: does triangle A walk the edge a->b?
    k=o[st[e]]%3; fw=f[A,k]==a; d=np.where(fw,fl,-fl); cost=1+1e3*sharp[a]*sharp[b]; G=coo_matrix((cost,(A,Bf)),shape=(nf,nf)); M=minimum_spanning_tree(G.tocsr()); M=M+M.T; D=coo_matrix((np.r_[d,-d]+0,(np.r_[A,Bf],np.r_[Bf,A])),shape=(nf,nf)).tocsr()
    x=np.full(nf,np.nan); nc,lab=connected_components(M,directed=False)
    for q in range(nc):
        r=np.flatnonzero(lab==q)[0]; od,pr=breadth_first_order(M,r,directed=False); x[r]=0; st2=np.asarray(D[pr[od[1:]],od[1:]]).ravel()
        for h,s in zip(od[1:],st2): x[h]=x[pr[h]]+s
    mis=np.abs(x[A]+d-x[Bf]); return x,mis
def work(a):
    n,m,p0,f0,bones=a; side=-1 if n.endswith('.r') else 1; p,f=refine(p0,f0,.0042 if len(f0)<700 else .0048); X=p.copy(); X[:,0]*=side; mid=not re.search(r'\.[lr]$',n)
    if mid: X[:,0]=np.abs(X[:,0])
    N=normals(p,f); nv=len(p); u,inv,c=edges(f); g=coo_matrix((np.ones(len(u)),(u[:,0],u[:,1])),shape=(nv,nv)); nc,lab=connected_components(g,directed=False); el=np.linalg.norm(p[u[:,0]]-p[u[:,1]],axis=1); Gd=coo_matrix((el,(u[:,0],u[:,1])),shape=(nv,nv)).tocsr()
    fn=unit(np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])); tha=np.zeros(nv); den=np.zeros(nv); dr=np.zeros((nv,3)); so=np.full(nv,9.); si=np.full(nv,9.); info=[]
    for q in range(nc):
        V=np.flatnonzero(lab==q); mp=np.full(nv,-1); mp[V]=np.arange(len(V)); F=mp[f[lab[f[:,0]]==q]]; P=p[V]; Y=X[V]; Nq=normals(P,F)
        if len(V)<8: continue
        fnq=unit(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])); fix=np.zeros(len(V),bool); val=np.zeros(len(V)); sharp=np.zeros(len(V)); direct=None; kind='ends'
        if RING.search(n): z=Y-Y.mean(0); w,E=np.linalg.eigh(z.T@z); t=z-np.outer(z@E[:,0],E[:,0]); psi=np.linalg.norm(t*np.array([.8 if 'oris' in n else 1,1.25 if 'oris' in n else 1,1]),axis=1); direct=psi; kind='ring'
        spec=next((s for s in ENDS if re.search(s[0],n)),None); ar=next((s for s in AROUND if re.search(s[0],n)),None); ln=next((s for s in LINE if re.search(s[0],n)),None)
        if direct is None and (ar or ln):
            kind='rim'
            if ar: ang=np.arctan2(Y[:,0],Y[:,2]+.01); val=ar[1]*ang*.145+ar[2]*Y[:,1]
            else: val=Y@unit(np.array(ln[1],float))
            uq,iq,cq=edges(F); fe=iq.reshape(-1); face=np.repeat(np.arange(len(F)),3); o=np.argsort(fe,kind='stable'); st=np.searchsorted(fe[o],np.arange(len(uq))); two=np.flatnonzero(cq==2); dd=(fnq[face[o[st[two]]]]*fnq[face[o[st[two]+1]]]).sum(1); s=two[dd<.55]; fix[uq[s].reshape(-1)]=True; sharp[uq[s].reshape(-1)]=1
            if fix.sum()<6: k=np.argsort(val); fix[k[:len(k)//12]]=fix[k[-len(k)//12:]]=True
        elif direct is None:
            def pick(s,Y=Y):
                d,sh=s
                if isinstance(d,str): dist=min_dist(d,P,bones); return dist<=max(np.quantile(dist,sh),.0035)
                t=Y@np.array(d,float); return t>=np.quantile(t,1-sh)
            if spec: a1,b1=pick(spec[1]),pick(spec[2])
            else:
                z=Y-Y.mean(0); w,E=np.linalg.eigh(z.T@z); ax=E[:,2]; ax=ax*(-1 if ax[1]>0 else 1) if abs(ax[1])>.35 else ax*(1 if ax[0]>0 else -1); t=z@ax; L=np.ptp(t); a1=t<=t.min()+.035*L; b1=t>=t.max()-.035*L # origin above, insertion below
            b1&=~a1; val[b1]=1; fix=a1|b1; sharp=fix.astype(float)
            if not a1.any() or not b1.any(): continue
        if direct is None:
            phi,W=solve(P,F,fix,val); x,mis=partner(P,F,phi,W,sharp); 
            if kind=='ends':
                src=np.flatnonzero(val*fix>0); T=abs((W[src]@phi-phi[src]*np.asarray(W[src].sum(1)).ravel()).sum()); per=max(T,1e-9)
            else: per=max(np.ptp(x),1e-9)
            y=x/per; i=F.reshape(-1); y3=np.repeat(y,3); ref=np.zeros(len(V)); ref[i[::-1]]=y3[::-1]; dl=y3-ref[i]; dl-=np.round(dl); a3=np.repeat(np.linalg.norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),axis=1),3); keep=np.abs(dl)<.2; s=np.bincount(i,dl*a3*keep,len(V))/np.maximum(np.bincount(i,a3*keep,len(V)),1e-20); th=ref+s
            # The walk tells the laps; the exact places come from the best fit to the slope itself, which is free of the small jumps between triangles.
            e1,e2=P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]; nn=np.cross(e1,e2); A2=np.maximum((nn*nn).sum(1),1e-18); gp=(np.cross(nn,e2)*-(phi[F[:,1]]-phi[F[:,0]])[:,None]+np.cross(nn,e1)*(phi[F[:,2]]-phi[F[:,0]])[:,None])/A2[:,None]; g2=np.cross(fnq,gp)/per
            wt=cot(P,F).reshape(-1); wt=wt*np.where(np.repeat((sharp[F]*sharp[F[:,[1,2,0]]]).max(1),3)>0,.02,1); I0=F.reshape(-1); I1=F[:,[1,2,0]].reshape(-1); d=((P[I1]-P[I0])*np.repeat(g2,3,0)).sum(1); sgn=1. if np.median(np.abs(((th[I1]-th[I0]-d+.5)%1)-.5))<np.median(np.abs(((th[I1]-th[I0]+d+.5)%1)-.5)) else -1.; d*=sgn; df=th[I1]-th[I0]; d=d-np.round(d-df) # the lap this edge jumps
            d=np.where(np.abs(df-d)>.35,df,d); G=coo_matrix((wt,(I0,I1)),shape=(len(V),)*2).tocsr(); G=G+G.T; LL=(diags(np.asarray(G.sum(1)).ravel()+1e-7)-G).tocsc(); rhs=np.bincount(I1,wt*d,len(V))-np.bincount(I0,wt*d,len(V))+1e-7*th; th=splu(LL).solve(rhs)
            pen=next((s for s in PEN if re.search(s[0],n)),None)
            if pen and kind=='ends':
                f_=phi/per; al=np.radians(pen[1] or abs(pen[2]))
                if pen[1]: out=Nq@np.array([0,0,-1. if re.search('gastroc|Soleus',n) else 1.]); hi=np.argsort(-out)[:max(6,len(V)//25)]; mc=np.angle(np.exp(2j*np.pi*th[hi]).mean())/2/np.pi; th=np.cos(al)*np.abs((th-mc+.5)%1-.5)+np.sin(al)*f_; kind='pen' # fibres run into a middle tendon from both sides
                else: th=np.cos(al)*th+np.sign(pen[2])*side*np.sin(al)*f_*(-sgn); kind='tilt'
        else: per=max(np.ptp(direct),1e-9); th=(direct-direct.min())/per*.98
        # slope of the stripes on each triangle, with laps taken out
        t3=th[F]; t3=t3-np.round(t3-t3[:,:1]); e1,e2=P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]; nn=np.cross(e1,e2); A2=np.maximum((nn*nn).sum(1),1e-18); gr=(np.cross(nn,e2)*-(t3[:,1]-t3[:,0])[:,None]+np.cross(nn,e1)*(t3[:,2]-t3[:,0])[:,None])/A2[:,None]
        gm=np.linalg.norm(gr,axis=1); tdir=unit(np.cross(fnq,gr)); area=np.sqrt(A2); i=F.reshape(-1); D=np.zeros((len(V),3)); ref=np.zeros((len(V),3)); ref[i[::-1]]=np.repeat(tdir,3,0)[::-1]; sg=np.sign((np.repeat(tdir,3,0)*ref[i]).sum(1)); sg[sg==0]=1; np.add.at(D,i,np.repeat(tdir*area[:,None],3,0)*sg[:,None]) ; dv=np.bincount(i,np.repeat(gm*area,3),len(V))/np.maximum(np.bincount(i,np.repeat(area,3),len(V)),1e-20)
        D-=(D*Nq).sum(1,keepdims=True)*Nq; tha[V]=th%1; den[V]=dv; dr[V]=unit(D)
        if direct is None and kind!='rim':
            g2=Gd[V][:,V]; so[V]=dijkstra(g2,directed=False,indices=np.flatnonzero(a1),min_only=True); si[V]=dijkstra(g2,directed=False,indices=np.flatnonzero(b1),min_only=True)
        info.append((kind,float(per)))
    # ---------- tendon
    ten=np.zeros(nv); film=np.zeros(nv)
    if m!='muscle': ten[:]=1
    else:
        ok=den>0; core=(so>.02)&(si>.02)&ok; ref=np.median(den[core]) if core.sum()>10 else (np.median(den[ok]) if ok.any() else 1); r=den/max(ref,1e-9); lim=np.minimum(so,si); step=lambda a,b,x: (lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
        long=re.search(r'rib|costal|oblique|Transversus|orbicularis|Orbicularis|Diaphragm|Platysma|alis muscle$',n) is None
        broad=re.search(r'trapezius|Latissimus|delt|Gluteus|Serratus|Rhomboid|pectoralis|Temporalis|masseter|Infraspinatus|Subscap|Iliacus|Obturator|Adductor|Platysma',n) is not None; size=np.sqrt(np.linalg.norm(np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]]),axis=1).sum()/2)
        if long and core.any(): ten=np.maximum(ten,step(2.0,3.4,r)*step(.16 if broad else .55,.10 if broad else .30,np.where(lim>8,9,lim)/max(size,.03)))
        ten=np.maximum(ten,step(.0065,.0015,lim)*.85); t=next((t for t in TEN if re.search(t[0],n)),None)
        if t:
            for d,l in ((so,t[1]),(si,t[2])):
                if l>0: ten=np.maximum(ten,step(l*1.3+.004,l*.62,d))
        ax_,y,z=X[:,0],X[:,1],X[:,2]
        if 'Rectus femoris' in n: film=np.maximum(film,.9*step(.016,.004,np.abs(X[:,0]-np.interp(y,[.55,.9],[.095,.105])))*step(.58,.80,y)*(N[:,2]>.0))
        if 'Vastus lateralis' in n: film=np.maximum(film,.8*step(.60,.74,y)*step(.1,.7,N[:,0]*side))
        if 'Latissimus' in n: ten=np.maximum(ten,step(.012,-.012,ax_-np.interp(y,[.93,1.0,1.1,1.2,1.32],[.12,.092,.062,.034,.006])))
        if re.search('trapezius',n): ten=np.maximum(ten,step(.010,-.010,np.hypot(ax_/.034,(y-1.415)/.055)*.034-.034)*.9); ten=np.maximum(ten,step(.007,.002,ax_)*.8)
        if 'Ascending part of trap' in n: ten=np.maximum(ten,step(.02,.0,si)*.8)
        if 'External abdominal oblique' in n: film=np.maximum(film,step(.014,-.010,ax_-np.interp(y,[.85,.93,1.02,1.12,1.22,1.3],[.13,.112,.086,.080,.082,.085]))*(z>-.02))
        if 'Internal abdominal oblique' in n or 'Transversus abd' in n: ten=np.maximum(ten,.85*step(.01,-.01,ax_-.07)*(z>-.02))
        if 'External abdominal oblique' in n: # the sheath over the straight belly muscle, with the bands that cross it
            for h in (1.02,1.085,1.15): film=np.maximum(film,(.75+.25*step(.007,.002,np.abs(y-h-.006*np.sin(ax_*90))))*film)
        if 'Rectus abdominis' in n:
            for h in (1.02,1.085,1.15): ten=np.maximum(ten,.9*step(.0065,.002,np.abs(y-h-.006*np.sin(ax_*90))))
        if 'gastrocnemius' in n: film=np.maximum(film,.8*step(.07,.0,si)); 
        if 'Diaphragm' in n: ten=np.maximum(ten,step(.03,-.01,np.hypot(ax_/1.5,(z+.0)/.8)-.045)*step(-.02,.0,y-np.quantile(y,.7)))
        g=coo_matrix((np.ones(len(u)*2),(np.r_[u[:,0],u[:,1]],np.r_[u[:,1],u[:,0]])),shape=(nv,nv)).tocsr(); D=diags(1/np.maximum(np.asarray(g.sum(1)).ravel(),1))@g
        for _ in range(5): ten=.4*ten+.6*(D@ten); film=.4*film+.6*(D@film)
    return n,m,p.astype(np.float32),f.astype(np.uint32),N.astype(np.float32),dr.astype(np.float32),tha.astype(np.float32),den.astype(np.float32),(np.clip(ten,0,1)*255).astype(np.uint8),info,(np.clip(film,0,1)*255).astype(np.uint8)
BT={}
def min_dist(rx,P,bones):
    if rx not in BT: BT[rx]=cKDTree(np.concatenate([v for k,v in bones.items() if re.search(rx,k)]))
    return BT[rx].query(P)[0]
if __name__=='__main__':
    P,I,J=layer('mid0','muscles'); Pb,_,Jb=layer('mid0','skeleton'); bones={p['n']:Pb[p['v0']:p['v0']+p['nv']] for p in Jb if re.match(r'Sacrum|Coccyx|Hip bone|Clavicle|Scapula|Humerus|Femur',p['n'])}; only=sys.argv[1] if len(sys.argv)>1 else None
    jobs=[(p['n'],p['m'],P[p['v0']:p['v0']+p['nv']],I[p['i0']:p['i0']+p['ni']].reshape(-1,3).astype(int),{k:v for k,v in bones.items() if k[-2:]==p['n'][-2:] or k[-2:] not in('.l','.r')}) for p in J if not only or re.search(only,p['n'])]
    with ProcessPoolExecutor(3) as ex: R=list(ex.map(work,jobs,chunksize=4))
    if only: [print(r[0],len(r[3]),r[9],'tendon',round(float((r[8]>128).mean()),2),'den',np.percentile(r[7],[5,50,95]).round(1)) for r in R]; sys.exit()
    js=[]; v0=i0=0
    for r in R: js.append({'n':r[0],'m':r[1],'v0':v0,'nv':len(r[2]),'i0':i0,'ni':int(r[3].size)}); v0+=len(r[2]); i0+=r[3].size
    for k,e in ((2,'pos'),(3,'idx'),(4,'nor'),(5,'dir'),(6,'tha'),(7,'den'),(8,'ten'),(10,'film')): np.concatenate([r[k].reshape(-1) for r in R]).tofile(f'{B}mid/muscles.{e}')
    json.dump(js,open(B+'mid/muscles.json','w')); print(len(js),'parts',v0,'points',i0//3,'triangles')
