// Shows an exercise with the 3D human: moves it between the poses in moves3d.js, holds the equipment, and lights up the muscles that work.
{
const H = window.HUMAN, { add, sub, mul, norm, cross, dot, len, qr, ax, qm, lerp3 } = H.V, M = () => window.MOVES3D, ID = [0, 0, 0, 1], calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const HUE = { work: '#ff3d7f', help: '#ffcf33', stretch: '#19c9c0', press: '#a98bff', move: '#5aa9ff' };

// ---------- the other side
// Moves done one side at a time are written for the left. This turns poses, props and camera into their mirror picture for the right.
const fx = v => v && [-v[0], v[1], v[2]], swap = n => typeof n === 'string' && /\.[lr]$/.test(n) ? n.slice(0, -1) + (n.endsWith('l') ? 'r' : 'l') : n, VEC = ['arm', 'fore', 'palm', 'hand', 'elb', 'hat', 'thigh', 'shin', 'knee', 'toe', 'sole'];
const limb = L => { if (!L) return L; const o = { ...L }; for (const k of VEC) if (o[k]) o[k] = fx(o[k]); if (o.ft) o.ft = [-o.ft[0], ...o.ft.slice(1)]; return o; }, bend = v => v && [v[0], -(v[1] || 0), -(v[2] || 0)], spotFx = x => Array.isArray(x) ? fx(x) : { ...x, on: swap(x.on), ...(x.at ? { at: fx(x.at) } : {}) };
const flipPose = p => { const o = { ...p, L: limb(p.R), R: limb(p.L) }; if (!o.L) delete o.L; if (!o.R) delete o.R; if (p.at) o.at = fx(p.at); for (const k of ['turn', 'roll']) if (p[k]) o[k] = -p[k]; for (const k of ['back', 'chest', 'neck']) if (p[k]) o[k] = bend(p[k]); return o; };
const flipProp = p => { const o = { ...p }; if (p.p) o.p = Array.isArray(p.p[0]) ? p.p.map(fx) : fx(p.p); if (p.on) o.on = swap(p.on); if (p.at) o.at = fx(p.at); if (p.rot) o.rot = [p.rot[0], -p.rot[1], -p.rot[2]]; if (p.tube) o.tube = p.tube.map(spotFx); if (p.soft) o.soft = fx(p.soft); if (p.push) { o.push = fx(p.push); o.from = spotFx(p.from); } return o; };
const flip = m => ({ ...m, side: m.side === 'l' ? 'r' : 'l', cam: { ...m.cam, yaw: -(m.cam?.yaw ?? 40), at: Array.isArray(m.cam?.at) ? fx(m.cam.at) : swap(m.cam?.at) }, k: m.k.map(flipPose), props: m.props?.map(flipProp) });
const moves = {}, move = (id, side) => { const m = M()?.[id]; if (!m) return null; const other = m.side && side && side !== m.side; return moves[id + (other ? '~' : '')] ||= { id, m: other ? flip(m) : m }; };
// If a hand (or foot) is given as a place in one pose and as a direction in another, the places are turned into directions, so the two can blend.
const even = ks => { const has = (n, s) => ks.some(k => k.lim[s][n]) && !ks.every(k => k.lim[s][n]); for (const s of 'lr') { const h = has('hat', s), f = has('ft', s); if (h || f) ks.forEach(k => { const b = H.build(k), L = k.lim[s], d = (x, y) => norm(sub(b.P[H.bi[y + '.' + s]], b.P[H.bi[x + '.' + s]])); if (h && L.hat) { L.a = d('uarm', 'farm'); L.f = d('farm', 'hand'); L.hat = null; } if (f && L.ft) { const S = b.Q[H.bi['shin.' + s]], q = qm(b.Q[H.bi['foot.' + s]], [-S[0], -S[1], -S[2], S[3]]), x = qr(S, [1, 0, 0]); L.t = d('thigh', 'shin'); L.g = d('shin', 'foot'); L.ank = -2 * Math.atan2(dot(q, x), q[3]) * 57.29578; L.ft = null; } }); } return ks; };
const keysOf = e => e.k ||= even(e.m.k.map(H.key));

// ---------- things to hold, sit on, press or roll over
const GRIP = { l: [.268, .79, .064], r: [-.268, .79, .064] }, spot = (b, x) => { if (Array.isArray(x)) return x; const s = x.on.slice(-1), p = x.at || (x.on.startsWith('hand') ? GRIP[s] : H.J[x.on]), i = H.bi[x.on]; return add(b.P[i], qr(b.Q[i], sub(p, H.J[x.on]))); }, rot = r => r ? qm(qm(ax([0, 1, 0], r[1]), ax([1, 0, 0], r[0])), ax([0, 0, 1], r[2])) : ID;
const toY = d => { const n = norm(d), c = cross([0, 1, 0], n), l = len(c); return l < 1e-5 ? (n[1] > 0 ? ID : [1, 0, 0, 0]) : ax(c, Math.atan2(l, n[1]) * 57.29578); };
const INK = '#26327a';
// An arrow for a push that does not move anything: push = its direction, from = where it starts (a point, or a point on the body), it grows as pose number 'pose' is reached.
const arrow = (out, b, p, w) => { const n = p.pose ?? 1, g = w ? (w.a === n ? 1 - w.f : 0) + (w.b === n ? w.f : 0) : 1, k = w && w.a === n && w.b === n ? 1 : g; if (k < .05) return; const d = norm(p.push), l = (p.l || .13) * k, o = spot(b, p.from), q = toY(d), r = p.r || .013; out.push({ s: 'cyl', p: add(o, mul(d, l / 2)), q, k: [r * 2, l, r * 2], c: INK }, { s: 'cone', p: add(o, mul(d, l + .025)), q, k: [r * 5.5 * k, .05, r * 5.5 * k], c: INK }); };
const FLOOR = { s: 'box', p: [0, -.5, 0], k: [8, 1, 8], c: '#ffffff', a: 0, soft: [0, 1, 0] }; // never drawn: it only keeps the skin flat on the ground
// w (from when) says between which poses we are: a prop with a list of places, one for each pose, travels along with the body.
function props(m, b, w) { const out = [], go = p => Array.isArray(p[0]) ? (w ? lerp3(p[w.a], p[w.b], w.f) : p[0]) : p; for (const p of m.props || []) { const x = { s: p.s, k: p.k, c: p.c, a: p.a, soft: p.soft }; if (p.push) { arrow(out, b, p, w); continue; } if (p.tube) { const A = p.tube.map(q => spot(b, q)); for (let i = 1; i < A.length; i++) { const d = sub(A[i], A[i - 1]); out.push({ s: 'cyl', p: mul(add(A[i], A[i - 1]), .5), q: toY(d), k: [p.r * 2, len(d), p.r * 2], c: p.c, a: p.a }); } } else if (p.on) out.push({ ...x, p: spot(b, p), q: p.flat ? rot(p.rot) : qm(b.Q[H.bi[p.on]], rot(p.rot)) }); else out.push({ ...x, p: go(p.p), q: rot(p.rot) }); } return out; }

// ---------- time
// The order in which the poses are visited: there and back, or round and round.
const path = m => { const n = m.k.length; return m.loop === 'round' ? [...Array(n).keys(), 0] : [...Array(n).keys(), ...[...Array(n - 1).keys()].reverse()]; };
const plan = m => { if (m.k.length === 1) return []; const hold = m.hold || [], go = m.t || [], P = path(m), seg = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; if (!m.flow && hold[a] !== 0) seg.push([a, a, hold[a] ?? .35]); seg.push([a, b, b > a ? go[a] ?? 1.6 : (m.back?.[b] ?? go[b] ?? 1.6)]); } return seg; };
const ease = f => f * f * f * (f * (6 * f - 15) + 10); // starts and lands softly, so a knee or elbow does not snap straight
// Where in the movement are we at this second? a, b: the poses we are between, f: how far, dir: 1 going out, -1 coming back, 0 resting.
function when(m, t) { const seg = plan(m), T = seg.reduce((s, x) => s + x[2], 0); if (!T) return { a: 0, b: 0, f: 0, d: 1, dir: 0 }; t = ((t % T) + T) % T; for (const [a, b, d] of seg) { if (t < d) return { a, b, f: a === b ? 0 : m.flow ? t / d : ease(t / d), d: T, dir: a === b ? 0 : b > a || m.flow ? 1 : -1 }; t -= d; } return { a: 0, b: 0, f: 0, d: T, dir: 0 }; }
// A smooth curve through the poses for moves that never stop (walking): the speed does not drop at a pose.
const curve = (k, w) => { const n = k.length, L = (a, b, t) => H.blend(a, b, t, 1), [p, a, b, q] = [k[(w.a + n - 1) % n], k[w.a], k[w.b], k[(w.b + 1) % n]], t = w.f, x = L(a, b, t); return L(L(L(p, a, t + 1), x, (t + 1) / 2), L(x, L(b, q, t - 1), t / 2), t); };
const at = (e, t) => { const k = keysOf(e), w = when(e.m, t); return { b: H.build(e.m.flow ? curve(k, w) : w.f ? H.blend(k[w.a], k[w.b], w.f) : k[w.a]), w }; };
const timeOf = (m, i) => { let t = 0; for (let k = 0; k < i; k++) t += (m.flow || m.hold?.[k] === 0 ? 0 : m.hold?.[k] ?? .35) + (m.t?.[k] ?? 1.6); return t + .01; };
const near = w => w.f < .5 ? w.a : w.b;

// ---------- camera and light
// Fits the camera around everything the body does. A move may aim it: cam.at = a joint (or a point) to look at, cam.zoom = how much closer.
function fit(id, V, w, h, side) { const e = move(id, side), m = e.m, c = { yaw: 40, pitch: 8, ...(m.cam || {}) }, y = c.yaw * Math.PI / 180, p = c.pitch * Math.PI / 180, f = [-Math.sin(y) * Math.cos(p), -Math.sin(p), -Math.cos(y) * Math.cos(p)], s = norm(cross(f, [0, 1, 0])), u = cross(s, f);
  if (!e.pts) { e.pts = []; e.B = keysOf(e).map(H.build); e.B.forEach((b, j) => { H.touch.forEach((t, i) => { if (i % 3 === 0) e.pts.push(H.skin(t, b.D)); }); if (!m.loose) for (const q of props(m, b, { a: j, b: j, f: 0 })) if (!q.a) { const r = Math.max(...q.k.map(x => Math.min(x, .5))) / 2; e.pts.push(add(q.p, [0, r, 0]), add(q.p, [0, -r, 0])); } }); }
  const a = [9, 9, 9], z = [-9, -9, -9], t = Math.tan(9 * Math.PI / 180); for (const q of e.pts) [s, u, f].forEach((d, i) => { const v = dot(q, d); a[i] = Math.min(a[i], v); z[i] = Math.max(z[i], v); });
  const mid = add(add(mul(s, (a[0] + z[0]) / 2), mul(u, (a[1] + z[1]) / 2)), mul(f, (a[2] + z[2]) / 2)), aim = typeof c.at === 'string' ? mul(e.B.reduce((q, b) => add(q, b.P[H.bi[c.at]]), [0, 0, 0]), 1 / e.B.length) : c.at || mid;
  Object.assign(V.cam, { yaw: c.yaw, pitch: c.pitch, fov: 18, at: aim, dist: (Math.max((z[1] - a[1]) / 2 / t, (z[0] - a[0]) / 2 / t / (w / h)) * 1.07 + (z[2] - a[2]) / 2) / (c.zoom || 1) }); }
// Lights the muscles: main ones strongly, helpers softly. A one-sided move lights its own side; both: muscles of the trunk that work on both sides, other: ones on the far side.
const tint = (id, V, side) => { const e = window.MOVEINFO?.[id], T = {}, me = e?.side ? move(id, side)?.m.side || e.side : null; if (e) { const c = HUE[e.act] || HUE.work, put = (l, c, q) => { for (const n of l || []) { const s = !me || e.both?.includes(n) ? ['', '.l', '.r'] : ['', '.' + (e.other?.includes(n) ? (me === 'l' ? 'r' : 'l') : me)]; for (const x of s) T[n + x] ||= { c, e: q }; } }; put(e.main, c, 1); put(e.help, HUE.help, .5); } V.tint = T; };

// ---------- the player
const need = () => Promise.all(['skin', 'muscles', 'skeleton'].map(H.load)), queue = []; let busy = 0;
const pump = () => { if (busy || !queue.length) return; busy = 1; requestAnimationFrame(() => { const t = performance.now(); while (queue.length && performance.now() - t < 24) queue.shift()(); busy = 0; pump(); }); }; // stills are drawn a few at a time, so a long list does not freeze the page
// box: the element to fill. Gives back the player, or null when 3D is not possible.
// o: turn (degrees to walk around the figure, 180 shows the back of a front view), still (one picture), pose (which one, from 0), side ('l' or 'r': which side a one-sided move is shown on), at (seconds), look ('muscle', 'skin' or 'bare'), floor (colour), label, tick(where), ready(), fail(error).
function figure(box, id, o = {}) { const e = move(id, o.side); if (!e || !H.start()) return null; const m = e.m, act = window.MOVEINFO?.[id]?.act, c = document.createElement('canvas'); c.className = 'fig3'; c.style.cssText = 'display:block;width:100%;height:100%'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', o.label || 'Picture of the exercise'); box.append(c);
  const V = H.view(c, { dpr: o.still ? 1.5 : 2 }), st = { t: o.at ?? 0, stop: 0, look: o.look || 'muscle', speed: 1, side: m.side || null, turn: o.turn || 0 }; let raf = 0, last = 0, ro = null; const quiet = () => o.still || calm(), main = m.flow ? 0 : m.loop === 'round' ? 1 : m.k.length - 1; if (o.pose != null || o.at == null && quiet()) st.t = timeOf(m, o.pose ?? main); // a picture that stands still shows the main pose
  const dress = () => { V.plain = 1; V.layers = st.look === 'skin' ? { skin: 1 } : { muscles: 1, skeleton: 1, skin: st.look === 'bare' ? 0 : .13 }; V.floor = 1; V.floorc = o.floor || '#dfe6ff'; V.floorr = m.floorr || 1.15; V.deep = m.deep ?? .06; tint(id, V, o.side); V.touch(); };
  const show = () => { const { b, w } = at(e, st.t); V.pose = b; V.props = [...props(m, b, w), FLOOR]; const n = m.k.length, k = n > 1 ? (w.a + (w.b - w.a) * w.f) / (n - 1) : 1; V.pulse = act === 'work' && !m.flow ? .35 + .65 * k : 0; st.at = { ...w, k, i: near(w) }; V.draw(); o.tick?.(st.at); };
  const size = () => { const w = c.clientWidth, h = c.clientHeight; if (w && h && (w !== V.fw || h !== V.fh)) { V.fw = w; V.fh = h; if (!st.free) { fit(id, V, w, h, o.side); V.cam.yaw += st.turn; } } return !!(w && h); };
  const seen = () => { const r = c.getBoundingClientRect(); return !document.hidden && r.bottom > 0 && r.top < innerHeight; };
  const loop = now => { if (st.stop) return; if (!c.isConnected) return api.stop(); const was = V.fw; if (seen() && size()) { if (last && !st.pause) st.t += Math.min(.1, (now - last) / 1000) * st.speed; if (!st.pause || !st.at || V.fw !== was) show(); } last = now; raf = requestAnimationFrame(loop); };
  const once = () => { if (st.stop || !c.isConnected || !size()) return; dress(); show(); if (o.still) V.free(); }; // a still picture keeps nothing on the graphics chip
  const api = { view: V, canvas: c, st, stop() { st.stop = 1; cancelAnimationFrame(raf); ro?.disconnect(); V.free(); }, look(l) { st.look = l; dress(); show(); }, show, go(i) { st.t = timeOf(m, i); if (!st.stop) show(); }, turn(d) { st.turn = d; api.refit(); }, refit() { st.free = 0; V.fw = 0; size(); show(); } };
  need().then(() => { if (st.stop) return; if (!quiet()) { dress(); o.ready?.(); raf = requestAnimationFrame(loop); return; } queue.push(() => { once(); o.ready?.(); if (st.stop) return; ro = new ResizeObserver(() => { if (!c.isConnected) return ro.disconnect(); if (V.fw !== c.clientWidth || V.fh !== c.clientHeight) once(); }); ro.observe(c); }); pump(); }).catch(err => { o.fail?.(err); });
  return api; }
window.STAGE = { figure, HUE, props, fit, need, timeOf, tint, when, poseAt: (id, t, side) => at(move(id, side), t), keys: (id, side) => keysOf(move(id, side)), move: (id, side) => move(id, side)?.m,
  // Which pose is showing at this second: i counts from 0, n is how many there are, dir as in when().
  stepOf: (id, t) => { const m = M()[id], w = when(m, t); return { i: near(w), n: m.k.length, dir: w.dir }; } };
}
