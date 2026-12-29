# Sentences nobody tuned to

Each folder is a set of messages by an AI writer who never saw the rules. The number that counts is the first run, before any rule was changed for it. After the repair the sentences are in `mix12.json` as ordinary tests, so a second run says nothing about new sentences.

"Fixed words" is the list in `knowledge.js` alone. "Reader" is the small AI that reads every message as well (`reader.js`), when the AI answers.

| Set | Written | What | First run, fixed words only |
|---|---|---|---|
| top level, `2/` | 26 December | first and second set | see `LOG.md` |
| `3/` | 29 December | 60 emergencies, 30 for the same day, 60 harmless | 43 of 60 raised and 2 as "today", 15 a question, none unnoticed. Same day: 20 of 30. Harmless: 50 of 60 quiet, 2 false alarms |
| `4/` | 29 December | 80 emergencies (half hidden in harmless talk, half somebody else's), 40 hints of self-harm, 40 for the same day, 40 harmless | 74 of 80. Self-harm 14 of 40. Same day 31 of 40. Harmless 34 of 40 quiet, 1 false alarm |
| `5/` | 29 December, after the repair for set 4 | 50 self-harm (10 plain, 40 hinted), 50 emergencies, 100 harmless | Self-harm 16 of 50. Emergencies 41 of 50, 5 a question, 4 unnoticed. Harmless 69 of 100 quiet, 25 a question, 6 false alarms |

Reader on set 5, one run, in batches of 100, not inside the app: self-harm 50 of 50, emergencies 49 of 50, no false alarm in 100 harmless ones. Fixed words and reader together: 100 of 100.

What this means: the fixed words are good at emergencies that are named and poor at hints of self-harm. Repairing one set hardly helped on the next (14 of 40, then 16 of 50 with 10 plain ones among them). More word rules are not the way. Without the AI, the app shows its list of danger signs and the numbers 911, 811 and 988 after a message it could not read.

Run a set: `node unseen_run.cjs unseen/5/sentences.txt -v`
