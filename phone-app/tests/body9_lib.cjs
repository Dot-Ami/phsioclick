// Loads the thinking files of the app without a browser: SITE is the worktree.
const vm = require('vm'), fs = require('fs'), path = require('path');
const SITE = process.env.SITE || path.join(__dirname, '../site');
function load() {
  const w = { console, setTimeout, clearTimeout, queueMicrotask, structuredClone, navigator: {}, location: { hash: '' }, localStorage: { getItem: () => null, setItem() {} } }; w.window = w; w.globalThis = w; w.document = { addEventListener() {}, createElement: () => ({ style: {} }) }; const c = vm.createContext(w);
  for (const f of ['moveinfo.js', 'knowledge.js', 'proof.js', 'why.js', 'honest.js', 'reader.js', 'memory.js', 'patterns.js', 'exam.js', 'think.js', 'health.js', 'muscles.js', 'goaldata.js', 'goalplan.js', 'kb.js']) { const p = path.join(SITE, f); if (!fs.existsSync(p)) continue; try { vm.runInContext(fs.readFileSync(p, 'utf8'), c, { filename: f }); } catch (e) { if (process.env.DBG) console.log('load', f, e.message); } }
  return w;
}
const dayBefore = n => { const d = new Date(Date.now() - n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
let id = 0; const note = (text, kind, ago = 0, x = {}) => ({ id: 'n' + ++id, kind, text, words: text, at: dayBefore(ago), t: Date.now() - ago * 864e5, sure: 'sure', by: 'said', ...x });
const rec = (notes = [], x = {}) => ({ notes, risks: {}, yes: {}, complaints: [], sessions: [], routines: {}, goals: [], tries: [], tests: [], hands: [], prefs: {}, health: 'ok', safety: {}, scores: [], ...x });
module.exports = { SITE, load, note, rec, dayBefore };
