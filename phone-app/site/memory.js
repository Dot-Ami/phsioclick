// Dot Body: the full record.
// 1. Nothing that was true is lost. A change closes the old line and keeps it in the story.
// 2. Every line says what it is about, who said it and when.
// 3. The AI may add a line. It can never quietly rewrite or remove one.
// Plain functions only: no screen code here, so everything can be tested on its own.
{
const K = () => window.KNOW, W = () => window.WHY;
const MS = 864e5, pad = n => String(n).padStart(2, '0');
const day = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const date = iso => { const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const ago = iso => Math.round((date(day()) - date(iso)) / MS);
const plus = (iso, n) => { const d = date(iso); d.setDate(d.getDate() + n); return day(d); };
const copy = v => JSON.parse(JSON.stringify(v ?? null)), same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
const norm = s => String(s || '').toLowerCase().replace(/[‘’`´]/g, "'").replace(/[^\p{L}\p{M}\p{N}']+/gu, ' ').trim();

// ---------- the drawers of the cabinet ----------
// fresh: after this many days a line may be out of date, so the app asks. 0 means it never goes stale.
// one: only one line can be true at a time, so a newer one closes the older one.
const KINDS = {
  injury: { n: 'Past injury or surgery', group: 'health', fresh: 0 },
  condition: { n: 'Health condition', group: 'health', fresh: 365 },
  medicine: { n: 'Medicine', group: 'health', fresh: 60 },
  history: { n: 'History', group: 'health', fresh: 0 },
  belief: { n: 'What you think it is', group: 'health', fresh: 0 },
  work: { n: 'Work and daily life', group: 'life', fresh: 90 },
  sleep: { n: 'Sleep', group: 'life', fresh: 21 },
  stress: { n: 'Stress', group: 'life', fresh: 21 },
  event: { n: 'Something changed', group: 'life', fresh: 0 },
  training: { n: 'Training', group: 'move', fresh: 60 },
  goal: { n: 'Goal', group: 'move', fresh: 120 },
  equipment: { n: 'Equipment', group: 'move', fresh: 180 },
  preference: { n: 'Preference', group: 'move', fresh: 365 },
  weight: { n: 'Body weight', group: 'food', fresh: 30, one: true },
  meal: { n: 'Food', group: 'food', fresh: 0 },
  other: { n: 'Note', group: 'other', fresh: 180 },
};
const GROUPS = { health: 'Health and history', life: 'Work, sleep and life', move: 'Training and goals', food: 'Food and weight', other: 'Other notes' };
// The kinds of line in the story, for the filter buttons.
const TOPICS = { said: 'Your words', pain: 'Pain', body: 'Problems', hands: 'Tests and checks', plan: 'Routine and what you tried', life: 'Life and health', coach: 'What I concluded', safety: 'Safety' };
const BY = { said: 'you said', tapped: 'you tapped', test: 'measured', self: 'you felt', partner: 'your partner felt', seen: 'a professional told you', app: 'the app worked it out' };

// ---------- what was deleted ----------
// Each delete is kept as an id with its time, never with the words. A later "put it back" wins over it, on every device.
const hash = s => { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = a * 33 ^ c; b = b * 31 ^ c; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
const keyOf = (k, x) => k === 'sessions' && !x.id ? '#' + hash(`${x.at}|${x.rid}|${x.cid || ''}`) : x.id && k !== 'tests' ? x.id : '#' + hash(JSON.stringify(x));
// One session that two phones know, or that an older version kept twice. The newest answer about the morning after counts; without a time on it, the worse one. The longer list of moves stays.
const AFTER = ['fine', 'better', 'sore', 'worse'];
function joinSession(o, x) {
  if (x.next && ((x.nt || 0) > (o.nt || 0) || !x.nt && !o.nt && AFTER.indexOf(x.next) > AFTER.indexOf(o.next))) { o.next = x.next; if (x.nt) o.nt = x.nt; }
  if ((x.res || []).length > (o.res || []).length) { o.res = x.res; o.at = x.at > o.at ? x.at : o.at; if (x.of) o.of = x.of; else delete o.of; } return o;
}
// "2 of 3 moves", and which of them another issue's session had already done that day.
// A session of a goal says which goal it was for.
const didSay = (s, rec) => { const g = (rec.goals || []).find(g => g.id === s.cid); return g ? `Did a session for the goal “${g.n}”` : 'Did a routine session'; };
const doneOnce = (s, rec) => { const y = (s.res || []).filter(x => x.by), c = y.length && (rec.complaints || []).find(c => c.id === y[0].by), n = c ? window.PAT?.name?.(c) || c.title : 'full body routine', g = y.length && (rec.goals || []).find(g => g.id === y[0].by); return `${s.of ? `, ${s.res.length} of ${s.of} moves` : ''}${y.length ? `, ${y.length === s.res.length ? 'all' : y.length === 1 ? 'one' : y.length} of them done with ${g ? `the goal “${g.n}”` : `your ${n[0].toLowerCase() + n.slice(1)}`}` : ''}`; };
// One session as one line of the story: what was done, how it felt the next morning, and what was too much. The answer comes a day later, so the line has an id of its own and is written again then.
const NEXT = { fine: 'fine', better: 'better', sore: 'a bit sorer', worse: 'worse' }, moveName = id => K().MOVES[id]?.name || 'one move', andAll = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l.at(-1)}` : l[0] || '';
const tooMuch = s => [...new Set((s.res || []).filter(x => x.felt === 'bad' && !x.by).map(x => moveName(x.id)))];
const sessSay = (s, rec) => { const b = tooMuch(s); return `${didSay(s, rec)}${doneOnce(s, rec)}${s.next ? `, and felt ${NEXT[s.next] || s.next} the next morning` : ''}.${b.length ? ` ${andAll(b.map((n, i) => i ? n[0].toLowerCase() + n.slice(1) : n))} ${b.length > 1 ? 'were' : 'was'} too much.` : ''}`; };
// What was trained for one issue (or one goal), for the page they show to a professional: how often, what, and what it did.
function trained(rec, cid) {
  const l = (rec.sessions || []).filter(s => (s.cid || null) === (cid || null)).sort((a, b) => a.at < b.at ? -1 : 1), d = s => s.at.slice(0, 10), say = iso => date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), n = l.length; if (!n) return [];
  const wk = Math.max(1, (ago(d(l[0])) - ago(d(l.at(-1))) + 1) / 7), per = n / wk, many = new Map(), days = f => [...new Set(l.filter(f).map(d))]; for (const s of l) for (const x of s.res || []) many.set(x.id, (many.get(x.id) || 0) + 1);
  const r = rec.routines?.[cid || 'gen'], amount = id => { const x = r?.items?.find(x => x.id === id); return x ? `, now ${x.sets > 1 || x.reps ? `${x.sets} × ` : ''}${x.reps || (x.secs >= 120 ? `${Math.round(x.secs / 60)} minutes` : `${x.secs} seconds`)}` : ''; }, list = l => `${l.slice(-6).map(say).join(', ')}${l.length > 6 ? `, and ${l.length - 6} earlier` : ''}`;
  const hard = new Map(); for (const s of l) for (const m of tooMuch(s)) hard.set(m, [...(hard.get(m) || []), d(s)]); const worse = days(s => s.next === 'worse'), sore = days(s => s.next === 'sore'), asked = l.filter(s => s.next).length;
  return [`Trained at home: ${n} session${n === 1 ? '' : 's'}${n > 1 ? `, from ${say(d(l[0]))} to ${say(d(l.at(-1)))}${wk >= 2 ? `, about ${per < 1 ? 'less than once' : Math.round(per) === 1 ? 'once' : `${Math.round(per)} times`} a week` : ''}` : ` on ${say(d(l[0]))}`}`, ...[...many].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([id, k]) => `- ${moveName(id)}: ${k === 1 ? 'once' : `${k} times`}${amount(id)}`),
    ...[...hard].map(([m, ds]) => `- Too much: ${m[0].toLowerCase() + m.slice(1)} (${list([...new Set(ds)])})`), ...(worse.length ? [`- Clearly worse the morning after the session of ${list(worse)}`] : []), ...(sore.length ? [`- A bit sorer the morning after the session of ${list(sore)}`] : []), ...(asked && !worse.length && !sore.length ? ['- Never worse the morning after'] : [])];
}
// Words that a button wrote are not theirs. The second half knows the lines from before this was kept.
const tapped = l => l.k === 'said' && !!(l.tap || /^I just did my routine\. .+ was too much today\.$/.test(l.s));
const oneOfEach = l => { const m = new Map(); for (const s of l || []) { const k = keyOf('sessions', s); m.has(k) ? joinSession(m.get(k), s) : m.set(k, s); } return [...m.values()]; };
function cuts(rec) { const m = rec.cuts ||= {}; if (rec.cut) { for (const x of rec.cut) m[x[0] === '{' ? '#' + hash(x) : x] ??= 1; delete rec.cut; } return m; }
const cut = (rec, key, back) => { const m = cuts(rec), k = Object.keys(m); m[key] = back ? -Date.now() : Date.now(); if (k.length > 500) for (const x of k.sort((a, b) => Math.abs(m[a]) - Math.abs(m[b])).slice(0, k.length - 450)) delete m[x]; };
const isCut = (rec, key) => cuts(rec)[key] > 0;
function joinCuts(rec, p) { const m = cuts(rec); for (const [k, t] of Object.entries(cuts(p))) if (!(k in m) || Math.abs(t) > Math.abs(m[k]) || Math.abs(t) === Math.abs(m[k]) && t > 0) m[k] = t; return m; }
// Takes back one change and nothing else. "prev" and "next" are the thing just before and just after that change, "cur" is the thing now. What changed later stays.
function unpick(cur, prev, next) {
  if (same(prev, next)) return cur; if (same(cur, next)) return prev === undefined ? undefined : copy(prev); const list = Array.isArray, obj = v => v && typeof v === 'object' && !list(v);
  if ((list(prev) || prev == null) && list(next) && list(cur) || list(prev) && list(cur) && next == null) { const P = [...(prev || [])], N = [...(next || [])], out = [...cur], less = (l, x) => { const i = l.findIndex(y => same(x, y)); if (i >= 0) l.splice(i, 1); return i >= 0; }, added = N.filter(x => !less(P, x)), lost = P;
    for (const x of added) { const i = out.findLastIndex(y => same(x, y)); if (i >= 0) out.splice(i, 1); } for (const x of lost) if (!out.some(y => same(x, y))) out.splice(Math.min(prev.findIndex(y => same(x, y)), out.length), 0, copy(x)); return out; }
  if ((obj(prev) || prev == null) && obj(next) && obj(cur)) { const out = { ...cur }; for (const k of new Set([...Object.keys(prev || {}), ...Object.keys(next)])) { const v = unpick(cur[k], prev?.[k], next[k]); if (v === undefined) delete out[k]; else out[k] = v; } return out; }
  return cur;
}

// A record can come back with a hole in it, from an older version or a save that was cut off. Nothing on screen may fall over because of that.
function mend(rec) {
  for (const k of ['complaints', 'notes', 'tests', 'sessions', 'tries', 'hands', 'bets', 'goals', 'marks', 'looks']) if (rec[k] != null || ['complaints', 'notes', 'tests', 'sessions'].includes(k)) rec[k] = (Array.isArray(rec[k]) ? rec[k] : []).filter(x => x && typeof x === 'object');
  rec.notes = rec.notes.filter(n => typeof n.text === 'string' && n.text); for (const n of rec.notes) { n.at ||= day(); n.kind ||= 'other'; } for (const c of rec.complaints) { c.scores = (Array.isArray(c.scores) ? c.scores : []).filter(s => s && s.pain != null && s.at); c.a ||= {}; c.feel ||= []; c.at ||= day(); c.title ||= 'A sore spot'; c.status ||= 'active'; }
  if (rec.days) for (const [k, v] of Object.entries(rec.days)) { if (!v || typeof v !== 'object') delete rec.days[k]; else { v.p ||= {}; v.tg ||= []; } } for (const k of ['days', 'links', 'hands', 'bets', 'tries', 'asked', 'saidPast', 'read']) if (rec[k] === null) delete rec[k]; cuts(rec); for (const m of rec.marks || []) sides2(m); if (rec.looks) rec.looks = rec.looks.map(look1).filter(Boolean); return rec;
}
// A result with two sides: a side that is no number goes, and v is always there, the worse of the two.
function sides2(m) { for (const k of ['l', 'r']) if (k in m && !(typeof m[k] === 'number' && Number.isFinite(m[k]))) delete m[k]; if (!(typeof m.v === 'number' && Number.isFinite(m.v)) && (m.l != null || m.r != null)) m.v = window.SIDES ? window.SIDES.worse(m.cap, m.l, m.r) : Math.min(...[m.l, m.r].filter(x => x != null)); }
// What a photo or a video showed: numbers and short words only. Anything else in it, a picture above all, never stays in the record.
const LOOKF = { k: 'string', v: 'number', l: 'number', r: 'number', unit: 'string', side: 'string', sure: 'string', by: 'string', yes: 'number' };
function look1(x) { if (!x.id || !x.view) return null; const s = v => typeof v === 'string' && v.length <= 60 && !/^(data|blob):/.test(v), o = { id: String(x.id).slice(0, 40), at: s(x.at) ? x.at : day(), t: +x.t || 0, view: String(x.view).slice(0, 20), from: x.from === 'video' ? 'video' : 'photo', finds: [] }; for (const f of Array.isArray(x.finds) ? x.finds : []) { if (!f || !s(f.k)) continue; const g = {}; for (const [k, t] of Object.entries(LOOKF)) if (typeof f[k] === t && (t === 'number' ? Number.isFinite(f[k]) : s(f[k])) && (k !== 'side' || ['left', 'right', 'both'].includes(f[k]))) g[k] = f[k]; o.finds.push(g); } return o; }
// One look in words: only what they agreed with.
function lookSay(x) { if ((x.finds || []).some(f => f.yes === 1) && window.LOOK?.line) try { return window.LOOK.line(x); } catch { /* then the plain way */ } const P = window.POSE, n = P?.VIEWS?.[x.view]?.n || x.view, l = (x.finds || []).filter(f => f.yes === 1).map(f => { let t = ''; try { t = P?.FINDS?.[f.k]?.say?.(f) || ''; } catch { /* then the plain name */ } return (t || P?.FINDS?.[f.k]?.n || f.k).replace(/\.$/, ''); }); return `Looked at a ${x.from === 'video' ? 'video' : 'photo'}, ${String(n).toLowerCase()}: ${l.length ? l.join('. ') : 'nothing you agreed with'}.`; }

// ---------- facts about the person ----------
const isNow = n => !n.until && !n.wrong;
const facts = (rec, all) => (rec.notes || []).filter(n => all || isNow(n));
const stale = n => { const f = KINDS[n.kind]?.fresh; return isNow(n) && f ? ago(n.ok || n.at) > f : false; };
const nid = p => p + Date.now().toString(36).slice(-6) + Math.random().toString(36).slice(2, 5);
const STOPW = new Set('a an the i my me is am are was were be been it its to of in on at and or for with from that this have has had do does did not no so but as by they them he she we you your very really about just some any there then than when if'.split(' '));
const words = s => new Set(norm(s).split(' ').filter(w => w.length > 1 && !STOPW.has(w)));
const overlap = (a, b) => { const A = words(a), B = words(b); if (!A.size || !B.size) return 0; let n = 0; for (const w of A) if (B.has(w)) n++; return n / (A.size + B.size - n); };
const flip = s => /\b(no|not|never|without|dont|don't|none|stopped|quit|cant|can't|cannot)\b/.test(norm(s));
const LR = s => { const t = norm(s); return /\bleft\b/.test(t) ? /\bright\b/.test(t) ? 'both' : 'left' : /\bright\b/.test(t) ? 'right' : ''; };
// Words that change nothing about what a line says. Any other word that differs makes it another fact: a second medicine, a night shift instead of a day shift.
const FILL = new Set('take takes taking took use uses using have has had having get gets getting got do does doing daily currently now still also too really quite very bit usually im i\'m i\'ve ive a the of'.split(' ')), SAMEW = { diabetic: 'diabetes', asthmatic: 'asthma', arthritic: 'arthritis', epileptic: 'epilepsy', allergic: 'allergy', anaemic: 'anaemia', anemic: 'anemia', osteoporotic: 'osteoporosis', pills: 'tablet', pill: 'tablet', broken: 'broke', torn: 'tore' };
// The heart of a word: "climbing" and "climbs" are one, "hypothyroidism" and "hypotension" are two.
const stem = w => { w = SAMEW[w] || w; if (w.length < 4) return w.replace(/s$/, ''); w = w.replace(/ies$/, 'y').replace(/([^si])s$/, '$1'); if (w.length > 5) w = w.replace(/(?:ing|ers?|ed)$/, ''); return w.replace(/([b-df-hj-np-tv-z])\1$/, '$1').replace(/e$/, ''); };
const core = s => new Set([...words(s)].filter(w => !FILL.has(w)).map(stem));
const alike = (a, b) => { const A = core(a), B = core(b); return A.size > 0 && A.size === B.size && [...A].every(w => B.has(w)); };
// Is the new line about the same thing as the old one? They share a word that carries meaning.
const about = (a, b) => { const A = core(a), B = core(b); return [...A].some(w => w.length > 2 && !/^(left|right|both|since|years?|month|weeks?|days?|times?|night|morni|eveni|today|last|ago|\d+)$/.test(w) && B.has(w)); };
const HEALTH = ['condition', 'medicine', 'injury', 'history'], LONG = 4000;
const fit = (s, n = LONG) => { s = String(s || '').trim(); return s.length > n ? s.slice(0, n).trim() + ' … (the rest did not fit)' : s; };
// Same thing said twice? Sides, numbers and a "no" have to match, or they are two different facts.
const twin = (a, b) => a.kind === b.kind && LR(a.text) === LR(b.text) && flip(a.text) === flip(b.text) && String(a.text.match(/\d+([.,]\d+)?/g) || '') === String(b.text.match(/\d+([.,]\d+)?/g) || '') && (norm(a.text) === norm(b.text) || alike(a.text, b.text));

// Adds a fact. Returns { note, was, how } where how is: new, again (already known, date refreshed), or changed (closes an older line).
function addFact(rec, f) {
  const n = { id: nid('n'), kind: KINDS[f.kind] ? f.kind : 'other', text: fit(f.text), by: f.by || 'said', at: f.at || day(), t: Date.now(), ...(f.area ? { area: f.area } : {}), ...(f.side ? { side: f.side } : {}), ...(f.from ? { from: f.from } : {}), ...(f.words ? { words: f.words } : {}), ...(f.lid ? { lid: f.lid } : {}), ...(f.sure ? { sure: f.sure } : {}) };
  if (!n.text) return null; rec.notes ||= [];
  const gone = f.replaces ? facts(rec).find(x => x.id === f.replaces) || null : null;
  // The AI may close a line about health only when the new one is about the same thing. Otherwise the person decides, with a tap. "kept" is that line.
  const may = gone && (f.by === 'tapped' || about(gone.text, n.text) || gone.kind === n.kind && !HEALTH.includes(gone.kind)), kept = gone && !may ? gone : undefined;
  const old = facts(rec).find(x => twin(x, n)); if (old && (old !== gone || norm(old.text) === norm(n.text))) {
    old.ok = n.at; if (old === gone) { if (f.by === 'tapped') old.text = n.text; return { note: old, how: 'again' }; }
    if (may) { gone.until = n.at; gone.next = old.id; return { note: old, was: gone, how: 'changed' }; } return { note: old, how: 'again', kept }; }
  const olds = may ? [gone] : KINDS[n.kind].one && !f.past ? facts(rec).filter(x => x.kind === n.kind) : [], was = olds.at(-1) || null;
  rec.notes.push(n); for (const x of olds) { x.until = n.at; x.next = n.id; }
  if (kept) return { note: n, was: null, how: 'new', kept };
  return { note: n, was, how: was ? 'changed' : 'new' };
}
// The person tapped on a line: still true, changed, never true.
function factIs(rec, id, v, text) {
  const n = (rec.notes || []).find(x => x.id === id); if (!n) return null;
  if (v === 'yes') { n.ok = day(); return n; }
  if (v === 'wrong') { n.wrong = 1; n.until = day(); return n; }
  if (v === 'ended') { n.until = day(); return n; }
  if (v === 'changed') { const r = addFact(rec, { ...n, text, by: 'tapped', at: day(), replaces: n.id, words: undefined, lid: undefined }); return r?.note || null; }
  return null;
}

// ---------- the story: every change, written down by itself ----------
const HEAD = { onset: 'How it started', since: 'How long', worse: 'What sets it off', where: 'Where', settle: 'How it settles', rest: 'Pain at rest or at night', morning: 'Mornings', limit: 'Gets in the way of', helped: 'Lifting it with help', short: 'How far it moves', pressed: 'After pressing on it', eased: 'What eases it', puffy: 'Swelling or catching', which: 'Which area' };
const SIDEY = c => c.title;
const sayClue = (c, k, v) => { try { return [].concat(v).filter(x => typeof x === 'string').map(x => x === 'skip' ? 'not sure' : k === 'limit' ? x : K().SAY(c)(`${k}.${x}`)).join(', '); } catch { return String(v); } };
const PAINW = n => `${n} out of 10`;
const LEVEL3 = { sl: ['', 'slept badly', 'slept okay', 'slept well'], st: ['', 'calm', 'some stress', 'very stressed'], ld: ['a rest day yesterday', 'an easy day yesterday', 'a normal day yesterday', 'a hard day yesterday'] };
const dayLine = (rec, k, d) => { const ps = Object.entries(d.p || {}).map(([id, n]) => { const c = rec.complaints.find(c => c.id === id); return c ? `${c.title} ${n}` : null; }).filter(Boolean); return cap([ps.length ? `pain: ${ps.join(', ')}` : '', d.sl ? LEVEL3.sl[d.sl] : '', d.st ? LEVEL3.st[d.st] : '', d.ld != null ? LEVEL3.ld[d.ld] : '', ...(d.tg || []).map(t => TAGS[t] || t), d.no ? `“${d.no}”` : ''].filter(Boolean).join('. ').replace(/\. ([a-z])/g, (_, x) => '. ' + x.toUpperCase())); };
const TAGS = { woke: 'pain woke me', travel: 'long trip or drive', sit: 'sat most of the day', stand: 'stood most of the day', lifted: 'lifted or carried a lot', ill: 'felt ill', shoes: 'new shoes or kit', drink: 'alcohol', newmove: 'did something new', pills: 'took a painkiller', treated: 'had a massage or treatment' };

// What changed between two copies of the record, as lines for the story.
function diff(a, b, by = 'tapped') {
  const out = [], put = (k, s, x = {}) => out.push({ k, s, by, ...x }), A = a || {}, had = (l, id) => (l || []).find(x => x.id === id);
  for (const c of b.complaints || []) {
    const o = had(A.complaints, c.id), at = { cid: c.id, area: c.region, side: c.side, ref: c.id };
    if (!o) { put('body', `${c.title}: new problem${c.feel?.length ? `. Feels ${c.feel.join(', ')}` : ''}${c.scores?.length ? `. ${cap(PAINW(c.scores.at(-1).pain))}` : ''}.`, at); }
    else {
      if (c.title !== o.title) put('body', `Renamed: “${o.title}” is now “${c.title}”.`, at);
      if (o.side && c.side !== o.side) put('body', `${c.title}: side corrected from ${o.side} to ${c.side}.`, at);
      if (c.status !== o.status) put('body', `${c.title}: ${{ gone: 'marked as gone', better: 'getting better', active: o.status === 'gone' ? 'it is back' : 'active again' }[c.status] || c.status}.`, at);
      const f = (c.feel || []).filter(x => !(o.feel || []).includes(x)); if (f.length) put('body', `${c.title}: feels ${f.join(', ')}.`, at);
      for (const x of (c.more || []).filter(x => !(o.more || []).some(y => y.t === x.t))) put('body', `${c.title}: ${x.t}.`, at);
      const V = window.KB?.engine?.vocab; if (V) for (const [k, v] of Object.entries(c.found || {})) if (V[k] && (o.found || {})[k] !== v) put('body', `${c.title}: ${v ? 'yes' : 'no'} to “${V[k].t}”.`, { ...at, ref: c.id + 'q' + k });
      const n0 = o.scores?.length || 0; for (let i = n0; i < (c.scores || []).length; i++) { const was = c.scores[i - 1]?.pain, n = c.scores[i].pain; put('pain', was == null ? `${c.title}: ${PAINW(n)}.` : was === n ? `${c.title}: still ${PAINW(n)}.` : `${c.title}: ${was} to ${PAINW(n)}.`, at); }
    }
    for (const [k, v] of Object.entries(c.a || {})) { if (!HEAD[k] || same(v, o?.a?.[k]) || v === 'skip' && o?.a?.[k] == null) continue; const was = o?.a?.[k]; put('body', `${c.title}. ${HEAD[k]}: ${sayClue(c, k, v)}${was != null && was !== 'skip' ? ` (before: ${sayClue(c, k, was)})` : ''}.`, at); }
  }
  for (const t of b.tests || []) if (!(A.tests || []).some(x => same(x, t))) put('hands', `${K().TESTS[t.id]?.name || t.id}: ${t.text}.`, { cid: t.cid, ref: keyOf('tests', t), by: 'test' });
  for (const x of b.hands || []) if (!had(A.hands, x.id)) put('hands', `${x.name}: ${x.t}.`, { cid: x.cid, ref: x.id, area: x.area, side: x.side, by: x.who === 'partner' ? 'partner' : 'self' });
  for (const t of b.tries || []) { const o = had(A.tries, t.id); if (same(o, t)) continue; const s = W() ? W().tryLine(t) : t.way; if (o && W() && W().tryLine(o) === s) continue; put('plan', `Tried: ${s}.`, { cid: t.cid, ref: t.id, once: t.id, by: t.by === 'app' ? 'app' : by }); }
  for (const s of b.sessions || []) if (!(A.sessions || []).some(x => keyOf('sessions', x) === keyOf('sessions', s))) put('plan', sessSay(s, b), { cid: s.cid, ref: s.rid, once: 's' + keyOf('sessions', s), d: s.at.slice(0, 10) });
  for (const g of b.goals || []) { const o = had(A.goals, g.id); if (!o) put('plan', `New goal: ${g.n}.`, { ref: g.id }); else if (g.st !== o.st) put('plan', g.st === 'done' ? `Goal reached: ${g.n}.` : `Working again on the goal “${g.n}”.`, { ref: g.id }); }
  for (const x of b.marks || []) { const o = had(A.marks, x.id), c = window.KB?.goals.caps[x.cap]; if (o && ['l', 'r', 'v'].every(k => o[k] === x[k])) continue; if (o) out.push({ off: x.id }); if (c) put('hands', window.SIDES && (x.l != null || x.r != null) ? `Measured. ${window.SIDES.line(x)}.` : `Measured. ${c.n}: ${window.GOALS?.say?.(x.v, x.cap) || `${x.v} ${c.test?.unit || ''}`}.`.replace(/ \.$/, '.'), { ref: x.id, by: 'test' }); }
  for (const x of b.looks || []) { const o = had(A.looks, x.id), s = lookSay(x); if (o && lookSay(o) === s) continue; if (o) out.push({ off: x.id }); put('hands', s, { ref: x.id, by: 'test' }); }
  for (const r of K().routines(b)) if (!K().routines(A).some(x => x.id === r.id)) put('plan', `Took on the ${r.goal ? 'plan' : 'routine'} “${r.title}”: ${(r.items || []).map(x => K().MOVES[x.id]?.name).filter(Boolean).join(', ')}.`, { cid: r.cid, ref: r.id });
  for (const n of b.notes || []) { const o = had(A.notes, n.id); const at = { ref: n.id, area: n.area, side: n.side, by: n.by === 'said' ? 'said' : by, q: n.words, kind: n.kind };
    if (!o) put('life', `${KINDS[n.kind]?.n || 'Note'}: ${n.text}`, at); else if (!o.until && n.until) { if (n.wrong) put('life', `Taken back, it was never right: ${n.text}`, at); else if (!n.next) put('life', `No longer true: ${n.text}`, at); } }
  for (const [d, v] of Object.entries(b.days || {})) if (!same(v, A.days?.[d])) { const s = dayLine(b, d, v); if (s) { if (!A.days?.[d] || dayLine(b, d, A.days[d]) !== s) put('pain', s, { once: 'day' + d, d, ref: 'day' + d, day: 1, ps: Object.keys(v.p || {}) }); } else if (A.days?.[d]) out.push({ off: 'day' + d }); }
  for (const g of b.bets || []) { const o = had(A.bets, g.id); if (!o) put('coach', `My best guess for ${g.title}: ${g.top.length ? g.top.map((x, i) => (i ? 'then ' : '') + x.n.toLowerCase()).join(', ') : 'I could not tell'}. Locked in, so I can mark it later.`, { cid: g.cid, ref: g.id, by: 'app' }); else if (!o.out && g.out) put('coach', `I marked my guess for ${g.title}: ${g.out.s}`, { cid: g.cid, ref: g.id, by: 'app' }); }
  const S = (k, f) => { if (!same(A[k], b[k])) { const s = f(b[k], A[k]); if (s) put('safety', s); } };
  S('hold', (v, o) => v ? o ? '' : 'Told to wait with exercise. No routine runs.' : 'Allowed to start exercising again.');
  S('limits', (v, o) => v ? same(v.no, o?.no) && v.text === o?.text ? '' : `Limits from a professional: ${v.text || (v.no || []).map(k => W()?.limName?.(k) || k).join(', ') || 'kept easy'}` : 'Limits lifted.');
  S('health', v => ({ ok: 'Exercise check: nothing holds you back.', limit: 'Exercise check: a doctor limits you, or a heart condition.', now: 'Exercise check: symptoms with effort. No routine until you are seen.', seen: 'Exercise check: you were seen about it.' }[v] || ''));
  S('nopress', v => v === 'yes' ? 'Deep tissue work is not safe for you, so it stays out.' : v === 'no' ? 'Nothing makes deep tissue work risky, you said.' : '');
  if (b.stop && !b.stop.cleared && !(A.stop && !A.stop.cleared && A.stop.why === b.stop.why)) put('safety', `Warning: ${b.stop.why}`, { by: 'app' });
  if (A.stop && !A.stop.cleared && b.stop?.cleared) put('safety', `Warning cleared: ${A.stop.why}`);
  return out;
}

// The story itself: lines with an id, kept in one file per month. Lines are only added. A removed line leaves an empty marker, so another device cannot bring it back.
function Story(opt = {}) {
  let lines = [], base = null, dirty = new Set(), at = new Map(); const index = () => { at = new Map(lines.map((l, i) => [l.id, i])); };
  const month = l => l.d.slice(0, 7), touch = l => { dirty.add(month(l)); opt.changed?.(l); };
  // A removal always wins, except on the line of a day: a check-in made after the removal writes that line again.
  const put = l => { const i = at.get(l.id) ?? -1; if (i < 0) { at.set(l.id, lines.length); lines.push(l); return true; } const o = lines[i], later = (l.t || 0) > (o.t || 0), day = l.id.startsWith('oday'); if (o.gone ? !(day && later) : !later && (day || !l.gone)) return false; lines[i] = l; return true; };
  const add = (x, now = Date.now()) => { const { once, d, ...r } = x, l = { id: once ? 'o' + once : nid('l'), t: now, d: d || day(new Date(now)), ...JSON.parse(JSON.stringify(r)) }; if (put(l)) touch(l); return l; };
  const S = {
    get lines() { return lines; }, get dirty() { return dirty; },
    load(l) { lines = [...new Map((l || []).filter(x => x?.id && x.d).map(x => [x.id, x])).values()]; index(); }, base(rec) { if ((rec.wiped || 0) > (base?.wiped || 0) && lines.some(l => (l.t || 0) < rec.wiped)) S.wipe(rec.wiped); base = copy(rec); },
    // The line of one day, written again after two devices were joined.
    redo(rec, d) { const s = dayLine(rec, d, (rec.days || {})[d] || {}), o = lines[at.get('oday' + d) ?? -1]?.gone ? null : lines[at.get('oday' + d) ?? -1]; if (s ? o?.s === s : !o) return; if (s) add({ once: 'day' + d, k: 'pain', s, d, ref: 'day' + d, day: 1, by: 'tapped', ps: Object.keys(rec.days?.[d]?.p || {}) }); else S.forget('day' + d); },
    see(rec, by) { if (!base) { S.base(rec); return []; } if ((rec.wiped || 0) > (base.wiped || 0)) { S.wipe(rec.wiped); S.base(rec); return []; } const l = diff(base, rec, by).map(x => x.off ? void S.forget(x.off) : add(x)).filter(Boolean); const was = new Map((base.sessions || []).map(s => [keyOf('sessions', s), s])); for (const s of rec.sessions || []) { const o = was.get(keyOf('sessions', s)); if (o && (o.next !== s.next || JSON.stringify(o.res) !== JSON.stringify(s.res))) S.resay(s, rec); } S.base(rec); return l; },
    // The line of a session, written again when the answer of the next morning is there. One that was removed stays removed.
    resay(s, rec) { const k = at.get('os' + keyOf('sessions', s)), l = k != null ? lines[k] : lines.find(l => !l.gone && l.ref && l.ref === s.rid && l.d === s.at.slice(0, 10) && /^Did /.test(l.s)), t = sessSay(s, rec); if (l && !l.gone && l.s !== t) S.edit(l.id, t); },
    say(text, room, tap) { return add({ k: 'said', s: fit(text, 20000), by: 'said', ...(room ? { in: room } : {}), ...(tap ? { tap: 1 } : {}) }); }, // `in`: the issue whose chat it was typed in. tap: a button wrote it, so it is not called their words
    // Lines from another device or from the database. Newer wins, and a removal always wins.
    blend(l, wiped = 0) { let n = 0; for (const x of l || []) if (x?.id && x.d && (x.t || 0) >= wiped && put(x)) n++; return n; },
    forget(ref) { let n = 0; lines.forEach((l, i) => { if (!l.gone && (l.ref === ref || l.id === ref)) { n++; lines[i] = { id: l.id, t: Date.now(), d: l.d, gone: 1 }; touch(lines[i]); } }); return n; },
    // A line that was removed by mistake, back as a new one.
    again(l) { const x = { ...l, id: nid('l') }; put(x); touch(x); return x; },
    // The quote under a line goes when the message it came from goes.
    unquote(ref) { lines.forEach((l, i) => { if (!l.gone && l.ref === ref && l.q) { const { q: _, ...x } = l; lines[i] = { ...x, t: Date.now() }; touch(lines[i]); } }); },
    edit(id, s) { const i = at.get(id) ?? -1; if (i < 0 || lines[i].gone) return; lines[i] = { ...lines[i], s, t: Date.now() }; touch(lines[i]); },
    drop(f) { for (const l of [...lines]) if (!l.gone && f(l)) S.forget(l.id); },
    wipe(t = Date.now()) { for (const l of lines) dirty.add(month(l)); lines = lines.filter(l => (l.t || 0) >= t); index(); opt.changed?.(); },
    months() { const m = {}; for (const l of lines) (m[month(l)] ||= []).push(l); return m; },
    // A record from before the story existed: rebuild what the dates allow. Same ids everywhere, so two phones do not double it.
    rebuild(rec) { const n0 = lines.length, has = new Set(lines.filter(l => l.ref).map(l => l.ref)), first = r => lines.filter(l => l.ref === r).map(l => l.d).sort()[0], put1 = (id, d, x) => { if (d && !(x.new && has.has(x.ref))) { delete x.new; add({ once: 'b' + id, d: String(d).slice(0, 10), by: 'tapped', ...x }, Math.max(date(d).getTime(), (rec.wiped || 0) + 1)); } };
      for (const c of rec.complaints || []) { const from = first(c.id); put1(c.id, c.at, { new: 1, k: 'body', s: `${c.title}: new problem${c.feel?.length ? `. Feels ${c.feel.join(', ')}` : ''}.`, cid: c.id, ref: c.id, area: c.region, side: c.side }); (c.scores || []).forEach((s, i, l) => (!from || s.at < from) && put1(c.id + 's' + i, s.at, { k: 'pain', s: i ? l[i - 1].pain === s.pain ? `${c.title}: still ${PAINW(s.pain)}.` : `${c.title}: ${l[i - 1].pain} to ${PAINW(s.pain)}.` : `${c.title}: ${PAINW(s.pain)}.`, cid: c.id, ref: c.id, area: c.region, side: c.side })); }
      (rec.notes || []).forEach(n => put1(n.id, n.at, { new: 1, k: 'life', s: `${KINDS[n.kind]?.n || 'Note'}: ${n.text}`, ref: n.id, by: n.by === 'said' ? 'said' : 'tapped' }));
      (rec.tests || []).forEach((t, i) => put1('t' + i + t.id, t.at, { new: 1, k: 'hands', s: `${K().TESTS[t.id]?.name || t.id}: ${t.text}.`, cid: t.cid, ref: keyOf('tests', t), by: 'test' }));
      (rec.tries || []).forEach(t => put1(t.id, t.at, { new: 1, k: 'plan', s: `Tried: ${W() ? W().tryLine(t) : t.way}.`, cid: t.cid, ref: t.id }));
      Object.entries(rec.days || {}).forEach(([d, v]) => { const t = dayLine(rec, d, v); if (t && !has.has('day' + d)) add({ once: 'day' + d, k: 'pain', s: t, d, ref: 'day' + d, day: 1, by: 'tapped' }, Math.max(date(d).getTime(), (rec.wiped || 0) + 1)); });
      (rec.sessions || []).forEach(s => (!s.rid || !lines.some(l => l.ref === s.rid && l.d === s.at.slice(0, 10) && l.s.startsWith('Did'))) && put1('w' + s.at, s.at, { k: 'plan', s: sessSay(s, rec), cid: s.cid, ref: s.rid })); return lines.length - n0; },
    // Newest first, grouped by day.
    view({ topic, area, find } = {}) { const q = norm(find).split(' ').filter(w => w && (/^\d+$/.test(w) || w.length > 1 && !STOPW.has(w))), ok = l => !l.gone && (!topic || (tapped(l) ? 'plan' : l.k) === topic) && (!area || l.area === area) && (!q.length || q.every(w => ` ${norm(l.s + ' ' + (l.q || ''))}`.includes(/^\d+$/.test(w) ? ` ${w} ` : ` ${w}`) || /^\d+$/.test(w) && norm(l.s).endsWith(` ${w}`))); const m = new Map(); for (const l of lines.filter(ok).sort((x, y) => x.d === y.d ? y.t - x.t : x.d < y.d ? 1 : -1)) { if (!m.has(l.d)) m.set(l.d, []); m.get(l.d).push(l); } return [...m]; },
    // The lines that best match some words, for "remember when…". Rare words count for more.
    find(text, n = 8) { const q = [...words(text)], live = lines.filter(l => !l.gone); if (!q.length || !live.length) return []; const df = Object.fromEntries(q.map(w => [w, live.filter(l => norm(l.s).split(' ').includes(w)).length])); return live.map(l => { const s = new Set(norm(l.s).split(' ')); let v = 0; for (const w of q) if (s.has(w)) v += Math.log(1 + live.length / (1 + df[w])); return [v, l]; }).filter(x => x[0] > 1.2).sort((a, b) => b[0] - a[0] || b[1].t - a[1].t).slice(0, n).map(x => x[1]); },
  };
  return S;
}

// ---------- the daily check-in ----------
// { p: { problem: 0-10 }, sl: 1-3 sleep, st: 1-3 stress, ld: 0-3 load, tg: [tags], no: note, t: when }
const today = rec => rec.days?.[day()] || null, FLAT = ['sl', 'st', 'ld', 'no'];
const partsOf = v => ({ ...Object.fromEntries(Object.entries(v?.p || {}).map(([k, n]) => ['p.' + k, n])), ...Object.fromEntries(FLAT.filter(k => v?.[k] != null).map(k => [k, v[k]])), ...Object.fromEntries((v?.tg || []).map(t => ['tg.' + t, 1])) });
const dayOf = (l, t, ft) => { const v = { p: {}, tg: [], t }; for (const [k, x] of Object.entries(l)) { if (x == null) continue; if (k.startsWith('p.')) v.p[k.slice(2)] = x; else if (k.startsWith('tg.')) v.tg.push(k.slice(3)); else v[k] = x; } if (ft && Object.keys(ft).length) v.ft = ft; return v; };
// d: only what they changed. A null takes an answer off again. tg is the full list of ticks, or { tick: 1 or 0 } for only the changed ones.
function checkIn(rec, d, on = day()) {
  const all = rec.days ||= {}, o = all[on], l = partsOf(o), now = Date.now(), ft = { ...(o?.ft || {}) }, set = (k, v) => { if ((l[k] ?? null) !== (v ?? null)) { ft[k] = now; if (v == null) delete l[k]; else l[k] = v; } };
  for (const [k, v] of Object.entries(d.p || {})) set('p.' + k, v); for (const k of FLAT) if (k in d) set(k, d[k]);
  if (Array.isArray(d.tg)) { for (const t of new Set([...(o?.tg || []), ...d.tg])) set('tg.' + t, d.tg.includes(t) ? 1 : null); } else for (const [t, y] of Object.entries(d.tg || {})) set('tg.' + t, y ? 1 : null);
  all[on] = dayOf(l, now, ft); for (const k of Object.keys(all)) if (all[k].ft && ago(k) > 10) delete all[k].ft; return all[on];
}
// The parts of each day that were filled in after a moment, for the problems that are still there.
function lateDays(days, t, ids) {
  const out = {}; for (const [d, v] of Object.entries(days || {})) { const l = partsOf(v), ft = v?.ft || {}, l2 = Object.fromEntries(Object.entries(l).filter(([k]) => (ft[k] ?? 0) > t && (!k.startsWith('p.') || ids.includes(k.slice(2))))); if (Object.keys(l2).length) out[d] = dayOf(l2, v.t || 0, Object.fromEntries(Object.keys(l2).map(k => [k, ft[k]]))); } return out;
}
function dropDay(rec, on) { if (rec.days) delete rec.days[on]; cut(rec, 'day' + on); }
// Two devices, one day: the newest word on each part counts, also when that word was "take it off".
function blendDays(a = {}, b = {}, gone = {}) {
  const out = {}; for (const k of new Set([...Object.keys(a || {}), ...Object.keys(b || {})])) { const x = a?.[k], y = b?.[k], dead = v => v && gone['day' + k] > 0 && (v.t || 0) <= gone['day' + k]; if (dead(x) || dead(y) || !x || !y) { const v = [x, y].filter(v => v && !dead(v)).sort((p, q) => (q.t || 0) - (p.t || 0))[0]; if (v) out[k] = v; continue; }
    const A = partsOf(x), B = partsOf(y), fa = x.ft || {}, fb = y.ft || {}, l = {}, ft = {}; for (const n of new Set([...Object.keys(A), ...Object.keys(B), ...Object.keys(fa), ...Object.keys(fb)])) { const ta = fa[n] ?? (n in A ? x.t || 0 : -1), tb = fb[n] ?? (n in B ? y.t || 0 : -1), v = tb > ta || tb === ta && A[n] == null ? B[n] : A[n]; if (v != null) l[n] = v; if (n in fa || n in fb) ft[n] = Math.max(ta, tb); }
    out[k] = same(l, A) && same(ft, fa) && (x.t || 0) >= (y.t || 0) ? x : dayOf(l, Math.max(x.t || 0, y.t || 0), ft); } return out;
}
// The last number they gave for a problem, in the main list or in a check-in. "skip" leaves one day out.
function lastGiven(rec, c, skip) {
  const s = c.scores?.at(-1), ds = Object.entries(rec.days || {}).filter(([d, v]) => d !== skip && v.p?.[c.id] != null).sort((x, y) => x[0] < y[0] ? 1 : -1)[0]; if (!ds) return s ? { at: s.at, n: s.pain } : null; if (!s) return { at: ds[0], n: ds[1].p[c.id] };
  return ds[0] > s.at || ds[0] === s.at && (ds[1].ft?.['p.' + c.id] ?? ds[1].t ?? 0) >= (s.t || 0) ? { at: ds[0], n: ds[1].p[c.id] } : { at: s.at, n: s.pain };
}
// Does a check-in number belong in the main score as well? Days wobble. It counts once a week, at once when it is clearly up, or when it is up two days in a row.
// "was" is the last number they gave before this one. A bone that has healed gets no wobble: every rise counts there.
function countsAsScore(rec, c, n, was = lastGiven(rec, c, day())?.n) {
  const last = c.scores?.at(-1); if (!last) return true; if (ago(last.at) >= 7) return true; const low = Math.min(last.pain, was ?? 10);
  if (n >= low + 3 || n >= 8 && n > low || W()?.hadBreak?.(c) && n > low) return true;
  const before = Object.entries(rec.days || {}).filter(([d, v]) => d < day() && d >= last.at && v.p?.[c.id] != null).sort((a, b) => a[0] < b[0] ? 1 : -1)[0];
  return n >= last.pain + 2 && !!before && before[1].p[c.id] >= last.pain + 2;
}

// ---------- what they own ----------
// Do they have the thing a move needs? true, false, or undefined when they never said. The newest line counts.
const KIT = { band: 'bands?|therabands?', ball: 'balls?', roller: 'rollers?', dumbbell: 'dumb[ -]?bells?|(?<!ankle )(?<!wrist )(?<!body ?)weights', kettlebell: 'kettle[ -]?bells?', barbell: 'bar[ -]?bells?', bench: 'bench(?:es)?', bar: '(?:pull|chin)[ -]?ups?[ -]bars?|bar (?:in|on|for|over) (?:my |the |a )?(?:door\\w*|wall)', box: '(?:plyo |jump |step )?box(?:es)?|steps?', rope: '(?:skipping|jump|skip)[ -]?ropes?' };
// Which of them these words name. "I only have a band": the ones that are not named are not there.
const namesKit = p => Object.keys(KIT).filter(k => new RegExp(`\\b(?:${KIT[k]})\\b`).test(p)), ONLYKIT = /\b(?:only|all i(?:'ve| have)?(?: got| own)?)\b[^.]*\b(?:have|has|got|own|is)\b|\b(?:have|has|own)(?: got)? (?:only|just)\b|\bjust (?:have|own)\b|\bnothing else\b/, GONEKIT = /^(?: [\w-]+){0,2} (?:snapped|broke|ripped|tore|(?:is|are|was|were|got) (?:broken|gone|stolen|lost|sold))\b/;
const NOTHAVE = "(?:no|not|dont|don't|do not|havent|haven't|without|never|zero|neither|nor|didnt|doesnt|sold my|lost my|gave away my|broke my|sold the|lost the|sold all my|gave away all my|gave away the)";
// The one place that says whether they have a thing: true, false, or undefined when nobody ever said. A line in the record, "no equipment" in the chat and the list in the settings all end here, and what was said last counts (kitAt: when the list or "no equipment" was set).
// A weight is a dumbbell, a kettlebell or a barbell. A step or a stick is in every home, so they are never missing.
const HEAVY = ['dumbbell', 'kettlebell', 'barbell'];
function hasKit(rec, need) {
  if (['step', 'stick'].includes(need)) return undefined; if (need === 'weight') { const l = HEAVY.map(k => hasKit(rec, k)); return l.includes(true) ? true : l.every(x => x === false) ? false : undefined; } const p = rec.prefs || {}, said = owns(rec, need, p.kitAt || 0); if (said !== undefined && (p.kitAt || Array.isArray(p.kit) && !p.noKit)) return said; if (p.noKit) return said === true && !p.kitAt;
  if (!Array.isArray(p.kit) || p.noKit === false && !p.kit.length) return said; return p.kit.includes(need);
}
function owns(rec, need, since = 0) {
  let out; if (!KIT[need]) return out;
  for (const n of facts(rec).filter(n => n.kind === 'equipment' && (!since || (n.t || date(n.at).getTime()) >= since)).sort((a, b) => a.at === b.at ? (a.t || 0) - (b.t || 0) : a.at < b.at ? -1 : 1)) for (const p of String(n.text).toLowerCase().replace(/[’‘]/g, "'").split(/[.;!?]|\bbut\b|\bthough\b|\bexcept\b/)) {
    const pre = `\\b${NOTHAVE}(?: (?:have|got|own|any|a|an|use|need|single|resistance|exercise|foam|massage|tennis|lacrosse|gym|home|old|heavy|light|set of|pair of|my|the|elastic|more))*`, m = p.match(new RegExp(`\\b(?:${KIT[need]})\\b`));
    if (m) out = !new RegExp(`${pre}(?: [\\w-]+(?:,| or| nor)(?: (?:any|a|an|no|resistance|foam|massage|tennis))*| [\\w-]+ and(?: (?:any|no|resistance|foam|massage|tennis))*)* $`).test(p.slice(0, m.index).replace(/\s+/g, ' ').replace(/^(?! )/, ' ')) && !GONEKIT.test(p.slice(m.index + m[0].length).replace(/\s+/g, ' '));
    else if (HEAVY.includes(need) && new RegExp(`${pre} weights\\b`).test(' ' + p)) out = false; else if (ONLYKIT.test(p) && namesKit(p).length) out = false;
    else if (new RegExp(`${pre} (?:equipment|gear|kit|stuff|tools|weights or bands)\\b`).test(' ' + p) || /\bnothing (?:at home|here|at all)\b|^\s*(?:nothing|none)\s*$/.test(p)) out = false; } return out;
}

// ---------- the cleaner ----------
// Tidies what is safe to tidy by itself, and turns the rest into one plain question each.
function tidy(rec) {
  // An older version took two names that start the same for one, and hid the second. Those come back.
  const did = [], seen = new Map(); for (const n of rec.notes || []) if (n.dup && !n.wrong) { const o = rec.notes.find(x => x.id === n.next); if (o && !alike(o.text, n.text) && norm(o.text) !== norm(n.text)) { delete n.dup; delete n.until; delete n.next; } }
  const key = n => [n.kind, LR(n.text), flip(n.text), String(n.text.match(/\d+([.,]\d+)?/g) || ''), [...core(n.text)].sort().join(' ') || norm(n.text)].join('|');
  for (const n of facts(rec)) { const k = key(n), o = seen.get(k); if (!o) { seen.set(k, n); continue; } const [x, y] = o.at <= n.at ? [o, n] : [n, o]; x.ok = [x.ok, y.ok, y.at].filter(Boolean).sort().at(-1); y.until = y.at; y.next = x.id; y.dup = 1; seen.set(k, x); did.push(x.text); }
  // One body weight at a time: the newest one is true, also when two phones each added one.
  for (const k of Object.keys(KINDS).filter(k => KINDS[k].one)) { const l = facts(rec).filter(n => n.kind === k).sort((x, y) => x.at === y.at ? (x.t || 0) - (y.t || 0) : x.at < y.at ? -1 : 1), top = l.pop(); for (const n of l) { n.until = top.at; n.next = top.id; did.push(n.text); } }
  return did;
}
const CLASH = [[/\b(no|without|dont have|don't have)\b.*\b(weights?|dumbbells?|equipment|gym|bands?|kettlebells?)\b/, /\b(have|got|own|use|with|at the)\b.*\b(weights?|dumbbells?|equipment|gym|bands?|kettlebells?)\b/], [/\b(work|job)\b.*\b(desk|sit|sitting|office|computer)\b/, /\b(work|job)\b.*\b(on my feet|standing|lifting|warehouse|construction|manual)\b/], [/\b(sleep|sleeping)\b.*\b(well|fine|great|good)\b/, /\b(sleep|sleeping)\b.*\b(bad|badly|poorly|terrible|barely|hardly|awful)\b/]];
// The last day anything was heard about an issue. A session with an answer is news about it too, and so are a check, an answer or words in its own chat. lines: their story, when it is at hand.
const heardOf = (rec, c, lines) => [c.at, c.flared, rec.safety?.[c.id]?.at, ...(c.more || []).map(x => x.at), ...(rec.sessions || []).filter(s => s.cid === c.id && (s.next || s.res?.length)).map(s => String(s.at).slice(0, 10)), ...[...(rec.hands || []), ...(rec.tests || [])].filter(x => x.cid === c.id).map(x => x.at), ...(lines || []).filter(l => l.k === 'said' && l.in === c.id).map(l => l.d)].filter(d => /^\d{4}-/.test(d || '')).sort().at(-1) || '';
function doubts(rec, lines) {
  const out = [], put = (id, o) => { if (!(rec.asked || {})[id] || ago(rec.asked[id]) >= 14) out.push({ id, ...o }); }, l = facts(rec), live = (rec.complaints || []).filter(c => c.status !== 'gone');
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = norm(l[i].text), b = norm(l[j].text); if (CLASH.some(([x, y]) => x.test(a) && y.test(b) && !x.test(b) || x.test(b) && y.test(a) && !x.test(a))) { const [o, n] = l[i].at <= l[j].at ? [l[i], l[j]] : [l[j], l[i]]; put(`clash:${o.id}:${n.id}`, { k: 'clash', rank: 3, q: 'These two don’t fit together. Which is true now?', o: [[`end:${o.id}`, n.text], [`end:${n.id}`, o.text], ['both', 'Both are true']] }); } }
  for (const c of rec.complaints || []) { const ds = Object.entries(rec.days || {}).filter(([d, v]) => v.p?.[c.id] != null).sort((a, b) => a[0] < b[0] ? 1 : -1);
    const t = LR(c.title); if (['left', 'right'].includes(c.side) && t && t !== 'both' && t !== c.side) put('side:' + c.id, { k: 'side', rank: 4, cid: c.id, q: `“${c.title}” is saved as your ${c.side} side. Which side is it?`, o: [['side:left', 'Left'], ['side:right', 'Right'], ['side:both', 'Both']] });
    if (c.status !== 'gone' && c.a?.rest === 'no' && ds.filter(([d, v]) => ago(d) <= 14 && v.tg?.includes('woke')).length >= 2 && live.length === 1) put('night:' + c.id, { k: 'night', rank: 4, cid: c.id, q: `You told me ${c.title} doesn’t hurt at rest or at night. But it woke you ${ds.filter(([d, v]) => ago(d) <= 14 && v.tg?.includes('woke')).length} times lately. How often now?`, o: [['rest:some', 'Some nights'], ['rest:most', 'Most nights'], ['keep', 'It was something else']] });
    if (c.status !== 'gone' && (c.scores?.length || ds.length)) { const lastAt = [c.scores?.at(-1)?.at, ds[0]?.[0]].filter(Boolean).sort().at(-1), news = heardOf(rec, c, lines), wk = d => Math.round(ago(d) / 7); if (ago(lastAt) > 21) put('quiet:' + c.id, { k: 'quiet', rank: 2, cid: c.id, q: ago(news) > 21 ? `You haven’t mentioned ${c.title} for ${wk(news > lastAt ? news : lastAt)} weeks. How is it?` : `You gave no pain number for ${c.title} for ${wk(lastAt)} weeks. How is it now?`, o: [['checkin', 'Still there'], ['gone', 'It is gone']] }); } }
  for (const n of l) if (stale(n)) put('stale:' + n.id, { k: 'stale', rank: 1 + (['medicine', 'condition'].includes(n.kind) ? 1.5 : 0), nid: n.id, q: `Still true? “${n.text}”`, sub: `${KINDS[n.kind].n}. You told me ${ago(n.ok || n.at) > 60 ? Math.round(ago(n.ok || n.at) / 30) + ' months' : Math.round(ago(n.ok || n.at) / 7) + ' weeks'} ago.`, o: [['yes', 'Still true'], ['changed', 'It changed'], ['ended', 'Not any more']] });
  return out.sort((a, b) => b.rank - a.rank);
}
const asked = (rec, id) => { (rec.asked ||= {})[id] = day(); for (const k of Object.keys(rec.asked)) if (ago(rec.asked[k]) > 120) delete rec.asked[k]; };

// ---------- how much there is to go on ----------
// Ten kinds of information a physiotherapist would want. Shows what is there, and the one thing that would add most.
function coverage(c, rec) {
  const a = c.a || {}, ok = k => a[k] != null && a[k] !== 'skip' && !(Array.isArray(a[k]) && (!a[k].length || a[k][0] === 'skip')), near = NEAR[c.region] || [], ds = Object.entries(rec.days || {}).filter(([, v]) => v.p?.[c.id] != null).length, fs = facts(rec), hs = (rec.hands || []).filter(x => x.cid === c.id && x.v !== 'unsure');
  const L = [['story', 'How and when it started', ok('onset') && ok('since')], ['acts', 'What sets it off, and how it settles', ok('worse') && ok('settle')], ['spot', 'Exactly where it is', !!(c.zones?.length || ok('where')) && !!c.side], ['night', 'Nights and mornings', ok('rest') && ok('morning')], ['past', 'Old injuries around there', !!rec.saidPast?.[c.region] || fs.some(n => ['injury', 'history'].includes(n.kind) && (!n.area || n.area === c.region || near.includes(n.area)))], ['health', 'Health conditions and medicines', !!rec.saidHealth || fs.some(n => ['condition', 'medicine'].includes(n.kind))], ['life', 'Your work and training', fs.some(n => ['work', 'training'].includes(n.kind))], ['tried', 'What you already tried', ok('tried')], ['hands', 'Hands-on checks', hs.length >= 2 || (rec.tests || []).some(t => t.cid === c.id) && hs.length >= 1], ['days', 'Five days of check-ins', ds >= 5]];
  return { have: L.filter(x => x[2]).length, of: L.length, list: L.map(([k, n, y]) => ({ k, n, ok: !!y })), next: L.find(x => !x[2])?.[0] || null, days: ds };
}
const NEAR = { neck: ['shoulder', 'upback', 'arm'], shoulder: ['neck', 'upback', 'arm', 'chest'], arm: ['shoulder', 'neck'], upback: ['neck', 'shoulder', 'back', 'chest'], chest: ['shoulder', 'upback'], back: ['hip', 'thigh', 'upback', 'belly'], belly: ['back', 'hip'], hip: ['back', 'thigh', 'knee'], thigh: ['hip', 'knee', 'back'], knee: ['thigh', 'hip', 'shin'], shin: ['knee', 'back'] };

// ---------- the router: which lines matter for this message ----------
// Health lines always go along. The rest has to earn its place, so an old fact about one thing does not leak into talk about another.
function route(rec, story, { text = '', cid } = {}) {
  const c = (rec.complaints || []).find(x => x.id === cid), area = new Set([c?.region, ...(c ? NEAR[c.region] || [] : [])].filter(Boolean)), always = ['condition', 'medicine', 'injury'], score = n => (always.includes(n.kind) ? 9 : 0) + (n.area && area.has(n.area) ? 3 : 0) + overlap(n.text, text) * 6 + (['goal', 'training', 'work', 'equipment'].includes(n.kind) ? 1.5 : 0) + (ago(n.ok || n.at) < 14 ? 1 : 0) - (stale(n) ? 1 : 0);
  const now = facts(rec).map(n => [score(n), n]).sort((a, b) => b[0] - a[0]).slice(0, 30).map(x => x[1]);
  return { now, past: facts(rec, true).filter(n => n.until && !n.wrong && !n.dup).slice(-10), found: text ? story.find(text, 8).filter(l => l.k !== 'said' || norm(l.s) !== norm(text)) : [] };
}
const lastDays = (rec, n = 14) => Object.entries(rec.days || {}).filter(([d]) => ago(d) < n).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([d, v]) => ({ on: d, said: dayLine(rec, d, v) })).filter(x => x.said);

// What they said that changes which checks and moves are all right: from saved facts, and from their own words when nothing was saved. { baby, bones, steroid, blood, heart, op, hurt }
const RISKKINDS = ['injury', 'condition', 'medicine', 'history', 'belief', 'event', 'other'];
const riskFacts = rec => [...facts(rec).filter(n => RISKKINDS.includes(n.kind)), ...Object.entries(rec.risks || {}).filter(([, x]) => !x.off && !isCut(rec, x.lid)).map(([k, x]) => ({ id: 'r.' + k, kind: 'condition', text: x.t, at: x.at, own: k }))];
function risksOf(rec) { const H = window.HONEST, out = {}; if (!H?.RISKS) return out; for (const n of riskFacts(rec)) for (const k in H.RISKS) if (n.own ? n.own === k || ['op', 'hurt'].includes(k) && n.own.startsWith('h.' + k) : H.risk(H.RISKS[k], n.text) === 'yes') (out[k] ||= []).push(n); return out; }
// Pregnancy and a fresh operation: someone who knows them has to say yes first. A yes counts until they tell me about it anew.
function needsYes(rec) { const r = risksOf(rec), ago1 = window.THINK?.agoOf, asked = (k, l) => l.find(n => !((rec.yes || {})[k]?.at >= String(n.at || '').slice(0, 10))); const b = r.baby && !((rec.yes || {}).baby?.v !== 'no' && (rec.yes || {}).baby && ago(rec.yes.baby.at) < 90) && asked('baby', r.baby); if (b) return { k: 'baby', n: b, say: 'You told me about a pregnancy. This app is not made for that, so your midwife, doctor or physiotherapist has to say yes to exercises like these first.' };
  const o = (r.op || []).filter(n => window.HEALTH ? window.HEALTH.freshOp(rec, n) : ago1?.(n) != null && ago1(n) <= 92), p = asked('op', o); return p ? { k: 'op', n: p, say: 'You told me about an operation in the last three months. Follow the plan your surgeon gave you. I wait until they say you can start.' } : window.HEALTH?.next(rec) || null; } // then every other health fact: health.js
// One age for the whole app, asked once. The steps are fine enough for both tables that use it: the engine's (18, 35, 50, 65) and the older one (45, 60).
// [key, words, a typical age, band for the engine (prefs.band), rec.age]
const AGES = [['teen', 'Under 18', 15, 'teen', 'u45'], ['a18', '18 to 34', 26, 'young', 'u45'], ['a35', '35 to 44', 40, 'mid', 'u45'], ['a45', '45 to 49', 47, 'mid', 'mid'], ['a50', '50 to 59', 55, 'fifty', 'mid'], ['a60', '60 to 64', 62, 'fifty', 'older'], ['a65', '65 or older', 70, 'old', 'older']];
function setAge(rec, key) { const x = AGES.find(a => a[0] === key); if (!x) return; const p = rec.prefs ||= {}; p.ageKey = key; p.band = x[3]; rec.age = x[4]; }
const ageKey = rec => rec.prefs?.ageKey || null, ageNum = rec => AGES.find(a => a[0] === rec.prefs?.ageKey)?.[2] ?? { teen: 15, young: 26, mid: 42, fifty: 57, old: 70 }[rec.prefs?.band] ?? { u45: 32, mid: 52, older: 66 }[rec.age] ?? null;
// Under 18: said on a card, or in their own words about themselves ("I am 14", "14 years old").
const SAIDAGE = /(?:^(?:(?:she|he|they|(?:the )?user) )?(?:is )?(?:now |only |almost |nearly )?|\b(?:i am|i['’]?m|i (?:just )?turned|as an?|aged?:?)\s+(?:now |only |almost |nearly )?)(\d{1,2})(?:[ -]years?[ -]old\b|[ -]?y\/?o\b|(?=\s*(?:[.,;!)]|and\b|$)))/i;
// "Broke her arm at age 7" and "kids aged 9 and 12" are no age of theirs.
const THENAGE = /\b(?:at|since|from|by|until|before|after|around|the|when)\s+(?:the\s+)?(?:age|aged)\b|\b(?:sons?|daughters?|kids?|child|children|boys?|girls?|brothers?|sisters?|nephews?|nieces?|cousins?|grand\w+|twins|dog|cat|horse|step\w+|students?|team|class)\b/i;
const minor = rec => { const p = rec.prefs || {}; if (p.ageKey || p.band) return (p.ageKey || p.band) === 'teen'; return (rec.notes || []).some(n => { const m = SAIDAGE.exec(n.text || ''); return m && !THENAGE.test(n.text) && +m[1] >= 6 && +m[1] < 18; }); };
window.MEM = { hasKit, trained, tapped, AGES, setAge, ageKey, ageNum, minor, joinSession, oneOfEach, risksOf, riskFacts, needsYes, owns, stem, mend, hash, keyOf, cut, isCut, joinCuts, unpick, lastGiven, dropDay, lateDays, flip, LR, KINDS, GROUPS, TOPICS, BY, TAGS, NEAR, LEVEL3, facts, isNow, stale, addFact, factIs, twin, about, alike, fit, HEALTH, overlap, norm, words, diff, Story, today, checkIn, blendDays, countsAsScore, tidy, doubts, asked, coverage, route, lastDays, dayLine, day, ago, plus, date };
}
