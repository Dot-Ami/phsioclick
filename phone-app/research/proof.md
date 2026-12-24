# Angle 5: proving it, and closing the gap
Written 24 December 2026. Evidence notes for the diagnosis question. Not legal advice, not medical advice.

Read labels: [F] full text or the parts I needed from it. [A] abstract only. [S] search snippet only. [Calc] my own arithmetic, no source. [D] design suggestion.
Health Canada pages: opened with a page-reading tool that returned short quotes. I did not see the raw page. Marked [F, quotes].

## 1. Short version
1. Accurate against what? For most sore joints there is no perfect test. Two physios examining the same shoulders agreed only moderately (kappa 0.45, 201 people). That is roughly the ceiling for a one-word label.
2. So score four things, not one: right name, right group, right next step, no danger missed. The last two matter most.
3. One person will never have enough problems to prove accuracy. At 3 new problems a year, 50 cases takes about 17 years [Calc]. Use practice cases and sealed predictions for yourself, real people later.
4. 16 right out of 20 looks like 80%. It could really be 58% to 92% [Calc].
5. The biggest gap a phone cannot close is hands on the body. The cheapest fix is one in-person physio visit per new problem, fed back into the app. In one shoulder service, remote-first diagnoses matched the later in-person one exactly only 35% of the time.
6. Under Health Canada's own page, naming the condition is the hard part. Symptom triage chat is listed as NOT a device. Naming a likely cause directly to a patient is not in the examples.
7. Anthropic's policy is plain: a qualified person must review a personal diagnosis or treatment plan before it is delivered. No self-use exception is written.

## 2. How to measure it

### 2.1 Rules a fair test has to follow
STARD 2015 (the reporting checklist) [F] https://pmc.ncbi.nlm.nih.gov/articles/PMC4623764/ asks a study to state:
- 9: "Whether participants formed a consecutive, random, or convenience series"
- 13a: "Whether clinical information and reference standard results were available to the performers or readers of the index test"
- 13b: "Whether clinical information and index test results were available to the assessors of the reference standard"
- 15: how unclear results were handled
- 22: "Time interval and any clinical interventions between index test and reference standard"
- 24: "Estimates of diagnostic accuracy and their precision (such as 95% confidence intervals)"

STARD-AI (Nature Medicine, 2025) adds 18 new or changed items for AI, made with over 240 people. [A] https://pubmed.ncbi.nlm.nih.gov/40954311/
QUADAS-3 (Annals of Internal Medicine, Feb 2026) replaces QUADAS-2. It judges four areas: Participants, Index Test, Target Condition, Analysis. It starts by describing the ideal test. [A] https://pubmed.ncbi.nlm.nih.gov/41698208/

### 2.2 The answer key is shaky
| What was compared | Result | Who | Read |
|---|---|---|---|
| Two physios, same shoulders, six groups | kappa 0.45 (0.37 to 0.54). Worse with severe pain, long-standing pain, both sides | 201 | A [link](https://pubmed.ncbi.nlm.nih.gov/10225810/) |
| Two physios, long-term low back pain, 12 syndromes | 72% agreement, kappa 0.62. Whole system 39% | 90 | A [link](https://pubmed.ncbi.nlm.nih.gov/15151492/) |
| Experienced physios vs orthopaedic surgeons | 65 to 100% across studies. Quality "generally too low" | 32 studies | A [link](https://pubmed.ncbi.nlm.nih.gov/32807362/) |
| Clinical diagnosis vs MRI | Physios 74.5% (108/145), surgeons 80.8% (139/172), other providers 35.4% (86/243) | 560, US army hospital, people already sent for MRI | A [link](https://pubmed.ncbi.nlm.nih.gov/15773564/) |

And MRI is a poor answer key for ordinary shoulder pain:
- 602 Finnish adults aged 41 to 76, both shoulders scanned. Tendon "abnormalities" in 96% of pain-free shoulders and 98% of painful ones. [A] https://pubmed.ncbi.nlm.nih.gov/41697693/
- Spine, 3,110 pain-free people: worn discs in 37% at age 20, 96% at age 80. [A] https://pubmed.ncbi.nlm.nih.gov/25430861/

What this does to the score [Calc]: if the physio is right 75% of the time, a PERFECT app would only match them 75% of the time. An app that is really 80% right would match about 61% (five options, unrelated mistakes). So always measure physio-against-physio on the same people. The app's target is "as close to a physio as a second physio is".

Panels help but do not fix it. In a simulation, a test with true sensitivity 80% was scored anywhere from 48.5% to 77.4% when a panel was the answer key. More experts or more patients hardly helped. Better component tests did. [A] https://pubmed.ncbi.nlm.nih.gov/40269705/
A review of 318 panel studies found only 5% recorded how unsure the experts were. It strongly recommends NOT dropping the cases experts disagree on, because that makes the tool look better than it is. [F, parts] https://pmc.ncbi.nlm.nih.gov/articles/PMC12070646/

### 2.3 How many cases [Calc, Wilson 95% interval]
| Right / total | Looks like | Could really be |
|---|---|---|
| 8/10 | 80% | 49 to 94% |
| 16/20 | 80% | 58 to 92% |
| 40/50 | 80% | 67 to 89% |
| 80/100 | 80% | 71 to 87% |
| 160/200 | 80% | 74 to 85% |

- For plus or minus 10 points: about 61 cases. Plus or minus 5: about 246.
- To show it beats a 70% standard when it is truly 80%: about 119 cases for an 80% chance of success. With 50 cases the chance is 44%.
- Kappa with five groups (true 0.73): 50 cases gives 0.58 to 0.87. 100 gives 0.62 to 0.83. (4,000 simulated runs.)
- These assume separate people. Many problems from one person count for less.

**Danger cases, zero missed:** 0 of 25 still allows a true miss rate up to 11%. 0 of 60: up to 5%. 0 of 300: up to 1%. (One-sided 95%.) The earlier spec said "at least 25 with danger signs". That is too few to claim safety. Aim for 60 as a floor, more later.

### 2.4 Is "70% sure" right 7 times in 10?
- At 20 answers marked 70%, 14 right is perfect, but the true rate could be 48 to 85%. At 100 answers, 60 to 78%. [Calc]
- If the app says 70% and is really right 50% of the time, 20 cases catches that only 41% of the time. 50 cases: 84%. [Calc]
- Published rule of thumb for a full calibration curve: at least 200 people with and 200 without. In small samples check only the average and the spread. [F] https://pmc.ncbi.nlm.nih.gov/articles/PMC6912996/ A later simulation says even 100 to 200 can be too few. [A] https://pubmed.ncbi.nlm.nih.gov/33596458/
- AI's own stated confidence is too high. Tested on GPT-3.5, GPT-4, Llama 2 and 3. Asking the same case many times and seeing how often the answer repeats worked better (score 0.66 to 0.79, 0.5 is a coin toss). [A] https://pubmed.ncbi.nlm.nih.gov/39396184/ Older models. Newer ones not tested there.
- Doctors do this too. 118 doctors: 55.3% right on easier cases, 5.8% on harder ones, confidence 7.2 against 6.4 out of 10. [A] https://pubmed.ncbi.nlm.nih.gov/23979070/

**So:** use three words (leaning, fairly sure, can't tell). Sort by how stable the answer is over repeated runs. Then check each word against what happened.

### 2.5 Later truth
- Some answers only show up with time. Inflammatory back disease: average 6.7 years from first symptom to diagnosis, 64 studies. [A] https://pubmed.ncbi.nlm.nih.gov/33428758/
- Shoulder tumours first called frozen shoulder: 10 to 50% misdiagnosed across the studies, delays up to 30 months. This is among people who HAD a tumour, which is rare. [A] https://pubmed.ncbi.nlm.nih.gov/40093997/
- Getting better does not prove the label. Many sore joints settle anyway. (General knowledge, not checked here.)
- Follow-up points [D]: 2, 6, 12 weeks, then 6 and 12 months. Ask: did anyone change the name? Any scan, blood test or surgery? Is the plan's prediction holding?

### 2.6 A plan that fits this app [D]
**Stage 0, desk, no people.** Freeze the version. 100 ordinary written cases plus 60 danger cases, answers agreed by two physios beforehand. Run each case 10 times. Any missed danger blocks release. Repeat at every model change.
**Stage 1, just you.**
1. App gives top answer, top three, how sure, next step. Locked with a time stamp.
2. See a physio within a few days. They do not see the app's answer. They write theirs, how sure, and next step.
3. Only then open both. Someone else marks same / similar / different without knowing which is which.
4. Add the outcome at 12 weeks and 12 months. Never edit the locked answer.
5. Make small checkable predictions too ("rotation should gain 10 degrees in 3 weeks"). They pile up faster than problems. But 5 per problem over 20 problems behaves more like 40 to 55 separate results than 100 [Calc, assumes answers within a problem are related at 0.2 to 0.4].
This tells you if it is useful and where it fails. It does not prove accuracy.
**Stage 2, small group.** 100 people in a row with a new problem, any body part. App first, then a blind in-person physio within a week. A second physio sees at least 50 of them. Report exact name, group, next step, missed danger, "can't tell" rate, all with ranges. Compare against a dumb guess (most common problem for that area). Ethics review and consent likely needed. I did not research that.

**A warning from the best real-patient test I found.** 600 people, 3 German rheumatology clinics, a symptom checker used before the specialist: 63% right overall on "inflammatory or not", caught 52% of true cases with its first answer. [A plus parts] https://pmc.ncbi.nlm.nih.gov/articles/PMC11303907/ Referred patients, so harder than home users.

## 3. Closing the blind spots, ranked
| Add-on | What it fixes | Evidence | Verdict |
|---|---|---|---|
| **One in-person physio visit, typed into the app** | Hands-on feel, special tests, answer key | Shoulder service: first seen remotely then in person, exact match 34.9%, changed 28.1% (146 people). Seen in person twice: 77.0% and 6.6% (61). [F, key parts] https://pmc.ncbi.nlm.nih.gov/articles/PMC11033340/ Not randomised, "remote" included phone calls, harder cases were probably the ones brought in | Best value |
| **Structured questions** | Vague story | 120 muscle and joint cases on file: ChatGPT 5.1 35.0% right from the main complaint, 87.5% after a 33-item form. Bone cancer (myeloma) still only 60% caught. [A] https://pubmed.ncbi.nlm.nih.gov/42397888/ The form was filled from hospital records, not by patients at home | Free, do it |
| **Luggage or crane scale plus a strap** | "Is it weak?" becomes a number | Hip rotation, 22 people: repeat score 0.93 to 0.97, matches a clinic gauge 0.75 to 0.87. [A] https://pubmed.ncbi.nlm.nih.gov/41328279/ Knee and shoulder, 20 people: matches hand gauge (0.90+), poor to moderate against the lab machine (0.36 to 0.72). [F, parts] https://pmc.ncbi.nlm.nih.gov/articles/PMC11964687/ Healthy people, examiner present | Cheap. Compare left with right and with last month. Don't quote norms |
| **Doing the strength test alone** | No tester needed | Corner set-up for shoulder rotation, 42 healthy adults: 0.89 to 0.92, real change needs about 8 newtons. [A] https://pubmed.ncbi.nlm.nih.gov/32053404/ Knee at home, 18 people with ALS: 0.97 against supervised, no bias, 6 months. [A] https://pubmed.ncbi.nlm.nih.gov/37427714/ | Works with a fixed anchor. Not shown in painful joints: pain makes a muscle test weak |
| **Video physio** | A trained eye | Review, 9 studies, 321 people: same diagnosis 28.6% to 85.1% for shoulders, 67% exact for knees (18 people). [F, parts] https://pmc.ncbi.nlm.nih.gov/articles/PMC11177434/ Advanced clinic, 42 people: 83.3% same diagnosis, 83.3% same plan. [A] https://pubmed.ncbi.nlm.nih.gov/30366292/ | Good for "what next". Weak for naming a shoulder problem |
| **Blood test through a doctor** | Whole-body inflammation, infection | 160,000 UK patients: common inflammation markers caught under 50% of relevant disease. 236 false alarms per 1,000 tests. "should not be used as a rule-out test". [A] https://pubmed.ncbi.nlm.nih.gov/31208976/ | Only for a specific question. Never as an all-clear |
| **Uploading a scan report** | Fractures, big tears, history | See 2.2: findings are normal with age. ChatGPT plain-language rewrites: 78 to 100% accurate, harmful errors 0 to 36% (0 to 8% without outliers), 16 studies, older models. [A] https://pubmed.ncbi.nlm.nih.gov/41709102/ | Use to explain, and to rule out. Never let a finding take over as the cause |
| **Second opinion** | Stuck cases | 286 referred to a US centre: same 12%, refined 66%, different 21%. [A] https://pubmed.ncbi.nlm.nih.gov/28374457/ Unusual cases, no check on who was right | When 6 weeks of plan fails |
| **A helper** | Moves the limb, films, reads the gauge | No accuracy study found for a lay helper in muscle and joint tests | Reasonable, unproven |

**Going straight to a physio.** 50,799 US military patients without referral: no reported harm events. Reported events only, and doctors were nearby. [A] https://pubmed.ncbi.nlm.nih.gov/16294989/ A review of 8 studies: better outcomes, fewer visits, no evidence of harm, weak designs. [A] https://pubmed.ncbi.nlm.nih.gov/24029295/

**Alberta specifics, all [S], college and health-service snippets, confirm before relying:**
- "Physiotherapists are primary healthcare practitioners, so you do not need a doctor's referral to access care." Some insurers still want one.
- Physios can order X-ray, ultrasound and MRI only with individual authorization. Public money covers X-ray and ultrasound. MRI they order is private pay. Funding page is old.
- Pharmacists with a practitioner number can order lab tests, tied to managing medicines. So a pharmacist is not the route for "is this arthritis?". Ask a doctor.

## 4. The rules, exact words
### 4.1 Health Canada, Software as a Medical Device (published 18 Dec 2019) [F, quotes]
https://www.canada.ca/en/health-canada/services/drugs-health-products/medical-devices/application-information/guidance-documents/software-medical-device-guidance-document.html
- A device when "It is intended to be used for one or more medical purposes as outlined in the definition of device in the Act" and "It performs these purposes without being part of a hardware medical device". The Act's purposes include "diagnosing, treating, mitigating or preventing a disease, disorder or abnormal physical state".
- To be excluded, "software must meet all the following four criteria". Criterion 3: only supports a professional, patient or caregiver "in making decisions about prevention, diagnosis, or treatment of a disease or condition". Criterion 4: "not intended to replace the clinical judgement of a health care professional to make a clinical diagnosis or treatment decision regarding an individual patient". The user "should have access to the basis for the software's recommendation" so they can "reach a recommendation without primarily relying on the software function".
- Patients include "users not under the care of a healthcare professional".
- Sale: "Currently, Health Canada will only be regulating software that is sold within the meaning of the Act, which generally requires the transfer of ownership of a device from one party to another."
- The Act says "sell" includes "distribute to one or more persons, whether or not the distribution is made for consideration". [S] https://laws-lois.justice.gc.ca/eng/acts/f-27/section-2.html So free sharing can count.
- **Personal use: the page has no text about it.** The sale sentence points towards "not covered" for something you make and only you use. That is my reading, not a ruling.
- If it is a device and diagnoses: non-serious condition Class I or II, serious II or III, critical III.

Examples page [F, quotes] https://www.canada.ca/en/health-canada/services/drugs-health-products/medical-devices/application-information/guidance-documents/software-medical-device-guidance/examples.html
- Under "4.3 Software that is not subject to the Regulations": "Chat-based triage software intended to guide users to the most appropriate form of help based on their medical symptoms." Its advice must be "safe and appropriate clinician-vetted".
- Class I: "Software that is intended for use in rehabilitation and active range of motion assessment."
- Class II: a phone app "to diagnose scoliosis and monitor disease progression". Also a tool where patients enter data and it predicts diabetes risk.
- No example of software that tells a patient the likely name of their problem from symptoms.
**Unclear:** which side "most likely a sore tendon, here is why" falls on. It may support a decision with reasons shown (criteria 3 and 4), or replace a clinician's judgement. A newer 2026 Health Canada guide on machine-learning devices exists; I only saw secondary summaries.

### 4.2 United States [S]
FDA's decision-support guidance: "Software functions that support or provide recommendations to patients or caregivers – not HCPs – meet the definition of a device." https://www.fda.gov/regulatory-information/search-fda-guidance-documents/clinical-decision-support-software The January 2026 update is about software for professionals. FDA has said it may not enforce for some lower-risk patient tools.

### 4.3 Alberta [S, the law site was down]
- Diagnosis: Alberta Health's Health Professions Act handbook (2019) defines it and adds "(this is not a restricted activity)". It also says the Act does not stop unregulated providers from giving health services that are not restricted. https://open.alberta.ca/dataset/c192d461-d590-40f1-adbc-11bf19c25ab1/resource/fbca23e4-b508-4cd2-9b47-f5bc8cdff2a6/download/health-health-professions-act-handbook-2009.pdf
- Physios, Schedule 20, section 3: they "(a) assess physical function, (b) diagnose and treat dysfunction caused by a pain, injury, disease or condition". https://www.cpta.ab.ca/docs/262/Physiotherapy_Scope_of_Practice_in_Alberta_1.pdf
- The College says a physiotherapist "can and should formulate a diagnosis" within scope and competence.
- Titles are protected: physiotherapist, physical therapist. An app must not call itself one.
**Unclear:** nothing I found says how this applies to software. The handbook is from 2019 and the restricted list has since moved into the Act itself. Check the current text.

### 4.4 Anthropic usage policy (effective 8 Dec 2026) [F, saved copy and live page] https://www.anthropic.com/legal/aup
- Medical is a High-risk Area: "diagnosing a condition; recommending, starting, stopping, or adjusting a treatment or medication, including dose; interpreting an individual's symptoms or test results to triage, provide a diagnosis, advise on treatment risks or side effects, or create a treatment plan."
- Rule: "A qualified person must meaningfully review a High-risk AI Recommendation, with the authority to change or modify it, before it is delivered as advice to an individual who might rely on it". That person has "the training or experience to evaluate the output in that field" and "holds a license where applicable law requires one".
- And the person "must be clearly told that AI was used to produce it."
- Not covered: "General information or educational content ... without applying it to the individual's circumstances"; "Wellness content, such as education on sleep, stress, nutrition, or exercise"; "Explaining or helping an individual understand advice, a diagnosis, or a decision that a qualified person has already given them"; "applying a fixed rule, formula, or algorithm where the model exercises no judgment about the individual".
- It "applies to anyone who submits inputs". It lists no exception for using it on yourself.
**Unclear:** whether a private one-user app counts as "delivered as advice to an individual". Only Anthropic can say.
**What this means for the build:** notice that triage is allowed as a non-device by Health Canada but is still High-risk under Anthropic's policy. The two rule sets do not line up.

The project's own CLAUDE.md also says "Not a medical diagnostic tool". If the goal is now diagnosis, that line needs a decision.

## 5. How the rules and the evidence meet
The strongest design is also the one that fits the policy best: the app gathers the story, tests and strength numbers, builds a shortlist, and a physio confirms or changes it. Then the app explains, tracks and flags when the story stops fitting. Every physio visit is also a scored test case. One link, three gains: better accuracy, an answer key, and the review step.

## 6. Not found or not opened
- Any study of a consumer AI against a blinded in-person physio for muscle and joint pain, where patients used it at home themselves.
- Accuracy of a lay helper doing the tests.
- Self-used strap gauges in people with painful joints.
- Any Health Canada text on personal, unsold use. Any Alberta text on software giving a diagnosis.
- Blocked or down: Alberta King's Printer (temporary 503), Alberta open data, College of Physiotherapists of Alberta, Justice Laws, FDA. Those points are snippets. To confirm them, allow open.alberta.ca, cpta.ab.ca, laws-lois.justice.gc.ca and fda.gov, and retry the King's Printer.
- Not researched: research ethics rules, insurance and liability, price of physio visits or scales.
