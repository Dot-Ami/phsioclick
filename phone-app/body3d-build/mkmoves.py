# Joins the four pose files into dot/site3/moves3d.js, and the instructions into dot/site3/moveinfo.js (which side a one-sided move is on comes from the poses).
import json, os, re, subprocess
import os as _o, sys as _s
if not _o.environ.get('FIRST_VERSION'): _s.exit('Stopped. This script made only the first version. The file in site/ has been repaired by hand many times since and is the source now: running this would undo those repairs (among them safety warnings). Edit site/moves3d.js and site/moveinfo.js.')
D = './'; S = '../site/'
KEEP = ('main', 'help', 'both', 'other', 'act', 'side', 'setup', 'do', 'breath', 'tempo', 'feel', 'notfeel', 'mistakes', 'stop', 'how', 'easier', 'harder', 'need')
body = []
for f in 'ABCD':
    s = open(D + f'data/poses_{f}.js').read(); a = s.index('window.MOVES3D = {') + 18; b = s.rindex('};'); body.append(s[a:b].strip('\n'))
open(S + 'moves3d.js', 'w').write('// Poses for the 3D human, one entry per exercise. Made by mkmoves.py from data/poses_A.js to poses_D.js: change those, not this file.\nwindow.MOVES3D = {\n' + '\n'.join(body) + '\n};\n')
side = json.loads(subprocess.check_output(['node', '-e', f"global.window={{}};require('{S}moves3d.js');const o={{}};for(const k in window.MOVES3D)o[k]=window.MOVES3D[k].side||null;console.log(JSON.stringify(o))"]))
info = {}
for f in 'ab': info.update(json.load(open(D + f'data/moves_{f}.json')))
fix = D + 'data/moves_fix.json' # small corrections made while looking at the pictures
if os.path.exists(fix):
    for k, v in json.load(open(fix)).items(): info[k].update(v)
assert set(side) == set(info), set(side) ^ set(info)
out = {k: {x: v[x] for x in KEEP if x in {**v, 'side': 1}} for k, v in ((k, {**info[k], 'side': side[k]}) for k in side)}
for v in out.values():
    if not v['side']: del v['side']
open(S + 'moveinfo.js', 'w').write('// What to say about each exercise. main, help: muscles that light up. side: the side shown when a move is done one side at a time. No clinician has checked this.\nwindow.MOVEINFO = {\n' + ',\n'.join(f'{k}: ' + json.dumps(v, ensure_ascii=False, separators=(',', ':')) for k, v in out.items()) + '\n};\n')
print(len(out), 'moves,', len([v for v in out.values() if 'side' in v]), 'one-sided;', os.path.getsize(S + 'moves3d.js'), os.path.getsize(S + 'moveinfo.js'), 'bytes')
