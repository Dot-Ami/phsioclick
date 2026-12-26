# Dot Body: the phone app

A phone-first coach for sore spots, movement and training. You tell it what you feel, it keeps a full record, asks questions that fit, guides hands-on checks, looks for patterns, and says why it recommends what it does.

**Educational only. Not a medical device and not a diagnosis.** No physiotherapist has checked the rules yet. Do not train from it until one has.

This folder stands on its own. It does not touch the older web app in `bodymap-app/`.

## What is where

| Folder | What it holds |
|---|---|
| `site/` | The app itself. Plain JavaScript, no build step. |
| `brain/` | What the app knows, as data: the hands-on checks, the muscle book, the study strengths, the invented test cases, and the scripts that build and measure them. |
| `tests/` | The checks. They open the real app in a browser, or run its rules on invented people. |
| `body3d-build/` | The scripts that made the 3D body, the moving exercises and the data of the overlap engine. Its own README says how. |
| `research/` | Notes with links: keeping an AI honest, how good home checks are, what a real diagnosis needs. |

### How issues stay apart

Every issue has its own space with four tabs: Overview, Chat, Routine and Progress. Its chat, best guess, checks, pain numbers and routine belong to it alone. When you mention another issue in the wrong chat, the app stores it where it belongs and shows a button to that chat. What concerns the whole person (allergies, a doctor's limit, a danger sign) counts everywhere. Two issues only meet on the Links screen. One more thing joins them: two routines that load the same muscle are put on different days, and the card says so.

### Inside `site/`

| File | Job |
|---|---|
| `spaces.js` | Issues, the space of one issue, Today, and Links. |
| `web.js`, `webdata.js` | The overlap engine: what two issues share (muscles, nerves, joints, tissue lines, load, pain felt elsewhere), what they don't, whether their numbers move together, what studies found, and a safe way to test it. It says "could be linked", never "this causes that". |
| `human.js`, `rig.js`, `unpack.js`, `body3d/` | Draws the 3D body: skin, muscles, bones, nerves, organs, blood vessels and connective tissue. |
| `atlas.js`, `partinfo.js` | The Body screen: views, mixing layers, peeling muscles away, tapping a part, plain names. |
| `stage.js`, `moves3d.js`, `moveinfo.js`, `moveui.js` | The moving body for all 52 exercises: which muscles work, set-up, steps, breathing, common slips, when to stop. |
| `memory.js` | The record: facts with where they came from, how sure, and what they replaced. The story, day by day. Merging two devices. |
| `patterns.js` | Looks for links across the record and says how strong each one is. Most "patterns" are luck, so it is strict. |
| `think.js` | Ranks causes, questions its own best guess, and picks the next check. |
| `honest.js` | Plain code that checks the AI: nothing is saved that you did not say, and sentences that are too sure are cut. |
| `reader.js` | The second reader: a small AI call that reads each message again. It may raise a warning, ask, hold a fact or cut a sentence. It can never clear a warning or make a plan harder. |
| `exam.js`, `muscles.js` | Built from `brain/*.json` by `brain/mkbook.cjs`. Do not edit by hand. |
| `proof.js` | Built from `brain/fit_a.js`, `fit_b.js` and `moves_part.js` by `brain/mkproof.sh`. Do not edit by hand. |
| `why.js` | Weighs strength, stretching, hands-on work and rest for one problem, with reasons. |
| `knowledge.js` | Questions, danger signs, causes, exercises, and the text sent to the AI. |
| `more.js`, `app.js`, `figures.js`, `body.js` | The screens and drawings. |

**Who decides what:** fixed rules decide danger signs, causes and exercises. The AI only listens and explains. Code decides what gets saved.

## How good is it?

Measured on invented people, with answers written by someone who had not seen the rules. Half of the cases were used to set the numbers. These results are from the other half (50 cases).

| | Right cause first | Right cause in the top three |
|---|---|---|
| From answers alone | 46% | 61% |
| With home checks, on your own | 49% | 68% |
| With home checks and a second person | 50% | 68% |

- When a card says "Fits best", it was right about 6 times in 10. "Best guess so far": about half. "Possible fit": about 1 time in 6.
- With only 50 cases, a difference of a few points means little.
- "Better" or "worse" over time: on steady pain it says so wrongly in 1% of people when days are independent, and in 11 to 16% when a bad day tends to follow a bad day. A true drop of 3 points is seen in 81 to 100%.
- Home checks help little with naming a cause. They are worth doing for danger signs, for learning, and for seeing change over time.
- How well untrained people do each check is itself an estimate, made from studies by someone who had not seen the rules.
- Nobody real has been tested.

### The second reader

Tried on 180 messages written by AI writers that had not seen the rules, half worrying and half harmless.

| | Worrying ones noticed | False alarms |
|---|---|---|
| Fixed words alone: a warning or a list of danger signs to tick | 65 of 90 | 5 warnings, 42 lists of 90 |
| With the second reader | 90 of 90 | 0 of 90 |

The fixed words alone miss new ways of saying it. In the last check a fresh tester typed 266 worrying sentences and 91 got no warning (some were aimed at gaps already found). Those are repaired and kept in `tests/words5.json`. Then I typed 39 new ones, and 8 still got none. So the readers matter, and nobody should count on the app to notice a danger sign.

They are not real people, so expect less in real life. When the second reader can't be reached, the fixed words decide and the message is read again later.

Run them again:

```
node brain/accuracy.cjs
node brain/accuracy_hands.cjs held 40 1
node brain/needs.cjs all
```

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
node taps_d.cjs                 # random taps through whole sessions: put off, carried on, reloaded
GL=1 node walk_d.cjs 3 390 844 light out/walk   # a picture of every screen, for a look by eye
node ../brain/reader/risk_unseen.cjs   # pregnancy, weak bones, operations and more, by the fixed words alone
```

`all.sh` prints one line per test. Look at `exit` and `flagged`, not only the last line.
Two things are known and left as they are: `r3` reports one false alarm on purpose (it is over-careful), and `q1` flags a line that only contains the words "bad heel".

## Running it

The app expects to live in a Claude artifact, which gives it storage, the AI and speech. Opened from a plain web server it still works, but it saves on that device only and the AI is off. A device without WebGL2 gets the flat body and the simpler drawings.

## Credits

The 3D body is made from [Z-Anatomy](https://www.z-anatomy.com/) (CC BY-SA 4.0), which builds on BodyParts3D, © The Database Center for Life Science (CC BY-SA 2.1 Japan). The changed models in `site/body3d/` are shared under CC BY-SA 4.0. The decoder in `site/unpack.js` is from meshoptimizer, © Arseny Kapoulkine, MIT licence.

## Before anyone relies on it

1. A physiotherapist reads the danger signs, the stop and skip lines, and the causes.
2. Someone tries the checks on a real body with a professional in the room.
3. It is tried on a real phone for a few weeks.
