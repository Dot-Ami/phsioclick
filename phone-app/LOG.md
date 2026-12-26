# Log: how it got here

Newest first. Dates are UTC, 2026.

## 26 December: one system, goals, and a big list

Asked for: better graphics and more detail; a very big list of issues and goals tied to muscles and nerves; models tested against each other in place of a physiotherapist's review; and a view of how everything affects everything, and how strongly.

Built:
- 929 problems, each with how common it is, where it is felt, 302 possible findings, how urgent it is and what helps. 344 have a hand-written care record. All written by AI, with studies where they were found.
- 233 goals, 83 abilities with home tests and typical values, and 89 more exercises (141 in all).
- A physics model of 416 muscles, to work out which muscles do what and who takes over when one is weak.
- The exam: 216 published patients, seven ways of naming the problem, scored blind. It showed that the AI reading plain words beats every set of rules, and that rules are still needed for danger, plans and honesty. So the app uses both, and says when they disagree.
- Links has a second tab: what pushes what, how strongly, how sure.
- New body drawing: fibres, tendons, skin, light, gym equipment, muscles lit by how hard they work.

Reviews: fresh AI reviewers that had not built it found 44 faults, then 71 more after the repairs. The repairs of the 71 are joined and are being checked again.

## 24 to 26 December: every issue its own space

Asked for: issues kept apart, a detailed human, many body views, exercises shown by the same body, and seeing what overlaps. Built as asked. The body is made from Z-Anatomy, an open anatomy model.

## 24 December: the full record

Asked for: a record that remembers everything, hands-on checks for the person or a partner, questions that fit, a program that questions itself, pattern finding, a book of muscles, and an AI that does not make things up. Built as asked. Reviewers found 48 and then 31 faults, all repaired.

## 23 December: reasons, and what was tried

The app shows why each kind of help was chosen or left out, and keeps what was already tried. The dream version was laid out on its own page and the owner marked what they must have (see `TASKS.md`).

## 22 December: start

The older web app was studied and the vision agreed: a phone app that acts like a physiotherapist, trainer and nutrition coach, with a body to tap on and a chat that keeps the record.

## What we learned

- Every round of repairs adds new faults. So: repair the shared cause, keep one place for each rule, and let someone fresh look afterwards.
- Fixed danger words always miss new ways of saying it. They are the first net, the AI readers are the second, and neither is a promise.
- Folders and clever filing did not make the AI's answers better. A strong AI with a plain diary did as well. Filing is for fast reading, and for showing why something was said.
- When asked to name a cause, home checks help little. They are worth doing for danger signs, for learning and for seeing change.
- Two helpers working at the same time build the same thing twice. Look at the seams first.

## Decisions that are easy to undo by mistake

- Age "45 to 59" fills in "50 to 59" for goals on purpose.
- The figure stands right after the dose on an exercise page.
- A mention of suicide always stops gently, except for a short list of figures of speech.
- What a doctor said about limits is filled in, then confirmed by the person.
- "Fits best" has to be earned by a check. Answers alone give "Best guess so far".
