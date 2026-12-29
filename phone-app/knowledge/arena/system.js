// The whole body as one system: problems, muscles, nerves, joints, abilities, habits, treatments and goals, and how strongly one pushes the next.
// Every line has a strength from 0 to 1, a direction, how solid the proof is and where it comes from. Pure; runs in the browser (window.SYSTEM) and in node.
(root => {
// Proof, best first. model: worked out by the computer body, not seen in people. against: studied, and it does not hold.
const EV = { strong: 4, moderate: 3, weak: 2, model: 2, expert: 1, against: 0 }, EVN = { strong: 'Shown again and again in people', moderate: 'Shown in good studies', weak: 'Early or thin proof', model: 'Worked out by a computer body, not tested in people', expert: 'What experts expect, not tested well', against: 'Studied, and it does not hold', known: 'Well known', likely: 'Likely' };
// a lever with thin proof counts for less
const SURE = { 4: 1, 3: .85, 2: .5, 1: .4, 0: 0 };
const LIFE = { 'life:sleep': 'Sleeping well', 'life:stress': 'Less stress', 'life:mood': 'A better mood', 'life:fear': 'Less fear of moving', 'life:sitting': 'Changing position often', 'life:job': 'Breaks on long drives', 'life:load_jump': 'No sudden jumps in training', 'life:energy': 'Eating enough, with enough protein', 'life:alcohol': 'Little or no alcohol', 'life:smoking': 'Not smoking', 'life:warmup': 'A real warm-up', 'life:hydration': 'Drinking when thirsty', 'life:shoes': 'Shoes that suit your feet' };
// The same thing under the names of the three lists it came from. One name stays, so nothing is counted or shown twice.
const SAME = { 'r.sleep': 'life:sleep', sleep: 'life:sleep', 'r.stress': 'life:stress', mood: 'life:mood', smoke_stop: 'life:smoking', weight: 'c.fat', 'life:weight': 'c.fat', habit: 'life:sitting', posture_vary: 'life:sitting', 'life:fitness': 'a.base', fitness: 'a.base', 'r.fuel': 'life:energy', fuel: 'life:energy', 'life:protein': 'life:energy', shoes: 'life:shoes', muscle_growth: 'c.muscle', bone: 't.bone' };
// The other end of a habit, for when it goes the wrong way.
const LIFENO = { 'life:sleep': 'sleeping badly', 'life:stress': 'more stress', 'life:mood': 'a low mood', 'life:fear': 'fear of moving', 'life:sitting': 'sitting or standing still for hours', 'life:job': 'long drives without a break', 'life:load_jump': 'a sudden jump in training', 'life:energy': 'eating too little', 'life:alcohol': 'a lot of alcohol', 'life:smoking': 'smoking', 'life:warmup': 'no warm-up', 'life:hydration': 'training thirsty', 'life:shoes': 'shoes that do not suit your feet' };
// Things that are not a habit, an ability or a part of the body, but that people ask about. Their raw names mean nothing to a reader.
const FACT = { 'ge.diabetes': 'Diabetes', 'ge.statin': 'Statin tablets', 'ge.thyroid': 'A slow thyroid', 'life:menopause': 'Menopause', 'life:age': 'Getting older', 'org:gut': 'Belly trouble', 'sys:immune': 'Long-lasting low inflammation', 'fas:plantar': 'Strain on the tough tissue under the foot', 'jnt:sacroiliac': 'The position of the joint at the back of the pelvis', 'car:meniscus_medial': 'A worn inner meniscus on a scan', 'fas:superficial_front_line': 'Muscle lines on popular charts', 'si.legshort': 'One leg looks shorter', 'si.flatfoot': 'Flat feet', 'fe.click': 'A joint that clicks', 'ti.cycle': 'Your monthly cycle', 'x:early death': 'Dying early', 'x:chronic disease': 'Long-lasting illness', 'x:chronic obstructive pulmonary disease': 'Long-lasting lung disease (COPD)', 'x:anterior pelvic tilt': 'A pelvis that tilts forward', 'x:forward head posture': 'A head that sits forward', 'x:text neck': 'Looking down at a phone', 'x:slow deep belly muscle': 'A deep belly muscle that switches on late', 'x:left and right not equal': 'Small differences between left and right', 'x:knuckle cracking': 'Cracking your knuckles', 'x:lactic acid': 'Lactic acid', 'x:soft tissue injury': 'A fresh muscle or ligament injury', 'x:disc bulge on a scan': 'A bulging disc on a scan', 'x:rounded lifting back': 'Lifting with a round back', 'x:medium-firm mattress': 'A medium-firm mattress', 'x:cold or damp weather': 'Cold or damp weather', 'x:q-angle': 'The angle between hip and knee', 'x:glucosamine and chondroitin': 'Joint supplements (glucosamine, chondroitin)', 'x:late protein after training': 'Protein long after training', 'x:muscle length': 'Muscle length', 'x:active cool-down': 'A cool-down after training', 'x:subacromial bone spur': 'A bone spur in the shoulder', 'x:backpack': 'A heavy school bag', 'x:creatine': 'Creatine', 'x:memory decline': 'Memory getting worse', 'x:infection after surgery': 'Infection after an operation', 'x:depression': 'Depression', 'x:high blood pressure': 'High blood pressure', 'x:heart disease': 'Heart disease' };
// Joints as parts that carry load. What that load does to pain is mostly not known, so nothing leads on from here by itself.
const JOINT = { knee: 'knee joint', shoulder: 'shoulder joint', hip: 'hip joint', ankle: 'ankle joint', low_back: 'low back joints', neck: 'neck joints', upper_back: 'upper back joints', elbow: 'elbow joint', wrist: 'wrist', midfoot: 'middle foot joints', collarbone: 'collarbone joints', blade: 'shoulder blade' };
const JAS = { knee: 'knee', tibiofemoral: 'knee', patellofemoral: 'knee', glenohumeral: 'shoulder', hip: 'hip', ankle: 'ankle', talocrural: 'ankle', subtalar: 'ankle', lumbar: 'low_back', lumbar_facet: 'low_back', cervical: 'neck', cervical_facet: 'neck', upper_cervical: 'neck', atlantoaxial: 'neck', thoracic: 'upper_back', thoracic_spine: 'upper_back', thoracic_facet: 'upper_back', elbow: 'elbow', wrist: 'wrist', midfoot: 'midfoot', acromioclavicular: 'collarbone', sternoclavicular: 'collarbone', scapulothoracic: 'blade' }, JLOAD = { overload: 1, unstable: .8, sore: .5 };
// Small branches and roots belong to the nerve people know.
const NAS = { medial_plantar: ['plantar'], lateral_plantar: ['plantar'], baxter: ['plantar'], medial_calcaneal: ['tibial'], lateral_femoral_cutaneous: ['lateral_thigh_skin'], superficial_fibular: ['common_fibular'], deep_fibular: ['common_fibular'], greater_occipital: ['occipital'], lesser_occipital: ['occipital'], posterior_interosseous: ['radial'], superficial_radial: ['radial'], anterior_interosseous: ['median'], palmar_cutaneous_median: ['median'], deep_ulnar: ['ulnar'], dorsal_ulnar: ['ulnar'], infrapatellar: ['saphenous'], lateral_antebrachial_cutaneous: ['musculocutaneous'] }, ROOTOF = { l2: ['femoral', 'obturator'], l3: ['femoral', 'obturator'], l4: ['femoral', 'sciatic'], l5: ['sciatic', 'superior_gluteal'], s1: ['sciatic', 'inferior_gluteal'], c5: ['axillary', 'suprascapular'], c6: ['musculocutaneous', 'radial'], c7: ['radial', 'median'], c8: ['ulnar', 'median'], t1: ['ulnar'], lumbosacral_plexus: ['sciatic', 'femoral'], brachial_plexus: ['median', 'ulnar', 'radial'] };
// Study lines that were written down the wrong way round, or that say something else than "this pushes that". Their texts were right.
const FIX = {
  b60: { b: ['kn_oa_med', 'kn_oa_lat', 'kn_oa_pf'], g: -1 }, // hip training eases a worn knee: it raised "the knee"
  b95: { a: ['sh_thrower', 'sh_swimmer', 'sh_slap'] }, // found in throwing athletes only: it was given to every sore shoulder
  b110: { g: -1 }, // heavy load makes tendons stronger: it raised tendon trouble
  b159: { g: 1 }, // bed rest slows a fresh sore back down: it helped it
  b165: { ev: 'strong', s: .5 }, // light weights do build muscle: it was filed as "does not hold"
  b109: { deg: 'medium', s: .5 }, // runners used less energy, which is not the same as running that much faster
  b185: { s: .4 }, // measured in people who stayed in bed for weeks, not in a few easy days
  b42: { a: ['a.max', 'a.base'] }, // measured as fitness as a whole, and cardio fitness is what people ask about
  b115: { b: ['flex'] }, b141: { b: ['flex'] }, // flexibility had the id of a treatment, so “gentle movement through the full range” was shown as “Flexibility” wherever it helps
  b180: null, // most slipped discs shrink by themselves: that is their course, not something a slipped disc does for you
};
// Only a doctor can start these, or nothing is done at all: never offered as something to change first.
const MEDICAL = new Set(['watch', 'emergency', 'doctor', 'surgery', 'medicine', 'injection']);
const OUT = { pain: ['Pain', -1], recovery: ['Recovery', 1], strength: ['Strength', 1], tendon: ['Tendon trouble', -1], flex: ['Flexibility', 1], injury_risk: ['Chance of getting hurt', -1] };
// Abilities whose name in the goal book reads oddly inside a sentence, or that are measured the other way round.
const CAPNAME = { 'c.fat': 'Less body fat and weight', 't.bone': 'Strong bones', 'a.base': 'Cardio fitness', 's.hipabd': 'Strength at the side of the hip', 's.shabd': 'Strength to lift the arm sideways', 's.cuffout': 'Strength to turn the arm out', 's.cuffin': 'Strength to turn the arm in', 's.press': 'Strength to push overhead', 's.row': 'Strength to pull toward you', 's.pull': 'Strength to pull down or up', 's.trunkflex': 'Strength at the front of the trunk', 's.trunkside': 'Strength at the side of the trunk', 's.trunkrot': 'Strength to resist a twist', 'm.hipin': 'Room to turn the hip in', 'm.hipout': 'Room to turn the hip out', 'm.hipopen': 'Room to open the legs', 'm.overhead': 'Room to lift the arms overhead', 'm.shin': 'Room to reach up the back', 'm.shout': 'Room to turn the arm out', 'm.chestopen': 'Room to open the chest', 'm.hamstring': 'Length at the back of the thigh', 'm.quad': 'Length at the front of the thigh', 'b.single': 'Balance on one leg', 'p.agility': 'Speed when you change direction', 't.impact': 'Capacity to take jumps and landings', 'a.anaerobic': 'Staying power in hard bursts' };
// Written gains that do not fit the scale of steps: walking does not change weight, sleep or stress by a whole level. Set to what the studies behind the lines found.
const GAIN = { 'c.fat': .25, 'r.sleep': .3, 'r.stress': .35 };
// Every line has its own grade. The grade of a goal, or of an ability, belongs to what its studies were about and to nothing else.
// A goal's grade goes to its main ability only. A habit is that only when it stands there alone and one of the goal's studies names it: a study of exercise is not proof about sleep.
// A need may bring its own grade and study: [ability, level, weight, grade, [title, link]]. What has neither is what experts expect.
const NAMED = { 'r.sleep': /sleep|insomnia/i, 'r.stress': /stress|anxiety|relax|breath|mind/i, 'r.fuel': /protein|energy|diet|calori/i };
function needGrade(g, n) {
  if (n[3]) return { ev: n[3], src: n[4] || null }; const top = Math.max(...g.needs.map(x => x[2])), l = g.needs.filter(x => x[2] === top), own = (g.src || []).find(s => NAMED[n[0]]?.test(s[0]));
  if (n[2] !== top || NAMED[n[0]] && (!own || l.length > 1 && n[0] !== 'r.fuel')) return { ev: 'expert' }; const s = own || (g.src || []).find(x => DOES.test(x[0]) && !COUNTS.test(x[0]) && (n[0][0] !== 'a' || STAMINA.test(x[0]))); return s ? { ev: g.ev || 'expert', main: 1, src: s } : { ev: 'expert' };
}
// Among the studies of a goal: those that tried something (DOES), and those that only counted, measured or followed people (COUNTS). "People with a strong grip live longer" does not show how a grip gets stronger.
const DOES = /training|exercis|rehabilit|therap|stretch|strength|program|prevent|physical activity|position stand|guideline|treat|restriction|surplus|intervention|management|practice/i, COUNTS = /prognos|survival(?! analysis)|as a measure|screening tool|definition|risk factors|cohort study|health outcomes|body position|determinants of marathon|low back pain in (elite|golf)/i, STAMINA = /aerobic|interval|endurance|exercis|physical activity|cardio|running|runner|walk|polari[sz]ed|fitness|rehabilit|repeated sprint|load carriage/i;
// An ability is graded by how well its test and its usual numbers are known. That does not show that a kind of training builds it: for that, one of the studies has to be about such training.
// Where the ability has none, a study of that kind of training in general speaks. Without one either, it is what experts expect.
const MEASURE = /\bnorm(s|al|ative)?\b|reference (values|equations|standards)|reliab|valid|endurance times|predict|recommended|screening|percentiles|definition|associat|walk distance|six-minute/i, TRAINS = /training|exercise|intervention|therapy|stretching|walking|effects? of/i;
const ABOUT = { strong_slow: /resist|strength|heavy|loading|loaded|eccentric|weight (?:train|lift)|hypertrophy/i, strong_light: /low-load|resist|strength/i, hold: /isometric|\bhold|loading/i, eccentric: /eccentric|nordic|copenhagen|slow|loading/i, power: /plyometric|power|jump|impact|medicine ball/i, control: /balance|propriocept|control(?!led)|coordin|step rate|injury|foot muscles/i, endur: /endurance|interval/i, stretch: /stretch/i, stretch_loaded: /stretch|resist|strength|eccentric/i, mobil_self: /mobil|stretch/i, range: /mobil|stretch/i, relax: /relax|mindful|cognitive|breath|biofeedback/i, breathing: /breath|respirat|inspirat/i, walk: /walk|aerobic|physical activity|exercise/i, aerobic: /aerobic|interval|endurance|cardio(?!pulm)|exercise/i, pelvicfloor: /pelvic floor/i };
const LIFTS = ['Resistance training prescription for muscle strength and hypertrophy in healthy adults: a systematic review and Bayesian network meta-analysis, 2023', 'https://pubmed.ncbi.nlm.nih.gov/37414459/'], REACHES = ['Chronic effects of stretching on range of motion with consideration of potential moderating variables: A systematic review with meta-analysis, 2024', 'https://pubmed.ncbi.nlm.nih.gov/37301370/'], LASTS = ['Effectiveness of High-Intensity Interval Training (HIT) and Continuous Endurance Training for VO2max Improvements: A Systematic Review and Meta-Analysis of Controlled Trials, 2015', 'https://pubmed.ncbi.nlm.nih.gov/26243014/'], HOLDS = ['Isometric training and long-term adaptations: Effects of muscle length, intensity, and intent: A systematic review, 2019', 'https://pubmed.ncbi.nlm.nih.gov/30580468/'], WALKS = ['The effect of walking on fitness, fatness and resting blood pressure: a meta-analysis of randomised, controlled trials, 2007', 'https://pubmed.ncbi.nlm.nih.gov/17275896/'];
const INGENERAL = (k, w) => k.startsWith('s.') && ['strong_slow', 'strong_light', 'stretch_loaded', 'eccentric'].includes(w) ? LIFTS : k.startsWith('s.') && w === 'hold' ? HOLDS : k === 'a.base' && w === 'walk' ? WALKS : k.startsWith('m.') && w === 'stretch' ? REACHES : ['a.base', 'a.max'].includes(k) && ['aerobic', 'interval'].includes(w) ? LASTS : null;
function buildGrade(k, c, w) { const s = (c.src || []).find(x => TRAINS.test(x[0]) && !MEASURE.test(x[0]) && ABOUT[w]?.test(x[0])); if (s) return { ev: c.ev || 'moderate', src: s }; const g = INGENERAL(k, w); return { ev: !g ? 'expert' : k[0] === 'm' && c.ev === 'strong' ? 'moderate' : c.ev || 'moderate', src: g }; }
// The grade of a treatment against a problem was written down with the list, and the studies of a problem are about many things: how common it is, how it is found, what helps. Only one that is about this very treatment, or a guideline on what to do about the problem, is proof for the line.
// Without one the line keeps its size and its grade in the sums, but the screen says "well known" or "likely" and never "shown in people".
const ACT = 'exercis|training|rehabilit|physical therap|physiotherap|', ONWAY = {}; for (const l of `
strong_slow strong_light hold eccentric endur stretch_loaded;resist|strength|isometr|eccentric|nordic|loading;1
power;plyometr|power|jump;1
control;balance|propriocep|neuromuscular|coordinat|stabili[sz]ation;1
range stretch mobil_self;stretch|mobili[sz]|range of motion;1
walk aerobic interval;walk|aerobic|cardiovascular exerc|physical activity|interval;1
mobil_hands manip;manual|manip|mobili[sz]ation|chiropract|physical therap|physiotherap
press massage_hands;massage|manual|roller|trigger point
needle;needl|acupunct
nerve_glide;neural|neurodyn|nerve gli|mobili[sz]ation
direction;mckenzie|directional
traction;traction
load_less load_plan rest_short life:load_jump;load|activity modif|return to|graded|pacing|\\brest\\b|progressive
protect brace night_splint tape insole life:shoes;brac(e|ing)|splint|orthos|orthot|\\bcast|\\bboot|immobil|taping|\\btape|insole|compression|collar|crutch|footwear|shoe
heat cold;heat|\\bcold\\b|cryo|cooling
breathing;breath|respirat|inspirat
relax life:stress life:mood;relax|mindful|stress|cognitive|biofeedback|psycholog|behavio
setup life:sitting life:job;ergonom|workplace|\\bdesk|postur|sitting|sedentary|technique
teach life:fear;educat|advice|reassur|asymptomatic|benign|natural history|self-manage|neuroscience|wait and see
talk;cognitive|behavio|psycholog|psychother|mindful
pelvicfloor;pelvic floor
vestibular;vestibul|reposition|maneuver|manoeuvre
painkill antiinf;nsaid|anti-?inflamm|paracetamol|acetaminophen|ibuprofen|analges|medication|pharmacolog|\\bdrugs?\\b
injection;inject|corticosteroid|\\bblock|botulin|platelet
shockwave;shock ?wave
medicine;medicat|medicine|pharmacol|\\bdrugs?\\b|antibiotic|antiviral|metformin|statin|iron|vitamin|insulin|corticosteroid|prednis|immunosupp|biologic|anticoag|chemother|allopurinol|colchicine|triptan|levodopa|replacement therapy
surgery;(?<!non-?|non-surgical and )surg|arthroplast|(?<!non)operative|\\brepair|reconstruct|fixation|\\brelease|decompress|discectomy
watch;natural history|clinical course|prognos|untreated|wait and see|self-limit|benign|recovery
doctor emergency;red flag|delay|diagnos|screen|emergenc|manage|treat
c.fat;weight|diet|obes
life:sleep;sleep|insomn
life:energy;energy|protein|nutri|\\bdiet|vitamin
life:smoking life:alcohol;smok|tobacco|nicotin|alcohol`.trim().split('\n')) { const [k, w, act] = l.split(';'); for (const x of k.split(' ')) ONWAY[x] = new RegExp((act ? ACT : '') + w, 'i'); }
const GUIDE = /guideline|recommendations|consensus|(?<!load |weight )management|best practice|standards? of care|^(?!.*(versus|training|exercise)).*treatments? (of|for)\b/i, FINDS = /^(?!.*(manage|treat|rehab)).*(diagnos|classif|criteria|accuracy|screen|definition)|exercise recommend|physical activity|non-?(surgical|operative|pharmac)|exercise-driven/i, CANT = new Set(['surgery', 'injection', 'medicine', 'antiinf', 'painkill']), PILL = new Set(['medicine', 'antiinf', 'painkill']), MOVES = /physical therap|physiotherap|exercise|rehabilit|^guidelines on the prevention/i, PILLS = /(?<!non-?)pharmacolog|antirheumatic|\bdrugs?\b|vitamin|inject|antibiotic|immunosupp|(?<!non-?)surgical/i;
// The study of the problem c that is about the treatment w, or null. "An injection added to exercise" tested the injection. A guideline "without surgery" says nothing for the operation.
const onLine = (c, w) => { const l = (c?.src || []).filter(x => x?.[1]), r = ONWAY[w]; return r && l.find(x => r.test(x[0].replace(/\b(added to|in addition to|on top of) .*/i, '')) && !(CANT.has(w) && /prevalence|incidence/i.test(x[0]))) || l.find(x => GUIDE.test(x[0]) && !(CANT.has(w) ? MOVES : PILLS).test(x[0]) && !(w !== 'surgery' && /surgery/i.test(x[0])) && !(PILL.has(w) && /non-?pharmac/i.test(x[0])) && !(FINDS.test(x[0]) && (CANT.has(w) || !/non-?(surgical|operative|pharmac)/i.test(x[0])))) || null; };
// How a line is said: its own grade when a study about it stands there, else "known" or "likely". Anything weaker than that says so itself.
const graded = e => e.src?.[1] || !['strong', 'moderate'].includes(e.ev) ? e.ev : e.ev === 'strong' ? 'known' : 'likely';
// What a problem does to a part, as a push on that part's strength (m), its load (o) or a system.
const HOW = { weak: ['m', -1], lessuse: ['m', -.6], numb: ['m', -.3], overload: ['o', 1], sore: ['o', .5], tight: ['o', .5] };
const SYS = { balance: 'b.single', sleep: 'r.sleep', energy: 'r.fuel', fitness: 'a.base', heart: 'a.base', heart_vessels: 'a.base', heart_lungs: 'a.base', mood: 'mood', recovery: 'recovery', bone: 't.bone', bone_strength: 't.bone', stress: 'r.stress' };
// Moving a joint: the ability its stiffness takes away.
const JCAP = { glenohumeral: ['m.overhead', 'm.shout'], hip: ['m.hipflex', 'm.hipin'], knee: ['m.kneebend'], tibiofemoral: ['m.kneebend'], talocrural: ['m.ankle'], ankle: ['m.ankle'], lumbar: ['m.lumbar'], thoracic_spine: ['m.thorext', 'm.thorrot'], thoracic: ['m.thorext', 'm.thorrot'], cervical_facet: ['m.neckturn'], cervical: ['m.neckturn'], wrist: ['m.wrist'], first_mtp: ['m.bigtoe'], mtp1: ['m.bigtoe'], costovertebral: ['m.thorrot'], thoracic_facet: ['m.thorext', 'm.thorrot'], lumbar_facet: ['m.lumbar'], upper_cervical: ['m.neckturn'], atlantoaxial: ['m.neckturn'], big_toe: ['m.bigtoe'], temporomandibular: ['m.jaw'], tmj: ['m.jaw'], elbow: [], patellofemoral: ['m.kneebend'] };
// Abilities that the computer body splits over muscles (J), so one weak muscle takes its real share off the ability.
const CAPJ = { 's.hipext': 'hip_ext', 's.hipflex': 'hip_flex', 's.hipabd': 'hip_abd', 's.hipadd': 'hip_add', 's.hiprot': 'hip_out', 's.kneeext': 'knee_ext', 's.kneeflex': 'knee_flex', 's.calf': 'ankle_down', 's.shin': 'ankle_up', 's.footarch': 'arch', 's.ankleside': 'foot_out', 's.trunkext': 'trunk_ext', 's.trunkflex': 'trunk_flex', 's.trunkside': 'trunk_side', 's.trunkrot': 'trunk_turn', 's.shabd': 'sh_side', 's.press': 'sh_front', 's.pull': 'sh_down', 's.cuffout': 'sh_out', 's.cuffin': 'sh_in', 's.elbflex': 'elb_flex', 's.elbext': 'elb_ext', 's.grip': 'grip', 's.wrist': 'wr_ext', 's.breath': 'breathe', 's.row': 'blade_back', 's.neck': 'neck_back' };
// Who gets a problem more often than others, from the risk list of each problem. As a thing one can ask about, as the people it means, and, where the big picture has it already under another name, that name (-1: the other end of it).
const RISK = {}; for (const l of `
wh.runner;Running a lot;people who run a lot
wh.jumper;Jumping a lot;people who jump a lot
wh.thrower;Throwing or overhead sport;people who throw or play overhead
wh.swimmer;Swimming a lot;swimmers
wh.climber;Climbing;climbers
wh.lifter;Lifting weights often;people who lift weights
wh.cyclist;Cycling a lot;people who cycle a lot
wh.racket;Racket sports and golf;racket and golf players
wh.dancer;Dancing and gymnastics;dancers and gymnasts
wh.kicker;Football, hockey and other sports with quick turns;football and hockey players
wh.contact;Contact sports;people in contact sports
wh.rower;Rowing;rowers
wh.desk;;people at a desk most of the day;life:sitting;-1
wh.manual;Heavy manual work;people with heavy manual work
wh.kneeler;Working on your knees;people who work on their knees
wh.stander;Standing all day;people who stand all day
wh.hands;Working with your hands all day;people who work with their hands all day
wh.vibrate;Vibrating tools;people who use vibrating tools
wh.driver;;people who drive for a living;life:job;-1
wh.parent;Lifting a small child every day;people who lift a small child every day
wh.inactive;Hardly moving;people who hardly move
wh.wheelchair;Using a wheelchair or crutches;people who use a wheelchair or crutches
ge.tired;Being very tired for weeks;people who are very tired for weeks
ge.sleepbad;;people who sleep badly;life:sleep;-1
ge.stress;;people under a lot of stress;life:stress;-1
ge.family;A close relative who has it;people with a close relative who has it
ge.cancer;Cancer, now or before;people who have or had cancer
ge.diabetes;Diabetes;people with diabetes
ge.thyroid;A slow thyroid;people with thyroid disease
ge.gout;Gout before;people who had gout before
ge.thinbones;;people with thin bones;t.bone;-1
ge.steroid;Steroid tablets for months;people who took steroid tablets for months
ge.statin;Statin tablets;people who take statin tablets
ge.antibiotic;A quinolone antibiotic;people who took a quinolone antibiotic lately
ge.thinner;Blood thinners;people who take blood thinners
ge.clot;A blood clot before, or lying still for long;people who had a clot, or lay or travelled for long
ge.pregnant;Pregnancy;pregnant people
ge.postbirth;A birth in the last year;people who gave birth in the last year
ge.menopause;;people around menopause;life:menopause;1
ge.heavy;;people in a larger body;c.fat;-1
ge.smoke;;people who smoke;life:smoking;-1
ge.badeating;;people who eat much less than they need;life:energy;-1
ge.missedperiods;Periods that have stopped;people whose periods stopped
ge.rash;Psoriasis;people with psoriasis
ge.bowel;Bowel disease;people with bowel disease
ge.eye;A red, painful eye before;people who had a red, painful eye
ge.unsteady;Unsteady walking;people who are unsteady when they walk
ge.weightloss;Losing weight without trying;people who lose weight without trying
ge.nightsweat;Night sweats;people with night sweats
on.surgery;An operation there;people after an operation
on.stopped;Weeks of rest or a cast;people after weeks of rest or a cast
on.birth;Pregnancy or birth;people after pregnancy or birth
on.child;Trouble there since childhood;people who have had it since childhood
on.ill;An infection or illness before;people after an infection or illness
on.fall;A fall, a blow or an accident;people after a fall, a blow or an accident
on.injection;An injection near it;people after an injection near it
si.hyper;Joints that bend very far;people with joints that bend very far
ti.before;Having had it before;people who had it before`.trim().split('\n')) { const [k, n, who, to, g] = l.split(';'); RISK[k] = { n, who, to: to || k, g: +g || 1 }; }
const times = x => x >= 4 ? 'many times more often' : x >= 2.6 ? 'about 3 times as often' : x >= 1.75 ? 'about twice as often' : x >= 1.25 ? 'a bit more often' : x <= .4 ? 'much less often' : x <= .8 ? 'less often' : '';
const whoIs = (k, c) => c?.w?.[k] ? 'people after ' + c.w[k] : RISK[k]?.who || ''; // c.w: an injection into that joint for one problem, a vaccine for another
// ---------- what the page of a problem says itself ----------
// The name, the cause text and the signs of a problem often name a habit that no study line has. Then the lists are not silent, and nobody may say that they are.
// cause: the name or the cause text says it brings the problem on: a line that is asked about and shown. sign: people with it often have this too, or feel it more then: said, but not as a cause. avoid: it stands under what to leave out.
// None of these has a size: nobody measured it here, and the screen says so.
const HABIT = {
  'life:stress': { cause: /\bstress\b(?! (crack|fract|injur))|\bstressed\b(?! a\b)|\banxiety\b|\bworry\b(?! about)/i, sign: [['ti.stress', 'Many people with it feel it more in stressful weeks.'], ['ge.stress', 'Many people with it also have a lot of stress or a low mood. Which came first is not known.']] },
  'life:sleep': { cause: /\b(poor|little|lack of|less|broken) sleep\b|with bad sleep|\bsleeps too little|\bsleeping well\b|(?<!deep )\bsleep,|\bsleep and less stress/i, sign: [['ge.sleepbad', 'Many people with it also sleep badly. It can be the sore part that wakes them, so this is not proof that bad sleep brought it on.']] },
  'life:sitting': { cause: /\b(long|hard|after|from|and) sitting\b(?! up)|\bsitting (on|presses|brings)|\bsits a lot|\byou( stand or)? sit\b|\bone position\b|\bsitting still\b|\bdesk\b/i, not: /^Short sits|opens it/, sign: [['wo.sit', 'Many people with it feel it more when they sit for long. That does not mean that sitting brought it on.']], avoid: /\bsitting\b/i },
  'life:alcohol': { cause: /\balcohol\b|heavy drinking|years of drinking/i, avoid: /\balcohol\b|\bbeer\b|\bwine\b/i }, 'life:smoking': { cause: /\bsmok/i, avoid: /\bsmok|\bnicotine\b/i },
  'life:load_jump': { cause: /\bjump in (training|running|kilometres|load)|\bthan (it|they|you) (was|were|is|are) (ready for|used to)|piled on too fast/i }, 'life:mood': { cause: /\bmood\b/i }, 'life:fear': { cause: /\bfear of moving/i }, 'c.fat': { cause: /\b(extra|belly) weight\b|\bor weight than\b/i },
  // Treatments and sports: the page of a problem often says to leave them out. "I have not looked at this pair" would be untrue then, and massage on a fresh deep bruise is worth knowing.
  heat: { avoid: /\bheat packs?\b|, heat\b|\bheat or\b|hot baths|heating pads/i }, cold: { avoid: /^ice (on|baths)|, ice or|cold water/i }, press: { avoid: /massag|\brolling\b/i }, massage_hands: { avoid: /massag/i }, stretch: { avoid: /stretch(?!$)|stretches$/i }, manip: { avoid: /\bthrusts?\b(?! back)|manipulation|cracking your neck/i },
  walk: { avoid: /\bwalk(s|ing)\b(?! (feels|it off|and hopping|uphill))|\brace walking/i }, injection: { avoid: /\binjections?\b/i }, antiinf: { avoid: /anti-inflammatory/i }, painkill: { avoid: /\bpainkillers?\b/i }, brace: { avoid: /\bcollar\b|\bbrace\b/i }, rest_short: { avoid: /\bbed rest\b|\bin bed\b|^resting (because|for|until|the (arm|leg)|instead)/i }, strong_slow: { avoid: /\bheavy (lift|curl|load|press|bench|pull|row|deadlift|squat|sit-ups|weights|rowing)/i },
  'wh.lifter': { avoid: /\bheavy (lift|curl|load|press|bench|pull|row|deadlift|squat|weights)/i }, 'wh.runner': { avoid: /\brunning\b/i }, 'wh.jumper': { avoid: /\bjumping\b(?! up)/i }, 'wh.climber': { avoid: /\bclimbing\b/i }, 'wh.thrower': { avoid: /\bthrowing\b/i }, 'wh.swimmer': { avoid: /\bswimming\b/i }, 'wh.kneeler': { avoid: /\bkneeling\b/i },
  'life:warmup': { avoid: /warm-?up/i, says: /warm-?up/i }, 'life:hydration': { says: /\bdrinking enough|\bthirst\b/i, avoid: /drinking (too little|by the clock)|dehydrat/i }, 'life:menopause': { says: /menopause/i },
  // Named in the name itself. g: 1 where more of it goes with more of the problem.
  't.bone': { named: /\bthin bones\b/i }, 'ge.diabetes': { named: /\bdiabet/i, g: 1 }, 'ge.pregnant': { named: /\bpregnan/i, g: 1 },
};
// "Stopping all walking" stands under what to leave out, but it is not the walking that is to be left out.
const STAYS = /^(stopping|skipping|giving up|dropping|leaving|only|relying|treating it only|ignoring|avoiding|missing|holding|fear|waiting|walking as your only)\b|\bwithout\b|\balone\b|\bbecause\b.*\bfine\b|\bfear\b/i;
// What the page of c says about the habit k: { how, say } or null. The cause is told in the page's own words.
function pageSays(c, k) {
  const h = HABIT[k], why = String(c?.why || '').split(/(?<=[.!?])\s+/), line = !h || !c ? null : (h.cause || h.named)?.test(c.n) ? c.n : h.cause && why.find(x => h.cause.test(x) && !h.not?.test(x)); if (!h || !c) return null;
  if (line) return { how: 'cause', say: line === c.n ? 'Its name on my list says so.' : `Its page says: “${line}”` }; const s = (h.sign || []).find(([f]) => c.f?.[f] >= .4), l = h.avoid ? (c.avoid || []).filter(x => h.avoid.test(x)) : [], a = l.find(x => !STAYS.test(x)), m = h.says && why.find(x => h.says.test(x));
  return a ? { how: 'avoid', say: `Its page names this among what to leave out: “${a}”.` } : s ? { how: 'sign', say: s[1] } : m ? { how: 'says', say: `Its page says: “${m}”` } : l.length ? { how: 'says', say: `Its page warns about this: “${l[0]}”.` } : null;
}
// What the feeling in the foot is good for, and where each of these nerves feels.
const FEELS = { sural: ['b.single', 'b.moving'], saphenous: ['b.single', 'b.moving'], plantar: ['b.single', 'b.moving'] }, FEELAT = { sural: 'the outer ankle and the side of the foot', saphenous: 'the inner shin and the inner ankle', plantar: 'the sole of the foot' };
// Muscles whose place on the body a goal can carry in its name.
const NAMEDIN = { jaw: /\bjaw\b/i, neck: /\bneck\b/i, levator_scapulae: /\bneck\b/i, upper_trap: /\bneck\b/i };
// Which problems a goal is about, so that the two are not strangers to each other when somebody asks.
const GOALOF = {}; for (const l of `
g_bp_lower;x:high_blood_pressure
g_sugar_steady g_diabetes_avoid;ge.diabetes
g_back_ankle;an_sprain_mild an_sprain_severe an_sprain_medial an_sprain_high
g_back_acl;kn_acl_new kn_acl_part kn_acl_old kn_after_acl kn_after_acl_late
g_back_backpain;lb_acute lb_long lb_flex lb_ext lb_sens lb_strain_es
g_back_achilles;an_ach_mid an_ach_early an_ach_insert an_ach_paratenon
g_back_kneecap_tendon;kn_pat_ten kn_pat_ten_new
g_back_hamstring;th_ham_strain1 th_ham_strain2 th_ham_strain3 th_ham_again
g_back_stressbone;ft_mt_stress sn_tib_stress sn_fib_stress an_medmal_stress ft_calc_stress ft_nav_stress ft_cuboid_stress an_talus_stress th_fem_stress hp_neck_stress hp_pubic_stress lb_sacral_stress kn_stress
g_back_birth g_back_birth_run;gb_postbirth hp_floor_birth lb_postbirth
g_back_belly_op;be_scarhernia be_groinhernia be_navel
g_back_hip_new;hp_new_early hp_new_weak
g_back_knee_new;kn_after_tkr kn_after_tkr_pain
g_back_cuff_op;sh_stiff_after_op sh_cuff_full_wear sh_cuff_full_injury
g_back_heart;gb_heart_attack
g_back_long_illness;gb_bedrest gb_convalesce gb_postviral
g_back_cancer;gb_cancer_after
g_back_wrist;wr_radius_break wr_radius_after
g_jaw_open;hd_jaw_lock hd_jaw_muscle hd_jaw_click
g_neck_shoulders_loose;gb_stress_tension nk_desk nk_ordinary_long hd_tension_some hd_tension_daily
g_pelvicfloor_strong;hp_floor_leak
g_shoulder_steady;sh_instab_multi
g_hypermobile_control;gb_hypermobile
g_bones_strong;gb_osteoporosis
g_no_falls;gb_falls
g_menopause_feel g_meno_body;gb_menopause
g_sleep_better;gb_badsleep
g_mood_lift;gb_depress
g_muscle_keep60;gb_sarcopenia
g_independent_80;gb_frail gb_sarcopenia
g_desk_day g_sit_less_stiff;gb_stillness nk_desk
g_pregnancy_fit;gb_preg_aches`.trim().split('\n')) { const [g, i] = l.split(';'); for (const k of g.split(' ')) (GOALOF[k] ||= []).push(...i.split(' ').map(x => x.startsWith('x:') ? x.replace(/_/g, ' ') : x)); }
// A joint and the problems in it. The lists have many names for the parts of one joint.
const JNEAR = { knee: 'knee', shoulder: 'shoulder', hip: 'hip', ankle: 'ankle', low_back: 'lowback', neck: 'neck', upper_back: 'upperback', elbow: 'elbow', wrist: 'wrist', midfoot: 'foot' }, JIN = [[/^(knee|tibiofem|patellofem|kneecap)/, 'knee'], [/^(glenohum|shoulder)/, 'shoulder'], [/^hip/, 'hip'], [/^(ankle|taloc|subtalar)/, 'ankle'], [/^(lumb|sacroil)/, 'low_back'], [/^(cerv|neck|atlanto|c2c3|upper_cerv)/, 'neck'], [/^(thoracic|costov|costot)/, 'upper_back'], [/^elbow/, 'elbow'], [/^(wrist|radioulnar|carpo|stt|carpal)/, 'wrist'], [/^(midfoot|tarso|navic|talonav|calcaneoc)/, 'midfoot'], [/^(acromio|sternoc)/, 'collarbone'], [/^scapulo/, 'blade']], jointOf = s => JIN.find(([re]) => re.test(s))?.[1];
// Studies on a habit and a problem that no other list has. PubMed, December 2026.
const STUDIES = [
  // Hips and back pain. 8 trials, 508 people: 0.66 of 10 points less pain at first, nothing later, very low certainty. Ceballos-Laita 2023, 10.1016/j.bjpt.2023.100502. 24 studies that looked once found the side hip muscle weaker in people with back pain, not which came first. Sadler 2019, 10.1186/s12891-019-2833-4
  ['s.hipabd', ['lb_long', 'lb_repeat'], .1, -1, 'weak', 'In 8 studies with 508 people, hip training took a little off back pain for a while. Later on there was no gain. Nobody has shown that weak hips start it.', ['The effectiveness of hip interventions in patients with low-back pain: a systematic review and meta-analysis, 2023', 'https://doi.org/10.1016/j.bjpt.2023.100502']],
  ['s.hipext', ['lb_long', 'lb_repeat'], .1, -1, 'weak', 'In 8 studies with 508 people, hip training took a little off back pain for a while. Later on there was no gain. Nobody has shown that weak hips start it.', ['The effectiveness of hip interventions in patients with low-back pain: a systematic review and meta-analysis, 2023', 'https://doi.org/10.1016/j.bjpt.2023.100502']],
  // 724 people with gout: 1.36 times as likely after more than 1 to 2 drinks, 1.51 times after more than 2 to 4. Neogi 2014, 10.1016/j.amjmed.2013.12.019
  ['life:alcohol', ['ft_gout', 'kn_gout', 'gb_gout_many'], .16, -1, 'moderate', 'In 724 people with gout, an attack was about one and a half times as likely in the day after three or four drinks.', ['Alcohol quantity and type on risk of recurrent gout attacks, 2014', 'https://doi.org/10.1016/j.amjmed.2013.12.019']],
  // 36 trials: 5.5 points lower in people who had six or more drinks a day and halved it, no clear change at two or fewer. Roerecke 2017, 10.1016/S2468-2667(17)30003-8
  ['life:alcohol', ['x:high blood pressure'], .2, -1, 'strong', 'Drinking less lowered blood pressure in people who had more than two drinks a day. In those who drank less than that, it changed little.', ['The effect of a reduction in alcohol consumption on blood pressure, 2017', 'https://doi.org/10.1016/S2468-2667(17)30003-8']],
  // Nerve damage in 46 of 100 people who drank heavily for years; the total amount counts most. Julian 2019, 10.1007/s00415-018-9123-1
  ['life:alcohol', ['nv_alcohol'], .6, -1, 'strong', 'Of 100 people who drink heavily for years, about 46 have damage to these nerves when it is measured. How much they drank in all counts most.', ['Alcohol-related peripheral neuropathy: a systematic review and meta-analysis, 2019', 'https://doi.org/10.1007/s00415-018-9123-1']],
  // 5,159 people over two years: 10 of 100 points more stress went with 6 percent more headache days, 4 percent for migraine. Schramm 2015, 10.1177/0333102414563087
  ['life:stress', ['hd_tension_some', 'hd_tension_daily', 'hd_migraine'], .12, -1, 'moderate', 'In 5,159 people, more stress went with more days of headache. Ten points more on a stress scale to 100 went with 4 to 6 percent more days.', ['The association between stress and headache: a longitudinal population-based study, 2015', 'https://doi.org/10.1177/0333102414563087']],
  // Odds 2.07 with stress, from three studies that looked once, low certainty. Chemelo 2020, 10.3389/fneur.2020.590779
  ['life:stress', ['hd_grind'], .28, -1, 'weak', 'People under stress grind their teeth about twice as often. These studies looked only once, so which came first is open.', ['Is There Association Between Stress and Bruxism? A Systematic Review and Meta-Analysis, 2020', 'https://doi.org/10.3389/fneur.2020.590779']],
];
// ---------- how fast a problem needs care, and what may be said before it ----------
// One place decides this for the list, the page of a problem and the big picture. No rule means no: what nobody has looked at is not shown as safe before care.
const speed = c => c?.urgent === 3 ? 4 : c?.urgent === 2 ? c.today ? 3 : 2 : c?.urgent === 1 ? 1 : 0; // 4 now, 3 today, 2 within days, 1 in the coming weeks, 0 no hurry
const LATER = 'Only once a doctor has seen it.', BYDOC = new Set(['surgery', 'medicine', 'injection', 'protect']);
// May this way be shown as help? now: yes. later: only once a doctor has seen it. '': not at all. m: the texts of the problem. Waiting is never help for what needs a doctor soon, and "movement is safe" is not said before one has seen it.
const when = (c, m, w) => { const s = speed(c), no = m?.not_yet?.includes(w); return s >= 3 ? no || ['watch', 'emergency', 'doctor'].includes(w) || !(m?.ok || BYDOC.has(w)) ? '' : 'later' : no || s === 2 && ['watch', 'teach'].includes(w) ? ['watch', 'rest_short', 'emergency'].includes(w) ? '' : 'later' : 'now'; };
function make(D) {
  const held = new Set(), N = new Map(), out = new Map(), inn = new Map(), grp = s => D.groups[s.replace(/^(mus|ten):/, '')], C = Object.fromEntries(D.list.map(c => [c.id, c])), WAY = D.ways || {};
  const as = id => SAME[id] || id, many = g => /\bmuscles\b|muscle and/.test(D.names[g]), yours = g => `your ${D.names[g]}`; // as: every name of a thing leads to the one that stayed
  const node = (id, n, k, good = 1, src) => { if (as(id) === id && !N.has(id)) N.set(id, { id, n, k, good, ...(src ? { src } : {}) }); return as(id); };
  // a pushes b: s 0 to 1, g +1 more of b, -1 less of b
  // Thin proof is often too rosy, and what comes from small studies shrinks when it is studied again: it never counts as a large effect.
  const put = (a, b, s, g, ev, from, say, src, both, main) => { a = as(a); b = as(b); if (ev === 'weak' && from !== 'goal' && from !== 'cap') s = Math.min(s, .45); if (!N.has(a) || !N.has(b) || a === b || !(s > 0) && ev !== 'against') return; const e = { a, b, s: Math.min(.95, s), g: Math.sign(g), ev, from, say: say || '', src: src || null, ...(both ? { both } : {}), ...(main ? { main } : {}) }; (out.get(a) || out.set(a, []).get(a)).push(e); (inn.get(b) || inn.set(b, []).get(b)).push(e); };
  for (const c of D.list) node(c.id, c.n, 'issue', -1, c.src).length && Object.assign(N.get(c.id), { who: c.who, area: c.area, urgent: c.urgent }); for (const g in D.names) { node('m:' + g, D.names[g], 'muscle', 1); node('o:' + g, D.names[g], 'load', -1); }
  for (const k in D.caps) node(k, CAPNAME[k] || D.caps[k].n, 'cap', 1, D.caps[k].src); for (const k in LIFE) node(k, LIFE[k], 'life', 1); for (const k in OUT) node(k, OUT[k][0], 'out', OUT[k][1]); for (const k in WAY) node(k, WAY[k], 'way', 1); for (const g of D.goals) node(g.id, g.n, 'goal', 1, g.src); for (const k in D.nerves) node('nrv:' + k, D.nerves[k].n, 'nerve', 1); for (const k in JOINT) node('jnt:' + k, JOINT[k], 'joint', -1);
  // ---- anatomy and the computer body
  const seen = new Set(D.phys.E0 || []); // who steps in here is known from people with a hurt nerve, not from the computer body
  for (const g in D.phys.W) for (const [h, pts, task] of D.phys.W[g]) put('m:' + g, 'o:' + h, pts / 100, -1, seen.has(g) ? 'expert' : 'model', 'phys', seen.has(g) ? `When ${yours(g)} ${many(g) ? 'are' : 'is'} weak, ${yours(h)} ${many(h) ? 'step' : 'steps'} in (${task}).` : `When ${yours(g)} ${many(g) ? 'have' : 'has'} only half the strength, ${yours(h)} ${many(h) ? 'work' : 'works'} harder: ${pts} more, where 100 is all ${many(h) ? 'they have' : 'it has'} (${task}).`);
  for (const k in CAPJ) { const j = D.phys.J[CAPJ[k]]; if (!j || !D.caps[k]) continue; for (const g in j.g) if (j.g[g] >= 8) { put('m:' + g, k, j.g[g] / 100, 1, j.est ? 'expert' : 'model', 'phys', `About ${j.g[g]} of every 100 parts of this force come from ${yours(g)}.`); put(k, 'm:' + g, Math.min(.8, .3 + j.g[g] / 150), 1, 'strong', 'train', `Training this builds ${yours(g)}.`); } }
  for (const k in D.caps) if (!CAPJ[k] && /^[sept]\./.test(k)) for (const g of new Set((D.caps[k].main || []).map(grp).filter(Boolean))) { put('m:' + g, k, .4, 1, 'expert', 'cap', `${cap(yours(g))} ${many(g) ? 'do' : 'does'} part of this work.`); put(k, 'm:' + g, .5, 1, 'strong', 'train', `Training this builds ${yours(g)}.`); }
  for (const k in D.nerves) { const v = D.nerves[k]; for (const g of v.m || []) put('nrv:' + k, 'm:' + g, .6, 1, 'strong', 'nerve', `This nerve switches on ${yours(g)}.`); if (v.up) put('nrv:' + v.up, 'nrv:' + k, .7, 1, 'strong', 'nerve', `The ${D.nerves[k].n[0].toLowerCase() + D.nerves[k].n.slice(1)} branches off it.`); }
  const nerves = t => { const k = t.slice(4); return D.nerves[k] ? [[k, 1]] : NAS[k] ? NAS[k].map(x => [x, .8]) : (ROOTOF[k] || []).map(x => [x, .6]); };
  // ---- what each problem does to the rest, what it is made of and what helps it
  for (const c of D.list) {
    for (const [t, how, s, ev] of c.knock || []) {
      const h = HOW[how], g = grp(t), k = t.slice(4); if (how === 'raises') { if (N.has(t)) put(c.id, t, s, 1, ev, 'list'); continue; } if (h && g) { put(c.id, h[0] + ':' + g, s * Math.abs(h[1]), h[1], ev, 'list'); continue; }
      if (k === 'central_pain') put(c.id, 'pain', s, 1, ev, 'list', 'The alarm system for pain can become more sensitive.'); else if (t.startsWith('sys:')) put(c.id, SYS[k], s, -1, ev, 'list');
      if (t.startsWith('jnt:')) { if (how === 'stiff') for (const q of JCAP[k] || []) put(c.id, q, s * .8, -1, ev, 'list'); if (JLOAD[how] && JAS[k]) put(c.id, 'jnt:' + JAS[k], s * JLOAD[how], 1, ev, 'list'); } if (t.startsWith('nrv:')) for (const [n, w] of nerves(t)) put(c.id, 'nrv:' + n, s * w, -1, ev, 'list');
    }
    if (c.kind === 'nerve') for (const t of c.st || []) if (t.startsWith('nrv:')) for (const [n, w] of nerves(t)) put(c.id, 'nrv:' + n, .4 * w, -1, 'moderate', 'list');
    if (['tendon', 'muscle', 'fascia', 'bursa'].includes(c.kind)) { const l = [...new Set((c.st || []).map(grp).filter(Boolean))].slice(0, 2); for (const g of l) put('o:' + g, c.id, .3 / l.length, 1, 'expert', 'load', `More load than it is ready for can stir this up.`); }
    for (const [w, s, ev] of c.helps || []) { const t = s > 0 && ev !== 'against' ? when(c, c, w) : 'now'; if (t === 'now') put(w, c.id, Math.abs(s), s > 0 ? -1 : 1, ev, 'helps', '', onLine(c, w)); else if (t) { put(w, c.id, s, -1, ev, 'helps', LATER, onLine(c, w)); const e = out.get(as(w))?.at(-1); if (e?.b === c.id) e.after = 1; } else held.add(as(w) + '>' + c.id); }
  }
  // ---- abilities, goals, studies
  // How trainable: the usual gain, measured in the steps between one level and the next. 8 percent is much for fitness and little for grip.
  const gain = c => { const p = c.gain?.pct, n = c.norm?.m?.['18-39'], st = n && Math.abs(n[3] - n[2]); return !p ? .4 : st ? Math.max(.1, Math.min(.8, .15 + .6 * (p / 100 * Math.abs(n[2]) / st))) : Math.min(.8, .2 + p / 60); };
  for (const k in D.caps) if (k !== 'r.fuel') { const c = D.caps[k], b = [...new Set((c.build || []).map(x => Array.isArray(x) ? x[0] : x))], w = c.gain?.weeks; for (const x of b) { const p = buildGrade(k, c, x); put(x, k, GAIN[k] || gain(c), 1, p.ev, 'cap', w ? `Usually shows after about ${w} weeks.` : '', p.src); } } // r.fuel: eating is not built by lifting
  for (const g of D.goals) { for (const q of g.needs) { const p = needGrade(g, q); put(q[0], g.id, Math.min(.9, q[2] * (.3 + q[1] * .15)), 1, p.ev, 'goal', '', p.src, 0, p.main); } for (const [t, x] of g.stirs || []) for (const i of D.condmap[t.replace(/^cond:/, '')] || [t]) put(g.id, i, Math.min(.6, Math.log(Math.max(1.05, x)) / Math.log(4)), 1, 'expert', 'goal', 'Training for this can stir it up when it goes up too fast.'); }
  const known = t => N.has(as(t)) ? [as(t)] : t.startsWith('mus:') && grp(t) ? ['o:' + grp(t)] : JAS[t.slice(4)] && t.startsWith('jnt:') ? ['jnt:' + JAS[t.slice(4)]] : /^[a-z]+[:.]/.test(t) && !/^nrv:/.test(t) ? [node(t, FACT[t] || D.vocab[t]?.t || D.vocab[t]?.n || cap(t.replace(/^[a-z]+[:.]/, '').replace(/_/g, ' ')), 'fact', -1)] : [];
  for (const l0 of D.links) { if (FIX[l0.id] === null) continue; const l = { ...l0, ...FIX[l0.id] }; for (const a of l.a.flatMap(known)) for (const b of l.b.flatMap(known)) { put(a, b, l.s, l.g, l.ev, l.id, l.say, l.src, l.both); if (l.both && l.ev !== 'against') put(b, a, l.s * .6, l.g, 'weak', l.id, l.say, l.src, 1); } }
  // ---- who gets it more often. Asked about and shown, but never a step on a longer path and never something to change first: "more often in" is not proof of a push.
  const RO = new Map(), RI = new Map(); for (const k in RISK) if (RISK[k].n && !D.list.every(c => c.risk?.[k] == null)) node(k, RISK[k].n, 'fact', -1);
  for (const c of D.list) for (const [k, x] of Object.entries(c.risk || {})) { const r = RISK[k], t = times(x); if (!r || !t || !N.has(as(r.to)) || as(r.to) === c.id) continue; const e = { a: as(r.to), b: c.id, s: Math.max(.1, Math.min(.6, .27 * Math.abs(Math.log2(x)))), g: r.g * (x > 1 ? 1 : -1), ev: 'expert', from: 'risk', say: `${cap(t)} in ${whoIs(k, c)}.`, src: null, x }; (RO.get(e.a) || RO.set(e.a, []).get(e.a)).push(e); (RI.get(c.id) || RI.set(c.id, []).get(c.id)).push(e); }
  for (const [a, l, s, g, ev, say, src] of STUDIES) for (const b of l) if (!(out.get(as(a)) || []).some(e => e.b === as(b) && e.ev !== 'against')) put(a, b, s, g, ev, 'study', say, src);
  // What the pages say themselves. Kept with the risk lists: never a step on a longer path and never something to change first, because nobody measured how much it does.
  for (const c of D.list) for (const k in HABIT) { if (!N.has(k) || pageSays(c, k)?.how !== 'cause' || (out.get(k) || []).some(e => e.b === c.id) || (RO.get(k) || []).some(e => e.b === c.id)) continue; const e = { a: k, b: c.id, s: .15, g: HABIT[k].g || -1, ev: 'expert', from: 'page', open: 1, say: pageSays(c, k).say, src: null }; (RO.get(k) || RO.set(k, []).get(k)).push(e); (RI.get(c.id) || RI.set(c.id, []).get(c.id)).push(e); }
  // The skin nerves of the foot switch on no muscle, but the feeling they carry helps you stand. With the sole numbed, people swayed a little more, most of all on one leg or with closed eyes. Meyer 2004, 10.1007/s00221-003-1804-y
  for (const k in FEELS) for (const q of FEELS[k]) if (N.has('nrv:' + k) && N.has(q)) { const e = { a: 'nrv:' + k, b: q, s: .15, g: 1, ev: 'expert', from: 'page', open: 1, say: `It carries feeling from ${FEELAT[k]}. That feeling helps you keep your balance.`, src: k === 'plantar' ? ['The role of plantar cutaneous sensation in unperturbed stance, 2004', 'https://doi.org/10.1007/s00221-003-1804-y'] : null }; (RO.get(e.a) || RO.set(e.a, []).get(e.a)).push(e); (RI.get(q) || RI.set(q, []).get(q)).push(e); }
  // ---- reading the graph
  // One line per pair that is joined: the strongest. Lines that were studied and don't hold are kept apart (myths).
  const best = l => { const m = new Map(); for (const e of l || []) { if (e.ev === 'against') continue; const k = e.a + '>' + e.b, o = m.get(k); if (!o || e.s * EV[e.ev] > o.s * EV[o.ev]) m.set(k, e); } return [...m.values()].sort((p, q) => q.s - p.s); };
  const O = new Map([...out].map(([k, l]) => [k, best(l)])), I = new Map([...inn].map(([k, l]) => [k, best(l)])), myths = id => [...(out.get(as(id)) || []), ...(inn.get(as(id)) || [])].filter(e => e.ev === 'against' && !(O.get(e.a) || []).some(q => q.b === e.b)); // not where another study did find something for this very pair
  // A line of the risk lists is only used where the studies and the rest have none for this pair.
  const plus = (l, r) => r ? [...l, ...r.filter(e => !l.some(q => q.a === e.a && q.b === e.b))] : l, risk = (a, b) => (RO.get(as(a)) || []).find(e => e.b === as(b)) || null;
  const kind = id => N.get(id)?.k, no = new Set([...out.values()].flat().filter(e => e.ev === 'against').map(e => e.a + '>' + e.b)), sure = (a, b) => no.has(a + '>' + b) && !(O.get(a) || []).some(e => e.b === b); // sure: studied, and it does not push it
  // Kinds of one trouble that studies put in one bag (nine kinds of back pain): one line of a study is one line, however many kinds it names.
  const kin = new Map(); for (const l of Object.values(D.condmap || {})) for (const i of l) for (const j of l) if (i !== j) (kin.get(i) || kin.set(i, new Set()).get(i)).add(j);
  const line = e => /^b\d+$/.test(e.from) ? e.from : e.b, rare = (id, age) => age && N.get(id)?.who?.[age] < .25; // rare: a problem hardly anyone of this age has
  // Which step may follow which. A goal is an end: being able to do something is not the same as training for it. A stronger muscle does not train its neighbour, only training does.
  // And nothing goes through a problem nobody said they have: "helps against X, and X would hurt Y" says nothing to someone without X.
  // One such problem may stand in between when the start is a problem too, and then the next thing is the end: longer chains of "could lead to" say nothing. Nor does a treatment that only comes up on the way.
  const may = (e, path, from, have) => !path.length || kind(e.a) !== 'way' && !(path.length > 1 && path.some(x => kind(x.b) === 'issue' && !have?.has(x.b))) && kind(e.a) !== 'goal' && !(e.from === 'train' && kind(path[0].a) !== 'way') && !(kind(e.a) === 'issue' && !have?.has(e.a) && kind(from) !== 'issue');
  // Everything one thing pushes, up to three steps on. Each step loses a third. Proof is the weakest step. o.have: the problems this person may really have.
  // The path that is shown always pushes the same way as the sum. mixed: it pushes both ways, and which one wins is not clear.
  function reach(from, o = {}) {
    from = as(from); const R = new Map(), max = o.steps || 3, go = (id, s, g, ev, path) => { for (const e of O.get(id) || []) { if (path.some(x => x.a === e.b) || e.b === from || !may(e, path, from, o.have) || path.length && kin.get(from)?.has(e.b) || rare(e.b, o.age) || o.skip?.(e, path)) continue; const v = s * e.s * (path.length ? .67 : 1), w = Math.min(ev, EV[e.ev]), sg = g * e.g, p = [...path, e]; if (v < .02) continue;
      if (!(path.length && sure(from, e.b))) { let r = R.get(e.b); if (!r) R.set(e.b, r = { id: e.b, up: 0, down: 0, best: {}, by: new Map() }); const key = line(p[0]) + '|' + sg; if (v > (r.by.get(key) || 0)) r.by.set(key, v); if (v > (r.best[sg]?.s || 0)) r.best[sg] = { s: v, path: p, ev: w, g: sg }; } if (p.length < max) go(e.b, v, sg, w, p); } }; go(from, 1, 1, 9, []);
    for (const r of R.values()) { for (const [k, v] of r.by) if (k.endsWith('|1')) r.up = 1 - (1 - r.up) * (1 - v); else r.down = 1 - (1 - r.down) * (1 - v); r.net = r.up - r.down; Object.assign(r, r.best[r.net < 0 ? -1 : 1] || r.best[r.net < 0 ? 1 : -1]); r.mixed = Math.min(r.up, r.down) > .08 && Math.abs(r.net) < Math.max(r.up, r.down) * .5; delete r.by; delete r.best; } return R;
  }
  // How one thing touches another: the net push, the main path and how solid it is.
  const push = (a, b, o) => reach(a, o).get(as(b)) || null;
  const DEG = s => (s = Math.abs(s)) >= .5 ? 'large' : s >= .25 ? 'medium' : s >= .1 ? 'small' : 'tiny';
  // What to change first. targets: [{ id, of, w }]: issues (as their likely causes with their chances) and goals. In what comes back, e is the size of the push, v the same with thin proof counting for less. Returns levers by what they do for all of them together.
  function levers(targets, o = {}) {
    const L = [], have = o.have || new Set(targets.filter(t => kind(as(t.id)) === 'issue').map(t => as(t.id))); for (const n of N.values()) { if (!['life', 'way', 'cap'].includes(n.k) || MEDICAL.has(n.id) || o.not?.(n)) continue; const R = reach(n.id, { steps: 2, have, age: o.age, skip: (e, path) => e.after || path.length && kind(e.a) === 'issue' && kind(e.b) === 'issue' }), hit = {}; let s = 0, bad = 0;
      for (const t of targets) { const r = R.get(as(t.id)); if (!r) continue; const v = r.net * (N.get(as(t.id)).good || 1) * t.w * SURE[r.ev]; const h = hit[t.of] ||= { of: t.of, v: 0, e: 0, r: null, top: 0 }; h.v += v; h.e += r.net * (N.get(as(t.id)).good || 1) * t.w; if (Math.abs(v) > h.top) { h.top = Math.abs(v); h.r = r; h.t = t.id; h.part = t.w; } }
      const l = Object.values(hit).filter(h => Math.abs(h.v) > .03); for (const h of l) h.v > 0 ? s += h.v : bad += h.v; if (s > 0) L.push({ id: n.id, n: n.n, k: n.k, s: s + bad, help: l.filter(h => h.v > 0).sort((a, b) => b.v - a.v), hurt: l.filter(h => h.v < 0), many: l.filter(h => h.v > 0).length }); }
    return L.sort((a, b) => b.s * (1 + .25 * (b.many - 1)) - a.s * (1 + .25 * (a.many - 1)));
  }
  // One muscle: who covers when it is weak, who leans on it, what weakens it, what needs it, which nerve runs it.
  function muscle(g) {
    const m = 'm:' + g, o = 'o:' + g, pick = (l, k) => l.filter(e => N.get(e.a).k === k || N.get(e.b).k === k), caps = (O.get(m) || []).filter(e => N.get(e.b).k === 'cap'), need = new Map(); for (const e of caps) for (const f of O.get(e.b) || []) if (N.get(f.b).k === 'goal') { const v = e.s * f.s; if (v > (need.get(f.b)?.s || 0)) need.set(f.b, { id: f.b, s: v, via: e.b }); }
    // Every problem that names this muscle, and every goal that does: not only those with a measured push or a measured ability between them.
    const l = D.list.filter(c => (c.st || []).some(s => grp(s) === g)).map(c => c.id), said = new Set([...pick(I.get(m) || [], 'issue').filter(e => e.g < 0).map(e => e.a), ...pick(O.get(o) || [], 'issue').map(e => e.b)]);
    for (const x of D.goals) if (!need.has(x.id) && (NAMEDIN[g]?.test(x.n) || (x.scope || []).some(s => grp(s) === g))) need.set(x.id, { id: x.id, s: 0, via: null });
    return { id: g, n: D.names[g], names: l.filter(i => !said.has(i)), covers: (O.get(m) || []).filter(e => N.get(e.b).k === 'load'), leans: (I.get(o) || []).filter(e => N.get(e.a).k === 'muscle'), does: caps, weakens: pick(I.get(m) || [], 'issue').filter(e => e.g < 0), nerve: pick(I.get(m) || [], 'nerve'), stirs: pick(O.get(o) || [], 'issue'), goals: [...need.values()].sort((a, b) => b.s - a.s) };
  }
  // ---- two things that belong together although no line says how one pushes the other
  // A muscle or a joint has hardly any line to a problem of its own. What is known stands elsewhere: in the abilities the muscle gives, what a study found about them, how much load it gets, and in the problem's own list of what it sits in.
  const inIt = (c, g) => (c.st || []).some(s => grp(s) === g), gives = g => (O.get('m:' + g) || []).filter(e => kind(e.b) === 'cap' && e.s >= .2), nots = (a, b) => [...out.values()].flat().find(e => e.ev === 'against' && e.a === a && e.b === b) || null;
  // In what comes back: k 'studied' (e: the line of a study that found nothing, via: the ability it looked at), 'load' (e: the line from too much load), 'sits', 'inside', 'near', 'part', 'about', 'cause', 'sign', 'avoid', 'says', 'serves'. No size in any of them.
  function bond(a0, b0) {
    const a = as(a0), b = as(b0), [p, x] = C[b] ? [a, b] : C[a] ? [b, a] : [null, null], r = [], goal = kind(a) === 'goal' ? a : kind(b) === 'goal' ? b : null, other = goal === a ? b : a;
    if (goal && GOALOF[goal]?.includes(other)) r.push({ k: 'about', goal, id: other }); if (goal && kind(other) === 'nerve' && serves(other.slice(4)).goals.includes(goal)) r.push({ k: 'serves', id: other, goal });
    if (goal && ['muscle', 'joint'].includes(kind(other)) && (D.goals.find(g => g.id === goal).scope || []).some(s => kind(other) === 'muscle' ? grp(s) === other.slice(2) : s.startsWith('jnt:') && jointOf(s.slice(4)) === other.slice(4))) r.push({ k: 'part', goal, id: other });
    if (!x) return r; const c = C[x], g = kind(p) === 'muscle' ? p.slice(2) : null, w = pageSays(c, p), j = p.startsWith('jnt:') && p.slice(4);
    if (g) { if (p === a) for (const e of gives(g)) if (sure(e.b, x)) { r.push({ k: 'studied', via: e.b, e: nots(e.b, x) }); break; } const o = p === a && (O.get('o:' + g) || []).find(e => e.b === x); if (o) r.push({ k: 'load', e: o }); if (inIt(c, g)) r.push({ k: 'sits', id: p, issue: x }); }
    if (kind(p) === 'cap') { const m = (I.get(p) || []).filter(e => kind(e.a) === 'muscle' && e.s >= .2 && inIt(c, e.a.slice(2))).map(e => e.a); if (m.length) r.push({ k: 'inside', id: p, issue: x, m }); }
    if (j) { if ((c.st || []).some(s => s.startsWith('jnt:') && jointOf(s.slice(4)) === j)) r.push({ k: 'sits', id: p, issue: x }); else if (JNEAR[j] === c.area) r.push({ k: 'near', id: p, issue: x }); }
    if (w) r.push({ k: w.how, id: p, issue: x, say: w.say }); return r;
  }
  // What helps against a problem, best first: only training a person can do, and only when it may be named before a doctor has seen it.
  const TRAIN = new Set(['strong_slow', 'strong_light', 'hold', 'eccentric', 'control', 'endur', 'pelvicfloor', 'stretch', 'range', 'mobil_self', 'walk', 'aerobic', 'balance']), trains = id => speed(C[as(id)]) > 2 ? null : (I.get(as(id)) || []).filter(e => e.g < 0 && !e.after && TRAIN.has(e.a)).sort((p, q) => q.s * SURE[EV[q.ev]] - p.s * SURE[EV[p.ev]])[0] || null;
  // What a nerve is needed for: the abilities of its muscles, and what the feeling it carries is good for. near: goals close by, for a skin nerve that no ability rests on.
  const NEARTO = { occipital: ['g_neck_shoulders_loose', 'g_neck_control', 'g_neck_turn', 'g_desk_day'], lateral_thigh_skin: ['g_walk_30', 'g_steps_7000', 'g_stand_shift'] };
  function serves(k) {
    const l = [k, ...Object.keys(D.nerves).filter(x => D.nerves[x].up === k)], m = [...new Set(l.flatMap(x => D.nerves[x]?.m || []))], c = new Map(); for (const g of m) for (const e of gives(g)) c.set(e.b, Math.max(c.get(e.b) || 0, e.s)); const feel = FEELS[k] || [], caps = [...[...c].sort((p, q) => q[1] - p[1]).map(x => x[0]).filter(x => !feel.includes(x)), ...feel];
    const rank = g => g.needs.reduce((s, [x, , w]) => s + (caps.includes(x) ? w * (c.get(x) || .4) : 0), 0) / g.needs.reduce((s, n) => s + n[2], 0), goals = D.goals.map(g => [g.id, rank(g)]).filter(x => x[1] > .12).sort((p, q) => q[1] - p[1]).map(x => x[0]); return { feel, caps, goals, near: goals.length ? [] : NEARTO[k] || [] };
  }
  // ---- saying it out loud. d or g: 1 more of it, -1 less of it
  const low = t => /^(Achilles|Baker|Morton|Osgood|Sever|Bell|Perthes|Raynaud|Charcot|Lyme|Paget|Parkinson|Hoffa|Bankart|Haglund|Freiberg|Dupuytren|Scheuermann|Tietze|Sj|[A-Z][A-Z0-9])/.test(t) ? t : t[0].toLowerCase() + t.slice(1);
  const OUTSAY = { pain: ['pain', 'turns pain up', 'turns pain down'], recovery: ['recovery', 'speeds up recovery', 'slows recovery down'], strength: ['strength', 'makes you stronger', 'costs strength'], tendon: ['tendon trouble', 'makes tendon trouble more likely', 'makes tendon trouble less likely'], flex: ['flexibility', 'makes you more flexible', 'makes you stiffer'], injury_risk: ['chance of getting hurt', 'raises the chance of getting hurt', 'lowers the chance of getting hurt'] };
  const goalSay = n => `“${n}”`;
  // A thing in a certain state: "stronger calf muscles", "less load on your knee joint", "sleeping badly". first: it stands at the start and does something to the next one.
  function state(id, d = 1, first) {
    const n = N.get(as(id)); if (!n) return ''; const t = low(n.n); if (first && n.k === 'goal') return `training for ${goalSay(n.n)}`; if (first && n.k === 'issue') return d > 0 ? t : `less of “${n.n}”`; switch (n.k) {
      case 'issue': return `“${n.n}” gets ${d > 0 ? 'more' : 'less'} likely`;
      case 'muscle': return `${d > 0 ? 'stronger' : 'weaker'} ${t}`; case 'load': return `${d > 0 ? 'more' : 'less'} load on your ${t}`; case 'joint': return `${d > 0 ? 'more' : 'less'} load on your ${t}`; case 'nerve': return d > 0 ? `${t} working well` : `trouble with the ${t}`;
      case 'cap': return n.id === 'c.fat' ? d > 0 ? t : 'more body weight' : n.id === 't.bone' ? d > 0 ? t : 'weaker bones' : `${d > 0 ? 'better' : 'poorer'} ${t}`; case 'life': return d > 0 ? t : LIFENO[n.id] || `less ${t}`; case 'way': return d > 0 ? t : `no ${t}`; case 'goal': return d > 0 ? `${goalSay(n.n)} gets closer` : `${goalSay(n.n)} gets harder`;
      case 'out': return `${n.id === 'injury_risk' ? d > 0 ? 'a higher' : 'a lower' : d > 0 ? 'more' : 'less'} ${OUTSAY[n.id][0]}`; default: return first && d > 0 ? t : `${t}${d > 0 ? '' : ' gets less likely'}`; }
  }
  // What a push does to it, without saying who pushes. by: the kind of thing that pushes.
  function does(id, g = 1, by) {
    const n = N.get(as(id)); if (!n) return ''; const t = low(n.n); switch (n.k) {
      case 'issue': return g > 0 ? `makes “${n.n}” more likely` : by === 'way' ? `helps against “${n.n}”` : `makes “${n.n}” less likely`; case 'muscle': return g > 0 ? by === 'nerve' ? `switches on your ${t}` : by === 'way' || by === 'cap' ? `builds your ${t}` : `keeps your ${t} strong` : `weakens your ${t}`; case 'load': case 'joint': return g > 0 ? `puts more load on your ${t}` : `takes load off your ${t}`;
      case 'nerve': return g > 0 ? `feeds the ${t}` : `troubles the ${t}`; case 'cap': return n.id === 'c.fat' ? g > 0 ? 'lowers body fat and weight' : 'adds body weight' : n.id === 't.bone' ? g > 0 ? 'keeps bones strong' : 'weakens bones' : g > 0 ? `improves ${t}` : `holds back ${t}`; case 'life': return g > 0 ? `leads to ${t}` : `leads to ${LIFENO[n.id] || 'less ' + t}`;
      case 'goal': return g > 0 ? `brings ${goalSay(n.n)} closer` : `makes ${goalSay(n.n)} harder`; case 'out': return OUTSAY[n.id][g > 0 ? 1 : 2]; default: return g > 0 ? `makes ${t} more likely` : `makes ${t} less likely`; }
  }
  // One line in words, without its start. Two troubles that were only seen together are said that way: nobody knows which came first.
  const doing = e => e.both && kind(e.a) === 'issue' && kind(e.b) === 'issue' ? `often comes together with “${N.get(e.b).n}”` : does(e.b, e.g, kind(e.a));
  // A path as a list of steps: [{ e, id, d, say }], d: which way this thing goes when there is more of the first one (or less, with from -1).
  const steps = (path, from = 1) => { let d = from; return path.map(e => { d *= e.g; return { e, id: e.b, d, state: state(e.b, d), say: e.say }; }); };
  // Lines from one study to many kinds of one trouble, as one row: [{ e, more: [ids] }]. end: the side that differs, 'a' or 'b'
  const bundle = (l, end) => { const out = [], by = new Map(); for (const e of l) { const k = /^b\d+$/.test(e.from) && kind(e[end]) === 'issue' ? e.from : null, r = k && by.get(k); if (r) r.more.push(e[end]); else { const x = { e, more: [] }; out.push(x); if (k) by.set(k, x); } } return out; };
  return { bundle, low, state, does, doing, steps, as, sure, nodes: N, get: id => N.get(as(id)), out: id => plus(O.get(as(id)) || [], RO.get(as(id))), in: id => plus(I.get(as(id)) || [], RI.get(as(id))), risk, bond, trains, serves, held: (a, b) => held.has(as(a) + '>' + as(b)), // held: something that must not be named as help before a doctor has seen it
    reach, push, levers, muscle, myths, degree: DEG, EV, EVN, size: [N.size, [...O.values()].reduce((s, l) => s + l.length, 0)] };
}
// The name of waiting where it does harm. "It settles by itself" next to a heart attack would calm the wrong person.
const HARM = { watch: 'Waiting and hoping it passes' };
const cap = s => s[0].toUpperCase() + s.slice(1), api = { HARM, make, LIFE, LIFENO, OUT, EV, EVN, SAME, MEDICAL, RISK, times, whoIs, speed, when, LATER, onLine, graded }; if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.SYSTEM = api;
})(typeof window !== 'undefined' ? window : globalThis);
