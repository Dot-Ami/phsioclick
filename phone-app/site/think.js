// Dot Body: how it questions itself.
// It ranks the causes, asks what would prove its best guess wrong, and picks the one check that would tell it most.
//  - causes from next door count too: the sore spot is not always the source
//  - clues that say the same thing are counted once
//  - "none of these" is always in the race
//  - feeling better later never makes the first guess more right
{
const K = window.KNOW, M = window.MEM;
// How strongly a point of fit moves the balance. Chosen on 50 invented cases (tests/accuracy), then measured on 50 others. Nearby settings did about as well.
const HEAT = .35, OTHER = 2, NEXTDOOR = -1.5;
// Causes in another area that can be felt here.
const FELT = { shoulder: [['necknerve', 'neck']], arm: [['necknerve', 'neck'], ['cuff', 'shoulder']], upback: [['stiffneck', 'neck'], ['necknerve', 'neck']], chest: [['upperback', 'upback']], neck: [['cuff', 'shoulder'], ['upperback', 'upback']], hip: [['plainback', 'back']], thigh: [['hipjoint', 'hip'], ['sciatica', 'back']], knee: [['hipjoint', 'hip'], ['sciatica', 'back']], shin: [['sciatica', 'back']], back: [['hipjoint', 'hip'], ['glutetendon', 'hip']], belly: [['groin', 'hip']] };
const cause = id => K.PATTERNS.find(p => p.id === id), EX = () => window.EXAM || [];
const card = id => EX().find(x => x.id === id);
// The newest result of each check for this problem. Old hands-on results fade out after six weeks.
const results = (c, rec) => { const m = new Map(); for (const x of rec.hands || []) if (x.cid === c.id && M.ago(x.at) <= 42) m.set(x.ex, x); return [...m.values()]; };
// What the checks say about one cause. Checks in the same group say the same thing, so only the strongest one counts.
// Some checks measure what a question or built-in test already asked. Then only the extra counts.
const TWIN = { shoulder_stiffness: /^(t\.arm_turnout|helped|short)\./, cuff_strength: /^t\.arm_raise\./, side_hip_load: /^t\.one_leg\./, knee_bend_load: /^(t\.chair_stand\.|worse\.(stairs|squat)$)/ };
function handsOn(c, rec, id, has) {
  const by = {}, yes = [], no = []; for (const x of results(c, rec)) { const k = card(x.ex), a = k?.answers.find(a => a.v === x.v), w = a?.fit?.[id]; if (!w) continue; const g = k.group || k.id; if (!by[g] || Math.abs(w) > Math.abs(by[g].w)) by[g] = { w, s: `${k.name.toLowerCase()}: ${a.t.toLowerCase()}` }; }
  let n = 0; for (const [g, { w, s }] of Object.entries(by)) { const twin = has && TWIN[g] ? Math.max(0, ...[...has].filter(k => TWIN[g].test(k)).map(k => (cause(id)?.fit[k] || 0) * Math.sign(w))) : 0; n += Math.sign(w) * Math.max(0, Math.abs(w) - twin); (w > 0 ? yes : no).push([s, Math.abs(w)]); } return { n, yes, no };
}
function rank(c, rec, opt = {}) {
  const has = opt.has || K.clues(c, rec), here = K.score(c, rec, has).map(x => ({ ...x, home: true })), ids = new Set(here.map(x => x.p.id)), out = here;
  for (const [id, area] of FELT[c.region] || []) { const p = cause(id); if (!p || ids.has(id)) continue; const near = (rec.complaints || []).some(o => o.id !== c.id && o.status !== 'gone' && o.region === area && (!o.side || !c.side || o.side === c.side || [o.side, c.side].includes('both'))), old = M.facts(rec).some(n => n.kind === 'injury' && n.area === area), nerve = ['necknerve', 'sciatica'].includes(id), sign = ['where.tingle', 'where.far', 'feel.tingling or numb'].filter(k => has.has(k)), ho = opt.noHands ? { n: 0, yes: [], no: [] } : handsOn(c, rec, id, has);
    let n = NEXTDOOR + (near ? 2 : 0) + (old ? 1 : 0) + (nerve && sign.length ? 3 : 0) + (id === 'necknerve' && has.has('worse.neck') ? 3 : 0) + (id === 'hipjoint' && has.has('step.yes') ? 2 : 0) + ho.n; const yes = [...(near ? [[`your ${K.REGIONS[area].toLowerCase()} is sore too`, 2]] : []), ...(nerve && sign.length ? [['it travels, tingles or feels numb', 3]] : []), ...ho.yes];
    out.push({ p, n, yes: yes.sort((x, y) => y[1] - x[1]).slice(0, 3).map(x => x[0]), no: ho.no.slice(0, 3).map(x => x[0]), home: false, area }); }
  const w = out.map(x => Math.exp(HEAT * x.n)), sum = w.reduce((a, b) => a + b, 0) + Math.exp(HEAT * OTHER); out.forEach((x, i) => { x.share = w[i] / sum; });
  out.sort((a, b) => b.share - a.share); out.other = Math.exp(HEAT * OTHER) / sum; return out;
}
// Has something been felt or moved that backs this cause? Answers alone put the right cause first in about half of the invented cases I was tested on, so "fits best" has to be earned by a check.
const backed = (c, rec, id) => handsOn(c, rec, id).n >= 2 || [...K.clues(c, rec)].some(k => k.startsWith('t.') && (cause(id)?.fit[k] || 0) >= 2);
// The words for it. Never a percentage: these shares are my own scale, not a measured chance.
const band = (x, i, l, ok) => i === 0 && x.share >= .55 && x.share >= 2 * (l[1]?.share || 0) ? ok ? 'fits best' : 'best guess so far' : x.share >= .2 ? 'possible' : x.share >= .07 ? 'less likely' : 'unlikely';
const board = (c, rec) => { const l = rank(c, rec), show = l.filter((x, i) => i === 0 && x.share > l.other * .6 || x.share >= .07 && (x.home || x.yes.length)).slice(0, 5); return { list: show.map(x => ({ ...x, how: band(x, l.indexOf(x), l, l.indexOf(x) === 0 && backed(c, rec, x.p.id)) })), other: l.other, lost: !show.length || l[0].share < l.other }; };

// ---------- questioning itself ----------
// Take away one answer at a time. If the best guess changes, it rests on that one answer, so that answer is worth a second look.
function rests(c, rec) {
  const has = K.clues(c, rec), top = rank(c, rec, { has })[0]; if (!top || top.share < .2) return null; let worst = null;
  for (const k of has) { if (/^(age|z|since)\./.test(k)) continue; const less = new Set(has); less.delete(k); const l = rank(c, rec, { has: less }), now = l[0], own = l.find(x => x.p.id === top.p.id)?.share || 0, drop = top.share - own; if (now.p.id !== top.p.id && (!worst || drop > worst.drop)) worst = { k, say: K.SAY(c)(k), to: now.p, drop }; }
  return worst;
}
// How likely each answer to a check is, if a cause were the true one.
const odds = (x, id) => { const w = x.answers.map(a => Math.exp(HEAT * (a.fit?.[id] || 0)) * (/unsure|cant|skip|dunno/.test(a.v) || /not sure|can.t tell/i.test(a.t) ? .3 : 1)), s = w.reduce((a, b) => a + b, 0); return w.map(v => v / s); };
const H = p => -p.reduce((s, v) => s + (v > 0 ? v * Math.log(v) : 0), 0);
function gain(x, L) { // expected drop in doubt, in nats
  const now = L.map(l => l.share), P = L.map(l => odds(x, l.p?.id)); let after = 0; x.answers.forEach((_, j) => { const pa = now.reduce((s, q, i) => s + q * P[i][j], 0); if (pa <= 0) return; after += pa * H(now.map((q, i) => q * P[i][j] / pa)); }); return H(now) - after;
}
const allowed = (x, c, rec, { partner }) => (x.region === c.region) && (partner || x.who !== 'partner') && !(rec.hands || []).some(r => r.ex === x.id && r.cid === c.id && M.ago(r.at) <= 14) && !((c.scores?.at(-1)?.pain ?? 0) >= 7 && /^(press|strong|move)_/.test(x.id)) && !(c.a?.onset === 'sudden' && c.a?.since === 'new' && /^(press|strong|move)_/.test(x.id)) && !(rec.skipEx || []).includes(x.id);
// Checks that look for a danger sign, not a cause. They come first when the story calls for them.
const nerveSign = c => (c.feel || []).some(f => /tingl|numb/i.test(f)) || [].concat(c.a?.where || []).some(v => ['tingle', 'far'].includes(v)), on = (c, re) => (c.zones || []).some(z => re.test(z));
const FIRST = { look_chest_warning: () => 1, press_chest_wall: () => 1, press_belly_tense: () => 1, look_calf_size: c => on(c, /^calves/), look_biceps_shape: c => on(c, /^biceps/) && c.a?.onset === 'sudden', look_fist_ten: nerveSign, strong_heel_toe_walk: nerveSign, strong_big_toe: nerveSign };
const ORDER = Object.keys(FIRST), guard = (c, rec, opt) => ORDER.map(id => card(id)).find(x => x && x.region === c.region && FIRST[x.id](c) && allowed(x, c, rec, opt));
// The check worth doing next, and why this one.
function nextCheck(c, rec, opt = {}) {
  const safe = guard(c, rec, opt); if (safe) return { x: safe, g: 1, safe: true, why: 'This one looks for a sign that someone should see you soon. It comes before anything about the cause.', left: 2 };
  const l = rank(c, rec).filter(x => x.share >= .02), L = [...l, { p: null, share: l.other ?? Math.max(.02, 1 - l.reduce((s, x) => s + x.share, 0)) }], sum = L.reduce((s, x) => s + x.share, 0); L.forEach(x => { x.share /= sum; });
  const all = EX().filter(x => allowed(x, c, rec, opt)).map(x => ({ x, g: gain(x, L) + (x.red ? .004 : 0) })).sort((a, b) => b.g - a.g), best = all[0]; if (!best || best.g < .008) return null;
  return { x: best.x, g: best.g, why: whyThis(best.x, l), left: all.filter(a => a.g >= .008).length };
}
const low = s => s[0].toLowerCase() + s.slice(1);
function whyThis(x, l) {
  const top = l[0]; if (!top) return x.asks; let pull = null; for (const a of x.answers) { const t = a.fit?.[top.p.id] || 0; for (const r of l.slice(1)) { const d = (a.fit?.[r.p.id] || 0) - t; if (d > 0 && r.share >= .03 && (!pull || d * r.share > pull.v)) pull = { v: d * r.share, a, r }; } const alone = -t; if (alone > 0 && !pull) pull = { v: 0, a, r: null }; }
  // It never says which answer points where: that would sway what they feel.
  return pull?.r ? `It helps me tell ${low(top.p.n)} from ${low(pull.r.p.n)}. I say what your answer means after you give it.` : `It tests my best guess, ${low(top.p.n)}. I say what your answer means after you give it.`;
}
// Saves a result and says what it did to the picture.
function record(rec, c, x, v, side) {
  const before = rank(c, rec), a = x.answers.find(a => a.v === v); (rec.hands ||= []); rec.hands = rec.hands.filter(r => !(r.ex === x.id && r.cid === c.id && r.at === M.day()));
  const r = { id: 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4), ex: x.id, cid: c.id, name: x.name, area: x.region, side: side || c.side || '', who: x.who === 'partner' ? 'partner' : 'self', v, t: a.t, at: M.day() }; rec.hands.push(r);
  return { r, a, ...shiftOf(before, rank(c, rec)) };
}
function shiftOf(a, b) {
  const s = (l, id) => l.find(x => x.p.id === id)?.share || 0, d = b.map(x => ({ p: x.p, d: x.share - s(a, x.p.id) })).sort((x, y) => Math.abs(y.d) - Math.abs(x.d)), big = d.filter(x => Math.abs(x.d) >= .04).slice(0, 2);
  return { flipped: a[0] && b[0] && a[0].p.id !== b[0].p.id ? b[0].p : null, moves: big.map(x => ({ n: x.p.n, up: x.d > 0, much: Math.abs(x.d) >= .15 })) };
}
const moveText = m => m.flipped ? `That changes my best guess. Now it is ${low(m.flipped.n)}.` : m.moves.length ? m.moves.map(x => `${x.much ? 'Much ' : 'A bit '}${x.up ? 'more' : 'less'} likely now: ${low(x.n)}.`).join(' ') : 'That fits, but it doesn’t change the picture.';
const cap = s => s[0].toUpperCase() + s.slice(1);

// ---------- marking its own work ----------
// The guess is locked the day it is made. It is marked by what someone found in person, never by feeling better.
function bet(rec, c) {
  const b = board(c, rec), l = b.list.filter(x => x.how !== 'unlikely').slice(0, 3).map(x => ({ id: x.p.id, n: x.p.n, how: x.how })), last = (rec.bets || []).filter(g => g.cid === c.id && !g.out).at(-1); if (last && last.top.map(x => x.id).join() === l.map(x => x.id).join()) return last;
  const n = c.scores?.at(-1)?.pain ?? null, g = { id: 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4), cid: c.id, title: c.title, at: M.day(), top: l, pain: n, due: M.plus(M.day(), 35), hands: results(c, rec).length }; if (last) last.next = g.id; (rec.bets ||= []).push(g); return g;
}
const open = rec => (rec.bets || []).filter(g => !g.out && !g.next);
// v: id of the cause they were told, 'other' or 'unsure'.
function mark(rec, id, v, words) { const g = (rec.bets || []).find(x => x.id === id); if (!g) return null; const i = g.top.findIndex(x => x.id === v), k = v === 'unsure' ? 'open' : i === 0 ? 'right' : i > 0 ? 'near' : 'wrong'; g.out = { v, k, at: M.day(), words: String(words || '').slice(0, 300), s: { right: 'right. It was my first guess.', near: 'close. It was on my list, but not first.', wrong: 'wrong. It was not on my list.', open: 'they could not say for sure, so it doesn’t count.' }[k] }; return g; }
const tally = rec => { const l = (rec.bets || []).filter(g => g.out && g.out.k !== 'open'); return { n: l.length, right: l.filter(g => g.out.k === 'right').length, near: l.filter(g => g.out.k === 'near').length, wrong: l.filter(g => g.out.k === 'wrong').length }; };

// Every check for this spot that is all right to do now, for people who want to look further.
const every = (c, rec, opt = {}) => EX().filter(x => x.region === c.region && allowed(x, c, { ...rec, skipEx: [], hands: [] }, { partner: true, ...opt }));
window.THINK = { every, backed, rank, board, rests, nextCheck, record, moveText, bet, open, mark, tally, handsOn, results, gain, whyThis, FELT, card, HEAT, OTHER };
}
