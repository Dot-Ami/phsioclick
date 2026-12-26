// Everyday sentences for every page that needs a doctor now or today, and 150 harmless ones. The sentences (words9.json) were written before any pattern was read.
// What counts: the warning of window.KNOW.DANGER as app.js hitsIn uses it. "ask" is softer: the app only asks whether something is going on.
const fs=require('fs'),D=process.env.SITE||__dirname+'/../site',w=require('./lib.cjs')(),K=w.KNOW,J=JSON.parse(fs.readFileSync(__dirname+'/'+(process.env.WORDS||'words9.json')));
const app=fs.readFileSync(D+'/app.js','utf8'),grab=(a,b)=>eval('('+app.slice(app.indexOf(a)+a.length,app.indexOf(b,app.indexOf(a))).replace(/;\s*$/,'')+')');
const one=n=>{const i=app.indexOf('const '+n+' = '),e=app.indexOf('\n',i),l=app.slice(i+('const '+n+' = ').length,e).split(', CHAT = ')[0];return eval('('+l.replace(/;(\s*\/\/.*)?\s*$/,'')+')')};
const SIGNWORD=one('SIGNWORD'),GYM=one('GYM'),LIKEHIT=one('LIKEHIT');
const signIn=t=>LIKEHIT.test(t)||K.said(SIGNWORD,(K.breaks(t).length?t.replace(/\b(broken?|breaks?|(stress |hairline )?fractur\w*|cracked|snapped|cast)\b/gi,' '):t).replace(GYM,' '));
const R={emergency:3,crisis:3,today:2,eating:2,book:1};
const lv=t=>{const h=K.DANGER.filter(d=>d.re.test(t)&&!K.longPast(t,d)).sort((a,b)=>R[b.level]-R[a.level]);return h[0]?h[0].level:K.treated(t)==='ask'||signIn(t)?'ask':'-'};
const why=t=>K.DANGER.filter(d=>d.re.test(t)&&!K.longPast(t,d)).map(d=>d.level+': '+d.why.slice(0,60)).join(' | ');
module.exports={lv,why};if(require.main===module){const out={},V=process.argv.includes('-v');
for(const g of ['now','today']){const c={},bad=[];let n=0;for(const[id,l]of Object.entries(J[g]||{}))for(const t of l){n++;const a=lv(t);c[a]=(c[a]||0)+1;if(g==='now'?R[a]!==3:!(R[a]>=2))bad.push([id,a,t]);else if(V&&g==='today'&&R[a]===3)bad.push([id,'HIGH '+a,t])}out[g]={n,...c};
  if(V)for(const b of bad)console.log(g.padEnd(5),b[1].padEnd(9),b[0].padEnd(20),b[2]);}
let f=0,as=0;for(const t of J.harmless||[]){const a=lv(t);if(a==='ask'){as++;if(V)console.log('harmless ask',t)}else if(a!=='-'){f++;console.log('FALSE',a,'|',t,'|',why(t))}}
for(const g of ['now','today'])if(out[g])console.log(g,JSON.stringify(out[g]),'| raised at all',out[g].n-(out[g]['-']||0)-(out[g].ask||0),'of',out[g].n,'| nothing, not even a question',out[g]['-']||0);
console.log('harmless',(J.harmless||[]).length,'raised',f,'only asked',as);
const nowMiss=out.now?(out.now['-']||0)+(out.now.ask||0):0;console.log(nowMiss>(+process.env.MAXMISS||6)||f>2?'bad 1':'bad 0');}
