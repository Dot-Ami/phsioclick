// Dot Body: the big lists. The goals and the exercises come with the app. The problems (over 900) and the whole-body system are bigger: they are fetched once, when something needs them.
(root => {
const K = root.KNOW, got = {}, D = root.GOALDATA; Object.assign(K.MOVES, root.MOVES2);
const file = f => got[f] ||= fetch(`data/${f}.json`).then(r => { if (!r.ok) throw Error(`${f}: ${r.status}`); return r.json(); }).catch(e => { delete got[f]; throw e; }); // a failed one is tried again the next time
const once = (k, f) => got['=' + k] ||= f().catch(e => { delete got['=' + k]; throw e; });
const AREAS = { head: 'Head and jaw', neck: 'Neck', shoulder: 'Shoulder', elbow: 'Elbow', wrist: 'Wrist and hand', upperback: 'Upper back and ribs', lowback: 'Lower back', belly: 'Belly', hip: 'Hip and groin', thigh: 'Thigh', knee: 'Knee', shin: 'Shin and calf', ankle: 'Ankle and Achilles', foot: 'Foot', whole: 'Whole body' };
const KB = root.KB = { AREAS, tags: D.tags, goals: root.GOALPLAN.make({ caps: D.caps, goals: D.goals, moves: D.tags }), engine: null, sys: null, plus: new Set(Object.keys(root.MOVES2)),
  // The list of all problems with the engine that weighs them. KB.engine is there once this has run.
  issues: () => once('issues', async () => { const [d, s] = await Promise.all([file('issues'), file('system')]); KB.engine = root.ENGINE.make(d, s.weights || undefined); KB.engine.pat = d.pat || {}; return KB.engine; }),
  // Everything written about one problem: { why, time, helps, avoid, knock, alike, tests, src } on top of what the list holds.
  async more(id) { const e = await KB.issues(), c = e.by[id]; return c ? { ...c, ...(await file('more_' + c.area))[id] } : null; },
  // The whole body as one system. It needs the texts of all areas, because what a problem does to the rest is written there.
  system: () => once('system', async () => { const [e, s, ...t] = await Promise.all([KB.issues(), file('system'), ...Object.keys(AREAS).map(a => file('more_' + a))]), all = Object.assign({}, ...t); KB.ways = s.ways; KB.groups = s.groups;
    return KB.sys = root.SYSTEM.make({ list: e.list.map(c => ({ ...c, ...all[c.id] })), vocab: e.vocab, groups: s.groups, names: { ...root.WEBDATA.G, ...s.names }, caps: D.caps, goals: D.goals, ways: s.ways, phys: s.phys, links: s.links, condmap: s.condmap, nerves: root.WEBDATA.N }); }),
};
})(window);
