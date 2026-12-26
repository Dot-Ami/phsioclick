import json,sys,re,collections
D='./'; V=json.load(open(D+'vocab.json')); P=json.load(open(D+'places.json')); ids=set(); bad=0; n=0; O=collections.Counter()
for f in sys.argv[1:]:
    try: L=json.load(open(f))
    except Exception as e: print('NOT JSON',f,e); bad+=1; continue
    for c in L:
        n+=1; E=[]; e=E.append
        for k in 'id title area age sex where yes no text dx accept group how urgent ordinary'.split():
            if k not in c: e('missing '+k)
        if E: print(c.get('id'),E); bad+=1; continue
        if c['id'] in ids: e('twice')
        ids.add(c['id'])
        for k in c['yes']+c['no']+c.get('who',[]):
            if k not in V: e('finding '+k)
        if set(c['yes'])&set(c['no']): e('yes and no: '+str(set(c['yes'])&set(c['no'])))
        for k in c['where']:
            if k not in P: e('place '+k)
        if not 6<=len(c['yes'])+len(c['no'])<=45: e(f"{len(c['yes'])+len(c['no'])} findings")
        w=len(c['text'].split())
        if not 40<=w<=190: e(f'{w} words')
        t=c['text'].lower()
        for a in [c['dx']]+c['accept']:
            for x in re.findall(r'[a-z]{7,}',a.lower()):
                if x in t and x not in ('shoulder','fracture','fingers','muscle','tendons','posterior','anterior','lateral','bilateral','chronic'): e('text gives away: '+x)
        O[(c['area'],bool(c['ordinary']))]+=1
        if E: bad+=1; print(c['id'],'; '.join(E))
print(n,'cases',bad,'with faults',dict(O))
