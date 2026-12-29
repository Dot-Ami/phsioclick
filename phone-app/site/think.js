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
  const by = {}, yes = [], no = []; for (const x of results(c, rec)) { const k = card(x.ex), a = k?.answers.find(a => a.v === x.v), w0 = a?.fit?.[id]; if (!w0) continue; const sg = has && K.signIn(x), as = sg && has.has('hand.' + sg) ? cause(id)?.fit[K.ASIF[sg]] || 0 : 0, w = as * w0 > 0 ? Math.sign(w0) * Math.max(0, Math.abs(w0) - Math.abs(as)) : w0; if (!w) continue; const g = k.group || k.id; if (!by[g] || Math.abs(w) > Math.abs(by[g].w)) by[g] = { w, s: `${k.name.toLowerCase()}: ${a.t.toLowerCase()}` }; }
  let n = 0; for (const [g, { w, s }] of Object.entries(by)) { const twin = has && TWIN[g] ? Math.max(0, ...[...has].filter(k => TWIN[g].test(k)).map(k => (cause(id)?.fit[k] || 0) * Math.sign(w))) : 0; n += Math.sign(w) * Math.max(0, Math.abs(w) - twin); (w > 0 ? yes : no).push([s, Math.abs(w)]); } return { n, yes, no };
}
function rank(c, rec, opt = {}) {
  const has = opt.has || K.clues(c, rec), here = K.score(c, rec, has).map(x => ({ ...x, home: true })), ids = new Set(here.map(x => x.p.id)), out = here;
  for (const [id, area] of FELT[c.region] || []) { const p = cause(id); if (!p || ids.has(id)) continue; const near = (rec.complaints || []).some(o => o.id !== c.id && o.status !== 'gone' && o.region === area && (!o.side || !c.side || o.side === c.side || /both|middle/.test(o.side + c.side))), old = M.facts(rec).some(n => n.kind === 'injury' && n.area === area), nerve = ['necknerve', 'sciatica'].includes(id), sign = ['where.tingle', 'where.far', 'feel.tingling or numb'].filter(k => has.has(k)), ho = opt.noHands ? { n: 0, yes: [], no: [] } : handsOn(c, rec, id, has);
    let n = NEXTDOOR + (near ? 2 : 0) + (old ? 1 : 0) + (nerve && sign.length ? 3 : 0) + (id === 'necknerve' && has.has('worse.neck') ? 3 : 0) + (id === 'hipjoint' && has.has('step.yes') ? 2 : 0) + ho.n; const yes = [...(near ? [[`your ${K.REGIONS[area].toLowerCase()} is sore too`, 2]] : []), ...(nerve && sign.length ? [['it travels, tingles or feels numb', 3]] : []), ...ho.yes];
    out.push({ p, n, yes: yes.sort((x, y) => y[1] - x[1]).slice(0, 3).map(x => x[0]), no: ho.no.slice(0, 3).map(x => x[0]), home: false, area }); }
  const w = out.map(x => Math.exp(HEAT * x.n)), sum = w.reduce((a, b) => a + b, 0) + Math.exp(HEAT * OTHER); out.forEach((x, i) => { x.share = w[i] / sum; });
  out.sort((a, b) => b.share - a.share); out.other = Math.exp(HEAT * OTHER) / sum; return out;
}
// Has something been felt or moved that backs this cause? Answers alone put the right cause first in about half of the invented cases I was tested on, so "fits best" has to be earned by a check.
const backed = (c, rec, id) => handsOn(c, rec, id).n >= 2 || [...K.clues(c, rec)].some(k => k.startsWith('t.') && (cause(id)?.fit[k] || 0) >= 2);
// The words for it. Never a percentage: these shares are my own scale, not a measured chance.
// One set of words for how sure I am, on every screen: fits best, best guess so far, possible fit, less likely, unlikely.
const band = (x, i, l, ok) => i === 0 && x.share >= .55 && x.share >= 2 * (l[1]?.share || 0) ? ok ? 'fits best' : 'best guess so far' : x.share >= .2 ? 'possible fit' : x.share >= .07 ? 'less likely' : 'unlikely';
const board = (c, rec) => { const l = rank(c, rec), show = l.filter((x, i) => i === 0 && x.share > l.other * .6 || x.share >= .07 && (x.home || x.yes.length)).slice(0, 5); return { list: show.map(x => ({ ...x, how: band(x, l.indexOf(x), l, l.indexOf(x) === 0 && backed(c, rec, x.p.id)) })), other: l.other, lost: !show.length || l[0].share < l.other }; };

// ---------- questioning itself ----------
// Take away one answer at a time. If the best guess changes, it rests on that one answer, so that answer is worth a second look.
function rests(c, rec) {
  const has = K.clues(c, rec), top = rank(c, rec, { has })[0]; if (!top || top.share < .2) return null; let worst = null;
  for (const k of has) { if (/^(age|z|since|hand)\./.test(k)) continue; const less = new Set(has); less.delete(k); const l = rank(c, rec, { has: less }), now = l[0], own = l.find(x => x.p.id === top.p.id)?.share || 0, drop = top.share - own; if (now.p.id !== top.p.id && (!worst || drop > worst.drop)) worst = { k, say: K.SAY(c)(k), to: now.p, drop }; }
  return worst;
}
// How likely each answer to a check is, if a cause were the true one.
const odds = (x, id) => { const w = x.answers.map(a => Math.exp(HEAT * (a.fit?.[id] || 0)) * (/unsure|cant|skip|dunno/.test(a.v) || /not sure|can.t tell/i.test(a.t) ? .3 : 1)), s = w.reduce((a, b) => a + b, 0); return w.map(v => v / s); };
const H = p => -p.reduce((s, v) => s + (v > 0 ? v * Math.log(v) : 0), 0);
function gain(x, L) { // expected drop in doubt, in nats
  const now = L.map(l => l.share), P = L.map(l => odds(x, l.p?.id)); let after = 0; x.answers.forEach((_, j) => { const pa = now.reduce((s, q, i) => s + q * P[i][j], 0); if (pa <= 0) return; after += pa * H(now.map((q, i) => q * P[i][j] / pa)); }); return H(now) - after;
}
// ---------- when a check is not for today ----------
const W = () => window.WHY, ids = (...l) => x => l.includes(x.id), acts = x => /^(press|strong|move)_/.test(x.id), presses = x => /^press_/.test(x.id);
const STANDS = ids('move_one_leg_step', 'move_slow_squat_point', 'move_sit_back_squat', 'move_foot_reach', 'move_back_walk_then_sit', 'move_back_then_shin', 'move_back_then_hip', 'strong_heel_toe_walk'), ONELEG = ids('move_one_leg_step', 'move_foot_reach', 'strong_heel_toe_walk');
const SPINE = ids('move_back_pressups', 'move_back_knee_hugs', 'move_back_which_way', 'move_back_walk_then_sit', 'move_back_then_hip', 'move_back_then_shin', 'move_sit_turn', 'move_lie_flat', 'move_arms_held', 'move_neck_look_up_lean', 'move_slump_thigh', 'move_leg_raise_alone', 'press_belly_tense', 'move_partner_turnout');
const HIPTURN = ids('move_hip_turn_partner', 'move_figure_four', 'move_hug_and_straighten', 'move_back_knee_hugs', 'move_hip_or_knee', 'move_hip_turn_for_knee', 'strong_knee_squeeze', 'move_sit_back_squat', 'move_leg_off_bed'), ARMOUT = ids('move_partner_turnout', 'move_hand_up_back', 'move_hand_on_head', 'move_hand_on_head_arm', 'move_arm_nerve_reach'), LEG = ['hip', 'thigh', 'knee', 'shin', 'back'];
const HAD = { weak0: /\b(osteopor\w*|osteopeni\w*|(?:weak|brittle|thin|soft|fragile) bones?|low bone density|steroids?(?! (?:injection|shot|jab|cream|inhaler|spray))|prednis\w*|(?:spine|spinal|vertebra\w*|compression|back) (?:fractures?|breaks?)|(?:broke|broken|fractured|cracked) (?:my |a |the |two |some )?(?:back|spine|vertebra\w*))\b/i, op: /\b(surger\w*|surgical|operat\w*|replac\w*|arthroscop\w*|fusion|fused|(?:metal )?plates?|pinned|screws?|implants?|keyhole|resurfac\w*|reconstruct\w*|repair\w*|new (?:hip|knee|shoulder)|c-?section|caesarean)\b/i, joint: /\b(replac\w*|resurfac\w*|new (?:hip|knee|shoulder)|artificial (?:hip|knee|shoulder)|prosthe\w*)\b/i, out: /\b(dislocat\w*|sublux\w*|pop(?:s|ped|ping)? out|came out|comes out|slips? out)\b/i, baby: /\b(pregnant|pregnancy|expecting a baby)\b/i, loose: /\b(ehlers\S*|h?eds|hyper-?mobil\w*|double.?jointed|loose joints|joints? (?:\w+ )?(?:pops?|comes?|slips?|slides?|falls?) (?:\w+ )?out)\b/i, neck: /\b(rheumatoid|ankylos\w*|spondyloarth\w*|down.?s syndrome|ehlers\S*|h?eds|hyper-?mobil\w*)\b/i, grim: /\b(cancer|tumou?rs?|myeloma|metasta\w*|chemo\w*)\b/i, tips: /\b(balance (?:problems?|trouble|disorder)|poor balance|bad balance|unsteady|vertigo|dizzy|dizziness|fall (?:a lot|often)|falls(?! asleep))\b/i, hurt: /\b(broke\w*|fractur\w*|crack\w*|tore|torn|sprain\w*|strain\w*|pulled|twist\w*|roll(?:ed)?|fell|fall|crash\w*|accident|dislocat\w*|ruptur\w*|snapp\w*|bruis\w*)\b/i };
const RK = window.HONEST.RISKS, join = (...l) => new RegExp(l.map(r => r.source).join('|'), 'i'); Object.assign(HAD, { weak: join(RK.bones, RK.steroid), op: join(HAD.op, RK.op), baby: join(RK.baby), hurt: join(HAD.hurt, RK.hurt) });
const NUMS = { a: 1, an: 1, one: 1, two: 2, couple: 2, three: 3, few: 3, four: 4, several: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12 }, MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
// How many days ago it happened, as far as the words say. Where the words leave room, the most recent day counts. null: no idea.
function agoOf(n) {
  const s = `${n.text} ${n.words || ''}`.toLowerCase(), said = Math.max(0, M.ago(n.at)), at = new Date(String(n.at || M.day()).slice(0, 10) + 'T00:00'), since = d => Math.max(0, Math.round((new Date(M.day() + 'T00:00') - d) / 864e5));
  const m = s.match(/\b(\d+(?:\.\d+)?|an?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|(?:a )?few|(?:a )?couple(?: of)?|several)[ -](day|week|wk|month|year|yr)s?\b[ -]?(?=ago|back|old|post|since|after|out|$|,|\.)/); if (m) { const w = m[1].replace(/^a (?=few|couple)/, '').replace(/ of$/, ''); return said + Math.round((NUMS[w] ?? +w) * { day: 1, week: 7, wk: 7, month: 30, year: 365, yr: 365 }[m[2]]); }
  if (/\b(today|yesterday|this (morning|week|month)|last (night|week)|just (had|got)|recent\w*|(start|beginning|middle) of (the|this) month|the other (day|week)|at the weekend|(on |last )?(mon|tues|wednes|thurs|fri|satur|sun)day)\b/.test(s)) return said; if (/\blast month\b/.test(s)) return said + 30;
  const ys = [...s.matchAll(/\b((?:19|20)\d\d)\b/g)].map(x => +x[1]), y = ys.length ? Math.max(...ys) : /\blast year\b/.test(s) ? at.getFullYear() - 1 : null, mo = MONTHS.findIndex(x => new RegExp(`\\b${x}[a-z]*\\b`).test(s.replace(/\bmay (?=be|have|not)/g, '')));
  if (y) return since(new Date(y, mo < 0 ? 12 : mo + 1, 0)); if (mo >= 0) return since(new Date(at.getFullYear() - (mo > at.getMonth() ? 1 : 0), mo + 1, 0));
  if (/\b(years ago|long ago|as a (kid|child|teen\w*)|childhood|in school|in college|decades?|when i was \w+)\b/.test(s)) return 9999; return null;
}
const AREA = r => new RegExp(`\\b(${{ shoulder: 'shoulders?|rotator|collar ?bone|labrum', neck: 'neck|cervical', upback: 'upper back|spine|spinal|ribs?', chest: 'chest|ribs?|breast|heart', arm: 'arms?|elbows?|wrists?|hands?|fingers?|thumbs?|carpal', belly: 'belly|stomach|hernia|appendi\\w*|gall ?bladder|c-?section|caesarean|abdom\\w*|bowel', back: 'back|spine|spinal|lumbar|dis[ck]s?', hip: 'hips?|groin|pelvi\\w*', thigh: 'thighs?|hamstrings?|quads?|femur', knee: 'knees?|acl|mcl|pcl|menisc\\w*|kneecap', shin: 'shins?|ankles?|foot|feet|heels?|achilles|calf|calves|toes?|tibia' }[r] || 'none'})\\b`, 'i');
// What they told me about themselves, read for the words above. KEYS: the same thing under the name it has in the record.
const KEYS = { grim: ['cancer'], weak: ['bones', 'steroid'], op: ['op'], baby: ['baby'], hurt: ['hurt'] }, text = n => `${n.text} ${n.words || ''}`;
function toldOf(rec) { const risk = window.HONEST?.risk || ((re, s) => re.test(s) ? 'yes' : ''), F = M.riskFacts(rec); return k => F.filter(n => KEYS[k]?.includes(n.own) || risk(HAD[k], n.text) || n.words && risk(HAD[k], n.words)); }
const NECKEND = 'Your joints may be looser or stiffer than usual, so I leave out bending the neck back and turning the head as far as it goes.', WEAKSAY = 'You told me about weak bones, steroids or a break in your spine.', LOOSESAY = 'Your joints are very loose, so I leave out taking the shoulder to its very end.', OUTSAY = 'Your shoulder has popped out before.', popped = had => had('out').some(n => n.area === 'shoulder' || /shoulder/i.test(text(n)));
// A home test that some bodies should never do, wherever it is opened from: an issue, a goal or the photo check. Gives back a function: the reason, or null.
const SHOULDEREND = ['m.shout', 'm.shout90', 'm.shin', 'm.chestopen'];
function endsOf(rec) {
  const had = toldOf(rec); let got = null; const all = () => got ||= { neck: had('neck').length ? NECKEND : had('weak').length ? WEAKSAY + ' So I leave out turning the head as far as it goes.' : had('grim').length ? 'You told me about cancer, so I leave out turning the head as far as it goes.' : null, arm: popped(had) ? OUTSAY : had('loose').length ? LOOSESAY : null, bend: had('baby').length ? 'In pregnancy I leave out bending all the way forward. It can make you dizzy, and your balance is different now.' : null };
  return id => id === 'm.neckturn' ? all().neck : SHOULDEREND.includes(id) ? all().arm : id === 'm.lumbar' ? all().bend : null;
}
// Every reason that keeps some checks away from this person today. The careful side wins: a "maybe" counts too.
function barsOf(c, rec) {
  const w = W(), L = [], put = (say, no) => L.push({ say, no }), all = () => true;
  if (rec.hold) put('You were told to wait with exercise.', all); else if (w?.limitsOpen?.(rec)) put('First I need to know which limits you were given.', all); else if (w?.noTest?.(c, rec)) put(w.noTest(c, rec), all); if (L.length) return L;
  const pain = M.lastGiven?.(rec, c)?.n ?? c.scores?.at(-1)?.pain ?? 0, had = toldOf(rec), here = n => n.area === c.region || AREA(c.region).test(text(n)), placed = n => n.area || Object.keys(window.KNOW.REGIONS).some(r => AREA(r).test(text(n)));
  if (pain >= 7) put(`Your pain is ${pain} out of 10 now.`, acts);
  if (c.a?.onset === 'sudden' && c.a?.since === 'new' && M.ago(c.sinceAt || c.at) < 14) put('It only just happened. Give it the first two weeks.', acts);
  if (had('hurt').some(n => here(n) && (agoOf(n) ?? (n.own ? M.ago(n.at) : null)) != null && (agoOf(n) ?? M.ago(n.at)) < 14)) put('You hurt it less than two weeks ago.', acts);
  if (rec.limits && (rec.limits.text || w?.limitsOf?.(rec).length)) put('You were given limits, and a check could break them.', acts);
  if (['limit', 'now'].includes(rec.health)) put('A doctor limits your exercise.', x => /^strong_/.test(x.id) || STANDS(x) || ids('move_back_pressups')(x));
  if (LEG.includes(c.region) && w?.boneWait?.(rec, c)) put('Another spot waits until someone has checked the bone, so no standing or one-leg checks.', STANDS);
  if (w?.lockOpen?.(c, rec)) put('Your knee catches or locks. Have that looked at first.', x => STANDS(x) || ids('move_hip_or_knee', 'strong_front_thigh')(x));
  if (rec.nopress === 'yes') put('You told me something makes hard pressing risky for you.', presses);
  if (had('weak').length) put(WEAKSAY, x => presses(x) || SPINE(x));
  const ops = had('op').filter(n => here(n) || !placed(n) && agoOf(n) != null), HE = window.HEALTH, late = ops.filter(n => HE ? HE.opCounts(rec, n) : (agoOf(n) ?? 0) <= 92); if (late.length) put((HE ? HE.days(rec, late[0]) : agoOf(late[0])) == null ? 'You told me about an operation there, without a date. If it was more than 3 months ago, add the year under About you.' : 'You had an operation less than 3 months ago.', acts);
  else if (ops.some(n => HE?.opLate(rec, n))) put('You had an operation there in the last year. Hard checks wait until your surgeon or physiotherapist has cleared you.', x => /^strong_/.test(x.id));
  const joint = had('joint'), near = { hip: ['hip', 'thigh', 'back', 'knee'], knee: ['knee'], shoulder: ['shoulder', 'neck', 'arm'] }; for (const [r, l] of Object.entries(near)) if (l.includes(c.region) && joint.some(n => n.area === r || AREA(r).test(text(n)))) put(`You have a new ${r}, and this could push it too far.`, r === 'shoulder' ? ARMOUT : r === 'knee' ? ids('move_hip_or_knee', 'look_knee_flat') : HIPTURN);
  if (['shoulder', 'neck', 'arm'].includes(c.region)) { if (popped(had)) put(OUTSAY, ARMOUT); else if (had('loose').length) put(LOOSESAY, ARMOUT); }
  if (had('baby').length) put('You are pregnant.', ids('move_back_pressups', 'move_lie_flat', 'press_belly_tense', 'press_back_beside_spine', 'move_back_knee_hugs'));
  if (had('neck').length) put(NECKEND, ids('move_neck_look_up_lean'));
  if (had('grim').length) put('You told me about cancer. A sore spine then needs a person to look at it.', ids('press_upback', 'press_back_beside_spine', 'move_sit_turn', 'move_back_pressups', 'move_neck_look_up_lean', ...(['neck', 'upback', 'back'].includes(c.region) ? ['move_x', 'strong_x'] : []))); // move_x, strong_x: any home test and any view of the photo check (goals.js)
  if (had('tips').length) put('You told me about your balance.', ONELEG);
  return L;
}
// A check has to be about the part that hurts: the front of the thigh is not the back, the upper arm is not the elbow, the groin is not the side of the hip.
const PLACES = { thigh: [/^quad/, /^hamstring|^gluteal/, /^adductors/], arm: [/^(biceps|triceps)/, /^forearm/, /^hands/], shin: [/^tibialis/, /^calves/, /^(ankles|foottop|football)/, /^feet/] }, ALSOAT = { 'where.sole': 'feet', 'where.heelback': 'ankles', 'where.shin': 'tibialis', 'where.top': 'foottop', 'where.ball': 'football', 'where.sitbone': 'hamstring' };
function atSpot(x, c) {
  const has = K.clues(c, { tests: [], hands: [] }), z = [...has].flatMap(k => k.startsWith('z.') ? [k.slice(2)] : ALSOAT[k] ? [ALSOAT[k]] : []); if (!z.length) return true;
  if (c.region === 'hip') return !(z.every(v => v === 'adductors') && (x.zones || []).every(v => v === 'gluteal-medius')); const P = PLACES[c.region]; if (!P) return true; return P.some(re => z.some(v => re.test(v)) && (x.zones || []).some(v => re.test(v)));
}
const open1 = (x, c, rec, { partner }) => x.region === c.region && atSpot(x, c) && (partner || x.who !== 'partner') && !(rec.hands || []).some(r => r.ex === x.id && r.cid === c.id && M.ago(r.at) <= 14) && !(rec.skipEx || []).includes(x.id);
const allowed = (x, c, rec, opt) => open1(x, c, rec, opt) && !(opt.bars || barsOf(c, rec)).some(b => b.no(x));
// Why some checks for this spot are missing today, in plain words.
const kept = (c, rec, opt = { partner: true }) => { const l = EX().filter(x => open1(x, c, { ...rec, hands: [], skipEx: [] }, opt)); return barsOf(c, rec).filter(b => l.some(b.no)).map(b => b.say); };
// Checks that look for a danger sign, not a cause. They come first when the story calls for them.
const nerveSign = c => (c.feel || []).some(f => /tingl|numb/i.test(f)) || [].concat(c.a?.where || []).some(v => ['tingle', 'far'].includes(v)), on = (c, re) => (c.zones || []).some(z => re.test(z));
const FIRST = { look_chest_warning: () => 1, press_chest_wall: () => 1, press_belly_tense: () => 1, look_calf_size: c => on(c, /^calves/), look_biceps_shape: c => on(c, /^biceps/) && c.a?.onset === 'sudden', look_fist_ten: nerveSign, strong_heel_toe_walk: nerveSign, strong_big_toe: nerveSign };
const ORDER = Object.keys(FIRST), guard = (c, rec, opt) => ORDER.map(id => card(id)).find(x => x && x.region === c.region && FIRST[x.id](c) && allowed(x, c, rec, opt));
// The check worth doing next, and why this one.
function nextCheck(c, rec, opt = {}) {
  opt = { ...opt, bars: barsOf(c, rec) };
  const safe = guard(c, rec, opt); if (safe) return { x: safe, g: 1, safe: true, why: 'This one looks for a sign that someone should see you soon. It comes before anything about the cause.', left: 2 };
  const l = rank(c, rec).filter(x => x.share >= .02), L = [...l, { p: null, share: l.other ?? Math.max(.02, 1 - l.reduce((s, x) => s + x.share, 0)) }], sum = L.reduce((s, x) => s + x.share, 0); L.forEach(x => { x.share /= sum; });
  const all = EX().filter(x => allowed(x, c, rec, opt)).map(x => ({ x, g: gain(x, L) + (x.red ? .004 : 0) })).sort((a, b) => b.g - a.g), best = all[0]; if (!best || best.g < .008) { // nothing would change the order, but a best guess has to be earned by a check
    const id = l[0]?.p.id, t = l[0]?.share >= .3 && !backed(c, rec, id) && all.map(a => ({ ...a, f: Math.max(...a.x.answers.map(v => v.fit?.[id] || 0)) })).filter(a => a.f >= 1).sort((a, b) => b.f - a.f || b.g - a.g)[0]; return t ? { x: t.x, g: t.g, why: `It tests my best guess, ${low(l[0].p.n)}. I say what your answer means after you give it.`, left: 1 } : null; }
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
  const now = board(c, rec); return { r, a, ...shiftOf(before, rank(c, rec)), lost: now.lost, how: now.list[0]?.how };
}
function shiftOf(a, b) {
  const s = (l, id) => l.find(x => x.p.id === id)?.share || 0, d = b.map(x => ({ p: x.p, d: x.share - s(a, x.p.id) })).sort((x, y) => Math.abs(y.d) - Math.abs(x.d)), big = d.filter(x => Math.abs(x.d) >= .04).slice(0, 2);
  return { flipped: a[0] && b[0] && a[0].p.id !== b[0].p.id ? b[0].p : null, moves: big.map(x => ({ n: x.p.n, up: x.d > 0, much: Math.abs(x.d) >= .15 })) };
}
const moveText = m => m.flipped && m.lost ? `This moves ${low(m.flipped.n)} up, but I still can’t tell. Nothing I know fits well yet.` : m.flipped && !/best/.test(m.how || 'best') ? `Now ${low(m.flipped.n)} comes first, but it is only a possible fit.` : m.flipped ? `That changes my best guess. Now it is ${low(m.flipped.n)}.` : m.moves.length ? m.moves.map(x => `${x.much ? 'Much ' : 'A bit '}${x.up ? 'more' : 'less'} likely now: ${low(x.n)}.`).join(' ') : 'That fits, but it doesn’t change the picture.';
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
const every = (c, rec, opt = {}) => (opt = { ...opt, bars: barsOf(c, rec) }, EX()).filter(x => x.region === c.region && allowed(x, c, { ...rec, skipEx: [], hands: [] }, { partner: true, ...opt }));
window.THINK = { kept, barsOf, endsOf, agoOf, every, backed, rank, board, rests, nextCheck, record, moveText, bet, open, mark, tally, handsOn, results, gain, whyThis, FELT, card, HEAT, OTHER };
}
