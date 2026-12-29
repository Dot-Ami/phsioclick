// Runs the pose model. pose.js starts this file as a worker, or imports it when the page may not start one.
import { PoseLandmarker } from './vision.js';
import start from './wasm.js';

const open = async (z, magic) => { // a file as bytes: unpacked here, or already unpacked by the host
  const b = new Uint8Array(await z.arrayBuffer()), is = b => magic.every((v, i) => b[i] === v); if (is(b)) return b;
  const u = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()); if (!is(u)) throw Error('file'); return u;
};
// The package hands a picture to its model through WebGL, also when it works on the processor. This stand-in takes the picture and gives it back,
// so it runs where WebGL is missing and does not take a second WebGL place from the 3D body (iPhones have few).
const hand = () => {
  let px; const gl = { getError: () => 0, getExtension: () => null, getSupportedExtensions: () => [], getContextAttributes: () => ({ alpha: true }), getParameter: p => p === 7938 ? 'WebGL 2.0' : p === 7937 ? 'stand-in' : 16, checkFramebufferStatus: () => 36053, isContextLost: () => false,
    texImage2D: (...a) => { px = a.at(-1); }, readPixels: (x, y, w, h, f, t, to, at) => to.set(px.data, at || 0) };
  for (const n of ['createTexture', 'createFramebuffer', 'fenceSync']) gl[n] = () => ({});
  for (const n of ['activeTexture', 'bindTexture', 'texParameteri', 'pixelStorei', 'bindFramebuffer', 'framebufferTexture2D', 'bindBuffer', 'clientWaitSync', 'deleteSync', 'deleteTexture', 'deleteFramebuffer', 'flush', 'finish']) gl[n] = () => {};
  return gl.canvas = { width: 1, height: 1, getContext: () => gl, addEventListener() {}, removeEventListener() {} };
};

export async function make(wasm, model) {
  const [code, modelAssetBuffer] = await Promise.all([open(wasm, [0, 97, 115, 109]).then(b => WebAssembly.compile(b)), open(model, [0, 0, 80, 75])]); let bad; const broke = new Promise((_, no) => { bad = no; });
  globalThis.ModuleFactory = o => start({ ...o, print() {}, printErr() {}, instantiateWasm: (im, ok) => { WebAssembly.instantiate(code, im).then(x => ok(x, code)).catch(bad); return {}; } });
  const P = await Promise.race([PoseLandmarker.createFromOptions({ wasmLoaderPath: '', wasmBinaryPath: '' }, { baseOptions: { modelAssetBuffer, delegate: 'CPU' }, canvas: hand(), runningMode: 'IMAGE', numPoses: 2 }), broke]);
  return { find: img => P.detect(img).landmarks.map(l => l.map(p => ({ x: p.x, y: p.y, z: p.z, vis: p.visibility ?? 0 }))), close: () => P.close() };
}

if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) {
  let M; onmessage = async ({ data: d }) => { try { if (d.wasm) { M = await make(d.wasm, d.model); postMessage({ id: d.id, ok: 1 }); } else postMessage({ id: d.id, ok: M.find(d.img) }); } catch (e) { postMessage({ id: d.id, bad: String(e?.message || e) }); } };
}
