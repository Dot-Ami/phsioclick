// The improving side: where somebody stands on a goal, what holds them back most, and a plan that leaves their sore parts alone.
// Pure: it knows goals, abilities (caps), exercises and issues, and nothing about screens. Runs in the browser (window.GOALPLAN) and in node.
(root => {
const band = age => age == null ? '18-39' : age < 40 ? '18-39' : age < 60 ? '40-59' : '60+', FLOOR = 1; // not measured yet: we assume daily life is fine
// Which parts of the body an issue makes careful, and which things in an exercise answer to what hurts.
const PART = { shoulder: ['shoulder'], neck: ['neck'], upback: ['upback'], back: ['back'], hip: ['hip', 'groin'], thigh: ['hamstring'], knee: ['knee'], shin: ['calf', 'ankle', 'foot'], arm: ['elbow', 'wrist'], chest: ['chest'], belly: ['belly'] };
const HURTS = { overhead: ['overhead', 'hang'], press: ['push', 'hands_floor'], across: [], behind: ['arms_behind'], all: ['overhead', 'push', 'pull', 'hang', 'arm_out', 'hands_floor'], neck: ['load_neck'], up: ['overhead', 'load_neck'], lift: ['load_back', 'grip'], bend: ['bend_back', 'load_back', 'long_ham'], arch: ['arch_back', 'overhead'], sit: ['sit', 'deep_hip'], walk: ['impact'], stairs: ['deep_knee', 'one_leg'], squat: ['deep_knee', 'deep_hip'], sprint: ['impact', 'bounce', 'long_ham'], hinge: ['long_ham', 'load_back'], jump: ['impact', 'bounce'], run: ['impact', 'bounce'], twist: ['twist_back'], straight: [], first: [], uneven: ['balance', 'one_leg'], stand: ['stand'], grip: ['grip', 'hang', 'pull'], type: ['grip', 'hands_floor'], lying: [], desk: [], socks: ['deep_hip'], situp: ['bend_back'], cough: ['hold_breath'], breath: [] };
// Goals that say something about the person: a pregnancy, a heart, an operation, or a part that is on its way back. The safety rules (goalRules in why.js) read it, so whoever picks such a goal does not have to tell it twice.
// op: the part that was operated on. rest: the part that is healing. free: the part of the path from which that no longer holds back other plans (else the last one). ex: what a part of the path really allows, where the list in goaldata.js names more than its own words do.
const CARE = {
  g_pregnancy_fit: { baby: 1 }, g_back_heart: { heart: 1 }, g_back_cancer: { cancer: 1 }, g_back_long_illness: { rest: 'all' },
  g_back_cuff_op: { op: 'shoulder', ex: { 0: ['wrist_hold', 'walk'] }, say: { 0: 'Helped arm lifts and blade moves come in when your surgeon allows them. Let your physiotherapist show you how.' } }, g_back_hip_new: { op: 'hip' }, g_back_knee_new: { op: 'knee' }, g_back_belly_op: { op: 'belly' }, g_back_birth: { op: 'belly' }, g_back_acl: { op: 'knee', free: 2 },
  g_back_birth_run: { rest: 'belly' }, g_back_ankle: { rest: 'shin' }, g_back_achilles: { rest: 'shin' }, g_back_stressbone: { rest: 'shin' }, g_back_kneecap_tendon: { rest: 'knee' }, g_back_hamstring: { rest: 'thigh' }, g_back_backpain: { rest: 'back' }, g_back_wrist: { rest: 'arm' },
};
// How often, as this part of the path says it, and how long its walks are. per: sessions a day. easy: every exercise of the plan is a light one, so daily is fine also where the path is about a healthy body.
function rhythm(goal, i = 0, soft, easy) {
  const a = String(goal.path?.[i]?.aim || '').toLowerCase(), back = CARE[goal.id] && !CARE[goal.id].baby, out = (every, days, per = 1) => ({ every, days, per, ...(walk ? { walk } : {}) }), m = a.match(/\b(\d+)(?: to (\d+))? minutes(?: of (?:brisk |easy )?walk|, several)/), walk = !back ? null : m ? [+m[1], +(m[2] || m[1])] : /\bshort walks\b/.test(a) ? [5, 10] : null;
  if ((back || easy) && !/reading|strength days?|\bplus\b/.test(a)) {
    const n = +(a.match(/\b(\d+)(?: to \d+)? times a day/)?.[1] || (/(?<!or )\btwice a day/.test(a) ? 2 : 0)); if (n > 1) return out(1, `${n === 2 ? 'Twice' : n + ' times'} a day, every day`, n); if (/\bseveral times a day\b/.test(a)) return out(1, 'Several times a day, every day', 3);
    if (back && /\beach hour\b/.test(a)) return out(1, 'Every day, with a short walk each hour'); if (back && /\bmany short walks\b/.test(a)) return out(1, 'Every day, with many short walks'); if (/\bdaily\b|\bevery day\b|\btwice a day\b/.test(a) || back && (/\bshort walks\b/.test(a) || !i && /\bdaily at first\b/.test(goal.dose))) return out(1, 'Every day'); if (/\bevery (?:second|other) day\b/.test(a)) return out(2, 'Every other day'); }
  return soft ? out(1, 'Every day') : out(2, 'Every other day');
}
// In which order the needs of a goal stand: measured and short of it, widest first. Then what was never measured, by how much the goal leans on it. Then what is enough.
const sort1 = x => !x.known ? 1 : x.gap > 0 ? 0 : 2;
// What a home test needs that not everybody has. A word of the equipment list, or a thing of its own (GEAR in goals.js). hard: without it the test can't be done, so it is passed over. Else it is offered, and they can say they don't have it.
const TESTKIT = { 's.grip': ['gripmeter', 1], 'c.muscle': ['fatscale', 1], 's.pull': ['bar', 1], 's.hiprot': ['band', 1], 's.ankleside': ['band', 1], 't.patellar': ['step'], 'k.land': ['step'], 's.elbflex': ['small'], 's.cuffout': ['small'], 's.cuffin': ['small'], 's.wrist': ['small'], 't.elbowtendon': ['small'], 't.cufftendon': ['small'], 's.shabd': ['small'], 'k.overhead': ['small'], 's.press': ['heavy'], 's.row': ['heavy'], 'e.carry': ['heavy'], 't.spine': ['heavy'], 't.hamtendon': ['heavy'], 'k.hinge': ['heavy'], 'p.throw': ['ball3'], 'p.agility': ['cones'], 'c.fat': ['tape'], 's.trunkext': ['helper'], 'e.trunk': ['helper'], 'm.bigtoe': ['helper'], 'm.overhead': ['helper'], 'm.shin': ['helper'] };
// A pull-up bar measures pulling strength too. 5 pull-ups in a row count as 100% of the body weight and the finish of the goals is 86 for one and 114 for ten: that is the formula of Epley (1985), so the numbers between come from it. None yet is 0.
const PULLS = n => n < 1 ? 0 : n < 2 ? 86 : Math.round(100 * (1 + n / 30) / (1 + 5 / 30)), pullsOf = v => v < 86 ? null : v < 90 ? 1 : Math.round(30 * (v / 100 * (1 + 5 / 30) - 1));
function make(D) {
  const LIST = D.goals.map(g => CARE[g.id]?.ex ? { ...g, path: g.path.map((p, i) => ({ ...p, ex: CARE[g.id].ex[i] || p.ex, ...(CARE[g.id].say?.[i] ? { say: CARE[g.id].say[i] } : {}) })) } : g);
  for (const g of LIST) if (CARE[g.id]) CARE[g.id].free ??= CARE[g.id].baby ? 0 : (g.path || []).length - 1;
  const CAPS = D.caps, GOALS = Object.fromEntries(LIST.map(g => [g.id, g])), MV = D.moves;
  // On the way back only the last part of the path may be filled up with other exercises. Before that it is what the part names. Somebody without the equipment for it gets the easier step of those, or what an earlier part named.
  const named = (goal, i = 0) => !!CARE[goal.id] && !CARE[goal.id].baby && i < goal.path.length - 1;
  // A result as a level from 0 to 4, with the part of the way to the next one: 1.5 is halfway from 1 to 2.
  function level(cap, v, who = {}) {
    const c = CAPS[cap], n = c?.norm?.[who.sex === 'f' ? 'f' : 'm']?.[band(who.age)]; if (!n || v == null || !Number.isFinite(+v)) return null; const up = !c.low, x = up ? +v : -v, t = up ? n : n.map(q => -q); let i = 0; while (i < 4 && x >= t[i + 1]) i++; if (i >= 4) return 4; const w = t[i + 1] - t[i]; return i + (w > 0 ? Math.max(0, Math.min(.99, (x - t[i]) / w)) : 0);
  }
  // The result somebody needs for a level (to say "you need 19 heel raises").
  const target = (cap, l, who = {}) => CAPS[cap]?.norm?.[who.sex === 'f' ? 'f' : 'm']?.[band(who.age)]?.[Math.round(l)] ?? null;
  // Where a home test measures the finish of a goal, the number that is needed is that finish (goal.line in goaldata.js), not a level from the tables. first: the first result, for a goal that is about getting better than before.
  // to: the number. is: reaching it is the finish itself. without is: the number that fits the finish, so they can try the real thing. under: it has to be lower than that.
  function finish(goal, cap, need, who = {}, first) {
    const f = goal.line?.[cap], c = CAPS[cap], sx = who.sex === 'f' ? 'f' : 'm'; if (!f || !c) return null; const is = f.is === 1 || f.is === sx, own = f[sx] ?? f.v ?? null, zero = c.norm?.[sx]?.[band(who.age)]?.[0] ?? 0;
    if (f.up) { if (first == null) return { to: null, is, from: null }; const l = f.up === 'level' ? level(cap, first, who) : null, k = c.low ? -1 : 1; return { is, from: first, to: l != null && l < 4 ? target(cap, Math.floor(l) + 1, who) : Math.round(first * (1 + k * (l != null ? 10 : f.up) / 100) * 100) / 100 || target(cap, 1, who) }; }
    return { is, own: own != null, under: !!f.under, from: zero, to: own ?? target(cap, need, who) };
  }
  // Is a number at the finish, and what part of the way is it from nothing (or from the first result)? 1 is there.
  const past = (cap, v, q) => q.under ? v < q.to : CAPS[cap].low ? v <= q.to : v >= q.to, way = (cap, v, q) => { const k = q.to === q.from ? 0 : (v - q.from) / (q.to - q.from); return past(cap, v, q) ? Math.max(1, k) : Math.max(0, Math.min(.99, k)); };
  // Where the person stands on each thing this goal needs. base: { cap: { v, at } }. o: first(cap) gives their first result, skip(cap) leaves one out.
  // part: how far they are on this one thing. ready: how far on the whole, or null while the test that decides it is open: a good result in small things never makes up for a zero in the main one.
  function stand(goal, base = {}, who = {}, o = {}) {
    const l = goal.needs.filter(([cap]) => !o.skip?.(cap)).map(([cap, need, w]) => {
      const v = base[cap]?.v ?? null, have = level(cap, v, who), known = have != null, q = finish(goal, cap, need, who, o.first?.(cap) ?? v), line = !!q && q.to != null, part = !known ? null : line ? way(cap, +v, q) : Math.min(1, have / need), gap = known && line ? need * (1 - Math.min(1, part)) : Math.max(0, need - (have ?? FLOOR));
      return { cap, need, w, have, v, at: base[cap]?.at || null, known, gap, pull: w * gap, to: line ? q.to : target(cap, need, who), part, line, is: !!q?.is, under: !!q?.under, hit: known && line && past(cap, +v, q) }; });
    const sum = l.reduce((s, x) => s + x.pull, 0) || 1; for (const x of l) x.share = x.pull / sum;
    const is = l.filter(x => x.is), n = Math.min(goal.line?.n || is.length, is.length), top = Math.max(0, ...l.map(x => x.w)), main = is.length ? is : l.filter(x => x.w === top), got = main.filter(x => x.known), all = l.filter(x => x.known), mean = q => q.reduce((s, x) => s + Math.min(1, x.part), 0) / (q.length || 1), W = all.reduce((s, x) => s + x.w, 0) || 1;
    const enough = is.length ? got.length >= n : got.length === main.length && main.length > 0, best = is.length ? [...got].sort((a, b) => b.part - a.part).slice(0, n) : got, there = is.length > 0 && is.filter(x => x.hit).length >= n;
    return { needs: l.sort((a, b) => sort1(a) - sort1(b) || (a.known && b.known ? b.gap - a.gap : 0) || b.pull - a.pull || b.w - a.w), known: all.length, main: main.map(x => x.cap), there, ripe: !is.length && enough && main.every(x => x.hit),
      ready: !enough ? null : is.length ? mean(best) : Math.min(mean(best), all.reduce((s, x) => s + x.w * Math.min(1, x.part), 0) / W) };
  }
  // The home test that would tell most next: the finish itself first, then what is heavy in the goal, not measured, or measured long ago. ok: may this one be done today? can: do they have what it needs?
  const test = (st, days = () => 0, ok = () => true, can = c => CAPS[c]?.test?.home !== false) => st.needs.filter(x => can(x.cap) && CAPS[x.cap]?.test && (!x.known || days(x.at) > 42) && ok(x.cap)).sort((a, b) => b.is - a.is || b.w * b.need - a.w * a.need)[0] || null;
  // May this exercise be done next to the open issues? Gives back null, or who says no and why.
  // issue: { id, region, off (warning, pause or unanswered safety question), pain 0 to 10, worse: [answers], name }
  function clash(id, issues) {
    const m = MV[id]; if (!m) return { why: 'unknown' }; for (const q of issues || []) { const load = Math.max(0, ...(PART[q.region] || []).map(p => m.loads?.[p] || 0), q.region === 'thigh' ? (m.loads?.knee || 0) - 1 : 0), hit = (q.worse || []).flatMap(w => HURTS[w] || []).filter(t => (m.tags || []).includes(t)); if (!load && !hit.length) continue;
      if (q.off) { if (load) return { by: q.id, k: 'off' }; continue; } if (load >= 3) return { by: q.id, k: 'heavy' }; if (hit.length && (load >= 1)) return { by: q.id, k: 'hurts', on: hit[0] }; if (load >= 2 && (q.pain ?? 3) >= 5) return { by: q.id, k: 'sore' }; } return null;
  }
  const HOME = ['chair', 'wall', 'towel', 'mat', 'stick'], has = (m, kit) => (m.kit || []).every(k => kit.has(k) || HOME.includes(k)); // what every home has
  const fits = (m, have, kit) => (m.level || 1) <= (have < 1.2 ? 1 : have < 2.3 ? 2 : 3) && !(m.top && have >= 2.2) && has(m, kit);
  // What one part of the path is really about. ids: the exercises that ARE its aim. all: its whole list is. out: the app has no exercise for it, so they do it themselves (the swim, the handstand, the same rising time).
  // The fields are in goaldata.js, written by hand for every part: main, do, like, amt, way, ez, per, wk, iv, long, taper.
  const job = (goal, i = 0) => { const p = goal?.path?.[i] || {}, all = p.main === 'all', ids = all ? (p.ex || []).filter(id => MV[id]?.caps && MV[id].kind !== 'press') : (p.main || []).filter(id => MV[id]); return { ...p, ids, all, out: !ids.length }; };
  // Jumps, hops and runs: more for joints and tendons than anything done with a foot on the floor.
  const jumps = id => MV[id]?.kind === 'power' || (MV[id]?.tags || []).some(t => t === 'impact' || t === 'bounce'), upTo = (goal, i = 0) => new Set((goal?.path || []).slice(0, i + 1).flatMap(p => p.ex || []));
  // An exercise done well at the top of its range counts like a result (can: { id: day }). It opens one level more and never two, and a home test that is newer wins.
  const shown = (cap, can, since) => Math.max(0, ...Object.entries(can || {}).filter(([id, at]) => (MV[id]?.caps?.[cap] || 0) >= .5 && !(since && at < since)).map(([id]) => (MV[id].level || 1) < 2 ? 1.2 : 1.8));
  // The one rule for how hard an exercise may be, for a first choice and for a step up. have: the level on what it trains, 1 while nothing is measured. named: this part of the path asks for it. ez: it asks for an easier way of doing it.
  // From 60 on a jump, and anything of the hardest level, needs a result first. We know nothing about them yet, so the careful side wins.
  const allowed = (id, have, o = {}) => { const l = Math.max(1, (MV[id].level || 1) - (o.ez ? 1 : 0)); if (o.named ? l > (have < 1.2 ? 2 : 3) : l > (have < 1.2 ? 1 : have < 2.3 ? 2 : 3)) return false; return !(o.old && !o.runs && (l > 2 && have < 2.3 || jumps(id) && have < 1.2)); };
  // A step up from one exercise, or null. It passes the same rule as a first choice, goes one level up at most, and prefers what the path has named by now. What this part is about, and the exercise that is the finish itself, are never replaced: they grow.
  // What the path never names comes in only when it is the same kind of thing: a walk does not become a run, a stretch does not become a lift. A missing step in the middle means no step.
  function onward(id, opt) {
    const g = opt.goal, m = MV[id], i = opt.step || 0, so = upTo(g, i), J = job(g, i), old = band(opt.who?.age) === '60+', kit = new Set(opt.kit || []), st = opt.stand || stand(g, opt.base, opt.who), lift = k => ['strength', 'core'].includes(k) ? 'lift' : ['mobility', 'nerve'].includes(k) ? 'loosen' : k; if (J.ids.includes(id) || g.own?.[0] === id) return null;
    const theme = (J.like || []).includes(id) || (g.path || []).some(p => Array.isArray(p.main) && p.main.includes(id)); // what any part is about, or what trains the same as a thing they do themselves, only gives way to a step the path names
    const best = to => { let b = null, v = 0; for (const c in MV[to].caps || {}) { const n = st.needs.find(x => x.cap === c), q = n ? n.w * MV[to].caps[c] : 0; if (q > v) { v = q; b = n; } } return b; };
    const ok = to => { if (!MV[to]?.caps || opt.on?.has(to) || (MV[to].level || 1) > (m.level || 1) + 1 || !has(MV[to], kit) || (opt.no ? opt.no(to) : clash(to, opt.issues))) return false; const b = best(to), named = so.has(to); if (!b && !named) return false; if (!named && (theme || jumps(to) || lift(MV[to].kind) !== lift(m.kind))) return false; return allowed(to, Math.max(b?.have ?? FLOOR, shown(b?.cap, opt.can, b?.at)), { named, old, ez: J.ez?.includes(to) }); };
    return [...so].filter(to => MV[to]?.before === id && to !== m.next).concat(m.next || []).find(ok) || null;
  }
  // May an exercise this part names, and that was too big a step, come in now?
  const ready = (g, i, id, opt) => { const st = opt.stand || stand(g, opt.base, opt.who), b = st.needs.filter(x => MV[id].caps?.[x.cap]).sort((a, b) => b.w * MV[id].caps[b.cap] - a.w * MV[id].caps[a.cap])[0], c = b?.cap || Object.keys(MV[id].caps || {})[0], J = job(g, i); return allowed(id, Math.max(b?.have ?? FLOOR, shown(c, opt.can, b?.at)), { named: 1, old: band(opt.who?.age) === '60+', ez: J.ez?.includes(id), runs: id === 'run' && J.ids.includes(id) }); };
  // opt: { base, first, who, kit: [], issues: [], step (which part of the path), max (how many exercises), no: the gate, the one rule every exercise has to pass (without it the issues are only read roughly), easy: is this a light one?, mine: a set of what they do already, so a small change does not swap everything }
  function plan(goal, opt = {}) {
    const st = stand(goal, opt.base, opt.who, { first: opt.first }), kit = new Set(opt.kit || []), step = goal.path?.[opt.step || 0], left = [], picks = [], need = {}; for (const x of st.needs) need[x.cap] = x.w * (x.gap + .3);
    const have = c => st.needs.find(x => x.cap === c)?.have ?? FLOOR, J = job(goal, opt.step || 0), old = band(opt.who?.age) === '60+', so = upTo(goal, opt.step || 0), level1 = c => Math.max(have(c), shown(c, opt.can, st.needs.find(x => x.cap === c)?.at)), lacks = m => (m.kit || []).filter(k => !kit.has(k) && !HOME.includes(k)), max = opt.max || 6, all = Object.keys(MV).filter(id => MV[id].caps && MV[id].kind !== 'press');
    const val = id => { const m = MV[id]; let s = 0, best = null, bv = 0; for (const c in m.caps) if (need[c]) { const h = have(c), v = need[c] * m.caps[c] * (m.level === 3 && h < 2.3 ? 0 : 1); s += v; if (v > bv) { bv = v; best = c; } } return { s: s * (step?.ex?.includes(id) ? 1.5 : 1) * (opt.mine?.has(id) ? 1.3 : 1), best }; };
    // First what this part of the path names, in its order; then whatever closes the widest gaps that are left.
    const tried = new Set(), take = x => { picks.push({ id: x.id, cap: x.best, also: Object.keys(MV[x.id].caps).filter(c => c !== x.best && need[c] && MV[x.id].caps[c] >= .3), s: x.s, ...(x.path ? { path: 1 } : {}) }); for (const c in MV[x.id].caps) if (need[c]) need[c] *= 1 - .55 * Math.min(1, MV[x.id].caps[c]); }, main = id => J.ids.includes(id);
    // What the part is about comes first and is never cut. Whatever is left out says why: no equipment (with what is missing), too big a step, or no room.
    for (const id of new Set([...J.ids, ...(step?.ex || [])])) { const m = MV[id]; if (!m?.caps || tried.has(id)) continue; tried.add(id); const v = val(id), best = v.best || Object.keys(m.caps)[0], no = opt.no ? opt.no(id) : clash(id, opt.issues), out = { id, cap: best, ...(main(id) ? { main: 1 } : {}) }; if (no) { left.push({ ...out, ...no }); continue; }
      if (!has(m, kit)) { left.push({ ...out, k: 'kit', kit: lacks(m) }); continue; } if (m.top && have(best) >= 2.2 && !main(id)) { left.push({ ...out, k: 'past' }); continue; } if (!allowed(id, level1(best), { named: 1, old, ez: J.ez?.includes(id), runs: id === 'run' && main(id) })) { left.push({ ...out, k: 'later' }); continue; } if (picks.length >= max && (J.all || !main(id))) { left.push({ ...out, k: 'room' }); continue; } take({ id, s: v.s, best, path: 1 }); }
    // When the exercise the part is about can't be done yet, the easier one of its own line stands in for it, before anything else is added.
    for (const x of left.filter(x => x.main && ['kit', 'later'].includes(x.k))) { if (J.all && picks.length >= max) break; let b = MV[x.id].before; const seen = new Set(); while (b && !seen.has(b) && !(has(MV[b], kit) && !(opt.no ? opt.no(b) : clash(b, opt.issues)))) { seen.add(b); b = MV[b].before; } if (b && !seen.has(b) && !tried.has(b) && MV[b].caps) { const v = val(b); tried.add(b); take({ id: b, s: v.s, best: v.best || x.cap }); } }
    const early = named(goal, opt.step || 0), pool = early ? new Set([...goal.path.slice(0, opt.step || 0).flatMap(p => p.ex), ...left.filter(x => ['kit', 'later'].includes(x.k)).map(x => MV[x.id].before)]) : null, full = J.out && !J.like?.length ? Math.max(1, picks.length) : early ? Math.min(3, max) : max; // around sleep, food or a tense jaw no other training is added
    let guard = 0, l = null; while (picks.length < full && guard++ < 60) { // the order only changes when one is taken
      l ||= all.filter(id => !tried.has(id) && (!pool || pool.has(id))).map(id => ({ id, ...val(id) })).filter(x => x.s > .08).sort((a, b) => b.s - a.s); if (!l.length) break; const x = l.shift(), m = MV[x.id]; tried.add(x.id); const no = opt.no ? opt.no(x.id) : clash(x.id, opt.issues);
      if (no) { left.push({ id: x.id, cap: x.best, ...no }); continue; } if (early ? !has(m, kit) || m.level > 2 : !fits(m, level1(x.best), kit) || !allowed(x.id, level1(x.best), { old }) || jumps(x.id) && !so.has(x.id)) continue;
      const line = picks.find(p => MV[p.id].next === x.id || MV[p.id].before === x.id || p.cap === x.best && MV[p.id].region === m.region && picks.filter(q => q.cap === x.best).length > 1); if (line) continue; take(x); l = null;
    }
    const kinds = { nerve: 0, balance: 1, power: 2, skill: 2, strength: 3, core: 4, mobility: 5, cardio: 6 }; picks.sort((a, b) => !main(a.id) - !main(b.id) || (kinds[MV[a.id].kind] ?? 3) - (kinds[MV[b.id].kind] ?? 3)); // what the part is about comes first, then jumps while fresh, long stretches after
    const soft = picks.length && picks.every(p => ['mobility', 'nerve', 'balance'].includes(MV[p.id].kind)); for (const p of picks) if (main(p.id)) p.main = 1; for (const x of left) if (['kit', 'later'].includes(x.k)) { const b = MV[x.id].before, same = p => Object.keys(MV[x.id].caps).reduce((s, c) => s + Math.min(MV[x.id].caps[c], MV[p.id].caps[c] || 0), 0), q = picks.find(p => p.id === b) || picks.filter(p => same(p) >= .5).sort((a, b) => same(b) - same(a))[0]; if (q) x.ins = q.id; } // what stands in: the easier one of its line, or the one that trains most of the same
    const r = rhythm(goal, opt.step || 0, soft, picks.length && picks.every(p => opt.easy?.(p.id))); left.sort((a, b) => (b.main || 0) - (a.main || 0) || (a.k === 'room') - (b.k === 'room')); // several times a day is for the thing itself. With helpers next to it the plan stays one session, and the aim carries its own rhythm
    return { stand: st, step: opt.step || 0, picks, left: left.slice(0, 12), ...r, ...(r.per > 1 && !picks.every(p => p.main) ? { per: 1, every: soft ? 1 : 2, days: soft ? 'Every day' : 'Every other day' } : {}) };
  }
  // One exercise further or back in its line: next when it has become easy, before when it was too much.
  const move = (id, dir, opt = {}) => { if (dir > 0 && opt.goal) return onward(id, opt); const to = MV[id]?.[dir > 0 ? 'next' : 'before']; return to && MV[to] && !(opt.no ? opt.no(to) : clash(to, opt.issues)) && has(MV[to], new Set(opt.kit || [])) ? to : null; };
  // Every goal whose muscles or parts lie at a tapped place.
  const at = (struct) => LIST.filter(g => (g.scope || []).some(s => struct.has(s)));
  return { job, ready, jumps, allowed, shown, caps: CAPS, goals: GOALS, list: LIST, moves: MV, level, target, finish, past, stand, test, clash, plan, move, at, named, has: (id, kit) => has(MV[id], new Set(kit || [])) };
}
const api = { make, TESTKIT, PULLS, pullsOf, PART, HURTS, band, CARE, rhythm }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GOALPLAN = api;
})(typeof window !== 'undefined' ? window : globalThis);
