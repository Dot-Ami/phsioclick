# How much open sky every point sees (rays), how hollow it is close by, and where bones touch bones. python sky.py [layer ...]  writes mid/*.ao *.cav and, for bones, *.ten (cartilage)
import sys; sys.path.insert(0,'./pylib'); sys.path.insert(0,'.')
import json, re, time, numpy as np
from concurrent.futures import ThreadPoolExecutor
from embreex import rtcore_scene as rs; from embreex.mesh_construction import TriangleMesh
from flesh import B, layer, edges
from scipy.sparse import coo_matrix, diags
DEEP={k:v.get('deep',0) for k,v in json.loads(open(B+'../site/partinfo.js').read().split('window.PARTS = ',1)[1].rstrip().rstrip(';'))['parts'].items()}; bare=lambda n: re.sub(r'\.[lr]$','',n)
def scene(l): s=rs.EmbreeScene(); T=np.concatenate([P[F] for P,F in l]).astype(np.float32); TriangleMesh(s,T); return s,T
def rays(k): i=np.arange(k)+.5; r=np.sqrt(i/k); a=i*2.399963; return np.c_[r*np.cos(a),r*np.sin(a),np.sqrt(1-r*r)] # more rays where light counts more
def frame(n): h=np.where(np.abs(n[:,:1])<.7,[[1.,0,0]],[[0,1.,0]]); x=np.cross(h,n); x/=np.linalg.norm(x,axis=1,keepdims=True); return x,np.cross(n,x)
def cast(s,P,N,k,far,off=.0012):
    R=rays(k); x,y=frame(N); rng=np.random.default_rng(1); a=rng.random(len(P))*6.2832; c,q=np.cos(a)[:,None],np.sin(a)[:,None]; x,y=c*x+q*y,c*y-q*x; O=(P+N*off).astype(np.float32); out=np.zeros((len(P),k),np.float32)
    def one(j): d=(R[j,0]*x+R[j,1]*y+R[j,2]*N).astype(np.float32); out[:,j]=s.run(O,d,dists=np.full(len(P),far,np.float32),query='DISTANCE')
    with ThreadPoolExecutor(3) as ex: list(ex.map(one,range(k)))
    return out
def even(v,F,n,rounds):
    u,_,_=edges(F); A=coo_matrix((np.ones(len(u)*2),(np.r_[u[:,0],u[:,1]],np.r_[u[:,1],u[:,0]])),shape=(n,n)).tocsr(); D=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
    for _ in range(rounds): v=.5*v+.5*(D@v)
    return v
def sky(d,far): o=np.clip(1-(d-.02)/(far-.02),0,1); return 1-np.where(d<far*.999,.35+.65*o,0).mean(1)
if __name__=='__main__':
    t0=time.time(); G={}; 
    def get(L):
        # works on the thinned meshes (thin.mjs): only their points are needed
        if L not in G:
            P,_,J=layer('mid',L); F=np.fromfile(f'{B}mid/{L}.hi',np.uint32).reshape(-1,3).astype(np.int64); at=np.cumsum([0]+json.load(open(f'{B}mid/{L}.hi.json')))//3; J=[{**p,'f0':int(a),'f1':int(b)} for p,a,b in zip(J,at,at[1:])]; G[L]=(P,F,J,np.fromfile(f'{B}mid/{L}.nor',np.float32).reshape(-1,3))
        return G[L]
    for L in sys.argv[1:] or ['muscles','skeleton','organs','nerves','arteries','veins','skin','sheath']:
        P,F,J,N=get(L); n=len(P); ao=np.ones(n); cav=np.ones(n); used=np.zeros(n,bool); used[F.reshape(-1)]=True; U=np.flatnonzero(used)
        if L=='muscles':
            dp=np.zeros(n,int); fd=np.zeros(len(F),int); Pb,Fb,_,_=get('skeleton')
            for p in J: d=DEEP.get(bare(p['n']),0); dp[p['v0']:p['v0']+p['nv']]=d; fd[p['f0']:p['f1']]=d
            for d in range(4):
                m=np.flatnonzero((dp==d)&used)
                if len(m)==0: continue
                s,T=scene([(P,F[fd>=d]),(Pb,Fb)]); r=cast(s,P[m],N[m],40,.22); ao[m]=sky(r,.22); cav[m]=1-(r<.009).mean(1); print('peel',d,len(m),round(time.time()-t0,1),'s',flush=True)
        else:
            use=F
            s,T=scene([(P,use)]); r=cast(s,P[U],N[U],40,.22 if L!='nerves' else .03); ao[U]=sky(r,.22 if L!='nerves' else .03); cav[U]=1-(r<.008).mean(1)
        ao=even(ao,F,n,5 if L=='skin' else 2); cav=even(cav,F,n,1)
        if L=='skeleton': # joint faces: another bone lies close in front
            part=np.zeros(len(F),int); own=np.zeros(n,int)
            for k,p in enumerate(J): part[p['f0']:p['f1']]=k; own[p['v0']:p['v0']+p['nv']]=k
            bone=np.array([p['m'] in('bone','cartilage') and not re.search(r'rib$|Skull|Teeth|Mandible|Hyoid|sternum|cartilage|ligament|membrane',p['n']) for p in J]); Fb=F[bone[part]]; pb=part[bone[part]]; s,_=scene([(P,Fb)]); t=np.zeros(n); R=rays(5)*[[.5,.5,1]]; x,y=frame(N)
            for q in R:
                d=(q[0]*x+q[1]*y+q[2]*N).astype(np.float32); d/=np.linalg.norm(d,axis=1,keepdims=True); h=s.run((P+N*.0004).astype(np.float32),d,dists=np.full(n,.0085,np.float32),query='INTERSECT'); hit=h>=0; o=np.zeros(n); o[hit]=pb[h[hit]]!=own[hit]; t+=o/5
            t*=bone[own]; t=even(t,F,n,3); (np.clip((t-.25)/.4,0,1)*255).astype(np.uint8).tofile(f'{B}mid/{L}.ten')
        (np.clip(ao,0,1)*255).astype(np.uint8).tofile(f'{B}mid/{L}.ao'); (np.clip(cav,0,1)*255).astype(np.uint8).tofile(f'{B}mid/{L}.cav'); print(L,len(U),ao[U].mean().round(2),np.percentile(ao[U],[5,50,95]).round(2),cav[U].mean().round(2),round(time.time()-t0,1),'s',flush=True)
