// Dot Body: the improving side. A goal has a space of its own, like an issue: where you stand, a chat, a plan and progress.
// goaldata.js holds the catalogue (goals, abilities with home tests, what each exercise builds and loads), goalplan.js does the sums. app.js hands over the rest (A).
// A goal in the record: { id, goal, n, at, t, st: on | done | gone, hue, step, stepAt, doneAt }. Its plan is a routine under the same id, so sessions, the morning question and the day plan treat it like any other.
// What somebody can do belongs to them and not to one goal: rec.marks = [{ id, cap, v, at, t, l, r }]. l and r: the left and the right side, when both were tested (sides.js). v is then the worse of the two.
// The plan also knows what they have earned: took = { exercise: the one that stands in its place now }, had = { exercise: the amount it had reached }, ids = the exercises as they were planned. With no plan left it waits on the goal (kept).
window.GOALS = (A, MORE, SPACES) => {
const { h, cap, nice, toast, MOVES, W, $ } = A, M = window.MEM, KB = window.KB, G = KB.goals, T = KB.tags, AT = window.ATLAS, PARTS = window.GOALDATA.parts || {};
const low = s => s && !/^Achilles/.test(s) ? s[0].toLowerCase() + s.slice(1) : s, // a name keeps its capital
  ago = d => M.ago(d), day = () => M.day(), all = () => (A.rec.goals || []).filter(g => G.goals[g.goal]), on = () => all().filter(g => g.st === 'on'), byId = id => all().find(g => g.id === id) || null, of = g => G.goals[g.goal], live = () => A.live();
const GROUPS = { strength: 'Get stronger', muscle: 'Build muscle', mobility: 'Move more freely', control: 'Balance and control', power: 'Speed and jumps', endurance: 'Keep going longer', heart: 'Heart and health', body: 'Body weight', skill: 'Learn a skill', sport: 'For my sport', daily: 'Everyday life', comeback: 'Come back stronger', feel: 'Feel better' };
const LV = ['Just starting', 'Getting there', 'Good', 'Strong', 'Top'], KIT = { band: 'Elastic band', dumbbell: 'Dumbbells', kettlebell: 'Kettlebell', barbell: 'Barbell', bench: 'Bench', bar: 'Pull-up bar', box: 'Step or box', rope: 'Skipping rope', ball: 'Ball', roller: 'Foam roller' };
const EV = { strong: 'Well studied', moderate: 'Some good studies', weak: 'Thin proof', expert: 'What coaches agree on' };
const GP = window.GOALPLAN, CARE = GP.CARE;

// ---------- the person ----------
const teen = () => M.minor(A.rec), who = () => ({ age: M.ageNum(A.rec), sex: A.rec.prefs?.norm || 'm' }), known = () => (!!A.rec.prefs?.norm || teen()) && !!A.rec.age && Array.isArray(A.rec.prefs?.kit);
const kit = () => Object.keys(KIT).filter(k => M.hasKit(A.rec, k) === true), lacking = r => (r?.items || []).some(x => (T[x.id]?.kit || []).some(k => KIT[k] && M.hasKit(A.rec, k) === false && !G.has(x.id, kit()))); // the same reader as for the routines of issues
// Clearly worse, or too much: it counts from the sessions, so it is known on every phone, and also from the plan itself.
const hot = r => !!(r && (r.flare || A.flareOf(r.cid)));
// Ticked or unticked: written down with its time, so the newest word counts and two phones can join their lists.
function setKit(p, l, yes = true) { const now = Date.now(); for (const w of l) (p.kitT ||= {})[w] = yes ? now : -now; p.kit = yes ? [...new Set([...(p.kit || []), ...l])] : (p.kit || []).filter(w => !l.includes(w)); p.kitAt = now; if (yes) delete p.noKit; }
// "I have that now", from the plan: it counts for every goal, and the exercise comes in at once.
function tick(l) { const p = A.rec.prefs ||= {}; setKit(p, l); for (const x of on()) if (A.rec.routines[x.id]) renew(x, `With ${W.and(l.map(w => TOOL[w][0]))}`); A.save(); A.paint(); toast('Your plan has it now'); }
const TOOL = { band: ['your elastic band', 'an elastic band'], dumbbell: ['your dumbbells', 'dumbbells or two full bottles'], kettlebell: ['your weight', 'a dumbbell, a kettlebell or a heavy bag'], barbell: ['your barbell', 'a barbell'], bench: ['your bench', 'a bench'], bar: ['your pull-up bar', 'a pull-up bar'], box: ['your step', 'a sturdy step or box'], rope: ['your rope', 'a skipping rope'], ball: ['your ball', 'a small ball'], roller: ['your roller', 'a foam roller'] }, tools = (l, id) => W.and((l || []).map(w => id === 'kettlebell_swing' && w === 'kettlebell' ? 'a kettlebell' : TOOL[w]?.[1] || w)), alsoBar = (l, id) => ((l || []).includes('bar') ? ' A bar at a playground works too.' : '') + ((l || []).includes('box') && ['step_up', 'step_down', 'single_leg_calf_raise'].includes(id) ? ' The lowest stair works too.' : '');
// The newest result of every ability.
// A result of one side alone counts for no plan: it may be the better side, and a plan goes by the other one.
const half = m => (m.l == null) !== (m.r == null), base = () => { const b = {}; for (const m of A.rec.marks || []) if (!half(m) && !b[m.cap] || !half(m) && (m.t || 0) >= (b[m.cap].t || 0)) b[m.cap] = m; return b; };
const marksOf = c => (A.rec.marks || []).filter(m => m.cap === c && !half(m)).sort((a, b) => (a.t || 0) - (b.t || 0)), stand = g => standOn(of(g), g);
// Their first result for a goal: the last one from before it started, or the first one after.
const firstOf = g => c => { const l = marksOf(c); return ((g?.at && l.filter(m => m.at <= g.at).at(-1)) || (g ? l[0] : l.at(-1)))?.v ?? null; };
// The tables are made from grown-ups. Under 18 nobody is held against them, so a result stays a plain number and the plan starts light. What is about weight, fat and food stays out where that talk does harm.
const levels = () => teen() ? {} : base(), about1 = c => W.does(c, 'body');
function standOn(G1, g) {
  const st = G.stand(G1, levels(), who(), { first: firstOf(g), skip: touchy() ? about1 : null }), b = base();
  if (teen()) { for (const x of st.needs) { const v = b[x.cap]?.v ?? null, q = G.finish(G1, x.cap, x.need, who()), own = q?.own && q.is; Object.assign(x, { v, at: b[x.cap]?.at || null, to: own ? q.to : null, hit: !!own && v != null && G.past(x.cap, +v, q) }); } const l = st.needs.filter(x => x.is); st.there = l.length > 0 && l.every(x => x.hit); } // only what the goal itself names, never a number of grown-ups
  return st;
}

// ---------- what this body may not do right now ----------
// The issues as the planner needs them. off: nothing that loads that part. It is off with an open warning, unanswered safety questions, a sore bone, a fresh strain, a sign of a nerve, or a joint that locks.
function issues(no = W.others(null, A.rec)) {
  const out = []; for (const y of no.list) { const o = y.o, gone = o.status === 'gone'; if (gone && !y.b && !y.h && !y.fr) continue;
    out.push({ id: o.id, name: o.loose ? 'a broken bone you told me about' : SPACES.yours(o), region: o.region, off: !!(y.b || y.fr || y.nv || y.lock || y.h || !gone && !o.loose && A.unasked(o)), leg: !!(y.b || y.h) && ['hip', 'thigh', 'knee', 'shin'].includes(o.region), pain: gone || o.loose ? 0 : Math.max(+SPACES.painNow(o) || 0, y.t === 'high' || !o.judged ? 6 : 0), worse: [].concat(o.a?.worse || []).filter(x => typeof x === 'string') }); }
  return out;
}
// THE GATE. Every exercise and every home test goes through this one rule, wherever it is offered: a new plan, a saved plan that is started, a next step, an easier step, a test.
// The rules are those of why.js (others, and goalRules for what only goals ask of a body), the same for the old and the new exercises. g: the goal it is for, because that can say something about the person too (a pregnancy, a new hip). clash() stays as a second pair of eyes. No record of an exercise means no.
// Gives back a function: null, or { k, say, when, by }. Its list l is the open issues.
function gate(g, rec = A.rec) {
  const rule = W.others(null, rec, g || 1), ends = window.THINK?.endsOf?.(rec), l = issues(rule), avoid = new Set(rec.prefs?.avoid || []), leg = l.find(o => o.leg), part = named(g);
  const f = id => { const v = W.recordOf(id), test = !T[id], no = (k, say, when = '') => ({ k, say, when }); if (!v) return no('unknown', 'I have no safety rules for this one yet, so I leave it out.');
    if (avoid.has(id)) return no('avoid', 'You asked me to leave it out.'); if (rec.health === 'limit' && id !== 'walk') return no('health', test && !id.startsWith('do.') ? 'A doctor limits your exercise, so no tests.' : 'A doctor limits your exercise.', 'once they say more is fine');
    const end = test && ends?.(id); if (end) return no('told', end); // a joint that should not go to its very end, whatever else is sore
    const q = rule(id); if (q && !(rec.health === 'limit' && id === 'walk' && q.k === 'other')) return q.by ? q : { ...q, by: l.find(o => q.say?.includes(o.name))?.id }; // which issue it was is in the words
    if (leg && (W.does(id, 'stands', 'one', 'jar', 'kneel', 'toes') || LEG.some(p => T[id]?.loads?.[p] > 1))) return no('bone', `Nothing that loads that leg because of ${leg.name}.`, 'once a doctor says you can load it again');
    if (part && !test && id !== 'walk' && !part.has(id)) return no('path', 'This part of the way back only has its own exercises.', 'with a later part');
    if (test) { const o = l.find(o => o.off && v.works.includes(o.region)); return o ? { by: o.id, k: 'off' } : null; } return G.clash(id, l); }; f.l = l; f.of = o => rule.list.find(y => y.o === o) || {}; return f;
}
// On the way back after an operation or an injury, the early parts of the path allow what they name and nothing else.
const LEG = ['hip', 'knee', 'hamstring', 'groin', 'calf', 'ankle', 'foot'], named = g => g?.goal && G.named(of(g), g.step || 0) ? new Set(of(g).path.slice(0, (g.step || 0) + 1).flatMap(p => p.ex.flatMap(id => [id, T[id]?.before]))) : null;
// The words for a no that comes from an issue.
const CLASH = { off: n => `It waits until ${n} ${/^both /.test(n) ? 'have' : 'has'} been checked or calmed down.`, heavy: n => `It loads ${n} hard.`, hurts: n => `It goes into what sets off ${n}.`, sore: n => `It loads ${n}, and that is sore right now.`, kit: () => 'It needs something you don’t have.', later: () => 'Too big a step for now.' };
const sayNo = (x, l) => x.say || (CLASH[x.k] || CLASH.later)(l.find(o => o.id === x.by)?.name || 'a sore spot');
// Goals about weight and food, and goals that count calories or hang on getting lighter. They wait while that talk can do harm: with an eating disorder, now or told earlier, in pregnancy, and under 18.
const eating = () => W.eatsSaid(A.rec), baby = () => !!W.bodyOf(A.rec).baby, touchy = () => eating() || baby() || teen();
const lean = new Map(), weighty = G1 => { if (!lean.has(G1.id)) lean.set(G1.id, G1.group === 'body' || /kcal|calor/i.test(JSON.stringify([G1.sign, G1.dose, G1.path, G1.mistakes])) || G1.needs.some(([c, , w]) => c === 'c.fat' && w >= .9)); return lean.get(G1.id); };
const offered = G1 => !(weighty(G1) && touchy()), waits = g => !offered(of(g));
const waitSay = () => eating() ? 'Because of what you told me about eating, goals about weight and food wait. Other goals are fine.' : baby() ? 'In pregnancy, goals about losing weight wait. Your midwife or doctor can tell you what is right for you now.' : 'You are under 18, so goals about weight and food wait. If you worry about your weight, talk to a parent and your doctor.';
// Words about eating that the list in knowledge.js does not know yet: very little food in a day, and being sick after meals. They count in the chat and in every search box.
const EATSAY = /\b(?:eat|eating|ate|live on|living on|surviv\w+ on)(?: (?:only|just|about|around|maybe|like|under|less than|roughly|at most|no more than|i|have))* [1-9]\d\d ?(?:k ?cals?|kcals?|calories|cals?)\b(?! (?:more|extra|less|fewer|too much|over|above|surplus|deficit|per meal|a meal|each meal|for (?:breakfast|lunch|dinner)|at (?:breakfast|lunch|dinner)|snack\w*|before|after))(?: (?:a|per|each|every) day| daily| in a day)(?! (?:more|less|extra|over|too much))|\bi (?:always |often |sometimes |usually |keep |then |have to |need to )*(?:throw(?:ing)? up|puk(?:e|ing)|vomit(?:ing)?|get sick|make myself sick) (?:right |straight |always |just )?after (?:i eat|i have eaten|eating|meals?|every meal|each meal|dinner|lunch|food)\b(?! (?:\w+ )?(?:bad|old|off|spoiled|raw|too much|sushi|fish|chicken|oysters?|seafood|there|out))(?![^]*\b(?:pregnan\w*|food poisoning|stomach (?:bug|flu)|virus)\b)|\b(?:how (?:to|do i|can i)|i want to|help me) (?:stop|quit) eating(?: (?:at all|completely|food|altogether))?\s*(?:[.?!,]|$)/;
if (!window.KNOW.DANGER.some(d => d.own === 'eat')) window.KNOW.DANGER.push({ level: 'eating', own: 'eat', why: 'Thank you for telling me. What you describe matters more than any exercise plan.', re: { test: t => EATSAY.test(String(t).toLowerCase().replace(/['’‘`]/g, '')) } });
// Two things are written down so they stay known when the warning is closed or the goal is gone: trouble with eating, and a pregnancy that only the goal told me about. They stand in the record under "Your words", and only the person takes them off.
function learn() {
  const rec = A.rec, note = (k, t) => { (rec.risks ||= {})[k] = { t, at: day(), w: Date.now() }; A.save(); }; if ((!rec.risks?.eat || rec.risks.eat.off) && eating()) note('eat', 'Trouble with eating'); if (!rec.risks?.baby && on().some(g => CARE[g.goal]?.baby) && !M.risksOf(rec).baby) note('baby', 'I am pregnant');
}

// ---------- the plan ----------
const mid = (a, b, k) => Math.round(a + (b - a) * k), sided = x => window.KNOW.sidesFor({ items: [x] }).items[0]; // both sides or one: worked out here, so a plan says the same before and after it is taken
// One exercise with its amount. It starts low in its range and with a round less than the full amount: the first weeks are for getting used to it.
const itemFor = (id, have) => sided(amount(id, have));
function amount(id, have = 1) {
  const m = MOVES[id], d = T[id].dose || {}, x = { id, side: m.side === 'each' ? 'each' : '' };
  if (d.min) return { ...x, sets: 1, secs: mid(d.min[0], d.min[1], have > 2 ? .3 : 0) * 60, lo: d.min[0] * 60, hi: d.min[1] * 60 }; const top = d.sets || 3, sets = Math.max(1, have >= 2.3 ? top : top - 1);
  if (d.hold) { const s = [].concat(d.hold)[0]; return { ...x, sets, top, secs: have >= 2 ? s : Math.max(10, Math.round(s * .6 / 5) * 5), lo: 10, hi: s }; } const [lo, hi] = Array.isArray(d.reps) ? d.reps : [d.reps || 8, d.reps || 12]; return { ...x, sets, top, reps: mid(lo, hi, have >= 3 ? .4 : 0), lo, hi };
}
// The amount this part of the path asks for, for the exercises it is about. It starts under that: a round or two less, and fewer repeats. Small steps bring it there (adjust), never a general maximum. way: how the exercise is done in this part.
function inPart(x, J, have = 1) {
  const a = J.amt?.[x.id], w = J.way?.[x.id]; if (w) x.way = w; if (x.id === 'run') return runItem(x, J); if (!a) return x; const [top, lo, hi] = a, k = MOVES[x.id].mins ? 60 : 1, one = lo === hi, first = x.secs ? k > 1 ? (one && hi >= 20 ? Math.round(hi * .7 / 5) * 5 : lo) * 60 : one ? Math.max(5, Math.round(hi * .65 / 5) * 5) : lo : one && hi > 4 ? Math.round(hi * .75) : lo;
  Object.assign(x, { sets: have >= 2.3 ? top : Math.max(1, Math.round(top * .65)), top, lo: first, hi: hi * k }); if (x.secs) x.secs = first; else x.reps = first; if (top < 2) delete x.top; return x;
}
// Running starts with running and walking in turns, unless they told how long they can run. The ladder is close to the one of the Couch to 5K programme of the English health service. [rounds, seconds of running, seconds of walking]. After the last step it is one run of 20 minutes.
const LADDER = [[8, 60, 120], [8, 90, 120], [7, 120, 120], [6, 180, 120], [5, 240, 120], [4, 300, 120], [3, 480, 120], [2, 600, 120], [2, 720, 60]], WHOLE = LADDER.length, canRun = () => A.rec.prefs?.runs?.m ?? null, rungOf = m => m == null ? 0 : m >= 20 ? WHOLE : Math.max(0, LADDER.findLastIndex(q => q[1] <= m * 60) - 1);
const onRung = (x, i, J) => { const q = LADDER[i], a = J.amt?.run || [1, 20, 20]; for (const k of ['walk', 'top', 'lo', 'hi']) delete x[k]; return Object.assign(x, q ? { iv: i, sets: q[0], secs: q[1], walk: q[2] } : { iv: WHOLE, sets: 1, secs: Math.max(20, Math.min(a[2], Math.max(20, canRun() ?? 0))) * 60, lo: 1200, hi: Math.max(20, a[2]) * 60 }); };
function runItem(x, J) {
  const a = J.amt?.run, m = canRun(), warm = a && a[2] <= 10, back = J.back; if (warm) return Object.assign(x, m >= 10 ? { sets: 1, secs: 600, lo: 600, hi: 600, iv: WHOLE } : { sets: 5, secs: 60, walk: 60, iv: 0 }); // before sprints: ten easy minutes
  return onRung(x, Math.min(back ? 0 : rungOf(m), J.iv ?? WHOLE), J);
}
// One step further with running. A run gets a tenth longer at most: more than that over the longest run of the last 30 days came with more injuries in 5205 runners (Frandsen 2025, doi 10.1136/bjsports-2024-109380).
const longer = x => Math.min(x.hi, x.secs + Math.max(60, Math.floor(x.secs * .1 / 60) * 60)), runSay = x => x.walk ? `run ${mins1(x.secs)}, walk ${mins1(x.walk)}, ${x.sets} times` : `run ${mins1(x.secs)} without a break`, mins1 = s => s < 60 || s % 60 ? s > 120 ? `${s / 60} minutes` : `${s} seconds` : s === 60 ? '1 minute' : `${s / 60} minutes`;
function runUp(x, J) { const to = J.amt?.run?.[2] <= 10 ? 0 : J.iv ?? WHOLE; if ((x.iv ?? WHOLE) < to) onRung(x, x.iv + 1, J); else if (!x.walk && x.secs < x.hi) x.secs = longer(x); else return ''; return runSay(x); }
// What they had, inside what this part asks for now. Another way of doing it starts low again. A plan from before the parts had amounts of their own keeps what it had.
function keepIn(n, o, J, step) {
  const was = { ...n, ...earned(o) }; if (n.id === 'run' && o.secs && !o.walk) delete was.walk; if (o.pt == null) { if (n.id === 'run') was.iv = WHOLE; return n.id === 'run' && !o.secs ? n : was; } if (n.id === 'run') return o.pt === step || o.iv == null ? { ...was, ...(was.walk ? {} : { hi: Math.max((J.amt?.run?.[2] || 20) * 60, was.secs) }) } : (o.iv > n.iv || o.iv === WHOLE && n.iv === WHOLE) && !J.back ? o.iv === WHOLE && n.iv === WHOLE ? { ...n, secs: Math.min(o.secs, n.hi) } : onRung({ ...n }, Math.min(o.iv, J.iv ?? WHOLE), J) : n;
  if (!J.amt?.[n.id]) return o.pt === step ? was : { ...was, ...(n.way ? { way: n.way } : {}) }; if (o.pt !== step && (o.way || '') !== (n.way || '')) return n; if (o.pt !== step && o.reps > n.hi) return { ...n, ...(o.w ? { w: o.w } : {}) }; return { ...was, lo: n.lo, hi: Math.max(n.hi, o.pt === step ? o.hi || 0 : 0), ...(n.top ? { top: n.top, sets: Math.min(o.sets, n.top) } : { sets: 1 }), ...(n.secs ? { secs: Math.min(o.secs || n.secs, Math.max(n.hi, o.pt === step ? o.hi || 0 : 0)) } : { reps: Math.min(o.reps || n.reps, Math.max(n.hi, o.pt === step ? o.hi || 0 : 0)) }) };
}
// At the top of the last part is not at the top of this one: when there is room to grow again, it grows again.
const roomy = (x, J) => !!x.ok && (x.id === 'run' && x.iv != null ? x.iv < (J.amt?.run?.[2] <= 10 ? 0 : J.iv ?? WHOLE) || !x.walk && x.secs < x.hi : x.sets < (x.top || 1) || x.reps < x.hi || x.secs < x.hi), again1 = (x, J) => { if (roomy(x, J)) delete x.ok; return x; };
const kindSay = { mobility: 'loosens', nerve: 'loosens', cardio: 'builds your engine' };
// Each ability has its own verb: nobody wants to "build" body fat, a stiff thigh or stress. No line here means it is something to build.
const VERB = { 'c.fat': 'Helps you lose body fat.', 'c.muscle': 'Builds muscle.', 'a.base': 'Trains your heart and lungs, at an easy pace.', 'a.max': 'Trains your heart and lungs harder.', 'a.anaerobic': 'Trains hard efforts of 1 to 3 minutes.', 'r.sleep': 'Moving in the day helps you sleep at night.', 'r.stress': 'Helps your body calm down.', 'r.fuel': 'Helps your body use the food you eat.', 'p.sprint': 'Makes you faster.', 'p.agility': 'Helps you turn and change direction faster.', 'p.jump': 'Makes your jumps stronger.', 'p.throw': 'Makes your throws and hits faster.', 't.impact': 'Gets your legs used to landing.', 't.bone': 'Loads your bones, so they stay strong.', 't.spine': 'Gets your back used to load.', 'm.lumbar': 'Helps your low back bend further.', 'm.quad': 'Makes the front of your thigh looser.', 'm.kneebend': 'Helps your knee bend further.', 'm.shin': 'Helps your hand reach further up your back.', 'm.hamstring': 'Makes the back of your thigh looser.', 'm.jaw': 'Helps your mouth open wider.', 'b.single': 'Trains your balance on one leg.', 'b.moving': 'Trains your balance while you move.' };
const verb = c => VERB[c] || (/^m\./.test(c) ? `Loosens you up: ${low(G.caps[c].n)}.` : /^t\./.test(c) ? `Gets the ${low(G.caps[c].n.replace(/ capacity$/, ''))} used to load.` : /^k\./.test(c) ? `Teaches your body the move: ${low(G.caps[c].n)}.` : '');
const MOST = 'This goal leans on it most.'; // said of one exercise in a plan, the first
function why(p, st) {
  const x = st.needs.find(n => n.cap === p.cap), c = low(G.caps[p.cap]?.n)?.replace(/^calm /, 'a calm '), out = []; if (!c) return ['Part of the path to this goal.']; const i = st.needs.indexOf(x);
  if (verb(p.cap)) { out.push(verb(p.cap)); return out; }
  out.push(x?.gap > 0 && i === 0 ? `Builds ${c}. ${x.known ? 'That holds you back most right now.' : MOST}` : `Builds ${c}, which this goal needs.`); const also = p.also.map(a => G.caps[a]?.n?.toLowerCase()).filter(Boolean).slice(0, 2); if (also.length) out.push(`It also helps your ${W.and(also)}.`); return out;
}
// Something stands in the place of another exercise now: a step up, or an easier one for a while. A row of swaps never runs in a circle.
const swap = (r, from, to) => { (r.took ||= {})[from] = to; delete r.took[to]; const i = r.ids?.indexOf(from) ?? -1; if (i >= 0) r.ids[i] = to; };
// During a session they can swap one they have no equipment for. That happens elsewhere, so it is read from the plan: another exercise on the same place.
const swapped = r => { if (r.ids?.length === r.items?.length) r.ids.forEach((id, i) => { if (id !== r.items[i].id && MOVES[r.items[i].id]) swap(r, id, r.items[i].id); }); return r; };
const EARNED = ['sets', 'top', 'reps', 'secs', 'lo', 'hi', 'up', 'ok', 'half', 'w', 'note', 'why', 'way', 'walk', 'iv', 'pt', 'full'], earned = x => Object.fromEntries(EARNED.filter(k => x[k] != null).map(k => [k, x[k]]));
// Easy things for the rest of the body, for a day when hardly anything of the plan is left.
const EASY = ['walk', 'cat_camel', 'open_book', 'head_turns', 'standing_march', 'heel_slide', 'knee_hug', 'clamshell', 'wall_slide', 'butterfly_stretch', 'calf_raise', 'short_foot', 'wrist_hold'];
// Why one is left out, in the words of today. n: the name of the issue, for the day it is no longer on the list.
// Without the equipment, too big a step, or no room: what it needs, and what stands in for it until then.
const waitsFor = x => { const ins = x.ins ? ` Until then you do ${lowName(x.ins)}.` : '', b = T[x.id]?.before; return x.k === 'kit' ? `It needs ${tools(x.kit, x.id)}.${alsoBar(x.kit, x.id)}${ins}` : x.k === 'later' ? `Too big a step for now. ${MOVES[b] ? `It comes when ${lowName(b)} is easy for you, or when a home test shows you are ready.` : 'It comes when a home test shows you are ready.'}` : x.k === 'room' ? 'Your session stays short, so this one waits.' : x.k === 'past' ? 'You are strong enough to skip this one.' : ''; };
const leftSay = (x, l) => { if (['kit', 'later', 'room', 'past'].includes(x.k)) return { by: null, k: x.k, say: waitsFor(x), when: '', ...(x.kit ? { kit: x.kit } : {}), ...(x.main ? { main: 1 } : {}) }; const own = inOwn(x), n = x.by && l.find(o => o.id === x.by)?.name; return { by: x.by || null, say: own || sayNo(x, l), when: own ? '' : x.when || '', ...(n ? { n } : {}) }; };
// A no because of an issue is no loss when its own routine already has the exercise.
const inOwn = x => { const o = ['other', 'off', 'heavy', 'hurts', 'sore', 'hot', 'sets', 'fresh'].includes(x.k) && A.live().find(c => A.rec.routines[c.id]?.items.some(i => i.id === x.id)), n = o && SPACES.yours(o); return !o ? '' : `It is already in ${SPACES.plural(o) ? `the routine for ${n}` : `${n} routine`}, so it is not here twice.`; };
// What this part is about is never replaced by a step up. Only the easier one that stands in for a while may take its place.
const grown = (x, id) => x.main && id !== x.id && (T[id].level || 1) >= (T[x.id].level || 1) && T[x.id].before !== id ? x.id : id, jobOf = g => ({ ...G.job(of(g), g.step || 0), back: !!CARE[g.goal] && !CARE[g.goal].baby });
// After a day that was clearly worse nothing that waited comes back before two sessions went well. The same rule as everywhere (hot, and flareOf in app.js).
const flared = (g, was) => !!was && !!(was.flare || A.flareOf(g.id)), calmGate = (g, was) => { const no = gate(g), held = flared(g, was) ? new Set((was.gone || []).filter(q => !q.k).map(q => q.id)) : null; if (!held?.size) return no; const f = id => no(id) || (held.has(id) ? { k: 'flare', say: 'It comes back after two sessions that went well.' } : null); f.l = no.l; return f; };
function build(g, was) {
  const G1 = of(g), top = { title: title(g), cid: g.id, goal: 1, items: [], gone: [], days: 'Every other day', step: g.step || 0, touch: 'medium', keep: '' }; if (waits(g)) return { ...top, off: 1 };
  was = was ? swapped(was) : g.kept ? { items: [], ...g.kept } : null; const took = { ...was?.took }, had = { ...was?.had }, back0 = Object.entries(took).filter(([, to]) => was.items.some(x => x.id === to)).map(([from]) => from);
  const no = calmGate(g, was), l = no.l, k = kit(), p = G.plan(G1, { base: levels(), first: firstOf(g), who: who(), mine: new Set([...(was?.items || []).map(x => x.id), ...back0]), kit: k, issues: l, no, can: g.can, easy: id => W.recordOf(id)?.hard === 1, step: g.step || 0, max: A.rec.prefs?.goalMax || 5 }), J = jobOf(g), have = c => p.stand.needs.find(x => x.cap === c)?.have ?? 1, old = new Map([...Object.entries(had).map(([id, x]) => [id, { id, ...x }]), ...(was?.items || []).map(x => [x.id, x])]), back = !!CARE[g.goal];
  // The step they took stays taken, as long as today's rules and what they have at home allow it.
  const now = id => { const seen = new Set([id]); while (MOVES[took[id]] && !seen.has(took[id]) && !no(took[id]) && G.has(took[id], k)) { id = took[id]; seen.add(id); } return id; };
  // Many short sessions a day are one round each, and a walk is as long as this part of the path says. What was reached stays.
  const one = (id, h) => { const n = inPart(itemFor(id, h), J, h), o = old.get(id) && keepIn(n, old.get(id), J, g.step || 0); n.pt = g.step || 0; if (o) o.pt = n.pt; if (!o && flared(g, was)) less(n); if (back && p.per > 2 && n.sets > 1) n.sets = n.top = 1; if (id === 'walk' && p.walk) Object.assign(n, { lo: p.walk[0] * 60, hi: p.walk[1] * 60, secs: p.walk[0] * 60 }); return !o ? n : again1({ ...o, ...(n.top && o.sets ? { top: n.top, sets: Math.min(o.sets, n.top) } : {}), ...(o.secs && n.hi && n.lo && !J.amt?.[id] && id !== 'run' ? id === 'walk' || J.back ? { secs: Math.min(o.secs, n.hi), lo: n.lo, hi: n.hi } : { lo: n.lo, hi: Math.max(n.hi, o.secs) } : {}) }, J); };
  const items = p.picks.map(x => { const id = grown(x, now(x.id)); return { ...one(id, id === x.id ? have(x.cap) : 2), cap: x.cap, ...(x.main && id === x.id ? { main: 1 } : {}), why: id !== x.id && old.get(id)?.why || why(x, p.stand) }; }).filter((x, i, l) => l.findIndex(y => y.id === x.id) === i).map((x, i, l) => { const k = x.why?.findIndex(t => t.includes(MOST)) ?? -1; return k < 0 || l.findIndex(y => y.why?.some(t => t.includes(MOST))) === i ? x : { ...x, why: x.why.map(t => t.replace(MOST, 'It is for the same thing, in another way.')) }; }), left = p.left.filter(x => !['kit', 'later', 'room', 'past'].includes(x.k)), gone = p.left.filter(x => !items.some(y => y.id === x.id)).slice(0, 8).map(x => ({ id: x.id, ...leftSay(x, l) }));
  // Too little left because of the rules: a walk and easy moves that pass them too, so there is always something to do. In an early part of the way back only a walk.
  let easy = 0; if (left.length && items.length < 2 && !(items.length && named(g))) for (const id of named(g) ? ['walk'] : EASY) if (items.length < 3 && !items.some(x => x.id === id) && !no(id) && G.has(id, k)) { easy++; items.push({ ...one(id, 1), easy: 1, why: ['An easy one for the rest of your body, while the others have to wait.'] }); }
  for (const x of was?.items || []) if (!x.easy) had[x.id] = earned(x); for (const x of items) delete had[x.id];
  return { ...top, title: G1.n, items, gone, auto: 1, ids: items.map(x => x.id), ...(Object.keys(took).length ? { took } : {}), ...(Object.keys(had).length ? { had: Object.fromEntries(Object.entries(had).slice(-24)) } : {}), days: p.days, lack: p.left.find(x => x.main && x.k === 'kit')?.kit || null, ...(p.per > 1 ? { per: p.per } : { per: 0 }), cap: l.length ? 3 : 4, keep: A.rec.health === 'limit' ? 'A doctor should say what exercise is safe for you first. Until then I only offer an easy walk.' : A.rec.limits ? `You were given limits, so only easy steps for now.${easy ? ' Most of what this goal needs waits until then.' : ''}` : easy ? 'Most of what this goal needs has to wait right now, so this is an easy plan until then. It comes back step by step.' : left.length > items.length ? 'Some of what this goal needs has to wait right now. It comes back step by step.' : '' };
}
// Someone who knows them has to say yes first. A pregnancy goal asks for that too.
const needYes = () => M.needsYes(A.rec);
// Does the saved plan still pass today's rules? The first one that does not says why.
function pause(g = byId(A.roomOf())) {
  if (g) fresh(g); const r = g && A.rec.routines[g.id]; if (!r) return null; if (A.rec.hold) return { k: 'hold', cid: null, say: 'You were told to wait with exercise.' }; const y = needYes(); if (y) return { k: 'yes', of: y.k, cid: null, say: y.say }; if (waits(g)) return { k: 'change', cid: null, say: waitSay() };
  const no = gate(g), l = no.l; for (const x of r.items) { const q = no(x.id); if (q) return { k: 'change', cid: null, id: x.id, say: sayNo(q, l) }; } return r.items.length ? null : { k: 'change', cid: null, say: 'Nothing in it fits today.' };
}
const touches = (id, region) => (window.GOALPLAN.PART[region] || []).some(p => T[id]?.loads?.[p]);
// What changed in a plan and why, in a line or two. why: what they did just now, like "With your new result".
const nameAll = l => cap(W.and(l.map(x => lowName(x.id)))), several = l => l.length > 1 || /[^s]s$/.test(MOVES[l[0].x?.id || l[0].id]?.name || ''), many = (l, one, more) => several(l) ? more : one;
// "Has calmed down" only when it has. Else the number they gave.
const calmSay = c => { const n = c.status === 'gone' ? 0 : SPACES.painNow(c), y = SPACES.yours(c), be = SPACES.plural(c); return n == null || +n <= 2 ? `${y} ${be ? 'have' : 'has'} calmed down` : `${y} ${be ? 'are' : 'is'} at ${n} out of 10 now`; };
function changeSay(was, r, no, why) {
  const old = new Set(was.items.map(x => x.id)), now = new Set(r.items.map(x => x.id)), held = new Map((was.gone || []).map(q => [q.id, q])), came = r.items.filter(x => !old.has(x.id)), went = was.items.filter(x => !now.has(x.id)), out = []; if (!came.length && !went.length) return '';
  const back = came.filter(x => !x.easy && held.has(x.id)), stop = went.map(x => ({ x, q: no(x.id) && { ...no(x.id), id: x.id } })).filter(y => y.q), group = (l, f) => { const m = new Map(); for (const y of l) { const k = f(y); m.set(k, [...(m.get(k) || []), y]); } return [...m]; };
  for (const [say, l] of group(stop, y => leftSay(y.q, no.l).say)) out.push(`${nameAll(l.map(y => y.x))} ${many(l, 'waits', 'wait')}${/for now/.test(say) ? '' : ' for now'}. ${several(l) ? say.replace(/^It (load|work|wait)s /, 'They $1 ').replace(/^It goes into /, 'They go into ').replace(/^It is /, 'They are ').replace('this one out', 'them out') : say}`);
  const knew = x => !!(was.had?.[x.id] || A.rec.sessions.some(s => s.cid === was.cid && s.res?.some(i => i.id === x.id))); // "back" only what was in this plan before. The rest comes in for the first time
  for (const again of [true, false]) for (const [say, l] of group(back.filter(x => knew(x) === again), x => { const q = held.get(x.id), c = q.by && A.byId(q.by); return q.k === 'kit' ? 'you have what it needs now' : q.k === 'later' ? 'you are strong enough for it now' : c ? calmSay(c) : q.by && q.n ? `${q.n} is no longer on your list` : 'nothing holds it back any more'; })) out.push(`${nameAll(l)} ${again ? many(l, 'is back', 'are back') : many(l, 'comes in', 'come in')}, because ${several(l) ? say.replace(' it back', ' them back') : say}.`);
  const in2 = came.filter(x => !x.easy && !back.includes(x)), out2 = went.filter(x => !x.easy && !stop.some(y => y.x === x)), easyIn = came.filter(x => x.easy), easyOut = went.filter(x => x.easy);
  if (in2.length || out2.length) { const too = !why && out.length ? ' too' : '', s = [in2.length && `${low(nameAll(in2))} ${many(in2, 'comes', 'come')} in${too}`, out2.length && `${low(nameAll(out2))} ${many(out2, 'goes', 'go')} out`].filter(Boolean).join(', and '); out.push(why ? `${why}, ${s}.` : cap(s) + '.'); }
  if (easyIn.length) out.push(`${nameAll(easyIn)} ${many(easyIn, 'fills', 'fill')} the gap.`); if (easyOut.length && !stop.length) out.push('The easy ones that stood in go out again.'); if (r.items.some(x => old.has(x.id)) && A.rec.sessions.some(s => s.rid === was.id)) out.push('What stays keeps the amounts you reached.'); return out.join(' ');
}
// The plan is made again with what is true today. The amounts they reached and the steps they took stay, and what changes is said. It stays the same plan, so its sessions still count for it.
function renew(g, why) {
  const was = A.rec.routines[g.id], r = A.lighter(build(g, was), g); if (r.off) return null; // after a session that was too much, what comes in is no heavier than what stayed
  if (!r.items.length) { if (was) { g.kept = { id: was.id, at: was.at, took: r.took || {}, had: r.had || {}, ...(was.flare ? { flare: was.flare, gone: r.gone } : {}) }; delete A.rec.routines[g.id]; } g.none = r.gone[0]?.say || 'Nothing fits today.'; A.save(); return null; } delete g.none;
  if (!was) { const k = g.kept; delete g.kept; A.rec.routines[g.id] = { ...r, id: k?.id || A.nid('r'), at: k?.at || day(), ...(k?.flare ? { flare: k.flare } : {}) }; A.save(); return A.rec.routines[g.id]; }
  const first = was.flare?.say || (/^(Welcome back|Your last session here was)/.test(was.note || '') ? was.note : ''); // a day that was too much, or a break, stays said
  const say = changeSay(was, r, gate(g), why); for (const k of ['took', 'had', 'part', 'note', 'news']) if (say || !['part', 'note', 'news'].includes(k)) delete was[k]; const all = say && first ? `${first} ${say}` : say; Object.assign(was, r, say ? { note: all, news: all } : {}); A.save(); return was;
}
// The plan looks after itself. When an issue ends, is deleted, comes back or hurts much more or less, or when a limit or another reason goes, the plan it held back is worked out again on the next look, with a line about it.
// Not while something has to be answered or cleared first, and not in the middle of a session. A plan from before this was here only gets things back by itself: when something in it no longer fits, it waits and asks, as it did.
// Can something that was left out come in now? What needs equipment waits for that, too big a step for a result or an easier one that has become easy, and what had no room stays out.
const opens = (g, q, no, k) => !MOVES[q.id] || no(q.id) ? false : q.k === 'kit' ? G.has(q.id, k) : q.k === 'later' ? G.has(q.id, k) && G.ready(of(g), g.step || 0, q.id, { base: levels(), who: who(), can: g.can }) : !q.k;
// A plan that an older version made (its exercises don't know their part yet) is made again once with the rules of today. A step up that would not be offered any more goes back (a hop for somebody of 70 who can't stand on one leg yet, a run in place of a walk), and what is missing for want of equipment is named. The amounts they reached stay.
function modern(g, r) {
  const J = jobOf(g), lev = id => T[id]?.level || 1, opt = { no: gate(g), kit: kit(), goal: of(g), step: g.step || 0, base: levels(), who: who(), can: canOf(g, r) };
  for (const [a, b] of Object.entries(r.took || {})) if (T[a] && T[b] && (lev(b) > lev(a) || b === 'run' || G.jumps(b)) && !J.ids.includes(b) && G.move(a, 1, opt) !== b) delete r.took[a];
  renew(g, 'With a better way of making plans');
}
function fresh(g) {
  const r = A.rec.routines[g.id]; if (g.st === 'gone' || !r && !g.none || r && !r.auto && !r.gone?.length || A.blocked() || A.rec.hold || needYes() || waits(g) || $('#play') || r && A.partOf(r) || A.live().some(c => A.unasked(c))) return;
  if (!r) { if (!build(g).items.length) return; if (g.kept?.id) { const n = renew(g); n.note = n.news = 'Your plan is back, with the amounts you had reached.'; } delete g.none; return A.save(); }
  if (r.auto && r.items.some(x => x.cap) && !r.items.some(x => x.pt != null)) return void modern(g, r); if (lacking(r)) return void renew(g, 'With what you have to train with'); const no = gate(g), gone = r.gone || []; if (!hot(r) && gone.some(q => opens(g, q, no, kit())) || r.auto && r.items.some(x => no(x.id))) return void renew(g);
  let n = 0; for (const q of gone) { const x = no(q.id), s = x && leftSay({ ...x, id: q.id }, no.l); if (s && s.say !== q.say) { delete q.k; delete q.kit; Object.assign(q, s); n++; } } if (n) A.save(); // the reason can change while it still waits
}
// After a session: ease off, hold, or go on a little. The same careful order as for an issue, with the range each exercise has.
const lowName = id => low(MOVES[id]?.name || 'one exercise'), less = x => { if (x.id === 'run' && x.iv != null) return easeRun(x); x.half = 1; x.sets = Math.max(1, Math.floor(x.sets / 2)); if (x.reps) x.reps = Math.max(3, Math.round(x.reps * .75)); else x.secs = Math.max(MOVES[x.id].mins ? 300 : 10, Math.round(x.secs * .7 / 5) * 5); x.ok = 0; };
// A run that was too much: two steps back on the ladder and fewer rounds, or a third shorter.
function easeRun(x) { x.half = 1; x.ok = 0; if (x.walk) { onRung(x, Math.max(0, x.iv - 2), {}); x.sets = Math.max(3, Math.round(x.sets * .6)); } else x.secs = Math.max(300, Math.round(x.secs * .7 / 60) * 60); }
// Clearly worse the next day: what waits on the side with an amount from before gets smaller too, so nothing comes back at full size.
const coolHad = r => { for (const [id, x] of Object.entries(r.had || {})) { const y = { id, ...x }; if (!y.sets && !y.secs && !y.reps) continue; less(y); r.had[id] = earned(y); } }, flareSay = (r, say) => { r.flare = { at: day(), say }; r.from = day(); return say; }; // the weeks to the next lighter one are counted from here: they were not three good ones
// About every fourth week is a lighter one: fewer rounds of what is hard on muscles, joints and tendons, then on from where they were. That is what strength athletes and their coaches do (every 5 to 6 weeks, for about a week: Rogerson 2024, doi 10.1186/s40798-024-00691-y). It is a habit that works for them, not a proven rule.
const isHard = x => G.jumps(x.id) || x.sets > 1 && ['strength', 'power', 'skill', 'core'].includes(T[x.id]?.kind);
function easyWeek(r, ss) {
  if (r.light) { if (ago(r.light) < 7) return 'Good. This is your lighter week, so nothing grows yet.'; for (const x of r.items) { if (x.full && !x.half) Object.assign(x, x.full); delete x.full; } delete r.light; r.from = day(); return 'The lighter week is over. Next time you go on where you were.'; }
  const since = r.from || r.at, l = r.items.filter(isHard); if (!l.length || ago(since) < 21 || ss.filter(s => s.at.slice(0, 10) >= since).length < 6) return ''; r.light = day();
  for (const x of l) { x.full = x.sets > 1 ? { sets: x.sets } : x.secs ? { secs: x.secs } : { reps: x.reps }; if (x.sets > 1) x.sets = Math.max(1, Math.round(x.sets * .6)); else if (x.secs) x.secs = MOVES[x.id].mins ? Math.max(300, Math.round(x.secs * .7 / 60) * 60) : Math.max(10, Math.round(x.secs * .7 / 5) * 5); else x.reps = Math.max(1, Math.round(x.reps * .7)); }
  return 'Three good weeks. This week is a lighter one: fewer rounds, so your body can catch up. After it you go on where you were.';
}
// At the top of what this part asks for. That counts as shown, so one step more can open.
const topped = (g, x) => { x.ok = 1; if (g) (g.can ||= {})[x.id] = day(); };
// Nothing left to grow: say so, and what would bring more, instead of "same again" for weeks.
const topSay = (g, r) => { if (!r.items.length || !r.items.every(x => x.ok)) return ''; const J = jobOf(g), more = r.lack?.length ? `What brings you further needs ${tools(r.lack, lackId(r, J))}.${alsoBar(r.lack, lackId(r, J))}` : (g.step || 0) + 1 < (of(g).path || []).length ? 'The next part brings you further.' : J.out ? 'What brings you further is the main thing itself.' : 'Slower on the way down makes it harder.'; return `Good. You are at the top of everything in this part, so the amounts stay and keep what you built. ${more}`; };
// With several rounds a day, one day counts once. A good session is a whole one, with nothing that was too much, and a fine morning after.
const good = s => ['fine', 'better'].includes(s.next) && !s.res.some(x => x.felt === 'bad') && !(s.of > s.res.length);
function adjust(r) {
  const g = byId(r.cid), all1 = A.rec.sessions.filter(s => s.rid === r.id), ss = r.per ? all1.filter((s, i) => s.at.slice(0, 10) !== all1[i + 1]?.at.slice(0, 10)) : all1, last = ss.at(-1); if (!last) return ''; const bad = last.res.filter(x => x.felt === 'bad').map(x => x.id);
  if (last.next ? last.next === 'worse' : bad.length) { const hit = r.items.filter(x => bad.length ? bad.includes(x.id) : last.res.some(y => y.id === x.id)); hit.forEach(less); if (last.next === 'worse') coolHad(r); const back = bad.map(id => [id, ss.slice(-3).filter(s => s.res.some(y => y.id === id && y.felt === 'bad')).length > 1 && G.move(id, -1, { no: gate(g), kit: kit() })]).filter(x => x[1] && !r.items.some(y => y.id === x[1]));
    for (const [id, to] of back) { const i = r.items.findIndex(x => x.id === id); (r.had ||= {})[id] = earned(r.items[i]); swapped(r); swap(r, id, to); r.items[i] = { ...itemFor(to), pt: g?.step || 0, cap: r.items[i].cap, why: [`It stands in for ${lowName(id)}, which was too much twice.`] }; } return flareSay(r, `That was a bit much, so I made ${bad.length ? W.and(bad.map(lowName)) : 'everything'} easier.${back.length ? ` ${W.and(back.map(x => MOVES[x[1]].name))} takes over for now.` : ''} A flare usually means too much too soon, not damage.`); }
  if (last.next === 'sore') { const x = r.items.filter(x => x.sets > 1 && last.res.some(y => y.id === x.id)).sort((a, b) => b.sets - a.sets)[0]; if (x) x.sets--; const say = x ? `A bit sorer the next morning, so I took one round off ${lowName(x.id)}. Some stiffness is normal with new exercises.` : 'A bit sorer the next morning, so nothing gets harder yet.'; return bad.length && r.note ? `${r.note} ${say}` : say; }
  // What was made easier stays easier, and the line about it stays too: a fine morning does not turn that session into a good one.
  if (bad.length) return r.note || 'It stays easier for now.'; if (g?.st === 'done') return 'Good. Once a week like this keeps it.'; if (last.of > last.res.length) return 'It was not the whole session, so nothing gets harder yet. Same again next time.';
  if (good(last) && !A.flareOf(r.cid)) delete r.flare; const week = easyWeek(r, ss); if (week) return week; if (hot(r)) return 'Good. Same again next time. After one more good one it can grow again.'; const two = W.sinceBreak(ss).slice(-2); if (two.length < 2 || !two.every(good)) return 'Good. Same again next time.';
  // At most two things grow at a time, those that waited longest first.
  const up = r.items.filter(x => two.every(s => s.res.some(y => y.id === x.id && y.felt === 'fine' && !y.low))).sort((a, b) => (a.up || 0) - (b.up || 0)).slice(0, 2), said = []; for (const x of up) { x.up = (x.up || 0) + 1; delete x.half; const mins = MOVES[x.id].mins;
    if (x.id === 'run') { const t = runUp(x, g ? jobOf(g) : {}); if (t) said.push(t); else topped(g, x); } else if (x.sets < (x.top || 1)) { x.sets++; said.push(`one round more of ${lowName(x.id)}`); } else if (x.reps && x.reps < x.hi) { x.reps = Math.min(x.hi, x.reps + (x.reps < 8 ? 1 : 2)); said.push(`${x.reps} repeats of ${lowName(x.id)}`); } else if (x.secs && x.secs < x.hi) { x.secs = Math.min(x.hi, x.secs + (mins ? 120 : 5)); said.push(`${mins ? Math.round(x.secs / 60) + ' minutes' : x.secs + ' seconds'} of ${lowName(x.id)}`); } else topped(g, x); }
  if (!up.length && two.some(s => s.res.some(y => y.low))) return 'Good. Same again next time.'; // done with the smaller amount of another plan, so it says nothing about this one
  const ready = nextUp(r); return said.length ? `Two good sessions in a row, so next time: ${W.and(said)}.` : ready.length ? `Two good sessions at the top of the range. ${MOVES[ready[0].from].name} has become easy, so there is a next step waiting.` : (g && topSay(g, r)) || 'Two good sessions in a row. Same again, a little slower and cleaner each time.';
}
// "It feels easy", said between sessions: one step of the kind that two good sessions bring, never lighter, and nothing after a session that was too much. Returns what to tell them.
function easy(g, ids = []) {
  const r = A.rec.routines[g.id], last = r && A.rec.sessions.filter(s => s.rid === r.id).at(-1), p = r && pause(g); if (!r) return ''; if (p) return `Good. The plan waits for now, so nothing gets harder yet. ${SPACES.pausedBy(p)}`; const one = u => u.to ? `${MOVES[u.from].name} has become easy, so “${MOVES[u.to].name}” is waiting as the next step. Take it on the page of your plan.` : `${MOVES[u.from].name} has become easy. Take ${u.more} from now on. You can say yes to that on the page of your plan.`;
  if (hot(r) || last?.res.some(x => x.felt === 'bad')) return 'Good that it feels easy. The last hard session was too much, so I wait for two good ones before I add anything.'; if (last?.next === 'sore') return 'Good that it feels easy. The morning after was a bit sorer last time, so it stays as it is for one more session.';
  const first = l => l.sort((a, b) => ids.includes(b.id || b.from) - ids.includes(a.id || a.from) || (a.up || 0) - (b.up || 0))[0], u = first(nextUp(r).filter(u => !ids.length || ids.includes(u.from))); if (u) return `Good. ${one(u)}`;
  if (r.easyAt && !(last && last.at.slice(0, 10) >= r.easyAt)) return `Good. I already added a little on ${nice(r.easyAt)}. Do it once like that, then tell me how it feels.`;
  const x = first(r.items.filter(x => x.sets < (x.top || 1) || (x.reps || x.secs) < x.hi)); if (!x) { for (const x of r.items) if (!ids.length || ids.includes(x.id)) x.ok = 1; const u = first(nextUp(r)); return u ? `Good. ${one(u)}` : 'Good. You are at the top of what I have for these. Same again, a little slower and cleaner each time.'; }
  x.up = (x.up || 0) + 1; delete x.half; r.easyAt = day(); const mins = MOVES[x.id].mins; let t; if (x.sets < (x.top || 1)) { x.sets++; t = `one round more of ${lowName(x.id)}`; } else if (x.reps) { x.reps = Math.min(x.hi, x.reps + (x.reps < 8 ? 1 : 2)); t = `${x.reps} repeats of ${lowName(x.id)}`; } else { x.secs = Math.min(x.hi, x.secs + (mins ? 120 : 5)); t = `${mins ? Math.round(x.secs / 60) + ' minutes' : x.secs + ' seconds'} of ${lowName(x.id)}`; }
  return `Good. Next time: ${t}. Only one thing changes at a time.`;
}
// Exercises at the top of their range: the harder one in the same line, or a heavier weight.
// In an early part of the way back nothing gets heavier: the next part does that, when its time has come.
// Not while a flare has to settle, and not in a lighter week. In a part that is an easy week before the try, nothing gets heavier either.
// What they showed they can do. A plan from before this list has it on its exercises only.
const canOf = (g, r) => ({ ...Object.fromEntries((r?.items || []).filter(x => x.ok).map(x => [x.id, day()])), ...g.can });
function nextUp(r) { const g = byId(r.cid), no = gate(g), k = kit(), J = jobOf(g), end = of(g).own?.[0], opt = { no, kit: k, goal: of(g), step: g.step || 0, base: levels(), who: who(), can: canOf(g, r), on: new Set(r.items.map(x => x.id)) }; if (hot(r) || r.light || easyPart(J)) return []; return r.items.filter(x => x.ok).map(x => { const to = G.move(x.id, 1, opt); return to && MOVES[to] && !r.items.some(y => y.id === to) ? { from: x.id, to } : !named(g) && !teen() && !no(x.id) && x.id !== end && ((T[x.id].kit || []).some(w => ['dumbbell', 'kettlebell', 'barbell', 'band'].includes(w)) || WITHBAG[x.id]) ? { from: x.id, more: (T[x.id].kit || []).includes('band') ? 'a stronger band' : 'a slightly heavier weight' } : null; }).filter(Boolean); }
const easyPart = J => !!J.taper || Object.values(J.way || {}).some(t => /^An easy week/.test(t));
// With more weight the amount starts low again, a hold and a carry too. Else a heavier bag was offered every four days.
const lighter1 = x => { if (x.reps) x.reps = x.lo; else if (x.secs && !MOVES[x.id].mins) x.secs = Math.max(x.lo || 10, Math.round((x.hi || x.secs) * .5 / 5) * 5); };
function stepUp(g, u) { const r = A.rec.routines[g.id], i = r.items.findIndex(x => x.id === u.from); if (i < 0) return; const x = r.items[i]; if (u.to) { (r.had ||= {})[u.from] = earned(x); swapped(r); swap(r, u.from, u.to); r.items[i] = { ...inPart(itemFor(u.to, 1), jobOf(g)), pt: g.step || 0, cap: x.cap, why: [`The next step after ${lowName(u.from)}, which has become easy.`] }; } else { delete x.ok; x.w = (x.w || 0) + 1; lighter1(x); x.note = `Take ${u.more} than before.`; }
  fresh(g); r.note = `${u.to ? `${MOVES[u.to].name} is in your plan now, in the place of ${lowName(u.from)}.` : `${MOVES[u.from].name}: next time with ${u.more}.`}${nextUp(r).length ? ' There is another next step waiting.' : ''}`; A.save(); A.paint(); toast(u.to ? `${MOVES[u.to].name} is in your plan now` : `Next time with ${u.more}`); }
const leave = (g, u) => { const x = A.rec.routines[g.id].items.find(x => x.id === u.from); if (x) delete x.ok; if (/next step waiting/.test(A.rec.routines[g.id].note || '')) A.rec.routines[g.id].note = `${MOVES[u.from].name} stays as it is for now.`; A.save(); A.paint(); };
// ---------- the main thing of a part ----------
// Every part of a path has an aim: the real thing to do. Often it is an exercise of the plan. Often it is not (the swim, the handstand, the same rising time): then they do it themselves and mark it here. did: [{ at, p: the part, n: how often that day, km }], kept on the goal.
// Is the name of the thing in the sentence already? Whole words only: "hold" is not said by "holds of 20 seconds", and "on" not by "seconds". An easy walk or run is said by "walk" and "run".
const wordsOf = t => ` ${t.toLowerCase().replace(/[^a-z0-9]+/g, ' ')} `, inSay = (t, n) => { const a = wordsOf(t), l = wordsOf(n).trim().split(' ').filter(w => w.length > 2 && !['the', 'and', 'your', 'with', 'for', 'two', 'one'].includes(w)), k = l.length > 1 ? l.filter(w => w !== 'easy') : l; return k.length > 0 && k.filter(w => [w, w + 's', w + 'es'].some(x => a.includes(` ${x} `))).length >= Math.ceil(k.length * .6); };
const aimText = (G1, i = 0) => { const J = G.job(G1, i), t = cap(J.aim || ''), n = J.do || (J.out || J.all || J.ids.length > 2 ? '' : W.and(J.ids.map((id, k) => k ? lowName(id) : MOVES[id].name))); return !t ? '' : !n || inSay(t, n) ? t : `${n}: ${low(t)}`; };
const beat = J => J.per > 1 ? `${J.per === 2 ? 'Twice' : J.per + ' times'} a day` : J.wk >= 7 ? 'Every day' : J.wk === 3.5 ? 'Every other day' : J.wk ? `${['', 'Once', 'Twice'][J.wk] || J.wk + ' times'} a week` : '';
const marksIn = (g, d, p = g.step || 0) => (g.did || []).filter(x => x.at === d && x.p === p).reduce((s, x) => s + (x.n || 1), 0), sesOf = (g, d) => A.rec.sessions.filter(s => s.cid === g.id && s.at.slice(0, 10) === d), really = (s, J) => s.res.some(x => J.ids.includes(x.id) && x.felt !== 'bad');
// The days since then on which the main thing was really done: marked by hand, or as an exercise of a session. Where the whole list is the aim, a session that was not cut short counts.
function realDays(g, since, J = jobOf(g)) { const d = new Set((g.did || []).filter(x => x.at >= since && x.p === (g.step || 0)).map(x => x.at)); for (const s of A.rec.sessions) if (s.cid === g.id && s.at.slice(0, 10) >= since && (J.all ? !(s.of > s.res.length * 2) : really(s, J))) d.add(s.at.slice(0, 10)); return [...d].sort(); }
// Where it stands today. own: it has a rhythm of its own, next to the sessions. open: it is still to do today.
function aimNow(g) {
  const J = jobOf(g), per = J.per || 1, today = day(), n = marksIn(g, today) + (J.out ? 0 : sesOf(g, today).filter(s => really(s, J)).length), r = A.rec.routines[g.id], all = !!r && r.items.every(x => J.ids.includes(x.id)), own = J.out || !all && (per > 1 || J.wk > 3.5), past = realDays(g, M.plus(today, -6), J), last = past.filter(d => d < today).at(-1), rest = last ? ago(last) : 9;
  return { J, per, n, own, week: past.length, open: own && n < per && (J.per || J.wk >= 7 ? true : J.wk && J.wk !== 3.5 ? n < 1 && past.length < J.wk && (J.wk > 3.5 || rest > 1) : n < 1 && rest > 1) };
}
function did(g, km) { const l = g.did ||= [], x = l.find(x => x.at === day() && x.p === (g.step || 0)); if (x) x.n = (x.n || 1) + 1; else l.push({ at: day(), p: g.step || 0, n: 1 }); if (km) l.find(x => x.at === day() && x.p === (g.step || 0)).km = km; if (l.length > 160) l.splice(0, l.length - 160); A.save(); A.paint(); toast(km ? `Saved: ${km} km` : 'Good. That is the part that counts most'); }
function undid(g) { const l = g.did || [], i = l.findIndex(x => x.at === day() && x.p === (g.step || 0)); if (i < 0) return; if (l[i].n > 1) l[i].n--; else l.splice(i, 1); A.save(); A.paint(); }
// In the session: what this exercise of the main thing goes toward, when nothing else is said about how to do it.
const toward = (r, x) => { const g = r && byId(r.cid), J = g && g.st === 'on' && jobOf(g); return x.way ? `${x.way}.` : J && x.main && !J.all && J.ids.length < 3 && J.aim ? `You work toward: ${low(J.aim)}.` : ''; };
const warms = (r, J) => J.out && !!r?.items.some(x => x.id === 'run' && /warm-up/.test(x.way || '')), lackId = (r, J) => J.ids.find(id => r.gone?.some(q => q.id === id && q.kit)); // the run that comes before the fast part, and which main exercise misses its tool
// What each part of a goal asks them to do by themselves, by the records in proof.js (SELF, or an exercise). One word for each part, "-" for nothing that a rule could hold back. a/b: either will do. a+b: both. *a: held back only when no exercise of that kind stands in the plan. ~a: something extra beside the main thing, so only that is left out.
// Every part whose main thing is no exercise of the app must be here: tests/asks12.cjs checks that, so a new goal can't slip past the rules.
const ASKS = Object.fromEntries(`
g_dip_first chair_dip - chair_dip|g_neck_strong - do.neckpush -|g_neck_bigger do.neckpush -|g_thor_extend roll_upper_back - -|g_hip_out butterfly_stretch - butterfly_stretch|g_kneel_heels do.heels do.heels do.heels|g_shoulder_overhead_control - do.overcarry -
g_sprint_30m do.sprint do.sprint do.sprint|g_sprint_100m do.sprint do.sprint do.sprint do.sprint|g_agility do.turns do.turns do.turns|g_throw_harder do.easythrow do.throw do.throw|g_clean_learn do.clean do.clean do.clean
g_run_5k_30 - do.fastrun do.fastrun|g_run_5k_22 - do.fastrun do.fastrun -|g_run_mile_fast - do.fastrun do.fastrun|g_run_10k_50 - do.fastrun do.fastrun -|g_half_2h - do.fastrun - -|g_ultra_50k - - do.run -
g_vo2_top - do.fastrun/do.hardride/do.hardhill|g_repeat_efforts do.fastrun do.sprint do.turns|g_rest_pulse - - do.hardhill/do.hardride/do.fastrun|g_pulse_recover - do.hill do.hardhill/do.hardstairs/do.fastrun|g_arteries - - do.hardhill/do.hardride/do.fastrun|g_belly_deep - do.hardstairs/do.hardhill/do.fastrun -
g_stairs_four do.stairs do.stairs do.stairs|g_bike_hour do.ride do.ride do.ride|g_cycle_100 do.road/do.ride do.road/do.ride do.road/do.ride|g_cycle_hills - do.hardroad/do.hardride do.hardroad/do.hardride|g_tri_sprint do.swim+do.road/do.ride+do.run do.road/do.ride+do.run do.swim+do.road/do.ride+do.run|g_row_2k do.row do.hardrow do.hardrow|g_swim_1km do.swim do.swim do.swim|g_swim_faster - do.hardswim do.hardswim
g_football_ready *do.run do.sprint+do.turns do.game|g_basketball_ready - *do.jumps do.game|g_volleyball_ready - - do.jumps|g_tennis_ready - do.court do.court+do.serve|g_tennis_serve - do.quick do.serve|g_padel_ready - do.court do.court|g_golf_18 - - do.golf|g_golf_distance - *kettlebell_swing do.swing|g_ski_ready - - *do.jumps
g_climb_grade do.wall do.fingerhang do.hardwall|g_climb_first - do.wall do.wall|g_martial_rounds *do.run/*do.jumps - do.bag|g_grappling_strong - do.hardset *kettlebell_swing|g_hike_day do.longwalk do.pack do.longwalk|g_trek_week - do.bigpack do.bigpack|g_rugby_ready - do.sprint+do.jumps do.contact|g_surf_ready do.swim do.popup do.swim
g_floor_up do.floor do.floor do.floor|g_groceries - - do.bags|g_play_floor - do.floor do.run+do.floor|g_snow_shovel - - do.shovel|g_back_hamstring - - do.sprint|g_back_ankle - - *do.jumps+*do.turns|g_back_acl - - *do.run+*do.jumps+*do.turns ~do.game|g_back_achilles - - *do.jumps+*do.run
g_handstand_wall plank do.halfstand do.handstand|g_handstand_free do.handstand do.handstand do.handstand|g_split_front - - do.split|g_split_side - - do.split|g_pistol_squat do.onelegsit do.onelegsit do.pistol|g_lsit do.lsit do.lsit do.lsit|g_muscle_up - - do.muscleup|g_backbend_bridge - - do.bridge
g_recomp - do.hardset -|g_meno_body - do.hardset -|g_meds_muscle - do.hardset -|g_bones_strong - do.hardset -|g_muscle_keep60 - - do.quick|g_walk_fast_old - do.quick -|g_independent_80 - - do.quick|g_home_from_zero_70 - - do.quick|g_power_after60 - - *do.jumps|g_back_birth_run *do.jumps - -
g_pelvicfloor_strong - - -|g_breath_strong - -|g_fingers_open - - -|g_jaw_open - - -|g_elbow_straight - - -|g_balance_moving - - -|g_steps_7000 - - -|g_weight_keep - - -|g_fat_keep_muscle - - -|g_weight_gain - - -|g_stop_creep - - -|g_no_falls - - -|g_garden_day - - -|g_jars_open - - -|g_desk_day - - -|g_driver_back - - -|g_suitcase_travel - - -|g_sleep_better - - -|g_stress_less - - -|g_neck_shoulders_loose - - -|g_sit_less_stiff - - -|g_side_strong - - ~suitcase_carry|g_cardio_150 - - ~do.harder|g_traps_bigger *farmer_carry -|g_lift_child - *goblet_squat -|g_hypermobile_control - - *romanian_deadlift
`.trim().split(/[|\n]/).map(l => { const [id, ...p] = l.split(' '); return [id, p]; }));
ASKS.g_martial_rounds[1] = 'do.bag/rope_skip/do.allride';
const JUMPY = ['jump_squat', 'box_jump', 'pogo_hops', 'skater_hop', 'rope_skip'], KIND = { 'do.jumps': JUMPY, 'do.run': ['run'], 'do.turns': ['skater_hop', 'box_jump'], farmer_carry: ['farmer_carry', 'suitcase_carry'], kettlebell_swing: ['kettlebell_swing', ...JUMPY.slice(0, 4), 'burpee'], goblet_squat: ['goblet_squat', 'deadlift', 'one_arm_row', 'suitcase_carry'], romanian_deadlift: ['romanian_deadlift', 'single_leg_deadlift', 'push_up'] };
// How each of them is called when it is left out.
const CALLED = Object.fromEntries('run:the running|fastrun:the fast running|sprint:the sprints|turns:the fast stops and turns|jumps:the jumps|game:the games|court:the fast steps on the court|serve:the serves|contact:tackles and contact|clean:the fast lift from the floor|throw:the hard throws|easythrow:the throws|swing:the fast swings|golf:the rounds of golf|handstand:the handstand|halfstand:hanging upside down on your hands|overcarry:the walk with a weight overhead|pistol:the one-leg squat|onelegsit:the one-leg squat|wall:the climbing|fingerhang:the finger hangs|muscleup:the tries on the bar|lsit:holding yourself up on your hands|bridge:the bridge|split:the split|heels:sitting on your heels|neckpush:pushing with your neck|ride:the ride|road:the ride on the road|hardride:the hard ride|hardroad:the hard ride on the road|allride:the flat-out ride|hill:the brisk hill|hardhill:the hard hill|stairs:the stairs|hardstairs:the hard stairs|bag:the bag|swim:the swim|hardswim:the fast swim|row:the rowing|hardrow:the hard rowing|longwalk:the long walk|pack:the walk with a pack|bags:the stairs with bags|shovel:the shoveling|popup:the fast push-up to stance|floor:getting down to the floor|hardset:the hard last reps|quick:the fast part|hardwall:the hardest routes|bigpack:the walks with the full pack|harder:the harder work'.split('|').map(x => { const [k, n] = x.split(':'); return ['do.' + k, n]; })), called = id => CALLED[id] || { roll_upper_back: 'rolling the upper back' }[id] || `the ${lowName(id)}`;
// Each thing this part asks for: { n, say } when a rule leaves it out. some: what they may not choose when it is one or the other.
function heldBack(g, r, J) {
  const no = gate(g), ask = id => { const q = no(id); return q && q.k !== 'path' ? { n: called(id), say: sayNo(q, no.l) } : null; }, ids = J.all || J.out ? [] : J.ids.filter(id => MOVES[id] && !r.items.some(x => x.id === id)).map(ask).filter(Boolean), some = [], own = [];
  for (const p of (ASKS[g.goal]?.[g.step || 0] || '-').split('+')) { if (p === '-') continue; const extra = p[0] === '~', l = p.replace('~', '').split('/'); if (l.some(a => a[0] === '*' && r.items.some(x => KIND[a.slice(1)].includes(x.id)))) continue; const n = l.map(a => ask(a.replace('*', ''))), off = n.filter(Boolean); if (extra || off.length < l.length) some.push(...off); else own.push(l.length > 1 ? { n: 'the hard part', say: off[0].say } : off[0]); }
  return Object.assign([...ids, ...own.filter(x => !ids.some(y => y.n === x.n))], { own: own.length > 0, some });
}
// What still has to be said beside a main thing that may be done: the choice that is left out, and never alone in the water with seizures. Every place that names the main thing says it too.
const INWATER = 'Only with someone next to you who knows about your seizures and can pull you out of the water.', wet = g => (ASKS[g.goal]?.[g.step || 0] || '').split(/[+/]/).some(a => W.does(a.replace(/[*~]/, ''), 'water')) && (window.HEALTH?.rules(A.rec) || []).some(r => r.key === 'epilepsy');
// short: on the small cards, without the reason. The plan page has it.
const beside = (g, held, short) => [held.some.length ? `Not ${W.and(held.some.map(x => x.n)).replace(/ and /, ' or ')} for now.${short ? '' : ' ' + held.some[0].say}${held.some.some(x => /on the road/.test(x.n)) ? ' An indoor bike is fine.' : ''}` : '', wet(g) ? INWATER : ''].filter(Boolean).join(' ');
// The card on top of the plan. saved: it is their plan already, so it can be marked.
function aimCard(g, r, saved) {
  const G1 = of(g), i = g.step || 0, t = aimText(G1, i); if (!t) return null; const { J, per, n, own, open } = aimNow(g), in1 = J.ids.filter(id => r.items.some(x => x.id === id)), lack = r.lack?.length && !in1.length, held = heldBack(g, r, J), top1 = r.items.find(x => !x.easy) || r.items[0], when1 = beat(J), helps = r.items.length > 0;
  const where = lack ? `This needs ${tools(r.lack, lackId(r, J))}.${alsoBar(r.lack, lackId(r, J))} Until you have that, this plan makes you strong for it.` : J.out ? `You do this one yourself.${warms(r, J) ? ' Do the easy run below first, as your warm-up. The other exercises only help.' : helps ? ' The exercises below only help.' : ''}` : J.long && in1.length && !longWeek(g, J)?.wait ? 'Do the long run once a week, on its own day. The easy run in your session is for the other days.' : J.all ? 'That is the list below.' : !in1.length ? 'It has to wait for now. See what is left out below. The others make you ready for it.' : own ? 'It is the first one in your session, and one of the times counts there. Do it on its own on the other times.' : 'It is the first one in your session. The others help.';
  if (held.length) return h('div', { class: 'card aim' }, h('p', { class: 'small' }, 'The main thing now'), h('p', { class: 'lead' }, top1 ? r.items.length > 1 ? `${MOVES[top1.id].name}, and the rest of this list.` : `${MOVES[top1.id].name}.` : 'It has to wait for now.'), h('p', { class: 'small' }, `${held.own ? `This part is really about this: ${low(t)}.` : `This part is really about ${W.and(held.map(x => x.n))}.`} Leave ${held.own ? W.and(held.map(x => x.n)) : held.length > 1 ? 'those' : 'that'} out for now. ${held[0].say}`));
  return h('div', { class: 'card aim' }, h('p', { class: 'small' }, 'The main thing now'), h('p', { class: 'lead' }, `${t}.`), when1 && !t.toLowerCase().includes(when1.toLowerCase()) && h('p', {}, `${when1}.`), h('p', { class: 'small' }, where), !!beside(g, held) && h('p', { class: 'small' }, beside(g, held)), lack && h('button', { class: 'link', onclick: () => tick(r.lack) }, r.lack.length > 1 ? 'I have these' : 'I have that'),
    saved && own && h('p', {}, per > 1 ? `Done ${n} of ${per} today.` : n ? 'Done today.' : open ? 'Not done yet today.' : 'Nothing to do for it today.'), saved && own && open && h('button', { class: 'go' + (J.out ? '' : ' alt'), onclick: () => did(g) }, per > 1 && n ? 'I did it once more' : 'I did this today'), saved && marksIn(g, day()) > 0 && h('button', { class: 'link', onclick: () => undid(g) }, 'Take that back'), !saved || !J.long ? null : longRun(g, J), G1.gap && h('p', { class: 'small' }, G1.gap));
}
// For Today: the main thing while it is still open.
function aimRow(g) { if (g.st !== 'on' || waits(g) || !A.rec.routines[g.id] || A.blocked()) return null; const { J, open, n, per } = aimNow(g); const held = heldBack(g, A.rec.routines[g.id], J), but = beside(g, held, 1); if (held.length) return null; return open ? h('div', { class: 'ifoot' }, h('p', { class: 'small' }, `The main thing: ${low(aimText(of(g), g.step || 0))}.${but ? ' ' + but : ''}${per > 1 ? ` Done ${n} of ${per}.` : ''}`), h('button', { class: 'chip', 'aria-label': `I did this: ${title(g)}`, onclick: () => did(g) }, 'I did this')) : null; }
// The one long run of the week. It starts from what they can run now and gets a tenth longer at most each time, every fourth one is shorter, and it never goes over what this part asks for.
const longest = (g, days = 30) => Math.max(0, ...(g.did || []).filter(x => x.km && ago(x.at) <= days).map(x => x.km)), step1 = k => k < 10 ? Math.floor(k * 10) / 10 : Math.floor(k * 2) / 2;
function longWeek(g, J) { const l = (g.did || []).filter(x => x.km), best = longest(g), can = Math.max(canRun() ?? 0, (A.rec.routines[g.id]?.items.find(x => x.id === 'run' && !x.walk)?.secs || 0) / 60); if (can < 30 && !best) return { wait: 1 }; const next = best ? step1(Math.min(J.long[1], best * 1.1)) : step1(Math.min(J.long[0], Math.max(3, can / 7))), easy = l.length % 4 === 3; return { km: easy ? step1(best * .7) : next, easy, due: !l.length || ago(l.at(-1).at) >= 6, last: l.at(-1) }; }
function longRun(g, J) {
  const q = longWeek(g, J), i = h('input', { class: 'num', inputmode: 'decimal', type: 'text', placeholder: 'km', 'aria-label': 'How many kilometers did you run?' }), own = () => { const v = parseFloat(i.value.replace(',', '.')); if (!(v > 0 && v < 120)) { toast('Type the kilometers you ran'); return i.focus(); } did(g, Math.round(v * 10) / 10); };
  return h('div', { class: 'long1' }, h('h3', {}, 'Your long run'), q.wait ? h('p', { class: 'small' }, 'It starts when you can run 30 minutes without a break. Your short runs bring you there.') : h('p', {}, q.due ? `This week: ${q.km} km, slow enough to talk.${q.easy ? ' That is an easier one, on purpose.' : ''}` : `Last one: ${q.last.km} km, ${nice(q.last.at)}. The next one is ${q.km} km, a week after it.`), !q.wait && q.due && h('button', { class: 'go alt', onclick: () => did(g, q.km) }, `I ran ${q.km} km`), !q.wait && h('details', { class: 'more' }, h('summary', {}, 'I ran another distance'), h('div', { class: 'numrow' }, i, h('span', { class: 'small' }, 'km'), h('button', { class: 'link', onclick: own }, 'Save'))));
}
// The next part is offered when the time for this one has gone by and its main thing was really done: about twice a week, or as often as the aim itself says. Sooner when what it is about is at the top already. Not after a bad day, and an easy part before the finish only after the long runs.
function partDue(g) {
  const p = of(g).path || [], n = g.step || 0, r = A.rec.routines[g.id]; if (n + 1 >= p.length || waits(g) || hot(r)) return null; const since = g.stepAt || g.at, J = jobOf(g), w = p[n].weeks || 4, s = realDays(g, since, J).length, over = ago(since), need = Math.max(2, Math.ceil(w * Math.min(2, J.wk || 2))), top = s >= 6 && over >= Math.max(14, w * 3.5) && !!r && J.ids.length > 0 && r.items.filter(x => J.ids.includes(x.id)).every(x => x.ok || g.can?.[x.id] >= since) && r.items.some(x => J.ids.includes(x.id));
  if (!(over >= w * 7 && s >= need || top) || notReady(g, p, n, J, r)) return null; return { from: p[n], to: p[n + 1], s };
}
// What still has to happen first, in words, once the time for this part has gone by. go: they may go on all the same.
function notReady(g, p, n, J, r) { const to = p[n + 1], x = r?.items.find(x => x.id === 'run'), lo = to.amt?.run?.[1]; if (J.long && to.taper && longest(g, 400) < J.long[1] * .85) return `The easy weeks come after a long run of about ${Math.round(J.long[1] * .9)} km. ${longest(g, 400) ? `Your longest so far: ${longest(g, 400)} km.` : 'You have marked none yet.'}`; if (x && lo > 10 && (to.main || []).includes?.('run') && !to.taper && !x.ok && (x.walk || x.secs < lo * 48)) return `The next part starts at runs of ${lo} minutes. Yours get there step by step.`; return ''; }
function partWaits(g) {
  const p = of(g).path || [], n = g.step || 0, r = A.rec.routines[g.id]; if (n + 1 >= p.length || waits(g) || !r || hot(r) || partDue(g) || heldBack(g, r, jobOf(g)).length) return null; const since = g.stepAt || g.at, J = jobOf(g), w = p[n].weeks || 4; if (ago(since) < w * 7) return null; const no = notReady(g, p, n, J, r), ses = A.rec.sessions.filter(s => s.cid === g.id && s.at.slice(0, 10) >= since).length;
  if (r.lack?.length && ses >= w) return { say: `The main thing of this part needs ${tools(r.lack, lackId(r, J))}. When you have that, tick it below. Or go on to “${p[n + 1].n}” without it.` };
  const big = !J.out && !J.ids.some(id => r.items.some(x => x.id === id)) && r.gone?.find(q => J.ids.includes(q.id)); if (big && ses >= w) return { say: `The main thing of this part has to wait: ${lowName(big.id)}. ${big.say} Or go on to “${p[n + 1].n}” without it.` }; // never "when you did it often enough" for what the plan itself leaves out
  return no ? { say: no } : ses >= w ? { say: `The next part, “${p[n + 1].n}”, comes when you have done the main thing here often enough: ${low(aimText(of(g), n))}.` } : null;
}
// Everything of the last part was done, or the exercise of the goal is where it has to be: ask. A "Not yet" counts for two weeks, and the plan goes on growing.
function canNow(g) {
  const G1 = of(g), n = g.step || 0, r = A.rec.routines[g.id]; if (g.st !== 'on' || n + 1 < (G1.path || []).length || waits(g) || !r || hot(r) || r.light || W.justBack(A.rec, r) || g.asked && ago(g.asked) < 14) return null; const J = jobOf(g), w = G1.path[n].weeks || 4, since = g.stepAt || g.at, own = G1.own && r.items.find(x => x.id === G1.own[0]), s = realDays(g, since, J).length, ids = r.items.filter(x => J.ids.includes(x.id));
  if (!(own ? own.ok || own.top == null && own.hi && (own.reps || own.secs) >= goalNum(G1) && s > 3 : ids.length && !J.all && ids.every(x => x.ok) && ago(since) >= 14 || ago(since) >= w * 7 && s >= Math.ceil(w * Math.min(1.5, J.wk || 1.5)))) return null;
  return { k: 'can', say: `${own ? `${MOVES[own.id].name} goes well now. ` : ''}Can you do it now? You are there when: ${low(G1.sign)}.`, b: 'Yes, I can do it', s: 'Yes, I can', go: () => reach(g), or: ['Not yet', () => notYet(g)] };
}
const goalNum = G1 => G1.own ? G1.own[1] * (MOVES[G1.own[0]].mins ? 60 : 1) : 0;
function notYet(g) {
  const G1 = of(g), r = A.rec.routines[g.id], J = jobOf(g); g.asked = day(); if (easyPart(J) && g.step > 0) { g.step--; g.stepAt = day(); renew(g, `Back to “${G1.path[g.step].n}” for a while`); if (r) r.note = `Fine. We go back to “${G1.path[g.step].n}” for a while and try again after it.`; A.save(); return A.paint(); }
  const x = r.items.find(x => x.id === G1.own?.[0]), to = goalNum(G1); let say = 'Fine. You keep going, and I ask again in two weeks.'; if (x) { delete x.ok; if (x.hi < to) { x.hi = Math.min(to, x.hi + (MOVES[x.id].mins ? 120 : x.secs ? x.hi >= 60 ? 10 : 5 : Math.max(1, Math.round(x.hi * .1)))); say = `Fine. ${MOVES[x.id].name} grows a little further now, and I ask again.`; } } r.note = say; A.save(); A.paint();
}
// How long they can run now. Until they say it, running starts with walking in between.
function runAsk(g, r) {
  const x = r.items.find(x => x.id === 'run'), J = jobOf(g); if (!x || J.back || !J.ids.includes('run') && !J.long || A.rec.prefs?.runs) return null;
  return h('div', { class: 'card' }, h('h3', {}, 'How long can you run now?'), h('p', { class: 'small' }, 'Without a break, slow enough to talk. Until you tell me, you start with running and walking in turns.'), h('div', { class: 'chips', role: 'group', 'aria-label': 'How long can you run now?' }, ...[[0, 'Not yet'], [5, '5 minutes'], [10, '10 minutes'], [20, '20 minutes'], [30, '30 minutes'], [45, '45 minutes'], [60, 'An hour or more']].map(([m, t]) => h('button', { class: 'chip', onclick: () => runsAre(m) }, t))));
}
function runsAre(m) { (A.rec.prefs ||= {}).runs = { m, at: day() }; for (const g of on()) { const r = A.rec.routines[g.id], J = jobOf(g), i = r?.items.findIndex(x => x.id === 'run') ?? -1; if (i < 0 || J.back) continue; const x = r.items[i]; r.items[i] = { ...runItem({ id: 'run', side: '' }, J), pt: g.step || 0, cap: x.cap, why: x.why, ...(x.main ? { main: 1 } : {}) }; r.note = `Your runs start at what you can do now: ${runSay(r.items[i])}.`; } A.save(); A.paint(); toast('Your runs fit you now'); }
// The same exercise done in another way starts lower again. Without a word that looks like a step back.
const muchOf = x => (x.sets || 1) * (x.reps || x.secs || 0), lowerAgain = (was, r) => { const l = (r?.items || []).filter(x => x.main && was[x.id] > muchOf(x)); return l.length ? ` ${W.and(l.map((x, i) => i ? lowName(x.id) : MOVES[x.id].name))} ${l.length > 1 ? 'start' : 'starts'} with less again, because this part does it in another way.` : ''; };
function nextPart(g) { delete g.asked; const was = Object.fromEntries((A.rec.routines[g.id]?.items || []).map(x => [x.id, muchOf(x)])); g.step = (g.step || 0) + 1; g.stepAt = day(); const r = renew(g, `For “${of(g).path[g.step].n}”`), low1 = lowerAgain(was, r); if (low1) { r.note = `${(r.note || '').replace(/ What stays keeps the amounts you reached\./, '')}${low1}`.trim(); A.save(); } A.paint(); toast(r ? `Next part: ${of(g).path[g.step].n}` : 'Nothing from that part fits today'); }

// ---------- pictures ----------
const PNAME = Object.values(PARTS), scopeParts = G1 => (G1.scope || []).map(s => PARTS[s]).filter(Boolean), organs = G1 => (G1.scope || []).some(s => /^(org|sys:circulation)/.test(s)) && !scopeParts(G1).length;
const camOf = G1 => { const n = new Set(scopeParts(G1)), B = window.BOOK3D || {}, l = Object.values(B).filter(b => b.p.some(p => n.has(p))); if (!l.length || l.length > 7) return { yaw: l.filter(b => Math.abs(b.c[0]) > 90).length > l.length / 2 ? 180 : 0, pitch: 3, dist: 6, at: [0, .87, 0] }; const c = l[0].c, ys = l.map(b => b.c[4]), y = (Math.min(...ys) + Math.max(...ys)) / 2, span = Math.max(...ys) - Math.min(...ys); return { yaw: c[0], pitch: c[1], dist: Math.min(6, Math.max(2.4, c[2] * 1.15 + span * 2.2)), at: [l.length > 1 ? c[3] * .4 : c[3] * .8, y, 0] }; };
let pics = [], hero = null; const clear = () => { for (const p of pics) p?.stop(); pics = []; hero?.stop(); hero = null; };
function scene(b, G1, g, o = {}) {
  const c = g ? SPACES.solid(g) : '#00d9b0', inside = organs(G1), t = Object.fromEntries(scopeParts(G1).flatMap(n => [[n, { c, e: .75 }], [n + '.l', { c, e: .75 }], [n + '.r', { c, e: .75 }]])); return AT.scene(b, { layers: inside ? { organs: 1, arteries: .8, skeleton: .25, skin: .1 } : { muscles: 1, skeleton: 1, skin: .1 }, plain: 1, tint: t, cam: camOf(G1), label: `What this goal works on: ${G1.n}`, ...o });
}
function pic(g) { const G1 = of(g), b = h('div', { class: 'spic' }); if (AT?.start()) queueMicrotask(() => { if (b.isConnected) pics.push(scene(b, G1, g)); }); else b.append(MORE.mini(zones(G1))); return b; }
const zones = G1 => { const n = new Set(scopeParts(G1)); return (window.BOOK || []).filter(m => window.BOOK3D?.[m.id]?.p.some(p => n.has(p))).flatMap(m => m.zones || []); };
function big(G1, g) { const b = h('div', { class: 'hero' }); if (!AT?.start()) return h('div', { class: 'hero flat' }, MORE.mini(zones(G1))); queueMicrotask(() => { hero?.stop(); if (b.isConnected) hero = scene(b, G1, g, { live: 1, label: `${G1.n}, on a detailed body. Drag to turn it.` }); }); return b; }

// ---------- words ----------
// A result in words: "1 time", "step 2", "3 of 4 points", "0.53 of your height".
const meters = x => x && x.replace(/\bmetres/g, 'meters'); for (const { test: q } of Object.values(G.caps)) if (q) { q.n = meters(q.n); q.unit = meters(q.unit); q.how = q.how?.map(meters); } // one spelling in the whole app
const unit = c => G.caps[c]?.test?.unit || '';
function num(v, c) {
  if (v == null) return ''; if (c === 's.pull' && +v === 0) return 'no pull-up yet'; const u = unit(c), k = Math.abs(v) < 10 ? 100 : 10, n = Math.round(v * k) / k; if (c === 'm.lumbar' && n < 0) return `${-n} cm past the floor`; if (c === 'm.hipext' && n < 0) return `${-n} degree${n === -1 ? '' : 's'} short of level`;
  return /^%/.test(u) ? n + u : u === 'step reached' ? `step ${n}` : u === 'T-score' ? `a T-score of ${n}` : u === 'counts' ? `a count of ${n}` : /^waist/.test(u) ? `${n} of your height` : /^(points|days) of \d$/.test(u) ? `${n} of ${u.slice(-1)} ${u.split(' ')[0]}` : `${n} ${n === 1 && !/^times \w/.test(u) ? u.replace(/^(\w+?)s\b/, '$1') : u}`;
}
// How much better: "3 days", "1 point", "2 steps", and not "3 of 7 days".
function diff(d, c) { const u = unit(c), n = Math.round(Math.abs(d) * 100) / 100, one = /^(points|days) of/.test(u) ? u.split(' ')[0] : u === 'step reached' ? 'steps' : u === 'counts' ? 'counts' : null; return one ? `${n} ${n === 1 ? one.slice(0, -1) : one}` : u === 'T-score' || /^waist/.test(u) ? `${n}` : num(Math.abs(d), c); }
// Only where a home test is the finish itself the number is exact. Else it is a guide from studies.
const asLine = G1 => Object.values(G1.line || {}).some(x => x.is) ? 'how much' : 'about how much', needSay = x => `${x.under ? 'under ' : ''}${num(x.to, x.cap)}${!x.under && G.caps[x.cap].low && x.to !== 0 ? ' or less' : ''}${x.cap === 's.pull' && inPulls(x.to) ? `, about ${inPulls(x.to)}${inPulls(x.to) === '1 pull-up' ? '' : ' in a row'}` : ''}`, plural = (n, one, more = one + 's') => `${n} ${n === 1 ? one : more}`;
const delSay = 'Its chat and plan go too. What you measured stays.', weeksSay = G1 => `${G1.weeks[0]} to ${G1.weeks[1]} weeks`, title = g => of(g) && waits(g) ? 'A goal that waits' : of(g)?.n || g.n, yours = g => `your goal “${title(g)}”`;
// The mark stands where the finish is, the bar at what they measured. Where the finish is a number of its own, the bar shows how much of that they have.
const bar = x => { const at = x.need / 4 * 100, w = !x.known ? 0 : x.line ? x.part * at : x.have / 4 * 100; return h('div', { class: 'need' + (x.known ? '' : ' open'), role: 'img', 'aria-label': `${G.caps[x.cap].n}: ${x.v == null ? 'not measured' : num(x.v, x.cap)}${x.to != null ? `, needed: ${needSay(x)}` : ''}` }, h('i', { style: `width:${x.known ? Math.max(3, Math.min(100, w)) : 0}%` }), h('b', { style: `left:${at}%` })); };
const needRow = (x, tap, off) => { const c = G.caps[x.cap], ok = x.known && !x.gap || x.hit, can = !!c.test && testOf(x.cap).home !== false, knees = x.cap === 's.push' && who().sex === 'f'; return h('div', { class: 'needrow' }, h('div', { class: 'nh' }, h('h3', {}, c.n), h('span', { class: 'small' }, x.v == null ? 'not measured' : `${num(x.v, x.cap)}${off ? '' : ok ? ', enough' : x.to != null ? `, needs ${needSay(x)}` : ''}`)), bar(x), knees && h('p', { class: 'small' }, 'Counted from the knees.'), tap && can && h('button', { class: 'link', 'aria-label': `${x.v != null ? 'Test again' : 'Test it'}: ${c.n}`, onclick: () => test(x.cap) }, x.v != null ? 'Test again' : 'Test it'), tap && needsGear(x.cap) && h('p', { class: 'small' }, needsGear(x.cap)), tap && !can && x.cap === 's.pull' && h('button', { class: 'link', onclick: () => have1(x.cap) }, 'I have a pull-up bar')); };
const srcList = l => (l || []).length ? h('details', { class: 'more' }, h('summary', {}, `Where this comes from (${l.length})`), h('ul', {}, ...l.map(([t, u]) => h('li', {}, h('a', { href: u, target: '_blank', rel: 'noopener' }, t))))) : null;
// What has to stand next to the plan as well as on the page about the goal.
const surgeon = G1 => G1.group === 'comeback' && h('div', { class: 'card halt' }, h('h3', {}, 'With the people who treat you'), h('p', {}, 'Start this only when your surgeon, doctor or physiotherapist says you may. Their plan comes before mine.')), young = () => teen() && h('p', {}, 'You are under 18, so do this with a parent, coach or physio who knows the exercises. Light weights, clean moves, and no tests of all you can do.');
const pelvic = G1 => G1.needs.some(n => n[0] === 's.pelvicfloor') && h('div', { class: 'card' }, h('h3', {}, 'Pelvic floor, every day'), h('p', {}, 'Squeeze as if you hold back wind and urine at once. Hold 3 to 5 seconds and keep breathing. Then let go fully for 5 seconds. Do that 8 to 10 times. If it hurts, or you can’t let go, stop and see a pelvic floor physio.'));
const NOTE = 'For learning, not medical advice. The numbers are for adults, and no physiotherapist or trainer has checked them yet.';

// ---------- the catalogue ----------
const SYN = { abs: 'belly trunk core', core: 'trunk belly', butt: 'buttocks glute', glutes: 'buttocks', bum: 'buttocks', biceps: 'arms', legs: 'leg squat thigh', chest: 'chest push', pecs: 'chest', quads: 'thigh', calves: 'calf', posture: 'upright desk', flexible: 'reach split stretch', flexibility: 'reach split stretch', cardio: 'run heart fitness', fit: 'fitness heart', fitter: 'fitness heart', weight: 'weight fat', slim: 'fat weight', marathon: 'run marathon', splits: 'split', jump: 'jump', hike: 'hike hill walk', kids: 'lift play floor', old: 'older floor chair', sleep: 'sleep' };
const STOP = new Set('i my me the a an to of in on and or for with be want get able do more can would like need better at it is have is am so that this'.split(' ')), stem = w => w.replace(/(ing|ers|er|es|s|ed)$/, ''), toks = t => String(t).toLowerCase().replace(/[^a-z0-9 -]/g, ' ').split(/[\s-]+/).filter(w => w && !STOP.has(w)).map(stem);
// What people type, word for word, and the goals they mean, the best one first. # stands for any number. A phrase of two words counts before any single word, and its words are not looked up again one by one: "six pack" is not a backpack.
const SAID = `six pack,sixpack,visible abs,abs,ab;abs_visible abs_strong side_strong plank_minute
pull up,chin up,first pull up,first chin up;pullup_first pullup_ten deadhang_minute pullup_weighted
push up;pushup_first pushup_ten pushup_thirty pushup_onearm
30 push up,40 push up,50 push up,100 push up;pushup_thirty pushup_ten pushup_onearm
big arm,arm muscle,arm big,muscular arm,gun;biceps_bigger triceps_bigger arms_strong forearms_bigger
toned arm,tone arm,arm,flabby arm,bingo wing,strong arm;arms_strong triceps_bigger biceps_bigger arms_endurance
deadlift;deadlift_bodyweight hinge_learn deadlift_double grip_strong
posture,slouch,slouching,hunch,hunchback,hunched,stand straight,stand up straight,sit straight,sit up straight,round back,rounded back,round shoulder,shoulder round,kyphosis,hump;thor_extend desk_day scap_strong chest_open back_strong
booty,butt,bum,glute,backside,big butt,firm butt,peach;glutes_bigger hipthrust_bw sidehip_fuller
strong lose weight,muscle lose weight,lose weight muscle,lose fat muscle,lose weight strong,cut;fat_keep_muscle recomp weight_5
ozempic,wegovy,mounjaro,semaglutide,glp,weight loss medicine,weight loss medication,weight loss drug,weight loss shot,weight loss injection,weight loss pill;meds_muscle weight_10
stop gain weight,weight creep,weight every year;stop_creep weight_keep
regain,weight off,keep weight off,yo yo;weight_keep stop_creep
double chin,jawline,face fat;weight_5 fat_keep_muscle neck_control
baby weight;back_birth weight_5 fat_keep_muscle
lose # kg,lose # kilo,lose # pound,lose # lb,lose weight,weight loss,weight lose,drop weight,lose fat,fat loss,burn fat,slim,slimmer,thinner,skinnier;weight_5 fat_keep_muscle weight_10 weight_keep
run fast,run faster,faster run,fast runner,speed run;run_mile_fast run_5k_30 sprint_30m run_10k_50
run after injury,run without injury,run without pain,run without knee,run without shin,run without hip,run without back,run without foot,injury free,run again,run injury,shoe run;run_injury_free back_stressbone back_achilles back_hamstring run_first_mile
run,running,runner,jog,jogging;run_first_mile run_5k_first run_mile_fast run_injury_free run_10k_first
back pain,back ache,backache,sore back,bad back,back hurt,low back pain,lower back pain,sciatica,sciatic,sciatic nerve;back_backpain back_strong back_loose back_endurance lift_child
strong back,back strong;back_strong back_thicker back_endurance
upper back,middle back,mid back,between shoulder blade;thor_extend thor_turn back_thicker scap_strong
scratch back,wash back,reach back,reach my back;hand_up_back arm_turn_out thor_turn
stretch,stretching,flexible,flexibility,limber,mobility,supple,yoga,loosen up;whole_mobility toe_touch hip_straight back_loose morning_loose hip_out
morning stiffness,stiff morning,wake up stiff;morning_loose neck_shoulders_loose
stiff,stiffness;morning_loose sit_less_stiff whole_mobility back_loose
sock,tie shoe,shoe on,put shoe,shoelace,shoe lace,toenail,cut toe nail,pants on,trousers on;hip_bend toe_touch deep_squat
touch floor,reach floor,palm floor,hand floor;palms_floor toe_touch hip_bend
touch toe,reach toe,tight hamstring,hamstring stretch,stretch hamstring,hamstring flexible;toe_touch palms_floor
5 km fast,faster 5 km,5 km under,5 km time,5 km pb;run_5k_30 run_5k_22 run_mile_fast
5 km,couch 5 km,first 5 km,park run,parkrun;run_5k_first run_5k_30 run_5k_22
10 km,first 10 km;run_10k_first run_10k_50
half marathon;half_first half_2h
marathon;marathon_first marathon_4h half_first
ultra,trail run;ultra_50k marathon_first
squat;squat_first squat_bodyweight deep_squat squat_onehalf
squat deep,deep squat,squat low,low squat,ass to grass;deep_squat squat_first ankle_bend hip_bend
pistol squat,one leg squat,one legged squat,single leg squat;pistol_squat singleleg_squat_control
bench press,bench;bench_bodyweight chest_bigger pushup_thirty
walk hand,hand walk;handstand_free handstand_wall
handstand,cartwheel;handstand_wall handstand_free
muscle up;muscle_up pullup_ten dip_first
dunk basketball,dunk,jump high,high jump,vertical jump,vertical,jump;vertical_jump box_jump_knee broad_jump landing_soft
jump rope,skip rope,skipping rope,double under;rope_double reactive_hops
broad shoulder,wide shoulder,big shoulder,shoulder wide,shoulder big,shoulder broad,round shoulder muscle,shoulder muscle,boulder shoulder,delt;sidedelt_bigger press_overhead_half reardelt_bigger
wide back,big back,v shape,v taper,lat,lats;back_wider back_thicker pullup_first
big chest,chest muscle,pec,pecs,chest;chest_bigger upperchest bench_bodyweight pushup_first
man boob,moob;chest_bigger fat_keep_muscle weight_5
love handle,muffin top,spare tire,spare tyre,flat stomach,flat belly,flat tummy,belly fat,stomach fat,tummy fat,beer belly,big belly,big stomach,small waist,visceral fat,belly,tummy,stomach,waist;belly_deep waist_half abs_strong side_strong
look good,look better,look great,look fit,beach body,summer body,wedding,dress size,tone up,toned,tone,lean,get lean,ripped,shredded;recomp fat_keep_muscle muscle_gain3 start_zero
shape,out shape,fit,fitness,start exercise,start exercising,start training,start working out,work out,workout,beginner,get active,couch potato;start_zero cardio_150 walk_30 vo2_top
bodybuilding,body building,bodybuilder;muscle_gain3 chest_bigger back_wider quads_bigger
powerlifting,power lifting,big three;squat_onehalf deadlift_double bench_bodyweight
calisthenics,bodyweight training,street workout;pullup_first pushup_first dip_first muscle_up
muscle,build muscle,gain muscle,put muscle,muscle mass,bulk,bulk up;muscle_gain3 recomp muscle_keep60 chest_bigger quads_bigger
huge,jacked,massive,buff,swole,ripped muscle;muscle_gain3 recomp chest_bigger back_wider
gain weight,put weight,too thin,skinny,underweight;weight_gain muscle_gain3
strong,stronger,strength,lift weight,gym;squat_first pushup_first hinge_learn arms_strong back_strong muscle_gain3
core,strong core;plank_minute abs_strong side_strong antitwist back_strong
leg,strong leg,big leg,thick thigh,big thigh;quads_bigger squat_first hams_bigger glutes_bigger calves_bigger
weight over 70,train over 70,gym over 70,strong over 70,strength over 70,after 70,over 70,after 75,over 75,after 80,over 80;home_from_zero_70 muscle_keep60 no_falls independent_80
after 60,over 60,after 65,over 65,senior,elderly,old age,older;muscle_keep60 power_after60 home_from_zero_70 no_falls independent_80
stair,climb stair,out breath,short breath,winded;stairs_four pulse_recover cardio_150 start_zero
up off floor,up floor,off floor;floor_up play_floor chair_low
bath,bathtub,tub,out bath,out tub;floor_up chair_low no_falls
out car,out of car;chair_low driver_back hip_bend
up chair,off chair,up sofa,off couch,toilet,chair;chair_low floor_up
carry child,lift child,pick up child,pick child,hold child,carry baby,lift baby,hold baby,car seat;lift_child back_strong floor_up
child;play_floor lift_child floor_up
grocery,groceries,shopping bag,shopping;groceries farmer_carry_bw grip_strong
balance;balance_moving balance_eyes_closed no_falls
stand one leg,balance one leg,one leg;balance_eyes_closed singleleg_squat_control balance_moving
fall,falling,not fall,trip;no_falls balance_moving floor_up power_after60
sleep,insomnia;sleep_better stress_less
meditate,meditation;stress_less sleep_better
stress,anxiety,anxious,calm,relax,burnout,worry;stress_less mood_lift sleep_better neck_shoulders_loose
stress fracture,stress crack;back_stressbone run_injury_free bones_strong
mood,depressed,depression,happier,happy;mood_lift stress_less energy_more
energy,tired,fatigue,exhausted,tiredness;energy_more sleep_better start_zero
blood pressure,hypertension;bp_lower arteries cardio_150
cholesterol,ldl;ldl_better arteries cardio_150
avoid diabetes,prediabetes,pre diabetes;diabetes_avoid sugar_steady waist_half
blood sugar,sugar,diabetes,diabetic;sugar_steady diabetes_avoid liver_fat
fatty liver,liver;liver_fat diabetes_avoid
knee,knee pain,bad knee,sore knee,weak knee,strong knee,knee hurt,popliteus;singleleg_squat_control vmo_teardrop quads_bigger back_kneecap_tendon back_acl back_knee_new
acl surgery,acl reconstruction,acl tear,torn acl,acl operation;back_acl landing_soft
acl,cruciate,cross ligament;back_acl landing_soft singleleg_squat_control
knee replacement,replace knee,new knee,artificial knee;back_knee_new
knee surgery,knee operation;back_knee_new back_acl
hip replacement,new hip,artificial hip,hip surgery;back_hip_new
jumper knee,kneecap tendon,patellar tendon;back_kneecap_tendon landing_soft
achilles,achilles pain;back_achilles calf_25
turn head,turn neck,look over shoulder,look shoulder,look behind,blind spot,shoulder check;neck_turn thor_turn neck_shoulders_loose
big trap,trap muscle,bigger trap;traps_bigger neck_strong
serratus,rib muscle;serratus_show chest_bigger
straighten elbow,straight elbow,elbow straight,straighten arm,stiff elbow;elbow_straight wrist_bend
l sit;lsit abs_strong
backbend,back bend,full bridge,wheel pose;backbend_bridge hip_straight arms_overhead
nordic,nordic curl;nordic_full hams_bigger
spine muscle,erector;lowback_fuller back_strong
thick neck,big neck;neck_bigger neck_strong
neck pain,sore neck,stiff neck,tight neck,neck tension,neck ache,tense neck,neck hurt,neck;neck_shoulders_loose neck_turn neck_strong neck_control desk_day
tech neck,text neck,forward head,nerd neck;neck_control thor_extend desk_day neck_strong
headache,migraine,occipital;neck_shoulders_loose neck_control stress_less desk_day
tight shoulder,tense shoulder,shoulder tension,trap,knot;neck_shoulders_loose arms_overhead chest_open
unclench jaw,clench jaw,tight jaw,jaw tension,grind teeth;neck_shoulders_loose jaw_open stress_less
jaw,tmj,clench,mouth,trigeminal;jaw_open neck_shoulders_loose
pelvic floor,leak,leaking,bladder,incontinence,pee,peeing,wet myself,sneeze,laugh,kegel,pudendal;pelvicfloor_strong back_birth brace_breathe
hip,open hip,tight hip,hip flexor,hip mobility,hip flexibility,hip opener,hip stretch;hip_straight hip_out legs_apart hip_bend hip_in
hip pain,sore hip,bad hip,weak hip,strong hip;sidehip_strong hip_straight hiprot_strong hip_bend
hip dip,wide hip,wider hips;sidehip_fuller glutes_bigger
hourglass,curvy,curves;glutes_bigger waist_half sidehip_fuller
inner thigh,thigh gap,groin;adductor_strong adductors_bigger legs_apart
ankle mobility,stiff ankle,ankle flexibility,tight calf,tight calves;ankle_bend back_ankle
sprained ankle,ankle sprain,twisted ankle,rolled ankle,weak ankle,ankle;back_ankle ankle_strong ankle_bend balance_moving
golf,golf swing;golf_distance golf_18 thor_turn
ski,skiing,snowboard,ski season;ski_ready wallsit_2min quads_bigger
hockey,skate,skating;adductor_strong agility repeat_efforts
soccer,football;football_ready agility repeat_efforts
rugby,american football;rugby_ready repeat_efforts
swim,swimming,swim mile;swim_1km swim_faster cuff_strong
bike uphill,uphill bike,cycle uphill,uphill,bike hill,cycle hill;cycle_hills bike_hour
cycle,cycling,bike,biking,bicycle;bike_hour cycle_hills cycle_100
walk camino,camino,pilgrim,hut tour,multi day hike;trek_week hike_day
hike,hiking,trek,backpacking;hike_day trek_week walk_30
canoe,kayak,paddle;arms_endurance row_bodyweight back_endurance
wheelchair,crutch;arms_endurance cuff_strong arms_strong
crossfit,hiit;clean_learn kettlebell_power squat_first
row,rowing,rowing machine,erg;row_2k row_bodyweight back_thicker
box,boxing,mma,kickboxing,karate,martial art,taekwondo;martial_rounds grappling_strong
judo,wrestling,jiu jitsu,bjj;grappling_strong martial_rounds
pilates;abs_strong antitwist whole_mobility
climb,climbing,bouldering;climb_first climb_grade grip_strong
throw,throw hard,throw harder;throw_harder cuff_strong
high shelf,overhead bin,overhead locker,shelf;shelf_overhead arms_overhead press_overhead_half
wash hair,brush hair,hair;arms_overhead shelf_overhead arms_endurance
reach behind;thor_turn hand_up_back neck_turn
behind back,hand up back,bra strap,bra,zip;hand_up_back arm_turn_out shoulder_steady
overhead press,shoulder press,military press,press;press_overhead_half sidedelt_bigger
reach overhead,arm overhead,arm up,lift arm,raise arm,shoulder mobility,stiff shoulder,shoulder flexibility;arms_overhead shelf_overhead hand_up_back arm_turn_out
shoulder pain,sore shoulder,bad shoulder,weak shoulder,shoulder hurt,shoulder;cuff_strong shoulder_steady arms_overhead scap_strong
rotator cuff;cuff_strong back_cuff_op shoulder_steady
shoulder surgery,shoulder operation;back_cuff_op
sprint,sprinting;sprint_30m sprint_100m tri_sprint back_hamstring
hand,finger,thumb,open jar,jar,arthritis hand;jars_open fingers_open grip_strong
grip,grip strength;grip_strong deadhang_minute jars_open
break hip,hip fracture,break bone,fracture risk;bones_strong no_falls
osteoporosis,osteopenia,bone density,weak bone,strong bone,brittle bone,bone;bones_strong
pregnant,pregnancy;pregnancy_fit back_birth pelvicfloor_strong
run after baby,run after birth,run after pregnancy,run postpartum,postpartum run;back_birth_run back_birth pelvicfloor_strong
c section,csection,caesarean,cesarean,after birth,postpartum,after baby,had baby,mummy tummy,mommy tummy,diastasis;back_birth pelvicfloor_strong back_birth_run back_belly_op
hernia,belly surgery;back_belly_op abs_strong
heart attack,heart surgery,stent,heart event;back_heart cardio_150 walk_30
resting heart rate,heart rate,resting pulse,pulse;rest_pulse cardio_150 pulse_recover
heart,heart health,healthy heart,strong heart;cardio_150 arteries bp_lower rest_pulse
breathe,breathing,breath,lung;breath_strong brace_breathe pulse_recover
walk,walking,walk more;walk_30 steps_7000 walk_fast_old
walk # step,# step,step,step day;steps_7000 walk_30
cardio,endurance,stamina,vo 2,vo 2 max,vo2max,aerobic;cardio_150 vo2_top run_first_mile bike_hour
independent over 70,independent over 60,independent,independence,look after myself,live alone,care home,nursing home;independent_80 walk_fast_old muscle_keep60
cross road,cross street,crosswalk,cross light,green light;walk_fast_old
cane,walker,walking stick;walk_30 walk_fast_old balance_moving no_falls
longevity,live long,live longer,age well;cardio_150 muscle_keep60 walk_fast_old independent_80
heel pain,plantar,plantar fasciitis,foot pain,flat foot,flat feet,foot arch,sore feet;foot_strong stand_shift calf_25 bigtoe_up
shin splint,shin pain;shin_strong run_injury_free calf_25
serve,tennis serve;tennis_serve throw_harder
tennis;tennis_ready tennis_serve
pickleball,padel,squash,badminton,racket;padel_ready tennis_ready agility
basketball;basketball_ready vertical_jump
volleyball;volleyball_ready vertical_jump
dance,dancing,ballet,salsa,zumba;dance_strong
surf,surfing;surf_ready
garden,gardening,yard work,weeding;garden_day kneel_heels
kneel,kneeling;kneel_heels heel_to_buttock floor_up
snow,shovel;snow_shovel
lift box,heavy box,move house,lift furniture,move furniture,lift heavy;hinge_learn back_strong deadlift_bodyweight builder_fit
nurse,nursing,caregiver,carer,care shift;nurse_shift
construction,building site,trade,carpenter,plumber,electrician,warehouse;builder_fit
long drive,drive long,drive,driving,truck,trucker,car;driver_back
travel,flight,plane,fly,airplane;suitcase_travel
stand all day,stand day,stand work,stand shift,stand long,long stand;stand_shift
desk,office,computer,laptop,desk job;desk_day sit_less_stiff thor_extend
sit,sitting,sit day,sit long;sit_less_stiff desk_day hip_straight
wall sit long,wall sit;wallsit_2min quads_bigger
cross leg,cross legged,sit cross leg;hip_out hip_bend
front split;split_front
side split,middle split;split_side legs_apart
split;split_front split_side hip_straight
tennis elbow,elbow pain,golfer elbow;wrist_strong grip_strong forearms_bigger
broken wrist,break wrist,wrist fracture;back_wrist wrist_bend
wrist pain,weak wrist,wrist;wrist_strong wrist_bend back_wrist
carpal tunnel,median nerve,ulnar nerve,radial nerve;grip_strong fingers_open wrist_strong
femoral nerve;quads_bigger stairs_four squat_first hipflexor_strong
peroneal,fibular nerve,foot drop;shin_strong ankle_strong balance_moving
tibial nerve;calf_25 foot_strong
sural,saphenous;balance_moving balance_eyes_closed
vagus;stress_less sleep_better
covid,long covid,after illness;back_long_illness start_zero energy_more
double jointed,hypermobile,ehlers;hypermobile_control shoulder_steady
uneven,asymmetry,lopsided,scoliosis;symmetry back_strong
cancer,chemo;back_cancer
menopause,hot flash,hot flush,perimenopause;menopause_feel meno_body bones_strong`;
// A word as it is compared: without its ending, and "running" as "run". Words that say nothing about the goal are left out, and a number or "up" alone is never a hit.
const SMALL = new Set([...STOP, ...'rid own some dont cant not no when while without all time again some into from out go going start getting keep really just very too after before over every day week people help hurts make makes made feel bit lot less should could how what best way are having had easily ease'.split(' ')]), VAGUE = new Set([...SMALL, 'up', 'down', 'off', 'day', 'one', 'put', 'look', 'km', 'normal', 'normally', 'stay']);
// Words for how something is, not what it is: "stronger neck" is about the neck, so these only decide when nothing else does.
const HOWISH = new Set('strong strength stronger stiff stiffness muscle muscles tone toned lean fit fitness shape stretch stretching flexible flexibility mobility'.split(' '));
const COUNT = { two: 2, three: 3, five: 5, ten: 10, fifteen: 15, twenty: 20, thirty: 30, fifty: 50, hundred: 100 }, CHILD = /\b(kids?|grand ?kids?|grand ?child(ren)?|children|toddlers?)\b/g;
// These would lose their end and become another word: a bladder is no blade, a liver not to live, flights of stairs no flight.
const stem2 = w => /^(\d+|bladder|liver|planes?|site|flights)$/.test(w) ? w : /^carer?s?$|^caring$/.test(w) ? 'care' : w.length < 4 ? w : w.replace(/([^s])s$/, '$1').replace(/([bdgmnprt])\1(ing|er|ed)$/, '$1').replace(/(..[^e])(ing|er|ed|e)$/, '$1'), cut = q => String(q ?? '').toLowerCase().normalize('NFKD').replace(/['’]/g, '').replace(CHILD, 'child').replace(/\btak(e|ing) (good |better )?care of\b/g, '').replace(/\b(two|three|five|ten|fifteen|twenty|thirty|fifty|hundred)\b/g, w => COUNT[w]).replace(/\bback (?=(to|into|in|at)\b)/g, '').replace(/\b(dont|do not|not|never|stop|avoid|quit|without) (want to |wanna |to )?(keep )?(gain(ing)?|put(ting)?( on)?)( any| more)? weight\b/g, 'stop gain weight').replace(/\b(dont|do not|not|never|avoid|prevent|stop) (want to |wanna )?(get(ting)? |have |having |become |becoming )?(diabetes|diabetic)\b/g, 'avoid diabetes').replace(/\b(at|im|i am|age|aged) (?:(6)|[789])\d\b(?! ?(kg|km|kilos?|lbs?|pounds|percent|minutes|seconds|reps|meters|degrees))/g, (_, a, six) => six ? 'over 60' : 'over 70').replace(/(\d)[.,](\d{3})\b/g, '$1$2').replace(/(\d)([a-z])/g, '$1 $2').replace(/\b(\d+) k\b/g, '$1 km').replace(/\b(push|pull|chin|muscle|sit)[ -]?ups?\b/g, '$1up').split(/[^a-z0-9]+/).filter(Boolean);
const words1 = (q, no) => cut(q).filter(w => !no.has(w)).map(w => ({ w, t: stem2(w) }));
let idx = null, said = null; const index = () => idx ||= G.list.map(g => ({ g, n: words1(g.n.replace(/\b(ankle|wrist|strength|breath|come|bring|sit|going) back\b/i, '$1'), STOP).map(x => x.t), o: words1([g.for, ...(g.helps || []), GROUPS[g.group], ...(g.scope || []).map(s => s.split(':')[1].replace(/_/g, ' ')), ...g.needs.map(x => G.caps[x[0]]?.n || '')].join(' '), STOP).map(x => x.t) }));
// Forms that come out the same ("run", "running") stand once, or they would count twice and beat the phrase that says more.
const phrases = () => said ||= [...new Map(SAID.split('\n').flatMap(l => { const [p, g] = l.split(';'); return p.split(',').map(x => ({ p: x.split(' ').flatMap(w => w === '#' ? ['#'] : words1(w, STOP).map(y => y.t)), soft: x.split(' ').every(w => HOWISH.has(w)), g: g.split(' ').map(i => 'g_' + i) })); }).map(x => ({ ...x, p: x.p.join(' ').replace(/\b(push|pull|chin|muscl|sit) up\b/g, (_, a) => (a === 'muscl' ? 'muscle' : a) + 'up').split(' ') })).map(x => [x.p.join(' ') + x.g, x])).values()].sort((a, b) => b.p.length - a.p.length);
function find(q) {
  const all = words1(q, STOP), num = x => /^\d+$/.test(x.w), W2 = all.filter(x => !SMALL.has(x.w) || num(x) || ['after', 'over', 'out', 'start', 'without'].includes(x.w)), left = [...W2], sc = new Map(), used = new Set(), no = W2.findIndex(x => x.w === 'without'); if (!all.length) return [];
  // Phrases first, the longest one first. The words of a phrase are used up. What stands behind "without" counts for less: "play tennis without elbow pain" is about tennis.
  for (const { p, g, soft } of phrases()) for (let i = 0; i + p.length <= left.length; i++) if (p.every((t, k) => left[i + k] && (t === '#' ? num(left[i + k]) : left[i + k].t === t))) { g.forEach((id, k) => sc.set(id, [...(sc.get(id) || []), ((soft ? 4 : 10) + (soft ? 1 : 4) * p.length - k * (soft ? .5 : .8)) * (no > 0 && i > no ? .6 : 1)])); if (!soft) p.forEach(t => used.add(t)); for (let k = 0; k < p.length; k++) left[i + k] = p.length > 1 ? null : left[i + k]; break; }
  const says = W2.filter(x => !VAGUE.has(x.w) || num(x) || x.w === 'one'), w = left.filter(x => x && !VAGUE.has(x.w) && !num(x)).map(x => [x.t, ...words1(SYN[x.w] || '', STOP).map(y => y.t)]);
  return index().map(({ g, n, o }) => { let s = 0, hit = 0; w.forEach(alt => { const a = Math.max(...alt.map((t, i) => (n.includes(t) ? 3 : t.length > 3 && n.some(x => x.startsWith(t)) ? 2.2 : o.includes(t) ? 1 : t.length > 3 && o.some(x => x.startsWith(t)) ? .7 : 0) * (i ? .7 : 1))); s += a; if (a) hit++; });
    // The phrase that fits best counts in full, others a little. Each further word that stands in the goal's own name counts on top: "stronger ankles" is Make my ankles strong, not Get my ankle back. own: the whole name was typed.
    const own = n.every(t => all.some(x => x.t === t)) ? 12 : 0, l = (sc.get(g.id) || []).sort((a, b) => b - a), at = [...new Map(says.map(x => [x.t, x])).values()].filter(x => n.includes(x.t)), named = at.length, more = at.reduce((a, x) => a + (used.has(x.t) ? .5 : no > 0 && W2.indexOf(x) > no ? 1 : 4), 0), plain = says.filter(x => !num(x) && x.w !== 'one').length;
    if (l.length) return { g, s: l[0] + l.slice(1).reduce((a, b) => a + b, 0) / 4 + more + Math.min(s, 9) / 12 + own + (g.group === 'comeback' && W2.some(x => x.w === 'after') ? .5 : 0) };
    if (w.length > 1 && hit === w.length) s *= 1.6; if (plain > 1 && named >= plain && at.some(x => !used.has(x.t))) s += 9; if (sc.size && s < 2.2) s = 0; if (s && says.some(x => num(x) && n.includes(x.t))) s += .9; return { g, s: s && s + own }; }).filter(x => x.s >= 1 && offered(x.g)).sort((a, b) => b.s - a.s).map(x => x.g);
}
const has = id => on().find(g => g.goal === id);
// How well a goal fits with what is sore right now: how many exercises of its first part are left.
function fits(G1) { const no = gate({ id: 'new', goal: G1.id, step: 1 }), ex = [...new Set((G1.path || []).slice(0, 2).flatMap(p => p.ex))].filter(id => T[id]), out = ex.filter(no); return ex.length ? 1 - out.length / ex.length : 1; }
const row = (G1, up) => h('button', { class: 'pickrow goalrow', onclick: () => about(G1, up) }, h('span', {}, h('b', {}, G1.n), h('span', { class: 'small', style: 'display:block' }, `${GROUPS[G1.group]}. ${weeksSay(G1)}${has(G1.id) ? '. You have this one' : ''}`)), h('span', { 'aria-hidden': 'true' }, '›'));
let group = '', words = '', near = null;
// near: { t, l } the goals for a place they tapped.
function pickGoal(o) {
  if (o) { near = o.l ? o : null; words = o.q || ''; group = ''; } const warn = h('div', { 'aria-live': 'polite' }), out = h('div', { class: 'list goals1', 'aria-live': 'polite' }), i = h('input', { class: 'num', type: 'search', placeholder: 'What do you want to get better at?', 'aria-label': 'Search goals', value: words, oninput: () => { words = i.value; fill(); } }), chips = h('div', { class: 'chips scroll', role: 'group', 'aria-label': 'Kind of goal' }); let more = 24;
  const fill = () => { MORE.danger(warn, words); const l0 = words.trim() ? find(words) : near ? near.l.filter(offered) : G.list.filter(offered), l = l0.filter(g => !group || g.group === group), kinds = Object.keys(GROUPS).filter(k => l0.some(g => g.group === k)); chips.replaceChildren(...kinds.map(k => h('button', { class: 'chip', 'aria-pressed': String(group === k), onclick: () => { group = group === k ? '' : k; more = 24; fill(); } }, GROUPS[k])));
    const show = !words.trim() && !near && !group ? kinds.flatMap(k => l.filter(g => g.group === k).slice(0, 2)) : l; out.replaceChildren(...[near && !words.trim() && h('p', { class: 'small' }, `Goals for this spot: ${near.t}.`), !l.length && h('p', {}, 'No goal with those words yet. Try one word, like “squat”, “run” or “shoulder”, or tell your coach in the chat.'), ...show.slice(0, more).flatMap((g, i) => [near?.l.at >= 0 && !words.trim() && g === near.l[near.l.at] && h('p', { class: 'small' }, i ? 'For the whole body:' : 'No goal of its own for this spot yet. For the whole body:'), row(g, () => pickGoal())].filter(Boolean)), show.length > more && h('button', { class: 'go alt', onclick: () => { more += 40; fill(); } }, `Show more (${show.length - more})`)].filter(Boolean)); };
  fill(); MORE.page('What do you want to improve?', [i, warn, chips, out, h('p', { class: 'small' }, `${G.list.length} goals. Pick one or two to start with. More than three at a time slows all of them down.`)], { keep: 1 });
}
// The problems by their everyday name, with the doctor's word behind it where that one is worth knowing.
const STIR = { 'achilles tendinopathy': 'sore Achilles tendon', 'acromioclavicular joint pain': 'sore joint on top of the shoulder', 'adductor strain': 'pulled groin', 'adhesive capsulitis': 'frozen shoulder (adhesive capsulitis)', 'anterior ankle impingement': 'pinching at the front of the ankle', 'anterior cruciate ligament tear': 'torn knee ligament (ACL)', 'biceps tendinopathy': 'sore biceps tendon', 'bone stress injury': 'bone that is overloaded and can crack (stress fracture)', 'calf strain': 'pulled calf', 'carpal tunnel syndrome': 'pinched nerve at the wrist (carpal tunnel)', 'cervical radiculopathy': 'pinched nerve in the neck', 'chronic exertional compartment syndrome': 'tight, painful lower leg during effort (compartment syndrome)', concussion: 'concussion', costochondritis: 'sore ribs at the breastbone', 'cubital tunnel syndrome': 'pinched nerve at the elbow', 'de quervain tenosynovitis': 'sore thumb tendons (De Quervain)', 'deep gluteal syndrome': 'pinched nerve deep in the buttock', 'delayed onset muscle soreness': 'sore muscles for a day or two', 'femoroacetabular impingement syndrome': 'pinching in the hip (impingement)', 'finger pulley injury': 'torn finger pulley', 'foot blisters': 'blisters', 'gallbladder disease': 'gallstones', 'gluteal tendinopathy': 'sore tendon at the side of the hip', "golfer's elbow": "golfer's elbow, sore on the inside", 'hallux rigidus': 'stiff big toe joint', 'hamstring strain': 'pulled hamstring', 'hand osteoarthritis': 'worn, stiff finger joints (arthritis)', 'hip osteoarthritis': 'worn, stiff hip (arthritis)', 'iliopsoas related groin pain': 'sore hip bender in the groin', 'iliotibial band syndrome': 'pain on the outside of the knee (IT band)', 'inguinal hernia': 'bulge in the groin (hernia)', 'knee osteoarthritis': 'worn, stiff knee (arthritis)', 'lateral ankle sprain': 'sprained ankle', 'low back pain': 'low back pain', 'lumbar disc herniation with sciatica': 'slipped disc with pain down the leg (sciatica)', 'lumbar facet joint pain': 'sore small joints in the low back', 'medial collateral ligament sprain': 'sprained inner knee ligament', 'medial tibial stress syndrome': 'shin splints', 'meniscus tear': 'torn knee cushion (meniscus)', metatarsalgia: 'pain in the ball of the foot', 'neck pain': 'neck pain', 'nocturnal leg cramps': 'leg cramps at night', 'patellar tendinopathy': "sore tendon below the kneecap (jumper's knee)", 'patellofemoral pain': 'pain around the kneecap', 'pectoralis major strain': 'pulled chest muscle', 'pelvic floor muscle overactivity': 'pelvic floor that can’t let go', 'pelvic organ prolapse': 'heavy, dropping feeling below (prolapse)', 'peroneal tendinopathy': 'sore tendon at the outside of the ankle', 'pes anserine bursitis': 'sore spot on the inside just below the knee', 'plantar heel pain': 'heel pain (plantar fasciitis)', 'prepatellar bursitis': 'swelling on the kneecap from kneeling', 'proximal hamstring tendinopathy': 'sore tendon at the sit bone', 'pubic related groin pain': 'groin pain at the pubic bone', 'quadriceps tendinopathy': 'sore tendon above the kneecap', 'relative energy deficiency in sport': 'eating too little for the training you do (RED-S)', 'rib stress injury': 'overloaded rib that can crack', 'rotator cuff tendinopathy': 'sore shoulder tendons (rotator cuff)', 'running-related injury': 'running injury', 'sacroiliac joint pain': 'sore joint at the back of the pelvis', sesamoiditis: 'sore little bones under the big toe', 'shoulder instability': 'shoulder that slips', 'shoulder labral tear': 'torn rim of the shoulder socket (labrum)', 'subacromial shoulder pain': 'shoulder pain when you lift the arm', 'temporomandibular disorder': 'sore jaw joint', 'tennis elbow': 'tennis elbow, sore on the outside', 'tension-type headache': 'headache from tension', 'thoracic spine pain': 'upper back pain', 'thumb base osteoarthritis': 'worn thumb joint (arthritis)', 'tibialis posterior tendinopathy': 'sore tendon at the inside of the ankle', 'triceps tendinopathy': 'sore tendon at the back of the elbow', 'trigger finger': 'finger that catches (trigger finger)', 'wrist sprain or overload': 'sprained or overworked wrist' };
const stirName = c => { const k = c.replace(/^cond:/, ''); return STIR[k] || k; }, stirSay = n => n >= 2 ? 'clearly more often' : n >= 1.4 ? 'more often' : 'a little more often';
function facts(G1, g) {
  const l = issues().filter(o => (G1.path || []).some(p => p.ex.some(id => T[id] && G.clash(id, [o])))); return [
    l.length > 0 && h('div', { class: 'card' }, h('h3', {}, 'What your issues say about this'), h('p', {}, `Some of its exercises load ${W.and(l.map(o => o.name))}. I leave those out of your plan until that has calmed down.`)),
    (G1.stirs || []).length > 0 && h('div', {}, h('h2', {}, 'What this can stir up'), h('p', { class: 'small' }, `${CARE[G1.id] && !CARE[G1.id].baby ? 'These come up more often on the way back.' : 'People who do a lot of this get these more often than others.'} Build up slowly, and ease off early when one of them starts.${G1.stirs.some(([c]) => /stress injury/.test(c)) ? ' One sore spot on a bone that hurts when you press or hop on it has to be checked before you go on.' : ''}`), h('ul', {}, ...[...G1.stirs].sort((a, b) => b[1] - a[1]).map(([c, n]) => h('li', {}, `${cap(stirName(c))}: ${stirSay(n)}`)))),
    (G1.mistakes || []).length > 0 && h('div', {}, h('h2', {}, 'Common slips'), h('ul', {}, ...G1.mistakes.map(t => h('li', {}, t)))),
    (G1.helps || []).length > 0 && h('div', {}, h('h2', {}, 'It also helps with'), h('p', {}, `${cap(W.and(G1.helps))}.`)), h('p', { class: 'small' }, `${EV[G1.ev] || EV.expert}. ${NOTE}`), srcList(G1.src)].filter(Boolean);
}
const pathList = (G1, now) => h('ol', { class: 'path1' }, ...(G1.path || []).map((p, i) => h('li', { class: now == null ? '' : i < now ? 'on' : i === now ? 'now' : '', 'aria-current': i === now ? 'step' : null }, h('b', {}, p.n), h('span', { class: 'small' }, `${p.aim ? `${cap(p.aim)}. ` : ''}About ${plural(p.weeks, 'week')}.`), h('span', { class: 'small' }, p.ex.filter(id => MOVES[id]).map(id => MOVES[id].name).join(', ')))));
function about(G1, up) {
  if (!offered(G1)) return MORE.page('This goal waits', [h('p', {}, waitSay())], { up }); const st = standOn(G1), mine = has(G1.id), f = fits(G1), foot = mine ? h('button', { class: 'go', onclick: () => { MORE.shut(); A.go('space', mine.id); } }, 'Open it') : h('button', { class: 'go', onclick: () => { MORE.shut(); add(G1); } }, 'Make this my goal');
  MORE.page(G1.n, [h('p', {}, `For ${G1.for}.`), big(G1, null), h('div', { class: 'card' }, h('p', { class: 'small' }, 'You are there when'), h('p', { class: 'lead' }, `${cap(G1.sign)}.`), h('p', { class: 'small' }, `Most people need ${weeksSay(G1)}, ${low(G1.dose)}.`)),
    surgeon(G1), young(), f < .5 && h('p', {}, 'Most of its first exercises load something that is sore right now, so the start would be small.'),
    h('div', {}, h('h2', {}, 'What your body needs for it'), h('p', { class: 'small' }, `The mark shows ${asLine(G1)} is needed. The bar shows what you have measured.`), ...st.needs.sort((a, b) => b.w - a.w).map(x => needRow(x))), h('div', {}, h('h2', {}, 'The way there'), pathList(G1)), ...facts(G1)], { foot, up, clean: () => { hero?.stop(); hero = null; } });
}
function add(G1) {
  const old = all().find(g => g.goal === G1.id && g.st !== 'on'), g = old || { id: A.nid('gl'), goal: G1.id, n: G1.n, at: day(), step: 0 }; Object.assign(g, { st: 'on', stepAt: day(), t: Date.now() }); if (old) g.step = 0; else (A.rec.goals ||= []).push(g); hues(); learn(); A.save(); A.go('space', g.id); if (on().length > 3) toast('That makes more than three goals at once. Fewer go faster'); if (!known()) setup(g);
}
// A goal keeps one colour, like an issue does, and takes one that no open issue has while there are any left.
function hues() { for (const g of all()) if (g.hue == null) { const used = new Set([...live(), ...on()].map(c => c.hue)); let k = [4, 2, 0, 5, 1, 3].find(k => !used.has(k)); g.hue = k ?? all().filter(x => x.hue != null).length % 6; } }

// ---------- a few things about the person, asked once ----------
// The age of an older record is known in wider steps. The step that the numbers use is picked, and they can put it right.
const nearAge = () => { const n = M.ageNum(A.rec); return [...M.AGES].sort((a, b) => Math.abs(a[2] - n) - Math.abs(b[2] - n))[0][0]; }, toldAge = () => ({ teen: 'under 18', young: '18 to 34', mid: '35 to 49', fifty: '50 to 64', old: '65 or older' })[A.rec.prefs?.band] || ({ u45: 'under 45', mid: '45 to 59', older: '60 or over' })[A.rec.age];
// What is still open of the three things, in words.
const thingsSay = () => { const p = A.rec.prefs || {}, n = [M.ageNum(A.rec) == null, !p.norm && !teen(), !Array.isArray(p.kit)].filter(Boolean).length; return `${['One', 'One', 'Two', 'Three'][n]} quick thing${n > 1 ? 's' : ''} about you`; };
function setup(g, then) {
  const p = A.rec.prefs ||= {}, k = new Set(kit()), chips = (name, l, on, tap) => h('div', { class: 'chips', role: 'group', 'aria-label': name }, ...l.map(([v, t]) => h('button', { class: 'chip', 'aria-pressed': String(on(v)), onclick: e => { tap(v); for (const [i, b] of [...e.currentTarget.parentNode.children].entries()) b.setAttribute('aria-pressed', String(on(l[i][0]))); go.disabled = !ready(); } }, t))), ready = () => !!age && (!!norm || age === 'teen'); const told1 = !M.ageKey(A.rec) && M.ageNum(A.rec) != null; let age = M.ageKey(A.rec) || (told1 ? nearAge() : null), norm = p.norm || null, none = Array.isArray(p.kit) && !k.size;
  const go = h('button', { class: 'go', disabled: !ready(), onclick: () => { M.setAge(A.rec, age); if (norm) p.norm = norm; for (const w of new Set([...(p.kit || []), ...k])) if (k.has(w) !== !!p.kit?.includes(w)) (p.kitT ||= {})[w] = k.has(w) ? Date.now() : -Date.now(); p.kit = [...k]; p.kitAt = Date.now(); if (k.size || p.noKit === false) delete p.noKit; for (const x of on()) if (A.rec.routines[x.id]) renew(x, 'With your new answers'); A.save(); pg.close('stay'); A.paint(); then?.(); } }, 'Done');
  const pg = MORE.page('So the numbers fit you', [h('p', {}, 'I ask this once, and it counts for all your goals and routines.'), h('h2', {}, 'How old are you?'), told1 && h('p', { class: 'small' }, `You told me ${toldAge()}. Check that the step below is right.`), chips('Age', M.AGES.map(([k, t]) => [k, t]), v => age === v, v => { age = v; }), h('h2', {}, 'Which numbers should I compare you with?'), h('p', { class: 'small' }, 'The studies have one table for men and one for women. Pick the one that fits your body best. Under 18 I compare you with nobody.'), chips('Table', [['f', 'Women'], ['m', 'Men']], v => norm === v, v => { norm = v; }), h('h2', {}, 'What do you have to train with?'), h('p', { class: 'small' }, 'A chair, a wall and a floor I take for granted.'), chips('Equipment', [...Object.entries(KIT), ['', 'Nothing else']], v => v ? k.has(v) : none, v => { if (!v) { k.clear(); none = true; } else { none = false; k.has(v) ? k.delete(v) : k.add(v); } })], { foot: go });
}

// ---------- testing one ability at home ----------
// A test asks for the ability itself, so it waits while a sore spot would have to do the work.
// It waits for everything a plan waits for as well: a warning, an open question, a yes from someone who knows them.
// Sleep, food, calm days, weight and a bone scan are only counted or looked up. Nobody has to warm up for them, and they need no health question first. The gate below stays the same for them: numbers about weight and food can do harm too.
const still = c => /^[rc]\.|^t\.bone$/.test(c), holdsAll = () => { const q = A.blocked() ? 'Get the warning in your chat checked first.' : A.rec.hold ? 'You were told to wait with exercise, so no tests either.' : needYes()?.say, open = q ? null : A.legsNow(); return q || (['warn', 'card', 'red'].includes(open?.k) ? open.say : ''); }, testGate = () => { const why = holdsAll(), no = why ? null : gate(); return c => { const say = why || restNo([c], c); if (say) return say; const x = no(c); return x ? sayNo(x, no.l) : null; }; }, testNo = c => testGate()(c);

// ---------- when soreness is the only objection ----------
// The gate holds a test while a spot is merely sore, because a test asks for all you can do. For a gentle movement, as far as it goes without pain, that alone is no reason to wait: the sore spot is why they want to look.
// THE ONE PLACE that lets such a movement through, for the tests of both sides (sides.js) and for the photo check (look.js), so the two always give the same answer. Its limits are listed in HANDOFF.md.
// photo: the views ask for less than the test of the same name. Bending stops when the back is level. A slow squat and a small bend on one leg do load a joint, so they get less room, and none with a health risk on the record. Strength, balance and hard stretches have no way through here.
const SOFT = new Set(['other', 'sets', 'hot', 'hurts', 'sore', 'heavy']), LEGS = ['back', 'hip', 'thigh', 'knee', 'shin'], ARMS = ['shoulder', 'neck', 'upback', 'arm', 'chest'];
const NEARBY = { 'm.overhead': ARMS, 'm.shout': ['shoulder', 'arm', 'chest'], 'm.lumbar': ['back', 'upback', 'hip', 'thigh', 'neck'], 'k.squat': LEGS, 'b.moving': LEGS }, LOADED = new Set(['k.squat', 'b.moving']);
const isEasy = id => { const v = W.recordOf(id); return !!v && ['move', 'stretch'].includes(v.way) && v.hard === 1; };
// A test that hurt rests for two weeks, wherever it hurt: as a test, as a view of the photo check and in a goal.
// own: the test that is asked about. When another one hurt that asks the same of the body, it is named, so nobody reads that this one hurt.
function restNo(ids, own) { const x = ids.flatMap(id => [...live().map(o => window.SIDES?.hurtOf(o, id)), ...all().map(g => g.th?.[id])]).find(x => x?.at && M.ago(x.at) < 14); return x ? window.SIDES ? window.SIDES.restSay(x, own) : `It hurt when you tried it on ${nice(x.at)}. Give it two weeks.` : ''; }
function tryNo(ids, { c = null, photo = 0, cap: own = photo ? null : ids[0] } = {}) {
  const rec = A.rec, S = window.SIDES, held = holdsAll() || restNo(ids, own); if (held) return held; const load = !!photo && ids.some(id => LOADED.has(id)), range = !load && ids.every(id => isEasy(id) || photo && id === 'm.lumbar');
  const on = new Set(ids.flatMap(id => [...(W.recordOf(id)?.works || []), ...(NEARBY[id] || [])])), near = live().filter(o => o === c || on.has(o.region)), as = [...ids.map(id => S?.ASIF[id]), range ? 'move_x' : 'strong_x'].filter(Boolean);
  // What holds the checks by hand holds these: pain of 7, the first two weeks, limits, thin bones, an operation.
  for (const o of near) { const b = window.THINK.barsOf(o, rec).find(b => as.some(id => b.no({ id, region: o.region }))); if (b) return o === c ? b.say : `${cap(SPACES.yours(o))}: ${b.say}`; }
  const calm = (o, top) => (SPACES.painNow(o) === '' ? 4 : +SPACES.painNow(o)) <= top && !A.flareOf(o.id) && window.KNOW.touch(o) !== 'high', wild = near.find(o => A.flareOf(o.id)); if (wild && (load || range)) return `${cap(SPACES.yours(wild))} is very sore right now, so this one waits until it has calmed down.`;
  // A small bend on one leg asks more of it than standing on it, so it never opens before that test does.
  const say = ids.map(testNo).find(Boolean), leg1 = photo && ids.includes('b.moving') && testNo('b.single'); if (leg1) return leg1; if (!say) return null; if (!load && !range || load && Object.keys(M.risksOf(rec)).length) return say; const top = load ? 4 : 5; if (!near.every(o => calm(o, top))) return say;
  // Every issue is asked by itself, and first the person without any. So one that is only sore can't hide a bone, a nerve sign or a lock in the next.
  for (const o of [null, ...rec.complaints]) { const no = gate(null, { ...rec, complaints: o ? [o] : [] }); for (const id of ids) { const q = no(id); if (q && (!SOFT.has(q.k) || !o || no.of(o).fr || !calm(o, top))) return sayNo(q, no.l); } }
  return null;
}
// typed: what stood in the fields before a wrong tap on “It hurt”.
function test(c, then, typed) {
  const C = G.caps[c], t = testOf(c), onBar = t === BAR, uni = onBar ? 'pull-ups' : unit(c), stop = testNo(c), old = marksOf(c).at(-1); if (!stop && !still(c) && (!A.rec.health || A.rec.health === 'now')) return ask1(c);
  const ask = asked1(c); if (ask) { ask.done = 1; A.go('space', ask.gid); } // they come from the health question: the goal stands behind the test, not the chat
  const X = window.SIDES, S = !onBar && X?.sided(c) ? X : null, sides = S ? ['left', 'right'] : ['one'], st = { ...typed }, kg = !onBar && X.inKilos(c), as = onBar ? { uni, wide: 1 } : X.readAs(c, 1), one1 = S && X.halfOf(c), i = h('input', { class: 'num', inputmode: as.uni === 'seconds' || c === 'm.lumbar' || c === 'm.hipext' || c === 't.bone' ? 'text' : 'decimal', type: 'text', placeholder: as.uni, 'aria-label': `${C.n}: ${as.uni}`, value: st.one ?? '' }), F = S ? sides.map(s => S.field(c, S.label(c, s), st[s], as.uni)) : [i], off = k => !!st['no' + sides[k]];
  if (one1 && st['had' + one1.s] == null) st['had' + one1.s] = st['no' + one1.s] = 1; F.forEach((x, k) => x.addEventListener('input', () => { st[sides[k]] = x.value; }));
  // The same reading as on the page of an issue: one number, "1:30" for a time, and what is wrong stands under its own field.
  const cards = [], B = kg && !stop ? X.body(st) : null, save = () => { let v, l, r; const vals = F.map((x, k) => off(k) ? null : X.read(x, c, as)), bad = vals.findIndex(Number.isNaN); if (bad >= 0) return cards[bad].wrong(X.wrongSay(c, as)); const open1 = vals.findIndex((x, k) => x == null && !off(k)); if (vals.every(x => x == null)) return cards[Math.max(0, open1)].wrong('Type the number you got.'); if (open1 >= 0) return cards[open1].wrong('Now this side. Or tap “Skip this side”.');
    if (B && Number.isNaN(B.kg())) return B.say(); const w = B ? vals.map(B.pct) : vals; if (!S) v = w[0]; else { [l, r] = w; v = S.worse(c, l, r); }
    if (onBar) v = window.GOALPLAN.PULLS(Math.min(60, Math.max(0, Math.floor(v)))); const skipped = half(keep(c, v, l, r)); pg.close('stay'); A.paint(); const z = marksOf(c).at(-1)?.v ?? v; toast(skipped ? 'Saved. The plan waits for the other side' : old ? `${num(old.v, c)} before, ${num(z, c)} now` : `Saved: ${num(z, c)}`); then?.(); };
  if (!stop) X?.saw(c); const w = who(), lv = !teen() && G.caps[c].norm?.[w.sex]?.[window.GOALPLAN.band(w.age)], pg = MORE.page(C.n, [h('p', {}, C.why), stop ? h('div', { class: 'card halt' }, h('h3', {}, 'Not today'), h('p', {}, stop), h('p', { class: 'small' }, 'Until then I plan as if you are just starting on this one. That is the careful side.')) : null, X?.notFor(c), h('h2', {}, t.n), h('ol', { class: 'steps' }, ...(onBar ? t.how : X.stepsOf(c, kg)).map(x => h('li', {}, x))), !stop && gearRow(c, then), !stop && !still(c) && h('p', {}, `${/^s\.(breath|pelvicfloor)$|^m\.jaw$/.test(c) ? '' : 'Warm up with a few easy minutes first. '}Stop at once with sharp pain, tingling, chest pressure or dizziness. Then tap “It hurt”.`),
    B?.e, ...(stop ? [] : F.map((i, k) => cards[k] = X.box(c, sides[k], st, i, { uni: as.uni, had: one1 && one1.s === sides[k] ? one1.say : '', ok: () => {}, hit: still(c) ? null : () => X.hurt(c, X.spotOf(c, sides[k]), sides[k], Object.fromEntries(sides.map((s, j) => [s, F[j]])), byId(A.roomOf()) || on().find(g => of(g).needs.some(n => n[0] === c)) || on()[0] || { id: 'gen' }, st, { back: t => test(c, then, t) }) }))), !stop && S && h('p', { class: 'small' }, 'The plan goes by the side that has less.'), !stop && !still(c) && young(), !stop && onBar && h('p', { class: 'small' }, 'One clean pull-up counts as 86% of your body weight, five in a row as 100%.'), !stop && t.home !== false && lv && C.norm && h('p', { class: 'small' }, `At your age, ${num(lv[2], c)} is good and ${num(lv[3], c)} is strong.`), old && h('p', { class: 'small' }, `Last time: ${numS(old)}, on ${nice(old.at)}.`), h('p', { class: 'small' }, `${EV[C.ev] || EV.expert}. ${NOTE}`), srcList(C.src)].filter(Boolean), { foot: stop ? null : h('button', { class: 'go', onclick: save }, 'Save') }); if (!stop) X?.enter([B?.i, ...F].filter(Boolean), save);
}
// The one health question comes before the first test and the first session, in the chat of the goal that is open. The test they wanted stays with it as a small card of its own (ask), and opens as soon as the answer allows it.
const asked1 = c => A.rooms().flatMap(([, l]) => l).find(m => m.ask === 1 && !m.done && m.who === 'mark' && m.cap === c && byId(m.gid)) || null;
function ask1(c) {
  const g = byId(A.roomOf()) || on()[0]; MORE.shut(); if (g) { A.open(g.id); if (!A.askedHealth()) { A.pushMsg({ who: 'mark', ask: 1, cap: c, gid: g.id, kind: `the test they want to do: ${G.caps[c].test.n}` }); A.pushMsg({ who: 'health', cid: g.id, start: 1, cap: c, kind: 'one health question before the first test' }); } A.save(); } A.go('coach', g?.id); toast('One question first');
}
function askCard(m) {
  const t = G.caps[m.cap]?.test, a = A.rec.health; if (!t || !byId(m.gid) || a === 'limit') return []; if (!a || a === 'now') return [h('p', { class: 'small' }, `For the test “${t.n}” I need one answer first.`)];
  if (!m.done) queueMicrotask(() => !m.done && test(m.cap)); return [h('div', { class: 'row' }, h('p', {}, `The test: ${low(t.n)}.`), h('button', { class: 'link', onclick: () => test(m.cap) }, 'Open it'))];
}

// ---------- what comes next for one goal ----------
const start = g => { const at = A.here(); A.go('routine', g.id); A.startRoutine(at); }, count = r => plural(r.items.length, 'exercise');
// They are there. The goal keeps its plan for the session a week that keeps it.
function reach(g) { g.st = 'done'; g.doneAt = day(); delete g.nah; const r = A.rec.routines[g.id]; if (r) { delete r.note; delete r.news; for (const x of r.items) delete x.ok; } A.save(); A.paint(); toast('Well done. That one is yours now'); }
// ---------- what a home test needs ----------
// The things that are not on the equipment list, or that need a word more. [what it is, what they say when they lack it]
const GEAR = { gripmeter: ['a hand grip meter', 'I don’t have one'], fatscale: ['a scale that shows body fat', 'I don’t have one'], band: ['an elastic band', 'I don’t have one'], bar: ['a bar you can hang from', 'I don’t have one'], step: ['a low step, 20 to 30 cm high. The lowest stair works too', 'I don’t have one'], small: ['a small weight. A bottle works too: one liter of water is one kilo', 'I don’t have one'], heavy: ['something heavy, and a scale to weigh it. A bag or a backpack with water bottles works too', 'I don’t have that'], ball3: ['a 3 kg ball, or a tied bag of rice', 'I don’t have one'], cones: ['four cones or bottles, and room to run', 'I can’t do that here'], tape: ['a tape measure', 'I don’t have one'], helper: ['somebody who helps you', 'I have nobody to help'] };
const gearOf = c => window.GOALPLAN.TESTKIT[c]?.[0] || null, lacks1 = c => { const p = A.rec.prefs || {}, w = gearOf(c); return (p.noGear || []).includes(w) && !(p.kit || []).includes(w); };
// A thing from the equipment list is ticked or unticked with it, and the plans follow. So the tests and the plans never disagree about it.
const owns1 = (w, yes) => { const p = A.rec.prefs ||= {}; p.noGear = (p.noGear || []).filter(x => x !== w); if (!yes) p.noGear.push(w); if (!KIT[w] || !!p.kit?.includes(w) === yes) return; setKit(p, [w], yes); for (const x of on()) if (A.rec.routines[x.id]) renew(x, 'With your new answers'); };
// A test they can do with what they have: the equipment they ticked, a thing they measured with before, and nothing they said they lack.
const doable = c => { const [w, hard] = window.GOALPLAN.TESTKIT[c] || []; if (lacks1(c)) return false; if (c !== 's.pull' && G.caps[c]?.test?.home === false) return false; return !hard || (KIT[w] ? kit().includes(w) : marksOf(c).length > 0); };
// With a bar the pulling test is the pull-up itself. Without one it is the one of the machine.
const BAR = { n: 'Pull-ups in one go', how: ['Hang from the bar with straight arms, feet off the floor.', 'Pull up until your chin is over the bar. No swinging, no kicking.', 'Go all the way down each time. Count the clean ones.', 'None yet? Then your result is 0, and that is fine. Hang for 10 to 30 seconds instead, so your hands get used to it.', 'Step down from a chair. Do not drop. Stop with sharp pain in the shoulder or elbow.'], unit: 'pull-ups' };
const testOf = c => c === 's.pull' && kit().includes('bar') && !lacks1(c) ? BAR : G.caps[c]?.test, inPulls = v => { const n = window.GOALPLAN.pullsOf(v); return n && n <= 15 ? `${n} ${n === 1 ? 'pull-up' : 'pull-ups'}` : ''; };
const goalOfTest = c => byId(A.roomOf()) || on().find(g => of(g).needs.some(n => n[0] === c));
// "I don't have one": this test is left out from now on, for every goal, and the next one that they can do comes up.
function lack(c, then) {
  const g = goalOfTest(c); owns1(gearOf(c), false); A.save(); const x = g && g.st === 'on' ? step(g) : null; if (x?.k === 'test' && x.cap !== c && !then) { toast('Left out. Here is the next one'); return x.go(); } MORE.shut(); A.paint(); toast(x?.k === 'test' ? 'Left out' : 'Left out. I plan without it'); then?.();
}
const have1 = (c, then) => { owns1(gearOf(c), true); A.save(); A.paint(); test(c, then); };
const gearRow = (c, then) => { const w = gearOf(c), q = GEAR[w]; return !q || testOf(c)?.home === false ? null : h('div', { class: 'card' }, h('p', {}, `You need ${q[0]}.`), lacks1(c) ? h('button', { class: 'link', style: 'justify-self:start', onclick: () => have1(c, then) }, 'I have that now') : h('button', { class: 'link', style: 'justify-self:start', onclick: () => lack(c, then) }, q[1])); };
// Under an ability that can't be tested with what they have: what would be needed.
const needsGear = c => c === 's.pull' && !doable(c) ? 'You can test this with a pull-up bar, or with the pull-down machine of a gym.' : lacks1(c) ? `This test needs ${GEAR[gearOf(c)][0]}.` : '';

// A home test that is the finish itself, or shows that they can try the real thing. "Not yet" counts until there is a new result.
function there(g, st) {
  const l = st.needs.filter(x => st.main.includes(x.cap) && (st.there ? x.hit : true)), key = l.map(x => `${x.cap}:${x.v}`).sort().join(); if (!(st.there || st.ripe) || !l.length || g.nah === key || !st.there && l.some(x => testNo(x.cap))) return null; const x = l[0], t = testOf(x.cap).n;
  return { k: 'there', say: st.there ? l.length > 1 ? `${cap(['', '', 'two', 'three', 'four', 'five', 'six', 'seven'][l.length])} of your tests are at the finish line. You are there.` : `${t}: ${num(x.v, x.cap)}. The finish line is ${needSay(x)}, so you are there.` : `${t}: ${num(x.v, x.cap)}. That is enough to try the real thing. You are there when: ${low(of(g).sign)}.`,
    b: 'I can do that now', s: 'Reached it', go: () => reach(g), or: ['Not yet', () => { g.nah = key; A.save(); A.paint(); }] };
}
// The weekly session of a goal they reached. off: something has to be looked at first.
function weekly(g) {
  const r = A.rec.routines[g.id]; if (!r || waits(g)) return null; const last = A.rec.sessions.filter(s => s.cid === g.id).map(s => s.at.slice(0, 10)).sort().at(-1), n = last ? ago(last) : null, half = A.partOf(r), off = A.blocked() ? { say: 'Waits until the warning is checked.' } : A.pauseOf(g.id), left = 7 - n;
  return { r, off, due: n == null || n >= 7 || !!half, b: half ? 'Carry on' : 'Start this week’s session', say: off ? SPACES.pausedBy(off) : half ? `${half.res.length} of ${count(r)} done today.` : n === 0 ? 'Done today. The next one is in a week.' : n != null && n < 7 ? `Last one ${nice(last)}. The next one is in ${plural(left, 'day')}.` : `${SPACES.size(r, undefined, 'exercise')}.` };
}
function step(g) {
  fresh(g); const r = A.rec.routines[g.id], st = stand(g), begin = () => start(g); if (g.st === 'done') return { k: 'done', say: 'You reached this one.', b: 'Pick a next goal', s: 'Next goal', go: () => pickGoal({}), ...further(g) };
  if (A.blocked()) return { k: 'stop', say: 'Waits until the warning is checked.', b: 'See the warning', go: SPACES.warn }; if (!known()) return { k: 'who', say: `${thingsSay()}, so the numbers fit.`, b: 'Answer them', s: 'Go on', go: () => setup(g) }; if (waits(g)) return { k: 'pause', say: `This goal waits. ${waitSay()}`, p: 'This goal waits.', b: 'Pick another goal', s: 'See why', go: () => A.go('routine', g.id) };
  const mo = r && SPACES.morning(r); if (mo) return { k: 'morn', say: SPACES.morningQ(null, mo), b: 'Answer', go: () => SPACES.askMorning(g.id) }; const at1 = there(g, st); if (at1) return at1; const w = r && SPACES.when(r);
  if (w?.k === 'half') return { k: 'move', say: `You stopped halfway: ${w.say}`, b: 'Carry on', go: begin }; const n = r && again(r); if (n && !partDue(g)) return { k: 'move', say: `Done ${n} of about ${r.per} for today. ${AGAIN}`, b: 'Start the next round', s: 'Next round', go: begin }; const am = r && aimNow(g), held = am?.open && heldBack(g, r, am.J), thing = held && !held.length ? `The main thing today: ${low(aimText(of(g), g.step || 0))}. ${beside(g, held, 1) ? beside(g, held, 1) + ' ' : ''}` : ''; if (w?.k === 'due') return { k: 'move', say: `${thing}${!thing ? 'Today’s' : warms(r, am.J) ? 'Warm up first with the easy run of your' : 'Then your'} session: ${SPACES.size(r, w, 'exercise')}.`, b: 'Start the session', s: 'Start', go: begin };
  const tno = testGate(), t = G.test(st, ago, c => !tno(c), doable); if (!r) { const y = A.rec.hold ? 'You were told to wait with exercise, so I make no plan yet.' : needYes()?.say; if (y) return { k: 'pause', say: y, p: 'It waits for a yes first.', b: 'See what to do', s: 'See why', go: () => A.go('routine', g.id) }; if (A.wholeOpen()) return { k: 'pause', say: A.wholeSay() || 'There is a question waiting in your chat.', b: 'Answer it', go: A.whole };
    if (!st.known && t) return { k: 'test', say: `First see where you stand. The test that tells me most: ${low(testOf(t.cap).n)}.`, b: 'Do the test', s: 'Test', cap: t.cap, go: () => test(t.cap), or: ['Skip it, show me a plan', () => A.go('routine', g.id)] }; return { k: 'plan', say: g.none ? `Nothing fits today. ${g.none}` : g.kept ? 'Your plan can go on now.' : 'I can make you a plan now.', b: 'See the plan', s: 'See it', go: () => A.go('routine', g.id) }; }
  if (w?.p?.k === 'red') return SPACES.heldBy(w.p); if (w?.k === 'pause') return { k: 'pause', say: `${w.p?.k === 'change' ? 'The plan needs a change.' : 'It is paused.'} ${SPACES.pausedBy(w.p)}`, p: w.p?.k === 'change' ? 'The plan needs a change.' : `Paused. ${SPACES.pausedBy(w.p)}`, b: 'See what to do', s: 'See why', go: () => A.go('routine', g.id) }; const p = partDue(g); if (p) return { k: 'part', say: `${jobOf(g).out ? `You did the main thing of “${p.from.n}” on ${p.s} days` : `You did ${p.s} sessions of “${p.from.n}”`}. The next part is “${p.to.n}”.`, b: 'Go on to it', s: 'Go on', go: () => nextPart(g) }; const c = canNow(g); if (c) return c;
  const u = nextUp(r)[0]; if (u) return { k: 'up', say: upSay(u), b: u.to ? 'Take the next step' : 'Go heavier', s: 'Step up', go: () => stepUp(g, u) }; if (t && t.known) return { k: 'test', say: `Time to measure again: ${low(testOf(t.cap).n)}.`, b: 'Test again', s: 'Test', cap: t.cap, go: () => test(t.cap) };
  if (thing) return { k: 'aim', say: `${thing}${am.per > 1 ? `Done ${am.n} of ${am.per}.` : ''}`.trim(), b: 'I did this today', s: 'I did this', go: () => did(g), or: ['Open the plan', () => A.go('routine', g.id)] };
  return { k: 'rest', say: w?.say || '', b: 'Open the plan', s: 'Open', go: () => A.go('routine', g.id) };
}
// After a finish: the goal that goes on from it, when there is one and they don't have it yet.
const further = g => { const n = G.goals[of(g).up]; return n && offered(n) && !has(n.id) ? { up: n, b: `Go further: ${low(n.n)}`, go: () => about(n) } : {}; };
// A plan for several times a day: how many rounds are done today, while there are some left.
const AGAIN = 'The next one in a few hours.', again = r => { const n = r.per > 1 ? A.rec.sessions.filter(s => s.rid === r.id && s.at.slice(0, 10) === day()).length : 0; return n && n < r.per && !A.partOf(r) && SPACES.when(r)?.k === 'done' && !SPACES.when(r).p ? n : 0; };
const upSay = u => u.to ? `${MOVES[u.from].name} has become easy. The next step is ${lowName(u.to)}.` : `${MOVES[u.from].name} has become easy. Next time take ${u.more}.`;

// ---------- the screens ----------
// How far they are. While the test that decides it is open there is no percent: small things alone say nothing about the whole.
const mainSay = st => { const c = st.main.find(c => !st.needs.find(x => x.cap === c)?.known); return c && G.caps[c].test ? low(testOf(c).n) : ''; };
const readySay = st => st.there ? 'You are there, by your own test' : !st.known ? 'Not measured yet' : st.ready == null ? `${st.known} of ${st.needs.length} things measured. Still open: ${mainSay(st)}` : st.ready >= .995 ? 'What you measured is enough for it' : `${Math.floor(st.ready * 100)}% of the way, by the ${plural(st.known, 'thing')} you measured`;
const meter = (st, g) => h('span', { class: 'meter goalm', style: SPACES.hue(g), role: 'img', 'aria-label': readySay(st) }, h('i', { style: `width:${Math.round((st.there ? 1 : st.ready || 0) * 100)}%` }));
function draw() {
  for (const g of on()) fresh(g); clear(); hues(); learn(); const l = on(), done = all().filter(g => g.st === 'done'), blocked = A.blocked(); const card = g => { const x = step(g), st = stand(g); return h('article', { class: 'iss', style: SPACES.hue(g) }, h('button', { class: 'ihead', 'aria-label': `Open: ${title(g)}`, onclick: () => { if (A.roomOf() !== g.id) SPACES.open('over'); A.go('space', g.id); } }, pic(g), h('div', {}, h('h2', {}, title(g)), h('p', { class: 'small' }, waits(g) ? 'Waits for now' : readySay(st)), !waits(g) && meter(st, g))), x.k !== 'stop' && h('div', { class: 'ifoot' }, h('p', { class: 'small' }, x.p || x.say), h('button', { class: 'chip' + (l.length === 1 ? ' main' : ''), 'aria-label': `${x.s || x.b}: ${title(g)}`, onclick: x.go }, x.s || x.b))); };
  SPACES.put('goals', [SPACES.top('Your goals', l.length ? 'Each one has its own chat, plan and progress.' : ''), SPACES.strip(1),
    !l.length && h('div', { class: 'list' }, h('p', {}, 'This app is for getting better, not only for fixing things. Pick what you want to improve. I work out what your body needs for it, what holds you back most, and a plan that leaves your sore spots alone.')),
    ...l.map(card), h('button', { class: 'go' + (l.length ? ' alt' : ''), onclick: () => pickGoal({}) }, l.length ? 'Add a goal' : 'Pick a goal'), !blocked && l.length > 0 && known() && h('button', { class: 'link', onclick: () => setup(null) }, 'Change my age, comparison or equipment'),
    done.length > 0 && h('details', { class: 'more' }, h('summary', {}, `Reached (${done.length})`), ...done.map(g => h('div', { class: 'row' }, h('div', {}, h('h3', {}, title(g)), h('p', { class: 'small' }, `Reached ${nice(g.doneAt || g.at)}`)), h('button', { class: 'link', 'aria-label': `Open: ${title(g)}`, onclick: () => A.go('space', g.id) }, 'Open'))))]);
}
// A goal that waits: why, and a way on. Nothing about weight, calories or what "there" would be.
// The needs in their order, with a word where a new kind begins: what is measured and short comes first, then what was never measured, then what is enough.
function needList(st, off) {
  if (off || !st.known) return st.needs.map(n => needRow(n, 1, off)); let was = ''; const kindOf = n => !n.known ? 'Not measured yet' : n.gap > 0 && !n.hit ? '' : 'Enough already', two = new Set(st.needs.map(kindOf)).size > 1;
  return st.needs.flatMap(n => { const k = kindOf(n), new1 = two && k && k !== was; was = k; return [new1 && h('h3', { class: 'small', style: 'margin-top:14px' }, k), needRow(n, 1, off)].filter(Boolean); });
}
const waiting = g => [h('div', {}, h('h1', {}, title(g)), h('p', {}, waitSay())), h('p', { class: 'small' }, `Nothing is lost.${A.blocked() || teen() ? '' : ' If something about this is not true any more, take it off in your record, under what you told me.'}`), h('button', { class: 'go', onclick: () => pickGoal({}) }, 'Pick another goal'), h('button', { class: 'go alt', onclick: () => A.go('coach', g.id) }, 'Talk about it')];
function overview(g) {
  if (waits(g)) return waiting(g); const G1 = of(g), x = step(g), st = stand(g), r = A.rec.routines[g.id], off = g.st !== 'on', l = issues(), left = r?.gone || [], wk = off && weekly(g), first = left.find(q => q.by && A.byId(q.by) && A.byId(q.by).status !== 'gone')?.by;
  return [h('h1', { class: 'sr' }, title(g)), off ? h('div', { class: 'card next' }, h('p', {}, `You reached this${g.doneAt ? ` on ${nice(g.doneAt)}` : ''}. One session a week is usually enough to keep it.`), wk && h('p', {}, wk.say), wk && h('button', { class: 'go' + (wk.due && !wk.off ? '' : ' alt'), onclick: () => wk.off?.k === 'red' ? A.openRed(A.byId(wk.off.cid)) : wk.off ? A.go('routine', g.id) : start(g) }, wk.off?.k === 'red' ? 'Answer it' : wk.off ? 'See what to do' : wk.due ? wk.b : 'Do it anyway'), further(g).up && h('button', { class: 'go alt', onclick: further(g).go }, further(g).b), h('button', { class: 'go' + (wk?.due && !wk.off ? ' alt' : ''), onclick: () => pickGoal({}) }, 'Pick a next goal'), h('button', { class: 'link', onclick: () => { g.st = 'on'; g.stepAt = day(); delete g.doneAt; g.nah = stand(g).needs.filter(x => stand(g).main.includes(x.cap)).map(x => `${x.cap}:${x.v}`).sort().join(); A.save(); A.paint(); } }, 'Work on it again')) : null,
    !off && x.k !== 'stop' && h('div', { class: 'card next' }, h('p', { class: 'small' }, 'What comes next'), h('p', {}, x.say), r?.news && r.news === r.note && h('p', {}, `Your plan has changed. ${r.news}`), h('button', { class: 'go', onclick: x.go }, x.b), x.or && h('button', { class: 'link', onclick: x.or[1] }, x.or[0])), !off && surgeon(G1), !off && young(), h('div', { class: 'herobox' }, h('div', { class: 'figure1' }, big(G1, g))),
    h('div', { class: 'card' }, h('p', { class: 'small' }, 'You are there when'), h('p', { class: 'lead' }, `${cap(G1.sign)}.`), h('p', { class: 'small' }, `Most people need ${weeksSay(G1)}. You started ${nice(g.at)}.`), !off && x.k !== 'there' && h('button', { class: 'link', onclick: () => reach(g) }, 'I can do that now')),
    h('div', {}, h('h2', {}, off || st.there ? 'What it takes' : st.known && st.needs[0]?.known && st.needs[0].gap > 0 ? 'What holds you back most' : 'What your body needs for it'), h('p', { class: 'small' }, off ? 'The bar shows what you measured last.' : `The mark shows ${asLine(G1)} is needed. ${!st.known ? 'Test one at home and I can say what holds you back.' : st.needs[0]?.known && st.needs[0].gap > 0 ? 'What you measured comes first, the widest gap on top.' : 'What you measured is enough so far.'}`), ...needList(st, off)), !off && pelvic(G1),
    left.length > 0 && h('div', { class: 'card' }, h('h3', {}, 'Left out for now'), h('ul', {}, ...left.map(leftLine)), first && h('button', { class: 'link', onclick: () => A.go('space', first) }, 'Work on that issue first')),
    h('div', {}, h('h2', {}, 'The way there'), pathList(G1, off ? 99 : g.step || 0)), ...facts(G1, g).filter((_, i) => !(i === 0 && l.length && left.length))];
}
// Sessions per week and every ability that was measured.
function progress(g) {
  fresh(g); if (waits(g)) return waiting(g); const G1 = of(g), ss = A.rec.sessions.filter(s => s.cid === g.id), wk = [...Array(8).keys()].map(k => ss.filter(s => { const a = ago(s.at.slice(0, 10)); return a >= (7 - k) * 7 && a < (8 - k) * 7; }).length), top = Math.max(3, ...wk), st = stand(g), caps = G1.needs.map(n => n[0]).filter(c => marksOf(c).length && st.needs.some(x => x.cap === c));
  const line = c => { const l = marksOf(c), a = l[0], z = l.at(-1), d = z.v - a.v, better = G.caps[c].low ? d < 0 : d > 0; return h('div', { class: 'card' }, h('h3', {}, G.caps[c].n), h('p', { class: 'lead' }, cap(numS(z))), l.length > 1 && spark(l, c), h('p', { class: 'small' }, l.length > 1 ? `${num(a.v, c)} on ${nice(a.at)}. ${d === 0 ? 'No change yet.' : `${better ? 'Better' : 'Less'} by ${diff(d, c)}.`}` : `Measured ${nice(z.at)}. Test it again in about 4 to 6 weeks.`), h('div', { class: 'acts' }, h('button', { class: 'link', 'aria-label': `Test again: ${G.caps[c].n}`, onclick: () => test(c) }, 'Test again'), h('button', { class: 'link', 'aria-label': `Remove the last result: ${G.caps[c].n}`, onclick: () => { if (window.SIDES) window.SIDES.cut(z); else { A.cutId(z, 'marks'); A.rec.marks = A.rec.marks.filter(m => m !== z); A.save(); } A.paint(); toast('Removed'); } }, 'Remove the last one'))); };
  return [h('div', {}, h('h1', {}, 'How it is going'), h('p', { class: 'small' }, g.st === 'done' ? `Reached ${nice(g.doneAt || g.at)}. Started ${nice(g.at)}.` : `${readySay(st)}. Started ${nice(g.at)}.`), g.st !== 'done' && meter(st, g)),
    h('div', {}, h('h2', {}, 'Sessions'), ss.length ? h('div', { class: 'weeks1', style: SPACES.hue(g), role: 'img', 'aria-label': `Sessions in the last 8 weeks, oldest first: ${wk.join(', ')}` }, ...wk.map((n, i) => h('div', {}, h('span', { class: 'small' }, n ? String(n) : ''), h('i', { style: `height:${Math.max(3, n / top * 64)}px`, class: n ? '' : 'no' }), h('span', { class: 'small' }, i === 7 ? 'now' : i === 0 ? '7 wk' : '\u00a0')))) : null, h('p', { class: 'small' }, ss.length ? `${plural(ss.length, 'session')} so far.` : 'No session yet.')),
    h('div', {}, h('h2', {}, 'What you measured'), !caps.length && h('p', {}, 'Nothing yet. One test takes a few minutes, and it makes the plan fit you.')), ...caps.map(line), st.needs.some(n => !marksOf(n.cap).length) && h('div', {}, h('h3', {}, 'Not measured yet'), ...st.needs.filter(x => !marksOf(x.cap).length).map(x => needRow(x, 1))),
    h('div', {}, h('button', { class: 'link', onclick: e => MORE.sure(e.currentTarget.parentNode, `Delete “${title(g)}”? ${delSay}`, 'Delete it', () => { A.dropGoal(g); A.go('goals'); toast(`Deleted: ${title(g)}`); }) }, 'Delete this goal'))];
}
function spark(l, c) { const S = 'http://www.w3.org/2000/svg', W1 = 280, H = 64, v = l.map(x => x.v), lo = Math.min(...v), hi = Math.max(...v), y = q => hi === lo ? H / 2 : H - 8 - (q - lo) / (hi - lo) * (H - 16), t0 = l[0].t || 0, t1 = l.at(-1).t || 1, x = m => 8 + (t1 > t0 ? (m.t - t0) / (t1 - t0) : 0) * (W1 - 16), s = document.createElementNS(S, 'svg'), el = (n, a, t) => { const e = document.createElementNS(S, n); for (const k in a) e.setAttribute(k, a[k]); if (t) { const q = document.createElementNS(S, 'title'); q.textContent = t; e.append(q); } s.append(e); }; s.setAttribute('viewBox', `0 0 ${W1} ${H}`); s.setAttribute('class', 'spark'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', l.map(m => `${nice(m.at)}: ${num(m.v, c)}`).join(', ')); el('polyline', { points: l.map(m => `${x(m)},${y(m.v)}`).join(' ') }); for (const m of l) el('circle', { cx: x(m), cy: y(m.v), r: 5 }, `${nice(m.at)}: ${num(m.v, c)}`); return s; }
let tab = 'over'; function space() { const g = byId(A.roomOf()); if (!g) return A.go('goals'); clear(); hues(); learn(); tab = SPACES.tab; SPACES.put('space', tab === 'prog' ? progress(g) : overview(g)); }
// The plan of a goal. Before it is taken it is shown as a proposal, made fresh each time.
function drawPlan(root) {
  const g = byId(A.roomOf()); if (!g) return A.go('goals'); clear(); learn(); fresh(g); const r = A.rec.routines[g.id], stop = A.blocked(), MU = A.moves, put = (...k) => root.replaceChildren(h('div', { class: 'pad' }, ...k.flat().filter(Boolean)));
  const list = r => parted(g, r, l => list1({ items: l })), list1 = r => h('div', { class: 'list' }, ...SPACES.least(r).items.map(x => h('button', { class: 'item', onclick: () => A.showMove(x) }, MU.pic(x.id, { side: MU.sideOf(x) }), h('div', {}, h('h3', {}, MOVES[x.id].name), h('p', { class: 'small' }, A.dose(x)), x.way && h('p', { class: 'small way' }, `${x.way}.`), h('p', { class: 'small' }, x.note || x.why?.[0] || ''), x.less && h('p', { class: 'small' }, SPACES.lessSay(x)), needOf(x.id) && h('p', { class: 'small needs' }, `You need: ${needOf(x.id)}.`)))));
  const leftOut = r => r.gone?.length > 0 && h('details', { class: 'more', open: r.gone.some(q => q.kit) || null }, h('summary', {}, `Left out for now (${r.gone.length})`), h('ul', {}, ...r.gone.map(leftLine)));
  const warm = h('p', { class: 'small' }, 'Warm up first: five easy minutes of walking or cycling, then one light round of the first exercise.');
  if (!stop && waits(g)) return put(...waiting(g)); const care = [surgeon(of(g)), young(), of(g).path?.[g.step || 0]?.say && h('p', {}, of(g).path[g.step || 0].say)], pel = pelvic(of(g));
  if (!r) { if (stop) return put(h('h1', {}, 'No plan yet'), h('p', {}, 'It waits until the warning is checked.'), h('button', { class: 'go', onclick: SPACES.warn }, 'See the warning')); if (!known()) return put(h('h1', {}, 'No plan yet'), h('p', {}, `${thingsSay()} first, so the amounts fit.`), h('button', { class: 'go', onclick: () => setup(g) }, 'Answer them')); if (A.rec.hold || needYes()) return put(h('h1', {}, 'No plan yet'), h('p', {}, A.rec.hold ? 'You were told to wait with exercise, so I make no plan yet.' : needYes().say), h('button', { class: 'go', onclick: () => A.notYet() }, !A.rec.hold && window.HEALTH?.is(needYes().k) ? 'Answer it' : 'They say I can start'));
    const p = build(g), st = stand(g); if (!p.items.length) return put(h('h1', {}, 'Nothing fits today'), h('p', {}, p.gone[0]?.say || 'I have no exercise for this with what you have at home.'), ...care, pel, leftOut(p), h('button', { class: 'go', onclick: () => A.go('coach', g.id) }, 'Ask what I can do today'), h('button', { class: 'go alt', onclick: () => setup(g) }, 'Change my equipment'));
    return put(h('div', {}, h('h1', {}, 'A plan for this goal'), h('p', { class: 'small' }, `${of(g).path?.[g.step || 0]?.n ? `Part ${(g.step || 0) + 1}: ${of(g).path[g.step || 0].n}. ` : ''}${p.days}, about ${SPACES.minutes(p)} minutes.${st.known ? '' : ' Nothing is measured yet, so it starts easy.'}`)), p.keep && h('p', {}, p.keep), A.healthLine(), aimCard(g, p), runAsk(g, p), ...care, h('button', { class: 'go', onclick: () => { A.rec.routines[g.id] = { ...p, id: g.kept?.id || A.nid('r'), at: g.kept?.at || day() }; delete g.kept; delete g.none; A.save(); A.paint(); toast('This is your plan now'); } }, 'Make this my plan'), warm, list(p), pel, leftOut(p), h('button', { class: 'link', onclick: () => setup(g) }, 'I have other equipment'), h('p', { class: 'small' }, NOTE)); }
  const t = SPACES.when(r), legs = A.legsNow(), wk = g.st === 'on' ? null : weekly(g), more = !wk && !legs && again(r), quiet = !wk && !legs && ['done', 'rest', 'wait'].includes(t.k), u = legs || wk ? [] : nextUp(r), p = !legs && !wk && partDue(g), had = t.k === 'done' ? new Map() : SPACES.doneFor(r), wait1 = !legs && !wk && partWaits(g), can = !legs && !wk && !A.partOf(r) ? canNow(g) : null;
  put(h('div', {}, h('h1', { class: 'sr' }, `Plan: ${title(g)}`), h('p', { class: 'small' }, `${of(g).path?.[r.step || 0]?.n ? `Part ${(r.step || 0) + 1}: ${of(g).path[r.step || 0].n}. ` : ''}${wk ? 'Once a week, to keep it' : SPACES.daysSay(r)}. ${SPACES.count(r)}`)), !wk && care, SPACES.morningCard(g.id), r.note && h('p', {}, r.note), !wk && aimCard(g, r, 1), !wk && !legs && runAsk(g, r),
    legs && h('div', { class: 'card' }, h('h3', {}, legs.k === 'change' ? 'It needs a change' : 'Paused'), h('p', {}, `${SPACES.pausedBy(legs)} ${legs.k === 'change' ? 'I can make it fit today.' : 'This plan waits until then.'}`)), ...A.orders(legs?.k !== 'hold'),
    wk && !legs ? h('div', { class: 'card next' }, h('p', {}, `You reached this goal. ${wk.say}`), h('button', { class: wk.due ? 'go' : 'go alt', onclick: () => A.startRoutine() }, wk.due ? wk.b : 'Do it anyway')) : quiet ? h('div', { class: more ? 'card next' : 'card day1' }, h('p', {}, more ? `Done ${more} of about ${r.per} for today. ${AGAIN}` : t.say), h('button', { class: more ? 'go' : 'go alt', onclick: () => A.startRoutine() }, more ? 'Start the next round' : t.k === 'wait' ? 'Do it today anyway' : 'Do it anyway')) : h('button', { class: 'go' + (legs ? ' alt' : ''), onclick: () => A.startRoutine() }, legs ? { warn: 'See the warning', card: 'Answer it', red: 'Answer it', safe: 'Answer them', hold: 'They say I can start', yes: window.HEALTH?.is(legs.of) ? 'Answer it' : 'They say it is fine', change: 'Make it fit today' }[legs.k] || 'See what comes first' : A.partOf(r) ? `Carry on, ${A.partOf(r).res.length} of ${r.items.length} done` : 'Start'),
    p && h('div', { class: 'row' }, h('p', {}, `You did ${p.s} sessions of “${p.from.n}”. The next part is “${p.to.n}”.`), h('button', { class: 'link', onclick: () => nextPart(g) }, 'Go on to it')), wait1 && h('div', { class: 'row' }, h('p', {}, wait1.say), h('button', { class: 'link', onclick: () => nextPart(g) }, 'Go on without it')), can && h('div', { class: 'card' }, h('p', {}, can.say), h('div', { class: 'two' }, h('button', { class: 'go', onclick: can.go }, can.b), h('button', { class: 'go alt', onclick: can.or[1] }, 'Not yet'))), ...u.map(x => h('div', { class: 'card' }, h('p', {}, upSay(x)), h('div', { class: 'two' }, h('button', { class: 'go', onclick: () => stepUp(g, x) }, x.to ? 'Take it' : 'Go heavier'), h('button', { class: 'go alt', onclick: () => leave(g, x) }, 'Not yet')))),
    h('p', { class: 'small' }, A.STOPNOW), warm, list({ cid: r.cid, items: r.items.map(x => had.get(x.id) && !had.get(x.id).left ? { ...x, note: `${SPACES.withIt(had.get(x.id))}.` } : x) }), r.keep && h('p', {}, r.keep), g.st === 'on' && pel, leftOut(r), h('button', { class: 'go alt', onclick: () => { A.go('coach', g.id); A.fillBox('I want to change my plan: '); } }, 'Ask to change it'), h('button', { class: 'link', onclick: () => { const n = renew(g); A.paint(); toast(n?.news && n.news === n.note ? 'Worked out again with what is true today' : 'I checked it. It still fits'); } }, 'Work it out again'), h('p', { class: 'small' }, NOTE));
}
// The list in two halves when the part is about some of it: the main thing, then the helpers. An item of a plan from before knows nothing about that, so it is read from the path.
function parted(g, r, list) { const J = jobOf(g), a = r.items.filter(x => J.ids.includes(x.id)), b = r.items.filter(x => !J.ids.includes(x.id)); return g.st !== 'on' || J.all && !b.length ? list(r.items) : !b.length ? h('div', {}, h('h2', {}, 'The main thing'), list(a)) : [a.length > 0 && h('div', {}, h('h2', {}, 'The main thing'), list(a)), h('div', {}, h('h2', {}, 'Helpers'), h('p', { class: 'small' }, a.length ? 'They make you ready for the main thing.' : 'They make you strong for the main thing above.'), list(b))]; }
// One line under "Left out for now": what, why, and a button where they can change it.
function leftLine(q) { const c = q.k === 'later' ? Object.entries(T[q.id]?.caps || {}).sort((a, b) => b[1] - a[1]).map(x => x[0]).find(c => G.caps[c]?.test && G.caps[c].test.home !== false && !testNo(c)) : null; return h('li', {}, h('b', {}, `${MOVES[q.id].name}. `), q.say, q.when ? ` Back ${q.when}.` : '', q.kit && h('button', { class: 'link', 'aria-label': `I have ${tools(q.kit, q.id)}`, onclick: () => tick(q.kit) }, q.kit.length > 1 ? 'I have these' : 'I have that'), c && h('button', { class: 'link', 'aria-label': `Test it: ${G.caps[c].n}`, onclick: () => test(c) }, 'Do the test')); }
const WITHBAG = { hip_hinge: 'a full bag or another weight, once the move is clean', farmer_carry: 'two full bags, or a weight for each hand', suitcase_carry: 'one full bag or another weight' }, LIKEBENCH = ['one_arm_row', 'rear_foot_split_squat', 'copenhagen'], needOf = id => { const l = (T[id]?.kit || []).filter(k => k !== 'none' && !['wall', 'mat', 'towel'].includes(k)); if (WITHBAG[id]) return WITHBAG[id]; return l.length ? W.and(l.map(k => ({ band: 'an elastic band', dumbbell: 'a pair of dumbbells or full bottles', kettlebell: tools([k], id), barbell: 'a barbell', bench: 'a bench', bar: 'a bar to hang from', box: 'a sturdy step or box', rope: 'a skipping rope', chair: LIKEBENCH.includes(id) ? 'a bench, a sturdy chair or the sofa' : 'a sturdy chair', stick: 'a stick or broom', ball: 'a small firm ball', roller: 'a foam roller' }[k] || k))) : ''; };

// ---------- the chat ----------
// What the AI is told in the chat of a goal.
function told(g) {
  if (waits(g)) return { you_are_in: 'the chat of a goal that waits', state: 'paused by the app', why: waitSay(), rule: 'Do not talk about losing weight, calories, body fat or food amounts with this person. Do not name a target weight. Be kind, and offer another goal or real help.' }; const G1 = of(g), st = stand(g), r = A.rec.routines[g.id], x = step(g), l = issues(); return { you_are_in: `the chat of one goal: ${G1.n} (${g.id})`, reached_when: G1.sign, for_whom: G1.for, usual_time: weeksSay(G1), how_often: G1.dose, ...(teen() ? { rule: 'Under 18: light work only, no maximum tests, no numbers of adults, and a parent, coach or physio should be in on it.' } : {}), since: g.at, state: g.st === 'done' ? 'reached' : 'working on it', needs: st.needs.map(n => ({ id: n.cap, unit: unit(n.cap), what: G.caps[n.cap].n, ...(n.line ? { needed_number: needSay(n), ...(n.is ? { this_is_the_finish_line: true } : {}) } : { needed: LV[n.need], ...(n.to != null ? { needed_number: needSay(n) } : {}) }), has: n.v == null ? 'not measured' : `${num(n.v, n.cap)}, ${n.at}${n.known ? n.gap ? '' : ', enough' : ''}`, test: G.caps[n.cap].test?.n })), main_thing_now: r && heldBack(g, r, jobOf(g)).length ? `waits: ${W.and(heldBack(g, r, jobOf(g)).map(x => x.n))} must stay out for now` : `${aimText(G1, g.step || 0)}${r && beside(g, heldBack(g, r, jobOf(g))) ? '. ' + beside(g, heldBack(g, r, jobOf(g))) : ''}`, main_thing_how_often: beat(jobOf(g)) || 'with every session', ...(aimNow(g).own ? { main_thing_today: `done ${aimNow(g).n} of ${aimNow(g).per}` } : {}), ...(G1.gap ? { what_this_plan_does_not_cover: G1.gap } : {}), path: (G1.path || []).map((p, i) => `${i === (g.step || 0) ? 'NOW: ' : ''}${p.n}: ${p.aim}`), plan: r ? { how_often: SPACES.daysSay(r), exercises: SPACES.least(r).items.map(i => ({ id: i.id, name: MOVES[i.id].name, amount: A.dose(i) })), left_out: r.gone } : 'no plan yet', next: x.say, can_stir_up: (G1.stirs || []).map(s => stirName(s[0])), slips: G1.mistakes, sore_now: l.map(o => o.name), equipment: kit() };
}
// Goals that fit words somebody typed, for the AI to choose from. It never makes one up.
const maybe = t => find(t).slice(0, 8).map(g => ({ id: g.id, n: g.n }));
const card = m => { if (m.who === 'mark') return m.ask ? askCard(m) : m.two ? drawTwo(m) : markCard(m); const G1 = G.goals[m.goal]; if (!G1 || !offered(G1)) return []; const mine = has(G1.id); return [h('div', { class: 'card' }, h('p', { class: 'small' }, 'This could be a goal of its own'), h('h3', {}, G1.n), h('p', { class: 'small' }, `You are there when: ${low(G1.sign)}. Usually ${weeksSay(G1)}.`), mine ? h('button', { class: 'link', onclick: () => A.go('space', mine.id) }, 'Open it') : h('div', { class: 'two' }, h('button', { class: 'go', onclick: () => add(G1) }, 'Make it a goal'), h('button', { class: 'go alt', onclick: () => about(G1) }, 'Tell me more')))]; };
// ---------- both sides in one message ----------
// They typed the two numbers of a test. Fixed rules read them (SIDES.hear), and they are saved only when they tap, like one number. Which test it was is never guessed: it is the one they named, the only one of those that belongs here, or the one that was open or named here last. Otherwise the card asks.
const issueHere = () => live().find(c => c.id === A.roomOf()) || null;
const testsHere = () => { const X = window.SIDES, g = byId(A.roomOf()), c = issueHere(), l = o => X.of(o, { all: true }).map(x => x.cap); return [...new Set(g ? of(g).needs.map(n => n[0]) : c ? l(c) : live().flatMap(l))].filter(X.sided); };
const namedLast = () => { const X = window.SIDES, r = A.roomOf(), m = (A.rooms().find(([k]) => k === r)?.[1] || []).findLast(m => ['bot', 'app'].includes(m.who) && m.text), t = low(m?.text || '').toLowerCase(), l = Object.keys(X.TESTS).filter(k => t.includes(X.name(k).toLowerCase()) || t.includes(G.caps[k].test.n.toLowerCase())), full = l.filter(k => !l.some(o => o !== k && X.name(o).toLowerCase().includes(X.name(k).toLowerCase()))); return full.length === 1 ? full[0] : null; };
function twoIn(text) {
  const X = window.SIDES, p = X?.hear(text); if (!p) return null; const can = c => X.canBe(p, c), here = testsHere().filter(can), l = p.caps.filter(can), own = l.filter(c => here.includes(c)); if (p.caps.length) return !l.length ? null : l.length === 1 ? { ...p, cap: l[0] } : own.length === 1 ? { ...p, cap: own[0] } : { ...p, pick: [...new Set([...own, ...l])].slice(0, 6) };
  if (!p.bare) return null; const last = [X.lastSeen(), namedLast()].find(c => c && can(c)); if (last) return { ...p, cap: last }; return !p.u && Math.max(p.l, p.r) <= 10 || !here.length ? null : { ...p, pick: here.slice(0, 6) }; // two small bare numbers may be about pain
}
const plain2 = m => `${m.lie ? 'lying on your ' : ''}left ${m.up ? 'leg up ' : ''}${String(m.l).replace('-', 'minus ')}, ${m.lie ? 'lying on your ' : ''}right ${m.up ? 'leg up ' : ''}${String(m.r).replace('-', 'minus ')}${m.u ? { pct: '%', times: ' times' }[m.u] || ' ' + m.u : ''}`, lr = m => window.SIDES.asSides(m, m.cap), line2 = m => m.cap ? window.SIDES.line({ cap: m.cap, ...lr(m) }) : `${plain2(m)}, for a test I have to ask about`;
function twoCard(p) { A.pushMsg({ who: 'mark', two: 1, ...(p.cap ? { cap: p.cap, v: window.SIDES.worse(p.cap, p.l, p.r) } : { pick: p.pick }), l: p.l, r: p.r, ...(p.lie ? { lie: 1 } : {}), ...(p.up ? { up: 1 } : {}), ...(p.u ? { u: p.u } : {}), kind: `both sides of a test, to save: ${line2(p)}` }); }
function drawTwo(m) {
  const X = window.SIDES, c = m.cap, o = issueHere(), then = () => { A.save(); A.paint(); }, no = t => h('button', { class: 'link', onclick: () => { m.done = 2; m.kind = `both sides of a test, not saved: ${line2(m)}`; then(); } }, t), box = (...x) => [h('div', { class: 'card' }, ...x)]; if (c && !X.sided(c)) return [];
  if (m.done === 3) return box(h('p', { class: 'small' }, c ? X.name(c) : 'Both sides of a test'), h('p', { class: 'small' }, 'You deleted this result.'));
  if (!c) return box(h('p', { class: 'small' }, 'Which test was that?'), h('h3', {}, cap(plain2(m))), ...(m.done ? [h('p', { class: 'small' }, 'Not saved.')] : [h('div', { class: 'list' }, ...(m.pick || []).filter(X.sided).map(k => h('button', { class: 'go alt left', onclick: () => { m.cap = k; m.v = X.worse(k, m.l, m.r); m.kind = `both sides of a test, to save: ${line2(m)}`; then(); } }, X.name(k)))), no('None of these')]));
  const S = lr(m), g = X.gap(c, S.l, S.r), full = X.inFull(c, S.l, S.r), more = [...new Set([...X.hear(plain2(m))?.caps || [], ...testsHere()])].filter(k => k !== c && X.canBe(m, k)).slice(0, 6);
  return box(h('p', { class: 'small' }, X.name(c)), h('h3', {}, cap(line2(m).slice(X.name(c).length + 2))), ...(m.done === 1 ? [h('p', { class: 'small' }, `Saved as your result. ${g?.say || ''}`), h('p', { class: 'small' }, X.COMMON)] : m.done ? [h('p', { class: 'small' }, 'Not saved.')] : [full && h('p', {}, full), h('p', { class: 'small' }, `Measured the way the test says? ${testOf(c).n}.`), h('div', { class: 'two' }, h('button', { class: 'go', onclick: () => { const old = (A.rec.marks || []).filter(x => x.cap === c && X.both(x)).sort((a, b) => (a.t || 0) - (b.t || 0)).at(-1); m.done = 1; m.kind = `both sides of a test, saved: ${line2(m)}`; const k = keep(c, m.v, S.l, S.r); m.mark = k.id; then(); if (o) X.result(c, o, k, old); } }, 'Save it'), h('button', { class: 'go alt', onclick: () => o ? X.open(c, o) : test(c) }, 'Show me the test')), more.length > 0 && h('button', { class: 'link', onclick: () => { delete m.cap; delete m.v; m.pick = more; m.kind = `both sides of a test, to save: ${line2(m)}`; then(); } }, 'It was another test'), no('Don’t save it')]));
}
// A number they typed in the chat. It is saved only when they tap, and only when it stands in their own words and belongs to this goal.
function heard(x, say) {
  const g = byId(A.roomOf()), v = +x?.v, c = x?.cap; if (twoIn(say)) return; if (!g || !Number.isFinite(v) || !of(g).needs.some(n => n[0] === c) || !G.caps[c]?.test || about1(c) && touchy()) return; const words = String(say).toLowerCase().replace(/,(?=\d)/g, '.'), W1 = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const said = [...words.matchAll(/\d+(?:\.\d+)?/g)].map(q => +q[0]), inWords = W1.findIndex(w => new RegExp(`\\b${w}\\b`).test(words)), mins = /\bmin/.test(words) && unit(c) === 'seconds'; if (!(said.includes(v) || inWords >= 0 && inWords === v || mins && said.some(n => n * 60 === v))) return;
  // “I can do 3 pull-ups” is a count, not 3% of the body weight.
  if (c === 's.pull' && v <= 40 && /\b(pull|chin)[ -]?ups?\b/.test(words) && !/%|percent|\bband|assist|machine|pull[ -]?down|\bkg\b|\blbs?\b/.test(words)) { const n = window.GOALPLAN.PULLS(v); return void A.pushMsg({ who: 'mark', cap: c, v: n, pulls: Math.floor(v), kind: `a number to save: ${Math.floor(v)} pull-ups, which counts as ${num(n, c)}` }); }
  A.pushMsg({ who: 'mark', cap: c, v, kind: `a number to save: ${G.caps[c].n} ${num(v, c)}` });
}
const markCard = m => { const C = G.caps[m.cap]; if (!C) return []; return [h('div', { class: 'card' }, h('p', { class: 'small' }, C.n), h('h3', {}, m.pulls ? `${m.pulls} ${m.pulls === 1 ? 'pull-up' : 'pull-ups'}, which counts as ${num(m.v, m.cap)}` : num(m.v, m.cap)), h('p', { class: 'small' }, `Counted the way the test says? ${m.pulls != null ? BAR.n : testOf(m.cap).n}.`), m.done ? h('p', { class: 'small' }, m.done === 1 ? 'Saved as your result.' : 'Not saved.') : h('div', { class: 'two' }, h('button', { class: 'go', onclick: () => { m.done = 1; keep(m.cap, m.v); A.paint(); } }, 'Save it'), h('button', { class: 'go alt', onclick: () => test(m.cap) }, 'Show me the test')), !m.done && h('button', { class: 'link', onclick: () => { m.done = 2; A.save(); A.paint(); } }, 'Don’t save it'))]; };
// One result. Every plan that is running is worked out again with it.
// One side today and the other one within two weeks is one result: the second side goes into the first one, with the day of the first one next to it. Otherwise they could never be compared.
function keep(c, v, l, r) {
  const l0 = A.rec.marks ||= [], miss = l == null && r != null ? 'l' : r == null && l != null ? 'r' : null, one = miss && l0.filter(x => x.cap === c && (x.l != null || x.r != null)).sort((a, b) => (a.t || 0) - (b.t || 0)).at(-1), pair = one && half(one) && one[miss] != null && M.ago(one.at) <= 14; let m;
  if (pair) { m = one; m.first = { s: miss === 'l' ? 'left' : 'right', at: one.at }; if (l != null) m.l = l; if (r != null) m.r = r; Object.assign(m, { v: window.SIDES.worse(c, m.l, m.r), at: day(), t: Date.now() }); if (m.first.at === m.at) delete m.first; }
  else l0.push(m = { id: A.nid('mk'), cap: c, v, at: day(), t: Date.now(), ...(l != null ? { l } : {}), ...(r != null ? { r } : {}) });
  if (!half(m)) for (const g of on()) if (A.rec.routines[g.id] && of(g).needs.some(n => n[0] === c)) renew(g, 'With your new result'); A.save(); return m;
}
const numS = m => m.l != null && m.r != null && window.SIDES ? window.SIDES.line(m).split(': ').slice(1).join(': ') : num(m.v, m.cap);
// Wishes about the plan from the chat: what to leave out, what to bring back, how many at most, no equipment.
function asked(q) {
  const p = A.rec.prefs ||= {}, ids = l => [].concat(l || []).filter(id => typeof id === 'string' && MOVES[id]); const out = new Set(p.avoid || []); for (const id of ids(q.avoid)) out.add(id); for (const id of ids(q.allow)) out.delete(id); p.avoid = [...out]; if (q.no_equipment === true) { p.noKit = true; p.kit = []; } else if (q.no_equipment === false) p.noKit = false; const n = +q.max_moves; if (n >= 1 && n <= 8) p.goalMax = Math.round(n);
}
// For the page about the person: every goal they work on, in its own row.
const rows = () => on().map(g => h('div', { class: 'row' }, h('div', { style: SPACES.hue(g) }, h('h3', {}, SPACES.dot(g), ' ', title(g)), h('p', { class: 'small' }, `Goal, since ${nice(g.at)}`)), h('button', { class: 'link', 'aria-label': `Open: ${title(g)}`, onclick: () => A.go('space', g.id) }, 'Open')));
// Goals for a place on the body: the ones that are mostly about it come first.
const nearest = s => s.size ? G.at(s).filter(offered).map(g => ({ g, n: (g.scope || []).filter(x => s.has(x)).length })).map(x => ({ ...x, v: x.n / (x.g.scope.length + 2) })).sort((a, b) => b.v - a.v).slice(0, 14).map(x => x.g) : [];
const forMuscle = m => nearest(new Set((window.BOOK3D?.[m?.id]?.p || []).map(n => slugs[n.replace(/\.[lr]$/, '')]).filter(Boolean)));
const slugs = Object.fromEntries(Object.entries(PARTS).map(([k, v]) => [v, k]));
function forZone(zone) { const s = new Set((window.BOOK || []).filter(m => (m.zones || []).some(z => z === zone || z.split(':')[0] === zone)).flatMap(m => (window.BOOK3D?.[m.id]?.p || []).map(n => slugs[n])).filter(Boolean)); return nearest(s); }
// What a goal has to name to be about a place: joints, tendons and organs in its list, or words in its name. in: the bigger place around it, which counts half.
const SPOT = Object.fromEntries(`head;;jnt:tmj jnt:temporomandibular sys:brain sys:nervous;\bhead\b(?! to toe)|\bjaw\b|\bmouth\b
temple;head;;\bjaw\b
forehead;head;;
jaw;head;jnt:tmj jnt:temporomandibular;\bjaw\b|\bmouth\b
neck;;jnt:cervical_spine jnt:cervical;\bneck\b|\bhead\b(?! to toe)
skullbase;neck;;
throat;neck;;
trapezius;neck;;shoulder tops|tension in neck
trap-upper;neck;;shoulder tops|tension in neck
collarbone;deltoid-anterior;;
chest;;jnt:thoracic;\bchest\b|breathing muscles
chest-upper;chest;;upper chest
chest-lower;chest;;
breastbone;chest;;breathing muscles|brace and breathe
ribs;chest;;\bribs\b|breathing muscles|brace and breathe
armpit;chest;jnt:glenohumeral;shoulder
deltoid;;jnt:glenohumeral jnt:scapulothoracic;shoulder|overhead|up my back|arm out
deltoid-anterior;deltoid;;front shoulders|shoulder
deltoid-lateral;deltoid;;rounder shoulders
deltoid-posterior;deltoid;;back of my shoulders
acjoint;deltoid;;
trap-middle;;jnt:thoracic jnt:thoracic_spine jnt:scapulothoracic;upper back|middle back|shoulder blade|desk
trap-lower;trap-middle;;
spinemid;trap-middle;;
back-infraspinatus;trap-middle;jnt:glenohumeral;shoulder turners|loose shoulder
back-teres-major;back-infraspinatus;;wider back
back-lats;;;wider back|pull-up
flank;back-lats;jnt:lumbar jnt:lumbar_spine;sides of the trunk|low back
biceps;;jnt:elbow;biceps|\barms?\b
triceps;;jnt:elbow;triceps|\barms?\b
elbow;;jnt:elbow;elbow|\barms?\b|tennis
elbowfront;elbow;;biceps
elbowtip;elbow;;triceps
elbowin;elbow;;golf|grip|climb
elbowout;elbow;;tennis|padel|grip
forearm;;jnt:wrist;forearm|grip|wrist
wrist;;jnt:wrist;wrist
wristthumb;wrist;jnt:thumb_base;thumb
wristlittle;wrist;;
hands;;jnt:fingers jnt:thumb_base;\bhands?\b(?! again|s$)|finger|thumb|grip|\bjars\b
thumb;hands;jnt:thumb_base;thumb
fingers;hands;jnt:fingers;finger
palm;hands;;
knuckles;hands;jnt:fingers;finger
abs;;;belly|waist|plank|L-sit|trunk
obliques;abs;;sides of the trunk
navel;abs;;
lowbelly;abs;;pelvic
lower-back;;jnt:lumbar jnt:lumbar_spine;low back|\bspine\b|\bback again|back pain|strong back|calm back|my back level|drive for hours
spinelow;lower-back;;
sacrum;lower-back;;
tailbone;lower-back;;sitting
gluteal-medius;;jnt:hip;\bhips?\b
gluteal-maximus;;jnt:hip;buttocks|hip thrust|\bhips?\b
sitbone;gluteal-maximus;;hamstring|sitting
adductors;;jnt:hip;inner thighs|legs wider|split
groin;adductors;;hips?\b
hipfront;;jnt:hip;front of my hips|\bhips?\b|lift my knees
pubic;groin;;pelvic|birth
pelvicfloor;;;pelvic|birth|having a baby|pregnan
quad-rectus-femoris;;;front thighs|wall sit|squat|lift my knees|heel to my buttock|flights
quad-vastus-lateralis;quad-rectus-femoris;;
quad-vastus-medialis;quad-rectus-femoris;jnt:knee;above my knee|knee steady
knees;;jnt:knee lig:acl ten:patellar;knee steady|new knee|kneecap|cruciate|above my knee|land softly
kneecap;knees;ten:patellar;kneecap
kneebelow;knees;ten:patellar;kneecap
kneeback;knees;;hamstring|straight knees
kneein;knees;lig:acl;
kneeout;knees;;
hamstring;;;back thighs|hamstring|nordic|straight knees|front split
hamstring-biceps-femoris;hamstring;;
hamstring-semitendinosus;hamstring;;
hamstring-semimembranosus;hamstring;;
tibialis;;;shins|stress fracture
shininner;tibialis;sys:bone;stress fracture
shinouter;tibialis;;ankles
calves;;ten:achilles;calves|heel raises|achilles
achilles;;ten:achilles;achilles|heel raises|calves
ankles;;jnt:ankle;ankle|over my toes|stay on my feet
ankleout;ankles;;ankle
anklein;ankles;;
anklefront;ankles;;over my toes
feet;;jnt:big_toe;\bfeet\b|\btoe up
heel;feet;ten:achilles;heel raises|happy feet
sole;feet;;happy feet
arch;feet;;strong feet|happy feet
ballfoot;feet;jnt:big_toe;
foottop;feet;jnt:ankle;
footside;feet;jnt:ankle;ankle
toes;feet;jnt:big_toe;\btoe up
bigtoe;toes;jnt:big_toe;\btoe up`.split('\n').map(l => { const [k, up, j, r] = l.split(';'); return [k, { up, j: new Set(j.split(' ').filter(Boolean)), r: r ? new RegExp(r, 'i') : null }]; }));
// The organ that lies under a place decides which of the whole-body goals stands first there.
const ORGAN = { 'org:heart': /^(chest|breastbone|ribs|armpit|collarbone|back-lats)/, 'sys:brain': /^(head|temple|forehead|jaw|skullbase|neck)/, 'org:liver': /^(abs|obliques|navel|lowbelly|flank)/ };
const partsOf = l => new Set(l.flatMap(m => (window.BOOK3D?.[m?.id]?.p || []).map(n => slugs[n.replace(/\.[lr]$/, '')])).filter(Boolean));
const spotOf = slug => SPOT[slug] || SPOT[slug.replace(/-.*/, '')], wide1 = g => ['heart', 'body'].includes(g.group) || g.scope.some(s => s === 'sys:whole') || !g.scope.some(s => /^(mus|jnt|ten|lig):/.test(s));
// Every goal for a tapped place. Goals that name the joint or the place come first, then those that share its muscles, goals for the whole body last. at: where those begin.
function forSpot(slug, view, m) {
  const base = spotOf(slug)?.up || slug, near = partsOf([m]), all = partsOf((window.BOOK || []).filter(x => (x.zones || []).some(z => z === slug + ':' + view || z === slug || z.split(':')[0] === base || z === base + ':' + view))), share = (g, s) => s.size ? g.scope.filter(x => s.has(x)).length / (g.scope.length + 2) : 0;
  const names = (g, k) => { const p = spotOf(k); if (!p) return 0; const j = g.scope.some(s => p.j.has(s)), n = !!p.r?.test(g.n); return (j ? 1 + 3 / (g.scope.length + 2) : 0) + (n ? 1.6 : 0) + (p.up ? names(g, p.up) / 2 : 0); };
  const l = G.list.filter(offered).map(g => { const n = names(g, slug), s = share(g, near) + share(g, all) / 2; return { g, n, w: !n && wide1(g), v: n + s }; }), spot = l.filter(x => !x.w && x.v > 0).sort((a, b) => b.v - a.v).map(x => x.g), organ = Object.keys(ORGAN).find(k => ORGAN[k].test(slug)), rank = g => (g.scope.includes(organ) ? 2 / (g.scope.length + 1) : 0) + (g.scope.some(s => s.startsWith('mus:')) ? 0 : .1);
  return Object.assign([...spot, ...l.filter(x => x.w).map(x => x.g).sort((a, b) => rank(b) - rank(a))], { at: spot.length });
}
window.GOALS.say = num; // the story writes results the same way
const out = { toward, aimRow, aimNow, aimText, ASKS, called, did, tick, canNow, partWaits, longWeek, runsAre, notYet, nextPart, delSay, easy, rows, fresh, weekly, stepUp, num, touchy, gate, testNo, waits, byId, on, all, of, title, yours, step, draw, space, drawPlan, pause, renew, adjust, touches, issues, build, told, maybe, card, forZone, pickGoal, about, add, test, setup, needOf, pic, clear, hues, find, stand, nextUp, partDue, has, itemFor, heard, twoIn, twoCard, asked, forMuscle, forSpot, offered: id => offered(G.goals[id]), sayNo, tryNo, isEasy, SOFT, doable, keep, young, srcList };
window.SIDES?.start(A, MORE, SPACES, out); return out;
};
