# Start here (for the next chat)

This folder is **Dot Body**, the new phone app. The older web app in `bodymap-app/` is only where the idea came from: do not change it.

**Branch:** the app is on `main` since 29 December 2026. The work was done on `claude/eloquent-heisenberg-e40hr2`.
**Live app:** the private artifact "Dot Body", https://claude.ai/artifact/CSLRJRdn3YBvFs1cTMrnHs. Since 29 December 2026 it runs exactly what is in `site/` at commit `6003c3b` (live version `1798516574-1e0e`, 74 files, all compared). The version before it was `1798250127-61f3`, commit `97f417b`.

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
2. Send every changed file of `site/` with `publish_files`, mode patch, with the live version as `base_version`. The path in the app is the path under `site/`.
3. The person's own record sits in the artifact's database. Never write to it. Try an update on an invented older record first.

## What was measured

All numbers with their limits are in `README.md`. In short: an AI that reads only the patient's words named the right problem first in 81% of 106 published patients, the app's own scoring engine in 48%, the older rules in 13%. No real person has been tested, and no professional has checked the rules.

**The second half of the exam patients is used up.** It was scored once, and 6 of the 21 problems that were added afterwards came from it. Never tune on it. The next fair number needs new patients.

## The other pages

Both are private pages of the owner: "Body coach end goal" (the dream version and the marks for must have, nice, skip), https://claude.ai/artifact/V2Zn4t9mWqjDr9YKo9LB5j, and "Body coach plan" (costs and build order for the real phone app), https://claude.ai/artifact/XE5KkFugGx9zABg7kxeycP.
