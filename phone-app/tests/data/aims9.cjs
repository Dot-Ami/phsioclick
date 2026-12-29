// Words of the path that read wrong on the page, and exercises that were named by mistake ("chair_extension" is the upper back over a chair; the author meant straightening the knee on a chair). node data/aims9.cjs: writes into S/next/goals, then run ways.cjs write. It can run twice.
const fs=require('fs'),DIR=__dirname+'/../../knowledge/goals/',files=fs.readdirSync(DIR).filter(f=>/^goals_\d+\.json$/.test(f)),J={},by={};for(const f of files){J[f]=JSON.parse(fs.readFileSync(DIR+f,'utf8'));for(const g of J[f])by[g.id]=g}
const AIM=[
 ['g_press_overhead_half',0,'Arms to the wall lying, ribs down','3 sets of 10, ribs down'],
 ['g_neck_strong',2,'3 sets of 10 shrugs and head lifts, slow','3 sets of 10, slow'],
 ['g_side_strong',2,'3 sets of 10','3 holds of 30 to 45 seconds, plus a carry with one heavy bag'],
 ['g_stop_creep',0,'Find your normal day, add 2,000 steps','Walk a bit more: find your normal day, then add 2,000 steps'],
 ['g_steps_7000',2,'Another 1,000 every 2 weeks','Another 1,000 steps every 2 weeks'],
 ['g_marathon_4h',3,'2 weeks','2 weeks with about half the distance, then the race'],
 ['g_ultra_50k',3,'2 weeks','2 weeks with about half the distance, then the race'],
 ['g_ultra_50k',2,'Race food, shoes and pack','Try your race food, shoes and pack on a long run'],
 ['g_back_hamstring',2,'From 60% to 100% over 5 to 8 runs, 2 to 3 days a week','Run faster step by step: from 60% to 100% of your speed over 5 to 8 runs, 2 to 3 days a week'],
 ['g_lift_child',0,'Hinge and half kneel with a cushion, 3 sets of 8','Hip hinge and half kneel with a cushion, 3 sets of 8'],
 ['g_handstand_wall',0,'Daily 5 minutes, then plank with hands 3 times 40 seconds','5 minutes a day for wrists and shoulders, then a plank on your hands, 3 times 40 seconds'],
 ['g_singleleg_squat_control',2,'3 sets of 8','3 sets of 8, down to a chair on one leg'],
 ['g_box_jump_knee',0,'4 sets of 5','4 sets of 5 onto a low step'],
 ['g_box_jump_knee',1,'4 sets of 5','4 sets of 5 at half the height'],
 ['g_box_jump_knee',2,'5 sets of 3','5 sets of 3 at knee height'],
 ['g_vmo_teardrop',0,'5 sets of 10 straight-knee holds','5 holds of 10 to 30 seconds with a straight knee'],
 ['g_independent_80',0,'Do the four checks, train your two lowest','Do the four checks, then train your two lowest'],
 ['g_weight_10',0,'Talk through food, medicine and support. Walk 10 to 20 minutes daily','Talk with your doctor about food, medicine and support. Walk 10 to 20 minutes daily'],
];
const EX=[['g_vmo_teardrop',0,'chair_extension','thigh_squeeze'],['g_chair_low',0,'chair_extension','thigh_squeeze'],['g_back_acl',0,'chair_extension',null],['g_back_knee_new',1,'chair_extension|band_knee_extension','thigh_squeeze']];
const bad=[];for(const [id,i,a,b] of AIM){const p=by[id]?.path[i];if(!p||p.aim!==a&&p.aim!==b)bad.push(id+' '+i+': '+p?.aim);else p.aim=b}
for(const [id,i,a,b] of EX){const p=by[id].path[i],k=p.ex.findIndex(e=>a.split('|').includes(e));if(k<0){if(b&&!p.ex.includes(b))bad.push(id+' '+a);continue}p.ex.splice(k,1,...(b&&!p.ex.includes(b)?[b]:[]))}
if(bad.length){console.log(bad.join('\n'));process.exit(1)}for(const f of files)fs.writeFileSync(DIR+f,JSON.stringify(J[f],null,'\u0000').replace(/\u0000/g,'')+(process.env.NL||''));console.log('written');
