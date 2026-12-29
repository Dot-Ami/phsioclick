# Log: how it got here

Newest first. Dates are UTC, 2026.

## 29 December: many issues told in one go

A long list of issues, typed the way people type, showed four weak places. All repaired, checks in `tests/own13.cjs`:
- Training words beside "weak side" (pecs, lats, core, does not activate) no longer raise the stroke alarm. The app asks instead. Anything sudden, or a face, an arm, a leg, numbness or speech next to it, is still an emergency.
- "It clicks if I squat" is a fact, not a what-if, so it is saved.
- An issue told in words now lights up its place on the body: front, back and side of the shoulder, between the shoulder blades, lats, traps, low back, abs, obliques, chest.
- Links: a belly muscle that only feels weak no longer brings up organ and blood vessel warnings. With pain, or with nothing told yet, it still does.

Next, asked for on the same day: movement, strength and flexibility tests with a left and a right result in every issue, and a photo or video check.

## 27 to 29 December: last repairs, tests, handover

Asked for: finish what was under way, bring the documents and the task list up to date, and go on in a new chat.

- Five fresh helpers looked at all 71 faults once more: all gone. They found 51 others and repaired 47. The other four were repaired afterwards.
- Found while checking those four: the card "The main thing now" also named things a person does by themselves (sprints, tackles, a handstand) when a health fact speaks against them. Now the same rules are asked there too, and all 233 goals are checked for it (`tests/aim10.cjs`).
- A sign card opens the group that fits the words that were typed. "The osteo did my neck and now it feels odd" gets a question instead of praise.
- New danger words, after sentences written by a stranger showed gaps. The fair test: 60 emergencies, 30 for the same day and 60 harmless sentences by a writer who had not seen the rules, one single run, fixed words only. 43 of the 60 emergencies got the emergency card, 15 the question with the danger signs, 2 a "today" warning, none went by unnoticed. The version of 26 December (commit `97f417b`): 25, 31, 2 and 2. Two harmless ones got a false warning. The gaps were repaired after that run, so those sentences are used up now.
- An upgrade test on an older record: nothing lost.
- A last look by two AI reviewers who had not seen the rules. The first wrote 200 new messages: 153 were handled right. Emergencies held up (74 of 80), hints of self-harm did not (14 of 40). The second read every goal rule and tried 701 goal parts for 20 made-up people: a healthy person was never held back, but heavy bags, a full pack, road rides, a climbing wall and swimming with seizures did not follow the health rules, and without the AI 22 of 64 messages about trouble got a cheerful button. While repairing that, the same turned out to be true for hints of self-harm that no danger rule knows ("did my workout, don't see the point in waking up"): now dark words, body trouble and any line of 15 words or more get no button. All of that is repaired (`tests/self12.cjs`, `tests/way12.cjs`, `tests/mix12.json`).
- Then two AI writers who had not seen the rules wrote 200 more. The fixed words again caught only 16 of 50 about self-harm. The small AI reader caught all 50, and 49 of 50 emergencies, without one false alarm. So: no more chasing words, the reader is the net, and without it the app names 911, 811 and 988.
- Dark mode was looked at for the first time on the main screens: fine.
- 29 December, 03:56 UTC: the live app was updated to this version, after a full round of tests with nothing wrong. An older record was opened with the new version first: nothing lost.
- One of the scripts that rebuild the data would have wiped newer repairs. They now run from a fresh copy, and refuse to undo them.
- Long messages are read faster: every message is cleaned once, not once for each of the 576 danger rules.

## 26 December: one system, goals, and a big list

Asked for: better graphics and more detail; a very big list of issues and goals tied to muscles and nerves; models tested against each other in place of a physiotherapist's review; and a view of how everything affects everything, and how strongly.

Built:
- 929 problems, each with how common it is, where it is felt, 302 possible findings, how urgent it is and what helps. 344 have a hand-written care record. All written by AI, with studies where they were found.
- 233 goals, 83 abilities with home tests and typical values, and 89 more exercises (141 in all).
- A physics model of 416 muscles, to work out which muscles do what and who takes over when one is weak.
- The exam: 216 published patients, seven ways of naming the problem, scored blind. It showed that the AI reading plain words beats every set of rules, and that rules are still needed for danger, plans and honesty. So the app uses both, and says when they disagree.
- Links has a second tab: what pushes what, how strongly, how sure.
- New body drawing: fibres, tendons, skin, light, gym equipment, muscles lit by how hard they work.

Reviews: fresh AI reviewers that had not built it found 44 faults, then 71 more after the repairs. In the last look all of those were gone. That round turned up 51 smaller ones, all repaired since.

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
