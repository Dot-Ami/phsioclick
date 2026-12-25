// Dot Body: the pattern finder.
// Two very different things live here, and the app never mixes them up:
//  A. What is true for many people (LINKS): from published studies. It can earn a question or a word of advice.
//  B. What is true for this person (own): worked out from their own check-ins, with a check against luck.
// With a dozen habits and a few sore spots, something always looks linked. So a link has to pass a luck test over the whole
// family of links at once, at fixed moments only, and then hold up again in new days before the app says it is so.
{
const M = () => window.MEM, K = () => window.KNOW;
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const median = a => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const r1 = n => Math.round(n * 10) / 10;

// Each check-in holds pain today, last night's sleep, and what yesterday was like. So every habit comes before the pain it is compared with.
const HABITS = {
  sleep: { n: 'a bad night', no: 'other nights', hit: v => v.sl == null ? null : v.sl === 1, lever: 'Sleep has a whole set of fixes that work, so it is worth trying.' },
  stress: { n: 'a very stressful day', no: 'other days', hit: v => v.st == null ? null : v.st === 3 },
  hard: { n: 'a hard day of exercise', no: 'other days', hit: v => v.ld == null ? null : v.ld === 3, lever: 'That is about how much at once, not about whether you may do it.' },
  rest: { n: 'a rest day', no: 'other days', hit: v => v.ld == null ? null : v.ld === 0 },
  ...Object.fromEntries([['sit', 'sitting most of the day'], ['stand', 'standing most of the day'], ['lifted', 'lifting or carrying a lot'], ['travel', 'a long trip or drive'], ['drink', 'drinking alcohol'], ['newmove', 'doing something new'], ['ill', 'feeling ill']].map(([k, n]) => [k, { n, no: 'other days', hit: v => v.tg ? v.tg.includes(k) : null }])),
};
const LOOKS = [21, 28, 42, 60, 90, 120, 180, 270, 365], MINEACH = 4, GAP = 1, ALPHA = .02;
// The more often it looks, and the more sore spots there are, the more often luck wins. So early looks and extra problems both make the bar higher.
const bar = (at, spots) => ALPHA * (at < 28 ? .5 : at < 60 ? .75 : 1) / Math.sqrt(Math.max(1, spots));

// Every day with a number, also one told in the chat: the same days the chart draws and the Links screen counts.
function series(rec, cid) { const c = (rec.complaints || []).find(c => c.id === cid) || { id: cid }; return numbers(rec, c).filter(x => x.d && x.y != null).map(({ d, y }) => ({ d, y, v: rec.days?.[d] || {} })); }
// How far each day sits from the days around it, so a slow recovery is not mistaken for the work of a habit.
function level(s) { return s.map((x, i) => { const near = s.filter((_, j) => j !== i && Math.abs(i - j) <= 5).map(z => z.y); return x.y - (near.length ? mean(near) : x.y); }); }
function gap(y, x) { const a = [], b = []; for (let i = 0; i < y.length; i++) if (x[i] === true) a.push(y[i]); else if (x[i] === false) b.push(y[i]); if (a.length < MINEACH || b.length < MINEACH) return null; const ma = mean(a), mb = mean(b), sp = Math.sqrt((a.reduce((t, v) => t + (v - ma) ** 2, 0) + b.reduce((t, v) => t + (v - mb) ** 2, 0)) / (a.length + b.length - 2)) || .3; return { d: ma - mb, t: (ma - mb) / (Math.max(sp, .5) * Math.sqrt(1 / a.length + 1 / b.length)), na: a.length, nb: b.length }; }
const shift = (x, k, back) => { const n = x.length, z = back ? [...x].reverse() : x; return z.map((_, i) => z[(i + k) % n]); };
// The luck test. Slides all habits along the calendar together and looks how strong the strongest link gets by accident. No random numbers, so the same record always gives the same answer.
function family(s, keys) {
  const y = level(s), X = Object.fromEntries(keys.map(k => [k, s.map(z => HABITS[k].hit(z.v))])), real = {}; for (const k of keys) { const g = gap(y, X[k]); if (g) real[k] = g; } const ks = Object.keys(real); if (!ks.length) return {};
  const top = []; for (const back of [false, true]) for (let j = back ? 0 : 1; j < y.length; j++) top.push(Math.max(...ks.map(k => { const g = gap(y, shift(X[k], j, back)); return g ? Math.abs(g.t) : 0; })));
  for (const k of ks) { const g = real[k]; g.p = (1 + top.filter(t => t >= Math.abs(g.t) - 1e-9).length) / (1 + top.length); const hit = s.filter((_, i) => X[k][i] === true).map(z => z.y), not = s.filter((_, i) => X[k][i] === false).map(z => z.y); g.on = r1(mean(hit)); g.off = r1(mean(not)); }
  return real;
}
// Does a link found earlier hold up in the days after it was found? One link, new days only.
function again(s, k) { const y = level(s), x = s.map(z => HABITS[k].hit(z.v)), g = gap(y, x); if (!g) return null; let n = 0, m = 0; for (const back of [false, true]) for (let j = back ? 0 : 1; j < y.length; j++) { const q = gap(y, shift(x, j, back)); m++; if (q && q.t >= g.t) n++; } g.p = (1 + n) / (1 + m); return g; }

// Looks at the check-ins and keeps the state of each link in rec.links. Safe to call any time: it only decides at the fixed moments.
function look(rec) {
  const L = rec.links ||= {}, news = [];
  for (const c of (rec.complaints || [])) {
    const s = series(rec, c.id), spots = (rec.complaints || []).filter(x => series(rec, x.id).length >= 21).length, at = LOOKS.filter(n => n <= s.length).at(-1); if (!at) continue; const seen = L['look:' + c.id] || 0;
    if (at > seen) { const part = s.slice(0, at).slice(-90), f = family(part, Object.keys(HABITS)); L['look:' + c.id] = at;
      for (const [k, g] of Object.entries(f)) { const id = `${k}>${c.id}`; if (!L[id] && g.p <= bar(at, spots) && Math.abs(g.d) >= GAP) { L[id] = { st: 'clue', at: part.at(-1).d, d: r1(g.d), on: g.on, off: g.off, na: g.na, nb: g.nb }; news.push(id); } } }
    for (const [id, x] of Object.entries(L)) { if (x.st !== 'clue' || !id.endsWith('>' + c.id)) continue; const k = id.split('>')[0], later = s.filter(z => z.d > x.at); if (later.length < 21 || (x.tried || 0) >= Math.floor(later.length / 14)) continue; x.tried = Math.floor(later.length / 14); const g = again(later.slice(-60), k); if (!g) continue;
      const ok = Math.sign(g.d) === Math.sign(x.d) && Math.abs(g.d) >= .7 && (x.d > 0 ? g.p <= .1 : again(later.slice(-60).map(z => ({ ...z, y: 10 - z.y })), k)?.p <= .1); if (ok) { Object.assign(x, { st: 'holds', d2: r1(g.d), n2: later.length, heldAt: later.at(-1).d }); news.push(id); } else if (later.length >= 45) { x.st = 'gone'; news.push(id); } }
    // A link that held can stop holding. Every 14 new check-ins it is looked at again, over the newest 60 at most.
    for (const [id, x] of Object.entries(L)) { if (!['holds', 'faded'].includes(x.st) || !id.endsWith('>' + c.id)) continue; const k = id.split('>')[0], from = x.heldAt || x.at, later = s.filter(z => z.d > from); x.heldAt ||= x.at; const step = Math.floor(later.length / 14); if (later.length < 28 || step <= (x.again || 0)) continue; x.again = step; const g = again(later.slice(-60), k); if (!g) continue; x.lately = r1(g.d);
      if (g.d * Math.sign(x.d) >= .6) { x.miss = 0; if (x.st === 'faded' && g.d * Math.sign(x.d) >= .8) { x.st = 'holds'; news.push(id); } } else if ((x.miss = (x.miss || 0) + 1) >= 2 && x.st === 'holds') { x.st = 'faded'; x.fadedAt = s.at(-1).d; news.push(id); } }
  }
  return news;
}

// Things that rise and fall together, over the last 90 shared days. The answer is kept until a check-in changes.
let pairKey = '', pairOut = [];
function pairs(rec) {
  const key = JSON.stringify([(rec.complaints || []).map(c => [c.id, c.status, c.title]), Object.entries(rec.days || {}).filter(([d]) => M().ago(d) < 150).map(([d, v]) => [d, v.p])]); if (key === pairKey) return pairOut.map(x => ({ ...x, a: rec.complaints.find(c => c.id === x.a.id), b: rec.complaints.find(c => c.id === x.b.id) }));
  const out = [], l = (rec.complaints || []).filter(c => c.status !== 'gone'); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
    const a = series(rec, l[i].id), B = new Map(series(rec, l[j].id).map(x => [x.d, x])), s = a.filter(x => B.has(x.d)).slice(-90); if (s.length < 21) continue; const y = level(s), z = level(s.map(x => B.get(x.d))), cor = (p, q) => { const mp = mean(p), mq = mean(q), sp = Math.sqrt(mean(p.map(v => (v - mp) ** 2))), sq = Math.sqrt(mean(q.map(v => (v - mq) ** 2))); return sp && sq ? mean(p.map((v, n) => (v - mp) * (q[n] - mq))) / (sp * sq) : 0; }, r = cor(y, z); let n = 0, m = 0; for (const back of [false, true]) for (let k = back ? 0 : 1; k < y.length; k++) { m++; if (cor(y, shift(z, k, back)) >= r) n++; } if (r >= .45 && (1 + n) / (1 + m) <= ALPHA) out.push({ a: l[i], b: l[j], r: r1(r), n: s.length });
  } pairKey = key; pairOut = out; return out;
}

// Is it really changing, or only wobbling? The last week against the first ten check-ins of the last 60, measured against this person's own wobble.
// Looking every day finds a "change" in steady pain sooner or later. So it has to be clear, and still be clear without the last four check-ins.
const sway = l => { const m = mean(l); return l.reduce((t, v) => t + (v - m) ** 2, 0); };
function jump(y) {
  const s = y.slice(-60), n = s.length, a = s.slice(0, Math.min(10, n - 7)), b = s.slice(-7); if (a.length < 3) return { z: 0, d: 0 }; const sd = Math.max(.6, Math.sqrt((sway(a) + sway(b)) / (a.length + b.length - 2)));
  return { z: (mean(b) - mean(a)) / (sd * 1.4 * Math.sqrt(1 / a.length + 1 / b.length)), d: mean(b) - mean(a), was: mean(a), now: mean(b), sd };
}
// Every day with a pain number: the check-ins, and what they said in the chat. Two on one day: the later one counts.
function numbers(rec, c) {
  const m = new Map(); for (const [d, v] of Object.entries(rec.days || {})) if (v?.p?.[c.id] != null) m.set(d, { d, y: v.p[c.id], t: v.ft?.['p.' + c.id] ?? v.t ?? 0 });
  for (const s of c.scores || []) { const o = m.get(s.at); if (!o || (s.t || 0) >= o.t) m.set(s.at, { d: s.at, y: s.pain, t: s.t || 0 }); } return [...m.values()].sort((a, b) => a.d < b.d ? -1 : 1);
}
const on1 = d => { const n = M().ago(d); return n < 1 ? 'today' : n < 2 ? 'yesterday' : `on ${M().date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`; }, apart = (a, b) => Math.round((M().date(b) - M().date(a)) / 864e5), wk = n => n < 14 ? `${n} days` : `about ${Math.round(n / 7)} weeks`;
function trend(rec, c) {
  const all = numbers(rec, c), n = all.length; if (!n) return { k: 'none', say: 'No pain number yet. One tap a day is enough.' };
  const last = all.at(-1), old = M().ago(last.d); if (n < 2) return { k: 'none', say: 'One number so far. I need a few more before I can see a direction.' };
  if (n < 10) { const a = all[0], d = last.y - a.y, more = 10 - n; return { k: 'early', d, say: `${d ? `From ${a.y} ${on1(a.d)} to ${last.y} ${on1(last.d)}` : `${a.y} ${on1(a.d)}, and ${last.y} ${on1(last.d)}`}. ${n < 5 ? 'Five check-ins would tell me how much it normally wobbles.' : `${more} more check-in${more === 1 ? '' : 's'} and I can start to tell a real change from a wobble.`}` }; }
  // A long silence says nothing about how it went. What came before it is not "the last week".
  const y = all.map(x => x.y), steps = all.slice(1).map((x, i) => apart(all[i].d, x.d)), far = Math.max(14, 3 * median(steps.slice(-30))), cut = steps.findLastIndex(x => x > far) + 1, run = all.slice(cut);
  if (old > far) return { k: 'old', say: `The last number I have is ${last.y}, ${on1(last.d)}. That is ${wk(old)} ago, so I can’t say how it goes now.` };
  if (cut && run.length < 7) { const b = r1(mean(y.slice(Math.max(0, cut - 7), cut))); return { k: 'gap', say: `${last.y} ${on1(last.d)}. Before a break of ${wk(steps[cut - 1])} it was around ${b}. ${7 - run.length} more check-in${run.length === 6 ? '' : 's'} and I can say whether that is a real change.` }; }
  const j = jump(y), j4 = jump(y.slice(0, -4)), d = r1(j.d), wob = r1(mean(y.slice(-30).slice(1).map((v, i) => Math.abs(v - y.slice(-30)[i])))), was = r1(j.was ?? mean(y)), now = r1(j.now ?? mean(y.slice(-7))), out = { d, wob, now, was }, lower = d < 0, wobbles = wob ? `It moves about ${wob} from one check-in to the next.` : 'It has been the same at every check-in lately.';
  const from = all.at(-7).d, week = M().ago(from) <= 8, over = week ? 'over the last week' : `over your last 7 numbers, since ${on1(from).replace(/^on /, '')}`, It = week ? 'The last week looks' : `Your last 7 numbers, since ${on1(from).replace(/^on /, '')}, look`, clear = Math.abs(j.d) >= 1 && Math.abs(j.z) >= 1.9;
  // The newest number is back where it came from: then it did not hold, whatever the average says.
  if (clear && Math.abs(last.y - j.was) < Math.abs(last.y - j.now)) return { ...out, k: 'turn', say: `It averaged ${was} before and ${now} ${over}, but the newest number is ${last.y}. So I don’t call it ${lower ? 'better' : 'worse'} yet.` };
  if (clear && Math.abs(j.z) >= 2.6 && j4.z * j.z > 0 && Math.abs(j4.z) >= 1.9) return { ...out, k: lower ? 'down' : 'up', say: `It averaged ${was} before and ${now} ${over}, and it has held. That is more than your usual ups and downs, so I count it as ${lower ? 'better' : 'worse'}.` };
  if (clear) return { ...out, k: 'maybe', say: `${It} ${lower ? 'lower' : 'higher'}: about ${now}, and ${was} before. It can still be a normal wobble. If it holds, I will say so.` };
  return { ...out, k: 'flat', say: `${wobbles} About ${was} before and ${now} ${over}, so no clear change yet.` };
}
function flares(rec, c) { const s = series(rec, c.id); if (s.length < 10) return []; const m = median(s.map(x => x.y)), w = 1.48 * median(s.slice(1).map((x, i) => Math.abs(x.y - s[i].y))) || 1; return s.filter(x => x.y >= m + Math.max(2, w * 1.5)); }

let webKey = '', webOut = [];
function linked(rec) {
  if (!window.WEB) return null; const key = JSON.stringify([M().day(), (rec.complaints || []).map(c => [c.id, c.status, c.title, c.judged, c.a, c.zones, c.scores, c.checked]), rec.hands, rec.days, rec.safety, rec.stop, rec.health, rec.hold]); if (key === webKey) return webOut;
  try { webOut = window.WEB.all(rec).pairs.filter(p => ['together', 'follows'].includes(p.time?.k) && ['likely', 'maybe'].includes(p.verdict?.k)); } catch (e) { console.error('overlap', e); webOut = []; } webKey = key; return webOut;
}
// What the person sees about their own links.
function own(rec) {
  // The screens hand over the one name of an issue (PAT.name). Without them the title has to do.
  const L = rec.links || {}, name = id => (rec.complaints || []).find(c => c.id === id), call = c => window.PAT.name?.(c) || (M().norm(c.title).length ? c.title : 'It'), yours = c => window.PAT.name ? (s => /^Both /.test(s) ? s.replace(/^Both /, 'both your ') : `your ${s[0].toLowerCase() + s.slice(1)}`)(window.PAT.name(c)) : c.title, out = [];
  for (const [id, x] of Object.entries(L)) { const [k, cid] = id.split('>'), c = name(cid), H = HABITS[k]; if (!cid || !c || !H || x.st === 'gone' || x.hide && M().ago(x.hide) < 30) continue; const up = x.d > 0;
    out.push({ id, st: x.st, cid, title: `${call(c)} and ${H.n}`, say: x.st === 'faded' ? `After ${H.n}, ${yours(c)} used to be about ${Math.abs(x.d)} ${up ? 'higher' : 'lower'}. Lately it makes no clear difference.` : `After ${H.n}, ${yours(c)} ${/^both /.test(yours(c)) ? 'are' : 'is'} about ${Math.abs(x.d2 ?? x.d)} point${Math.abs(x.d2 ?? x.d) === 1 ? '' : 's'} ${up ? 'higher' : 'lower'} than on the days around it.`, sub: x.st === 'faded' ? 'It held up twice, and then stopped showing in your newer days. I no longer count on it.' : x.st === 'holds' ? `It showed up in ${x.na + x.nb} days, and again in the ${x.n2} days after that. So I count this as true for you.` : `Seen over ${x.na + x.nb} days (${x.na} with, ${x.nb} without). It passed my check against luck once. I wait to see it again in new days before I call it true for you.`, why: up && x.st !== 'faded' ? H.lever || '' : '', up }); }
  // Two issues that move together: the overlap engine judges that, so every screen gives the same answer.
  const web = linked(rec); if (web) for (const p of web) out.push({ id: `pair:${p.a}:${p.b}`, st: 'clue', cid: p.a, two: [p.a, p.b], title: `${call(name(p.a))} and ${yours(name(p.b)).replace(/^your /, '')}`, say: p.time.say, sub: p.verdict.say.split(/(?<=\.) /).filter(t => !p.time.say.includes(t)).join(' ') });
  else for (const p of pairs(rec)) out.push({ id: `pair:${p.a.id}:${p.b.id}`, st: 'clue', cid: p.a.id, two: [p.a.id, p.b.id], title: `${call(p.a)} and ${yours(p.b).replace(/^your /, '')}`, say: 'These two rise and fall together.', sub: `Seen over ${p.n} days with both. Something shared may feed both, such as load or sleep, or one may be felt in the place of the other.` });
  return out;
}
// How far along each problem is towards an answer about its habits.
function waiting(rec) { return (rec.complaints || []).filter(c => c.status !== 'gone').map(c => { const n = series(rec, c.id).length; return { c, n, need: LOOKS.find(x => x > n) }; }); }

// ---------- A. what is true for many people ----------
// earn: ask = it may only lead to a question or a check. tell = it may be said, with "may". doctor = for a doctor, never a cause the app names.
const PM = n => 'https://pubmed.ncbi.nlm.nih.gov/' + n + '/';
const live = rec => (rec.complaints || []).filter(c => c.status !== 'gone'), at = (rec, ...r) => live(rec).filter(c => r.includes(c.region));
const fact = (rec, re, kinds = ['injury', 'condition', 'medicine', 'history', 'other', 'training', 'work']) => M().facts(rec).find(n => kinds.includes(n.kind) && re.test(M().norm(n.text)) && !/\b(no|not|never|dont|don't|without)\b.{0,12}$/.test(M().norm(n.text).split(re)[0] || '')) || null;
const best = (c, rec) => { try { return K().judge(c, rec)[0]?.p.id || ''; } catch { return ''; } };
const sameSide = (a, b) => !a.side || !b.side || /both|middle/.test(a.side + b.side) || a.side === b.side;
const LINKS = [
  { id: 'neck-arm', earn: 'ask', job: 'felt elsewhere', f: r => { const a = at(r, 'neck')[0], b = at(r, 'shoulder', 'arm')[0]; return a && b && [a, b]; }, say: 'Neck trouble can be felt in the shoulder and arm. So one problem may be showing up in two places.', next: 'near', src: [['Radiating neck pain patterns, 2018', PM(30121324)]] },
  { id: 'back-leg', earn: 'ask', job: 'felt elsewhere', f: r => { const a = at(r, 'back')[0], b = at(r, 'hip', 'thigh', 'shin')[0]; return a && b && [a, b]; }, say: 'Low back trouble can be felt in the buttock and down the leg. So one problem may be showing up in two places.', next: 'near', src: [['Limb pain that came from the spine, 2019', PM(31476129)]] },
  { id: 'hip-knee', earn: 'ask', job: 'felt elsewhere', f: r => { const a = at(r, 'hip')[0], b = at(r, 'knee')[0]; return a && b && sameSide(a, b) && [a, b]; }, say: 'A sore hip joint can be felt in the thigh and even the knee, on the same side.', next: 'near', src: [['Where hip joint pain is felt, 2008', PM(18254763)]] },
  { id: 'acl-ham', earn: 'tell', job: 'goes with', f: r => { const n = fact(r, /\b(acl|cruciate)\b/), c = at(r, 'thigh')[0]; return n && c && [n, c]; }, say: 'People who tore a cruciate ligament get about twice as many hamstring injuries later. That makes hamstring strength worth keeping up. It does not prove the old injury caused this.', src: [['Hamstring injury risk factors, 2020', PM(32299793)]] },
  { id: 'ham-again', earn: 'tell', job: 'goes with', f: r => { const n = fact(r, /\b(hamstring)\b.*\b(tear|tore|strain\w*|pull\w*)\b|\b(tore|strained|pulled)\b.*\bhamstring\b/, ['injury', 'history']), c = at(r, 'thigh')[0]; return n && c && [n, c]; }, say: 'A recent hamstring strain is the strongest known warning for another one, close to five times the usual risk. So this one gets built up slowly, with sprinting last.', src: [['Hamstring injury risk factors, 2020', PM(32299793)]] },
  { id: 'dia-shoulder', earn: 'doctor', job: 'same root', f: r => { const n = fact(r, /\bdiabet\w*/), c = at(r, 'shoulder')[0]; return n && c && [n, c]; }, say: 'Stiffening shoulders are more than three times as common in people with diabetes. Mention both together to your doctor.', src: [['Diabetes and frozen shoulder, 2026', PM(41896299)]] },
  { id: 'dia-tendon', earn: 'doctor', job: 'same root', f: r => { const n = fact(r, /\bdiabet\w*/), c = live(r).find(c => ['achilles', 'kneetendon', 'cuff', 'glutetendon', 'elbow'].includes(best(c, r))); return n && c && [n, c]; }, say: 'Tendon trouble is more than three times as common in people with diabetes, and it can be slower to settle. Mention both together to your doctor.', src: [['Diabetes and tendon trouble, 2016', PM(26598716)]] },
  { id: 'thy-shoulder', earn: 'doctor', job: 'same root', f: r => { const n = fact(r, /\b(hypothyroid\w*|underactive thyroid|thyroid)\b/), c = live(r).find(c => best(c, r) === 'frozen'); return n && c && [n, c]; }, say: 'Stiffening shoulders are about twice as common with an underactive thyroid. Mention both together to your doctor.', src: [['Thyroid and frozen shoulder, 2023', PM(36871608)]] },
  { id: 'quin-tendon', earn: 'doctor', job: 'warns', f: r => { const n = fact(r, /\b(\w*floxacin|cipro|levaquin|avelox)\b/, ['medicine', 'history', 'other', 'condition']), c = live(r).find(c => ['shin', 'knee', 'shoulder', 'arm', 'hip'].includes(c.region)); return n && c && [n, c]; }, say: 'This kind of antibiotic can, rarely, hurt tendons, the Achilles most of all. Call the doctor or pharmacist about the new pain before you load it. Do not stop a medicine on your own.', src: [['Antibiotics and Achilles tendons, 2024', PM(38949172)]] },
  { id: 'psor-joint', earn: 'doctor', job: 'same root', f: r => { const n = fact(r, /\bpsoria\w*/), c = live(r).find(c => c.a?.morning === 'longam' || ['heel', 'achilles', 'hipjoint', 'kneejoint', 'handnerve'].includes(best(c, r)) || c.region === 'back'); return n && c && [n, c]; }, say: 'Psoriasis can come with a joint disease, and 1 in 10 or more people with psoriasis have it without knowing. Tell a doctor about both together.', src: [['Undiagnosed joint disease in psoriasis, 2015', PM(26054432)]] },
  { id: 'both-knees', earn: 'tell', job: 'goes with', f: r => { const l = at(r, 'knee'); return (l.find(c => c.side === 'both') && [l.find(c => c.side === 'both')]) || new Set(l.map(c => c.side)).size > 1 && l.slice(0, 2); }, say: 'Pain in both knees is worth getting on top of early. People who have it often are about twice as likely to end up with pain in more places.', src: [['Knee pain and widespread pain, 2017', PM(27636245)]] },
  { id: 'three', earn: 'tell', job: 'whole person', f: r => { const l = live(r); return new Set(l.map(c => c.region)).size >= 3 && l.slice(0, 4); }, say: 'With three or more sore areas, looking at each joint on its own often misses the point. Sleep, stress, how much you do in a week and your general health usually matter more. If this came on without a reason, or you feel unwell or stiff for an hour each morning, see a doctor.', src: [['How pain spreads in 493,211 people, 2023', PM(37414898)]] },
  { id: 'smoke-back', earn: 'tell', job: 'goes with', f: r => { const n = fact(r, /\bsmok(e|es|er|ing)\b/), c = at(r, 'back')[0]; return n && !/\b(quit|stopped|ex|used to|non)\b/.test(M().norm(n.text)) && c && [n, c]; }, say: 'Back pain is a bit more common in people who smoke, about 1.3 times. A small link, and one of many reasons to stop.', src: [['Smoking and back pain, 2010', PM(20102998)]] },
  { id: 'press-shoulder', earn: 'tell', job: 'same budget', f: r => { const n = fact(r, /\b(bench ?press\w*|bench(?:es|ing)?|dips?|push ?ups?|(?:shoulder|chest|overhead|military|incline|dumbbell|barbell|arnold|floor) press\w*|overhead)\b/, ['training']), c = at(r, 'shoulder')[0]; return n && c && [n, c]; }, say: 'Your pressing work and your shoulder routine draw on the same tendons. Count the hard sets of both together for the week, and if the shoulder complains, trim the pressing first.', src: [] },
  { id: 'run-load', earn: 'tell', job: 'warns', f: r => { const n = fact(r, /\b(run|runs|running|runner|jog\w*|marathon|10k|5k)\b/, ['training', 'goal']), c = at(r, 'knee', 'shin', 'hip', 'thigh')[0]; return n && c && [n, c]; }, say: 'In 5,205 runners, the thing to watch was one run much longer than any in the past 30 days. More than a tenth longer went with about 1.6 times the injuries. Weekly totals mattered less.', src: [['One long run and injury, 2025', PM(40623829)]] },
];
const links = rec => LINKS.map(l => { let f = null; try { f = l.f(rec); } catch { f = null; } return f ? { ...l, facts: f.filter(Boolean) } : null; }).filter(Boolean).filter(l => !(rec.links?.['lib:' + l.id]?.hide && M().ago(rec.links['lib:' + l.id].hide) < 30));
// Popular claims the app and the AI must not make: studies do not back them.
const BLOCKED = ['slouching or posture causes back or neck pain', 'a forward head or "text neck" causes neck pain', 'rounded shoulders or a shoulder blade that moves wrong causes shoulder pain', 'weak or "switched off" glutes caused the knee or back pain', 'the pelvis is tilted, twisted or out of place', 'a slightly shorter leg or flat feet causes this', 'tight hamstrings cause back pain', 'one side being stronger means you will get hurt', 'fascia lines carry a problem from one body part to another', 'the weather is making joints ache', 'stored emotion or an organ tightens a muscle', 'an old ankle sprain caused this', 'it is all stress'];

window.PAT = { numbers, jump, HABITS, LOOKS, series, look, own, pairs, trend, flares, waiting, links, LINKS, BLOCKED, family, again, level, median };
}
