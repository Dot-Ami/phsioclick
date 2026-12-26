# New exercises for the app

The app shows every exercise with a 3D human that moves, lights the working muscles, and explains it in plain words. It has 52 gentle exercises for sore bodies. You write new ones for goals: getting stronger, fitter, more mobile, more skilled. Fixing and improving count the same in this app.

Work folder: `./mv/` (= MV). Read first `MV/poses.md` (how poses are written), then look at two or three finished entries in `MV/site/moves3d.js` and `MV/site/moveinfo.js` that are close to yours (grep by id: hip_hinge, split_squat, push_up_incline, overhead_press, glute_bridge, bird_dog, hip_flexor_stretch, walk). Do not change anything in MV/site.

You write one file, `MV/new_<part>.js`:
```js
window.NEWMOVES = {
squat: {
  name: 'Squat', kind: 'strength', level: 1, kit: [], region: 'knee',
  how: ['Stand with your feet a bit wider than your hips.', 'Sit down and back as far as you can control.', 'Push the floor away and stand tall.'],
  works: 'thighs and buttocks', easier: 'sit down to a chair', next: 'goblet_squat', before: 'sit_to_stand',
  each: false, dose: { sets: 3, reps: [8, 12] }, rest: 90,
  caps: { 's.kneeext': 1, 's.hipext': .7, 'k.squat': 1, 'm.ankle': .3 },
  tags: ['stand', 'deep_knee', 'deep_hip', 'load_back'],
  loads: { knee: 3, hip: 3, back: 2, ankle: 1 },
  ev: 'strong', src: [['Title, year', 'https://pubmed.ncbi.nlm.nih.gov/...']],
  pose: { cam: {...}, k: [...], ... },
  info: { main: [...], help: [...], act: 'work', setup: [...], do: [...], breath, tempo, feel, notfeel, mistakes: [{x, fix}], stop, how, easier: [...], harder: [...], need, care }
},
};
```
Fields:
- `kind`: strength, power, core, mobility, cardio, balance, nerve, skill. `level` 1 (most beginners), 2, 3 (needs months of training). `kit`: from none [], band, dumbbell, kettlebell, barbell, bench, bar, box, chair, wall, rope, mat, towel. `region`: the part it trains most: neck shoulder upback back hip thigh knee shin arm chest belly whole.
- `dose`: `{sets, reps:[from,to]}` or `{sets, hold: seconds}` or `{min:[from,to]}`. `each: true` when done one side at a time (then `pose.side:'l'` and poses are written for the left). `rest` seconds between sets.
- `caps`: what it builds, ids from `../caps.txt`, 0 to 1 (1 = one of the best ways to build it). `before` / `next`: easier and harder exercise in the same line (ids from `../moves.txt`), or null.
- `tags` (used to keep it away from sore parts; list all that are true): stand, one_leg, deep_knee (knee bends past 90), deep_hip, kneel, impact, bounce, overhead, push, pull, hang, hands_floor (weight on the hands), grip, load_back (the back carries or resists real load), bend_back (back rounds), arch_back, twist_back, load_neck, arms_behind, arm_out (shoulder out to the side near 90), toes_up (ankle bends far), hold_breath, face_down, floor, long_ham (hamstring stretched under load), inner_thigh, sit, balance.
- `loads`: how hard it is on each part, 1 light, 2 medium, 3 hard: neck shoulder elbow wrist upback back hip groin hamstring knee calf ankle foot chest belly heart.
- `ev`: strong / moderate / weak: how well studies show that it does what `caps` says. One or two real sources (search PubMed or Europe PMC; never invent one; [] when none).
- `info` follows `moveinfo.js`. Muscle names must be ones that exist there or in `MV/names.txt`. `act`: work, stretch, press, move. Text rules: short sentences, plain English for someone who has never trained, they/them, no jargon, no dashes as pauses, no "simply", pounds first with kg in brackets. `stop` says when to stop. `care` only when a group of people should not do it, and says who. `how` explains how the movement works in the body in 2 or 3 sentences (this app teaches). `feel` / `notfeel`: where to feel it and where not.

Equipment in `pose.props` (besides box, cyl, ball and tube of poses.md), drawn simply now and better later:
- `{s:'dumbbell', on:'hand.l', kg:5}` in the fist (turns with the hand).
- `{s:'kettlebell', on:'hand.l'}` or `on:'hands'`; hangs straight down, or in line with the arms with `along:1` (swing).
- `{s:'barbell', on:'hands', kg:40}` through both fists; `on:'shoulders'` on the upper back; `on:'hips'` across the lap; both take `off:[x,y,z]` to move it (in the resting body's axes).
- `{s:'bench', p:[x,0,z], k:[.28,.43,1.15], back:0}`: flat bench along z, top at height k[1]; `back: 35` lifts the end that is at -z (the head end when lying with `lean:-90`).
- `{s:'bar', p:[x,y,z], k:[1.1]}`: a fixed bar along x (pull-up at y 2.15 to 2.25; low for rows).
- `{s:'band', from:{on:'hand.l'}, to:[x,y,z] or {on:'foot.l'}, via:[...]}`.
A lying body on the bench: `rest:['back',.43]`, see bench_press in `MV/demo.js` (squat and bench press there are only a rough start for the one who writes them: better feet, hands and depth are needed).

See it: `cd MV; node look.cjs new_<part>.js <id,id2> /absolute/path/MV/pics/<name>.png own,side,front` draws every pose from three sides and prints joint numbers. Look at the picture. A pose is good when: feet and hands touch what they should and nothing sinks into the floor, the bench or the body; knees follow the toes; the back has the shape a good coach would show; the head sits naturally; the bar or bell is where it belongs; the end pose is the one a trainer would show in a book; the camera shows the main muscles. Two to four poses are enough for most; jumps, burpees and running need 4 to 6 (`flow:1, loop:'round'` for running). Moves that go to the floor and back need poses in between so nothing passes through the ground. Then repair and look again until it is right. At most one or two pictures per command, one browser at a time (others work on this computer).
Finish with `node check.cjs new_<part>.js` (all fields, names, ids).
