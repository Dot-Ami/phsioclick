// Dot Body: the whole body as one system, on the screen. What would help most at once, a map of the person's own system, one question at a time
// ("how does this affect that?"), and what depends on one muscle or nerve. It reads system.js through KB.system() and draws; it stores nothing.
window.SYSVIEW = (A, MORE) => {
const { h } = A, KB = window.KB, NS = 'http://www.w3.org/2000/svg', sv = (t, p, ...k) => { const e = document.createElementNS(NS, t); for (const a in p) e.setAttribute(a, p[a]); e.append(...k); return e; }, cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const NOTE = 'How strong and how sure are estimates. For learning, not medical advice.', note = () => h('p', { class: 'small synote' }, NOTE);

// ---------- words ----------
// Proof, as the short tag and as a whole sentence. Drawn: a solid line was shown in people, a dashed one was not, or only thinly.
const TAG = { strong: 'Well shown', moderate: 'Some good studies', weak: 'Weak proof', model: 'Computer body', expert: 'Expected', against: 'Does not hold up' };
const SAYEV = { strong: 'Shown again and again in people.', moderate: 'Shown in good studies, but few of them or with limits.', weak: 'Early or thin proof. It may turn out smaller, or not to be there.', model: 'Worked out by a computer body, not tested in people.', expert: 'What experts expect from how the body works. Not tested well.', against: 'Studied, and it does not hold.' };
const solid = ev => ev === 'strong' || ev === 'moderate', tag = ev => h('span', { class: 'tag' + (solid(ev) ? '' : ' lo') }, TAG[ev] || TAG.weak);
const PUSH = { large: 'big push', medium: 'medium push', small: 'small push', tiny: 'tiny push' }, HELPS = { large: 'helps a lot', medium: 'helps', small: 'helps a little', tiny: 'helps a tiny bit' }, HURTS = { large: 'works against it a lot', medium: 'works against it', small: 'works against it a little', tiny: 'works against it a tiny bit' };
const STEP = { large: 4, medium: 3, small: 2, tiny: 1 }, deg = s => S().degree(s), bar = (s, bad) => h('span', { class: 'sybar' + (bad ? ' bad' : ''), 'aria-hidden': 'true' }, ...[1, 2, 3, 4].map(i => h('i', { class: i <= STEP[deg(s)] ? 'on' : '' })));
const KIND = { issue: 'Problem on the list', muscle: 'Muscle', load: 'Muscle', cap: 'Something your body can do', life: 'Daily habit', way: 'Training or treatment', goal: 'Goal', nerve: 'Nerve', joint: 'Joint', fact: 'Something people ask about', out: 'Something you feel or notice' };
// What a lever is, in one plain sentence. Abilities bring their own sentence along.
const WHAT = { strong_slow: 'Weights or moves that feel hard by the last repeats, two or three days a week, a little heavier every week or two.', strong_light: 'Light weights or a band, 20 to 30 repeats, until the muscle is tired.', hold: 'Push against something that does not move, and hold it for 30 to 45 seconds.', eccentric: 'Go down slowly under a weight, for 3 to 5 seconds.', power: 'Jumps and quick moves, once slow strength work feels easy.', control: 'Standing on one leg, landing softly, moving slowly, until it is steady.', endur: 'Many easy repeats or long holds, so the muscle lasts longer.', stretch: 'Hold a stretch for 30 seconds or more, most days.', stretch_loaded: 'Strength work where the muscle is long, like the bottom of a squat.', mobil_self: 'Small, repeated moves at the stiff end of a joint.', press: 'Slow pressing or rolling for a minute or two. It eases for a while. It does not build anything.', nerve_glide: 'Slow, easy moves that let a nerve slide. It should never tingle more afterwards.', direction: 'The one direction that eases it, about ten times, a few times a day.', load_less: 'Keep moving, and cut back only what stirs it up.', load_plan: 'Cut back what stirs it up, then add a little every week.', rest_short: 'A few easy days, then move again.', brace: 'Support for a while, so you can keep moving.', night_splint: 'It holds the joint still while you sleep.', tape: 'Tape on the skin. It can ease the pain while you train.', insole: 'A soft or raised insert in your shoe.', heat: 'Warmth for 15 to 20 minutes. It eases, it does not mend.', cold: 'Something cold for 10 to 15 minutes. It eases, it does not mend.', walk: 'Most days, at a pace where you can still talk.', aerobic: 'Walking fast, cycling, swimming or running easily, two to five times a week.', interval: 'Short hard bursts with easy breaks in between, once or twice a week.', breathing: 'Five to ten minutes of slow breathing a day, or breathing against a small resistance.', relax: 'Something that calms you, most days.', setup: 'Set up the desk, bike, bed or tool so that the sore part works less.', teach: 'Know what is going on, and that sore does not mean harmed.', talk: 'Talks with someone trained in it, when pain has taken over a lot.', pelvicfloor: 'Short and long squeezes, most days.', vestibular: 'Head and eye moves that train the balance organ.', massage_hands: 'Hands-on work. It eases for a while.', mobil_hands: 'Someone trained moves the stiff joint for you.', manip: 'Someone trained gives the joint a quick push. It eases for a while.', traction: 'Something pulls gently, so the joint has more room for a while.',
  'life:sleep': 'Around 7 to 9 hours, at about the same time each night.', 'life:stress': 'Breaks, slow breathing, time outside, fewer things at once.', 'life:mood': 'Movement, daylight and people help most.', 'life:fear': 'Small steps that show you that moving is safe.', 'life:sitting': 'Stand up or shift about every half hour.', 'life:job': 'Stop and walk for a few minutes every hour or two.', 'life:load_jump': 'Add a little each week. No single run or session far bigger than your last ones.', 'life:energy': 'Enough food for what you do, with protein in every meal.', 'life:alcohol': 'None, or little, above all in the evening.', 'life:smoking': 'Any day without it helps.', 'life:warmup': 'Five to ten minutes of easy moves that get quicker.', 'life:hydration': 'Drink when you are thirsty. That is enough for most.', 'life:shoes': 'They fit, the heel is low, and they feel good from the first minute.' };
// Things that do much the same. Only the best of each kind is offered, so five levers are five different things.
const SORT = { strong_slow: 's', strong_light: 's', hold: 's', eccentric: 's', power: 's', stretch_loaded: 's', endur: 's', load_less: 'l', load_plan: 'l', rest_short: 'l', 'life:load_jump': 'l', walk: 'c', aerobic: 'c', interval: 'c', 'a.base': 'c', 'a.max': 'c', 'a.anaerobic': 'c', press: 'h', massage_hands: 'h', mobil_hands: 'h', manip: 'h', traction: 'h', breathing: 'q', relax: 'q', 'life:stress': 'q', stretch: 'r', mobil_self: 'r', brace: 'b', tape: 'b', insole: 'b', night_splint: 'b', heat: 't', cold: 't', teach: 'k', 'life:fear': 'k', talk: 'k', control: 'o', 'b.single': 'o', 'b.moving': 'o' }, sort = id => SORT[id] || id;
const OTHERS = new Set(['painkill', 'antiinf', 'shockwave', 'needle', 'protect', 'manip', 'traction']); // for a professional or a pharmacist to say, not for this page
const AIMED = new Set(['strong_slow', 'strong_light', 'hold', 'eccentric', 'power', 'stretch_loaded', 'endur']); // training that needs a place to aim at

// ---------- the person's own things ----------
const S = () => KB.sys, AREA = { shoulder: ['shoulder'], neck: ['neck', 'head'], upback: ['upperback'], back: ['lowback'], hip: ['hip'], thigh: ['thigh'], knee: ['knee'], shin: ['shin', 'ankle', 'foot'], arm: ['elbow', 'wrist'], chest: ['upperback'], belly: ['belly'] }, AGE = { u45: 'mid', mid: 'fifty', older: 'old' };
const ageOf = rec => { if (rec.prefs?.band) return rec.prefs.band; const a = rec.age ?? rec.complaints?.find(c => c.a?.age)?.a.age; return typeof a === 'number' ? window.ENGINE.ageOf(a) : AGE[a] || null; };
// What each open issue could be, with chances, and every open goal: [{ id, of, w, p, k }]. of: whose it is (the id of the issue or of the goal). w: its part, all parts of one issue make 1. p: the chance itself.
function targets(rec) {
  const E = KB.engine, K = window.KNOW, out = []; if (!E) return out;
  for (const c of rec.complaints || []) { if (c.status === 'gone') continue; let l = []; try { const o = A.wider.seen(c), in1 = new Set(AREA[c.region] || []); l = E.rank(o).filter(z => in1.has(z.c.area)); } catch (e) { console.error('system: targets', e); }
    const all = l.reduce((s, z) => s + z.p, 0) || 1; soon[c.id] = l.reduce((s, z) => s + (z.c.urgent >= 2 ? z.p : 0), 0) / all; const top = l.filter(z => !(z.c.urgent >= 2)).slice(0, 3), sum = top.reduce((s, z) => s + z.p, 0) || 1; for (const z of top) if (z.p / sum > .08) out.push({ id: z.c.id, of: c.id, w: z.p / sum, p: z.p / all, k: 'issue' }); }
  for (const g of rec.goals || []) { const id = g.goal || g.id; if ((!g.st || g.st === 'on') && KB.goals.goals[id] && !out.some(t => t.id === id)) out.push({ id, of: id, w: 1, p: 1, k: 'goal' }); }
  return out;
}
const soon = {}; // how much of what fits an issue should be looked at by someone within days
let own = [], age = null, kept = {}, key = '';
// Everything about this person that the page needs. Worked out again only when an answer, an issue or a goal has changed.
function mine() {
  const rec = A.rec, T = targets(rec), k = JSON.stringify([T, rec.age]); if (k !== key) { key = k; kept = {}; } age = ageOf(rec); own = [];
  for (const c of rec.complaints || []) if (c.status !== 'gone') own.push({ id: 'me:' + c.id, of: c.id, k: 'issue', c, n: A.spaces.short(c), t: T.filter(t => t.of === c.id) });
  for (const t of T) if (t.k === 'goal') own.push({ id: t.id, of: t.of, k: 'goal', n: S().get(t.id).n, t: [t] }); return T;
}
const ownOf = id => own.find(o => o.id === id || o.of === id), have = () => new Set(own.flatMap(o => o.k === 'issue' ? o.t.map(t => t.id) : [])), whose = id => own.filter(o => o.k === 'issue' ? o.t.some(t => t.id === id) : o.id === id);
const mark = o => o?.k === 'issue' ? h('i', { class: 'hue', style: A.spaces.hue(o.c), 'aria-hidden': 'true' }) : o?.k === 'goal' ? h('i', { class: 'sygoal', 'aria-hidden': 'true' }) : null;
const yours = o => o.k === 'issue' ? A.spaces.yours(o.c) : `“${o.n}”`;

// ---------- the graph, with the person's issues in it as one thing each ----------
const isMe = id => String(id).startsWith('me:'), base = id => String(id).startsWith('o:') ? 'm:' + id.slice(2) : id, kind = id => isMe(id) ? 'issue' : S().get(id)?.k, name = id => isMe(id) ? cap(yours(ownOf(id))) : cap(S().get(id)?.n || ''), good = id => isMe(id) ? -1 : S().get(id)?.good || 1;
const SURE = { strong: 1, moderate: .85, weak: .5, model: .5, expert: .4 };
// Lines to and from one thing. An issue counts as its likely problems, each by its chance. A muscle is one thing here: how strong it is and how much load it gets.
function lines(id, end) {
  const at = end === 'in' ? 'a' : 'b', get = i => end === 'in' ? S().in(i) : S().out(i), o = isMe(id) && ownOf(id);
  if (!o) return (String(id).startsWith('m:') ? [...get(id), ...get('o:' + id.slice(2))] : get(id)).filter(e => base(e.a) !== base(e.b) && !(kind(e.b) === 'muscle' && DULL.test(e.a) && end === 'in'));
  const m = new Map(); for (const t of o.t) for (const e of get(t.id)) { if (o.t.some(x => x.id === e[at])) continue; const r = m.get(e[at]) || m.set(e[at], { ...e, [end === 'in' ? 'b' : 'a']: id, sum: 0, top: 0 }).get(e[at]), v = e.s * t.w; r.sum += v * e.g; if (v > r.top) Object.assign(r, { top: v, ev: e.ev, say: e.say, src: e.src, both: e.both, from: e.from, via: t.id }); }
  return [...m.values()].map(r => ({ ...r, s: Math.abs(r.sum), g: Math.sign(r.sum) || 1 })).filter(r => r.s >= .04).sort((a, b) => b.s - a.s);
}
// "Weak side hip muscles weakens your side hip muscles" says nothing. And what is common, and what can happen at this age, stands before what is rare.
const DULL = /^(th|hp|kn|ft)_(\w+_)?weak$/, seen = id => { const c = kind(id) === 'issue' && !isMe(id) && KB.engine.by[id]; return c ? (.35 + .65 * Math.min(1, (c.freq || 0) / 25)) * (age && c.who?.[age] < .25 ? .3 : 1) : 1; };
const fine = e => e.ok ?? e.g * good(e.b) > 0; // does this line help?
// "it", said about the thing in the middle
const them = id => { const n = name(id); return ['muscle', 'load'].includes(kind(id)) && /\bmuscles\b/i.test(n) || kind(id) === 'joint' && /joints$/.test(n); };
function onIt(e) {
  const g = e.g > 0, it = them(e.b) ? 'them' : 'it'; if (isMe(e.b)) return g ? 'can make it worse' : 'helps it'; if (e.both && kind(e.a) === 'issue' && kind(e.b) === 'issue') return 'often comes together with it';
  switch (kind(e.b)) { case 'issue': return g ? 'makes it more likely' : kind(e.a) === 'way' ? 'helps against it' : 'makes it less likely'; case 'muscle': return g ? kind(e.a) === 'nerve' ? `switches ${it} on` : `builds ${it}` : `weakens ${it}`; case 'load': case 'joint': return g ? `puts more load on ${it}` : `takes load off ${it}`; case 'cap': return e.b === 'c.fat' ? g ? 'helps you lose weight' : 'makes it harder to lose weight' : g ? 'improves it' : 'holds it back'; case 'life': return g ? 'helps with it' : 'gets in its way'; case 'goal': return g ? 'brings it closer' : 'makes it harder'; case 'nerve': return g ? 'feeds it' : 'troubles it'; case 'out': return g ? 'turns it up' : 'turns it down'; default: return g ? 'makes it more likely' : 'makes it less likely'; }
}
// The same line, said from the thing that pushes
const itDoes = e => isMe(e.b) ? `${e.g > 0 ? 'can make' : 'helps'} ${yours(ownOf(e.b))}${e.g > 0 ? ' worse' : ''}` : S().doing(isMe(e.a) ? { ...e, a: e.via || ownOf(e.a).t[0]?.id } : e);
const state = (id, d = 1, first) => isMe(id) ? first ? yours(ownOf(id)) : `${d > 0 ? 'more' : 'less'} trouble with ${yours(ownOf(id))}` : S().state(id, d, first);
// The weakest step of a path decides how solid the whole of it is.
const weakest = path => path.reduce((a, e) => S().EV[e.ev] < S().EV[a] || S().EV[e.ev] === S().EV[a] && e.ev === 'model' ? e.ev : a, path[0].ev);
const sources = n => (n?.src || []).filter(x => x?.[1]).slice(0, 3), link = x => h('a', { href: x[1], target: '_blank', rel: 'noopener' }, x[0]), srcOf = e => e.src?.[1] ? [e.src] : [];
const srcLine = (l, t = 'Read more') => { const s = l.filter((x, i) => l.findIndex(y => y[1] === x[1]) === i); return s.length > 0 && h('p', { class: 'src' }, `${t}: `, ...s.flatMap((x, i) => [i ? ', ' : '', link(x)])); };

// ---------- the picture: a list of things, with a line from each one to what it pushes ----------
// Names need room on a phone, so the things stand under each other and the lines run beside them: on the left what helps, on the right what works against.
// Thicker is stronger. Solid was shown in people, dashed was not. An arrow ends a line that helps, a blunt end one that works against.
const THICK = { large: 6, medium: 4, small: 2.5, tiny: 1.5 };
function web(rows, edges, label) {
  const g = sv('svg', { class: 'syarcs', 'aria-hidden': 'true' }), els = new Map(), box = h('div', { class: 'syweb', role: 'group', 'aria-label': label }, g); let lit = null;
  for (const r of rows) { if (r.id != null) els.set(r.id, r.at || r.el); box.append(r.el); }
  const L = edges.filter(e => els.has(e.a) && els.has(e.b)), paths = [];
  const place = el => { let y = 0, n = el; while (n && n !== box) { y += n.offsetTop; n = n.offsetParent; } return { y: y + el.offsetHeight / 2, k: el.offsetHeight }; };
  const draw = () => {
    if (!box.isConnected || !box.clientWidth) return; const W = box.clientWidth, H = box.clientHeight, cs = getComputedStyle(box), ml = parseFloat(cs.paddingLeft), mr = parseFloat(cs.paddingRight), at = new Map([...els].map(([k, el]) => [k, place(el)])); g.setAttribute('viewBox', `0 0 ${W} ${H}`); g.setAttribute('width', W); g.setAttribute('height', H); g.replaceChildren(); paths.length = 0;
    for (const side of [1, 0]) {
      const l = L.filter(e => fine(e) === !!side), M = side ? ml : mr, X = side ? ml : W - mr, dir = side ? -1 : 1, far = Math.max(1, ...l.map(e => Math.abs(at.get(e.a).y - at.get(e.b).y))), ends = new Map();
      for (const e of l) for (const [me, you] of [[e.a, e.b], [e.b, e.a]]) (ends.get(me) || ends.set(me, []).get(me)).push({ e, d: at.get(you).y - at.get(me).y });
      const pos = new Map(); /* where lines meet, the ones that go further lie outside, so they do not cross */ for (const [k, x] of ends) { x.sort((p, q) => (p.d < 0) !== (q.d < 0) ? p.d - q.d : q.d - p.d); const room = Math.min(10, (at.get(k).k - 12) / x.length); x.forEach((z, i) => pos.set(k + '|' + (z.e.a === k ? 'a' : 'b') + L.indexOf(z.e), at.get(k).y + (i - (x.length - 1) / 2) * room)); }
      for (const e of [...l].sort((p, q) => q.s - p.s)) {
        const i = L.indexOf(e), y1 = pos.get(e.a + '|a' + i), y2 = pos.get(e.b + '|b' + i), w = THICK[deg(e.s)], tip = 5 + w * .9, dx = (12 + (M - 20) * Math.pow(Math.abs(at.get(e.a).y - at.get(e.b).y) / far, .75)) * 4 / 3, x2 = X + dir * (tip + 1), cls = `ar ${side ? 'good' : 'bad'}`;
        const p = sv('g', { class: cls }, sv('path', { class: 'l', d: `M${X + dir * 2} ${y1}C${X + dir * dx} ${y1} ${x2 + dir * (dx - tip)} ${y2} ${x2} ${y2}`, 'stroke-width': w, ...(solid(e.ev) ? {} : { 'stroke-dasharray': `${w + 3} ${w * .6 + 3}` }) }), side ? sv('path', { class: 'e', d: `M${X - 1} ${y2}l${-tip} ${-tip * .72}v${tip * 1.44}z` }) : sv('path', { class: 'e', d: `M${x2 - 2} ${y2 - tip * .8}h3.5v${tip * 1.6}h-3.5z` })); p.dataset.a = e.a; p.dataset.b = e.b; paths.push(p); g.append(p); }
    }
    show(lit);
  };
  const show = k => { lit = k; for (const p of paths) p.classList.toggle('off', k != null && p.dataset.a !== k && p.dataset.b !== k); };
  for (const [k, el] of els) { el.addEventListener('pointerenter', e => e.pointerType === 'mouse' && show(k)); el.addEventListener('pointerleave', () => show(null)); el.addEventListener('focus', () => el.matches(':focus-visible') && show(k)); el.addEventListener('blur', () => show(null)); }
  new ResizeObserver(draw).observe(box); return box;
}
const legend = (edges, l = 'helps', r = 'works against') => h('div', { class: 'sykey', role: 'note' }, h('span', {}, h('i', { class: 'k good', 'aria-hidden': 'true' }), `Left: ${l}`), h('span', {}, h('i', { class: 'k bad', 'aria-hidden': 'true' }), `Right: ${r}`), h('span', {}, h('i', { class: 'k thick', 'aria-hidden': 'true' }), 'Thicker: stronger'), edges.some(e => !solid(e.ev)) && h('span', {}, h('i', { class: 'k dash', 'aria-hidden': 'true' }), 'Dashed: not shown well in people'));

// ---------- the person's own map ----------
// Losing weight is nobody's business but their own: it is only spoken of when somebody has a goal that needs it, or asks.
const heavy = id => id === 'c.fat' && (A.goals?.touchy() || !own.some(o => o.k === 'goal' && S().in(o.id).some(e => e.a === 'c.fat')));
const LEFT = new Set(['life', 'way']), MID = new Set(['cap', 'muscle', 'load', 'nerve', 'joint']), usable = id => !OTHERS.has(id) && !window.SYSTEM.MEDICAL.has(id);
function build() {
  if (kept.map) return kept.map; const val = new Map(), hit = new Map(), add = (id, v, o) => { id = base(id); val.set(id, (val.get(id) || 0) + v); (hit.get(id) || hit.set(id, new Set()).get(id)).add(o); }, w = e => e.s * SURE[e.ev], O = own.slice(0, 8), ids = new Set(O.map(o => o.id));
  for (const o of O) { for (const e of lines(o.id, 'in')) if (heavy(e.a)) continue; else if (MID.has(kind(e.a)) || LEFT.has(kind(e.a)) && usable(e.a)) add(e.a, w(e), o.id); for (const e of lines(o.id, 'out')) if (MID.has(kind(e.b))) add(e.b, w(e) * .8, o.id); }
  const rank = k => [...val].filter(([id]) => k.has(kind(id))).map(([id, v]) => [id, v * (1 + .35 * (hit.get(id).size - 1))]).sort((a, b) => b[1] - a[1]);
  // The muscles behind the abilities that matter most here
  for (const [id, v] of rank(new Set(['cap'])).slice(0, 5)) for (const e of S().in(id)) if (kind(e.a) === 'muscle') add(e.a, v * e.s * .5, id);
  const most = 18 - O.length, nMid = Math.min(8, Math.ceil(most * .55)), mid = []; for (const [id] of rank(MID)) { if (mid.length >= nMid) break; if (kind(id) === 'cap' && mid.filter(x => kind(x) === 'cap').length >= Math.ceil(nMid * .6)) continue; mid.push(id); }
  for (const m of mid) for (const e of lines(m, 'in')) if (LEFT.has(kind(e.a)) && usable(e.a)) add(e.a, w(e) * .35, m);
  const left = [], used = new Set(); for (const [id] of rank(LEFT)) { if (left.length >= Math.min(6, most - mid.length)) break; if (used.has(sort(id))) continue; used.add(sort(id)); left.push(id); }
  const set = new Set([...left, ...mid, ...ids]), E = new Map(), put = e => { const a = base(e.a), b = base(e.b); if (a === b || String(e.a).startsWith('o:') /* too much load on it: that is told on its own page */ || !set.has(a) || !set.has(b) || e.s < .08) return; const k = a + '>' + b, x = E.get(k); if (!x || e.s > x.s) E.set(k, { ...e, a, b, t: e.b }); };
  for (const o of O) { for (const e of lines(o.id, 'in')) { put(e); for (const q of whose(e.a)) if (q !== o && !e.both) put({ ...e, a: q.id, s: e.s * (q.t.find(t => t.id === e.a)?.w || 1) }); } if (o.k === 'issue') for (const e of lines(o.id, 'out')) if (kind(e.b) !== 'issue') put(e); }
  for (const id of [...left, ...mid]) for (const e of lines(id, 'out')) if (e.from !== 'train' && kind(e.b) !== 'goal' && kind(e.b) !== 'issue') put(e);
  // Every thing keeps its strongest line, then the rest by strength. More than about twenty lines cannot be read.
  const all = [...E.values()].sort((a, b) => w(b) - w(a)), keep = new Set(); for (const id of set) { const e = all.find(e => e.a === id || e.b === id); if (e) keep.add(e); } for (const e of all) { if (keep.size >= 22) break; keep.add(e); }
  const edges = all.filter(e => keep.has(e)), on = id => edges.some(e => e.a === id || e.b === id), row = l => l.filter(on), y = new Map([...left, ...ids, ...mid].map((id, i) => [id, i])), mean = id => { const l = edges.filter(e => e.a === id || e.b === id).map(e => y.get(e.a === id ? e.b : e.a) ?? 0); return l.reduce((s, v) => s + v, 0) / (l.length || 1); };
  // What touches the same things stands close together, so the lines cross less.
  const mid1 = row(mid).sort((a, b) => mean(a) - mean(b)); return kept.map = { left: row(left).sort((a, b) => mean(a) - mean(b)), mid: mid1, own: O.map(o => o.id), edges };
}
const go1 = (id, up) => () => node(id, up);
const rowOf = (id, up, sub) => { const o = ownOf(id); return h('button', { class: 'syn' + (o ? ' mine' : ''), style: o?.k === 'issue' ? A.spaces.hue(o.c) : null, onclick: go1(id, up) }, mark(o), h('span', {}, h('b', {}, o ? cap(o.n) : name(id)), sub && h('span', { class: 'small' }, sub))); };
function mapView(up) {
  const m = build(); if (!m.edges.length) return h('p', {}, 'I found no lines between these yet. Answer the questions of your issue, or add a goal, and the map fills in.');
  const head = t => ({ el: h('h3', { class: 'syh' }, t) }), rows = [m.left.length && head('What you can do'), ...m.left.map(id => ({ id, el: rowOf(id, up) })), head(own.some(o => o.k === 'goal') ? own.some(o => o.k === 'issue') ? 'Your issues and goals' : 'Your goals' : own.length > 1 ? 'Your issues' : 'Your issue'), ...m.own.map(id => ({ id, el: rowOf(id, up) })), m.mid.length && head('Your body'), ...m.mid.map(id => ({ id, el: rowOf(id, up) }))].filter(Boolean); // yours stand in the middle: from both ends the way to them is short
  const say = [...m.left, ...m.mid, ...m.own].map(id => [id, m.edges.filter(e => e.a === id)]).filter(x => x[1].length);
  return h('div', { class: 'symap' }, web(rows, m.edges, 'Map of your system. Every name is a button that opens it.'), legend(m.edges), h('details', { class: 'more' }, h('summary', {}, 'Read the map as a list'), ...say.map(([id, l]) => h('div', {}, h('h4', {}, cap(state(id, 1, true) || name(id))), h('ul', { class: 'syul' }, ...l.map(e => h('li', {}, `${cap(itDoes({ ...e, b: e.t || e.b }))}. ${cap(PUSH[deg(e.s)])}. ${TAG[e.ev]}.`)))))));
}

// ---------- a path, step by step ----------
// d: 1 when there is more of the first thing. end: the person's own issue that the last step stands for.
function chain(from, r, end, d = 1) {
  const l = S().steps(r.path, d), one = (t, m) => h('li', {}, h('b', {}, m, h('span', {}, cap(t)))), via = z => { const s = srcOf(z.e); return h('div', { class: `syvia ${solid(z.e.ev) ? '' : 'dash'}`, style: `--w:${THICK[deg(z.e.s)]}px` }, h('p', { class: 'small' }, `${cap(PUSH[deg(z.e.s)])} `, tag(z.e.ev)), z.say && h('p', {}, z.say), s.length ? srcLine(s) : z.e.from === 'helps' || z.e.from === 'list' ? srcLine(sources(S().get(z.e.from === 'helps' ? z.e.b : z.e.a)).slice(0, 2), 'About this problem') : z.e.from === 'cap' || z.e.from === 'goal' ? srcLine(sources(S().get(z.e.b)).slice(0, 1), z.e.from === 'cap' ? 'About this ability' : 'About this goal') : null); };
  const o = end && ownOf(end); return h('ol', { class: 'sychain' }, one(state(from, d, true), mark(ownOf(from))), ...l.flatMap((z, i) => { const last = i === l.length - 1; return [h('li', { class: 'v' }, via(z)), one(last && o ? state(o.id, z.d) : z.state, last ? mark(o) : null)]; }));
}
const pc = p => Math.max(5, Math.round(p * 20) * 5);
// One of the person's issues stands for a few likely problems. This says which one the path runs through.
const through = (o, id) => { const t = o?.k === 'issue' && o.t.find(t => t.id === id); return t ? h('p', { class: 'small' }, `This goes by way of “${S().get(id).n}”, which is ${t === o.t[0] ? 'the best fit' : 'one of the best fits'} for ${yours(o)} so far (about ${pc(t.p)} in 100, an estimate).`) : null; };

// ---------- how one thing touches another ----------
const reach = id => { const m = kept.reach ||= new Map(); if (!m.has(id)) { if (m.size > 40) m.clear(); m.set(id, S().reach(id, { have: have(), age })); } return m.get(id); };
// { net, r, from, to, mixed, also }: the push of one on the other, with the main path. For an issue of the person: its likely problems together, each by its chance.
function affect(a, b) {
  const A1 = isMe(a) ? ownOf(a).t : [{ id: a, w: 1 }], sum = B => { let net = 0, both = 0; const best = {}; for (const x of A1) { const R = reach(x.id); for (const y of B) { const r = x.id !== y.id && R.get(S().as(y.id)); if (!r) continue; const v = r.net * x.w * y.w, g = Math.sign(r.g * 1); net += v; if (r.mixed) both = 1; if (Math.abs(v) > (best[g]?.v || 0)) best[g] = { v: Math.abs(v), r, from: x.id, to: y.id }; } } const w = best[Math.sign(net)]; return w && Math.abs(net) >= .05 ? /* less than that is as good as nothing */ { net, r: w.r, from: w.from, to: w.to, mixed: both || !!best[-Math.sign(net)] && best[-Math.sign(net)].v > Math.abs(net) * .8 } : null; };
  if (isMe(b)) return sum(ownOf(b).t); if (kind(b) !== 'muscle') return sum([{ id: b, w: 1 }]);
  const m = sum([{ id: b, w: 1 }]), o = sum([{ id: 'o:' + b.slice(2), w: 1 }]), [x, y] = !o || m && Math.abs(m.net) >= Math.abs(o.net) ? [m, o] : [o, m]; return x && { ...x, also: y && Math.abs(y.net) >= .1 ? y : null };
}
const endSay = (b, z) => isMe(b) ? state(b, z.net) : S().state(z.to, z.net);

// ---------- one thing in the middle: what pushes it, and what it pushes ----------
function around(id, up) {
  const rank = (l, end) => S().bundle(l.map(e => ({ ...e, w: e.s * SURE[e.ev] * (whose(end === 'a' ? e.a : e.b).length ? 2 : 1) * seen(end === 'a' ? e.a : e.b) })).sort((x, y) => y.w - x.w), end), I = rank(lines(id, 'in').filter((e, i, l) => e.from !== 'train' || l.findIndex(q => q.from === 'train') === i), 'a'), O = rank(lines(id, 'out').filter(e => !(e.from === 'train' && kind(id) === 'cap' && lines(id, 'in').some(q => base(q.a) === e.b))), 'b'), box = h('div', { class: 'syego' }), n = { in: 5, out: 6 }, self = () => { const o = ownOf(id); return node(id, up, 1); };
  // Short, where the button above says the rest already
  const pts = e => Math.round(e.s * 100), say = e => e.from === 'phys' ? kind(e.b) === 'load' ? e.ev === 'model' ? `With half the strength there: ${pts(e)} more, where 100 is all a muscle has (${task(e)}).` : cap(task(e)) + '.' : `About ${pts(e)} of 100 parts of the force.` : ['train', 'nerve', 'cap'].includes(e.from) && !/weeks/.test(e.say) ? '' : e.say;
  const row = (x, i, end) => { const e = x.e, to = base(end === 'a' ? e.a : e.b), l = whose(end === 'a' ? e.a : e.b), more = x.more.length ? `, and ${x.more.length} more like it` : '', b = h('button', { class: 'syn', onclick: go1(to, self) }, h('span', {}, h('b', {}, end === 'a' ? (e.from === 'train' ? `Training your ${S().low(S().get(e.a).n)}` : cap(state(e.a, 1, true))) + more : (String(e.a).startsWith('o:') ? `With too much load: ${itDoes(e)}` : cap(itDoes(e))) + more), h('span', { class: 'small' }, end === 'a' ? `${cap(onIt(e))}. ` : '', `${cap(PUSH[deg(e.s)])}. `, tag(e.ev), l.length && !isMe(id) ? h('span', { class: 'fits' }, ...l.map(mark), `Fits ${l.map(yours).join(' and ')}`) : null)));
    return { id: end + i, at: b, el: h('div', { class: 'syr' }, b, say(e) && h('p', { class: 'small say' }, say(e))) }; };
  const draw = () => { const a = I.slice(0, n.in), b = O.slice(0, n.out), all = (k, l) => l.length > n[k] && { el: h('button', { class: 'link', onclick: () => { n[k] = 80; draw(); } }, l.length > 80 ? `Show the first 80 of ${l.length}` : `Show all ${l.length}`) }, mid = h('div', { class: 'symid' }, mark(ownOf(id)), h('b', {}, isMe(id) ? cap(ownOf(id).n) : name(id)));
    box.replaceChildren(web([{ el: h('h2', { class: 'syh' }, a.length ? 'What pushes it' : 'I know of nothing that pushes it') }, ...a.map((x, i) => row(x, i, 'a')), all('in', I), { id: 'mid', el: mid }, { el: h('h2', { class: 'syh' }, b.length ? 'What it does' : 'I know of nothing it pushes') }, ...b.map((x, i) => row(x, i, 'b')), all('out', O)].filter(Boolean), [...a.map((x, i) => ({ ...x.e, a: 'a' + i, b: 'mid', ok: fine(x.e) })), ...b.map((x, i) => ({ ...x.e, a: 'mid', b: 'b' + i, ok: fine(x.e) }))], `What pushes ${name(id)}, and what it pushes`), legend([...a, ...b].map(x => x.e), 'good for you', 'not good for you'));
  };
  draw(); return box;
}
const far = (id, up) => {
  const l = own.filter(o => o.id !== id && !whose(id).includes(o)).map(o => ({ o, id: o.id, z: affect(id, o.id) })).filter(x => x.z && x.z.r.path.length > 1).sort((a, b) => Math.abs(b.z.net) - Math.abs(a.z.net)).slice(0, 4), seen = new Set(l.map(x => x.z.to));
  if (!isMe(id)) for (const r of [...reach(id).values()].filter(r => r.path.length > 1 && ['issue', 'goal', 'cap', 'life'].includes(kind(r.id)) && !seen.has(r.id) && Math.abs(r.net) >= .08).sort((a, b) => Math.abs(b.net) * SURE[weakest(b.path)] - Math.abs(a.net) * SURE[weakest(a.path)]).slice(0, 5)) l.push({ id: r.id, z: { net: r.net, r, from: id, to: r.id } });
  return l.length > 0 && h('div', {}, h('h2', {}, 'Further along'), h('p', { class: 'small' }, 'What it does by way of something else. Every step makes it weaker and less sure.'), ...l.map(({ o, id: b, z }) => h('button', { class: 'row link1', onclick: () => path(id, b, z, () => node(id, up, 1)) }, h('span', {}, h('b', { class: 'syb' }, mark(o), cap(endSay(b, z))), h('span', { class: 'small', style: 'display:block' }, `${cap(PUSH[deg(z.net)])}, in ${z.r.path.length} steps. `, tag(weakest(z.r.path)))), h('span', { 'aria-hidden': 'true' }, '›'))));
};
function path(a, b, z, up) { MORE.page('How it gets there', [answer(a, b, z), note()], { up }); }
const myths = ids => { const t = [...new Set(ids.flatMap(i => (isMe(i) ? ownOf(i).t.map(t => t.id) : [i]).flatMap(x => S().myths(x))).map(e => e.say).filter(Boolean))].slice(0, 5); return t.length > 0 && h('div', { class: 'card' }, h('h2', {}, 'Often said, but it does not hold'), h('ul', {}, ...t.map(x => h('li', {}, x)))); };
// The page of one thing. From here you can walk on to whatever it touches, and Back leads the same way home.
function node(id, up, again) {
  id = isMe(id) ? id : base(S().as(id)); const o = ownOf(id), k = kind(id), n = S().get(id), c = KB.goals.caps[id], what = WHAT[id] || c?.why, E = !isMe(id) && k === 'issue' && KB.engine.by[id];
  return MORE.page(o ? cap(o.n) : name(id), [h('p', { class: 'small sykind' }, isMe(id) ? 'Your issue' : o ? 'Your goal' : KIND[k], E ? `, ${E.med}` : ''), what && h('p', {}, what),
    isMe(id) && (o.t.length ? h('div', { class: 'sec' }, h('h2', {}, 'What it could be'), h('p', { class: 'small' }, 'From your answers so far. Estimates, not a diagnosis. The page of your issue has the last word.'), ...o.t.map(t => h('button', { class: 'row link1', onclick: go1(t.id, () => node(id, up, 1)) }, h('span', {}, h('b', {}, S().get(t.id).n), h('span', { class: 'meter', 'aria-hidden': 'true', style: 'margin-top:5px' }, h('i', { style: `width:${Math.round(t.p * 100)}%` })), h('span', { class: 'small', style: 'display:block' }, `About ${pc(t.p)} in 100`)), h('span', { 'aria-hidden': 'true' }, '›')))) : h('p', {}, 'I do not know enough about it yet. Answer its questions first.')),
    k === 'nerve' && nerveBlock(id.slice(4), up1 => node(id, up, 1)), around(id, up),
    k === 'muscle' && h('details', { class: 'more' }, h('summary', {}, 'Who covers for it, and by how much'), muscleBlock(id.slice(2), () => node(id, up, 1))), k === 'muscle' && bookOf(id.slice(2)) && h('button', { class: 'go alt', onclick: () => MORE.muscle(bookOf(id.slice(2)), { up: () => node(id, up, 1) }) }, 'Its page in Learn'),
    far(id, up), h('button', { class: 'go alt', onclick: () => { st.a = id; st.b = null; askPage(() => node(id, up, 1)); } }, 'Ask how it affects something'), myths([id]), srcLine(sources(n)), note()], { up: up || undefined, keep: again });
}
const bookOf = g => (window.BOOK || []).find(m => m.id === g);

// ---------- what would help most at once ----------
const ofLever = l => l.k === 'cap' ? 'Something to build' : l.k === 'life' ? 'Daily habit' : AIMED.has(l.id) || ['walk', 'aerobic', 'interval', 'control'].includes(l.id) ? 'Training' : /_hands$/.test(l.id) ? 'With someone trained' : 'Something to do';
function levers() {
  if (kept.levers) return kept.levers; const T = own.flatMap(o => o.t.map(t => ({ ...t, of: o.of }))), l = T.length ? S().levers(T, { age, not: n => OTHERS.has(n.id) || heavy(n.id) }) : [], out = [], used = new Set(), n = { cap: 0, way: 0, life: 0 }, most = { cap: 2, way: 3, life: 3 };
  for (const x of l) { if (out.length >= 5) break; if (used.has(sort(x.id)) || n[x.k] >= most[x.k] || x.s < .05) continue; used.add(sort(x.id)); n[x.k]++; out.push(x); } return kept.levers = out;
}
// Where training should aim: the muscles this issue makes weaker, or the strengths the goal needs.
function aim(o) { const l = o.k === 'issue' ? lines(o.id, 'out').filter(e => kind(e.b) === 'muscle' && e.g < 0 && e.s >= .1).slice(0, 3).map(e => S().get(e.b).n) : lines(o.id, 'in').filter(e => /^s\./.test(e.a)).slice(0, 2).map(e => S().low(S().get(e.a).n)); return l.length ? (o.k === 'issue' ? 'the ' : '') + (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0]) : ''; }
const helpRow = (x, bad) => { const o = ownOf(x.of), d = deg(x.e); return h('li', { class: bad ? 'bad' : '' }, mark(o), h('span', {}, h('b', {}, cap(o.n)), h('span', { class: 'small' }, `${cap((bad ? HURTS : HELPS)[d])} `, tag(weakest(x.r.path)))), bar(x.e, bad)); };
const leverCard = (l, up) => h('div', { class: 'card sylev' }, h('p', { class: 'small' }, ofLever(l)), h('h3', {}, l.n), h('ul', { class: 'syhelp' }, ...l.help.map(x => helpRow(x)), ...l.hurt.map(x => helpRow(x, 1))), h('button', { class: 'link syopen', 'aria-label': `${l.n}: how it gets there`, onclick: () => lever(l, up) }, 'How it gets there ›'));
function lever(l, up) {
  const part = (x, bad) => { const o = ownOf(x.of), a = !bad && AIMED.has(l.id) && aim(o); return h('div', { class: 'sec' }, h('h2', { class: 'syb' }, mark(o), cap(yours(o))), h('p', {}, `${cap((bad ? HURTS : HELPS)[deg(x.e)])}.`, a ? ` Aim at ${a}.` : ''), chain(l.id, x.r, o.id), through(o, x.t)); }, c = KB.goals.caps[l.id];
  MORE.page(l.n, [h('p', { class: 'small sykind' }, ofLever(l)), (WHAT[l.id] || c?.why) && h('p', {}, WHAT[l.id] || c.why), ...l.help.map(x => part(x)), ...l.hurt.map(x => part(x, 1)), h('p', { class: 'small' }, 'This explains, it does not change your routine.'), h('button', { class: 'go alt', onclick: go1(l.id, () => lever(l, up)) }, 'Everything it touches'), note()], { up });
}
// For somebody without an issue or a goal: which habits and kinds of training do something for the most entries of the two lists.
function wide() {
  if (kept.wide) return kept.wide; const l = []; for (const n of S().nodes.values()) { if (!['life', 'way'].includes(n.k) || !usable(n.id) || /^(teach|load_|rest_|brace|setup)/.test(n.id)) continue; let i = 0, g = 0; for (const r of S().reach(n.id, { steps: 2 }).values()) { const v = r.net * good(r.id), t = kind(r.id); if (v < .1) continue; if (t === 'issue') { if (r.path.length === 1) i++; } else if (t === 'goal') g++; } l.push({ id: n.id, n: n.n, i, g, s: i / 9 + g / 2.3 }); }
  const used = new Set(); return kept.wide = l.sort((a, b) => b.s - a.s).filter(x => !used.has(sort(x.id)) && used.add(sort(x.id))).slice(0, 5);
}
function first(up) {
  if (!own.length) return [h('h2', {}, 'What reaches the furthest'), h('p', {}, 'You have no issue and no goal yet, so this is for everybody. Add one, and I work out what would help you most.'), ...wide().map(x => h('button', { class: 'row link1', onclick: go1(x.id, up) }, h('span', {}, h('b', {}, x.n), h('span', { class: 'small', style: 'display:block' }, `Can do something for ${x.i} of ${KB.engine.list.length} problems and ${x.g} of ${KB.goals.list?.length || 233} goals on my lists`)), h('span', { 'aria-hidden': 'true' }, '›'))), h('button', { class: 'go', onclick: () => A.go('body') }, 'Show me on the body')];
  const l = levers(), vague = own.filter(o => o.k === 'issue' && (!o.t.length || o.t[0].p < .2)), care = own.filter(o => o.k === 'issue' && soon[o.of] >= .3), clash = own.filter(o => o.k === 'goal').flatMap(g => own.filter(o => o.k === 'issue').map(o => ({ g, o, z: affect(g.id, o.id) }))).filter(x => x.z?.net > .08 && x.z.r.path.length === 1);
  if (A.blocked?.()) return [h('h2', {}, 'First the warning'), h('p', {}, 'There is an open warning in your record. Have that looked at before you change your training. The map and the questions below still work.')];
  return [h('h2', {}, own.length > 1 ? 'What would help most at once' : 'What would help most'), ...care.map(o => h('p', {}, h('b', {}, `Some of what fits ${yours(o)} should be looked at by a doctor within days. `), 'Its own page says what to watch for.')), h('p', { class: 'small' }, own.some(o => o.k === 'issue') ? 'Worked out from what your issues most likely are and from your goals. It explains, it does not change your routine.' : 'Worked out from what your goals need.'), l.length ? h('div', { class: 'list sylevs' }, ...l.map(x => leverCard(x, up))) : h('p', {}, 'I found nothing yet that clearly helps. Answer more questions about your issue first.'),
    ...clash.map(x => h('button', { class: 'see syclash', onclick: () => path(x.g.id, x.o.id, x.z, up) }, h('b', {}, `Go up slowly with “${x.g.n}”.`), ` Training for it can stir up ${yours(x.o)}. See how ›`)), vague.length > 0 && h('p', { class: 'small' }, `${cap(vague.map(yours).join(' and '))} could still be many things. The more of the questions you answer, the sharper this gets.`)];
}

// ---------- ask it: how does this affect that? ----------
const st = { on: false, a: null, b: null, side: 'arm' };
const ALSO = { 'life:sleep': 'insomnia tired sleep', 'life:stress': 'stress worry tension anxiety', 'life:sitting': 'sitting posture desk', 'life:energy': 'food protein diet eating', 'life:smoking': 'smoking cigarettes', 'life:alcohol': 'alcohol drinking beer wine', 'life:load_jump': 'overtraining too much too soon', 'life:shoes': 'shoes heels', 'c.fat': 'weight overweight obesity', 'a.base': 'cardio endurance fitness', strong_slow: 'strength training weights gym lifting', 'x:forward head posture': 'posture slouching hunched', 'x:text neck': 'phone screen', 'life:job': 'driving car', walk: 'walking steps', stretch: 'stretching flexibility', heat: 'warmth', cold: 'ice', pain: 'pain hurt' };
let IDX = null; const plain = s => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
function index() { if (IDX) return IDX; IDX = []; for (const n of S().nodes.values()) { if (n.k === 'load' || window.SYSTEM.MEDICAL.has(n.id)) continue; const m = n.k === 'muscle' && bookOf(n.id.slice(2)); IDX.push({ id: n.id, k: n.k, n: cap(n.n), s: plain(n.n), t: plain([n.n, KB.engine.by[n.id]?.med, m && [m.name, m.latin], ALSO[n.id]].flat().filter(Boolean).join(' ')) }); } return IDX; }
const FIRST = { life: 3, out: 3, nerve: 2.5, muscle: 2.5, fact: 2, cap: 1.5, way: 1.5, joint: 1.5 }; // broad things before the 929 problems
// Best first: starts with it, then a word starts with it, then it is somewhere inside. Short names before long ones.
function find(q, n = 10) { const w = plain(q).split(' ').filter(Boolean); if (!w.length) return []; const p = w.join(' '); return index().map(x => { if (!w.every(v => x.t.includes(v))) return null; const s = (x.s.startsWith(p) ? 5 : (' ' + x.s).includes(' ' + p) ? 4 : w.every(v => (' ' + x.t).includes(' ' + v)) ? 3 : 0) - x.s.length / 60 + (x.s === p ? 5 : 0) + (FIRST[x.k] || 0) + (x.k === 'issue' ? Math.min(4, Math.log2(1 + (KB.engine.by[x.id].freq || 0)) * .7) - 1.5 : 0); return { x, s }; }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, n).map(z => z.x); }
const START = [['life:sleep', 'nk_ordinary_long'], ['m:side_glutes', 'kn_pfp'], ['m.ankle', 'jnt:knee'], ['nrv:sciatic', 'm:calf_big'], ['life:stress', 'recovery'], ['fe.click', 'pain']];
const label = id => id == null ? '' : isMe(id) ? cap(ownOf(id)?.n || '') : name(id);
function ideas() {
  if (kept.ideas) return kept.ideas; const l = []; for (const o of own.slice(0, 3)) { const e = o.k === 'issue' ? lines(o.id, 'out').find(e => kind(e.b) === 'muscle') : null; l.push(['life:sleep', o.id]); if (e) l.push([base(e.b), o.id]); } const i = own.filter(o => o.k === 'issue'), g = own.filter(o => o.k === 'goal'); if (i[0] && g[0]) l.unshift([g[0].id, i[0].id]); if (i.length > 1) l.unshift([i[0].id, i[1].id]);
  return kept.ideas = [...l, ...START].filter(([a, b], i) => (isMe(a) || S().get(a)) && (isMe(b) || S().get(b)) && (i >= l.length || affect(a, b))).slice(0, 5);
}
// The answer to one question, in words, with the path. z: what affect() gave back.
function answer(a, b, z, small) {
  const w = weakest(z.r.path), o = isMe(b) && ownOf(b);
  return h('div', { class: 'syans' }, h('p', { class: 'lead' }, `With ${state(a, 1, true)}: `, h('b', {}, endSay(b, z)), '.'), h('p', { class: 'sydeg' }, bar(z.net, (z.net > 0 ? 1 : -1) * good(isMe(b) ? b : z.to) < 0), h('span', {}, cap(PUSH[deg(z.net)])), tag(w)), h('p', { class: 'small' }, z.r.path.length > 1 ? `A path is as solid as its weakest step. Here: ${S().low(SAYEV[w])}` : SAYEV[w]), z.mixed && h('p', {}, 'It pushes both ways. This is what is left when both are added up, so do not lean on it.'),
    z.also && h('p', {}, `Also: ${S().state(z.also.to, z.also.net)} (${PUSH[deg(z.also.net)]}).`), !small && h('h3', {}, z.r.path.length > 1 ? 'The strongest path' : 'The line'), !small && chain(isMe(a) ? a : z.from, z.r, o?.id), isMe(a) && through(ownOf(a), z.from), o && through(o, z.to));
}
function reply(up) {
  const { a, b } = st; if (a == null || b == null) return null; if (base(a) === base(b)) return h('p', {}, 'That is the same thing twice. Pick two different ones.');
  const z = affect(a, b), back = affect(b, a), all = i => isMe(i) ? ownOf(i).t.map(t => t.id) : [S().as(i)], no = !z && all(a).flatMap(x => S().myths(x).filter(e => e.a === x && all(b).includes(e.b) && S().sure(x, e.b)))[0], walk = h('div', { class: 'chips' }, ...[a, b].map(x => h('button', { class: 'chip', onclick: go1(x, up) }, `Open ${isMe(x) ? yours(ownOf(x)) : `“${label(x)}”`}`)));
  return h('div', { class: 'card syres' }, h('h3', {}, `${label(a)} and ${S().low(label(b))}`), z ? answer(a, b, z) : h('div', { class: 'syans' }, h('p', { class: 'lead' }, no ? 'This was studied, and it does not hold.' : forAll(a, b) ? 'I find no link to this one alone.' : 'I find no link.'), h('p', {}, no ? no.say || 'People looked for this push and did not find one worth the name.' : 'Nothing worth the name in the studies and rules I know, up to three steps far. That does not prove that there is none.')), forAll(a, b),
    back ? h('p', { class: 'syback' }, h('b', {}, 'The other way round: '), `with ${state(b, 1, true)}, ${endSay(a, back)} (${PUSH[deg(back.net)]}).`) : z && h('p', { class: 'small' }, 'I find no push the other way round.'), myths([a, b].filter(x => !isMe(x))), walk);
}
// What turns pain up or down, or healing, does so for every sore part. That belongs in an answer about a problem.
const WIDE = { pain: ['turns pain up', 'turns pain down'], recovery: ['speeds up healing', 'slows healing down'], injury_risk: ['raises the chance of getting hurt', 'lowers the chance of getting hurt'] };
function forAll(a, b) { if (kind(b) !== 'issue' || kind(a) === 'issue') return null; const l = Object.keys(WIDE).map(k => [k, affect(a, k)]).filter(([, z]) => z && z.r.path.length === 1 && Math.abs(z.net) >= .1); return l.length > 0 && h('p', {}, h('b', {}, 'For any sore part: '), `it ${l.map(([k, z]) => `${WIDE[k][z.net > 0 ? 0 : 1]} (${PUSH[deg(z.net)]}, ${S().low(TAG[weakest(z.r.path)])})`).join(', and ')}.`); }
let nth = 0;
function ask(up) {
  const box = h('div', { class: 'syask' }), out = h('div', { 'aria-live': 'polite' }), id = 'sy' + ++nth;
  const show = () => { const r = reply(up); out.replaceChildren(...(r ? [r] : [])); swap.hidden = st.a == null || st.b == null; };
  const pick = (k, t) => {
    const inp = h('input', { class: 'num', type: 'search', id: id + k, placeholder: k === 'a' ? 'Such as sleep or side of the hip' : 'Such as knee pain or running', autocomplete: 'off', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': id + k + 'l', value: label(st[k]) }), list = h('div', { class: 'syopts', id: id + k + 'l', role: 'group', 'aria-label': 'What I found' });
    const set = x => { st[k] = x; inp.value = label(x); list.replaceChildren(); inp.setAttribute('aria-expanded', 'false'); show(); if (st.a != null && st.b != null && out.firstChild) out.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
    const opts = q => { const l = [...own.filter(o => !q || plain(o.n).includes(plain(q))).map(o => ({ id: o.id, n: cap(o.n), k: o.k, o })), ...(q ? find(q).filter(x => !own.some(o => o.id === x.id)) : [])]; list.replaceChildren(...l.map(x => h('button', { class: 'syopt', onclick: () => set(x.id) }, h('span', {}, mark(x.o || null), x.n), h('span', { class: 'small' }, x.o ? x.o.k === 'issue' ? 'Your issue' : 'Your goal' : KIND[x.k]))), ...(q && !l.length ? [h('p', { class: 'small', role: 'status' }, 'I know nothing by that name. Try another word, such as “hip” or “sleep”.')] : [])); inp.setAttribute('aria-expanded', String(l.length > 0)); };
    inp.addEventListener('input', () => { st[k] = null; show(); opts(inp.value.trim()); }); inp.addEventListener('focus', () => { inp.select(); if (st[k] == null) opts(inp.value.trim()); }); inp.addEventListener('keydown', e => { if (e.key === 'Enter') { const b = list.querySelector('button'); if (b) { e.preventDefault(); b.click(); } } });
    return { inp, set, el: h('div', { class: 'sypick' }, h('label', { htmlFor: id + k }, t), inp, list) }; };
  const a = pick('a', 'How does this'), b = pick('b', 'affect this?'), swap = h('button', { class: 'link', onclick: () => { const x = st.a, y = st.b; st.a = y; st.b = x; a.inp.value = label(y); b.inp.value = label(x); show(); } }, 'Turn it around');
  box.append(a.el, b.el, swap, out, h('div', { class: 'sytry' }, h('p', { class: 'small' }, 'Or try one of these'), h('div', { class: 'chips' }, ...ideas().map(([x, y]) => h('button', { class: 'chip', onclick: () => { st.a = x; st.b = y; a.inp.value = label(x); b.inp.value = label(y); show(); } }, `${label(x)} and ${S().low(label(y))}`)))));
  show(); return box;
}
const askPage = up => MORE.page('How does this affect that?', [ask(() => askPage(up)), note()], { up });

// ---------- one muscle: what depends on it ----------
const task = e => e.say.match(/\(([^()]*)\)\.$/)?.[1] || '', sysOf = g => g === 'inner_quad' ? 'front_thigh' : g;
function some(l, n, row, word) { const box = h('div', { class: 'syrows' }), d = all => box.replaceChildren(...(all ? l : l.slice(0, n)).map(row), ...(!all && l.length > n ? [h('button', { class: 'link', onclick: () => d(1) }, `Show all ${l.length} ${word}`)] : [])); d(); return box; }
const meter = (v, t) => h('span', { class: 'symeter' }, h('span', { class: 'meter', 'aria-hidden': 'true' }, h('i', { style: `width:${Math.max(3, Math.min(100, v))}%` })), h('span', {}, t));
const item = (id, title, sub, up, extra) => h('button', { class: 'row link1', onclick: go1(id, up) }, h('span', {}, h('b', {}, title), extra, sub && h('span', { class: 'small', style: 'display:block' }, ...[].concat(sub))), h('span', { 'aria-hidden': 'true' }, '›'));
function muscleBlock(g, up) {
  g = sysOf(g); const m = S().get('m:' + g) && S().muscle(g); if (!m) return h('p', {}, 'I have nothing on this one in the big picture yet.'); const it = /\bmuscles\b/.test(m.n) ? 'them' : 'it', are = it === 'them' ? 'are' : 'is', pts = e => Math.round(e.s * 100), hard = e => e.ev === 'model';
  const sec = (t, sub, body) => h('div', { class: 'sec' }, h('h3', {}, t), sub && h('p', { class: 'small' }, sub), body), fit = l => [...l].sort((a, b) => whose(b.a).length - whose(a.a).length || (KB.engine.by[b.a]?.freq || 0) * b.s - (KB.engine.by[a.a]?.freq || 0) * a.s), fits = id => { const l = whose(id); return l.length ? h('span', { class: 'fits' }, ...l.map(mark), `Fits ${l.map(yours).join(' and ')}`) : null; };
  const num = [...m.covers, ...m.leans, ...m.does].some(hard), way = l => l.map(e => e.ev).includes('model');
  return h('div', { class: 'syblock' }, num && h('p', { class: 'small synum' }, 'The numbers were worked out by a computer body, not tested in people. Take them as a rough guide.'),
    m.covers.length > 0 && sec(`Who covers when ${are === 'are' ? 'they are' : 'it is'} weak`, way(m.covers) ? `With half the strength in your ${m.n}, these work harder. 100 is all a muscle has.` : 'These step in.', some(m.covers, 5, e => item('m:' + e.b.slice(2), cap(S().get(e.b).n), [hard(e) ? cap(task(e)) + ' ' : cap(task(e)) + ' ', tag(e.ev)], up, hard(e) ? meter(pts(e), `${pts(e)} more`) : null), 'muscles')),
    m.leans.length > 0 && sec(`Who leans on ${it}`, `When one of these is weak, your ${m.n} ${it === 'them' ? 'do' : 'does'} the extra work.`, some(m.leans, 5, e => item(e.a, cap(S().get(e.a).n), [`${cap(task(e))} `, tag(e.ev)], up, hard(e) ? meter(pts(e), `${pts(e)} more`) : null), 'muscles')),
    m.does.length > 0 && sec(`What ${it === 'them' ? 'they do' : 'it does'} for you`, m.does.some(e => /of every 100/.test(e.say)) ? `How much of the force comes from your ${m.n}.` : null, some(m.does, 6, e => item(e.b, S().get(e.b).n, tag(e.ev), up, /of every 100/.test(e.say) ? meter(pts(e), `${pts(e)} of 100 parts`) : h('span', { class: 'small', style: 'display:block' }, 'Part of the work')), 'abilities')),
    m.weakens.some(e => !DULL.test(e.a)) && sec(`What weakens ${it}`, 'Problems that can take strength away here. The common ones first.', some(fit(m.weakens.filter(e => !DULL.test(e.a))), 5, e => item(e.a, S().get(e.a).n, [`${cap(PUSH[deg(e.s)])} `, tag(e.ev)], up, fits(e.a)), 'problems')),
    m.nerve.length > 0 && sec(`The nerve that runs ${it}`, null, some(m.nerve, 4, e => item(e.a, S().get(e.a).n, null, up), 'nerves')),
    m.goals.length > 0 && sec(`Goals that need ${it}`, null, some([...m.goals].sort((a, b) => whose(b.id).length - whose(a.id).length || b.s - a.s), 5, x => item(x.id, S().get(x.id).n, [`Through ${S().low(S().get(x.via).n)}. ${cap(PUSH[deg(x.s)])}`], up, whose(x.id).length ? h('span', { class: 'fits' }, mark(whose(x.id)[0]), 'Your goal') : null), 'goals')),
    m.stirs.length > 0 && sec('What too much load here can stir up', 'More work than it is ready for.', some(m.stirs, 5, e => item(e.b, S().get(e.b).n, [`${cap(PUSH[deg(e.s)])} `, tag(e.ev)], up, fits(e.b)), 'problems')));
}

// ---------- one nerve: where it runs, what it switches on, what troubles it ----------
// The side and the part of the body where the nerve can be seen best.
const BEHIND = ['occipital', 'suprascapular', 'axillary', 'radial', 'superior_gluteal', 'inferior_gluteal', 'sciatic', 'tibial', 'sural', 'plantar'], nerveCam = k => ({ yaw: BEHIND.includes(k) ? 200 : 20, pitch: 3, ...(k === 'occipital' ? { dist: 2, at: [0, 1.55, 0] } : LIMB.arm[1].includes(k) ? { dist: 3.9, at: [0, 1.15, 0] } : { dist: 4.4, at: [0, .55, 0] }) });
function nerveBlock(k, again) {
  const n = window.WEBDATA.N[k]; if (!n) return h('p', {}, 'I have nothing on this one yet.'); const up = () => again ? again() : node('nrv:' + k), G = window.WEBDATA.G, kids = Object.entries(window.WEBDATA.N).filter(([, x]) => x.up === k), pic = h('div', { class: 'hero sypic', hidden: true });
  if (window.ATLAS?.start()) { pic.hidden = false; const P = window.WEBDATA.P, names = l => l.flatMap(x => x.endsWith('*') ? [x.slice(0, -1), x.slice(0, -1) + '.l', x.slice(0, -1) + '.r'] : [x]), mus = new Set(names(P.filter(p => (n.m || []).includes(p[2])).map(p => p[0]))), ner = names(n.p || []), tint = {}; for (const x of mus) tint[x] = { c: window.STAGE.HUE.work, e: .45 }; for (const x of ner) tint[x] = { c: window.ATLAS.MARK, e: .95 };
    queueMicrotask(() => window.ATLAS.scene(pic, { layers: { nerves: 1, muscles: 1, skeleton: 1, skin: .1 }, plain: 1, tint, hide: (p, L) => L === 'muscles' && !mus.has(p.n) || L === 'nerves' && !tint[p.n], cam: nerveCam(k), live: 1, label: `The ${n.n} and the muscles it runs. Drag to turn it.`, fail: () => pic.remove() })); }
  return h('div', { class: 'syblock' }, pic, h('p', {}, n.path), h('div', { class: 'sec' }, h('h3', {}, 'The muscles it runs'), n.m?.length ? h('div', { class: 'chips' }, ...n.m.map(g => h('button', { class: 'chip', onclick: go1('m:' + g, up) }, cap(G[g])))) : h('p', {}, k === 'occipital' ? 'Almost only feeling in the skin at the back of the head.' : 'None. It only carries feeling from the skin.')), n.up && h('p', {}, 'It is a branch of the ', h('button', { class: 'link', onclick: go1('nrv:' + n.up, up) }, S().low(window.WEBDATA.N[n.up].n)), '. Trouble higher up can reach it too.'), kids.length > 0 && h('p', {}, `Its branches: ${kids.map(([, x]) => S().low(x.n)).join(', ')}.`));
}
const LIMB = { arm: ['Arm and shoulder', ['long_thoracic', 'suprascapular', 'axillary', 'musculocutaneous', 'radial', 'median', 'ulnar']], leg: ['Hip and leg', ['superior_gluteal', 'inferior_gluteal', 'femoral', 'obturator', 'sciatic', 'common_fibular', 'tibial', 'plantar']], skin: ['Feeling only', ['occipital', 'lateral_thigh_skin', 'saphenous', 'sural']] };
function nervesPage(up) {
  const N = window.WEBDATA.N, me = () => nervesPage(up), box = h('div', { class: 'syego' }), tabs = h('div', { class: 'chips', role: 'group', 'aria-label': 'Which part of the body' });
  const draw = () => { const [, l] = LIMB[st.side], mus = [...new Set(l.flatMap(k => N[k].m || []))]; tabs.replaceChildren(...Object.entries(LIMB).map(([k, [t]]) => h('button', { class: 'chip', 'aria-pressed': String(st.side === k), onclick: () => { st.side = k; draw(); tabs.querySelector('[aria-pressed=true]').focus(); } }, t)));
    const row = id => ({ id, el: h('button', { class: 'syn', onclick: go1(id, me) }, h('span', {}, h('b', {}, name(id)), id.startsWith('nrv:') && N[id.slice(4)].up && h('span', { class: 'small' }, `Branch of the ${S().low(N[N[id.slice(4)].up].n)}`))) });
    box.replaceChildren(web([{ el: h('h2', { class: 'syh' }, 'Nerves') }, ...l.map(k => row('nrv:' + k)), ...(mus.length ? [{ el: h('h2', { class: 'syh' }, 'Muscles they switch on') }, ...mus.map(g => row('m:' + g))] : [])], l.flatMap(k => [...(N[k].m || []).map(g => ({ a: 'nrv:' + k, b: 'm:' + g, s: .3, g: 1, ev: 'strong' })), ...(N[k].up && l.includes(N[k].up) ? [{ a: 'nrv:' + N[k].up, b: 'nrv:' + k, s: .6, g: 1, ev: 'strong' }] : [])]), 'Which nerve runs which muscle')); };
  draw(); MORE.page('Nerves and the muscles they run', [h('p', {}, 'A nerve is a cable. It switches muscles on and carries feeling back. When it is squeezed, the muscles at its end can get weak. Tap one to see it.'), tabs, box, h('p', { class: 'small' }, 'How the nerves run is well known. A few people are wired a little differently.'), note()], { up });
}
function musclesPage(up) {
  const me = () => musclesPage(up), l = [...S().nodes.values()].filter(n => n.k === 'muscle').map(n => ({ n, m: S().muscle(n.id.slice(2)) })), sum = x => x.covers.reduce((s, e) => s + e.s, 0), rows = h('div', {}), q = h('input', { class: 'num', type: 'search', placeholder: 'Search muscles', 'aria-label': 'Search muscles', oninput: () => fill() });
  const fill = () => { const w = plain(q.value), f = l.filter(x => plain([x.n.n, bookOf(x.n.id.slice(2))?.name, bookOf(x.n.id.slice(2))?.latin].join(' ')).includes(w)).sort((a, b) => sum(b.m) - sum(a.m)); rows.replaceChildren(...(f.length ? f.map(({ n, m }) => item(n.id, cap(n.n), m.covers.length ? `When weak: ${m.covers.slice(0, 2).map(e => S().get(e.b).n).join(' and ')} ${m.covers.length > 1 || /muscles/.test(S().get(m.covers[0].b).n) ? 'step' : 'steps'} in` : m.does.length ? `For ${S().low(S().get(m.does[0].b).n)}` : '', me)) : [h('p', {}, 'No muscle by that name.')])); }; fill();
  MORE.page('What depends on each muscle', [h('p', {}, 'The ones that others lean on most stand first. Most of this was worked out by a computer body, not tested in people.'), q, rows, note()], { up });
}

// ---------- the screen ----------
// Runs draw() when the big lists are there. Until then a calm line, and a button when it failed.
function need(box, draw) {
  const ready = () => { try { mine(); box.replaceChildren(...[].concat(draw()).filter(Boolean)); } catch (e) { console.error('system', e); fail(); } }, fail = () => box.replaceChildren(h('p', { role: 'status' }, 'I could not load this just now. What you wrote down is safe.'), h('button', { class: 'go alt', onclick: () => { load(); } }, 'Try again'));
  const load = () => { if (KB.sys) return ready(); box.replaceChildren(h('p', { class: 'small syload', role: 'status' }, 'Loading the whole body. The first time takes a moment.')); KB.system().then(ready, e => { console.warn('system', e); fail(); }); }; load(); return box;
}
const DOORS = ['life:sleep', 'm:side_glutes', 'm.ankle', 'nrv:sciatic', 'strong_slow'];
function view() {
  const up = undefined; return need(h('div', { class: 'sysview' }), () => [h('section', {}, ...first(up)), own.length > 0 && h('section', {}, h('h2', {}, 'Your system'), h('p', { class: 'small' }, `What pushes what, for you. Only the ${build().edges.length} strongest lines. Tap a name to see everything around it.`), mapView(up)),
    h('section', {}, h('h2', {}, 'How does this affect that?'), ask(up)), h('section', {}, h('h2', {}, 'One muscle or nerve'), h('button', { class: 'row link1', onclick: () => musclesPage(up) }, h('span', {}, h('b', {}, 'What depends on each muscle'), h('span', { class: 'small', style: 'display:block' }, 'Who covers for it, what it does, what weakens it')), h('span', { 'aria-hidden': 'true' }, '›')), h('button', { class: 'row link1', onclick: () => nervesPage(up) }, h('span', {}, h('b', {}, 'Nerves and the muscles they run'), h('span', { class: 'small', style: 'display:block' }, 'Which cable switches on which muscle')), h('span', { 'aria-hidden': 'true' }, '›')), h('p', { class: 'small', style: 'margin-top:12px' }, 'Or start walking from here'), h('div', { class: 'chips' }, ...DOORS.filter(i => S().get(i)).map(i => h('button', { class: 'chip', onclick: go1(i, up) }, name(i))))),
    h('details', { class: 'more' }, h('summary', {}, 'What the proof words mean'), h('ul', { class: 'syul' }, ...['strong', 'moderate', 'weak', 'model', 'expert'].map(k => h('li', {}, h('b', {}, `${TAG[k]}: `), SAYEV[k])))), note()]);
}
// The two tabs at the top of Links. draw: draws the Links screen again.
const tabs = draw => h('div', { class: 'tabs sytabs', role: 'tablist', 'aria-label': 'Links' }, ...[[false, 'Your issues'], [true, 'Whole system']].map(([k, t]) => h('button', { role: 'tab', 'aria-selected': String(st.on === k), onclick: () => { if (st.on === k) return; st.on = k; A.$('#links').scrollTop = 0; draw(); } }, t)));
// For the pages of a muscle and of a nerve. They load when they are opened.
const lazy = (t, draw) => { const box = h('div', {}); let on = 0; return h('details', { class: 'more sysmore', ontoggle: e => { if (e.currentTarget.open && !on) { on = 1; need(box, draw); } } }, h('summary', {}, t), box); };
const muscle = (g, o = {}) => lazy('What depends on it', () => [muscleBlock(g, o.up), h('button', { class: 'go alt', onclick: go1('m:' + sysOf(g), o.up) }, 'Walk on from here'), note()]), nerve = (id, o = {}) => need(h('div', {}), () => [nerveBlock(id, o.up)]);
const open = (id, up) => { if (KB.sys) { mine(); return node(id, up); } const box = h('div', { class: 'syload1' }); MORE.page('One moment', [box], { up }); need(box, () => { queueMicrotask(() => box.isConnected && node(id, up)); return []; }); };
return { targets, view, tabs, muscle, nerve, open, affect, build: () => (mine(), build()), levers: () => (mine(), levers()), mine: () => (mine(), own), get on() { return st.on; }, set on(v) { st.on = !!v; } };
};

// How it looks. Kept here so that the whole view is one file.
(() => { const s = document.createElement('style'); s.textContent = `
.sysview{display:grid;gap:30px}.sysview section{display:grid;gap:12px;align-content:start}.sysview,.syego,.syweb,.syblock{min-width:0}
.sytabs{grid-template-columns:auto auto;justify-content:start;gap:22px}
.sylevs{gap:12px}.sylev{position:relative;gap:8px}.syhelp{list-style:none;padding:0!important;gap:8px!important}.syhelp li{display:grid;grid-template-columns:12px minmax(0,1fr) auto;gap:10px;align-items:center}.syhelp li>span:not(.sybar){display:grid;gap:2px}.syhelp b{line-height:1.25}.syopen{justify-self:start;padding:0;text-align:left}.syopen::after{content:"";position:absolute;inset:0;border-radius:20px}.syopen:focus-visible{outline:0}.syopen:focus-visible::after{outline:3px solid var(--ring);outline-offset:2px}
.sygoal{display:inline-block;width:12px;height:12px;flex:none;transform:rotate(45deg) scale(.86);background:var(--ink);border-radius:2px}
.sybar{display:inline-flex;gap:3px;flex:none}.sybar i{width:13px;height:9px;border-radius:3px;background:var(--line)}.sybar .on{background:light-dark(#2453e0,#6d8bf7)}.sybar.bad .on{background:light-dark(#c9185a,#f2558b)}
.sysview .tag,.page .syweb .tag,.syblock .tag,.syvia .tag,.link1 .tag,.syhelp .tag,.sydeg .tag{font-size:.8125rem;white-space:nowrap}
.syweb{position:relative;padding:0 clamp(38px,13%,70px) 0 clamp(64px,23%,120px);display:grid;gap:9px}.syarcs{position:absolute;left:0;top:0;pointer-events:none}.syarcs .l{fill:none;stroke-linecap:butt;opacity:.82}.syarcs .good .l{stroke:light-dark(#2453e0,#6d8bf7)}.syarcs .good .e{fill:light-dark(#2453e0,#6d8bf7)}.syarcs .bad .l{stroke:light-dark(#c9185a,#f2558b)}.syarcs .bad .e{fill:light-dark(#c9185a,#f2558b)}.syarcs g{transition:opacity .15s}.syarcs .off{opacity:.1}
.syh{margin:14px 0 0!important;font-size:1rem!important;color:var(--soft);font-weight:700}.syweb>.syh:first-of-type{margin-top:0!important}
.syn{display:flex;gap:9px;align-items:center;width:100%;min-height:48px;text-align:left;background:var(--card);border-radius:14px;padding:8px 12px;line-height:1.25;overflow-wrap:anywhere;}.syn>span{display:grid;gap:4px}.syn .small{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;line-height:1.3}.syweb>.link{justify-self:start}.syn b{font-weight:700}.syn.mine{background:var(--bg);box-shadow:inset 0 0 0 2px var(--hue,var(--ink))}
.symid{display:flex;gap:9px;align-items:center;background:var(--field);color:#fff;border-radius:14px;padding:14px;font-size:1.125rem;line-height:1.25;margin-top:6px}.symid .hue{border:2px solid #fff;width:14px;height:14px}.symid .sygoal{background:#fff}
.syr{display:grid;gap:4px}.say{color:var(--soft)}.syweb .say{display:block;padding:0 12px;border:0;background:none;line-height:1.4}
.fits{display:flex;flex-wrap:wrap;gap:4px 7px;align-items:center;font-size:.875rem;font-weight:600;margin-top:2px}
.sykey{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:.875rem;color:var(--soft);margin-top:12px}.sykey span{display:inline-flex;gap:7px;align-items:center}.sykey .k{width:20px;height:0;border-top:4px solid light-dark(#2453e0,#6d8bf7)}.sykey .bad{border-color:light-dark(#c9185a,#f2558b)}.sykey .thick{border-top-width:8px;border-color:var(--soft)}.sykey .dash{border-top:3px dashed var(--soft)}
.symap{display:grid;gap:12px}.syul{margin:4px 0 0;padding-left:20px;display:grid;gap:5px}.symap h4{margin:8px 0 0;font-size:1rem}
.sychain,.card .sychain{list-style:none;margin:6px 0 0;padding:0;display:block}.sychain li>b{display:flex;gap:9px;align-items:center;font-weight:700;line-height:1.3}.sychain li:not(.v){padding:3px 0}.sychain b::before{content:"";width:12px;height:12px;border-radius:99px;background:light-dark(#2453e0,#6d8bf7);flex:none}.sychain b:has(.hue,.sygoal)::before{display:none}
.syvia{position:relative;padding:8px 0 12px 24px;display:grid;gap:5px}.syvia::before{content:"";position:absolute;left:calc(6px - var(--w)/2);top:0;bottom:6px;width:0;border-left:var(--w) solid light-dark(#2453e0,#6d8bf7)}.syvia.dash::before{border-left-style:dashed}.syvia::after{content:"";position:absolute;left:0;bottom:-1px;border:6px solid transparent;border-bottom:0;border-top:9px solid light-dark(#2453e0,#6d8bf7)}.syvia .small{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center}
.syask{display:grid;gap:12px}.sypick{display:grid;gap:6px}.sypick label{font-weight:700}.syask>.link{justify-self:start}.sytry{display:grid;gap:8px}.sytry .chip,.sysview .chip,.syblock .chip,.syres .chip{white-space:normal;text-align:left;line-height:1.25;padding-block:8px;max-width:100%}
.syopts{display:grid}.syopt{display:grid;gap:1px;text-align:left;padding:9px 10px;min-height:48px;border-bottom:1px solid var(--line);line-height:1.3;align-content:center}.syopt span:first-child{font-weight:600;display:flex;gap:8px;align-items:center}
.syans{display:grid;gap:10px}.sydeg{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;font-weight:700}.syres>.card{background:var(--bg)}.syback{border-top:1px solid var(--line);padding-top:12px}.syb{display:flex;gap:9px;align-items:center}
.syblock{display:grid;gap:20px}.syblock .row{padding:9px 0}.symeter{display:flex;gap:10px;align-items:center;font-size:.875rem;font-weight:600;margin-top:4px}.symeter .meter{flex:1;max-width:160px}.symeter>span:last-child{flex:none}.syclash{display:block;text-align:left;line-height:1.4;width:100%}.sypic{height:min(56vh,420px)}.sypic[hidden]{display:none}
.sykind{margin-top:-8px}.syload{min-height:40vh}.sysmore>div{display:grid;gap:14px}`; document.head.append(s); })();
