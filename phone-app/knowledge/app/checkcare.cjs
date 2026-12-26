// Looks through what the problem pages say about speed and first steps, before the app gets it.   node checkcare.cjs <folder of the app> [all]
// Reads the list and cond_care/ as build.cjs does, and asks the app itself (system.js) what a page shows before care. all: also prints the hints. Exit code 1 when something must change.
// One sign, one speed. What a problem page says under "What to do first" (first) and under "Watch for" (watch) is about the same signs, and the closest matches
// read only "watch". So every sign that "first" sends to a doctor faster than the page itself has to stand in "watch" with that speed: "...: be seen today", "...: call 911".
// twoSpeeds(record, speed of the page) gives back the signs for which that is not so. The test urgent9.cjs has a copy (speeds.cjs in the test folder).
const twoSpeeds = (() => {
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
return twoSpeeds;
})();
const path = require('path'), CARE = require('./care.cjs'), { J, N } = CARE, fs = require('fs'), args = process.argv.slice(2), SITE = path.resolve(args.find(a => a !== 'all') || process.env.SITE || N + '../fx/w3'), { speed, when } = require(SITE + '/system.js');
if (!when) { console.error(`STOP: ${SITE}/system.js does not know the four speeds yet.`); process.exit(1); }
const big = J('arena/big_full.json'), ways = Object.fromEntries(fs.readFileSync(N + 'ways.txt', 'utf8').split('\n').filter(l => l && l[0] !== '#').map(l => l.split('|'))), { care, bad } = CARE.read(big.list, ways, big.v), all = big.list.map(c => CARE.lay(c, care[c.id], big.v)), by = Object.fromEntries(all.map(c => [c.id, c]));
const err = bad.slice(), hint = [], NAME = { 4: 'now', 3: 'today', 2: 'within days', 1: 'coming weeks', 0: 'no hurry' }, say = (c, t) => err.push(`${c.area}.json > ${c.id} (${NAME[speed(c)]}): ${t}`), note = (c, t) => hint.push(`${c.area}.json > ${c.id} (${NAME[speed(c)]}): ${t}`);
// Words that calm. Never before care.
const CALM = /wait and see|movement is safe|moving is safe|safe to (move|train|exercise)|settles? by itself|goes away by itself|no need to (worry|see|hurry)|nothing to worry|harmless|not dangerous|keep (moving|training|walking|going)|walk it off|give it time/i, NOTCALM = /\b(not|never|no|do not|don't) (\w+ ){0,4}(wait and see|harmless|keep|walk it off|safe to)/i;
// How fast a sentence says care is needed. Only words that are about care: "swelled up within hours" is a sign, not a speed.
const CAREW = '(see|seen|saw|needs?|need|treat\\w*|care|doctor|hospital|surgery|operat\\w*|help|look(ed)? at|check(ed)?|x-?ray|fixed|saved|have it|go to (an )?(emergency|hospital|urgent|the emergency)\\w*)';
const fast = t => { const s = t.toLowerCase().replace(/within a day or two|today or tomorrow/g, 'within days'), near = w => RegExp(`\\b${CAREW}\\b[^.;:,]*\\b${w}|\\b${w}[^.;:,]*\\b${CAREW}\\b`).test(s); return !/911/.test(s) && near('(today|tonight|same day)\\b') ? 3 : /call 911|\bemergency (care|room|department)?\s*(now|at once|right away)|go to (an )?emergency\b|every minute|minutes? counts?|hours count/.test(s) || near('(right away|at once|immediately|within (minutes|hours|a few hours)|now)\\b') ? 4 : near('(the |that )?same day\\b') || near('(today|tonight|within a day|within 24 hours)\\b') ? 3 : near('(within|in) (a few |some |one or two |the next )?days\\b') || near('this week\\b') ? 2 : near('(coming|next) weeks\\b') ? 1 : null; };
const IF = /^(if|when|unless|once|after|also if|with|for|fever|pain at rest|otherwise|a (sore|first)|the (very )?first|look at)\b|\bcall 911 for\b|\ba first attack|\bif\b|:|\?|\bor when\b/i, parts = t => t.split(/(?<=[.!])\s+/).filter(Boolean); // a sentence with a condition names another speed on purpose
for (const c of all) {
  const s = speed(c), w = c.watch || [], f = c.first || [];
  if (s >= 2) {
    if (!w.length) say(c, 'has no watch'); if (!f.length) say(c, 'has no first');
    // what the page shows before care: the box, the first steps, what it is, what helps now, the home checks
    const now = (c.helps || []).filter(x => x[1] >= .1 && x[2] !== 'against' && when(c, c, x[0]) === 'now').map(x => ways[x[0]]), home = s >= 3 && !c.ok ? [] : (c.tests || []).filter(t => ['self', 'partner'].includes(t.x)).map(t => t.t);
    for (const [k, l] of [['watch', w], ['first', f], ['why', parts(c.why || '')], ['what helps', now], ['home checks', home]]) for (const t of l) if (CALM.test(t) && !NOTCALM.test(t)) ((k === 'why' || s === 2 && k === 'first') && !/wait and see|(movement|moving) is safe|by itself|no need to|nothing to worry|give it time/i.test(t) ? note : say)(c, `${k} calms before care: "${t}"`);
    if (s >= 3 && now.length) say(c, `shows ways before care: ${now.join(', ')}`);
    if (home.length) note(c, `keeps ${home.length} home check${home.length > 1 ? 's' : ''}: ${home.map(t => `"${t}"`).join(' ')}`);
  }
  // the text and the level
  if (s < 2 && !c.ok) continue; const base = parts(c.why || '').filter(t => !IF.test(t) && !/\b(the )?first time/i.test(t)).map(t => [fast(t), t]).filter(x => x[0]), top = Math.max(0, ...base.map(x => x[0])), low = Math.min(9, ...base.map(x => x[0]));
  if (top > s) say(c, `what it is speaks of a faster speed (${NAME[top]}): "${base.find(x => x[0] === top)[1]}"`); if (low < s && top < s) (low === 3 && s === 4 ? say : note)(c, `what it is speaks of a slower speed (${NAME[low]}): "${base.find(x => x[0] === low)[1]}"`);
  const steps = f.flatMap(parts), plain = steps.filter(t => !IF.test(t)).map(t => [fast(t), t]).filter(x => x[0]), any = Math.max(0, ...steps.map(t => fast(t) || 0)); if (!f.length) continue;
  if (plain.some(x => x[0] > s)) say(c, `first speaks of a faster speed: "${plain.find(x => x[0] > s)[1]}"`); if (s >= 2 && plain.length && plain.every(x => x[0] < s) && any < s) say(c, `first speaks of a slower speed: "${plain[0][1]}"`); if (s >= 2 && any < s) say(c, `first never says how fast (${NAME[s]}): "${f.join(' ')}"`);
}
// One sign, one speed: a sign that "first" sends to a doctor today or now stands in "watch" with the same words. The closest matches read only "watch". The faster speed wins.
const MARKS = { 4: ': call 911" (or "go to emergency now", "call or text 988 now")', 3: ': be seen today"' };
for (const c of all) for (const z of twoSpeeds(c, speed(c))) say(c, `one sign, two speeds: "${z.t}" is ${NAME[z.v]} in "${z.line}", but watch ${z.w ? `says "${z.w}"` : 'does not name it'}. Give it "${MARKS[z.v]} in watch.`);
// The fastest sign is among the first four of "watch", where people still read. A 911 line at the end of the list is easily missed.
const FASTEST = t => /: call 911$/.test(t) ? 2 : /: go to emergency now$/.test(t) ? 1 : 0;
for (const c of all) { const w = c.watch || [], m = speed(c) < 4 ? Math.max(0, ...w.map(FASTEST)) : 0; if (m && !w.slice(0, 4).some(t => FASTEST(t) === m)) say(c, `the fastest sign stands too low in watch, move it up to the first four: "${w.find(t => FASTEST(t) === m)}"`); }
// The same trouble in two places must have the same speed.
for (const l of [['kn_burs_sept', 'el_bursa_infect'], ['gb_bone_infect', 'sn_osteomyelitis'], ['sn_dvt', 'th_dvt'], ['el_septic', 'kn_septic', 'hp_septic', 'sh_septic', 'an_septic', 'gb_septic_joint'], ['hp_testis', 'hp_testis_twist'], ['kn_gout', 'an_gout', 'el_gout', 'wr_cppd', 'kn_cppd'], ['kn_baker_burst', 'sn_baker_burst'], ['sn_acs', 'th_acs', 'el_compartment']]) { const g = l.filter(i => by[i]), v = new Set(g.map(i => speed(by[i]))); if (v.size > 1) err.push(`the same trouble, not the same speed: ${g.map(i => `${i} ${NAME[speed(by[i])]}`).join(', ')}`); }
const n = [4, 3, 2].map(v => `${all.filter(c => speed(c) === v).length} ${NAME[v]}`).join(', '); if (args.includes('all')) console.log('HINTS, to read once\n' + hint.map(t => '  ' + t).join('\n') + '\n');
if (err.length) console.log(`TO CHANGE\n${err.map(t => '  ' + t).join('\n')}\n`); console.log(`${n}. ${err.length} to change, ${hint.length} hints${args.includes('all') ? '' : ' (add "all" to see them)'}.`); process.exit(err.length ? 1 : 0);
