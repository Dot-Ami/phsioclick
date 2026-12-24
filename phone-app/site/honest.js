// Dot Body: plain code that checks the AI's work. No AI in here.
//  1. fact(): may this line go in the record? Only if the person said it, about themselves, and it means what the AI says it means.
//     Code may make a fact weaker, or put right a side the person's own words name. It never makes one stronger.
//  2. reply(): is every sentence fit to show? Sentences that are too sure, or that say something the record does not hold, are cut.
//     A sentence that sends someone to help is never cut.
{
const plain = s => String(s ?? '').normalize('NFKC').toLowerCase().replace(/[‘’`´]/g, "'").replace(/[“”]/g, '"').replace(/[‐‑‒–—]/g, '-').replace(/\s+/g, ' ').trim();
const KIN = String.raw`dad|daddy|father|pop|pops|mum|mom|mam|mama|mummy|mommy|mother|wife|husband|hubby|partner|girlfriend|boyfriend|spouse|fianc\S{1,2}|other half|ex|son|daughter|kids?|child|children|baby|toddler|teen\w*|brother|sister|bro|sis|sibling|twin|step\w+|friends?|mates?|pal|bestie|buddy|co-?worker|colleague|team-?mate|flat-?mate|room-?mate|house-?mate|neighbou?r|uncle|aunt\w*|cousin|niece|nephew|parents?|folks|grand\w+|gran|granny|grampa|gramps|nan|nana|nanny|boss|manager|old man|lad|missus|in-laws?|(?:mother|father|brother|sister|son|daughter)-in-law|client|patient|dog|cat|horse|trainer|coach`;
const PEOPLE = new RegExp(`\\b(${KIN}|he|she|they|his|hers?|their)\\b`), KINB = new RegExp(`\\b(my|the|our) (${KIN})('s|s')?\\b`);
const HANDS = new RegExp(`\\b(${KIN}|physio\\w*|doctor|doc|therapist|he|she|they)('s)? (just |then )?(press|push|felt|feel|held|hold|rub|touch|poke|found|notic|help|massag|work|look|watch|film|said|says|told|thinks|reckons|gave|cleared)`);
const AGO = String.raw`last (?:month|year|summer|winter|spring|autumn|fall)|in (?:19|20)\d\d|(?:a few|a couple of|some|\d+|one|two|three|four|five|six|seven|eight|nine|ten|many|several) (?:years?|months?) (?:ago|back)|years ago|as a (?:kid|child|teenager|teen)|back then|previously|when i was`;
const HANDSON = new RegExp(`\\b(?:${KIN}|physio\\w*|doctor|doc|therapist|he|she|they)(?:'s)? (?:just |then |gently )?(?:press|push|felt|feel|held|hold|rub|touch|poke|massag|film)`);
const PAST = new RegExp(`\\b(used to|${AGO})\\b`);
// It began then and goes on now: "started blood thinners 2 months ago", "on warfarin since last year", "quit smoking 3 years ago".
const BEGAN = /\b(start(?:ed|ing)?|began|begun|switch(?:ed|ing)|chang(?:ed|ing) (?:to|jobs?)|moved|joined|bought|got (?:a|an|my|into|the|two|some|put)|quit|gave up|given up|since|put me on|went (?:on|onto|vegan|vegetarian)|(?:have|has|'ve|'s) been|been (?:on|taking|doing|going|working)|diagnosed|took up|signed up|for the (?:last|past)|these days|now)\b/;
const ENDED = /\b(all gone|gone (?:now|since|away)|it'?s gone|went away|cleared up|finished (?:it|them|with|the course|taking)|came off|come off|taken off|stopped (?:taking|it|them|that|using)|no longer|not any ?more|don'?t (?:have|take|get|do) (?:it|them|that) any ?more|got over (?:it|that)|recovered|healed|used to|off (?:it|them) (?:now|since)|until (?:last|20|then))\b/;
const HADWAS = /(?:\b(?:i|we) (?:was|were|had|used to)\b|^(?:had|was|used to)\b|\b(?:was|were) on\b|\bhad been\b)/;
// Things that stay important however long ago they were.
const LASTING = /\b(heart attack|stroke|clots?|dvt|embol\w*|thrombosis|cancer|tumou?r|leuk\w+|lymphoma|stents?|bypass|pacemaker|surgery|operation|replacement|fus(?:ion|ed)|transplant|aneurysm|osteopor\w*|broke\w*|fractur\w*|disloc\w*)\b/;
const MAYBE = /\b(i think|i guess|i reckon|i suspect|maybe|might|perhaps|probably|possibly|not sure|could be|i wonder)\b/;
const MAYBEN = /\b(?:maybe|probably|perhaps|possibly|i think|i guess) (?=(?:about |around |like |some )?(?:\d|a (?:few|couple|year|month|week)|one|two|three|four|five|six|seven|eight|nine|ten|last|in (?:19|20)))/g;
const NOT = /\b(no|not|never|none|without|cannot|nothing|stopped|quit|dont|doesnt|didnt|cant|isnt|havent|hasnt|wont|hardly|barely|free of|clear of|negative for|ruled? out|rules out|ruling out)\b|n't\b/;
const FACING = /\b(facing (him|her|them|me)|from the front|in the mirror|looking at (him|her|them))\b/;
// Someone types for the person: "this is his wife typing". Then he, him and his are the person this record is about.
const PROXY = new RegExp(`\\b(this is|it's|i'm|i am)\\b[^.!?]{0,12}\\b(his|her|their) (${KIN})\\b|\\b(typing|writing|asking) (this )?for (him|her|them|my)\\b`);
// Names of conditions, and words for something being torn, worn or out of place.
const DXS = String.raw`rotator cuff (?:tear|strain|injury|problem|tendin\w+)|sciatica|(?:slipped|bulging|herniated|prolapsed) dis[ck]s?|dis[ck] (?:hernia\w*|bulge|prolapse|degenerat\w*|problem|tear)|hernia\w*|\w*(?:burs|arthr|tendin|tendon|fasci|synov|neur|capsul|myos|cost?ochondr)[io]?itis|\w*tendin(?:opathy|osis)|(?:osteo|rheumatoid |psoriatic )?arthritis|impingement|frozen shoulder|plantar fasci\w*|(?:tennis|golfer'?s) elbow|(?:runner'?s|jumper'?s|housemaid'?s) knee|(?:trapped|pinched|compressed|irritated) nerve|carpal tunnel|(?:torn|ruptured|strained|sprained|pulled|fractured|dislocated|broken) \w+|(?:\w+ )?(?:tears?|rupture|strain|sprain|fracture|dislocation)\b(?! (?:on|yourself|it))|stress (?:fracture|reaction)|fibromyalgia|(?:spinal )?stenosis|shin splints?|meniscus|labr(?:um|al)|(?:acl|mcl|pcl)\b|it ?b(?:and)? syndrome|iliotibial|patellofemoral|chondromalacia|piriformis|spondyl\w+|radiculopathy|neuropathy|myelopathy|gout|scoliosis|osteopor\w+|osteopenia|(?:\w+ ){0,2}syndrome|blood clot|dvt|thrombosis|cancer|tumou?r|infection`;
const DX = new RegExp(`\\b(?:${DXS})\\b`), DXG = new RegExp(DX.source, 'g');
const PRO = /\b(doctors?|docs?|dr|gp|physio\w*|surgeon|specialist|hospital|scans?|mri|x-?rays?|ultrasound|diagnosed|consultant|rheumatolog\w*|nurse|clinic|blood test|bone density)\b/;
const SELFMADE = new RegExp(`\\b(internet|google\\w*|googl\\w+|web ?md|tik ?tok|youtube|reddit|chat ?gpt|an? (?:article|video|app|site|forum)|online|i read|read that|self.?diagnos\\w*|convinced|pretty sure|fairly sure|quite sure|feels? like|looks like|sounds like|seems like|reckons?|swears(?! by)|i bet|(?:to|wants? to) (?:rule out|check for|test for)|checking (?:me )?for|testing (?:me )?for|suspects?|(?:${KIN}|he|she|they) (?:says?|said|thinks?|told me))\\b`);
const FEAR = /\b(scared|afraid|worried|terrified|frightened|anxious|fear|dread|nervous|panicking)\b/;
const FAMILY = /\b(runs? in (?:my|the|our) family|family history|in my family)\b/;
const ASKS = /^(?:(?:so|and|but|ok|hey|hi|also|oh|well|or)[, ]+)*(?:(?:is|are|was) (?:it|this|that|there|my|the|these|i)\b|(?:do|does|did|am|should|could|can|would|will|have) (?:i|it|this|that|you|we|my|the)\b|what\b|why\b|how\b|which\b|who\b|whether\b|suppose\b)/, WHATIF = /\b(?:what if|if) (?:i|it|this|my \w+) (?:had|have|has|were|was|get|got|is|did|take|took)\b/;
const FIX = /\b(i meant|i said|not the|scrap|actually|sorry|wrong|correction|typo|mistake)\b/;
const NUM = 'zero one two three four five six seven eight nine ten'.split(' ');
const UNIT = String.raw`\s*-?\s*(k\b|km|kg|kilos?|lbs?|pounds?|stone\b|st\b|reps?|sets?|x\b|%|percent|steps?|miles?|metres?|meters?|m\b|cm\b|secs?|seconds?|mins?|minutes?|hours?|hrs?|h\b|days?|nights?|weeks?|months?|years?|am\b|pm\b|a\.m|p\.m|times|degrees|o'?clock|st\b|nd\b|rd\b|th\b)`;
const PART = 'neck|shoulder|collarbone|elbow|wrist|hand|thumb|finger|arm|forearm|biceps?|triceps?|chest|rib|back|hip|groin|glute|buttock|thigh|quad|hamstring|knee|kneecap|shin|calf|achilles|ankle|heel|foot|toe|leg';
const STUFF = `${PART}|joints?|nerves?|dis[ck]s?|cartilage|meniscus|tendons?|ligaments?|labrum|(?:rotator )?cuff|muscles?|bones?|spine|pelvis|calves|feet|knees|hips|shoulders`;

const sentenceAt = (s, at, len) => { let a = 0; const cuts = [0]; for (const m of s.matchAll(/[.!?]+(?:\s+|$)|\n+/g)) cuts.push(m.index + m[0].length); cuts.push(s.length); a = Math.max(...cuts.filter(c => c <= at)); return [a, Math.min(...cuts.filter(c => c >= at + len))]; };
const CUT = /[;:]\s+|,\s+|\s+(?=(?:but|so|because|though|although|since|after|when|while|until|before|which)\b)|\s+(?=and (?:my|i|the|then|never|it|he|she|they|we|finished|stopped)\b)/g;
const pieces = s => { const out = []; let i = 0; for (const m of s.matchAll(CUT)) { const e = m.index + m[0].length; if (e > i) out.push([i, e]); i = e; } if (i < s.length) out.push([i, s.length]); return out; };
// The part of a message around the quote, so "back is killing her" is still read with "my wife's" in front of it.
function around(say, quote) {
  const s = plain(say), q = plain(quote), at = s.indexOf(q); if (at < 0) return '';
  const cuts = [0]; for (const m of s.matchAll(/[.!?;:]\s+|,\s+|\s+(?=(but|so|because|though)\b)|\s+(?=and (my|i|the|then)\b)/g)) cuts.push(m.index + m[0].length); cuts.push(s.length);
  return s.slice(Math.max(...cuts.filter(c => c <= at)), Math.min(...cuts.filter(c => c >= at + q.length)));
}
const whole = (s, q) => { const i = s.indexOf(q); return i >= 0 && !/[\p{L}\p{N}]/u.test(s[i - 1] || ' ') && !/[\p{L}\p{N}]/u.test(s[i + q.length] || ' '); };
const trimq = q => plain(q).replace(/^["'.… ]+|["'.… ]+$/g, '');
const bag = s => new Set(plain(s).replace(/[^\p{L}\p{N}' ]/gu, ' ').split(' ').filter(w => (w.length > 2 || /[^\x00-\x7f]/.test(w)) && !/^(the|and|for|with|has|have|had|was|were|are|not|his|her|user|they|their|you|your|said|says)$/.test(w)).map(w => w.slice(0, 5)));
const covers = (said, text) => { const B = bag(text); if (!B.size) return 0; const A = new Set(said.flatMap(s => [...bag(s)])); let n = 0; for (const w of B) if (A.has(w)) n++; return n / B.size; };
// Which of their last messages holds these words? Exact words first. A quote with one wrong letter does not count.
const find = (said, quote) => { const q = trimq(quote); return q.length < 2 ? null : said.find(s => whole(plain(s), q)) || null; };
// The AI sometimes tidies a quote. If one stretch of one message holds nearly all its words, that stretch is the quote.
function loose(said, quote, text) {
  let best = null; for (const m of said) { const s = plain(m); for (const [a, b] of pieces(s)) { const x = s.slice(a, b).trim(), n = Math.min(covers([x], quote), 1), k = covers([x], text); if (n >= .8 && k >= .6 && (!best || n + k > best.n)) best = { m, q: x, n: n + k }; } } return best;
}

// Who is the subject of these words? The last one named before them.
const VERB = String.raw`(?:(?:also|both|just|still|always|never|once|already|now|all) )?(?:has|had|have|is|was|are|were|takes?|took|gets?|got|broke|tore|sprained|pulled|hurts?|works?|does|did|suffers?|swears?|needs?|lives?|plays?|runs?|ran|smokes?|sleeps?|lifts?|eats?|drinks?|trains?|climbs?|uses?|wears?|went|goes|says?|said|thinks?|put|makes?|made|gave|keeps?|dislocated|twisted|fell|started|quit|stopped|diagnosed|wants?)\b`;
const ME = String.raw`(?:i|i'm|i've|i'd|i'll|me|we|we've|we're|myself)`;
// Someone they only name by what they are: a guy at the gym, my yoga teacher.
const STRANGER = String.raw`guy|bloke|lad|chap|dude|man|woman|lady|girl|boy|kid|person|someone|somebody|teacher|tutor|instructor|trainer|runner|lifter|player|member|classmate|student|lodger|tenant|landlord|nurse|carer|mechanic|driver|baker|barber|plumber`, OTHERS = new RegExp(`\\b(?:${KIN}|${STRANGER})\\b`);
function whose(sent, at, end, raw) {
  let who = null, pos = -1, others = null; const upto = sent.slice(0, end);
  for (const m of upto.matchAll(new RegExp(`(?<![\\w'])${ME}(?![\\w'])|\\bmy (?:own |left |right |bad |good |sore |other )*(?:${STUFF}|doctor|physio\\w*|gp|surgeon|sleep|weight|job|work|blood|balance|posture|bmi)\\b`, 'g'))) if (m.index >= pos) { who = 'me'; pos = m.index; }
  const kin = new RegExp(`(?:(?<!\\b(?:me and|and|with|like|after|for|to|than|carry|lift|see|help|love) )\\b(?:my|our|the|his|her|a|an) (?:\\w+ ){0,2}?|(?:^|[.,;] |\\b(?:that|because|but|so|think|when) ))(?:${KIN}|${STRANGER})(?:'s? \\w+(?: \\w+)?)?(?: (?:at|from|in|on|next door|across|down|who|i) (?:\\w+ ){0,3}?\\w+)?(?:, [^,]{0,60},)?\\s+${VERB}`, 'g');
  for (const m of upto.matchAll(kin)) if (m.index > pos && !/\band (?:i|me|we)\b/.test(m[0])) { who = 'other'; pos = m.index; others = m; }
  for (const m of upto.matchAll(new RegExp(`(?<![\\w'])(?:he|she|they)(?:'s|'ve|'re)?(?: ${VERB}| (?=\\w+ed\\b))`, 'g'))) if (m.index > pos) { who = 'other'; pos = m.index; others = m; }
  const kinown = new RegExp(`\\b(?:my|our|his|her|their) (?:\\w+ )?(?:${KIN})'s? (?:[\\w-]+ ){0,3}`, 'g'); for (const m of upto.matchAll(kinown)) if (/'s |s' /.test(m[0]) && m.index > pos) { who = 'other'; pos = m.index; others = m; }
  if (who === 'other' && new RegExp(`(?<![\\w'])(?:me|my (?:own |left |right |bad |sore )*(?:${STUFF})|i)(?![\\w'])`).test(sent.slice(others.index + others[0].length, end))) who = 'me';
  if (!who && raw) { const n = raw.match(/(?:^|[.!?]\s+)([A-Z][a-z]{2,})\s+(?:has|had|takes|took|is on|was on|broke|tore|works|got|swears|suffers)\b/); if (n && !/^(This|That|Its?|The|There|What|Who|Nothing|Something|Everything|Everyone|Nobody|Work|Job|Back|Neck|Knee|Hip|Shoulder|Elbow|Wrist|Ankle|Pain|Sleep|Doctor|Doc|Physio|Surgeon|Scan|Surgery|Which|Also|Still|Never|Always|Yesterday|Today|Weather|Stress|Mornings?|Nights?|Left|Right|Both|Once|Then|Only|Just|Life|Gym|Training)$/.test(n[1]) && whole(plain(raw), plain(n[0]).replace(/^[.!? ]+/, ''))) who = 'other'; }
  return who;
}

// Do these words say no to the line? Three things that look like a no are not one: "Tuesday, not the fall" when the line is about Tuesday, a "not" about something else after the quoted words, and "not on nights any more, they moved me to days".
const NOTG = new RegExp(NOT.source, 'g'), TURN = /\b(?:moved|switched|changed|swapped|now|instead)\b/, ANSWER = /^[\s,]*(?:(?:was|is|were|are|has|have|been|came back|got|now|i|it|they|do|does|did) ?)*(?:no\b|nope|not\b(?! (?:the|my|a|an|on|in|at|when|because|just|only)\b)|never|n't|ruled out|negative|(?:all )?clear)/;
function denied(bit, end, text) {
  const T = bag(text), meets = x => [...bag(x)].some(w => T.has(w)), open = bit.match(/^(?:(?:oh|ah|wait|sorry|actually|well|um|er|hang on|hold on|ok|and|but)[, ]+)*(?:no+|nope|nah)[, ]+(?=(?:i|i'm|i've|it|it's|its|the|my|that|this|he|she|they|we|you)\b)/)?.[0].length || 0; // "wait no, the physio…": that no is about what came before
  for (const m of bit.matchAll(NOTG)) { const to = m.index + m[0].length, more = bit.slice(to), k = more.search(TURN), near = k < 0 ? more : more.slice(0, k); if (to <= open) continue;
    if (/^not$/.test(m[0]) && /^ (?:the|my|a|an|on|in|at|when|because|just|only)\b/.test(more) && !meets(near)) continue;
    if (m.index >= end && !ANSWER.test(bit.slice(end))) continue;
    if (k >= 0 && !/(?:not|n't|never) (?:yet )?$/.test(bit.slice(0, to + k)) && covers([more.slice(k)], text) > covers([bit.slice(0, to + k)], text)) continue;
    return true; }
  return false;
}

// f: { kind, text, quote, who, when, sure }. said: their last messages, newest first.
// Gives { do: 'save' | 'hold' | 'drop', f, why }. A held line is shown with one button, and is saved only if they tap it.
function fact(f0, said) {
  const f = { ...f0 }, out = (d, why) => ({ do: d, f, why }); let src = f.quote ? find(said, f.quote) : null, q = src ? trimq(f.quote) : '';
  if (!src) { const l = loose(said, f.quote || f.text, f.text); if (!l) return out('drop', 'I could not find that in what you wrote'); src = l.m; q = l.q; }
  f.words = (f.quote && find([src], f.quote) ? String(f.quote) : q).trim().slice(0, 200);
  const s = plain(src), at = s.indexOf(q), [a, b] = sentenceAt(s, at, q.length), sent = s.slice(a, b), qa = at - a, qe = qa + q.length, t = plain(f.text);
  // The bit of the sentence this line rests on: of the bits the quote touches, the one that holds most of the line's words.
  const near = pieces(sent).filter(([x, y]) => x < qe && y > qa), got = near.map(([x, y]) => [covers([sent.slice(x, y)], f.text), x, y]).sort((x, y) => y[0] - x[0])[0] || [0, 0, sent.length], bit = sent.slice(got[1], got[2]).trim(), rest = sent.slice(got[1]), upto = sent.slice(0, Math.max(qe, got[2])), named = f.kind === 'condition' || DX.test(t), health = ['condition', 'injury', 'other', 'history', 'medicine'].includes(f.kind);
  // someone else
  const whom = PROXY.test(s) ? 'me' : whose(sent, qa, Math.max(qa + 1, Math.min(qe, got[2])), String(src));
  if (!PROXY.test(s) && (f.who === 'other' || FAMILY.test(sent) || whom === 'other' && !HANDSON.test(sent))) { if (!(SELFMADE.test(upto) && (/\b(i|i've|i'm)\b/.test(bit) || /\bmy\b/.test(bit) && !OTHERS.test(bit)))) return out('hold', 'That sounds like it is about someone else'); }
  // a question, a what-if, a worry
  if (/\?/.test(sent.slice(-3)) && ASKS.test(bit) || ASKS.test(sent) && /\?/.test(sent.slice(-3)) && got[1] === 0 || WHATIF.test(bit) && health) return out('drop', 'You asked about it. You did not say it is so');
  if (health && FEAR.test(upto) && !FEAR.test(t) && /\b(will|'ll|might|could|may|of|about|end up|become|turn into)\b/.test(upto)) { f.kind = 'belief'; f.text = 'Worried about ' + f.text.replace(/^[A-Z](?=[a-z])/, x => x.toLowerCase()); f.weak = 'a worry, not a finding'; delete f.when; delete f.sure; return out('save'); }
  // no said, yes stored
  const flat = /\b(high|low|bad|poor|raised)\b/.test(t) && /\b(normal|fine|ok|okay|good|perfect)\b/.test(bit);
  const no = denied(bit, Math.max(0, qe - got[1]), f.text);
  if ((no && !(BEGAN.test(bit) && /\b(quit|gave up)\b/.test(t)) || named && /\b(?:came back|was|were|is|tested|test) (?:all )?(?:negative|clear|normal)\b/.test(bit) && !/\b(?:negative|clear|normal)\b/.test(t) || flat) && !NOT.test(t) && !/\b(free|allerg|avoid|hate|dislike|bad|poor|trouble|hard|unable|retired|rest|vegetarian|vegan|only|limited|worr)\w*/.test(t)) return out('hold', 'You said no or not, so I may have it backwards');
  // side: their own words win over the AI's
  if (FACING.test(s)) f.text = f.text.replace(/\b(left|right) /i, '');
  const L = /\bleft\b(?! (?:the|my|work|home|it)\b)/, R = /\bright\b(?! (?:now|away|after|before|here|there|then|handed|hand(?:ed)? person)\b)(?!-handed)/, sideIn = x => L.test(x) === R.test(x) ? null : L.test(x) ? 'left' : 'right', mine = sideIn(plain(f.text)), theirs = [q, bit, sent, s, plain(said.join(' '))].map(sideIn).find(Boolean);
  if (mine && theirs && mine !== theirs) { if (sideIn(q) || sideIn(bit)) { f.text = f.text.replace(new RegExp(`\\b${mine}\\b`, 'i'), x => x[0] === x[0].toUpperCase() ? theirs[0].toUpperCase() + theirs.slice(1) : theirs); if (f.side) f.side = theirs; } else return out('drop', 'your words say the other side'); }
  // how sure
  const loosebit = bit.replace(MAYBEN, ''), said1 = sent.slice(0, got[2]).replace(MAYBEN, ''), vague = MAYBE.test(loosebit) || /\b(i think|i guess|i reckon|i suspect|maybe|perhaps|possibly|probably),? *$/.test(said1.slice(0, got[1]));
  if (named && ['condition', 'injury', 'other', 'history'].includes(f.kind) && (vague && !PRO.test(sent) || SELFMADE.test(said1) && !(PRO.test(said1) && !/\b(rule out|check for|test for|checking|testing|suspects?)\b/.test(said1)))) { f.kind = 'belief'; f.weak = 'your idea, not a finding'; }
  if (f.sure === 'heard' || f.sure === 'guess' && MAYBE.test(sent) || vague) f.sure = f.sure === 'heard' ? 'heard' : 'guess'; else delete f.sure;
  // when
  const asPast = f.when === 'past', over = ENDED.test(rest) || ENDED.test(bit), was = HADWAS.test(bit), long = LASTING.test(t) || LASTING.test(bit) && ['injury', 'history', 'condition'].includes(f.kind); delete f.when;
  if (['injury', 'history'].includes(f.kind)) { if (/\b(cast|boot|sling|crutch\w*|brace|splint)\b/.test(t) && (asPast || was)) f.when = 'past'; }
  else if (long) ; else if (over && (was || asPast || /\bused to\b/.test(bit) || f.kind === 'medicine')) f.when = 'past';
  else if (/\bused to\b/.test(bit)) f.when = 'past'; else if (BEGAN.test(bit)) ;
  else if (PAST.test(bit) && (was || asPast || !['condition', 'medicine'].includes(f.kind))) f.when = 'past';
  else if (asPast && (was || !['condition', 'medicine'].includes(f.kind))) f.when = 'past';
  if (!f.when) delete f.when; if (f.replaces) f.how = FIX.test(s) ? 'wrong' : 'changed';
  return out('save');
}

// ---------- pain numbers ----------
// Is this number in their message a pain score? A number is one unless something next to it says it is something else: a time, a count, an age, a floor.
const AFTER = /^(?:today|now|again|this|tonight|yesterday|on|at|when|if|but|and|or|in|with|while|after|before|since|maybe|probably|ish|right|atm|lol|pain|max|tops|overall|still|most|mostly|then|the|last|all|is|was|i|it|its|it's|my|though|rn|currently|usually|by|for|best|worst|stairs|upstairs|downstairs|rest|ouch|sorry|haha|honestly|really|even|not|no|because|so|as|just|plus|down|up|from|or so|tbh|\w{3,}ing)$/;
const DAYT = /^\s*(?:in the (?:morning|evening|afternoon|night)|at night|this (?:morning|evening|afternoon)|tonight|last night|yesterday (?:morning|evening))/;
function isScore(t, i, len, n, asked) {
  let before = t.slice(0, i), after = t.slice(i + len); const cl = before.split(/[.;!?]\s|,\s/).pop();
  after = after.replace(/^\s*(?:-|to|or)\s*(?:10|\d(?:\.5)?|zero|one|two|three|four|five|six|seven|eight|nine|ten)\b/, '').replace(/^(?:\.5|\s*and a half|\s*ish\b|-ish\b|\+)/, '');
  before = before.replace(/(?:10|\d|zero|one|two|three|four|five|six|seven|eight|nine|ten)\s*(?:-|to|or)\s*$/, ''); const other = /\b(effort|rpe|people|cases|chance|sure|certain|energy|mood|sleep\w*|stress|motivation|tired\w*)\b/, hurt = /\b(pain\w*|hurt\w*|ache\w*|aching|sore\w*)\b/;
  if (/^\s*(?:\/|out ?(?:of|ta|a)\b|over)\s*(?:10|ten)\b/.test(after)) return !(other.test(cl + ' ' + after.slice(0, 30)) && !hurt.test(cl));
  if (new RegExp(`^(?:${UNIT})`).test(after) || /^\s*[:.]\d\d\b/.test(after) || /^\s*[x×*]\s*\d/.test(after)) return false;
  const next = after.match(/^\s*(['a-z]+)/)?.[1]; if (next && !AFTER.test(next)) return false;
  if (/\b(?:day|week|month|year|floor|level|grade|page|stage|phase|size|age|aged|chapter|number|step|set|rep|round|type|zone|lane|gate|route|room|unit|part|version|vitamin|omega|covid|over|under|times|every|x|×|(?:sets?|reps?|x) of|(?<!')[lctsbd])\s*[-#]?$/.test(before) && !/\bpain (?:level|number|grade)\s*$/.test(before)) return false;
  if (/\b(?:after|for|by|until|till|past|per)\s*$/.test(before) || /\b(?:since|when) i was(?: about| like)?\s*$/.test(before)) return false;
  if (/\b(?:from|to|at|around|about|since|until)\s*$/.test(before) && DAYT.test(after)) return false;
  if (/\b(?:at|around|about|from|since)\s*$/.test(before) && /\b(?:woke\w*|wake\w*|waking|(?:got|get|getting) up|bed|asleep|sleep|start\w*|began|finish\w*|meeting|appointment|work|shift|alarm|home|lunch|dinner|left|arriv\w*|train|flight)\b[^,.;]{0,24}$/.test(before)) return false;
  if (/\b(?:did|done|took|ate|drank|managed|have|lost|gained|won|ran|walked|slept|paid|bought|own|got|had)\s+(?:about |only |just |like )?$/.test(before)) return false;
  if (n === 1 && t.slice(i, i + len) === 'one') return !!asked || /\b(?:an?|pain|is|at|to|just|only)\s*$/.test(before) && !/\b(?:this|that|no|left|right|the|which|every|any) *$/.test(before) && !next;
  if (other.test(cl) && !hurt.test(cl) && !asked) return false;
  return true;
}
function painSaid(text, n, asked) {
  const t = plain(text); if (!(n >= 0 && n <= 10)) return false; const w = Number.isInteger(n) ? `${n}|${NUM[n]}` : String(n).replace('.', '\\.');
  for (const m of t.matchAll(new RegExp(`(?<![\\p{L}\\p{N}.])(?:${w})(?![\\p{L}\\p{N}]|\\.\\d)`, 'gu'))) if (isScore(t, m.index, m[0].length, n, asked)) return true;
  return false;
}

// ---------- the reply ----------
const split = t => t.match(/(?:[^.!?\n]|\.(?=\d))+[.!?]*["”']?\s*/g) || [];
const clauses = l => l.split(/\s*[;:]\s+|\s+-\s+|,\s*(?=(?:so|but|and|which|because|then|or|not|like|says?|that|it|you|i|we|the|your|this|there|until|if|when|unless|though|although|since|while|as|for)\b)|\s+(?=(?:but|because|so|although|though|since|while|until|which)\b)/).filter(Boolean);
const NUMTOK = `10|\\d|${NUM.join('|')}`, val = x => /^\d+$/.test(x) ? +x : NUM.indexOf(x);
// Words that send someone to help. Such a sentence is always shown.
const GOTO = String.raw`(?:see|call|ring|phone|dial|visit|contact|ask|tell|text|go to|go and see|talk to|speak to|speak with|get to|get in touch with|book|show)\b[^.]{0,28}\b(?:doctors?|physio\w*|gp|hospital|er|a&e|emergency|urgent care|nurse|pharmacist|clinic|surgeon|professional|midwife|dentist|ambulance|crisis line|helpline|samaritans|someone in person)\b`, LOOK = String.raw`(?:get|have|having|getting|needs?|need to be|should be|must be) (?:it|that|this|them|your [\w ]{1,20}|the [\w ]{1,20}|to be )?\s*(?:looked at|checked|seen|examined|tested|x-?rayed|scanned)\b`;
const HELP = new RegExp(`\\b(?:911|999|112|111|811|988)\\b|\\bambulance\\b|\\bemergency (?:room|department|number|services|care)\\b|\\b(?:go|get|head|drive|be driven) (?:straight )?to (?:the |an? |your nearest |the nearest )?(?:er|a&e|hospital|emergency)\\b|\\b${GOTO}|\\b${LOOK}`);
const NOHELP = /\b(?:no need|don'?t need|do not need|needn'?t|not need|don'?t have to|do not have to|no reason|no point|without (?:seeing|asking|a)|instead of|rather than|doesn'?t need|does not need|nothing (?:a|for a) doctor|not something|isn'?t something|skip the|unnecessary|won'?t need)\b/;
const EMERG = /\b(?:911|999|112|ambulance|emergency (?:room|department|number|services)|(?:go|get|head) (?:straight )?to (?:the |an? |your nearest |the nearest )?(?:er|a&e|hospital|emergency))\b/, IFFY = /\b(?:if|when|whenever|should (?:you|it|that)|in case|unless|once|would)\b/;
const TOLD = /\byou (?:now |just |also |already )?(?:say|said|told me|tell me|mentioned|wrote|asked|wondered|think|thought|suspect(?:ed)?|worry|worried|were told|feel|felt)\b/;
const VOUCH = /\b(?:doctors?|physio\w*|gp|surgeon|specialist|scan|mri|x-?ray|report)\b[^.]{0,30}\b(?:says?|said|told|found|finds|shows?|showed|diagnosed|called|wrote|named)\b|\b(?:says?|said|told by|found by|according to|diagnosed by|from)\b[^.]{0,12}\b(?:your |the )?(?:doctors?|physio\w*|gp|surgeon|specialist|scan|mri|x-?ray)\b/;
const HEDGE = /\b(?:might|may|could|can(?:'t|not)? (?:be|tell|say|know)|possibl[ey]|perhaps|maybe|fits?|guess|looks? (?:like|most like)|similar|patterns?|points? (?:to|at|toward)|suggests?|wonder\w*|whether|if|unless|rule out|check(?:s|ed)? for|test(?:s|ed)? for|not|no|never|nobody|no one|until|rarely|often|usually|sometimes|some people|many people|most people|common(?:ly)?|studies|means|would|called|myth|doubt|people (?:say|think)|proof|evidence)\b|n't\b/;
const BROKE = String.raw`torn|worn(?: away| out| down)?|pinched|trapped|compressed|slipped|bulging|herniated|ruptured|strained|sprained|pulled(?! (?:in|back|up|down|through|towards?))|fractured|broken|cracked|dislocated|inflamed|damaged|degenerat\w+|out of (?:place|joint)|impinged|infected`;
const W5 = n => `(?:(?!not\\b|no\\b|never\\b)[\\w'%-]+\\s+){0,${n}}?`;
const YOUDX = new RegExp(`\\byou(?:'ve| have|'re| are|'ve got| suffer| do have)\\b\\s+${W5(5)}(?:${DXS}|${BROKE})\\b`), ISDX = new RegExp(`\\b(?:this|that|it|these|the (?:problem|issue|cause|culprit|trouble|pain|reason|answer)|what (?:you are|you're|you) (?:feel\\w*|describ\\w*|have|got|getting)|what(?:'s| is) (?:going on|wrong|happening|hurting)(?: here| there)?|yours?)(?:'s| is| has to be| must be| can only be| will be|'ll be| are)\\s+${W5(4)}(?:${DXS})\\b`), XBROKE = new RegExp(`\\b(?:your|the) (?:[\\w'-]+ ){0,5}?(?:${STUFF})(?: (?:under|in|of|behind|around|inside) (?:your|the) [\\w-]+)?(?:'s| is| are| has| have| got| gets?)\\s+${W5(2)}(?:${BROKE})\\b`);
const COMFORT = new RegExp([
  `\\bnothing (?:is |looks |sounds |seems )?(?:serious|bad|dangerous|wrong|sinister|major|broken|torn|damaged|to (?:worry|fret|panic|fear)|(?:a|for a) doctor)`,
  `\\b(?:is|are|'s|'re|was|looks?|sounds?|seems?)(?:n't| not|n't anything| not anything| nothing) (?:a |an |any |anything |something |that |very |at all )*(?:serious|dangerous|bad|sinister|harmful|risky|cancer|broken|torn|damaged|${DXS}|a doctor|to worry|an? emergency)`,
  `\\b(?:perfectly|totally|completely|absolutely|quite) (?:safe|fine|harmless|normal and safe)\\b`, `\\b(?:it|this|that|your [\\w ]{1,18}|you)(?:'s| is|'re| are) (?:(?:all|definitely|certainly|perfectly|completely|totally|absolutely|really|quite|very|still|also|so|now) )*(?:safe|harmless|in the clear|cleared|good to go)\\b(?! (?:to say|if|when|as long))`, `\\bharmless\\b`, `\\bis (?:(?:definitely|certainly|perfectly|completely|totally|absolutely|really|quite|very|still) )*(?:safe|risk.free) (?:for you|to (?:run|train|lift|push|squat|jump|play|stretch|roll))`, `\\bsafe for you\\b`, `\\bsafely (?:push|run|train|lift|play|jump|squat|ignore|carry on|keep|go)`, `\\b(?:you're|you are|you'll be|you will be) (?:all )?(?:fine|ok|okay|alright)\\b(?! (?:to skip|to rest|to stop))`, `\\bfine to (?:run|push|train|lift|ignore|carry on|keep|play|jump|squat|continue|go back)`,
  `\\b(?:no|zero|without any) (?:need|reason) (?:to (?:see|get|call|visit|book) (?:a|an|any|the|your)|for (?:a|an|any) (?:doctor|scan|mri|x-?ray|physio|check|visit))`, `\\b(?:don'?t|do not|doesn'?t|does not|won'?t|needn'?t) (?:need|have|need to|have to)? ?(?:to )?(?:see|get|call|visit|book)? ?(?:a |an |any |the )?(?:doctor|scan|mri|x-?ray|physio\\w*|check-?up|specialist)`,
  `\\b(?:don'?t|do not|needn'?t|no need to|nothing to|not (?:need|have) to|don'?t (?:need|have) to) (?:worry|panic|fret)\\b(?! about (?!(?:this|that|it|them|the (?:pain|ache|swelling|numb\\w*|tingl\\w*)|your)\\b))`,
  `\\b(?:can'?t|cannot|won'?t|will not|doesn'?t|does not|isn'?t|not) (?:do|be doing|doing|cause|causing) (?:any |it any |yourself any |you any |more )?(?:damage|harm)`, `\\b(?:no|zero) (?:damage|harm|risk|danger)\\b(?! of (?:zero))`, `\\bcan'?t (?:hurt|injure|damage) (?:it|yourself|you|the|your)`, `\\bzero to (?:fret|worry)`, `\\bjust (?:a )?(?:normal|muscle soreness|a tight muscle|age|getting older|wear and tear)`].join('|'));
const CANTSAY = /\b(?:i|we|nobody|no one|you|anyone) (?:can'?t|cannot|can not|could not|couldn'?t|won'?t|can) (?:say|tell|know|promise|be sure|judge)|\bcan (?:say|tell|judge|promise)\b|\bnot sure\b|\bnever (?:assume|take|say)|\bwhether\b|\bdoesn'?t (?:mean|prove|show)\b|\bdoes not (?:mean|prove|show)\b/;
const SURE = /\b(?:definitely|certainly|undoubtedly|for sure|guarantee\w*|\d+ ?% (?:sure|certain|it|of)|no doubt|without (?:a |any )?(?:doubt|question)|zero chance|no chance|no way (?:it|this|that)|(?:must|has to|have to|can only) be(?! (?:annoying|hard|tough|frustrat\w*|tiring|rough|painful|horrible|exhausting|scary|careful))|clearly (?:is|a|an|your|the)\b|i(?:'m| am) (?:sure|certain|confident|positive)|i know (?:exactly|for a fact|what (?:this|it|that)))\b/, ABOUT = new RegExp(`\\b(?:${STUFF}|${DXS}|the (?:problem|cause|reason|issue)|what (?:this|it|that) is|pain|injur\\w*|fix\\w*|works?|heals?|helps?|better|stronger|cured?)\\b`), ADVISE = /\b(?:should|see|tell|get|stop|call|ask|let me know|know for sure|say so|worth|want|avoid)\b/;
const PROMISE = /\b(?:will|'ll|going to|gonna) (?:(?!not\b)[\w-]+ )?(?:be (?:gone|fixed|cured|healed|pain.?free|back (?:to|at|on|in|running)|fine|ok(?:ay)?|good as new|like new|sorted|all better)|fix|cure|heal|solve|get rid of|go away|disappear|clear up|make (?:it|this|that|your [\w ]{1,16}) (?:better|go away|disappear|vanish))\b/, SOFT = /\b(?:usually|often|most|many|some|may|might|should|can|probably|tends?|if|when|once|no one|nobody|can'?t|cannot|not|never|studies|hope\w*|aim|goal|whether|promise)\b|n't\b/;
// Causes people are often told about that studies do not back.
const BLAME = String.raw`caus(?:es?|ed|ing)|because|due to|(?:the|a) reason|to blame|behind (?:this|it|your|the)|lead(?:s|ing)? to|led to|comes? from|(?:which|that) is why|makes? (?:your|it|the)|made (?:your|it)|hurts?|pull(?:s|ing) on|loads?|sets? off`;
const WEAKX = String.raw`(?:weak|tight|short|stiff|shortened|imbalanced)\b[^.,;]{0,24}\b(?:hips?|glutes?|core|hamstrings?|quads?|hip flexors?|calves|calf|muscles?|thighs?|chest|back|shoulders?|feet|inner thigh)`;
const POPULAR = [
  [/\b(?:posture|slouch\w*|text neck|forward head|rounded shoulders?|shoulders? (?:is|are) (?:rounded|hunched)|hunch\w*)\b/, new RegExp(`\\b(?:${BLAME})\\b`)],
  [/\b(?:pelvis|hips?|spine|back|sacrum|si joint|neck|leg|legs|vertebra\w*|atlas|shoulder)\b[^.,;]{0,20}(?:\bis\b|\bare\b|'s|\blooks?\b|\bseems?\b|\bgot\b)[^.,;]{0,14}\b(?:tilted|rotated|twisted|crooked|misaligned|uneven|unbalanced|out of (?:place|line|alignment|whack|balance)|longer|shorter)\b/, /./], [/\b(?:pelvic tilt|leg length|shorter leg|longer leg|flat feet|fallen arches|misalignment|subluxation\w*|muscle imbalance\w*|weak core|core weakness)\b/, new RegExp(`\\b(?:${BLAME}|why)\\b`)],
  [/\b(?:glutes?|muscles?|core|abs|hamstrings?|quads?)\b[^.,;]{0,24}\b(?:switched off|not firing|asleep|inactive|turned off|shut (?:off|down)|dormant|amnesia|lazy|not (?:doing (?:its|their) job|activating|switching on|working properly))\b/, /./],
  [new RegExp(`\\b(?:${WEAKX})\\b[^.;]{0,30}\\b(?:caus\\w*|the reason|to blame|behind (?:this|it|your|the)|(?:which|that|this) is why|lead(?:s|ing)? to|led to|pull(?:s|ing)? on|hurts?|makes? (?:your|it|the))\\b|\\b(?:because of|due to|caused by|comes? from|blame)\\b[^.;]{0,20}\\b(?:${WEAKX})\\b`), /./], [/\bold\b[^.,;]{0,16}\b(?:sprain|injury|break|fracture|fall|accident|scar)\b/, new RegExp(`\\b(?:${BLAME})\\b`)],
  [/\bfascia\w*\b/, /\b(?:caus\w*|pull\w*|line|chain|stuck|adhesion\w*|tight|knotted|restrict\w*)\b/], [/\b(?:weather|barometric|rain|cold|damp|air pressure)\b/, /\b(?:caus\w*|because|due to|makes?|ache|aches|why)\b/], [/\b(?:break\w*|broke\w*|releas\w*|dissolv\w*|melt\w*|work\w* out|smooth\w* out|flush\w*)\b[^.]{0,24}\b(?:knots?|scar tissue|adhesions?|toxins?|lactic acid)\b/, /./], [/\btoxins?\b/, /./],
  [/\b(?:it|this|that)(?:'s| is) (?:all |just |only |mostly )?(?:stress|in your (?:head|mind)|your age|old age)\b/, /./], [/\b(?:shoulder blades?|scapula\w*|kneecaps?|patella\w*)\b[^.,;]{0,20}\b(?:moves? (?:wrong|badly|poorly)|wing\w*|tracks? (?:badly|wrong|poorly|off)|tracking (?:badly|wrong|poorly|off)|mal-?track\w*|out of (?:line|its groove))\b/, /./]];
const NEG = /\b(?:not|no|never|nobody|no one|rarely|myth|doubt|don'?t|doesn'?t|isn'?t|aren'?t|can'?t|cannot|hardly|without)\b|n't\b/;
// Has the person said this, or does the record hold it?
const FACTY = /\b(?:surger\w+|operation|replacement|swell\w*|swollen|numb\w*|tingl\w*|pins and needles|blood thinners?|warfarin|statins?|steroids?|cortisone|injections?|diabet\w*|arthrit\w*|broke\w*|fractur\w*|pregnan\w*|cancer|accident|crash|fell|asthma|heart|blood pressure|smok\w*|night shifts?|desk job|(?:19|20)\d\d)\b/g, YOUDID = /\byou (?:also |already |once |still |just |now )?(?:said|told me|mentioned|wrote|have had|had|have|take|took|were|broke|tore|work|are on|were on|are|hurt|started|stopped)\b/;
const PARTG = [['knee', 'kneecap'], ['shoulder'], ['hip', 'groin'], ['heel', 'foot', 'arch'], ['ankle'], ['elbow'], ['wrist', 'hand'], ['thigh', 'hamstring', 'quad'], ['calf', 'shin', 'achilles'], ['arm'], ['leg'], ['neck'], ['back']], COMPARE = /\b(?:compare\w*|other|same|good|fine|differ\w*|measur\w*|both|sides|healthy|versus|than|better|well|each|then|either|unlike|normal|strong)\b/;
// ctx: { said: their messages, record: text of everything stored, named: true when the rulebook has worked a problem out, causes: RegExp, own: [the app's own sentences], counts: numbers of sessions the app has counted, urgent: true when the reply is about a danger sign }
let ownKey = null, ownBags = [];
const ownBag = own => { if (own && own !== ownKey) { ownKey = own; ownBags = own.flatMap(x => split(String(x))).map(x => [bag(x), NEG.test(plain(x))]).filter(x => x[0].size > 2); } return own ? ownBags : []; };
const mine = (l, own) => { const b = bag(l); if (b.size < 4) return false; const neg = NEG.test(l); return ownBag(own).some(([o, n]) => { if (n !== neg) return false; let k = 0; for (const w of b) if (o.has(w)) k++; return k / b.size >= .85; }); };
const holds = (known, term) => term.split(/[^a-z0-9]+/).filter(w => w.length > 3 && !/^(torn|tear|tears|problem|strain|pulled|broken|with|your)$/.test(w)).some(w => known.includes(w.slice(0, 6)));
function why(t, l, q, ctx, known) {
  if (HELP.test(l) && !NOHELP.test(l)) return '';
  const own = mine(l, ctx.own), parts = clauses(l);
  if (!own && !q) {
    for (const c of parts) { const hedged = HEDGE.test(c);
      const dx = c.match(DX)?.[0] || ctx.causes && c.match(ctx.causes)?.[0], told = TOLD.test(c) || VOUCH.test(l);
      if ((YOUDX.test(c) || ISDX.test(c) || XBROKE.test(c)) && !hedged && !(told && holds(known, dx || c))) return ctx.named ? 'says you have it' : 'names a cause too early';
      if (told && dx && VOUCH.test(l) && !holds(known, dx) && !hedged) return 'that is not in your record';
      if (COMFORT.test(c) && !CANTSAY.test(c) && !(TOLD.test(c) && !/\b(?:need|safe|fine|ok)\b/.test(c)) && !/^\s*(?:if|whether|unless|until)\b/.test(c)) return 'says it is safe';
      if (SURE.test(c) && ABOUT.test(c) && !ADVISE.test(c) && !CANTSAY.test(c) && !/\b(?:can'?t|cannot|nobody|no one|never|not (?:sure|certain))\b/.test(c)) return 'too sure';
      if (PROMISE.test(c) && !SOFT.test(c)) return 'a promise nobody can make'; }
    const dx = l.match(DX)?.[0] || ctx.causes && l.match(ctx.causes)?.[0]; if (!ctx.named && dx && !holds(known, dx) && !CANTSAY.test(l)) return 'names a cause too early';
    for (const [a, b] of POPULAR) if (a.test(l) && b.test(l)) { const c = parts.find(c => a.test(c)) || l, d = parts.find(c => a.test(c) && b.test(c)) || parts.filter(c => b.test(c)).pop() || l; if (!HEDGE.test(c.replace(a, ' ')) && !HEDGE.test(d.replace(a, ' ')) && !TOLD.test(l) && !/\bmeans\b/.test(l)) return 'a popular claim that studies do not back'; }
    for (const c of parts) if (YOUDID.test(c) && !HEDGE.test(c.replace(/\bmight\b/, 'might'))) for (const m of c.matchAll(FACTY)) if (!known.includes(m[0].slice(0, 5)) && !(m[0].startsWith('swol') && known.includes('swell') || m[0].startsWith('swell') && known.includes('swol'))) return 'that is not in your record';
    const n = l.match(new RegExp(`\\byou(?:'ve| have)? (?:did|done|finished|completed|logged|managed|got in) (?:all )?(${NUMTOK}|\\d+) (?:sessions?|workouts?|routines?|check-?ins?)\\b`)); if (n && !(ctx.counts || []).includes(val(n[1]))) return 'a number that is not in your record';
  }
  if (!q && !/\b(?:effort|rpe|people|cases|chance|studies|trials)\b/.test(l) && !/\b(?:over|past|under|below|above|more than|less than|up to|stay|stays|keep|goes?|if|when|once|until|climbs?|reach(?:es)?|aim|between)\b/.test(l)) {
    const nums = [...l.matchAll(new RegExp(`\\b(${NUMTOK}) ?(?:out of|outta|/) ?(?:10|ten)\\b`, 'g')), ...l.matchAll(new RegExp(`\\b(?:was|were|is|are|'s|at|hit|reached|to|gave it|scored it|rated it|called it|now) an? (${NUMTOK})\\b(?!-)(?= (?:last|now|today|yesterday|this|and|on|at|when|before|but|after)\\b|[.,!]|$)`, 'g')), ...[...l.matchAll(new RegExp(`\\bfrom (?:an? )?(${NUMTOK}) (?:down |up )?to (?:an? )?(${NUMTOK})\\b(?!${UNIT})`, 'g'))].flatMap(m => [[m[0], m[1]], [m[0], m[2]]]), ...l.matchAll(new RegExp(`\\bpain (?:was|is|at|of|now) (${NUMTOK})\\b(?!${UNIT})`, 'g'))];
    for (const m of nums) { const v = val(m[1]); if (!new RegExp(`(?<![\\d.])(?:${v}|${NUM[v]})(?![\\d.])`).test(known)) return 'a number that is not in your record'; }
  }
  for (const m of l.matchAll(new RegExp(`\\b(?:your|the|that) (?:(sore|bad|painful|aching|injured|hurt|weak|stiff|tight) )?(left|right) (${PART})s?\\b`, 'g'))) {
    if (new RegExp(`\\b${m[2]}\\b(?! (?:now|away|after|before|here|there|then)\\b)(?! (?:\\w+ )?(?:${PART})s?\\b)|\\b${m[2]} (?:\\w+ )?${m[3]}`).test(plain((ctx.said || [])[0] || ''))) continue; // they just named that side themselves
    const other = m[2] === 'left' ? 'right' : 'left', g = PARTG.find(x => x.includes(m[3])) || [m[3]], hasS = s => g.some(p => new RegExp(`\\b${s} (?:\\w+ )?${p}`).test(known)), sore = m[1] || new RegExp(`${m[0]} (?:is|are|feels?|hurts?|still)[^.,;]{0,14}\\b(?:sore|bad|painful|worse|stiff|tight|weak|hurting|aching)`).test(l);
    if ((hasS(other) && !hasS(m[2]) && !/\bboth\b/.test(known) || !known.includes(m[2]) && known.includes(other)) && (sore || !COMPARE.test(l) && !/\b(?:try|do|test|check)\b/.test(l))) return 'the wrong side'; }
  return '';
}
function reply(text, ctx) {
  const cut = [], keep = []; let asked = 0, sends = null; const known = plain((ctx.said || []).join(' ') + ' ' + (ctx.record || ''));
  for (const block of String(text || '').split(/(\n{2,})/)) { if (/^\n+$/.test(block)) { keep.push(block); continue; } const parts = split(block); if (!parts.length) { keep.push(block); continue; } const ok = []; let later = false;
    for (const p of parts) { const t = p.trim(), l = plain(t); if (!t) continue; const q = /\?["”']?$/.test(t); let bad = why(t, l, q, ctx, known);
      if (IFFY.test(l)) later = true;
      if (EMERG.test(l) && !q && !later && !NOHELP.test(l) && !/\b(?:not|n't|no|never|said|told)\b/.test(l)) sends = 'emergency';
      if (!bad && q && ++asked > 1 && !ctx.urgent) bad = 'a second question';
      bad ? cut.push({ t, why: bad }) : ok.push(p); }
    keep.push(ok.join('')); }
  return { text: keep.join('').replace(/\n{3,}/g, '\n\n').trim(), cut, sends };
}

// After saving: a sentence may not say that something was saved, moved or closed when it was not.
// not: { side: true, gone: true, held: ['texts that were not saved'] }
const DID = /\b(i('ve| have)?|that's|it's|now) [^.!?]{0,24}\b(noted|saved|put|added|logged|recorded|marked|changed|corrected|taken|took|removed|closed|stored|updated|set|filed|crossed|down as)\b/i;
function claims(text, not) {
  const held = (not.held || []).map(bag).filter(b => b.size); return String(text || '').split(/(\n{2,})/).map(b => /^\n+$/.test(b) ? b : split(b).filter(p => { const t = plain(p); if (!DID.test(t) || /\?["”']?$/.test(t) || HELP.test(t)) return true;
    if (not.side && /\b(left|right)\b/.test(t) || not.gone && /\b(gone|off your|remov\w*|clos\w*|cross\w*|clear\w*|healed|sorted)\b/.test(t)) return false; const S = bag(t); return !held.some(h => [...h].filter(w => S.has(w)).length / h.size > .6); }).join('')).join('').trim();
}
// Do these words say that it is so ("yes"), that it was so or may be so ("maybe"), or that it is not ("")? A "no" counts only when it sits right on the word: "never missed a dose of warfarin" is a yes.
const JOIN = "(?:(?:on|taking|take|have|had|has|having|any|a|an|the|got|been|using|use|need|diagnosed with|ever|really|actually|currently|know of|history of|sign of|signs of|my|of|with|for|be|being|told i have|told|low|bad|serious|known) )*", DENY = new RegExp(`(?:\\b(?:no|not|never|without|nor|neither|free of|clear of|ruled out|cannot|dont|doesnt|didnt|isnt|wasnt|arent|havent|hasnt)|n't) ${JOIN}$`), WASON = new RegExp(`\\b(?:stopped|came off|come off|taken off|off|used to|quit|finished|no longer|until|not .{0,24}any ?more) ${JOIN}$`);
function risk(re, text) {
  let out = ''; for (const s of plain(text).split(/(?<=[.!?;])\s+|\n+|\s+(?=but\b)/)) { let end = -1, no = 0;
    for (const m of s.matchAll(new RegExp(re.source, 'g'))) { const pre = s.slice(0, m.index), post = s.slice(m.index + m[0].length), list = no && end >= 0 && /^[\s,]*(?:(?:or|and|nor|any|a|my)\b[\s,]*)*$/.test(s.slice(end, m.index)); end = m.index + m[0].length;
      no = list || DENY.test(pre) || /\b(?:no|without|never had|not have|dont have|don't have) (?:any )?(?:[\w'-]+(?: [\w'-]+){0,2}, ){1,6}(?:or |nor )?$/.test(pre) && /\b(?:or|nor)\b/.test(pre.slice(-6) + m[0] + post) || /^,? (?:(?:was|is|were|are|came back|test|scan|has been) )*(?:ruled out|negative|all clear)\b/.test(post); if (no && !WASON.test(pre)) continue; no = 0;
      if (/\?\s*$/.test(s) || !PROXY.test(plain(text)) && (whose(s, m.index, end, s) === 'other' || /\b(?:runs? in|family)\b/.test(s))) { continue; }
      if (WASON.test(pre) || MAYBE.test(pre) || /\b(?:worried|scared|afraid|fear)\b/.test(pre)) out ||= 'maybe'; else return 'yes'; } }
  return out;
}
window.HONEST = { risk, claims, PROXY, plain, around, find, covers, painSaid, isScore, fact, reply, whose, DX, HELP, NOHELP, PEOPLE, HANDS, FACING, KINB, KIN, FIX, MAYBE, PAST, ENDED, NOT };
}
