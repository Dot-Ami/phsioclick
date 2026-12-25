# Turns the link data into dot/site3/webdata.js for the overlap engine (web.js). Run: python3 mkweb.py
import json, os, struct
B = '../'; D = B + 'm3d/data/'; OUT = B + 'dot/site3/webdata.js'
rd = lambda f: json.load(open(D + f)); L = rd('links.json'); F = rd('fascia.json'); MU = {**rd('mus_upper.json'), **rd('mus_lower.json')}; MV = {**rd('moves_a.json'), **rd('moves_b.json')}

# ---- names that really exist in the 3D model (with .l or .r for paired parts)
REAL = set()
for lay in ('muscles', 'nerves', 'skeleton'):
    b = open(B + 'dot/site3/body3d/' + lay + '.bin', 'rb').read(); n = struct.unpack('<I', b[4:8])[0]; REAL |= {p['n'] for p in json.loads(b[8:8 + n])['parts']}
def real(name): # 'X*' means a left and a right one, 'X|Y' names the left and the right one, 'X' means one in the middle
    ok = {name[:-1] + '.l', name[:-1] + '.r'} <= REAL if name.endswith('*') else set(name.split('|')) <= REAL
    assert ok, 'not in the 3D model: ' + name
    assert '|' in name or name + '.r' not in REAL and name + '.l' not in REAL, 'has a twin, so it is not in the middle: ' + name
    return name
def both(n): # some left parts have no .l in their name, only their right twin is marked
    return real(n + '|' + n + '.r' if n in REAL and n + '.r' in REAL else n if n in REAL else n + '*')

# ---- sources: each one once, rows point at it by number
SRC, at = [], {}
def src(s):
    if not s: return None
    s = s[0] if isinstance(s, list) else s
    if s['u'] not in at: at[s['u']] = len(SRC); SRC.append([s['t'], s['u']])
    return at[s['u']]

# ---- muscle groups. The four front thigh muscles go together: inner_quad and the outer front thigh join front_thigh.
SKIP = {'Omohyoid muscle', 'Sternothyroid muscle', 'Platysma'}
QUAD = {'Vastus medialis muscle', 'Vastus lateralis muscle'}
MID = {'Iliocostalis thoracis muscle', 'Spinalis thoracis muscle'}
P, pi = [], {} # parts: [name, plain name, group], a * at the end of the name means left and right
def part(n):
    if n not in pi: m = MU[n]; pi[n] = len(P); P.append([both(n), m['n'], 'front_thigh' if n in QUAD else 'mid_back' if n in MID else m['g']])
    return pi[n]
GN = dict(neck='neck muscles', upper_trap='muscle on top of the shoulder', middle_trap='muscles between the shoulder blades', lower_trap='lower shoulder blade muscle', levator_scapulae='neck-to-shoulder-blade muscle', chest='chest muscle', front_deltoid='muscle at the front of the shoulder', side_deltoid='muscle on the outside of the shoulder', rear_deltoid='muscle at the back of the shoulder', rotator_cuff='rotator cuff', infraspinatus='turn-out muscle on the shoulder blade', lats='big back muscle', biceps='muscles at the front of the upper arm', triceps='muscles at the back of the upper arm', forearm='forearm muscles', hand='hand and thumb muscles', abs='front belly muscle', obliques='side belly muscles', deep_belly_diaphragm='deep belly and breathing muscles', serratus_anterior='muscle at the side of the ribs', low_back='low back muscles', mid_back='long muscles beside the upper spine', side_low_back='muscle at the side of the low back', glute_max='big buttock muscle', side_glutes='muscles at the side of the hip', deep_rotators='deep buttock muscles', inner_thigh='inner thigh muscles', front_thigh='front thigh muscles', hip_flexors='muscles at the front of the hip', outer_thigh='outer hip muscle and thigh band', hamstrings='muscles at the back of the thigh', calf_big='big calf muscle', calf_deep='deep calf muscle', shin_muscle='shin muscle', side_shin='outer shin muscles', inner_ankle='inner ankle muscle', foot_arch='foot arch muscles', big_toe='big toe muscles')
LOWBACK = ['Longissimus thoracis muscle', 'Iliocostalis lumborum muscle', 'Multifidus lumborum muscle', 'Interspinales lumborum muscles']
group = lambda g: [n for n, m in MU.items() if m['g'] == g and n not in SKIP and n not in QUAD]
G = {g: group(g) for g in GN}; G['low_back'] = LOWBACK; G['mid_back'] = sorted(MID); G['front_thigh'] += sorted(QUAD)
# In outer_thigh a knee cause means the outer front thigh muscle, and a hip cause means the outer hip muscle and its band.
def mus(cid, g):
    if g == 'inner_quad': return ['Vastus medialis muscle']
    if g == 'outer_thigh': return ['Vastus lateralis muscle'] if cid == 'kneecap' else G['outer_thigh']
    if g == 'front_thigh': return ['Rectus femoris muscle', 'Vastus intermedius muscle']
    return G[g]
# What each cause involves. m: the muscles it is about, h: muscles that help, d: muscles that are only fed by the sore nerve, j: the sore joint, x: joints that these muscles just cross.
# k: 1 = the nerve is sore where it leaves the spine, 2 = further along, in the arm or leg. z: which taps this form fits, v: other forms of it, for other taps.
SPINE = {'neck', 'upper_trap', 'levator_scapulae', 'low_back'}; SINEW = {'Iliotibial tract', 'Calcaneal tendon', 'Plantar aponeurosis'} # a nerve drives muscles, not bands and tendons
FORM = {
 'cuff': dict(h=['side_deltoid', 'upper_trap', 'lower_trap', 'serratus_anterior', 'levator_scapulae']), 'frozen': dict(h=['front_deltoid', 'upper_trap', 'levator_scapulae']), # the shoulder blade hangs from these
 'elbow': dict(m=['forearm']), 'handnerve': dict(m=['hand', 'forearm'], j=['wrist'], x=['elbow', 'fingers', 'thumb'], k=2), 'sitbone': dict(m=['hamstrings'], h=['glute_max'], x=['knee']), 'achilles': dict(x=['knee']), 'shinbone': dict(j=[], x=['ankle', 'foot']),
 'kneecap': dict(j=['kneecap', 'knee'], x=[]), 'kneetendon': dict(j=['kneecap', 'knee'], x=[]), 'kneejoint': dict(j=['knee', 'kneecap'], x=[]),
 'hamstring': dict(z='hamstring', m=['hamstrings'], h=['glute_max'], j=[], x=['hip', 'knee'], v=[dict(z='quad', m=['front_thigh', 'quad_sides'], h=['hip_flexors'], j=[], x=['knee', 'hip'], n=['femoral'], r=['L2', 'L3', 'L4']), dict(z='adductors', m=['inner_thigh'], h=[], j=[], x=['hip'], n=['obturator'], r=['L2', 'L3', 'L4'])]),
 'thighnerve': dict(z='hamstring', m=['hamstrings'], j=['low_back'], x=[], n=['sciatic'], r=['L5', 'S1', 'S2'], v=[dict(z='quad-vastus-lateralis', m=[], j=[], x=[], n=['lateral_thigh_skin'], r=['L2', 'L3'], k=2), dict(z='quad-(rectus|vastus-medialis)|adductors', m=['front_thigh'], j=[], x=[], n=['femoral', 'lateral_thigh_skin'], r=['L2', 'L3', 'L4'], k=2)])}
def form(cid, c, f):
    g = c['muscles']; m = f.get('m', g[:2]); h = f.get('h', [x for x in g[2:] if x not in m] if 'm' not in f else []); n = f.get('n', c['nerves']); r = f.get('r', c['roots']); k = f.get('k', 1 if c['nerveRole'] == 'cause' else 0); j = f.get('j', c['joints'][:1]); x = f.get('x', []) + ([] if 'x' in f and 'j' in f else c['joints'][len(j):])
    o = {'m': [], 'h': [], 'd': []}; seen = set(); fed = {y for q in n for y in L['nerves'][q]['muscles']} | {y for q in (r if k == 1 else []) for y in L['roots'][q]['muscles']}
    for w, gs in (('m', m), ('h', h)):
        for q in gs:
            far = k and q not in SPINE
            if far and q not in fed and q != 'quad_sides': continue
            for p in (sorted(QUAD) if q == 'quad_sides' else mus(cid, q)):
                if p in seen or far and p in SINEW: continue
                seen.add(p); o['d' if far else w].append(part(p))
    o.update(j=j, x=[y for y in dict.fromkeys(x) if y not in j], n=n, r=r)
    if k: o['k'] = k
    if 'z' in f: o['z'] = f['z']
    if 'v' in f: o['v'] = [form(cid, c, v) for v in f['v']]
    return {a: b for a, b in o.items() if b or a in 'mjnr'}
C = {cid: {**form(cid, c, FORM.get(cid, {})), 'l': sorted({'sitting' if x == 'desk' else x for x in c['load']})} for cid, c in L['causes'].items()}
assert not set(FORM) - set(C)

# ---- what sits under each tapped spot: parts, helpers next to them, the joint right there, and joints that these muscles only cross
WALL = ['Transversus abdominis muscle', 'Internal abdominal oblique muscle', 'External abdominal oblique muscle']
Zs = {
 'neck:front': (['Sternocleidomastoid muscle', 'Scalenus anterior muscle', 'Scalenus medius muscle'], [], ['neck'], []), 'neck:back': (['Splenius capitis muscle', 'Splenius colli muscle', 'Semispinalis colli muscle', 'Longissimus capitis muscle', 'Levator scapulae'], [], ['neck'], []),
 'trapezius': (['Descending part of trapezius muscle', 'Levator scapulae'], [], ['neck'], ['shoulder_blade']), 'trap-upper': (['Rhomboid minor muscle', 'Levator scapulae', 'Descending part of trapezius muscle'], [], ['upper_back'], ['ribs', 'shoulder_blade']), 'trap-middle': (['Transverse part of trapezius muscle', 'Rhomboid major muscle'], [], ['upper_back'], ['ribs', 'shoulder_blade']), 'trap-lower': (['Ascending part of trapezius muscle', 'Spinalis thoracis muscle', 'Iliocostalis thoracis muscle'], [], ['upper_back'], ['ribs', 'shoulder_blade']),
 'deltoid-anterior': (['Clavicular part of deltoid muscle'], [], ['shoulder'], ['shoulder_blade']), 'deltoid-lateral': (['Acromial part of deltoid muscle', 'Supraspinatus muscle'], [], ['shoulder'], ['shoulder_blade']), 'deltoid-posterior': (['Scapular spinal part of deltoid muscle'], [], ['shoulder'], ['shoulder_blade']), 'back-infraspinatus': (['Infraspinatus muscle', 'Teres minor muscle'], [], ['shoulder_blade'], ['shoulder']), 'back-teres-major': (['Teres major muscle'], [], ['shoulder'], ['shoulder_blade']), 'back-lats': (['Latissimus dorsi muscle'], [], [], ['shoulder', 'low_back']),
 'chest-upper': (['Clavicular head of pectoralis major muscle'], [], ['ribs'], ['shoulder']), 'chest-lower': (['Sternocostal head of pectoralis major muscle', '(Abdominal part of pectoralis major muscle)'], [], ['ribs'], ['shoulder']), 'obliques': (['External abdominal oblique muscle', 'Internal abdominal oblique muscle'], WALL[:1], [], ['ribs']), 'abs': (['Rectus abdominis muscle'], WALL, [], ['ribs']),
 'biceps': (['Long head of biceps brachii', 'Short head of biceps brachii', 'Brachialis muscle'], [], [], ['elbow', 'shoulder']), 'triceps': (['Long head of triceps brachii', 'Lateral head of triceps brachii', 'Medial head of triceps brachii'], [], [], ['elbow', 'shoulder']), 'forearm': (G['forearm'], [], ['elbow'], ['wrist']), 'hands': (G['hand'], [], ['wrist'], ['fingers', 'thumb']),
 'lower-back': (LOWBACK + G['side_low_back'], WALL[:2], ['low_back'], ['pelvis_joint']), 'gluteal-medius': (G['side_glutes'], [], ['hip'], []), 'gluteal-maximus': (['Gluteus maximus muscle', 'Piriformis muscle'], [], [], ['hip', 'pelvis_joint']), 'adductors': (['Adductor longus', 'Adductor brevis', 'Pectineus muscle', 'Gracilis muscle', 'Psoas major'], [], ['hip'], []),
 'quad-rectus-femoris': (['Rectus femoris muscle', 'Vastus intermedius muscle'], [], [], ['knee', 'hip']), 'quad-vastus-lateralis': (['Vastus lateralis muscle', 'Iliotibial tract'], [], [], ['knee']), 'quad-vastus-medialis': (['Vastus medialis muscle'], [], ['knee'], ['kneecap']), 'knees': (['Lateral patellar retinaculum', 'Medial patellar retinaculum'], [], ['knee', 'kneecap'], []),
 'hamstring-biceps-femoris': (['Long head of biceps femoris', 'Short head of biceps femoris'], [], [], ['hip', 'knee']), 'hamstring-semitendinosus': (['Semitendinosus muscle'], [], [], ['hip', 'knee']), 'hamstring-semimembranosus': (['Semimembranosus muscle'], [], [], ['hip', 'knee']),
 'tibialis': (['Tibialis anterior muscle'], [], [], ['ankle']), 'calves': (['Medial head of gastrocnemius', 'Lateral head of gastrocnemius', 'Soleus muscle'], [], [], ['ankle', 'knee']), 'ankles': (['Calcaneal tendon'], [], ['ankle'], ['foot']), 'feet': (['Plantar aponeurosis', 'Flexor digitorum brevis', 'Abductor hallucis'], [], ['foot'], ['ankle', 'toes']), 'foottop': (['Extensor digitorum brevis', 'Extensor hallucis brevis'], [], ['foot'], ['ankle', 'toes']), 'head': ([], [], [], [])}
Z = {z: {a: b for a, b in (('p', [part(n) for n in p]), ('h', [part(n) for n in h]), ('j', j), ('x', x)) if b or a in 'pj'} for z, (p, h, j, x) in Zs.items()}
# The three spots at the back of the thigh are one area for nerves and for felt pain: which third was tapped must not change the answer.
HAM = ['hamstring-biceps-femoris', 'hamstring-semitendinosus', 'hamstring-semimembranosus']
wide = lambda zs: list(dict.fromkeys(y for z in zs for y in (HAM if z in HAM else [z])))
# The foot has two sides: 'feet' is the sole and heel, 'foottop' the top. These nerves reach only the top.
TOP = {'common_fibular', 'L5'}; EDGE = {'sciatic', 'sural'}
foot = lambda k, zs: wide(y for z in zs for y in ([z] if z != 'feet' else ['foottop'] if k in TOP else ['feet', 'foottop'] if k in EDGE else ['feet']))

# ---- joints: plain name, bones to light up, 1 when it lies in the middle of the body
ver = lambda k, a, b: [f'Vertebra {k}{i}' for i in range(a, b + 1)]
J = {'neck': ['neck joints', ['Axis (C2)'] + ver('C', 3, 7), 1], 'upper_back': ['upper back joints', ver('T', 1, 12), 1], 'low_back': ['low back joints', ver('L', 1, 5) + ['Sacrum'], 1], 'pelvis_joint': ['joint between the spine and pelvis', ['Sacrum', 'Hip bone*']], 'ribs': ['rib joints', ['Third rib*', 'Fourth rib*', 'Fifth rib*', 'Sixth rib*', 'Seventh rib*']], 'shoulder': ['shoulder joint', ['Humerus*', 'Scapula*']], 'shoulder_blade': ['shoulder blade', ['Scapula*']], 'collarbone': ['collarbone', ['Clavicle*']], 'elbow': ['elbow joint', ['Humerus*', 'Radius*', 'Ulna*']], 'forearm_turn': ['forearm turning joint', ['Radius*', 'Ulna*']], 'wrist': ['wrist', ['Radius*', 'Scaphoid bone*', 'Lunate bone*', 'Capitate bone*']], 'fingers': ['finger joints', ['Third metacarpal bone*', 'Proximal phalanx of third finger of hand*']], 'thumb': ['thumb joint', ['First metacarpal bone*', 'Trapezium bone*']], 'hip': ['hip joint', ['Hip bone*', 'Femur*']], 'knee': ['knee joint', ['Femur*', 'Tibia*', 'Medial meniscus*', 'Lateral meniscus*']], 'kneecap': ['kneecap joint', ['Patella*', 'Femur*']], 'ankle': ['ankle joint', ['Talus*', 'Tibia*', 'Fibula*']], 'foot': ['foot joints', ['Calcaneus*', 'Navicular bone*', 'Cuboid bone*']], 'toes': ['toe joints', ['First metatarsal bone*', 'Proximal phalanx of first finger of foot*']]}
JSAY = {'ribs': 'Both sit on the same ribs, which run from your spine round to your chest.', 'shoulder_blade': 'Muscles at both spots hold or move the same shoulder blade.'} # said when both use it, where the usual sentence would sound odd
for x in J.values(): [real(n) for n in x[1]]
assert not {j for o in [*C.values(), *(v for c in C.values() for v in c.get('v', [])), *Z.values()] for j in o['j'] + o.get('x', [])} - set(J)

# ---- nerves, with their pieces in the 3D model and the bigger nerve each one branches from
N3 = {'inferior_gluteal': ['Gluteus maximus muscle*'], 'occipital': ['Occipitalis muscle*'], # these two have no piece of their own in the 3D model, so the muscle at the end of them lights up
 'axillary': ['Axillary nerve*'], 'suprascapular': ['Suprascapular nerve*'], 'long_thoracic': ['Long thoracic nerve*'], 'musculocutaneous': ['Musculocutaneous nerve*', 'Lateral antebrachial cutaneous nerve*'], 'radial': ['Radial nerve*', 'Deep branch of radial nerve*', 'Superficial branch of radial nerve*'], 'median': ['Median nerve*', 'Anterior interosseous nerve of forearm*'], 'ulnar': ['Ulnar nerve*', 'Deep branch of ulnar nerve*'], 'femoral': ['Femoral nerve*', 'Anterior cutaneous branches of femoral nerve*'], 'obturator': ['Obturator nerve*', 'Anterior branch of obturator nerve*', 'Posterior branch of obturator nerve*'], 'superior_gluteal': ['Superior gluteal nerve*'], 'sciatic': ['Sciatic nerve*'], 'tibial': ['Tibial nerve*'], 'common_fibular': ['Common fibular nerve*', 'Superficial fibular nerve*', 'Deep fibular nerve*'], 'lateral_thigh_skin': ['Lateral femoral cutaneous nerve*'], 'saphenous': ['Saphenous nerve*', 'Infrapatellar branch of saphenous nerve*'], 'sural': ['Sural nerve*'], 'plantar': ['Medial plantar nerve*', 'Lateral plantar nerve*']}
UP = {'tibial': 'sciatic', 'common_fibular': 'sciatic', 'plantar': 'tibial', 'sural': 'tibial', 'saphenous': 'femoral'}
drives = lambda v: sorted({'front_thigh' if g == 'inner_quad' else g for g in v['muscles']}) # the muscle groups that a nerve or root drives
N = {k: {'n': v['n'], 'path': v['path'], 's': foot(k, v['skin']), 'm': drives(v), 'p': [real(x) for x in N3.get(k, [])], 'src': src(v['src']), **({'up': UP[k]} if k in UP else {})} for k, v in L['nerves'].items()}

# ---- roots: where they are felt (skin, deep) and the bones they leave between
def bones(r):
    k, i = r[0], int(r[1:])
    if k == 'S': return ['Sacrum']
    if k == 'C': return ['Axis (C2)' if i == 3 else f'Vertebra C{i-1}', 'Vertebra T1' if i == 8 else f'Vertebra C{i}']
    nxt = {'T12': 'Vertebra L1', 'L5': 'Sacrum'}.get(r, f'Vertebra {k}{i+1}'); return [f'Vertebra {k}{i}', nxt]
CHESTLEVELS = ('C5', 'C6', 'C7', 'C8', 'T1') # the two nerves of the chest muscle come from these. The list of roots leaves them out, and without them the chest and the shoulder would look as if they had different levels.
R = {k: {'s': foot(k, v['skin']), 'd': [z for z in foot(k, v['deep']) if z not in foot(k, v['skin'])], 'm': sorted({*drives(v), *(['chest'] if k in CHESTLEVELS else [])}), 'p': [real(x) for x in bones(k)], 'src': src(v['src'])} for k, v in L['roots'].items()}

# ---- pain felt somewhere else. Rows marked check are only ever used to say "get this checked".
FITS = {'Deep buttock muscles near the sciatic nerve': ['hipnerve'], 'Hip joint': ['hipjoint'], 'Hip joint felt at the knee': ['hipjoint'], 'Space under the roof of the shoulder (cuff tendons)': ['cuff'], 'Main shoulder joint when it is worn': ['frozen'], 'Side of the hip tendons': ['glutetendon'], 'Neck discs, C3 to C7': ['necknerve', 'neckarm'], 'Upper low back discs, L1 to L3': ['sciatica', 'canal'], 'Low back discs in general': ['sciatica', 'canal']} # a row like this needs one of these causes in the running
# Rows about one level of the spine need a tap at that level. The other rows are said again with the name of the part, because "this joint" means nothing when it is read on its own.
AT = {'Upper back joints, T1 to T3': 'trap-(upper|middle)', 'Joint at the bottom of the upper back, T11 to T12': 'trap-lower'}
THIGH = ['quad-rectus-femoris', 'quad-vastus-lateralis', 'quad-vastus-medialis', *HAM]; TO = {'Low back joints (facets)': THIGH, 'Hip joint': THIGH} # both sentences say "thigh", not which part of it
RESAY = {
 'Neck joint, level C2 to C3': 'A sore joint near the top of the neck is often felt high on the neck and up the back of the head.', 'Neck joint, level C3 to C4': 'Sore joints in the upper half of the neck are mostly felt right there, on the back of the neck.', 'Neck joint, level C4 to C5': 'A sore joint in the middle of the neck can be felt on top of the shoulder, not just in the neck.', 'Neck joint, level C5 to C6': 'A sore joint in the lower neck can be felt on top of the shoulder and just above the shoulder blade.', 'Neck joint, level C6 to C7': 'A sore joint low in the neck is often felt at the top inner corner of the shoulder blade.',
 'Joint where the neck meets the upper back, C7 to T1': 'A sore joint where the neck meets the upper back can be felt between the shoulder blades and above the blade.', 'Middle of the back joints, T3 to T11': 'Sore joints in the middle of the back overlap so much that the sore spot does not tell you which one it is.', 'Joint at the bottom of the upper back, T11 to T12': 'A sore joint at the bottom of the upper back can be felt lower down, along the top of the pelvis at the back.',
 'Joints where the ribs meet the spine': 'Sore joints where the ribs meet the spine mostly hurt right there, and only the upper ones spread a little up or down.', 'Joint between the spine and pelvis (sacroiliac)': 'A sore joint between the spine and the pelvis is nearly always felt in the buttock and often in the low back. About half of people also feel it down the leg.', 'Joint at the outer end of the collarbone': 'A sore joint at the outer end of the collarbone can be felt on top of the shoulder and up the side of the neck.',
 'Top of the shoulder muscle': 'When the muscle on top of the shoulder was made sore in a lab, people felt it up the side and back of the neck.', 'Neck-to-shoulder-blade muscle': 'Pressing tender spots in the neck-to-shoulder-blade muscle can bring on a familiar neck ache, but the exact map comes mostly from trigger point charts.', 'Side of the neck muscles (scalenes)': 'Charts say the muscles at the side of the neck can be felt in the chest, by the shoulder blade and down the arm. The proof is mostly case reports. Get any new chest pain checked for heart trouble first.',
 'Shoulder blade turn-out muscle': 'When the turn-out muscle on the shoulder blade was made sore in a lab, most people felt it in the upper arm.', 'Deep low back muscle': 'When a deep low back muscle was made sore in a lab, 13 of 15 people felt it in the thigh.', 'Side of the low back muscle': 'Charts say the muscle at the side of the low back can be felt in the buttock, side of the hip and groin. It has not been tested well.',
 'Front hip muscles': 'Charts say the muscles at the front of the hip can be felt up beside the spine and in the front of the thigh. It has not been tested well.', 'Small deep muscle at the side of the hip (gluteus minimus)': 'Charts say a small deep muscle at the side of the hip can be felt down the outer leg as far as the ankle. It has not been tested well.', 'Inner thigh muscles': 'Charts say the inner thigh muscles can be felt down to the inner knee. In a lab test the pain stayed close to the groin.',
 'Back of the thigh muscles': 'Charts say the muscles at the back of the thigh can be felt at the sitting bone and behind the knee into the calf. It has not been tested well.', 'Teardrop muscle above the knee': 'Tender spots in the muscle just above the knee are common in people with front of knee pain. Nobody knows if they cause it or come from it.', 'Outer thigh muscle': 'Pressing tender spots in the outer thigh muscle can bring on a familiar knee ache in some people. That does not prove it is the cause.',
 'Deep calf muscle': 'In one small trial, heel pain eased more when tender calf spots were treated too. The proof that the deep calf muscle sends pain to the heel is thin.', 'Space under the roof of the shoulder (cuff tendons)': 'Sore cuff tendons are usually felt on the front and outside of the upper arm. Sometimes it goes down to the hand, but not into the neck.', 'Side of the hip tendons': 'Sore tendons at the side of the hip can be felt in the buttock and down the outer thigh. That can look like a back nerve problem.', 'Deep buttock muscles near the sciatic nerve': 'A tight or sore deep buttock may bother the sciatic nerve and be felt down the leg. Experts still argue over how common this is.',
 'Shin muscle': 'When the shin muscle was made sore in a lab, people felt it at the front of the ankle.'}
ARM = next(p for p in L['pairs'] if 'all the way down the arm' in p['say'])
RR = [r for r in L['refer'] if not r.get('check')]; names = {r['from']['n'] for r in RR}; assert len(names) == len(RR) and not (set(FITS) | set(AT) | set(TO) | set(RESAY)) - names
RF = [{'k': r['from']['kind'], 'id': r['from']['id'], 'n': r['from']['n'], 'to': wide(r['to'] + TO.get(r['from']['n'], [])), 'ev': r['ev'], 'say': RESAY.get(r['from']['n'], r['say']), 'src': src(r['src']), **({'c': FITS[r['from']['n']]} if r['from']['n'] in FITS else {}), **({'at': AT[r['from']['n']]} if r['from']['n'] in AT else {})} for r in RR]
RF.append({'k': 'joint', 'id': 'neck', 'n': 'Neck, felt in the hand', 'to': ['hands', 'forearm'], 'ev': 'weak', 'say': 'Tingling in the hand can also start in the neck, not only at the wrist or elbow.', 'src': src(ARM['src']), 'zc': ['handnerve']}) # zc: the other spot needs one of these causes
import re; dangling = [r['say'] for r in RF if re.search(r'\b(this|these) (small )?(joint|muscle)s?\b(?! sends)|spots here', r['say'], re.I)]; assert not dangling, dangling
# Get this checked. v: 3 and up = something in the row can be an emergency, 2 = soon, 1 = get it looked at. The worst one is always said first.
# In a row of 3 and up the first sentence is the emergency one. The engine puts that sentence in front of its answer.
# A third value says how many sentences go in front, when one is not enough. The rows without a source are from the app's own safety list. {} = the spots it is about.
# ALT: the same warning in other words, for when weakness is part of it. Tingling, numbness and weakness count as one group, side by side.
CHECK = {
 'stroke': (8, 'Sudden numbness or weakness in the arm and leg on one side can be a stroke: call for help right away. Do that even if it has gone away again.'),
 'heart': (7, 'Chest pressure, or chest, arm or neck pain that comes on with effort, can be your heart: get emergency care now. Heart pain can also be felt in the arms, shoulders, neck, jaw, upper belly or back.'),
 'lung_clot': (6, 'Chest pain with short breath or fainting can be a blood clot in the lung: call for help right away. Now and then it is also felt in the shoulder or back.'),
 'leg_clot': (6, 'A newly sore or swollen leg with chest pain or short breath can be a blood clot: call for help right away. A newly sore or swollen calf or thigh on its own needs a check the same day.'),
 'aorta_tear': (5, 'Sudden, severe pain in the chest or back is an emergency: call for help right away.'),
 'aorta_bulge': (5, 'New, strong back, side or belly pain can be a burst blood vessel: get emergency care now. This matters most if you feel faint, are over 65 or have ever smoked.'),
 'both_legs': (4, 'Tingling in both legs needs emergency care now if you go numb between the legs, lose strength, or have new bladder or bowel trouble. Without those signs, still have it checked soon.'),
 'hands_feet': (4, 'Tingling in both hands and both feet needs a check soon. Go today if your hands get clumsy or your walking gets unsteady. Get emergency care now if you go numb between the legs, lose strength, or have new bladder or bowel trouble.', 3),
 'weak_legs': (4.5, 'New weakness in both legs next to a sore back or neck needs emergency care now. The same goes for numbness between the legs and for new bladder or bowel trouble.', 2),
 'cancer': (2.9, 'You told me about cancer. Have new pain in {} looked at before you compare or test anything.', 2),
 'both_arms': (2, 'Tingling or numbness in both arms or hands needs a check, because it does not always start at the wrists. Go today if your hands get clumsy or your walking gets unsteady.', 2),
 'pancreas': (2, 'Pain from the pancreas is felt in the upper belly and goes through to the back. Strong pain like this needs care now.'),
 'kidney': (2, 'Kidney stone pain starts at the side of the back and moves toward the groin. Get checked soon, and go right away if you have a fever.'),
 'diaphragm': (2, 'Trouble near the breathing muscle can be felt at the tip of the shoulder, so have pain there checked if you cannot explain it. Get care now if you also have belly pain, short breath or had a hard fall.'),
 'gallbladder': (1, 'Gallstone pain in the upper right belly is often felt at the right shoulder blade too, so have it checked. Go right away if you have a fever or yellow skin.'),
 'bowel': (1, 'Bowel pain can be felt all over the belly and may come with back pain, so see a doctor about it. Go sooner if your bowel habits change, you see blood or you lose weight.'),
 'womb': (1, 'If you have a womb: womb and period pain can spread to the low back and upper legs, so have it checked. Go sooner if it is new, strong or getting worse.')}
ALT = {
 'both_legs': ('Tingling or numbness in one leg and weakness in the other can come from the low back, so have it checked today. Get emergency care now if it came on fast, if you go numb between the legs, or if you have new bladder or bowel trouble.', 2),
 'weak_legs': ('New weakness in one leg, with tingling or numbness in the other and a sore back or neck, needs emergency care now. The same goes for numbness between the legs and for new bladder or bowel trouble.', 2),
 'hands_feet': ('Tingling, numbness or weakness in both arms and both legs needs a check today. Get emergency care now if you lose more strength, go numb between the legs, or have new bladder or bowel trouble.', 2),
 'both_arms': ('Weak or tingling arms or hands on both sides need a check soon, because the cause can be in the neck. Go today if it came on fast, if your hands get clumsy or if your walking gets unsteady.', 2)}
XR = {r['from']['id']: r for r in L['refer'] if r.get('check')}; assert set(CHECK) - set(XR) == {'both_legs', 'both_arms', 'hands_feet', 'weak_legs', 'stroke', 'cancer'}
CK = [{'id': k, 'v': v, 'to': wide(XR[k]['to'] + (THIGH if k == 'leg_clot' else [])) if k in XR else [], 'say': say or XR[k]['say'], 'src': src(XR[k]['src']) if k in XR else None, **({'f': f[0]} if f else {}), **({'alt': {'say': ALT[k][0], 'f': ALT[k][1]}} if k in ALT else {})} for k, (v, say, *f) in CHECK.items()]

# ---- fascia lines. ev is about the tissue being joined, not about pain. Cross lines reach the other side of the body.
# z: next-door links that the reviews really found, as pairs of tapped spots, with 1 when the link crosses to the other side. The side and spiral lines have none: the review does not say here which of their links it found.
HAMS = ['hamstring-biceps-femoris', 'hamstring-semitendinosus', 'hamstring-semimembranosus']
LINK = {'back': [[['feet'], ['calves', 'ankles'], 0], [['calves', 'ankles'], HAMS, 0], [HAMS, ['lower-back'], 0]], 'arm_front': [[['chest-upper', 'chest-lower'], ['biceps'], 0], [['biceps'], ['forearm'], 0]], 'arm_back': [[['back-infraspinatus', 'back-lats'], ['triceps'], 0], [['triceps'], ['forearm'], 0]], 'back_cross': [[['back-lats'], ['gluteal-maximus'], 1], [['gluteal-maximus'], ['quad-vastus-lateralis'], 0]], 'front_cross': [[['chest-lower'], ['abs'], 0], [['abs'], ['adductors'], 1]]}
LI = [{'id': l['id'], 'n': l['n'], 'ev': l['ev'], 'p': [part(n) for n in l['parts']], **({'z': LINK[l['id']]} if l['id'] in LINK else {}), 'src': src(l['src'])} for l in F['lines']]; assert not set(LINK) - {l['id'] for l in LI if l['ev'] in ('strong', 'moderate')}

# ---- study pairs. Each row: words from its sentence, what kind of finding it is, and when it fits this person.
#  k: felt = one can be felt in the other; with = they often come together or ease together
#  risk, train = true, but it does not show that two pains are linked, or it is about exercise. These stay out of the app.
#  az, bz: the row is only about these spots. ac, bc: it fits only if one of these causes is in the running. age: only for people of that age.
#  tie: what the study found, in words that fit after "may be linked:". It is never more than the study says.
PX = {
 'badly worn hip replaced': dict(k='with', ac=['hipjoint'], age='older', tie='in studies, back pain often eased after a badly worn hip was replaced'), 'a bit less hip turn': dict(k='with', tie='people with back pain tend to have a bit less hip turn'), 'Side-of-hip pain and low back': dict(k='with', az='gluteal', ac=['glutetendon'], tie='side-of-hip pain and low back pain often show up together'), 'weaker side-of-hip muscle': dict(k='risk'),
 'felt in the front or outside of the thigh': dict(k='felt', bz='quad', bc=['thighnerve', 'sciatica']), 'felt in the calf, shin or foot': dict(k='felt', ac=['sciatica', 'canal'], bc=['sciatica']), 'often felt in the buttock, side of the hip or groin': dict(k='felt', bc=['hipnerve', 'plainback', 'sciatica']), 'over 5 years': dict(k='risk'),
 'can be felt at the knee': dict(k='felt', ac=['hipjoint'], bc=['hipjoint']), 'worn knee on the same side': dict(k='with', ac=['glutetendon'], bc=['kneejoint'], tie='a worn knee is more common on the same side as side-of-hip pain'), 'more often on the other side': dict(k='with', ac=['hipjoint'], bc=['kneejoint'], age='older', tie='when one hip or knee wears out, the next one to go is more often on the other side'), 'eased kneecap pain more': dict(k='train', bc=['kneecap']), 'weak hips cause kneecap': dict(k='myth'),
 'weaker front thigh muscles': dict(k='risk', az='quad'), 'risk of a hamstring strain': dict(k='risk', bz='hamstring', fact='ligament'), 'the other one replaced': dict(k='with', ac=['kneejoint'], bc=['kneejoint'], age='older', tie='after one worn knee is replaced, the other one often follows'), 'less hamstring stretch': dict(k='risk', az='hamstring'),
 'often have tight hamstrings and calves': dict(k='with', az='hamstring', bz='feet', bc=['heel'], tie='people with heel pain often have tight muscles at the back of the leg'), 'About 7 in 10 people with heel pain': dict(k='with', az='feet', ac=['heel'], tie='people with heel pain have back pain more often than others'), 'ankle keeps rolling': dict(k='with', az='ankles', ac=['ankle'], tie='people whose ankle keeps rolling often test weaker in the hip and thigh'), 'arches that dropped': dict(k='risk', az='feet|ankles', bc=['kneecap']), 'Feet that roll in': dict(k='risk', az='feet'), 'one short leg': dict(k='myth'),
 'around the shoulder blade first': dict(k='felt', ac=['necknerve'], bc=['neckarm', 'necknerve']), 'all the way down the arm': dict(k='felt', ac=['necknerve'], bc=['necknerve', 'handnerve']), 'tennis elbow had stiff': dict(k='with', bz='forearm', bc=['elbow'], tie='about 1 in 3 people with tennis elbow had a stiff or sore neck too'), 'Carpal tunnel is common': dict(k='with', ac=['necknerve'], bz='hands|forearm', bc=['handnerve'], tie='a pinched nerve at the wrist is common in people with a neck nerve problem'), 'felt as chest pain': dict(k='felt', ac=['necknerve']), 'narrow spot in the neck': dict(k='myth'),
 'treatment of the upper back eased neck': dict(k='train'), 'Adding shoulder blade exercises': dict(k='train'), 'blame slouching': dict(k='risk'), 'work on the upper back helped shoulder': dict(k='train'), 'rounded upper back': dict(k='myth'), 'shoulder blade moves unevenly': dict(k='risk'), 'tight chest muscle': dict(k='myth'),
 'Tendon tears are often in both': dict(k='with', ac=['cuff'], bc=['cuff'], tie='tendon tears are often in both shoulders'), 'with a frozen shoulder, 1 in 5': dict(k='with', ac=['frozen'], bc=['frozen'], tie='in one study, 1 in 5 people with a frozen shoulder had it in both'), 'carpal tunnel trouble is in both hands': dict(k='with', az='hands', bz='hands', ac=['handnerve'], bc=['handnerve'], tie='carpal tunnel trouble is often in both hands'), 'more likely to have shoulder tendon trouble': dict(k='with', ac=['cuff'], bz='forearm', bc=['elbow'], tie='people with tennis elbow have shoulder tendon trouble more often'), 'When one elbow was sore': dict(k='with', az='forearm', bz='forearm', tie='when one elbow was sore, the other arm was a bit more sensitive too'), 'Achilles trouble more often': dict(k='with', ac=['cuff'], bz='calves|ankles', bc=['achilles'], tie='people with shoulder tendon trouble have Achilles trouble more often'), 'Neck and back pain often come together': dict(k='with', tie='neck and back pain often come together'),
 'bladder leaks': dict(k='risk'), 'weak core': dict(k='train'), 'long-lasting groin pain': dict(k='with', bz='adductors', bc=['groin'], tie='in athletes, a sore lower belly and a sore inner thigh often came together'), 'how you sit, stand or bend': None}
# Things to try with a study. Only the ones that ask a person to notice something stay in, because one that adds work or movement would spoil the main test and may reach someone who has to wait.
LOOK = {'felt in the front or outside of the thigh': 'For one week, note what your thigh does when you stand a long time, sit, or bend forward. If only back positions change it, the back may be the source.',
 'felt in the calf, shin or foot': 'For one week, note whether sitting, bending or coughing changes the feeling in your leg. New weakness, numbness between the legs or trouble with your bladder or bowels needs emergency care.',
 'often felt in the buttock, side of the hip or groin': 'For one week, note whether the hip pain changes when your back rests in another way, such as leaning forward or lying with knees up.',
 'can be felt at the knee': 'For one week, note whether the knee hurts more on days when the hip feels stiff. A child or teen with a limp needs a check right away.',
 'more often on the other side': 'For two weeks, note on which days you limp and how both joints feel that night.', 'the other one replaced': 'For two weeks, note which leg you push up with from a chair and on stairs.',
 'About 7 in 10 people with heel pain': 'For two weeks, note your first steps in the morning and your back in the evening, both out of 10.', 'around the shoulder blade first': 'For one week, note whether your shoulder changes when you turn your head or look up during the day. If it does, and lifting the arm does not change it, the neck may be the source.',
 'all the way down the arm': 'For one week, note whether the arm changes when you turn or tip your head during the day. Get checked soon if the arm or hand gets weak.', 'Tendon tears are often in both': 'For two weeks, note how often you switch jobs to the good arm.', 'Neck and back pain often come together': 'For two weeks, note sleep, stress, neck and back each day. See whether both flare after bad nights or hard days.'}; assert not set(LOOK) - set(PX)
assert all(t.split(', ')[1].startswith('note ') for t in LOOK.values())
SAYFIX = {'hints at whole-body causes like diabetes, not one spot feeding the other': 'hints at something body-wide, like diabetes, and not at one spot feeding the other', 'causes their back pain, but on average leg length': 'causes their back pain. On average, leg length', 'causes shoulder tendon tears, but in one study the two': 'causes shoulder tendon tears. In one study the two', 'all the way down the arm, and often not in the exact strip shown on nerve charts': 'all the way down the arm, and often not where nerve charts show it'}
def fix(s):
    for a, b in SAYFIX.items(): s = s.replace(a, b)
    return s
K = []; used = set()
for p in L['pairs']:
    hit = [k for k in PX if k in p['say']]; assert len(hit) == 1, (hit, p['say']); used.add(hit[0]); x = PX[hit[0]]
    if x is None: continue # one spot on its own, not a pair
    if x['k'] in ('risk', 'train'): continue
    assert (x['k'] == 'myth') == (p['ev'] == 'none') and (x['k'] == 'with') == ('tie' in x), p['say']; assert all(b in fix(p['say']) for a, b in SAYFIX.items() if a in p['say'])
    K.append({'a': p['a'], 'b': p['b'], 'ev': p['ev'], 'dir': p['dir'], 'say': fix(p['say']), 'test': LOOK.get(hit[0]), 'src': src(p['src']), **({'same': 1} if p['same'] else {}), **({'opp': 1} if p['opposite'] else {}), **x})
assert used == set(PX), set(PX) - used; assert all(any(b in k['say'] for k in K) for b in SAYFIX.values())
long = [q for r in RF + CK + K for t in (r['say'], r.get('test') or '', r.get('tie') or '') for q in re.split(r'(?<=[.:?!])\s+', t) if len(q.split()) > 25]; assert not long, long

# ---- exercises that really load a muscle (not stretches, gentle holds or balance): their main parts
HARD = ['band_row', 'band_turnout', 'light_raise', 'push_up_incline', 'overhead_press', 'bird_dog', 'glute_bridge', 'hip_hinge', 'sit_to_stand', 'wall_sit', 'split_squat', 'step_up', 'calf_raise', 'heel_hold', 'wrist_lower']
MO = {k: [part(n) for n in MV[k]['main']] for k in HARD}; assert all(MV[k]['act'] == 'work' for k in HARD)

W = {'note': L['about']['note'], 'ev': L['about']['ev'], 'src': SRC, 'P': P, 'G': GN, 'C': C, 'Z': Z, 'J': {k: {'n': v[0], 'p': v[1], **({'mid': 1} if len(v) > 2 else {}), **({'say': JSAY[k]} if k in JSAY else {})} for k, v in J.items()}, 'N': N, 'R': R, 'F': RF, 'X': CK, 'L': LI, 'K': K, 'M': MO}
s = json.dumps(W, ensure_ascii=False, separators=(',', ':')); assert not any(c in s for c in '\u2014\u2013'), 'long dash'
open(OUT, 'w').write('// Data for web.js: what sits where in the body, what is linked, and the studies behind it. Built by mkweb.py. Do not edit by hand.\nwindow.WEBDATA=' + s + ';\n'); print(len(s), 'bytes,', len(P), 'parts,', len(SRC), 'sources,', len(K), 'pairs'); print({k: len(json.dumps(v)) for k, v in W.items()})
