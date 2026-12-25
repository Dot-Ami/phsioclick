import sys,json,struct,os,collections
for f in sys.argv[1:]:
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n])
    ac=j['accessors']; tri=0; per=[]
    for m in j['meshes']:
        t=sum(ac[p['indices']]['count']//3 for p in m['primitives'] if 'indices' in p); tri+=t; per.append((m.get('name'),t))
    print('==',os.path.basename(f),round(len(b)/1e6,2),'MB nodes',len(j['nodes']),'meshes',len(j['meshes']),'tris',tri,'ext',j.get('extensionsUsed'),'skins',len(j.get('skins',[])),'mats',len(j.get('materials',[])),'tex',len(j.get('images',[])), 'attrs',collections.Counter(a for m in j['meshes'] for p in m['primitives'] for a in p['attributes']))
    names=[x.get('name') for x in j['nodes'] if 'mesh' in x]
    print(len(names),' | '.join(map(str,names))[:3500])
    print('node0',json.dumps(j['nodes'][0])[:400])
