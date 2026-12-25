// Plays six moves live, then checks stop, a list of stills, the other side and reduced motion. node live.cjs
const web = require('./web.cjs'), fs = require('fs'), out = './pics/final/', SIX = ['walk', 'sit_to_stand', 'roll_thigh', 'light_raise', 'ball_foot', 'bird_dog'];
const say = (ok, t) => console.log((ok ? 'ok    ' : 'WRONG ') + t);
(async () => {
  const { p, errs, end } = await web({ w: 780, h: 560 });
  const info = await p.evaluate(async SIX => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), S = STAGE; document.body.innerHTML = '<div id=g style="display:flex;flex-wrap:wrap"></div>'; const g = document.getElementById('g'), out = {}; window.gl0 = 0;
    const box = () => { const d = document.createElement('div'); d.style.cssText = 'width:125px;height:150px'; g.append(d); return d; };
    out.fig = []; window.figs = SIX.map((id, n) => { const r = { id, ticks: 0, seen: new Set(), first: null, last: null }; out.fig.push(r); return S.figure(box(), id, { side: n === 3 ? 'r' : undefined, tick: w => { r.ticks++; r.seen.add?.(w.i); r.last = w.k; } }); });
    figs.forEach(f => f.st.speed = 9); await wait(9000); for (const r of out.fig) r.seen = [...r.seen]; return out; }, SIX);
  for (const f of info.fig) say(f.ticks > 5 && f.seen.length > 1, `${f.id} plays: ${f.ticks} pictures in 9 s (slow test machine, clock run 9 times faster), poses seen ${f.seen}`);
  await p.screenshot({ path: out + 'live.png' });
  const st = await p.evaluate(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); figs.forEach(f => f.stop()); await wait(200); const t = figs.map(f => f.st.t); await wait(500); const same = figs.every((f, i) => f.st.t === t[i]); return { same, free: figs.map(f => !Object.keys(f.view.tex).length) }; });
  say(st.same, 'stop() stops the clock'); say(st.free.every(Boolean), 'stop() gives back the graphics memory');
  const pz = await p.evaluate(async () => { const g = document.getElementById('g'), d = document.createElement('div'); d.style.cssText = 'width:120px;height:120px'; g.append(d); let n = 0; const f = await new Promise(ok => { const f = STAGE.figure(d, 'calf_raise', { tick: () => n++, ready: () => ok(f) }); }); await new Promise(r => setTimeout(r, 1200)); f.st.pause = 1; await new Promise(r => setTimeout(r, 300)); const a = n; await new Promise(r => setTimeout(r, 900)); const b = n; g.innerHTML = ''; await new Promise(r => setTimeout(r, 300)); return { a, b, gone: f.st.stop }; });
  say(pz.a > 1 && pz.a === pz.b, 'pause draws nothing more'); say(pz.gone === 1, 'taking the box off the page stops it by itself');
  // twelve stills at once
  const k = await p.evaluate(async () => { const g = document.getElementById('g'); g.innerHTML = ''; const ids = Object.keys(MOVES3D).filter((x, i) => i % 4 === 0).slice(0, 12), t = performance.now(); let long = 0, last = t, on = 1; const beat = () => { const n = performance.now(); long = Math.max(long, n - last); last = n; if (on) requestAnimationFrame(beat); }; beat();
    const fs = await Promise.all(ids.map(id => new Promise((ok, no) => { const d = document.createElement('div'); d.style.cssText = 'width:120px;height:120px'; g.append(d); const f = STAGE.figure(d, id, { still: 1, pose: 1, ready: () => ok(f), fail: no }); }))); on = 0;
    const full = fs.map(f => { const c = document.createElement('canvas'); c.width = c.height = 40; const x = c.getContext('2d'); x.drawImage(f.canvas, 0, 0, 40, 40); const a = x.getImageData(0, 0, 40, 40).data, s = new Set(); for (let i = 0; i < a.length; i += 4) s.add(a[i] >> 4 << 8 | a[i + 1] >> 4 << 4 | a[i + 2] >> 4); return s.size; }); return { ms: performance.now() - t, long, full }; });
  say(k.full.every(n => n > 8), `12 stills in ${k.ms.toFixed(0)} ms, longest pause ${k.long.toFixed(0)} ms, colours in each: ${k.full}`); await p.screenshot({ path: out + 'stills12.png' });
  // the other side must be the exact mirror picture (light aside)
  const m = await p.evaluate(async () => { const S = STAGE, r = []; for (const id in MOVES3D) { if (!MOVES3D[id].side) continue; let worst = 0; for (const t of [.2, 1.3, 2.4, 4]) { const a = S.poseAt(id, t, 'l').b, b = S.poseAt(id, t, 'r').b; for (const n of Object.keys(HUMAN.bi)) { const o = n.endsWith('.l') ? n.slice(0, -1) + 'r' : n.endsWith('.r') ? n.slice(0, -1) + 'l' : n, x = a.P[HUMAN.bi[n]], y = b.P[HUMAN.bi[o]]; worst = Math.max(worst, Math.hypot(x[0] + y[0], x[1] - y[1], x[2] - y[2])); } } r.push([id, worst]); } return r.sort((a, b) => b[1] - a[1]); });
  say(m[0][1] < .002, `mirror: ${m.length} moves, largest difference ${(m[0][1] * 1000).toFixed(2)} mm (${m[0][0]})`);
  console.log('      errors:', errs.length ? errs : 'none'); await end();
  const c = await web({ w: 500, h: 300, calm: true }); const q = await c.p.evaluate(async () => { document.body.innerHTML = '<div id=a style="width:240px;height:260px"></div>'; let n = 0; const f = await new Promise(ok => { const f = STAGE.figure(document.getElementById('a'), 'sit_to_stand', { tick: () => n++, ready: () => ok(f) }); }); const a = n; await new Promise(r => setTimeout(r, 1500)); const b = n, u = f.canvas.toDataURL().length; f.go(2); return { a, b, c: n, u }; });
  say(q.a === 1 && q.b === 1 && q.u > 3000, `reduced motion: ${q.b} picture after 1.5 s, go(2) draws ${q.c - q.b} more`); say(!c.errs.length, 'no errors there'); await c.p.screenshot({ path: out + 'calm.png' }); await c.end();
})();
