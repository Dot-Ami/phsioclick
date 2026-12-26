// The whole body as one system: problems, muscles, nerves, joints, abilities, habits, treatments and goals, and how strongly one pushes the next.
// Every line has a strength from 0 to 1, a direction, how solid the proof is and where it comes from. Pure; runs in the browser (window.SYSTEM) and in node.
(root => {
// Proof, best first. model: worked out by the computer body, not seen in people. against: studied, and it does not hold.
const EV = { strong: 4, moderate: 3, weak: 2, model: 2, expert: 1, against: 0 }, EVN = { strong: 'Shown again and again in people', moderate: 'Shown in good studies', weak: 'Early or thin proof', model: 'Worked out by a computer body, not tested in people', expert: 'What experts expect, not tested well', against: 'Studied, and it does not hold' };
// a lever with thin proof counts for less
const SURE = { 4: 1, 3: .85, 2: .5, 1: .4, 0: 0 };
const LIFE = { 'life:sleep': 'Sleeping well', 'life:stress': 'Less stress', 'life:mood': 'A better mood', 'life:fear': 'Less fear of moving', 'life:sitting': 'Breaking up long sitting', 'life:job': 'Breaks on long drives', 'life:load_jump': 'No sudden jumps in training', 'life:energy': 'Eating enough for your training', 'life:protein': 'Enough protein', 'life:alcohol': 'Little or no alcohol', 'life:smoking': 'Not smoking', 'life:weight': 'A lower body weight', 'life:fitness': 'A base of fitness', 'life:warmup': 'A real warm-up', 'life:hydration': 'Drinking when thirsty', 'life:shoes': 'Shoes that fit you' };
const OUT = { pain: ['Pain', -1], recovery: ['Recovery', 1], strength: ['Strength', 1], muscle_growth: ['Building muscle', 1], tendon: ['Tendon trouble', -1], bone: ['Strong bones', 1], range: ['Flexibility', 1], fitness: ['Fitness', 1], fatigue: ['Tiredness', -1], mood: ['Mood', 1], injury_risk: ['Chance of getting hurt', -1] };
// What a problem does to a part, as a push on that part's strength (m), its load (o) or a system.
const HOW = { weak: ['m', -1], lessuse: ['m', -.6], numb: ['m', -.3], overload: ['o', 1], sore: ['o', .5], tight: ['o', .5] };
const SYS = { balance: 'b.single', sleep: 'r.sleep', energy: 'r.fuel', fitness: 'a.base', heart: 'a.base', heart_vessels: 'a.base', heart_lungs: 'a.base', mood: 'mood', recovery: 'recovery', bone: 't.bone', bone_strength: 't.bone', stress: 'r.stress' };
// Moving a joint: the ability its stiffness takes away.
const JCAP = { glenohumeral: ['m.overhead', 'm.shout'], hip: ['m.hipflex', 'm.hipin'], knee: ['m.kneebend'], tibiofemoral: ['m.kneebend'], talocrural: ['m.ankle'], ankle: ['m.ankle'], lumbar: ['m.lumbar'], thoracic_spine: ['m.thorext', 'm.thorrot'], thoracic: ['m.thorext', 'm.thorrot'], cervical_facet: ['m.neckturn'], cervical: ['m.neckturn'], wrist: ['m.wrist'], mtp1: ['m.bigtoe'], big_toe: ['m.bigtoe'], temporomandibular: ['m.jaw'], tmj: ['m.jaw'], elbow: [], patellofemoral: ['m.kneebend'] };
// Abilities that the computer body splits over muscles (J), so one weak muscle takes its real share off the ability.
const CAPJ = { 's.hipext': 'hip_ext', 's.hipflex': 'hip_flex', 's.hipabd': 'hip_abd', 's.hipadd': 'hip_add', 's.hiprot': 'hip_out', 's.kneeext': 'knee_ext', 's.kneeflex': 'knee_flex', 's.calf': 'ankle_down', 's.shin': 'ankle_up', 's.footarch': 'arch', 's.ankleside': 'foot_out', 's.trunkext': 'trunk_ext', 's.trunkflex': 'trunk_flex', 's.trunkside': 'trunk_side', 's.trunkrot': 'trunk_turn', 's.shabd': 'sh_side', 's.press': 'sh_front', 's.pull': 'sh_down', 's.cuffout': 'sh_out', 's.cuffin': 'sh_in', 's.elbflex': 'elb_flex', 's.elbext': 'elb_ext', 's.grip': 'grip', 's.wrist': 'wr_ext', 's.breath': 'breathe', 's.row': 'blade_back', 's.neck': 'neck_back' };
function make(D) {
  const N = new Map(), out = new Map(), inn = new Map(), grp = s => D.groups[s.replace(/^(mus|ten):/, '')], C = Object.fromEntries(D.list.map(c => [c.id, c])), WAY = D.ways || {};
  const node = (id, n, k, good = 1) => { if (!N.has(id)) N.set(id, { id, n, k, good }); return id; };
  // a pushes b: s 0 to 1, g +1 more of b, -1 less of b
  const put = (a, b, s, g, ev, from, say, src) => { if (!N.has(a) || !N.has(b) || a === b || !(s > 0) && ev !== 'against') return; const e = { a, b, s: Math.min(.95, s), g: Math.sign(g), ev, from, say: say || '', src: src || null }; (out.get(a) || out.set(a, []).get(a)).push(e); (inn.get(b) || inn.set(b, []).get(b)).push(e); };
  for (const c of D.list) node(c.id, c.n, 'issue', -1); for (const g in D.names) { node('m:' + g, D.names[g], 'muscle', 1); node('o:' + g, D.names[g], 'load', -1); }
  for (const k in D.caps) node(k, D.caps[k].n, 'cap', 1); for (const k in LIFE) node(k, LIFE[k], 'life', 1); for (const k in OUT) node(k, OUT[k][0], 'out', OUT[k][1]); for (const k in WAY) node(k, WAY[k], 'way', 1); for (const g of D.goals) node(g.id, g.n, 'goal', 1); for (const k in D.nerves) node('nrv:' + k, D.nerves[k].n, 'nerve', 1);
  // ---- anatomy and the computer body
  for (const g in D.phys.W) for (const [h, pts, task] of D.phys.W[g]) put('m:' + g, 'o:' + h, pts / 100, -1, 'model', 'phys', `When your ${D.names[g]} ${/s$/.test(D.names[g]) ? 'are' : 'is'} half as strong, your ${D.names[h]} ${/s$/.test(D.names[h]) ? 'work' : 'works'} about ${pts} points harder (${task}).`);
  for (const k in CAPJ) { const j = D.phys.J[CAPJ[k]]; if (!j || !D.caps[k]) continue; for (const g in j.g) if (j.g[g] >= 8) { put('m:' + g, k, j.g[g] / 100, 1, j.est ? 'expert' : 'model', 'phys', `Your ${D.names[g]} ${/s$/.test(D.names[g]) ? 'do' : 'does'} about ${j.g[g]} percent of this.`); put(k, 'm:' + g, Math.min(.8, .3 + j.g[g] / 150), 1, 'strong', 'train', `Training this builds your ${D.names[g]}.`); } }
  for (const k in D.caps) if (!CAPJ[k] && /^[sept]\./.test(k)) for (const g of new Set((D.caps[k].main || []).map(grp).filter(Boolean))) { put('m:' + g, k, .4, 1, 'expert', 'cap'); put(k, 'm:' + g, .5, 1, 'strong', 'train', `Training this builds your ${D.names[g]}.`); }
  for (const k in D.nerves) for (const g of D.nerves[k].m || []) put('nrv:' + k, 'm:' + g, .6, 1, 'strong', 'nerve', `This nerve switches on your ${D.names[g]}.`);
  // ---- what each problem does to the rest, what it is made of and what helps it
  for (const c of D.list) {
    for (const [t, how, s, ev] of c.knock || []) { if (how === 'raises') { put(c.id, t, s, 1, ev, 'list'); continue; } const h = HOW[how], g = grp(t); if (h && g) { put(c.id, h[0] + ':' + g, s * Math.abs(h[1]), h[1], ev, 'list'); continue; } if (t.startsWith('sys:')) { put(c.id, SYS[t.slice(4)], s, -1, ev, 'list'); continue; } if (t.startsWith('jnt:') && how === 'stiff') for (const k of JCAP[t.slice(4)] || []) put(c.id, k, s * .8, -1, ev, 'list'); if (t.startsWith('nrv:')) put(c.id, t, s, -1, ev, 'list'); }
    if (c.kind === 'nerve') for (const t of c.st || []) if (t.startsWith('nrv:')) put(c.id, t, .4, -1, 'moderate', 'list');
    if (['tendon', 'muscle', 'fascia', 'bursa'].includes(c.kind)) { const l = [...new Set((c.st || []).map(grp).filter(Boolean))].slice(0, 2); for (const g of l) put('o:' + g, c.id, .3 / l.length, 1, 'expert', 'load', `More load than it is ready for can stir this up.`); }
    for (const [w, s, ev] of c.helps || []) put(w, c.id, Math.abs(s), s > 0 ? -1 : 1, ev, 'helps');
  }
  // ---- abilities, goals, studies
  for (const k in D.caps) { const b = [...new Set((D.caps[k].build || []).map(x => Array.isArray(x) ? x[0] : x))], p = D.caps[k].gain?.pct; for (const w of b) put(w, k, Math.min(.8, p ? .2 + p / 60 : .4), 1, D.caps[k].ev || 'moderate', 'cap'); }
  for (const g of D.goals) { for (const [k, need, w] of g.needs) put(k, g.id, Math.min(.9, w * (.3 + need * .15)), 1, g.ev || 'expert', 'goal'); for (const [t, x] of g.stirs || []) for (const i of D.condmap[t.replace(/^cond:/, '')] || [t]) put(g.id, i, Math.min(.6, Math.log(Math.max(1.05, x)) / Math.log(4)), 1, 'expert', 'goal'); }
  const known = t => N.has(t) ? [t] : t.startsWith('mus:') && grp(t) ? ['o:' + grp(t)] : t === 'jnt:knee' ? ['pain'] : t.startsWith('ge.') || t.startsWith('si.') || t.startsWith('x:') || /^[a-z]+:/.test(t) ? [node(t, D.vocab[t]?.t || D.vocab[t]?.n || cap(t.replace(/^[a-z]+:/, '').replace(/_/g, ' ')), 'fact', -1)] : [];
  for (const l of D.links) for (const a of l.a.flatMap(known)) for (const b of l.b.flatMap(known)) { const w = 1 / Math.sqrt(1); put(a, b, l.s * w, l.g, l.ev, l.id, l.say, l.src); if (l.both && l.ev !== 'against') put(b, a, l.s * .6, l.g, 'weak', l.id, l.say, l.src); }
  // ---- reading the graph
  // One line per pair that is joined: the strongest. Lines that were studied and don't hold are kept apart (myths).
  const best = l => { const m = new Map(); for (const e of l || []) { if (e.ev === 'against') continue; const k = e.a + '>' + e.b, o = m.get(k); if (!o || e.s * EV[e.ev] > o.s * EV[o.ev]) m.set(k, e); } return [...m.values()].sort((p, q) => q.s - p.s); };
  const O = new Map([...out].map(([k, l]) => [k, best(l)])), I = new Map([...inn].map(([k, l]) => [k, best(l)])), myths = id => [...(out.get(id) || []), ...(inn.get(id) || [])].filter(e => e.ev === 'against');
  // Everything one thing pushes, up to three steps on. Each step loses a third. Proof is the weakest step.
  function reach(from, o = {}) {
    const R = new Map(), max = o.steps || 3, go = (id, s, g, ev, path) => { for (const e of O.get(id) || []) { if (path.some(x => x.a === e.b) || e.b === from) continue; if (o.skip?.(e, path)) continue; const v = s * e.s * (path.length ? .67 : 1), w = Math.min(ev, EV[e.ev]), sg = g * e.g, p = [...path, e]; if (v < .02) continue; let r = R.get(e.b); if (!r) R.set(e.b, r = { id: e.b, up: 0, down: 0, path: null, s: 0, ev: 0, by: new Map() }); const key = p[0].b + '|' + sg, old = r.by.get(key) || 0; if (v > old) r.by.set(key, v); if (v > r.s) { r.s = v; r.path = p; r.ev = w; r.g = sg; } if (p.length < max) go(e.b, v, sg, w, p); } }; go(from, 1, 1, 9, []);
    for (const r of R.values()) { for (const [k, v] of r.by) if (k.endsWith('|1')) r.up = 1 - (1 - r.up) * (1 - v); else r.down = 1 - (1 - r.down) * (1 - v); r.net = r.up - r.down; delete r.by; } return R;
  }
  // How one thing touches another: the net push, the main path and how solid it is.
  const push = (a, b, o) => reach(a, o).get(b) || null;
  const DEG = s => s >= .5 ? 'large' : s >= .25 ? 'medium' : s >= .1 ? 'small' : 'tiny';
  // What to change first. targets: [{ id, w, good }]: issues (as their likely causes with their chances) and goals. Returns levers by what they do for all of them together.
  function levers(targets, o = {}) {
    const L = []; for (const n of N.values()) { if (!['life', 'way', 'cap'].includes(n.k) || o.not?.(n)) continue; const R = reach(n.id, { steps: 2, skip: (e, path) => path.length && N.get(e.a).k === 'issue' && N.get(e.b).k === 'issue' }), hit = {}; let s = 0, bad = 0;
      for (const t of targets) { const r = R.get(t.id); if (!r) continue; const v = r.net * (N.get(t.id).good || 1) * t.w * SURE[r.ev]; const h = hit[t.of] ||= { of: t.of, v: 0, r: null, top: 0 }; h.v += v; if (Math.abs(v) > h.top) { h.top = Math.abs(v); h.r = r; h.t = t.id; } }
      const l = Object.values(hit).filter(h => Math.abs(h.v) > .03); for (const h of l) h.v > 0 ? s += h.v : bad += h.v; if (s > 0) L.push({ id: n.id, n: n.n, k: n.k, s: s + bad, help: l.filter(h => h.v > 0).sort((a, b) => b.v - a.v), hurt: l.filter(h => h.v < 0), many: l.filter(h => h.v > 0).length }); }
    return L.sort((a, b) => b.s * (1 + .25 * (b.many - 1)) - a.s * (1 + .25 * (a.many - 1)));
  }
  // One muscle: who covers when it is weak, who leans on it, what weakens it, what needs it, which nerve runs it.
  function muscle(g) {
    const m = 'm:' + g, o = 'o:' + g, pick = (l, k) => l.filter(e => N.get(e.a).k === k || N.get(e.b).k === k), caps = (O.get(m) || []).filter(e => N.get(e.b).k === 'cap'), need = new Map(); for (const e of caps) for (const f of O.get(e.b) || []) if (N.get(f.b).k === 'goal') { const v = e.s * f.s; if (v > (need.get(f.b)?.s || 0)) need.set(f.b, { id: f.b, s: v, via: e.b }); }
    return { id: g, n: D.names[g], covers: (O.get(m) || []).filter(e => N.get(e.b).k === 'load'), leans: (I.get(o) || []).filter(e => N.get(e.a).k === 'muscle'), does: caps, weakens: pick(I.get(m) || [], 'issue').filter(e => e.g < 0), nerve: pick(I.get(m) || [], 'nerve'), stirs: pick(O.get(o) || [], 'issue'), goals: [...need.values()].sort((a, b) => b.s - a.s) };
  }
  return { nodes: N, get: id => N.get(id), out: id => O.get(id) || [], in: id => I.get(id) || [], reach, push, levers, muscle, myths, degree: DEG, EV, EVN, size: [N.size, [...O.values()].reduce((s, l) => s + l.length, 0)] };
}
const cap = s => s[0].toUpperCase() + s.slice(1), api = { make, LIFE, OUT, EV, EVN }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SYSTEM = api;
})(typeof window !== 'undefined' ? window : globalThis);
