import sys,json,struct,re,os,collections
out={}
for f in sys.argv[1:]:
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n])
    ac=j['accessors']; o=collections.OrderedDict()
    for x in j['nodes']:
        if 'mesh' not in x: continue
        nm=x['name']; base=re.sub(r'\.(l|r)$','',nm); t=sum(ac[p['indices']]['count']//3 for p in j['meshes'][x['mesh']]['primitives'])
        mats={j['materials'][p['material']].get('name') for p in j['meshes'][x['mesh']]['primitives'] if 'material' in p}
        e=o.setdefault(base,{'t':0,'s':'','m':set(),'y':x.get('translation',[0,0,0])}); e['t']+=t; e['s']+=nm[-1] if nm!=base else 'c'; e['m']|=mats
    out[os.path.basename(f)[:-4]]=o
json.dump({k:{b:{'t':v['t'],'s':v['s'],'m':sorted(map(str,v['m'])),'y':v['y']} for b,v in o.items()} for k,o in out.items()},open('names.json','w'))
