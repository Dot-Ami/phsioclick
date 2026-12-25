// Dot Body: the screens that keep issues apart. All issues, one issue in its own space, today's sessions, and what issues share.
// app.js hands over what these screens need (A). more.js has the pieces of one issue (chart, ranking, checks). web.js finds the overlap.
window.SPACES = (A, MORE) => {
const { h, cap, nice, toast, W, REGIONS, MOVES, $ } = A, M = window.MEM, P = window.PAT, T = window.THINK, WEB = () => window.WEB, AT = window.ATLAS, S = 'http://www.w3.org/2000/svg';
const low = s => s ? s[0].toLowerCase() + s.slice(1) : s, all = () => A.rec.complaints, live = () => all().filter(c => c.status !== 'gone'), ago = d => M.ago(d);

// ---------- each issue keeps one colour, always with its name next to it ----------
const HUES = [['#00b894', '#00a888'], ['#f47230', '#e76624'], ['#6a4ce2', '#9887ef'], ['#ee7fac', '#e24d8b'], ['#257de0', '#338ced'], ['#008a17', '#0aac23']], GLOW = ['#00d9b0', '#ff8a3c', '#a893ff', '#ff86bd', '#58a9ff', '#35d24c'];
function hues() { const used = new Set(live().map(c => c.hue).filter(x => x != null)); for (const c of live()) if (c.hue == null) { let k = 0; while (used.has(k) && k < HUES.length) k++; c.hue = k < HUES.length ? k : used.size % HUES.length; used.add(c.hue); } }
const hueOf = c => (c?.hue ?? 0) % HUES.length, hue = c => c ? `--hue:light-dark(${HUES[hueOf(c)].join(',')})` : '', solid = c => GLOW[hueOf(c)];
// "Left shoulder" when that is enough to know which one is meant. Two issues in one spot get their full titles.
const short = c => { const n = cap(W.spotOf(c)); return live().some(o => o !== c && cap(W.spotOf(o)) === n) ? c.title : n; };
const painNow = c => M.lastGiven(A.rec, c)?.n ?? '';
const person = () => h('button', { class: 'you', 'aria-label': 'About you: your record', onclick: () => A.go('record') }, icon('M12 12.5a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4zM4 20.5c.9-3.8 4-5.6 8-5.6s7.1 1.8 8 5.6'));
const icon = d => { const s = document.createElementNS(S, 'svg'), p = document.createElementNS(S, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; };
const top = (t, sub) => h('div', { class: 'stop1' }, h('div', {}, h('h1', {}, t), sub && h('p', { class: 'small' }, sub)), person());
const dot = c => h('i', { class: 'hue', style: hue(c), 'aria-hidden': 'true' });
const put = (id, kids) => { const r = $('#' + id), keep = r.scrollTop; r.replaceChildren(h('div', { class: 'pad' }, ...kids)); r.scrollTop = keep; };

// ---------- what comes next for one issue ----------
// One button, always the thing that helps this issue most right now.
function step(c) {
  const chat = () => A.go('coach', c.id), r = A.routineOf(c), p = r && A.pauseOf(c.id);
  if (A.blocked()) return { k: 'stop', say: 'A warning in your chat comes first.', b: 'See the warning', go: () => A.go('coach') };
  if (A.unasked(c)) return { k: 'safe', say: 'The safety questions are not done yet.', b: 'Answer them', go: chat };
  if (!c.judged) return { k: 'ask', say: 'A few more questions, then I can say what it could be.', b: 'Go on with the questions', go: chat };
  if (A.asking(c.id)) return { k: 'wait', say: 'There is a question waiting in its chat.', b: 'Answer it', go: chat };
  if (r && !p && !doneToday(r) && due(r)) return { k: 'move', say: `Today’s session: ${r.items.length} moves, about ${minutes(r)} minutes.`, b: 'Start the session', go: () => begin(c.id) };
  if (r && p) return { k: 'pause', say: `Its routine is paused. ${p.say}`, b: 'See what to do', go: () => A.go('routine', c.id) };
  if (!r) return { k: 'plan', say: 'I know enough to suggest a routine.', b: 'See what should help', go: chat };
  if (A.canCheck(c)) return { k: 'check', say: 'A quick check by hand would make my guess better.', b: 'Check it by hand', go: () => MORE.check(c, { up: null }) };
  return { k: 'rest', say: doneToday(r) ? 'Session done today.' : `Next session ${nextDay(r)}.`, b: 'Open its routine', go: () => A.go('routine', c.id) };
}
const sessions = r => A.rec.sessions.filter(s => (s.cid || null) === (r.cid || null)), doneToday = r => sessions(r).some(s => s.at.slice(0, 10) === M.day()), gapOf = r => /every day/i.test(r.days || '') ? 1 : 2;
const lastOf = r => sessions(r).at(-1)?.at.slice(0, 10), due = r => { const l = lastOf(r); return !l || ago(l) >= gapOf(r); }, nextDay = r => { const n = gapOf(r) - ago(lastOf(r)); return n <= 1 ? 'tomorrow' : `in ${n} days`; };
const minutes = r => Math.max(2, Math.round(r.items.reduce((s, x) => s + (x.sets || 1) * ((x.secs || (x.reps || 10) * 3.5) * (x.side === 'each' ? 2 : 1) + 20), 0) / 60)), begin = id => { A.go('routine', id); A.startRoutine(); };
// Which issue first, and why. Unfinished safety questions, then what hurts most and is getting worse.
function firstUp() {
  const l = live(); if (l.length < 2 || A.blocked()) return null; const s = l.map(c => { const n = +painNow(c) || 0, tr = P.trend(A.rec, c), x = step(c); return { c, x, n, tr, v: (x.k === 'safe' ? 20 : 0) + n * 1.2 + (tr.k === 'worse' || tr.d > 1 ? 2.5 : 0) + ({ ask: 1.5, wait: 2, move: 1, plan: 1, pause: .5 }[x.k] || 0) - (x.k === 'rest' ? 6 : 0) }; }).sort((a, b) => b.v - a.v), a = s[0]; if (a.x.k === 'rest') return null;
  const most = l.every(c => c === a.c || (+painNow(c) || 0) < a.n), why = a.x.k === 'safe' ? 'Its safety questions are not done yet.' : most && a.n > 0 ? `It hurts most right now, ${a.n} out of 10.` : a.tr.k === 'worse' ? 'It has been getting worse.' : a.x.k === 'move' ? 'Its session is due today.' : 'It is the one I know least about.'; return { ...a, why };
}

// ---------- all issues ----------
let pics = [];
const clearPics = () => { for (const p of pics) p?.stop(); pics = []; };
// A still picture of the spot, in the colour of the issue.
function spotPic(c, dist = 1.75) { const b = h('div', { class: 'spic' }), at = AT?.spotsOf(c) || []; if (at.length && AT.start()) queueMicrotask(() => { pics.push(AT.scene(b, { layers: AT.VIEWS.muscles.l, plain: 1, tint: tintOf(c), spots: at.map(p => ({ p: p.slice(0, 3), r: p[3] * .9, c: solid(c), a: .9 })), cam: AT.camAt(at, dist), label: `Where it is: ${short(c)}` })); }); else b.append(MORE.mini((c.zones || []).map(z => z.split('|')[0]))); return b; }
const guess = c => { if (!c.judged) return 'Not worked out yet'; const b = T.board(c, A.rec); return b.lost ? 'Nothing fits well yet' : `${cap(b.list[0].how)}: ${low(b.list[0].p.n)}`; };
function drawIssues() {
  hues(); clearPics(); const l = live(), gone = all().filter(c => c.status === 'gone'), f = firstUp();
  put('issues', [top('Your issues', l.length ? 'Each one has its own chat, its own guess and its own routine.' : ''),
    !l.length && h('div', { class: 'list' }, h('p', {}, 'Nothing here yet. Show me where it is on the body, or tell me in words. Every issue you add gets a space of its own.'), h('button', { class: 'go', onclick: () => A.go('body') }, 'Show me on the body'), h('button', { class: 'go alt', onclick: () => tell() }, 'Tell me in words')),
    f && h('div', { class: 'card first', style: hue(f.c) }, h('p', { class: 'small' }, 'Where to start'), h('h2', {}, short(f.c)), h('p', {}, `${f.why} ${f.x.say}`), h('button', { class: 'go', onclick: f.x.go }, f.x.b)),
    ...l.map(c => { const n = painNow(c), x = step(c), r = A.routineOf(c), tr = P.trend(A.rec, c); return h('article', { class: 'iss', style: hue(c) }, h('button', { class: 'ihead', 'aria-label': `Open: ${c.title}`, onclick: () => A.go('space', c.id) }, spotPic(c), h('div', {}, h('h2', {}, short(c)), h('p', { class: 'small' }, guess(c)), h('p', { class: 'small' }, r ? `Routine: ${r.items.length} moves${doneToday(r) ? ', done today' : ''}` : 'No routine yet'), ['better', 'worse'].includes(tr.k) && h('span', { class: 'tag lo' }, tr.k === 'better' ? 'Getting better' : 'Getting worse')), n !== '' && h('b', { class: 'big' }, String(n), h('span', { class: 'small' }, '/10'))),
      x.k !== 'stop' && h('div', { class: 'ifoot' }, h('p', { class: 'small' }, x.say), h('button', { class: 'chip', 'aria-label': `${x.b}: ${short(c)}`, onclick: x.go }, x.b))); }),
    l.length > 0 && h('div', { class: 'two' }, h('button', { class: 'go alt', onclick: () => A.go('body') }, 'New issue'), h('button', { class: 'go alt', onclick: () => A.go('coach', 'gen') }, 'General chat')),
    l.length > 1 && h('button', { class: 'row link1', onclick: () => A.go('links') }, h('span', {}, h('b', {}, 'What do they share?'), h('span', { class: 'small', style: 'display:block' }, 'Lay your issues over each other')), h('span', { 'aria-hidden': 'true' }, '›')),
    gone.length > 0 && h('details', { class: 'more' }, h('summary', {}, `Gone (${gone.length})`), ...gone.map(c => h('div', { class: 'row' }, h('div', {}, h('h3', {}, c.title), h('p', { class: 'small' }, `${nice(c.at)}${c.goneAt ? ' to ' + nice(c.goneAt) : ''}`)), h('div', { class: 'acts' }, h('button', { class: 'link', 'aria-label': `It is back: ${c.title}`, onclick: A.parts().gone(c) }, 'It is back'), h('button', { class: 'link', 'aria-label': `Open: ${c.title}`, onclick: () => A.go('space', c.id) }, 'Open')))))]);
}
const tell = () => { A.go('coach', 'gen'); $('#box').focus(); };

// ---------- the bar on top of one issue ----------
const TABS = [['over', 'Overview'], ['coach', 'Chat'], ['routine', 'Routine'], ['prog', 'Progress']];
let tab = 'over';
function bar(screen) {
  const e = $('#ibar'), on = ['coach', 'routine', 'space'].includes(screen); $('#app').classList.toggle('in', on); e.hidden = !on; if (!on) return; hues();
  const c = A.byId(A.roomOf()), n = c ? painNow(c) : '', now = screen === 'space' ? tab : screen, gen = !c, hot = gen ? A.asking('gen') : !A.blocked() && (A.unasked(c) || !c.judged || A.asking(c.id));
  e.setAttribute('style', c ? hue(c) : ''); e.replaceChildren(h('div', { class: 'irow' }, h('button', { class: 'back', 'aria-label': 'Back to all issues', onclick: () => A.go('issues') }, icon('M15 5l-7 7 7 7')), h('button', { class: 'iname', 'aria-haspopup': 'dialog', 'aria-label': `${c ? short(c) : 'General chat'}. Switch to another issue`, onclick: switcher }, c && dot(c), h('b', {}, c ? short(c) : 'General chat'), icon('M6 9l6 6 6-6')), n !== '' && h('button', { class: 'ipain', 'aria-label': `Pain ${n} out of 10. Update it`, onclick: () => rate(c) }, h('b', {}, String(n)), '/10')),
    h('div', { class: 'itabs', role: 'tablist', 'aria-label': c ? short(c) : 'General chat' }, ...TABS.filter(([k]) => !gen || k === 'coach' || k === 'routine' && (A.rec.routines.gen || screen === 'routine')).map(([k, t]) => h('button', { role: 'tab', 'aria-selected': String(now === k), onclick: () => { if (k === 'coach' || k === 'routine') return A.go(k, A.roomOf()); tab = k; A.go('space', A.roomOf()); $('#space').scrollTop = 0; } }, t, k === 'coach' && hot && now !== 'coach' && h('i', { class: 'dot', 'aria-label': 'something is waiting' })))));
}
function sheet(title, ...kids) { document.querySelector('.over')?.remove(); const shut = () => { o.remove(); removeEventListener('keydown', esc); }, esc = e => { if (e.key === 'Escape') shut(); }, s = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': title }, h('div', { class: 'top' }, h('h2', {}, title), h('button', { class: 'x', 'aria-label': 'Close', onclick: () => shut() }, '×')), ...kids), o = h('div', { class: 'over', onclick: e => { if (e.target === o) shut(); } }, s); document.body.append(o); addEventListener('keydown', esc); s.querySelector('.x').focus({ preventScroll: true }); return shut; }
function switcher() {
  const at = A.roomOf(), scr = A.here(), to = id => { shut(); A.go(scr === 'space' && id !== 'gen' ? 'space' : scr === 'routine' && A.rec.routines[id] ? 'routine' : 'coach', id); };
  const shut = sheet('Switch issue', h('div', { class: 'list' }, ...live().map(c => h('button', { class: 'pickrow', style: hue(c), 'aria-current': String(at === c.id), onclick: () => to(c.id) }, dot(c), h('span', {}, h('b', {}, short(c)), h('span', { class: 'small', style: 'display:block' }, step(c).say)), h('b', {}, painNow(c) === '' ? '' : `${painNow(c)}/10`))), h('button', { class: 'pickrow', 'aria-current': String(at === 'gen'), onclick: () => to('gen') }, h('i', { class: 'hue none' }), h('span', {}, h('b', {}, 'General chat'), h('span', { class: 'small', style: 'display:block' }, 'Anything that is not about one issue')))), h('button', { class: 'go alt', onclick: () => { shut(); A.go('body'); } }, 'New issue'));
}
// A pain number for this one issue, in one tap.
function rate(c) {
  const shut = sheet(`${short(c)}: how bad is it now?`, h('p', { class: 'small' }, 'At its worst today. 0 is no pain, 10 is the worst you can imagine.'), h('div', { class: 'scale eleven' }, ...[...Array(11).keys()].map(n => h('button', { class: 'chip', 'aria-label': `${n} out of 10`, onclick: () => { shut(); MORE.saveDay({ p: { [c.id]: n } }, '', { close() { A.paint(); } }); } }, String(n)))), h('button', { class: 'link', onclick: () => { shut(); MORE.quick(); } }, 'Update everything instead'));
}

// ---------- one issue ----------
// Which parts of the body it involves, as far as I can tell from the best guess and the spot.
const wov = c => { try { return WEB()?.of(c, A.rec) || null; } catch (e) { console.error('overlap', e); return null; } };
const tintOf = c => { const o = wov(c), t = {}; if (o) for (const [n, w] of Object.entries(o.parts || {})) if (w > .12) t[n] = { c: solid(c), e: .25 + .6 * Math.min(1, w) }; return t; };
let hero = null, look = 'muscle', pickd = '';
const LOOKS = { muscle: ['Muscles', { muscles: 1, skeleton: 1, skin: .1 }], nerve: ['Nerves', { nerves: 1, skeleton: .3, skin: .12 }], joint: ['Bones', { skeleton: 1, skin: .12 }], skin: ['Skin', { skin: 1 }], organ: ['Organs', { organs: 1, skeleton: .3, skin: .12 }] };
function heroOf(c) {
  const box = h('div', { class: 'hero' }), at = AT?.spotsOf(c) || []; if (!at.length || !AT.start()) return h('div', { class: 'hero flat' }, MORE.mini((c.zones || []).map(z => z.split('|')[0])));
  const dress = () => { const o = wov(c), t = tintOf(c), hot = pickd && o && [...o.muscles, ...(o.nerves || []), ...(o.joints || [])].find(x => x.id === pickd); if (hot?.parts) { for (const n in t) t[n].e *= .35; for (const n of hot.parts) t[n] = { c: AT.MARK, e: 1 }; } return { layers: LOOKS[look][1], plain: look === 'muscle' ? 1 : 0, tint: t, spots: at.map(p => ({ p: p.slice(0, 3), r: p[3], c: solid(c), a: hot ? .35 : .85 })) }; };
  hero?.stop(); const cam = AT.camAt(at, 2.7); queueMicrotask(() => { hero = AT.scene(box, { ...dress(), live: 1, cam, label: `${short(c)} on a detailed body. Drag to turn it.` }); });
  box.dress = () => hero?.set(dress()); return h('div', { class: 'herobox' }, h('div', { class: 'figure1' }, box, h('button', { class: 'turn', onclick: () => hero?.fly({ ...cam, shift: [0, 0] }, 400) }, 'Centre')), h('div', { class: 'chips scroll looks', role: 'group', 'aria-label': 'What to show' }, ...Object.entries(LOOKS).map(([k, [n]]) => h('button', { class: 'vchip', 'aria-pressed': String(look === k), onclick: e => { look = k; for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); box.dress(); } }, n))));
}
function drawSpace() {
  hues(); const c = A.byId(A.roomOf()); if (!c) return A.go('issues'); hero?.stop(); hero = null; clearPics(); put('space', tab === 'prog' ? progress(c) : overview(c));
}
const way = e => h('div', { class: 'row' }, h('div', {}, h('h3', {}, W.WAYS[e.id].n), h('p', { class: 'small' }, W.WAYS[e.id].what)), h('span', { class: `tag ${e.role}` }, W.ROLES[e.role]));
function overview(c) {
  const rec = A.rec, off = c.status === 'gone', x = off ? null : step(c), b = c.judged ? T.board(c, rec) : null, ways = c.judged && !off ? W.weigh(c, rec).list.filter(e => ['main', 'helps', 'maybe', 'later'].includes(e.role)) : [], o = wov(c), other = live().filter(d => d !== c), q = M.doubts(rec).find(d => d.cid === c.id), H = heroOf(c), box = H.querySelector('.hero');
  const book = (window.BOOK || []).filter(m => (c.zones || []).some(z => m.zones.includes(z.split('|')[0])) || !c.zones?.length && m.region === c.region).slice(0, 3);
  const row = (y, sub) => h('button', { class: 'chip', 'aria-pressed': String(pickd === y.id), onclick: e => { const on = pickd !== y.id; pickd = on ? y.id : ''; for (const z of e.currentTarget.closest('.inv').querySelectorAll('.chip')) z.setAttribute('aria-pressed', 'false'); e.currentTarget.setAttribute('aria-pressed', String(on)); look = sub; box?.dress?.(); H.querySelectorAll('.vchip').forEach((v, i) => { if (i < Object.keys(LOOKS).length) v.setAttribute('aria-pressed', String(Object.keys(LOOKS)[i] === look)); }); if (on) H.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } }, y.n);
  return [h('div', {}, h('h1', {}, c.title), off && h('p', { class: 'small' }, `You marked this as gone${c.goneAt ? ` on ${nice(c.goneAt)}` : ''}.`)), H,
    x && h('div', { class: 'card next' }, h('p', { class: 'small' }, 'Next step'), h('p', {}, x.say), h('button', { class: 'go', onclick: x.go }, x.b)),
    q && MORE.doubtCard(q),
    MORE.boardView(c),
    ways.length > 0 && h('div', {}, h('h2', {}, 'What should help this one'), h('div', { class: 'ways1' }, ...ways.filter(e => e.role !== 'maybe').map(way)), ways.some(e => e.role === 'maybe') && h('details', { class: 'more' }, h('summary', {}, `Up to you (${ways.filter(e => e.role === 'maybe').length})`), ...ways.filter(e => e.role === 'maybe').map(way)), h('button', { class: 'link', onclick: () => A.go('coach', c.id) }, 'See why in its chat')),
    o && (o.muscles.length > 0 || o.nerves?.length > 0) && h('div', { class: 'inv' }, h('h2', {}, 'What it involves'), h('p', { class: 'small' }, o.from === 'spot' ? 'Going by the spot alone. This gets sharper once your questions are answered.' : 'Going by my best guess and the spot. Tap one to see it on the body above.'), ...[['Muscles', o.muscles, 'muscle'], ['Nerves that feed it', o.nerves || [], 'nerve'], ['Joints', o.joints || [], 'joint']].filter(g => g[1].length).map(([t, l, k]) => h('div', { class: 'sec' }, h('h3', {}, t), h('div', { class: 'chips' }, ...l.slice(0, 6).map(y => row(y, k)))))),
    book.length > 0 && h('div', {}, h('h2', {}, 'The muscles there'), h('div', { class: 'list' }, ...book.map(m => h('button', { class: 'item book', onclick: () => MORE.muscle(m, { from: c }) }, h('div', { class: 'pic' }, MORE.mini(m.zones)), h('div', {}, h('h3', {}, m.name), h('p', { class: 'small' }, m.job)))))),
    other.length > 0 && !off && h('button', { class: 'row link1', onclick: () => { pair = [c.id, ...pair.filter(i => i !== c.id && A.byId(i))].slice(0, 3); if (pair.length < 2) pair.push(other[0].id); A.go('links'); } }, h('span', {}, h('b', {}, 'Does it link to your other issues?'), h('span', { class: 'small', style: 'display:block' }, 'See what they share, and what they don’t')), h('span', { 'aria-hidden': 'true' }, '›'))];
}
function progress(c) {
  const rec = A.rec, old = A.parts(c), cv = M.coverage(c, rec), off = c.status === 'gone', tr = P.trend(rec, c), own = P.own(rec).filter(l => l.cid === c.id && !l.two), said = A.story.lines.filter(l => !l.gone && l.cid === c.id).length, r = A.routineOf(c), n = rec.sessions.filter(s => s.cid === c.id).length, lastN = P.numbers(rec, c).at(-1), wait = P.waiting(rec).find(w => w.c.id === c.id && w.need);
  return [h('div', {}, h('h1', {}, 'How it is going'), h('p', { class: 'small' }, `In your record since ${nice(c.at)}. ${said} line${said === 1 ? '' : 's'} in your story${n ? `, ${n} session${n === 1 ? '' : 's'} done` : ''}.`)),
    !off && h('button', { class: 'go alt', onclick: () => rate(c) }, 'Add today’s number'), MORE.chart(c), h('p', {}, off ? lastN ? `The last number you gave was ${lastN.y} out of 10, on ${nice(lastN.d)}.` : 'You gave no pain number for this one.' : tr.say),
    ...own.map(l => h('div', { class: 'card' }, h('span', { class: 'tag' + (l.st === 'holds' ? '' : ' lo') }, l.st === 'holds' ? 'Held up twice' : l.st === 'faded' ? 'Stopped showing' : 'A clue so far'), h('h3', {}, l.title), h('p', {}, l.say), h('p', { class: 'small' }, l.sub))), wait && !own.length && h('div', { class: 'wait1' }, h('p', {}, 'What moves this pain?'), h('div', { class: 'meter', role: 'img', 'aria-label': `${wait.n} of ${wait.need} check-ins` }, h('i', { style: `width:${Math.min(100, wait.n / wait.need * 100)}%` })), h('p', { class: 'small' }, `${wait.n} of ${wait.need} check-ins until I can look for patterns.`)),
    h('div', {}, h('h2', {}, 'What I have to go on'), h('ul', { class: 'ticks' }, ...cv.list.map(x => h('li', { class: x.ok ? 'on' : '' }, h('span', {}, x.n), x.ok ? h('span', { class: 'small' }, 'have it') : MORE.addWay(c, x))))), old.gaps,
    MORE.nextCard(c), MORE.handsList(c), c.judged && !A.asking(c.id) && T.every(c, rec).length > 1 && h('button', { class: 'link', onclick: () => MORE.allChecks(c) }, 'See every check for this spot'), old.tests, old.tries, MORE.added(c),
    r && h('div', { class: 'row' }, h('div', {}, h('h3', {}, 'Its routine'), h('p', { class: 'small' }, `Started ${nice(r.at)}. ${n ? `Done ${n === 1 ? 'once' : n + ' times'}.` : 'Not done yet.'}`)), h('button', { class: 'link', onclick: () => A.go('routine', c.id) }, 'Open')),
    h('div', { class: 'list' }, h('button', { class: 'go alt', onclick: () => MORE.sheet(c) }, 'Make a page for a professional'), h('button', { class: 'go alt', onclick: old.gone(c) }, off ? 'It is back' : 'It is gone')),
    h('div', {}, h('button', { class: 'link', onclick: e => MORE.sure(e.currentTarget.parentNode, `Delete ${c.title}? Its chat, pain numbers, checks, routine and story lines go too. If it only got better, use “It is gone”, so I can still learn from it.`, 'Delete it', () => { if (A.dropProblem(c)) { A.go('issues'); toast('Deleted'); } }) }, 'Delete this issue'))];
}

// ---------- today ----------
function drawToday() {
  hues(); clearPics(); const rec = A.rec, l = live(), g = rec.routines.gen, old = A.parts(), clash = (() => { try { return WEB()?.clash(rec) || []; } catch { return []; } })(), up = MORE.updated();
  const card = (r, c) => { const p = A.pauseOf(c ? c.id : 'gen'), done = doneToday(r), d = due(r), id = c ? c.id : 'gen', names = r.items.map(x => MOVES[x.id].name); return h('article', { class: 'iss', style: c ? hue(c) : '' }, h('button', { class: 'ihead', 'aria-label': `Open the routine: ${c ? short(c) : r.title}`, onclick: () => A.go('routine', id) }, c ? spotPic(c) : null, h('div', {}, h('h2', {}, c ? short(c) : r.title), h('p', { class: 'small' }, `${r.items.length} moves, about ${minutes(r)} minutes`), h('p', { class: 'small' }, names.slice(0, 3).join(', ') + (names.length > 3 ? ` and ${names.length - 3} more` : ''))), done && h('span', { class: 'tag done' }, 'Done')),
    h('div', { class: 'ifoot' }, h('p', { class: 'small' }, p ? `Paused. ${p.say}` : done ? `Next one ${nextDay(r)}.` : d ? r.days + '.' : `Rest day for this one. Next ${nextDay(r)}.`), p ? h('button', { class: 'chip', onclick: () => A.go('routine', id) }, 'See why') : h('button', { class: 'chip' + (done || !d ? '' : ' main'), 'aria-label': `${done ? 'Do it again' : 'Start'}: ${c ? short(c) : r.title}`, onclick: () => begin(id) }, done || !d ? 'Do it anyway' : 'Start'))); };
  const has = l.filter(c => A.routineOf(c)), not = l.filter(c => !A.routineOf(c)), order = r => doneToday(r) ? 2 : due(r) ? 0 : 1; has.sort((a, b) => order(A.routineOf(a)) - order(A.routineOf(b)) || (+painNow(b) || 0) - (+painNow(a) || 0));
  put('today', [top('Today', new Date().toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' })),
    l.length > 0 && h('button', { class: 'go' + (up ? ' alt' : ''), onclick: () => MORE.quick() }, up ? 'Updated today. Change it' : 'Quick update, 10 seconds'), ...old.orders,
    (has.length > 0 || g) && h('div', {}, h('h2', {}, 'Your sessions'), h('p', { class: 'small' }, has.length > 1 ? 'One session per issue. Do them one at a time, with a break in between.' : 'Stop any time it feels wrong.')),
    ...has.map(c => card(A.routineOf(c), c)), g && card(g, null),
    ...clash.map(x => h('div', { class: 'see' }, h('p', {}, h('b', {}, `${short(A.byId(x.a))} and ${low(short(A.byId(x.b)))}. `), x.say))),
    not.length > 0 && h('div', {}, h('h2', {}, has.length ? 'No session yet' : 'What comes next'), ...not.map(c => { const x = step(c); return h('div', { class: 'row' }, h('div', { style: hue(c) }, h('h3', {}, dot(c), ' ', short(c)), h('p', { class: 'small' }, x.say)), h('button', { class: 'link', 'aria-label': `${x.b}: ${short(c)}`, onclick: x.go }, x.k === 'plan' ? 'See it' : 'Go on')); })),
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
  hues(); const l = live(); webv?.stop(); webv = null; clearPics(); pair = pair.filter(id => l.some(c => c.id === id)); if (!WEB() || l.length < 2) return put('links', [top('Links', ''), h('p', {}, l.length ? 'You have one issue. When there is a second one, I lay them over each other here: which muscles, nerves, joints and fascia they share, which they don’t, and whether they rise and fall together.' : 'Once you have two issues, I lay them over each other here: what they share, what they don’t, and whether they rise and fall together.'), h('button', { class: 'go', onclick: () => A.go('body') }, l.length ? 'Add another issue' : 'Show me on the body')]);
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
    res.pairs.length > 1 && h('div', {}, h('h2', {}, 'Every pair'), ...res.pairs.map(p => h('button', { class: 'row link1', onclick: () => { pair = [p.a, p.b]; lit = ''; drawLinks(); $('#links').scrollTop = 0; } }, h('span', {}, h('b', {}, `${short(A.byId(p.a))} and ${low(short(A.byId(p.b)))}`), h('span', { class: 'small', style: 'display:block' }, VERD[p.verdict.k])), h('span', { 'aria-hidden': 'true' }, '›')))),
    h('p', { class: 'small' }, 'Sharing a part does not prove that one issue feeds the other. This is for learning, not a diagnosis, and no physiotherapist has checked these links yet.')]);
}
// Spots that can also hurt from the heart, a clot, a blood vessel or an organ. That stands above everything else, whichever issues are picked.
function danger(res) {
  const seen = new Set(), l = []; for (const p of res.pairs) for (const k of p.check || []) if (!seen.has(k.id)) { seen.add(k.id); l.push({ ...k, a: p.a, b: p.b }); } l.sort((x, y) => (y.level === 'now') - (x.level === 'now'));
  return l.length ? [h('div', { class: 'card first1', role: 'note' }, h('h2', {}, 'Read this first'), ...l.map(k => h('div', {}, h('p', { class: 'small' }, `${short(A.byId(k.a))} and ${low(short(A.byId(k.b)))}`), h('p', {}, k.level === 'now' ? h('b', {}, k.say) : k.say), srcOf(k.src))))] : [];
}
const VERD = { likely: 'They look linked', maybe: 'They could be linked', little: 'They look separate', unknown: 'Too early to say' };
const hubs = (l, show) => l.slice(0, 6).map(x => h('button', { class: 'row lit', 'data-lit': x.layer + x.id, 'aria-pressed': 'false', onclick: () => show(x) }, h('span', {}, h('b', {}, x.n), h('span', { class: 'small', style: 'display:block' }, x.say)), evTag(x.ev || 'fact')));
function twoView(p, show) {
  const a = A.byId(p.a), b = A.byId(p.b), t = p.time, v = p.verdict;
  const line = x => h('button', { class: 'row lit', 'data-lit': x.layer + x.id, 'aria-pressed': String(lit === x.layer + x.id), onclick: () => show(x) }, h('span', {}, h('b', {}, x.n), h('span', { class: 'small', style: 'display:block' }, x.say)), evTag(x.ev || 'fact')), rest = p.share.filter(x => x.more), top4 = {}; for (const s of p.share) if (!s.more) (top4[s.layer] ||= []).push(s);
  return h('div', { class: 'web' }, h('div', { class: 'card' }, h('p', { class: 'small' }, `${short(a)} and ${low(short(b))}`), h('h2', {}, VERD[v.k]), h('p', {}, v.say), v.because?.length > 0 && h('div', {}, h('h3', {}, 'What points to a link'), h('ul', {}, ...v.because.map(x => h('li', {}, x)))), v.against?.length > 0 && h('div', {}, h('h3', {}, 'What speaks against it'), h('ul', {}, ...v.against.map(x => h('li', {}, x))))),
    h('div', {}, h('h2', {}, 'What they share'), p.share.length ? h('p', { class: 'small' }, 'Tap one to light it up on the body.') : h('p', {}, 'Nothing that I can find. That is useful to know: treat them as two separate things.'), ...Object.entries(top4).map(([k, l]) => h('div', { class: 'sec' }, h('h3', {}, LNAME[k] || k), ...l.map(line))), rest.length > 0 && h('details', { class: 'more' }, h('summary', {}, `Smaller things they share (${rest.length})`), ...rest.map(line))),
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
return { hues, hue, solid, short, painNow, step, bar, drawIssues, drawSpace, drawToday, drawLinks, leave, person, sheet, minutes, EV, open: t => { tab = t; }, pair: l => { pair = l; }, get tab() { return tab; } };
};
