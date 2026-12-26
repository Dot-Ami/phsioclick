import json
out={};g=None
for l in open('vocab.txt'):
    l=l.strip()
    if not l: continue
    if l.startswith('## '): g=l[3:].split(' : ')[1]; continue
    if l.startswith('#'): continue
    i,t,d=l.split('|'); assert i not in out,i; out[i]={'t':t,'d':float(d),'g':i.split('.')[0]}
json.dump(out,open('vocab.json','w'),ensure_ascii=False,indent=0); print(len(out))
