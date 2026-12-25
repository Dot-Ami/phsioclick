// Dot Body: the screens that keep issues apart. All issues, one issue in its own space, today's sessions, and what issues share.
// app.js hands over what these screens need (A). more.js has the pieces of one issue (chart, ranking, checks). web.js finds the overlap.
window.SPACES = (A, MORE) => {
const { h, cap, nice, toast, W, REGIONS, MOVES, $ } = A, M = window.MEM, P = window.PAT, T = window.THINK, WEB = () => window.WEB, AT = window.ATLAS, S = 'http://www.w3.org/2000/svg';
const low = s => s ? s[0].toLowerCase() + s.slice(1) : s, all = () => A.rec.complaints, live = () => all().filter(c => c.status !== 'gone'), ago = d => M.ago(d);

// ---------- each issue keeps one colour, always with its name next to it ----------
const HUES = [['#00b894', '#00a888'], ['#f47230', '#e76624'], ['#6a4ce2', '#9887ef'], ['#ee7fac', '#e24d8b'], ['#257de0', '#338ced'], ['#008a17', '#0aac23']], GLOW = ['#00d9b0', '#ff8a3c', '#a893ff', '#ff86bd', '#58a9ff', '#35d24c'];
// A gone issue keeps its colour too, so a new one does not take it: when the old one comes back, no two look the same.
function hues() { const l = [...live(), ...all().filter(c => c.status === 'gone')], free = x => HUES.findIndex((_, k) => !x.some(c => c.hue === k)); for (const c of l) if (c.hue == null) { const k = free(l); const n = free(live()); c.hue = k >= 0 ? k : n >= 0 ? n : l.filter(x => x.hue != null).length % HUES.length; } }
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
const yours = c => c ? `your ${low(short(c)).replace(/^both /, '')}` : 'your body', plural = c => c?.side === 'both' && /^Both /.test(short(c));
P.name = short; const painNow = c => M.lastGiven(A.rec, c)?.n ?? '';
const person = () => h('button', { class: 'you', 'aria-label': 'About you: your record', onclick: () => A.go('record') }, icon('M12 12.5a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4zM4 20.5c.9-3.8 4-5.6 8-5.6s7.1 1.8 8 5.6'));
const icon = d => { const s = document.createElementNS(S, 'svg'), p = document.createElementNS(S, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; };
const top = (t, sub) => h('div', { class: 'stop1' }, h('div', {}, h('h1', {}, t), sub && h('p', { class: 'small' }, sub)), person());
const dot = c => h('i', { class: 'hue', style: hue(c), 'aria-hidden': 'true' });
const put = (id, kids) => { const r = $('#' + id), keep = r.scrollTop; r.replaceChildren(h('div', { class: 'pad' }, ...kids)); r.scrollTop = keep; };

// ---------- a warning that stands ----------
// One strip on top of Body, Issues, Today and every page of an issue, for as long as the warning is open. Its button lands on the warning itself.
const LV = () => window.KNOW.LEVELS;
function warn() {
  const o = A.rec.stop?.room; A.go('coach', o && (o === 'gen' || A.byId(o)) ? o : undefined); const land = () => { const l = $('#log'), e = [...l.querySelectorAll('.stop')].at(-1); if (e) l.scrollTop = e.offsetTop - l.offsetTop - 14; }; requestAnimationFrame(() => requestAnimationFrame(land));
}
// `all`: on a list of issues it also says that every session waits.
function strip(all) {
  const x = A.rec.stop; if (A.stopActive()) { const c = A.byId(x.room), more = x.also?.length || 0; return h('button', { class: 'strip', 'aria-label': `Open warning: ${LV()[x.level].title}. See the warning`, onclick: warn }, icon('M12 3.5L2.5 20h19zM12 10v4.6M12 17.4v.2'), h('span', {}, h('b', {}, LV()[x.level].title), h('span', {}, `${[c ? `From ${yours(c)}` : 'From what you told me', more && `and ${more} more`].filter(Boolean).join(', ')}${all && A.blocked() ? '. All sessions wait.' : ''}`)), h('span', { class: 'to' }, 'See it')); }
  if (A.wholeOpen()) return h('button', { class: 'strip calm', onclick: A.whole }, icon('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7.5v5.6M12 16.2v.2'), h('span', {}, h('b', {}, 'One question comes first'), h('span', {}, 'It is about you as a whole, so every session waits for it.')), h('span', { class: 'to' }, 'Answer'));
  return A.rec.hold ? h('button', { class: 'strip calm', onclick: () => A.go('today') }, icon('M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 8.5v7M14.5 8.5v7'), h('span', {}, h('b', {}, 'You were told to wait'), h('span', {}, 'No sessions until they say you can start.')), h('span', { class: 'to' }, 'Open')) : null;
}

// ---------- which day it is for a routine ----------
// Everything that says "today", "tomorrow" or "done" comes from here, so no two screens disagree.
const sessions = r => A.rec.sessions.filter(s => (s.cid || null) === (r.cid || null)), today1 = l => l.filter(s => s.at.slice(0, 10) === M.day()), doneToday = r => today1(sessions(r)).length > 0, gapOf = r => /every day/i.test(r.days || '') ? 1 : 2;
const lastOf = r => sessions(r).at(-1)?.at.slice(0, 10), due = r => { const l = lastOf(r); return !l || ago(l) >= gapOf(r); }, nextDay = r => { const n = gapOf(r) - ago(lastOf(r)); return n <= 1 ? 'tomorrow' : `on ${M.date(M.plus(M.day(), n)).toLocaleDateString('en-US', { weekday: 'long' })}`; };
const minutes = r => Math.max(2, Math.round(r.items.reduce((s, x) => s + (x.sets || 1) * ((x.secs || (x.reps || 10) * 3.5) * (x.side === 'each' ? 2 : 1) + 20), 0) / 60)), moves = r => `${r.items.length} move${r.items.length === 1 ? '' : 's'}`, begin = id => { const at = A.here(); A.go('routine', id); A.startRoutine(at); };
const count = r => { const all = sessions(r).length, n = A.rec.sessions.filter(s => s.rid === r.id).length, t = n => n === 1 ? 'once' : `${n} times`; return !all ? 'Not done yet.' : n === all ? `Done ${t(n)}.` : n ? `Done ${t(n)} with this one, ${all} in all.` : `This one not yet, ${all} session${all === 1 ? '' : 's'} before it.`; };
// Two routines that load the same muscles don't go on one day. The one that waited longest goes first, the other goes tomorrow. Nobody waits longer than the rest days of their own routine.
let turnsNow = null, drawing = 0; const drawn = f => (...a) => { if (!drawing++) turnsNow = null; try { return f(...a); } finally { if (!--drawing) turnsNow = null; } };
const turns = () => drawing ? turnsNow ||= dayPlan() : dayPlan();
function dayPlan() {
  const out = new Map(), hit = new Map(); let cl = []; try { cl = WEB()?.clash(A.rec) || []; } catch (e) { console.error('overlap', e); } if (!cl.length) return out; for (const x of cl) { const ids = x.ids || [x.a, x.b]; for (const a of ids) for (const b of ids) if (a !== b) (hit.get(a) || hit.set(a, new Set()).get(a)).add(b); }
  const l = live().filter(c => hit.has(c.id) && A.routineOf(c)).map(c => ({ c, r: A.routineOf(c), last: lastOf(A.routineOf(c)) || '' })), on = l.filter(x => doneToday(x.r)), go = l.filter(x => !on.includes(x) && due(x.r) && !A.pauseOf(x.c.id)).sort((a, b) => a.last < b.last ? -1 : a.last > b.last ? 1 : (+painNow(b.c) || 0) - (+painNow(a.c) || 0));
  for (const x of go) { const w = on.find(y => hit.get(x.c.id).has(y.c.id)), from = x.last ? M.plus(x.last, gapOf(x.r)) : x.r.at, put = new Set(A.rec.sessions.filter(s => hit.get(x.c.id).has(s.cid) && s.at.slice(0, 10) >= from && s.at.slice(0, 10) < M.day()).map(s => s.at.slice(0, 10))).size; if (w && put < gapOf(x.r)) out.set(x.c.id, w.c); else on.push(x); }
  return out;
}
// Where one routine stands today. k: stop, half (put off in the middle), pause, done, wait (another issue took the day), rest, due.
function when(r) {
  const c = A.byId(r.cid), p = A.pauseOf(c ? c.id : 'gen'), w = c && turns().get(c.id); if (c?.status === 'gone') return { k: 'gone', say: 'This issue is gone, so its routine rests.' };
  if (A.blocked()) return { k: 'stop', p, say: 'Waits until the warning is checked.' }; const half = !p && A.partOf(r); if (half) return { k: 'half', say: `${half.res.length} of ${r.items.length} moves done today.` }; if (doneToday(r)) return { k: 'done', p, say: `Done today. Next one ${nextDay(r)}.` }; if (p) return { k: 'pause', p, say: `Paused. ${pausedBy(p)}` };
  if (!due(r)) return { k: 'rest', say: `Rest day. Next one ${nextDay(r)}.` }; return w ? { k: 'wait', w, say: `Tomorrow, because it uses the same muscles as ${yours(w)}.` } : { k: 'due', say: `${r.days}.` };
}
const pausedBy = p => p.id && MOVES[p.id] && !p.say.toLowerCase().includes(MOVES[p.id].name.toLowerCase()) ? `${MOVES[p.id].name}: ${low(p.say)}` : p.say;
// A move that another session already had today.
const didToday = (id, but) => { const s = today1(A.rec.sessions).find(s => (s.cid || 'gen') !== (but || 'gen') && s.res?.some(x => x.id === id)); return s ? A.byId(s.cid) || { gen: 1 } : null; };
// Something waits on Today: a session that can start now, or a question about this morning.
const todo = () => !A.blocked() && (mornings().length > 0 || [...live().map(A.routineOf), A.rec.routines.gen].some(r => r && ['due', 'half'].includes(when(r).k)));

// ---------- the morning after ----------
// Asked once per session, from the next day on, and before that routine goes on. After ten days nobody remembers, so it is let go.
const morning = r => { const s = r && A.rec.sessions.filter(s => s.rid === r.id).at(-1), n = s ? ago(s.at.slice(0, 10)) : 0; return s && !s.next && n >= 1 && n <= 10 ? s : null; };
const mornings = () => A.blocked() ? [] : [...live(), null].map(c => ({ c, r: c ? A.routineOf(c) : A.rec.routines.gen })).filter(x => morning(x.r));
const morningQ = (c, s) => { const n = ago(s.at.slice(0, 10)), be = plural(c) ? 'were' : 'was'; return n === 1 ? `How ${be} ${yours(c)} this morning after yesterday’s session?` : `How ${be} ${yours(c)} the morning after your session on ${M.date(s.at.slice(0, 10)).toLocaleDateString('en-US', { weekday: 'long' })}?`; };
const FELT = [['fine', 'Same or better'], ['sore', 'A bit sorer'], ['worse', 'Clearly worse']], feltRow = (id, name, then) => h('div', { class: 'three', role: 'group', 'aria-label': name }, ...FELT.map(([v, t]) => h('button', { class: 'go alt', onclick: () => then(v) }, t)));
// One card for every issue that had a session: each has its own answer.
function morningCard(only, then = (id, v) => A.morningIs(id, v)) {
  const l = only ? mornings().filter(x => (x.c?.id || 'gen') === only) : mornings(); if (!l.length) return null; const say = h('p', { class: 'small' }, 'This decides whether that routine adds a little or eases off.');
  if (l.length === 1) return h('div', { class: 'card morn', style: hue(l[0].c) }, h('h3', {}, morningQ(l[0].c, morning(l[0].r))), feltRow(l[0].c?.id || 'gen', 'The morning after', v => then(l[0].c?.id || 'gen', v)), say);
  return h('div', { class: 'card morn' }, h('h3', {}, 'How was it the morning after?'), ...l.map(({ c, r }) => { const n = ago(morning(r).at.slice(0, 10)), t = c ? short(c) : r.title; return h('div', { class: 'ask1' }, h('div', { class: 'qh', style: hue(c) }, h('h4', {}, c && dot(c), ' ', t), h('span', { class: 'small' }, n === 1 ? 'yesterday’s session' : `session on ${M.date(morning(r).at.slice(0, 10)).toLocaleDateString('en-US', { weekday: 'long' })}`)), feltRow(c?.id || 'gen', t, v => then(c?.id || 'gen', v))); }), say);
}
// The same question on top of whatever is open, when they start a session or tap "Answer".
function askMorning(id, then) { const c = A.byId(id), r = A.rec.routines[id], s = morning(r); if (!s) return then?.(); const shut = sheet('Before the next session', h('p', { class: 'lead' }, morningQ(c, s)), h('div', { class: 'list' }, ...FELT.map(([v, t]) => h('button', { class: 'go alt', onclick: () => { shut(); if (A.morningIs(id, v) === 'fine') then?.(); } }, t))), h('p', { class: 'small' }, 'This decides whether that routine adds a little or eases off.')); }

// ---------- what comes next for one issue ----------
// One button, always the thing that helps this issue most right now. s and p: the short words for a small card.
const lookDue = (c, r) => { const at = [r.at, c.lookedAt].filter(Boolean).sort().at(-1), n = r.recheck ? r.recheck.days - ago(at) : 1; return { due: n <= 0 && sessions(r).length > 0, n, on: M.plus(M.day(), Math.max(0, n)) }; };
function step(c) {
  const chat = () => A.go('coach', c.id), r = A.routineOf(c);
  if (A.blocked()) return { k: 'stop', say: 'Waits until the warning is checked.', b: 'See the warning', go: warn };
  if (A.unasked(c)) return { k: 'safe', say: 'The safety questions are not done yet.', b: 'Answer them', go: chat };
  const m = morning(r); if (m) return { k: 'morn', say: morningQ(c, m), b: 'Answer', go: () => askMorning(c.id) };
  if (!c.judged) return { k: 'ask', say: 'A few more questions, then I can say what it could be.', b: 'Go on with the questions', s: 'Go on', go: chat };
  if (A.asking(c.id)) return { k: 'wait', say: 'There is a question waiting in its chat.', b: 'Answer it', go: chat };
  const t = r && when(r); if (t?.k === 'half') return { k: 'move', say: `You stopped halfway: ${t.say}`, b: 'Carry on', s: 'Carry on', go: () => begin(c.id) };
  if (t?.k === 'due') return { k: 'move', say: `Today’s session: ${moves(r)}, about ${minutes(r)} minutes.`, b: 'Start the session', s: 'Start', go: () => begin(c.id) };
  if (t?.k === 'pause') return { k: 'pause', say: `Its routine is paused. ${pausedBy(t.p)}`, p: 'Its routine is paused.', b: 'See what to do', s: 'See why', go: () => A.go('routine', c.id) };
  if (!r) return { k: 'plan', say: 'I know enough to suggest a routine.', b: 'See what should help', s: 'See it', go: chat };
  if (lookDue(c, r).due) return { k: 'look', say: 'Is the routine working? It is time to check.', b: 'Check now', go: () => A.checkNow(c) };
  if (t.k === 'wait') return { k: 'rest', say: `Next session: ${low(t.say)}`, b: 'Open its routine', s: 'Open', go: () => A.go('routine', c.id) };
  if (A.canCheck(c)) return { k: 'check', say: `${t.k === 'done' ? 'Today’s session is done. ' : ''}A quick check by hand would make my guess better.`, b: 'Check it by hand', s: 'Check it', go: () => MORE.check(c, { up: null }) };
  return { k: 'rest', say: t.say, b: 'Open its routine', s: 'Open', go: () => A.go('routine', c.id) };
}
// Which issue first, and why. Safety questions, then what can be done now, by what hurts most and is getting worse. A paused one comes after every one that is ready.
const READY = new Set(['morn', 'ask', 'wait', 'move', 'plan', 'look', 'check']);
function firstUp() {
  const l = live(); if (l.length < 2 || A.blocked()) return null; const s = l.map(c => { const n = +painNow(c) || 0, tr = P.trend(A.rec, c), x = step(c); return { c, x, n, tr, t: x.k === 'safe' ? 2 : READY.has(x.k) ? 1 : 0, v: n * 1.2 + (['up', 'worse'].includes(tr.k) || tr.d > 1 ? 2.5 : 0) + ({ ask: 1.5, wait: 2, morn: 2, move: 1, plan: 1, look: 1 }[x.k] || 0) }; }).sort((a, b) => b.t - a.t || b.v - a.v), a = s[0]; if (!a.t) return null;
  const most = l.every(c => c === a.c || (+painNow(c) || 0) < a.n), why = a.x.k === 'safe' ? '' : most && a.n > 0 ? 'It hurts most right now.' : ['up', 'worse'].includes(a.tr.k) ? 'It has been getting worse.' : a.x.k === 'move' ? 'Its session is due today.' : ''; return { ...a, why };
}

// ---------- all issues ----------
let pics = [];
const zonesOf = c => (c.zones || []).map(z => ['left', 'right'].includes(c.side) ? z.includes('|') ? z : `${z}|${c.side}` : z.split('|')[0]); // in the middle or on both sides: both halves light up
const clearPics = () => { for (const p of pics) p?.stop(); pics = []; };
// A still picture of the spot, in the colour of the issue.
function spotPic(c, dist = 1.75) { const b = h('div', { class: 'spic' }), at = AT?.spotsOf(c) || []; if (at.length && AT.start()) queueMicrotask(() => { pics.push(AT.scene(b, { layers: AT.VIEWS.muscles.l, plain: 1, tint: tintOf(c), spots: at.map(p => ({ p: p.slice(0, 3), r: p[3] * .9, c: solid(c), a: .9 })), cam: AT.camAt(at, dist), label: `Where it is: ${short(c)}` })); }); else b.append(MORE.mini(zonesOf(c))); return b; }
const guess = c => { if (!c.judged) return 'Not worked out yet'; const b = T.board(c, A.rec); return b.lost ? 'Nothing fits well yet' : `${cap(b.list[0].how)}: ${low(b.list[0].p.n)}`; };
function drawIssues() {
  hues(); clearPics(); const f = firstUp(), l = f ? [f.c, ...live().filter(c => c !== f.c)] : live(), gone = all().filter(c => c.status === 'gone');
  const card = c => { const n = painNow(c), x = step(c), r = A.routineOf(c), tr = P.trend(A.rec, c), one = f?.c === c, dir = tr.k === 'down' ? 'Getting better' : tr.k === 'up' ? 'Getting worse' : ''; return h('article', { class: 'iss' + (one ? ' first' : ''), style: hue(c) }, one && h('p', { class: 'start' }, 'Where to start'), h('button', { class: 'ihead', 'aria-label': `Open: ${full(c)}`, onclick: () => A.go('space', c.id) }, spotPic(c), h('div', {}, h('h2', {}, short(c)), feels(c) && h('p', { class: 'small' }, cap(feels(c))), c.judged && h('p', { class: 'small' }, guess(c)), r && ['safe', 'ask', 'wait', 'stop'].includes(x.k) && h('p', { class: 'small' }, `Routine: ${moves(r)}`), dir && h('span', { class: 'tag lo' }, dir)), n !== '' && h('b', { class: 'big' }, String(n), h('span', { class: 'small' }, '/10'))),
      x.k !== 'stop' && h('div', { class: 'ifoot' }, h('p', { class: 'small' }, [one && f.why, x.p || x.say].filter(Boolean).join(' ')), h('button', { class: 'chip' + (one || l.length === 1 ? ' main' : ''), 'aria-label': `${x.s || x.b}: ${short(c)}`, onclick: x.go }, x.s || x.b))); };
  put('issues', [top('Your issues', l.length > 1 ? 'Each one has its own chat, best guess and routine.' : ''), strip(1),
    !l.length && h('div', { class: 'list' }, h('p', {}, 'Nothing here yet. Show me where it is on the body, or tell me in words. Every issue you add gets a space of its own.'), h('button', { class: 'go', onclick: () => A.go('body') }, 'Show me on the body'), h('button', { class: 'go alt', onclick: () => tell() }, 'Tell me in words')),
    ...l.map(card),
    l.length > 0 && h('div', { class: 'two' }, h('button', { class: 'go alt', onclick: () => A.go('body') }, 'New issue'), h('button', { class: 'go alt', onclick: () => A.go('coach', 'gen') }, 'General chat')),
    l.length > 1 && h('button', { class: 'row link1', onclick: () => A.go('links') }, h('span', {}, h('b', {}, 'What do they share?'), h('span', { class: 'small', style: 'display:block' }, 'Lay your issues over each other')), h('span', { 'aria-hidden': 'true' }, '›')),
    gone.length > 0 && h('details', { class: 'more' }, h('summary', {}, `Gone (${gone.length})`), ...gone.map(c => h('div', { class: 'row' }, h('div', {}, h('h3', {}, short(c)), h('p', { class: 'small' }, `${nice(c.at)}${c.goneAt ? ' to ' + nice(c.goneAt) : ''}`)), h('div', { class: 'acts' }, h('button', { class: 'link', 'aria-label': `It is back: ${full(c)}`, onclick: A.parts().gone(c) }, 'It is back'), h('button', { class: 'link', 'aria-label': `Open: ${full(c)}`, onclick: () => A.go('space', c.id) }, 'Open')))))]);
}
const tell = () => { A.go('coach', 'gen'); $('#box').focus(); };

// ---------- the bar on top of one issue ----------
const TABS = [['over', 'Overview'], ['coach', 'Chat'], ['routine', 'Routine'], ['prog', 'Progress']];
let tab = 'over';
function bar(screen) {
  const e = $('#ibar'), on = ['coach', 'routine', 'space'].includes(screen), say = strip(), body = $('#body header'); $('#app').classList.toggle('in', on); e.hidden = !on; body.querySelector('.strip')?.remove(); if (say) body.append(say); if (!on) return; hues();
  const c = A.byId(A.roomOf()), n = c ? painNow(c) : '', now = screen === 'space' ? tab : screen, gen = !c, hot = gen ? A.asking('gen') : !A.blocked() && c.status !== 'gone' && (A.unasked(c) || !c.judged || A.asking(c.id));
  e.setAttribute('style', c ? hue(c) : ''); e.replaceChildren(h('div', { class: 'irow' }, h('button', { class: 'back', 'aria-label': 'Back to all issues', onclick: () => A.go('issues') }, icon('M15 5l-7 7 7 7')), h('button', { class: 'iname', 'aria-haspopup': 'dialog', 'aria-label': `${c ? short(c) : 'General chat'}. Switch to another issue`, onclick: switcher }, c && dot(c), h('b', {}, c ? short(c) : 'General chat'), icon('M6 9l6 6 6-6')), n !== '' && h('button', { class: 'ipain', 'aria-label': `Pain ${n} out of 10. Update it`, onclick: () => rate(c) }, h('b', {}, String(n)), '/10')),
    h('div', { class: 'itabs', role: 'tablist', 'aria-label': c ? short(c) : 'General chat' }, ...TABS.filter(([k]) => !gen || k === 'coach' || k === 'routine' && (A.rec.routines.gen || screen === 'routine')).map(([k, t]) => h('button', { role: 'tab', 'aria-selected': String(now === k), onclick: () => { if (k === 'coach' || k === 'routine') return A.go(k, A.roomOf()); tab = k; A.go('space', A.roomOf()); $('#space').scrollTop = 0; } }, t, k === 'coach' && hot && now !== 'coach' && h('i', { class: 'dot', 'aria-label': 'something is waiting' })))), ...[now === 'coach' && !A.stopActive() ? null : strip()].filter(Boolean)); // the page below starts where the bar ends
  const px = say && e.offsetHeight; px ? $('#app').style.setProperty('--ib', px + 'px') : $('#app').style.removeProperty('--ib');
}
function sheet(title, ...kids) { document.querySelector('.over')?.remove(); const shut = () => { o.remove(); removeEventListener('keydown', esc); }, esc = e => { if (e.key === 'Escape') shut(); }, s = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, h('div', { class: 'top' }, h('h2', {}, title), h('button', { class: 'x', 'aria-label': 'Close', onclick: () => shut() }, '×')), ...kids), o = h('div', { class: 'over', onclick: e => { if (e.target === o) shut(); } }, s); document.body.append(o); addEventListener('keydown', esc); s.querySelector('.x').focus({ preventScroll: true }); return shut; }
function switcher() {
  const at = A.roomOf(), scr = A.here(), to = id => { shut(); A.go(scr === 'space' && id !== 'gen' ? 'space' : scr === 'routine' && A.rec.routines[id] ? 'routine' : 'coach', id); }, say = drawn(c => { const x = step(c); return x.p || x.say; });
  const shut = sheet('Switch issue', h('div', { class: 'list' }, ...live().map(c => h('button', { class: 'pickrow', style: hue(c), 'aria-current': String(at === c.id), onclick: () => to(c.id) }, dot(c), h('span', {}, h('b', {}, short(c)), h('span', { class: 'small', style: 'display:block' }, say(c))), h('b', {}, painNow(c) === '' ? '' : `${painNow(c)}/10`))), h('button', { class: 'pickrow', 'aria-current': String(at === 'gen'), onclick: () => to('gen') }, h('i', { class: 'hue none' }), h('span', {}, h('b', {}, 'General chat'), h('span', { class: 'small', style: 'display:block' }, 'Anything that is not about one issue')))), h('button', { class: 'go alt', onclick: () => { shut(); A.go('body'); } }, 'New issue'));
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
let hero = null, look = 'muscle', pickd = '';
const LOOKS = { muscle: ['Muscles', { muscles: 1, skeleton: 1, skin: .1 }], nerve: ['Nerves', { nerves: 1, skeleton: .3, skin: .12 }], joint: ['Bones', { skeleton: 1, skin: .12 }], skin: ['Skin', { skin: 1 }], organ: ['Organs', { organs: 1, skeleton: .3, skin: .12 }] };
function heroOf(c) {
  const box = h('div', { class: 'hero' }), at = AT?.spotsOf(c) || []; if (!at.length || !AT.start()) return h('div', { class: 'hero flat' }, MORE.mini(zonesOf(c)));
  const dress = () => { const o = wov(c), t = tintOf(c), hot = pickd && o && [...o.muscles, ...(o.nerves || []), ...(o.joints || [])].find(x => x.id === pickd); if (hot?.parts) { for (const n in t) t[n].e *= .35; for (const n of hot.parts) t[n] = { c: AT.MARK, e: 1 }; } return { layers: LOOKS[look][1], plain: look === 'muscle' ? 1 : 0, tint: t, spots: at.map(p => ({ p: p.slice(0, 3), r: p[3], c: solid(c), a: hot ? .35 : .85 })) }; };
  hero?.stop(); const cam = AT.camAt(at, 2.7); queueMicrotask(() => { hero = AT.scene(box, { ...dress(), live: 1, cam, label: `${short(c)} on a detailed body. Drag to turn it.` }); });
  box.dress = () => hero?.set(dress()); return h('div', { class: 'herobox' }, h('div', { class: 'figure1' }, box, h('button', { class: 'turn', onclick: () => hero?.fly({ ...cam, shift: [0, 0] }, 400) }, 'Center')), h('div', { class: 'chips scroll looks', role: 'group', 'aria-label': 'What to show' }, ...Object.entries(LOOKS).map(([k, [n]]) => h('button', { class: 'vchip', 'aria-pressed': String(look === k), onclick: e => { look = k; for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); box.dress(); } }, n))));
}
function drawSpace() {
  hues(); const c = A.byId(A.roomOf()); if (!c) return A.go('issues'); hero?.stop(); hero = null; clearPics(); put('space', tab === 'prog' ? progress(c) : overview(c));
}
const way = e => h('div', { class: 'row' }, h('div', {}, h('h3', {}, W.WAYS[e.id].n), h('p', { class: 'small' }, W.WAYS[e.id].what)), h('span', { class: `tag ${e.role}` }, W.ROLES[e.role]));
// Where this issue stands, in four steps. What comes next is right under it.
function whereAt(c, b, r) {
  const L = r && lookDue(c, r), l = [['Questions', c.judged && !A.unasked(c)], ['Best guess', !!b && !b.lost], ['Routine', !!r], [r ? L.due ? 'Check now' : `Next check ${nice(L.on)}` : 'Next check', false]], i = l.findIndex(x => !x[1]);
  return h('ol', { class: 'steps4', style: hue(c), 'aria-label': 'Where this issue stands' }, ...l.map(([t, ok], k) => h('li', { class: ok ? 'on' : k === i ? 'now' : '', 'aria-current': k === i ? 'step' : null }, h('i', { 'aria-hidden': 'true' }, ok ? '✓' : String(k + 1)), h('span', {}, t, ok && h('span', { class: 'sr' }, ', done')))));
}
const backCard = c => h('div', { class: 'card next' }, h('p', {}, `You marked this as gone${c.goneAt ? ` on ${nice(c.goneAt)}` : ''}. Its chat, routine and numbers stay here to read.`), h('button', { class: 'go', onclick: A.parts().gone(c) }, 'It is back'));
const bookOf = id => (window.BOOK || []).find(m => m.id === id);
function overview(c) {
  const rec = A.rec, off = c.status === 'gone', x = off ? null : step(c), b = c.judged ? T.board(c, rec) : null, r = A.routineOf(c), ways = c.judged && !off ? W.weigh(c, rec).list.filter(e => ['main', 'helps', 'maybe', 'later'].includes(e.role)) : [], o = wov(c), other = live().filter(d => d !== c), q = M.doubts(rec).find(d => d.cid === c.id), H = heroOf(c), box = H.querySelector('.hero');
  // One list of what it involves. A tap shows it on the body and says what it does.
  const told = h('div', { class: 'told', 'aria-live': 'polite' }), tell1 = (y, k) => { const m = k === 'muscle' && bookOf(y.id); told.replaceChildren(...(y ? [h('div', { class: 'card' }, h('h3', {}, m ? m.name : y.n), h('p', {}, m ? m.job : `${cap(y.why || 'the spot')}.`), m && h('button', { class: 'link', onclick: () => MORE.muscle(m, { from: c }) }, 'More about it'))] : [])); };
  const row = (y, sub) => h('button', { class: 'chip', 'aria-pressed': String(pickd === y.id), onclick: e => { const on = pickd !== y.id; pickd = on ? y.id : ''; for (const z of e.currentTarget.closest('.inv').querySelectorAll('.chip')) z.setAttribute('aria-pressed', 'false'); e.currentTarget.setAttribute('aria-pressed', String(on)); look = sub; box?.dress?.(); H.querySelectorAll('.vchip').forEach((v, i) => { if (i < Object.keys(LOOKS).length) v.setAttribute('aria-pressed', String(Object.keys(LOOKS)[i] === look)); }); if (on) { e.currentTarget.closest('.sec').after(told); tell1(y, sub); } else told.replaceChildren(); } }, sub === 'muscle' && bookOf(y.id)?.name || y.n);
  return [h('h1', { class: 'sr' }, full(c)), off ? backCard(c) : whereAt(c, b, r),
    x && x.k !== 'stop' && h('div', { class: 'card next' }, h('p', { class: 'small' }, 'What comes next'), h('p', {}, x.say), h('button', { class: 'go', onclick: x.go }, x.b)), H,
    q && !off && MORE.doubtCard(q),
    c.judged && MORE.boardView(c),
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
    n && h('div', { class: 'card', style: 'margin-top:10px' }, h('p', { class: 'small' }, 'This would tell me most now'), h('h3', {}, n.x.name), h('p', {}, n.why), h('button', { class: 'go', onclick: () => MORE.check(c) }, `Do this check, ${n.x.secs < 90 ? 'about a minute' : 'about 2 minutes'}`)),
    ...l.slice(0, 3).map(x => x.e()), l.length > 3 && h('details', { class: 'more' }, h('summary', {}, `More I could use (${l.length - 3})`), ...l.slice(3).map(x => x.e())),
    kept.length > 0 && h('p', { class: 'small', style: 'margin-top:8px' }, `${n ? 'Some checks' : 'Hands-on checks'} for this spot wait. ${kept.slice(0, 2).join(' ')}`), c.judged && !A.asking(c.id) && T.every(c, A.rec).length > 1 && h('button', { class: 'link', onclick: () => MORE.allChecks(c) }, 'See every check for this spot'));
}
function progress(c) {
  const rec = A.rec, old = A.parts(c), off = c.status === 'gone', tr = P.trend(rec, c), own = P.own(rec).filter(l => l.cid === c.id && !l.two), said = MORE.linesOf(c.id), r = A.routineOf(c), lastN = P.numbers(rec, c).at(-1), wait = P.waiting(rec).find(w => w.c.id === c.id && w.need), cv = M.coverage(c, rec), tried = off || cv.list.some(x => x.k === 'tried' && x.ok) || old.tries?.querySelector('.row, .trybox'); // else "Tell me more" already asks for it
  return [h('div', {}, h('h1', {}, 'How it is going'), h('p', { class: 'small' }, `In your record since ${nice(c.at)}.`)), off && backCard(c),
    MORE.chart(c), h('p', {}, off ? lastN ? `The last number you gave was ${lastN.y} out of 10, on ${nice(lastN.d)}.` : 'You gave no pain number for this one.' : tr.say), !off && h('button', { class: 'go alt', onclick: () => rate(c) }, 'Add today’s number'),
    said > 0 && h('button', { class: 'row link1', onclick: () => MORE.openStory(c.id) }, h('span', {}, h('b', {}, `${said} line${said === 1 ? '' : 's'} in your story`), h('span', { class: 'small', style: 'display:block' }, 'Everything that happened with this one, by day')), h('span', { 'aria-hidden': 'true' }, '›')),
    ...own.map(l => h('div', { class: 'card' }, h('span', { class: 'tag' + (l.st === 'holds' ? '' : ' lo') }, l.st === 'holds' ? 'Held up twice' : l.st === 'faded' ? 'Stopped showing' : 'A clue so far'), h('h3', {}, l.title), h('p', {}, l.say), h('p', { class: 'small' }, l.sub))), wait && !own.length && h('div', { class: 'wait1' }, h('p', {}, 'What moves this pain?'), h('div', { class: 'meter', role: 'img', 'aria-label': `${wait.n} of ${wait.need} check-ins` }, h('i', { style: `width:${Math.min(100, wait.n / wait.need * 100)}%` })), h('p', { class: 'small' }, `${wait.n} of ${wait.need} check-ins until I can look for patterns.`)),
    !off && tellMore(c, cv, old.open),
    r && h('div', { class: 'row' }, h('div', {}, h('h3', {}, 'Its routine'), h('p', { class: 'small' }, `Started ${nice(r.at)}. ${count(r)}`)), h('button', { class: 'link', onclick: () => A.go('routine', c.id) }, 'Open')),
    MORE.handsList(c), old.tests, tried && old.tries, MORE.added(c),
    h('div', { class: 'list' }, h('button', { class: 'go alt', onclick: () => MORE.sheet(c) }, 'Make a page for a professional'), !off && h('button', { class: 'go alt', onclick: old.gone(c) }, 'It is gone')),
    h('div', {}, h('button', { class: 'link', onclick: e => MORE.sure(e.currentTarget.parentNode, `Delete ${short(c)}? Its chat, pain numbers, checks, routine and story lines go too. If it only got better, use “It is gone”, so I can still learn from it.`, 'Delete it', () => { if (A.dropProblem(c)) { A.go('issues'); toast('Deleted'); } }) }, 'Delete this issue'))];
}

// ---------- today ----------
function drawToday() {
  hues(); clearPics(); const rec = A.rec, l = live(), g = rec.routines.gen, old = A.parts(), up = MORE.updated(), order = { half: -1, due: 0, wait: 1, rest: 2, done: 3, pause: 4, stop: 5 };
  const card = (r, c) => { const t = when(r), id = c ? c.id : 'gen', name = c ? short(c) : r.title, names = r.items.map(x => MOVES[x.id].name), twice = t.k === 'due' ? r.items.map(x => didToday(x.id, id)).filter(Boolean) : []; return h('article', { class: 'iss', style: c ? hue(c) : '' }, h('button', { class: 'ihead', 'aria-label': `Open the routine: ${name}`, onclick: () => A.go('routine', id) }, c ? spotPic(c) : null, h('div', {}, h('h2', {}, name), h('p', { class: 'small' }, `${moves(r)}, about ${minutes(r)} minutes`), h('p', { class: 'small' }, names.slice(0, 3).join(', ') + (names.length > 3 ? ` and ${names.length - 3} more` : ''))), t.k === 'done' && h('span', { class: 'tag done' }, 'Done')),
    t.k !== 'stop' && h('div', { class: 'ifoot' }, h('p', { class: 'small' }, twice.length ? `You already did ${twice.length === 1 ? 'one of these' : `${twice.length} of these`} today${twice[0].id ? ` for ${yours(twice[0])}` : ''}.` : t.say), t.k === 'pause' ? h('button', { class: 'chip', 'aria-label': `See why: ${name}`, onclick: () => A.go('routine', id) }, 'See why') : h('button', { class: 'chip' + (['due', 'half'].includes(t.k) ? ' main' : ''), 'aria-label': `${t.k === 'half' ? 'Carry on' : t.k === 'due' ? 'Start' : t.k === 'wait' ? 'Do it today anyway' : 'Do it anyway'}: ${name}`, onclick: () => begin(id) }, t.k === 'half' ? 'Carry on' : t.k === 'due' ? 'Start' : t.k === 'wait' ? 'Do it today anyway' : 'Do it anyway'))); };
  const has = l.filter(c => A.routineOf(c)), not = l.filter(c => !A.routineOf(c)), rank = c => order[when(A.routineOf(c)).k] ?? 6, look = has.filter(c => !A.blocked() && lookDue(c, A.routineOf(c)).due); has.sort((a, b) => rank(a) - rank(b) || (+painNow(b) || 0) - (+painNow(a) || 0));
  put('today', [top('Today', new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })), A.stopActive() || A.wholeOpen() ? strip(1) : null, ...old.orders, morningCard(),
    l.length > 0 && !A.blocked() && h('button', { class: 'go' + (up || has.some(c => rank(c) <= 0) ? ' alt' : ''), onclick: () => MORE.quick() }, up ? 'Updated today. Change it' : 'Quick update'),
    (has.length > 0 || g) && h('div', {}, h('h2', {}, 'Your sessions'), h('p', { class: 'small' }, A.blocked() ? 'They wait until the warning is checked.' : has.length > 1 ? 'One session per issue. Do them one at a time, with a break in between.' : 'Stop any time it feels wrong.')),
    ...has.map(c => card(A.routineOf(c), c)), g && card(g, null),
    ...look.map(c => h('div', { class: 'row' }, h('div', { style: hue(c) }, h('h3', {}, dot(c), ` ${short(c)}: is it working?`), h('p', { class: 'small' }, 'It is time to check. That takes a minute.')), h('button', { class: 'link', 'aria-label': `Check now: ${short(c)}`, onclick: () => A.checkNow(c) }, 'Check now'))),
    not.length > 0 && h('div', {}, h('h2', {}, has.length ? 'No session yet' : 'What comes next'), ...not.map(c => { const x = step(c); return h('div', { class: 'row' }, h('div', { style: hue(c) }, h('h3', {}, dot(c), ' ', short(c)), h('p', { class: 'small' }, x.say)), x.k !== 'stop' && h('button', { class: 'link', 'aria-label': `${x.s || x.b}: ${short(c)}`, onclick: x.go }, x.s || x.b)); })),
    !l.length && !g && h('div', { class: 'list' }, h('p', {}, 'Nothing planned. Once you show me an issue and answer a few questions, its sessions stand here.'), h('button', { class: 'go', onclick: () => A.go('body') }, 'Show me on the body'))]);
}

// ---------- what issues share ----------
let pair = [], webv = null, lit = '';
// The side of the body from which all picked spots show best: the middle of their directions, or the back when they stand opposite each other.
const facing = l => { let x = 0, y = 0; for (const c of l) { const s = AT.spotsOf(c)[0]; if (!s) continue; const a = AT.yawOf(s) * Math.PI / 180; x += Math.cos(a); y += Math.sin(a); } return Math.hypot(x, y) < .35 ? 180 : Math.round(Math.atan2(y, x) * 180 / Math.PI); };
const EV = { strong: ['Well shown', 'Shown in patients, or in several studies that agree.'], moderate: ['Some good studies', 'Shown in good studies, but few of them or with limits.'], weak: ['Thin', 'Small or mixed studies, or only seen together.'], none: ['Not shown', 'Many people believe it, but the studies I found do not support it.'], fact: ['How the body is built', 'Plain anatomy. It does not say that one feeds the other.'] };
const evTag = e => h('span', { class: 'tag' + (e === 'strong' || e === 'fact' ? '' : ' lo') }, (EV[e] || EV.weak)[0]), srcOf = s => s && h('p', { class: 'src' }, ...[].concat(s).slice(0, 2).map(x => h('a', { href: x.u, target: '_blank', rel: 'noopener' }, x.t)));
const LNAME = { muscle: 'Muscles', nerve: 'Nerves', root: 'Nerve roots in the spine', joint: 'Joints', line: 'Fascia lines', load: 'What stirs it up', refer: 'Pain felt somewhere else' }, LLOOK = { muscle: 'muscle', line: 'muscle', nerve: 'nerve', root: 'nerve', joint: 'joint', refer: 'skin', load: 'muscle' };
function drawLinks() {
  hues(); const l = live(); webv?.stop(); webv = null; clearPics(); pair = pair.filter(id => l.some(c => c.id === id)); if (!WEB() || l.length < 2) return put('links', [top('Links', ''), h('p', {}, l.length > 1 ? 'I could not load this part just now. Close the app and open it again. Your issues are safe.' : l.length ? 'You have one issue. When there is a second one, I lay them over each other here: which muscles, nerves, joints and fascia they share, which they don’t, and whether they rise and fall together.' : 'Once you have two issues, I lay them over each other here: what they share, what they don’t, and whether they rise and fall together.'), l.length < 2 && h('button', { class: 'go', onclick: () => A.go('body') }, l.length ? 'Add another issue' : 'Show me on the body')]);
  let res; try { res = WEB().all(A.rec); } catch (e) { console.error('overlap', e); res = { pairs: [], hubs: [], say: 'I could not work out the links just now.' }; }
  if (pair.length < 2) { const p = res.pairs[0]; pair = p ? [p.a, p.b] : l.slice(0, 2).map(c => c.id); }
  const on = pair.map(A.byId), two = on.length === 2 && res.pairs.find(p => pair.includes(p.a) && pair.includes(p.b)), box = h('div', { class: 'hero tall' }), can = AT?.start();
  const dress = () => { const lk = WEB().lights(pair, A.rec), t = {}, hot = lit && [...(two ? two.share : []), ...res.hubs].find(x => x.layer + x.id === lit), hl = new Set(hot?.parts || []); for (const [n, x] of Object.entries(lk)) { const sh = x.ids.length > 1; t[n] = hot ? hl.has(n) ? { c: AT.MARK, e: 1 } : { c: sh ? AT.MARK : solid(A.byId(x.ids[0])), e: .12 } : sh ? { c: AT.MARK, e: .9 } : { c: solid(A.byId(x.ids[0])), e: .2 + .5 * x.w }; } for (const n of hl) t[n] ||= { c: AT.MARK, e: 1 }; return { layers: LOOKS[look][1], plain: look === 'muscle' ? 1 : 0, tint: t, spots: on.flatMap(c => AT.spotsOf(c).map(p => ({ p: p.slice(0, 3), r: p[3] * .85, c: solid(c), a: .9 }))) }; };
  const looks = h('div', { class: 'chips scroll looks', role: 'group', 'aria-label': 'What to show' }, ...Object.entries(LOOKS).map(([k, [n]]) => h('button', { class: 'vchip', 'aria-pressed': String(look === k), onclick: () => { look = k; mark(); webv?.set(dress()); } }, n)));
  const round = h('button', { class: 'turn', onclick: () => webv?.fly({ yaw: Math.cos(webv.V.cam.yaw * Math.PI / 180) > 0 ? 180 : 0, dist: 6, at: [0, .87, 0], pitch: 3 }, 600) }, icon('M20 11a8 8 0 0 0-14-4L4 9M4 4v5h5M4 13a8 8 0 0 0 14 4l2-2M20 20v-5h-5'), 'Turn');
  const mark = () => [...looks.children].forEach((b, i) => { if (i < Object.keys(LOOKS).length) b.setAttribute('aria-pressed', String(Object.keys(LOOKS)[i] === look)); });
  const show = x => { lit = lit === x.layer + x.id ? '' : x.layer + x.id; if (lit) look = LLOOK[x.layer] || look; mark(); webv?.set(dress()); for (const b of $('#links').querySelectorAll('[data-lit]')) b.setAttribute('aria-pressed', String(b.dataset.lit === lit)); if (lit) box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  if (can) queueMicrotask(() => { webv = AT.scene(box, { ...dress(), live: 1, beat: 1, floor: .16, cam: { yaw: facing(on), pitch: 3, dist: 6, at: [0, .87, 0] }, label: `${on.map(short).join(' and ')} laid over each other. Drag to turn it.` }); });
  put('links', [top('Links', 'Lay your issues over each other.'),
    h('div', { class: 'chips', role: 'group', 'aria-label': 'Which issues' }, ...l.map(c => h('button', { class: 'chip isschip', style: hue(c), 'aria-pressed': String(pair.includes(c.id)), onclick: () => { lit = ''; if (pair.includes(c.id)) { if (pair.length < 3) return toast('Pick at least two'); pair = pair.filter(x => x !== c.id); } else pair = [...pair, c.id].slice(-4); drawLinks(); } }, dot(c), short(c)))),
    ...danger(res),
    can && h('div', { class: 'herobox' }, h('div', { class: 'figure1' }, box, round), looks, h('div', { class: 'key' }, ...on.map(c => h('span', { style: hue(c) }, dot(c), short(c))), h('span', {}, h('i', { class: 'hue shared' }), 'Shared'))),
    two ? twoView(two, show, res) : on.length > 2 ? h('div', {}, h('h2', {}, 'What runs through them'), h('p', {}, res.say), ...hubs(res.hubs.filter(x => x.ids.filter(i => pair.includes(i)).length > 1), show)) : null,
    res.pairs.length > 1 && h('div', {}, h('h2', {}, 'Every pair'), ...res.pairs.map(p => h('button', { class: 'row link1', onclick: () => { pair = [p.a, p.b]; lit = ''; drawLinks(); $('#links').scrollTop = 0; } }, h('span', {}, h('b', {}, `${short(A.byId(p.a))} and ${low(short(A.byId(p.b)))}`), h('span', { class: 'small', style: 'display:block' }, verd(p, res))), h('span', { 'aria-hidden': 'true' }, '›')))),
    h('p', { class: 'small' }, 'Sharing a part does not prove that one issue feeds the other. This is for learning, not a diagnosis, and no physiotherapist has checked these links yet.')]);
}
// Spots that can also hurt from the heart, a clot, a blood vessel or an organ. That stands above everything else, whichever issues are picked.
function danger(res) {
  const seen = new Set(), l = []; for (const p of res.pairs) for (const k of p.check || []) if (!seen.has(k.id)) { seen.add(k.id); l.push({ ...k, a: p.a, b: p.b }); } l.sort((x, y) => (y.level === 'now') - (x.level === 'now'));
  return l.length ? [h('div', { class: 'card first1', role: 'note' }, h('h2', {}, 'Read this first'), ...l.map(k => h('div', {}, h('p', { class: 'small' }, `${short(A.byId(k.a))} and ${low(short(A.byId(k.b)))}`), h('p', {}, k.level === 'now' ? h('b', {}, k.say) : k.say), srcOf(k.src))))] : [];
}
// A spot that is in an open warning gets no verdict with any other spot: the check comes first.
const first = (p, res) => res.pairs.some(q => q.check?.length && [q.a, q.b].some(id => id === p.a || id === p.b)), verd = (p, res) => first(p, res) ? 'A check comes first' : VERD[p.verdict.k];
const VERD = { likely: 'They look linked', maybe: 'They could be linked', little: 'They look separate', unknown: 'Too early to say' };
const hubs = (l, show) => l.slice(0, 6).map(x => h('button', { class: 'row lit', 'data-lit': x.layer + x.id, 'aria-pressed': 'false', onclick: () => show(x) }, h('span', {}, h('b', {}, x.n), h('span', { class: 'small', style: 'display:block' }, x.say)), evTag(x.ev || 'fact')));
function twoView(p, show, res) {
  const a = A.byId(p.a), b = A.byId(p.b), t = p.time, v = p.verdict;
  const line = x => h('button', { class: 'row lit', 'data-lit': x.layer + x.id, 'aria-pressed': String(lit === x.layer + x.id), onclick: () => show(x) }, h('span', {}, h('b', {}, x.n), h('span', { class: 'small', style: 'display:block' }, x.say)), evTag(x.ev || 'fact')), rest = p.share.filter(x => x.more), top4 = {}; for (const s of p.share) if (!s.more) (top4[s.layer] ||= []).push(s);
  return h('div', { class: 'web' }, h('div', { class: 'card' }, h('p', { class: 'small' }, `${short(a)} and ${low(short(b))}`), h('h2', {}, verd(p, res)), h('p', {}, v.say), v.because?.length > 0 && h('div', {}, h('h3', {}, 'What points to a link'), h('ul', {}, ...v.because.map(x => h('li', {}, x)))), v.against?.length > 0 && h('div', {}, h('h3', {}, 'What speaks against it'), h('ul', {}, ...v.against.map(x => h('li', {}, x))))),
    h('div', {}, h('h2', {}, 'What they share'), p.share.length ? AT?.start() && h('p', { class: 'small' }, 'Tap one to light it up on the body.') : h('p', {}, `Nothing that I can find.${first(p, res) ? '' : ' That is useful to know: treat them as two separate things.'}`), ...Object.entries(top4).map(([k, l]) => h('div', { class: 'sec' }, h('h3', {}, LNAME[k] || k), ...l.map(line))), rest.length > 0 && h('details', { class: 'more' }, h('summary', {}, `Smaller things they share (${rest.length})`), ...rest.map(line))),
    p.apart?.length > 0 && h('details', { class: 'more' }, h('summary', {}, 'What they don’t share'), ...p.apart.map(x => h('div', { class: 'row one' }, h('div', {}, h('b', {}, x.n || LNAME[x.layer]), h('p', { class: 'small' }, x.say))))),
    h('div', {}, h('h2', {}, 'Over time, in your own numbers'), both(a, b), h('p', {}, t.say), t.k === 'few' && t.need > 0 && h('div', { class: 'meter', role: 'img', 'aria-label': `${t.n} of ${t.need} days` }, h('i', { style: `width:${Math.min(100, t.n / t.need * 100)}%` }))),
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
const leave = () => { hero?.stop(); webv?.stop(); hero = webv = null; clearPics(); };
return { hues, hue, solid, short, full, feels, yours, dot, painNow, step, strip, warn, when, count, moves, didToday, morning, morningCard, askMorning, lookDue, todo: drawn(todo), backCard, bar: drawn(bar), drawIssues: drawn(drawIssues), drawSpace: drawn(drawSpace), drawToday: drawn(drawToday), drawLinks, leave, person, sheet, minutes, EV, open: t => { tab = t; }, pair: l => { pair = l; }, get tab() { return tab; } };
};
