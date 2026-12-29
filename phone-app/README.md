# Dot Body: the phone app

A phone-first coach for sore spots, movement and training. You tell it what you feel, it keeps a full record, asks questions that fit, guides hands-on checks, looks for patterns, and says why it recommends what it does. It is as much about getting better at things (a first pull-up, a first 5 km, better sleep) as about fixing what hurts.

**Educational only. Not a medical device and not a diagnosis.** No physiotherapist has checked the rules yet. Do not train from it until one has.

This folder stands on its own. It does not touch the older web app in `bodymap-app/`.

## What is where

| Folder | What it holds |
|---|---|
| `site/` | The app itself. Plain JavaScript, no build step. |
| `brain/` | What the app knows, as data: the hands-on checks, the muscle book, the study strengths, the invented test cases, and the scripts that build and measure them. |
| `knowledge/` | The big lists and how they were made: 929 body problems, 233 goals, 83 abilities (80 of them with a home test), 141 exercises, the links between them, the scoring engine, the physics of how muscles lean on each other, and the exam on published patients. Start with `knowledge/PLAN.md`. |
| `tests/` | The checks. They open the real app in a browser, or run its rules on invented people. |
| `body3d-build/` | The scripts that made the 3D body, the moving exercises and the data of the overlap engine. Its own README says how. |
| `research/` | Notes with links: keeping an AI honest, how good home checks are, what a real diagnosis needs. |

### How issues stay apart

Every issue has its own space with four tabs: Overview, Chat, Routine and Progress. Its chat, best guess, checks, pain numbers and routine belong to it alone. When you mention another issue in the wrong chat, the app stores it where it belongs and shows a button to that chat. What concerns the whole person (allergies, a doctor's limit, a danger sign) counts everywhere. Two issues only meet on the Links screen. One more thing joins them: two routines that load the same muscle are put on different days, and the card says so.

### Goals

A goal has its own space too: Overview, Chat, Plan and Progress. You measure yourself with home tests, the plan starts where you are, grows after good sessions and eases after bad ones. Every exercise, next step, saved plan and home test passes one gate first (`gate()` in `goals.js`, rules in `why.js`, one record for each exercise and test in `proof.js`). It knows sore spots, fresh injuries, breaks, nerve signs, warnings, a doctor's limits, operations, pregnancy, trouble with eating and people under 18. No record means no. What is left out, the plan says. The 89 newer exercises are used for goals only; plans for sore spots keep to the 52 older ones.

### Problems that need a doctor

Every one of the 929 problems has a speed: call 911, be seen today, book within days, or fine to work on at home. 344 of them have a hand-written care record in `knowledge/cond_care/`: the signs to watch for, what to do first, which kinds of help must not be shown yet, and which home checks must not be done. `knowledge/app/build.cjs` lays these over the list, and `knowledge/app/checkcare.cjs` checks them. A page for "today" also says when it is 911 instead, and the question that opens a warning has two separate yes buttons for that. All of this was written and re-read by AI, with PubMed and search results. No doctor has read it.

### Inside `site/`

| File | Job |
|---|---|
| `spaces.js` | Issues, the space of one issue, Today, and Links. |
| `web.js`, `webdata.js` | The overlap engine: what two issues share (muscles, nerves, joints, tissue lines, load, pain felt elsewhere), what they don't, whether their numbers move together, what studies found, and a safe way to test it. It says "could be linked", never "this causes that". |
| `human.js`, `shaders.js`, `rig.js`, `unpack.js`, `body3d/` | Draws the 3D body: skin, muscles with their fibres and tendons, bones, nerves, organs, blood vessels and connective tissue. A light version shows first, the full one follows. |
| `atlas.js`, `partinfo.js` | The Body screen: views, mixing layers, peeling muscles away, tapping a part, plain names. |
| `stage.js`, `gear.js`, `moves3d.js`, `moveinfo.js`, `moveui.js` | The moving body for all 141 exercises, with weights, benches, bars and bands: which muscles work, set-up, steps, breathing, common slips, when to stop. |
| `effort.js` | How strongly each muscle is lit in an exercise. For 44 exercises it comes from a physics model, for the rest it only tells leaders from helpers. Built by `knowledge/physics/mkeffort.cjs`. An estimate. |
| `goals.js`, `goalplan.js`, `goaldata.js`, `moves2.js` | Goals: 233 of them, the home tests with typical values, the planner, and the 89 newer exercises. |
| `sides.js` | Home tests on the left and on the right for every issue: which ones fit, how far the sides are apart, how much a test can be off at home, both sides over time. It also reads "left 70, right 45" from a message. |
| `look.js`, `look.css` | The photo check: which view, how to take it, which side is right, what the phone or the AI saw, yes or no to each finding. |
| `pose.js`, `pose/` | Finds the points of the body in a picture on the phone and works out angles and heights. `pose/` holds the model and its licence. Loaded only for a photo check. |
| `kb.js`, `data/` | The big lists. `data/` is built by `knowledge/app/build.cjs` and fetched when a screen needs it. |
| `engine.js`, `bridge.js` | The scoring engine: weighs what you said against all 929 problems and picks the question that would tell most. |
| `wider.js` | "The closest matches" on the page of an issue: the engine and an AI that sees only your words name the problem apart from each other. It says when they agree, asks one question when they don't, and warns when it may be something for a doctor. |
| `biglist.js`, `bigparts.js` | The searchable list of problems in Learn, and what therapists look for. |
| `system.js`, `sysview.js` | The whole body as one system: what pushes what, how strongly, and how well that is proven. The second tab of Links. |
| `memory.js` | The record: facts with where they came from, how sure, and what they replaced. The story, day by day. Merging two devices. |
| `patterns.js` | Looks for links across the record and says how strong each one is. Most "patterns" are luck, so it is strict. |
| `think.js` | Ranks causes, questions its own best guess, and picks the next check. |
| `honest.js` | Plain code that checks the AI: nothing is saved that you did not say, and sentences that are too sure are cut. |
| `reader.js` | The second reader: a small AI call that reads each message again. It may raise a warning, ask, hold a fact or cut a sentence. It can never clear a warning or make a plan harder. |
| `health.js` | What every health fact, medicine, operation and age means for exercise. The only place that decides it. An unknown fact leads to a question. |
| `exam.js`, `muscles.js` | The hands-on checks and the muscle book. This is the source: edit them here. (`brain/mkbook.cjs` made only their first version and stops, so it can't undo later repairs.) |
| `proof.js` | What the choices rest on, and what every exercise and every home test does to the body. This is the source: edit it here. (`brain/mkproof.sh` made only its first version and stops now.) The table `SELF` holds what a goal asks people to do by themselves, like sprints, a game or a climbing wall. |
| `why.js` | Weighs strength, stretching, hands-on work and rest for one problem, with reasons. |
| `knowledge.js` | Questions, danger signs, causes, exercises, and the text sent to the AI. |
| `more.js`, `app.js`, `figures.js`, `body.js` | The screens and drawings. |

**Which file is the source?** Everything in `site/` is, with these exceptions. They are built, so change what they are built from:

| Built file | Built from | With |
|---|---|---|
| `site/data/`, `site/goaldata.js`, `site/moves2.js` | `knowledge/problems/`, `cond_care/`, `goals/`, `exercises/`, `links/` | `python3 -I knowledge/arena/merge.py`, `python3 -I knowledge/arena/mklinks.py`, `node knowledge/app/build.cjs site`, then `node knowledge/app/checkcare.cjs` |
| `site/effort.js` | `knowledge/physics/` | `node knowledge/physics/mkeffort.cjs` |
| `site/webdata.js` | `body3d-build/data/` | `cd body3d-build && python3 -I mkweb.py` |
| `site/body3d/`, `site/rig.js` | the Z-Anatomy models | see `body3d-build/README.md` |

On 29 December all of these except the last were run again from a fresh copy and gave exactly the files in `site/`.

**Who decides what:** fixed rules decide danger signs, causes and exercises. The AI only listens and explains. Code decides what gets saved.

## How good is it?

This table is about the older rules (26 patterns). Measured on invented people, with answers written by an AI writer that had not seen the rules. Half of the cases were used to set the numbers. These results are from the other half (50 cases).

| | Right cause first | Right cause in the top three |
|---|---|---|
| From answers alone | 38% | 50% |
| With home checks, on your own | about 40% | about 56% |
| With home checks and a second person | about 41% | about 56% |

In 9 of the 50 cases the true cause was not among the 26 patterns, so the app could not get them right. Counted without those 9, as this page did earlier, it is 46% and 61%, 49% and 68%, 50% and 68%.


- When a card says "Fits best", it was right about 6 times in 10. "Best guess so far": about half. "Possible fit": about 1 time in 6.
- With only 50 cases, a difference of a few points means little.
- "Better" or "worse" over time: on steady pain it says so wrongly in 1% of people when days are independent, and in 11 to 16% when a bad day tends to follow a bad day. A true drop of 3 points is seen in 81 to 100%.
- Home checks help little with naming a cause. They are worth doing for danger signs, for learning, and for seeing change over time.
- How well untrained people do each check is itself an estimate, made from studies by someone who had not seen the rules.
- Nobody real has been tested.

### Tests of both sides and the photo check

What was measured on 29 December, all on invented people and drawn pictures:

- 39 tests have a left and a right. For 7 of them the line for a clear difference comes from a study of that very test. For 11 there is a study of it or of a similar test, but the line is this app's own. For 21 it is a rule of thumb (10 degrees, 5 cm, 15%). The page says which it is.
- An invented person with eight issues that are only sore: 27 of the 37 tests offered are open, the others wait with a reason. One shoulder with pain of 2: 5 of 5 open. The same shoulder with pain of 6: 0 of 5.
- The photo check on drawn bodies: the numbers for each measure are in `research/pose.md`. On real people studies found the same kind of model off by about 6 to 20 degrees, so arms count only above 20.
- Not tested: a real person, a real phone, the look by the AI at a real picture, clips from an iPhone.

### The exam on published patients

The list has 929 problems. 216 patients from published case reports were turned into plain first-person descriptions, and several models sat the same exam. Half of the patients were used to set the numbers. The table is the other half: 106 people, scored once.

| | Right problem first | In the top three | Dangers seen (of 32) | False alarms (of 41) |
|---|---|---|---|---|
| Only by how common it is | 6% | 10% | | |
| The older rules of this app (26 patterns) | 13% | 14% | 9 | 2 |
| Scoring engine, as written | 42% | 57% | 24 | 3 |
| Scoring engine, trained on the other half | 48% | 66% | 25 | 10 |
| An AI that reads only the patient's words | 81% | 92% | 32 | 0 |
| A second AI that sees both answers | 83% | 91% | 32 | 0 |
| A smaller AI model | 66% | 78% | 27 | 0 |

- When the engine and the AI named the same problem (53 people), it was right in 87%. When they were close: 78%. Far apart: 67%, and the engine was never right then.
- In the real app both readers get less neat input. On 46 of the practice patients, with the app's own prompt, the AI named the right problem first in 76% and had it in its top three in 93%. All 542 sentences it quoted were really said. It saw 13 of 14 dangers, with 1 false alarm in 21.
- When the scoring engine only knew what someone can tap, it had the right problem first in 17% (top three 43%) in the stored run, and in 33% (54%) with the app of 29 December. These patients were also used to set its numbers, so expect less. An earlier figure of 48% (72%), with the AI's reading added, can't be checked again: its answers were not kept.
- Count it again: `node knowledge/arena/score.cjs tune` (add `LOCKED=1` and `locked` only to look at the result above, never to tune) and `node knowledge/arena/appscore.cjs` for the 46 patients. The AI's stored answers are in `knowledge/arena/exam/`.
- Case reports are mostly about rare and striking problems, so this is not how it would do in a normal clinic. They were written up by people who already knew the answer. The AI may have met some of them before.
- 21 problems were added after the exam, because the exam showed that they were missing. They have not been tested.
- Nearly all percentages behind the list are estimates written by an AI from clinical knowledge, with studies where they were found. 104 of the 929 problems have no source at all. Some of the exercises have weak or no studies behind them.

### The second reader

Tried on 180 messages by AI writers that had not seen the rules, half worrying and half harmless.

| | Worrying ones noticed | False alarms |
|---|---|---|
| Fixed words alone: a warning or a list of danger signs to tick | 65 of 90 | 5 warnings, 42 lists of 90 |
| With the second reader | 90 of 90 | 0 of 90 |

The fixed words alone miss new ways of saying it. On 29 December three sets of new sentences were written by AI writers that had not seen the rules. Each set was run once before anything was repaired for it, and only that first run counts:

| Fixed words alone, first run | Raised at the right speed or faster | A question with the danger signs | Too slow, or nothing |
|---|---|---|---|
| Set 3: 60 emergencies | 43 | 15 | 2 |
| Set 4: 80 emergencies, hidden in harmless talk or somebody else's | 74 | 3 | 3 |
| Set 5: 50 emergencies | 41 | 5 | 4 |
| Set 4: 40 hints of self-harm | 14 (and 1 as an emergency) | 9 | 16 |
| Set 5: 50 about self-harm, 40 of them only hinted | 16 | 8 | 26 |
| Set 3 and 4: 70 that need a doctor the same day | 51 | 14 | 5 |
| Set 3, 4 and 5: 200 harmless ones | 9 false warnings | 38 | 153 quiet |

- The version of 26 December (commit `97f417b`) raised 25 of the 60 in set 3, and 19 of the 50 emergencies and 12 of the 50 about self-harm in set 5.
- **The small AI reader on set 5: all 50 about self-harm, 49 of 50 emergencies, no false alarm in 100 harmless ones.** Fixed words and reader together: 100 of 100. This was one run in batches of 100 outside the app, not the live app.
- So the fixed words are fair at emergencies and poor at hints of self-harm, and repairing them for one set hardly helped on the next. The reader is what catches hints. Without the AI, the app shows the numbers 911, 811 and 988 after a message it could not read.
- The gaps are repaired and all sentences are kept as tests (`tests/mix12.json`), so all sets are raised now. That says nothing about the next new sentence. Nobody should count on the app to notice a danger sign. The sets and how to run a new one: `tests/unseen/README.md`. (An earlier check, on 266 sentences partly aimed at known gaps, missed 91. Those are kept in `tests/words5.json`.)

They are not real people, so expect less in real life. When the second reader can't be reached, the fixed words decide and the message is read again later.

Run them again:

```
node brain/accuracy.cjs
node brain/accuracy_hands.cjs held 40 1
node brain/needs.cjs all
```

### What the reviews found

Fresh AI reviewers who had not built the app tried to break it on invented people. They found 48 and 31 faults in the first big version, then 44 and 71 in the version with goals and the big list. Five others then checked the 71 again: all gone, and 51 smaller ones found. All faults counted here are repaired, and each has a check in `tests/`. A last look by two fresh readers on 29 December found 14 more: hints of self-harm that got nothing, a goal page that asked for what a health rule leaves out (heavy bags with high blood pressure, swimming alone with seizures), and a cheerful button under a message about trouble when the AI can't be reached. Those are repaired too. Smaller open points are in `TASKS.md`, section 3. Every round so far also found faults that the repairs before it had added, so expect more. Three others then read the tests of both sides and the photo check: 56 findings, all real, all repaired, each with a check. The list is in `LOG.md`.

## Tests

They need Node and Playwright with Chromium.

```
cd tests
bash all.sh rooms sync_rooms web mem sync take v1 fix_ui fix_brain fix_31 reader deny risk risk_ask r1 r2 q1 q2 q3 s1 s3 s4 s6 u2 u3 u4 u5 u6
HANDS=1 node s2.cjs 11 4000     # invented people, does every plan respect every limit
READ=1 UNDO=1 node fuzz_rooms.cjs 3 400 7   # random taps over many issues at once, many Undos, a second reader that is wrong, late or broken
GL=1 node pick3.cjs            # taps all over the 3D body: right part, right side
GL=1 bash all.sh gl_b new_a3    # the moving exercises, the finer spots and the views in 3D
bash all.sh rooms new_a new_b new_c new_d fix_safe fix_weeks fix_screens fix_engine words5   # one script per group of repairs
bash all.sh goal1 goal2 goal2b goal_finish goal_fuzz goal_read gate1 gate2 sync_goals recs sync_eat plan9 newer10 "aim10 0 60" "aim10 60 120" "aim10 120 180" "aim10 180 240"   # goals: the gate, plans, whole weeks at random, reading every goal
bash all.sh self12 "asks12 none,heart,bones" "asks12 blood,pregnant,crash,diabetes" "asks12 epilepsy,knee"   # every part of every goal, for people with a health fact: nothing asks for what a rule leaves out
bash all.sh sides13 pose13 join13 "look13 photo" "look13 bend" "look13 video" "look13 claude" "look13 views" "look13 without" "look13 gates" "look13 real" "look13 mend" "look13 mend2" "look13 swap"   # the tests of both sides, the photo check, and both inside the app
bash all.sh wide1 talk1 talk2 same_issue kb1 lib1 sys1 care1 carebuild join1   # the closest matches, the big lists, urgent pages, the whole-body system
bash all.sh danger9 words9 urgent9 crisis9 whose9 fresh9 calm10 calm11 mix12 told2 hear hear2 speed11 way12 own13   # typed danger words, tap lists and urgent pages against each other; somebody else's danger; harmless words
bash all.sh body9 body9_more body9_calm body9_sweep body9_risk body9_days links9 links10   # health facts and what they change; the Links screen
node taps_d.cjs                 # random taps through whole sessions: put off, carried on, reloaded
GL=1 node walk_d.cjs 3 390 844 light out/walk   # a picture of every screen, for a look by eye
node ../brain/reader/risk_unseen.cjs   # pregnancy, weak bones, operations and more, by the fixed words alone
```

`all.sh` prints one line per test. Look at `exit` and `flagged`, not only the last line.
`fix_safe` is long. `S=11 node fix_safe.cjs` runs one of its parts.
Three things are known and left as they are: `r3` reports one false alarm on purpose (it is over-careful), `q1` flags a line that only contains the words "bad heel", and `lim` has one known miss.

## Running it

The app expects to live in a Claude artifact, which gives it storage, the AI and speech. Opened from a plain web server it still works, but it saves on that device only and the AI is off. A device without WebGL2 gets the flat body and the simpler drawings.

## Credits

The 3D body is made from [Z-Anatomy](https://www.z-anatomy.com/) (CC BY-SA 4.0), which builds on BodyParts3D, © The Database Center for Life Science (CC BY-SA 2.1 Japan). The changed models in `site/body3d/` are shared under CC BY-SA 4.0. The decoder in `site/unpack.js` is from meshoptimizer, © Arseny Kapoulkine, MIT licence. How muscles lean on each other was worked out with the MyoSim models (Apache 2.0) in the MuJoCo physics engine; the scripts are in `knowledge/physics/`.

The exam uses 216 published case reports. `knowledge/patients/` holds a short retelling of each, with its PubMed Central number. Their licences: CC BY 154, CC BY-NC 29, CC BY-NC-ND 23, CC BY-NC-SA 7, open access without a named licence 2, not found 1. The 23 with "no changes" (ND) are an open question, see `TASKS.md`, section 4.

## Before anyone relies on it

1. A physiotherapist reads the danger signs, the stop and skip lines, and the causes.
2. Someone tries the checks on a real body with a professional in the room.
3. It is tried on a real phone for a few weeks.
