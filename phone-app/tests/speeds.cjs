// One sign, one speed. What a problem page says under "What to do first" (first) and under "Watch for" (watch) is about the same signs, and the closest matches
// read only "watch". So every sign that "first" sends to a doctor faster than the page itself has to stand in "watch" with that speed: "...: be seen today", "...: call 911".
// twoSpeeds(record, speed of the page) gives back the signs for which that is not so. Used by checkcare.cjs and by the tests of the app.
const MARK = [[4, /: ?(?:call (?:or text )?(?:911|988)\b|go to (?:an )?emergency(?: room| department)? now\b|call your midwife or the hospital now)/i], [3, /: ?(?:be seen today|call your cancer team today)\b/i]];
// How fast a sentence of "first" sends to care, and the words that say so. "Stop running today" and "today or tomorrow" are no such words.
const GO4 = /\b(?:(?:also )?(?:call|text)(?: or text)? (?:911|988)(?: or go to emergency)?(?: now)?(?: too)?|(?:go )?(?:to )?(?:an? |the )?(?:emergency|hospital)(?: room| department)?(?: or urgent care)? now|call your midwife[^.:]* now)\b/i;
const GO3 = /\b(?:(?:has to|must) be seen today|(?:have (?:it|the \w+) )?(?:be )?(?:seen|looked at)(?: (?:that same day|today))|(?:see|call|find)(?: an?| your| that| the)?(?: \w+){1,6}? today|go (?:to (?:an )?(?:emergency|urgent care)(?: room)?(?: or urgent care)? )?today|have an x-ray today|get an x-ray today|today if)\b/i;
const NOTCARE = /\btoday or tomorrow\b|\b(?:stop|rest|no) [^.:]*\btoday\b/i, BASE = /^(?:otherwise|if they are closed|no clinic open|not sure|better\?)/i, COND = /[:?]|\b(?:if|when|with|after|has to be|for)\b/i;
const sentences = l => (l || []).flatMap(t => t.split(/(?<=[.!?])\s+(?=[A-Z])/)).map(t => t.trim()).filter(Boolean);
// words that mean the same thing here, and words that say nothing
const SAME = { breathless: 'breath', breathing: 'breath', breathe: 'breath', pressure: 'pressure', walk: 'walk', walking: 'walk', walks: 'walk', numbness: 'numb', weakness: 'weak', weaker: 'weak', weakens: 'weak', swelling: 'swell', swollen: 'swell', swells: 'swell', swelled: 'swell', swelle: 'swell', painful: 'sore', hurt: 'pain', hurts: 'pain', red: 'red', redder: 'red', redness: 'red', hot: 'hot', hotter: 'hot', heat: 'hot', warm: 'hot', sight: 'sight', seeing: 'sight', vision: 'sight', speech: 'speak', speaking: 'speak', slurred: 'speak', strange: 'speak', peeing: 'pee', pee: 'pee', urine: 'pee', fainting: 'faint', faint: 'faint', faints: 'faint', chills: 'chill', shivering: 'chill', ill: 'ill', droops: 'droop', drooping: 'droop', droopy: 'droop', droopin: 'droop', drooped: 'droop', leaks: 'leak', leaking: 'leak', bluish: 'blue', blurred: 'blur', carry: 'stand', bear: 'stand', stand: 'stand', standing: 'stand', confused: 'confus', confusion: 'confus', passed: 'faint', passing: 'faint', cough: 'cough', coughing: 'cough', coughs: 'cough', bladder: 'pee', bent: 'crooked', crooked: 'crooked', shape: 'crooked', smells: 'smell', open: 'open' };
const SKIP = new Set('a an the and or of in on at to is it its if you your are be been was were that this these those with when for from by as than then there their them has have had do does did not no can cannot could will would so very more most really now new also just only first one any all into over under still even up down out off feel feels feeling got get gets getting go going turn turns turned back side again who which what where while during since before after within days day week weeks hours hour minutes minute ago long time times too much about around right left such like through makes make made keep keeps come take takes taken lot lots bad big sudden suddenly together sign signs trouble something thing things may might looks look looked called every each other both between way anywhere somebody someone nobody has'.split(' '));
const words = t => [...new Set(t.toLowerCase().replace(/\ba lot of\b/g, 'lots').replace(/\b(?:some|a little|a bit of)\b/g, 'little').replace(/[’']/g, '').split(/[^a-z0-9]+/).map(w => SAME[w] ?? w).filter(w => w && !SKIP.has(w)).map(w => SAME[w] ?? w.replace(/(ies)$/, 'y').replace(/(?:ing|ed|es|s)$/, ''))) ].filter(w => w.length > 1 || /\d/.test(w));
// "a hot, swollen joint" is one sign: a lone word with an article belongs to the next one.
const parts = t => t.replace(/\b(an?|one|your) ((?:very )?(?:hot|red|big|cold|sore|pale|swollen|weak|tight|deep|stiff|clumsy)),(?= )/gi, '$1 $2').split(/\s*(?:,|;)\s*(?:or |and )?|\s+or\s+/i).map(x => x.trim()).filter(Boolean);
// The signs that "first" sends faster: [{ v: 3 or 4, t: the sign, line }]
function faster(first, s) {
  const out = []; let last = 0;
  for (const line of sentences(first)) {
    if (BASE.test(line)) { last = 0; continue; } const four = GO4.exec(line), three = !NOTCARE.test(line) && GO3.exec(line), also = /^also\b/i.test(line) && last, v = four ? 4 : three ? 3 : also || 0; last = v; if (!v || v <= s || !COND.test(line) && !also) continue;
    const m = four || three, cut = m ? [line.slice(0, m.index), line.slice(m.index + m[0].length)] : ['', line.replace(/^also\b/i, '')], pre = cut[0].replace(/:[^:]*$/, ''), sign = words(pre).length ? pre : cut[1].replace(/: .*$/, ''); // "signs: be seen today and use crutches", or "be seen today if signs"
    for (const t of parts(sign.replace(/[.:?!]+/g, ' ').replace(/^\W*(?:(?:and|also|too|if|when|with|for|after|it)\b\W*)+/i, '').trim())) if (!/^(?:keep|do not|(?:and )?stop) |^(?:(?:it|that|this) )?(?:can|may|might) be\b|^(?:and )?use crutches|^even if it has passed/i.test(t) && words(t).length) out.push({ v, t, line });
  }
  return out;
}
const marked = t => { for (const [v, re] of MARK) if (re.test(t)) return v; return 0; };
const like = (a, b) => { const x = words(a), y = new Set(words(b)); return x.length ? x.filter(w => y.has(w)).length / x.length : 0; };
function twoSpeeds(r, s) {
  if (s >= 4) return []; const w = (r.watch || []).flatMap((t, i) => { const l = parts(t.replace(/: [^:]*$/, m => marked(t) ? '' : m)); return l.map(x => ({ x, v: Math.max(s, marked(t)), t, i, one: l.length === 1 })); }), out = [], flat = t => words(t).join(' ') + /\b(?:slowly|comes and goes|during)\b/.test(t);
  for (const f of faster(r.first, s)) {
    const l = w.map(z => ({ ...z, d: like(f.t, z.x), e: like(z.x, f.t) })).sort((a, b) => b.d - a.d || b.e - a.e), has = l.some(z => z.v >= f.v && z.d >= .99), slow = l.find(z => z.v < f.v && z.d >= .99 && z.e >= .74 && (z.one || !has));
    if (slow) out.push({ ...f, k: 'slower', w: slow.t }); else if (!l.some(z => z.v >= f.v && z.d >= .5)) out.push({ ...f, k: 'missing', w: l[0]?.d >= .5 ? l[0].t : '' });
  }
  for (const z of w) { const y = z.one && w.find(y => y.one && y.i !== z.i && y.v > z.v && flat(y.x) === flat(z.x)); if (y) out.push({ v: y.v, t: z.x, line: y.t, k: 'slower', w: z.t }); } // the same sign on two lines of "watch"
  return out;
}
module.exports = { twoSpeeds, faster, marked, words };
