# How one thing affects another, and how much

N = `./`. The app wants to show one person how their issues, goals, muscles, joints, nerves, organs, sleep, stress, food and training hang together, with a **degree** and an honest evidence label on every line. A physics model already works out the pure mechanics (which muscle moves what, what takes over when one is weak); you collect what studies in people found.

Words: `N/vocab.txt` findings and facts, `N/caps.txt` (what a body can do), `N/ways.txt` (treatments and training), `mus:`/`ten:`/`nrv:`/`jnt:`... structures as in `N/SPEC.md`, plain slugs for life factors: `life:sleep life:stress life:load_jump life:sitting life:protein life:energy life:smoking life:alcohol life:weight life:fitness life:fear life:mood life:age life:warmup life:shoes life:heat life:menopause life:hydration life:job`.

One line of `N/links/*.json` (array):
```json
{"a":"life:sleep","b":"pain","sign":1,"size":0.35,"unit":"d","real":"1 to 2 nights of short sleep raised pain about a third of a standard deviation","degree":"small","kind":"trial","ev":"moderate","delay":0.1,"both":true,"say":"A short night can turn the volume of pain up the next day.","src":[["Title, year","https://..."]]}
```
- `a` acts on `b`. `b` can be a structure, a cap, a condition in words (`cond:achilles tendinopathy`), or one of: pain, recovery, strength, muscle_growth, tendon, bone, range, fitness, fatigue, mood, injury_risk.
- `sign`: 1 raises, -1 lowers. `size` with `unit`: d (standardised difference), rr, or, hr, r, pct. The number must come from the source. `degree`: tiny, small, medium, large, judged the usual way (d .2/.5/.8, rr 1.2/2/3).
- `kind`: trial, cohort, cross (one moment in time), lab, review, expert. `ev`: strong, moderate, weak, against (studied, no effect: size 0, and that is just as useful). `delay`: weeks until it shows. `both`: true when it runs both ways.
- `say`: one plain sentence for the person, careful words ("can", "often"), no jargon, no em dash.
- Every line needs a source you found in this session (PubMed, Europe PMC). Myths belong in too, as `against`.
