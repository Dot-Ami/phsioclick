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
| `research/` | Notes with links: keeping an AI honest, how good home checks are, what a real diagnosis needs. |

### Inside `site/`

| File | Job |
|---|---|
| `memory.js` | The record: facts with where they came from, how sure, and what they replaced. The story, day by day. Merging two devices. |
| `patterns.js` | Looks for links across the record and says how strong each one is. Most "patterns" are luck, so it is strict. |
| `think.js` | Ranks causes, questions its own best guess, and picks the next check. |
| `honest.js` | Plain code that checks the AI: nothing is saved that you did not say, and sentences that are too sure are cut. |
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
| With home checks, on your own | 47 to 48% | 66 to 67% |
| With home checks and a second person | 49 to 50% | 68 to 69% |

- When a card says "Fits best", it was right a bit more than half the time. "Best guess so far": about half. "Possible fit": about 1 time in 6.
- With only 50 cases, a difference of a few points means little.
- "Better" or "worse" over time: on steady pain it says so wrongly in 1% of people when days are independent, and in 12 to 18% when a bad day tends to follow a bad day. A true drop of 3 points is seen in 82 to 100%.
- Home checks help little with naming a cause. They are worth doing for danger signs, for learning, and for seeing change over time.
- How well untrained people do each check is itself an estimate, made from studies by someone who had not seen the rules.
- Nobody real has been tested.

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
bash all.sh mem sync take v1 fix_ui fix_brain deny risk r1 r2 q1 q2 q3 s1 s3 s4 s6 u2 u3 u4 u5 u6
HANDS=1 node s2.cjs 11 4000     # invented people, does every plan respect every limit
```

`all.sh` prints one line per test. Look at `exit` and `flagged`, not only the last line.
Two things are known and left as they are: `r3` reports one false alarm on purpose (it is over-careful), and `q1` flags a line that only contains the words "bad heel".

## Running it

The app expects to live in a Claude artifact, which gives it storage, the AI and speech. Opened from a plain web server it still works, but it saves on that device only and the AI is off.

## Before anyone relies on it

1. A physiotherapist reads the danger signs, the stop and skip lines, and the causes.
2. Someone tries the checks on a real body with a professional in the room.
3. It is tried on a real phone for a few weeks.
