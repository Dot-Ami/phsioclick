# Picks the parts to show, removes what should not be shown, gives the figure shorts, and finds each muscle's direction and tendons.
import sys; sys.path.insert(0,'.')
from lay import *
import re, os, scipy.ndimage as nd
from skimage import measure
OUT='./mid/'; os.makedirs(OUT,exist_ok=True)
NO=re.compile(r'penis|testic|testis|epididym|deferens|seminal|prostate|ejaculat|glans|pudend|pubo-anal|anal sphincter|urethra|cremaster|bulbo|ischiocav|scrot|perineal|anorectal',re.I)
def emit(L,parts): # parts: list of (name, material, P, I, extra-per-vertex dict)
    P=[];I=[];C=[];T=[];js=[];v0=i0=0
    for n,m,p,i,x in parts:
        if len(i)==0: continue
        js.append({'n':n,'m':m,'v0':v0,'nv':len(p),'i0':i0,'ni':int(i.size),**({'ax':x['ax']} if 'ax' in x else {})}); P.append(p); I.append(i.reshape(-1).astype(np.uint32)); C.append(x.get('c',np.zeros((len(p),3),np.uint8))); T.append(x.get('t',np.zeros(len(p),np.uint8))); v0+=len(p); i0+=i.size
    np.concatenate(P).astype(np.float32).tofile(OUT+L+'.pos'); np.concatenate(I).tofile(OUT+L+'.idx'); np.concatenate(C).astype(np.uint8).tofile(OUT+L+'.col'); np.concatenate(T).astype(np.uint8).tofile(OUT+L+'.ten'); json.dump(js,open(OUT+L+'.json','w')); print(L,len(js),'parts',v0,'verts',i0//3,'tris')
def weld(p,i):
    q=np.round(p*20000).astype(np.int64); u,inv,first=np.unique(q,axis=0,return_inverse=True,return_index=True)[0:3][0],None,None
    u,first,inv=np.unique(q,axis=0,return_index=True,return_inverse=True); inv=inv.reshape(-1); j=inv[i.reshape(-1,3)]; ok=(j[:,0]!=j[:,1])&(j[:,1]!=j[:,2])&(j[:,0]!=j[:,2]); return p[first],j[ok],first
def get(L,n,mats=None):
    P=[];I=[];k=0;C=[]
    for q in L.by[n]:
        if mats and q['mat'] not in mats: continue
        P.append(L.P[q['v0']:q['v0']+q['nv']]); I.append(L.I[q['i0']:q['i0']+q['ni']].astype(np.int64)+k); k+=q['nv']
        if L.C is not None: C.append(L.C[q['v0']:q['v0']+q['nv']])
    p,i,f=weld(np.concatenate(P),np.concatenate(I)); return p,i,(np.concatenate(C)[f] if C else None)
def merge(L,names):
    P=[];I=[];k=0
    for n in names: p,i,_=get(L,n); P.append(p); I.append(i+k); k+=len(p)
    return np.concatenate(P),np.concatenate(I)
which=sys.argv[1:] or ['skin','muscles','skeleton','nerves','organs','arteries','veins']
# ---------- muscles
def fibre(p):
    c=p.mean(0); q=p-c; w,v=np.linalg.eigh(q.T@q); ax=v[:,2]; s=q@ax; lo,hi=s.min(),s.max(); L=hi-lo; wid=np.sqrt(w[1]/len(p))*2; t=np.zeros(len(p))
    if L>.07 and L/max(wid,1e-6)>5:
        n=24; b=np.clip(((s-lo)/L*n).astype(int),0,n-1); r=np.zeros(n)
        for k in range(n):
            m=b==k
            if m.sum()>3: z=q[m]; z=z-z.mean(0); z=z-np.outer(z@ax,ax); r[k]=np.sqrt((z**2).sum(1).mean())
        r=nd.gaussian_filter1d(r,1); f=np.interp((s-lo)/L*n-.5,np.arange(n),r)/max(r.max(),1e-6); t=np.clip((.42-f)/.16,0,1)
    return ax,(t*255).astype(np.uint8)
if 'muscles' in which:
    M=Layer('muscles'); HID=re.compile(r'rectus muscle\.|^(Lateral|Medial|Superior|Inferior) (rectus|oblique) muscle|tarsus|palpebrae|tendinous ring|Trochlea|pharyn|cricothyroid|arytenoid|glossus|Tendinous arch|Cruciform|Transversus thoracis|Innermost|costarum',re.I); out=[]
    for n in M.by:
        if NO.search(n) or HID.search(n): continue
        p,i,_=get(M,n); ax,t=fibre(p); mat=M.by[n][0]['mat'][2:]
        if 'Iliotibial' in n: mat='tendon'
        if 'part of trapezius' in n and 'Transverse' not in n: n=n.replace('Ascending','#').replace('Descending','Ascending').replace('#','Descending') # the source has these two names the wrong way round
        out.append((n,mat,p,i,{'t':t if mat=='muscle' else np.full(len(p),255,np.uint8),'ax':[round(float(x),3) for x in ax]}))
    emit('muscles',out)
if 'skeleton' in which:
    S=Layer('skeleton'); teeth=[n for n in S.by if S.by[n][0]['mat']=='k:tooth']; skull=[n for n in S.by if S.by[n][0]['mat']=='k:bone' and re.match(r'(Parietal|Frontal|Occipital|Sphenoid|Temporal|Nasal|Maxilla|Palatine|Zygomatic|Lacrimal|Vomer|Ethmoid)',n)]
    HID=re.compile(r'Sinus|cells of ethmoid|concha|Malleus|Incus|Stapes|Nucleus pulposus|Triradiate|Corniculate|Arytenoid|Quadrangular|Intersesamoid|interosseous ligament|Frenula',re.I); out=[('Skull','bone',*merge(S,skull),{}),('Teeth','tooth',*merge(S,teeth),{})]
    for n in S.by:
        if n in teeth or n in skull or HID.search(n) or NO.search(n) or 'pubic ligament' in n: continue
        p,i,_=get(S,n); out.append((n,S.by[n][0]['mat'][2:],p,i,{}))
    emit('skeleton',out)
if 'nerves' in which:
    N=Layer('nerves'); br=[];cb=[];st=[];cord=[];out=[]
    for n in N.by:
        p=N.v(n); y=p[:,1].mean(); m=N.by[n][0]['mat']
        if NO.search(n) or m=='k:artery': continue
        if re.search(r'gyr|sulc|lobule|pole|Cuneus|Precuneus|Insula|temporal plane|Lat_Fis|plane',n,re.I) and y>1.5: br.append(n)
        elif re.search(r'cerebell|vermis|culmen|declive|tonsil|flocc|lobul|uvula|pyramis|nodul|tuber|folium|lingula',n,re.I) and y>1.5: cb.append(n)
        elif re.match(r'(Pons|Midbrain|Medulla oblongata)',n): st.append(n)
        elif re.search(r'White matter of spinal cord',n): cord.append(n)
        elif re.search(r'tract|fasciculus|nucle|horn of|substance|reticular|ventric|Choroid|Hippocamp|Amygd|Putamen|Globus|Caudate|Fornix|Stria|Thalam|Habenula|geniculate|colliculus|peduncle|commissure|callosum|septum|Septal|Lentiform|Mamillary|White matter of tele|chiasm|Interpeduncular|fossa|gland|aqueduct|Hypothal|matter|olive|velum|Tectum|Olfactory|Ganglia of symp|decussation|area|lemnisc|capsule|Claustrum',n,re.I) and not n.startswith('Olfactory nerve'): continue
        else: out.append(n)
    print('brain',len(br),'cerebellum',len(cb),cb[:4],'stem',len(st),'cord',cord,'rest',len(out)); print([n for n in out if N.v(n)[:,1].mean()>1.52])
    P=[('Brain','brain',*merge(N,br),{}),('Cerebellum','brain',*merge(N,cb),{}) if cb else None,('Brainstem','brain',*merge(N,st),{}),('Spinal cord','nerve',*merge(N,cord),{})]+[(n,'nerve',*get(N,n)[:2],{}) for n in out]; emit('nerves',[x for x in P if x])
if 'organs' in which:
    O=Layer('organs'); out=[]; EYE=re.compile(r'eyeball|Vitreous|Retina|Sclera|Lens|Iris|Cornea',re.I); HEART=re.compile(r'leaflet|papillary',re.I); G={}
    def put(k,m,n): G.setdefault((k,m),[]).append(n)
    for n in O.by:
        if NO.search(n) or EYE.search(n) or HEART.search(n): continue
        m=O.by[n][0]['mat'][2:]
        if 'bronch' in n.lower() and 'segmental' in n: put('Small airways','airway',n)
        elif 'bronch' in n.lower(): put('Main airways','airway',n)
        elif 'lobe of right lung' in n: put('Right lung','lung',n)
        elif 'lobe of left lung' in n: put('Left lung','lung',n)
        elif re.search(r'atrium|ventricle',n): put('Heart','heart',n)
        elif 'thymus' in n: put('Thymus','gland',n)
        elif re.search(r'duct|parathyroid|hypophysis|Pineal|parotid|Sublingual|Submandibular|Gingiva|Uvula',n): put(re.sub(r'\W+',' ',n).strip() if 'Bile' in n else 'Small glands and ducts','duct' if 'uct' in n else 'gland',n)
        elif 'Ureter' in n or 'Renal pelvis' in n: put('Ureters','duct',n)
        else: put(n,m,n)
    emit('organs',[(k,m,*merge(O,l),{}) for (k,m),l in G.items()])
for L in ('arteries','veins'):
    if L in which:
        A=Layer(L); HID=re.compile(r'segmental|of right lung|of left lung|lingular|Intrarenal|\?\?\?|cerebr|cerebell|pontine|ophthalm|choroid|communicating|labyrinth|sinus|lenticul|callos|retinal|ciliary|dural|mening|basal|insular|striate|parietal|frontal|temporal|occipital|central|precuneal|angular|cuneal|calcarine',re.I); keep=[n for n in A.by if not NO.search(n) and (not HID.search(n) or re.match(r'(Superficial temporal|Occipital artery|Facial|Coronary sinus|Internal carotid)',n))]
        emit(L,[(n,A.by[n][0]['mat'][2:],*get(A,n)[:2],{}) for n in keep])
