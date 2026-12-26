// Reads the source models and writes each part as plain arrays in world space.
import { createRequire } from 'module'; const req = createRequire('./tool/x.js');
const { NodeIO } = await import(req.resolve('@gltf-transform/core').replace(/index\.cjs$/, 'index.modern.js').replace('/dist/core.cjs','/dist/core.modern.js')).catch(() => import(req.resolve('@gltf-transform/core')));
const ext = await import(req.resolve('@gltf-transform/extensions')); const { MeshoptDecoder } = await import(req.resolve('meshoptimizer'));
import fs from 'fs';
await MeshoptDecoder.ready; const io = new NodeIO().registerExtensions(ext.ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder });
const src = './models/';
for (const L of ['skin', 'muscles', 'skeleton', 'nerves', 'organs', 'arteries', 'veins']) {
  const doc = await io.read(src + L + '.glb'), parts = [], P = [], C = [], I = []; let v0 = 0, i0 = 0;
  for (const n of doc.getRoot().listNodes()) { const m = n.getMesh(); if (!m) continue; const M = n.getWorldMatrix();
    for (const p of m.listPrimitives()) { const pos = p.getAttribute('POSITION'), col = p.getAttribute('COLOR_0'), ix = p.getIndices(), nv = pos.getCount(), a = new Float32Array(nv * 3), e = [];
      for (let i = 0; i < nv; i++) { pos.getElement(i, e); a[i * 3] = M[0] * e[0] + M[4] * e[1] + M[8] * e[2] + M[12]; a[i * 3 + 1] = M[1] * e[0] + M[5] * e[1] + M[9] * e[2] + M[13]; a[i * 3 + 2] = M[2] * e[0] + M[6] * e[1] + M[10] * e[2] + M[14]; }
      const id = new Uint32Array(ix.getCount()); for (let i = 0; i < id.length; i++) id[i] = ix.getScalar(i);
      let c = null; if (col) { c = new Uint8Array(nv * 3); for (let i = 0; i < nv; i++) { col.getElement(i, e); for (let k = 0; k < 3; k++) c[i * 3 + k] = Math.max(0, Math.min(255, Math.round(e[k] * 255))); } C.push(c); }
      const mat = p.getMaterial(); parts.push({ name: n.getName(), mat: mat?.getName(), base: mat?.getBaseColorFactor(), v0, nv, i0, ni: id.length }); P.push(a); I.push(id); v0 += nv; i0 += id.length; } }
  const cat = (l, T) => { const o = new T(l.reduce((n, x) => n + x.length, 0)); let k = 0; for (const x of l) { o.set(x, k); k += x.length; } return o; };
  fs.writeFileSync(`raw/${L}.pos`, Buffer.from(cat(P, Float32Array).buffer)); fs.writeFileSync(`raw/${L}.idx`, Buffer.from(cat(I, Uint32Array).buffer)); if (C.length) fs.writeFileSync(`raw/${L}.col`, Buffer.from(cat(C, Uint8Array).buffer)); fs.writeFileSync(`raw/${L}.json`, JSON.stringify(parts));
  console.log(L, parts.length, v0, i0 / 3, C.length, [...new Set(parts.map(p => p.mat + ' ' + (p.base || []).map(x => x.toFixed(2)).join(',')))].slice(0, 30).join(' | '));
}
