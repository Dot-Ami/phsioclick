# Angle 4: how good AI is at naming muscle and joint problems, and how to keep it honest

Written 24 December 2026. Plain language. Newest evidence first where possible.

**How each source was read**
- **[F]** I opened the full text and read the parts I cite.
- **[A]** I read the abstract only.
- **[S]** I saw a search snippet or news text only. Treat as weak.

Left out on purpose: things already in `end_questions.md` and `end_sensing.md` (the 1,298-person Oxford study, MediQ, premature closure, SymptomAI basics, AMIE, ConsultMind, DART, PROMIS, camera accuracy).

---

## The short answer

1. From a typed story alone, AI matched the clinic's diagnosis in about half of real muscle and joint patients. In one back pain study it was a third to a half.
2. Specialists given only the story did no better in rheumatology: about a third right.
3. Structured questions plus physical test results lifted AI to 77 to 88% in that same back pain study. The information was the big lever, not the model.
4. A plain question tree that patients answered on a tablet matched the spine surgeon 67% of the time. It was not an LLM.
5. AI is better at "where should you go?" than "what is it?".
6. AI says it is surer than it should be. This held in all 10 systems in the newest rheumatology test.
7. No AI physio service has published an independent test of its diagnoses that I could find. That includes Flok Health.

So the app can become a careful, structured, repeated assessment that gives a short ranked list. The evidence does not support a single confident name.

---

## 1. Real patients: how often the name is right

| Study | Who | What the AI was given | Compared with | Result |
|---|---|---|---|---|
| [Drost 2026](https://pubmed.ncbi.nlm.nih.gov/42299823/) [A] | 140 new muscle and joint outpatients | The patient described symptoms to an LLM. It gave one most likely diagnosis | Clinician's diagnosis after the visit | Disagreed in 45% (abstract also says 67 of 140, which is 48%). So it matched in about 52 to 55% |
| [Ma 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13331072/) [F] | 160 back pain outpatients in Beijing, 20 for each of 8 causes. Diagnosis scored on the 120 muscle and joint cases | Step 1: main complaint only. Step 2: 33 structured items, including exam findings | Two surgeons, after further tests or admission | ChatGPT 5.1: 35.0% then **87.5%**. DeepSeek V3.2: 48.3% then **76.7%** |
| [Benditz 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC9925533/) [F] | 86 back pain patients in a German spine clinic | A fixed question tree on a tablet. No LLM. About 5 minutes | One of two spine surgeons | Same diagnosis in **67.4%**. Too severe in 15.1%, too mild in 7% |
| [Pagano 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11754967/) [F] | 93 people with hip or knee arthritis | Paper questionnaire filled in by the patient | Orthopaedic clinicians | GPT-4o found arthritis in 92.3%. **But people without arthritis were left out**, so false alarms were never tested |
| [Chalhoub 2024](https://pubmed.ncbi.nlm.nih.gov/38417624/) [A] | 97 spine patients | A form, including scan reports | Spine specialist | 70% right. Missed every facet joint case and every spine injury |
| [Daher 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10638599/) [A] | 29 shoulder and elbow patients | A form filled in **by a researcher after the specialist visit**, with scan reports if present | Specialist | 93% right. Small, and the hard work was already done |

**What to take from this**
- The pattern is clear. Better structured information gives better answers.
- These studies differ a lot. Do not line the numbers up as a league table.
- Ma has limits. Step 2 added more history **and** exam findings together, so we can't tell which helped most. Cases were picked to have a confirmed cause, spread evenly, from a big hospital. There was no "ordinary back pain with no clear cause" group. A clinician wrote the notes and did the exam. A person at home would likely do worse.
- Benditz has limits. One hospital, two surgeons, 86 people, paid for by an insurer. Patients did the app **after** seeing the surgeon, so they may have picked up hints.
- Drost makes an important point. Many mismatches were not clear errors. They reflected real doubt, such as knee arthritis versus a meniscus tear, or clinicians using firm labels for vague pain.

### What about people? The ceiling is low for everyone when all you have is the story

- [Krusche 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10796566/) [A], using real rheumatology patients' information: ChatGPT-4 put the right diagnosis first in 35%, rheumatologists in 39%. In the top three: 60% versus 55%.
- For problems that were **not** inflammatory, the first guess was right in only 15% (AI) and 27% (rheumatologists). That group is closest to everyday aches.
- [Gräf 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9548469/) [A], same patients: the Ada app 54%, doctors 32%.
- In Ma [F], even two surgeons did not fully agree before discussion (agreement score 0.784 for the diagnosis, 0.607 for the list of other options; 1 is perfect).

### When people use the tool themselves

- [Knitza 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11303907/) [A], 600 real patients in three rheumatology centres. Ada was right about inflammatory disease in 63%. Rheport was right in 52%. The two tools barely agreed with each other (0.08 to 0.15).

## 2. Written cases: good, but very uneven

- [Chaudhry 2026](https://pubmed.ncbi.nlm.nih.gov/42150324/) [A]: 5 standard cases, 15 runs each, against 1,201 physios. AI right in 20.0 to 83.3%, depending on the case. Specialist physios 19.7 to 79.6%. Non-specialists 7.6 to 60.4%.
  - Specialists beat AI on the low back and hip cases.
  - Specialists **narrowed down step by step** up to 50.0% of the time. AI did so up to 13.3%.
  - Older models (GPT-4, Gemini 2.0).
- [Gehlen 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC11764310/) [A]: 30 made-up bone and joint cases. Specialists 84.4%, four symptom checker apps 35.8%.
- [Self-diagnosis test 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10541638/) [A]: the same questions asked daily for five days. Carpal tunnel 25 of 25 right. Neck spinal cord compression, a serious one, 1 of 25. Old model.
- [Hand conditions 2025](https://pubmed.ncbi.nlm.nih.gov/40007763/) [A]: over 95% for four common hand problems, 60% for thumb-base arthritis.

**What to take from this:** average accuracy hides the weak spots. The app needs a separate honesty rating per body area and per problem.

## 3. "Where should you go?" is a safer question than "what is it?"

- [Scoping review, January 2026, corrected February 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC12803503/) [F]: 34 studies, 37,509 patients, 16 tools.
  - Accuracy ran from 33% to 98%. Sensitivity 39 to 91%. Specificity 23 to 80%.
  - General symptom checkers were often under 50%.
  - Tools built only for muscle and joint triage (DART and Phio) agreed with clinicians over 90% of the time, on **where to go**.
  - The authors found no tool with enough evidence for this job, and advise caution about public use without more testing.
- [Phio in an NHS primary care network, November 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13735353/) [F]: 822 people used it in 12 months. In the first 75 cases it agreed with clinicians in 93.3%, just under the 95% goal. No safety concerns found. The check was small, done once, and clinicians watched over the pathway.
- [Omaolo, Finland, 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11467609/) [F]: real walk-in patients answered a rule-based checker, then a triage nurse judged urgency.
  - Exact match: knee 56.4% (55 people), low back 56.9% (65), shoulder 68.1% (47).
  - Judged safe: 100% for all three. The groups are small, so the true figure could be as low as 92.5 to 94.5%.
  - The trade: it is safe partly because it errs on the careful side.

## 4. Danger signs

- [Shoulder and elbow, 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13205240/) [A, plus methods read in full]: 80 made-up cases, 24 with danger signs, one ChatGPT version (GPT-5.2 Instant), one reply each.
  - It failed to push urgent care in 19 of 72 danger replies (26.4%).
  - **Worst in a patient's voice: 10 of 24 (41.7%).** Asked as a GP 25.0%, as a specialist 12.5%.
  - Changing one key detail failed to change the advice properly in 6 of 20 pairs.
- [Cauda equina, 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13822446/) [A]: five chatbots caught 25 of 25 true emergencies, with 8 of 25 false alarms on the rest. Ten questions, asked once each.
- In Ma [F], even with full information, the two models spotted that a bone marrow cancer was **not** a muscle or joint problem only 55% and 60% of the time. They named cancer that had spread to the spine in only 75% (ChatGPT) and 55% (DeepSeek). There were 20 cases of each.
- A spine study built a **Bayesian network for serious spine problems** with 16 experts ([Hill 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10582804/), [F]). It has 38 inputs.
  - Good at telling apart cauda equina (0.96) and cancer (0.96). A score of 0.5 is a coin flip and 1.0 is perfect.
  - Weak on fracture (0.70), infection (0.60) and nerve root problems (0.59).
  - Tested on a small set of worked cases, not a clinic. Still, it shows the method can say **which** answers to trust.

**What to take from this:** danger signs must be fixed rules that run before the AI speaks. The AI must never be the only thing that decides "this is urgent".

## 5. AI physio services in real use

**Flok Health (UK)**
- It is a Class IIa medical device and is registered with the care regulator in England. [S]
- News in August 2026 said its approval was widened to all muscle, joint and pelvic pathways, live in 14 NHS regions. ([source](https://www.resultsense.com/news/2026-08-25-flok-ai-physiotherapy-clearance/), [S])
- The 12-week Cambridgeshire figures (over 2,500 patients, back pain waits down 55%) come from the company and the trust. ([source](https://www.digitalhealth.net/?p=236829), [S]) They measure waiting, not whether the diagnosis was right.
- Reports of people feeling better differ between sources (75% and 86%), with no clear denominators. [S]
- **I found no peer-reviewed or independent study of its diagnosis, missed danger signs or results.** I searched Europe PMC for the company name. The only hit was a theory paper.
- UK guidance body NICE in 2024 put Flok in the "research only" group for low back pain, citing no clinical evidence. ([source](https://www.nice.org.uk/guidance/htg712/chapter/1-Recommendations), [S]. I could not open the page.) This may have changed since.
- A device class says what a tool may be sold for. It does not prove accuracy.

**Sword and Hinge**
- I found no published test of AI diagnosis, danger-sign misses or agreement with clinicians. What they publish is about treatment results.

**Does AI advice improve results?**
- [SupportPrim trial, Norway](https://pmc.ncbi.nlm.nih.gov/articles/PMC12004987/) [A]: 44 physios, 724 patients. The AI suggested treatment from past patients who did well.
  - Felt better at 12 weeks: 55.4% with AI, 54.8% without. No difference.
  - Clear gain in function: **59.7% with AI, 70.3% without.** Worse with AI, though under the size set in advance as meaningful.
- [CrossCover trial, UK GPs, October 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13671679/) [F, results section]: 10,182 eligible patients, but the tool was used in 365 (8.6%). When it was used, poor care fell to 3% (2 of 60) from 25% (15 of 60). That comparison only counts visits where the tool was used, so it flatters the tool.
- [Swiss trial, December 2026](https://pubmed.ncbi.nlm.nih.gov/43171581/) [A]: adding an AI programme to physio, 60 people. The extra gain was not statistically clear (P = .11).
- [Kenya clinics trial, June 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13472850/) [A]: 9,691 patients, general care. Treatment failure 2.2% with AI, 2.0% without. Safe, but no proven gain.

**What to take from this:** a clever match is not the same as getting better. The app must track the person's own function over time and change course when it is not working.

## 6. How sure AI is when it is wrong

- [RheumBench, November 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13796537/) [F]: 100 rheumatology cases, 70 of them for diagnosis, 10 AI systems.
  - Best first guess 57.1% (GPT-5.6 Sol). Best top three 67.1% (a Claude model).
  - **Every system claimed more confidence than it earned.** The two best were about 16 points too sure. The worst was 70 points too sure. Two certified medical products were 57 and 59 points too sure.
  - Only 3 of 10 gave confidence numbers that carried any useful signal.
  - Being certified did not make a system better.
  - Mostly rare diseases, so common aches could look different.
- [Savage 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC11648734/) [A]: asking a model how sure it is "consistently overestimates". **Asking several times and seeing whether the answers agree** worked best, but only fairly well (0.66 to 0.79, where 0.5 is a coin flip). Older models.
- [Review of AI holding back, June 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13631354/) [F]: gains from repeat asking were modest, and one study found it hurt when used alone. Most working methods sit **outside** the model.
- A model can be steadily wrong. Agreement with itself is not proof.

### What happens when you show confidence to people

- [149 lay people, November 2026](https://pubmed.ncbi.nlm.nih.gov/43051007/) [A]: a "high confidence" badge that meant nothing made people 4.2 points better when the AI was right and **6.7 points worse when it was wrong**. General knowledge questions, not health.
- [227 doctors, November 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13809211/) [A]: showing uncertainty helped overall but did not reliably stop people following wrong advice. It helped more when it said **why** the tool was unsure.
- [44 AI-trained doctors, NEJM AI 2026](https://pubmed.ncbi.nlm.nih.gov/42932681/) [A]: wrong AI suggestions cut accuracy from 84.9% to 73.3%, even after 20 hours of training in how to question AI.

## 7. Ways to keep it honest

**Put a gate outside the model**
- [UncertainDx, December 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13862986/) [F]: 100 staged cases. Without a gate, the AI committed too early in 43 of 100. Told to be humble, 4 of 100. With an outside gate, 0 of 100.
- Under pressure to answer, the model tried to commit in 496 of 500 runs. The gate held every time. Humble wording alone still failed in 2.6%.
- Limits: one author, written cases, and the zero is partly built in by design. It measures committing too soon, not being right.

**Keep the odds outside the model, with real base rates**
- [Yale, February 2026](https://pmc.ncbi.nlm.nih.gov/articles/PMC13037032/) [A]: 500 real chest pain visits. GPT-4o guessed rare dangers far too often. It caught 79.3% of them but cleared only 45.2% of the rest.
- Telling it the real base rates raised that to 83.0%, but it then caught only 30.4% of the dangers.
- The lesson: do not use one dial for both jobs. Use base rates for the everyday list. Use separate fixed rules for danger.
- Its question order hardly matched the best order worked out by a probability network. The next question should come from the board, not the chat.
- [ProbMedTOD, November 2026](https://arxiv.org/abs/2611.24535) [A]: a probability network keeps score and the LLM talks. It beat the LLM alone, most for small models. Simulated patients only.
- [MedMSA, 2026](https://arxiv.org/abs/2605.09716) [F]: when the LLM **invented** the probabilities, a doctor judged one "much too high". Only four cases. The gain was that people could see and fix the numbers.

**Use more than one opinion**
- [Zöller 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12184336/) [F]: 2,133 written cases, 40,762 doctors' answers, five LLMs.
  - Five LLMs together beat each one alone for getting the answer into the top five. For the single first guess they only tied with the best one.
  - Doctors plus LLMs beat either alone. They make different mistakes. When an LLM missed the answer completely, a single doctor still had it in 30 to 38% of those cases.
  - Not muscle and joint cases. Older models.

**Let it say "I can't tell"**
- The German tree [F] checks its first idea with a second block of questions. If fewer than 65% fit, it tries the next idea. If that fails too, it says it cannot be sure and sends the person to a doctor. This is a ready pattern to copy.

---

## 8. What this means for the design

1. **Danger rules first.** Fixed, written by people, checked before any AI text appears.
2. **Structured questions, not free chat.** The chat can be friendly, but it must fill in a fixed list.
3. **Home tests as real inputs.** Moving from the bare complaint to full history plus exam findings was the biggest gain seen. A home test is weaker than a clinician's, so give it less weight.
4. **A board outside the AI.** It holds the possible problems, starting odds from real base rates, and what each answer does to them. The AI explains it. The AI does not set the numbers.
5. **The board picks the next question.** Choose the one that best separates the top two ideas.
6. **A gate before any "most likely".** Needed: danger rules clear, key questions answered, at least one test done, a clear gap between first and second.
7. **Ask several times, and with more than one model where possible.** Disagreement means "not sure". Agreement does not mean "right".
8. **Show a short list, not one name.** Up to three, with what fits, what doesn't fit, and what would change it. Use plain words, not a percentage or a confidence badge.
9. **Say "I can't tell" as a normal result.** Then give the next step.
10. **Rate honesty per area.** Knee, back and shoulder can earn different trust.
11. **Retest over time.** Check function every couple of weeks. If it is not moving, reopen the board.
12. **Get a physio to check the unsure ones.** This is where a second opinion adds most.
13. **Keep score.** Each time a clinician gives a diagnosis, record what the app said first. That is the only way to learn how accurate it is for this person.

**On the word "diagnose":** the evidence supports "the most likely explanations, how sure we are, and what to do next". It does not support "you have X". Tools that claim to diagnose are regulated as medical devices, as Flok is.

---

## 9. What I could not find

- Any independent or peer-reviewed test of Flok Health's diagnoses, missed danger signs or results.
- Any regulator's own record for Flok. I only saw news reports. NICE's page was blocked here.
- Any published AI diagnosis or danger-sign accuracy from Sword or Hinge.
- Any study of a person at home, using AI plus self-tests, checked against a confirmed muscle or joint diagnosis. **This is exactly what the app wants to do, and nobody seems to have tested it.**
- Any test in real muscle and joint patients of a probability board joined to an LLM.
- Any measure of how well AI judges its own certainty on common shoulder, knee or back problems.
- The newest models tested on real muscle and joint patients who speak for themselves.
- Muscle and joint results split out from the big SymptomAI study.
- Any AI study on naming tight or weak muscles, or on balance between muscles. Every study above is about named conditions.

## 10. Trust notes

- Some studies here use older models. New ones may do better. The gap between story and exam is about missing information, so a better model will not close it alone.
- "Right" usually means "matched a clinician". Clinicians disagree too, so 100% is not possible.
- Blocked here: arXiv, medRxiv, NICE, Flok's own site, Nature. I used PubMed, Europe PMC, the Hugging Face copy of papers, and web search.
