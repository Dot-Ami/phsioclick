// Packs the knowledge into the files the app loads. node build.cjs <app folder>
// goaldata.js: goals, abilities, exercise tags (loaded at start). moves2.js: the 89 new exercises. data/issues.json: what the thinking needs of all problems.
// data/more_<area>.json: the texts of one area, fetched when a page is opened. data/system.json: how things are connected.
// What the medical writers say about speed and first steps (cond_care/) is laid over the list here, see care.cjs. The list itself stays as it is.
const fs = require('fs'), path = require('path'), N = path.join(__dirname, '..') + '/', OUT = path.resolve(process.argv[2]) + '/', J = f => JSON.parse(fs.readFileSync(N + f)); global.window = globalThis;
const S = x => JSON.stringify(x), put = (f, t) => { fs.mkdirSync(path.dirname(OUT + f), { recursive: true }); fs.writeFileSync(OUT + f, t); console.log(f, (t.length / 1024).toFixed(0) + ' KB'); };
const caps = {}, goals = []; for (const f of fs.readdirSync(N + 'goals').sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))) f.startsWith('caps') ? Object.assign(caps, J('goals/' + f)) : goals.push(...J('goals/' + f));
const moves = {}; for (const f of fs.readdirSync(N + 'exercises').filter(f => /^new_.*\.js$/.test(f)).sort()) { window.NEWMOVES = {}; require(N + 'exercises/' + f); Object.assign(moves, window.NEWMOVES); } require(N + 'exercises/old_tags.js');
const HEAD = '// Made by knowledge/app/build.cjs from the lists in knowledge/. Do not change it here.\n', strip = (o, ...k) => Object.fromEntries(Object.entries(o).filter(([q]) => !k.includes(q)));
put('goaldata.js', HEAD + 'window.GOALDATA = ' + S({ caps, goals, parts: Object.fromEntries(Object.entries(J('muscles_ids.json')).map(([k, v]) => [k, v.p])), tags: { ...window.OLDTAGS, ...Object.fromEntries(Object.entries(moves).map(([id, m]) => [id, strip(m, 'pose', 'info', 'how', 'works', 'easier', 'name')])) } }) + ';\n');
put('moves2.js', HEAD + 'window.MOVES2 = {\n' + Object.entries(moves).map(([id, m]) => `${S(id)}: ${S({ name: m.name, how: m.how, works: m.works, easier: m.easier, ...(m.each ? { side: 'each' } : {}), ...(m.dose.hold ? { hold: 1 } : {}), ...(m.dose.min ? { mins: 1 } : {}) })}`).join(',\n') + '\n};\n'
  + `Object.assign(window.MOVES3D, {\n${Object.entries(moves).map(([id, m]) => `${S(id)}: ${S(m.pose)}`).join(',\n')}\n});\nObject.assign(window.MOVEINFO, {\n${Object.entries(moves).map(([id, m]) => `${S(id)}: ${S(m.info)}`).join(',\n')}\n});\n`);
// The problems. A wrong id or field stops the build here, after the goals and the exercises: they do not need this part.
const CARE = require('./care.cjs'), ways = Object.fromEntries(fs.readFileSync(N + 'ways.txt', 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => l.split('|'))), big = J('arena/big_full.json'), { care, bad } = CARE.read(big.list, ways, big.v);
if (bad.length) { console.error(`STOP: ${bad.length} thing${bad.length > 1 ? 's' : ''} wrong in ${CARE.DIR}. The files in data/ were not written.\n` + bad.map(t => '  ' + t).join('\n')); process.exit(1); }
const lite = [], text = {}, KEEP = ['id', 'n', 'area', 'st', 'kind', 'freq', 'who', 'risk', 'where', 'f', 'urgent', 'today', 'fast', 'watch', 'call', 'med', 'late', 'w'], all = big.list.map(c => ({ ...CARE.lay(c, care[c.id], big.v), fast: CARE.fast(care[c.id]), w: CARE.words(c) || undefined })), near = CARE.near(all);
for (const r of all) { if (near[r.id]) r.near = near[r.id]; lite.push(Object.fromEntries(KEEP.filter(k => r[k] !== undefined).map(k => [k, r[k]]))); (text[r.area] ||= {})[r.id] = strip(r, ...KEEP); }
const vocab = Object.fromEntries(Object.entries(big.v).map(([k, v]) => [k, CARE.VOCAB[k] ? { ...v, t: CARE.VOCAB[k] } : v]));
put('data/issues.json', S({ v: vocab, places: big.places, list: lite, pat: J('arena/patterns.json') })); for (const a in text) put(`data/more_${a}.json`, S(text[a]));
put('data/look.json', S(CARE.looks(J('links/look_for.json'))));
const L = J('arena/links.json');
put('data/system.json', S({ links: L.links, condmap: L.names, groups: J('arena/groups.json'), ways, phys: J('physics/phys.json'), names: { jaw: 'chewing muscles', pelvic_floor: 'pelvic floor muscles' }, weights: fs.existsSync(N + 'arena/weights.json') ? J('arena/weights.json') : null }));
console.log(`care: ${Object.keys(care).length} problems have a record. Of ${all.filter(c => c.urgent >= 2).length} that need a doctor soon, ${all.filter(c => c.urgent >= 2 && !c.ok).length} have none`);
