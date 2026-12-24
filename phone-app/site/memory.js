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
const norm = s => String(s || '').toLowerCase().replace(/[‘’`´]/g, "'").replace(/[^a-z0-9']+/g, ' ').trim();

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
// Same thing said twice? Sides, numbers and a "no" have to match, or they are two different facts.
const twin = (a, b) => a.kind === b.kind && LR(a.text) === LR(b.text) && flip(a.text) === flip(b.text) && String(a.text.match(/\d+([.,]\d+)?/g) || '') === String(b.text.match(/\d+([.,]\d+)?/g) || '') && (norm(a.text) === norm(b.text) || overlap(a.text, b.text) >= .75);

// Adds a fact. Returns { note, was, how } where how is: new, again (already known, date refreshed), or changed (closes an older line).
function addFact(rec, f) {
  const n = { id: nid('n'), kind: KINDS[f.kind] ? f.kind : 'other', text: String(f.text || '').trim().slice(0, 280), by: f.by || 'said', at: f.at || day(), ...(f.area ? { area: f.area } : {}), ...(f.side ? { side: f.side } : {}), ...(f.from ? { from: f.from } : {}), ...(f.words ? { words: f.words } : {}), ...(f.mid ? { mid: f.mid } : {}), ...(f.sure ? { sure: f.sure } : {}) };
  if (!n.text) return null; rec.notes ||= [];
  const old = facts(rec).find(x => twin(x, n)); if (old) { old.ok = n.at; return { note: old, how: 'again' }; }
  const was = f.replaces ? facts(rec).find(x => x.id === f.replaces && x.kind === n.kind) : KINDS[n.kind].one ? facts(rec).find(x => x.kind === n.kind) : null;
  rec.notes.push(n); if (was) { was.until = n.at; was.next = n.id; }
  return { note: n, was, how: was ? 'changed' : 'new' };
}
// The person tapped on a line: still true, changed, never true.
function factIs(rec, id, v, text) {
  const n = (rec.notes || []).find(x => x.id === id); if (!n) return null;
  if (v === 'yes') { n.ok = day(); return n; }
  if (v === 'wrong') { n.wrong = 1; n.until = day(); return n; }
  if (v === 'ended') { n.until = day(); return n; }
  if (v === 'changed') { const r = addFact(rec, { ...n, text, by: 'tapped', at: day(), replaces: n.id, words: undefined, mid: undefined }); return r?.note || null; }
  return null;
}

// ---------- the story: every change, written down by itself ----------
const HEAD = { onset: 'How it started', since: 'How long', worse: 'What sets it off', where: 'Where', settle: 'How it settles', rest: 'Pain at rest or at night', morning: 'Mornings', limit: 'Gets in the way of', helped: 'Lifting it with help', short: 'How far it moves', pressed: 'After pressing on it', eased: 'What eases it', puffy: 'Swelling or catching', which: 'Which area' };
const SIDEY = c => c.title;
const sayClue = (c, k, v) => { try { return [].concat(v).filter(x => typeof x === 'string').map(x => x === 'skip' ? 'not sure' : k === 'limit' ? x : K().SAY(c)(`${k}.${x}`)).join(', '); } catch { return String(v); } };
const PAINW = n => `${n} out of 10`;
const LEVEL3 = { sl: ['', 'slept badly', 'slept okay', 'slept well'], st: ['', 'calm', 'some stress', 'very stressed'], ld: ['a rest day', 'an easy day', 'a normal day', 'a hard day'] };
const dayLine = (rec, k, d) => { const ps = Object.entries(d.p || {}).map(([id, n]) => { const c = rec.complaints.find(c => c.id === id); return c ? `${c.title} ${n}` : null; }).filter(Boolean); return cap([ps.length ? `pain: ${ps.join(', ')}` : '', d.sl ? LEVEL3.sl[d.sl] : '', d.st ? LEVEL3.st[d.st] : '', d.ld != null ? LEVEL3.ld[d.ld] : '', ...(d.tg || []).map(t => TAGS[t] || t), d.no ? `“${d.no}”` : ''].filter(Boolean).join('. ').replace(/\. ([a-z])/g, '. $1')); };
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
      const n0 = o.scores?.length || 0; for (let i = n0; i < (c.scores || []).length; i++) { const was = c.scores[i - 1]?.pain, n = c.scores[i].pain; put('pain', was == null ? `${c.title}: ${PAINW(n)}.` : was === n ? `${c.title}: still ${PAINW(n)}.` : `${c.title}: ${was} to ${PAINW(n)}.`, at); }
    }
    for (const [k, v] of Object.entries(c.a || {})) { if (!HEAD[k] || same(v, o?.a?.[k]) || v === 'skip' && o?.a?.[k] == null) continue; const was = o?.a?.[k]; put('body', `${c.title}. ${HEAD[k]}: ${sayClue(c, k, v)}${was != null && was !== 'skip' ? ` (before: ${sayClue(c, k, was)})` : ''}.`, at); }
  }
  for (const t of b.tests || []) if (!(A.tests || []).some(x => same(x, t))) put('hands', `${K().TESTS[t.id]?.name || t.id}: ${t.text}.`, { cid: t.cid, ref: t.cid, by: 'test' });
  for (const x of b.hands || []) if (!had(A.hands, x.id)) put('hands', `${x.name}: ${x.t}.`, { cid: x.cid, ref: x.id, area: x.area, side: x.side, by: x.who === 'partner' ? 'partner' : 'self' });
  for (const t of b.tries || []) { const o = had(A.tries, t.id); if (same(o, t)) continue; const s = W() ? W().tryLine(t) : t.way; if (o && W() && W().tryLine(o) === s) continue; put('plan', `Tried: ${s}.`, { cid: t.cid, ref: t.id, once: t.id, by: t.by === 'app' ? 'app' : by }); }
  for (const s of b.sessions || []) if (!(A.sessions || []).some(x => x.at === s.at)) put('plan', `Did a routine session${s.next ? `, and felt ${{ fine: 'fine', better: 'better', sore: 'sore', worse: 'worse' }[s.next] || s.next} after` : ''}.`, { cid: s.cid, ref: s.rid });
  if (b.routine && b.routine.id !== A.routine?.id) put('plan', `Took on the routine “${b.routine.title}”: ${(b.routine.items || []).map(x => K().MOVES[x.id]?.name).filter(Boolean).join(', ')}.`, { cid: b.routine.cid, ref: b.routine.id });
  for (const n of b.notes || []) { const o = had(A.notes, n.id); const at = { ref: n.id, area: n.area, side: n.side, by: n.by === 'said' ? 'said' : by, q: n.words, kind: n.kind };
    if (!o) put('life', `${KINDS[n.kind]?.n || 'Note'}: ${n.text}`, at); else if (!o.until && n.until) { if (n.wrong) put('life', `Taken back, it was never right: ${n.text}`, at); else if (!n.next) put('life', `No longer true: ${n.text}`, at); } }
  for (const [d, v] of Object.entries(b.days || {})) if (!same(v, A.days?.[d])) { const s = dayLine(b, d, v); if (s) put('pain', s, { once: 'day' + d, d, ref: 'day' + d, day: 1 }); }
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
  let lines = [], base = null, dirty = new Set();
  const month = l => l.d.slice(0, 7), touch = l => { dirty.add(month(l)); opt.changed?.(); };
  const put = l => { const i = lines.findIndex(x => x.id === l.id); if (i < 0) { lines.push(l); return true; } if (lines[i].gone || !l.gone && (l.t || 0) <= (lines[i].t || 0)) return false; lines[i] = l; return true; };
  const add = (x, now = Date.now()) => { const { once, d, ...r } = x, l = { id: once ? 'o' + once : nid('l'), t: now, d: d || day(new Date(now)), ...JSON.parse(JSON.stringify(r)) }; if (put(l)) touch(l); return l; };
  const S = {
    get lines() { return lines; }, get dirty() { return dirty; },
    load(l) { lines = (l || []).filter(x => x?.id && x.d); }, base(rec) { if ((rec.wiped || 0) > (base?.wiped || 0) && lines.some(l => (l.t || 0) < rec.wiped)) S.wipe(rec.wiped); base = copy(rec); },
    see(rec, by) { if (!base) { S.base(rec); return []; } if ((rec.wiped || 0) > (base.wiped || 0)) { S.wipe(rec.wiped); S.base(rec); return []; } const l = diff(base, rec, by).map(x => add(x)); S.base(rec); return l; },
    say(text) { return add({ k: 'said', s: String(text).slice(0, 4000), by: 'said' }); },
    // Lines from another device or from the database. Newer wins, and a removal always wins.
    blend(l, wiped = 0) { let n = 0; for (const x of l || []) if (x?.id && x.d && (x.t || 0) >= wiped && put(x)) n++; return n; },
    forget(ref) { let n = 0; for (const l of lines) if (!l.gone && (l.ref === ref || l.id === ref)) { n++; const i = lines.indexOf(l); lines[i] = { id: l.id, t: Date.now(), d: l.d, gone: 1 }; touch(l); } return n; },
    drop(f) { for (const l of [...lines]) if (!l.gone && f(l)) S.forget(l.id); },
    wipe(t = Date.now()) { for (const l of lines) dirty.add(month(l)); lines = lines.filter(l => (l.t || 0) >= t); opt.changed?.(); },
    months() { const m = {}; for (const l of lines) (m[month(l)] ||= []).push(l); return m; },
    // A record from before the story existed: rebuild what the dates allow. Same ids everywhere, so two phones do not double it.
    rebuild(rec) { if (lines.length) return 0; const put1 = (id, d, x) => { if (d) add({ once: 'b' + id, d: String(d).slice(0, 10), by: 'tapped', ...x }, Math.max(date(d).getTime(), (rec.wiped || 0) + 1)); };
      for (const c of rec.complaints || []) { put1(c.id, c.at, { k: 'body', s: `${c.title}: new problem${c.feel?.length ? `. Feels ${c.feel.join(', ')}` : ''}.`, cid: c.id, ref: c.id, area: c.region, side: c.side }); (c.scores || []).forEach((s, i, l) => put1(c.id + 's' + i, s.at, { k: 'pain', s: i ? l[i - 1].pain === s.pain ? `${c.title}: still ${PAINW(s.pain)}.` : `${c.title}: ${l[i - 1].pain} to ${PAINW(s.pain)}.` : `${c.title}: ${PAINW(s.pain)}.`, cid: c.id, ref: c.id, area: c.region, side: c.side })); }
      (rec.notes || []).forEach(n => put1(n.id, n.at, { k: 'life', s: `${KINDS[n.kind]?.n || 'Note'}: ${n.text}`, ref: n.id, by: n.by === 'said' ? 'said' : 'tapped' }));
      (rec.tests || []).forEach((t, i) => put1('t' + i + t.id, t.at, { k: 'hands', s: `${K().TESTS[t.id]?.name || t.id}: ${t.text}.`, cid: t.cid, ref: t.cid, by: 'test' }));
      (rec.tries || []).forEach(t => put1(t.id, t.at, { k: 'plan', s: `Tried: ${W() ? W().tryLine(t) : t.way}.`, cid: t.cid, ref: t.id }));
      Object.entries(rec.days || {}).forEach(([d, v]) => { const t = dayLine(rec, d, v); if (t) add({ once: 'day' + d, k: 'pain', s: t, d, ref: 'day' + d, day: 1, by: 'tapped' }, Math.max(date(d).getTime(), (rec.wiped || 0) + 1)); });
      (rec.sessions || []).forEach(s => put1('w' + s.at, s.at, { k: 'plan', s: 'Did a routine session.', cid: s.cid, ref: s.rid })); return lines.length; },
    // Newest first, grouped by day.
    view({ topic, area, find } = {}) { const q = [...words(find || '')], ok = l => !l.gone && (!topic || l.k === topic) && (!area || l.area === area) && (!q.length || q.every(w => norm(l.s + ' ' + (l.q || '')).includes(w))); const m = new Map(); for (const l of lines.filter(ok).sort((x, y) => x.d === y.d ? y.t - x.t : x.d < y.d ? 1 : -1)) { if (!m.has(l.d)) m.set(l.d, []); m.get(l.d).push(l); } return [...m]; },
    // The lines that best match some words, for "remember when…". Rare words count for more.
    find(text, n = 8) { const q = [...words(text)], live = lines.filter(l => !l.gone); if (!q.length || !live.length) return []; const df = Object.fromEntries(q.map(w => [w, live.filter(l => norm(l.s).split(' ').includes(w)).length])); return live.map(l => { const s = new Set(norm(l.s).split(' ')); let v = 0; for (const w of q) if (s.has(w)) v += Math.log(1 + live.length / (1 + df[w])); return [v, l]; }).filter(x => x[0] > 1.2).sort((a, b) => b[0] - a[0] || b[1].t - a[1].t).slice(0, n).map(x => x[1]); },
  };
  return S;
}

// ---------- the daily check-in ----------
// { p: { problem: 0-10 }, sl: 1-3 sleep, st: 1-3 stress, ld: 0-3 load, tg: [tags], no: note, t: when }
const today = rec => rec.days?.[day()] || null;
function checkIn(rec, d, on = day()) { const o = (rec.days ||= {})[on] || {}; rec.days[on] = { ...o, ...d, p: { ...(o.p || {}), ...(d.p || {}) }, tg: d.tg || o.tg || [], t: Date.now() }; return rec.days[on]; }
// Two devices, one day: the newest value of each part counts.
function blendDays(a = {}, b = {}) { const out = { ...a }; for (const [k, v] of Object.entries(b || {})) { const o = out[k]; if (!o) { out[k] = v; continue; } const [x, y] = (v.t || 0) > (o.t || 0) ? [o, v] : [v, o]; out[k] = { ...x, ...y, p: { ...(x.p || {}), ...(y.p || {}) }, tg: [...new Set([...(x.tg || []), ...(y.tg || [])])] }; } return out; }
// Does a check-in number belong in the main score as well? Days wobble. It counts once a week, at once when it is clearly up, or when it is up two check-ins in a row.
function countsAsScore(rec, c, n) {
  const last = c.scores?.at(-1); if (!last) return true; if (ago(last.at) >= 7) return true;
  if (n >= last.pain + 3 || n >= 8 && n > last.pain) return true;
  const before = Object.entries(rec.days || {}).filter(([d, v]) => d < day() && d > last.at && v.p?.[c.id] != null).sort((a, b) => a[0] < b[0] ? 1 : -1)[0];
  return n >= last.pain + 2 && !!before && before[1].p[c.id] >= last.pain + 2;
}

// ---------- the cleaner ----------
// Tidies what is safe to tidy by itself, and turns the rest into one plain question each.
function tidy(rec) {
  const did = [], l = facts(rec); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (isNow(l[i]) && isNow(l[j]) && twin(l[i], l[j])) { const [a, b] = l[i].at <= l[j].at ? [l[i], l[j]] : [l[j], l[i]]; a.ok = [a.ok, b.ok, b.at].filter(Boolean).sort().at(-1); b.until = b.at; b.next = a.id; b.dup = 1; did.push(a.text); }
  return did;
}
const CLASH = [[/\b(no|without|dont have|don't have)\b.*\b(weights?|dumbbells?|equipment|gym|bands?|kettlebells?)\b/, /\b(have|got|own|use|with|at the)\b.*\b(weights?|dumbbells?|equipment|gym|bands?|kettlebells?)\b/], [/\b(work|job)\b.*\b(desk|sit|sitting|office|computer)\b/, /\b(work|job)\b.*\b(on my feet|standing|lifting|warehouse|construction|manual)\b/], [/\b(sleep|sleeping)\b.*\b(well|fine|great|good)\b/, /\b(sleep|sleeping)\b.*\b(bad|badly|poorly|terrible|barely|hardly|awful)\b/]];
function doubts(rec) {
  const out = [], put = (id, o) => { if (!(rec.asked || {})[id] || ago(rec.asked[id]) >= 14) out.push({ id, ...o }); }, l = facts(rec), live = (rec.complaints || []).filter(c => c.status !== 'gone');
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = norm(l[i].text), b = norm(l[j].text); if (CLASH.some(([x, y]) => x.test(a) && y.test(b) && !x.test(b) || x.test(b) && y.test(a) && !x.test(a))) { const [o, n] = l[i].at <= l[j].at ? [l[i], l[j]] : [l[j], l[i]]; put(`clash:${o.id}:${n.id}`, { k: 'clash', rank: 3, q: 'These two don’t fit together. Which is true now?', o: [[`end:${o.id}`, n.text], [`end:${n.id}`, o.text], ['both', 'Both are true']] }); } }
  for (const c of rec.complaints || []) { const ds = Object.entries(rec.days || {}).filter(([d, v]) => v.p?.[c.id] != null).sort((a, b) => a[0] < b[0] ? 1 : -1);
    const t = LR(c.title); if (c.side && c.side !== 'both' && t && t !== 'both' && t !== c.side) put('side:' + c.id, { k: 'side', rank: 4, cid: c.id, q: `“${c.title}” is saved as your ${c.side} side. Which side is it?`, o: [['side:left', 'Left'], ['side:right', 'Right'], ['side:both', 'Both']] });
    if (c.status !== 'gone' && c.a?.rest === 'no' && ds.filter(([d, v]) => ago(d) <= 14 && v.tg?.includes('woke')).length >= 2 && live.length === 1) put('night:' + c.id, { k: 'night', rank: 4, cid: c.id, q: `You told me ${c.title} doesn’t hurt at rest or at night. But it woke you ${ds.filter(([d, v]) => ago(d) <= 14 && v.tg?.includes('woke')).length} times lately. How often now?`, o: [['rest:some', 'Some nights'], ['rest:most', 'Most nights'], ['keep', 'It was something else']] });
    if (c.status !== 'gone' && (c.scores?.length || ds.length)) { const lastAt = [c.scores?.at(-1)?.at, ds[0]?.[0]].filter(Boolean).sort().at(-1); if (ago(lastAt) > 21) put('quiet:' + c.id, { k: 'quiet', rank: 2, cid: c.id, q: `You haven’t mentioned ${c.title} for ${Math.round(ago(lastAt) / 7)} weeks. How is it?`, o: [['checkin', 'Still there'], ['gone', 'It is gone']] }); } }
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
const lastDays = (rec, n = 14) => Object.entries(rec.days || {}).filter(([d]) => ago(d) < n).sort((a, b) => a[0] < b[0] ? -1 : 1).map(([d, v]) => ({ on: d, said: dayLine(rec, d, v) }));

window.MEM = { flip, LR, KINDS, GROUPS, TOPICS, BY, TAGS, NEAR, LEVEL3, facts, isNow, stale, addFact, factIs, twin, overlap, norm, words, diff, Story, today, checkIn, blendDays, countsAsScore, tidy, doubts, asked, coverage, route, lastDays, dayLine, day, ago, plus, date };
}
