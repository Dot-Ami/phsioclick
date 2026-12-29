// Dot Body: the screens that keep issues apart. All issues, one issue in its own space, today's sessions, and what issues share.
// app.js hands over what these screens need (A). more.js has the pieces of one issue (chart, ranking, checks). web.js finds the overlap.
// ---------- which routine goes on which day ----------
// Pure: it knows days as numbers, routines and what was really done, and nothing about screens. The rules:
// a routine is due after its own rest days, counted from its own last session. Routines that share a loading move go on one day, and the move is done once.
// Others that load the same muscle take turns: that muscle always gets a free day after a day it worked. Who waited once already may join the others that day.
// Whoever is still kept from it after two days gets the next day: what would load the same muscle today waits for that one (hold).
// A sore spot comes before a goal: an issue never waits for a goal, only once in a while for one that got no day at all for four days.
// A routine of easy moves for every day (easy) is never put off and puts nobody off. Then who was put off longest goes first; with a tie they take turns by date.
// What is offered in the morning stays offered all day, in whatever order it gets done.
// A day that is full (min: the minutes of each routine) hands on what shares no muscle with the rest of that day, so the two days of the rhythm carry about the same.
// list: { id, gap, min, from, easy, goal, off, skip (left out today), moves: [{ id, s: ['l', 'r'] }] }. sess: { id, d, moves }. groups(move): the muscles it works hard.
window.DAYS = (() => {
  const num = iso => Math.round(Date.parse(iso + 'T00:00:00Z') / 864e5), iso = n => new Date(n * 864e5).toISOString().slice(0, 10);
  const load = (moves, groups) => new Set(moves.flatMap(m => groups(m.id).flatMap(g => m.s.map(s => `${g}|${s}`))));
  const same = (p, q) => p.hard.filter(m => q.hard.some(n => n.id === m.id && n.s.some(s => m.s.includes(s)))).map(m => m.id), share = (p, q) => [...p.load].some(k => q.load.has(k));
  function start(list, sess, groups, today) {
    const L = list.map(r => { const hard = r.moves.filter(m => groups(m.id).length); return { ...r, hard, load: load(hard, groups), from: num(r.from) }; }), easy = new Set(L.filter(r => r.easy).map(r => r.id)), at = new Map();
    const add = (id, d, moves) => { (at.get(d) || at.set(d, []).get(d)).push({ id, load: easy.has(id) ? new Set() : load(moves, groups) }); }; for (const s of sess) add(s.id, num(s.d), s.moves); return { L, at, add, waits: new Map(), not: new Map(), T: num(today) };
  }
  const by = (S, d, k) => (S.at.get(d) || []).find(x => x.load.has(k)), last = (S, id, d) => { let m = null; for (const [k, l] of S.at) if (k <= d && (m == null || k > m) && l.some(x => x.id === id)) m = k; return m; };
  // More than 40 minutes or more than three sessions is a lot for one day. What shares no muscle with the others can go tomorrow, when that evens out the two days. Those that share muscles, also through a third one, stay together: else that third one would never find a day. From then on they take the days in turns by themselves.
  // Goals go first: something with a sore spot in it moves only when no goal stays behind on its own. An issue that waited already is not put off for this.
  // join: a goal that waited comes along on the day of another one that works the same muscles, up to this many minutes.
  const FULL = { min: 40, n: 3, join: 50, cap: 60 };
  function spread(S, d, out, on, did) {
    if (!S.L.some(r => r.min)) return; const tie = (p, q) => share(p, q) || same(p, q).length > 0, sum = l => l.reduce((s, r) => s + (r.min || 0), 0), goes = S.L.filter(r => did.includes(r) || out.get(r.id)?.k === 'go'); let a = sum(goes); if (a <= FULL.min && goes.length <= FULL.n) return;
    const next = S.L.filter(r => { if (r.off) return false; if (r.easy) return true; if (goes.includes(r)) return false; const x = out.get(r.id), l = last(S, r.id, d); return x ? x.why === 'pace' || x.why === 'rest' && !goes.some(q => share(q, r)) : l != null && l + r.gap === d + 1; }), left = S.L.filter(r => !r.easy && !r.off), sets = [], many = new Set(); let b = sum(next);
    while (left.length) { const k = [left.shift()]; for (let i = 0; i < k.length; i++) for (const r of left.filter(r => tie(k[i], r))) { k.push(r); left.splice(left.indexOf(r), 1); } const g = k.filter(r => goes.includes(r)); if (k.length > 1) k.forEach(r => many.add(r)); if (g.length) sets.push({ k: g, m: sum(g), i: S.L.indexOf(g[0]), sore: g.some(r => !r.goal), ok: g.every(r => !did.includes(r) && !(S.waits.get(r.id) > (r.goal ? 2 : 0))) && !k.some(r => next.includes(r)) }); }
    const put = (r, not) => { out.set(r.id, { k: 'wait', why: 'full', on: [], ...(not ? { not } : {}) }); on.splice(on.indexOf(r), 1); };
    for (;;) { const x = sets.filter(x => x.ok && b + x.m < a && !(x.sore && sets.some(y => !y.sore))).sort((p, q) => Math.max(a - p.m, b + p.m) - Math.max(a - q.m, b + q.m) || q.i - p.i)[0]; if (!x) break; sets.splice(sets.indexOf(x), 1); a -= x.m; b += x.m; x.k.forEach(r => put(r)); }
    // Still too much, and nothing of it can go tomorrow: goals take turns, so that one day does not carry them all. One goal always goes, and one that waited four days too. One that shares muscles with others keeps their rhythm: not tomorrow, but the day after.
    const held = new Set([...out.values()].filter(x => x.why === 'turn' || x.why === 'hold').map(x => x.by)), w = r => S.waits.get(r.id) || 0, gs = on.filter(r => r.goal && !r.easy && !did.includes(r) && !held.has(r.id) && w(r) < 4).sort((p, q) => w(p) - w(q) || q.min - p.min);
    while (a > FULL.cap && gs.length && on.filter(r => r.goal).length > 1) { const r = gs.shift(); put(r, many.has(r) ? d + 1 : 0); a -= r.min || 0; }
  }
  // One day: who goes, who waits and why. What was offered that morning stays as it was while it gets done; only a session nobody offered changes the day.
  function day(S, d) {
    const had = S.at.get(d); if (!had) return morning(S, d); const Z = { ...S, at: new Map(S.at) }; Z.at.delete(d); const m = morning(Z, d), did = new Set(had.map(x => x.id)); if ([...did].some(id => m.get(id)?.k !== 'go')) return morning(S, d);
    for (const id of did) m.delete(id); for (const x of m.values()) if (x.by && did.has(x.by)) x.did = true; return m;
  }
  function morning(S, d) {
    const out = new Map(), did = S.L.filter(r => (S.at.get(d) || []).some(x => x.id === r.id)), on = did.filter(r => !r.easy), now = new Set((S.at.get(d) || []).flatMap(x => [...x.load])), w = r => S.waits.get(r.id) || 0;
    const due = S.L.filter(r => !r.off && !(r.skip && d === S.T) && !did.includes(r) && r.from <= d).map(r => ({ r, l: last(S, r.id, d) })).filter(x => x.l == null || d - x.l >= x.r.gap).map(x => ({ ...x, i: S.L.indexOf(x.r), over: x.l == null ? d - x.r.from : d - x.l - x.r.gap })), n = S.L.length;
    for (const x of due.filter(x => S.not.get(x.r.id) === d)) { due.splice(due.indexOf(x), 1); out.set(x.r.id, { k: 'wait', why: 'pace', on: [] }); }
    const late = r => w(r) >= (r.goal ? 4 : 2); due.sort((a, b) => !!a.r.goal - !!b.r.goal || late(b.r) - late(a.r) || w(b.r) - w(a.r) || b.over - a.over || (a.i + d) % n - (b.i + d) % n);
    const hold = due.map(x => x.r).filter(r => !r.easy && late(r) && [...r.load].some(k => by(S, d - 1, k) && !now.has(k)));
    const first = (o, r) => o !== r && share(o, r) && (!late(r) || w(o) > w(r) && !(o.goal && !r.goal)); // of two that got no day for long, the one that waits longest
    let min = did.reduce((s, r) => s + (r.min || 0), 0), joined = 0; for (let more = 1; more;) { more = 0; for (const { r } of due) { // again when somebody new goes: what loads a muscle today anyway can take another one along
      if (r.easy) { out.set(r.id, { k: 'go' }); continue; } if (out.get(r.id)?.k === 'go') continue;
      const y = [...r.load].filter(k => by(S, d - 1, k) && !now.has(k)), x = on.find(o => share(o, r) && !same(o, r).length), h = hold.find(o => first(o, r));
      if (y.length) { out.set(r.id, { k: 'wait', why: 'rest', by: by(S, d - 1, y[0]).id, on: y }); } else if (h) out.set(r.id, { k: 'wait', why: 'hold', by: h.id, on: [...r.load].filter(k => h.load.has(k)) }); else if (x && (w(r) < 1 || r.goal && w(r) < 4 && joined && min + (r.min || 0) > FULL.join)) out.set(r.id, { k: 'wait', why: 'turn', by: x.id, did: did.includes(x), on: [...r.load].filter(k => x.load.has(k)) });
      else { out.set(r.id, { k: 'go' }); on.push(r); min += r.min || 0; if (x) joined = 1; for (const k of r.load) now.add(k); more = 1; }
    } }
    spread(S, d, out, on, did);
    for (const r of on) if (out.has(r.id)) out.get(r.id).with = on.filter(o => o !== r && same(o, r).length).map(o => ({ id: o.id, moves: same(o, r) }));
    return out;
  }
  const close = (S, m) => { for (const r of S.L) { const x = m.get(r.id); S.waits.set(r.id, x?.k === 'wait' ? (S.waits.get(r.id) || 0) + 1 : 0); if (x?.not) S.not.set(r.id, x.not); else S.not.delete(r.id); } };
  // From today on, when everything that is offered gets done (or all but `skip`): the day this one is offered, and who puts it off tomorrow as well.
  function ahead(S, id, skip) {
    const Z = { ...S, at: new Map([...S.at].map(([k, l]) => [k, [...l]])), waits: new Map(S.waits), not: new Map(S.not) }; let by = null;
    for (let d = Z.T; d < Z.T + 7; d++) { const m = day(Z, d), x = m.get(id); if (d > Z.T && x?.k === 'go') return { d: iso(d), by }; if (d === Z.T + 1 && x) by = x.by; close(Z, m); for (const r of Z.L) if (m.get(r.id)?.k === 'go' && r.id !== skip) Z.at.set(d, [...(Z.at.get(d) || []), { id: r.id, load: r.easy ? new Set() : r.load }]); } return { d: null, by };
  }
  // How often each one really comes when all that is offered gets done: the days between two sessions, and who it takes turns with. Its own rest days are only the shortest gap.
  function pace(S) {
    const Z = { ...S, at: new Map([...S.at].map(([k, l]) => [k, [...l]])), waits: new Map(S.waits), not: new Map(S.not) }, days = new Map(), by = new Map(), out = new Map();
    for (let d = Z.T; d < Z.T + 26; d++) { const m = day(Z, d); close(Z, m); for (const r of Z.L) { const x = m.get(r.id); if (x?.k === 'go') Z.at.set(d, [...(Z.at.get(d) || []), { id: r.id, load: r.easy ? new Set() : r.load }]); if (x?.k === 'go' || (Z.at.get(d) || []).some(y => y.id === r.id)) days.set(r.id, [...(days.get(r.id) || []), d]); else if (x?.by) by.set(r.id, x.by); } }
    for (const r of Z.L) { const l = days.get(r.id) || [], n = l.length > 2 ? Math.round((l.at(-1) - l[0]) / (l.length - 1)) : 0; if (n > r.gap) out.set(r.id, { n, by: by.get(r.id) || null }); } return out;
  }
  // Today. For one that waits or rests: next, the day its turn comes. When that hangs on another one (then), alt is the day when that one is left out.
  function plan(list, sess, groups, today) {
    const S = start(list, sess, groups, today); for (let d = S.T - 21; d < S.T; d++) close(S, day(S, d)); const m = day(S, S.T);
    for (const r of S.L) if (!r.off && !m.has(r.id)) m.set(r.id, { k: 'rest' }); // its own rest days, or done today
    for (const [id, x] of m) if (x.k !== 'go') { const a = ahead(S, id), then = x.why === 'turn' && !x.did ? x.by : a.by; x.next = a.d; if (then && m.get(then)?.k === 'go') { const b = ahead(S, id, then).d; if (b && b < a.d) { x.then = then; x.alt = b; } } } let p = null; m.pace = () => p ||= pace(S); return m;
  }
  return { plan, num, iso };
})();
window.SPACES = (A, MORE) => {
const goal = id => A.goals?.byId(id) || null, goalsOn = () => A.goals?.on() || [];
const { h, cap, nice, toast, W, REGIONS, MOVES, $ } = A, M = window.MEM, P = window.PAT, T = window.THINK, WEB = () => window.WEB, AT = window.ATLAS, S = 'http://www.w3.org/2000/svg';
const low = s => s ? s[0].toLowerCase() + s.slice(1) : s, all = () => A.rec.complaints, live = () => all().filter(c => c.status !== 'gone'), ago = d => M.ago(d);

// ---------- each issue keeps one colour, always with its name next to it ----------
const HUES = [['#00b894', '#00a888'], ['#f47230', '#e76624'], ['#6a4ce2', '#9887ef'], ['#ee7fac', '#e24d8b'], ['#257de0', '#338ced'], ['#008a17', '#0aac23']], GLOW = ['#00d9b0', '#ff8a3c', '#8f68ff', '#ff86bd', '#58a9ff', '#35d24c'];
// A gone issue keeps its colour too, so a new one does not take it: when the old one comes back, no two look the same.
function hues() { const gl = A.goals?.all() || [], l = [...live(), ...all().filter(c => c.status === 'gone')], free = x => HUES.findIndex((_, k) => !x.some(c => c.hue === k)); for (const c of l) if (c.hue == null) { const k = free([...l, ...gl]); const n = free([...live(), ...gl]); c.hue = k >= 0 ? k : n >= 0 ? n : l.filter(x => x.hue != null).length % HUES.length; } }
const hueOf = c => (c?.hue ?? 0) % HUES.length, hue = c => c ? `--hue:light-dark(${HUES[hueOf(c)].join(',')})` : '', solid = c => GLOW[hueOf(c)];
// The one name of an issue, on every screen, card and routine: the spot and its side. Two in one spot get a difference: front or back, inner or outer, else a number. One that is gone says its month.
const MANY = { foot: 'feet', calf: 'calves', 'inner thigh': 'inner thighs', 'side of the belly': 'sides of the belly', 'side of the chest': 'sides of the chest', 'side of the back': 'sides of the back', fingers: 'hands', toes: 'feet' }, ONE = /^(neck|neck and shoulder|chest|breastbone|belly|low back|mid back|middle back|upper back|tailbone|ribs)$/;
const base = x => cap(x.side === 'both' ? ONE.test(x.n) ? x.n : `both ${MANY[x.n] || x.n + 's'}` : `${x.side ? x.side + ' ' : ''}${x.n}`);
let nameKey = '', names = new Map();
function short(c) {
  const l = all().includes(c) ? all() : [...all(), c], key = JSON.stringify(l.map(o => [o.id, o.title, o.region, o.side, o.zones, o.spot, o.foottop, o.at, o.status === 'gone'])); if (key !== nameKey) {
    nameKey = key; names = new Map(); const by = {}; for (const o of l) { const x = W.spotAt(o); (by[base(x)] ||= []).push({ o, d: x.d, off: o.status === 'gone' }); }
    for (const [n, g] of Object.entries(by)) { const on = g.filter(x => !x.off), ds = on.map(x => x.d), used = new Set(on.length > 1 && ds.every(Boolean) && new Set(ds).size === ds.length ? on.map(x => names.set(x.o.id, `${n}, ${x.d}`) && x.o.id) : []); let k = 0;
      for (const x of on) if (!used.has(x.o.id)) names.set(x.o.id, ++k > 1 ? `${n} ${k}` : n);
      for (const x of g) if (x.off) names.set(x.o.id, g.length > 1 && x.o.at ? `${n}, ${M.date(x.o.at).toLocaleDateString('en-US', { month: 'long' })}` : n); } }
  return names.get(c.id) || base(W.spotAt(c));
}
// "aching and weak": what the title says after the place. `full` is for screen readers and for a list of two in one spot.
const feels = c => String(c.title || '').split(',').slice(1).join(',').trim(), full = c => [short(c), feels(c)].filter(Boolean).join(', ');
// "your left shoulder", "your knees": the name inside a sentence.
// On both sides it is more than one thing: "both your Achilles tendons", and the words around it follow (is/are, it/they, its/their).
const plural = c => c?.side === 'both' && /^Both /.test(short(c)), yours = (c, my = 'your') => c ? plural(c) ? `both ${my} ${low(short(c)).replace(/^both /, '')}` : `${my} ${low(short(c))}` : `${my} body`;
P.name = short; const painNow = c => M.lastGiven(A.rec, c)?.n ?? '';
const person = () => h('button', { class: 'you', 'aria-label': 'About you: your record', onclick: () => A.go('record') }, icon('M12 12.5a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4zM4 20.5c.9-3.8 4-5.6 8-5.6s7.1 1.8 8 5.6'));
const icon = d => { const s = document.createElementNS(S, 'svg'), p = document.createElementNS(S, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; };
const top = (t, sub) => h('div', { class: 'stop1' }, h('div', {}, h('h1', {}, t), sub && h('p', { class: 'small' }, sub)), person());
const dot = c => h('i', { class: 'hue', style: hue(c), 'aria-hidden': 'true' });
const put = (id, kids) => { const r = $('#' + id), keep = r.scrollTop; MORE.steady(r, () => r.replaceChildren(h('div', { class: 'pad' }, ...kids)), 'h1, h2, h3'); r.scrollTop = keep; };

// ---------- a warning that stands ----------
// One strip on top of Body, Issues, Today and every page of an issue, for as long as the warning is open. Its button lands on the warning itself.
const LV = () => window.KNOW.LEVELS;
function warn() {
  const x = A.rec.stop, o = A.byId(x?.cid) ? x.cid : x?.room; A.go('coach', o && (o === 'gen' || A.byId(o)) ? o : undefined); const land = () => { const l = $('#log'), e = [...l.querySelectorAll('.stop')].at(-1); if (e) l.scrollTop = e.offsetTop - l.offsetTop - 14; }; requestAnimationFrame(() => requestAnimationFrame(land));
}
// One question about something that can't wait holds every session, so it stands on top of Today, Issues and Goals.
const redStrip = c => h('button', { class: 'strip calm red1', onclick: () => A.openRed(c) }, icon('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5v5.6M12 16.2v.2'), h('span', {}, h('b', {}, 'One question comes first'), h('span', {}, `It is about ${yours(c)}, and about something that can’t wait. All sessions wait for it.`)), h('span', { class: 'to' }, 'Answer'));
// `all`: on a list of issues it also says that every session waits.
function strip(all) {
  const x = A.rec.stop; if (A.stopActive()) { const c = A.byId(x.cid) || A.byId(x.room), more = x.also?.length || 0; return h('button', { class: 'strip', 'aria-label': `Open warning: ${LV()[x.level].title}. See the warning`, onclick: warn }, icon('M12 3.5L2.5 20h19zM12 10v4.6M12 17.4v.2'), h('span', {}, h('b', {}, LV()[x.level].title), h('span', {}, `${[c ? `From ${yours(c)}` : x.src === 'record' ? 'From your record' : 'From what you told me', more && `and ${more} more`].filter(Boolean).join(', ')}${all && A.blocked() ? '. All sessions wait.' : ''}`)), h('span', { class: 'to' }, 'See it')); }
  if (A.wholeOpen()) return h('button', { class: 'strip calm', onclick: A.whole }, icon('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5v5.6M12 16.2v.2'), h('span', {}, h('b', {}, 'One question comes first'), h('span', {}, A.wholeSay() || 'It is about you as a whole, so every session waits for it.')), h('span', { class: 'to' }, 'Answer'));
  if (all && A.redWait()) return redStrip(A.redWait());
  return A.rec.hold ? h('button', { class: 'strip calm', onclick: () => A.go('today') }, icon('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 8.5v7M14.5 8.5v7'), h('span', {}, h('b', {}, 'You were told to wait'), h('span', {}, 'No sessions until they say you can start.')), h('span', { class: 'to' }, 'Open')) : null;
}

// ---------- which day it is for a routine ----------
// Everything that says "today", "tomorrow" or "done" comes from here, so no two screens disagree.
const sessions = r => A.rec.sessions.filter(s => (s.cid || null) === (r.cid || null)), today1 = l => l.filter(s => s.at.slice(0, 10) === M.day()), doneToday = r => today1(sessions(r)).length > 0, gapOf = r => /every day/i.test(r.days || '') ? 1 : 2;
const lastOf = r => sessions(r).at(-1)?.at.slice(0, 10), due = r => { const l = lastOf(r); return !l || ago(l) >= gapOf(r); }, nextDay = (r, x) => { if (x?.next) return x.alt ? `${dayWord(x.next)}, or ${dayWord(x.alt)} if you skip ${ofIssue(x.then)} today` : dayWord(x.next); const n = gapOf(r) - ago(lastOf(r)); return n <= 1 ? 'tomorrow' : `on ${M.date(M.plus(M.day(), n)).toLocaleDateString('en-US', { weekday: 'long' })}`; };
const minutes = r => Math.max(2, Math.round(r.items.reduce((s, x) => s + (x.sets || 1) * ((x.secs + (x.walk || 0) || (x.reps || 10) * 3.5) * (x.side === 'each' ? 2 : 1) + 20), 0) / 60)), moves = r => `${r.items.length} move${r.items.length === 1 ? '' : 's'}`, begin = id => { const at = A.here(); A.go('routine', id); A.startRoutine(at); };
const count = r => { const all = sessions(r).length, n = A.rec.sessions.filter(s => s.rid === r.id).length, t = n => n === 1 ? 'once' : `${n} times`; return !all ? 'Not done yet.' : n === all ? `Done ${t(n)}.` : n ? `Done ${t(n)} with this one, ${all} in all.` : `This one not yet, ${all} session${all === 1 ? '' : 's'} before it.`; };
// How often it comes, in words. Two that work the same muscles take turns, so each of them comes less often than its own rhythm says.
const daysSay = r => { const p = turns().pace?.().get(r.cid || 'gen'); return p ? `About every ${p.n} days${p.by ? `, in turns with ${ofIssue(p.by)}` : ''}` : r.days; };
// The line on Today when the day is full and some of it can wait.
const fullSay = () => { const n = A.blocked() ? 0 : [...turns()].filter(([id, x]) => { const r = plansOn().find(y => y[0] === id)?.[1]; return x.why === 'full' && r && when(r).k === 'wait'; }).length; return n ? `That is a lot for one day. ${['One', 'Two', 'Three', 'Four', 'Five'][n - 1] || n} of these can wait${[...turns()].some(([, x]) => x.why === 'full' && x.next && dayWord(x.next) !== 'tomorrow') ? '' : ' until tomorrow'}.` : lotToday() ? 'That is a lot for one day. You can leave one out. It comes again.' : ''; };
// Still a lot, but nothing in it can go tomorrow without working the same muscles two days in a row.
const lotToday = () => { if (A.blocked()) return false; const l = plansOn().map(x => x[1]).filter(r => ['due', 'half', 'done'].includes(when(r).k)); return l.length > 1 && l.some(r => when(r).k === 'due') && l.reduce((s, r) => s + minutes(least(r)), 0) > 60; };
// The day plan (DAYS, above), once per drawing: it is asked for on every card.
let turnsNow = null, drawing = 0; const drawn = f => (...a) => { if (!drawing++) turnsNow = null; try { return f(...a); } finally { if (!--drawing) turnsNow = null; } };
const turns = () => drawing ? turnsNow ||= dayPlan() : dayPlan();
// The muscles a new exercise works hard. The older ones have theirs in the web of the body (webdata.js).
let grp = null; const hardOf = id => { if (!['strength', 'power'].includes(window.KB?.tags[id]?.kind) || !window.KB.plus.has(id)) return []; grp ||= new Map(window.WEBDATA.P.map(p => [p[0].replace(/\*$/, ''), p[2]])); return (window.MOVEINFO[id]?.main || []).map(n => grp.get(n.replace(/\*$/, ''))).filter(Boolean); };
function dayPlan() {
  const WD = window.WEBDATA, groups = id => [...new Set(WD?.M?.[id] ? WD.M[id].map(i => WD.P[i][2]) : hardOf(id))], both = ['l', 'r'], sides = (id, c) => groups(id).length ? sideSet(id, c) : both, R = A.rec.routines;
  const l = [...live().filter(c => A.routineOf(c)).map(c => ({ c, r: A.routineOf(c), id: c.id })), ...(R.gen ? [{ c: null, r: R.gen, id: 'gen' }] : []), ...goalsOn().filter(g => R[g.id]).map(g => ({ c: null, r: R[g.id], id: g.id }))], of = x => (Array.isArray(x) ? x : []).filter(y => y && y.id);
  const list = l.map(({ c, r, id }) => ({ id, goal: !c, gap: gapOf(r), min: minutes(least(r)), easy: gapOf(r) === 1, skip: r.skip === M.day(), from: r.at || M.day(), off: !!A.pauseOf(id) || !!(c && A.swapOf(id)), moves: of(r.items).map(x => ({ id: x.id, s: sides(x.id, c) })) }));
  const done = (id, d, res) => ({ id, d, moves: of(res).map(x => ({ id: x.id, s: sides(x.id, A.byId(id)) })) }), sess = [...A.rec.sessions.map(s => done(s.cid || 'gen', s.at.slice(0, 10), s.res)), ...l.filter(x => A.partOf(x.r)?.res.length).map(x => done(x.id, M.day(), A.partOf(x.r).res))];
  try { return window.DAYS.plan(list, sess, groups, M.day()); } catch (e) { console.error('day plan', e); return new Map(); }
}
// The muscles of a reason in plain words: "thighs", "left shoulder".
const MUSC = { front_thigh: 'thigh', glute_max: 'buttock', side_glutes: 'hip', hamstrings: 'hamstring', low_back: '=low back', calf_big: 'calf', calf_deep: 'calf', chest: '=chest', triceps: 'arm', forearm: 'forearm', lats: '=upper back', middle_trap: '=upper back', rear_deltoid: 'shoulder', front_deltoid: 'shoulder', side_deltoid: 'shoulder', rotator_cuff: 'shoulder', infraspinatus: 'shoulder' };
function worked(on) {
  const g = new Map(); for (const k of on) { const [m, s] = k.split('|'), n = MUSC[m]; if (n) (g.get(n) || g.set(n, new Set()).get(n)).add(s); } const l = [...g].slice(0, 2).map(([n, s]) => n[0] === '=' ? { n: n.slice(1), one: 1 } : s.size > 1 ? { n: MANY[n] || n + 's' } : { n: `${s.has('l') ? 'left' : 'right'} ${n}`, one: 1 });
  return l.length ? { n: W.and(l.map(x => x.n)), one: l.length === 1 && l[0].one } : { n: 'muscles' };
}
const dayWord = iso => iso === M.plus(M.day(), 1) ? 'tomorrow' : `on ${M.date(iso).toLocaleDateString('en-US', { weekday: 'long' })}`, ofIssue = id => id === 'gen' ? 'your full body routine' : goal(id) ? A.goals.yours(goal(id)) : yours(A.byId(id)), forIt = id => id === 'gen' ? ofIssue(id) : goal(id) ? `the plan for ${ofIssue(id)}` : plural(A.byId(id)) ? `the routine for ${ofIssue(id)}` : `${ofIssue(id)} routine`;
// Why it waits and when its turn comes, as the plan has it. Two days when the second one hangs on what gets done today.
function waitSay(x) {
  const m = worked(x.on), day = x.next ? dayWord(x.next) : 'soon', rest = when => `Your ${m.n} worked ${when} in ${forIt(x.by)}, so ${m.one ? 'it gets' : 'they get'} a day off`;
  if (x.why === 'full') return `This one can wait until ${x.next && dayWord(x.next) !== 'tomorrow' ? dayWord(x.next).replace('on ', '') : 'tomorrow'}. Together with the others it is a lot for one day.`;
  if (x.why === 'turn' && !x.did) return `${cap(ofIssue(x.by))} ${plural(A.byId(x.by)) ? 'go' : 'goes'} first today, because both work your ${m.n}. This one comes ${day}${x.alt ? `, or ${dayWord(x.alt)} if you skip that` : ''}.`;
  if (x.why === 'pace') return `Its turn is ${day}. It works some of the same muscles as your others, so it keeps their days.`;
  if (x.why === 'hold') return `${cap(ofIssue(x.by))} ${plural(A.byId(x.by)) ? 'have' : 'has'} waited longest and ${plural(A.byId(x.by)) ? 'come' : 'comes'} next. Both work your ${m.n}, so ${m.one ? 'it rests' : 'they rest'} today. This one comes ${day}.`;
  return x.alt ? `${rest(x.did ? 'today' : 'yesterday')}. Its turn is ${day}, or ${dayWord(x.alt)} if you skip ${ofIssue(x.then)} today.` : `${cap(day)}. ${rest(x.did ? 'today' : 'yesterday')}${x.did ? ' first' : ''}.`;
}
// The old routine rests: its questions are open again, something changed since it was made, or a new one waits for an answer.
const NEW = { ask: { say: 'It waits for a few questions about this one.', b: 'Answer them' }, look: { say: 'Something changed since this routine was made, so I work it out again first.', b: 'See the new one' }, plan: { say: 'Your new routine is ready. The old one waits until you take it or keep the old one.', b: 'Look at the new one' } };
// "1 of 3 moves done", when the only session of today was cut short.
const cutToday = r => { const l = today1(sessions(r)), s = l.at(-1); return s && l.every(s => s.of > s.res.length) ? `${s.res.length} of ${s.of} moves done` : ''; };
// Where one routine stands today. k: new (a new plan comes first), stop, half (put off in the middle), pause, done, wait (another issue took the day), rest, due.
function when(r) {
  const c = A.byId(r.cid), gl = goal(r.cid), id = c || gl ? r.cid : 'gen', p = A.pauseOf(id), w = turns().get(id); if (c?.status === 'gone') return { k: 'gone', say: 'This issue is gone, so its routine rests.' }; if (gl && gl.st !== 'on') return { k: 'gone', say: 'You reached this goal, so its plan rests.' };
  if (A.blocked()) return { k: 'stop', p, say: 'Waits until the warning is checked.' }; const sw = c && !doneToday(r) && (!p || p.k === 'change') && A.swapOf(c.id); if (sw) return { k: 'new', ...NEW[sw.k] }; const half = !p && A.partOf(r); if (half) return { k: 'half', say: `${half.res.length} of ${r.items.length} moves done today.` }; const rounds = r.per > 1 && !p && !cutToday(r) ? today1(sessions(r)).length : 0; if (rounds && rounds < r.per) return { k: 'done', p, cut: '', more: `${rounds} of ${r.per}`, say: `Done ${rounds} of about ${r.per} for today. The next one in a few hours.` }; if (gl && doneToday(r) && onlyShared(r)) return { k: 'rest', p, say: sharedDay(r, w) }; if (doneToday(r)) return { k: 'done', p, cut: cutToday(r), say: `${cutToday(r) || 'Done'} today. ${p ? `Now it is paused. ${pausedBy(p)}` : `Next one ${nextDay(r, w)}.`}` }; if (p) return { k: 'pause', p, say: `Paused. ${pausedBy(p)}` };
  if (r.skip === M.day() && w?.k === 'rest') return { k: 'rest', say: `Not today, as you said. Next one ${nextDay(r, w)}.` };
  if (!due(r)) return { k: 'rest', say: `Rest day. Next one ${nextDay(r, w)}.` }; if (w?.k === 'wait') return { k: 'wait', w, say: waitSay(w) };
  // A session of another issue that is still open has had every move of this one: nothing is left here today.
  const d = doneFor(r); if (r.items.length && r.items.every(x => d.get(x.id) && !d.get(x.id).left)) return gl ? { k: 'rest', all: 1, p: null, say: sharedDay(r, w) } : { k: 'done', all: 1, p: null, cut: '', say: `Its moves are done for today, with ${owners(r, d)}.` };
  return { k: 'due', r, with: w?.with || [], say: `${daysSay(r)}.` };
}
const pausedBy = p => p.id && MOVES[p.id] && !p.say.toLowerCase().includes(MOVES[p.id].name.toLowerCase()) ? `${MOVES[p.id].name}: ${low(p.say)}` : p.say;
// Whose sessions had the moves of this one today: every one of them, not only the first.
const owners = (r, d = doneFor(r), l = r.items) => W.and([...new Set(l.map(x => d.get(x.id)?.by).filter(Boolean))].map(ofIssue));
// A goal is not "Done" today because another session had the same moves. Its exercises count, and its own main thing may still be open.
const onlyShared = r => today1(sessions(r)).every(s => s.res.length && s.res.every(x => x.by)), sharedDay = (r, w) => `Its exercises are done for today, with ${owners(r)}.${lastOf(r) === M.day() ? ` Next session ${nextDay(r, w)}.` : ''}`;
// The sides a move is done on for one issue.
const sideSet = (id, c) => { const K = window.KNOW, s = MOVES[id] ? K.itemFor(id, K.DOSE.medium, c).side : ''; return s === 'left' ? ['l'] : s === 'right' ? ['r'] : ['l', 'r']; };
// The moves of a routine that another issue's session already had today. They are done once and count for both. left: the side that is still open.
function doneFor(r) {
  const me = r.cid || 'gen', out = new Map(), l = [...today1(A.rec.sessions).map(s => ({ id: s.cid || 'gen', res: s.res })), ...Object.entries(A.rec.routines).filter(([, o]) => A.partOf(o)).map(([k, o]) => ({ id: k, res: A.partOf(o).res }))].filter(s => s.id !== me && (s.id === 'gen' || A.byId(s.id) || goal(s.id)));
  for (const x of r.items) { const need = sideSet(x.id, A.byId(r.cid)), had = new Set(); let by = null, felt = 'fine'; for (const s of l) for (const y of s.res || []) if (y.id === x.id && !y.by) { by ??= s.id; for (const z of sideSet(x.id, A.byId(s.id))) had.add(z); if (FELTS.indexOf(y.felt) > FELTS.indexOf(felt)) felt = y.felt; }
    const open = need.filter(z => !had.has(z)); if (by && open.length < need.length) out.set(x.id, { by, felt, ...(open.length ? { left: open[0] === 'l' ? 'left' : 'right' } : {}) }); } return out;
}
const FELTS = ['fine', 'some', 'bad'], withIt = d => `Done today with ${ofIssue(d.by)}`, stillTo = (r, d = doneFor(r)) => ({ ...r, items: r.items.filter(x => !d.get(x.id) || d.get(x.id).left) });
// A move that stands in two plans is done once and counts for both, so it is done with the smallest amount either of them allows: what a sore spot can take today holds wherever that move is done, and both plans show it.
// These are copies. Every plan keeps its own amount and goes back to it when the other one ends. less: the plan that asks for less.
const plansOn = () => [...live().map(c => [c.id, A.routineOf(c)]), ['gen', A.rec.routines.gen], ...goalsOn().map(g => [g.id, A.rec.routines[g.id]])].filter(x => x[1]);
function least(r) {
  const me = r.cid || 'gen', others = plansOn().filter(([id]) => id !== me); let n = 0; if (!others.length) return r;
  const items = r.items.map(x => { let y = x; for (const [id, o] of others) { const z = o.items.find(q => q.id === x.id); if (z && sideSet(x.id, A.byId(me)).some(s => sideSet(x.id, A.byId(id)).includes(s))) for (const k of ['sets', 'reps', 'secs']) if (y[k] && z[k] && z[k] < y[k]) y = { ...y, [k]: z[k], less: id }; } if (y !== x) n++; return y; }); return n ? { ...r, items } : r;
}
// What goes when an issue is deleted, for its own page and for the chat.
const delSay = c => `Its chat, pain numbers, checks, routine and story lines go too.${A.staysSay(c)} If it only got better, use “It is gone”, so I can still learn from it.`;
const lessSay = x => x.less ? `The smaller amount, because it is in ${forIt(x.less)} too.` : '';
// What is left of a routine today, the one count for every screen: the moves another session already had are out, and shared ones have their smallest amount.
const leftToday = (r, t = when(r)) => least(t.k === 'due' ? stillTo(r) : r);
// "2 moves left, about 3 minutes"
const size = (r, t = when(r), word = 'move') => { const o = leftToday(r, t), n = o.items.length; return `${n} ${word}${n === 1 ? '' : 's'}${n < r.items.length ? ' left' : ''}, about ${minutes(o)} minutes`; };
// What a card says about the moves that are done already.
const sharedSay = (r, d) => { const l = r.items.filter(x => d.get(x.id) && !d.get(x.id).left); return l.length ? `${W.and(l.map((x, i) => i ? low(MOVES[x.id].name) : MOVES[x.id].name))}: done today with ${owners(r, d, l)}, so ${l.length > 1 ? 'they count' : 'it counts'} here too.` : ''; };
// Something waits on Today: a session that can start now, or a question about this morning.
const todo = () => !A.blocked() && (!!A.redWait() || mornings().length > 0 || [...live(), ...goalsOn()].map(A.routineOf).concat(A.rec.routines.gen).some(r => r && ['due', 'half', 'new'].includes(when(r).k)));

// ---------- the morning after ----------
// Asked once per session, from the next day on, and before that routine goes on. After ten days nobody remembers, so it is let go.
const morning = r => { const s = r && A.rec.sessions.filter(s => s.rid === r.id).at(-1), n = s ? ago(s.at.slice(0, 10)) : 0; return s && !s.next && n >= 1 && n <= 10 ? s : null; };
const mornings = () => A.blocked() ? [] : [...live(), null, ...goalsOn()].map(c => ({ c, r: c ? A.routineOf(c) : A.rec.routines.gen })).filter(x => morning(x.r));
const morningQ = (c, s) => { if (c?.goal) { const n = ago(s.at.slice(0, 10)); return n === 1 ? `How was your body this morning after yesterday’s session for “${A.goals.title(c)}”?` : `How was your body the morning after your session for “${A.goals.title(c)}” on ${M.date(s.at.slice(0, 10)).toLocaleDateString('en-US', { weekday: 'long' })}?`; } const n = ago(s.at.slice(0, 10)), be = plural(c) ? 'were' : 'was'; return n === 1 ? `How ${be} ${yours(c)} this morning after yesterday’s session?` : `How ${be} ${yours(c)} the morning after your session on ${M.date(s.at.slice(0, 10)).toLocaleDateString('en-US', { weekday: 'long' })}?`; };
const FELT = [['fine', 'Same or better'], ['sore', 'A bit sorer'], ['worse', 'Clearly worse']], feltRow = (id, name, then) => h('div', { class: 'three', role: 'group', 'aria-label': name }, ...FELT.map(([v, t]) => h('button', { class: 'go alt', onclick: () => then(v) }, t)));
// One card for every issue that had a session: each has its own answer.
function morningCard(only, then = (id, v) => A.morningIs(id, v)) {
  const l = only ? mornings().filter(x => (x.c?.id || 'gen') === only) : mornings(); if (!l.length) return null; const say = h('p', { class: 'small' }, 'This decides whether that routine adds a little or eases off.');
  if (l.length === 1) return h('div', { class: 'card morn', style: hue(l[0].c) }, h('h3', {}, morningQ(l[0].c, morning(l[0].r))), feltRow(l[0].c?.id || 'gen', 'The morning after', v => then(l[0].c?.id || 'gen', v)), say);
  return h('div', { class: 'card morn' }, h('h3', {}, 'How was it the morning after?'), ...l.map(({ c, r }) => { const n = ago(morning(r).at.slice(0, 10)), t = c && !c.goal ? short(c) : r.title; return h('div', { class: 'ask1' }, h('div', { class: 'qh', style: hue(c) }, h('h4', {}, c && dot(c), ' ', t), h('span', { class: 'small' }, n === 1 ? 'yesterday’s session' : `session on ${M.date(morning(r).at.slice(0, 10)).toLocaleDateString('en-US', { weekday: 'long' })}`)), feltRow(c?.id || 'gen', t, v => then(c?.id || 'gen', v))); }), say);
}
// The same question on top of whatever is open, when they start a session or tap "Answer".
function askMorning(id, then) { const c = A.byId(id) || goal(id), r = A.rec.routines[id], s = morning(r); if (!s) return then?.(); const shut = sheet('Before the next session', h('p', { class: 'lead' }, morningQ(c, s)), h('div', { class: 'list' }, ...FELT.map(([v, t]) => h('button', { class: 'go alt', onclick: () => { shut(); if (A.morningIs(id, v) === 'fine') then?.(); } }, t))), h('p', { class: 'small' }, 'This decides whether that routine adds a little or eases off.')); }

// ---------- what comes next for one issue ----------
// One button, always the thing that helps this issue most right now. s and p: the short words for a small card.
const lookDue = (c, r) => { const at = [r.at, c.lookedAt].filter(Boolean).sort().at(-1), n = r.recheck ? r.recheck.days - ago(at) : 1; return { due: n <= 0 && sessions(r).length > 0, n, on: M.plus(M.day(), Math.max(0, n)) }; };
// An emergency that only the scoring thinks of is one question away from a yes or a no. Nothing else is asked or offered next to it before that.
const redStep = c => ({ k: 'red', say: 'One question comes first. It is about something that can’t wait.', b: 'Answer it', s: 'Answer', go: () => { tab = 'over'; A.go('space', c.id); A.wider.show(c); } }), heldBy = p => ({ k: 'pause', say: `Paused. ${p.say}`, b: 'Answer it', s: 'Answer it', go: () => A.openRed(A.byId(p.cid)) });
function step(c) {
  const chat = () => A.go('coach', c.id), r = A.routineOf(c);
  if (A.blocked()) return { k: 'stop', say: 'Waits until the warning is checked.', b: 'See the warning', go: warn };
  if (A.unasked(c)) return { k: 'safe', say: A.oldSafe(c) ? `${A.weeksGone(c)}, so I ask the safety questions again.` : A.askedAgain?.(c) || 'The safety questions are not done yet.', b: 'Answer them', go: chat };
  if (c.judged && A.wider.holds(c)) return redStep(c); const m = morning(r); if (m) return { k: 'morn', say: morningQ(c, m), b: 'Answer', go: () => askMorning(c.id) };
  if (!c.judged) return { k: 'ask', say: 'A few more questions, then I can say what it could be.', b: 'Go on with the questions', s: 'Go on', go: chat };
  if (A.asking(c.id)) return { k: 'wait', say: 'There is a question waiting in its chat.', b: 'Answer it', go: chat };
  const t = r && when(r); if (t?.k === 'half') return { k: 'move', say: `You stopped halfway: ${t.say}`, b: 'Carry on', s: 'Carry on', go: () => begin(c.id) };
  if (t?.k === 'new') return { k: 'new', say: t.say, b: t.b, s: 'See it', go: () => A.goNew(c.id) }; const nw = r && A.news(c); if (nw && !['due', 'pause', 'stop'].includes(t.k)) return { k: 'new', say: nw.say, b: nw.b, s: 'See it', go: nw.go };
  if (t?.k === 'due') return { k: 'move', say: `Today’s session: ${size(r, t)}.`, b: 'Start the session', s: 'Start', go: () => begin(c.id) };
  if (t?.p?.k === 'red') return heldBy(t.p); if (t?.k === 'pause') return { k: 'pause', say: `Its routine is paused. ${pausedBy(t.p)}`, p: 'Its routine is paused.', b: 'See what to do', s: 'See why', go: () => A.go('routine', c.id) };
  if (!r) return { k: 'plan', say: 'I know enough to suggest a routine.', b: 'See what should help', s: 'See it', go: chat };
  if (lookDue(c, r).due) return { k: 'look', say: 'Is the routine working? It is time to check.', b: 'Check now', go: () => A.checkNow(c) };
  if (t.k === 'wait') return { k: 'rest', say: `Next session: ${low(t.say)}`, b: 'Open its routine', s: 'Open', go: () => A.go('routine', c.id) };
  if (A.canCheck(c)) return { k: 'check', say: `${t.k === 'done' ? 'Today’s session is done. ' : ''}A quick check by hand would make my guess better.`, b: 'Check it by hand', s: 'Check it', go: () => MORE.check(c, { up: null }) };
  return { k: 'rest', say: t.say, b: 'Open its routine', s: 'Open', go: () => A.go('routine', c.id) };
}
// Which issue first, and why. Safety questions, then what can be done now, by what hurts most and is getting worse. A paused one comes after every one that is ready.
const READY = new Set(['morn', 'ask', 'wait', 'move', 'plan', 'look', 'check', 'new']);
// What waits next to the session of today: a harder version, a new plan, or a check that is due.
function besides(c) { const x = step(c), r = A.routineOf(c), l = []; if (x.k !== 'move') return l; const n = A.news(c); if (n) l.push(n); if (r && lookDue(c, r).due) l.push({ t: 'Time to check', say: 'Is the routine working? It is time to check.', b: 'Check now', go: () => A.checkNow(c) }); return l; }
function firstUp() {
  const l = live(); if (l.length < 2 || A.blocked()) return null; const s = l.map(c => { const n = +painNow(c) || 0, tr = P.trend(A.rec, c), x = step(c); return { c, x, n, tr, t: ['safe', 'red'].includes(x.k) ? 2 : READY.has(x.k) ? 1 : 0, v: n * 1.2 + (['up', 'worse'].includes(tr.k) || tr.d > 1 ? 2.5 : 0) + ({ ask: 1.5, wait: 2, morn: 2, move: 1, plan: 1, look: 1 }[x.k] || 0) }; }).sort((a, b) => b.t - a.t || b.v - a.v), a = s[0]; if (!a.t) return null;
  const most = l.every(c => c === a.c || (+painNow(c) || 0) < a.n), why = ['safe', 'red'].includes(a.x.k) ? '' : most && a.n > 0 ? 'It hurts most right now.' : ['up', 'worse'].includes(a.tr.k) ? 'It has been getting worse.' : a.x.k === 'move' ? 'Its session is due today.' : ''; return { ...a, why };
}

// ---------- all issues ----------
let pics = [];
const zonesOf = c => (c.zones?.length ? c.zones : (c.parts || []).filter(k => window.KNOW.ZONES[k] || k === 'feet')).map(z => ['left', 'right'].includes(c.side) ? z.includes('|') ? z : `${z}|${c.side}` : z.split('|')[0]); // in the middle or on both sides: both halves light up
const clearPics = () => { for (const p of pics) p?.stop(); pics = []; };
// A still picture of the spot, in the colour of the issue.
function spotPic(c, dist = 1.75) { const b = h('div', { class: 'spic' }), at = AT?.spotsOf(c) || []; if (at.length && AT.start()) queueMicrotask(() => { pics.push(AT.scene(b, { layers: AT.VIEWS.muscles.l, plain: 1, tint: tintOf(c), hide: bared(c), spots: at.map(p => ({ p: p.slice(0, 3), r: p[3] * .9, c: solid(c), a: .9 })), cam: AT.camAt(at, dist), label: `Where it is: ${short(c)}` })); }); else b.append(MORE.mini(zonesOf(c))); return b; }
const guess = c => { if (!c.judged) return 'Not worked out yet'; const b = T.board(c, A.rec); return b.lost ? 'Nothing fits well yet' : `${cap(b.list[0].how)}: ${low(b.list[0].p.n)}`; };
function drawIssues() {
  hues(); clearPics(); const f = firstUp(), l = f ? [f.c, ...live().filter(c => c !== f.c)] : live(), gone = all().filter(c => c.status === 'gone');
  const card = c => { const n = painNow(c), x = step(c), r = A.routineOf(c), tr = P.trend(A.rec, c), one = f?.c === c, dir = tr.k === 'down' ? 'Getting better' : tr.k === 'up' ? 'Getting worse' : ''; return h('article', { class: 'iss' + (one ? ' first' : ''), style: hue(c) }, one && h('p', { class: 'start' }, 'Where to start'), h('button', { class: 'ihead', 'aria-label': `Open: ${full(c)}`, onclick: () => openIssue(c) }, spotPic(c), h('div', {}, h('h2', {}, short(c)), feels(c) && h('p', { class: 'small' }, cap(feels(c))), c.judged && h('p', { class: 'small' }, guess(c)), r && ['safe', 'ask', 'wait', 'stop'].includes(x.k) && h('p', { class: 'small' }, `Routine: ${moves(r)}`), dir && h('span', { class: 'tag lo' }, dir), ...besides(c).slice(0, 1).map(y => h('span', { class: 'tag' }, y.t))), n !== '' && h('b', { class: 'big' }, String(n), h('span', { class: 'small' }, '/10'))),
      x.k !== 'stop' && h('div', { class: 'ifoot' }, h('p', { class: 'small' }, [one && f.why, x.p || x.say].filter(Boolean).join(' ')), h('button', { class: 'chip' + (one || l.length === 1 ? ' main' : ''), 'aria-label': `${x.s || x.b}: ${short(c)}`, onclick: x.go }, x.s || x.b))); };
  put('issues', [top('Your issues', l.length > 1 ? 'Each one has its own chat, best guess and routine.' : ''), strip(1),
    !l.length && h('div', { class: 'list' }, h('p', {}, 'Nothing here yet. Show me where it is on the body, or tell me in words. Every issue you add gets a space of its own.'), h('button', { class: 'go', onclick: () => A.go('body') }, 'Show me on the body'), h('button', { class: 'go alt', onclick: () => tell() }, 'Tell me in words')),
    ...l.map(card),
    l.length > 0 && h('div', { class: 'two' }, h('button', { class: 'go alt', onclick: () => A.go('body') }, 'New issue'), h('button', { class: 'go alt', onclick: () => A.go('coach', 'gen') }, 'General chat')),
    l.length > 1 && h('button', { class: 'row link1', onclick: () => A.go('links') }, h('span', {}, h('b', {}, 'What do they share?'), h('span', { class: 'small', style: 'display:block' }, 'Lay your issues over each other')), h('span', { 'aria-hidden': 'true' }, '›')),
    A.look && !A.blocked() && h('button', { class: 'row link1 photo1', onclick: () => A.look.open('', null) }, h('span', {}, h('b', {}, 'Photo check'), h('span', { class: 'small', style: 'display:block' }, 'See how you stand and move')), h('span', { 'aria-hidden': 'true' }, '›')),
    gone.length > 0 && h('details', { class: 'more' }, h('summary', {}, `Gone (${gone.length})`), ...gone.map(c => h('div', { class: 'row' }, h('div', {}, h('h3', {}, short(c)), h('p', { class: 'small' }, `${nice(c.at)}${c.goneAt ? ' to ' + nice(c.goneAt) : ''}`)), h('div', { class: 'acts' }, h('button', { class: 'link', 'aria-label': `It is back: ${full(c)}`, onclick: A.parts().gone(c) }, 'It is back'), h('button', { class: 'link', 'aria-label': `Open: ${full(c)}`, onclick: () => openIssue(c) }, 'Open')))))]);
}
const tell = () => { A.go('coach', 'gen'); $('#box').focus(); };

// ---------- the bar on top of one issue ----------
const TABS = [['over', 'Overview'], ['coach', 'Chat'], ['routine', 'Routine'], ['prog', 'Progress']];
let tab = 'over';
// From a list another issue opens at its start, not on the page where the last one was left.
const openIssue = c => { if (A.roomOf() !== c.id) tab = 'over'; A.go('space', c.id); };
function bar(screen) {
  const e = $('#ibar'), on = ['coach', 'routine', 'space'].includes(screen), say = strip(), body = $('#body header'); $('#app').classList.toggle('in', on); e.hidden = !on; body.querySelector('.strip')?.remove(); if (say) body.append(say); if (!on) return; hues();
  const c = A.byId(A.roomOf()), gl = goal(A.roomOf()), n = c ? painNow(c) : '', now = screen === 'space' ? tab : screen, gen = !c && !gl, name = c ? short(c) : gl ? A.goals.title(gl) : 'General chat', hot = !c ? A.asking(gl ? gl.id : 'gen') : !A.blocked() && c.status !== 'gone' && (A.unasked(c) || !c.judged || A.asking(c.id) || !!A.news(c) || !!A.swapOf(c.id));
  e.setAttribute('style', hue(c || gl)); MORE.steady(e, () => e.replaceChildren(h('div', { class: 'irow' }, h('button', { class: 'back', 'aria-label': gl ? 'Back to all goals' : 'Back to all issues', onclick: () => A.go(gl ? 'goals' : 'issues') }, icon('M15 5l-7 7 7 7')), h('button', { class: 'iname', 'aria-haspopup': 'dialog', 'aria-label': `${name}. Switch to another issue or goal`, onclick: switcher }, (c || gl) && dot(c || gl), h('b', {}, name), icon('M6 9l6 6 6-6')), n !== '' && h('button', { class: 'ipain', 'aria-label': `Pain ${n} out of 10. Update it`, onclick: () => rate(c) }, h('b', {}, String(n)), '/10')),
    h('div', { class: 'itabs', role: 'tablist', 'aria-label': name }, ...TABS.filter(([k]) => !gen || k === 'coach' || k === 'routine' && (A.rec.routines.gen || screen === 'routine')).map(([k, t]) => h('button', { role: 'tab', 'aria-selected': String(now === k), onclick: () => { if (k === 'coach' || k === 'routine') return A.go(k, A.roomOf()); tab = k; A.go('space', A.roomOf()); $('#space').scrollTop = 0; } }, gl && k === 'routine' ? 'Plan' : t, k === 'coach' && hot && now !== 'coach' && h('i', { class: 'dot', 'aria-label': 'something is waiting' })))), ...[now === 'coach' && !A.stopActive() ? null : strip()].filter(Boolean)), '[aria-selected=true]'); // the page below starts where the bar ends
  const px = e.offsetHeight; px ? $('#app').style.setProperty('--ib', px + 'px') : $('#app').style.removeProperty('--ib'); // with large text the bar is taller
  const row = e.querySelector('.itabs'), cur = row?.querySelector('[aria-selected=true]'); if (cur && row.scrollWidth > row.clientWidth) row.scrollLeft = cur.offsetLeft - row.offsetLeft - (row.clientWidth - cur.offsetWidth) / 2;
}
function sheet(title, ...kids) { document.querySelector('.over')?.remove(); const shut = () => { o.remove(); removeEventListener('keydown', esc); }, esc = e => { if (e.key === 'Escape') shut(); }, s = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, h('div', { class: 'top' }, h('h2', {}, title), h('button', { class: 'x', 'aria-label': 'Close', onclick: () => shut() }, '×')), ...kids), o = h('div', { class: 'over', onclick: e => { if (e.target === o) shut(); } }, s); document.body.append(o); addEventListener('keydown', esc); s.querySelector('.x').focus({ preventScroll: true }); return shut; }
function switcher() {
  const at = A.roomOf(), scr = A.here(), to = id => { shut(); A.go(scr === 'space' && id !== 'gen' ? 'space' : scr === 'routine' && A.rec.routines[id] ? 'routine' : 'coach', id); }, say = drawn(c => { const x = step(c); return x.p || x.say; });
  const shut = sheet(goalsOn().length ? 'Switch to' : 'Switch issue', h('div', { class: 'list' }, ...live().map(c => h('button', { class: 'pickrow', style: hue(c), 'aria-current': String(at === c.id), onclick: () => to(c.id) }, dot(c), h('span', {}, h('b', {}, short(c)), h('span', { class: 'small', style: 'display:block' }, say(c))), h('b', {}, painNow(c) === '' ? '' : `${painNow(c)}/10`))), ...goalsOn().map(g => h('button', { class: 'pickrow', style: hue(g), 'aria-current': String(at === g.id), onclick: () => to(g.id) }, dot(g), h('span', {}, h('b', {}, A.goals.title(g)), h('span', { class: 'small', style: 'display:block' }, `Goal. ${(x => x.p || x.say)(A.goals.step(g))}`)))), h('button', { class: 'pickrow', 'aria-current': String(at === 'gen'), onclick: () => to('gen') }, h('i', { class: 'hue none' }), h('span', {}, h('b', {}, 'General chat'), h('span', { class: 'small', style: 'display:block' }, 'Anything that is not about one issue')))), h('button', { class: 'go alt', onclick: () => { shut(); A.go('body'); } }, 'New issue'));
}
// A pain number for this one issue, in one tap.
function rate(c) {
  const shut = sheet(`${short(c)}: how bad is it now?`, h('p', { class: 'small' }, 'At its worst today. 0 is no pain, 10 is the worst you can imagine.'), h('div', { class: 'scale eleven' }, ...[...Array(11).keys()].map(n => h('button', { class: 'chip', 'aria-label': `${n} out of 10`, onclick: () => { shut(); MORE.saveDay({ p: { [c.id]: n } }, '', { close() { A.paint(); } }); } }, String(n)))), h('button', { class: 'link', onclick: () => { shut(); MORE.quick(); } }, 'Update everything instead'));
}

// ---------- one issue ----------
// Which parts of the body it involves, as far as I can tell from the best guess and the spot.
const wov = c => { try { return WEB()?.of(c, A.rec) || null; } catch (e) { console.error('overlap', e); return null; } };
// What sits at the spot itself is lit. Muscles that only take part stay pale, so a sore knee does not look like a sore thigh.
const tintOf = c => { const o = wov(c), at = (c.judged && wov({ ...c, judged: null })?.parts) || o?.parts || {}, t = {}; if (o) for (const [n, w] of Object.entries(o.parts || {})) if (w > .12) t[n] = at[n] ? { c: solid(c), e: .25 + .6 * Math.min(1, Math.max(w, at[n])) } : { c: solid(c), e: .1, k: .16 + .2 * Math.min(1, w) }; return t; };
// The low back muscles lie under the big flat back muscle, those of the neck under the top of the trapezius. The picture leaves that one out unless it is meant itself.
const COVERS = { back: /^(Latissimus dorsi|Serratus posterior inferior)/, neck: /^Descending part of trapezius/ }, bared = (c, t = {}) => { const re = COVERS[c?.region]; return re ? (p, L) => L === 'muscles' && re.test(p.n) && !(t[p.n]?.e > .15) : null; };
let hero = null, look = 'muscle', pickd = '';
const LOOKS = { muscle: ['Muscles', { muscles: 1, skeleton: 1, skin: .1 }], nerve: ['Nerves', { nerves: 1, skeleton: .3, skin: .12 }], joint: ['Bones', { skeleton: 1, skin: .12 }], skin: ['Skin', { skin: 1 }], organ: ['Organs', { organs: 1, skeleton: .3, skin: .12 }] };
// What they tapped under "What it involves". A muscle and a joint can have the same id, so the kind goes with it.
const pickedIn = o => o && pickd && { muscle: o.muscles, nerve: o.nerves, joint: o.joints }[pickd.split(' ')[0]]?.find(x => x.id === pickd.split(' ')[1]) || null;
function heroOf(c) {
  const box = h('div', { class: 'hero' }), at = AT?.spotsOf(c) || []; if (!at.length || !AT.start()) return h('div', { class: 'hero flat' }, MORE.mini(zonesOf(c)));
  const dress = () => { const o = wov(c), t = tintOf(c), hot = pickedIn(o); if (hot?.parts) { for (const n in t) t[n].e *= .35; for (const n of hot.parts) t[n] = { c: AT.MARK, e: 1 }; } return { layers: LOOKS[look][1], plain: look === 'muscle' ? 1 : 0, tint: t, hide: bared(c, t), deep: hot ? .07 : 0, shine: .9, spots: at.map(p => ({ p: p.slice(0, 3), r: p[3], c: solid(c), a: hot ? .35 : .85 })) }; };
  hero?.stop(); const cam = AT.camAt(at, 2.7); queueMicrotask(() => { hero = AT.scene(box, { ...dress(), live: 1, cam, label: `${short(c)} on a detailed body. Drag to turn it.` }); });
  box.dress = () => hero?.set(dress()); return h('div', { class: 'herobox' }, h('div', { class: 'figure1' }, box, h('button', { class: 'turn', onclick: () => hero?.fly({ ...cam, shift: [0, 0] }, 400) }, 'Center')), h('div', { class: 'chips scroll looks', role: 'group', 'aria-label': 'What to show' }, ...Object.entries(LOOKS).map(([k, [n]]) => h('button', { class: 'vchip', 'aria-pressed': String(look === k), onclick: e => { look = k; for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); box.dress(); } }, n))));
}
function drawSpace() {
  hues(); const c = A.byId(A.roomOf()); if (!c) return goal(A.roomOf()) ? A.goals.space() : A.go('issues'); hero?.stop(); hero = null; clearPics(); put('space', tab === 'prog' ? progress(c) : overview(c));
}
const way = e => h('div', { class: 'row' }, h('div', {}, h('h3', {}, W.WAYS[e.id].n), h('p', { class: 'small' }, W.WAYS[e.id].what)), h('span', { class: `tag ${e.role}` }, W.ROLES[e.role]));
// Where this issue stands, in four steps. What comes next is right under it.
function whereAt(c, b, r) {
  const L = r && lookDue(c, r), l = [['Questions', c.judged && (!A.unasked(c) || A.oldSafe(c) || !!A.askedAgain?.(c))], ['Best guess', !!b && !b.lost], ['Routine', !!r], [r ? L.due ? 'Check now' : `Next check ${nice(L.on)}` : 'Next check', false]], i = l.findIndex(x => !x[1]);
  return h('ol', { class: 'steps4', style: hue(c), 'aria-label': 'Where this issue stands' }, ...l.map(([t, ok], k) => h('li', { class: ok ? 'on' : k === i ? 'now' : '', 'aria-current': k === i ? 'step' : null }, h('i', { 'aria-hidden': 'true' }, ok ? '✓' : String(k + 1)), h('span', {}, t, ok && h('span', { class: 'sr' }, ', done')))));
}
const backCard = c => h('div', { class: 'card next' }, h('p', {}, `You marked this as gone${c.goneAt ? ` on ${nice(c.goneAt)}` : ''}. Its chat, routine and numbers stay here to read.`), h('button', { class: 'go', onclick: A.parts().gone(c) }, 'It is back'));
const bookOf = id => (window.BOOK || []).find(m => m.id === id);
// The last score of each of the last four days, every one higher than the day before.
const rises = c => { const by = new Map((c.scores || []).filter(s => s.pain != null).map(s => [s.at, s.pain])), l = [...by].sort((a, b) => a[0] < b[0] ? -1 : 1).slice(-4); return l.length === 4 && ago(l[3][0]) <= 1 && l.every(([d, n], i) => !i || ago(l[i - 1][0]) - ago(d) === 1 && n > l[i - 1][1]); };
// The part they tapped, lit, right in its card: the big body is far above by then.
function litPic(c, m, k) {
  if (m && A.moves?.muscle) return A.moves.muscle(m, { side: c.side });
  const b = h('div', { class: 'pic' }), at = AT?.spotsOf(c) || []; if (!at.length || !AT.start()) return null;
  queueMicrotask(() => { const o = wov(c), hot = pickedIn(o), t = Object.fromEntries((hot?.parts || []).map(n => [n, { c: AT.MARK, e: 1 }])); if (b.isConnected) pics.push(AT.scene(b, { layers: LOOKS[k][1], tint: t, spots: at.map(p => ({ p: p.slice(0, 3), r: p[3], c: solid(c), a: .5 })), cam: AT.camAt(at, 2.7), label: `${hot?.n || ''}, lit on the body` })); }); return b;
}
function overview(c) {
  const rec = A.rec, off = c.status === 'gone', x = off ? null : step(c), b = c.judged ? T.board(c, rec) : null, r = A.routineOf(c), ways = c.judged && !off ? W.weigh(c, rec).list.filter(e => ['main', 'helps', 'maybe', 'later'].includes(e.role)) : [], o = wov(c), other = live().filter(d => d !== c), q = M.doubts(rec, A.story?.lines).find(d => d.cid === c.id), H = heroOf(c), box = H.querySelector('.hero');
  // One list of what it involves. A tap shows it on the body and says what it does.
  const told = h('div', { class: 'told', 'aria-live': 'polite' }), tell1 = (y, k) => { const m = k === 'muscle' && bookOf(y.id); told.replaceChildren(...(y ? [h('div', { class: 'card' }, h('h3', {}, m ? m.name : y.n), litPic(c, m, k), h('p', {}, m ? m.job : `${cap(y.why || 'the spot')}.`), m && h('button', { class: 'link', onclick: () => MORE.muscle(m, { from: c }) }, 'More about it'))] : [])); };
  const row = (y, sub) => h('button', { class: 'chip', 'aria-pressed': String(pickd === sub + ' ' + y.id), onclick: e => { const on = pickd !== sub + ' ' + y.id; pickd = on ? sub + ' ' + y.id : ''; for (const z of e.currentTarget.closest('.inv').querySelectorAll('.chip')) z.setAttribute('aria-pressed', 'false'); e.currentTarget.setAttribute('aria-pressed', String(on)); look = sub; box?.dress?.(); H.querySelectorAll('.vchip').forEach((v, i) => { if (i < Object.keys(LOOKS).length) v.setAttribute('aria-pressed', String(Object.keys(LOOKS)[i] === look)); }); if (on) { e.currentTarget.closest('.sec').after(told); tell1(y, sub); told.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } else told.replaceChildren(); } }, sub === 'muscle' && bookOf(y.id)?.name || y.n);
  return [h('h1', { class: 'sr' }, full(c)), off ? backCard(c) : whereAt(c, b, r), !off && rises(c) && h('p', { class: 'stopat' }, 'This has gone up every day. Have someone look at it.'),
    x && x.k !== 'stop' && h('div', { class: 'card next' }, h('p', { class: 'small' }, 'What comes next'), h('p', {}, x.say), h('button', { class: 'go', onclick: x.go }, x.b)),
    ...(x ? besides(c) : []).map(y => h('div', { class: 'row also' }, h('p', {}, y.say), h('button', { class: 'link', onclick: y.go }, y.b))), !off && window.SIDES?.jump(c), H,
    q && !off && MORE.doubtCard(q),
    c.judged && MORE.boardView(c), c.judged && !off && A.wider.card(c),
    !off && window.SIDES?.card(c),
    !off && window.LOOK?.card?.(c),
    !off && h('details', { class: 'more', ontoggle: e => { if (e.currentTarget.open && !e.currentTarget.dataset.full) { e.currentTarget.dataset.full = 1; e.currentTarget.append(A.big.looks(c.region, 3, { title: '' })); } } }, h('summary', {}, 'What a therapist would look for here')),
    ways.length > 0 && h('div', {}, h('h2', {}, 'What should help this one'), h('div', { class: 'ways1' }, ...ways.filter(e => e.role !== 'maybe').map(way)), ways.some(e => e.role === 'maybe') && h('details', { class: 'more' }, h('summary', {}, `Up to you (${ways.filter(e => e.role === 'maybe').length})`), ...ways.filter(e => e.role === 'maybe').map(way)), h('button', { class: 'link', onclick: () => A.go('coach', c.id) }, 'See why in its chat')),
    o && (o.muscles.length > 0 || o.nerves?.length > 0) && h('div', { class: 'inv' }, h('h2', {}, 'What it involves'), h('p', { class: 'small' }, `${o.from === 'spot' ? 'Going by the spot alone. It gets sharper once your questions are answered.' : 'Going by my best guess and the spot.'} Tap one to see it on the body and read what it does.`), ...[['Muscles', o.muscles, 'muscle'], ['Nerves that feed it', o.nerves || [], 'nerve'], ['Joints', o.joints || [], 'joint']].filter(g => g[1].length).map(([t, l, k]) => h('div', { class: 'sec' }, h('h3', {}, t), h('div', { class: 'chips' }, ...l.slice(0, k === 'nerve' ? 3 : 5).map(y => row(y, k)))))),
    other.length > 0 && !off && h('button', { class: 'row link1', onclick: () => { pair = [c.id, ...pair.filter(i => i !== c.id && A.byId(i))].slice(0, 3); if (pair.length < 2) pair.push(other[0].id); A.go('links'); } }, h('span', {}, h('b', {}, 'Does it link to your other issues?'), h('span', { class: 'small', style: 'display:block' }, 'See what they share, and what they don’t')), h('span', { 'aria-hidden': 'true' }, '›'))];
}
// Everything I would still like to know, in one list: the one that tells most first. A question and the topic it belongs to stand there once.
const ASKED = ['hands', 'story', 'acts', 'spot', 'night'], TOPIC = { story: ['onset', 'since'], acts: ['worse', 'settle'], spot: ['where', 'side'], night: ['rest', 'morning'], tried: ['tried'] };
function tellMore(c, cv, open) {
  const n = A.canCheck(c) && T.nextCheck(c, A.rec, { partner: true }), kept = c.judged ? T.kept(c, A.rec) : [], no = cv.list.filter(x => !x.ok && !(x.k === 'hands' && n) && (c.judged || !ASKED.includes(x.k))), in1 = new Set(no.flatMap(x => TOPIC[x.k] || [])), rank = ['story', 'acts', 'spot', 'night', 'past', 'health', 'tried', 'hands', 'life', 'days'];
  const l = [...no.map(x => ({ v: rank.indexOf(x.k), e: () => h('div', { class: 'row' }, h('p', {}, x.n), MORE.addWay(c, x)) })), ...open.filter(g => !in1.has(g.k)).map(g => ({ v: 3.5, e: () => h('div', { class: 'row' }, h('p', {}, g.t), h('button', { class: 'link', 'aria-label': `Answer: ${g.t}`, onclick: g.go }, 'Answer')) }))].sort((a, b) => a.v - b.v), have = cv.list.filter(x => x.ok).length;
  return h('div', {}, h('h2', {}, 'Tell me more'), have > 0 && h('p', { class: 'small', style: 'margin-top:4px' }, `I have ${have} of the ${cv.list.length} things that help me most.`),
    !c.judged && h('div', { class: 'row' }, h('p', {}, 'First the questions I still have about this one.'), h('button', { class: 'link', 'aria-label': 'Answer: the questions I still have', onclick: () => A.go('coach', c.id) }, 'Answer')),
    n && h('div', { class: 'card', style: 'margin-top:10px' }, h('p', { class: 'small' }, 'This would tell me most now'), h('h3', {}, n.x.name), h('p', {}, window.KNOW.noSide(c, n.why)), h('button', { class: 'go', onclick: () => MORE.check(c) }, `Do this check, ${n.x.secs < 90 ? 'about a minute' : 'about 2 minutes'}`)),
    ...l.slice(0, 3).map(x => x.e()), l.length > 3 && h('details', { class: 'more' }, h('summary', {}, `More I could use (${l.length - 3})`), ...l.slice(3).map(x => x.e())),
    A.blocked() && h('p', { class: 'small', style: 'margin-top:8px' }, 'Hands-on checks wait until the warning has been checked.'), !A.blocked() && kept.length > 0 && h('p', { class: 'small', style: 'margin-top:8px' }, `${n ? 'Some checks' : 'Hands-on checks'} for this spot wait. ${kept.slice(0, 2).join(' ')}`), c.judged && !A.blocked() && !A.redWait() && !A.asking(c.id) && T.every(c, A.rec).length > 1 && h('button', { class: 'link', onclick: () => MORE.allChecks(c) }, 'See every check for this spot'));
}
function progress(c) {
  const rec = A.rec, old = A.parts(c), off = c.status === 'gone', tr = P.trend(rec, c), own = P.own(rec).filter(l => l.cid === c.id && !l.two), said = MORE.linesOf(c.id), r = A.routineOf(c), lastN = P.numbers(rec, c).at(-1), wait = P.waiting(rec).find(w => w.c.id === c.id && w.need), cv = M.coverage(c, rec), tried = off || cv.list.some(x => x.k === 'tried' && x.ok) || old.tries?.querySelector('.row, .trybox'); // else "Tell me more" already asks for it
  return [h('div', {}, h('h1', {}, 'How it is going'), h('p', { class: 'small' }, `In your record since ${nice(c.at)}.`)), off && backCard(c),
    MORE.chart(c), h('p', {}, off ? lastN ? `The last number you gave was ${lastN.y} out of 10, on ${nice(lastN.d)}.` : 'You gave no pain number for this one.' : tr.say), !off && h('button', { class: 'go alt', onclick: () => rate(c) }, 'Add today’s number'),
    said > 0 && h('button', { class: 'row link1', onclick: () => MORE.openStory(c.id) }, h('span', {}, h('b', {}, `${said} line${said === 1 ? '' : 's'} in your story`), h('span', { class: 'small', style: 'display:block' }, 'Everything that happened with this one, by day')), h('span', { 'aria-hidden': 'true' }, '›')),
    ...own.map(l => h('div', { class: 'card' }, h('span', { class: 'tag' + (l.st === 'holds' ? '' : ' lo') }, l.st === 'holds' ? 'Held up twice' : l.st === 'faded' ? 'Stopped showing' : 'A clue so far'), h('h3', {}, l.title), h('p', {}, l.say), h('p', { class: 'small' }, l.sub))), wait && !own.length && h('div', { class: 'wait1' }, h('p', {}, 'What moves this pain?'), h('div', { class: 'meter', role: 'img', 'aria-label': `${wait.n} of ${wait.need} check-ins` }, h('i', { style: `width:${Math.min(100, wait.n / wait.need * 100)}%` })), h('p', { class: 'small' }, `${wait.n} of ${wait.need} check-ins until I can look for patterns.`)),
    !off && tellMore(c, cv, old.open),
    r && h('div', { class: 'row' }, h('div', {}, h('h3', {}, 'Its routine'), h('p', { class: 'small' }, `Started ${nice(r.at)}. ${count(r)}`)), h('button', { class: 'link', onclick: () => A.go('routine', c.id) }, 'Open')),
    window.SIDES?.lines(c), MORE.handsList(c), old.tests, tried && old.tries, MORE.added(c),
    h('div', { class: 'list' }, h('button', { class: 'go alt', onclick: () => MORE.sheet(c) }, 'Make a page for a professional'), !off && h('button', { class: 'go alt', onclick: old.gone(c) }, 'It is gone')),
    h('div', {}, h('button', { class: 'link', onclick: e => MORE.sure(e.currentTarget.parentNode, `Delete ${short(c)}? ${delSay(c)}`, 'Delete it', () => { const name = short(c), back = A.undoDrop(c); if (A.dropProblem(c)) { A.go('issues'); toast(`Deleted: ${name}`, ['Undo', back]); } }) }, 'Delete this issue'))];
}

// ---------- today ----------
// Do the two plans ask for different amounts of a move they share?
const fewer = (t, o) => { const r = A.rec.routines[o.id]; return !!r && [r, t.r].some(q => q && least(q).items.some(x => x.less && o.moves.includes(x.id))); };
// Two routines with the same move go on one day: said before the first one starts.
const togetherSay = t => { const o = t.k === 'due' && t.with?.find(o => o.id === 'gen' ? !doneToday(A.rec.routines.gen) : !doneToday(A.rec.routines[o.id])); return o ? `Same day as ${ofIssue(o.id)}: ${W.and(o.moves.map(m => low(MOVES[m].name)))} ${o.moves.length > 1 ? 'are' : 'is'} in both, and you do ${o.moves.length > 1 ? 'each' : 'it'} once${fewer(t, o) ? ', with the smaller amount' : ''}.` : ''; };
// Who only waits because this one goes first today: with "Not today" that one can go instead.
const frees = id => { const l = [...turns()].filter(([, x]) => x.k === 'wait' && x.why === 'turn' && !x.did && x.by === id && x.then === id); return l[0]?.[0] || null; };
// A harder version or a new plan next to the session of today.
const newsLine = c => { const y = A.news(c); return y && h('div', { class: 'ifoot' }, h('p', { class: 'small' }, y.say), h('button', { class: 'chip', 'aria-label': `${y.b}: ${short(c)}`, onclick: y.go }, y.b)); };
function drawToday() {
  hues(); clearPics(); const rec = A.rec, l = live(), g = rec.routines.gen, old = A.parts(), up = MORE.updated(), order = { half: -1, due: 0, new: .5, wait: 1, rest: 2, done: 3, pause: 4, stop: 5 };
  const card = (r, c, gl) => { const t = when(r), id = c || gl ? r.cid : 'gen', name = c ? short(c) : r.title, had = t.k === 'due' ? doneFor(r) : new Map(), rest = leftToday(r, t), names = rest.items.map(x => MOVES[x.id].name), one = sharedSay(r, had); return h('article', { class: 'iss', style: hue(c || gl) }, h('button', { class: 'ihead', 'aria-label': `Open the ${gl ? 'plan' : 'routine'}: ${name}`, onclick: () => A.go('routine', id) }, c ? spotPic(c) : gl ? A.goals.pic(gl) : null, h('div', {}, gl && h('p', { class: 'small' }, 'Goal'), h('h2', {}, name), h('p', { class: 'small' }, size(r, t)), h('p', { class: 'small' }, names.slice(0, 3).join(', ') + (names.length > 3 ? ` and ${names.length - 3} more` : '')), t.k !== 'done' && window.KNOW.ready(rest.items, rec) && h('p', { class: 'small needs' }, window.KNOW.ready(rest.items, rec))), t.k === 'done' && h('span', { class: 'tag done' }, t.more || (t.cut ? t.cut.replace(/ moves done$/, '') : 'Done'))),
    t.k !== 'stop' && h('div', { class: 'ifoot' }, h('p', { class: 'small' }, one || togetherSay(t) || t.say), t.k === 'new' ? h('button', { class: 'chip main', 'aria-label': `${t.b}: ${name}`, onclick: () => A.goNew(id) }, t.b) : t.p?.k === 'red' ? h('button', { class: 'chip', 'aria-label': `Answer it: ${name}`, onclick: () => A.openRed(A.byId(t.p.cid)) }, 'Answer it') : t.k === 'pause' || t.k === 'done' && t.p ? h('button', { class: 'chip', 'aria-label': `See why: ${name}`, onclick: () => A.go('routine', id) }, 'See why') : h('button', { class: 'chip' + (['due', 'half'].includes(t.k) ? ' main' : ''), 'aria-label': `${t.k === 'half' ? 'Carry on' : t.k === 'due' ? 'Start' : t.more ? 'Next round' : t.k === 'wait' ? 'Do it today anyway' : 'Do it anyway'}: ${name}`, onclick: () => begin(id) }, t.k === 'half' ? 'Carry on' : t.k === 'due' ? 'Start' : t.more ? 'Next round' : t.k === 'wait' ? 'Do it today anyway' : 'Do it anyway')), t.k !== 'stop' && c && newsLine(c), gl && A.goals.aimRow(gl), t.k === 'due' && frees(id) && h('div', { class: 'ifoot' }, h('p', { class: 'small' }, `No time for this one? Then ${ofIssue(frees(id))} can go today.`), h('button', { class: 'chip', 'aria-label': `Not today: ${name}`, onclick: () => { r.skip = M.day(); A.save(); A.paint(); } }, 'Not today'))); };
  const gs = goalsOn(), gHas = gs.filter(x => rec.routines[x.id]), gNot = gs.filter(x => !rec.routines[x.id]); gHas.sort((a, b) => (order[when(rec.routines[a.id]).k] ?? 6) - (order[when(rec.routines[b.id]).k] ?? 6));
  const has = l.filter(c => A.routineOf(c)), not = l.filter(c => !A.routineOf(c)), rank = c => order[when(A.routineOf(c)).k] ?? 6, look = has.filter(c => !A.blocked() && lookDue(c, A.routineOf(c)).due); has.sort((a, b) => rank(a) - rank(b) || (+painNow(b) || 0) - (+painNow(a) || 0));
  const reached = A.blocked() || !A.goals ? [] : A.goals.all().filter(x => x.st === 'done').map(x => ({ g: x, w: A.goals.weekly(x) })).filter(x => x.w?.due && !x.w.off); // goals they reached, when the session that keeps them is due
  put('today', [top('Today', new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })), A.stopActive() || A.wholeOpen() || A.redWait() ? strip(1) : null, ...old.orders, morningCard(),
    l.length > 0 && !A.blocked() && h('button', { class: 'go' + (up || has.some(c => rank(c) <= 0) ? ' alt' : ''), onclick: () => MORE.quick() }, up ? 'Updated today. Change it' : 'Quick update'),
    (has.length + gHas.length > 0 || g) && h('div', {}, h('h2', {}, 'Your sessions'), h('p', { class: 'small' }, A.blocked() ? 'They wait until the warning is checked.' : has.length + gHas.length > 1 ? `One session per ${!gHas.length ? 'issue' : has.length ? 'issue or goal' : 'goal'}. Do them one at a time, with a break in between.` : 'Stop any time it feels wrong.'), fullSay() && h('p', {}, fullSay())),
    ...has.map(c => card(A.routineOf(c), c)), ...gHas.map(x => card(rec.routines[x.id], null, x)), g && card(g, null),
    ...look.map(c => h('div', { class: 'row' }, h('div', { style: hue(c) }, h('h3', {}, dot(c), ` ${short(c)}: is it working?`), h('p', { class: 'small' }, 'It is time to check. That takes a minute.')), h('button', { class: 'link', 'aria-label': `Check now: ${short(c)}`, onclick: () => A.checkNow(c) }, 'Check now'))),
    not.length > 0 && h('div', {}, h('h2', {}, has.length ? 'No session yet' : 'What comes next'), ...not.map(c => { const x = step(c); return h('div', { class: 'row' }, h('div', { style: hue(c) }, h('h3', {}, dot(c), ' ', short(c)), h('p', { class: 'small' }, x.say)), x.k !== 'stop' && h('button', { class: 'link', 'aria-label': `${x.s || x.b}: ${short(c)}`, onclick: x.go }, x.s || x.b)); })),
    ...reached.map(({ g: x, w }) => h('div', { class: 'row' }, h('div', { style: hue(x) }, h('h3', {}, dot(x), ' ', A.goals.title(x)), h('p', { class: 'small' }, `You reached it. Once a week keeps it: ${low(w.say)}`)), h('button', { class: 'link', 'aria-label': `Open the weekly session: ${A.goals.title(x)}`, onclick: () => A.go('routine', x.id) }, 'Open'))),
    gNot.length > 0 && h('div', {}, !not.length && h('h2', {}, has.length + gHas.length ? 'No session yet' : 'What comes next'), ...gNot.map(x => { const y = A.goals.step(x); return h('div', { class: 'row' }, h('div', { style: hue(x) }, h('h3', {}, dot(x), ' ', A.goals.title(x)), h('p', { class: 'small' }, y.say)), y.k !== 'stop' && h('button', { class: 'link', 'aria-label': `${y.s || y.b}: ${A.goals.title(x)}`, onclick: y.go }, y.s || y.b)); })),
    !l.length && !g && !gs.length && h('div', { class: 'list' }, h('p', {}, 'Nothing planned. Show me what hurts, or pick what you want to get better at. The sessions of both stand here.'), h('button', { class: 'go', onclick: () => A.go('body') }, 'Show me on the body'), h('button', { class: 'go alt', onclick: () => A.goals.pickGoal({}) }, 'Pick a goal'))]);
}

// ---------- what issues share ----------
let pair = [], webv = null, lit = '';
// The side of the body from which all picked spots show best: the middle of their directions, or the back when they stand opposite each other.
const facing = l => { let x = 0, y = 0; for (const c of l) { const s = AT.spotsOf(c)[0]; if (!s) continue; const a = AT.yawOf(s) * Math.PI / 180; x += Math.cos(a); y += Math.sin(a); } return Math.hypot(x, y) < .35 ? 180 : Math.round(Math.atan2(y, x) * 180 / Math.PI); };
const EV = { strong: ['Well shown', 'Shown in patients, or in several studies that agree.'], moderate: ['Some good studies', 'Shown in good studies, but few of them or with limits.'], weak: ['Weak proof', 'Small or mixed studies, or only seen together.'], none: ['Not shown', 'Many people believe it, but the studies I found do not support it.'], fact: ['How the body is built', 'Plain anatomy. It does not say that one feeds the other.'] };
const evTag = e => h('span', { class: 'tag' + (e === 'strong' || e === 'fact' ? '' : ' lo') }, (EV[e] || EV.weak)[0]), srcOf = s => s && h('p', { class: 'src' }, ...[].concat(s).slice(0, 2).map(x => h('a', { href: x.u, target: '_blank', rel: 'noopener' }, x.t)));
const LNAME = { muscle: 'Muscles', nerve: 'Nerves', root: 'Nerve roots in the spine', joint: 'Joints', line: 'Fascia lines', load: 'What stirs it up', refer: 'Pain felt somewhere else' }, LLOOK = { muscle: 'muscle', line: 'muscle', nerve: 'nerve', root: 'nerve', joint: 'joint', refer: 'skin', load: 'muscle' };
function drawLinks() {
  hues(); const l = live(), tabs = A.sys ? [A.sys.tabs(drawLinks)] : []; webv?.stop(); webv = null; clearPics(); if (A.sys?.on) return drawSystem(l, tabs); pair = pair.filter(id => l.some(c => c.id === id)); if (!WEB() || l.length < 2) return put('links', [top('Links', ''), ...tabs, ...soloWarn(l), h('p', {}, l.length > 1 ? 'I could not load this part just now. Close the app and open it again. Your issues are safe.' : l.length ? 'You have one issue. When there is a second one, I lay them over each other here: which muscles, nerves, joints and fascia they share, which they don’t, and whether they rise and fall together.' : 'Once you have two issues, I lay them over each other here: what they share, what they don’t, and whether they rise and fall together.'), l.length < 2 && h('button', { class: 'go', onclick: () => A.go('body') }, l.length ? 'Add another issue' : 'Show me on the body')]);
  let res; try { res = WEB().all(A.rec); } catch (e) { console.error('overlap', e); res = { pairs: [], hubs: [], say: 'I could not work out the links just now.' }; }
  if (pair.length < 2) { const p = res.pairs[0]; pair = p ? [p.a, p.b] : l.slice(0, 2).map(c => c.id); }
  const on = pair.map(A.byId), two = on.length === 2 && res.pairs.find(p => pair.includes(p.a) && pair.includes(p.b)), box = h('div', { class: 'hero tall' }), can = AT?.start();
  const dress = () => { const lk = WEB().lights(pair, A.rec), t = {}, hot = lit && [...(two ? two.share : []), ...res.hubs].find(x => x.layer + x.id === lit), hl = new Set(hot?.parts || []); for (const [n, x] of Object.entries(lk)) { const sh = x.ids.length > 1; t[n] = hot ? hl.has(n) ? { c: AT.MARK, e: 1 } : { c: sh ? AT.MARK : solid(A.byId(x.ids[0])), e: .12 } : sh ? { c: AT.MARK, e: .9 } : { c: solid(A.byId(x.ids[0])), e: .2 + .5 * x.w }; } for (const n of hl) t[n] ||= { c: AT.MARK, e: 1 }; return { layers: LOOKS[look][1], plain: look === 'muscle' ? 1 : 0, tint: t, hide: bared(on.find(c => COVERS[c.region]), t), spots: on.flatMap(c => AT.spotsOf(c).map(p => ({ p: p.slice(0, 3), r: p[3] * .85, c: solid(c), a: .9 }))) }; };
  const looks = h('div', { class: 'chips scroll looks', role: 'group', 'aria-label': 'What to show' }, ...Object.entries(LOOKS).map(([k, [n]]) => h('button', { class: 'vchip', 'aria-pressed': String(look === k), onclick: () => { look = k; mark(); webv?.set(dress()); } }, n)));
  const round = h('button', { class: 'turn', onclick: () => webv?.fly({ yaw: Math.cos(webv.V.cam.yaw * Math.PI / 180) > 0 ? 180 : 0, dist: 6, at: [0, .87, 0], pitch: 3 }, 600) }, icon('M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5'), 'Turn');
  const mark = () => [...looks.children].forEach((b, i) => { if (i < Object.keys(LOOKS).length) b.setAttribute('aria-pressed', String(Object.keys(LOOKS)[i] === look)); });
  const show = x => { lit = lit === x.layer + x.id ? '' : x.layer + x.id; if (lit) look = LLOOK[x.layer] || look; mark(); webv?.set(dress()); for (const b of $('#links').querySelectorAll('[data-lit]')) b.setAttribute('aria-pressed', String(b.dataset.lit === lit)); if (lit) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  if (can) queueMicrotask(() => { webv = AT.scene(box, { ...dress(), live: 1, beat: 1, floor: .16, cam: { yaw: facing(on), pitch: 3, dist: 6, at: [0, .87, 0] }, label: `${on.map(short).join(' and ')} laid over each other. Drag to turn it.` }); });
  // With many issues most pairs have nothing in common. Those stay folded, so the ones that matter can be seen.
  const dull = p => p.verdict.k === 'little' && !p.verdict.twin && !first(p, res), many = res.pairs.filter(dull).length > 3, near1 = res.pairs.filter(p => !many || !dull(p)), apart1 = many ? res.pairs.filter(dull) : [];
  const row1 = p => h('button', { class: 'row link1', onclick: () => { pair = [p.a, p.b]; lit = ''; drawLinks(); $('#links').scrollTop = 0; } }, h('span', {}, h('b', {}, `${short(A.byId(p.a))} and ${low(short(A.byId(p.b)))}`), h('span', { class: 'small', style: 'display:block' }, verd(p, res))), h('span', { 'aria-hidden': 'true' }, '›'));
  put('links', [top('Links', 'Lay your issues over each other.'), ...tabs,
    h('div', { class: 'chips', role: 'group', 'aria-label': 'Which issues' }, ...l.map(c => h('button', { class: 'chip isschip', style: hue(c), 'aria-pressed': String(pair.includes(c.id)), onclick: () => { lit = ''; if (pair.includes(c.id)) { if (pair.length < 3) return toast('Pick at least two'); pair = pair.filter(x => x !== c.id); } else pair = [...pair, c.id].slice(-4); drawLinks(); } }, dot(c), short(c)))),
    ...danger(res),
    can && h('div', { class: 'herobox' }, h('div', { class: 'figure1' }, box, round), looks, h('div', { class: 'key' }, ...on.map(c => h('span', { style: hue(c) }, dot(c), short(c))), h('span', {}, h('i', { class: 'hue shared' }), 'Shared'))),
    two ? twoView(two, show, res) : on.length > 2 ? h('div', {}, h('h2', {}, 'What runs through them'), h('p', {}, res.say), ...hubs(res.hubs.filter(x => x.ids.filter(i => pair.includes(i)).length > 1), show)) : null,
    res.pairs.length > 1 && h('div', {}, h('h2', {}, 'Every pair'), ...near1.map(row1), apart1.length > 0 && h('details', { class: 'more' }, h('summary', {}, `These look separate (${apart1.length})`), ...apart1.map(row1))),
    h('p', { class: 'small' }, 'Sharing a part does not prove that one issue feeds the other. This is for learning, not a diagnosis, and no physiotherapist has checked these links yet.')]);
}
// The second tab: the whole body as one system (sysview.js). What needs a check first stands above it here too.
function drawSystem(l, tabs) { let w = soloWarn(l); if (l.length > 1 && WEB()) try { w = danger(WEB().all(A.rec)); } catch (e) { console.error('overlap', e); } put('links', [top('Links', 'How your whole body works together.'), ...tabs, ...w, A.sys.view()]); }
// One issue can also be a warning by itself: both feet that go numb.
const soloWarn = l => { try { return l.length === 1 && WEB() ? (r => [...danger(r), r.note && h('p', {}, r.note)])(WEB().all(A.rec)) : []; } catch (e) { console.error('overlap', e); return []; } };
// Spots that can also hurt from the heart, a clot, a blood vessel or an organ. That stands above everything else, whichever issues are picked.
function danger(res) {
  const seen = new Set(), l = []; for (const p of res.pairs) for (const k of p.check || []) if (!seen.has(k.id)) { seen.add(k.id); l.push({ ...k, a: p.a, b: p.b }); } const soon = k => ['soon', 'today', 'now'].indexOf(k.level); for (const k of res.check || []) l.push(k); l.sort((x, y) => soon(y) - soon(x));
  return l.length ? [h('div', { class: 'card first1', role: 'note' }, h('h2', {}, 'Read this first'), ...l.map(k => h('div', {}, k.a && h('p', { class: 'small' }, `${short(A.byId(k.a))} and ${low(short(A.byId(k.b)))}`), h('p', {}, k.level !== 'soon' ? h('b', {}, k.say) : k.say), srcOf(k.src))))] : [];
}
// A spot that is in an open warning gets no verdict with any other spot: the check comes first.
const first = (p, res) => !!p.first || res.pairs.some(q => q.check?.length && [q.a, q.b].some(id => id === p.a || id === p.b)), verd = (p, res) => first(p, res) ? 'A check comes first' : p.verdict.twin ? 'The same trouble on both sides' : VERD[p.verdict.k];
const VERD = { likely: 'They look linked', maybe: 'They could be linked', little: 'They look separate', unknown: 'Too early to say' };
const hubs = (l, show) => l.slice(0, 6).map(x => h('button', { class: 'row lit', 'data-lit': x.layer + x.id, 'aria-pressed': 'false', onclick: () => show(x) }, h('span', {}, h('b', {}, x.n), h('span', { class: 'small', style: 'display:block' }, x.say)), evTag(x.ev || 'fact')));
function twoView(p, show, res) {
  const a = A.byId(p.a), b = A.byId(p.b), t = p.time, v = p.verdict;
  const line = x => h('button', { class: 'row lit', 'data-lit': x.layer + x.id, 'aria-pressed': String(lit === x.layer + x.id), onclick: () => show(x) }, h('span', {}, h('b', {}, x.n), h('span', { class: 'small', style: 'display:block' }, x.say)), evTag(x.ev || 'fact')), rest = p.share.filter(x => x.more), top4 = {}; for (const s of p.share) if (!s.more) (top4[s.layer] ||= []).push(s);
  return h('div', { class: 'web' }, h('div', { class: 'card' }, h('p', { class: 'small' }, `${short(a)} and ${low(short(b))}`), h('h2', {}, verd(p, res)), h('p', {}, v.say), v.because?.length > 0 && h('div', {}, h('h3', {}, 'What points to a link'), h('ul', {}, ...v.because.map(x => h('li', {}, x)))), v.against?.length > 0 && h('div', {}, h('h3', {}, 'What speaks against it'), h('ul', {}, ...v.against.map(x => h('li', {}, x)))), v.open?.length > 0 && h('div', {}, h('h3', {}, 'Not known yet'), h('ul', {}, ...v.open.map(x => h('li', {}, x)))), p.note && h('p', {}, p.note)),
    h('div', {}, h('h2', {}, 'What they share'), p.share.length ? AT?.start() && h('p', { class: 'small' }, 'Tap one to light it up on the body.') : h('p', {}, v.k === 'unknown' ? 'Nothing that I can find yet. That can still change when both are worked out.' : `Nothing that I can find.${first(p, res) || v.k !== 'little' ? '' : ' That is useful to know: treat them as two separate things.'}`), ...Object.entries(top4).map(([k, l]) => h('div', { class: 'sec' }, h('h3', {}, LNAME[k] || k), ...l.map(line))), rest.length > 0 && h('details', { class: 'more' }, h('summary', {}, `Smaller things they share (${rest.length})`), ...rest.map(line))),
    p.apart?.length > 0 && h('details', { class: 'more' }, h('summary', {}, 'What they don’t share'), ...p.apart.map(x => h('div', { class: 'row one' }, h('div', {}, h('b', {}, x.n || LNAME[x.layer]), h('p', { class: 'small' }, x.say))))),
    h('div', {}, h('h2', {}, 'Over time, in your own numbers'), both(a, b), h('p', {}, t.say), t.k === 'few' && t.need > 0 && h('div', { class: 'meter', role: 'img', 'aria-label': `${t.n} of ${t.need} days` }, h('i', { style: `width:${Math.min(100, t.n / t.need * 100)}%` }))),
    window.SIDES?.facts([a, b]),
    p.known?.some(k => k.fits !== false) && h('div', {}, h('h2', {}, 'What studies found'), ...p.known.filter(k => k.fits !== false).map(k => h('div', { class: 'row one' }, h('div', {}, evTag(k.ev), h('p', {}, k.say), srcOf(k.src))))),
    p.myth?.length > 0 && h('div', {}, h('h2', {}, 'Often said, not shown'), ...p.myth.map(k => h('div', { class: 'row one' }, h('div', {}, h('p', {}, k.say), srcOf(k.src))))),
    p.test ? h('div', { class: 'card' }, h('h2', {}, 'Test it on yourself'), h('p', { class: 'small' }, `${p.test.days} days`), h('p', {}, p.test.say), p.test.watch && h('p', {}, p.test.watch), p.test.stop && h('p', { class: 'small' }, p.test.stop), h('button', { class: 'go', onclick: () => begins(p) }, running(p) ? 'Running. See how it goes' : 'Start this test')) : p.test_why && h('p', { class: 'small' }, p.test_why));
}
// A test they started: kept in the record, so the coach and this screen know about it.
const running = p => (A.rec.linktests || []).find(t => !t.done && [t.a, t.b].sort().join() === [p.a, p.b].sort().join());
function begins(p) { const r = running(p); if (r) return MORE.quick(); (A.rec.linktests ||= []).push({ id: 'lt' + Date.now().toString(36), a: p.a, b: p.b, at: M.day(), days: p.test.days, say: p.test.say }); A.save(); toast('Started. Score both every day in the quick update'); drawLinks(); }
// Two lines on one scale, both named at their end.
function both(a, b) {
  const pick = c => P.numbers(A.rec, c).slice(-45), la = pick(a), lb = pick(b); if (la.length < 2 && lb.length < 2) return null; const ds = [...la, ...lb].map(x => x.d).sort(), w = 340, hh = 150, L = 22, R = 14, Tt = 10, B = 24, t0 = M.date(ds[0]), span = Math.max(1, (M.date(ds.at(-1)) - t0) / 864e5), X = d => L + (w - L - R) * ((M.date(d) - t0) / 864e5) / span, Y = v => Tt + (hh - Tt - B) * (1 - v / 10), g = (n, o, t) => { const e = document.createElementNS(S, n); for (const [k, v] of Object.entries(o)) e.setAttribute(k, v); if (t != null) e.textContent = t; return e; };
  const svg = g('svg', { viewBox: `0 0 ${w} ${hh}`, class: 'chart', role: 'img', 'aria-label': `Pain in ${short(a)} and ${short(b)}, day by day` }); for (const v of [0, 5, 10]) svg.append(g('line', { x1: L, x2: w - R, y1: Y(v), y2: Y(v), class: 'grid' }), g('text', { x: L - 6, y: Y(v) + 4, class: 'ax', 'text-anchor': 'end' }, v)); svg.append(g('text', { x: L, y: hh - 6, class: 'ax' }, nice(ds[0])), g('text', { x: w - R, y: hh - 6, class: 'ax', 'text-anchor': 'end' }, nice(ds.at(-1))));
  for (const [c, l] of [[a, la], [b, lb]]) if (l.length) svg.append(g('path', { d: l.map((p, i) => `${i ? 'L' : 'M'}${X(p.d).toFixed(1)} ${Y(p.y).toFixed(1)}`).join(''), class: 'ln', style: hue(c) + ';stroke:var(--hue)' }), g('circle', { r: 5, cx: X(l.at(-1).d), cy: Y(l.at(-1).y), class: 'pt', style: hue(c) + ';fill:var(--hue)' }));
  const tip = h('p', { class: 'small', role: 'status' }, 'Pain out of 10. Touch the lines to see a day.'), at = ev => { const r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * w, d = [...new Set(ds)].reduce((p, q) => Math.abs(X(q) - x) < Math.abs(X(p) - x) ? q : p), on = l => l.find(p => p.d === d)?.y; tip.textContent = `${nice(d)}: ${[[a, on(la)], [b, on(lb)]].filter(z => z[1] != null).map(([c, y]) => `${low(short(c))} ${y}`).join(', ')}`; }; svg.addEventListener('pointermove', at); svg.addEventListener('pointerdown', at);
  return h('div', {}, svg, h('div', { class: 'key' }, h('span', { style: hue(a) }, dot(a), short(a)), h('span', { style: hue(b) }, dot(b), short(b))), tip);
}
const leave = () => { hero?.stop(); webv?.stop(); hero = webv = null; clearPics(); A.goals?.clear(); };
return { drawn, put, top, least, daysSay, lessSay, delSay, size, morningQ, plural, pausedBy, hues, hue, solid, short, full, feels, yours, dot, painNow, step, mornings, strip, warn, when, count, moves, doneFor, withIt, forIt, morning, morningCard, askMorning, heldBy, lookDue, todo: drawn(todo), backCard, bar: drawn(bar), drawIssues: drawn(drawIssues), drawSpace: drawn(drawSpace), drawToday: drawn(drawToday), drawLinks, leave, person, sheet, minutes, EV, open: t => { tab = t; }, pair: l => { pair = l; }, get tab() { return tab; } };
};
