// care pages: a page that says "911" further down also says so at the sign, the fastest sign is one the app asks about, and sister pages carry the same fast signs. node w9_care.cjs
const fs=require('fs'),D=process.env.CARE||__dirname+'/../knowledge/cond_care/',C={};for(const f of fs.readdirSync(D).filter(f=>f.endsWith('.json')))Object.assign(C,JSON.parse(fs.readFileSync(D+f,'utf8')));
for(const x of require('./w9_list.cjs').arr)if(C[x.id])C[x.id].urgent??=x.urgent; // some pages keep their speed in the big list
const NOWW=/\b911\b|emergency( room| department)?( or urgent care)? (now|today)|go to emergency:? now|\b988\b/i,SUF=/: (call 911|go to emergency now|be seen today|call or text 988 now)$/,fast=x=>/: call 911$/.test(x)?2:/: go to emergency now$/.test(x)?1:0,bad=[];
for(const id in C){const c=C[id],w=c.watch||[];if(!w.length||c.urgent===3)continue;
  if((c.first||[]).some(x=>NOWW.test(c.today?x.replace(/emergency room or urgent care today/i,''):x))&&!w.some(x=>SUF.test(x)))bad.push(id+': its help lines say emergency, no sign does');
  const m=Math.max(...w.map(fast));if(m&&!w.slice(0,4).some(x=>fast(x)===m))bad.push(id+': its fastest sign comes too late to be asked')}
// the same illness, the same fast signs
const has=(l,re,n)=>{for(const id of l){const c=C[id];if(!c){bad.push(id+': no record');continue}if(!c.watch.some(x=>re.test(x)&&(c.urgent===3||fast(x))))bad.push(`${id}: no fast sign for ${n}`)}};
const HOT=['kn_gout','kn_cppd','an_gout','ft_gout','el_gout','wr_cppd','wr_calcific','sh_crystal','gb_gout_many','gb_cppd_many','lb_gout'],JOINT=HOT.filter(x=>!/^(lb|wr_calc|ft_)/.test(x));
has(HOT,/fever|chills|shivering/,'fever');has(JOINT,/wound|operation|injection/,'a wound or a needle');has(['kn_gout','kn_cppd','an_gout','sh_crystal','el_gout','wr_cppd'],/cannot (move|bend)|hurts too much to move/,'a joint that cannot move');
has(['sn_dvt','th_dvt','kn_baker_burst','sn_baker_burst','sn_svt'],/short breath/,'a clot in the lung');has(['up_tumour','lb_tumour','nk_cancer','gb_bone_mets','lb_myeloma','lb_compress','up_compress','lb_spondylolysis','nv_l5_drop','lb_gout'],/weak|numb/,'weak legs');
has(['hp_neck_stress','hp_pubic_stress','hp_crack_hidden','th_fem_stress','th_atypical','sn_tib_stress_ant','lb_sacral_stress','hp_avn_early','hp_avn_late','hp_bone_spread'],/cannot (carry|stand)/,'a leg that gives out');
has(['nv_pin','nv_ain','nv_deep_ulnar','nv_radial_arm','wr_epl_tear'],/suddenly/,'a stroke');has(['wr_radius_break','wr_scaphoid','wr_triquetrum','wr_buckle','wr_thumb_break','wr_finger_break','el_radial_head','el_olecranon_break','sh_cuff_full_injury','sh_fx_tuberosity'],/numb/,'a numb or cold hand');
// the same words, the same speed: at least "today" on every page
for(const id in C)if(C[id].urgent!==3&&!C[id].today)for(const x of C[id].watch||[])if(/cannot take 4 steps|^a (?:red, painful|sore, red) eye|same pain now with walking|no strength to push off with|electric shocks down|short breath when you lie/.test(x)&&!/: (call 911|go to emergency now|be seen today)$/.test(x)&&id!=='an_ach_old_rupture')bad.push(id+': slower than its sisters: '+x);
console.log('care pages',Object.keys(C).length,'bad',bad.length,'\n'+bad.join('\n'));if(require.main===module)process.exitCode=bad.length?1:0;
