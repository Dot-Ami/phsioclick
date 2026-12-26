# python3 -I check_cond.py cond/<file>.json [...]   checks the records of the big list
import json,sys,re
D='./'
V=json.load(open(D+'vocab.json')); P=json.load(open(D+'places.json')); M=set(json.load(open(D+'muscles_ids.json'))); N=set(open(D+'nerves.txt').read().split()); W={l.split('|')[0] for l in open(D+'ways.txt') if '|' in l and l[0]!='#'}
KI='muscle tendon joint ligament bone disc nerve bursa cartilage fascia vessel skin organ immune metabolic infection tumour pain-system growth'.split(); AR='head neck shoulder elbow wrist upperback lowback belly hip thigh knee shin ankle foot whole'.split(); HOW='weak tight sore overload numb stiff unstable lessuse raises'.split(); EV='strong moderate weak expert against'.split(); WHO='child teen young mid fifty old f'.split()
AGE={'wh.child','wh.teen','wh.young','wh.mid','wh.fifty','wh.old','wh.female'}
ids={};bad=0;tot=0;fs={}
def st(x):
    k,_,v=x.partition(':')
    if k=='mus': return x in M
    if k=='ten': return 'mus:'+v in M or v in ('achilles','patellar','quadriceps','common_extensor','common_flexor','triceps','biceps_distal','hamstring','adductor','iliopsoas','hip_abductors')
    if k=='nrv': return v in N
    return k in ('jnt','lig','bur','dsc','bon','car','fas','ves','org','sys') and re.fullmatch(r'[a-z0-9_]+',v)
for f in sys.argv[1:]:
    try: L=json.load(open(f))
    except Exception as e: print('NOT JSON',f,e); bad+=1; continue
    for c in L:
        tot+=1; E=[]; i=c.get('id','?'); e=E.append
        if i in ids: e('id twice, also in '+ids[i])
        ids[i]=f; fs[c.get('area')]=fs.get(c.get('area'),0)+(c.get('freq') or 0)
        if not re.fullmatch(r'(hd|nk|sh|el|wr|up|lb|be|hp|th|kn|sn|an|ft|nv|gb)_[a-z0-9_]+',i): e('id form')
        for k in 'n med area st kind freq where f urgent why time helps src'.split():
            if k not in c: e('missing '+k)
        if E and 'missing' in E[-1]: print(i,E); bad+=1; continue
        if len(c['n'].split())>7: e('name too long')
        if c['area'] not in AR: e('area')
        if c['kind'] not in KI: e('kind '+c['kind'])
        for s in c['st']:
            if not st(s): e('structure '+s)
        for k,v in c.get('who',{}).items():
            if k not in WHO or not 0<=v<=20: e(f'who {k}')
        for k,v in c.get('risk',{}).items():
            if k not in V or k in AGE or not 0<v<=200: e(f'risk {k}')
            if k in c['f']: e(f'{k} in risk and in f')
        for k,v in c['where'].items():
            if k not in P or not 0<v<=1: e(f'place {k}')
        for k,v in c['f'].items():
            if k not in V: e(f'finding {k}')
            elif k in AGE: e(f'{k} belongs in who')
            elif not 0<=v<=1: e(f'{k} not a chance')
        if len(c['f'])<12 and c['urgent']<3: e(f"only {len(c['f'])} findings")
        if c['urgent'] not in (0,1,2,3): e('urgent')
        for h in c['helps']:
            if h[0] not in W or not -1<=h[1]<=1 or h[2] not in EV: e(f'helps {h}')
        for h in c.get('knock',[]):
            if h[1] not in HOW or not 0<h[2]<=1 or h[3] not in EV or (h[0].partition(':')[1] and not st(h[0])): e(f'knock {h}')
        for t in c.get('tests',[]):
            if t.get('x') not in ('self','partner','clinic','imaging') or not isinstance(t.get('src'),int) or t['src']>=len(c['src']) or not (0<=t.get('sens',.5)<=1 and 0<=t.get('spec',.5)<=1): e(f"test {t.get('t')}")
        for s in c['src']:
            if len(s)!=2 or not s[1].startswith('http'): e('src')
        if '—' in json.dumps(c,ensure_ascii=False): e('em dash')
        if E: bad+=1; print(i,'; '.join(E))
print(tot,'records,',bad,'with faults. freq per area:',{k:round(v) for k,v in fs.items()})
