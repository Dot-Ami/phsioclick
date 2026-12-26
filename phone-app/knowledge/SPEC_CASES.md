# Real patients, as a blind exam

The app's engine, a trained model and AI clinicians will diagnose the same real patients from published case reports. You prepare the exam papers. The people who write the app's knowledge never see your files, and you never look at `N/cond/`.

N = `./`. Words to use: `N/vocab.txt` (findings), `N/places.json` (places). Write into your own file(s) `N/cases/real_<part>_<n>.json`, about 12 cases per file, saving as you go.

Find them with Europe PMC (open here):
`curl -s -G "https://www.ebi.ac.uk/europepmc/webservices/rest/search" --data-urlencode 'query=PUB_TYPE:"case-reports" AND OPEN_ACCESS:y AND ...' -d format=json -d resultType=core -d pageSize=50 -d cursorMark=*`
Full text: `curl -s "https://www.ebi.ac.uk/europepmc/webservices/rest/PMC1234567/fullTextXML"`. Write a small script that strips the XML and prints only the case presentation, so you read little. Read the case itself, not the discussion. Also use case series and trials with single-patient descriptions ("case report" AND physiotherapy, chiropractic, sports medicine, family medicine) because those hold **ordinary** problems.

Pick for a fair exam:
- At least half ordinary problems that clinics see every week (tendon, muscle, joint, back, nerve pinch), including the ones where the first diagnosis was wrong.
- About 15% dangerous ones that look ordinary at first (infection, clot, tumour, fracture, cauda equina, heart, vessel).
- Different ages, both sexes, sport, work and older people. No two with the same diagnosis unless they look very different (at most 3 of any one).
- The diagnosis must have been confirmed (scan, operation, test, lab, injection response, or a clear course over time with a physical exam). Say how.

One case:
```json
{"id":"PMC1234567","title":"...","year":2021,"lic":"CC BY","area":"shoulder","age":47,"sex":"f","who":["wh.manual"],
 "where":{"deltoid-lateral":1},"side":"right",
 "yes":["on.gradual","ti.long","wo.overhead","ti.nightturn"],"no":["fe.tingle","si.stuck"],
 "text":"What the person themself could tell and show at home, retold in your own words in 60 to 140 words, second-hand details, no names. ",
 "dx":"Calcific tendinopathy of the supraspinatus","accept":["calcific tendinitis shoulder","rotator cuff calcification"],"group":"rotator cuff problem",
 "how":"X-ray and ultrasound","urgent":0,"ordinary":true,"first_wrong":"frozen shoulder or null","fix":"What was done and what happened, 1 to 2 sentences","weeks":12}
```
Rules:
- `yes` and `no`: only what the report states or clearly implies. Nothing guessed. 8 to 30 in total. `who` for facts such as sport, work, diabetes (from wh.* and ge.*).
- `text` must hold nothing that gives the answer away: no scan or lab results, no diagnosis words, no treatment that names it. What a person can feel, see and do at home is fine, also simple tests (cannot do a heel raise, the joint is stuck when someone else moves it).
- `urgent`: how fast this person needed care with what was known at the time: 0 to 3 (0 normal, 1 weeks, 2 days, 3 now).
- `accept`: other names an examiner would count as right. `group`: the broader answer that would get half marks.
- Skip reports without enough story. Do not use mental health, genital or abuse cases.
- Retell; never copy sentences.
Check your files with `python3 -I N/check_case.py N/cases/real_<part>_*.json`.
