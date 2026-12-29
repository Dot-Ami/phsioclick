# How to write a pose (moves3d.js)

World axes in metres: x = the person's LEFT, y = up, z = the way the person faces when standing (turn 0). Floor is y = 0. The body is 1.75 m tall. Standing pelvis centre is [0, .86, 0] (feet flat, straight legs: at y .86).
Lengths: thigh .413, shin .383, ankle sits .067 above the sole, ball of the foot is ~.106 m in front of the ankle. Upper arm .29, forearm .245 (elbow to wrist), wrist to knuckles .085, whole hand ~.19. Shoulder is ~.52 m above the hip joint along the trunk, shoulders are .167 m left/right of the middle, hips .084.

A move: `id: { cam:{yaw,pitch,zoom}, k:[pose, pose, ...], t:[seconds from pose 1 to 2, 2 to 3..], back:[seconds on the way back to pose 1, 2..], hold:[seconds resting at each pose], loop:'round' (optional: go from the last pose straight to the first instead of back through the middle), props:[...] }`. The figure moves pose 1 -> 2 -> .. -> last and back again, for ever. Slow, calm timing that matches the exercise text.
cam.yaw: 0 looks at the front, 90 looks at the person's LEFT side (person faces left on the picture), 180 the back, -90 the right side. pitch: 5 to 20 usually. The camera fits itself to the body.

A pose:
- `at:[x,y,z]` pelvis centre (between the hip joints). Give it whenever feet (`ft`) or hands (`hat`) are pinned. Without `at` (and without `rest`) the whole body is moved up or down until its lowest skin point touches the floor.
- `rest:['trunk',0]` keeps the trunk and head lying on height 0 while feet and hands are pinned (lying moves: bridge, heel slide). `rest:['back',0]` the same without the head, `rest:['seat',.44]` sits the pelvis on height .44 (chair, box). x and z still come from `at`. Use the same rest in all poses of a move.
- `lean`: degrees the pelvis tips forward (0 standing, 90 face down, -90 lying on the back with the head toward -z and feet toward +z). `turn`: degrees the whole body turns to its left, `roll`: sideways (with 90 / -90 for side lying; check which).
- `back:[bend forward, bend to the left(+), turn to the left(+)]` for the low and middle back, `chest:[...]` the same for the upper back, `neck:[...]` for the neck (negative first number looks up), `nod`: chin down on the top joint only. Degrees.
- `B:{...}` both sides, `L:{...}`, `R:{...}` one side (added on top of B). In B, x means "outward" and is mirrored for the right side. In L and R, x is the plain world x.
  Arms: `arm:[dir]` direction of the upper arm, `fore:[dir]` direction of the forearm, `palm:[dir]` where the palm faces, `hand:[dir]` direction of the fingers (else straight with the forearm), `wr` wrist bend back in degrees, `grip` 0 open to 1 fist, `scap:[lift, forward]` extra shoulder blade degrees, `elb:[dir]` where the elbow points (needed when the arm is straight or pinned). Or pin the wrist: `hat:[x,y,z]` (B: x outward) with `elb`, `palm`, `hand`.
  Legs: `thigh:[dir]`, `shin:[dir]`, `knee:[dir]` where the kneecap points. Or pin the foot: `ft:[x,z]` or `ft:[x,y,z]` = the ball of the foot on the floor (or on a step at height y), with `knee`, `toe:[dir]`, `heel` = degrees the heel is lifted. For free feet: `ank` = degrees toes up toward the shin (0 = right angle, minus = pointed), or `toe:[dir]` and `sole:[dir]`, else the foot is flat. `curl` toes up, `dig` toes curl under.
  Directions need not be length 1. Directions are in the world, not relative to the trunk.
- props: `{s:'box'|'cyl'|'ball', p:[x,y,z] centre, k:[width x, height y, depth z] sizes, rot:[deg x, deg y, deg z], c:'#colour', a: opacity (only if see-through)}`; stuck to the body: `{s, on:'hand.l', k, c}` (in the fist), or `on:'foot.l'` with `at:[resting body point]`; a band or strap: `{tube:[{on:'hand.l'},[x,y,z] or {on:'hand.r'}], r:.006, c}`.
  Colours: furniture and walls '#8fa3e6' (walls a:.5 when they would hide the body, or put them behind), step/box '#8fa3e6', mat '#b9c6f5' as a thin box, ball '#ff7a45', roller '#3f59c9', band '#ff7a45', dumbbell: two '#26327a' cylinders on a short bar, stick '#a8772e', pillow '#ffffff', towel '#ffffff'.
  Hands touching a wall: keep the wrist ~.03 to .05 m off the surface when the palm lies on it.
Bones you can use in `on`: pelvis sp1..sp5 nk1 nk2 head, and with .l/.r: clav uarm farm rad hand f1 f2 th1 th2 thigh shin foot toe.

More for a move:
- `side:'l'`: done one side at a time, written for the left. STAGE makes the right side itself (poses, props, camera and lights mirrored).
- `cam.at`: a joint name or [x,y,z] to look at, `cam.zoom`: how much closer than the fit around the whole body. For small moves of the hand, foot, neck.
- `flow:1` with `loop:'round'`: never rests at a pose and runs a smooth curve through all poses (walk). Use evenly spaced poses.
- `deep`: how many metres of other muscle the main muscles shine through (usual .06).
- A prop that travels: `p:[[x,y,z],[x,y,z],..]`, one place for each pose. A roller goes half as far as the body.
- `soft:[0,1,0]` on a box: skin and muscle lie flat on that face (the way it looks) and do not sink in. At most 3 in a move, the floor has its own.
- An arrow for a push that moves nothing: `{push:[direction], from:[x,y,z] or {on:'hand.l', at:[..]}, l: length, pose: which pose it shows at (usually 1)}`.
- A hand or foot pinned (`hat`, `ft`) in one pose and free in another is fine: STAGE turns the pinned ones into directions first.
After a change: `python3 mkmoves.py`, then `node final.cjs <ids> <file.png>`; `node snap.cjs` lists joints that jerk; `node live.cjs` tests the player. data/moves_fix.json: `both` = muscles lit on both sides of a one-sided move, `other` = lit on the far side.
