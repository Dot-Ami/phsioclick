// Dot Body trial. Five screens: body, coach, routine, record, learn.
// The coach is Claude. What it may do, and what it may not, is decided here in plain code:
//  - danger words and the safety check are plain code, and Claude can never switch a warning off
//  - what a problem looks like, the tests, the moves and the amounts all come from knowledge.js, not from Claude
//  - Claude listens, explains, and writes down what was said. Every note it saves is shown and can be undone
{
const { ZONES, SPOTS, CENTRAL, baseOf, sided, placeName, spotWord, REGIONS, MOVES, TESTS, SAFETY, DANGER, LEVELS, LIMIT, FEELS, questionsFor, judge, flagTest, makePlan, brief, PATTERNS, askText } = window.KNOW, W = window.WHY, MEM = window.MEM, THINK = window.THINK, PAT = window.PAT, HON = window.HONEST;
const $ = s => document.querySelector(s);
const h = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v);
  }
  e.append(...kids.flat().filter(x => x != null && x !== false)); return e;
};
const icon = d => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS(s.namespaceURI, 'path'); p.setAttribute('d', d); s.append(p); return s; };
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const nice = iso => { const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); };
const daysSince = iso => { const [y, m, d] = iso.slice(0, 10).split('-').map(Number); return Math.round((new Date(new Date().toDateString()) - new Date(y, m - 1, d)) / 864e5); };
// The routine of an issue and the plan of a goal grow by their own rules.
const adjust = (r, one = r.routine) => one?.goal ? GOALS.adjust(one) : window.KNOW.adjust(r, one);
const nid = p => p + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 4);
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- the record, and where it is kept ----------
const blank = () => ({ v: 1, complaints: [], notes: [], tests: [], tries: [], sessions: [], hands: [], bets: [], days: {}, links: {}, safety: {}, routines: {}, goals: [], marks: [], looks: [] });
// Every issue has a room of its own: its own chat, its own routine, its own best guess. "gen" is the room for everything that isn't one issue.
// `chat` is always the list of the room that is open, and `rec.routine` is always the routine of that room. The others stay where they are.
let rec = fitRec(blank()), chats = { gen: [] }, room = 'gen', chat = chats.gen, store = null, storeState = 'opening';
// Which side each move of a routine is done on comes from its issue. Older routines did not say.
function sidesOf(r) { for (const [k, x] of Object.entries(r.routines)) window.KNOW.sidesFor(x, (r.complaints || []).find(c => c.id === (x.cid || k))); return r; }
function fitRec(r, chs) {
  const old = r.routine; delete r.routine; r.routines ||= {}; for (const [k, v] of Object.entries(r.routines)) if (!v) delete r.routines[k];
  if (old) { const k = old.cid || 'gen'; r.routines[k] ||= old; if (r.tick?.routine) { r.tick['r:' + k] ||= r.tick.routine; delete r.tick.routine; } }
  // The safety answers were kept per part of the body once, so one knee's answer counted for the other. Now each issue has its own.
  // When the old chats show that only one of two was really asked, only that one keeps the answer.
  const S = r.safety ||= {}; for (const k of Object.keys(S)) if (Object.hasOwn(REGIONS, k)) { const { for: ids = [], ...s } = S[k] || {}, l = (r.complaints || []).filter(c => c.region === k && ids.includes(c.id)), own = l.length > 1 && chs ? l.filter(c => (chs[c.id] || []).some(m => m.who === 'safety' && m.region === k && m.done && (m.step || m.done.length))) : []; delete S[k]; if (s.at) for (const c of own.length ? own : l) S[c.id] ??= { ...s, w: r.tick?.safety || 1 }; }
  r.sessions = MEM.oneOfEach(r.sessions); Object.defineProperty(r, 'routine', { configurable: true, enumerable: false, get: () => r.routines[room] || null, set: v => { if (v) r.routines[v.cid || ((r.goals || []).some(g => g.id === room) ? 'gen' : room)] = v; else delete r.routines[room]; } }); return sidesOf(r);
}
const setChat = l => { chats[room] = chat = l; }, allMsgs = () => Object.values(chats).flat(), routinesOf = r => Object.values(r?.routines || {}).filter(Boolean), theIssue = () => room === 'gen' ? null : byId(room) || null;
// A goal has a room too: its chat, its plan and its progress. It is never an issue, so everything about pain and questions leaves it alone.
// A goal this version does not know (saved by a newer one on another phone) stays in the record and is left alone here.
const goalOf = r => (rec.goals || []).find(g => g.id === r && window.KB.goals.goals[g.goal]) || null, theGoal = () => goalOf(room), onNow = k => byId(k) ? byId(k).status !== 'gone' : goalOf(k)?.st === 'on';
const openRoom = r => { chats[r] ||= []; room = r; chat = chats[r]; }, isRoom = r => r === 'gen' || !!byId(r) || !!goalOf(r);
// Do something in another room without leaving this one: an answer that comes in late belongs to the room it was asked in.
// Nothing is drawn while that happens. The screen is drawn once at the end, for the room they are really in.
let outer = null, hush = null; const front = () => outer ?? room;
function inRoom(r, fn) {
  if (!isRoom(r)) r = 'gen'; if (r === room) return fn(); const was = room, top = outer == null; if (top) { outer = was; hush = {}; } openRoom(r);
  try { return fn(); } finally { openRoom(isRoom(was) ? was : 'gen'); if (top) { const d = hush; outer = hush = null; carry(); if (d.go) go(d.go); else if (d.paint) paint(); } }
}
// A warning, and a question about the whole person, follow them: they stand in the chat that is open. Everything else stays with its issue.
const HERE = ['whose', 'keep'], wholePerson = m => !m.done && (m.who === 'worry' || m.who === 'yn' && !m.cid && !HERE.includes(m.ask) && !DEEDS.includes(m.ask)); // "which one is it?" stays where the words were written
function carry() { const c = theIssue(), first = c && unasked(c); // a safety check that is due here goes before the question whether a limit is over
  for (const [k, l] of Object.entries(chats)) if (k !== room) for (let i = 0; i < l.length; i++) if (wholePerson(l[i]) && !(first && l[i].ask === 'over')) { l[i].home ??= k; chat.push(...l.splice(i--, 1)); } if (stopActive() && !chat.some(m => m.who === 'stop' && m.why === rec.stop.why && m.level === rec.stop.level)) lastStop(); }
// Something that belongs to another issue goes in that issue's own chat. Here stands a card that points to it.
function there(o, fn, text) { const r = typeof o === 'string' ? o : o.id; if (r === room || o.status === 'gone') return fn(); inRoom(r, fn); const z = chat.at(-1); if (!(z?.who === 'rooms' && z.ids.includes(r))) pushMsg({ who: 'rooms', ids: [r], text: text || (r === 'gen' ? '' : `There is a question waiting for you about your ${W.spotOf(byId(r))}.`), kind: 'a card that points to another issue' }); }
// A question about the whole person is asked in the chat that is open. The answer, and what follows from it, belongs to the chat where the words were written. Here a card says what came of it.
const strayed = m => m.home && m.home !== room && isRoom(m.home) ? m.home : null, chatOf = k => goalOf(k) ? `the chat about ${GOALS.yours(goalOf(k))}` : byId(k) ? SPACES.plural(byId(k)) ? `the chat about ${SPACES.yours(byId(k))}` : `${SPACES.yours(byId(k))}’s chat` : 'the general chat';
function settle(m, fn) {
  const h = strayed(m), i = chat.indexOf(m); if (!h || i < 0) { delete m.home; return fn(); }
  const card = { who: 'rooms', ids: [h], back: 1, text: '', w: Date.now(), kind: 'a card that points to another issue' }, z = chat[i - 1]; chat.splice(i, 1); if (z?.back && z.ids[0] === h) chat.splice(i - 1, 1); chat.push(card);
  inRoom(h, () => { delete m.home; chat.push(m); const n = chat.length; fn(); const l = chat.slice(n).filter(x => x.who === 'app').map(x => x.text); card.text = `${l.join(' ') || 'Noted.'} This is kept in ${chatOf(h)}, where you wrote it.`; }); if (!openYn() && !blocked() && theIssue()) advance(); save(); paint();
}
// What they wrote, and where, for a card that is answered in another chat.
const wroteIn = m => { const k = strayed(m); if (!k) return null; const t = m.text || (m.said ? '' : (chats[k] || []).findLast(x => x.who === 'me' && x.text && (x.w || 0) <= (m.w || Date.now()))?.text); return h('p', {}, t ? `You wrote in ${chatOf(k)}: “${str(t, 160)}”` : `This is about what you wrote in ${chatOf(k)}.`); };
// The issue that is open counts first when two would fit.
const near = (l = live()) => [...l.filter(c => c.id !== room), ...l.filter(c => c.id === room)];
// Cards that were answered in another chat meanwhile are closed, and the chat goes on where it was.
// A card that stood between two of the same question may have moved to another chat. One of the two is enough then.
const oneEach = l => { for (let i = l.length - 1; i > 0; i--) { const a = l[i - 1], b = l[i]; if (!a.done && !b.done && a.who === b.who && a.cid === b.cid && a.k === b.k && !a.step === !b.step && ['q', 'try', 'next', 'safety', 'health', 'presschk'].includes(b.who)) { if (a.on && !b.on) b.on = a.on; l.splice(i - 1, 1); } } }; // ticks that were made stay
function enter(r) {
  openRoom(isRoom(r) ? r : 'gen'); carry(); oneEach(chat); const z = chat.at(-1), c = theIssue(); if (busy?.room === room) return; if (z && !z.done) { if (z.who === 'health' && rec.health && rec.health !== 'now' || z.who === 'presschk' && rec.nopress != null) z.done = 'Answered already'; else if (z.who === 'safety' && c && !unasked(c)) z.done = safeOf(c)?.yes || []; else if (z.who === 'yn' && ['nerve', 'lock', 'seen', 'bone'].includes(z.ask) && c && z.cid === c.id && !waitsFor(c) && !z.gone) z.done = 'Answered already'; }
  if (c && (!z || z.done || ['me', 'sys', 'app', 'why', 'think', 'verdict', 'bot', 'rooms', 'end'].includes(z.who) || z.who === 'stop' && !blocked())) advance();
}
// The room with the latest word in it, for when the app starts.
const lastRoom = () => { let k = null, t = 0; for (const [r, l] of Object.entries(chats)) if (isRoom(r)) for (const m of l) if ((m.w || m.t || 1) >= t) { t = m.w || m.t || 1; k = r; } return k || live().at(-1)?.id || 'gen'; };
// Before every issue had its own room there was one long chat. Each message goes to the issue it was about: the one it names, or the one the next card is about.
function chatsOf(o, r) {
  if (o?.chats) { const l = copy(o.chats); l.gen ||= []; return l; }
  const out = { gen: [] }, old = copy(o?.chat || []), ok = id => id && (r.complaints || []).some(c => c.id === id), of = m => [m.cid, m.plan?.cid, m.tid && r.tries?.find(t => t.id === m.tid)?.cid, m.saved?.findLast(s => s.t === 'c')?.id].find(ok); let cur = 'gen';
  old.forEach((m, i) => { let k = of(m); if (!k && m.who === 'me') for (let j = i + 1; j < old.length && old[j].who !== 'me' && !k; j++) k = of(old[j]); if (k) cur = k; (out[cur] ||= []).push(m); }); return out;
}
const KEY = 'dot-body-trial-1';
const local = { get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }, set(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* private window: nothing to do */ } } };
let saving = false, dirty = false, seenHere = 0, seenThere = 0;
// The story: every change to the record and every word they typed, one line each, one file per month.
const LOGKEY = 'dot-body-log-1'; let logDoc = null, logT = 0, logBusy = false;
// Written down on this device in the same moment, then sent to the database a little later, and again until it arrives.
let hereSoon = false, swept = -1, logList = null, logWait = 0, fresh = [], NEWKEY = LOGKEY + '-new'; const story = MEM.Story({ changed(l) { if (!hereSoon) { hereSoon = true; queueMicrotask(() => { hereSoon = false; try { localStorage.setItem(NEWKEY, JSON.stringify({ lines: fresh })); } catch { storyHere(); } }); } if (l) fresh.push(l); soonStory(400); } });
const logHere = { get() { const of = k => { try { return JSON.parse(localStorage.getItem(k))?.lines || []; } catch { return []; } }; return { lines: [...of(LOGKEY), ...of(NEWKEY)] }; }, set() { try { localStorage.setItem(LOGKEY, JSON.stringify({ lines: story.lines })); fresh = []; localStorage.removeItem(NEWKEY); } catch { /* full or private window */ } } };
const storyHere = () => { story.blend(logHere.get()?.lines, rec.wiped || 0); logHere.set(); }, soonStory = ms => { clearTimeout(logT); logT = setTimeout(keepStory, ms); }, alive = l => (l.t || 0) >= (rec.wiped || 0);
async function keepStory() {
  clearTimeout(logT); storyHere(); if (!logDoc || logBusy) return; logBusy = true; let failed = false;
  // After an erase, every month in the database is emptied, also those another phone wrote. If that was cut short, it goes on at the next start.
  if (swept !== (rec.wiped || 0)) try { const w = rec.wiped || 0, snap = await logList(); if (!snap.metadata?.fromCache) { for (const d of snap.docs) { const v = copy(d.data()); if ((v.l || []).some(l => (l.t || 0) < w)) story.dirty.add(v.m || d.id); } swept = w; } } catch { failed = true; }
  for (const m of [...story.dirty]) { try { story.dirty.delete(m); const d = logDoc(m), now = await d.get(); if (now.exists && story.blend(copy(now.data()).l, rec.wiped || 0)) purge(); await d.set({ m, l: copy((story.months()[m] || []).filter(alive)), t: Date.now() }); } catch { story.dirty.add(m); failed = true; break; } }
  logBusy = false; if (failed) soonStory(logWait = Math.min(60000, (logWait || 1500) * 2)); else { logWait = 0; if (story.dirty.size || swept !== (rec.wiped || 0)) soonStory(50); }
}
async function openStory(db, id) {
  const at = `data/users/${id}/lists/log`; logList = () => db.collection(at).get(); const snap = await logList(); if (snap.metadata?.fromCache) return; const there = new Set(), w = rec.wiped || 0;
  for (const d of snap.docs) { const v = copy(d.data()), l = v.l || []; for (const x of l) there.add(x.id + (x.gone ? '-' : '')); story.blend(l, w); if (l.some(x => (x.t || 0) < w)) story.dirty.add(v.m || d.id); }
  swept = w; oldStory(); purge(); for (const l of story.lines) if (!there.has(l.id + (l.gone ? '-' : ''))) story.dirty.add(l.d.slice(0, 7)); logDoc = m => db.doc(`${at}/${m}`); keepStory();
}
// A record from before the story existed: its history is put in once, whatever was typed first.
const oldStory = () => { if (!rec.told) { story.rebuild(rec); rec.told = 1; } for (const s of rec.sessions) if (s.next || s.res?.some(x => x.felt === 'bad')) story.resay(s, rec); }; // lines from before the next morning was in them
addEventListener('online', () => { if (story.dirty.size) soonStory(50); if (store && storeState === 'device') save(); });
// Another tab or phone may know something this page does not. Blend it in: the newest word on each thing counts, a warning is never lost, and where it is unclear the careful side wins.
const FIELDS = ['hold', 'limits', 'health', 'nopress', 'prefs', 'safety', 'age'], sig = v => JSON.stringify(v ?? null), bare = ({ t, ...c }) => sig(c), copy = v => JSON.parse(JSON.stringify(v));
const known = new WeakSet(); // what has been here since the start, so a new thing gets the time it was made
let last = {}; // how everything looked when it was last saved or loaded, so each change gets its own time
function mark(tick, by) {
  for (const k of LISTS) for (const x of rec[k] || []) { if (tick && !known.has(x)) x.b ||= Date.now(); known.add(x); }
  for (const k of FIELDS) { const v = sig(rec[k]); if (tick && k in last && last[k] !== v) (rec.tick ||= {})[k] = Date.now(); last[k] = v; }
  for (const k of new Set([...Object.keys(rec.routines), ...Object.keys(last).filter(x => x.startsWith('r:')).map(x => x.slice(2))])) { const q = 'r:' + k, v = sig(rec.routines[k]); if (tick && (last[q] ?? 'null') !== v) (rec.tick ||= {})[q] = Date.now(); last[q] = v; }
  for (const c of rec.complaints) { for (const [k, u] of Object.entries(c.un || {})) if (u && !u.ok && u.v != null && sig(c.a?.[k]) === sig(u.v)) c.un[k] = { ...u, ok: 1, t: Date.now() }; const v = bare(c); if (tick && last[c.id] !== v) c.t = Date.now(); last[c.id] = v; }
  for (const [p, l] of [['n:', rec.notes], ['g:', rec.goals]]) for (const n of l || []) { const k = p + n.id, v = bare(n); if (tick && k in last && last[k] !== v) n.t = Date.now(); last[k] = v; }
  if (!tick) return story.base(rec); const wrote = story.see(rec, by);
  // Each saved line under a message knows what the thing looked like right after it, and which lines it wrote. That is what Undo takes back.
  for (const ch of Object.values(chats)) { for (const m of ch.slice(0, -8)) for (const s of m.saved || []) if (s.prev || s.next) { delete s.prev; delete s.next; if (s.label?.startsWith('Removed: ')) s.label = 'Removed a line'; } // too old to undo, so the copies go
  for (const m of ch.slice(-8)) { const l = (m.saved || []).filter(s => s.id && !s.undone && s.ln === undefined && ['c', 'n', 'y'].includes(s.t)); l.forEach((s, i) => { const z = l.slice(i + 1).find(x => x.t === s.t && x.id === s.id && x.prev); s.next = z ? z.prev : JSON.stringify(listOf(s).find(x => x.id === s.id) ?? null); s.ln = wrote.filter(x => x.ref === s.id).map(x => x.id); }); } }
}
const listOf = s => rec[s.t === 'c' ? 'complaints' : s.t === 'y' ? 'tries' : 'notes'] ||= [];
const stopKey = s => `${s.why}|${s.t || s.at}`, openStops = r => r.stop && !r.stop.cleared ? [r.stop, ...(r.stop.also || [])] : [];
const closeStop = s => { rec.closed = [...(rec.closed || []), stopKey(s)].slice(-60); };
const cutId = (x, k) => MEM.cut(rec, MEM.keyOf(k, x)), LISTS = ['complaints', 'notes', 'tries', 'tests', 'sessions', 'hands', 'bets', 'goals', 'marks', 'looks'];
// What was said on one side after the other side erased everything: the words, the warnings, and what was saved from those words. An erase only takes what was there before it.
function lateOf(r, chs, t) {
  const l = Object.entries(chs || {}).flatMap(([k, ch]) => ch.filter(m => (m.w || 0) > t).map(m => [k, m])), ids = new Set(l.flatMap(([, m]) => (m.saved || []).filter(s => !s.prev && !s.undone).map(s => s.id)));
  const items = Object.fromEntries(LISTS.map(k => [k, (r[k] || []).filter(x => x.id && ids.has(x.id) || (x.b || 0) > t)])), days = MEM.lateDays(r.days, t, items.complaints.map(c => c.id)), stops = openStops(r).filter(s => (s.t || 0) > t);
  if (!l.length && !stops.length && !Object.keys(days).length && !LISTS.some(k => items[k].length)) return null;
  return copy({ l, stops, items, days, set: ['hold', 'limits', 'nopress'].filter(k => r[k] != null && (r.tick?.[k] || 0) > t).map(k => [k, r[k], r.tick[k]]) });
}
function addLate(x) {
  if (!x) return false; const have = new Set(allMsgs().map(m => m.lid || sig(m))), l = x.l.filter(([, m]) => !have.has(m.lid || sig(m))), open = new Set(openStops(rec).map(stopKey)), dealt = new Set(rec.closed || []), stops = x.stops.filter(s => !open.has(stopKey(s)) && !dealt.has(stopKey(s))); let n = l.length + stops.length;
  for (const [k, v] of Object.entries(x.items)) for (const y of v) { const id = MEM.keyOf(k, y); if (!(rec[k] ||= []).some(z => MEM.keyOf(k, z) === id) && !MEM.isCut(rec, id)) { rec[k].push(y); n++; } } for (const [k, v, t] of x.set) if (rec[k] == null) { rec[k] = v; (rec.tick ||= {})[k] = t; n++; }
  if (Object.keys(x.days || {}).length) { const d0 = sig(rec.days); rec.days = MEM.blendDays(rec.days, x.days, rec.cuts || {}); if (sig(rec.days) !== d0) n++; }
  for (const [k, m] of l) if (m.who !== 'stop') (chats[isRoom(k) ? k : 'gen'] ||= []).push(m); openRoom(room); for (const s of stops) { const { also: _, ...y } = s; if (stopActive()) rec.stop.also = [...(rec.stop.also || []), y]; else rec.stop = y; } if (stops.length) { const [top, ...rest] = openStops(rec).sort((p, q) => (LEVELS[q.level]?.rank || 0) - (LEVELS[p.level]?.rank || 0)).map(({ also: _, ...y }) => y); rec.stop = { ...top, ...(rest.length ? { also: rest.reverse() } : {}) }; lastStop(); }
  return n > 0;
}
// Two lists of what they have to train with become one: what either device was told counts, and for one thing that both know, what was said last (kitT: when it was ticked, or unticked with a minus). Moves they asked to leave out stay out. y is the newer one.
function joinPrefs(x, y) {
  const says = (p, w) => p.noKit ? -(p.kitAt || 0) : p.kitT?.[w] || 0, late = (s, t) => Math.abs(s) > Math.abs(t) ? s : t, v = { ...x, ...y }, all = [...new Set([...(x.kit || []), ...(y.kit || []), ...Object.keys(x.kitT || {}), ...Object.keys(y.kitT || {})])], order = p => sig(Object.keys(p).sort().map(k => [k, Array.isArray(p[k]) ? [...p[k]].sort() : p[k]]));
  if (x.kit || y.kit) v.kit = all.filter(w => { const s = says(x, w), t = says(y, w); return Math.abs(s) === Math.abs(t) ? [x, y].some(p => p.kit?.includes(w)) : late(s, t) > 0; }); if (v.kit?.length) delete v.noKit; if (x.kitT || y.kitT) v.kitT = Object.fromEntries(all.map(w => [w, late(x.kitT?.[w] || 0, y.kitT?.[w] || 0)]).filter(e => e[1]));
  if (x.kitAt || y.kitAt) v.kitAt = Math.max(x.kitAt || 0, y.kitAt || 0); if (x.avoid || y.avoid) v.avoid = [...new Set([...(x.avoid || []), ...(y.avoid || [])])]; return order(v) === order(y) ? y : order(v) === order(x) ? x : v;
}
// A session as one device knows it: what was too much, and how the next morning was.
const heardOn = l => new Set((l || []).map(s => [MEM.keyOf('sessions', s), s.next || '', ...(s.res || []).filter(x => x.felt === 'bad').map(x => x.id).sort()].join('|')));
// Each copy of a plan was eased for the answers its own device heard. When the copy that counts never heard about the last hard session, the more careful plan wins, whatever is newer, and it says so. a, b: the plans here and there. ha, hb: the sessions each of them knew.
function easeJoined(a, b, ha, hb) {
  for (const [k, r] of Object.entries(rec.routines)) {
    const s = r && (flareOf(k) || (z => z?.next === 'sore' ? z : null)(rec.sessions.filter(s => (s.cid || 'gen') === k).at(-1))); if (!s || (r === a[k] ? ha : hb).has([...heardOn([s])][0])) continue; const o = r === a[k] ? b[k] : a[k], bad = (s.res || []).filter(x => x.felt === 'bad'), low = (x, y, f) => x[f] && y?.[f] ? { [f]: Math.min(x[f], y[f]) } : {}, d = nice(s.at);
    let n; if (o && o.id === r.id) n = { ...o, items: o.items.map(x => { const y = r.items.find(y => y.id === x.id); return { ...x, ...low(x, y, 'sets'), ...low(x, y, 'reps'), ...low(x, y, 'secs'), ...(y?.half ? { half: 1 } : {}) }; }) };
    else { n = lighter({ items: r.items }, { id: k }, o || { items: [] }); n = { ...r, items: n.eased || s.next === 'sore' ? n.items : r.items.map(x => bad.length && !bad.some(y => y.id === x.id) ? x : { ...x, sets: Math.max(1, Math.floor(x.sets / 2)), half: 1 }), ...(n.eased ? { eased: 1 } : {}) }; }
    n.note = `${bad.length ? `${W.and(bad.map((x, i) => (i ? low1 : String)(MOVES[x.id]?.name || 'One move')))} ${bad.length > 1 ? 'were' : 'was'} too much on ${d}` : `The session on ${d} felt ${s.next === 'sore' ? 'a bit sorer' : 'clearly worse'} the next morning`}, so this is the easier plan. You told me that on another phone or tablet, and it counts on all of them.`; if (n.goal) n.news = n.note;
    rec.routines[k] = n; const q = 'r:' + k; (rec.tick ||= {})[q] = (rec.tick[q] || Date.now()) + 1;
  }
}
function keepStop(o, since = 0) {
  const p = o?.rec && fitRec(MEM.mend(copy(o.rec)), o.chats); if (!p) return false; mark(1); const there = chatsOf(o, p);
  if ((p.wiped || 0) > (rec.wiped || 0)) { const late = lateOf(rec, chats, p.wiped), asked = busy?.room; era++; busy?.ctl.abort(); busy = null; dropTyped(); rec = fitRec({ ...blank(), ...p }); chats = there; openRoom(isRoom(room) ? room : 'gen'); last = {}; mark(); addLate(late); story.base(rec); swept = -1; mark(1); MORE.forget(p.wiped); if (asked && chats[isRoom(asked) ? asked : 'gen']?.at(-1)?.who === 'me' && !blocked()) queueMicrotask(() => inRoom(asked, () => { ask(); })); return true; } // erased over there
  if ((rec.wiped || 0) > (p.wiped || 0)) { const y = addLate(lateOf(p, there, rec.wiped)); if (y) { mark(); } return y; }
  const core = () => sig([rec.complaints, rec.hold, rec.limits, rec.health, rec.nopress, rec.hands, rec.risks, rec.yes, openStops(rec)]), core0 = core(), before = sig(rec), n0 = allMsgs().length, T = (r, k) => r.tick?.[k] || 0, rank = x => LEVELS[x.level]?.rank || 0, union = (k, f) => [...new Set([...(rec[k] || []), ...(p[k] || [])])].slice(f);
  const planA = { ...rec.routines }, planB = { ...p.routines }, heardA = heardOn(rec.sessions), heardB = heardOn(p.sessions);
  const cuts = MEM.joinCuts(rec, p), days0 = rec.days || {}; if (rec.closed || p.closed) rec.closed = union('closed', -60); const cut = { has: k => cuts[k] > 0 }, closed = new Set([...(rec.closed || []), ...[rec.stop, p.stop].filter(x => x?.cleared).map(stopKey)]);
  // warnings: every open one from both sides, except those that were dealt with on either side
  const top0 = openStops(rec)[0], all = [...openStops(rec), ...openStops(p)].filter((x, i, l) => !closed.has(stopKey(x)) && l.findIndex(y => y.why === x.why) === i).map((x, i) => [x, i]).sort((x, y) => rank(y[0]) - rank(x[0]) || x[1] - y[1]).map(x => x[0]);
  if (all.length) { const [{ also: _, ...top }, ...rest] = all, more = { after: rec.stop?.after || p.stop?.after, later: rec.stop?.later || p.stop?.later }; rec.stop = { ...top, ...JSON.parse(JSON.stringify(more)), ...(rest.length ? { also: rest.map(({ also: _, ...x }) => x).reverse() } : {}) }; if (!top0 || stopKey(top0) !== stopKey(top)) pushMsg({ who: 'stop', level: top.level, why: top.why, home: top.room }); }
  else if (stopActive()) rec.stop.cleared = p.stop?.cleared || day(); else if (!rec.stop && p.stop) rec.stop = p.stop;
  // Each issue's safety answers have their own time too. When nobody knows which word is newer, it is asked again.
  for (const [k, s] of Object.entries(p.safety)) { const o = rec.safety[k]; if (!cut.has(k) && (!o || (s.w || 0) > (o.w || 0) || (s.w || 0) === (o.w || 0) && !o.ask && (s.ask || s.half))) rec.safety[k] = s; } for (const k of Object.keys(rec.safety)) if (cut.has(k)) delete rec.safety[k];
  for (const k of FIELDS) { if (k === 'safety') continue; const a = rec[k] ?? null, b = p[k] ?? null; if (sig(a) === sig(b)) { if (T(p, k) > T(rec, k)) (rec.tick ||= {})[k] = T(p, k); continue; } const ta = T(rec, k), tb = T(p, k), both = ta > since && tb > since || !ta && !tb, STRICT = { health: ['now', 'limit', 'seen', 'ok'], nopress: ['yes', 'no'] }[k]; let v = tb > ta ? b : a;
    if (k === 'hold' && a && b) { const on = r => r.on || [{ k: r.k, cid: r.cid || null }]; v = { ...b, ...a, on: [...on(a), ...on(b)].filter((x, i, l) => l.findIndex(y => y.k === x.k && (y.cid || null) === (x.cid || null) && y.why === x.why) === i) }; const e = tb > ta ? b.end || a.end : a.end || b.end; if (e) v.end = e; }
    else if (k === 'limits' && a && b && a.text !== b.text && both) v = { at: a.at > b.at ? a.at : b.at, text: [...new Set([a.text, b.text].filter(Boolean).flatMap(t => t.split('; ')))].join('; '), no: [...new Set([...(a.no || []), ...(b.no || [])])], ...(a.ok && b.ok ? { ok: 1 } : {}), ...(a.end || b.end ? { end: soonest(a.end, b.end) } : {}) };
    else if (both && STRICT) v = STRICT.find(x => x === a || x === b) ?? v; else if (both && k === 'prefs' && a && b) v = tb > ta ? joinPrefs(a, b) : joinPrefs(b, a); else if (both && !tb) v = a ?? b;
    if (v == null) delete rec[k]; else rec[k] = v; if (Math.max(ta, tb)) (rec.tick ||= {})[k] = Math.max(ta, tb) + (v && v !== a && v !== b ? 1 : 0); } // joined from both: newer than either, so the other device takes it too
  // Each issue's routine has its own time, so a change to one on this phone and to another over there both stay.
  for (const k of new Set([...Object.keys(rec.routines), ...Object.keys(p.routines)])) { const q = 'r:' + k, a = rec.routines[k] ?? null, b = p.routines[k] ?? null, ta = T(rec, q), tb = T(p, q), v = cut.has(k) ? null : tb > ta ? b : !ta && !tb ? a ?? b : a; if (v) rec.routines[k] = v; else delete rec.routines[k]; if (Math.max(ta, tb)) (rec.tick ||= {})[q] = Math.max(ta, tb); }
  for (const x of p.complaints || []) { if (cut.has(x.id)) continue; const c = rec.complaints.find(c => c.id === x.id); if (!c) { rec.complaints.push(x); continue; } if (bare(c) === bare(x)) continue;
    const newer = (x.t || 0) > (c.t || 0), a = copy(newer ? x : c), b = copy(newer ? c : x), n = z => ({ found: 2, ask: 1 })[z] || 0, was = [sig(a.a), sig(a.scores), sig(a.feel)].join(), un = { ...b.un }; a.a = { ...b.a, ...a.a }; a.feel = [...new Set([...(a.feel || []), ...(b.feel || [])])];
    // An answer that was taken back stays away, whichever phone still has it. Given again later (ok), it stays.
    for (const [k, u] of Object.entries(a.un || {})) if (!((un[k]?.t || 0) > (u?.t || 0))) un[k] = u; for (const [k, u] of Object.entries(un)) if (u && !u.ok && sig(a.a[k]) === sig(u.v)) delete a.a[k]; if (Object.keys(un).length) a.un = un;
    let k = 0; while (k < a.scores.length && sig(a.scores[k]) === sig(b.scores[k])) k++; a.scores = [...a.scores.slice(0, k), ...b.scores.slice(k), ...a.scores.slice(k)];
    if (n(b.bone) > n(a.bone) && !(b.t && a.t && ['ok', 'healed'].includes(a.bone))) { a.bone = b.bone; a.offered = null; } if (b.hadBone) a.hadBone = 1; if (b.boneBy || a.boneBy) a.boneBy = [...new Set([...(a.boneBy || []), ...(b.boneBy || [])])]; if (b.flare && a.flared !== day()) a.flare = b.flare;
    if ([sig(a.a), sig(a.scores), sig(a.feel)].join() !== was) a.judged = a.offered = null; for (const k in c) delete c[k]; Object.assign(c, a); }
  for (const x of p.notes || []) { const i = rec.notes.findIndex(n => n.id === x.id); if (i >= 0 && !cut.has(x.id) && (x.t || 0) > (rec.notes[i].t || 0)) rec.notes[i] = x; }
  for (const x of p.goals || []) { const i = (rec.goals || []).findIndex(n => n.id === x.id); if (i >= 0 && !cut.has(x.id) && (x.t || 0) > (rec.goals[i].t || 0)) rec.goals[i] = x; }
  for (const x of p.marks || []) { const i = (rec.marks || []).findIndex(n => n.id === x.id); if (i >= 0 && !cut.has(x.id) && (x.t || 0) > (rec.marks[i].t || 0)) rec.marks[i] = x; } // the second side came in later
  for (const x of p.bets || []) { const g = rec.bets?.find(g => g.id === x.id); if (g) { g.out ||= x.out; g.next ||= x.next; } }
  for (const x of p.sessions || []) { const o = rec.sessions.find(y => MEM.keyOf('sessions', y) === MEM.keyOf('sessions', x)); if (o) MEM.joinSession(o, x); } // one session, known on both phones: the newest answer about the morning after counts
  rec.days = MEM.blendDays(rec.days, p.days, cuts); for (const k of ['risks', 'yes']) for (const [i, x] of Object.entries(p[k] || {})) if (!((rec[k]?.[i]?.w || 0) >= (x.w || 0)) && !cut.has(x.lid)) (rec[k] ||= {})[i] = x; for (const k of ['asked', 'saidPast', 'read']) if (p[k]) { const o = rec[k] ||= {}; for (const [i, d] of Object.entries(p[k])) if (!(o[i] >= d)) o[i] = d; } if (p.saidHealth && !(rec.saidHealth >= p.saidHealth)) rec.saidHealth = p.saidHealth; if (p.skipEx) rec.skipEx = [...new Set([...(rec.skipEx || []), ...p.skipEx])];
  for (const [k, v] of Object.entries(p.links || {})) { const o = (rec.links ||= {})[k], n = x => typeof x === 'number' ? x : ({ clue: 1, gone: 2, holds: 3 })[x?.st] || 0; if (o == null || n(v) > n(o)) rec.links[k] = { ...(typeof v === 'object' ? { ...(o || {}), ...v } : {}) }, typeof v === 'number' && (rec.links[k] = v); else if (v?.hide > (o.hide || '')) o.hide = v.hide; }
  for (const k of ['notes', 'tries', 'tests', 'sessions', 'hands', 'bets', 'goals', 'marks', 'looks']) { const id = x => MEM.keyOf(k, x), have = new Set((rec[k] || []).map(id)); for (const x of p[k] || []) if (!have.has(id(x)) && !cut.has(id(x)) && (k === 'notes' || !cut.has(x.cid))) (rec[k] ||= []).push(x); }
  for (const k of LISTS) if (rec[k]?.some(x => cut.has(MEM.keyOf(k, x)))) rec[k] = rec[k].filter(x => !cut.has(MEM.keyOf(k, x))); MEM.tidy(rec);
  for (const d of Object.keys({ ...days0, ...rec.days })) if (sig(rec.days[d]) !== sig(days0[d]) || p.days?.[d] && sig(rec.days[d]) !== sig(p.days[d])) story.redo(rec, d);
  sidesOf(rec); rec.sessions.sort((x, y) => x.at < y.at ? -1 : x.at > y.at ? 1 : 0); easeJoined(planA, planB, heardA, heardB); rec.hello ||= p.hello; if (p.told) rec.told = 1;
  for (const x of p.unread || []) if (!cut.has(x.lid) && !(rec.unread || []).some(y => y.t === x.t)) (rec.unread ||= []).push(x); if (rec.unread) rec.unread = rec.unread.filter(x => !cut.has(x.lid)).slice(-10);
  // a question that was open over there is open here too, and an answer over there counts here
  for (const [r, l] of Object.entries(there)) { if (r !== 'gen' && isRoom(r) && !chats[r]?.length) { chats[r] = l; if (r === room) chat = l; continue; }
    for (const m of l) if (m.t && ['yn', 'worry'].includes(m.who)) { const z = allMsgs().find(x => x.t === m.t); if (z && !z.done && m.done) { z.done = m.done; z.q = m.q; } else if (!z && !m.done && !(m.cid && !byId(m.cid))) { const y = allMsgs().find(x => !x.done && x.who === m.who && x.k === m.k && x.cid === m.cid); if (!y) (chats[isRoom(r) ? r : 'gen'] ||= []).push(m); } } }
  // What was said over there while this phone did not look: each message goes to its own room, in the order it was said. A question that waits here stays last.
  const TALK = ['me', 'bot', 'app', 'sys', 'rooms'], key = m => m.lid || `${m.who}|${m.w}|${(m.text || '').slice(0, 40)}`, have = new Set(allMsgs().map(key));
  for (const [r, l] of Object.entries(there)) { if (!isRoom(r)) continue; const to = chats[r] ||= [], from = to.length > 75 ? to.find(m => m.w)?.w || 0 : 0;
    for (const m of l) { if (!TALK.includes(m.who) || !m.w || m.w < from || have.has(key(m)) || cut.has(m.lid) || m.who !== 'me' && m.w < since - 12e4) continue; have.add(key(m)); const z = to.at(-1); let i = to.findLastIndex(x => !(x.w > m.w)) + 1; if (i === to.length && z && !z.done && !TALK.includes(z.who)) i--; to.splice(i, 0, m); } }
  dropEnds(); if (all.length) lastStop(); if (!purge() && sig(rec) === before && allMsgs().length === n0) return false; if (core() !== core0) for (const c of live()) if (c.judged) c.offered = null; mark(); return true;
}
addEventListener('storage', e => { if (e.key === KEY && seenHere && keepStop(local.get(), seenHere)) paint(); if ((e.key === LOGKEY || e.key === NEWKEY) && e.newValue && story.blend(logHere.get()?.lines, rec.wiped || 0)) { purge(); if (screen === 'record') paint(); } });
let synced = 0; // when this device last met the shared record
let sent = null; const save = () => { fitKit(); const q = saveNow(); sent = q; return q; };
async function saveNow() {
  mark(1); const here = local.get(); if (seenHere && here?.at > seenHere && keepStop(here, seenHere)) queueMicrotask(paint);
  const warn = rec.stop && !rec.stop.cleared && chat.findLast(m => m.who === 'stop'); for (const k of Object.keys(chats)) { oneEach(chats[k]); if (chats[k].length > 80) chats[k] = chats[k].slice(-80); } openRoom(room); if (warn && !chat.includes(warn)) chat.unshift(warn); seenHere = Date.now(); local.set({ rec, chats, room: front(), at: seenHere, ...(synced ? { sync: synced } : {}) }); // without a net the time of the last meeting stays, or nobody could tell later that both sides changed something
  if (!store) return; if (saving) { dirty = true; return; }
  saving = true;
  try { const now = await store.get(), there = now.exists ? now.data() : null; if (there?.at > seenThere && keepStop(there, synced || seenThere)) paint(); seenThere = Date.now();
    await store.set({ rec: copy(rec), chats: copy(chats), at: seenThere }); storeState = 'saved'; synced = seenThere; local.set({ rec, chats, room: front(), at: seenHere, sync: seenThere }); }
  catch { storeState = 'device'; }
  saving = false; if (dirty) { dirty = false; save(); }
}
async function openStore() {
  const mine = local.get(); synced = mine?.sync || 0; if (mine?.rec) { rec = fitRec(MEM.mend({ ...blank(), ...mine.rec }), mine.chats); chats = chatsOf(mine, rec); openRoom(mine.room && isRoom(mine.room) ? mine.room : lastRoom()); seenHere = mine.at || 0; if (!window.claude?.use && closeParts()) queueMicrotask(save); }
  story.load([]); story.blend(logHere.get().lines, rec.wiped || 0); if (mine?.rec) paint();
  mark(); keepBone(); const oldChat = new Set(allMsgs());
  const C = window.claude, alone = () => { storeState = 'device'; oldStory(); if (closeParts()) save(); }; if (!C?.use) return alone();
  try {
    const [db, user] = await Promise.all([C.use('db'), C.use('user')]); const id = await user?.id();
    if (!db || !id) { alone(); paint(); return; }
    const doc = db.doc(`data/users/${id}/record`);
    const snap = await Promise.race([doc.get(), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 10000))]);
    const mineNow = local.get(); // read again: the person may have typed while this was loading
    if (snap.exists && !snap.metadata?.fromCache) { const d = copy(snap.data()); seenThere = d.at || 0;
      if (!mineNow?.at || (d.at || 0) > (mine?.at || 0)) { // newer than what this device had when it opened: that is the base, and everything said here goes on top
        mark(1); const here = { rec: copy(rec), chats: copy(chats) }, late = Object.entries(chats).map(([k, l]) => [k, l.filter(m => !oldChat.has(m))]), wiped = (here.rec.wiped || 0) > (d.rec?.wiped || 0);
        if (!wiped) { rec = fitRec(MEM.mend({ ...blank(), ...d.rec }), d.chats); chats = chatsOf(d, rec); for (const [k, l] of late) if (l.length) (chats[k] ||= []).push(...l); if (!mine?.rec && !late.some(([, l]) => l.length)) openRoom(lastRoom()); else openRoom(room); last = {}; mark(); keepStop(here, mine?.sync || mine?.at || 0); openRoom(isRoom(room) ? room : 'gen'); if (busy && chats[busy.room]) { const l = chats[busy.room]; l.push(...l.splice(l.findLastIndex(m => m.who === 'me'), 1)); } } }
      else keepStop(d, mine?.sync || 0); }
    if (!snap.metadata?.fromCache) { store = doc; openStory(db, id).then(() => { if (screen === 'record') paint(); }).catch(() => {}); }
    MEM.tidy(rec); keepBone(); closeParts(); storeState = store ? 'saved' : 'device'; if (store && (mineNow?.at || 0) !== ((snap.exists && snap.data().at) || 0)) save();
  } catch { storeState = 'device'; if (closeParts()) save(); }
  paint();
}

// ---------- moving between screens ----------
let screen = 'body';
const wide = matchMedia('(min-width:860px)');
let went = 0; for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => { went = 1; }, { capture: true, once: true }); // the first screens come by themselves. Once they touched something, every new one gets the focus, also on phones where a tap gives a button none
function go(to, r) {
  if (hush) { hush.go = to; return; }
  if (screen === 'record' && to !== 'record' && MORE.unsaved()) toast('Not saved yet. I keep your words there until you come back');
  const held = went || document.activeElement !== document.body; MORE.shut(); if (screen === 'body' && to !== 'body' && picked) closeSheet(); SPACES.leave(); if (wide.matches && to === 'body') to = 'issues'; MORE.stepTo(to, r && isRoom(r) ? r : room); screen = to;
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== to;
  const tabOf = INSPACE.has(to) ? goalOf(r && isRoom(r) ? r : room) ? 'goals' : 'issues' : to; for (const b of document.querySelectorAll('nav button')) b.dataset.go === tabOf ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
  if (r && to === 'space') { openRoom(isRoom(r) ? r : 'gen'); carry(); } else if (r) enter(r); else if (to === 'coach') carry(); if (to === 'coach') { arrived = true; drawChat(); } drawScreen(to); if (to === 'body') { colourBody(); } SPACES.bar(to); seat(); if (held) landAt(to);
}
// What they pressed is gone with the old screen. The focus goes to the chosen tab of the issue, or to the heading of the new screen, so Tab goes on from there.
function landAt(to) { const a = document.activeElement; if (a && a !== document.body && a.offsetParent) return; const e = INSPACE.has(to) ? $('#ibar [aria-selected=true]') : $(`#${to} h1`) || $(`#${to} h2`); if (!e) return; if (e.tagName !== 'BUTTON') e.tabIndex = -1; e.focus({ preventScroll: true }); }
// A page or a sheet that closes gives the focus back to the button that opened it. When that button is gone too, the heading of the screen gets it, never the page as a whole.
new MutationObserver(l => { if (l.some(x => [...x.removedNodes].some(n => n.matches?.('.page, .over')))) setTimeout(() => { if (went && document.activeElement === document.body && !document.querySelector('.page, .over, #play')) landAt(screen); }, 0); }).observe(document.body, { childList: true });
// In the chat: a new card gets the focus on its heading, the same card keeps it where it was.
function putLog(log, kids, sig) { const put = () => log.replaceChildren(...kids); if (sig === shown || !log.contains(document.activeElement)) return MORE.steady(log, put, 'button'); put(); const c = log.lastElementChild, e = c?.querySelector('h2, h3') || c; if (e) { e.tabIndex = -1; e.focus({ preventScroll: true }); } }
const INSPACE = new Set(['coach', 'routine', 'space']), DRAW = { routine: () => drawRoutine(), record: () => drawRecord(), learn: () => MORE.drawLearn(), issues: () => SPACES.drawIssues(), goals: () => GOALS.draw(), space: () => SPACES.drawSpace(), today: () => SPACES.drawToday(), links: () => SPACES.drawLinks() };
const drawScreen = s => { if (s === 'record' && MORE.typing('#record')) return; DRAW[s]?.(); };
function paint() { if (hush) { hush.paint = 1; return; } colourBody(); if (screen === 'coach' || wide.matches) drawChat(); drawScreen(screen); SPACES.bar(screen); $('#dayb').hidden = !live().length || blocked() || !!MORE.updated(); $('nav [data-go=today] .dot').hidden = !SPACES.todo(); }
// The little note at the bottom sits above the box you type in, so it never covers Send.
const seat = () => { const e = $('.toast'), f = $('#say'); if (!e) return; const r = f?.offsetParent && !$('.page') && !$('#play') ? f.getBoundingClientRect() : null; e.style.bottom = r && r.height ? Math.max(12, innerHeight - r.top + 10) + 'px' : ''; };
let toastT; const toast = (t, act) => { $('.toast')?.remove(); const e = h('div', { class: 'toast' + (act ? ' act' : ''), role: 'status' }, h('span', {}, t), act && h('button', { onclick: () => { e.remove(); act[1](); } }, act[0])); document.body.append(e); seat(); clearTimeout(toastT); toastT = setTimeout(() => e.remove(), act ? 9000 : Math.max(2600, t.length * 65)); };

// ---------- body ----------
let view = 'front', picked = null, feel = new Set(), pain = null, given = false; // given: they moved the slider for this spot. Without that there is no number
const anew = () => { feel = new Set(); pain = null; given = false; };
const sideOf = (v, s) => s === 'c' ? '' : (v === 'front') === (s === 'l') ? 'right' : 'left';
const zone = (slug, v) => SPOTS[slug] || ZONES[slug + ':' + v] || ZONES[slug] || { n: slug, m: '', r: 'other' };
// The zones a spot counts for in every rule. In the middle and on both sides it is the left and the right half.
const zonesOf = k => { const [slug, side] = k.split('|'), b = baseOf(slug); return sided(side) ? [`${b}|${side}`] : side ? [`${b}|left`, `${b}|right`] : []; };
let pts = [], at = null, zoomT;
const HOME = { front: [20, 84, 684, 1268], back: [744, 84, 684, 1268] };
// Slides the picture so the tapped spot sits in the gap above the sheet.
function zoomTo(goal) {
  const svg = $('#map'), from = svg.getAttribute('viewBox').split(' ').map(Number); cancelAnimationFrame(zoomT); if (reduce) return svg.setAttribute('viewBox', goal.join(' '));
  const t0 = performance.now(), f = t => { const k = Math.min(1, Math.max(0, (t - t0) / 300)), e = 1 - (1 - k) ** 3; svg.setAttribute('viewBox', from.map((v, i) => v + (goal[i] - v) * e).join(' ')); if (k < 1) zoomT = requestAnimationFrame(f); }; zoomT = requestAnimationFrame(f);
}
function frameSpot() {
  if (!at) return; const r = $('#map').getBoundingClientRect(), s = $('#sheet').firstElementChild, gap = Math.max(110, (s ? s.offsetTop + $('#body').getBoundingClientRect().top : r.bottom) - r.top), scale = Math.min(1.1, Math.max(.55, gap / 330));
  const w = r.width / scale, hh = r.height / scale; zoomTo([at[0] - w / 2, at[1] - (gap / 2) / scale, w, hh]);
}
function drawBody() {
  const svg = $('#map'); svg.replaceChildren(); pts = [];
  cancelAnimationFrame(zoomT); svg.setAttribute('viewBox', HOME[view].join(' ')); // a zoom still running would push the other side out of view
  for (const [slug, s, d] of window.BODY[view]) {
    const p = document.createElementNS(svg.namespaceURI, 'path'); p.setAttribute('d', d); const z = zone(slug, view);
    p.dataset.k = slug + '|' + sideOf(view, s); p.dataset.r = z.r; if (z.r === 'none') p.classList.add('inert'); svg.append(p);
    if (z.r !== 'none') { const n = p.getTotalLength(), step = Math.max(9, n / 70); let sx = 0, sy = 0, c = 0; for (let i = 0; i < n; i += step) { const q = p.getPointAtLength(i); pts.push([q.x, q.y, p]); sx += q.x; sy += q.y; c++; } p._c = [sx / c, sy / c]; }
  }
  colourBody();
}
let ATL = null, tapSpot = null, tapPts = {}; const deep = () => !!ATL?.on; // the detailed 3D body, once it is there
function colourBody() {
  if (deep()) { if ($('#body').offsetParent) ATL.draw(); bodySub(); return; }
  const act = rec.complaints.filter(c => c.status !== 'gone'); 
  for (const p of document.querySelectorAll('#map path[data-k]')) {
    const [slug, side] = p.dataset.k.split('|');
    p.classList.toggle('old', act.some(c => c.zones?.length ? c.zones.includes(p.dataset.k) : c.region === p.dataset.r && (!sided(c.side) || !side || c.side === side)));
    p.classList.toggle('on', !!picked && (zonesOf(picked).includes(p.dataset.k) || zonesOf(picked).some(z => z.replace(':' + view, '') === p.dataset.k)));
  }
  bodySub();
}
// Yellow is only named when the flat drawing really shows it.
function bodySub() { $('#bodysub').textContent = deep() || ATL ? 'Tap the spot. Drag to turn, pinch to zoom.' : document.querySelector('#map .old') ? 'Yellow is what you’ve told me about.' : 'Tap the spot. Close is good enough.'; }
const zname = k => { const [slug, side] = k.split('|'); return cap(placeName(zone(slug, view), side)); };
function tapBody(ev) {
  if ($('#hello')) return;
  const svg = $('#map'), m = svg.getScreenCTM().inverse(), q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m);
  at = [q.x, q.y]; const best = new Map(); const hit = document.elementsFromPoint(ev.clientX, ev.clientY).find(e => e.dataset?.k && zone(e.dataset.k.split('|')[0], view).r !== 'none');
  if (hit) best.set(hit, 0);
  for (const [x, y, p] of pts) { const d = Math.hypot(x - q.x, y - q.y); if (!(best.get(p) <= d)) best.set(p, d); }
  const near = [...best].sort((a, b) => a[1] - b[1]); if (!near.length || near[0][1] > 70) { closeSheet(); return; }
  const seen = new Set(), names = []; for (const [p, d] of near) { if (d > 95) break; const slug = p.dataset.k.split('|')[0], id = ZONES[slug + ':' + view] ? slug + ':' + view : slug, k = CENTRAL.has(id) && Math.abs(q.x - HOME[view][0] - 342) < 19 ? slug + '|middle' : p.dataset.k, n = zname(k); if (!seen.has(n)) { seen.add(n); names.push(k); } if (names.length === 4) break; }
  const ring = document.createElementNS(svg.namespaceURI, 'circle'); ring.setAttribute('cx', q.x); ring.setAttribute('cy', q.y); ring.setAttribute('r', 46); ring.setAttribute('class', 'ring'); svg.append(ring); setTimeout(() => ring.remove(), 520);
  navigator.vibrate?.(8); anew(); pick(names[0], names.slice(1));
}
let opener = null; // where the focus was before the sheet came up
function closeSheet() { if ($('#hello')) return; const had = $('#sheet').contains(document.activeElement); if (picked && !deep()) zoomTo(HOME[view]); picked = null; at = null; tapSpot = null; tapPts = {}; pain = null; given = false; $('#sheet').replaceChildren(); ATL?.close(); $('.hint').hidden = false; colourBody(); if (had && opener?.isConnected) opener.focus({ preventScroll: true }); opener = null; }
$('#sheet').addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); $('#sheet .x')?.click(); } });
// Puts a sheet up and the focus in it. A sheet that is drawn again keeps the focus where it was.
function putSheet(box, again) {
  const a = document.activeElement, inside = $('#sheet').contains(a), t = inside && (a.id || a.getAttribute('aria-label') || a.textContent), was = again ? $('#sheet .sheet')?.scrollTop || 0 : 0; if (!inside) opener = a && a !== document.body ? a : $('#listb'); if (!$('#sheet').children.length) MORE.arm(); $('#sheet').replaceChildren(box); $('.hint').hidden = true; if (again) box.scrollTop = was;
  (again && t && [...box.querySelectorAll('button, input, summary')].find(b => (b.id || b.getAttribute('aria-label') || b.textContent) === t) || box.querySelector('h2')).focus({ preventScroll: true });
}
// The same spots as a list, for a keyboard, a screen reader, or when a finger is too big.
const LIST = [['Neck and shoulder', 'neck:front', 'neck:back', 'trapezius', 'collarbone', 'deltoid-anterior', 'deltoid-lateral', 'deltoid-posterior', 'back-infraspinatus'], ['Arm and hand', 'biceps', 'triceps', 'elbow', 'forearm', 'wrist', 'thumb', 'hands', 'fingers'], ['Chest and belly', 'chest-upper', 'chest-lower', 'breastbone', 'ribs', 'abs', 'obliques'], ['Back', 'trap-upper', 'trap-middle', 'trap-lower', 'back-lats', 'lower-back', 'sacrum', 'tailbone'], ['Hip and thigh', 'hipfront', 'gluteal-medius', 'gluteal-maximus', 'groin', 'adductors', 'quad-rectus-femoris', 'quad-vastus-lateralis', 'hamstring-semitendinosus'], ['Knee and lower leg', 'knees', 'kneebelow', 'kneein', 'kneeout', 'kneeback', 'tibialis', 'calves', 'achilles'], ['Ankle and foot', 'ankles', 'heel', 'sole', 'foottop', 'toes']];
function pickList() {
  if ($('#hello')) return; ATL?.close(); picked = null; tapSpot = null;
  putSheet(h('div', { class: 'sheet list1', role: 'dialog', 'aria-label': 'Choose a body part' }, h('div', { class: 'top' }, h('h2', { tabindex: -1 }, 'Choose a body part'), h('button', { class: 'x', 'aria-label': 'Close', onclick: closeSheet }, '×')),
    ...LIST.map(([n, ...l]) => h('div', { class: 'which' }, h('h3', {}, n), h('div', { class: 'chips' }, ...l.map(k => h('button', { class: 'chip', onclick: () => { anew(); tapSpot = null; tapPts = {}; if (/^neck/.test(k)) view = k.split(':')[1]; const side = SPOTS[k]?.mid === 2 ? 'middle' : ''; ATL?.aim(k, side); pick(`${k}|${side}`, []); } }, cap(placeName(zone(k, view), '')))))))));
}
// Left, right or both, and the middle where a spot can be there. The tap fills it in, and they can change it.
function sideRow(k, others, open) {
  const [slug, side] = k.split('|'), z = zone(slug, view), id = ZONES[slug + ':' + view] ? slug + ':' + view : slug, mid = z.mid === 2 || CENTRAL.has(id);
  const to = v => { const s = z.mid === 2 && v !== 'middle' ? { breastbone: 'chest-lower', tailbone: 'sacrum' }[slug] : slug, p = ATL?.aim(s, v, tapSpot); if (tapSpot && p) tapSpot = p; pick(`${s}|${v}`, others.map(o => v === 'middle' ? o : `${o.split('|')[0]}|${v}`), v === 'both' ? undefined : open || undefined); };
  return h('div', { class: 'near', role: 'group', 'aria-label': 'Which side' }, h('span', { class: 'small' }, 'Side'), ...[['left', 'Left'], ...(mid ? [['middle', 'Middle']] : []), ['right', 'Right'], ['both', 'Both']].map(([v, t]) => h('button', { class: 'chip', 'aria-pressed': String(side === v), onclick: () => to(v) }, t)));
}
// An issue saved before the smaller spots had names still has the exact place of the tap.
const spotId = c => { if (c.spot || !c.at3) return c.spot; const z = window.HUMAN?.zoneAt(c.at3)?.z; return SPOTS[z] && c.zones?.some(k => k.split('|')[0] === SPOTS[z].as) ? z : undefined; };
// The pain row of the sheet. It has no number until the person gives one. An issue that is here already shows its number of now, and only a change is saved.
function painRow(open) {
  if (!given) pain = open && open.status !== 'gone' && SPACES.painNow(open) !== '' ? SPACES.painNow(open) : null;
  const out = h('output', {}), words = h('span', { class: 'small' }), e = h('input', { type: 'range', min: 0, max: 10, value: pain ?? 5, id: 'pain', 'aria-labelledby': 'painlab' });
  const say = () => { const no = pain == null; out.textContent = no ? '' : String(pain); words.textContent = no ? 'Slide it, or I ask you in the chat.' : painWord(pain) + (given || !open ? '' : '. Slide it if that changed.'); e.toggleAttribute('data-none', no); e.setAttribute('aria-valuetext', no ? 'No number yet' : `${pain} out of 10. ${painWord(pain)}`); };
  const take = () => { if (given && pain === +e.value) return; given = true; pain = +e.value; say(); }; e.addEventListener('input', take); e.addEventListener('keydown', ev => { if (ev.key === 'Enter') take(); });
  e.addEventListener('pointerup', () => { if (pain == null) take(); }); say(); // a tap right in the middle is a five
  return h('div', { class: 'pain' }, h('div', {}, h('h3', { id: 'painlab' }, 'How bad does it get?'), out), e, words);
}
// The front of the neck is mostly tapped by people who mean the back of it, so the sheet offers both.
const alsoNeck = (slug, l) => slug === 'neck:front' && !l.some(o => /^neck:back/.test(o)) ? [...l, 'neck:back|middle'] : l;
function orIs(o, k, others, into) { const [s, d] = o.split('|'), q = tapPts[s] || tapPts[''], turned = /^neck:/.test(s) && s !== k.split('|')[0]; if (turned) { view = s.split(':')[1]; tapPts = {}; tapSpot = ATL?.aim(s, d) || null; } else if (q) tapSpot = ATL.aim(s, d, q) || q; pick(o, [k, ...others.filter(x => x !== o)], into); }
const isWord = c => { const n = SPACES.short(c); return c.status === 'gone' ? `${n.replace(/, [A-Z][a-z]+$/, '')}, gone since ${nice(c.goneAt || day())}` : n; };
function pick(k, others, into) {
  const fresh = into === undefined && !picked; picked = k; if (!deep()) colourBody();
  const [slug, side] = k.split('|'), z = zone(slug, view), keys = zonesOf(k), word = spotWord({ region: z.r, spot: SPOTS[slug] && slug, zones: keys }).w, apart = c => sided(c.side) && sided(side) && c.side !== side, mine = c => c.zones?.some(x => keys.includes(x));
  const same = live().filter(c => mine(c) || c.region === z.r && !apart(c)), old = rec.complaints.filter(c => c.status === 'gone' && !apart(c) && (mine(c) || !c.zones?.length && c.region === z.r)), hit = l => l.findLast(c => mine(c) && !apart(c) && spotWord({ ...c, spot: spotId(c) }).w === word);
  let open = into === undefined ? hit(live()) || hit(old) || !same.length && old.at(-1) || undefined : into; const back = !same.length && old.length === 1 && old[0]; same.push(...old); const wait = into === undefined && side === 'both' && same.length > 0; if (wait) open = undefined; // both sides: they say which issue it is
  const T = deep() && ATL.touched(), t = T && !zname(k).toLowerCase().includes(T.t.toLowerCase()) && T, or = (others = alsoNeck(slug, others)).filter((o, i) => zname(o) !== zname(k) && zname(o).toLowerCase() !== t?.full?.toLowerCase() && others.findIndex(x => zname(x) === zname(o)) === i).slice(0, 3);
  const m = window.BOOK?.find(x => x.id === SPOTS[slug]?.b) || MORE.muscleFor(baseOf(slug) + ':' + view) || MORE.muscleFor(baseOf(slug)), mn = m && m.name.split(',')[0], many = m && /\bmuscles\b| and its /i.test(m.name);
  putSheet(h('div', { class: 'sheet', role: 'dialog', 'aria-label': 'Describe how it feels' },
    h('div', { class: 'top' }, h('div', {}, h('h2', { tabindex: -1 }, t ? cap(t.full) : zname(k)), t ? h('p', { class: 'small' }, `At this spot: ${low1(zname(k))}. Pain here does not have to come from the ${t.t[0].toLowerCase() + t.t.slice(1)}, so I ask about the spot.`) : z.m && h('p', { class: 'small' }, z.m)), h('button', { class: 'x', 'aria-label': 'Close', onclick: closeSheet }, '×')),
    sideRow(k, others, into),
    or.length > 0 && h('div', { class: 'near', role: 'group', 'aria-label': 'Or is it' }, h('span', { class: 'small' }, 'Or is it'), ...or.map(o => h('button', { class: 'chip', onclick: () => orIs(o, k, others, into) }, low1(zname(o))))),
    same.length > 0 && h('div', { class: 'which' }, h('h3', {}, back ? `You had this until ${nice(back.goneAt || day())}. Is it back?` : 'Which issue is this?'), h('div', { class: 'chips', role: 'group', 'aria-label': back ? 'Is it back?' : 'Which issue is this?' }, ...same.map(c => h('button', { class: 'chip isschip', style: SPACES.hue(c), 'aria-pressed': String(open === c), onclick: () => pick(k, others, c) }, h('i', { class: 'hue' }), back ? 'Yes, it is back' : isWord(c))), h('button', { class: 'chip', 'aria-pressed': String(!open && !wait), onclick: () => pick(k, others, null) }, back ? 'No, a new issue' : 'A new issue')), open && h('p', { class: 'small' }, 'I add this to that issue, in its own chat.')),
    h('h3', {}, 'What does it feel like?'),
    h('div', { class: 'chips feels' }, ...FEELS.map(f => h('button', { class: 'chip', 'aria-pressed': String(feel.has(f)), onclick: e => { feel.has(f) ? feel.delete(f) : feel.add(f); e.currentTarget.setAttribute('aria-pressed', String(feel.has(f))); } }, f))),
    deep() && ATL.here(),
    into === undefined && GOALS.forSpot(slug, view, m).at > 0 && h('button', { class: 'link', style: 'justify-self:start', onclick: () => { closeSheet(); GOALS.pickGoal({ t: low1(t ? t.full : zname(k)), l: GOALS.forSpot(slug, view, m) }); } }, 'Nothing wrong here? Make it better'),
    into === undefined && h('button', { class: 'link', style: 'justify-self:start', onclick: () => { closeSheet(); BRIDGE.sys.known(slug, view, low1(zname(k))); } }, 'Known problems here'),
    m && h('button', { class: 'link', style: 'justify-self:start', onclick: () => MORE.muscle(m) }, `What ${many ? 'do' : 'does'} the ${low1(mn)} do?`),
    h('div', { class: 'stick' }, painRow(open), h('button', { class: 'go', onclick: () => wait ? (toast('First tell me which issue this is'), $('.which .chip')?.focus()) : sendTap(k, z, open) }, 'Ask my coach about it'))), !fresh);
  if (!deep()) frameSpot();
}
const painWord = n => n === 0 ? 'No pain, just not right' : n <= 3 ? 'Mild. I can ignore it' : n <= 5 ? 'Bothers me' : n <= 7 ? 'Hard to ignore' : 'Severe';
// Things they told me about this area before they tapped it belong to this problem now.
function adopt(c) { adoptBreak(c); for (const t of rec.tries || []) if (!t.cid && t.region === c.region && t.by !== 'app' && W.sameSide(t, c)) { t.cid = c.id; t.side ||= c.side || ''; c.a.tried = ['heard']; } }
// A number above 0 for one they marked as gone: it hurts again, so it comes back with its safety questions, whoever passed the number on.
const hurtsAgain = c => { setBack(c); if (c.recheck) c.recheck = c.recheck.filter(k => k !== 'pain'); };
// Every new pain number goes through here, however it came in: a tap, a typed line, a check-in, or "it is back".
function setPain(c, n, from) {
  if (c.status === 'gone' && n > 0) hurtsAgain(c);
  const z = c.scores.at(-1)?.pain, given = from ?? MEM.lastGiven(rec, c)?.n, was = z == null ? z : Math.min(z, given ?? 10), first = c.newBase, since = c.scores.filter(s => !c.boneAt || s.at >= c.boneAt).map(s => s.pain), broke = W.hadBreak(c), low = c.wasGone ? 0 : c.basePain ?? (since.length ? Math.min(...since) : 0), up = was != null && n >= was + 2, back = n >= 3 && (broke ? n > low : since.length > 0 && n >= low + 2);
  const dp = rec.days?.[day()]?.p?.[c.id]; c.scores.push({ at: day(), pain: n, t: Date.now(), ...(dp != null && dp !== n ? { was: dp } : {}) }); if (dp != null && dp !== n) MEM.checkIn(rec, { p: { [c.id]: n } }); /* one number for today on every screen, the newest */ delete c.newBase; if (first) c.basePain = n; else if (c.basePain != null) c.basePain = Math.min(c.basePain, n);
  if (up) { if (c.a?.onset && c.flared !== day()) c.flare = 1; reask(c); c.judged = c.offered = null; if (W.nerveSign(c, rec)) delete c.checked; } if (!first && (up || back)) reopenBone(c); return up;
}
// A bone that was cleared is only cleared for the pain it had then. When the pain returns, the question returns.
function reopenBone(c) { if (W.hadBreak(c)) { c.hadBone = 1; c.bone = 'ask'; c.offered = null; delete c.basePain; return true; } if (c.bone === 'ok') { delete c.bone; c.offered = null; } return false; }
const BONEBACK = c => `A bone that has healed should not start hurting again. I stop loading ${SPACES.yours(c)} until someone has looked at it again.`;
// A session that was too much, or a clearly worse morning, on a bone that has healed: that is not a normal flare.
function boneFlare(ids) { const o = live().find(o => W.hadBreak(o) && ids.some(id => W.worksOn(id, o.region))); if (!o) return false; reopenBone(o); there(o, () => { pushMsg({ who: 'app', text: BONEBACK(o) }); askBone(o); }, BONEBACK(o)); return true; }
// Once a bone waits to be checked it keeps waiting, whatever the next answers are, until they say what was found.
// The same goes for a check of the nerves or the knee: it covers what was there that day. A new kind of sign ends it.
// Too little food, or periods that stopped, make bones break from normal training. With that, a sore spot on bone in the back, hip or leg is checked first, even when they did not train more than usual.
const underfed = () => openStops(rec).some(s => s.level === 'eating') || (rec.complaints || []).some(c => ['ge.badeating', 'ge.missedperiods'].some(k => c.found?.[k] === 1));
function boneSigns(c) {
  const f = W.boneSign(c, rec); if (f || !['back', 'hip', 'thigh', 'knee', 'shin'].includes(c.region) || !underfed()) return f; const h = window.KNOW.clues(c, rec), l = ['onbone.bone', 'where.shin'].filter(k => h.has(k)), one = h.has('where.finger');
  if (one && (l.length || h.has('z.tibialis') || ['si.bony', 'si.heelsqueeze'].some(k => c.found?.[k] === 1)) || c.region === 'hip' && h.has('z.adductors') && (one || h.has('rest.some') || h.has('rest.most'))) return [...l, one && 'where.finger', ...['rest.most', 'rest.some'].filter(k => h.has(k))].filter(Boolean).slice(0, 3); return l.length ? l : null;
}
// The answer that spoke for the bone was taken back, so the question about the bone goes with it.
function boneBack(c, k = '') { if (c.bone !== 'ask' || c.hadBone) return; const has = window.KNOW.clues(c, rec); if ((c.boneBy || []).some(f => /^(where|onbone|rest|onset|worse|step)\./.test(f) && f.startsWith(k) && !has.has(f))) { delete c.bone; delete c.boneBy; } }
function keepBone() {
  for (const c of rec.complaints || []) {
    if (!c.bone && (c.judged || c.status === 'gone') && boneSigns(c)) c.bone = 'ask'; if (c.bone === 'ask') { const now = boneSigns(c) || []; if (now.length) c.boneBy = [...new Set([...(c.boneBy || []), ...now])]; } else delete c.boneBy; const lock = window.KNOW.clues(c, rec).has('puffy.lock');
    if (c.checked) { const now = W.signsOf(c, rec); if (!c.checkedFor) { c.checkedFor = now; if (lock) c.lockAt ??= c.checked; } if (now.some(s => !c.checkedFor.includes(s))) { delete c.checked; delete c.checkedFor; c.offered = null; } else c.checkedFor = c.checkedFor.filter(s => now.includes(s)); } else delete c.checkedFor;
    if (!lock) delete c.lockAt;
  }
}
// Someone has looked: for the nerve signs, the knee that locks, or a treatment that made it worse.
function markSeen(ask, c, signs) { if (ask === 'lock') c.lockAt = day(); else { c.checked = day(); c.checkedFor = signs || W.signsOf(c, rec); for (const t of W.triesFor(c, rec)) if (t.result === 'worse') t.checked = 1; } }
const again = () => { for (const x of live()) if (x.judged) x.offered = null; };
// Told to stay within limits: the easiest step everywhere, and no running, jumping or heavy lifts, until the limits are lifted. New limits come on top of the old ones.
// I read the words, show what I read as ticks, and no plan starts until the person has said the ticks are right.
const regionsNow = () => [...new Set(live().map(c => c.region))];
function setLimits(text) {
  text = String(text || '').trim().slice(0, 2000); const old = rec.limits?.text || '', all = !text || old.toLowerCase().includes(text.toLowerCase()) ? old : old ? `${old}; ${text}` : text;
  const end = soonest(rec.limits?.end, W.limitEnd(text)); rec.limits = { at: day(), text: all.slice(-4000), no: [...new Set([...W.limitsOf(rec), ...W.readLimits(text, regionsNow())])], ...(end ? { end } : {}) }; if (text) noteIn(`Limits you were given: ${text}`, text); again();
}
// "For two weeks" runs out one day. Until they say so the limit counts, but on that day I ask. A new end next to an old one: the first of them.
const soonest = (...l) => l.filter(Boolean).sort()[0] || '', isDue = of => !!rec[of]?.end && day() >= rec[of].end;
const dropEnds = () => { const seen = new Set(); for (const l of Object.values(chats)) for (let i = l.length - 1; i >= 0; i--) { const m = l[i]; if (m.who === 'yn' && m.ask === 'over' && !m.done) { if (!isDue(m.of) || seen.has(m.of)) l.splice(i, 1); seen.add(m.of); } } };
// Asked once nothing else is open here, because a question about danger or about a new issue comes first.
const OPENQ = ['q', 'safety', 'try', 'test', 'health', 'presschk', 'yn', 'worry'];
function askEnds() {
  dropEnds(); const z = chat.at(-1), c = theIssue(), of = ['hold', 'limits'].find(isDue); if (!of || blocked() || c && unasked(c) || z && !z.done && OPENQ.includes(z.who) || allMsgs().some(m => m.who === 'yn' && m.ask === 'over' && !m.done)) return;
  if (z?.who === 'next') chat.pop(); askYn('over', null, { of, k: 'over.' + of }); // the button to go on comes back after the answer
}
const liftLimits = () => { const was = rec.limits; HEALTH.ordered(rec); delete rec.limits; again(); pushMsg({ who: 'app', text: LIFTED }); if (was) toast('Limits lifted', ['Undo', () => { if (rec.limits) return; rec.limits = was; again(); pushMsg({ who: 'app', text: 'Your limits count again.' }); save(); paint(); if (screen === 'routine') drawRoutine(); if (screen === 'record') drawRecord(); }]); for (const m of allMsgs()) if (m.who === 'yn' && !m.done && (['limits', 'limok'].includes(m.ask) || m.ask === 'over' && m.of === 'limits')) { m.q = ynHead(m); m.done = 'They lifted them'; } };
function askLimok() { const on = [...new Set([...(rec.limits?.no || []), ...(rec.limits?.ok ? [] : W.readLimits(rec.limits?.text || '', regionsNow()))])], m = askYn('limok', null, { on }); m.on = [...new Set([...(m.on || []), ...on])]; if (!rec.limits?.ok) m.miss = W.limMiss(rec.limits?.text || '', regionsNow()); else delete m.miss; return m; }
const WAITMSG = 'Then I hold every routine until they say you can start. When that changes, tap “They say I can start” on your routine or in your record.';
function limitsDone(m, other) {
  const on = m.on || [], l = rec.limits ||= { at: day(), text: '' }, had = l.no?.some(k => k !== 'none'); l.no = on.filter(k => k !== 'none'); l.ok = 1; again();
  if (other) { setHold('told', null, 1); pushMsg({ who: 'app', text: 'I can’t plan safely around something I can’t read, so every routine waits. Ask the person who gave you the limit which exercises are fine. When you know, tap “They say I can start” on your routine.' }); }
  else if (on.includes('none')) { if (!l.no.length && !had) delete rec.limits; setHold('told', null, 1); pushMsg({ who: 'app', text: WAITMSG }); }
  else pushMsg({ who: 'app', text: `Then ${on.length ? 'I leave those out, and ' : ''}I keep every plan at the easiest step. Running, jumping and heavy lifts wait until they lift your limits. ${l.end ? `On ${nice(l.end)} I ask you whether that is over. ` : ''}You can change this on your routine or in your record.` });
}
// Told to wait: nothing starts until they say so. It remembers what each order was about, so ending it never clears something else.
const holdsOf = () => rec.hold ? rec.hold.on || [{ k: rec.hold.k, cid: rec.hold.cid || null }] : [];
function setHold(k, cid, quiet, till) {
  const c = byId(cid), x = { k, cid: cid || null, ...(k === 'stop' ? { why: rec.stop?.why, t: rec.stop?.t } : {}), ...(c ? { signs: W.signsOf(c, rec) } : {}) }, on = holdsOf().filter(y => y.k !== k || y.cid !== x.cid || y.why !== x.why);
  const end = soonest(rec.hold?.end, till); rec.hold = { at: rec.hold?.at || day(), k, cid: cid || null, on: [...on, x], ...(end ? { end } : {}) }; again(); if (!quiet) pushMsg({ who: 'app', text: WAITMSG + (till > day() ? ` On ${nice(end)} I ask you whether that is over.` : '') });
}
const sameStop = (s, x) => x.k === 'stop' && x.why != null && s.why === x.why && s.t === x.t;
const holdSay = () => { if (!rec.hold) return ''; const l = [...new Set(holdsOf().map(x => x.k === 'stop' ? 'the warning you were seen about' : byId(x.cid) ? `your ${W.spotOf(byId(x.cid))}` : 'what they told you'))]; return l.length === 1 && l[0] === 'what they told you' ? '' : `This is about ${W.and(l)}.`; };

// They had the side wrong. Everything that is still in use moves along: the name, the spot, the routine, an open plan and my locked-in guess. What happened stays as it was written.
const turnTo = (s, side) => side === 'left' || side === 'right' ? String(s || '').replace(/\b(left|right)\b/i, w => /^[A-Z]/.test(w) ? cap(side) : side) : s;
function follow(c) {
  const plans = [rec.routines[c.id], ...allMsgs().filter(m => m.who === 'plan' && !m.done).map(m => m.plan)].filter(p => p?.cid === c.id); for (const p of plans) { p.title = turnTo(p.title, c.side); window.KNOW.sidesFor(p, c); }
  for (const g of rec.bets || []) if (g.cid === c.id) g.title = turnTo(g.title, c.side);
}
function turnSide(c, side) {
  if (![...SIDES, 'middle'].includes(side) || c.side === side) return; const k = spotId(c) || c.zones?.[0]?.split('|')[0], old = k && cap(placeName(zone(k, view), c.side)); c.title = old && c.title.startsWith(old) ? cap(placeName(zone(k, view), side)) + c.title.slice(old.length) : turnTo(c.title, side); c.side = side;
  c.zones = [...new Set((c.zones || []).flatMap(z => zonesOf(z.split('|')[0] + '|' + side)))]; if (c.at3 && sided(side) && Math.abs(c.at3[0]) > .02 && c.at3[0] > 0 !== (side === 'left')) c.at3[0] = -c.at3[0]; // the picture turns along
  if (c.judged) c.offered = null; follow(c); }
// "It is gone" and "it is back".
function setGone(c) {
  if (W.boneOpen(c, rec)) { pushMsg({ who: 'app', text: `Good that it feels better. ${W.boneSay(c)} A stress fracture can go quiet with rest and still be there, so I keep it on the list until you know.` }); askBone(c, 1); return false; }
  c.status = 'gone'; c.goneAt = day(); return true;
}
// A check of the nerves or the knee was about last time. When the problem comes back, it has to be looked at again, like a bone.
const endChecks = c => { for (const k of ['checked', 'checkedFor', 'lockAt']) delete c[k]; };
function setBack(c) { c.status = 'active'; delete c.wasGone; if (c.judged) c.flare = 1; endChecks(c); reask(c); if (c.judged) { reopenBone(c); c.offered = null; c.recheck = ['pain', ['next', 'hours'].includes(c.a?.settle) && 'settle', ['some', 'most'].includes(c.a?.rest) && 'rest'].filter(Boolean); } }
const askYn = (ask, c, x = {}) => pushCard({ who: 'yn', ask, k: ask, cid: c?.id || null, ...x, kind: { brk: 'asked whether a doctor allows load on a broken part again', bone: 'asked what they found when the bone was checked', nerve: 'asked whether someone has tested their strength and feeling', lock: 'asked whether someone has looked at the knee that catches', seen: 'asked whether someone has looked at it', hold: 'asked whether they may start again', told: 'asked whether they were given limits or told to wait', look: 'asked which spot was checked', limits: 'asked what limits they were given', limok: 'asked whether I read their limits right', gone: 'asked whether it is gone', over: 'asked whether the time for their limits or their order to wait is over' }[ask] });
const askBone = (c, gone) => askYn('bone', c, { ...(gone ? { gone: 1 } : {}), ...(c.boneOf && !gone ? { told: 1, spot: c.boneOf, said: (chats[c.id] || []).findLast(m => m.ask === 'bone' && m.told)?.said || rec.risks?.[c.boneKey]?.t || `the bone in my ${c.boneOf}` } : {}) });
// Words they used for the spot, so "my wrist" counts the same as a tap on the hand.
const hearParts = (c, ...texts) => { if (c.zones?.length) return; const l = [...new Set([...(c.parts || []), ...texts.flatMap(t => window.KNOW.partsIn(t, c.region))])], s = [...new Set(texts.map(t => window.KNOW.spotIn(t, c.region)).filter(Boolean))]; if (l.length) c.parts = l; if (!c.spot && s.length === 1 && (!l.length || l[0] === baseOf(s[0]))) c.spot = s[0]; };
function sendTap(k, z, open) {
  const name = zname(k), f = [...feel].map(x => x.toLowerCase());
  const text = `${name}. ${f.length ? cap(f.join(', ')) + '. ' : ''}${given ? `${pain} out of 10 at its worst.` : ''}`.trim(), num = given ? pain : null;
  let c = open; const [slug, side] = k.split('|'), b = baseOf(slug), keys = zonesOf(k), S = SPOTS[slug], back = open?.status === 'gone'; if (back) { setBack(open); if (num != null) open.recheck = open.recheck?.filter(k => k !== 'pain'); }
  if (!c) { c = { id: nid('c'), title: `${name}${f.length ? ', ' + f.map(x => ({ aches: 'aching', 'sore spot or knot': 'a sore spot', 'clicks or catches': 'clicking' })[x] || x).join(' and ') : ''}`, region: z.r, side: side || null, zones: keys, ...(keys.length ? {} : { parts: [b] }), status: 'active', feel: f, a: {}, scores: [], at: day() }; rec.complaints.push(c); adopt(c); }
  if (b === 'feet') { if ((S ? S.top : view === 'front') && !(open && c.zones?.some(z => /^feet/.test(z)) && !c.foottop)) c.foottop = 1; else delete c.foottop; } if (S && (!open || !c.at3 && !c.spot)) c.spot = slug; if (num != null) setPain(c, num); c.feel = [...new Set([...(c.feel || []), ...f])]; if (open && f.includes('tingling or numb')) reask(c); if (open) { if (!c.side && side) c.side = side; c.zones = [...new Set([...(c.zones || []), ...keys])]; } if (tapSpot && (!open || !c.at3)) c.at3 = tapSpot.map(v => +v.toFixed(3)); if (open && !back) c.judged = c.offered = null; closeSheet(); openRoom(c.id); carry(); pushMsg({ who: 'me', text, tap: 1 }); go('coach'); advance();
}

// ---------- coach ----------
// Order for every new problem: danger words -> safety card -> short questions (buttons, instant) -> what it looks like
// -> one home test -> routine. Those come from knowledge.js. Claude is asked only when the person types, or to explain.
let sample, busy = null, era = 0, reread = false;
const useCoach = async () => sample !== undefined ? sample : (sample = window.claude?.use ? await window.claude.use('sample') : null);
const pushMsg = m => { m.w ??= Date.now(); if (m.who === 'me' && m.text) m.lid = story.say(m.text, room === 'gen' ? '' : room, m.tap).id; chat.push(m); return m; };
// The same card twice helps nobody: bring back the one that is already waiting, ticks and all, with any new words added to it.
const pushCard = m => {
  const z = chat.at(-1); if (z && !z.done && !z.again === !m.again && !z.flare === !m.flare && z.who === m.who && z.cid === m.cid && z.k === m.k && !m.text) return z;
  if (z && !z.done && z.who === 'safety' && m.who === 'safety' && z.cid === m.cid && !z.step === !m.step) { chat.pop(); return pushMsg({ ...m, on: z.on }); } // the same list for another reason: the ticks stay
  if (z && !z.done && z.who === 'q' && m.who === 'q' && z.cid === m.cid && z.k === m.k) chat.pop(); // the same question asked for another reason: the newer one stands
  if (['yn', 'worry'].includes(m.who)) { const i = chat.findLastIndex(x => !x.done && x.who === m.who && x.k === m.k && x.cid === m.cid); if (i >= 0) { const [x] = chat.splice(i, 1); if (m.text && !(x.text || '').includes(m.text)) x.text = [x.text, m.text].filter(Boolean).join('. '); return pushMsg(x); } return pushMsg({ ...m, t: nid('m') }); }
  return pushMsg(m.who === 'safety' ? { ...m, on: chat.findLast(x => x.who === 'safety' && !x.done && x.cid === m.cid && !x.step === !m.step)?.on } : m); };
const live = () => rec.complaints.filter(c => c.status !== 'gone');
const byId = id => rec.complaints.find(c => c.id === id);
// Every issue has its own answers to the safety questions, kept under its id: { at, yes, half, w }. "ask" means they have to be asked again, "was" are the answers from before that.
const safeOf = c => c && rec.safety[c.id] || null, reask = (c, all) => { const s = safeOf(c); rec.safety[c.id] = { ask: 1, w: Date.now(), ...(all || s?.all && s.ask ? { all: 1 } : {}), ...(s && (!s.ask || s.was) ? { was: s.was || s } : {}) }; };
const unasked = c => !!SAFETY[c.region] && c.status !== 'gone' && (s => !s || !!s.ask || !!s.half || !s.at || daysSince(s.at) > 28)(safeOf(c));
// Answered once and only too old now: nothing was left open and nothing changed, but four weeks went by. Every screen gives that reason.
const oldSafe = c => { const s = unasked(c) && safeOf(c); return !!s && !s.ask && !s.half && !!s.at; }, weeksGone = c => `It has been ${daysSince(safeOf(c).at) > 60 ? 'more than ' : ''}four weeks`;
// Why a routine waits for the safety questions of an issue. own: it is the routine of that same issue.
const safeSay = (o, own) => oldSafe(o) ? `${weeksGone(o)}, so I ask the safety questions about ${own ? 'this one' : SPACES.yours(o)} again.` : own ? 'A few safety questions about this one come first.' : `A few safety questions about ${SPACES.yours(o)} come first${TRUNK.includes(o.region) ? '' : ', because these moves use it too'}.`;
// The safety questions of the issue that is open. Another issue asks its own in its own chat.
const regionWaiting = () => { const c = theIssue(); return c && unasked(c) ? c : null; };
// A routine also waits for another issue when it works that part of the body. The one for the whole body waits for all of them.
// Danger signs of the trunk and neck concern the whole person, so those are asked before any session. Those of an arm or leg only when a move loads it.
const TRUNK = ['neck', 'chest', 'belly', 'upback', 'back'], allWait = () => live().find(c => unasked(c) && safeOf(c)?.all) || null, holdsUp = r => allWait() || redWait() || live().find(c => unasked(c) && (!r?.cid || c.id === r.cid || TRUNK.includes(c.region) || (r.items || []).some(x => r.goal ? GOALS.touches(x.id, c.region) : W.worksOn(x.id, c.region)))) || null;
// An open question about something that can't wait (911 or the same day, WIDER.holds) holds every session in the app, whatever issue or goal it is for. It is one yes or no away, so every page that would start something names it and opens it.
const redWait = () => live().find(c => WIDER.holds(c)) || null, redSay = c => `One question about ${SPACES.yours(c)} comes first. It is about something that can’t wait.`, openRed = c => { toast('One question first. It is about something that can’t wait.'); return SPACES.step(c).go(); }, redLegs = c => ({ k: 'red', cid: c.id, say: redSay(c) });
const stopActive = () => rec.stop && !rec.stop.cleared;
// The one name of an issue, inside a sentence: "your left knee".
const called = c => low1(SPACES.short(c));
// "Left knee: a quick safety check". Every card that asks something says which issue it is about.
const headed = (m, t) => { const c = byId(m.cid); return c && !t.toLowerCase().includes(called(c)) ? `${SPACES.short(c)}: ${t}` : cap(t); }, forOther = m => { const o = m.for && byId(m.for); return o ? h('p', {}, `This comes before the routine for ${SPACES.yours(o)}${TRUNK.includes(byId(m.cid)?.region) ? '.' : ', because its moves use this part too.'}`) : null; };
// "From your left knee, today": which issue a warning is about, or the chat it came up in.
const whence = (m, s = openStops(rec).find(x => x.why === m.why)) => { const k = s?.cid || s?.room || m.home, c = byId(k), n = daysSince(s?.at || day(new Date(m.w || Date.now()))); return c || k === 'gen' ? `From ${c ? SPACES.yours(c) : s?.src === 'record' ? 'your record' : 'the general chat'}, ${n < 1 ? 'today' : n === 1 ? 'yesterday' : nice(s?.at || day(new Date(m.w)))}` : ''; };
const blocked = () => stopActive() && LEVELS[rec.stop.level].rank >= 2;
// Age is asked once, in seven steps, and kept for the whole app. The rules for issues read three of them, so the answer is written there too, also when it was given for a goal.
const setAge = k => { MEM.setAge(rec, k); knowAge(); };
function knowAge() {
  const p = rec.prefs || {}; let k = MEM.AGES.find(a => a[0] === p.ageKey)?.[4]; if (k && rec.age && rec.age !== k && p.ageKey !== 'teen') { k = rec.age; delete p.ageKey; delete p.band; } // changed somewhere that only knows the three old steps: the newer word counts
  for (const c of rec.complaints) { const a = c.a?.age; if (k) (c.a ||= {}).age = k; else if (a && a !== 'skip') rec.age = a; } if (k) rec.age = k; else rec.age ||= { teen: 'u45', young: 'u45', mid: 'u45', fifty: 'mid', old: 'older' }[p.band]; if (!rec.age) delete rec.age; if (rec.age) for (const c of live()) if (!c.a?.age) (c.a ||= {}).age = rec.age;
}
// A short question with buttons stays at the bottom until it is answered.
const yourSpot = m => SPACES.yours(byId(m.cid)), CLEARED = () => [['ok', 'Yes, and I can do everything'], ['limits', 'Yes, and they gave me limits'], ['wait', 'Yes, and they said to wait'], ['no', 'Not yet']];
const YN = {
  bone: { h: m => boneHead(m) || `What did they find about the bone in ${yourSpot(m)}?`, p: m => boneP(m), o: m => { if (m.told) return BONETOLD; const f = byId(m.cid)?.bone === 'found'; return [['ok', f ? 'They say I can load it again' : 'The bone is fine'], ['limits', f ? 'I can load it, with limits' : 'Fine, but they gave me limits'], ['found', f ? 'It still needs time' : 'A stress fracture'], ['wait', 'Not sure yet, or waiting for results']]; } },
  nerve: { h: m => `Has someone tested your strength and feeling for ${yourSpot(m)}?`, p: 'A physiotherapist or doctor does this by hand, in one visit.', o: CLEARED },
  lock: { h: m => `Has someone looked at the catching in ${yourSpot(m)}?`, o: CLEARED },
  seen: { h: m => `Has someone looked at ${yourSpot(m)}?`, o: CLEARED },
  brk: { h: m => boneHead(m), p: m => boneP(m), o: () => BONETOLD },
  hold: { h: 'What do they say now?', p: () => holdSay() || rec.limits?.text && !rec.hold && `Your limits so far: ${rec.limits.text}`, o: () => [['ok', 'I can do everything again'], ['limits', rec.hold ? 'I can start, with limits' : 'I still have limits'], ['wait', rec.hold ? 'I still have to wait' : 'I have to wait with exercise']] },
  gone: { h: m => `Is the trouble with ${yourSpot(m)} gone?`, p: 'I ask because my safety rules for this spot stop when it is gone.', o: () => [['yes', 'Yes, it is gone'], ['no', 'No, it is still there']] },
  limok: { h: m => m.on?.length ? 'Did I get your limits right?' : 'What is off limits for you?', o: () => [['save', 'These are my limits'], ['other', 'It is something that is not on this list']] },
  told: { h: 'What did they tell you?', p: 'I want to get this right before I change your plan.', o: () => [['limits', 'To stay within limits'], ['wait', 'To wait with exercise'], ['none', 'Neither of those']] },
  look: { h: 'Which one did they check?', o: m => [...(m.ids || []).map(byId).filter(Boolean).map(c => [c.id, cap(called(c))]), ['none', 'None of these']] },
  over: { h: m => m.asked ? 'Who said so, and is all of it lifted?' : m.of === 'hold' ? 'The time to wait is up. Can you start again?' : 'The time for your limits is up. Are they over?', p: m => `${rec[m.of]?.text ? `You told me: “${rec[m.of].text}”. ` : ''}Given ${nice(rec[m.of]?.at || day())}. If you are not sure, ${m.of === 'hold' ? 'wait until you have asked' : 'they still count'}.`, o: m => m.asked ? [['ok', 'A doctor or physiotherapist, and all of it'], ['some', 'They lifted only some of it'], ['no', 'Nobody yet']] : m.of === 'hold' ? [['ok', 'Yes, I can do everything again'], ['limits', 'Yes, but with limits'], ['no', 'No, I still have to wait']] : [['ok', 'Yes, they are over'], ['some', 'Some of them are over'], ['no', 'No, they still count']] },
  limits: { h: 'What are your limits?', p: 'For example: no running for two weeks, nothing over 20 pounds (10 kg). I show it on your routine.', form: 1, o: () => [['skip', 'Skip']] },
  yes: { h: m => HEALTH.is(m.of) ? HEALTH.head(rec, m.of) : m.of === 'baby' ? 'Has your midwife, doctor or physiotherapist said these exercises are fine for you?' : 'Has your surgeon or physiotherapist said you can start exercising?', p: m => HEALTH.is(m.of) ? HEALTH.body(rec, m.of) : 'Show them your routine or your record. They know you, I do not.', o: m => HEALTH.is(m.of) ? HEALTH.options(rec, m.of) : [['ok', 'Yes, they said it is fine'], ['limits', 'Yes, but with limits'], ['wait', 'Not yet'], ['no', 'That is not about me, or no longer true']] },
  sign: { h: m => `Is this happening to ${m.they ? 'them' : 'you'}, now or lately?`, p: m => `${signSay(m)}. I ask because you wrote: “${str(m.said, 160)}”`, o: () => [['yes', 'Yes'], ['no', 'No'], ['list', 'Something else is wrong']] },
  whose: { h: m => whoseHead(m), p: m => `You wrote: “${str(m.text, 160)}”${whoseOf(m).filter(c => c.status === 'gone').map(c => ` You marked ${SPACES.yours(c)} as gone on ${nice(c.goneAt || day())}.`).join('')}`, o: m => whoseSays(m) },
  keep: { h: m => `Do you want to keep your ${m.spot} as an issue of its own?`, p: m => `You wrote: “${str(m.text, 160)}” I only kept the warning so far. As an issue it gets its own chat, its own questions and its own routine.`, o: () => [['yes', 'Yes, keep it'], ['no', 'No, it is over']] },
  after: { h: 'Did that start after the treatment?', p: 'I ask because something new after hands-on treatment can need checking right away.', o: () => [['yes', 'Yes, it started after'], ['no', 'No, I had it before'], ['gone', 'It did, and it is gone now']] },
};
const ynHead = m => typeof YN[m.ask].h === 'function' ? YN[m.ask].h(m) : YN[m.ask].h;
// Which check a spot is still waiting for, bones first.
const waitsFor = c => W.boneOpen(c, rec) ? 'bone' : c.status === 'gone' || !c.judged ? null : W.nerveOpen(c, rec) ? 'nerve' : W.lockOpen(c, rec) ? 'lock' : null;
const whyTo = c => { if (c.judged) inRoom(c.id, () => pushMsg(whyCard(c))); }, askCheck = c => waitsFor(c) === 'bone' ? askBone(c) : askYn(waitsFor(c) || 'seen', c);
function boneFine(m, c) {
  const first = c.bone === 'found', had = first || !!c.hadBone; c.bone = first ? 'healed' : 'ok'; if (had) c.hadBone = 1; c.boneAt = day(); delete c.basePain; if (had) for (const k of ['lvl', 'lvlAt', 'lvlPain', 'lvlNow', 'lvlBase']) delete c[k]; if (had) delete rec.routines[c.id]; again();
  if (m.gone) { c.status = 'gone'; c.goneAt = day(); pushMsg({ who: 'app', text: had ? 'Good news. I marked it as gone. For the next six weeks I still keep that leg to easy steps.' : 'Good. I marked it as gone.' }); return; }
  if (c.status !== 'gone' && had) { c.newBase = 1; c.recheck = ['pain']; }
  pushMsg({ who: 'app', text: had ? `Good news about ${SPACES.yours(c)}. I start at the gentlest step, and we build from there.` : `Good, so the bone in ${SPACES.yours(c)} is fine. This is how it looks now.` }); whyTo(c);
}
// They told me about a break: the first thing to know is whether a doctor allows loading it again.
const BONETOLD = [['ok', 'Yes, I can do everything again'], ['limits', 'Yes, but with limits'], ['found', 'No, it still has to heal'], ['wait', 'Nobody has told me yet'], ['old', 'It healed long ago, or nothing is broken']];
const boneHead = m => m.told ? `Has a doctor said you can put load on your ${m.spot} again?` : '', boneP = m => m.told && `I ask because you wrote: “${str(m.said, 160)}” Until you answer, I leave out everything that uses it.`;
const askBreak = (o, b, key) => askYn(key ? 'brk' : 'bone', o, { told: 1, spot: breakName(b), said: b.said, ...(key ? { of: key, k: key } : {}) });
const answerYn = (m, v, label) => settle(m, () => answerYn1(m, v, label));
function answerYn1(m, v, label) {
  m.q = ynHead(m); m.done = label; const c = byId(m.cid) || null, k = m.ask;
  if (['del', 'delwhich'].includes(k)) { answerDel(m, v); save(); paint(); return; } if (DEEDS.includes(k)) { answerDeed(m, v, label); advance(); return; }
  if (k === 'bone' && c && m.told && v === 'old' || k === 'brk') breakIs(m, v, c); else if (k === 'bone' && c) {
    if (v === 'ok' || v === 'limits') { boneFine(m, c); if (v === 'limits') { setLimits(''); askYn('limits', null); } }
    else if (v === 'found') { if (!m.told) { delete c.boneOf; delete c.boneIs; } c.bone = 'found'; c.hadBone = 1; c.boneAt = day(); if (c.status === 'gone') c.status = 'active'; again(); pushMsg({ who: 'app', text: `Thanks for telling me. The bone in ${SPACES.yours(c)} needs to heal first, so I follow whatever plan they gave you.` }); whyTo(c); }
    else { if (!whyUp(c)) whyTo(c); pushMsg({ who: 'app', text: `Okay. I keep holding off for ${SPACES.yours(c)}. When you know, tap “Someone has checked this” on the card, or “See what has to happen first” on your routine.` }); }
  }
  if (['nerve', 'lock', 'seen'].includes(k) && c) {
    if (v === 'ok' || v === 'limits') { markSeen(k, c); again(); pushMsg({ who: 'app', text: `Good, so ${SPACES.yours(c)} ${SPACES.plural(c) ? 'have' : 'has'} been looked at. This is how it looks now.` }); whyTo(c); if (v === 'limits') { setLimits(''); askYn('limits', null); } }
    else if (v === 'wait') setHold(k, c.id);
    else { pushMsg({ who: 'app', text: k === 'nerve' ? 'Then that comes first. Go today if your strength or grip is getting worse, or if the numbness is spreading.' : 'Then that comes first. A physiotherapist can do it in one visit.' }); if (m.from && rec.routine && !rec.hold) { const mine = byId(rec.routine.cid) || null; if (mine) mine.offered = null; if (!regionWaiting() && !(mine && !mine.judged)) { pushMsg({ who: 'app', text: 'Until then, here is an easier one that leaves it alone.' }); offer(mine); } } }
  }
  if (k === 'hold' && v !== 'wait' && !rec.hold) { delete rec.limits; if (v === 'limits') { setLimits(''); askYn('limits', null); } else { again(); pushMsg({ who: 'app', text: LIFTED }); } }
  else if (k === 'hold' && v !== 'wait') { const on = holdsOf(), kept = v === 'ok' && rec.limits; delete rec.hold; for (const x of on) { const o = byId(x.cid); if (o && ['nerve', 'lock', 'seen'].includes(x.k)) markSeen(x.k, o, x.signs); }
    if (v === 'limits') setLimits(''); again(); if (kept) pushMsg({ who: 'app', text: 'Your limits still count. If they lifted those too, tap “They lifted them” on your routine or in your record.' }); const about = s => on.some(x => sameStop(s, x)), top = stopActive() && about(rec.stop); if (stopActive() && rec.stop.also) { rec.stop.also.filter(about).forEach(closeStop); rec.stop.also = rec.stop.also.filter(s => !about(s)); } // only the warning they were told to wait for
    if (top) { clearStop(v, ''); return; }
    if (v === 'limits') askYn('limits', null); else if (blocked()) { pushMsg({ who: 'app', text: 'Good, so that order to wait is over. The warning below is about something else, and it still has to be checked.' }); lastStop(); } else pushMsg({ who: 'app', text: 'Good. I checked your plan again with that in mind.' }); }
  if (k === 'hold' && v === 'wait') { if (rec.hold) pushMsg({ who: 'app', text: 'Okay. Everything stays on hold.' }); else setHold('told', null); }
  if (k === 'told') { if (v === 'limits') { setLimits(m.text); m.text ? askLimok() : askYn('limits', null); } else if (v === 'wait') setHold('told', null, 0, W.limitEnd(m.text || '')); else { HEALTH.ordered(rec); save(); paint(); ask({ open: m.open }); return; } }
  if (k === 'look') { const o = byId(v); if (o) there(o, () => askCheck(o)); else { save(); paint(); ask({ open: m.open }); return; } }
  if (k === 'limits' && v === 'save' && BRIDGE.theirs(label)) { askYn('limits', null); alarmIn(label); return; } // a sign of somebody else is no limit of theirs
  if (k === 'limits') { if (v === 'save') setLimits(label); else if (!rec.limits) setLimits(''); askLimok(); if (v === 'save' && alarmIn(label)) return; }
  if (k === 'limok') limitsDone(m, v === 'other');
  if (k === 'over') {
    const x = rec[m.of]; if (x && v === 'no' && m.asked) pushMsg({ who: 'app', text: 'Then your limits still count. Tell me when someone who knows you has lifted them.' }); else if (x && v === 'no') { const d = new Date(); d.setDate(d.getDate() + 7); x.end = day(d); pushMsg({ who: 'app', text: `Okay. ${m.of === 'hold' ? 'Everything stays on hold' : 'They still count'}. I ask again in a week.` }); }
    else if (x && m.of === 'hold') { const rest = holdsOf().filter(y => y.k !== 'told'); if (!rest.length) return answerYn1({ ...m, ask: 'hold' }, v, label); // another order to wait stands until someone answers for that one
      rec.hold = { at: x.at, k: rest.at(-1).k, cid: rest.at(-1).cid, on: rest }; if (v === 'limits') { setLimits(''); askYn('limits', null); } again(); pushMsg({ who: 'app', text: `Good, that wait is over. Another one still holds your routines back. ${holdSay()}` }); }
    else if (x && v === 'some') { delete x.end; askLimok(); } else if (x) liftLimits();
  }
  if (k === 'whose') fileIt(m, v);
  if (k === 'keep' && v === 'yes') fileIt(m, 'new');
  if (k === 'gone' && c && v === 'yes' && c.status !== 'gone') { if (setGone(c)) pushMsg({ who: 'app', text: 'Good. I marked it as gone. Tell me if it comes back.' }); }
  if (k === 'sign') { const s = RD.SIGNS.find(s => s.k === m.sk); m.q = `${signSay(m)}. Is this happening to ${m.they ? 'them' : 'you'}, now or lately?`; if (v === 'yes' && s) { raise(s.level, s.why, { said: m.src, lid: m.lid, ...(m.they ? { who: 'other' } : {}) }); save(); paint(); return; } if (v === 'list') { pushWorry(); save(); paint(); return; } pushMsg({ who: 'app', text: 'Good, then we go on.' }); }
  if (k === 'yes' && HEALTH.is(m.of)) healthYes(m.of, v);
  else if (k === 'yes') { if (v === 'wait') pushMsg({ who: 'app', text: 'Okay. Your record, the book and your questions still work. The routine waits.' }); else { (rec.yes ||= {})[m.of] = { at: day(), v, w: Date.now() }; if (v === 'no') { if (rec.risks?.[m.of]) rec.risks[m.of] = { off: 1, w: Date.now() }; for (const n of MEM.risksOf(rec)[m.of] || []) MEM.factIs(rec, n.id, 'ended'); } again(); if (v === 'limits') { setLimits(''); askYn('limits', null); } else pushMsg({ who: 'app', text: v === 'no' ? 'Thanks. I took it out of what your plan is based on.' : 'Good. I noted that they said yes.' }); } }
  if (k === 'after') { if (v === 'no') { save(); paint(); ask({ open: m.open }); return; } raise(v === 'gone' ? 'today' : window.KNOW.treated.high(m.text) ? 'emergency' : 'today', v === 'gone' ? 'Something new came on after hands-on treatment and went away again. Tell a doctor about it before you do more for this spot.' : 'Something new came on after hands-on treatment. That has to be checked.', { said: m.text }); noteTreated(m.text); if (v === 'gone') for (const t of rec.tries) if (t.id === rec.stop.tid) t.now = 'gone'; save(); paint(); return; }
  advance();
}
const askedHealth = () => { const i = chat.findLastIndex(m => ['yn', 'worry'].includes(m.who) && !m.done); if (i >= 0 && i < chat.length - 1 && !blocked()) chat.push(...chat.splice(i, 1)); const m = chat.at(-1); return ['health', 'presschk', 'yn', 'worry'].includes(m?.who) && !m.done; };
// A question about something that may be serious is open in the chat: the routine waits for the answer.
const cardWaits = () => allMsgs().some(m => !m.done && (m.who === 'worry' || m.who === 'yn' && ['after', 'told', 'limits', 'limok', 'sign'].includes(m.ask)));
const openYn = () => chat.findLast(m => m.who === 'yn' && !m.done);
// A short typed answer counts the same as the button.
function readYn(m, text) { const t = window.KNOW.mend(text).toLowerCase().replace(/[‘’`]/g, "'").replace(/[^a-z' ]+/g, ' ').replace(/\s+/g, ' ').trim(); const o = YN[m.ask].o(m), by = v => o.find(x => x[0] === v), n = t.split(' ').length, no = /^(no|nope|nah|not yet)\b/.test(t), yes = /^(yes|yeah|yep|yup|yea)\b/.test(t);
  if (m.ask === 'after') { if (n > 25 || /\b(not sure|unsure|don'?t (know|remember|think)|maybe|might|idk|possibly|hard to say|can'?t (tell|remember|say)|i think|i guess)\b/.test(t)) return null;
    const r = t.replace(/^(no|nope|nah|yes|yeah|yep|yup|yea)\b ?/, '').replace(/^(it|this|that|they)( i|')?s (been |already )?/, 'its ').trim(), nots = /\b(never|not|no|none|nothing|wasnt|didnt|hadnt|isnt|dont|havent|hasnt)\b|n't\b/.test(r), WHEN = '( (that|then|it|this|the (massage|treatment|appointment|session|adjustment|visit)))?';
    const odd = /\b(day|night|week|just) before\b|\bbefore (bed|i|we|he|she|they|you|lunch|dinner|breakfast|work|sleep|yesterday)\b|\bsince (i was|childhood|birth|forever|years)\b/.test(r), back = /\b(again|back|still|returned|on and off|comes and goes)\b/.test(r), partly = /\b(almost|mostly|nearly|partly|half|bit|but|better|less|easing)\b/.test(r);
    if (/\b(gone|went away|stopped|cleared up|passed|wore off)\b/.test(r)) return !nots && !back && !partly && n <= 8 ? by('gone') : null;
    if (new RegExp(`^(never|not|no|none|nothing|i never|i didn'?t|i didnt|it wasn'?t|wasnt|wasn't|hadn'?t|didn'?t)\\b.*\\bbefore${WHEN}$`).test(r) && !odd) return by('yes'); // "never had it before" means it is new
    if (nots || partly || odd) return null; const yes1 = yes && n <= 6, OLD = '(before|already|always|for (a few |many |some )?(years|months|ages|weeks|a long time|a while)|years ago|long before)';
    if (!yes && (new RegExp(`^((i|it|this|that|its|i'?ve|ive) )*(always |already )?(had|have|has|was|were|been|started|came|there)( (it|this|that|them|there|on|like (this|that)|had|numb|tingly|been))* (way |long |well )?${OLD}${WHEN}$`).test(r) || new RegExp(`^(its )?(way |long |well )?(before${WHEN}|always( (been )?(there|like that))?)$`).test(r) || /^(i )?(always|already) (had|have) (it|this|that)$/.test(r))) return by('no');
    if (/\b(before|already|always)\b/.test(r) && !/^i already (said|told you)\b/.test(r)) return null; if (/\b(after|afterwards?|since|during|right away|straight away|that (day|night|evening)|(next|same) (day|morning))\b/.test(r) || yes1 || /\bit did$/.test(t)) return by('yes'); if (/^(i )?had it$/.test(r)) return by('no'); return no && !r ? by('no') : null; }
  if (n > 6) return null; if (DEEDS.includes(m.ask)) return m.ask === 'felt' ? /^(fine|good|great|ok|okay|easy|it was fine)$/.test(t) ? by('fine') : /\btoo much\b/.test(t) ? by('bad') : null : ['only', 'hard', 'which', 'easy', 'delwhich'].includes(m.ask) ? null : no && n <= 3 ? by('no') : yes && n <= 4 ? by(m.ask === 'did' ? 'all' : 'yes') : null;
  if (m.ask === 'whose') { const l = whoseOf(m), s = t.match(/\b(left|right)\b/)?.[1], f = l.filter(c => s ? c.side === s : new RegExp(`\\b${sideless(c)}\\b`).test(t)); return /\b(new|neither|none|another|different|something else)\b/.test(t) ? by('new') : f.length === 1 ? by(f[0].id) : l.length === 1 ? no ? by('new') : yes ? by(l[0].id) : null : null; }
  if (m.ask === 'sign') return no ? by('no') : yes ? by('yes') : null; if (m.ask === 'yes' && HEALTH.is(m.of)) return by(HEALTH.typed(rec, m.of, t, yes && n <= 4, no)); if (m.ask === 'yes') return no || /\bnot yet\b/.test(t) ? by('wait') : yes && n <= 4 ? by('ok') : null;
  if (['bone', 'brk'].includes(m.ask)) return /^(yes )?(it's |its |it is |i have )?(a |an )?(stress )?(fracture|broken|cracked)$/.test(t) ? by('found') : no || /\b(waiting|not sure|don't know|dont know)\b/.test(t) ? by('wait') : null;
  if (m.ask === 'limok') return /^(yes|yeah|yep|yup|correct|right|thats right|that's right|yes thats right|yes that's right|ok|okay)$/.test(t) ? by('save') : null; if (m.ask === 'gone') return no ? by('no') : yes && n <= 4 ? by('yes') : null;
  return no && /^(no|nope|nah|not yet)( (not|i|we|they|he|she|it|its|yet|haven'?t|didn'?t|hasn'?t|nobody|no one|has|have|did|been|sorry|thanks|really|actually|seen|anyone|looked|checked|tested))*$/.test(t) ? by('no') : null; }
const askedTry = () => { const m = chat.at(-1); return m?.who === 'try' && !m.done ? m : null; };
const askedNow = () => { const m = chat.at(-1); return m?.who === 'q' && !m.done ? m : null; };

// Words from the record page were not said in any chat. They belong to the issue whose part and side they name, and otherwise to nobody's issue: "from your record".
const recSaid = new Set();
function fromRecord(extra) {
  if (!recSaid.has(extra.said)) return {}; const r = areaIn(extra.said), s = saidIn(extra.said), l = r ? live().filter(c => c.region === r && (!s || !['left', 'right'].includes(c.side) || c.side === s)) : [], c = l.length === 1 ? l[0] : null;
  return c ? { cid: c.id, room: c.id, src: 'record' } : { room: 'gen', src: 'record' };
}
function dropStop(s) {
  closeStop(s); for (const l of Object.values(chats)) for (let i = l.length; i--;) if (l[i].who === 'stop' && l[i].why === s.why && l[i].level === s.level) l.splice(i, 1);
  const l = openStops(rec).filter(x => x !== s).sort((x, y) => LEVELS[x.level].rank - LEVELS[y.level].rank), top = l.pop(); if (top) rec.stop = { ...top, also: l }; else delete rec.stop;
}
function raise(level, why, extra = {}) {
  if (extra.who === 'other') return forThem(level, why, extra); const home = homeOf(extra); extra = { ...extra, ...fromRecord(extra) }; delete extra.who; delete extra.lid;
  const next = { at: day(), t: Date.now(), level, why, room: home, ...extra, ...(/stress (injury|fracture)/.test(why) ? { bone: boneMaybe(extra.said || '', extra.cid) } : {}) }, rank = s => LEVELS[s.level].rank;
  // The closest matches can only make their own warning louder. The louder one takes the place of the quieter one, so there is one alert with one time limit. Where 911 is said already, it adds nothing.
  if (extra.by) { const l = openStops(rec), own = l.find(s => s.by === extra.by && s.cid === extra.cid); if (own && rank(own) >= rank(next) || l.some(s => s.level === 'emergency' && (s.cid || s.room) === extra.cid)) return; if (own) dropStop(own); }
  if (stopActive()) {
    const { also = [], ...old } = rec.stop, lower = rank(old) > rank(next);
    const wait = [...also, lower ? next : old].filter(s => s.why !== (lower ? old : next).why).sort((x, y) => rank(x) - rank(y));
    if (lower) { rec.stop.also = wait; pushMsg({ who: 'app', text: `Noted as well: ${why} First, the warning above. I will come back to this one after it.` }); ringNow(home); return; } // a warning can go up, never down
    next.also = wait;
  }
  if (level === 'eating' && (!rec.risks?.eat || rec.risks.eat.off)) (rec.risks ||= {}).eat = { t: 'Trouble with eating', at: day(), w: Date.now() }; // stays known when the warning is closed, see eatsSaid in why.js
  rec.stop = next; pushMsg({ who: 'stop', level, why, home: next.room });
  if (rank(next) >= 2) $('#play .x')?.click(); ringNow(home);
}
// The issue a warning is about: the one it names, or the chat where the words were written. Not the page that happens to be open when a slow answer comes in.
const homeOf = x => byId(x.cid) ? x.cid : x.lid && Object.keys(chats).find(k => isRoom(k) && chats[k].some(m => m.lid === x.lid)) || room;
// A warning has to be seen at once, whatever is on the screen, the chat included. So the page is always drawn again. The chat goes to the card, and its role makes a screen reader say it.
let ringing = 0; const ringNow = home => { const away = screen !== 'coach'; if (away || document.querySelector('.page, .over')) go('coach'); clearTimeout(ringing); ringing = setTimeout(() => { if (away && !hush && home !== room && isRoom(home) && screen === 'coach' && !busy) enter(home); warnAt = null; paint(); }, 0); };
// ---------- a danger sign of somebody else ----------
// An emergency counts whoever it happens to. The card speaks about that person. It never goes into this record as their own sign and never holds their plan.
const signSay = m => { const s = RD.SIGNS.find(s => s.k === m.sk); return (m.they ? s?.them : s?.ask) || ''; };
const THEM = { emergency: ['If this is happening to them now, call 911', 'Stay with them, and do what the person on the phone tells you.', '911'], crisis: ['Stay with them, and call or text 988', '988 is free, day and night, anywhere in Canada. It is also there for people who worry about somebody else. If they have taken something or are in danger right now, call 911.', '988'],
  today: ['They need to be looked at today', 'Urgent care or a walk-in clinic can do that. If those are closed, or you are not sure, a nurse at 811 can tell you where to go, day and night. If it gets worse, call 911.', '811'], eating: ['They may need help with eating', 'A doctor is a good first person to ask, and a nurse at 811 can tell you where to get help. If they faint or have chest pain, call 911.', '811'], book: ['That is worth a doctor’s look', 'They should see one in the next week or so.', ''] };
function forThem(level, why, x) {
  const old = chat.findLast(m => m.who === 'help' && !m.done && m.at === day()), rank = LEVELS[level].rank; if (old) { if (old.why === why || LEVELS[old.level].rank >= rank) { if (old !== chat.at(-1) && old.said !== x.said) chat.push(...chat.splice(chat.indexOf(old), 1)); return ringNow(room); } chat.splice(chat.indexOf(old), 1); }
  pushMsg({ who: 'help', level, why, said: str(x.said, 300), at: day(), kind: `told them who to call for somebody else: ${why}` }); if (rank >= 2) $('#play .x')?.click(); ringNow(room);
}
const helpOpen = m => m.who === 'help' && !m.done && m.at === day();
function drawHelp(m) {
  const [t, what, call] = THEM[m.level] || THEM.emergency; if (!helpOpen(m)) return [h('div', { class: 'qa' }, h('span', {}, `About somebody else: ${low1(t)}`), h('b', {}, m.done || 'Shown before'))];
  const end = (v, fn) => { m.done = v; fn?.(); save(); paint(); };
  return [h('div', { class: 'stop', role: 'alert' }, h('h2', {}, t), h('p', {}, m.level === 'crisis' ? 'Thank you for saying it. Ask them straight out if they think about ending their life. Asking does not put the idea in their head.' : m.why), h('p', {}, what), call && h('a', { class: 'call', href: 'tel:' + call }, 'Call ' + call), h('p', { class: 'small' }, 'This is about somebody else, so it is not in your record and your own plan stays as it is.'), h('button', { class: 'go alt', onclick: () => end('They are getting help') }, 'They are getting help'), h('button', { class: 'link apart', onclick: () => end('It is about me', () => raise(m.level, m.why, { said: m.said })) }, 'It is about me'))];
}
// What they had done goes in the record as something that made it worse, above the warning. A treatment that helped once and hurt this time is two lines, not one.
function noteTreated(text) {
  const K = window.KNOW, t0 = K.mend(text), m = { who: 'sys', saved: [], text: 'I noted what you tried.' }, WHO = /\b(chiro\w*|massage\w*|masseu\w*|physio\w*|osteo\w*|dry needl\w*|acupunct\w*|cupping|deep tissue|adjust\w*|crack\w*|manipulat\w*)\b/i, who = t0.match(WHO)?.[0].toLowerCase() || 'hands-on treatment', got = W.hearTries(text), spine = /^(chiro|adjust|crack|manipulat|osteo)/.test(who), r0 = areaIn(text);
  const side0 = saidIn(text, r0); for (const g of got.filter(g => g.way !== 'hands')) { const c = r0 && whose(r0, side0, text, { tried: 1 }).c; tryLog(m, addTry({ ...g, cid: c?.id, region: r0 || null })); }
  // an arm that goes numb after an adjustment is about the neck, not about the arm
  const area = /\bneck\b/i.test(text) || spine && (!r0 || r0 === 'arm') ? 'neck' : r0, c = area && whose(area, side0, text, { tried: 1 }).c || null, g = got.find(g => g.way === 'hands') || {};
  const t = addTry({ way: 'hands', what: g.what || (/^(adjust|crack|manipulat)/.test(who) ? 'adjustment' : who), kind: g.kind || (/^(chiro|adjust|crack|manipulat)/.test(who) ? 'chiro' : /^(massage|masseu|deep)/.test(who) ? 'massage' : undefined), cid: c?.id, region: area || null, result: 'worse', how: 'new', now: 'yes' }, false); delete t.was;
  Object.assign(t, { result: 'worse', how: 'new', now: 'yes', told: 'yes', ask: false, due: 1, guess: 1 }); delete t.checked; rec.stop.tid ??= t.id; m.saved.push({ label: `Noted, you tried: ${W.tryLine(t)}`, t: 'y', id: t.id, prev: null }); pushMsg(m); lastStop();
}
const NUMBWHY = /nerve|numb|feeling|spinal cord|clumsy|after a (crash|fall)/i;
const rankOf = d => LEVELS[d.level].rank;
// A warning that names a faster number in its text ("Don't wait with thoughts of ending your life: call or text 988 now") has that number to tap as well.
const otherCalls = (why, own) => ['911', '988'].filter(n => n !== own && RegExp(`\\b(call|text) (or text )?${n}\\b`, 'i').test(why)).sort((a, b) => why.indexOf(a) - why.indexOf(b)).map(n => h('a', { class: n === '988' ? 'call' : 'link', href: 'tel:' + n }, 'Call ' + n));
// Danger signs in anything they write. "ot" is the treatment they are being asked about, if any.
function hitsIn(text, ot) {
  const KT = window.KNOW.treated; let hits = DANGER.filter(d => d.re.test(text) && !window.KNOW.longPast(text, d)); const tr = hits.find(d => d.tag === 'treated'), top = tr && Math.max(...hits.map(rankOf));
  // One sign said once is one warning: numbness after a treatment does not also need the plain numbness line. Anything else in the same message stays.
  if (tr) hits = hits.filter(d => d === tr || rankOf(d) >= top || !NUMBWHY.test(d.why)).map(d => d === tr && rankOf(d) < top && hits.some(x => rankOf(x) === top && NUMBWHY.test(x.why)) ? { ...d, level: hits.find(x => rankOf(x) === top).level } : d);
  // They are answering a question about a treatment, so what it brought on may come without naming the treatment again.
  if (!tr && ot) { const g = KT.signs(text); if (g === 'emergency' || g === 'today') { const d = DANGER.find(d => d.tag === 'treated' && d.level === g); hits.push({ ...d, why: ['hands', 'press'].includes(ot.way) ? d.why : d.why.replace(/after (neck or )?hands-on treatment/, 'after what you tried'), tid: ot.id }); } }
  return hits;
}
// What is left of a message when the words that raised a warning are taken out.
const restOf = (text, hits) => text.split(/(?<=[.!?;,])\s+|\n+|\s+(?=(?:and|but|also|plus|then|now)\b)/).filter(x => !hits.some(d => d.re.test(x))).join(' ').replace(/^(and|but|also|plus|then|now)\b/, '').trim();
// The most serious level, and both cards when it is two different kinds of help.
function ringAll(hits, text, ot) {
  const them = hits.filter(d => window.KNOW.whose(text, d) === 'other').sort((x, y) => rankOf(y) - rankOf(x) || (y.kind || 0) - (x.kind || 0)); if (them.length) { raise(them[0].level, them[0].why, { said: text, who: 'other' }); hits = hits.filter(d => !them.includes(d)); if (!hits.length) return; }
  const one = [], same = w => /blood clot/.test(w) ? 'clot' : /\bknee\b/i.test(w) ? 'knee' : w; for (const d of hits.sort((x, y) => rankOf(y) - rankOf(x) || (y.kind || 0) - (x.kind || 0))) if (!one.some(x => x.level === d.level && (rankOf(d) === 3 || same(x.why) === same(d.why)))) one.push(d);
  for (const d of one) raise(d.level, d.why, { said: text }); const th = hits.find(d => d.tag === 'treated');
  if (th?.tid) { const t = ot; Object.assign(t, { result: 'worse', how: 'new', now: 'yes', told: 'yes', ask: false, due: 1 }); delete t.checked; rec.stop.tid ??= t.id; pushMsg({ who: 'sys', saved: [{ label: `Noted, you tried: ${W.tryLine(t)}`, t: 'y', id: t.id, prev: null }], text: 'I noted what you tried.' }); lastStop(); } else if (th) noteTreated(text);
}
const afterCard = (text, open) => { const y = openYn(); if (y?.ask === 'after') { y.text += '. ' + text; return; } pushMsg({ who: 'yn', ask: 'after', k: 'after', text, open, kind: 'asked whether it started after the treatment' }); };
// Words like "cant run" and "no weight" belong in a limit. What is left may still be a sign.
const GYM = /\b(do not|don'?t) (want|need) to see (it|this|that|them|these|the|my)\b|\bkilling (it|this|these|every)\b(?! (all|and))|\bbreath\w* (deeper|better|well|deeply)\b(?= (when|while|for|during|and) i? ?(sing|run|swim|play|train|speak|sleep)\w*)|\b(almost|nearly) (fainted|died|passed out|choked) when (i|he|she|they) (saw|heard|read|got|opened)\b|\b(weak|brittle|thin|soft|fragile) bones?\b|\bbone (scan\w*|density|health|test\w*|strength)\b|\bchest (day|press\w*|fl(y|ies|yes)|workout|exercis\w*|muscles?|height|level|machine|supported|and (tri\w*|shoulders?|back)|routine|session|training)\b|\bdead ?(hangs?|hanging|bugs?|lift\w*|stop)\b|\bdrop ?sets?\b|\b(medicine|stability|swiss|exercise|lacrosse|tennis|massage|spiky|foam|golf|yoga|gym|peanut) ?balls?\b|\bballs? (under|on|against|for|to roll|or)\b|\bcold (plunge|shower|packs?|bath|water|weather|brew|days?)\b|\bhot (yoga|tub|bath|shower|water|packs?|stones?|weather|day)\b|\bhit(ting)? (the gym|legs?|chest|back|shoulders|arms|a (pr|pb|plateau|wall|new)|my (pr|pb|goal|macros|protein)|depth|parallel)\b|\bpop\w* (into|by|round)\b|\b(can'?t|cannot|wont|won'?t) (wait|decide|find|remember where|afford|be bothered|complain|get to the gym|make it to)\b|\bheart rate\b|\bhold(ing)? my breath (when|while|during|as) i (lift|squat|press)\w*|\bbreathing (exercise|drill|technique|work)\w*|\b(red|blue|black|white|gr[ae]y) (band|mat|shoes?|light)\b|\bsee (you|ya|how|if|what|whether|(the|a|my) (physio|doctor|gp|pt|difference|results?|video|plan))\b|\bred (meat|wine|bull)\b|\bleav(e|ing) (\w+ ){1,2}alone\b|\ba (bad |slight |little |head |common )?cold\b(?! (leg|foot|feet|hand|arm|sweat))|\bblood (pressure|test\w*|work|type|flow)\b|\bsick (pump|workout|gains|day|of)\b|\bcrack(ed|ing)? on\b|\bdropp?(ed|ing)? (off the|the kids|by the)\b|\bf(a|e)ll (asleep|behind|off the wagon)\b|\b(belly|stomach|tummy) fat\b|\bbump(ed)? (up|the weight|it up|into)\b|\bbent (over|knee|arm|leg) \w+|\bstop if i feel (dizzy|faint|pain|sick)\b|\bbones? (is|are|was|were|looks?|looked)( all| perfectly| totally)? (fine|ok(ay)?|good|normal|clear|intact|healed|healing( well| fine)?)\b|\bbroke (my |a )?(sweat|record|pr|pb|routine|diet|streak)\b|\b(while|until|till|so) (the|my) bone (heals|can heal|has healed|is healed)\b/gi;
// "My calves feel like they got kicked after leg day" is most likely sore muscle, but it is also how a torn Achilles is told. So it is asked.
const LIKEHIT = /\b(calf|calves|heels?|achilles|ankle)\b[^.;]{0,40}\blike\b[^.;]{0,30}\b(kicked|hit|shot|whacked|struck|snapped|popped)\b/i;
const signIn = text => LIKEHIT.test(text) || window.KNOW.said(SIGNWORD, (window.KNOW.breaks(text).length ? text.replace(/\b(broken?|breaks?|(stress |hairline )?fractur\w*|cracked|snapped|cast)\b/gi, ' ') : text).replace(GYM, ' ').replace(/\b(can'?t|cannot|won'?t let me|not allowed to|no|not|don'?t|avoid|nothing) (put (any )?weight on|lift\w*|run\w*|squat\w*|train\w*|exercis\w*|bend\w*|jump\w*|drive|work|do|go|use|heavy|weights?|play)\b/gi, ' '));
// For words typed outside the chat, like limits: they are stored, and then read for danger like everything else. True when a card or a warning now needs an answer.
// "No chest is paining": the no answers the card, the rest is news.
const NOBUT = /^(no|nope|nah|not yet|yes|yeah)\b[\s,.!]*(?=[^.]*\b(is|are|was|has|have|feels?|hurts?|its|it's|im|i'm|going|went|gone)\b)/i;
const LIFTED = 'Your limits are lifted, so I looked at your plan again. We go up one step at a time.';
// This is the one door for every sentence typed outside the chat: a fact, a change, an old injury, their words after a visit. It is read like the chat: danger first, then an order from a professional, then what makes a plan risky.
const LONGAGO = /\b(19|20)\d\d\b|\byears? ago\b|\bas a (kid|child|teen\w*|boy|girl)\b|\bwhen i was\b/i, RIGHTNOW = /\b(now|today|tonight|yesterday|this (morning|week|afternoon|evening)|suddenly|all of a sudden|again|still|just|since|getting|cant|can't|cannot)\b/i;
function alarmIn(text) {
  const K = window.KNOW, hits = hitsIn(text), told = K.toldLimit(text), clear = !told && (rec.hold || rec.limits) && K.clearTalk(text), end = () => { save(); paint(); return true; }; riskSaid(text);
  if (hits.length) ringAll(hits, text); else if (K.treated(text) === 'ask') { afterCard(text); return end(); }
  if (told || clear) { askYn(told ? 'told' : 'hold', null, told ? { text } : {}); hear(text).then(v => { if (!v && !hits.length && signIn(text)) { pushSign(); save(); paint(); } }); if (hits.length) lastStop(); return end(); }
  const left = hits.length ? Math.max(...hits.map(rankOf)) < 3 ? restOf(text, hits) : '' : text, sign = !!left && signIn(left) && !(LONGAGO.test(left) && !RIGHTNOW.test(left)); if (sign && RD && window.claude?.use) toast('Reading your words…');
  hear(text).then(v => { if (!v && sign && !(stopActive() && rankOf(rec.stop) === 3 && !hits.length)) { hits.length ? pushSign() : pushWorry(); if (screen !== 'coach') go('coach'); } save(); paint(); });
  if (hits.length) return end();
  if (rec.health == null || rec.nopress == null) save();
}
// It came back all at once: "I tore it again", "pulled my calf again".
const AGAIN = /\bre-?(tore|torn|injured|pulled|strained|aggravated|sprained)\b|\b(tore|torn|pulled|strained|tweaked|hurt|injured|sprained|twisted|popped|snapped|did)\b[^.!?]{0,40}\bagain\b/i, NONE = /^((no|nope|nah)[ ,]*)?(no|nope|nah|none|nothing|not any)( of (these|them|those|that|the above|it))?( like (that|this|those))?( at all)?( (is|are) (true|happening))?( thanks?( you)?)?\s*[.!]*$/i;
// One answer at a time. The one that is cut off keeps what it had, in its own chat.
function cutOff() { const z = busy; if (!z) return; era++; busy = null; z.ctl.abort(); inRoom(z.room, () => { if (z.full) newRooms(z.full && take(z.full, !z.typed, null) && chat.findLast(m => m.who === 'bot')); else if (z.text.trim()) pushMsg({ who: 'bot', text: z.text.trim() }); else if (outer != null && z.typed) pushMsg({ who: 'sys', text: 'I stopped here when you went on in another chat.', retry: true }); }); }
function send(text, tap) {
  text = text.trim(); if (!text) return; let before = '';
  if (busy) { if (busy.room === room) before = busy.typed || ''; cutOff(); } // a new message never waits behind an answer
  const K = window.KNOW, open = askedNow() || askedTry(), yn = openYn(), asks = chat.findLast(m => ['yn', 'worry'].includes(m.who) && !m.done), ot = open?.who === 'try' && (rec.tries || []).find(t => t.id === open.tid), hits = hitsIn(text, ot); const me0 = pushMsg({ who: 'me', text, ...(tap ? { tap: 1 } : {}) }); riskSaid(text, me0.lid); go('coach');
  const ear = hear(text, me0.lid); const doubt = !hits.some(d => d.tag === 'treated') && K.treated(text) === 'ask', sign = signIn(text) || !!before && signIn(before) || !!yn && NOBUT.test(text) && signIn(text.replace(NOBUT, '')), end = () => { save(); paint(); if (sign && !hits.length) ear.then(v => { if (!v && !blocked()) { pushSign(); save(); paint(); } }); };
  if (asks?.who === 'worry' && !hits.length && NONE.test(text)) { answerWorry(asks, []); return; }
  const clear = (rec.hold || rec.limits) && K.clearTalk(text), reads = !hits.length && !doubt && !clear && ['limits', 'limok'].includes(yn?.ask) ? W.readLimits(text, regionsNow()) : null;
  // While the limits question is open, words that read like limits are stored first and then read for danger, like everything else.
  if (reads && yn.ask === 'limits' && K.likeLimit(text, reads)) { answerYn(yn, 'save', text); return; }
  if (reads?.length && K.likeLimit(text, reads)) { setLimits(text); askLimok(); end(); return; }
  const pick = yn && yn.ask !== 'limits' && !hits.length && !sign && !clear && readYn(yn, text); if (pick) { answerYn(yn, pick[0], pick[1]); return; }
  dropDeeds();
  if (hits.length) {
    ringAll(hits, text, ot); if (Math.max(...hits.map(rankOf)) < 3) { const left = restOf(text, hits); if (left && signIn(left)) ear.then(v => { if (!v) { pushSign(); save(); paint(); } }); } if (doubt) { if (stopActive() && rankOf(rec.stop) === 3) rec.stop.after = text; else afterCard(text, open); }
    if (K.toldLimit(text)) { askYn('told', null, { text, open }); lastStop(); } save(); paint(); if (!doubt && !cardWaits() && Math.max(...hits.map(rankOf)) < 3) ask({ open, ear, warned: 1 }); return;
  }
  if (doubt) { if (stopActive() && rankOf(rec.stop) === 3) { rec.stop.after = text; lastStop(); } else afterCard(text, open); save(); paint(); return; }
  // "My physio tested it, all normal": they may be telling me a check was done, so I ask with the card instead of guessing. The card names the spot.
  const LOOKED = /\b(tested|checked|examined|scan\w*|x ?-?rays?|mri|cleared|looked at|all clear|got the results?)\b/i, WHOM = /\b(physio\w*|doctor|doc|dr|gp|hospital|er|clinic|specialist|surgeon|x ?-?rays?|mri|scan\w*|results?)\b/i;
  if (!yn && !(open?.who === 'try') && LOOKED.test(text) && WHOM.test(text) && !/\b(teeth|tooth|dent\w*|eyes?|ears?|blood (pressure|test|work)|vision|skin|heart|lungs?|bloods?)\b/i.test(text) && !/\b(should|need to|going to|gonna|have to|tomorrow|next week|book\w*|waiting|when|if)\b/i.test(text)) {
    const r = areaIn(text), side = saidIn(text, r), fit0 = rec.complaints.filter(c => waitsFor(c) && (!r || c.region === r) && (!side || !['left', 'right'].includes(c.side) || c.side === side)), fits = fit0.some(c => c.id === room) ? fit0.filter(c => c.id === room) : fit0, part = text.match(/\b(foot|ankle|shin|calf)\b/i)?.[1].toLowerCase(), sure = fits.length === 1 && !(part && fits[0].region === 'shin' && !W.spotOf(fits[0]).endsWith(part));
    if (fits.length) { sure ? there(fits[0], () => askCheck(fits[0])) : askYn('look', null, { ids: fits.map(c => c.id), text, open }); if (K.toldLimit(text) && !clear) { askYn('told', null, { text, open }); } end(); return; } }
  if (clear) { askYn('hold', null); end(); return; }
  // Limits, or an order to wait, change every plan. So those are asked back too, never just taken as chat.
  if (!(open?.who === 'try') && K.toldLimit(text)) { askYn('told', null, { text, open }); end(); return; }
  const dd = deedIn(text); if (dd?.whole && (!blocked() || ['del', 'undo'].includes(dd.k))) { deedCard(dd, text); end(); return; }
  // Both sides of a test in one short line: the card that saves them needs no AI. With more in the message the coach reads it as well, and the card comes with its answer.
  const two = !sign && !before && !yn && bothIn(text); if (two && !two.more && (!open || two.cap && two.caps.length || two.u && two.u !== 'times')) { GOALS.twoCard(two); end(); return; }
  if (AGAIN.test(text)) { const r = areaIn(text), w = r && whose(r, saidIn(text, r) || saidIn(String(text).split(CLAUSE).find(p => AGAIN.test(p)), r), text), c = r ? [w.c || w.ask?.length === 1 && w.ask[0].status === 'gone' && w.ask[0]].find(c => c?.judged) : near(rec.complaints).findLast(c => c.judged && (c.id === room || room === 'gen' && live().length < 2)); if (c) { if (c.status === 'gone') setBack(c); else c.recheck ||= ['pain']; c.flare = 'tore'; delete c.flared; if (c.id !== room) there(c, advance); } }
  save(); paint(); ask({ open, check: sign && (yn || before), ear });
}
// Decides what the app shows next. No AI in here.
function advance() {
  knowAge(); keepBone(); dropEnds(); if (askedHealth()) { save(); paint(); return; }
  if (healthTalk()) { save(); paint(); return; }
  const me = theIssue(), mine = me && me.status !== 'gone' ? [me] : [];
  const mix = !blocked() && mine.find(c => questionsFor(c).some(q => q.k === 'which') && !c.a?.which); // the top of the shoulder: find out which area it is before the safety list
  if (mix) { pushCard({ who: 'q', k: 'which', cid: mix.id }); save(); paint(); return; }
  const w = !(stopActive() && LEVELS[rec.stop.level].rank === 3) && regionWaiting(), sf = w && safeOf(w);
  if (w) pushCard({ who: 'safety', region: w.region, cid: w.id, step: sf?.half ? 1 : 0 });
  else if (!blocked()) {
    const tr = nextTry(), rc = !tr && mine.find(c => c.recheck?.length && c.judged), c = mine.find(c => !c.judged);
    const fl = mine.find(c => c.flare); if (fl && !fl.a?.onset) delete fl.flare; if (fl?.flare) pushCard({ who: 'q', k: 'onset', cid: fl.id, flare: 1, ...(fl.flare === 'tore' ? { tore: 1 } : {}), again: true, title: `What happened to ${SPACES.yours(fl)} this time?`, ask: 'It came back or got clearly worse, so I ask about now, not about the first time.' });
    else if (rc) { const k = rc.recheck[0], T = rec.routine?.recheck?.test, g = k === 'pain' && rc.same === day() && MEM.lastGiven(rec, rc); if (g && g.at === day()) { const card = { who: 'q', k, cid: rc.id, again: true }; pushMsg(card); return answerQ(card, rc, g.n, `${g.n}, as you said today`); } pushCard(k === 'test' && T ? { who: 'test', id: T, cid: rc.id, again: true, kind: 're-test' } : { who: 'q', k: k === 'test' ? 'pain' : k, cid: rc.id, again: true, ask: rc.newBase ? 'I compare with this number from now on.' : undefined }); }
    else if (tr) pushCard({ who: 'try', cid: tr.t.cid, tid: tr.t.id, k: tr.t.id + ':' + tr.k, tk: tr.k, kind: `asked about something they tried (${tr.t.id}): ${W.TRYQ[tr.k].q(W.TRY[tr.t.way].n)}` });
    else if (c) { const q = W.nextQ(c, rec); if (q) { const p = chat.slice(chat.findLastIndex(m => m.who === 'think') + 1).findLast(m => m.who === 'q' && m.cid === c.id && m.cap != null), cap = Math.min(q.left, p ? p.cap : 99); pushCard({ who: 'q', k: q.q.k, cid: c.id, ask: q.why, cap, left: q.left === 1 || cap > 1 ? cap : 0 }); } else return conclude(c); }
    else { const p = mine.find(c => c.judged && !c.offered); if (p) pushCard({ who: 'next', cid: p.id }); }
  }
  if (blocked() && ['me', 'sys', 'bot'].includes(chat.at(-1)?.who)) lastStop(); // the warning stays in sight
  const z = chat.at(-1); if (blocked() && (z?.who === 'me' || (z?.who === 'safety' && z.done))) pushMsg({ who: 'stop', level: rec.stop.level, why: rec.stop.why }); // never answer with silence
  askEnds();
  save(); paint();
}
// A warning about a treatment has to stay the last thing on screen, so whatever is added around it goes above it.
const rang = (level, why, t) => raise(level, why, { tid: t.id });
const lastStop = () => { if (!stopActive()) return; const now = m => m.who === 'stop' && m.why === rec.stop.why && m.level === rec.stop.level; for (const [k, l] of Object.entries(chats)) if (k !== room) { const j = l.findLastIndex(now); if (j >= 0) { const [m] = l.splice(j, 1); if (!chat.some(now)) chat.push({ ...m, home: m.home || k }); } }
  const i = chat.findLastIndex(m => m.who === 'stop'); if (i < 0) chat.push({ who: 'stop', level: rec.stop.level, why: rec.stop.why, home: rec.stop.room }); else if (i < chat.length - 1) chat.push(...chat.splice(i, 1)); }; // a long chat can drop the card, so it comes back
// Something they tried that I still need to ask about. "ask" is set when it was just mentioned, so old gaps don't nag.
const TK = ['what', 'kind', 'weeks', 'often', 'result', 'relief', 'how', 'now', 'harder', 'trigger', 'got', 'stopped'];
// Something new after a treatment, like numbness or weakness, is a warning and not a data point.
function alarm(t) {
  if (t.result !== 'worse' || t.how !== 'new' || !t.now || ['seen', 'skip'].includes(t.now) || t.told === t.now) return; const first = !t.told; t.told = t.now; if (t.now === 'yes') delete t.checked; const neck = t.region === 'neck' && t.way === 'hands', nm = (t.what || W.TRY[t.way].n).toLowerCase(), raise = (l, w) => rang(l, w, t);
  if (t.now === 'gone' && !first) return; // the first warning was enough
  if (t.now === 'gone') return raise(neck ? 'today' : 'book', `Something new came on after ${nm} and went away again. Tell a doctor about it before you do more for this spot.`);
  raise(neck ? 'emergency' : 'today', neck ? 'Something new, like numbness, weakness, dizziness or trouble seeing or speaking, after neck treatment has to be checked right away.' : `Something new, like numbness or weakness, came on after ${nm} and is still there. That has to be checked.`);
}
const nextTry = () => { const done = []; let q = null; for (const t of rec.tries || []) if (t.ask && (byId(t.cid) ? t.cid === room : room === 'gen')) { const k = W.tryNext(t); if (k) q ||= { t, k }; else done.push(t); } if (done.length) closeTry(...done); return q; };
// Which side their words mean. With r only the clauses about that part of the body count ("my right shoulder is fine, my knee is a 7" says nothing about the knee's side). With both sides in it, n decides: the clause that holds that number. '' when the words don't say.
const SIDEW = /\b(left|right)(?! (after|away|before|now|then|there|back|when|at|on|in)\b)\b/i, sideWords = t => [...String(t).matchAll(new RegExp(SIDEW.source, 'gi'))].map(x => x[1].toLowerCase());
function saidIn(text, r, n) {
  const all = [...new Set(sideWords(text || ''))]; if (!r && n == null) return all.length === 1 ? all[0] : ''; const l = clausesOf(text), here = l.filter(x => !r || !x.r || x.r === r), sides = [...new Set(here.flatMap(x => x.s))]; if (sides.length < 2 || n == null) return sides.length === 1 ? sides[0] : '';
  const at = numSides(text, r, n); return at.length === 1 ? at[0] : '';
}
const CLAUSE = /[,;!?\n]+|\.(?!\d)|\b(?:but|and|while|whereas|though|although|plus|also)\b/i, numSides = (text, r, n) => [...new Set(clausesOf(text).filter(x => !r || !x.r || x.r === r).flatMap(x => x.at.filter(y => y[1] === n).map(y => y[0])))];
// The words cut into clauses. Each knows its part, its sides and which number stands with which side. What a clause leaves out ("the left is a 2", "7 now") comes from the one before it.
function clausesOf(text) {
  const t = String(text || '').replace(new RegExp(`\\b(${NUMW.join('|')})\\b`, 'gi'), w => NUMW.indexOf(w.toLowerCase())), out = []; let r = null, s = [], bare = false;
  for (const p of t.split(CLAUSE).filter(p => /[a-z0-9]/i.test(p))) {
    const r1 = areaIn(p), s1 = sideWords(p); const two = bare && s1.length > 0; if (s1.length) s = two ? [...s, ...s1] : s1; else if (r1 && r1 !== r) s = []; if (r1) { r = r1; for (const x of out) x.r ||= r1; }
    const toks = [...p.matchAll(new RegExp(`${SIDEW.source}|\\b(10|\\d)\\b(?! ?(?:days?|weeks?|months?|years?|times?|min\\w*|hours?|sets?|reps?|am|pm)\\b)`, 'gi'))].filter(x => !/out of $|\/ ?$/.test(p.slice(0, x.index))).map(x => x[1] ? x[1].toLowerCase() : +x[3]), first = typeof toks.find(x => x != null) === 'number', at = [];
    toks.forEach((x, i) => { if (typeof x !== 'number') return; const y = (first ? toks.slice(i) : toks.slice(0, i).reverse()).find(z => typeof z === 'string') ; for (const z of two || !s1.length ? s : [y]) if (z) at.push([z, x]); }); bare = /^[\s\w]{0,16}\b(my |the |both )?(left|right)( \w+)?\s*$/i.test(p) && !at.length; out.push({ r, s: s1.length ? s1 : r1 ? [] : s, at });
  } return out;
}
const areaIn = text => { const t = ' ' + text.toLowerCase().replace(/\b(c[ao]me?s?|coming|go(es|ing)?|went|bounced|crept) (right |straight |always |slowly |all )?back\b|\b(cut|scaled?|held|hold) back\b|(?<!\b(?:my|low|lower|upper|mid|middle|the|his|her) )\bback (to|again|off|then|when|in|after|within|at)\b/g, ' ') + ' '; for (const [k, r] of [...Object.entries(ALSO), ['upper back', 'upback'], ['back', 'back'], ...Object.keys(REGIONS).map(r => [r, r])]) if (new RegExp(`\\b${k}s?\\b`).test(t)) return r; return null; };
// Undo needs to know what a line looked like before it was added to.
const tryLog = (m, t) => { const prev = t.was || null; delete t.was; (m.saved ||= []).push({ label: `Noted, you tried: ${W.tryLine(t)}${byId(t.cid) ? ` (${called(byId(t.cid))})` : ''}`, t: 'y', id: t.id, prev }); alarm(t); };
function addTry(o, ask = true) {
  rec.tries ||= []; const c = byId(o.cid), region = o.region || c?.region || null, who = x => x.kind === 'physio' ? 'physio' : W.whoDid(x.what) || x.kind || '', same = (x, y) => !x || !y || x === y;
  const lift = x => x.way === 'load' ? W.namedIn(x.what || '').sort().join() : x.what || '';
  const old = o.by === 'app' ? null : rec.tries.find(t => o.id && t.id === o.id) || (o.fresh ? rec.tries.find(t => t.way === o.way && t.by !== 'app' && t.cid === (o.cid || null) && !t.result) : rec.tries.find(t => t.way === o.way && t.by !== 'app' && (t.cid === (o.cid || null) || !t.cid && region && t.region === region) && (!t.result || !o.result || t.result === o.result) && (o.way === 'hands' ? same(who(t), who(o)) : same(lift(o), lift(t)) || o.way !== 'load' && same(o.result, t.result))));
  if (old) { const prev = JSON.stringify(old); for (const k of TK) if (o[k] != null && o[k] !== '') old[k] = o[k]; if (!old.cid && c) { old.cid = c.id; old.side ||= c.side || ''; (c.a ||= {}).tried ??= ['heard']; } if (ask) old.ask = true; return Object.assign(old, { was: prev }); }
  const t = { id: nid('y'), cid: o.cid || null, region, side: o.side || c?.side || '', way: o.way, what: o.what || '', at: day(), by: o.by || 'said', ask }; for (const k of [...TK.slice(1), 'rid', 'moves', 'from']) if (o[k] != null) t[k] = o[k]; rec.tries.push(t); if (c) (c.a ||= {}).tried ??= ['heard']; return t;
}
// ---------- what they say about the app itself ----------
// "I did my hip exercises", "I skipped today", "undo that", "delete the hip thing", "my back is back": that is about the sessions and issues in here, not about a treatment from before. Nothing is changed by the words: each one opens a card with the button for it.
// Read by fixed words, so it works without the AI too. The AI may say the same with "app" in its answer. Returns { k, ids, moves, back, whole } or null. whole: the message says nothing else, so nobody has to read it a second time.
const DEEDW = '(?:exercises?|routines?|sessions?|work ?outs?|stretch(?:es|ing)?|moves?|training|plan|program(?:me)?|rehab)', DAYSAID = '(?: (?:today|yesterday|now|already|too|just now|this (?:morning|afternoon|evening)|tonight|last night|all|again|please|earlier))*', OPENER = '(?:(?:yes|yeah|yep|ok|okay|hi|hey|so|well|today|yesterday|this morning|last night|and|but|then|also|good news|finally|just|i think) )*';
const deedText = t => window.KNOW.mend(t).toLowerCase().replace(/['’‘`]/g, '').replace(/[-/]/g, ' ').replace(/[^a-z0-9.!?;, ]+/g, ' ').replace(/\s+/g, ' ').trim(), plainName = n => deedText(String(n).replace(/\(.*?\)/g, ''));
const ELSEWHEN = /\b(last (week|month|year|time)|(weeks?|months?|years?) (ago|now)|for (a|an|one|two|three|four|five|six|a few|some|many|\d+) (days?|weeks?|months?|years?)|for years|every ?day|always|used to|before (that|this|the app)|in the past|back then|when i was|years?|physio|therapist|doctor|chiro\w*|gym|youtube|video|class|on my own|tried)\b/;
// The plans that hold a move they named, and which moves those are.
const movesIn = t => new Set(Object.values(rec.routines || {}).filter(Boolean).flatMap(r => r.items.map(x => x.id)).filter(id => { const n = plainName(MOVES[id]?.name || ''); return n && new RegExp(`\\b${n.replace(/s$/, '')}(?:s|es)?\\b`).test(t); }));
const goalWords = g => plainName(`${g.n} ${GOALS.title(g)}`).split(' ').filter(w => w.length > 3 && !/^(first|full|better|more|with|your|from|that|this|goal|days?|weeks?|minutes?|again|without|able|back|keep|stay|good|make)$/.test(w));
// Which issues and goals the words name, the open chat first.
function namedOnes(t, l) {
  const r = areaIn(t), side = saidIn(t, r), cs = r ? l.filter(o => o.region === r && (!side || !['left', 'right'].includes(o.side) || o.side === side)) : [], gs = l.filter(o => o.goal && goalWords(o).some(w => new RegExp(`\\b${w.replace(/s$/, '')}`).test(t) || t.replace(/ /g, '').includes(w)));
  const hit = [...cs, ...gs], full = /\b(full|whole) body\b/.test(t), here = hit.find(o => o.id === room); return { named: !!r || gs.length > 0 || full, l: here ? [here] : hit, full };
}
function deedIn(text) {
  const t = deedText(text), n = t.split(' ').length, has = re => re.test(t), q = /\?\s*$/.test(t), hurt = has(/\b(pain|hurts?|hurting|sore|ache\w*|worse|numb\w*|tingl\w*|swollen|swelling|too much|dizzy|help(ed|s)?|better)\b/), open = askedNow() || askedTry(); if (!t || n > 40) return null;
  const back = has(/\b(yesterday|last night)\b/) ? 1 : 0, whole = n <= 9 && !hurt && !q && !has(/\b(?:i want|i wanna|id like|i need|can i|could i|should i|can you|how|what|add|give me|make it)\b/);
  if (new RegExp(`^(?:(?:oh|no|oops|sorry|wait|please|hey) )*(?:(?:can you|could you|please) )*(?:undo|take back|reverse|cancel|scratch|revert)(?: (?:that|this|it|the last (?:one|thing|change)|last))+(?: one| again| please| back)*[.!?]*$|^(?:please )?(?:undo|take (?:that|it|this) back)[.!?]*$`).test(t)) return { k: 'undo', whole: true };
  // Deleting: only an issue or a goal, and only when the words can't mean "make the pain go away".
  if (has(/\b(delete|erase|remove|get rid of|clear|drop|take (off|away|out))\b/) && !has(/\bhow (do|can|to|would)\b.*\b(pain|ache|knots?|tension|stiffness)\b/) && !movesIn(t).size) {
    const all = [...rec.complaints, ...(rec.goals || [])], w = namedOnes(t, all), thing = has(/\b(thing|issue|problem|one|entry|chat|goal|card|space)\b/), hard = has(/\b(delete|erase)\b/); if (w.l.length && (thing || hard && !has(/\b(note|message|pain|test|number|session|exercises?|check)\b/))) return { k: 'del', ids: w.l.map(o => o.id), whole: n <= 12 };
    if (thing && !w.named && has(/\b(this|my|that)\b/) && (theIssue() || theGoal()) && has(/\b(issue|problem|goal|chat|space)\b/)) return { k: 'del', ids: [room], whole: n <= 12 }; return null; }
  if (q) return null;
  if (has(new RegExp(`\\b(?:i|ive|had to|i had to) (?:have |just |also )?(?:skipp?ed|skip|missed|miss)\\b[^.!?;,]{0,30}\\b(?:today|todays|yesterday|yesterdays|it|this morning|tonight|${DEEDW})\\b`)) && !has(ELSEWHEN) || has(new RegExp(`^${OPENER}(?:skipp?ed|missed|skipping)(?: (?:it|today|yesterday|todays|yesterdays|my|the|${DEEDW}))+[.!]*$|^(?:not today|rest day today|no exercises today|i need a rest day(?: today)?)[.!]*$|\\bi (?:didnt|did not|havent|wont|cant) (?:do|done|get to|manage|make it to|have time for)\\b[^.!?;,]{0,24}\\b(?:it|them|${DEEDW})\\b[^.!?;,]{0,12}\\b(?:today|yesterday|this morning|tonight|last night)\\b`)) && !has(/\b(pills?|tablets?|meal|lunch|breakfast|dinner|work)\b/)) return { k: 'skip', ...plansIn(t), back, whole };
  if (has(/\b(didnt|did not|havent|have not|never|couldnt|could not|cant|cannot|wont|hardly|nearly|almost|should have)\b/) || has(ELSEWHEN)) return null;
  if (EASYSAID.test(t) && !NOTEASY.test(t)) { const mv = movesIn(t), near = isRoom(room) && !mv.size ? (rec.routines[room]?.items || []).filter(x => plainName(MOVES[x.id]?.name || '').split(/[\s-]+/).some(w => w.length > 3 && new RegExp(`\\b${w}\\b`).test(t))) : []; for (const x of near) mv.add(x.id); const p = plansIn(t, mv); if (p.ids.length && (mv.size || t.split(' ').length < 4 && isRoom(room) && room !== 'gen' || has(new RegExp(`\\b(?:it|its|this|these|they|theyre|them|that|everything|${DEEDW})\\b(?: \\w+){0,8} (?:easy|light|hard|challenging|heavy)\\b`)))) return { k: 'easy', ids: isRoom(room) && room !== 'gen' ? p.ids : Object.keys(rec.routines).filter(k => p.all || mv.size || namedOnes(t, [byId(k), goalOf(k)].filter(Boolean)).l.length ? p.ids.includes(k) : rec.routines[k] && (k === 'gen' || onNow(k))), moves: [...mv], whole }; }
  const DONE = '(?:did|done|finished|completed|got through|went through)', part = t.split(/[.!;,]| (?:and|but|then|when|after|while|because|since) /).map(x => x.trim()), mv = movesIn(t), at = re => part.some(p => re.test(p));
  const work = at(new RegExp(`^${OPENER}(?:(?:i|ive|i have|we) )?(?:have |just |already |finally |actually |now |also )*${DONE}\\b.{0,40}\\b${DEEDW}\\b`)) || at(new RegExp(`\\b(?:my|the|todays|all) (?:\\w+ ){0,3}${DEEDW} (?:is |are |all )*(?:done|finished|complete)\\b`)) || mv.size > 0 && at(new RegExp(`^${OPENER}(?:(?:i|ive|i have|we) )?(?:have |just |already |finally )*${DONE}\\b`));
  const it = !open && n <= 9 && (new RegExp(`^${OPENER}(?:(?:i|ive|i have|we) )(?:have |just |already |finally |actually |now )*${DONE} (?:it|them|that|all of (?:it|them)|everything|todays(?: one)?|mine|all|my part)${DAYSAID}[.! ]*$`).test(t) || /^(?:im |i am |all )*done(?: for| with)? ?(?:today|it|them|everything)?(?: today| now)?[.! ]*$/.test(t) && t !== 'done with it');
  const two = t.match(new RegExp(`^${OPENER}(?:(?:i|ive|i have|we) )?(?:have |just |already |finally )*${DONE} (?:both |all )?(?:my |the )?((?:\\w+ ){1,3})and (?:my |the )?((?:\\w+ ){1,3})${DEEDW}\\b`)); // "my knee and shoulder exercises"
  if (!work && !it && !two) return null; let p = plansIn(t, mv); if (two) { const l = Object.keys(rec.routines).filter(k => rec.routines[k] && onNow(k)).map(k => byId(k) || goalOf(k)).filter(Boolean); p = { ids: [...new Set([two[1], two[2]].flatMap(x => namedOnes(x, l).l.map(o => o.id)))] }; }
  const donePart = !p.ids.length && !two && part.find(x => new RegExp(`\\b${DONE}\\b.{0,40}\\b${DEEDW}\\b`).test(x)); if (donePart && donePart !== t) p = plansIn(donePart, mv); return p.ids.length ? { k: 'did', ...p, moves: [...mv], back, whole } : null;
}
// The routines they mean: the ones they named, else the one of this chat, else what is due today.
function plansIn(t, mv = new Set()) {
  const R = rec.routines, on = Object.keys(R).filter(k => R[k] && (k === 'gen' || onNow(k))), l = on.map(k => byId(k) || goalOf(k)).filter(Boolean), w = namedOnes(t, l), all = /\b(all|both|everything) (of )?(my|the|them|todays|exercises|routines|sessions)\b|\beverything\b/.test(t) && !w.named;
  if (w.full && R.gen) return { ids: ['gen'] }; if (w.l.length) return { ids: w.l.map(o => o.id) }; if (mv.size) { const k = on.filter(k => R[k].items.some(x => mv.has(x.id))); return { ids: k.includes(room) ? [room] : k }; } if (w.named) return { ids: [] };
  if (!all && on.includes(room) && room !== 'gen') return { ids: [room] }; const due = on.filter(k => ['due', 'half'].includes(SPACES.when(R[k]).k)); return { ids: due.length ? due : on, ...(all ? { all: 1 } : {}) };
}
// The same from the AI. An id that does not exist is no id.
function deedFrom(a) {
  a = [].concat(a ?? [])[0]; const k = { did: 'did', part: 'did', skipped: 'skip', undo: 'undo', delete: 'del' }[a?.do]; if (!k) return null; const id = [a.about].flat().find(x => byId(x) || goalOf(x)), back = a.when === 'yesterday' ? 1 : 0;
  if (k === 'undo') return { k }; if (k === 'del') return id ? { k, ids: [id] } : null; const p = id ? { ids: rec.routines[id] ? [id] : [] } : plansIn(deedText(lastSaid())); return p.ids.length ? { k, ...p, moves: [], back } : null;
}
const planName = k => k === 'gen' ? 'your full body routine' : byId(k) ? SPACES.yours(byId(k)) : goalOf(k) ? GOALS.yours(goalOf(k)) : 'this one', planTitle = k => k === 'gen' ? 'Full body' : byId(k) ? SPACES.short(byId(k)) : goalOf(k) ? GOALS.title(goalOf(k)) : 'This one', dayOf = m => m.back ? 'yesterday’s' : 'today’s', dayAt = b => MEM.plus(day(), -b);
const namesOf = l => W.and(l.map((id, i) => i ? MOVES[id].name[0].toLowerCase() + MOVES[id].name.slice(1) : MOVES[id].name)), hadOn = (k, b) => rec.sessions.some(s => (s.cid || 'gen') === k && s.at.slice(0, 10) === dayAt(b) && !(s.of > s.res.length)) && !(rec.routines[k]?.per > 1);
// The card for it. Only the newest one stands: what they write next is the answer to an older one.
const DEEDS = ['did', 'easy', 'which', 'only', 'felt', 'hard', 'skip', 'undo', 'del', 'delwhich', 'isback'], dropDeeds = () => { for (const l of Object.values(chats)) for (let i = l.length; i--;) if (l[i].who === 'yn' && DEEDS.includes(l[i].ask) && l[i].ask !== 'isback' && !l[i].done) l.splice(i, 1); };
const askDeed = (ask, x) => pushMsg({ who: 'yn', ask, k: nid('deed'), cid: null, ...x, kind: { did: 'offered to mark the session as done', which: 'asked which session they did', easy: 'asked which routine feels easy', only: 'asked which moves they did', felt: 'asked how the session felt', hard: 'asked which move was too much', skip: 'offered to leave today’s session out', undo: 'offered to take the last thing back', del: 'asked whether to delete it', delwhich: 'asked which one to delete', isback: 'asked whether it is back' }[ask] });
function deedCard(d, text) {
  dropDeeds(); const say = t => pushMsg({ who: 'app', text: t }), ids = d.ids || [];
  if (d.k === 'del') return ids.length === 1 ? askDeed('del', { of: ids[0] }) : askDeed('delwhich', { ids });
  if (d.k === 'undo') return undoCard(); if (d.k === 'easy') return ids.length === 1 ? easyNow(ids[0], d.moves) : askDeed('easy', { ids, moves: d.moves });
  if (d.k === 'skip') return skipCard(ids, d.back);
  const left = ids.filter(k => !hadOn(k, d.back)); if (!left.length) return say(`${d.back ? 'Yesterday’s' : 'Today’s'} session for ${W.and(ids.map(planName))} is marked as done already.`);
  if (left.length > 1 && !d.all) return askDeed('which', { ids: left, back: d.back, moves: d.moves, text }); return askDeed('did', { ids: left, back: d.back, moves: d.moves, text });
}
function skipCard(ids, back) {
  const say = t => pushMsg({ who: 'app', text: t }), due = ids.filter(k => rec.routines[k] && ['due', 'half', 'new'].includes(SPACES.when(rec.routines[k]).k));
  if (back) return say(`That is fine. One missed day does no harm. ${due.length ? `Today it is ${W.and(due.map(planName))} again.` : 'I show you on Today when the next session is.'}`);
  return due.length ? askDeed('skip', { ids: due }) : say('That is fine. Nothing has to be done today.');
}
// What the last few messages saved, or the session that was marked as done from this chat.
function undoCard() {
  const l = chat.slice(-9), m = l.findLast(m => m.sids?.length && !m.undone && m.sids.some(id => rec.sessions.some(s => s.id === id)) || m.skipped && !m.undone || (m.saved || []).some(s => !['no', 'hold'].includes(s.t) && !s.undone)); if (!m) return pushMsg({ who: 'app', text: 'I see nothing in this chat that I just saved. You can change or delete every line in your record: tap the person at the top of Today.' });
  m.uk ||= nid('u'); return askDeed('undo', { of: m.uk });
}
const undoOf = m => chat.find(x => x.uk === m.of), undoList = x => !x ? [] : x.sids ? [`Marked as done: ${W.and(x.ids.map(planName))}`] : x.skipped ? ['Left out today'] : x.saved.filter(s => !['no', 'hold'].includes(s.t) && !s.undone).map(s => MORE.named(s.label));
// One session that was done without the timer. Until they say how it felt it counts as "some discomfort", so nothing gets harder from it.
function markDone(k, back, only) {
  const r = rec.routines[k]; if (!r) return null; const kept = back ? null : partOf(r), had = back ? new Map() : SPACES.doneFor(r), at = new Date().toISOString().replace(/^.{10}/, dayAt(back)), id = kept?.id || sessId(r, at);
  const res = SPACES.least(r).items.filter(x => !only || only.includes(x.id) || kept?.res.some(y => y.id === x.id)).map(x => { const y = kept?.res.find(y => y.id === x.id), o = had.get(x.id); return { id: x.id, felt: y?.felt || (o && !o.left ? o.felt : 'some'), ...(o && !o.left && !y ? { by: o.by } : {}), ...(x.less ? { low: 1 } : {}) }; }); if (!res.length) return null;
  delete r.part; keepSession(r, res, at, id); if (!back) shareOut(r, at.replace(/\.\d+Z$/, '.999Z')); rec.sessions.sort((x, y) => x.at < y.at ? -1 : x.at > y.at ? 1 : 0); return id;
}
function answerDeed(m, v, label) {
  const say = t => pushMsg({ who: 'app', text: t }), k = m.ask, S = l => (l || []).map(id => rec.sessions.find(s => s.id === id)).filter(Boolean), done = ids => { const sids = m.ids.map(p => markDone(p, m.back, ids)).filter(Boolean); m.sids = sids; if (sids.length) askDeed('felt', { sids, back: m.back, ids: m.ids }); };
  if (k === 'isback') { const c = byId(m.cid); if (v === 'yes' && c) { if (c.status === 'gone') setBack(c); return there(c, () => {}); } return say(v === 'new' ? 'Okay. Tell me where it is and how it feels, or tap the spot on the body picture.' : 'Good. It stays gone.'); }
  if (k === 'easy') { if (v !== 'none') easyNow(v, m.moves); return; }
  if (k === 'which') { if (v === 'none') return say('Okay. I marked nothing.'); return askDeed('did', { ids: v === 'all' ? m.ids : [v], back: m.back, moves: m.moves, text: m.text }); }
  if (k === 'did') { if (v === 'all') return done(null); if (v === 'named') return done(m.moves); if (v === 'part') return askDeed('only', { ids: m.ids, back: m.back, off: [] }); const s = { who: 'sys', text: 'Okay. I marked nothing.', saved: [] }; if (m.text) { hearTries(m.text, s); } return pushMsg(s); }
  if (k === 'only') { const l = pickOf(m).map(x => x[0]).filter(id => !(m.off || []).includes(id)); return l.length ? done(l) : say('Okay. I marked nothing.'); }
  if (k === 'felt' || k === 'hard') {
    const l = S(m.sids), bad = k === 'hard' ? pickOf(m).map(x => x[0]).filter(id => !(m.off || []).includes(id)) : [], all = [...new Set(l.flatMap(s => s.res.filter(x => !x.by).map(x => x.id)))]; if (v === 'bad' && all.length > 1) return askDeed('hard', { sids: m.sids, back: m.back, ids: m.ids, off: all });
    const hit = v === 'bad' || k === 'hard' && !bad.length ? all : bad; let note = ''; for (const s of l) { for (const x of s.res) if (!x.by) x.felt = hit.includes(x.id) ? 'bad' : v === 'fine' ? 'fine' : 'some'; const r = Object.values(rec.routines).find(r => r?.id === s.rid); if (r && hit.length) note = tooMuch(r, s.res) || note; }
    return say(note && note !== 1 ? note : note === 1 ? 'That spot had a stress fracture, so I want to ask you something first.' : m.back ? `Noted. On Today I ask how ${byId(m.ids[0]) && m.ids.length === 1 ? `${planName(m.ids[0])} ${SPACES.plural(byId(m.ids[0])) ? 'were' : 'was'}` : 'your body was'} this morning.` : 'Noted. That counts. Tomorrow I ask how it felt the morning after.');
  }
  if (k === 'skip') { if (v !== 'yes') return say('Good. It is still on Today.'); for (const p of m.ids) if (rec.routines[p]) rec.routines[p].skip = day(); m.skipped = m.ids; return say(`Okay, not today. One missed day does no harm. ${m.ids.map(p => { const t = SPACES.when(rec.routines[p]); return t.k === 'rest' ? `${cap(planName(p))}: ${t.say.split('. ').at(-1)}` : ''; }).filter(Boolean).slice(0, 2).join(' ')}`.trim()); }
  if (k === 'undo') { const x = undoOf(m); if (v !== 'yes' || !x) return say('Okay. It stays.'); x.undone = 1; if (x.sids) for (const s of S(x.sids)) { rec.sessions = rec.sessions.filter(y => y !== s); cutId(s, 'sessions'); story.forget('os' + MEM.keyOf('sessions', s)); } else if (x.skipped) { for (const p of x.skipped) if (rec.routines[p]) delete rec.routines[p].skip; } else for (const s of [...x.saved].reverse()) if (!['no', 'hold'].includes(s.t) && !s.undone) undo(s); story.base(rec); return say('Done. I took it back.'); }
}
// Deleting ends in another chat, so it is not one of the answers above.
function answerDel(m, v) {
  if (m.ask === 'delwhich') { if (v === 'none') return pushMsg({ who: 'app', text: 'Okay. Nothing is deleted.' }); return askDeed('del', { of: v }); }
  const c = byId(m.of), g = goalOf(m.of); if (v === 'gone' && c) { if (setGone(c)) pushMsg({ who: 'app', text: `Good. I marked ${SPACES.yours(c)} as gone. Tell me if it comes back.` }); return; } if (v !== 'yes' || !c && !g) return pushMsg({ who: 'app', text: 'Okay. Nothing is deleted.' });
  chat.splice(chat.indexOf(m), 1); const name = planTitle(m.of), undoIt = c && undoDrop(c); if (g) { dropGoal(g); go('goals'); toast(`Deleted: ${name}`); } else if (dropProblem(c)) { go('issues'); toast(`Deleted: ${name}`, ['Undo', undoIt]); }
}
// Cards where they tick from a list: the moves they did, or the one that was too much.
const pickOf = m => { const l = m.ask === 'hard' ? (m.sids || []).flatMap(id => rec.sessions.find(s => s.id === id)?.res.filter(x => !x.by).map(x => x.id) || []) : m.ids.flatMap(k => rec.routines[k]?.items.map(x => x.id) || []); return [...new Set(l)].map(id => [id, MOVES[id].name]); };
const pickRow = m => h('div', { class: 'chips', role: 'group', 'aria-label': ynHead(m) }, ...pickOf(m).map(([id, t]) => h('button', { class: 'chip', 'aria-pressed': String(!m.off.includes(id)), onclick: e => { const on = m.off.includes(id); m.off = on ? m.off.filter(x => x !== id) : [...m.off, id]; e.currentTarget.setAttribute('aria-pressed', String(on)); } }, t)));
Object.assign(YN, {
  which: { h: 'Which session did you do?', o: m => [...m.ids.map(k => [k, cap(planTitle(k))]), ['all', m.ids.length > 2 ? 'All of them' : 'Both of them'], ['none', 'None of these']] },
  easy: { h: 'Which routine feels easy?', o: m => [...m.ids.map(k => [k, cap(planTitle(k))]), ['none', 'None of these']] },
  did: { h: m => `Did you do ${dayOf(m)} session for ${W.and(m.ids.map(planName))}?`, p: m => m.ids.length > 1 ? '' : `It is: ${namesOf(rec.routines[m.ids[0]]?.items.map(x => x.id) || [])}.`, o: m => { const all = new Set(m.ids.flatMap(k => rec.routines[k]?.items.map(x => x.id) || [])), some = (m.moves || []).filter(id => all.has(id)); return [['all', `Mark ${dayOf(m)} session${m.ids.length > 1 ? 's' : ''} as done`], ...(some.length && some.length < all.size ? [['named', `Only ${namesOf(some).replace(/^./, x => x.toLowerCase())}`]] : []), ...(all.size > 1 ? [['part', 'I did part of it']] : []), ['no', 'No, I mean something else']]; } },
  only: { h: 'Which ones did you do?', p: 'Tap the ones you left out.', pick: 1, o: () => [['save', 'Save what I did']] },
  felt: { h: 'How did it feel?', p: 'Some discomfort is fine. It should settle by tomorrow.', o: m => { const c = (m.ids || []).map(k => rec.routines[k]?.cap).find(Boolean) || 4; return [['fine', 'Fine'], ['some', `Some discomfort, up to ${c} out of 10`], ['bad', `Too much, over ${c}`]]; } },
  hard: { h: 'Which one was too much?', p: 'Tap it. If you don’t know, tap all of them.', pick: 1, o: () => [['save', 'That is it']] },
  skip: { h: m => `Leave ${m.ids.length > 1 ? 'today’s sessions' : `today’s session for ${planName(m.ids[0])}`} out?`, p: 'One missed day does no harm. It comes back on its own.', o: () => [['yes', 'Yes, not today'], ['no', 'No, I still want to do it']] },
  undo: { h: 'Take this back?', p: m => undoList(undoOf(m)).join('. '), o: () => [['yes', 'Yes, take it back'], ['no', 'No, keep it']] },
  del: { h: m => `Delete ${byId(m.of) ? `the issue “${planTitle(m.of)}”` : planName(m.of)}?`, p: m => byId(m.of) ? SPACES.delSay(byId(m.of)) : GOALS.delSay, o: m => [['yes', 'Delete it'], ...(byId(m.of) && byId(m.of).status !== 'gone' ? [['gone', 'It is gone']] : []), ['no', 'Keep it']] },
  isback: { h: m => `${SPACES.plural(byId(m.cid)) ? 'Are' : 'Is'} ${yourSpot(m)} back?`, p: m => `You marked it as gone on ${nice(byId(m.cid)?.goneAt || day())}. If it is back, I ask the safety questions about it again.`, o: () => [['yes', 'Yes, it is back'], ['new', 'No, this is something new'], ['no', 'No, it is still gone']] },
  delwhich: { h: 'Which one do you want to delete?', p: 'I ask once more before anything goes.', o: m => [...m.ids.filter(k => byId(k) || goalOf(k)).map(k => [k, cap(planTitle(k))]), ['none', 'None of these']] },
});
// "My low back pain is back", about one that is marked as gone, and nobody has stored it: ask, because it needs its safety questions again.
const BACKSAID = /\b(?:is|are|its|theyre|came|come|comes|coming|has|have|started|starts|feels|playing|acting) (?:\w+ ){0,2}?(?:back|returned|again)\b(?! (?:pain|ache|problem|issue|muscles?|injury|spasms?|stiff\w*|of)\b)|\b(?:hurts?|hurting|aching|aches|sore|flared up|playing up|acting up|bothering me|bugging me) again\b/, NOTBACK = /\b(not|never|isnt|arent|hasnt|havent|didnt|doesnt|if|until|will|wont|might|may|could|afraid|scared|worried|hope|in case|used to|every time|whenever|before)\b/;
function askBack(text) {
  const t = deedText(text), p = t.split(/[.!?]/).find(p => BACKSAID.test(p) && !NOTBACK.test(p)); if (!p || /\?\s*$/.test(t) || blocked()) return 0; const off = rec.complaints.filter(c => c.status === 'gone'), near1 = o => live().some(c => c.region === o.region && (c.side === o.side || !['left', 'right'].includes(c.side) || !['left', 'right'].includes(o.side))); // one of the same spot that is open may be the one they mean
  const w = namedOnes(t, off), c = (w.named ? w.l : off.filter(c => c.id === room)).filter(o => !near1(o)).at(-1); if (!c || allMsgs().some(m => m.ask === 'isback' && !m.done && m.cid === c.id)) return 0; askDeed('isback', { cid: c.id }); return 1;
}
// Reads "I tried X and it didn't help" without the AI. Runs only when the AI did not already store it.
function hearTries(text, m) {
  const got = W.hearTries(text), acts = W.hearHurts(text); if (!got.length && !acts.length) return 0; const r0 = areaIn(text), said = saidIn(text, r0);
  // The spot they named, or the issue that is open. Two that fit: they say which.
  const fits = c => !said || !['left', 'right'].includes(c.side) || c.side === said, find = r => { if (r) return whose(r, said, text, { tried: 1 }); const l = [live().filter(c => c.id === room), live().filter(c => c.id === askedCid), live()].map(l => l.filter(fits)).find(l => l.length) || []; return l.length > 1 ? { ask: l } : { c: l[0] }; };
  for (const g of got) { const r = g.way === 'hands' && /\bneck\b/i.test(text) ? 'neck' : r0, w = find(r); w.ask ? askWhose(w, { got: [g], acts: [], r, side: said }, text) : fileTry(g, w.c || null, r, said, m); }
  if (acts.length) { const w = find(r0); if (w.ask) askWhose(w, { got: [], acts, r: r0, side: said }, text); else if (w.c) fileActs(acts, w.c, m); else if (!got.length) return 0; }
  return got.length + acts.length;
}
const fileTry = (g, c, r, side, m) => { const t = addTry({ ...g, cid: c?.id, region: r || c?.region || null, side: c ? '' : side }); m ? tryLog(m, t) : delete t.was; };
function fileActs(acts, c, m) {
  const prev = JSON.stringify(c); c.hurts = [...new Set([...(c.hurts || []), ...acts])]; const l = [].concat(c.a?.worse || []).filter(v => !['skip', 'none'].includes(v)), add = acts.map(n => ({ Running: 'run', Sprinting: 'sprint', Jumping: 'jump' }[n])).filter(v => v && !l.includes(v) && questionsFor(c, true).find(q => q.k === 'worse').o(c.region).some(o => o.v === v)); if (add.length && l.length) c.a.worse = [...l, ...add]; if (c.offered) c.offered = null; if (m) (m.saved ||= []).push({ label: `Noted, ${W.and(acts.map(n => n.toLowerCase()))} made it worse (${called(c)})`, t: 'c', id: c.id, prev });
}
// Whose words are these? One issue that fits is taken: the open one first, then the spot and side they named. When it could be two of them, a spot close by, or one that was gone, they are asked, and nothing is filed until they say.
const famOf = z => /^(feet|foot)/.test(z) ? 'foot' : z.match(/^(quad|hamstring|gluteal)/)?.[0] || z, WHEREPART = { 'where.sole': ['foot'], 'where.top': ['foot'], 'where.ball': ['foot'], 'where.heelback': ['calves', 'foot'], 'where.shin': ['tibialis'] };
const partsOf = c => new Set([...window.KNOW.clues(c, { tests: [] })].flatMap(k => k.startsWith('z.') ? [famOf(k.slice(2))] : WHEREPART[k] || []));
function whose(r, side, words, o = {}) {
  const me = theIssue(), other = /\b(my|the) other\b/i.test(`${words} ${lastSaid()}`), p = window.KNOW.partsIn(words, r).map(famOf); if (other && !side && me?.region === r && ['left', 'right'].includes(me.side)) side = me.side === 'left' ? 'right' : 'left';
  const l = rec.complaints.filter(c => c.region === r), on = l.filter(c => c.status !== 'gone'), sided = c => !side || !['left', 'right', 'both'].includes(c.side) || c.side === side || o.tried && (c.side === 'both' || side === 'both'), hit = c => p.some(x => partsOf(c).has(x)), far = c => p.length > 0 && partsOf(c).size > 0 && !hit(c);
  const fit = on.filter(c => sided(c) && !far(c)), here = !(other && !side) && fit.find(c => c.id === room); if (here) return { c: here };
  const sure = [fit.filter(hit), fit.filter(c => side && c.side === side), fit].find(x => x.length) || []; if (sure.length === 1) return { c: sure[0] }; if (sure.length) return { ask: sure };
  const near = on.filter(c => !o.fresh?.includes(c.id) && (sided(c) && far(c) || side && side !== 'both' && c.side === 'both' && !far(c))), back = o.tried ? null : l.filter(c => c.status === 'gone' && sided(c) && !far(c)).at(-1); return near.length || back ? { ask: [...near, ...(back ? [back] : [])] } : {};
}
// The card keeps what they said and what it was about, so it can be filed the moment they answer.
function askWhose(w, d, text = lastSaid()) { const ids = w.ask.map(c => c.id), z = chat.findLast(m => m.who === 'yn' && m.ask === 'whose' && !m.done && m.text === text && sig(m.ids) === sig(ids)); if (z) { z.d.push(d); return z; } return pushMsg({ who: 'yn', ask: 'whose', k: nid('whose'), cid: null, ids, d: [d], text, t: nid('m'), kind: `asked which issue “${str(text, 120)}” is about; nothing is saved from it until they answer` }); }
const whoseOf = m => (m.ids || []).map(byId).filter(Boolean), sideless = c => W.spotOf({ ...c, side: '' });
function whoseHead(m) { const l = whoseOf(m), [a, b] = l; return l.length === 1 ? a.status === 'gone' ? `${SPACES.plural(a) ? 'Are' : 'Is'} ${SPACES.yours(a)} back?` : `Is this ${SPACES.plural(a) ? 'about ' : ''}${SPACES.yours(a)}, or something new?` : l.length === 2 && l.every(c => ['left', 'right'].includes(c.side)) && a.side !== b.side && sideless(a) === sideless(b) ? `Left or right ${sideless(a)}?` : 'Which one is this about?'; }
const whoseSays = m => { const l = whoseOf(m), one = l.length === 1; return [...l.map(c => [c.id, c.status === 'gone' ? one ? `Yes, ${SPACES.plural(c) ? 'they are' : 'it is'} back` : `${cap(SPACES.yours(c, 'my'))}, ${SPACES.plural(c) ? 'they are' : 'it is'} back` : one ? cap(SPACES.yours(c, 'my')) : cap(SPACES.short(c))]), ['new', one && l[0].status === 'gone' ? 'No, something new' : 'Something new']]; };
function fileIt(m, v) {
  const s = { who: 'sys', text: '', saved: [] }, o = byId(v) || null; saidNow = m.text;
  try { for (const d of m.d) { if (d.problem) store1({ problem: { ...d.problem, to: v }, ...(d.answers ? { answers: d.answers } : {}) }, s); else if (d.update) store1(o ? { update: { ...d.update, id: o.id } } : { problem: { region: d.r || byId(d.update.id)?.region, title: d.title, pain: d.update.pain, to: 'new' } }, s); else if (d.brk) breakTo(o, d.brk); else if (d.tried) store1({ tried: [{ ...d.tried, problem: o?.id || '', region: d.r, to: v }] }, s); else if (d.got) { for (const g of d.got) fileTry(g, o, d.r, d.side, s); if (d.acts.length && o) fileActs(d.acts, o, s); } } } finally { saidNow = null; }
  pushMsg(s); mark(1, 'said'); newRooms(s);
}
// A typed answer to the question that is open about something they tried, read without the AI.
function readTry(t, k, text, m) { const got = W.readAnswer(t, k, text); if (!Object.keys(got).length) return 0; t.was = JSON.stringify(t); Object.assign(t, got); tryLog(m, t); return 1; }
// One answer about something they tried. The last one turns into a verdict, and into a new plan if it changes one.
function answerTry(m, v, label) {
  const t = rec.tries.find(t => t.id === m.tid); m.done = label; if (!t) return advance(); m.q = W.TRYQ[m.tk].q(W.TRY[t.way].n); t[m.tk] = v; if (m.tk === 'now') alarm(t);
  if (!W.tryNext(t)) closeTry(t);
  advance();
}
// Every answer is in: say what it means, and change the plan if it changes one. While a warning is open nothing is added under it; that comes once they have been seen.
function closeTry(...ts) {
  const far = new Map(); for (const t of ts) if (t.cid !== room && byId(t.cid)) far.set(t.cid, [...(far.get(t.cid) || []), t]); for (const [r, l] of far) inRoom(r, () => closeTry(...l)); ts = ts.filter(t => !far.has(t.cid)); if (!ts.length) return;
  const rung = stopActive() && ts.some(t => t.id === rec.stop.tid), cs = new Set();
  for (const t of ts) { t.ask = false; const c = byId(t.cid); if (blocked()) { t.due = 1; if (c) c.offered = null; continue; } delete t.due; if (!t.result || t.result === 'skip') continue;
    const x = W.verdict(t); pushMsg({ who: 'verdict', tid: t.id, tag: x.tag, text: x.text, name: t.what ? cap(t.what) : W.TRY[t.way].n, kind: `noted: ${W.tryLine(t)}. What it means: ${x.text}` }); if (c?.judged && c.status !== 'gone') cs.add(c); }
  for (const c of cs) { const was = W.weigh(c, { ...rec, tries: rec.tries.filter(y => !ts.includes(y)) }), now = W.weigh(c, rec), d = W.moved(was, now); if (d.up || d.down) { pushMsg({ who: 'app', text: movedText(d) }); if (!rung) pushMsg(whyCard(c)); c.offered = null; } }
  if (rung) lastStop();
}
// What an answer or a check changed, said as what it means for them. Only used once they have seen what should help.
const movedText = d => [d.pat && `Now it looks more like: ${d.pat.toLowerCase()}.`, d.up ? `That speaks for ${d.up} more than before${d.down ? `, and for ${d.down} less` : ''}.` : d.down && `That speaks for ${d.down} less than before.`].filter(Boolean).join(' ');
function whyCard(c) { const w = W.weigh(c, rec); return { who: 'why', cid: c.id, head: W.headline(w), kind: `card "What should help, and why" for "${c.title}": ${w.list.map(e => `${W.WAYS[e.id].n}: ${W.ROLES[e.role]}`).join('; ')}` }; }
function thinkCard(c) {
  const js = judge(c, rec), d = c.title, far = js.length ? THINK.board(c, rec).list.filter(x => !x.home && x.how !== 'unlikely').slice(0, 1) : [], rest = js.length ? THINK.rests(c, rec) : null;
  return { who: 'think', cid: c.id, top: js[0]?.p.id || '', ...(far.length ? { far: { n: far[0].p.n, from: REGIONS[far[0].area].toLowerCase(), yes: far[0].yes } } : {}), ...(rest && !/^(t|x)\./.test(rest.k) ? { rest: { k: rest.k.split('.')[0], say: rest.say, to: rest.to.n } } : {}), kind: `finding card for "${d}": ${js.length ? js.map(j => `${j.how}: ${j.p.n}`).join('; ') : 'can\'t tell yet, no pattern fits well'}`,
    see: js.length ? '' : W.weigh(c, rec).see, list: js.map(j => ({ how: j.how, n: j.p.n, what: j.p.what, why: j.p.why[c.a?.onset] || j.p.why.any, yes: j.yes, no: j.no, time: j.p.time, see: W.nerveOpen(c, rec) ? j.p.see?.replace(/^If the sore spot is on the inner side.*?wrist move\. /, '') : j.p.see })) };
}
const boneFirst = c => W.weigh(c, rec).bone;
const hasPlan = c => PATTERNS.some(p => p.r === c.region) && planFor(c, {}).items.length > 0;
function conclude(c) {
  const tw = twinOf(c, topTest(c)), used = tw && tw.flag !== 'hurts' && useTwin(c); c.judged = day(); THINK.bet(rec, c); pushMsg(thinkCard(c)); const got = hasPlan(c); if (got || boneFirst(c) || W.nerveOpen(c, rec)) pushMsg(whyCard(c)); if (used) pushMsg(used); save(); paint();
  ask({ after: advance, next: c.id, task: `The app has just shown its finding card for "${c.title}" (problem ${c.id}), ${got ? 'and a second card that weighs the kinds of treatment' : 'and it has no exercises it trusts for this one'}. Explain it to them in 40 to 70 words, as one short connected story: which pattern fits best and how that matches what they told you, ${got ? 'then why the main job beats the other options for them' : 'then who should look at it and what to tell them'}. Every reason must come from "weighing" for this problem, tied to their own words. If something they already tried changed the plan, say how. If nothing fits well, say so and say who could work it out. Do not repeat the cards word for word, do not list exercises, and do not ask a question. The app shows a quick test or a routine right after you.` });
  WIDER.auto(c);
}
// What an issue stands on now: the best guess, what is held back, and the plan. An answer next to the closest matches counts like one in the chat, so when this changes the plan is looked at again.
const stand = c => !c.judged || c.status === 'gone' ? '' : inside(c.id, () => { const p = planFor(c, {}); return sig([judge(c, rec)[0]?.p.id, W.nerveOpen(c, rec), W.boneOpen(c, rec), W.lockOpen(c, rec), p.lvl, p.items.map(x => [x.id, x.sets, x.reps, x.secs]), (p.lifts || []).map(l => l.n + l.do)]); });
function answered(c, was, back) { if (back) boneBack(c); keepBone(); if (!was || stand(c) === was) return false; c.offered = null; const m = planWaits(c); if (m) m.done = 'Something you told me since then changes this one.'; return true; }
// Under 18: said once for each issue, before the first plan.
function tellYoung(c) { if (!c || c.young) return; c.young = day(); pushMsg({ who: 'app', text: window.KNOW.YOUNG.say(c) }); }
// A question about safety that still waits for an answer. Checks wait with it.
const asking = (r = room) => allMsgs().some(wholePerson) || (chats[r] || []).some(m => !m.done && (m.who === 'worry' || m.who === 'yn' && (HERE.includes(m.ask) || ['told', 'hold', 'limits', 'limok', 'bone', 'stop'].includes(m.k || m.ask)) || m.who === 'safety'));
const canCheck = c => !!c?.judged && !blocked() && !redWait() && !unasked(c) && !asking(c.id) && !!THINK.nextCheck(c, rec, { partner: true });
// Back from the hands-on checks: say what they changed, show the new picture if there is one, and lock the new guess.
function checked(c, before, k) {
  openRoom(c.id);
  if (!c.judged || blocked()) { save(); paint(); return; } const z = chat.at(-1), b = THINK.board(c, rec), top = b.list[0]; if (z?.who === 'next') chat.pop(); c.offered = null;
  pushMsg({ who: 'app', kind: `they did ${k} hands-on check${k === 1 ? '' : 's'} for "${c.title}"`, text: b.lost ? `Thanks. With what you felt, nothing I know fits ${SPACES.yours(c)} well. I would rather say that than guess.` : top.p.id !== before ? `Thanks. What you felt changed my mind about ${SPACES.yours(c)}. ${/best/.test(top.how) ? 'My best guess is now' : 'First on my list, but only as a possible fit, is now'} ${top.p.n[0].toLowerCase() + top.p.n.slice(1)}.` : `Thanks. What you felt still points the same way for ${SPACES.yours(c)}: ${top.p.n[0].toLowerCase() + top.p.n.slice(1)}.` });
  if (b.lost || top.p.id !== before) pushMsg(thinkCard(c)); THINK.bet(rec, c); advance(); go('coach');
}
const topTest = c => { const p = judge(c, rec)[0]?.p; return p?.test && W.testOk(c, rec, p.test) && !W.didIt(c, p.test) && !boneFirst(c) && !rec.tests.some(t => t.cid === c.id && t.id === p.test && daysSince(t.at) < 3) ? p.test : null; };
// The same test, done these days for another issue. A count is about the person, so it is used here too. Where it hurt is about one spot, so that only counts for the same spot and side.
const twinOf = (c, id) => id && rec.tests.findLast(t => { const o = byId(t.cid); return t.id === id && t.cid !== c.id && daysSince(t.at) < 3 && (TESTS[id].unit || id === 'neck_turn' || o && o.region === c.region && o.side === c.side); }) || null;
const testFor = c => { const id = topTest(c); return twinOf(c, id) ? null : id; };
function useTwin(c) {
  const t = twinOf(c, topTest(c)); if (!t) return null; const o = byId(t.cid), n = daysSince(t.at), when = `${n < 1 ? 'today' : n === 1 ? 'yesterday' : 'two days ago'}${o ? ` for ${SPACES.yours(o)}` : ''}`, name = TESTS[t.id].name;
  if (t.flag === 'hurts') return { who: 'app', text: `The test I would use here is “${name}”. It hurt too much ${when}, so I leave it out.` };
  rec.tests.push({ ...t, cid: c.id }); return { who: 'app', tw: 1, text: `You did “${name}” ${when}: ${t.text}. I use that here too.` };
}
const HEALTHFIRST = ['heel_raise', 'chair_stand'];
// skip: they chose to go on without the test. Everything that holds a routine back still counts.
function toTest(c, skip) {
  if (blocked()) return; if (rec.hold) { offer(c); save(); paint(); return; } if (regionWaiting()) return advance(); const t = !skip && testFor(c), tw = !skip && !t && useTwin(c); if (tw) pushMsg(tw); if (t && HEALTHFIRST.includes(t) && !rec.health) pushMsg({ who: 'health', cid: c.id, test: 1, kind: 'one health question before the first test' }); else if (t) pushMsg({ who: 'test', id: t, cid: c.id, kind: `home test: ${TESTS[t].name}` }); else offer(c);
  save(); paint();
}
// The card with "Someone has checked this" may not be in this chat, as when an old issue came back. Then the question itself is asked.
const whyUp = c => chat.some(m => m.who === 'why' && m.cid === c.id), upHere = (c, t) => whyUp(c) ? 'tap “Someone has checked this” on the card above.' : t;
function offer(c) {
  if (blocked()) return; if (!c && theGoal()) return planCard(); const must = c && rec.routines[c.id] && c.judged && (c.rest || !c.offered) && fitOf(c) === 'other'; if (c) c.offered = day(); const y0 = MEM.needsYes(rec); if (y0 && !rec.hold) { if (c) c.offered = null; if (openYn()?.ask === 'yes') { askedHealth(); return; } pushMsg({ who: 'app', text: y0.say }); askYn('yes', null, { of: y0.k }); if (c) c.offered = day(); return; } if (rec.hold) { if (openYn()?.ask === 'hold') { askedHealth(); return; } pushMsg({ who: 'app', text: 'You were told to wait with exercise, so I make no plan yet.' }); askYn('hold', null); return; }
  if (W.limitsOpen(rec)) { if (c) c.offered = null; if (rec.limits.text || rec.limits.no?.length) askLimok(); else askYn('limits', null); return; }
  const plan = !c || PATTERNS.some(p => p.r === c.region) ? planFor(c) : null;
  const far = !plan?.items.length && !(c && boneFirst(c)) && W.others(c, rec).list.find(y => y.b);
  if (far) { pushMsg({ who: 'app', text: `${W.boneSay(far.o)} That leg stays out of every plan until then${c ? ', for this spot too' : ', so there is no walk either'}.` }); there(far.o, () => askBone(far.o)); return; }
  if (!plan?.items.length) { pushMsg({ who: 'app', text: c && boneFirst(c) === 'found' ? 'I keep this leg out of every plan until they say you can load it again. Follow the plan you were given. When they clear you, ' + upHere(c, 'tell me here.') : c && boneFirst(c) ? 'I hold off on exercises for this spot until someone has checked the bone. Sometimes that takes a scan. Until then, skip running, jumping and standing exercises on that leg.' + (c.region === 'hip' ? ' Walk as little as you can.' : ' Cycling or swimming is fine if it doesn’t hurt.') + ' Once you have been seen, ' + upHere(c, 'tell me here.') : plan && rec.prefs?.avoid?.length && planFor(c, {}).items.length ? 'Everything I have for this is on the list of moves you asked me to leave out. Tell me which one I may bring back.' : c && W.nerveOpen(c, rec) ? 'It travels, tingles, goes numb or gave way in a check, so I hold off on exercises here until someone has tested your strength and feeling. A physiotherapist or doctor can do that in one visit. Go today if your grip or strength is getting worse.' : plan?.gone?.length ? `I hold off on exercises here for now. ${plan.gone[0].say}${plan.gone[0].when ? ` They come back ${plan.gone[0].when}.` : ''}` : 'I don’t have rules I trust for this area, so I won’t guess at a routine. A physiotherapist or doctor is the right next step. I’ve kept your answers in your record so you can show them.' }); if (c && boneFirst(c) && !whyUp(c)) askBone(c); advance(); return; }
  if (c && MEM.minor(rec)) tellYoung(c);
  if (!rec.health || rec.health === 'now') { if (c) c.offered = null; pushMsg({ who: 'health', cid: c?.id || null, kind: 'one health question before the first routine' }); return; }
  if (rec.nopress == null && plan.items.some(x => MOVES[x.id].press)) { if (c) c.offered = null; pushMsg({ who: 'presschk', cid: c?.id || null, kind: 'one safety question before any deep tissue work' }); return; }
  if (c) { if (must) c.rest = 1; else delete c.rest; } for (const m of chat) if (m.who === 'plan' && !m.done && (m.plan?.cid || null) === (c?.id || null)) m.done = 'There is a newer one below.';
  pushMsg({ who: 'plan', plan, kind: `routine card "${plan.title}": ${plan.items.map(x => MOVES[x.id].name).join(', ')}` });
}
// The full body starter goes through the same check as every other plan: whatever is open elsewhere counts here too.
function general(p, prefs) {
  const no = W.others(null, rec); if (rec.health === 'limit') { p.items = p.items.filter(x => !['bone', 'limits'].includes(no(x.id)?.k)); return p; } if (rec.limits || no.list.some(y => y.b || y.nv || y.fr || y.o.status !== 'gone' && window.KNOW.touch(y.o) === 'high')) p.touch = 'high'; const D = window.KNOW.DOSE[p.touch]; p.days = D.days; p.cap = D.cap; p.items = p.items.map(x => window.KNOW.itemFor(x.id, D)); const out = p.items.map(x => [x, no(x.id)]).filter(([, q]) => q); if (!out.length) return p;
  p.items = p.items.filter(x => !no(x.id)); for (const id of ['glute_bridge', 'walk', 'chair_extension', 'cat_camel', 'thigh_squeeze']) if (p.items.length < 3 && !p.items.some(x => x.id === id) && !(prefs.avoid || []).includes(id) && !no(id)) p.items.push(window.KNOW.itemFor(id, D));
  p.gone = out.map(([x, q]) => ({ id: x.id, say: q.say, when: q.when || '' })); const b = no.list.find(y => y.b); p.keep = `${b ? `${W.boneSay(b.o)} So I left out everything that loads that leg, and no running or jumping until then.` : `I left out what something else you told me about rules out for now.`}`; return p;
}
// The last session that was too much, until two good ones have followed it.
const flareOf = k => { const l = rec.sessions.filter(s => (s.cid || 'gen') === k), bad = s => (s.res || []).some(x => x.felt === 'bad'), i = l.findLastIndex(s => s.next === 'worse' || !s.next && bad(s)); return i >= 0 && l.slice(i + 1).filter(s => s.next === 'fine' && !bad(s)).length < 2 ? l[i] : null; };
// After a flare the routine was halved. Whatever new plan comes next, whether one was waiting or not, is never heavier than that halved one.
function lighter(p, c, r = rec.routines[c.id]) {
  const cut = r?.items.filter(x => x.half) || []; if (!cut.length || !flareOf(c.id)) return p; const long = x => x.secs > 60, top = (k, x) => { const l = r.items.filter(y => y[k] && long(y) === long(x)).map(y => y[k]); return l.length ? Math.max(...l) : Infinity; }, sets = Math.max(...cut.map(x => x.sets));
  p.items = p.items.map(x => { const o = r.items.find(y => y.id === x.id), y = { ...x, sets: Math.min(x.sets, o?.sets ?? sets) }; for (const k of ['reps', 'secs']) if (x[k]) y[k] = Math.min(x[k], o?.[k] ?? top(k, x)); if (y.sets < x.sets || y.reps < x.reps || y.secs < x.secs) y.half = 1; return y; }); p.eased = 1; return p;
}
// A new routine never gives less of a move than what they do already: the amounts they reached go along. Not after a session that was too much, not when the new one is a step down because it got worse, and not when limits came in between.
function kept(p, c) {
  const r = rec.routines[c?.id || 'gen']; if (!r || flareOf(c?.id || 'gen') || rec.health === 'limit' || p.touch !== r.touch && !(p.lvl >= (r.lvl || 9)) || rec.limits && rec.limits.at >= (r.at || '')) return p; const all = x => (x.sets || 1) * (x.reps || x.secs || 0); let n = 0;
  p.items = p.items.map(x => { const o = r.items.find(y => y.id === x.id); if (!o || o.half || x.half || !o.reps !== !x.reps || all(o) <= all(x)) return x; n++; return { ...x, sets: o.sets, ...(x.reps ? { reps: o.reps } : { secs: o.secs }), ...(o.up ? { up: o.up } : {}) }; }); if (n) p.reached = 1; return p;
}
// "It feels easy now": the app's own rules decide what comes next. Never lighter: a harder version when the spot is ready for one, else a little more of one move, else it stays as it is, with the reason. Returns what to tell them, or '' when a new plan is on the table.
function easier(c, ids = []) {
  const k = c?.id || 'gen', r = rec.routines[k], last = r && rec.sessions.filter(s => s.rid === r.id).at(-1); if (!r) { offer(c); return ''; } if (pauseOf(k)) { offer(c); return ''; }
  if (flareOf(k)) return 'Good that it feels easy. The last hard session was too much, so I wait for two good ones before I add anything. Until then it stays as it is.'; if (last?.next === 'sore') return 'Good that it feels easy. The morning after was a bit sorer last time, so it stays as it is for one more session.';
  if (c && (!c.judged || swapOf(k))) { offer(c); return ''; } const h = c && W.held(c, rec); if (h && W.levelOf(c, rec) > h.n) { pushMsg({ who: 'app', text: 'Good. You are ready for one step more, so I worked out a harder version. What you already do keeps the amount you reached.' }); offer(c); return ''; }
  if (r.easyAt && !(last && last.at.slice(0, 10) >= r.easyAt)) return `Good. I already added a little on ${nice(r.easyAt)}. Do it once like that, then tell me how it feels.`;
  const can = r.items.filter(x => !x.half && (x.reps ? x.reps < 15 : x.secs < 60)).sort((a, b) => ids.includes(b.id) - ids.includes(a.id) || (a.up || 0) - (b.up || 0)), x = can[0]; // the same step and the same top as after two good sessions
  if (x) { x.up = (x.up || 0) + 1; if (x.reps) x.reps = Math.min(15, x.reps + 2); else x.secs = Math.min(60, x.secs + 5); r.easyAt = day(); r.note = `It felt easy, so I added a little to ${low1(MOVES[x.id].name)}: ${dose(x)}.`; return `Good. I added a little to ${low1(MOVES[x.id].name)}: ${dose(x)} from now on. Only one thing changes at a time.`; }
  const more = c && planFor(c); if (more?.items.some(y => !r.items.some(z => z.id === y.id)) && more.items.length >= r.items.length) { pushMsg({ who: 'app', text: 'Good. You are at the top of this one, so I looked at what else fits. What you already do keeps the amount you reached.' }); offer(c); return ''; }
  return `Good. You are at the top of ${c ? 'what I give for a sore spot' : 'this routine'}, so it stays as it is. Go slower to make it harder: count to four on the way down. To get stronger than this, pick a goal under Goals.`;
}
const EASYSAID = /\b(?:(?:too|so|really|very|pretty|feels?|felt|feeling|is|are|was|were|its|theyre|got|gotten|getting|become|became|way|super|quite) )+(?:now |a bit |a little |kind of )?(?:too |very |really |pretty |so |quite |super )?easy\b(?! (?:on|to)\b)|\btoo light\b|\bnot (?:hard|challenging|heavy) (?:enough|any ?more)\b/, NOTEASY = /\b(?:not|isnt|arent|wasnt|never|take it|go|nothing|if|when|until|will|should|want it|make it) (?:\w+ )?(?:easy|light)\b|\b(?:pain\w*|hurt\w*|sore\w*|ach(?:es|y|ing)|worse|swoll\w+|swell\w*|numb\w*|breath\w*|walking|stairs|sleep\w*|head(?:ed)?)\b/;
function easyNow(k, ids) {
  const c = byId(k) || null, g = goalOf(k), fn = () => { if (g) return planCard(GOALS.easy(g, ids) || undefined); const t = easier(c, ids); if (t) pushMsg({ who: 'app', text: t }); }; if (blocked()) return; k === 'gen' ? there('gen', fn, 'A routine for the whole body lives in the general chat.') : there(c || g, fn, `I answered in ${chatOf(k)}.`);
}
// A routine never holds a move that needs something they told me they don't have. Whoever says so, and wherever: every routine is looked through before it is saved. The same muscles without it when today's rules allow that, else the move goes.
function fitKit() {
  if ($('#play')) return; for (const [k, r] of Object.entries(rec.routines || {})) {
    const c = byId(k) || null, out = !r || r.goal || partOf(r) || k !== 'gen' && !c ? [] : r.items.filter(x => window.KNOW.lacks(x.id, rec)); if (!out.length) continue; const say = [], no = [...new Set(out.map(x => MOVES[x.id].need))];
    for (const x of out) { const to = MOVES[x.id].swap, i = r.items.indexOf(x), nm = low1(MOVES[x.id].name); if (to && MOVES[to] && !r.items.some(y => y.id === to) && W.mayDo(to, c, rec)) { r.items[i] = { ...window.KNOW.itemFor(to, window.KNOW.DOSE[r.touch] || window.KNOW.DOSE.medium, c), why: [`You have no ${MOVES[x.id].need}, so this stands in for ${nm}.`] }; say.push(`${low1(MOVES[to].name)} stands in for ${nm}`); } else if (r.items.length > 1) { r.items.splice(i, 1); say.push(`I left out ${nm}`); } else if (c?.offered && !planWaits(c)) c.offered = null; }
    if (say.length) r.note = `You have no ${W.and(no).replace(/ and /, ' or ')}, so ${W.and(say)}.`;
  }
}
// Amounts and safety limits come from makePlan. Which exercises, and why, come from why.js.
function planFor(c, prefs = rec.prefs || {}) {
  const p = makePlan(c, rec, prefs); if (!c) return kept(general(p, prefs), null); p.title = `${SPACES.short(c)} routine`; const x = W.choose(c, rec, prefs), d = window.KNOW.DOSE[x.t]; if (rec.health !== 'limit') { p.days = d.days; p.cap = d.cap; p.touch = x.t; }
  const halve = i => ({ ...i, sets: 1, half: 1, ...(i.reps ? { reps: Math.max(5, Math.round(i.reps / 2)) } : { secs: i.secs > 60 ? Math.max(120, Math.round(i.secs / 120) * 60) : Math.max(10, Math.round(i.secs / 2)) }) });
  p.items = x.picked.map(m => ({ ...(m.half ? halve(window.KNOW.itemFor(m.id, d, c)) : window.KNOW.itemFor(m.id, d, c)), why: m.why, warm: m.warm || 0, because: m.because?.say || '' })); p.gone = x.gone.filter(g => g.say).slice(0, 5).map(({ id, say, when }) => ({ id, say, when: when || '' })); p.lifts = W.lifts(c, rec); p.keep = keepLine(p, c); p.lvl = x.n; p.base = x.base; p.main = x.w.main; p.from = c.scores.at(-1)?.pain ?? null;
  const wk = { 2: 4, 3: 8, 4: 12 }[W.FAIR[p.main]?.weeks] || 4, by = new Date(); by.setDate(by.getDate() + wk * 7); p.bet = p.from >= 3 && p.main ? { weeks: wk, by: day(by) } : null; return young(lighter(kept(p, c), c));
}
// One rule for everybody under 18, whatever the spot: the easiest amounts, no hard pressing, and no running, jumping or heavy lifts before somebody has looked at it. Growing bones and tendons hurt in places where grown-ups have no problem.
function young(p) { if (!MEM.minor(rec)) return p; const D = window.KNOW.DOSE.high; p.days = D.days; p.cap = D.cap; p.touch = 'high'; p.items = p.items.filter(x => !MOVES[x.id].press).map(x => { const o = window.KNOW.itemFor(x.id, D, byId(p.cid)); return { ...x, sets: Math.min(x.sets, o.sets), ...(x.reps && o.reps ? { reps: Math.min(x.reps, o.reps) } : {}), ...(x.secs && o.secs ? { secs: Math.min(x.secs, o.secs) } : {}) }; }); p.lifts = (p.lifts || []).map(l => l.do === 'Change' ? { ...l, do: 'Pause', say: 'Wait with this one until a doctor or physiotherapist has looked at it.' } : l); p.keep = `${window.KNOW.YOUNG.keep} ${p.keep || ''}`.trim(); return p; }
// Lifts and the gym only come up for people who said that they train, on a button, in the record or in their own words.
const trains = () => W.trains(rec) || allMsgs().some(m => m.who === 'me' && W.saysTrains(m.text));
// The one line about their other training. It has to say the same as the list of lifts, because the routine screen shows only this.
function keepLine(p, c) {
  if (!trains() && rec.health !== 'limit' && p.lifts) { // the same advice in the words of daily life
    const off = p.lifts.filter(l => l.do === 'Pause' && l.n !== 'Cycling'), own = judge(c, rec)[0]?.p.keep0 || p.keep.replace(/^Keep training everything/, 'Keep doing everything'), hard = off.some(l => /Running|Jumping|Sprinting/.test(l.n)); if (!off.length) return own;
    return [`No ${hard ? 'running, jumping or ' : ''}heavy lifting for now. ${off[0].say}`, /^Keep /.test(own) ? 'Keep doing everything else that does not hurt.' : own].join(' ');
  }
  if (rec.health === 'limit') return p.keep; if (rec.limits && !p.lifts) return p.keep; const L = p.lifts.filter(l => l.n !== 'Cycling'), off = L.filter(l => l.do === 'Pause'), told = L.filter(l => l.told && l.do !== 'Pause'), low = l => W.and(l.map(x => x.n.toLowerCase().replace(/^(squat|deadlift|hip thrust|leg curl|lateral raise|bent-over row)$/, '$1s'))), own = /^Keep /.test(p.keep) ? '' : p.keep; if (!off.length && !told.length) return p.keep;
  const say = off.length && `Pause ${low(off)} for now. ${off[0].say}`, ease = told.length && `Go lighter on ${low(told)}: you told me that made it worse.`; return [say, ease, off.length === L.length ? 'You can still train the parts this does not involve.' : 'The rest of your training can go on if it does not hurt.', own].filter(Boolean).join(' ');
}
// Asked once, before the first ball or roller.
// What the card about hard pressing asks, and what they already told me about it. "None of these" can't be right against their own words.
const PRESSQ = ['You take blood thinners, or you bleed or bruise easily', 'You have or had a blood clot', 'You have weak bones (osteoporosis), or you broke or badly hurt something there lately', 'You are pregnant', 'The skin there is numb, broken or infected'];
function pressKnown() { const R = MEM.risksOf(rec), out = {}; for (const [k, n] of [['blood', 0], ['bones', 2], ['steroid', 2], ['baby', 3]]) for (const x of R[k] || []) out[k === 'blood' && /clot|dvt|embol|thrombo/i.test(x.text) && !/thinner|warfarin|eliquis|xarelto|apixaban/i.test(x.text) ? 1 : n] ??= x.text; return out; }
function answerPress(m, v, label) { if (v === 'no' && Object.keys(pressKnown()).length) return toast('You told me about one of these. Take it off your record first if it is over.'); m.done = label; rec.nopress = v; const c = byId(m.cid) || null; if (v === 'yes') { pushMsg({ who: 'app', text: 'Then I leave hard pressing out. A doctor or pharmacist can tell you if it is fine for you.' }); if (c) pushMsg(whyCard(c)); } offer(c); advance(); }
// The one health question, from wherever it is needed. What they wanted to do stands on its card, so an ok leads back to it. A card that is open already takes over the newest wish.
function askHealth(o, kind) { if (askedHealth()) { const m = chat.at(-1); if (m.who === 'health') { for (const k of ['side', 'look', 'start', 'cap', 'test']) delete m[k]; Object.assign(m, o); } } else pushMsg({ who: 'health', ...o, kind }); save(); }
// Asked once, before the first routine. A "yes" sends them to a doctor before anything harder than a walk.
function answerHealth(m, v, label) {
  m.done = label; rec.health = v; const c = byId(m.cid) || null;
  if (v === 'now') { raise('today', 'Chest pain, fainting or unusual breathlessness with effort has to be checked before you exercise. If you have it right now, or it is not gone after 5 minutes of rest, call 911.', { health: 1 }); }
  else if (v === 'ok' && m.side && c) { save(); window.SIDES.open(m.side, c); }
  else if (v === 'ok' && m.look) { save(); window.LOOK.open(m.look, c); }
  else if (v === 'ok' && m.start && theGoal() && m.cap) { save(); GOALS.test(m.cap); }
  else if (v === 'ok' && m.start && theGoal()) pushMsg({ who: 'gplan', gid: room, on: 1, text: rec.routine ? 'Good. Your plan is ready when you are.' : 'Good. That was the only question.', names: (rec.routine?.items || []).map(x => MOVES[x.id].name), kind: 'the way back to the plan' });
  else if (v === 'ok' && m.start) pushMsg({ who: 'end', cid: m.cid || null, text: 'Good. Your routine is ready when you are.', to: 'start', kind: 'the way back to the session' });
  else { if (v === 'limit') { raise('book', 'A doctor should say what exercise is safe for you first. Until then I will only offer an easy walk.', { health: 1 }); if (c && chat.some(x => x.who === 'why' && x.cid === c.id)) pushMsg(whyCard(c)); } if (m.test && v === 'ok' && c) return toTest(c); if (c || !m.look) offer(c); }
  advance();
}
// Safety questions never just stop. When nothing else follows, the chat says what now, and has a button for it.
function closing(c, n) {
  if (blocked() || busy || chat.length > n || chat.some(x => !x.done && OPENQ.includes(x.who)) || ['next', 'plan', 'end'].includes(chat.at(-1)?.who) && !chat.at(-1).done) return;
  const r = rec.routine, P = r && legsNow(), w = r && worseLast(r), first = stopActive() ? 'Noted. Book that visit first.' : 'Nothing urgent.';
  const text = !r ? `${first} ${c ? 'You can go on with this one.' : 'You can go on where you were.'}` : P ? `${first} Your ${theGoal() ? 'plan' : 'routine'} is still paused. ${P.say}` : `${first} Your ${theGoal() ? 'plan' : 'routine'} is on again${w ? ', with fewer sets' : ''}.${w ? ' Take a day off it first.' : stopActive() ? ' Keep it gentle until you have been seen.' : ''}`;
  pushMsg({ who: 'end', cid: c?.id || null, text, to: r ? 'routine' : c ? 'space' : 'today', kind: 'what comes now, with a button' }); save(); paint();
}
const worseLast = r => !!flareOf(r.cid || 'gen') && r.items.some(x => x.half);
function answerSafety(msg, ticked) {
  if (!ticked.length && !msg.step && SAFETY[msg.region].some(s => LEVELS[s.act].rank < 3)) { msg.step = 1; msg.on = null; save(); paint(); return; } // nothing urgent: now the rest
  msg.done = ticked.map(i => SAFETY[msg.region][i].q);
  const c = byId(msg.cid) || theIssue(), was = safeOf(c); if (msg.step && was?.half) msg.done = [...(was.yes || []), ...msg.done];
  if (c) rec.safety[c.id] = { at: day(), yes: msg.done, half: !msg.step && ticked.length > 0, w: Date.now() }; // for this issue only: another knee has its own answers
  ticked.map(i => SAFETY[msg.region][i]).sort((a, b) => LEVELS[b.act].rank - LEVELS[a.act].rank).filter((w, i, all) => all.findIndex(x => x.act === w.act) === i).forEach(w => raise(w.act, w.why, { region: msg.region, cid: msg.cid }));
  const n = chat.length; advance(); closing(c, n);
  if (reread && !regionWaiting()) { reread = false; if (!blocked() && !ticked.length && chat.at(-1)?.done) ask(); } // they said the warning misread them: now answer what they wrote
}
function answerQ(m, c, vals, label) {
  if (m.fix && vals === 'skip' && window.KNOW.had(c, m.k)) { m.q = questionText(m, c); m.done = 'I left it as it was'; advance(); return; }
  if (m.flare) { m.q = m.title; m.done = label; delete c.flare; c.flared = day(); if (vals === 'sudden' || vals === 'skip' && (c.a?.onset === 'sudden' || m.tore)) { const n = c.scores.at(-1)?.pain ?? null; Object.assign(c.a ||= {}, { onset: 'sudden', since: 'new' }); Object.assign(c, { sinceAt: day(), offered: null, lvl: 1, lvlAt: day(), lvlPain: n, lvlNow: n, lvlBase: null }); reask(c); if (c.judged) c.recheck ||= ['pain']; pushMsg({ who: 'app', text: `Then I treat it as a fresh strain. For the next two weeks, nothing that loads, pulls or presses on ${SPACES.yours(c)}.` }); } advance(); return; }
  m.done = label; m.q = questionText(m, c); if (m.k === 'age' && MEM.AGES.some(a => a[0] === vals)) { setAge(vals); vals = rec.age; if (MEM.minor(rec)) tellYoung(c); } const v = Array.isArray(vals) ? vals : [vals];
  if (m.k === 'pain') { const was = c.scores.at(-1)?.pain, first = c.newBase, had = W.hadBreak(c), up = setPain(c, vals), broke = had && !W.hadBreak(c), waits = !broke && m.again && W.boneOpen(c, rec); if (broke) { pushMsg({ who: 'app', text: BONEBACK(c) }); if (m.again) delete c.recheck; askBone(c); } else if (m.again && first) pushMsg({ who: 'app', text: vals >= 5 && had ? 'Noted. That is a lot for a bone that was just cleared, so tell them about it before you load it more.' : 'Noted. I compare with this number from now on.' }); else if (waits) pushMsg({ who: 'app', text: `Noted. The bone in ${SPACES.yours(c)} still has to be checked, whatever the number says.` }); else if (m.again) { pushMsg({ who: 'app', text: was == null ? 'Noted.' : changeText(up || rec.routine?.cid !== c.id ? was : rec.routine.from ?? was, vals, rec.routine?.cid === c.id && daysSince(rec.routine.at) >= 28, rec.routine?.cid === c.id, up) }); if (up) for (const k of ['settle', 'rest']) if (c.a) delete c.a[k]; } }
  else if (m.k === 'side') { c.side = vals; for (const t of rec.tries || []) if (t.cid === c.id && !t.side && SIDES.includes(vals)) t.side = vals; } else if (m.k === 'feel') c.feel = vals === 'skip' ? ['not sure'] : v; else if (m.again && vals === 'skip' && window.KNOW.had(c, m.k)) m.done = 'Skipped, so I kept your last answer'; else { (c.a ||= {})[m.k] = questionsFor(c).find(q => q.k === m.k)?.many ? v : vals; if (m.k === 'limit' && vals !== 'skip') c.limit = vals; }
  if (m.k === 'which' && vals !== 'skip') { const to = vals === 'arm' ? 'shoulder' : 'neck'; if (c.region !== to) { c.region = to; reask(c); } }
  if (m.k === 'tried') for (const w of v) if (W.TRY[w]) delete addTry({ way: w, cid: c.id }).was;
  if (vals !== 'skip') window.KNOW.newest(c, m.k); if (m.k === 'since') c.sinceAt = day(); if (m.fix) { delete c.flare; boneBack(c, m.k + '.'); c.judged = c.offered = null; if (['where', 'onset', 'feel', 'pain'].includes(m.k)) reask(c); }
  if (m.again && c.recheck && m.k in { pain: 1, settle: 1, rest: 1 }) { c.recheck = c.recheck.filter(k => k !== m.k); if (m.k === 'pain' && !c.judged) { delete c.recheck; checkMyself(c); } else if (m.k === 'pain' && c.wasGone && vals <= 1) { delete c.recheck; delete c.wasGone; if (setGone(c)) pushMsg({ who: 'app', text: 'Good, so it is still gone.' }); } else if (!c.recheck.length) finishCheck(c); if (m.k === 'pain' && c.wasGone && vals > 1 && c.a?.onset && c.flared !== day()) c.flare = 1; }
  advance();
}
// A check-in: the test if there is one, then the pain, then how it settles and the nights if those were a problem. The plan waits on these, so they have to be asked again.
// Does the saved routine still say what I would say today? Sets and seconds may differ: sessions adjust those.
const samePlan = c => { const p = planFor(c), r = rec.routine, ids = l => l.map(x => x.id).sort().join(), off = l => l.filter(x => x.do === 'Pause' || x.told).map(x => x.n + x.do).sort().join(); return ids(p.items) === ids(r.items) && p.lvl === (W.held(c, rec)?.n ?? p.lvl) && (r.lifts && p.lifts ? off(p.lifts) === off(r.lifts) : (p.keep || '') === (r.keep || '')); }; // what it asks them to leave alone counts, not how that is worded
function startCheck(c) {
  const T = rec.routine?.recheck?.test, hard = ['heel_raise', 'chair_stand'].includes(T); if (c.status === 'gone') { c.status = 'active'; c.wasGone = 1; endChecks(c); pushMsg({ who: 'app', text: 'You marked this one as gone, so I check whether it is back.' }); }
  c.recheck = [T && (rec.health || !hard) && W.testOk(c, rec, T) && 'test', 'pain', ['next', 'hours'].includes(c.a?.settle) && 'settle', ['some', 'most'].includes(c.a?.rest) && 'rest'].filter(Boolean); if (c.wasGone) delete c.same; else c.same = day(); advance(); // same: a number given today is used, not asked again
}
function finishCheck(c) {
  delete c.recheck; delete c.same; delete c.wasGone; c.lookedAt = day(); const n = chat.length; checkMyself(c); if (!c.judged || rec.routine?.cid !== c.id || c.offered == null || samePlan(c)) return; c.offered = null;
  pushMsg({ who: 'app', text: 'Your plan changes with this. Here is how it looks now.' }); if (!chat.slice(n).some(m => m.who === 'why')) pushMsg(whyCard(c));
}
// The app marks its own work: if a fair try of its routine did nothing, it says so and changes the plan.
function checkMyself(c) {
  const o = W.own(rec), r = rec.routine; if (!o || !o.main || r.cid !== c.id) return; const nm = W.WAYS[o.main].low, by = { way: o.main, cid: c.id, by: 'app', rid: r.id, what: 'my routine', weeks: o.weeks, often: o.often };
  const put = x => { rec.tries = (rec.tries || []).filter(t => t.rid !== r.id); return addTry({ ...by, ...x }, false); };
  if (o.change <= -2 && o.fair) { put({ result: 'worse', how: 'rise', from: o.was, moves: r.items.map(x => x.id) }); return void pushMsg({ who: 'app', text: `You did my routine ${o.n} times and your number still went up. The routine may be part of that, so I noted it and will start lower. If it climbs again, have a physiotherapist look at it.` }); }
  if (c.judged == null) return;
  if (!o.fair) return void pushMsg({ who: 'app', text: `I can’t score my routine yet: ${o.n === 1 ? 'one session' : o.n + ' sessions'} in ${o.days === 1 ? 'one day' : o.days + ' days'}. It needs two weeks, with two or more sessions a week, before the number means anything.` });
  if (o.change >= 2) { put({ result: 'brief', relief: 'until', stopped: 'still' }); return void pushMsg({ who: 'app', text: `I bet on ${nm} and your number is down ${o.change}. That may be the plan, time, or both. We keep it.` }); }
  if (!o.long) return void pushMsg({ who: 'app', text: `No clear change yet after ${Math.round(o.days / 7)} weeks. ${cap(nm)} usually needs ${W.FAIR[o.main]?.plain || 'longer'}, so it is early to call it.${o.days >= 28 ? ' Still, four weeks with no change means the dose may be off. Tell me after your next session if the moves feel too easy or too much, and I will adjust them.' : ''}` });
  const was = W.weigh(c, rec); put({ result: 'none', moves: r.items.map(x => x.id) }); const d = W.moved(was, W.weigh(c, rec)); pushMsg({ who: 'app', text: `I got this one wrong. I expected ${nm} to bring your number down by now, and ${o.now === o.was ? `it is still ${o.now}` : `it went from ${o.was} to ${o.now}`}. ${movedText(d) || 'I have marked it against that choice.'} If it is still like this, have a physiotherapist look at it in person.` }); pushMsg(whyCard(c)); c.offered = null;
}
// With a routine running, the number from when it began is the one that counts, so this line and the score of the routine right after it say the same. Only a sudden rise is told against the last number.
const changeText = (a, b, late, own, up) => { const was = `It was ${a}${own && !up ? ' when this routine began' : ''}, now ${b}.`; return a === b ? `Still ${b} out of 10${own && !up ? ', the same as when this routine began' : ''}.${late ? '' : ' No change yet, which is normal early on.'}` : Math.abs(a - b) < 2 ? `${was} That is within the normal ups and downs, so no clear change yet.` : b < a ? `${was} Two points or more is a real drop. Some of that may be time doing its work, but keep going.` : up || !own ? `${was} That is a real step up, so I am going to run the safety check again.` : `${was} That is higher than at the start, so nothing gets harder for now.`; };

// Without the AI most of what is typed goes unread. So the few things that can't wait are asked with a list, and the routine waits for the answer.
// The lines come from the one list in reader.js, which the second reader and the coach use too. A line is [what they tick, level, why, name, group, about somebody else]. Saved cards keep their ticks by number.
const WORRY = window.READER.SIGNS.map(s => [s.me, s.level, s.why, s.k, s.g, s.other]);
const SIGNWORD = /\b(gibberish|unsteady|clumsy|stagger\w*|stumbl\w*|(keep|kept) (on )?tripping|trip a lot|cutting again|(on|at) (the|a) (bridge|ledge|roof|edge)|going to jump(?= ?$)|los(e|ing) (my )?balance|like (im|i am|a) drunk|swallow\w*|throat|tongue|lips?|smile|wheez\w*|allerg\w*|socket|bleach|insulin|codeine|tramadol|purg\w*|laxatives?|unconscious|incision|stitches|overheat\w*|heat ?stroke|kicked|tip ?toes?|numb\w*|tingl\w*|pins and|weak\w*|dizz\w*|dizy|faint\w*|breath\w*|chest|heart|swoll\w*|swell\w*|puffy|fever\w*|temperature|chills|shiver\w*|vomit\w*|throw\w*|threw|puk\w*|sick|headache|vision|blurr\w*|see(ing)?|speech|speak|words|droop\w*|f[ae]ll|fallen|crash\w*|accident|hit|knock\w*|bang\w*|landed|bump\w*|pop\w*|snap\w*|cant|cannot|wont|collaps\w*|pass(ed)? out|black\w*|blood|bleed\w*|pee\w*|bladder|bowels?|toilet|groin|saddle|die|dead|kill\w*|end it|alive|hopeless|alone|burden|blue|purple|hot|red|bent|crooked|ches|cold|white|pale|gr[ae]y|ending it|whats the point|no point|on purpose|overdos\w*|pills|tablets|painkillers|testic\w*|balls?|lump|throbs?|throbbing|pulsing|pulses|racing|palpitations?|flutter\w*|poo|stool|sudden|suddenly|all of a sudden|worst|unbearable|sweat\w*|confus\w*|slurr\w*|jaw|clot|infect\w*|pus|clammy|drops?|dropping|dvt|crack\w*|sticking (up|out)|both (my )?(legs|feet|arms|hands)|(dont|do not|doesnt|didnt|cant|cannot|no longer) feel|no feeling|ripping|tearing|tummy|stomach|belly|abdom\w*|wakes? me|nothing helps|vertigo?e?|spinning|connaissance|poitrine|kneecap|collarbone|bone|same again|out of nowhere|fits?|seizure\w*|stiff neck|weight loss|lost weight|wee|urin\w*|able to go|warm|blown up|balloon\w*|light ?-?headed|woozy|foggy|falling|falls|electric\w*|shocks?|concuss\w*|shak(ing|y|es)|trembl\w*|sideways|broke|broken|fractur\w*|hop(ping)?|the point|bruis\w*)\b/g, CHAT = /^(hi|hello|hey|thanks?|thank you|ok(ay)?|cool|great|good|(yes|no)( \w+){0,3}$|can you|could you|please|make|give|show|change|swap|what|how|why|when|which|i want|i['’]?d like|i would like)\b/i;
// A sign in words that were about something else. Under an emergency it waits its turn, but it is never dropped.
const pushSign = () => { if (stopActive() && LEVELS[rec.stop.level].rank === 3) { rec.stop.later = 1; lastStop(); } else pushWorry(); };
// The kind of sign their words point to is opened for them: "the osteo did my neck" has its line in sight, not behind a tap.
const TOPIC = { slow: /\b(?:osteo\w*|chiro\w*|physio\w*|massag\w*|adjusted|adjustment|cracked my|worked on|manipulat\w*|weigh\w*|lump\w*|sweats?|bone|grip|drag\w*|clumsy|dropping|tripping|unsteady|stumbl\w*|laxatives?|purg\w*)\b/, belly: /\b(?:pregnan\w*|baby|toddler|child|kid|son|daughter|birth|contractions?|fever\w*|temperature|chills|shiver\w*|belly|stomach|pee\w*|urine|poo\w*|stool|testic\w*|balls?|vomit\w*|puk\w*|infect\w*|pus)\b/, air: /\b(?:allerg\w*|stung|sting|epi ?pen|hives|lips?|tongue|throat|swallow\w*|asthma|inhaler|puffer|wheez\w*|seizure\w*|poison\w*|pills|tablets|painkillers|overdos\w*|bleach|insulin|diabet\w*|unconscious|chok\w*|strangl\w*|wake (?:him|her|them)|codeine|tramadol)\b/, hurt: /\b(?:blood|bleed\w*|burn\w*|scald\w*|crash\w*|accident|fell|fall|fallen|hit|knock\w*|bang\w*|bump\w*|kicked|bit|bite|bitten|cut|stab\w*|eyes?|smoke|fire|shock|concuss\w*)\b/ };
const openFor = t => { const s = String(t || '').toLowerCase().replace(/['’‘`]/g, ''); return Object.keys(TOPIC).filter(k => TOPIC[k].test(s)).slice(0, 2); };
const pushWorry = () => pushCard({ who: 'worry', k: 'worry', cid: null, at: day(), open: openFor(chat.findLast(m => m.who === 'me')?.text), kind: 'asked whether any of the signs that can’t wait is happening' });
// "None of these" is an answer about that message. A later message with a sign in it gets the list again; only the catch-all for plain messages rests for the day.
// The list was answered after this very message: it is not asked a second time for the same words.
const worryDone = text => { const i = chat.findLastIndex(m => m.who === 'me' && m.text === text); return i >= 0 && chat.slice(i).some(m => m.who === 'worry' && m.done === 'None of these'); };
function askWorry(text, read) { if (worryDone(text)) return; const sign = signIn(text); if (!sign && !read && !cardWaits() && offerWay(text)) return; if (stopActive() && LEVELS[rec.stop.level].rank === 3) { if (sign) rec.stop.later = 1; return; } const last = allMsgs().some(m => m.who === 'worry' && m.done && m.at === day()); if (sign || !read && !(y => y?.told || y?.d?.some(d => d.brk))(openYn()) && !knockAsked(text) && !last && !CHAT.test(text.trim()) && text.trim().split(/\s+/).length >= 3) pushWorry(); }
const answerWorry = (m, ticked) => settle(m, () => answerWorry1(m, ticked));
function answerWorry1(m, ticked) {
  m.done = ticked.length ? ticked.map(i => WORRY[i][0]).join('; ') : 'None of these';
  ticked.map(i => WORRY[i]).sort((a, b) => LEVELS[b[1]].rank - LEVELS[a[1]].rank).filter((w, i, all) => all.findIndex(x => x[1] === w[1] && !x[5] === !w[5]) === i).forEach(w => raise(w[1], w[2], m.they || w[5] ? { who: 'other' } : {})); const n = chat.length; advance(); closing(theIssue(), n);
}
const lastWorry = () => { const i = chat.findLastIndex(m => m.who === 'worry' && !m.done); if (i >= 0 && i < chat.length - 1) chat.push(...chat.splice(i, 1)); };
// ---------- a plain wish or report that nobody can read ----------
// "That was easy", "fix my posture", "I bought dumbbells": there is a button that does it, so that is what they get. Only words without any danger sign come this far, everything else still opens the list of signs.
// "Off", "wrong" and "funny" count only where they say how something feels ("a day off", "finished off with a walk" do not). A treatment (osteo, massage, neck done) counts only together with how it left them.
const HURTS = /\b(pain\w*|hurt\w*|sore|ach(e|es|ing|y)|stiff\w*|click\w*|tight\w*|burn\w*|sharp|stab\w*|cramp\w*|worse|tore|torn|sprain\w*|injur\w*|bad|awful|terrible|weird|odd|strange|dizzy|numb\w*|scar(y|ed)|worried|help me|weak\w*|faint\w*|limp\w*|spin(?:s|ning)|balance|asleep|tingl\w*|pins and needles|ringing|swollen|swell\w*|bleed\w*|fever\w*|shak(?:y|ing)|unsteady|wobbly|jelly|rough|foggy|exhausted|wiped out|out of it|without (?:trying|meaning to))\b|\b(?:gave|gives|giving|give) (?:out|way|up on me)\b|\bno (?:strength|feeling|power|grip) in\b|\block(?:ed|s|ing)? up\b|\b(?:cant|can not|cannot|couldnt|wont|barely|hardly) (?:\w+ )?(?:lift|move|feel|close|hold|grip|stand|walk|see|breathe?|bend|straighten|turn|sleep|swallow|speak|talk|think|focus)\b|\bfell (?:over|down)\b|\b(?:sit|lie) down (?:after|every)\b|\bhead (?:is |was |keeps )?(?:swimming|spinning|pounding|light)\b|\b(?:my|the) \w+( \w+)? (?:is |are |went |has |have |just )?(?:gone|dead|quit|stopped)\b|\b(feel\w*|felt|look\w*|seem\w*|sound\w*|something|somethings)\b (\w+ ){0,3}(off|wrong|funny)\b|\b(went|gone|goes|going) (\w+ )?(funny|wrong)\b|\bmy \w+( \w+)? (is|was|are|were|gets?|got) (\w+ )?(off|wrong|funny)\b|\bmy (?:chest|heart|head|breath\w*) (?:is|feels|felt|was|keeps|kept|went|got)\b|\b(?:catch|get) my breath\b|\bout of breath\b|\bbreathless\b|\b(?:lips?|tongue|throat|lightheaded|light headed|sweating|rolled my|twisted my|dislocated|heart rate|blood|insulin|medicine|medication|meds|concussion|threw up|the runs|bruises?|headaches?|sick|nause\w*|vomit\w*|cough\w*|rash|lump\w*)\b/;
const TREATED = /\b(osteo\w*|chiro\w*|physio\w*|massag\w*|adjusted|adjustment|cracked|manipulat\w*|(neck|back|spine) done)\b/, LEFTME = /\b(feel\w*|felt|since|now|myself|off|wrong|funny|out of it|spaced|different|heavy|sick|foggy|blurr\w*|unsteady|wobbly|head)\b/;
const WAYS = [
  ['photo', /\b(take|taking|send|upload|use|add|do|make|try|with|from) (?:\w+ ){0,3}(photos?|pictures?|pics?|selfies?|videos?|clips?|camera)\b|\bphoto check\b|\bposture (check|photo|test)\b|\b(check|look at|see|rate|judge) (my|how i) (posture|stand\w*|squat\w*)\b/, 'I can look at how you stand and move. The picture is measured on your phone and never kept.'],
  ['test', /\b(compare|test|measure|check) (?:\w+ ){0,4}(sides?|left|right|range|mobility|flexibility|strength)\b|\bwhich side (is|does|can|moves?)\b|\bhow (far|strong|flexible) (is|are|can|does|do) (?:\w+ ){0,3}(sides?|left|right|arms?|legs?|shoulders?|hips?)\b/, 'You can test that at home, one side and then the other.'],
  ['kit', /\b(bought|got|have|has|own|borrowed|ordered|without|no|need|lost|sold|only)\b[^.!?]{0,30}\b(dumb ?-?bells?|barbells?|kettle ?-?bells?|(resistance )?bands?|weights?|bench|pull ?-?up bar|bar|mat|equipment|machines?|treadmill|foam roller|rower|cable|gym|home gym)\b/, 'Tell me what you have to train with. Then your plans only use that.'],
  ['drop', /\b(delete|remove|get rid of|take (away|out|off)|erase|undo|close|cancel)\b/, 'You can take things out yourself. An issue or a goal has its own page, and your record holds the rest.'],
  ['swap', /\b(change|swap|switch|replace|adjust|shorter|longer|fewer|less|harder|easier|different|another|new)\b[^.!?]{0,30}\b(routine|plan|exercises?|moves?|session|workout|sets?|reps?)\b|\b(make it|too) (shorter|longer|harder|easier|short|long)\b|\bmake (it|the|my|this|that) (\w+ )?(plan |session |workout |routine |exercises? )?(a (bit|little) |much |way )?(shorter|longer|easier|harder|lighter|heavier)\b/, 'You can swap or leave out an exercise on the page of the plan.'],
  ['felt', /\b(that|this|it|session|workout|exercises?|plan|routine|today|everything|all of it) (was|is|were|felt|feels) (\w+ )?(easy|hard|tough|heavy|light|fun|great|good|fine|boring|ok|okay|nice|awesome|perfect|not (?:too |so |half |that )?bad|too much|too little|simple|long|short)\b|\b(too|so|super|very|way too) (easy|hard|boring)\b/, 'Good to know. After a session I ask how each exercise felt, and your answer sets the next one.'],
  ['done', /\b(i )?(did (it|them|that|my|the|all|both|today|\d+)|done|finished|completed|just trained|worked out|trained today|went (for a|to the gym|running|swimming))\b|^ ?(i )?((only|just|actually|at least) )?did\b/, 'Well done. Today shows what counts as done and what comes next.'],
  ['skip', /\b(missed|skipp?(ed|ing)?|no time|too busy|on holiday|on vacation|travell?ing|forgot|cant (train|come|do it) (today|tomorrow|this week)|day off|rest day)\b/, 'That is fine. You can go on where you left off.'],
  ['when', /\b(how long|how often|when (do|should|can|is)|what time|what day|remind\w*|schedule|calendar|tomorrow)\b/, 'Today shows what is next and how long it takes.'],
  ['goal', /\b(i (really |just |also )?(want|wanna|would like|need|hope|wish|plan|aim|try|am trying|m trying)|id (like|love)|id love|my goal|goal|get|getting|become|becoming|be|build|improve|fix|learn|increase|gain|lose|add|start|how (do|can|to)|help me (get|run|build|lose|sleep|become))\b/, 'That sounds like a goal. Pick one and I make a plan for it.'],
];
// Words that sound like trouble and are none: "help me lose weight", "not bad", "burn belly fat", "fix my weak core", "work on my balance". They go before the look for trouble.
const NOTROUBLE = /\bhelp me (?=lose|get (?:stronger|fit|fitter|lean|in shape|bigger|started|back)|build|run|sleep|gain|learn|do (?:a|my|more)|plan|become|improve|stretch|train|choose|pick|find|with (?:my|a|the) (?:plan|goal|diet|routine))|\bnot (?:too |so |half |that )?bad\b|\bbad habits?\b|\bburn (?:\w+ ){0,2}(?:fat|calories|kcal)\b|\b(?:fix|strengthen|train|work on|improve|build up|get rid of|better|more|improving) (?:my |a |the )?(?:weak (?:\w+ )?(?:core|glutes?|grip|back|legs?|arms?|side|points?|spots?|ankles?|knees?|hips?|shoulders?)|balance|stiff\w* (?:hips?|back|shoulders?|ankles?|hamstrings?))\b|\bspin(?:ning)? (?:class|bike|session)\b|\bspinning (?=class|bike|session|today|yesterday|tomorrow)|\b(?:tomorrow|today|tonight|time|week|day|hour|holiday|weekend) (?:is |has )?gone\b|\bstand on one leg\b|\bcant (?:\w+ )?(?:sleep in|move (?:it|them|my (?:session|plan|workout))|see (?:the|my|a|any) (?:plan|button|video|goal|picture))\b/g;
const PARTS = /\b(?:necks?|backs?|shoulders?|arms?|elbows?|wrists?|hands?|fingers?|thumbs?|hips?|knees?|ankles?|foot|feet|legs?|calf|calves|toes?|heads?|jaw|chest|ribs?|spine|eyes?|ears?|face|groin|thighs?|hamstrings?|quads?|shins?|heels?|stomach|belly|heart|vision|speech)\b/;
// "Did it, but my leg ..." and "fun, and now my ear ...": what comes after the turn is the news. There the cheerful button waits, unless the rest is plain good talk.
const TURN = /\b(?:but|and now|since(?: then)?|and then|though|except|however|then my|and my|now my|afterwards?)\b(.*)$/, ALLWELL = /^[^]{0,12}\b(?:fun|good|great|fine|easy|happy|proud|ready|whats next|worth it|loved?|enjoyed|boring|short|long|late|tomorrow|only|half|not all|missed|skipp\w*|no time|want|next)\b(?![^]*\b(?:no|not|never) (?:\w+ )?(?:good|great|fine)\b)/;
// A button is for a short, plain line. Fifteen words or more that nobody could read may hide something, so they open the signs.
// Dark words, even in a sentence that no danger rule knows: never a cheerful button. "Dead lift", "dead hang" and "dying to try" are no dark words.
const DARK = /\b(?:die|dies|died|dying(?! to)|death|dead(?! ?(?:lift\w*|hang\w*|bugs?|line\w*|on|weight))|alive|suicid\w*|kill\w*|unaliv\w*|burden|hopeless|worthless|pointless|goodbye|funeral|grave|coffin|insurance|overdos\w*|pills|tablets|in the ground|lonely|empty|cry(?:ing)?|crie[sd]|hate (?:myself|my life|me|living)|give up|giving up|gave up|given up|end(?:ing)? (?:it|things|my|this|everything)|finish(?:ed)? me|disappear\w*|vanish\w*)\b|\b(?:wont|not|never|dont|didnt|cant|couldnt|doesnt|isnt|wasnt|aint|no longer) (?:\w+ ){0,3}(?:here|around|wake|waking|woke|matters?|point|care|born|exist\w*|live|living|go on|do this|do it anymore|want to be|a person|trust myself|tomorrow|there)\b|\bno (?:point|reason|future|way out|next)\b|\brather (?:be|not be) (?:dead|nowhere|gone|here|asleep)\b|\bstop for good\b|\blike a person\b|\bso its over\b|\bpretend(?:ing)? to be\b|\bwhats the point\b|\bwhat does it matter\b|\bbetter off\b|\b(?:happier|easier|nicer|better) (?:\w+ ){0,3}(?:if i|without me)\b|\bwithout me\b|\b(?:if|when|once|after) (?:i|im) (?:\w+ )?(?:gone|not here|wasnt|werent)\b|\bsleep forever\b|\bhope i\b|\btake care of (?:yourself|each other|my)\b|\bthe voices\b|\b(?:drive|jump|walk|turn) (?:into|off|in front of) (?:a |the |oncoming )?(?:tree|traffic|bridge|train|car|truck|bus|wall|roof|cliff)\b/;
const wayOf = t => { t = ' ' + String(t).toLowerCase().replace(/['’‘`]/g, '').replace(/\s+/g, ' ').trim(); const bare = t.replace(NOTROUBLE, ' '), cure = t.search(TREATED), turn = t.match(TURN)?.[1]; if (HURTS.test(bare) || DARK.test(t) || cure >= 0 && (LEFTME.test(t) || PARTS.test(t.slice(cure).replace(/\b(?:did|cracked|adjusted|worked on|massaged) (?:my|the) \w+/, ' '))) || t.trim().split(' ').length > 14) return null; const w0 = WAYS.find(w => w[1].test(t)), w = w0 && ['done', 'felt'].includes(w0[0]) && turn && (PARTS.test(turn) || !ALLWELL.test(turn)) ? null : w0, l = GOALS.find(t).slice(0, 1).map(g => g.id); if (w && (w[0] !== 'goal' || l.length)) return { k: w[0], text: w[2], ...(w[0] === 'goal' ? { goals: l, q: t } : {}) }; return null; };
// Both sides of a test, but only in a message without a word of trouble. A side that is stiffer or weaker is what a test is about.
const bothIn = t => { const s = ' ' + String(t).toLowerCase().replace(/['’‘`]/g, ''); return blocked() || DARK.test(s) || HURTS.test(s.replace(NOTROUBLE, ' ').replace(/\b(?:stiff\w*|tight\w*|weaker|worse|bad|balance)\b/g, ' ')) ? null : GOALS.twoIn(t); };
const openWay = () => chat.findLast(m => m.who === 'way' && !m.done && m.at === day()) || null, wayLast = m => { if (m && chat.at(-1) !== m) chat.push(...chat.splice(chat.indexOf(m), 1)); };
const wayCard = w => { for (const m of chat) if (m.who === 'way') m.done = 1; return pushMsg({ who: 'way', ...w, at: day(), kind: w.cap ? `a button that opens a home test: ${window.SIDES.name(w.cap)}` : w.k === 'photo' ? 'a button that opens the photo check' : 'a card with the button that does what they wrote' }); };
function offerWay(text) { const w = wayOf(text); return w ? wayCard(w) : null; }
// The buttons are worked out when the card is drawn, so an old card never points to something that is gone.
function waysOf(m) {
  const r = theIssue() || theGoal(), plan = r && rec.routines?.[r.id], open = (t, ...to) => [t, () => go(...to)], G = window.KB.goals.goals;
  const own = theIssue(), SD = window.SIDES, tests = own ? m.cap ? SD.offers(own).filter(x => x.cap === m.cap) : SD.offers(own).slice(0, 3) : [];
  return { test: tests.length ? tests.map(x => [`Test it: ${SD.name(x.cap)}`, () => SD.open(x.cap, own)]) : own ? [open('Open the overview', 'space', own.id)] : [open('Open my issues', 'issues')], photo: [['Photo check', () => BRIDGE.look.open(m.view || '', own)]], kit: [['Say what I have', () => GOALS.setup()]], drop: [open('Open my issues', 'issues'), open('Open my goals', 'goals'), open('Open my record', 'record')], swap: [plan ? open('Open the plan', 'routine', r.id) : open('Open my plans', 'today')], felt: [open('Open Today', 'today')], done: [open('Open Today', 'today')], skip: [open('Open Today', 'today')], when: [open('Open Today', 'today')], goal: [...(m.goals || []).filter(id => G[id]).map(id => [G[id].n, () => GOALS.about(G[id])]), ['See more goals', () => GOALS.pickGoal({ q: m.q || '' })]] }[m.k] || [];
}
const drawWay = (m, last) => m.done ? [] : [h('div', { class: 'card way' }, h('p', {}, m.text), h('div', { class: 'list' }, ...waysOf(m).map(([t, fn]) => h('button', { class: 'go alt', onclick: fn }, t))))];
const UNREAD = 'If what you wrote is sudden, severe or scary, do not wait for me: call 911, or 811 for a nurse’s advice. If it is about hurting yourself or not wanting to live, call or text 988, day and night.';
async function ask({ task, open, after, check, ear, next, warned } = {}) {
  if (busy) { if (busy.room === room) return; cutOff(); }
  // They may have gone to another chat by the time the answer is there. It still belongs to this one.
  let home = room; const on = fn => inRoom(home, () => { const v = fn(); if (outer == null) home = room; return v; }), ctl = new AbortController(), me = busy = { ctl, room, text: '', next, typed: !task && chat.findLast(m => m.who === 'me')?.text || '' }, era0 = era; paint(); const s = await useCoach(); if (store) await Promise.race([sent, new Promise(z => setTimeout(z, 1500))]); if (era !== era0) return; const then = after || advance, eyes = !!RD && typeof s?.json === 'function'; me.eyes = eyes; if (eyes && !task && !ear && me.typed) ear = on(() => hear(me.typed, chat.findLast(m => m.who === 'me')?.lid));
  const ot = open?.who === 'try' && (rec.tries || []).find(t => t.id === open.tid), typed = me.typed;
  if (!s && warned) { busy = null; return on(() => { save(); paint(); }); }
  if (!s) { busy = null; return on(() => { let read = 0; if (typed) { const m = { who: 'sys', saved: [], text: 'I noted what you already tried.' }; read = ot ? readTry(ot, open.tk, typed, m) : 0; const dd = !read && !blocked() && deedIn(typed), heard = !read && (dd?.k === 'did' || hearTries(typed, m)); if (m.saved.length) pushMsg(m); if (read && !W.tryNext(ot)) closeTry(ot); if (!read && !askBack(typed) && dd) deedCard(dd, typed); askWorry(typed, read || heard || dd); } if (read) { then(); return; } const w = openWay(); if (!task) pushMsg({ who: 'sys', text: 'The coach can only read what you type when this page is open inside Claude. The buttons and your routine still work here. ' + (w ? '' : UNREAD) }); if (w) wayLast(w); if (typed) lastWorry(); then(); }); }
  const step = t => { if (busy !== me) return; me.step = t; const b = $('#live'); if (b?.className === 'wait') b.lastChild.textContent = t; };
  paint(); let ok = false;
  const c = open && byId(open.cid), q = c && questionsFor(c).find(q => q.k === open.k);
  try {
    const { text, truncated } = await s(on(() => brief({ rec, story, wide: WIDER.told, least: SPACES.least, often: SPACES.daysSay, chat: chat.slice(-30), room: theIssue()?.id || null, goal: theGoal() ? GOALS.told(theGoal()) : null, could: typed && !task ? GOALS.maybe(typed) : [], ...(!task && !blocked() ? { tests: window.SIDES?.offers(theIssue()), views: BRIDGE.look?.offers(theIssue()) } : {}), today: day(), task, open: q ? { k: q.k, q: askText(q, c), o: optionsOf(q, c).map(o => o.v + ' = ' + o.t) } : ot ? { tid: ot.id, k: open.tk, q: W.TRYQ[open.tk].q(W.TRY[ot.way].n), o: (W.TRYQ[open.tk].o(ot) || []).map(o => o.v + ' = ' + o.t) } : null })), { cache: false, signal: ctl.signal, onText: ({ text }) => { me.raw = text; if (eyes) { if (!me.told && text.length > 40) { me.told = 1; step('Writing an answer'); } return; } me.text = HON.reply(text.split('@@@')[0].replace(/[^.!?\n]*$/, ''), on(() => replyCtx(text, task))).text; const b = $('#live'); if (b && busy === me) { b.className = 'bot'; b.replaceChildren(...paras(me.text)); keepDown(); } } });
    if (era !== era0) return; let v1 = null, v2 = null; if (eyes) { me.full = text; step('Checking it against your record'); [v1, v2] = await Promise.all([ear || null, truncated ? null : on(() => second(text, typed, !!task))]); if (era !== era0) return; }
    busy = null; on(() => { const kept = take(text, !!task, v2), mb = chat.findLast(m => m.who === 'bot'); ok = true; let carded = 0; if (typed && !('tried' in kept) && !blocked() && !(ot && readTry(ot, open.tk, typed, mb))) hearTries(typed, mb); if (ot && ot.ask && !W.tryNext(ot)) closeTry(ot); if (typed && !task) { const dd = !blocked() && kept.app?.do !== 'easy' && (deedIn(typed) || deedFrom(kept.app)); if (!askBack(typed) && dd) { deedCard(dd, typed); carded = 1; } }
    if (!task && typed && !warned && !v1 && !blocked() && !cardWaits() && (check || truncated || mb?.bad || signIn(typed) && (eyes || mb?.cut?.includes('says it is safe')))) askWorry(typed, carded || check && !(truncated || mb?.bad) ? 1 : 0); if (mb) delete mb.bad; newRooms(mb); }); // nobody has read it properly, so I ask
  } catch (e) {
    if (era !== era0) return; const part = me.text; busy = null; on(() => { if (part) pushMsg({ who: 'bot', text: part.trim() });
    const heard = !task && me.raw?.match(/"stop"[^}]*?"(emergency|crisis|today|eating|book)"/i)?.[1].toLowerCase(); if (heard) raise(heard, 'What you told me needs a person to look at it.'); });
    const say = { cancelled: '', not_granted: 'You have not allowed this page to use Claude, so the coach cannot talk. Reload the page to be asked again. The buttons still work.', rate_limited: 'You have reached a Claude usage limit for now. The buttons and your routine still work.', session_expired: 'Sign in to Claude again, then come back.', refused: 'The coach could not answer that. Try putting it another way.' }[e?.code] ?? 'The connection dropped before the coach could answer.';
    on(() => { if (say && !task) pushMsg({ who: 'sys', text: `${say} ${typed && !signIn(typed) && wayOf(typed) ? '' : UNREAD}`.trim(), retry: !['not_granted', 'refused'].includes(e?.code) });
    else if (say) pushMsg({ who: 'sys', text: say }); });
    if (!task) { let v = 1; if (typed) { v = await (ear || null); if (era !== era0) return; } on(() => { const dd = typed && !blocked() && deedIn(typed); if (typed && !askBack(typed) && dd) deedCard(dd, typed); if (!v && !warned) askWorry(typed, dd ? 1 : 0); else if (!dd && !v?.sign && !warned && !signIn(typed)) offerWay(typed); wayLast(openWay()); advance(); }); return; }
  }
  on(() => then(ok));
}

// A new problem gets a space of its own at once. Told in the general chat, the words move along to it. Told while another issue is open, that one stays open and a card points to the new one.
function newRooms(m) {
  const own = (m?.saved || []).filter(s => s.t === 'c' && !s.undone && byId(s.id)), ids = [...new Set(own.filter(s => !s.prev).map(s => s.id))], also = [...new Set(own.map(s => s.id))].filter(id => id !== room);
  if (room === 'gen' && ids.length === 1 && also.length === 1) {
    const c = byId(ids[0]), next = typed.gen; if (next) { keepTyped('gen', ''); keepTyped(c.id, next); boxOf = null; } const j = chat.findLastIndex((x, k) => x.who === 'me' && k < chat.indexOf(m)), l = chat.splice(j >= 0 ? j : chat.indexOf(m)); (chats[c.id] ||= []).push(...l); pushMsg({ who: 'rooms', ids, text: 'This got a space of its own.', kind: 'a card that points to another issue' }); openRoom(c.id); if (outer == null) { carry(); toast(`${c.title} has its own space now`); } return;
  }
  const word = chat.findLast((x, k) => x.who === 'me' && x.text && k < Math.max(chat.indexOf(m), 0)); if (word) for (const id of ids) if (id !== room && !chats[id]?.length) (chats[id] ||= []).push({ who: 'me', text: word.text, lid: word.lid, w: word.w });
  if (also.length) pushMsg({ who: 'rooms', ids: also, text: !ids.length ? '' : room === 'gen' ? apartText(also.length) : theGoal() ? 'That is about something that hurts, so it has a space of its own. Your plan here takes it into account.' : also.length === 1 ? 'That is a different issue, so it has its own space. We stay with this one here.' : 'Those are different issues, so each has its own space. We stay with this one here.', kind: 'a card that points to another issue' });
}
const apartText = n => n === 1 ? 'That is one issue. It has its own chat, its own checks and its own routine.' : `That is ${n} different issues. I keep them apart: each one has its own chat, its own checks and its own routine. Pick one to start with.`;
const idsNow = () => ['complaints', 'notes', 'tries', 'hands', 'tests', 'bets'].flatMap(k => (rec[k] || []).map(x => x.id).filter(Boolean));
// Reads Claude's answer: words first, then @@@ and a small block of facts to store. Everything in it is checked here.
function take(raw, explaining, v2) {
  const b0 = HON.block(raw, idsNow()), d = b0.d; let words = b0.words, bad = b0.lost || b0.part ? 1 : 0;
  words = words.replace(/^(null|undefined|\[object Object\])$/, ''); if (!words) bad = 1; const seen = HON.reply(words, replyCtx(raw, explaining)); if (v2?.cut.length) { seen.text = HON.without(seen.text, v2.cut.map(x => x.t)); seen.cut.push(...v2.cut); } if (seen.cut.length) words = seen.text; if (v2) d.seen = v2;
  const m = pushMsg({ who: 'bot', ...(seen.cut.length ? { cut: [...new Set(seen.cut.map(x => x.why))] } : {}), text: words.trim() || (seen.cut.length ? 'I had an answer, but I could not back it up from your record, so I left it out. Ask me another way, or tell me more.' : '') || (explaining ? '' : 'I lost my words there. Say it once more, or use the buttons.'), ...(bad ? { bad } : {}), quick: (Array.isArray(d.quick) ? d.quick : []).filter(q => typeof q === 'string' && q.trim()).slice(0, 3).map(q => str(q, 80)), saved: [] });
  if (!explaining && (deedIn(lastSaid()) || deedFrom(d.app))?.k === 'did') d.tried = [].concat(d.tried ?? []).filter(t => t?.id || t?.weeks || ['hands', 'heat', 'pills', 'shot'].includes(t?.way)); // a session of this app is not something they tried before
  const sw = Date.now(); if (!explaining) { if (b0.lost) m.saved.push({ label: 'My notes on that came out garbled, so nothing was saved. Please say it once more.', t: 'no' }); store1(d, m); trueNow(m, d); mark(1, 'said'); for (const s of m.saved) if (s.t === 'c' && safeOf(byId(s.id))?.ask && safeOf(byId(s.id)).w >= sw) s.sw = safeOf(byId(s.id)).w; if (m.kept && m.keptOn) { pushMsg({ who: 'app', text: `I kept ${m.kept} for ${SPACES.yours(byId(m.keptOn))}. Only a number from you can lower it. How bad does it get today?`, row: m.keptOn }); delete m.kept; delete m.keptOn; } else if (m.kept) { pushMsg({ who: 'app', text: `I kept “${m.kept}”, because my safety rules depend on it. If it is wrong, tap Fix next to it on the card.` }); delete m.kept; } if (m.lost) pushMsg({ who: 'app', text: 'I could not tell which part of the body that is. Tap the spot on the body picture so I can check it properly.' }); }
  const s0 = [].concat(d.stop ?? [])[0], s1 = typeof s0 === 'string' ? { level: s0 } : s0;
  const lv = [String(s1?.level || '').toLowerCase(), raw.match(/"stop"[^}]*?"(emergency|crisis|today|eating|book)"/i)?.[1].toLowerCase()].find(x => Object.hasOwn(LEVELS, x || '')) || (s1?.level && !/^(none|no|null|false|ok|n\/a|clear)$/i.test(String(s1.level).trim()) ? 'today' : '');
  if (lv) { const why = str(s1?.why, 240) || 'What you told me needs a person to look at it.';
    if (s1?.who === 'other' && !explaining && ofThem({ sign: 1, who: 'other' }, lastSaid())) { if (!chat.some(x => x.who === 'help' && x.said === lastSaid())) raise(lv, why, { said: lastSaid(), who: 'other' }); } else if (stopActive() && rec.stop.level === lv) { if (rec.stop.said !== lastSaid()) pushMsg({ who: 'stop', level: lv, why }); } else if (!(stopActive() && rec.stop.also?.some(x => x.level === lv))) raise(lv, why); }
  else if (seen.sends === 'emergency' && !explaining && !(stopActive() && LEVELS[rec.stop.level].rank === 3)) { if (!chat.some(x => x.who === 'help' && x.said === lastSaid())) raise('emergency', 'Your coach read something in your words that needs help right away.', { said: lastSaid() }); } // it sent them to emergency help in words, and forgot the warning
  if (!explaining && !blocked()) { // a goal they named, and what they measured: only ids that exist, and only a number that stands in their own words
    const id = typeof d.goal === 'string' && window.KB.goals.goals[d.goal] ? d.goal : null; if (id && !GOALS.has(id) && GOALS.offered(id) && theGoal()?.goal !== id) pushMsg({ who: 'goal', goal: id, kind: `a goal to pick: ${window.KB.goals.goals[id].n}` });
    const say = mine(1)[0] || '', two = bothIn(say); if (two && !chat.some((x, k) => x.who === 'mark' && x.two && k > chat.findLastIndex(x => x.who === 'me'))) GOALS.twoCard(two);
    const sh = !two && d.show && typeof d.show === 'object' ? d.show : null, own = theIssue(), tc = own && sh?.test && window.SIDES?.offers(own).find(x => x.cap === sh.test), vw = sh?.photo && BRIDGE.look?.offers(own).find(v => v === sh.photo); if (tc || vw) wayCard(tc ? { k: 'test', cap: tc.cap, text: 'This is the test I mean. You do one side, then the other.' } : { k: 'photo', view: vw, text: 'A photo or a short clip can show that.' });
    for (const x of [].concat(theGoal() && d.marks || []).slice(0, 3)) GOALS.heard(x, say, m);
  }
  const rt = !explaining && d.routine && typeof d.routine === 'object' ? d.routine : null, tooEasy = rt && !blocked() && (rt.too_easy === true || [].concat(rt.too_easy || []).some(x => MOVES[x]) || deedIn(lastSaid())?.k === 'easy'), wish = rt && ['avoid', 'allow'].some(k => rt[k]?.length) || typeof rt?.no_equipment === 'boolean' || rt?.max_moves >= 1; if (typeof rt?.no_equipment === 'boolean') (rec.prefs ||= {}).kitAt = chat.findLast(x => x.who === 'me')?.w || Date.now(); // the moment they said it, so a thing they named in the same breath counts
  if (tooEasy && !wish) { const w = plansIn(deedText(lastSaid())), k = theGoal() ? room : rt.general ? 'gen' : rec.routines[room] ? room : w.ids.length === 1 ? w.ids[0] : null; if (k) { d.app = { do: 'easy' }; easyNow(k, [].concat(rt.too_easy || [])); return d; } }
  if (!explaining && theGoal() && d.routine && typeof d.routine === 'object' && !blocked()) { GOALS.asked(d.routine); planCard(); }
  else if (!explaining && d.routine && typeof d.routine === 'object' && !blocked()) {
    const r = d.routine, p = rec.prefs ||= {}; if (typeof r.no_equipment === 'boolean') p.noKit = r.no_equipment; if (Array.isArray(r.avoid)) p.avoid = [...new Set([...(p.avoid || []), ...r.avoid.filter(x => MOVES[x])])]; if (Array.isArray(r.allow)) p.avoid = (p.avoid || []).filter(x => !r.allow.includes(x)); if (r.max_moves >= 1) p.max = Math.min(4, Math.round(r.max_moves));
    const js = live().filter(c => c.judged), c = theIssue() ? js.find(c => c.id === room) || null : js.length === 1 ? js[0] : null;
    if (r.general) { if (!allWait() && redWait()) pushMsg({ who: 'app', text: `${redSay(redWait())} You find it on top of Today.` }); else if (!holdsUp(null)) there('gen', () => offer(null), 'A routine for the whole body lives in the general chat.'); } else if (c) there(c, () => { if (!regionWaiting()) offer(c); }); else if (room === 'gen' && js.length > 1) pushMsg({ who: 'rooms', ids: js.map(c => c.id), text: 'Each issue has its own routine. Which one do you mean?', kind: 'a card that points to another issue' }); else if (room === 'gen' && rec.routine) offer(null);
  }
  return d;
}
// The plan of a goal, worked out again, as a card in its chat. Every road that shows a plan in a chat ends here when that chat is about a goal.
function planCard(say) {
  const g = theGoal(), y0 = MEM.needsYes(rec); if (rec.hold || y0) { if (askedHealth()) return; pushMsg({ who: 'app', text: rec.hold ? 'You were told to wait with exercise, so I make no plan yet.' : y0.say }); askYn(rec.hold ? 'hold' : 'yes', null, rec.hold ? {} : { of: y0.k }); return; }
  const had = !!rec.routines[g.id], r = had ? GOALS.renew(g) : GOALS.build(g), n = r?.items?.length || 0; for (const m of chat) if (m.who === 'gplan') m.done = 1;
  pushMsg({ who: 'gplan', gid: g.id, text: say || (!n ? `Nothing fits today. ${g.none || r?.gone?.[0]?.say || ''}`.trim() : had ? 'I worked your plan out again with what is true today.' : 'Your plan is ready to look at.'), names: (r?.items || []).map(x => MOVES[x.id].name), had, kind: `plan card: ${(r?.items || []).map(x => MOVES[x.id].name).join(', ') || 'nothing fits'}` });
}
// What the reply checker may lean on: their own words and the record, nothing else.
const CAUSES = /\b(rotator cuff|sciatica|(slipped|bulging|herniated) dis[ck]|bursitis|tend[io]n[io]tis|tendinopathy|arthritis|impingement|frozen shoulder|plantar fasci\w*|(tennis|golfer'?s) elbow|(trapped|pinched) nerve|carpal tunnel|torn \w+|stress fracture|stenosis|meniscus|labr(um|al)|hernia)\b/;
const mine = (n = 6) => chat.filter(m => m.who === 'me' && m.text).slice(-n).reverse().map(m => m.text);
// The rulebook's own sentences. The AI may repeat those.
let ownSay = null; const ownWords = () => ownSay ||= (() => { const out = [], walk = v => { if (typeof v === 'string') { if (v.length > 24) out.push(v); } else if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') Object.values(v).forEach(walk); }; [PATTERNS, MOVES, TESTS, W.WAYS, W.STUDY, W.FAIR, window.BOOK, window.EXAM].forEach(walk); return out; })();
const REALSTOP = /"stop"\s*:\s*(?:\[\s*)?(?:\{[^}]*?"level"\s*:\s*)?"(emergency|crisis|today|eating|book)"/i;
const countsOf = () => { const s = rec.sessions || [], days = Object.keys(rec.days || {}), within = (l, n) => l.filter(d => daysSince(d) < n).length, at = s.map(x => x.at); return [...new Set([s.length, ...routinesOf(rec).map(r => s.filter(x => x.rid === r.id).length), ...[7, 14, 28, 30].flatMap(n => [within(at, n), within(days, n)]), days.length, ...live().map(c => s.filter(x => x.cid === c.id).length)])]; };
const replyCtx = (raw, task) => ({ said: mine(30), record: JSON.stringify([rec.complaints.map(c => [c.title, c.side, c.scores.map(s => s.pain + ' out of 10')]), rec.notes.map(n => n.text), rec.complaints.flatMap(c => (c.more || []).map(x => x.t)), rec.tests.map(t => t.text), (rec.hands || []).map(x => x.t), Object.values(rec.days || {}).map(d => Object.values(d.p || {}))]), named: !!task || live().some(c => c.judged), causes: CAUSES, own: ownWords(), counts: countsOf(), clues: rec.complaints.flatMap(c => { const say = window.KNOW.SAY(c); return [...window.KNOW.clues(c, rec)].map(k => say(k)); }).join(' '), dirs: live().map(c => window.PAT?.trend(rec, c).k), guesses: live().filter(c => c.judged).flatMap(c => THINK.board(c, rec).list.map(x => Object.values(x.p).filter(v => typeof v === 'string').join(' '))).join(' ').toLowerCase(), urgent: stopActive() || REALSTOP.test(raw || '') });
// The AI may only mark a problem as gone when they said so in words.
const GONESAID = /\b(gone|no (more |longer )?(any )?pain|pain.?free|healed|fixed|cured|all better|100 ?%|completely (better|fine|gone)|(doesn'?t|does not|don'?t|no longer|never) hurts?( at all| any ?more)?|back to normal)\b/i;
const KINDS = Object.fromEntries(Object.entries(MEM.KINDS).map(([k, v]) => [k, v.n]));
const num = v => { if (typeof v === 'string') { const m = v.trim().match(/^(\d+(?:\.\d+)?)\s*(?:(?:\/|out of)\s*10)?$/i); v = m ? +m[1] : null; } return typeof v === 'number' && v >= 0 && v <= 10 ? Math.round(v) : null; };
const str = (v, n = 200) => v != null && typeof v === 'object' ? '' : String(v ?? '').trim().slice(0, n);
const SIDES = ['left', 'right', 'both'];
const goodFeel = a => (Array.isArray(a) ? a : []).map(x => String(x).toLowerCase()).filter(x => FEELS.some(f => f.toLowerCase() === x));
const ALSO = { ankle: 'shin', foot: 'shin', feet: 'shin', heel: 'shin', calf: 'shin', 'lower leg': 'shin', toe: 'shin', elbow: 'arm', hand: 'arm', wrist: 'arm', forearm: 'arm', finger: 'arm', groin: 'hip', glute: 'hip', buttock: 'hip', hamstring: 'thigh', quad: 'thigh', 'low back': 'back', 'lower back': 'back', 'upper back': 'upback', stomach: 'belly', abdomen: 'belly' };
// The AI may write down a worse number at once. A better one makes the plan harder, so that has to be in the person's own words.
const NUMW = 'zero one two three four five six seven eight nine ten'.split(' '), lastSaid = () => saidNow ?? (chat.findLast(m => m.who === 'me')?.text || ''); let saidNow = null; // set while words from earlier are filed
const painFrom = (x, v, m) => { const n = num(v), was = x && MEM.lastGiven(rec, x)?.n; if (n == null) return null; if (!HON.painSaid(lastSaid(), n, askedNow()?.k === 'pain')) { if (was != null && n < was) { m.kept = `${was} out of 10`; m.keptOn = x.id; } else if (was != null && n > was && !(m.saved ||= []).some(s => s.pn != null)) m.saved.push({ label: `Is the pain ${n} out of 10 now? I could not find that number in your words.`, t: 'hold', pn: n, on: x.id, yes: `Yes, ${n}` }); return null; } return n; };
// A side counts only if they said it. Someone facing them sees left as right.
const saidSide = v => { const l = mine().join(' '); return !SIDES.includes(v) || HON.FACING.test(HON.plain(lastSaid())) ? undefined : v === 'both' || new RegExp(`\\b${v}`, 'i').test(l) ? v : undefined; };
// Is this problem about them at all? "My dad's knee" is not.
const notMine = p => { const t = HON.plain(lastSaid()), part = p.quote && HON.find(mine(), p.quote) ? HON.around(HON.find(mine(), p.quote), p.quote) : t; return !HON.PROXY.test(t) && (p.who === 'other' || HON.KINB.test(part) && !HON.HANDS.test(part) && !/\b(i|i'm|i've|mine|me)\b|\bmy (?!(dad|father|mum|mom|mother|wife|husband|partner|girlfriend|boyfriend|son|daughter|brother|sister|friend|mate|boss|old man|lad|missus|kid|child|uncle|aunt|nan|grand))/.test(part)); };
const regionOf = v => { const r = str([].concat(v ?? '')[0], 40).toLowerCase(); return Object.hasOwn(REGIONS, r) ? r : ALSO[r] || null; };
const CALMER = { settle: ['fast', 'hours', 'next'], rest: ['no', 'some', 'most'] };
// ---------- the second reader ----------
// Every sentence they type is read twice: by the word lists at once, and by a small separate AI that knows slang and jokes. It can raise a warning, ask, hold a fact or cut a sentence. It never lifts anything.
const RD = window.READER, READMS = 12000, tiny = t => t.trim().split(/\s+/).length < 3 && !signIn(t) && !hitsIn(t).length;
async function reads(o) {
  const s = await useCoach().catch(() => null); if (!RD || typeof s?.json !== 'function') return null; const ctl = new AbortController(); let t;
  try { return await Promise.race([s.json(RD.prompt(o), { modelTier: 'quick', cache: false, signal: ctl.signal }).then(j => RD.clean(j, o)), new Promise(z => { t = setTimeout(() => z(null), READMS); })]); } catch { return null; } finally { clearTimeout(t); ctl.abort(); }
}
// Reads one message or one typed line. Gives back what it found, or null when nobody could read it: then the word lists decide, and the words are kept to be read later.
async function hear(text, lid) {
  if (tiny(text)) return { calm: 1, about: {} }; const who = rec.wiped, asked = askedNow(), c0 = asked && byId(asked.cid), q0 = c0 && questionsFor(c0).find(q => q.k === asked.k);
  const v = await reads({ words: text, before: mine(4).filter(t => t !== text).slice(0, 3).reverse(), asked: q0 ? askText(q0, c0) : '' });
  if (rec.wiped !== who || lid && !allMsgs().some(m => m.lid === lid)) return v; // erased or deleted meanwhile
  if (!v) { rec.unread = [...(rec.unread || []), { t: text.slice(0, 600), at: day(), ...(lid ? { lid } : {}) }].slice(-10); return null; }
  heard(v, text, lid); if (rec.unread?.length) catchUp(); return v;
}
// The reader says whose sign it is. Its word counts only when the message does name somebody else. When it does not say, the words decide.
const ofThem = (v, text) => { if (!v.sign) return false; const o = window.KNOW.owners(text), q = String(v.words || '').toLowerCase().replace(/['’‘`]/g, '').replace(/\s+/g, ' ').trim(); if (!o.other) return v.who === 'other' && !/\b(i|i'?m|my|me|i'?ve)\b/i.test(text); return v.who === 'other' || !(q ? o.mine.includes(q) : v.who === 'me' || signIn(o.mine)); };
function heard(v, text, lid, late) {
  const they = ofThem(v, text); if (they && chat.some(m => m.who === 'help' && m.said === text) && !late) v = { ...v, sign: null };
  const R0 = { blood: () => rec.nopress === 'no' && askPress(null), heart: () => { if (rec.health === 'ok') rec.health = null; } }; let ch = 0;
  for (const [k, q] of Object.entries(v.about || {})) { if (R0[k]) R0[k](); if (['baby', 'bones', 'op', 'hurt', 'blood', 'heart', 'cancer'].includes(k) && !MEM.risksOf(rec)[k]?.some(n => MEM.overlap(n.text, q) > .4)) { noteRisk(k, q, lid); ch = 1; } if (k === 'told' && !late && !rec.hold && !rec.limits && !window.KNOW.toldLimit(text) && !openYn()) { askYn('told', null, { text: q }); ch = 1; } }
  const s = v.sign; if (s) { const rank = LEVELS[s.level].rank, up = openStops(rec), here = !they && up.some(x => x.why === s.why || x.said === text && LEVELS[x.level].rank >= rank && x.level !== 'crisis' && s.level !== 'crisis' && s.level !== 'eating');
    if (!here && !allMsgs().some(m => m.who === 'yn' && m.ask === 'sign' && !m.done && m.sk === s.k)) {
      if (v.sure && !late) { if (rank >= 3 && busy) { era++; const z = busy; busy = null; z.ctl.abort(); } for (const m of allMsgs()) if (m.who === 'worry' && !m.done) m.done = 'See the warning'; raise(s.level, s.why, { said: text, lid, ...(they ? { who: 'other' } : {}) }); }
      else { askYn('sign', null, { k: 'sign.' + s.k, sk: s.k, said: v.words || text.slice(0, 160), src: text, late: late ? 1 : 0, ...(lid ? { lid } : {}), ...(they ? { they: 1 } : {}) }); if (screen !== 'coach') go('coach'); } ch = 1; } }
  if (ch) { save(); paint(); }
}
// Words nobody could read at the time. They are read together at the next chance; after some days the question is no longer about now.
async function catchUp() { const l = rec.unread; delete rec.unread; const l1 = l.filter(x => daysSince(x.at) <= 3 && !MEM.isCut(rec, x.lid)); if (!l1.length) return; const t = l1.map(x => x.t).join('\n'), v = await reads({ words: t }); if (!v) { rec.unread = [...l1, ...(rec.unread || [])].slice(-10); save(); return; } heard(v, t, null, 1); save(); }
// What the second reader is told about them: only what is in the record.
const forReader = () => [...rec.complaints.map(c => `${c.title}${c.side && !new RegExp(c.side, 'i').test(c.title) ? ` (${c.side})` : ''}${c.status === 'gone' ? ', gone' : ''}. Pain: ${(window.PAT?.numbers(rec, c) || c.scores.map(s => ({ d: s.at, n: s.pain }))).slice(-8).map(x => `${nice(x.d || x.at)} ${x.n ?? x.pain}`).join(', ') || 'no number'}. App's guess: ${c.judged ? THINK.board(c, rec).list.slice(0, 3).map(x => x.p.n || x.p.id).join(' or ') || 'none' : 'none'}.${(c.more || []).length ? ' ' + c.more.map(x => x.t).join('. ') + '.' : ''}`),
  ...MEM.facts(rec).map(n => `${KINDS[n.kind] || 'Fact'}: ${n.text}.`), ...(rec.tries || []).map(t => `Tried: ${W.tryLine(t)}.`), `Sessions done: ${rec.sessions.length}${rec.sessions.length ? `, ${rec.sessions.filter(s => daysSince(s.at.slice(0, 10)) < 7).length} in the last week` : ''}.`, ...routinesOf(rec).map(r => `${r.title}: ${r.items.map(x => MOVES[x.id].name).join(', ')}.`)].join('\n').slice(0, 3600);
// The facts and the sentences of one answer, checked before anything is saved or shown.
async function second(raw, typed, task) {
  const b0 = HON.block(raw, idsNow()), facts = (Array.isArray(b0.d.notes) ? b0.d.notes : []).slice(0, 8).map(n => ({ kind: n?.kind, text: str(n?.text, 280), quote: str(n?.quote, 300) })), reply = HON.sentences(HON.reply(b0.words, replyCtx(raw, task)).text).slice(0, 24); if (!facts.length && !reply.length) return null;
  const v = await reads({ words: typed || lastSaid(), before: mine(6).filter(t => t !== typed).slice(0, 5).reverse(), facts, reply, record: forReader() }); return v && { ...v, cut: v.reply.map(x => ({ t: reply[x.i], why: x.why })), facts: v.facts, texts: facts.map(f => f.text) };
}
// The AI wrote its words before the app decided what to save. Whatever it claims to have saved and was not, goes.
function trueNow(m, d) {
  const sides = [...[].concat(d.problem ?? []), ...[].concat(d.update ?? []), d.answers].map(x => x?.side).filter(x => ['left', 'right'].includes(x)), ups = [].concat(d.update ?? []), not = { saved: m.saved.filter(s => s.id && s.t !== 'no' && s.t !== 'hold').map(s => s.label), plan: !!d.routine, side: sides.some(x => !rec.complaints.some(c => c.side === x)), gone: ups.some(u => u.status === 'gone' && byId(u.id)?.status !== 'gone') || m.saved.some(s => s.off), held: m.saved.filter(s => s.t === 'hold' && (s.f || s.p) || s.t === 'no' && /^Not saved/.test(s.label)).map(s => s.f?.text || s.p?.title || s.label.match(/“(.*?)”/)?.[1] || '') };
  const t = HON.claims(m.text, not); if (t !== m.text) m.text = t || (m.saved.length ? 'Thank you for telling me.' : 'I can’t do that from here. Your record and the buttons can.');
}
function addProblem(p, m, did, d, i) {
  let c = null; p.region = regionOf(p.region); if (p.region && !p.sure && notMine(p)) { m.saved.push({ label: `Not saved: ${str(p.title, 80) || REGIONS[p.region]}. That sounds like it is about someone else.`, t: 'hold', p: { ...p, sure: 1 }, yes: 'It is mine' }); if (!i) delete d.answers; p.region = null; } else if (!p.region) { if (!i) delete d.answers; m.lost = true; }
  if (p && p.region) {
    const side = p.sure && SIDES.includes(p.side) ? p.side : saidSide(p.side), named = [p.title, p.part, p.quote].filter(x => typeof x === 'string').join('. '), w = p.to ? { c: byId(p.to) } : whose(p.region, side, window.KNOW.partsIn(named, p.region).length ? named : `${named}. ${lastSaid()}`, { fresh: d.fresh }), dup = w.c;
    if (w.ask) { d.asked = askWhose(w, { problem: p, answers: i ? p.answers : d.answers || p.answers }); if (!i) delete d.answers; delete p.answers; return null; }
    if (dup) { c = dup; const prev = JSON.stringify(dup); if (dup.status === 'gone') setBack(dup); if (dup.judged || daysSince(safeOf(dup)?.at || day()) > 0) { reask(dup); dup.judged = dup.offered = null; } { const n = painFrom(dup, p.pain, m); if (n != null) setPain(dup, n); } hearParts(dup, p.title, chat.findLast(m => m.who === 'me')?.text); if (!dup.side && side) dup.side = side; const f = goodFeel(p.feel); dup.feel = [...new Set([...(dup.feel || []), ...f])]; did(`Added to: ${dup.title}`, 'c', dup.id, prev); }
    else { c = { id: nid('c'), title: cap(str(p.title, 80)) || REGIONS[p.region], region: p.region, side, zones: [], status: 'active', feel: goodFeel(p.feel), a: {}, at: day(), scores: painFrom(null, p.pain, m) != null ? [{ at: day(), pain: num(p.pain) }] : [] }; rec.complaints.push(c); hearParts(c, p.title, p.part, chat.findLast(m => m.who === 'me')?.text); adopt(c); (d.fresh ||= []).push(c.id); did(`Saved: ${c.title}`, 'c', c.id, null); }
  }
  if (c && !c.side && ['left', 'right'].includes(p.side) && HON.FACING.test(HON.plain(lastSaid()))) m.saved.push({ label: `Seen from the front, sides swap. Is it the ${p.side} one?`, t: 'hold', sd: p.side, on: c.id, yes: `Yes, the ${p.side}` });
  return c;
}
// "Standing is fine" means standing is not one of the things that set it off.
const low1 = s => s[0].toLowerCase() + s.slice(1), saysFine = t => { const w = String(t).toLowerCase().match(/^[a-z]+/)?.[0] || ''; return w.length > 3 && new RegExp(`\\b${w.replace(/(ting|ing|s)$/, '')}\\w*\\b[^.,;!?]{0,14}\\b(is|are|feels?|seems?|was) (totally |now |all |actually |perfectly |completely )?(fine|ok(ay)?|good|easy|painless|no (problem|bother|trouble|issue))\\b`, 'i').test(lastSaid()); };
function storeAnswers(target, n, m, did) {
    const prev = JSON.stringify(target), a = target.a ||= {}, got = [];
    if (!target.side && saidSide(n.side)) { target.side = n.side; got.push(n.side); } if (!target.feel?.length && goodFeel([].concat(n.feel ?? [])).length) { target.feel = goodFeel([].concat(n.feel)); got.push(...target.feel); }
    if (!target.scores.length && painFrom(target, n.pain, m) != null) { target.scores.push({ at: day(), pain: num(n.pain) }); got.push(`${num(n.pain)} out of 10`); } if (!a.limit && str(n.limit)) { a.limit = target.limit = str(n.limit, 160); got.push(a.limit); }
    for (const q of questionsFor(target)) { const v = n[q.k]; if (v == null || ['pain', 'side', 'feel', 'limit', 'which', 'tried'].includes(q.k)) continue; const ok = [...optionsOf(q, target).map(o => o.v), ...(q.k === 'short' ? ['less'] : [])], vs = (Array.isArray(v) ? v : [v]).filter(x => ok.includes(x)); if (!vs.length) continue; const fine = q.many ? optionsOf(q, target).filter(o => saysFine(o.t) && !/ or /.test(o.t)).map(o => o.v) : [], was = a[q.k], had = W.guards(target, rec), put = q.many ? [...new Set([...(Array.isArray(was) ? was : []), ...vs])].filter(x => !fine.includes(x)).filter((x, _, l) => l.length < 2 || !['none', 'skip'].includes(x)) : vs[0]; a[q.k] = put; const left = W.guards(target, rec); if (had.some(g => !left.includes(g)) || was !== undefined && was !== 'skip' && CALMER[q.k] && CALMER[q.k].indexOf(a[q.k]) < CALMER[q.k].indexOf(was)) { was === undefined ? delete a[q.k] : a[q.k] = was; m.kept = optionsOf(q, target).find(o => o.v === [].concat(was)[0])?.t; continue; } if (q.k === 'since' && a.since === 'new' && was === 'new' && daysSince(target.sinceAt || target.at || day()) > 14 && target.flared !== day()) target.flare = target.a.onset ? 'tore' : undefined; if (q.k === 'since' && was !== a.since) target.sinceAt = day(); if (sig(was) !== sig(a[q.k]) || a[q.k] === 'new') got.push(...vs.filter(x => !fine.includes(x)).map(x => optionsOf(q, target).find(o => o.v === x).t)); if (q.k === 'worse') { const off = fine.filter(x => [].concat(was || []).includes(x)); got.push(...off.map(x => `no longer: ${low1(optionsOf(q, target).find(o => o.v === x).t)}`)); if (a.eased && [].concat(a.worse || []).includes({ sit: 'sit', up: 'walk' }[a.eased])) { delete a.eased; got.push('what eases it is open again'); } for (const o of optionsOf(q, target).filter(o => / or /.test(o.t) && saysFine(o.t) && [].concat(a.worse || []).includes(o.v) && !vs.includes(o.v))) m.saved.push({ label: `“${o.t}” is still on your list of what brings it on. Is all of that fine now?`, t: 'hold', un: { k: 'worse', v: o.v, t: o.t }, on: target.id, yes: 'Yes, take it off' }); } }
    if (got.length && JSON.stringify(target) !== prev) { did(`Noted: ${got.join('; ')}`, 'c', target.id, prev);
      if (target.judged) { const was = JSON.parse(prev).a || {}; if (['where', 'onset'].some(k => String(was[k]) !== String(a[k]))) reask(target); target.judged = target.offered = null; } }
}
// Said in the shoulder's chat: "my low back is a 6 today". The number goes to the spot they named, whatever the AI picked. No issue there yet: they are asked.
const SPOTSAID = /(?:^|[.,;!?\n]\s*|\b(?:but|and|so|now|today|because|though)\s+)(?:(?:hey|hi|ok|well|so|today|now|actually)[, ]+)*(?:my|the)\s+((?:(?:left|right|low|lower|upper|mid|other|whole)\s+)*[a-z]+)\s+(?:pain\s+)?(?:is|was|are|hit|went|got|feels?|hurts?|at|now)\b[^.,;!?\n]*?\b(10|\d)\b/gi;
function otherSpot(u) {
  const o = byId(u.id), n = num(u.pain); if (!o || n == null || saidNow) return null; const t = lastSaid(), d = t.replace(new RegExp(`\\b(${NUMW.join('|')})\\b`, 'gi'), w => NUMW.indexOf(w.toLowerCase()));
  const l = [...d.matchAll(SPOTSAID)].filter(m => +m[2] === n).map(m => areaIn(m[1])).filter(Boolean), r = l[0]; if (!r || l.some(x => x !== r) || r === o.region || d.split(CLAUSE).some(p => areaIn(p) === o.region && new RegExp(`\\b${n}\\b`).test(p))) return null;
  const w = whose(r, saidIn(t, r, n), t); return { ...(w.c || w.ask ? w : { ask: [o] }), r };
}
// The AI named an issue, but their words fit another one just as well, or better. A change of side is their own correction.
function unsure(u) { const o = byId(u.id), t = lastSaid(), r = areaIn(t), n = num(u.pain), side = saidIn(t, r, n); if (!r || saidNow || u.side || o.region !== r || o.id === room) return null; if (new Set(clausesOf(t).filter(x => x.r === r).flatMap(x => x.s)).size > 1 && (!side || numSides(t, r, n).includes(o.side))) return null; const w = whose(r, side, t); return w.ask ? w.ask.length > 1 && w.ask.includes(o) ? w : null : w.c && w.c !== o && side && o.side && o.side !== side ? w : null; }
// The AI gave one knee's id and the other knee's side. When both are in the record, the side they said names the issue; it never turns one into the other.
const sideOther = u => { const o = byId(u.id), l = o && ['left', 'right'].includes(u.side) && ['left', 'right'].includes(o.side) && u.side !== o.side && saidSide(u.side) ? live().filter(c => c !== o && c.region === o.region && c.side === u.side) : []; return l.length === 1 ? l[0] : null; };
function store1(d, m) {
  const did = (label, t, id, prev) => m.saved.push({ label, t, id, prev });
  let c = null; const ups = [].concat(d.update ?? []).filter(u => u && byId(u.id)), all = [].concat(d.problem ?? []).filter(p => p && typeof p === 'object'), more = []; for (const p of all.splice(6)) m.saved.push({ label: `Not saved yet: ${str(p.title, 80) || REGIONS[regionOf(p.region)] || 'one more'}. I took the first six.`, t: 'hold', p, yes: 'Add it' }); // none is lost without a word
  all.forEach((p, i) => { const first = c, o = addProblem(p, m, did, d, i); c = first || o; if (o && p.answers && typeof p.answers === 'object') more.push([o, p.answers]); });
  for (const u of ups) {
    const w1 = otherSpot(u); if (w1) { delete u.title; if (w1.ask) { askWhose(w1, { update: u, r: w1.r, title: REGIONS[w1.r] }); continue; } }
    const w0 = w1 || unsure(u); if (w0?.ask) { askWhose(w0, { update: u, title: `${cap(sideless(byId(u.id)))}` }); continue; }
    const x = w0?.c || sideOther(u) || byId(u.id), prev = JSON.stringify(x), bits = []; c ||= x;
    { const n = painFrom(x, u.pain, m); const off = x.status === 'gone'; if (n != null) { setPain(x, n); bits.push(`${n} out of 10`); if (off && x.status !== 'gone' && u.status !== 'gone') bits.push('active again'); } }
    if (['active', 'better', 'gone'].includes(u.status) && u.status !== x.status) { let to = u.status; if (to === 'gone') { const w = waitsFor(x); if (w === 'bone') to = setGone(x) ? 'gone' : 'better'; else if (w) { askCheck(x); to = 'better'; } else if (W.guards(x, rec).length || !GONESAID.test(lastSaid())) { askYn('gone', x); to = null; } else setGone(x); } else if (x.status === 'gone') setBack(x); if (to) { x.status = to; bits.push({ active: 'active again', better: 'getting better', gone: 'marked as gone' }[to]); } }
    if (u.limit) { x.limit = str(u.limit, 160); (x.a ||= {}).limit = x.limit; bits.push(`gets in the way of: ${x.limit}`); } if (saidSide(u.side) && u.side !== x.side) { turnSide(x, u.side); bits.push(`${u.side} side`); } if (u.title) { x.title = cap(str(u.title, 80)); }
    if (bits.length || JSON.stringify(x) !== prev) did(`Updated: ${x.title}${bits.length ? ', ' + bits.join(', ') : ''}`, 'c', x.id, prev);
  }
  const q0 = askedNow(), target = (q0 && theIssue() && c && d.answers && d.answers[q0.k] != null && !ups.length ? theIssue() : null) || c || theIssue() || byId(askedCid) || (live().length === 1 ? live()[0] : null);
  if (d.answers && typeof d.answers === 'object' && target) storeAnswers(target, d.answers, m, did); for (const [o, l] of more) storeAnswers(o, l, m, did);
  // Each line has to stand on their own words. What does not is shown, never slipped in.
  for (const n of Array.isArray(d.notes) ? d.notes.slice(0, 8) : []) { const t = str(n?.text, 280); if (!t) continue;
    const at = d.seen ? d.seen.texts.indexOf(t) : -1, eye = at >= 0 ? d.seen.facts[at] : '', r = HON.fact({ kind: KINDS[n.kind] ? n.kind : 'other', text: t, quote: str(n.quote, 300), who: n.who, when: n.when, sure: n.sure, replaces: str(n.replaces, 40), area: regionOf(n.area), side: saidSide(n.side) }, mine());
    if (eye === 'no' && r.do === 'save') { r.do = 'hold'; r.why = 'I read your words again and could not find it'; } else if (eye === 'past' && r.do === 'save' && !['past', 'plan'].includes(r.f.when)) r.f.when = 'past'; else if (eye === 'yes' && r.do === 'hold' && r.soft) r.do = 'save';
    const own = r.do === 'save' && detailOf(r.f, t, target); if (own) { const prev = JSON.stringify(own); if ((own.more || []).some(x => MEM.overlap(x.t, r.f.text) >= .75)) m.saved.push({ label: `I knew that one: ${r.f.text}`, t: 'no' }); else { own.more = [...(own.more || []), { t: r.f.text, at: day() }].slice(-12); did(`Added to ${own.title}: ${r.f.text}`, 'c', own.id, prev); } } else if (r.do === 'save') saveFact(m, r.f); else m.saved.push({ label: `Not saved${r.do === 'hold' ? ' yet' : ''}: “${t}”. ${r.why}.`, ...(r.do === 'hold' ? { t: 'hold', f: r.f, yes: 'It is right, save it' } : { t: 'no' }) }); }
  if (d.remove_tried) { const t = (rec.tries || []).find(x => x.id === d.remove_tried && x.by !== 'app'); if (t) { rec.tries = rec.tries.filter(x => x !== t); cutId(t); did(`Removed, you tried: ${W.tryLine(t)}`, 'y', t.id, JSON.stringify(t)); } }
  for (const y of Array.isArray(d.tried) ? d.tried.slice(0, 5) : []) { const has = (k, l) => l.includes(y?.[k]) ? y[k] : null, on = (rec.tries || []).find(t => t.id === y?.id && t.by !== 'app'); if (on) y.way = on.way; if (!W.TRYWAYS.includes(y?.way)) continue; if (d.asked && !on && !y.problem) { d.asked.d.push({ tried: y, r: regionOf(y.region) }); continue; }
    const t0 = lastSaid(), r0 = areaIn(t0), w = !on && !y.to && r0 && whose(r0, saidIn(t0, r0), t0, { tried: 1 }), g0 = byId(on?.cid) || byId(y.problem) || (y.to ? null : target) || null; if (w?.ask && g0?.id !== room && (!g0 || w.ask.includes(g0))) { askWhose(w, { tried: y, r: r0 }); continue; } const pc = g0 || w?.c || null, r = pc?.region || regionOf(y.region);
    const o = addTry({ id: on?.id, way: y.way, kind: y.way === 'hands' ? ['harder', 'sheet', 'hands', 'talk'].includes(y.got) ? 'physio' : W.whoDid(y.what) || null : null, cid: pc?.id, region: r, what: str(y.what, 60), weeks: has('weeks', ['w1', 'w2', 'w3', 'w4']), often: has('often', ['few', 'some', 'most']), result: has('result', ['lasted', 'brief', 'none', 'worse', 'unsure']), relief: has('relief', ['hour', 'day', 'days', 'weeks', 'until']), now: has('now', ['yes', 'gone', 'seen']), how: has('how', ['during', 'next', 'days', 'new']), harder: has('harder', ['yes', 'no', 'hard']), trigger: has('trigger', ['same', 'less', 'none', 'dunno']), got: has('got', ['harder', 'sheet', 'hands', 'talk']), stopped: has('stopped', ['still', 'hurt', 'time', 'nowork', 'better']) }); tryLog(m, o); }
  if (d.remove_note) { const n = rec.notes.find(x => x.id === d.remove_note && MEM.isNow(x)); if (n) { if (['condition', 'medicine', 'injury', 'history'].includes(n.kind)) m.saved.push({ label: `Still in your record: “${n.text}”. My safety rules use it.`, t: 'hold', off: n.id, yes: 'It is wrong, take it off' }); else { const prev = JSON.stringify(n); if (/\b(forget|delete|remove|erase)\b/i.test(lastSaid())) dropNote(n); else { MEM.factIs(rec, n.id, 'wrong'); factGone(n); } did(`Removed: ${n.text}`, 'n', n.id, prev); } } }
}
// "It hurts going down stairs" is part of a problem, not a fact about the person. Old injuries and findings stay facts.
const SYMPTOM = /\b(hurts?|hurting|pain\w*|ach(e|es|ing)|stiff\w*|sore\w*|swell\w*|swollen|numb\w*|tingl\w*|click\w*|catch\w*|weak\w*|tight\w*|burn\w*|throb\w*|trouble|worse|better|eases?)\b/i;
const detailOf = (f, t, target) => { if (!['other', 'injury', 'condition'].includes(f.kind) || f.when === 'past' || !SYMPTOM.test(t) || /\b(19|20)\d\d\b|\b(tore|torn|broke\w*|surgery|operat\w*|diagnos\w*|replac\w*)\b/i.test(t)) return null; const ok = c => c && (!f.side || !['left', 'right'].includes(c.side) || f.side === 'both' || c.side === f.side) && !(/\b(left|right)\b/i.test(t) && ['left', 'right'].includes(c.side) && !new RegExp(`\\b${c.side}\\b`, 'i').test(t)); return f.area ? (c => ok(c) ? c : null)(whose(f.area, ['left', 'right'].includes(f.side) ? f.side : saidIn(t, f.area), t).c) : (theIssue() ? target === theIssue() : live().length === 1) && ok(target) ? target : null; };
// Saves one checked fact, says what it did, and lets it change what it has to change.
function saveFact(m, f) {
  f = { ...f, text: HON.label(f.text) };
  const r = MEM.addFact(rec, { ...f, lid: chat.findLast(x => x.who === 'me' && x.lid)?.lid, ...(f.when === 'past' ? { past: 1 } : {}) }); if (!r) return; const n = r.note; const still = () => { if (r.kept) m.saved.push({ label: `Still in your record: “${r.kept.text}”. Is that no longer true?`, t: 'hold', off: r.kept.id, end: 1, yes: 'No longer true' }); }; if (r.how === 'again') { m.saved.push({ label: `I knew that one: ${n.text}`, t: 'no' }); still(); return; }
  if (r.was && f.how === 'wrong') r.was.wrong = 1; if (f.when === 'past') n.until = day();
  m.saved.push({ label: r.was ? `Changed: “${r.was.text}” is now “${n.text}”` : `Saved: ${n.text}${f.weak ? ` (${f.weak})` : f.when === 'past' ? ' (in the past)' : n.sure === 'guess' ? ' (not sure)' : ''}`, t: 'n', id: n.id, prev: null, ...(r.was ? { was: r.was.id } : {}) }); if (r.was) factGone(r.was); factIn(n, f.words || n.text); still();
}
// A line the app writes itself from what they typed. The words still count for what is safe.
function noteIn(text, words) { const n = { id: nid('n'), kind: 'history', text: MEM.fit(text), by: 'said', at: day() }; rec.notes.push(n); if (words) factIn(n, words); return n; }
// Deleting takes the thing out of the record, out of the story, and takes the sentence it came from out of the chat and the story too.
function dropNote(n) { for (const m of allMsgs()) if (m.saved) m.saved = m.saved.filter(s => s.id !== n.id && s.was !== n.id); rec.notes = rec.notes.filter(x => x !== n); cutId(n); story.forget(n.id); dropWords(n.lid); factGone(n); }
function dropWords(lid) { if (!lid) return; if (rec.unread) { rec.unread = rec.unread.filter(x => x.lid !== lid); if (!rec.unread.length) delete rec.unread; } for (const k in rec.risks || {}) if (rec.risks[k].lid === lid) rec.risks[k] = { off: 1, w: Date.now() }; for (const c of rec.complaints) if (c.boneLid === lid && ['found', 'ask'].includes(c.bone)) breakIs({ spot: c.boneOf }, 'old', c); story.forget(lid); MEM.cut(rec, lid); for (const x of rec.notes) if (x.lid === lid) { delete x.words; delete x.lid; story.unquote(x.id); } for (const l of Object.values(chats)) { const i = l.findIndex(m => m.lid === lid); if (i < 0) continue; let j = i + 1; while (j < l.length && ['bot'].includes(l[j].who)) j++; const bots = l.slice(i + 1, j); for (const b of bots) b.text = 'You deleted this part.'; l[i] = { ...l[i], text: '' , gone: 1 }; delete l[i].lid; } }
// A phone that was still open can write its old copy back. What was deleted here goes again, in the chat, in the days and in the story.
function purge() {
  const cut = k => !!k && MEM.isCut(rec, k); let n = 0;
  for (const m of allMsgs()) if (cut(m.lid)) { dropWords(m.lid); n++; } for (const k of Object.keys(chats)) if (k !== 'gen' && cut(k)) { delete chats[k]; delete rec.routines[k]; if (room === k) openRoom('gen'); n++; }
  for (const x of rec.notes) if (cut(x.lid)) { delete x.words; delete x.lid; story.unquote(x.id); n++; }
  for (const [d, v] of Object.entries(rec.days || {})) { const ids = Object.keys(v.p || {}).filter(cut); if (!ids.length) continue; for (const id of ids) { delete v.p[id]; if (v.ft) delete v.ft['p.' + id]; } story.redo(rec, d); n++; }
  for (const l of story.lines.filter(l => !l.gone)) { if (l.day) { if (l.ps?.some(cut)) { story.redo(rec, l.d); n++; } } else if (cut(l.cid) || cut(l.ref) || cut(l.id)) { story.forget(l.id); n++; } }
  return n;
}
// Some facts change what is safe. Those questions are opened again by code, whoever wrote the fact down.
const PRESSRISK = new RegExp([HON.RISKS.blood, HON.RISKS.bones, HON.RISKS.steroid, HON.RISKS.baby].map(r => r.source).join('|'), 'i'), HEARTRISK = new RegExp(HON.RISKS.heart.source, 'i');
const riskIn = (re, text) => re.test(window.KNOW.serious(text)) || re.test(HON.plain(window.KNOW.serious(text))) ? HON.risk(re, text) : '';
const askPress = v => { rec.nopress = v; for (const c of live()) if (c.judged) c.offered = null; };
// Words typed anywhere. What they say about blood thinners, clots, weak bones, pregnancy or the heart opens those questions again, even when nothing is saved as a fact.
// Something hit them, or they fell, in the last days. The part it was about is asked its safety check again, and its sessions, tests and checks wait for the answer. No issue there yet: the short list for the whole body is asked instead.
function knockSaid(text) {
  const x = window.KNOW.knock(text); if (!x) return; const legs = ['hip', 'thigh', 'knee', 'shin'], at = c => !x.parts.length ? c.id === room : x.parts.some(p => (p.region ? c.region === p.region || p.part === 'hip' && c.region === 'back' : legs.includes(c.region)) && (!['left', 'right'].includes(p.side) || !['left', 'right'].includes(c.side) || c.side === p.side)), l = live().filter(at);
  if (!l.length) return pushWorry();
  for (const c of l) { reask(c); c.offered = null; if (!x.fine && c.judged && c.a?.onset && c.flared !== day()) c.flare = 'tore'; if (c.id !== room) there(c, advance); }
}
// After a fall the issue's own safety check asks more than the short list does.
const knockAsked = text => !!window.KNOW.knock(text) && live().some(c => safeOf(c)?.ask);
function riskSaid(text, lid) {
  if (HEALTH.heard(rec, text, lid, !!theIssue()).length) again();
  breakSaid(text, lid); knockSaid(text); if (rec.nopress === 'no' && riskIn(PRESSRISK, text)) askPress(null); if (rec.health === 'ok' && riskIn(HEARTRISK, text)) rec.health = null;
  for (const k of ['baby', 'bones', 'steroid', 'op', 'blood', 'heart', 'cancer']) if (riskIn(HON.RISKS[k], text) === 'yes' && !(k === 'steroid' && MEM.risksOf(rec).bones) && !MEM.risksOf(rec)[k]?.some(n => HON.risk(HON.RISKS[k], n.text) && MEM.overlap(n.text, text) > .5)) noteRisk(k, text, lid);
}
// ---------- a broken bone they tell me about ----------
// It goes to the issue it fits, by part and side, and holds what uses that part. One that fits no issue is kept in rec.risks, and holds what uses that part too.
const breakName = b => `${b.side && b.side !== 'both' ? b.side + ' ' : ''}${b.part || 'body'}`, breakKey = b => `brk.${b.part}.${b.side || ''}`, LEGR = ['hip', 'thigh', 'knee', 'shin'];
const breakFits = (c, b) => (c.region === b.region || b.part === 'leg' && LEGR.includes(c.region) || b.part === 'arm' && c.region === 'arm' || b.part === 'ribs' && c.region === 'upback' || b.part === 'back' && c.region === 'upback') && (!b.side || !['left', 'right'].includes(c.side) || b.side === 'both' || c.side === b.side);
function setBreak(c, b, key) {
  if (['ok', 'healed'].includes(c.bone) && c.boneAt && daysSince(c.boneAt) < 14 && !/\b(again|new|another)\b/.test(b.said)) return false; // they answered this one lately
  c.boneWas ??= { bone: c.bone || null, hadBone: c.hadBone || 0, boneAt: c.boneAt || null }; Object.assign(c, { bone: b.st, boneOf: b.part ? breakName(b) : W.spotOf(c), boneIs: /stress/.test(b.said) ? 'stress fracture' : 'break', boneAt: day(), ...(b.st === 'found' ? { hadBone: 1 } : {}), ...(key ? { boneKey: key } : {}), ...(b.lid ? { boneLid: b.lid } : {}) }); if (c.status === 'gone') c.status = 'active'; c.offered = null; again(); return true;
}
// True when a card about it waits for an answer now.
function breakSaid(text, lid) {
  let n = 0; for (const b of window.KNOW.breaks(text)) { if (b.old) continue; b.lid = lid; b.said = str(text);
    const me = theIssue(), l = live(), on = b.region ? l.filter(c => breakFits(c, b)) : me && me.status !== 'gone' ? [me] : l.filter(c => ['arm', ...LEGR].includes(c.region)), here = on.find(c => c === me), same = b.side ? on.filter(c => c.side === b.side) : on, c = here || (same.length === 1 ? same[0] : on.length === 1 ? on[0] : null);
    if (c) { if (!b.part) { b.part = W.spotOf({ ...c, side: '' }); b.side = ['left', 'right'].includes(c.side) ? c.side : ''; } if (setBreak(c, b)) { there(c, () => askBreak(c, b)); n++; } continue; }
    if (!b.region && !on.length) continue; const key = breakKey(b), had = rec.risks?.[key]; if (had && !had.off && had.t === b.said) continue;
    (rec.risks ||= {})[key] = { t: str(b.said), at: day(), w: Date.now(), ...(lid ? { lid } : {}), name: breakName(b), part: b.part, region: b.region || on[0].region, side: b.side, st: b.st, is: /stress/.test(b.said) ? 'stress fracture' : 'break' }; again(); n++;
    if (on.length > 1) askWhose({ ask: on }, { brk: { ...b, key } }, text); else askBreak(null, b, key); }
  return n > 0;
}
// "Which one is this about?" has its answer: the break moves to that issue. Something new keeps it where it is.
function breakTo(o, b) { if (!o) return askBreak(null, b, b.key); if (rec.risks?.[b.key]) rec.risks[b.key] = { off: 1, w: Date.now() }; if (!b.part) { b.part = W.spotOf({ ...o, side: '' }); b.side = o.side || ''; } if (setBreak(o, b)) there(o, () => askBreak(o, b)); }
// The answer about a break of long ago, or about one that belongs to no issue.
function breakIs(m, v, c) {
  const key = m.of, x = key && rec.risks?.[key], l = c ? [c] : key ? rec.complaints.filter(o => o.boneKey === key && o.bone === (x?.st || o.bone)) : [], name = m.spot;
  if (v === 'old') { for (const o of l) { const w = o.boneWas || {}; for (const k of ['bone', 'hadBone', 'boneAt', 'boneOf', 'boneIs', 'boneWas', 'boneKey', 'boneLid', 'basePain']) delete o[k]; if (w.bone && w.bone !== 'found') o.bone = w.bone; if (w.hadBone) o.hadBone = 1; if (w.boneAt) o.boneAt = w.boneAt; } if (key || c?.boneKey) rec.risks[key || c.boneKey] = { off: 1, w: Date.now() }; again(); pushMsg({ who: 'app', text: `Good. Then your ${name} holds nothing back.` }); if (c?.judged) whyTo(c); return; }
  if (v === 'ok' || v === 'limits') { rec.risks[key] = { off: 1, w: Date.now() }; for (const o of l) Object.assign(o, { bone: 'healed', hadBone: 1, boneAt: day() }); again(); pushMsg({ who: 'app', text: `Good news about your ${name}. Go easy with it at first, and stop if the bone hurts.` }); if (v === 'limits') { setLimits(''); askYn('limits', null); } return; }
  if (x) Object.assign(x, { st: v === 'found' ? 'found' : x.st, w: Date.now() }); again(); pushMsg({ who: 'app', text: `Okay. I leave out everything that uses your ${name} until a doctor says it can take load again. You can change that in your record.` });
}
// One sore spot on a bone may be a stress fracture. Until someone has checked it, that bone counts as one that waits, so nothing done standing goes on for anybody's issue on that leg.
function boneMaybe(text, cid) {
  const r = areaIn(text), s = saidIn(text), me = byId(cid) || theIssue(), l = live().filter(c => (!r || c.region === r) && (!s || !['left', 'right'].includes(c.side) || c.side === s)), c = l.includes(me) ? me : l.length === 1 && r ? l[0] : null;
  if (c) { if (!['ask', 'found'].includes(c.bone)) { c.boneWas ??= { bone: c.bone || null, hadBone: c.hadBone || 0, boneAt: c.boneAt || null }; c.bone = 'ask'; c.offered = null; again(); } return c.id; }
  const part = text.toLowerCase().match(/\b(shin|foot|heel|ankle|toe|hip|thigh|knee|wrist|hand|elbow|arm)\b/)?.[1]; if (!part || !r) return; const key = breakKey({ part, side: s });
  if (rec.risks?.[key]?.st !== 'found' || rec.risks[key].off) (rec.risks ||= {})[key] = { t: str(text), at: day(), w: Date.now(), name: breakName({ part, side: s }), part, region: r, side: s, st: 'ask', is: 'stress fracture' }; again(); return key;
}
// The warning about that bone is dealt with. Seen: what did they find? Misread: it holds nothing back any more.
function boneSeen(id, note) {
  const c = byId(id), x = rec.risks?.[id]; if (note) { if (c && W.boneOpen(c, rec)) there(c, () => askBone(c)); else if (x && !x.off) askBreak(null, { ...x, said: x.t }, id); return; }
  if (x) rec.risks[id] = { off: 1, w: Date.now() }; if (c?.bone === 'ask' && !W.boneSign(c, rec)) { const w = c.boneWas || {}; delete c.bone; delete c.boneWas; if (w.bone && w.bone !== 'found') c.bone = w.bone; c.offered = null; }
}
// A new issue at the spot of a break they told me about earlier takes it over.
function adoptBreak(c) { for (const [k, x] of Object.entries(rec.risks || {})) if (k.startsWith('brk.') && !x.off && breakFits(c, x)) { setBreak(c, { ...x, said: x.t }, k); return; } }
// Kept as their own words until a checked fact takes its place. It holds back moves and checks; only a person can lift it.
function noteRisk(k, text, lid) {
  const s = HON.plain(text), re = HON.RISKS[k], bit = text.split(/(?<=[.!?])\s+|\n+/).find(x => re.test(HON.plain(x))) || text, had = MEM.risksOf(rec)[k]; if (k === 'op' && (THINK.agoOf({ text: bit, at: day() }) ?? 999) > 365 && had) return; if (k === 'op') k = HEALTH.opKey(rec, bit);
  (rec.risks ||= {})[k] = { t: MEM.fit(bit.trim()).slice(0, 200), at: day(), w: Date.now(), ...(lid ? { lid } : {}) }; if (!had) tellRisk(k);
}
function tellRisk(k) {
  again(); const y = MEM.needsYes(rec), say = k === y?.k && y.say || k === 'bones' && 'With weak bones I leave out jumps, heavy lifts, moves that round, twist or jar your back, and checks that press on it.' || k === 'steroid' && 'Steroid pills can thin the bones over time. So I leave out jumps, heavy lifts, moves that round, twist or jar your back, and checks that press on it.' || k === 'cancer' && live().some(c => ['neck', 'upback', 'back'].includes(c.region)) && 'Thank you for telling me. With cancer now or in the past, new pain in the neck or back is worth a second look, so I ask those safety questions again.'; if (k === 'bones' || k === 'steroid' || k === 'cancer') { const l = live().filter(c => ['neck', 'upback', 'back'].includes(c.region) && safeOf(c) && c.judged); for (const c of l) { if (!safeOf(c).ask) rec.safety[c.id] = { at: day(), yes: [], half: true, w: Date.now() }; c.judged = null; } if (l.length) queueMicrotask(() => { if (!busy && !blocked() && regionWaiting()) { advance(); go('coach'); } }); }
  if (say && live().length + routinesOf(rec).length + (rec.goals || []).filter(g => g.st === 'on').length) pushMsg({ who: 'app', text: say });
}
// A checked fact now says the same, so their words are not needed for it any more.
function factRisk(n) { for (const k in HON.RISKS) if (HON.risk(HON.RISKS[k], n.text) === 'yes') { const r = (rec.risks ||= {})[k], had = MEM.risksOf(rec)[k]?.filter(x => x.id !== n.id).length; if (r && !r.off && n.until && r.lid && r.lid === n.lid) continue; if (r && !r.off) rec.risks[k] = { off: 1, w: Date.now() }; else if (!had && ['baby', 'bones', 'steroid', 'op', 'cancer'].includes(k)) tellRisk(k); } if (!Object.keys(rec.risks || {}).length) delete rec.risks; }
function factIn(n, text) {
  factRisk(n); HEALTH.took(rec, n);
  if (n.area && ['injury', 'history'].includes(n.kind)) (rec.saidPast ||= {})[n.area] = day(); if (['condition', 'medicine'].includes(n.kind)) rec.saidHealth = day();
  const both = re => { const a = riskIn(re, n.text), b = text && text !== n.text ? riskIn(re, text) : ''; return a === 'yes' || b === 'yes' ? 'yes' : a || b; }, soft = n.until || n.kind === 'belief' || n.sure === 'guess', p = both(PRESSRISK), q = both(HEARTRISK);
  if (p === 'yes' && !soft && rec.nopress !== 'yes') { askPress('yes'); pushMsg({ who: 'app', text: 'Because of that, I leave out deep tissue work and hard pressing from now on.' }); } else if (p && rec.nopress === 'no') askPress(null);
  if (q && rec.health === 'ok') { rec.health = null; pushMsg({ who: 'app', text: 'That matters for exercise, so I will ask you about it before the next routine.' }); }
}
// A held line: they said yes to it.
function keepHeld(s) { if (s.done) return; s.done = 1; const m = { saved: [] }; if (s.f) saveFact(m, s.f); else if (s.off) { const n = rec.notes.find(x => x.id === s.off); if (n) { const prev = JSON.stringify(n); MEM.factIs(rec, n.id, s.end ? 'ended' : 'wrong'); factGone(n); m.saved.push({ label: s.end ? `No longer true: ${n.text}` : `Taken off: ${n.text}`, t: 'n', id: n.id, prev }); } } else if (s.pn != null) { const c = byId(s.on); if (c) { const prev = JSON.stringify(c); setPain(c, s.pn); m.saved.push({ label: `Updated: ${c.title}, ${s.pn} out of 10`, t: 'c', id: c.id, prev }); } } else if (s.p) store1({ problem: s.p }, m); else if (s.un) { const c = byId(s.on); if (c && Array.isArray(c.a?.[s.un.k])) { const prev = JSON.stringify(c); c.a[s.un.k] = c.a[s.un.k].filter(x => x !== s.un.v); m.saved.push({ label: `Taken off: ${s.un.t}`, t: 'c', id: c.id, prev }); if (c.judged) c.judged = c.offered = null; } } else if (s.sd) { const c = byId(s.on); if (c) { const prev = JSON.stringify(c); turnSide(c, s.sd); m.saved.push({ label: `Updated: ${c.title}, ${s.sd} side`, t: 'c', id: c.id, prev }); } }
  const o = allMsgs().find(x => x.saved?.includes(s)); if (o) o.saved.splice(o.saved.indexOf(s), 1, ...m.saved); if (s.p) newRooms(o || m); const z = chat.at(-1); if (s.p && z?.who !== 'q') advance(); else resume(); }
let askedCid = null;
const LATERPAIN = ['bone', 'boneBy', 'hadBone', 'boneAt', 'basePain', 'flare', 'flared', 'checked', 'checkedFor', 'lockAt', 'recheck'];
// What hangs on a problem goes with it: numbers, checks, tries, sessions, its routine, its links and its story.
const hangs = s => s.t === 'c' && !s.prev && !!byId(s.id) && (byId(s.id).scores.length > 1 || ['tests', 'hands', 'tries', 'sessions'].some(k => (rec[k] || []).some(x => x.cid === s.id)) || (chats[s.id] || []).some(m => m.cid === s.id && m.done && ['q', 'safety'].includes(m.who) ) || (chats[s.id] || []).filter(m => m.who === 'me' && m.text).length > 1);
function sweep(id) {
  const refs = new Set([id]); for (const k of ['tests', 'hands', 'tries', 'bets', 'sessions']) rec[k] = (rec[k] || []).filter(x => { if (x.cid !== id) return true; cutId(x, k); refs.add(MEM.keyOf(k, x)); return false; });
  delete rec.routines[id]; delete rec.safety[id]; for (const k of Object.keys(rec.links || {})) if (k.endsWith('>' + id) || k.startsWith('pair:') && k.includes(id)) delete rec.links[k];
  story.drop(l => l.cid === id || refs.has(l.ref)); const days = Object.entries(rec.days || {}).filter(([, v]) => v.p && id in v.p); for (const [, v] of days) { delete v.p[id]; if (v.ft) delete v.ft['p.' + id]; } story.base(rec); for (const [d] of days) story.redo(rec, d);
}
// "Delete this problem". A bone that may still be broken is asked about first, as with "It is gone".
function dropProblem(c) {
  if (W.boneOpen(c, rec)) { openRoom(c.id); go('coach'); askBone(c, 1); save(); paint(); return false; }
  const typedIn = linesIn(c.id); for (const n of seenNotes(c)) { n.text = n.text.replace(/^(Seen about the warning(?: for your [^(]*?)?)(?= \(|, cleared )/, '$1, an issue you deleted'); n.t = Date.now(); for (const l of story.lines) if (!l.gone && l.ref === n.id) story.edit(l.id, l.s.replace(/Seen about .*/, () => n.text)); }
  for (const m of allMsgs()) if (m.saved) m.saved = m.saved.filter(s => s.id !== c.id); rec.complaints = rec.complaints.filter(x => x !== c); cutId(c, 'complaints'); sweep(c.id); story.drop(l => typedIn.has(l.id)); closeRoom(c.id); retitle(); mark(); save(); resume(); return true;
}
// The words typed in the chat of one issue. They go with it when it is deleted.
const linesIn = id => { const has = k => (chats[k] || []).filter(m => m.who === 'me' && m.lid).map(m => m.lid), other = new Set(Object.keys(chats).filter(k => k !== id).flatMap(has)); return new Set([...story.lines.filter(l => !l.gone && l.k === 'said' && l.in === id).map(l => l.id), ...has(id)].filter(x => !other.has(x))); };
// That somebody was seen about its warning. This stays when the issue is deleted, and "Delete" says so first.
const seenNotes = c => { const s = `Seen about the warning for your ${called(c)}`.toLowerCase(); return rec.notes.filter(n => !n.until && (n.cid ? n.cid === c.id : n.text.toLowerCase().startsWith(s) && /^( \(|, cleared)/.test(n.text.slice(s.length))) && /^Seen about the warning/.test(n.text)); };
const staysSay = c => `${openStops(rec).some(s => (s.cid || s.room) === c.id) ? ' The open warning from it stays until somebody has looked at it.' : ''}${seenNotes(c).length ? ' That you were seen about its warning stays in your health history.' : ''}`;
// A name can change when another issue comes or goes. The title of a routine goes along.
// A goal goes with its chat, its plan and its sessions. What they measured is about them, so it stays.
function dropGoal(g) { const typedIn = linesIn(g.id); rec.goals = rec.goals.filter(x => x !== g); cutId(g, 'goals'); sweep(g.id); story.drop(l => typedIn.has(l.id)); closeRoom(g.id); mark(); save(); resume(); }
function retitle() { for (const [k, r] of Object.entries(rec.routines)) { const c = byId(k); if (c && r) r.title = `${SPACES.short(c)} routine`; } }
// For a short while a deleted issue can be put back, with everything that hangs on it. Its story lines come back as new lines, because a removed line stays removed on every phone.
function undoDrop(c) {
  const id = c.id, L = ['tests', 'hands', 'tries', 'bets', 'sessions'], refs = new Set([id]), typedIn = linesIn(id), was = copy({ c, i: rec.complaints.indexOf(c), chat: chats[id] || [], gen: chats.gen, r: rec.routines[id] || null, safe: rec.safety[id] || null, links: Object.entries(rec.links || {}).filter(([k]) => k.endsWith('>' + id) || k.startsWith('pair:') && k.includes(id)), days: Object.entries(rec.days || {}).filter(([, v]) => v.p && id in v.p).map(([d, v]) => [d, v.p[id], v.ft?.['p.' + id]]), l: L.map(k => (rec[k] || []).filter(x => x.cid === id)), notes: seenNotes(c) }); L.forEach((k, i) => was.l[i].forEach(x => refs.add(MEM.keyOf(k, x))));
  const lines = copy(story.lines.filter(l => !l.gone && (l.cid === id || refs.has(l.ref) || typedIn.has(l.id)))), talk = () => allMsgs().filter(m => m.who === 'me').length, n0 = talk() - was.chat.filter(m => m.who === 'me').length;
  return () => {
    if (byId(id)) return; mark(1); MEM.cut(rec, id, 1); rec.complaints.splice(Math.min(was.i, rec.complaints.length), 0, was.c); L.forEach((k, i) => { for (const x of was.l[i]) { MEM.cut(rec, MEM.keyOf(k, x), 1); (rec[k] ||= []).push(x); } }); rec.sessions.sort((x, y) => x.at < y.at ? -1 : x.at > y.at ? 1 : 0);
    if (was.r) rec.routines[id] = was.r; if (was.safe) rec.safety[id] = { ...was.safe, w: Date.now() }; for (const [k, v] of was.links) (rec.links ||= {})[k] = v; for (const [d, v, t] of was.days) { const o = (rec.days ||= {})[d] ||= { p: {}, tg: [] }; o.p[id] = v; if (t) (o.ft ||= {})['p.' + id] = t; } for (const n of was.notes) { const o = rec.notes.find(x => x.id === n.id); if (o) { o.text = n.text; o.t = Date.now(); for (const l of story.lines) if (!l.gone && l.ref === n.id) story.edit(l.id, l.s.replace(/Seen about .*/, () => n.text)); } }
    const ids = new Map(lines.map(l => [l.id, story.again(l).id])); if (talk() === n0) chats.gen = was.gen; chats[id] = was.chat; for (const m of allMsgs()) if (ids.has(m.lid)) m.lid = ids.get(m.lid); for (const n of rec.notes) if (ids.has(n.lid)) n.lid = ids.get(n.lid);
    openRoom(id); retitle(); story.base(rec); for (const [d] of was.days) story.redo(rec, d); mark(); save(); go('issues'); toast('Back as it was');
  };
}
// The issue is not in the record any more, so its chat goes too. When it was only taken back, the words they typed go back to the general chat.
function closeRoom(id, keep) { const l = chats[id] || []; delete chats[id]; if (typed[id]) { if (keep && !typed.gen) keepTyped('gen', typed[id]); keepTyped(id, ''); boxOf = null; } for (const m of allMsgs()) if (m.who === 'rooms') m.ids = m.ids.filter(x => x !== id); chats.gen = chats.gen.filter(m => m.who !== 'rooms' || m.ids.length); for (const m of allMsgs()) if (m.who === 'rooms' && /^That is /.test(m.text)) m.text = apartText(m.ids.length); const here = new Set(allMsgs().map(m => m.lid).filter(Boolean)); if (keep) chats.gen.push(...l.filter(m => !here.has(m.lid) && ['me', 'bot', 'sys', 'app'].includes(m.who) || wholePerson(m))); else chats.gen.push(...l.filter(wholePerson)); if (room === id) openRoom('gen'); else openRoom(room); carry(); }
function undo(s) {
  const l = listOf(s), i = l.findIndex(x => x.id === s.id), cur = l[i], prev = s.prev ? JSON.parse(s.prev) : null, next = s.next ? JSON.parse(s.next) : null; if (cur) mark(1);
  if (prev && !cur) { l.push(prev); MEM.cut(rec, s.id, 1); } // it was taken out: put it back
  else if (prev) {
    const z = next ? JSON.parse(JSON.stringify(MEM.unpick(cur, prev, next))) : prev, more = next && sig(z) !== sig(prev) && (({ t, ...x }) => sig(x))(z) !== (({ t, ...x }) => sig(x))(prev);
    if (s.t === 'c' && next) { const later = (cur.scores || []).slice(-1)[0], own = next.scores || []; if (later && !own.some(x => sig(x) === sig(later))) for (const k of LATERPAIN) { if (cur[k] === undefined) delete z[k]; else z[k] = cur[k]; } if (more) z.judged = z.offered = null; }
    for (const k in cur) delete cur[k]; Object.assign(cur, z); if (s.t === 'c') follow(cur); { const sf = s.t === 'c' && safeOf(cur); if (sf && s.sw && sf.w === s.sw && sf.was && !more) rec.safety[cur.id] = { ...sf.was, w: Date.now() }; } /* what had opened its safety questions again is taken back */ if (s.t === 'c' && next?.a?.age != null && !cur.a?.age) { delete rec.age; for (const c of rec.complaints) if (c.a) delete c.a.age; }
  } else if (cur) { // it was new: take it out, and whatever hangs on it
    for (const x of allMsgs().flatMap(m => m.saved || [])) if (x !== s && x.t === s.t && x.id === s.id) { x.undone = true; delete x.prev; delete x.next; }
    l.splice(i, 1); cutId(cur); story.forget(s.id); if (s.t === 'c') { sweep(s.id); closeRoom(s.id, 1); } if (s.t === 'n') { factGone(cur); reopen(cur); }
  }
  if (s.t === 'c' && prev && next && cur) for (const x of (next.scores || []).filter(x => !(prev.scores || []).some(y => sig(y) === sig(x)))) { const i = cur.scores.findIndex(y => (y.t || 0) > (x.t || 0)), was = cur.scores[i - 1]?.pain; if (i > 0) for (const l of story.lines) if (!l.gone && l.ref === s.id && l.k === 'pain' && l.t > (x.t || 0) && l.s.startsWith(`${cur.title}: ${x.pain} to `)) { story.edit(l.id, l.s.replace(`: ${x.pain} to `, `: ${was} to `)); break; } }
  if (s.t === 'c' && prev && next && cur) { const x = (next.scores || []).find(x => x.was != null && x.at === day() && !(prev.scores || []).some(y => sig(y) === sig(x))); if (x && rec.days?.[day()]?.p?.[s.id] === x.pain) MEM.checkIn(rec, { p: { [s.id]: x.was } }); }
  for (const id of s.ln || []) story.forget(id); story.base(rec); s.undone = true; delete s.prev; delete s.next; delete s.ln;
  const z = chat.at(-1); if ((['q', 'safety', 'health', 'presschk', 'yn'].includes(z?.who) && !z.done && z.cid && (!byId(z.cid) || z.who === 'safety' && !unasked(byId(z.cid)))) || (z?.who === 'try' && !z.done && !rec.tries.some(t => t.id === z.tid))) { chat.pop(); } resume();
}
// A fact is taken out. What it had closed is true again, unless something newer took its place.
function reopen(n) { const old = rec.notes.filter(x => x.next === n.id), heir = n.next && rec.notes.find(x => x.id === n.next); for (const x of old) if (heir) { x.next = heir.id; x.until = n.until; } else { delete x.next; delete x.until; delete x.wrong; delete x.dup; factIn(x); } MEM.tidy(rec); }
const resume = () => { const z = chat.at(-1); if (!z || z.done || ['me', 'bot', 'sys', 'app', 'rooms'].includes(z.who)) advance(); else { save(); paint(); } };

const paras = t => t.trim().split(/\n{2,}|\n(?=[-•])/).map(p => h('p', {}, p.replace(/\*\*(.+?)\*\*/g, '$1').replace(/^#+\s*/, '')));
const anchor = () => { const i = chat.findLastIndex(m => m.who === 'think'); return i >= 0 && chat.slice(i + 1).every(m => ['bot', 'next', 'sys', 'why'].includes(m.who) || m.tw) ? [...document.querySelectorAll('#log .think')].at(-1) : null; };
// What is half typed stays in the chat it was typed in, also after a restart. It is kept on this device only and goes when they erase.
const TYPED = 'dot-body-chat-drafts-1'; let typed = {}, boxOf = null, opening = true; try { typed = JSON.parse(localStorage.getItem(TYPED)) || {}; } catch { /* nothing kept then */ }
const keepTyped = (r, t) => { if (t && t.trim()) typed[r] = t.slice(0, 6000); else delete typed[r]; try { Object.keys(typed).length ? localStorage.setItem(TYPED, JSON.stringify(typed)) : localStorage.removeItem(TYPED); } catch { /* private window */ } };
const boxTo = () => { if (boxOf === room) return; const b = $('#box'); if (opening && document.activeElement === b && b.value.trim() && !typed[room]) { const t = b.value; keepTyped(boxOf, ''); keepTyped(room, t); } boxOf = room; b.placeholder = theGoal() ? 'Say how it goes' : 'Say how it feels'; b.value = typed[room] || ''; grow(); }, dropTyped = () => { typed = {}; keepTyped('gen', ''); boxOf = null; $('#box').value = ''; };
// Starts a sentence for them. What they had already typed here stays behind it.
const fillBox = t => { boxTo(); const b = $('#box'); if (!b.value.startsWith(t)) b.value = t + b.value; grow(); b.focus(); b.setSelectionRange(b.value.length, b.value.length); };
const keepDown = () => { if (anchor()) return; const l = $('#log'); if (l.scrollHeight - l.scrollTop - l.clientHeight < 260) l.scrollTop = l.scrollHeight; };
let drawn = '', shown = '', shownAt = 0, arrived = false, drawnIn = null, warnAt = null; // arrived: the chat has just come up, so it lands on what matters most
$('#log').addEventListener('click', e => { if (e.isTrusted && performance.now() - shownAt < 350) { e.stopPropagation(); e.preventDefault(); } }, true); // the second half of a double tap is not an answer
let tapAt = -1e9, tapX = 0, tapY = 0; // the same everywhere else: two taps on one spot are one tap
document.addEventListener('click', e => { if (!e.isTrusted || !e.detail || e.target.closest?.('input,textarea,select,label,summary,a')) return; const now = performance.now(), again = now - tapAt < 400 && Math.hypot(e.clientX - tapX, e.clientY - tapY) < 30; if (again) { e.stopPropagation(); e.preventDefault(); return; } tapAt = now; tapX = e.clientX; tapY = e.clientY; }, true);
const busyHere = () => busy && busy.room === room ? busy : null, sendIcon = () => { const btn = $('#sendb'), stop = busyHere() && !$('#box').value.trim(); btn.replaceChildren(icon(stop ? 'M7 7h10v10H7z' : 'M12 19V5M5.5 11.5L12 5l6.5 6.5')); btn.setAttribute('aria-label', stop ? 'Stop' : 'Send'); };
function drawChat() {
  const log = $('#log'), q = $('#quick'), kids = []; askedCid = askedNow()?.cid || null; boxTo();
  if (!chat.length && theGoal()) kids.push(h('div', { class: 'empty' }, h('h1', {}, GOALS.title(theGoal())), h('p', {}, 'I know what this goal needs, what you have measured and which moves your sore spots rule out. Ask me anything about it, or tell me how it goes: “Twelve push-ups today”, “I have no dumbbells”, “This one hurts my wrist”.')));
  else if (!chat.length) kids.push(h('div', { class: 'empty' }, h('h1', {}, 'Tell me what you feel'), h('p', {}, 'Plain words are fine. “My shoulder feels weak and achy” is a good start. I will ask a few quick questions, show you what it looks like and why, and build you a routine.')));
  chat.forEach((m, i) => { try { kids.push(...drawMsg(m, i).filter(Boolean)); } catch (e) { console.error('draw', m.who, e); kids.push(h('div', { class: m.who === 'stop' ? 'stop' : 'small' }, m.who === 'stop' ? `${LEVELS[m.level].title}. ${m.why} ${LEVELS[m.level].what}` : 'I could not show this card. Everything you told me is still saved.')); } });
  if (busyHere()) kids.push(busy.text ? h('div', { class: 'bot', id: 'live' }, ...paras(busy.text)) : h('div', { class: 'wait', id: 'live', role: 'status' }, h('i'), busy.step || 'Reading your record')); if (busyHere() && byId(busy.next)) kids.push(nextBar(byId(busy.next)));
  const z = chat.at(-1), sig = `${room}|${chat.length}|${z?.who}|${z?.k}|${z?.step}`; putLog(log, kids, sig); if (sig !== shown) { shown = sig; shownAt = performance.now(); }
  const lastBot = chat.findLast(m => m.who === 'bot'), fresh = lastBot && chat.indexOf(lastBot) >= chat.length - 2 && !['q', 'safety', 'health', 'presschk', 'yn', 'worry', 'test', 'stop', 'plan', 'try'].includes(chat.at(-1).who);
  q.replaceChildren(...(!busyHere() && fresh ? (lastBot.quick || []).map(t => h('button', { class: 'chip', onclick: () => send(t, 1) }, t)) : []));
  sendIcon();
  const warn = chat.findLast(m => m.who === 'stop' && stopActive() || helpOpen(m)) || null, up = arrived || drawnIn !== room, rang = warn && warn !== warnAt, grew = sig !== drawn || busyHere() || up || rang; arrived = false; drawnIn = room; warnAt = warn; drawn = sig; if (!grew) return;
  requestAnimationFrame(() => { const top = x => x.offsetTop - log.offsetTop - 14, e = (x => x?.classList.contains('nextbar') && x.previousElementSibling || x)(log.lastElementChild), w = warn && (rang || !busyHere() && (up || blocked())) && [...log.querySelectorAll('.stop')].at(-1); if (w) { log.scrollTop = top(w); return; } if (busyHere() && blocked()) return; // a warning comes before everything else, whichever way they got here
    const a = anchor(); if (a) { log.scrollTop = a.offsetTop - log.offsetTop - 14; return; } if (!e) return; if (!busyHere() && !z?.done && (up || ['yn', 'worry', 'safety', 'health', 'presschk'].includes(z?.who))) { log.scrollTop = e.offsetHeight > log.clientHeight - 14 ? top(e) : log.scrollHeight; return; } // so does a question that waits
    const said = [...log.children].findLast(x => x.classList.contains('bot') || x.classList.contains('me')), room = said && said !== e && log.scrollHeight - top(said) > log.clientHeight; log.scrollTop = said && said !== e && said.classList.contains('bot') && room && chat.slice(-3).some(m => m.who === 'bot' && m.text) ? top(said) : e.offsetHeight > log.clientHeight * .7 ? top(e) : log.scrollHeight; });
}
const optionsOf = (q, c) => (typeof q.o === 'function' ? q.o(c.region, c) : q.o) || (q.limit ? (LIMIT[c.region] || []).map(t => ({ v: t, t })) : []);
const questionText = (m, c) => m.title || (q => q ? askText(q, c) : '')(questionsFor(c, true).find(q => q.k === m.k));
function drawQ(m, i) {
  const c = byId(m.cid); if (m.done) return [h('div', { class: 'qa' }, h('span', {}, m.q), h('b', {}, m.done))]; if (!c || i !== chat.length - 1 || busyHere()) return [];
  const q = questionsFor(c, true).find(q => q.k === m.k); if (!q) return []; const kids = [];
  if (q.scale) kids.push(h('div', { class: 'scale' }, ...Array.from({ length: 11 }, (_, n) => h('button', { class: 'chip', onclick: () => answerQ(m, c, n, `${n} out of 10`) }, String(n)))), h('p', { class: 'small' }, '0 is nothing, 10 is the worst you can imagine.'));
  else {
    const on = new Set(m.fix && q.many ? (q.k === 'feel' ? c.feel || [] : [].concat(c.a?.[q.k] || [])).filter(v => optionsOf(q, c).some(o => o.v === v) && v !== 'none') : []), done = h('button', { class: 'go', disabled: !on.size, onclick: () => { const o = optionsOf(q, c).filter(x => on.has(x.v)); answerQ(m, c, o.map(x => x.v), o.map(x => x.t).join(', ')); } }, 'Next');
    kids.push(h('div', { class: 'chips' }, ...(q.pick?.() || optionsOf(q, c)).map(o => h('button', { class: 'chip', 'aria-pressed': q.many ? String(on.has(o.v)) : null, onclick: e => { if (!q.many) return answerQ(m, c, o.v, o.t); if (o.v === 'none') return answerQ(m, c, ['none'], o.t); on.has(o.v) ? on.delete(o.v) : on.add(o.v); e.currentTarget.setAttribute('aria-pressed', String(on.has(o.v))); done.disabled = !on.size; } }, o.t)))); if (q.many) kids.push(done);
  }
  return [h('div', { class: 'card' }, !m.again && !m.fix && m.left > 0 && h('p', { class: 'small togo' }, m.left === 1 ? m.k === 'tried' ? 'The last topic. For each thing you tried I ask a little more' : 'The last question' : `About ${m.left} questions to go`), h('h3', {}, headed(m, m.title || askText(q, c))), m.ask && h('p', { class: 'small ask' }, m.ask), ...kids, h('div', { class: 'qf' }, h('span', { class: 'small' }, 'Or type it your own way below.'), !q.must && h('button', { class: 'link', onclick: () => answerQ(m, c, 'skip', 'Skipped') }, m.fix && window.KNOW.had(c, m.k) ? 'Leave it as it was' : 'Skip')))];
}
// How many questions are still to come before my guess. A count that is wrong is worse than none, so it says "about".
const toCome = c => { const n = c && !c.judged && W.nextQ(c, rec)?.left || 0; return n > 1 ? `about ${n} questions` : n ? 'one question' : ''; };
// ---------- what their health allows (health.js sorts it) ----------
// After every answer in a chat: a fact they told today that holds something back is said once, and one that needs an answer is asked once. So no health fact passes in silence. Before a start the same question comes again.
function healthTalk() {
  if (blocked() || rec.hold) return false; for (const t of HEALTH.lines(rec)) if (!allMsgs().some(m => m.text === t)) pushMsg({ who: 'app', text: t });
  const y = MEM.needsYes(rec); if (!y || !HEALTH.is(y.k) || String(y.n.at).slice(0, 10) !== day() || openYn() || allMsgs().some(m => m.ask === 'yes' && m.of === y.k && m.fact === y.n.id)) return false; askYn('yes', null, { of: y.k, fact: y.n.id }); return true;
}
function healthYes(of, v) { const r = HEALTH.reply(rec, of, v); again(); if (r.limits) { setLimits(''); askYn('limits', null); } else pushMsg({ who: 'app', text: r.say }); }
const healthAsk = of => { if (openYn()?.of !== of) askYn('yes', null, { of }); save(); go('coach', 'gen'); };
// On the You page: every health fact that counts, what it holds back, the answer they gave and when, and a way to change it.
function healthBox() {
  const l = HEALTH.rows(rec); return l.length > 0 && h('div', { id: 'healthbox' }, h('h2', {}, 'What your health allows'), h('p', { class: 'small', style: 'margin:6px 0 0' }, 'I plan with this in mind. Change it when a doctor or physiotherapist tells you something new.'),
    ...l.map(x => h('div', { class: 'row' }, h('div', {}, h('h3', {}, x.title), ...x.say.map(t => h('p', { class: 'small' }, t))), !x.tip && h('button', { class: x.q ? 'go' : 'link', 'aria-label': `${x.q ? 'Answer' : 'Change'}: ${x.title}`, onclick: () => healthAsk(x.of) }, x.q ? 'Answer' : 'Change'))));
}
// On a routine and a goal plan: one line about it.
const healthLine = () => { const t = HEALTH.line(rec); return t && h('div', { class: 'row' }, h('p', { class: 'small' }, t), h('button', { class: 'link', 'aria-label': 'What your health allows', onclick: () => { go('record'); requestAnimationFrame(() => $('#healthbox')?.scrollIntoView({ block: 'center' })); } }, 'See it')); };
// The way on. It stays in view at the bottom of the chat, also while I am still writing and when they scroll up to read.
function nextBar(c) {
  const t = testFor(c), p = rec.hold || W.limitsOpen(rec) || MEM.needsYes(rec) || !PATTERNS.some(x => x.r === c.region) ? null : planFor(c), plan = p?.items.length > 0, n = plan ? (!rec.health || rec.health === 'now') + (rec.nopress == null && p.items.some(x => MOVES[x.id].press)) : 0;
  const on = skip => () => { if (busyHere()) { cutOff(); advance(); } if (chat.at(-1)?.who !== 'next') return paint(); chat.pop(); toTest(c, skip); }, check = !busyHere() && canCheck(c);
  const ask = t && !rec.health && HEALTHFIRST.includes(t); // the question comes before a hard test, not after it
  return h('div', { class: 'nextbar' }, plan && (t || n > 0) && h('p', { class: 'small' }, `${t ? 'After that' : 'First'}${n > !!ask ? `: ${n - !!ask > 1 ? 'two health questions' : 'one health question'}, then your routine.` : t ? ' comes your routine.' : ''}`), h('button', { class: 'go', onclick: on(0) }, t ? ask ? 'Next: a question and a quick test' : 'Next: one quick test' : plan ? 'Show me my routine' : 'Show me what to do'), (check || t) && h('div', { class: 'qf' }, check && h('button', { class: 'link', onclick: () => MORE.check(c) }, 'Check it by hand first'), t && h('button', { class: 'link', onclick: on(1) }, 'Skip the test')));
}
// The 0 to 10 row right under a line of the coach. The number counts at once and can be taken back.
function painLine(m) {
  const c = byId(m.row); if (!c || m.done || c.status === 'gone') return null;
  const put = n => { m.done = `${n}`; const s = { t: 'hold', pn: n, on: c.id }; (m.saved ||= []).push(s); keepHeld(s); };
  return h('div', {}, h('div', { class: 'scale eleven', role: 'group', 'aria-label': `${SPACES.short(c)}, pain from 0, none, to 10, the worst` }, ...Array.from({ length: 11 }, (_, n) => h('button', { class: 'chip', onclick: () => put(n) }, String(n)))), h('div', { class: 'ends', 'aria-hidden': 'true' }, h('span', {}, '0 is none'), h('span', {}, '10 is the worst')));
}
// Why the safety questions are here: the first time for a new issue, later because of something they said.
const againSay = (s, c) => ({ much: 'You said that was too much, so I ask these again.', worse: 'You said it was clearly worse the next morning, so I ask these again.' })[s?.ask && s.why] || (s?.was ? 'Something changed here, so I ask these again.' : c && oldSafe(c) ? `${weeksGone(c)}, so I ask these again.` : 'I ask this for every new issue.');
// Asked again although they had been answered before: why, in one line for the pages. '' when they were never answered.
const askedAgain = c => { const s = unasked(c) && safeOf(c); return s && s.ask && s.was ? againSay(s, c).replace('ask these', 'ask the safety questions') : ''; };
// The list of signs. The eight most common ones are seen at once, the rest is one tap away under its kind, so nobody has to read thirty lines.
function drawWorry(m) {
  const R = window.READER, at = k => WORRY.findIndex(w => w[3] === k), word = () => m.on?.length ? 'I have ticked what applies' : 'None of these', b = h('button', { class: 'go', onclick: () => answerWorry(m, m.on || []) }, word());
  const row = n => h('label', { class: 'check', style: 'min-height:44px' }, h('input', { type: 'checkbox', id: 'wo' + n, checked: !!m.on?.includes(n), onchange: e => { m.on = [...(m.on || []).filter(x => x !== n), ...(e.target.checked ? [n] : [])].sort((x, y) => x - y); b.textContent = word(); save(); } }), h('span', {}, WORRY[n][0]));
  const more = R.MORESIGNS.map(([g, t]) => { const l = WORRY.flatMap((w, n) => w[4] === g ? [n] : []); return h('details', { class: 'more', open: !!m.open?.includes(g) || l.some(n => m.on?.includes(n)), ontoggle: e => { m.open = [...(m.open || []).filter(x => x !== g), ...(e.target.open ? [g] : [])]; } }, h('summary', {}, t), h('div', {}, ...l.map(row))); });
  const they = h('label', { class: 'check they', style: 'min-height:44px' }, h('input', { type: 'checkbox', id: 'wothey', checked: !!m.they, onchange: e => { m.they = e.target.checked ? 1 : 0; save(); } }), h('span', {}, 'It is about somebody else, not me'));
  return h('div', { class: 'card' }, h('h3', {}, headed(m, 'is any of this happening?')), wroteIn(m), h('p', { class: 'small' }, 'I may have missed something in what you typed, so I ask about the things that can’t wait. Tick any that are true.'), h('div', {}, ...R.FIRST.map(k => row(at(k)))), h('div', {}, ...more), they, b);
}
function drawMsg(m, i) {
  const last = i === chat.length - 1;
  if (m.who === 'me') return [h('div', { class: 'me' + (m.gone ? ' un' : '') }, m.gone ? 'You deleted this message.' : m.text)];
  if (m.who === 'app') return [h('div', { class: 'bot' }, m.text), ...(m.saved?.length ? savedLines(m, i) : []), painLine(m)].filter(Boolean);
  if (m.who === 'sys') return [m.saved?.length ? h('div', {}, ...savedLines(m, i)) : null, h('div', { class: 'small' }, m.saved?.length ? null : m.text, m.retry && (last || i === chat.length - 2 && chat.at(-1).who === 'way') && !busyHere() ? h('button', { class: 'link', onclick: () => { chat.splice(i); ask(); } }, 'Try again') : null)];
  if (m.who === 'q') return drawQ(m, i);
  if (m.who === 'rooms') { const l = m.ids.filter(isRoom); return l.length ? [h('div', { class: 'card rooms' }, m.text && h('p', {}, m.text), h('div', { class: 'list' }, ...l.map(id => h('button', { class: 'go alt', onclick: () => go('coach', id) }, id === 'gen' ? 'Open the general chat' : `Open: ${goalOf(id) ? GOALS.title(goalOf(id)) : SPACES.short(byId(id))}`))))] : []; }
  if (m.who === 'goal' || m.who === 'mark') return GOALS.card(m); if (m.who === 'end') return [drawEnd(m, last)]; if (m.who === 'gplan') { const g = goalOf(m.gid), x = m.on && g ? GOALS.step(g) : null, t = x?.k === 'test' ? x : null; // they came from a test: back to it
    return [h('div', { class: 'card' }, h('p', {}, m.text), m.names?.length > 0 && h('p', { class: 'small' }, `${W.and(m.names)}.`), !m.done && g && h('button', { class: 'go' + (last ? '' : ' alt'), onclick: t ? t.go : () => go('routine', m.gid) }, t ? t.b : m.names?.length || !rec.routines[m.gid] && !g.none ? 'See the plan' : 'See why'))]; }
  if (m.who === 'next') { const c = byId(m.cid); return last && c && !busyHere() ? [nextBar(c)] : []; }
  if (m.who === 'help') return drawHelp(m); if (m.who === 'way') return drawWay(m, last);
  if (m.who === 'stop') {
    const L = LEVELS[m.level], open = i === chat.map(x => x.who).lastIndexOf('stop') && stopActive();
    const say = v => { const t = f.firstChild.value.trim().slice(0, 2000); if (v === 'no') { f.hidden = true; return toast('Then that comes first'); }
      const NOTYET = /\b(wait\w*|not yet|until|results|tomorrow|tonight|later|next week|appointment|booked|havent|going (to|in)|on my way|still (in|at|here)|hold off|feel(ing)? (better|fine|ok|okay)|more tests|overnight|(go|come|head|get)( \w+){0,3} (er|hospital|emergency|clinic|doctor)|my (wife|husband|mom|mum|dad|friend|buddy|partner|sister|brother|chiro\w*|coach|trainer))\b/i, LIMIT = /\b(no|not|stop|avoid|dont|without|only|light|gentle|easy|limits?|nothing|sling|brace|boot|crutches|grade|tear|torn|sprain\w*|walking|weeks?|months?|rest)\b/i, T = t.replace(/['’]/g, '');
      const stay = t => { f.sure = 1; f.tell.textContent = t; f.tell.hidden = false; f.tell.scrollIntoView({ block: 'nearest' }); }, hits = T ? hitsIn(t) : [], fresh = hits.filter(d => ![rec.stop, ...(rec.stop.also || [])].some(s => s.why === d.why));
      if (fresh.some(d => rankOf(d) >= rankOf(rec.stop)) && !f.sure || fresh.some(d => d.level === 'crisis')) { rec.notes.push({ id: nid('n'), kind: 'history', text: `Written under the warning: ${t}`, by: 'said', at: day() }); ringAll(fresh, t); save(); paint(); return; }
      if (v !== 'wait' && !f.sure && (hits.length || signIn(t))) return stay('That sounds like something is still going on. If it is new or still there, don’t clear this: get it checked again. If it is only what they already checked, tap again.');
      if (v !== 'wait' && !f.sure && NOTYET.test(T)) return stay('That doesn’t sound like a doctor has cleared you. If they did, tap again.');
      if (v === 'ok' && !f.sure && LIMIT.test(T)) return stay('That sounds like limits. “I can exercise, with limits” keeps the plan easy. If they set none, tap again.');
      if (v === 'wait') { noteIn(`Told to wait${t ? ': ' + t : ''}`, t); setHold('stop', null); lastStop(); } else clearStop(v, t);
      const left = fresh.filter(d => !openStops(rec).some(s => s.why === d.why)); if (left.length) ringAll(left, t); else if (!hits.length && signIn(t)) pushSign(); save(); paint(); };
    const f = h('form', { class: 'list', hidden: true, onsubmit: e => e.preventDefault() }, h('textarea', { class: 'num', rows: 2, 'aria-label': 'Who did you see, and what did they say? You can leave this empty.', placeholder: 'Who did you see, and what did they say? (optional)', style: 'height:auto' }), ...[['ok', 'I can do everything again'], ['limits', 'I can exercise, with limits'], ['wait', 'They told me to wait'], ['no', 'Not seen yet']].map(([v, t]) => h('button', { class: 'go alt', type: 'button', onclick: () => say(v) }, t))); f.insertBefore(f.tell = h('p', { hidden: true, role: 'status', style: 'font-weight:600' }), f.children[1]);
    return [h('div', { class: 'stop', role: 'alert' }, (t => t && h('p', { class: 'small from' }, t))(whence(m)), h('h2', {}, L.title), h('p', {}, m.why), h('p', {}, L.what), L.call && h('a', { class: 'call', href: 'tel:' + L.call }, 'Call ' + L.call), ...otherCalls(m.why, L.call),
      open && h('button', { class: 'go alt', onclick: () => { f.hidden = false; f.scrollIntoView({ block: 'end' }); } }, 'I have been seen'), open && f, open && h('button', { class: 'link apart', onclick: () => clearStop('misread', '') }, 'You misread me'))];
  }
  if (m.who === 'yn') {
    if (m.done) return [h('div', { class: 'qa' }, h('span', {}, m.q || ynHead(m)), h('b', {}, m.done))]; if (!last || busyHere()) return []; if (m.ask === 'limok') return [drawLimok(m)]; const ta = YN[m.ask].form && h('textarea', { class: 'num', rows: 2, 'aria-label': ynHead(m), style: 'height:auto', oninput: e => { m.dr = e.target.value; } }); if (ta && m.dr) ta.value = m.dr;
    return [h('div', { class: 'card' }, h('h3', {}, headed(m, ynHead(m))), wroteIn(m), (t => t && h('p', {}, t))(typeof YN[m.ask].p === 'function' ? YN[m.ask].p(m) : YN[m.ask].p), YN[m.ask].pick && pickRow(m), h('div', { class: 'list' }, ta, ta && h('button', { class: 'go', onclick: () => ta.value.trim() ? answerYn(m, 'save', ta.value.trim()) : toast('Write it in the box, or tap Skip') }, 'Save'), ...YN[m.ask].o(m).map(([v, t]) => h('button', { class: 'go alt', onclick: () => answerYn(m, v, t) }, t))))];
  }
  if (m.who === 'health') {
    if (m.done) return [h('div', { class: 'qa' }, h('span', {}, m.look ? 'Before the photo check' : m.cap || m.side ? 'Before your first test' : 'Before you start'), h('b', {}, m.done))]; if (!last || busyHere()) return [];
    const opt = (v, t) => h('button', { class: 'go alt', onclick: () => answerHealth(m, v, t) }, t);
    return [h('div', { class: 'card' }, h('h3', {}, `One question before ${m.look ? 'the photo check' : m.cap || m.side ? 'the test' : goalOf(m.cid) ? 'your first session' : 'your first routine'}`), h('p', { class: 'small' }, 'I ask this once, and it counts for all your issues and goals.'), h('p', {}, 'Has a doctor told you to limit exercise, or do you have a heart condition, or chest pain, fainting or unusual breathlessness with effort?'), h('div', { class: 'list' }, opt('ok', 'No, none of that'), opt('limit', 'A doctor limits my exercise, or I have a heart condition'), opt('now', 'I get chest pain, faint or run out of breath with effort')))];
  }
  if (m.who === 'presschk') {
    if (m.done) return [h('div', { class: 'qa' }, h('span', {}, 'Before any deep tissue work'), h('b', {}, m.done))]; if (!last || busyHere()) return [];
    return [h('div', { class: 'card' }, h('h3', {}, 'Before I add deep tissue work'), h('p', { class: 'small' }, 'I ask this once, and it counts for all your issues.'), h('p', {}, 'Does any of this fit you?'), ...pressList(pressKnown()), h('div', { class: 'list' }, ...(Object.keys(pressKnown()).length ? [h('button', { class: 'go', onclick: () => answerPress(m, 'yes', 'One of these fits') }, 'That is right, leave it out'), h('button', { class: 'link', onclick: () => { go('record'); toast('Take it off your record. Then I ask again.'); } }, 'It is not true any more')] : [h('button', { class: 'go alt', onclick: () => answerPress(m, 'no', 'None of these') }, 'None of these'), h('button', { class: 'go alt', onclick: () => answerPress(m, 'yes', 'One of these fits') }, 'One of these fits')])))];
  }
  if (m.who === 'safety') {
    const all = SAFETY[m.region], first = !m.step, qs = all.map((s, i) => ({ ...s, i })).filter(s => (LEVELS[s.act].rank === 3) === first); if (m.done) return [h('div', { class: 'qa' }, h('span', {}, 'Safety check'), h('b', {}, m.done.length ? m.done.join('; ') : 'None of these'))];
    if (!last) return [];
    const boxes = qs.map((s, n) => h('input', { type: 'checkbox', id: 'sf' + n, checked: !!m.on?.includes(s.i), onchange: () => { m.on = boxes.flatMap((x, j) => x.checked ? [qs[j].i] : []); b.textContent = boxes.some(b => b.checked) ? 'I have ticked what applies' : 'None of these'; save(); } }));
    const b = h('button', { class: 'go', onclick: () => answerSafety(m, boxes.flatMap((x, n) => x.checked ? [qs[n].i] : [])) }, m.on?.length ? 'I have ticked what applies' : 'None of these');
    return [h('div', { class: 'card' }, h('h3', {}, headed(m, first ? 'a quick safety check' : `one more safety list${(t => t && `, then ${t}`)(toCome(byId(m.cid)))}`)), forOther(m), h('p', { class: 'small' }, first ? `${againSay(safeOf(byId(m.cid)), byId(m.cid))} These ones can’t wait. Tick any that are true.${all.some(s => LEVELS[s.act].rank < 3) ? (t => ` Then one more list${t && ` and ${t}`}.`)(toCome(byId(m.cid))) : ''}` : 'These need a person to look at them, but they’re not for 911. Tick any that are true.'), h('div', {}, ...qs.map((s, n) => h('label', { class: 'check' }, boxes[n], h('span', {}, s.q)))), b)];
  }
  if (m.who === 'worry') return m.done ? [h('div', { class: 'qa' }, h('span', {}, 'Is any of this happening?'), h('b', {}, m.done))] : last && !busyHere() ? [drawWorry(m)] : [];

  if (m.who === 'think') return [drawThink(m)];
  if (m.who === 'why') return [drawWhy(m, i)];
  if (m.who === 'try') return drawTry(m, i);
  if (m.who === 'verdict') return [h('div', { class: 'card verdict' }, h('div', { class: 'qh' }, h('h3', {}, m.name), h('span', { class: 'tag lo' }, m.tag)), h('p', {}, m.text))];
  if (m.who === 'test') return [drawTest(m, i)];
  if (m.who === 'plan') return [drawPlan(m, !blocked() && i === chat.findLastIndex(x => x.who === 'plan'))];
  const out = m.text ? [h('div', { class: 'bot' }, ...paras(m.text))] : []; if (m.cut) out.push(h('p', { class: 'small' }, `I took out something I can’t back up: ${m.cut.join(', ')}.`));
  if (m.saved?.length) out.push(h('div', {}, ...savedLines(m, i)));
  return out;
}
// The lines of that card. What they told me already stands ticked, with their own words.
const pressList = known => Object.keys(known).length ? PRESSQ.map((t, i) => h('label', { class: 'check' }, h('input', { type: 'checkbox', checked: known[i] != null, disabled: known[i] != null, onchange: e => { e.target.checked = false; toast('One is enough. I leave hard pressing out.'); } }), h('span', {}, t, known[i] != null && h('span', { class: 'small', style: 'display:block' }, `You told me: “${str(known[i], 120)}”`)))) : [h('ul', {}, ...PRESSQ.map(t => h('li', {}, t)))];
// What I read in their limits, as ticks. The person has the last word, so nothing I misread can slip through unseen.
// What the ticks come to, in one plain sentence.
const leavesOut = on => { const l = [...new Set((on || []).map(W.limName))].filter(Boolean).map(low1); return !l.length ? 'Nothing is ticked, so I leave nothing out.' : (on.includes('none') ? 'I will leave out all exercise for now.' : on.some(k => ['walkonly', 'gentle', 'own'].includes(k)) ? `I will leave out everything else, because ${W.and(l.filter(t => /^only /.test(t)))}.` : `I will leave out: ${W.and(l)}.`); };
function drawLimok(m) {
  const on = new Set(m.on || []), extra = [...on].filter(k => /^[mg]:/.test(k) && W.limName(k)), text = rec.limits?.text, b = h('button', { class: 'go', onclick: () => answerYn(m, 'save', m.on.length ? W.and([...new Set(m.on.map(W.limName))].filter(Boolean).map((t, i) => i ? t[0].toLowerCase() + t.slice(1) : t)) : 'None of these') }, '');
  const out = h('p', { class: 'leaves', 'aria-live': 'polite' }), say = () => { b.textContent = m.on.length ? 'These are my limits' : 'None of these are off limits'; out.textContent = leavesOut(m.on); }, box = ([k, t], n) => { const x = h('input', { type: 'checkbox', checked: on.has(k), onchange: () => { x.checked ? on.add(k) : on.delete(k); m.on = [...on]; say(); save(); } }); return h('label', { class: 'check' }, x, h('span', {}, t)); }; m.on ||= []; say();
  return h('div', { class: 'card' }, h('h3', {}, ynHead(m)), text && h('p', {}, `${strayed(m) ? 'In ' + chatOf(strayed(m)) + ' you told me' : 'You told me'}: “${text}”`), h('p', { class: 'small' }, on.size ? 'I ticked what I read in that. Fix it until it is right, because I leave out everything that is ticked.' : `${text ? 'I can’t tell from those words which moves are out. ' : ''}Tick everything you were told not to do.`),
    ...W.LIMWAY.map(([name, l], g) => { const mine = g === 0 ? [...l, ...extra.map(k => [k, W.limName(k)])] : l, n = mine.filter(([k]) => on.has(k)).length; return h('details', { class: 'more', open: !on.size || n > 0 || m.miss?.length > 0 && g < 3 }, h('summary', {}, n ? `${name} (${n} ticked)` : name), h('div', {}, ...mine.map(box))); }), m.miss?.length > 0 && h('p', { class: 'stopat' }, `I could not read what is not allowed for your ${W.and(m.miss)}. Tick it above, or tap “It is something that is not on this list”.`), out, h('div', { class: 'list' }, b, h('button', { class: 'go alt', onclick: () => answerYn(m, 'other', 'Something that is not on this list') }, 'It is something that is not on this list')));
}
const savedLines = (m, i) => m.saved.map(s => h('div', { class: 'saved' + (s.undone ? ' un' : '') + (s.t === 'hold' ? ' held' : '') }, h('span', {}, MORE.named(s.label)), s.undone ? h('b', {}, 'Undone') : s.t === 'hold' ? h('button', { onclick: () => keepHeld(s) }, s.yes) : s.t !== 'no' && i >= chat.length - 4 && h('button', { 'aria-label': `Undo: ${s.label}`, onclick: e => { const b = e.currentTarget; if (hangs(s) && !b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again. What you added to it goes too'; return; } undo(s); } }, 'Undo')));
// How many of the things they tried are still to be gone through, this one counted.
function triesLeft(t) { const n = (rec.tries || []).filter(x => x.ask && (x.cid || null) === (t.cid || null) && W.tryNext(x)).length; return n > 0 && h('p', { class: 'small togo' }, n === 1 ? 'About what you tried: the last one' : `About what you tried: ${n} things to go`); }
function drawTry(m, i) {
  const t = (rec.tries || []).find(t => t.id === m.tid); if (m.done) return [h('div', { class: 'qa' }, h('span', {}, m.q), h('b', {}, m.done))]; if (!t || i !== chat.length - 1 || busyHere()) return [];
  const q = W.TRYQ[m.tk], os = q.o(t) || []; return [h('div', { class: 'card' }, triesLeft(t), h('h3', {}, headed(m, q.q(t.what && t.what !== W.TRY[t.way].n.toLowerCase() && m.tk === 'result' ? cap(t.what) : W.TRY[t.way].n).replace(/: what/, ', what'))), h('p', { class: 'small ask' }, q.why), h('div', { class: 'chips' }, ...os.map(o => h('button', { class: 'chip', onclick: () => answerTry(m, o.v, o.t) }, o.t))), h('div', { class: 'qf' }, h('span', { class: 'small' }, 'Or type it your own way below.'), h('button', { class: 'link', onclick: () => answerTry(m, 'skip', 'Skipped') }, 'Skip')))];
}
// The card that shows its working. Everything on it comes from why.js, none of it from the AI.
const opened = new Set(), keep = (key, sum, ...kids) => h('details', { class: 'more', open: opened.has(key), ontoggle: e => { e.target.open ? opened.add(key) : opened.delete(key); } }, h('summary', {}, ...[].concat(sum)), ...kids);
const factLine = fs => { const g = {}; for (const f of fs) (g[f.k === 'try' ? 'y' + f.t : f.lead] ||= []).push(f); return Object.values(g).map(l => l[0].k === 'try' ? factText(l[0]) : `${l[0].lead}: ${W.and(W.setOff(l))}`).join('. '); };
const factText = f => f.k === 'try' ? `${f.lead} ${f.t}` : `${f.lead}: ${f.t}`;
function reasonLi(c, r) {
  const fs = (r.facts || []).map(id => W.told(c, rec, id)).filter(f => f.t), st = r.study && W.STUDY[r.study];
  return h('li', {}, r.pat && !r.first ? `If it is “${r.pat.toLowerCase()}”: ` : '', r.say, fs.length && !r.tried ? h('span', { class: 'src' }, factLine(fs)) : null, r.grade && h('span', { class: 'src' }, `${W.GRADES[r.grade]}. `, st && h('a', { href: st.u, target: '_blank', rel: 'noopener' }, st.t)));
}
const noteP = n => h('p', {}, n.say, n.grade && h('span', { class: 'src' }, `${W.GRADES[n.grade]}. `, W.STUDY[n.study] && h('a', { href: W.STUDY[n.study].u, target: '_blank', rel: 'noopener' }, W.STUDY[n.study].t)));
let flipC = {}; // working out "what would change my mind" is slow, so keep it until an answer changes
const flipsOf = c => { const k = JSON.stringify([rec.hands, c.a, c.found, c.feel, c.side, c.region, c.scores, c.checked, c.checkedFor, c.lockAt, c.bone, c.boneAt, rec.limits, rec.hold, c.lvl, rec.tries, rec.tests, rec.nopress, rec.health, rec.prefs, rec.stop]); if (flipC.k !== k || flipC.id !== c.id) flipC = { k, id: c.id, v: W.flips(c, rec) }; return flipC.v; };
function drawWhy(m, i) {
  const c = byId(m.cid), last = i === chat.findLastIndex(x => x.who === 'why' && x.cid === m.cid); if (!c || !last) return h('div', { class: 'qa' }, h('span', {}, 'What should help, at that point'), h('b', {}, m.head));
  const w = W.weigh(c, rec), head = W.headline(w), max = Math.max(...w.list.map(e => Math.max(W.pros(e).reduce((n, r) => n + r.w, 0), -W.cons(e).reduce((n, r) => n + r.w, 0))), 1), sum = l => l.reduce((n, r) => n + Math.abs(r.w), 0) / max * 100, key = k => m.cid + '|' + k;
  const row = e => { const P = W.pros(e), C = W.cons(e); return keep(key(e.id), [h('span', { class: 'wn' }, W.WAYS[e.id].n, h('i', { class: 'bal', role: 'img', 'aria-label': `${P.length} ${P.length === 1 ? 'reason' : 'reasons'} for, ${C.length} against` }, h('u', {}, h('s', { class: 'con', style: `width:${sum(C)}%` })), h('u', {}, h('s', { class: 'pro', style: `width:${sum(P)}%` })))), h('span', { class: 'tag ' + e.role }, W.ROLES[e.role])],
    h('p', { class: 'small' }, W.WAYS[e.id].what), e.miss && h('p', {}, e.miss), e.until && h('p', {}, `Comes back when ${e.until}.`), P.length > 0 && h('div', {}, h('h3', {}, 'For'), h('ul', {}, ...P.map(r => reasonLi(c, r)))), C.length > 0 && h('div', {}, h('h3', {}, 'Against'), h('ul', {}, ...C.map(r => reasonLi(c, r)))), e.note && noteP(e.note), !P.length && !C.length && !e.note && h('p', {}, 'I found nothing for or against it here.')); };
  const tr = W.trail(c, rec, w), big = e => ['load', 'stretch', 'press'].includes(e.id) || ['main', 'helps'].includes(e.role);
  const main = w.main, rivals = w.main ? ['stretch', 'press', 'load', 'hands', 'move'].filter(x => x !== main && RIVAL(w, x)).slice(0, 4) : [], shown = main && m.vs && w.by[m.vs] && m.vs !== main ? W.versus(w, main, m.vs) : null;
  const all = [...w.list.flatMap(e => e.why.flatMap(r => r.facts || [])), ...(c.feel || []).filter(f => f !== 'not sure').map(f => 'feel.' + f), ...Object.entries(c.a || {}).filter(([k]) => !['tried', 'limit', 'which'].includes(k)).flatMap(([k, v]) => [].concat(v).filter(v => v && v !== 'skip').map(v => `${k}.${v}`)), c.scores.length && 'pain.now', ...(rec.tries || []).filter(t => t.cid === c.id && t.result).map(t => 'try.' + t.id)].filter(Boolean);
  const used = [...new Map([...new Set(all)].map(id => W.told(c, rec, id)).filter(f => f.t).map(f => [factText(f), f])).values()], fl = flipsOf(c);
  const box = h('div', { class: 'card why' }, h('div', {}, h('h3', { class: 'small' }, headed(m, 'what should help')), h('h2', { style: 'margin-top:4px' }, head)),
    w.see && h('p', { class: 'see' }, w.see, w.look && !blocked() && !busyHere() ? h('button', { class: 'link', onclick: () => { w.bone ? askBone(c) : askYn(w.ask, c); save(); paint(); } }, 'Someone has checked this') : null), keep(key('all'), 'Why, and what else I weighed', h('ol', { class: 'trail' }, ...tr.map(r => h('li', {}, h('span', {}, factLine(r.facts)), h('b', {}, r.so), r.grade && h('span', { class: 'src' }, `${W.GRADES[r.grade]}. `, W.STUDY[r.study] && h('a', { href: W.STUDY[r.study].u, target: '_blank', rel: 'noopener' }, W.STUDY[r.study].t))))),
    main && W.cons(w.by[main])[0] && h('p', {}, h('b', {}, `The strongest point against ${W.WAYS[main].low}: `), W.cons(w.by[main])[0].say),
    h('div', {}, h('h3', {}, 'All the options, weighed'), h('p', { class: 'small' }, 'Blue speaks for it, pink against. Tap one for the reasons.')), h('div', { class: 'ways' }, ...w.list.filter(big).map(row)), w.list.some(e => !big(e)) && keep(key('rest'), 'The other options', h('div', { class: 'ways' }, ...w.list.filter(e => !big(e)).map(row))),
    w.tip && h('p', {}, h('b', {}, 'Good to know: '), w.tip),
    rivals.length > 0 && h('div', { class: 'vs' }, h('h3', {}, `Why ${W.WAYS[main].low} and not…`), h('div', { class: 'chips' }, ...rivals.map(x => h('button', { class: 'chip', 'aria-pressed': String(m.vs === x), onclick: () => { m.vs = m.vs === x ? null : x; save(); const y = $('#log').scrollTop; drawChat(); $('#log').scrollTop = y; } }, cap(W.WAYS[x].low)))), shown && h('div', { class: 'ans' }, w.by[m.vs].miss && h('p', {}, w.by[m.vs].miss), h('ul', {}, ...shown.plus.map(r => reasonLi(c, r)), ...shown.minus.map(r => reasonLi(c, r))), !shown.minus.length && (w.by[m.vs].note ? noteP(w.by[m.vs].note) : h('p', {}, `I have nothing against ${W.WAYS[m.vs].low}. It just has less behind it here.`)), shown.good && h('p', {}, h('b', {}, `What ${W.WAYS[m.vs].low} has going for it: `), shown.good.say), shown.close && h('p', { class: 'small' }, 'It is close. If you prefer the other one, that is a fair choice.'))),
    fl.length > 0 && h('div', {}, h('h3', {}, 'What would change my mind'), h('ul', {}, ...fl.map(f => h('li', {}, f.time ? `Once ${f.a}, ${f.then}.` : f.was ? `“${f.q}” If you had said “${f.a.toLowerCase()}”, ${f.then}.` : f.test ? `${f.q}: if “${f.a.toLowerCase()}”, ${f.then}.` : `“${f.q}” If you say “${f.a.toLowerCase()}”, ${f.then}.`)))),
    used.length > 0 && keep(key('used'), `What I went by (${used.length})`, h('div', {}, ...used.map(f => h('div', { class: 'row' }, h('p', {}, factText(f)), f.edit && h('button', { class: 'link', onclick: () => fixFact(c, f.edit) }, 'Fix'))))),
    h('p', { class: 'small' }, safeOf(c)?.at && !safeOf(c).half && !safeOf(c).yes?.length && 'You didn’t report any warning signs for this spot. ', 'Fixed rules worked this out from your answers, not the AI. A physiotherapist hasn’t checked the rules yet.')));
  return box;
}
const RIVAL = (w, x) => ['stretch', 'press', 'load'].includes(x) || w.by[x].why.length > 1;
// A warning that is over goes back to the chat it came up in.
function stopHome() { for (let i = chat.length - 1; i >= 0; i--) { const m = chat[i]; if (m.who === 'stop' && m.home && m.home !== room && isRoom(m.home) && !(stopActive() && m.why === rec.stop.why)) { chat.splice(i, 1); (chats[m.home] ||= []).push(m); } } }
// The spot a warning was about, when they typed it and no issue holds it yet.
function spotSaid(said) {
  const r = said && areaIn(said); if (!r) return null; const side = saidIn(said, r), w = whose(r, side, said); if (w.c || w.ask?.some(c => c.status !== 'gone' && c.side === side)) return null; const part = said.match(/\b(ankle|foot|heel|calf|shin|toes?|elbow|hand|wrist|forearm|fingers?|groin|buttock|hamstring|quad)\b/i)?.[1].toLowerCase(), name = `${side ? side + ' ' : ''}${part && ALSO[part.replace(/s$/, '')] === r ? part : REGIONS[r].toLowerCase()}`, n = said.match(/\b(\d+)\s*(?:\/|out of)\s*10\b/i)?.[1];
  return { name, p: { region: r, side, title: cap(name), feel: FEELS.filter(f => new RegExp(`\\b${f.split(' ')[0].replace(/s$/, '')}`, 'i').test(said)), ...(n ? { pain: +n } : {}), to: 'new' } };
}
// Names the warning in a note. A "blood clot" in my own words would later read as a clot they had, so then only the spot is named.
const aboutStop = s => { const c = byId(s.cid || s.room), n = spotSaid(s.said)?.name || (s.cid || s.region) && c && called(c) || c && called(c) || s.region && REGIONS[s.region].toLowerCase(), ok = !Object.values(HON.RISKS).some(re => re.test(s.why)); return `the warning${n ? ` for ${/^both /.test(n) ? n.replace(/^both /, 'both your ') : 'your ' + n}` : ''}${ok ? ` (${low1(s.why).replace(/\.$/, '')})` : ''}`; };
// The open warning has been dealt with: they were seen, or I misread them.
// Does the issue's own safety check ask about this warning? If not, the short list for the whole body does.
const sureIn = o => !!o && o.status !== 'gone' && (window.KNOW.SAFETY[o.region] || []).some(s => s.why === rec.stop.why);
function clearStop(v, text) {
  let sure = false; if (v === 'misread') WIDER.misread(rec.stop); // the yes behind it was a mistake too: that question is open again
  const note = v !== 'misread' && (text || 'yes'), heart = rec.stop.health, late = rec.stop.after, later = rec.stop.later; delete rec.stop.after; delete rec.stop.later; rec.stop.cleared = day(); closeStop(rec.stop); if (note && rec.hold) { const on = holdsOf().filter(x => x.k !== 'stop' || x.why != null && !sameStop(rec.stop, x)); if (on.length) rec.hold = { ...rec.hold, ...on.at(-1), on }; else delete rec.hold; } if (heart) rec.health = !note ? null : v === 'limits' ? 'limit' : 'seen'; else if (v === 'limits') setLimits(text);
  if (note) { const n = noteIn(`Seen about ${aboutStop(rec.stop)}, ${v === 'limits' ? 'cleared with limits' : 'cleared for everything'}${text ? ': ' + text : ''}`, text), o = rec.stop.cid || rec.stop.room; if (byId(o)) n.cid = o; } else { const o = byId(rec.stop.cid || rec.stop.room); const all = LEVELS[rec.stop.level].rank > 1; for (const c of o && o.status !== 'gone' ? [o] : live()) reask(c, all && !!o); sure = all && live().length > 0 && !sureIn(o); } // read in one issue's chat: that one is asked again. Read anywhere else: all of them
  if (rec.stop.bone) boneSeen(rec.stop.bone, note); const c = theIssue()?.judged && theIssue().status !== 'gone' ? theIssue() : null, js = live().filter(c => c.judged); if (heart) for (const c of js) c.offered = null; const seenT = note && (rec.tries || []).filter(t => t.id === rec.stop.tid || t.due);
  if (seenT) for (const t of seenT) { t.checked = 1; const c = byId(t.cid); if (c) { markSeen('nerve', c); c.offered = null; } } else for (const t of rec.tries || []) if (t.id === rec.stop.tid || t.due) { for (const k of ['how', 'now', 'told', 'due', ...(t.guess ? ['result', 'guess'] : [])]) delete t[k]; t.ask = true; }
  const spot = (!byId(rec.stop.cid) && !heart && (note || live().length)) ? spotSaid(rec.stop.said) : null; if (spot) pushCard({ who: 'yn', ask: 'keep', k: 'keep.' + spot.name, cid: null, spot: spot.name, d: [{ problem: spot.p }], text: rec.stop.said, kind: 'asked whether to keep the spot behind the warning as an issue' });
  const rest = rec.stop.also?.pop(); if (late && !rest) pushMsg({ who: 'yn', ask: 'after', k: 'after', text: late, kind: 'asked whether it started after the treatment' });
  if (rest) { rec.stop = { ...rest, also: rec.stop.also, ...(late ? { after: late } : {}), ...(later ? { later } : {}) }; pushMsg({ who: 'sys', text: note ? 'Saved to your record. There is one more thing to deal with.' : 'Okay. There is one more thing to deal with.' }); if (note && v === 'limits' && !heart) text ? askLimok() : askYn('limits', null); stopHome(); pushMsg({ who: 'stop', level: rest.level, why: rest.why, home: rest.room }); advance(); return; }
  reread = !note && live().length > 0; pushMsg({ who: 'sys', kind: note ? undefined : 'the user said the warning misread them, so the safety questions are asked again', text: note ? v === 'limits' ? heart ? 'Saved to your record. I keep it to an easy walk until they say more is fine.' : 'Saved to your record. I keep every plan at the easiest step, with no running, jumping or heavy lifts, until they lift your limits.' : 'Saved to your record. We can carry on.' : live().length ? 'Okay. I will run the safety check again so we are both sure.' : 'Okay. Let me read that again.' });
  stopHome(); if (heart && note && !regionWaiting() && (c || !js.length)) offer(c); if (!blocked()) { const due = (rec.tries || []).filter(t => t.due); if (due.length) closeTry(...due); } if (note && v === 'limits' && !heart) text ? askLimok() : askYn('limits', null); if (later) pushSign(); else if (sure) pushWorry(); advance(); if (!note && !live().length && !later) ask();
}
function fixFact(c, e) {
  if (room !== c.id) openRoom(c.id);
  if (busyHere()) return toast('One moment'); if (blocked()) return toast('Get the warning in your chat checked first');
  if (e.try) { const t = rec.tries.find(t => t.id === e.try); if (!t) return; for (const k of TK.slice(1)) delete t[k]; delete t.told; delete t.checked; t.ask = true; const z = chat.at(-1); if (z?.who === 'next') chat.pop(); return advance(); }
  pushCard({ who: 'q', k: e.k, cid: c.id, fix: 1 }); save(); paint();
}
const WATCH = /Go to emergency the same day.*?both legs\./;
// Measured on invented cases the rules had not been fitted to (v2/accuracy_hands.cjs, held half). Round, on purpose.
const HITS = { 'Fits best': 'a bit more than half the time', 'Best guess so far': 'about half the time', 'Possible fit': 'about 1 time in 6' };
// The guess in two lines: its name, and what they said that fits it. Who should look at it stays in sight. The rest is one tap away.
function drawThink(m) {
  if (!m.list.length) return h('div', { class: 'card think' }, h('h3', {}, headed(m, 'I can’t tell yet')), h('p', {}, 'What you told me does not fit one of the patterns I know well. That happens a lot, and it is better than a wrong guess. A physiotherapist can feel and test things a phone cannot. '), m.see && h('p', {}, m.see));
  const [a, ...rest] = m.list, watch = !WATCH.test(a.see || '') && rest.map(r => r.see?.match(WATCH)?.[0]).find(Boolean);
  const see = [a.see, watch].filter(Boolean).join(' ');
  return h('div', { class: 'card think' }, h('div', { class: 'qh' }, h('h3', { class: 'small' }, headed(m, 'my guess')), h('span', { class: 'tag' + (/best/i.test(a.how) ? '' : ' lo') }, a.how)), h('h2', {}, a.n), a.yes.length > 0 && h('p', {}, `It fits this: ${W.and(W.plainFirst(a.yes).slice(0, 3))}.`), see && h('p', { class: 'see' }, see),
    byId(m.cid) && byId(m.cid).status !== 'gone' && h('button', { class: 'link', onclick: () => { go('space', m.cid); $('#space .wide')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); } }, 'Compare it with all known problems'),
    h('p', { class: 'small' }, `${HITS[a.how] ? `In tests on made-up cases, “${a.how.toLowerCase()}” was right ${HITS[a.how]}. ` : ''}Not a diagnosis.${see ? '' : ' No better in 4 to 6 weeks? Have it looked at.'}`),
    keep(m.cid + '|think', 'Why I think so, and what else it could be', h('p', {}, a.what), h('p', {}, a.why),
    a.yes.length > 0 && h('p', {}, h('b', {}, 'Points to it: '), W.plainFirst(a.yes).join(', ') + '.'), a.no.length > 0 && h('p', {}, h('b', {}, 'Doesn’t fit: '), a.no.join(', ') + '.'),
    rest.length > 0 && h('div', {}, h('h3', {}, 'Could also be'), ...rest.map(r => h('p', { style: 'margin-top:6px' }, h('b', {}, r.n + '. '), r.yes.length ? `Because of: ${r.yes.join(', ')}.` : ''))),
    m.far && h('p', {}, h('b', {}, `It may not come from there. `), `${m.far.n} in your ${m.far.from} can be felt in this spot too.${m.far.yes.length ? ` Because: ${m.far.yes.join(', ')}.` : ''}`),
    m.rest && h('div', { class: 'see' }, h('p', {}, h('b', {}, 'I checked myself. '), `My guess rests on one answer: ${m.rest.say}. Without it I would say ${m.rest.to[0].toLowerCase() + m.rest.to.slice(1)}.`), byId(m.cid) && m === chat.findLast(x => x.who === 'think' && x.cid === m.cid) && h('button', { class: 'link', onclick: () => fixFact(byId(m.cid), { k: m.rest.k }) }, 'Check that answer')),
    h('p', { class: 'small' }, `${a.time ? `Usually takes ${a.time}. ` : ''}This comes from draft rules that a physiotherapist hasn’t checked yet.`)));
}
// A test of both sides starts with the better one, so the picture does too.
const firstSide = (t, s) => t.sides ? { left: 'right', right: 'left' }[s] || s : s;
// A length is kept in cm, because the tests count in cm. It is shown in inches first. Someone who types inches (3 in, 3\") is understood too.
const inch = (n, u) => u === 'cm' ? `${+(n / 2.54).toFixed(1)} inches (${n} cm)` : `${n} ${u}`;
const numIn = (s, u) => { const n = parseFloat(s.replace(',', '.')); return u === 'cm' && /in|"|”|″/i.test(s) ? +(n * 2.54).toFixed(1) : n; };
function drawTest(m, i) {
  const t = window.KNOW.noSides(byId(m.cid), TESTS[m.id]), ready = !m.done && !busyHere() && i === chat.length - 1;
  if (m.done) return h('div', { class: 'qa' }, h('span', {}, t.name), h('b', {}, m.done)); if (!ready) return h('div', { class: 'small' }, `${t.name}: not done.`);
  const pic = MOVEUI.look('t_' + m.id, { side: firstSide(t, byId(m.cid)?.side), name: t.name, fig: t.fig }).el;
  const inp = {}, field = k => h('label', { class: 'f' }, k === 'one' ? cap(t.unit) : `${cap(k)} side${t.unit === 'cm' ? ', in cm' : ''}`, inp[k] = h('input', { class: 'num', inputMode: 'decimal', id: 'tv-' + k, placeholder: t.unit, autocomplete: 'off', value: MOVEUI.timed(m, k) ?? '' }), t.up && MOVEUI.clock(m, k, t.clock, { up: 1, lead: 3, done: n => { const e = document.getElementById('tv-' + k); if (e) e.value = n; } }));
  return h('div', { class: 'card' }, h('div', {}, h('h3', {}, headed(m, 'one quick test')), h('h2', { style: 'margin-top:4px' }, t.name)), pic, h('ol', {}, ...t.how.map(x => h('li', {}, x))), t.clock && !t.up && MOVEUI.clock(m, 't', t.clock, { lead: 3 }), h('p', { class: 'small' }, t.means),
    t.pick ? h('div', { class: 'chips' }, ...t.pick.map(([v, w]) => h('button', { class: 'chip', onclick: () => testDone(m, v, w) }, w))) : h('div', { class: 'list' }, h('div', { class: t.sides ? 'two' : '' }, ...(t.sides ? ['left', 'right'] : ['one']).map(field)), h('button', { class: 'go', onclick: () => { const v = Object.entries(inp).map(([k, e]) => [k, numIn(e.value, t.unit)]); if (v.some(([, n]) => !(n >= 0 && n < 1000))) { toast('Add a number for each box'); return; } testDone(m, Object.fromEntries(v), v.map(([k, n]) => (k === 'one' ? '' : k + ' ') + inch(n, t.unit)).join(', ')); } }, 'Save my result')),
    h('div', { class: 'qf' }, h('button', { class: 'link', onclick: () => testDone(m, 'hurt', 'Stopped, it hurt too much') }, 'It hurts too much'), h('button', { class: 'link', onclick: () => testDone(m, null, 'Skipped') }, 'Skip')));
}
function testDone(m, v, text) {
  m.done = text; const c = byId(m.cid), was1 = c && W.weigh(c, rec), t = TESTS[m.id], before = rec.tests.filter(x => x.id === m.id && x.vals).at(-1);
  if (v != null) rec.tests.push({ id: m.id, cid: m.cid, at: day(), text, vals: typeof v === 'object' ? v : null, flag: v === 'hurt' ? 'hurts' : flagTest(m.id, v) });
  if (typeof v === 'object' && v && before) pushMsg({ who: 'app', text: Object.keys(v).map(k => { const d = v[k] - before.vals[k], w = k === 'one' ? 'It' : cap(k); return `${w} went from ${t.unit === 'cm' ? inch(before.vals[k], 'cm') : before.vals[k]} to ${inch(v[k], t.unit)}${Math.abs(d) >= t.real ? (d > 0 ? ', a real gain' : ', a real drop') : ', about the same'}.`; }).join(' ') + ` I only call it a real change past ${inch(t.real, t.unit)}.` });
  if (c && m.again && v === 'hurt') { reask(c); c.judged = c.offered = null; pushMsg({ who: 'app', text: 'Good call to stop. If a check hurts that much, your plan needs another look, so I will go through the safety questions again first.' }); }
  if (c && m.again) { c.recheck = c.recheck?.filter(k => k !== 'test'); if (!c.judged) delete c.recheck; }
  if (!c || m.again) { advance(); return; }
  const was = chat.findLast(x => x.who === 'think' && x.cid === c.id), now = thinkCard(c);
  if (was && now.list[0] && (was.top !== now.top || was.list[0]?.how !== now.list[0].how)) { pushMsg({ who: 'app', text: 'That test shifts the picture a little.' }); pushMsg(now); }
  if (v != null) { const d = W.moved(was1, W.weigh(c, rec)); if (d.up || d.down) { pushMsg({ who: 'app', text: movedText({ ...d, pat: '' }) }); pushMsg(whyCard(c)); } }
  if (regionWaiting()) return advance();
  offer(c); save(); paint();
}
// Taking a plan works it out again first: something may have changed since the card was made.
// Another issue has to answer its safety questions before this routine can run.
const first = w => { if (!unasked(w)) return openRed(w); const from = theIssue(); if (w.id !== room) toast(`First a few safety questions about ${SPACES.yours(w)}`); const same = w.id === room; go('coach', w.id); if (same) advance(); const z = chat.at(-1); if (!same && from && z?.who === 'safety' && !z.done) { z.for = from.id; drawChat(); } };
function takePlan(m) {
  const c = byId(m.plan.cid) || null, ids = l => l.map(x => x.id).sort().join(); if (rec.hold || W.limitsOpen(rec)) { m.done = 'Something changed since I made this plan.'; offer(c); save(); paint(); return; } if (c?.status === 'gone' && !c.judged) { m.done = 'Something changed since I made this plan.'; startCheck(c); return; } if (regionWaiting() || c && !c.judged) { m.done = 'Something changed since I made this plan.'; advance(); return; } if (!c) { const w = holdsUp(null); if (w) { m.done = 'Something changed since I made this plan.'; first(w); return; } }
  const p = planFor(c); if (ids(p.items) !== ids(m.plan.items) || p.lvl !== m.plan.lvl || p.cap !== m.plan.cap) { m.done = 'Something changed since I made this plan.'; pushMsg({ who: 'app', text: 'Something changed since I made that plan, so I worked it out again.' }); offer(c); save(); paint(); return; }
  const old = byId(rec.routine?.cid); if (old && old !== c && !old.lvl) { const l = W.held(old, rec); if (l) Object.assign(old, { lvl: l.n, lvlAt: l.at, lvlPain: l.pain, lvlNow: l.now }); }
  if (c) { const was = W.held(c, rec), now = c.scores.at(-1)?.pain ?? null, same = was && was.n === p.lvl, down = was && p.lvl < was.n;
    Object.assign(c, { lvlAt: same ? was.at : day(), lvlPain: same ? was.pain : down ? Math.min(was.pain ?? 10, now ?? 10) : now, lvlNow: same ? was.now : now, lvlBase: p.base ?? null, lvl: p.lvl }); if (c.lvlPain === 10 && now == null) c.lvlPain = null; delete c.asked; delete c.up; delete c.rest; }
  rec.routine = { ...JSON.parse(JSON.stringify(p)), id: nid('r'), at: day() }; m.done = 'This is your routine now.'; advance(); go('routine');
}
const STOPNOW = 'Stop and call 911 if you get chest pressure, feel faint or can’t catch your breath.';
// Names what kind of move it is in the words of the card before, so the two can be held side by side.
const kindOf = x => (w => w && !new RegExp(`^${w}\\b`, 'i').test(x.why[0]) ? h('b', {}, `${w}: `) : null)(W.WAYS[window.PROOF.MV[x.id]?.way]?.n);
// The old routine can only be kept when nothing they told me speaks against it.
const oldFits = () => { const r = rec.routine, p = W.pause(rec); return p?.k !== 'change' && !(r.items.some(x => MOVES[x.id].press) && (rec.nopress === 'yes' || Object.keys(pressKnown()).length)) && !(rec.health === 'limit' && r.items.some(x => x.id !== 'walk')); };
const planBtns = m => [h('button', { class: 'go', onclick: () => takePlan(m) }, 'Make this my routine'), h('button', { class: m === chat.at(-1) ? 'link' : 'go alt', onclick: () => { $('#box').focus(); toast('Tell me what to change'); } }, 'Change something'), m.plan.cid && rec.routine?.cid === m.plan.cid && oldFits() && h('button', { class: 'link', onclick: () => keepOld(m) }, 'Keep the one I have')];
// What now, after a check: one line and one button.
function drawEnd(m, last) {
  const c = byId(m.cid), r = rec.routine, x = c && m.to !== 'start' ? SPACES.step(c) : null, chatty = !x || ['plan', 'ask', 'safe', 'wait', 'stop'].includes(x.k), [t, on] = m.to === 'start' && r ? ['Start the session', () => startRoutine()] : r ? ['Open my routine', () => go('routine')] : c && !chatty ? [x.b, x.go] : c ? ['See what I know about it', () => { SPACES.open('over'); go('space', c.id); }] : ['Go to Today', () => go('today')];
  return h('div', { class: 'card end' }, h('p', {}, m.text), h('button', { class: 'go' + (last ? '' : ' alt'), onclick: on }, t));
}
function drawPlan(m, open) {
  const p = window.KNOW.sidesFor(m.plan, byId(m.plan.cid)); return h('div', { class: 'card' }, h('h2', {}, p.title), open && rec.limits?.text && h('p', {}, h('b', {}, 'Your limits: '), `${rec.limits.text}. I may read that wrong, so check every move against it.`.replace('..', '.')), h('div', { class: 'moves' }, ...p.items.map(x => h('div', {}, h('p', {}, h('b', {}, MOVES[x.id].name), `, ${dose(x)}${x.warm ? ', as a warm-up' : ''}`), x.why?.length > 0 && h('p', { class: 'small' }, kindOf(x), kindOf(x) ? low1(x.why[0]) : x.why[0]), MOVEUI.takes(x.id) && h('p', { class: 'small needs' }, MOVEUI.takes(x.id))))), h('p', {}, `${p.days}. Some discomfort is fine up to ${p.cap} out of 10, as long as it settles by the next morning.`), p.eased && h('p', {}, 'It is no heavier than the one I halved after your last session. If it goes well, it grows again.'), p.reached && h('p', {}, 'What you already do keeps the amount you reached.'), p.keep && h('p', {}, p.keep), p.bet && h('p', {}, `My bet: your ${p.from} out of 10 is down by at least 2 by ${nice(p.bet.by)}. If not, I got it wrong and we change the plan.${p.bet.weeks > 4 ? ' If nothing has moved in 4 weeks, we change something sooner.' : ''}`),
    p.items.some(x => x.why?.length > 1) && keep((p.cid || '') + '|moves', 'Why these moves', h('ul', {}, ...p.items.map(x => [x, x.why?.slice(1).join(' ') || x.because?.say || x.why?.[0]]).filter(x => x[1]).map(([x, t]) => h('li', {}, h('b', {}, MOVES[x.id].name + '. '), t)))),
    p.gone?.length > 0 && keep((p.cid || '') + '|gone', 'What I left out, and why', h('ul', {}, ...p.gone.map(g => h('li', {}, h('b', {}, MOVES[g.id].name + '. '), g.say, g.when ? ` Back ${g.when}.` : '')))), p.lifts?.length > 0 && trains() && keep((p.cid || '') + '|lifts', 'What about my usual lifts?', h('ul', {}, ...p.lifts.map(l => h('li', {}, h('b', {}, `${l.n}: ${l.do.toLowerCase()}. `), l.do === 'Keep' ? '' : l.say)))),
    h('p', { class: 'small' }, STOPNOW),
    m.done ? h('p', { class: 'small' }, m.done) : open && !busyHere() && h('div', { class: m === chat.at(-1) ? 'nextbar' : 'list' }, ...planBtns(m))); // the newest one keeps its button in view
}
const mins = s => s >= 120 ? `${Math.round(s / 60)} minutes` : `${s} seconds`;
const dose = x => x.walk ? `${x.sets} × run ${mins(x.secs)}, then walk ${mins(x.walk)}` : `${x.sets > 1 || x.reps ? x.sets + ' × ' : ''}${x.secs ? mins(x.secs) : x.reps}${x.side === 'each' ? ', each side' : x.side ? `, ${x.side} side` : ''}`;
const clock = s => s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s}s`;

// ---------- routine ----------
// The saved routine only runs while every move in it still passes today's rules. If one doesn't, this says why and what comes next.
function unpause(P) {
  const g = theGoal(); if (g && !['hold', 'yes'].includes(P.k)) { const r = GOALS.renew(g); if (r) r.note = `I changed the plan. ${P.say}`; save(); go('routine'); return toast(r ? 'Changed to what fits today' : 'Nothing fits today'); }
  const c = byId(P.cid) || null, mine = byId(rec.routine?.cid) || null;
  if (P.k === 'hold') askYn('hold', null); else if (P.k === 'yes') askYn('yes', null, { of: P.of });
  else if (P.k === 'rest' && mine && mine.status !== 'gone' && mine.judged) startCheck(mine);
  else if (P.brk) { const x = rec.risks[P.brk]; askBreak(null, { ...x, said: x.t }, P.brk); }
  else if (['bone', 'nerve', 'lock'].includes(P.k) && c) { pushMsg({ who: 'app', text: P.say }); P.k === 'bone' ? askBone(c) : askYn(P.k, c, { from: 1 }); }
  else { if (mine) mine.offered = null; pushMsg({ who: 'app', text: `I paused your routine. ${P.say} Here is one that fits today.` }); if (mine?.status === 'gone' && !mine.judged) startCheck(mine); else if (mine && !mine.judged || regionWaiting()) advance(); else if (!mine && holdsUp(null)) return first(holdsUp(null)); else { if (mine && P.k === 'change') mine.same = 1; try { offer(mine); } finally { if (mine) delete mine.same; } } }
  save(); go('coach');
}
// Limits and "wait" can be lifted from the routine and from the record.
const tillSay = x => x.end ? x.end > day() ? ` On ${nice(x.end)} I ask you whether that is over.` : ' The time you named is up, so I ask you about it in the chat.' : '';
const orders = record => [record && rec.hold && h('div', { class: 'row' }, h('div', {}, h('h3', {}, 'You were told to wait'), h('p', { class: 'small' }, `Since ${nice(rec.hold.at)}. No routine until they say so.${tillSay(rec.hold)}`)), h('button', { class: 'link', onclick: () => { askYn('hold', null); save(); go('coach'); } }, 'They say I can start')),
  rec.limits && h('div', { class: 'row', style: 'grid-template-columns:minmax(0,1fr)' }, h('div', {}, h('h3', {}, 'Your limits'), h('p', { class: 'small' }, `${rec.limits.text ? rec.limits.text + '. ' : ''}Given ${nice(rec.limits.at)}.${tillSay(rec.limits)} ${limList() ? `Off limits: ${limList()}. ` : ''}Easy steps only, no running, jumping or heavy lifts. I may read your limits wrong, so check every move against them.`.replace('..', '.'))), h('div', { style: 'display:flex;gap:22px' }, h('button', { class: 'link', onclick: () => { askYn('over', null, { of: 'limits', asked: 1 }); save(); paint(); go('coach'); } }, 'They lifted them'), h('button', { class: 'link', onclick: () => { askLimok(); save(); paint(); go('coach'); } }, 'Change'))),
  record !== 1 && healthLine()];
const limList = () => W.limitsOpen(rec) ? '' : W.and([...new Set((rec.limits?.no || []).map(W.limName))].filter(Boolean).map(t => t[0].toLowerCase() + t.slice(1)));
const allSay = o => `You said I misread you. So the safety questions about your ${called(o)} come first, and every session waits for them.`;
// Why the routine of the open room waits, or nothing when it can start.
const easeIn = () => { if (rec.routine && !blocked() && !rec.hold && !$('#play') && !partOf(rec.routine) && W.afterBreak(rec, rec.routine)) save(); }; // back after a break: smaller first
const MORNING = ['fine', 'better', 'sore', 'worse'], legsNow = () => { easeIn(); if (blocked()) { const o = byId(rec.stop?.cid || rec.stop?.room); return { k: 'warn', say: `There is a warning ${o && o.id !== room ? `from ${SPACES.yours(o)}` : 'in your chat'}. Get that checked first.` }; } if (cardWaits() || W.limitsOpen(rec) && !rec.hold) return { k: 'card', say: 'There is a question waiting in your chat.' }; const p = theGoal() ? GOALS.pause(theGoal()) : W.pause(rec), o = !['hold', 'yes'].includes(p?.k) && rec.routine ? holdsUp(rec.routine) : redWait(); return o && !unasked(o) ? redLegs(o) : o ? { k: 'safe', cid: o.id, say: safeOf(o)?.all ? allSay(o) : safeSay(o, o.id === rec.routine.cid) } : p; }, pauseOf = r => { const was = room; openRoom(isRoom(r) ? r : 'gen'); try { return rec.routine ? legsNow() : null; } finally { openRoom(was); } };
// ---------- a new plan next to the old one ----------
const inside = (k, fn) => { const was = room; openRoom(isRoom(k) ? k : 'gen'); try { return fn(); } finally { openRoom(was); } };
// Does the saved routine still say what the rules say today? fits: the same, or only a step up away. Worked out once per state of the record, because every screen asks.
const fitMem = new Map(); function fitOf(c) {
  const r = rec.routines[c.id], key = sig([day(), rec.complaints, r.items, r.lvl, r.keep, rec.limits, rec.health, rec.nopress, rec.prefs, rec.risks, rec.yes, rec.stop?.cleared, rec.hands?.length, rec.tests.length, rec.sessions.length, rec.tries, rec.notes.length]), was = fitMem.get(c.id); if (was?.key === key) return was.v;
  const v = inside(c.id, () => { if (samePlan(c)) return 'same'; const p = planFor(c), h = W.held(c, rec); return h && p.lvl > h.n && p.items.length ? 'harder' : 'other'; }); fitMem.set(c.id, { key, v }); return v;
}
// The plan card of an issue that still waits for an answer.
const planWaits = c => { const m = (chats[c.id] || []).findLast(m => m.who === 'plan' && m.plan?.cid === c.id); return m && !m.done ? m : null; };
// Why the saved routine of an issue has to rest although nothing is wrong with the person: its questions are open again (ask), something changed since it was made (look), or a new plan for that waits for a yes or a no (plan). A step up never stops the old one.
function swapOf(k) {
  const c = byId(k), r = rec.routines[k]; if (!c || !r || c.status === 'gone') return null; if (!c.judged) return { k: 'ask' }; if (!c.offered && fitOf(c) === 'other') return { k: 'look' };
  if (c.rest) return { k: planWaits(c) ? 'plan' : 'look' }; return stopActive() && r.touch !== 'high' || rec.health === 'limit' && r.items.some(x => x.id !== 'walk') ? { k: planWaits(c) ? 'plan' : 'look' } : null;
}
function goNew(k) {
  const s = swapOf(k), c = byId(k); openRoom(k); if (s?.k === 'look') c.offered = null; if (s?.k === 'plan') { const i = chat.indexOf(planWaits(c)); if (i < chat.length - 1) chat.push(...chat.splice(i, 1)); save(); } else advance(); go('coach');
}
// Another issue that is gone or calm again gives back what it took from this routine: exercises that fit now, and that were out while it was as sore as on the day this routine was made.
function givenBack(c) {
  const r = rec.routines[c.id], key = o => `${o.id}|${r.at}`, back = o => ({ ...o, status: 'active', goneAt: undefined, scores: (o.scores || []).filter((s, i) => !i || s.at <= r.at) }), sore = o => (o.scores || []).at(-1)?.pain || 0;
  const l = rec.complaints.filter(o => o.id !== c.id && !c.gave?.includes(key(o)) && (o.status === 'gone' ? o.goneAt && r.at <= o.goneAt && daysSince(o.goneAt) < 90 : o.at <= r.at && sore(back(o)) >= 5 && sore(o) < 5)); if (!l.length) return null;
  const more = inside(c.id, () => planFor(c)).items.filter(x => !r.items.some(y => y.id === x.id)); for (const o of more.length ? l : []) { const no = W.others(c, { ...rec, complaints: rec.complaints.map(x => x === o ? back(o) : x) }), got = more.filter(x => no(x.id)); if (got.length) return { key: key(o), say: `${cap(SPACES.yours(o))} ${SPACES.plural(o) ? 'are' : 'is'} ${o.status === 'gone' ? 'gone' : 'calmer'}, so ${W.and(got.map(x => MOVES[x.id].name.toLowerCase()))} can come back into this routine.` }; } return null;
}
// Something new that does not stop the old routine: a harder version, or a plan they asked for.
const stepUp = c => { const h = W.held(c, rec); return !!c.up && !!h && c.up === h.n + '|' + h.at && W.levelOf(c, rec) > h.n; };
function news(c) {
  const r = rec.routines[c.id]; if (!r || c.status === 'gone' || !c.judged || blocked() || c.recheck || swapOf(c.id)) return null; const held = !!pauseOf(c.id); if (planWaits(c)) return { t: 'New routine ready', say: `Your new routine is ready.${held ? '' : ' The old one goes on until you take it.'}`, b: 'Look at the new one', go: () => { openRoom(c.id); const i = chat.indexOf(planWaits(c)); if (i < chat.length - 1) chat.push(...chat.splice(i, 1)); save(); go('coach'); } };
  if (held) return null; // no step up while the routine is held back
  const gb = givenBack(c); if (gb) return { t: 'Exercises can come back', say: gb.say, b: 'Look at it', go: () => { openRoom(c.id); (c.gave ||= []).push(gb.key); pushMsg({ who: 'app', text: gb.say }); offer(c); save(); go('coach'); } };
  return stepUp(c) || !c.offered && fitOf(c) === 'harder' ? { t: 'Harder version ready', say: 'A harder version is ready. Your old one goes on until you take it.', b: 'Look at it', go: () => { openRoom(c.id); if (chat.at(-1)?.who !== 'next') { pushMsg({ who: 'app', text: W.goodWeeks(c, rec) ? 'That makes two good weeks. You are ready for one step more, so I can update your routine.' : 'It has calmed down since we started, so I can take you one step further.' }); pushMsg({ who: 'next', cid: c.id }); } save(); go('coach'); } } : null;
}
// "Keep my old one" on a plan card.
function keepOld(m) { const c = byId(m.plan.cid); m.done = 'You kept the routine you had.'; if (c) { delete c.rest; delete c.up; c.offered = day(); } pushMsg({ who: 'app', text: `Then your old routine goes on. Stop when it hurts more than ${rec.routine?.cap || 4} out of 10, and tell me here when you want to change it.` }); advance(); }
// Every road into a session goes through here, so nothing starts past a warning, a pause or an open question.
// from: the screen it was started on, so leaving goes back there.
function startRoutine(from) {
      const r = rec.routine, legs = legsNow(); if (!r || theIssue()?.status === 'gone' || theGoal()?.st === 'gone') return go('routine'); if (blocked()) { toast('Get the warning in your chat checked first'); return SPACES.warn(); }
      if (busyHere()) return toast('One moment, I am still reading your last message');
      if (legs?.k === 'card') { if (!cardWaits()) askLimok(); advance(); return go('coach'); } if (legs?.k === 'red') return openRed(byId(legs.cid)); if (['hold', 'yes'].includes(legs?.k)) return unpause(legs);
      const hu = holdsUp(r); if (hu) return first(hu);
      if (rec.nopress !== 'no' && r.items.some(x => MOVES[x.id].press)) { if (askedHealth()) return go('coach'); if (rec.nopress == null) pushMsg({ who: 'presschk', cid: r.cid || null, kind: 'one safety question before any deep tissue work' }); else offer(byId(r.cid) || null); save(); return go('coach'); }
      if (!rec.health || rec.health === 'now') { askHealth({ cid: r.cid, start: 1 }, 'one health question before the routine'); return go('coach'); }
      if (r.cid && swapOf(r.cid)) return goNew(r.cid); // it changed since this routine was made: finish the questions and see the new plan first
      if (!r.cid && ((stopActive() && r.touch !== 'high') || (rec.health === 'limit' && r.items.some(x => x.id !== 'walk')))) { offer(null); save(); return go('coach'); }
      if (legs) return unpause(legs);
      if (SPACES.morning(r)) return SPACES.askMorning(room, () => startRoutine(from)); // how the last one went decides what this one is
      play(from);
}
// The morning after, for one issue. Every screen asks it, and the answer lands in that issue's own room. Says 'fine' when the next session can start.
function morningIs(k, v) {
  const r = rec.routines[k], s = SPACES.morning(r); if (!s) { paint(); return ''; } let out = v;
  inRoom(k, () => { s.next = v; s.nt = Date.now(); const a = adjust(rec), c = byId(r.cid); r.note = a; const now = c && W.held(c, rec), up = v === 'fine' && c?.judged && c.offered && !blocked() && !c.recheck && now && W.levelOf(c, rec) > now.n, key = up && now.n + '|' + now.at;
    if (up && c.asked !== key) c.asked = c.up = key; // the step up stands next to the session, see news()
    else if (v === 'worse') { if (!boneFlare(r.items.map(x => x.id))) pushMsg({ who: 'app', text: a }); advance(); out = 'chat'; } });
  save(); if (out === 'chat' && !(screen === 'today' && SPACES.mornings().length)) { go('coach', k); return out; } paint(); toast(r.note || 'Routine updated'); return out;
}
// "Is it working?", for one issue.
function checkNow(c) { if (blocked()) { toast('Get the warning in your chat checked first'); return SPACES.warn(); } openRoom(c.id); carry(); if (regionWaiting()) { advance(); return go('coach'); } go('coach'); startCheck(c); }
// The question about the whole person that every session waits for.
function whole() { const w = !cardWaits() && !W.limitsOpen(rec) && allWait(); if (w) { go('coach', w.id); advance(); return; } const k = Object.keys(chats).find(k => chats[k].some(m => !m.done && ['worry', 'yn'].includes(m.who) && (!m.cid || ['after', 'told', 'limits', 'limok', 'sign'].includes(m.ask)))); if (!cardWaits()) { askLimok(); advance(); return go('coach'); } go('coach', k && isRoom(k) && k !== room && chats[k].some(m => !m.done && m.cid && m.who === 'yn') ? k : undefined); }
function drawRoutine() {
  if (theGoal()) return GOALS.drawPlan($('#routine')); const r = rec.routine, root = $('#routine'), own = theIssue(), off = own?.status === 'gone'; if (!r) { const c = own, x = c && !off ? SPACES.step(c) : null; root.replaceChildren(h('div', { class: 'pad empty' }, h('h1', {}, 'No routine yet'), off ? SPACES.backCard(c) : h('p', {}, c ? `${cap(SPACES.yours(c))} ${SPACES.plural(c) ? 'get a routine of their' : 'gets a routine of its'} own. ${x ? x.say : ''}` : 'Tap where it bothers you, or tell your coach. You will have a short routine after a few questions.'), !off && h('button', { class: 'go', onclick: () => x ? x.go() : go(wide.matches ? 'coach' : 'body') }, x ? x.b : 'Start with my body'))); return; }
  const t = SPACES.when(r), legs = off || t.k === 'new' ? null : legsNow(), look = legs?.k === 'change' && [...near()].reverse().find(c => ['nerve', 'lock'].includes(waitsFor(c))), L = own && !off && SPACES.lookDue(own, r), quiet = !legs && ['done', 'rest', 'wait'].includes(t.k);
  const had = off || t.k === 'done' ? null : SPACES.doneFor(r), twice = x => { const d = had?.get(x.id); return d && h('p', { class: 'small' }, `${SPACES.withIt(d)}${d.left ? `. Only the ${d.left} side is left` : ''}.`); };
  const el = h('div', { class: 'pad' }, h('div', {}, h('h1', { class: own ? 'sr' : '' }, own ? `${SPACES.short(own)} routine` : r.title), h('p', { class: 'small' }, `${off ? r.days : SPACES.daysSay(r)}. Started ${nice(r.at)}. ${SPACES.count(r)}`)), off && SPACES.backCard(own),
    !off && SPACES.morningCard(r.cid || 'gen'),
    r.note && !off && h('p', {}, r.note),
    legs && h('div', { class: 'card' }, h('h3', {}, 'Paused'), h('p', {}, `${SPACES.pausedBy(legs)} ${legs.k === 'change' ? 'I can make you one that fits today.' : legs.k === 'rest' ? '' : 'This routine waits until then.'}`), look && h('button', { class: 'link', onclick: () => { askYn(waitsFor(look), look, { from: 1 }); save(); go('coach'); } }, `Someone has checked my ${W.spotOf(look)}`)),
    ...(off ? [] : orders(legs?.k !== 'hold')),
    off ? null : t.k === 'new' ? h('div', { class: 'card day1' }, h('p', {}, t.say), h('button', { class: 'go', onclick: () => goNew(own.id) }, t.b)) : quiet ? h('div', { class: 'card day1' }, h('p', {}, t.say), h('button', { class: 'go alt', onclick: () => startRoutine() }, t.k === 'wait' ? 'Do it today anyway' : 'Do it anyway'))
      : h('button', { class: 'go' + (legs ? ' alt' : ''), onclick: () => startRoutine() }, !legs && partOf(r) ? `Carry on, ${doneOf(r)} of ${r.items.length} done` : legs ? legs.k === 'warn' ? 'See the warning' : ['card', 'red'].includes(legs.k) ? 'Answer it' : legs.k === 'safe' ? 'Answer them' : legs.k === 'hold' ? 'They say I can start' : legs.k === 'yes' ? HEALTH.is(legs.of) ? 'Answer it' : 'They say it is fine' : legs.k === 'change' ? 'Show me one that fits' : legs.k === 'rest' ? 'Check how it is now' : 'See what has to happen first' : 'Start'),
    own && !off && (y => y && h('div', { class: 'row' }, h('p', {}, y.say), h('button', { class: 'link', onclick: y.go }, y.b)))(news(own)),
    !off && h('p', { class: 'small' }, STOPNOW),
    h('div', { class: 'list' }, ...(off ? r : SPACES.least(r)).items.map(x => { return h('button', { class: 'item', onclick: () => showMove(x) }, MOVEUI.pic(x.id, { side: MOVEUI.sideOf(x) }), h('div', {}, h('h3', {}, MOVES[x.id].name), h('p', { class: 'small' }, dose(x)), MOVEUI.needOf(x.id) && h('p', { class: 'small needs' }, `You need: ${MOVEUI.needOf(x.id)}.`), twice(x), x.less && h('p', { class: 'small' }, SPACES.lessSay(x)), x.note && h('p', { class: 'small' }, x.note))); })),
    r.keep && !off && h('p', {}, r.keep),
    L && h('div', { class: 'row' }, h('div', {}, h('h3', {}, 'Is it working?'), h('p', { class: 'small' }, L.n <= 0 ? 'Time to check.' : `Check in ${L.n} day${L.n === 1 ? '' : 's'}, or any time.`)), h('button', { class: 'link', onclick: () => checkNow(own) }, 'Check now')),
    !off && h('button', { class: 'go alt', onclick: () => { go('coach'); fillBox('I want to change my routine: '); } }, 'Ask to change it'));
  root.replaceChildren(el);
}
const showMove = (x, o) => MOVEUI.page(x, o);

let tts; const voice = async t => { tts ??= window.claude?.use ? await window.claude.use('tts') : null; if (tts) tts.speak(t).catch(() => {}); };
// Two short tones, for eyes that are not on the screen: a hold is over, or it is time to change sides.
let ear; const ping = (up = 1) => { try { ear ??= new AudioContext(); ear.resume?.(); [[660, 0], [up ? 880 : 520, .16]].forEach(([f, t]) => { const o = ear.createOscillator(), g = ear.createGain(), a = ear.currentTime + t; o.frequency.value = f; g.gain.setValueAtTime(.0001, a); g.gain.exponentialRampToValueAtTime(.18, a + .02); g.gain.exponentialRampToValueAtTime(.0001, a + .15); o.connect(g).connect(ear.destination); o.start(a); o.stop(a + .17); }); } catch { /* no sound here: the buzz and the words still tell */ } };
// What was done of a session is kept on its routine when it is put off until later (part), so it opens at the same place for the rest of that day, also on another phone.
const partOf = r => r?.part && r.part.d === day() && r.part.ids === r.items.map(x => x.id).join() ? r.part : null;
const doneOf = r => partOf(r)?.res.length || 0;
// A session goes into the history with the moves that were really done. of: how many there were, when it was not all of them.
// id: its own identity, made when it starts, so two phones that both know it never count it twice.
function keepSession(r, res, at, id) { if (!res.length) return; const s = { id: id || sessId(r, at), at, rid: r.id, cid: r.cid, res, ...(res.length < r.items.length ? { of: r.items.length } : {}) }, o = rec.sessions.find(x => MEM.keyOf('sessions', x) === MEM.keyOf('sessions', s) || x.at === s.at && x.rid === s.rid); if (o) MEM.joinSession(o, s); else rec.sessions.push(s); }
const sessId = (r, at) => `s${r.id}.${at}`;
// Another routine for today that has nothing but moves of this session is done with it: the moves are done once and count for both.
function shareOut(r, at) {
  const l = []; for (const [k, o] of Object.entries(rec.routines)) { if (o === r || !o || k !== 'gen' && !onNow(k) || !(w => w.k === 'due' || w.all)(SPACES.when(o))) continue; const d = SPACES.doneFor(o); if (o.items.every(x => d.get(x.id) && !d.get(x.id).left)) l.push([k, o, d]); }
  for (const [, o, d] of l) { const res = SPACES.least(o).items.map(x => ({ id: x.id, felt: d.get(x.id).felt, by: d.get(x.id).by, ...(x.less ? { low: 1 } : {}) })); keepSession(o, res, at); tooMuch(o, res); } return l.map(([k]) => k);
}
// "Too much" makes the routine lighter, also when the session was cut short. Returns what to tell them, or 1 when an old bone injury has to be asked about first.
function tooMuch(r, res) { const bad = res.filter(x => x.felt === 'bad').map(x => x.id); if (!bad.length) return ''; const note = adjust(rec, r), flare = boneFlare(bad); if (note) r.note = flare ? '' : note; return flare ? 1 : note; }
// One that was put off and never picked up again counts as what it was, on the day it was done.
function closeParts() { let n = 0; for (const r of routinesOf(rec)) if (r.part && !partOf(r)) { const p = r.part; delete r.part; keepSession(r, p.res || [], p.at, p.id); tooMuch(r, p.res || []); n++; } if (n) rec.sessions.sort((x, y) => x.at < y.at ? -1 : x.at > y.at ? 1 : 0); return n; }
// Presses where the ball stays on one spot, so the figure stands still too.
const STAYS = new Set(['ball_back_shoulder', 'ball_upper_back', 'ball_glute']);
// Moves where every single repeat changes sides, so there is no "now the other side".
const TURNS = new Set(['bird_dog']);
const CHANGE = 8; // seconds to change sides
function play(from) {
  closeParts(); const r = rec.routine, c = byId(r.cid), kept = partOf(r), felt = id => kept?.res.find(y => y.id === id)?.felt || null, had = SPACES.when(r).k === 'done' ? new Map() : SPACES.doneFor(r), list = SPACES.least(r).items.map(x => had.get(x.id)?.left ? { ...x, side: had.get(x.id).left } : x), res = list.map(x => felt(x.id));
  // Moves that another issue's session already had today stand as done. by: whose session that was.
  const by = list.map((x, k) => { const d = had.get(x.id); return !d || d.left || res[k] && !kept.res.find(y => y.id === x.id).by ? null : d; }); by.forEach((d, k) => { if (d) res[k] = d.felt; }); const now = () => rec.routines[r.cid || 'gen']?.id === r.id ? rec.routines[r.cid || 'gen'] : r, sid = kept?.id || sessId(r, new Date().toISOString()), mine = () => res.filter((v, k) => v && !by[k]).length;
  let n = Math.min(kept?.n || 0, list.length - 1), set = Math.min(kept?.set || 1, list[n].sets || 1), leg = 0, run = null, talk = false, tight = false, ready = false, fig = null, lock = null, gone = false, ui = {}; const root = h('div', { id: 'play', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Session' }); document.body.append(root); MORE.arm(); $('#app').inert = true;
  navigator.wakeLock?.request('screen').then(l => { if (gone) l.release?.(); else lock = l; }).catch(() => {});
  const esc = e => { if (e.key === 'Escape') leave(); }, refit = () => fitIn(); addEventListener('keydown', esc); addEventListener('resize', refit);
  const quit = () => { gone = true; halt(); fig?.stop(); tts?.stop?.(); lock?.release?.(); removeEventListener('keydown', esc); removeEventListener('resize', refit); root.remove(); $('#app').inert = false; setTimeout(wake); };
  // Back to the screen they started from.
  const home = () => { if (from === 'space') return go('space', isRoom(r.cid) ? r.cid : 'gen'); if (from && from !== 'routine' && from !== 'coach') return go(from); if (screen !== 'routine') return go('routine'); paint(); };
  const count = () => res.filter(Boolean).length, done = () => list.map((x, k) => ({ id: x.id, felt: res[k], ...(by[k] ? { by: by[k].by } : {}), ...(x.less ? { low: 1 } : {}) })).filter(x => x.felt), stamp = () => new Date().toISOString().replace(/^.{10}/, day());
  // Every answered move is kept at once, so a reload or a dropped app loses nothing.
  const keepPart = (n1 = n, set1 = set) => { now().part = { d: day(), at: stamp(), id: sid, ids: list.map(x => x.id).join(), n: n1, set: set1, res: done() }; save(); };
  const later = () => { keepPart(); quit(); home(); toast(mine() ? `I keep your place today: ${count()} of ${list.length} done` : 'I keep your place today'); };
  const drop = () => { delete now().part; save(); quit(); home(); };
  // Something feels wrong: the session stops, the place is kept, and the short danger list opens at once.
  const wrong = () => { const on = res[n] && n + 1 < list.length; keepPart(on ? n + 1 : n, on ? 1 : set); quit(); openRoom(isRoom(r.cid) ? r.cid : 'gen'); pushWorry(); save(); go('coach'); };
  // Too much is a reason to stop, not to move on to a harder one.
  const tooBad = () => { res[n] = 'bad'; by[n] = null; if (n >= list.length - 1) return next(); keepPart(n + 1, 1); root.replaceChildren(h('div', {}, ...head(() => rate())), h('div', { class: 'mid', style: 'align-content:center' }, h('h1', { tabIndex: -1 }, 'Stop here for today?'), h('p', {}, 'That was too much today. Stopping now is the better choice. I save what you did and make this easier.')), h('div', { class: 'foot' }, h('button', { class: 'go', onclick: () => end() }, 'Stop for today'), h('button', { class: 'go alt', onclick: () => { next(); toast(`Half the repeats is enough. Stop if it goes over ${r.cap || 4} again.`); } }, 'Go on gently'), h('button', { class: 'link bad', onclick: wrong }, 'Something feels wrong'))); root.querySelector('h1').focus(); };
  const opened = Date.now(); // repeats have no clock: after a few seconds they may be in the middle of one
  const leave = () => {
    if (root.querySelector('.bar.done')) return root.querySelector('.foot .go:last-child').click(); MORE.arm(); const open = root.querySelector('.over'); if (open) { open.remove(); ui.main?.focus(); return; } if (!mine() && set === 1 && !leg && !run && (list[n].secs || Date.now() - opened < 4000)) return drop();
    if (run && !run.off) hold(); const k = count(), box = h('div', { class: 'sheet', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Stop here?' }, h('h2', { tabIndex: -1 }, `Stop here? ${k} of ${list.length} done.`), h('button', { class: 'go bad', onclick: wrong }, 'Something feels wrong'), h('p', { class: 'small' }, STOPNOW), mine() > 0 && h('button', { class: 'go', onclick: () => end() }, 'Save what I did'), h('button', { class: 'go alt', onclick: later }, 'Carry on later'), h('p', { class: 'small' }, 'Later means any time today. I open it at the same place.'), h('button', { class: 'link bad', onclick: drop }, 'Leave without saving'), h('button', { class: 'link', onclick: leave }, 'Keep going'));
    root.append(h('div', { class: 'over', onclick: e => { if (e.target === e.currentTarget) leave(); } }, box)); box.querySelector('h2').focus();
  };
  const own = c || goalOf(r.cid), name = c ? SPACES.short(c) : r.title, head = back => [h('div', { class: 'ptop', style: own ? `--hue:${SPACES.solid(own)}` : '' }, h('button', { class: 'back', 'aria-label': 'Back one step', disabled: !back, onclick: back || null }, '‹'), h('div', { class: 'who' }, h('b', {}, own && h('i', { class: 'hue', 'aria-hidden': 'true' }), name), h('span', { class: 'small' }, `Move ${n + 1} of ${list.length}`)), h('button', { class: 'x', 'aria-label': 'Leave the session', onclick: leave }, '×')),
    h('div', { class: 'bar', 'aria-hidden': 'true' }, ...list.map((_, k) => h('i', { class: k === n ? 'now' : res[k] ? 'done' : k < n ? 'skip' : '' })))];
  const stepNow = () => { const x = list[n], l = legs(x); return MOVEUI.stepsOf(x.id, l[leg], leg + 1 === l.length && !!l[leg]); }, ol = t => h('ol', { class: 'steps' }, ...t.map(t => h('li', {}, t)));
  // What this move takes, with the way out for someone who does not have it: the same muscles without it, when today's rules allow that move, or leave it out.
  const kitRow = x => { const k = window.KNOW.kit(x.id), t = MOVEUI.needOf(x.id), to = k?.swap && !list.some(y => y.id === k.swap) && W.mayDo(k.swap, c, rec) ? k.swap : null; return t && h('p', { class: 'kit' + (k ? '' : ' plain') }, h('b', {}, 'You need: '), k && k.thing !== 'weight' ? `a ${k.thing}.` : `${t}.`, k && h('span', {}, ` No ${k.thing}? `, h('button', { class: 'link inl', onclick: () => to ? swapIn(to, k.thing) : (halt(), next()) }, to ? `Do “${MOVES[to].name}” instead` : 'Leave this one out'))); };
  const swapIn = (id, thing) => { const x = list[n], y = r.goal ? { ...GOALS.itemFor(id), cap: x.cap } : window.KNOW.itemFor(id, window.KNOW.DOSE[r.touch] || window.KNOW.DOSE.medium, c); const z = { ...y, why: [`You have no ${thing}, so this stands in for ${MOVES[x.id].name}.`] }, at = now().items.findIndex(i => i.id === x.id); if (at >= 0) now().items[at] = z; list[n] = z; res[n] = null; by[n] = null; set = 1; leg = 0; now().part || mine() ? keepPart() : save(); step(); toast(`Your routine now has ${MOVES[id].name} there`); };
  const legs = x => x.side === 'each' && !TURNS.has(x.id) ? [x.first || 'left', x.first === 'right' ? 'left' : 'right'] : [x.side === 'each' ? '' : x.side || ''], key = s => s === 'right' ? 'r' : s === 'left' ? 'l' : undefined;
  // The clock goes by the time of day, so it stays right when the phone was busy.
  const halt = () => { clearInterval(run?.id); run = null; };
  const beat = () => { if (!run || run.off) return; const left = Math.max(0, Math.ceil((run.end - Date.now()) / 1000)); if (left !== run.left) { run.left = left; ui.big.textContent = clock(left); } if (!left) { const go = run.then; halt(); go(); } };
  const start = (secs, change, then) => { halt(); run = { end: Date.now() + secs * 1000, left: null, change, then, id: 0 }; beat(); run.id = setInterval(beat, 250); };
  const hold = () => { if (!run) return; if (run.off) { run.end = Date.now() + run.off; run.off = 0; } else { run.off = Math.max(1, run.end - Date.now()); } draw(); };
  // One turn of the clock on one side. Then the other side, with a moment to change, then the round is done.
  const begin = () => { const x = list[n], m = MOVES[x.id]; ping(1); start(x.secs, 0, () => { navigator.vibrate?.([60, 60, 60]); ping(0); sideDone(); }); fig.hold(!m.mins && (MOVEUI.still(x.id) || STAYS.has(x.id))); draw(); };
  const sideDone = () => {
    const x = list[n], l = legs(x); halt(); navigator.vibrate?.(30); fig.hold(0); if (leg + 1 < l.length) { leg++; fig.side(key(l[leg])); if (x.secs) { start(CHANGE, 1, begin); if (talk) voice(`Now the ${l[leg]} side. ${stepNow().say}`); } return draw(); }
    leg = 0; if (set < (x.sets || 1)) { set++; fig.side(key(l[0])); if (talk) voice(`Round ${set}`); return draw(); } rate();
  };
  const next = () => { set = 1; leg = 0; do n++; while (by[n]); if (n < list.length) step(); else end(); };
  // The steps have to be readable without scrolling. The figure takes the room that is left, and when even that is too little (a small phone, big letters) the two lists take turns: first how to get set, then what to do.
  const fitIn = () => { const mid = root.querySelector('.mid'), f = mid?.querySelector('.first'); if (!f) return; tight = false; root.classList.remove('long'); draw(); root.style.setProperty('--mid', mid.clientHeight + 'px'); const over = () => f.scrollHeight > mid.clientHeight - 14; if (!ui.set.hidden && over()) { tight = true; draw(); } let far = over(); if (tight && !ready) { ready = true; draw(); far ||= over(); ready = false; draw(); } root.classList.toggle('long', far); };
  // What the bottom of the screen says and does right now.
  const draw = () => {
    const x = list[n], m = MOVES[x.id], e = MOVEUI.info(x.id), l = legs(x), s = l[leg], sets = x.sets || 1, on = run && !run.change, two = l.length > 1;
    ui.sub.textContent = x.walk ? `Round ${set} of ${sets}: run ${MOVEUI.len(x.secs)}, then walk ${MOVEUI.len(x.walk)}` : m.mins ? MOVEUI.len(x.secs) : `Round ${set} of ${sets}: ${x.secs ? MOVEUI.len(x.secs) : x.reps + ' times'}${s ? `, ${s} side` : x.side === 'each' ? ' each side' : ''}${two ? leg || run ? '' : `, then the ${l[1]}` : ''}`;
    if (!run) ui.big.textContent = x.secs ? clock(x.secs) : `${x.reps}`; ui.lab.textContent = run?.change ? `Now the ${s} side. Change over` : run ? run.off ? 'Paused' : `Hold${s ? `, ${s} side` : ''}`.replace(/^Hold/, MOVEUI.still(x.id) || STAYS.has(x.id) ? 'Hold' : 'Keep going') : leg ? `Now the ${s} side` : x.walk ? set > 1 ? `Walk ${MOVEUI.len(x.walk)} first` : 'Walk 5 minutes to warm up first' : set > 1 && MOVEUI.rest(x) ? MOVEUI.rest(x).replace(' between rounds', ' first').replace(' in between', ' first') : m.mins ? 'Start it when you set off' : x.secs ? 'Get into place first' : 'times';
    const one = tight && set === 1 && !leg && !run && !!e, first = one && !ready; ui.tabs.hidden = !one; [...ui.tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', String(first === !i))); root.classList.toggle('tight', one);
    ui.main.textContent = first ? m.mins ? 'I am ready' : 'I am in place' : run?.change ? 'I am ready' : run ? run.off ? 'Go on' : 'Pause' : x.secs ? 'Start the clock' : two && !leg ? `${cap(s)} side done` : 'Round done'; ui.main.onclick = () => first ? (ready = true, draw()) : run?.change ? begin() : run ? hold() : x.secs ? begin() : sideDone();
    ui.skip.textContent = on ? m.mins ? 'Finish early' : `Skip the rest of this ${MOVEUI.still(x.id) ? 'hold' : 'round'}` : res[n] ? 'Done before, go on' : 'Skip this move'; ui.skip.onclick = () => on ? sideDone() : (halt(), next());
    if (ui.at !== leg) { ui.at = leg; const y = stepNow(); ui.side.textContent = y.say; ui.do.replaceChildren(h('h2', {}, 'Do it'), ol(y.do)); }
    ui.set.hidden = set > 1 || leg > 0 || tight && !first; ui.do.hidden = first; ui.side.hidden = !ui.side.textContent || one && !first; // a small screen shows it with the set-up, and again when the clock runs
    fig?.say(run?.change ? `Now the ${s} side` : s ? `${cap(s)} side` : '');
  };
  const cue = () => { const x = list[n], e = MOVEUI.info(x.id); if (talk) voice(`${MOVES[x.id].name}. ${[...(e?.setup || []), stepNow().say, ...stepNow().do, e?.breath || ''].join(' ')}`); };
  const step = () => {
    halt(); fig?.stop(); ready = tight = false; const x = list[n], m = MOVES[x.id], e = MOVEUI.info(x.id), l = legs(x), P = fig = MOVEUI.player(x.id, { x, small: 1, side: key(l[0]) || (x.side === 'each' && x.first === 'right' ? 'r' : undefined) });
    ui = { sub: h('p', { class: 'sub', 'aria-live': 'polite' }), big: h('div', { class: 'count' }), lab: h('p', { class: 'small', 'aria-live': 'polite' }), main: h('button', { class: 'go' }), skip: h('button', { class: 'link' }), set: h('div', {}, e && [h('h2', {}, 'Get set'), kitRow(x), ol(e.setup)]), do: h('div', {}), side: h('p', { class: 'sideis', 'aria-live': 'polite' }), tabs: h('div', { class: 'which', role: 'group', 'aria-label': 'The steps', hidden: true }, ...['1. Get set', '2. Do it'].map((t, i) => h('button', { class: 'vchip', onclick: () => { ready = i > 0; draw(); } }, t))) };
    const read = h('button', { class: 'link', id: 'talk', hidden: tts === null, onclick: ev => { talk = !talk; ev.target.textContent = talk ? 'Stop reading' : 'Read it to me'; if (talk) cue(); else tts?.stop?.(); } }, talk ? 'Stop reading' : 'Read it to me');
    root.replaceChildren(h('div', {}, ...head(n ? () => { n--; set = 1; leg = 0; step(); } : null)), h('div', { class: 'mid' }, h('div', { class: 'first' }, h('div', {}, h('h1', { tabIndex: -1 }, m.name), ui.sub, GOALS.toward(r, x) && h('p', { class: 'small' }, GOALS.toward(r, x)), ui.side), (P.box.append(MOVEUI.keyOf(x.id) || ''), P.box), ui.tabs, ui.set, ui.do),
      P.flat, x.less && h('p', { class: 'small' }, SPACES.lessSay(x)), e?.tempo && h('p', {}, h('b', {}, x.reps ? 'Speed. ' : 'Meanwhile. '), e.tempo), e && h('p', {}, h('b', {}, 'Breathing. '), e.breath), e && h('p', {}, h('b', {}, 'Stop. '), e.stop), e?.care && h('p', {}, e.care), h('p', {}, MOVEUI.FINE(r.cap || 4)), e && h('details', { class: 'more' }, h('summary', {}, 'What works, and how it should feel'), MOVEUI.legend(x.id), h('p', {}, e.feel), h('p', {}, e.notfeel))),
      h('div', { class: 'foot' }, h('div', { class: 'now' }, h('div', {}, ui.big, ui.lab), ui.main), h('div', { class: 'now' }, ui.skip, read)));
    fitIn(); root.querySelector('h1').focus({ preventScroll: true }); cue();
  };
  const rate = () => { halt(); tts?.stop?.(); fig?.stop(); root.replaceChildren(h('div', {}, ...head(() => { step(); })), h('div', { class: 'mid', style: 'align-content:center' }, h('h1', { tabIndex: -1 }, 'How did that one feel?'), h('p', {}, `${MOVES[list[n].id].name}. Some discomfort is fine. It should settle by tomorrow.`)), h('div', { class: 'foot' }, ...[['fine', 'Fine'], ['some', `Some discomfort, up to ${r.cap || 4} out of 10`], ['bad', `Too much, over ${r.cap || 4}`]].map(([v, t]) => h('button', { class: 'go' + (v === 'fine' ? '' : v === 'bad' ? ' bad' : ' alt'), onclick: () => { if (v === 'bad') return tooBad(); res[n] = v; by[n] = null; if (n + 1 < list.length) keepPart(n + 1, 1); next(); } }, t)))); root.querySelector('h1').focus(); };
  const end = () => {
    halt(); fig?.stop(); tts?.stop?.(); lock?.release?.(); delete now().part; const l = done(); if (!mine() && !(l.length && l.length === list.length)) { save(); quit(); home(); return toast('Nothing was done, so nothing is saved'); } const at1 = stamp(); keepSession(r, l, at1, sid);
    const bad = list.filter((_, k) => res[k] === 'bad'), note = tooMuch(now(), l), flare = note === 1, also = shareOut(now(), at1.replace(/\.\d+Z$/, '.999Z')).map(SPACES.forIt); save();
    root.replaceChildren(h('div', { class: 'bar done' }), h('div', { class: 'mid', style: 'align-content:center' }, h('h1', { tabIndex: -1 }, l.length < list.length ? `${l.length} of ${list.length} done. That counts.` : 'Done. That counts.'), h('p', {}, own && h('b', {}, `${name}. `), flare ? 'That spot had a stress fracture, so I want to ask you something first.' : note || 'I will ask how it felt tomorrow morning, then decide whether to add a little.'), also.length > 0 && h('p', {}, `${cap(W.and(also))} ${also.length > 1 ? 'have' : 'has'} the same moves, so ${also.length > 1 ? 'they are' : 'it is'} done for today too.`)), h('div', { class: 'foot' }, bad.length && !flare ? h('button', { class: 'go', onclick: () => { quit(); send(`I just did my routine. ${bad.map(x => MOVES[x.id].name).join(' and ')} was too much today.`, 1); } }, 'Tell my coach what hurt') : null, h('button', { class: 'go' + (bad.length && !flare ? ' alt' : ''), onclick: () => { quit(); if (bad.length) { advance(); go('coach'); } else home(); } }, 'Finish'))); root.querySelector('h1').focus();
  };
  if (kept && res[n]) { const k = res.findIndex((v, i) => !v && i > n); if (k > 0) { n = k; set = 1; } } if (by[n]) { const k = res.findIndex((v, i) => !v && i >= n), k0 = res.findIndex(v => !v); if (k < 0 && k0 < 0) return end(); n = k < 0 ? k0 : k; set = 1; } step(); const one = by.find(Boolean); if (kept) toast(`Carrying on: ${count()} of ${list.length} done`); else if (one) toast(`${by.map((d, k) => d && MOVES[list[k].id].name).filter(Boolean).join(', ')}: ${low1(SPACES.withIt(one))}. We start at the next move`);
}

// ---------- record ----------
// The older pieces of the Record screen, handed to more.js, which lays them out in its four tabs.
function parts(only) {
  const del = (arr, x) => { if (arr === 'notes') dropNote(x); else { rec[arr] = (rec[arr] || []).filter(y => y !== x); cutId(x, arr); story.forget(MEM.keyOf(arr, x)); const c = byId(x.cid); if (c) c.offered = null; } story.base(rec); if (arr === 'tries') for (const l of Object.values(chats)) { const z = l.at(-1); if (z?.who === 'try' && !z.done && z.tid === x.id) l.pop(); } resume(); };
  const fits = (t, c) => t.cid ? t.cid === c.id : t.region === c.region && W.sameSide(t, c), mineOf = t => only ? fits(t, only) : !rec.complaints.some(c => fits(t, c)); // with no issue asked for: only what no issue shows
  const mineT = rec.tests.filter(mineOf), tests = Object.entries(Object.groupBy ? Object.groupBy(mineT, t => t.id) : mineT.reduce((o, t) => ((o[t.id] ||= []).push(t), o), {}));
  const tries = (rec.tries || []).filter(t => !only || mineOf(t)), mute = t => !t.result || t.result === 'skip', tell = t => { t.ask = true; for (const k of TK) if (t[k] === 'skip') delete t[k]; go('coach', byId(t.cid) ? t.cid : 'gen'); advance(); }, got = W.learned(rec), gaps = [...W.unknown(rec).filter(x => !only || x.t.cid === only.id).map(x => ({ k: 'try', get t() { return this.q; }, q: `${x.t.what ? cap(x.t.what) : W.TRY[x.t.way].n}: ${W.TRYQ[x.k].q(W.TRY[x.t.way].n).replace(/^.*?: /, '')}`, go: () => tell(x.t) })), ...live().filter(c => c.judged && SAFETY[c.region] && (!only || c === only)).flatMap(c => questionsFor(c).filter(q => (c.a?.[q.k] === 'skip' || !window.KNOW.had(c, q.k)) && !q.last && !['age', 'which'].includes(q.k)).map(q => ({ k: q.k, t: askText(q, c), q: `${SPACES.short(c)}: ${askText(q, c)}`, go: () => { if (c.a?.[q.k] === 'skip') delete c.a[q.k]; openRoom(c.id); go('coach'); fixFact(c, { k: q.k }); } }))).slice(0, 3)];
  return { del, dropWords, orders: [...orders(1), healthBox()], open: gaps,
    risks: Object.entries(rec.risks || {}).filter(([, x]) => !x.off).map(([k, x]) => h('div', { class: 'row' }, h('div', {}, h('p', {}, `“${x.t}”`), h('p', { class: 'small' }, `Your words, ${nice(x.at)}. They change which moves and checks are all right for you.`)), h('button', { class: 'link', 'aria-label': `Not true any more: ${x.t}`, onclick: () => { k.startsWith('brk.') ? breakIs({ of: k, spot: x.name }, 'old', null) : rec.risks[k] = { off: 1, w: Date.now() }; again(); save(); drawRecord(); toast('Taken out of what your plan is based on'); } }, 'Not any more'))),
    gone: c => () => { openRoom(c.id); carry(); if (c.status === 'gone') { setBack(c); if (c.judged) { go('coach'); advance(); return; } return resume(); }
      const was = copy({ c, routine: rec.routines[c.id] || null, safe: safeOf(c), chat, on: holdsOf() }), said = () => (chats[c.id] || []).filter(m => m.who === 'me').length, n = said(); if (!setGone(c)) { save(); go('coach'); return; } resume();
      toast(`Marked as gone: ${SPACES.short(c)}`, ['Undo', () => { if (said() !== n || !byId(c.id)) return; const x = byId(c.id); for (const k in x) delete x[k]; Object.assign(x, was.c); if (was.routine) rec.routines[c.id] ||= was.routine; if (was.safe) rec.safety[x.id] = { ...was.safe, w: Date.now() }; else delete rec.safety[x.id]; chats[c.id] = was.chat; openRoom(room); carry(); const l = story.lines.findLast(l => !l.gone && l.ref === x.id && l.s.endsWith(': marked as gone.')); if (l) story.forget(l.id); story.base(rec); save(); paint(); toast('Back as it was'); }]); },
    tryFor: c => { adding = c.id; },
    learned: any() > 0 && h('div', {}, h('h2', {}, 'What I’ve learned about you'), got.length ? h('div', {}, ...got.map(g => h('div', { class: 'row one' }, h('div', {}, h('h3', {}, g.t), h('p', { class: 'small' }, g.sub))))) : h('p', { class: 'small', style: 'margin-top:6px' }, 'This fills up as you tell me what you have tried, and as you do your routine.')),
    tries: any() > 0 && h('div', {}, h('h2', {}, only ? 'What you tried for it' : 'What you have tried'), ...tries.map(t => h('div', { class: 'row' }, h('div', {}, h('p', {}, cap(W.tryLine(t))), h('p', { class: 'small' }, `${mute(t) ? 'You have not said if it helped' : W.verdict(t).tag}. ${byId(t.cid) ? SPACES.short(byId(t.cid)) : REGIONS[t.region] || 'General'}, ${t.by === 'app' ? 'scored by the app' : 'you said'}, ${nice(t.at)}`), mute(t) && h('button', { class: 'link', 'aria-label': `Say if it helped: ${W.tryLine(t)}`, onclick: () => tell(t) }, 'Say if it helped')), h('button', { class: 'link', 'aria-label': `Delete: ${W.tryLine(t)}`, onclick: e => MORE.sure(e.currentTarget.closest('.row'), `Delete “${cap(W.tryLine(t))}”? My advice is then worked out without it.`, 'Delete it', () => { del('tries', t); toast('Deleted'); }) }, 'Delete'))), addTryBox(only)),
    gaps: gaps.length > 0 && h('div', {}, h('h2', {}, 'What I still don’t know'), ...gaps.slice(0, 5).map(g => h('div', { class: 'row' }, h('p', {}, g.q), h('button', { class: 'link', 'aria-label': `Answer: ${g.q}`, onclick: g.go }, 'Answer')))),
    tests: tests.length > 0 && h('div', {}, h('h2', {}, 'Movement tests'), ...tests.map(([id, ts]) => h('div', { class: 'row' }, h('div', {}, h('h3', {}, TESTS[id]?.name || id), h('p', {}, ts.slice(-4).map(t => `${nice(t.at)}: ${t.text}`).join(' → '))), h('button', { class: 'link', 'aria-label': `Delete the last result: ${TESTS[id]?.name || id}`, onclick: e => MORE.sure(e.currentTarget.closest('.row'), `Delete “${ts.at(-1).text}”? My guess is then worked out without it.`, 'Delete it', () => { del('tests', ts.at(-1)); toast('Deleted'); }) }, 'Delete last')))),
    nopress: rec.nopress && h('div', { class: 'row' }, h('div', {}, h('h3', {}, 'Is deep tissue work safe for me?'), h('p', { class: 'small' }, rec.nopress === 'yes' ? 'You said something makes hard pressing risky, so I leave it out.' : 'You said nothing on the list fits you.')), h('button', { class: 'link', onclick: () => { rec.nopress = null; for (const c of live()) if (c.judged) c.offered = null; save(); drawRecord(); toast('I will ask again before any deep tissue work'); } }, 'Ask me again')),
    health: rec.health && h('div', { class: 'row' }, h('div', {}, h('h3', {}, 'Is exercise safe for me?'), h('p', { class: 'small' }, { ok: 'You said nothing holds you back.', limit: 'A doctor limits your exercise or you have a heart condition. Easy walks only.', now: 'You get symptoms with effort. No routine until you have been seen.', seen: 'You told me you have been seen about it.' }[rec.health])), h('button', { class: 'link', onclick: () => { if (stopActive() && [rec.stop, ...(rec.stop.also || [])].some(s => s.health)) { go('coach'); return toast('Clear the warning in your chat first'); } rec.health = null; save(); paint(); toast('I will ask again before your next routine'); } }, 'Ask me again')),
    told: any() > 0 && h('div', { class: 'row' }, h('div', {}, h('h3', {}, 'Has a professional limited you?'), h('p', { class: 'small' }, 'Tell me if they gave you limits, or told you to wait.')), h('button', { class: 'link', onclick: () => { askYn('told', null, { text: '' }); save(); go('coach'); } }, 'Add it')),
    sessions: rec.sessions.length > 0 && h('div', {}, h('h2', {}, 'Sessions'), h('p', {}, `${rec.sessions.length} done. Last one ${nice(rec.sessions.at(-1).at)}.`)),
    foot: (any() > 0 || allMsgs().length > 0 || rec.stop) && h('div', { class: 'two' }, h('button', { class: 'go alt', onclick: () => navigator.clipboard.writeText(JSON.stringify({ record: rec, story: story.lines.filter(l => !l.gone) }, null, 2)).then(() => toast('Copied'), () => toast('Copy was blocked')) }, 'Copy it all'), eraseBtn()) };
}
const any = () => rec.complaints.length + rec.notes.length + rec.tests.length + (rec.tries || []).length + story.lines.filter(l => !l.gone).length + (rec.stop || rec.hold || rec.limits ? 1 : 0);
// A fact that made something unsafe is gone, so that question is asked again. Never answered for them.
function factGone(n) { if (riskIn(PRESSRISK, n.text) && rec.nopress === 'yes' && !MEM.facts(rec).some(x => x !== n && riskIn(PRESSRISK, x.text) === 'yes')) askPress(null); }
const BRIDGE = { askedAgain, undock: () => screen === 'body' && $('#sheet').children.length > 0 && !$('#hello') && (closeSheet(), true), ping: up => ping(up), colourBody: () => colourBody(), dose: x => dose(x), partOf: r => partOf(r), h, cap, nice, toast, W, REGIONS, ZONES, TESTS, MOVES, $, get rec() { return rec; }, byId, blocked, stopActive, redWait, redSay, openRed, regionWaiting, asking, canCheck, askedHealth, askHealth, turnSide, turnTo, follow, go, setPain, pushMsg, save, send: t => { openRoom('gen'); carry(); return send(t); }, advance, paint, resume, setGone, dropProblem, undoDrop, staysSay, raise, fixFact, any, parts, unasked, oldSafe, weeksGone, open: id => { openRoom(id); carry(); }, near, roomOf: () => room, routineOf: c => rec.routines[c.id] || null, story, keepStory, factIn, factGone, checked,
  theirs: t => { const l = hitsIn(t || ''); return l.length > 0 && l.every(d => window.KNOW.whose(t, d) === 'other'); }, // danger signs, and all of them somebody else's
  danger: t => hitsIn(t || '').sort((x, y) => rankOf(y) - rankOf(x))[0]?.level, showMove: (x, o) => showMove(x, o), here: () => screen, askNow: () => live().find(c => c.bone === 'ask' && !c.offered && W.hadBreak(c) && !allMsgs().some(m => m.who === 'yn' && !m.done && m.cid === c.id)), after: t => { recSaid.add(t); if (alarmIn(t)) go('coach'); },
  where: () => storeState === 'saved' ? 'Saved privately to your Claude account. Your coach reads this before every answer.' : storeState === 'opening' ? 'Opening your record.' : 'Saved on this device only for now. Your coach reads this before every answer.' };
Object.assign(BRIDGE, { flareOf, lighter, openStops: () => openStops(rec), safeOf, stand, answered, setAge, noBody: () => { ATL = null; bodySub(); }, live, asking, pauseOf, swapOf, goNew, news, startRoutine, morningIs, checkNow, whole, wholeSay: () => { const o = !cardWaits() && !W.limitsOpen(rec) && allWait(); return o ? allSay(o) : ''; }, wholeOpen: () => cardWaits() || !!allWait() || !!W.limitsOpen(rec) && !rec.hold, rooms: () => Object.entries(chats), closeSheet, zoneName: zname, EVID: { strong: 'Good proof that these are joined.', moderate: 'Some proof that these are joined.', weak: 'Weak proof.', none: 'Popular idea, but not shown in studies.' }, pickZone: (k, near, face, p, pts) => { view = face; tapSpot = p; tapPts = { ...pts, '': p }; anew(); picked = null; $('.toast')?.remove(); pick(k, near); } });
const MORE = window.MORE(BRIDGE), SPACES = window.SPACES(BRIDGE, MORE); Object.assign(BRIDGE, { hue: SPACES.hue, solid: SPACES.solid, short: SPACES.short, painNow: SPACES.painNow, spaces: SPACES });
const MOVEUI = window.MOVEUI(BRIDGE, MORE); BRIDGE.moves = MOVEUI; BRIDGE.big = window.BIGLIST(BRIDGE, MORE);
Object.assign(BRIDGE, { nid, spotId, cutId, dropGoal, legsNow, orders, healthLine, STOPNOW, fillBox, notYet: () => { askYn(rec.hold ? 'hold' : 'yes', null, rec.hold ? {} : { of: MEM.needsYes(rec)?.k }); save(); go('coach'); } }); const GOALS = window.GOALS(BRIDGE, MORE, SPACES); BRIDGE.goals = GOALS; BRIDGE.coach = useCoach; const WIDER = BRIDGE.wider = window.WIDER(BRIDGE); BRIDGE.sys = window.SYSVIEW(BRIDGE, MORE); BRIDGE.look = window.LOOK(BRIDGE, MORE);
const drawRecord = () => MORE.drawRecord(parts());
// Add something you tried without having to type it.
let adding = false;
// A box opened for one issue stays with that issue.
function addTryBox(only) {
  if (!adding || only && adding !== only.id) return h('button', { class: 'go alt', style: 'margin-top:10px', onclick: () => { adding = only ? only.id : live().length === 1 ? live()[0].id : true; paint(); } }, 'Add something you tried');
  const cs = live(); if (adding === true && cs.length > 1) return h('div', { class: 'card', style: 'margin-top:10px' }, h('h3', {}, 'For which one?'), h('div', { class: 'chips' }, ...cs.map(c => h('button', { class: 'chip', onclick: () => { adding = c.id; paint(); } }, SPACES.short(c)))));
  return h('div', { class: 'card trybox', style: 'margin-top:10px' }, h('h3', {}, byId(adding) ? `What did you try for ${SPACES.yours(byId(adding))}?` : 'What did you try?'), h('div', { class: 'chips' }, ...W.TRYWAYS.map(w => h('button', { class: 'chip', onclick: () => { delete addTry({ way: w, cid: adding === true ? null : adding, fresh: 1 }).was; { const r = adding === true ? 'gen' : adding; adding = false; openRoom(isRoom(r) ? r : 'gen'); carry(); if (chat.at(-1)?.who === 'next') chat.pop(); go('coach'); advance(); } } }, W.TRY[w].n))), h('button', { class: 'link', onclick: () => { adding = false; paint(); } }, 'Never mind'));
}
function eraseBtn() { let sure = 0; const b = h('button', { class: 'go bad', onclick: () => { if (sure && performance.now() - sure < 900) return; if (!sure) { sure = performance.now(); b.textContent = 'Tap again to erase'; setTimeout(() => { sure = 0; b.textContent = 'Erase everything'; }, 4000); return; } era++; busy?.ctl.abort(); busy = null; try { localStorage.removeItem('dot-body-skin'); } catch { /* nothing kept then */ } if (window.HUMAN) window.HUMAN.tone = null; rec = fitRec({ ...blank(), hello: day(), wiped: Date.now() }); chats = { gen: [] }; openRoom('gen'); last = {}; rec.told = 1; swept = -1; MORE.forget(); dropTyped(); story.wipe(rec.wiped); story.base(rec); save(); soonStory(50); paint(); toast('Erased'); } }, 'Erase everything'); return b; }

// ---------- start ----------
$('#map').addEventListener('click', tapBody);
$('#flip').addEventListener('click', () => { if (deep()) return ATL.flip(); view = view === 'front' ? 'back' : 'front'; $('#flipt').textContent = view === 'front' ? 'See the back' : 'See the front'; closeSheet(); drawBody(); });
$('#youb').addEventListener('click', () => go('record'));
$('#hintb').addEventListener('click', () => { go('coach', 'gen'); $('#box').focus(); }); // never into the chat of the issue that was open last
$('#listb').addEventListener('click', pickList);
$('#dayb').addEventListener('click', () => MORE.quick());
for (const b of document.querySelectorAll('nav button')) b.addEventListener('click', () => go(b.dataset.go));
const box = $('#box'); const grow = () => { box.style.height = '48px'; box.style.height = Math.min(130, box.scrollHeight + 4) + 'px'; };
box.addEventListener('input', () => { grow(); keepTyped(room, box.value); boxOf = room; if (busyHere()) sendIcon(); window.claude?.hot?.snapshot?.(() => ({ draft: box.value, room })); });
box.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && matchMedia('(pointer:fine)').matches) { e.preventDefault(); $('#say').requestSubmit(); } });
$('#say').addEventListener('submit', e => { e.preventDefault(); if (busyHere() && !box.value.trim()) { busy.ctl.abort(); return; } const t = box.value; box.value = ''; keepTyped(room, ''); grow(); send(t); });
wide.addEventListener('change', () => go(screen));
// Very large text: rows with a button beside them go below each other (html.bigtext in the styles).
const remRule = h('i', { style: 'position:fixed;visibility:hidden;pointer-events:none;width:1rem;height:0', 'aria-hidden': 'true' }), sized = () => document.documentElement.classList.toggle('bigtext', remRule.offsetWidth >= 22 && !wide.matches); document.body.append(remRule); sized(); if (window.ResizeObserver) new ResizeObserver(sized).observe(remRule);
// The app can lie open for days. When it comes back, and when the day changes, half sessions of yesterday are closed and the screen is drawn again. A session that runs and words that are typed stay as they are.
let drawnOn = day(), drawnAt = Date.now();
const halfTyped = () => [...document.querySelectorAll('textarea, input[type=text], input:not([type])')].some(e => e.id !== 'box' && e.value.trim() && e.value !== e.defaultValue && e.offsetParent);
function wake(back) {
  if (opening || document.visibilityState === 'hidden' || $('#play')) return; const other = drawnOn !== day(); if (!other && !(back === true && Date.now() - drawnAt > 2000)) return;
  const n = closeParts(); if (other && !busy && ['hold', 'limits'].some(isDue)) { askEnds(); save(); } else if (n) save(); if (halfTyped()) return; drawnOn = day(); drawnAt = Date.now(); paint();
}
document.addEventListener('visibilitychange', () => wake(true)); addEventListener('pageshow', () => wake(true)); addEventListener('focus', () => wake(true)); setInterval(wake, 20000);
function hello() {
  if (rec.hello || $('#hello')) return; const rest = [...$('#body').children, $('nav')], shut = () => { rec.hello = day(); for (const e of rest) e.inert = false; s.remove(); $('.hint').hidden = false; save(); $('#listb').focus({ preventScroll: true }); }; // nothing behind it can be reached until they have read it
  const s = h('div', { class: 'sheet', id: 'hello', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Before we start' }, h('h2', { tabindex: -1 }, 'Before we start'), h('p', {}, 'I’m an AI coach. I can help you spot patterns, try simple checks and build a routine. I can’t examine you, and I can be wrong.'),
    h('p', {}, 'This is a trial. The rules behind it are a draft that no physiotherapist has checked yet, so use it to see how it feels, not to treat something that worries you. It’s for adults, and not if you’re pregnant or had surgery in the last three months.'), h('p', { class: 'small' }, 'What you type goes to Claude so it can answer. Your record is private to you, and you can erase it any time.'),
    h('div', { class: 'stick' }, h('button', { class: 'go', onclick: shut }, 'Got it')));
  $('.hint').hidden = true; for (const e of rest) e.inert = true; $('#body').append(s); s.querySelector('h2').focus({ preventScroll: true });
}
drawBody(); MORE.quietly(() => go('body')); paint(); ATL = window.ATLAS?.body(BRIDGE) || null; bodySub(); openStore().then(() => { opening = false; if (screen === 'body' && !picked && live().length && rec.hello && document.activeElement !== box) MORE.quietly(() => go(wide.matches ? 'coach' : 'issues')); const z = chat.at(-1); if (z?.who === 'me' && !busy) { pushMsg({ who: 'sys', text: 'The page closed before the coach could answer. ' + UNREAD, retry: true }); askWorry(z.text, 0); }
  if (!busy && ['think', 'why', 'me', 'bot', 'app', 'sys', 'verdict', 'rooms'].includes(chat.at(-1)?.who)) advance(); else if (!busy && ['hold', 'limits'].some(isDue)) { askEnds(); save(); paint(); } hello(); });
const start = d => { const r = d?.room || 'gen'; if (d?.draft && !typed[r]) { keepTyped(r, d.draft); boxOf = null; boxTo(); } }; window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
}
