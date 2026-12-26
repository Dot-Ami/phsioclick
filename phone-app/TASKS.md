# Task list

What is left to build, to test and to decide. Tick things off here. How to work on it: `HANDOFF.md`.

## 1. To test first

- [ ] **On a real phone.** Nobody has done it yet. Is the 3D body smooth? Do the exercises run? Is everything still there after closing the app?
- [ ] **The live AI inside the app.** It can only be tested by the owner, in the app. Try the chat, the second reader (it should notice a worrying sentence that was not in the fixed words) and the reading voice.
- [ ] **A real physiotherapist or doctor.** Rules, danger signs, health facts, the 344 care records, the under-18 texts and the numbers that say a goal is reached were all written and re-read by AI only. Idea: a review pack, one page for each body part, with a box to tick or correct.
- [ ] **Danger words with new sentences.** Written by someone who has not read the rules. Sets that were used once are in `tests/unseen/` and can't be used for a fair number again.
- [ ] **Problems without a written test.** More than 800 of the 929 were never tried on a described patient.
- [ ] **Old phones and slow networks.** The first visit to the whole-body view loads about 1.9 MB. Speed was only measured in software drawing.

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
| Watches you move | **To build.** Can be done in this app with the capability `camera` and a pose model that runs on the phone |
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

(being filled in: the last check is under way)

## 4. To decide (the owner)

- [ ] Which body part to make perfect first. The shoulder was the idea.
- [ ] One visit to a physiotherapist, to compare what they find with what the app finds.
- [ ] Paying a physiotherapist to check the rules.
- [ ] iPhone or Android first, for the real phone app.
- [ ] Private at first, or for others too. For others it needs legal advice about health apps.
- [ ] Health chats are answered by an AI in the United States. Is that all right?
- [ ] Bring this branch into `main`, so new chats find it by themselves.

## 5. Later: the real phone app

- [ ] Expo and TypeScript, a database in Canada, the AI only reached from the server. The plan is on the page "Body coach plan".

## Done

- [x] The full record, the pattern finder, the program that questions itself, hands-on checks, the muscle book
- [x] An AI that has to prove what it saves and says, and a second reader
- [x] A space for every issue and every goal
- [x] The detailed 3D body with all views, and 141 exercises shown by it
- [x] 929 problems, 233 goals, how they are linked, and how strongly
- [x] The exam with 216 published patients
- [x] Every fault the independent reviewers have found so far
