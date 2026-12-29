// How the app decides, and how it shows it. Plain rules, no AI in here.
// 1. facts: every line the decision may use, in the person's own words
// 2. weigh: adds up what speaks for and against each kind of treatment, and keeps the reasons
// 3. tries: what the person already tried, whether it was a fair try, and what that changes
// 4. ask: the next question is the one whose answer would change the plan the most
// 5. pick: which exercises, and why not the others
// STATUS: DRAFT, like knowledge.js. Not yet checked by a licensed physiotherapist.
(root => {
const K = root.KNOW, { FIT, STUDY } = root.PROOF;
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);

// ---------- the kinds of treatment ----------
const WAYS = {
  load: { n: 'Strength work', low: 'strength work', what: 'Exercises that get a little harder every week or two.' },
  hold: { n: 'Push and hold', low: 'push and hold', what: 'You push against something that does not move, so the joint stays still.' },
  move: { n: 'Easy movement', low: 'easy movement', what: 'Light, repeated movement with no weight. Walking counts.' },
  stretch: { n: 'Stretching', low: 'stretching', what: 'Holding the end of a movement for 30 seconds or so.' },
  press: { n: 'Deep tissue work', low: 'deep tissue work', what: 'Steady pressure with a ball, a roller, a massage gun or your thumbs.' },
  hands: { n: 'Hands-on care', low: 'hands-on care', what: 'Massage, joint work or an adjustment, done by a professional.' },
  ease: { n: 'Cutting back', low: 'cutting back', what: 'Doing less of what sets it off for a while, not resting completely.' },
  support: { n: 'Tape, brace or lift', low: 'tape or a brace', what: 'Something you wear that takes a bit of the load.' },
};
const ORDER = Object.keys(WAYS), ACTIVE = ['load', 'hold', 'move', 'stretch'];
const ROLES = { main: 'Main job', helps: 'Helps', maybe: 'Up to you', later: 'Later', none: 'Not yet', skip: 'Skip for now' };
const RANK = { main: 4, helps: 3, maybe: 2, later: 1, none: 1, skip: 0 };
const GRADES = { A: 'Good studies agree', B: 'Some studies back this', C: 'The studies are thin', D: 'Common teaching, little proof' };

// ---------- 1. facts ----------
const Q = (c, k) => K.QUESTIONS.find(q => q.k === k);
const optsOf = (q, c) => (typeof q.o === 'function' ? q.o(c.region, c) : q.o) || [];
// How an answer reads back in a sentence.
const BACK = { 'past.bone': 'you had a stress fracture there before', 'onbone.bone': 'the sore spot is on hard bone', 'onbone.soft': 'the sore spot is on soft muscle or tendon', 'onbone.unsure': 'you can’t tell if the sore spot is on bone', 'step.yes': 'you feel it deep in the groin when you walk or run', 'step.no': 'it is more in the muscle than deep in the groin', 'step.unsure': 'you aren’t sure if it is deep in the groin', 'settle.fast': 'it settles within minutes', 'settle.hours': 'it takes hours to settle', 'settle.next': 'it is still sore the next morning', 'rest.no': 'it is quiet at rest and at night', 'rest.some': 'it sometimes bothers you at rest or at night', 'rest.most': 'it bothers you most nights', 'since.new': 'it started less than 2 weeks ago', 'since.weeks': 'it has been there a few weeks', 'since.long': 'it has been there more than 3 months', 'onset.load': 'it came on after you did more than usual', 'onset.gradual': 'it came on slowly', 'onset.sudden': 'it came on all at once', 'morning.fine': 'mornings are fine', 'morning.short': 'it is stiff in the morning, then loosens', 'morning.longam': 'it stays stiff for an hour or more in the morning', 'helped.free': 'it goes further when your good hand helps', 'helped.full': 'it lifts all the way by itself', 'helped.stuck': 'it stops at the same place even with help', 'short.same': 'both sides move the same distance', 'short.less': 'the sore side stops sooner', 'pressed.easier': 'it moved easier after you pressed it', 'pressed.same': 'pressing it changed nothing', 'pressed.sorer': 'it got sorer after you pressed it', 'eased.sit': 'sitting or bending forward eases it', 'eased.up': 'standing or walking eases it', 'eased.lie': 'lying down eases it', 'eased.move': 'changing position eases it', 'eased.none': 'nothing much eases it', 'puffy.no': 'there is no swelling or catching', 'puffy.puffy': 'it gets puffy', 'puffy.lock': 'it catches or locks', 'where.finger': 'you can point to one spot', 'where.area': 'it is spread over a wider area', 'where.tingle': 'you feel tingling or numbness', 'where.far': 'the pain travels down the limb', 'where.sole': 'it is under the heel', 'where.heelback': 'it is low at the back of the heel', 'where.shin': 'it is along the shin bone', 'where.sitbone': 'it is right on the bone you sit on', 'where.below': 'it is just below the kneecap', 'where.outer': 'it is on the outer side of the knee', 'worse.none': 'nothing you can name sets it off', 'worse.all': 'every direction sets it off', 'which.neck': 'moving your neck sets it off', 'which.still': 'sitting still for long sets it off', 'which.arm': 'moving your arm sets it off' };
const yours = t => t.replace(/\bmy\b/g, 'your').replace(/\bi\b/g, 'you');
// Turns a clue id such as "worse.overhead" back into what the person tapped or typed.
const ITFEELS = { aches: 'it aches', 'sore spot or knot': 'there is a sore spot or knot', 'tingling or numb': 'it tingles or feels numb', 'clicks or catches': 'it clicks or catches' };
function told(c, rec, id) {
  const [k, v] = id.split(/\.(.*)/);
  if (k === 'try') { const t = (rec.tries || []).find(t => t.id === v); return { id, k, lead: 'You tried:', t: t ? tryLine(t) : '', edit: t && { try: t.id } }; }
  if (k === 'felt') return { id, k, lead: 'In your sessions', t: v };
  if (k === 'hand') { const g = K.handSigns(c, rec).find(g => g.k === v); return { id, k, lead: 'You found', t: g ? `${g.x.name.toLowerCase()}: ${g.x.t.replace(/\bI\b/g, 'you').replace(/\bmy\b/gi, 'your').toLowerCase()}` : '' }; }
  if (k === 'pain') return { id, k, lead: 'You said', t: `it is ${c.scores.at(-1)?.pain} out of 10 at its worst`, edit: { k: 'pain' } };
  if (k === 'feel') return { id, k, lead: 'You said', t: ITFEELS[v] || `it feels ${v}`, edit: { k: 'feel' } };
  if (k === 'z') return { id, k, lead: c.zones?.length ? 'You tapped' : 'You named', t: 'that spot' };
  if (k === 't') { const [tid] = v.split('.'), t = rec.tests.filter(t => t.cid === c.id && t.id === tid).at(-1); return { id, k, lead: K.TESTS[tid].name, t: yours(t?.text || '') }; }
  if (k === 'short' && /^less/.test(v)) return { id, k, lead: 'You checked', t: K.shortSay(c), edit: { k } };
  const q = Q(c, k), o = q && optsOf(q, c).find(o => o.v === v);
  return { id, k, lead: q?.did ? 'You checked' : k === 'where' && c.spot && ![].concat(c.a?.where || []).includes(v) ? (c.zones?.length ? 'You tapped' : 'You named') : 'You said', t: BACK[id] || (o ? (k === 'worse' ? v === 'none' ? 'nothing you can name sets it off' : `it is set off by ${yours(o.t.toLowerCase())}` : yours(o.t.toLowerCase())) : v), edit: { k } };
}

// ---------- 2. what each answer does ----------
// on: returns the clue ids that switch the rule on, or nothing. until: the change that would switch it off again.
const any = (...ids) => x => { const h = ids.filter(i => x.has.has(i)); return h.length && h; };
const all = (...ids) => x => ids.every(i => x.has.has(i)) && ids;
const touchy = x => [x.c.scores.at(-1)?.pain >= 7 && 'pain.now', x.has.has('settle.next') && 'settle.next', x.has.has('settle.hours') && 'settle.hours', x.has.has('rest.most') && 'rest.most', x.has.has('rest.some') && 'rest.some'].filter(Boolean);
// The conclusion each rule draws, for the short version on top of the card.
const SO = { bonehip: 'That can be a stress fracture in the hip. It gets checked before anything else.', bone: 'That can be a stress fracture. It gets checked before anything else.', touchy: 'It flares easily, so I start with the gentlest kind of work.', steady: 'It settles fast, so it can take real work.', quiet: 'It is quiet at rest, so it can take some real work.', nextday: 'That is a bit more than it can handle, so I start light.', jump: 'It got more than it was ready for. Ease off a little, then build it up.', fresh: 'It may be a fresh strain. No pulling or hard pressing on it for now.', long: 'Waiting has had its chance. Old problems need building up.', tight: 'Tight is a feeling. It doesn’t tell me the muscle is short.', notshort: 'Nothing is short, so stretching has little to fix.', short: 'There is movement to win back, so stretching earns a place.', stuck: 'The joint itself is stiff, so moving it comes before strength.', free: 'The joint isn’t fully stuck. What is missing is strength or comfort.', weak: 'Only strength work changes that.', knot: 'Steady pressure often calms a sore spot for a while.', pressyes: 'Pressing opens a short window. Use it right before your exercises.', pressno: 'Pressing isn’t worth your time here.', pressbad: 'No deep tissue work on that spot.', nerve: 'That can come from a nerve. Gentle work only for now: no long stretches, no hard pressing, no weights.', checked: 'A nerve may be involved, but it has been checked. Strength work can come in slowly.', still: 'Staying in one position is part of it, so move often.', morning: 'It likes to be moved.', hotstiff: 'Gentle movement only. Forcing a joint like this can slow it down.', newneck: 'New neck and back pain mostly settles in weeks. Keep moving.' };
// Both questions about how it reacts were skipped: the careful start stays, but nobody said that it flares.
const dunno = c => c.a?.settle === 'skip' && c.a?.rest === 'skip';
function calm(c) {
  const d = { ...c, a: { ...c.a }, scores: [...c.scores] }, say = [], step = (on, f, s) => { if (on && K.touch(d) === 'high') { f(); say.push(s); } };
  step(d.a.settle === 'next', () => { d.a.settle = 'hours'; }, 'it settles by the next morning');
  step(d.a.rest === 'most', () => { d.a.rest = 'some'; }, 'most nights are quiet');
  step(d.scores.at(-1)?.pain >= 7, () => d.scores.push({ pain: 6 }), 'the worst is under 7 out of 10');
  step(d.a.settle === 'hours', () => { d.a.settle = 'fast'; }, 'it settles within minutes');
  step(d.a.rest === 'some', () => { d.a.rest = 'no'; }, 'your nights are quiet');
  return and(say) || 'it has calmed down';
}
const nerve = x => { const h = any('where.tingle', 'where.far', 'feel.tingling or numb', 't.neck_turn.arm', 'hand.numb', 'hand.weak', 'hand.far')(x); return h && h.includes('where.tingle') ? h.filter(k => k !== 'feel.tingling or numb') : h; }, nerve0 = nerve;
// One sore spot on a bone in the leg or foot, or bone pain at rest, can be a stress fracture. So can deep groin pain after more running than usual. That is checked first, before any exercise.
const clue1 = (h, ...k) => k.find(i => h.has(i));
// What they told me that points at a bone, whatever has been checked since.
// A bone that broke before, in the same spot, is asked about again when pain comes back there.
const brokeHere = x => (x.c.scores?.at(-1)?.pain ?? 0) >= 3 && (x.rec?.complaints || []).some(o => o.id !== x.c.id && o.hadBone && o.region === x.c.region && (!o.side || !x.c.side || [o.side, x.c.side].some(s => /both|middle/.test(s)) || o.side === x.c.side));
function boneSign(x) {
  if (brokeHere(x)) return ['past.bone'];
  const h = x.has, rest = clue1(h, 'rest.most', 'rest.some'), impact = clue1(h, 'worse.run', 'worse.jump', 'onset.load', 'worse.sprint');
  if (x.c.region === 'hip') { const groin = h.has('z.adductors') || ![...h].some(k => k.startsWith('z.')); return groin && h.has('onset.load') && !h.has('where.far') && (h.has('step.yes') || !h.has('step.no') && (rest || h.has('where.finger')) || h.has('rest.most')) ? ['onset.load', clue1(h, 'step.yes', 'rest.most', 'rest.some', 'where.finger')] : null; }
  if (x.c.region !== 'shin' || h.has('where.sole') || h.has('where.heelback')) return null;
  const spot = h.has('where.finger'), on = clue1(h, 'where.shin', 'z.tibialis'), said = [...h].some(k => k.startsWith('where.') && k !== 'where.skip'), f = [];
  if (spot && (on || (impact || rest) && !h.has('onbone.soft'))) f.push(on, 'where.finger', h.has('onbone.bone') && 'onbone.bone', rest, impact);
  else if (on && h.has('rest.most') || h.has('where.shin') && rest || h.has('z.tibialis') && rest && impact || !said && h.has('rest.most') && impact) f.push(on, rest, impact);
  return f.length ? [...new Set(f.filter(Boolean))].slice(0, 3) : null;
}
// Waiting stays on until the person says what was found. Quiet nights, or marking the problem as gone, don't lift it.
const bone = x => { const c = x.c; if (c.bone === 'ok' || c.bone === 'healed') return null; const f = boneSign(x); return f || (c.bone === 'found' || c.bone === 'ask' ? [clue1(x.has, 'where.shin', 'z.tibialis', 'where.finger', 'onset.load') || 'pain'] : null); };
const isGone = o => o.status === 'gone', boneOpen = (o, rec) => (!isGone(o) || ['ask', 'found'].includes(o.bone)) && !!bone({ c: o, rec, has: K.clues(o, rec) });
// While a bone waits to be checked, nothing else in the app may load that leg either.
const boneWait = (rec, but) => (rec.complaints || []).some(c => c.id !== but?.id && boneOpen(c, rec));
const STAND = new Set(Object.keys(root.PROOF.MV).filter(id => root.PROOF.MV[id].stands)), HIPBONE = new Set(['glute_bridge', 'pillow_squeeze', 'knee_hug', 'rock_back', 'heel_dig']);
// Done on the feet, going by its own text: a move with a sitting way ("Sit or stand tall") is not one of them.
const TEXTOF = id => { const i = root.MOVEINFO?.[id] || {}; return [i.setup, i.do, i.how, K.MOVES[id]?.how].flat(2).filter(Boolean).join(' '); }, MAYSIT = /\b(sit or stand|stand or sit)\b/i;
const FEET = new Set(Object.keys(root.PROOF.MV).filter(id => STAND.has(id) || /\bstand(ing)?\b|walk your feet back/i.test(TEXTOF(id)) && !MAYSIT.test(TEXTOF(id)))), onFeet = id => FEET.has(id) || !MV[id] && acts(id).has('stands');
// What stays still while a bone waits. A leg: everything done on the feet. An arm or shoulder: everything that works or leans on the arm. The trunk: everything that works it, and every hard move.
const boneStops = (id, o) => { const on = worksOn(id, o.region), { way, hard } = ALL[id]; if (['arm', 'shoulder'].includes(o.region)) return worksOn(id, 'arm') || worksOn(id, 'shoulder') || onHands(id); if (['neck', 'upback', 'chest', 'belly', 'back'].includes(o.region)) return on || hard > 1 || o.region === 'back' && onFeet(id) && way !== 'move'; return onFeet(id) || o.region === 'hip' && HIPBONE.has(id) || on && way !== 'move'; };
// A broken bone they told me about that belongs to no issue is kept in rec.risks under "brk.". It holds what uses that part the way an issue does.
const looseBones = rec => Object.entries(rec.risks || {}).filter(([k, x]) => k.startsWith('brk.') && !x.off && x.st).map(([k, x]) => ({ id: k, region: x.region, side: x.side || '', boneOf: x.name, boneIs: x.is, bone: x.st, status: 'active', title: x.name, zones: [], a: {}, scores: [], loose: 1 }));
const LEGLIFT = /squat|lunge|leg press|running|sprint|jump|deadlift|carries|hip thrust/i, IMPACT = /running|sprint|jump/i;
// Where it is, in the words people use: the tapped or typed spot, not the whole region. `d` is what sets two in one spot apart.
const EXACT = { neck: [[/\b(top of|upper) .*shoulder|\btraps?\b/i, 'upper shoulder']], shoulder: [[/shoulder blade/i, 'shoulder blade'], [/collar ?bone/i, 'collarbone'], [/armpit/i, 'armpit']], arm: [[/\bwrists?\b/i, 'wrist'], [/\bthumbs?\b/i, 'thumb'], [/\bfingers?\b/i, 'fingers'], [/\belbows?\b/i, 'elbow'], [/\bforearms?\b/i, 'forearm'], [/\b(hands?|palms?|knuckles?)\b/i, 'hand'], [/\bupper arms?\b|\bbiceps?\b|\btriceps?\b/i, 'upper arm']], chest: [[/\bribs?\b/i, 'ribs']], back: [[/tail ?bone/i, 'tailbone']], upback: [[/\bmid(dle)?\b.*\bback\b/i, 'mid back']], hip: [[/\binner thighs?\b/i, 'inner thigh'], [/\bgroins?\b/i, 'groin'], [/\b(buttocks?|glutes?|butt)\b/i, 'buttock']], thigh: [[/\bouter thighs?\b/i, 'outer thigh']], knee: [[/\bknee ?caps?\b/i, 'kneecap']], shin: [[/\b(big )?toes?\b/i, 'toes'], [/\bheels?\b/i, 'heel'], [/\bankles?\b/i, 'ankle'], [/\bachilles|\b(calf|calves)\b/i, 'calf'], [/\bshins?\b/i, 'shin'], [/\b(foot|feet|sole|arch)\b/i, 'foot']] };
const SPOTS = { 'chest-upper': ['chest', 'upper part'], 'chest-lower': ['chest', 'lower part'], obliques: ['side of the belly'], abs: ['belly'], biceps: ['upper arm', 'front'], triceps: ['upper arm', 'back'], 'neck:front': ['neck', 'front'], 'neck:back': ['neck', 'back'], neck: ['neck'], trapezius: ['upper shoulder'], 'deltoid-anterior': ['shoulder', 'front'], 'deltoid-lateral': ['shoulder', 'outer side'], 'deltoid-posterior': ['shoulder', 'back'], adductors: ['inner thigh'], 'quad-rectus-femoris': ['thigh', 'front'], 'quad-vastus-lateralis': ['outer thigh'], 'quad-vastus-medialis': ['knee', 'just above'], knees: ['knee', 'front'], tibialis: ['shin'], calves: ['calf'], forearm: ['forearm'], hands: ['hand'], ankles: ['ankle'], feet: ['foot', 'sole'], 'trap-upper': ['upper back', 'top'], 'trap-middle': ['upper back', 'near the spine'], 'trap-lower': ['mid back'], 'back-infraspinatus': ['shoulder blade'], 'back-teres-major': ['shoulder blade', 'below it'], 'back-lats': ['mid back', 'side'], 'lower-back': ['low back'], 'gluteal-medius': ['hip', 'side'], 'gluteal-maximus': ['buttock'], 'hamstring-biceps-femoris': ['thigh', 'outer back'], 'hamstring-semitendinosus': ['thigh', 'back'], 'hamstring-semimembranosus': ['thigh', 'inner back'] }, WIDE = { shin: 'lower leg', arm: 'arm', hip: 'hip' };
function spotAt(o) {
  const own = o.spot && K.spotWord?.(o); if (own) return { n: own.w, side: ['left', 'right', 'both'].includes(o.side) ? o.side : '', d: own.d }; // a smaller spot has a word of its own
  const z = String(o.zones?.[0] || '').split('|')[0], s = SPOTS[z] || SPOTS[z.split(':')[0]], head = String(o.title || '').split(',')[0], word = (EXACT[o.region] || []).find(([re]) => re.test(head))?.[1], has = z ? '' : [...K.clues(o, { tests: [] })].join(' ');
  const n = word && (!s || word !== s[0] && !(s[0] === 'inner thigh' && word === 'groin')) ? word : s ? s[0] : o.region === 'shin' ? /z\.f(eet|oot)|where\.(sole|top|ball)/.test(has) ? 'foot' : /z\.ankles/.test(has) ? 'ankle' : /z\.tibialis|where\.shin/.test(has) ? 'shin' : /z\.calves/.test(has) ? 'calf' : WIDE.shin : WIDE[o.region] || (K.REGIONS[o.region] || 'body').toLowerCase();
  return { n, side: ['left', 'right', 'both'].includes(o.side) ? o.side : '', d: s?.[0] === n ? z === 'feet' && o.foottop ? 'top' : s[1] || '' : '' };
}
const spotOf = o => { const x = spotAt(o); return `${x.side && x.side !== 'both' ? x.side + ' ' : ''}${x.n}`; };
const boneAt = o => o.boneOf || spotOf(o), BONESAY = o => o.bone === 'found' ? `The ${o.boneIs || 'stress fracture'} in your ${boneAt(o)} has to heal first.` : `The bone in your ${boneAt(o)} has to be checked first.`;
const LOOKBONE = 'someone has checked the bone';
// Something that may be a nerve and that nobody has looked at yet.
// A check counts for the signs that were there when it was done. A new kind of sign needs a new check.
const signsOf = x => [...new Set((nerve0(x) || []).map(k => /tingl|numb/.test(k) ? 'tingle' : k === 'hand.weak' ? 'weak' : 'far'))], nerveSeen = x => !!x.c.checked && signsOf(x).every(s => !x.c.checkedFor || x.c.checkedFor.includes(s));
const nerveOpen = (c, rec) => (x => !nerveSeen(x) && !!nerve(x))({ c, has: K.clues(c, rec) });
// A knee that catches or locks, until someone has looked at it.
const lockSign = x => x.has.has('puffy.lock') && !x.c.lockAt, lockOpen = (c, rec) => lockSign({ c, has: K.clues(c, rec) });
const dateIn = (t, n) => { const [y, m, d] = String(t).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d + n).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };
const daysAgo = t => t ? Math.floor((Date.now() - new Date(String(t).slice(0, 10) + 'T00:00').getTime()) / 864e5) : 1e4;
const fresh = x => x.has.has('onset.sudden') && x.has.has('since.new') && ['onset.sudden', 'since.new'];
const R = (id, on, eff, o = {}) => ({ id, on, eff, ...o });
// Too soon to talk of real work: a fresh strain, or a nerve nobody has checked.
const early = x => !!fresh(x) || !nerveSeen(x) && !!nerve0(x);
const RULES = [
  R('bonehip', x => x.c.region === 'hip' && bone(x), { load: [-5, 'Deep groin pain after more running than usual can be a stress fracture in the hip. Loading it could make it worse.'], hold: [-5, 'It could be a stress fracture in the hip, so nothing that works that leg.'], move: [-3, 'It could be a stress fracture in the hip, so walking and standing exercises wait too.'], stretch: [-3, 'A stretch does nothing for a sore bone.'], press: [-3, 'Pressing does nothing for a sore bone.'], ease: [4, 'Stop running and jumping, and walk as little as you can, until someone has checked it.'] }, { until: LOOKBONE }),
  R('bone', x => x.c.region !== 'hip' && bone(x), { load: [-5, 'One sore spot on a bone, or pain there at rest, can be a stress fracture. Loading it could make it worse.'], hold: [-5, 'It could be a stress fracture, so nothing that makes you stand and push on it.'], move: [-3, 'It could be a stress fracture, so standing exercises wait too.'], stretch: [-2, 'A stretch does nothing for a sore bone.'], press: [-4, 'Never press on a sore bone.'], ease: [4, 'Stop running and jumping until someone has checked the bone.'] }, { until: LOOKBONE }),
  R('touchy', x => x.t === 'high' && touchy(x), { load: [-3, 'It flares easily right now, so weights would likely stir it up.'], hold: [2, 'It flares easily, and pushing without moving is the gentlest way to keep it working.'], move: [1.5, 'It flares easily, so easy movement is about what it can take.'], ease: [2, 'It flares easily, so taking away what stirs it up comes first.'], press: [-1, 'It is easily stirred up, and hard pressure can add to that.'], stretch: [-1, 'It is easily stirred up, and long holds at the end of a movement can add to that.'] }, { until: x => calm(x.c), not: x => x.pats[0]?.p.id === 'heel' ? 'stretch' : '' }), // the sole stretch is gentle enough for a sore heel on a bad week
  R('steady', x => x.t === 'low' && !early(x) && any('settle.fast')(x), { load: [1.5, 'It settles quickly, so it can take real work.'], ease: [-1.5, 'It settles quickly, so there is little need to do less.'], hold: [-1, 'It settles quickly, so you can go past the gentlest step.'] }),
  R('quiet', x => x.t === 'low' && !early(x) && !x.has.has('settle.fast') && any('rest.no')(x), { load: [.8, 'It is quiet at rest and at night, so it can take some real work.'] }),
  R('nextday', x => x.t !== 'high' && any('settle.next')(x), { load: [-1, 'It is still sore the next morning, so start light.'], ease: [1, 'Still sore the next morning means it is getting a bit more than it can handle.'] }, { until: 'it settles by the next morning' }),
  R('jump', any('onset.load'), { ease: [1.5, 'It started after you did more than usual, so undoing that jump helps.'], load: [.5, 'It started with more load than it was ready for. Strength raises what it is ready for.'] }),
  R('fresh', fresh, { stretch: [-3, 'It came on all at once and is still fresh. A fresh strain should not be pulled on.'], press: [-3, 'It came on all at once and is still fresh. Pressing hard on a fresh injury can make it bleed or swell more.'], load: [-1.5, 'It is still fresh, so strength work waits until the first two weeks are over.'], ease: [1.5, 'It is still fresh, so give it a few easier days.'], hold: [1.5, 'It is still fresh, and pushing gently without moving keeps the muscle working without pulling on it.'] }, { until: 'the first two weeks are over', not: x => x.c.region === 'thigh' ? '' : 'hold' }),
  R('newneck', x => ['neck', 'back'].includes(x.c.region) && any('since.new')(x), { move: [1.5, 'It is new. Most new neck and back pain settles in weeks, and staying in motion helps that along.'], load: [-1, 'It is new and will likely settle without weights.'] }),
  R('hotstiff', x => x.pats[0]?.p.id === 'frozen' && any('rest.most')(x), { stretch: [-5, 'A stiffening shoulder that hurts most nights does worse when it is forced. Holds at the edge wait until the nights are better.'], load: [-1, 'It hurts most nights, so strength work waits.'] }, { until: 'the nights are better' }),
  R('long', any('since.long'), { load: [1, 'It has been there more than three months. Getting stronger changes long-lasting problems more than waiting does.'], ease: [-1, 'It has been there more than three months, so rest alone has had its chance.'] }),
  R('tight', x => !x.has.has('short.same') && !x.has.has('short.less') && any('feel.tight')(x), { stretch: [.5, 'It feels tight. That feeling is real, but it does not show that the muscle is short.'], press: [.5, 'It feels tight, and pressure can ease that feeling for a while.'] }),
  R('notshort', any('short.same'), { stretch: [-3, 'Both sides move the same distance, so nothing is short. Stretching has little to fix.'], load: [1, 'It moves as far as the other side. If it still feels tight, that often fits a muscle that tires early.'] }),
  R('short', any('short.less'), { stretch: [2.5, 'It stops sooner on one side than on the other, so there is movement to win back.'], move: [1, 'It stops sooner on one side, and moving it often helps win that back.'] }),
  R('stuck', any('helped.stuck', 't.arm_turnout.less'), { move: [2, 'It stops at the same place even with help, so the joint itself is stiff.'], stretch: [1.5, 'The joint is stiff, and gentle holds at the edge can win movement back.'], load: [-1.5, 'It stops even with help, so more strength won’t open it up yet.'] }),
  R('free', any('helped.free'), { load: [1.5, 'With help it goes further, so the joint is not fully stuck. What is missing is strength or comfort.'], stretch: [-1.5, 'It goes further with help, so it is held back by strength or soreness more than by being short.'] }),
  R('weak', any('feel.weak'), { load: [1.5, 'It feels weak, and strength work is the only thing here that changes that.'] }),
  R('knot', x => !x.has.has('pressed.easier') && !x.has.has('pressed.same') && !x.has.has('pressed.sorer') && any('feel.sore spot or knot')(x), { press: [1.5, 'There is a sore spot, and steady pressure often calms one for a while.'] }),
  R('pressyes', any('pressed.easier'), { press: [2, 'You pressed it and it moved easier. That lasts minutes, so it is best right before your exercises.'] }),
  R('pressno', any('pressed.same'), { press: [-2, 'You pressed it and nothing changed, so it is not worth your time here.'] }),
  R('pressbad', any('pressed.sorer'), { press: [-3.5, 'You pressed it and it got sorer. Leave it alone.'] }),
  R('nerve', x => !nerveSeen(x) && nerve0(x), { stretch: [-2.5, 'Tingling or pain that travels can come from a nerve, and nerves don’t like long stretches.'], press: [-2, 'Tingling or pain that travels can come from a nerve, and pressing on one can wake it up.'], load: [-3, 'Something may be irritating a nerve, so weights wait until your strength and feeling have been checked.', 'your strength and feeling have been checked'], move: [1.5, 'An irritated nerve usually does best with easy, frequent movement.'] }, { until: 'the tingling or travelling pain has settled' }),
  R('checked', x => nerveSeen(x) && nerve0(x), { stretch: [-2.5, 'Tingling or pain that travels can come from a nerve, and nerves don’t like long stretches.'], press: [-2, 'Tingling or pain that travels can come from a nerve, and pressing on one can wake it up.'], load: [-1, 'A nerve may be involved. You have had it checked, so strength work comes in slowly.'], move: [1.5, 'An irritated nerve usually does best with easy, frequent movement.'] }),
  R('still', any('worse.desk', 'worse.sit'), { move: [1, 'Staying in one position sets it off, so moving often is part of the fix.'] }),
  R('morning', any('morning.short'), { move: [.5, 'It is stiff in the morning and loosens as you move.'] }),
];

// ---------- 3. what they already tried ----------
const T = (v, t) => ({ v, t });
const TRY = {
  stretch: { n: 'Stretching', kinds: [T('gentle', 'Gentle, short holds'), T('long', 'Long or deep holds'), T('yoga', 'Yoga or a class')] },
  press: { n: 'Roller, ball or massage gun', kinds: [T('roller', 'Foam roller'), T('ball', 'Massage ball'), T('gun', 'Massage gun'), T('thumb', 'Thumbs or hands')] },
  hands: { n: 'Massage, physio or chiro', kinds: [T('massage', 'Massage'), T('physio', 'Physiotherapist'), T('chiro', 'Chiropractor'), T('else', 'Someone else')] },
  hold: { n: 'Push and hold', kinds: null }, // only the app scores this one, there is no button for it
  load: { n: 'Strength exercises', kinds: [T('light', 'Light: bands or no weight'), T('heavy', 'Heavy: I had to work'), T('given', 'A sheet someone gave me')] },
  ease: { n: 'Rest or training less', kinds: [T('full', 'Stopped completely'), T('part', 'Did less of it')] },
  move: { n: 'Walking or easy movement', kinds: null },
  support: { n: 'Tape, brace or insoles', kinds: null },
  heat: { n: 'Heat or ice', kinds: null },
  pills: { n: 'Pills or a cream', kinds: null },
  shot: { n: 'An injection', kinds: null },
};
const TRYWAYS = Object.keys(TRY).filter(k => k !== 'hold');
// Smallest dose that counts as a fair try. weeks: 1 = under 2 weeks, 2 = 2 to 6, 3 = 6 to 12, 4 = longer.
const FAIR = root.PROOF.FAIR;
const WEEKS = { w1: 1, w2: 2, w3: 3, w4: 4 }, OFTEN = { few: 1, some: 2, most: 3 };
const RESULTS = [T('lasted', 'It helped, and it lasted'), T('brief', 'It helped, then came back'), T('none', 'No real change'), T('worse', 'It made it worse'), T('unsure', 'I stopped too soon to tell')];
const TRYQ = {
  result: { q: n => `${n}: what happened?`, o: t => t?.way === 'shot' ? RESULTS.filter(o => o.v !== 'unsure') : RESULTS, why: 'What happened decides whether it comes back into your plan.' },
  relief: { q: () => 'How long did the relief last?', o: t => t?.way === 'shot' ? [T('days', 'A few days'), T('weeks', 'Weeks or months')] : [T('hour', 'An hour or so'), T('day', 'The rest of the day'), T('days', 'A few days'), T('weeks', 'Weeks or months'), T('until', 'As long as I kept doing it')], why: 'Short relief is useful just before exercise. Relief that lasts as long as you keep going means it was working.' },
  how: { q: () => 'How did it get worse?', o: () => [T('during', 'It hurt while I did it'), T('next', 'It was sorer the next day'), T('days', 'It was worse for a week or more'), T('new', 'It brought on something new, like numbness or weakness')], why: 'Sore the next day usually means the dose was too high. Worse for a week, or something new, means stop.' },
  now: { q: () => 'Is that new thing still there?', o: () => [T('yes', 'Yes, it is still there'), T('gone', 'No, it went away completely'), T('seen', 'Someone has already checked it')], why: 'New numbness or weakness that stays needs checking quickly.' },
  kind: { q: n => `What kind? (${n.toLowerCase()})`, o: t => TRY[t.way].kinds, why: 'The same thing done gently or hard can end differently.' },
  weeks: { q: () => 'How long did you keep it up?', o: () => [T('w1', 'Under 2 weeks'), T('w2', '2 to 6 weeks'), T('w3', '6 weeks to 3 months'), T('w4', 'Longer')], why: 'Some things need weeks before they can show anything.' },
  often: { q: () => 'How often?', o: () => [T('few', 'Now and then'), T('some', 'Once or twice a week'), T('most', '3 days a week or more')], why: 'Now and then is rarely enough to judge by.' },
  trigger: { q: () => 'Were you still doing the thing that sets it off?', o: () => [T('same', 'Yes, as much as before'), T('less', 'I cut it down'), T('none', 'I stopped it'), T('dunno', 'I don’t know what sets it off')], why: 'If that carried on as before, nothing else had a fair chance.' },
  got: { q: () => 'What did you mostly get there?', o: () => [T('harder', 'Exercises that got harder over the weeks'), T('sheet', 'The same exercise sheet'), T('hands', 'Hands-on care or machines'), T('talk', 'Advice only')], why: 'A visit can mean very different things.' },
  harder: { q: () => 'Did it get harder over time?', o: () => [T('yes', 'Yes, I added weight or reps'), T('no', 'No, it stayed the same'), T('hard', 'It was too hard from the start')], why: 'Strength work that never gets harder stops working.' },
  stopped: { q: () => 'Why did you stop?', o: () => [T('still', 'I haven’t stopped'), T('hurt', 'It hurt'), T('time', 'No time, or it got boring'), T('nowork', 'It wasn’t working'), T('better', 'I felt better')], why: 'If time was the problem, a shorter plan beats a better one.' },
};
// Asks only what could still change the verdict. Never more than four taps for one thing.
function tryNext(t) {
  const miss = k => t[k] == null; if (miss('result')) return 'result'; const mild = t.way === 'load' ? 'harder' : null, short = t.weeks && t.weeks !== 'skip' && WEEKS[t.weeks] < (FAIR[t.way]?.weeks || 1);
  const own = ['load', 'hold', 'move', 'stretch', 'press'].includes(t.way); // things they do themselves, so why they stopped matters
  const seq = { lasted: ['kind', own ? 'stopped' : null], brief: ['relief', own && t.relief === 'until' ? 'stopped' : null, 'kind'], none: ['weeks', 'often', mild, t.way === 'hands' ? 'kind' : null, short ? null : 'trigger'], worse: ['how', t.how === 'new' ? 'now' : null, 'kind'], unsure: ['stopped', 'weeks'] }[t.result] || [];
  if (t.kind === 'physio' && t.result !== 'lasted') seq.push('got');
  return seq.filter(Boolean).find(k => miss(k) && !(k === 'kind' && !TRY[t.way]?.kinds) && !(k === 'often' && ['shot', 'support', 'ease', 'hands'].includes(t.way)) && !(['weeks', 'trigger'].includes(k) && t.way === 'shot') && !(k === 'trigger' && t.way === 'ease')) || null;
}
const say = (list, v) => list?.find(o => o.v === v)?.t || '';
function tryLine(t) {
  const bits = [t.what || TRY[t.way]?.n || 'something'], w = { w1: 'for under 2 weeks', w2: 'for 2 to 6 weeks', w3: 'for 6 weeks to 3 months', w4: 'for more than 3 months' }[t.weeks]; if (w) bits.push(w);
  const r = { lasted: 'it helped and lasted', brief: { hour: 'it helped for an hour or so', day: 'it helped for the day', days: 'it helped for a few days', weeks: 'it helped for weeks', until: 'it helped while you kept doing it' }[t.relief] || 'it helped, then came back', none: 'no real change', worse: 'it made it worse', unsure: t.stopped === 'hurt' ? 'you stopped because it hurt' : t.stopped === 'time' ? 'you stopped for lack of time' : 'you stopped too soon to tell' }[t.result]; return bits.join(' ').toLowerCase() + (r ? ', ' + r : '');
}
// Things that open a short window, which is best used right before exercise.
const PREP = ['press', 'stretch', 'heat'];
// Was it a fair try, and what does the result change?
function verdict(t) {
  const F = FAIR[t.way] || { weeks: 2, often: 2, plain: '4 weeks' }, short = [];
  const known = WEEKS[t.weeks] || t.way === 'shot';
  if (WEEKS[t.weeks] < F.weeks) short.push(`it usually needs ${F.plain}`);
  if (t.often && OFTEN[t.often] < F.often) short.push(F.oftenPlain || 'it needs doing more often');
  if (t.way === 'load' && t.harder === 'no') short.push('it has to get harder over time'); if (t.way === 'load' && t.harder === 'hard') short.push('it started too hard');
  if (t.trigger === 'same') short.push('what sets it off was still going on');
  const passive = ['press', 'stretch', 'hands', 'heat', 'support', 'pills', 'shot'].includes(t.way), nm = TRY[t.way]?.n || 'That', eff = {};
  const put = (way, w, s, o) => { if (WAYS[way]) eff[way] = [w, s, o]; };
  const low = { stretch: 'stretching', press: 'rolling or pressing', hands: 'hands-on care', load: 'strength work', hold: 'push-and-hold work', ease: 'resting', move: 'easy movement', support: 'tape or a brace', heat: 'heat or ice', pills: 'pills or cream', shot: 'an injection' }[t.way] || 'that';
  if (t.result === 'lasted' && !WAYS[t.way]) return { k: 'works', tag: 'Worked', text: `Good to know. I can’t give you that one, but I’ve noted that it helped.`, eff };
  if (t.result === 'lasted') { put(t.way, 3, `You tried ${low} before and it helped for good.`); return { k: 'works', tag: 'Worked', text: `${nm} worked for you before. That counts strongly in its favour.`, eff }; }
  if (t.result === 'brief') {
    if (t.relief === 'until' && (!passive || t.way === 'stretch')) { put(t.way, 2, `You tried ${low} and it helped for as long as you kept going.`); return t.stopped === 'still' ? { k: 'works', tag: 'Working', text: 'It is working. Keep going.', eff } : { k: 'works', tag: 'Works while you do it', text: `It was working, and it stopped when you did. The fix is to make it small enough to keep.`, eff }; }
    if (passive) { put(t.way, .5, `You tried ${low} and it eased things for a while.`, { cap: 'helps' }); put('load', 1, `${cap(low)} eased it but it came back, so something has to build on that window.`); return { k: 'window', tag: t.relief === 'until' ? 'Helps while you do it' : 'Short relief', text: PREP.includes(t.way) ? 'Good to know: this spot can be calmed. It doesn’t show that this was the cause. The best place for it is just before exercise, not instead of it.' : 'Good to know: it can be calmed. But it didn’t hold, so something has to build on that relief.', eff }; }
    if (t.way === 'ease') { put('ease', -1.5, 'You tried resting and it came back once you started again.'); put('load', 1.5, 'It came back after rest, so it needs to get stronger, not just quieter.'); return { k: 'window', tag: 'Came back', text: 'Rest calmed it, but it came back when you did. That usually means it needs to get stronger.', eff }; }
    put(t.way, 1, `You tried ${low} and it helped for a while.`); return { k: 'window', tag: 'Helped for a while', text: 'It did something. It may need a bigger dose, or something alongside it.', eff };
  }
  if (t.result === 'none') {
    if (t.trigger === 'same') put('ease', 2, 'What sets it off was still going on while you tried other things. Cutting that back has not been tested yet.');
    if (t.kind === 'physio' && ['sheet', 'hands', 'talk'].includes(t.got)) { put('load', 1, 'What you got there was not strength work that gets harder, so that has not been tested yet.'); return { k: 'unfair', tag: 'One part not tested', text: 'Seeing someone didn’t change it. But strength work that gets harder week by week wasn’t part of it, so that is still open.', short, eff }; }
    if (t.kind === 'physio' && t.got === 'harder' && !short.length && known) { put('hands', -1.5, 'You gave a physiotherapist a fair try and nothing changed.'); put('load', -2.5, 'You did exercises that got harder with a physiotherapist and nothing changed.'); return { k: 'failed', also: 'load', tag: 'Fair try, no change', text: 'That was a fair try of guided strength work, and nothing changed. So I won’t send you round that same loop again.', eff }; }
    if (short.length) { return { k: 'unfair', tag: 'Not a fair try yet', text: `That may not have been a full test: ${and(short)}. So I don’t rule it out yet.`, short, eff }; }
    if (t.weeks === 'skip' && t.way !== 'shot') { put(t.way, -.7, `You tried ${low} and nothing changed, but I don’t know for how long.`); return { k: 'unfair', tag: 'Not sure it was a full test', text: 'I don’t know how long you gave it, so I don’t rule it out yet.', short: ['I don’t know for how long'], eff }; }
    if (known) { put(t.way, -2.5, `You gave ${low} a fair try and nothing changed.`); if (t.way !== 'load' && ACTIVE.concat('press', 'hands', 'ease').includes(t.way)) put('load', .5, `${cap(low)} did not change it, so something different is worth trying.`); return { k: 'failed', tag: 'Fair try, no change', text: `You gave it a fair try. I won’t send you round that same loop again.`, eff }; }
    return { k: 'open', tag: 'Need more', text: 'I can’t judge it yet.', eff };
  }
  if (t.result === 'worse') {
    const LOOK = 'someone has looked at it';
    if (t.how === 'new' && t.way !== 'load' && !seen(t)) put('load', -2, `Something new came on after ${low}, so weights wait until someone has looked at it.`, { cap: 'later', until: LOOK });
    if (t.way === 'load' && seen(t) && ['new', 'days'].includes(t.how)) { put('load', -1, 'Strength work set it back before. You have had it looked at, so I start low.'); put('hold', 1.5, 'Strength work set it back before, so push and hold is a careful way back in.'); return { k: 'dose', tag: 'Looked at since', text: 'It set you back before, and you have had it looked at. I start low and build from there.', eff }; }
    if (t.way === 'load') { if (['next', 'during', 'rise'].includes(t.how)) { put('load', -1, t.how === 'rise' ? 'Your number went up over the weeks you did my strength routine, so I start lower.' : `Strength work made it sorer (${t.how === 'next' ? 'the next day' : 'while you did it'}), so the dose was too high.`); put('hold', 1.5, 'Strength work was too much last time, so push and hold is a way back in.'); return { k: 'dose', tag: 'Too much, too soon', text: t.how === 'rise' ? 'It got worse while you did my routine. That can be the routine or something else, so I start lower and we watch it.' : 'Sore during or the next day usually means the dose was too high, not that strength is wrong for you. I start lower.', eff }; } put('load', -2.5, t.how === 'new' ? 'Strength work brought on something new last time.' : t.how === 'days' ? 'Strength work made it worse for days last time.' : 'Strength work made it worse last time.', { cap: 'later', until: LOOK }); put('hold', t.how === 'new' ? .5 : 1, 'Push and hold is a smaller step than the strength work that set it off.'); return { k: 'bad', tag: 'Set it back', text: 'Worse for days, or something new, is a reason to have it looked at before you load it again. Until then I keep weights out of your plan.', see: true, eff }; }
    // easy work that was too much means a smaller dose, and nothing harder on top of it
    if (['hold', 'move'].includes(t.way) && ['next', 'during', 'rise'].includes(t.how) || t.way === 'stretch' && t.how === 'rise') { const mine = t.by === 'app'; put(t.way, t.way === 'stretch' ? -1.5 : -.7, t.how === 'rise' ? 'Your number went up over the weeks you did my routine, so I start lower.' : `${mine ? 'It' : cap(low)} made it sorer, so the amount was too much.`); put('load', -1.5, t.how === 'rise' ? 'Your number went up on easier work, so harder work does not lead now.' : 'Even easy work made it sorer, so harder work does not lead now.', { cap: 'maybe' }); return { k: 'dose', tag: 'Too much, too soon', text: t.how === 'rise' ? 'It got worse while you did my routine. That can be the routine or something else, so I start lower and we watch it.' : 'Sore during or the next day usually means it was too much at once, not that moving is wrong for you. I start lower.', eff }; }
    if (t.way === 'ease') { put('ease', -2, 'You tried resting and it got worse.', { cap: 'maybe' }); put('move', 1, 'Rest made it worse, so it likes to be moved.'); return { k: 'bad', tag: 'Made it worse', text: 'Getting worse with rest is worth knowing. It likes to move.', eff }; }
    put(t.way, t.how === 'next' || t.how === 'during' ? -2 : -3.5, `You tried ${low} and it made it worse.`, { cap: 'skip' }); if (['hold', 'move'].includes(t.way) && (t.how === 'days' || t.how === 'new' && seen(t))) put('load', -1.5, 'Even easy work set it back, so harder work does not lead now.', { cap: 'maybe' }); else if (t.how === 'days' && !seen(t)) put('load', -1, `${cap(low)} set it back for a week or more, so strength work starts low.`);
    return { k: 'bad', tag: 'Made it worse', text: `Off the list for this spot.${t.how === 'new' || t.how === 'days' ? seen(t) ? ' You have had it looked at.' : t.how === 'new' ? ' Something new is worth showing to a physiotherapist or doctor.' : ' Worse for a week or more is worth showing to a physiotherapist.' : ''}`, see: !seen(t) && (t.how === 'new' || t.how === 'days'), eff };
  }
  if (t.result === 'unsure') {
    if (t.stopped === 'hurt') { if (t.way === 'load') { put('hold', 1, 'You stopped strength work because it hurt, so I start with a smaller step.'); put('move', 1, 'You stopped strength work because it hurt, and easy movement is a softer way in.'); } else put(t.way, -1, `You stopped ${low} because it hurt.`); if (!['load', 'hold', 'move', 'stretch'].includes(t.way)) return { k: 'bad', tag: 'It hurt', text: 'It hurt, so you stopped. That counts against it for this spot.', eff }; return { k: 'dose', tag: 'Started too hard', text: 'It hurt, so you stopped. That says the starting point was too hard, not that you can’t do it. I start lower.', eff }; }
    if (t.stopped === 'time') return { k: 'unfair', tag: 'Didn’t fit your week', text: 'That says nothing about whether it works. The plan was too big for your week, so I keep yours to two moves.', short: ['it never got a full try'], eff };
    if (t.stopped === 'nowork' || t.weeks) return { k: 'unfair', tag: 'Not tested yet', text: `It usually needs ${F.plain} before it can show anything, so I don’t hold it against it.`, short: ['it was cut short'], eff };
  }
  return { k: 'open', tag: 'Hard to say', text: 'We can find out: change one thing at a time and check it after two weeks.', eff };
}
const seen = t => t.now === 'seen' || !!t.checked; // a professional has looked at what it set off
const sameSide = (t, c) => !t.side || !c.side || t.side === c.side || /both|middle/.test(t.side + c.side);
const triesFor = (c, rec) => (rec.tries || []).filter(t => (t.cid === c.id || t.region === c.region && sameSide(t, c)) && !(t.how === 'rise' && t.from != null && c.scores.at(-1)?.pain <= t.from));

// ---------- 4. weigh it all up ----------
// The same problem can need the opposite treatment, depending on how new it is or exactly where it sits.
const fitFor = (id, has) => FIT[id === 'plainback' && has.has('since.new') ? 'plainback_new' : id === 'achilles' && has.has('where.heelback') ? 'achilles_low' : id === 'neckarm' && !['where.tingle', 'where.far', 'feel.tingling or numb', 't.neck_turn.arm', 'hand.numb', 'hand.far'].some(k => has.has(k)) ? 'neckref' : id] || {};
const fitOf = (id, has) => { const F = fitFor(id, has), out = {}; let n = 0; for (const [k, e] of Object.entries(F)) { const a = e.alt?.find(([w]) => has.has(w)); out[k] = a ? (n++, { ...e, say: a[1] }) : e; } return n ? out : F; };
const CHECKED = 'your strength and feeling have been checked';
// What has to change before this one comes back: every hold-up that would still keep it out on its own, checks by a person first.
function holdUps(e, nv) {
  const b = [...new Map((e.blocks || []).map(([w, u]) => [u, [w, u]])).values()].sort((a, z) => a[0] - z[0]), all = (e.blocks || []).reduce((n, x) => n + x[0], 0), free = e.s - all - (nv ? 1 : 0); if (!b.length) return []; // once a nerve has been checked, strength work still comes in slowly
  const need = b.filter(([w, u]) => free + w < 1.5 || nv && u === CHECKED || /two weeks/.test(u)); for (const x of b) { if (free + b.filter(y => !need.includes(y)).reduce((n, y) => n + y[0], 0) >= 1.5) break; if (!need.includes(x)) need.push(x); }
  const order = u => u === CHECKED || u === LOOKBONE || /looked|doctor/.test(u) ? 0 : /two weeks/.test(u) ? 1 : 2; return (need.length ? need : [b[0]]).map(x => x[1]).sort((a, z) => order(a) - order(z));
}
function weigh(c, rec, quick) {
  const js = K.judge(c, rec), pats = js.filter(j => j.n >= 2), sum = pats.reduce((n, j) => n + j.n, 0) || 1, x = { c, rec, has: K.clues(c, rec), t: K.touch(c), pats };
  const W = {}; for (const w of ORDER) W[w] = { id: w, s: 0, why: [], cap: null, until: null };
  const add = (way, w, say, facts = [], o = {}) => { const e = W[way]; if (!e || !w) return; e.s += w; e.why.push({ w, say, facts, ...o }); if (o.cap && !(RANK[e.cap] <= RANK[o.cap])) { e.cap = o.cap; e.capUntil = o.cap === 'later' ? o.until : null; } if (o.until && w <= -1) (e.blocks ||= []).push([w, o.until]); };
  if (pats.length) pats.forEach((j, i) => { const f = fitOf(j.p.id, x.has), share = j.n / sum; for (const w of ORDER) if (f[w]) add(w, f[w].w * share, f[w].say, [], { study: f[w].s, grade: f[w].g, pat: j.p.n, first: i === 0, full: f[w].w }); });
  if (pats.length) { const f = fitOf(pats[0].p.id, x.has); for (const w of ORDER) if (f[w] && !f[w].w) W[w].note = { say: f[w].say, study: f[w].s, grade: f[w].g }; }
  else for (const w of ORDER) { const f = FIT.any[w]; if (f) add(w, f.w, f.say, [], { study: f.s, grade: f.g }); }
  for (const r of RULES) { const on = r.on(x); if (on && on.length) for (const [way, [w, s, u]] of Object.entries(r.eff)) if (r.not?.(x) !== way) add(way, w, s, on, { rule: r.id, until: u || (typeof r.until === 'function' ? r.until(x) : r.until) }); }
  if (fresh(x) && !W.load.cap) { W.load.cap = 'later'; W.load.capUntil = 'the first two weeks are over'; }
  const mine = triesFor(c, rec).map(t => ({ t, v: verdict(t) })), badWays = new Set(mine.filter(y => y.v.k === 'bad').map(y => y.t.way)), clash = new Set(mine.filter(y => ['works', 'window'].includes(y.v.k) && badWays.has(y.t.way)).map(y => y.t.id)); // said to help and to hurt on the same spot: the careful one counts
  for (const { t, v } of mine) if (!clash.has(t.id)) for (const [way, [w, s, o]] of Object.entries(v.eff)) add(way, w, s, ['try.' + t.id], { ...(o || {}), tried: 1 });
  // tried for another part of the body: a nudge, no more
  for (const t of (rec.tries || []).filter(t => t.result && !mine.some(y => y.t === t))) { const v = verdict(t); if (v.k === 'works' && WAYS[t.way]) add(t.way, .5, `It worked for another part of your body.`, ['try.' + t.id], { tried: 1 }); }
  if (rec.health === 'limit') add('load', -6, 'A doctor limits your exercise, so I wait until they say more is fine.', [], { until: 'your doctor says more is fine' });
  if (rec.nopress === 'yes') add('press', -6, 'You told me something makes hard pressing risky for you.', [], { until: 'a doctor or pharmacist says it is fine for you' });
  // roles
  const list = ORDER.map(w => W[w]); for (const e of list) { e.why.sort((a, b) => Math.abs(b.w) - Math.abs(a.w)); const holds = holdUps(e, nerve(x) && !nerveSeen(x) && e.id === 'load'), without = e.s - (e.blocks || []).reduce((n, b) => n + b[0], 0);
    e.role = e.s >= 1.5 ? 'helps' : e.s > -.75 ? 'maybe' : 'skip'; if (holds.length && e.role !== 'helps' && without >= 1.5) { e.role = 'later'; e.until = and(holds); e.first = holds[0]; } if (e.cap && RANK[e.role] >= RANK[e.cap]) { e.role = e.cap; if (e.capUntil) { e.until = and([...new Set([e.capUntil, ...holds])]); e.first = e.capUntil; } } }
  // a kind of work can only lead or help if there is a move of that kind this person can do today
  const gate = gates(c, rec, x), pool = poolOf(c, js), nv = !!nerve(x);
  for (const e of list) if (ACTIVE.includes(e.id)) { const m = pool.filter(id => MV[id].way === e.id && gate(id) !== true), ok = m.find(id => !gate(id)); e.have = !!ok; if (!ok && RANK[e.role] >= 2) { e.role = 'none'; const g = m.map(gate)[0]; e.miss = !m.length ? 'I don’t have an exercise of this kind for this spot yet.' : `None of the exercises I have fit you today. The closest is ${K.MOVES[m[0]].name.toLowerCase()}: ${g.say[0].toLowerCase() + g.say.slice(1)}${g.when ? ` It comes back ${g.when}.` : ''}`; } }
  if (nv && !nerveSeen(x) && RANK[W.load.role] >= 2) { W.load.role = 'later'; W.load.first = CHECKED; W.load.until = and([...new Set([CHECKED, ...holdUps(W.load, 1)])]); }
  const sore1 = bone(x);
  const main = list.filter(e => ACTIVE.includes(e.id) && !e.cap && e.have && ['helps', 'maybe'].includes(e.role) && e.s >= 1).sort((a, b) => b.s - a.s)[0]; if (main) main.role = 'main';
  list.sort((a, b) => RANK[b.role] - RANK[a.role] || b.s - a.s);
  const failed = [...new Set(mine.filter(x => x.v.k === 'failed').flatMap(x => [x.v.also || x.t.way]))];
  const back = mine.filter(x => x.v.see), see = back.length ? back.some(y => y.t.way === 'load') ? 'Strength work set it back in a way that is worth showing to a physiotherapist before you load it again.' : back.some(y => y.t.how === 'new') ? (y => `Something new came on after ${y.t.what && y.t.what !== 'my routine' ? 'the ' + y.t.what.toLowerCase().replace(/^(the|my) /, '') : TRY[y.t.way].n.toLowerCase()}. Show that to a physiotherapist or doctor.`)(back.find(y => y.t.how === 'new')) : `${cap((back[0].t.what || TRY[back[0].t.way].n).toLowerCase())} made it worse for a week or more. Show that to a physiotherapist.` : failed.length > 1 ? `Two fair tries, ${and(failed.slice(0, 2).map(w => TRY[w].n.toLowerCase()))}, and no change. That is a good reason to have a physiotherapist look at it in person.` : failed.includes('load') ? 'Strength work had a fair try and nothing changed. That is a good moment to have a physiotherapist look at it in person.' : '';
  const heatOut = mine.some(y => y.t.way === 'heat' && ['bad', 'failed'].includes(y.v.k)), F0 = pats[0] && fitOf(pats[0].p.id, x.has), tip = heatOut && /heat/.test(F0?.tip || '') ? '' : F0?.tip || '', ask = F0?.see && (x.has.has('rest.most') || pats[0].p.id !== 'frozen') ? F0.see : '';
  const feel = nv && !nerveSeen(x) ? 'Tingling, numbness or pain that travels should be checked in person. Have your strength and feeling tested.' : '';
  return { list, by: W, failed, clash, bone: sore1 ? c.bone === 'found' ? 'found' : 'ask' : false, look: !!sore1 || nv && !nerveSeen(x) || lockSign(x) || back.length > 0, ask: nv && !nerveSeen(x) ? 'nerve' : lockSign(x) ? 'lock' : 'seen', dose: mine.some(y => y.v.k === 'dose' && ['load', 'hold'].includes(y.t.way)), see: [sore1 && (c.bone === 'found' ? `You have a ${c.boneIs || 'stress fracture'} here.` + ' Follow the plan you were given, and tell me when they say you can load it again.' : c.region === 'hip' ? 'Deep groin pain after more running than usual needs a doctor to rule out a stress fracture in the hip. Get it seen today or tomorrow. Stop running and jumping until then, and walk as little as you can.' : 'One sore spot on a bone, or pain there at rest, needs a doctor to rule out a stress fracture. Stop running and jumping until then.'), see || ask, feel, x.has.has('morning.longam') && !js.some(j => /hour/.test(j.p.see || '')) && 'Stiffness that lasts an hour or more every morning is worth a doctor’s visit. It can come from inflammation, which needs different treatment.', lockSign(x) && 'A knee that catches or locks should be examined in person before you load it on one leg.'].filter(Boolean).join(' '), tip, main: main?.id || null, t: x.t, pats, js, sure: pats.length ? (js[0].how === 'Fits best' ? 'fits' : 'maybe') : 'none' };
}
const pros = e => e.why.filter(r => r.w > 0), cons = e => e.why.filter(r => r.w < 0);
const DUO = [['load', 'hold', 'move'], ['press', 'stretch']]; // a routine has room for one helper of each sort, so the headline names one
function headline(w) {
  if (w.bone === 'found') return 'Let the bone heal first. No running, jumping or loading it until you are cleared.';
  if (w.bone) return 'Get the bone checked first. No running, jumping or loading it until then.';
  if (!w.main) return 'Nothing here clearly wins yet.'; const nm = e => WAYS[e.id].low, rival = w.list.filter(e => ACTIVE.includes(e.id) && e.id !== w.main && !e.cap && e.have && RANK[e.role] >= 2).sort((a, b) => b.s - a.s)[0], near = rival && rival.s >= 1.5 && w.by[w.main].s - rival.s < .6, helps = w.list.filter((e, i, l) => e.role === 'helps' && e.id !== w.main && !(near && e === rival) && !DUO.some(g => g.includes(e.id) && l.some((y, j) => g.includes(y.id) && y.role === 'helps' && y.id !== w.main && (y.s > e.s || y.s === e.s && j < i)))), no = w.list.filter(e => ['skip', 'later', 'none'].includes(e.role) && ['stretch', 'press', 'load'].includes(e.id));
  return `${w.failed.includes(w.main) ? cap(WAYS[w.main].low) : `Mainly ${WAYS[w.main].low}`}${w.failed.includes(w.main) ? ' again, but not the same way' : ''}${near ? `, with ${WAYS[rival.id].low} close behind` : ''}${helps.length ? `${near ? ' and' : ', with'} ${and(helps.slice(0, 2).map(nm))} to help` : ''}.${no.length ? ` ${cap(and(no.map(nm)))} can wait.` : ''}`;
}
// When a stronger reason ruled that kind of treatment out, say so instead of promising it a place.
const SOBUT = { short: ['stretch', 'There is movement to win back, but stretching isn’t the best way there right now.', 1], knot: ['press', 'Pressure often calms a sore spot, but something else counts more here.', 1], pressyes: ['press', 'Pressing helps, but something else rules it out for now.'], weak: ['load', 'Only strength work changes that, once this can take it.'], long: ['load', 'Old problems need building up, once this can take it.'], steady: ['load', 'It settles fast, which is a good sign.'], quiet: ['load', 'It is quiet at rest, which is a good sign.'] };
// The short version: what they said, and what it told me. Built from the same trace as everything else.
const IN = (w, way) => w && WAYS[way] && ['main', 'helps'].includes(w.by[way].role);
const TRYSO = { works: (t, w) => !WAYS[t.way] ? 'Good to know. I can’t give you that one, but I’ve noted that it helped.' : IN(w, t.way) ? 'It worked before, so it goes near the top.' : `It worked before, but ${w?.by[t.way].until ? 'it waits until ' + w.by[t.way].until : 'something else counts more right now'}.`, window: (t, w) => PREP.includes(t.way) ? w && WAYS[t.way] && RANK[w.by[t.way].role] < 2 ? 'It calms things for a while, but something else rules it out for now.' : 'It calms things for a while, so its place is before exercise, not instead of it.' : t.way === 'ease' ? 'Rest calmed it, then it came back. It needs to get stronger, not just quieter.' : 'It eased it but didn’t hold, so something has to build on that relief.', failed: (t, w) => w && w.main === t.way ? `That was a fair try. ${WAYS[t.way].n} still has the most behind it here, so not the same again: ${t.moves ? 'different exercises' : 'a different kind or dose'}, and a physiotherapist should look.` : 'That was a fair try. I won’t send you round that loop again.', dose: 'Too much, too soon. I start lower.', bad: t => t.way === 'ease' ? 'It got worse with rest, so I keep you moving. Only trim what sets it off.' : 'Off the list for this spot.', unfair: 'It may not have had a full test, so I don’t rule it out yet.' };
// Short answers first, whole sentences last, so the list reads well.
const plainFirst = l => [...l].sort((a, b) => /^(it|you|both|the|there|mornings) /.test(a) - /^(it|you|both|the|there|mornings) /.test(b));
const NOPRESSING = 'It helped before, but you told me hard pressing is risky for you. I leave it out until a doctor or pharmacist says it is fine.';
function trail(c, rec, w = weigh(c, rec)) {
  const pressIn = IN(w, 'press') && choose(c, rec).picked.some(m => m.way === 'press');
  const out = [], seen = {}, top = w.pats[0], f = top && w.main && fitOf(top.p.id, K.clues(c, rec))[w.main];
  if (top) out.push({ n: 99, facts: [{ lead: 'You told me', t: and(plainFirst(top.yes).slice(0, 3)) }], so: `${w.sure === 'fits' ? 'That fits' : 'That could be'} “${top.p.n.toLowerCase()}”.${f && f.w > 1 ? ' ' + f.say : ''}`, grade: f && f.w > 1 ? f.g : null, study: f && f.w > 1 ? f.s : null });
  for (const e of w.list) for (const r of e.why) if (r.rule) { const g = seen[r.rule] ||= { n: r.rule === 'nerve' || r.rule === 'fresh' ? 20 : 0, id: r.rule, facts: r.facts }; g.n += Math.abs(r.w) * (['load', 'stretch', 'press'].includes(e.id) ? 1.2 : 1); }
  const rows = Object.values(seen).map(g => ({ n: g.n, facts: g.facts.map(i => told(c, rec, i)).filter(x => x.t), so: g.id === 'pressyes' && IN(w, 'press') && !pressIn ? 'Pressing opens a short window. I have no pressing move in this plan, so use yours before exercise if you like.' : SOBUT[g.id] && (SOBUT[g.id][2] ? !IN(w, SOBUT[g.id][0]) : ['skip', 'later', 'none'].includes(w.by[SOBUT[g.id][0]].role)) ? SOBUT[g.id][1] : SO[g.id] }));
  for (const t of triesFor(c, rec)) { const v = verdict(t); if (TRYSO[v.k]) rows.push({ n: 4 + Math.max(0, ...Object.values(v.eff).map(e => Math.abs(e[0]))), facts: [told(c, rec, 'try.' + t.id)], so: w.clash.has(t.id) ? 'You also told me it made things worse here. Until you fix one of the two, I go with the careful one.' : t.way === 'press' && rec.nopress === 'yes' && ['works', 'window'].includes(v.k) ? NOPRESSING : typeof TRYSO[v.k] === 'function' ? TRYSO[v.k](t, w) : TRYSO[v.k] }); }
  return [...out, ...rows.sort((a, b) => b.n - a.n).slice(0, 4)];
}
// Why this one over that one: only reasons that are in the trace.
function versus(w, a, b) {
  const A = w.by[a], B = w.by[b], plus = pros(A).slice(0, 2), used = new Set(plus.flatMap(r => r.facts || [])), C = cons(B), fresh1 = C.filter(r => !(r.facts || []).some(f => used.has(f))), out = { a, b, plus, minus: (fresh1.length ? fresh1 : C).slice(0, 2), good: pros(B)[0] || null };
  out.close = Math.abs(A.s - B.s) < 1 && RANK[B.role] >= 2; return out;
}

// ---------- 5. which question next ----------
const withAnswer = (c, q, v) => { const d = { ...c, a: { ...c.a }, feel: c.feel ? [...c.feel] : [], scores: [...c.scores] }; if (q.k === 'pain') d.scores.push({ pain: v }); else if (q.k === 'feel') d.feel = [v]; else if (q.k === 'side') d.side = v; else d.a[q.k] = q.many ? [v] : v; return d; };
function gap(a, b) { // how different are two plans?
  let n = 0; const why = {}; if ((a.js[0]?.p.id || '') !== (b.js[0]?.p.id || '')) { n += 2; why.pat = 1; } if ((a.js[0]?.p.see || '') !== (b.js[0]?.p.see || '')) n += .5; if (a.t !== b.t) { n += 1.5; why.dose = 1; } if (a.main !== b.main) { n += 2; why.main = 1; }
  for (const w of ORDER) { const d = Math.abs(a.by[w].s - b.by[w].s); n += Math.min(3, d) * .25; if (a.by[w].role !== b.by[w].role && ['stretch', 'press', 'load'].includes(w)) { n += .6; (why.ways ||= []).push(w); } } return { n, why };
}
function worth(c, rec, q) {
  const now = weigh(c, rec), os = (q.k === 'pain' ? [2, 5, 8] : optsOf(q, c).map(o => o.v)).filter(v => v !== 'none' && v !== 'unsure'); if (!os.length) return { q, n: 0, why: {} };
  let n = 0; const why = {}, seen = {}; for (const v of os) { const g = gap(now, weigh(withAnswer(c, q, v), rec)); n += g.n / os.length; for (const k in g.why) seen[k] = (seen[k] || 0) + 1; for (const w of g.why.ways || []) seen['w:' + w] = (seen['w:' + w] || 0) + 1; }
  const top = Object.entries(seen).filter(([k]) => k !== 'ways').sort((a, b) => b[1] - a[1])[0]?.[0]; why.top = top; return { q, n, why };
}
const REASON = { pat: 'This helps tell apart the things it could be.', main: 'This could change what we start with.', dose: 'This tells me how gently to start.', 'w:stretch': 'This decides whether stretching belongs in your plan.', 'w:press': 'This decides whether deep tissue work belongs in your plan.', 'w:load': 'This decides how soon you can do strength work.' };
const MUST = { worse: 'What sets it off tells me more than anything else.', since: 'A new problem and an old one need nearly opposite care.', onset: 'If it came on all at once, it may be a fresh strain, and those need care.', puffy: 'A knee that swells or catches needs a different plan.', morning: 'Long morning stiffness can mean something a doctor should check.', age: 'With both sides sore, age changes what it could be.', where: 'One sore spot on a bone needs a different plan from a sore muscle.', rest: 'Pain at rest can mean something a doctor should check first.' };
const ENOUGH = .55; // below this, no answer would change the plan enough to be worth a tap
function nextQ(c, rec) {
  const still = rec.hold || rec.limits || boneWait(rec, c) || K.handSigns(c, rec).length || c.a?.onset === 'sudden' && c.a?.since === 'new', open = K.questionsFor(c).filter(q => !K.had(c, q.k) && !(q.did && still)); if (!open.length) return null;
    const at = k => open.find(q => q.k === k), stiffish = (c.feel || []).includes('stiff') || [].concat(c.a?.worse || []).some(v => ['morning', 'first', 'sleep'].includes(v)) || c.a?.rest === 'most' || c.side === 'both' || c.a?.puffy === 'puffy', both = ['shoulder', 'hip', 'thigh', 'neck'].includes(c.region) && c.side === 'both', leg = c.region === 'shin' || c.region === 'hip' && c.a?.onset === 'load';
  const must = open.find(q => q.must) || at('feel') || at('worse') || at('since') || (c.a?.since === 'new' && at('onset')) || (c.region === 'knee' && at('puffy')) || (leg && (at('where') || at('rest'))) || open.find(q => q.req) || (stiffish && at('morning')) || (both && at('age'));
  // How many are still to come: this one, the ones I have to ask, and the ones that could change the plan.
  if (must) return { q: must, why: must.why || MUST[must.k] || '', left: open.filter(q => q === must || q.must || q.req || q.last || worth(c, rec, q).n >= ENOUGH).length };
  const ranked = open.filter(q => !q.last).map(q => worth(c, rec, q)).sort((a, b) => b.n - a.n), best = ranked[0], left = ranked.filter(r => r.n >= ENOUGH).length;
  if (best && best.n >= ENOUGH) return { q: best.q, why: best.q.why || REASON[best.why.top] || 'It helps me choose between the options.', left: left + open.filter(q => q.last).length, n: best.n };
  const last = open.find(q => q.last); return last ? { q: last, why: last.why || '', left: open.filter(q => q.last).length } : null;
}
const skipped = (c, rec) => K.questionsFor(c).filter(q => !K.had(c, q.k) && !q.last);
// What an answer moved, in one short line.
function moved(a, b) {
  const up = [], dn = []; for (const w of ORDER) { const d = RANK[b.by[w].role] - RANK[a.by[w].role], s = b.by[w].s - a.by[w].s; if (d > 0 || s >= 1.4) up.push([w, s]); else if (d < 0 || s <= -1.4) dn.push([w, s]); }
  const f = l => and(l.sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, 2).map(([w]) => WAYS[w].low)); const p = a.js[0]?.p, q = b.js[0]?.p;
  return { up: f(up), down: f(dn), pat: q && p?.id !== q.id ? q.n : '' };
}
// What would change its mind: open questions, tests not done, and things that will change with time.
function flips(c, rec) {
  const now = weigh(c, rec), out = [], push = (g, x) => { if (g.n >= 1.2) out.push({ n: g.n, ...x }); };
  const tell = (after, big) => { const ch = ORDER.filter(w => (['load', 'stretch', 'press'].includes(w) || !big && ['hold', 'move'].includes(w) || after.main === w) && after.by[w].role !== 'none' && now.by[w].role !== 'none' && after.by[w].role !== now.by[w].role && !(after.by[w].role === 'later' && now.by[w].role === 'skip')).map(w => ({ w, d: RANK[after.by[w].role] - RANK[now.by[w].role], role: after.by[w].role })).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)); if (!ch.length) { const p = after.js[0]?.p; return p && p.id !== now.js[0]?.p.id ? `it would look more like this: ${p.n.toLowerCase()}` : ''; } const m = ch.find(x => x.role === 'main') || ch[0]; return `${WAYS[m.w].low} would ${m.role === 'main' ? 'become the main job' : m.d > 0 ? 'move up' : 'move down'}`; };
  for (const q of K.questionsFor(c)) if (!K.had(c, q.k) && !['limit', 'tried', 'age'].includes(q.k)) for (const o of optsOf(q, c)) { const a = weigh(withAnswer(c, q, o.v), rec), t = tell(a); if (t) push(gap(now, a), { k: q.k, q: K.askText(q, c), a: o.t, then: t }); }
  for (const [id, T0] of Object.entries(K.TESTS)) if (now.js.some(j => j.p.test === id) && !rec.tests.some(t => t.cid === c.id && t.id === id) && T0.pick && !didIt(c, id) && testOk(c, rec, id)) for (const [v, txt] of T0.pick) { const a = weigh(c, { ...rec, tests: [...rec.tests, { id, cid: c.id, flag: v, text: txt }] }), t = tell(a); if (t) push(gap(now, a), { test: id, q: `${T0.name} test`, a: txt, then: t }); }
  if (now.t !== 'low') { const d = { ...c, a: { ...c.a, settle: 'fast', rest: 'no' }, scores: [...c.scores, { pain: 2 }] }, a = weigh(d, rec), t = tell(a, 1); if (t) push({ n: 9 }, { time: 1, q: 'It calms down', a: and([c.scores.at(-1)?.pain > 2 && 'the worst is about 2 out of 10', c.a?.settle !== 'fast' && 'it settles within minutes', c.a?.rest !== 'no' && 'your nights are quiet'].filter(Boolean)), then: t }); }
  for (const q of K.questionsFor(c)) { const v = c.a?.[q.k]; if (q.many || q.last || !v || v === 'skip' || ['age', 'which'].includes(q.k)) continue; for (const o of optsOf(q, c)) if (o.v !== v && o.v !== 'unsure') { const a = weigh(withAnswer(c, q, o.v), rec); if (a.main && a.main !== now.main) push({ n: gap(now, a).n - 3 }, { k: q.k, was: 1, q: K.askText(q, c), a: q.k === 'since' && o.v === 'long' ? 'more than 3 months' : o.t, then: `I would start with ${WAYS[a.main].low}` }); } }
  const best = {}; for (const f of out.sort((a, b) => b.n - a.n)) best[f.k || f.test || 'time'] ||= f; return Object.values(best).slice(0, 3);
}

// Which home tests are fine for this person today. Hard efforts wait while it is fresh, flares easily, locks or may be a nerve or a bone.
const HARDTEST = ['heel_raise', 'chair_stand', 'balance', 'one_leg'];
// A question that already had them do the same thing. The test would only ask it again.
const SAMEAS = { neck_turn: ['same', 'less', 'unsure'], arm_raise: ['less'], knee_to_wall: ['same', 'less', 'unsure'] }, didIt = (c, id) => !!SAMEAS[id]?.includes(c.a?.short);
const TESTMOVE = { heel_raise: 'calf_raise', chair_stand: 'sit_to_stand', balance: 'balance', one_leg: 'balance', knee_to_wall: 'knee_to_wall', neck_turn: 'head_turns', arm_raise: 'wall_slide', arm_turnout: 'wall_slide' };
// One gate for every quick test and every hands-on check: what has to be answered before anything loads, stretches or presses this part. Returns the reason, or nothing.
const LIMBS = [['arm', 'shoulder'], ['hip', 'thigh', 'knee', 'shin']], reach = (a, b) => a === b || LIMBS.some(l => l.includes(a) && l.includes(b));
function noTest(c, rec) {
  if (rec.hold) return 'You were told to wait with exercise.'; const y = window.MEM?.needsYes?.(rec); if (y) return y.say; if (limitsOpen(rec)) return 'First I need to know which limits you were given.';
  if (boneOpen(c, rec)) return BONESAY(c); const b = looseBones(rec).find(o => reach(o.region, c.region)); return b ? BONESAY(b) : '';
}
function testOk(c, rec, id) {
  if (noTest(c, rec)) return false;
  const x = { c, rec, has: K.clues(c, rec), t: K.touch(c), pats: [] }, fr = !!fresh(x); if (rec.hold || TESTMOVE[id] && others(c, rec)(TESTMOVE[id]) || id === 'neck_turn' && c.a?.onset === 'sudden' || id === 'knee_to_wall' && (fr || bone(x) || boneWait(rec, c))) return false;
  return !HARDTEST.includes(id) || !(fr || x.t === 'high' || lockSign(x) || nerve(x) && !nerveSeen(x) || bone(x) || boneWait(rec, c) || rec.limits || ['limit', 'now'].includes(rec.health) || rec.stop && !rec.stop.cleared);
}

// ---------- 6. which exercises, and why not the others ----------
// way: what kind it is. hits: which sore directions it goes into. hard: 1 easy to 3 hard. ok: when a pressing or stretching move is safe to offer.
const MV = root.PROOF.MV;
// Every exercise and home test there is a record for. The newer ones are only looked up by name, to rule them out: nothing here ever picks from this list.
const ALL = { ...root.PROOF.SELF, ...root.PROOF.ALSO, ...root.PROOF.TESTED, ...MV }, NOACTS = new Set(), acts = id => (MV[id] ? root.PROOF.ACTS[id] : ALL[id]?.acts) || NOACTS, does = (id, ...l) => l.some(k => acts(id).has(k)), isTest = id => !!root.PROOF.TESTED[id];
const AIM = [[/shelf|overhead|reach/i, 'overhead'], [/press|push|bench/i, 'press'], [/stair/i, 'stairs'], [/squat|leg day/i, 'squat'], [/run|jump/i, 'run'], [/over my shoulder/i, 'turn'], [/lift|floor|bag/i, 'lift'], [/grip/i, 'grip'], [/walk/i, 'walk'], [/sit|desk|drive/i, 'sit']];
// If they named the exact exercise, that counts for that exercise, not just for its kind.
const NAMED = { band_row: /\brow(s|ing)?\b(?! machine)/i, light_raise: /\b(lateral|front|side|arm|delt) raises?\b/i, push_up_incline: /\b(push|press).?ups?\b/i, overhead_press: /\b((overhead|shoulder|military) press\w*|ohp)\b/i, band_turnout: /\b(external rotation\w*|turn.?outs?)\b/i, chin_tuck: /\bchin tucks?\b/i, glute_bridge: /\b(bridges?|hip thrusts?)\b/i, hip_hinge: /\b(dead ?lifts?|deadlifting|rdls?|good ?mornings?|hinges?)\b/i, split_squat: /\b(lunges?|split squats?|bulgarians?)\b/i, sit_to_stand: /(?<!split )\bsquat(s|ting)?\b/i, wall_sit: /\bwall sits?\b/i, step_up: /\bstep.?ups?\b/i, calf_raise: /\b(calf|heel) (raises?|drops?)\b/i, bird_dog: /\bbird.?dogs?\b/i, cat_camel: /\bcat.?(and.?)?(cow|camel)\b/i, doorway_stretch: /\bdoor(way| ?frame)?\b/i, hamstring_stretch: /\b(toe touch\w*|hamstring stretch\w*)\b/i, calf_stretch: /\bcalf stretch\w*\b/i, wall_slide: /\bwall slides?\b/i, walk: /\bwalk(s|ing)?\b/i };
const poolOf = (c, js) => { const top = js[0]?.p, plain = root.PROOF.PLAIN[c.region] || []; return [...new Set([...(top ? [...top.moves.high, ...top.moves.medium, ...top.moves.low] : plain), ...Object.keys(MV).filter(id => MV[id].r?.includes(c.region))])].filter(id => K.MOVES[id] && MV[id]); };
// ---- how hard the moves may be. It starts from how easily the spot flares, and from then on it moves one step at a time.
const dayOf = t => String(t || '').slice(0, 10), DAY = 864e5, onIt = (c, rec) => K.routineOf(rec, c.id);
// The level they are on now, since when, the pain they had when it began, and the pain to get back to.
function held(c, rec) { const r = onIt(c, rec); if (c.lvl) return { n: c.lvl, at: c.lvlAt || r?.at || c.at, pain: c.lvlPain ?? r?.from ?? null, now: c.lvlNow ?? c.lvlPain ?? r?.from ?? null, base: c.lvlBase ?? null }; return r ? { n: r.lvl || { high: 1, medium: 2, low: 3 }[r.touch] || 1, at: r.at, pain: r.from ?? null, now: r.from ?? null, base: null } : null; }
// A stress fracture that was found and has been cleared since.
const hadBreak = o => o.bone === 'healed' || !!o.hadBone && o.bone === 'ok';
const isBad = s => s.res.some(r => r.felt === 'bad') || ['sore', 'worse'].includes(s.next);
// Sessions for this problem since the level began, and the good ones since the last bad one.
function runOf(c, rec) {
  const h = held(c, rec), all = rec.sessions.filter(s => (s.cid ? s.cid === c.id : onIt(c, rec)?.id === s.rid) && (!h?.at || dayOf(s.at) >= dayOf(h.at)) && (!hadBreak(c) || dayOf(s.at) >= dayOf(c.boneAt)) && Date.now() - new Date(s.at).getTime() < 42 * DAY && (!(s.of > s.res.length * 2) || isBad(s))), good = all.slice(all.findLastIndex(isBad) + 1); return { all, good };
}
// Two good weeks: four or more sessions over ten days or more at this level, none too much and no worse the next morning. A bad one starts the count again.
const goodWeeks = (c, rec) => { const g = sinceBreak(runOf(c, rec).good); return g.length >= 4 && new Date(g.at(-1).at) - new Date(g[0].at) >= 10 * DAY; };
const ctx = (c, rec) => ({ c, rec, has: K.clues(c, rec), t: K.touch(c), pats: K.judge(c, rec).filter(j => j.n >= 2) }), levelOf = (c, rec) => level(c, rec, ctx(c, rec), triesFor(c, rec).map(t => ({ t, v: verdict(t) }))).n;
// ---------- time away: one rule for the routine of an issue, the general one and the plan of a goal ----------
// By the days since the last session of that plan. After two weeks the first session is about half as much, after six weeks it starts easy again. CSCCa and NSCA joint guidelines on return after inactivity, Strength and Conditioning Journal, June 2019 (nsca.com): breaks of two weeks and more, half the amount in the first week. Mujika and Padilla 2000 (10.2165/00007256-200030030-00001): after more than four weeks what was gained lately is gone.
// told: they said they would be away, so ten days are enough.
const AWAY = { some: 14, told: 10, long: 42 }, TRIP = /\b(holidays?|vacation|trip|travel\w*|cruise|camping|honeymoon|abroad|going away|be away|away (?:for|until|from|next))\b/i, isTrip = t => TRIP.test(t) && !/\b(?:love|like|hate|enjoy)\w* (?:to )?travel|\btravel\w* (?:a lot|often)|\b(?:last|two|three|\d+) years?\b/i.test(t);
const tripTold = (rec, from) => (window.MEM?.facts?.(rec, true) || []).some(n => !n.wrong && ['event', 'other', 'training', 'work', 'goal'].includes(n.kind) && isTrip(`${n.text} ${n.words || ''}`) && daysAgo(n.at) <= daysAgo(from) + 21);
// Only what came after the last long gap: a good session from before a break is no reason to add something now.
const sinceBreak = ss => { let i = ss.length - 1; while (i > 0 && daysAgo(ss[i - 1].at) - daysAgo(ss[i].at) < AWAY.some) i--; return ss.slice(Math.max(0, i)); };
const awaySay = n => n < 21 ? `${n} days` : n < 70 ? `${Math.round(n / 7)} weeks` : `${Math.round(n / 30.4)} months`;
// Makes a plan smaller once for each break, and says so in its note. Gives back 1 for a step back, 2 for an easy start, 0 when nothing changed.
function afterBreak(rec, r) {
  const last = r?.items?.length && rec.sessions.findLast(s => s.rid === r.id); if (!last) return 0; const n = daysAgo(last.at), told = n >= AWAY.told && tripTold(rec, last.at), k = n >= AWAY.long ? 2 : n >= (told ? AWAY.told : AWAY.some) ? 1 : 0; if (!k || r.away?.at === last.at && r.away.k >= k) return 0;
  if (k > 1) for (const [from, to] of Object.entries(r.took || {})) { const i = r.items.findIndex(x => x.id === to); if (i < 0 || !(ALL[to]?.hard > ALL[from]?.hard) || r.items.some(x => x.id === from)) continue; r.items[i] = { ...r.items[i], ...(r.had?.[from] || {}), id: from }; delete r.took[from]; const j = r.ids?.indexOf(to) ?? -1; if (j >= 0) r.ids[j] = from; } // a step up goes back to the one before it
  for (const x of r.items) { if (['press', 'stretch'].includes(ALL[x.id]?.way)) continue; delete x.ok; const mins = K.MOVES[x.id]?.mins; if (mins) { x.secs = Math.max(Math.min(300, x.secs), Math.round(x.secs * (k > 1 ? .5 : .75) / 60) * 60); continue; }
    x.sets = Math.max(1, k > 1 ? Math.min(2, x.sets - 1) : x.sets - 1); if (x.reps) x.reps = Math.max(Math.min(5, x.reps), Math.round(x.reps * (k > 1 ? .6 : .75))); else if (x.secs) x.secs = Math.max(Math.min(10, x.secs), Math.round(x.secs * (k > 1 ? .6 : .75) / 5) * 5); }
  r.away = { at: last.at, k }; r.note = `${told ? 'Welcome back from your time away. ' : ''}Your last session here was ${awaySay(n)} ago, so ${k > 1 ? 'you start easy again' : 'the first ones are smaller'}. After two good sessions it goes up again.`; delete r.news; return k;
}
// The first two sessions after a break: no next part of a plan yet.
const justBack = (rec, r) => !!r?.away && rec.sessions.filter(s => s.rid === r.id && s.at > r.away.at).length < 2;
// How hard the moves may be today: 1 easy to 3 hard, and why.
function level(c, rec, x, mine) {
  const open = rec.stop && !rec.stop.cleared, base = open ? 1 : { high: 1, medium: 2, low: 3 }[x.t];
  if (open) return { n: 1, say: `Too much while ${warnFrom(rec)} is still open.`, when: 'when that has been checked' };
  if (rec.limits) return { n: 1, base: 1, say: 'Too much for the limits you were given.', when: 'once they lift your limits' };
  if (nerve(x) && !nerveSeen(x)) return { n: 1, base: 1, say: 'Too much until your strength and feeling have been checked.', when: 'once ' + CHECKED };
  if (fresh(x)) return { n: 1, base: 1, say: 'Too much for a fresh strain.', when: 'after the first two weeks' };
  if (base === 1) return dunno(c) ? { n: 1, base: 1, say: 'Too much while I don’t know how it reacts.', when: 'once you tell me how fast it settles after a flare' } : { n: 1, base: 1, say: 'Too much while it flares this easily.', when: 'when ' + calm(c) };
  const low = mine.some(y => y.v.k === 'dose' && ['load', 'hold', 'move', 'stretch'].includes(y.t.way) || y.v.see && y.t.how === 'days'), n0 = low ? base - 1 : base, h = held(c, rec), { all, good } = runOf(c, rec), rough = all.length > 0 && !good.length, out = (n, say = low ? 'A step too hard after what happened last time.' : 'A step too hard for now.', when = 'after two good weeks of sessions') => ({ n: Math.max(1, Math.min(3, n)), base: n0, say, when });
  if (!h) return hadBreak(c) ? out(1, 'A step too hard right after a stress fracture.') : out(rough ? n0 - 1 : n0);
  // what they earned by doing the work stays theirs, as long as the answers behind it have not become worse
  const now = c.scores.at(-1)?.pain, stay = h.base != null && n0 >= h.base ? h.n : Math.min(n0, h.n), up = h.pain != null && now > h.pain, gw = goodWeeks(c, rec), can = !rough && !up && !boneWait(rec), calmer = n0 > h.n && daysAgo(h.at) >= 7 && !hadBreak(c) && (good.length >= 2 || h.pain != null && now != null && now < h.pain); // time alone is not a reason to go up
  const r = onIt(c, rec), run = r ? rec.sessions.filter(s => s.rid === r.id) : [], bads = run.length - 1 - run.findLastIndex(s => !isBad(s)), last = Math.min(daysAgo(h.at), daysAgo(rec.sessions.findLast(s => s.cid ? s.cid === c.id : r?.id === s.rid)?.at));
  if (h.now != null && now >= h.now + 2) return out(Math.min(stay, h.n - 1), 'A step too hard while the pain is going up.', 'when the pain is back down');
  if (bads >= 2) return out(Math.min(stay, h.n - 1), `A step too hard after ${bads} rough sessions in a row.`);
  if (last > AWAY.long) return out(Math.min(stay, h.n - 1), 'A step too hard after a few weeks off.');
  if (c.same) return out(Math.min(stay, h.n)); // one that fits, in place of one that was paused: never a step up on the quiet
  return out(can && gw ? h.n + 1 : can && calmer ? Math.min(n0, h.n + 1) : stay);
}
const soreOf = c => [].concat(c.a?.worse || []).filter(v => !['skip', 'none'].includes(v));
const wordOf = (c, v) => { const q = Q(c, 'worse'); return yours((optsOf(q, c).find(o => o.v === v)?.t || v).toLowerCase()); };
const SIDEOF = { front: ['quad_stretch', 'roll_thigh', 'thigh_squeeze'], back: ['hamstring_stretch', 'roll_hamstring', 'heel_dig'] };
// ---- one check that every plan goes through, whichever problem it is for: what everything else that is open says about this move.
const LEGHALF = ['back', 'hip', 'thigh', 'knee', 'shin'], TRUNK = ['neck', 'upback', 'back', 'chest', 'belly'];
const LOCKNO = new Set(['split_squat', 'step_up', 'hip_hinge', 'quad_stretch']), LOCKLIFT = /lunge|running|sprint|jump|squat|leg press/i, HEAVY = /squat|deadlift|lunge|press|dips|hip thrust|pull-ups|carries/i, worksOn = (id, region) => !!ALL[id]?.works?.includes(region);
// A bone that has just healed: easy steps only for six weeks, unless two good weeks have earned the next one sooner.
const healing = (o, rec) => hadBreak(o) && daysAgo(o.boneAt) < 42 && (isGone(o) || !(o.lvl > 1 && dayOf(o.lvlAt) >= dayOf(o.boneAt) && daysAgo(o.boneAt) > 9) && !goodWeeks(o, rec)), HEALED = o => `The bone in your ${spotOf(o)} has only just healed.`, NERVESAY = o => `Something may be irritating a nerve in your ${spotOf(o)}. Have your strength and feeling checked first.`, LOCKSAY = o => `Your ${spotOf(o)} catches or locks. Have that looked at first.`;
// Warnings that are still open, and whether a move works the part one of them is about.
const warnFrom = rec => { const o = (rec.complaints || []).find(o => o.id === (rec.stop?.cid || rec.stop?.room)); return o ? `the warning from your ${spotOf(o)}` : rec.stop?.src === 'record' ? 'the warning from your record' : 'your warning'; }, warnsOf = rec => rec.stop && !rec.stop.cleared ? [rec.stop, ...(rec.stop.also || [])].filter(s => !s.health) : [], warned = (rec, id) => warnsOf(rec).some(s => !s.region || worksOn(id, s.region)), WARNNO = rec => `No pressing or stretching there while ${warnFrom(rec)} is still open.`, WARNTILL = 'when that has been checked';
// ---- limits a professional gave them, in their own words. What I can read takes moves out. The words are also shown next to every plan, because I can read them wrong.
// Reading is only the first half: the app then shows what it read as ticks, and no plan starts until the person has said that is right.
const PART = { leg: '(?:legs?|foot|feet|ankles?|knees?|hips?|shins?|cal(?:f|ves)|heels?|thighs?|hamstrings?|quads?|glutes?|groin|achilles|lower body)', arm: '(?:arms?|shoulders?|wrists?|hands?|elbows?|biceps?|triceps?|forearms?|thumbs?|fingers?|upper body)', back: '(?:back|spine|lumbar)', neck: '(?:neck|head)', chest: '(?:chest|pecs?)', core: '(?:core|abs|belly|stomach|tummy)' };
const MINE = '(?:(?:my|the|that|this|your|either|both) )?(?:(?:left|right|bad|sore|injured|hurt|other|lower|low|upper) )*', rx = t => new RegExp(t);
// Said with no ban word at all, these still mean "not this one".
const LIMPLAIN = [
  ['none', rx(`\\b(?:complete|completely|total|full|strict|bed|absolute) ?rest\\b|\\bjust rest\\b|\\brest (?:completely|only|up)\\b|\\bdo nothing\\b|(?<!(?:need|have) to )\\brest (?:it|for|until|till|(?:a few|a couple of?) (?:days|weeks)|and)\\b(?!.{0,20}\\bbetween\\b)|\\bgive it a (?:rest|break)\\b|\\b(?:take|have|had|having|taking) (?:\\w+ )?(?:\\w+ )?(?:weeks?|months?|time|days) off\\b(?! (?:work|school))|\\btime off (?:training|exercise|the gym)\\b|\\b(?:to|she said|he said|they said|says|said) rest\\b(?! (?:my|the|that|this|your|day|days|between|a) ?)|^rest$`)],
  ['leg', rx(`\\bweight.?bear\\w*(?! (?:on|through|with) (?:my |the |that |your )?(?:left |right )?(?:hands?|arms?|wrists?|elbows?|shoulders?))|\\b(?:half|full|all|\\d+ ?(?:%|percent|kg|kilos?|lbs?|pounds?))(?: of)? (?:my |the |your |body)? ?weight (?:on|through) (?!my hand|my arm|my wrist)|\\b(?:keep|hold)\\w* ${MINE}${PART.leg} (?:still|up|raised|elevated)\\b|\\bgiv\\w* ${MINE}${PART.leg} a (?:rest|break)\\b|\\bnwb\\b|\\bcrutch\\w*|\\bwheelchair\\b|\\b(?:in|wear\\w*|with) (?:a |the |my |this )?(?:walking |moon |air ?)?boot\\b|\\bweight off (?:it|${MINE}${PART.leg})\\b|\\boff my feet\\b|\\brest(?:ing)? ${MINE}${PART.leg}\\b|\\b(?:leg|foot|ankle|knee)\\b[^.;]{0,20}\\b(?:cast|splint|brace|plaster|immobili[sz]\\w*)|\\b(?:cast|splint|brace|plaster)\\b[^.;]{0,16}\\b(?:leg|foot|ankle|knee)\\b`)],
  ['arm', rx(`\\bsling\\b|\\bweight.?bear\\w* (?:on|through|with) (?:my |the |that |your )?(?:left |right )?(?:hands?|arms?|wrists?|elbows?|shoulders?)\\b|\\b(?:keep|hold)\\w* ${MINE}${PART.arm} still\\b|\\bgiv\\w* ${MINE}${PART.arm} a (?:rest|break)\\b|\\bweight off ${MINE}${PART.arm}\\b|\\brest(?:ing)? ${MINE}${PART.arm}\\b|\\b(?:arm|wrist|hand|elbow|shoulder|thumb|finger)\\b[^.;]{0,20}\\b(?:cast|splint|brace|plaster|immobili[sz]\\w*)|\\b(?:cast|splint|brace|plaster)\\b[^.;]{0,16}\\b(?:arm|wrist|hand|elbow|shoulder|thumb|finger)\\b`)],
  ['neck', rx(`\\b(?:neck )?collar\\b(?! ?bone)|\\b(?:keep|hold)\\w* ${MINE}(?:neck|head) still\\b`)], ['back', rx('\\bcorset\\b|\\bback brace\\b|\\brest(?:ing)? (?:my|the|your) (?:lower |low )?back\\b')], ['core', rx('\\bhernia\\b')],
  ['knee', rx('\\bkeep\\w* (?:my|the|that|this|your|it)(?: left| right| bad| sore)? ?(?:knee|leg)? ?(?:locked |completely |totally |fully )?straight\\b|\\bknee (?:has to|must|should) (?:stay|be) straight\\b')],
];
// Read only in the part of a sentence that forbids something.
const LIMBAN = [
  ['none', /(?:^|\b(?:no|not|dont|cant|stop\w*|avoid\w*|without|zero|never|shouldnt|mustnt|nothing|wont|isnt|arent)\b)(?: (?:do|to|doing|any|all|kinds?|forms?|types?|sorts?|of|physical|more|form|be|allowed|let me|other))* ?\b(?:exercis\w*|training|train|work ?outs?|working out|work out|activity|activities)\b(?! (?:on|with|for|using) (?:my|the|that|this|your) )(?! (?:that|which|if|when|beyond|past|through|too)\b)(?![^,]*\b(?:more|longer|over|less) than\b)(?![^,]*\bover \d)/],
  ['leg', rx(`\\bus(?:e|ing) (?:of )?${MINE}${PART.leg}\\b|\\bweight on (?:that|this|the|my) (?:side|left|right)\\b|\\b${PART.leg} (?:exercis\\w*|work\\w*|day|days|training|stuff|moves|movements?|strength\\w*)\\b|\\b(?:exercis\\w*|us(?:e|ing)|load\\w*|train\\w*|work\\w*|mov(?:e|ing)|strain\\w*|weight|anything|nothing|stress|walk\\w*|step\\w*|stand\\w*) (?:(?:on|with|for|through|in|to|onto|out|involving|using) )*${MINE}${PART.leg}\\b|\\b(?:off|avoid\\w*|skip\\w*) ${MINE}(?:legs?|lower body|foot|feet|ankle|knee|hip|shin|calf|hamstring|quad|glutes)\\b(?! \\w+(?:s|es)\\b)|\\b(?:legs|lower body|leg day)\\b|\\bweight on it\\b`)],
  ['arm', rx(`\\bus(?:e|ing) (?:of )?${MINE}${PART.arm}\\b|\\b${PART.arm} (?:exercis\\w*|work\\w*|day|days|training|stuff|moves|movements?|strength\\w*)\\b|\\b(?:exercis\\w*|us(?:e|ing)|load\\w*|train\\w*|work\\w*|mov(?:e|ing)|strain\\w*|weight|anything|nothing|stress|lift\\w*|lean\\w*) (?:(?:on|with|for|through|in|to|onto|out|involving|using) )*${MINE}${PART.arm}\\b(?! (?:above|over|past|higher|up)\\b)|\\b(?:off|avoid\\w*|skip\\w*) ${MINE}(?:arms?|upper body|shoulder|wrist|hand|elbow)\\b(?! \\w+(?:s|es)\\b)|\\bupper body\\b`)],
  ['back', rx(`\\b${PART.back} (?:exercis\\w*|work\\w*|day|days|training|stuff|moves|movements?|extensions?)\\b|\\b(?:exercis\\w*|load\\w*|train\\w*|mov(?:e|ing)|strain\\w*|weight|anything|nothing|stress) (?:(?:on|with|for|through|in|to|involving|using) )*${MINE}${PART.back}\\b`)],
  ['neck', rx(`\\bneck (?:exercis\\w*|work\\w*|training|stuff|moves|movements?|rolls?|stretch\\w*)\\b|\\b(?:turn\\w*|mov\\w*|bend\\w*|tilt\\w*|twist\\w*|rotat\\w*|nod\\w*|anything|nothing|load\\w*|strain\\w*) (?:(?:with|on|for|to) )*(?:(?:my|the|your) )?(?:head|neck)\\b|\\bheadstand\\w*`)],
  ['squat', /\b(?:squat\w*|lung(?:e|es|ing)|leg press\w*|wall sits?|stairs?|step.?ups?|crouch\w*|deep (?:knee )?bend\w*)\b|\bbend\w* (?:my |the |that |this |your |it )?(?:left |right |bad |sore )?(?:knees?|legs?)\b/],
  ['knee', /\bdeep (?:knee )?bend\w*\b|\bbend\w* (?:my |the |that |this |your )?(?:left |right |bad |sore )?(?:knees?|legs?)\b|\bknee bend\w*/],
  ['kneel', /\bkneel\w*|\bon (?:my |your |all )?(?:hands and knees|fours|knees)\b|\bcrawl\w*/],
  ['calf', /\b(?:calf|calves|heel|achilles) (?:raises?|drops?|stretch\w*|work)\b|\btip ?toes?\b|\bon (?:my |your |the )?toes\b|\btoe raises?\b/],
  ['walk', /\blong(?:er)? walks?\b|\bwalk\w* (?:far|too (?:far|much|long)|long|a lot|(?:for )?(?:more|longer|over|further|past)\b)|\bhik\w+|\blong distances?\b/],
  ['stand', /\bstand(?:ing)?\b(?! still for hours)|\bon (?:my|your|the) feet\b|(?<!\blong )(?<!\blonger )\bwalk(?:ing|s)?\b(?! (?:far|too|long|a lot|for more|for longer|more|longer|over|further|past)\b)/],
  ['over', /\bover ?head\b|\b(?:above|over|past|higher than) (?:my |the |your )?(?:head|shoulders?|chest)\b|\breach\w*|\brais(?:e|ing) (?:my|the|that|your)\b|\bthrow\w*|\bserv(?:e|es|ing)\b/],
  ['push', rx(`\\b(?:push\\w*(?! through)|press(?:es|ing)?(?! on)|press.?ups?|bench\\w*|dips|planks?)\\b|\\b${PART.chest} (?:exercis\\w*|work\\w*|day|days|training|press\\w*)\\b`)],
  ['pull', /\b(?:pull\w*|row(?:s|ing)|chin.?ups?|hanging)\b/],
  ['bend', /\b(?:bend\w*|hing(?:e|es|ing)|pick\w* (?:\w+ ){0,4}(?:up|off)\b(?: off)?|stoop\w*|toe touch\w*)\b(?! (?:my |the |that |this |your |it )?(?:left |right |bad |sore )?(?:knees?|legs?|elbows?|wrists?|arms?|neck|head))/],
  ['twist', /\b(?:twist\w*|rotat\w*|turning)\b(?! (?:my |the |your )?(?:head|neck))/],
  ['core', /\b(?:core|abs|ab work|sit.?ups?|crunch\w*|planks?|strain(?:ing)?(?! (?:my|the) (?:leg|arm|knee|neck)))\b|\b(?:belly|stomach|tummy) (?:exercis\w*|work)\b/],
  ['lie', /\b(?:ly(?:ing|e)|lie|lay(?:ing)?)(?: flat| down)*(?: on)? (?:my |the |your )?(?:back|flat)\b|\bly(?:ing)? flat\b|\bflat on (?:my|the) back\b/],
  ['stretch', /\bstretch\w*\b/], ['press', /\b(?:massag\w*|roll(?:er|ers|ing)?|foam|deep tissue|pressure on|pressing on|press on|trigger points?|massage gun)\b/],
  ['grip', /\b(?:grip\w*|carry\w*|carrie\w*|holding (?:weights?|things|heavy))\b/],
  ['lift', /\b(?:lift\w*|weights?(?! (?:on|through|in|off|bear\w*)\b)|heavy|gym|strength (?:work|training)|barbells?|dumbbells?|kettlebells?|pick\w* (?:\w+ ){0,4}up)\b/], ['arch', /\b(?:arch\w*|lean\w* back\w*|bend\w* back\w*|extend\w* my back|back extensions?|look\w* up|tilt\w* (?:my |the )?head back)\b/],
  ['impact', /\b(?:run|runs|running|jog\w*|jump\w*|sprint\w*|hop\w*|skipping|impact|plyo\w*|sports?|football|soccer|basketball|tennis|hockey|contact|crossfit|hiit|strenuous|intense|vigorous|hard (?:exercise|training|stuff|workouts?)|nothing (?:too )?(?:hard|strenuous|intense))\b/],
];
// "Bending" with a body part next to it, in any order, is about that part and never about bending forward: "no bending of the knee", "bend my hip past 90", "dont let the elbow bend".
const BPARTS = [['knee', /^(knees?|legs?)$/, ['squat', 'knee']], ['hip', /^hips?$/, ['hip']], ['arm', /^(elbows?|wrists?|arms?|hands?|fingers?|thumbs?|shoulders?)$/, ['arm']], ['neck', /^(neck|head|chin)$/, ['neck']], ['foot', /^(ankles?|foot|feet|toes?)$/, ['calf']], ['back', /^(back|spine|waist|trunk|body)$/, ['bend']]];
const BP = '(?:knees?|legs?|hips?|elbows?|wrists?|arms?|hands?|fingers?|thumbs?|shoulders?|neck|head|chin|ankles?|foot|feet|toes?|back(?!ward)|spine|waist|trunk|body)', BFILL = '(?: (?:of|in|with|at|on|the|my|your|that|this|his|her|its|it|left|right|both|bad|sore|injured|operated|affected|new|other|deep|deeply|too|much|far|fully|lower|upper|joint))*', BWORD = '(?:bend(?:s|ing)?|bent|flex(?:es|ing|ion|ed)?|curl(?:ing)? up)';
const BENDPART = new RegExp(`\\b${BWORD}${BFILL} (${BP}(?:(?: ?,| and| or| &| nor)+(?: (?:my|the|left|right))* ${BP})*)\\b(?: joint)?(?! ?(?:raises?|curls?))|\\b(${BP}) (?:joint |to |not |is |too |from |fully |past \\S+ )*${BWORD}\\b(?: over\\b)?`, 'g');
function bendParts(s) { const l = []; const rest = s.replace(BENDPART, (m, a, b) => { for (const w of (a || b).match(new RegExp(BP, 'g')) || []) { const k = BPARTS.find(([, re]) => re.test(w)); if (k) l.push(...k[2]); } return ' '; }); return { l, rest }; }
// "My hip must not bend past 90": the part stands before the "not", so it is taken along.
const subjOf = (p, i) => { const q = p.slice(i), w = new RegExp(`\\b${BWORD}\\b`).test(q) && !bendParts(q).l.length && p.slice(0, i).match(new RegExp(`\\b${BP}\\b`, 'g'))?.at(-1); return w ? `no ${w} bending` : q; };
// Which boxes say something about a part. A part that was named in what is forbidden, with none of its boxes ticked, was not understood: the card says so and asks.
const COVER = [['leg', /\b(leg|thigh|calf|calves|shin|ankle|foot|feet|heel|toes?)\b/, ['leg', 'stand', 'squat', 'knee', 'calf', 'walk', 'impact', 'kneel', 'hip']], ['knee', /\bknees?\b/, ['leg', 'stand', 'squat', 'knee', 'kneel', 'impact']], ['hip', /\bhips?\b/, ['leg', 'hip', 'stand', 'squat', 'impact', 'bend']], ['arm', /\b(arms?|elbows?|wrists?|hands?|thumbs?|fingers?)\b(?! and knees)/, ['arm', 'push', 'pull', 'grip', 'lift', 'over']], ['shoulder', /\bshoulders?\b(?! (?:height|level|width))/, ['arm', 'over', 'push', 'pull', 'lift']], ['neck', /\b(neck|head)\b/, ['neck', 'over', 'arch', 'lift']], ['back', /\b(?:lower back|upper back|my back|the back|your back|spine)\b/, ['back', 'bend', 'twist', 'lift', 'arch', 'core', 'lie']]];
const missIn = (b, hit) => ['none', 'own', 'walkonly', 'gentle'].some(k => hit.has(k)) ? [] : COVER.filter(([, re, l]) => re.test(b) && !l.some(k => hit.has(k)) && ![...hit].some(k => /^[mg]:/.test(k))).map(([, re]) => b.match(re)[0]);
const limMiss = (text, regions) => readLimits(text, regions).miss || [];
const BANW = /\b(?:refrain\w*|leav(?:e|ing) out|cut out|keep out|no|not|non|never|avoid\w*|without|stop\w*|nothing|nil|zero|cant|cannot|dont|doesnt|isnt|arent|wont|shouldnt|mustnt|skip(?:ping)?|quit|(?:stay|keep|staying|keeping) (?:off|away from|clear of)|lay(?:ing)? off|hold(?:ing)? off|off|banned|ban|restrict\w*|forb\w+|against|leave(?=[^,]* alone)|give up)\b/;
const BANAFTER = /\b(?:(?:not|isnt|arent|never) (?:yet )?(?:allowed|ok|okay|good|safe|permitted)|banned|forbidden|off limits|out of bounds|are out|is out|a no|no go|off the table|on hold|(?:have|has) to (?:wait|stop)|must (?:wait|stop))\b/;
const ONLYW = /\b(?:only|just|nothing but|nothing except|nothing other than|nothing more than|stick(?:ing)? to|limited to)\b/;
const limText = t => String(t || '').toLowerCase().replace(/['’‘`]/g, '').replace(/\bcan not\b/g, 'cant').replace(/\bdo not\b/g, 'dont').replace(/\s*\n+\s*/g, '. ').replace(/\s+/g, ' ').trim();
// Things they said are fine never count as forbidden: "no running, walking is fine", "squats are ok", "i can still swim".
const FINE = /(^|[,.;:!]|\b(?:and|but|or|though)\b)\s*((?:(?!(?:no|not|never|nothing|dont|cant|avoid|stop|without)\b)[\w-]+ ){1,5}?)(?:is|are|was|were)(?: still| totally| all| both)? (?:fine|ok|okay|allowed|good|alright|safe)\b/g, FINE2 = /\b(?:i|you|we) (?:can|may|could|am allowed to|m allowed to|should) (?:still |keep |do )?(?!only\b|just\b|not\b)[^,.;!]*?(?=$|[,.;!]|\bbut\b)/g;
// The body area that is sore helps when the words name none: "im in a cast", "mustnt load the tendon".
function readLimits(text, regions = []) {
  const t = limText(text).replace(FINE, '$1 ; ').replace(FINE2, ' ; '), out = new Set(), ban = [], only = [];
  for (const [k, re] of LIMPLAIN) if (re.test(t)) out.add(k);
  if (/\b(?:cast|splint|brace|plaster|immobili[sz]\w*)\b/.test(t) && !['leg', 'arm', 'back', 'neck'].some(k => out.has(k))) { const leg = regions.some(r => ['hip', 'thigh', 'knee', 'shin'].includes(r)), arm = regions.some(r => ['arm', 'shoulder'].includes(r)); if (leg || !arm) out.add('leg'); if (arm || !leg) out.add('arm'); }
  for (const s of t.split(/[.;!?]+/)) { let st = '';
    const ps = s.split(/(,|\bbut\b|\bthough\b|\bhowever\b|\bexcept(?: for)?\b|\bapart from\b|\bother than\b|\bbesides\b|\baside from\b|\bthen\b|\bbecause\b|\bwhile\b|\buntil\b|\btill\b|\bwhen\b)/);
    for (let i = 0; i < ps.length; i += 2) { const p = ps[i].trim(), j = ps[i - 1] || ''; if (!p) continue;
      if (/^(?:except|apart|other|besides|aside)/.test(j) || j === 'but' && /\b(?:nothing|no exercises?|not anything)$/.test((ps[i - 2] || '').trim())) { only.push(p); st = 'only'; const q = ban.pop(); if (q && !/\b(?:nothing|exercis\w*|train\w*|anything)\b/.test(q)) ban.push(q); else if (q) out.delete('none'); continue; }
      if (/^(?:until|till|because|while|when)$/.test(j)) continue; // the time or the reason, not the thing
      const o = p.match(ONLYW), b = p.search(BANW), after = BANAFTER.test(p);
      if (o && !(b >= 0 && b < o.index && !/\bnothing (?:but|except|other|more)/.test(o[0]) && !/^not allowed/.test(p.slice(b)))) { if (b > o.index && !/^nothing/.test(o[0])) { ban.push(p.slice(b)); st = 'ban'; } else { only.push(p.replace(ONLYW, ' ')); st = 'only'; } continue; }
      if (after) { ban.push('no ' + p); st = 'ban'; continue; }
      if (b >= 0) { ban.push(subjOf(p, b)); st = 'ban'; continue; }
      if (st === 'ban' && p.split(' ').length <= 6 && !/\b(?:is|are|can|may|should|please|ok|fine|i|im|my (?:doctor|physio))\b/.test(p)) ban.push('no ' + p); else if (st === 'only') only.push(p); else st = ''; } }
  const miss = [], plain0 = [...out]; for (const b0 of ban) { if (/\b(?:dont|doesnt|didnt|not) (?:need|have) to\b/.test(b0)) continue; const bp = bendParts(b0), b = b0, hit = new Set(bp.l); for (const [k, re] of LIMBAN) if (re.test(['bend', 'knee', 'squat', 'neck', 'arm', 'leg', 'arch'].includes(k) ? bp.rest : b)) hit.add(k); for (const k of hit) out.add(k); for (const k of plain0) hit.add(k); for (const id in NAMED) if (id !== 'walk' && NAMED[id].test(b)) hit.add('m:' + id); for (const n in LIFTRE) if (LIFTRE[n].test(b)) hit.add('g:' + n); miss.push(...missIn(b, hit)); for (const id in NAMED) if (id !== 'walk' && NAMED[id].test(b)) out.add('m:' + id); for (const n in LIFTRE) if (LIFTRE[n].test(b)) out.add('g:' + n);
    if (/\btendon\b/.test(b)) { if (regions.some(r => ['arm', 'shoulder'].includes(r))) out.add('arm'); else out.add('leg'); } }
  if (only.length) { const o = only.join(' , ');
    if (/\b(?:exercis\w*|moves?|stuff|things?|program\w*|sheet|plan|ones|what|whatever|routine|physio\w*|rehab)\b[^,]*\b(?:gave|given|give|showed|shown|told|set|prescribed|wrote|from)\b|\b(?:his|her|hers|their|theirs|physio\w*|rehab|pt|prescribed) (?:exercis\w*|program\w*|sheet|plan|moves|stuff|routine|work)\b/.test(o)) out.add('own');
    else { const up = /\b(?:upper body|arms?|chest)\b/.test(o), low = /\b(?:lower body|legs?)\b/.test(o), str = /\b(?:stretch\w*|mobility|yoga|range of motion|gentle mov\w*)\b/.test(o), walk = /\bwalk\w*/.test(o), other = /\b(?:swim\w*|pool|water|aqua\w*|cycl\w*|bik(?:e|ing)|spin|rowing|elliptical|isometric\w*)\b/.test(o);
      if (up && !low) out.add('leg'); else if (low && !up) out.add('arm'); else if (str) out.add('gentle'); else if (walk) out.add('walkonly'); else if (other) out.add('own'); } }
  if (out.has('none') && [...out].some(k => ['walkonly', 'gentle', 'own'].includes(k))) out.delete('none'); const done = [...out]; if (miss.length) done.miss = [...new Set(miss)]; return done;
}
// What the ticks on the card say. The person has the last word: once they have confirmed, the ticks count and the words are only shown.
const LIMWAY = [
  ['Legs', [['leg', 'Weight on my leg, or leg exercises'], ['squat', 'Squats, lunges or stairs'], ['knee', 'Bending my knee'], ['hip', 'Bending my hip far, like knee to chest'], ['kneel', 'Kneeling'], ['calf', 'Going up on my toes, or calf stretches'], ['stand', 'Standing or walking'], ['walk', 'Long walks'], ['impact', 'Running, jumping or sport']]],
  ['Arms', [['arm', 'Using my arm or leaning on it'], ['over', 'Reaching above shoulder height'], ['push', 'Pushing or pressing'], ['pull', 'Pulling or rowing'], ['grip', 'Gripping or carrying'], ['lift', 'Lifting weights']]],
  ['Neck, back and belly', [['neck', 'Moving my neck'], ['back', 'Back exercises'], ['bend', 'Bending forward'], ['twist', 'Twisting'], ['core', 'Straining my belly'], ['lie', 'Lying on my back'], ['arch', 'Leaning back or looking up'], ['stretch', 'Stretching'], ['press', 'Rolling or hard pressing']]],
  ['Everything except…', [['walkonly', 'Only easy walking is allowed'], ['gentle', 'Only walking and gentle stretching are allowed'], ['own', 'Only what they gave me is allowed'], ['none', 'No exercise at all for now']]],
];
const LIMNAME = Object.fromEntries(LIMWAY.flatMap(x => x[1])), limName = k => LIMNAME[k] || (k.startsWith('m:') ? K.MOVES[k.slice(2)]?.name : k.startsWith('g:') ? k.slice(2) : '') || '';
const limC = new Map(), limitsOf = rec => { const l = rec.limits; if (!l) return []; if (l.ok) return (l.no || []).filter(k => k !== 'none'); if (!limC.has(l.text)) limC.set(l.text, readLimits(l.text)); return [...new Set([...(l.no || []), ...limC.get(l.text)])].filter(k => k !== 'none'); }, LEGS4 = ['hip', 'thigh', 'knee', 'shin'];
const limitsOpen = rec => !!rec.limits && !rec.limits.ok, KNEELS = new Set(['cat_camel', 'bird_dog', 'rock_back', 'hip_flexor_stretch']), ONHANDS = new Set(['cat_camel', 'bird_dog', 'rock_back']), onHands = id => ONHANDS.has(id) || !MV[id] && acts(id).has('hands'), is = (...l) => id => l.includes(id);
const LIMMOVE = {
  none: () => true, own: () => true, walkonly: id => id !== 'walk', gentle: id => !(id === 'walk' || ['move', 'stretch'].includes(MV[id].way)), impact: () => false, walk: is('walk'),
  leg: id => onFeet(id) || LEGS4.some(r => worksOn(id, r)) || KNEELS.has(id), arm: id => ['arm', 'shoulder'].some(r => worksOn(id, r)) || ONHANDS.has(id), stand: id => onFeet(id),
  hip: is('knee_hug', 'rock_back', 'sit_to_stand', 'hip_hinge', 'hamstring_stretch', 'split_squat', 'step_up', 'wall_sit', 'cat_camel', 'bird_dog', 'hip_flexor_stretch', 'sole_stretch'),
  squat: is('sit_to_stand', 'wall_sit', 'split_squat', 'step_up'), knee: is('quad_stretch', 'heel_slide', 'rock_back', 'knee_hug', 'glute_bridge', 'hip_flexor_stretch', 'cat_camel', 'bird_dog', 'sit_to_stand', 'wall_sit', 'split_squat', 'step_up', 'heel_dig', 'pillow_squeeze', 'sole_stretch', 'roll_upper_back', 'hamstring_stretch', 'roll_hamstring', 'roll_calf', 'ball_glute', 'knee_to_wall'), kneel: id => KNEELS.has(id), calf: is('calf_raise', 'heel_hold', 'calf_stretch', 'knee_to_wall'),
  over: is('overhead_press', 'wall_slide', 'light_raise', 'doorway_stretch', 'stick_turnout'), push: id => ['wall_press', 'push_up_incline', 'overhead_press'].includes(id) || worksOn(id, 'chest') && MV[id].way !== 'press', pull: is('band_row', 'band_turnout'), bend: is('hip_hinge', 'cat_camel', 'knee_hug', 'rock_back', 'hamstring_stretch', 'sit_to_stand'),
  neck: id => worksOn(id, 'neck') || ['wall_slide', 'overhead_press'].includes(id), back: id => worksOn(id, 'back') && id !== 'walk' || worksOn(id, 'upback'), lie: is('glute_bridge', 'knee_hug', 'heel_slide', 'hamstring_stretch', 'heel_dig', 'thigh_squeeze', 'pillow_squeeze', 'roll_upper_back'),
  arch: is('cat_camel', 'chair_extension', 'glute_bridge', 'roll_upper_back', 'overhead_press'), twist: is('head_turns', 'stick_turnout', 'band_turnout', 'cross_body'), core: id => worksOn(id, 'belly') || ['bird_dog', 'glute_bridge', 'cat_camel'].includes(id), stretch: id => MV[id].way === 'stretch', press: id => MV[id].way === 'press', grip: is('wrist_hold', 'wrist_lower', 'band_row', 'hip_hinge'), lift: is('wrist_lower', 'hip_hinge', 'light_raise', 'overhead_press'),
};
const LIMLIFT = { hip: /squat|lunge|deadlift|leg press|row|cycling/i, arch: /overhead|hip thrust|deadlift|bench/i, none: /./, own: /./, walkonly: /./, gentle: /./, impact: /running|sprint|jump/i, walk: /running|sprint|jump/i, leg: /squat|lunge|leg|running|sprint|jump|deadlift|carries|hip thrust|calf|cycling|swim/i, arm: /press|dips|raise|row|pull|curl|carries|deadlift|swim/i, stand: /squat|lunge|running|sprint|jump|deadlift|carries|calf/i, squat: /squat|lunge|leg press|step/i, knee: /squat|lunge|leg press|cycling|running|sprint|jump|deadlift/i, kneel: /lunge/i, calf: /running|sprint|jump|calf/i, over: /overhead|raise|pull-ups|swim/i, push: /bench|overhead press|dips|push/i, pull: /row|pull/i, bend: /deadlift|row|squat/i, neck: /shrug|carries|overhead|row|pull|deadlift|squat/i, back: /deadlift|squat|row|carries|overhead/i, lie: /bench|hip thrust/i, twist: /swim|golf/i, core: /squat|deadlift|press|carries|row|pull|sprint|jump/i, grip: /deadlift|row|pull|curl|carries/i, lift: /squat|deadlift|press|raise|row|curl|carries|dips|thrust|pull-ups/i };
// The same limits, read from what an exercise does to the body. The newer exercises and the tests have only these; in a goal plan the older ones answer to both.
const LIMACT = {
  none: () => true, own: () => true, walkonly: id => id !== 'walk', gentle: id => id !== 'walk' && !(['move', 'stretch'].includes(ALL[id].way) && ALL[id].hard === 1 && !does(id, 'weight')), impact: id => does(id, 'jar', 'fast'), walk: id => id === 'walk' || does(id, 'long', 'jar'),
  leg: id => does(id, 'stands', 'kneel', 'toes') || LEGS4.some(r => worksOn(id, r)), arm: id => ['arm', 'shoulder'].some(r => worksOn(id, r)) || does(id, 'hands', 'grip'), stand: id => does(id, 'stands'), hip: id => does(id, 'deephip', 'squat'), squat: id => does(id, 'squat'), knee: id => does(id, 'knee', 'deep', 'squat', 'kneel'), kneel: id => does(id, 'kneel'), calf: id => does(id, 'calf', 'jar'),
  over: id => does(id, 'over', 'hang'), push: id => does(id, 'push', 'hands'), pull: id => does(id, 'pull', 'hang'), grip: id => does(id, 'grip', 'hang'), lift: id => does(id, 'weight', 'heavy', 'spine'), neck: id => worksOn(id, 'neck') || does(id, 'over', 'headlow'), back: id => id !== 'walk' && ['back', 'upback'].some(r => worksOn(id, r)), bend: id => does(id, 'round', 'hinge', 'spine', 'squat'), twist: id => does(id, 'twist'),
  core: id => worksOn(id, 'belly') || does(id, 'brace', 'situp'), lie: id => does(id, 'flat'), arch: id => does(id, 'arch', 'over'), stretch: id => ALL[id].way === 'stretch', press: () => false,
};
const limitNo = (rec, id, goal) => limitsOf(rec).some(k => k === 'm:' + id || MV[id] && LIMMOVE[k]?.(id) || (goal || !MV[id]) && (LIMACT[k]?.(id) || k.startsWith('g:') && !!ALL[id].lift && kin(k.slice(2), ALL[id].lift))), limitLift = (rec, n) => limitsOf(rec).some(k => LIMLIFT[k]?.test(n) || k === 'g:' + n || k.startsWith('m:') && NAMED[k.slice(2)]?.test(n)), LIMSAY = 'The limits you were given rule this one out.';
// On hands and knees the wrist, the shoulder and the knee carry the body.
const leans = (id, o) => (onHands(id) || ['roll_thigh', 'roll_hamstring', 'roll_calf'].includes(id)) && ['arm', 'shoulder', 'knee'].includes(o.region);
const DOS = ['Pause', 'Change', 'Keep'], strictest = l => l.filter(Boolean).reduce((a, b) => !a || DOS.indexOf(b[0]) < DOS.indexOf(a[0]) ? b : a, null);
// ---------- goal plans and home tests ----------
// The rules in others() judge every exercise, the older and the newer ones alike. These come on top, for what only goal plans and tests ask of a body: jumping, running, hanging, carrying, heavy bars, and all somebody has.
// What is known about the whole person counts here too, also when only the goal itself tells it: whoever picks a pregnancy goal is pregnant, whoever picks a goal for a new hip has one.
const stood = id => STAND.has(id) || !MV[id] && acts(id).has('stands'), ARMHALF = ['neck', 'shoulder', 'arm', 'upback', 'chest'], lockTurns = id => does(id, 'deep', 'jar', 'squat', 'one') || worksOn(id, 'knee') && ALL[id].hard > 1;
// A jump or a run goes through all of these. The parts next to a sore one carry its load too.
const JARS = ['shin', 'knee', 'thigh', 'hip', 'back', 'belly', 'neck', 'chest', 'upback'], NEXTTO = { shin: ['knee'], knee: ['thigh', 'shin'], thigh: ['knee', 'hip'], hip: ['thigh', 'back'], back: ['hip', 'upback', 'belly'], belly: ['back', 'hip'], upback: ['neck', 'shoulder', 'back', 'chest'], neck: ['shoulder', 'upback'], shoulder: ['neck', 'arm', 'upback', 'chest'], arm: ['shoulder'], chest: ['shoulder', 'upback'] };
// What somebody says sets a spot off, as something an exercise does. It counts wherever the exercise is aimed: lifting strains a belly although nobody calls it a belly exercise.
const SETSOFF = { lift: ['weight', 'heavy', 'spine'], cough: ['brace', 'situp', 'spine', 'heavy'], breath: ['brace', 'sweat', 'heavy'], situp: ['situp', 'brace'], bend: ['round', 'hinge', 'spine'], hinge: ['hinge'], arch: ['arch'], run: ['jar'], jump: ['jar'], sprint: ['jar', 'fast'], first: ['jar'], walk: ['jar', 'long'], squat: ['squat', 'deep'], stairs: ['one', 'squat', 'jar'], uneven: ['one', 'jar'], overhead: ['over', 'hang'], press: ['push', 'hands'], all: ['over', 'hang', 'push', 'pull', 'hands'], behind: ['behind'], grip: ['grip', 'hang'], type: ['hands'], lying: ['side'], up: ['headlow', 'over'], socks: ['deephip'], stand: ['jar', 'long'], twist: ['twist'], turn: ['twist'] }, setsOff = (o, k) => k === 'twist' && ['knee', 'arm'].includes(o.region) ? o.region === 'knee' ? ['jar', 'one'] : [] : k === 'turn' && o.region !== 'neck' ? ['twist'] : SETSOFF[k] || [];
const PLACES = { shoulder: /shoulders?|rotator|cuff|collar ?bone|(?<!hip )labrum(?!.*\bhip)/, neck: /\bneck|cervical/, upback: /upper back|\bribs?\b/, chest: /chest|\bribs?\b|breast|\bheart|bypass|lumpectomy|mastectomy/, arm: /\barms?\b|elbow|wrist|\bhands?\b|finger|thumb|carpal|forearm|\b(?:bi|tri)ceps/, belly: /belly|stomach|hernia|appendi|gall ?bladder|c.?section|caesarean|abdom|bowel|womb|hysterect|spleen|prostate|kidney|tummy/, back: /\b(?:my|the|low|lower) back\b|spin(?:e|al)|lumbar|dis[ck]s?\b/, hip: /\bhips?\b|groin|pelvi/, thigh: /thigh|hamstring|\bquads?\b|femur/, knee: /knee|\b[amp]cl\b|menisc/, shin: /\bshins?\b|ankle|\bfoot\b|\bfeet\b|heel|achilles|\bcal(?:f|ves)\b|\btoes?\b|bunion|tibia/ };
const placesIn = t => Object.keys(PLACES).filter(r => PLACES[r].test(String(t || '').toLowerCase()));
// How many weeks along, as far as they said. null: no idea.
const FLATNO = 'In pregnancy I leave out lying flat on your back after the first three months.'; // one line for goal plans and issue routines (others)
function bumpWeeks(rec) { const l = (window.MEM?.risksOf?.(rec).baby || []).map(n => { const s = `${n.text} ${n.words || ''}`.toLowerCase(), m = s.match(/\b(\d{1,2}) ?(week|wk|month)s?\b/), w = m ? +m[1] * (m[2] === 'month' ? 4.35 : 1) : /\bfirst trimester\b/.test(s) ? 8 : null; return w == null ? null : w + Math.max(0, daysAgo(n.at)) / 7; }).filter(w => w != null); return l.length ? Math.max(...l) : null; }
const careOf = g => root.GOALPLAN?.CARE?.[g?.goal], titleOf = g => root.KB?.goals?.goals[g.goal]?.n || g.n, OPDAYS = 92;
// Operations that are still in their first weeks. How many weeks that is depends on what was done (OPS in health.js): a hand six weeks, a belly twelve, a joint three months.
const firstOps = (rec, l = [], ago, txt) => root.HEALTH ? root.HEALTH.firstOps(rec, l).map(x => ({ l: x.o?.parts?.length ? x.o.parts : placesIn(txt(x.n)), weeks: x.d / 7, till: x.o?.first <= 45 ? 'six weeks' : x.o?.first <= 62 ? 'two months' : '' })) : l.filter(n => ago(n) <= OPDAYS).map(n => ({ l: placesIn(txt(n)), weeks: ago(n) / 7 }));
// What the path of this goal names up to now, with the week of the path in which each one comes in.
function ownOf(g) { const m = new Map(); let w = 0; for (const p of g ? (root.KB?.goals?.goals[g.goal]?.path || []).slice(0, (g.step || 0) + 1) : []) { for (const id of p.ex) if (!m.has(id)) m.set(id, w); w += p.weeks || 4; } return m; }
// Everything about the whole person that rules exercises out, read once for each question.
function bodyOf(rec, goal) {
  const M = window.MEM, R = M?.risksOf?.(rec) || {}, ago = n => window.THINK?.agoOf?.(n) ?? daysAgo(n.at), txt = n => `${n.text} ${n.words || ''}`, open = (rec.goals || []).filter(g => g.st === 'on'), mine = goal?.goal ? goal : null, known = [...open, ...(mine && !open.some(g => g.id === mine.id) ? [mine] : [])].map(g => ({ g, c: careOf(g) })).filter(x => x.c), early = x => (x.g.step || 0) < (x.c.free ?? 0), w = bumpWeeks(rec);
  return {
    baby: !!R.baby || known.some(x => x.c.baby), flat: w == null || w >= 13, // from the middle third on, and when nobody said how far
    frail: !!(R.bones || R.steroid), blood: !!R.blood, heart: !!R.heart || known.some(x => x.c.heart), cancer: (R.cancer || []).some(n => ago(n) < 1825) || known.some(x => x.c.cancer), young: !!M?.minor?.(rec), light: !!M?.minor?.(rec) || eatsSaid(rec) || !!R.baby || known.some(x => x.c.baby),
    ops: [...firstOps(rec, R.op, ago, txt), ...known.filter(x => x.c.op && (early(x) || x.g === mine)).map(x => ({ l: [x.c.op], g: x.g, late: !early(x) }))],
    hurt: (R.hurt || []).filter(n => ago(n) < 14).map(n => placesIn(txt(n))), back: known.filter(x => x.c.rest && early(x)), team: known.some(x => (x.c.heart || x.c.cancer) && early(x)),
    own: ownOf(mine), mine,
  };
}
// Told once, an eating disorder stays known after its warning is closed. goals.js writes it down (rec.risks.eat); it goes only when the person takes it off their page.
const EATS = /\b(anorexi\w*|bulimi\w*|eating disorder\w*|orthorexi\w*|purging)\b/i, EATWHY = /^(Thank you for telling me\. What you describe matters more|You eat very little on purpose)/;
function eatsSaid(rec) {
  const x = rec.risks?.eat; if (x && !x.off) return true; const since = x?.off ? x.w || 0 : 0, s = rec.stop ? [rec.stop, ...(rec.stop.also || [])] : [];
  return s.some(q => q.level === 'eating' && (q.t || 1) > since) || !since && (rec.closed || []).some(k => EATWHY.test(k)) || (rec.notes || []).some(n => EATS.test(n.text || '') && (n.t || 1) > since && !isPast(n));
}
const isPast = n => n.gone || n.off || n.status === 'ended';
function goalRules(rec, goal, l, no) {
  let B = null; const last = o => +(window.MEM?.lastGiven?.(rec, o)?.n ?? o.scores?.at(-1)?.pain ?? 0) || 0;
  return (id, v) => {
    B ||= bodyOf(rec, goal); const own = B.own.has(id), T = isTest(id), tough = v.hard > 1;
    // Under 18: bones and tendons still grow, and the tests and numbers are those of grown-ups.
    if (B.young && (does(id, 'heavy') || does(id, 'max') && !does(id, 'allout') || root.KB?.tags?.[id]?.level > 2 || T && tough)) return no('You are under 18, so nothing heavy, and no tests of all you can do.', 'with a coach or physio next to you', 'young');
    // Talk of weight, fat and food helps nobody who is pregnant, growing or was ill from it.
    if (B.light && does(id, 'body')) return no('I leave out measuring weight, fat and food for you.', '', 'body');
    // A pregnancy: falls, straining and pressure on the belly. Flat on the back the womb can press on the big vein, from the middle third on.
    if (B.baby && (does(id, 'jar', 'fast', 'fall', 'heavy', 'hang', 'brace', 'situp', 'front', 'onbelly', 'max') || root.KB?.tags?.[id]?.level > 2 || root.KB?.tags?.[id]?.loads?.belly > 2)) return no('In pregnancy I leave out jumps, falls, breath holding, sit-ups, weights on the belly and lying on your front.', 'once your midwife or doctor says it is fine', 'baby');
    if (B.baby && does(id, 'puff')) return no('In pregnancy I leave out going all out: you should be able to talk all the time.', 'once your midwife or doctor says it is fine', 'baby');
    if (B.baby && B.flat && does(id, 'flat')) return no(FLATNO, 'after the birth', 'baby');
    // Weak bones, and steroid pills that thin them and weaken tendons: a rounded, twisted or jarred spine breaks first, and so does a hip in a fall.
    if (B.frail && does(id, 'round', 'twist', 'jar', 'fast', 'heavy', 'fall', 'situp', 'max')) return no('You told me about weak bones, steroid pills or a break in your spine, so nothing that rounds, twists or jars the back, nothing heavy, and nothing where a fall is likely.', FRAILTILL, 'frail');
    // Blood thinners or a bleeding problem: a fall or a hard knock bleeds inside. Load itself is fine.
    if (B.blood && does(id, 'fall')) return no('You told me about blood thinners, a clot or easy bleeding, so nothing where a fall or a hard knock is likely.', 'once your doctor says it is fine', 'blood');
    // Heart trouble or a stroke: a held breath and all-out effort push the pressure up the most.
    if (B.team && T && tough) return no('First your team tells you how hard you may go. Then you can test it.', 'when your team says so', 'heart');
    if (B.heart && does(id, 'heavy', 'brace', 'fast', 'max', 'headlow', 'jar', 'puff', 'snap')) return no('You told me about your heart, so nothing all out and nothing that makes you hold your breath.', 'once your doctor says hard effort is fine', 'heart');
    // Cancer now or in the last years: bones can be thinner than anybody knows, from the illness or the treatment.
    if (B.cancer && does(id, 'heavy', 'jar', 'fast', 'fall', 'max')) return no('You told me about cancer, so nothing heavy and no jumps or falls.', 'once your team says it is fine', 'cancer');
    // An operation: "you may start" means easy steps, for three months, and least of all with the part that was operated on. Only the path made for that operation may name more, not before its week has come, and never a jump, a heavy load or one of the hardest.
    for (const o of B.ops) { const harsh = does(id, 'jar', 'heavy', 'fast', 'fall', 'hang', 'max', 'puff'), on = o.l.some(r => worksOn(id, r)); if (own && (o.g?.id === B.mine?.id && o.g || !harsh && v.hard < 3 && careOf(B.mine)?.op && o.l.includes(careOf(B.mine).op) && o.weeks >= B.own.get(id))) continue;
      if (o.late) { if (on && (tough || does(id, 'deep', 'kneel', 'over', 'hands')) || o.l.includes('belly') && does(id, 'front', 'situp')) return no('It works the part that was operated on, and this path does not name it.', 'when this goal is reached', 'op'); continue; }
      const part = o.g ? `You are still in an early part of “${titleOf(o.g)}”, so ` : 'After an operation ';
      if (on && (T || tough || v.way !== 'move' || does(id, 'over', 'hands', 'weight', 'push', 'pull')) || o.l.includes('belly') && does(id, 'situp', 'brace', 'spine', 'weight', 'front')) return no(o.g ? `${part}the part that heals only does what that part of the path names.` : 'It works the part that was operated on, and that still has to heal.', o.g ? 'when you reach the last part of that goal' : `${o.till || 'three months'} after the operation, or when your surgeon says so`, 'op');
      if (tough || harsh || does(id, 'brace', 'spine')) return no(`${part}only easy steps${o.g ? '' : ` for the first ${o.till || 'three months'}`}.`, o.g ? 'when you reach the last part of that goal' : `${o.till || 'three months'} after the operation, or when your surgeon says so`, 'op'); }
    // Something they told me they hurt in the last two weeks, that is no issue of its own.
    for (const p of B.hurt) if (does(id, 'jar', 'fast', 'max') || tough && p.some(r => worksOn(id, r))) return no('You told me you hurt something less than two weeks ago, so nothing that jars or loads it.', 'after the first two weeks', 'fresh');
    // On the way back from an injury, in the early parts of that path: no other plan may hurry ahead of it.
    for (const { g } of B.back) if (g.id !== B.mine?.id && (does(id, 'jar', 'fast', 'max') || (T ? tough : v.hard > 2) && (careOf(g).rest === 'all' || worksOn(id, careOf(g).rest)))) return no(`You are still in an early part of “${titleOf(g)}”, so no jumps, sprints or hard work there yet.`, 'when you reach the last part of that goal', 'back');
    for (const y of l) { const o = y.o, on = worksOn(id, o.region), sp = spotOf(o);
      // Any break that still heals: a jump, a fall, a hang or a heavy load shakes it, wherever it is. Ribs and a collarbone also feel every brace, twist and lying on them, a wrist every grip.
      if (y.b && (does(id, 'jar', 'fast', 'fall', 'hang', 'heavy', 'max') || ARMHALF.includes(o.region) && does(id, 'grip', 'weight', 'hands', 'brace', 'twist', 'side', 'front', 'onbelly', 'push', 'pull') || ['back', 'belly'].includes(o.region) && does(id, 'brace', 'spine', 'twist', 'round', 'situp', 'front', 'weight') || LEGHALF.includes(o.region) && does(id, 'stands', 'kneel', 'toes'))) return no(BONESAY(o), 'once ' + LOOKBONE, 'bone'); if (o.loose) continue;
      if (y.h && (does(id, 'jar', 'fast', 'heavy', 'fall', 'max') || T && on)) return no(`${HEALED(o)} No jumps, heavy loads or tests with it yet.`, 'after two good weeks of sessions', 'healed');
      if (y.nv && (half(y, id) && (does(id, 'jar', 'hang', 'heavy', 'weight', 'fast') || T && on) || ['neck', 'back'].includes(o.region) && does(id, 'jar', 'fast', 'heavy', 'hang'))) return no(NERVESAY(o), 'once ' + CHECKED, 'nerve'); if (y.lock && (lockTurns(id) || T && on)) return no(LOCKSAY(o), 'once someone has looked at it', 'lock');
      if (isGone(o)) { if (y.fr && JARS.includes(o.region) && does(id, 'jar', 'fast')) return no(`Your ${sp} strain is less than two weeks old, even if it feels fine. No jumps or runs yet.`, 'after the first two weeks', 'fresh'); continue; }
      // Sore, fresh or quick to flare: nothing goes through it with a bang, nothing works it, and nothing works the parts next to it hard.
      const hot = soreNext(rec, y, id, v, on, no); if (hot) return hot;
      if (v.lift && (o.hurts || []).some(m => kin(m, v.lift))) return no(`You told me this kind of lift made your ${sp} worse.`, 'once that has calmed down', 'sets'); }
    return null; };
  function half(y, id) { return LEGHALF.includes(y.o.region) ? stood(id) || LEGHALF.some(r => worksOn(id, r)) : ARMHALF.some(r => worksOn(id, r)); }
}
// What their saved health facts hold back (health.js): one check for issue routines, goal plans, home tests and gym lifts.
// A rule about one part counts for what loads that part: works it, jars it, or leans, hangs or carries on it. The careful path made for the same thing may name its own steps once their week has come, never a jump, a heavy load or a test.
const HARSH = ['jar', 'fast', 'heavy', 'fall', 'hang', 'max'], loadsPart = (id, l) => !l?.length || l.some(p => worksOn(id, p) || JARS.includes(p) && does(id, 'jar', 'fast') || ['shoulder', 'arm', 'upback', 'chest', 'neck'].includes(p) && does(id, 'hang', 'hands', 'push', 'pull', 'grip', 'weight') || LEGHALF.includes(p) && stood(id) && does(id, 'heavy', 'fall'));
// Hard work for heart and lungs without a bang, like a hard ride. The rules that say "nothing all out" or "only easy things" mean it, those about jumps or lifts do not. All out also pushes the pressure up. A light move done fast is held back where fast and a held breath both are.
const ALLOUT = /\ball out\b(?! (?:tests?|lifts?))|\bnothing (?:hard|that makes you breathe hard)\b|\bonly (?:easy|light|walks|gentle)\b|\bgentle things\b|\bhard runs\b/, breathless = (id, r) => !r.part?.length && (does(id, 'puff') && (r.no.has('sweat') || r.hard || ALLOUT.test(r.so || r.say)) || does(id, 'allout') && ['bp', 'eyes', 'kidney', 'organ'].includes(r.key) || does(id, 'snap') && r.no.has('fast') && r.no.has('brace'));
function careNo(rec, goal, no, own1) {
  const R = root.HEALTH?.rules(rec) || []; if (!R.length) return () => null; const g = goal?.goal ? goal : null, C = careOf(g), own = ownOf(g);
  return (id, v) => { for (const r of R) { if (r.first && !own1) continue; if (r.hip && does(id, 'endhip')) return no('A split takes an artificial hip to its very end, where it can slip out. Ask your surgeon how far yours may go.', 'once your surgeon says so', 'care'); const harsh = does(id, ...HARSH), a = [...r.no].filter(k => !(id === 'walk' && ['sweat', 'long'].includes(k) && !r.no.has('stands')) && !(k === 'max' && r.key === 'teen' && does(id, 'allout')));
    if (own.has(id) && !harsh && r.weeks >= own.get(id) && (r.goal === g.goal || C?.op && (r.op?.includes(C.op) || r.birth && C.op === 'belly'))) continue;
    if ((a.length && does(id, ...a) || a.some(k => k.endsWith('+') && v.hard > 1 && does(id, k.slice(0, -1)))) && loadsPart(id, r.part) || r.way && v.way === r.way || r.hard && v.hard > r.hard || breathless(id, r) || r.hardpart && v.hard > r.hardpart && loadsPart(id, r.part)) return no(r.say, r.when, 'care'); } return null; };
}
// The same for a lift at the gym. Which lifts jar, and which ones press the breath out of them.
const BIGLIFT = /deadlift|squat|overhead press|carries|leg press|bench/i, HANGLIFT = /pull-ups|dips/i, LIFTPARTS = { shoulder: /press|dips|pull|raise|row|bench/i, arm: /curl|press|pull|row|dips|raise|bench/i };
function careLift(rec, n) {
  return strictest((root.HEALTH?.rules(rec) || []).filter(r => !r.part?.length || r.part.some(p => (LIFTPARTS[p] || LEGLIFT).test(n))).map(r => IMPACT.test(n) && (r.no.has('jar') || r.no.has('fast')) || HANGLIFT.test(n) && r.no.has('hang') || BIGLIFT.test(n) && r.no.has('heavy') && (r.no.has('brace') || r.no.has('spine') || r.hard === 1) ? ['Pause', r.say] : !IMPACT.test(n) && n !== 'Cycling' && r.no.has('heavy') ? ['Change', `${r.say} Go light, and breathe out as you lift.`] : null));
}
// A move done with one arm or leg only (ONE in knowledge.js) has nothing to do with a sore place on the other side. These still load both: both hands hold the stick, the other thumb does the pressing, and rolling on the floor leans on both arms.
const PAIRED = ['shoulder', 'arm', 'hip', 'thigh', 'knee', 'shin'], BOTH = { stick_turnout: ['shoulder', 'arm'], thumb_traps: ['shoulder', 'arm'], forearm_press: ['shoulder', 'arm'], roll_thigh: ['shoulder', 'arm'], roll_hamstring: ['shoulder', 'arm'], roll_calf: ['shoulder', 'arm'] };
const otherSide = (id, o, c) => !!c && ['left', 'right'].includes(c.side) && ['left', 'right'].includes(o.side) && o.side !== c.side && PAIRED.includes(o.region) && !!K.ONE?.has(id) && !BOTH[id]?.includes(o.region);
// A sore neighbour: one rule for issue routines and goal plans, so two pages never disagree about the same exercise on the same day. Nothing goes through a sore, fresh or touchy place with a bang, nothing works it, nothing works the parts next to it hard, and nothing goes into what sets it off. Only a move that is not hard and that the own rules of that place have nothing against stays, while the place is calm.
function soreNext(rec, y, id, v, on, no) {
  const o = y.o, sp = spotOf(o), pain = +(window.MEM?.lastGiven?.(rec, o)?.n ?? o.scores?.at(-1)?.pain ?? 0) || 0, young = y.fr || o.a?.since === 'new', hot = y.fr || y.t === 'high' || pain >= 5, tillHot = y.fr ? 'after the first two weeks' : 'when it has calmed down', T = isTest(id);
  if ((hot || young) && (JARS.includes(o.region) || on) && does(id, 'jar', 'fast')) return no(`Jumps and runs go through your ${sp}, and that is ${y.fr || young ? 'still fresh' : 'sore or quick to flare right now'}.`, tillHot, 'hot');
  if (hot && on && (v.hard > 1 || T || does(id, 'hang', 'heavy'))) return no(`It works your ${sp}, and that is ${y.fr ? 'still fresh' : 'sore or quick to flare right now'}.`, tillHot, 'hot');
  if (hot && v.hard > 2 && NEXTTO[o.region]?.some(r => worksOn(id, r))) return no(`It works the parts next to your ${sp} hard, and that is ${y.fr ? 'still fresh' : 'sore right now'}.`, tillHot, 'hot');
  if (on && !hot && !T && v.hard < 3 && MV[id] && y.gate && !y.gate(id)) return null; const mild = y.t === 'low' && pain < 3 && !on && !does(id, 'heavy', 'jar'), k = !mild && soreOf(o).find(k => setsOff(o, k).some(a => acts(id).has(a)) || T && on && v.hits.includes(k));
  if (k && on && !T && v.hard < 2 && (rec.routines?.[o.id]?.items || []).some(i => i.id === id) && y.gate && !y.gate(id)) return null; // that place does this very move in its own routine: done once that day, for both
  return k ? no(T ? `Close to what sets off your ${sp}: ${wordOf(o, k)}. It opens once that eases.` : `It goes into what sets off your ${sp}: ${wordOf(o, k)}.`, 'once that eases', 'sets') : null;
}
// What a home test asks for that an exercise does not: the very end of a joint, or all you can hold. So it looks at the parts next to a sore spot as well.
// WAY: where the nerves of a place lead, and what a sore spine moves. QUIET: tests that move nothing there.
const WAY = { neck: ['shoulder', 'arm', 'upback'], upback: ['neck', 'shoulder', 'chest'], shoulder: ['neck', 'arm'], arm: ['shoulder'], chest: ['upback', 'shoulder'], back: ['hip', 'thigh'], belly: ['back', 'hip'], hip: ['back', 'thigh'], thigh: ['back', 'hip', 'knee'], knee: ['thigh', 'shin'], shin: ['knee'] }, QUIET = new Set(['s.breath', 's.pelvicfloor', 'm.jaw']);
// Days since a sudden start, at the least: "2 weeks to 3 months" counts as two weeks on the day it was said.
const sudden6 = o => o.a?.onset === 'sudden' && ['new', 'weeks'].includes(o.a?.since) && daysAgo(o.sinceAt || o.at) + (o.a.since === 'weeks' ? 14 : 0) < 42;
function testWait(y, id, v, sick, no) {
  const o = y.o, on = worksOn(id, o.region); if (QUIET.has(id) || !on && !WAY[o.region]?.some(r => worksOn(id, r))) return null;
  if (y.nv) return no(NERVESAY(o), 'once ' + CHECKED, 'nerve');
  if (sick && ['neck', 'upback', 'back'].includes(o.region)) return no('You told me about cancer. A sore spine then needs a person to look at it.', 'once a doctor has looked at it', 'grim');
  return on && v.hard > 2 && sudden6(o) ? no(`Your ${spotOf(o)} started to hurt suddenly, only a few weeks ago. The hard tests there wait until about six weeks after that.`, 'about six weeks after it began', 'strain') : null;
}
function others(c, rec, goal) {
  const l = (rec.complaints || []).filter(o => o.id !== c?.id).map(o => { const x = ctx(o, rec), b = boneOpen(o, rec), h = !b && healing(o, rec); const fr = !!fresh(x); if (isGone(o)) return b || h || fr ? { o, b, h, fr } : null; return { o, b, h, t: x.t, nv: !nerveSeen(x) && !!nerve(x), lock: lockSign(x), fr, gate: gates(o, rec, x, undefined, true) }; }).filter(Boolean).concat(looseBones(rec).map(o => ({ o, b: true }))).sort((a, b) => !!b.b - !!a.b || !!b.nv - !!a.nv);
  const no = (say, when, k) => ({ say, when, k }), half = (y, id) => LEGHALF.includes(y.o.region) ? stood(id) || LEGHALF.some(r => worksOn(id, r)) : !MV[id] ? ARMHALF.some(r => worksOn(id, r)) : !['back', 'hip', 'thigh', 'knee', 'shin'].some(r => MV[id].r?.includes(r)) || id === 'hip_hinge', more = c ? null : goalRules(rec, goal, l, no), care = careNo(rec, goal, no, !!c), bump = !!c && !!window.MEM?.risksOf?.(rec).baby && (w => w == null || w >= 13)(bumpWeeks(rec)), sick = !c && bodyOf(rec, goal?.goal ? goal : null).cancer;
  const f = id => { const v = ALL[id]; if (!v) return no('I have no safety rules for this one yet, so I leave it out.', '', 'unknown'); const warn = rec.stop && !rec.stop.cleared; if (rec.limits && (limitNo(rec, id, goal) || goal && rec.limits.no?.includes('none'))) return no(LIMSAY, 'once they lift your limits', 'limits'); const told = care(id, v) || bump && does(id, 'flat') && no(FLATNO, 'after the birth', 'baby'); if (told) return told; if (!c && v.way === 'press' && rec.nopress === 'yes') return no('You told me something makes hard pressing risky for you.', 'once a doctor or pharmacist says it is fine', 'press');
    if (!c && ROUNDS.has(id) && window.MEM?.risksOf && ['bones', 'steroid'].some(k => window.MEM.risksOf(rec)[k])) return no(FRAILNO, FRAILTILL, 'frail');
    if (!c && warn && v.hard > 1) return no(`Too much while ${warnFrom(rec)} is still open.`, WARNTILL, 'warn'); if (!c && ['press', 'stretch'].includes(v.way) && warned(rec, id)) return no(WARNNO(rec), WARNTILL, 'warn'); if (!c && rec.limits && v.hard > 1) return no('Too much for the limits you were given.', 'once they lift your limits', 'limits');
    for (const y of l) { const o = y.o, far = otherSide(id, o, c), on = !far && worksOn(id, o.region);
      if (y.b && boneStops(id, o)) return no(BONESAY(o), 'once ' + LOOKBONE, 'bone'); if (o.loose) continue;
      if (y.h && (stood(id) || on) && v.hard > 1) return no(`${HEALED(o)} One easy step at a time.`, 'after two good weeks of sessions', 'healed');
      if (y.lock && (LOCKNO.has(id) || !MV[id] && lockTurns(id))) return no(LOCKSAY(o), 'once someone has looked at it', 'lock');
      if (y.nv && half(y, id) && (v.hard > 1 && (!MV[id] || ['load', 'hold'].includes(v.way)) || on && ['press', 'stretch'].includes(v.way) || id === 'wall_sit')) return no(NERVESAY(o), 'once ' + CHECKED, 'nerve');
      if (y.fr && on && (['load', 'stretch', 'press'].includes(v.way) || stood(id) && v.way === 'hold' || leans(id, o))) return no(isGone(o) ? `Your ${spotOf(o)} strain is less than two weeks old, even if it feels fine. Nothing that loads, pulls or presses on it.` : `Your ${spotOf(o)} has a fresh strain. Nothing that loads, pulls or presses on it.`, 'after the first two weeks', 'fresh');
      if (isGone(o)) continue;
      if (y.t === 'high' && on && leans(id, o)) return no(dunno(o) ? `I don’t know yet how your ${spotOf(o)} reacts, and this one leans on it.` : `Your ${spotOf(o)} flares easily, and this one leans on it.`, 'when it has calmed down', 'other');
      const wait = !c && isTest(id) && testWait(y, id, v, sick, no); if (wait) return wait;
      const g = on && y.gate(id); if (g && g !== true && !g.soft && !g.pick) return no(g.say === 'A step too hard for now.' ? `Too hard for your ${spotOf(o)} for now.` : warn ? g.say : /^A step too hard /.test(g.say) ? g.say.replace('too hard', `too hard for your ${spotOf(o)}`) : `Your ${spotOf(o)} has a say too. ${g.say}`, g.when, warn ? 'warn' : 'other');
      const hot = c && !far && soreNext(rec, y, id, v, on, no); if (hot) return hot; }
    return more && (goal || !MV[id]) ? more(id, v) : null; };
  // the same for the lifts they do at the gym
  f.lift = n => strictest([careLift(rec, n)].concat(l.map(y => { const o = y.o, leg = LEGLIFT.test(n);
    if (y.b && (['arm', 'shoulder'].includes(o.region) ? touches(o, n) : leg || o.loose && touches(o, n))) return ['Pause', BONESAY(o)]; if (o.loose) return null; const h = y.h && leg && (IMPACT.test(n) ? ['Pause', `${HEALED(o)} Go back to running and jumping only the way they told you.`] : ['Change', `${HEALED(o)} Go light, and follow any limits they gave you.`]); const strain = y.fr && touches(o, n) && ['Pause', isGone(o) ? `Your ${spotOf(o)} strain is less than two weeks old. Give it the first two weeks.` : `Your ${spotOf(o)} has a fresh strain. Give it the first two weeks.`]; if (isGone(o) || h && h[0] === 'Pause') return strictest([h, strain]);
    if (y.lock && LOCKLIFT.test(n)) return ['Pause', LOCKSAY(o)];
    const same = LEGHALF.includes(o.region) ? leg || /row|curl|press/i.test(n) && /leg|bent/i.test(n) : !leg || /deadlift|carries/i.test(n); if (y.nv && same && n !== 'Cycling') return ['Pause', NERVESAY(o)];
    if (strain) return strain; const own = ownLift(o, y.t, n); return strictest([h, own]); })));
  f.list = l; return f;
}
// Which gym lifts a spot has to work in, beyond the short list shown for it: carrying loads the grip, the back and the belly, pull-ups and sprints brace the belly, and a bench press is a chest press.
const LIFTON = { shoulder: /press|dips|raise|row|pull|carries|deadlift/i, neck: /shrug|carries|overhead|row|pull|deadlift|squat/i, upback: /row|pull|deadlift|carries|overhead|shrug|squat/i, back: /deadlift|squat|row|carries|overhead|hip thrust|lunge|leg press|jump|sprint|running/i, hip: /squat|lunge|deadlift|leg press|hip thrust|running|sprint|jump|carries/i, thigh: /squat|lunge|deadlift|leg press|leg curl|hip thrust|running|sprint|jump|carries/i, knee: /squat|lunge|leg press|leg curl|running|sprint|jump|deadlift|carries/i, shin: /running|sprint|jump|calf|lunge|squat|carries/i, arm: /curl(?!.*leg)|pull|row|deadlift|carries|press|dips|raise/i, chest: /bench|dips|overhead|push/i, belly: /squat|deadlift|overhead|bench|row|pull|carries|sprint|jump|running|lunge|leg press|hip thrust|dips/i };
const touches = (o, n) => n !== 'Cycling' && !(o.region === 'arm' && /^leg/i.test(n)) && (LIFTON[o.region]?.test(n) || (LIFTMOVE[n] || []).some(id => worksOn(id, o.region)) || ownList(o, n));
// What sets a spot off, for lifts that are not on its own list.
const SETOFF = { run: /running|sprint|jump/i, jump: /running|sprint|jump/i, sprint: /running|sprint|jump/i, first: /running|sprint|jump/i, squat: /squat|lunge|leg press|jump/i, stairs: /lunge|squat|running|sprint/i, hinge: /deadlift|row/i, bend: /deadlift|row/i, lift: /deadlift|carries|row|squat/i, grip: /pull|row|deadlift|carries|curl/i, press: /bench|dips|overhead|push/i, overhead: /overhead|raise|pull/i, situp: /pull|sprint|carries|squat|deadlift/i, cough: /squat|deadlift|carries|press/i, breath: /squat|deadlift|carries|press/i, stretch: /bench|dips|pull/i, stand: /running|sprint|jump|carries/i };
// What one problem says about a gym lift, by its own list: does the lift go into what sets it off, and how easily does it flare?
const LIFTKEY = /running|sprint|jump|squat|lunge|deadlift|leg press|leg curl|curl|pull-ups|rows?\b|bench|overhead press|dips|raise|hip thrust|carries|calf|swim/gi, keysOf = n => (n.toLowerCase().match(LIFTKEY) || []).map(k => k.replace(/^rows$/, 'row')), kin = (a, b) => { const k = keysOf(b); return keysOf(a).some(x => k.includes(x)); };
// Is this lift, or one like it, on that spot's own list?
const ownList = (o, n) => n !== 'Cycling' && (root.PROOF.LIFTS[o.region] || []).some(([m]) => m !== 'Cycling' && kin(m, n));
function ownLift(o, touch, n) {
  const sore = new Set(soreOf(o)), high = touch === 'high', sp = spotOf(o), row = (root.PROOF.LIFTS[o.region] || []).find(([m, hits]) => m !== 'Cycling' && kin(m, n) && (hits.some(h => sore.has(h)) || sore.has('all'))), hit = row && (row[1].find(h => sore.has(h)) || 'all');
  if (hit || n !== 'Cycling' && touches(o, n) && [...sore].some(k => SETOFF[k]?.test(n))) return high && !dunno(o) ? ['Pause', `It sets off your ${sp}, which flares easily.`] : ['Change', `It also sets off your ${sp}. Go lighter, and stop well before it hurts.`];
  if ((o.hurts || []).some(m => kin(m, n))) return ['Change', `You told me this made your ${sp} worse. Go lighter, and do less of it.`];
  if (high && touches(o, n)) return ['Change', `${dunno(o) ? `I don’t know yet how your ${sp} reacts.` : `Your ${sp} flares easily.`} Go lighter, and stop well before it hurts.`];
  return null;
}
// Rounding and twisting the back is what a thin spine bone tolerates least.
const FRAILNO = 'You told me about weak bones, steroid pills or a break in your spine, so I leave out moves that round or bend the back hard.', FRAILTILL = 'once a doctor or physiotherapist says it is fine';
const ROUNDS = new Set(['cat_camel', 'rock_back', 'knee_hug', 'chair_extension', 'roll_upper_back', 'ball_upper_back']);
// When standing is off limits, or a bone in the leg waits, a move that can be done sitting is shown sitting.
const offFeet = rec => limitsOf(rec).some(k => ['leg', 'stand'].includes(k)) || [...(rec.complaints || []).filter(o => boneOpen(o, rec)), ...looseBones(rec)].some(o => ['hip', 'thigh', 'knee', 'shin'].includes(o.region));
const seated = (rec, e) => e?.setup && rec && MAYSIT.test([e.setup].flat().join(' ')) && offFeet(rec) ? { ...e, setup: [].concat(e.setup).map(t => t.replace(/\b(Sit or stand|Stand or sit)\b( tall)?/, 'Sit$2 on a chair')) } : e;
// What rules a move out for this person today. Returns null when it is fine, true when it has nothing to do with their spot. soft: a reason to pick something else, not a reason to stop.
// May this person do this move for this issue today? The same rules as for a plan.
const mayDo = (id, c, rec) => c ? gates(c, rec, ctx(c, rec))(id) === null : !others(null, rec, 1)(id);
function gates(c, rec, x, mine = triesFor(c, rec).map(t => ({ t, v: verdict(t) })), solo) {
  const has = x.has, prefs = rec.prefs || {}, nv = !!nerve(x), fr = !!fresh(x), L = level(c, rec, x, mine), sore = new Set(soreOf(c)), zone = (c.zones || []).join(' '), front = c.region === 'thigh' && /\bquad/.test(zone) && !/hamstring/.test(zone), back = c.region === 'thigh' && /hamstring/.test(zone) && !/\bquad/.test(zone);
  const spent = new Set(mine.filter(y => y.t.moves && y.v.k === 'failed').flatMap(y => y.t.moves)), felt = {}, badAt = {}; for (const s of rec.sessions) for (const r of s.res.filter(r => !r.by)) { (felt[r.id] ||= []).push(r.felt); if (r.felt === 'bad') badAt[r.id] = s.at.slice(0, 10); }
  const sorebone = bone(x), rest = solo ? () => null : others(c, rec), nvOpen = nerve(x) && !nerveSeen(x), spots = [...has].filter(k => k.startsWith('z.')), armOff = c.region === 'arm' && spots.length > 0 && spots.every(z => /^z\.(biceps|triceps|hands)/.test(z)) && (!x.pats.length || spots.every(z => z === 'z.hands'));
  // A numb patch or a weak spot found by a check stands for the answer they never gave.
  const isSo = k => has.has(k) || (k === 'feel.tingling or numb' || k === 'where.tingle') && (has.has('hand.numb') || has.has('hand.weak')) || k === 'where.far' && has.has('hand.far');
  const frail = !!window.MEM?.risksOf && ['bones', 'steroid'].some(k => window.MEM.risksOf(rec)[k]);
  const gate = id => {
    const v = ALL[id], m = K.MOVES[id] || {}, no = (say, when, late) => ({ say, when, late }); if (armOff && !solo) return true; if (sorebone) return no(c.boneOf ? BONESAY(c) : 'That sore spot on the bone comes first.', 'once ' + LOOKBONE); if (nvOpen && id === 'wall_sit') return no('It works the leg hard, and a nerve may be involved.', 'once ' + CHECKED);
    if (v.only && !v.only.some(isSo) || front && SIDEOF.back.includes(id) || back && SIDEOF.front.includes(id)) return true;
    if ((prefs.avoid || []).includes(id)) return { ...no('You asked me to leave it out.'), pick: 1 };
    const y = named(id, mine); if (y?.t.result === 'worse') return no(`You told me ${y.t.what.toLowerCase()} made it worse.`, 'only if the rest feels easy, and lighter'); if (y?.v.k === 'failed') return { ...no(`You gave ${y.t.what.toLowerCase()} a fair try and nothing changed.`), soft: 1 };
    if (spent.has(id)) return { ...no('You did it for weeks in my routine and nothing changed.'), soft: 1 };
    if (frail && ROUNDS.has(id)) return no(FRAILNO, FRAILTILL);
    if (rec.health === 'limit' && id !== 'walk') return no('A doctor limits your exercise.', 'once they say more is fine');
    if (v.way === 'press' && rec.nopress === 'yes') return no('You told me something makes hard pressing risky for you.', 'once a doctor or pharmacist says it is fine');
    if (m.need && window.MEM?.hasKit(rec, m.need) === false) return { ...no(`It needs a ${m.need}, and you told me you have ${prefs.noKit ? 'no equipment' : 'none'}.`), pick: 1 };
    if (['press', 'stretch'].includes(v.way) && warned(rec, id)) return no(WARNNO(rec), WARNTILL);
    const wide = rest(id); if (wide) return wide;
    if (['press', 'stretch'].includes(v.way) && nv) return no('Something may be irritating a nerve, so no long holds or hard pressure for now.', 'when that has settled');
    if (['press', 'stretch'].includes(v.way) && fr) return no('It is still fresh, so nothing that pulls or presses hard on it.', 'after the first two weeks');
    if (fr && id === 'knee_to_wall' && !/ankles/.test(zone)) return no('It is still fresh, and this one pulls the calf to its end.', 'after the first two weeks');
    if (lockSign(x) && id === 'quad_stretch') return no('It bends the knee all the way, and yours catches or locks.', 'once someone has looked at it');
    if (v.no?.some(k => isSo(k) && !(k === 'puffy.lock' && c.lockAt))) return no(v.noSay || 'It doesn’t suit what you told me.');
    if (rec.health === 'limit') return null;
    const hit = (v.hits || []).filter(h => sore.has(h)); if (hit.length && v.way === 'stretch' && (L.n < 3 || ['knee_hug', 'quad_stretch'].includes(id))) return no(`It holds you right in what sets it off: ${wordOf(c, hit[0])}.`, 'once that eases');
    if (v.hard > L.n) return no(L.say, L.when, 1);
    if (hit.length && nv) return no(`It goes toward what sets it off (${wordOf(c, hit[0])}), and a nerve may be involved.`, 'when the tingling or travelling pain has settled', 1);
    if (hit.length && L.n < 3 && v.hard > 1) return no(`It goes straight into what hurts: ${wordOf(c, hit[0])}.`, 'once that eases', 1);
    const f = felt[id] || [], bad = f.filter(z => z === 'bad').length; if (bad && bad >= f.filter(z => z === 'fine').length) return { ...no(`It was too much in ${bad === 1 ? 'a session' : bad + ' sessions'}.`, bad > 1 && daysAgo(badAt[id]) < 7 ? `on ${dateIn(badAt[id], 7)}, one easy move at half the dose` : 'when the rest feels easy', 1), soft: 1, felt: bad, rest: bad > 1 && daysAgo(badAt[id]) < 7 && dateIn(badAt[id], 7) };
    return null;
  };
  gate.L = L; gate.felt = felt; gate.sore = sore; return gate;
}
// Does the saved routine still pass today's rules? If not, it says why, and which problem is behind it.
// Facts that protect a spot: a nerve sign, a knee that locks, a fresh strain, a sore bone. The AI may add one of these, never take one away.
const guards = (c, rec) => { const x = { c, rec, has: K.clues(c, rec) }; return [...signsOf(x), lockSign(x) && 'lock', fresh(x) && 'fresh', boneSign(x) && 'bone'].filter(Boolean); };
function pause(rec, r = rec.routine) {
  if (!r) return null; if (rec.hold) return { k: 'hold', cid: null, say: 'You were told to wait with exercise.' }; const y0 = window.MEM?.needsYes?.(rec); if (y0) return { k: 'yes', of: y0.k, cid: null, say: y0.say }; const c = (rec.complaints || []).find(o => o.id === r.cid), wide = others(c, rec), x = c && ctx(c, rec), g = c ? gates(c, rec, x) : wide, was = r.lvl || { high: 1, medium: 2, low: 3 }[r.touch] || 2;
  if (c && bone(x) && boneOpen(c, rec)) return { k: 'bone', cid: c.id, say: BONESAY(c) };
  for (const it of r.items) { const q = g(it.id); if (q && q !== true && !q.soft && !(rec.health === 'limit' && it.id === 'walk' && !['bone', 'limits'].includes(q.k))) { const src = q.k && wide.list.find(y => q.k === 'bone' ? y.b && boneStops(it.id, y.o) : q.k === 'nerve' ? y.nv : q.k === 'lock' ? y.lock : false)?.o; return { k: ['bone', 'nerve', 'lock'].includes(q.k) ? q.k : 'change', cid: src?.loose ? null : src?.id || c?.id || null, ...(src?.loose ? { brk: src.id } : {}), id: it.id, say: q.k === 'other' && MV[it.id]?.name ? `${MV[it.id].name}: ${q.say[0].toLowerCase()}${q.say.slice(1)}` : q.say }; } }
  // Their own answers now say this kind of treatment has to wait (a fresh strain, a flare): what a new plan would leave out, the old one doesn't keep.
  if (c && !isGone(c) && c.judged && rec.health !== 'limit') { const w = weigh(c, rec); for (const it of r.items) { const e = w.by[MV[it.id]?.way]; if ((e?.role === 'later' || e?.role === 'skip' && w.t === 'high' && MV[it.id].way === 'load') && g(it.id) !== true) return { k: 'change', cid: c.id, id: it.id, say: cons(e).find(r => r.until === e.first)?.say || cons(e)[0]?.say || 'Part of it has to wait for now.' }; } }
  // Everything in it was too much. The first time the dose is halved and it goes on. Twice means a week of rest, then the halved dose again.
  const qs = r.items.map(it => ({ it, q: g(it.id) })), tired = qs.length && qs.every(({ q }) => q && q !== true && q.felt);
  if (tired && qs.some(({ q }) => q.rest)) return { k: 'rest', cid: c?.id || null, id: r.items[0].id, say: `It was too much more than once, so it rests until ${qs.map(({ q }) => q.rest).filter(Boolean).at(-1)}. Then we go on with the smaller dose. If your ${c ? spotOf(c) : 'body'} hurts more by then, have a physiotherapist or doctor look at it.` };
  if (tired && !qs.some(({ it }) => it.half)) return { k: 'change', cid: c?.id || null, id: r.items[0].id, say: 'Every move in it was too much last time.' };
  if (c && !isGone(c) && nerveOpen(c, rec) && was > 1) return { k: 'nerve', cid: c.id, say: NERVESAY(c) };
  if (c && !isGone(c) && rec.health !== 'limit' && g.L.n < was) return { k: 'change', cid: c.id, say: g.L.say };
  return null;
}
const named = (id, mine) => NAMED[id] && mine.find(y => y.t.what && y.t.by !== 'app' && NAMED[id].test(y.t.what) && ['worse', 'none', 'lasted', 'brief'].includes(y.t.result));
function choose(c, rec, prefs = rec.prefs || {}) {
  if (prefs !== rec.prefs) rec = { ...rec, prefs };
  const w = weigh(c, rec), mine = triesFor(c, rec).map(t => ({ t, v: verdict(t) })), x = { c, rec, has: K.clues(c, rec), t: w.t, pats: w.pats }, gate = gates(c, rec, x, mine), L = gate.L, t = [, 'high', 'medium', 'low'][L.n], top = w.js[0]?.p, plain = root.PROOF.PLAIN[c.region] || [];
  const lists = top ? top.moves : { high: plain, medium: plain, low: plain }, first = lists[t] || [], every = new Set([...first, ...poolOf(c, w.js), ...(rec.health === 'limit' ? ['walk'] : [])]), sore = [...gate.sore];
  const tired = [], aim = AIM.find(([re]) => re.test(c.limit || c.a?.limit || ''))?.[1], out = [], gone = [], eased = new Set(mine.filter(y => y.v.k === 'window' && !w.clash.has(y.t.id)).map(y => y.t.way));
  for (const id of every) {
    const v = MV[id]; if (!v || !K.MOVES[id]) continue; const e = w.by[v.way], why = [], drop = (say, when) => gone.push({ id, say, when, rank: first.includes(id) ? 3 : lists.low.includes(id) ? 2 : 1 }), g = gate(id);
    if (g === true) continue; if (g && !g.late) { drop(g.say, g.when); continue; }
    if (rec.health === 'limit') { out.push({ id, s: 5, way: v.way, why: ['An easy walk is the one thing I offer until a doctor says what is safe for you.'], because: null, hard: 1 }); continue; }
    if (e.role === 'skip') { drop(cons(e)[0]?.say || `${WAYS[v.way].n} has little to offer here.`); continue; }
    if (e.role === 'later') { drop(cons(e).find(r => r.until === e.first)?.say || cons(e)[0]?.say || 'It waits for now.', 'when ' + e.until); continue; }
    if (g?.felt && !g.rest) tired.push(id); if (g) { drop(g.say, g.when); continue; }
    const hit = (v.hits || []).filter(h => gate.sore.has(h)), to = aim && v.aim?.includes(aim), y = named(id, mine), good = (gate.felt[id] || []).filter(z => z === 'fine').length;
    let s = (first.includes(id) ? 4 - first.indexOf(id) * .5 : lists.medium.includes(id) || lists.low.includes(id) || lists.high.includes(id) ? 1 : 0) + ({ main: 3.5, helps: 1 }[e.role] ?? -1.5); if (hit.length && L.n < 3) s -= .5;
    if (y) { s += 1; why.push(`You told me ${y.t.what.toLowerCase()} helped.`); }
    if (good > 1) { s += 1; why.push(`You did it ${good} times and it felt fine.`); }
    const r = pros(e).find(r => r.facts.length) || pros(e)[0], role = v.role?.[top?.id] || v.does; if (role) why.unshift(cap(role) + '.');
    if (hit.length && L.n === 3 && v.way === 'load') why.push(`It trains the exact thing that hurts (${wordOf(c, hit[0])}), at a weight you can handle.`); else if (sore.length && !sore.includes('all') && !hit.length && v.hits && v.way !== 'press' && !(to && gate.sore.has(aim))) why.push(`It stays away from what sets it off (${and(sore.map(h => wordOf(c, h)))}).`);
    else if (hit.length) why.push(`It comes close to what sets it off (${and(hit.map(h => wordOf(c, h)))}), so go only as far as it feels fine.`);
    if (to) { const goal = yours((c.limit || c.a.limit).toLowerCase()); s += 1; why.push(gate.sore.has(aim) && !hit.length ? `It builds you up for this again, without the part that hurts: ${goal}.` : `It is a step back toward: ${goal}.`); }
    out.push({ id, s, way: v.way, why, because: r ? { say: r.say, facts: r.facts } : null, hard: v.hard });
  }
  // everything was too much last time: one easy move at half the dose, so there is a way back in
  if (tired.length && out.every(m => ['press', 'stretch'].includes(m.way) && w.main !== m.way)) { const id = tired.sort((a, b) => MV[a].hard - MV[b].hard || first.includes(b) - first.includes(a) || first.indexOf(a) - first.indexOf(b))[0]; out.push({ id, s: 3, way: MV[id].way, half: 1, why: ['Everything was too much last time. So this is one easy move at half the dose, after a day off.'], because: null, hard: 1 }); const i = gone.findIndex(g => g.id === id); if (i >= 0) gone.splice(i, 1); }
  out.sort((a, b) => b.s - a.s);
  // build the set: the main job first, one helper of another kind if one earned its place, and never more than fits the day
  const max = Math.max(1, Math.min(prefs.max || 9, short(rec) ? 2 : { high: 2, medium: 3, low: 4 }[t])), picked = [], prep = m => ['press', 'stretch'].includes(m.way) && w.main !== m.way;
  // one short warm-up before the main job, if pressing or stretching earned it, or eased this spot before. It does not take the place of an exercise.
  const warm = short(rec) || max < 2 ? null : out.filter(m => prep(m) && (w.by[m.way].role === 'helps' || w.by[m.way].role === 'maybe' && eased.has(m.way))).sort((a, b) => RANK[w.by[b.way].role] - RANK[w.by[a.way].role] || w.by[b.way].s - w.by[a.way].s || b.s - a.s)[0]; if (warm) { warm.warm = 1; if (eased.has(warm.way)) warm.why.push('It eased this spot before, so it goes right before the work.'); }
  for (const m of out) { if (picked.length >= max) break; const r = w.by[m.way].role; if (prep(m)) continue; if (r === 'maybe' && picked.length && !first.includes(m.id)) continue; if (m.s < 1 && picked.length) continue; picked.push(m); }
  const lead = w.main && out.find(m => m.way === w.main); if (lead && !picked.includes(lead)) picked.length >= max ? picked.splice(-1, 1, lead) : picked.push(lead);
  const aid = w.list.find(e => ACTIVE.includes(e.id) && e.role === 'helps' && !['press', 'stretch'].includes(e.id) && e.have), help = aid && !picked.some(m => m.way === aid.id) && out.find(m => m.way === aid.id); if (help && max > 1) { if (picked.length >= max) picked.splice(picked.findLastIndex(m => m !== lead), 1); picked.push(help); }
  if (warm) picked.push(warm);
  for (const m of out) if (!picked.includes(m)) gone.push({ id: m.id, say: ['press', 'stretch'].includes(m.way) && w.by[m.way].role === 'maybe' ? eased.has(m.way) ? 'It eased things for a while, so use it before exercise if you like.' : (p => p ? `${WAYS[m.way].n} is up to you here. ${p.say}` : `${WAYS[m.way].n} is up to you here. Nothing you told me says it would help much.`)(pros(w.by[m.way]).find(r => r.facts.length)) : picked.some(p => p.way === m.way) ? `${K.MOVES[picked.find(p => p.way === m.way).id].name} does the same job and suits you better right now.`   : short(rec) ? 'You ran out of time before, so I kept this short.' : 'It has the least to add right now.', when: picked.length >= max ? 'as a swap, if you get bored' : '', rank: first.includes(m.id) ? 3 : 0 });
  picked.sort((a, b) => (['press', 'stretch'].includes(a.way) && w.main !== a.way ? 0 : 1) - (['press', 'stretch'].includes(b.way) && w.main !== b.way ? 0 : 1) || (b.way === w.main) - (a.way === w.main) || b.s - a.s);
  return { picked, gone: gone.sort((a, b) => b.rank - a.rank), w, t, n: L.n, base: L.base ?? L.n };
}
const short = rec => (rec.tries || []).some(t => t.stopped === 'time');
// Did they ever say that they train? Only then do lifts and the gym come up. Squatting or lifting a bag is daily life.
const GYMSAY = /\b(gym|crossfit|leg day|work(ing|ed)? ?outs?|train(ing|ed|s)?|barbells?|dumb ?bells?|kettle ?bells?|bench(ing|ed| press\w*)?|dead ?lift\w*|weight ?lift\w*|lift(ing)? weights|pull ?ups?|push ?ups?|runs?|running|runner|jog\w*|sprint\w*|jumping|sports?|football|soccer|tennis|basketball|volleyball|climbing|cycling|triathlon|marathon)\b/i, NOGYM = /\b(don'?t|do not|never|not|no|without|stopped|quit|hate) (\w+ ){0,3}(gym|train\w*|lift\w*|work ?outs?|work(ing)? out|sports?|run\w*)\b/i;
const saysTrains = t => GYMSAY.test(t || '') && !NOGYM.test(t);
const trains = rec => (rec.notes || []).some(n => !n.until && !n.wrong && (n.kind === 'training' ? !NOGYM.test(n.text || '') : ['goal', 'work', 'equipment'].includes(n.kind) && saysTrains(n.text))) || (rec.tries || []).some(t => t.by !== 'app' && (t.kind === 'gym' || namedIn(t.what || '').length > 0 || saysTrains(t.what))) || (rec.complaints || []).some(c => c.hurts?.length || saysTrains(c.limit || c.a?.limit) || [].concat(c.a?.worse || []).some(v => ['press', 'run', 'sprint', 'jump'].includes(v)));
// The same lift under the names people use for it.
const LIFTRE = { 'Bench press': /\b(bench\w*|chest press)\b/i, 'Overhead press': NAMED.overhead_press, Dips: /\bdips?\b/i, 'Lateral raise': NAMED.light_raise, Rows: NAMED.band_row, 'Bent-over row': NAMED.band_row, 'Pull-ups or pulldowns': /\b((pull|chin).?ups?|pull ?downs?)\b/i, 'Pull-ups and rows': /\b((pull|chin).?ups?|pull ?downs?|rows?|rowing)\b/i, Deadlift: NAMED.hip_hinge, Squat: NAMED.sit_to_stand, Lunges: NAMED.split_squat, 'Leg press': /\bleg press\w*\b/i, 'Hip thrust': NAMED.glute_bridge, 'Leg curl': /\b(leg|hamstring) curls?\b/i, Running: /\b(run(ning|s)?|jog\w*)\b/i, Sprinting: /\bsprint\w*\b/i, Jumping: /\b(jump\w*|plyo\w*)\b/i, Cycling: /\b(cycl\w*|bik(e|es|ing)|spin(ning)?)\b/i, Curls: /(?<!leg )(?<!hamstring )\bcurls?\b/i, 'Shrugs and heavy carries': /\b(shrugs?|carr(y|ies)|farmer\w*)\b/i };
// The home version of each lift: when that is ruled out today, the lift can't be a plain "keep".
const LIFTMOVE = { Squat: ['sit_to_stand'], Lunges: ['split_squat'], Deadlift: ['hip_hinge'], 'Leg press': ['sit_to_stand'], 'Bent-over row': ['hip_hinge'], Rows: ['band_row'], 'Bench press': ['push_up_incline'], 'Overhead press': ['overhead_press'], 'Lateral raise': ['light_raise'], 'Hip thrust': ['glute_bridge'], Dips: ['push_up_incline'], 'Pull-ups and rows': ['band_row'] };
// Their usual gym lifts: keep, change or pause, each with its reason.
function lifts(c, rec) {
  const L = root.PROOF.LIFTS[c.region] || [], w = weigh(c, rec), has = K.clues(c, rec), e = w.by.load, sore = new Set(soreOf(c)), high = w.t === 'high', nv = nerve({ has }) && !nerveSeen({ c, has }), lock = lockSign({ c, has }), warns = warnsOf(rec), sb = bone({ c, rec, has }), mine = triesFor(c, rec).map(t => ({ t, v: verdict(t) })), over = mine.some(y => y.t.way === 'load' && y.v.k === 'dose');
  const wide = others(c, rec), G = gates(c, rec, ctx(c, rec), mine), just = !sb && healing(c, rec);
  const wait = sb ? c.bone === 'found' ? `The ${c.boneIs || 'stress fracture'} has to heal first.` : BONESAY(c) : rec.health === 'limit' ? 'A doctor limits your exercise. Ask them first.' : nv ? 'Something may be irritating a nerve. Have your strength and feeling checked before you load it.' : fresh({ has }) ? 'It is a fresh strain. Give it the first two weeks.' : e.role === 'later' ? cons(e).find(r => r.until === e.first)?.say || cons(e)[0]?.say : '';
  const soft = high ? `${dunno(c) ? 'I don’t know yet how it reacts' : 'It flares easily'}, so go lighter and stop well before it hurts.` : e.role === 'skip' ? `${cons(e)[0]?.say || 'Weights have little to offer here right now.'} Go lighter for now.` : '';
  return L.map(([n, hits, change]) => { const all = [], put = (d, say, x) => { if (say) all.push([d, say, x]); }, h = hits.find(x => sore.has(x)) || (sore.has('all') ? 'all' : null), bike = n === 'Cycling', w2 = bike ? null : wide.lift(n), hit = IMPACT.test(n);
    const hurt = mine.find(y => y.t.result === 'worse' && LIFTRE[n]?.test(y.t.what || '')) || (c.hurts || []).includes(n) && { t: { what: n }, v: {} };
    if (wait && (!bike || rec.health === 'limit')) put('Pause', wait); if (w2?.[0] === 'Pause') put(...w2);
    if (just && LEGLIFT.test(n)) put(hit ? 'Pause' : 'Change', hit ? `${HEALED(c)} Go back to running and jumping only the way they told you.` : `${HEALED(c)} Go light, and follow any limits they gave you.`); else if (hadBreak(c) && hit) put('Change', 'You had a stress fracture here. Build this back up slowly, the way they told you, and stop if the pain returns.');
    if (warns.length) { const stop = !bike && (hit || /carries/i.test(n) || HEAVY.test(n) && warns.some(s => !s.region || TRUNK.includes(s.region))); put(stop ? 'Pause' : 'Change', stop ? 'Wait with this one until your warning has been checked.' : 'Keep it light until your warning has been checked.'); }
    if (rec.limits) { const stop = limitLift(rec, n) || !bike && (hit || HEAVY.test(n)); put(stop ? 'Pause' : 'Change', stop ? 'You were given limits. Ask them before you go back to this one.' : 'Keep it light, inside the limits you were given.'); }
    if (hurt) put(hurt.v.see ? 'Pause' : 'Change', `You told me ${hurt.t.what.toLowerCase()} made it worse. ${hurt.v.see ? 'Have it looked at first.' : 'Go lighter, and do less of it if it is sorer the next morning.'}`, { told: 1 });
    if (lock && LOCKLIFT.test(n)) put('Pause', 'Have the catching or locking looked at first.');
    if (h) high ? put('Pause', `This sets it off for you: ${wordOf(c, h)}.${dunno(c) ? '' : ' And it flares easily.'}`) : put('Change', `This sets it off for you: ${wordOf(c, h)}. ${change}`);
    if (w2?.[0] === 'Change') put(...w2); const g = !bike && !soft && !over && (LIFTMOVE[n] || []).map(G).find(q => q && q !== true && !q.soft && !q.pick); if (g) put('Change', /^A step too hard/.test(g.say) ? `The home version is still ${g.say[0].toLowerCase()}${g.say.slice(1).replace(/\.$/, '')}. Go lighter, and stop well before it hurts.` : `${g.say} Go lighter, and stop well before it hurts.`);
    if (!bike) { put('Change', soft); if (over) put('Change', 'Strength work was too much for this spot last time. Start lighter than you think you need.'); }
    const [d, say, x] = strictest(all) || ['Keep', 'Nothing you told me says to stop.']; return { n, do: d, say, ...x }; }).sort((a, b) => 'PCK'.indexOf(a.do[0]) - 'PCK'.indexOf(b.do[0]));
}

// ---------- 7. what it has learned about this person ----------
function learned(rec) {
  const out = [], T = rec.tries || [], by = {}; for (const t of T) if (t.result && t.result !== 'skip') (by[t.way] ||= []).push({ t, v: verdict(t) });
  const spot = t => { const c = rec.complaints.find(c => c.id === t.cid), own = c && root.PAT?.name?.(c); if (own) return own[0].toLowerCase() + own.slice(1); return (t.side && t.side !== 'middle' ? t.side + ' ' : c?.side && c.side !== 'middle' ? c.side + ' ' : '') + (K.REGIONS[t.region || c?.region] || 'body').toLowerCase(); };
  for (const [way, l] of Object.entries(by)) { const n = TRY[way].n, k = l.map(x => x.v.k), uniq = [...new Set(k)], where = and([...new Set(l.map(x => spot(x.t)))]);
    if (uniq.length === 1 || l.length === 1) out.push({ way, t: `${n}: ${{ works: 'works for you', window: 'eases things, doesn’t hold', failed: 'fair try, no change', unfair: 'not properly tested yet', dose: 'fine, but start lighter', bad: 'sets you back', open: 'still unclear' }[k[0]]}`, sub: `${cap(where)}. ${way === 'press' && rec.nopress === 'yes' && ['works', 'window'].includes(k[0]) ? NOPRESSING : l[0].v.text}`, ids: l.map(x => x.t.id), n: l.length }); else out.push({ way, t: `${n}: depends on the spot`, sub: l.map(x => `${cap(spot(x.t))}: ${x.v.tag.toLowerCase()}`).join('. ') + '.', ids: l.map(x => x.t.id), n: l.length }); }
  if (short(rec)) out.push({ t: 'Long plans don’t last with you', sub: 'You stopped something for lack of time, so I keep routines to two moves.' });
  const moves = {}; for (const s of rec.sessions) for (const r of s.res.filter(r => !r.by)) { const m = moves[r.id] ||= { fine: 0, bad: 0, some: 0 }; m[r.felt]++; }
  for (const [id, m] of Object.entries(moves)) { const n = m.fine + m.some + m.bad; if (n >= 2 && m.bad >= n / 2) out.push({ t: `${K.MOVES[id].name}: too much for you so far`, sub: `Too much in ${m.bad} of ${n} sessions.` }); else if (n >= 3 && m.fine / n >= .8) out.push({ t: `${K.MOVES[id].name}: sits well`, sub: `Felt fine in ${m.fine} of ${n} sessions.` }); }
  return out;
}
const unknown = rec => (rec.tries || []).map(t => ({ t, k: tryNext(t) })).filter(x => x.k);
// Turns its own routine into something it has tried, so it can admit when it was wrong.
function own(rec, r = rec.routine) {
  const c = r && rec.complaints.find(c => c.id === r.cid); if (!c) return null; const ss = rec.sessions.filter(s => s.rid === r.id), days = Math.round((Date.now() - new Date(r.at + 'T00:00').getTime()) / 864e5), was = r.from ?? c.scores[0]?.pain, now = c.scores.at(-1)?.pain; if (was == null || now == null) return null;
  const wk = days / 7, per = ss.length / Math.max(1, wk), F = FAIR[r.main] || {}, change = was - now;
  return { change, days, n: ss.length, fair: days >= 14 && per >= 2, long: wk >= ({ 2: 4, 3: 8, 4: 12 }[F.weeks] || 4), was, now, main: r.main, weeks: wk < 2 ? 'w1' : wk < 6 ? 'w2' : wk < 13 ? 'w3' : 'w4', often: per >= 3 ? 'most' : per >= 1 ? 'some' : 'few' };
}

// ---------- 8. hearing it in plain text, for when the AI is not there or missed it ----------
const HEAR = { hold: /\b(wall ?sits?|planks?|isometrics?|isometric holds?)\b/i, stretch: /\b(stretch(es|ed|ing)?|yoga)\b/i, press: /\b(foam[- ]?roll\w*|roller|rolling|rolled it|massage (gun|ball)s?|lacrosse ball|tennis ball|theragun|trigger points?|deep tissue(?! massage))\b/i, hands: /\b(physio\w*|chiro\w*|deep tissue massage|massages?(?! (gun|ball))|massaged|massage therap\w*|rmt|osteopath\w*|adjusted|adjustments?|acupuncture|dry needling)\b/i, load: /\b(strength\w*|weights|resistance bands?|band work|rehab( exercises)?|(rotator )?cuff exercises|exercises|calf raises|squats|glute bridges|eccentrics?)\b/i, ease: /\b(rest(ed|ing)?(?! of\b)|time off|took (a|some) (break|time)|(stopped|quit|skipp?ed|laid off) (lifting|running|training|benching|pressing|squatting|the gym|working out))\b/i, move: /\b(mobility (work|drills?)|(tried|been|started|kept|did) (\w+ ){0,2}(walking|swimming|cycling|moving|yoga walks)|(walks?|walking|swimming|cycling|moving around) (helps|helped|eases|eased|loosens))\b/i, support: /\b(braces?|taping|taped|kt tape|k-?tape|insoles?|orthotics|splints?|knee sleeve|heel lifts?)\b/i, heat: /\b(ic(e|ed|ing)|heat(ing)? ?(pad|pack)?|hot (bath|shower|pack)s?|cold pack)\b/i, pills: /\b(ibuprofen|advil|tylenol|aleve|naproxen|paracetamol|anti-?inflammator\w*|pain ?killers?|voltaren|creams?|gels?)\b/i, shot: /\b(cortisone|steroid (shot|injection)|injections?)\b/i };
const DONE = /\b(tried|trying|have been|i['’]?ve been|been (stretching|rolling|resting|icing)|been (doing|using|going|taking)|used to|already|did(n['’]?t| not)? (help|work|do|make)|(did|does|done) nothing|nothing (has )?(changed|worked|helped|happened)|gave me|(has|have|does)(n['’]?t| not) (help|work|do)|help(s|ed)|made it worse|makes it worse|went to|got an?|saw an?|seeing an?|see an?|i (did|do|use|used|took|take|stretch(ed)?|roll(ed)?|rest(ed)?|ic(e|ed))|worked for|no (change|difference))\b/i;
const NEVER = /\b(did(n['’]?t| not) try|have(n['’]?t| not) (tried|done|had|used)|never (really |actually |even |once )*(tried|did|done|had|used|got|went|saw|took|been)|(was|were|been|got) (offered|referred|told to (try|get|see|do))|offered (me )?(physio|massage)|referral|(should|could|would)(['’]?ve| have) (tried|done|had|gone|got|seen)|tried to (get|book|see|find|arrange|schedule)|wish (i|we) (had|['’]?d)|(almost|nearly) (got|had|tried|went)|(was|were) going to (get|try|see|go)|wait(ing)?[- ]?list|(said|says|told me) (i|to) (should )?(try|get|see)|waiting (for|to))\b/i;
const NOTME = /\b(my (wife|husband|mom|mum|dad|brother|sister|friend|buddy|partner|son|daughter|coach)|should i|can i|could i|would|do you think|is it (ok|okay|good)|what about|how do i|haven['’]?t tried|not tried|never tried|want to try|thinking (of|about)|going to try)\b/i;
const NUM = { a: 1, an: 1, one: 1, two: 2, couple: 2, three: 3, few: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12, several: 4 };
// "No running for two weeks" runs out one day. Gives that day, or nothing when no end was named. A time that already passed ("sore for two weeks") is not an end.
const NUMS = `\\d{1,2}|${Object.keys(NUM).join('|')}`, DAYN = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'], MONN = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'], MONRE = `(${MONN.join('|')})[a-z]*`;
const SPAN = new RegExp(`(?:\\bfor|\\bnext|\\banother|\\bwithin|\\bin|\\bwait|\\brest|^|[,.;:]|\\band|\\bfirst) ?(?:(?:about|around|at least|the|next|another|up to|roughly|maybe|a good|first) )*(?:a )?(${NUMS})(?: ?(?:-|to|or) ?(${NUMS}))?(?: more| of)? (day|week|month)s?\\b(?! (?:ago|now|already|since))`, 'g');
const TILL = new RegExp(`\\b(?:until|till|til) (?:about |around |at least )?(?:(tomorrow|next week|next month)|(?:next |this |the )?(${DAYN.join('|')})|${MONRE} (\\d{1,2})|(?:the )?(\\d{1,2})(?:st|nd|rd|th)?(?: of)? ${MONRE}|(?:the )?end of (?:the |this |next )?(week|month|${MONRE}))\\b`, 'g');
function limitEnd(text, now = new Date()) {
  const t = limText(text), out = [], at = (y, m, d) => new Date(y, m, d), y = now.getFullYear(), m = now.getMonth(), d = now.getDate(), coming = (mo, da) => { const x = at(y, mo, da); return x < at(y, m, d) ? at(y + 1, mo, da) : x; };
  for (const x of t.matchAll(SPAN)) { if (/\b(had|have|has|been|hurts?|hurting|sore|ach\w+|pains?|injur\w+|felt|feels?|bothering|bothered)\b[^,.;]{0,30}$/.test(t.slice(0, x.index))) continue; const n = Math.max(...[x[1], x[2]].filter(Boolean).map(v => NUM[v] || +v)); if (n) out.push(x[3] === 'month' ? at(y, m + n, d) : at(y, m, d + n * (x[3] === 'week' ? 7 : 1))); }
  for (const x of t.matchAll(TILL)) { const [, w, wd, mo, da, da2, mo2, end, mo3] = x; out.push(w ? w === 'tomorrow' ? at(y, m, d + 1) : w === 'next week' ? at(y, m, d + 7) : at(y, m + 1, d) : wd ? at(y, m, d + ((DAYN.indexOf(wd) - now.getDay() + 7) % 7 || 7)) : mo ? coming(MONN.indexOf(mo), +da) : da2 ? coming(MONN.indexOf(mo2), +da2) : end === 'week' ? at(y, m, d + ((7 - now.getDay()) % 7 || 7)) : end === 'month' ? at(y, m + 1, 0) : coming(MONN.indexOf(mo3) + 1, 0)); }
  const x = out.sort((a, b) => a - b)[0]; return x ? `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}` : '';
}
const N0 = "(?:\\d+(?:\\.\\d+)?|a couple(?: of)?|a few|an?|one|two|three|four|five|six|seven|eight|nine|ten|twelve|several|once|twice)", U0 = '(?:day|week|month|year)s?';
const num1 = v => +v || NUM[v.toLowerCase().replace(/^a (couple|few).*/, '$1')] || 1;
// How often, from phrases like "10 minutes a day" or "twice a week".
function howOften(s) {
  if (/\b(every ?day|daily|each day|nightly|most days|every (morning|night|evening|other day))\b/i.test(s) || new RegExp(`\\b${N0}[- ]*(?:x|times?|min(?:ute)?s?|hours?|sets?|sessions?)? ?(?:a|per|each|every) day\\b`, 'i').test(s)) return 'most';
  const m = s.match(new RegExp(`\\b(${N0})[- ]*(?:x|times?|days?|sessions?|visits?|nights?)? ?(?:a|per|each|every|\\/) ?week\\b`, 'i')); if (m) { const n = /^once$/i.test(m[1]) ? 1 : /^twice$/i.test(m[1]) ? 2 : num1(m[1]); return n >= 3 ? 'most' : 'some'; }
  return /\b(weekly|every week)\b/i.test(s) ? 'some' : /\b(now and (then|again)|occasional\w*|once in a while|every so often|once a month|here and there)\b/i.test(s) ? 'few' : null;
}
// How long they kept it up. How often, how long the pain has been there, and how long the relief lasted are not that.
function howLong(s) {
  const L = `(?:about |over |almost |around |like |roughly |maybe |the last |the past )*${N0}[- ]*(?:or \\w+ )?${U0}`;
  for (const re of [`\\b${N0}[- ]*(?:x|times?|min(?:ute)?s?|hours?|days?|sets?|sessions?|visits?|nights?)? ?(?:a|per|each|every|\\/) ?(?:day|week|month|night)\\b`, `\\b(?:had (?:this|it|that|the)(?: \\w+){0,3}|(?:has|have|had) (?:been )?(?:hurt\\w*|sore|ach\\w+|bother\\w*)(?: \\w+)?|(?:pain|hurt\\w*|sore|ach\\w+)(?: me)?) (?:for|since) ${L}`, `\\bc[ao]me?s? (?:right )?back (?:\\w+ )?(?:after|in|within) ${L}`, `\\b${L} ago\\b`, `\\b(?:help\\w*|eas\\w+|better|relief|lasted|good)(?: \\w+){0,2} (?:for |about )?(?:the )?${N0}(?: \\w+)? (?:day|week|month|hour)s?`]) s = s.replace(new RegExp(re, 'gi'), ' ');
  const all = [...s.matchAll(new RegExp(`(for )?(?:about |over |almost |around |like |roughly |maybe |the last |the past )*\\b(${N0})[- ]*(?:or \\w+ )?(day|week|month|year)s?\\b`, 'gi'))], m = all.find(x => x[1]) || all[0];
  if (!m) { const v = s.match(/\bfor (weeks|months|years|ages)\b/i); return v ? { weeks: 'w2', months: 'w3', years: 'w4', ages: 'w4' }[v[1].toLowerCase()] : null; }
  const d = num1(m[2]) * { day: 1, week: 7, month: 30, year: 365 }[m[3].toLowerCase()]; return d < 14 ? 'w1' : d <= 42 ? 'w2' : d <= 92 ? 'w3' : 'w4';
}
function howWent(s) {
  if (/\b(made|makes|making|got|gets|left) (it|me|things|my \w+|that)? ?(\w+ )?(worse|sorer|more sore)|aggravat|flared|irritat|\b(wrecked|destroyed|killed) (me|it|my)\b/i.test(s)) return { result: 'worse' };
  if (/\b(did(n['’]?t| not)|does(n['’]?t| not)|has(n['’]?t| not)|have(n['’]?t| not)|never|don['’]?t) (really |actually |seem to )?(help|work|do|make|change|fix)|no (real )?(change|difference|help|luck)|nothing (changed|happened|works|helped|helps)|(did|does|done) nothing|useless|waste of/i.test(s)) return { result: 'none' };
  const m = s.match(/help(s|ed)?|eas(es|ed)|feels? (better|good|great)|loosen(s|ed)|relief|better|fixed|cured|went away/i); if (!m) return {};
  if (/an? hour|(for|a) (few|couple) (of )?hours|minutes|right after/i.test(s)) return { result: 'brief', relief: 'hour' }; if (/(for|the) (a |one |the |rest of the )?day\b|until (the )?(evening|night|next)|that day/i.test(s)) return { result: 'brief', relief: 'day' }; if (/(few|couple( of)?|two|three) days/i.test(s) && /help|better|relief/i.test(s)) return { result: 'brief', relief: 'days' }; if (/(help\w*|eas\w+|better|relief|lasted|good)(?: \w+){0,2} for (?:about |over |almost )?(?:an? |a few |a couple of |\w+ |\d+ )(week|month)s?\b/i.test(s)) return { result: 'brief', relief: 'weeks' };
  if (/while i|as long as|until i stopped/i.test(s)) return { result: 'brief', relief: 'until' }; if (/c[ao]me?s? (right |straight |always )?back|temporar|short|a (bit|little)|for a while|not for long|at first|wore off|stopped (working|helping)|never lasts|doesn['’]?t last/i.test(s)) return { result: 'brief' };
  if (/for good|fixed|went away|gone|cured|sorted/i.test(s)) return { result: 'lasted' }; return {};
}
// "Rows made it worse" names one exercise. Only past results count: "squats hurt" is what sets it off, not something tried.
const LIFTED = [...Object.keys(NAMED).filter(id => MV[id]?.way === 'load').map(id => NAMED[id]), ...['Bench press', 'Dips', 'Pull-ups or pulldowns', 'Leg press', 'Leg curl', 'Curls'].map(n => LIFTRE[n])], QUIT = /\b(stopp?(ed|ing)?|quit(ting)?|skipp?(ed|ing)?|avoid(ed|ing)?|without|no more|laid off|cut(ting)? out|dropp(ed|ing)|gave up|(cut|cutting) back on) (the |my |doing )?(\w+ )?(and )?\w+/gi, PASTRES = /\b(made|helped|did nothing|did(n['’]?t| not) (help|work|do)|tried|been doing|wrecked|destroyed|flared|fixed|sorted)\b/i;
const namedIn = s => { s = s.replace(QUIT, ' '); return PASTRES.test(s) ? [...new Set(LIFTED.map(re => s.match(re)?.[0].toLowerCase()).filter(Boolean))] : []; };
const heardIn = s => ['hold', ...TRYWAYS].filter(w => HEAR[w].test(s) || w === 'load' && namedIn(s).length);
const whoDid = s => /physio|physical therap/i.test(s || '') ? 'physio' : /chiro|adjust/i.test(s || '') ? 'chiro' : /massag|rmt/i.test(s || '') ? 'massage' : '';
const OWNEND = /^(?!(?:it|that|this|they|these|those|nothing|both|neither|none|which|everything|pain|the|my|only|still|then|also|even|always|never|really|actually|just|later|eventually|has|have|had|did|does|was|were|is|not|no|definitely|probably|kind|sort)\b)[a-z][\w-]*(?: [\w-]+)? (?:made (?:it|me|things|my \w+)|helped|didn['’]?t (?:help|work|do)|did (?:not|nothing)|worked|flared)\b/i;
// One sentence can hold several things with different endings: "massage helped but stretching made it worse".
function clauses(sen) {
  const bits = sen.split(/(\s*(?:;|,?\s*\b(?:but|while|whereas|though|although)\b|,?\s*\band\b|,)\s*)/i), out = [];
  for (let i = 0; i < bits.length; i += 2) { const t = bits[i].trim(), j = i ? bits[i - 1].trim().toLowerCase() : ''; if (!t) continue; const cur = out.at(-1);
    if (heardIn(t).length || !cur || OWNEND.test(t)) out.push({ t, own: t, tail: '', turn: /but|while|whereas|though/.test(j) }); else { cur.t += ` ${j} ${t}`; cur.tail += ' ' + t; } }
  return out.filter(p => heardIn(p.own).length && !NEVER.test(p.own));
}
function hearTries(text) {
  text = root.KNOW.mend(text).replace(/\b(have ?n['’]?t|have not|did ?n['’]?t|did not|never) (really |actually )?(tried?|done?|do) (anything|much|a lot|nothing)( else)?,? (except|but|apart from|besides|other than|beyond)\b/gi, 'tried');
  const got = [], put = o => { const old = got.find(g => g.way === o.way && (o.way !== 'hands' || whoDid(g.what) === whoDid(o.what))); if (old && o.result && !old.result && o.what) old.what = o.what; old ? Object.assign(old, Object.fromEntries(Object.entries(o).filter(([k, v]) => v != null && old[k] == null))) : got.push(o); };
  for (const sen of text.split(/(?<=[.!?\n])\s+|\n+/)) {
    if (NOTME.test(sen) && !/\bi (tried|did|used)\b|\bi['’]?ve\b/i.test(sen) || /\?\s*$/.test(sen) && !/\btried\b/i.test(sen)) continue;
    if (!DONE.test(sen) && !namedIn(sen).length || !heardIn(sen).length) { const last = got.at(-1), r = howWent(sen); if (last && r.result && !last.result && /^(it|that|this|both|neither|but|nothing|they|no|zero|still|helped|worked|didn['’]?t|did|made|felt|came)\b|^(\w+ ){0,3}(them|those|these|it)\b/i.test(sen.trim())) for (const g of got.filter(g => !g.result)) Object.assign(g, r, g.weeks || !howLong(sen) ? {} : { weeks: howLong(sen) }, g.often || !howOften(sen) ? {} : { often: howOften(sen) }); continue; }
    const ps = clauses(sen).map(p => { const ways = heardIn(p.own).filter((x, _, all) => !(x === 'load' && all.includes('hands') && /exercises/i.test(p.own))), mixed = ways.length > 1 && howWent(p.own).result; return { ...p, ways, r: mixed ? {} : howWent(p.t), weeks: howLong(p.t), often: howOften(p.t), shared: !howWent(p.own).result && howWent(p.tail).result }; });
    // "ice and a roller for a month, nothing helped": the ending belongs to everything listed before it
    for (let i = ps.length - 2; i >= 0; i--) { const p = ps[i], n = ps[i + 1]; if (n.turn || p.r.result) continue; const bare = p.own.split(/\s+/).length <= 3 && !/\b(tried|did|used|went|got|had)\b/i.test(p.own); if (n.r.result && (n.shared || bare)) { p.r = n.r; p.shared = n.shared; } if (!p.weeks && (n.shared || bare) && !/(day|week|month|year)s? of\b/i.test(n.own)) p.weeks = n.weeks; if (!p.often && (n.shared || bare)) p.often = n.often; }
    const every = sen.match(/\b(neither|none of (?:them|it|that|those)|both|they all|all of (?:them|it|that)) (?!of my|my|sides|legs|arms|knees|shoulders|hips|feet|hands)\w.*$/i), er = every && howWent(every[0].replace(/^neither/i, 'nothing')); if (er?.result) for (const p of ps) if (!p.r.result) p.r = er;
    for (const p of ps) { const nm = namedIn(p.t).filter(x => p.own.toLowerCase().includes(x)); for (const way of p.ways) put({ way, what: way === 'move' ? p.own.match(HEAR.move)?.[0].match(/mobility \w+|walk\w*|swim\w*|cycl\w*|moving( around)?/i)[0].toLowerCase() : way === 'load' && nm.length ? and(nm) : p.own.match(HEAR[way])?.[0].toLowerCase(), weeks: p.weeks, often: p.often, ...(way === 'hands' && whoDid(p.own.match(HEAR.hands)?.[0]) ? { kind: whoDid(p.own.match(HEAR.hands)[0]) } : {}), ...p.r }); }
  }
  return got;
}
// "Is that new thing still there?" in someone's own words. When it isn't clear, it says so (null) and the buttons stay up. "No, still numb" means it is still there.
function stillThere(s0, t = {}) {
  const s = ' ' + root.KNOW.mend(s0).toLowerCase().replace(/['’‘`]/g, '').replace(/\b(is|was|has|have|do|did|does|are) not\b/g, '$1nt').replace(/\b(cannot|can not|couldnt|could not|unable to)\b/g, 'cant').replace(/[.!]+\s*$/, '').replace(/\s+/g, ' ').trim() + ' ';
  const SY = '(?:numb\\w*|tingl\\w*|weak\\w*|dizz\\w*|lightheaded|pins and needles|burn\\w*|blurr\\w*|dead|heavy|buzz\\w*|asleep|unsteady|spinning|droop\\w*|headaches?)';
  const yes = /^ (oh |well |um+ |sadly |unfortunately |kinda |kind of |sort of |i think )*(yes|yeah|yep|yup|ya|yea|it is|it does|they are|i do)\b/.test(s), no = /^ (oh |well |um+ )*(no|nope|nah|not any ?more|no longer)( it (isnt|doesnt|hasnt))?( thanks?| thank god| luckily)? $/.test(s);
  // Seen: a medical person looked, and there is a result. Told to go in, still waiting, a friend, a phone line or the person who did it: not seen.
  const med = 'doctor|doc|dr|gp|hospital|er|a and e|clinic|neurologist|surgeon|specialist|nurse practitioner|emergency' + (t.kind === 'physio' ? '' : '|physio\\w*'), clear = /\b(checked|tested|examined|scanned|looked at|cleared|all clear|ruled out|ct|mri|x ?ray|did (some )?tests)\b/.test(s), verdict = /\b(said|says|told me|found|thinks?)\b[^.]{0,20}\b(im|its|it is|i am|everything|all|nothing|no|a|just)\b[^.]{0,14}\b(ok|okay|fine|good|clear|normal|serious|wrong|pinched|trapped|irritated|nerve|muscle|strain)\b/.test(s);
  const notyet = /\b(go|going) (back )?(in|to)\b(?=[^.]*\b(said|told|says|should)\b)|\b(said|told me|says|should|need|have) (to |i )?(should )?(to )?(go|get|come|see|wait|call)\b|\b(come back|wait\w*|full|closed|cant see|left before|so i left|before (the|my|i|they)|appointment|booked|tomorrow|not yet|havent|hasnt|didnt|isnt|wants? (an?|me|to)|needs?|referr\w*|refer|order\w*|stroke|serious(?!ly)|worried|urgent\w*|google\w*|internet|chatgpt|ai|friend|buddy|mate|wife|husband|partner|mom|mum|dad|brother|sister|line|811|111|phone\w*|called|calling|chiro\w*|massage\w*|osteo\w*|masseu\w*|therapist|started after|at the (er|hospital|clinic) (now|right now))\b/.test(s) && !/\b(nothing|not|isnt|wasnt) (\w+ )?serious\b/.test(s);
  const medic = new RegExp(`\\b(${med})\\b`).test(s), seen = medic && (clear || verdict) && !notyet; if (seen) return new RegExp(`\\bstill\\b|\\bcame back\\b`).test(s) && !verdict ? undefined : 'seen'; if (!seen && /\b(said|says|told|telling|wants?|wanted|advised)\b[^.]*\b(go|get|come|head)( \w+){0,3} (in|er|hospital|emergency|seen|checked|now|today|a and e)\b/.test(s)) return 'yes'; if (medic || /\b(nurse|chiro\w*|massage\w*|osteo\w*|therapist|google|he|she|they)\b[^.]{0,30}\b(said|says|told|thinks?|checked|looked)\b|\b(checked|looked at)\b/.test(s)) return /\bstill\b/.test(s) && !/\bstill (wait|need|have to)/.test(s) ? 'yes' : undefined;
  // Gone: only a short, plain answer with nothing hanging off it.
  const lead = '(?:(?:no|nope|nah|yes|yeah|oh|well|thankfully|luckily|thank god|ok|its|it|that|this|the|has|have|is|are|im|i am|i feel|all|just|completely|totally|fully|already|eventually|then|and|thing|feeling|' + SY + ')[ ,]+)*', tail = '(?:[ ,]*(?:now|again|already|today|yesterday|thanks|the (?:next|same) (?:day|morning)|that (?:day|night|evening)|(?:after|within|in) (?:about |like |maybe )?(?:an?|one|two|three|a few|a couple(?: of)?|\\d+|the) (?:\\w+ )?(?:minutes?|mins?|hours?|hrs?|days?|weeks?|while)|on its own|by itself|for good|a (?:while|day|few days|week) ago|completely|totally|fully|since))*';
  const GONE = `(?:gone(?: away)?|went away|passed|wore off|stopped|cleared(?: up)?|disappeared|resolved|recovered|back to normal|all good|good|fine|normal|ok|okay|better(?= now)|not (?:there|numb|dizzy|weak|tingly|tingling|an issue|a problem)(?: any ?more| now)?|not any ?more|no longer (?:there|${SY})|no more ${SY}|no ${SY}(?: any ?more| now)|isnt (?:there|${SY})(?: any ?more| now)?|(?:it )?(?:only )?lasted (?:about |like |maybe )?(?:an?|one|two|a few|a couple(?: of)?|\\d+) (?:minutes?|mins?|hours?|hrs?|days?)(?:[ ,]*(?:and|then)*[ ,]*(?:it )?(?:went away|stopped|was gone|cleared(?: up)?|passed))?)`;
  if (no || new RegExp(`^ ${lead}${GONE}${tail} $`).test(s) && !/\?/.test(s0)) return yes ? null : 'gone';
  // Anything that says or hints it is still there. When in doubt this is where it goes, never to "gone".
  const signs = root.KNOW.treated.signs?.(s0), hint = new RegExp(`\\b${SY}|\\b(still|c[ao]me?s? (\\w+ )?back|its back|return\\w*|on and off|comes and goes|keeps?|stay(s|ed)|spread\\w*|worse\\w*|same|no change|nothing has changed|improv\\w*|getting better|a (tiny |little |wee )?(bit|little)|mostly|almost|nearly|partly|sometimes|less|constant\\w*|all (the time|day|night)|every (day|morning|night|time)|there|weird|strange|funny|off|cotton|cant|not|isnt|hasnt|havent|never|didnt|wont|doesnt|dont|but|except|unless|apart|only (when|at|if)|when i|if i|hope|wish|thought|supposed|should it|since|now its|other (hand|arm|leg|side)|whole)\\b|\\d ?%`).test(s), about = /\b(neck|pain|(?<!c[ao]me |comes |coming )back|soreness)\b/.test(s) && !new RegExp(`\\b${SY}|\\b(but|not|still)\\b`).test(s);
  if (yes || signs || hint && !about && !/^ (im |i am )?(not sure|dont know|cant tell|cant say|hard to say|not certain|never thought)\b/.test(s)) return 'yes'; return undefined;
}
// Reads a typed answer to one of my own follow-up questions, for when the AI is not there.
function readAnswer(t, k, text) {
  const s = text.trim().toLowerCase().replace(/[.!]+$/, ''), out = {}, os = TRYQ[k]?.o(t) || [], hit = s.length > 2 && os.find(o => o.t.toLowerCase() === s || o.t.toLowerCase().startsWith(s + ',') || s.includes(o.t.toLowerCase())); if (hit) out[k] = hit.v;
  const w = howLong(s), f = howOften(s), r = howWent(s); if (t.weeks == null && w && k !== 'relief') out.weeks ??= w; if (t.often == null && f) out.often ??= f; if (t.result == null && r.result) Object.assign(out, r);
  if (k === 'how' && (out.how == null || out.how !== 'new')) { const u = s.replace(/\b(no|not|without|never|did(n['’]?t| not) (get|have|feel|go)|wasn['’]?t)( any| really| a)? ?(new )?(numb\w*|tingl\w*|weak\w*|pins and needles|dizz\w*)(( or| and|,)( any| no)? (numb\w*|tingl\w*|weak\w*|pins and needles|dizz\w*))*|\bnothing (new|else)\b|\b(no|not|isn['’]?t|wasn['’]?t)( any\w*)? new\b/g, ' '); if (/numb|weak(?!end)|tingl|pins (and|n|&) needles|light ?-?headed|heavy|shooting|(bad|severe|awful|worst) headache|ringing|(can['’]?t|cannot|could ?n['’]?t) (grip|hold|see)|dead\b|can['’]?t feel|no feeling|lost (feeling|strength)|dizz|faint|electric|shock|burning down|double|blurr|something new|\bnew\b/.test(u)) out.how = 'new'; }
  if (k === 'now') { const v = stillThere(s, t); if (v !== undefined) v ? out.now = v : delete out.now; }
  if (out[k] == null && k === 'how') out.how = /next (day|morning)|day after/.test(s) ? 'next' : /while|during/.test(s) ? 'during' : /week|days/.test(s) ? 'days' : undefined;
  if (out[k] == null && ['harder', 'trigger'].includes(k)) { const y = /^(yes|yeah|yep|yup)\b/.test(s), n = /^(no|nope|nah)\b/.test(s); if (y || n) out[k] = { harder: ['yes', 'no'], trigger: ['same', 'none'] }[k][n ? 1 : 0]; }
  if (out[k] == null && k === 'relief') out.relief = /hour|minute/.test(s) ? 'hour' : /(few|couple|two|three|2|3) days/.test(s) ? 'days' : /week|month/.test(s) ? 'weeks' : /day|evening|night/.test(s) ? 'day' : /as long|while/.test(s) ? 'until' : undefined;
  for (const x of Object.keys(out)) if (out[x] == null || !TRYQ[x]?.o({ ...t, ...out })?.some(o => o.v === out[x])) delete out[x]; return out;
}
// Several things that set it off read as one line.
const setOff = l => { const w = l.filter(f => f.t.startsWith('it is set off by ')), r = l.filter(f => !w.includes(f)); return [...(w.length ? ['it is set off by ' + and(w.map(f => f.t.slice(17)))] : []), ...r.map(f => f.t)]; };
// "Running made it worse": something they do, not a treatment they tried.
const DOES = ['Running', 'Sprinting', 'Jumping', 'Cycling', 'Shrugs and heavy carries'], hearHurts = text => text.split(/(?<=[.!?\n])\s+|\n+|,\s*|\b(?:but|and then|although|though)\b/i).flatMap(p => p && !NOTME.test(p) && !/\?\s*$/.test(p) && !/\b(did(n['’]?t| not)|does(n['’]?t| not)|never|don['’]?t) (make|flare|hurt|aggravate)/i.test(p) && howWent(p).result === 'worse' ? DOES.filter(n => LIFTRE[n].test(p)) : []);
root.WHY = { afterBreak, justBack, sinceBreak, AWAY, placesIn, eatsSaid, bodyOf, recordOf: id => ALL[id] || null, does, noTest, limMiss, offFeet, seated, onFeet, boneAt, looseBones, boneStops, mayDo, limName, LIMWAY, limitsOpen, readLimits, limitEnd, limitsOf, limitNo, guards: (c, rec) => guards(c, rec), worksOn, lockOpen, lockSay: LOCKSAY, signsOf: (c, rec) => signsOf({ c, has: K.clues(c, rec) }), hadBreak, healing, stillThere, setOff, boneWait, boneOpen, boneSign: (c, rec) => boneSign({ c, rec, has: K.clues(c, rec) }), nerveSign: (c, rec) => !!nerve({ c, has: K.clues(c, rec) }), boneSay: BONESAY, nerveSay: NERVESAY, spotOf, spotAt, others, pause, daysAgo, nerveOpen, goodWeeks, held, hearHurts, STAND, testOk, didIt, trains, saysTrains, levelOf, sameSide, plainFirst, WAYS, ROLES, RANK, GRADES, STUDY, TRY, TRYWAYS, TRYQ, RESULTS, RULES, told, weigh, pros, cons, headline, versus, nextQ, worth, skipped, moved, flips, trail, choose, lifts, verdict, tryNext, tryLine, triesFor, learned, unknown, own, hearTries, readAnswer, whoDid, namedIn, FAIR, and };
})(typeof window !== 'undefined' ? window : globalThis);
