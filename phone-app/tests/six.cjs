// Six issues at once, most with a routine, for pictures and tests of the crowded case.
const {rec,knee,shin,rt,ses,day}=require('./h.cjs'),{three,back,hip,shoulder,chats,wave,days}=require('./three.cjs');
const D=(id)=>({glute_bridge:{id:'glute_bridge',sets:3,reps:10},split_squat:{id:'split_squat',sets:3,reps:10,side:'each'},calf_raise:{id:'calf_raise',sets:3,reps:10}}[id]);
const items=l=>l.map(D);
const six=(o={})=>{const t=three();const c=[...t.complaints,knee({id:'kl',title:'Left knee, aches',side:'left',zones:['knees|left'],scores:[{at:day(10),pain:4}],at:day(20)}),knee({id:'kr',title:'Right knee, aches',side:'right',zones:['knees|right'],scores:[{at:day(10),pain:6}],at:day(18)}),shin({id:'ft',title:'Left foot, burning',side:'left',zones:['feet|left'],feel:['burning'],foottop:1,judged:null,offered:null,a:{},limit:null,scores:[{at:day(2),pain:3}],at:day(2)})];
 return {...t,complaints:c,safety:{...t.safety,knee:{at:day(),for:['kl','kr'],none:true}},routines:{...t.routines,kl:rt({id:'r3',cid:'kl',title:'Left knee routine',items:items(['split_squat','glute_bridge']),days:'Every other day',lvl:2,touch:'medium',at:day(10)}),kr:rt({id:'r4',cid:'kr',title:'Right knee routine',items:items(['split_squat','glute_bridge','calf_raise']),days:'Every other day',lvl:2,touch:'medium',at:day(8)})},...o}};
const sixChats=()=>({...chats(),kl:[],kr:[],ft:[]});
const one=(o={})=>{const t=three();return {...t,complaints:[t.complaints[0]],routines:{sh:t.routines.sh},sessions:t.sessions.filter(s=>s.cid==='sh'),days:days(i=>({sh:wave(i)})),...o}};
module.exports={six,sixChats,one};
