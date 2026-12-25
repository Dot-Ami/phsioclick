import json,os
D='./'; a={}
for f in('moves_a.json','moves_b.json'):
    if os.path.exists(D+'data/'+f): a.update(json.load(open(D+'data/'+f)))
open(D+'info.js','w').write('window.MOVEINFO='+json.dumps({k:{'main':v['main'],'help':v['help'],'act':v['act']} for k,v in a.items()})+';'); print(len(a))
