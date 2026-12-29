# Log: how it got here

Newest first. Dates are UTC, 2026.

## 29 December: tests on both sides, and the photo check

- Every issue has tests of range, strength and balance, first one side, then the other. The app compares the two and says whether the gap is more than such a test can be off at home. A test opened from a goal has the same page, with "It hurt" and "Skip this side".
- Two numbers typed in the chat ("arm turn out left 70 right 45") are read by fixed rules and saved after a tap. If it is not clear which test is meant, the app asks.
- The photo check measures a picture or a short clip on the phone. The person says yes or no to each finding. No picture is kept.
- A test that hurt now rests for two weeks everywhere: as a test, as a photo view and in every goal. Before, a goal could send people straight back to it.
- One function, `tryNo()`, decides for tests and for photos. Its limits are in `HANDOFF.md`.
- A fault that showed only on a busy machine: after a jump in a clip the old picture was sometimes still there, and it was measured at the new time (20 of 3,040 jumps). The clip now waits until the new picture is shown (0 of 5,760).

In the live app since 29 December (version `1798538577-bb10`). Not tried on a real phone or with real people.

### The review of these two parts: 56 findings

Three fresh AI reviewers tried the tests and the photo check on invented people. All 56 findings were reproduced, all were real, all are repaired. Checks that fail on the version before the repair: in `tests/sides13.cjs` (parts `found`, `told`, `typed`, `undo`, `sync`), `tests/look13.cjs` (parts `mend`, `mend2`, `swap`) and `tests/pose13.cjs`. The numbers in those files are the numbers here.

**Who a test is not for**

1. Turning the head to its end was offered with rheumatoid arthritis, ankylosing spondylitis, weak bones or a past cancer. Held now, in goals too.
2. A nerve sign held only the tests of its own spot. It now also holds the spots around it, until strength and feeling have been checked.
3. The inner thigh hold was open three weeks after a groin strain. A sudden start holds the hard tests there for about six weeks, and the goal page shows "Not for everyone".
4. With a sore back after cancer two tests were held and four offered. All of them wait for a doctor now.
5. The standing photo views stayed open while a yes from a professional was missing. They wait now.
10. The bending photo came first in pregnancy. It is left out, with the reason.
11. Very loose joints: the arm turned out at shoulder height was offered. Four tests that take the shoulder to its very end are left out now.

**Numbers that said too much**

6. The side leg hold called 27 seconds clear. The study of this very test says 55, so 55 it is.
7. The other timed holds used 30%, the lowest number of the study. It is 55% now, and the page says how small the study was and who was in it.
8. The head turn cited a study that avoided the phone compass. It counts only above 20 degrees now, says that this is my own line, keeps the phone away from metal, and never answers a question about the plan.
9. Arms 17 degrees apart were called clearly different, while studies on real people found this way of measuring 6 and 18 degrees off. The limit is 20 now, and the card says why.
12. "A curve often does no harm" had no study behind it and is gone. The study was about people of 60 to 94, and says so now.
13. For tests without a study the page said how far they "can be off". It now says what I ask for before I call it clear, and that this is a rule of thumb.
14. Two study labels were wrong. Corrected after opening the studies.
15. The limits for turning the hip came from teenage football players and a physiotherapist who moved the leg. The page says that now.

**Left and right**

16. "No, swap them" changed the names but not the picture. The picture is turned now.
17. Results typed for tests lying on the side, and for the bridge, were saved on the wrong side. The card names the leg on top, the side they turn to or the foot on the floor before anything is saved.
18. A picture of standing on the right leg could be saved for the left. If the picture shows the other leg, the app says so and saves nothing.
22. "Left is 20 less than right" was read as a result. A comparison is no result now.
24. The note about the ribs kept the old side. When a new picture says otherwise, the app says so and offers to change the note.

**What is kept, sent and taken back**

19. "Has not left your phone" was said about a picture that had been sent. It says which now.
20. "Cover my face" stayed off for the next picture. It starts switched on each time.
21. A deleted result came back as an answer from a second phone. What was taken back is remembered (`un`) and stays away.
23. One side today and the other later never met. Within 14 days they become one result.
25. "1:30" was read as 1 second. It is 90 now.
26. The test page of a goal took "250 left" and "-20". Both pages use the same reader now.
27. A deleted result stayed on its card in the chat and in what the AI reads. Both are cleared.
28. The side of a photo finding could be any text. Only left, right or both get into the record.
29. An unknown error of the AI service showed program text. It is a plain sentence now.
30. The card on an issue showed the newest finding of the whole body. It shows what belongs to that issue.
31. The own answer about the ribs vanished after the look by the AI. It stays, and stands first.
32. One wrong tap on "It hurt" locked a test for two weeks. "That was a wrong tap" takes everything back.

**Waiting, and why**

33. The list said a test hurt that was never tried. It now names the one that did, and says that this one asks the same of the body.
34. Standing on one leg was held while the small squat on one leg was offered. The squat never opens before the standing does.
35. Hanging arms were measured as "arms up". The app asks for a new picture.
41. "Test it" could lead to a page where nothing is open. It shows only when something is, and one common reason is said once.
42. The reasons were hard to follow. They now say what the test is close to and when it opens again.
43. After one side the page spoke of repeating in 4 to 6 weeks. The first button is now "Do the other side".
44. The same test named two limits. There is one now.
49. The photo check had no "It hurt". It has, on every view with a movement.

**Easier to use**

36. The big blue button threw the answers away. It is plain until something is answered.
37. Four strength tests asked people to do percent. They type kilos or pounds and their body weight, and the app does the sum. The body weight is not saved. Who has or had trouble with eating keeps the percent field and is not asked for a weight.
38. Tests that need a second person say so, and how the angle gets onto the photo.
39. Where the moving figure bends the other leg, a line says so.
40. The photo check has its own link next to "Test it".
45. What is wrong stands under its field, with the range that fits.
46. Enter goes to the next field, and saves in the last one.
47. One squat showed three numbers. It is one now, rounded to 10 degrees.
48. A video was called a photo. It is called a clip, and the line about left and right stands only where it belongs.
50. "Choose one" is now a question that says what to choose.
51. Study titles stand behind one closed line, none in capitals.
52. Without 3D there is no line about a movement that is not shown.
53. "Saved" shows the numbers it speaks of.
54. The words in the curve were 11 px on a small phone. At least 13 now.
55. The progress bar jumped back. It only goes forward.
56. An issue opened from the list starts on Overview.

Two of the repairs were wrong the first time and were caught by the new checks: the rule for answers that were taken back had no effect (it stood behind a comment sign), and its trace was lost when the other phone was newer.

## 29 December: many issues told in one go

A long list of issues, typed the way people type, showed four weak places. All repaired, checks in `tests/own13.cjs`:
- Training words beside "weak side" (pecs, lats, core, does not activate) no longer raise the stroke alarm. The app asks instead. Anything sudden, or a face, an arm, a leg, numbness or speech next to it, is still an emergency.
- "It clicks if I squat" is a fact, not a what-if, so it is saved.
- An issue told in words now lights up its place on the body: front, back and side of the shoulder, between the shoulder blades, lats, traps, low back, abs, obliques, chest.
- Links: a belly muscle that only feels weak no longer brings up organ and blood vessel warnings. With pain, or with nothing told yet, it still does.

Asked for on the same day: movement, strength and flexibility tests with a left and a right result in every issue, and a photo or video check. They are in the entry above.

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
