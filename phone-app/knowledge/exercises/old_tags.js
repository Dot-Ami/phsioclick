// Tags for the 52 exercises the app already has. Same fields as in SPEC_MOVES.md. top: 1 = stops being a challenge soon for a trained person, go on to `next`.
// kit has three words that are not in the list of SPEC_MOVES.md: ball, roller, stick.
(() => {
const P = (t, id) => [t, 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/'];
const STRETCH = P('Chronic effects of stretching on range of motion with consideration of potential moderating variables: A systematic review with meta-analysis, 2024', 37301370),
  LIGHT = P('Strength and Hypertrophy Adaptations Between Low- vs. High-Load Resistance Training: A Systematic Review and Meta-analysis, 2017', 28834797),
  HOLD = P('Isometric training and long-term adaptations: Effects of muscle length, intensity, and intent: A systematic review, 2019', 30580468),
  BAND = P('Effects of training with elastic resistance versus conventional resistance on muscular strength: A systematic review and meta-analysis, 2019', 30815258),
  GLUTE = P('Gluteus Maximus Activation during Common Strength and Hypertrophy Exercises: A Systematic Review, 2020', 32132843),
  NINE = P('Electromyographic analysis of core trunk, hip, and thigh muscles during 9 rehabilitation exercises, 2007', 18560185),
  ROLL = P('Foam Rolling Training Effects on Range of Motion: A Systematic Review and Meta-Analysis, 2022', 35616852),
  LIFTROM = P('Resistance Training Induces Improvements in Range of Motion: A Systematic Review and Meta-Analysis, 2023', 36622555);
const rub = (region, kit, tags, loads, caps = {}, src = []) => ({ kind: 'press', level: 1, kit, region, caps, tags, loads, dose: { sets: 2, hold: 60 }, next: null, before: null, ev: 'weak', src });

window.OLDTAGS = {
// ---------- shoulder, chest, arm
wall_press: { kind: 'strength', level: 1, kit: ['wall'], region: 'shoulder', caps: { 's.press': .1, 't.cufftendon': .2 }, top: 1, tags: ['stand', 'push'], loads: { shoulder: 1 }, dose: { sets: 4, hold: 30 }, next: 'light_raise', before: null, ev: 'weak', src: [HOLD] },
wall_slide: { kind: 'strength', level: 1, kit: ['wall'], region: 'shoulder', caps: { 's.scap': .4, 'm.overhead': .3, 's.press': .1 }, top: 1, tags: ['stand', 'overhead'], loads: { shoulder: 1, upback: 1 }, dose: { sets: 3, reps: [8, 12] }, next: 'overhead_press', before: 'wall_press', ev: 'weak', src: [P('Surface electromyographic analysis of exercises for the trapezius and serratus anterior muscles, 2003', 12774999)] },
light_raise: { kind: 'strength', level: 1, kit: ['dumbbell'], region: 'shoulder', caps: { 's.shabd': .3, 's.press': .2, 't.cufftendon': .3 }, top: 1, tags: ['stand', 'arm_out'], loads: { shoulder: 2, neck: 1 }, dose: { sets: 3, reps: [10, 15] }, next: 'lateral_raise', before: 'wall_press', ev: 'moderate', src: [LIGHT] },
overhead_press: { kind: 'strength', level: 1, kit: ['dumbbell'], region: 'shoulder', caps: { 's.press': .5, 'k.overhead': .4, 's.elbext': .3, 's.scap': .3, 's.shabd': .2, 'm.overhead': .2 }, top: 1, tags: ['stand', 'overhead', 'push'], loads: { shoulder: 2, neck: 1, elbow: 1, back: 1 }, dose: { sets: 3, reps: [8, 12] }, next: 'pike_push_up', before: 'light_raise', ev: 'moderate', src: [LIGHT] },
band_turnout: { kind: 'strength', level: 1, kit: ['band'], region: 'shoulder', caps: { 's.cuffout': .5, 't.cufftendon': .3, 's.scap': .2 }, top: 1, tags: ['stand'], loads: { shoulder: 1, wrist: 1 }, dose: { sets: 3, reps: [10, 15] }, next: 'face_pull', before: null, ev: 'moderate', src: [BAND] },
push_up_incline: { kind: 'strength', level: 1, kit: [], region: 'chest', caps: { 's.push': .5, 's.elbext': .3, 'e.arms': .3, 'c.muscle': .3, 's.trunkflex': .1 }, top: 1, tags: ['push', 'hands_floor'], loads: { shoulder: 2, chest: 2, elbow: 1, wrist: 2 }, dose: { sets: 3, reps: [8, 12] }, next: 'push_up', before: null, ev: 'strong', src: [P('Low-load bench press and push-up induce similar muscle hypertrophy and strength gain, 2017', 29541130), LIGHT] },
doorway_stretch: { kind: 'mobility', level: 1, kit: [], region: 'chest', caps: { 'm.chestopen': .6, 'm.shout': .2 }, tags: ['stand', 'arm_out'], loads: { shoulder: 1, chest: 1 }, dose: { sets: 4, hold: 30 }, next: null, before: null, ev: 'moderate', src: [STRETCH] },
cross_body: { kind: 'mobility', level: 1, kit: [], region: 'shoulder', caps: { 'm.shin': .6 }, tags: ['stand'], loads: { shoulder: 1 }, dose: { sets: 4, hold: 30 }, next: null, before: null, ev: 'moderate', src: [P('A randomized controlled comparison of stretching procedures for posterior shoulder tightness, 2007', 17416125)] },
stick_turnout: { kind: 'mobility', level: 1, kit: ['stick'], region: 'shoulder', caps: { 'm.shout': .6 }, tags: ['stand'], loads: { shoulder: 1 }, dose: { sets: 4, hold: 30 }, next: null, before: null, ev: 'moderate', src: [STRETCH] },
wrist_hold: { kind: 'strength', level: 1, kit: [], region: 'arm', caps: { 's.wrist': .3, 't.elbowtendon': .3 }, top: 1, tags: ['sit'], loads: { elbow: 1, wrist: 1 }, dose: { sets: 4, hold: 30 }, next: 'wrist_lower', before: null, ev: 'moderate', src: [HOLD] },
wrist_lower: { kind: 'strength', level: 1, kit: ['dumbbell'], region: 'arm', caps: { 's.wrist': .5, 't.elbowtendon': .4, 's.grip': .2 }, top: 1, tags: ['sit', 'grip'], loads: { elbow: 2, wrist: 1 }, dose: { sets: 3, reps: [10, 15] }, next: 'wrist_curl_up', before: 'wrist_hold', ev: 'moderate', src: [LIGHT, P('Chronic lateral epicondylitis: comparative effectiveness of a home exercise program including stretching alone versus stretching supplemented with eccentric or concentric strengthening, 2005', 16271688)] },

// ---------- upper back and neck
band_row: { kind: 'strength', level: 1, kit: ['band'], region: 'upback', caps: { 's.row': .5, 's.scap': .4, 's.elbflex': .2, 'c.muscle': .2 }, top: 1, tags: ['stand', 'pull', 'grip'], loads: { upback: 2, shoulder: 1, elbow: 1 }, dose: { sets: 3, reps: [10, 15] }, next: 'one_arm_row', before: null, ev: 'moderate', src: [BAND] },
chair_extension: { kind: 'mobility', level: 1, kit: ['chair'], region: 'upback', caps: { 'm.thorext': .4 }, tags: ['sit', 'arch_back'], loads: { upback: 1, neck: 1 }, dose: { sets: 2, reps: [8, 10] }, next: null, before: null, ev: 'weak', src: [] },
chin_tuck: { kind: 'strength', level: 1, kit: ['chair'], region: 'neck', caps: { 's.neck': .2 }, top: 1, tags: ['sit'], loads: { neck: 1 }, dose: { sets: 2, reps: [8, 12] }, next: null, before: null, ev: 'weak', src: [P('An endurance-strength training regime is effective in reducing myoelectric manifestations of cervical flexor muscle fatigue in females with chronic neck pain, 2006', 16490395)] },
head_turns: { kind: 'mobility', level: 1, kit: ['chair'], region: 'neck', caps: { 'm.neckturn': .3 }, tags: ['sit'], loads: { neck: 1 }, dose: { sets: 2, reps: [8, 10] }, next: null, before: null, ev: 'weak', src: [] },
neck_tilt: { kind: 'mobility', level: 1, kit: ['chair'], region: 'neck', caps: { 'm.neckturn': .1 }, tags: ['sit'], loads: { neck: 1 }, dose: { sets: 4, hold: 30 }, next: null, before: null, ev: 'weak', src: [STRETCH] },

// ---------- back and trunk
cat_camel: { kind: 'mobility', level: 1, kit: ['mat'], region: 'back', caps: { 'm.lumbar': .3, 'm.thorext': .2 }, tags: ['floor', 'kneel', 'hands_floor', 'bend_back', 'arch_back'], loads: { back: 1, upback: 1, wrist: 1, knee: 1, shoulder: 1 }, dose: { sets: 2, reps: [8, 10] }, next: null, before: null, ev: 'weak', src: [] },
bird_dog: { kind: 'core', level: 1, kit: ['mat'], region: 'back', caps: { 'e.trunk': .4, 's.trunkext': .3, 's.trunkrot': .3, 's.hipext': .2 }, top: 1, tags: ['floor', 'kneel', 'hands_floor', 'balance'], loads: { back: 1, hip: 1, shoulder: 1, wrist: 1, knee: 1 }, dose: { sets: 3, reps: [6, 10] }, next: 'back_extension', before: 'cat_camel', ev: 'moderate', src: [NINE] },
knee_hug: { kind: 'mobility', level: 1, kit: ['mat'], region: 'back', caps: { 'm.hipflex': .4, 'm.lumbar': .3 }, tags: ['floor', 'bend_back', 'deep_hip', 'deep_knee'], loads: { back: 1, hip: 1, knee: 1 }, dose: { sets: 4, hold: 30 }, next: null, before: null, ev: 'moderate', src: [STRETCH] },
hip_hinge: { kind: 'strength', level: 1, kit: ['dumbbell'], region: 'hip', caps: { 'k.hinge': 1, 's.hipext': .4, 's.trunkext': .3, 'm.hamstring': .3, 't.hamtendon': .3, 't.spine': .3, 's.grip': .1 }, top: 1, tags: ['stand', 'load_back', 'long_ham', 'grip'], loads: { back: 2, hip: 2, hamstring: 2 }, dose: { sets: 3, reps: [8, 12] }, next: 'romanian_deadlift', before: null, ev: 'moderate', src: [LIGHT, LIFTROM] },

// ---------- hip
rock_back: { kind: 'mobility', level: 1, kit: ['mat'], region: 'hip', caps: { 'm.hipflex': .3, 'm.kneebend': .3 }, tags: ['floor', 'kneel', 'hands_floor', 'deep_hip', 'deep_knee'], loads: { hip: 1, knee: 1, wrist: 1 }, dose: { sets: 2, reps: [8, 12] }, next: 'childs_pose', before: 'heel_slide', ev: 'weak', src: [] },
glute_bridge: { kind: 'strength', level: 1, kit: ['mat'], region: 'hip', caps: { 's.hipext': .4, 's.kneeflex': .2, 'e.trunk': .1 }, top: 1, tags: ['floor'], loads: { hip: 1, back: 1, hamstring: 1 }, dose: { sets: 3, reps: [10, 15] }, next: 'single_leg_bridge', before: 'heel_dig', ev: 'moderate', src: [NINE, LIGHT] },
pillow_squeeze: { kind: 'strength', level: 1, kit: ['mat'], region: 'hip', caps: { 's.hipadd': .3 }, top: 1, tags: ['floor', 'inner_thigh'], loads: { groin: 1, hip: 1 }, dose: { sets: 4, hold: 30 }, next: 'copenhagen', before: null, ev: 'moderate', src: [HOLD] },
hip_push: { kind: 'strength', level: 1, kit: ['wall'], region: 'hip', caps: { 's.hipabd': .3 }, top: 1, tags: ['stand'], loads: { hip: 1 }, dose: { sets: 4, hold: 30 }, next: 'band_walk', before: null, ev: 'moderate', src: [HOLD] },
hip_flexor_stretch: { kind: 'mobility', level: 1, kit: ['mat'], region: 'hip', caps: { 'm.hipext': .7, 'm.quad': .2 }, tags: ['kneel', 'floor'], loads: { hip: 1, knee: 1 }, dose: { sets: 4, hold: 30 }, next: 'couch_stretch', before: null, ev: 'moderate', src: [P('Passive versus active stretching of hip flexor muscles in subjects with limited hip extension: a randomized clinical trial, 2004', 15330693), STRETCH] },

// ---------- thigh and knee
thigh_squeeze: { kind: 'strength', level: 1, kit: ['towel'], region: 'knee', caps: { 's.kneeext': .2 }, top: 1, tags: ['floor'], loads: { knee: 1 }, dose: { sets: 4, hold: 30 }, next: 'band_knee_extension', before: null, ev: 'moderate', src: [HOLD] },
heel_dig: { kind: 'strength', level: 1, kit: ['mat'], region: 'thigh', caps: { 's.kneeflex': .2, 't.hamtendon': .2 }, top: 1, tags: ['floor'], loads: { hamstring: 1 }, dose: { sets: 4, hold: 30 }, next: 'glute_bridge', before: null, ev: 'moderate', src: [HOLD] },
sit_to_stand: { kind: 'strength', level: 1, kit: ['chair'], region: 'knee', caps: { 'k.squat': .5, 's.kneeext': .4, 's.hipext': .3, 'e.legs': .3 }, top: 1, tags: ['stand', 'sit'], loads: { knee: 2, hip: 1, back: 1 }, dose: { sets: 3, reps: [8, 12] }, next: 'squat', before: null, ev: 'moderate', src: [LIGHT] },
wall_sit: { kind: 'strength', level: 1, kit: ['wall'], region: 'thigh', caps: { 'e.legs': .6, 's.kneeext': .4, 't.patellar': .3 }, top: 1, tags: ['stand'], loads: { knee: 2, heart: 1 }, dose: { sets: 3, hold: 30 }, next: 'split_squat', before: null, ev: 'moderate', src: [HOLD] },
split_squat: { kind: 'strength', level: 2, kit: [], region: 'knee', caps: { 's.kneeext': .6, 's.hipext': .5, 'e.legs': .4, 'c.muscle': .4, 't.patellar': .3, 'b.moving': .3, 'k.squat': .2 }, tags: ['stand', 'balance'], loads: { knee: 2, hip: 2, foot: 1 }, dose: { sets: 3, reps: [8, 12] }, next: 'rear_foot_split_squat', before: 'sit_to_stand', ev: 'moderate', src: [GLUTE, LIGHT] },
step_up: { kind: 'strength', level: 1, kit: ['box'], region: 'knee', caps: { 's.kneeext': .4, 's.hipext': .4, 'e.legs': .4, 'b.moving': .3 }, top: 1, tags: ['stand', 'one_leg', 'balance'], loads: { knee: 2, hip: 2, ankle: 1 }, dose: { sets: 3, reps: [8, 12] }, next: 'step_down', before: 'sit_to_stand', ev: 'moderate', src: [GLUTE, NINE] },
heel_slide: { kind: 'mobility', level: 1, kit: [], region: 'knee', caps: { 'm.kneebend': .3, 'm.hipflex': .1 }, tags: ['floor'], loads: { knee: 1 }, dose: { sets: 2, reps: [10, 15] }, next: 'rock_back', before: null, ev: 'weak', src: [] },
hamstring_stretch: { kind: 'mobility', level: 1, kit: ['mat'], region: 'thigh', caps: { 'm.hamstring': .7 }, tags: ['floor', 'long_ham'], loads: { hamstring: 1 }, dose: { sets: 4, hold: 30 }, next: null, before: null, ev: 'strong', src: [STRETCH] },
quad_stretch: { kind: 'mobility', level: 1, kit: ['wall'], region: 'thigh', caps: { 'm.quad': .6, 'm.kneebend': .3 }, tags: ['stand', 'one_leg', 'balance', 'deep_knee'], loads: { knee: 1, hip: 1 }, dose: { sets: 4, hold: 30 }, next: 'couch_stretch', before: null, ev: 'strong', src: [STRETCH] },

// ---------- calf, ankle and foot
heel_hold: { kind: 'strength', level: 1, kit: ['wall'], region: 'shin', caps: { 's.calf': .3, 't.achilles': .3 }, top: 1, tags: ['stand'], loads: { calf: 1, ankle: 1, foot: 1 }, dose: { sets: 4, hold: 30 }, next: 'calf_raise', before: null, ev: 'moderate', src: [HOLD] },
calf_raise: { kind: 'strength', level: 1, kit: ['wall'], region: 'shin', caps: { 's.calf': .5, 't.achilles': .4, 's.footarch': .1 }, top: 1, tags: ['stand'], loads: { calf: 2, ankle: 1, foot: 1 }, dose: { sets: 3, reps: [12, 20] }, next: 'single_leg_calf_raise', before: 'heel_hold', ev: 'moderate', src: [P('Triceps surae muscle hypertrophy is greater after standing versus seated calf-raise training, 2023', 38156065), LIGHT] },
calf_stretch: { kind: 'mobility', level: 1, kit: ['wall'], region: 'shin', caps: { 'm.ankle': .6 }, tags: ['stand', 'toes_up'], loads: { calf: 1, ankle: 1 }, dose: { sets: 4, hold: 30 }, next: null, before: null, ev: 'strong', src: [P('Chronic effect of different types of stretching on ankle dorsiflexion range of motion: Systematic review and meta-analysis, 2018', 29223884)] },
knee_to_wall: { kind: 'mobility', level: 1, kit: ['wall'], region: 'shin', caps: { 'm.ankle': .5 }, tags: ['stand', 'toes_up'], loads: { ankle: 1, calf: 1, knee: 1 }, dose: { sets: 2, reps: [10, 15] }, next: 'deep_squat_hold', before: null, ev: 'weak', src: [P('Chronic effect of different types of stretching on ankle dorsiflexion range of motion: Systematic review and meta-analysis, 2018', 29223884)] },
sole_stretch: { kind: 'mobility', level: 1, kit: ['chair'], region: 'shin', caps: { 'm.bigtoe': .3 }, tags: ['sit'], loads: { foot: 1 }, dose: { sets: 4, hold: 30 }, next: null, before: null, ev: 'weak', src: [STRETCH] },
balance: { kind: 'balance', level: 1, kit: ['chair'], region: 'shin', caps: { 'b.single': .7, 's.ankleside': .2, 's.footarch': .2 }, top: 1, tags: ['stand', 'one_leg', 'balance'], loads: { ankle: 1, foot: 1, hip: 1 }, dose: { sets: 3, hold: 30 }, next: 'single_leg_deadlift', before: null, ev: 'strong', src: [P('Effects of Balance Training on Balance Performance in Healthy Older Adults: A Systematic Review and Meta-analysis, 2015', 26325622)] },

// ---------- whole body
walk: { kind: 'cardio', level: 1, kit: [], region: 'whole', caps: { 'a.base': .6, 'a.max': .2, 'e.legs': .3, 'c.fat': .2 }, top: 1, tags: ['stand'], loads: { heart: 1, hip: 1, knee: 1, calf: 1, ankle: 1, foot: 1 }, dose: { min: [10, 30] }, next: 'run', before: null, ev: 'strong', src: [P('The effect of walking on fitness, fatness and resting blood pressure: a meta-analysis of randomised, controlled trials, 2007', 17275896)] },

// ---------- pressing on sore muscle: it eases a spot for a while. Only rolling the thigh, front and back, showed more range in studies. Rolling the calf did not.
ball_back_shoulder: rub('shoulder', ['ball', 'wall'], ['stand'], { shoulder: 1 }),
ball_chest: rub('chest', ['ball', 'wall'], ['stand', 'arm_out'], { chest: 1, shoulder: 1 }),
ball_upper_back: rub('upback', ['ball', 'wall'], ['stand'], { upback: 1 }),
roll_upper_back: rub('upback', ['roller'], ['floor', 'arch_back'], { upback: 1, neck: 1 }),
thumb_traps: rub('neck', [], ['sit'], { neck: 1 }),
forearm_press: rub('arm', [], ['sit'], { elbow: 1 }),
ball_glute: rub('hip', ['ball', 'wall'], ['stand'], { hip: 1 }),
roll_thigh: { ...rub('thigh', ['roller'], ['floor', 'face_down'], { shoulder: 1, elbow: 1, back: 1 }, { 'm.quad': .2 }, [ROLL]), ev: 'moderate' },
roll_hamstring: { ...rub('thigh', ['roller'], ['floor', 'sit', 'hands_floor', 'arms_behind'], { hamstring: 1, shoulder: 1, wrist: 1 }, { 'm.hamstring': .2 }, [ROLL]), ev: 'moderate' },
roll_calf: rub('shin', ['roller'], ['floor', 'sit', 'hands_floor', 'arms_behind'], { calf: 1, shoulder: 1, wrist: 1 }, {}, [ROLL]),
ball_foot: rub('shin', ['ball', 'chair'], ['sit'], { foot: 1 }),
};
})();
