# For every small block of the body: which of the app's tap zones it belongs to. Zones first (nearest muscle), then the finer spots people name: elbow, wrist, kneecap, heel, Achilles tendon.
# Writes zones, zg and at into rig.js (path as first argument). Reads the model from m3d/mid and m3d/raw.
import sys, json, base64, re
import numpy as np
from scipy.spatial import cKDTree
O='./'; RIG=sys.argv[1]
src=open(O+'zones3d.py').read(); P=np.fromfile(O+'mid/muscles.pos',np.float32).reshape(-1,3); J=json.load(open(O+'mid/muscles.json')); rig=json.load(open(O+'raw/rig.json')); F=np.load(O+'raw/field.npy',mmap_mode='r'); seg=np.asarray(F.argmax(-1)); B=rig['bones']; lo=np.array(rig['lo']); H=rig['H']; dim=rig['dim']
Z=['','head','neck:front','neck:back','trapezius','trap-upper','trap-middle','trap-lower','deltoid-anterior','deltoid-lateral','deltoid-posterior','back-infraspinatus','back-teres-major','back-lats','chest-upper','chest-lower','obliques','abs','biceps','triceps','forearm','hands','lower-back','gluteal-medius','gluteal-maximus','adductors','quad-rectus-femoris','quad-vastus-lateralis','quad-vastus-medialis','knees','hamstring-biceps-femoris','hamstring-semitendinosus','hamstring-semimembranosus','tibialis','calves','ankles','feet',
 'collarbone','breastbone','elbowtip','elbowfront','elbowin','elbowout','wrist','thumb','fingers','hipfront','tailbone','sacrum','kneecap','kneebelow','kneeback','kneein','kneeout','achilles','heel','sole','toes','foottop','footside','groin','ribs']; z={k:i for i,k in enumerate(Z)}
ns={}; exec(src[src.index('def zone('):src.index('pts=[];lab')],{'z':z},ns); zone=ns['zone'] # the muscle names stay in one place
pts=[];lab=[]
for p in J:
    v=P[p['v0']:p['v0']+p['nv']][::3]
    for q in v:
        r=zone(p['n'],*q)
        if r: pts.append(q); lab.append(z[r])
T=cKDTree(np.array(pts)); lab=np.array(lab); g=np.indices(dim).reshape(3,-1).T; C=lo+(g+.5)*H
SK=json.load(open(O+'mid/skin.json')); body=np.fromfile(O+'mid/skin.pos',np.float32).reshape(-1,3)
ii=np.where(cKDTree(np.concatenate([body,P[::4]])).query(C,distance_upper_bound=.03,workers=4)[0]<9)[0]; o=lab[T.query(C[ii],workers=4)[1]].astype(np.uint8); c=C[ii]
base=np.array([k.split('.')[0] for k in np.array(B)[seg.reshape(-1)[ii]]]); x,y,d=c.T; X=np.abs(x)
def put(m,k): o[m]=z[k]
edge=np.interp(y,[.70,.80,.86,.90,.94,.98,1.04,1.2],[.21,.21,.207,.2,.19,.178,.166,.166]); arm=(X>edge)&(y<1.19)   # the gap between the arm and the trunk or thigh
# --- trunk, front
put((X<.068)&(y>.885)&(y<1.228)&(d>.02),'abs'); put((y>1.45)&(y<1.56)&(d<-.03)&(X<.09),'neck:back'); put((y>1.10)&(y<1.30)&(X<.075)&(d<-.05),'trap-lower')
front=d>.015; crease=.852+(X-.01)*.98; low=front&~arm&(y<crease)&(y>.80)&(X<.135)
put(front&~arm&(y>=crease)&(y<.965)&(X<.068),'abs'); put(front&~arm&(y>=crease)&(y<.965)&(X>=.068)&(X<.135),'obliques'); put(low&(X<.05),'groin'); put(low&(X>=.05)&(y>.835),'hipfront'); put(low&(X>=.05)&(y<=.835),'quad-rectus-femoris')
put((X<.026)&(y>1.228)&(y<1.402)&(d>.03),'breastbone')
K=json.load(open(O+'mid/skeleton.json')); KP=np.fromfile(O+'mid/skeleton.pos',np.float32).reshape(-1,3); bone=lambda n: np.concatenate([KP[p['v0']:p['v0']+p['nv']] for p in K if p['n'].rsplit('.',1)[0]==n])
rib=np.concatenate([KP[p['v0']:p['v0']+p['nv']] for p in K if re.search(r'\brib\b|[Cc]ostal cart',p['n'])]); nr=cKDTree(rib[::3]).query(c,workers=4)[0]
put(~arm&(d>-.03)&(X>.055)&(y>1.03)&(y<1.243)&(nr<.034),'ribs')
near=cKDTree(bone('Clavicle')).query(c,workers=4)[0]; put((near<.017)&(X>.018)&(X<.150)&(y>1.385)&(d>-.045),'collarbone')
# --- trunk, back and side
side=~arm&(X-.085>.95*np.abs(d+.015)); back=~arm&(d<-.02)&~side
put(side&(y>.80)&(y<.985),'gluteal-medius'); put(side&(y>=.985)&(y<1.09)&(o!=z['ribs']),'obliques'); put(side&(y>.50)&(y<=.80),'quad-vastus-lateralis')
put(back&(y>=.955)&(y<1.10)&(X<.095),'lower-back'); put(back&(y>.735)&(y<.955),'gluteal-maximus'); put(back&(X<.045)&(y>=.905)&(y<.965),'sacrum'); put(back&(X<.024)&(y>=.80)&(y<.905),'tailbone')
put(~arm&(y>.80)&(y<.985)&(X>=.128)&(d>0)&~np.isin(o,[z['gluteal-medius'],z['obliques']]),'gluteal-medius')
sc=cKDTree(bone('Scapula')).query(c,workers=4)[0]; put((d<-.05)&(X>.078)&(X<.135)&(y>1.255)&(y<1.40)&(sc<.032),'back-infraspinatus')
put((X>.058)&(X<.158)&(y>1.418)&(o!=z['collarbone'])&(o!=z['head'])&(d<.03)&(y<1.50),'trapezius'); m=front&(y>1.228)&(o==z['abs']); put(m,'chest-lower')
# --- arm: elbow from the crease to the tip, wrist, thumb, fingers
s=np.sign(x); ex,ed=.2255,-.040
a=arm&(y>1.055)&(y<1.148); put(arm&(y<=1.055),'forearm'); fr,ou=d-ed,X-ex; put(a&(ou>=0),'elbowout'); put(a&(ou<0),'elbowin'); put(a&(fr>.95*np.abs(ou)),'elbowfront'); put(a&(-fr>.95*np.abs(ou)),'elbowtip')
put(arm&(y<.885),'wrist'); put(arm&(y<.838),'hands'); put(arm&(y<.768),'fingers'); put(arm&(y<.853)&np.isin(base,['th1','th2']),'thumb'); TH=bone('Proximal phalanx of first finger of hand'),bone('Distal phalanx of first finger of hand'),bone('First metacarpal bone'); FI=np.concatenate([KP[p['v0']:p['v0']+p['nv']] for p in K if re.search(r'(second|third|fourth|fifth) finger of hand|(Second|Third|Fourth|Fifth) metacarpal',p['n'])]); t1=cKDTree(np.concatenate(TH)).query(c,workers=4)[0]; t2=cKDTree(FI).query(c,workers=4)[0]; m=arm&(o==z['thumb'])&(t2<t1); put(m,'hands'); put(m&(y<.768),'fingers'); put(arm&(y<.845)&(t1<t2-.004),'thumb')
# --- leg: knee all around, shin in front, calf behind, then ankle, tendon, heel and foot
leg=~arm&(y<.53); lx=np.interp(y,[.10,.14,.20,.30,.38,.42,.46,.50],[.081,.086,.090,.089,.090,.083,.079,.081]); lz=np.interp(y,[.10,.14,.20,.30,.38,.42,.46,.50],[-.046,-.052,-.054,-.054,-.045,-.030,-.016,-.011]); u,v=X-lx,d-lz
kn=leg&(y>.372)&(y<.502); put(kn&(u>=0),'kneeout'); put(kn&(u<0),'kneein'); put(kn&(-v>.85*np.abs(u)),'kneeback'); f=kn&(v>.8*np.abs(u)); put(f&(y>=.424)&(y<.482),'kneecap'); put(f&(y<.424),'kneebelow'); put(leg&(y>=.482)&(v>.8*np.abs(u)),'quad-vastus-medialis')
sh=leg&(y>.115)&(y<=.372); put(sh,'calves'); put(sh&(v>-.010-.28*u),'tibialis'); put(sh&(y<.18)&(d<-.070)&(np.abs(u)<.03),'achilles')
an=leg&(y<=.118); put(an,'ankles'); put(an&(d<-.066)&(np.abs(u)<.034)&(y>.056),'achilles')
ft=leg&(y<.056); put(ft,'footside'); top=np.full((dim[0],dim[2]),-1.); skv=np.concatenate([body[p['v0']:p['v0']+p['nv']] for p in SK if p['n']=='Skin']); q=np.clip(((skv-lo)/H).astype(int),0,np.array(dim)-1); lowv=skv[:,1]<.09; np.maximum.at(top,(q[lowv,0],q[lowv,2]),skv[lowv,1])
gi=g[ii]; tp=top[gi[:,0],gi[:,2]]; put(((ft&(y>.019))|(leg&(y<.09)&(d>.002)))&(y>tp-.016)&(d>-.03)&(tp>.026),'foottop'); put(ft&(d>.088)&(y>.0116),'toes'); put(leg&(y<.0116),'sole'); put(ft&(d<-.050),'heel'); put(leg&(y<.0116)&(d<-.030),'heel')
# --- thigh: front, inner, back and outer side by the angle around the middle of the leg
th=~arm&(y>.53)&(y<=.80); tx=np.interp(y,[.50,.56,.62,.70,.80],[.085,.093,.100,.106,.112]); tz=-.012; u,v=X-tx,d-tz; put(th&(v>.62*np.abs(u)),'quad-rectus-femoris'); put(th&(u<0)&(v>-.75*-u)&((v<=.62*-u)|(X<np.interp(y,[.56,.62,.70,.80],[.0,.040,.054,.064]))),'adductors'); put(th&(y<.565)&(v>.62*np.abs(u))&(u<.015),'quad-vastus-medialis'); put(th&(y>=.565)&(o==z['quad-vastus-medialis']),'quad-rectus-femoris')
hd=(y>1.555)|((y>1.515)&(d>.02))|((y>1.483)&(d>.052)); put(hd,'head'); m=(o==z['head'])&~hd; o[m&(d>-.02)]=z['neck:front']; o[m&(d<=-.02)]=z['neck:back']
G=np.zeros(len(C),np.uint8); G[ii]=o; G=G.reshape(dim); print({Z[k]:int(v) for k,v in zip(*np.unique(G,return_counts=True))})
# half the detail for the page: of each eight blocks the one most of them have
# ragged edges and single stray blocks go to the spot most of their neighbours have
from scipy.ndimage import uniform_filter
for rnd in range(2):
    occ=G>0; best=np.zeros(dim,np.float32); new=G.copy()
    for k in range(1,len(Z)):
        m=uniform_filter((G==k).astype(np.float32),5); w=m>best+1e-6; new[w]=k; best[w]=m[w]
    keep=np.isin(G,[z[k] for k in('breastbone','tailbone','collarbone','sole','toes','heel','foottop','footside','fingers','thumb','head','neck:front','neck:back')])|np.isin(new,[z[k] for k in('collarbone','head')]); arm3=np.zeros(len(C),bool); arm3[ii]=arm; arm3=arm3.reshape(dim); ARMI=[z[k] for k in('biceps','triceps','forearm','wrist','hands','thumb','fingers','elbowtip','elbowfront','elbowin','elbowout')]
    keep|=arm3!=np.isin(new,ARMI)   # never across the gap between arm and trunk
    G=np.where(occ&~keep,new,G)
n=[(k+1)//2 for k in dim]; pad=np.zeros([k*2 for k in n],np.uint8); pad[:dim[0],:dim[1],:dim[2]]=G; e=pad.reshape(n[0],2,n[1],2,n[2],2).transpose(0,2,4,1,3,5).reshape(*n,8); small=np.zeros(n,np.uint8); best=np.zeros(n,int)
for k in range(1,len(Z)): t=(e==k).sum(-1); w=t>best; small[w]=k; best[w]=t[w]
fl=small.reshape(-1); out=bytearray(); i=0
while i<len(fl):
    j=i
    while j<len(fl) and fl[j]==fl[i] and j-i<256: j+=1
    out+=bytes([int(fl[i]),j-i-1]); i=j
# the middle of each spot on the skin, for pins and glow. A zone that goes all around a limb is shown where people expect it.
V=np.concatenate([body[p['v0']:p['v0']+p['nv']] for p in SK if p['n'] in('Skin','Shorts')]); q=np.clip(((V-lo)/(H*2)).astype(int),0,np.array(n)-1); zz=small[tuple(q.T)]; A={}
ALL={'knees':['kneecap'],'feet':['foottop'],'ankles':['ankles'],'forearm':['forearm'],'hands':['hands']}
for k in Z[1:]:
    for d_,sg in(('left',1),('right',-1)):
        m=np.isin(zz,[z[t] for t in ALL.get(k,[k])])&(V[:,0]*sg>0)
        if k in('ankles','forearm'): m&=V[:,2]>np.median(V[m][:,2]) if m.any() else False
        if k=='chest-lower': m&=V[:,2]>.085
        if m.sum()>5: w=V[m]; mean=np.median(w,0); near_=w[np.argsort(np.linalg.norm(w-mean,axis=1))[:12]].mean(0); r=np.percentile(np.linalg.norm(w-mean,axis=1),70); A[k+'|'+d_]=[round(float(t),3) for t in near_]+[round(float(r),3)]
for k in A:
    if k.endswith('left'): print(k,A[k])
print(len(out),'bytes'); t=open(RIG).read(); i=t.index('window.RIG = ')+13; R=json.loads(t[i:].rstrip().rstrip(';')); R['zones']=Z; R['at']=A; R['zg']=base64.b64encode(bytes(out)).decode(); R['zd']=n; open(RIG,'w').write(t[:i]+json.dumps(R)+';\n')
