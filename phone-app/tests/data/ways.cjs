// What every part of every goal is really about, written by hand from the words of its "aim", so the app never has to guess it from a sentence.
// It writes these fields into S/next/goals (the source of goaldata.js). node data/ways.cjs [check]
// Part: main: the exercises that ARE the aim ('all': the whole list is, []: the app has no exercise for it, they do it themselves), do: the name of the thing itself, like: exercises that load the body the same way (for the safety gate),
//   amt: { exercise: [sets, from, to] } in repeats, seconds or minutes, way: { exercise: how it is done in this part }, ez: exercises this way of doing makes easier, per: times a day, wk: days a week, iv: how far up the run and walk ladder, long: [from, to] km of the longest run of the week, taper: 1.
// Goal: own: [exercise, number] the finish, where an exercise of the plan is the finish itself, up: the goal that comes after it, gap: what this plan does not cover and what to follow for it.
const fs=require('fs'),DIR=__dirname+'/../../knowledge/goals/';
const T=String.raw`
g_pushup_first | 1 | 0 | 0 @push_up=5,1,1 ~push_up=Only the way down, in 5 seconds. Come up from your knees ez=push_up | own=push_up,1 up=g_pushup_ten
g_pushup_ten | 0 @push_up=8,1,3 | 0 @push_up=4,5,5 | 0 @push_up=3,7,8 | own=push_up,10 up=g_pushup_thirty
g_pushup_thirty | 0 @push_up=5,8,10 | 0 @push_up=4,8,8 ~push_up=With your feet up, or with a loaded bag on your back | 0 @push_up=3,18,20 | own=push_up,30 up=g_pushup_onearm
g_pushup_onearm | 0 @push_up=4,6,6 ~push_up=One hand on a book or ball | 0 @push_up_incline=4,5,5 ~push_up_incline=On one arm, hand on a table | 0 @push_up_incline=4,3,4 ~push_up_incline=On one arm, hand on a low step | 0 @push_up=5,1,1 ~push_up=On one arm, a slow way down. At the end, try one full one
g_dip_first | - do=Hold yourself up between two bars or two sturdy chairs like=chair_dip | 0 | - do=On two parallel bars like=chair_dip | gap=Many playgrounds and parks have two parallel bars. Two chairs are only for the hold, and they must stand firm.
g_bench_bodyweight | 0 | 0 | 0 | 0 @bench_press=2,3,5 ~bench_press=An easy week: about a third less weight |
g_press_overhead_half | 0 | 0 do=Overhead press | 0 do=Overhead press ~overhead_press=Heavier now: the last repeat is hard but clean | 0 @overhead_press=2,4,6 do=Overhead press |
g_deadhang_minute | 0 @dead_hang=5,20,20 ~dead_hang=Keep some of your weight on your feet ez=dead_hang | 0 @dead_hang=6,15,20 | 0 @dead_hang=3,35,45 | own=dead_hang,60 up=g_pullup_first
g_pullup_first | 0 @dead_hang=3,20,30 ~dead_hang=Pull your shoulder blades down 5 times in each hang | 0 @inverted_row=4,6,8 | 0 @pull_up=5,1,1 ~pull_up=Only the way down: step up to the top, then lower for 5 to 8 seconds ez=pull_up | 0 @pull_up=3,3,5 ~pull_up=With a long band around the bar and under your knees ez=pull_up | own=pull_up,1 up=g_pullup_ten
g_pullup_ten | 0 @pull_up=8,2,2 | 0 @pull_up=4,4,4 | 0 @pull_up=3,6,8 | own=pull_up,10 up=g_pullup_weighted
g_pullup_weighted | 0 | 0 | 0 | 0 @pull_up=2,2,3 ~pull_up=An easy week, without extra weight | up=g_muscle_up
g_row_bodyweight | 01 | 0 | 0 |
g_squat_first | 0 | 0 ~sit_to_stand=To a low stool | 0 | own=squat,15 up=g_squat_bodyweight
g_squat_bodyweight | 0 | 0 | 0 | 0 @barbell_squat=2,5,5 ~barbell_squat=An easy week: about a third less weight | up=g_squat_onehalf
g_squat_onehalf | 0 | 0 | 0 | 0 @barbell_squat=2,3,5 ~barbell_squat=An easy week: about a third less weight |
g_hinge_learn | 0 | 0 | 0 | up=g_deadlift_bodyweight
g_deadlift_bodyweight | 0 | 0 | 0 | up=g_deadlift_double
g_deadlift_double | 0 | 0 | 0 | 0 @deadlift=2,2,3 ~deadlift=An easy week: about a third less weight |
g_hipthrust_bw | 0 | 0 | 0 |
g_farmer_carry_bw | 0 @farmer_carry=4,30,30 | 0 @suitcase_carry=4,30,30 | 0 @farmer_carry=4,20,40 |
g_grip_strong | 01 | 0 @farmer_carry=4,30,30 | 01 |
g_wrist_strong | 0 | 01 | 0 ~plank=On your hands, arms straight |
g_neck_strong | 0 @chin_tuck=1,8,10 ~chin_tuck=Hold each nod for 10 seconds | - do=Push your head against your hand like=chin_tuck,neck_tilt | 02 |
g_cuff_strong | 0 @band_turnout=5,1,1 ~band_turnout=Hold it turned out for 30 seconds each time | 0 | 0 ~band_turnout=With the elbow at shoulder height |
g_scap_strong | 01 | 01 | 0 |
g_nordic_full | 01 | 0 @nordic_curl=3,4,5 ~nordic_curl=Catch yourself with your hands | 0 |
g_calf_25 | 0 @calf_raise=3,15,20 | 0 | 0 ~single_leg_calf_raise=Off a step, with a bag on your back | own=single_leg_calf_raise,25
g_sidehip_strong | 01 | 0 | 0 |
g_adductor_strong | 0 | 0 ~copenhagen=With your knee on the bench ez=copenhagen | 0 | own=copenhagen,10
g_hipflexor_strong | 0 | 0 @standing_march=3,10,10 ~standing_march=With a light weight on your thigh, or against your hand | 0 @high_knees=4,15,15 |
g_shin_strong | 0 @toe_raise=3,20,25 | 0 @toe_raise=3,15,15 ~toe_raise=Slower, 3 seconds down | 0 @toe_raise=3,20,25 | own=toe_raise,25
g_ankle_strong | 0 @balance=3,30,45 | 0 | 0 |
g_foot_strong | 0 @short_foot=1,8,10 ~short_foot=Hold each one for 5 seconds | 0 @short_foot=3,1,1 ~short_foot=Standing, hold it for 20 seconds each time | 0 ~single_leg_calf_raise=With your toes on a rolled towel |
g_back_strong | 0 | 0 | 0 | own=back_extension,15
g_abs_strong | 0 | 0 @curl_up=3,8,12 | 0 | own=hollow_hold,30
g_side_strong | 0 @side_plank=3,20,20 | 0 @side_plank=3,30,30 | 0 @side_plank=3,30,45 | own=side_plank,60
g_pelvicfloor_strong | - like= per=3 | - wk=7 like= | - wk=7 like= |
g_breath_strong | - do=Breathe into the sides of your ribs like= | - do=With a breathing trainer like= |
g_arms_strong | all | all | all |
g_hiprot_strong | 0 | 0 | all |
g_chest_bigger | all | all | all |
g_upperchest | 0 | 0 |
g_back_wider | all | all | all |
g_back_thicker | all | all |
g_traps_bigger | all | all |
g_sidedelt_bigger | 0 | 0 | 0 |
g_reardelt_bigger | all | 0 | own=face_pull,20
g_biceps_bigger | 01 | 01 | 01 |
g_triceps_bigger | 0 | 01 | 01 |
g_forearms_bigger | 01 | all |
g_neck_bigger | - do=Push your head against your hand like=chin_tuck,neck_tilt | 0 |
g_glutes_bigger | all | 01 | 01 |
g_sidehip_fuller | 01 | 01 |
g_quads_bigger | 01 | 01 | 01 |
g_vmo_teardrop | 0 @thigh_squeeze=5,10,30 | 0 | 0 |
g_hams_bigger | 01 | 01 | 01 |
g_calves_bigger | 01 | 0 | 01 |
g_adductors_bigger | 1 | 0 | own=copenhagen,8
g_abs_visible | all | 012 | own=leg_lower,12
g_lowback_fuller | 1 | 0 | own=back_extension,15
g_serratus_show | 01 | 2 ~push_up=Push a little further at the top, so your ribs move back | own=push_up,15
g_muscle_gain3 | all | all | all | all |
g_muscle_keep60 | all | all | all |
g_symmetry | all | all |
g_neck_turn | 0 | 0 | 2 ~head_turns=At the end of the turn, push lightly against your hand for 5 seconds |
g_thor_extend | - do=Lie on your back like= wk=7 | 0 | all |
g_thor_turn | 0 @open_book=1,8,10 | 0 @thread_needle=1,8,10 | 0 |
g_toe_touch | 0 | 0 | 0 |
g_palms_floor | 0 | 0 ~romanian_deadlift=Standing on a box or step, light weight, slow | 01 |
g_hip_bend | 0 | 01 | 0 |
g_hip_straight | 0 | 01 | 0 |
g_hip_in | 0 ~hip_90_90=Move slowly from side to side | 0 ~hip_90_90=Push into the floor for 10 seconds, 5 times | 0 |
g_hip_out | - do=Sit cross-legged wk=7 like=butterfly_stretch | 01 | - do=Sit cross-legged wk=7 like=butterfly_stretch |
g_legs_apart | 01 | 0 | 0 |
g_heel_to_buttock | 0 | 0 | 01 |
g_kneel_heels | - do=Sit on your heels wk=7 like=childs_pose,couch_stretch | - do=Sit on your heels wk=7 like=childs_pose,couch_stretch | - do=Sit on your heels wk=7 like=childs_pose,couch_stretch |
g_ankle_bend | 0 | 0 ~calf_stretch=Half of them with a straight knee, half with a bent knee | 0 ~single_leg_calf_raise=Let your heel sink low at the bottom |
g_bigtoe_up | 0 ~sole_stretch=Lift the big toe with your hand | 0 ~calf_raise=With your toes on a rolled towel | 0 |
g_arms_overhead | 0 | 0 | 0 |
g_hand_up_back | 0 | 0 | 0 |
g_arm_turn_out | 0 | 0 | 0 |
g_chest_open | 0 | 0 | all |
g_wrist_bend | 0 | 0 ~wrist_flexor_stretch=On hands and knees, rock slowly over your hands | 01 |
g_fingers_open | - like= wk=7 | - do=Squeeze and spread your fingers like= wk=7 | all |
g_jaw_open | - like= | - do=Open your mouth like= | - do=Mouth open like= wk=7 |
g_elbow_straight | - do=Your elbow like= | - like= wk=7 | 0 |
g_back_loose | all | all | all |
g_whole_mobility | all wk=7 | all wk=7 | all |
g_balance_eyes_closed | 0 @balance=3,30,45 | 0 @balance=3,30,40 ~balance=Turn your head slowly, or stand on a cushion | 0 @balance=4,10,20 ~balance=Eyes shut, in a corner so you can catch yourself |
g_balance_moving | - do=Walk heel to toe like=balance | 0 ~single_leg_deadlift=Reach out in 3 directions | 0 ~skater_hop=Stop and stand still after each one |
g_singleleg_squat_control | 0 ~step_down=From a step of 10 cm | 0 ~step_down=From a step of 20 cm | 0 ~step_down=Down to a chair, slowly |
g_landing_soft | 1 @pogo_hops=3,6,6 ~pogo_hops=Small hops, and hold each landing | 1 @box_jump=3,6,6 ~box_jump=Step up, drop down from a low box, land quietly ez=box_jump | 01 @skater_hop=3,6,6 @box_jump=3,6,6 |
g_plank_minute | 0 @plank=4,20,20 | 0 @plank=4,20,30 | 0 @plank=2,45,45 | own=plank,60
g_antitwist | 01 | 0 | 0 | own=pallof_press,10
g_brace_breathe | 0 ~dead_bug=Breathe out slowly with each one | 0 ~goblet_squat=Breathe out as you stand up | 0 @deadlift=3,5,5 ~deadlift=A short brace before each one |
g_shoulder_steady | 0 | all | all |
g_shoulder_overhead_control | 01 | - do=Hold a light weight straight up and walk like=overhead_press | 1 |
g_neck_control | 0 @chin_tuck=1,8,10 ~chin_tuck=Hold each one for 10 seconds | 0 @chin_tuck=3,1,1 ~chin_tuck=Lying down, lift your head a little and hold for 15 seconds | 0 |
g_hypermobile_control | all | all | all |
g_vertical_jump | 01 @jump_squat=3,5,5 @goblet_squat=3,8,8 | 01 @barbell_squat=4,5,5 @jump_squat=4,5,5 | 01 |
g_broad_jump | 0 | 01 @deadlift=4,5,5 | 0 |
g_box_jump_knee | 1 | 0 | 0 |
g_sprint_30m | - do=Sprint like=run,jump_squat wk=2 @run=1,10,10 ~run=Easy, as a warm-up for the sprints | - do=Sprint like=run,jump_squat wk=2 @run=1,10,10 ~run=Easy, as a warm-up for the sprints | - do=Sprint like=run,jump_squat wk=2 @run=1,10,10 ~run=Easy, as a warm-up for the sprints | up=g_sprint_100m
g_sprint_100m | - do=Sprint like=run,jump_squat @run=1,10,10 ~run=Easy, as a warm-up for the sprints | - do=Sprint like=run,jump_squat wk=2 @run=1,10,10 ~run=Easy, as a warm-up for the sprints | - do=Sprint like=run,jump_squat wk=2 @run=1,10,10 ~run=Easy, as a warm-up for the sprints | - do=Sprint like=run,jump_squat wk=2 @run=1,10,10 ~run=Easy, as a warm-up for the sprints |
g_agility | - do=Run and stop like=run,skater_hop wk=2 | - do=Run and turn like=run,skater_hop wk=2 @run=1,10,10 ~run=Easy, as a warm-up for the turns | - do=Run and turn like=run,skater_hop wk=2 @run=1,10,10 ~run=Easy, as a warm-up for the turns |
g_reactive_hops | 0 | 0 @rope_skip=5,30,45 | 0 |
g_throw_harder | - do=Throw like=band_turnout,overhead_press wk=2 | - do=Throw like=push_up,overhead_press wk=2 | - do=Throw like=push_up,overhead_press wk=2 |
g_kettlebell_power | 01 | 0 @kettlebell_swing=5,10,10 | 0 @kettlebell_swing=5,15,20 | own=kettlebell_swing,20
g_clean_learn | - do=Pull the bar fast from the floor like=deadlift,jump_squat wk=2 | - do=Clean like=deadlift,jump_squat wk=2 | - do=Clean like=deadlift,jump_squat wk=2 | gap=The clean itself is not in this plan. Learn it with a coach at first.
g_power_after60 | 0 | 0 ~sit_to_stand=Up fast, down slow | 0 ~goblet_squat=Up fast, down slow |
g_walk_30 | 0 @walk=1,5,10 per=3 | 0 @walk=1,20,20 | 0 @walk=1,30,30 | own=walk,30 up=g_steps_7000
g_steps_7000 | - do=Count your steps like= wk=7 @walk=1,10,15 | 0 @walk=1,10,15 wk=7 | 0 @walk=1,15,30 wk=7 do=Your walk |
g_run_first_mile | 1 iv=0 | 0 iv=3 | 0 @run=1,11,15 | own=run,11 up=g_run_5k_first
g_run_5k_first | 1 iv=2 | 0 iv=6 | 0 @run=1,20,35 | own=run,35 up=g_run_10k_first
g_run_5k_30 | 0 @run=1,25,35 | - do=Run like=run wk=1 @run=1,25,35 | - do=Run like=run wk=1 @run=1,25,35 | up=g_run_10k_first gap=RACE
g_run_5k_22 | 0 @run=1,40,50 | - do=Run like=run wk=1 @run=1,40,50 | - do=Run like=run wk=1 @run=1,35,45 | 0 @run=1,20,25 taper | gap=RACE
g_run_mile_fast | 0 @run=1,20,30 | - do=Run like=run wk=1 @run=1,20,30 | - do=Run like=run wk=1 @run=1,20,30 | gap=RACE
g_run_10k_first | 0 long=6,7 @run=1,30,40 | 0 long=7,9 @run=1,30,45 | 0 taper @run=1,25,30 | up=g_half_first gap=LONG
g_run_10k_50 | 0 long=8,10 @run=1,35,45 | - do=Run like=run wk=2 long=8,10 @run=1,35,45 | - do=Run like=run wk=1 long=8,10 @run=1,35,45 | 0 taper @run=1,20,25 | up=g_half_first gap=RACE
g_half_first | 0 long=8,12 @run=1,35,45 | 0 long=12,18 @run=1,35,45 | 0 taper @run=1,25,30 | up=g_marathon_first gap=LONG
g_half_2h | 0 long=12,15 @run=1,45,50 | - do=Run like=run wk=1 long=14,18 @run=1,45,50 | 0 long=16,19 @run=1,45,50 | 0 taper @run=1,25,30 | up=g_marathon_first gap=RACE
g_marathon_first | 0 long=12,18 @run=1,45,60 | 0 long=18,30 @run=1,45,60 | 0 taper @run=1,25,35 | up=g_marathon_4h gap=LONG
g_marathon_4h | 0 long=16,22 @run=1,50,60 | 0 long=22,30 @run=1,50,60 | 0 long=26,30 @run=1,50,60 | 0 taper @run=1,30,35 | up=g_ultra_50k gap=RACE
g_ultra_50k | 0 long=18,25 @run=1,50,60 | 0 long=25,40 @run=1,50,60 | - like=run long=25,35 @run=1,50,60 | 0 taper @run=1,30,35 | gap=LONG
g_run_injury_free | 0 wk=3 @run=1,20,45 | 123 @run=1,20,45 | 1 @run=1,20,45 |
g_vo2_top | 01 @walk=1,30,45 @run=1,20,40 | - do=Run, ride or climb like=run,high_knees @run=1,20,30 wk=2 |
g_repeat_efforts | - do=Run fast like=run,skater_hop wk=2 @run=1,10,10 ~run=Easy, as a warm-up for the fast part | - do=Run fast like=run,skater_hop wk=2 @run=1,10,10 ~run=Easy, as a warm-up for the fast part | - do=Run fast like=run,skater_hop wk=2 @run=1,10,10 ~run=Easy, as a warm-up for the fast part |
g_wallsit_2min | 0 @wall_sit=4,20,30 ~wall_sit=At a half bend | 0 @wall_sit=4,30,45 | 0 @wall_sit=4,60,120 | own=wall_sit,120
g_back_endurance | 0 @bird_dog=3,6,8 ~bird_dog=Hold each one for 8 seconds | 0 @back_extension=5,1,1 ~back_extension=Hold at the top, up to 20 seconds each time | 0 @back_extension=3,1,1 ~back_extension=Hold at the top, up to 60 seconds each time |
g_arms_endurance | 01 | 0 @lateral_raise=4,1,1 ~lateral_raise=Hold your arms out, up to 40 seconds each time | all |
g_start_zero | all wk=3 @walk=1,10,10 | all wk=3 @walk=1,20,20 | all wk=3 @walk=1,30,30 |
g_cardio_150 | 0 @walk=1,15,15 | 0 @walk=1,25,25 | 0 @walk=1,30,30 |
g_bp_lower | 0 wk=5 @walk=1,20,30 | 0 @wall_sit=4,45,120 @walk=1,20,30 ~wall_sit=Never hold your breath | all @walk=1,30,30 |
g_rest_pulse | 0 @walk=1,30,40 | 0 @walk=1,45,60 wk=3 | - do=Walk uphill, ride or run like=run,step_up @run=1,20,30 | up=g_vo2_top
g_pulse_recover | 0 @walk=1,30,30 | - do=Walk or step uphill like=step_up,high_knees @walk=1,20,30 | - do=Uphill, on stairs or running like=run,step_up @run=1,20,30 |
g_stairs_four | - do=Stairs like=step_up | - do=Stairs like=step_up | - do=Stairs like=step_up,high_knees |
g_ldl_better | 0 @walk=1,30,30 | 0 @walk=1,40,50 @run=1,20,30 | all @walk=1,30,40 |
g_sugar_steady | 0 @walk=1,10,15 | all wk=2 | all @walk=1,30,30 |
g_diabetes_avoid | 0 @walk=1,15,15 per=1 | 0 @walk=1,20,30 | all @walk=1,30,30 |
g_liver_fat | 0 @walk=1,30,30 | 0 @walk=1,30,40 @run=1,20,30 | all @walk=1,30,40 |
g_arteries | 0 @walk=1,30,30 | 0 @walk=1,40,40 @run=1,20,30 | - do=Walk uphill, ride or run like=run,step_up @run=1,20,30 @walk=1,30,40 |
g_bike_hour | - do=Ride like=step_up wk=3 | - do=Ride like=step_up wk=3 | - do=Ride like=step_up wk=3 | up=g_cycle_100
g_waist_half | 0 @walk=1,30,30 | all | all wk=5 @walk=1,30,30 @run=1,20,30 |
g_weight_5 | 0 @walk=1,15,30 wk=7 | all | 0 @walk=1,30,45 wk=5 | up=g_weight_keep
g_weight_10 | 0 @walk=1,10,20 | all | 0 @walk=1,20,40 wk=5 | up=g_weight_keep
g_weight_keep | - like= wk=7 @walk=1,20,30 | 0 @walk=1,30,50 wk=5 | - like= wk=1 @walk=1,30,45 |
g_fat_keep_muscle | all | - like= wk=7 | all |
g_belly_deep | 0 @walk=1,30,30 | - do=On stairs, uphill or running like=step_up,high_knees @run=1,20,30 | all @run=1,20,30 |
g_recomp | all | all | all |
g_meno_body | all | all ~overhead_press=Heavier now: the last repeat is hard but clean ~squat=Hold a full backpack or a weight, so the last repeat is hard | 0 @pogo_hops=2,10,25 |
g_meds_muscle | all | all | all @walk=1,20,30 |
g_weight_gain | - like= wk=7 | all | all |
g_stop_creep | 0 @walk=1,20,30 wk=7 | all wk=2 | - like= wk=1 @walk=1,20,30 |
g_football_ready | all @run=1,25,35 | - do=On the pitch like=run,skater_hop | - do=On the pitch like=run,skater_hop wk=2 @run=1,25,35 |
g_basketball_ready | all | all wk=2 | - do=On the court like=run,skater_hop wk=2 |
g_volleyball_ready | all | 01 | - do=On the court like=jump_squat,overhead_press wk=3 |
g_tennis_ready | all | - do=On the court like=run,skater_hop wk=2 | - do=On the court like=overhead_press,skater_hop wk=2 |
g_tennis_serve | all | all | - do=On the court like=overhead_press,jump_squat |
g_padel_ready | all | - do=On the court like=skater_hop | - do=On the court like=run,skater_hop wk=2 |
g_golf_18 | all | all | - do=On the course like=walk,open_book wk=1 @walk=1,30,45 |
g_golf_distance | all | all | - do=On the range like=open_book,deadlift |
g_ski_ready | all @walk=1,30,30 | 0 @wall_sit=4,30,60 | all |
g_climb_grade | - do=On the wall like=dead_hang,pull_up wk=2 | - do=On a hang board like=dead_hang,pull_up | - do=On the wall like=dead_hang,pull_up wk=2 |
g_climb_first | all wk=2 | - do=On the wall like=dead_hang,step_up wk=2 | - do=On the wall like=dead_hang,step_up wk=2 | up=g_climb_grade
g_swim_1km | - do=Swim like=band_pulldown,prone_y | - do=Swim like=band_pulldown,prone_y wk=2 | - do=Swim like=band_pulldown,prone_y wk=2 | up=g_swim_faster
g_swim_faster | all | - do=Swim like=band_pulldown,prone_y | - do=Swim like=band_pulldown,prone_y wk=2 |
g_cycle_100 | - do=Ride like=step_up wk=3 | - do=Ride like=step_up wk=1 | - do=Ride like=step_up wk=2 taper | up=g_cycle_hills
g_cycle_hills | all | - do=Ride like=step_up,squat | - do=Ride like=step_up,squat |
g_tri_sprint | - do=Swim, ride and run like=run,band_pulldown wk=4 @run=1,20,30 | - do=On the bike and on foot like=run,step_up @run=1,20,30 | - do=Before the race like=run,band_pulldown wk=1 @run=1,20,30 | gap=The runs and the strength are in this plan, the swims and rides are not. For a race date, follow a plan of a triathlon club.
g_row_2k | - do=Row like=band_row,deadlift wk=3 | - do=Row like=band_row,deadlift | - do=Row like=band_row,deadlift wk=2 |
g_martial_rounds | all wk=3 | - do=On the bag, the rope or the bike like=burpee,jump_squat | - do=On the bag or pads like=push_up,jump_squat wk=2 |
g_grappling_strong | all | all | all |
g_dance_strong | all | all | 0 @pogo_hops=3,15,20 |
g_hike_day | - do=On your feet like=walk,step_up wk=3 @walk=1,30,45 | - do=On your walks like=step_down,suitcase_carry wk=2 | - do=Hike like=step_down,walk wk=1 @walk=1,30,45 | up=g_trek_week
g_trek_week | 0 @walk=1,40,75 wk=4 | - do=On foot like=step_down,walk wk=4 | - do=Hike like=step_down,walk wk=1 @walk=1,30,60 |
g_rugby_ready | all | - do=On the pitch like=run,jump_squat | - do=Contact like=run,push_up,skater_hop wk=2 |
g_surf_ready | all wk=2 | - like=burpee,push_up | - like=band_pulldown,prone_y |
g_floor_up | - do=Get down to the floor and up again like=split_squat,rock_back | - do=Get up from the floor like=split_squat,rock_back | - do=Down to the floor and up like=split_squat,rock_back |
g_chair_low | 0 ~sit_to_stand=Put cushions on the seat, take one away when it gets easy | 0 ~sit_to_stand=Take 3 seconds for the way down | 0 @goblet_squat=3,6,8 |
g_no_falls | all | - like=balance,step_up wk=3 | - like=walk,balance wk=3 @walk=1,20,30 |
g_walk_fast_old | all | 012 ~step_up=Up fast, down slow ~calf_raise=Up fast, down slow ~sit_to_stand=Up fast, down slow | 0 @walk=1,20,30 ~walk=In each walk, 6 to 10 times 30 seconds as brisk as you can |
g_independent_80 | - like=balance,sit_to_stand wk=1 @walk=1,10,20 | all | all |
g_bones_strong | all | 0123 @deadlift=5,5,5 ~overhead_press=Heavier now: the last repeat is hard but clean ~squat=Hold a full backpack or a weight, so the last repeat is hard | 0 @pogo_hops=2,10,25 |
g_groceries | 0 @farmer_carry=3,20,20 | 0 @farmer_carry=4,30,30 | - do=With your bags, up the stairs like=farmer_carry,step_up |
g_lift_child | 0 | all | 0 @deadlift=3,5,5 |
g_play_floor | - do=On the floor like=butterfly_stretch,rock_back | - do=Get down to the floor and up again like=split_squat,rock_back | - do=With the kids like=run,rock_back |
g_garden_day | all | all | - do=In the garden like=hip_hinge,squat wk=2 |
g_shelf_overhead | 01 | all | 0 |
g_jars_open | - do=Your hands like= | 01 | 0 @farmer_carry=3,20,40 |
g_pregnancy_fit | all @walk=1,20,30 | all | all @walk=1,15,25 |
g_desk_day | - do=Get up like=walk wk=7 @walk=1,10,15 | all | all |
g_nurse_shift | all | all | all |
g_builder_fit | all @walk=1,10,20 | all | 01 @walk=1,20,30 @run=1,20,25 wk=2 |
g_driver_back | - do=Get out, walk and stretch like=walk wk=5 @walk=1,5,10 | all | all @walk=1,15,25 |
g_stand_shift | 01 | all | all |
g_snow_shovel | all | all | - do=When you shovel like=deadlift,hip_hinge wk=1 @walk=1,10,20 |
g_home_from_zero_70 | all | all | all |
g_suitcase_travel | all | - do=On the way like=calf_raise wk=7 | all wk=3 |
g_back_ankle | all | all | all iv=9 |
g_back_acl | all | all | all iv=9 | all |
g_back_backpain | all | all @walk=1,20,30 | all |
g_back_achilles | 01 | 01 | all iv=9 @run=1,20,30 | own=run,30
g_back_kneecap_tendon | 0 @wall_sit=5,30,45 | 0123 | 012 |
g_back_hamstring | all | all | - do=Run like=run,high_knees wk=3 @run=1,10,10 ~run=Easy, as a warm-up |
g_back_stressbone | 0 @walk=1,20,30 | 0 iv=2 | 0 @run=1,20,30 | own=run,30
g_back_birth | all | all | all |
g_back_birth_run | 01 @walk=1,20,30 | 0 iv=0 | 0 iv=9 @run=1,20,20 | own=run,20
g_back_belly_op | all | all | all |
g_back_hip_new | all | all | all |
g_back_knee_new | all | all | all |
g_back_cuff_op | all | all | all |
g_back_heart | all | all @walk=1,20,30 | all @walk=1,30,30 |
g_back_long_illness | all | all | all |
g_back_cancer | 0 @walk=1,10,10 | all @walk=1,20,30 | all |
g_back_wrist | all | all | all |
g_sleep_better | - like= wk=7 @walk=1,10,20 | all wk=3 @walk=1,30,30 | - do=Before bed like= wk=7 |
g_stress_less | - do=Breathe like= wk=7 @walk=1,10,20 | 0 @walk=1,20,30 | all @walk=1,20,30 iv=9 |
g_morning_loose | all | all | all |
g_energy_more | 0 @walk=1,10,10 per=2 | all @walk=1,20,30 wk=3 | all wk=1 iv=9 |
g_mood_lift | 0 @walk=1,10,10 | all @walk=1,20,30 | all wk=3 iv=9 |
g_neck_shoulders_loose | - do=Shoulders, neck and jaw like= | all | all @walk=1,15,30 |
g_menopause_feel | 0 @walk=1,20,30 wk=7 | all | all iv=9 |
g_sit_less_stiff | - do=Get up like=walk wk=7 @walk=1,10,15 | all | all |
g_handstand_wall | - like=plank,down_dog | - do=Upside down against a box like=pike_push_up | - do=Belly to the wall like=pike_push_up | up=g_handstand_free gap=HAND
g_handstand_free | - do=Handstand like=pike_push_up | - do=Handstand like=pike_push_up wk=4 | - do=Handstand like=pike_push_up | gap=HAND
g_split_front | 01 @hamstring_stretch=4,30,60 @hip_flexor_stretch=4,30,60 | all | - do=Front split like=couch_stretch,hamstring_stretch wk=3 | up=g_split_side
g_split_side | 01 | all | - do=Side split like=frog_stretch,cossack_squat wk=3 |
g_pistol_squat | - do=One leg, down like=step_down | - do=One leg, down to a seat like=step_down,deep_squat_hold wk=3 | - do=One leg, all the way like=step_down,deep_squat_hold wk=3 |
g_deep_squat | 0 @deep_squat_hold=5,20,30 ~deep_squat_hold=Heels on a book, hands on a door frame ez=deep_squat_hold | 0 @deep_squat_hold=3,30,60 ~deep_squat_hold=On a thinner book | 0 @deep_squat_hold=3,45,60 wk=7 | own=deep_squat_hold,180
g_lsit | - do=Between two bars or sturdy chairs like=chair_dip | - do=One leg straight like=chair_dip | - do=Both legs straight like=chair_dip,leg_lower | gap=HAND
g_muscle_up | 0 @pull_up=5,3,5 ~pull_up=Pull until your chest meets the bar | 0 @pull_up=5,3,3 ~pull_up=Slow on the way down, or with a band | - do=On the bar like=pull_up,chair_dip |
g_rope_double | 0 @rope_skip=10,20,30 | 0 @rope_skip=3,60,120 | 0 @rope_skip=3,120,180 ~rope_skip=Between them, try 1 to 5 double turns | own=rope_skip,300
g_backbend_bridge | all wk=7 | all | - do=Bridge like=cobra,overhead_press,hip_thrust wk=3 | gap=HAND
`.trim().split('\n');
const GAP={RACE:'This plan covers the strength and your easy runs. The fast runs are the main thing above, and you do them yourself. For a race date, follow a plan of a running club or coach and use this one for the strength.',LONG:'This plan covers the strength, your easy runs and one longer run a week. For a race date, and for eating and drinking on the way, follow a plan of a running club or coach next to it.',HAND:'The exercises below make you strong for it. The skill itself you practise on your own, best with a coach at first.'};
const files=fs.readdirSync(DIR).filter(f=>/^goals_\d+\.json$/.test(f)),J={};for(const f of files)J[f]=JSON.parse(fs.readFileSync(DIR+f));const all=files.flatMap(f=>J[f]),by=Object.fromEntries(all.map(g=>[g.id,g]));
global.window={};eval(fs.readFileSync((process.env.SITE||__dirname+'/../../site')+'/goaldata.js','utf8'));const TG=window.GOALDATA.tags,bad=[],seen=new Set();
const kind=id=>TG[id]?.dose?.min?'min':TG[id]?.dose?.hold?'hold':'reps';
// The amounts of a part, read from its words for the exercises that are its aim.
function amounts(aim,mains){const a=aim.toLowerCase(),o={},n=x=>+String(x).replace(',','.');
  const sets=a.match(/(\d+)(?: to (\d+))? (?:heavy )?sets of (\d+)(?: to (\d+))?(?! (?:holds|minutes|seconds|small|jumps))(?: \w+)?/),hold=a.match(/(\d+)(?: to (\d+))? (?:holds|hangs|times|sets)(?: of)? (\d+)(?: to (\d+))? (seconds|minutes?)/),slow=a.match(/^(\d+) (?:slow|stick)/);
  for(const id of mains){const k=kind(id);if(k==='hold'&&hold){const f=hold[5][0]==='m'?60:1;o[id]=[+(hold[2]||hold[1]),n(hold[3])*f,n(hold[4]||hold[3])*f]}else if(k==='reps'&&sets&&!/seconds/.test(sets[0]+a.slice(a.indexOf(sets[0])+sets[0].length,a.indexOf(sets[0])+sets[0].length+9)))o[id]=[+(sets[2]||sets[1]),n(sets[3]),n(sets[4]||sets[3])];else if(k==='reps'&&slow)o[id]=[1,n(slow[1]),n(slow[1])]}return o}
// How often: times a day, or days a week.
function often(aim){const a=aim.toLowerCase(),W={once:1,twice:2},num=x=>W[x]||+x;let m;
  if(m=a.match(/(\d+)(?: to \d+)? times a day/))return{per:+m[1]};if(/\bonce or twice a day/.test(a))return{wk:7};if(/\btwice a day/.test(a))return{per:2};if(/\bseveral times a day/.test(a))return{per:3};if(/\b(?:each|every) (?:half )?hour\b|\bdaily\b|\ba day\b|\bevery day\b|\beach morning\b|\bonce a day\b|\ball week\b/.test(a)&&!/strength days?/.test(a))return{wk:7};
  if(/every (?:second|other) day/.test(a))return{wk:3.5};if(/every third day/.test(a))return{wk:2};if(m=a.match(/(\d+)(?: to (\d+))? (?:days|runs|rides|walks|climbs|easy sessions|easy rows)\b(?! rest| of)/))return{wk:Math.min(7,+(m[2]||m[1]))};if(m=a.match(/\b(once|twice|\d times)(?: or twice)? a week/))return{wk:num(m[1].split(' ')[0])};if(/\bweekly\b/.test(a))return{wk:1};return{}}
for(const line of T){const [id,...rest]=line.split(' | ').map(x=>x.trim().replace(/\s*\|$/,'')),g=by[id];if(!g){bad.push('no goal '+id);continue}seen.add(id);const n=g.path.length,parts=rest.slice(0,n),opt=rest.slice(n).join(' ');if(parts.length!==n){bad.push(`${id}: ${parts.length} of ${n} parts`);continue}
  for(const k of ['own','up','gap'])delete g[k];let m;if(m=opt.match(/own=(\w+),(\d+)/))g.own=[m[1],+m[2]];if(m=opt.match(/up=(\w+)/)){g.up=m[1];if(!by[m[1]])bad.push(`${id}: up ${m[1]}`)}if(m=opt.match(/gap=(.+)$/))g.gap=GAP[m[1].trim()]||m[1].trim();if(g.own&&!TG[g.own[0]])bad.push(id+' own');
  parts.forEach((t,i)=>{const p=g.path[i];for(const k of ['main','do','like','amt','way','ez','per','wk','iv','long','taper'])delete p[k];const tok=t.split(/\s+(?=[@~]|(?:do|like|per|wk|iv|long|ez)=|taper\b)/),x=tok.shift(),mains=x==='all'?p.ex.filter(e=>TG[e]?.caps&&TG[e].kind!=='press'):x==='-'?[]:[...x].map(d=>p.ex[+d]);if(mains.some(e=>!e||!TG[e]))bad.push(`${id} ${i}: main ${x}`);p.main=x==='all'?'all':mains;
    const amt=x==='all'?{}:amounts(p.aim,mains),way={},o=often(p.aim);for(const y of tok){let q;if(q=y.match(/^@(\w+)=(\d+),(\d+),(\d+)/))amt[q[1]]=[+q[2],+q[3],+q[4]];else if(q=y.match(/^~(\w+)=(.+)$/))way[q[1]]=q[2].trim();else if(q=y.match(/^(\w+)=(.*)$/)){const v=q[2].trim();if(q[1]==='like')p.like=v?v.split(','):[];else if(q[1]==='do')p.do=v;else if(q[1]==='ez')p.ez=v.split(',');else if(q[1]==='long')p.long=v.split(',').map(Number);else if(q[1]==='per'){o.per=+v;delete o.wk;if(+v===1){delete o.per;o.wk=7}}else if(q[1]==='wk'){o.wk=+v;delete o.per}else if(q[1]==='iv')p.iv=+v}else if(y==='taper')p.taper=1;else bad.push(`${id} ${i}: ${y}`)}
    for(const e of [...Object.keys(amt),...Object.keys(way),...(p.like||[]),...(p.ez||[])])if(!TG[e])bad.push(`${id} ${i}: ${e}`);for(const e of [...Object.keys(amt),...Object.keys(way)])if(!p.ex.includes(e)&&!p.main.includes?.(e))bad.push(`${id} ${i}: ${e} is not in the part`);if(!p.main.length&&!p.like)bad.push(`${id} ${i}: like`);
    if(Object.keys(amt).length)p.amt=amt;if(Object.keys(way).length)p.way=way;if(o.per)p.per=o.per;else if(o.wk)p.wk=o.wk})}
for(const g of all)if(!seen.has(g.id))bad.push('missing '+g.id);
if(process.argv[2]==='show'){for(const g of all.slice(+process.argv[3]||0,+process.argv[4]||999)){console.log(`${g.id}${g.own?' OWN '+g.own:''}${g.up?' UP '+g.up:''}`);g.path.forEach((p,i)=>console.log(`  ${i} ${p.main==='all'?'ALL':p.main.join('+')||'OUT '+(p.do||'')} | ${p.aim} | ${JSON.stringify(p.amt||{}).replace(/"/g,'')} ${p.per?'per'+p.per:''}${p.wk?'wk'+p.wk:''} ${p.iv!=null?'iv'+p.iv:''} ${p.long?'long'+p.long:''} ${p.taper?'taper':''}`))}}
console.log(bad.length?bad.join('\n'):'no problem in '+all.length+' goals');
if(process.argv[2]==='write'&&!bad.length)for(const f of files)fs.writeFileSync(DIR+f,JSON.stringify(J[f],null,'\u0000').replace(/\u0000/g,'')+(process.env.NL||''));
