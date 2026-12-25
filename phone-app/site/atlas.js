// Dot Body: the detailed human. The body screen with its layers, and the smaller 3D pictures on the other screens.
// human.js draws. This file decides what is shown, where the issues are pinned and what a tap means.
{
const H = window.HUMAN, S = 'http://www.w3.org/2000/svg', D = () => window.PARTS || {}, bare = n => n.replace(/\.[lr]$/, ''), sideOfPart = n => n.endsWith('.l') ? 'left' : n.endsWith('.r') ? 'right' : '';
const FIELD = '#dfe6ff', MARK = '#ffd43b', calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
// Every view is a mix of layers. 1 is solid, less is see-through.
const VIEWS = {
  muscles: { n: 'Muscles', l: { muscles: 1, skeleton: 1, skin: .1 } }, skin: { n: 'Skin', l: { skin: 1 } }, fascia: { n: 'Fascia', l: { muscles: 1, skeleton: 1, sheath: .3 } }, bones: { n: 'Bones', l: { skeleton: 1, skin: .1 } },
  nerves: { n: 'Nerves', l: { nerves: 1, skeleton: .28, skin: .1 } }, vessels: { n: 'Blood vessels', l: { arteries: 1, veins: 1, skeleton: .28, skin: .1 } }, organs: { n: 'Organs', l: { organs: 1, skeleton: .3, skin: .1 } }
};
const LAYERS = [['skin', 'Skin'], ['sheath', 'Fascia'], ['muscles', 'Muscles'], ['skeleton', 'Bones'], ['nerves', 'Nerves'], ['arteries', 'Arteries'], ['veins', 'Veins'], ['organs', 'Organs']];
const PLAIN = { Skull: 'Skull', Mandible: 'Lower jaw', 'Hyoid bone': 'Small bone in the throat (hyoid)', Clavicle: 'Collarbone', Scapula: 'Shoulder blade', Humerus: 'Upper arm bone (humerus)', Radius: 'Forearm bone, thumb side (radius)', Ulna: 'Forearm bone, little finger side (ulna)', 'Hip bone': 'Hip bone', Sacrum: 'Base of the spine (sacrum)', Coccyx: 'Tailbone', Femur: 'Thigh bone (femur)', Patella: 'Kneecap', Tibia: 'Shin bone (tibia)', Fibula: 'Outer lower leg bone (fibula)', Talus: 'Ankle bone (talus)', Calcaneus: 'Heel bone', 'Body of sternum': 'Breastbone', 'Manubrium of sternum': 'Top of the breastbone', 'Xiphoid process': 'Tip of the breastbone', 'Medial meniscus': 'Inner knee cushion (meniscus)', 'Lateral meniscus': 'Outer knee cushion (meniscus)',
  Oesophagus: 'Food pipe', Trachea: 'Windpipe', Thymus: 'Thymus gland', Duodenum: 'First part of the small bowel', Jejunum: 'Small bowel', 'Ascending colon': 'Large bowel, right side', 'Transverse colon': 'Large bowel, across the top', 'Descending colon': 'Large bowel, left side', 'Sigmoid colon': 'Large bowel, last bend', 'Vermiform appendix': 'Appendix', 'Urinary bladder': 'Bladder', 'Suprarenal gland': 'Gland on top of the kidney', 'Small airways': 'Lung airways', 'Main airways': 'Main airways', 'Thyroid gland': 'Thyroid gland', Ureters: 'Tubes from the kidneys', 'Deep fascia': 'Deep fascia, the sleeve around your muscles', 'Spinal cord': 'Spinal cord' };
const ORD = { First: '1st', Second: '2nd', Third: '3rd', Fourth: '4th', Fifth: '5th', Sixth: '6th', Seventh: '7th', Eighth: '8th', Ninth: '9th', Tenth: '10th', Eleventh: '11th', Twelfth: '12th' };
// A name people can read, with the anatomy name after it when it differs.
function nameOf(n) {
  const b = bare(n), m = D().parts?.[b], s = sideOfPart(n); let t = m ? m.n : PLAIN[b]; if (!t) { const v = /^Vertebra ([CTL])(\d+)$/.exec(b), r = /^(\w+) rib$/.exec(b); t = v ? `Spine bone ${v[1]}${v[2]}, ${{ C: 'neck', T: 'upper back', L: 'low back' }[v[1]]}` : r && ORD[r[1]] ? `Rib ${parseInt(ORD[r[1]], 10)}` : b.replace(/ \(.*\)$/, ''); }
  return { t, l: m && m.l && m.l.toLowerCase() !== m.n.toLowerCase() ? m.l : '', do: m?.do || '', g: m?.g || '', s, b };
}
const KIND = { muscles: 'Muscle', skeleton: 'Bone or joint', nerves: 'Nerve', organs: 'Organ', arteries: 'Artery', veins: 'Vein', sheath: 'Fascia', skin: 'Skin' };

const ready = l => Promise.all(l.map(H.load));
const need = v => Object.keys(v).filter(k => v[k] > .01);
let can = null; const start = () => can ??= !!(H && H.start());
// Waits its turn, so a list with many still pictures never holds up a tap.
const line = []; let going = 0; const pump = () => { if (going || !line.length) return; going = 1; requestAnimationFrame(() => { const t = performance.now(); while (line.length && performance.now() - t < 20) line.shift()(); going = 0; pump(); }); };

// A figure inside a page that scrolls: sideways turns it, up and down still moves the page, and the wheel is left alone.
function inPage(el, steer) { el.addEventListener('wheel', e => e.stopImmediatePropagation()); steer(); el.style.touchAction = 'pan-y'; el.classList.add('inpage'); }
// ---------- one 3D picture in a box ----------
// { layers, tint, color, spots, cam, live, tap, label, pulse, plain }. Gives back { V, set, fly, stop } or null when 3D is not possible here.
function scene(box, o = {}) {
  if (!start()) return null; const c = document.createElement('canvas'); c.className = 'fig3'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', o.label || 'Picture of a body'); box.append(c);
  const V = H.view(c, { dpr: o.live ? 2 : 1.6 }); let raf = 0, dead = 0; Object.assign(V, { layers: o.layers || VIEWS.muscles.l, tint: o.tint || {}, spots: o.spots || [], floor: o.floor ?? 0, shadow: o.floor ? 1 : 0, plain: o.plain ? 1 : 0, hide: o.hide || null }); V.color = o.color || null; Object.assign(V.cam, o.cam || {});
  let t0 = 0; const beat = t => { if (dead) return; if (!c.isConnected) return api.stop(); t0 ||= t; if (t - t0 > 5300) { V.pulse = 1; V.beat = 0; V.draw(); return; } if (V.beat && !document.hidden && c.offsetParent) { V.pulse = .5 + .5 * Math.sin(t / 420); V.draw(); } raf = requestAnimationFrame(beat); };
  const api = { V, canvas: c, set(x) { for (const k in x) if (k === 'cam') Object.assign(V.cam, x.cam); else V[k] = x[k]; V.touch(); return ready(need(V.layers)).then(() => { if (!dead) V.draw(); }).catch(() => {}); }, fly(to, ms, done) { if (calm()) ms = 0; H.fly(V, to, ms, done); }, stop() { dead = 1; cancelAnimationFrame(raf); V.free(); ro.disconnect(); } };
  const ro = new ResizeObserver(() => { if (!c.isConnected) return api.stop(); if (o.live) V.ask(); else line.push(() => { if (c.isConnected && V.draw()) V.free(); }), pump(); });
  if (o.live) { V.touch(); ready(need(V.layers)).then(() => { if (dead) return; ro.observe(c); V.draw(); o.ready?.(api); if (o.beat && !calm()) { V.beat = 1; raf = requestAnimationFrame(beat); } else V.pulse = 1; }).catch(() => o.fail?.()); const hold = () => H.steer(V, c, { tap: o.tap, moved: o.moved, lim: o.lim || [1, 7] }); o.full ? hold() : inPage(c, hold); c.classList.add('live'); }
  else { V.pulse = 1; ready(need(V.layers)).then(() => { V.touch(); if (!dead) ro.observe(c); }).catch(() => o.fail?.()); }
  return api;
}

// ---------- where an issue sits ----------
// The very spot they tapped, or the middle of the zones it covers.
const REGAT = { shoulder: 'deltoid-lateral', neck: 'neck:back', upback: 'trap-middle', back: 'lower-back', hip: 'gluteal-medius', thigh: 'quad-rectus-femoris', knee: 'knees', shin: 'calves', arm: 'forearm', chest: 'chest-upper', belly: 'abs' };
const mid = l => l[0].map((_, i) => l.reduce((s, p) => s + p[i], 0) / l.length);
const zoneAt = (slug, side, back) => { const f = s => H.at(`${slug}|${s}`) || H.at(`${slug}:${back ? 'back' : 'front'}|${s}`) || H.at(`${slug}:back|${s}`); return side ? f(side) : f('left') && f('right') ? mid([f('left'), f('right')]) : null; };
function spotsOf(c) {
  if (c.at3) return [[...c.at3, .055]]; const z = (c.zones || []).map(k => { const [s, d] = k.split('|'); return zoneAt(s, d || (c.side !== 'both' && c.side) || ''); }).filter(Boolean); if (z.length) return z.slice(0, 4).map(p => [p[0], p[1], p[2], Math.min(.075, p[3] || .055)]);
  const s = REGAT[c.region]; if (!s) return []; return (c.side === 'both' ? ['left', 'right'] : [c.side || '']).map(d => zoneAt(s, d)).filter(Boolean).map(p => [p[0], p[1], p[2], .065]);
}
// The way the skin faces at a spot, so the camera can look straight at it.
const yawOf = p => { const leg = p[1] < .8, cx = leg ? Math.sign(p[0]) * .1 : Math.abs(p[0]) > .17 && p[1] < 1.36 ? Math.sign(p[0]) * .2 : 0, x = p[0] - cx, z = p[2] + (leg ? .02 : .01); return Math.atan2(x * .8, z) * 180 / Math.PI; };
const camAt = (l, dist = 2) => { const p = mid(l.map(x => x.slice(0, 3))), w = l.length > 1 ? Math.max(...l.map(q => Math.hypot(q[0] - p[0], q[1] - p[1]))) : 0; return { yaw: l.length > 1 && Math.abs(p[0]) < .03 ? p[2] < -.02 ? 180 : 0 : yawOf(p), pitch: 6, dist: dist + w * 5, at: [p[0] * .8, p[1], p[2] * .5] }; };

// ---------- the body screen ----------
function body(A) {
  const $ = A.$, h = A.h, box = $('#stage'); if (!start()) return null;
  const st = { view: 'muscles', mix: { ...VIEWS.muscles.l }, peel: 0, line: '', pins: true }, pins = $('#pins'), root = $('#body'); let hit = null, up = false, back = false;
  const looks = () => st.view === 'mix' ? st.mix : VIEWS[st.view].l;
  const sc = scene(box, { full: 1, live: 1, label: 'A detailed body. Tap the part that bothers you, drag to turn it, pinch to zoom.', floor: .16, layers: looks(), cam: { yaw: 0, pitch: 3, dist: 6.15, at: [0, .86, 0] }, tap, moved: () => side(), ready: () => { up = true; root.classList.add('d3'); $('#map').style.display = 'none'; sc.V.canvas.style.opacity = 1; draw(); say(''); }, fail: () => { say(''); sc.stop(); sc.canvas.remove(); } });
  if (!sc) return null; const V = sc.V; V.floorc = '#ffffff'; V.canvas.style.opacity = 0; V.onDraw = place;
  const say = t => { const e = $('#loading'); e.textContent = t; e.hidden = !t; }; if (!up) say('Bringing in the detailed body');
  const side = () => { const b = Math.cos(V.cam.yaw * Math.PI / 180) < 0; if (b !== back) { back = b; $('#flipt').textContent = b ? 'Front' : 'Back'; } };
  // What the colours and the glow stand for right now.
  function draw() {
    if (!up) return; const F = st.view === 'fascia' && st.line && D().lines?.find(l => l.id === st.line), t = {}; if (F) for (const p of F.parts) for (const s of ['', '.l', '.r']) t[p + s] = { c: '#7ff0dc', e: .85 };
    if (hit?.part && hit.layer !== 'skin') t[hit.part.n] = { c: MARK, e: .8 }; V.pulse = 1; V.tint = t; V.hide = st.peel ? (p, L) => L === 'muscles' && (D().parts?.[bare(p.n)]?.deep ?? 0) < st.peel : null; V.layers = looks();
    V.spots = [...A.live().flatMap(c => spotsOf(c).map(p => ({ p: p.slice(0, 3), r: p[3], c: A.solid(c), a: .8 }))), ...(hit ? [{ p: hit.at, r: .045, c: '#ff4d86', a: 1 }] : [])];
    const miss = need(V.layers).filter(k => !H.LAY[k]); if (miss.length) { say(`Bringing in the ${LAYERS.find(x => x[0] === miss[0])[1].toLowerCase()}`); ready(miss).then(() => { say(''); V.touch(); V.draw(); }).catch(() => { say(''); A.toast('That view did not load. Check your connection and try again'); }); }
    V.touch(); V.draw(); chips(); label();
  }
  // One label per issue at the edge of the picture, with a line to its spot. Labels on the same side make room for each other.
  let tags = [];
  function label() { tags = st.pins ? A.live().map(c => { const p = spotsOf(c)[0]; if (!p) return null; const n = A.painNow(c), e = h('button', { class: 'pin', style: A.hue(c), 'aria-label': `Open: ${c.title}${n === '' ? '' : `, ${n} out of 10`}`, onclick: () => A.go('space', c.id) }, h('b', {}, A.short(c)), n !== '' && h('span', {}, `${n}/10`)), l = document.createElementNS(S, 'path'), d = document.createElementNS(S, 'circle'); d.setAttribute('r', 6); for (const x of [l, d]) x.setAttribute('style', A.hue(c)); return { c, p, e, l, d }; }).filter(Boolean) : []; const svg = document.createElementNS(S, 'svg'); svg.setAttribute('aria-hidden', 'true'); svg.append(...tags.flatMap(t => [t.l, t.d])); pins.replaceChildren(svg, ...tags.map(t => t.e)); place(); }
  function place() {
    if (!tags.length || pins.hidden) return; const w = V.canvas.clientWidth, hh = V.canvas.clientHeight, y0 = V.cam.yaw * Math.PI / 180; if (!w) return;
    for (const t of tags) { const [x, y] = V.project(t.p); t.x = x; t.y = y; const f = Math.sin(y0) * t.p[0] * 1.2 + Math.cos(y0) * (t.p[2] + .01) * 2.2; t.far = f < -.03; t.w ||= t.e.offsetWidth || 74; t.h ||= t.e.offsetHeight || 44; t.right = x > w / 2 + 2 || Math.abs(x - w / 2) <= 2 && tags.indexOf(t) % 2 === 1; }
    for (const s of [true, false]) { const l = tags.filter(t => t.right === s).sort((a, b) => a.y - b.y); let y = 6; for (const t of l) { t.ty = Math.max(y, Math.min(hh - 60, t.y - t.h / 2)); y = t.ty + t.h + 8; } let e = hh - 8; for (const t of l.reverse()) { t.ty = Math.min(t.ty, e - t.h); e = t.ty - 8; } }
    for (const t of tags) { const tx = t.right ? w - t.w - 10 : 10, ex = t.right ? tx - 2 : tx + t.w + 2, ey = t.ty + t.h / 2; t.e.style.transform = `translate(${tx.toFixed(1)}px,${t.ty.toFixed(1)}px)`; t.l.setAttribute('d', `M${ex.toFixed(1)} ${ey.toFixed(1)}L${t.x.toFixed(1)} ${t.y.toFixed(1)}`); t.d.setAttribute('cx', t.x.toFixed(1)); t.d.setAttribute('cy', t.y.toFixed(1)); const o = t.far ? .35 : 1; t.l.style.opacity = t.d.style.opacity = o; const out = t.x < -10 || t.x > w + 10 || t.y < -10 || t.y > hh + 10; t.e.style.visibility = t.l.style.visibility = t.d.style.visibility = out ? 'hidden' : ''; }
  }
  // Views along the bottom, and what belongs to the open view above them.
  function chips() {
    const F = st.view === 'fascia', L = D().lines || [], on = F && L.find(l => l.id === st.line);
    $('#views').replaceChildren(...Object.entries(VIEWS).map(([k, v]) => h('button', { class: 'vchip', 'aria-pressed': String(st.view === k), onclick: e => { st.view = k; st.mix = { ...v.l }; if (k !== 'fascia') st.line = ''; st.peel = 0; draw(); $('#views [aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); } }, v.n)), h('button', { class: 'vchip', 'aria-pressed': String(st.view === 'mix'), onclick: mixer }, 'Mix your own'));
    $('#under').replaceChildren(...(F && L.length ? [h('div', { class: 'chips scroll' }, ...L.map(l => h('button', { class: 'vchip lo', 'aria-pressed': String(st.line === l.id), onclick: () => { st.line = st.line === l.id ? '' : l.id; draw(); if (st.line) $('#under [aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); } }, l.n.split(',')[0]))), on && h('div', { class: 'note' }, h('p', {}, h('b', {}, on.n + '. '), on.say), h('p', { class: 'small' }, A.EVID[on.ev] + (on.means ? ' ' + on.means : '')))].filter(Boolean) : []));
    $('.hint').hidden = !!(hit || on);
  }
  // Any mix of layers, and a slider that takes the outer muscles away.
  function mixer() {
    st.view = 'mix'; closeUp(); draw(); const row = (n, v, max, step, set, label) => h('label', { class: 'mixrow' }, h('span', {}, n), h('input', { type: 'range', min: 0, max, step, value: v, 'aria-label': label || n, oninput: e => { set(+e.target.value); draw(); } }));
    const s = h('div', { class: 'sheet low', role: 'dialog', 'aria-label': 'Mix the layers' }, h('div', { class: 'top' }, h('div', {}, h('h2', {}, 'Mix the layers'), h('p', { class: 'small' }, 'Slide each one from hidden to solid. Lay anything over anything.')), h('button', { class: 'x', 'aria-label': 'Close', onclick: () => { $('#sheet').replaceChildren(); shiftTo(0); $('.hint').hidden = false; } }, '×')), h('div', { class: 'mix' }, ...LAYERS.map(([k, n]) => row(n, st.mix[k] || 0, 1, .05, v => { st.mix[k] = v; })), row('Peel muscles', st.peel, 3, 1, v => { st.peel = v; }, 'Take away the outer muscles')));
    $('#sheet').replaceChildren(s); $('.hint').hidden = true; shiftTo(.34);
  }
  const shiftTo = (y, to = {}) => sc.fly({ yaw: V.cam.yaw, dist: y ? 6.6 : 6.15, at: [0, .86, 0], pitch: 3, shift: [0, y], ...to }, 420);
  function closeUp() { hit = null; }
  // Everything that lies under the finger, from the outside in.
  function deep(x, y) {
    const out = [], seen = new Set(), add = r => { if (r && !seen.has(r.part.n)) { seen.add(r.part.n); out.push({ layer: r.layer, n: r.part.n }); return true; } }, old = V.hide, gone = new Set(); if (H.LAY.muscles) for (let i = 0; i < 4; i++) { V.hide = (p, L) => gone.has(p.n) || !!old?.(p, L); V.touch(); const r = V.pick(x, y, ['muscles']); if (!r) break; add(r); gone.add(r.part.n); } V.hide = old; V.touch();
    for (const L of ['skeleton', 'organs']) if (H.LAY[L]) add(V.pick(x, y, [L])); for (const L of ['nerves', 'arteries', 'veins']) if (H.LAY[L]) { let r = null; for (const d of [0, 7, 14, 22]) { for (let a = 0; a < (d ? 8 : 1) && !r; a++) r = V.pick(x + d * Math.cos(a * .785), y + d * Math.sin(a * .785), [L]); if (r) break; } add(r); } return out;
  }
  function tap(x, y) {
    if ($('#hello')) return; const r = V.pick(x, y, ['skin']) || V.pick(x, y); if (!r) { if (hit) { A.closeSheet(); } return; } const top = V.pick(x, y) || r, z = H.zoneAt(r.at); navigator.vibrate?.(8);
    if (!z || /^head|^hair/.test(z.z)) { A.closeSheet(); hit = { at: r.at, part: top.part, layer: top.layer }; draw(); return A.toast('I have no rules for the head yet. Tell your coach about it instead', ['Tell my coach', () => { A.closeSheet(); A.go('coach', 'gen'); $('#box').focus(); }]); }
    const [slug, v] = z.z.split(':'), face = v || (slug === 'feet' ? r.at[1] > .045 ? 'front' : 'back' : r.at[2] < -.02 ? 'back' : 'front'), key = slug + '|' + z.side, near = [], ry = V.cam.yaw * Math.PI / 180; const under = deep(x, y); hit = { at: r.at, part: top.part, layer: top.layer, under };
    for (const [a, b] of [[.05, 0], [-.05, 0], [0, .055], [0, -.055], [.075, .03], [-.075, .03]]) { const q = H.zoneAt([r.at[0] + Math.cos(ry) * a, r.at[1] + b, r.at[2] - Math.sin(ry) * a]); if (!q || /^head|^hair/.test(q.z)) continue; const k = q.z.split(':')[0] + '|' + q.side; if (k !== key && !near.includes(k)) near.push(k); }
    A.pickZone(key, near.slice(0, 3), face, r.at); draw(); look();
  }
  // Brings the spot into the gap above the sheet.
  function look() { requestAnimationFrame(() => { if (!hit) return; const s = $('#sheet').firstElementChild, H0 = V.canvas.clientHeight, top = V.canvas.getBoundingClientRect().top, gap = Math.max(120, (s ? s.getBoundingClientRect().top : innerHeight) - top); sc.fly({ yaw: Math.abs(((yawOf(hit.at) - V.cam.yaw) % 360 + 540) % 360 - 180) > 55 ? yawOf(hit.at) : V.cam.yaw, pitch: 4, dist: 2.5, at: hit.at, shift: [0, 1 - gap / H0] }, 460); }); }
  const api = {
    draw, tap, V, st, get on() { return up; }, get hit() { return hit; },
    close() { if (!up) return; const was = hit; hit = null; if (was || V.shift?.[1]) sc.fly({ yaw: Math.round(V.cam.yaw / 90) * 90, dist: 6.15, at: [0, .86, 0], pitch: 3, shift: [0, 0] }, 460); draw(); },
    flip() { sc.fly({ yaw: back ? 0 : 180 }, 620, side); },
    // The list for the sheet: what lies there, from the outside in.
    here() { if (!hit?.under?.length) return null; const l = hit.under.map(x => ({ ...x, ...nameOf(x.n) })); return h('details', { class: 'more here' }, h('summary', {}, h('span', { class: 'bn' }, h('b', {}, 'What is under your finger'), h('span', { class: 'small' }, l.slice(0, 2).map(x => x.t).join(', ') + (l.length > 2 ? ` and ${l.length - 2} more` : '')))), h('div', {}, ...l.map(x => h('button', { class: 'row', onclick: () => { hit.part = { n: x.n }; hit.layer = x.layer; if (x.layer !== 'muscles') { const v = { skeleton: 'bones', nerves: 'nerves', organs: 'organs', arteries: 'vessels', veins: 'vessels' }[x.layer]; if (v && !(looks()[x.layer] > .3)) { st.view = v; st.mix = { ...VIEWS[v].l }; } } else if (!(looks().muscles > .3)) { st.view = 'muscles'; } st.peel = x.layer === 'muscles' ? Math.min(3, D().parts?.[x.b]?.deep ?? 0) : 0; draw(); } }, h('span', {}, h('b', {}, x.t), h('span', { class: 'small', style: 'display:block' }, [KIND[x.layer], x.l].filter(Boolean).join(', ') + (x.do ? '. ' + x.do : ''))), h('span', { class: 'link' }, 'Show'))))); }
  };
  return api;
}
window.ATLAS = { inPage, start, scene, body, spotsOf, camAt, yawOf, nameOf, KIND, VIEWS, LAYERS, FIELD, MARK, bare };
}
