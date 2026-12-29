# joins all parts of the big list into one file, puts names for ids where writers used a free name, and says what is left over
import json,glob,re,collections,sys
D=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../'; V=json.load(open(D+'vocab.json')); C=[];seen={}
FILES=sorted(glob.glob(D+'problems/*.json'))
if not FILES: sys.exit('no files in knowledge/problems: nothing written')
for f in FILES:
    for c in json.load(open(f)):
        if c['id'] in seen: print('double',c['id'],f,seen[c['id']]); continue
        seen[c['id']]=f; C.append(c)
SAME={'hd_stroke':'nv_stroke','nv_lyme':'gb_lyme','sh_polymyalgia':'gb_pmr','wr_gout':'wr_cppd','wr_crps':'gb_crps','nv_crps_hand':'gb_crps','nv_acnes':'be_wall_nerve','nv_postop':'gb_postop','wr_dupuytren_early':'wr_dupuytren','be_sportgroin':'hp_inguinal','sh_frozen':'sh_frozen_early'}
STOP=set('of the a an in to or and from with at on for by syndrome disease pain nerve'.split()); W=lambda s:{w.rstrip('s') for w in re.findall(r'[a-z0-9]+',s.lower())}-STOP
KEY=[(c['id'],W(c['med']),W(c['n'])) for c in C]
def find(t):
    if t in seen: return t
    if t in SAME: return SAME[t]
    if re.match(r'^[a-z]{2}_[a-z0-9_]+$',t) : return None
    q=W(t); best=None;bs=0
    for i,m,n in KEY:
        for k in(m,n):
            if not k or not q: continue
            s=len(q&k)/len(q|k)
            if s>bs: best,bs=i,s
    return best if bs>=.6 else None
lost=collections.Counter()
for c in C:
    c['f']={k:round(v,3) for k,v in c['f'].items() if k not in c.get('risk',{})}
    al=[]
    for a in c.get('alike') or []:
        t=a[0] if isinstance(a,list) else a; i=find(t)
        if i and i!=c['id'] and i not in al: al.append(i)
        elif not i: lost['alike '+t]+=1
    c['alike']=al; kn=[]
    for k in c.get('knock') or []:
        if ':' not in k[0]:
            i=find(k[0])
            if not i or i==c['id']: lost['knock '+k[0]]+=1; continue
            k=[i]+k[1:]
        kn.append(k)
    c['knock']=kn
A=collections.Counter()
for c in C: A[c['area']]+=c['freq']
json.dump({'v':V,'places':json.load(open(D+'places.json')),'list':C},open(D+'arena/big_full.json','w'),ensure_ascii=False,separators=(',',':'))
print('no id for',len(lost),[k for k in lost if k.startswith('knock')]); print(len(C),{k:round(v) for k,v in A.items()})
