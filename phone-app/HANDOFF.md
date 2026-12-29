# Start here (for the next chat)

This folder is **Dot Body**, the new phone app. The older web app in `bodymap-app/` is only where the idea came from: do not change it.

**Branch:** the app is on `main` since 29 December 2026. The work was done on `claude/eloquent-heisenberg-e40hr2`.
**Live app:** the private artifact "Dot Body", https://claude.ai/artifact/CSLRJRdn3YBvFs1cTMrnHs. Since 29 December 2026 it runs exactly what is in `site/` at commit `d9ab2af` (live version `1798520071-1c19`, 74 files). The tests on both sides and the photo check came after that and are not live yet. The version before it was `1798250127-61f3`, commit `97f417b`.

Read in this order: this page, then `TASKS.md` (what is left), then `README.md` (every file and every number). `LOG.md` tells how it got here and why things are the way they are.

## What the app is for

One person tells it what they feel or what they want to get better at. It keeps a full record, asks questions that fit, guides hands-on checks, says what it thinks and why, and makes a plan. Getting better at things counts as much as fixing things. It teaches and helps to decide. It is not a medical device and gives no diagnosis.

What the owner has asked for, and what stays true:

- Every issue is kept apart: its own chat, best guess, checks, routine and progress. Never lump issues together.
- Goals (strength, mobility, fitness, sleep) are equal to issues.
- Show how it came to a conclusion, and note what was already tried.
- Everything typed is read, kept, sorted and used. It asks again only when something is missing.
- The app should question itself, look for patterns over the whole body, and never sound surer than it is.
- Lead with the dream version, then work backwards from it.

## How it works, in one minute

- `site/` is the app: plain JavaScript files, no build step. `index.html` loads them in order.
- **Fixed rules decide** danger signs, causes, exercises and doses. **The AI only listens and explains.** Code decides what is saved.
- The problem list, goals and links are built from the files in `knowledge/`. After changing one of those run, from `phone-app/`: `python3 -I knowledge/arena/merge.py`, `python3 -I knowledge/arena/mklinks.py`, `node knowledge/app/build.cjs site`, `node knowledge/app/checkcare.cjs`. Everything else in `site/` is the source itself. `README.md` has the full table.
- It runs inside a claude.ai artifact, which gives it storage, the AI and speech. On a plain web server it works too, but saves on that device only and has no AI.

## Rules that must hold

1. **Doubt goes to the careful side.** No rule for something means no. A warning can never be cleared by the AI.
2. **One place for each question.** Use these, never a second copy:
   - May this exercise be done? `gate()` in `goals.js` for goals, `why.js` and `proof.js` for both.
   - May this **home test or photo view** be done today? `tryNo()` in `goals.js`, for the tests of both sides (`sides.js`) and the photo check (`look.js`). Its limits stand below under "Tests and photos".
   - Which test do two numbers in a message belong to? `hear()` in `sides.js` reads them, `twoIn()` in `goals.js` decides or asks. Saved only after a tap.
   - Is the one health question still open? `A.askHealth()` in `app.js`. It keeps what the person wanted, so an "all fine" leads back to that test or that photo view.
   - What does a goal ask people to do by themselves (sprint, game, hard ride)? `SELF` in `proof.js` and `ASKS` in `goals.js`. A new goal needs its line there; `asks12` tells you when one is missing.
   - What does a health fact mean? `health.js`. Unknown facts lead to a question, not to silence.
   - Does something hurt too much right now? `A.flareOf()` in `app.js`, used by `hot()` in `goals.js`.
   - Which tools does the person have? Write with `setKit()` in `goals.js`, read with `M.hasKit` in `memory.js`.
   - Which danger signs are asked? `SIGNS` in `reader.js`.
   - Which plain message gets a button without the AI? `wayOf()` in `app.js`. Trouble in the body must never get one (`way12`).
   - What is an issue called? `SPACES.yours()`.
3. Plans for sore spots use only the 52 older exercises. They were re-read most often, but by AI only. The 89 newer ones are for goals.
4. Old records must keep working. Never rename an id. New fields get a safe default.
5. An emergency gives its card at once, on every screen, and an open danger question holds every session. Danger to someone else gets its own card and stays out of this person's record.
6. 811, 911 and 988 stay. The words of a crisis answer stay.
7. Never write: safe, no cancer, the exact tissue, which nerve or disc, that posture, fascia, knots or imbalance caused it, or that an injury is coming.
8. Phone first: 360 to 430 px wide, touch targets of 44 px, no text under 13 px, light and dark.
9. This repository is public. No private health data in it, ever. The only real people are the 216 from published case reports in `knowledge/patients/`. All others are invented.

## Tests and photos

**Home tests on both sides** (`sides.js`): 39 tests of range, strength, flexibility and balance. One side, then the other. The app says how far they are apart and whether that is more than such a test can be off at home. A result is one mark: `{ id, cap, v, at, t, l, r }`, where `v` is the worse side, so goals and plans go on reading `v`. **Photo check** (`look.js`, `pose.js`): the phone measures a picture or a short clip, the person says yes or no to each finding. Only words and numbers are kept, in `rec.looks`. **A picture never goes into the record or the database.** It leaves the phone only when they tap "Send this picture" for a look by the AI, with the face covered unless they switch that off.

What both may say: a difference, with its date and its side. Never a cause, never a diagnosis, never "normal". That such differences are common in people without pain is said once on the page. A clear difference stands in Links and Patterns as a fact with a date and never changes a verdict.

**The exact limits of `tryNo()`.** The gate holds every test while a spot is sore, because a test asks for all you can do. For a gentle movement soreness alone is no reason to wait. The order:

1. Nothing at all while a warning is open, while they were told to wait, while a yes from a professional is missing, or while a danger question is open.
2. A test that hurt rests for 14 days: as a test, as a photo view, and in every goal.
3. For the issue itself and for every open issue in a place the test works: what holds the checks by hand holds this too (pain 7 or more, the first two weeks, limits, thin bones, an operation).
4. A spot in a flare: waits.
5. If `gate()` has no objection, it is open.
6. **Strength, balance, hard stretches and fingertips to the floor as a test: the word of `gate()` stands. No way round it.**
7. Gentle range tests (every record says "move" or "stretch" with load 1) and the bending view: open although a spot is sore, if every spot near it has pain of 5 or less (no number counts as 4), is not quick to flare, and is not in a flare.
8. The slow squat view and the one-leg view load a joint. They may only pass with pain of 4 or less, and never with a health risk on the record. Every other objection of the gate holds them.
9. The small squat on one leg never opens before the test of standing on one leg does.
10. In 7 and 8 each issue is asked by itself, and first the person without any issue. So one that is only sore can't hide a bone, a nerve sign, a lock, a fresh strain, a limit or a health risk in the next.

The views of standing still (front, back, side) ask for no effort and have no test behind them. Point 1, the open questions of an issue and a missing yes from a professional hold them too.

**Two more places hold tests, for an issue and for a goal alike.** Never copy them into a screen:

- `endsOf()` in `think.js`: what the person told. Turning the head to its end: not with rheumatoid arthritis, ankylosing spondylitis, very loose joints, weak bones, steroids or a past cancer. Four tests that take the shoulder to its very end: not with very loose joints or a shoulder that has popped out. Bending all the way forward: not in pregnancy.
- `testWait()` in `why.js`: a nerve sign holds the tests of its spot and of the spots around it until strength and feeling have been checked. A sore neck or back after cancer holds every test there. A sudden start holds the hard tests of that spot until about six weeks after it.

**When is a difference clear?** `OFF` and `OWN` in `sides.js`, one line for each test. `OFF` holds the number, the study and what the page says about it. `OWN` lists the tests where the number is this app's own line: the page must then say "I ask for", never "this test can be off by". Change a number only with the study open. For photos the limits are in `FINDS` in `pose.js`, with the reasons in `research/pose.md`.

**How a result is kept.**

- One side only is allowed (`l` or `r` alone). The other side within 14 days joins the same mark, and `first` keeps the side and the date of the first half.
- Typed kilos and the typed body weight are not kept, only the percent. Pages about weight stay away from people who have or had trouble with eating: they type the percent.
- A test can answer an open question of the issue ("does one side do less?"). `byTest` says which mark did it. If the result is deleted, the answer goes too, and `c.un` remembers what was taken back, so a second phone can't bring it back. `ok` in it means the same answer was given again later.
- A deleted result leaves its card in the chat with `done: 3` and without numbers.
- For the one-leg views the AI is asked which leg the person stands on (`stands`). If it is the other one, nothing is saved.

**What is not known.** The measuring was tested only on pictures of the app's own 3D body, never on a real person with a phone. Studies with the same model on real people found errors of about 6 to 20 degrees at the knee and shoulder (`research/pose.md`), so arms count only above 20 degrees. Nobody has checked the 39 tests or the wording except AI. The limits above are a choice, not a study.

## How to test

```
cd phone-app/tests
P=4 bash all.sh rooms s1 goal1 body9 danger9        # the names are the files; each line shows exit code and flags
GL=1 WAIT=15000 bash all.sh gl_b                    # with 3D, one or two at a time
```

It needs Node, and Playwright with Chromium (both are there in the cloud sessions). `README.md` lists the suites. A full round takes about 25 minutes here and was last run on 29 December with nothing wrong. Run the long ones (`fix_safe`, `fix_weeks`, `big1`, `fix_screens`, `chat9`) in the background, they take 2 to 4 minutes each. Every repair gets a check that fails before and passes after. Known and accepted: `r3` "bad 1", `q1` one flag, `lim` one known miss.

Two traps: a test that uses "two hours later" can break late in the evening, and `healthy.json` holds the plans for healthy people as they should be. After a wanted change to plans, make it again with `NEW=1 node gate1.cjs` and read the difference.

## How to update the live app

1. Test first. Then look at the live version with `list_files` and `get_artifact` (slug `5c9e163d-941e-4b8e-bf8b-9d2daee6790e`).
   The declaration must give `sample` with pictures allowed: `sample: { images: true }`, next to `db`, `tts` and `user`. Without it everything works except the look by the AI at a photo: the phone still measures. No camera capability is needed, the page uses the normal file button of the phone.
   `site/pose/` (13.8 MB) has to go up as a whole, with `LICENSE.txt` and `NOTICE.txt`: the licence of the model asks for it. It is loaded only when somebody does a photo check. If one file is missing, the app says that a photo can't be measured here and goes on.
2. Send every changed file of `site/` with `publish_files`, mode patch, with the live version as `base_version`. The path in the app is the path under `site/`.
3. The person's own record sits in the artifact's database. Never write to it. Try an update on an invented older record first.

## What was measured

All numbers with their limits are in `README.md`. In short: an AI that reads only the patient's words named the right problem first in 81% of 106 published patients, the app's own scoring engine in 48%, the older rules in 13%. No real person has been tested, and no professional has checked the rules.

**The second half of the exam patients is used up.** It was scored once, and 6 of the 21 problems that were added afterwards came from it. Never tune on it. The next fair number needs new patients.

## The other pages

Both are private pages of the owner: "Body coach end goal" (the dream version and the marks for must have, nice, skip), https://claude.ai/artifact/V2Zn4t9mWqjDr9YKo9LB5j, and "Body coach plan" (costs and build order for the real phone app), https://claude.ai/artifact/XE5KkFugGx9zABg7kxeycP.
