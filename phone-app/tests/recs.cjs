// The records of the newer exercises and the tests against goaldata.js. SITE=.. node recs.cjs
global.window=globalThis;const S=(process.env.SITE||__dirname+'/../site');require(S+'/goaldata.js');require(S+'/proof.js');const {MV,ALSO,TESTED,ACTS}=PROOF,T=GOALDATA.tags,C=GOALDATA.caps;let bad=0;const no=(...a)=>{bad++;console.log('BAD',...a)};
const PART={shoulder:'shoulder',neck:'neck',upback:'upback',back:'back',hip:'hip',groin:'hip',hamstring:'thigh',knee:'knee',calf:'shin',ankle:'shin',foot:'shin',elbow:'arm',wrist:'arm',chest:'chest',belly:'belly'};
const FL={impact:'jar',bounce:'jar',hang:'hang',grip:'grip',hands_floor:'hands',hold_breath:'brace',face_down:'front',overhead:'over',kneel:'kneel',one_leg:'one',twist_back:'twist',bend_back:'round',arch_back:'arch',deep_knee:'deep',long_ham:'hinge',inner_thigh:'inner',arms_behind:'behind',push:'push',pull:'pull',deep_hip:'deephip',stand:'stands',load_back:'spine',toes_up:'calf'};
const WORDS=new Set('stands one squat deep knee deephip kneel calf toes inner jar fast long sweat fall max hang grip weight heavy onbelly spine brace situp round twist arch hinge hands front flat side headlow over push pull behind body'.split(' '));
for(const id in T){const v=ALSO[id];if(MV[id]){if(v)no('old one in ALSO',id);if(!ACTS[id])no('no acts',id);continue}if(!v){no('no record',id);continue}
 for(const p in T[id].loads){const n=T[id].loads[p],r=PART[p];if(r&&!v.works.includes(r))(n>1?no:(...a)=>console.log('light',...a))(id,'load',p,n,'not in works')}
 for(const t of T[id].tags){const f=FL[t];if(f&&!v.acts.has(f))console.log('note',id,'tag',t,'but not',f)}}
for(const m of [ALSO,TESTED])for(const id in m){for(const a of m[id].acts)if(!WORDS.has(a))no(id,'word',a);if(!['move','load','hold','stretch'].includes(m[id].way)||!(m[id].hard>=1))no(id,m[id].way)}
for(const id in ACTS)for(const a of ACTS[id])if(!WORDS.has(a))no(id,'word',a);
for(const c in C)if(C[c].test&&!TESTED[c])no('no test record',c);for(const c in TESTED)if(!C[c])no('no such ability',c);
console.log(Object.keys(ALSO).length,'newer',Object.keys(TESTED).length,'tests',Object.keys(ACTS).length,'older; bad',bad);
