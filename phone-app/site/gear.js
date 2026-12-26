// The gym: every shape a move can hold, sit on, hang from or pull, worked out in metres. No files, no pictures: all of it is made here from round and flat pieces.
// GEAR.mesh(name) gives the points of a fixed shape ('dumbbell:6'), GEAR.cord(p) those of a band or rope as it hangs right now, GEAR.hang(a, b, length) the line it hangs along.
// A point: place (3 numbers), slope (3 small ones), colour and stuff (4 bytes). Stuff 0 takes its colour from the drawing call. STUFF names what a surface is made of; shaders.js says how each one looks.
{
const { PI, sin, cos, abs, min, max, sqrt, hypot, cbrt } = Math, TAU = PI * 2;
const STUFF = { plain: 0, rubber: 1, chrome: 2, knurl: 3, iron: 4, vinyl: 5, paint: 6, band: 7, wood: 8, foam: 9, cloth: 10, board: 11, mat: 12 };
const INKS = { rubber: '#363b47', steel: '#d3d8e2', iron: '#3a404d', pad: '#414b70', base: '#262b39', frame: '#8b94ac', dark: '#4b5367', accent: '#5b7cff', band: '#ff7a45', web: '#3a4056' };
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = a => hypot(...a), norm = a => mul(a, 1 / (len(a) || 1));
// Frames: how a piece is turned (three axes) and where it sits.
const AT = (p = [0, 0, 0], m = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) => ({ p, m }), go = (f, v) => add(f.p, add(add(mul(f.m[0], v[0]), mul(f.m[1], v[1])), mul(f.m[2], v[2]))), dir = (f, v) => add(add(mul(f.m[0], v[0]), mul(f.m[1], v[1])), mul(f.m[2], v[2]));
const LIE = [[0, -1, 0], [1, 0, 0], [0, 0, 1]]; // a shape made standing, laid along x
const tilt = a => { const c = cos(a), s = sin(a); return [[1, 0, 0], [0, c, s], [0, -s, c]]; }; // turned about x

function maker() {
  const P = [], N = [], C = [], I = []; let ink = [255, 255, 255, 0];
  const M = { P, N, C, I, paint(c, s) { ink = [...rgb(c), STUFF[s] ?? 0]; return M; }, pt(f, p, n) { P.push(...go(f, p)); N.push(...norm(dir(f, n))); C.push(...ink); return P.length / 3 - 1; }, tri(a, b, c) { I.push(a, b, c); },
    // A turned shape round the y axis. prof: [radius, height] from the bottom up; corners sharper than about 40 degrees stay sharp. form(angle): how far out the edge is there (six sides, for example).
    turn(f, prof, seg = 32, form = null) {
      const S = prof.length - 1, slope = i => norm([prof[i + 1][1] - prof[i][1], prof[i][0] - prof[i + 1][0], 0]), sl = [...Array(S).keys()].map(slope), F = a => form ? form(a) : 1;
      for (let i = 0; i < S; i++) { const n0 = i && dot(sl[i - 1], sl[i]) > .77 ? norm(add(sl[i - 1], sl[i])) : sl[i], n1 = i < S - 1 && dot(sl[i + 1], sl[i]) > .77 ? norm(add(sl[i + 1], sl[i])) : sl[i], b = P.length / 3;
        for (let j = 0; j <= seg; j++) { const a = j / seg * TAU, c = cos(a), s = sin(a), k = F(a), d = form ? (F(a + .01) - F(a - .01)) / .02 / k : 0, out = [c + d * s, 0, s - d * c]; for (const [q, n] of [[prof[i], n0], [prof[i + 1], n1]]) M.pt(f, [q[0] * k * c, q[1], q[0] * k * s], [out[0] * n[0], n[1], out[2] * n[0]]); }
        for (let j = 0; j < seg; j++) { const q = b + j * 2; M.tri(q, q + 1, q + 3); M.tri(q, q + 3, q + 2); } }
      return M; },
    // A block with rounded edges: k = its size, r = how round.
    block(f, k, r = .006, n = 3) { soft(n, (g, s) => M.pt(f, [0, 1, 2].map(i => s[i] * (k[i] / 2 - r) + g[i] * r), g), M.tri); return M; },
    // A round pipe along a line of points. r: thickness, or one for each point. ends: closed with a small dome.
    pipe(f, pts, r, seg = 12, ends = 1) { sweep(pts, r, seg, 1, null, ends, (p, n) => M.pt(f, p, n), M.tri); return M; },
    done() { const n = P.length / 3, b = new ArrayBuffer(n * 20), F = new Float32Array(b), B = new Int8Array(b), U = new Uint8Array(b); for (let i = 0; i < n; i++) { F.set([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], i * 5); for (let j = 0; j < 3; j++) B[i * 20 + 12 + j] = Math.round(N[i * 3 + j] * 127); U.set(C.slice(i * 4, i * 4 + 4), i * 20 + 16); } return { v: b, i: n > 65535 ? new Uint32Array(I) : new Uint16Array(I), n: I.length }; } };
  return M;
}
// The points of a rounded block: put(slope, which corner) for every point, tri for every triangle. Flat faces lie between the corners.
function soft(n, put, tri) {
  const la = [], lo = []; for (const h of [0, 1]) for (let i = 0; i <= n; i++) la.push([(h + i / n) * PI / 2, h ? -1 : 1]); for (let q = 0; q < 4; q++) for (let i = 0; i <= n; i++) lo.push([(q + i / n) * PI / 2, q < 1 || q > 2 ? 1 : -1, q < 2 ? 1 : -1]);
  const W = lo.length, id = la.map(([t, sy]) => lo.map(([a, sx, sz]) => put([sin(t) * cos(a), cos(t), sin(t) * sin(a)], [sx, sy, sz]))); for (let i = 0; i < la.length - 1; i++) for (let j = 0; j < W; j++) { const k = (j + 1) % W; tri(id[i][j], id[i][k], id[i + 1][k]); tri(id[i][j], id[i + 1][k], id[i + 1][j]); }
  for (const [r, up] of [[0, 1], [la.length - 1, 0]]) { const c = [0, 1, 2, 3].map(q => id[r][q * (n + 1)]); if (up) { tri(c[0], c[2], c[1]); tri(c[0], c[3], c[2]); } else { tri(c[0], c[1], c[2]); tri(c[0], c[2], c[3]); } }
}
// A pipe or a flat strap along a line. flat: 1 round, less = flatter, across: which way its wide side goes at each point.
function sweep(pts, r, seg, flat, across, ends, put, tri, loop) {
  const n = pts.length, R = i => Array.isArray(r) ? r[i] : r, T = pts.map((p, i) => norm(sub(pts[loop ? (i + 1) % n : min(n - 1, i + 1)], pts[loop ? (i + n - 1) % n : max(0, i - 1)]))); let u = across?.[0] || cross(T[0], abs(T[0][1]) < .9 ? [0, 1, 0] : [1, 0, 0]); const rows = [];
  const ring = (p, u, w, r, bend = 0, t = null) => { const row = []; for (let j = 0; j < seg; j++) { const a = j / seg * TAU, c = cos(a), s = sin(a); row.push(put(add(p, add(mul(u, c * r), mul(w, s * r * flat))), add(add(mul(u, c * flat), mul(w, s)), t ? mul(t, bend) : [0, 0, 0]))); } rows.push(row); };
  for (let i = 0; i < n; i++) { u = across?.[i] || u; u = norm(sub(u, mul(T[i], dot(u, T[i])))); const w = cross(T[i], u); if (ends && !loop && !i) for (const [k, b] of [[.02, -9], [.75, -.9]]) ring(sub(pts[0], mul(T[0], R(0) * flat * sqrt(1 - k * k))), u, w, R(0) * k, b, T[0]); ring(pts[i], u, w, R(i)); if (ends && !loop && i === n - 1) for (const [k, b] of [[.75, .9], [.02, 9]]) ring(add(pts[i], mul(T[i], R(i) * flat * sqrt(1 - k * k))), u, w, R(i) * k, b, T[i]); }
  if (loop) rows.push(rows[0]); for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < seg; j++) { const k = (j + 1) % seg; tri(rows[i][j], rows[i][k], rows[i + 1][k]); tri(rows[i][j], rows[i + 1][k], rows[i + 1][j]); }
}
// A line through these points without corners.
const smooth = (pts, k = 6) => { const o = [], n = pts.length, G = i => pts[max(0, min(n - 1, i))]; for (let i = 0; i < n - 1; i++) { const [a, b, c, d] = [G(i - 1), G(i), G(i + 1), G(i + 2)]; for (let j = 0; j < k; j++) { const t = j / k, t2 = t * t, t3 = t2 * t; o.push([0, 1, 2].map(x => .5 * (2 * b[x] + (c[x] - a[x]) * t + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * t2 + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * t3))); } } o.push(pts[n - 1]); return o; };
// Corners of a frame made of pipe: each bend gets this radius.
const bent = (pts, r = .04, k = 5) => { const o = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) { const a = pts[i - 1], b = pts[i], c = pts[i + 1], u = sub(a, b), w = sub(c, b), q = min(r, len(u) * .48, len(w) * .48), s = add(b, mul(norm(u), q)), e = add(b, mul(norm(w), q)); for (let j = 0; j <= k; j++) { const t = j / k; o.push(add(add(mul(s, (1 - t) ** 2), mul(b, 2 * t * (1 - t))), mul(e, t * t))); } } o.push(pts.at(-1)); return o; };

const HEX = a => { let s = 0; for (const k of [0, 1, 2]) s += abs(cos(a - k * PI / 3)) ** 16; return s ** (-1 / 16); };
const SHAPES = {
  // The plain ones, one metre big: human.js stretches them. The rounded edge comes from the slope at each point.
  box() { const P = [], I = []; soft(3, (g, s) => { P.push([mul(s, .5), g]); return P.length - 1; }, (a, b, c) => I.push(a, b, c)); return plain(P, I); },
  cyl() { const P = [], I = [], K = 36, rows = []; for (const [t, y] of [[0, .5], [30, .5], [60, .5], [90, .5], [90, -.5], [120, -.5], [150, -.5], [180, -.5]]) { const a = t * PI / 180, row = []; for (let j = 0; j < K; j++) { const g = j / K * TAU; P.push([[cos(g) * .5, y, sin(g) * .5], [sin(a) * cos(g), cos(a), sin(a) * sin(g)]]); row.push(P.length - 1); } rows.push(row); }
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < K; j++) { const k = (j + 1) % K; I.push(rows[i][j], rows[i][k], rows[i + 1][k], rows[i][j], rows[i + 1][k], rows[i + 1][j]); } for (const r of [rows[0], rows.at(-1)]) for (let j = 1; j < K - 1; j++) I.push(r[0], r[j], r[j + 1]); return plain(P, I); },
  cone() { const P = [], I = [], K = 28; for (let i = 0; i < K; i++) { const a = i / K * TAU, b = (i + 1) / K * TAU, k = P.length; for (const [q, m] of [[[cos(a) * .5, -.5, sin(a) * .5], [cos(a), .5, sin(a)]], [[cos(b) * .5, -.5, sin(b) * .5], [cos(b), .5, sin(b)]], [[0, .5, 0], [cos(a), .5, sin(a)]], [[cos(a) * .5, -.5, sin(a) * .5], [0, -1, 0]], [[cos(b) * .5, -.5, sin(b) * .5], [0, -1, 0]], [[0, -.5, 0], [0, -1, 0]]]) P.push([q, m]); I.push(k, k + 1, k + 2, k + 3, k + 4, k + 5); } return plain(P, I); },
  ball() { const P = [], I = [], K = 32, M = 20; for (let j = 0; j <= M; j++) for (let i = 0; i <= K; i++) { const t = j / M * PI, a = i / K * TAU, q = [sin(t) * cos(a), cos(t), sin(t) * sin(a)]; P.push([mul(q, .5), q]); } for (let j = 0; j < M; j++) for (let i = 0; i < K; i++) { const a = j * (K + 1) + i; I.push(a, a + 1, a + K + 2, a, a + K + 2, a + K + 1); } return plain(P, I); },

  // Along x, the fist in the middle.
  dumbbell(kg) { kg = +kg || 5; const M = maker(), X = AT([0, 0, 0], LIE), small = kg <= 4, r = .0245 + .0108 * sqrt(kg), h = .034 + .0145 * sqrt(kg), g = .061, e = min(.007, h * .16);
    if (small) M.paint(INKS.dark, 'rubber').turn(X, [[.0135, -g - .004], [.0145, -g * .5], [.0155, 0], [.0145, g * .5], [.0135, g + .004]], 20);
    else M.paint(INKS.steel, 'chrome').turn(X, [[.0135, -g - .004], [.0135, -g * .86]], 20).paint(INKS.steel, 'knurl').turn(X, [[.0142, -g * .86], [.0152, -g * .45], [.0166, 0], [.0152, g * .45], [.0142, g * .86]], 20).paint(INKS.steel, 'chrome').turn(X, [[.0135, g * .86], [.0135, g + .004]], 20);
    for (const s of [-1, 1]) { const f = AT([s * (g + h / 2), 0, 0], s > 0 ? LIE : [[0, 1, 0], [-1, 0, 0], [0, 0, 1]]);
      M.paint(small ? '#6f82dd' : INKS.rubber, 'rubber').turn(f, [[.012, -h / 2 + .001], [r - e * 2.2, -h / 2], [r - e * .5, -h / 2 + e * .5], [r, -h / 2 + e * 2], [r, h / 2 - e * 2], [r - e * .5, h / 2 - e * .5], [r - e * 2.2, h / 2], [r * .62, h / 2]], 48, HEX);
      if (small) M.turn(f, [[r * .62, h / 2], [0, h / 2]], 36); else M.paint(INKS.steel, 'chrome').turn(f, [[r * .62, h / 2], [r * .62, h / 2 + .0015], [r * .54, h / 2 + .0015], [r * .52, h / 2 - .001]], 36).paint(INKS.base, 'iron').turn(f, [[r * .52, h / 2 - .001], [0, h / 2 - .001]], 36); }
    return M.done(); },

  // The grip in the middle, along x; the bell hangs down along y.
  kettlebell(kg) { kg = +kg || 12; const M = maker(), R = .0368 * cbrt(kg), cy = -(R + .064), f = AT([0, cy, 0]), prof = []; for (let i = 0; i <= 22; i++) { const t = -PI / 2 + i / 22 * PI, y = sin(t) * R; prof.push([cos(t) * R * (y > 0 ? 1 - .05 * (y / R) ** 2 : 1), y]); } const flat = -R * .86, base = prof.filter(q => q[1] > flat + .003); M.paint(INKS.iron, 'iron').turn(f, [[0, flat], [sqrt(R * R - flat * flat) - .004, flat], [sqrt(R * R - (flat + .003) ** 2), flat + .003], ...base], 40);
    const w = .062 + kg * .0006, top = R * .62, y0 = cy + R * .66, line = bent([[-top, y0, 0], [-w - .012, -.036, 0], [-w + .012, 0, 0], [w - .012, 0, 0], [w + .012, -.036, 0], [top, y0, 0]], .036, 6); M.pipe(AT(), line, line.map(p => .0162 + .0075 * max(0, min(1, (-.02 - p[1]) / .05)) ** 2), 16, 0);
    for (const s of [-1, 1]) { const a = [s * (w + .008), -.034, 0], b = [s * top, y0, 0], d = norm(sub(b, a)), p = add(a, mul(d, len(sub(b, a)) * .42)); M.paint(INKS.accent, 'paint').pipe(AT(), [sub(p, mul(d, .006)), add(p, mul(d, .006))], .0228, 18, 0); }
    for (const s of [-1, 1]) M.paint(INKS.base, 'iron').turn(AT([0, cy, s * R * .915], [[1, 0, 0], [0, 0, s], [0, -s, 0]]), [[R * .46, -.004], [R * .44, .0055], [R * .40, .0055], [R * .38, .003], [0, .003]], 32);
    return M.done(); },

  // Along x, its middle in the middle. kg counts the bar.
  barbell(L, kg) { L = +L || 1.7; kg = +kg || 40; const M = maker(), X = AT([0, 0, 0], LIE), H = L / 2, sl = min(.34, L * .19), s0 = H - sl, r = .1 + min(.125, kg * .003), side = max(0, (kg - 20) / 2), t = .022 + .0011 * min(25, max(side, 5));
    M.paint(INKS.steel, 'chrome').turn(X, [[.014, -.09], [.014, .09]], 20); for (const s of [-1, 1]) { const A = (a, b) => s > 0 ? [[.0142, a], [.0142, b]] : [[.0142, -b], [.0142, -a]]; M.paint(INKS.steel, 'knurl').turn(X, A(.09, s0 - .03), 20).paint(INKS.steel, 'chrome').turn(X, A(s0 - .03, s0), 20);
      const f = AT([s * s0, 0, 0], s > 0 ? LIE : [[0, 1, 0], [-1, 0, 0], [0, 0, 1]]); M.turn(f, [[.0142, 0], [.034, .001], [.036, .003], [.036, .014], [.034, .016], [.0252, .0165], [.0248, .02], [.0248, sl - .004], [.022, sl], [.010, sl], [.008, sl - .002], [0, sl - .002]], 28);
      let y = .019; const plate = (R, t, ring) => { M.paint(INKS.rubber, 'rubber').turn(f, [[.027, y + .004], [R * .30, y + .004], [R * .34, y + .006], [R * .70, y + .006], [R * .76, y], [R - .008, y], [R - .002, y + .003], [R, y + .008], [R, y + t - .008], [R - .002, y + t - .003], [R - .008, y + t], [R * .76, y + t]], 56); M.paint(ring, 'paint').turn(f, [[R * .76, y + t], [R * .735, y + t - .003], [R * .70, y + t - .006]], 56).paint(INKS.rubber, 'rubber').turn(f, [[R * .70, y + t - .006], [R * .34, y + t - .006]], 56).paint(INKS.steel, 'chrome').turn(f, [[R * .34, y + t - .006], [R * .33, y + t - .001], [R * .16, y + t - .001], [.027, y + t - .003]], 40); y += t + .002; };
      plate(r, t, INKS.accent); if (side > 20) plate(r, t, INKS.accent); else if (side >= 12) plate(r * .72, .026, '#ffb07a');
      M.paint(INKS.steel, 'chrome').turn(f, [[.0248, y + .004], [.034, y + .005], [.036, y + .008], [.036, y + .03], [.034, y + .033], [.0248, y + .034]], 28).paint(INKS.dark, 'paint').block(AT(go(f, [.04, y + .019, 0]), f.m), [.02, .012, .012], .004); }
    return M.done(); },

  // Top at h, long side along z, the head end at -z. back: how far that end is lifted. rack: posts with hooks behind the head, for a bar at that height.
  bench(w, h, l, back, rack) { [w, h, l, back, rack] = [w, h, l, back, rack].map(Number); const M = maker(), t = .075, z1 = l / 2, seat = back ? min(.4, l * .4) : l, zp = z1 - seat, bl = l - seat, a = back * PI / 180, low = h - t, spine = low - .035;
    const pad = (f, k) => { M.paint(INKS.pad, 'vinyl').block(AT(go(f, [0, -.026, 0]), f.m), [k[0], .052, k[1]], .021, 5).paint(INKS.base, 'iron').block(AT(go(f, [0, -t + .012, 0]), f.m), [k[0] - .014, .024, k[1] - .014], .005); }, pipe = (pts, r = .021) => M.paint(INKS.frame, 'paint').pipe(AT(), bent(pts, .045), r, 14), foot = p => M.paint(INKS.base, 'rubber').block(AT(p), [.05, .034, .06], .012);
    pad(AT([0, h, z1 - seat / 2]), [w, seat - (back ? .008 : 0)]); const up = tilt(a), mid = back ? [0, h - t / 2 + sin(a) * bl / 2, zp - cos(a) * bl / 2] : 0;
    if (back) pad(AT(add(mid, mul(up[1], t / 2)), up), [w, bl - .008]);
    const zf = z1 - .11, zb = -z1 + (back ? .16 : .11), W = w * .9 + .1; pipe([[0, spine, zf], [0, spine, zb]], .026); // the long beam, then a T-shaped foot at each end
    for (const z of [zf, zb]) { pipe([[0, spine, z], [0, .045, z + (z > 0 ? .05 : -.05)]], .024); pipe([[-W / 2, .02, z + (z > 0 ? .05 : -.05)], [W / 2, .02, z + (z > 0 ? .05 : -.05)]], .02); for (const s of [-1, 1]) foot([s * W / 2, .017, z + (z > 0 ? .05 : -.05)]); }
    if (back) { const hit = add(mid, add(mul(up[1], -t / 2 - .012), mul(up[2], -bl * .18))), z = max(zb + .03, min(zp - .06, hit[2] + .02)); for (const s of [-1, 1]) pipe([[s * .045, spine, z], [s * .045, hit[1], hit[2]]], .013); M.paint(INKS.steel, 'chrome').pipe(AT(), [[-.075, hit[1], hit[2]], [.075, hit[1], hit[2]]], .011, 14).pipe(AT(), [[-.06, low - .005, zp], [.06, low - .005, zp]], .014, 14); }
    if (rack > 0) { const x = .47, z = -z1 - .09; for (const s of [-1, 1]) { M.paint(INKS.frame, 'paint').block(AT([s * x, (rack + .12) / 2, z]), [.05, rack + .12, .05], .009).block(AT([s * x, .02, z + .02]), [.055, .04, .62], .012); M.paint(INKS.accent, 'paint').block(AT([s * x, rack - .035, z + .055]), [.045, .03, .085], .008).block(AT([s * x, rack - .012, z + .095]), [.045, .07, .014], .005); for (const q of [-.28, .32]) M.paint(INKS.base, 'rubber').block(AT([s * x, .014, z + q]), [.064, .028, .05], .009); } M.paint(INKS.frame, 'paint').block(AT([0, .16, z]), [x * 2, .045, .045], .009); }
    return M.done(); },

  // A fixed bar along x. posts: how far down the floor is, or 0 for the bar alone.
  bar(L, posts) { L = +L || 1.1; posts = +posts; const M = maker(), X = AT([0, 0, 0], LIE), h = L / 2; M.paint(INKS.steel, 'knurl').turn(X, [[.0158, -h], [.0158, h]], 24);
    if (!(posts > 0)) { for (const s of [-1, 1]) M.paint(INKS.steel, 'chrome').turn(AT([s * h, 0, 0], s > 0 ? LIE : [[0, 1, 0], [-1, 0, 0], [0, 0, 1]]), [[.0158, -.02], [.022, -.019], [.022, 0], [.019, .003], [0, .003]], 24); return M.done(); }
    for (const s of [-1, 1]) { const x = s * (h + .03); M.paint(INKS.frame, 'paint').block(AT([x, -posts / 2 + .04, 0]), [.06, posts + .08, .06], .011).block(AT([x, -posts + .03, 0]), [.06, .06, 1.06], .014); M.paint(INKS.steel, 'chrome').turn(AT([s * h, 0, 0], s > 0 ? LIE : [[0, 1, 0], [-1, 0, 0], [0, 0, 1]]), [[.0158, -.012], [.036, -.011], [.036, -.002], [.0158, -.001]], 24); for (const z of [-.5, .5]) M.paint(INKS.base, 'rubber').block(AT([x, -posts + .022, z]), [.072, .044, .07], .012); for (const z of [-1, 1]) M.paint(INKS.frame, 'paint').pipe(AT(), [[x, -posts + .34, 0], [x, -posts + .05, z * .3]], .016, 12); }
    return M.done(); },

  // The handle at the end of a band: a soft grip along x and two straps that meet where the band begins, .1 m down the z axis.
  grip() { const M = maker(), X = AT([0, 0, 0], LIE), h = .06; M.paint(INKS.web, 'foam').turn(X, [[.0162, -h + .004], [.0182, -h * .6], [.0186, 0], [.0182, h * .6], [.0162, h - .004]], 24); for (const s of [-1, 1]) M.paint(INKS.base, 'rubber').turn(AT([s * h, 0, 0], s > 0 ? LIE : [[0, 1, 0], [-1, 0, 0], [0, 0, 1]]), [[.014, -.007], [.0205, -.006], [.0215, -.002], [.0205, .004], [.012, .006], [0, .006]], 24);
    M.paint(INKS.web, 'cloth'); for (const s of [-1, 1]) M.pipe(AT(), smooth([[s * (h - .002), 0, 0], [s * (h + .001), 0, .02], [s * h * .72, 0, .055], [s * .006, 0, .094]], 5), .0036, 8); M.paint(INKS.base, 'rubber').pipe(AT(), [[0, 0, .088], [0, 0, .112]], .0088, 14); return M.done(); }
};
const plain = (P, I) => { const M = maker(); M.paint('#ffffff', 'plain'); for (const [p, g] of P) M.pt(AT(), p, g); M.I.push(...I); return M.done(); };

// ---------- bands and ropes
// The line along which a rope of this length hangs between two points (a catenary), at least r above the floor. Shorter than the straight way: pulled straight.
const hang = (a, b, L, n = 28, r = .008) => { const d = sub(b, a), D = len(d), out = [], put = p => out.push([p[0], max(r, p[1]), p[2]]); if (!(L > D * 1.0005)) { for (let i = 0; i <= n; i++) put(add(a, mul(d, i / n))); return out; }
  const v = d[1], hx = max(.02, hypot(d[0], d[2])), s = sqrt(max(1e-9, L * L - v * v)) / hx; let x = s < 3 ? sqrt(6 * (s - 1)) : Math.log(2 * s) + Math.log(Math.log(2 * s)); x = max(x, 1e-3); for (let i = 0; i < 12; i++) x = max(1e-4, x - (Math.sinh(x) / x - s) / ((Math.cosh(x) * x - Math.sinh(x)) / (x * x))); // sinh(x) / x = s
  const c = hx / (2 * x), m = hx / 2 - c * Math.asinh(v / (2 * c * Math.sinh(x))), y0 = c * Math.cosh(-m / c), S = t => c * (Math.sinh((t - m) / c) + Math.sinh(m / c)), T = S(hx); for (let i = 0; i <= n; i++) { const q = i / n * T, t = m + c * Math.asinh(q / c - Math.sinh(m / c)); put([a[0] + d[0] * t / hx, a[1] + c * Math.cosh((t - m) / c) - y0, a[2] + d[2] * t / hx]); } return out; };
// Points for one band or rope, at most RINGS rings of SIDES. p: { pts, r (one or one for each point), flat, across, loop, c }
const RINGS = 160, SIDES = 10, room = new ArrayBuffer((RINGS + 6) * SIDES * 20), roomF = new Float32Array(room), roomB = new Int8Array(room), roomU = new Uint8Array(room), order = new Uint16Array((RINGS + 6) * SIDES * 6);
const cord = p => { let n = 0, k = 0; const pts = p.pts.length > RINGS ? p.pts.filter((_, i, l) => i === l.length - 1 || Math.floor(i * RINGS / l.length) !== Math.floor((i - 1) * RINGS / l.length)).slice(0, RINGS) : p.pts, c = rgb(p.c || INKS.band), s = STUFF[p.m || 'band']; sweep(pts, p.r || .006, SIDES, p.flat || 1, p.across, 1, (q, g) => { roomF.set(q, n * 5); g = norm(g); for (let j = 0; j < 3; j++) roomB[n * 20 + 12 + j] = Math.round(g[j] * 127); roomU.set([...c, s], n * 20 + 16); return n++; }, (a, b, d) => { order[k++] = a; order[k++] = b; order[k++] = d; }, p.loop); return { v: roomF.subarray(0, n * 5), i: order.subarray(0, k), n: k, all: room.byteLength, alli: order.byteLength }; };

// What an older, plainly written thing is made of, by its shape and colour.
const LOOKS = { '#a8772e': 'wood', '#3f59c9': 'foam', '#ff7a45': 'band', '#b9c6f5': 'mat', '#ffffff': 'cloth', '#8fa3e6': 'board' };
const stuffOf = p => STUFF[p.m || LOOKS[p.c]] || 0;
window.GEAR = { STUFF, INKS, mesh: n => { const [k, ...a] = n.split(':'); return SHAPES[k] ? SHAPES[k](...a) : null; }, cord, hang, smooth, bent, stuffOf };
}
