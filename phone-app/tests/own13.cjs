// Four kinds of sentence and spot that were read wrongly before. All invented: training words beside "weak side", "if I ..." that says what happens, places named in words, and a belly that is only weak.
const {lv}=require('./words9.cjs'),w=require('../brain/lib2.cjs')(process.env.SITE||__dirname+'/../site'),H=w.HONEST,K=w.KNOW;let bad=0;const ok=(v,t)=>{if(!v){bad++;console.log('BAD',t)}else if(process.argv.includes('-v'))console.log('ok ',t)};
// a side that is weak in training is no alarm by itself. The app may ask.
const CALM=`on the bench press my left side is weak, pecs mostly
my left side is weak on rows, the lat just gives up
left side of my core feels weak
chest press is fine on the right, left side feels weak in the pecs
my right side is weak on lat pulldowns
obliques on the left fire late, that side feels weak
traps burn out first and my right side feels weak on shrugs`.split('\n');
for(const t of CALM)ok(['-','ask'].includes(lv(t)),`${lv(t)} | ${t}`);
// the same words with anything sudden, or with a face, an arm, a leg or speech, stay an emergency
const LOUD=`my left side feels super weak
my abs are fine but my left side went weak this morning
core workout was good, suddenly my right side feels weak
my glute is sore and my whole left side feels weak
abs hurt, right side is weak and my face is drooping
left side feels weak, abs too, and i cant hold my cup, words come out wrong
my lats are tight and my left side is numb`.split('\n');
for(const t of LOUD)ok(lv(t)==='emergency',`${lv(t)} | ${t}`);
// "if I ..." that says what happens is a fact. A what-if is not.
const F=[['if i want to kneel i have to lean on a chair','Has to lean on a chair to kneel','save'],['my left knee clicks if i squat deep','Left knee clicks in a deep squat','save'],['it hurts if i lie on my side','Hurts if I lie on my side','save'],['if i turn my head the neck feels stiff','Neck feels stiff when turning the head','save'],['what if i have arthritis','Has arthritis','x'],['if i have arthritis my knee will get worse','Has arthritis','x'],['if i had surgery it would be better','Had surgery','x'],['what if my knee gets worse','Knee gets worse','x']];
for(const[s,t,want]of F){const r=H.fact({kind:/arthritis/.test(t)?'condition':/surgery/.test(t)?'history':'other',text:t,quote:s,who:'me',when:'now'},[s]);ok(want==='save'?r.do==='save':r.do!=='save',`${r.do} ${r.why||''} | ${s}`)}
// places in words
for(const[t,r,want]of [['front of my left shoulder','shoulder','deltoid-anterior'],['back of the right shoulder','shoulder','deltoid-posterior'],['outside of my shoulder','shoulder','deltoid-lateral'],['between my shoulder blades','upback','trap-middle'],['near the rhomboids','upback','trap-middle'],['left lat','upback','back-lats'],['lower traps','upback','trap-lower'],['top of my right shoulder','neck','trapezius'],['low back','back','lower-back'],['abs','belly','abs'],['obliques','belly','obliques'],['upper chest','chest','chest-upper'],['back of my shoulder blade','shoulder',''],['it comes back late at night','upback',''],['my lateral side','upback',''],['shoulder','shoulder','']])ok(K.partsIn(t,r).join()===want,`${K.partsIn(t,r)} | ${t}`);
// A belly muscle that only feels weak is no sign of an organ. The same spot with pain, or with nothing told yet, is.
{const fs=require('fs'),vm=require('vm'),D=(process.env.SITE||__dirname+'/../site')+'/',cx=vm.createContext({window:w,console,Date,Math,JSON});for(const f of ['webdata.js','web.js'])vm.runInContext(fs.readFileSync(D+f,'utf8'),cx)}
const day=w.MEM.day(),is=(id,region,o)=>({id,title:region,region,side:'right',zones:[],status:'active',feel:[],a:{},scores:[],at:day,...o}),R=(...c)=>({complaints:c,tests:[],notes:[],tries:[],hands:[],prefs:{},safety:{},sessions:[],days:{}}),checks=r=>w.WEB.all(r).pairs.flatMap(p=>(p.check||[]).map(k=>k.id));
const back=is('c1','back',{feel:['aches'],parts:['lower-back']}),up=is('c3','upback',{feel:['tight'],parts:['trap-middle']});
for(const[o,want,t]of [[{feel:['weak']},0,'weak only'],[{feel:['weak','tired']},0,'weak and tired'],[{feel:['weak'],scores:[{at:day,pain:3}]},1,'weak with a pain number'],[{feel:['weak'],more:[{t:'Hurts after eating',at:day}]},1,'weak, and it hurts'],[{feel:['weak','aches']},1,'weak and aching'],[{},1,'nothing told yet']]){const l=checks(R(back,is('c2','belly',{parts:['abs'],...o}),up));ok(!!l.length===!!want,`belly ${t}: ${l.join(', ')||'no warning'}`)}
console.log(`own13: ${CALM.length} calm, ${LOUD.length} loud, ${F.length} with "if", 16 places, 6 belly, bad ${bad}`);process.exit(bad?1:0);
