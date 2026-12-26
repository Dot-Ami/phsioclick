// phrases with a danger word that mean nothing, and the same words when they do. SITE=<app> node w9_calm2.cjs
const {lv}=require('./words9.cjs');let bad=0;const t=(s,want)=>{const l=lv(s),up=!['-','ask'].includes(l);if(up!==want){bad++;console.log('BAD',l,s)}};
for(const s of ['wind knocked out of me on the bench, fine now','got the wind knocked out of me in the game, fine now','I got knocked out of the tournament','we were knocked out of the cup and my legs are sore','the wind got knocked out of me when I fell off my bike'])t(s,false);
for(const s of ['I got knocked out in sparring yesterday, fine now','he knocked me out cold','I was knocked out when I fell off my bike','wind knocked out of me and I still can not breathe','got the wind knocked out of me and then I passed out after I hit my head','knocked out of the game when I hit my head and I threw up'])t(s,true);
console.log('bad '+bad);process.exitCode=bad?1:0;
