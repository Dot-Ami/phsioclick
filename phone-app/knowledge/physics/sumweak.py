import json,glob,collections
D={}
for f in ('weak_0.json','weak_1.json'): D.update(json.load(open(f)))
for t,o in D.items(): print(f"{t[:34]:34s} off {o['off']} res {o['res']} |",' '.join(f'{k}:{round(v*100)}' for k,v in sorted(o['base'].items(),key=lambda x:-x[1])[:9]))
M=collections.defaultdict(dict)
for t,o in D.items():
    if o['res']>6: continue
    for x,w in o['weak'].items():
        for k,v in w['d'].items():
            y,s=k.rsplit('.',1)
            if y!=x and v>.03 and v>M[x].get(y,(0,))[0]: M[x][y]=(v,t,s)
for x in M: print(x,'half as strong ->','; '.join(f"{y} +{round(v[0]*100)} ({v[1][:22]})" for y,v in sorted(M[x].items(),key=lambda z:-z[1][0])[:6]))
