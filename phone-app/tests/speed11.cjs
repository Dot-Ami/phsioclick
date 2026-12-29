// How long one long message takes to read, by the fixed words alone. SITE=<app> node speed11.cjs
const {lv}=require('./words9.cjs'),fs=require('fs');const D=process.env.LISTS||__dirname+'/unseen/3/';const L=fs.readFileSync(D+(fs.existsSync(D+'worry.txt')?'worry.txt':'now.txt'),'utf8').trim().split('\n').map(x=>x.replace(/^\w+\|/,''));
const ms=f=>{let b=1e9;for(let i=0;i<4;i++){const a=process.hrtime.bigint();f();b=Math.min(b,Number(process.hrtime.bigint()-a)/1e6)}return Math.round(b*10)/10};
const each=L.map(t=>ms(()=>lv(t)));console.log('one message: usual',each.sort((a,b)=>a-b)[L.length>>1],'ms, slowest',each.at(-1));for(const n of [1000,2000,4000])console.log(n,'letters',ms(()=>lv(L.join('. ').slice(0,n))),'ms');
