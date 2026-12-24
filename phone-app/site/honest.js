// Dot Body: plain code that checks the AI's work. No AI in here.
//  1. fact(): may this line go in the record? Only if the person said it, about themselves, and it means what the AI says it means.
//     Code may make a fact weaker. It never makes one stronger.
//  2. reply(): is every sentence fit to show? Sentences that are too sure, or that say something the record does not hold, are cut.
{
const plain = s => String(s ?? '').normalize('NFKC').toLowerCase().replace(/[‘’`´]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim();
const KIN = 'dad|father|mum|mom|mother|wife|husband|partner|girlfriend|boyfriend|spouse|son|daughter|kid|child|brother|sister|friend|mate|buddy|coworker|colleague|neighbou?r|uncle|aunt|cousin|grand(?:ma|pa|mother|father)|nan|boss|old man|lad|missus';
const PEOPLE = new RegExp(`\\b(${KIN}|he|she|they|his|hers?|their)\\b`), KINB = new RegExp(`\\b(my|the|our) (${KIN})('s|s')?\\b`);
const HANDS = new RegExp(`\\b(${KIN}|physio\\w*|doctor|doc|therapist|he|she|they)('s)? (just |then )?(press|push|felt|feel|held|hold|rub|touch|poke|found|notic|help|massag|work|look|watch|film|said|says|told|thinks|reckons|gave|cleared)`);
const PAST = /\b(used to|last (month|year|summer|winter|spring|autumn|fall)|in (19|20)\d\d|(a few|a couple of|some|\d+|two|three|four|five|six|seven|eight|nine|ten|many|several) (years?|months?) (ago|back)|years ago|as a (kid|child|teenager)|back then|previously|when i was)\b/;
const MAYBE = /\b(i think|i guess|i reckon|i suspect|maybe|might|perhaps|probably|possibly|not sure|could be|i wonder)\b/;
const NOT = /\b(no|not|never|none|without|cannot|nothing|stopped|quit|dont|doesnt|didnt|cant|isnt|havent|hasnt|wont)\b|n't\b/;
const FACING = /\b(facing (him|her|them|me)|from the front|in the mirror|looking at (him|her|them))\b/;
// Someone types for the person: "this is his wife typing". Then he, him and his are the person this record is about.
const PROXY = new RegExp(`\\b(this is|it's|i'm|i am)\\b[^.!?]{0,12}\\b(his|her|their) (${KIN})\\b|\\b(typing|writing|asking) (this )?for (him|her|them|my)\\b`);
const NAMES = /\b(rotator cuff|sciatica|(slipped|bulging|herniated) dis[ck]s?|herniat\w*|bursitis|tend[io]n[io]tis|tendinopathy|arthritis|impingement|frozen shoulder|plantar fasci\w*|(tennis|golfer'?s) elbow|(trapped|pinched) nerve|carpal tunnel|torn \w+|\w+ tear|sprain\w*|fracture\w*|fibromyalgia|stenosis)\b/;
const PRO = /\b(doctor|doc|dr|gp|physio\w*|surgeon|specialist|hospital|scan|mri|x-?ray|ultrasound|diagnosed|consultant|rheumatolog\w*|nurse|clinic)\b/;
const FIX = /\b(i meant|i said|not the|scrap|actually|sorry|wrong|correction|typo|mistake)\b/;
const NUM = 'zero one two three four five six seven eight nine ten'.split(' ');
const UNIT = String.raw`\s*(k\b|km|kg|kilos?|lbs?|pounds?|reps?|sets?|x\b|%|percent|steps?|miles?|metres?|meters?|secs?|seconds?|mins?|minutes?|hours?|hrs?|days?|weeks?|months?|years?|am\b|pm\b|times|degrees|o'?clock)`;

// The part of a message around the quote, so "back is killing her" is still read with "my wife's" in front of it.
function around(say, quote) {
  const s = plain(say), q = plain(quote), at = s.indexOf(q); if (at < 0) return '';
  const cuts = [0]; for (const m of s.matchAll(/[.!?;:]\s+|,\s+|\s+(?=(but|so|because|though)\b)|\s+(?=and (my|i|the|then)\b)/g)) cuts.push(m.index + m[0].length); cuts.push(s.length);
  return s.slice(Math.max(...cuts.filter(c => c <= at)), Math.min(...cuts.filter(c => c >= at + q.length)));
}
const whole = (s, q) => { const i = s.indexOf(q); return i >= 0 && !/[a-z0-9]/.test(s[i - 1] || ' ') && !/[a-z0-9]/.test(s[i + q.length] || ' '); };
// Which of their last messages holds these words? Exact words first. A quote with one wrong letter does not count.
const find = (said, quote) => { const q = plain(quote).replace(/^["'.… ]+|["'.… ]+$/g, ''); return q.length < 2 ? null : said.find(s => whole(plain(s), q)) || null; };
const bag = s => new Set(plain(s).replace(/[^a-z0-9' ]/g, ' ').split(' ').filter(w => w.length > 2 && !/^(the|and|for|with|has|have|had|was|were|are|not|his|her|user|they|their|you|your|said|says)$/.test(w)).map(w => w.slice(0, 5)));
const covers = (said, text) => { const B = bag(text); if (!B.size) return 0; const A = new Set(said.flatMap(s => [...bag(s)])); let n = 0; for (const w of B) if (A.has(w)) n++; return n / B.size; };

// A number is a pain score only if it is 0 to 10, has no unit, and is said like a score.
function painSaid(text, n, asked) {
  const t = plain(text), w = `(?:${n}|${NUM[n]})`; if (!(n >= 0 && n <= 10) || !new RegExp(`\\b${w}\\b(?!\\.?\\d| to (10|ten))`).test(t)) return false;
  const bare = t.replace(new RegExp(`\\b\\d+(\\.\\d+)?${UNIT}`, 'g'), ' ').replace(new RegExp(`\\b(${NUM.join('|')})${UNIT}`, 'g'), ' ').replace(/\b(sets? of|reps? of|for|x|age|aged|level|grade|size|l|c|t)[ -]?\d+\b/g, ' '), one = new RegExp(`\\b${w}\\b`);
  if (!one.test(bare)) return false; const lone = (bare.match(/\b\d+\b/g) || []).length <= 1;
  return !!asked || new RegExp(`\\b${w}\\s*(/|out of|of)\\s*(10|ten)\\b`).test(t) || new RegExp(`\\b(an?|about|around|like|maybe|at|to|from|was|is|now|still|today|only|probably|a solid|just) (an? )?${w}\\b`).test(bare) || lone && /\b(pain\w*|hurts?|hurting|aches?|aching|sore\w*|bad|worse|better|scale)\b/.test(bare) || new RegExp(`^${w}\\b`).test(bare.trim());
}

// f: { kind, text, quote, who, when, sure }. said: their last messages, newest first.
// Gives { do: 'save' | 'hold' | 'drop', f, why }. A held line is shown with one button, and is saved only if they tap it.
function fact(f0, said) {
  const f = { ...f0 }, src = f.quote ? find(said, f.quote) : null, out = (d, why) => ({ do: d, f, why });
  if (f.quote && !src || !f.quote && covers(said, f.text) < .6) { if (covers(said, f.text) < .6) return out('drop', 'I could not find that in what you wrote'); }
  const s = src || said.find(x => covers([x], f.text) >= .6) || said.join(' '), part = src ? around(src, f.quote) : plain(s); if (src) f.words = String(f.quote).trim().slice(0, 200);
  if (!PROXY.test(plain(s)) && (f.who === 'other' || (PEOPLE.test(part) && !HANDS.test(part) && !/\b(i|i'm|i've|mine)\b/.test(part)) || KINB.test(part) && !HANDS.test(part) && !new RegExp(`\\b(with|like|and|for|from|to|by) (my|the|our) (${KIN})\\b`).test(part))) return out('hold', 'That sounds like it is about someone else');
  if (NOT.test(part) && !NOT.test(plain(f.text)) && !/\b(free|allerg|avoid|hate|dislike|bad|poor|trouble|hard|unable|retired|rest)\w*/.test(plain(f.text))) return out('hold', 'You said no or not, so I may have it backwards');
  if (FACING.test(plain(s))) f.text = f.text.replace(/\b(left|right) /i, '');
  const L = /\bleft\b/, R = /\bright\b(?! (now|away|after|before|here|there|then))/, ql = L.test(plain(said.join(' '))), qr = R.test(plain(said.join(' '))), t = plain(f.text); if (L.test(t) && !ql && qr || R.test(t) && !qr && ql) return out('drop', 'your words say the other side');
  if ((NAMES.test(t) || f.kind === 'condition') && ['condition', 'injury', 'other', 'history'].includes(f.kind) && !PRO.test(plain(s)) && MAYBE.test(plain(s))) { f.kind = 'belief'; f.weak = 'your idea, not a finding'; }
  const near = src && part.split(/\s+(?:and|but)\s+/).find(x => x.includes(plain(f.quote))) || part;
  if (f.sure === 'heard' || f.sure === 'guess' && MAYBE.test(plain(s)) || MAYBE.test(near)) f.sure = f.sure === 'heard' ? 'heard' : 'guess'; else delete f.sure;
  if (f.when === 'past' || PAST.test(part)) f.when = ['injury', 'condition', 'history'].includes(f.kind) ? undefined : 'past'; else delete f.when;
  if (f.replaces) f.how = FIX.test(plain(s)) ? 'wrong' : 'changed';
  return out('save');
}

// ---------- the reply ----------
const SURE = /\b(definitely|certainly|for sure|guarantee\w*|100 ?%|no doubt|without a doubt|it must be|clearly (is|a|your)|i('m| am) (sure|certain|confident))\b/i;
const SAFE = /\b((perfectly|totally|completely|absolutely|quite) (safe|fine|harmless)|(is|it's|are|you're|you are) (safe|harmless|fine|in the clear|cleared|good to go)\b(?! (if|when|as long))|nothing (serious|to worry about|to fret|dangerous)|no need to (see|worry|panic)|don'?t (need to|have to) (see|worry)|not (serious|dangerous|cancer)|zero to (fret|worry))\b/i;
const HAVE = /\b(you (do |probably |likely |clearly )?have|you('ve| have) got|you('re| are) suffering from|this is (a|an|your)|that('s| is) (a|an|your)|it('s| is) (a|an|your|probably|likely))\b/i;
const CLAIMS = [[/\b(posture|slouch\w*|text neck|forward head)\b/, /\b(caus\w*|because|due to|comes? from|reason|leads? to|blame|why)\b/], [/\b(pelvis|pelvic|hips?)\b[^.]{0,30}\b(tilt\w*|rotat\w*|out of (place|line|alignment)|misalign\w*|uneven)\b/, /./], [/\b(glutes?|muscles?|core)\b[^.]{0,20}\b(switched off|not firing|asleep|inactive|turned off|dormant|amnesia)\b/, /./], [/\bfascia\w*\b/, /\b(caus\w*|pull\w*|line|chain|connect\w*|because|stuck|adhesion\w*)\b/], [/\b(leg length|shorter leg|flat feet)\b/, /\b(caus\w*|because|due to|reason|why)\b/], [/\b(weather|barometric)\b/, /\b(caus\w*|because|due to|makes?)\b/], [/\b(break\w* up|release\w*|dissolv\w*)\b[^.]{0,20}\b(knots?|scar tissue|adhesions?|toxins?)\b/, /./], [/\btoxins?\b/, /./], [/\bmuscle imbalance\b/, /\b(caus\w*|because|due to|reason|why)\b/]];
const HEDGE = /\b(no (good )?(proof|evidence|study|studies)|not (a |the )?(proven|cause|because)|doesn'?t|don'?t|isn'?t|aren'?t|rarely|myth|studies (do not|don'?t)|people (say|think)|you (said|wondered|think|thought)|wondered)\b/i;
const split = t => t.match(/(?:[^.!?\n]|\.(?=\d))+[.!?]*["”']?\s*/g) || [];
const TOLD = /\byou (now |just |also |already )?(say|said|told me|tell me|mentioned|wrote)\b/i;
// ctx: { said: their messages, record: text of everything stored, scores: numbers in the record, sides: { knee: 'left' }, named: true when the rulebook has worked a problem out, causes: RegExp, urgent: true when the reply is about a danger sign }
function reply(text, ctx) {
  const cut = [], keep = []; let asked = 0; const known = plain((ctx.said || []).join(' ') + ' ' + (ctx.record || ''));
  for (const block of String(text || '').split(/(\n{2,})/)) { if (/^\n+$/.test(block)) { keep.push(block); continue; } const parts = split(block); if (!parts.length) { keep.push(block); continue; } const ok = [];
    for (const p of parts) { const t = p.trim(), l = plain(t); let bad = ''; if (!t) continue; const q = /\?["”']?$/.test(t);
      if (!ctx.urgent) {
        if (SURE.test(t) && !/\b(can'?t|cannot|not|nobody|no one|never)\b/i.test(t) && !q) bad = 'too sure';
        else if (SAFE.test(t) && !TOLD.test(t) && !/\b(can'?t|cannot|not sure|nobody|no one|never|whether|if)\b/i.test(t) && !q) bad = 'says it is safe';
        else if (ctx.causes?.test(l) && !q && !HEDGE.test(t) && !TOLD.test(t) && (HAVE.test(t) && !/\b(fits?|like|looks|pattern|possible|may|might|could|guess|points?)\b/i.test(t) || !ctx.named && !ctx.said?.some(s => ctx.causes.test(plain(s))))) bad = ctx.named ? 'says you have it' : 'names a cause too early';
        else if (CLAIMS.some(([a, b]) => a.test(l) && b.test(l)) && !HEDGE.test(t) && !q) bad = 'a popular claim that studies do not back';
      }
      if (!bad) for (const m of l.matchAll(/\b(\d+) (?:out of|\/) ?(?:10|ten)\b/g)) if (!new RegExp(`\\b(${m[1]}|${NUM[+m[1]] || 'x'})\\b`).test(known) && !/\b(over|past|under|below|above|more than|up to|stay|keep|goes?|if|when)\b/.test(l)) bad = 'a number that is not in your record';
      if (!bad) for (const m of l.matchAll(/\byour (left|right) (shoulder|knee|hip|heel|ankle|elbow|arm|leg|foot|thigh|calf|shin|wrist|hand)\b/g)) { const other = m[1] === 'left' ? 'right' : 'left'; if (!known.includes(m[1]) && known.includes(other)) bad = 'the wrong side'; }
      if (!bad && q && ++asked > 1 && !ctx.urgent) bad = 'a second question';
      bad ? cut.push({ t, why: bad }) : ok.push(p); }
    keep.push(ok.join('')); }
  return { text: keep.join('').replace(/\n{3,}/g, '\n\n').trim(), cut };
}

// After saving: a sentence may not say that something was saved, moved or closed when it was not.
// not: { side: true, gone: true, held: ['texts that were not saved'] }
const DID = /\b(i('ve| have)?|that's|it's|now) [^.!?]{0,24}\b(noted|saved|put|added|logged|recorded|marked|changed|corrected|taken|took|removed|closed|stored|updated|set|filed|crossed|down as)\b/i;
function claims(text, not) {
  const held = (not.held || []).map(bag).filter(b => b.size); return String(text || '').split(/(\n{2,})/).map(b => /^\n+$/.test(b) ? b : split(b).filter(p => { const t = plain(p); if (!DID.test(t) || /\?["”']?$/.test(t)) return true;
    if (not.side && /\b(left|right)\b/.test(t) || not.gone && /\b(gone|off your|remov\w*|clos\w*|cross\w*|clear\w*|healed|sorted)\b/.test(t)) return false; const S = bag(t); return !held.some(h => [...h].filter(w => S.has(w)).length / h.size > .6); }).join('')).join('').trim();
}
window.HONEST = { claims, PROXY, plain, around, find, covers, painSaid, fact, reply, PEOPLE, HANDS, FACING, KINB, FIX, MAYBE, PAST };
}
