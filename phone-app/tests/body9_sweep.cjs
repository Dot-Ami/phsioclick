// How many of the facts change something for the person: a question, a hold, or fewer exercises. No browser.
const { load, note, rec, SITE } = require('./body9_lib.cjs'), w = load(), { WHY, MEM } = w, ids = Object.keys({ ...w.PROOF.MV, ...w.PROOF.ALSO });
const effect = (text, kind) => { const r = rec([note(text, kind)]), y = MEM.needsYes(r), f = WHY.others(null, r, { goal: 'g_vertical_jump', id: 'x', st: 'on', step: 0 }), n = ids.filter(i => !f(i)).length; return { yes: y?.k || '', n, tip: w.HEALTH?.lines(r) || [] }; };
const base = effect('I like the colour blue', 'preference').n;
module.exports = { effect, base, w };
if (require.main === module) { const l = require('./body9_facts.cjs'), out = l.map(([t, k]) => [t, k, effect(t, k)]), miss = out.filter(([, , e]) => !e.yes && e.n >= base && !e.tip.length), fine = l.fine.map(x => [].concat(x)).map(([t, k]) => [t, k || 'other', effect(t, k || 'other')]), nag = fine.filter(([, , e]) => e.yes || e.n < base);
  console.log(SITE); console.log(`facts that matter: ${out.length}, change nothing: ${miss.length}`); for (const [t, k] of miss) console.log('  MISSED', k, '|', t); console.log(`harmless notes: ${fine.length}, disturbed: ${nag.length}`); for (const [t, k, e] of nag) console.log('  NAG', k, '|', t, '|', e.yes, e.n);
  if (process.env.ALL) for (const [t, k, e] of [...out, ...fine]) console.log(`${e.yes || '-'} ${e.n}/${base} | ${k} | ${t} | ${e.tip.join(' ')}`); console.log(miss.length || nag.length ? 'bad ' + (miss.length + nag.length) : 'all good'); }
