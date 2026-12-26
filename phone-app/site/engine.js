// The engine of the big list: weighs every named problem against what a person says, shows and finds at home,
// and asks the question that would change the picture most. Works in the browser (window.ENGINE) and in node.
(root => {
const GROUPS = ['sp', 'fe', 'on', 'ti', 'wo', 'be', 'si', 'ge', 'wh'], AGES = ['child', 'teen', 'young', 'mid', 'fifty', 'old'];
// how often each part of the body brings people to a clinic, per 1000 visits for the muscles and joints
const AREA = { lowback: 250, knee: 150, shoulder: 130, neck: 115, hip: 75, foot: 65, wrist: 65, ankle: 50, upperback: 45, elbow: 40, head: 45, thigh: 30, shin: 30, belly: 20, whole: 30 };
const ageOf = a => a == null ? null : a < 13 ? 'child' : a < 18 ? 'teen' : a < 35 ? 'young' : a < 50 ? 'mid' : a < 65 ? 'fifty' : 'old';
// two entries of the list that mean the same thing (one filed under the part, one under the nerve): shown as one, with their chances added up
const TWIN = { up_pectear: 'sh_pec_rupture', sn_baker_burst: 'kn_baker_burst', nv_myelopathy: 'nk_cord_slow', hp_deep_buttock: 'nv_deep_gluteal', hp_girdle_preg: 'lb_preg_girdle', nv_long_thoracic: 'sh_wing_serratus', nv_accessory: 'sh_wing_trap' };
const clip = p => Math.min(.985, Math.max(.008, p)), lg = Math.log;
// weights: how much each kind of clue counts. 1 = as written in the list. The arena learns better ones (weights.json).
const W0 = { prior: 1, who: 1, where: 1, far: .02, near: .06, yes: Object.fromEntries(GROUPS.map(g => [g, .75])), no: Object.fromEntries(GROUPS.map(g => [g, .75])) };
function make(DATA, W = W0) {
  const L = DATA.list, V = DATA.v, P = DATA.places, by = Object.fromEntries(L.map(c => [c.id, c])), up = k => P[k]?.in, area = {};
  for (const c of L) for (const k in c.where) (area[k] ||= {})[c.area] = 1;
  const inArea = (k, a) => !!(area[k]?.[a] || area[up(k)]?.[a]);
  // chance that this problem is felt at this place, also when the list names only the larger place around it
  const at = (c, k) => { const w = c.where; if (w[k] != null) return w[k]; const u = up(k); if (u && w[u] != null) return w[u] * .5; for (const q in w) if (up(q) === k) return w[q] * .7; for (const q in w) if (u && up(q) === u) return w[q] * .25; return inArea(k, c.area) ? W.near : W.far; };
  const prior = c => { let a = c.area; if (a === 'whole') { a = 'whole'; } return lg(Math.max(.02, c.freq) / 1000 * (AREA[a] || 30)); };
  // o: { where: {place: 1}, yes: [], no: [], who: [facts], age, sex }
  function parts(c, o) {
    const x = { prior: prior(c), who: 0, where: 0, y: {}, n: {}, say: [] }, w = c.who || {}, ag = o.ageKey || ageOf(o.age); if (ag && w[ag] != null) x.who += lg(Math.max(.02, w[ag]));
    if (o.sex && w.f != null) x.who += lg(Math.max(.03, o.sex === 'f' ? 2 * w.f / (1 + w.f) : 2 / (1 + w.f)));
    for (const k of o.who || []) if (c.risk?.[k]) x.who += lg(c.risk[k]); for (const k of o.yes) if (c.risk?.[k] && !(o.who || []).includes(k)) x.who += lg(c.risk[k]); for (const k of o.no) if (c.risk?.[k] > 1) x.who -= .15;
    const pl = Object.keys(o.where || {}); if (pl.length) { let s = 0; for (const k of pl) s += lg(at(c, k)); x.where = s / Math.sqrt(pl.length); }
    const put = (k, yes, w1) => { const v = V[k]; if (!v || c.risk?.[k]) return; const p = c.f[k]; if (p == null) return; const g = k.slice(0, 2), e = yes ? lg(clip(p) / clip(v.d)) : lg((1 - clip(p)) / (1 - clip(v.d))); (yes ? x.y : x.n)[g] = ((yes ? x.y : x.n)[g] || 0) + e * (w1 || 1); if (Math.abs(e) > .25) x.say.push([k, yes, e]); };
    for (const k of o.yes) put(k, true); for (const k of o.no) put(k, false); for (const k of o.soft || []) put(k, false, .4); return x; // soft: it was among the answers offered and not picked
  }
  const total = x => { let s = W.prior * x.prior + W.who * x.who + W.where * x.where; for (const g in x.y) s += (W.yes[g] ?? .75) * x.y[g]; for (const g in x.n) s += (W.no[g] ?? .75) * x.n[g]; return s; };
  function rank(o) { const r = L.map(c => { const x = parts(c, o); return { c, x, s: total(x) }; }), m = Math.max(...r.map(z => z.s)); let t = 0; for (const z of r) { z.p = Math.exp(z.s - m); t += z.p; } for (const z of r) z.p /= t; const at = Object.fromEntries(r.map(z => [z.c.id, z])); for (const k in TWIN) { const a = at[k], b = at[TWIN[k]]; if (a && b) { b.p += a.p; a.p = 0; b.s = Math.max(a.s, b.s); a.off = 1; } } return r.filter(z => !z.off).sort((a, b) => b.p - a.p); }
  // how likely it is that something is behind this that needs care soon
  const danger = r => r.reduce((s, z) => (z.c.urgent >= 2 ? (s.soon += z.p) : 0, z.c.urgent === 3 ? (s.now += z.p) : 0, z.c.urgent >= 1 ? (s.see += z.p) : 0, s), { see: 0, soon: 0, now: 0 });
  // the question whose answer would change the picture most (expected drop in uncertainty, danger counted double)
  function ask(r, o, n = 5, may = () => true) {
    const top = r.slice(0, 60), T = top.reduce((s, z) => s + z.p, 0), q = top.map(z => z.p / T), H = a => { let t = 0; for (const x of a) t += x; let h = 0; for (const x of a) if (x > 0) h -= x / t * lg(x / t); return h; }, h0 = H(q), done = new Set([...o.yes, ...o.no, ...(o.soft || []), ...(o.who || []), ...(o.asked || [])]), out = [];
    for (const k in V) { if (done.has(k) || k.startsWith('wh.') || !may(k)) continue; const d = clip(V[k].d), g = k.slice(0, 2), py = top.map((z, i) => { const p = z.c.risk?.[k] ? Math.min(.9, d * z.c.risk[k]) : z.c.f[k] != null ? clip(z.c.f[k]) : d; return p; }); let y = 0; for (let i = 0; i < q.length; i++) y += q[i] * py[i]; if (y < .02 || y > .98) continue; const wy = W.yes[g] ?? .75, wn = W.no[g] ?? .75, a = q.map((v, i) => v * Math.pow(py[i] / d, wy)), b = q.map((v, i) => v * Math.pow((1 - py[i]) / (1 - d), wn)); const gain = h0 - y * H(a) - (1 - y) * H(b); out.push({ k, gain, y }); }
    return out.sort((a, b) => b.gain - a.gain).slice(0, n);
  }
  return { list: L, by, vocab: V, places: P, rank, parts, total, danger, ask, at, W, ageOf };
}
const api = { make, TWIN, W0, GROUPS, ageOf, AREA }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ENGINE = api;
})(typeof window !== 'undefined' ? window : globalThis);
