# Builds partinfo.js: what every 3D muscle is called and does, and the fascia lines. Used by the body screen.
import json, sys
import os as _o
if not _o.environ.get('FIRST_VERSION'): sys.exit('Stopped. This script made only the first version. The file in site/ has been repaired by hand many times since and is the source now: running this would undo those repairs (among them safety warnings). Edit site/partinfo.js.')
D = './data/'
M = {**json.load(open(D + 'mus_upper.json')), **json.load(open(D + 'mus_lower.json'))}
F = json.load(open(D + 'fascia.json'))
parts = {k: {a: v[a] for a in ('n', 'l', 'g', 'do', 'deep') if v.get(a) not in ('', None)} for k, v in M.items()}
lines = [{a: l[a] for a in ('id', 'n', 'parts', 'ev', 'say', 'means', 'src') if l.get(a)} for l in F['lines']]
out = 'window.PARTS = ' + json.dumps({'parts': parts, 'lines': lines, 'about': F['about'], 'sheets': F['sheets']}, ensure_ascii=False, separators=(',', ':')) + ';\n'
open(sys.argv[1], 'w').write(out); print(len(out), len(parts), len(lines))
