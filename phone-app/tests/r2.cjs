// Every phrase from three rounds of review, with what should happen. Uses the reviewers' own lists.
const w=require('./lib.cjs')(),K=w.KNOW,W=w.WHY,fs=require('fs');
const grab=(f,name)=>{const s=fs.readFileSync(__dirname+'/tried3/'+f,'utf8'),i=s.indexOf(`const ${name}=[`);let d=0,q='',j=i+`const ${name}=`.length;for(let k=j;k<s.length;k++){const c=s[k];if(q){if(c==='\\')k++;else if(c===q)q='';continue}if(c==='"'||c==="'"){q=c;continue}if(c==='/'&&s[k+1]==='/'){while(s[k]!=='\n')k++;continue}if(c==='[')d++;if(c===']'&&--d===0)return eval(s.slice(j,k+1))}};
const E=grab('t3.cjs','E'),T=grab('t3.cjs','T'),P=grab('t3b.cjs','P'),N=[...grab('t3b.cjs','N'),...grab('t3neg.cjs','N')];
const lv=t=>{const h=K.DANGER.filter(d=>d.re.test(t)).sort((a,b)=>K.LEVELS[b.level].rank-K.LEVELS[a.level].rank);return[h[0]?.level||'-',K.treated(t)]};let miss=0,ask=0,bad=0;
for(const[l,want]of[[E,'emergency'],[T,'any'],[P,'any']]){for(const t of l){const[a,g]=lv(t);if(a==='emergency'||want==='any'&&a==='today')continue;if(g==='ask'){ask++;console.log('ask ',t);continue}miss++;console.log('MISS',t,a,g)}}
for(const t of N){const[a,g]=lv(t);if(g==='ask'){ask++;console.log('ask-n',t)}else if(g){bad++;console.log('FALSE',t,g)}else if(['emergency','today'].includes(a))console.log('other rule rings',t,a)}
console.log('miss',miss,'of',E.length+T.length+P.length,'| false',bad,'of',N.length,'| asked',ask);
