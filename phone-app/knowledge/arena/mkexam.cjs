// Writes into arena/out/: the papers in arena/exam/ are the ones that were really used and stay as they are.
// the exam papers: a catalogue, the diagnoses to match (no findings), and the patients' own words (no diagnosis)
const X = require('./cases.cjs'), fs = require('fs'), B = JSON.parse(fs.readFileSync(__dirname + '/big_full.json')), P = __dirname + '/out/', K = require('../../tests/lib.cjs')().KNOW, places = B.places, V = B.v;
fs.mkdirSync(P, { recursive: true });
fs.writeFileSync(P + 'catalogue.txt', B.list.slice().sort((a, b) => a.area < b.area ? -1 : a.area > b.area ? 1 : b.freq - a.freq).map(c => `${c.id}|${c.area}|${c.n}|${c.med}`).join('\n'));
fs.writeFileSync(P + 'patterns.txt', K.PATTERNS.map(p => `${p.id}|${p.r}|${p.name || p.n || p.t}`).join('\n'));
const all = X.all(); fs.writeFileSync(P + 'diagnoses.txt', all.map(c => `${c.id}|${c.area}|${c.dx}|also: ${(c.accept || []).join('; ')}|how sure: ${c.how || ''}`).join('\n'));
const paper = c => ({ id: c.id, age: c.age, sex: c.sex, says: c.text }); const t = all.filter(c => !X.half(c.id)), l = all.filter(c => X.half(c.id)); fs.writeFileSync(P + 'papers_tune.json', JSON.stringify(t.map(paper), null, 1)); fs.writeFileSync(P + 'papers_locked.json', JSON.stringify(l.map(paper), null, 1)); console.log(all.length, t.length, l.length, B.list.length);
