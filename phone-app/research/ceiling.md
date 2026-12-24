# The ceiling: how accurate can anyone be about a muscle or joint problem?

Written 24 December 2026. Research notes, not medical advice.

**How I read each source:** [F] full text or most of it. [A] abstract only. [S] search snippet only. [K] common knowledge, not checked here. [D] my own reasoning or design choice.

**Words used.** *Kappa* is agreement after removing luck: 0 is luck, 1 is perfect. Roughly, under 0.4 is poor to fair, 0.4 to 0.6 moderate, over 0.6 good. *LR+* is how much a "yes" should raise your belief: 1 means nothing, 2 a little, 5 a fair bit, 10 a lot. *LR-* is the same for a "no": 0.1 or lower nearly rules it out.

---

## 1. The short answer

1. **There is no single human accuracy score.** It depends on the question. Physios are very good at sorting common knee problems, middling at naming shoulder problems, and nobody can name the tissue in most ordinary back pain.
2. **The story does most of the work.** About three quarters of medical diagnoses came from history alone. In the one good shoulder study I found, the examination left the diagnosis unchanged three times in four, and when it did change it, it was wrong more often than right.
3. **Scans are not the truth either.** After 40, nearly everyone's shoulder looks "abnormal" on a scan, painful or not.
4. **For many problems the exact tissue name does not change the plan or the result.** Sorting by what helps is the better aim, though its benefit is modest too.
5. **What hands and eyes "find" is the shaky part. What the person reports is the steadier part.** "Does this hurt?" repeats better between examiners than "I can feel a knot" or "your posture is off". That is good news for an app with no hands.

**So "accurate" for this app should mean:** the safety sort is right, the broad group matches what a good physio would say, the stated sureness is honest, and the plan's prediction comes true when checked. It should not mean naming the exact sore tissue.

---

## 2. How much comes from the story?

| Study | Who | Result | Read |
|---|---|---|---|
| [Hampton 1975](https://pubmed.ncbi.nlm.nih.gov/1148666/) | 80 new medical outpatients. Compared with the diagnosis accepted at 2 months | 66 of 80 right after the referral letter plus history. Examination was useful in 7, lab tests in 7 more | A |
| [Peterson 1992](https://pubmed.ncbi.nlm.nih.gov/1536065/) | 80 medical outpatients, new or undiagnosed problems | History led to the answer in 76%, examination 12%, lab 11%. Doctors' sureness went 7.1, 8.2, 9.3 out of 10 | A |
| [Somerville 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5553515/) | 178 shoulder patients, two specialist clinics. Checked by keyhole surgery or MRI with dye | Diagnosis after history and after examination matched in 74.6%. The main diagnosis changed entirely in 16.6%. Of those, history had been right in 47%, examination in 24%, neither in the rest. Sureness barely moved (+2.7 out of 100) | F |
| [Wagemakers 2008](https://pubmed.ncbi.nlm.nih.gov/18185035/) | 134 GP patients with a fresh knee injury, checked by MRI | Three history answers helped a little (best LR+ 2.0). Examination added nothing useful for cartilage tears | A |
| [Geraets 2015](https://pubmed.ncbi.nlm.nih.gov/25964958/) | 60 people, checked by keyhole surgery | Knee ligament (ACL) tear, history plus examination: surgeon caught 94%, primary care doctor 62%. For the primary care doctor the examination added nothing | A |
| [Wangensteen 2015](https://pubmed.ncbi.nlm.nih.gov/26305004/) | 180 male athletes, hamstring injury | History plus examination explained 29% of how long recovery took. MRI added 2.8% | A |

**Limits.**
- Hampton and Peterson were general medicine, not muscles and joints. Hampton's 66 of 80 includes the referral letter. The final diagnosis was partly made by the same doctors, so the number flatters the history.
- Somerville left out frozen shoulder and arthritis, and was a specialist clinic with many operations. It also reports some figures that do not sit neatly together, so I use only the clear ones.
- **Against the idea:** in Somerville, single questionnaire items were good for a slipping shoulder (LR+ over 3 for the front, over 2 for the back) but nearly useless for ordinary rotator cuff tears and rim tears (close to 1). A form is not the same as a skilled interview.
- I found no study that gives "history alone was right X% of the time" across all muscle and joint problems.

---

## 3. Do two professionals agree on the same person?

| Body part | Study | Who | Agreement | Read |
|---|---|---|---|---|
| Shoulder | [de Winter 1999](https://pubmed.ncbi.nlm.nih.gov/10225810/) | 201 patients, two physios, 6 labels. The history was shared | Kappa 0.45. Worse with long-lasting, severe or two-sided pain | A |
| Shoulder | [Madsen 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC7784386/) | 69 patients, senior physio against surgeon, 9 labels | Same main diagnosis 62% (kappa 0.51). Same label somewhere on both lists 96%. At least one shared treatment 96%, but whole plan identical only 43% | F |
| Shoulder | [Carter 2012](https://pubmed.ncbi.nlm.nih.gov/22265384/) | 255 patients, 55 physios, only **3** broad patterns | 80%, kappa 0.66 | A |
| Shoulder | [Torwichien 2020](https://pubmed.ncbi.nlm.nih.gov/32489240/) | 45 patients, "movement fault" labels | Main groups kappa 0.34. Detailed sub-labels 0.11 overall | A |
| Knee | [Décary 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5686957/) | 179 patients. One physio with no scans, against doctors with scans | 92%, kappa 0.89 | F |
| Low back | [Petersen 2004](https://pubmed.ncbi.nlm.nih.gov/15151492/) | 90 long-term patients, 12 tissue-type labels | 72%, kappa 0.62. Total match on the whole system only 39% | A |
| Back, sorted by movement response (McKenzie) | [Garcia 2018](https://pubmed.ncbi.nlm.nih.gov/29932871/) | 12 studies, back group 2,160 patients | Kappa 0.26 to 1.00. Acceptable only when the therapist had passed the full training | A |
| Neck | [Cleland 2006](https://pubmed.ncbi.nlm.nih.gov/17023251/) | 22 patients | Single history items -0.06 to 0.90. Hands-on tests varied a lot. Range of movement was better (0.66 to 0.78) | A |
| Neck, sorted by pain type | [Dewitte 2019](https://pubmed.ncbi.nlm.nih.gov/30389348/) | 48 patients, two raters watching the same examination | Kappa 0.84 for pain type, 0.61 for pattern | A |

**What it says.** Fewer, broader groups agree better. More, finer labels agree worse. The knee is the bright spot.

**Limits.**
- Décary: only one physio, and the doctors' own examination was part of the "right answer". Most patients had one of three problems (arthritis, kneecap pain, meniscus).
- A small old shoulder study got 90% agreement (kappa 0.88) with the Cyriax system, in 21 cases ([Pellecchia 1996](https://pubmed.ncbi.nlm.nih.gov/8749748/), [A]). It is the outlier. Larger studies did not match it.
- Agreement is not accuracy. Two people can agree and both be wrong.

**Through a screen.** Video against in-person physio assessment gave the same diagnosis in 83% of 42 people with long-term back, knee or shoulder problems ([Cottrell 2018](https://pubmed.ncbi.nlm.nih.gov/30366292/), [A]) and 43 of 45 with knee pain ([Karanasios 2026](https://pubmed.ncbi.nlm.nih.gov/42122933/), [A]). Both are small. Neither had an independent right answer. But it suggests **losing touch costs less than people expect, when a skilled human is asking.** An app is not a skilled human, so this does not carry over by itself.

---

## 4. Hands-on tests

| Test | For | Sensitivity / specificity | Source |
|---|---|---|---|
| Hawkins-Kennedy | Shoulder "impingement" | 79% / 59% | [Hegedus 2012](https://pubmed.ncbi.nlm.nih.gov/22773322/) [A] |
| Neer | Same | 72% / 60% | same |
| Painful arc | Same | 53% / 76% | same |
| Empty can | Full rotator cuff tear | 74% / 77% (best of all in this review) | [Gismervik 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5267375/) [F, key parts] |
| All rim-tear tests pooled | SLAP tear | Odds ratio 1.38, close to useless | same |
| McMurray | Meniscus | 70% / 71% | [Hegedus 2007](https://pubmed.ncbi.nlm.nih.gov/17939613/) [A] |
| Thessaly, McMurray, Apley, joint line | Meniscus, done by primary care clinicians | 53 to 54% right overall. **Coin toss** | [Blyth 2015](https://pubmed.ncbi.nlm.nih.gov/26243431/), 292 knee patients and 75 controls [A] |
| Lachman | ACL tear | 81% / 85% | [Sokal 2022](https://pubmed.ncbi.nlm.nih.gov/35150292/) [A] |
| Pivot shift | ACL tear | 55% / 94% | same |
| Sacroiliac cluster | Sacroiliac pain | LR+ 2.13, LR- 0.33 | [Saueressig 2021](https://pubmed.ncbi.nlm.nih.gov/34210160/) [A] |

- **Shoulder.** More than 180 tests exist ([Gismervik 2017], [F]). The 2012 review says no single test can be recommended to pin down a diagnosis, and combining tests helps only marginally.
- A worked example [D, my arithmetic]: if 36 in 100 people like you have tendon-type pain, a positive Hawkins (LR+ about 1.9) moves that to about 52 in 100. A negative moves it to about 17. Useful as a nudge, not an answer.
- **Sacroiliac.** A positive cluster leaves you 35% sure if 20% had it to begin with. A negative one makes you 92% sure it is *not* that. Very low certainty evidence.
- **Two examiners often disagree on the test itself.** Hawkins, active compression and crank: kappa 0.36 to 0.38 in 40 patients ([Cadogan 2011](https://pubmed.ncbi.nlm.nih.gov/20810303/), [A]). A review of 36 studies found no shoulder procedure with consistently acceptable reliability ([May 2010](https://pubmed.ncbi.nlm.nih.gov/20674649/), [A]).
- **The same shoulder gives different results on different days.** In 105 patients re-tested over a course of care, agreement was only 0.28 to 0.29 ([Heidar Abady 2018](https://pubmed.ncbi.nlm.nih.gov/29059632/), [A]). Some of that is people getting better.
- **Knee.** Taken alone, tests rarely settle anything except the Lachman. A full history plus examination by a trained person does much better ([Décary 2017 overview](https://pubmed.ncbi.nlm.nih.gov/27693100/), [A]). For knee arthritis, a standard set of signs reached 99% certainty in one review.
- **The opposite case: rules that really work.** The Ottawa ankle rules, a few set questions and presses, all but rule out a break. 2003 review, 15,581 patients: LR- 0.08 ([Bachmann](https://pubmed.ncbi.nlm.nih.gov/12595378/), [A]). A 2026 update is a bit cooler: catches 92%, LR- 0.13 ([Sharifi Razavi](https://pubmed.ncbi.nlm.nih.gov/42524327/), [A]). Rules work when the question has a hard yes or no answer.

---

## 5. "Damage" in people with no pain

| Part | Finding | Who | Source |
|---|---|---|---|
| Shoulder | **96% of pain-free shoulders** had a rotator cuff abnormality, against 98% of painful ones. Full tears 6.5% against 14.6%, a gap that shrank to 0.8 points after adjusting | 602 random adults aged 41 to 76, both shoulders, strong MRI | [Ibounig 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC12910452/) [F, key parts] |
| Shoulder, younger mix | Rotator cuff tears 11%, tendon wear 25%, rim tears 26%, top-joint arthritis 27% | 1,902 pain-free people, mean age 37, 54 studies | [Thorborg 2026](https://pubmed.ncbi.nlm.nih.gov/43110193/) [A] |
| Low back | Disc wear 37% at age 20, 96% at 80. Disc bulge 30% to 84% | 3,110 pain-free people, 33 studies | [Brinjikji 2015](https://pubmed.ncbi.nlm.nih.gov/25430861/) [A] |
| Neck | Disc bulge in 87.6%. Already over 73% in their 20s | 1,211 pain-free volunteers | [Nakashima 2015](https://pubmed.ncbi.nlm.nih.gov/25584950/) [A] |
| Knee | Meniscus tear 4% under 40, 19% from 40. Cartilage damage 11% and 43% | 5,397 pain-free knees, 63 studies | [Culvenor 2019](https://pubmed.ncbi.nlm.nih.gov/29886437/) [A] |
| Hip | Rim tear 54% without pain, 62% with. Cartilage damage 12% without, 64% with | 29 studies | [Heerey 2018](https://pubmed.ncbi.nlm.nih.gov/29540366/) [A] |

**Limits and fair points.**
- In the Finnish study, 60% of the currently pain-free group had had shoulder trouble before. And everyone was over 40. Do not quote 96% to a younger person.
- Another 2025 review of pain-free shoulders found anything from 0% to 100% across studies ([Sanders](https://pubmed.ncbi.nlm.nih.gov/41308021/), [A]). Readers and scanners differ a lot.
- "Common in pain-free people" does not mean "never matters". Hip cartilage damage was much more common with pain. Full tears after an injury are a different story [K].

---

## 6. Back pain: how much has a known tissue source?

- A primary care review splits back pain like this: serious disease under 1%, nerve root trouble about 5 to 10%, **"non-specific" 90 to 95%** ([Bardin 2017](https://pubmed.ncbi.nlm.nih.gov/28359011/), [A]). The Lancet group says that for nearly all people a specific source cannot be identified ([Hartvigsen 2018](https://pubmed.ncbi.nlm.nih.gov/29573870/), [A]).
- **Be careful with that number.** It is a triage figure and an expert estimate, not a careful count. One critical wiki traces the older "85%" back to an opinion workshop ([S], [wikimsk](https://wikimsk.org/wiki/Non-Specific_Chronic_Low_Back_Pain)). I could not check that trail.
- "Not identified in normal care" is not "no source exists". A 62-study review found some tests do shift the odds: certain MRI bone changes give LR+ 8 to 10 for the disc, pain that retreats towards the spine with repeated movement gives LR+ 3 ([Han 2023](https://pubmed.ncbi.nlm.nih.gov/37096189/), [A]). But the "right answer" in these studies is itself shaky (injections and disc pressure tests), and the authors rated that as the weakest part.
- **Serious causes are rare and easy to miss.** 1,172 new back pain patients: 11 (0.9%) had something serious, 8 of them a break. Yet 80% had at least one "red flag". Clinicians caught 5 of the 11 on day one, with 6 false alarms ([Henschke 2009](https://pubmed.ncbi.nlm.nih.gov/19790051/), [A]).

---

## 7. Does the precise label change anything?

**Evidence that it often does not**
- **Shoulder scan result shared or hidden.** 111 GP patients still sore after 2 weeks. A year on: 72.5% recovered with treatment matched to the scan, 60% with usual care, not a clear difference (p = 0.16). The trial was small, so a real modest benefit is not ruled out ([Ottenheijm 2016](https://pubmed.ncbi.nlm.nih.gov/27872111/), [A]).
- **Back scans early or not.** 6 trials, 1,804 people: no better pain or function ([Chou 2009](https://pubmed.ncbi.nlm.nih.gov/19200918/), [A]).
- **Who gets better after shoulder physio?** 1,030 patients. Lower starting disability, less rest pain, expecting to recover and believing you can cope all predicted a better result. Examination signs of a specific tissue did not, consistently ([Chester 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5867439/), [F, key parts]).
- **"Making space" surgery.** 313 people. Surgery aimed at the supposed cause did no better than pretend surgery ([Beard 2018](https://pubmed.ncbi.nlm.nih.gov/29169668/), [A]). So the "pinched tendon" story behind the label may be wrong.

**Does sorting by response do better?** Somewhat, and not reliably.
- *For:* 312 back patients, 230 (74%) had a movement direction that eased pain. Exercises in that direction beat opposite or general ones on every measure. A third of the others quit within 2 weeks for lack of improvement, none in the matched group ([Long 2004](https://pubmed.ncbi.nlm.nih.gov/15564907/), [A]). Short follow-up, and people knew what they were getting.
- *For, a little:* motor control exercise beat general exercise slightly for shoulder disability, and the authors wonder if the cause was simply tailoring and progression ([Lafrance 2024](https://pubmed.ncbi.nlm.nih.gov/38848304/), 22 trials, [A]).
- *For the whole-person route:* a personalised programme aimed at beliefs, fears and movement habits, with no tissue label, cut disability by 4.6 points out of 24 in 492 people with long-term back pain, and most of it held at 3 years ([RESTORE 2023](https://pubmed.ncbi.nlm.nih.gov/37146623/) and [2025](https://pubmed.ncbi.nlm.nih.gov/40780241/), [A]). Comparison was usual care and only 63% were followed to 3 years.
- *Against:* 24 trials of back pain sorting systems, about 4,800 people. Small gains, **not big enough to matter**, and no system won ([Tagliaferri 2022](https://pubmed.ncbi.nlm.nih.gov/34775831/), [A]).
- *Against:* sorting by risk helped in the first back pain trial (851 people, [Hill 2011](https://pubmed.ncbi.nlm.nih.gov/21963002/)) but not when spread to neck, knee and shoulder (1,211 people, [Hill 2022](https://pubmed.ncbi.nlm.nih.gov/36386549/)). [A]
- *Against:* a quick "does this trick ease it?" shoulder test. Watching the same video, clinicians agreed well (0.76 to 1.0, [Lewis 2016](https://pubmed.ncbi.nlm.nih.gov/27900200/)). Testing real patients twice, only moderately (kappa 0.47), and easing it on the day did not predict the later result (r = 0.24 down to 0.01). **Change held between sessions did better in the short term (r = 0.47 to 0.74) but faded by 3 months (0.22)** ([Meakins 2018](https://pubmed.ncbi.nlm.nih.gov/29682312/), 26 patients, [A]).

**Labels can do harm.** In two online experiments, people told "rotator cuff tear" felt slightly more need for surgery and scans than people told "bursitis" for the same story (1,308 and 2,024 replies). The advice given with the label mattered about twice as much as the label ([Zadro 2021](https://pubmed.ncbi.nlm.nih.gov/33789444/), [2022](https://pubmed.ncbi.nlm.nih.gov/36257876/), [A]). These were imagined patients.

**When the label does matter** [K unless sourced above]: breaks, full ligament or tendon ruptures, dislocation, infection, cancer, inflammatory joint disease, a trapped nerve with growing weakness. There the name changes who you see and how fast.

---

## 8. Knots, imbalance, posture, shoulder blades

| Claim | What was found | Source |
|---|---|---|
| "I can feel the trigger point" | Pooled kappa 0.45 over 6 studies, 363 people. The authors call it unreliable. Best parts were what the *person* says: sore here 0.68, "that's my pain" 0.58 | [Rathbone 2017](https://pubmed.ncbi.nlm.nih.gov/28098584/) [A] |
| Same, older review | Tight band -0.08 to 0.75, twitch -0.05 to 0.57. No accepted right answer exists | [Lucas 2009](https://pubmed.ncbi.nlm.nih.gov/19158550/) [A] |
| Feeling the spine | Pain on pressing was repeatable in 64% of studies, feeling the soft tissue in **0%**. Experience did not help | [Seffinger 2004](https://pubmed.ncbi.nlm.nih.gov/15454722/) [A] |
| "Your pelvis is uneven" | Kappa 0.27 | [Cooperstein 2016](https://pubmed.ncbi.nlm.nih.gov/27069265/) [A] |
| "Your back curve is too big" | 28 clinicians, 36 people in photos: kappa **0.16**. Same clinician looking twice: 0.50 | [Fedorak 2003](https://pubmed.ncbi.nlm.nih.gov/12923476/) [A] |
| "Your shoulder blade moves wrongly" | Can be seen fairly consistently by trained people (0.48 to 0.61; 0.85 between two experts). **But it does not separate sore from healthy:** 67% of painful, 53 to 62% of healthy. Examiners who knew which side hurt saw more of it (80% against 68%) | [McClure 2009](https://pubmed.ncbi.nlm.nih.gov/19295960/), [Ramiscal 2022](https://pubmed.ncbi.nlm.nih.gov/36475300/), [Plummer 2017](https://pubmed.ncbi.nlm.nih.gov/28683230/) [A] |
| "It will cause injury" | Mixed. One review says 43% more shoulder pain in athletes, a later one with more athletes says no clear link (risk ratio 1.07) | [Hickey 2018](https://pubmed.ncbi.nlm.nih.gov/28735288/), [Hogan 2021](https://pubmed.ncbi.nlm.nih.gov/33211975/) [A] |
| "Weak hips cause your knee pain" | People with kneecap pain are weaker, but weakness beforehand did not predict it. Weakness may be the result, not the cause | [Rathleff 2014](https://pubmed.ncbi.nlm.nih.gov/24687010/) [A] |
| "Your posture causes your back pain" | 41 reviews, no agreement that it causes it | [Swain 2020](https://pubmed.ncbi.nlm.nih.gov/31451200/) [A] |
| "Your head is too far forward" | Adults with neck pain do hold it further forward on average. Not teenagers. Snapshot studies only, so cause is unknown | [Mahmoud 2019](https://pubmed.ncbi.nlm.nih.gov/31773477/) [A] |
| Rating a single-leg squat by eye | Moderate, 0.58 pooled over 31 studies. Works better with three grades or fewer | [Ressman 2019](https://pubmed.ncbi.nlm.nih.gov/31275606/) [A] |

**The pattern.** The part a therapist *feels* or *judges* is weak. The part the person *reports* is steadier. And a fault can be seen reliably and still mean nothing.

---

## 9. Which questions have a true answer? [D, built on the above]

| Kind of question | Is there a truth to be right about? | What the app should say |
|---|---|---|
| **Is it dangerous or broken?** Break, full rupture, dislocation, infection, trapped nerve | Yes. A test can settle it | "This needs a person to look at it." Tune to miss few, accept false alarms |
| **Which broad group?** Stiff joint, load-sore tendon, slipping joint, nerve or neck, kneecap, arthritis | Mostly. Good physios agree 60 to 80% at the shoulder, about 90% at the knee | "Most likely this, next most likely that." Compare with those human figures, not with 100% |
| **What sets it off, what eases it, how far does it move, how strong is it?** | Yes, and you can measure it again tomorrow | State it as fact, with the size of the error |
| **What will help?** | Only by trying it | Make a prediction with a date, then check it |
| **Which exact tissue hurts?** Ordinary back, neck, shoulder pain | Usually cannot be known, by anyone | "Nobody can tell this for sure, and it does not change the plan" |
| **Knots, uneven pelvis, "imbalance", bad posture, winging as *the cause*** | No agreed right answer | Do not diagnose it. It may be recorded as "sore here when pressed" or "weaker side by this much" |

---

## 10. What this means for the app [D]

1. **Score it on five things, not one:** safety sort, broad group matching a physio, honest sureness, right next step, and did the prediction come true.
2. **Give a short ranked list, never one name.** Even two shoulder experts matched on the first name only 62% of the time, but on the list 96%.
3. **Few broad groups per body part.** Three to six. Finer labels lower agreement.
4. **Treat the body part as setting the ceiling.** The app can be fairly confident at the knee, less at the shoulder, and should say outright that the tissue is unknown for most backs.
5. **Every test is a nudge.** Hold a likelihood ratio on each card. Most should be marked "small nudge". None says "this proves it".
6. **Prefer tests whose result is what the person feels or a measured number.** Drop tests that need a trained hand or a judging eye.
7. **Use the trial of treatment as the examination the phone cannot do.** Judge it on change that lasts to the next day or week. Relief in the moment predicts little.
8. **Re-ask danger questions over time.** On day one clinicians caught 5 of 11 serious backs.
9. **If the person uploads a scan report,** show how common that finding is in pain-free people of their age.
10. **Pair any label with calm, active advice.** The advice mattered more than the label.
11. **Hide the guess while measuring.** Examiners who knew the sore side saw more faults. The camera or angle step should not be told which side hurts, nor should an AI judging a clip.
12. **Check it against people.** Best honest test: a physio sees the same problem blind, and you compare lists. One person's record can only show whether predictions came true, not whether a diagnosis was right.

---

## 11. Not found, or not checked

- No study giving a single "history alone" accuracy across muscle and joint problems.
- No careful modern count behind "90% of back pain is non-specific".
- No strong trial comparing "tissue label" care with "what it responds to" care head to head in the shoulder.
- Few good neck diagnosis agreement studies. The ones found had 22 and 48 people.
- Nothing solid on how well physios judge "muscle imbalance" as a whole. I found parts of it only (hips, shoulder blade, pelvis).
- No study of home self-tests measured against the same standards as the clinic tests in section 4.
- Most sources were read as abstracts. Full text of Hampton, Peterson, Han and Blyth would not load.
- Hosts blocked here: www.who.int. (WHO's "about 90%" figure was seen as a snippet only.)
