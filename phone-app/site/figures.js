// Moving exercise drawings. A side-view figure with fixed limb lengths, drawn from joint angles.
// Angles in degrees: 0 points right, 90 points down, 180 left, 270 up.
// Pose: hip [x,y], low/up = lower and upper spine, head, then near (n) and far (f) limbs:
// nu/nl = upper arm / lower arm, nt/ns/nf = thigh / shin / foot. Far limbs copy near ones when left out.
// hands / nfoot / ffoot = a fixed point the hands or a foot must stay on; the elbow or knee then bends to fit.
{
const L = { low: 24, up: 24, neck: 17, ua: 23, la: 23, th: 34, sh: 34, ft: 11 };
const rad = a => a * Math.PI / 180;
const go = (p, a, l) => [p[0] + Math.cos(rad(a)) * l, p[1] + Math.sin(rad(a)) * l];

// Two-part limb from root to target: returns the middle joint and the end.
function reach(r, t, l1, l2, sign) {
  let dx = t[0] - r[0], dy = t[1] - r[1], d = Math.hypot(dx, dy) || 1; const m = Math.min(d, l1 + l2 - 0.01);
  dx /= d; dy /= d; const a = (l1 * l1 - l2 * l2 + m * m) / (2 * m), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * sign;
  return [[r[0] + dx * a + dy * h, r[1] + dy * a - dx * h], [r[0] + dx * m, r[1] + dy * m]];
}
function joints(p) {
  const g = k => p[k] ?? p['n' + k.slice(1)];
  const j = { hip: p.hip };
  j.mid = go(j.hip, p.low, L.low);
  j.sho = go(j.mid, p.up, L.up);
  j.head = go(j.sho, p.head ?? p.up, L.neck);
  for (const s of ['n', 'f']) {
    j[s + 'el'] = go(j.sho, g(s + 'u'), L.ua);
    j[s + 'wr'] = go(j[s + 'el'], g(s + 'l'), L.la);
    j[s + 'kn'] = go(j.hip, g(s + 't'), L.th);
    j[s + 'an'] = go(j[s + 'kn'], g(s + 's'), L.sh);
    if (p.hands) [j[s + 'el'], j[s + 'wr']] = reach(j.sho, p.hands, L.ua, L.la, p.elbow ?? -1);
    const foot = p[s + 'foot']; if (foot) [j[s + 'kn'], j[s + 'an']] = reach(j.hip, foot, L.th, L.sh, 1);
    j[s + 'to'] = go(j[s + 'an'], g(s + 'f'), L.ft);
  }
  return j;
}
const mix = (a, b, t) => {
  const o = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const full = (q, k) => q[k] ?? (k[0] === 'f' ? q['n' + k.slice(1)] : k === 'head' ? q.up : 0);
    if (Array.isArray(a[k])) o[k] = [0, 1].map(i => a[k][i] + (b[k][i] - a[k][i]) * t);
    else o[k] = full(a, k) + (full(b, k) - full(a, k)) * t;
  }
  return o;
};

// floor sits at y=140
const stand = { hip: [100, 72], low: 270, up: 270, nu: 90, nl: 88, nt: 90, ns: 90, nf: 0 };
const supine = { hip: [112, 133], low: 180, up: 180, head: 180, nu: 8, nl: 8, nt: 300, ns: 62, nf: 0 };
const fours = { hip: [92, 104], low: 346, up: 346, head: 350, nu: 90, nl: 90, nt: 90, ns: 180, nf: 180 };
const F = {
  wall_slide: { a: { ...stand, hip: [96, 72], nu: 20, nl: 285, fu: 20, fl: 285 }, b: { ...stand, hip: [96, 72], nu: 310, nl: 300 }, wall: 134, hot: ['nu', 'up'] },
  wall_press: { a: { ...stand, hip: [98, 72], nu: 90, nl: 0, fu: 92, fl: 88 }, b: { ...stand, hip: [100, 72], low: 272, nu: 86, nl: 0, fu: 92, fl: 88 }, wall: 126, hot: ['nu'], push: 1 },
  band_row: { a: { ...stand, hip: [84, 72], nu: 25, nl: 0, fu: 25, fl: 0 }, b: { ...stand, hip: [84, 72], nu: 125, nl: 5, fu: 125, fl: 5 }, band: [178, 58], hot: ['nu', 'up'] },
  light_raise: { a: { ...stand }, b: { ...stand, nu: 352, nl: 352 }, bell: 1, hot: ['nu'] },
  push_up_incline: { a: { hip: [88.9, 84.8], low: 313.6, up: 313.6, nt: 133.6, ns: 133.6, nf: 40, nfoot: [42, 134], ffoot: [42, 134], hands: [146, 86] }, b: { hip: [97, 94], low: 324, up: 324, nt: 144, ns: 144, nf: 40, nfoot: [42, 134], ffoot: [42, 134], hands: [146, 86] }, box: [140, 88, 40], hot: ['nu', 'up'] },
  chin_tuck: { a: { ...stand, hip: [96, 104], nt: 0, ns: 90, nu: 80, nl: 20, head: 305 }, b: { ...stand, hip: [96, 104], nt: 0, ns: 90, nu: 80, nl: 20, head: 262 }, chair: [84, 104], hot: ['head'] },
  chair_extension: { a: { ...stand, hip: [100, 104], nt: 0, ns: 90, low: 268, up: 282, head: 290, nu: 330, nl: 200 }, b: { ...stand, hip: [100, 104], nt: 0, ns: 90, low: 264, up: 236, head: 228, nu: 282, nl: 150 }, chair: [88, 104], hot: ['up'] },
  bird_dog: { a: { ...fours }, b: { ...fours, nu: 352, nl: 350, ft: 176, fs: 178, ff: 130, fu: 88, fl: 88 }, hot: ['low', 'ft'] },
  cat_camel: { a: { ...fours, low: 332, up: 6, head: 44, hands: [138, 137] }, b: { ...fours, low: 6, up: 332, head: 316, hands: [138, 137] }, hot: ['low', 'up'] },
  rock_back: { a: { ...fours, hands: [139, 137] }, b: { hip: [72, 116], low: 350, up: 8, head: 14, nt: 40, ns: 180, nf: 180, hands: [150, 137] }, hot: ['low', 'up'] },
  glute_bridge: { a: { ...supine, hip: [112, 131], nfoot: [144, 137], ffoot: [144, 137] }, b: { ...supine, hip: [116, 112], low: 154, up: 160, head: 178, nu: 14, nl: 4, nfoot: [144, 137], ffoot: [144, 137] }, hot: ['nt', 'low'] },
  dead_bug: { a: { ...supine, nu: 270, nl: 270, nt: 272, ns: 0, nf: 300 }, b: { ...supine, nu: 200, nl: 196, fu: 270, fl: 270, nt: 272, ns: 0, nf: 300, ft: 338, fs: 352, ff: 300 }, hot: ['low'] },
  hip_hinge: { a: { ...stand, nfoot: [96, 137], ffoot: [96, 137] }, b: { hip: [80, 80], low: 332, up: 332, head: 332, nu: 90, nl: 90, nf: 0, nfoot: [96, 137], ffoot: [96, 137] }, bell: 1, hot: ['nt', 'low'] },
  sit_to_stand: { a: { hip: [78, 104], low: 292, up: 292, nu: 40, nl: 330, nf: 0, nfoot: [112, 137], ffoot: [112, 137] }, b: { ...stand, hip: [108, 71], nu: 60, nl: 330, nfoot: [112, 137], ffoot: [112, 137] }, chair: [66, 104], hot: ['nt'] },
  wall_sit: { a: { hip: [62, 100], low: 270, up: 270, nu: 80, nl: 60, nt: 8, ns: 92, nf: 0 }, b: { hip: [62, 106], low: 270, up: 270, nu: 80, nl: 50, nt: 0, ns: 90, nf: 0 }, wall: 48, hot: ['nt'] },
  split_squat: { a: { hip: [98, 80], low: 270, up: 270, nu: 90, nl: 88, nf: 0, ff: 50, nfoot: [126, 137], ffoot: [66, 132] }, b: { hip: [97, 98], low: 272, up: 272, nu: 90, nl: 88, nf: 0, ff: 50, nfoot: [126, 137], ffoot: [66, 132] }, bell: 1, hot: ['nt'] },
  hip_flexor_stretch: { a: { hip: [96, 102], low: 270, up: 270, nu: 60, nl: 40, nf: 0, nfoot: [130, 137], ft: 93, fs: 177, ff: 178 }, b: { hip: [108, 105], low: 266, up: 268, nu: 60, nl: 40, nf: 0, nfoot: [130, 137], ft: 114, fs: 177, ff: 178 }, hot: ['ft'] },
  step_up: { a: { hip: [88, 72], low: 284, up: 280, nu: 110, nl: 60, nf: 0, nfoot: [116, 121], ffoot: [84, 137], ff: 0 }, b: { hip: [116, 54], low: 270, up: 270, nu: 90, nl: 70, nf: 0, nfoot: [116, 121], ffoot: [108, 119], ff: 0 }, box: [98, 124, 52], hot: ['nt'] },
  calf_raise: { a: { ...stand }, b: { ...stand, hip: [101, 63], nf: 52 }, hot: ['ns'], lift: 1 },
  heel_hold: { a: { ...stand, hip: [101, 66], nf: 40 }, b: { ...stand, hip: [101, 64], nf: 48 }, hot: ['ns'], lift: 1 },
  heel_dig: { a: { ...supine, hip: [104, 133], nfoot: [158, 134], ffoot: [158, 134], nf: 290, ff: 290 }, b: { ...supine, hip: [104, 132], nfoot: [157, 136], ffoot: [157, 136], nf: 290, ff: 290 }, hot: ['nt'] },
  thigh_squeeze: { a: { ...supine, hip: [104, 133], nt: 352, ns: 8, nf: 285, ft: 312, fs: 60, ff: 0 }, b: { ...supine, hip: [104, 133], nt: 0, ns: 0, nf: 275, ft: 312, fs: 60, ff: 0 }, hot: ['nt'] },
  wrist_hold: { a: { hip: [66, 104], low: 280, up: 280, nu: 58, nl: 0, fu: 20, fl: 24, nt: 0, ns: 90, nf: 0, grip: 0 }, b: { hip: [66, 104], low: 280, up: 280, nu: 58, nl: 0, fu: 22, fl: 26, nt: 0, ns: 90, nf: 0, grip: -4 }, chair: [54, 104], table: [86, 88, 24], hand: 1, still: 1, hot: ['nl'] },
  head_turns: { top: 'turn' }, hip_push: { front: 'hip' },
  calf_stretch: { a: { hip: [92, 80], low: 296, up: 296, hands: [150, 50], nf: 0, ff: 0, nfoot: [112, 137], ffoot: [52, 137] }, b: { hip: [98, 82], low: 296, up: 296, hands: [150, 50], nf: 0, ff: 0, nfoot: [112, 137], ffoot: [52, 137] }, wall: 154, hot: ['fs'] },
  knee_to_wall: { a: { hip: [88, 80], low: 280, up: 280, hands: [135, 52], nf: 0, ff: 40, nfoot: [112, 137], ffoot: [58, 132] }, b: { hip: [99, 95], low: 280, up: 280, hands: [135, 52], nf: 0, ff: 40, nfoot: [112, 137], ffoot: [58, 132] }, wall: 139, hot: ['ns'] },
  balance: { a: { ...stand, nu: 70, nl: 60, ft: 62, fs: 118, ff: 40 }, b: { ...stand, hip: [101, 72], low: 272, nu: 52, nl: 42, ft: 56, fs: 114, ff: 36 }, hot: ['ns'] },
  walk: { a: { ...stand, nt: 66, ns: 82, nf: 350, ft: 108, fs: 126, ff: 40, nu: 116, nl: 92, fu: 62, fl: 40 }, b: { ...stand, nt: 108, ns: 126, nf: 40, ft: 66, fs: 82, ff: 350, nu: 62, nl: 40, fu: 116, fl: 92 }, hot: ['nt', 'ft'] },
  arm_reach: { a: { ...stand }, b: { ...stand, nu: 272, nl: 272, fu: 90, fl: 88 }, hot: ['nu'] },
  leg_raise_lying: { a: { ...supine, nt: 2, ns: 2, nf: 280 }, b: { ...supine, nt: 304, ns: 304, nf: 215, ft: 2, fs: 2, ff: 280 }, hot: ['nt'] },
  pillow_squeeze: { a: { ...supine, hip: [112, 131], nfoot: [144, 137], ffoot: [144, 137], pil: 12 }, b: { ...supine, hip: [112, 131], nfoot: [144, 137], ffoot: [144, 137], pil: 8 }, pillow: 1, hot: ['nt'] },
  sole_stretch: { a: { hip: [56, 104], low: 300, up: 318, head: 318, nfoot: [98, 97], ft: 0, fs: 90, nf: 345, ff: 0, hands: [109, 93], elbow: 1 }, b: { hip: [56, 104], low: 300, up: 314, head: 314, nfoot: [98, 97], ft: 0, fs: 90, nf: 285, ff: 0, hands: [102, 86], elbow: 1 }, chair: [46, 104], hot: ['nf'] },
  wrist_lower: { a: { hip: [66, 104], low: 280, up: 280, nu: 58, nl: 0, fu: 58, fl: 0, nt: 0, ns: 90, nf: 0, grip: -38 }, b: { hip: [66, 104], low: 280, up: 280, nu: 58, nl: 0, fu: 58, fl: 0, nt: 0, ns: 90, nf: 0, grip: 48 }, chair: [54, 104], table: [86, 88, 24], hand: 1, hot: ['nl'] },
  arm_turnout: { top: 1 },
  ball_wall: { a: { hip: [70, 74], low: 270, up: 268, nu: 90, nl: 70, nf: 0, nfoot: [92, 137], ffoot: [92, 137] }, b: { hip: [70, 83], low: 270, up: 268, nu: 90, nl: 70, nf: 0, nfoot: [92, 137], ffoot: [92, 137] }, wall: 48, ball: [57, 42, 7], hot: ['up'] },
  ball_low: { a: { hip: [70, 88], low: 276, up: 276, nu: 84, nl: 40, nf: 0, nfoot: [98, 137], ffoot: [98, 137] }, b: { hip: [70, 96], low: 276, up: 276, nu: 84, nl: 40, nf: 0, nfoot: [98, 137], ffoot: [98, 137] }, wall: 50, ball: [58, 94, 7], hot: ['low'] },
  ball_chest: { a: { ...stand, hip: [104, 72], low: 272, up: 274, nu: 60, nl: 300, fu: 92, fl: 88 }, b: { ...stand, hip: [104, 72], low: 272, up: 274, nu: 10, nl: 292, fu: 92, fl: 88 }, wall: 130, ball: [121, 36, 7], hot: ['up'] },
  roll_back: { a: { hip: [112, 121], low: 184, up: 180, head: 186, nu: 214, nl: 150, nf: 0, nfoot: [146, 137], ffoot: [146, 137] }, b: { hip: [122, 120], low: 186, up: 178, head: 184, nu: 214, nl: 150, nf: 0, nfoot: [146, 137], ffoot: [146, 137] }, ball: [82, 131, 9], hot: ['up'] },
  roll_thigh: { a: { hip: [96, 114], low: 356, up: 354, head: 344, nt: 178, ns: 172, nf: 150, hands: [156, 137], elbow: 1 }, b: { hip: [106, 114], low: 356, up: 354, head: 344, nt: 178, ns: 172, nf: 150, hands: [160, 137], elbow: 1 }, ball: [84, 128, 11], hot: ['nt'] },
  roll_leg: { a: { hip: [62, 122], low: 292, up: 288, nt: 355, ns: 4, nf: 290, hands: [38, 137], elbow: 1 }, b: { hip: [74, 122], low: 288, up: 284, nt: 355, ns: 4, nf: 290, hands: [42, 137], elbow: 1 }, ball: [118, 130, 9], hot: ['ns'] },
  ball_foot: { a: { hip: [78, 104], low: 274, up: 274, nu: 70, nl: 20, nf: 0, ff: 0, nfoot: [108, 127], ffoot: [98, 137] }, b: { hip: [78, 104], low: 274, up: 274, nu: 70, nl: 20, nf: 0, ff: 0, nfoot: [120, 127], ffoot: [98, 137] }, chair: [66, 104], ball: [118, 135, 5], hot: ['nf'] },
  press_traps: { a: { ...stand, hip: [96, 104], nt: 0, ns: 90, nf: 0, head: 268, nu: 335, nl: 176, fu: 80, fl: 20 }, b: { ...stand, hip: [96, 104], nt: 0, ns: 90, nf: 0, head: 292, nu: 335, nl: 176, fu: 80, fl: 20 }, chair: [84, 104], hot: ['up'] },
  forearm_press: { a: { hip: [66, 104], low: 280, up: 280, nu: 58, nl: 0, fu: 38, fl: 60, nt: 0, ns: 90, nf: 0 }, b: { hip: [66, 104], low: 280, up: 280, nu: 58, nl: 0, fu: 28, fl: 54, nt: 0, ns: 90, nf: 0 }, chair: [54, 104], table: [86, 88, 34], hot: ['nl'] },
  doorway: { a: { ...stand, hip: [110, 72], nu: 232, nl: 262, fu: 90, fl: 88, ft: 98, fs: 98 }, b: { ...stand, hip: [118, 73], low: 274, up: 272, nu: 188, nl: 276, fu: 90, fl: 88, ft: 116, fs: 110, nt: 84, ns: 92 }, wall: 112, hot: ['up'] },
  ham_stretch: { a: { ...supine, nt: 282, ns: 20, nf: 300, ft: 2, fs: 2, ff: 280, hands: [114, 112], elbow: -1 }, b: { ...supine, nt: 278, ns: 296, nf: 210, ft: 2, fs: 2, ff: 280, hands: [114, 112], elbow: -1 }, hot: ['nt'] },
  quad_stretch: { a: { ...stand, ft: 90, fs: 90, ff: 0, nt: 92, ns: 170, nf: 250, hands: [70, 78], elbow: -1, fu: 90, fl: 88 }, b: { ...stand, ft: 90, fs: 90, ff: 0, nt: 94, ns: 244, nf: 330, hands: [84, 72], elbow: -1, fu: 90, fl: 88 }, hot: ['nt'] },
  knee_hug: { a: { ...supine, nt: 296, ns: 60, nf: 0, ft: 2, fs: 2, ff: 280, hands: [118, 104], elbow: -1 }, b: { ...supine, nt: 246, ns: 30, nf: 330, ft: 2, fs: 2, ff: 280, hands: [104, 104], elbow: -1 }, hot: ['low'] },
  overhead_press: { a: { ...stand, nu: 62, nl: 286, fu: 90, fl: 88 }, b: { ...stand, nu: 276, nl: 272, fu: 90, fl: 88 }, bell: 1, hot: ['nu'] },
  neck_tilt: { front: 'neck' }, cross_body: { front: 'cross' },
  heel_slide: { a: { ...supine, nt: 2, ns: 2, nf: 280, ft: 2, fs: 2, ff: 280 }, b: { ...supine, nt: 300, ns: 60, nf: 350, ft: 2, fs: 2, ff: 280 }, hot: ['nt'] },
};

const NS = 'http://www.w3.org/2000/svg';
const el = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };

// Draws figure `id` into `box`; returns {stop, frame}. Holds still at the working position when motion is off.
function figure(box, id, opts = {}) {
  const f = F[id]; box.replaceChildren(); if (!f) return { stop() {}, frame() {} };
  const s = el('svg', { viewBox: '0 -24 200 170', class: 'fig', 'aria-hidden': 'true' });
  if (f.top) return fromAbove(box, s, opts, f.top); if (f.front) return fromFront(box, s, opts, f.front);
  s.append(el('line', { x1: 6, x2: 194, y1: 140, y2: 140, class: 'floor' }));
  if (f.wall) s.append(el('line', { x1: f.wall, x2: f.wall, y1: -8, y2: 140, class: 'floor' }));
  if (f.box) s.append(el('rect', { x: f.box[0], y: f.box[1], width: f.box[2], height: 140 - f.box[1], rx: 3, class: 'prop' }));
  if (f.chair) { const [x, y] = f.chair; s.append(el('path', { d: `M${x - 14} ${y - 34}V140M${x - 14} ${y + 7}H${x + 26}V140`, class: 'chair' })); }
  if (f.table) { const [x, y, w] = f.table; s.append(el('path', { d: `M${x - 4} ${y}H${x + w}M${x + 2} ${y}V140`, class: 'chair' })); }
  if (f.ball) s.append(el('circle', { cx: f.ball[0], cy: f.ball[1], r: f.ball[2], class: 'bell' }));
  const pillow = f.pillow && el('ellipse', { ry: 9, class: 'bell' }), hand = f.hand && el('line', { class: 'limb' });
  const band = f.band && el('line', { class: 'band' }); if (band) s.append(band);
  const parts = {};
  const order = ['fu', 'fl', 'ft', 'fs', 'ff', 'low', 'up', 'nt', 'ns', 'nf', 'nu', 'nl'];
  for (const k of order) { const p = el('line', { class: 'limb' + (k[0] === 'f' ? ' far' : '') + (/low|up$/.test(k) && k !== 'nu' ? ' trunk' : '') + (f.hot?.includes(k) ? ' hot' : '') }); parts[k] = p; }
  for (const k of ['fu', 'fl', 'ft', 'fs', 'ff']) s.append(parts[k]);
  if (pillow) s.append(pillow);
  for (const k of ['low', 'up', 'nt', 'ns', 'nf']) s.append(parts[k]);
  const head = el('circle', { r: 9.5, class: 'headc' + (f.hot?.includes('head') ? ' hot' : '') }); s.append(head);
  for (const k of ['nu', 'nl']) s.append(parts[k]);
  if (hand) s.append(hand);
  const bell = (f.bell || f.hand && !f.still) && el('circle', { r: 5, class: 'bell' }); if (bell) s.append(bell);
  box.append(s);
  const line = (e, a, b) => { e.setAttribute('x1', a[0]); e.setAttribute('y1', a[1]); e.setAttribute('x2', b[0]); e.setAttribute('y2', b[1]); };
  const frame = t => {
    const p = mix(f.a, f.b, t), j = joints(p);
    line(parts.low, j.hip, j.mid); line(parts.up, j.mid, j.sho);
    for (const n of ['n', 'f']) {
      line(parts[n + 'u'], j.sho, j[n + 'el']); line(parts[n + 'l'], j[n + 'el'], j[n + 'wr']);
      line(parts[n + 't'], j.hip, j[n + 'kn']); line(parts[n + 's'], j[n + 'kn'], j[n + 'an']); line(parts[n + 'f'], j[n + 'an'], j[n + 'to']);
    }
    head.setAttribute('cx', j.head[0]); head.setAttribute('cy', j.head[1]);
    if (pillow) { pillow.setAttribute('cx', j.nkn[0]); pillow.setAttribute('cy', j.nkn[1] + 2); pillow.setAttribute('rx', p.pil); }
    const end = hand ? go(j.nwr, p.grip, 11) : j.nwr; if (hand) line(hand, j.nwr, end);
    if (bell) { bell.setAttribute('cx', end[0]); bell.setAttribute('cy', end[1] + (hand ? 0 : 3)); }
    if (band) line(band, j.nwr, f.band);
  };
  return play(s, frame, opts);
}
// Seen from the front: a neck tilt, or one arm drawn across the chest.
function fromFront(box, s, opts, kind) {
  const line = (a, b, c) => { const l = el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: c }); s.append(l); return l; }, set = (l, a, b) => { l.setAttribute('x1', a[0]); l.setAttribute('y1', a[1]); l.setAttribute('x2', b[0]); l.setAttribute('y2', b[1]); };
  line([84, 44], [116, 44], 'limb trunk'); line([100, 46], [100, 104], 'limb trunk'); const wide = kind === 'hip', leg = 'limb' + (wide ? ' hot' : ''); line([93, 106], [wide ? 78 : 90, 140], leg); line([107, 106], [wide ? 122 : 110, 140], leg);
  const neck = line([100, 42], [100, 26], 'limb' + (kind === 'neck' ? ' hot' : '')), head = el('circle', { r: 12, class: 'headc' }); s.append(head);
  if (kind !== 'cross') { line([82, 46], [76, 98], 'limb'); line([118, 46], [124, 98], 'limb'); }
  const push = wide && [[-1, 66], [1, 134]].map(([d, x]) => { const p = el('path', { d: `M${x} 134h${d * 16}m${-d * 6} -6l${d * 6} 6l${-d * 6} 6`, class: 'band' }); s.append(p); return p; });
  const arm = kind === 'cross' && [line([84, 48], [84, 90], 'limb hot'), line([84, 90], [84, 100], 'limb hot'), line([118, 48], [124, 74], 'limb'), line([124, 74], [110, 64], 'limb')];
  const note = el('text', { x: 100, y: -12, 'text-anchor': 'middle', style: 'font:600 11px system-ui;fill:currentColor;opacity:.75' }); note.textContent = 'Seen from the front'; s.append(note); box.append(s);
  return play(s, t => { const a = 270 + (kind === 'neck' ? 34 * t : 0), n = go([100, 42], a, 17), h = go([100, 42], a, 27); set(neck, [100, 42], n); head.setAttribute('cx', h[0]); head.setAttribute('cy', h[1]);
    if (push) for (const p of push) p.style.opacity = .35 + .65 * t;
    if (arm) { const el1 = [84 + 34 * t, 86 - 28 * t], wr = go(el1, 80 - 78 * t, 23); set(arm[0], [84, 48], el1); set(arm[1], el1, wr); set(arm[2], [118, 48], [132, 72 - 2 * t]); set(arm[3], [132, 72 - 2 * t], [116 - 2 * t, 78 - 18 * t]); } }, opts);
}
// Seen from above: elbows stay at the sides, forearms open outward.
function fromAbove(box, s, opts, kind) {
  const line = (a, b, c) => el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: c }), E = [[54, 84], [146, 84]];
  s.append(line([62, 80], [138, 80], 'limb trunk'), line([62, 80], E[0], 'limb'), line([138, 80], E[1], 'limb'), el('circle', { cx: 100, cy: 76, r: 15, class: 'headc' }), ...(kind === 'turn' ? [] : [line([100, 60], [100, 56], 'limb')]));
  if (kind === 'turn') { const nose = line([100, 60], [100, 50], 'limb hot'), n2 = el('text', { x: 100, y: 128, 'text-anchor': 'middle', style: 'font:600 11px system-ui;fill:currentColor;opacity:.75' }); n2.textContent = 'Seen from above'; s.append(nose, n2); box.append(s); return play(s, t => { const a = 270 + 55 * Math.sin((t - .5) * Math.PI), p = go([100, 76], a, 14), q = go([100, 76], a, 27); nose.setAttribute('x1', p[0]); nose.setAttribute('y1', p[1]); nose.setAttribute('x2', q[0]); nose.setAttribute('y2', q[1]); }, opts); }
  const arms = E.map(e => { const l = line(e, e, 'limb hot'); s.append(l); return l; }), note = el('text', { x: 100, y: 128, 'text-anchor': 'middle', style: 'font:600 11px system-ui;fill:currentColor;opacity:.75' }); note.textContent = 'Seen from above';
  s.append(note); box.append(s);
  return play(s, t => arms.forEach((l, i) => { const p = go(E[i], 270 + (i ? 1 : -1) * 58 * t, 46); l.setAttribute('x2', p[0]); l.setAttribute('y2', p[1]); }), opts);
}
function play(s, frame, opts) {
  let id2 = 0; const still = opts.still || matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) frame(opts.at ?? 1);
  else {
    const T = opts.period || 3600, t0 = performance.now();
    const tick = now => { if (!s.isConnected) return; const c = ((now - t0) % T) / T; frame(0.5 - 0.5 * Math.cos(c * 2 * Math.PI)); id2 = requestAnimationFrame(tick); };
    frame(0); id2 = requestAnimationFrame(tick);
  }
  return { stop: () => cancelAnimationFrame(id2), frame };
}
window.FIG = { figure, ids: Object.keys(F) };
}
