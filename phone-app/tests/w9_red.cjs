// What the red question asks on every "today" page: no sign may fall between the two yes buttons, and a plain sign is left. SITE=<app> node w9_red.cjs
const fs=require('fs'),I=JSON.parse(fs.readFileSync((process.env.SITE||__dirname+'/../site')+'/data/issues.json')).list,NOW=/: ?(?:call 911|go to emergency now)\b/i,T=/: ?be seen today\b/i;let bad=0;
for(const x of I){const w=x.watch||[];if(x.urgent===2&&x.today){const l=w.filter(t=>T.test(t)&&!NOW.test(t)),p=w.filter(t=>!NOW.test(t)&&!T.test(t));if(l.length||!p.length){bad++;console.log(x.id,'| behind today: '+l.join(' ; '),'| plain '+p.length)}}}
console.log('bad '+bad);process.exitCode=bad?1:0;
