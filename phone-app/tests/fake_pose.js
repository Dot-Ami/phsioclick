// Stand-in for site/pose.js, for tests only. Same shapes as the real one (measured points, findings, series), but every number is invented and nothing in the picture is looked at.
// window.__pose steers it: { finds: {view: [...]}, ready: false, bad: 'why it failed', refuse: 'the points were found, but it is another picture than asked for', why: 'a remark with a good result', people: 2, face: 'left', noCanvas: 1, slow: ms, throws: 1, steps: n }. window.__posed counts what was asked.
(root => {
const say = (t, even) => f => f.sure === 'unclear' ? `I can't tell from this picture about this: ${t.split('{')[0].trim().toLowerCase()}.` : f.even ? even : f.both ? 'Both knees move in, past the middle of your feet.' : t.replace('{s}', f.side || (f.one ? (f.l != null ? 'left' : 'right') : 'NOBODY')).replace('{v}', Math.round(Math.abs(f.v)));
const FINDS = {
  shoulder_h: { n: 'Shoulder height', unit: '°', min: 2, say: say('Your {s} shoulder sits lower.', 'Your shoulders look about level.'), not: 'It does not show why.' }, // the lower side, as the real one says it
  lean: { n: 'Upper body to one side', unit: '°', min: 3, say: say('Your upper body leans to your {s}.', 'Your upper body looks about straight over your hips.'), not: 'It does not show the shape of your spine.' },
  head_fwd: { n: 'Head in front of the shoulders', unit: '°', min: 5, say: say('Your ear sits in front of your shoulder.', 'Your ear sits about above your shoulder.'), not: 'Most people stand like this a little.' },
  arm_up: { n: 'Arms overhead', unit: '°', min: 8, say: say('Your {s} arm goes up less far.', 'Both arms go up about the same.'), not: 'It does not show what stops the arm.' },
  turn_out: { n: 'Forearms turned out', unit: '°', min: 8, say: say('Your {s} forearm turns out less.', 'Both forearms turn out about the same.'), not: 'This one is rough.' },
  knee_in: { n: 'Knees moving in', unit: 'cm', min: 4, say: say('Your {s} knee moves in, about {v} cm.', 'Your knees stay about over your feet.'), not: 'Many people without knee pain move like this.' },
  hip_drop: { n: 'Hip dropping on one leg', unit: '°', min: 5, say: f => f.up ? `Your ${f.up} hip lifts.` : say('Your {s} hip drops.', 'Your hips stay about level on one leg.')(f), not: 'It does not show which muscle is weak, or whether one is.' },
  depth: { n: 'Squat depth', unit: '°', min: 15, tens: 1, say: f => say('Your thighs stop above level, about {v} of 90 degrees down.', '')({ ...f, v: Math.round(f.v / 10) * 10 }), not: 'Deeper is not better by itself.' },
};
const V = (n, ...shows) => ({ n, who: 'Use the timer.', how: ['Stand'], shows }), VIEWS = { front: V('From the front', 'shoulder_h', 'lean'), back: V('From behind', 'shoulder_h', 'lean'), side_l: V('Your left side', 'head_fwd'), side_r: V('Your right side', 'head_fwd'), bend: V('Bending forward, from behind'), overhead: V('Both arms up', 'arm_up', 'lean'), turnout: V('Forearms turned out', 'turn_out'), squat: V('Squat', 'knee_in', 'depth'), oneleg_l: V('Slow squat on your left leg', 'knee_in', 'hip_drop'), oneleg_r: V('Slow squat on your right leg', 'knee_in', 'hip_drop'), wall: V('Arms up the wall', 'arm_up') };
const f = (k, v, o = {}) => ({ k, v, unit: FINDS[k].unit, side: null, sure: 'clear', by: 'measured', ...o });
const FOUND = { front: [f('shoulder_h', 3.4, { side: 'left' }), f('lean', .8, { even: 1 })], back: [f('shoulder_h', 3.4, { side: 'left' }), f('lean', 2.6, { sure: 'unclear' })], side_l: [f('head_fwd', 14)], side_r: [f('head_fwd', 13)], bend: [], overhead: [f('arm_up', 21, { l: 169, r: 148, side: 'right' }), f('lean', 1, { even: 1 })], turnout: [f('turn_out', 27, { l: 71, r: 44, side: 'right' })], squat: [f('knee_in', 6, { l: 6, r: 5, both: 1 }), f('depth', 64)], oneleg_l: [f('knee_in', 7, { l: 7, side: 'left' }), f('hip_drop', -8, { up: 'right' })], oneleg_r: [f('knee_in', 5, { r: 5, side: 'right', sure: 'slight' }), f('hip_drop', 6, { side: 'left' })], wall: [f('arm_up', 151, { l: 151, one: 1 })] };
// Where the joints of the drawn person in tests/look13.cjs are, as a share of the picture. From the front the left of the person is on the right, from behind on the left. A flipped picture was turned back first.
const HALF = [[.055, .2], [.09, .33], [.1, .45], [.1, .47], [.1, .47], [.09, .47], [.035, .5], [.04, .7], [.045, .9], [.045, .915], [.06, .93]], S = () => root.__pose || {};
function points(view, swap) {
  const p = [], back = view === 'back' || view === 'bend', nose = /^side|wall/.test(view) ? (S().face || (view === 'side_r' ? 'right' : 'left')) === (swap ? 'right' : 'left') ? -.04 : .04 : 0; for (const [x, y] of [[0, .1], [.01, .09], [.014, .09], [.018, .09], [-.01, .09], [-.014, .09], [-.018, .09], [.028, .095], [-.028, .095], [.01, .115], [-.01, .115]]) p.push([x, y]); p[0] = [nose, .1]; for (const [x, y] of HALF) p.push([x, y], [-x, y]);
  return p.map(([x, y]) => ({ x: .5 + (back ? -x : x), y, z: 0, vis: .95 }));
}
const wait = ms => new Promise(r => setTimeout(r, ms)), count = k => { (root.__posed ||= {})[k] = (root.__posed[k] || 0) + 1; }, other = s => s === 'left' ? 'right' : s === 'right' ? 'left' : s;
const flip = l => l.map(x => ({ ...x, ...(x.l == null && x.r == null ? {} : { l: x.r, r: x.l }), side: other(x.side), ...(x.up ? { up: other(x.up) } : {}) }));
const measure = (m, view) => JSON.parse(JSON.stringify((S().finds || {})[view] || FOUND[view] || []));
const paper = (src, swap) => { const c = document.createElement('canvas'), k = Math.min(1, 1280 / Math.max(src.width, src.height)); c.width = src.width * k; c.height = src.height * k; const g = c.getContext('2d'); if (swap) g.setTransform(-1, 0, 0, 1, c.width, 0); g.drawImage(src, 0, 0, c.width, c.height); return c; };
const no = (why, view, canvas = null) => ({ ok: false, why, view, finds: [], marks: null, canvas });
root.POSE = {
  VIEWS, FINDS, measure, mb: 13, why: 'The measuring part did not load. It needs about 13 MB.', free() { count('free'); }, marks: async src => ({ pts: points('front'), w: src.width, h: src.height }),
  async ready(tell) { count('ready'); if (S().slow) for (let i = 1; i <= 4; i++) { tell?.(i, 4); await wait(S().slow); } return S().ready !== false; },
  async photo(blob, view, { swap } = {}) {
    count('photo'); if (S().slow) await wait(S().slow); if (S().throws) throw new Error('invented failure'); const b = await createImageBitmap(blob).catch(() => null); if (!b) return no('This phone can\'t open that picture. Take a new one, or save it as a JPEG.', view); const canvas = paper(b, swap); b.close();
    if (view === 'bend') return { ok: true, why: 'The body points sit on the joints, not on the ribs.', view, finds: [], marks: null, canvas }; if (S().bad) return no(S().bad, view, S().noCanvas ? null : canvas); const marks = { pts: points(view, swap), w: canvas.width, h: canvas.height, people: S().people || 1 }, finds = measure(marks, view); if (S().refuse) return { ...no(S().refuse, view, canvas), marks }; return { ok: true, why: S().why || '', view, marks, canvas, finds: swap && !/^side/.test(view) ? flip(finds) : finds };
  },
  async video(blob, view, { swap, onstep } = {}) {
    count('video'); const n = S().steps || 12; for (let i = 1; i <= n; i++) { await wait(S().slow || 20); try { onstep?.(i, n); } catch { /* the real one goes on as well */ } } if (S().bad) return { ...no(S().bad, view), key: null, series: [] };
    const src = document.createElement('canvas'); src.width = 360; src.height = 640; const g = src.getContext('2d'); g.fillStyle = '#d5dbe8'; g.fillRect(0, 0, 360, 640); const canvas = paper(src, swap); src.width = 0; const marks = { pts: points(view, swap), w: 360, h: 640, people: 1 }, finds = measure(marks, view), wave = t => Math.sin(Math.PI * (t % 2) / 2) ** 2;
    const series = Array.from({ length: 24 }, (_, i) => { const t = Math.round(i * 25) / 100, a = wave(t); return { t, ...(view === 'squat' ? { depth: i === 7 ? undefined : 64 * a, knee_in: [6 * a, 5 * a] } : view === 'overhead' ? { arm_up: [20 + 149 * a, 20 + 128 * a], lean: 1 } : view === 'wall' ? { arm_up: [150 * a, null] } : { knee_in: view === 'oneleg_l' ? [7 * a, null] : [null, 5 * a] }) }; });
    return { ok: true, view, why: S().why || '', marks, canvas, finds: swap ? flip(finds) : finds, key: { t: 3 }, start: null, series };
  },
  draw(ctx, r) {
    const m = r.marks, W = ctx.canvas.width, H = ctx.canvas.height; if (r.canvas) ctx.drawImage(r.canvas, 0, 0, W, H); if (!m) return; const at = i => [m.pts[i].x * W, m.pts[i].y * H]; ctx.lineWidth = Math.max(3, W * .008); ctx.strokeStyle = '#7ff0dc'; ctx.fillStyle = '#7ff0dc';
    for (const [a, b] of [[11, 12], [23, 24], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 25], [25, 27], [24, 26], [26, 28]]) { ctx.beginPath(); ctx.moveTo(...at(a)); ctx.lineTo(...at(b)); ctx.stroke(); } for (const i of [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28]) { ctx.beginPath(); ctx.arc(...at(i), Math.max(4, W * .012), 0, 7); ctx.fill(); }
  },
};
})(typeof window !== 'undefined' ? window : globalThis);
