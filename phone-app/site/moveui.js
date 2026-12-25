// Dot Body: how an exercise is shown. A moving 3D body with the working muscles lit, every step written out, and a library of all of them.
// stage.js moves the body, moves3d.js has the poses, moveinfo.js has the words. Without 3D the older drawing takes its place.
window.MOVEUI = (A, MORE) => {
const { h, MOVES } = A, M = window.MEM, S = 'http://www.w3.org/2000/svg', info = id => window.MOVEINFO?.[id] || null, low = s => s ? s[0].toLowerCase() + s.slice(1) : s;
const icon = d => { const s = document.createElementNS(S, 'svg'), p = document.createElementNS(S, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', d); s.append(p); return s; };
const KINDS = { work: ['Strengthen', 'Works'], stretch: ['Stretch', 'Stretches'], press: ['Press', 'Presses on'], move: ['Loosen', 'Moves'] }, plain = n => window.ATLAS?.nameOf(n).t || n, uniq = l => [...new Set(l)];
const sideOf = x => x?.side === 'right' ? 'r' : x?.side === 'left' ? 'l' : undefined;
// In the dark look the floor under the figure is dimmer. A running session always shows it on a light ground.
const night = () => { const t = document.documentElement.dataset.theme; return t ? t === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches; };
// A picture of one exercise in this box. Moving when live, one frame when not.
function show(box, id, o = {}) {
  const old = () => { box.querySelector('.fig3')?.remove(); return window.FIG.figure(box, MOVES[id].fig, o.live ? { period: o.period || 3400 } : { still: true, at: .85 }); };
  if (!window.STAGE || !window.MOVES3D?.[id] || !window.HUMAN?.start()) return old();
  let f = null, back = null; const say = `${MOVES[id].name}${info(id) ? '. Works hardest: ' + uniq(info(id).main.map(plain)).join(', ') : ''}`; box.classList.add('three3');
  f = window.STAGE.figure(box, id, { floor: night() && !box.closest('#play') ? '#33447f' : undefined, still: !o.live, pose: o.live ? undefined : Math.min(1, window.MOVES3D[id].k.length - 1), label: say, side: o.side, tick: o.tick, ready: () => { box.classList.add('ready'); o.ready?.(f); }, fail: () => { f?.stop(); back = old(); } });
  return f || old();
}
// Pictures in a long list are drawn when they come into view.
const seen = new WeakMap(), eye = 'IntersectionObserver' in window ? new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { eye.unobserve(e.target); const x = seen.get(e.target); if (x && e.target.isConnected) show(e.target, ...x); } }, { rootMargin: '200px' }) : null;
function pic(id, o = {}) { const b = h('div', { class: 'pic' }); seen.set(b, [id, o]); if (eye) eye.observe(b); else requestAnimationFrame(() => show(b, id, o)); return b; }

const steps = l => h('ol', { class: 'steps' }, ...l.map(t => h('li', {}, t))), sec = (t, ...x) => h('div', { class: 'sec' }, h('h2', {}, t), ...x);
// Which colour means what, with the names, so the picture can be read without guessing.
function legend(id) { const e = info(id); if (!e) return null; const k = KINDS[e.act], one = (c, t, l) => l.length > 0 && h('div', { class: 'lg' }, h('i', { style: `background:${c}` }), h('p', {}, h('b', {}, t + ' '), l.join(', ') + '.')); const m = uniq(e.main.map(plain)).map(low), hp = uniq(e.help.map(plain)).map(low).filter(x => !m.includes(x)); return h('div', { class: 'legend' }, one(window.STAGE?.HUE?.[e.act] || '#ff3d7f', { work: 'Works hardest:', stretch: 'Gets stretched:', press: 'Gets pressed:', move: 'Moves:' }[e.act], m), one(window.STAGE?.HUE?.help || '#ffcf33', 'Helps:', hp)); }
// The moving figure with its buttons: stop and go, slower, turn, muscles or skin.
function player(id, o = {}) {
  const box = h('div', { class: 'pic live' }), e = info(id), cap = h('p', { class: 'cap', 'aria-hidden': 'true' }); let f = null, slow = false, look = 'muscle';
  const pp = h('button', { class: 'vchip', 'aria-pressed': 'false', onclick: () => { if (!f?.st) return; f.st.pause = !f.st.pause; pp.textContent = f.st.pause ? 'Play' : 'Pause'; } }, 'Pause');
  const bar = h('div', { class: 'chips scroll looks', role: 'group', 'aria-label': 'The figure' }, pp, h('button', { class: 'vchip', 'aria-pressed': 'false', onclick: ev => { if (!f?.st) return; slow = !slow; f.st.speed = slow ? .5 : 1; ev.currentTarget.setAttribute('aria-pressed', String(slow)); } }, 'Slower'), h('button', { class: 'vchip', onclick: () => turn(45) }, 'Turn'), h('button', { class: 'vchip', 'aria-pressed': 'false', onclick: ev => { look = look === 'muscle' ? 'skin' : 'muscle'; f?.look?.(look); ev.currentTarget.setAttribute('aria-pressed', String(look === 'skin')); } }, 'Skin'), h('button', { class: 'vchip', onclick: () => { if (f?.refit) f.refit(); } }, 'Reset'));
  const turn = d => { const V = f?.view; if (!V) return; f.st.free = 1; const from = V.cam.yaw, t0 = performance.now(), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, go = n => { const k = calm ? 1 : Math.min(1, (n - t0) / 350); V.cam.yaw = from + d * k * (2 - k); if (f.st.pause || calm) f.show(); if (k < 1 && box.isConnected) requestAnimationFrame(go); }; requestAnimationFrame(go); };
  const mount = () => { f = show(box, id, { live: true, side: sideOf(o.x), tick: o.tick, ready: g => { f = g || f; const V = f?.view; if (V && window.HUMAN?.steer) window.ATLAS.inPage(f.canvas, () => window.HUMAN.steer(V, f.canvas, { moved: () => { f.st.free = 1; if (f.st.pause) f.show(); }, lim: [1.5, 14] })); } }); if (!f?.view) bar.hidden = true; };
  requestAnimationFrame(() => { if (box.isConnected) mount(); }); box.append(cap);
  return { box, bar, stop: () => f?.stop(), get f() { return f; }, cap };
}

const dose = x => A.dose(x), mine = id => Object.entries(A.rec.routines).filter(([, r]) => r.items.some(x => x.id === id));
// One exercise, all of it.
function page(x, { up } = {}) {
  const id = x.id, m = MOVES[id], e = info(id), p = player(id, { x }), own = mine(id), why = [...(x.why || []), x.because].filter((t, k, a) => t && a.indexOf(t) === k), pressq = m.press && A.rec.nopress !== 'no';
  MORE.page(m.name, [h('div', { class: 'stagebox' }, p.box, p.bar), legend(id),
    x.sets && h('div', { class: 'card dose' }, h('b', { class: 'big' }, dose(x)), e?.tempo && h('p', { class: 'small' }, e.tempo), x.note && h('p', { class: 'small' }, x.note)),
    why.length > 0 && sec('Why you have this one', h('p', {}, why.join(' '))),
    e ? [sec('Get set', steps(e.setup)), sec('Do it', steps(e.do), !x.sets && e.tempo && h('p', { class: 'small' }, e.tempo)), sec('Breathing', h('p', {}, e.breath)), h('div', { class: 'feel' }, h('div', {}, h('h3', {}, 'You should feel'), h('p', {}, e.feel.replace(/^You should feel /, '').replace(/^./, c => c.toUpperCase()))), h('div', {}, h('h3', {}, 'You should not feel'), h('p', {}, e.notfeel.replace(/^You should not feel /, '').replace(/^./, c => c.toUpperCase())))),
      sec('Common slips', h('ul', { class: 'slips' }, ...e.mistakes.map(k => h('li', {}, h('b', {}, k.x + '. '), k.fix)))), h('div', { class: 'card halt' }, h('h3', {}, 'When to stop'), h('p', {}, e.stop), pressq && h('p', { class: 'small' }, 'Pressing is not for everyone. Your coach asks one safety question before the first time.')), sec('How it works', h('p', {}, e.how)),
      h('div', { class: 'feel' }, h('div', {}, h('h3', {}, 'Make it easier'), h('ul', {}, ...e.easier.map(t => h('li', {}, t)))), e.harder.length > 0 && h('div', {}, h('h3', {}, 'Make it harder'), h('ul', {}, ...e.harder.map(t => h('li', {}, t))), h('p', { class: 'small' }, 'Only when your coach says it is time for a step up.'))), e.need && h('p', { class: 'small' }, `You need: ${low(e.need)}.`)].flat()
      : [sec('Do it', steps(m.how)), h('p', { class: 'small' }, `Works: ${m.works}. Easier: ${m.easier}`)],
    own.length > 0 && !x.sets && h('p', { class: 'small' }, `In your routine for ${own.map(([k, r]) => { const c = A.byId(k); return c ? low(A.short(c)) : low(r.title); }).join(' and ')}.`),
    h('p', { class: 'small' }, 'For learning, not medical advice. No physiotherapist has checked these pages yet.')], { up, clean: () => p.stop() });
}

// ---------- all exercises ----------
let kind = '', part = '', seek = '';
const regions = () => { const o = {}; for (const b of window.BOOK || []) for (const id of [...(b.strong || []), ...(b.ease || [])]) (o[id] ||= new Set()).add(b.region); return o; };
function library() {
  const R = regions(), list = h('div', { class: 'list' }), all = Object.keys(MOVES), regs = uniq(all.flatMap(id => [...(R[id] || [])]));
  const words = id => M.norm([MOVES[id].name, MOVES[id].works, ...(info(id) ? [...info(id).main, ...info(id).help].flatMap(n => [plain(n), window.PARTS?.parts?.[n]?.l || '']) : [])].join(' '));
  const fill = () => { const q = M.norm(seek), l = all.filter(id => (!part || R[id]?.has(part)) && (!kind || info(id)?.act === kind) && (!q || q.split(' ').every(w => words(id).includes(w)))); list.replaceChildren(...(l.length ? l.map(id => { const own = mine(id); return h('button', { class: 'item', onclick: () => page({ id }) }, pic(id), h('div', {}, h('h3', {}, MOVES[id].name), h('p', { class: 'small' }, info(id) ? `${KINDS[info(id).act][1]} the ${uniq(info(id).main.map(plain)).slice(0, 2).map(low).join(' and ')}` : MOVES[id].works), own.length > 0 && h('p', { class: 'small own' }, ...own.map(([k]) => { const c = A.byId(k); return h('span', { style: c ? A.hue(c) : '' }, h('i', { class: 'hue' + (c ? '' : ' none') }), c ? A.short(c) : 'Whole body'); })))); }) : [h('p', {}, 'Nothing found. Try a body part, or fewer words.')])); };
  fill(); const chips = (label, l, get, set) => h('div', { class: 'chips scroll', role: 'group', 'aria-label': label }, ...l.map(([k, t]) => h('button', { class: 'chip', 'aria-pressed': String(get() === k), onclick: e => { set(k); for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); fill(); } }, t)));
  return [h('input', { class: 'num', type: 'search', placeholder: 'Search exercises or muscles', 'aria-label': 'Search the exercises', value: seek, oninput: e => { seek = e.target.value; fill(); } }), chips('Kind', [['', 'All kinds'], ...Object.entries(KINDS).map(([k, v]) => [k, v[0]])], () => kind, k => { kind = k; }), chips('Body part', [['', 'Whole body'], ...regs.map(r => [r, A.REGIONS[r]])], () => part, k => { part = k; }), list, h('p', { class: 'small' }, `${all.length} exercises. Looking is free. What fits you, and how much, comes from the questions in each issue.`)];
}
return { show, pic, page, player, library, legend, info, sideOf };
};
