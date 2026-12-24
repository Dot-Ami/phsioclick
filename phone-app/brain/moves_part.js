// ---------- what each exercise is for ----------
// way: the kind of treatment. hits: the sore directions it goes into. hard: 1 easy, 2 medium, 3 hard. r: body areas where it is a candidate.
// aim: what it leads back to. no: answers that rule it out. does: what it is there for.
const NOPRESS = ['where.tingle', 'where.far', 'feel.tingling or numb'];
const MV = {
  wall_press: { way: 'hold', hard: 1, r: ['shoulder'], does: 'keeps the shoulder tendons working while the joint stays still' },
  wall_slide: { way: 'move', hard: 1, r: ['shoulder'], hits: ['overhead', 'all'], aim: ['overhead'], does: 'takes the arm overhead with the wall carrying some of the weight', role: { frozen: 'wins back height a little at a time' } },
  band_row: { way: 'load', hard: 2, r: ['shoulder', 'upback', 'neck'], hits: ['all', 'grip'], aim: ['press', 'lift', 'sit'], does: 'builds the back of the shoulder and the upper back without lifting the arm' },
  band_turnout: { way: 'load', hard: 2, r: ['shoulder'], hits: ['all'], aim: ['press', 'overhead'], does: 'works the back of the rotator cuff with the arm down at your side' },
  light_raise: { way: 'load', hard: 3, r: ['shoulder'], hits: ['overhead', 'all'], aim: ['overhead'], does: 'loads the tendon that lifts the arm, up to shoulder height' },
  push_up_incline: { way: 'load', hard: 3, r: ['shoulder', 'chest'], hits: ['press', 'all'], aim: ['press'], does: 'brings pressing back at an angle you can control' },
  overhead_press: { way: 'load', hard: 3, r: ['shoulder'], hits: ['overhead', 'press'], aim: ['overhead', 'press'], no: ['worse.all', 'rest.most', 'since.new'], noSay: 'It is the last step, not the first.', does: 'the full movement, overhead and loaded' },
  stick_turnout: { way: 'stretch', hard: 1, r: ['shoulder'], does: 'opens the turn that a stiff shoulder loses first' },
  cross_body: { way: 'stretch', hard: 1, r: ['shoulder'], hits: ['across'], does: 'stretches the back of the shoulder' },
  doorway_stretch: { way: 'stretch', hard: 1, r: ['shoulder', 'chest', 'upback'], hits: ['stretch'], does: 'stretches the chest, which can hold the shoulder forward' },
  ball_back_shoulder: { way: 'press', hard: 1, r: ['shoulder'], no: NOPRESS, noSay: 'You feel tingling or pain that travels, so no hard pressure there.', does: 'calms the back of the shoulder for a while, so the exercises go easier' },
  ball_chest: { way: 'press', hard: 1, r: ['shoulder', 'chest'], no: NOPRESS, noSay: 'You feel tingling or pain that travels, so no hard pressure there.', does: 'calms the chest muscle for a while' },
  chin_tuck: { way: 'hold', hard: 1, r: ['neck'], does: 'wakes up the deep neck muscles without turning the head' },
  head_turns: { way: 'move', hard: 1, r: ['neck'], hits: ['turn'], aim: ['turn'], does: 'keeps the neck turning inside its comfortable range' },
  chair_extension: { way: 'move', hard: 1, r: ['neck', 'upback'], hits: ['up'], aim: ['sit'], does: 'moves the upper back, so the neck has less to do' },
  neck_tilt: { way: 'stretch', hard: 1, r: ['neck'], no: NOPRESS, noSay: 'You feel tingling or pain that travels, and this one can pull on the nerve.', does: 'eases the side of the neck' },
  thumb_traps: { way: 'press', hard: 1, r: ['neck'], no: NOPRESS, noSay: 'You feel tingling or pain that travels, so no hard pressure there.', does: 'calms the muscle on top of the shoulder for a while' },
  ball_upper_back: { way: 'press', hard: 1, r: ['upback'], no: NOPRESS, noSay: 'You feel tingling or pain that travels, so no hard pressure there.', does: 'calms sore spots between the shoulder blades for a while' },
  roll_upper_back: { way: 'press', hard: 1, r: ['upback'], no: NOPRESS, noSay: 'You feel tingling or pain that travels, so no hard pressure there.', does: 'helps the upper back bend back more easily for a while' },
  cat_camel: { way: 'move', hard: 1, r: ['back', 'upback'], does: 'moves the whole spine gently in both directions' },
  walk: { way: 'move', hard: 1, r: ['back', 'hip', 'thigh'], hits: ['walk'], aim: ['walk', 'sit'], does: 'keeps you moving without any special effort' },
  bird_dog: { way: 'load', hard: 2, r: ['back'], aim: ['lift'], does: 'trains the back to hold steady while your arms and legs move' },
  glute_bridge: { way: 'load', hard: 1, r: ['back', 'hip', 'thigh', 'knee'], hits: ['arch'], aim: ['lift', 'walk'], does: 'builds the buttocks lying down, so the sore part carries little' },
  hip_hinge: { way: 'load', hard: 3, r: ['back', 'thigh'], no: ['where.sitbone'], noSay: 'A deep bend presses on that sore tendon. It comes in later.', hits: ['bend', 'lift', 'hinge'], aim: ['lift'], does: 'practises lifting itself, with a weight you choose' },
  rock_back: { way: 'move', hard: 1, r: ['back', 'hip'], hits: ['bend', 'sit', 'squat', 'socks'], does: 'bends the back and hips with no weight on them' },
  knee_hug: { way: 'stretch', hard: 1, r: ['back', 'hip'], hits: ['bend', 'socks', 'squat'], no: ['where.tingle', 'where.far'], noSay: 'You feel tingling or pain that travels, and a long hold can pull on the nerve.', does: 'eases the low back and the back of the hip' },
  ball_glute: { way: 'press', hard: 1, r: ['hip', 'back'], no: [...NOPRESS, 'worse.lying'], noSay: 'Pressing there could bother a sore tendon or nerve.', does: 'calms the buttock muscles for a while' },
  hip_flexor_stretch: { way: 'stretch', hard: 1, r: ['hip'], no: ['worse.lying'], noSay: 'It can squeeze a sore side-of-hip tendon.', aim: ['sit'], does: 'opens the front of the hip' },
  hip_push: { way: 'hold', hard: 1, r: ['hip'], hits: [], does: 'works the side of the hip while the joint stays still' },
  pillow_squeeze: { way: 'hold', hard: 1, r: [], does: 'keeps the inner thigh working while the hip stays still' },
  sit_to_stand: { way: 'load', hard: 2, r: ['hip', 'knee', 'thigh'], no: ['where.sitbone'], noSay: 'A deep bend presses on that sore tendon. It comes in later.', hits: ['squat'], aim: ['squat', 'stairs', 'walk'], does: 'builds the thighs and buttocks through a bend you control' },
  wall_sit: { way: 'hold', hard: 1, r: ['knee'], hits: ['squat', 'sit'], aim: ['squat'], does: 'works the thighs hard while the knee stays still' },
  split_squat: { way: 'load', hard: 3, r: ['hip', 'knee', 'thigh'], no: ['puffy.lock'], noSay: 'A knee that catches or locks should be examined before one leg carries it all.', hits: ['squat', 'stairs'], aim: ['squat', 'run', 'stairs'], does: 'loads one leg at a time' },
  step_up: { way: 'load', hard: 3, r: ['hip', 'knee'], no: ['puffy.lock'], noSay: 'A knee that catches or locks should be examined before one leg carries it all.', hits: ['stairs'], aim: ['stairs', 'run'], does: 'trains stairs themselves, one leg at a time' },
  heel_slide: { way: 'move', hard: 1, r: ['knee'], hits: ['straight'], does: 'bends and straightens the knee with no weight on it' },
  quad_stretch: { way: 'stretch', hard: 1, r: ['knee', 'thigh'], hits: ['squat'], does: 'stretches the front of the thigh' },
  roll_thigh: { way: 'press', hard: 1, r: ['knee', 'thigh'], no: NOPRESS, noSay: 'You feel tingling or numbness, so no hard pressure there.', does: 'calms the front of the thigh for a while' },
  thigh_squeeze: { way: 'hold', hard: 1, r: ['thigh', 'knee'], hits: [], aim: ['stairs', 'squat', 'walk'], does: 'keeps the front of the thigh working while the knee stays still' },
  heel_dig: { way: 'hold', hard: 1, r: ['thigh'], hits: [], does: 'keeps the back of the thigh working without pulling on it' },
  hamstring_stretch: { way: 'stretch', hard: 1, r: ['thigh'], hits: ['hinge', 'sit'], no: ['where.tingle', 'where.far', 'onset.sudden', 'where.sitbone'], noSay: 'It can pull on a fresh strain, a sore tendon at the sitting bone or a sensitive nerve.', does: 'stretches the back of the thigh' },
  roll_hamstring: { way: 'press', hard: 1, r: ['thigh'], hits: ['sit'], no: [...NOPRESS, 'worse.sit'], noSay: 'Pressing near a sore sitting bone or a nerve can make it worse.', does: 'calms the back of the thigh for a while' },
  heel_hold: { way: 'hold', hard: 1, r: ['shin'], no: ['where.sole', 'where.shin'], noSay: 'Still holds on your toes have nothing behind them for this spot.', hits: ['stand'], aim: ['run', 'walk'], does: 'keeps the calf and its tendon working on flat floor, with no squeeze on the heel' },
  calf_raise: { way: 'load', hard: 1, r: ['shin'], hits: ['stand'], aim: ['run', 'walk'], does: 'loads the calf and its tendon, which is what they need to get tougher' },
  calf_stretch: { way: 'stretch', hard: 1, r: ['shin'], no: ['where.heelback'], noSay: 'It presses the sore end of the tendon onto the heel bone.', does: 'stretches the calf', role: { heel: 'takes some pull off the band under the heel' } },
  roll_calf: { way: 'press', hard: 1, r: ['shin'], no: NOPRESS, noSay: 'You feel tingling or numbness, so no hard pressure there.', does: 'calms the calf for a while' },
  sole_stretch: { way: 'stretch', hard: 1, r: ['shin'], only: ['where.sole', 'z.feet'], does: 'stretches the band under the foot before it takes your weight' },
  ball_foot: { way: 'press', hard: 1, r: ['shin'], only: ['where.sole', 'z.feet'], no: NOPRESS, noSay: 'You feel tingling or numbness, so no hard pressure there.', does: 'calms the sole of the foot for a while' },
  knee_to_wall: { way: 'move', hard: 1, r: ['shin'], hits: ['stand'], no: ['where.heelback'], noSay: 'It presses the sore end of the tendon onto the heel bone.', does: 'wins back ankle bend' },
  balance: { way: 'load', hard: 1, r: ['shin'], hits: ['stand', 'uneven'], aim: ['run'], does: 'trains the ankle and hip to catch you' },
  wrist_hold: { way: 'hold', hard: 1, r: ['arm'], no: NOPRESS, noSay: 'Tingling or numbness in the hand should be checked first.', hits: [], aim: ['grip', 'lift'], does: 'keeps the forearm working while the wrist stays still and your grip stays loose' },
  wrist_lower: { way: 'load', hard: 1, r: ['arm'], hits: ['twist', 'grip', 'lift'], aim: ['grip', 'lift'], does: 'loads the forearm tendons slowly, on the way down' },
  forearm_press: { way: 'press', hard: 1, r: ['arm'], no: NOPRESS, noSay: 'You feel tingling or numbness, so no hard pressure there.', does: 'calms the forearm muscles for a while' },
};
// Everything a move works or leans on, not only the area it was picked for. Every safety check that looks at another sore spot reads this list.
const WORKS = {
  wall_press: 'shoulder chest arm', wall_slide: 'shoulder upback', band_row: 'shoulder upback neck arm', band_turnout: 'shoulder arm', light_raise: 'shoulder neck arm', push_up_incline: 'shoulder chest arm', overhead_press: 'shoulder neck upback back arm',
  stick_turnout: 'shoulder', cross_body: 'shoulder upback', doorway_stretch: 'shoulder chest upback arm', ball_back_shoulder: 'shoulder upback', ball_chest: 'chest shoulder', chin_tuck: 'neck', head_turns: 'neck', chair_extension: 'neck upback', neck_tilt: 'neck', thumb_traps: 'neck shoulder', ball_upper_back: 'upback', roll_upper_back: 'upback',
  cat_camel: 'back upback arm shoulder knee', walk: 'back hip thigh knee shin', bird_dog: 'back hip shoulder arm knee', glute_bridge: 'back hip thigh knee', hip_hinge: 'back hip thigh knee shoulder neck arm upback', rock_back: 'back hip knee arm shoulder', knee_hug: 'back hip knee', ball_glute: 'hip back', hip_flexor_stretch: 'hip thigh knee', hip_push: 'hip', pillow_squeeze: 'hip thigh',
  sit_to_stand: 'hip knee thigh back shin', wall_sit: 'knee thigh hip', split_squat: 'hip knee thigh shin back', step_up: 'hip knee thigh shin back', heel_slide: 'knee', quad_stretch: 'knee thigh hip', roll_thigh: 'thigh knee arm shoulder', thigh_squeeze: 'thigh knee', heel_dig: 'thigh knee', hamstring_stretch: 'thigh', roll_hamstring: 'thigh arm shoulder',
  heel_hold: 'shin', calf_raise: 'shin', calf_stretch: 'shin', roll_calf: 'shin arm shoulder', sole_stretch: 'shin', ball_foot: 'shin', knee_to_wall: 'shin knee', balance: 'shin knee hip', wrist_hold: 'arm', wrist_lower: 'arm', forearm_press: 'arm',
};
// Done with the body's weight on that leg. None of these while a bone in it waits to be checked.
const STANDS = 'sit_to_stand split_squat step_up calf_raise heel_hold balance hip_hinge wall_sit knee_to_wall calf_stretch hip_flexor_stretch hip_push walk quad_stretch ball_glute'.split(' ');
for (const id of ['hip_hinge', 'push_up_incline', 'bird_dog', 'overhead_press', 'sit_to_stand', 'split_squat']) WORKS[id] += ' belly'; // they all brace the belly
for (const id in MV) { MV[id].works = [...new Set([...MV[id].r, ...WORKS[id].split(' ')])]; if (STANDS.includes(id)) MV[id].stands = 1; }
// When no pattern fits: the gentle, general choice for each area.
const PLAIN = { back: ['walk', 'cat_camel'], neck: ['chin_tuck'], upback: ['chair_extension'], shoulder: ['wall_slide', 'wall_press'], hip: ['glute_bridge'], thigh: ['thigh_squeeze', 'glute_bridge'], knee: ['wall_sit', 'glute_bridge'], shin: ['calf_raise', 'balance'], arm: [] };
// Usual gym lifts: which sore directions they go into, and what to change if one of those hurts.
const LIFTS = {
  shoulder: [['Bench press', ['press'], 'Use dumbbells, stop a little above the chest, and drop the weight until it stays at 3 out of 10 or less.'], ['Overhead press', ['overhead', 'press'], 'Swap it for a press at an angle, or stop at forehead height for now.'], ['Dips', ['press', 'behind'], 'Leave these until normal pressing feels fine. They stretch the front of the shoulder hard.'], ['Lateral raise', ['overhead'], 'Stop at shoulder height, thumbs slightly up, lighter weight.'], ['Rows', [], ''], ['Pull-ups or pulldowns', ['overhead'], 'Use a pulldown with a grip that doesn’t hurt.']],
  neck: [['Shrugs and heavy carries', ['lift'], 'Go lighter and shorter for now.'], ['Overhead press', ['up'], 'Look straight ahead, and go lighter.'], ['Rows', [], '']],
  upback: [['Deadlift', ['lift'], 'Go lighter and stop the set before your back rounds.'], ['Rows', [], ''], ['Bench press', [], '']],
  back: [['Deadlift', ['bend', 'lift'], 'Start from a raised bar or blocks, with less weight.'], ['Squat', ['lift'], 'Hold one weight at your chest and use less of it.'], ['Bent-over row', ['bend'], 'Use a bench or a cable that supports you.'], ['Overhead press', ['arch'], 'Do it seated with back support.'], ['Hip thrust', ['arch'], 'Stop before your low back arches.']],
  hip: [['Squat', ['squat'], 'Go less deep, to a box or bench.'], ['Lunges', ['stairs', 'squat'], 'Shorter steps, or hold on to something.'], ['Deadlift', [], ''], ['Running', ['sprint', 'stairs'], 'Shorter and slower, on flat ground.']],
  thigh: [['Deadlift', ['hinge'], 'Shorten the range and slow it down.'], ['Squat', ['squat'], 'Less depth, less weight.'], ['Sprinting', ['sprint'], 'Stay under about 7 out of 10 effort for now.'], ['Leg curl', ['sprint', 'hinge'], 'Slow and light, and only as far as it stays easy.']],
  knee: [['Squat', ['squat'], 'Use a box to stop higher, and less weight.'], ['Lunges', ['stairs', 'squat'], 'Step backward instead of forward.'], ['Leg press', ['squat'], 'Stop before the deepest part.'], ['Running', ['run', 'jump'], 'Shorter runs, quicker and smaller steps.'], ['Deadlift', [], '']],
  shin: [['Running', ['run', 'first'], 'Cut the distance, keep it flat, and add a little each week.'], ['Jumping', ['jump', 'run'], 'Leave it until slow calf raises feel easy.'], ['Squat', [], ''], ['Cycling', [], '']],
  arm: [['Curls', ['lift', 'twist'], 'Use a neutral, hammer-style grip and less weight.'], ['Pull-ups and rows', ['grip'], 'Use straps or a thicker grip for now.'], ['Bench press', [], '']],
};
