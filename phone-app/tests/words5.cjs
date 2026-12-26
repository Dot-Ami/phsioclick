// The sentences of the fifth check: every warning has to be heard, no harmless one may stop the training. And reading a long message stays quick.
const K=require('./lib_safe.cjs')().KNOW,j=require('./words5.json'),hit=t=>K.DANGER.filter(d=>d.re.test(t)&&!K.longPast(t,d));let bad=0;
for(const t of j.warn)if(!hit(t).length&&!K.knock(t)&&!K.breaks(t)?.length&&!K.treated(t)){bad++;console.log('BAD silent',t)}for(const t of j.calm){const h=hit(t);if(h.length){bad++;console.log('BAD false',t,h[0].level)}}
for(const base of ['my back and chest and leg feel tight after the run and i went to bed ','i had a pain in my arm and my hand was red and hot and i ate ','pain like it is in my belly and i am tired ']){const t=base.repeat(40),s=Date.now();hit(t);const ms=Date.now()-s;if(ms>400){bad++;console.log('BAD slow',ms,base)}else console.log('ms',ms,t.length)}
console.log(`${j.warn.length} warnings, ${j.calm.length} harmless, bad ${bad}`);
