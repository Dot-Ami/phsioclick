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
// The side a fascia line shows best from.
const LINEYAW = { back: 180, front: 0, side: 90, spiral: 25, arm_front: 0, arm_back: 180, back_cross: 180, front_cross: 0, deep_front: 0 };
const LAYERS = [['skin', 'Skin'], ['sheath', 'Fascia'], ['muscles', 'Muscles'], ['skeleton', 'Bones'], ['nerves', 'Nerves'], ['arteries', 'Arteries'], ['veins', 'Veins'], ['organs', 'Organs']];
const PLAIN = { Skull: 'Skull', Mandible: 'Lower jaw', 'Hyoid bone': 'Small bone in the throat (hyoid)', Clavicle: 'Collarbone', Scapula: 'Shoulder blade', Humerus: 'Upper arm bone (humerus)', Radius: 'Forearm bone, thumb side (radius)', Ulna: 'Forearm bone, little finger side (ulna)', 'Hip bone': 'Hip bone', Sacrum: 'Base of the spine (sacrum)', Coccyx: 'Tailbone', 'Sacrococcygeal symphysis': 'Joint of the tailbone', 'Pubic symphysis': 'Front joint of the pelvis', Femur: 'Thigh bone (femur)', Patella: 'Kneecap', Tibia: 'Shin bone (tibia)', Fibula: 'Outer lower leg bone (fibula)', Talus: 'Ankle bone (talus)', Calcaneus: 'Heel bone', 'Body of sternum': 'Breastbone', 'Manubrium of sternum': 'Top of the breastbone', 'Xiphoid process': 'Tip of the breastbone', 'Medial meniscus': 'Inner knee cushion (meniscus)', 'Lateral meniscus': 'Outer knee cushion (meniscus)',
  Oesophagus: 'Food pipe', Trachea: 'Windpipe', Thymus: 'Thymus gland', Duodenum: 'First part of the small bowel', Jejunum: 'Small bowel', 'Ascending colon': 'Large bowel, right side', 'Transverse colon': 'Large bowel, across the top', 'Descending colon': 'Large bowel, left side', 'Sigmoid colon': 'Large bowel, last bend', 'Vermiform appendix': 'Appendix', 'Urinary bladder': 'Bladder', 'Suprarenal gland': 'Gland on top of the kidney', 'Small airways': 'Lung airways', 'Main airways': 'Main airways', 'Thyroid gland': 'Thyroid gland', Ureters: 'Tubes from the kidneys', 'Deep fascia': 'Deep fascia, the sleeve around your muscles', 'Spinal cord': 'Spinal cord', 'Atlas (C1)': 'Top neck bone (atlas)', 'Axis (C2)': 'Second neck bone (axis)', 'Interosseous membrane of leg': 'Tough sheet between the lower leg bones', 'Interosseous membrane of forearm': 'Tough sheet between the forearm bones', 'Oblique cord': 'Tough sheet between the forearm bones', 'External intercostal membrane': 'Thin sheet between the ribs', 'Internal intercostal membrane': 'Thin sheet between the ribs', 'Infrapatellar fat pad': 'Fat pad below the kneecap', 'Acetabular labrum': 'Rim of the hip socket', 'Glenoid labrum': 'Rim of the shoulder socket', 'Thyroid cartilage': 'Voice box cartilage', 'Cricoid cartilage': 'Ring under the voice box', 'Sesamoid bones of foot': 'Small round bones under the big toe', 'Nasal septal cartilage': 'Nose cartilage', 'Major alar cartilage': 'Nose cartilage', 'Lateral process of nasal septal cartilage': 'Nose cartilage', 'Meniscopatellar ligament': 'Ligament of the knee' };
const ORD = { First: '1st', Second: '2nd', Third: '3rd', Fourth: '4th', Fifth: '5th', Sixth: '6th', Seventh: '7th', Eighth: '8th', Ninth: '9th', Tenth: '10th', Eleventh: '11th', Twelfth: '12th' };
// Everyday words for the hundreds of small bones, bands and joint parts, by where they sit.
const NTH = ['First', 'Second', 'Third', 'Fourth', 'Fifth'], FINGER = ['thumb', 'index finger', 'middle finger', 'ring finger', 'little finger'], TOE = ['big', 'second', 'third', 'fourth', 'little'];
const AREA = [[/knee|poplite|cruciate|fibular head|(tibial|fibular) collateral|menisc|patell/i, 'knee'], [/talofibular|tibiofibular|tibiotalar|tibiocalcaneal|tibionavicular|calcaneofibular|talocalcaneal/i, 'ankle'], [/foot|plantar|tars|calcane|cune|cuboid|navicular/i, 'foot'], [/^(Annular|Quadrate|Radial collateral ligament$|Ulnar collateral ligament$)/, 'elbow'], [/metacarp|interphalangeal/i, 'hand'], [/carp|capit|hamate|lunate|triquetr|pis[io]|scaph|radio-ulnar|ulno|wrist/i, 'wrist'], [/humeral|acromi|Conoid|^Trapezoid|scapular/, 'shoulder'], [/clavicular/, 'collarbone'], [/femoral|femur|acetabul|orbicularis/i, 'hip'], [/sacr|iliolumbar|pub|Obturator|Intercornual/i, 'pelvis'], [/mandibular|Pterygo|Stylo/, 'jaw'], [/longitudinal|flava|spinous|Intertransverse|Costotransverse|head of rib/, 'spine'], [/Nuchal/, 'neck'], [/thyr|cric|hyoid/i, 'throat']];
function plainPart(b, L) {
  let m; const nth = w => NTH.indexOf(w); if (b === '?x') return 'Small artery'; if (/hyoid|digastric/i.test(b) && /muscle|digastric/.test(b) && !/nerve/i.test(b)) return 'Throat muscle';
  if ((m = /^Intervertebral disc (\w+)-(\w+)/.exec(b))) return `Disc between ${m[1]} and ${m[2]}`; if ((m = /^Costal cartilage of (\w+) rib/.exec(b))) return `Cartilage of rib ${parseInt(ORD[m[1][0].toUpperCase() + m[1].slice(1)], 10)}`;
  if ((m = /phalanx of (\w+) finger of (hand|foot)$/.exec(b))) { const i = nth(m[1][0].toUpperCase() + m[1].slice(1)); return `Bone of the ${m[2] === 'hand' ? FINGER[i] : TOE[i] + ' toe'}`; } if ((m = /^(\w+) meta(carpal|tarsal) bone$/.exec(b))) return m[2] === 'carpal' ? `Hand bone to the ${FINGER[nth(m[1])]}` : `Foot bone to the ${TOE[nth(m[1])]} toe`;
  if ((m = /^(Scaphoid|Lunate|Triquetrum|Pisiform|Trapezium|Trapezoid|Capitate|Hamate) bone$/.exec(b))) return `Wrist bone (${m[1].toLowerCase()})`; if ((m = /^(Cuboid|Navicular|\w+ cuneiform) bone$/.exec(b))) return `Midfoot bone (${m[1].toLowerCase()})`;
  if (/ligament|capsule|Articular disc|Zona|symphysis|Interpubic|Obturator membrane/i.test(b)) { const a = AREA.find(x => x[0].test(b)); return a ? `${/ligament|Zona/i.test(b) ? 'Ligament' : 'Joint tissue'} of the ${a[1]}` : ''; }
  return L === 'muscles' ? 'Face muscle' : '';
}
// A name people can read, with the anatomy name after it when it differs.
function nameOf(n, L) {
  const b = bare(n), m = D().parts?.[b], s = sideOfPart(n); let t = m ? m.n : PLAIN[b] || plainPart(b, L); if (!t) { const v = /^Vertebra ([CTL])(\d+)$/.exec(b), r = /^(\w+) rib$/.exec(b); t = v ? `Spine bone ${v[1]}${v[2]}, ${{ C: 'neck', T: 'upper back', L: 'low back' }[v[1]]}` : r && ORD[r[1]] ? `Rib ${parseInt(ORD[r[1]], 10)}` : b.replace(/^\(|\)$| \(.*\)$/g, ''); }
  const l = m ? m.l : t !== b && !/^(Vertebra|\w+ rib)/.test(b) && !t.includes(b.replace(/ \(.*\)$/, '')) && !/\(/.test(t) ? b : ''; return { t, l: l && l.toLowerCase() !== t.toLowerCase() ? l : '', do: m?.do || '', g: m?.g || '', s, b };
}
const KIND = { muscles: 'Muscle', skeleton: 'Bone or joint', nerves: 'Nerve', organs: 'Organ', arteries: 'Artery', veins: 'Vein', sheath: 'Fascia', skin: 'Skin' };

const ready = l => Promise.all(l.map(H.load));
const need = v => Object.keys(v).filter(k => v[k] > .01);
let can = null; const start = () => can ??= !!(H && H.start());
// Waits its turn, so a list with many still pictures never holds up a tap.
const line = []; let going = 0; const pump = () => { if (going || !line.length) return; going = 1; requestAnimationFrame(() => { const t = performance.now(); while (line.length && performance.now() - t < 20) line.shift()(); going = 0; pump(); }); };

// A figure inside a page that scrolls: sideways turns it, up and down still moves the page, and the wheel is left alone.
function inPage(el, steer) { el.addEventListener('wheel', e => e.stopImmediatePropagation()); steer(); el.style.touchAction = 'pan-y'; el.classList.add('inpage'); }
// May the arm that hangs in front fade in a close picture of these spots? Never when one of them is on an arm or a shoulder. Very close to the hip or the trunk both arms go, or the far hand sticks out behind it.
const armGone = (l, dist = 6) => l?.length > 0 && !l.some(q => onArm(q.p) || onShoulder(q.p)) ? dist < 3 ? 2 : 1 : 0;
// ---------- one 3D picture in a box ----------
// { layers, tint, color, spots, cam, live, tap, label, pulse, plain }. Gives back { V, set, fly, stop } or null when 3D is not possible here.
function scene(box, o = {}) {
  if (!start()) return null; const c = document.createElement('canvas'); c.className = 'fig3'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', o.label || 'Picture of a body'); box.append(c);
  const V = H.view(c, { dpr: o.live ? 2 : 1.6 }); let raf = 0, dead = 0; const armOk = l => armGone(l, o.cam?.dist); V.near = o.near ?? (o.spots?.length && (o.cam?.dist || 9) < 4 ? .1 : 0); V.arm = o.arm ?? armOk(o.spots); // a close picture of one spot lights that spot, and no arm hangs in front of it
  Object.assign(V, { layers: o.layers || VIEWS.muscles.l, tint: o.tint || {}, spots: o.spots || [], floor: o.floor ?? 0, shadow: o.floor ? 1 : 0, plain: o.plain ? 1 : 0, hide: o.hide || null }); V.color = o.color || null; V.glass = o.glass || null; V.top = o.top || null; Object.assign(V.cam, o.cam || {});
  let t0 = 0; const beat = t => { if (dead) return; if (!c.isConnected) return api.stop(); t0 ||= t; if (t - t0 > 5300) { V.pulse = 1; V.beat = 0; V.draw(); return; } if (V.beat && !document.hidden && c.offsetParent) { V.pulse = .5 + .5 * Math.sin(t / 420); V.draw(); } raf = requestAnimationFrame(beat); };
  const api = { V, canvas: c, set(x) { for (const k in x) if (k === 'cam') Object.assign(V.cam, x.cam); else V[k] = x[k]; if (x.spots && o.arm == null) V.arm = armOk(x.spots); V.touch(); return ready(need(V.layers)).then(() => { if (!dead) V.draw(); }).catch(() => {}); }, fly(to, ms, done) { if (calm()) ms = 0; H.fly(V, to, ms, done); }, stop() { dead = 1; cancelAnimationFrame(raf); V.free(); ro.disconnect(); } };
  const ro = new ResizeObserver(() => { if (!c.isConnected) return api.stop(); if (o.live) V.ask(); else line.push(() => { if (c.isConnected && V.draw()) V.free(); }), pump(); });
  if (o.live) { V.touch(); ready(need(V.layers)).then(() => { if (dead) return; ro.observe(c); V.draw(); o.ready?.(api); if (o.beat && !calm()) { V.beat = 1; raf = requestAnimationFrame(beat); } else V.pulse = 1; }).catch(() => o.fail?.()); const hold = () => H.steer(V, c, { tap: o.tap, moved: o.moved, lim: o.lim || [1, 7] }); o.full ? hold() : inPage(c, hold); c.classList.add('live'); }
  else { V.pulse = 1; ready(need(V.layers)).then(() => { V.touch(); if (!dead) ro.observe(c); }).catch(() => o.fail?.()); }
  return api;
}

// ---------- where an issue sits ----------
// The very spot they tapped, or the middle of the zones it covers.
const REGAT = { shoulder: 'deltoid-lateral', neck: 'neck:back', upback: 'trap-middle', back: 'lower-back', hip: 'gluteal-medius', thigh: 'quad-rectus-femoris', knee: 'knees', shin: 'calves', arm: 'forearm', chest: 'chest-upper', belly: 'abs' };
const mid = l => l[0].map((_, i) => l.reduce((s, p) => s + p[i], 0) / l.length);
const LIKE = { 'back-teres-major': 'back-infraspinatus' }; // on the flat drawing only, so on this body it shows at its neighbour
const zoneAt = (slug, side, back) => { slug = LIKE[slug] || slug; const f = s => H.at(`${slug}|${s}`) || H.at(`${slug}:${back ? 'back' : 'front'}|${s}`) || H.at(`${slug}:back|${s}`); return side ? f(side) : f('left') && f('right') ? mid([f('left'), f('right')]) : null; };
// Seen from the side, arm and trunk are told apart by the gap between them. The middle of the limb at that height tells which way the skin faces.
const between = (t, y) => { const i = t.findIndex(q => y >= q[0]); if (i <= 0) return t[i < 0 ? t.length - 1 : 0].slice(1); const [a, b] = [t[i - 1], t[i]], k = (y - b[0]) / (a[0] - b[0]); return b.slice(1).map((v, n) => v + (a[n + 1] - v) * k); };
const ARMAX = [[1.36, .165, -.03], [1.22, .205, -.035], [1.1, .226, -.04], [.86, .246, .013], [.74, .275, .055]], LEGAX = [[.78, .1, -.01], [.5, .085, -.011], [.42, .083, -.03], [.3, .089, -.054], [.1, .081, -.046], [.05, .09, -.02]];
const onArm = p => p[1] < 1.19 && p[1] > .64 && Math.abs(p[0]) > .207 - .041 * Math.max(0, Math.min(1, (p[1] - .86) / .18));
const onShoulder = p => p[1] >= 1.19 && p[1] < 1.44 && Math.abs(p[0]) > .125; // the cap of the shoulder and the upper arm
const K = () => window.KNOW, sided = v => v === 'left' || v === 'right' ? v : '', flipX = p => [-p[0], ...p.slice(1)];
function spotsOf(c) {
  if (c.at3) { let p = [...c.at3, .055]; if (c.side === 'middle') p[0] = 0; else if (sided(c.side) && Math.abs(p[0]) > .02 && p[0] > 0 !== (c.side === 'left')) p = flipX(p); return c.side === 'both' && Math.abs(p[0]) > .02 ? [p, flipX(p)] : [p]; }
  const own = K().SPOTS[c.spot] ? [`${K().SPOTS[c.spot].at || c.spot}|${sided(c.side)}`] : c.side === 'middle' ? (c.zones || []).map(z => z.split('|')[0]) : c.zones?.length ? c.zones : (c.parts || []).filter(k => zoneAt(k, 'left')), z = [...new Set(own)].flatMap(k => { const [s, d] = k.split('|'); return (c.side === 'both' ? ['left', 'right'] : [d || sided(c.side)]).map(v => zoneAt(s, v)); }).filter(Boolean), one = z.filter((p, i) => z.findIndex(q => q[0] === p[0] && q[1] === p[1]) === i);
  if (one.length) return one.slice(0, 4).map(p => [p[0], p[1], p[2], Math.min(.075, Math.max(.045, p[3] || .055))]);
  const s = REGAT[c.region]; if (!s) return []; return (c.side === 'both' ? ['left', 'right'] : [sided(c.side)]).map(d => zoneAt(s, d)).filter(Boolean).map(p => [p[0], p[1], p[2], .065]);
}
// The way the skin faces at a spot, so the camera can look straight at it.
const yawOf = p => { const x = Math.abs(p[0]), [cx, cz] = onArm(p) || p[1] >= 1.19 && p[1] < 1.42 && x > .14 ? between(ARMAX, p[1]) : p[1] < .78 ? between(LEGAX, p[1]) : [0, -.01]; const y = Math.atan2((x - cx) * (cx ? 1 : .8) * (p[0] < 0 ? -1 : 1), p[2] - cz) * 180 / Math.PI, m = onArm(p) ? 20 : 40; return cx && y * p[0] < 0 && Math.abs(y) > m && Math.abs(y) < 180 - m ? Math.sign(y) * (Math.abs(y) < 95 ? m : 180 - m) : y; }; // the inner side of an arm or leg shows best from the front, else the trunk or the other leg is in the way
const camAt = (l, dist = 2) => { const p = mid(l.map(x => x.slice(0, 3))), w = l.length > 1 ? Math.max(...l.map(q => Math.hypot(q[0] - p[0], q[1] - p[1]))) : 0; return { yaw: l.length > 1 && Math.abs(p[0]) < .03 ? p[2] < -.02 ? 180 : 0 : yawOf(p), pitch: 6, dist: dist + w * 5, at: [p[0] * .8, p[1], p[2] * .5] }; };

// ---------- the body screen ----------
function body(A) {
  const $ = A.$, h = A.h, box = $('#stage'); if (!start()) return null;
  const st = { view: 'muscles', mix: { ...VIEWS.muscles.l }, peel: 0, line: '', pins: true, arms: {} }, pins = $('#pins'), root = $('#body'); let hit = null, up = false, back = false, was = null; // was: the view from before the tap
  const looks = () => st.view === 'mix' ? st.mix : VIEWS[st.view].l;
  const sc = scene(box, { full: 1, live: 1, label: 'A detailed body. Tap the part that bothers you, drag to turn it, pinch to zoom.', floor: .16, layers: looks(), cam: { yaw: 0, pitch: 3, dist: 6.15, at: [0, .86, 0] }, tap, moved: () => side(), ready: () => { up = true; root.classList.add('d3'); $('#map').style.display = 'none'; sc.V.canvas.style.opacity = 1; draw(); say(''); }, fail: () => { say(''); sc.stop(); sc.canvas.remove(); A.noBody?.(); } });
  if (!sc) return null; const V = sc.V; V.floorc = '#ffffff'; V.page = .65; V.fade = .08; V.canvas.style.opacity = 0; V.onDraw = place;
  const say = t => { const e = $('#loading'); e.textContent = t; e.hidden = !t; }; if (!up) say('Bringing in the detailed body');
  const side = () => { const b = Math.cos(V.cam.yaw * Math.PI / 180) < 0; if (b !== back) { back = b; $('#flipt').textContent = b ? 'See the front' : 'See the back'; } const e = $('#armb'), on = Math.abs(Math.sin(V.cam.yaw * Math.PI / 180)) > .74; if (e && e.hidden === on) e.hidden = !on; };
  // Seen from the side. On the skin the arm is there until they hide it, a body without one looks hurt. In the views that look inside it makes room for ribs and hip until they ask for it. Each keeps its own choice.
  const armKey = () => looks().skin >= .99 ? 'skin' : 'inside', armShown = () => st.arms[armKey()] ?? armKey() === 'skin', armWord = () => { const e = $('#armt'), t = armShown() ? 'Hide arm' : 'Show arm'; if (e && e.textContent !== t) e.textContent = t; };
  $('#armb')?.addEventListener('click', () => { st.arms[armKey()] = !armShown(); draw(); });
  // The turn button and the arm button lie beside the feet. With large letters or on a narrow screen they would lie on the toes: then the whole body moves up and gets a little smaller, for every way it is turned.
  const spare = () => { const f = $('#flip'), w = V.canvas.clientWidth, H0 = V.canvas.clientHeight; if (!f?.offsetWidth || !w || !H0) return false; const m = H0 / 2 / Math.tan((V.cam.fov || 18) * Math.PI / 360) / 6.15, side = w - f.offsetLeft - f.offsetWidth, wide = f.offsetWidth * 1.06 + side + 5, low = wide > w / 2 - .17 * m ? Math.max(.6, Math.min(1, (f.offsetTop - 5) / (H0 / 2 + .885 * m))) : 1; if (Math.abs(low - (V.low || 1)) < .004) return false; V.low = low; return true; };
  if ('ResizeObserver' in window) { const o = new ResizeObserver(() => { if (up && spare()) V.draw(); }); o.observe(box); if ($('#flip')) o.observe($('#flip')); }
  // What the colours and the glow stand for right now.
  function draw() {
    if (!up) return; const F = st.view === 'fascia' && st.line && D().lines?.find(l => l.id === st.line), t = {}; if (F) for (const p of F.parts) for (const s of /\.[lr]$/.test(p) ? [''] : ['', '.l', '.r']) t[p + s] = { c: '#7ff0dc', e: 1 }; V.deep = F ? .16 : 0; V.shine = F ? 1 : undefined; // the whole line shines through what covers it, in one clear colour
    V.near = .1; V.arm = armShown() || hit && (onArm(hit.at) || onShoulder(hit.at)) ? 0 : 1; armWord(); if (hit?.part && hit.layer !== 'skin') for (const n of hit.both || hit.mid ? [bare(hit.part.n), bare(hit.part.n) + '.l', bare(hit.part.n) + '.r'] : [hit.part.n]) t[n] = { c: MARK, e: hit.shown ? 1 : .8 }; V.pulse = 1; V.tint = t; V.hide = st.peel ? (p, L) => L === 'muscles' && (D().parts?.[bare(p.n)]?.deep ?? 0) < st.peel : null; V.layers = looks();
    V.spots = [...A.live().flatMap(c => spotsOf(c).map(p => ({ p: p.slice(0, 3), r: p[3], c: A.solid(c), a: .8 }))), ...(hit?.at ? (hit.both ? [hit.at, flipX(hit.at)] : [hit.at]).map(p => ({ p, r: .045, c: '#ff4d86', a: 1 })) : [])];
    const miss = need(V.layers).filter(k => !H.LAY[k]); if (miss.length) { say(`Bringing in the ${LAYERS.find(x => x[0] === miss[0])[1].toLowerCase()}`); ready(miss).then(() => { say(''); V.touch(); V.draw(); }).catch(() => { say(''); A.toast('That view did not load. Check your connection and try again'); }); }
    spare(); V.touch(); V.draw(); side(); chips(); label();
  }
  // One label per issue at the edge of the picture, with a line to its spot. Labels on the same side make room for each other.
  let tags = [];
  function label() { tags = st.pins ? A.live().map(c => { const p = spotsOf(c)[0]; if (!p) return null; const n = A.painNow(c), e = h('button', { class: 'pin', style: A.hue(c), 'aria-label': `Open: ${A.short(c)}${n === '' ? '' : `, ${n} out of 10`}`, onclick: () => A.go('space', c.id) }, h('b', {}, A.short(c)), n !== '' && h('span', {}, `${n}/10`)), l = document.createElementNS(S, 'path'), d = document.createElementNS(S, 'circle'); d.setAttribute('r', 6); for (const x of [l, d]) x.setAttribute('style', A.hue(c)); lend(e); return { c, p, e, l, d }; }).filter(Boolean) : []; const svg = document.createElementNS(S, 'svg'); svg.setAttribute('aria-hidden', 'true'); svg.append(...tags.flatMap(t => [t.l, t.d])); pins.replaceChildren(svg, ...tags.map(t => t.e)); place(); }
  // A tap on a label opens its issue. A finger that moves on from a label was meant for the body, so the body takes it over.
  function lend(e) {
    let from = null; const to = (t, ev, x, y) => V.canvas.dispatchEvent(new PointerEvent(t, { pointerId: ev.pointerId, pointerType: ev.pointerType, isPrimary: ev.isPrimary, clientX: x, clientY: y, buttons: 1 }));
    e.addEventListener('pointerdown', ev => { from = [ev.clientX, ev.clientY]; }); for (const n of ['pointerup', 'pointercancel']) e.addEventListener(n, () => { from = null; });
    e.addEventListener('pointermove', ev => { if (!from || Math.hypot(ev.clientX - from[0], ev.clientY - from[1]) < 9) return; const [x, y] = from; from = null; to('pointerdown', ev, x, y); to('pointermove', ev, ev.clientX, ev.clientY); }); return e;
  }
  function place() {
    if (!tags.length || pins.hidden) return; const w = V.canvas.clientWidth, hh = V.canvas.clientHeight, y0 = V.cam.yaw * Math.PI / 180; if (!w) return;
    for (const t of tags) { const [x, y] = V.project(t.p); t.x = x; t.y = y; const f = Math.sin(y0) * t.p[0] * 1.2 + Math.cos(y0) * (t.p[2] + .01) * 2.2; t.far = f < -.03; t.w ||= t.e.offsetWidth || 74; t.h ||= t.e.offsetHeight || 44; t.right = x > w / 2 + 2 || Math.abs(x - w / 2) <= 2 && tags.indexOf(t) % 2 === 1; }
    for (const s of [true, false]) { const l = tags.filter(t => t.right === s).sort((a, b) => a.y - b.y); let y = 6; for (const t of l) { t.ty = Math.max(y, Math.min(hh - 60, t.y - t.h / 2)); y = t.ty + t.h + 8; } let e = hh - 8; for (const t of l.reverse()) { t.ty = Math.min(t.ty, e - t.h); e = t.ty - 8; } }
    for (const t of tags) { const tx = t.right ? w - t.w - 10 : 10, ex = t.right ? tx - 2 : tx + t.w + 2, ey = t.ty + t.h / 2; t.e.style.transform = `translate(${tx.toFixed(1)}px,${t.ty.toFixed(1)}px)`; t.l.setAttribute('d', `M${ex.toFixed(1)} ${ey.toFixed(1)}L${t.x.toFixed(1)} ${t.y.toFixed(1)}`); t.d.setAttribute('cx', t.x.toFixed(1)); t.d.setAttribute('cy', t.y.toFixed(1)); const o = t.far ? .35 : 1; t.l.style.opacity = t.d.style.opacity = o; const out = t.x < -10 || t.x > w + 10 || t.y < -10 || t.y > hh + 10; t.e.style.visibility = t.l.style.visibility = t.d.style.visibility = out ? 'hidden' : ''; }
  }
  // The text to a line. On a phone it folds to two lines, so the body stays large. "Read more" opens it.
  function noteOf(kids) {
    const key = st.line, n = h('div', { class: 'note' + (st.more === key ? '' : ' fold') }, ...kids), b = h('button', { class: 'link', 'aria-expanded': String(st.more === key), hidden: true, onclick: () => { st.more = st.more === key ? null : key; chips(); $('#under .noted .link')?.focus({ preventScroll: true }); } }, st.more === key ? 'Read less' : 'Read more');
    requestAnimationFrame(() => { b.hidden = st.more !== key && ![...n.children].some(p => !p.offsetHeight || p.scrollHeight > p.clientHeight + 2); }); return h('div', { class: 'noted' }, n, b);
  }
  // Views along the bottom, and what belongs to the open view above them.
  function chips() {
    const F = st.view === 'fascia', L = D().lines || [], on = F && L.find(l => l.id === st.line);
    $('#views').replaceChildren(...Object.entries(VIEWS).map(([k, v]) => h('button', { class: 'vchip', 'aria-pressed': String(st.view === k), onclick: e => { st.view = k; st.mix = { ...v.l }; if (k !== 'fascia') st.line = ''; st.peel = 0; draw(); $('#views [aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); } }, v.n)), h('button', { class: 'vchip', 'aria-pressed': String(st.view === 'mix'), onclick: mixer }, 'Mix your own'));
    $('#under').replaceChildren(...(F && L.length ? [h('div', { class: 'chips scroll' }, ...L.map(l => h('button', { class: 'vchip lo', 'aria-pressed': String(st.line === l.id), onclick: () => { st.line = st.line === l.id ? '' : l.id; draw(); if (st.line) sc.fly({ yaw: LINEYAW[st.line] ?? 0, dist: 6.15, at: [0, .86, 0], pitch: 3 }, 520, side); if (st.line) $('#under [aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); } }, l.n.split(',')[0]))), noteOf(on ? [h('p', {}, h('b', {}, on.n + '. '), on.say), h('p', { class: 'small' }, A.EVID[on.ev] + (on.means ? ' ' + on.means : ''))] : [h('p', {}, 'Fascia is the thin, tough tissue that wraps and joins your muscles. A line shows which parts are joined. It does not show where pain comes from.')])] : []));
    $('.hint').hidden = !!(hit || on || $('#sheet').firstElementChild);
  }
  // Any mix of layers, and a slider that takes the outer muscles away.
  function mixer() {
    st.view = 'mix'; hit = null; draw(); const row = (n, v, max, step, set, label) => h('label', { class: 'mixrow' }, h('span', {}, n), h('input', { type: 'range', min: 0, max, step, value: v, 'aria-label': label || n, oninput: e => { set(+e.target.value); draw(); } })), shut = () => { $('#sheet').replaceChildren(); home(); $('.hint').hidden = false; $('#views [aria-pressed=true]')?.focus({ preventScroll: true }); };
    const s = h('div', { class: 'sheet low', role: 'dialog', 'aria-label': 'Mix the layers' }, h('div', { class: 'top' }, h('div', {}, h('h2', { tabindex: -1 }, 'Mix the layers'), h('p', { class: 'small' }, 'Slide each one from hidden to solid.')), h('button', { class: 'x', 'aria-label': 'Close', onclick: shut }, '×')), h('div', { class: 'mix' }, row('Peel muscles', st.peel, 3, 1, v => { st.peel = v; }, 'Take away the outer muscles'), ...LAYERS.map(([k, n]) => row(n, st.mix[k] || 0, 1, .05, v => { st.mix[k] = v; }))));
    $('#sheet').replaceChildren(s); $('.hint').hidden = true; keep(); requestAnimationFrame(() => { const g = gapOf() / V.canvas.clientHeight; sc.fly({ dist: 6.3 / g, at: [0, .86, 0], pitch: 3, shift: [0, 1 - g] }, 420); }); s.querySelector('h2').focus({ preventScroll: true }); // the whole body, small, above the sliders
  }
  const FULL = { dist: 6.15, at: [0, .86, 0], pitch: 3, shift: [0, 0] };
  const keep = () => { was ||= { yaw: V.cam.yaw, pitch: V.cam.pitch, dist: V.cam.dist, at: [...V.cam.at] }; }, home = () => { const w = was; was = null; if (w || V.shift?.[1]) sc.fly({ ...FULL, ...(w || {}), shift: [0, 0] }, 460, side); };
  // How much of the picture stays free above the sheet. Read from the layout: on screen the sheet is still sliding in.
  const gapOf = () => { const s = $('#sheet').firstElementChild, c = V.canvas.getBoundingClientRect(); return s ? Math.min(c.height, Math.max(120, root.getBoundingClientRect().top + s.offsetTop - c.top)) : c.height; };
  // Everything that lies under the finger within a few centimetres, from the outside in, by its real depth.
  const LIMIT = { muscles: .055, skeleton: .07, organs: .1, nerves: .05, arteries: .05, veins: .05 }, THIN = ['nerves', 'arteries', 'veins'];
  function deep(x, y, skin) {
    const e = V.eye(), n = Math.hypot(...skin.map((v, i) => v - e[i])), dir = skin.map((v, i) => (v - e[i]) / n), out = [], seen = new Set(), old = V.hide, gone = new Set(), cloth = skin[1] > .66 && skin[1] < .97 ? .01 : 0; // the shorts stand a little off the body
    const add = (r, L) => { const k = r.at.reduce((s, v, i) => s + (v - skin[i]) * dir[i], 0); if (k > LIMIT[L] + cloth || k < -.04) return false; const t = nameOf(r.part.n, L).t; if (!seen.has(t)) { seen.add(t); out.push({ layer: L, n: r.part.n, k }); } return true; };
    V.hide = p => gone.has(p.n); for (const [L, m] of [['muscles', 5], ['skeleton', 2], ['organs', 3]]) if (H.LAY[L]) for (let i = 0; i < m; i++) { V.touch(); const r = V.pick(x, y, [L]) || L === 'skeleton' && !i && V.pick(x, y, [L], 10); if (!r || !add(r, L)) break; gone.add(r.part.n); }
    V.hide = null; V.touch(); for (const L of THIN) if (H.LAY[L]) { const r = V.pick(x, y, [L], 18); if (r) add(r, L); } V.hide = old; V.touch(); return out.sort((p, q) => p.k - q.k);
  }
  // Left, right, or the middle when it is within a finger's width of the middle line on a part that reaches it.
  const sideAt = (z, p) => K().SPOTS[z]?.mid === 2 || Math.abs(p[0]) <= .025 && K().CENTRAL.has(z) && p[1] > .78 ? 'middle' : p[0] >= 0 ? 'left' : 'right';
  // A bone they can see and tap is the spot itself, whatever muscle lies over it. true: only from behind.
  const BONEAT = { Clavicle: ['collarbone'], Patella: ['kneecap'], Calcaneus: ['heel'], Coccyx: ['tailbone'], 'Body of sternum': ['breastbone'], 'Manubrium of sternum': ['breastbone'], Scapula: ['back-infraspinatus', 1], Sacrum: ['sacrum', 1] };
  function tap(x, y) {
    if ($('#hello')) return; const seen = need(looks()).filter(L => L !== 'skin' && L !== 'sheath' && looks()[L] > .3), thin = seen.filter(L => THIN.includes(L)), r = V.pick(x, y, ['skin']); if (!r) { if (hit) A.closeSheet(); return; }
    const by = q => q && Math.hypot(...q.at.map((v, i) => v - r.at[i])) < .14 && (q.layer === 'organs' || Math.abs(r.at[0]) < .03 || q.at[0] * r.at[0] > 0) ? q : null; // never the far leg seen through this one
    const top = by(thin.length && V.pick(x, y, thin, 18)) || by(V.pick(x, y)) || r, z = H.zoneAt(r.at), bone = st.view === 'bones' && top.layer === 'skeleton' && BONEAT[bare(top.part.n)]; if (z && bone && (!bone[1] || r.at[2] < -.03)) z.z = bone[0]; navigator.vibrate?.(8); keep(); const under = deep(x, y, r.at);
    if (!['muscles', 'skin', 'fascia'].includes(st.view) && !['skin', 'muscles', 'sheath'].includes(top.layer)) { const t = nameOf(top.part.n, top.layer).t, i = under.findIndex(u => nameOf(u.n, u.layer).t === t); under.unshift(i < 0 ? { layer: top.layer, n: top.part.n, k: 0 } : under.splice(i, 1)[0]); } // what they see and touched comes first
    if (!z || /^head|^hair/.test(z.z)) { A.closeSheet(); hit = { at: r.at, part: top.part, layer: top.layer, under }; draw(); return A.toast('I have no rules for the head yet. Tell your coach about it instead', ['Tell my coach', () => { A.closeSheet(); A.go('coach', 'gen'); $('#box').focus(); }]); }
    const face = z.z.split(':')[1] || (r.at[2] < -.02 ? 'back' : 'front'), key = z.z + '|' + sideAt(z.z, r.at), near = [], pts = {}, ry = V.cam.yaw * Math.PI / 180, arm = onArm(r.at), leg = r.at[1] < .78; hit = { at: r.at, z: z.z, part: top.part, layer: top.layer, under, mid: /middle$/.test(key) };
    const put = q => { const n = H.zoneAt(q, 1); if (!n || /^head|^hair/.test(n.z) || onArm(q) !== arm || leg && q[1] < .78 && q[0] * r.at[0] < 0) return; const k = n.z + '|' + sideAt(n.z, q); if (n.z !== z.z && !near.some(m => m.split('|')[0] === n.z)) near.push(k); }; // never across the gap to the arm or the other leg
    if (V.last.arm?.[1] > .5) { const a = V.last.arm; V.last.arm = [1, 0]; const q = V.pick(x, y, ['skin']); V.last.arm = a; if (q && onArm(q.at)) { const n = H.zoneAt(q.at); if (n) { near.push(n.z + '|' + n.side); pts[n.z] = q.at; } } } // the see-through arm in front of it
    for (const [a, b] of [[.045, 0], [-.045, 0], [0, .05], [0, -.05], [.03, .035], [-.03, .035]]) for (const d of [0, .02, -.02]) put([r.at[0] + Math.cos(ry) * a - Math.sin(ry) * d, r.at[1] + b, r.at[2] - Math.sin(ry) * a - Math.cos(ry) * d]);
    A.pickZone(key, near.slice(0, 4), face, r.at, pts); draw(); look();
  }
  // Brings the spot into the gap above the sheet.
  function look() { requestAnimationFrame(() => { if (!hit?.at) return; const p = hit.at, g = gapOf() / V.canvas.clientHeight, y = yawOf(p), off = Math.abs(((y - V.cam.yaw) % 360 + 540) % 360 - 180), low = p[1] < .013; sc.fly({ yaw: off > 55 ? y : V.cam.yaw, pitch: low ? -24 : p[1] < .06 && p[2] > 0 ? 24 : 4, dist: p[1] < .1 || onArm(p) && p[1] < .9 ? 2 : 2.5, at: p, shift: [0, 1 - g] }, 460, side); }); }
  const api = {
    draw, tap, V, st, get on() { return up; }, get hit() { return hit; },
    close() { if (!up) return; hit = null; home(); draw(); },
    flip() { sc.fly({ yaw: back ? 0 : 180 }, 620, side); },
    // Another side for the same spot, or a spot chosen from the list: the glow and the camera go there. Gives back the spot it shows.
    aim(slug, side, from) {
      if (!up) return null; const q = from || zoneAt(K().SPOTS[slug]?.at || slug, sided(side)); if (!q) return null; const p = q.slice(0, 3); if (side === 'middle') p[0] = 0; else if (sided(side) && p[0] > 0 !== (side === 'left')) p[0] = -p[0];
      const same = from && hit; keep(); hit = { ...(same ? hit : {}), at: p, both: side === 'both', mid: side === 'middle' }; if (from && p[0] !== from[0]) delete hit.part; draw(); look(); return p;
    },
    // What they touched, when they look at bones, nerves, vessels or organs.
    touched() { if (!hit?.part || ['muscles', 'skin', 'fascia'].includes(st.view) || ['skin', 'muscles', 'sheath'].includes(hit.layer)) return null; const n = nameOf(hit.part.n, hit.layer); return { ...n, full: (n.s && !hit.mid ? n.s + ' ' : '') + n.t[0].toLowerCase() + n.t.slice(1) }; },
    // The list for the sheet: what lies there, from the outside in.
    here() { if (!hit?.under?.length) return null; const l = hit.under.map(x => ({ ...x, ...nameOf(x.n, x.layer) })); return h('details', { class: 'more here' }, h('summary', {}, h('span', { class: 'bn' }, h('b', {}, 'What is under your finger'), h('span', { class: 'small' }, l.slice(0, 2).map(x => x.t).join(', ') + (l.length > 2 ? ` and ${l.length - 2} more` : '')))), h('div', {}, ...l.map(x => h('button', { class: 'row', onclick: () => { hit.part = { n: x.n }; hit.layer = x.layer; hit.shown = 1; if (x.layer !== 'muscles') { const v = { skeleton: 'bones', nerves: 'nerves', organs: 'organs', arteries: 'vessels', veins: 'vessels' }[x.layer]; if (v && !(looks()[x.layer] > .3)) { st.view = v; st.mix = { ...VIEWS[v].l }; } } else if (!(looks().muscles > .3)) { st.view = 'muscles'; } st.peel = x.layer === 'muscles' ? Math.min(3, D().parts?.[x.b]?.deep ?? 0) : 0; draw(); } }, h('span', {}, h('b', {}, x.t), h('span', { class: 'small', style: 'display:block' }, [KIND[x.layer], x.l].filter(Boolean).join(', ') + (x.do ? '. ' + x.do : ''))), h('span', { class: 'link' }, 'Show'))))); }
  };
  return api;
}
window.ATLAS = { onArm, onShoulder, armGone, inPage, start, scene, body, spotsOf, camAt, yawOf, nameOf, KIND, VIEWS, LAYERS, FIELD, MARK, bare };
}
