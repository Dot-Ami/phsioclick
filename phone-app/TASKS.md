# Task list

What is left to build, to test and to decide. Tick things off here. How to work on it: `HANDOFF.md`.

## 1. To test first

- [ ] **On a real phone.** Nobody has done it yet. Is the 3D body smooth? Do the exercises run? Is everything still there after closing the app?
- [ ] **The live AI inside the app.** It can only be tested by the owner, in the app. Try the chat, the second reader (it should notice a worrying sentence that was not in the fixed words) and the reading voice.
- [ ] **The photo check on a real phone, with real people.** It was built and tested on drawn figures. Does the model load (13.8 MB)? Are the points on the right places in a normal room? Are left and right ever swapped? Do the limits hold (arms 20 degrees, feet 15)?
- [ ] **The look by the AI at a photo.** Needs `sample: { images: true }` in the declaration. Never tried live. Does it name the leg they stand on?
- [ ] **The tests of both sides, done by real people.** Can they follow the steps? How far apart are two tries on two days? That would replace the rules of thumb in `OFF` (`site/sides.js`).
- [ ] **A real physiotherapist or doctor.** Rules, danger signs, health facts, the 344 care records, the under-18 texts and the numbers that say a goal is reached were all written and re-read by AI only. Idea: a review pack, one page for each body part, with a box to tick or correct.
- [ ] **Danger words with new sentences.** Three fair rounds on 29 December, fixed words alone: emergencies 43 of 60, 74 of 80 and 41 of 50 at once. Hints of self-harm only 14 of 40 and 16 of 50. The small AI reader caught 99 of 100 of the last set, with no false alarm in 100 harmless ones. More word rules are not the way: **test the reader inside the live app** with the sentences of `tests/unseen/5/`, then with new ones. How: `tests/unseen/README.md`.
- [ ] **Problems without a written test.** More than 700 of the 929 were never tried on a described patient.
- [ ] **Old phones and slow networks.** The first visit to the whole-body view loads about 2.2 MB (0.5 MB when packed). Speed was only measured in software drawing.

## 2. To build: the must-have list

The owner marked these on 23 December.

| Feature | Where it stands |
|---|---|
| Tell it once | Built |
| Questions that fit | Built |
| Threads between problems | Built (Links) |
| Hand it to a real physio | Built (a page for a professional, in the record) |
| Problems graduate | Built (levels, and a place for what is gone) |
| Test it on yourself | Partly. Links proposes a safe test of a few weeks. It doesn't run it for you or give the result |
| Time machine | Partly. The story shows every day. You can't yet slide back to a date and see what it believed then |
| Owns up when it's wrong | Partly. It says when it changed its mind. It doesn't keep score of its own guesses |
| 40-second joint check | **To build.** Can be done in this app with the capability `motion` |
| Watches you move | Partly. A photo or a clip of up to a few seconds is measured on the phone (Photo check). It doesn't watch live while you train |
| Your ghost | **To build**, after "watches you move" |
| Your double | **To build.** The 3D body shows every exercise, but it isn't you |
| Talk over it mid-set | **To build.** Can be done in this app with the capability `dictation` or `speech` |
| Just say what you ate | **To build.** Honest ranges, never a made-up exact number. The rules about trouble with eating stay in charge |
| Learns what you really burn | **To build**, after food and weight are kept |
| What-if you | **To build** from the record |
| Your year as a film | **To build** once there are months of data |

The capabilities were seen in the list for this account on 26 December. None of them has been tried. Read their page with `describe_capabilities` first, declare them, then publish the code.

Marked as nice to have: notices life changed, load glow (partly there: muscles light up by how hard they work), coach in your glasses, one plan for everything (partly there: Today joins issues and goals), the quiet cart, no logging ever, the 3 a.m. voice. Marked as skip: a kitchen that heals with you.

## 3. To improve

Found by the reviewers, or left open on purpose. None of them makes a plan break a rule.

Plans and goals:
- [ ] With six issues and skipped sessions, one issue can wait 5 to 6 days for its turn.
- [ ] With many plans at once a day can get long: 84 minutes for one made-up person with six plans.
- [ ] With five goals that share muscles, a run comes only about every fourth day.
- [ ] 15 of the 233 goals stop changing after week 12 for people of 65 and older who only have a band. 12 of them wait for a tool and say so.
- [ ] The goal search finds the wrong goals for "chase my dog" and nothing for "do the worm".
- [ ] "My doctor said no running" holds back every hard part of a goal, also hard work without running (402 of 698 goal cards in one test). It is the careful side, but too much. Rule: `rec.limits && v.hard > 1` in `why.js`.
- [ ] A rower or a hard ride with a very sore lower back is judged by a few everyday triggers only (sitting, bending). Think about it with a professional.

Reading what is typed:
- [ ] When the AI can't be reached, about one in four harmless messages that mention a body word opens the list of danger signs.
- [ ] A made-up word of 4,000 letters without a space took almost 2 seconds to check.
- [ ] "He gave me the all clear" is heard as a limit. "Out of breath after two flights of stairs" opens the list of signs.
- [ ] A plain fact about somebody else, like "my husband has osteoporosis", is still saved in the own record.
- [ ] Some health facts are noted but change nothing yet: a stent four months ago, a weight-loss medicine together with hardly eating.
- [ ] Words for operations stand in two lists (`honest.js` and `health.js`). Make it one.

Pictures:
- [ ] Exercises that still look weak: ball on the buttock, ball under the foot, triceps with a band, lateral raise, sole stretch, knee to wall, doorway stretch, calf stretch, hip thrust (the plate covers the ribs), side bend, prone T and Y.
- [ ] Hair in one clump, few points round the mouth, some loose nerve ends, shorts that stand off in some poses.
- [ ] Muscle glow by effort comes from the physics model for 44 of 141 exercises. The rest only tell leaders from helpers.

Sources:
- [ ] 104 of the 929 problems have no source. Nearly all percentages are estimates by an AI.
- [ ] Treatments that count as strong or moderate but name no study of their own: 45% of the strong ones and 42% of the moderate ones. Find a study or lower the mark.

## 4. To decide (the owner)

- [ ] Which body part to make perfect first. The shoulder was the idea.
- [ ] One visit to a physiotherapist, to compare what they find with what the app finds.
- [ ] Paying a physiotherapist to check the rules.
- [ ] iPhone or Android first, for the real phone app.
- [ ] Private at first, or for others too. For others it needs legal advice about health apps.
- [ ] Health chats are answered by an AI in the United States. Is that all right?
- [x] Bring the work into `main`, so new chats find it by themselves. Done on 29 December.
- [ ] 23 of the 216 published patients come from reports with a "no changes" licence, and this repository is public. Leave their short retellings in, or take them out? The app itself does not use them, only the exam does.

## 5. Later: the real phone app

- [ ] Expo and TypeScript, a database in Canada, the AI only reached from the server. The plan is on the page "Body coach plan".

## Done

- [x] The full record, the pattern finder, the program that questions itself, hands-on checks, the muscle book
- [x] An AI that has to prove what it saves and says, and a second reader
- [x] A space for every issue and every goal
- [x] The detailed 3D body with all views, and 141 exercises shown by it
- [x] 929 problems, 233 goals, how they are linked, and how strongly
- [x] The exam with 216 published patients
- [x] The faults the independent AI reviewers have found so far, except the small ones in section 3
