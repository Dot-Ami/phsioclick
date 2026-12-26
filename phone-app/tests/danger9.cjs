// Danger list and care pages together, one run: the five sentence sets, long and short forms, the pages' own emergency signs, the tap lists, and the care pages. SITE=<app> node danger9.cjs
const cp=require('child_process'),fs=require('fs');let bad=0;const say=(ok,t)=>{if(!ok)bad++;console.log(ok?'ok ':'BAD',t)},run=(f,env={})=>{try{return cp.execFileSync('node',[__dirname+'/'+f],{env:{...process.env,...env}}).toString()}catch(e){return String(e.stdout||e)}};
for(const w of ['words9','words9b','words9c','words9d','words9e']){const o=run('words9.cjs',{WORDS:w+'.json',MAXMISS:'0'});say(/^bad 0/m.test(o),w+' '+o.split('\n').filter(x=>/^harmless|^now/.test(x)).join(' | ').slice(0,200))}
say(/bad 0/.test(run('w9_calm2.cjs')),'phrases with a danger word that mean nothing');
const l=run('w9_long.cjs');say(/bad 0 /.test(l),'long forms '+l.trim().split('\n').pop());
const s=JSON.parse(run('w9_signs.cjs').split('\n')[0]).now,n=Object.values(s).reduce((a,b)=>a+b,0),hit=(s.emergency||0)+(s.today||0)+(s.book||0)+(s.crisis||0);say(hit/n>.9,`emergency signs of the pages heard ${hit} of ${n}`);
const m=run('w9_calm.cjs'),c=JSON.parse(m.split('\n')[0]);say((c.days.emergency||0)<=12&&!(c.weeks.emergency||0),'calm signs called an emergency '+JSON.stringify(c.days));
say(/bad 0/.test(run('w9_care.cjs')),'care pages');
say(/bad 0/.test(run('w9_red.cjs')),'every sign of a "today" page is asked');
// what is tapped: cancer has the same speed in every region, and fever with growing spine pain is an emergency
const K=require('./lib.cjs')().KNOW,W=Object.entries(K.SAFETY||{});if(!W.length)say(false,'no tap lists found');for(const [r,q] of W){const x=q.filter(z=>/cancer/i.test(z.q));if(x.length)say(x.some(z=>z.act==='today'||z.act==='emergency'),'cancer by tap '+r);if(/^(neck|upback|back)$/.test(r))say(q.some(z=>/fever/i.test(JSON.stringify(z))&&z.act==='emergency'),'fever and growing pain by tap '+r)}
const eff=JSON.stringify(K.SAFETY||{}).match(/It comes on when I walk fast[^}]*/);say(eff&&/5 minutes of rest/.test(eff[0]),'chest signs with effort: 5 minutes');
console.log('bad '+bad);process.exitCode=bad?1:0;
