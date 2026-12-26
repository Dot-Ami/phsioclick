// The improving side: where somebody stands on a goal, what holds them back most, and a plan that leaves their sore parts alone.
// Pure: it knows goals, abilities (caps), exercises and issues, and nothing about screens. Runs in the browser (window.GOALPLAN) and in node.
(root => {
const band = age => age == null ? '18-39' : age < 40 ? '18-39' : age < 60 ? '40-59' : '60+', FLOOR = 1; // not measured yet: we assume daily life is fine
// Which parts of the body an issue makes careful, and which things in an exercise answer to what hurts.
const PART = { shoulder: ['shoulder'], neck: ['neck'], upback: ['upback'], back: ['back'], hip: ['hip', 'groin'], thigh: ['hamstring'], knee: ['knee'], shin: ['calf', 'ankle', 'foot'], arm: ['elbow', 'wrist'], chest: ['chest'], belly: ['belly'] };
const HURTS = { overhead: ['overhead', 'hang'], press: ['push', 'hands_floor'], across: [], behind: ['arms_behind'], all: ['overhead', 'push', 'pull', 'hang', 'arm_out', 'hands_floor'], neck: ['load_neck'], up: ['overhead', 'load_neck'], lift: ['load_back', 'grip'], bend: ['bend_back', 'load_back', 'long_ham'], arch: ['arch_back', 'overhead'], sit: ['sit', 'deep_hip'], walk: ['impact'], stairs: ['deep_knee', 'one_leg'], squat: ['deep_knee', 'deep_hip'], sprint: ['impact', 'bounce', 'long_ham'], hinge: ['long_ham', 'load_back'], jump: ['impact', 'bounce'], run: ['impact', 'bounce'], twist: ['twist_back'], straight: [], first: [], uneven: ['balance', 'one_leg'], stand: ['stand'], grip: ['grip', 'hang', 'pull'], type: ['grip', 'hands_floor'], lying: [], desk: [], socks: ['deep_hip'], situp: ['bend_back'], cough: ['hold_breath'], breath: [] };
function make(D) {
  const CAPS = D.caps, GOALS = Object.fromEntries(D.goals.map(g => [g.id, g])), MV = D.moves;
  // A result as a level from 0 to 4, with the part of the way to the next one: 1.5 is halfway from 1 to 2.
  function level(cap, v, who = {}) {
    const c = CAPS[cap], n = c?.norm?.[who.sex === 'f' ? 'f' : 'm']?.[band(who.age)]; if (!n || v == null || !Number.isFinite(+v)) return null; const up = !c.low, x = up ? +v : -v, t = up ? n : n.map(q => -q); let i = 0; while (i < 4 && x >= t[i + 1]) i++; if (i >= 4) return 4; const w = t[i + 1] - t[i]; return i + (w > 0 ? Math.max(0, Math.min(.99, (x - t[i]) / w)) : 0);
  }
  // The result somebody needs for a level (to say "you need 19 heel raises").
  const target = (cap, l, who = {}) => CAPS[cap]?.norm?.[who.sex === 'f' ? 'f' : 'm']?.[band(who.age)]?.[Math.round(l)] ?? null;
  // Where the person stands on each thing this goal needs. base: { cap: { v, at } }
  function stand(goal, base = {}, who = {}) {
    const l = goal.needs.map(([cap, need, w]) => { const have = level(cap, base[cap]?.v, who), gap = Math.max(0, need - (have ?? FLOOR)); return { cap, need, w, have, v: base[cap]?.v ?? null, at: base[cap]?.at || null, known: have != null, gap, pull: w * gap, to: target(cap, need, who) }; }), sum = l.reduce((s, x) => s + x.pull, 0) || 1;
    for (const x of l) x.share = x.pull / sum; const W = l.reduce((s, x) => s + x.w * x.need, 0) || 1; return { needs: l.sort((a, b) => b.pull - a.pull || b.w - a.w), ready: l.reduce((s, x) => s + x.w * Math.min(x.need, x.have ?? FLOOR), 0) / W, known: l.filter(x => x.known).length };
  }
  // The home test that would tell most next: heavy in the goal, not measured, or measured long ago.
  const test = (st, days = () => 0) => st.needs.filter(x => CAPS[x.cap]?.test?.home !== false && CAPS[x.cap]?.test && (!x.known || days(x.at) > 42)).sort((a, b) => b.w * b.need - a.w * a.need)[0] || null;
  // May this exercise be done next to the open issues? Gives back null, or who says no and why.
  // issue: { id, region, off (warning, pause or unanswered safety question), pain 0 to 10, worse: [answers], name }
  function clash(id, issues) {
    const m = MV[id]; if (!m) return { why: 'unknown' }; for (const q of issues || []) { const load = Math.max(0, ...(PART[q.region] || []).map(p => m.loads?.[p] || 0), q.region === 'thigh' ? (m.loads?.knee || 0) - 1 : 0), hit = (q.worse || []).flatMap(w => HURTS[w] || []).filter(t => (m.tags || []).includes(t)); if (!load && !hit.length) continue;
      if (q.off) { if (load) return { by: q.id, k: 'off' }; continue; } if (load >= 3) return { by: q.id, k: 'heavy' }; if (hit.length && (load >= 1)) return { by: q.id, k: 'hurts', on: hit[0] }; if (load >= 2 && (q.pain ?? 3) >= 5) return { by: q.id, k: 'sore' }; } return null;
  }
  const HOME = ['chair', 'wall', 'towel', 'mat', 'stick'], has = (m, kit) => (m.kit || []).every(k => kit.has(k) || HOME.includes(k)); // what every home has
  const fits = (m, have, kit) => (m.level || 1) <= (have < 1.2 ? 1 : have < 2.3 ? 2 : 3) && !(m.top && have >= 2.2) && has(m, kit);
  // opt: { base, who, kit: [], issues: [], step (which part of the path), max (how many exercises), no: a rule about the person that says no to an exercise }
  function plan(goal, opt = {}) {
    const st = stand(goal, opt.base, opt.who), kit = new Set(opt.kit || []), step = goal.path?.[opt.step || 0], left = [], picks = [], need = {}; for (const x of st.needs) need[x.cap] = x.w * (x.gap + .3);
    const have = c => st.needs.find(x => x.cap === c)?.have ?? FLOOR, max = opt.max || 6, all = Object.keys(MV).filter(id => MV[id].caps && MV[id].kind !== 'press');
    const val = id => { const m = MV[id]; let s = 0, best = null, bv = 0; for (const c in m.caps) if (need[c]) { const h = have(c), v = need[c] * m.caps[c] * (m.level === 3 && h < 2.3 ? 0 : 1); s += v; if (v > bv) { bv = v; best = c; } } return { s: s * (step?.ex?.includes(id) ? 1.5 : 1), best }; };
    // First what this part of the path names, in its order; then whatever closes the widest gaps that are left.
    const tried = new Set(), take = x => { picks.push({ id: x.id, cap: x.best, also: Object.keys(MV[x.id].caps).filter(c => c !== x.best && need[c] && MV[x.id].caps[c] >= .3), s: x.s, ...(x.path ? { path: 1 } : {}) }); for (const c in MV[x.id].caps) if (need[c]) need[c] *= 1 - .55 * Math.min(1, MV[x.id].caps[c]); };
    for (const id of step?.ex || []) { const m = MV[id]; if (!m?.caps || tried.has(id) || picks.length >= max) continue; tried.add(id); const v = val(id), best = v.best || Object.keys(m.caps)[0], no = opt.no?.(id) || clash(id, opt.issues); if (no) { left.push({ id, cap: best, ...no }); continue; }
      if (!has(m, kit)) { left.push({ id, cap: best, k: 'kit' }); continue; } if (m.top && have(best) >= 2.2) continue; if ((m.level || 1) > (have(best) < 1.2 ? 2 : 3)) { left.push({ id, cap: best, k: 'later' }); continue; } take({ id, s: v.s, best, path: 1 }); }
    let guard = 0; while (picks.length < max && guard++ < 60) {
      const l = all.filter(id => !tried.has(id)).map(id => ({ id, ...val(id) })).filter(x => x.s > .08).sort((a, b) => b.s - a.s); if (!l.length) break; const x = l[0], m = MV[x.id]; tried.add(x.id); const no = opt.no?.(x.id) || clash(x.id, opt.issues);
      if (no) { left.push({ id: x.id, cap: x.best, ...no }); continue; } if (!fits(m, have(x.best), kit)) continue;
      const line = picks.find(p => MV[p.id].next === x.id || MV[p.id].before === x.id || p.cap === x.best && MV[p.id].region === m.region && picks.filter(q => q.cap === x.best).length > 1); if (line) continue; take(x);
    }
    const kinds = { nerve: 0, balance: 1, power: 2, skill: 2, strength: 3, core: 4, mobility: 5, cardio: 6 }; picks.sort((a, b) => (kinds[MV[a.id].kind] ?? 3) - (kinds[MV[b.id].kind] ?? 3)); // jumps while fresh, long stretches after
    const soft = picks.length && picks.every(p => ['mobility', 'nerve', 'balance'].includes(MV[p.id].kind)); return { stand: st, step: opt.step || 0, picks, left: left.slice(0, 6), every: soft ? 1 : 2 };
  }
  // One exercise further or back in its line: next when it has become easy, before when it was too much.
  const move = (id, dir, opt = {}) => { const to = MV[id]?.[dir > 0 ? 'next' : 'before']; return to && MV[to] && !clash(to, opt.issues) && has(MV[to], new Set(opt.kit || [])) ? to : null; };
  // Every goal whose muscles or parts lie at a tapped place.
  const at = (struct) => D.goals.filter(g => (g.scope || []).some(s => struct.has(s)));
  return { caps: CAPS, goals: GOALS, list: D.goals, moves: MV, level, target, stand, test, clash, plan, move, at };
}
const api = { make, PART, HURTS, band }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.GOALPLAN = api;
})(typeof window !== 'undefined' ? window : globalThis);
