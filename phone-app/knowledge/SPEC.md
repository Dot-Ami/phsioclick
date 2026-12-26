# The big list: how to write it

We build the knowledge of "Dot Body", an app that acts like a physiotherapist, trainer and coach for one person. Fixed rules and numbers decide; an AI only listens and words. **Educational, not a medical device.** Your file feeds a probability engine, so honest numbers matter more than nice words.

Everything lives in `./` (call it N). Write only in the files you are told to write. Never edit vocab.txt, places.json, muscles_ids.json, nerves.txt, ways.txt.

## Words to use
- `N/vocab.txt`: every finding a person can report or test at home (`id|text|d`). `d` is how often it is true in a random person with a sore spot.
- `N/places.json`: places on the body a person can tap (id → name).
- `N/muscles_ids.json`: muscle ids (`mus:...`). `N/nerves.txt`: nerve names, used as `nrv:<name>`.
- `N/ways.txt`: every kind of treatment or training (`id|text`).
- Structures: `mus:x` and `ten:x` (its tendon) must use an id from muscles_ids.json (`ten:supraspinatus`, `ten:achilles` is allowed too). `nrv:x` from nerves.txt. Free, short, lower case: `jnt:glenohumeral`, `lig:acl`, `bur:subacromial`, `dsc:l5s1`, `bon:scaphoid`, `car:meniscus_medial`, `fas:plantar`, `ves:popliteal`, `org:gallbladder`, `sys:immune`.

## One condition
```json
{"id":"sh_cuff_tendon","n":"Overworked shoulder tendons","med":"Rotator cuff tendinopathy","area":"shoulder","st":["ten:supraspinatus","ten:infraspinatus"],"kind":"tendon",
 "freq":280,
 "who":{"child":0.05,"teen":0.4,"young":0.7,"mid":1.2,"fifty":1.5,"old":1.3,"f":1.0},
 "risk":{"wh.thrower":2,"wh.swimmer":2.5,"wh.manual":1.6,"ge.diabetes":1.5},
 "where":{"deltoid-lateral":0.75,"deltoid-anterior":0.45,"biceps":0.2},
 "f":{"wo.overhead":0.85,"si.fullfree":0.8,"si.stuck":0.05,"sp.belowelbow":0.05},
 "tests":[{"t":"Painful arc between 60 and 120 degrees","x":"self","sens":0.53,"spec":0.76,"src":0}],
 "urgent":0,
 "why":"The tendons that steady the shoulder are sore and less strong because they were asked for more than they were ready for.",
 "time":[6,26],
 "helps":[["strong_slow",0.7,"strong"],["load_plan",0.6,"moderate"],["press",0.15,"weak"]],
 "avoid":["Heavy pressing overhead while it hurts at night"],
 "knock":[["mus:infraspinatus","weak",0.3,"moderate"],["jnt:glenohumeral","stiff",0.2,"weak"]],
 "alike":["sh_frozen","nk_c5_root"],
 "src":[["Title, year","https://..."]]}
```
- `id`: area prefix + short words. Prefixes: hd nk sh el wr up (upper back, chest, ribs) lb (low back, pelvis back, sacrum) be (belly) hp (hip, groin, pelvis front) th kn sn (shin, calf) an ft nv (nerves) gb (whole body, danger, referred).
- `n`: plain name, at most 7 words, no Latin. `med`: the clinical name. `kind`: muscle, tendon, joint, ligament, bone, disc, nerve, bursa, cartilage, fascia, vessel, skin, organ, immune, metabolic, infection, tumour, pain-system, growth.
- `area`: one of head neck shoulder elbow wrist upperback lowback belly hip thigh knee shin ankle foot whole.
- `freq`: of 1000 adults who go to a family doctor or physio with a complaint **in this area**, how many have this as the main cause. Use fractions for rare things (0.2). For `whole` and for referred or nerve problems: of 1000 in the area where it is felt most. All conditions of one area should add up to roughly 1000.
- `who`: how many times more (or less) common in that age or in women than on average (f above 1 = more common in women; men follow from it). Leave out what is 1.
- `risk`: only findings that are facts about the person (all `wh.*` except ages and wh.female, `ge.*` facts, `on.surgery`, `on.birth`, `on.injection`...): how many times more common in people with that fact.
- `where`: chance that the person taps that place as the sore spot. Best 1 to 5 places.
- `f`: chance that a person with this condition would say yes. **15 to 35 findings.** Put in everything that is clearly more common or clearly rarer than `d`; leave out what is about average. Think of 100 real patients in an ordinary clinic, not the textbook: hardly anything is 0.95 or 0.02. Always set the onset (`on.*`), the time course (`ti.*`), spread (`sp.*`), feel (`fe.*`), what brings it on (`wo.*`), what eases it (`be.*`) and what can be seen (`si.*`) when they help to tell it from its lookalikes. Never put a `risk` finding also in `f`.
- `tests`: real tests with real numbers from studies when you know or find them (`x`: self, partner, clinic, imaging). `src` = index in `src`. No number without a source: leave the test out instead.
- `urgent`: 0 normal, 1 see a doctor or physio within weeks, 2 within days, 3 emergency now.
- `why`: 1 or 2 plain sentences, no jargon, no promise. `time`: usual weeks until mostly better, [fast, slow].
- `helps`: way id, how much it helps from 0 to 1 (0.2 small, 0.5 clear, 0.8 large, negative = usually makes it worse), evidence: strong, moderate, weak, expert, against (studies say it does not work: use 0).
- `knock`: what this does to the rest of the body: [structure or condition id, how, degree 0 to 1, evidence]. how: weak, tight, sore, overload, numb, stiff, unstable, lessuse, raises (raises the chance of that condition).
- `alike`: ids or medical names of the 1 to 4 things it is most often mistaken for.
- `src`: 1 to 3 real sources you opened or found in PubMed or Europe PMC in this session (search answers count when the abstract supports it). Never invent one. A guideline or a systematic review is best. When you found none, leave it empty: that is honest.

New finding needed? Do not use it in the list; write it in your report.

## Limits
Plain words, sentence case, no em dashes. Never promise a cure. Myofascial knots, "tight fascia", pelvic tilt or posture as a **proven cause** of pain: no; you may list trigger point pain as a condition with honest evidence levels.
Tools: PubMed and Europe PMC (`curl -s "https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=...&format=json&resultType=core&pageSize=5"`) are open. jospt.org refuses robots. Use well-known numbers from your own knowledge when you are sure of them; use searches for numbers you are not sure of. Do not try to search for every record: spend searches on the common ones and on the dangerous ones.
