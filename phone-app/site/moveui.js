// Dot Body: how an exercise is shown. A moving 3D body with the working muscles lit, every step written out, and a library of all of them.
// stage.js moves the body, moves3d.js has the poses, moveinfo.js has the words. Without 3D the older drawing takes its place.
window.MOVEUI = (A, MORE) => {
const { h, MOVES } = A, M = window.MEM, S = 'http://www.w3.org/2000/svg', info = id => A.W?.seated?.(A.rec, window.MOVEINFO?.[id]) || window.MOVEINFO?.[id] || null, low = s => s ? s[0].toLowerCase() + s.slice(1) : s;
const icon = d => { const s = document.createElementNS(S, 'svg'), p = document.createElementNS(S, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; };
const KINDS = { work: ['Strengthen', 'Works'], stretch: ['Stretch', 'Stretches'], press: ['Press', 'Presses on'], move: ['Loosen', 'Moves'] }, plain = n => window.ATLAS?.nameOf(n).t || n, uniq = l => [...new Set(l)];
// Which side of the body the figure shows: the side it is done on, or the sore side first when it is done on both.
const sideOf = (x, k = x?.side === 'each' ? x.first : x?.side) => k === 'right' ? 'r' : k === 'left' ? 'l' : undefined, oneSided = id => !!window.STAGE?.move(id)?.side;
// In the dark look the floor under the figure is dimmer.
const night = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; };
const hueOf = id => window.STAGE?.HUE?.[window.STAGE.says(id)?.act] || '#ff3d7f', on3d = id => !!(window.STAGE && window.STAGE.move(id) && window.HUMAN?.start());
// A picture of one exercise in this box. Moving when live, one frame when not. Without 3D the older drawing takes its place, in the same colour as the key; o.flat() is told.
function show(box, id, o = {}) {
  const old = () => { box.querySelector('.fig3')?.remove(); box.style.setProperty('--hot', hueOf(id)); o.flat?.(); if (o.alt) { box.prepend(o.alt()); return { stop() {} }; } const f0 = o.fig || MOVES[id]?.fig; if (!f0) { box.classList.add('words'); box.prepend(h('div', { class: 'nofig', style: 'color:var(--ink)' }, h('b', {}, MOVES[id]?.name || o.name || ''), h('span', {}, 'Follow the steps in words. The moving body needs a phone with 3D.'))); return { stop() { box.querySelector('.nofig')?.remove(); } }; } return window.FIG.figure(box, f0, o.live && !o.stay ? { period: o.period || 3400 } : { still: true, at: .85 }); };
  if (!on3d(id)) return old();
  let f = null, back = null; const say = o.label || o.name || `${MOVES[id].name}${info(id) ? '. ' + { work: 'Works hardest', stretch: 'Gets stretched', press: 'Gets pressed', move: 'Moves' }[info(id).act] + ': ' + uniq(info(id).main.map(plain)).join(', ') : ''}`; box.classList.add('three3');
  f = window.STAGE.figure(box, id, { floor: night() ? '#33447f' : undefined, ink: night() ? '#5f8bff' : undefined, still: !o.live, pose: o.live ? undefined : o.pose ?? Math.min(1, window.STAGE.move(id).k.length - 1), label: say, side: o.side, tick: o.tick, ready: () => { box.classList.add('ready'); o.ready?.(f); }, fail: () => { f?.stop(); back = old(); } });
  return f || old();
}
// Pictures in a long list are drawn when they come into view.
const seen = new WeakMap(), eye = 'IntersectionObserver' in window ? new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { eye.unobserve(e.target); const x = seen.get(e.target); if (x && e.target.isConnected) x(e.target); } }, { rootMargin: '200px' }) : null;
function later(b, draw) { seen.set(b, draw); if (eye) eye.observe(b); else requestAnimationFrame(() => draw(b)); return b; }
const pic = (id, o = {}) => later(h('div', { class: 'pic' }), b => show(b, id, o));

const steps = l => h('ol', { class: 'steps' }, ...l.map(t => h('li', {}, t))), sec = (t, ...x) => h('div', { class: 'sec' }, h('h2', {}, t), ...x);
// Which colour means what, with the names, so the picture can be read without guessing. Without `all` it is the short key under the figure: only the main ones, three at most.
// One colour, one word, on the picture of a session: what lights up there.
// Strengthening moves are lit by degree: a small scale with two words. It is an estimate, so it has no numbers.
const byDegree = id => on3d(id) && !!window.STAGE.effort?.(id), WARM = q => window.HUMAN.warm(q), scale = () => h('p', { class: 'huekey heat' }, h('span', {}, 'helps'), h('i', { 'aria-hidden': 'true', style: `background:linear-gradient(90deg,${[.25, .45, .65, .82, 1].map(WARM).join()})` }), h('span', {}, 'leads'));
function keyOf(id) { if (byDegree(id)) return scale(); const e = info(id), t = { work: 'Works hardest', stretch: 'Gets stretched', press: 'Gets pressed', move: 'Moves' }[e?.act]; return t && window.STAGE?.move(id) ? h('p', { class: 'huekey' }, h('i', { style: `background:${hueOf(id)}` }), t) : null; }
function legend(id, all = 1) { const e = info(id); if (!e) return null; const one = (c, t, l) => l.length > 0 && h('div', { class: 'lg' }, h('i', { style: `background:${c}` }), h('p', {}, h('b', {}, t + ' '), l.join(', ') + '.')); const m = uniq(e.main.map(plain)).map(low), hp = uniq(e.help.map(plain)).map(low).filter(x => !m.includes(x)); const short = !all && m.length > 4 ? [...m.slice(0, 2), `${m[2]} and ${m.length - 3} more`] : m; const q = byDegree(id) && window.STAGE.effort(id), mid = l => WARM(l.reduce((s, x) => s + x, 0) / (l.length || 1)); return h('div', { class: 'legend' }, one(q ? mid(q.main) : hueOf(id), { work: q ? 'Leads:' : 'Works hardest:', stretch: 'Gets stretched:', press: 'Gets pressed:', move: 'Moves:' }[e.act], short), all ? one(q ? mid(q.help) : window.STAGE?.HUE?.help || '#ffcf33', 'Helps:', hp) : null); }
const SIMPLE = 'A simple picture that doesn’t move. This phone can’t show the moving one.';
// The moving figure with its buttons. o.x: the item, for its side. o.small: only the two buttons that fit on the picture, for a session.
// With less motion asked for, it stands still: the buttons then show where it starts and where it ends, and Play is there for whoever wants to see it move.
function player(id, o = {}) {
  const m3 = window.STAGE?.move(id), box = h('div', { class: 'pic live' + (m3?.wide ? ' wide' : '') }), cap = h('p', { class: 'cap', hidden: true }), flat = h('p', { class: 'small flat', hidden: true }, SIMPLE), quiet = matchMedia('(prefers-reduced-motion:reduce)').matches; let f = null, slow = false, look = 'muscle', side = o.side || sideOf(o.x), stay = false;
  const chip = (t, go, x = {}) => h('button', { class: 'vchip', type: 'button', onclick: go, ...x }, t), press = (b, on) => b.setAttribute('aria-pressed', String(on));
  // In a session the two buttons lie on the picture, so they are small round ones that leave the figure free.
  const ICON = { Play: 'M8 5l11 7-11 7z', Pause: 'M8.5 5v14M15.5 5v14', Turn: 'M4.5 12a7.5 7.5 0 1 0 2.6-5.7M7 2.5v4h4' }, face = (b, t) => { if (!o.small) { b.textContent = t; return b; } b.replaceChildren(icon(ICON[t])); b.setAttribute('aria-label', t); b.classList.add('ic'); return b; };
  const pp = face(chip('', () => { if (!f?.st) return; if (quiet && !f.st.on) { f.st.on = 1; f.play(); f.st.pause = 0; } else f.st.pause = !f.st.pause; face(pp, f.st.pause ? 'Play' : 'Pause'); for (const b of at) press(b, false); }), quiet ? 'Play' : 'Pause');
  const n = m3?.k.length || 0, spots = quiet && !m3?.flow ? n === 2 ? ['Start position', 'End position'] : [...Array(n).keys()].map(i => `Position ${i + 1}`) : [];
  const at = spots.map((t, i) => chip(o.small ? `${i + 1}` : t, () => { if (!f?.go) return; f.st.pause = 1; face(pp, 'Play'); f.go(i); at.forEach((b, k) => press(b, k === i)); }, { 'aria-pressed': String(i === n - 1), 'aria-label': t }));
  const other = m3?.side && !o.small && (!o.x || !o.x.side || o.x.side === 'each') && chip('Other side', () => api.side(side === 'r' ? 'l' : side === 'l' ? 'r' : m3.side === 'l' ? 'r' : 'l'));
  const bar = h('div', { class: o.small ? 'onpic' : 'chips scroll looks', role: 'group', 'aria-label': 'The figure' }, ...(o.small ? [...at, (!quiet && n > 1) && pp, face(chip('', () => turn(45)), 'Turn')] : [...at, pp, !quiet && chip('Slower', ev => { if (!f?.st) return; slow = !slow; f.st.speed = slow ? .5 : 1; press(ev.currentTarget, slow); }, { 'aria-pressed': 'false' }), chip('Turn', () => turn(45)), other, chip('Skin', ev => { look = look === 'muscle' ? 'skin' : 'muscle'; f?.look?.(look); press(ev.currentTarget, look === 'skin'); if (key) key.hidden = look === 'skin'; }, { 'aria-pressed': 'false' }), chip('Reset', () => f?.refit?.())]));
  const turn = d => { const V = f?.view; if (!V) return; f.st.free = 1; const from = V.cam.yaw, t0 = performance.now(), go = n => { const k = quiet ? 1 : Math.min(1, (n - t0) / 350); V.cam.yaw = from + d * k * (2 - k); if (f.st.pause || quiet || f.st.held) f.show(); if (k < 1 && box.isConnected) requestAnimationFrame(go); }; requestAnimationFrame(go); };
  const key = !o.small && byDegree(id) ? scale() : null; const flatOn = () => { bar.hidden = true; key?.remove(); flat.hidden = false; o.onflat?.(); };
  const mount = () => { const was = f; f = show(box, id, { live: true, stay, side, tick: o.tick, flat: flatOn, name: o.name, fig: o.fig, alt: o.alt, ready: g => { f = g || f; const V = f?.view; if (slow) f.st.speed = .5; if (look !== 'muscle') f.look(look); if (stay) f.hold(1); if (V && window.HUMAN?.steer) window.ATLAS.inPage(f.canvas, () => window.HUMAN.steer(V, f.canvas, { moved: () => { f.st.free = 1; if (f.st.pause || quiet || f.st.held) f.show(); }, lim: [1.5, 14] })); if (was?.view) { was.stop(); was.canvas.remove(); } } }); if (was?.view && f?.view) f.canvas.style.cssText += ';position:absolute;inset:0'; if (!cap.isConnected) box.append(cap); if (key && !key.isConnected && f?.view) box.append(key); };
  requestAnimationFrame(() => { if (box.isConnected) mount(); }); box.append(cap); if (o.small) box.append(bar);
  const api = { box, bar, flat, stop: () => f?.stop(), get f() { return f; }, cap,
    say(t) { cap.textContent = t || ''; cap.hidden = !t; },
    // The other side of the body, for a move that is done on one side at a time.
    side(k) { if (k === side) return; side = k; if (!o.small) api.say(k === 'r' ? 'Right side' : 'Left side'); if (f?.view) { face(pp, quiet ? 'Play' : 'Pause'); mount(); } },
    // While a hold is on, the figure stays in the position to hold.
    hold(on) { if (stay === !!on) return; stay = !!on; if (f?.view) f.hold?.(on); else if (f) { f.stop?.(); mount(); } } };
  if (o.x?.side && oneSided(id) && !o.small) api.say(side === 'r' ? 'Right side' : 'Left side'); return api;
}

// ---------- tests and checks: the body in the position they ask for ----------
// id: t_... for a quick test, or the id of a check. o.side: the side of the issue. o.who: 'partner' when the words are for the helper. o.fig or o.alt: the older picture, for a phone without 3D.
function look(id, o = {}) {
  const C = window.CHECKS3D?.[id], ar = (C?.props || []).filter(p => p.push).length, arrows = ar > 1 ? 'The arrows show' : 'The arrow shows', one = C?.side && /^(left|right)$/.test(o.side);
  const key = h('p', { class: 'small' }, [C?.key || (ar ? C.act === 'press' ? `${arrows} where to press.` : o.who === 'partner' ? ar > 1 ? 'The arrows are your push.' : 'The arrow is your push.' : `${arrows} which way to push.` : C?.spots ? /^look/.test(id) ? 'The dots show where to look.' : 'The dots show where to touch.' : ''), C?.lit.length ? 'In color: the part this is about.' : ''].filter(Boolean).join(' '));
  const p = player(id, { small: 1, side: sideOf({ side: o.side }), name: o.name, fig: o.fig, alt: o.alt, onflat: () => { key.hidden = true; p.say(''); o.onflat?.(); } }); p.box.classList.add('look'); if (one) p.say(o.side === 'right' ? 'Right side' : 'Left side');
  return { el: h('div', { class: 'stagebox' }, p.box, p.flat, key), stop: () => p.stop() };
}
// A clock for what is held, or counted for a time. It belongs to `key` (a message, a check), so it runs on when the screen around it is drawn again.
// o.up counts up, for "how long can you": stopping it gives the seconds to o.done. o.lead: seconds to get ready first.
const running = new WeakMap(), timed = (key, name) => running.get(key)?.[name]?.v;
function clock(key, name, secs, o = {}) {
  if (!running.has(key)) running.set(key, {}); const st = running.get(key)[name] ||= { on: 0 }; let tick = 0, was = false;
  const b = h('button', { class: 'go alt clock', type: 'button', onclick: () => { if (st.on) return stop(false); st.on = 1; st.t0 = Date.now() + (o.lead || 0) * 1000; st.end = 0; run(); } });
  const at = () => (Date.now() - st.t0) / 1000, s = n => `${n} second${n === 1 ? '' : 's'}`;
  const stop = over => { if (!st.on) return; const n = Math.max(0, Math.min(secs, Math.floor(at() + .2))); st.on = 0; clearInterval(tick); st.end = over ? 1 : 0; if (o.up && at() > 0) { st.v = n; o.done?.(n); } if (over) { navigator.vibrate?.([60, 60, 60]); A.ping?.(0); } draw(); };
  const draw = () => { const t = st.on ? at() : 0; b.textContent = !st.on ? st.end && !o.up ? `Time is up. Start ${len(secs)} again` : `${o.what ? o.what + ': start' : 'Start'} ${o.up ? 'the clock' : len(secs)}${st.v != null && o.up ? ' again' : ''}` : t < 0 ? `Get ready, ${Math.ceil(-t)}` : o.up ? `${s(Math.floor(t))}. Tap to stop` : `${s(Math.max(0, Math.ceil(secs - t)))} left. Tap to stop`; b.setAttribute('aria-pressed', String(!!st.on)); };
  const run = () => { clearInterval(tick); tick = setInterval(() => { if (b.isConnected) was = true; else if (was) return clearInterval(tick); if (!st.on) { clearInterval(tick); return draw(); } if (at() >= secs) return stop(true); draw(); }, 200); draw(); };
  st.on ? run() : draw(); return b;
}

// ---------- the muscle pages: the body, close to one muscle, with that muscle lit ----------
const deepOne = m => !!window.BOOK3D?.[m.id]?.bare, body3 = () => !!(window.BOOK3D && window.ATLAS?.start());
function muscle(m, o = {}) {
  const B = window.BOOK3D?.[m.id], box = h('div', { class: 'pic' + (o.live ? ' live look' : '') }), flat = () => { box.classList.remove('live', 'look'); box.replaceChildren(MORE.mini(m.zones, o.live ? 'large' : '')); o.flat?.(); };
  return later(box, () => { if (!B || !body3()) return flat(); const r = o.side === 'right' ? -1 : 1, [yaw, pitch, dist, x, y, z] = B.c, on = new Set(B.p.flatMap(n => [n, n + '.l', n + '.r'])), tint = Object.fromEntries([...on].map(n => [n, { c: window.STAGE.HUE.work, e: .7 }]));
    window.ATLAS.scene(box, { layers: { muscles: 1, skeleton: 1, skin: .1 }, plain: 1, tint, hide: B.bare ? (p, L) => L === 'muscles' && !on.has(p.n) : null, cam: { yaw: yaw * r, pitch, dist, at: [x * r, y, z] }, live: o.live, label: `Where it is: ${m.name}`, fail: flat }); });
}

// ---------- how much, in words ----------
const dose = x => A.dose(x), mine = id => Object.entries(A.rec.routines).filter(([, r]) => r.items.some(x => x.id === id));
const len = s => s >= 120 ? `${Math.round(s / 60)} minutes` : s === 60 ? '1 minute' : `${s} second${s === 1 ? '' : 's'}`, pulls = id => window.KNOW.STRETCHES.includes(id), HEAVY = new Set(['wall_sit', 'heel_hold']);
const sideSay = x => x.side === 'each' ? ', each side' : x.side ? `, ${x.side} side` : '';
// "2 rounds of 10, right side". A round is what others call a set.
// A hold is for keeping still. `hold` in the lists only says that seconds are counted, and carries, jumps and running on the spot are counted too: their figure never stops (flow).
const still = id => !!MOVES[id].hold && !window.MOVES3D?.[id]?.flow;
const rounds = x => MOVES[x.id].mins ? len(x.secs) : `${x.sets} ${x.secs && still(x.id) ? 'hold' : 'round'}${x.sets === 1 ? '' : 's'} of ${x.secs ? len(x.secs) : x.reps}${sideSay(x)}`;
const rest = x => MOVES[x.id].mins || x.sets < 2 ? '' : MOVES[x.id].press ? 'Move to the next sore spot between rounds.' : x.reps || HEAVY.has(x.id) ? 'Rest about 1 minute between rounds.' : pulls(x.id) || x.id === 'balance' ? 'Take a short break in between.' : 'Rest about 30 seconds in between.';
const FINE = cap => `Some discomfort is fine up to ${cap} out of 10, as long as it settles by the next morning.`;
// ---------- what "left side" means in a move, and the steps for one side ----------
// s: the side, o: the other one. Checked against the figure: this is what it does when it plays that side.
const SIDE = {
  wall_press: s => `your ${s} fist pushes into the wall`, light_raise: s => `your ${s} arm lifts the weight`, overhead_press: s => `your ${s} arm presses the weight up`, stick_turnout: (s, o) => `your ${o} hand pushes the stick, and your ${s} hand moves outward`,
  thigh_squeeze: s => `the towel goes under your ${s} knee, and your ${s} thigh tightens`, forearm_press: (s, o) => `your ${o} thumb presses on your ${s} forearm`, thumb_traps: (s, o) => `your ${o} hand squeezes your ${s} shoulder, and your head tips ${o}`,
  ball_back_shoulder: s => `the ball goes behind your ${s} shoulder`, ball_chest: s => `the ball goes on the ${s} side of your chest, and your ${s} arm is the raised one`, ball_upper_back: s => `the ball goes between your spine and your ${s} shoulder blade`, ball_glute: s => `the ball goes behind your ${s} buttock`, ball_foot: s => `the ball goes under your ${s} foot`,
  roll_thigh: s => `the roller goes under your ${s} thigh`, roll_hamstring: s => `the roller goes under your ${s} thigh`, roll_calf: s => `the roller goes under your ${s} calf`,
  wrist_hold: (s, o) => `your ${s} hand pushes up, and your ${o} hand holds it down`, wrist_lower: (s, o) => `your ${s} hand lowers the weight, and your ${o} hand helps it up`, split_squat: s => `your ${s} foot is in front`, step_up: s => `your ${s} foot goes on the step`,
  hip_flexor_stretch: (s, o) => `you kneel on your ${s} knee, and your ${o} foot is in front`, sole_stretch: (s, o) => `your ${s} foot rests on your ${o} knee`, calf_stretch: s => `your ${s} foot is the one behind you`, knee_to_wall: s => `your ${s} foot is in front, and your ${s} knee goes to the wall`,
  balance: s => `you stand on your ${s} leg`, heel_slide: s => `your ${s} heel slides`, doorway_stretch: s => `your ${s} forearm is on the door frame`, cross_body: (s, o) => `your ${s} arm goes across, and your ${o} hand pulls it`, neck_tilt: (s, o) => `let your ${s} shoulder drop and tip your ear to the ${o}`,
  hamstring_stretch: s => `your ${s} leg is the one you lift and straighten`, quad_stretch: (s, o) => `your ${s} heel goes to your buttock, and you stand on your ${o} leg`, knee_hug: s => `your ${s} knee comes to your chest`,
  wrist_curl_up: s => `your ${s} hand holds the weight`, suitcase_carry: s => `your ${s} hand carries the weight`, side_plank: s => `you lie on your ${s} side, with your ${s} forearm on the floor`, pallof_press: s => `the band pulls from your ${s}`, curl_up: s => `your ${s} knee is the bent one`, short_foot: s => `your ${s} foot does the work`, toe_spread: s => `your ${s} foot does the work`,
  single_leg_deadlift: (s, o) => `you stand on your ${s} leg, and your ${o} hand holds the weight`, lunge: s => `your ${s} foot steps forward`, reverse_lunge: (s, o) => `your ${s} foot stays in front, and your ${o} foot steps back`, side_lunge: s => `your ${s} foot steps out to the side`, rear_foot_split_squat: (s, o) => `your ${s} foot is in front, and your ${o} foot is on the bench`, single_leg_bridge: (s, o) => `your ${s} foot pushes, and your ${o} leg is straight`,
  step_down: (s, o) => `you stand on your ${s} leg, and your ${o} foot hangs over the edge`, cossack_squat: (s, o) => `your ${s} knee bends, and your ${o} leg stays straight`, figure_four_stretch: (s, o) => `your ${s} ankle rests on your ${o} thigh`, couch_stretch: (s, o) => `your ${s} shin goes up the wall, and your ${o} foot is in front`, hip_90_90: s => `your ${s} leg is the one in front`,
  open_book: (s, o) => `you lie on your ${o} side, and your ${s} arm opens`, thread_needle: (s, o) => `your ${s} arm slides under, and your ${o} hand stays on the floor`, sleeper_stretch: (s, o) => `you lie on your ${s} side, and your ${o} hand pushes your ${s} forearm down`, side_bend: (s, o) => `your ${s} arm goes up, and you bend to the ${o}`,
  wrist_flexor_stretch: (s, o) => `your ${s} arm is out in front, and your ${o} hand bends it back`, wrist_extensor_stretch: (s, o) => `your ${s} arm is out in front, and your ${o} hand bends it down`, median_glide: s => `your ${s} arm moves`, ulnar_glide: s => `your ${s} arm moves`, sciatic_glide: s => `your ${s} knee straightens`, femoral_glide: s => `your ${s} knee bends`,
  band_knee_extension: s => `the band goes around your ${s} ankle`, single_leg_calf_raise: s => `you stand on your ${s} foot`, copenhagen: (s, o) => `your ${s} foot is on the bench, and your ${o} leg is the lower one`, side_leg_raise: (s, o) => `you lie on your ${o} side, and your ${s} leg lifts`, clamshell: (s, o) => `you lie on your ${o} side, and your ${s} knee opens`, one_arm_row: (s, o) => `your ${s} hand pulls the weight, and your ${o} hand and knee are on the bench` };
const sideIs = (id, s) => SIDE[id] && (s === 'left' || s === 'right') ? `${s === 'left' ? 'Left' : 'Right'} side: ${SIDE[id](s, s === 'left' ? 'right' : 'left')}.` : '';
// The steps for one side. "Then do the other side" goes when no other side follows, and "the good arm" gets its name.
const NEXTSIDE = /(?:, | )?then (?:do the other side|(?:swap|change) (?:sides|legs|arms|feet|hands)(?: if you (?:like|need to))?|turn around)|^Do the other foot the same way.*$|^Swap feet if you like\.$| ?\bChange (?:sides|your bent leg after each set)\.$/i;
const oneSide = (l, s, last) => l.map(t => { let y = t.replace(/\byour good arm\b/i, s ? `your ${s === 'left' ? 'right' : 'left'} arm` : 'one arm').replace(/\bthe sore hand\b/i, s ? `your ${s} hand` : 'the other hand').replace(/\bthe sore arm\b/i, s ? `your ${s} arm` : 'that arm'); if (last) y = y.replace(NEXTSIDE, ''); return y; }).filter(t => t.trim());
const stepsOf = (id, s, last) => { const e = info(id); return { setup: e?.setup || [], do: oneSide(e?.do || MOVES[id].how, s, last), say: sideIs(id, s) }; };

// What it takes, and what to do without it.
const needOf = id => { const t = info(id)?.need; return t && !/^nothing$/i.test(t) ? low(t) : ''; };
const takes = id => { const t = needOf(id), k = window.KNOW.kit(id); return t ? `You need: ${t}.${k ? ` No ${k.thing}? ${k.swap ? `“${MOVES[k.swap].name}” does the same job.` : 'Leave this one out.'}` : ''}` : ''; };
function needs(id, up) { const k = window.KNOW.kit(id), t = needOf(id); return h('p', {}, h('b', {}, 'You need: '), t ? `${t.replace(/^nothing, /, 'nothing, ')}.` : 'nothing.', k && h('span', {}, ` No ${k.thing}? `, k.swap ? h('button', { class: 'link inl', onclick: () => page({ id: k.swap }, { up }) }, `Do “${MOVES[k.swap].name}” instead`) : 'Leave this one out', k.swap ? ', and tell your coach so your routine changes too.' : ' and tell your coach, who can pick another.')); }

// One exercise, all of it. First how much, then the figure, who has to be careful, the steps, and how it works.
function page(x, { up } = {}) {
  const id = x.id, m = MOVES[id], e = info(id), p = player(id, { x }), one = ['left', 'right'].includes(x.side) ? x.side : '', side = sideIs(id, one || x.first || 'left'), own = mine(id), r = own.find(([, r]) => r.items.includes(x))?.[1], why = [...(x.why || []), x.because].filter((t, k, a) => t && a.indexOf(t) === k), pressq = m.press && A.rec.nopress !== 'no', self = () => page(x, { up }), usual = x.sets ? null : window.KNOW.itemFor(id, window.KNOW.DOSE.medium);
  MORE.page(m.name, [h('div', { class: 'card dose' }, x.sets && h('p', { class: 'big' }, rounds(x)), usual && h('p', {}, h('b', {}, 'A usual start: '), `${rounds(usual)}. ${rest(usual)}`.trim(), h('span', { class: 'small' }, ' How much fits you comes with your routine.')), x.sets && h('p', {}, [rest(x), x.reps && e?.tempo ? `Speed: ${low(e.tempo).replace(/\.?$/, '.')}` : e?.tempo || ''].filter(Boolean).join(' ')), needs(id, self), h('p', {}, x.sets ? FINE(r?.cap || 4) : 'Mild discomfort is fine, as long as it settles by the next morning. Sharp or growing pain is not.'), x.note && h('p', {}, x.note)),
    h('div', { class: 'stagebox' }, p.box, p.flat, p.bar, legend(id, 0)),
    e?.care && h('div', { class: 'card halt' }, h('h3', {}, 'Not for everyone'), h('p', {}, e.care)),
    e ? [sec('Get set', steps(e.setup)), sec('Do it', side && h('p', { class: 'sideis' }, side), steps(oneSide(e.do, one, !!one)), !x.sets && e.tempo && h('p', {}, e.tempo)), sec('Breathing', h('p', {}, e.breath)), h('div', { class: 'feel' }, h('div', {}, h('h3', {}, 'What you should feel'), h('p', {}, e.feel)), h('div', {}, h('h3', {}, 'What you should not feel'), h('p', {}, e.notfeel))),
      h('div', { class: 'card halt' }, h('h3', {}, 'When to stop'), h('p', {}, e.stop), pressq && h('p', { class: 'small' }, 'Pressing is not for everyone. Your coach asks one safety question before the first time.')), sec('Common slips', h('ul', { class: 'slips' }, ...e.mistakes.map(k => h('li', {}, h('b', {}, k.x + '. '), k.fix)))), sec('How it works', h('p', {}, e.how), legend(id)),
      h('div', { class: 'feel' }, h('div', {}, h('h3', {}, 'Make it easier'), h('ul', {}, ...e.easier.map(t => h('li', {}, t)))), e.harder.length > 0 && h('div', {}, h('h3', {}, 'Make it harder'), h('ul', {}, ...e.harder.map(t => h('li', {}, t))), h('p', { class: 'small' }, 'Only when your coach says it is time for a step up.')))].flat()
      : [sec('Do it', steps(m.how)), h('p', { class: 'small' }, `Works: ${m.works}. Easier: ${m.easier}`)],
    why.length > 0 && sec('Why you have this one', h('p', {}, why.join(' '))),
    own.length > 0 && !x.sets && h('p', { class: 'small' }, `In your routine for ${own.map(([k, r]) => { const c = A.byId(k); return c ? low(A.short(c)) : low(r.title); }).join(' and ')}.`),
    h('p', { class: 'small' }, 'For learning, not medical advice. No physiotherapist has checked these pages yet.')], { up, clean: () => p.stop() });
}

// ---------- all exercises ----------
let kind = '', part = '', seek = '';
const regions = () => { const o = {}; for (const b of window.BOOK || []) for (const id of [...(b.strong || []), ...(b.ease || [])]) (o[id] ||= new Set()).add(b.region); return o; };
function library() {
  const R = regions(), warn = h('div', { 'aria-live': 'polite' }), list = h('div', { class: 'list' }), all = Object.keys(MOVES), regs = uniq(all.flatMap(id => [...(R[id] || [])]));
  const words = id => M.norm([MOVES[id].name, MOVES[id].works, ...(info(id) ? [...info(id).main, ...info(id).help].flatMap(n => [plain(n), window.PARTS?.parts?.[n]?.l || '']) : [])].join(' '));
  const fill = () => { MORE.danger(warn, seek); const q = M.norm(seek), l = all.filter(id => (!part || R[id]?.has(part)) && (!kind || info(id)?.act === kind) && (!q || q.split(' ').every(w => words(id).includes(w)))); list.replaceChildren(...(l.length ? l.map(id => { const own = mine(id); return h('button', { class: 'item', onclick: () => page({ id }) }, pic(id), h('div', {}, h('h3', {}, MOVES[id].name), h('p', { class: 'small' }, info(id) ? `${KINDS[info(id).act][1]} the ${uniq(info(id).main.map(plain)).slice(0, 2).map(low).join(' and ')}` : MOVES[id].works), own.length > 0 && h('p', { class: 'small own' }, ...own.map(([k]) => { const c = A.byId(k); return h('span', { style: c ? A.hue(c) : '' }, h('i', { class: 'hue' + (c ? '' : ' none') }), c ? A.short(c) : 'Whole body'); })))); }) : [h('p', {}, 'Nothing found. Try a body part, or fewer words.')])); };
  fill(); const chips = (label, l, get, set) => h('div', { class: 'chips scroll', role: 'group', 'aria-label': label }, ...l.map(([k, t]) => h('button', { class: 'chip', 'aria-pressed': String(get() === k), onclick: e => { set(k); for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); fill(); } }, t)));
  return [h('input', { class: 'num', type: 'search', placeholder: 'Search exercises or muscles', 'aria-label': 'Search the exercises', value: seek, oninput: e => { seek = e.target.value; fill(); } }), warn, chips('Kind', [['', 'All kinds'], ...Object.entries(KINDS).map(([k, v]) => [k, v[0]])], () => kind, k => { kind = k; }), chips('Body part', [['', 'Whole body'], ...regs.map(r => [r, A.REGIONS[r]])], () => part, k => { part = k; }), list, h('p', { class: 'small' }, `${all.length} exercises. Looking is free. What fits you, and how much, comes from the questions in each issue.`)];
}
return { stepsOf, needOf, takes, show, pic, look, clock, timed, muscle, deepOne, body3, later, page, player, library, legend, keyOf, info, sideOf, rounds, still, rest, len, on3d, night, SIMPLE, FINE };
};
