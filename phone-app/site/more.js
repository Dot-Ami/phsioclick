// Dot Body: the record screens, the quick update, the hands-on checks and the muscle book.
// app.js hands over what these screens need (A). They draw, and they call memory.js, patterns.js and think.js for the thinking.
window.MORE = A => {
const { h, cap, nice, toast, W, REGIONS, ZONES, TESTS, MOVES } = A, M = window.MEM, P = window.PAT, T = window.THINK, BOOK = () => window.BOOK || [], EXAM = () => window.EXAM || [];
const low = s => s ? s[0].toLowerCase() + s.slice(1) : s, S = 'http://www.w3.org/2000/svg';
const live = () => A.rec.complaints.filter(c => c.status !== 'gone');
// An issue has one name on every screen. Lines written with its longer title show that name too; two with the same title are told apart by the order in `ids`.
const nm = c => A.short(c);
function named(t, ids) {
  const by = new Map(); for (const c of A.rec.complaints) if (c.title && t.includes(c.title)) by.set(c.title, [...(by.get(c.title) || []), c]);
  for (const [w, g] of [...by].sort((a, b) => b[0].length - a[0].length)) { const l = ids ? ids.map(i => g.find(c => c.id === i)).filter(Boolean) : []; let k = 0; t = t.split(w).reduce((a, b) => { const c = l[Math.min(k++, l.length - 1)] || g.find(c => c.status !== 'gone') || g[0]; return a + (/[a-z] $/.test(a) ? A.spaces.yours(c) : nm(c)) + b; }); } return t;
}
// Words typed on these pages and not saved yet. They stay on this device until they are saved, or for a week.
const DKEY = 'dot-body-drafts-1', NOTYET = 'Not saved yet. I keep your words here until you open this again'; let held = {}; try { held = JSON.parse(localStorage.getItem(DKEY)) || {}; } catch { /* private window */ }
for (const k of Object.keys(held)) if (!(Date.now() - held[k]?.t < 7 * 864e5)) delete held[k];
const keepHeld = () => { try { Object.keys(held).length ? localStorage.setItem(DKEY, JSON.stringify(held)) : localStorage.removeItem(DKEY); } catch { /* private window */ } };
const hold = (k, v) => { if (v && (v.text?.trim() || v.on?.length)) held[k] = { ...v, t: Date.now() }; else delete held[k]; keepHeld(); };
const forget = t => { for (const k of Object.keys(held)) if (!t || held[k].t < t) delete held[k]; keepHeld(); };
const waits = k => held[k] ? toast(NOTYET) : null, unsaved = () => typing('#record') && Object.keys(held).some(k => /^(add|edit|fix):/.test(k));
let tab = 'you', topic = '', find = '', adding = '', moreDays = 14;

// ---------- a page on top of the app ----------
// One page lies on top at a time. `up` is where Back leads: the page it was opened from. What lies under a page is out of reach for Tab and for screen readers.
let cur = null, pageBack = null; const tops = new Map(), broad = matchMedia('(min-width:860px)');
const nameOf = e => (e.getAttribute('aria-label') || e.placeholder || e.textContent || '').trim().slice(0, 90);
const under = on => { A.$('#app').inert = on && !broad.matches; for (const s of document.querySelectorAll('.screen:not(#body)')) s.inert = on && broad.matches; };
// The phone's own Back button goes back one step inside the app: it closes what lies on top (a sheet, a page, a session), then goes to the screen before, and it only leaves from the first screen.
// way: the screen that was open before each step. Every step is one entry in the browser's history, and the entry knows its number, so the two can't drift apart.
// All tabs of one issue count as one place. A screen they come back to by themselves cuts the loop: Back goes on from there.
const way = [], INISSUE = new Set(['coach', 'routine', 'space']); let still = false;
const placeOf = (to, r) => ({ to: to === 'body' && broad.matches ? 'issues' : to, r, t: A.spaces?.tab }), keyOf = p => INISSUE.has(p.to) ? 'in ' + p.r : p.to, samePlace = (a, b) => keyOf(a) === keyOf(b), placeNow = () => placeOf(A.here(), A.roomOf());
const enterStep = p => { try { history.pushState({ dot: way.length + 1 }, ''); way.push(p); } catch { /* not allowed here: the buttons on the screen still work */ } };
// Something opens on top of the screen they are on.
const arm = () => { const p = placeNow(); if (!(way.length && samePlace(way.at(-1), p) && history.state?.dot === way.length)) enterStep(p); };
// The app goes to another screen.
function stepTo(to, r) {
  const from = placeNow(), next = placeOf(to, r); if (still || samePlace(from, next)) return; const j = way.findIndex(p => samePlace(p, next));
  if (j >= 0) for (let i = j; i < way.length; i++) way[i] = next; else if (!way.length || !samePlace(way.at(-1), from)) enterStep(from); else way[way.length - 1] = from;
}
// Moves without leaving a step behind, for what the app does by itself when it opens.
const quietly = f => { still = true; try { f(); } finally { still = false; } };
// Closes what lies on top. Says whether there was something.
function closeTop() {
  const o = document.querySelector('body > .over .x'), s = cur?.e.querySelector('.sheet'), p = document.querySelector('#play'); if (o) return o.click(), true; if (s) return s.remove(), true; if (cur) return cur.close(), true;
  if (p) return (p.querySelector('.x') || p.querySelector('.foot .go:last-child'))?.click(), true; return !!A.undock?.();
}
const goPlace = p => { const gone = INISSUE.has(p.to) && p.r !== 'gen' && !A.byId(p.r); if (p.to === 'space' && p.t) A.spaces.open(p.t); if (gone) A.go('issues'); else INISSUE.has(p.to) ? A.go(p.to, p.r) : A.go(p.to); };
for (let i = history.state?.dot || 0; i > 0; i--) way.push(placeNow()); // the page was loaded again: these steps are from before
let going = false;
addEventListener('popstate', () => {
  const n = history.state?.dot || 0; if (going) { going = false; if (!n) history.back(); return; } if (n >= way.length) { while (way.length < n) way.push(placeNow()); return; }
  const here = placeNow(), was = way.slice(), lost = was[n]; way.length = n; if (closeTop()) { if (!samePlace(lost, here)) enterStep(lost); return; }
  let m = n; while (m >= 0 && samePlace(was[m], here)) m--; if (m < 0) { if (n) { going = true; history.go(-n); } else history.back(); return; } // nothing before this: leave, as they asked
  for (let i = m; i < n; i++) way[i] = was[m]; quietly(() => goPlace(was[m]));
});
// The issue this screen was opened from, if it was one.
const cameFrom = () => { const p = way.findLast(p => p && !samePlace(p, placeNow())); return p && INISSUE.has(p.to) && A.byId(p.r) ? p : null; };
// Takes the page away and goes nowhere. For when the app itself moves on.
function shut() { if (!cur) return; const c = cur; cur = null; tops.set(c.title, c.e.querySelector('.pbody').scrollTop); c.e.remove(); removeEventListener('keydown', c.esc); c.clean?.(); under(false); }
function page(title, body, { foot, back = 'Back', onclose, up, clean, keep } = {}) {
  if (!cur) { const el = document.activeElement; pageBack = el && el !== document.body ? { el, tag: el.tagName, name: nameOf(el) } : null; } shut(); arm();
  // onclose may say true: it has already gone somewhere else.
  const close = how => { if (cur !== me) return; shut(); if (onclose?.() === true || cur) return; if (up && how !== 'stay') return up(); A.paint(); if (pageBack) (pageBack.el.isConnected ? pageBack.el : [...document.querySelectorAll(pageBack.tag)].find(x => nameOf(x) === pageBack.name && x.offsetParent))?.focus({ preventScroll: true }); };
  const esc = ev => { if (ev.key !== 'Escape') return; const s = me.e.querySelector('.sheet'); if (s) s.remove(); else close(); };
  const head = h('h1', { tabIndex: -1 }, title), e = h('div', { class: 'page' + (foot ? ' footed' : ''), role: 'dialog', 'aria-modal': broad.matches ? null : 'true', 'aria-label': title }, h('div', { class: 'phead' }, h('button', { class: 'link', onclick: () => close() }, '‹ ' + back)), h('div', { class: 'pbody' }, head, ...body), foot && h('div', { class: 'pfoot' }, foot)), me = { e, esc, close, clean, title };
  cur = me; under(true); document.body.append(e); addEventListener('keydown', esc); head.focus({ preventScroll: true }); if (keep) e.querySelector('.pbody').scrollTop = tops.get(title) || 0; return me;
}
// A screen that is drawn again keeps the place of whoever was typing or tabbing through it.
function steady(root, draw, or) {
  const el = root.contains(document.activeElement) ? document.activeElement : null, tag = el?.tagName, nm = el && nameOf(el), like = () => [...root.querySelectorAll(tag)].filter(x => nameOf(x) === nm), n = el ? like().indexOf(el) : 0, at = el && /INPUT|TEXTAREA/.test(tag) ? [el.selectionStart, el.selectionEnd] : null;
  draw(); if (!el || root.contains(el)) return; const l = like(), to = l[n] || l[0] || root.querySelector(or); if (!to) return; if (to.tabIndex < 0) to.tabIndex = -1; to.focus({ preventScroll: true }); if (at?.[0] != null && l.length) try { to.setSelectionRange(...at); } catch { /* not a text box */ }
}
// Words in a box that is not saved yet. The screen is not drawn again over them.
const typing = sel => [...document.querySelectorAll(`${sel} input:not([type=search]):not([type=checkbox]):not([type=range]), ${sel} textarea`)].some(x => x.value.trim());
const enter = f => e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); f(); } };
// Asked once, in place, with what goes.
function sure(row, say, yes, go) { const was = [...row.childNodes], no = h('button', { class: 'link', onclick: () => { row.replaceChildren(...was); [...row.querySelectorAll('button')].at(-1)?.focus(); } }, 'Keep it'); row.replaceChildren(h('div', { class: 'sure', role: 'group', 'aria-label': say }, h('p', {}, say), h('div', { class: 'acts' }, h('button', { class: 'link bad', onclick: go }, yes), no))); no.focus(); }
const seg = (opts, val, on, label) => h('div', { class: 'chips', role: 'group', 'aria-label': label }, ...opts.map(([v, t]) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(val() === v), onclick: e => { on(val() === v ? null : v); for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget && val() === v)); } }, t)));

// ---------- quick update: one tap for each issue, any time ----------
// Closing the page keeps what was filled in, until it is saved or the day is over.
let draft = null;
function quick({ up } = {}) {
  if (A.blocked()) { A.spaces.warn(); return toast('Your warning comes first'); }
  const on = M.day(), t = M.today(A.rec) || {}, start = { p: { ...(t.p || {}), ...Object.fromEntries(live().map(c => [c.id, M.lastGiven(A.rec, c)]).filter(([, b]) => b?.at === on).map(([k, b]) => [k, b.n])) }, sl: t.sl ?? null, ld: t.ld ?? null, st: t.st ?? null, tg: [...(t.tg || [])] }, kept = draft?.on === on ? draft : null, d = kept ? kept.d : { ...start, p: { ...start.p }, tg: [...start.tg] }, cs = live(), txt = h('textarea', { class: 'num', rows: 2, style: 'height:auto', 'aria-label': 'Anything else?', placeholder: 'New pain, new shoes, a hard week, a good day…' }); if (kept?.text) txt.value = kept.text;
  for (const c of live()) { const b = M.lastGiven(A.rec, c); if (b?.at === on && start.p[c.id] == null) { start.p[c.id] = b.n; if (!kept || kept.d.p[c.id] === undefined) d.p[c.id] = b.n; } } // a number given in the chat today is marked here too
  const last = c => { const b = M.lastGiven(A.rec, c); return b ? b.at === on ? 'You gave this one today' : `Last: ${b.n}, ${nice(b.at)}` : 'No number yet'; };
  // One scale is open at a time. A number closes it and opens the next issue that has none.
  const rows = cs.map(c => { const val = h('b', { class: 'qv' }), scale = h('div', { hidden: true }, h('div', { class: 'scale eleven', role: 'group', 'aria-label': `${nm(c)}, pain from 0, none, to 10, the worst` }, ...Array.from({ length: 11 }, (_, n) => h('button', { class: 'chip', type: 'button', onclick: () => { d.p[c.id] = d.p[c.id] === n ? null : n; show(); if (d.p[c.id] != null) open(rows.find(r => r !== me && d.p[r.c.id] == null) || null); } }, String(n)))), h('div', { class: 'ends', 'aria-hidden': 'true' }, h('span', {}, '0 is none'), h('span', {}, '10 is the worst'))), head = h('button', { class: 'qhead', type: 'button', 'aria-expanded': 'false', onclick: () => open(scale.hidden ? me : null) }, h('i', { class: 'hue', 'aria-hidden': 'true' }), h('span', {}, h('b', {}, nm(c)), h('span', { class: 'small', style: 'display:block' }, last(c))), val);
    const show = () => { const n = d.p[c.id]; val.textContent = n == null ? '' : `${n}/10`; head.setAttribute('aria-label', `${nm(c)}: pain today${n == null ? '' : `, ${n} out of 10`}`); [...scale.firstChild.children].forEach((b, i) => b.setAttribute('aria-pressed', String(n === i))); }, me = { c, scale, head, e: h('div', { class: 'ask2', style: A.hue(c) }, head, scale) }; show(); return me; });
  const open = r => { for (const x of rows) { x.scale.hidden = x !== r; x.head.setAttribute('aria-expanded', String(x === r)); } };
  const patch = () => { const x = { p: {}, tg: {} }; for (const k of new Set([...Object.keys(start.p), ...Object.keys(d.p)])) if ((d.p[k] ?? null) !== (start.p[k] ?? null)) x.p[k] = d.p[k] ?? null; for (const k of ['sl', 'ld', 'st']) if (d[k] !== start[k]) x[k] = d[k]; for (const k of new Set([...start.tg, ...d.tg])) if (start.tg.includes(k) !== d.tg.includes(k)) x.tg[k] = d.tg.includes(k) ? 1 : 0; return x; };
  const touched = x => Object.keys(x.p).length + Object.keys(x.tg).length + ['sl', 'ld', 'st'].filter(k => k in x).length > 0, keep = () => { const text = txt.value.trim(); draft = touched(patch()) || text ? { on, d, text } : null; return !!draft; }; let done = false;
  // How it was the morning after stands on top. That answer is saved at once; it may lead to the chat, and then the rest waits here.
  const am = h('div', {}), dawn = () => { const m = A.spaces.morningCard(null, (id, v) => { keep(); A.morningIs(id, v); dawn(); }); am.hidden = !m; am.replaceChildren(...[m].filter(Boolean)); }; dawn();
  const habits = d.sl != null || d.ld != null || d.st != null || d.tg.length > 0 || !!txt.value;
  const pg = page('How is today?', [am, cs.length > 0 && h('div', { class: 'quicks' }, h('p', { class: 'small' }, 'How bad is it at its worst today? One tap for each, and skip what you like.'), ...rows.map(r => r.e)),
    h('details', { class: 'more habits', open: habits || !cs.length }, h('summary', {}, h('span', {}, 'Sleep, stress and anything else', h('span', { class: 'small', style: 'display:block;font-weight:400' }, 'This is how I find what moves your pain'))),
      h('div', { class: 'ask1' }, h('h3', {}, 'Last night I slept'), seg([[1, 'Badly'], [2, 'Okay'], [3, 'Well']], () => d.sl, v => { d.sl = v; }, 'Sleep')),
      h('div', { class: 'ask1' }, h('h3', {}, 'Yesterday was'), seg([[0, 'A rest day'], [1, 'Easy'], [2, 'Normal'], [3, 'Hard']], () => d.ld, v => { d.ld = v; }, 'How much you did')),
      h('div', { class: 'ask1' }, h('h3', {}, 'Stress'), seg([[1, 'Calm'], [2, 'Some'], [3, 'A lot']], () => d.st, v => { d.st = v; }, 'Stress')),
      h('div', { class: 'ask1' }, h('h3', {}, 'Any of these since yesterday?'), h('div', { class: 'chips', role: 'group', 'aria-label': 'Since yesterday' }, ...Object.entries(M.TAGS).map(([k, t]) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(d.tg.includes(k)), onclick: e => { d.tg = d.tg.includes(k) ? d.tg.filter(x => x !== k) : [...d.tg, k]; e.currentTarget.setAttribute('aria-pressed', String(d.tg.includes(k))); } }, cap(t))))),
      h('div', { class: 'ask1' }, h('h3', {}, 'Anything else?'), txt))], { back: 'Close', up, onclose: () => { if (done) return; if (keep()) toast('Not saved yet. I keep it here until you open this again'); }, foot: h('button', { class: 'go', onclick: () => { const x = patch(), text = txt.value.trim(); if (!touched(x) && !text) return toast(updated() ? 'Nothing changed' : 'Nothing filled in yet'); done = true; draft = null; saveDay(touched(x) ? x : null, text, pg, on); } }, 'Save') });
  open(rows.find(r => d.p[r.c.id] == null) || null);
}
function saveDay(d, text, pg, on) {
  const rec = A.rec; let up = null;
  if (d) { const was = Object.fromEntries(Object.keys(d.p).map(id => [id, A.byId(id) && M.lastGiven(rec, A.byId(id))?.n])); M.checkIn(rec, d, on);
    for (const [id, n] of Object.entries(d.p)) { const c = A.byId(id); if (c && n != null && M.countsAsScore(rec, c, n, was[id]) && A.setPain(c, n, was[id])) up = c; }
    for (const id of P.look(rec)) { const l = P.own(rec).find(x => x.id === id); if (l) { if (A.byId(l.cid)) A.open(l.cid); A.pushMsg({ who: 'app', text: `${l.st === 'holds' ? 'A pattern held up' : l.st === 'faded' ? 'A pattern stopped showing' : 'I may have found a pattern'}. ${l.say} ${l.two ? 'Links shows what they share.' : 'You can see it under Patterns in your record.'}` }); } } }
  A.save(); if (text) { pg.close('stay'); A.send(text); return; } const hurt = up || A.askNow(); if (hurt) { pg.close('stay'); A.open(hurt.id); A.pushMsg({ who: 'app', text: 'That is clearly more than before, so I go through a few questions again.' }); A.go('coach'); A.advance(); return; }
  pg.close(); toast('Saved');
}

// ---------- the record ----------
const TABS = [['you', 'About you'], ['story', 'Story'], ['links', 'Patterns']];
function drawRecord(old) {
  const root = A.$('#record'), rec = A.rec, from = cameFrom(), keep = root.scrollTop, any = A.any();
  const tabs = h('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Your record' }, ...TABS.map(([k, t]) => h('button', { role: 'tab', 'aria-selected': String(tab === k), onclick: () => { if (k !== tab && unsaved()) toast(NOTYET); tab = k; adding = ''; drawRecord(A.parts()); root.scrollTop = 0; } }, t)));
  const body = !any ? [h('p', {}, 'Nothing yet. Tap your body or talk to your coach, and it will keep notes here for you to check.')] : tab === 'story' ? story() : tab === 'links' ? patterns() : you(old);
  steady(root, () => root.replaceChildren(h('div', { class: 'pad' }, from && h('button', { class: 'link backto', onclick: () => goPlace(from) }, `‹ Back to ${A.short(A.byId(from.r))}`), h('div', {}, h('h1', {}, 'You'), h('p', { class: 'small', style: 'margin-top:6px' }, A.where())), !!any && tabs, ...body)), '[aria-selected=true]'); root.scrollTop = keep;
}
const updated = () => { const t = M.today(A.rec); return t && Object.keys(t).some(k => k !== 't' && k !== 'p' && k !== 'tg' && t[k] != null || k === 'p' && Object.keys(t.p).length || k === 'tg' && t.tg.length); };
// Into the chat of this issue, with its next question ready.
const talk = c => { shut(); A.open(c.id); A.go('coach'); A.advance(); };
const nowPain = c => M.lastGiven(A.rec, c)?.n ?? '';
// Every sentence they type here goes through the same door as the chat: danger, orders from a professional, and what makes a plan risky.
function typed(text, note, was) { if (was && was !== note) A.factGone(was); if (note) A.factIn(note, text); A.save(); A.after(text); }
function doubtCard(q) {
  const box = h('div', { class: 'card doubt' }, h('p', { class: 'small' }, 'One thing to clear up'), h('h3', {}, named(q.q)), q.sub && h('p', { class: 'small' }, named(q.sub)), h('div', { class: 'chips' }, ...q.o.map(([v, t]) => h('button', { class: 'chip', onclick: () => settle(q, v, box) }, t)), h('button', { class: 'chip', onclick: () => settle(q, 'later', box) }, 'Later')));
  if (held['fix:' + q.id]) settle(q, 'changed', box); return box;
}
function settle(q, v, box) {
  const rec = A.rec, c = A.byId(q.cid);
  if (v === 'changed') { const put = () => { if (!i.value.trim()) return; hold('fix:' + q.id); const t = i.value.trim(), was = M.facts(rec).find(n => n.id === q.nid), r = M.factIs(rec, q.nid, 'changed', t); typed(t, r, was); done(1); }, i = h('input', { class: 'num', 'aria-label': 'What is it now?', value: held['fix:' + q.id]?.text || M.facts(rec).find(n => n.id === q.nid)?.text || '', oninput: e => hold('fix:' + q.id, { text: e.target.value }), onkeydown: enter(() => put()) }); const was0 = held['fix:' + q.id]; box.replaceChildren(h('h3', {}, 'What is it now?'), i, h('button', { class: 'go', onclick: put }, 'Save')); if (!was0) i.focus(); return; }
  if (v === 'yes' || v === 'ended') { const n = M.factIs(rec, q.nid, v); if (v === 'ended' && n) A.factGone(n); } else if (v.startsWith('end:')) { const n = M.factIs(rec, v.slice(4), 'ended'); if (n) A.factGone(n); } else if (v.startsWith('side:')) { const s = v.slice(5); if (c.side === s) c.title = A.turnTo(c.title, s); A.turnSide(c, s); A.follow(c); c.offered = null; }
  else if (v.startsWith('rest:')) { (c.a ||= {}).rest = v.slice(5); if (c.judged) c.offered = null; } else if (v === 'gone') { A.setGone(c); } else if (v === 'checkin') { M.asked(rec, q.id); A.save(); return quick(); }
  done(); function done(said) { M.asked(rec, q.id); A.save(); if (v === 'gone') A.resume(); A.paint(); toast(v === 'later' ? 'I will ask another time' : 'Got it'); }
}

// Everything that happened, by day. A line knows its issue by its id, by the numbers of that day, or by the chat it was typed in.
let who = '';
const saidIn = () => { const m = new Map(); for (const [r, l] of A.rooms()) if (r !== 'gen') for (const x of l) if (x.lid) m.set(x.lid, r); return m; };
const about = (l, said) => l.id.startsWith('oday') ? Object.keys(A.rec.days?.[l.d]?.p || {}) : [l.cid || l.in || l.k === 'said' && said.get(l.id)].filter(i => i && A.byId(i));
const linesOf = id => { const said = saidIn(); return A.story.lines.filter(l => !l.gone && about(l, said).includes(id)).length; };
const openStory = id => { tab = 'story'; who = id; topic = find = ''; moreDays = 14; A.go('record'); A.$('#record').scrollTop = 0; };
// The words of a line. With one issue picked, a day shows only the number of that one.
function lineText(l, ids) {
  const c = ids.length === 1 && !l.id.startsWith('oday') ? A.byId(ids[0]) : null; if (l.k === 'said') return `“${l.s}”`;
  if (who && l.id.startsWith('oday')) return `${A.rec.days[l.d].p[who]} out of 10. ${l.s.replace(/^Pain: (?:.*?\d+)(?:, .*?\d+)*(?:\. |$)/, '')}`.trim();
  const t = named(l.s, ids).replace(/\bnew problem\b/, 'new issue'), n = c && nm(c); return n && t.startsWith(n) && /^[:.] /.test(t.slice(n.length)) ? cap(t.slice(n.length + 2)) : t;
}
function story() {
  if (who && !A.byId(who)) who = ''; const rec = A.rec, said = saidIn(), box = h('div', { class: 'days' }), warn = h('div', { 'aria-live': 'polite' }), fill = () => { danger(warn, find); const all = A.story.view({ topic, find }).map(([d, l]) => [d, who ? l.filter(x => about(x, said).includes(who)) : l]).filter(x => x[1].length), days = all.slice(0, moreDays); box.replaceChildren(...(days.length ? days.map(([d, l]) => h('section', {}, h('h3', {}, d === M.day() ? 'Today' : `${nice(d)}${d.slice(0, 4) !== M.day().slice(0, 4) ? ', ' + d.slice(0, 4) : ''}`), ...l.map(line))) : [h('p', {}, find || topic || who ? 'Nothing found.' : 'Your story starts here.')]), all.length > days.length ? h('button', { class: 'go alt', onclick: () => { moreDays += 30; fill(); } }, `Show earlier, ${all.length - days.length} more day${all.length - days.length === 1 ? '' : 's'}`) : ''); };
  const line = l => { const ids = about(l, said), c = !l.id.startsWith('oday') && A.byId(ids[0]), t = lineText(l, ids), e = h('div', { class: 'line ' + l.k, style: c ? A.hue(c) : '' }, h('p', {}, t), h('div', { class: 'meta' }, h('span', { class: 'small' }, c && !who && h('b', { class: 'of' }, h('i', { class: 'hue', 'aria-hidden': 'true' }), nm(c)), l.k === 'said' ? 'your words' : M.BY[l.by] || ''), h('button', { class: 'link small', 'aria-label': `Delete: ${(l.k === 'said' ? l.s : t).slice(0, 60)}`, onclick: ev => { const b = ev.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Tap again to delete'; setTimeout(() => { delete b.dataset.sure; b.textContent = 'Delete'; }, 3500); return; } const d1 = l.id.startsWith('oday') && l.d; A.story.forget(l.id); if (d1) { M.dropDay(rec, d1); A.story.base(rec); } if (l.k === 'said') A.parts().dropWords(l.id); A.save(); fill(); toast(d1 ? 'Deleted, with that day’s check-in' : l.k === 'said' ? 'Deleted, also from the chat' : 'Deleted from your story'); } }, 'Delete'))); return e; };
  const s = h('input', { class: 'num', type: 'search', placeholder: 'Search your record', 'aria-label': 'Search your record', value: find, oninput: e => { find = e.target.value; fill(); } }), one = (list, now, pick, label) => h('div', { class: 'chips scroll', role: 'group', 'aria-label': label }, ...list.map(([k, t, c]) => h('button', { class: 'chip', style: c ? A.hue(c) : null, 'aria-pressed': String(now() === k), onclick: e => { pick(k); for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); fill(); } }, c && h('i', { class: 'hue', 'aria-hidden': 'true' }), t))); fill();
  const cs = rec.complaints.filter(c => c.status !== 'gone' || linesOf(c.id));
  return [s, warn, h('div', { class: 'filters' }, cs.length > 1 && one([['', 'All issues'], ...cs.map(c => [c.id, nm(c), c])], () => who, k => { who = k; }, 'Which issue'), one([['', 'Everything'], ...Object.entries(M.TOPICS).map(([k, t]) => [k, k === 'body' ? 'New and gone' : t])], () => topic, k => { topic = k; }, 'Show only')), box, h('p', { class: 'small' }, 'Deleting a line here takes it out of your story. To take back a fact, use About you. To remove an issue, open it and look under Progress.')];
}

// What goes together.
const EARN = { ask: 'worth checking', tell: 'known from studies', doctor: 'for your doctor' };
function patterns() {
  const rec = A.rec, own = P.own(rec), lib = P.links(rec), wait = P.waiting(rec), habits = Object.values(rec.days || {}).filter(v => v.sl != null || v.ld != null || v.st != null || v.tg?.length).length, t = T.tally(rec), open = T.open(rec);
  const hide = (id, e) => h('button', { class: 'link', onclick: () => { (rec.links ||= {})[id] = { ...(rec.links[id] || {}), hide: M.day() }; A.save(); drawRecord(A.parts()); toast('Hidden for a month'); } }, 'Hide');
  return [h('div', {}, h('h2', {}, 'True for you'), h('p', { class: 'small' }, 'Worked out from your own check-ins. I check every pattern against plain luck before I show it.')),
    ...own.map(l => h('div', { class: 'card' }, h('span', { class: 'tag' + (l.st === 'holds' ? '' : ' lo') }, l.st === 'holds' ? 'Held up twice' : l.st === 'faded' ? 'Stopped showing' : 'A clue so far'), h('h3', {}, l.title), h('p', {}, l.say), h('p', { class: 'small' }, l.sub), l.why && h('p', {}, l.why), h('div', { class: 'qf' }, hide(l.id)))),
    !own.length && h('p', {}, wait.some(w => w.n >= 21) ? habits < 15 ? 'Nothing to compare yet. Your check-ins have pain numbers but few habits. Fill in sleep, stress and how much you did too, and I can look for links.' : 'Nothing clear yet. That is a real answer: none of the habits you filled in moves your pain in a way I can tell from luck.' : 'Too early to say. I need about three weeks of check-ins, or I would be seeing things that aren’t there.'),
    wait.some(w => w.need) && h('div', { class: 'waits' }, h('h3', {}, 'Check-ins until my next look'), ...wait.filter(w => w.need).map(w => h('div', { style: A.hue(w.c) }, h('span', {}, h('i', { class: 'hue', 'aria-hidden': 'true' }), nm(w.c)), h('div', { class: 'meter', 'aria-hidden': 'true' }, h('i', { style: `width:${Math.min(100, w.n / w.need * 100)}%` })), h('span', { class: 'small' }, `${w.n} of ${w.need}`)))),
    lib.length > 0 && h('div', {}, h('h2', {}, 'Between your issues'), h('p', { class: 'small' }, 'Known from studies of many people. It may or may not be true for you.')),
    ...lib.map(l => h('div', { class: 'card' }, h('span', { class: 'tag lo' }, cap(EARN[l.earn])), h('p', {}, l.say), h('p', { class: 'small' }, `I bring this up because of: ${W.and(l.facts.map(f => f.title ? `your ${low(nm(f))}` : f.text))}.`), l.src.length > 0 && h('p', { class: 'src' }, ...l.src.map(([n, u]) => h('a', { href: u, target: '_blank', rel: 'noopener' }, n))), h('div', { class: 'qf' }, l.next === 'near' && l.facts.at(-1).id && l.facts.at(-1).judged ? h('button', { class: 'link', onclick: () => check(l.facts.at(-1), { near: 1 }) }, 'Check it') : null, hide('lib:' + l.id)))),
    h('div', {}, h('h2', {}, 'How often I was right'), t.n ? h('p', {}, `Marked ${t.n} time${t.n === 1 ? '' : 's'}: first guess right ${t.right}, on my list ${t.near}, wrong ${t.wrong}.${t.n < 20 ? ' That is too few to trust yet.' : ''}`) : h('p', { class: 'small' }, 'I lock in my guess for each issue. When someone examines you in person, tell me what they found, and I mark myself.'), ...open.map(g => h('div', { class: 'row' }, h('div', {}, h('h3', {}, A.byId(g.cid) ? nm(A.byId(g.cid)) : g.title), h('p', { class: 'small' }, `${nice(g.at)}: ${g.top.length ? g.top.map(x => low(x.n)).join(', ') : 'I could not tell'}`)), h('button', { class: 'link', onclick: () => markPage(g) }, 'Mark it'))))];
}
function markPage(g) {
  const c = A.byId(g.cid), name = c ? low(nm(c)) : g.title, key = 'mark:' + g.id, area = c?.region, ids = [...new Set([...g.top.map(x => x.id), ...window.KNOW.PATTERNS.filter(p => p.r === area).map(p => p.id)])], ta = h('textarea', { class: 'num', rows: 2, style: 'height:auto', placeholder: 'Their words, if you remember them (optional)', 'aria-label': 'Their words', oninput: () => hold(key, { text: ta.value }) }); ta.value = held[key]?.text || '';
  const go = v => { hold(key); T.mark(A.rec, g.id, v, ta.value.trim()); const note = ta.value.trim() ? M.addFact(A.rec, { kind: 'history', text: `Found in person for ${name}: ${ta.value.trim()}`, by: 'tapped', area })?.note : null; A.save(); pg.close(); toast('Marked. Thank you'); if (ta.value.trim()) typed(ta.value.trim(), note); };
  const pg = page('What did they find?', [h('p', {}, `Someone examined your ${name} in person. Which of these is closest to what they told you?`), ta, h('div', { class: 'list' }, ...ids.map(id => h('button', { class: 'go alt left', onclick: () => go(id) }, window.KNOW.PATTERNS.find(p => p.id === id).n)), h('button', { class: 'go alt left', onclick: () => go('other') }, 'Something else'), h('button', { class: 'go alt left', onclick: () => go('unsure') }, 'They could not say for sure')), h('p', { class: 'small' }, 'This only marks my guess. Your plan and your warnings stay as they are.')], { onclose: () => { waits(key); } });
}

// Facts about the person, sorted in drawers.
// How the body on screen looks, and where it comes from.
const TONES = [['#f0cdb5', 'Very light'], ['#dcae8a', 'Light'], ['#c08f72', 'Medium'], ['#9a6a4c', 'Tan'], ['#6f4a35', 'Dark'], ['#4a3026', 'Very dark']];
function bodyLook() {
  if (!window.HUMAN?.ok) return null; const now = window.HUMAN.tone || TONES[2][0];
  return h('div', {}, h('h2', {}, 'The body on your screen'), h('p', { class: 'small', style: 'margin:6px 0 10px' }, 'Pick a skin color that looks like you.'), h('div', { class: 'tones', role: 'group', 'aria-label': 'Skin color' }, ...TONES.map(([c, n]) => h('button', { class: 'tone', 'aria-label': n, 'aria-pressed': String(c === now), style: `--t:${c}`, onclick: e => { window.HUMAN.tone = c; try { localStorage.setItem('dot-body-skin', c); } catch { /* it then lasts until the app closes */ } for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); A.colourBody(); } }))));
}
const credits = () => h('details', { class: 'more' }, h('summary', {}, 'Where the 3D body comes from'), h('p', { class: 'small' }, 'The 3D body is made from ', h('a', { href: 'https://www.z-anatomy.com/', target: '_blank', rel: 'noopener' }, 'Z-Anatomy'), ', shared under ', h('a', { href: 'https://creativecommons.org/licenses/by-sa/4.0/', target: '_blank', rel: 'noopener' }, 'CC BY-SA 4.0'), '. Z-Anatomy builds on BodyParts3D, © The Database Center for Life Science, ', h('a', { href: 'https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en', target: '_blank', rel: 'noopener' }, 'CC BY-SA 2.1 Japan'), '. I made it smaller, joined parts and gave it a skeleton that can move. The changed 3D files are shared under CC BY-SA 4.0 too.'));
function you(old) {
  const q = M.doubts(A.rec).find(d => !A.byId(d.cid));
  const rec = A.rec, all = M.facts(rec), past = M.facts(rec, true).filter(n => n.until && !n.wrong && !n.dup), out = [];
  for (const [g, t] of Object.entries(M.GROUPS)) { const l = all.filter(n => (M.KINDS[n.kind]?.group || 'other') === g).sort((a, b) => a.kind < b.kind ? -1 : 1); if (!l.length && g === 'other') continue; out.push(h('div', {}, h('div', { class: 'qh' }, h('h2', {}, t), h('button', { class: 'link', 'aria-label': `Add to ${t}`, 'aria-expanded': String(adding === g), onclick: () => { adding = adding === g ? '' : g; drawRecord(A.parts()); if (adding) A.$('#record .add1 input')?.focus(); } }, adding === g ? 'Close' : 'Add')), adding === g && addBox(g), ...l.map(n => fact(n)), !l.length && adding !== g ? h('p', { class: 'small' }, { health: 'Nothing yet. Old injuries, surgeries, conditions and medicines change what fits you.', life: 'Nothing yet. Tell me what your days look like.', move: 'Nothing yet. What do you train, and what do you want to do again?', food: 'Nothing yet.' }[g] || '') : null)); }
  return [q && doubtCard(q), ...out, past.length > 0 && h('details', { class: 'more' }, h('summary', {}, `Used to be true (${past.length})`), ...past.slice(-20).reverse().map(n => h('div', { class: 'row' }, h('div', {}, h('p', {}, n.text), h('p', { class: 'small' }, `${M.KINDS[n.kind]?.n || 'Note'}, ${nice(n.at)} to ${nice(n.until)}`)), h('button', { class: 'link', 'aria-label': `Delete: ${n.text}`, onclick: e => sure(e.currentTarget.closest('.row'), GOES(n), 'Delete it', () => old.del('notes', n)) }, 'Delete')))),
    old.learned, ...old.orders, old.told, old.tries, old.tests, old.nopress, old.health, ...(old.risks || []), old.sessions,
    h('div', {}, h('h2', {}, 'Take it with you'), h('p', { class: 'small', style: 'margin:6px 0 10px' }, 'One page with what matters, for a physiotherapist or doctor.'), h('button', { class: 'go alt', onclick: () => sheet() }, 'Make my page')), bodyLook(), old.foot, credits()];
}
const GOES = n => `Delete “${n.text}”? It goes from your record, your story and what your coach reads${n.lid ? ', with the message it came from' : ''}.`;
const ageOf = n => { const d = M.ago(n.ok || n.at); return d < 1 ? 'today' : d < 60 ? nice(n.ok || n.at) : `${Math.round(d / 30)} months ago`; };
function fact(n) {
  const old = M.stale(n), e = h('div', { class: 'fact' }, h('p', {}, n.text), h('p', { class: 'small' }, `${M.KINDS[n.kind]?.n || 'Note'}. ${cap(M.BY[n.by] || 'you said')}${n.sure === 'guess' ? ', not sure' : n.sure === 'heard' ? ', someone told you' : ''}, ${ageOf(n)}.${old ? ' Is this still true?' : ''}`), n.words && M.norm(n.words) !== M.norm(n.text) && h('p', { class: 'small' }, `Your words: “${n.words}”`),
    h('div', { class: 'acts' }, old && h('button', { class: 'link', 'aria-label': `Still true: ${n.text}`, onclick: () => { M.factIs(A.rec, n.id, 'yes'); A.save(); drawRecord(A.parts()); toast('Still true. Got it'); } }, 'Still true'), h('button', { class: 'link', 'aria-label': `Change: ${n.text}`, onclick: () => edit(n, e) }, 'Change'), h('button', { class: 'link', 'aria-label': `Not any more: ${n.text}`, onclick: () => { M.factIs(A.rec, n.id, 'ended'); A.factGone(n); A.save(); drawRecord(A.parts()); toast('Kept as “used to be true”'); } }, 'Not any more'), h('button', { class: 'link', 'aria-label': `Delete: ${n.text}`, onclick: () => sure(e, GOES(n), 'Delete it', () => { A.parts().del('notes', n); toast('Deleted'); }) }, 'Delete')));
  if (held['edit:' + n.id]) edit(n, e, 1); return e;
}
function edit(n, e, quiet) { const k = 'edit:' + n.id, put = () => { const v = i.value.trim(); hold(k); if (!v || v === n.text) return drawRecord(A.parts()); const r = M.factIs(A.rec, n.id, 'changed', v); A.save(); drawRecord(A.parts()); toast(r === n ? 'Changed' : 'Changed. I kept the old one in your story'); typed(v, r, n); }, i = h('input', { class: 'num', value: held[k]?.text || n.text, 'aria-label': 'What is true now?', oninput: e => hold(k, { text: e.target.value }), onkeydown: enter(() => put()) }); e.replaceChildren(h('label', { class: 'f' }, 'What is true now?', i), h('div', { class: 'acts' }, h('button', { class: 'link', onclick: put }, 'Save'), h('button', { class: 'link', onclick: () => { hold(k); drawRecord(A.parts()); } }, 'Never mind'))); if (!quiet) i.focus(); }
function addBox(g) {
  const key = 'add:' + g, was = held[key]; let kind = was?.kind || Object.keys(M.KINDS).find(k => M.KINDS[k].group === g), area = was?.area || ''; const ex = { injury: 'Broke my left ankle in 2019', condition: 'Diabetes, type 2', medicine: 'Blood thinner since March', history: '', belief: 'I think it is my rotator cuff', work: 'Desk job, 9 hours a day', sleep: 'About 6 hours a night', stress: 'Moving house this month', event: 'New running shoes last week', training: 'Gym 3 times a week, heavy bench', goal: 'Ten pull-ups by summer', equipment: 'One band and two 20-pound dumbbells', preference: 'I hate lunges', weight: '82 kg', meal: '', other: '' };
  const i = h('input', { class: 'num', 'aria-label': 'What should I remember?', placeholder: ex[kind], value: was?.text || '', oninput: () => note(), onkeydown: enter(() => save()) }), note = () => hold(key, { text: i.value, kind, area }), kinds = Object.entries(M.KINDS).filter(([k, x]) => x.group === g && k !== 'history');
  const save = () => { const t = i.value.trim(); if (!t) return toast('Write it in the box'); hold(key); const r = M.addFact(A.rec, { kind, text: t, by: 'tapped', ...(area ? { area } : {}) }); adding = ''; typed(t, r?.note); if (A.here() === 'record') drawRecord(A.parts()); toast(r.how === 'again' ? 'I knew that one. Date refreshed' : 'Saved'); };
  return h('div', { class: 'card add1', style: 'margin:8px 0' }, kinds.length > 1 && h('div', { class: 'chips' }, ...kinds.map(([k, x]) => h('button', { class: 'chip', 'aria-pressed': String(k === kind), onclick: e => { kind = k; i.placeholder = ex[k]; note(); for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); } }, x.n))), i, g === 'health' && h('label', { class: 'f' }, 'Which part of the body? (if any)', h('select', { class: 'num', onchange: e => { area = e.target.value; note(); } }, h('option', { value: '' }, 'The whole body'), ...Object.entries(REGIONS).map(([k, n]) => h('option', { value: k, selected: k === area }, n)))), h('button', { class: 'go', onclick: save }, 'Save'));
}
const handsList = (c, again) => { const l = (A.rec.hands || []).filter(x => !c || x.cid === c.id); return l.length ? h('div', {}, h('h2', {}, 'Hands-on checks'), ...l.slice(-12).reverse().map(x => h('div', { class: 'row' }, h('div', {}, h('h3', {}, x.name), h('p', {}, x.t), h('p', { class: 'small' }, `${x.who === 'partner' ? 'Your partner felt' : 'You felt'}, ${nice(x.at)}${c || !A.byId(x.cid) ? '' : '. ' + nm(A.byId(x.cid))}`)), h('button', { class: 'link', 'aria-label': `Delete: ${x.name}, ${nice(x.at)}`, onclick: e => sure(e.currentTarget.closest('.row'), `Delete “${x.name}: ${x.t}”? It goes from your record and your story, and my guess is worked out again without it.`, 'Delete it', () => { A.parts().del('hands', x); toast('Deleted'); A.paint(); }) }, 'Delete')))) : null; };

const SINCE = { new: 'less than two weeks', weeks: 'between two weeks and three months', long: 'more than three months' };
// ---------- one problem, all of it ----------
// Every day with a pain number: the check-ins, and what was said in the chat on other days.
const painDays = c => P.numbers(A.rec, c);
function chart(c) {
  const l = painDays(c).slice(-60); if (l.length < 2) return null;
  const w = 340, hh = 132, L = 22, R = 26, Tt = 10, B = 24, t0 = M.date(l[0].d), span = Math.max(1, (M.date(l.at(-1).d) - t0) / 864e5), X = d => L + (w - L - R) * ((M.date(d) - t0) / 864e5) / span, Y = v => Tt + (hh - Tt - B) * (1 - v / 10), g = (n, a, t) => { const e = document.createElementNS(S, n); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); if (t != null) e.textContent = t; return e; };
  const svg = g('svg', { viewBox: `0 0 ${w} ${hh}`, class: 'chart', role: 'img', 'aria-label': `${nm(c)}, pain from ${l[0].y} on ${nice(l[0].d)} to ${l.at(-1).y} on ${nice(l.at(-1).d)}` }); for (const v of [0, 5, 10]) svg.append(g('line', { x1: L, x2: w - R, y1: Y(v), y2: Y(v), class: 'grid' }), g('text', { x: L - 6, y: Y(v) + 4, class: 'ax', 'text-anchor': 'end' }, v));
  svg.append(g('text', { x: L, y: hh - 6, class: 'ax' }, nice(l[0].d)), g('text', { x: w - R, y: hh - 6, class: 'ax', 'text-anchor': 'end' }, nice(l.at(-1).d)), g('path', { d: l.map((p, i) => `${i ? 'L' : 'M'}${X(p.d).toFixed(1)} ${Y(p.y).toFixed(1)}`).join(''), class: 'ln', style: `${A.hue(c)};stroke:var(--hue)` })); const dot = g('circle', { r: 5, cx: X(l.at(-1).d), cy: Y(l.at(-1).y), class: 'pt', style: `${A.hue(c)};fill:var(--hue)` }), lab = g('text', { x: w - R + 9, y: Y(l.at(-1).y) + 5, class: 'val' }, l.at(-1).y), tip = h('p', { class: 'small', role: 'status' }, 'Pain out of 10. Touch the line to see a day.'); svg.append(dot, lab);
  const at = ev => { const r = svg.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width * w, p = l.reduce((a, b) => Math.abs(X(b.d) - x) < Math.abs(X(a.d) - x) ? b : a); dot.setAttribute('cx', X(p.d)); dot.setAttribute('cy', Y(p.y)); lab.textContent = p === l.at(-1) ? p.y : ''; tip.textContent = `${nice(p.d)}: ${p.y} out of 10`; }; svg.addEventListener('pointermove', at); svg.addEventListener('pointerdown', at); return h('div', {}, svg, tip);
}
const HOWN = { 'fits best': 'Fits best', 'best guess so far': 'Best guess so far', 'possible fit': 'Possible fit', possible: 'Possible fit', 'less likely': 'Less likely', unlikely: 'Unlikely' };
function boardView(c) {
  const b = T.board(c, A.rec), r = T.rests(c, A.rec); if (!c.judged) return h('div', {}, h('h2', {}, 'What it could be'), h('p', {}, 'I need the first questions answered before I rank anything.'), h('button', { class: 'go', style: 'margin-top:10px', onclick: () => talk(c) }, 'Answer them'));
  return h('div', {}, h('h2', { style: 'margin-bottom:8px' }, 'What it could be'), b.lost ? h('p', {}, 'Nothing I know fits well. That happens, and it is better than a wrong guess.') : null,
    h('div', { class: 'board' }, ...b.list.map(x => h('details', { class: 'more' }, h('summary', {}, h('span', { class: 'bn' }, h('b', {}, x.p.n), h('span', { class: 'meter', 'aria-hidden': 'true' }, h('i', { style: `width:${Math.max(4, Math.round(x.share * 100))}%` })), h('span', { class: 'small' }, HOWN[x.how] + (x.home ? '' : `, coming from your ${REGIONS[x.area].toLowerCase()}`)))), h('p', {}, x.p.what), x.yes.length > 0 && h('p', {}, h('b', {}, 'Points to it: '), x.yes.join(', ') + '.'), x.no.length > 0 && h('p', {}, h('b', {}, 'Doesn’t fit: '), x.no.join(', ') + '.')))),
    r && h('div', { class: 'see' }, h('p', {}, h('b', {}, 'My guess rests on one answer: '), `${r.say}. Without it I would say ${low(r.to.n)}. Did I get that right?`), h('button', { class: 'link', onclick: () => fixIt(c, r.k) }, 'Check that answer')),
    h('p', { class: 'small', style: 'margin-top:10px' }, 'The bars show how well each one fits what you told me. They are not chances, and this is not a diagnosis. A physiotherapist has not checked these rules yet.'));
}
function fixIt(c, k) { const q = k.split('.')[0]; if (q === 't' || q === 'x') return check(c); shut(); A.open(c.id); A.go('coach'); A.fixFact(c, { k: q }); }
// The pieces of one issue that spaces.js lays out.
const problem = c => { shut(); A.go('space', c.id); };
const added = c => c.more?.length > 0 && h('div', {}, h('h2', {}, 'What you added'), ...c.more.slice(-6).map(x => h('div', { class: 'row' }, h('div', {}, h('p', {}, x.t), h('p', { class: 'small' }, nice(x.at))), h('button', { class: 'link', 'aria-label': `Delete: ${x.t}`, onclick: () => { c.more = c.more.filter(y => y !== x); A.story.drop(l => l.cid === c.id && l.s === `${c.title}: ${x.t}.`); A.save(); A.paint(); } }, 'Delete'))));
function nextCard(c) {
  const rec = A.rec, n = A.canCheck(c) && T.nextCheck(c, rec, { partner: true }), no = c.judged ? T.kept(c, rec) : []; if (!n && !no.length) return null;
  return h('div', { class: 'list' }, n && h('div', { class: 'card' }, h('p', { class: 'small' }, 'What would tell me most now'), h('h3', {}, n.x.name), h('p', {}, n.why), h('button', { class: 'go', onclick: () => check(c) }, `Do this check, ${n.x.secs < 90 ? 'about a minute' : 'about 2 minutes'}`)), no.length > 0 && h('p', { class: 'small' }, `${n ? 'Some checks' : 'Hands-on checks'} for this spot wait. ${no.slice(0, 2).join(' ')}`));
}
function addWay(c, x, up) {
  const k = x.k;
  const toAsk = q => () => { shut(); A.open(c.id); A.go('coach'); A.fixFact(c, { k: q }); }, a = c.a || {}, miss = l => l.find(q => a[q] == null || a[q] === 'skip' || Array.isArray(a[q]) && a[q][0] === 'skip') || l[0];
  const go = { story: () => toAsk(miss(['onset', 'since']))(), acts: () => toAsk(miss(['worse', 'settle']))(), spot: () => toAsk(!c.side ? 'side' : 'where')(), night: () => toAsk(miss(['rest', 'morning']))(), past: () => past(c, up), health: () => healthPage(up), life: () => openYou('life'), tried: () => { A.parts().tryFor(c); A.spaces.open('prog'); A.go('space', c.id); A.$('#space .trybox')?.scrollIntoView({ block: 'center' }); A.$('#space .trybox button')?.focus({ preventScroll: true }); }, hands: () => check(c, { up }), days: () => quick({ up }) }[k];
  return h('button', { class: 'link', 'aria-label': `Add: ${x.n}`, onclick: go }, 'Add');
}
function openYou(g) { shut(); tab = 'you'; adding = g; A.go('record'); A.$('#record .add1 input')?.focus(); }
function past(c, up) {
  const key = 'past:' + c.region, near = [c.region, ...(M.NEAR[c.region] || [])], i = h('textarea', { class: 'num', rows: 2, style: 'height:auto', 'aria-label': 'What happened?', placeholder: 'Broke my collarbone in 2015', oninput: () => hold(key, { text: i.value }) }), put = () => { const t = i.value.trim(); if (!t) return toast('Write it in the box, or tap None'); hold(key); const r = M.addFact(A.rec, { kind: 'injury', text: t, area: c.region, by: 'tapped' }); (A.rec.saidPast ||= {})[c.region] = M.day(); toast('Saved'); typed(t, r?.note); pg.close(); };
  i.value = held[key]?.text || ''; const pg = page('Anything old around there?', [h('p', {}, `Have you ever broken, torn, dislocated or had surgery on your ${near.map(r => REGIONS[r].toLowerCase()).join(', ')}? Old ones count too.`), i, h('div', { class: 'two' }, h('button', { class: 'go', onclick: put }, 'Save'), h('button', { class: 'go alt', onclick: () => { hold(key); (A.rec.saidPast ||= {})[c.region] = M.day(); A.save(); pg.close(); toast('Noted: nothing old there'); } }, 'None'))], { up, onclose: () => { waits(key); } });
}
function healthPage(up) {
  const LISTS = ['Diabetes', 'Thyroid trouble', 'Psoriasis', 'Rheumatoid or other joint disease', 'Weak bones (osteoporosis)', 'High blood pressure', 'Heart condition', 'Had cancer', 'Blood thinner', 'Steroids, now or for months before', 'Statin (for cholesterol)', 'Antibiotic in the last month'], MED = new Set(LISTS.slice(8)), on = new Set(held.health?.on || []), note = () => hold('health', { text: i.value, on: [...on] }), i = h('input', { class: 'num', placeholder: 'Anything else?', 'aria-label': 'Anything else?', value: held.health?.text || '', oninput: () => note(), onkeydown: enter(() => put()) });
  const put = () => { hold('health'); const x = i.value.trim(); for (const t of on) { const r = M.addFact(A.rec, { kind: MED.has(t) ? 'medicine' : 'condition', text: t, by: 'tapped' }); if (r) A.factIn(r.note); } const r = x ? M.addFact(A.rec, { kind: 'condition', text: x, by: 'tapped' }) : null; A.rec.saidHealth = M.day(); A.save(); toast(on.size || x ? 'Saved' : 'Noted: none of these'); if (x) typed(x, r?.note); pg.close(); };
  const pg = page('Your health, in one go', [h('p', {}, 'Some of these change which exercises fit you, or what can look like an injury. Tick what is true now.'), h('div', {}, ...LISTS.map((t, n) => h('label', { class: 'check' }, h('input', { type: 'checkbox', id: 'hl' + n, checked: on.has(t), onchange: e => { e.target.checked ? on.add(t) : on.delete(t); note(); } }), h('span', {}, t)))), i], { up, onclose: () => { waits('health'); }, foot: h('button', { class: 'go', onclick: put }, 'Save') });
}

// ---------- hands-on checks ----------
// One check at a time, each picked because it would tell the most right now. The person can stop after any of them.
let partner = null;
const NOTNOW = 'Not now if you just fell or had an accident, if it is hot and swollen, if something may be broken, or if a doctor said to wait or to keep weight off it.';
function check(c, opt = {}) {
  if (A.blocked()) { A.go('coach'); return toast('Your warning comes first'); } if (A.unasked(c)) { talk(c); return toast('First the safety questions'); }
  if (!c.judged) { talk(c); return toast('First a few questions'); }
  if (A.asking(c.id)) { shut(); A.open(c.id); A.askedHealth(); A.go('coach'); A.paint(); return toast('One question first'); }
  let n = 0; const before = T.rank(c, A.rec)[0]?.p.id;
  const ask = () => { const pg = page('Is someone there to help?', [h('p', { class: 'small' }, `For ${A.spaces.yours(c)}`), h('p', {}, 'The next check needs a second pair of hands. A partner or friend can do it. I tell them exactly what to do. Without help I pick one you can do alone.'), h('div', { class: 'list' }, h('button', { class: 'go', onclick: () => { partner = true; next(); } }, 'Yes, they are here'), h('button', { class: 'go alt', onclick: () => { partner = false; next(); } }, 'No, just me')), h('p', { class: 'small' }, NOTNOW)], { back: n ? 'Stop here' : 'Back', up: opt.up, onclose: finish }); };
  const next = () => {
    const one = opt.x && !n && opt.x, q = one ? { x: one, why: 'You picked this one. I say what your answer means after you give it.' } : T.nextCheck(c, A.rec, { partner: partner !== false }); if (!q || n >= 4 && !opt.more) return done(q); if (partner === null && q.x.who === 'partner') return ask(); // asked only when the next check needs it
    const x = window.KNOW.noSides(c, q.x), m = x.region === c.region && x.neighbour;
    const skip = () => { (A.rec.skipEx ||= []).push(x.id); A.rec.skipEx = A.rec.skipEx.slice(-40); A.save(); opt.x = null; next(); }, run = {}, fig = A.moves.look(x.id, { side: c.side, who: x.who, name: x.name, alt: () => mini(x.zones || []) });
    page(x.name, [h('p', { class: 'small' }, `For ${A.spaces.yours(c)}. ${window.KNOW.noSide(c, q.why)}`), x.who === 'partner' && h('p', {}, h('span', { class: 'tag' }, 'For your partner to read')),
      // Who should not do it comes before how to do it.
      h('div', { class: 'card halt' }, h('h3', {}, 'Not for everyone'), x.not_if && h('p', {}, x.not_if), !n && h('p', { class: 'small' }, NOTNOW), h('button', { class: 'link', onclick: skip }, 'That is me, skip this check')), fig.el,
      h('p', {}, h('b', {}, 'Get ready. '), x.setup), h('ol', { class: 'steps' }, ...x.do.map(t => h('li', {}, t))), x.stop && h('p', { class: 'stopat' }, x.stop), ...[].concat(x.clock || []).map((k, i) => A.moves.clock(run, i, k.s || k, { what: k.t })), h('div', { class: 'see' }, h('b', {}, x.who === 'partner' ? 'What to look and feel for. ' : 'What to notice. '), x.look), x.normal && h('p', {}, h('b', {}, 'Ordinary: '), x.normal),
      h('h2', {}, 'What did you find?'), h('div', { class: 'list' }, ...x.answers.map(a => h('button', { class: 'go alt left', onclick: () => answer(x, a) }, a.t)), h('button', { class: 'link', onclick: skip }, 'Skip this one'))], { back: 'Stop here', up: opt.up, clean: fig.stop, onclose: finish });
  };
  const answer = (x, a) => {
    n++; const o = T.record(A.rec, c, x, a.v); A.save(); if (x.red && [].concat(x.red.v).includes(a.v)) { shut(); A.open(c.id); c.offered = null; A.raise(x.red.level, x.red.why); A.go('coach'); A.save(); A.paint(); return; }
    const q = T.nextCheck(c, A.rec, { partner: partner !== false }), trust = { good: 'Studies back this check well.', fair: 'Studies back this check partly.', weak: 'This check is a weak clue on its own.' }[x.trust];
    page('What that tells me', [h('p', { class: 'lead' }, T.moveText(o)), h('p', {}, a.means), h('div', { class: 'card' }, h('p', {}, h('b', {}, 'How much to trust it. '), `${trust} ${x.why_trust || ''}`), x.source?.url && h('p', { class: 'src' }, h('a', { href: x.source.url, target: '_blank', rel: 'noopener' }, x.source.t))), boardView(c)], { back: 'Stop here', foot: q && n < 4 ? h('div', { class: 'two' }, h('button', { class: 'go', onclick: next }, 'Next check'), h('button', { class: 'go alt', onclick: () => done(q) }, 'That’s enough')) : h('button', { class: 'go', onclick: () => done(q) }, 'Finish'), up: opt.up, onclose: finish });
  };
  const finish = () => { if (!n) return false; const k = n; n = 0; A.checked(c, before, k); return true; };
  const done = q => { const k = n; page(k ? `${k} check${k === 1 ? '' : 's'} done` : 'Nothing more to check', [h('p', {}, k ? q ? 'I saved what you found. There is more I could check another day.' : 'I saved what you found. No other home check would tell me much more.' : partner !== false ? 'Of the checks I have, none would change what I think right now.' : 'None of the checks you can do alone would change what I think right now. With a second person there may be more.'), T.kept(c, A.rec, { partner: partner !== false }).length > 0 && h('p', { class: 'small' }, `Some checks wait. ${T.kept(c, A.rec, { partner: partner !== false }).slice(0, 2).join(' ')}`), boardView(c)], { back: 'Close', foot: k || partner !== false ? h('button', { class: 'go', onclick: () => { shut(); finish(); A.open(c.id); A.go('coach'); } }, 'Back to my coach') : h('button', { class: 'go', onclick: ask }, 'Someone can help me'), up: opt.up, onclose: finish }); };
  partner = opt.x?.who === 'partner' ? true : null; next();
}
function allChecks(c) {
  const did = id => (A.rec.hands || []).filter(r => r.cid === c.id && r.ex === id).at(-1), l = T.every(c, A.rec);
  page(`Every check for ${A.spaces.yours(c)}`, [h('p', {}, 'I pick the ones that tell me most. These are all of them, if you want to look further.'), h('div', { class: 'list' }, ...l.map(x => h('button', { class: 'go alt left', onclick: () => check(c, { x, up: () => allChecks(c) }) }, h('span', {}, x.name, h('span', { class: 'small', style: 'display:block' }, [x.who === 'partner' ? 'needs a partner' : x.who === 'self' ? 'on your own' : 'alone or with a partner', did(x.id) ? `last done ${nice(did(x.id).at)}` : ''].filter(Boolean).join(', '))))))]);
}

// ---------- the book ----------
// Someone may type what is happening to them into a search box. Searching is not telling, so nothing is saved: it offers the one tap that does tell.
function danger(box, text) {
  const on = A.danger(text); if (!on) { box.replaceChildren(); return; } if (box.dataset.t === text && box.firstChild) return; box.dataset.t = text;
  box.replaceChildren(h('div', { class: 'card' }, h('h2', {}, on === 'crisis' ? 'You don’t have to be alone with this' : 'Is this happening to you now?'), h('p', {}, on === 'crisis' ? 'Please call or text 988 now. It is free, day and night, anywhere in Canada.' : 'A search can’t help with that. Tell your coach and you will see what to do right away.'), h('button', { class: 'go', onclick: () => { find = seek = ''; A.send(text); } }, on === 'crisis' ? 'Tell my coach' : 'Yes, tell my coach')));
}
let seek = '', part = '';
// A small body with the spot on it. "knees|left" lights only the left one.
const mini = (zones, cls = '') => { const zs = zones.map(z => z.split('|')), back = zs.filter(z => backOnly(z[0])).length > zs.length / 2, view = back ? 'back' : 'front', svg = document.createElementNS(S, 'svg'), at = s => s === 'c' ? '' : back === (s === 'l') ? 'left' : 'right'; svg.setAttribute('viewBox', view === 'front' ? '20 84 684 1268' : '744 84 684 1268'); svg.setAttribute('class', 'mini ' + cls); svg.setAttribute('aria-hidden', 'true'); for (const [slug, s, d] of window.BODY[view]) { const p = document.createElementNS(S, 'path'); p.setAttribute('d', d); if (zs.some(([z, sd]) => (z === slug || z === `${slug}:${view}`) && (!['left', 'right'].includes(sd) || !at(s) || at(s) === sd))) p.setAttribute('class', 'on'); svg.append(p); } return svg; };
const FRONT = () => new Set(window.BODY.front.map(x => x[0])), BACK = () => new Set(window.BODY.back.map(x => x[0])), backOnly = z => z.includes(':') ? z.endsWith(':back') : !FRONT().has(z) && BACK().has(z);
// The words people use for a muscle, next to the ones in the book.
const ALSO = { neck: 'scm', upper_trap: 'trap traps shoulder', middle_trap: 'trap traps rhomboids upper back', lower_trap: 'trap traps upper back', levator_scapulae: 'stiff neck', chest: 'pec pecs', front_deltoid: 'delt delts', side_deltoid: 'delt delts', rear_deltoid: 'delt delts', rotator_cuff: 'cuff', lats: 'lat lats upper back wings', biceps: 'bicep upper arm', triceps: 'tricep upper arm', forearm: 'forearm forearms wrist elbow grip tennis elbow golfers elbow', hand: 'hands thumb thumbs finger fingers', abs: 'abs ab six pack stomach tummy core', obliques: 'abs waist core stomach', deep_belly_diaphragm: 'core stomach tummy breathing', serratus_anterior: 'ribs boxer', low_back: 'lower back low back lumbar spine', side_low_back: 'lower back low back ql lumbar', glute_max: 'glute glutes bum butt backside', side_glutes: 'glute glutes bum butt', deep_rotators: 'glute glutes bum butt sciatica', inner_thigh: 'groin adductor', front_thigh: 'quad quads', hip_flexors: 'psoas groin hip flexor', inner_quad: 'quad quads vmo', outer_thigh: 'quad quads it band itb tfl', hamstrings: 'hamstring hammy hammies', calf_big: 'calf calves', calf_deep: 'calf calves achilles', shin_muscle: 'shins shin splints', side_shin: 'ankle peroneals', inner_ankle: 'flat foot ankle', foot_arch: 'sole arch plantar fascia heel', big_toe: 'toe toes bunion' };
function seekIn(all, q) {
  const w = q.split(' ').filter(Boolean).map(x => x.length > 4 ? x.replace(/s$/, '') : x), hit = m => { const t = M.norm([m.name, m.latin, ALSO[m.id] || '', REGIONS[m.region]].join(' , ')), full = ` ${M.norm([m.job, m.trouble].join(' '))}`, all1 = (s, x) => (' ' + s).includes(' ' + x); return all1(t, q) ? 3 : w.every(x => all1(t, x)) ? 2 : all1(full, q) ? 1 : 0; };
  return all.map(m => ({ m, n: hit(m) })).filter(x => x.n).sort((x, y) => y.n - x.n).map(x => x.m);
}
let shelf = 'muscles';
function drawLearn() {
  const root = A.$('#learn'), rec = A.rec, keep = root.scrollTop, all = BOOK(), mine = live().flatMap(c => all.filter(m => c.zones?.some(z => m.zones.includes(z.split('|')[0])) || !c.zones?.length && m.region === c.region).slice(0, 3).map(m => ({ m, c }))).filter((x, i, l) => l.findIndex(y => y.m === x.m) === i), next = mine.find(x => !rec.read?.[x.m.id]) || null, list = h('div', { class: 'list' });
  const over = h('div'), warn = h('div', { 'aria-live': 'polite' }), fill = () => { danger(warn, seek); const q = M.norm(seek), t = seek.trim(); over.replaceChildren(...(q ? [h('button', { class: 'link', onclick: () => { shelf = 'problems'; A.big.find(t); root.scrollTop = 0; drawLearn(); } }, `Look for “${t.length > 30 ? t.slice(0, 29) + '…' : t}” in the problems`)] : [])); const l = (q ? seekIn(all, q) : all).filter(m => !part || m.region === part); list.replaceChildren(...(l.length ? l.map(m => h('button', { class: 'item book', onclick: () => muscle(m) }, A.moves.muscle(m), h('div', {}, h('h3', {}, m.name), h('p', { class: 'small' }, `${REGIONS[m.region]}${rec.read?.[m.id] ? '. ✓ read' : ''}`)))) : [h('p', {}, 'Nothing found. Try the name of a body part.')])); };
  fill(); const regs = [...new Set(all.map(m => m.region))];
  const head = h('div', { class: 'stop1' }, h('div', {}, h('h1', {}, 'Learn'), h('p', { class: 'small' }, shelf === 'muscles' ? 'What each muscle does, how to feel it work, and what is a myth.' : shelf === 'problems' ? A.big.say() : 'Every exercise, step by step, with the working muscles lit.')), A.spaces.person()), pickS = h('div', { class: 'tabs', role: 'tablist' }, ...[['muscles', 'Muscles'], ['moves', 'Exercises'], ['problems', 'Problems']].map(([k, t]) => h('button', { role: 'tab', 'aria-selected': String(shelf === k), onclick: () => { shelf = k; root.scrollTop = 0; drawLearn(); } }, t)));
  if (shelf === 'moves') { steady(root, () => root.replaceChildren(h('div', { class: 'pad' }, head, pickS, ...A.moves.library())), 'input'); root.scrollTop = keep; return; }
  if (shelf === 'problems') { steady(root, () => root.replaceChildren(h('div', { class: 'pad' }, head, pickS, ...A.big.learn().filter(Boolean))), 'input'); root.scrollTop = keep; return; }
  steady(root, () => root.replaceChildren(h('div', { class: 'pad' }, head, pickS,
    next && h('div', { class: 'card' }, h('p', { class: 'small' }, `Start here, because of ${A.spaces.yours(next.c)}`), h('h2', {}, next.m.name), h('p', {}, next.m.job), h('button', { class: 'go', onclick: () => muscle(next.m, { from: next.c }) }, 'Read it, 2 minutes')),
    h('input', { class: 'num', type: 'search', placeholder: 'Search muscles or body parts', 'aria-label': 'Search the book', value: seek, oninput: e => { seek = e.target.value; fill(); } }), warn, over,
    h('div', { class: 'chips scroll', role: 'group', 'aria-label': 'Body part' }, ...[['', 'All'], ...regs.map(r => [r, REGIONS[r]])].map(([k, t]) => h('button', { class: 'chip', 'aria-pressed': String(part === k), onclick: e => { part = k; for (const b of e.currentTarget.parentNode.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); fill(); } }, t))), !A.moves.body3() && h('p', { class: 'small' }, A.moves.SIMPLE), list, h('p', { class: 'small' }, `${all.length} pages. For learning, not a diagnosis. Written with study links, and not yet checked by a physiotherapist.`))), 'input'); root.scrollTop = keep;
}
function muscle(m, { from, up } = {}) {
  const rec = A.rec, cs = rec.complaints.filter(c => c.status !== 'gone' && (c.zones?.some(z => m.zones.includes(z.split('|')[0])) || !c.zones?.length && c.region === m.region)), hs = (rec.hands || []).filter(x => cs.some(c => c.id === x.cid)).slice(-3), mv = (l, t) => { const ids = (l || []).filter(id => MOVES[id]); return ids.length ? h('div', {}, h('h2', {}, t), h('div', { class: 'list' }, ...ids.slice(0, 4).map(id => { return h('button', { class: 'item', onclick: () => A.showMove({ id }, { up: () => muscle(m, { from, up }) }) }, A.moves.pic(id), h('div', {}, h('h3', {}, MOVES[id].name))); }))) : null; };
  const sec = (t, x) => x && h('div', { class: 'sec' }, h('h2', {}, t), h('p', {}, x)), under = h('p', { class: 'small' }, `Drag sideways to turn it.${A.moves.deepOne(m) ? ' What lies on top of it is left out here, so you can see it.' : ''}`);
  page(m.name, [h('p', { class: 'small', style: 'margin-top:-8px' }, m.latin), h('div', { class: 'mhead' }, h('div', { class: 'stagebox' }, A.moves.muscle(m, { live: 1, side: (from || cs[0])?.side, flat: () => { under.textContent = A.moves.SIMPLE; } }), under), h('div', {}, h('h2', {}, 'Its job'), h('p', {}, m.job))),
    cs.length > 0 && h('div', { class: 'see' }, h('p', {}, h('b', {}, 'In your record: '), cs.map(c => `${nm(c)}${c.scores.length ? `, ${nowPain(c)} out of 10` : ''}`).join('; ') + '.', hs.length ? ` You found: ${hs.map(x => `${low(x.name)}, ${low(x.t)}`).join('; ')}.` : '')),
    sec('Find it', m.find), sec('Feel it work', m.feel), sec('How it should move', m.glide), sec('Who it works with', m.team), sec('When it is unhappy', m.trouble), sec('Weak, or only sore?', m.weak), m.myth && h('div', { class: 'card' }, h('p', { class: 'small' }, 'You may have heard'), h('h3', {}, `“${m.myth.say}”`), h('p', {}, m.myth.truth)), mv(m.strong, 'Make it stronger'), mv(m.ease, 'Give it room'), A.sys?.muscle(m.id, { up: () => muscle(m, { from, up }) }),
    ...(from ? [from] : cs).filter(c => A.canCheck(c) && T.nextCheck(c, rec, { partner: true })).map(c => h('button', { class: 'go alt', onclick: () => check(c, { up: () => muscle(m, { from, up }) }) }, `Check by hand: ${nm(c)}`)), m.sources?.length > 0 && h('p', { class: 'src' }, 'Read more: ', ...m.sources.flatMap((s, i) => [i ? ', ' : '', h('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.t)]))], { up });
  (rec.read ||= {})[m.id] = M.day(); A.save();
}
const muscleFor = zoneKey => BOOK().find(m => m.zones[0] === zoneKey) || BOOK().find(m => m.zones.includes(zoneKey)) || null;

// ---------- one page for a professional ----------
function sheetText(one) {
  const rec = A.rec, L = [], put = (...x) => L.push(...x), K = window.KNOW, cs = one ? [one] : live(), F = M.facts(rec), f = k => F.filter(n => k.includes(n.kind)).map(n => `- ${n.text}${n.sure === 'guess' ? ', not sure' : n.sure === 'heard' ? ', someone told me' : ''} (told the app on ${nice(n.at)})`);
  const pain = c => { const s = painDays(c), y = s.map(x => x.y), tr = P.trend(rec, c); if (!s.length) return ['Pain: no number']; if (s.length < 9) return [`Pain out of 10: ${s.map(x => `${x.y} (${nice(x.d)})`).join(', ')}`]; return [`${c.status === 'gone' ? 'Last pain number' : M.ago(s.at(-1).d) > 7 ? 'Newest pain number' : 'Pain now'}: ${y.at(-1)} out of 10 (${nice(s.at(-1).d)}). First: ${y[0]} (${nice(s[0].d)}). ${s.length} days with a number, from ${Math.min(...y)} to ${Math.max(...y)}.`, ...(tr.now != null ? [`Average: ${tr.was} before, ${tr.now} over the last 7 numbers, ${['up', 'down'].includes(tr.k) ? 'a clear change' : 'no clear change'}.`] : [])]; };
  put('SUMMARY FOR A HEALTH PROFESSIONAL', `Made ${nice(M.day())} ${M.day().slice(0, 4)} by a self-tracking app. Everything below is what I reported or measured at home. The app’s guesses are from draft rules, not an examination.`, '');
  for (const c of cs) { put(c.title.toUpperCase() + (c.status === 'gone' ? ` (GONE${c.goneAt ? ` since ${nice(c.goneAt)}` : ''})` : ''), `In the app since: ${nice(c.at)}${SINCE[c.a?.since] ? `. On ${nice(c.sinceAt || c.at)} I said it had been there for ${SINCE[c.a.since]}` : ''}`, ...pain(c), `Feels: ${(c.feel || []).join(', ') || '-'}`); for (const [k, t] of [['onset', 'Start'], ['worse', 'Worse with'], ['eased', 'Eased by'], ['where', 'Where'], ['settle', 'Settles'], ['rest', 'Rest and night'], ['morning', 'Mornings'], ['limit', 'Stops me from']]) { const v = c.a?.[k]; if (v == null || v === 'skip' || Array.isArray(v) && (!v.length || v[0] === 'skip')) continue; put(`${t}: ${[].concat(v).map(x => k === 'limit' ? x : K.SAY(c)(`${k}.${x}`)).join('; ')}`); }
    const ts = rec.tests.filter(t => t.cid === c.id).slice(-5), hs = (rec.hands || []).filter(x => x.cid === c.id).slice(-10), tr = W.triesFor(c, rec); if (ts.length || hs.length) put('Checked at home:', ...ts.map(t => `- ${TESTS[t.id]?.name}: ${t.text} (${nice(t.at)})`), ...hs.map(x => `- ${x.name}: ${x.t} (${x.who === 'partner' ? 'by my partner, ' : ''}${nice(x.at)})`)); if (tr.length) put('Tried:', ...tr.map(t => `- ${W.tryLine(t)}`)); const sf = rec.safety[c.id]; if (sf?.at && !sf.half && !sf.yes?.length) put(`Warning signs asked on ${nice(sf.at)}: I ticked none.`); if (c.judged) { const b = T.board(c, rec); put(`App’s guess (please don’t let it steer you): ${b.list.map(x => `${x.p.n} (${x.how})`).join('; ') || 'could not tell'}`); } put(''); }
  const hl = f(['condition', 'medicine', 'injury', 'history']); if (hl.length) put('HEALTH AND HISTORY', ...hl, ''); const lf = f(['work', 'training', 'goal', 'event']); if (lf.length) put('LIFE AND GOALS', ...lf, ''); if (rec.limits?.text) put(`Limits I was given: ${rec.limits.text}`, ''); if (rec.stop && !rec.stop.cleared) put(`OPEN WARNING: ${rec.stop.why}`, '');
  put('QUESTIONS I HAVE', '- What do you think it is, and how sure are you?', '- What would change your mind?', '- What should I do, how often, and when should it feel different?', '- What should I avoid for now?'); return L.join('\n');
}
function sheet(one, up) { const t = sheetText(one), e = h('pre', { class: 'sheettext' }, t); page('Your page', [h('p', {}, 'Show it on your phone, or copy it into an email. The app’s guess is on it, but last, so they can look with fresh eyes.'), e], { up, foot: h('button', { class: 'go', onclick: () => navigator.clipboard.writeText(t).then(() => toast('Copied'), () => { getSelection().selectAllChildren(e); toast('Copy was blocked. The text is selected') }) }, 'Copy it') }); }

return { chart, doubtCard, addWay, nextCard, handsList, allChecks, added, saveDay, patterns, page, steady, forget, unsaved, shut, arm, stepTo, quietly, sure, typing, seekIn, quick, drawRecord, drawLearn, problem, check, muscle, muscleFor, sheet, sheetText, updated, named, linesOf, openStory, boardView, open: t => { tab = t; }, mini, danger };
};
