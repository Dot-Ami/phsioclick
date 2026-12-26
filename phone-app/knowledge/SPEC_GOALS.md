# Goals: the improving side of the app

N = `./`. The app is not only for problems. A person can pick a goal (whole body, one muscle, one joint, one skill, one sport, health, daily life) and gets what it takes, where they stand, what holds them back most, a path, and how it fits with their issues.

`N/caps.txt` lists what a body can do (`id|text|test idea`). Levels are 0 to 4 for every cap: 0 below what daily life needs, 1 fine for daily life, 2 active, 3 well trained, 4 competitive.

A. `N/goals/caps.json` (object, one entry per cap):
```json
"s.calf":{"n":"Calf strength","test":{"n":"Single-leg heel raises","how":["Stand on one leg, fingertips on a wall.","Rise as high as you can, one every 2 seconds.","Count until you can't reach full height."],"unit":"times","home":true},
 "norm":{"m":{"18-39":[8,15,25,32,40],"40-59":[..],"60+":[..]},"f":{...}},
 "main":["mus:soleus","mus:medial_head_of_gastrocnemius","mus:lateral_head_of_gastrocnemius"],"build":["strong_slow","strong_light"],"gain":{"weeks":12,"pct":25,"src":0},"fade":{"weeks":4},"why":"Pushes you forward with every step and spares the Achilles tendon.","ev":"moderate","src":[["...","https://..."]]}
```
`norm`: the value at which level 0 ends, and where 1, 2, 3 and 4 begin... precisely: five numbers = the lowest result that counts as level 0, 1, 2, 3, 4 (the first is usually 0). For tests where lower is better add `"low":true`. From published norms where they exist (say so in `ev` and `src`), else your best judgement with `ev:"expert"`.

B. `N/goals/goals_<part>.json` (array):
```json
{"id":"g_pullup_first","n":"Do my first pull-up","group":"strength","scope":["mus:latissimus_dorsi"],"for":"anyone who can hang from a bar",
 "needs":[["s.pull",3,1.0],["s.grip",2,0.5],["s.scap",2,0.5],["m.overhead",2,0.3],["c.fat",2,0.4]],
 "sign":"Chin over the bar from a dead hang, no swing","weeks":[8,40],
 "path":[{"n":"Hang and hold","aim":"30 seconds dead hang, shoulder blades pulled down","weeks":3,"ex":["dead_hang","band_row"]},{"n":"...","aim":"...","weeks":4,"ex":["..."]}],
 "dose":"2 to 3 times a week, 48 hours between","mistakes":["..."],"stirs":[["cond:rotator cuff tendinopathy",1.5],["cond:golfer's elbow",2]],"helps":["posture endurance at a desk"],"ev":"moderate","src":[["...","https://..."]]}
```
`needs`: cap, level needed 0 to 4, weight 0 to 1. `stirs`: problems this goal can wake up, times more likely. Exercise ids: use the ids in `N/moves.txt`.
Groups: strength, muscle (bigger or firmer, for every main muscle), mobility, control, power, endurance, heart (cardio and health numbers), body (weight, fat, waist), sport, daily (life tasks, older age, work), comeback (return after an injury, birth or operation), feel (sleep, stress, less stiffness, energy), skill.
Plain words, short sentences, sentence case, no em dash, no promises. Healthy goals only: nothing about being very thin, no crash diets. No goal for under-18s about weight.
